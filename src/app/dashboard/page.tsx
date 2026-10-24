"use client";

import * as React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import {
  FileText,
  MessageSquare,
  Sparkles,
  ArrowRight,
  UploadCloud,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Plus,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Loader2,
  Database,
  Cpu,
  Bookmark,
  FileCheck2,
  HardDrive,
  Scale,
  GraduationCap,
  Stethoscope,
  Code2,
  BookOpen,
  Briefcase,
  BarChart3,
  Search,
  Users,
  FileSpreadsheet,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { UploadDialog } from "@/components/documents/upload-dialog";
import { formatBytes, formatDate, formatRelativeTime } from "@/lib/utils";
import { DocumentItem, Conversation, UserUsageSummary } from "@/types";
import { ALL_CATEGORIES } from "@/lib/categories";

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);
  const [documents, setDocuments] = React.useState<DocumentItem[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = React.useState(true);
  const [docsError, setDocsError] = React.useState<string | null>(null);

  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [isLoadingConvs, setIsLoadingConvs] = React.useState(true);
  const [convsError, setConvsError] = React.useState<string | null>(null);

  const [usage, setUsage] = React.useState<UserUsageSummary | null>(null);
  const [isLoadingUsage, setIsLoadingUsage] = React.useState(true);

  const firstName =
    isLoaded && user
      ? user.firstName || user.fullName?.split(" ")[0] || user.username || ""
      : "";

  // Fetch live documents from authorized user API
  const fetchDocs = React.useCallback(async () => {
    try {
      setIsLoadingDocs(true);
      setDocsError(null);
      const res = await fetch("/api/documents");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.documents)) {
          setDocuments(data.documents);
        } else {
          setDocsError(data.error || "Failed to load documents");
        }
      } else {
        setDocsError(`Server returned status ${res.status}`);
      }
    } catch (err: any) {
      console.error("[Dashboard] Error fetching documents:", err);
      setDocsError(err?.message || "Network error loading documents");
    } finally {
      setIsLoadingDocs(false);
    }
  }, []);

  // Fetch live conversations from authorized user API
  const fetchConvs = React.useCallback(async () => {
    try {
      setIsLoadingConvs(true);
      setConvsError(null);
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.conversations)) {
          setConversations(data.conversations);
        } else {
          setConvsError(data.error || "Failed to load conversations");
        }
      } else {
        setConvsError(`Server returned status ${res.status}`);
      }
    } catch (err: any) {
      console.error("[Dashboard] Error fetching conversations:", err);
      setConvsError(err?.message || "Network error loading conversations");
    } finally {
      setIsLoadingConvs(false);
    }
  }, []);

  // Fetch live verified usage quotas from server-side entitlement service
  const fetchUsage = React.useCallback(async () => {
    try {
      setIsLoadingUsage(true);
      const res = await fetch("/api/usage");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setUsage(data);
        }
      }
    } catch (err: any) {
      console.error("[Dashboard] Error fetching usage:", err);
    } finally {
      setIsLoadingUsage(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDocs();
    fetchConvs();
    fetchUsage();
  }, [fetchDocs, fetchConvs, fetchUsage]);

  const handleDocumentUploaded = (newDoc: DocumentItem) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === newDoc.id);
      if (exists) {
        return prev.map((d) => (d.id === newDoc.id ? newDoc : d));
      }
      return [newDoc, ...prev];
    });
    fetchUsage();
  };

  const handleDocumentsUploaded = (newDocs: DocumentItem[]) => {
    setDocuments((prev) => {
      const newIds = new Set(newDocs.map((d) => d.id));
      const existingRemaining = prev.filter((d) => !newIds.has(d.id));
      return [...newDocs, ...existingRemaining];
    });
    fetchUsage();
  };

  // Honest metrics derived from actual database records
  const readyDocs = documents.filter((d) => d.status === "ready");
  const totalPages = documents.reduce((acc, d) => acc + (d.pageCount || 0), 0);
  const totalStorage = documents.reduce((acc, d) => acc + (d.size || 0), 0);

  return (
    <AppShell
      title="Dashboard"
      description="Overview of your document vault, indexed vector chunks, and conversation threads."
      onOpenUploadDialog={() => setUploadDialogOpen(true)}
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Upload Dialog Modal */}
        <UploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          onDocumentUploaded={handleDocumentUploaded}
          onDocumentsUploaded={handleDocumentsUploaded}
        />

        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 sm:p-8 shadow-sm">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" className="text-xs px-2.5 py-0.5 gap-1.5 bg-primary text-primary-foreground font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Tenant Isolated</span>
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                  <span>Google Gemini 2.5 + Neon pgvector Active</span>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Welcome back{firstName ? `, ${firstName}` : ""}
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Your workspace contains{" "}
                <span className="font-semibold text-foreground">
                  {documents.length} PDF document{documents.length === 1 ? "" : "s"}
                </span>
                {totalPages > 0 ? (
                  <>
                    {" "}spanning{" "}
                    <span className="font-semibold text-foreground">
                      {totalPages} page{totalPages === 1 ? "" : "s"}
                    </span>
                  </>
                ) : null}
                {readyDocs.length > 0 ? (
                  <>
                    , with{" "}
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {readyDocs.length} fully indexed
                    </span>{" "}
                    for evidence-grounded Q&amp;A.
                  </>
                ) : (
                  ". Upload PDF documents to extract text and prepare for grounded AI analysis."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                onClick={() => setUploadDialogOpen(true)}
                variant="outline"
                className="gap-2 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <UploadCloud className="h-4 w-4 text-primary" />
                <span>Upload PDF</span>
              </Button>
              <Link href="/chat">
                <Button className="gap-2 shadow-sm bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="h-4 w-4" />
                  <span>Start New Chat</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Live Quota Entitlements & Usage Bar (Phase 9 — Layer A) */}
        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary dark:bg-primary/20 shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-foreground">
                    Plan &amp; Quota Entitlements
                  </h3>
                  <Badge
                    variant={usage?.isPro ? "default" : "secondary"}
                    className="text-[10px] font-bold px-2 py-0.5 tracking-wide uppercase"
                  >
                    {usage?.planName || "Free Explorer"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Server-enforced live quota status for this billing cycle.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <Link href="/pricing">
                <Button size="sm" variant="outline" className="text-xs h-8 gap-1.5 border-primary/30 text-primary hover:bg-primary/5">
                  <span>{usage?.isPro ? "Plan Details" : "Upgrade to Pro"}</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
              <Link href="/settings">
                <Button size="sm" variant="ghost" className="text-xs h-8 text-muted-foreground hover:text-foreground">
                  Settings
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {/* Quota 1: Documents */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-blue-500" />
                  <span>Documents</span>
                </span>
                <span className="font-medium text-muted-foreground">
                  {isLoadingUsage ? (
                    <Loader2 className="h-3 w-3 animate-spin inline" />
                  ) : (
                    <>{usage?.documents.used ?? documents.length} / {usage?.documents.limit ?? 20}</>
                  )}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    (usage?.documents.percentage ?? 0) >= 90
                      ? "bg-red-500"
                      : (usage?.documents.percentage ?? 0) >= 75
                      ? "bg-amber-500"
                      : "bg-blue-500"
                  }`}
                  style={{ width: `${Math.min(100, usage?.documents.percentage ?? ((documents.length / 20) * 100))}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                <span>{usage ? `${usage.documents.remaining} slots remaining` : "Calculating..."}</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {usage?.documents.percentage ?? Math.round((documents.length / 20) * 100)}%
                </span>
              </div>
            </div>

            {/* Quota 2: Storage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5 text-amber-500" />
                  <span>Storage</span>
                </span>
                <span className="font-medium text-muted-foreground">
                  {isLoadingUsage ? (
                    <Loader2 className="h-3 w-3 animate-spin inline" />
                  ) : (
                    <>{usage?.storage.formattedUsed ?? formatBytes(totalStorage)} / {usage?.storage.formattedLimit ?? "50 MB"}</>
                  )}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    (usage?.storage.percentage ?? 0) >= 90
                      ? "bg-red-500"
                      : (usage?.storage.percentage ?? 0) >= 75
                      ? "bg-amber-500"
                      : "bg-amber-500"
                  }`}
                  style={{ width: `${Math.min(100, usage?.storage.percentage ?? 0)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                <span>{usage ? `${formatBytes(usage.storage.remainingBytes)} available` : "Calculating..."}</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {usage?.storage.percentage ?? 0}%
                </span>
              </div>
            </div>

            {/* Quota 3: AI Questions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-purple-500" />
                  <span>Monthly AI Questions</span>
                </span>
                <span className="font-medium text-muted-foreground">
                  {isLoadingUsage ? (
                    <Loader2 className="h-3 w-3 animate-spin inline" />
                  ) : (
                    <>{usage?.questions.used ?? 0} / {usage?.questions.limit ?? 100}</>
                  )}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    (usage?.questions.percentage ?? 0) >= 90
                      ? "bg-red-500"
                      : (usage?.questions.percentage ?? 0) >= 75
                      ? "bg-amber-500"
                      : "bg-purple-500"
                  }`}
                  style={{ width: `${Math.min(100, usage?.questions.percentage ?? 0)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                <span>{usage ? `${usage.questions.remaining} queries remaining` : "Calculating..."}</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {usage?.questions.percentage ?? 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Metrics Grid (Derived strictly from verified database records) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Metric 1: Total Documents */}
          <Card className="border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Documents
              </CardTitle>
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                <FileText className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {isLoadingDocs ? (
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                ) : usage ? (
                  `${usage.documents.used} / ${usage.documents.limit}`
                ) : (
                  documents.length
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
                <span>Stored in vault</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {usage ? `${usage.documents.remaining} slots open` : `${readyDocs.length} AI ready`}
                </span>
              </p>
            </CardContent>
          </Card>

          {/* Metric 2: Extracted Pages */}
          <Card className="border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Extracted Pages
              </CardTitle>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <FileCheck2 className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {isLoadingDocs ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : totalPages}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
                <span>Page-aware parsing</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  1-indexed
                </span>
              </p>
            </CardContent>
          </Card>

          {/* Metric 3: Active Conversations */}
          <Card className="border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Threads
              </CardTitle>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                <MessageSquare className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {isLoadingConvs ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : conversations.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
                <span>Multi-turn memory</span>
                <span className="font-medium text-primary">
                  Phase 8 Persistent
                </span>
              </p>
            </CardContent>
          </Card>

          {/* Metric 4: Vault Storage */}
          <Card className="border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Vault Storage
              </CardTitle>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <HardDrive className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {isLoadingDocs ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : formatBytes(totalStorage)}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
                <span>{usage ? `${usage.storage.percentage}% of ${usage.storage.formattedLimit}` : "Private S3 Bucket"}</span>
                <Link href="/pricing" className="text-primary hover:underline font-medium text-xs">
                  Upgrade
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Grid: Recent Documents & Recent Conversations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Documents Panel (2 columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Recent Documents
                </h3>
                <p className="text-xs text-muted-foreground">
                  PDF documents uploaded to your private tenant vault.
                </p>
              </div>
              <Link href="/documents">
                <Button variant="ghost" size="sm" className="text-xs gap-1 text-primary hover:bg-primary/5">
                  <span>View All ({documents.length})</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Loading State */}
            {isLoadingDocs ? (
              <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <Loader2 className="h-7 w-7 animate-spin text-primary mb-3" />
                <p className="text-xs text-muted-foreground font-medium">Loading documents from database...</p>
              </div>
            ) : docsError ? (
              <div className="p-6 rounded-2xl border border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{docsError}</span>
                </div>
                <Button size="sm" variant="outline" onClick={fetchDocs} className="h-7 text-xs">
                  Retry
                </Button>
              </div>
            ) : documents.length === 0 ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center p-10 rounded-2xl border border-dashed border-slate-300 bg-white text-center dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-foreground">No documents uploaded yet</h4>
                <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4 leading-relaxed">
                  Upload financial reports, legal contracts, research publications, or manuals to begin asking grounded questions with page citations.
                </p>
                <Button
                  size="sm"
                  onClick={() => setUploadDialogOpen(true)}
                  className="gap-2 text-xs font-semibold shadow-sm"
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Upload Your First PDF</span>
                </Button>
              </div>
            ) : (
              /* Documents List */
              <div className="space-y-3">
                {documents.slice(0, 4).map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 dark:hover:border-slate-700 transition-all dark:border-slate-800 dark:bg-slate-900 shadow-sm"
                  >
                    <div className="flex items-start gap-3 truncate">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="truncate">
                        <Link
                          href={`/documents`}
                          className="font-semibold text-xs sm:text-sm text-foreground hover:text-primary transition-colors truncate block"
                        >
                          {doc.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground mt-1">
                          <span>{doc.pageCount ? `${doc.pageCount} pages` : "Processing"}</span>
                          <span>&bull;</span>
                          <span>{formatBytes(doc.size)}</span>
                          <span>&bull;</span>
                          <span>{formatRelativeTime(doc.uploadedAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                      <StatusBadge status={doc.status} />

                      {doc.status === "ready" ? (
                        <Link href={`/chat?doc=${doc.id}`}>
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5">
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Ask Questions</span>
                          </Button>
                        </Link>
                      ) : (
                        <Link href={`/documents`}>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs text-muted-foreground hover:text-foreground"
                          >
                            Inspect
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Conversations Panel (1 column) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Recent Threads
                </h3>
                <p className="text-xs text-muted-foreground">
                  Saved conversational sessions.
                </p>
              </div>
              <Link href="/chat">
                <Button variant="ghost" size="sm" className="text-xs gap-1 text-primary hover:bg-primary/5">
                  <span>Open Chat</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Loading State */}
            {isLoadingConvs ? (
              <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <Loader2 className="h-7 w-7 animate-spin text-primary mb-3" />
                <p className="text-xs text-muted-foreground font-medium">Loading threads...</p>
              </div>
            ) : convsError ? (
              <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
                <span>{convsError}</span>
                <Button size="sm" variant="outline" onClick={fetchConvs} className="h-6 text-[10px]">
                  Retry
                </Button>
              </div>
            ) : conversations.length === 0 ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-slate-300 bg-white text-center dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-semibold text-foreground">No conversations yet</h4>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                  Ask questions grounded in your uploaded PDF documents.
                </p>
                <Link href="/chat">
                  <Button size="sm" className="gap-1.5 text-xs font-semibold">
                    <Plus className="h-3.5 w-3.5" />
                    <span>Start First Chat</span>
                  </Button>
                </Link>
              </div>
            ) : (
              /* Conversations List */
              <div className="space-y-3">
                {conversations.slice(0, 4).map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/chat?conv=${conv.id}`}
                    className="block p-4 rounded-xl border border-slate-200/90 bg-white hover:border-primary/50 hover:shadow-sm transition-all dark:border-slate-800 dark:bg-slate-900 group shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-1.5 gap-2">
                      <span className="font-semibold text-xs sm:text-sm text-foreground group-hover:text-primary transition-colors truncate">
                        {conv.title}
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0 font-medium">
                        {formatRelativeTime(conv.updatedAt)}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                      {conv.lastMessageSnippet || "No messages in thread yet."}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground border-t border-slate-100 pt-2 dark:border-slate-800">
                      <span className="truncate max-w-[160px] text-slate-500 font-medium">
                        {conv.documentName}
                      </span>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-semibold">
                        {conv.messageCount} msg{conv.messageCount === 1 ? "" : "s"}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Complete 14 Professional Document Specializations Grid */}
        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  14 Professional Document Specializations
                </h3>
                <Badge variant="outline" className="text-[10px] py-0 px-2 font-normal border-primary/20 text-primary bg-primary/5">
                  14 Available in Core RAG
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                All 14 profession-specific document categories supported by FolioMind&apos;s evidence-grounded RAG engine.
              </p>
            </div>
            <Link href="/chat">
              <Button size="sm" variant="outline" className="text-xs gap-1.5 shrink-0 border-primary/30 text-primary hover:bg-primary/5">
                <span>Start Inquiring in Chat</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Responsive 14 Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {ALL_CATEGORIES.map((cat) => {
              const IconComp = cat.icon;
              return (
                <Link
                  key={cat.id}
                  href={`/chat?category=${cat.slug}`}
                  className="group relative flex flex-col justify-between p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 hover:border-primary/40 dark:hover:border-primary/40 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  title={`Open ${cat.name} Assistant`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`p-2 rounded-lg border ${cat.accent.bg} ${cat.accent.text} ${cat.accent.border} transition-transform group-hover:scale-105 duration-200`}>
                        <IconComp className="h-4 w-4" />
                      </div>
                      <Badge
                        variant={cat.badgeVariant}
                        className="text-[9px] px-1.5 py-0 h-4 font-semibold shrink-0"
                      >
                        {cat.statusText}
                      </Badge>
                    </div>

                    <div>
                      <h4 className="font-bold text-foreground text-xs sm:text-sm group-hover:text-primary transition-colors line-clamp-1">
                        {cat.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed mt-1 line-clamp-2">
                        {cat.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground font-medium text-[10px] truncate max-w-[130px]">
                      {cat.tagline}
                    </span>
                    <span className="text-primary font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform duration-150 text-[11px]">
                      <span>Open Assistant</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
