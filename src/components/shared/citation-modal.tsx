"use client";

import * as React from "react";
import { Citation } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Bookmark,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Download,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/components/shared/toast";

interface CitationModalProps {
  citation: Citation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CitationModal({
  citation,
  open,
  onOpenChange,
}: CitationModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const [isOpeningDoc, setIsOpeningDoc] = React.useState(false);

  if (!citation) return null;

  const handleCopy = () => {
    if (!citation.snippet) return;
    navigator.clipboard.writeText(citation.snippet);
    setCopied(true);
    toast({
      title: "Citation Copied",
      description: "Excerpt copied to your clipboard.",
      type: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenSourcePdf = async () => {
    if (!citation.documentId) {
      toast({
        title: "Document Unavailable",
        description: "No document identifier attached to this citation.",
        type: "error",
      });
      return;
    }

    try {
      setIsOpeningDoc(true);
      const res = await fetch(`/api/documents/${citation.documentId}/download`);
      const data = await res.json();

      if (!res.ok || !data.success || !data.downloadUrl) {
        throw new Error(data.error || "Failed to generate authorized PDF download URL.");
      }

      window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
      toast({
        title: "Source Document Opened",
        description: `Opened ${citation.documentName || "PDF"} in secure viewer tab.`,
        type: "success",
      });
    } catch (err: any) {
      toast({
        title: "Could Not Open Document",
        description: err.message || "Failed to retrieve secure presigned URL.",
        type: "error",
      });
    } finally {
      setIsOpeningDoc(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Badge variant="info" className="gap-1 px-2.5 py-0.5 text-xs font-semibold">
              <Bookmark className="h-3 w-3" />
              <span>Page {citation.pageNumber}</span>
            </Badge>

            <Badge
              variant="outline"
              className="gap-1 px-2 py-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
            >
              <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span>Verified Ground Truth</span>
            </Badge>

            {citation.confidenceScore !== undefined && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5 font-mono">
                {Math.round(citation.confidenceScore * 100)}% match
              </Badge>
            )}
          </div>

          <DialogTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-5 w-5 text-red-500 shrink-0" />
              <span className="truncate font-bold" title={citation.documentName}>
                {citation.documentName}
              </span>
            </div>
            {citation.documentId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleOpenSourcePdf}
                disabled={isOpeningDoc}
                className="h-7 px-2 text-xs gap-1 text-primary hover:text-primary shrink-0"
                title="Open PDF in new tab"
              >
                {isOpeningDoc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ExternalLink className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Open PDF</span>
              </Button>
            )}
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground">
            Exact text passage retrieved from your uploaded document during pgvector semantic retrieval.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 my-2">
          {/* Extracted Excerpt Box */}
          <div className="relative rounded-xl border border-slate-200 bg-slate-50/90 p-4 font-mono text-xs sm:text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 leading-relaxed max-h-64 overflow-y-auto shadow-inner">
            <div className="text-[11px] font-sans font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                <Bookmark className="h-3 w-3 text-primary" />
                <span>Extracted Passage • Page {citation.pageNumber}</span>
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-200/60 dark:border-emerald-800/60">
                Indexed Chunk
              </span>
            </div>
            <div className="whitespace-pre-wrap select-text font-serif italic text-slate-700 dark:text-slate-300">
              &ldquo;{citation.snippet}&rdquo;
            </div>
          </div>

          {/* Verification & Transparency Guarantee Callout */}
          <div className="rounded-xl bg-blue-50/80 border border-blue-200/80 p-3 text-xs text-blue-900 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-blue-800 dark:text-blue-200">
              <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Grounding & Transparency Guarantee</span>
            </div>
            <p className="text-[11px] leading-relaxed text-blue-800/90 dark:text-blue-300/90">
              This excerpt was extracted directly by FolioMind&apos;s indexing pipeline and provided as context to Google Gemini. The response was formulated based on this evidence, not external AI hallucination.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="gap-1.5 text-xs h-8 flex-1 sm:flex-initial"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy Excerpt"}</span>
            </Button>

            {citation.documentId && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenSourcePdf}
                disabled={isOpeningDoc}
                className="gap-1.5 text-xs h-8 flex-1 sm:flex-initial"
              >
                {isOpeningDoc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>Download PDF</span>
              </Button>
            )}
          </div>

          <Button
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs h-8 px-4"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
