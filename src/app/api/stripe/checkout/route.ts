import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  getStripeClient,
  isStripeConfigured,
  getPriceIdForPlan,
  getOrCreateStripeCustomer,
  getAppUrl,
} from "@/lib/stripe";
import { getUserPlan } from "@/lib/subscriptions";
import { checkRateLimit, createRateLimitResponse, RATE_LIMIT_CONFIGS } from "@/lib/rate-limiter";
import { safeErrorResponse } from "@/lib/error-handler";

export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/checkout
 * Authenticated endpoint creating a secure Stripe Checkout Session.
 * Derives user identity strictly from verified session (never trusts client parameters).
 * Enforces server-side Price IDs, customer association, and idempotency protection.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentDbUser();

    // 0. Rate limit check (max 10 checkout/billing attempts per minute)
    const rateLimit = checkRateLimit(`billing:${user.id}`, RATE_LIMIT_CONFIGS.BILLING);
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Empty body defaults to pro/month
    }

    const plan = (body.plan || "pro").toString().toLowerCase();
    const interval = (body.interval || "month").toString().toLowerCase() as "month" | "year";

    // 1. Validate Plan & Interval parameters
    if (plan === "free") {
      return NextResponse.json(
        {
          success: false,
          error: "Free Explorer is the default plan for all registered accounts and does not require checkout.",
        },
        { status: 400 }
      );
    }

    if (plan === "enterprise") {
      return NextResponse.json(
        {
          success: false,
          error: "Enterprise licensing requires custom setup. Please contact sales for dedicated enterprise agreements.",
        },
        { status: 400 }
      );
    }

    if (plan !== "pro") {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid plan '${plan}'. Supported plans are 'pro' and 'enterprise'.`,
        },
        { status: 400 }
      );
    }

    if (interval !== "month" && interval !== "year") {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid billing interval. Allowed values are 'month' and 'year'.",
        },
        { status: 400 }
      );
    }

    // 2. Verify Stripe Configuration
    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: "Stripe billing is not configured in this environment. Please configure STRIPE_SECRET_KEY.",
          code: "STRIPE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // 3. Resolve Server-Configured Price ID
    const priceId = getPriceIdForPlan(plan, interval);
    if (!priceId) {
      return NextResponse.json(
        {
          success: false,
          error: `Stripe Price ID for plan '${plan}' (${interval}) is not configured. Set STRIPE_PRICE_PRO_MONTHLY or STRIPE_PRICE_PRO_ANNUAL.`,
          code: "PRICE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // 4. Check if User Already has an Active Pro Subscription
    const userPlan = await getUserPlan(user.id);
    if (userPlan.isPro && userPlan.status === "ACTIVE" && !userPlan.cancelAtPeriodEnd) {
      return NextResponse.json(
        {
          success: false,
          error: "You are already actively subscribed to the Professional plan. Use the billing portal to manage your subscription.",
          code: "ALREADY_SUBSCRIBED",
        },
        { status: 400 }
      );
    }

    // 5. Get or Create Customer in Stripe
    const customerId = await getOrCreateStripeCustomer(user);
    const stripe = getStripeClient();
    const appUrl = getAppUrl();

    // 6. Create Stripe Checkout Session with Idempotency
    const idempotencyWindow = Math.floor(Date.now() / 30000); // 30-second window
    const idempotencyKey = `cs_${user.id}_${plan}_${interval}_${idempotencyWindow}`;

    const session = await stripe.checkout.sessions.create(
      {
        customer: customerId,
        mode: "subscription",
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        success_url: `${appUrl}/pricing?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/pricing?payment=cancelled`,
        metadata: {
          userId: user.id,
          plan: "PRO",
          interval,
        },
        subscription_data: {
          metadata: {
            userId: user.id,
            plan: "PRO",
          },
        },
        allow_promotion_codes: true,
        billing_address_collection: "auto",
      },
      {
        idempotencyKey,
      }
    );

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized") || error?.message?.includes("Authentication")) {
      return NextResponse.json(
        { success: false, error: "Authentication required to initiate checkout." },
        { status: 401 }
      );
    }

    return safeErrorResponse(error, {
      endpoint: "/api/stripe/checkout",
      method: "POST",
      fallbackMessage: "Failed to create checkout session.",
    });
  }
}
