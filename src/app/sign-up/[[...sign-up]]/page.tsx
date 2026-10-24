"use client";

import * as React from "react";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { Sparkles, ArrowLeft, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 selection:bg-primary/20 selection:text-primary">
      {/* Top Header & Back Link */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to FolioMind Home</span>
        </Link>

        <Badge variant="outline" className="text-[10px] px-2 py-0.5">
          Clerk Authentication
        </Badge>
      </div>

      {/* Brand Header */}
      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">
            Folio<span className="text-primary">Mind</span>
          </span>
        </Link>
        <h1 className="text-lg font-bold text-foreground">Create your account</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Get started with document-grounded AI answers and page citations.
        </p>
      </div>

      {/* Clerk Sign Up Card Container */}
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <SignUp
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none border-0 bg-transparent p-4 sm:p-6",
                headerTitle: "text-foreground font-bold text-base",
                headerSubtitle: "text-muted-foreground text-xs",
                socialButtonsBlockButton:
                  "rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 transition-colors h-9",
                formButtonPrimary:
                  "bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-lg shadow-sm h-9",
                formFieldInput:
                  "rounded-lg border-slate-300 dark:border-slate-700 bg-background text-foreground text-xs h-9 focus:ring-2 focus:ring-primary/20",
                formFieldLabel: "text-xs font-semibold text-foreground",
                footerActionLink: "text-primary hover:underline font-semibold text-xs",
                identityPreviewText: "text-xs text-foreground",
                identityPreviewEditButtonIcon: "text-primary",
              },
            }}
            fallbackRedirectUrl="/dashboard"
            signInUrl="/sign-in"
          />
        </div>

        {/* Security badge note */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Encrypted session management powered by Clerk</span>
        </div>
      </div>
    </div>
  );
}
