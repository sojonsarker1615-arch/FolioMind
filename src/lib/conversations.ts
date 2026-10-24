import { db } from "@/lib/db";
import { assertResourceOwnership } from "@/lib/auth";
import type { Conversation, Message, Citation } from "@/types";

/**
 * Formats a Prisma conversation record into the client-facing Conversation interface.
 */
export function formatDbConversation(conv: any): Conversation {
  const linkedDoc = conv.documents?.[0]?.document;
  const messagesList = (conv.messages || []).map((m: any): Message => {
    const meta = (m.metadata as any) || {};
    return {
      id: m.id,
      conversationId: m.conversationId,
      role: m.role === "USER" ? "user" : "assistant",
      content: m.content,
      timestamp: m.createdAt instanceof Date ? m.createdAt.toISOString() : String(m.createdAt),
      citations: Array.isArray(meta.citations) ? meta.citations : [],
    };
  });

  const lastSnippet =
    messagesList.length > 0
      ? messagesList[messagesList.length - 1].content.slice(0, 100) +
        (messagesList[messagesList.length - 1].content.length > 100 ? "..." : "")
      : "Conversation started.";

  return {
    id: conv.id,
    title: conv.title || "New Conversation",
    documentId: conv.documents?.[0]?.documentId || "",
    documentName: linkedDoc?.displayName || linkedDoc?.fileName || "All Documents",
    createdAt: conv.createdAt instanceof Date ? conv.createdAt.toISOString() : String(conv.createdAt),
    updatedAt: conv.updatedAt instanceof Date ? conv.updatedAt.toISOString() : String(conv.updatedAt),
    messageCount: conv._count?.messages ?? messagesList.length,
    lastMessageSnippet: lastSnippet,
    messages: messagesList,
  };
}

/**
 * Lists all conversations belonging to the authenticated user, ordered by most recently updated.
 */
export async function listUserConversations(userId: string): Promise<Conversation[]> {
  const records = await db.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: {
      documents: {
        include: {
          document: {
            select: { id: true, fileName: true, displayName: true },
          },
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
      },
      _count: {
        select: { messages: true },
      },
    },
  });

  return records.map(formatDbConversation);
}

/**
 * Retrieves a single conversation by ID with verified ownership and all message history.
 */
export async function getUserConversation(
  conversationId: string,
  userId: string
): Promise<Conversation> {
  const record = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      documents: {
        include: {
          document: {
            select: { id: true, fileName: true, displayName: true },
          },
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!record) {
    throw new Error("Conversation not found.");
  }

  assertResourceOwnership(record.userId, userId);
  return formatDbConversation(record);
}

export interface CreateConversationInput {
  title?: string;
  documentId?: string;
}

/**
 * Creates a new persistent conversation for the authenticated user, optionally linking a source document.
 */
export async function createUserConversation(
  userId: string,
  data: CreateConversationInput = {}
): Promise<Conversation> {
  let initialTitle = data.title?.trim();

  // Validate and bind document if provided
  if (data.documentId) {
    const doc = await db.document.findUnique({
      where: { id: data.documentId },
      select: { id: true, userId: true, fileName: true, displayName: true },
    });

    if (!doc) {
      throw new Error("Document not found.");
    }
    assertResourceOwnership(doc.userId, userId);

    if (!initialTitle) {
      initialTitle = (doc.displayName || doc.fileName).replace(/\.pdf$/i, "");
    }
  }

  const created = await db.conversation.create({
    data: {
      userId,
      title: initialTitle || "New Conversation",
      ...(data.documentId
        ? {
            documents: {
              create: {
                documentId: data.documentId,
              },
            },
          }
        : {}),
    },
    include: {
      documents: {
        include: {
          document: {
            select: { id: true, fileName: true, displayName: true },
          },
        },
      },
      messages: true,
    },
  });

  return formatDbConversation(created);
}

/**
 * Updates a conversation's title with ownership verification.
 */
export async function updateUserConversation(
  conversationId: string,
  userId: string,
  data: { title: string }
): Promise<Conversation> {
  const existing = await db.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, userId: true },
  });

  if (!existing) {
    throw new Error("Conversation not found.");
  }

  assertResourceOwnership(existing.userId, userId);

  const cleanTitle = data.title.trim().slice(0, 100);
  if (!cleanTitle) {
    throw new Error("Conversation title cannot be empty.");
  }

  const updated = await db.conversation.update({
    where: { id: conversationId },
    data: {
      title: cleanTitle,
      updatedAt: new Date(),
    },
    include: {
      documents: {
        include: {
          document: {
            select: { id: true, fileName: true, displayName: true },
          },
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return formatDbConversation(updated);
}

/**
 * Links or switches the primary source document for a conversation.
 */
export async function linkDocumentToConversation(
  conversationId: string,
  userId: string,
  documentId: string
): Promise<void> {
  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, userId: true },
  });
  if (!conv) {
    throw new Error("Conversation not found.");
  }
  assertResourceOwnership(conv.userId, userId);

  const doc = await db.document.findUnique({
    where: { id: documentId },
    select: { id: true, userId: true },
  });
  if (!doc) {
    throw new Error("Document not found.");
  }
  assertResourceOwnership(doc.userId, userId);

  await db.$transaction([
    db.conversationDocument.deleteMany({
      where: { conversationId },
    }),
    db.conversationDocument.create({
      data: {
        conversationId,
        documentId,
      },
    }),
  ]);
}

/**
 * Permanently deletes a conversation and cascade-deletes its messages.
 */
export async function deleteUserConversation(
  conversationId: string,
  userId: string
): Promise<boolean> {
  const existing = await db.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, userId: true },
  });

  if (!existing) {
    throw new Error("Conversation not found.");
  }

  assertResourceOwnership(existing.userId, userId);

  await db.conversation.delete({
    where: { id: conversationId },
  });

  return true;
}

export interface SaveMessageParams {
  conversationId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  model?: string;
  interrupted?: boolean;
}

/**
 * Persists an individual message (prompt or response) to PostgreSQL.
 * Automatically updates conversation `updatedAt` and dynamically titles "New Conversation" on first prompt.
 */
export async function saveConversationMessage({
  conversationId,
  userId,
  role,
  content,
  citations = [],
  model,
  interrupted = false,
}: SaveMessageParams): Promise<Message> {
  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, userId: true, title: true },
  });

  if (!conv) {
    throw new Error("Conversation not found.");
  }

  assertResourceOwnership(conv.userId, userId);

  const cleanContent = content.trim();
  if (!cleanContent) {
    throw new Error("Message content cannot be empty.");
  }

  const dbRole = role === "user" ? "USER" : "ASSISTANT";

  const messageRecord = await db.message.create({
    data: {
      conversationId,
      role: dbRole,
      content: cleanContent,
      metadata: {
        citations: (citations as any) || [],
        model: model || null,
        interrupted,
        savedAt: new Date().toISOString(),
      },
    },
  });

  // If conversation has default title and this is the first user message, assign query as title
  const shouldAutoTitle =
    role === "user" &&
    (!conv.title || conv.title === "New Conversation" || conv.title.startsWith("New Conversation ("));

  const newTitle = shouldAutoTitle
    ? cleanContent.slice(0, 36) + (cleanContent.length > 36 ? "..." : "")
    : undefined;

  await db.conversation.update({
    where: { id: conversationId },
    data: {
      updatedAt: new Date(),
      ...(newTitle ? { title: newTitle } : {}),
    },
  });

  return {
    id: messageRecord.id,
    conversationId: messageRecord.conversationId,
    role,
    content: messageRecord.content,
    timestamp: messageRecord.createdAt.toISOString(),
    citations,
  };
}
