import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import { db } from "@/lib/db";
import { getStripeClient, isStripeConfigured, getAppUrl } from "@/lib/stripe";
import { checkRateLimit, createRateLimitResponse, RATE_LIMIT_CONFIGS } from "@/lib/rate-limiter";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/portal
 * Authenticated endpoint creating a Stripe Customer Billing Portal Session.
 * Allows users to manage payment methods, view invoices, and cancel/renew subscriptions.
 * Prevents accessing another user's customer record by querying strictly by authenticated user ID.
 */
export async function POST() {
  try {
    const user = await getCurrentDbUser();

    // 0. Rate limit check (max 10 portal requests per minute)
    const rateLimit = checkRateLimit(`billing:${user.id}`, RATE_LIMIT_CONFIGS.BILLING);
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    // 1. Verify Stripe Configuration
    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: "Stripe billing is not configured in this environment.",
          code: "STRIPE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // 2. Query the authenticated user's subscription record for externalCustomerId
    const sub = await db.subscription.findUnique({
      where: { userId: user.id },
      select: { externalCustomerId: true },
    });

    if (!sub?.externalCustomerId) {
      return NextResponse.json(
        {
          success: false,
          error: "No active billing profile found for this account. Please subscribe to a plan first.",
          code: "NO_CUSTOMER_RECORD",
        },
        { status: 400 }
      );
    }

    // 3. Create Stripe Billing Portal Session
    const stripe = getStripeClient();
    const appUrl = getAppUrl();

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: sub.externalCustomerId,
      return_url: `${appUrl}/settings`,
    });

    return NextResponse.json({
      success: true,
      url: portalSession.url,
    });
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized") || error?.message?.includes("Authentication")) {
      return NextResponse.json(
        { success: false, error: "Authentication required to access the billing portal." },
        { status: 401 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/stripe/portal",
      method: "POST",
      fallbackMessage: "Failed to create billing portal session.",
    });
  }
}
