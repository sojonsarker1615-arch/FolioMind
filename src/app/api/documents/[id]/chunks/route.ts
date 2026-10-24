import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { getDocumentChunks } from "@/lib/pdf-processor";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/documents/[id]/chunks
 * Retrieves all deterministic text chunks and page provenance metadata for a document.
 * Requires ownership verification.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    const chunks = await getDocumentChunks(id, user.id);

    return NextResponse.json(
      {
        success: true,
        count: chunks.length,
        chunks: chunks.map((c) => ({
          id: c.id,
          documentId: c.documentId,
          chunkIndex: c.chunkIndex,
          content: c.content,
          startPage: c.startPage,
          endPage: c.endPage,
          charCount: c.charCount,
          tokenCount: c.tokenCount,
          isEmbedded: c.isEmbedded,
          metadata: c.metadata,
          createdAt: c.createdAt.toISOString(),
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

    return safeErrorResponse(error, 500, "Failed to retrieve document chunks.");
  }
}
