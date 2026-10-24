import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * FolioMind — Object Storage Service
 *
 * Implements S3-compatible private object storage for PDF documents.
 * Fully compatible with AWS S3, Cloudflare R2, Neon Object Storage, and MinIO.
 */

const MAX_FILE_SIZE_MB = parseInt(process.env.MAX_FILE_SIZE_MB || "10", 10);
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ["application/pdf"];
export const ALLOWED_EXTENSIONS = [".pdf"];

const MAX_BATCH_FILES_ENV = parseInt(process.env.MAX_BATCH_FILES || "10", 10);
export const MAX_BATCH_FILES = isNaN(MAX_BATCH_FILES_ENV) ? 10 : MAX_BATCH_FILES_ENV;

const MAX_BATCH_SIZE_MB_ENV = parseInt(process.env.MAX_BATCH_SIZE_MB || "50", 10);
export const MAX_BATCH_SIZE_MB = isNaN(MAX_BATCH_SIZE_MB_ENV) ? 50 : MAX_BATCH_SIZE_MB_ENV;
export const MAX_BATCH_SIZE_BYTES = MAX_BATCH_SIZE_MB * 1024 * 1024;

// PDF magic header bytes: "%PDF-" in ASCII is [0x25, 0x50, 0x44, 0x46, 0x2D]
const PDF_MAGIC_BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46]);

export const S3_BUCKET_NAME =
  process.env.S3_BUCKET_NAME || "foliomind-documents";

let s3ClientInstance: S3Client | null = null;

export function getS3Client(): S3Client {
  if (s3ClientInstance) {
    return s3ClientInstance;
  }

  const region = process.env.AWS_REGION || "us-east-2";
  const endpoint = process.env.AWS_ENDPOINT_URL_S3 || process.env.S3_ENDPOINT;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error(
      "Missing storage credentials: AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY is not configured."
    );
  }

  s3ClientInstance = new S3Client({
    region,
    ...(endpoint && {
      endpoint,
      forcePathStyle: true, // Required for Neon Object Storage, MinIO, and custom S3 endpoints
    }),
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return s3ClientInstance;
}

/**
 * Validates file integrity, extension, size, and binary magic bytes.
 */
export function validatePdfBuffer(
  buffer: Buffer,
  filename: string,
  declaredMimeType?: string
): { isValid: boolean; error?: string } {
  // 1. Check file size
  if (!buffer || buffer.length === 0) {
    return { isValid: false, error: "The uploaded file is empty." };
  }

  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the maximum limit of ${MAX_FILE_SIZE_MB} MB.`,
    };
  }

  // 2. Validate file extension
  const lowerName = filename.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return {
      isValid: false,
      error: "Invalid file type. Only .pdf files are accepted.",
    };
  }

  // 3. Validate declared MIME type (if provided)
  if (declaredMimeType && !ALLOWED_MIME_TYPES.includes(declaredMimeType)) {
    return {
      isValid: false,
      error: "Unsupported MIME type. File must be a PDF document.",
    };
  }

  // 4. Validate binary magic bytes (%PDF)
  if (buffer.length < 4 || !buffer.subarray(0, 4).equals(PDF_MAGIC_BYTES)) {
    return {
      isValid: false,
      error:
        "File signature verification failed. The file is not a valid PDF document.",
    };
  }

  return { isValid: true };
}

/**
 * Validates a batch of files against count and total size limits.
 */
export function validateBatchLimits(files: { name?: string; size: number }[]): {
  isValid: boolean;
  error?: string;
} {
  if (!files || files.length === 0) {
    return { isValid: false, error: "No files provided for upload." };
  }

  if (files.length > MAX_BATCH_FILES) {
    return {
      isValid: false,
      error: `Batch contains ${files.length} files, which exceeds the maximum limit of ${MAX_BATCH_FILES} files per batch.`,
    };
  }

  const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);
  if (totalSize > MAX_BATCH_SIZE_BYTES) {
    return {
      isValid: false,
      error: `Total batch size (${(totalSize / (1024 * 1024)).toFixed(1)} MB) exceeds the maximum allowed limit of ${MAX_BATCH_SIZE_MB} MB.`,
    };
  }

  return { isValid: true };
}

/**
 * Generates an isolated, collision-resistant storage path for a user's document.
 * Pattern: users/{userId}/documents/{uuid}-{sanitizedName}
 */
export function generateStorageKey(userId: string, originalFilename: string): string {
  // Sanitize filename: strip paths, replace unsafe characters with underscore
  const baseName = originalFilename
    .replace(/^.*[\\/]/, "")
    .replace(/[^a-zA-Z0-9.-]/g, "_")
    .replace(/_{2,}/g, "_");

  const uniqueId = crypto.randomUUID();
  return `users/${userId}/documents/${uniqueId}-${baseName}`;
}

/**
 * Uploads a validated PDF buffer to private S3-compatible storage.
 */
export async function uploadFileToStorage(
  storageKey: string,
  buffer: Buffer,
  contentType = "application/pdf"
): Promise<{ storageKey: string; size: number }> {
  const client = getS3Client();

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: storageKey,
    Body: buffer,
    ContentType: contentType,
    Metadata: {
      "uploaded-by": "foliomind-service",
    },
  });

  await client.send(command);

  return {
    storageKey,
    size: buffer.length,
  };
}

/**
 * Deletes an object from S3-compatible storage.
 */
export async function deleteFileFromStorage(storageKey: string): Promise<boolean> {
  try {
    const client = getS3Client();
    const command = new DeleteObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: storageKey,
    });

    await client.send(command);
    return true;
  } catch (error) {
    console.error("[Storage] Failed to delete object with key:", storageKey);
    return false;
  }
}

/**
 * Retrieves an object's binary buffer from private S3-compatible storage.
 * Used exclusively by server-side workers for authorized document processing.
 */
export async function downloadFileFromStorage(storageKey: string): Promise<Buffer> {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: storageKey,
  });

  const response = await client.send(command);
  if (!response.Body) {
    throw new Error("Storage object body is empty.");
  }

  const bytes = await response.Body.transformToByteArray();
  return Buffer.from(bytes);
}

/**
 * Generates a short-lived presigned URL for secure document viewing or downloading.
 * Access is restricted to authorized sessions; the URL expires automatically.
 */
export async function getDocumentDownloadUrl(
  storageKey: string,
  expiresInSeconds = 3600
): Promise<string> {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: storageKey,
  });

  return await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

/**
 * Checks if an object exists in storage.
 */
export async function doesObjectExist(storageKey: string): Promise<boolean> {
  try {
    const client = getS3Client();
    const command = new HeadObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: storageKey,
    });
    await client.send(command);
    return true;
  } catch (error: any) {
    if (error?.name === "NotFound" || error?.$metadata?.httpStatusCode === 404) {
      return false;
    }
    throw error;
  }
}

/**
 * Safe cleanup handler for orphaned storage files when database transaction fails.
 */
export async function safeStorageCleanup(storageKey: string): Promise<void> {
  try {
    await deleteFileFromStorage(storageKey);
  } catch (error) {
    console.error(
      `[Storage Alert] Orphaned object cleanup failed for key: ${storageKey}. Manual reconciliation may be required.`
    );
  }
}
