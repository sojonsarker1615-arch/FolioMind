import { db } from "@/lib/db";
import { downloadFileFromStorage } from "@/lib/storage";
import { extractPdfText, ExtractedPdfResult } from "@/lib/pdf-extractor";
import { chunkExtractedPages, TextChunk } from "@/lib/chunking";
import { assertResourceOwnership } from "@/lib/auth";
import {
  generateBatchEmbeddings,
  EMBEDDING_MODEL,
  isMockEmbeddings,
} from "@/lib/embeddings";
import {
  saveChunkEmbeddings,
  ensureVectorStorageReady,
} from "@/lib/vector-store";
import type { Document as DbDocument, DocumentPage, DocumentChunk } from "@prisma/client";

export interface ProcessDocumentResult {
  documentId: string;
  status: "READY";
  totalPages: number;
  extractedChunks: number;
  embeddedChunks: number;
  totalWords: number;
  totalChars: number;
  summary: string;
}

/**
 * Sanitizes error messages to protect against leaking internal stack traces,
 * file system paths, or storage credentials to client responses.
 */
function sanitizeProcessingError(err: any): string {
  if (!err) return "An unexpected error occurred during document processing.";

  const message = String(err.message || err);

  // Friendly known application errors
  if (
    message.includes("encrypted") ||
    message.includes("password") ||
    message.includes("scanned") ||
    message.includes("OCR") ||
    message.includes("exceeding the maximum") ||
    message.includes("No extractable text") ||
    message.includes("malformed") ||
    message.includes("Embedding") ||
    message.includes("rate limit")
  ) {
    return message;
  }

  if (message.includes("timeout") || message.includes("ETIMEDOUT")) {
    return "Processing timed out while downloading, analyzing, or embedding document.";
  }

  // Generic sanitized fallback
  return "Document processing failed. Please verify the PDF is not corrupted and try again.";
}

/**
 * Executes the end-to-end PDF processing pipeline for an authenticated user's document.
 *
 * Flow:
 * 1. Verify ownership & document presence
 * 2. Guard against concurrent active processing
 * 3. Mark status as PROCESSING
 * 4. Fetch private PDF buffer from S3-compatible storage
 * 5. Extract page-level text, numbers, and metadata (Phase 5)
 * 6. Deterministically chunk text with page provenance (Phase 5)
 * 7. Transactionally persist pages and chunks
 * 8. Batch generate 1536-dimensional embeddings and persist in pgvector (Phase 6)
 * 9. Atomically mark status READY with embeddedChunks count
 * 10. On failure, catch error, sanitize message, and record status FAILED
 */
export async function processDocument(
  documentId: string,
  userId: string
): Promise<ProcessDocumentResult> {
  // 1. Ownership & existence verification
  const document = await db.document.findUnique({
    where: { id: documentId },
  });

  if (!document) {
    throw new Error("Document not found.");
  }

  assertResourceOwnership(document.userId, userId);

  if (!document.storageKey) {
    throw new Error("Document has no associated storage object to process.");
  }

  // 2. Concurrency guard: avoid double-processing if already in progress recently (< 90 seconds)
  if (document.status === "PROCESSING") {
    const timeSinceUpdate = Date.now() - new Date(document.updatedAt).getTime();
    if (timeSinceUpdate < 90_000) {
      throw new Error("Document is currently being processed. Please wait for completion.");
    }
  }

  // 3. Update status to PROCESSING
  await db.document.update({
    where: { id: documentId },
    data: {
      status: "PROCESSING",
      errorMessage: null,
    },
  });

  try {
    // 4. Ensure pgvector extension and index are ready
    await ensureVectorStorageReady();

    // 5. Retrieve PDF buffer from private cloud storage
    const buffer = await downloadFileFromStorage(document.storageKey);

    // 6. Extract page-level text
    const extraction: ExtractedPdfResult = await extractPdfText(buffer, document.fileName);

    // 7. Partition text into deterministic, page-aware chunks
    const chunks: TextChunk[] = chunkExtractedPages(extraction.pages);

    if (chunks.length === 0) {
      throw new Error("No usable text segments could be created from the document.");
    }

    // 8. Transactional database persistence (atomically clear old chunks/pages and insert new ones)
    await db.$transaction(async (tx) => {
      // Delete any prior extraction attempts (idempotent reprocessing)
      await tx.documentChunk.deleteMany({
        where: { documentId },
      });
      await tx.documentPage.deleteMany({
        where: { documentId },
      });

      // Insert full page records
      await tx.documentPage.createMany({
        data: extraction.pages.map((p) => ({
          documentId,
          pageNumber: p.pageNumber,
          text: p.text,
          charCount: p.charCount,
          wordCount: p.wordCount,
          metadata: {
            extractedAt: new Date().toISOString(),
          },
        })),
      });

      // Insert chunk records
      await tx.documentChunk.createMany({
        data: chunks.map((c) => ({
          documentId,
          chunkIndex: c.chunkIndex,
          content: c.content,
          startPage: c.startPage,
          endPage: c.endPage,
          charCount: c.charCount,
          tokenCount: c.tokenCount,
          isEmbedded: false,
          metadata: c.metadata,
        })),
      });

      // Update intermediate progress metadata
      await tx.document.update({
        where: { id: documentId },
        data: {
          pageCount: extraction.totalPages,
          extractedChunks: chunks.length,
          embeddedChunks: 0,
          summary: extraction.initialSummary || document.summary,
        },
      });
    });

    // 9. Fetch inserted chunks to obtain their generated database IDs
    const persistedChunks = await db.documentChunk.findMany({
      where: { documentId },
      select: { id: true, content: true },
      orderBy: { chunkIndex: "asc" },
    });

    // 10. Generate 1536-dimensional embeddings in controlled batches (Phase 6)
    const chunkTexts = persistedChunks.map((c) => c.content);
    const embeddings = await generateBatchEmbeddings(chunkTexts);

    // 11. Store embeddings into PostgreSQL pgvector table
    const embeddedCount = await saveChunkEmbeddings(
      persistedChunks.map((c, idx) => ({
        chunkId: c.id,
        embedding: embeddings[idx],
      }))
    );

    // 12. Update document to READY only when embeddings have completed
    const updatedDocument = await db.document.update({
      where: { id: documentId },
      data: {
        status: "READY",
        embeddedChunks: embeddedCount,
        errorMessage: null,
        metadata: {
          ...((document.metadata as Record<string, any>) || {}),
          processedAt: new Date().toISOString(),
          totalPages: extraction.totalPages,
          totalWords: extraction.totalWords,
          totalChars: extraction.totalChars,
          extractedChunks: chunks.length,
          embeddedChunks: embeddedCount,
          embeddingModel: EMBEDDING_MODEL,
          embeddingProvider: isMockEmbeddings() ? "mock" : "google-gemini",
          pdfMetadata: extraction.metadata || null,
        },
      },
    });

    return {
      documentId,
      status: "READY",
      totalPages: extraction.totalPages,
      extractedChunks: chunks.length,
      embeddedChunks: embeddedCount,
      totalWords: extraction.totalWords,
      totalChars: extraction.totalChars,
      summary: updatedDocument.summary || "",
    };
  } catch (err: any) {
    const sanitizedError = sanitizeProcessingError(err);
    console.error(`[PDF Processor] Failed processing document ${documentId}:`, err?.message || err);

    // Record failure in database so UI reflects the failure with retry option
    try {
      await db.document.update({
        where: { id: documentId },
        data: {
          status: "FAILED",
          errorMessage: sanitizedError,
        },
      });
    } catch (updateErr) {
      console.error("[PDF Processor] Failed to update document status to FAILED:", updateErr);
    }

    throw new Error(sanitizedError);
  }
}

/**
 * Re-indexes embeddings for all chunks of an existing document.
 * Used for safe retry or provider migration without re-extracting text.
 */
export async function embedDocument(
  documentId: string,
  userId: string
): Promise<{ embeddedCount: number }> {
  const document = await db.document.findUnique({
    where: { id: documentId },
  });

  if (!document) {
    throw new Error("Document not found.");
  }

  assertResourceOwnership(document.userId, userId);

  const chunks = await db.documentChunk.findMany({
    where: { documentId },
    select: { id: true, content: true },
    orderBy: { chunkIndex: "asc" },
  });

  if (chunks.length === 0) {
    throw new Error("No chunks found to embed for this document.");
  }

  // Ensure pgvector ready
  await ensureVectorStorageReady();

  // Generate and save embeddings
  const texts = chunks.map((c) => c.content);
  const embeddings = await generateBatchEmbeddings(texts);

  const embeddedCount = await saveChunkEmbeddings(
    chunks.map((c, i) => ({
      chunkId: c.id,
      embedding: embeddings[i],
    }))
  );

  await db.document.update({
    where: { id: documentId },
    data: {
      status: "READY",
      embeddedChunks: embeddedCount,
      errorMessage: null,
      metadata: {
        ...((document.metadata as Record<string, any>) || {}),
        embeddingModel: EMBEDDING_MODEL,
        embeddingProvider: isMockEmbeddings() ? "mock" : "google-gemini",
        lastEmbeddedAt: new Date().toISOString(),
      },
    },
  });

  return { embeddedCount };
}

/**
 * Retrieves all chunks belonging to a document with strict ownership verification.
 */
export async function getDocumentChunks(
  documentId: string,
  userId: string
): Promise<DocumentChunk[]> {
  const document = await db.document.findUnique({
    where: { id: documentId },
    select: { userId: true },
  });

  if (!document) {
    throw new Error("Document not found.");
  }

  assertResourceOwnership(document.userId, userId);

  return await db.documentChunk.findMany({
    where: { documentId },
    orderBy: { chunkIndex: "asc" },
  });
}

/**
 * Retrieves all extracted pages belonging to a document with strict ownership verification.
 */
export async function getDocumentPages(
  documentId: string,
  userId: string
): Promise<DocumentPage[]> {
  const document = await db.document.findUnique({
    where: { id: documentId },
    select: { userId: true },
  });

  if (!document) {
    throw new Error("Document not found.");
  }

  assertResourceOwnership(document.userId, userId);

  return await db.documentPage.findMany({
    where: { documentId },
    orderBy: { pageNumber: "asc" },
  });
}
