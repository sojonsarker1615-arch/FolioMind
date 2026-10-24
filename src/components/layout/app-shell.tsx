"use client";

import * as React from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { MobileNav } from "./mobile-nav";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  onOpenUploadDialog?: () => void;
  noScroll?: boolean;
}

export function AppShell({
  title,
  description,
  children,
  onOpenUploadDialog,
  noScroll = false,
}: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50/50 dark:bg-slate-950 text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Persistent Desktop Sidebar */}
      <Sidebar className="hidden lg:flex shrink-0 shadow-sm" />

      {/* Accessible Mobile Drawer */}
      <MobileNav
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main App Container */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header
          title={title}
          description={description}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenUploadDialog={onOpenUploadDialog}
        />

        <main
          className={cn(
            "flex-1 min-w-0",
            noScroll
              ? "overflow-hidden flex flex-col"
              : "overflow-y-auto p-4 sm:p-6 lg:p-8"
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
