# FolioMind

> An AI-powered PDF document assistant enabling users to upload documents, ask natural language questions, and receive evidence-based answers with verified page citations.

---

## Overview

FolioMind is built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui**. It provides a clean, premium SaaS user interface for document-grounded artificial intelligence.

### Current Status: Phase 1, Phase 2, Phase 3, Phase 4 & Phase 5 Complete
- **Phase 1:** Complete frontend application foundation with responsive layouts, 6 routes, working client navigation, realistic demo data, simulated PDF ingestion, and interactive page citation previews.
- **Phase 2:** Authentication, OAuth, and server-enforced access control via Clerk (`@clerk/nextjs` v7), edge middleware route protection, dedicated `/sign-in` and `/sign-up` pages, and server-side authorization utilities.
- **Phase 3:** Relational database architecture with PostgreSQL and Prisma 6 (`prisma@6.4.1`), normalized data models (`User`, `Document`, `Conversation`, `Message`, `ConversationDocument`, `UsageRecord`, `Subscription`), singleton database client, and Clerk-to-database user synchronization.
- **Phase 4:** PDF upload and private object storage with S3-compatible cloud storage (Neon Object Storage / AWS S3), server-side magic byte binary verification (`%PDF-`), user partition isolation, Prisma document metadata persistence, secure presigned download links, and live document library management.
- **Phase 5:** Page-aware PDF text extraction (`unpdf`), deterministic text chunking with page provenance, PostgreSQL persistence (`document_pages` and `document_chunks`), idempotent processing pipeline, and chunk inspection modal.

---

## Implemented Routes

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | **Landing Page** | Public marketing page with hero, interactive product citation preview, 6 feature cards, 3-step workflow, pricing preview, and dynamic auth state. |
| `/sign-in` | **Sign In** | Clerk authentication sign-in page with email/password and Google/GitHub OAuth. |
| `/sign-up` | **Sign Up** | Clerk authentication sign-up page with FolioMind design system branding. |
| `/dashboard` | **Workspace Dashboard** | Protected route: metrics summary, recent documents, recent conversations, quick upload/chat actions, and quota indicators. |
| `/documents` | **Document Library** | Protected route: document search, status filters (All, Ready, Pending, Processing, Failed), list & grid views, multi-selection, PDF upload, Process/Retry triggers, and chunk inspection modal. |
| `/chat` | **PDF Chat Workspace** | Protected route: conversation threads, source document switcher, message composer, suggested questions, and assistant responses with clickable citations. |
| `/pricing` | **Plans & Pricing** | Public route: monthly/annual billing toggle (20% discount), plan cards, full feature comparison matrix, and FAQ accordion. |
| `/settings` | **Settings** | Protected route: Profile synced with Clerk, Preferences, Appearance, Notifications, Security (active sessions & sign out), and Subscription. |

### API Routes

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/documents` | `GET` | Retrieves all documents owned by the authenticated user. |
| `/api/documents` | `POST` | Validates, uploads PDF to private S3 bucket, and persists record in PostgreSQL. |
| `/api/documents/[id]` | `GET` | Retrieves document metadata with strict ownership verification. |
| `/api/documents/[id]` | `DELETE` | Deletes document from both S3 object storage and PostgreSQL database. |
| `/api/documents/[id]/download` | `GET` | Generates a 1-hour presigned URL for secure download/preview. |
| `/api/documents/[id]/process` | `POST` | Triggers server-side PDF text extraction and deterministic chunking. |
| `/api/documents/[id]/chunks` | `GET` | Retrieves all text chunks and page provenance metadata for a document. |
| `/api/documents/[id]/pages` | `GET` | Retrieves all raw page-by-page text records for a document. |

---

## Getting Started
 
 ### Prerequisites
 - Node.js 18+ (tested with Node.js v22 LTS)
 - npm 9+
 
+### Environment Configuration
+Copy `.env.example` to `.env.local` and add your Clerk credentials:
+
+```bash
+cp .env.example .env.local
+```
+
+Required variables:
+```env
+NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
+CLERK_SECRET_KEY=sk_test_...
+NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
+NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
+NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
+NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
+```
+
+> **Note:** To enable Google & GitHub OAuth sign-in, activate the providers in your Clerk Dashboard under **Configure > Social Connections**.
+
 ### Installation & Run
 
 ```bash
 # Clone or navigate to the project directory
 cd foliomind
 
 # Install dependencies
 npm install
 
 # Start the Next.js development server
 npm run dev
 
 # Open in your browser
 http://localhost:3000
 ```
 
 ### Verification & Database Commands
 
 ```bash
 # Run TypeScript type check
 npm run typecheck
 
 # Run production build
 npm run build

 # Validate Prisma schema
 npm run db:validate

 # Generate Prisma Client types
 npm run db:generate

 # Push schema to configured PostgreSQL database
 npm run db:push

 # Run database migrations
 npm run db:migrate

 # Open Prisma Studio GUI
 npm run db:studio
 ```
 
 ---
 
 ## Architectural Roadmap
 
 - **Phase 1 (Completed):** Project Foundation & UI/UX
 - **Phase 2 (Completed):** Authentication, OAuth & Access Control (Clerk)
 - **Phase 3 (Completed):** Relational Database Architecture (PostgreSQL & Prisma)
 - **Phase 4 (Pending):** PDF Storage (UploadThing / AWS S3)
 - **Phase 5:** PDF Processing Pipeline (LangChain / PDF Parser / OpenAI Embeddings)
 - **Phase 6:** Vector Database & Retrieval (Pinecone)
 - **Phase 7:** AI Chat & RAG Engine (Vercel AI SDK)
 - **Phase 8:** Persistent Conversations & Workspace
 - **Phase 9:** Usage Limits & Stripe Subscriptions
 - **Phase 10:** Security, Automated Testing & QA
 - **Phase 11:** Production Deployment & Launch (Vercel)
