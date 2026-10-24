"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  X,
  Sparkles,
  HelpCircle,
  CreditCard,
  Shield,
  Zap,
  ChevronDown,
  ArrowRight,
  ChevronUp,
  Loader2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { MOCK_FAQS } from "@/lib/mock-data";
import { PricingPlan } from "@/types";
import { useToast } from "@/components/shared/toast";

// Actual plan configurations matching backend subscriptions service (Phase 9 — Layer A & B)
const ACTIVE_PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Explorer",
    badge: "Current Active Tier",
    description: "Standard individual tier with server-enforced quotas and full citation verification.",
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      { name: "Up to 20 PDF documents", included: true },
      { name: "100 AI questions per month", included: true },
      { name: "Max 10 MB file size per document", included: true },
      { name: "50 MB total encrypted storage", included: true },
      { name: "Page-level citation previews & jump", included: true },
      { name: "Deterministic text chunking & pgvector", included: true },
      { name: "Persistent conversation history", included: true },
      { name: "Unlimited questions & high-speed queue", included: false },
      { name: "1 GB expanded storage budget", included: false },
    ],
    ctaText: "Current Active Tier",
    note: "Default tier for all authenticated accounts",
  },
  {
    id: "pro",
    name: "Professional",
    badge: "Most Popular",
    description: "Expanded limits for researchers, legal teams, students, and knowledge workers.",
    monthlyPrice: 20,
    annualPrice: 16,
    isPopular: true,
    features: [
      { name: "Up to 100 PDF documents", included: true },
      { name: "1,000 AI questions per month", included: true },
      { name: "Max 100 MB file size per document", included: true },
      { name: "1 GB total encrypted storage", included: true },
      { name: "Page-level citation previews & jump", included: true },
      { name: "Deterministic text chunking & pgvector", included: true },
      { name: "Persistent conversation history & export", included: true },
      { name: "Priority vector retrieval queue", included: true },
      { name: "Multi-document comparative analysis", included: false },
    ],
    ctaText: "Upgrade to Professional",
    note: "Automated Stripe billing with monthly or annual intervals",
  },
  {
    id: "enterprise",
    name: "Enterprise Team",
    badge: "Scale & Security",
    description: "Dedicated infrastructure, custom retrieval pipelines, and team workspaces.",
    monthlyPrice: 99,
    annualPrice: 79,
    features: [
      { name: "Up to 10,000 documents & 100 GB storage", included: true },
      { name: "100,000 questions per month", included: true },
      { name: "Up to 500 MB file size limit", included: true },
      { name: "Deep semantic reranking & citations", included: true },
      { name: "Team collaboration & role permissions", included: true },
      { name: "SOC 2 Type II & HIPAA compliance docs", included: true },
      { name: "Custom OCR & parsing fine-tuning", included: true },
      { name: "Dedicated 24/7 technical support", included: true },
      { name: "Custom API key routing", included: true },
    ],
    ctaText: "Contact Sales",
    note: "Custom enterprise licensing agreements",
  },
];

function PricingPageInner() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [billingCycle, setBillingCycle] = React.useState<"monthly" | "annual">("monthly");
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const [isCheckingOut, setIsCheckingOut] = React.useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = React.useState(false);
  const [stripeConfigModalOpen, setStripeConfigModalOpen] = React.useState(false);
  const [stripeConfigMessage, setStripeConfigMessage] = React.useState<string>("");

  // Live user usage and plan state
  const [usageData, setUsageData] = React.useState<any>(null);
  const [isLoadingUsage, setIsLoadingUsage] = React.useState(true);

  // Check URL query parameters for Stripe payment redirect feedback
  const paymentStatus = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");

  React.useEffect(() => {
    async function loadUsage() {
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
        console.warn("[FolioMind Pricing] Could not fetch live usage:", err);
      } finally {
        setIsLoadingUsage(false);
      }
    }
    loadUsage();
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleManageBilling = async () => {
    try {
      setIsOpeningPortal(true);
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (res.status === 401) {
        window.location.href = "/sign-in?redirectUrl=/pricing";
        return;
      }

      if (res.status === 503) {
        setStripeConfigMessage(
          "Stripe Billing Portal requires active Stripe credentials (STRIPE_SECRET_KEY) in your environment."
        );
        setStripeConfigModalOpen(true);
        return;
      }

      if (!res.ok || !data.success) {
        toast({
          title: "Portal Access Error",
          description: data.error || "Unable to open billing portal.",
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
        description: err.message || "Failed to reach billing portal.",
        type: "error",
      });
    } finally {
      setIsOpeningPortal(false);
    }
  };

  const handleUpgradeClick = async (plan: PricingPlan) => {
    if (plan.id === "free") {
      if (!usageData?.isPro) {
        toast({
          title: "Active Tier",
          description: "You are currently on the Free Explorer tier (20 PDFs, 50MB storage, 100 questions/mo).",
          type: "info",
        });
      } else {
        toast({
          title: "Pro Subscription Active",
          description: "You currently have an active Professional plan. Use 'Manage Billing' to adjust your plan.",
          type: "info",
        });
      }
      return;
    }

    if (plan.id === "enterprise") {
      window.location.href = "mailto:sales@foliomind.com?subject=Enterprise%20Tier%20Inquiry";
      return;
    }

    // Professional Tier checkout initiation
    if (usageData?.isPro) {
      await handleManageBilling();
      return;
    }

    try {
      setIsCheckingOut(true);
      const interval = billingCycle === "annual" ? "year" : "month";

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: "pro",
          interval,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        window.location.href = "/sign-in?redirectUrl=/pricing";
        return;
      }

      if (res.status === 503) {
        setStripeConfigMessage(
          data.error ||
            "Stripe Checkout is ready in server code, but requires live Stripe API keys (STRIPE_SECRET_KEY, STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_PRO_ANNUAL) in .env.local to generate external checkout URLs."
        );
        setStripeConfigModalOpen(true);
        return;
      }

      if (!res.ok || !data.success) {
        toast({
          title: "Checkout Initiation Failed",
          description: data.error || "Unable to start checkout session.",
          type: "error",
        });
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({
        title: "Checkout Error",
        description: err.message || "Failed to initiate Stripe checkout.",
        type: "error",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <AppShell
      title="Plans & Pricing"
      description="Choose the right document intelligence tier for your workflow needs."
    >
      <div className="space-y-10 max-w-7xl mx-auto pb-12">
        {/* Payment Success or Cancelled Alert Banners */}
        {paymentStatus === "success" && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 flex items-start gap-3 shadow-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <div className="font-bold text-sm">Payment Received — Synchronizing Subscription</div>
              <p className="leading-relaxed text-emerald-800 dark:text-emerald-300">
                Your checkout session was completed with Stripe{sessionId ? ` (Session: ${sessionId.slice(0, 16)}...)` : ""}.
                Entitlements are updated securely via verified server webhooks. If your account does not reflect Pro immediately, please refresh in a few seconds.
              </p>
              <div className="pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.location.href = "/settings"}
                  className="text-xs h-7 border-emerald-300 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900"
                >
                  View Subscription Status in Settings
                </Button>
              </div>
            </div>
          </div>
        )}

        {paymentStatus === "cancelled" && (
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex items-start gap-3 shadow-sm">
            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <div className="font-bold text-sm">Checkout Cancelled</div>
              <p className="leading-relaxed text-amber-800 dark:text-amber-300">
                The checkout session was cancelled. No charges were made, and your account remains on the Free Explorer tier with active quota tracking.
              </p>
            </div>
          </div>
        )}

        {/* Header / Intro */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="outline" className="text-xs px-3 py-1 font-semibold">
            {usageData?.isPro ? "Active Tier: Professional" : "Active Tier: Free Explorer"}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Simple, Transparent Subscriptions
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            All plans include page citations, vector embeddings, and semantic document search. Upgrade anytime as your document library grows.
          </p>

          {/* Monthly / Annual Toggle */}
          <div className="inline-flex items-center gap-3 p-1 rounded-xl bg-slate-100 border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 mt-2">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billingCycle === "monthly"
                  ? "bg-white text-foreground shadow-xs dark:bg-slate-900"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle("annual")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === "annual"
                  ? "bg-white text-foreground shadow-xs dark:bg-slate-900"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Annual Billing</span>
              <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.2 text-[10px] font-bold dark:bg-emerald-950/60 dark:text-emerald-400">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ACTIVE_PRICING_PLANS.map((plan) => {
            const price =
              billingCycle === "annual" ? plan.annualPrice : plan.monthlyPrice;

            const isCurrentPlan =
              (plan.id === "free" && !usageData?.isPro) ||
              (plan.id === "pro" && usageData?.isPro);

            return (
              <Card
                key={plan.id}
                className={`relative flex flex-col justify-between ${
                  plan.isPopular
                    ? "border-primary ring-2 ring-primary/20 shadow-lg scale-[1.02] z-10"
                    : "border-slate-200/80 dark:border-slate-800"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge
                      variant={plan.isPopular ? "default" : "secondary"}
                      className="text-xs font-semibold px-3 py-0.5 shadow-sm"
                    >
                      {isCurrentPlan ? "Your Active Plan" : plan.badge}
                    </Badge>
                  </div>
                )}

                <CardHeader>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <CardDescription className="text-xs min-h-[36px]">
                    {plan.description}
                  </CardDescription>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">
                      ${price}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      / month {billingCycle === "annual" && price > 0 ? "(billed annually at $" + price * 12 + "/yr)" : ""}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Plan Features
                    </div>
                    <ul className="space-y-2.5 text-xs">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          {feat.included ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <span className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={
                              feat.included
                                ? "text-foreground font-medium"
                                : "text-muted-foreground/60 line-through"
                            }
                          >
                            {feat.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    {plan.id === "pro" && usageData?.isPro ? (
                      <Button
                        onClick={handleManageBilling}
                        disabled={isOpeningPortal}
                        variant="outline"
                        className="w-full text-xs font-semibold h-10 shadow-sm gap-2"
                      >
                        {isOpeningPortal ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CreditCard className="h-4 w-4 text-primary" />
                        )}
                        <span>Manage Subscription</span>
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleUpgradeClick(plan)}
                        disabled={isCheckingOut || (plan.id === "free" && !usageData?.isPro)}
                        variant={plan.isPopular ? "default" : "outline"}
                        className="w-full text-xs font-semibold h-10 shadow-sm gap-2"
                      >
                        {isCheckingOut && plan.id === "pro" ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Redirecting to Stripe...</span>
                          </>
                        ) : (
                          <span>
                            {isCurrentPlan ? "Current Plan" : plan.ctaText}
                          </span>
                        )}
                      </Button>
                    )}

                    {plan.note && (
                      <p className="text-[11px] text-center text-muted-foreground mt-2 leading-tight">
                        {plan.note}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Feature Comparison Matrix Table */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <h3 className="text-base font-bold text-foreground mb-4">
            Feature Comparison Matrix
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="py-3 px-4">Capability</th>
                  <th className="py-3 px-4 text-center">Free Explorer</th>
                  <th className="py-3 px-4 text-center font-bold text-primary">
                    Professional
                  </th>
                  <th className="py-3 px-4 text-center">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-3 px-4 font-medium">Document Limit</td>
                  <td className="py-3 px-4 text-center">20 PDFs</td>
                  <td className="py-3 px-4 text-center font-semibold text-primary">
                    100 PDFs
                  </td>
                  <td className="py-3 px-4 text-center">10,000 PDFs</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Monthly Questions</td>
                  <td className="py-3 px-4 text-center">100 / month</td>
                  <td className="py-3 px-4 text-center font-semibold text-primary">
                    1,000 / month
                  </td>
                  <td className="py-3 px-4 text-center">100,000 / month</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Total Encrypted Storage</td>
                  <td className="py-3 px-4 text-center">50 MB</td>
                  <td className="py-3 px-4 text-center font-semibold text-primary">
                    1 GB
                  </td>
                  <td className="py-3 px-4 text-center">100 GB</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Max Document Size</td>
                  <td className="py-3 px-4 text-center">10 MB</td>
                  <td className="py-3 px-4 text-center font-semibold text-primary">
                    100 MB
                  </td>
                  <td className="py-3 px-4 text-center">500 MB</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Page Citations &amp; Jump</td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Lakebase pgvector Search</td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Priority Retrieval Queue</td>
                  <td className="py-3 px-4 text-center text-muted-foreground">—</td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Accordion Section */}
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-foreground">
              Frequently Asked Questions
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Have questions about document embeddings, citations, or billing?
            </p>
          </div>

          <div className="space-y-3">
            {MOCK_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;

              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900 transition-all"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-4 text-left text-sm font-semibold text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-muted-foreground leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Stripe Configuration Modal (When Stripe credentials are not yet set in .env.local) */}
        <Dialog
          open={stripeConfigModalOpen}
          onOpenChange={(open) => !open && setStripeConfigModalOpen(false)}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <span>Stripe Billing Configuration</span>
              </DialogTitle>
              <DialogDescription>
                Server-side checkout integration status.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 my-2 text-xs">
              <div className="rounded-lg bg-blue-50 p-3.5 text-blue-900 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 space-y-2">
                <div className="font-semibold flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-primary shrink-0" />
                  <span>Phase 9 Layer B Server Ready</span>
                </div>
                <p className="text-[11px] leading-relaxed text-blue-800/90 dark:text-blue-300/90">
                  {stripeConfigMessage || "Stripe checkout endpoints and webhook handlers are fully implemented and verified. To process live payments, configure your Stripe API keys in .env.local."}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-mono text-[11px] space-y-1">
                <div className="text-muted-foreground font-sans font-semibold mb-1">
                  Required Environment Variables:
                </div>
                <div className="text-slate-700 dark:text-slate-300">STRIPE_SECRET_KEY=sk_test_...</div>
                <div className="text-slate-700 dark:text-slate-300">STRIPE_PRICE_PRO_MONTHLY=price_...</div>
                <div className="text-slate-700 dark:text-slate-300">STRIPE_PRICE_PRO_ANNUAL=price_...</div>
                <div className="text-slate-700 dark:text-slate-300">STRIPE_WEBHOOK_SECRET=whsec_...</div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="default"
                size="sm"
                onClick={() => setStripeConfigModalOpen(false)}
                className="w-full sm:w-auto"
              >
                Got It
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}

export default function PricingPage() {
  return (
    <React.Suspense
      fallback={
        <AppShell title="Plans & Pricing" description="Loading pricing plans...">
          <div className="flex items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </AppShell>
      }
    >
      <PricingPageInner />
    </React.Suspense>
  );
}