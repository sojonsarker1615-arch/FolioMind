import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  getUserConversation,
  updateUserConversation,
  deleteUserConversation,
  linkDocumentToConversation,
} from "@/lib/conversations";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ conversationId: string }>;
}

/**
 * GET /api/conversations/[conversationId]
 * Retrieves conversation details and all associated messages with verified ownership.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { conversationId } = await params;

    if (!conversationId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID is required." },
        { status: 400 }
      );
    }

    const conversation = await getUserConversation(conversationId, user.id);

    return NextResponse.json(
      {
        success: true,
        conversation,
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

    if (
      error?.message?.includes("Forbidden") ||
      error?.message?.includes("permission") ||
      error?.message?.includes("Access denied")
    ) {
      return NextResponse.json(
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Conversation not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/conversations/[conversationId]",
      method: "GET",
      fallbackMessage: "Failed to retrieve conversation.",
    });
  }
}

/**
 * PATCH /api/conversations/[conversationId]
 * Updates conversation metadata (title, linked document).
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { conversationId } = await params;

    if (!conversationId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID is required." },
        { status: 400 }
      );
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

    const { title, documentId } = body || {};

    if (title === undefined && documentId === undefined) {
      return NextResponse.json(
        { success: false, error: "At least one field (title or documentId) must be provided." },
        { status: 400 }
      );
    }

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: "Title must be a non-empty string." },
          { status: 400 }
        );
      }
      if (title.length > 100) {
        return NextResponse.json(
          { success: false, error: "Title must not exceed 100 characters." },
          { status: 400 }
        );
      }
    }

    if (documentId !== undefined) {
      if (typeof documentId !== "string" || documentId.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: "Document ID must be a non-empty string." },
          { status: 400 }
        );
      }
      await linkDocumentToConversation(conversationId, user.id, documentId.trim());
    }

    let updatedConversation;
    if (title !== undefined) {
      updatedConversation = await updateUserConversation(conversationId, user.id, {
        title: title.trim(),
      });
    } else {
      updatedConversation = await getUserConversation(conversationId, user.id);
    }

    return NextResponse.json({
      success: true,
      conversation: updatedConversation,
    });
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
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Conversation or document not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/conversations/[conversationId]",
      method: "PATCH",
      fallbackMessage: "Failed to update conversation.",
    });
  }
}

/**
 * DELETE /api/conversations/[conversationId]
 * Deletes a conversation and its messages with ownership verification.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { conversationId } = await params;

    if (!conversationId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID is required." },
        { status: 400 }
      );
    }

    await deleteUserConversation(conversationId, user.id);

    return NextResponse.json({
      success: true,
      message: "Conversation deleted successfully.",
    });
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
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Conversation not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/conversations/[conversationId]",
      method: "DELETE",
      fallbackMessage: "Failed to delete conversation.",
    });
  }
}
