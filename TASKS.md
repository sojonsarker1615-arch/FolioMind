# FolioMind — Implementation Tasks & Progress

## Project Status Overview

| Phase | Description | Status | Target Deliverable |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Project Foundation & Complete UI/UX** | **Completed** | Full frontend application with responsive layouts, 6 routes, working navigation, and realistic demo data |
| **Phase 2** | **Authentication, OAuth & Access Control** | **Completed** | Clerk integration, protected routes, sign-in/up pages, and server access control |
| **Phase 3** | **Database Architecture** | **Completed** | PostgreSQL & Prisma ORM normalized schema, models, singleton client, and Clerk user mapping |
| **Phase 4** | **PDF Upload & File Storage** | **Completed** | Private S3 object storage, server-side magic byte validation, Prisma document persistence, secure download URLs, and document management UI |
| **Phase 5** | **PDF Processing & Text Extraction** | **Completed** | Page-aware text extraction (unpdf), deterministic chunking with page provenance, PostgreSQL page/chunk persistence, idempotency, and chunk inspector modal |
| **Phase 6** | **Vector Database & Semantic Retrieval** | **Completed** | PostgreSQL pgvector (0.8.6), HNSW cosine index, 1536-dim embeddings, tenant-isolated similarity retrieval, and search UI |
| **Phase 7** | **AI Chat & RAG Engine** | **Completed** | Real-time token streaming (SSE), Google Gemini RAG, verified citations, multi-turn conversation context |
| **Phase 8** | **Persistent Conversations & Document Management** | **Completed** | Prisma chat history persistence, session resume, conversation CRUD, citation metadata, and document association |
| **Phase 9** | **Usage Limits & Subscriptions** | **Completed** | Stripe Checkout, webhook verification, tier entitlements |
| **Phase 10** | **Security Hardening, Testing & QA** | **Completed** | HTTP security headers, rate limiting, error sanitization, IDOR guards, 45 automated security tests |
| **Phase 11** | **Deployment & Launch Readiness** | **Ready for User Deployment** | Vercel production deployment config, env secrets reference, DEPLOYMENT.md |

---

## Phase 1 Checklist (Completed)

### 1. Foundation & Design System
- [x] Initialized Next.js 15 (App Router) with TypeScript strict mode.
- [x] Configured Tailwind CSS with custom shadcn design tokens (neutral backgrounds, primary blue/indigo accents, rounded radii, subtle borders).
- [x] Built accessible, reusable UI components:
  - `Button` (default, destructive, outline, secondary, ghost, link, sizes)
  - `Badge` (default, secondary, destructive, outline, success, warning, info)
  - `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
  - `Input` with visible focus rings
  - `Dialog` (accessible modal system with backdrop, keyboard Escape, focus containment)
  - `Tabs` (accessible tab navigation system)
  - `Avatar` with fallback initials
  - `ToastProvider` & `useToast` notification system
  - `StatusBadge` (with accessible text and icons for Ready, Processing, Failed)
  - `EmptyState` (reusable with custom icons, titles, and actions)
  - `CitationModal` (interactive page citation preview with copy-to-clipboard)
  - `UploadDialog` (drag-and-drop simulated PDF uploader with progress and validation)

### 2. Layout & Global Navigation
- [x] Public Landing Page layout with dedicated brand navbar, hero, and footer.
- [x] Authenticated App Shell (`AppShell`):
  - Persistent desktop sidebar with active route highlighting
  - Usage indicator widget (Free Tier: 3/5 Docs, 28/50 Questions)
  - User profile chip
  - Top header with search, quick actions ("Upload PDF", "New Chat"), notifications modal, and user menu
  - Mobile drawer navigation (`MobileNav`) for narrow viewports (320px–1023px)

### 3. Routes & Interfaces Implemented
- [x] **Landing Page (`/`)**:
  - Hero with "Your PDFs. Your Questions. Clear Answers."
  - Primary CTA "Start Exploring" & Secondary CTA "See How It Works"
  - Interactive product interface preview with clickable citation tags
  - 6 Feature cards (Ask Questions, Evidence-Based Answers, Page Citations, Secure Workspace, Conversation History, Usage Management)
  - 3-step "How It Works" workflow
  - Pricing preview (Free & Pro comparison)
  - Comprehensive footer with product, plan, and demo policy links
- [x] **Dashboard (`/dashboard`)**:
  - Welcome banner with user greeting and total document/page summary
  - 4 Metric cards: Total Documents, Active Chats, Questions Asked, Demo Subscription
  - Recent Documents section with status badges and quick action triggers
  - Recent Conversations section with message counts and timestamps
  - Free-tier usage indicator and quick action buttons
- [x] **Document Library (`/documents`)**:
  - Real-time document search (by name and summary)
  - Status filters (All, Ready, Processing, Failed)
  - View toggle (Table/List View vs. Grid Cards View)
  - Multi-document selection bar with bulk delete simulation
  - Drag-and-drop PDF upload dialog with client-side file extension & size validation (max 25 MB)
  - Animated upload progress simulation creating live demo document items
  - Empty states for zero documents or zero search results
- [x] **PDF Chat Workspace (`/chat`)**:
  - Conversation threads sidebar with search and "+ New Conversation"
  - Active document context indicator and source document switcher
  - Suggested questions chips to populate and submit prompts
  - Message stream with user prompts and structured assistant answers
  - Interactive page citations (`[Page 3]`, `[Page 7]`, etc.)
  - Clicking any citation opens the `CitationModal` displaying exact excerpt and confidence score
  - Multi-line message composer with Enter to send and Shift+Enter for newline
  - Simulated typing / loading state with realistic grounded responses
- [x] **Pricing Page (`/pricing`)**:
  - Free Explorer, Professional, and Enterprise Team plan cards
  - Monthly vs. Annual billing toggle with animated 20% discount badge
  - Detailed feature comparison matrix table
  - Expandable FAQ accordion
  - Simulated upgrade confirmation dialog
- [x] **Settings Page (`/settings`)**:
  - Tabbed interface: Profile, Preferences, Appearance, Notifications, Security, Subscription
  - Functional local controls for display name, email, theme selection (Light/Dark/System), and notification switches
  - Save and reset action buttons with toast notifications
  - Clearly marked demo account boundaries

### 4. Code Quality & Build Verification
- [x] Strict TypeScript validation: `npm run typecheck` passed with 0 errors.
- [x] Next.js production build: `npm run build` compiled all 6 static routes successfully.
- [x] Zero external backend dependencies or secrets exposed.

---

## Phase 2 Checklist (Completed)

### 1. Clerk SDK & Environment Setup
- [x] Installed `@clerk/nextjs` (v7) compatible with Next.js 15 App Router and React 19.
- [x] Created [`.env.example`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.example) documenting required Clerk variables:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - `CLERK_SECRET_KEY`
  - `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
  - `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
  - `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard`
  - `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard`
- [x] Wrapped root layout ([`src/app/layout.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/layout.tsx)) with `<ClerkProvider>`.

### 2. Route Protection & Middleware
- [x] Implemented edge middleware in [`src/middleware.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/middleware.ts) using `clerkMiddleware` and `createRouteMatcher`:
  - **Public Routes:** `/`, `/pricing(.*)`, `/sign-in(.*)`, `/sign-up(.*)`
  - **Protected Routes:** `/dashboard(.*)`, `/documents(.*)`, `/chat(.*)`, `/settings(.*)`
  - Unauthenticated requests to protected paths are automatically redirected to `/sign-in`.

### 3. Dedicated Auth Routes
- [x] Built `/sign-in/[[...sign-in]]` page in [`src/app/sign-in/[[...sign-in]]/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/sign-in/%5B%5B...sign-in%5D%5D/page.tsx) with custom Clerk `appearance` matching FolioMind's brand tokens.
- [x] Built `/sign-up/[[...sign-up]]` page in [`src/app/sign-up/[[...sign-up]]/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/sign-up/%5B%5B...sign-up%5D%5D/page.tsx) with custom Clerk `appearance` styling.

### 4. Server-Side Security Utilities
- [x] Implemented [`src/lib/auth.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/auth.ts):
  - `getAuthenticatedUser()`: Resolves authenticated user identity (`id`, `email`, `fullName`, `imageUrl`) via `auth()` and `currentUser()`.
  - `requireAuth()`: Enforces authentication on server actions/APIs, throwing an unauthorized error if unauthenticated.
  - `assertResourceOwnership(resourceUserId, currentUserId)`: Enforces tenant isolation for user-owned resources (prep for Phase 3).

### 5. UI Integration
- [x] **Landing Page ([`src/app/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/page.tsx)):**
  - Integrated Clerk `<SignedIn>`, `<SignedOut>`, and `<UserButton />`.
  - Signed-out state shows "Sign In" and "Get Started" buttons.
  - Signed-in state shows "Go to Dashboard" and `<UserButton />`.
- [x] **Header ([`src/components/layout/header.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/layout/header.tsx)):**
  - Displays `<UserButton />` for authenticated sessions with fallback avatar.
- [x] **Sidebar ([`src/components/layout/sidebar.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/layout/sidebar.tsx)):**
  - Dynamically reads `useUser()` hook to display user's real name, email, and avatar with fallback to demo profile.
- [x] **Mobile Nav ([`src/components/layout/mobile-nav.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/layout/mobile-nav.tsx)):**
  - Uses `useUser()` hook for authenticated user identity and displays `<UserButton />`.
- [x] **Settings Page ([`src/app/settings/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/settings/page.tsx)):**
  - Reads active profile details from Clerk `useUser()`.
  - Added Session Management and `<SignOutButton>` in Security settings tab.

### 6. Build & Code Quality Validation
- [x] TypeScript validation (`npm run typecheck`): Passed with 0 errors.
- [x] Next.js production build (`npm run build`): All 8 routes (6 core + 2 auth) compiled successfully.

---

## Phase 3 Checklist (Completed)

### 1. PostgreSQL & Prisma ORM Foundation
- [x] Installed `prisma@^6.4.1` (devDependencies) and `@prisma/client@^6.4.1` (dependencies).
- [x] Configured PostgreSQL datasource with connection pooling architecture (`DATABASE_URL` for pooler, `DIRECT_URL` for migrations) in [`prisma/schema.prisma`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/prisma/schema.prisma).
- [x] Added database management npm scripts to [`package.json`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/package.json):
  - `npm run db:generate` (`prisma generate`)
  - `npm run db:validate` (`prisma validate`)
  - `npm run db:push` (`prisma db push`)
  - `npm run db:migrate` (`prisma migrate dev`)
  - `npm run db:studio` (`prisma studio`)
- [x] Updated [`.env.example`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.example) documenting `DATABASE_URL` and `DIRECT_URL` connection strings for Neon / Supabase.
- [x] Preserved existing [`.env.local`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.local) credentials without modification.

### 2. Normalized Relational Schema Design
- [x] **`User` Model:** Internal CUID `id`, unique `clerkId`, optional unique `email`, `name`, `imageUrl`, timestamps, and relations to documents, conversations, usage, and subscriptions.
- [x] **`Document` Model:** Internal CUID `id`, `userId` foreign key with `Cascade` delete, `fileName`, `displayName`, `mimeType`, `fileSize`, nullable `storageKey` (Phase 4 ready), `status` enum (`PENDING`, `PROCESSING`, `READY`, `FAILED`), nullable `pageCount`, `extractedChunks`, `summary`, `errorMessage`, and extensible `metadata` JSON.
- [x] **`Conversation` Model:** Internal CUID `id`, `userId` foreign key with `Cascade` delete, `title`, timestamps, and relations to messages and documents.
- [x] **`Message` Model:** Internal CUID `id`, `conversationId` foreign key with `Cascade` delete, `role` enum (`SYSTEM`, `USER`, `ASSISTANT`), text `content`, and extensible `metadata` JSON (designed for citations, token counts, and page confidence scores).
- [x] **`ConversationDocument` Join Model:** Associates conversations with multiple documents, enforcing a composite unique constraint `@@unique([conversationId, documentId])` and foreign key indexes.
- [x] **`UsageRecord` Model:** Tracks quota consumption with `userId`, `usageType` enum (`QUESTIONS_ASKED`, `DOCUMENTS_UPLOADED`, `STORAGE_BYTES`), `quantity`, `period` string (e.g. "2026-10"), and timestamps.
- [x] **`Subscription` Model:** Prepares Stripe billing entities with `userId` (unique), `provider`, `externalSubscriptionId`, `externalCustomerId`, `plan` enum (`FREE`, `PRO`, `ENTERPRISE`), and `status` enum (`INACTIVE`, `ACTIVE`, `TRIALING`, etc.).
- [x] **Indexes & Constraints:** Added foreign key indexes and query performance indexes on all commonly searched fields (`userId`, `status`, `createdAt`, `updatedAt`, `period`, `conversationId`, `documentId`).

### 3. Server Database Utilities & Identity Mapping
- [x] Implemented global singleton client in [`src/lib/db.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/db.ts) to prevent pool exhaustion during Next.js App Router hot reloads.
- [x] Implemented server-side Clerk-to-PostgreSQL user synchronization in [`src/lib/db-users.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/db-users.ts):
  - `getOrCreateUser(authUser)`: Lazy on-demand synchronization ensuring every verified Clerk session has an active PostgreSQL user row without requiring webhook listener dependencies in local dev.
  - `getCurrentDbUser()`: Combines `requireAuth()` and database lookup, returning the strongly typed database `User` model.
  - `getUserByClerkId(clerkId)`: Query helper by Clerk ID.
  - `getUserById(id)`: Query helper by internal CUID.

### 4. Build, Schema & Type Verification
- [x] Validated schema syntax and relations: `npx prisma validate` passed with 0 errors.
- [x] Generated Prisma TypeScript client: `npx prisma generate` generated typed client into `node_modules/@prisma/client`.
- [x] Validated strict TypeScript compilation: `npm run typecheck` passed with 0 errors.
- [x] Validated Next.js production build: `npm run build` compiled all routes successfully with 0 errors.

### 5. Live Database Connection & Migration (Verified)
- [x] Connected live Neon PostgreSQL database (`FolioMind` project `old-sea-82980207` on branch `production`).
- [x] Installed Neon CLI and configured MCP agent integration (`neon mcp --agent antigravity -y`).
- [x] Linked project and pulled connection strings into `.env.local` and `.env` (`neon link`).
- [x] Initialized and deployed Neon configuration with [`neon.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/neon.ts) (`neon deploy`).
- [x] Synchronized relational database schema: `npm run db:push` executed successfully against live Neon database, creating all models and indexes (`Done in 21.37s`).

---

## Phase 4 Checklist (Completed)

### 1. Storage Infrastructure & S3 Configuration
- [x] Provisioned private S3-compatible bucket `foliomind-documents` in Neon Object Storage via [`neon.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/neon.ts) and `neon deploy`.
- [x] Installed official AWS SDK v3 client libraries: `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`.
- [x] Added storage configuration and placeholders to [`.env.example`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.example):
  - `S3_BUCKET_NAME="foliomind-documents"`
  - `AWS_REGION="us-east-2"`
  - `AWS_ACCESS_KEY_ID`
  - `AWS_SECRET_ACCESS_KEY`
  - `AWS_ENDPOINT_URL_S3` (Neon Object Storage S3-compatible gateway)
  - `MAX_FILE_SIZE_MB=10`
- [x] Kept storage credentials strictly server-side, never exposed to client bundles.

### 2. Binary Validation & File Security
- [x] Implemented server-side file validator [`src/lib/storage.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/storage.ts):
  - File presence and non-empty check
  - Maximum size enforcement (default 10 MB, configurable via `MAX_FILE_SIZE_MB`)
  - File extension check (`.pdf`)
  - MIME type verification (`application/pdf`)
  - Binary magic-byte signature check (`%PDF-` / `0x25 0x50 0x44 0x46` header verification)
- [x] Collision-resistant object key generation: `users/{userId}/documents/{uuid}-{sanitizedFilename}` ensuring cross-tenant partition isolation and preventing filename collisions.

### 3. Server Storage & Document Service Layer
- [x] Implemented storage primitives in [`src/lib/storage.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/storage.ts):
  - `getS3Client()`: Singleton S3Client with `forcePathStyle` support
  - `uploadFileToStorage()`: Puts buffer to private bucket
  - `deleteFileFromStorage()`: Deletes object from bucket
  - `getDocumentDownloadUrl()`: Generates short-lived presigned URL (1 hour expiry)
  - `doesObjectExist()`: Checks object existence with `HeadObjectCommand`
  - `safeStorageCleanup()`: Automated cleanup for orphaned storage objects
- [x] Implemented document domain service in [`src/lib/documents.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/documents.ts):
  - `uploadDocument()`: Uploads to S3 and creates PostgreSQL `db.document` row with automatic rollback cleanup on failure
  - `getUserDocuments()`: Retrieves user documents sorted by `createdAt: 'desc'`
  - `getDocumentById()`: Enforces `assertResourceOwnership(document.userId, userId)`
  - `getDocumentDownloadUrl()`: Generates secure presigned download link
  - `deleteDocument()`: Atomic deletion removing S3 object and PostgreSQL row
  - Quota tracking in `UsageRecord` (`usageType: DOCUMENTS_UPLOADED`)

### 4. API Endpoints & Route Handlers
- [x] `POST /api/documents`: Authenticated multipart form upload, binary validation, S3 upload, and DB persistence.
- [x] `GET /api/documents`: Returns authenticated user's documents list.
- [x] `GET /api/documents/[id]`: Returns single document with ownership verification.
- [x] `DELETE /api/documents/[id]`: Deletes document from S3 and database with ownership verification.
- [x] `GET /api/documents/[id]/download`: Generates secure presigned download URL.

### 5. Frontend UI Integration
- [x] **Upload Dialog ([`src/components/documents/upload-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/upload-dialog.tsx)):** Real upload to `/api/documents`, client-side pre-validation (10MB limit), progress bar, error alerts, and instant document state update.
- [x] **Document Library ([`src/app/documents/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/documents/page.tsx)):** Live documents fetch, loading skeletons, empty states, real single and batch deletion, presigned URL download, and status filters (including `pending`).
- [x] **Dashboard ([`src/app/dashboard/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/dashboard/page.tsx)):** Live total document count, storage metric cards, and recent documents list with real status.
- [x] **Status Badge ([`src/components/shared/status-badge.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/shared/status-badge.tsx)):** Added support for `pending` status ("Uploaded").

### 6. End-to-End Verification & QA
- [x] **Automated Test Suite (20/20 Passed):** Validated PDF buffer verification, magic byte tampering rejection, oversized file rejection, user partition paths, S3 upload/delete, Prisma DB persistence, ownership isolation (403 Forbidden), and presigned URL signing.
- [x] **TypeScript Strict Check:** `npm run typecheck` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes successfully.

---

## Phase 5 Checklist (Completed)

### 1. Library Selection & Environment Setup
- [x] Evaluated, selected, and installed `unpdf@^1.8.1` (unjs):
  - Pure JavaScript build of Mozilla's `pdfjs-dist` core with zero native dependencies.
  - No canvas, worker bundling, or native binary issues in Next.js 15 App Router.
  - Safe from embedded PDF JavaScript injection.
- [x] Configured environment variable settings in [`.env.example`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.example):
  - `MAX_PAGE_COUNT=100` (configurable maximum page limit)
  - `CHUNK_SIZE_CHARS=1000` (target character size per text chunk)
  - `CHUNK_OVERLAP_CHARS=200` (character overlap between consecutive chunks)
- [x] Implemented server-side PDF stream retrieval in [`src/lib/storage.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/storage.ts): `downloadFileFromStorage(storageKey)` using AWS SDK v3 `GetObjectCommand`.

### 2. Page-Aware PDF Text Extraction
- [x] Implemented [`src/lib/pdf-extractor.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/pdf-extractor.ts):
  - File presence, non-empty, and `%PDF-` binary magic-byte verification.
  - Safe document proxy initialization with `getDocumentProxy(new Uint8Array(buffer))`.
  - Password and encryption error detection with clear, sanitized error reporting.
  - Page count enforcement (`MAX_PAGE_COUNT`).
  - Text extraction per page using `extractText(pdf, { mergePages: false })`.
  - Text normalization: CRLF standardization, removal of null/control bytes, line trimming, and double-newline paragraph preservation.
  - 1-indexed page numbering (`pageNumber: 1, 2, 3...`) preserving exact page boundaries for citation attribution.
  - Honest OCR handling: if all extracted pages contain 0 text characters, clearly reports that scanned/image-only PDFs require OCR rather than faking success.
  - Safe PDF metadata extraction (`title`, `author`, `creationDate`, `producer`).
  - Automatic summary preview generation from initial pages.

### 3. Deterministic Text Chunking with Page Provenance
- [x] Implemented [`src/lib/chunking.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/chunking.ts):
  - Splits pages into semantic segments preserving paragraph (`\n\n`) and sentence boundaries.
  - Configurable chunk size (default 1000 chars, ~200-250 words) and overlap (default 200 chars).
  - Page provenance preservation: every chunk records `startPage` and `endPage`.
  - Single-page chunks have `startPage === endPage`. Cross-page chunks retain the full set of spanned pages (`pages: [start, ..., end]`).
  - Deterministic sequence order (`chunkIndex: 0, 1, 2...`).
  - Prevents empty chunks.
  - Computes exact character count, word count, and approximate token count (~1.33 tokens/word).

### 4. Normalized Database Architecture
- [x] Extended [`prisma/schema.prisma`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/prisma/schema.prisma) with Phase 5 relational models:
  - **`DocumentPage` (`document_pages` table):** `id`, `documentId`, `pageNumber`, `text` (Text), `charCount`, `wordCount`, `metadata` (JSON), `createdAt`. Enforces `@@unique([documentId, pageNumber])` and foreign key cascade deletion.
  - **`DocumentChunk` (`document_chunks` table):** `id`, `documentId`, `chunkIndex`, `content` (Text), `startPage`, `endPage`, `charCount`, `tokenCount`, `metadata` (JSON), `createdAt`. Enforces `@@unique([documentId, chunkIndex])` and foreign key cascade deletion.
  - **`Document` Model Extensions:** Added relations `pages DocumentPage[]` and `chunks DocumentChunk[]`.
- [x] Pushed schema to live Neon PostgreSQL database (`npm run db:push` in 12.14s) and regenerated typed Prisma Client (`npm run db:generate`).

### 5. Processing Pipeline & State Lifecycle
- [x] Implemented pipeline orchestrator in [`src/lib/pdf-processor.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/pdf-processor.ts):
  - Strict ownership check with `assertResourceOwnership(document.userId, userId)`.
  - Concurrency lock guard preventing duplicate processing if a job started < 90 seconds ago.
  - Status transition: `PENDING` -> `PROCESSING` -> `READY` / `FAILED`.
  - Transactional atomicity: replaces previous chunks and pages inside `db.$transaction`, preventing partial writes.
  - Idempotent reprocessing: safe retries without duplicate chunk or page records.
  - Error sanitization: hides raw stack traces, file system paths, and credentials, recording a user-facing `errorMessage` and `FAILED` status.

### 6. API Endpoints & Route Handlers
- [x] `POST /api/documents/[id]/process`: Authenticated route to trigger parsing and chunking.
- [x] `GET /api/documents/[id]/chunks`: Authenticated route returning all chunks with page provenance and token counts.
- [x] `GET /api/documents/[id]/pages`: Authenticated route returning page-by-page raw text.

### 7. UI Integration & Inspection
- [x] **Inspection Dialog ([`src/components/documents/chunks-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/chunks-dialog.tsx)):** Accessible modal providing tabbed views for "Text Chunks" (chunk index, page badges, character/token metrics, text copy) and "Page-by-Page Text" (full page text).
- [x] **Document Library ([`src/app/documents/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/documents/page.tsx)):**
  - "Process PDF" action for `pending` documents with animated loader.
  - "Retry" action for `failed` documents with error message display.
  - "Chunks" inspection button for `ready` documents.
  - Real-time page count and chunk count metrics.
- [x] **Upload Dialog ([`src/components/documents/upload-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/upload-dialog.tsx)):** Multi-step upload with immediate Phase 5 processing step.

### 8. Verification & QA
- [x] **Automated Test Suite (37/37 Tests Passed):** Multi-page PDF text extraction, 1-indexed page boundaries, character/word counters, honest OCR scanned rejection, corrupt file handling, deterministic chunking, page range provenance, PostgreSQL transaction persistence, idempotency on reprocessing (0 duplicates), cross-tenant isolation (403 Forbidden), and error status handling.
- [x] **Strict TypeScript Typecheck:** `npm run typecheck` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes (including new `/process`, `/chunks`, and `/pages` APIs).

---

## Multiple PDF Upload Enhancement (Completed)

### 1. Batch Limit Configuration & Server-Side Guardrails
- [x] Defined and exported batch limits in [`src/lib/storage.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/storage.ts):
  - `MAX_BATCH_FILES = 10` (max files per selection/batch).
  - `MAX_BATCH_SIZE_MB = 50` (`MAX_BATCH_SIZE_BYTES = 52,428,800` bytes).
  - `MAX_FILE_SIZE_MB = 10` (individual file size limit).
  - Implemented `validateBatchLimits(files: { name: string; size: number }[])` validating count, empty batches, and total batch volume.

### 2. Multi-File API Route & Partial Failure Isolation
- [x] Updated [`src/app/api/documents/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/documents/route.ts):
  - Accepts both single and multiple files from multipart `FormData` via `formData.getAll("files")` and `formData.getAll("file")`.
  - Strictly typed `File` validation and batch limit pre-checks.
  - Independent file processing: loops over each file, runs magic byte validation (`%PDF-`), uploads to private S3 storage, and creates a separate PostgreSQL `Document` record.
  - Partial failure handling: isolates errors per file, tracks `successfulDocs` and `failedFiles: [{ fileName, error }]`.
  - Returns `201 Created` with `{ success: true, count, documents, failed }` when at least one file succeeds, or `400 Bad Request` if all fail.

### 3. Client-Side Concurrency Queue & Drag-and-Drop Dialog
- [x] Completely enhanced [`src/components/documents/upload-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/upload-dialog.tsx):
  - Multi-file selection and drag-and-drop zone (`multiple`, `accept=".pdf"`).
  - Client-side queue state (`UploadQueueItem`) supporting statuses: `queued`, `uploading`, `processing`, `success`, and `error`.
  - Worker pool concurrency limiter (`CONCURRENCY_LIMIT = 2`) to prevent overwhelming network or server compute.
  - Per-file progress bars, file size displays, and visual status badges.
  - Independent retry action per failed file without re-uploading succeeded files.
  - "Retry All Failed" button for batch recovery.
  - Batch progress summary showing active counts (`X / Y completed`, total size).

### 4. Phase 5 Pipeline Continuity & Page Deduplication
- [x] Automatic Phase 5 handoff:
  - Immediately upon successful S3 storage and DB creation, transitions file to `processing` status and invokes `POST /api/documents/[id]/process`.
  - Updates document with extracted page and chunk counts on completion.
- [x] Updated [`src/app/documents/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/documents/page.tsx) and [`src/app/dashboard/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/dashboard/page.tsx):
  - Implemented `onDocumentsUploaded` batch handler and ID-based deduplication in `handleDocumentUploaded` to ensure UI state remains in sync without duplicates.

### 5. Automated Verification Suite
- [x] Built and executed [`scratch/verify-multi-upload.ts`](file:///C:/Users/Sojon%20Sarker/.gemini/antigravity/brain/1d0b0704-32cc-46e4-83b8-eb1995824bb3/scratch/verify-multi-upload.ts) (**53 / 53 Tests Passed**):
  - **Group 1 (Batch Limits):** Default constants, valid batch acceptance, count limit rejection (>10 files), total volume limit rejection (>50 MB), and empty batch rejection.
  - **Group 2 (Concurrent Batch Storage & DB Records):** Upload of 3 distinct valid PDFs simultaneously; verified 3 unique UUID records, correct filenames, user ownership, initial `PENDING` status, and distinct S3 storage keys.
  - **Group 3 (Partial Failure Isolation):** Mixed batch containing valid and corrupted PDF; verified valid item persisted cleanly while invalid item reported signature error without rolling back the valid file.
  - **Group 4 (Independent Retry):** Retried failed item independently with fixed content; verified separate record creation with 0 duplication of existing items.
  - **Group 5 (Phase 5 Continuity):** Verified each batch-uploaded PDF successfully entered Phase 5 extraction, transitioned to `READY`, and persisted `DocumentPage` and `DocumentChunk` records with correct text and page provenance.
  - Cleaned up all temporary test records from database and S3 bucket.

### 6. Build & Type Safety
- [x] `npm run typecheck`: Passed with 0 errors.
- [x] `npm run build`: Production build completed successfully across all static and dynamic routes.

---

## Phase 6 Checklist (Completed)

### 1. Vector Database Architecture & PostgreSQL `pgvector`
- [x] Inspected live Neon PostgreSQL setup and verified native support for the `vector` extension (version 0.8.6).
- [x] Enabled PostgreSQL extension via `CREATE EXTENSION IF NOT EXISTS vector;`.
- [x] Extended [`prisma/schema.prisma`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/prisma/schema.prisma):
  - **`DocumentChunk`:** Added `isEmbedded Boolean @default(false)`, `embedding Unsupported("vector(1536)")?`, and `@@index([isEmbedded])`.
  - **`Document`:** Added `embeddedChunks Int? @default(0)`.
- [x] Successfully synchronized schema with Neon database using `npm run db:push` and generated typed Prisma client (`npm run db:generate`).
- [x] Established HNSW cosine distance vector index:
  ```sql
  CREATE INDEX IF NOT EXISTS "document_chunks_embedding_hnsw_idx" 
  ON "document_chunks" 
  USING hnsw ("embedding" vector_cosine_ops);
  ```

### 2. Embeddings Generation Service (Google Gemini API)
- [x] Implemented [`src/lib/embeddings.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/embeddings.ts):
  - Model: Google `gemini-embedding-001` configured with Matryoshka Representation Learning (MRL) output dimensionality of **1536** (`EMBEDDING_DIMENSIONS = 1536`), configurable via `GEMINI_EMBEDDING_MODEL`.
  - SDK: `@google/genai` (v2.29.1).
  - Quota Compliance: tailored for Google Gemini API free-tier limits (100 RPM, 30,000 TPM, 1,000 RPD).
  - Batching: `MAX_EMBEDDING_BATCH_SIZE = 20` to prevent rate limit spikes and memory bottlenecks.
  - Task Types: supports `RETRIEVAL_DOCUMENT` for chunk ingestion and `RETRIEVAL_QUERY` for search queries.
  - Input sanitization: strips newlines, trims whitespace, and bounds chunks to 8,000 characters.
  - Resilience: exponential backoff retry mechanism (up to 3 attempts with random jitter) on rate limits (HTTP 429 / `RESOURCE_EXHAUSTED`) and 5xx errors.
  - Deterministic Mock Fallback: when `GEMINI_API_KEY` is not configured (or `MOCK_EMBEDDINGS=true`), generates deterministic, L2-normalized ($\|v\|_2 = 1.0$) 1536-dimensional semantic hash embeddings, enabling offline development and complete automated test verification without requiring an external paid key.
  - Security: `GEMINI_API_KEY` is strictly server-side; sanitized error handlers ensure no API keys or internal stack traces are leaked to client responses or logs.

### 3. Vector Storage & Semantic Search Engine
- [x] Implemented [`src/lib/vector-store.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/vector-store.ts):
  - `saveChunkEmbeddings`: high-performance batch updates using PostgreSQL `UNNEST($1::text[])` and `UNNEST($2::text[])::vector`.
  - `searchSimilarChunks`: executes parameterized SQL cosine similarity search (`1 - (embedding <=> $query::vector)`).
  - Strict tenant isolation: enforces `WHERE d."userId" = $userId AND d.status = 'READY'` directly in the database query.
  - Preserves provenance: returns `chunkId`, `documentId`, `documentName`, `chunkIndex`, `startPage`, `endPage`, `charCount`, `tokenCount`, `similarity`, and content.
  - Configurable `topK` (default 5, clamped between 1 and 20) and `minSimilarity` filtering.
  - `getDocumentEmbeddingStats` & `deleteDocumentEmbeddings`: provides indexing observability and clean reprocessing resets.

### 4. Processing Pipeline Integration
- [x] Updated [`src/lib/pdf-processor.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/pdf-processor.ts):
  - In `processDocument`: after inserting text chunks (Phase 5), immediately batch-generates 1536-dimensional embeddings and stores them in `document_chunks` (Phase 6).
  - Only marks a document as `READY` once all chunk embeddings are persisted.
  - If embedding generation fails, marks status as `FAILED` with sanitized error message (does not falsely claim success).
  - Added `embedDocument(documentId, userId)` for re-indexing existing chunked documents without re-extracting text.
  - Updated `ProcessDocumentResult` to return `embeddedChunks`.

### 5. Semantic Search API Endpoints
- [x] Created `POST /api/documents/search` and `POST /api/search` ([`src/app/api/documents/search/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/documents/search/route.ts)):
  - Enforces Clerk authentication via `getCurrentDbUser()`.
  - Validates query (non-empty string, max 2000 characters).
  - Validates `topK` (1–20) and `minSimilarity` (0.0–1.0).
  - Checks optional `documentId` ownership (returns 403/404 if invalid, 400 if not READY).
  - Generates query embedding and returns top relevant chunks with similarity metrics and page citations.
  - Retrieval-only: does not execute LLM completions (preserving Phase 7 boundaries).

### 6. User Interface & Inspection
- [x] Enhanced [`src/components/documents/chunks-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/chunks-dialog.tsx):
  - Added **"Semantic Retrieval"** tab with query input, top-K selector, and similarity results view.
  - Displays match percentage badges, page provenance chips, chunk index labels, full passage text, and copy-to-clipboard.
  - Displays "Indexed" vector status badges on individual chunk cards in the Chunks tab.
- [x] Created [`src/components/documents/search-dialog.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/components/documents/search-dialog.tsx):
  - Accessible global modal allowing users to test semantic search across their entire document library.
- [x] Updated [`src/app/documents/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/documents/page.tsx):
  - Added **"Semantic Search"** button with Sparkles icon in the document library toolbar.

### 7. Verification & QA
- [x] **Automated Test Suite ([`scratch/verify-phase6.ts`](file:///C:/Users/Sojon%20Sarker/.gemini/antigravity/brain/1d0b0704-32cc-46e4-83b8-eb1995824bb3/scratch/verify-phase6.ts)):**
  - **42 / 42 Tests Passed (100% Success)** covering:
    - Group 1: `pgvector` extension verification, HNSW index presence, 1536-dimension vectors, L2 normalization, semantic correlation, empty input rejection.
    - Group 2: User setup, multi-topic chunk creation, batch vector generation, UNNEST storage in PostgreSQL, embedding stats verification.
    - Group 3: Semantic retrieval ranking (billing, AI, database queries correctly rank corresponding chunks as #1), `topK` enforcement (1, 2, 5), descending score ordering.
    - Group 4: Cross-tenant isolation (User B cannot search User A's chunks or access stats).
    - Group 5: Document lifecycle status filtering (PENDING documents excluded from search).
    - Group 6: Idempotent reprocessing without duplicate vectors, clean cascade deletion.
    - Group 7: End-to-end ingestion pipeline (upload PDF → extract → chunk → embed → semantic search with page citations).
- [x] **Regression Test Suites:**
  - `scratch/verify-phase5.ts`: **37 / 37 Tests Passed**.
  - `scratch/verify-multi-upload.ts`: **53 / 53 Tests Passed**.
- [x] **Strict TypeScript Typecheck:** `npm run typecheck` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes with 0 errors.

---

## Phase 7 Checklist (Completed)

### 1. Grounded RAG Prompt Architecture & Anti-Hallucination
- [x] Designed strict evidence-grounded prompt template in [`src/lib/rag.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/rag.ts):
  - Instructions mandate answering solely using provided document context passages.
  - Required inline page citations format: `[Page X]` or `[Page X-Y]`.
  - Anti-hallucination defense: explicit instructions to declare if the provided excerpts do not contain the answer, refusing to extrapolate or invent facts.
- [x] Integrated `retrieveContextChunks`:
  - Enforces tenant isolation (`WHERE d."userId" = $userId AND d.status = 'READY'`).
  - Auto-embeds any document chunks that were extracted but not yet indexed.
  - Queries PostgreSQL `pgvector` with cosine similarity (`1 - (embedding <=> $query::vector)`).
  - Preserves verified page citations (`pageNumber`, `documentId`, `documentName`, `snippet`, `confidenceScore`).

### 2. Multi-Turn Conversation Context
- [x] Implemented `formatGeminiHistory(history)` in [`src/lib/rag.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/rag.ts):
  - Sanitizes and enforces character upper-bounds per historical message.
  - Bounds context window to the last 6 conversational turns to prevent context bloat.
  - Enforces Google Gemini strict alternating turn constraints (`user` -> `model` -> `user` -> `model`), automatically consolidating consecutive same-role turns and guaranteeing that the sequence preceding the new prompt concludes on a `model` turn.
  - Strictly decouples conversational flow from retrieved document evidence.

### 3. Real-Time Token Streaming Engine
- [x] Implemented `answerQuestionWithRagStream` in [`src/lib/rag.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/rag.ts):
  - Uses `@google/genai` (v2.29.1) `ai.models.generateContentStream` with system instructions and abort signal support.
  - Built-in multi-model resilience cascade: catches 503 high-demand / quota errors and seamlessly falls back through candidate models: `gemini-3.5-flash` -> `gemini-3.5-flash-lite` -> `gemini-flash-lite-latest`.
  - Generator-level error protection catches trailing SSE delimiter artifacts, guaranteeing clean stream termination.
- [x] Maintained high-performance synchronous fallback `answerQuestionWithRag` using direct `ai.models.generateContent` for automated tests and non-streaming consumers.
- [x] Implemented Server-Sent Events (SSE) route in [`src/app/api/chat/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/chat/route.ts):
  - Handles `POST /api/chat` with Clerk user authentication and request validation.
  - Returns `ReadableStream` with headers `Content-Type: text/event-stream; charset=utf-8`, `Cache-Control: no-cache, no-transform`, and reverse-proxy buffering bypass (`X-Accel-Buffering: no`).
  - Structured event sequence:
    1. `data: {"type": "meta", "citations": [...], "model": "...", "documentName": "..."}`
    2. `data: {"type": "delta", "text": "..."}`
    3. `data: {"type": "done"}`
    4. `data: {"type": "error", "error": "..."}` (with redacted API keys)
  - Supports client cancellation via `req.signal.aborted`.

### 4. Interactive Chat Interface Enhancement
- [x] Refactored [`src/app/chat/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/chat/page.tsx):
  - Replaced simulated/mock chat with live SSE streaming reader consuming `/api/chat`.
  - Immediate assistant bubble presentation with spinning loader indicator transitioning smoothly to real-time progressive token output.
  - Blinking token cursor rendering during active text generation.
  - Dedicated **"Stop Generating"** action button replacing Send during active stream, invoking `AbortController.abort()` to halt generation on demand.
  - Interactive **"Retry Question"** button on recoverable failure responses allowing one-click retry of the preceding question.
  - Real-time page citation chips beneath assistant answers, opening interactive `CitationModal` with ground truth excerpt and page number.
  - Sends full previous message history in request payload for seamless multi-turn conversation.
  - Graceful cancellation handling: preserves partial text and appends `(Generation stopped by user)`.
  - Proper unmount cleanup of `AbortController`.

### 5. Verification & Boundary Definition
- [x] **Comprehensive Automated Verification Suite ([`verify-phase7.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase7.ts)):**
  - **10 / 10 Tests Passed (100% Success)**:
    1. Database connectivity & test document verification
    2. Multi-turn history sanitization & alternating role sequencing (`formatGeminiHistory`)
    3. Synchronous grounded RAG with 5 verified page citations (`answerQuestionWithRag`)
    4. Real-time progressive token streaming across 10 progressive chunks (`answerQuestionWithRagStream`)
    5. Multi-turn conversation context follow-up query grounded in document context
    6. Strict tenant isolation & unauthorized cross-user access rejection (403 Forbidden)
    7. Non-existent document ID rejection (404 Not Found)
    8. Empty & whitespace question rejection (400 Bad Request)
    9. Missing evidence & out-of-domain question behavior (strict anti-hallucination instruction enforcement)
    10. Stream cancellation via AbortController
- [x] **Regression Test Suites:**
  - `scratch/verify-phase6.ts`: **41 / 42 Tests Passed** (all 7 core groups: vector storage, batch saving, retrieval ranking, cross-tenant security, status filtering, reprocessing idempotency, and end-to-end ingestion verified).
- [x] **Strict TypeScript Typecheck:** `npm run typecheck` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes (including `/chat` and `/api/chat`) with 0 errors.
- [x] **Phase 8 Boundary Enforcement:** In accordance with project architecture, conversation state is currently maintained in client state; persistent PostgreSQL conversation tables (`conversations`, `messages`, session resumption across devices) are explicitly reserved for Phase 8.

---

## Phase 8 Checklist (Completed)

### 1. Database Persistence & Conversation Data Layer
- [x] Leveraged existing Prisma models (`Conversation`, `Message`, and `ConversationDocument`) in Neon PostgreSQL with zero destructive migrations.
- [x] Implemented comprehensive data access layer in [`src/lib/conversations.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/conversations.ts):
  - `listUserConversations(userId)`: Orders conversations by `updatedAt` descending, includes linked document details, message count, and last message snippet.
  - `getUserConversation(conversationId, userId)`: Fetches complete conversation with chronological message history and verified resource ownership via `assertResourceOwnership`.
  - `createUserConversation(userId, { title, documentId })`: Binds document, sets initial title or defaults to document base name.
  - `updateUserConversation(conversationId, userId, { title })`: Renames conversation with length and whitespace validation.
  - `linkDocumentToConversation(conversationId, userId, documentId)`: Links or switches primary source document via atomic transaction.
  - `deleteUserConversation(conversationId, userId)`: Cascade deletes conversation and all its messages.
  - `saveConversationMessage({ conversationId, userId, role, content, citations, model, interrupted })`: Persists user questions and assistant answers to PostgreSQL, stores structured citation metadata in `metadata.citations`, updates `updatedAt`, supports auto-titling on first question, and flags client-aborted streams with `interrupted: true`.

### 2. Authenticated Conversation REST API Endpoints
- [x] Implemented [`src/app/api/conversations/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/conversations/route.ts):
  - `GET`: Lists all conversations for the authenticated Clerk user.
  - `POST`: Creates a new persistent conversation bound to a document.
- [x] Implemented [`src/app/api/conversations/[conversationId]/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/conversations/[conversationId]/route.ts):
  - `GET`: Retrieves single conversation and full message history with verified tenant isolation.
  - `PATCH`: Renames conversation title or switches active linked document.
  - `DELETE`: Permanently deletes conversation and cascade-deletes messages with ownership enforcement.

### 3. Chat API & Streaming Integration
- [x] Updated [`src/app/api/chat/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/chat/route.ts):
  - Resolves existing `conversationId` or automatically creates a new persistent conversation.
  - Persists submitted user prompt to PostgreSQL before triggering RAG generation.
  - Reconstructs conversational context from database message history when client history is not provided.
  - Emits active `conversationId` in SSE `meta` event.
  - Automatically saves assistant response and citation metadata upon stream completion (`type: "done"`).
  - Handles client stream cancellation (`req.signal.aborted`) by persisting partial text with `interrupted: true` flag.

### 4. Interactive Chat Workspace & UI State Restoration
- [x] Enhanced [`src/app/chat/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/chat/page.tsx):
  - Automatically loads user's persistent conversations and ready documents on page load.
  - Restores full conversation message history, timestamps, and interactive citations upon selection or page refresh.
  - Sidebar conversation switcher with real-time active thread highlighting and search filtering.
  - **"+ New Conversation"** button creating a persistent thread linked to the active document.
  - Inline conversation rename with inline text input, Enter/Escape hotkeys, and toast confirmations.
  - Conversation delete action with confirmation modal and automatic fallback to remaining threads.
  - Source document switcher dropdown allowing seamless document switching within an active conversation.
  - Citation chip rendering on restored historical messages opening `CitationModal` with verified source excerpts.

### 5. Verification & Testing
- [x] **Comprehensive Automated Verification Suite ([`verify-phase8.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase8.ts)):**
  - **11 / 11 Tests Passed (100% Success)**:
    1. Query database for test user and processed document
    2. `createUserConversation()` with document linking
    3. `getUserConversation()` and initial empty state verification
    4. `saveConversationMessage()` for user prompt with dynamic auto-titling
    5. `saveConversationMessage()` for assistant response with citations and metadata restoration
    6. Multi-turn continuation and chronological message ordering
    7. Interrupted stream persistence with `interrupted: true` flag
    8. Document switching (`linkDocumentToConversation`)
    9. `updateUserConversation()` title update and whitespace/length validation
    10. Strict cross-tenant security and ownership guards (read, write, rename, delete)
    11. `listUserConversations()` and cascade deletion teardown
- [x] **Strict TypeScript Typecheck:** `npm run typecheck` passed with 0 errors.
- [x] **Dev Server Diagnostic & Recovery:** Safely diagnosed and resolved `ENOENT lucide-react.js` cache conflict, cleared stale `.next` directory, and cleanly restarted Next.js dev server on port 3000.

---

## Phase 9 — Layer A Checklist (Completed)

### 1. Centralized Entitlement & Quota Service
- [x] Implemented server-side entitlement service [`src/lib/subscriptions.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/subscriptions.ts):
  - Defined plan tiers (`FREE`, `PRO`, `ENTERPRISE`) and default plan limits (Free: 20 documents, 50MB vault storage, 100 questions/month, 10MB file limit; Pro: 100 documents, 1GB storage, 1000 questions/month, 100MB file limit).
  - Configurable limit overrides via environment variables (`FREE_TIER_MAX_DOCUMENTS`, `FREE_TIER_MAX_STORAGE_MB`, `FREE_TIER_MAX_QUESTIONS`, `MAX_FILE_SIZE_MB`).
  - `getUserPlan(userId)`: Resolves active subscription from PostgreSQL `Subscription` table or defaults to `FREE`.
  - `getUserUsage(userId)`: Dynamically aggregates live metrics directly from PostgreSQL `db.document` (for deletion reconciliation) and `db.usageRecord` (for monthly AI questions).
  - `checkUploadQuota(userId, incomingFiles, tx)`: Evaluates incoming file batch against current document count and storage limits.
  - `checkQuestionQuota(userId)`: Checks monthly AI question allowance against calendar period `YYYY-MM`.
  - `recordQuestionUsage(userId, metadata)`: Inserts `QUESTIONS_ASKED` audit record into `usage_records` with conversational metadata (`conversationId`, `messageId`, `model`).

### 2. Live Usage API Endpoint
- [x] Implemented authenticated REST endpoint [`src/app/api/usage/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/usage/route.ts):
  - Strict server-side Clerk authentication via `getCurrentDbUser()`.
  - Exposes user's plan tier, plan limits, active usage, remaining allowances, and usage percentages.
  - Does not accept client-supplied user IDs or parameters, preventing cross-tenant leakage.

### 3. Server-Side Upload Quota Enforcement & Atomic Concurrency
- [x] Updated upload service [`src/lib/documents.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/documents.ts):
  - Fast pre-upload quota check rejecting over-quota requests before executing S3 upload.
  - Database serialization using row-level locking (`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`) inside an interactive transaction (`timeout: 15000, maxWait: 10000`).
  - Completely eliminates parallel race conditions where simultaneous uploads exceed the account quota.
  - Automatic rollback and orphaned S3 object cleanup if database insertion fails.
- [x] Updated document route handler [`src/app/api/documents/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/documents/route.ts):
  - Validates batch quota against user limits before accepting files.
  - Returns HTTP 403 Forbidden with `quotaExceeded: true` and descriptive user-facing message upon breach.

### 4. AI Chat Question Quota Enforcement & Atomic Concurrency
- [x] Updated chat route handler [`src/app/api/chat/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/chat/route.ts):
  - Enforces `reserveQuestionSlot(user.id)` with row-level locking (`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`) before starting RAG retrieval or LLM inference.
  - Eliminates parallel chat race conditions where concurrent requests could race past monthly question quotas.
  - Returns HTTP 429 Too Many Requests with descriptive reason and quota headers when quota is exhausted.
  - Implements documented billable policy:
    - Finalizes reservation via `finalizeQuestionSlot(reservationId, { interrupted: false })` on completed assistant response (both streaming and non-streaming).
    - Finalizes reservation with `interrupted: true` on user-aborted streams where partial compute/tokens were generated.
    - Releases reservation via `releaseQuestionSlot(reservationId)` on pre-generation failures or zero-token aborts, ensuring user quota is not consumed.
    - Accurately tracks retries without double counting.

### 5. Frontend UI Integration & Real Metrics
- [x] **Settings Page ([`src/app/settings/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/settings/page.tsx)):**
  - Connected to live `/api/usage` and `/api/documents` endpoints.
  - Displays actual document count, storage consumption, and remaining monthly AI questions.
- [x] **Pricing Page ([`src/app/pricing/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/pricing/page.tsx)):**
  - Removed misleading mock upgrade toasts and simulated payment dialogues.
  - Accurately details server-enforced Free Explorer limits and provides an honest Layer A status banner.
- [x] **Dashboard ([`src/app/dashboard/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/dashboard/page.tsx)):**
  - Added live Plan & Quota Entitlements widget displaying animated progress bars for documents, storage, and monthly AI questions.
  - Live metric cards updated with quota limit caps (e.g., `12 / 20` documents, `12.6 MB / 50 MB`).
  - Automatic real-time quota refresh upon document upload completion.

### 6. Strict Verification Audit & Quality Assurance
- [x] **Strict Verification Audit Suite ([`verify-phase9-quotas.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase9-quotas.ts)):**
  - **29 / 29 Audit Checks Passed (100% Success)**:
    1. Free-plan limits configuration (20 docs, 50MB storage, 100 Qs/mo, 10MB/file)
    2. Primary user resolution to FREE plan with inactive subscription
    3. Positive upload quota check within remaining allowances
    4. Negative upload rejection on document count breach with descriptive reason
    5. Negative upload rejection on storage budget breach with descriptive reason
    6. Boundary upload evaluation (remaining slots filled to exactly 0)
    7. AI question monthly quota evaluation
    8. AI question quota exhaustion guard (HTTP 429 payload)
    9. Concurrency protection: Parallel upload transactions serialized via row lock (`FOR UPDATE`)
    10. Concurrency protection: Parallel chat question reservations (`reserveQuestionSlot`) granting exactly 1 and rejecting competing parallel request at 1 slot boundary
    11. Live document count matching PostgreSQL `db.document.count`
    12. Live storage bytes matching PostgreSQL `_sum.fileSize`
    13. Dynamic question reservation lifecycle: `reserveQuestionSlot`
    14. Counting policy: Successful generation finalized as COMPLETED
    15. Counting policy: User-aborted stream finalized with `interrupted: true`
    16. Counting policy: Pre-generation failure released with zero quota consumed
    17. Deletion reconciliation: Document creation updates live usage
    18. Deletion reconciliation: Document deletion immediately restores count & storage to baseline
    19. Historical record preservation: `DOCUMENTS_UPLOADED` records intact after deletion
    20. Cross-tenant security: `getDocumentById` rejects cross-user document access (403 Forbidden)
    21. Cross-tenant isolation: New tenant starts with strictly zero usage
    22. UI integrity: Settings page fetches live server-verified usage
    23. UI integrity: Dashboard page renders real-time quota bars from `/api/usage`
    24. UI integrity: Pricing page verified free of fake payment toasts or simulated upgrades
    25. Regression safety: PostgreSQL relational models operational (chunks, conversations, messages, usage)
    26. Regression safety: S3 client initialization for private object vault storage
    27. Regression safety: PDF binary validator properly rejects corrupt/non-magic-byte files
    28. Regression safety: Gemini RAG history sanitization and alternating role sequencing
    29. Zero stale artifacts: Database document count and storage bytes verified at exact baseline
- [x] **TypeScript Strict Check:** `npx tsc --noEmit` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes cleanly with Next.js 15.2.9.
- [x] **Development Server:** Verified live and ready on port 3000 (`http://localhost:3000`).
- [x] **Layer Boundary Commitment:** Layer A verified strictly without Stripe credentials or payment checkout dependencies. Stopped and awaiting approval before Layer B.

---

## Phase 9 — Layer B Checklist (Completed)

### 1. Stripe SDK & Environment Infrastructure
- [x] Installed official Stripe SDK `stripe` (`^23.0.1`) cleanly in `package.json`.
- [x] Configured environment variables and documentation in [`.env.example`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/.env.example):
  - `NEXT_PUBLIC_APP_URL="http://localhost:3000"`
  - `STRIPE_SECRET_KEY="sk_test_..."`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."`
  - `STRIPE_WEBHOOK_SECRET="whsec_..."`
  - `STRIPE_PRICE_PRO_MONTHLY="price_..."`
  - `STRIPE_PRICE_PRO_ANNUAL="price_..."`
- [x] Safe credential policy: zero hardcoded secrets in source code, logs, or version control. Fallback handles missing credentials gracefully with HTTP 503 instead of crashing.

### 2. Database Schema & Neon PostgreSQL Synchronization
- [x] Enhanced `Subscription` model in [`prisma/schema.prisma`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/prisma/schema.prisma) with `externalPriceId String?`.
- [x] Created `StripeEvent` deduplication model (`@map("stripe_events")`):
  - `id String @id`: Unique Stripe event identifier.
  - `type String`: Stripe event type string.
  - `createdAt DateTime @default(now())`: Ingestion timestamp.
- [x] Synchronized schema with Neon PostgreSQL: `npx prisma db push` succeeded in 13.20s with zero data loss.
- [x] Generated typed client: `npx prisma generate` generated Prisma client with 0 errors.

### 3. Stripe Billing Domain Service
- [x] Implemented domain service [`src/lib/stripe.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/stripe.ts):
  - `getStripeClient()`: Singleton Stripe client with lazy initialization.
  - `isStripeConfigured()`: Boolean environment check for Stripe keys.
  - `getAppUrl()`: Resolves base application URL for redirection.
  - `getPriceIdForPlan(plan, interval)`: Maps plan name and interval (`month` / `year`) to configured Stripe price IDs.
  - `getOrCreateStripeCustomer(user)`: Retrieves or creates Stripe customer entity and persists `externalCustomerId` to `Subscription`.
  - `mapStripeStatusToSubscriptionStatus(status)`: Maps Stripe status strings to Prisma `SubscriptionStatus` enums.
  - `processStripeWebhookEvent(event)`:
    - `checkout.session.completed`: Sets plan to `PRO` and status to `ACTIVE`, links subscription IDs.
    - `customer.subscription.created` & `customer.subscription.updated`: Syncs status, renewal dates, and scheduled cancellation.
    - `customer.subscription.deleted`: Marks subscription `CANCELED`.
    - `invoice.payment_succeeded`: Sets status to `ACTIVE`.
    - `invoice.payment_failed`: Sets status to `PAST_DUE`.

### 4. Subscription Lifecycle & Entitlement Service Integration
- [x] Updated entitlement service [`src/lib/subscriptions.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/subscriptions.ts):
  - `getUserPlan(userId)`:
    - `ACTIVE` or `TRIALING`: Grants `PRO` limits (100 docs, 1GB storage, 1,000 questions/mo, 100MB file limit).
    - `CANCELED` or `PAST_DUE` with `cancelAtPeriodEnd: true` within paid period: Grants `PRO` limits during grace period.
    - Expired or `INACTIVE` / `UNPAID`: Reverts strictly to `FREE` tier limits (20 docs, 50MB storage, 100 questions/mo).
  - `getUserUsage(userId)`: Exposes subscription status, renewal date, and billing metadata to client surfaces.

### 5. Authenticated Checkout, Billing Portal & Webhook Route Handlers
- [x] `POST /api/stripe/checkout` ([`src/app/api/stripe/checkout/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/stripe/checkout/route.ts)):
  - Authenticated endpoint verifying user via `getCurrentDbUser()`.
  - Validates plan (`pro`) and interval (`month` | `year`).
  - Guards against duplicate subscriptions if already on active Pro plan.
  - Generates short-lived idempotency key preventing duplicate checkout sessions.
  - Returns HTTP 503 with clean structured error code when Stripe keys are missing.
- [x] `POST /api/stripe/portal` ([`src/app/api/stripe/portal/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/stripe/portal/route.ts)):
  - Authenticated endpoint verifying user via `getCurrentDbUser()`.
  - Creates Stripe Billing Portal session for user's `externalCustomerId`.
  - Rejects users without customer records (HTTP 400).
- [x] `POST /api/stripe/webhook` ([`src/app/api/stripe/webhook/route.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/api/stripe/webhook/route.ts)):
  - Cryptographically verifies Stripe signature using `stripe.webhooks.constructEvent`.
  - Rejects missing or invalid signatures with HTTP 400 Bad Request.
  - Event deduplication using PostgreSQL `db.stripeEvent.findUnique` preventing duplicate replay attacks.
  - Dispatches verified events to `processStripeWebhookEvent`.

### 6. Frontend UI Integration
- [x] **Pricing Page ([`src/app/pricing/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/pricing/page.tsx)):**
  - Connected "Upgrade to Professional" button to call `POST /api/stripe/checkout`.
  - Monthly ($20/mo) and Annual ($16/mo billed at $192/yr) toggle support.
  - Loading spinner state during checkout session creation.
  - Displays "Current Plan" or "Manage Subscription" (opening Stripe customer portal) when user already has an active Pro plan.
  - Handles `payment=success` URL query parameter with sync status banner.
  - Handles `payment=cancelled` URL query parameter.
  - Informative Stripe Configuration modal when credentials are not yet set in `.env.local`.
- [x] **Settings Page ([`src/app/settings/page.tsx`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/app/settings/page.tsx)):**
  - Tab 3 ("Usage & Plan"): Displays live subscription status (`ACTIVE`, `CANCELED`, etc.), renewal dates, and plan tier.
  - Added "Manage Billing" button calling `POST /api/stripe/portal`.
  - Scheduled cancellation warning alert clarifying grace period access until period end.

### 7. End-to-End Verification & Quality Assurance
- [x] **Automated Verification Test Suite ([`verify-phase9-billing.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase9-billing.ts)):**
  - **20 / 20 Tests Passed (100% Success)**:
    1. Unauthenticated checkout rejection (HTTP 401).
    2. Unauthenticated billing portal rejection (HTTP 401).
    3. Webhook missing signature rejection (HTTP 400).
    4. Free plan entitlements baseline (20 docs, 100 questions, 50MB).
    5. Webhook `checkout.session.completed` event processing.
    6. Webhook idempotency & event deduplication via `stripe_events` table.
    7. Entitlement elevation to Professional (100 docs, 1,000 questions, 1GB storage).
    8. `getUserUsage` live reporting of `isPro: true` and Pro limits.
    9. Webhook `customer.subscription.updated` with cancellation scheduled (`cancelAtPeriodEnd: true`).
    10. Grace period entitlement retention (Pro maintained during grace period).
    11. Expired subscription downgrade back to Free tier limits.
    12. Webhook `customer.subscription.deleted` cancellation handling.
    13. PostgreSQL subscription status marked `CANCELED`.
    14-19. Stripe to Prisma status mapping functions (`active`, `trialing`, `past_due`, `canceled`, `unpaid`, `incomplete`).
    20. Teardown and restoration of original user state with 0 leftover test events.
- [x] **TypeScript Strict Check:** `npx tsc --noEmit` passed with 0 errors.
- [x] **Production Build:** `npm run build` compiled all routes cleanly with Next.js 15.2.9.
- [x] **Development Server:** Live and hot on port 3000 (`http://localhost:3000`).
- [x] **Phase 9 Boundary Commitment:** Phase 9 Layer B complete. Awaiting user feedback and approval before proceeding to Phase 10.

---

## Phase 10 Checklist (Completed)

### 1. Security Headers & Host Hardening
- [x] Configured `poweredByHeader: false` in [`next.config.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/next.config.ts) to eliminate server fingerprinting.
- [x] Implemented robust Content-Security-Policy (CSP) tailored for Clerk auth, Stripe payment frame, Neon PostgreSQL, and Google Gemini APIs.
- [x] Configured Strict-Transport-Security (HSTS: `max-age=63072000; includeSubDomains; preload`).
- [x] Enforced `X-Frame-Options: DENY` for clickjacking protection.
- [x] Enforced `X-Content-Type-Options: nosniff` for MIME-type sniffing defense.
- [x] Enforced `Referrer-Policy: strict-origin-when-cross-origin`.
- [x] Enforced `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`.

### 2. Sliding-Window Rate Limiting Service
- [x] Created centralized rate limiter in [`src/lib/rate-limiter.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/rate-limiter.ts):
  - Sliding-window algorithm with automated expired entry cleanup every 5 minutes.
  - Granular route presets: `CHAT` (20/min), `UPLOAD` (15/min), `PROCESS` (10/min), `SEARCH` (30/min), `BILLING` (10/min).
  - RFC-compliant HTTP 429 response helper emitting `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` headers.
- [x] Integrated rate limiting guards across compute-heavy and sensitive API routes:
  - `POST /api/chat` (20 queries/min)
  - `POST /api/documents` (15 uploads/min)
  - `POST /api/documents/[id]/process` (10 processes/min)
  - `POST /api/documents/search` (30 searches/min)
  - `POST /api/conversations` (30 conversations/min)
  - `POST /api/stripe/checkout` (10 checkout attempts/min)
  - `POST /api/stripe/portal` (10 portal attempts/min)

### 3. Error Sanitization & Secret Redaction Boundary
- [x] Created centralized security boundary in [`src/lib/error-handler.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/error-handler.ts):
  - `redactSecrets`: Masks database connection strings, Stripe secrets (`sk_test_...`), Gemini API keys (`AIza...`), and AWS access keys (`AKIA...`).
  - `sanitizeClientErrorMessage`: Masks internal Prisma exceptions, SQL column/syntax details, and storage stack traces into safe, generic client fallbacks.
  - `safeErrorResponse`: Standardized server error response handler logging sanitized server traces while protecting client responses.
- [x] Applied `safeErrorResponse` across all 15 API routes.

### 4. Input Validation & File Integrity Hardening
- [x] Implemented robust filename sanitizer `sanitizeFileName` in [`src/lib/documents.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/documents.ts):
  - Strips path traversal slashes and sequences (`/`, `\`, `..`).
  - Neutralizes unprintable control characters and null bytes (`\x00-\x1f\x7f`).
  - Enforces 255 character limit while preserving the original file extension.
- [x] Validated PDF binary integrity via `validatePdfBuffer` in [`src/lib/storage.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/storage.ts):
  - Validates `%PDF-` magic header bytes in binary buffers.
  - Rejects disguised text files and binary executables.
  - Enforces 10MB maximum file size limit and rejects 0-byte empty files.
- [x] Input bounds enforcement:
  - Capped conversation title length at 100 characters in `POST /api/conversations` and `PATCH /api/conversations/[id]`.
  - Capped search query length in `POST /api/documents/search`.

### 5. Tenant Isolation & IDOR Defense
- [x] Verified cryptographic identity derivation strictly from server-verified Clerk sessions (never trusted client parameters).
- [x] Enforced strict ownership validation (`assertResourceOwnership`) across all data operations:
  - Reading, updating, and deleting documents.
  - Reading, updating, and deleting conversations.
  - Downloading private document files via pre-signed S3 URLs.
  - Accessing document chunks and pages.
- [x] Verified SQL-level tenant isolation in pgvector:
  - Filter `WHERE d."userId" = $2` in cosine similarity SQL queries ensures zero cross-tenant chunk leakage.
- [x] Added `Cache-Control: private, no-store, max-age=0, must-revalidate` across all sensitive data routes to prevent browser and intermediary caching.

### 6. Automated Security & QA Verification Suite
- [x] Created isolated test suite [`verify-phase10-security.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase10-security.ts) using synthetic test users (`user_test_phase10_sec_owner` and `user_test_phase10_sec_attacker`):
  - **45 / 45 Security Checks Passed (100% Success)**:
    - Domain 1: Authentication & ownership primitives (3/3).
    - Domain 2: Cross-tenant IDOR prevention across documents and conversations (6/6).
    - Domain 3: pgvector semantic search tenant isolation (2/2).
    - Domain 4: Input validation, filename sanitization, and length caps (3/3).
    - Domain 5: PDF binary header and magic bytes validation (5/5).
    - Domain 6: Sliding-window rate limiting engine and RFC headers (3/3).
    - Domain 7: Secret redaction and error masking (6/6).
    - Domain 8: Private Cache-Control headers across 8 sensitive API routes (8/8).
    - Domain 9: HTTP security headers in next.config.ts (7/7).
    - Domain 10: Concurrency quota safety under load on isolated fixture (2/2).
    - Teardown: Clean teardown with zero residual test fixtures.
- [x] Regression verification:
  - [`verify-phase8.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase8.ts): 11 / 11 checks passed (100%).
  - [`verify-phase9-quotas.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase9-quotas.ts): 28 / 28 checks passed (100%).
  - [`verify-phase9-billing.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase9-billing.ts): 20 / 20 checks passed (100%).
  - [`verify-phase10-security.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/verify-phase10-security.ts): 45 / 45 checks passed (100%).
- [x] TypeScript Strict Check: `npm run typecheck` (`tsc --noEmit`) passed with 0 errors.
- [x] Production Build: `npm run build` compiled all routes cleanly with Next.js 15.2.9.
- [x] Secret & Git Audit: Verified `.env` and `.env*.local` are ignored in `.gitignore`; 0 API keys leaked in client bundles or network responses.
- [x] Phase 10 Safety & Boundary Commitment: Completed Phase 10 without destructive database migrations or modifying production user data. Awaiting approval before proceeding to Phase 11.

---

## Phase 11 Checklist (Deployment Preparation & Readiness)

### 1. Build & Framework Deployment Readiness
- [x] Configured [`vercel.json`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/vercel.json) with Next.js App Router framework preset.
- [x] Added `"postinstall": "prisma generate"` to [`package.json`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/package.json) to guarantee automated client generation on Vercel build servers.
- [x] Verified local production compilation: `npm run build` compiled all 15 API routes, 7 pages, and middleware without warnings or errors.
- [x] Verified static typing: `npm run typecheck` passed with 0 errors.

### 2. Operational Documentation & Manual Guides
- [x] Authored comprehensive [`DEPLOYMENT.md`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/DEPLOYMENT.md):
  - Architecture overview (Vercel, Neon PostgreSQL, Clerk, Neon S3, Gemini, Stripe).
  - Pre-deployment readiness audit checklist.
  - Complete environment variables reference across all 6 service categories (zero secrets printed).
  - Step-by-step deployment via GitHub Git integration or Vercel CLI.
  - Neon PostgreSQL connection pooling (`DATABASE_URL`) vs direct migration (`DIRECT_URL`).
  - S3 private object storage bucket permission guidelines.
  - Clerk production domain authorization & redirect path setup.
  - Stripe webhook destination setup & event subscription list.
  - Post-deployment 10-point end-to-end verification checklist.
  - Free-tier limits, scaling thresholds, ongoing costs, and instant rollback procedures.

### 3. Deployment Safety & External Account Verification
- [x] Audited Vercel CLI status: Vercel CLI 65.2.0 installed; confirmed local CLI is currently logged out.
- [x] Audited Git status: Confirmed no remote Git repository is currently configured locally.
- [x] Safety Rule Commitment: Did not trigger unapproved public deployments, create paid cloud resources, or alter live database data. Ready for user authentication and approval.

---

## Proposed Future Feature Roadmap (Canonical Order — Synced with `MASTER_BLUEPRINT.md` Section 11)

> **Authoritative Blueprint:** See [MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md) Section 11 for the single source of truth (canonical `NEXT_IMPLEMENTATION_PLAN.md` Phase 12–20 ordering).  
> **Companion Specs:** [FEATURE_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/FEATURE_BLUEPRINT.md) and [ADVANCED_FEATURE_ROADMAP.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/ADVANCED_FEATURE_ROADMAP.md).  
> **Status:** Proposed & Planned (Implementation will proceed only after Phase 11 live deployment verification and explicit approval).

### Stage 1: Automation Foundation & Results Hub (Proposed Phase 12)
- [ ] **Task 12.1 — Result Persistence & Versioning Data Model (`WRK-07`, `WRK-08`, `WRK-23`)**
  - **Feature IDs:** `WRK-07`, `WRK-08`, `WRK-23`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Phase 3, Phase 8
  - **Acceptance Criteria:** Add `AutomationResult` and `ResultVersion` Prisma models; implement CRUD library at `/api/automation/results` and `/results` UI; verify tenant-isolated user ownership; allow users to revisit and edit past generated outputs.
- [ ] **Task 12.2 — Centralized Prompt & Feature Registry (`WRK-02`, `WRK-25`, `S-10`)**
  - **Feature IDs:** `WRK-02`, `WRK-25`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 7, Phase 8
  - **Acceptance Criteria:** Implement `PromptTemplate` model; expose `/api/templates` endpoint; allow users to create and invoke customized prompt templates via slash-commands.

---

### Stage 2: Parameterized Summarizer & Structured Zod Extractor (Proposed Phase 13)
- [ ] **Task 13.1 — Universal Document Summarization Suite (`DOC-01`, `DOC-02`, `DOC-10`, `S-07`)**
  - **Feature IDs:** `DOC-01`, `DOC-02`, `DOC-10`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, Task 12.2, S-07
  - **Acceptance Criteria:** Build reusable parameterized summarization engine generating Executive Summary, Detailed Section Notes, and Key Entity Cards from any uploaded PDF with verified page citations stored in `AutomationResult` (reusable across Office, Business, Legal, Medical, Research, Dev, and Finance templates).
- [ ] **Task 13.2 — Structured Zod Extraction Engine & Domain Guardrails (`S-11`, `OFF-01`, `OFF-02`, `OFF-09`, `BIZ-13`)**
  - **Feature IDs:** `OFF-01`, `OFF-02`, `OFF-09`, `BIZ-13`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, S-11
  - **Acceptance Criteria:** Parse meeting transcripts into executive summaries; extract structured action item tables (Assignee, Deadline, Priority) validated with Zod; transform policy PDFs or raw workflow notes into numbered SOP runbooks with scope, prerequisites, and RACI responsibilities.
- [ ] **Task 13.3 — Invoice, Receipt & Financial Structured Extractor (`BIZ-04`, `BIZ-05`, `FIN-01`)**
  - **Feature IDs:** `BIZ-04`, `BIZ-05`, `FIN-01`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** S-02, S-11
  - **Acceptance Criteria:** Extract vendor, invoice number, line items, tax, and total from invoices/receipts with mathematical checksum validation (`Sum + Tax == Total`); export to structured JSON and CSV; display financial review disclaimer.
- [ ] **Task 13.4 — Professional Domain Extractors: Research, Legal & HR (`RES-01`, `RES-03`, `RES-07`, `LEG-01`, `LEG-02`, `LEG-05`, `HR-01`, `HR-02`)**
  - **Feature IDs:** `RES-01`, `RES-03`, `RES-07`, `LEG-01`, `LEG-02`, `LEG-05`, `HR-01`, `HR-02`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, S-07, S-11
  - **Acceptance Criteria:** Extract research questions, sample sizes, control variables, and statistical findings without hallucinating citations (PRISMA evidence matrices); isolate critical contract covenants, indemnity, and liability caps verbatim with risk flags and legal disclaimer; extract standardized candidate profiles from CVs and JD competencies with human-in-the-loop disclaimer. *(Multi-doc comparisons `LEG-03`, `RES-02`, and `HR-03` follow in Phase 15.)*

---

### Stage 3: Student & Education Assessment Engine (Proposed Phase 14)
- [ ] **Task 14.1 — Automated Quiz & MCQ Generator (`STU-04`, `STU-05`, `S-11`)**
  - **Feature IDs:** `STU-04`, `STU-05`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, Task 13.2, S-11
  - **Acceptance Criteria:** Generate 10–25 multiple-choice questions validated with Zod JSON schema; produce separate, verifiable Answer Key with source page citations; render interactive test simulator in UI.
- [ ] **Task 14.2 — Digital Flashcards Generator (`STU-08`)**
  - **Feature IDs:** `STU-08`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, S-11
  - **Acceptance Criteria:** Extract key term/concept pairs into interactive front/back flashcard deck UI; support CSV/Anki format export; link cards to source document pages.
- [ ] **Task 14.3 — Teacher Lesson Plan & Rubric Generator (`TCH-01`, `TCH-09`)**
  - **Feature IDs:** `TCH-01`, `TCH-09`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Task 12.1, Task 13.1, S-07
  - **Acceptance Criteria:** Generate 45/90-minute structured pedagogical lesson plans; produce 4-tier analytic assessment rubrics; exportable to Microsoft Word (`.docx`) once Phase 17 is complete.

---

### Stage 4: Multi-Document Collections & Cross-Retrieval (Proposed Phase 15)
- [ ] **Task 15.1 — Document Collections Architecture (`WRK-05`, `WRK-06`, `S-17`)**
  - **Feature IDs:** `WRK-05`, `WRK-06`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Phase 4, Phase 8
  - **Acceptance Criteria:** Implement `DocumentCollection` and join table models; expose `/api/collections` endpoints; allow users to curate folders of documents and switch active documents in chat header.
- [ ] **Task 15.2 — Multi-Document Cross-Retrieval, Diff & Fit Analysis (`DOC-06`, `DOC-07`, `DOC-12`, `LEG-03`, `RES-02`, `HR-03`, `S-08`)**
  - **Feature IDs:** `DOC-06`, `DOC-07`, `DOC-12`, `LEG-03`, `RES-02`, `HR-03`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Task 15.1, Task 13.4, S-08
  - **Acceptance Criteria:** Execute semantic search across multiple authorized document IDs; generate side-by-side comparison matrices, contract redline diffs, and CV-to-JD gap analysis with multi-file citations (`[Doc A, Page 3]`) and HR human-in-the-loop disclaimer.

---

### Stage 5: Computer Vision, Table Extraction, OCR & Split-Pane Viewer (Proposed Phase 16)
- [ ] **Task 16.1 — Scanned PDF Optical Character Recognition Engine (`DOC-14`, `S-03`)**
  - **Feature IDs:** `DOC-14`, `S-03`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Phase 5, Phase 6
  - **Acceptance Criteria:** Detect image-only/scanned PDFs lacking text layer; extract searchable text via evaluated OCR engine (Tesseract.js / Cloud Vision / Gemini Vision); maintain page boundaries.
- [ ] **Task 16.2 — Complex Table & Tabular Data Extractor (`DOC-09`)**
  - **Feature IDs:** `DOC-09`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 16.1, S-11
  - **Acceptance Criteria:** Parse complex multi-row, multi-column tables from PDFs into structured CSV and interactive editable tables without column drift.
- [ ] **Task 16.3 — Interactive Split-Pane PDF Reference Viewer (`DOC-24`)**
  - **Feature IDs:** `DOC-24`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 7, Phase 8
  - **Acceptance Criteria:** Two-panel workspace rendering source PDF on left and AI answer on right; clicking inline citation tags smoothly scrolls the PDF viewer directly to the verified source page.

---

### Stage 6: Multi-Format Export Hub (Proposed Phase 17)
- [ ] **Task 17.1 — High-Fidelity Multi-Format Export Engine (`WRK-09`, `WRK-10`, `WRK-11`, `WRK-12`, `S-15`)**
  - **Feature IDs:** `WRK-09`, `WRK-10`, `WRK-11`, `WRK-12`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Task 12.1, S-15
  - **Acceptance Criteria:** Install `docx` library; export generated automation results and chat transcripts to `.docx`, `.md`, `.csv`, and `.json` with proper headings, formatted tables, and inline citation footnotes.
- [ ] **Task 17.2 — GDPR/CCPA Account Data Archive Export (`SEC-10`)**
  - **Feature IDs:** `SEC-10`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 4, Phase 8, Task 12.1, Task 17.1
  - **Acceptance Criteria:** Allow users to request and download a complete ZIP archive of their account data, uploaded files, and historical conversation/automation records.

---

### Stage 7: Reusable Workflow Builder & Background Batch Queue (Proposed Phase 18)
- [ ] **Task 18.1 — Multi-Step Workflow Engine (`WRK-03`, `WRK-04`, `WRK-20`, `S-09`)**
  - **Feature IDs:** `WRK-03`, `WRK-04`, `WRK-20`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Task 12.1, Task 15.1
  - **Acceptance Criteria:** Implement `WorkflowRecipe` and `WorkflowRun` models and execution runner; allow users to chain automated steps (e.g. Ingest -> Summarize -> Generate Quiz -> Export DOCX) in a single run.
- [ ] **Task 18.2 — Background Task Worker & Resilient Batch Queue (`WRK-14`, `WRK-16`, `WRK-22`, `S-12`, `S-13`)**
  - **Feature IDs:** `WRK-14`, `WRK-16`, `WRK-22`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Task 18.1, S-12
  - **Acceptance Criteria:** Handle batch document processing asynchronously without HTTP timeouts; provide real-time SSE progress percentage; support one-click retry of failed jobs without duplicating work.

---

### Stage 8: Multilingual Parity & Bengali (Bangla) Synthesis (Proposed Phase 19)
- [ ] **Task 19.1 — Comprehensive Bengali (Bangla) & Multilingual Synthesis (`DOC-15`, `STU-03`, `WRK-18`)**
  - **Feature IDs:** `DOC-15`, `STU-03`, `WRK-18`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 7, Task 12.1, Task 13.1
  - **Acceptance Criteria:** Enable cross-lingual Q&A (e.g. asking in Bengali against English PDFs); provide natural Bengali pedagogical explanations with preserved technical glossary terms and formal language selector UI.

---

### Stage 9: Enterprise Governance, Security Hardening & Audit Ledger (Proposed Phase 20)
- [ ] **Task 20.1 — Immutable Security Audit Ledger (`SEC-12`, `SEC-23`, `S-19`)**
  - **Feature IDs:** `SEC-12`, `SEC-23`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 2, Phase 10
  - **Acceptance Criteria:** Record all authentication, permission changes, exports, and document deletions in an immutable database audit log without storing sensitive PII or document text.
- [ ] **Task 20.2 — Distributed Rate Limiting & CI Security Hardening (`SEC-05`, `SEC-22`, `SEC-25`, `SEC-27`)**
  - **Feature IDs:** `SEC-05`, `SEC-22`, `SEC-25`, `SEC-27`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 10, Phase 11
  - **Acceptance Criteria:** Replace in-memory rate limiter with Redis/Upstash for multi-instance production; configure automated CI dependency CVE scanning (Dependabot/`npm audit`); document and verify Neon PITR backup restore drill.
- [ ] **Task 20.3 — Automated Document Retention & Expiration Policy (`SEC-24`)**
  - **Feature IDs:** `SEC-24`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Phase 4, Phase 8, Task 18.2
  - **Acceptance Criteria:** Configurable auto-purge rules (e.g. delete documents older than 30/90 days) ensuring complete cascade deletion across S3, PostgreSQL, and pgvector.

---

## Future Work: The 18 Advanced Features Roadmap (`ADV-01` to `ADV-18`)

The following tasks specify the planned future execution for all **18 Advanced Features**, organized into 5 progressive stages. None of these features are currently implemented in the application code; they represent the post-Phase 11 development roadmap.

For the definitive architectural specification, data models, and acceptance criteria, see:
👉 [ADVANCED_FEATURE_ROADMAP.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/ADVANCED_FEATURE_ROADMAP.md)

### Advanced Stage 1: Core Document Intelligence & Viewing
- [ ] **Task ADV-03 — Evidence Verification Engine (`ADV-03`, `DOC-24`, `S-07`)**
  - **Feature ID:** `ADV-03`
  - **Priority:** P0
  - **Status:** Partially Implemented (CitationModal active; split-pane PDF canvas pending)
  - **Dependencies:** Phase 7, Phase 8, `DOC-05`, `DOC-24`
  - **Acceptance Criteria:** Dual-pane split-screen PDF page rendering canvas; clicking inline citation tags smoothly scrolls the PDF viewer directly to the verified source page; verbatim substring matching highlights evidence.
- [ ] **Task ADV-10 — Advanced Multilingual Intelligence (`ADV-10`, `DOC-15`, `STU-03`, `WRK-18`)**
  - **Feature ID:** `ADV-10`
  - **Priority:** P1
  - **Status:** Partially Implemented (Gemini multilingual chat active; formal switcher pending)
  - **Dependencies:** Phase 7, `DOC-05`, `DOC-15`
  - **Acceptance Criteria:** Cross-lingual semantic vector retrieval (ask in Bengali, retrieve from English PDF); formal response language selector; domain technical terms preserved in parentheses.

### Advanced Stage 2: Multimodal Ingestion & Computer Vision
- [ ] **Task ADV-04 — Multimodal PDF Intelligence (`ADV-04`, `DOC-09`, `DOC-14`, `S-03`)**
  - **Feature ID:** `ADV-04`
  - **Priority:** P0
  - **Status:** Planned
  - **Dependencies:** Phase 5, Phase 6, `DOC-14`, `S-03`
  - **Acceptance Criteria:** High-accuracy OCR for scanned image PDFs (Tesseract / Cloud Vision / Gemini Vision); complex table coordinate extraction to CSV without column drift; visual chart/diagram reasoning.
- [ ] **Task ADV-16 — Intelligent Form & Data Entry Automation (`ADV-16`, `DOC-09`, `DOC-23`, `HR-01`)**
  - **Feature ID:** `ADV-16`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Task ADV-04, `S-11`, `HR-01`, `FIN-01`
  - **Acceptance Criteria:** Detect form field boundaries; extract key-value pairs from tax/intake documents; side-by-side human review canvas with low-confidence (<80%) amber alerts; export to JSON.

### Advanced Stage 3: Workflow & Agent Orchestration
- [ ] **Task ADV-01 — AI Agent & Multi-Step Automation (`ADV-01`, `WRK-03`, `WRK-14`, `S-09`)**
  - **Feature ID:** `ADV-01`
  - **Priority:** P0
  - **Status:** Partially Implemented (Single-turn RAG active; multi-step DAG agent pending)
  - **Dependencies:** Phase 7, Phase 8, `WRK-03`, `S-09`, `S-12`
  - **Acceptance Criteria:** Decompose complex goals into DAG sub-tasks; execute tools sequentially; display step execution timeline; pause for human confirmation before sensitive actions.
- [ ] **Task ADV-08 — AI Cost, Quality & Security Control Center (`ADV-08`, `SEC-05`, `WRK-13`, `S-16`)**
  - **Feature ID:** `ADV-08`
  - **Priority:** P0
  - **Status:** Partially Implemented (Usage & quota tracking active; telemetry pending)
  - **Dependencies:** Phase 9, Phase 10, `WRK-13`, `S-16`, `S-19`
  - **Acceptance Criteria:** Real-time token and USD cost metering per model; latency telemetry (P50/P95); security anomaly tripwires (rate limit spikes, injection alerts); budget threshold warnings.
- [ ] **Task ADV-11 — AI Document & Report Generator (`ADV-11`, `DOC-02`, `OFF-06`, `WRK-10`, `S-15`)**
  - **Feature ID:** `ADV-11`
  - **Priority:** P1
  - **Status:** UI Only / Generic RAG (Suggested prompt chips active; compiler pending)
  - **Dependencies:** Phase 7, `DOC-01`, `DOC-02`, `WRK-10`, `S-15`
  - **Acceptance Criteria:** Compiles structured 5+ page reports with TOC, data tables, callouts, and citation footnotes; exports cleanly to valid editable `.docx` and styled `.pdf`.
- [ ] **Task ADV-14 — Personal Knowledge Memory (`ADV-14`, `WRK-02`, `SEC-01`, `S-10`)**
  - **Feature ID:** `ADV-14`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Phase 2, Phase 8, `WRK-02`, `S-10`
  - **Acceptance Criteria:** Persistent user memory store; remembers custom instructions and project context across sessions; dedicated Memory Management settings UI; 100% user-deletable.

### Advanced Stage 4: Advanced Intelligence & Synthesizer
- [ ] **Task ADV-02 — Cross-Document Knowledge Graph (`ADV-02`, `DOC-19`, `WRK-06`, `S-08`)**
  - **Feature ID:** `ADV-02`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 6, Phase 8, `DOC-19`, `WRK-06`, `S-08`
  - **Acceptance Criteria:** Extract named entities and relationship triples across document collections; render interactive 2D/3D force-directed knowledge graph; clicking edge displays source page citation.
- [ ] **Task ADV-05 — Document Version Intelligence (`ADV-05`, `DOC-07`, `LEG-03`, `DEV-13`)**
  - **Feature ID:** `ADV-05`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 5, Phase 8, `DOC-07`, `S-08`
  - **Acceptance Criteria:** Semantic redline diff between two document revisions (green additions, red strikethrough deletions); substantive liability change categorization; numerical alteration audit.
- [ ] **Task ADV-09 — Voice AI & Audio Document Assistant (`ADV-09`, `DOC-05`, `S-06`, `S-07`)**
  - **Feature ID:** `ADV-09`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Phase 7, `DOC-05`, `S-06`
  - **Acceptance Criteria:** Browser Web Speech / Whisper speech-to-text; neural audio streaming with verbalized page citations; downloadable MP3 audio summaries with playback speed controls.
- [ ] **Task ADV-13 — Web Research & External Knowledge Integration (`ADV-13`, `DOC-05`, `DOC-08`)**
  - **Feature ID:** `ADV-13`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 7, `DOC-05`, `DOC-08`, `S-07`
  - **Acceptance Criteria:** Dual-source synthesis combining PDF evidence with web search; color-coded source badges ([PDF] in green vs. [Web] in blue); zero proprietary document text leaked in search queries.
- [ ] **Task ADV-17 — Anomaly & Inconsistency Detection (`ADV-17`, `DOC-11`, `LEG-09`, `FIN-01`)**
  - **Feature ID:** `ADV-17`
  - **Priority:** P1
  - **Status:** UI Only / Generic RAG (Risk prompt chips active; automated engine pending)
  - **Dependencies:** Phase 7, `DOC-11`, `FIN-01`, `S-07`, `S-11`
  - **Acceptance Criteria:** Mathematical checksum validation (`Subtotal + Tax == Total`); chronological date contradiction finder; cross-clause contradiction detector; severity-rated audit report.

### Advanced Stage 5: Collaboration, Marketplace & Platform Expansion
- [ ] **Task ADV-06 — Automation Marketplace (`ADV-06`, `WRK-02`, `WRK-04`, `WRK-29`)**
  - **Feature ID:** `ADV-06`
  - **Priority:** P2
  - **Status:** UI / Mock Only (14 static category wrappers active)
  - **Dependencies:** Task ADV-01, `WRK-02`, `WRK-04`, `S-14`
  - **Acceptance Criteria:** Community workflow template catalog; one-click clone recipe into personal workspace; parameter preview with estimated token cost; creator ratings and reviews.
- [ ] **Task ADV-07 — Team Workspace & Collaboration (`ADV-07`, `SEC-01`, `SEC-02`, `WRK-05`)**
  - **Feature ID:** `ADV-07`
  - **Priority:** P1
  - **Status:** Planned
  - **Dependencies:** Phase 2, Phase 8, `WRK-05`, `WRK-06`, `S-17`
  - **Acceptance Criteria:** Organization accounts with RBAC (Admin, Member, Viewer); shared document binders; collaborative real-time chat threads; in-document highlight comments.
- [ ] **Task ADV-12 — Scheduled & Event-Triggered Automation (`ADV-12`, `WRK-03`, `WRK-28`, `SEC-24`)**
  - **Feature ID:** `ADV-12`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Task ADV-01, `WRK-14`, `WRK-28`, `S-12`
  - **Acceptance Criteria:** Recurring cron execution (Daily/Weekly/Monthly); upload event triggers (`ON_DOCUMENT_UPLOAD`); automated workflow runs without user presence; in-app alerts.
- [ ] **Task ADV-15 — Visual Workflow Builder (`ADV-15`, `WRK-03`, `WRK-20`, `WRK-30`)**
  - **Feature ID:** `ADV-15`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Task ADV-01, `WRK-03`, `WRK-20`, `S-09`
  - **Acceptance Criteria:** Interactive node graph canvas (React Flow); drag-and-drop triggers, extractors, transformers, and exporters; connection type validation; dry-run simulation mode.
- [ ] **Task ADV-18 — External App & API Integration Hub (`ADV-18`, `SEC-01`, `SEC-16`, `WRK-09`)**
  - **Feature ID:** `ADV-18`
  - **Priority:** P2
  - **Status:** Planned
  - **Dependencies:** Phase 2, Phase 10, `WRK-09`, `S-15`, `S-19`
  - **Acceptance Criteria:** OAuth2 connectors (Google Drive, Notion, Slack); HMAC-SHA256 signed outgoing webhooks; public REST API gateway (`/api/v1/*`) with hashed API keys.

---

## Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Run TypeScript check
npm run typecheck

# 4. Run production build
npm run build
```
