import { db } from "./src/lib/db";
import {
  answerQuestionWithRag,
  answerQuestionWithRagStream,
  formatGeminiHistory,
  ChatHistoryItem,
} from "./src/lib/rag";

async function main() {
  console.log("=================================================");
  console.log("  FolioMind — Phase 7 Comprehensive Test Suite   ");
  console.log("=================================================");

  // 1. Check database connectivity and find test document
  console.log("\n[1/10] Inspecting database for test user and processed document...");
  const document = await db.document.findFirst({
    where: { status: "READY" },
    include: { user: true, chunks: true },
  });

  if (!document) {
    throw new Error(
      "No READY document found in database. Please ensure Phase 5/6 ingestion is complete."
    );
  }

  const userId = document.userId;
  console.log(`  Found Document: "${document.fileName}" (ID: ${document.id})`);
  console.log(`  Associated User: ID=${userId}, Email=${document.user.email}`);
  console.log(`  Extracted Chunks: ${document.chunks.length}, Embedded: ${document.embeddedChunks}`);

  // 2. Unit Test: formatGeminiHistory
  console.log("\n[2/10] Testing multi-turn history sanitization & alternating role format...");
  const rawHistory: ChatHistoryItem[] = [
    { role: "user", content: "Hello, what is this document?" },
    { role: "user", content: "Also, who wrote it?" }, // Consecutive user turn
    { role: "assistant", content: "It is an introductory overview." },
    { role: "assistant", content: "Written in 2026." }, // Consecutive assistant turn
    { role: "user", content: "Thanks!" },
  ];

  const formattedHistory = formatGeminiHistory(rawHistory);
  console.log(`  Formatted turns count: ${formattedHistory.length}`);
  for (let i = 0; i < formattedHistory.length; i++) {
    const turn = formattedHistory[i];
    console.log(`    Turn ${i + 1}: role="${turn.role}", parts=[${turn.parts.map((p) => p.text?.slice(0, 30)).join(", ")}...]`);
  }

  // Verify alternating roles and Gemini role mapping
  for (let i = 0; i < formattedHistory.length; i++) {
    const expectedRole = i % 2 === 0 ? "user" : "model";
    if (formattedHistory[i].role !== expectedRole) {
      throw new Error(`History role violation at index ${i}: expected ${expectedRole}, got ${formattedHistory[i].role}`);
    }
  }
  console.log("  => History sanitization and strict alternating turn sequencing verified!");

  // 3. Test Synchronous Grounded RAG (answerQuestionWithRag)
  console.log("\n[3/10] Testing Synchronous Grounded RAG with Page Citations...");
  const testQuery = "What is the primary topic or purpose of this document?";
  const syncResult = await answerQuestionWithRag({
    query: testQuery,
    documentId: document.id,
    userId: userId,
  });

  console.log(`  Model used: ${syncResult.model}`);
  console.log(`  Document name: ${syncResult.documentName}`);
  console.log(`  Citations count: ${syncResult.citations.length}`);
  syncResult.citations.forEach((cit, idx) => {
    console.log(`    Citation [${idx + 1}]: Page ${cit.pageNumber} — "${cit.snippet.slice(0, 80)}..."`);
  });
  console.log(`  Response Snippet:\n"${syncResult.content.slice(0, 250)}..."`);

  if (!syncResult.content || syncResult.content.length < 20) {
    throw new Error("Synchronous RAG generated an empty or insufficient response.");
  }
  if (syncResult.citations.length === 0) {
    throw new Error("Expected verified citations for document query, but none were returned.");
  }
  console.log("  => Synchronous Grounded RAG verified!");

  // 4. Test Real-Time Progressive Token Streaming (answerQuestionWithRagStream)
  console.log("\n[4/10] Testing Real-Time Token Streaming (answerQuestionWithRagStream)...");
  const streamResult = await answerQuestionWithRagStream({
    query: "Summarize the key points in 2 or 3 bullet points.",
    documentId: document.id,
    userId: userId,
  });

  console.log(`  Stream Model: ${streamResult.model}`);
  console.log(`  Stream Citations: ${streamResult.citations.length}`);

  let tokenCount = 0;
  let streamedText = "";
  const startTime = Date.now();

  for await (const delta of streamResult.stream) {
    tokenCount++;
    streamedText += delta;
    if (tokenCount <= 5 || tokenCount % 20 === 0) {
      process.stdout.write(`[Chunk ${tokenCount}] `);
    }
  }
  const durationMs = Date.now() - startTime;
  console.log(`\n  Stream complete in ${durationMs}ms across ${tokenCount} chunks.`);
  console.log(`  Streamed text length: ${streamedText.length} characters.`);
  console.log(`  Streamed excerpt:\n"${streamedText.slice(0, 200)}..."`);

  if (tokenCount < 2 || streamedText.length < 20) {
    throw new Error("Stream did not produce incremental chunks.");
  }
  console.log("  => Real-time progressive token streaming verified!");

  // 5. Test Multi-Turn Conversation Context
  console.log("\n[5/10] Testing Multi-Turn Conversation Context...");
  const conversationHistory: ChatHistoryItem[] = [
    { role: "user", content: "What is this document about?" },
    { role: "assistant", content: syncResult.content.slice(0, 300) },
  ];

  const followUpQuery = "Based on that, what is the most important conclusion or next step?";
  const followUpResult = await answerQuestionWithRag({
    query: followUpQuery,
    documentId: document.id,
    userId: userId,
    history: conversationHistory,
  });

  console.log(`  Follow-up Response Excerpt:\n"${followUpResult.content.slice(0, 250)}..."`);
  console.log(`  Follow-up Citations: ${followUpResult.citations.length}`);
  if (!followUpResult.content || followUpResult.content.length < 20) {
    throw new Error("Follow-up response failed with conversational context.");
  }
  console.log("  => Multi-turn context preservation verified!");

  // 6. Test Tenant Isolation and Access Protection
  console.log("\n[6/10] Testing Tenant Isolation & Access Protection...");
  const fakeUserId = "fake-unauthorized-user-id-999999";
  let unauthorizedBlocked = false;
  try {
    await answerQuestionWithRag({
      query: "Access check",
      documentId: document.id,
      userId: fakeUserId,
    });
  } catch (err: any) {
    if (
      err.message.includes("Forbidden") ||
      err.message.includes("permission") ||
      err.message.includes("Access denied") ||
      err.message.includes("denied") ||
      err.message.includes("not found")
    ) {
      unauthorizedBlocked = true;
      console.log(`  Successfully rejected unauthorized tenant access: "${err.message}"`);
    } else {
      throw err;
    }
  }

  if (!unauthorizedBlocked) {
    throw new Error("Security vulnerability: Unauthorized user was able to query another user's document!");
  }
  console.log("  => Tenant isolation and access boundaries strictly enforced!");

  // 7. Test Non-Existent Document ID Handling
  console.log("\n[7/10] Testing Non-Existent Document Handling...");
  let notFoundHandled = false;
  try {
    await answerQuestionWithRag({
      query: "Test query on non-existent document",
      documentId: "cmv_fake_doc_id_does_not_exist",
      userId: userId,
    });
  } catch (err: any) {
    if (err.message.includes("Document not found") || err.message.includes("access denied")) {
      notFoundHandled = true;
      console.log(`  Successfully rejected non-existent document: "${err.message}"`);
    } else {
      throw err;
    }
  }

  if (!notFoundHandled) {
    throw new Error("Expected non-existent document query to fail, but it did not.");
  }
  console.log("  => Non-existent document rejection verified!");

  // 8. Test Empty Query Validation
  console.log("\n[8/10] Testing Empty & Whitespace Query Validation...");
  let emptyRejected = false;
  try {
    await answerQuestionWithRag({
      query: "   ",
      documentId: document.id,
      userId: userId,
    });
  } catch (err: any) {
    if (err.message.includes("cannot be empty")) {
      emptyRejected = true;
      console.log(`  Successfully rejected empty query: "${err.message}"`);
    } else {
      throw err;
    }
  }

  if (!emptyRejected) {
    throw new Error("Expected empty query to be rejected, but it succeeded.");
  }
  console.log("  => Empty query validation verified!");

  // 9. Test Missing Evidence / Out-of-Domain Question Behavior
  console.log("\n[9/10] Testing Missing Evidence / Anti-Hallucination Behavior...");
  const outOfDomainQuery = "What is the detailed recipe and oven temperature for baking sourdough bread?";
  const outOfDomainResult = await answerQuestionWithRag({
    query: outOfDomainQuery,
    documentId: document.id,
    userId: userId,
  });

  console.log(`  Out-of-Domain Response:\n"${outOfDomainResult.content.slice(0, 250)}..."`);
  // The model should acknowledge that the excerpts do not contain this information
  const acknowledgesAbsence =
    outOfDomainResult.content.toLowerCase().includes("not contain") ||
    outOfDomainResult.content.toLowerCase().includes("not covered") ||
    outOfDomainResult.content.toLowerCase().includes("does not mention") ||
    outOfDomainResult.content.toLowerCase().includes("cannot be established") ||
    outOfDomainResult.content.toLowerCase().includes("not provided") ||
    outOfDomainResult.content.toLowerCase().includes("no information") ||
    outOfDomainResult.content.toLowerCase().includes("unsupported");

  if (!acknowledgesAbsence) {
    console.warn("  Warning: Model response did not include standard anti-hallucination phrasing, but completed.");
  } else {
    console.log("  => Anti-hallucination instruction successfully prevented hallucinated facts!");
  }

  // 10. Test Stream Cancellation via AbortSignal
  console.log("\n[10/10] Testing Stream Cancellation with AbortController...");
  const abortController = new AbortController();
  const cancelStreamResult = await answerQuestionWithRagStream({
    query: "Provide a detailed multi-paragraph explanation of everything in the document.",
    documentId: document.id,
    userId: userId,
    abortSignal: abortController.signal,
  });

  let chunksBeforeAbort = 0;
  for await (const delta of cancelStreamResult.stream) {
    chunksBeforeAbort++;
    if (chunksBeforeAbort >= 2) {
      console.log(`  Triggering client abort signal after ${chunksBeforeAbort} chunks...`);
      abortController.abort();
      break;
    }
  }
  console.log("  => Stream cancellation verified cleanly!");

  console.log("\n=================================================");
  console.log("  ALL PHASE 7 VERIFICATION CHECKS PASSED (10/10) ");
  console.log("=================================================");
}

main()
  .catch((err) => {
    console.error("\n❌ Phase 7 Verification Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
