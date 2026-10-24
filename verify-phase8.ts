import { db } from "./src/lib/db";
import {
  createUserConversation,
  getUserConversation,
  listUserConversations,
  updateUserConversation,
  linkDocumentToConversation,
  deleteUserConversation,
  saveConversationMessage,
} from "./src/lib/conversations";
import type { Citation } from "./src/types";

async function main() {
  console.log("=================================================");
  console.log("  FolioMind — Phase 8 Comprehensive Test Suite   ");
  console.log("=================================================");

  // 1. Check database connectivity and find test document & user
  console.log("\n[1/11] Querying database for test user and processed document...");
  const document = await db.document.findFirst({
    where: { status: "READY" },
    include: { user: true },
  });

  if (!document) {
    throw new Error(
      "No READY document found in database. Ingestion must be complete to run Phase 8 tests."
    );
  }

  const userId = document.userId;
  console.log(`  Target Document: "${document.fileName}" (ID: ${document.id})`);
  console.log(`  Primary User: ID=${userId}, Email=${document.user.email}`);

  // Find or create a second document for switching tests
  let secondDoc = await db.document.findFirst({
    where: { userId, id: { not: document.id } },
  });
  if (!secondDoc) {
    // Create a dummy document record for doc switching test
    secondDoc = await db.document.create({
      data: {
        userId,
        fileName: "secondary-sample.pdf",
        displayName: "Secondary Sample Document",
        fileSize: 10240,
        pageCount: 3,
        mimeType: "application/pdf",
        storageKey: `users/${userId}/docs/secondary-sample.pdf`,
        status: "READY",
      },
    });
  }
  console.log(`  Secondary Document for switching: "${secondDoc.fileName}" (ID: ${secondDoc.id})`);

  let testConvId: string = "";

  // 2. Test Conversation Creation with Document Linking
  console.log("\n[2/11] Testing createUserConversation() with document linking...");
  const newConv = await createUserConversation(userId, {
    title: "Initial Analysis Thread",
    documentId: document.id,
  });

  testConvId = newConv.id;
  console.log(`  Created Conversation: ID=${newConv.id}, Title="${newConv.title}"`);
  console.log(`  Linked Document: ID=${newConv.documentId}, Name="${newConv.documentName}"`);

  if (!newConv.id || newConv.title !== "Initial Analysis Thread") {
    throw new Error("Failed to create conversation with specified title.");
  }
  if (newConv.documentId !== document.id) {
    throw new Error(`Document ID mismatch: expected ${document.id}, got ${newConv.documentId}`);
  }
  console.log("  => Conversation creation verified!");

  // 3. Test getUserConversation with ownership
  console.log("\n[3/11] Testing getUserConversation() & verifying initial empty state...");
  const fetchedConv = await getUserConversation(testConvId, userId);
  if (fetchedConv.id !== testConvId) {
    throw new Error("Retrieved conversation ID does not match.");
  }
  if (fetchedConv.messages.length !== 0) {
    throw new Error("New conversation should have 0 messages.");
  }
  console.log(`  Verified Conversation: "${fetchedConv.title}", Message Count = ${fetchedConv.messages.length}`);
  console.log("  => getUserConversation verified!");

  // 4. Test User Prompt Persistence & Auto-titling
  console.log("\n[4/11] Testing saveConversationMessage() for User Prompt...");
  // Create a blank conversation to test auto-titling
  const untitledConv = await createUserConversation(userId, {
    title: "New Conversation",
    documentId: document.id,
  });

  const promptText = "What are the key governance obligations outlined in section 3?";
  const savedUserMsg = await saveConversationMessage({
    conversationId: untitledConv.id,
    userId,
    role: "user",
    content: promptText,
  });

  console.log(`  Saved User Message: ID=${savedUserMsg.id}, Role=${savedUserMsg.role}`);
  console.log(`  Timestamp: ${savedUserMsg.timestamp}`);

  // Fetch updated conversation to verify auto-titling
  const autoTitledConv = await getUserConversation(untitledConv.id, userId);
  console.log(`  Auto-titled Conversation Title: "${autoTitledConv.title}"`);
  if (!autoTitledConv.title.startsWith("What are the key")) {
    throw new Error(`Auto-titling failed: expected title starting with query, got "${autoTitledConv.title}"`);
  }
  // Clean up temporary auto-title test conversation
  await deleteUserConversation(untitledConv.id, userId);
  console.log("  => User prompt persistence and dynamic auto-titling verified!");

  // 5. Test Assistant Response Persistence with Citations & Metadata
  console.log("\n[5/11] Testing saveConversationMessage() for Assistant with Citations...");
  // Save first turn in testConv
  await saveConversationMessage({
    conversationId: testConvId,
    userId,
    role: "user",
    content: "Please summarize the document executive summary.",
  });

  const mockCitations: Citation[] = [
    {
      id: "cit-1",
      documentId: document.id,
      documentName: document.fileName,
      pageNumber: 1,
      snippet: "Executive Summary: This document outlines the compliance framework for 2026.",
      confidenceScore: 0.92,
    },
    {
      id: "cit-2",
      documentId: document.id,
      documentName: document.fileName,
      pageNumber: 2,
      snippet: "All authorized parties must comply with regional data isolation rules.",
      confidenceScore: 0.88,
    },
  ];

  const assistantResponseText =
    "Based on the Executive Summary, the document outlines the 2026 compliance framework [Page 1]. Regional data isolation rules must be followed [Page 2].";

  const savedAssistantMsg = await saveConversationMessage({
    conversationId: testConvId,
    userId,
    role: "assistant",
    content: assistantResponseText,
    citations: mockCitations,
    model: "gemini-2.5-flash",
  });

  console.log(`  Saved Assistant Message: ID=${savedAssistantMsg.id}`);
  console.log(`  Persisted Citations Count: ${savedAssistantMsg.citations?.length}`);

  // Verify conversation has both messages and citations restored
  const convAfterTurn1 = await getUserConversation(testConvId, userId);
  if (convAfterTurn1.messages.length !== 2) {
    throw new Error(`Expected 2 messages in conversation, found ${convAfterTurn1.messages.length}`);
  }

  const restoredAssistantMsg = convAfterTurn1.messages[1];
  if (restoredAssistantMsg.role !== "assistant") {
    throw new Error(`Expected role 'assistant', got '${restoredAssistantMsg.role}'`);
  }
  if (!restoredAssistantMsg.citations || restoredAssistantMsg.citations.length !== 2) {
    throw new Error(
      `Restored citations count mismatch: expected 2, got ${restoredAssistantMsg.citations?.length}`
    );
  }
  if (restoredAssistantMsg.citations[0].pageNumber !== 1 || restoredAssistantMsg.citations[1].pageNumber !== 2) {
    throw new Error("Restored citation page numbers do not match saved values.");
  }
  console.log("  => Assistant message persistence & citation restoration verified!");

  // 6. Test Multi-Turn History Progression
  console.log("\n[6/11] Testing Multi-Turn Continuation & Message Ordering...");
  // Save second turn
  await saveConversationMessage({
    conversationId: testConvId,
    userId,
    role: "user",
    content: "Who is responsible for auditing these rules?",
  });

  await saveConversationMessage({
    conversationId: testConvId,
    userId,
    role: "assistant",
    content: "Internal compliance officers audit these rules semi-annually [Page 3].",
    citations: [
      {
        id: "cit-3",
        documentId: document.id,
        documentName: document.fileName,
        pageNumber: 3,
        snippet: "Auditing shall be performed semi-annually by internal compliance officers.",
        confidenceScore: 0.95,
      },
    ],
    model: "gemini-2.5-flash",
  });

  const multiTurnConv = await getUserConversation(testConvId, userId);
  console.log(`  Total Messages after Turn 2: ${multiTurnConv.messages.length}`);
  if (multiTurnConv.messages.length !== 4) {
    throw new Error(`Expected 4 messages, got ${multiTurnConv.messages.length}`);
  }

  // Verify chronological order: user -> assistant -> user -> assistant
  const roles = multiTurnConv.messages.map((m) => m.role);
  console.log(`  Sequence of roles: ${roles.join(" -> ")}`);
  if (roles.join(",") !== "user,assistant,user,assistant") {
    throw new Error(`Unexpected message sequence: ${roles.join(",")}`);
  }
  console.log("  => Multi-turn ordering verified!");

  // 7. Test Interrupted / Aborted Stream Message
  console.log("\n[7/11] Testing Interrupted Stream persistence (interrupted: true)...");
  const abortedMsg = await saveConversationMessage({
    conversationId: testConvId,
    userId,
    role: "assistant",
    content: "Partial streaming response that was cut off by the client...",
    interrupted: true,
  });

  // Verify DB record metadata has interrupted: true
  const rawMsgRecord = await db.message.findUnique({
    where: { id: abortedMsg.id },
  });
  const metadata = (rawMsgRecord?.metadata as any) || {};
  console.log(`  Aborted message metadata.interrupted = ${metadata.interrupted}`);
  if (metadata.interrupted !== true) {
    throw new Error("Expected metadata.interrupted to be true for aborted stream.");
  }
  console.log("  => Interrupted stream persistence verified!");

  // 8. Test Document Switching & Multi-Doc association
  console.log("\n[8/11] Testing Document Switching (linkDocumentToConversation)...");
  console.log(`  Switching active document to: ${secondDoc.id} (${secondDoc.fileName})`);
  await linkDocumentToConversation(testConvId, userId, secondDoc.id);

  const switchedConv = await getUserConversation(testConvId, userId);
  console.log(`  Updated linked document: ID=${switchedConv.documentId}, Name="${switchedConv.documentName}"`);
  if (switchedConv.documentId !== secondDoc.id) {
    throw new Error(`Expected documentId ${secondDoc.id}, got ${switchedConv.documentId}`);
  }
  console.log("  => Document switching verified!");

  // 9. Test Conversation Renaming & Input Validation
  console.log("\n[9/11] Testing updateUserConversation() (Title update & validation)...");
  const updatedTitle = "Strategic Compliance Review 2026";
  const renamedConv = await updateUserConversation(testConvId, userId, { title: updatedTitle });
  if (renamedConv.title !== updatedTitle) {
    throw new Error(`Expected title "${updatedTitle}", got "${renamedConv.title}"`);
  }
  console.log(`  Renamed title confirmed: "${renamedConv.title}"`);

  // Test empty title validation
  let caughtEmptyTitleError = false;
  try {
    await updateUserConversation(testConvId, userId, { title: "   " });
  } catch (err: any) {
    caughtEmptyTitleError = true;
    console.log(`  Correctly rejected empty title: "${err.message}"`);
  }
  if (!caughtEmptyTitleError) {
    throw new Error("Failed to reject empty title update.");
  }
  console.log("  => Conversation renaming and validation verified!");

  // 10. Test Multi-Tenant Isolation & Ownership Enforcement
  console.log("\n[10/11] Testing Cross-Tenant Security & Ownership Guards...");
  const unauthorizedUserId = "user_attacker_clerk_id_9999";

  // Test unauthorized read
  let caughtReadUnauthorized = false;
  try {
    await getUserConversation(testConvId, unauthorizedUserId);
  } catch (err: any) {
    caughtReadUnauthorized = true;
    console.log(`  Correctly rejected unauthorized read: "${err.message}"`);
  }
  if (!caughtReadUnauthorized) {
    throw new Error("Security vulnerability: Unauthorized user was able to read conversation!");
  }

  // Test unauthorized write / message save
  let caughtWriteUnauthorized = false;
  try {
    await saveConversationMessage({
      conversationId: testConvId,
      userId: unauthorizedUserId,
      role: "user",
      content: "Malicious injection attempt",
    });
  } catch (err: any) {
    caughtWriteUnauthorized = true;
    console.log(`  Correctly rejected unauthorized message write: "${err.message}"`);
  }
  if (!caughtWriteUnauthorized) {
    throw new Error("Security vulnerability: Unauthorized user was able to append message!");
  }

  // Test unauthorized rename
  let caughtRenameUnauthorized = false;
  try {
    await updateUserConversation(testConvId, unauthorizedUserId, { title: "Hijacked Title" });
  } catch (err: any) {
    caughtRenameUnauthorized = true;
    console.log(`  Correctly rejected unauthorized rename: "${err.message}"`);
  }
  if (!caughtRenameUnauthorized) {
    throw new Error("Security vulnerability: Unauthorized user was able to rename conversation!");
  }

  // Test unauthorized delete
  let caughtDeleteUnauthorized = false;
  try {
    await deleteUserConversation(testConvId, unauthorizedUserId);
  } catch (err: any) {
    caughtDeleteUnauthorized = true;
    console.log(`  Correctly rejected unauthorized delete: "${err.message}"`);
  }
  if (!caughtDeleteUnauthorized) {
    throw new Error("Security vulnerability: Unauthorized user was able to delete conversation!");
  }
  console.log("  => Strict cross-tenant isolation and ownership guards verified!");

  // 11. Test Conversation Listing & Cascade Deletion
  console.log("\n[11/11] Testing listUserConversations() and Cascade Deletion...");
  const userConversationsBefore = await listUserConversations(userId);
  console.log(`  User's active conversations count: ${userConversationsBefore.length}`);
  const listedTarget = userConversationsBefore.find((c) => c.id === testConvId);
  if (!listedTarget) {
    throw new Error("Test conversation was not found in listUserConversations().");
  }
  console.log(`  Found in list: ID=${listedTarget.id}, Title="${listedTarget.title}", Snippet="${listedTarget.lastMessageSnippet}"`);

  // Count messages before delete
  const msgCountBefore = await db.message.count({
    where: { conversationId: testConvId },
  });
  console.log(`  Messages in database for this conversation: ${msgCountBefore}`);
  if (msgCountBefore === 0) {
    throw new Error("Expected messages in database before deletion.");
  }

  // Perform cascade deletion
  await deleteUserConversation(testConvId, userId);
  console.log(`  Successfully deleted conversation ID=${testConvId}`);

  // Verify conversation is gone
  const convAfterDelete = await db.conversation.findUnique({
    where: { id: testConvId },
  });
  if (convAfterDelete !== null) {
    throw new Error("Conversation was not deleted from database.");
  }

  // Verify all messages are cascade-deleted
  const msgCountAfter = await db.message.count({
    where: { conversationId: testConvId },
  });
  console.log(`  Messages remaining after deletion: ${msgCountAfter}`);
  if (msgCountAfter !== 0) {
    throw new Error(`Cascade delete failed: ${msgCountAfter} orphan messages remained!`);
  }

  // Verify subsequent fetch throws 404/not found
  let caughtNotFoundAfterDelete = false;
  try {
    await getUserConversation(testConvId, userId);
  } catch (err: any) {
    caughtNotFoundAfterDelete = true;
    console.log(`  Confirmed conversation is gone: "${err.message}"`);
  }
  if (!caughtNotFoundAfterDelete) {
    throw new Error("Fetching deleted conversation did not throw not found error.");
  }
  console.log("  => Cascade deletion and clean teardown verified!");

  console.log("\n=================================================");
  console.log("  FolioMind — Phase 8 All 11/11 Checks PASSED!   ");
  console.log("=================================================\n");
}

main()
  .catch((err) => {
    console.error("\nFATAL ERROR in Phase 8 verification suite:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
