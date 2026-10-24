import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { ToastProvider } from "@/components/shared/toast";

export const metadata: Metadata = {
  title: "FolioMind — Document Assistant with Page Citations",
  description:
    "Ask natural language questions about your PDF documents and receive evidence-based answers with verified page citations.",
  keywords: [
    "PDF AI",
    "Document Assistant",
    "RAG",
    "Page Citations",
    "FolioMind",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className="h-full">
        <body className="h-full font-sans antialiased text-foreground bg-background">
          <ToastProvider>{children}</ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
