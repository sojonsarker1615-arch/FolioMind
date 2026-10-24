import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  uploadDocument,
  getUserDocuments,
  formatDbDocument,
  sanitizeFileName,
} from "@/lib/documents";
import { validateBatchLimits } from "@/lib/storage";
import { checkUploadQuota } from "@/lib/subscriptions";
import {
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMIT_CONFIGS,
} from "@/lib/rate-limiter";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

/**
 * GET /api/documents
 * Retrieves all documents belonging to the authenticated user.
 */
export async function GET() {
  try {
    const user = await getCurrentDbUser();
    const docs = await getUserDocuments(user.id);
    const formatted = docs.map(formatDbDocument);

    return NextResponse.json(
      {
        success: true,
        count: formatted.length,
        documents: formatted,
      },
      {
        headers: {
          "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
        },
      }
    );
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    return safeErrorResponse(error, 500, "Failed to fetch documents.");
  }
}

/**
 * POST /api/documents
 * Accepts a multipart/form-data upload containing one or more PDF files.
 * Validates each file independently, uploads to private S3 storage, and persists PostgreSQL records.
 * Supports partial failures safely without discarding successful uploads.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentDbUser();

    // Rate Limit Guard (Phase 10): 15 uploads per minute
    const rateLimit = checkRateLimit(`upload:${user.id}`, RATE_LIMIT_CONFIGS.UPLOAD);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit, "Upload rate limit exceeded. Please wait a moment before uploading again.");
    }

    // Parse multipart form data
    const formData = await req.formData();

    // Collect all files from "files" or "file" form fields
    const rawFiles = formData.getAll("files").concat(formData.getAll("file"));
    const files = rawFiles.filter((f): f is File => typeof f !== "string");

    if (files.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No file was provided in the upload request. Please supply a 'file' or 'files' form field.",
        },
        { status: 400 }
      );
    }

    // Validate batch limits (count and total size)
    const batchValidation = validateBatchLimits(
      files.map((f) => ({
        name: sanitizeFileName(f.name || "document.pdf"),
        size: f.size,
      }))
    );

    if (!batchValidation.isValid) {
      return NextResponse.json(
        { success: false, error: batchValidation.error },
        { status: 400 }
      );
    }

    // Server-side User Quota Pre-check (Phase 9 — Layer A)
    const quotaCheck = await checkUploadQuota(
      user.id,
      files.map((f) => ({ size: f.size, name: sanitizeFileName(f.name || "document.pdf") }))
    );

    if (!quotaCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: quotaCheck.reason,
          quotaExceeded: true,
          currentCount: quotaCheck.currentCount,
          currentStorageBytes: quotaCheck.currentStorageBytes,
          remainingDocs: quotaCheck.remainingDocs,
          remainingStorageBytes: quotaCheck.remainingStorageBytes,
        },
        { status: 403 }
      );
    }

    // Single file upload fast path
    if (files.length === 1) {
      const file = files[0];
      const fileName = sanitizeFileName(file.name || "document.pdf");
      const mimeType = file.type || "application/pdf";
      const fileSize = file.size;

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const document = await uploadDocument({
        userId: user.id,
        buffer,
        fileName,
        mimeType,
        fileSize,
      });

      const formatted = formatDbDocument(document);

      return NextResponse.json(
        {
          success: true,
          message: "Document uploaded and securely stored.",
          document: formatted,
        },
        { status: 201 }
      );
    }

    // Multiple files batch upload: process each independently
    const successfulDocs: any[] = [];
    const failedFiles: { fileName: string; error: string }[] = [];

    for (const file of files) {
      const fileName = sanitizeFileName(file.name || "document.pdf");
      const mimeType = file.type || "application/pdf";
      const fileSize = file.size;

      try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const doc = await uploadDocument({
          userId: user.id,
          buffer,
          fileName,
          mimeType,
          fileSize,
        });

        successfulDocs.push(formatDbDocument(doc));
      } catch (fileErr: any) {
        failedFiles.push({
          fileName,
          error: fileErr?.message || "Failed to validate or store file.",
        });
      }
    }

    // If all files in the batch failed
    if (successfulDocs.length === 0 && failedFiles.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "All files in the batch failed validation or upload.",
          failed: failedFiles,
        },
        { status: 400 }
      );
    }

    // Return batch result with partial success report
    return NextResponse.json(
      {
        success: true,
        message: `Successfully uploaded ${successfulDocs.length} of ${files.length} document(s).`,
        count: successfulDocs.length,
        documents: successfulDocs,
        failed: failedFiles,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized")) {
      return NextResponse.json(
        { success: false, error: "Authentication required to upload documents." },
        { status: 401 }
      );
    }

    const isQuotaError =
      error?.message?.includes("quota") ||
      error?.message?.includes("Quota");

    if (isQuotaError) {
      return NextResponse.json(
        { success: false, error: error.message, quotaExceeded: true },
        { status: 403 }
      );
    }

    const isClientError =
      error?.message?.includes("validation") ||
      error?.message?.includes("magic") ||
      error?.message?.includes("exceeds the maximum") ||
      error?.message?.includes("PDF");

    if (isClientError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return safeErrorResponse(error, 500, "An unexpected error occurred during upload.");
  }
}
