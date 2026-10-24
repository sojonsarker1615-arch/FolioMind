"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { X, Sparkles, Database, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./sidebar";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_USER } from "@/lib/mock-data";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { user, isLoaded, isSignedIn } = useUser();

  const userName =
    isLoaded && isSignedIn && user
      ? user.fullName || user.firstName || user.username || MOCK_USER.name
      : MOCK_USER.name;
  const userEmail =
    isLoaded && isSignedIn && user?.primaryEmailAddress
      ? user.primaryEmailAddress.emailAddress
      : MOCK_USER.email;
  const userImage =
    isLoaded && isSignedIn && user?.imageUrl
      ? user.imageUrl
      : undefined;

  // Close when pathname changes
  React.useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-2xl dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 animate-in slide-in-from-left duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200/80 dark:border-slate-800">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-primary to-blue-600 text-primary-foreground shadow-sm shadow-primary/20">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="font-bold text-base tracking-tight">
              <span>
                Folio<span className="text-primary">Mind</span>
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Core Workspace
            </div>
            {NAV_ITEMS.filter((i) => i.section === "workspace").map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-semibold">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Account &amp; Plans
            </div>
            {NAV_ITEMS.filter((i) => i.section === "account").map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Engine Status Card */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-foreground text-[11px] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                <span>RAG Engine Online</span>
              </span>
              <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                Gemini + Neon
              </Badge>
            </div>
            <Link href="/pricing" className="block mt-2">
              <Button size="sm" variant="outline" className="w-full text-xs h-7">
                View Subscription Plans
              </Button>
            </Link>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
          <Avatar name={userName} src={userImage} size="sm" />
          <div className="truncate text-left text-xs">
            <div className="font-semibold text-foreground truncate flex items-center gap-1.5">
              <span className="truncate">{userName}</span>
              {isSignedIn && (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0"
                  title="Authenticated session"
                />
              )}
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              {userEmail}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
