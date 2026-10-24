# FolioMind — System Architecture

This document specifies the technical design, data flows, and infrastructure components of **FolioMind**.

---

## 1. High-Level Architecture

```
┌────────────────────────────────────────────────────────┐
│                    Client Browser                      │
│     Next.js 15 App Router + Tailwind + shadcn/ui      │
└───────────────▲────────────────────────▲───────────────┘
                │                        │
       Streaming Chat (SSE)       REST / Server Actions
                │                        │
┌───────────────▼────────────────────────▼───────────────┐
│                 FolioMind Application Layer            │
│   Auth (Clerk) • Route Protection • Rate Limiting      │
└───────┬──────────────┬──────────────┬───────────┬──────┘
        │              │              │           │
        ▼              ▼              ▼           ▼
┌──────────────┐┌──────────────┐┌───────────┐┌───────────┐
│  PostgreSQL  ││  PDF Storage ││  Pinecone ││   OpenAI  │
│(Neon/Prisma) ││(UploadThing) ││  Vectors  ││Embed / LLM│
└──────────────┘└──────────────┘└───────────┘└───────────┘
```

---

## 2. Component Specifications

### 2.1 User Interface
- **Framework:** Next.js 15 (React 19) with App Router.
- **Styling:** Tailwind CSS with shadcn/ui design tokens.
- **Icons:** Lucide React icons.
- **State & Notifications:** Client hooks with optimistic updates and accessible dialogs.

### 2.2 Security & Authentication
- **Provider:** Clerk (`@clerk/nextjs` v7).
- **OAuth Providers:** Google, GitHub (configured via Clerk Dashboard).
- **Protection Architecture:**
  - **Edge Middleware (`src/middleware.ts`):** `clerkMiddleware` with `createRouteMatcher`. Restricts `/dashboard(.*)`, `/documents(.*)`, `/chat(.*)`, and `/settings(.*)`. Allows public access to `/`, `/pricing(.*)`, `/sign-in(.*)`, and `/sign-up(.*)`.
  - **Auth Modals & Catch-All Routes:** `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]` using Clerk components styled with FolioMind design tokens.
  - **Server Utilities (`src/lib/auth.ts`):**
    - `getAuthenticatedUser()`: Returns user identity (`id`, `email`, `fullName`, `imageUrl`) via `auth()` and `currentUser()`.
    - `requireAuth()`: Throws a server authorization error if request is unauthenticated.
    - `assertResourceOwnership(resourceUserId, currentUserId)`: Enforces tenant isolation for documents, chats, and subscriptions.
- **Relational Identity Mapping (Phase 3 Prep):**
  - Clerk user IDs (`user_...`) will serve as the unique `clerkId` on the PostgreSQL `User` model (`User.clerkId`).
  - Future Prisma queries will filter by `userId` derived directly from `auth().userId` to enforce zero-trust data access.

### 2.3 Storage & Relational Database
- **Engine:** PostgreSQL (hosted on Neon Serverless, Supabase, or AWS RDS).
- **ORM:** Prisma 6 (`prisma@^6.4.1`, `@prisma/client@^6.4.1`).
- **Connection Architecture:**
  - **Connection Pooling (`DATABASE_URL`):** Connects via PgBouncer / Neon pooler for stateless Next.js App Router API and Server Action invocations.
  - **Direct Connection (`DIRECT_URL`):** Connects directly to port 5432 for schema migrations (`prisma migrate dev`) and schema push (`prisma db push`).
  - **Singleton Client (`src/lib/db.ts`):** Global singleton pattern attached to `globalThis` preventing pool exhaustion during hot module reload.
- **Data Models (`prisma/schema.prisma`):**
  - **`User` (`users` table):** Primary user record mapped from Clerk via unique `clerkId`.
  - **`Document` (`documents` table):** Tracks uploaded PDFs, processing state (`PENDING`, `PROCESSING`, `READY`, `FAILED`), page counts, vector chunk metrics, and storage pointers.
  - **`Conversation` (`conversations` table):** Thread sessions scoped strictly to their owning user.
  - **`Message` (`messages` table):** Dialogue turns with `MessageRole` (`SYSTEM`, `USER`, `ASSISTANT`), text content, and JSON `metadata` for page citations.
  - **`ConversationDocument` (`conversation_documents` table):** Join table enabling multi-document context per conversation thread with composite unique constraints.
  - **`UsageRecord` (`usage_records` table):** Granular tracking for questions asked, documents uploaded, and storage consumption against plan limits.
  - **`Subscription` (`subscriptions` table):** Tenant subscription state, Stripe references (`externalSubscriptionId`, `externalCustomerId`), plan tiers (`FREE`, `PRO`, `ENTERPRISE`), and period windows.
- **Identity Synchronization Architecture (`src/lib/db-users.ts`):**
  - **Lazy On-Demand Sync:** `getOrCreateUser()` automatically inspects verified Clerk sessions and upserts corresponding PostgreSQL rows upon the first authenticated database access, removing hard dependencies on external webhooks during local development.
  - **Future Webhook Integration:** Recommends adding an optional `/api/webhooks/clerk` endpoint in Phase 8/10 for instant background synchronization of `user.created`, `user.updated`, and `user.deleted` events.
- **Secure Object Storage (Phase 4):**
  - **Provider:** S3-Compatible Object Storage (Neon Object Storage / AWS S3) using official `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`.
  - **Bucket:** Dedicated private bucket `foliomind-documents` with restricted ACL and server-side encryption.
  - **Storage Key Isolation:** Partitioned path scheme `users/{userId}/documents/{uuid}-{sanitizedFilename}` ensuring tenant isolation, zero collision risk, and preventing directory traversal attacks.
  - **Binary Integrity Verification:** Server-side magic-byte header inspection (`%PDF-`) verifying binary authenticity prior to storage transmission.
  - **Access & Distribution:** Direct private access forbidden. Downloads and in-browser previews delivered exclusively through short-lived (1-hour), cryptographically presigned URLs generated on demand for authenticated document owners.
  - **Orphan Prevention:** Transactional safe cleanup pattern (`safeStorageCleanup`) automatically deletes uploaded S3 objects if relational PostgreSQL metadata insertion fails.

### 2.4 PDF Text Extraction & Chunking Pipeline (Phase 5)
- **Extraction Engine:** `unpdf` (unjs) wrapping Mozilla's `pdfjs-dist` in pure JavaScript with zero native canvas or external worker dependencies.
- **Page Boundary Preservation:** 1-indexed page extraction (`pageNumber: 1, 2, 3...`) preserving exact page boundaries for citation attribution in later RAG phases.
- **Normalization:** Line-ending standardization (CRLF -> LF), removal of unprintable/null bytes, line whitespace trimming, and consolidation of blank lines to preserve semantic paragraph structures.
- **Deterministic Chunking:** Multi-level semantic segmenter (paragraphs `\n\n`, then sentences `[.?!] `, then words). Default chunk size: 1000 characters (~200 words); overlap: 200 characters (~40 words).
- **Page Provenance Tracking:** Every chunk record stores `startPage`, `endPage`, and full `pages` array. Cross-page chunks retain multi-page provenance to prevent attribution hallucination.
- **Relational Persistence:**
  - `document_pages`: Stores full raw text per page for auditing and reprocessing.
  - `document_chunks`: Stores ordered sequence chunks with approximate token metrics and provenance.
- **Idempotency & Concurrency:** Protected by document-level state locks and transactional replacements (`db.$transaction`). Safe retries with zero duplicate chunk records.

### 2.5 Vector Search & Embeddings (Phase 6)
- **Embeddings:** OpenAI `text-embedding-3-small` (Upcoming).
- **Vector DB:** Pinecone namespace-isolated vector indexing with cosine distance (Upcoming).

### 2.5 RAG Generation Engine
- **LLM:** OpenAI `gpt-4o` / `gpt-4o-mini`.
- **Response Format:** Streaming via Vercel AI SDK.
- **Citations:** Automated extraction of verified page boundaries attached to completion tokens.

### 2.6 Billing & Payments
- **Gateway:** Stripe Checkout & Customer Portal.
- **Webhooks:** Cryptographic signature verification updating entitlement records in PostgreSQL.
