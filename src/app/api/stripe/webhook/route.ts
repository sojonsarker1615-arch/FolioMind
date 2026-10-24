import { NextRequest, NextResponse } from "next/server";
import { getStripeClient, processStripeWebhookEvent } from "@/lib/stripe";
import { db } from "@/lib/db";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/webhook
 * Secure webhook handler for asynchronous Stripe subscription events.
 * 
 * Security & Reliability:
 * 1. Cryptographically verifies HMAC signatures using STRIPE_WEBHOOK_SECRET.
 * 2. Idempotently deduplicates events using the PostgreSQL stripe_events table.
 * 3. Never logs card numbers, API keys, or raw webhook secrets.
 * 4. Gracefully manages subscription transitions (active, trialing, past_due, canceled).
 */
export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET is not configured.");
    return NextResponse.json(
      { error: "Webhook secret is not configured on the server." },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    const rawBody = await req.text();
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err: any) {
    console.warn("[Stripe Webhook] Invalid signature verification:", err?.message);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${err?.message || "Invalid signature"}` },
      { status: 400 }
    );
  }

  try {
    // 1. Idempotency Check: prevent duplicate event processing
    const existing = await db.stripeEvent.findUnique({
      where: { id: event.id },
    });

    if (existing) {
      return NextResponse.json({
        received: true,
        deduplicated: true,
        eventId: event.id,
      });
    }

    // 2. Persist event ID to PostgreSQL
    await db.stripeEvent.create({
      data: {
        id: event.id,
        type: event.type,
      },
    });

    // 3. Process the event semantics (checkout, subscription lifecycle, invoice)
    const result = await processStripeWebhookEvent(event);

    return NextResponse.json({
      received: true,
      handled: result.handled,
      type: event.type,
      reason: result.reason,
    });
  } catch (err: any) {
    console.error(`[Stripe Webhook] Error processing event ${event.id} (${event.type}):`, err);
    return NextResponse.json(
      { error: "Webhook event handling encountered an internal error." },
      { status: 500 }
    );
  }
}
