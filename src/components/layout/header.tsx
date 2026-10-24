"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";
import {
  Menu,
  Bell,
  Search,
  Plus,
  UploadCloud,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { MOCK_USER } from "@/lib/mock-data";
import { useToast } from "@/components/shared/toast";

interface HeaderProps {
  title: string;
  description?: string;
  onOpenMobileNav?: () => void;
  onOpenUploadDialog?: () => void;
}

export function Header({
  title,
  description,
  onOpenMobileNav,
  onOpenUploadDialog,
}: HeaderProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const notifications = [
    {
      id: "notif-1",
      title: "RAG Engine Active",
      description: "Google Gemini 2.5 & Neon pgvector cosine retrieval ready for queries.",
      time: "Live",
      read: false,
    },
    {
      id: "notif-2",
      title: "Phase 8 Multi-Turn Chat",
      description: "Conversation threads and citation provenance are automatically saved.",
      time: "2h ago",
      read: true,
    },
    {
      id: "notif-3",
      title: "Welcome to FolioMind",
      description: "Upload PDFs to explore evidence-grounded answers with page citations.",
      time: "1d ago",
      read: true,
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/documents?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full min-w-0 box-border items-center justify-between border-b border-slate-200/80 bg-white/95 pl-4 sm:pl-6 pr-4 sm:pr-6 lg:pr-8 backdrop-blur-md supports-[backdrop-filter]:bg-white/80 dark:border-slate-800 dark:bg-slate-900/90">
      {/* Left: Mobile menu toggle & Breadcrumbs */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 mr-2 sm:mr-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-9 w-9 shrink-0 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary"
          onClick={onOpenMobileNav}
          aria-label="Open mobile navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mb-0.5 truncate">
            <span className="shrink-0">Workspace</span>
            <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
            <span className="text-foreground font-semibold truncate">{title}</span>
          </div>
          {description && (
            <p className="hidden md:block text-xs text-muted-foreground truncate max-w-md">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Right: Search, Quick Actions, Notifications, User Account */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0 box-border">
        {/* Document Search Input */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden md:block w-40 lg:w-64 shrink-0"
        >
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search vault documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-8 pr-3 text-xs bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 focus-visible:bg-white dark:focus-visible:bg-slate-900"
          />
        </form>

        {/* Quick Action: Upload */}
        {onOpenUploadDialog ? (
          <Button
            size="sm"
            onClick={onOpenUploadDialog}
            variant="outline"
            className="hidden sm:inline-flex gap-1.5 h-8 text-xs font-medium border-slate-200 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          >
            <UploadCloud className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Upload PDF</span>
          </Button>
        ) : (
          <Link href="/documents" className="hidden sm:inline-block shrink-0">
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs font-medium border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
              <UploadCloud className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>Upload PDF</span>
            </Button>
          </Link>
        )}

        {/* Quick Action: New Chat */}
        <Link href="/chat" className="shrink-0">
          <Button
            size="sm"
            className="gap-1.5 h-8 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm shadow-primary/20 shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>New Chat</span>
          </Button>
        </Link>

        {/* Notifications Modal */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setNotificationsOpen(true)}
          className="relative h-9 w-9 shrink-0 text-slate-600 dark:text-slate-300"
          aria-label="View notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
          </span>
        </Button>

        {/* Clerk User Button */}
        <div className="flex items-center pl-2 pr-1 sm:pl-2.5 sm:pr-1.5 border-l border-slate-200 dark:border-slate-800 shrink-0">
          <Show when="signed-in">
            <div className="flex items-center justify-center">
              <UserButton
                appearance={{
                  elements: {
                    rootBox: "flex items-center justify-center shrink-0",
                    userButtonTrigger: "focus:outline-none focus:ring-2 focus:ring-primary/40 rounded-full",
                    avatarBox: "h-8 w-8 ring-2 ring-primary/20 hover:ring-primary/40 transition-all shrink-0",
                  },
                }}
              />
            </div>
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in" className="shrink-0 flex items-center justify-center" title="Sign In">
              <Avatar
                name={MOCK_USER.name}
                size="sm"
                className="ring-2 ring-primary/20 hover:ring-primary/40 transition-all cursor-pointer shrink-0"
              />
            </Link>
          </Show>
        </div>
      </div>

      {/* Notifications Dialog */}
      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-semibold">
                Notifications
              </DialogTitle>
              <Badge variant="secondary" className="text-xs">
                1 Unread
              </Badge>
            </div>
            <DialogDescription className="text-xs">
              System alerts, document processing updates, and workspace activity.
            </DialogDescription>
          </DialogHeader>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto my-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="py-3 px-1 flex items-start gap-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg transition-colors"
              >
                <div
                  className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                    !n.read ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"
                  }`}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-semibold text-foreground">
                      {n.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {n.time}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    {n.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-between items-center text-xs text-muted-foreground border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px]">System Status: Normal</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                toast({
                  title: "All Marked Read",
                  description: "Notifications updated.",
                  type: "info",
                });
                setNotificationsOpen(false);
              }}
              className="text-xs h-7 px-2"
            >
              Mark all as read
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
