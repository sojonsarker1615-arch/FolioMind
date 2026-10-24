import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { getUserUsage } from "@/lib/subscriptions";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

/**
 * GET /api/usage
 * Authenticated endpoint returning the verified user's live usage metrics,
 * active subscription tier, and remaining free-plan quotas.
 * Does not accept client-supplied user IDs or parameters.
 */
export async function GET() {
  try {
    const user = await getCurrentDbUser();
    const usage = await getUserUsage(user.id);

    return NextResponse.json(
      {
        success: true,
        ...usage,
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
      endpoint: "/api/usage",
      method: "GET",
      fallbackMessage: "Failed to retrieve usage data.",
    });
  }
}
