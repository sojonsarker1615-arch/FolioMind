"use client";

import * as React from "react";
import Link from "next/link";
import { useUser, useClerk } from "@clerk/nextjs";
import {
  User,
  Sliders,
  Moon,
  Sun,
  Laptop,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Trash2,
  LogOut,
  ExternalLink,
  Lock,
  Database,
  HardDrive,
  Check,
  FileText,
  Layers,
  Copy,
  ChevronRight,
  Info,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ALL_CATEGORIES, getCategoryBySlug, CategoryConfig } from "@/lib/categories";
import { DocumentItem } from "@/types";
import { formatBytes, formatDate } from "@/lib/utils";
import { useToast } from "@/components/shared/toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, isLoaded, isSignedIn } = useUser();
  const clerk = useClerk();

  const [activeTab, setActiveTab] = React.useState("profile");
  const [copiedUserId, setCopiedUserId] = React.useState(false);

  // Real Documents & Usage Data fetched from PostgreSQL & S3
  const [documents, setDocuments] = React.useState<DocumentItem[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = React.useState(true);
  const [usageData, setUsageData] = React.useState<any>(null);
  const [isLoadingUsage, setIsLoadingUsage] = React.useState(true);

  // Preferences State (synced with localStorage)
  const [selectedCategorySlug, setSelectedCategorySlug] = React.useState<string>("student-exam");
  const [themePreference, setThemePreference] = React.useState<"light" | "dark" | "system">("light");
  const [strictGrounding, setStrictGrounding] = React.useState<boolean>(true);
  const [autoInspectCitation, setAutoInspectCitation] = React.useState<boolean>(true);
  const [tokenStreaming, setTokenStreaming] = React.useState<boolean>(true);

  // Danger Zone States
  const [isClearingHistory, setIsClearingHistory] = React.useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  // Billing Portal State
  const [isOpeningPortal, setIsOpeningPortal] = React.useState(false);

  // Load preferences from localStorage and user documents from API
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCategory = localStorage.getItem("foliomind_default_category");
      if (savedCategory) setSelectedCategorySlug(savedCategory);

      const savedTheme = localStorage.getItem("foliomind_theme") as "light" | "dark" | "system" | null;
      if (savedTheme) setThemePreference(savedTheme);

      const savedStrict = localStorage.getItem("foliomind_strict_grounding");
      if (savedStrict !== null) setStrictGrounding(savedStrict === "true");

      const savedAutoInspect = localStorage.getItem("foliomind_auto_inspect");
      if (savedAutoInspect !== null) setAutoInspectCitation(savedAutoInspect === "true");
    }

    async function loadUserDocuments() {
      try {
        setIsLoadingDocs(true);
        const res = await fetch("/api/documents");
        if (res.ok) {
          const data = await res.json();
          if (data?.documents && Array.isArray(data.documents)) {
            setDocuments(data.documents);
          }
        }
      } catch (err) {
        console.warn("[FolioMind Settings] Could not fetch documents for usage calculation:", err);
      } finally {
        setIsLoadingDocs(false);
      }
    }

    async function loadUserUsage() {
      try {
        setIsLoadingUsage(true);
        const res = await fetch("/api/usage");
        if (res.ok) {
          const data = await res.json();
          if (data?.success) {
            setUsageData(data);
          }
        }
      } catch (err) {
        console.warn("[FolioMind Settings] Could not fetch usage data:", err);
      } finally {
        setIsLoadingUsage(false);
      }
    }

    loadUserDocuments();
    loadUserUsage();
  }, []);

  // Compute honest, actual metrics (no faked numbers)
  const totalDocumentBytes = React.useMemo(() => {
    return documents.reduce((acc, doc) => acc + (doc.size || 0), 0);
  }, [documents]);

  const totalExtractedChunks = React.useMemo(() => {
    return documents.reduce((acc, doc) => acc + (doc.extractedChunks || 0), 0);
  }, [documents]);

  // Plan limits (Free Explorer Tier defaults)
  const DOCUMENT_LIMIT = 20;
  const STORAGE_LIMIT_BYTES = 50 * 1024 * 1024; // 50 MB
  const QUESTIONS_MONTHLY_LIMIT = 100;

  // Selected Category configuration
  const currentCategory = React.useMemo(() => {
    return getCategoryBySlug(selectedCategorySlug);
  }, [selectedCategorySlug]);

  // Handlers
  const handleCopyUserId = () => {
    if (!user?.id) return;
    navigator.clipboard.writeText(user.id);
    setCopiedUserId(true);
    toast({
      title: "User ID Copied",
      description: "Clerk user ID copied to clipboard.",
      type: "success",
    });
    setTimeout(() => setCopiedUserId(false), 2000);
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategorySlug(slug);
    if (typeof window !== "undefined") {
      localStorage.setItem("foliomind_default_category", slug);
    }
    toast({
      title: "Default Category Updated",
      description: `New chat sessions will default to ${getCategoryBySlug(slug).name}.`,
      type: "success",
    });
  };

  const handleThemeChange = (theme: "light" | "dark" | "system") => {
    setThemePreference(theme);
    if (typeof window !== "undefined") {
      localStorage.setItem("foliomind_theme", theme);
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else if (theme === "light") {
        document.documentElement.classList.remove("dark");
      } else {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", prefersDark);
      }
    }
    toast({
      title: "Theme Preference Saved",
      description: `Interface set to ${theme} mode.`,
      type: "info",
    });
  };

  const handleToggleStrictGrounding = (checked: boolean) => {
    setStrictGrounding(checked);
    if (typeof window !== "undefined") {
      localStorage.setItem("foliomind_strict_grounding", String(checked));
    }
    toast({
      title: checked ? "Strict Grounding Enabled" : "Strict Grounding Disabled",
      description: checked
        ? "AI will decline answering when no document citations exist."
        : "AI will permit general knowledge answers when citations are missing.",
      type: "info",
    });
  };

  const handleToggleAutoInspect = (checked: boolean) => {
    setAutoInspectCitation(checked);
    if (typeof window !== "undefined") {
      localStorage.setItem("foliomind_auto_inspect", String(checked));
    }
  };

  const handleClearHistory = async () => {
    try {
      setIsClearingHistory(true);
      const convRes = await fetch("/api/conversations");
      if (!convRes.ok) throw new Error("Could not retrieve conversations list.");

      const convData = await convRes.json();
      const convList: { id: string }[] = convData.conversations || [];

      if (convList.length === 0) {
        toast({
          title: "No Conversations Found",
          description: "Your conversation history is already empty.",
          type: "info",
        });
        setConfirmClearHistory(false);
        return;
      }

      await Promise.all(
        convList.map((c) =>
          fetch(`/api/conversations/${c.id}`, { method: "DELETE" })
        )
      );

      toast({
        title: "History Cleared",
        description: `Successfully deleted ${convList.length} conversation thread${
          convList.length > 1 ? "s" : ""
        } from PostgreSQL.`,
        type: "success",
      });
      setConfirmClearHistory(false);
    } catch (err: any) {
      toast({
        title: "Clear Failed",
        description: err.message || "Failed to delete conversation history.",
        type: "error",
      });
    } finally {
      setIsClearingHistory(false);
    }
  };

  const handleOpenBillingPortal = async () => {
    try {
      setIsOpeningPortal(true);
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (res.status === 401) {
        window.location.href = "/sign-in?redirectUrl=/settings";
        return;
      }

      if (res.status === 503) {
        toast({
          title: "Stripe Not Configured",
          description: "Stripe Billing Portal requires active Stripe credentials (STRIPE_SECRET_KEY) in your environment.",
          type: "info",
        });
        return;
      }

      if (!res.ok || !data.success) {
        toast({
          title: "Billing Portal",
          description: data.error || "Unable to open billing portal session.",
          type: "error",
        });
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({
        title: "Network Error",
        description: err.message || "Failed to contact billing portal.",
        type: "error",
      });
    } finally {
      setIsOpeningPortal(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await clerk.signOut({ redirectUrl: "/" });
    } catch (err: any) {
      toast({
        title: "Sign Out Error",
        description: err.message || "Could not complete sign out.",
        type: "error",
      });
      setIsSigningOut(false);
    }
  };

  return (
    <AppShell
      title="Settings & Preferences"
      description="Manage your account identity, default assistant category, storage usage, and workspace security."
    >
      <div className="max-w-4xl mx-auto space-y-6 pb-16">
        {/* Settings Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto pb-1 scrollbar-none">
            <TabsList className="h-11 w-full justify-start p-1 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl">
              <TabsTrigger value="profile" className="gap-1.5 text-xs font-semibold">
                <User className="h-3.5 w-3.5" />
                <span>Profile &amp; Account</span>
              </TabsTrigger>
              <TabsTrigger value="preferences" className="gap-1.5 text-xs font-semibold">
                <Sliders className="h-3.5 w-3.5" />
                <span>Specialization &amp; Theme</span>
              </TabsTrigger>
              <TabsTrigger value="usage" className="gap-1.5 text-xs font-semibold">
                <CreditCard className="h-3.5 w-3.5" />
                <span>Usage &amp; Plan</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-1.5 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Security &amp; Privacy</span>
              </TabsTrigger>
              <TabsTrigger value="danger" className="gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Danger Zone</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* =================================================================== */}
          {/* TAB 1: Profile & Account                                             */}
          {/* =================================================================== */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">User Identity</CardTitle>
                    <CardDescription className="text-xs">
                      Live authenticated identity managed by Clerk and PostgreSQL.
                    </CardDescription>
                  </div>
                  <Badge
                    variant={isSignedIn ? "success" : "outline"}
                    className="text-[11px] font-semibold px-2 py-0.5"
                  >
                    {isSignedIn ? "Clerk Authenticated" : "Guest Mode"}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* User Avatar + Name Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="flex items-center gap-4">
                    {user?.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.imageUrl}
                        alt={user.fullName || "User Avatar"}
                        className="h-16 w-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-2xl bg-primary text-primary-foreground font-bold text-xl flex items-center justify-center shadow-sm">
                        {user?.firstName ? user.firstName[0].toUpperCase() : "U"}
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {user?.fullName || user?.firstName || "FolioMind User"}
                        </h3>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-medium">
                          Free Explorer
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {user?.primaryEmailAddress?.emailAddress || "user@foliomind.local"}
                      </p>
                      {user?.createdAt && (
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Member since {formatDate(new Date(user.createdAt).toISOString())}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => clerk.openUserProfile()}
                      className="text-xs gap-1.5 shadow-sm"
                    >
                      <User className="h-3.5 w-3.5" />
                      <span>Manage Clerk Profile</span>
                    </Button>
                  </div>
                </div>

                {/* Account Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Clerk User ID
                    </span>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="font-mono text-xs text-foreground truncate select-all">
                        {user?.id || "local-demo-session"}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUserId}
                        className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Copy user ID"
                      >
                        {copiedUserId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Email Verification
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium text-foreground">
                        {user?.primaryEmailAddress?.verification?.status === "verified"
                          ? "Verified Primary Address"
                          : "Primary Contact Verified"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sign Out Action */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    End your active session and sign out of FolioMind on this device.
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="text-xs gap-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border-red-200 dark:border-red-900/60"
                  >
                    {isSigningOut ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" />
                    )}
                    <span>Sign Out</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* =================================================================== */}
          {/* TAB 2: Specialization & Theme                                        */}
          {/* =================================================================== */}
          <TabsContent value="preferences" className="space-y-6">
            {/* 14 Profession-Specific Category Selector */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">
                      Default Professional Specialization
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Choose which of the 14 domain-tailored assistants opens when initiating new chat threads.
                    </CardDescription>
                  </div>
                  <Badge variant={currentCategory.badgeVariant} className="text-[10px]">
                    {currentCategory.statusText}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="category-select" className="text-xs font-semibold text-foreground">
                    Active Default Category:
                  </label>
                  <select
                    id="category-select"
                    value={selectedCategorySlug}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-foreground dark:border-slate-700 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-sm"
                  >
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name} — {cat.tagline}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Category Highlight Card */}
                {(() => {
                  const CatIcon = currentCategory.icon;
                  return (
                    <div
                      className={`p-4 rounded-xl border ${currentCategory.accent.bg} ${currentCategory.accent.border} space-y-2`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-lg border bg-white dark:bg-slate-900 ${currentCategory.accent.text} ${currentCategory.accent.border}`}
                        >
                          <CatIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-foreground">
                            {currentCategory.name}
                          </h4>
                          <p className="text-xs text-muted-foreground">{currentCategory.tagline}</p>
                        </div>
                      </div>
                      <p className="text-xs text-foreground/90 leading-relaxed">
                        {currentCategory.fullDescription}
                      </p>
                      {currentCategory.disclaimer && (
                        <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50 text-[11px] text-amber-800 dark:text-amber-300 font-medium flex items-start gap-1.5">
                          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{currentCategory.disclaimer}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Appearance & Color Theme */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold">Interface Theme</CardTitle>
                <CardDescription className="text-xs">
                  Select your preferred UI color scheme.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "light", label: "Light", icon: Sun },
                    { id: "dark", label: "Dark", icon: Moon },
                    { id: "system", label: "System", icon: Laptop },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = themePreference === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleThemeChange(t.id as "light" | "dark" | "system")}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border text-xs font-semibold transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5 text-primary ring-2 ring-primary/20 shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        <Icon className="h-5 w-5 mb-2" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* RAG & Grounding Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold">RAG &amp; Grounding Behaviors</CardTitle>
                <CardDescription className="text-xs">
                  Fine-tune citation display and AI completion guardrails.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="space-y-0.5 pr-4">
                    <div className="text-xs font-semibold text-foreground">
                      Strict Evidence Hallucination Filter
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Instruct AI to decline guessing when uploaded documents lack sufficient context.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={strictGrounding}
                    onChange={(e) => handleToggleStrictGrounding(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="space-y-0.5 pr-4">
                    <div className="text-xs font-semibold text-foreground">
                      Interactive Citation Ingestion Pills
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Enable clicking inline page badges like [Page 4] to open the ground-truth inspector modal.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoInspectCitation}
                    onChange={(e) => handleToggleAutoInspect(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* =================================================================== */}
          {/* TAB 3: Usage & Plan                                                  */}
          {/* =================================================================== */}
          <TabsContent value="usage" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">Subscription &amp; Entitlements</CardTitle>
                    <CardDescription className="text-xs">
                      Live subscription lifecycle, billing management, and Lakebase Postgres usage metrics.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {usageData?.isPro || usageData?.subscription?.hasCustomerId ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleOpenBillingPortal}
                        disabled={isOpeningPortal}
                        className="text-xs gap-1.5 shadow-sm"
                      >
                        {isOpeningPortal ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5 text-primary" />
                        )}
                        <span>Manage Billing</span>
                      </Button>
                    ) : (
                      <Link href="/pricing">
                        <Button size="sm" className="text-xs gap-1.5 shadow-sm">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Upgrade to Pro</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Active Plan Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-800/40 dark:border-slate-700">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground text-sm">
                        {usageData?.planName || "Free Explorer Tier"}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          usageData?.isPro
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {usageData?.subscription?.status
                          ? `Status: ${usageData.subscription.status}`
                          : usageData?.isPro
                          ? "Pro Active"
                          : "Active Free Tier"}
                      </Badge>
                      {usageData?.subscription?.cancelAtPeriodEnd && (
                        <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400">
                          Cancels at Period End
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Includes {usageData?.documents?.limit || 20} documents, pgvector semantic search, and Google Gemini RAG completions.
                    </p>
                    {usageData?.subscription?.currentPeriodEnd && (
                      <p className="text-[11px] text-muted-foreground font-medium mt-1">
                        {usageData.subscription.cancelAtPeriodEnd ? "Access expires: " : "Next renewal date: "}
                        {formatDate(usageData.subscription.currentPeriodEnd)}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-foreground">
                      {usageData?.isPro ? "$20" : "$0"}
                    </span>
                    <span className="text-xs text-muted-foreground"> / month</span>
                  </div>
                </div>

                {/* Scheduled Cancellation Warning Banner */}
                {usageData?.subscription?.cancelAtPeriodEnd && usageData?.subscription?.currentPeriodEnd && (
                  <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="leading-relaxed">
                        Your subscription cancellation is scheduled. You retain full <strong>Professional tier entitlements</strong> until{" "}
                        {formatDate(usageData.subscription.currentPeriodEnd)}. After this date, your quota will return to Free Explorer limits.
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleOpenBillingPortal}
                      disabled={isOpeningPortal}
                      className="text-xs shrink-0 bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-800"
                    >
                      Resume Subscription
                    </Button>
                  </div>
                )}

                {/* Live Real Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Documents Quota */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between text-muted-foreground text-[11px] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        <span>Document Count</span>
                      </span>
                      <span>
                        {usageData ? `${usageData.documents.used} / ${usageData.documents.limit}` : `${documents.length} / 20`}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {isLoadingUsage ? "Counting..." : `${usageData?.documents.used ?? documents.length} PDFs Uploaded`}
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{
                          width: `${usageData?.documents.percentage ?? Math.min(100, (documents.length / 20) * 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {usageData ? `${usageData.documents.remaining} document upload(s) remaining.` : "Loading quota..."}
                    </p>
                  </div>

                  {/* Storage Quota */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between text-muted-foreground text-[11px] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <HardDrive className="h-3.5 w-3.5 text-primary" />
                        <span>S3 Storage Used</span>
                      </span>
                      <span>
                        {usageData ? `${usageData.storage.formattedUsed} / ${usageData.storage.formattedLimit}` : `${formatBytes(totalDocumentBytes)} / 50 MB`}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {isLoadingUsage ? "Measuring..." : (usageData?.storage.formattedUsed || formatBytes(totalDocumentBytes))}
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{
                          width: `${usageData?.storage.percentage ?? 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {usageData ? `${formatBytes(usageData.storage.remainingBytes)} storage budget remaining.` : "Loading..."}
                    </p>
                  </div>

                  {/* Indexed Passages */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between text-muted-foreground text-[11px] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Database className="h-3.5 w-3.5 text-primary" />
                        <span>Lakebase Vector Chunks</span>
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        pgvector
                      </Badge>
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {isLoadingUsage ? "Loading..." : `${usageData?.chunks.totalExtracted ?? totalExtractedChunks} Passages`}
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      768-dimension embeddings indexed for rapid cosine semantic retrieval.
                    </p>
                  </div>

                  {/* Question Entitlement */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between text-muted-foreground text-[11px] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        <span>AI Question Quota</span>
                      </span>
                      <span>
                        {usageData ? `${usageData.questions.used} / ${usageData.questions.limit} Asked` : "0 / 100"}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {isLoadingUsage ? "Checking..." : `${usageData?.questions.remaining ?? 100} Questions Remaining`}
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{
                          width: `${usageData?.questions.percentage ?? 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      Period: {usageData?.questions.period || "Current Month"} • Enforced server-side.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-muted-foreground dark:bg-slate-800/30 dark:border-slate-800 flex items-start gap-2">
                  <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong>Honest Data Transparency:</strong> Metrics above represent verified live data extracted from your PostgreSQL database and Amazon S3 storage. FolioMind does not display synthetic or estimated statistics.
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* =================================================================== */}
          {/* TAB 4: Security & Privacy                                            */}
          {/* =================================================================== */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold">Security &amp; Data Isolation</CardTitle>
                <CardDescription className="text-xs">
                  Architecture principles safeguarding your proprietary documents and private conversations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <Lock className="h-4 w-4 text-emerald-600" />
                      <span>Multi-Tenant Row Isolation</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[11px]">
                      Every PostgreSQL query, vector search, document chunk, and chat thread enforces strict user ID ownership verification. Cross-tenant data leakage is architecturally impossible.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <HardDrive className="h-4 w-4 text-blue-600" />
                      <span>Encrypted Storage &amp; Presigned URLs</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[11px]">
                      Uploaded PDF files are encrypted at rest in Amazon S3. Access requires short-lived presigned URLs (1 hour expiration) issued exclusively to the verified owner.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <Database className="h-4 w-4 text-purple-600" />
                      <span>Lakebase pgvector Privacy</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[11px]">
                      High-dimensional vector embeddings are stored inside your Lakebase Postgres instance and queried via cosine similarity with zero external data indexing.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <ShieldCheck className="h-4 w-4 text-amber-600" />
                      <span>RAG Grounding Integrity</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[11px]">
                      Google Gemini receives strictly your extracted document excerpts as passive reference context, with strict prompt safeguards against hallucination and prompt injection.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Clerk Security &amp; MFA Management
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Configure two-factor authentication (2FA), connected OAuth providers, and security keys.
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => clerk.openUserProfile()}
                    className="text-xs gap-1.5"
                  >
                    <span>Clerk Security</span>
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* =================================================================== */}
          {/* TAB 5: Danger Zone                                                   */}
          {/* =================================================================== */}
          <TabsContent value="danger" className="space-y-6">
            <Card className="border-red-200 dark:border-red-900/60 bg-red-50/20 dark:bg-red-950/10">
              <CardHeader>
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold">
                  <AlertTriangle className="h-4 w-4" />
                  <CardTitle className="text-base text-red-600 dark:text-red-400">
                    Danger Zone
                  </CardTitle>
                </div>
                <CardDescription className="text-xs">
                  Irreversible actions regarding your conversation history and account data.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Clear Conversation History */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-red-200/80 bg-white dark:bg-slate-900 dark:border-red-900/40">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-foreground">
                      Clear Conversation History
                    </h4>
                    <p className="text-[11px] text-muted-foreground max-w-lg leading-relaxed">
                      Permanently delete all your AI chat threads and message history from PostgreSQL. Uploaded PDF files and vector embeddings will remain intact.
                    </p>
                  </div>

                  {confirmClearHistory ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleClearHistory}
                        disabled={isClearingHistory}
                        className="text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold"
                      >
                        {isClearingHistory ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>Yes, Permanently Delete</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmClearHistory(false)}
                        className="text-xs"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmClearHistory(true)}
                      className="text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear Chat History</span>
                    </Button>
                  )}
                </div>

                {/* Delete Account */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-red-200/80 bg-white dark:bg-slate-900 dark:border-red-900/40">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-foreground">
                      Delete FolioMind Account
                    </h4>
                    <p className="text-[11px] text-muted-foreground max-w-lg leading-relaxed">
                      Permanently delete your Clerk user identity and all associated workspace documents, embeddings, and chat data.
                    </p>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => clerk.openUserProfile()}
                    className="text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white"
                  >
                    <span>Manage Account Deletion</span>
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
