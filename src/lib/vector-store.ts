import { db } from "@/lib/db";
import { SearchResultItem } from "@/types";

export const DEFAULT_TOP_K = 5;
export const MAX_TOP_K = 20;
export const MIN_TOP_K = 1;
export const DEFAULT_MIN_SIMILARITY = 0.0;

/**
 * Ensures the PostgreSQL vector extension and HNSW cosine index are established.
 * Safe and idempotent to run on startup or worker boot.
 */
export async function ensureVectorStorageReady(): Promise<void> {
  try {
    await db.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector;`);
    await db.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "document_chunks_embedding_hnsw_idx" 
      ON "document_chunks" 
      USING hnsw ("embedding" vector_cosine_ops);
    `);
  } catch (err: any) {
    console.warn("[FolioMind VectorStore] Warning ensuring vector index:", err.message);
  }
}

export interface ChunkEmbeddingInput {
  chunkId: string;
  embedding: number[];
}

/**
 * Persists an array of 1536-dimensional vector embeddings into PostgreSQL document_chunks.
 * Uses high-performance UNNEST batch operations with pgvector casting.
 */
export async function saveChunkEmbeddings(
  chunkEmbeddings: ChunkEmbeddingInput[]
): Promise<number> {
  if (chunkEmbeddings.length === 0) return 0;

  const chunkIds: string[] = [];
  const vectorStrings: string[] = [];

  for (const item of chunkEmbeddings) {
    if (!item.chunkId || !item.embedding || item.embedding.length !== 1536) {
      throw new Error(
        `Invalid vector embedding format for chunk ${item.chunkId}. Expected 1536 dimensions, received ${item.embedding?.length || 0}.`
      );
    }
    chunkIds.push(item.chunkId);
    vectorStrings.push(`[${item.embedding.join(",")}]`);
  }

  // Update in chunks of 50 to avoid oversized SQL parameter arrays
  const BATCH_SIZE = 50;
  let updatedCount = 0;

  for (let i = 0; i < chunkIds.length; i += BATCH_SIZE) {
    const batchIds = chunkIds.slice(i, i + BATCH_SIZE);
    const batchVectors = vectorStrings.slice(i, i + BATCH_SIZE);

    await db.$executeRawUnsafe(
      `
      UPDATE "document_chunks" AS c
      SET 
        "embedding" = v.vec::vector,
        "isEmbedded" = true
      FROM (
        SELECT unnest($1::text[]) AS id, unnest($2::text[]) AS vec
      ) AS v
      WHERE c.id = v.id;
    `,
      batchIds,
      batchVectors
    );

    updatedCount += batchIds.length;
  }

  return updatedCount;
}

export interface SearchChunksParams {
  queryEmbedding: number[];
  userId: string;
  documentId?: string;
  topK?: number;
  minSimilarity?: number;
}

/**
 * Performs cosine similarity retrieval in PostgreSQL pgvector.
 *
 * Security & Isolation:
 * - Strictly filters by document.userId = userId in SQL (cross-tenant access impossible).
 * - Only queries documents with status = 'READY'.
 * - Optionally scopes to a specific documentId.
 * - Returns topK passages ordered by cosine similarity descending.
 */
export async function searchSimilarChunks({
  queryEmbedding,
  userId,
  documentId,
  topK = DEFAULT_TOP_K,
  minSimilarity = DEFAULT_MIN_SIMILARITY,
}: SearchChunksParams): Promise<SearchResultItem[]> {
  if (!queryEmbedding || queryEmbedding.length !== 1536) {
    throw new Error(
      `Invalid query embedding. Expected 1536 dimensions, received ${queryEmbedding?.length || 0}.`
    );
  }

  if (!userId) {
    throw new Error("Unauthorized: userId is required for vector search.");
  }

  const safeTopK = Math.max(MIN_TOP_K, Math.min(MAX_TOP_K, Math.floor(topK)));
  const safeMinSim = Math.max(0.0, Math.min(1.0, Number(minSimilarity) || 0.0));
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  const rows = await db.$queryRawUnsafe<any[]>(
    `
    SELECT 
      c.id AS "chunkId",
      c."documentId" AS "documentId",
      COALESCE(d."displayName", d."fileName") AS "documentName",
      c."chunkIndex" AS "chunkIndex",
      c.content AS "content",
      c."startPage" AS "startPage",
      c."endPage" AS "endPage",
      c."charCount" AS "charCount",
      c."tokenCount" AS "tokenCount",
      c.metadata AS "metadata",
      (1 - (c.embedding <=> $1::vector)) AS similarity
    FROM "document_chunks" c
    JOIN "documents" d ON d.id = c."documentId"
    WHERE d."userId" = $2
      AND d.status = 'READY'
      AND c."isEmbedded" = true
      AND c.embedding IS NOT NULL
      AND ($3::text IS NULL OR c."documentId" = $3)
      AND (1 - (c.embedding <=> $1::vector)) >= $4
    ORDER BY c.embedding <=> $1::vector ASC
    LIMIT $5;
  `,
    vectorStr,
    userId,
    documentId || null,
    safeMinSim,
    safeTopK
  );

  return rows.map((r) => ({
    chunkId: r.chunkId,
    documentId: r.documentId,
    documentName: r.documentName || "Document",
    chunkIndex: Number(r.chunkIndex),
    content: r.content,
    startPage: Number(r.startPage),
    endPage: Number(r.endPage),
    charCount: Number(r.charCount),
    tokenCount: r.tokenCount !== null ? Number(r.tokenCount) : null,
    similarity: Number(Number(r.similarity).toFixed(4)),
    metadata: r.metadata,
  }));
}

/**
 * Retrieves embedding status stats for a document.
 */
export async function getDocumentEmbeddingStats(
  documentId: string,
  userId: string
): Promise<{
  totalChunks: number;
  embeddedChunks: number;
  isFullyIndexed: boolean;
}> {
  const doc = await db.document.findFirst({
    where: { id: documentId, userId },
    select: {
      extractedChunks: true,
      embeddedChunks: true,
      _count: {
        select: {
          chunks: true,
        },
      },
    },
  });

  if (!doc) {
    throw new Error("Document not found or access denied.");
  }

  const embeddedCount = await db.documentChunk.count({
    where: {
      documentId,
      isEmbedded: true,
    },
  });

  const total = doc._count.chunks;
  return {
    totalChunks: total,
    embeddedChunks: embeddedCount,
    isFullyIndexed: total > 0 && embeddedCount >= total,
  };
}

/**
 * Resets vector embeddings for a document (used during reprocessing).
 */
export async function deleteDocumentEmbeddings(
  documentId: string,
  userId: string
): Promise<void> {
  // Confirm ownership
  const doc = await db.document.findFirst({
    where: { id: documentId, userId },
  });

  if (!doc) {
    throw new Error("Document not found or access denied.");
  }

  await db.$executeRawUnsafe(
    `
    UPDATE "document_chunks"
    SET "embedding" = NULL, "isEmbedded" = false
    WHERE "documentId" = $1;
  `,
    documentId
  );

  await db.document.update({
    where: { id: documentId },
    data: { embeddedChunks: 0 },
  });
}
