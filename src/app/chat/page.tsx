"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Send,
  Sparkles,
  FileText,
  Bot,
  User,
  Loader2,
  Search,
  Copy,
  Check,
  UploadCloud,
  Square,
  RotateCcw,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Info,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CitationModal } from "@/components/shared/citation-modal";
import { UploadDialog } from "@/components/documents/upload-dialog";
import { MessageContent } from "@/components/chat/message-content";
import { Conversation, Message, Citation, DocumentItem } from "@/types";
import { useToast } from "@/components/shared/toast";
import { ALL_CATEGORIES, getCategoryBySlug, CategoryConfig } from "@/lib/categories";

export default function ChatPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading chat workspace...</div>}>
      <ChatWorkspaceContent />
    </React.Suspense>
  );
}

function ChatWorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlConvId = searchParams.get("conv");
  const urlDocId = searchParams.get("doc");
  const urlCategorySlug = searchParams.get("category");
  const { toast } = useToast();

  const currentCategory = React.useMemo(() => {
    return getCategoryBySlug(urlCategorySlug);
  }, [urlCategorySlug]);

  const [availableDocs, setAvailableDocs] = React.useState<DocumentItem[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = React.useState(true);
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = React.useState(true);
  const [activeConvId, setActiveConvId] = React.useState<string>(urlConvId || "");
  const [renamingConvId, setRenamingConvId] = React.useState<string | null>(null);
  const [renameTitleInput, setRenameTitleInput] = React.useState("");

  const [activeCitation, setActiveCitation] = React.useState<Citation | null>(null);
  const [inputMessage, setInputMessage] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [streamingMsgId, setStreamingMsgId] = React.useState<string | null>(null);
  const [searchConvQuery, setSearchConvQuery] = React.useState("");
  const [copiedMsgId, setCopiedMsgId] = React.useState<string | null>(null);

  // Mobile thread drawer and in-chat upload dialog
  const [mobileThreadsOpen, setMobileThreadsOpen] = React.useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  // Clean up any pending stream on unmount
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // 1. Fetch user's real documents and persisted conversations from PostgreSQL (Phase 8)
  React.useEffect(() => {
    async function loadWorkspaceData() {
      try {
        setIsLoadingDocs(true);
        setIsLoadingConversations(true);

        const [docsRes, convsRes] = await Promise.all([
          fetch("/api/documents"),
          fetch("/api/conversations"),
        ]);

        let readyDocs: DocumentItem[] = [];
        if (docsRes.ok) {
          const docsData = await docsRes.json();
          if (docsData.success && Array.isArray(docsData.documents)) {
            readyDocs = docsData.documents.filter((d: DocumentItem) => d.status === "ready");
            setAvailableDocs(readyDocs);
          }
        }

        let loadedConvs: Conversation[] = [];
        if (convsRes.ok) {
          const convsData = await convsRes.json();
          if (convsData.success && Array.isArray(convsData.conversations)) {
            loadedConvs = convsData.conversations;
            setConversations(loadedConvs);
          }
        }

        // Determine active conversation
        if (loadedConvs.length > 0) {
          const matched = urlConvId ? loadedConvs.find((c) => c.id === urlConvId) : null;
          const targetConv = matched || loadedConvs[0];
          setActiveConvId(targetConv.id);
          // Load complete message history from database
          loadConversationMessages(targetConv.id);
        } else if (readyDocs.length > 0) {
          // No conversations in DB yet, auto-create the initial persistent conversation
          const targetDoc = urlDocId
            ? readyDocs.find((d) => d.id === urlDocId) || readyDocs[0]
            : readyDocs[0];

          const createRes = await fetch("/api/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              documentId: targetDoc.id,
              title: targetDoc.name.replace(/\.pdf$/i, ""),
            }),
          });
          if (createRes.ok) {
            const createData = await createRes.json();
            if (createData.success && createData.conversation) {
              setConversations([createData.conversation]);
              setActiveConvId(createData.conversation.id);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load workspace data:", err);
      } finally {
        setIsLoadingDocs(false);
        setIsLoadingConversations(false);
      }
    }

    loadWorkspaceData();
  }, [urlDocId, urlConvId]);

  // Load complete messages for a given conversation from PostgreSQL
  const loadConversationMessages = async (convId: string) => {
    if (!convId) return;
    try {
      const res = await fetch(`/api/conversations/${convId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.conversation) {
          setConversations((prev) =>
            prev.map((c) => (c.id === convId ? data.conversation : c))
          );
        }
      }
    } catch (err) {
      console.error(`Failed to load messages for conversation ${convId}:`, err);
    }
  };

  const handleSelectConversation = (convId: string) => {
    handleStopGeneration();
    setActiveConvId(convId);
    loadConversationMessages(convId);

    // Retain category context when switching threads
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("conv", convId);
      if (urlCategorySlug) {
        params.set("category", urlCategorySlug);
      }
      window.history.replaceState(null, "", `/chat?${params.toString()}`);
    }
  };

  const handleSwitchCategory = (newSlug: string) => {
    const params = new URLSearchParams();
    params.set("category", newSlug);
    if (activeConvId) params.set("conv", activeConvId);
    if (selectedDoc) params.set("doc", selectedDoc.id);
    router.push(`/chat?${params.toString()}`);
  };

  // Active conversation object
  const activeConversation = React.useMemo(() => {
    return conversations.find((c) => c.id === activeConvId) || conversations[0];
  }, [conversations, activeConvId]);

  // Selected document
  const selectedDoc = React.useMemo(() => {
    if (!activeConversation) return availableDocs[0];
    return (
      availableDocs.find((d) => d.id === activeConversation.documentId) ||
      availableDocs[0]
    );
  }, [activeConversation, availableDocs]);

  // Scroll to bottom when messages update
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages, isTyping, isStreaming]);

  // Stop active streaming generation
  const handleStopGeneration = React.useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsTyping(false);
    setIsStreaming(false);
    setStreamingMsgId(null);
  }, []);

  // Create new persistent conversation in PostgreSQL
  const handleNewConversation = async () => {
    handleStopGeneration();
    const targetDoc = selectedDoc || availableDocs[0];
    if (!targetDoc) {
      toast({
        title: "No Document Available",
        description: "Please upload and process a PDF before starting a chat.",
        type: "info",
      });
      return;
    }

    try {
      const title = `${targetDoc.name.replace(/\.pdf$/i, "")} (${conversations.length + 1})`;
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: targetDoc.id,
          title,
        }),
      });

      if (!res.ok) throw new Error("Failed to create conversation.");
      const data = await res.json();
      if (data.success && data.conversation) {
        setConversations((prev) => [data.conversation, ...prev]);
        setActiveConvId(data.conversation.id);

        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          params.set("conv", data.conversation.id);
          params.set("doc", targetDoc.id);
          if (urlCategorySlug) params.set("category", urlCategorySlug);
          window.history.replaceState(null, "", `/chat?${params.toString()}`);
        }

        toast({
          title: "New Conversation Ready",
          description: `Targeting "${targetDoc.name}". Ask your first question!`,
          type: "info",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to create conversation.",
        type: "error",
      });
    }
  };

  // Switch conversation target document and persist link to PostgreSQL
  const handleSwitchDoc = async (docId: string) => {
    handleStopGeneration();
    const targetDoc = availableDocs.find((d) => d.id === docId);
    if (!targetDoc || !activeConversation) return;

    try {
      await fetch(`/api/conversations/${activeConvId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: targetDoc.id }),
      });
    } catch (err) {
      console.warn("Failed to persist document association:", err);
    }

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConvId
          ? {
              ...c,
              documentId: targetDoc.id,
              documentName: targetDoc.name,
            }
          : c
      )
    );

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("doc", targetDoc.id);
      if (activeConvId) params.set("conv", activeConvId);
      if (urlCategorySlug) params.set("category", urlCategorySlug);
      window.history.replaceState(null, "", `/chat?${params.toString()}`);
    }

    toast({
      title: "Document Context Switched",
      description: `Active context is now: ${targetDoc.name}`,
      type: "info",
    });
  };

  // In-chat upload callbacks
  const handleDocumentUploaded = (newDoc: DocumentItem) => {
    setAvailableDocs((prev) => {
      const exists = prev.some((d) => d.id === newDoc.id);
      if (exists) return prev.map((d) => (d.id === newDoc.id ? newDoc : d));
      return [newDoc, ...prev];
    });

    // Auto-create initial thread if none active
    if (!activeConvId) {
      fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: newDoc.id,
          title: newDoc.name.replace(/\.pdf$/i, ""),
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.conversation) {
            setConversations((prev) => [data.conversation, ...prev]);
            setActiveConvId(data.conversation.id);
          }
        })
        .catch(console.error);
    }
  };

  const handleDocumentsUploaded = (newDocs: DocumentItem[]) => {
    const readyOnes = newDocs.filter((d) => d.status === "ready");
    if (readyOnes.length > 0) {
      handleDocumentUploaded(readyOnes[0]);
    }
  };

  // Start inline rename
  const handleStartRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingConvId(conv.id);
    setRenameTitleInput(conv.title);
  };

  // Save renamed title to PostgreSQL
  const handleSaveRename = async (convId: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTitle = renameTitleInput.trim();
    if (!cleanTitle) {
      setRenamingConvId(null);
      return;
    }

    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleanTitle }),
      });

      if (!res.ok) throw new Error("Failed to rename conversation.");
      const data = await res.json();
      if (data.success && data.conversation) {
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, title: data.conversation.title } : c))
        );
        toast({
          title: "Conversation Renamed",
          description: `Updated title to "${data.conversation.title}"`,
          type: "success",
        });
      }
    } catch (err: any) {
      toast({
        title: "Rename Failed",
        description: err.message || "Could not update title.",
        type: "error",
      });
    } finally {
      setRenamingConvId(null);
    }
  };

  // Delete conversation and messages from PostgreSQL
  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation and its messages?")) {
      return;
    }
    handleStopGeneration();

    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete conversation.");

      const remaining = conversations.filter((c) => c.id !== convId);
      setConversations(remaining);

      if (activeConvId === convId) {
        if (remaining.length > 0) {
          setActiveConvId(remaining[0].id);
          loadConversationMessages(remaining[0].id);
        } else {
          setActiveConvId("");
        }
      }

      toast({
        title: "Conversation Deleted",
        description: "Conversation and message history removed.",
        type: "info",
      });
    } catch (err: any) {
      toast({
        title: "Delete Failed",
        description: err.message || "Could not delete conversation.",
        type: "error",
      });
    }
  };

  // Submit message to Google Gemini RAG backend with SSE token streaming
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isTyping || isStreaming || !activeConversation) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: activeConversation.id,
      role: "user",
      content: query,
      timestamp: new Date().toISOString(),
    };

    const assistantMsgId = `msg-resp-${Date.now()}`;
    const assistantPlaceholder: Message = {
      id: assistantMsgId,
      conversationId: activeConversation.id,
      role: "assistant",
      isDemo: false,
      content: "",
      timestamp: new Date().toISOString(),
      citations: [],
    };

    const updatedMessages = [...activeConversation.messages, userMessage, assistantPlaceholder];
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              messages: updatedMessages,
              messageCount: updatedMessages.length,
              lastMessageSnippet: query,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );

    setInputMessage("");
    setIsTyping(true);
    setIsStreaming(true);
    setStreamingMsgId(assistantMsgId);

    const history = activeConversation.messages
      .filter((m) => (m.role === "user" || m.role === "assistant") && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    let accumulatedText = "";
    let citations: Citation[] = [];

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: query,
          documentId: selectedDoc?.id,
          conversationId: activeConversation.id,
          history,
          stream: true,
        }),
      });

      if (!response.ok) {
        let errDetail = "Failed to generate answer from Google Gemini.";
        try {
          const errData = await response.json();
          if (errData?.error) errDetail = errData.error;
        } catch (_) {}
        throw new Error(errDetail);
      }

      if (!response.body) {
        throw new Error("No readable stream response from Gemini RAG server.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data: ")) {
            const jsonStr = trimmed.slice(6);
            if (jsonStr === "[DONE]") continue;

            try {
              const parsed = JSON.parse(jsonStr);

              if (parsed.text) {
                accumulatedText += parsed.text;
                setConversations((prev) =>
                  prev.map((c) =>
                    c.id === activeConversation.id
                      ? {
                          ...c,
                          messages: c.messages.map((m) =>
                            m.id === assistantMsgId
                              ? {
                                  ...m,
                                  content: accumulatedText,
                                }
                              : m
                          ),
                        }
                      : c
                  )
                );
              }

              if (parsed.citations && Array.isArray(parsed.citations)) {
                citations = parsed.citations;
                setConversations((prev) =>
                  prev.map((c) =>
                    c.id === activeConversation.id
                      ? {
                          ...c,
                          messages: c.messages.map((m) =>
                            m.id === assistantMsgId
                              ? {
                                  ...m,
                                  citations,
                                }
                              : m
                          ),
                        }
                      : c
                  )
                );
              }

              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch (pErr: any) {
              if (pErr?.message?.includes("Unexpected")) {
                console.warn("SSE chunk parse warning:", pErr);
              } else {
                throw pErr;
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversation.id
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: accumulatedText
                            ? `${accumulatedText}\n\n*(Generation stopped by user)*`
                            : "*(Generation cancelled)*",
                        }
                      : m
                  ),
                }
              : c
          )
        );
        return;
      }

      const errMsg = err?.message || "Failed to generate answer. Please try again.";
      toast({
        title: "Chat Error",
        description: errMsg,
        type: "error",
      });

      const fallbackText = accumulatedText
        ? `${accumulatedText}\n\n⚠️ **Stream interrupted:** ${errMsg}`
        : `⚠️ **Unable to complete response:** ${errMsg}\n\nPlease verify that your document is processed and that your Gemini API key has quota available.`;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: fallbackText,
                      }
                    : m
                ),
              }
            : c
        )
      );
    } finally {
      setIsTyping(false);
      setIsStreaming(false);
      setStreamingMsgId(null);
      abortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isTyping && !isStreaming && inputMessage.trim()) {
        handleSendMessage();
      }
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    toast({
      title: "Copied to clipboard",
      type: "success",
    });
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Filtered conversation list for sidebar
  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchConvQuery.toLowerCase())
  );

  return (
    <AppShell
      title={`${currentCategory.name} — Chat Workspace`}
      description={`Evidence-grounded assistance for ${currentCategory.tagline.toLowerCase()} with verified page citations.`}
      noScroll
    >
      {/* Citation Preview Modal */}
      <CitationModal
        citation={activeCitation}
        open={!!activeCitation}
        onOpenChange={(open) => !open && setActiveCitation(null)}
      />

      {/* In-Chat Upload Modal */}
      <UploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onDocumentUploaded={handleDocumentUploaded}
        onDocumentsUploaded={handleDocumentsUploaded}
      />

      {/* Mobile Thread Drawer (Screen < md) */}
      {mobileThreadsOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileThreadsOpen(false)}
          />

          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col z-10 shadow-2xl border-r border-slate-200 dark:border-slate-800">
            <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm text-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <span>Conversations</span>
              </span>
              <button
                onClick={() => setMobileThreadsOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2">
              <Button
                onClick={() => {
                  setMobileThreadsOpen(false);
                  handleNewConversation();
                }}
                disabled={availableDocs.length === 0}
                className="w-full gap-2 text-xs font-semibold h-9 shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>New Conversation</span>
              </Button>

              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search threads..."
                  value={searchConvQuery}
                  onChange={(e) => setSearchConvQuery(e.target.value)}
                  className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  {isLoadingConversations ? "Loading..." : "No threads found."}
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isActive = conv.id === activeConvId;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        handleSelectConversation(conv.id);
                        setMobileThreadsOpen(false);
                      }}
                      className={`w-full text-left p-3 rounded-lg text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold truncate max-w-[170px]">
                          {conv.title}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                          {conv.messageCount ?? conv.messages.length} msgs
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground truncate">
                        <FileText className="h-3 w-3 shrink-0" />
                        <span className="truncate">{conv.documentName}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex h-full w-full overflow-hidden bg-slate-50/50 dark:bg-slate-950">
        {/* Left: Desktop & Tablet Chat Threads Sidebar */}
        <div className="hidden md:flex w-72 lg:w-80 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shrink-0">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <Button
              onClick={handleNewConversation}
              disabled={availableDocs.length === 0}
              className="w-full gap-2 text-xs font-semibold h-9 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>New Conversation</span>
            </Button>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Search threads..."
                value={searchConvQuery}
                onChange={(e) => setSearchConvQuery(e.target.value)}
                className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {searchConvQuery && (
                <button
                  type="button"
                  onClick={() => setSearchConvQuery("")}
                  className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredConversations.length === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">
                {isLoadingConversations ? "Loading conversations..." : "No conversations found."}
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConvId;

                if (renamingConvId === conv.id) {
                  return (
                    <form
                      key={conv.id}
                      onSubmit={(e) => handleSaveRename(conv.id, e)}
                      className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 space-y-2 border border-primary/30"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={renameTitleInput}
                        onChange={(e) => setRenameTitleInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setRenamingConvId(null);
                        }}
                        className="w-full text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRenamingConvId(null)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-muted-foreground text-xs flex items-center gap-1"
                        >
                          <X className="h-3 w-3" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          className="px-2 py-1 rounded bg-primary text-white hover:bg-primary/90 text-xs flex items-center gap-1"
                        >
                          <Check className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`w-full text-left p-3 rounded-xl text-xs transition-colors group relative cursor-pointer ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold truncate max-w-[150px] sm:max-w-[170px]" title={conv.title}>
                        {conv.title}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                          {conv.messageCount ?? conv.messages.length} msgs
                        </Badge>
                        <button
                          type="button"
                          onClick={(e) => handleStartRename(conv, e)}
                          className="opacity-0 group-hover:opacity-100 hover:text-primary p-0.5 rounded transition-opacity"
                          title="Rename thread"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConversation(conv.id, e)}
                          className="opacity-0 group-hover:opacity-100 hover:text-red-600 p-0.5 rounded transition-opacity"
                          title="Delete thread"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground truncate">
                      <FileText className="h-3 w-3 shrink-0" />
                      <span className="truncate">{conv.documentName}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Main Chat Area */}
        <div className="flex flex-1 flex-col h-full overflow-hidden">
          {/* Category-Aware Header Bar */}
          <div className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 px-4 py-2.5 shrink-0 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Left: Back Link & Category Identity */}
              <div className="flex items-center gap-2.5 min-w-0">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                  title="Back to Dashboard"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>

                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block shrink-0" />

                {/* Mobile Threads Toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileThreadsOpen(true)}
                  className="md:hidden h-7 text-xs gap-1.5 px-2 border-slate-200 dark:border-slate-700"
                  title="View conversations"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-primary" />
                  <span>Threads ({conversations.length})</span>
                </Button>

                <div className="flex items-center gap-2 min-w-0">
                  {(() => {
                    const CatIcon = currentCategory.icon;
                    return (
                      <div
                        className={`p-1.5 rounded-lg border ${currentCategory.accent.bg} ${currentCategory.accent.text} ${currentCategory.accent.border} shrink-0`}
                      >
                        <CatIcon className="h-4 w-4" />
                      </div>
                    );
                  })()}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs sm:text-sm font-bold text-foreground truncate">
                        {currentCategory.name}
                      </h2>
                      <Badge
                        variant={currentCategory.badgeVariant}
                        className="text-[9px] px-1.5 py-0 h-4 font-semibold hidden md:inline-flex shrink-0"
                      >
                        {currentCategory.statusText}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate hidden sm:block">
                      {currentCategory.tagline}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: In-Chat Category Switcher */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-muted-foreground font-medium hidden lg:inline">
                  Specialty:
                </span>
                <select
                  value={currentCategory.slug}
                  onChange={(e) => handleSwitchCategory(e.target.value)}
                  className="h-7 rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800 px-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer max-w-[190px] sm:max-w-[220px]"
                  aria-label="Switch professional assistant category"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Document Context Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60 text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="text-muted-foreground font-medium text-[11px] shrink-0">
                  Active Document:
                </span>
                {selectedDoc ? (
                  <div className="flex items-center gap-1.5 font-semibold text-foreground truncate bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-[11px]">
                    <FileText className="h-3 w-3 text-red-500 shrink-0" />
                    <span className="truncate max-w-[200px] sm:max-w-xs md:max-w-md">
                      {selectedDoc.name}
                    </span>
                    {selectedDoc.pageCount && (
                      <span className="text-muted-foreground font-normal text-[10px]">
                        ({selectedDoc.pageCount} pgs)
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground italic text-[11px]">
                    {isLoadingDocs ? "Loading documents..." : "No processed documents available"}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {availableDocs.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground hidden sm:inline font-medium">Switch Doc:</span>
                    <select
                      value={selectedDoc?.id}
                      onChange={(e) => handleSwitchDoc(e.target.value)}
                      className="h-6 rounded-md border border-slate-200 bg-white px-1.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer max-w-[150px] sm:max-w-[190px]"
                      aria-label="Switch source document"
                    >
                      {availableDocs.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Quick In-Chat Upload Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadDialogOpen(true)}
                  className="h-6 px-2 text-[11px] gap-1 border-primary/30 text-primary hover:bg-primary/5"
                  title="Upload a new PDF to chat with"
                >
                  <Plus className="h-3 w-3" />
                  <span>Upload PDF</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Messages Stream Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {isLoadingDocs ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mb-3 text-primary" />
                <p className="text-sm">Loading your documents and chat workspace...</p>
              </div>
            ) : availableDocs.length === 0 ? (
              <div className="max-w-md mx-auto my-auto text-center py-12 space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-foreground">No Processed Documents Found</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Upload a PDF document to begin asking evidence-grounded questions with traceable page citations.
                </p>
                <Button
                  size="sm"
                  onClick={() => setUploadDialogOpen(true)}
                  className="gap-2 text-xs font-semibold"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload Your First PDF</span>
                </Button>
              </div>
            ) : activeConversation && activeConversation.messages.length === 0 ? (
              <div className="max-w-2xl mx-auto py-6 sm:py-8 text-center space-y-6 animate-in fade-in">
                {/* Category Themed Icon */}
                {(() => {
                  const CatIcon = currentCategory.icon;
                  return (
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl mx-auto shadow-sm border ${currentCategory.accent.bg} ${currentCategory.accent.text} ${currentCategory.accent.border}`}
                    >
                      <CatIcon className="h-7 w-7" />
                    </div>
                  );
                })()}

                {/* Identity & Context */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2">
                    <h3 className="text-lg sm:text-xl font-bold text-foreground">
                      {currentCategory.name}
                    </h3>
                    <Badge variant={currentCategory.badgeVariant} className="text-[10px] px-2 py-0.5">
                      {currentCategory.statusText}
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                    {currentCategory.fullDescription}
                  </p>
                  {selectedDoc && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-muted-foreground font-medium mt-1">
                      <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>Ready to query: <strong className="text-foreground">{selectedDoc.name}</strong></span>
                    </div>
                  )}
                </div>

                {/* Domain Specific Advisory (Legal, Healthcare, HR, Finance, etc.) */}
                {currentCategory.disclaimer && (
                  <div className="max-w-xl mx-auto rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-left text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-3 shadow-sm">
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="font-semibold block text-[11px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        Professional Domain Advisory
                      </span>
                      <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/90">
                        {currentCategory.disclaimer}
                      </p>
                    </div>
                  </div>
                )}

                {/* 4 Category-Specific Example Prompts */}
                <div className="space-y-2.5 text-left pt-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center flex items-center justify-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span>Specialized Prompt Templates</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto">
                    {currentCategory.examplePrompts.map((promptText, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setInputMessage(promptText);
                          textareaRef.current?.focus();
                        }}
                        className="rounded-xl border border-slate-200/90 bg-white p-3.5 text-left text-xs font-medium text-slate-700 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 flex flex-col justify-between gap-2 shadow-sm group"
                      >
                        <span className="line-clamp-2 leading-relaxed">
                          &ldquo;{promptText}&rdquo;
                        </span>
                        <span className="text-[10px] text-muted-foreground group-hover:text-primary flex items-center gap-1 font-semibold pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span>Use prompt</span>
                          <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Message List */
              activeConversation?.messages.map((msg) => {
                const hasCitations = Boolean(msg.citations && msg.citations.length > 0);
                const uniqueDocs = hasCitations
                  ? Array.from(new Set(msg.citations!.map((c) => c.documentName || selectedDoc?.name || "Source Document")))
                  : [];
                const citationsByDoc = hasCitations
                  ? Array.from(
                      msg.citations!.reduce((map, cit) => {
                        const docName = cit.documentName || selectedDoc?.name || "Source Document";
                        if (!map.has(docName)) map.set(docName, []);
                        map.get(docName)!.push(cit);
                        return map;
                      }, new Map<string, Citation[]>()).entries()
                    )
                  : [];

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-3xl ${
                      msg.role === "user" ? "ml-auto justify-end" : "mr-auto justify-start"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-xl shrink-0 mt-0.5 border ${currentCategory.accent.bg} ${currentCategory.accent.text} ${currentCategory.accent.border} shadow-sm`}
                      >
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={`rounded-2xl p-4 sm:p-5 text-xs sm:text-sm shadow-sm transition-all ${
                        msg.role === "user"
                          ? "bg-primary text-white rounded-tr-sm max-w-lg leading-relaxed whitespace-pre-wrap break-words"
                          : "bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-200 rounded-tl-sm border border-slate-200/80 dark:border-slate-800 w-full"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-primary text-xs">
                              {currentCategory.name}
                            </span>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold">
                              Gemini 3.5 Flash
                            </Badge>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {streamingMsgId === msg.id && isStreaming ? (
                              <Badge variant="outline" className="text-[10px] px-2 py-0.5 gap-1 border-primary/30 text-primary animate-pulse">
                                <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                <span>Generating response...</span>
                              </Badge>
                            ) : hasCitations ? (
                              <Badge
                                variant="outline"
                                className="text-[10px] px-2 py-0.5 gap-1 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800 font-semibold"
                                title={`Grounded in verified passages from ${uniqueDocs.join(", ")}`}
                              >
                                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                <span>Grounded in {uniqueDocs.length} source{uniqueDocs.length > 1 ? "s" : ""}</span>
                              </Badge>
                            ) : msg.content ? (
                              <Badge
                                variant="outline"
                                className="text-[10px] px-2 py-0.5 gap-1 bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60 font-medium"
                              >
                                <AlertCircle className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                <span>General knowledge — ungrounded</span>
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      )}

                      {msg.role === "assistant" && !msg.content ? (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                          <span>Searching document chunks and formulating grounded answer...</span>
                        </div>
                      ) : msg.role === "assistant" ? (
                        /* Rich Markdown Rendering for Assistant */
                        <MessageContent
                          content={msg.content}
                          isStreaming={streamingMsgId === msg.id && isStreaming}
                          citations={msg.citations}
                          onCitationClick={(cit) => setActiveCitation(cit)}
                        />
                      ) : (
                        /* User Message Content */
                        <span>{msg.content}</span>
                      )}

                      {/* General Knowledge Transparency Notice */}
                      {msg.role === "assistant" && !hasCitations && msg.content && !(streamingMsgId === msg.id && isStreaming) && !msg.content.includes("⚠️") && (
                        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-amber-800/90 dark:text-amber-300/90 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 p-2.5 rounded-xl">
                          <Info className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>Answered from general knowledge — not grounded in an uploaded document.</span>
                        </div>
                      )}

                      {/* Interactive Citations Grouped by Document */}
                      {hasCitations && (
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                            <span className="flex items-center gap-1.5 text-foreground/80">
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Verified Ground Truth Evidence ({msg.citations!.length} excerpt{msg.citations!.length > 1 ? "s" : ""})</span>
                            </span>
                            <span className="text-[10px] font-normal text-muted-foreground hidden sm:inline">
                              Click citation to view source excerpt
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {citationsByDoc.map(([docName, docCitations], groupIdx) => (
                              <div
                                key={groupIdx}
                                className="flex flex-wrap items-center gap-1.5 text-xs bg-slate-50/80 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-200/60 dark:border-slate-800/60"
                              >
                                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-xs shrink-0">
                                  <FileText className="h-3 w-3 text-red-500 shrink-0" />
                                  <span className="truncate font-semibold">{docName}:</span>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {docCitations.map((cit, cIdx) => (
                                    <button
                                      key={cit.id || cIdx}
                                      type="button"
                                      onClick={() => setActiveCitation(cit)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/10 hover:border-primary/40 transition-all shadow-sm group cursor-pointer"
                                      title={`Inspect verified excerpt from Page ${cit.pageNumber}`}
                                    >
                                      <span>Page {cit.pageNumber}</span>
                                      {cit.confidenceScore !== undefined && (
                                        <span className="text-[9px] font-normal text-muted-foreground bg-slate-100 dark:bg-slate-700 px-1 py-0.2 rounded font-mono">
                                          {Math.round(cit.confidenceScore * 100)}%
                                        </span>
                                      )}
                                      <ArrowRight className="h-2.5 w-2.5 text-primary/60 group-hover:translate-x-0.5 transition-transform" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Action Bar (Assistant Only) */}
                    {msg.role === "assistant" && msg.content && !(streamingMsgId === msg.id && isStreaming) && (
                      <div className="mt-3 flex items-center justify-between gap-1 text-[11px] text-muted-foreground border-t border-slate-100/80 pt-2 dark:border-slate-800/80">
                        {msg.content.includes("⚠️") ? (
                          <button
                            type="button"
                            onClick={() => {
                              const msgIdx = activeConversation.messages.findIndex((m) => m.id === msg.id);
                              const prevUserMsg = activeConversation.messages
                                .slice(0, msgIdx)
                                .reverse()
                                .find((m) => m.role === "user");
                              if (prevUserMsg) {
                                handleSendMessage(prevUserMsg.content);
                              }
                            }}
                            disabled={isTyping || isStreaming}
                            className="flex items-center gap-1.5 rounded px-2 py-0.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors font-medium cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Retry Question</span>
                          </button>
                        ) : (
                          <div />
                        )}
                        <button
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              <span className="text-emerald-600">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy Response</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shrink-0 mt-0.5 shadow-sm">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="border-t border-slate-200/80 bg-white p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900 shrink-0">
            <div className="relative rounded-2xl border border-slate-300 bg-slate-50/50 p-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all dark:border-slate-700 dark:bg-slate-800/40 shadow-sm">
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  selectedDoc
                    ? `Ask ${currentCategory.name} about ${selectedDoc.name}... (Enter to send, Shift+Enter for new line)`
                    : `Upload a PDF to ask ${currentCategory.name}...`
                }
                rows={2}
                disabled={!selectedDoc || isTyping || isStreaming}
                className="w-full resize-none bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none disabled:opacity-50 leading-relaxed"
              />

              <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 mt-1">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground truncate">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                    <Sparkles className="h-3 w-3" />
                    Google Gemini RAG
                  </span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline truncate">
                    Grounded in {selectedDoc?.name || "document"}
                  </span>
                  <span className="hidden md:inline">•</span>
                  <span className="hidden md:inline">
                    <kbd className="font-mono bg-slate-200 dark:bg-slate-700 px-1 py-0.2 rounded text-[10px]">Enter</kbd> to send
                  </span>
                </div>

                {isTyping || isStreaming ? (
                  <Button
                    type="button"
                    onClick={handleStopGeneration}
                    variant="destructive"
                    size="sm"
                    className="h-7 px-3 text-xs gap-1.5 shadow-sm bg-red-600 hover:bg-red-700 text-white font-semibold"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={!inputMessage.trim() || !selectedDoc}
                    size="sm"
                    className="h-7 px-3 text-xs gap-1.5 shadow-sm font-semibold"
                  >
                    <span>Send</span>
                    <Send className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
