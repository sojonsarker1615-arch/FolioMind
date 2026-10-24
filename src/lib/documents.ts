import { db } from "@/lib/db";
import {
  validatePdfBuffer,
  generateStorageKey,
  uploadFileToStorage,
  deleteFileFromStorage,
  getDocumentDownloadUrl as getStorageDownloadUrl,
  safeStorageCleanup,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/storage";
import { assertResourceOwnership } from "@/lib/auth";
import { checkUploadQuota } from "@/lib/subscriptions";
import type { Document as DbDocument } from "@prisma/client";
import type { DocumentItem, DocumentStatus } from "@/types";

/**
 * Sanitizes user-provided filename to remove control chars, HTML/XML delimiters,
 * path traversal slashes/dots, and limit length to 255 characters.
 */
export function sanitizeFileName(raw: string): string {
  if (!raw || typeof raw !== "string") return "document.pdf";
  const cleaned = raw
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g, "")
    .replace(/\.\.+/g, "")
    .trim();

  if (cleaned.length <= 255) return cleaned || "document.pdf";

  const extIndex = cleaned.lastIndexOf(".");
  if (extIndex > 0 && cleaned.length - extIndex <= 10) {
    const ext = cleaned.slice(extIndex);
    const base = cleaned.slice(0, extIndex);
    return base.slice(0, 255 - ext.length) + ext;
  }
  return cleaned.slice(0, 255) || "document.pdf";
}

/**
 * Maps a Prisma Document record to the client-facing DocumentItem interface.
 */
export function formatDbDocument(doc: DbDocument): DocumentItem {
  const statusMap: Record<string, DocumentStatus> = {
    PENDING: "pending",
    PROCESSING: "processing",
    READY: "ready",
    FAILED: "failed",
  };

  return {
    id: doc.id,
    name: doc.displayName || doc.fileName,
    size: doc.fileSize,
    pageCount: doc.pageCount ?? 0,
    status: statusMap[doc.status] || "pending",
    uploadedAt: doc.createdAt.toISOString(),
    extractedChunks: doc.extractedChunks ?? 0,
    embeddedChunks: doc.embeddedChunks ?? 0,
    summary:
      doc.summary ||
      (doc.status === "PENDING"
        ? "Uploaded and securely stored in private cloud storage. Ready for text extraction & indexing."
        : "Document uploaded to FolioMind."),
    storageKey: doc.storageKey,
    mimeType: doc.mimeType,
    errorMessage: doc.errorMessage,
  };
}

export interface UploadDocumentParams {
  userId: string;
  buffer: Buffer;
  fileName: string;
  mimeType?: string;
  fileSize: number;
}

/**
 * Validates, uploads to private S3-compatible storage, and registers a PDF in PostgreSQL.
 * If the database transaction fails, the uploaded storage object is automatically cleaned up.
 */
export async function uploadDocument({
  userId,
  buffer,
  fileName,
  mimeType = "application/pdf",
  fileSize,
}: UploadDocumentParams): Promise<DbDocument> {
  // 1. Strict Server-Side Validation
  const validation = validatePdfBuffer(buffer, fileName, mimeType);
  if (!validation.isValid) {
    throw new Error(validation.error || "File validation failed.");
  }

  // 2. Pre-Upload Quota Verification (Fails fast before incurring S3 PUT compute/storage)
  const quotaPreCheck = await checkUploadQuota(userId, [{ size: fileSize, name: fileName }]);
  if (!quotaPreCheck.allowed) {
    throw new Error(quotaPreCheck.reason || "Document quota exceeded.");
  }

  // 3. Isolated Storage Key Generation
  const storageKey = generateStorageKey(userId, fileName);

  // 4. Upload to Private S3 Storage
  await uploadFileToStorage(storageKey, buffer, mimeType);

  // 5. Persist Document in Database with Atomic Serialization & Automatic Orphan Cleanup
  try {
    const document = await db.$transaction(
      async (tx) => {
        // Row-level lock on user to serialize concurrent parallel uploads and prevent quota race conditions
        await tx.$executeRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

        const txQuotaCheck = await checkUploadQuota(userId, [{ size: fileSize, name: fileName }], tx);
        if (!txQuotaCheck.allowed) {
          throw new Error(txQuotaCheck.reason || "Document quota exceeded.");
        }

        return await tx.document.create({
          data: {
            userId,
            fileName,
            displayName: fileName,
            mimeType: "application/pdf",
            fileSize,
            storageKey,
            status: "PENDING",
            summary: "Uploaded and stored in private object storage. Ready for text extraction in Phase 5.",
            metadata: {
              originalName: fileName,
              uploadedAt: new Date().toISOString(),
              storageProvider: "s3-compatible",
              bucket: process.env.S3_BUCKET_NAME || "foliomind-documents",
            },
          },
        });
      },
      { timeout: 15000, maxWait: 10000 }
    );

    // 6. Asynchronously record upload event in usage records
    try {
      await db.usageRecord.create({
        data: {
          userId,
          usageType: "DOCUMENTS_UPLOADED",
          quantity: 1,
          period: new Date().toISOString().substring(0, 7), // e.g. "2026-10"
          metadata: {
            documentId: document.id,
            fileSize,
          },
        },
      });
    } catch (usageError) {
      console.warn("[Usage] Non-fatal error recording document upload quota:", usageError);
    }

    return document;
  } catch (dbError: any) {
    // If DB insertion fails (e.g. quota exceeded in parallel upload), clean up storage object immediately
    console.error("[Document Service] Database insertion failed. Cleaning up uploaded storage object:", storageKey, dbError?.message);
    await safeStorageCleanup(storageKey);
    if (dbError?.message?.includes("quota") || dbError?.message?.includes("Quota") || dbError?.message?.includes("limit")) {
      throw dbError;
    }
    throw new Error("Failed to record document metadata in database.");
  }
}

/**
 * Retrieves all documents belonging to a user, ordered by creation date descending.
 */
export async function getUserDocuments(userId: string): Promise<DbDocument[]> {
  return await db.document.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Retrieves a single document with strict ownership validation.
 */
export async function getDocumentById(id: string, userId: string): Promise<DbDocument> {
  const document = await db.document.findUnique({
    where: { id },
  });

  if (!document) {
    throw new Error("Document not found.");
  }

  assertResourceOwnership(document.userId, userId);

  return document;
}

/**
 * Generates a short-lived presigned download URL for an authorized user.
 */
export async function getDocumentDownloadUrl(
  id: string,
  userId: string,
  expiresInSeconds = 3600
): Promise<{ downloadUrl: string; fileName: string; mimeType: string }> {
  const document = await getDocumentById(id, userId);

  if (!document.storageKey) {
    throw new Error("Document has no associated storage object.");
  }

  const downloadUrl = await getStorageDownloadUrl(document.storageKey, expiresInSeconds);

  return {
    downloadUrl,
    fileName: document.fileName,
    mimeType: document.mimeType,
  };
}

/**
 * Deletes a document from both object storage and PostgreSQL.
 */
export async function deleteDocument(
  id: string,
  userId: string
): Promise<{ success: boolean; id: string }> {
  const document = await getDocumentById(id, userId);

  // 1. Delete from S3 storage if storageKey exists
  if (document.storageKey) {
    await deleteFileFromStorage(document.storageKey);
  }

  // 2. Delete from database (Cascade deletes relations)
  await db.document.delete({
    where: { id: document.id },
  });

  return { success: true, id };
}
