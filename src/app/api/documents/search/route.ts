import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { generateEmbedding } from "@/lib/embeddings";
import { searchSimilarChunks, DEFAULT_TOP_K, MAX_TOP_K } from "@/lib/vector-store";
import { db } from "@/lib/db";
import { assertResourceOwnership } from "@/lib/auth";
import {
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMIT_CONFIGS,
} from "@/lib/rate-limiter";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

const MAX_QUERY_CHARS = 2000;

/**
 * POST /api/documents/search
 * Authenticated semantic similarity retrieval across processed PDF document chunks.
 *
 * Scopes:
 * - Specific document: supply "documentId"
 * - All user documents: omit "documentId"
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentDbUser();

    // Rate Limit Guard (Phase 10): 30 searches per minute
    const rateLimit = checkRateLimit(`search:${user.id}`, RATE_LIMIT_CONFIGS.SEARCH);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit, "Search rate limit exceeded. Please wait a moment.");
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { query, documentId, topK, minSimilarity } = body || {};

    // 1. Query validation
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Search query is required and cannot be empty." },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length > MAX_QUERY_CHARS) {
      return NextResponse.json(
        {
          success: false,
          error: `Query exceeds maximum length of ${MAX_QUERY_CHARS} characters.`,
        },
        { status: 400 }
      );
    }

    // 2. topK & minSimilarity validation
    const parsedTopK = topK !== undefined ? parseInt(String(topK), 10) : DEFAULT_TOP_K;
    if (isNaN(parsedTopK) || parsedTopK < 1) {
      return NextResponse.json(
        { success: false, error: "Parameter 'topK' must be a positive integer." },
        { status: 400 }
      );
    }
    const clampedTopK = Math.min(parsedTopK, MAX_TOP_K);

    const parsedMinSimilarity =
      minSimilarity !== undefined ? parseFloat(String(minSimilarity)) : 0.0;
    if (isNaN(parsedMinSimilarity) || parsedMinSimilarity < 0.0 || parsedMinSimilarity > 1.0) {
      return NextResponse.json(
        { success: false, error: "Parameter 'minSimilarity' must be a number between 0.0 and 1.0." },
        { status: 400 }
      );
    }

    // 3. Document scope validation (if documentId is provided)
    if (documentId && typeof documentId === "string") {
      const doc = await db.document.findUnique({
        where: { id: documentId },
        select: { id: true, userId: true, status: true, fileName: true },
      });

      if (!doc) {
        return NextResponse.json(
          { success: false, error: "Specified document was not found." },
          { status: 404 }
        );
      }

      try {
        assertResourceOwnership(doc.userId, user.id);
      } catch {
        return NextResponse.json(
          { success: false, error: "Access denied to the specified document." },
          { status: 403 }
        );
      }

      if (doc.status !== "READY") {
        return NextResponse.json(
          {
            success: false,
            error: `Document "${doc.fileName}" is currently in '${doc.status}' status and has not finished vector indexing.`,
          },
          { status: 400 }
        );
      }
    }

    // 4. Generate 1536-dimensional query embedding vector
    const queryEmbedding = await generateEmbedding(trimmedQuery);

    // 5. Execute user-isolated pgvector cosine similarity search
    const results = await searchSimilarChunks({
      queryEmbedding,
      userId: user.id,
      documentId: documentId || undefined,
      topK: clampedTopK,
      minSimilarity: parsedMinSimilarity,
    });

    return NextResponse.json({
      success: true,
      query: trimmedQuery,
      documentId: documentId || null,
      topK: clampedTopK,
      resultsCount: results.length,
      results,
    });
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized")) {
      return NextResponse.json(
        { success: false, error: "Authentication required to perform semantic search." },
        { status: 401 }
      );
    }

    return safeErrorResponse(error, 500, "An unexpected error occurred during semantic retrieval.");
  }
}
