import { NextRequest, NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/db-users";
import {
  answerQuestionWithRag,
  answerQuestionWithRagStream,
  ChatHistoryItem,
} from "@/lib/rag";
import {
  createUserConversation,
  getUserConversation,
  saveConversationMessage,
} from "@/lib/conversations";
import {
  checkQuestionQuota,
  recordQuestionUsage,
  reserveQuestionSlot,
  finalizeQuestionSlot,
  releaseQuestionSlot,
} from "@/lib/subscriptions";
import {
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMIT_CONFIGS,
} from "@/lib/rate-limiter";
import {
  sanitizeClientErrorMessage,
  redactSecrets,
} from "@/lib/error-handler";

export const dynamic = "force-dynamic";

/**
 * POST /api/chat
 * Authenticated RAG endpoint powered by PostgreSQL pgvector & Google Gemini API.
 * Supports progressive Server-Sent Events (SSE) token streaming, multi-turn conversational context,
 * and database-backed message persistence in PostgreSQL (Phase 8).
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentDbUser();

    // Rate Limit Guard (Phase 10): 20 requests per minute
    const rateLimit = checkRateLimit(`chat:${user.id}`, RATE_LIMIT_CONFIGS.CHAT);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit, "Chat rate limit exceeded. Please wait a moment before sending another message.");
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { message, documentId, conversationId: reqConvId, history, stream = true } = body || {};

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Question message is required and cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > 4000) {
      return NextResponse.json(
        { success: false, error: "Question message is too long (maximum 4000 characters)." },
        { status: 400 }
      );
    }

    if (documentId !== undefined && documentId !== null && (typeof documentId !== "string" || documentId.trim().length === 0)) {
      return NextResponse.json(
        { success: false, error: "Invalid documentId parameter." },
        { status: 400 }
      );
    }

    if (reqConvId !== undefined && reqConvId !== null && (typeof reqConvId !== "string" || reqConvId.trim().length === 0)) {
      return NextResponse.json(
        { success: false, error: "Invalid conversationId parameter." },
        { status: 400 }
      );
    }

    const trimmedQuery = message.trim();

    // 1. Resolve or auto-create persistent conversation (Phase 8)
    let activeConvId: string;
    let effectiveDocId = documentId || undefined;

    if (reqConvId) {
      const existingConv = await getUserConversation(reqConvId.trim(), user.id);
      activeConvId = existingConv.id;
      if (!effectiveDocId && existingConv.documentId) {
        effectiveDocId = existingConv.documentId;
      }
    } else {
      const newConv = await createUserConversation(user.id, {
        title: trimmedQuery.slice(0, 36) + (trimmedQuery.length > 36 ? "..." : ""),
        documentId: effectiveDocId,
      });
      activeConvId = newConv.id;
    }

    // 2. Atomic Quota Enforcement & Slot Reservation (Phase 9 — Layer A)
    // Uses SELECT FOR UPDATE to serialize concurrent requests and eliminate race conditions
    const reservation = await reserveQuestionSlot(user.id, {
      conversationId: activeConvId,
      documentId: effectiveDocId,
    });

    if (!reservation.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: reservation.reason,
          quotaExceeded: true,
          limit: reservation.limit,
          used: reservation.used,
          remaining: reservation.remaining,
        },
        { status: 429 }
      );
    }

    const reservationId = reservation.reservationId!;

    // 3. Persist the user's submitted question to PostgreSQL
    const savedUserMsg = await saveConversationMessage({
      conversationId: activeConvId,
      userId: user.id,
      role: "user",
      content: trimmedQuery,
    });

    // 4. Resolve conversational history for multi-turn Gemini reasoning
    const clientHistory: ChatHistoryItem[] = Array.isArray(history)
      ? history
          .filter(
            (item: any) =>
              item &&
              (item.role === "user" || item.role === "assistant") &&
              typeof item.content === "string" &&
              item.content.trim().length > 0
          )
          .map((item: any) => ({
            role: item.role as "user" | "assistant",
            content: String(item.content).slice(0, 4000),
          }))
      : [];

    let chatHistory = clientHistory;
    if (chatHistory.length === 0) {
      const convData = await getUserConversation(activeConvId, user.id);
      const previousMsgs = convData.messages.filter((m) => m.id !== savedUserMsg.id);
      chatHistory = previousMsgs.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
    }

    // --------------------------------------------------------------------------
    // Synchronous Non-Streaming Path (Used when stream=false or in testing)
    // --------------------------------------------------------------------------
    if (stream === false) {
      try {
        const ragResult = await answerQuestionWithRag({
          query: trimmedQuery,
          documentId: effectiveDocId,
          userId: user.id,
          history: chatHistory,
        });

        // Persist completed assistant response
        const savedAssistantMsg = await saveConversationMessage({
          conversationId: activeConvId,
          userId: user.id,
          role: "assistant",
          content: ragResult.content,
          citations: ragResult.citations,
          model: ragResult.model,
          interrupted: false,
        });

        // Finalize billable AI question usage in PostgreSQL (Phase 9 — Layer A)
        await finalizeQuestionSlot(reservationId, {
          conversationId: activeConvId,
          messageId: savedAssistantMsg.id,
          documentId: effectiveDocId,
          model: ragResult.model,
          interrupted: false,
        });

        return NextResponse.json({
          success: true,
          conversationId: activeConvId,
          message: {
            id: savedAssistantMsg.id,
            conversationId: activeConvId,
            role: "assistant",
            content: ragResult.content,
            citations: ragResult.citations,
            model: ragResult.model,
            documentName: ragResult.documentName,
            timestamp: savedAssistantMsg.timestamp,
          },
        });
      } catch (syncErr) {
        // Pre-generation failure: release reserved slot so user quota is not consumed
        await releaseQuestionSlot(reservationId);
        throw syncErr;
      }
    }

    // --------------------------------------------------------------------------
    // Progressive Server-Sent Events (SSE) Streaming Path
    // --------------------------------------------------------------------------
    let ragStreamResult: any;
    try {
      ragStreamResult = await answerQuestionWithRagStream({
        query: trimmedQuery,
        documentId: effectiveDocId,
        userId: user.id,
        history: chatHistory,
        abortSignal: req.signal,
      });
    } catch (preStreamErr) {
      // Pre-generation failure: release reserved slot so user quota is not consumed
      await releaseQuestionSlot(reservationId);
      throw preStreamErr;
    }

    const encoder = new TextEncoder();

    const responseStream = new ReadableStream({
      async start(controller) {
        let accumulatedText = "";
        try {
          // 1. Immediately emit metadata event containing conversationId, verified citations & active model
          const metaPayload = JSON.stringify({
            type: "meta",
            conversationId: activeConvId,
            userMessageId: savedUserMsg.id,
            citations: ragStreamResult.citations,
            model: ragStreamResult.model,
            documentName: ragStreamResult.documentName,
            id: `msg-${Date.now()}`,
          });
          controller.enqueue(encoder.encode(`data: ${metaPayload}\n\n`));

          // 2. Stream incremental token deltas from Gemini generator
          for await (const delta of ragStreamResult.stream) {
            if (req.signal.aborted) {
              break;
            }
            accumulatedText += delta;
            const deltaPayload = JSON.stringify({
              type: "delta",
              text: delta,
            });
            controller.enqueue(encoder.encode(`data: ${deltaPayload}\n\n`));
          }

          // 3. Emit completion and persist response to PostgreSQL
          if (!req.signal.aborted && accumulatedText.trim().length > 0) {
            const savedAssistantMsg = await saveConversationMessage({
              conversationId: activeConvId,
              userId: user.id,
              role: "assistant",
              content: accumulatedText,
              citations: ragStreamResult.citations,
              model: ragStreamResult.model,
              interrupted: false,
            });

            // Finalize billable AI question usage in PostgreSQL (Phase 9 — Layer A)
            await finalizeQuestionSlot(reservationId, {
              conversationId: activeConvId,
              messageId: savedAssistantMsg.id,
              documentId: effectiveDocId,
              model: ragStreamResult.model,
              interrupted: false,
            });

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: "done",
                  conversationId: activeConvId,
                  messageId: savedAssistantMsg.id,
                })}\n\n`
              )
            );
          } else if (req.signal.aborted && accumulatedText.trim().length > 0) {
            // Stream was cancelled by user; persist with interrupted flag (compute was consumed)
            const savedAssistantMsg = await saveConversationMessage({
              conversationId: activeConvId,
              userId: user.id,
              role: "assistant",
              content: accumulatedText + "\n\n*(Generation stopped by user)*",
              citations: ragStreamResult.citations,
              model: ragStreamResult.model,
              interrupted: true,
            });

            // Finalize compute usage for cancelled stream (Phase 9 — Layer A)
            await finalizeQuestionSlot(reservationId, {
              conversationId: activeConvId,
              messageId: savedAssistantMsg.id,
              documentId: effectiveDocId,
              model: ragStreamResult.model,
              interrupted: true,
            });
          } else {
            // Cancelled or zero tokens generated before first delta: release reserved quota
            await releaseQuestionSlot(reservationId);
          }
        } catch (streamError: any) {
          if (accumulatedText.trim().length === 0) {
            await releaseQuestionSlot(reservationId);
          }
          const rawMessage = streamError?.message || "An error occurred during streaming.";
          const sanitized = rawMessage.replace(/key=[^&"\s]+/gi, "key=[REDACTED]");
          console.error("[API /api/chat POST] Stream error:", sanitized);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", error: sanitized })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no", // Disable buffering in reverse proxies (e.g. NGINX)
      },
    });
  } catch (error: any) {
    if (error?.message?.includes("Unauthorized") || error?.message?.includes("Authentication")) {
      return NextResponse.json(
        { success: false, error: "Authentication required to chat." },
        { status: 401 }
      );
    }

    if (
      error?.message?.includes("Forbidden") ||
      error?.message?.includes("permission") ||
      error?.message?.includes("Access denied")
    ) {
      return NextResponse.json(
        { success: false, error: "You do not have permission to access this document." },
        { status: 403 }
      );
    }

    if (error?.message?.includes("Document not found")) {
      return NextResponse.json(
        { success: false, error: "Document not found." },
        { status: 404 }
      );
    }

    const sanitizedError = sanitizeClientErrorMessage(
      error,
      "Failed to generate answer from documents."
    );
    console.error("[API /api/chat POST] RAG error:", redactSecrets(String(error?.stack || error?.message || error)));

    return NextResponse.json(
      {
        success: false,
        error: sanitizedError,
      },
      { status: 500 }
    );
  }
}
