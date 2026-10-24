"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser, UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  CreditCard,
  Settings,
  Sparkles,
  ChevronRight,
  Database,
  Cpu,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_USER, MOCK_USAGE } from "@/lib/mock-data";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | null;
  section: "workspace" | "account";
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
    section: "workspace",
  },
  {
    label: "Document Vault",
    href: "/documents",
    icon: FileText,
    badge: null,
    section: "workspace",
  },
  {
    label: "AI Chat Engine",
    href: "/chat",
    icon: MessageSquare,
    badge: "RAG",
    section: "workspace",
  },
  {
    label: "Plans & Pricing",
    href: "/pricing",
    icon: CreditCard,
    badge: null,
    section: "account",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    badge: null,
    section: "account",
  },
];

export function Sidebar({ className }: { className?: string }) {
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

  const workspaceNav = NAV_ITEMS.filter((item) => item.section === "workspace");
  const accountNav = NAV_ITEMS.filter((item) => item.section === "account");

  return (
    <aside
      className={cn(
        "flex h-screen w-64 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5 border-b border-slate-200/80 dark:border-slate-800">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-blue-600 text-primary-foreground shadow-sm shadow-primary/25 group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center">
              <span className="font-bold text-base tracking-tight text-foreground">
                Folio<span className="text-primary">Mind</span>
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              AI Document Workspace
            </p>
          </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Core Workspace Section */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Core Workspace
          </div>
          {workspaceNav.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold shadow-sm dark:bg-primary/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-foreground dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      isActive
                        ? "text-primary"
                        : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200"
                    )}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.5 rounded tracking-wide",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Management & Account Section */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Account &amp; Plans
          </div>
          {accountNav.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold shadow-sm dark:bg-primary/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-foreground dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      isActive
                        ? "text-primary"
                        : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200"
                    )}
                  />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Engine Status & Plan Widget */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
        {/* Active Engine Indicator */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold text-foreground text-[11px] flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>RAG Engine Online</span>
            </span>
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 font-normal">
              Gemini + Neon
            </Badge>
          </div>
          <div className="text-[10px] text-muted-foreground flex items-center justify-between">
            <span>Free Explorer Tier</span>
            <Link href="/pricing" className="text-primary hover:underline font-medium">
              Upgrade
            </Link>
          </div>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
        <Link
          href="/settings"
          className="flex items-center justify-between rounded-xl p-2 hover:bg-slate-100 transition-colors dark:hover:bg-slate-800 group"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Avatar name={userName} src={userImage} size="sm" />
            <div className="truncate text-left">
              <div className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors flex items-center gap-1.5">
                <span className="truncate">{userName}</span>
                {isSignedIn && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0"
                    title="Authenticated with Clerk"
                  />
                )}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {userEmail}
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform group-hover:translate-x-0.5 shrink-0" />
        </Link>
      </div>
    </aside>
  );
}
