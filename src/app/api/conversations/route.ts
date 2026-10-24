import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  listUserConversations,
  createUserConversation,
} from "@/lib/conversations";
import { safeErrorResponse } from "@/lib/error-handler";
import { checkRateLimit, createRateLimitResponse, RATE_LIMIT_CONFIGS } from "@/lib/rate-limiter";

export const dynamic = "force-dynamic";

/**
 * GET /api/conversations
 * Lists all conversations for the authenticated user ordered by most recently updated.
 */
export async function GET() {
  try {
    const user = await getCurrentDbUser();
    const conversations = await listUserConversations(user.id);

    return NextResponse.json(
      {
        success: true,
        conversations,
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0, must-revalidate",
        },
      }
    );
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized") || error?.message?.includes("Authentication")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/conversations",
      method: "GET",
      fallbackMessage: "Failed to retrieve conversations.",
    });
  }
}

/**
 * POST /api/conversations
 * Creates a new persistent conversation for the authenticated user.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentDbUser();

    // 1. Rate limiting check (shared search/convo limit: 30/min)
    const rateLimit = checkRateLimit(`convo:${user.id}`, RATE_LIMIT_CONFIGS.SEARCH);
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Empty or absent body is acceptable for creating a blank conversation
    }

    const { title, documentId } = body || {};

    if (title !== undefined && typeof title !== "string") {
      return NextResponse.json(
        { success: false, error: "Title must be a string." },
        { status: 400 }
      );
    }

    if (title && title.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: "Title must not exceed 100 characters." },
        { status: 400 }
      );
    }

    if (documentId !== undefined && documentId !== null && typeof documentId !== "string") {
      return NextResponse.json(
        { success: false, error: "Document ID must be a string." },
        { status: 400 }
      );
    }

    const conversation = await createUserConversation(user.id, {
      title: title?.trim(),
      documentId: documentId?.trim() || undefined,
    });

    return NextResponse.json(
      {
        success: true,
        conversation,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized") || error?.message?.includes("Authentication")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    if (
      error?.message?.includes("Forbidden") ||
      error?.message?.includes("permission") ||
      error?.message?.includes("Access denied")
    ) {
      return NextResponse.json(
        { success: false, error: "Access denied to target document." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Target document not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/conversations",
      method: "POST",
      fallbackMessage: "Failed to create conversation.",
    });
  }
}
