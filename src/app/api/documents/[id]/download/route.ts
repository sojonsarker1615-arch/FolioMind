import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { getDocumentDownloadUrl } from "@/lib/documents";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/documents/[id]/download
 * Generates a short-lived presigned URL (1 hour expiry) for authorized document retrieval.
 * Supports query param `?action=redirect` to automatically redirect the browser to the file.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentDbUser();
    const { id } = await params;

    const downloadInfo = await getDocumentDownloadUrl(id, user.id, 3600);

    const shouldRedirect = req.nextUrl.searchParams.get("action") === "redirect";
    if (shouldRedirect) {
      return NextResponse.redirect(downloadInfo.downloadUrl, {
        headers: {
          "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        downloadUrl: downloadInfo.downloadUrl,
        fileName: downloadInfo.fileName,
        mimeType: downloadInfo.mimeType,
        expiresIn: 3600,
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

    return safeErrorResponse(error, 500, "Failed to generate download URL.");
  }
}
