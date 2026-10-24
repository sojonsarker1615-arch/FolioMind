import Stripe from "stripe";
import { db } from "@/lib/db";
import { SubscriptionPlan, SubscriptionStatus } from "@prisma/client";

// ==============================================================================
// FolioMind — Stripe Billing & Subscription Service (Phase 9 — Layer B)
// ==============================================================================
// Secure checkout sessions, customer portal routing, and webhook event handling.
// Maintains separation between billing status and server-enforced entitlements.
// ==============================================================================

let stripeInstance: Stripe | null = null;

/**
 * Returns the initialized Stripe SDK singleton.
 * Throws a clean error if STRIPE_SECRET_KEY is not configured.
 */
export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "Stripe secret key is not configured. Set STRIPE_SECRET_KEY in your environment variables."
    );
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(secretKey, {
      apiVersion: "2025-02-24.acacia" as any,
      appInfo: {
        name: "FolioMind AI",
        version: "0.1.0",
      },
    });
  }

  return stripeInstance;
}

/**
 * Checks whether Stripe secret key is present in environment variables.
 */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/**
 * Returns the canonical application public URL.
 */
export function getAppUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

/**
 * Resolves the server-configured Stripe Price ID for a plan and billing interval.
 */
export function getPriceIdForPlan(
  plan: string,
  interval: "month" | "year" = "month"
): string | null {
  const normalized = plan.toLowerCase();
  if (normalized !== "pro") {
    return null;
  }

  if (interval === "year") {
    return process.env.STRIPE_PRICE_PRO_ANNUAL || null;
  }

  return process.env.STRIPE_PRICE_PRO_MONTHLY || null;
}

/**
 * Retrieves the Stripe Customer ID for an authenticated user,
 * or creates a new Stripe Customer record if one does not already exist.
 */
export async function getOrCreateStripeCustomer(user: {
  id: string;
  email?: string | null;
  name?: string | null;
}): Promise<string> {
  const stripe = getStripeClient();

  // 1. Check existing subscription record in database
  const existingSub = await db.subscription.findUnique({
    where: { userId: user.id },
    select: { externalCustomerId: true },
  });

  if (existingSub?.externalCustomerId) {
    return existingSub.externalCustomerId;
  }

  // 2. Create customer in Stripe
  const customer = await stripe.customers.create({
    email: user.email || undefined,
    name: user.name || undefined,
    metadata: {
      userId: user.id,
      appName: "FolioMind",
    },
  });

  // 3. Upsert subscription record with the new externalCustomerId
  await db.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      externalCustomerId: customer.id,
      plan: SubscriptionPlan.FREE,
      status: SubscriptionStatus.INACTIVE,
    },
    update: {
      externalCustomerId: customer.id,
    },
  });

  return customer.id;
}

/**
 * Maps a Stripe subscription status string to the Prisma SubscriptionStatus enum.
 */
export function mapStripeStatusToSubscriptionStatus(
  status: Stripe.Subscription.Status
): SubscriptionStatus {
  switch (status) {
    case "active":
      return SubscriptionStatus.ACTIVE;
    case "trialing":
      return SubscriptionStatus.TRIALING;
    case "past_due":
      return SubscriptionStatus.PAST_DUE;
    case "canceled":
      return SubscriptionStatus.CANCELED;
    case "unpaid":
      return SubscriptionStatus.UNPAID;
    case "incomplete":
    case "incomplete_expired":
    case "paused":
    default:
      return SubscriptionStatus.INACTIVE;
  }
}

/**
 * Handles verified Stripe webhook events idempotently and updates database subscription records.
 */
export async function processStripeWebhookEvent(event: Stripe.Event): Promise<{
  handled: boolean;
  eventType: string;
  reason?: string;
}> {
  switch (event.type) {
    // -------------------------------------------------------------------------
    // 1. Checkout Session Completed
    // -------------------------------------------------------------------------
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.mode !== "subscription") {
        return { handled: true, eventType: event.type, reason: "Non-subscription session ignored" };
      }

      const subscriptionId = session.subscription as string | null;
      const customerId = session.customer as string | null;
      let userId = session.metadata?.userId;

      if (!userId && customerId) {
        const subRecord = await db.subscription.findFirst({
          where: { externalCustomerId: customerId },
          select: { userId: true },
        });
        userId = subRecord?.userId;
      }

      if (!userId) {
        return {
          handled: false,
          eventType: event.type,
          reason: "Could not resolve userId from session metadata or customer ID",
        };
      }

      // Fetch the full subscription details from Stripe if live client is configured
      let stripeSubscription: Stripe.Subscription | null = null;
      if (subscriptionId && isStripeConfigured()) {
        try {
          const stripe = getStripeClient();
          stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
        } catch (subErr) {
          console.error("[Stripe Service] Error retrieving subscription:", subErr);
        }
      }

      const rawSub = stripeSubscription as any;
      const priceId = stripeSubscription?.items?.data[0]?.price?.id || null;
      const status = stripeSubscription
        ? mapStripeStatusToSubscriptionStatus(stripeSubscription.status)
        : SubscriptionStatus.ACTIVE;

      const currentPeriodStart = rawSub?.current_period_start
        ? new Date(rawSub.current_period_start * 1000)
        : new Date();
      const currentPeriodEnd = rawSub?.current_period_end
        ? new Date(rawSub.current_period_end * 1000)
        : null;
      const cancelAtPeriodEnd = rawSub?.cancel_at_period_end ?? false;

      await db.subscription.upsert({
        where: { userId },
        create: {
          userId,
          externalCustomerId: customerId,
          externalSubscriptionId: subscriptionId,
          externalPriceId: priceId,
          plan: SubscriptionPlan.PRO,
          status,
          currentPeriodStart,
          currentPeriodEnd,
          cancelAtPeriodEnd,
        },
        update: {
          externalCustomerId: customerId || undefined,
          externalSubscriptionId: subscriptionId || undefined,
          externalPriceId: priceId || undefined,
          plan: SubscriptionPlan.PRO,
          status,
          currentPeriodStart,
          currentPeriodEnd,
          cancelAtPeriodEnd,
        },
      });

      return { handled: true, eventType: event.type };
    }

    // -------------------------------------------------------------------------
    // 2. Subscription Created or Updated
    // -------------------------------------------------------------------------
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const rawSub = sub as any;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      let userId: string | undefined = sub.metadata?.userId;

      if (!userId && customerId) {
        const subRecord = await db.subscription.findFirst({
          where: { externalCustomerId: customerId },
          select: { userId: true },
        });
        userId = subRecord?.userId;
      }

      if (!userId) {
        return {
          handled: false,
          eventType: event.type,
          reason: "Could not resolve userId from subscription metadata or customer ID",
        };
      }

      const status = mapStripeStatusToSubscriptionStatus(sub.status);
      const priceId = sub.items?.data[0]?.price?.id || null;
      const currentPeriodStart = rawSub.current_period_start
        ? new Date(rawSub.current_period_start * 1000)
        : new Date();
      const currentPeriodEnd = rawSub.current_period_end
        ? new Date(rawSub.current_period_end * 1000)
        : null;

      await db.subscription.upsert({
        where: { userId },
        create: {
          userId,
          externalCustomerId: customerId,
          externalSubscriptionId: sub.id,
          externalPriceId: priceId,
          plan: SubscriptionPlan.PRO,
          status,
          currentPeriodStart,
          currentPeriodEnd,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
        update: {
          externalSubscriptionId: sub.id,
          externalPriceId: priceId || undefined,
          plan: SubscriptionPlan.PRO,
          status,
          currentPeriodStart,
          currentPeriodEnd,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
      });

      return { handled: true, eventType: event.type };
    }

    // -------------------------------------------------------------------------
    // 3. Subscription Deleted (Cancelled)
    // -------------------------------------------------------------------------
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const rawSub = sub as any;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

      const subRecord = await db.subscription.findFirst({
        where: {
          OR: [
            { externalSubscriptionId: sub.id },
            { externalCustomerId: customerId },
          ],
        },
      });

      if (!subRecord) {
        return {
          handled: true,
          eventType: event.type,
          reason: "Subscription record not found in database; already clean",
        };
      }

      await db.subscription.update({
        where: { id: subRecord.id },
        data: {
          status: SubscriptionStatus.CANCELED,
          cancelAtPeriodEnd: true,
          currentPeriodEnd: rawSub.current_period_end
            ? new Date(rawSub.current_period_end * 1000)
            : new Date(),
        },
      });

      return { handled: true, eventType: event.type };
    }

    // -------------------------------------------------------------------------
    // 4. Invoice Payment Succeeded
    // -------------------------------------------------------------------------
    case "invoice.payment_succeeded": {
      const invoice = event.data.object as any;
      const subscriptionId =
        typeof invoice.subscription === "string"
          ? invoice.subscription
          : (invoice.subscription?.id || invoice.lines?.data?.[0]?.subscription);

      if (!subscriptionId) {
        return { handled: true, eventType: event.type, reason: "Non-subscription invoice" };
      }

      const subRecord = await db.subscription.findUnique({
        where: { externalSubscriptionId: subscriptionId },
      });

      if (subRecord) {
        await db.subscription.update({
          where: { id: subRecord.id },
          data: {
            status: SubscriptionStatus.ACTIVE,
          },
        });
      }

      return { handled: true, eventType: event.type };
    }

    // -------------------------------------------------------------------------
    // 5. Invoice Payment Failed
    // -------------------------------------------------------------------------
    case "invoice.payment_failed": {
      const invoice = event.data.object as any;
      const subscriptionId =
        typeof invoice.subscription === "string"
          ? invoice.subscription
          : (invoice.subscription?.id || invoice.lines?.data?.[0]?.subscription);

      if (!subscriptionId) {
        return { handled: true, eventType: event.type, reason: "Non-subscription invoice" };
      }

      const subRecord = await db.subscription.findUnique({
        where: { externalSubscriptionId: subscriptionId },
      });

      if (subRecord) {
        await db.subscription.update({
          where: { id: subRecord.id },
          data: {
            status: SubscriptionStatus.PAST_DUE,
          },
        });
      }

      return { handled: true, eventType: event.type };
    }

    default:
      return { handled: false, eventType: event.type, reason: "Unhandled event type" };
  }
}
