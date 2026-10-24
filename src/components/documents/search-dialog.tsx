"use client";

import * as React from "react";
import {
  Search,
  Sparkles,
  Loader2,
  FileText,
  AlertCircle,
  Copy,
  Check,
  Layers,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SearchResultItem } from "@/types";
import { useToast } from "@/components/shared/toast";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { toast } = useToast();
  const [query, setQuery] = React.useState("");
  const [topK, setTopK] = React.useState<number>(5);
  const [isSearching, setIsSearching] = React.useState(false);
  const [results, setResults] = React.useState<SearchResultItem[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
      const res = await fetch("/api/documents/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          topK,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Search request failed.");
      }

      setResults(data.results || []);
    } catch (err: any) {
      setError(err.message || "Failed to retrieve matching documents.");
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({
      title: "Copied to Clipboard",
      description: "Passage copied successfully.",
      type: "success",
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-primary" />
            <DialogTitle className="text-base font-bold text-foreground">
              Semantic Library Retrieval
            </DialogTitle>
            <Badge variant="secondary" className="text-xs">
              pgvector HNSW
            </Badge>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Search by meaning and conceptual similarity across all your indexed PDF documents.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col pt-3 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Ask or search by concept across all documents..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 h-9 text-xs"
                disabled={isSearching}
                autoFocus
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
                disabled={!query.trim() || isSearching}
                className="h-9 px-3 gap-1.5 text-xs"
              >
                {isSearching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>Search</span>
              </Button>
            </div>
          </form>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto pr-1">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-7 w-7 animate-spin text-primary mb-2" />
                <p className="text-xs text-muted-foreground">
                  Generating embedding and executing pgvector cosine search...
                </p>
              </div>
            ) : results === null ? (
              <div className="text-center py-16 text-muted-foreground text-xs space-y-1">
                <Sparkles className="h-8 w-8 mx-auto text-primary/40 mb-2" />
                <p className="font-medium text-foreground">Global Semantic Search</p>
                <p className="text-muted-foreground text-[11px] max-w-sm mx-auto">
                  Type a concept or query above to retrieve the most semantically relevant passages from all your uploaded documents.
                </p>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-xs">
                No matching passages found across your library. Make sure your documents have completed processing.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                  <span>Found {results.length} relevant passage(s)</span>
                  <span>Ranked by Cosine Similarity</span>
                </div>

                {results.map((result, idx) => (
                  <div
                    key={result.chunkId}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60 space-y-2 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2 dark:border-slate-800">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="default"
                          className="text-[10px] px-2 py-0 font-semibold bg-primary/90"
                        >
                          # {idx + 1} • {(result.similarity * 100).toFixed(1)}% Match
                        </Badge>
                        <span className="font-semibold text-foreground flex items-center gap-1">
                          <FileText className="h-3 w-3 text-primary" />
                          {result.documentName}
                        </span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {result.startPage === result.endPage
                            ? `Page ${result.startPage}`
                            : `Pages ${result.startPage}–${result.endPage}`}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
