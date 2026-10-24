import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { getDocumentPages } from "@/lib/pdf-processor";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/documents/[id]/pages
 * Retrieves all extracted page records for a document.
 * Requires ownership verification.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    const pages = await getDocumentPages(id, user.id);

    return NextResponse.json(
      {
        success: true,
        count: pages.length,
        pages: pages.map((p) => ({
          id: p.id,
          documentId: p.documentId,
          pageNumber: p.pageNumber,
          text: p.text,
          charCount: p.charCount,
          wordCount: p.wordCount,
          metadata: p.metadata,
          createdAt: p.createdAt.toISOString(),
        })),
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

    return safeErrorResponse(error, 500, "Failed to retrieve document pages.");
  }
}
