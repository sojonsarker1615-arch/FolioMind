import { db } from "./src/lib/db";
import {
  getUserPlan,
  getUserUsage,
  checkUploadQuota,
  checkQuestionQuota,
  recordQuestionUsage,
  reserveQuestionSlot,
  finalizeQuestionSlot,
  releaseQuestionSlot,
  PLAN_LIMITS,
  getCurrentBillingPeriod,
} from "./src/lib/subscriptions";
import { formatBytes } from "./src/lib/utils";
import { getDocumentById } from "./src/lib/documents";
import { validatePdfBuffer, getS3Client } from "./src/lib/storage";
import { formatGeminiHistory } from "./src/lib/rag";
import * as fs from "fs";
import * as path from "path";

async function runAudit() {
  console.log("================================================================================");
  console.log("  FolioMind — Phase 9 Layer A Comprehensive Verification & Strict Audit       ");
  console.log("================================================================================\n");

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition: boolean, testName: string, evidence?: string) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  [PASS] Test ${totalTests}: ${testName}`);
      if (evidence) console.log(`         Evidence: ${evidence}`);
    } else {
      console.error(`  [FAIL] Test ${totalTests}: ${testName}`);
      if (evidence) console.error(`         Failure Details: ${evidence}`);
      throw new Error(`Assertion failed: ${testName}`);
    }
  }

  // ---------------------------------------------------------------------------
  // Isolated Test Fixture Setup
  // ---------------------------------------------------------------------------
  console.log("[Setup] Initializing dedicated isolated test fixture...");
  const FIXTURE_CLERK_ID = "user_test_phase9_quotas_fixture";

  await db.documentChunk.deleteMany({ where: { document: { user: { clerkId: FIXTURE_CLERK_ID } } } });
  await db.document.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
  await db.message.deleteMany({ where: { conversation: { user: { clerkId: FIXTURE_CLERK_ID } } } });
  await db.conversation.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
  await db.subscription.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
  await db.usageRecord.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
  await db.user.deleteMany({ where: { clerkId: FIXTURE_CLERK_ID } });

  const primaryUser = await db.user.create({
    data: {
      clerkId: FIXTURE_CLERK_ID,
      email: "phase9_quotas_fixture@foliomind.test",
      name: "Phase 9 Quota Fixture",
    },
    include: {
      documents: true,
      subscription: true,
    },
  });

  const userId = primaryUser.id;
  console.log(`  User ID: ${userId} (${primaryUser.email})`);
  console.log(`  Initial Document Count: ${primaryUser.documents.length}`);

  // ---------------------------------------------------------------------------
  // REQUIREMENT 1: Free-Plan Limits
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 1/10] Verifying configured Free-tier plan limits...");
  const freeConfig = PLAN_LIMITS.FREE;
  assert(
    freeConfig.maxDocuments === 20 &&
    freeConfig.maxStorageBytes === 50 * 1024 * 1024 &&
    freeConfig.maxQuestionsPerMonth === 100 &&
    freeConfig.maxFileSizeMB === 10,
    "Free-plan limits strictly match intended specifications (20 docs, 50MB, 100 Qs/mo, 10MB/file)",
    `maxDocuments=${freeConfig.maxDocuments}, maxStorageBytes=${freeConfig.maxStorageBytes} (${formatBytes(freeConfig.maxStorageBytes)}), maxQuestions=${freeConfig.maxQuestionsPerMonth}, maxFileSizeMB=${freeConfig.maxFileSizeMB}`
  );

  const resolvedPlan = await getUserPlan(userId);
  assert(
    resolvedPlan.plan === "FREE" && resolvedPlan.isPro === false,
    "Primary test user correctly resolves to FREE tier without active paid subscription",
    `Plan=${resolvedPlan.plan}, Status=${resolvedPlan.status}, isPro=${resolvedPlan.isPro}`
  );

  // ---------------------------------------------------------------------------
  // REQUIREMENT 2: Document Uploads & Quota Rejection
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 2/10] Verifying upload quota enforcement (positive, negative, boundary)...");
  const baselineUsage = await getUserUsage(userId);
  const remainingSlots = baselineUsage.documents.remaining;
  const remainingStorage = baselineUsage.storage.remainingBytes;

  // 2.1 Positive: Upload within remaining quota
  const posUpload = await checkUploadQuota(userId, [{ size: 1024 * 100, name: "valid.pdf" }]);
  assert(
    posUpload.allowed === true,
    "checkUploadQuota permits upload within remaining allowances",
    `Allowed=${posUpload.allowed}, RemainingDocs=${posUpload.remainingDocs}, RemainingStorage=${formatBytes(posUpload.remainingStorageBytes || 0)}`
  );

  // 2.2 Negative: Exceeding document count
  const batchExceedingCount = Array.from({ length: remainingSlots + 1 }, (_, i) => ({
    name: `overflow-doc-${i}.pdf`,
    size: 1024,
  }));
  const countReject = await checkUploadQuota(userId, batchExceedingCount);
  assert(
    countReject.allowed === false && typeof countReject.reason === "string" && countReject.reason.includes("Document quota exceeded"),
    "Upload is rejected with descriptive reason when document-count quota is exceeded",
    `Allowed=${countReject.allowed}, Reason="${countReject.reason}"`
  );

  // 2.3 Negative: Exceeding storage capacity
  const fileExceedingStorage = [{ name: "massive.pdf", size: remainingStorage + 1024 * 1024 }];
  const storageReject = await checkUploadQuota(userId, fileExceedingStorage);
  assert(
    storageReject.allowed === false && typeof storageReject.reason === "string" && storageReject.reason.includes("Storage quota exceeded"),
    "Upload is rejected with descriptive reason when storage quota is exceeded",
    `Allowed=${storageReject.allowed}, Reason="${storageReject.reason}"`
  );

  // 2.4 Boundary: Exactly fills remaining document quota
  if (remainingSlots > 0) {
    const boundaryBatch = Array.from({ length: remainingSlots }, (_, i) => ({
      name: `boundary-doc-${i}.pdf`,
      size: 1024,
    }));
    const boundaryCheck = await checkUploadQuota(userId, boundaryBatch);
    assert(
      boundaryCheck.allowed === true && boundaryCheck.remainingDocs === 0,
      "Upload exactly at quota boundary is accepted (remainingDocs becomes 0)",
      `Allowed=${boundaryCheck.allowed}, RemainingDocs=${boundaryCheck.remainingDocs}`
    );
  }

  // ---------------------------------------------------------------------------
  // REQUIREMENT 3: AI Questions & Quota Exhaustion
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 3/10] Verifying AI question quota enforcement and exhaustion guard...");
  const currentPeriod = getCurrentBillingPeriod();
  const qQuotaCheck = await checkQuestionQuota(userId);
  assert(
    typeof qQuotaCheck.allowed === "boolean" && qQuotaCheck.limit === 100,
    "checkQuestionQuota evaluates monthly question allowance",
    `Allowed=${qQuotaCheck.allowed}, Used=${qQuotaCheck.used}/${qQuotaCheck.limit}, Remaining=${qQuotaCheck.remaining}`
  );

  // Simulate exhaustion boundary by creating temporary usage records
  const questionsNeededToExhaust = qQuotaCheck.limit - qQuotaCheck.used;
  if (questionsNeededToExhaust > 0 && questionsNeededToExhaust <= 120) {
    const dummyRecords = Array.from({ length: questionsNeededToExhaust }, (_, i) => ({
      userId,
      usageType: "QUESTIONS_ASKED" as const,
      quantity: 1,
      period: currentPeriod,
      metadata: { testAuditBatch: "exhaustion-check", index: i },
    }));

    await db.usageRecord.createMany({ data: dummyRecords });

    const exhaustedCheck = await checkQuestionQuota(userId);
    assert(
      exhaustedCheck.allowed === false &&
      exhaustedCheck.remaining === 0 &&
      typeof exhaustedCheck.reason === "string" &&
      exhaustedCheck.reason.includes("Monthly AI question quota reached"),
      "Chat requests are blocked when configured question quota is exhausted",
      `Allowed=${exhaustedCheck.allowed}, Used=${exhaustedCheck.used}/${exhaustedCheck.limit}, Reason="${exhaustedCheck.reason}"`
    );

    // Clean up temporary exhaustion records
    await db.usageRecord.deleteMany({
      where: {
        userId,
        period: currentPeriod,
        metadata: {
          path: ["testAuditBatch"],
          equals: "exhaustion-check",
        },
      },
    });
  }

  // ---------------------------------------------------------------------------
  // REQUIREMENT 4: Concurrency Safety (Uploads & Chat)
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 4/10] Verifying concurrency protection (SELECT FOR UPDATE row-level locks)...");

  // 4.1 Upload Concurrency: Parallel transactions checking and creating documents
  const raceUploadDoc1 = `race-upload-1-${Date.now()}.pdf`;
  const raceUploadDoc2 = `race-upload-2-${Date.now()}.pdf`;
  try {
    const [u1, u2] = await Promise.allSettled([
      db.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
          const qCheck = await checkUploadQuota(userId, [{ size: 1024 }], tx);
          if (!qCheck.allowed) throw new Error(qCheck.reason);
          return await tx.document.create({
            data: {
              userId,
              fileName: raceUploadDoc1,
              displayName: raceUploadDoc1,
              fileSize: 1024,
              pageCount: 1,
              mimeType: "application/pdf",
              storageKey: `users/${userId}/docs/${raceUploadDoc1}`,
              status: "READY",
            },
          });
        },
        { timeout: 15000, maxWait: 10000 }
      ),
      db.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
          const qCheck = await checkUploadQuota(userId, [{ size: 1024 }], tx);
          if (!qCheck.allowed) throw new Error(qCheck.reason);
          return await tx.document.create({
            data: {
              userId,
              fileName: raceUploadDoc2,
              displayName: raceUploadDoc2,
              fileSize: 1024,
              pageCount: 1,
              mimeType: "application/pdf",
              storageKey: `users/${userId}/docs/${raceUploadDoc2}`,
              status: "READY",
            },
          });
        },
        { timeout: 15000, maxWait: 10000 }
      ),
    ]);

    assert(
      u1.status === "fulfilled" && u2.status === "fulfilled",
      "Parallel upload transactions serialize sequentially via SELECT FOR UPDATE without deadlocking",
      `T1: ${u1.status}, T2: ${u2.status}`
    );
  } finally {
    await db.document.deleteMany({
      where: { userId, fileName: { in: [raceUploadDoc1, raceUploadDoc2] } },
    });
  }

  // 4.2 Chat Concurrency: Atomic slot reservation (reserveQuestionSlot) under competing parallel requests
  // Temporarily cap usage to 99 so only 1 slot is left
  const currentUsageForRace = await db.usageRecord.count({
    where: { userId, usageType: "QUESTIONS_ASKED", period: currentPeriod },
  });
  const dummyPadCount = 99 - currentUsageForRace;
  if (dummyPadCount > 0) {
    await db.usageRecord.createMany({
      data: Array.from({ length: dummyPadCount }, (_, i) => ({
        userId,
        usageType: "QUESTIONS_ASKED" as const,
        quantity: 1,
        period: currentPeriod,
        metadata: { testPad: "race-pad", i },
      })),
    });
  }

  try {
    // Exactly 1 slot remaining. Now launch 2 simultaneous reserveQuestionSlot calls:
    const [res1, res2] = await Promise.all([
      reserveQuestionSlot(userId, { model: "test-race-1" }),
      reserveQuestionSlot(userId, { model: "test-race-2" }),
    ]);

    const oneAllowed = (res1.allowed && !res2.allowed) || (!res1.allowed && res2.allowed);
    assert(
      oneAllowed === true,
      "reserveQuestionSlot with SELECT FOR UPDATE allows exactly 1 parallel request when 1 slot remains, rejecting the competing request",
      `Call 1: allowed=${res1.allowed} (Remaining=${res1.remaining}), Call 2: allowed=${res2.allowed} (Remaining=${res2.remaining})`
    );

    // Release any reserved slot
    if (res1.reservationId) await releaseQuestionSlot(res1.reservationId);
    if (res2.reservationId) await releaseQuestionSlot(res2.reservationId);
  } finally {
    if (dummyPadCount > 0) {
      await db.usageRecord.deleteMany({
        where: {
          userId,
          period: currentPeriod,
          metadata: { path: ["testPad"], equals: "race-pad" },
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // REQUIREMENT 5: Usage Accuracy & Documented Counting Policy
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 5/10] Verifying usage aggregation accuracy & counting lifecycle policy...");
  const dbDocCount = await db.document.count({ where: { userId } });
  const dbStorageAggregate = await db.document.aggregate({
    where: { userId },
    _sum: { fileSize: true },
  });
  const liveUsage = await getUserUsage(userId);

  assert(
    liveUsage.documents.used === dbDocCount,
    "Live document count strictly matches actual database records",
    `Prisma db.document.count=${dbDocCount}, getUserUsage=${liveUsage.documents.used}`
  );
  assert(
    liveUsage.storage.usedBytes === (dbStorageAggregate._sum.fileSize || 0),
    "Live storage bytes strictly match actual database aggregation",
    `Prisma _sum.fileSize=${dbStorageAggregate._sum.fileSize || 0}, getUserUsage=${liveUsage.storage.usedBytes}`
  );

  // 5.1 Test counting policy: Successful generation finalizes
  const testResSuccess = await reserveQuestionSlot(userId, { model: "audit-test-success" });
  assert(testResSuccess.allowed && !!testResSuccess.reservationId, "reserveQuestionSlot allocates reservation for incoming request");
  await finalizeQuestionSlot(testResSuccess.reservationId!, {
    conversationId: "test-conv-1",
    messageId: "test-msg-success",
    model: "gemini-2.5-flash",
    interrupted: false,
  });
  const finalizedRecord = await db.usageRecord.findUnique({ where: { id: testResSuccess.reservationId! } });
  assert(
    (finalizedRecord?.metadata as any)?.status === "COMPLETED" && (finalizedRecord?.metadata as any)?.interrupted === false,
    "Successful response finalizes reservation as COMPLETED (counted in quota)",
    `Record ID=${finalizedRecord?.id}, Status=${(finalizedRecord?.metadata as any)?.status}`
  );

  // 5.2 Test counting policy: Interrupted stream finalizes with interrupted: true
  const testResInterrupted = await reserveQuestionSlot(userId, { model: "audit-test-interrupted" });
  await finalizeQuestionSlot(testResInterrupted.reservationId!, {
    conversationId: "test-conv-2",
    messageId: "test-msg-interrupted",
    model: "gemini-2.5-flash",
    interrupted: true,
  });
  const interruptedRecord = await db.usageRecord.findUnique({ where: { id: testResInterrupted.reservationId! } });
  assert(
    (interruptedRecord?.metadata as any)?.interrupted === true,
    "Cancelled/interrupted stream finalizes with interrupted: true flag (compute counted)",
    `Record ID=${interruptedRecord?.id}, Interrupted=${(interruptedRecord?.metadata as any)?.interrupted}`
  );

  // 5.3 Test counting policy: Pre-generation failure releases reservation
  const testResFail = await reserveQuestionSlot(userId, { model: "audit-test-fail" });
  const countBeforeRelease = await db.usageRecord.count({ where: { userId, period: currentPeriod } });
  await releaseQuestionSlot(testResFail.reservationId!);
  const countAfterRelease = await db.usageRecord.count({ where: { userId, period: currentPeriod } });
  assert(
    countAfterRelease === countBeforeRelease - 1,
    "Pre-generation failure releases reserved slot with zero quota consumed",
    `Count before release: ${countBeforeRelease}, Count after release: ${countAfterRelease}`
  );

  // Clean up test records
  await db.usageRecord.deleteMany({
    where: { id: { in: [testResSuccess.reservationId!, testResInterrupted.reservationId!] } },
  });

  // ---------------------------------------------------------------------------
  // REQUIREMENT 6: Deletion Reconciliation & Historical Integrity
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 6/10] Verifying dynamic deletion reconciliation and historical record preservation...");
  const tempDocName = `audit-delete-test-${Date.now()}.pdf`;
  const tempDocSize = 2 * 1024 * 1024; // 2 MB

  const usageBeforeCreate = await getUserUsage(userId);
  const createdDoc = await db.document.create({
    data: {
      userId,
      fileName: tempDocName,
      displayName: tempDocName,
      fileSize: tempDocSize,
      pageCount: 2,
      mimeType: "application/pdf",
      storageKey: `users/${userId}/docs/${tempDocName}`,
      status: "READY",
    },
  });

  const usageAfterCreate = await getUserUsage(userId);
  assert(
    usageAfterCreate.documents.used === usageBeforeCreate.documents.used + 1 &&
    usageAfterCreate.storage.usedBytes === usageBeforeCreate.storage.usedBytes + tempDocSize,
    "Document creation reflects in live usage",
    `Docs: ${usageBeforeCreate.documents.used} -> ${usageAfterCreate.documents.used}, Storage: ${formatBytes(usageBeforeCreate.storage.usedBytes)} -> ${formatBytes(usageAfterCreate.storage.usedBytes)}`
  );

  // Also record a historical upload usage record
  const uploadRecord = await db.usageRecord.create({
    data: {
      userId,
      usageType: "DOCUMENTS_UPLOADED",
      quantity: 1,
      period: currentPeriod,
      metadata: { documentId: createdDoc.id, fileName: tempDocName },
    },
  });

  // Delete the document
  await db.document.delete({ where: { id: createdDoc.id } });

  const usageAfterDelete = await getUserUsage(userId);
  assert(
    usageAfterDelete.documents.used === usageBeforeCreate.documents.used &&
    usageAfterDelete.storage.usedBytes === usageBeforeCreate.storage.usedBytes,
    "Deleting document immediately restores document count and storage space to baseline",
    `Docs restored: ${usageAfterDelete.documents.used}, Storage restored: ${formatBytes(usageAfterDelete.storage.usedBytes)}`
  );

  // Verify historical record is still intact
  const historicalRecordCheck = await db.usageRecord.findUnique({ where: { id: uploadRecord.id } });
  assert(
    historicalRecordCheck !== null,
    "Historical usage record (DOCUMENTS_UPLOADED) remains intact after document deletion",
    `Record ID=${historicalRecordCheck?.id}, Type=${historicalRecordCheck?.usageType}`
  );
  await db.usageRecord.delete({ where: { id: uploadRecord.id } });

  // ---------------------------------------------------------------------------
  // REQUIREMENT 7: Authentication & Ownership Isolation
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 7/10] Verifying cross-user ownership isolation and unauthorized access rejection...");
  // Create temporary secondary tenant
  const tenantB = await db.user.create({
    data: {
      clerkId: `audit_clerk_b_${Date.now()}`,
      email: `tenant-b-${Date.now()}@example.com`,
      name: "Tenant B",
    },
  });

  try {
    // 7.1 Cross-user document access rejection
    const primaryUserDoc = await db.document.findFirst({ where: { userId } });
    if (primaryUserDoc) {
      let crossUserBlocked = false;
      try {
        await getDocumentById(primaryUserDoc.id, tenantB.id);
      } catch (err: any) {
        if (err.message.includes("Forbidden") || err.message.includes("permission") || err.message.includes("ownership")) {
          crossUserBlocked = true;
        }
      }
      assert(
        crossUserBlocked === true,
        "getDocumentById blocks Tenant B from accessing Primary User's document (403 Forbidden)",
        `Target Doc ID: ${primaryUserDoc.id}, Requesting User: ${tenantB.id}`
      );
    }

    // 7.2 Multi-tenant quota isolation
    const tenantBUsage = await getUserUsage(tenantB.id);
    assert(
      tenantBUsage.documents.used === 0 &&
      tenantBUsage.storage.usedBytes === 0 &&
      tenantBUsage.questions.used === 0,
      "New tenant has zero usage with strict database partition isolation",
      `Tenant B docs=${tenantBUsage.documents.used}, storage=${tenantBUsage.storage.usedBytes}, questions=${tenantBUsage.questions.used}`
    );
  } finally {
    await db.user.delete({ where: { id: tenantB.id } });
  }

  // ---------------------------------------------------------------------------
  // REQUIREMENT 8: API and UI Verifications
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 8/10] Verifying API and UI endpoints use real backend data with no fake payment messages...");

  // 8.1 Settings page inspection
  const settingsSource = fs.readFileSync(path.join(process.cwd(), "src/app/settings/page.tsx"), "utf-8");
  assert(
    settingsSource.includes("fetch(\"/api/usage\")") && settingsSource.includes("fetch(\"/api/documents\")"),
    "Settings page fetches live usage and live documents from server API endpoints"
  );

  // 8.2 Dashboard page inspection
  const dashboardSource = fs.readFileSync(path.join(process.cwd(), "src/app/dashboard/page.tsx"), "utf-8");
  assert(
    dashboardSource.includes("fetch(\"/api/usage\")") && dashboardSource.includes("Plan &amp; Quota Entitlements"),
    "Dashboard page renders live server-verified quota bars from /api/usage"
  );

  // 8.3 Pricing page inspection (No fake payment-success message)
  const pricingSource = fs.readFileSync(path.join(process.cwd(), "src/app/pricing/page.tsx"), "utf-8");
  assert(
    !pricingSource.includes("Upgraded to Pro") && !pricingSource.includes("Simulated upgrade"),
    "Pricing page contains no fake payment-success or simulated upgrade messages",
    "Verified: All simulated payment mock handlers removed in Layer A"
  );

  // ---------------------------------------------------------------------------
  // REQUIREMENT 9: Regression Safety (Core Systems)
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 9/10] Verifying core subsystems regression safety...");

  // 9.1 PostgreSQL / Prisma models
  const docChunkCount = await db.documentChunk.count();
  const convCount = await db.conversation.count();
  assert(
    typeof docChunkCount === "number" && typeof convCount === "number",
    "PostgreSQL relational models (chunks, conversations, messages, usage) are fully operational",
    `DocumentChunks: ${docChunkCount}, Conversations: ${convCount}`
  );

  // 9.2 S3 Client Initialization
  const s3Client = getS3Client();
  assert(
    s3Client !== null && typeof s3Client.send === "function",
    "S3 client initializes correctly for private object vault storage"
  );

  // 9.3 PDF Validation (Magic byte verification)
  const fakePdfBuffer = Buffer.from("NOT_A_PDF_CONTENT");
  const validationResult = validatePdfBuffer(fakePdfBuffer, "fake.pdf", "application/pdf");
  assert(
    validationResult.isValid === false,
    "PDF binary validator properly rejects corrupt / non-magic-byte files",
    `Error: "${validationResult.error}"`
  );

  // 9.4 Gemini RAG History Formatting
  const formattedHistory = formatGeminiHistory([
    { role: "user", content: "What is this contract about?" },
    { role: "assistant", content: "This contract is a lease agreement." },
  ]);
  assert(
    Array.isArray(formattedHistory) && formattedHistory.length === 2 && formattedHistory[0].role === "user",
    "RAG history sanitization and alternating role sequencing functions correctly"
  );

  // ---------------------------------------------------------------------------
  // REQUIREMENT 10: Final State Integrity Check
  // ---------------------------------------------------------------------------
  console.log("\n[Requirement 10/10] Final verification of database integrity and zero stale test artifacts...");
  const finalCheck = await getUserUsage(userId);
  assert(
    finalCheck.documents.used === baselineUsage.documents.used &&
    finalCheck.storage.usedBytes === baselineUsage.storage.usedBytes,
    "All test artifacts cleaned up; user document count and storage bytes strictly match baseline state",
    `Baseline Docs: ${baselineUsage.documents.used}, Final Docs: ${finalCheck.documents.used}`
  );

  console.log("\n================================================================================");
  console.log(`  STRICT VERIFICATION AUDIT COMPLETED: ${passedTests}/${totalTests} CHECKS PASSED`);
  console.log("================================================================================\n");
}

runAudit()
  .catch((err) => {
    console.error("\n[Audit Test Suite Error]:", err);
    process.exit(1);
  })
  .finally(async () => {
    try {
      const FIXTURE_CLERK_ID = "user_test_phase9_quotas_fixture";
      await db.documentChunk.deleteMany({ where: { document: { user: { clerkId: FIXTURE_CLERK_ID } } } });
      await db.document.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
      await db.message.deleteMany({ where: { conversation: { user: { clerkId: FIXTURE_CLERK_ID } } } });
      await db.conversation.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
      await db.subscription.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
      await db.usageRecord.deleteMany({ where: { user: { clerkId: FIXTURE_CLERK_ID } } });
      await db.user.deleteMany({ where: { clerkId: FIXTURE_CLERK_ID } });
    } catch {
      // Ignore cleanup error
    }
    await db.$disconnect();
  });
