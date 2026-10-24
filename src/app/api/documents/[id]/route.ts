import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  getDocumentById,
  deleteDocument,
  formatDbDocument,
} from "@/lib/documents";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/documents/[id]
 * Retrieves document details with strict ownership verification.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    const document = await getDocumentById(id, user.id);
    return NextResponse.json(
      {
        success: true,
        document: formatDbDocument(document),
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0, must-revalidate",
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

    if (error?.message?.includes("Forbidden")) {
      return NextResponse.json(
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Document not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/documents/[id]",
      method: "GET",
      fallbackMessage: "Failed to retrieve document.",
    });
  }
}

/**
 * DELETE /api/documents/[id]
 * Deletes a document from both S3 object storage and PostgreSQL database.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    const result = await deleteDocument(id, user.id);
    return NextResponse.json({
      success: true,
      message: "Document deleted successfully.",
      id: result.id,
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
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("not found")) {
      return NextResponse.json(
        { success: false, error: "Document not found." },
        { status: 404 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/documents/[id]",
      method: "DELETE",
      fallbackMessage: "Failed to delete document.",
    });
  }
}
