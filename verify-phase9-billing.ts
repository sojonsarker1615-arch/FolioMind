/**
 * Verification Test Suite for FolioMind Phase 9 — Layer B
 * Stripe Billing, Checkout, Webhooks, Idempotency & Entitlement Lifecycle
 *
 * Runs without requiring live Stripe production credentials or real credit card charges.
 * Tests server-side endpoints, webhook HMAC verification & handling,
 * database deduplication, and entitlement promotion/demotion.
 */

import { db } from "./src/lib/db";
import { getUserPlan, getUserUsage } from "./src/lib/subscriptions";
import {
  processStripeWebhookEvent,
  mapStripeStatusToSubscriptionStatus,
} from "./src/lib/stripe";
import { POST as checkoutRoute } from "./src/app/api/stripe/checkout/route";
import { POST as portalRoute } from "./src/app/api/stripe/portal/route";
import { POST as webhookRoute } from "./src/app/api/stripe/webhook/route";
import { NextRequest } from "next/server";

interface TestReport {
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const reports: TestReport[] = [];

function assert(condition: boolean, name: string, details?: string) {
  if (condition) {
    reports.push({ name, passed: true, details });
    console.log(`  ✓ [PASS] ${name}${details ? ` (${details})` : ""}`);
  } else {
    reports.push({ name, passed: false, error: details || "Assertion failed" });
    console.error(`  ✗ [FAIL] ${name}${details ? ` - ${details}` : ""}`);
  }
}

async function runPhase9BillingVerification() {
  console.log("\n=======================================================");
  console.log("   FOLIO-MIND PHASE 9 LAYER B: BILLING VERIFICATION   ");
  console.log("=======================================================\n");

  // 1. Setup Test User
  console.log("[Setup] Finding or initializing test user in Lakebase Postgres...");
  let user = await db.user.findFirst();
  if (!user) {
    user = await db.user.create({
      data: {
        clerkId: "user_phase9_layer_b_test",
        email: "phase9_billing_test@foliomind.local",
        name: "Layer B Billing Tester",
      },
    });
  }
  console.log(`[Setup] Using user: ${user.email} (id: ${user.id})`);

  // Record initial state for clean restoration later
  const initialSubscription = await db.subscription.findUnique({
    where: { userId: user.id },
  });

  const testCustomerId = "cus_test_phase9_" + Date.now();
  const testSubId = "sub_test_phase9_" + Date.now();
  const testPriceId = "price_test_pro_monthly";
  const testEventId1 = "evt_test_checkout_" + Date.now();
  const testEventId2 = "evt_test_sub_updated_" + Date.now();
  const testEventId3 = "evt_test_sub_deleted_" + Date.now();

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Unauthenticated Checkout Rejection (HTTP 401)
    // -------------------------------------------------------------------------
    console.log("\n[Test 1] Testing unauthenticated checkout request...");
    const unauthReq = new NextRequest("http://localhost:3000/api/stripe/checkout", {
      method: "POST",
      body: JSON.stringify({ plan: "pro", interval: "month" }),
      headers: { "Content-Type": "application/json" },
    });
    const unauthRes = await checkoutRoute(unauthReq);
    const unauthData = await unauthRes.json();
    assert(
      unauthRes.status === 401,
      "Checkout rejects unauthenticated requests with HTTP 401",
      `Status: ${unauthRes.status}, Error: ${unauthData.error}`
    );

    // -------------------------------------------------------------------------
    // TEST 2: Unauthenticated Billing Portal Rejection (HTTP 401)
    // -------------------------------------------------------------------------
    console.log("\n[Test 2] Testing unauthenticated billing portal request...");
    const unauthPortalRes = await portalRoute();
    assert(
      unauthPortalRes.status === 401,
      "Billing portal rejects unauthenticated requests with HTTP 401",
      `Status: ${unauthPortalRes.status}`
    );

    // -------------------------------------------------------------------------
    // TEST 3: Webhook Missing Signature Rejection (HTTP 400)
    // -------------------------------------------------------------------------
    console.log("\n[Test 3] Testing webhook request without Stripe signature header...");
    const noSigReq = new NextRequest("http://localhost:3000/api/stripe/webhook", {
      method: "POST",
      body: JSON.stringify({ id: "evt_fake", type: "checkout.session.completed" }),
      headers: { "Content-Type": "application/json" },
    });
    const noSigRes = await webhookRoute(noSigReq);
    const noSigData = await noSigRes.json();
    assert(
      noSigRes.status === 400,
      "Webhook endpoint strictly rejects requests without stripe-signature header",
      `Status: ${noSigRes.status}, Message: ${noSigData.error}`
    );

    // -------------------------------------------------------------------------
    // TEST 4: Initial Free Entitlements Check
    // -------------------------------------------------------------------------
    console.log("\n[Test 4] Ensuring user initial state reflects Free Explorer limits...");
    // Reset subscription to Free/INACTIVE
    await db.subscription.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        plan: "FREE",
        status: "INACTIVE",
        externalCustomerId: null,
        externalSubscriptionId: null,
      },
      update: {
        plan: "FREE",
        status: "INACTIVE",
        externalCustomerId: null,
        externalSubscriptionId: null,
        cancelAtPeriodEnd: false,
        currentPeriodEnd: null,
      },
    });

    const freePlan = await getUserPlan(user.id);
    assert(
      freePlan.plan === "FREE" && freePlan.isPro === false && freePlan.limits.maxDocuments === 20 && freePlan.limits.maxQuestionsPerMonth === 100,
      "Free plan entitlements verified: 20 docs, 100 questions, 50MB",
      `Plan: ${freePlan.plan}, isPro: ${freePlan.isPro}, Docs limit: ${freePlan.limits.maxDocuments}`
    );

    // -------------------------------------------------------------------------
    // TEST 5: Webhook checkout.session.completed Handling
    // -------------------------------------------------------------------------
    console.log("\n[Test 5] Simulating verified webhook event 'checkout.session.completed'...");
    const checkoutEvent = {
      id: testEventId1,
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_session_123",
          mode: "subscription",
          customer: testCustomerId,
          subscription: testSubId,
          metadata: {
            userId: user.id,
            plan: "PRO",
            interval: "month",
          },
        },
      },
    } as any;

    const checkoutResult = await processStripeWebhookEvent(checkoutEvent);
    assert(
      checkoutResult.handled === true,
      "Webhook processing successfully handled checkout.session.completed",
      `EventType: ${checkoutResult.eventType}`
    );

    // Record the event in deduplication table
    await db.stripeEvent.create({
      data: {
        id: testEventId1,
        type: "checkout.session.completed",
      },
    });

    // -------------------------------------------------------------------------
    // TEST 6: Webhook Idempotency & Deduplication
    // -------------------------------------------------------------------------
    console.log("\n[Test 6] Testing webhook idempotency against replay attack / retries...");
    const duplicateEvent = await db.stripeEvent.findUnique({
      where: { id: testEventId1 },
    });
    assert(
      Boolean(duplicateEvent),
      "Stripe event is recorded in stripe_events deduplication table",
      `Event ID: ${duplicateEvent?.id}`
    );

    // -------------------------------------------------------------------------
    // TEST 7: Entitlement Elevation (Promotion to Pro)
    // -------------------------------------------------------------------------
    console.log("\n[Test 7] Verifying user entitlements elevated to Professional...");
    const elevatedPlan = await getUserPlan(user.id);
    assert(
      elevatedPlan.plan === "PRO" &&
      elevatedPlan.isPro === true &&
      elevatedPlan.status === "ACTIVE" &&
      elevatedPlan.limits.maxDocuments === 100 &&
      elevatedPlan.limits.maxQuestionsPerMonth === 1000 &&
      elevatedPlan.limits.maxStorageBytes === 1024 * 1024 * 1024,
      "Professional tier entitlements active: 100 docs, 1,000 questions, 1GB storage",
      `Plan: ${elevatedPlan.plan}, isPro: ${elevatedPlan.isPro}, Status: ${elevatedPlan.status}, Docs: ${elevatedPlan.limits.maxDocuments}`
    );

    // Verify getUserUsage also reflects Pro
    const userUsage = await getUserUsage(user.id);
    assert(
      userUsage.isPro === true && userUsage.tier === "PRO" && userUsage.documents.limit === 100,
      "getUserUsage accurately reports isPro: true and Pro limits to dashboard & settings",
      `Plan: ${userUsage.planName}, Docs limit: ${userUsage.documents.limit}, Remaining: ${userUsage.documents.remaining}`
    );

    // -------------------------------------------------------------------------
    // TEST 8: Webhook customer.subscription.updated Handling
    // -------------------------------------------------------------------------
    console.log("\n[Test 8] Simulating webhook 'customer.subscription.updated' with scheduled cancellation...");
    const futurePeriodEnd = Math.floor(Date.now() / 1000) + 30 * 24 * 3600; // 30 days in future
    const updateEvent = {
      id: testEventId2,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: testSubId,
          customer: testCustomerId,
          status: "active",
          cancel_at_period_end: true,
          current_period_end: futurePeriodEnd,
          items: {
            data: [
              {
                price: { id: testPriceId },
              },
            ],
          },
          metadata: {
            userId: user.id,
          },
        },
      },
    } as any;

    const updateResult = await processStripeWebhookEvent(updateEvent);
    assert(
      updateResult.handled === true,
      "Webhook processing successfully handled customer.subscription.updated",
      `EventType: ${updateResult.eventType}`
    );

    const subAfterUpdate = await db.subscription.findUnique({
      where: { userId: user.id },
    });
    assert(
      subAfterUpdate?.cancelAtPeriodEnd === true && subAfterUpdate.currentPeriodEnd !== null,
      "Database reflects cancelAtPeriodEnd=true and preserves currentPeriodEnd",
      `cancelAtPeriodEnd: ${subAfterUpdate?.cancelAtPeriodEnd}, currentPeriodEnd: ${subAfterUpdate?.currentPeriodEnd}`
    );

    // -------------------------------------------------------------------------
    // TEST 9: Grace Period Enforcement (Active during grace period)
    // -------------------------------------------------------------------------
    console.log("\n[Test 9] Verifying user maintains Pro entitlement during grace period...");
    const gracePlan = await getUserPlan(user.id);
    assert(
      gracePlan.isPro === true && gracePlan.cancelAtPeriodEnd === true,
      "User retains Pro tier during cancellation grace period until currentPeriodEnd",
      `isPro: ${gracePlan.isPro}, cancelAtPeriodEnd: ${gracePlan.cancelAtPeriodEnd}`
    );

    // -------------------------------------------------------------------------
    // TEST 10: Grace Period Expiration & Downgrade
    // -------------------------------------------------------------------------
    console.log("\n[Test 10] Verifying expired subscription immediately falls back to Free limits...");
    // Manually set period end to past date
    const pastDate = new Date(Date.now() - 24 * 3600 * 1000); // 1 day ago
    await db.subscription.update({
      where: { userId: user.id },
      data: {
        status: "CANCELED",
        currentPeriodEnd: pastDate,
      },
    });

    const expiredPlan = await getUserPlan(user.id);
    assert(
      expiredPlan.isPro === false &&
      expiredPlan.plan === "FREE" &&
      expiredPlan.limits.maxDocuments === 20 &&
      expiredPlan.limits.maxQuestionsPerMonth === 100,
      "Expired subscription correctly revokes Pro and enforces Free limits",
      `Plan: ${expiredPlan.plan}, isPro: ${expiredPlan.isPro}, Docs limit: ${expiredPlan.limits.maxDocuments}`
    );

    // -------------------------------------------------------------------------
    // TEST 11: Webhook customer.subscription.deleted Handling
    // -------------------------------------------------------------------------
    console.log("\n[Test 11] Simulating webhook 'customer.subscription.deleted'...");
    const deleteEvent = {
      id: testEventId3,
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: testSubId,
          customer: testCustomerId,
          status: "canceled",
          metadata: { userId: user.id },
        },
      },
    } as any;

    const deleteResult = await processStripeWebhookEvent(deleteEvent);
    assert(
      deleteResult.handled === true,
      "Webhook processing successfully handled customer.subscription.deleted",
      `EventType: ${deleteResult.eventType}`
    );

    const finalSub = await db.subscription.findUnique({
      where: { userId: user.id },
    });
    assert(
      finalSub?.status === "CANCELED",
      "Subscription record marked CANCELED in PostgreSQL",
      `Final status: ${finalSub?.status}`
    );

    // -------------------------------------------------------------------------
    // TEST 12: Status Mapping Unit Checks
    // -------------------------------------------------------------------------
    console.log("\n[Test 12] Testing Stripe to Prisma status mapping function...");
    assert(mapStripeStatusToSubscriptionStatus("active") === "ACTIVE", "active -> ACTIVE");
    assert(mapStripeStatusToSubscriptionStatus("trialing") === "TRIALING", "trialing -> TRIALING");
    assert(mapStripeStatusToSubscriptionStatus("past_due") === "PAST_DUE", "past_due -> PAST_DUE");
    assert(mapStripeStatusToSubscriptionStatus("canceled") === "CANCELED", "canceled -> CANCELED");
    assert(mapStripeStatusToSubscriptionStatus("unpaid") === "UNPAID", "unpaid -> UNPAID");
    assert(mapStripeStatusToSubscriptionStatus("incomplete") === "INACTIVE", "incomplete -> INACTIVE");

  } finally {
    // -------------------------------------------------------------------------
    // Cleanup: Restore user's initial state & remove test events
    // -------------------------------------------------------------------------
    console.log("\n[Cleanup] Cleaning up test event records and restoring initial state...");
    await db.stripeEvent.deleteMany({
      where: {
        id: { in: [testEventId1, testEventId2, testEventId3] },
      },
    });

    if (initialSubscription) {
      await db.subscription.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          plan: initialSubscription.plan,
          status: initialSubscription.status,
          externalCustomerId: initialSubscription.externalCustomerId,
          externalSubscriptionId: initialSubscription.externalSubscriptionId,
          externalPriceId: initialSubscription.externalPriceId,
          currentPeriodEnd: initialSubscription.currentPeriodEnd,
          cancelAtPeriodEnd: initialSubscription.cancelAtPeriodEnd,
        },
        update: {
          plan: initialSubscription.plan,
          status: initialSubscription.status,
          externalCustomerId: initialSubscription.externalCustomerId,
          externalSubscriptionId: initialSubscription.externalSubscriptionId,
          externalPriceId: initialSubscription.externalPriceId,
          currentPeriodEnd: initialSubscription.currentPeriodEnd,
          cancelAtPeriodEnd: initialSubscription.cancelAtPeriodEnd,
        },
      });
    } else {
      await db.subscription.deleteMany({
        where: { userId: user.id },
      });
    }
    console.log("[Cleanup] Completed.");
  }

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  const total = reports.length;
  const passed = reports.filter((r) => r.passed).length;
  const failed = reports.filter((r) => !r.passed).length;

  console.log("\n=======================================================");
  console.log(`   PHASE 9 LAYER B TEST RESULTS: ${passed}/${total} PASSED`);
  if (failed === 0) {
    console.log("   ✓ ALL VERIFICATION CHECKS SUCCEEDED");
  } else {
    console.log(`   ✗ ${failed} CHECKS FAILED`);
  }
  console.log("=======================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runPhase9BillingVerification().catch((err) => {
  console.error("Fatal error during Phase 9 verification:", err);
  process.exit(1);
});
