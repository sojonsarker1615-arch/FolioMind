import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { processDocument } from "@/lib/pdf-processor";
import { getDocumentById, formatDbDocument } from "@/lib/documents";
import {
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMIT_CONFIGS,
} from "@/lib/rate-limiter";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/documents/[id]/process
 * Securely triggers server-side PDF text extraction, page parsing, and text chunking.
 *
 * Security:
 * - Requires active Clerk session mapped to PostgreSQL User
 * - Enforces server-side resource ownership (403 Forbidden for cross-tenant access)
 * - Guards against concurrent duplicate processing
 * - Enforces sliding-window rate limit (10 process requests per minute)
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    // Rate Limit Guard (Phase 10): 10 processes per minute
    const rateLimit = checkRateLimit(`process:${user.id}`, RATE_LIMIT_CONFIGS.PROCESS);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit, "Document processing rate limit exceeded. Please wait a moment.");
    }

    const result = await processDocument(id, user.id);
    const updatedDoc = await getDocumentById(id, user.id);

    return NextResponse.json({
      success: true,
      message: "Document parsed, chunked, and vector indexed successfully.",
      result,
      document: formatDbDocument(updatedDoc),
    });
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    if (error?.message?.includes("Forbidden")) {
      return NextResponse.json(
        { success: false, error: "Access denied. You do not own this document." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Document not found." },
        { status: 404 }
      );
    }

    if (error?.message?.includes("currently being processed")) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 409 }
      );
    }

    // Client/validation errors (e.g. encrypted, max pages exceeded, OCR needed)
    const isClientError =
      error?.message?.includes("encrypted") ||
      error?.message?.includes("password") ||
      error?.message?.includes("scanned") ||
      error?.message?.includes("OCR") ||
      error?.message?.includes("exceeding the maximum") ||
      error?.message?.includes("No extractable text") ||
      error?.message?.includes("malformed");

    if (isClientError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 422 }
      );
    }

    return safeErrorResponse(error, 500, "Failed to process document.");
  }
}
