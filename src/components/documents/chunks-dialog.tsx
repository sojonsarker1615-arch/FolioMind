"use client";

import * as React from "react";
import {
  FileText,
  Layers,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Hash,
  BookOpen,
  Search,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ChunkItem, PageItem, DocumentItem, SearchResultItem } from "@/types";
import { useToast } from "@/components/shared/toast";

interface ChunksDialogProps {
  document: DocumentItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChunksDialog({
  document,
  open,
  onOpenChange,
}: ChunksDialogProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState<"chunks" | "pages" | "search">("chunks");
  const [chunks, setChunks] = React.useState<ChunkItem[]>([]);
  const [pages, setPages] = React.useState<PageItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // Semantic retrieval states
  const [searchQuery, setSearchQuery] = React.useState("");
  const [topK, setTopK] = React.useState<number>(5);
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchResults, setSearchResults] = React.useState<SearchResultItem[] | null>(null);
  const [searchError, setSearchError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open || !document) return;

    let isMounted = true;
    setIsLoading(true);
    setSearchResults(null);
    setSearchError(null);
    setSearchQuery("");

    async function loadData() {
      try {
        const [chunksRes, pagesRes] = await Promise.all([
          fetch(`/api/documents/${document!.id}/chunks`),
          fetch(`/api/documents/${document!.id}/pages`),
        ]);

        if (chunksRes.ok && pagesRes.ok && isMounted) {
          const chunksData = await chunksRes.json();
          const pagesData = await pagesRes.json();
          setChunks(chunksData.chunks || []);
          setPages(pagesData.pages || []);
        }
      } catch (err) {
        console.error("Failed to load chunks or pages:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [open, document]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({
      title: "Copied to Clipboard",
      description: "Content successfully copied.",
      type: "success",
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSemanticSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim() || !document) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      const res = await fetch("/api/documents/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery.trim(),
          documentId: document.id,
          topK,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Semantic search request failed.");
      }

      setSearchResults(data.results || []);
    } catch (err: any) {
      setSearchError(err.message || "Failed to retrieve relevant chunks.");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  if (!document) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <DialogTitle className="truncate text-base font-bold text-foreground">
              {document.name}
            </DialogTitle>
            <Badge variant="outline" className="text-xs shrink-0">
              {chunks.length} Chunks
            </Badge>
            {document.embeddedChunks ? (
              <Badge variant="secondary" className="text-xs shrink-0 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                Vector Indexed
              </Badge>
            ) : null}
          </div>
          <DialogDescription className="text-xs text-muted-foreground flex items-center gap-3">
            <span>{document.pageCount} pages parsed</span>
            <span>•</span>
            <span>Deterministic text chunks with pgvector cosine retrieval</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col pt-3">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "chunks" | "pages" | "search")}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <TabsList className="grid grid-cols-3 mb-3">
              <TabsTrigger value="chunks" className="gap-1.5 text-xs">
                <Layers className="h-3.5 w-3.5" />
                <span>Text Chunks ({chunks.length})</span>
              </TabsTrigger>
              <TabsTrigger value="pages" className="gap-1.5 text-xs">
                <BookOpen className="h-3.5 w-3.5" />
                <span>Pages ({pages.length})</span>
              </TabsTrigger>
              <TabsTrigger value="search" className="gap-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Semantic Retrieval</span>
              </TabsTrigger>
            </TabsList>

            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16">
                <Loader2 className="h-7 w-7 animate-spin text-primary mb-2" />
                <p className="text-xs text-muted-foreground">Loading extracted text content...</p>
              </div>
            ) : activeTab === "search" ? (
              /* --- Phase 6: Semantic Retrieval Verification Tab --- */
              <div className="flex-1 overflow-y-auto flex flex-col space-y-4 pr-1">
                <form onSubmit={handleSemanticSearch} className="flex gap-2 items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Ask or search by concept (e.g. revenue growth, termination policy)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-9 text-xs"
                      disabled={isSearching}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-muted-foreground">Top:</span>
                    <select
                      value={topK}
                      onChange={(e) => setTopK(Number(e.target.value))}
                      className="h-9 rounded-md border border-input bg-background px-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      disabled={isSearching}
                    >
                      <option value={3}>3</option>
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                    </select>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!searchQuery.trim() || isSearching}
                      className="h-9 px-3 gap-1.5 text-xs"
                    >
                      {isSearching ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>Retrieve</span>
                    </Button>
                  </div>
                </form>

                {searchError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{searchError}</span>
                  </div>
                )}

                {isSearching ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">
                      Computing 1536-dim query embedding & calculating cosine distances...
                    </p>
                  </div>
                ) : searchResults === null ? (
                  <div className="text-center py-12 text-muted-foreground text-xs space-y-1">
                    <Sparkles className="h-8 w-8 mx-auto text-primary/40 mb-2" />
                    <p className="font-medium text-foreground">Test Semantic Similarity Retrieval</p>
                    <p className="text-muted-foreground text-[11px] max-w-sm mx-auto">
                      Enter a natural language phrase above to test cosine similarity search across this document&apos;s indexed pgvector embeddings.
                    </p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-xs">
                    No matching passages found above the similarity threshold. Try broadening your query terms.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                      <span>Top {searchResults.length} most relevant chunk(s)</span>
                      <span>Ranked by Cosine Similarity</span>
                    </div>

                    {searchResults.map((result, idx) => (
                      <div
                        key={result.chunkId}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60 space-y-2 hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="default"
                              className="text-[10px] px-2 py-0 font-semibold bg-primary/90"
                            >
                              # {idx + 1} • {(result.similarity * 100).toFixed(1)}% Match
                            </Badge>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {result.startPage === result.endPage
                                ? `Page ${result.startPage}`
                                : `Pages ${result.startPage}–${result.endPage}`}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">
                              Chunk #{result.chunkIndex + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              score: {result.similarity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopy(result.chunkId, result.content)}
                              className="h-6 w-6 text-slate-400 hover:text-foreground"
                              title="Copy retrieved passage"
                            >
                              {copiedId === result.chunkId ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </div>

                        <p className="text-slate-800 dark:text-slate-200 text-xs leading-relaxed whitespace-pre-wrap font-sans">
                          {result.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeTab === "chunks" ? (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {chunks.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-xs">
                    No extracted chunks available for this document yet. Click &quot;Process PDF&quot; to extract text.
                  </div>
                ) : (
                  chunks.map((chunk) => (
                    <div
                      key={chunk.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-muted-foreground border-b border-slate-200/60 pb-2 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground flex items-center gap-1">
                            <Hash className="h-3 w-3 text-primary" />
                            Chunk #{chunk.chunkIndex + 1}
                          </span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            {chunk.startPage === chunk.endPage
                              ? `Page ${chunk.startPage}`
                              : `Pages ${chunk.startPage}–${chunk.endPage}`}
                          </Badge>
                          {chunk.isEmbedded && (
                            <Badge variant="outline" className="text-[9px] px-1 py-0 text-emerald-600 border-emerald-300 dark:border-emerald-800">
                              Indexed
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[11px]">
                            {chunk.charCount} chars • ~{chunk.tokenCount} tokens
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCopy(chunk.id, chunk.content)}
                            className="h-6 w-6 text-slate-400 hover:text-foreground"
                            title="Copy chunk text"
                          >
                            {copiedId === chunk.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                        {chunk.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {pages.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-xs">
                    No page records found. Click &quot;Process PDF&quot; to extract text.
                  </div>
                ) : (
                  pages.map((page) => (
                    <div
                      key={page.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-muted-foreground border-b border-slate-200/60 pb-2 dark:border-slate-800">
                        <span className="font-semibold text-foreground">
                          Page {page.pageNumber}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[11px]">
                            {page.wordCount} words • {page.charCount} chars
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCopy(page.id, page.text)}
                            className="h-6 w-6 text-slate-400 hover:text-foreground"
                            title="Copy page text"
                          >
                            {copiedId === page.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                        {page.text || "(No text content on this page)"}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
