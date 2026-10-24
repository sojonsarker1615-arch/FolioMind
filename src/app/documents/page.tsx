"use client";

import * as React from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Filter,
  LayoutGrid,
  List as ListIcon,
  UploadCloud,
  Trash2,
  MessageSquare,
  AlertCircle,
  FileCheck2,
  CheckCircle2,
  RefreshCw,
  Download,
  Loader2,
  Check,
  Cpu,
  Layers,
  Sparkles,
  BookOpen,
  HardDrive,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { UploadDialog } from "@/components/documents/upload-dialog";
import { ChunksDialog } from "@/components/documents/chunks-dialog";
import { SearchDialog } from "@/components/documents/search-dialog";
import { formatBytes, formatDate, formatRelativeTime } from "@/lib/utils";
import { DocumentItem, DocumentStatus } from "@/types";
import { useToast } from "@/components/shared/toast";

export default function DocumentsPage() {
  const { toast } = useToast();
  const [documents, setDocuments] = React.useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | DocumentStatus>("all");
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("list");
  const [selectedDocIds, setSelectedDocIds] = React.useState<string[]>([]);
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);
  const [actionInProgressId, setActionInProgressId] = React.useState<string | null>(null);

  // Chunks & text inspection dialog
  const [selectedDocForInspection, setSelectedDocForInspection] =
    React.useState<DocumentItem | null>(null);
  const [chunksDialogOpen, setChunksDialogOpen] = React.useState(false);

  // Library-wide semantic search dialog (Phase 6)
  const [searchDialogOpen, setSearchDialogOpen] = React.useState(false);

  // Load user's live documents from PostgreSQL & S3
  const fetchDocuments = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setFetchError(null);
      const res = await fetch("/api/documents");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.documents)) {
          setDocuments(data.documents);
        } else {
          setFetchError(data.error || "Failed to parse document response.");
        }
      } else {
        setFetchError(`Server returned HTTP ${res.status}.`);
      }
    } catch (err: any) {
      console.error("[DocumentsPage] Error fetching documents:", err);
      setFetchError(err?.message || "Network error loading documents.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Status counts for filter pills (strictly derived from real state)
  const statusCounts = React.useMemo(
    () => ({
      all: documents.length,
      ready: documents.filter((d) => d.status === "ready").length,
      processing: documents.filter((d) => d.status === "processing").length,
      pending: documents.filter((d) => d.status === "pending").length,
      failed: documents.filter((d) => d.status === "failed").length,
    }),
    [documents]
  );

  // Filtered documents
  const filteredDocs = React.useMemo(() => {
    return documents.filter((doc) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        (doc.summary && doc.summary.toLowerCase().includes(q));
      const matchesStatus =
        statusFilter === "all" ? true : doc.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [documents, searchQuery, statusFilter]);

  const handleDocumentUploaded = (newDoc: DocumentItem) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === newDoc.id);
      if (exists) {
        return prev.map((d) => (d.id === newDoc.id ? newDoc : d));
      }
      return [newDoc, ...prev];
    });
  };

  const handleDocumentsUploaded = (newDocs: DocumentItem[]) => {
    setDocuments((prev) => {
      const newIds = new Set(newDocs.map((d) => d.id));
      const existingRemaining = prev.filter((d) => !newIds.has(d.id));
      return [...newDocs, ...existingRemaining];
    });
  };

  const handleToggleSelect = (id: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedDocIds.length === filteredDocs.length) {
      setSelectedDocIds([]);
    } else {
      setSelectedDocIds(filteredDocs.map((d) => d.id));
    }
  };

  const handleDeleteSelected = async () => {
    const idsToDelete = [...selectedDocIds];
    const count = idsToDelete.length;
    if (count === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected document(s)? This will permanently remove them from cloud storage and the database.`
    );
    if (!confirmed) return;

    try {
      await Promise.all(
        idsToDelete.map((id) =>
          fetch(`/api/documents/${id}`, { method: "DELETE" })
        )
      );

      setDocuments((prev) => prev.filter((d) => !idsToDelete.includes(d.id)));
      setSelectedDocIds([]);
      toast({
        title: "Documents Removed",
        description: `Successfully deleted ${count} document(s) from storage and database.`,
        type: "info",
      });
    } catch (error) {
      toast({
        title: "Batch Delete Error",
        description: "Failed to delete one or more selected documents.",
        type: "error",
      });
    }
  };

  const handleDeleteSingle = async (id: string, name: string) => {
    const confirmed = window.confirm(
      `Delete "${name}" permanently from cloud storage and database?`
    );
    if (!confirmed) return;

    try {
      setActionInProgressId(id);
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete document.");
      }

      setDocuments((prev) => prev.filter((d) => d.id !== id));
      setSelectedDocIds((prev) => prev.filter((d) => d !== id));
      toast({
        title: "Document Deleted",
        description: `"${name}" removed from cloud storage and database.`,
        type: "info",
      });
    } catch (err: any) {
      toast({
        title: "Delete Failed",
        description: err.message || "Could not delete document.",
        type: "error",
      });
    } finally {
      setActionInProgressId(null);
    }
  };

  const handleDownload = async (id: string, name: string) => {
    try {
      setActionInProgressId(id);
      const res = await fetch(`/api/documents/${id}/download`);
      const data = await res.json();

      if (!res.ok || !data.success || !data.downloadUrl) {
        throw new Error(data.error || "Failed to generate secure download URL.");
      }

      window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
      toast({
        title: "Download Initiated",
        description: `Secure link generated for "${name}".`,
        type: "success",
      });
    } catch (err: any) {
      toast({
        title: "Download Failed",
        description: err.message || "Could not retrieve download link.",
        type: "error",
      });
    } finally {
      setActionInProgressId(null);
    }
  };

  // Phase 5: Trigger PDF Processing & Text Extraction
  const handleProcessDocument = async (id: string, name: string) => {
    try {
      setActionInProgressId(id);
      // Optimistic status update
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: "processing" as DocumentStatus } : d))
      );

      const res = await fetch(`/api/documents/${id}/process`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to extract and chunk document text.");
      }

      // Update state with newly processed document metadata
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? data.document : d))
      );

      toast({
        title: "Document Processed",
        description: `"${name}" parsed into ${data.result.totalPages} pages and ${data.result.extractedChunks} text chunks.`,
        type: "success",
      });
    } catch (err: any) {
      const errorMsg = err.message || "Document processing failed.";
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, status: "failed" as DocumentStatus, errorMessage: errorMsg } : d
        )
      );

      toast({
        title: "Processing Failed",
        description: errorMsg,
        type: "error",
      });
    } finally {
      setActionInProgressId(null);
    }
  };

  // Honest metrics derived from actual database records
  const readyCount = statusCounts.ready;
  const totalPages = documents.reduce((acc, d) => acc + (d.pageCount || 0), 0);
  const totalStorage = documents.reduce((acc, d) => acc + (d.size || 0), 0);
  const totalChunks = documents.reduce((acc, d) => acc + (d.extractedChunks || 0), 0);

  return (
    <AppShell
      title="Document Vault"
      description="Manage, inspect, and organize uploaded PDF documents with grounded vector provenance."
      onOpenUploadDialog={() => setUploadDialogOpen(true)}
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Upload Dialog */}
        <UploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          onDocumentUploaded={handleDocumentUploaded}
          onDocumentsUploaded={handleDocumentsUploaded}
        />

        {/* Chunks Inspection Dialog */}
        <ChunksDialog
          document={selectedDocForInspection}
          open={chunksDialogOpen}
          onOpenChange={setChunksDialogOpen}
        />

        {/* Global Library Semantic Search Dialog */}
        <SearchDialog
          open={searchDialogOpen}
          onOpenChange={setSearchDialogOpen}
        />

        {/* Real Summary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block truncate">
                Total Documents
              </span>
              <span className="text-lg sm:text-xl font-bold text-foreground">
                {documents.length}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block truncate">
                RAG Ready
              </span>
              <span className="text-lg sm:text-xl font-bold text-foreground">
                {readyCount}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block truncate">
                Parsed Pages
              </span>
              <span className="text-lg sm:text-xl font-bold text-foreground">
                {totalPages}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 shrink-0">
              <HardDrive className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block truncate">
                Vault Storage
              </span>
              <span className="text-lg sm:text-xl font-bold text-foreground font-mono">
                {formatBytes(totalStorage)}
              </span>
            </div>
          </div>
        </div>

        {/* Toolbar: Search, Filters, View Toggles, Upload */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between p-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search documents by title or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-8 h-9 text-xs sm:text-sm bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 focus-visible:ring-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground p-0.5 rounded"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Status Filter Segmented Buttons */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/70 p-1 dark:border-slate-800 dark:bg-slate-800/60 text-xs">
              {(["all", "ready", "processing", "pending", "failed"] as const).map((status) => {
                const count = statusCounts[status];
                const isActive = statusFilter === status;
                return (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-all flex items-center gap-1.5 ${
                      isActive
                        ? "bg-white text-primary shadow-sm font-semibold dark:bg-slate-900"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{status}</span>
                    <span
                      className={`text-[10px] px-1 rounded-full font-mono ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/70 p-1 dark:border-slate-800 dark:bg-slate-800/60">
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-foreground shadow-sm dark:bg-slate-900"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-label="List view"
                title="Table view"
              >
                <ListIcon className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-foreground shadow-sm dark:bg-slate-900"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-label="Grid view"
                title="Card grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>

            {/* Semantic Search Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchDialogOpen(true)}
              className="h-9 gap-1.5 text-xs border-primary/30 hover:border-primary text-primary hover:bg-primary/5"
              title="Search by concept across your library"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Semantic Search</span>
            </Button>

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={fetchDocuments}
              disabled={isLoading}
              className="h-9 w-9"
              title="Refresh document library"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            </Button>

            {/* Upload Button */}
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className="h-9 gap-1.5 text-xs font-semibold shadow-sm"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Upload PDF</span>
            </Button>
          </div>
        </div>

        {/* Multi-Selection Batch Actions Bar */}
        {selectedDocIds.length > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-primary/10 border border-primary/20 px-4 py-2.5 text-xs text-primary animate-in fade-in shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold">
                {selectedDocIds.length} document{selectedDocIds.length > 1 ? "s" : ""} selected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedDocIds([])}
                className="h-7 text-xs text-slate-700 dark:text-slate-200 hover:bg-white/50"
              >
                Deselect All
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteSelected}
                className="h-7 text-xs gap-1.5 shadow-sm"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Selected ({selectedDocIds.length})</span>
              </Button>
            </div>
          </div>
        )}

        {/* Global Fetch Error Banner */}
        {fetchError && (
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-red-200 bg-red-50/70 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{fetchError}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={fetchDocuments}
              className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-100"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm font-semibold text-foreground">Loading document vault...</p>
            <p className="text-xs text-muted-foreground mt-1">Retrieving files from PostgreSQL &amp; private object storage</p>
          </div>
        ) : filteredDocs.length === 0 ? (
          /* Empty States */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-slate-800 dark:bg-slate-900 p-8 sm:p-12 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-3">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-foreground">
              {searchQuery || statusFilter !== "all"
                ? "No Documents Matched Your Criteria"
                : "No Documents Uploaded Yet"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1 mb-4 leading-relaxed">
              {searchQuery || statusFilter !== "all"
                ? `No documents matched the active query "${searchQuery || statusFilter}". Clear your filters to view all documents.`
                : "Your document vault is currently empty. Upload your first PDF to parse pages, extract searchable chunks, and ask grounded AI questions."}
            </p>
            {searchQuery || statusFilter !== "all" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="text-xs gap-1.5"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Reset Filters</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => setUploadDialogOpen(true)}
                className="text-xs gap-1.5 font-semibold"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Upload First PDF</span>
              </Button>
            )}
          </div>
        ) : viewMode === "list" ? (
          /* Table / List View */
          <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/80 text-muted-foreground border-b border-slate-200 dark:bg-slate-800/40 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={
                          selectedDocIds.length === filteredDocs.length &&
                          filteredDocs.length > 0
                        }
                        onChange={handleSelectAll}
                        className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                        aria-label="Select all documents"
                      />
                    </th>
                    <th className="py-3 px-4">Document Details</th>
                    <th className="py-3 px-4 hidden md:table-cell">Pages</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Chunks</th>
                    <th className="py-3 px-4 hidden lg:table-cell">File Size</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDocs.map((doc) => {
                    const isSelected = selectedDocIds.includes(doc.id);
                    const isBusy = actionInProgressId === doc.id;

                    return (
                      <tr
                        key={doc.id}
                        className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                          isSelected ? "bg-primary/5 dark:bg-primary/10" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(doc.id)}
                            className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                            aria-label={`Select ${doc.name}`}
                          />
                        </td>
                        <td className="py-3.5 px-4 font-medium text-foreground max-w-xs sm:max-w-md truncate">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 shrink-0 border border-red-200/50 dark:border-red-900/40">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="truncate min-w-0">
                              <span className="truncate block font-semibold text-foreground hover:text-primary transition-colors text-xs sm:text-sm">
                                {doc.name}
                              </span>
                              <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
                                {doc.errorMessage ? (
                                  <span className="text-rose-600 dark:text-rose-400 font-medium">
                                    Error: {doc.errorMessage}
                                  </span>
                                ) : (
                                  doc.summary || `Uploaded ${formatRelativeTime(doc.uploadedAt)}`
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground hidden md:table-cell text-xs">
                          {doc.pageCount ? (
                            <span className="font-medium text-foreground flex items-center gap-1">
                              <BookOpen className="h-3 w-3 text-muted-foreground" />
                              <span>{doc.pageCount} pgs</span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground italic">Pending</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground hidden sm:table-cell font-mono text-xs">
                          {doc.extractedChunks ? (
                            <span className="font-medium text-foreground flex items-center gap-1">
                              <Layers className="h-3 w-3 text-muted-foreground" />
                              <span>{doc.extractedChunks} chks</span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground hidden lg:table-cell text-xs font-mono">
                          {formatBytes(doc.size)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={doc.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Direct Chat Integration: Chat with this document if ready */}
                            {doc.status === "ready" && (
                              <Link href={`/chat?doc=${doc.id}`}>
                                <Button
                                  size="sm"
                                  className="h-7 text-xs gap-1.5 font-semibold bg-primary text-primary-foreground shadow-sm"
                                  title={`Open chat targeting "${doc.name}"`}
                                >
                                  <MessageSquare className="h-3 w-3" />
                                  <span>Chat</span>
                                </Button>
                              </Link>
                            )}

                            {/* Inspect Chunks Button */}
                            {doc.status === "ready" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedDocForInspection(doc);
                                  setChunksDialogOpen(true);
                                }}
                                className="h-7 text-xs gap-1 border-slate-200 dark:border-slate-700"
                                title="Inspect extracted text chunks and page provenance"
                              >
                                <Layers className="h-3 w-3 text-primary" />
                                <span className="hidden sm:inline">Chunks</span>
                              </Button>
                            )}

                            {/* Process PDF Action (if pending) */}
                            {doc.status === "pending" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleProcessDocument(doc.id, doc.name)}
                                disabled={isBusy}
                                className="h-7 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/10"
                                title="Extract text & generate chunks"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Cpu className="h-3 w-3" />
                                )}
                                <span>Process</span>
                              </Button>
                            )}

                            {/* Retry Action (if failed) */}
                            {doc.status === "failed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleProcessDocument(doc.id, doc.name)}
                                disabled={isBusy}
                                className="h-7 text-xs gap-1 border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                title="Retry document extraction"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <RefreshCw className="h-3 w-3" />
                                )}
                                <span>Retry</span>
                              </Button>
                            )}

                            {/* Download Button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDownload(doc.id, doc.name)}
                              disabled={isBusy}
                              className="h-7 w-7 text-slate-500 hover:text-foreground"
                              title="Download PDF file"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </Button>

                            {/* Delete Button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteSingle(doc.id, doc.name)}
                              disabled={isBusy}
                              className="h-7 w-7 text-slate-400 hover:text-destructive"
                              aria-label="Delete document"
                              title="Delete document"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredDocs.map((doc) => {
              const isSelected = selectedDocIds.includes(doc.id);
              const isBusy = actionInProgressId === doc.id;

              return (
                <Card
                  key={doc.id}
                  className={`group relative flex flex-col justify-between hover:shadow-md transition-all duration-200 border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl ${
                    isSelected ? "ring-2 ring-primary border-primary shadow-sm" : ""
                  }`}
                >
                  <CardHeader className="pb-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 border border-red-200/50 dark:border-red-900/40 shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={doc.status} />
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(doc.id)}
                          className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                          aria-label={`Select ${doc.name}`}
                        />
                      </div>
                    </div>

                    <div>
                      <CardTitle className="text-sm font-bold truncate group-hover:text-primary transition-colors" title={doc.name}>
                        {doc.name}
                      </CardTitle>
                      <CardDescription className="text-xs line-clamp-2 mt-1 leading-relaxed">
                        {doc.errorMessage ? (
                          <span className="text-rose-600 dark:text-rose-400 font-medium">
                            Error: {doc.errorMessage}
                          </span>
                        ) : (
                          doc.summary || `Uploaded ${formatRelativeTime(doc.uploadedAt)}`
                        )}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-0">
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div>
                        <span className="block text-[10px] uppercase font-semibold text-slate-400">
                          Pages / Chunks
                        </span>
                        <span className="font-medium text-foreground">
                          {doc.pageCount ? `${doc.pageCount} pgs` : "Pending"}
                          {doc.extractedChunks ? ` • ${doc.extractedChunks} chks` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-semibold text-slate-400">
                          File Size
                        </span>
                        <span className="font-mono text-foreground">
                          {formatBytes(doc.size)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-muted-foreground">
                        {formatRelativeTime(doc.uploadedAt)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {/* Direct Chat Integration */}
                        {doc.status === "ready" && (
                          <Link href={`/chat?doc=${doc.id}`}>
                            <Button
                              size="sm"
                              className="h-7 text-xs gap-1 font-semibold bg-primary text-primary-foreground shadow-sm"
                              title={`Chat with ${doc.name}`}
                            >
                              <MessageSquare className="h-3 w-3" />
                              <span>Chat</span>
                            </Button>
                          </Link>
                        )}

                        {/* Inspect Chunks Button */}
                        {doc.status === "ready" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedDocForInspection(doc);
                              setChunksDialogOpen(true);
                            }}
                            className="h-7 text-xs gap-1"
                            title="Inspect text chunks"
                          >
                            <Layers className="h-3 w-3 text-primary" />
                            <span>Chunks</span>
                          </Button>
                        )}

                        {/* Process PDF Action (if pending) */}
                        {doc.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleProcessDocument(doc.id, doc.name)}
                            disabled={isBusy}
                            className="h-7 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/10"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Cpu className="h-3 w-3" />
                            )}
                            <span>Process</span>
                          </Button>
                        )}

                        {/* Retry Action (if failed) */}
                        {doc.status === "failed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleProcessDocument(doc.id, doc.name)}
                            disabled={isBusy}
                            className="h-7 text-xs gap-1 border-rose-300 text-rose-600 hover:bg-rose-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3 w-3" />
                            )}
                            <span>Retry</span>
                          </Button>
                        )}

                        {/* Download Button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDownload(doc.id, doc.name)}
                          disabled={isBusy}
                          className="h-7 w-7 text-slate-500 hover:text-foreground"
                          title="Download document"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>

                        {/* Delete Button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteSingle(doc.id, doc.name)}
                          disabled={isBusy}
                          className="h-7 w-7 text-slate-400 hover:text-destructive"
                          aria-label="Delete document"
                          title="Delete document"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
