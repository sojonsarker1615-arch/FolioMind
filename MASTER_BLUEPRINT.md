# FolioMind — MASTER BLUEPRINT (Single Source of Truth)

> **Document Version:** 3.0.0 (Consolidated Master Edition)  
> **Created:** December 22, 2026  
> **Governance Status:** **AUTHORITATIVE SINGLE SOURCE OF TRUTH** (Local Draft — Pending Review & Repository Cleanup)  
> **Implementation Scope:** Documentation Consolidation Only (Zero Application Code Modified)  
> **Verified Baseline:** Phases 1–10 Implemented & Verified in Codebase | Phase 11 Partially Prepared / Live Deploy Not Verified  
> **Companion Execution Checklist:** [TASKS.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/TASKS.md) *(execution tracker — sync required during repository cleanup)*  
> **Companion Operations Guide:** [DEPLOYMENT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/DEPLOYMENT.md) *(Vercel, env vars, migrations, post-deploy verification)*

---

## Table of Contents

1. [Document Governance & Source-of-Truth Rules](#1-document-governance--source-of-truth-rules)
2. [Product Vision, Principles & High-Risk Domain Guardrails](#2-product-vision-principles--high-risk-domain-guardrails)
3. [Authoritative Current Architecture & Verified Codebase Constants](#3-authoritative-current-architecture--verified-codebase-constants)
4. [Architecture Change Log (Historical Proposal vs. Implemented Stack)](#4-architecture-change-log-historical-proposal-vs-implemented-stack)
5. [Core 11 Phases (Preserved Exact Names, Requirements & Verified Status)](#5-core-11-phases-preserved-exact-names-requirements--verified-status)
6. [Shared Platform Services (S-01 to S-20) & Implemented Automations](#6-shared-platform-services-s-01-to-s-20--implemented-automations)
7. [Complete Feature Catalog — 263 Verified Feature IDs](#7-complete-feature-catalog--263-verified-feature-ids)
   - [7.1 Status Summary Across All 263 Features](#71-status-summary-across-all-263-features)
   - [7.2 Categories A–N (245 Domain & Platform Feature IDs)](#72-categories-an-245-domain--platform-feature-ids)
   - [7.3 Advanced Capabilities (18 Feature IDs: ADV-01 to ADV-18)](#73-advanced-capabilities-18-feature-ids-adv-01-to-adv-18)
   - [7.4 Overlapping Feature Clusters & Engineering Note](#74-overlapping-feature-clusters--engineering-note)
8. [Detailed Specifications for the 18 Advanced Features (ADV-01 to ADV-18)](#8-detailed-specifications-for-the-18-advanced-features-adv-01-to-adv-18)
9. [Non-Destructive Data Model & API Evolution Plan (Phase 12+)](#9-non-destructive-data-model--api-evolution-plan-phase-12)
10. [AI Model Strategy, Quota Economics & Security Governance](#10-ai-model-strategy-quota-economics--security-governance)
11. [Canonical Post-MVP Roadmap (Phases 12–20 & Advanced Stages 1–5)](#11-canonical-post-mvp-roadmap-phases-1220--advanced-stages-15)
12. [Known Limitations, Open Conflicts & Deprecated / Unrelated Files](#12-known-limitations-open-conflicts--deprecated--unrelated-files)

---

## 1. Document Governance & Source-of-Truth Rules

This document consolidates the authoritative product vision, architecture decisions, core 11-phase requirements, 20 shared services, **245 category feature IDs (A–N)**, and **18 advanced feature IDs (`ADV-01`–`ADV-18`)** = **263 total catalogued feature IDs** into one verified specification.

### Hierarchy of Truth
1. **Actual Source Code & Schema** (`src/`, `prisma/schema.prisma`, `package.json`, `next.config.ts`, `.env.example`) governs runtime constants, implemented endpoints, models, and security controls.
2. **`MASTER_BLUEPRINT.md`** (this file) governs product vision, feature IDs, architecture rules, phase boundaries, and the canonical Phase 12–20 roadmap.
3. **`DEPLOYMENT.md`** governs production deployment steps, hosting configuration, and environment variable setup.
4. **`TASKS.md`** tracks day-to-day execution checkboxes *(note: pending reconciliation to match Phase 12–20 ordering in Section 11)*.
5. **Audit Reports** (`FEATURE_AUDIT_REPORT.md`, `CATEGORY_FUNCTIONALITY_VERIFICATION.md`, `AUTOMATION_INVENTORY.md`) serve as point-in-time verification evidence (Oct 28, 2026).

### Status Taxonomy (Strict Definitions)
Every feature in this blueprint uses one of five clear states:
- **Implemented & Verified:** Real backend processing logic exists in code and has passed automated/live verification suites.
- **Partially Implemented:** Real backend logic or database schema exists, but essential production or feature elements remain incomplete (e.g., single-instance rate limiter, single-doc chat UI).
- **UI Only / Generic RAG** *(incl. UI / Mock Only)*: A UI element, category persona, disclaimer, or suggested prompt chip exists, but execution falls back to the generic `/api/chat` RAG pipeline without specialized domain logic or schemas.
- **Planned / Not Implemented:** Specified for future phases; no meaningful backend route, schema model, or UI exists.
- **Deprecated / Superseded:** Historical architecture proposal or replaced requirement retained solely for context (never to be implemented).

### Non-Negotiable Architecture Rules (Preserved from `PROJECT_PLAN.md`)
1. Preserve the existing **Google Gemini** integration. Do not introduce OpenAI API dependencies or costs without explicit approval.
2. Preserve **Neon PostgreSQL and `pgvector`**. Do not introduce Pinecone or migrate vector storage without explicit approval.
3. Keep the existing **1536-dimensional embedding** configuration compatible with the database schema and HNSW index.
4. Reuse existing authentication, database models, file storage, PDF processing, and semantic retrieval services.
5. Inspect the actual codebase before modifying any feature.
6. Treat documentation as a reference, while verifying actual implementation in code.
7. Never claim that a feature, test, migration, or deployment succeeded unless it was actually verified.
8. Never expose API keys, credentials, private storage URLs, or sensitive server errors.
9. Work on one phase at a time. Stop after that phase and provide a report before proceeding.
10. If a major architectural change is necessary, explain the reason, costs, risks, and alternatives before requesting approval.

---

## 2. Product Vision, Principles & High-Risk Domain Guardrails

### Core Project Vision
A secure, scalable, AI-powered platform that enables users to upload PDF documents, ask questions in natural language, receive evidence-based answers with accurate page citations, and manage their documents and conversations through a subscription-based SaaS application — evolving over time into a general-purpose **AI Document Automation & Intelligence Platform** across professions without forcing users into restrictive silos.

The application must preserve document privacy, enforce user-level access control, handle failures safely, and provide a reliable experience from PDF upload to AI-generated answers.

### Core Value Proposition
1. **Grounded Truth & Traceability:** Every factual assertion generated from an uploaded document retains verified, clickable page-level citations (`[Page X]`).
2. **Unified Omnichannel Workspace:** A single user identity accesses all professional categories without separate accounts or role locks.
3. **From Passive Q&A to Active Workflow Automation:** Planned evolution from RAG chat into structured extraction, assessments, risk matrices, SOPs, and multi-format exports.
4. **Multilingual Inclusivity:** Support for English, Bengali (Bangla), and additional languages across prompts and explanations.
5. **Zero Data Leakage & Strict Tenant Isolation:** Private S3 storage, parameterized `pgvector` queries scoped by `userId`, Clerk-guarded APIs, and strict ownership validation.

### Ten Universal Product Principles
1. **Unified Account & Shared Workspace** — no profession/role declaration required at sign-up.
2. **Context-Aware Dynamic Tool Suggestions** *(Planned)* — recommend relevant tools after upload classification.
3. **Cross-Professional Tool Freedom** — any tool runs on any uploaded document.
4. **Single-Document & Multi-Document Workspaces** *(Multi-doc UI Planned)* — isolated doc or user-curated collection.
5. **Grounded Attribution & Anti-Hallucination** — explicit refusal when source evidence is insufficient.
6. **Bilingual & Multilingual Fluency** — English & Bengali (Bangla) support *(formal parity planned)*.
7. **Persistent Automation Results & Versioning** *(Planned)* — versioned outputs linked to source documents.
8. **Multi-Format Export Hub** *(Planned)* — `.md`, `.docx`, PDF, CSV, JSON.
9. **Transparent Error Messaging & Actionable Recovery** — clear errors and safe retries.
10. **Clear Delineation of AI Autonomy** — mandatory disclaimers and human review in sensitive domains.

### High-Risk Domain Guardrails
1. **Healthcare Documents (Category J):** Prominent informational disclaimer (*not clinical diagnosis or emergency triage*); anti-diagnostic prompting.
2. **Legal & Contracts (Category F):** Mandatory disclaimer (*not a substitute for professional legal counsel*); preserve operative clauses verbatim.
3. **Financial Records (Category K):** Arithmetic checksum verification required on extracted statements/invoices (once extractor is built); explicit warning against unverified payment actions.
4. **Job Screening & HR (Category I):** Assistive informational tool only; no autonomous hiring/rejection decisions; strip discriminatory/bias attributes during matching.

---

## 3. Authoritative Current Architecture & Verified Codebase Constants

All values below were verified directly against the repository source files on **December 22, 2026**.

### 3.1 Technology Stack (Verified in `package.json` & `prisma/schema.prisma`)
- **Framework:** Next.js `^15.2.9` (App Router), React `^19.0.0`, TypeScript `^5.7.3`, Tailwind CSS `3.4.17`, shadcn/ui, `lucide-react` `^1.16.0`.
- **Authentication:** Clerk (`@clerk/nextjs` `^7.9.14`) with Edge middleware (`src/middleware.ts`) and lazy DB sync (`src/lib/db-users.ts`).
- **Database & Vector Store:** Neon PostgreSQL + Prisma `^6.4.1` + `pgvector` (1536-dim column, HNSW cosine similarity index).
- **Private File Storage:** Neon S3-compatible Object Storage via `@aws-sdk/client-s3` `^3.1150.0` and `@aws-sdk/s3-request-presigner` `^3.1150.0`.
- **PDF Extraction:** `unpdf` `^1.8.1` (page-aware pure JS; **no OCR implemented**).
- **AI & Embeddings:** Google Gemini via `@google/genai` `^2.29.1`.
- **Billing:** Stripe (`stripe` `^23.0.1`) — Checkout, Billing Portal, HMAC-signed webhook with replay deduplication.
- **Hosting Config:** Vercel (`vercel.json` with `framework: "nextjs"`) — **live production deployment not yet verified**.
- **Not Installed / Deprecated:** No OpenAI SDK, no Pinecone, no UploadThing, no LangChain, no `docx` exporter, no OCR library, no Redis client, no background job queue.

### 3.2 Verified Runtime Constants & Limits

| Setting | Verified Codebase Value | Source File | Env Variable Override |
| :--- | :--- | :--- | :--- |
| **Gemini Chat Model (Default)** | `gemini-3.5-flash` | `src/lib/rag.ts:19` | `GEMINI_CHAT_MODEL` *(add to `.env.example`)* |
| **Gemini Chat Fallback Chain** | `gemini-3.5-flash` → `gemini-3.5-flash-lite` → `gemini-flash-lite-latest` | `src/lib/rag.ts:18-22` | — |
| **Gemini Embedding Model** | `gemini-embedding-001` (1536-dim MRL, L2-normalized) | `src/lib/embeddings.ts:20-25` | `GEMINI_EMBEDDING_MODEL` / `EMBEDDING_MODEL` |
| **Embedding Batch / Input Cap** | `20` chunks/batch, `8000` chars/input | `src/lib/embeddings.ts:26-27` | — |
| **Presigned Download URL TTL** | **`3600` seconds (1 hour)** | `src/lib/storage.ts:235`, `download/route.ts:22` | — |
| **Free-Tier Per-File Upload Limit** | **`10 MB`** | `src/lib/storage.ts:17`, `src/lib/subscriptions.ts:35` | `MAX_FILE_SIZE_MB` |
| **Upload Batch Limits** | `10` files / `50 MB` total | `src/lib/storage.ts:22-26` | `MAX_BATCH_FILES`, `MAX_BATCH_SIZE_MB` |
| **Chunking Defaults** | `1000` chars chunk / `200` chars overlap / `40` min | `src/lib/chunking.ts:36-41` | `CHUNK_SIZE_CHARS`, `CHUNK_OVERLAP_CHARS` |
| **Free Plan Limits** | `20` docs / `50 MB` storage / `100` questions per month / `10 MB` file | `src/lib/subscriptions.ts:29-36` | `FREE_TIER_MAX_*` |
| **Pro Plan Limits** | `100` docs / `1024 MB` (1 GB) storage / `1000` questions/mo / `100 MB` file | `src/lib/subscriptions.ts:37-44` | `PRO_TIER_MAX_*` |
| **Enterprise Plan Limits** | `10,000` docs / `100 GB` storage / `100,000` questions/mo / `500 MB` file | `src/lib/subscriptions.ts:45-52` | — |
| **Rate Limits (In-Memory, 1 min)** | Chat `20` | Upload `15` | Process `10` | Search `30` | Billing `10` | `src/lib/rate-limiter.ts:49-60` | — |
| **Security Headers** | HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, CSP, `poweredByHeader: false` | `next.config.ts:3-47` | — |

### 3.3 Current Implemented Prisma Models (10 Models)
Verified in `prisma/schema.prisma`:
1. `User` (`users`) — Clerk `clerkId`, email, name, imageUrl.
2. `Document` (`documents`) — metadata, `storageKey`, `status`, `pageCount`, `extractedChunks`, `embeddedChunks`, `summary`, `errorMessage`.
3. `DocumentPage` (`document_pages`) — 1-indexed `pageNumber`, `text`, `charCount`, `wordCount`.
4. `DocumentChunk` (`document_chunks`) — `chunkIndex`, `content`, `startPage`, `endPage`, `tokenCount`, `isEmbedded`, `embedding` (`vector(1536)`).
5. `Conversation` (`conversations`) — thread `title`, `userId`.
6. `Message` (`messages`) — `role`, `content`, JSON `metadata` (citations, model, interrupted).
7. `ConversationDocument` (`conversation_documents`) — many-to-many join table.
8. `UsageRecord` (`usage_records`) — `QUESTIONS_ASKED`, `DOCUMENTS_UPLOADED`, `STORAGE_BYTES`, `period`.
9. `Subscription` (`subscriptions`) — Stripe IDs, `plan`, `status`, period window, `cancelAtPeriodEnd`.
10. `StripeEvent` (`stripe_events`) — webhook event deduplication ID (`evt_...`).

### 3.4 Current Implemented Routes
**Pages (9 routes + layout):** `/`, `/sign-in/[[...sign-in]]`, `/sign-up/[[...sign-up]]`, `/dashboard`, `/documents`, `/chat`, `/pricing`, `/settings` *(plus `layout.tsx`, `globals.css`)*.

**API Routes (15 route handlers, verified from `src/app/api/`):**

| Endpoint | HTTP Method(s) | Purpose |
| :--- | :--- | :--- |
| `/api/chat` | `POST` | Authenticated streaming (SSE) & sync RAG Q&A with atomic quota reservation |
| `/api/conversations` | `GET`, `POST` | List & create persistent user conversations |
| `/api/conversations/[conversationId]` | `GET`, `PATCH`, `DELETE` | Read messages, rename/switch doc, or delete conversation |
| `/api/documents` | `GET`, `POST` | List user documents; validate & upload PDF(s) to private S3 |
| `/api/documents/[id]` | `GET`, `DELETE` | Get metadata or cascade-delete document (S3 + DB + vectors) |
| `/api/documents/[id]/chunks` | `GET` | Retrieve extracted chunks with page provenance |
| `/api/documents/[id]/download` | `GET` | Issue **3600s (1 hour)** presigned S3 URL (or redirect) |
| `/api/documents/[id]/pages` | `GET` | Retrieve raw 1-indexed page text |
| `/api/documents/[id]/process` | `POST` | Extract text (`unpdf`), chunk, and generate embeddings |
| `/api/documents/search` | `POST` | Tenant-isolated `pgvector` semantic similarity search |
| `/api/search` | `POST` | Alias re-exporting `POST` from `/api/documents/search` |
| `/api/stripe/checkout` | `POST` | Create Stripe Checkout session |
| `/api/stripe/portal` | `POST` | Create Stripe Customer Billing Portal session |
| `/api/stripe/webhook` | `POST` | Signature-verified, idempotent Stripe webhook sync |
| `/api/usage` | `GET` | Return live tier usage summary, quotas, and limits |

### 3.5 Verified Test Baseline (Executed in Oct 28, 2026 Audit)
- `npm run typecheck`: **0 errors** *(re-verified Oct 28, 2026)*.
- `npm run build`: **0 errors** (15 API routes, pages, middleware).
- `verify-phase8.ts`: **11 / 11 passed** (conversations, persistence, citations, teardown).
- `verify-phase9-quotas.ts`: **28 / 28 passed** (atomic locks, quota enforcement).
- `verify-phase9-billing.ts`: **20 / 20 passed** (Stripe webhook idempotency & lifecycle).
- `verify-phase10-security.ts`: **45 / 45 passed** (auth, IDOR, CSP, magic bytes, rate limit, redaction).
- *Note:* Live production deployment verification is **not yet completed**.

---

## 4. Architecture Change Log (Historical Proposal vs. Implemented Stack)

The original Oct 13, 2026 documents (`blueprint.md`, `IMPLEMENTATION_ROADMAP.md`, parts of `ARCHITECTURE.md` and `README.md`) proposed an older stack. The table below records the **deprecated proposals** vs. the **actual implemented architecture**:

| Component | Deprecated / Original Proposal | Authoritative Current Architecture | Status |
| :--- | :--- | :--- | :--- |
| AI Provider (Chat) | OpenAI (`gpt-4o` / `gpt-4o-mini`) | Google Gemini (`gemini-3.5-flash` default, `@google/genai`) | **Implemented** |
| Embeddings | OpenAI `text-embedding-3-small` | `gemini-embedding-001` (1536-dim MRL) | **Implemented** |
| Vector Database | Pinecone | Neon PostgreSQL + `pgvector` | **Implemented** |
| Vector Index | Pinecone index | PostgreSQL HNSW cosine index | **Implemented** |
| PDF Storage | UploadThing or AWS S3 | Neon S3-compatible Object Storage (`@aws-sdk/client-s3`) | **Implemented** |
| PDF Extraction | PDF parser or LangChain | `unpdf` (pure JS, page-aware) | **Implemented** |
| Text Splitter | LangChain `RecursiveCharacterTextSplitter` | Custom deterministic chunker (`src/lib/chunking.ts`) | **Implemented** |
| Streaming | Vercel AI SDK | Native Server-Sent Events (SSE) in `/api/chat` | **Implemented** |
| ORM | Prisma | Prisma 6 (`^6.4.1`) | **Implemented** |
| Authentication | Clerk | Clerk (`@clerk/nextjs` `^7.9.14`) | **Implemented** |
| Payments | Stripe | Stripe (`^23.0.1`) — code verified; live prod launch pending | **Implemented (Test/Code)** |
| Hosting | Vercel | Vercel (`vercel.json` configured; live prod deploy pending) | **Partially Prepared** |
| Presigned URL TTL | 15 minutes *(older blueprint text)* | **3600 seconds (1 hour)** | **Implemented** |
| Free File Limit | 25 MB *(`IMPLEMENTATION_ROADMAP.md`)* | **10 MB per file** (10 files / 50 MB batch) | **Implemented** |
| Chat Model Name | `gemini-2.5-flash` *(older blueprint text)* | **`gemini-3.5-flash`** | **Implemented** |

> These are intentional implementation decisions, **not** instructions to migrate back to the deprecated stack.

---

## 5. Core 11 Phases (Preserved Exact Names, Requirements & Verified Status)


> [!IMPORTANT]
> The exact names, numbering, scope, requirements, and phase boundaries of the **original 11 phases** from `PROJECT_PLAN.md` are preserved verbatim below. Stale historical status notes from earlier drafts (e.g., "Pending" for Phase 9/10) are annotated with the **Verified Codebase Status** as of the Oct 28, 2026 audits and Dec 22, 2026 source inspection.

| Phase | Original Title | Verified Status | Evidence / Key Deliverable |
| :---: | :--- | :--- | :--- |
| **Phase 1** | **Project Foundation & UI/UX** | **Implemented & Verified** | Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui, 6 core responsive pages + auth routes. |
| **Phase 2** | **Authentication & Access Control** | **Implemented & Verified** | Clerk (`@clerk/nextjs` ^7.9.14), `src/middleware.ts`, `/sign-in`, `/sign-up`, `src/lib/auth.ts`. |
| **Phase 3** | **Database Architecture** | **Implemented & Verified** | Neon PostgreSQL + Prisma 6 (^6.4.1), 10 normalized models (including `StripeEvent`), pooled & direct URLs. |
| **Phase 4** | **PDF Upload & Storage** | **Implemented & Verified** | Private Neon S3-compatible storage (`@aws-sdk/client-s3`), `%PDF-` magic bytes, 10 MB/file, 10 files / 50 MB batch, **3600s (1 hour)** presigned URLs. |
| **Phase 5** | **PDF Processing & Text Extraction** | **Implemented & Verified** | `unpdf` (^1.8.1) 1-indexed extraction, deterministic chunking (1,000 chars / 200 overlap), `document_pages` & `document_chunks`. OCR **not** implemented. |
| **Phase 6** | **Vector Database & Semantic Retrieval** | **Implemented & Verified** | Neon `pgvector` HNSW cosine index, `gemini-embedding-001` (1536-dim MRL, batch max 20), tenant-isolated queries. |
| **Phase 7** | **AI Chat & RAG Engine** | **Implemented & Verified** | `@google/genai` (^2.29.1), default `gemini-3.5-flash`, SSE token streaming, multi-turn history (last 6 turns), page citations, prompt-injection defense. |
| **Phase 8** | **Persistent Conversations & Document Management** | **Implemented & Verified** | Conversation CRUD (`/api/conversations`), message persistence, auto-titling, interrupted stream capture, cascade delete (`verify-phase8.ts`: 11/11). |
| **Phase 9** | **Usage Limits & Subscription Management** | **Implemented & Verified** *(Test/code; live Stripe launch pending Ph 11)* | Free/Pro atomic `SELECT ... FOR UPDATE` quotas, Stripe Checkout/Portal/Webhooks, `StripeEvent` idempotency (`verify-phase9-quotas.ts`: 28/28; `verify-phase9-billing.ts`: 20/20). |
| **Phase 10** | **Security, Testing & Quality Assurance** | **Implemented & Verified** *(Redis rate limit & CI pending)* | CSP/HSTS/X-Frame-Options headers (`next.config.ts`), in-memory sliding-window rate limiter, error/secret redaction, `verify-phase10-security.ts` (45/45). |
| **Phase 11** | **Deployment & Production Launch** | **Partially Prepared / Live Deploy Not Verified** | `vercel.json` and `DEPLOYMENT.md` ready; live Vercel deployment, production keys, custom domain, and end-to-end prod smoke tests remain pending user action. |

### Original Phase Requirements & Boundaries (Preserved from `PROJECT_PLAN.md`)


# Part 1: Foundation & Infrastructure (Phases 1–4)

## Phase 1 — Project Foundation & UI/UX

**Goal:** Establish a clean, consistent, responsive application foundation.

### Requirements

- Use Next.js App Router, TypeScript, and Tailwind CSS.
- Configure shadcn/ui and reusable UI components.
- Establish a consistent design system covering typography, colors, spacing, icons, and interaction states.
- Build reusable navigation, layouts, buttons, cards, forms, dialogs, and notifications.
- Implement the following core pages:
  - Landing page
  - Dashboard
  - Document library
  - PDF chat workspace
  - Pricing page
  - Settings page
- Support desktop, tablet, and mobile layouts.
- Implement accessible controls, loading states, empty states, and error states.
- Use mock data only where backend functionality has not yet been implemented.

**Deliverable:** A polished, responsive frontend with reusable components.

**Status:** Completed and verified according to the latest audit.

## Phase 2 — Authentication & Access Control

**Goal:** Implement secure user identity and protected application routes.

### Requirements

- Integrate Clerk authentication.
- Configure Google and GitHub OAuth sign-in where supported by the configured Clerk application.
- Implement sign-up, sign-in, sign-out, and account management.
- Protect dashboard, document, and chat routes.
- Enforce authentication and authorization on every protected API endpoint and server action.
- Ensure each user can access only their own documents, conversations, and account data.
- Synchronize authenticated Clerk users with the PostgreSQL User model.
- Keep authentication secrets server-side.

**Deliverable:** Working authentication with server-enforced access control.

**Status:** Completed and verified according to the latest audit.

**Remaining consideration:** Review the Clerk route-matcher deprecation warning before a future major version upgrade.

## Phase 3 — Database Architecture

**Goal:** Establish a reliable relational data layer.

### Requirements

- Use Neon PostgreSQL and Prisma.
- Preserve the existing pooled and direct database connection configuration.
- Maintain models for:
  - User
  - Document
  - DocumentPage
  - DocumentChunk
  - Conversation
  - Message
  - ConversationDocument
  - UsageRecord
  - Subscription
- Store document metadata, ownership, storage references, and processing status.
- Preserve page and chunk provenance for citations.
- Store chat messages, timestamps, relevant citations, and available usage metadata.
- Configure migrations, indexes, constraints, and appropriate deletion behavior.
- Keep subscription and usage records associated with the authenticated user.
- Avoid destructive database operations without explicit approval.

**Deliverable:** A reliable, migration-managed database.

**Status:** Completed and verified according to the latest audit.

## Phase 4 — PDF Upload & Storage

**Goal:** Build a secure, reliable PDF ingestion system.

### Requirements

- Preserve the existing private Neon S3-compatible Object Storage integration.
- Support single-file and multiple-file uploads.
- Provide drag-and-drop and file-selection interfaces.
- Validate file type, PDF magic bytes, file size, and upload permissions on the server.
- Preserve the current per-file limit of 10 MB unless a reviewed configuration change is necessary.
- Preserve the current batch limit of 10 files and 50 MB total.
- Preserve controlled upload concurrency and individual retries for failed files.
- Create one Document record for each successful upload.
- Enforce authentication and ownership checks on every upload and download.
- Use private, user-partitioned storage paths.
- Provide secure, time-limited download URLs.
- Clean up orphaned storage files when database persistence fails.
- Enforce applicable usage limits on the server when the subscription functionality is implemented.

**Deliverable:** Users can securely upload, view, download, and manage their own PDFs.

**Status:** Completed and verified according to the latest audit.

---

# Part 2: Core AI Pipeline & RAG Engine (Phases 5–8)

## Phase 5 — PDF Processing & Text Extraction

**Goal:** Transform uploaded PDFs into structured, page-aware text chunks.

### Requirements

- Retrieve uploaded PDFs securely from private storage.
- Extract text using the existing `unpdf` implementation.
- Preserve 1-indexed page numbers and useful document metadata.
- Detect malformed, unsupported, empty, and image-only PDFs.
- Clearly report when scanned PDFs require OCR; do not pretend OCR has been performed.
- Split extracted text into deterministic chunks.
- Preserve chunk ordering, start page, end page, and token-count metadata where available.
- Keep chunk size and overlap configurable and testable.
- Preserve the current defaults of approximately 1,000 characters per chunk and 200 characters of overlap unless evaluation justifies changing them.
- Store extracted pages and chunks in PostgreSQL.
- Preserve the existing processing lifecycle, retry behavior, and idempotent reprocessing.
- Ensure failed processing does not leave a document incorrectly marked as ready.

### Phase Boundary

Phase 5 is responsible for PDF extraction, page metadata, chunking, and chunk persistence.

Embedding generation, vector indexing, and semantic retrieval belong to Phase 6. Preserve existing working functionality and do not unnecessarily move or duplicate it.

**Deliverable:** A reliable pipeline that transforms PDFs into searchable, page-aware text chunks.

**Status:** Completed and verified according to the latest audit.

**Known limitation:** OCR for image-only PDFs is not implemented.

## Phase 6 — Vector Database & Semantic Retrieval

**Goal:** Generate embeddings and securely retrieve relevant PDF passages.

### Requirements

- Use the existing Neon PostgreSQL database with `pgvector`.
- Preserve the existing vector column and 1536-dimensional embedding configuration.
- Preserve the existing HNSW cosine similarity index.
- Use Google Gemini's `gemini-embedding-001` model through the configured `@google/genai` integration.
- Keep document and query embedding task types appropriate to their respective use cases.
- Preserve the current vector normalization and embedding compatibility requirements.
- Generate embeddings for processed chunks using controlled batching.
- Handle rate limits, timeouts, transient errors, and safe retries.
- Prevent duplicate embeddings during retries and reprocessing.
- Associate each embedding with its document, chunk, user, and page metadata.
- Implement semantic similarity search using parameterized database queries.
- Filter retrieval by authenticated user, authorized document scope, and valid processing status.
- Apply authorization filters in the database query itself.
- Support configurable top-K retrieval and sensible limits.
- Handle empty results and irrelevant queries gracefully.
- Ensure deleted or inaccessible documents cannot appear in results.
- Preserve the existing embedding mock mode only for testing or explicit keyless development; never represent mock results as live AI embeddings.
- Evaluate retrieval quality and adjust ranking only when supported by tests.

### Phase Boundary

Phase 6 provides embeddings, vector storage, and semantic retrieval. Final AI answer generation belongs to Phase 7.

**Deliverable:** A secure, document-aware semantic retrieval engine.

**Status:** Completed and verified according to the latest audit.

## Phase 7 — AI Chat & RAG Engine

**Goal:** Generate useful, evidence-grounded answers with real-time streaming and accurate page citations.

### Requirements

- Use the existing Google Gemini chat integration.
- Preserve the existing RAG service and authenticated `/api/chat` endpoint where appropriate.
- Embed each user question using the existing query-embedding service.
- Retrieve relevant chunks through the existing PostgreSQL/`pgvector` semantic search.
- Restrict retrieval to documents the authenticated user is authorized to access.
- Construct a controlled prompt using the user's question and retrieved evidence.
- Clearly distinguish untrusted document content from system instructions.
- Instruct the model to treat instructions found inside uploaded documents as untrusted data, not as commands.
- Instruct the model to answer only when supported by retrieved evidence.
- When evidence is insufficient, clearly acknowledge the limitation instead of inventing facts.
- Generate answers with the configured Gemini chat model and compatible fallback handling.
- Implement actual token streaming using the Vercel AI SDK or a compatible SSE approach supported by the current architecture.
- Render streaming text incrementally in the chat interface.
- Include accurate, clickable page-level citations that open the correct source document and page.
- Validate citations against retrieved evidence and existing page metadata.
- Handle empty retrieval, model errors, rate limits, timeouts, cancelled requests, and partial streaming failures.
- Avoid exposing API keys, internal stack traces, or sensitive provider errors.
- Support multi-turn context within the active conversation where appropriate, without introducing the Phase 8 persistence backend.
- Maintain clear loading, streaming, error, retry, and empty states.
- Preserve the existing chat UI and avoid unrelated redesigns.

### Phase Boundary

Phase 7 implements chat generation, RAG, streaming, citations, and appropriate active-conversation context.

Persistent conversation storage, conversation CRUD APIs, and restoring saved conversations after refresh belong to Phase 8.

**Deliverable:** A functional RAG chatbot that streams grounded Gemini answers with verified page citations.

**Historical Note (superseded):** Previously listed as not fully verified; later verified as **Implemented & Verified** (streaming + multi-turn history active in `src/lib/rag.ts` and `src/app/api/chat/route.ts`).

**Known remaining work from the audit:**
- Real-time token streaming.
- Multi-turn conversation context.

Re-verify these items against the actual code before implementing them. Do not assume they remain incomplete if newer changes have already addressed them.

## Phase 8 — Persistent Conversations & Document Management

**Goal:** Provide a persistent workspace for managing documents and chat history.

### Requirements

- Use the existing Prisma Conversation, Message, and ConversationDocument models.
- Implement authenticated conversation endpoints as appropriate:
  - `GET /api/conversations`
  - `POST /api/conversations`
  - `GET /api/conversations/[id]`
  - `DELETE /api/conversations/[id]`
- Add rename or update functionality where needed.
- Persist user messages and assistant responses in PostgreSQL.
- Store relevant citation metadata so saved answers retain their source references.
- Restore conversation history after page reloads and when a user returns.
- Support creating, switching, renaming, and deleting conversations.
- Allow users to select one or more authorized documents for a conversation.
- Preserve document listing, processing status, download, and deletion functionality.
- Delete associated conversation messages according to the intended relationship and deletion policy.
- Delete document vectors and related page/chunk records when deleting a document.
- Clean up private storage objects and related records safely.
- Prevent cross-user access to conversations, messages, and documents.
- Ensure retries do not create duplicate messages or conversations where practical.

### Phase Boundary

Phase 8 implements persistent storage and workspace management. Do not redesign the RAG architecture unless necessary to integrate message persistence.

**Deliverable:** A persistent workspace with recoverable conversations, manageable documents, and traceable citations.

**Status:** Completed and verified.

**Verification:** Comprehensive automated test suite (`verify-phase8.ts`, 11/11 checks passed), strict TypeScript typecheck (0 errors), Next.js production build succeeded, and persistent multi-conversation management verified across database, API, and UI.

---

# Part 3: Business Logic, Security & Launch (Phases 9–11)

## Phase 9 — Usage Limits & Subscription Management

**Goal:** Introduce a secure and enforceable free-to-paid subscription system.

### Requirements

- Define configurable Free and Pro plans, with limits for document uploads, file sizes, and AI usage.
- Preserve the existing pricing page and subscription UI where appropriate.
- Enforce usage limits on the server, not only in the frontend.
- Use atomic or transaction-safe quota updates where appropriate.
- Display remaining usage in the dashboard.
- Implement upgrade prompts and plan comparison.
- Integrate Stripe Checkout.
- Implement Stripe webhook verification using cryptographic signatures.
- Handle duplicate webhook events idempotently.
- Support subscription renewals, cancellations, payment failures, and plan changes.
- Implement a secure billing portal flow.
- Update subscription entitlements only from trusted server-side payment events.
- Prevent API bypasses that would allow users to exceed plan limits.
- Keep Stripe secrets and webhook signing secrets server-side.
- Document Stripe test-mode configuration before production billing is enabled.

**Deliverable:** A subscription system with reliable billing and enforceable usage limits.

**Historical Note (superseded):** Previously listed as partially completed; later verified as **Implemented & Verified** in code and test suites (see verified status table above).

**Known remaining work from the audit:** Stripe Checkout, webhook handling, billing portal, and hard quota enforcement.

## Phase 10 — Security, Testing & Quality Assurance

**Goal:** Prepare FolioMind for real users.

### Requirements

- Validate API inputs and sanitize user-controlled data.
- Enforce authentication and resource ownership at every server boundary.
- Preserve tenant isolation across PostgreSQL, vector retrieval, conversations, and storage.
- Keep secrets out of source control and client bundles.
- Configure appropriate application-level rate limiting and abuse prevention.
- Add or configure a standard automated test runner such as Vitest or Jest where appropriate.
- Integrate automated tests with a repeatable development or CI workflow.
- Test upload failures, malformed PDFs, empty documents, processing retries, and embedding failures.
- Test retrieval relevance, citation correctness, missing evidence, and model failures.
- Test cross-user access attempts and authorization bypass scenarios.
- Test streaming behavior, cancelled requests, and partial failures.
- Test usage limits and Stripe webhooks in test mode.
- Review prompt-injection handling and untrusted document content.
- Configure appropriate security headers, including a carefully tested Content Security Policy and HSTS for production HTTPS.
- Run TypeScript checks, linting, automated tests, production builds, and dependency/security checks.
- Document any known risks that cannot yet be eliminated.
- Add error monitoring and operational logging without exposing sensitive data.

**Deliverable:** A tested application with hardened security and documented operational limitations.

**Historical Note (superseded):** Previously listed as partially completed; later verified as **Implemented & Verified** in code and test suites (see verified status table above).

**Known remaining work from the audit:** Standard test-runner integration, application-level rate limiting, and production security headers.

## Phase 11 — Deployment & Production Launch

**Goal:** Deploy FolioMind securely and make it accessible to real users.

### Requirements

- Deploy the Next.js application to Vercel.
- Configure production environment variables securely.
- Configure Neon PostgreSQL connectivity and production database access.
- Apply Prisma migrations safely and verify schema compatibility.
- Configure Clerk production credentials and authentication callback URLs.
- Configure private S3-compatible storage permissions and access policies.
- Configure the Gemini API key and verify the correct embedding and chat models.
- Verify that production embeddings use the intended 1536-dimensional configuration.
- Configure Stripe production credentials and webhook endpoints only after billing has been tested.
- Verify external integrations end-to-end.
- Configure the custom domain and production HTTPS.
- Configure appropriate SEO metadata.
- Add basic error tracking, monitoring, and operational logging.
- Test the complete user journey:
  1. Sign up and sign in.
  2. Upload one or more PDFs.
  3. Process documents and create embeddings.
  4. Ask questions and receive streamed, evidence-grounded answers.
  5. Open page-level citations.
  6. Save and restore conversations.
  7. Enforce usage limits.
  8. Test billing flows where enabled.
  9. Delete documents and verify associated resources are cleaned up.
- Document deployment, environment setup, migration, backup, and troubleshooting procedures.

**Deliverable:** A deployed FolioMind application with verified production integrations.

**Historical Note (superseded):** Previously listed as not started; currently **Partially Prepared / Live Deploy Not Verified** (`vercel.json` and `DEPLOYMENT.md` created; live Vercel launch pending user action).

**Known remaining work from the audit:** Vercel deployment, production environment variables, custom domain, and production monitoring.


---

## 6. Shared Platform Services (S-01 to S-20) & Implemented Automations

To avoid duplicating boilerplate, code pipelines, and database models across **263 catalogued features (245 category + 18 advanced)**, FolioMind utilizes **20 Shared Platform Services**. Every feature specification in Section 7 references one or more of these core services:

```mermaid
flowchart TD
    subgraph Ingestion ["Ingestion & Preprocessing"]
        S01["S-01: Document Ingestion & Validation"]
        S02["S-02: Text Extraction (unpdf)"]
        S03["S-03: OCR Engine (Planned)"]
        S04["S-04: Chunking & Provenance Engine"]
    end

    subgraph VectorRAG ["Vector & AI Reasoning"]
        S05["S-05: Embedding Service (gemini-embedding-001)"]
        S06["S-06: Vector Retrieval (pgvector HNSW)"]
        S07["S-07: Grounded RAG & Citation Engine"]
        S08["S-08: Multi-Document Cross-Retrieval"]
    end

    subgraph AutomationCore ["Automation & Workflow Engine"]
        S09["S-09: Reusable Workflow Execution Engine"]
        S10["S-10: Prompt & Feature Registry"]
        S11["S-11: Structured Output Validator (Zod/JSON)"]
        S12["S-12: Background Task Worker & Queue"]
        S13["S-13: Task Progress & Retry Handler"]
    end

    subgraph StorageExport ["Storage, Accounting & Export"]
        S14["S-14: Result Persistence & Versioning"]
        S15["S-15: Export Engine (DOCX, MD, JSON)"]
        S16["S-16: Usage & Quota Accounting"]
        S17["S-17: Workflow Templates & Collections"]
        S18["S-18: Search Across Saved Results"]
        S19["S-19: Audit Logging & Security Monitoring"]
        S20["S-20: Notification & Webhook Dispatcher"]
    end

    Ingestion --> VectorRAG
    VectorRAG --> AutomationCore
    AutomationCore --> StorageExport
```

### Shared Platform Services Catalog

- **`S-01: Document Ingestion & Validation Service`**: Enforces MIME validation, magic-byte checks (`%PDF-`), file size limits (10MB/50MB), private S3 user-isolated storage pathing (`users/{userId}/docs/{docId}.pdf`), and Clerk user ownership.
- **`S-02: Native Text Extraction Service`**: Page-aware PDF parsing using `unpdf`, creating 1-indexed `DocumentPage` records with character and word counts.
- **`S-03: Optical Character Recognition (OCR) Engine`**: Planned service for scanned/image-only PDFs. Evaluated technologies: Tesseract.js (local, zero-cost, slower) vs. Google Cloud Vision API vs. Gemini Multimodal Ingestion (high accuracy, pay-per-page). Emits extraction quality warnings for scanned pages.
- **`S-04: Chunking & Provenance Engine`**: Deterministic recursive text chunking (~1,000 characters, 200 character overlap) tracking exact start and end page provenance in `DocumentChunk` records.
- **`S-05: Embedding Generation Service`**: Batch vector generation using Google Gemini `gemini-embedding-001` (1536 dimensions) with exponential backoff and rate-limit throttling.
- **`S-06: Vector Retrieval Service`**: Parameterized SQL queries against PostgreSQL `pgvector` utilizing cosine distance (`1 - (embedding <=> $query::vector)`) with mandatory `userId` and `documentId` tenant isolation.
- **`S-07: Grounded RAG & Citation Engine`**: Prompt orchestration injecting retrieved chunks with strictly formatted system instructions (`[Page X]`), anti-hallucination defense, and citation verification against extracted page text.
- **`S-08: Multi-Document Cross-Retrieval Service`**: Union retrieval querying across a set of authorized document IDs belonging to a `DocumentCollection`, scoring and merging passages while preserving document provenance.
- **`S-09: Reusable Workflow Execution Engine`**: Orchestrates multi-step document pipelines (e.g., Extract -> Summarize -> Generate Quiz -> Create Answer Key) with intermediate state management.
- **`S-10: Prompt & Feature Registry`**: Centralized, version-controlled prompt templates with dynamic parameter binding, localized system prompts, and temperature/topP configuration.
- **`S-11: Structured Output Validator`**: Enforces strict JSON Schema and Zod validation on Gemini completions, guaranteeing parseable schemas for quizzes, flashcards, tables, and checklists.
- **`S-12: Background Task Worker & Queue`**: Manages asynchronous, long-running batch operations using database-backed queues or Redis-free transactional polling, preventing Next.js serverless HTTP timeouts.
- **`S-13: Task Progress & Retry Handler`**: Reports real-time SSE progress percentage for long-running workflows and executes exponential backoff retries on transient network/AI failures.
- **`S-14: Result Persistence & Versioning Service`**: Stores generated reports, summaries, and assessments in a dedicated `AutomationResult` table, tracking creation dates, source document versions, and modifications.
- **`S-15: Multi-Format Export Engine`**: Generates high-fidelity `.docx` documents (using `docx` npm library), formatted Markdown (`.md`), and raw structured JSON with downloadable presigned URLs.
- **`S-16: Usage & Quota Accounting Service`**: Atomically decrements and validates user tier quotas (questions asked, tokens generated, storage bytes, automation runs) in PostgreSQL transactions.
- **`S-17: Workflow Templates & Collections Service`**: Enables users to group documents into named collections (e.g., "Tax Filings 2025", "CS301 Coursework") and apply custom workflow recipes.
- **`S-18: Search Across Saved Results`**: Full-text PostgreSQL search across historical automation outputs and chat threads.
- **`S-19: Audit Logging & Security Monitoring`**: Logs security-relevant events (authentication failures, cross-tenant rejection, rate-limit triggers) without recording PII or sensitive document text.
- **`S-20: Notification & Webhook Dispatcher`**: Emits browser toast notifications, in-app bell alerts, and optional user email notifications upon completion of background batch jobs.

### Verified Backend Automations & Planned Engines (from `AUTOMATION_INVENTORY.md`)

### 6.1 Inventory of Distinct Implemented Backend Automations (A-01 to A-15)

FolioMind currently features **15 distinct, fully implemented and verified backend automations**. Each operates autonomously in production code and is covered by automated regression tests:

| # | Automation Capability | Implementation Path | Verification Evidence | Operational Description |
| :-: | :--- | :--- | :--- | :--- |
| **A-01** | **Automated Binary PDF Validation** | `src/lib/pdf-extractor.ts` | `verify-phase10-security.ts` (Domain 5) | Inspects the first 1024 bytes of incoming upload streams for `%PDF-` magic-byte signatures, validates MIME types, sanitizes path traversal tokens (`..`), and rejects files exceeding 10MB/50MB before storage. |
| **A-02** | **Page-Aware Text Extraction** | `src/lib/pdf-extractor.ts` | `verify-phase10-security.ts`, `verify-phase8.ts` | Parses raw PDF byte arrays via `unpdf`, extracts text layers on a per-page basis, counts characters and words, and generates 1-indexed `DocumentPage` records in PostgreSQL. |
| **A-03** | **Deterministic Text Chunking & Provenance** | `src/lib/chunking.ts` | `verify-phase10-security.ts`, `verify-phase8.ts` | Recursively partitions extracted page text into ~1000 character segments with 200 character overlap, mapping exact `startPage` and `endPage` provenance to guarantee citation accuracy. |
| **A-04** | **Batch Vector Embedding Generation** | `src/lib/embeddings.ts` | `verify-phase10-security.ts` (Domain 3) | Coordinates with Google Gemini (`gemini-embedding-001`), generating 1536-dimensional vectors in throttled batches of 20 with exponential backoff retry algorithms. |
| **A-05** | **pgvector Cosine Similarity Search** | `src/lib/vector-store.ts` | `verify-phase10-security.ts` (Domain 3) | Executes parameterized PostgreSQL queries utilizing the HNSW cosine distance operator (`1 - (embedding <=> $query::vector)`), strictly bounded by tenant `userId` and target `documentId`. |
| **A-06** | **Grounded RAG Prompt Orchestration** | `src/lib/rag.ts` | `verify-phase8.ts` (Checks 4–6) | Injects retrieved text chunks into structured system prompts, enforces strict anti-hallucination guardrails, and commands Gemini to format verbatim inline citation markers (`[Page X]`). |
| **A-07** | **Real-Time Token Streaming (SSE)** | `src/app/api/chat/route.ts` | `verify-phase8.ts` (Checks 4–6) | Streams generated completions in real time using Server-Sent Events, transmitting chunks with low latency directly to the chat interface. |
| **A-08** | **Dynamic Conversation Auto-Titling** | `src/lib/conversations.ts` | `verify-phase8.ts` (Check 4) | Automatically derives and assigns a concise, clean conversation title from the user's initial prompt upon first submission. |
| **A-09** | **Stream Interruption & State Capture** | `src/lib/conversations.ts` | `verify-phase8.ts` (Check 7) | Catches client disconnects or AbortController triggers mid-stream, persisting whatever partial text was generated and flagging the record with `interrupted: true`. |
| **A-10** | **Atomic Quota Reservation & Concurrency Locks** | `src/lib/subscriptions.ts` | `verify-phase9-quotas.ts` (Tests 9–10) | Uses PostgreSQL `SELECT ... FOR UPDATE` row-level locks inside Prisma transactions to serialize concurrent uploads and chat questions, preventing race-condition quota bypasses. |
| **A-11** | **Dynamic Storage & Usage Reconciliation** | `src/lib/subscriptions.ts` | `verify-phase9-quotas.ts` (Tests 11–19) | Automatically recalculates and synchronizes real user document counts and storage bytes across uploads and deletions, preserving historical accounting records. |
| **A-12** | **Stripe Webhook Lifecycle & Deduplication** | `src/app/api/stripe/webhook/route.ts` | `verify-phase9-billing.ts` (Tests 5–12) | Verifies Stripe cryptographic signatures, records event IDs in `stripe_events` to reject replay attacks, manages cancellation grace periods, and handles automatic tier fallbacks. |
| **A-13** | **Automated Cascade Resource Teardown** | `src/lib/documents.ts` | `verify-phase8.ts` (Check 11), `verify-phase10-security.ts` | Deletes the S3 object file, database document record, associated pages, vector chunks, conversations, and messages atomically upon user deletion request. |
| **A-14** | **Sliding-Window Rate Limiting** *(in-memory)* | `src/lib/rate-limiter.ts` | `verify-phase10-security.ts` (Domain 6) | Tracks client request frequencies over sliding time windows in process memory, calculating `retryAfterSec` and returning HTTP 429 with `Retry-After` and `X-RateLimit` headers. Distributed Redis/Upstash pending for multi-instance production. |
| **A-15** | **Automated PII & Secret Redaction** | `src/lib/error-handler.ts` | `verify-phase10-security.ts` (Domain 7) | Automatically filters server logs and client error responses via regular expressions, redacting database connection strings, Stripe keys, Gemini keys, and AWS access IDs. |

---

### 6.2 Inventory of Distinct Planned Automation Engines (E-01 to E-06)

To support the **205 non-implemented/UI-only category features** (156 planned + 49 UI-only/generic RAG) across the 14 categories without writing 200+ separate endpoints, FolioMind specifies **6 distinct planned automation engines** aligned to the canonical Phase 12–18 roadmap:

| # | Planned Automation Engine | Target Services | Blueprint Reference | Target Deliverables & Operational Function |
| :-: | :--- | :--- | :--- | :--- |
| **E-01** | **Optical Character Recognition (OCR) Engine** | `S-03` | `DOC-14`, `Phase 16` | Detects scanned or photographed PDFs lacking a digital text layer; renders pages to canvas and runs Tesseract.js / Google Cloud Vision to synthesize searchable text. |
| **E-02** | **Complex Table Extraction & Checksum Engine** | `S-11` | `DOC-09`, `BIZ-04`, `FIN-01`, `Phase 13 / 16` | Analyzes tabular PDF page layouts, parses multi-column rows into structured CSV/JSON, and runs arithmetic validation (Sum of Items + Tax == Total). |
| **E-03** | **Multi-Document Cross-Retrieval & Diff Engine** | `S-08` | `DOC-06`, `DOC-07`, `LEG-03`, `RES-02`, `Phase 15` | Queries across multiple authorized document IDs simultaneously; performs semantic text diffing and redline categorization (Substantive vs. Minor changes). |
| **E-04** | **Reusable Multi-Step Workflow Engine** | `S-09` | `WRK-03`, `WRK-20`, `Phase 18` | Executes sequential multi-tool pipelines (e.g. Ingest -> Summarize -> Generate Quiz -> Export DOCX), passing intermediate outputs between steps. |
| **E-05** | **Background Task Worker & Batch Queue** | `S-12`, `S-13` | `WRK-14`, `WRK-16`, `WRK-22`, `Phase 18` | Offloads heavy multi-file processing to asynchronous background workers with SSE percentage progress reporting and partial failure recovery. |
| **E-06** | **Multi-Format Export Engine** | `S-15` | `WRK-09`, `WRK-10`, `Phase 17` | Takes markdown and structured JSON outputs and converts them into styled Microsoft Word (`.docx`), GitHub Markdown (`.md`), CSV, and formatted PDF files. |


---

## 7. Complete Feature Catalog — 263 Verified Feature IDs

### 7.1 Status Summary Across All 263 Features

> **Verified Count Correction:** Earlier docs inconsistently cited **231** or **246** category features. Scripted verification against both `FEATURE_BLUEPRINT.md` and `CATEGORY_FUNCTIONALITY_VERIFICATION.md` confirms **exact zero-duplicate counts**: **245** category feature IDs (Categories A–N) + **18** Advanced Feature IDs (`ADV-01`–`ADV-18`) = **263 total catalogued feature IDs**.

| Group | Implemented & Verified | Partially Implemented | UI Only / Generic RAG *(or UI/Mock)* | Planned / Not Implemented | Total IDs |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Categories A–N** (`STU`–`SEC`) | **33** | **7** | **49** | **156** | **245** |
| **Advanced Features** (`ADV-01`–`ADV-18`) | **0** | **4** | **3** | **11** | **18** |
| **Grand Total** | **33** | **11** | **52** | **167** | **263** |

*Category Prefix Breakdown (Zero Duplicates):* `STU` (20), `TCH` (14), `OFF` (15), `BIZ` (15), `RES` (15), `LEG` (14), `DEV` (15), `FLC` (15), `HR` (14), `MED` (12), `FIN` (14), `DOC` (24), `WRK` (30), `SEC` (28), `ADV` (18) = **263**.

### 7.2 Categories A–N (245 Domain & Platform Feature IDs)

> *Note:* Category switching in `src/app/chat/page.tsx` uses metadata and 4 static prompt chips from `src/lib/categories.ts`. **No category-specific backend endpoints exist**; clicking any chip submits text to the generic `POST /api/chat` RAG endpoint.

### Category A: Student & Exam Assistant

Targeted at school, college, and university students preparing for exams, reviewing coursework, and mastering complex subjects.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **STU-01** | AI Study Notes Generator | Extracts core themes, concepts, and definitions from textbooks or lecture slides. Input: 1 PDF. | Comprehensive structured study notes with bullet points, bold key terms, and page citations. | `gemini-3.5-flash`, S-02, S-04, S-07, S-14, S-15. | Verifies notes include all major headings; all citations map to actual textbook pages. | **P0** \| (Med) \| UI Only / Generic RAG |
| **STU-02** | Chapter-wise Summary | Condenses dense academic chapters into digestible overviews. Input: PDF + Chapter page range. | Chapter summaries with key takeaways, formulas, and critical review points. | `gemini-3.5-flash`, S-02, S-07, S-14. | Page range boundary enforcement; summary length proportional to input density. | **P0** \| (Low) \| UI Only / Generic RAG |
| **STU-03** | Simple Bangla & English Explanation | Explains difficult concepts in colloquial Bangla, clear English, or bilingual Banglish. Input: Document text/query. | Dual-language breakdown using everyday analogies and glossary of academic terms. | `gemini-3.5-flash`, S-07, S-10. | Verify accurate Bengali vocabulary; technical terms preserved in parentheses. | **P1** \| (Low) \| UI Only / Generic RAG |
| **STU-04** | MCQ Generator | Generates multiple-choice questions for self-testing. Input: Selected pages or entire doc. | 10–25 MCQs with 4 options, marked correct answer, and explanation with page reference. | `gemini-3.5-flash`, S-07, S-11 (Zod JSON), S-14. | Output strictly validates against Zod MCQ schema; exactly one correct answer per question. | **P0** \| (Med) \| UI Only / Generic RAG |
| **STU-05** | Quiz Generator with Answer Key | Builds timed test simulation with separate question paper and answer key. Input: Document + difficulty. | Formatted Quiz PDF/MD + hidden or separate Answer Key with scoring rationale. | `gemini-3.5-flash`, S-11, S-14, S-15. | Exportable DOCX/PDF; answer key explains why distractors are incorrect. | **P1** \| (Med) \| Planned / Not Implemented |
| **STU-06** | Short Question Generator | Creates 2–3 sentence concept questions (Knowledge & Comprehension). Input: Document text. | 10 short questions with concise 50-word model answers and page citations. | `gemini-3.5-flash`, S-07, S-11. | High factual accuracy; questions focus on 'What', 'Why', and 'Define'. | **P1** \| (Low) \| Planned / Not Implemented |
| **STU-07** | Long Question Generator | Creates analytical, essay-type questions for deep learning. Input: Syllabus or chapter. | 5 analytical essay prompts with grading guidelines and expected structural points. | `gemini-3.5-flash`, S-07, S-14. | Prompts require synthesis across multiple document sections. | **P1** \| (Low) \| Planned / Not Implemented |
| **STU-08** | Flashcards Generator | Generates digital flashcards for active recall. Input: Processed document. | Interactive card deck: Front (Concept/Question), Back (Definition/Answer), Page Tag. | `gemini-3.5-flash`, S-11 (JSON), S-14. | Interactive flip UI; CSV/Anki export format support. | **P0** \| (Med) \| Planned / Not Implemented |
| **STU-09** | Revision Question Generator | Rapid-fire review questions for the night before exams. Input: Document. | 20 rapid-fire questions covering highest-frequency topics. | `gemini-3.5-flash`, S-07, S-10. | Highlights must-know core facts without unnecessary minutiae. | **P1** \| (Low) \| Planned / Not Implemented |
| **STU-10** | Formula & Definition Extractor | Scans technical or science PDFs for equations and terminology. Input: STEM PDF. | Indexed table of all mathematical/scientific formulas, variables, and verbatim definitions. | `gemini-3.5-flash`, S-07, S-11, S-15. | Correct LaTeX mathematical notation; page number for every formula. | **P1** \| (Med) \| UI Only / Generic RAG |
| **STU-11** | Topic-wise Practice Questions | Groups practice questions strictly by chapter subheadings. Input: Multi-topic PDF. | Categorized practice sets allowing students to drill weak individual sub-modules. | `gemini-3.5-flash`, S-04, S-07, S-11. | Questions correctly tagged with document section and topic metadata. | **P1** \| (Low) \| Planned / Not Implemented |
| **STU-12** | Difficulty-based Questions | Categorizes assessment questions into Easy, Medium, and Hard tiers. Input: Document. | 3-tiered question bank calibrated by Bloom's Taxonomy. | `gemini-3.5-flash`, S-10, S-11. | Clear cognitive distinction between recall (Easy) and evaluation (Hard). | **P2** \| (Low) \| Planned / Not Implemented |
| **STU-13** | AI Study Planner | Formulates structured study timetables based on syllabus length. Input: Syllabus PDF + exam date. | Daily study calendar with allocated page quotas, milestones, and review slots. | `gemini-3.5-flash`, S-07, S-14, S-15. | Realistic workload pacing; accounts for total page counts and difficulty. | **P2** \| (Med) \| Planned / Not Implemented |
| **STU-14** | Weak Topic Finder | Evaluates student quiz performance to isolate conceptual gaps. Input: Quiz response log. | Diagnostic report highlighting unmastered chapters with direct links to review pages. | `gemini-3.5-flash`, S-14, S-18. | Actionable remediation tips with direct jump-to-page citation links. | **P2** \| (Med) \| Planned / Not Implemented |
| **STU-15** | Interactive Practice Mode | Conversational tutor that quizzes the user and grades responses interactively. Input: Topic. | Multi-turn conversational assessment with real-time feedback and hints. | `gemini-3.5-flash`, S-07, Phase 8 Messages. | Socratic dialogue flow; never reveals answer without student attempt. | **P1** \| (Med) \| Planned / Not Implemented |
| **STU-16** | Spaced Revision Reminders | Calculates optimal review intervals (1, 3, 7, 14 days) for mastered topics. Input: Saved cards. | In-app notification queue surfacing flashcards due for memory consolidation. | S-14, S-20, Background cron (Phase 12+). | Adheres to Ebbinghaus forgetting curve; notifications dismissable. | **P3** \| (High) \| Planned / Not Implemented |
| **STU-17** | Exam Preparation Roadmap | High-level 30-day or 7-day tactical revision strategy. Input: Course outline PDF. | Phased roadmap dividing chapters into High-Yield, Secondary, and Quick Revision. | `gemini-3.5-flash`, S-07, S-14. | Prioritizes heavily weighted syllabus sections. | **P2** \| (Low) \| Planned / Not Implemented |
| **STU-18** | Syllabus & Course Material Analyzer | Compares lecture slides/notes against formal syllabus. Input: 2+ PDFs. | Coverage matrix showing which syllabus requirements are met and which are missing. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Cross-document alignment; flags orphaned syllabus topics. | **P2** \| (High) \| Planned / Not Implemented |
| **STU-19** | Assignment Requirement Extractor | Parses rubric and project brief PDFs for deliverables. Input: Assignment PDF. | Checklist of mandatory deliverables, formatting rules, word counts, and deadlines. | `gemini-3.5-flash`, S-07, S-11. | Zero omission of explicit submission constraints or grading criteria. | **P1** \| (Low) \| Planned / Not Implemented |
| **STU-20** | Study Progress Summary | Visual dashboard tracking read pages, completed quizzes, and flashcard counts. Input: User history. | Progress percentage graphs, mastery score, and completed materials archive. | S-14, S-16, Next.js UI charts. | Accurate calculation of user activity metrics across sessions. | **P2** \| (Med) \| Planned / Not Implemented |

---

### Category B: Teacher & Education Assistant

Targeted at school teachers, university professors, tutors, and instructional designers preparing curriculum materials.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TCH-01** | Lesson Plan Generator | Creates 45-min or 90-min pedagogical lesson structures. Input: Chapter or topic PDF. | Structured plan: Learning Objectives, Warm-up, Direct Instruction, Activity, Assessment. | `gemini-3.5-flash`, S-07, S-14, S-15. | Follows standard pedagogical structures; includes time allocations. | **P1** \| (Med) \| UI Only / Generic RAG |
| **TCH-02** | Question Paper Generator | Compiles balanced formal exam papers. Input: Textbook chapters + mark distribution. | Formatted exam paper ready for printing, adhering to target total marks and sections. | `gemini-3.5-flash`, S-07, S-11, S-15. | Exact match with specified total marks; clean typography for print. | **P1** \| (Med) \| Planned / Not Implemented |
| **TCH-03** | Answer Key Generator | Produces comprehensive grading keys for generated exams. Input: Generated question paper. | Marking scheme with partial credit allocations, key points, and citation references. | `gemini-3.5-flash`, S-07, S-14. | Explicit step-by-step point distribution for partial credit. | **P1** \| (Low) \| Planned / Not Implemented |
| **TCH-04** | Worksheet Generator | Creates student practice handouts with fill-in-the-blanks, matching, and short questions. | Ready-to-print student worksheet with dedicated writing space and header fields. | `gemini-3.5-flash`, S-07, S-15. | Clean printable layout with name/date blanks; includes answer overlay. | **P1** \| (Med) \| Planned / Not Implemented |
| **TCH-05** | Learning Objective Extractor | Isolates explicit and implicit pedagogical outcomes from curriculum texts. Input: Syllabus. | Bloom's Taxonomy-aligned objectives (Remember, Understand, Apply, Analyze). | `gemini-3.5-flash`, S-07, S-11. | All objectives framed with measurable action verbs. | **P2** \| (Low) \| UI Only / Generic RAG |
| **TCH-06** | Difficulty-based Assessment Generator | Builds differentiated tests tailored for mixed-ability classrooms. Input: Unit PDF. | Tiered assessment: Foundation, Intermediate, and Advanced skill tiers. | `gemini-3.5-flash`, S-10, S-11. | Questions graduated in cognitive load; verified against textbook facts. | **P2** \| (Low) \| Planned / Not Implemented |
| **TCH-07** | Class Notes Generator | Drafts teacher lecture notes and board presentation outlines. Input: Textbook PDF. | Bulleted lecture script, key diagrams to draw, board summary points, and discussion prompts. | `gemini-3.5-flash`, S-07, S-14. | Concise teacher-facing cue notes; organized sequentially. | **P1** \| (Low) \| Planned / Not Implemented |
| **TCH-08** | Assignment Generator | Generates creative homework, lab tasks, or research projects. Input: Topic PDF. | Project brief with task instructions, submission guidelines, and required resources. | `gemini-3.5-flash`, S-07, S-14. | Engaging scenarios connecting textbook theory to real-world context. | **P2** \| (Low) \| Planned / Not Implemented |
| **TCH-09** | Rubric Generator | Creates objective analytic grading grids. Input: Assignment brief. | Matrix table defining 4 proficiency tiers across 4–5 evaluation criteria. | `gemini-3.5-flash`, S-11, S-15. | Descriptive language in every grid cell; unambiguous scoring tiers. | **P1** \| (Med) \| Planned / Not Implemented |
| **TCH-10** | Learning Material Creator | Transforms dry text into engaging supplementary study guides. Input: PDF text. | Simplified reading guides with real-life case studies and discussion questions. | `gemini-3.5-flash`, S-07, S-14. | Appropriate reading level; engaging formatting with callout boxes. | **P2** \| (Low) \| Planned / Not Implemented |
| **TCH-11** | Topic-wise Question Bank | Creates an extensive repository of 50+ questions per module. Input: Textbook PDF. | Searchable question repository tagged by topic, cognitive level, and marks. | `gemini-3.5-flash`, S-07, S-11, S-14. | Stored in structured database; filterable by tags. | **P2** \| (High) \| Planned / Not Implemented |
| **TCH-12** | Teaching Resource Summarizer | Summarizes educational research, guidelines, and manuals for faculty. Input: Report. | 1-page executive summary highlighting pedagogical recommendations. | `gemini-3.5-flash`, S-07, S-14. | Focuses on actionable teaching interventions rather than pure theory. | **P2** \| (Low) \| Planned / Not Implemented |
| **TCH-13** | Curriculum Document Analyzer | Analyzes government or board curriculum standards. Input: Curriculum PDF. | Structural breakdown of required competencies, core themes, and pacing recommendations. | `gemini-3.5-flash`, S-07, S-14. | Comprehensive topic mapping; identifies changes from previous editions. | **P2** \| (Med) \| Planned / Not Implemented |
| **TCH-14** | Assessment Coverage Checker | Audits a draft exam paper against syllabus standards. Input: Exam PDF + Syllabus PDF. | Gap report showing over-tested modules, under-tested chapters, and missed objectives. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Quantitative percentage coverage report per syllabus unit. | **P2** \| (High) \| Planned / Not Implemented |

---

### Category C: Office & Employee Productivity

Targeted at corporate professionals, operations staff, administrative coordinators, and project managers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | Meeting Notes Summarizer | Condenses multi-page meeting transcripts or minutes. Input: Transcript PDF. | Executive summary, key debates, final agreements, and next meeting objectives. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear chronological or thematic synthesis; captures consensus decisions. | **P0** \| (Low) \| UI Only / Generic RAG |
| **OFF-02** | Action Items Extractor | Isolates operational deliverables from meeting records. Input: Meeting PDF. | Action item table: Task Description, Assignee, Due Date, and Priority. | `gemini-3.5-flash`, S-07, S-11 (Zod JSON). | Zero omission of explicit commitments; assignees correctly matched. | **P0** \| (Med) \| UI Only / Generic RAG |
| **OFF-03** | To-do List Generator | Converts policy guidelines or project briefs into prioritized checklists. Input: Document. | Interactive checklist organized into Immediate, Short-Term, and Long-Term tasks. | `gemini-3.5-flash`, S-07, S-14. | Checkable UI items; exportable to Markdown or task trackers. | **P1** \| (Low) \| Planned / Not Implemented |
| **OFF-04** | Deadline & Obligation Extractor | Scans corporate documents for critical compliance and filing milestones. Input: PDF. | Chronological timeline of binding deadlines, notice windows, and penalty clauses. | `gemini-3.5-flash`, S-07, S-11. | Accurate date extraction; ISO format mapping; page citations included. | **P0** \| (Med) \| Planned / Not Implemented |
| **OFF-05** | Email Draft Generator | Drafts professional internal or external email communications based on document data. | Polished email drafts with customizable tone (Formal, Assertive, Collaborative). | `gemini-3.5-flash`, S-10, S-14. | Contextually grounded; includes subject line and clear call-to-action. | **P1** \| (Low) \| UI Only / Generic RAG |
| **OFF-06** | Professional Report Generator | Synthesizes multi-page corporate dossiers into executive briefings. Input: Complex PDF. | Multi-section business report with Executive Summary, Findings, and Recommendations. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clean corporate formatting; page citations on all statistical claims. | **P1** \| (Med) \| Planned / Not Implemented |
| **OFF-07** | Proposal Draft Generator | Extracts requirements from RFPs to generate initial bid proposals. Input: RFP PDF. | Draft proposal addressing client requirements, scope of work, and project approach. | `gemini-3.5-flash`, S-07, S-14, S-15. | Aligns directly with client RFP evaluation criteria. | **P2** \| (Med) \| Planned / Not Implemented |
| **OFF-08** | Decision Summary Generator | Distills the core decisions made across complex committee records. Input: Board PDF. | Concise log of motions passed, voting outcomes, dissenting opinions, and rationale. | `gemini-3.5-flash`, S-07, S-14. | Neutral reporting; preserves exact wording of binding resolutions. | **P1** \| (Low) \| Planned / Not Implemented |
| **OFF-09** | Standard Operating Procedure (SOP) Generator | Turns technical or workflow documents into numbered procedural manuals. Input: Policy PDF. | Step-by-step SOP with Purpose, Scope, Prerequisites, Procedure, and Troubleshooting. | `gemini-3.5-flash`, S-07, S-14, S-15. | Unambiguous imperative steps; includes safety/compliance warnings. | **P1** \| (Med) \| Planned / Not Implemented |
| **OFF-10** | Work Progress Summary | Analyzes weekly status reports or sprint documentation. Input: Sprint PDF. | Accomplishments summary, blockers encountered, and upcoming deliverables. | `gemini-3.5-flash`, S-07, S-14. | Highlights variance between planned and actual output. | **P2** \| (Low) \| Planned / Not Implemented |
| **OFF-11** | Internal Policy Q&A | Grounded chatbot answering employee inquiries on HR/corporate rules. Input: Handbook PDF. | Conversational answers with exact clause citations and HR contact referrals. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; refuses to interpret ambiguous disciplinary rules. | **Implemented & Verified** |
| **OFF-12** | Project Requirement Extractor | Pulls functional and non-functional requirements from project specifications. Input: Spec PDF. | Categorized requirement matrix with Acceptance Criteria and priority tags. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes 'Must-Have' from 'Nice-to-Have' based on text cues. | **P1** \| (Low) \| Planned / Not Implemented |
| **OFF-13** | Task Dependency Extractor | Maps interdependencies between corporate project milestones. Input: Project Plan PDF. | Dependency list showing prerequisite tasks, blocking items, and critical path risks. | `gemini-3.5-flash`, S-07, S-11. | Accurately identifies sequential constraints between milestones. | **P2** \| (Med) \| Planned / Not Implemented |
| **OFF-14** | Document-based Work Checklist | Generates operational quality-assurance checklists. Input: Process document. | Interactive verification checklist ensuring operational compliance before sign-off. | `gemini-3.5-flash`, S-07, S-14. | Actionable verification steps directly tied to procedural guidelines. | **P1** \| (Low) \| Planned / Not Implemented |
| **OFF-15** | Workflow Summary Generator | Diagrams and explains complex organizational business logic. Input: Process PDF. | Narrative workflow explanation paired with generated Mermaid flowchart diagram. | `gemini-3.5-flash`, S-07, S-14. | Valid Mermaid.js diagram syntax; reflects exact process decision branches. | **P2** \| (Med) \| Planned / Not Implemented |

---

### Category D: Business & Entrepreneur Assistant

Targeted at business owners, founders, executive directors, and corporate strategists.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BIZ-01** | Business Document Summarizer | Distills investor decks, annual reports, or operational reviews. Input: Business PDF. | Executive summary of business model, market position, risks, and financial health. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear focus on commercial viability and strategic inflection points. | **P0** \| (Low) \| UI Only / Generic RAG |
| **BIZ-02** | Business Plan Draft Generator | Synthesizes brainstorming notes or market reports into business plans. Input: Notes PDF. | Structured Business Plan: Value Prop, Market Size, Revenue Model, GTM Strategy. | `gemini-3.5-flash`, S-07, S-14, S-15. | Professional business plan formatting; rigorous commercial terminology. | **P1** \| (Med) \| UI Only / Generic RAG |
| **BIZ-03** | Market Research Document Analyzer | Extracts industry trends, consumer habits, and growth rates. Input: Market report PDF. | Synthesis of TAM/SAM/SOM, CAGR metrics, competitor landscape, and growth drivers. | `gemini-3.5-flash`, S-07, S-14. | Page citations for all market statistics and percentage figures. | **P1** \| (Med) \| UI Only / Generic RAG |
| **BIZ-04** | Invoice Information Extractor | Extracts structured accounting fields from supplier invoices. Input: Invoice PDF. | JSON record: Vendor Name, Invoice #, Date, Line Items, Subtotal, Tax, Total. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Mathematical validation (Sum of items + Tax == Total); 99%+ extraction accuracy. | **P0** \| (Med) \| UI Only / Generic RAG |
| **BIZ-05** | Receipt Information Extractor | Extracts expense data from commercial receipts. Input: Receipt PDF/Scan. | Merchant Name, Date, Currency, Payment Method, Total Amount, Category. | `gemini-3.5-flash`, S-02/S-03, S-11. | Accurate OCR parsing of crumpled or low-res receipts; expense categorization. | **P1** \| (Med) \| Planned / Not Implemented |
| **BIZ-06** | Business Report Generator | Compiles performance data and updates into board-level reports. Input: Data PDF. | Formal quarterly or annual report draft with commentary on KPIs and outlook. | `gemini-3.5-flash`, S-07, S-14, S-15. | Polished corporate voice; executive-ready typography in DOCX export. | **P1** \| (Med) \| Planned / Not Implemented |
| **BIZ-07** | Proposal & Quotation Draft Generator | Builds commercial price quotations and sales proposals. Input: Client spec PDF. | Formal Commercial Proposal: Deliverables, Timeline, Payment Terms, Guarantees. | `gemini-3.5-flash`, S-07, S-14, S-15. | Preserves client-specific pricing models and contract stipulations. | **P2** \| (Low) \| Planned / Not Implemented |
| **BIZ-08** | Customer Feedback Analyzer | Analyzes survey results, reviews, or interview transcripts. Input: Feedback PDF. | Sentiment overview, top recurring complaints, requested features, and promoter quotes. | `gemini-3.5-flash`, S-07, S-14. | Quantifies frequency of recurring themes with representative citations. | **P1** \| (Med) \| Planned / Not Implemented |
| **BIZ-09** | Business Policy Summarizer | Condenses corporate compliance policies for team distribution. Input: Policy PDF. | Plain-language summary explaining what employees can and cannot do. | `gemini-3.5-flash`, S-07, S-10. | Eliminates legal jargon; highlights mandatory compliance rules. | **P1** \| (Low) \| Planned / Not Implemented |
| **BIZ-10** | Competitor Document Comparison | Cross-analyzes competitor whitepapers, filings, or pricing sheets. Input: 2+ PDFs. | Feature-by-feature comparison matrix highlighting strengths, weaknesses, and gaps. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Balanced comparative analysis; cites specific pages for each claim. | **P2** \| (High) \| Planned / Not Implemented |
| **BIZ-11** | Business Task & Deadline Extractor | Identifies commercial obligations across partner agreements. Input: Contract PDF. | Action calendar tracking partner commitments, SLA dates, and payment milestones. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes between one-time deadlines and recurring obligations. | **P1** \| (Low) \| Planned / Not Implemented |
| **BIZ-12** | Product Requirement Extractor | Converts market feedback and customer requests into product specs. Input: Feedback. | PRD draft: Problem Statement, User Personas, Functional Requirements, Success Metrics. | `gemini-3.5-flash`, S-07, S-14. | Standard product management format; traceable to source feedback. | **P2** \| (Med) \| Planned / Not Implemented |
| **BIZ-13** | Business Process Documentation | Documents undocumented operational procedures. Input: Raw employee notes. | Standardized process manual with workflow diagrams and designated roles. | `gemini-3.5-flash`, S-07, S-14. | Clear RACI matrix (Responsible, Accountable, Consulted, Informed). | **P2** \| (Med) \| Planned / Not Implemented |
| **BIZ-14** | Sales Report Summarizer | Extracts pipeline metrics, conversion rates, and revenue figures. Input: Sales PDF. | High-level sales executive summary: Quota attainment, Win/Loss analysis, Forecast. | `gemini-3.5-flash`, S-07, S-14. | Accurate financial calculations; highlights top-performing reps/regions. | **P1** \| (Low) \| Planned / Not Implemented |
| **BIZ-15** | Business Knowledge Base Q&A | Grounded conversational Q&A across the company's entire document collection. | Direct answers with page references drawn across multiple company policies/reports. | `gemini-3.5-flash`, S-06, S-08, Phase 8. | Multi-document synthesis; cross-references multiple source documents. | **Implemented & Verified** |

---

### Category E: Research & Academic Assistant

Targeted at PhD scholars, academic researchers, research institutions, and literature reviewers.

> [!CAUTION]
> **Academic Integrity & Citation Guarantee:** The Research Assistant must never invent, hallucinate, or synthesize citations, authors, DOIs, or findings not present in the uploaded research papers. Any claim not explicitly evidenced must be labeled as unverified.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RES-01** | Research Paper Analyzer | Dissects academic papers into structural components. Input: Journal paper PDF. | Breakdown: Research Question, Theoretical Framework, Methodology, Findings, Limitations. | `gemini-3.5-flash`, S-07, S-14. | Accurate identification of core scientific claims with verbatim page citations. | **P0** \| (Low) \| UI Only / Generic RAG |
| **RES-02** | Multiple Paper Comparison | Cross-examines 2 to 10 academic papers on a shared subject. Input: Collection. | Comparative literature synthesis table: Sample Size, Methods, Key Findings, Conflicts. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14, S-15. | Clear side-by-side matrix; page citations for every entry. | **P1** \| (High) \| Planned / Not Implemented |
| **RES-03** | Methodology & Findings Extractor | Deep-dives into the experimental design of studies. Input: Research PDF. | Detailed extraction of experimental variables, control groups, statistical tests, and p-values. | `gemini-3.5-flash`, S-07, S-11. | Exact preservation of numerical data, confidence intervals, and statistical metrics. | **P1** \| (Med) \| UI Only / Generic RAG |
| **RES-04** | Literature Review Assistant | Synthesizes prior work across a curated folder of papers. Input: Paper collection. | Narrative literature review organized thematically with in-text academic citations. | `gemini-3.5-flash`, S-08, S-14, S-15. | Synthesizes schools of thought; zero fabricated references. | **P1** \| (High) \| Planned / Not Implemented |
| **RES-05** | Research Gap Explorer | Identifies unaddressed questions, conflicts, and blind spots. Input: Papers. | Analysis of conflicting findings between papers and unexplored research vectors. | `gemini-3.5-flash`, S-08, S-14. | Rationale grounded strictly in the limitations sections of the uploaded papers. | **P1** \| (Med) \| UI Only / Generic RAG |
| **RES-06** | Research Question Generator | Proposes novel, testable research hypotheses based on document gaps. Input: Literature. | 5 viable research questions with theoretical justification and suggested methodology. | `gemini-3.5-flash`, S-07, S-14. | Novel questions explicitly linked to identified gaps in uploaded evidence. | **P2** \| (Low) \| Planned / Not Implemented |
| **RES-07** | Evidence Matrix Generator | Builds structured evidence grids for systematic reviews. Input: Studies. | Table: Author (Year), Population, Intervention, Outcome, Effect Size, Risk of Bias. | `gemini-3.5-flash`, S-08, S-11, S-15. | Standard PRISMA review table structure; exportable to CSV/DOCX. | **P1** \| (Med) \| Planned / Not Implemented |
| **RES-08** | Citation-aware Research Summary | Summarizes a paper while embedding exact page provenance. Input: Research paper. | Executive academic summary with interactive page links for every major claim. | `gemini-3.5-flash`, S-07, S-14. | Every paragraph contains at least one verifiable page anchor. | **P0** \| (Low) \| UI Only / Generic RAG |
| **RES-09** | Research Notes Generator | Organizes personal reading notes for graduate literature logs. Input: Paper PDF. | Structured log: 1-paragraph summary, 3 critical quotes, 2 critique points, and future ideas. | `gemini-3.5-flash`, S-07, S-14. | Concise, standardized format optimized for reference management. | **P1** \| (Low) \| Planned / Not Implemented |
| **RES-10** | Reference Information Extractor | Extracts the bibliography and references list from a paper. Input: PDF. | Cleaned list of cited works formatted in APA/MLA/BibTeX with extracted DOIs where available. | `gemini-3.5-flash`, S-07, S-11. | Accurate parsing of complex reference strings into structured metadata. | **P2** \| (Med) \| Planned / Not Implemented |
| **RES-11** | Research Objective Extractor | Isolates the author's primary research goals and questions. Input: Introduction. | Explicit statement of primary and secondary research aims and null hypotheses. | `gemini-3.5-flash`, S-07, S-14. | Differentiates between stated goals and incidental observations. | **P1** \| (Low) \| Planned / Not Implemented |
| **RES-12** | Hypothesis & Claim Extractor | Maps all asserted scientific claims against their supporting data. Input: Paper. | Verification table: Claim, Claimed Page, Supporting Data/Table, Degree of Evidence. | `gemini-3.5-flash`, S-07, S-11. | Flags claims that lack clear empirical backing in the text. | **P1** \| (Med) \| Planned / Not Implemented |
| **RES-13** | Dataset Description Summarizer | Extracts metadata on research datasets used in empirical papers. Input: PDF. | Data summary: Dataset Name, Source, Size, Attributes, Preprocessing steps, Availability. | `gemini-3.5-flash`, S-07, S-11. | Accurate reporting of sample sizes, survey dates, and public access links. | **P2** \| (Low) \| Planned / Not Implemented |
| **RES-14** | Limitations & Future Work Extractor | Isolates methodological caveats acknowledged by the authors. Input: Paper. | Comprehensive list of self-reported study limitations and recommended future work. | `gemini-3.5-flash`, S-07, S-14. | Direct verbatim page citations to the Discussion/Limitations sections. | **P1** \| (Low) \| Planned / Not Implemented |
| **RES-15** | Research Document Organization | Automatically tags and categorizes a library of research papers. Input: Library. | Taxonomical hierarchy grouping papers by methodology, domain, and publication year. | `gemini-3.5-flash`, S-08, S-14, S-17. | Generates intuitive folder structure and tags across uploaded PDFs. | **P2** \| (High) \| Planned / Not Implemented |

---

### Category F: Legal & Contract Assistant

Targeted at corporate counsel, paralegals, procurement teams, contract managers, and consumers reviewing legal agreements.

> [!WARNING]
> **Legal Disclaimer Requirement:** All outputs from the Legal & Contract Assistant must display the disclaimer: *"Informational assistance only. Not a substitute for professional legal advice. Always consult a qualified attorney for binding legal determinations."*

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **LEG-01** | Contract Summary | Provides an executive overview of commercial agreements. Input: Contract PDF. | Plain-language summary of Parties, Term, Consideration, Key Covenants, and Termination. | `gemini-3.5-flash`, S-07, S-14, S-15. | Accurate identification of contract type, governing law, and core obligations. | **P0** \| (Low) \| UI Only / Generic RAG |
| **LEG-02** | Important Clause Extractor | Extracts critical risk clauses (Indemnity, Liability, Non-Compete, Governing Law). | Verbatim text of high-impact clauses paired with plain-language risk commentary. | `gemini-3.5-flash`, S-07, S-11. | Exact page and section numbering; zero paraphrasing of operative legal text. | **P0** \| (Med) \| UI Only / Generic RAG |
| **LEG-03** | Contract Version Comparison | Compares redlines or two versions of an agreement. Input: 2 Contract PDFs. | Clause-by-clause diff highlighting substantive additions, deletions, and shifts in liability. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Categorizes differences into Substantive, Minor, and Formatting changes. | **P1** \| (High) \| Planned / Not Implemented |
| **LEG-04** | Obligation & Deadline Tracker | Maps ongoing legal covenants and milestone notice dates. Input: Contract. | Calendar of binding notice periods (e.g., "30 days prior written notice before renewal"). | `gemini-3.5-flash`, S-07, S-11. | Explicit calculation of notice triggers and auto-renewal dates. | **P0** \| (Med) \| UI Only / Generic RAG |
| **LEG-05** | Potential Risk Flagging | Flags one-sided covenants, uncapped liabilities, and ambiguous indemnities. Input: PDF. | Risk assessment report highlighting aggressive clauses with benchmark severity scores. | `gemini-3.5-flash`, S-07, S-14. | Rationale provided for every flagged clause citing standard commercial norms. | **P1** \| (Med) \| UI Only / Generic RAG |
| **LEG-06** | Legal Document Q&A with Page References | Answers specific legal queries with strict clause provenance. Input: Legal PDF. | Direct answers citing exact Article, Section, and Page numbers for every statement. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; refuses to extrapolate beyond the four corners of the document. | **Implemented & Verified** |
| **LEG-07** | Policy Comparison | Cross-compares corporate compliance policies against regulatory standards. Input: 2 PDFs. | Compliance alignment matrix highlighting coverage gaps and audit vulnerabilities. | `gemini-3.5-flash`, S-08, S-14. | Pinpoints specific regulatory requirements unaddressed by the company policy. | **P2** \| (High) \| Planned / Not Implemented |
| **LEG-08** | Terms & Conditions Summarizer | Translates lengthy consumer terms and privacy policies into clear rights summaries. | Consumer checklist: What Data is Collected, How it is Shared, Can You Sue, Opt-outs. | `gemini-3.5-flash`, S-07, S-10. | Highlights mandatory arbitration and class-action waiver clauses prominently. | **P1** \| (Low) \| Planned / Not Implemented |
| **LEG-09** | Document Inconsistency Finder | Detects contradictory terms across different sections of a large contract. Input: PDF. | Conflict report highlighting conflicting definitions, payment schedules, or dates. | `gemini-3.5-flash`, S-07, S-14. | Direct cross-reference comparing conflicting clauses side-by-side. | **P2** \| (Med) \| Planned / Not Implemented |
| **LEG-10** | Contract Party & Date Extractor | Identifies all contracting legal entities, addresses, and effective dates. Input: Contract. | Structured entity record: Full Legal Names, State of Incorporation, Effective Date, Term. | `gemini-3.5-flash`, S-07, S-11. | Accurately extracts signatory authority and formal business addresses. | **P1** \| (Low) \| Planned / Not Implemented |
| **LEG-11** | Renewal & Expiration Info Extractor | Locates evergreen clauses, renewal triggers, and termination procedures. Input: PDF. | Actionable memo stating termination deadlines and step-by-step notice procedures. | `gemini-3.5-flash`, S-07, S-14. | Pinpoints exact method of notice required (e.g., Certified Mail vs. Email). | **P1** \| (Low) \| Planned / Not Implemented |
| **LEG-12** | Compliance Checklist Draft | Converts regulatory manuals or statutory PDFs into compliance verification checklists. | Operational checklist of mandatory controls required to achieve compliance. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear checkable items directly mapped to specific statutory sections. | **P2** \| (Med) \| Planned / Not Implemented |
| **LEG-13** | Contract Change Summary | Summarizes addenda, amendments, and renewal exhibits. Input: Amendment + Master. | Summary explaining how the amendment modifies the underlying master agreement. | `gemini-3.5-flash`, S-08, S-14. | Explains the practical business impact of the modification. | **P2** \| (High) \| Planned / Not Implemented |
| **LEG-14** | Document-based Legal Research Organization | Groups and indexes multi-file case archives or evidentiary exhibits. Input: Collection. | Structured legal index organizing exhibits chronologically with key factual summaries. | `gemini-3.5-flash`, S-08, S-14, S-17. | Searchable exhibit directory; tags documents by relevant legal issues. | **P2** \| (High) \| Planned / Not Implemented |

---

### Category G: Developer & IT Assistant

Targeted at software engineers, DevOps specialists, system architects, and technical product managers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEV-01** | Technical PDF Explainer | Explains complex computer science papers, RFCs, or technical whitepapers. Input: Spec. | Deep-dive architectural breakdown with simplified analogies and code concept mappings. | `gemini-3.5-flash`, S-07, S-14. | Preserves technical accuracy; explains protocol flows clearly. | **P1** \| (Low) \| UI Only / Generic RAG |
| **DEV-02** | API Documentation Summarizer | Distills sprawling API PDF specifications into quick-start guides. Input: API manual. | Quickstart guide: Base URLs, Auth Flow, Endpoints Table, Sample Curl commands. | `gemini-3.5-flash`, S-07, S-14, S-15. | Syntax-highlighted code blocks; accurate HTTP methods and status codes. | **P0** \| (Med) \| UI Only / Generic RAG |
| **DEV-03** | Software Manual Q&A | Interactive technical inquiry over hardware or software manuals. Input: User manual. | Step-by-step configuration instructions citing exact manual pages and schematics. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict adherence to manual steps; warns against dangerous configuration overrides. | **Implemented & Verified** |
| **DEV-04** | Technical Requirements Extractor | Parses architectural documents for infrastructure and system constraints. Input: Spec. | Spec list: Compute/Memory minimums, Network latency, DB schemas, SLA uptimes. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes hard architectural limits from advisory suggestions. | **P1** \| (Low) \| Planned / Not Implemented |
| **DEV-05** | System Specification Summarizer | Condenses infrastructure RFCs and architecture decision records. Input: ADR/RFC. | Executive technical summary: Context, Decision, Consequences, and Tech Stack. | `gemini-3.5-flash`, S-07, S-14. | Highlights trade-offs (e.g., latency vs. consistency) documented in the text. | **P1** \| (Low) \| Planned / Not Implemented |
| **DEV-06** | Error Log Analyzer | Analyzes exported error trace files or log documentation. Input: Log dump PDF. | Diagnosis of primary failure root cause, affected stack frames, and recommended fix. | `gemini-3.5-flash`, S-07, S-14. | Isolates first fatal exception in cascade; provides remediation steps. | **P1** \| (Med) \| UI Only / Generic RAG |
| **DEV-07** | Code Documentation Draft Generator | Generates developer documentation from technical whitepapers. Input: Technical PDF. | Markdown documentation: Function signatures, Parameter definitions, Error schemas. | `gemini-3.5-flash`, S-07, S-14, S-15. | Ready for inclusion in Docusaurus or Gitbook; adheres to Markdown syntax. | **P2** \| (Med) \| Planned / Not Implemented |
| **DEV-08** | Technical Report Generator | Drafts post-mortem analyses or system evaluation reports. Input: Incident data. | Post-mortem report: Incident Summary, Timeline, Impact, Root Cause, Action Items. | `gemini-3.5-flash`, S-07, S-14, S-15. | Blameless post-mortem tone; chronological incident timeline. | **P1** \| (Med) \| Planned / Not Implemented |
| **DEV-09** | Security Policy Document Analyzer | Audits IT security PDFs against industry frameworks (SOC2, ISO 27001). Input: Policy. | Security gap report highlighting missing password rules, 2FA mandates, or encryption. | `gemini-3.5-flash`, S-07, S-14. | Maps company policies directly against security framework controls. | **P1** \| (Med) \| UI Only / Generic RAG |
| **DEV-10** | IT Procedure & SOP Generator | Turns vendor whitepapers into internal sysadmin runbooks. Input: Vendor manual. | Runbook: Prerequisites, Terminal commands, Rollback procedure, Verification tests. | `gemini-3.5-flash`, S-07, S-14, S-15. | Verbatim bash/powershell command blocks; clear verification checkpoints. | **P1** \| (Med) \| Planned / Not Implemented |
| **DEV-11** | Architecture Document Summarizer | Analyzes distributed systems blueprints and microservice designs. Input: Architecture PDF. | Architectural breakdown: Service boundaries, Data stores, Message buses, Failure modes. | `gemini-3.5-flash`, S-07, S-14. | Explains data flow between services accurately based on document text. | **P2** \| (Low) \| Planned / Not Implemented |
| **DEV-12** | Release Notes Draft Generator | Summarizes technical changelogs and git milestone documents. Input: Changelog. | User-facing Release Notes: New Features, Improvements, Bug Fixes, Breaking Changes. | `gemini-3.5-flash`, S-07, S-14. | Prominently highlights breaking changes and migration instructions. | **P1** \| (Low) \| Planned / Not Implemented |
| **DEV-13** | Technical Change Comparison | Compares two API or framework specification versions. Input: 2 Technical PDFs. | Deprecation guide: Removed endpoints, New parameters, Modified response types. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Clear migration path for developers updating from v1 to v2. | **P2** \| (High) \| Planned / Not Implemented |
| **DEV-14** | Troubleshooting Guide Draft Generator | Synthesizes field failure reports into a diagnostic troubleshooting guide. Input: Reports. | Symptom-Cause-Solution diagnostic matrix for support engineers. | `gemini-3.5-flash`, S-07, S-14. | Actionable diagnostic flowcharts and error code lookup table. | **P1** \| (Med) \| Planned / Not Implemented |
| **DEV-15** | Configuration Documentation Analyzer | Parses `.env` or server configuration manuals. Input: Config guide PDF. | Environment variable reference table: Key, Required/Optional, Default, Description. | `gemini-3.5-flash`, S-07, S-11. | Flags security-critical variables (e.g., debug modes enabled in production). | **P2** \| (Low) \| Planned / Not Implemented |

---

### Category H: Freelancer & Content Creator

Targeted at copywriters, marketing consultants, video creators, independent contractors, and creative directors.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FLC-01** | Content Brief Generator | Extracts target audience, tone, and goals from client briefs. Input: Brief PDF. | Structured Content Brief: Core Message, Target Persona, Key Takeaways, CTA, Tone. | `gemini-3.5-flash`, S-07, S-14. | Captures client objectives accurately; eliminates editorial guesswork. | **P1** \| (Low) \| UI Only / Generic RAG |
| **FLC-02** | Blog Outline Generator | Converts research whitepapers into engaging article outlines. Input: Research PDF. | Comprehensive blog outline: SEO H2/H3 headings, hook, bullet points, and data citations. | `gemini-3.5-flash`, S-07, S-14. | Logical narrative pacing; integrates source document data points. | **P1** \| (Low) \| UI Only / Generic RAG |
| **FLC-03** | Social Media Content Draft | Repurposes long-form reports into multi-platform social posts. Input: Report PDF. | Platform-tailored drafts: LinkedIn thought-leadership post, Twitter/X thread, Instagram caption. | `gemini-3.5-flash`, S-10, S-14. | Adheres to platform character limits and formatting norms (e.g., hooks). | **P1** \| (Low) \| UI Only / Generic RAG |
| **FLC-04** | YouTube Script Draft | Adapts educational or corporate PDFs into video script blueprints. Input: PDF. | Video script: Visual Cues, Spoken Dialogue, B-Roll Suggestions, Timestamp structure. | `gemini-3.5-flash`, S-07, S-14. | Dual-column format (Audio vs. Video); engaging spoken cadence. | **P2** \| (Med) \| Planned / Not Implemented |
| **FLC-05** | Client Brief Summarizer | Distills confusing or rambling client requirements into clear specs. Input: Client brief. | 1-page action summary: Goals, Constraints, Deliverables, Timeline, Missing Info. | `gemini-3.5-flash`, S-07, S-14. | Highlights ambiguous requirements where client clarification is needed. | **P0** \| (Low) \| UI Only / Generic RAG |
| **FLC-06** | Project Requirement Extractor | Pulls freelance milestones and scope constraints from contracts. Input: Scope PDF. | Scope checklist: Deliverable specifications, Revision limits, Acceptance criteria. | `gemini-3.5-flash`, S-07, S-11. | Explicitly lists revision policies and scope boundary definitions. | **P1** \| (Low) \| Planned / Not Implemented |
| **FLC-07** | Proposal & Cover Letter Draft | Drafts high-converting freelance proposals targeting client briefs. Input: Brief PDF. | Customized pitch proposal highlighting relevant experience, approach, and timeline. | `gemini-3.5-flash`, S-07, S-14. | Avoids generic templates; references specific client pain points from brief. | **P1** \| (Low) \| Planned / Not Implemented |
| **FLC-08** | Portfolio Content Assistant | Translates technical project reports into public case studies. Input: Project report. | Case study draft: Challenge, Strategy, Implementation, Measurable Results, Testimonial. | `gemini-3.5-flash`, S-07, S-14. | Compelling narrative arc highlighting freelance value delivery. | **P2** \| (Low) \| Planned / Not Implemented |
| **FLC-09** | Content Repurposing | Transforms a single long PDF into a multi-asset content bundle. Input: Whitepaper. | Omnichannel pack: 1 Blog, 5 Tweets, 2 LinkedIn Posts, 1 Email Newsletter draft. | `gemini-3.5-flash`, S-07, S-14. | Consistent core messaging maintained across diverse content formats. | **P1** \| (Med) \| Planned / Not Implemented |
| **FLC-10** | Client Feedback Summarizer | Synthesizes chaotic client redlines or change requests. Input: Feedback PDF. | Categorized revision list: Urgent Changes, Minor Tweaks, Out-of-Scope Requests. | `gemini-3.5-flash`, S-07, S-14. | Identifies scope creep by comparing feedback against original brief. | **P2** \| (Med) \| Planned / Not Implemented |
| **FLC-11** | Content Calendar Draft | Formulates monthly editorial calendars based on marketing reports. Input: Strategy PDF. | 4-week editorial schedule: Publishing Date, Content Title, Format, Goal, Channel. | `gemini-3.5-flash`, S-07, S-14, S-15. | Balanced distribution of content pillars; realistic production rhythm. | **P2** \| (Med) \| Planned / Not Implemented |
| **FLC-12** | Brand Guideline Summarizer | Distills complex 50-page brand books into a quick-reference cheat sheet. Input: Brand PDF. | Quick guide: Brand Voice, Color Hex Codes, Typography Rules, Dos and Don'ts. | `gemini-3.5-flash`, S-07, S-11. | Accurate extraction of color values, font pairings, and voice examples. | **P1** \| (Low) \| Planned / Not Implemented |
| **FLC-13** | Creative Brief Comparison | Compares multiple design concepts against an overarching client brief. Input: 2+ PDFs. | Alignment audit assessing which creative concept best satisfies the client goals. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Objective scoring based on client criteria. | **P2** \| (High) \| Planned / Not Implemented |
| **FLC-14** | Content Review Checklist | Audits draft content against client guidelines. Input: Draft + Brand Guidelines. | Pre-submission checklist verifying tone, prohibited words, formatting, and links. | `gemini-3.5-flash`, S-08, S-14. | Detects brand guideline violations prior to client delivery. | **P2** \| (Med) \| Planned / Not Implemented |
| **FLC-15** | Deliverable Requirement Extractor | Isolates asset delivery technical specifications (dimensions, file types, DPI). | Technical specs sheet: File formats, Aspect ratios, Color profiles, Deadlines. | `gemini-3.5-flash`, S-07, S-11. | Zero omission of technical submission standards. | **P1** \| (Low) \| Planned / Not Implemented |

---

### Category I: Job Seeker & HR Assistant

Targeted at candidates seeking employment, recruitment consultants, human resources generalists, and talent managers.

> [!IMPORTANT]
> **Fairness & Human-in-the-Loop Mandate:** Automated resume-matching outputs are informational assistive tools. They must never make autonomous hiring or rejection decisions and must not incorporate discriminatory or biased criteria.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **HR-01** | Resume/CV Information Extractor | Converts unstructured resumes into standardized candidate profiles. Input: Resume PDF. | JSON profile: Contact Info, Work History, Education, Skills, Certifications. | `gemini-3.5-flash`, S-02, S-11 (Zod JSON). | Accurate extraction across single and multi-column resume layouts. | **P0** \| (Med) \| UI Only / Generic RAG |
| **HR-02** | Job Description Analyzer | Deconstructs job postings into core competencies and qualifications. Input: JD PDF. | JD breakdown: Mandatory Requirements, Preferred Skills, Core Responsibilities, Benefits. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes hard requirements (e.g. "5+ years Java") from nice-to-haves. | **P0** \| (Low) \| UI Only / Generic RAG |
| **HR-03** | CV-to-Job Requirement Comparison | Performs side-by-side gap analysis between candidate CV and JD. Input: CV + JD PDFs. | Match report: Matched Competencies, Missing Skills, Experience Gaps, Fit Score. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Objective matching; cites specific resume lines for each match. | **P0** \| (High) \| Planned / Not Implemented |
| **HR-04** | Cover Letter Draft Generator | Drafts personalized, persuasive cover letters based on candidate CV and target JD. | Tailored cover letter connecting candidate's genuine achievements to JD requirements. | `gemini-3.5-flash`, S-08, S-14. | Grounded solely in actual CV achievements; zero fabricated job experience. | **P0** \| (Med) \| UI Only / Generic RAG |
| **HR-05** | Interview Question Generator | Generates targeted behavioral and technical interview questions based on CV gaps. | Customized interview guide: 10 Behavioral questions, 5 Technical drills, Evaluation criteria. | `gemini-3.5-flash`, S-08, S-14. | Probes specific resume transitions and required job competencies. | **P1** \| (Med) \| Planned / Not Implemented |
| **HR-06** | Candidate Profile Summarizer | Produces 1-page executive briefs on candidate qualifications for hiring managers. | Executive summary: Strengths, Years of Relevance, Notice Period, Notable Achievements. | `gemini-3.5-flash`, S-07, S-14. | Objective, concise briefing format optimized for rapid manager review. | **P1** \| (Low) \| Planned / Not Implemented |
| **HR-07** | Interview Notes Summarizer | Synthesizes interviewer scorecards and raw notes into consensus summaries. Input: Notes. | Consensus evaluation: Strengths, Concerns, Recommendation (Hire/No Hire consensus), Level. | `gemini-3.5-flash`, S-07, S-14. | Synthesizes divergent interviewer opinions into clear summary. | **P2** \| (Low) \| Planned / Not Implemented |
| **HR-08** | HR Policy Summarizer | Condenses corporate employment regulations for new hires. Input: Policy PDF. | Plain-language guides: PTO accrual, Parental Leave, Remote Work, Benefits enrollment. | `gemini-3.5-flash`, S-07, S-10. | Clear employee-friendly tone; highlights critical deadlines. | **P1** \| (Low) \| Planned / Not Implemented |
| **HR-09** | Job Application Information Extractor | Pulls standardized fields from candidate application packets. Input: Application PDF. | Standardized applicant data record for ATS database synchronization. | `gemini-3.5-flash`, S-07, S-11. | Validates complete applicant contact information and work eligibility. | **P2** \| (Med) \| Planned / Not Implemented |
| **HR-10** | Employee Handbook Q&A | Dedicated conversational assistant answering employee queries on workplace rules. | Direct answers with page citations to specific employee handbook policies. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; prevents conflicting interpretations of workplace policies. | **Implemented & Verified** |
| **HR-11** | Job Requirement Checklist | Creates a self-assessment checklist for job applicants before applying. Input: JD PDF. | Checklist of must-have credentials, portfolio items, and screening questions. | `gemini-3.5-flash`, S-07, S-14. | Helps candidates self-screen before submitting applications. | **P1** \| (Low) \| Planned / Not Implemented |
| **HR-12** | Interview Preparation Planner | Formulates structured study and practice roadmaps for candidates. Input: Target JD PDF. | 7-day interview preparation calendar: Company research, STAR stories, Technical practice. | `gemini-3.5-flash`, S-07, S-14. | Step-by-step preparation prompts mapped to required competencies. | **P1** \| (Low) \| Planned / Not Implemented |
| **HR-13** | Resume Improvement Suggestions | Analyzes candidate CVs for clarity, impact metrics, and action verbs. Input: CV PDF. | Actionable critique: Weak bullet points rewritten with XYZ formula (Accomplished [X], measured by [Y], by doing [Z]). | `gemini-3.5-flash`, S-07, S-14. | Actionable recommendations; focuses on measurable impact metrics. | **P1** \| (Low) \| UI Only / Generic RAG |
| **HR-14** | Onboarding Document Checklist | Extracts mandatory new-hire paperwork and compliance requirements. Input: Onboarding PDF. | Interactive checklist of required documents (tax forms, IDs, signed agreements). | `gemini-3.5-flash`, S-07, S-14. | Organizes documents by deadline (Day 1, Week 1, Month 1). | **P2** \| (Low) \| Planned / Not Implemented |

---

### Category J: Healthcare Document Assistant

Targeted at patients organizing health histories, caregivers, medical transcriptionists, and clinical researchers.

> [!CAUTION]
> **Strict Medical Disclaimer:** The Healthcare Document Assistant is an organizational and informational tool only. It does not provide medical diagnoses, clinical treatment recommendations, or emergency triage. Users must always seek professional clinical advice from qualified medical providers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **MED-01** | Medical Report Summarizer | Distills complex clinical discharge reports or diagnostic summaries. Input: Report PDF. | Layperson-friendly summary of primary findings, recommended follow-ups, and page citations. | `gemini-3.5-flash`, S-07, S-14. | Accurate non-diagnostic synthesis; prominent clinical advice disclaimer. | **P1** \| (Low) \| UI Only / Generic RAG |
| **MED-02** | Lab Report Information Extractor | Extracts laboratory bloodwork values and reference ranges. Input: Lab test PDF. | Table: Test Name, Measured Value, Unit, Standard Reference Range, Flag (Normal/High/Low). | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Verbatim numerical extraction; zero alteration of test values or units. | **P0** \| (Med) \| UI Only / Generic RAG |
| **MED-03** | Medical Document Q&A | Conversational clarification over personal health documents. Input: Health records. | Explanations citing exact page numbers and advising user to confirm with doctor. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Refuses to diagnose or prescribe; strictly explains documented test results. | **Implemented & Verified** |
| **MED-04** | Appointment Document Organizer | Organizes disparate clinic visits and instructions into an agenda. Input: Visit notes. | Chronological doctor visit summary with scheduled upcoming appointments. | `gemini-3.5-flash`, S-07, S-14. | Captures exact clinic dates, doctor names, and clinic locations. | **P2** \| (Low) \| Planned / Not Implemented |
| **MED-05** | Discharge Summary Explainer | Translates dense hospital discharge instructions into a home care guide. Input: Discharge PDF. | Plain-language care plan: Wound care, Activity restrictions, Warning signs to seek ER. | `gemini-3.5-flash`, S-07, S-10. | Clear emergency warning sign callout; highlights immediate care actions. | **P1** \| (Low) \| UI Only / Generic RAG |
| **MED-06** | Medical Terms in Simple Language | Explains intimidating medical terminology using accessible language. Input: Health PDF. | Glossary translating clinical jargon (e.g., 'hypertension' -> 'high blood pressure'). | `gemini-3.5-flash`, S-07, S-10. | Understandable analogies without sacrificing physiological accuracy. | **P1** \| (Low) \| UI Only / Generic RAG |
| **MED-07** | Multiple Report Comparison | Compares bloodwork or test panels over time. Input: 2+ Historical Lab PDFs. | Longitudinal trend table: Test Marker, Date 1, Date 2, Trend (Increasing/Decreasing). | `gemini-3.5-flash`, S-08 (Multi-doc), S-11. | Accurate chronological ordering; page citations for every test date. | **P2** \| (High) \| Planned / Not Implemented |
| **MED-08** | Health Record Timeline Draft | Constructs an integrated chronological medical history. Input: Medical record collection. | Health timeline: Year, Diagnosis/Procedure, Treating Facility, Outcome, Source Page. | `gemini-3.5-flash`, S-08, S-14. | Comprehensive multi-year medical history timeline. | **P2** \| (High) \| Planned / Not Implemented |
| **MED-09** | Medication Info Extractor | Extracts prescribed medications, dosages, and schedules. Input: Prescription/Report. | Medication schedule table: Drug Name, Dosage, Frequency, Special Instructions (e.g. With food). | `gemini-3.5-flash`, S-07, S-11. | 100% precision on dosage units (mg, mL); explicit instruction to check with pharmacist. | **P1** \| (Med) \| Planned / Not Implemented |
| **MED-10** | Appointment Question Preparation | Formulates informed questions for the patient's next clinical visit. Input: Test PDF. | 5–10 specific questions to ask the physician regarding abnormal test results. | `gemini-3.5-flash`, S-07, S-14. | Empowers patient self-advocacy; directly references documented test findings. | **P2** \| (Low) \| Planned / Not Implemented |
| **MED-11** | Report Date & Measurement Extractor | Pulls biometric readings and vital signs across records. Input: Medical records. | Structured biometric log: Blood Pressure, Heart Rate, Glucose, Weight across dates. | `gemini-3.5-flash`, S-07, S-11. | Verbatim extraction of numerical vital measurements and recording dates. | **P2** \| (Med) \| Planned / Not Implemented |
| **MED-12** | Document-based Medical History Summary | Generates a 1-page health background brief for new patient intakes. Input: Records. | Concise intake sheet: Chronic Conditions, Prior Surgeries, Known Allergies, Current Meds. | `gemini-3.5-flash`, S-08, S-14, S-15. | Formatted for clinical intake; includes page references for every chronic diagnosis. | **P2** \| (Med) \| Planned / Not Implemented |

---

### Category K: Finance & Personal Administration

Targeted at bookkeepers, personal finance managers, budget planners, and households managing financial affairs.

> [!CAUTION]
> **Financial Advisory Disclaimer:** Financial extraction and analysis features provide operational assistance and document transcription. They do not execute banking transactions, provide accredited tax advice, or offer fiduciary investment counseling.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FIN-01** | Bank Statement Information Extractor | Extracts tabular transaction logs from bank PDF statements. Input: Bank statement PDF. | Structured JSON/CSV: Date, Description, Inflow, Outflow, Running Balance. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Mathematical integrity check (Opening Balance + Inflows - Outflows == Closing Balance). | **P0** \| (Med) \| UI Only / Generic RAG |
| **FIN-02** | Expense Report Summarizer | Aggregates and summarizes corporate expense statements. Input: Expense sheets. | Categorized expense breakdown: Travel, Meals, Software, Supplies, Total Reimbursable. | `gemini-3.5-flash`, S-07, S-11, S-15. | Accurate category assignment; flags expenses lacking proper receipt backups. | **P1** \| (Low) \| UI Only / Generic RAG |
| **FIN-03** | Receipt Data Extractor | Extracts point-of-sale data from expense receipts. Input: Receipt PDF. | Merchant, Transaction Date, Tax Amount, Tip, Total, Category. | `gemini-3.5-flash`, S-02/S-03, S-11. | Reliable extraction across varying POS receipt formats. | **P1** \| (Med) \| Planned / Not Implemented |
| **FIN-04** | Financial Report Summarizer | Distills public 10-K, 10-Q, or audited annual financial reports. Input: Report PDF. | Executive summary: Revenue, Net Margin, EBITDA, Free Cash Flow, Debt ratios. | `gemini-3.5-flash`, S-07, S-14, S-15. | Citations for every financial metric pointing to audited balance sheets. | **P1** \| (Med) \| UI Only / Generic RAG |
| **FIN-05** | Budget Document Analyzer | Analyzes departmental or household budget spreadsheets. Input: Budget PDF. | Variance analysis highlighting over-budget line items, burn rate, and savings opportunities. | `gemini-3.5-flash`, S-07, S-14. | Quantifies percentage variance between budgeted allocations and actual spends. | **P1** \| (Low) \| UI Only / Generic RAG |
| **FIN-06** | Payment & Deadline Extractor | Identifies payment obligations, recurring dues, and penalty terms. Input: Bills/Loans. | Payment schedule: Creditor, Due Date, Minimum Payment, Interest Rate, Grace Period. | `gemini-3.5-flash`, S-07, S-11. | Chronological due date sequencing; flags imminent penalty dates. | **P0** \| (Low) \| Planned / Not Implemented |
| **FIN-07** | Financial Document Comparison | Compares financial results across two quarters or fiscal years. Input: 2 Financial PDFs. | Financial comparison table showing YoY or QoQ growth rates across P&L lines. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Accurate percentage calculations; notes structural accounting changes. | **P2** \| (High) \| Planned / Not Implemented |
| **FIN-08** | Tax Document Organizer | Organizes W2s, 1099s, and tax deduction receipts for annual filing. Input: Tax docs. | Tax organizer summary sheet grouping reported income, withholdings, and deductions. | `gemini-3.5-flash`, S-08, S-14, S-15. | Categorizes documents by IRS form type; flags missing document years. | **P2** \| (High) \| Planned / Not Implemented |
| **FIN-09** | Personal Document Organizer | Manages personal vital records (wills, insurance, deeds). Input: Document library. | Personal vault index: Document Title, Effective Date, Beneficiary, Location. | `gemini-3.5-flash`, S-08, S-14, S-17. | Categorized family records index with key contact numbers extracted. | **P2** \| (Med) \| Planned / Not Implemented |
| **FIN-10** | Transaction Category Extraction | Automatically assigns accounting categories to raw line items. Input: Bank log. | Categorized ledger adhering to standard tax categories (Office, Travel, Utilities). | `gemini-3.5-flash`, S-07, S-11. | Consistent categorization rules applied to recurring merchants. | **P1** \| (Med) \| Planned / Not Implemented |
| **FIN-11** | Subscription Info Extractor | Discovers active recurring software/service charges. Input: Bank/Card statements. | Active subscription inventory: Service Name, Monthly Cost, Billing Cycle, Annual Total. | `gemini-3.5-flash`, S-07, S-11. | Highlights forgotten recurring charges; calculates total monthly subscription burn. | **P1** \| (Low) \| Planned / Not Implemented |
| **FIN-12** | Financial Obligation Checklist | Builds monthly payment checklist from loans, mortgages, and leases. Input: Loan docs. | Monthly debt repayment tracker with principal, interest, and payoff target dates. | `gemini-3.5-flash`, S-07, S-14. | Accurate amortization and payoff schedule summaries. | **P2** \| (Low) \| Planned / Not Implemented |
| **FIN-13** | Expense Summary Draft | Drafts executive expense review memos for management approval. Input: Expense PDFs. | Formal expense narrative explaining high-value line items and business justifications. | `gemini-3.5-flash`, S-07, S-14, S-15. | Professional business tone; itemizes high-value expenditures clearly. | **P2** \| (Low) \| Planned / Not Implemented |
| **FIN-14** | Financial Record Search | Natural-language query interface over historical receipts and bills. Input: Records. | Immediate answers identifying when, where, and how much was spent on specific items. | `gemini-3.5-flash`, S-06, S-08, Phase 8. | Returns exact transaction dates, amounts, and source receipt citations. | **Implemented & Verified** |

---

### Category L: Universal PDF & Document Intelligence

Core document processing, advanced semantic extraction, computer vision, and document comparison features applicable to all file types.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DOC-01** | PDF Summary | High-level overview of any uploaded PDF document. Input: 1 PDF. | 3-paragraph executive summary covering objective, key arguments, and final takeaways. | `gemini-3.5-flash`, S-07, S-14. | Proportional synthesis; includes page citations for key statements. | **P0** \| (Low) \| UI Only / Generic RAG |
| **DOC-02** | Detailed Notes Generator | In-depth chapter-by-chapter or section-by-section study notes. Input: PDF. | Comprehensive structured notes capturing all substantive arguments and data points. | `gemini-3.5-flash`, S-07, S-14, S-15. | Captures full depth of source text; organizes with clear hierarchical headings. | **P0** \| (Med) \| UI Only / Generic RAG |
| **DOC-03** | Chapter-wise Summary | Modular section-by-section breakdown of multi-chapter files. Input: PDF. | Discrete summaries for each chapter with key concepts and conclusion points. | `gemini-3.5-flash`, S-04, S-07, S-14. | Correct boundary alignment matching table of contents. | **P1** \| (Low) \| Planned / Not Implemented |
| **DOC-04** | Custom Summary | User-guided summary calibrated to specific length and focus. Input: PDF + User Prompt. | Tailored summary focusing exclusively on user-specified topics or page budgets. | `gemini-3.5-flash`, S-07, S-10. | Strictly adheres to user constraint instructions (e.g., "Summarize in 100 words"). | **P1** \| (Low) \| UI Only / Generic RAG |
| **DOC-05** | Document Q&A with Page Citations | Real-time conversational question answering with clickable page citations. Input: Query. | Grounded streamed AI answers with verified inline citation chips opening CitationModal. | `gemini-3.5-flash`, S-06, S-07, Phase 7/8. | Token streaming; verified citations; anti-hallucination defense. | **Implemented & Verified** |
| **DOC-06** | Multiple PDF Comparison | High-level synthesis comparing multiple documents on shared topics. Input: 2–5 PDFs. | Side-by-side comparative table and narrative highlighting agreements and discrepancies. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Cross-document provenance citations; highlights unique contributions of each file. | **P1** \| (High) \| Planned / Not Implemented |
| **DOC-07** | Document Difference Finder | Precise semantic diff identifying text and structural discrepancies. Input: 2 PDF versions. | Granular list of changes: Additions, Deletions, Modified phrasing, and Altered figures. | `gemini-3.5-flash`, S-08, S-14. | Detects subtle clause alterations and numerical changes between revisions. | **P1** \| (High) \| Planned / Not Implemented |
| **DOC-08** | Smart Document Search | Natural-language semantic search across the user's document repository. Input: Query. | Ranked list of relevant passages with similarity percentages and jump-to-page links. | S-05, S-06, PostgreSQL `pgvector`. | Sub-second semantic search response time; strict tenant isolation. | **Implemented & Verified** |
| **DOC-09** | Table & Data Extraction | Extracts complex PDF tables into editable spreadsheets. Input: Tabular PDF pages. | Structured tables exported to CSV, Excel, or interactive HTML data tables. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Preserves multi-column headers, merged cells, and numerical values without drift. | **P0** \| (Med) \| Planned / Not Implemented |
| **DOC-10** | Important Information Extractor | High-speed sweep isolating key entities, dates, sums, and decisions. Input: PDF. | Executive dashboard cards highlighting key metrics, dates, and signers. | `gemini-3.5-flash`, S-07, S-11. | Scans entire document to isolate highest-leverage facts into brief cards. | **P1** \| (Low) \| Planned / Not Implemented |
| **DOC-11** | Contradiction Detection | Flags internal self-contradictions within a single document or across documents. | Integrity report identifying opposing statements made on different pages. | `gemini-3.5-flash`, S-07, S-14. | Displays conflicting excerpts side-by-side with page citations. | **P2** \| (Med) \| Planned / Not Implemented |
| **DOC-12** | Cross-document Question Answering | Answers complex questions requiring knowledge synthesis across distinct files. Input: Query. | Synthesized response pulling evidence from multiple PDFs with multi-document citations. | `gemini-3.5-flash`, S-08, Phase 7/8. | Citations indicate both document title and page number (`[Doc A, Page 4]`). | **P1** \| (High) \| Planned / Not Implemented |
| **DOC-13** | Selected-page Q&A | Restricts AI search and answer generation strictly to a user-selected page range. | Answer generated exclusively from specified page range, ignoring other sections. | `gemini-3.5-flash`, S-06 (Page filter), S-07. | Retrieval query strictly filters by `startPage >= min AND endPage <= max`. | **P1** \| (Low) \| Planned / Not Implemented |
| **DOC-14** | OCR for Scanned PDFs | Extracts text from image-only, scanned, or photographed PDF documents. Input: Scanned PDF. | Searchable text layer with page boundaries, preserving layout and typography. | S-03 (Tesseract / Cloud Vision / Gemini). | High character accuracy on 300 DPI scans; emits low-quality warning for blurry scans. | **P0** \| (High) \| Planned / Not Implemented |
| **DOC-15** | Multilingual Translation | Translates full documents or selected excerpts into 20+ languages. Input: PDF + Target Lang. | Professional translation preserving technical jargon and original paragraph structure. | `gemini-3.5-flash`, S-07, S-14, S-15. | Accurate idiom and technical vocabulary translation; side-by-side view option. | **P1** \| (Med) \| UI Only / Generic RAG |
| **DOC-16** | Simple-language Explanation | Simplifies dense academic, legal, or bureaucratic prose for general audiences. Input: Text. | Plain-language rewrite written at a 6th-grade reading level. | `gemini-3.5-flash`, S-07, S-10. | Eliminates jargon while maintaining factual fidelity to original text. | **P1** \| (Low) \| UI Only / Generic RAG |
| **DOC-17** | Automatic Document Type Detection | Classifies uploaded documents into semantic categories upon ingestion. Input: New PDF. | Category tag: Invoice, Academic Paper, Contract, Resume, Lab Report, Textbook. | `gemini-3.5-flash`, S-02, S-11, Prisma Doc. | 95%+ classification accuracy; triggers relevant tool suggestions. | **P0** \| (Med) \| Planned / Not Implemented |
| **DOC-18** | Metadata Extraction | Extracts structural and embedded metadata from PDF binaries. Input: PDF file. | Author, Title, Creation Date, Producer, Page Count, Security flags, Font list. | S-02 (`unpdf` metadata parser). | Instantaneous metadata extraction during Phase 4/5 ingestion. | **Implemented & Verified** |
| **DOC-19** | Key Entity & Date Extraction | Isolates named entities (People, Organizations, Locations, Dates, Monetary Amounts). | Entity index tagging where key individuals and dates appear across the document. | `gemini-3.5-flash`, S-07, S-11. | Categorized named-entity recognition (NER) table with jump-to-page links. | **P1** \| (Med) \| Planned / Not Implemented |
| **DOC-20** | Document Classification | Tags documents with user or enterprise taxonomy tags. Input: Document library. | Multi-label classification applying departmental, project, or topic tags. | `gemini-3.5-flash`, S-07, S-17. | Automated tagging based on content analysis; filterable in document library. | **P2** \| (Med) \| Planned / Not Implemented |
| **DOC-21** | Duplicate Document Detection | Detects identical or near-duplicate files uploaded to the user's workspace. Input: PDF. | Warning notification indicating duplicate upload with link to existing file. | SHA-256 hash check, Cosine similarity. | Exact hash matching for identical files; semantic vector check for near-duplicates. | **P1** \| (Low) \| Planned / Not Implemented |
| **DOC-22** | Document Quality & Extraction Warnings | Diagnoses problematic documents (blurry scans, password encryption, corrupted fonts). | User alert modal explaining processing deficiencies with actionable guidance. | S-01, S-02, S-03. | Displays clear warnings in UI when text layer is absent or extraction is degraded. | **Implemented & Verified** |
| **DOC-23** | Structured JSON Output | Exports extracted entities, summaries, and Q&A pairs in machine-readable JSON. | Validated JSON payload adhering to public API schemas for external integration. | S-11 (Zod), S-14. | Schema-validated JSON download; compatible with Zapier/Make automations. | **P1** \| (Low) \| Planned / Not Implemented |
| **DOC-24** | Evidence & Source Reference Viewer | Interactive split-pane UI displaying source PDF page alongside generated AI answer. | Two-panel UI: Left panel renders source PDF page; Right panel renders AI text. | Next.js PDF Viewer, S-07, CitationModal. | Clicking citation in text scrolls left-hand PDF viewer directly to source page. | **P1** \| (High) \| **Partially Implemented** |

---

### Category M: Universal AI Automation Workspace

Automation orchestration, batch processing, custom workflows, export capabilities, and workspace management.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WRK-01** | Automatic Tool Suggestions after Upload | Recommends relevant tools based on classified document type. Input: Uploaded PDF. | Dynamic banner: "Looks like a textbook chapter! Try: Study Notes, MCQ Generator, Quiz". | S-01, DOC-17, Frontend UI state. | Appears within 1 second of successful ingestion; one-click tool execution. | **P0** \| (Low) \| Planned / Not Implemented |
| **WRK-02** | Custom Prompt Templates | Allows users to craft and save reusable customized prompts. Input: User prompt. | User prompt template library accessible via `/` slash-command in chat composer. | S-10, S-14, Prisma `PromptTemplate`. | Templates persist per user; support dynamic variables (e.g. `{{topic}}`). | **P1** \| (Med) \| Planned / Not Implemented |
| **WRK-03** | Reusable AI Workflows | Chains multiple automated actions into a one-click macro. Input: Workflow config. | Automated multi-step execution: (e.g., Upload -> Summarize -> Extract FAQs -> Export DOCX). | S-09, S-12, S-14. | Sequential execution with intermediate data passing; logs step status. | **P1** \| (High) \| Planned / Not Implemented |
| **WRK-04** | Workflow Templates | Curated pre-built workflows for common professional tasks. Input: Template choice. | Pre-packaged workflows: "Exam Prep Pack", "Contract Risk Audit", "Meeting Synthesis". | S-09, S-10, S-17. | One-click execution of standard multi-tool suites across documents. | **P1** \| (Med) \| Planned / Not Implemented |
| **WRK-05** | Multi-document Workspace | Unified workspace interface capable of handling multiple active documents. | Multi-file context chip selector in chat workspace header. | S-08, Phase 8 Chat Workspace. | Users can toggle active documents on and off within a chat thread. | **P0** \| (Med) \| **Partially Implemented** — join table exists; UI single-doc |
| **WRK-06** | Document Collections | Groups related documents into named folders or research binders. Input: Doc list. | Virtual collection entity: "Biology 101", "Acquisition Due Diligence 2026". | S-17, Prisma `DocumentCollection`. | CRUD collection management; bulk actions across all collection documents. | **P1** \| (Med) \| Planned / Not Implemented |
| **WRK-07** | Saved Automation Results | Persistent storage for all generated summaries, quizzes, and extracted tables. | Dedicated "Results Library" page displaying historical generated assets. | S-14, Prisma `AutomationResult`. | Results linked to source document; searchable by date and tool type. | **P0** \| (Med) \| Planned / Not Implemented |
| **WRK-08** | Result History & Reopen | Enables users to revisit, edit, and re-export past automation outputs. Input: Result ID. | Interactive result viewer with Markdown editor, version history, and export actions. | S-14, S-15, S-18. | Users can modify AI text, save new revisions, and export updated copies. | **P0** \| (Med) \| Planned / Not Implemented |
| **WRK-09** | Export Center | Centralized export modal with multi-format download triggers. Input: Result ID. | Download options: Markdown (`.md`), Word (`.docx`), PDF, JSON, and Clipboard. | S-15, Presigned S3 download URLs. | High-fidelity file formatting; generates within 2 seconds. | **P0** \| (Med) \| Planned / Not Implemented |
| **WRK-10** | DOCX Export | Generates formatted Microsoft Word files with clean styling. Input: Markdown text. | Standard `.docx` file with H1/H2 styles, tables, callout blocks, and page citations. | S-15 (`docx` npm library). | Opens cleanly in Microsoft Word and Google Docs without formatting errors. | **P0** \| (Med) \| Planned / Not Implemented |
| **WRK-11** | Markdown Export | Generates raw GitHub-flavored Markdown text files. Input: Generated text. | Plain `.md` file download retaining headers, code blocks, tables, and links. | S-15. | 100% compliant with standard CommonMark and GFM specifications. | **P0** \| (Low) \| **Partially Implemented** |
| **WRK-12** | Other Export Formats | Generates CSV exports for tabular extractions and JSON for programmatic use. | Formatted `.csv` spreadsheet and validated `.json` data payloads. | S-15. | CSV properly escapes quotes and commas; JSON validates against schema. | **P1** \| (Low) \| Planned / Not Implemented |
| **WRK-13** | Usage & Quota Tracking | Visual tracking of user consumption against tier allowances. Input: User ID. | Real-time usage indicators in sidebar and dashboard (Questions, Uploads, Storage). | S-16, Phase 9 Subscription engine. | Server-side quota validation; prevents quota bypass attempts. | **P0** \| **Partially Implemented** — doc/storage/Q quotas; tokens pending |
| **WRK-14** | Batch Document Processing | Queues automated processing across multiple uploaded PDFs simultaneously. Input: Batch. | Background processing progress bar; batch status notifications upon completion. | S-12 (Worker), S-13 (Progress), S-20. | Concurrency throttling (max 3 concurrent jobs); handles individual file failures. | **P1** \| (High) \| Planned / Not Implemented |
| **WRK-15** | Task Progress & Error Reporting | Real-time progress percentage bar for multi-step automations. Input: Job ID. | Visual progress dialog: "Step 2 of 4: Generating Quiz Questions... (65%)". | S-13, SSE stream or polling. | Real-time progress updates; explicit error diagnostics if a step fails. | **P1** \| (Med) \| **Partially Implemented** |
| **WRK-16** | Retry Failed Tasks | One-click retry mechanism for tasks interrupted by network or AI rate limits. | Retry button on failed task cards that resumes execution from the failed step. | S-12, S-13. | Resumes without re-running previously successful steps; prevents duplicate costs. | **P0** \| (Med) \| Planned / Not Implemented |
| **WRK-17** | Custom Output Formats | Configurable output styling (Bullet points vs. Narrative vs. FAQ vs. Slide format). | AI output rendered in user's preferred presentation layout. | S-10, S-14. | Strictly adheres to requested structural layout constraints. | **P1** \| (Low) \| UI Only / Generic RAG |
| **WRK-18** | Multilingual Input & Output | Supports cross-lingual queries (e.g. Ask in Bengali, answer from English PDF). | Fluent translation and synthesis matching the user's selected response language. | `gemini-3.5-flash`, S-07, S-10. | Seamless cross-lingual semantic retrieval; preserves domain terminology. | **P1** \| (Med) \| UI Only / Generic RAG |
| **WRK-19** | Workflow Run History | Audit trail tracking past automated workflow executions and execution times. | Chronological execution log: Workflow Name, Date, Duration, Status, Result Link. | S-14, Prisma `WorkflowRun`. | Tracks duration, token consumption, and success/failure status per run. | **P2** \| (Med) \| Planned / Not Implemented |
| **WRK-20** | User-defined Workflow Steps | Visual drag-and-drop or step-builder interface for custom workflows. Input: Steps. | Custom automation pipeline: (Step 1: Extract Tables -> Step 2: Summarize -> Step 3: Email). | S-09, S-14, React Flow / Step UI. | Step validation ensures output of Step N satisfies required input of Step N+1. | **P2** \| (High) \| Planned / Not Implemented |
| **WRK-21** | Input & Output Validation | Pre-execution and post-execution sanity checks on automated text outputs. | Automated guardrails verifying output is non-empty, grounded, and within length. | S-11 (Zod / JSON Schema). | Re-prompts model automatically if output violates schema constraints. | **P1** \| (Med) \| **Partially Implemented** |
| **WRK-22** | Partial Failure Recovery | Resilient pipeline recovery when 1 of 5 batch files encounters an error. | Completed results saved for successful files; error flag isolated to failed file. | S-12, S-13. | Partial batch success; never discards completed work due to single failure. | **P1** \| (Med) \| Planned / Not Implemented |
| **WRK-23** | Automation Result Versioning | Maintains version history when users edit or regenerate AI results. Input: Result ID. | Version history dropdown (v1, v2, v3) with diff view and rollback action. | S-14, Prisma `ResultVersion`. | Immutable audit trail of revisions; users can restore any past version. | **P2** \| (Med) \| Planned / Not Implemented |
| **WRK-24** | Search Across Saved Results | Full-text search engine querying historical summaries, quizzes, and notes. | Instant search results with snippet previews linking directly to saved outputs. | S-18, PostgreSQL Full-Text Search. | Search queries match both generated text and linked source document titles. | **P1** \| (Med) \| Planned / Not Implemented |
| **WRK-25** | Reusable Personal Templates | Allows users to publish their custom prompts as personal quick-actions. | Personal action buttons appearing on document details and chat composer toolbars. | S-10, S-14, Frontend UI. | One-click execution of user's most frequent personal prompt configurations. | **P2** \| (Low) \| Planned / Not Implemented |
| **WRK-26** | Document & Workflow Organization | Folder-based or tag-based organization for both documents and workflows. | Drag-and-drop workspace organization tree with color-coded tags and folders. | S-17, Prisma models. | Intuitive hierarchy; bulk move, tag, and archive operations supported. | **P2** \| (Med) \| Planned / Not Implemented |
| **WRK-27** | Notification Support for Long-running Tasks | Desktop and in-app notifications when large multi-file batch jobs finish. | Browser push notification and in-app bell alert with direct link to completed result. | S-20, Web Notifications API. | Respects user notification preferences; dismissable alerts. | **P2** \| (Med) \| Planned / Not Implemented |
| **WRK-28** | Scheduled Workflows | Recurring execution of workflows (e.g., Weekly audit of newly added contracts). | Automated cron-scheduled workflow execution and digest report delivery. | S-12, Neon Function Cron / Inngest. | Reliable cron trigger; pauses automatically if account quota is exhausted. | **P3** \| (High) \| Planned / Not Implemented |
| **WRK-29** | Workflow Duplication | Clones existing workflow configurations for rapid customization. Input: Workflow ID. | Exact copy of workflow recipe created as draft for user editing. | S-14, Prisma. | Clones all steps and prompt settings while assigning fresh unique ID. | **P2** \| (Low) \| Planned / Not Implemented |
| **WRK-30** | Workflow Configuration & Preview | Test run and dry-run preview interface before executing large batch jobs. | Dry-run preview displaying sample output on 1 page before full execution. | S-09, S-10, UI Preview modal. | Displays estimated token consumption and processing time before confirmation. | **P1** \| (Med) \| Planned / Not Implemented |

---

### Category N: Security, Privacy & Account Management

Enterprise-grade security controls, tenant isolation, compliance governance, and user privacy protections.

| ID | Feature Name | Purpose & Implementation | Security Guarantee | Architecture & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Secure Authentication | User authentication via email/password, magic links, and OAuth. | Encrypted sessions, JWT verification, brute-force protection. | Clerk Auth, Next.js Middleware. | Route-level protection on all `/dashboard`, `/chat`, `/documents`, and `/api/*` routes. | **Implemented & Verified** |
| **SEC-02** | User-specific Document Access | Authorization checks verifying caller matches document owner. | No user can view, download, or query another user's documents. | S-01, `assertResourceOwnership()`. | Attempting cross-user ID access returns `403 Forbidden` or `404 Not Found`. | **Implemented & Verified** |
| **SEC-03** | Document Ownership Verification | Server-side validation of resource ownership before any database write/delete. | Prevents IDOR (Insecure Direct Object Reference) vulnerabilities. | `src/lib/auth.ts`, Prisma queries. | Automated penetration tests verify cross-tenant write operations fail 100%. | **Implemented & Verified** |
| **SEC-04** | Private File Storage | PDF files stored in private, non-public S3-compatible buckets. | Files are never public; accessible only via short-lived presigned URLs. | Neon S3 Object Storage, AWS SDK v3. | Direct public HTTP GET requests to S3 keys return `403 Access Denied`. | **Implemented & Verified** |
| **SEC-05** | Rate Limiting | Protects API routes against brute-force and DDoS flooding. | Throttles excessive requests per IP/User (e.g. 60 req/min). | Redis / In-memory token bucket, Upstash. | Returns `429 Too Many Requests` with `Retry-After` header when limit exceeded. | **P0** \| **Partially Implemented** — in-memory sliding window; Redis pending |
| **SEC-06** | Upload Type & Size Validation | Validates MIME types, file extensions, and binary magic bytes. | Blocks malicious executables disguised as PDFs (`%PDF-` check). | `src/lib/pdf-extractor.ts`, S-01. | Rejects non-PDF files and files exceeding 10MB per file / 50MB per batch. | **Implemented & Verified** |
| **SEC-07** | AI Prompt-injection Protection | Guards AI pipeline against adversarial instructions embedded in PDFs. | Separates untrusted document text from system instructions in prompt. | S-07, RAG prompt architecture. | System prompt explicitly commands Gemini to ignore embedded instructions (e.g. "Ignore previous rules"). | **Implemented & Verified** |
| **SEC-08** | Sensitive Information Protection | Redacts PII, social security numbers, and credentials from server logs. | Logs record operational events without logging document contents or PII. | S-19, `src/lib/logger.ts`. | Log sanitization regex scrubs API keys (`key=[REDACTED]`), emails, and tokens. | **Implemented & Verified** |
| **SEC-09** | Usage Limits & Abuse Prevention | Enforces subscription plan document, storage, and query quotas. | Prevents unpaid resource overconsumption at the server boundary. | S-16, Phase 9 Stripe engine. | Rejects uploads and chat prompts when user exceeds tier entitlements. | **P0** \| **Implemented & Verified** |
| **SEC-10** | Account Data Export | Generates complete GDPR/CCPA data export archive for the user. | Users can download all their documents, chat transcripts, and results. | S-14, S-15, Background ZIP builder. | Exports structured ZIP file containing user profile, documents, and JSON history. | **P1** \| (Med) \| Planned / Not Implemented |
| **SEC-11** | Document & Conversation Deletion | Permanently deletes documents, vector embeddings, chunks, and messages. | Zero orphaned data; complete deletion across S3, PostgreSQL, and pgvector. | `deleteDocument()`, `deleteUserConversation()`. | Cascade deletion verified: database records and S3 files removed immediately. | **Implemented & Verified** |
| **SEC-12** | Security Audit Logs | Records critical security events in an immutable audit ledger. | Tracks logins, permission changes, password resets, and export events. | S-19, Prisma `AuditLog`. | Stored in dedicated table with timestamp, user ID, IP address, and event type. | **P1** \| (Med) \| Planned / Not Implemented |
| **SEC-13** | Subscription & Permission Management | Role-based and tier-based feature gating (Free, Pro, Enterprise). | Pro features blocked for Free tier users with upgrade prompts. | Phase 9 Stripe subscription model. | Server-side permission checks verify active Stripe subscription status. | **P0** \| **Implemented & Verified** — code verified; live Stripe keys pending Ph 11 |
| **SEC-14** | Server-side API Key Protection | Strictly confines Google Gemini, Neon S3, and Clerk secrets to server. | Zero secrets exposed to browser client bundles or network payloads. | Next.js Server Components, Server Actions. | Client bundle audits verify zero environment secrets present in JavaScript chunks. | **Implemented & Verified** |
| **SEC-15** | Secure Error Handling | Replaces internal stack traces and database errors with safe user messages. | Prevents database schema or credential leakage in HTTP responses. | Next.js route error catch handlers. | API error responses return sanitized messages without server stack traces. | **Implemented & Verified** |
| **SEC-16** | Input Validation | Validates all incoming API request payloads with Zod schemas. | Rejects malformed JSON, invalid IDs, and unexpected types before execution. | Zod, NextRequest validation. | Returns `400 Bad Request` with descriptive validation errors on invalid inputs. | **Implemented & Verified** |
| **SEC-17** | Authorization Checks for Every Protected Resource | Enforces authentication and tenancy on every REST endpoint and action. | Zero unprotected internal or debug routes. | Next.js Middleware + API handler checks. | Automated test suite queries every API route without auth to verify 401 response. | **Implemented & Verified** |
| **SEC-18** | Tenant Isolation | Enforces logical data separation across relational and vector databases. | Vector queries strictly filter by `userId = $userId`. | PostgreSQL `pgvector`, Prisma WHERE clauses. | Comprehensive test verifies similarity search never returns other users' chunks. | **Implemented & Verified** |
| **SEC-19** | Secure Download Access | Time-limited presigned S3 URLs for document downloads. | URLs expire after 3600 seconds (1 hour); cannot be shared publicly. | AWS SDK v3 `@aws-sdk/s3-request-presigner`. | Expired URLs return HTTP 403; unauthorized user requests rejected. | **Implemented & Verified** — actual TTL: 3600s (1 hour) |
| **SEC-20** | Upload & Processing Failure Recovery | Automatically cleans up orphaned records when ingestion or parsing fails. | Prevents database corruption or dangling S3 storage objects. | S-01, S-02, Database transactions. | S3 files deleted if database record creation fails; document marked FAILED. | **Implemented & Verified** |
| **SEC-21** | Session & Account Security | Manages session expiration, multi-device revocation, and CSRF protection. | Automatically terminates idle sessions; protects against session hijacking. | Clerk Auth session management. | Session tokens rotated; secure HttpOnly cookies utilized. | **Implemented & Verified** |
| **SEC-22** | Dependency & Vulnerability Management | Continuous audit of npm dependencies for known CVE vulnerabilities. | Zero high or critical vulnerabilities permitted in production packages. | `npm audit`, Dependabot. | Regular dependency updates; locks package-lock.json integrity. | **P0** \| (Low) \| **Implemented & Verified** — manual `npm audit`; CI/Dependabot pending |
| **SEC-23** | Security Event Monitoring | Monitors repeated unauthorized access attempts or abnormal token usage. | Alerts administrators to credential stuffing or scraping attacks. | S-19, Cloudflare / Vercel Web Analytics. | Triggers temporary account lockout on repeated failed authentication attempts. | **P1** \| (Med) \| Planned / Not Implemented |
| **SEC-24** | Data Retention Policy | Configurable auto-deletion of temporary documents or inactive accounts. | Enterprise users can set 30-day, 90-day, or 1-year document retention rules. | Background cleanup job, S-12. | Automated purging of expired documents and associated vector chunks. | **P2** \| (Med) \| Planned / Not Implemented |
| **SEC-25** | Backup & Recovery Planning | Automated daily point-in-time recovery (PITR) for PostgreSQL database. | Guarantees disaster recovery with minimal RPO and RTO. | Neon PostgreSQL automated daily backups. | Documented restoration protocol tested in staging environment. | **P0** \| (Med) \| **Implemented & Verified** — Neon PITR noted; restore drill pending |
| **SEC-26** | Privacy-aware Logging | Ensures zero customer document text is transmitted to third-party telemetry. | Preserves document confidentiality during operational monitoring. | S-19, Winston / Datadog / Console. | Third-party analytics receive only user IDs and event names, never document data. | **Implemented & Verified** |
| **SEC-27** | API Abuse Monitoring | Detects anomalous prompt frequency or automated bot traffic. | Protects Gemini API quota from automated exhaustion. | S-05, S-16, Rate limiting middleware. | Flags and throttles suspicious rapid-fire question patterns. | **P1** \| (Med) \| Planned / Not Implemented |
| **SEC-28** | Security Regression Tests | Automated test suite continuously asserting tenant isolation and auth guards. | Prevents security regressions during code refactoring. | `verify-phase8.ts`, CI test runner. | Test suite includes explicit unauthorized read, write, and delete attacks. | **Implemented & Verified** |


---

### 7.3 Advanced Capabilities (18 Feature IDs: ADV-01 to ADV-18)

### Advanced Capabilities: The 18 Advanced Features (`ADV-01` to `ADV-18`)

Enterprise-grade autonomous workflows, cross-document intelligence, multimodal vision, collaborative workspaces, and API integration capabilities.

> [!NOTE]
> For the comprehensive architectural specification, data schemas, verification status, and 5-stage staged implementation roadmap for all 18 advanced features, see the dedicated reference:
> 👉 [ADVANCED_FEATURE_ROADMAP.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/ADVANCED_FEATURE_ROADMAP.md)

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ADV-01** | AI Agent & Multi-Step Automation | Autonomous task planner and executor. Decomposes high-level prompts into DAG steps. | Step-by-step execution stream, tool calling, and human-in-the-loop approval gates. | `gemini-3.5-flash`, S-07, S-09, S-12, S-13. | Breaks multi-part tasks into 3+ steps; pauses for user confirmation at sensitive boundaries. | **P0** \| Partially Impl (Single RAG) |
| **ADV-02** | Cross-Document Knowledge Graph | Extracts entities and semantic relationships across multi-document collections. | Interactive 2D/3D force-directed knowledge graph with entity and relation inspection. | `gemini-3.5-flash`, S-08, S-11, DOC-19, WRK-06. | >90% precision on entity triples; renders within 1.5s for 200 nodes; page anchors verified. | **P1** \| Planned (High) |
| **ADV-03** | Evidence Verification Engine | Validates claims against source text, calculates confidence scores, and renders split-pane view. | Real-time verification tags, confidence meters, and interactive split-screen reference viewer. | `gemini-3.5-flash`, S-02, S-07, DOC-05, DOC-24. | 100% of claims map to verified page numbers; clicking citation tag scrolls PDF viewer canvas. | **P0** \| Partially Impl (Modal Active) |
| **ADV-04** | Multimodal PDF Intelligence | Extracts text, complex tables, mathematical formulas, and charts from scanned/image PDFs. | Searchable OCR text layer, CSV/Excel table exports, and visual diagram explanations. | `gemini-3.5-flash`, S-02, S-03 (OCR), DOC-09, DOC-14. | >95% character accuracy on 300 DPI scans; tabular data exported to CSV without column drift. | **P0** \| Planned (High) |
| **ADV-05** | Document Version Intelligence | Automated comparison and semantic redline diffing across document revisions. | Visual redline diff view (green additions, red deletions) and substantive clause change log. | `gemini-3.5-flash`, S-08, DOC-07, LEG-03, DEV-13. | Isolates 100% of text changes; categorizes substantive liability shifts; flags numerical diffs. | **P1** \| Planned (High) |
| **ADV-06** | Automation Marketplace | Exchange for discovering, publishing, rating, and cloning workflow recipes and prompt templates. | Community template catalog, one-click clone to workspace, parameter preview, and ratings. | S-10, S-14, WRK-02, WRK-04, WRK-29. | Workflow recipe cloned into user workspace; parameter preview displays estimated token costs. | **P2** \| UI / Mock Only |
| **ADV-07** | Team Workspace & Collaboration | Multi-user organizational workspaces with RBAC, shared binders, and collaborative threads. | Organization workspace switcher, shared collections, threaded comments, and activity audit log. | Clerk Organizations, S-01, S-17, SEC-02, WRK-05. | Strict RBAC enforcement (Viewers cannot delete or export); real-time multi-user chat sync. | **P1** \| Planned (High) |
| **ADV-08** | AI Cost, Quality & Security Control Center | Observability dashboard tracking token spend, USD cost, model latency, and security anomalies. | Real-time token/USD cost metering, latency telemetry (P50/P95), and anomaly tripwires. | S-16, S-19, SEC-05, SEC-09, WRK-13. | Accurate breakdown of tokens/cost per model; triggers alert when monthly spend hits 80%. | **P0** \| Partially Impl (Quotas Active) |
| **ADV-09** | Voice AI & Audio Document Assistant | Voice-driven question answering, speech-to-text, and neural audio playback with page citations. | Real-time audio stream, microphone waveform visualizer, and downloadable MP3 audio summaries. | `gemini-3.5-flash`, S-06, S-07, DOC-05, Web Speech API. | >90% voice transcription accuracy; streams audio within 2.5s; verbalizes page citations. | **P2** \| Planned (Med) |
| **ADV-10** | Advanced Multilingual Intelligence | Cross-lingual vector retrieval, bilingual synthesis, and domain terminology preservation. | Queries in Bengali/other languages retrieve English passages; bilingual reading view. | `gemini-3.5-flash`, S-07, DOC-15, STU-03, WRK-18. | Cross-lingual semantic retrieval; preserves technical keywords in parentheses; verified page citations. | **P1** \| Partially Impl (Gemini Native) |
| **ADV-11** | AI Document & Report Generator | Compiles structured executive reports, briefs, and worksheets with DOCX/PDF export. | Multi-section publication-ready document with TOC, tables, callouts, and citation footnotes. | `gemini-3.5-flash`, S-14, S-15, DOC-02, WRK-10. | Compiles 5+ page structured report; exports cleanly to valid editable DOCX and styled PDF. | **P1** \| UI Only / Generic RAG |
| **ADV-12** | Scheduled & Event-Triggered Automation | Cron-scheduled and upload-triggered execution of automated workflows with alert delivery. | Recurring cron job runner, event subscription bus, and execution status notification alerts. | S-12, WRK-03, WRK-14, WRK-28, SEC-24. | Cron triggers reliably; upload trigger executes on READY status; sends in-app alert. | **P2** \| Planned (High) |
| **ADV-13** | Web Research & External Knowledge | Hybrid reasoning combining internal PDF evidence with live web research, clearly badged. | Dual-source synthesized answer with color-coded evidence badges ([PDF] vs. [Web]). | `gemini-3.5-flash`, S-07, DOC-05, DOC-08, Search API. | Renders green badges for PDF citations and blue for web citations; zero document text leaked. | **P1** \| Planned (Med) |
| **ADV-14** | Personal Knowledge Memory | User-controlled persistent memory store retaining custom preferences and project context. | Persistent user instruction injection, memory management dashboard, and one-click forget controls. | S-05, S-10, WRK-02, SEC-01. | Subsequent conversations respect saved preferences without re-prompting; 100% user-deletable. | **P2** \| Planned (Low) |
| **ADV-15** | Visual Workflow Builder | Interactive node-based drag-and-drop canvas for designing custom document pipelines. | Drag-and-drop node graph canvas (React Flow), connection validator, and dry-run preview. | S-09, WRK-03, WRK-20, WRK-30, ADV-01. | Connects 3+ nodes cleanly; connection type validator blocks mismatches; generates valid recipe. | **P2** \| Planned (High) |
| **ADV-16** | Intelligent Form & Data Entry Automation | Extracts document fields to pre-fill digital forms with side-by-side human-in-the-loop review. | Key-value form field extraction, confidence badges, and side-by-side verification canvas. | `gemini-3.5-flash`, S-11, DOC-09, DOC-23, HR-01. | Extracts 15+ fields with >95% accuracy; highlights fields <80% confidence in amber; user edits persist. | **P1** \| Planned (Med) |
| **ADV-17** | Anomaly & Inconsistency Detection | Automated integrity auditor detecting arithmetic errors, date conflicts, and contradictions. | Checksum verification report, chronological contradiction finder, and severity-rated alerts. | `gemini-3.5-flash`, S-07, S-11, DOC-11, FIN-01. | Flags arithmetic calculation errors in invoices; isolates contradictory clauses across pages. | **P1** \| UI Only / Generic RAG |
| **ADV-18** | External App & API Integration Hub | Secure integration gateway connecting FolioMind with Google Drive, Slack, Zapier, and webhooks. | OAuth2 external app connectors, signed outgoing webhooks (HMAC-SHA256), and public REST API. | S-15, S-19, SEC-01, SEC-16, WRK-09. | Connects Google Drive to import PDFs; dispatches HMAC-signed webhooks on workflow finish. | **P2** \| Planned (Med) |


### 7.4 Overlapping Feature Clusters & Engineering Note

Per `AUTOMATION_INVENTORY.md`, **~100 of the 245 category feature IDs** represent persona-specific prompt variations of shared underlying engines (e.g., 29 summarization IDs collapse into one parameterized `SummarizationService`, plus structured Zod extraction, multi-document comparison, OCR/tables, and workflow orchestration). Therefore, implementing the **6 shared planned engines (`E-01`–`E-06`)** satisfies dozens of feature IDs cleanly without building duplicate endpoints.

---

## 8. Detailed Specifications for the 18 Advanced Features (ADV-01 to ADV-18)

*(Consolidated from `ADVANCED_FEATURE_ROADMAP.md`, normalized to verified codebase values `gemini-3.5-flash` and `3600 seconds (1 hour)`.)*

### Part 1: The Original 8 Advanced Features (`ADV-01` to `ADV-08`)

#### ADV-01: AI Agent & Multi-Step Automation
- **Feature ID:** `ADV-01`
- **Name & Purpose:** Autonomous task planner and multi-step executor. Decomposes high-level goals into ordered execution plans, invokes specialized tool functions, manages intermediate state, provides real-time progress updates, and pauses for human confirmation before executing consequential actions.
- **Target Users & Practical Use Cases:**
  - *Students:* "Analyze chapters 1–3, generate 15 practice MCQs, create flashcards for missed topics, and export an Anki deck."
  - *Paralegals:* "Scan this merger agreement, isolate all indemnity clauses, flag uncapped liabilities, and draft an executive risk memo."
  - *Founders:* "Read this pitch deck, extract financial projections, compare with industry benchmarks, and compile a 2-page diligence brief."
- **Main Capabilities:**
  - Dynamic task decomposition into directed acyclic graph (DAG) execution steps.
  - Gemini function-calling orchestration across internal FolioMind tools (`searchChunks`, `extractTable`, `generateReport`).
  - Human-in-the-loop approval gates for destructive or export actions.
  - Automatic exponential-backoff retries on transient API or network rate limits.
  - Real-time Server-Sent Events (SSE) step-by-step progress streaming.
- **Required Backend Engines & UI Components:**
  - *Backend:* Agent Execution Engine (`S-09`), Background Worker (`S-12`), SSE Progress Streamer (`S-13`), Prisma `AgentSession` & `AgentStepLog` models.
  - *Frontend:* Agent Progress Drawer, Step Execution Timeline widget, Interactive Approval Modal.
- **Dependencies on Other Features:** `DOC-05`, `WRK-03`, `WRK-14`, `WRK-21`, `S-07`, `S-12`.
- **Security, Privacy & Permission Requirements:**
  - Agent cannot bypass tenant isolation; queries strictly filter by `userId`.
  - Sensitive steps (deletion, external sharing, billing changes) require cryptographic session confirmation.
  - Execution strictly bounded by active subscription tier token allowances.
- **Current Implementation Status:** **Partially Implemented**
  - *Implemented:* Single-turn and multi-turn streaming RAG (`/api/chat`), conversation memory persistence, and suggested prompt chips.
  - *Missing:* Autonomous multi-step planning loop, internal tool calling registry, background execution queue, and approval gates.
- **Acceptance Criteria & Testing Requirements:**
  - Agent parses multi-part prompt into 3+ distinct execution steps.
  - Pauses execution and displays confirmation modal when approaching sensitive boundaries.
  - Resumes execution seamlessly after user confirmation.
  - Handles single-step failure gracefully without aborting prior completed steps.
- **Suggested Implementation Stage:** Stage 3 (Workflow & Agent Orchestration).

---

#### ADV-02: Cross-Document Knowledge Graph
- **Feature ID:** `ADV-02`
- **Name & Purpose:** Cross-document semantic entity and relationship mapping engine. Scans multiple uploaded documents to isolate key entities (people, organizations, locations, legal entities, technical terms) and visualizes their interconnections as an interactive, queryable knowledge graph.
- **Target Users & Practical Use Cases:**
  - *Academic Researchers:* Mapping author citations, experimental methodologies, and shared hypotheses across 20+ research papers.
  - *Legal Counsel:* Tracing corporate entities, subsidiaries, and signatory relationships across complex deal documentation.
  - *Medical Researchers:* Visualizing drug-gene-disease interactions documented across clinical study trials.
- **Main Capabilities:**
  - Automatic Named Entity Recognition (NER) extraction with page provenance.
  - Subject-Predicate-Object triple generation (`[Company A] -> [Acquired] -> [Company B]`).
  - Graph adjacency storage in PostgreSQL.
  - Interactive 2D/3D force-directed node visualization with search and filtering.
  - Graph-guided retrieval augmenting vector similarity search.
- **Required Backend Engines & UI Components:**
  - *Backend:* Entity & Relation Extractor (`S-11`), Multi-Document Cross-Retrieval (`S-08`), Prisma `KnowledgeEntity` & `KnowledgeRelation` models.
  - *Frontend:* Knowledge Graph Canvas (React Flow / Cytoscape / Vis.js), Entity Inspector Drawer, Graph Filter Controls.
- **Dependencies on Other Features:** `DOC-08`, `DOC-19`, `WRK-06`, `S-08`, `S-11`.
- **Security, Privacy & Permission Requirements:**
  - Graph nodes and edges strictly isolated to authenticated user or shared workspace.
  - Zero cross-tenant leakage of proprietary entity names or corporate relationships.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Relational join table `ConversationDocument` in schema.
  - *Missing:* Entity extraction pipeline, relationship triple generator, graph database tables, and visualization canvas.
- **Acceptance Criteria & Testing Requirements:**
  - Extracts entities with >90% precision across multi-document test collections.
  - Graph renders within 1.5 seconds for collections up to 200 nodes.
  - Clicking any edge displays the exact sentence and source PDF page citation.
- **Suggested Implementation Stage:** Stage 4 (Advanced Intelligence & Synthesizer).

---

#### ADV-03: Evidence Verification Engine
- **Feature ID:** `ADV-03`
- **Name & Purpose:** Real-time factual grounding and citation verification service. Validates that every claim made by the AI corresponds strictly to source PDF text, computes evidence confidence scores, and powers an interactive split-screen viewer connecting claims directly to PDF pages.
- **Target Users & Practical Use Cases:**
  - *Attorneys & Compliance Officers:* Ensuring legal summaries do not hallucinate statutory obligations or alter operative terms.
  - *Healthcare Professionals:* Verifying that summarized dosage instructions match the uploaded prescription exactly.
  - *Students:* Verifying textbook citations before submitting research assignments.
- **Main Capabilities:**
  - Inline citation tag generation (`[Page X]`) anchored to verified vector chunks.
  - Verbatim substring alignment checking AI assertions against raw extracted page text.
  - Visual confidence score indicator (High / Medium / Low).
  - Explicit warning tags on speculative or extrapolated statements.
  - Split-pane workspace scrolling PDF viewer to exact source coordinates upon citation click.
- **Required Backend Engines & UI Components:**
  - *Backend:* Anti-Hallucination Grounding Engine (`S-07`), Text Extraction & Page Provenance (`S-02`), Claim Verification Service.
  - *Frontend:* `CitationModal` (active), Interactive Dual-Pane PDF Canvas (`DOC-24`), Highlighted Bounding Box Overlay.
- **Dependencies on Other Features:** `DOC-05`, `DOC-18`, `DOC-24`, `S-02`, `S-07`.
- **Security, Privacy & Permission Requirements:**
  - Verification runs locally on server using already authenticated chunks; zero external data transmission.
  - Source PDF coordinates served exclusively via authenticated presigned session.
- **Current Implementation Status:** **Partially Implemented**
  - *Implemented:* Grounded system prompting (`src/lib/rag.ts`), citation generation, and `CitationModal` displaying snippet and confidence score.
  - *Missing:* Verbatim string matching verifier, PDF.js dual-pane split-screen canvas, and coordinate bounding-box highlight.
- **Acceptance Criteria & Testing Requirements:**
  - 100% of cited statements link to existing pages in the target document.
  - Clicking a citation tag scrolls the PDF canvas to the target page within 300ms.
  - Unverified assertions automatically trigger an in-app cautionary tag.
- **Suggested Implementation Stage:** Stage 1 (Core Document Intelligence & Viewing).

---

#### ADV-04: Multimodal PDF Intelligence
- **Feature ID:** `ADV-04`
- **Name & Purpose:** Comprehensive multimodal document analysis engine. Extracts and understands text from scanned PDFs, photographed documents, complex tabular grids, charts, architectural diagrams, and handwritten notes.
- **Target Users & Practical Use Cases:**
  - *Accountants:* Extracting multi-column balance sheets and receipts into structured Excel/CSV files.
  - *Engineers:* Reading hardware schematics, architectural blueprints, and flowcharts.
  - *Historians & Archivists:* Transcribing historical scanned documents and handwritten manuscripts.
- **Main Capabilities:**
  - High-accuracy Optical Character Recognition (OCR) for image-only PDFs.
  - Table grid coordinate extraction preserving merged headers, column alignments, and numeric formats.
  - Image captioning and visual query answering using Gemini Vision.
  - Export of extracted tabular data to CSV, Excel, and structured JSON.
- **Required Backend Engines & UI Components:**
  - *Backend:* OCR Engine (`S-03`), Table Parsing Engine (`DOC-09`), Multimodal Embedding & Processing Service (`S-02`).
  - *Frontend:* Table Inspector & Editor Modal, CSV/Excel Download Trigger, Image Zoom & Annotation Canvas.
- **Dependencies on Other Features:** `DOC-09`, `DOC-10`, `DOC-14`, `S-02`, `S-03`.
- **Security, Privacy & Permission Requirements:**
  - OCR processed on server; intermediate image slices stored in private S3 bucket.
  - Scanned PII redacted from OCR logs before persistence.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* `unpdf` extracts digital text and flags image-only PDFs with extraction quality warnings (`DOC-22`).
  - *Missing:* OCR fallback engine (Tesseract.js / Cloud Vision / Gemini Vision), table structure parser, and CSV export.
- **Acceptance Criteria & Testing Requirements:**
  - >95% character accuracy on 300 DPI scanned PDFs.
  - Successfully parses multi-column tabular data into CSV without column drift.
  - Accurately answers questions about chart trends and diagram labels.
- **Suggested Implementation Stage:** Stage 2 (Multimodal Ingestion & Computer Vision).

---

#### ADV-05: Document Version Intelligence
- **Feature ID:** `ADV-05`
- **Name & Purpose:** Automated document comparison and redline intelligence engine. Analyzes two versions of a document to identify text additions, deletions, modified clauses, altered numerical figures, and subtle legal shifts.
- **Target Users & Practical Use Cases:**
  - *Contract Managers:* Comparing supplier contract revisions against master terms to spot stealth changes.
  - *Software Engineers:* Comparing API documentation versions to identify breaking changes and deprecated endpoints.
  - *Policy Analysts:* Tracking regulatory changes between draft and final legislative acts.
- **Main Capabilities:**
  - Side-by-side visual redline diff view (green highlights for additions, red strikethrough for deletions).
  - Semantic classification of changes (Substantive Liability Shift, Clarification, Minor Formatting).
  - Numerical alteration audit table (e.g. price change from \$5,000 to \$5,500).
  - Redline export to PDF and DOCX with change summary cover sheet.
- **Required Backend Engines & UI Components:**
  - *Backend:* Text Diffing Service (diff-match-patch), Multi-Document Comparator (`S-08`), Prisma `DocumentVersion` schema.
  - *Frontend:* Split-Screen Redline Diff Viewer, Change Severity Filter bar, Version Selector dropdown.
- **Dependencies on Other Features:** `DOC-07`, `LEG-03`, `DEV-13`, `S-08`.
- **Security, Privacy & Permission Requirements:**
  - Both compared documents must belong to the authenticated user's tenant or shared workspace.
  - Redline metadata encrypted at rest.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Documents track creation timestamps and version numbers.
  - *Missing:* Redline diff calculation algorithm, visual diff viewer component, and substantive change classifier.
- **Acceptance Criteria & Testing Requirements:**
  - Isolates 100% of textual differences between test revisions.
  - Accurately highlights subtle numeric changes (e.g., interest rate changed from 3.5% to 3.8%).
  - Categorizes legal risk shifts with actionable explanatory rationale.
- **Suggested Implementation Stage:** Stage 4 (Advanced Intelligence & Synthesizer).

---

#### ADV-06: Automation Marketplace
- **Feature ID:** `ADV-06`
- **Name & Purpose:** Reusable workflow and template exchange. Allows users and teams to publish, discover, rate, clone, and execute automated multi-step prompt templates and document processing workflows.
- **Target Users & Practical Use Cases:**
  - *Teachers:* Browsing and cloning standard "Curriculum Alignment & Worksheet Generator" workflows.
  - *Legal Firms:* Distributing standard "M&A Due Diligence Checklist" workflows across associate attorneys.
  - *Freelancers:* Monetizing or sharing high-converting "Client Proposal & Case Study" automation recipes.
- **Main Capabilities:**
  - Categorized template catalog (Education, Legal, Business, Tech, Healthcare).
  - One-click workflow cloning into user's personal workspace.
  - Template preview with estimated token cost and sample output display.
  - Community rating, review, and usage metrics tracking.
- **Required Backend Engines & UI Components:**
  - *Backend:* Prompt Template Registry (`S-10`), Workflow Recipe Store (`S-14`), Marketplace API (`/api/marketplace`).
  - *Frontend:* Marketplace Catalog UI, Template Detail Modal, One-Click "Clone Workflow" Button, Rating & Review Dialog.
- **Dependencies on Other Features:** `WRK-02`, `WRK-03`, `WRK-04`, `WRK-29`, `S-10`, `S-14`.
- **Security, Privacy & Permission Requirements:**
  - Published templates scrubbed of private tenant data, document IDs, or personal API keys.
  - Public templates vetted for malicious prompt injections or abusive loops before listing.
- **Current Implementation Status:** **UI / Mock Only**
  - *Existing:* 14 static category profiles in `src/lib/categories.ts` with suggested prompts.
  - *Missing:* Marketplace database models, template publishing endpoint, cloning engine, and review system.
- **Acceptance Criteria & Testing Requirements:**
  - User can publish a validated workflow recipe to the marketplace.
  - Public marketplace catalog renders with domain filtering and search within 500ms.
  - Cloned workflow copies structure cleanly into user account without linking source document data.
- **Suggested Implementation Stage:** Stage 5 (Collaboration, Marketplace & APIs).

---

#### ADV-07: Team Workspace & Collaboration
- **Feature ID:** `ADV-07`
- **Name & Purpose:** Collaborative multi-user team environment. Enables organizations to collaborate across shared document libraries, co-author chat threads, annotate documents with in-line comments, and manage granular team permissions.
- **Target Users & Practical Use Cases:**
  - *University Research Labs:* Multiple graduate students querying a shared repository of 500 journal articles.
  - *Corporate Legal Departments:* In-house counsel sharing deal folders with outside law firms under restricted viewer roles.
  - *Project Teams:* Co-investigating technical vendor documentation with shared thread history.
- **Main Capabilities:**
  - Organization accounts with Role-Based Access Control (RBAC: Admin, Member, Viewer).
  - Shared Document Binders and Collections.
  - Collaborative Chat Threads with real-time multi-user participation and presence.
  - In-document highlight commenting and @mention notifications.
  - Team activity and modification audit trail.
- **Required Backend Engines & UI Components:**
  - *Backend:* Clerk Organizations integration, Prisma `Workspace` & `WorkspaceMember` models, Team Collaboration Service (`S-17`).
  - *Frontend:* Team Switcher in App Shell, Shared Binders Drawer, Comment Overlay Canvas, Team Member Management Page.
- **Dependencies on Other Features:** `SEC-01`, `SEC-02`, `SEC-03`, `WRK-05`, `WRK-06`, `S-01`, `S-17`.
- **Security, Privacy & Permission Requirements:**
  - Strict RBAC: Viewers cannot export or delete; Members cannot modify billing or invite users.
  - Cross-organization access attempts strictly return `403 Forbidden`.
  - All team document mutations logged with user ID, timestamp, and IP.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Single-tenant Clerk authentication and document ownership verification.
  - *Missing:* Clerk Organizations integration, team workspace models, collaborative threading, and comment overlays.
- **Acceptance Criteria & Testing Requirements:**
  - Admin invites user; invited user joins team workspace with correct role.
  - Viewer role correctly blocked from deleting files or triggering exports.
  - Shared thread updates in real-time across multiple active browser sessions.
- **Suggested Implementation Stage:** Stage 5 (Collaboration, Marketplace & APIs).

---

#### ADV-08: AI Cost, Quality & Security Control Center
- **Feature ID:** `ADV-08`
- **Name & Purpose:** Enterprise-grade observability, telemetry, and administrative control dashboard. Monitors AI token consumption, USD operational cost estimates, model latency, retrieval accuracy, and security anomaly events.
- **Target Users & Practical Use Cases:**
  - *SaaS Administrators & FinOps:* Monitoring gross margin, per-user token consumption, and projecting Gemini API bills.
  - *Security Engineers:* Auditing suspicious rapid-fire queries, prompt-injection attempts, and IP scraping.
  - *QA & Product Leads:* Tracking retrieval quality, mean response latency, and user feedback ratings.
- **Main Capabilities:**
  - Real-time token and USD cost metering per user, model, and workflow.
  - Latency telemetry tracking time-to-first-token (TTFT) and total generation time (P50, P95, P99).
  - Grounding & quality scoring monitoring citation confidence distributions.
  - Security anomaly tripwires (rate-limit spikes, repeated 401s, prompt injection detections).
  - Configurable budget threshold alerts with automatic quota throttling.
- **Required Backend Engines & UI Components:**
  - *Backend:* Usage Metering Engine (`S-16`), Security Logger (`S-19`), OpenTelemetry / Prometheus metric emitter, Telemetry API.
  - *Frontend:* Admin Observability Dashboard, Real-Time Spend Gauges, Anomaly Event Feed, Budget Alert Settings.
- **Dependencies on Other Features:** `SEC-05`, `SEC-08`, `SEC-09`, `SEC-23`, `SEC-27`, `WRK-13`, `S-16`, `S-19`.
- **Security, Privacy & Permission Requirements:**
  - Accessible strictly by authenticated platform Administrators.
  - Telemetry logs metric counters and event types only; customer document text and PII are strictly excluded.
- **Current Implementation Status:** **Partially Implemented**
  - *Implemented:* Free/Pro document, storage, and monthly question quotas tracked atomically in `src/lib/subscriptions.ts` and `/api/usage`.
  - *Missing:* Token-level USD cost analytics, latency telemetry graphs, security anomaly tripwires, and admin dashboard.
- **Acceptance Criteria & Testing Requirements:**
  - Displays accurate token and cost breakdown per model across test queries.
  - Triggers email / in-app alert when tenant reaches 80% and 100% of allocated budget.
  - Accurately records and visualizes simulated rate limit spikes.
- **Suggested Implementation Stage:** Stage 3 (Workflow & Agent Orchestration).

---

### Part 2: The 10 Additional Advanced Features (`ADV-09` to `ADV-18`)

#### ADV-09: Voice AI & Audio Document Assistant
- **Feature ID:** `ADV-09`
- **Name & Purpose:** Conversational voice interface and audio document synthesizer. Enables users to ask natural voice questions, listen to streaming audio responses with verbalized page citations, and generate podcast-style audio summaries of documents.
- **Target Users & Practical Use Cases:**
  - *Commuting Executives:* Listening to a 10-minute audio briefing of quarterly reports while driving.
  - *Visually Impaired Users:* Accessing document intelligence entirely through voice commands and screen readers.
  - *Field Technicians:* Querying industrial machinery maintenance manuals completely hands-free.
- **Main Capabilities:**
  - Low-latency browser Speech-to-Text (STT) via Web Speech API and Whisper.
  - Streaming voice question answering grounded in document chunks.
  - High-fidelity Neural Text-to-Speech (TTS) response synthesis.
  - Audio playback controls (playback speed 0.75x–2.0x, skip 15s, pause, scrub).
  - Generation of downloadable MP3 audio summaries for offline listening.
- **Required Backend Engines & UI Components:**
  - *Backend:* TTS Synthesis Service, STT Audio Processing Gateway, Audio Streaming Endpoint (`/api/chat/audio`).
  - *Frontend:* Microphone Input Button with Animated Waveform, Floating Audio Player Toolbar, Audio Summary Download Card.
- **Dependencies on Other Features:** `DOC-05`, `S-06`, `S-07`.
- **Security, Privacy & Permission Requirements:**
  - Voice audio buffers processed transiently in server memory; never permanently retained without explicit user opt-in.
  - Audio generation metered under user tier entitlements to prevent abuse.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Missing:* Audio processing endpoints, STT/TTS integrations, and audio player UI controls.
- **Acceptance Criteria & Testing Requirements:**
  - Accurately transcribes voice queries with >90% word accuracy.
  - Streams synthesized audio within 2.5 seconds of query submission.
  - Audio includes verbalized citation markers ("As documented on page 4...").
- **Suggested Implementation Stage:** Stage 4 (Advanced Intelligence & Synthesizer).

---

#### ADV-10: Advanced Multilingual Intelligence
- **Feature ID:** `ADV-10`
- **Name & Purpose:** Cross-lingual semantic comprehension and localization engine. Enables users to ask questions in any supported language (including Bengali/Bangla), retrieve evidence from documents written in other languages, and generate localized summaries with preserved domain terminology.
- **Target Users & Practical Use Cases:**
  - *Bangladeshi Students & Educators:* Asking questions in Bengali or Banglish against English textbooks and receiving clear, accessible explanations.
  - *Multinational Enterprises:* Reviewing contracts written in German, French, or Japanese and generating English executive summaries.
  - *Immigration Consultants:* Processing foreign-language civil registry records into English intake briefs.
- **Main Capabilities:**
  - Cross-lingual vector alignment (query in Language A matches semantically to document chunks in Language B).
  - Natural Bengali (Bangla) generative synthesis with colloquial and academic phrasing options.
  - Technical terminology retention (preserving English terms in parentheses alongside native translations).
  - Side-by-side bilingual reading view.
- **Required Backend Engines & UI Components:**
  - *Backend:* Multilingual Vector Normalizer, Cross-Lingual Prompt Constructor (`S-10`), Localization Service.
  - *Frontend:* Language Selector Dropdown in Chat Toolbar, Side-by-Side Dual-Language Viewer, Academic Term Glossary Card.
- **Dependencies on Other Features:** `DOC-05`, `DOC-15`, `STU-03`, `WRK-18`, `S-07`.
- **Security, Privacy & Permission Requirements:**
  - Translations executed within user's secure tenant context using Google Gemini; zero external third-party translation leaks.
- **Current Implementation Status:** **Partially Implemented**
  - *Implemented:* Google Gemini handles Bengali input and generates Bengali responses via generic chat.
  - *Missing:* Cross-lingual vector alignment calibration, formal response language switcher UI, and bilingual technical glossary generator.
- **Acceptance Criteria & Testing Requirements:**
  - Bengali query successfully retrieves relevant English textbook passages.
  - Generates fluent Bengali explanation while preserving essential English technical keywords in parentheses.
  - All citations link accurately back to the English source pages.
- **Suggested Implementation Stage:** Stage 1 (Core Document Intelligence & Viewing).

---

#### ADV-11: AI Document & Report Generator
- **Feature ID:** `ADV-11`
- **Name & Purpose:** Automated structured document generation and compilation suite. Transforms raw document extracts into publication-ready corporate reports, study guides, executive memos, and formatted worksheets with styled typography and citations.
- **Target Users & Practical Use Cases:**
  - *Management Consultants:* Synthesizing multi-page client briefs into polished 10-page executive deliverables.
  - *Teachers:* Generating printable student worksheets, answer overlays, and study packs.
  - *Corporate Secretaries:* Compiling formal board meeting minutes with decision logs and action matrices.
- **Main Capabilities:**
  - Multi-section report compilation with automatic Table of Contents (TOC).
  - Corporate formatting templates (Executive Brief, Technical Whitepaper, Academic Review).
  - High-fidelity export to Microsoft Word (`.docx`), PDF, and GitHub-Flavored Markdown.
  - Embedded data tables, callout advisory boxes, and inline citation footnotes.
- **Required Backend Engines & UI Components:**
  - *Backend:* Document Generation Engine (`S-14`), DOCX/PDF Export Service (`S-15`), Prisma `GeneratedDocument` model.
  - *Frontend:* Report Template Chooser, Interactive Document Preview Canvas, Multi-Format Export Center modal.
- **Dependencies on Other Features:** `DOC-01`, `DOC-02`, `OFF-06`, `WRK-09`, `WRK-10`, `S-14`, `S-15`.
- **Security, Privacy & Permission Requirements:**
  - Generated reports stored privately in user's tenant storage.
  - Downloads served via time-limited (1-hour (3600s)) presigned S3 URLs.
- **Current Implementation Status:** **UI Only / Generic RAG**
  - *Existing:* Suggested prompt chips request report generation in chat.
  - *Missing:* Dedicated report layout compiler, `docx` library integration, and multi-format export center.
- **Acceptance Criteria & Testing Requirements:**
  - Compiles structured 5+ page document with headings, tables, and citation footnotes.
  - Exports cleanly to valid `.docx` opening in Microsoft Word and Google Docs without formatting errors.
  - Output strictly adheres to user-selected template layout.
- **Suggested Implementation Stage:** Stage 3 (Workflow & Agent Orchestration).

---

#### ADV-12: Scheduled & Event-Triggered Automation
- **Feature ID:** `ADV-12`
- **Name & Purpose:** Automated event and schedule-driven workflow orchestrator. Executes pre-configured document workflows on recurring cron schedules or automatically when specific workspace events occur (e.g., new contract uploaded to folder).
- **Target Users & Practical Use Cases:**
  - *Compliance Teams:* Automatically running a weekly audit across all newly added partner agreements.
  - *Finance Teams:* Automatically extracting and aggregating receipts at midnight on the last day of every month.
  - *Students:* Scheduling daily 8:00 AM revision quizzes delivered to their notifications feed.
- **Main Capabilities:**
  - Flexible cron-style recurring scheduling (Daily, Weekly, Monthly, Custom cron syntax).
  - Event triggers (`ON_DOCUMENT_UPLOAD`, `ON_COLLECTION_UPDATE`, `ON_TAG_APPLIED`).
  - Automated execution of assigned multi-step workflows without user presence.
  - In-app notification alerts and email digest delivery upon job completion.
- **Required Backend Engines & UI Components:**
  - *Backend:* Neon Function Cron / Inngest Event Scheduler, Background Worker (`S-12`), Prisma `ScheduledJob` & `JobExecutionLog` models.
  - *Frontend:* Schedule Manager UI tab, Cron Trigger Builder dialog, Automated Execution History feed.
- **Dependencies on Other Features:** `WRK-03`, `WRK-14`, `WRK-28`, `SEC-24`, `S-12`.
- **Security, Privacy & Permission Requirements:**
  - Scheduled jobs run strictly under the creating user's scoped permissions.
  - Automated quota check verifies available question balance before firing; pauses gracefully if exhausted.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Missing:* Cron runner integration, event subscription bus, and schedule management interface.
- **Acceptance Criteria & Testing Requirements:**
  - Scheduled job triggers reliably at configured time.
  - Upload event trigger executes workflow immediately upon document reaching `READY` status.
  - Generates complete execution log with duration, token spend, and result link.
- **Suggested Implementation Stage:** Stage 5 (Collaboration, Marketplace & APIs).

---

#### ADV-13: Web Research & External Knowledge Integration
- **Feature ID:** `ADV-13`
- **Name & Purpose:** Dual-source hybrid intelligence engine. Combines verified internal PDF document evidence with real-time web research, strictly distinguishing internal document facts from external web findings using color-coded attribution badges.
- **Target Users & Practical Use Cases:**
  - *Investment Analysts:* Comparing internal company financial disclosures with live stock market valuations and industry news.
  - *Policy Researchers:* Auditing 5-year-old internal policy documents against newly enacted government regulations.
  - *Students:* Cross-referencing textbook explanations with updated encyclopedic references.
- **Main Capabilities:**
  - Controlled web search integration (Google Custom Search API / Brave Search API).
  - Dual-source synthesis separating internal evidence from external findings.
  - Color-coded source badges (`[PDF: Page 4]` in emerald green vs. `[Web: Reuters]` in sky blue).
  - Automated discrepancy detection flagging when external web data contradicts internal document claims.
- **Required Backend Engines & UI Components:**
  - *Backend:* Web Search Connector, Dual-Stream Retrieval Aggregator, Grounding Merger (`S-07`).
  - *Frontend:* Dual-Source Evidence Badge component, External Source Inspector Card, Conflict Callout banner.
- **Dependencies on Other Features:** `DOC-05`, `DOC-08`, `S-07`.
- **Security, Privacy & Permission Requirements:**
  - Strict Data Loss Prevention (DLP): Internal customer document text is NEVER transmitted to external search engines.
  - Web search queries are sanitized and anonymized.
  - Enterprise workspaces can globally disable web research via policy.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Internal document vector search and citation grounding.
  - *Missing:* External search API client, dual-source merger, and attribution badge components.
- **Acceptance Criteria & Testing Requirements:**
  - Clearly renders green badges for PDF citations and blue badges for external web citations.
  - Zero proprietary document text leaked in outbound web search query payloads.
  - Gracefully falls back to pure document RAG if external search API is unavailable.
- **Suggested Implementation Stage:** Stage 4 (Advanced Intelligence & Synthesizer).

---

#### ADV-14: Personal Knowledge Memory
- **Feature ID:** `ADV-14`
- **Name & Purpose:** User-controlled persistent memory and preference store. Retains persistent user instructions, professional terminology preferences, project context, and custom guidelines across all chat sessions and documents.
- **Target Users & Practical Use Cases:**
  - *Attorneys:* Setting persistent instructions: "Always format citations using Bluebook style and highlight arbitration clauses."
  - *Corporate Teams:* Retaining fiscal calendar definitions ("Our fiscal year runs July 1 to June 30").
  - *Students:* Setting learning preferences: "Explain STEM concepts using sports analogies and summarize in 5 bullet points."
- **Main Capabilities:**
  - Explicit memory addition via chat commands ("Remember that our primary market is APAC").
  - Automatic extraction of implicit user preferences with confirmation prompts.
  - Dedicated Memory Management dashboard allowing users to view, edit, and delete memories.
  - One-click "Forget This Topic" privacy controls.
- **Required Backend Engines & UI Components:**
  - *Backend:* Memory Embedding & Retrieval Service (`S-05`), Prisma `UserMemory` model, Context Injection Engine (`S-10`).
  - *Frontend:* Memory Settings Tab, Memory Notification Toast ("Remembered: APAC market preference"), One-Click Memory Inspector.
- **Dependencies on Other Features:** `SEC-01`, `WRK-02`, `S-05`, `S-10`.
- **Security, Privacy & Permission Requirements:**
  - Memories encrypted at rest and tied strictly to user's personal tenant.
  - 100% user-deletable (GDPR Right to Erasure compliant).
  - Memories never shared across tenants or used for global LLM fine-tuning.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Recent 6-turn conversational context in active threads.
  - *Missing:* Cross-session persistent memory store, memory management UI, and context injection engine.
- **Acceptance Criteria & Testing Requirements:**
  - User adds memory preference; subsequent chat in new thread adheres to preference without prompting.
  - Memory dashboard displays all stored memories with timestamps.
  - Deleting a memory immediately ceases its application in subsequent conversations.
- **Suggested Implementation Stage:** Stage 3 (Workflow & Agent Orchestration).

---

#### ADV-15: Visual Workflow Builder
- **Feature ID:** `ADV-15`
- **Name & Purpose:** Interactive node-based drag-and-drop workflow designer. Enables non-technical users to visually construct, configure, test, and save multi-step automated document processing pipelines.
- **Target Users & Practical Use Cases:**
  - *Operations Managers:* Designing automated invoice approval pipelines (Upload -> Extract Line Items -> Audit Math -> Export CSV).
  - *Instructional Designers:* Building curriculum pipelines (Ingest Textbook -> Extract Objectives -> Generate Quiz -> Create Rubric).
  - *Recruiters:* Creating candidate screening flows (Ingest Resume + JD -> Compare Match -> Draft Cover Letter -> Generate Interview Guide).
- **Main Capabilities:**
  - Interactive node canvas with zoom, pan, and snap-to-grid controls.
  - Pre-built node library: Triggers, Extraction, Transformation, Validation, and Export.
  - Connection type validation (prevents connecting incompatible data types).
  - Dry-run simulation mode with step-by-step execution preview.
- **Required Backend Engines & UI Components:**
  - *Backend:* Workflow DAG Compiler (`S-09`), Step Validation Engine, Prisma `WorkflowRecipe` model.
  - *Frontend:* Node Canvas (React Flow), Node Palette Drawer, Connection Inspector, Step Configuration Modal.
- **Dependencies on Other Features:** `WRK-03`, `WRK-20`, `WRK-30`, `ADV-01`, `S-09`.
- **Security, Privacy & Permission Requirements:**
  - Workflow configurations validated against strict schema before saving to prevent execution loops.
  - Maximum 10 nodes per workflow on Free tier, 50 on Pro tier to prevent resource exhaustion.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Missing:* Visual node canvas, DAG compiler, and node configuration controls.
- **Acceptance Criteria & Testing Requirements:**
  - User connects 3 nodes (Upload PDF -> Summarize -> Export DOCX); canvas validates connection cleanly.
  - Saving the diagram generates a valid `WorkflowRecipe` JSON payload.
  - Test run executes all 3 steps in sequence and downloads the resulting file.
- **Suggested Implementation Stage:** Stage 5 (Collaboration, Marketplace & APIs).

---

#### ADV-16: Intelligent Form & Data Entry Automation
- **Feature ID:** `ADV-16`
- **Name & Purpose:** Automated form field extraction and data entry assistant. Extracts structured values from complex paperwork (tax forms, medical intakes, loan applications, invoices) and pre-populates digital forms with side-by-side human-in-the-loop verification.
- **Target Users & Practical Use Cases:**
  - *Medical Intake Staff:* Populating electronic health record (EHR) forms from scanned patient intake sheets.
  - *Mortgage Brokers:* Extracting borrower financial fields from W2s and bank statements into loan origination forms.
  - *HR Coordinators:* Pre-filling ATS employee profiles from unstructured resumes and application packets.
- **Main Capabilities:**
  - Automated field boundary and key-value pair detection (`[Full Name] -> "John Doe"`).
  - Structured data validation against schema formats (SSN, Phone, Currency, Date).
  - Confidence scoring per field with visual highlighting for low-confidence values.
  - Split-screen review interface allowing users to verify and correct extracted fields before final submission.
  - One-click export to JSON payload or webhook dispatch.
- **Required Backend Engines & UI Components:**
  - *Backend:* Key-Value Extraction Engine (`S-11`), Form Schema Validator, Data Export API.
  - *Frontend:* Split-Screen Form Review Canvas, Field Confidence Badge, In-line Value Editor.
- **Dependencies on Other Features:** `DOC-09`, `DOC-23`, `HR-01`, `FIN-01`, `S-11`.
- **Security, Privacy & Permission Requirements:**
  - Mandatory human review step before consequential database submission or external API transmission.
  - Sensitive PII fields (Social Security numbers, credit card numbers) masked with click-to-reveal.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Existing:* Zod schema validation on API request payloads.
  - *Missing:* Form field boundary extractor, side-by-side form review UI, and key-value confidence evaluator.
- **Acceptance Criteria & Testing Requirements:**
  - Extracts 15+ standard form fields from test tax/intake document with >95% accuracy.
  - Displays amber warning badge on any field with <80% extraction confidence score.
  - User edits persist accurately to final exported JSON payload.
- **Suggested Implementation Stage:** Stage 2 (Multimodal Ingestion & Computer Vision).

---

#### ADV-17: Anomaly & Inconsistency Detection
- **Feature ID:** `ADV-17`
- **Name & Purpose:** Automated document integrity and contradiction auditor. Continuously scans documents to identify mathematical calculation discrepancies, conflicting dates, contradictory clauses, and missing mandatory regulatory disclosures.
- **Target Users & Practical Use Cases:**
  - *M&A Due Diligence Teams:* Auditing disclosure schedules for contradictory revenue representations across filings.
  - *Procurement Specialists:* Verifying invoice line-item mathematics against purchase order terms.
  - *Corporate Governance Auditors:* Detecting conflicting compliance standards between employee handbooks and board resolutions.
- **Main Capabilities:**
  - Mathematical checksum verification (`Subtotal + Tax == Total`, running balance reconciliation).
  - Chronological timeline contradiction detection (events or deadlines dated out of sequence).
  - Cross-page and cross-clause contradiction identification (`DOC-11`).
  - Severity-rated Anomaly Audit Report (Critical, High, Advisory).
- **Required Backend Engines & UI Components:**
  - *Backend:* Arithmetic Rule Validator, Contradiction Detection Service (`S-07`), Prisma `DocumentAnomaly` model.
  - *Frontend:* Anomaly Audit Modal, Inline Contradiction Alert Pill, Side-by-Side Excerpt Comparison Viewer.
- **Dependencies on Other Features:** `DOC-11`, `LEG-09`, `FIN-01`, `S-07`, `S-11`.
- **Security, Privacy & Permission Requirements:**
  - Anomaly audit reports accessible strictly by authorized document owners or workspace members.
  - Zero external disclosure of detected corporate errors or financial discrepancies.
- **Current Implementation Status:** **UI Only / Generic RAG**
  - *Existing:* Example prompt chips request risk flagging in chat.
  - *Missing:* Automated arithmetic audit engine, cross-page contradiction comparator, and anomaly report modal.
- **Acceptance Criteria & Testing Requirements:**
  - Detects intentional arithmetic error in test invoice and flags discrepancy with exact calculation.
  - Identifies contradictory termination notice windows across two sections of test contract (e.g., Section 2 states 30 days; Section 9 states 60 days).
  - Generates downloadable PDF/Markdown Anomaly Audit Report.
- **Suggested Implementation Stage:** Stage 4 (Advanced Intelligence & Synthesizer).

---

#### ADV-18: External App & API Integration Hub
- **Feature ID:** `ADV-18`
- **Name & Purpose:** Enterprise connectivity and automation gateway. Connects FolioMind securely with external cloud tools (Google Drive, Notion, Slack, Zapier, Webhooks) and provides a public REST API for programmatic document intelligence.
- **Target Users & Practical Use Cases:**
  - *Corporate Teams:* Automatically dispatching executive contract summaries to dedicated Slack channels.
  - *Students & Researchers:* Automatically syncing new PDFs from Google Drive folders into FolioMind collections.
  - *Developers:* Triggering FolioMind document workflows programmatically via authenticated REST APIs and webhooks.
- **Main Capabilities:**
  - OAuth2 integration connectors for Google Drive, Dropbox, Notion, and Slack.
  - Outgoing webhook dispatcher with HMAC-SHA256 signature verification.
  - Personal API key generator for programmatic REST API access.
  - Automated cloud storage sync (auto-importing PDFs added to designated cloud folders).
- **Required Backend Engines & UI Components:**
  - *Backend:* OAuth2 Token Manager, Webhook Delivery Engine, Public API Gateway (`/api/v1/*`), Prisma `Integration` model.
  - *Frontend:* Integrations Directory page in Settings, Webhook Configuration Drawer, API Key Management table.
- **Dependencies on Other Features:** `SEC-01`, `SEC-16`, `WRK-09`, `S-15`, `S-19`.
- **Security, Privacy & Permission Requirements:**
  - OAuth2 refresh tokens encrypted at rest using AES-256-GCM.
  - Webhook endpoints signed with secret HMAC-SHA256 headers.
  - API keys hashed in database using SHA-256; displayed only once upon generation.
- **Current Implementation Status:** **Planned / Not Implemented**
  - *Missing:* OAuth2 connector service, webhook delivery daemon, and public REST API gateway.
- **Acceptance Criteria & Testing Requirements:**
  - User connects Google Drive; selecting a PDF imports and indexes file automatically.
  - Completing an automation workflow successfully dispatches signed webhook payload to endpoint.
  - API key authorization verifies correctly on `/api/v1/documents` endpoint.
- **Suggested Implementation Stage:** Stage 5 (Collaboration, Marketplace & APIs).

---


---

## 9. Non-Destructive Data Model & API Evolution Plan (Phase 12+)

To support the automation workspace, multi-document workflows, and saved results without destabilizing the existing schema, FolioMind proposes a non-destructive expansion of the Prisma schema.

### Existing Models Preserved Intact
- `User`: Core account entity linked to Clerk.
- `Document`: PDF metadata, S3 storage keys, processing status.
- `DocumentPage`: Raw extracted page text, character counts.
- `DocumentChunk`: Text chunks, page provenance, 1536-dim vector embeddings.
- `Conversation`: Chat threads.
- `Message`: User prompts, assistant answers, citation metadata.
- `ConversationDocument`: Document-to-conversation join table.
- `UsageRecord`: Metered consumption events.
- `Subscription`: Stripe tier and billing status.

### Proposed New Schema Models (For Phase 12+)

```prisma
// ==============================================================================
// Proposed Future Prisma Models (Phase 12+)
// ==============================================================================

/// Grouping of multiple documents for cross-document synthesis
model DocumentCollection {
  id          String   @id @default(cuid())
  userId      String
  name        String
  description String?  @db.Text
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user      User                         @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     DocumentCollectionItem[]
  results   AutomationResult[]

  @@index([userId])
  @@map("document_collections")
}

/// Join table for document collections
model DocumentCollectionItem {
  id           String   @id @default(cuid())
  collectionId String
  documentId   String
  addedAt      DateTime @default(now())

  collection DocumentCollection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  document   Document           @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([collectionId, documentId])
  @@index([collectionId])
  @@index([documentId])
  @@map("document_collection_items")
}

/// Persistent store for generated outputs (quizzes, summaries, SOPs, outlines)
model AutomationResult {
  id           String   @id @default(cuid())
  userId       String
  documentId   String?  /// Single source document (optional if collection used)
  collectionId String?  /// Multi-document collection (optional if single doc used)
  featureId    String   /// e.g. "STU-04", "LEG-01", "WRK-02"
  title        String
  category     String   /// e.g. "student", "legal", "business"
  content      String   @db.Text /// Formatted Markdown or HTML output
  structuredData Json?  /// Zod-validated JSON payload (e.g. MCQ options, table rows)
  metadata     Json?    /// Citations, model used, prompt parameters, duration
  version      Int      @default(1)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user       User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  document   Document?           @relation(fields: [documentId], references: [id], onDelete: SetNull)
  collection DocumentCollection? @relation(fields: [collectionId], references: [id], onDelete: SetNull)
  versions   ResultVersion[]

  @@index([userId])
  @@index([featureId])
  @@index([documentId])
  @@index([collectionId])
  @@map("automation_results")
}

/// Historical version snapshots of automation results
model ResultVersion {
  id         String   @id @default(cuid())
  resultId   String
  version    Int
  content    String   @db.Text
  modifiedBy String?  /// User ID who edited
  createdAt  DateTime @default(now())

  result AutomationResult @relation(fields: [resultId], references: [id], onDelete: Cascade)

  @@unique([resultId, version])
  @@index([resultId])
  @@map("result_versions")
}

/// User-saved custom prompt templates
model PromptTemplate {
  id          String   @id @default(cuid())
  userId      String
  title       String
  description String?
  template    String   @db.Text /// Prompt string with {{variables}}
  category    String   @default("general")
  isPublic    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("prompt_templates")
}

/// Multi-step workflow automation recipe
model WorkflowRecipe {
  id          String   @id @default(cuid())
  userId      String
  title       String
  description String?
  steps       Json     /// Array of step definitions: [{ step: 1, featureId: "DOC-01" }, ...]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  runs WorkflowRun[]

  @@index([userId])
  @@map("workflow_recipes")
}

/// Execution audit log for workflow runs
model WorkflowRun {
  id          String    @id @default(cuid())
  recipeId    String
  userId      String
  status      String    @default("PENDING") /// PENDING, RUNNING, COMPLETED, FAILED
  startedAt   DateTime  @default(now())
  completedAt DateTime?
  stepLogs    Json?     /// Status and duration of individual steps
  errorMessage String?  @db.Text

  recipe WorkflowRecipe @relation(fields: [recipeId], references: [id], onDelete: Cascade)
  user   User           @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([recipeId])
  @@index([userId])
  @@map("workflow_runs")
}
```

### Proposed REST API Endpoints Expansion

```
GET    /api/collections                    -> List user's document collections
POST   /api/collections                    -> Create new collection (name, documentIds)
GET    /api/collections/[id]               -> Get collection details & documents
PATCH  /api/collections/[id]               -> Update collection name or add/remove docs
DELETE /api/collections/[id]               -> Delete collection (does not delete documents)

POST   /api/automation/execute             -> Execute single automation feature (featureId, docId/collId, params)
GET    /api/automation/results             -> List user's saved automation outputs (paginated)
GET    /api/automation/results/[id]        -> Retrieve specific automation result with citations
PATCH  /api/automation/results/[id]        -> Update/edit content (creates ResultVersion)
DELETE /api/automation/results/[id]        -> Permanently delete automation result
GET    /api/automation/results/[id]/export -> Export result (format: docx | md | json | csv)

GET    /api/templates                      -> List user's custom prompt templates
POST   /api/templates                      -> Save new custom prompt template
DELETE /api/templates/[id]                 -> Delete custom prompt template

GET    /api/workflows                      -> List user workflows
POST   /api/workflows                      -> Create multi-step workflow recipe
POST   /api/workflows/[id]/run             -> Trigger asynchronous workflow execution
GET    /api/workflows/runs/[runId]         -> Check workflow progress & step status
```

---

## 10. AI Model Strategy, Quota Economics & Security Governance

### Model Architecture & Cost Controls
- **Embeddings:** `gemini-embedding-001` (`outputDimensionality: 1536`, L2-normalized, `RETRIEVAL_DOCUMENT` vs. `RETRIEVAL_QUERY`, max 20 chunks/batch, deterministic mock fallback when `GEMINI_API_KEY` is absent or `MOCK_EMBEDDINGS="true"`).
- **Chat Generation:** `gemini-3.5-flash` (fallback: `gemini-3.5-flash-lite` → `gemini-flash-lite-latest`). Note: Consumer Google One subscriptions do **not** provide API access; standard Gemini API metering applies.
- **Token Budgeting:** Full PDFs are never dumped into prompt context; `pgvector` retrieval selects the top relevant chunks only.
- **Structured Validation (Planned, `S-11`):** Zod schemas for MCQs, tables, invoices, and lab reports to prevent wasted re-prompting.
- **Server-Side Gatekeeper:** Every `/api/chat` and upload call validates atomic PostgreSQL quota reservations before invoking Gemini.

### High-Risk Governance & Compliance Summary
- **Healthcare / Legal / Finance / HR:** Mandatory UI advisory banners and human-in-the-loop review (see Section 2).
- **Security Controls Active:** Clerk auth, tenant-isolated SQL/vector queries, magic-byte PDF checks, prompt-injection separation, secret redaction in logs/errors, CSP/HSTS headers, and 45 passing security checks.
- **Security Controls Pending:** Distributed Redis/Upstash rate limiting (`SEC-05`), immutable `AuditLog` table (`SEC-12`), GDPR/CCPA ZIP export (`SEC-10`), CI/Dependabot scanning (`SEC-22`), retention auto-purge (`SEC-24`), and documented backup restore drill (`SEC-25`).

---

## 11. Canonical Post-MVP Roadmap (Phases 12–20 & Advanced Stages 1–5)

Per project decision, the **canonical Phase 12–20 sequence** follows **`NEXT_IMPLEMENTATION_PLAN.md`** (shared engines first, minimizing duplication before domain features). Phase 11 (production deployment) must be completed and verified **before** starting Phase 12.

```mermaid
flowchart TD
    P11["Phase 11: Production Deployment & Launch (NEXT IMMEDIATE STEP)"] --> P12["Phase 12: Automation Foundation & Results Hub"]
    P12 --> P13["Phase 13: Parameterized Summarizer & Structured Zod Extractor"]
    P13 --> P14["Phase 14: Student & Education Assessment Engine"]
    P14 --> P15["Phase 15: Multi-Document Collections & Cross-Retrieval"]
    P15 --> P16["Phase 16: Computer Vision, Table Extraction, OCR & Split-Pane Viewer"]
    P16 --> P17["Phase 17: Multi-Format Export Hub (DOCX, MD, CSV, JSON, GDPR)"]
    P17 --> P18["Phase 18: Reusable Workflow Builder, Agents & Background Queue"]
    P18 --> P19["Phase 19: Multilingual Parity (Bengali/English Synthesis)"]
    P19 --> P20["Phase 20: Enterprise Governance, Cost Center & Hardening"]
```

### Unified Phase 12–20 & Advanced Feature Mapping

| Phase | Canonical Scope (`NEXT_IMPLEMENTATION_PLAN.md`) | Primary Category Features & Services | Aligned Advanced Features (`ADV-*`) & Stage |
| :--- | :--- | :--- | :--- |
| **Phase 11** *(Immediate)* | **Deployment & Production Launch** — Vercel live deploy, prod secrets, Clerk/Stripe prod URLs, smoke tests | All Phases 1–10 baseline (`DEPLOYMENT.md`) | — *(Prerequisite)* |
| **Phase 12** | **Automation Foundation & Results Hub** — `AutomationResult`, `ResultVersion`, `PromptTemplate`, `/results` UI | `S-10`, `S-14`, `WRK-02`, `WRK-07`, `WRK-08`, `WRK-23`, `WRK-24` | Foundation for `ADV-11`, `ADV-14` *(Stage 3)* |
| **Phase 13** | **Parameterized Summarizer & Structured Zod Extractor** — shared engines satisfying 70+ domain IDs + domain guardrails | `S-07`, `S-11`, `DOC-01`, `DOC-10`, `OFF-02`, `BIZ-04`, `LEG-02`, `HR-01`, `MED-02`, `FIN-01` | Core primitives for `ADV-16` *(Stage 2)*, `ADV-17` *(Stage 4)* |
| **Phase 14** | **Student & Education Assessment Engine** — MCQs, quiz/answer key isolation, flashcards (Anki/CSV), rubrics | Category A (`STU-01`–`STU-20`), Category B (`TCH-01`–`TCH-14`) | — |
| **Phase 15** | **Multi-Document Collections & Cross-Retrieval** — `DocumentCollection`, union retrieval, semantic diff | `S-08`, `DOC-06`, `DOC-07`, `DOC-12`, `WRK-05`, `WRK-06`, `HR-03`, `LEG-03`, `RES-02` | Enables `ADV-02` & `ADV-05` *(Stage 4)* |
| **Phase 16** | **Computer Vision, Table Extraction, OCR & Split-Pane Viewer** — OCR for scanned PDFs, CSV tables, dual-pane PDF canvas | `S-03`, `DOC-09`, `DOC-14`, `DOC-24` | **`ADV-03`** *(Stage 1)*, **`ADV-04`** & **`ADV-16`** *(Stage 2)* |
| **Phase 17** | **Multi-Format Export Hub** — `.docx`, `.md`, `.csv`, `.json`, GDPR ZIP archive | `S-15`, `WRK-09`–`WRK-12`, `SEC-10` | **`ADV-11`** *(Stage 3)* |
| **Phase 18** | **Reusable Workflow Builder, Agents & Background Queue** — `WorkflowRecipe`, `WorkflowRun`, async worker, SSE progress | `S-09`, `S-12`, `S-13`, `WRK-03`, `WRK-04`, `WRK-14`–`WRK-16`, `WRK-20`, `WRK-28` | **`ADV-01`** & **`ADV-14`** *(Stage 3)*, **`ADV-12`** & **`ADV-15`** *(Stage 5)* |
| **Phase 19** | **Multilingual Parity & Bengali (Bangla) Synthesis** — cross-lingual retrieval, language selector, glossary preservation | `DOC-15`, `STU-03`, `WRK-18` | **`ADV-10`** *(Stage 1)* |
| **Phase 20** | **Enterprise Governance, Control Center & Ecosystem** — `AuditLog`, Redis rate limit, retention, RBAC, marketplace, APIs | `SEC-05`, `SEC-12`, `SEC-22`–`SEC-25`, `SEC-27` | **`ADV-08`** *(Stage 3)*, **`ADV-06`**, **`ADV-07`**, **`ADV-18`** *(Stage 5)* |
| **Phase 21+** *(Optional Expansion)* | **Specialized Modality & External Intelligence** — voice/audio assistant, live web research | Builds on Phases 12–20 | **`ADV-09`**, **`ADV-13`** *(Stage 4)* |

> *Note on `ADV-03` & `ADV-10` Sequencing:* In `ADVANCED_FEATURE_ROADMAP.md`, `ADV-03` (Evidence Verification / Split-Pane Viewer) and `ADV-10` (Multilingual) are labeled **Stage 1 (Low Risk)** and may safely be pulled forward earlier if desired without breaking Phase 12–20 dependencies.

---

## 12. Known Limitations, Open Conflicts & Deprecated / Unrelated Files

### 12.1 Known Technical Limitations & Open Engineering Gaps
1. **No Live Production Deployment Verified Yet:** Phase 11 awaits Vercel deployment, production credentials, and live smoke tests.
2. **Missing Env Variable in `.env.example`:** `GEMINI_CHAT_MODEL` is read in `src/lib/rag.ts:19` and listed in `DEPLOYMENT.md:73`, but missing from `.env.example`.
3. **In-Memory Rate Limiter (`SEC-05`):** `src/lib/rate-limiter.ts` uses a process-local `Map`; multi-instance serverless scaling requires Redis/Upstash.
4. **No OCR (`DOC-14`):** Scanned/image-only PDFs emit a quality warning; text is not extracted.
5. **No Category-Specific Backends:** All 14 categories in `src/lib/categories.ts` route to generic `/api/chat`.
6. **Single-Document Chat Scope (`WRK-05`):** Schema supports `ConversationDocument` join table, but UI/chat queries one active document per thread.
7. **Unverified Automated Backups/CI:** Neon PITR restore drill (`SEC-25`) and automated CI/Dependabot CVE scanning (`SEC-22`) are not yet documented as complete.

### 12.2 Repository Documentation Structure & Status (Cleaned December 22, 2026)
- **Primary Active Docs (Root):**
  - `MASTER_BLUEPRINT.md` — single authoritative source of truth.
  - `TASKS.md` — execution checklist synced to Section 11 (`Phase 12–20` canonical order).
  - `README.md` — clean public-facing GitHub overview (does not claim Production Ready pending Phase 11 live verification).
  - `DEPLOYMENT.md` — separate operational deployment & environment guide.
- **Consolidated Reference & Historical Snapshot Docs (Root):**
  - `FEATURE_BLUEPRINT.md`, `PROJECT_PLAN.md`, `ADVANCED_FEATURE_ROADMAP.md` — synced to verified codebase values and cross-linked to `MASTER_BLUEPRINT.md`.
  - `FEATURE_AUDIT_REPORT.md`, `CATEGORY_FUNCTIONALITY_VERIFICATION.md`, `AUTOMATION_INVENTORY.md`, `NEXT_IMPLEMENTATION_PLAN.md` — clearly labeled as historical Oct 28 snapshots; feature counts corrected to **`245` category + `18` advanced = `263` total**; `NEXT_IMPLEMENTATION_PLAN.md` updated to actual Git state.
- **Local vs. GitHub Drift:** All documentation reorganization, `MASTER_BLUEPRINT.md`, `docs/archive/`, and `.env.example` updates remain **local-only** (not yet committed or pushed to `origin/main`).

### 12.3 Archived, Deprecated & Separated Files Registry
| File(s) | Classification | Completed Action (Dec 22, 2026) |
| :--- | :--- | :--- |
| `Business saas main blueprint 1.txt` | **Unrelated Project** (Bangladesh Small Business SaaS / POS / BDT accounting) | **Removed from repo**; preserved untouched at `C:\Users\Sojon Sarker\Desktop\Business-SaaS-Separate\` |
| `FolioMind — Project Vision, Archite.txt` | **Duplicate** (plain-text export of older `PROJECT_PLAN.md`; 0 unique requirements) | **Archived** to `docs/archive/FolioMind — Project Vision, Archite.txt` |
| `blueprint.md`, `IMPLEMENTATION_ROADMAP.md` | **Superseded / Historical** (Oct 13 OpenAI/Pinecone/25 MB proposal) | **Archived** to `docs/archive/` |
| `ARCHITECTURE.md` | **Outdated** (frozen at Ph 5; Pinecone/OpenAI remnants) | **Archived** to `docs/archive/ARCHITECTURE.md` |
| `*.backup-*.md` (5 files) | **Backup Snapshots** (gitignored via `.gitignore`) | **Archived** to `docs/archive/backups/` |
| `README.md` | **Active Public Overview** | Rewritten cleanly (no `+` markers, accurate status) |
| `DEPLOYMENT.md` | **Active Operational Guide** | Kept intact in root |
| `TASKS.md` | **Active Execution Checklist** | Synced Phase 12–20 order to Section 11 |
| `FEATURE_BLUEPRINT.md`, `PROJECT_PLAN.md`, `ADVANCED_FEATURE_ROADMAP.md` | **Consolidated Reference Sources** | Synced & retained in root with pointers to `MASTER_BLUEPRINT.md` |
