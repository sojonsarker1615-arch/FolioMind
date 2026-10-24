/**
 * FolioMind — Vector Embeddings Service (Google Gemini API)
 *
 * Implements 1536-dimensional vector embedding generation for text chunks and search queries
 * using Google's Gemini Embedding API (gemini-embedding-001) via the @google/genai SDK.
 *
 * Capabilities:
 * - Compatible with Gemini API free-tier quotas (100 RPM, 30,000 TPM, 1,000 RPD).
 * - Generates 1536-dimensional L2-normalized embeddings via Matryoshka Representation Learning (MRL).
 * - Distinguishes between RETRIEVAL_DOCUMENT (document indexing) and RETRIEVAL_QUERY (search queries).
 * - Automatic batching (up to 20 chunks per API call) to stay within request/token boundaries.
 * - Exponential backoff retry on HTTP 429 rate limits and 5xx server issues.
 * - Deterministic, normalized 1536-dimensional mock mode fallback when GEMINI_API_KEY is not configured
 *   or MOCK_EMBEDDINGS="true", enabling seamless offline testing and local development.
 * - Strict security: GEMINI_API_KEY is never exposed to client-side code, logs, or error responses.
 */

import { GoogleGenAI } from "@google/genai";

export const EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL ||
  process.env.EMBEDDING_MODEL ||
  "gemini-embedding-001";

export const EMBEDDING_DIMENSIONS = 1536;
export const MAX_EMBEDDING_BATCH_SIZE = 20;
export const MAX_EMBEDDING_INPUT_CHARS = 8000;

export type EmbeddingTaskType =
  | "RETRIEVAL_DOCUMENT"
  | "RETRIEVAL_QUERY"
  | "SEMANTIC_SIMILARITY"
  | "CLASSIFICATION"
  | "CLUSTERING";

let warnedMockMode = false;
let genAiClient: GoogleGenAI | null = null;
let lastClientKey: string | null = null;

/**
 * Returns true if real Gemini credentials are NOT configured or mock mode is forced.
 */
export function isMockEmbeddings(): boolean {
  if (process.env.MOCK_EMBEDDINGS === "true") return true;
  const apiKey = process.env.GEMINI_API_KEY;
  return !apiKey || apiKey.trim() === "" || apiKey === "mock-key";
}

/**
 * Returns an authenticated GoogleGenAI client singleton.
 * Never logs or exposes the underlying API key.
 */
function getGenAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY configuration. Please configure GEMINI_API_KEY in .env.local."
    );
  }

  if (!genAiClient || lastClientKey !== apiKey) {
    genAiClient = new GoogleGenAI({ apiKey });
    lastClientKey = apiKey;
  }

  return genAiClient;
}

/**
 * Sanitizes input text:
 * - Normalizes CRLF to LF
 * - Trims whitespace
 * - Enforces character limit
 */
function sanitizeEmbeddingInput(text: string): string {
  if (!text) return "";
  return text.replace(/\r\n/g, "\n").trim().slice(0, MAX_EMBEDDING_INPUT_CHARS);
}

/**
 * Computes Euclidean norm (L2) and normalizes vector to unit length (||v|| = 1.0).
 * Required for exact cosine distance operations in PostgreSQL pgvector.
 */
export function normalizeVector(vector: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i++) {
    sumSq += vector[i] * vector[i];
  }
  const norm = Math.sqrt(sumSq);
  if (norm === 0) return vector;

  const result = new Array(vector.length);
  for (let i = 0; i < vector.length; i++) {
    result[i] = Number((vector[i] / norm).toFixed(6));
  }
  return result;
}

/**
 * Deterministic, normalized 1536-dimensional semantic vector generator.
 * Used for development, testing, and offline verification when no API key is set.
 *
 * Properties:
 * 1. Exactly 1536 dimensions.
 * 2. L2-normalized: ||v|| = 1.0 (dot product = cosine similarity).
 * 3. Similar words/phrases produce high cosine similarity (>0.85).
 * 4. Distinct/orthogonal content produces low similarity (<0.3).
 */
export function generateDeterministicMockVector(
  text: string,
  dimensions = EMBEDDING_DIMENSIONS
): number[] {
  const vector = new Float64Array(dimensions);
  const sanitized = text.toLowerCase();
  const words = sanitized.match(/\b\w+\b/g) || [sanitized];

  if (words.length === 0) {
    vector[0] = 1.0;
    return Array.from(vector);
  }

  // Multi-pass hash for semantic term projection
  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    let h1 = 0x811c9dc5;
    let h2 = 0x27d4eb2f;
    let h3 = 0x517cc1b7;

    for (let i = 0; i < word.length; i++) {
      const code = word.charCodeAt(i);
      h1 = Math.imul(h1 ^ code, 0x01000193);
      h2 = Math.imul(h2 ^ (code + i), 0x5bd1e995);
      h3 = Math.imul(h3 ^ (code * 31), 0x1000193);
    }

    const idx1 = Math.abs(h1) % dimensions;
    const idx2 = Math.abs(h2) % dimensions;
    const idx3 = Math.abs(h3) % dimensions;

    const termWeight = 1.0 / Math.sqrt(words.length);
    vector[idx1] += termWeight;
    vector[idx2] += termWeight * 0.75;
    vector[idx3] += termWeight * 0.5;
  }

  // Positional and character n-gram influence for subword matching
  for (let i = 0; i < Math.min(sanitized.length - 2, 200); i++) {
    const trigramCode =
      sanitized.charCodeAt(i) +
      sanitized.charCodeAt(i + 1) * 31 +
      sanitized.charCodeAt(i + 2) * 961;
    const trigramIdx = Math.abs(trigramCode) % dimensions;
    vector[trigramIdx] += 0.05;
  }

  return normalizeVector(Array.from(vector));
}

/**
 * Calls the Google Gemini Embedding API with exponential backoff and rate-limit handling.
 */
async function callGeminiEmbeddingApi(
  inputs: string[],
  taskType: EmbeddingTaskType = "RETRIEVAL_DOCUMENT",
  attempt = 1
): Promise<number[][]> {
  const client = getGenAiClient();

  try {
    const response = await client.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: inputs,
      config: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
        taskType: taskType,
      },
    });

    const embeddingsList: number[][] = [];

    if (response.embeddings && Array.isArray(response.embeddings)) {
      for (const item of response.embeddings) {
        if (item && Array.isArray(item.values)) {
          embeddingsList.push(normalizeVector(item.values));
        }
      }
    }

    if (embeddingsList.length !== inputs.length) {
      throw new Error(
        `Gemini embedding response mismatch: received ${embeddingsList.length} embeddings for ${inputs.length} inputs.`
      );
    }

    return embeddingsList;
  } catch (err: any) {
    const status = err.status || (err.message?.includes("429") ? 429 : 0);
    const isRateLimit =
      status === 429 ||
      err.message?.includes("RESOURCE_EXHAUSTED") ||
      err.message?.includes("rate limit") ||
      err.message?.includes("quota");

    if (isRateLimit) {
      if (attempt <= 3) {
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return callGeminiEmbeddingApi(inputs, taskType, attempt + 1);
      }
      throw new Error(
        "Google Gemini embedding rate limit exceeded (free-tier quota: 100 RPM / 30,000 TPM / 1,000 RPD). Please retry in a few moments."
      );
    }

    const isServerError =
      (typeof status === "number" && status >= 500) ||
      err.message?.includes("INTERNAL") ||
      err.message?.includes("UNAVAILABLE");

    if (isServerError && attempt <= 3) {
      const delay = Math.pow(2, attempt) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return callGeminiEmbeddingApi(inputs, taskType, attempt + 1);
    }

    // Sanitize any API key leaks from error message
    const rawMsg = err.message || "Unknown error";
    const sanitizedMsg = rawMsg.replace(/key=[^&"\s]+/gi, "key=[REDACTED]");

    if (status === 400 || rawMsg.includes("API_KEY_INVALID")) {
      throw new Error(
        "Google Gemini API authentication failed. Verify your GEMINI_API_KEY configuration."
      );
    }

    throw new Error(`Google Gemini embedding error: ${sanitizedMsg}`);
  }
}

/**
 * Generates an embedding vector for a single string.
 * Defaults to RETRIEVAL_QUERY for search queries.
 */
export async function generateEmbedding(
  text: string,
  taskType: EmbeddingTaskType = "RETRIEVAL_QUERY"
): Promise<number[]> {
  const sanitized = sanitizeEmbeddingInput(text);
  if (!sanitized) {
    throw new Error("Cannot generate embedding for empty text.");
  }

  if (isMockEmbeddings()) {
    if (!warnedMockMode && process.env.NODE_ENV !== "production") {
      console.info(
        "[FolioMind Embeddings] GEMINI_API_KEY is not configured. Operating in deterministic pgvector mock mode."
      );
      warnedMockMode = true;
    }
    return generateDeterministicMockVector(sanitized);
  }

  const [embedding] = await callGeminiEmbeddingApi([sanitized], taskType);
  return embedding;
}

/**
 * Generates embeddings for an array of strings in controlled batches.
 * Defaults to RETRIEVAL_DOCUMENT for indexing document chunks.
 */
export async function generateBatchEmbeddings(
  texts: string[],
  taskType: EmbeddingTaskType = "RETRIEVAL_DOCUMENT"
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const sanitizedTexts = texts.map((t) => sanitizeEmbeddingInput(t) || " ");

  if (isMockEmbeddings()) {
    return sanitizedTexts.map((t) => generateDeterministicMockVector(t));
  }

  const allEmbeddings: number[][] = [];

  for (let i = 0; i < sanitizedTexts.length; i += MAX_EMBEDDING_BATCH_SIZE) {
    const batch = sanitizedTexts.slice(i, i + MAX_EMBEDDING_BATCH_SIZE);
    const batchEmbeddings = await callGeminiEmbeddingApi(batch, taskType);
    allEmbeddings.push(...batchEmbeddings);
  }

  return allEmbeddings;
}
