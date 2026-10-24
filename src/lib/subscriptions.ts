import { db } from "@/lib/db";
import { formatBytes } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import { isStripeConfigured } from "@/lib/stripe";

// ==============================================================================
// FolioMind — Subscription & Quota Management Service (Phase 9 — Layer A)
// ==============================================================================
// Server-side usage tracking, plan entitlements, and atomic quota enforcement.
// Protects against quota bypass under concurrent upload or chat requests.
// ==============================================================================

export type PlanTier = "FREE" | "PRO" | "ENTERPRISE";

export interface PlanLimits {
  tier: PlanTier;
  displayName: string;
  maxDocuments: number;
  maxStorageBytes: number;
  maxQuestionsPerMonth: number;
  maxFileSizeMB: number;
}

/**
 * Intended plan limits for FolioMind tiers.
 * Overridable via environment variables for staging/testing.
 */
export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  FREE: {
    tier: "FREE",
    displayName: "Free Explorer",
    maxDocuments: parseInt(process.env.FREE_TIER_MAX_DOCUMENTS || "20", 10),
    maxStorageBytes: parseInt(process.env.FREE_TIER_MAX_STORAGE_MB || "50", 10) * 1024 * 1024,
    maxQuestionsPerMonth: parseInt(process.env.FREE_TIER_MAX_QUESTIONS || "100", 10),
    maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || "10", 10),
  },
  PRO: {
    tier: "PRO",
    displayName: "Professional",
    maxDocuments: parseInt(process.env.PRO_TIER_MAX_DOCUMENTS || "100", 10),
    maxStorageBytes: parseInt(process.env.PRO_TIER_MAX_STORAGE_MB || "1024", 10) * 1024 * 1024, // 1 GB
    maxQuestionsPerMonth: parseInt(process.env.PRO_TIER_MAX_QUESTIONS || "1000", 10),
    maxFileSizeMB: 100,
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    displayName: "Enterprise Team",
    maxDocuments: 10000,
    maxStorageBytes: 100 * 1024 * 1024 * 1024, // 100 GB
    maxQuestionsPerMonth: 100000,
    maxFileSizeMB: 500,
  },
};

export interface UserUsageSummary {
  tier: PlanTier;
  planName: string;
  isPro: boolean;
  documents: {
    used: number;
    limit: number;
    remaining: number;
    percentage: number;
  };
  storage: {
    usedBytes: number;
    limitBytes: number;
    remainingBytes: number;
    formattedUsed: string;
    formattedLimit: string;
    percentage: number;
  };
  questions: {
    used: number;
    limit: number;
    remaining: number;
    period: string;
    percentage: number;
  };
  chunks: {
    totalExtracted: number;
    totalEmbedded: number;
  };
  limits: {
    maxFileSizeMB: number;
    maxBatchFiles: number;
    maxBatchSizeMB: number;
  };
  subscription?: {
    status: string;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: string | null;
    isStripeConfigured: boolean;
    hasCustomerId: boolean;
  };
}

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
  currentCount?: number;
  currentStorageBytes?: number;
  remainingDocs?: number;
  remainingStorageBytes?: number;
}

/**
 * Returns the current calendar accounting period string (e.g. "2026-10").
 */
export function getCurrentBillingPeriod(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Resolves the authenticated user's active subscription tier and entitlement lifecycle.
 * - ACTIVE or TRIALING: Grants PRO tier limits.
 * - CANCELED or PAST_DUE: Grants PRO tier limits if within the current paid period (grace period).
 * - INACTIVE, UNPAID, or expired: Defaults strictly to FREE tier limits.
 */
export async function getUserPlan(userId: string): Promise<{
  plan: PlanTier;
  status: string;
  isPro: boolean;
  limits: PlanLimits;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
  externalCustomerId: string | null;
}> {
  const sub = await db.subscription.findUnique({
    where: { userId },
    select: {
      plan: true,
      status: true,
      currentPeriodEnd: true,
      cancelAtPeriodEnd: true,
      externalCustomerId: true,
    },
  });

  if (sub) {
    const now = new Date();
    const isWithinPeriod = !sub.currentPeriodEnd || sub.currentPeriodEnd > now;

    // ACTIVE or TRIALING always grants paid entitlements
    if (sub.status === "ACTIVE" || sub.status === "TRIALING") {
      const tier = (sub.plan as PlanTier) || "FREE";
      return {
        plan: tier,
        status: sub.status,
        isPro: tier === "PRO" || tier === "ENTERPRISE",
        limits: PLAN_LIMITS[tier] || PLAN_LIMITS.FREE,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        currentPeriodEnd: sub.currentPeriodEnd,
        externalCustomerId: sub.externalCustomerId,
      };
    }

    // Grace Period: CANCELED or PAST_DUE with cancelAtPeriodEnd still within current paid period
    if ((sub.status === "CANCELED" || sub.status === "PAST_DUE") && sub.cancelAtPeriodEnd && isWithinPeriod) {
      const tier = (sub.plan as PlanTier) || "FREE";
      return {
        plan: tier,
        status: sub.status,
        isPro: tier === "PRO" || tier === "ENTERPRISE",
        limits: PLAN_LIMITS[tier] || PLAN_LIMITS.FREE,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        currentPeriodEnd: sub.currentPeriodEnd,
        externalCustomerId: sub.externalCustomerId,
      };
    }
  }

  return {
    plan: "FREE",
    status: sub ? sub.status : "INACTIVE",
    isPro: false,
    limits: PLAN_LIMITS.FREE,
    cancelAtPeriodEnd: sub ? sub.cancelAtPeriodEnd : false,
    currentPeriodEnd: sub ? sub.currentPeriodEnd : null,
    externalCustomerId: sub ? sub.externalCustomerId : null,
  };
}

/**
 * Computes live, accurate usage metrics for an authenticated user.
 * Document count and storage bytes are derived dynamically from existing Document records,
 * guaranteeing accurate deletion reconciliation without relying on stale counters.
 */
export async function getUserUsage(userId: string): Promise<UserUsageSummary> {
  const planInfo = await getUserPlan(userId);
  const { plan, isPro, limits } = planInfo;
  const currentPeriod = getCurrentBillingPeriod();

  // 1. Live Document & Storage Aggregates from active database records
  const [docAggregate, docChunks] = await Promise.all([
    db.document.aggregate({
      where: { userId },
      _count: { id: true },
      _sum: { fileSize: true },
    }),
    db.document.aggregate({
      where: { userId },
      _sum: { extractedChunks: true, embeddedChunks: true },
    }),
  ]);

  const docCount = docAggregate._count.id || 0;
  const storageBytes = docAggregate._sum.fileSize || 0;

  // 2. Count AI questions asked in current monthly billing period
  const questionsCount = await db.usageRecord.count({
    where: {
      userId,
      usageType: "QUESTIONS_ASKED",
      period: currentPeriod,
    },
  });

  const remainingDocs = Math.max(0, limits.maxDocuments - docCount);
  const remainingStorage = Math.max(0, limits.maxStorageBytes - storageBytes);
  const remainingQuestions = Math.max(0, limits.maxQuestionsPerMonth - questionsCount);

  return {
    tier: plan,
    planName: limits.displayName,
    isPro,
    documents: {
      used: docCount,
      limit: limits.maxDocuments,
      remaining: remainingDocs,
      percentage: limits.maxDocuments > 0 ? Math.min(100, Math.round((docCount / limits.maxDocuments) * 100)) : 0,
    },
    storage: {
      usedBytes: storageBytes,
      limitBytes: limits.maxStorageBytes,
      remainingBytes: remainingStorage,
      formattedUsed: formatBytes(storageBytes),
      formattedLimit: formatBytes(limits.maxStorageBytes),
      percentage:
        limits.maxStorageBytes > 0
          ? Math.min(100, Math.round((storageBytes / limits.maxStorageBytes) * 1000) / 10)
          : 0,
    },
    questions: {
      used: questionsCount,
      limit: limits.maxQuestionsPerMonth,
      remaining: remainingQuestions,
      period: currentPeriod,
      percentage:
        limits.maxQuestionsPerMonth > 0
          ? Math.min(100, Math.round((questionsCount / limits.maxQuestionsPerMonth) * 100))
          : 0,
    },
    chunks: {
      totalExtracted: docChunks._sum.extractedChunks || 0,
      totalEmbedded: docChunks._sum.embeddedChunks || 0,
    },
    limits: {
      maxFileSizeMB: limits.maxFileSizeMB,
      maxBatchFiles: 10,
      maxBatchSizeMB: 50,
    },
    subscription: {
      status: planInfo.status,
      cancelAtPeriodEnd: planInfo.cancelAtPeriodEnd,
      currentPeriodEnd: planInfo.currentPeriodEnd ? planInfo.currentPeriodEnd.toISOString() : null,
      isStripeConfigured: isStripeConfigured(),
      hasCustomerId: Boolean(planInfo.externalCustomerId),
    },
  };
}

/**
 * Validates whether a user can upload the specified batch of files under their current plan quota.
 * Can be run within an existing transaction to prevent race conditions during concurrent uploads.
 */
export async function checkUploadQuota(
  userId: string,
  incomingFiles: { size: number; name?: string }[],
  txPrisma?: Prisma.TransactionClient
): Promise<QuotaCheckResult> {
  const client = txPrisma || db;

  const { limits } = await getUserPlan(userId);
  const incomingCount = incomingFiles.length;
  const incomingTotalBytes = incomingFiles.reduce((acc, f) => acc + (f.size || 0), 0);

  // Measure current usage
  const aggregate = await client.document.aggregate({
    where: { userId },
    _count: { id: true },
    _sum: { fileSize: true },
  });

  const currentCount = aggregate._count.id || 0;
  const currentStorageBytes = aggregate._sum.fileSize || 0;

  // 1. Check Document Count limit
  if (currentCount + incomingCount > limits.maxDocuments) {
    const remaining = Math.max(0, limits.maxDocuments - currentCount);
    return {
      allowed: false,
      reason: `Document quota exceeded: Your ${limits.displayName} tier allows up to ${
        limits.maxDocuments
      } documents (${currentCount} already uploaded). You have space for ${remaining} more document${
        remaining === 1 ? "" : "s"
      }, but requested ${incomingCount}.`,
      currentCount,
      currentStorageBytes,
      remainingDocs: remaining,
      remainingStorageBytes: Math.max(0, limits.maxStorageBytes - currentStorageBytes),
    };
  }

  // 2. Check Storage Bytes limit
  if (currentStorageBytes + incomingTotalBytes > limits.maxStorageBytes) {
    const remainingBytes = Math.max(0, limits.maxStorageBytes - currentStorageBytes);
    return {
      allowed: false,
      reason: `Storage quota exceeded: Uploading ${formatBytes(incomingTotalBytes)} would exceed your ${
        limits.displayName
      } tier storage limit of ${formatBytes(limits.maxStorageBytes)} (currently using ${formatBytes(
        currentStorageBytes
      )}, ${formatBytes(remainingBytes)} remaining).`,
      currentCount,
      currentStorageBytes,
      remainingDocs: Math.max(0, limits.maxDocuments - currentCount),
      remainingStorageBytes: remainingBytes,
    };
  }

  return {
    allowed: true,
    currentCount,
    currentStorageBytes,
    remainingDocs: Math.max(0, limits.maxDocuments - (currentCount + incomingCount)),
    remainingStorageBytes: Math.max(0, limits.maxStorageBytes - (currentStorageBytes + incomingTotalBytes)),
  };
}

/**
 * Checks question quota before an AI chat response is formulated.
 */
export async function checkQuestionQuota(userId: string): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  reason?: string;
}> {
  const { limits } = await getUserPlan(userId);
  const currentPeriod = getCurrentBillingPeriod();

  const used = await db.usageRecord.count({
    where: {
      userId,
      usageType: "QUESTIONS_ASKED",
      period: currentPeriod,
    },
  });

  if (used >= limits.maxQuestionsPerMonth) {
    return {
      allowed: false,
      used,
      limit: limits.maxQuestionsPerMonth,
      remaining: 0,
      reason: `Monthly AI question quota reached (${used}/${limits.maxQuestionsPerMonth} questions used for ${currentPeriod}) on your ${limits.displayName} plan. Upgrade to Professional for expanded access.`,
    };
  }

  return {
    allowed: true,
    used,
    limit: limits.maxQuestionsPerMonth,
    remaining: Math.max(0, limits.maxQuestionsPerMonth - used),
  };
}

export interface QuestionReservation {
  allowed: boolean;
  reservationId?: string;
  reason?: string;
  limit?: number;
  used?: number;
  remaining?: number;
}

/**
 * Atomically reserves 1 AI question slot in PostgreSQL using row-level locking (SELECT FOR UPDATE).
 * This eliminates race conditions where parallel concurrent chat requests exceed the monthly question quota.
 * If generation fails before any answer is generated, the reservation is released via releaseQuestionSlot().
 */
export async function reserveQuestionSlot(
  userId: string,
  initialMetadata?: {
    conversationId?: string;
    documentId?: string;
    model?: string;
  }
): Promise<QuestionReservation> {
  const { limits } = await getUserPlan(userId);
  const currentPeriod = getCurrentBillingPeriod();

  return await db.$transaction(
    async (tx) => {
      // Row-level lock on user to serialize concurrent reservation requests
      await tx.$executeRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

      const used = await tx.usageRecord.count({
        where: {
          userId,
          usageType: "QUESTIONS_ASKED",
          period: currentPeriod,
        },
      });

      if (used >= limits.maxQuestionsPerMonth) {
        return {
          allowed: false,
          used,
          limit: limits.maxQuestionsPerMonth,
          remaining: 0,
          reason: `Monthly AI question quota reached (${used}/${limits.maxQuestionsPerMonth} questions used for ${currentPeriod}) on your ${limits.displayName} plan. Upgrade to Professional for expanded access.`,
        };
      }

      // Atomically create the usage record reservation
      const record = await tx.usageRecord.create({
        data: {
          userId,
          usageType: "QUESTIONS_ASKED",
          quantity: 1,
          period: currentPeriod,
          metadata: {
            ...initialMetadata,
            status: "RESERVED",
            reservedAt: new Date().toISOString(),
          },
        },
      });

      return {
        allowed: true,
        reservationId: record.id,
        used: used + 1,
        limit: limits.maxQuestionsPerMonth,
        remaining: Math.max(0, limits.maxQuestionsPerMonth - (used + 1)),
      };
    },
    { timeout: 15000, maxWait: 10000 }
  );
}

/**
 * Finalizes an atomically reserved question slot with completed or interrupted message metadata.
 */
export async function finalizeQuestionSlot(
  reservationId: string,
  metadata?: {
    conversationId?: string;
    messageId?: string;
    documentId?: string;
    model?: string;
    interrupted?: boolean;
  }
): Promise<void> {
  try {
    await db.usageRecord.update({
      where: { id: reservationId },
      data: {
        metadata: {
          ...metadata,
          status: "COMPLETED",
          finalizedAt: new Date().toISOString(),
        },
      },
    });
  } catch (err) {
    console.error("[Subscriptions Service] Failed to finalize question reservation:", err);
  }
}

/**
 * Releases a reserved question slot if an unexpected error occurs before generation starts.
 */
export async function releaseQuestionSlot(reservationId: string): Promise<void> {
  try {
    await db.usageRecord.delete({
      where: { id: reservationId },
    });
  } catch (err) {
    console.error("[Subscriptions Service] Failed to release question reservation:", err);
  }
}

/**
 * Records a billable AI question usage event in PostgreSQL.
 * Logs context metadata (conversationId, messageId, model) for auditability.
 */
export async function recordQuestionUsage(
  userId: string,
  metadata?: {
    conversationId?: string;
    messageId?: string;
    documentId?: string;
    model?: string;
    interrupted?: boolean;
  }
): Promise<void> {
  const currentPeriod = getCurrentBillingPeriod();

  try {
    await db.usageRecord.create({
      data: {
        userId,
        usageType: "QUESTIONS_ASKED",
        quantity: 1,
        period: currentPeriod,
        metadata: metadata || Prisma.JsonNull,
      },
    });
  } catch (err) {
    console.error("[Subscriptions Service] Failed to record question usage event:", err);
  }
}
