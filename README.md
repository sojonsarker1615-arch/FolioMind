# FolioMind

> An AI-powered PDF document assistant enabling users to upload PDFs, ask natural-language questions, receive streamed evidence-grounded answers with page citations, and manage documents and conversations inside a tenant-isolated SaaS workspace.

> **Project Status:** **Phases 1–10 Implemented & Verified** (local codebase & test suites) · **Phase 11 Partially Prepared** (`vercel.json` and `DEPLOYMENT.md` created; live production deployment and smoke tests have **not** yet been verified).

---

## Documentation Hub

| Document | Role |
| :--- | :--- |
| **[`MASTER_BLUEPRINT.md`](./MASTER_BLUEPRINT.md)** | Authoritative single source of truth: vision, architecture rules, verified constants, 11 core phases, 263 feature IDs, and canonical Phase 12–20 roadmap |
| **[`TASKS.md`](./TASKS.md)** | Live execution checklist synced to `MASTER_BLUEPRINT.md` |
| **[`DEPLOYMENT.md`](./DEPLOYMENT.md)** | Operational guide for Vercel deployment, environment variables, migrations, and post-deploy verification |
| **[`ADVANCED_FEATURE_ROADMAP.md`](./ADVANCED_FEATURE_ROADMAP.md)** | Detailed specifications for the 18 planned Advanced Features (`ADV-01`–`ADV-18`) |

---

## Current Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui, Lucide icons
- **Authentication:** Clerk (`@clerk/nextjs`) with Edge middleware protection and lazy PostgreSQL user sync
- **Database & Vector Store:** Neon PostgreSQL + Prisma 6 ORM + `pgvector` (1536-dim column, HNSW cosine similarity index)
- **Private Object Storage:** Neon S3-compatible Object Storage (`@aws-sdk/client-s3` & presigner; **1-hour / 3600s** presigned URLs)
- **PDF Processing:** `unpdf` (page-aware pure JS text extraction) + deterministic chunking (`1,000` chars / `200` overlap)
- **AI & Embeddings:** Google Gemini via `@google/genai`
  - **Chat (default):** `gemini-3.5-flash` (fallback: `gemini-3.5-flash-lite` → `gemini-flash-lite-latest`)
  - **Embeddings:** `gemini-embedding-001` (1536-dim MRL, L2-normalized, batch max `20`)
- **Streaming:** Native Server-Sent Events (SSE) on `POST /api/chat`
- **Billing & Quotas:** Stripe (`stripe` SDK) Checkout, Billing Portal, HMAC-signed webhooks with idempotent `StripeEvent` deduplication, and atomic `SELECT ... FOR UPDATE` quota enforcement
- **Security Controls:** CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `%PDF-` magic-byte checks, tenant-scoped SQL/vector queries, prompt-injection separation, secret/error redaction, and in-memory sliding-window rate limiting
- **Hosting Config:** Vercel (`vercel.json` present; live production deployment pending)

---

## Architecture Summary

```text
Browser (Next.js 15 App Router + React 19 + Tailwind + shadcn/ui)
        │
        ├── Clerk Auth Middleware (src/middleware.ts)
        ├── Protected Pages (/dashboard, /documents, /chat, /settings)
        └── API Routes (src/app/api/* — 15 handlers)
                ├── Neon PostgreSQL + Prisma 6 + pgvector (HNSW cosine index)
                ├── Private Neon S3-Compatible Storage (users/{userId}/...)
                ├── Google Gemini API (embeddings + SSE streaming RAG chat)
                └── Stripe API (Checkout, Billing Portal, signed webhooks)
```

- **Prisma Models (10):** `User`, `Document`, `DocumentPage`, `DocumentChunk`, `Conversation`, `Message`, `ConversationDocument`, `UsageRecord`, `Subscription`, `StripeEvent`.
- **Upload & Plan Defaults:** `10 MB` max per file on Free tier (`10` files / `50 MB` per batch); Free (`20` docs, `50 MB` storage, `100` questions/mo), Pro (`100` docs, `1 GB` storage, `1,000` questions/mo, `100 MB` file), Enterprise (`10,000` docs, `100 GB` storage, `100,000` questions/mo, `500 MB` file).
- **Rate Limits (in-memory, per minute):** Chat `20`, Upload `15`, Process `10`, Search `30`, Billing `10`.

---

## Implemented Routes

### UI Pages
| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Marketing landing page with interactive citation preview |
| `/pricing` | Public | Plan comparison, monthly/annual toggle, FAQ, upgrade flow |
| `/sign-in`, `/sign-up` | Public | Clerk authentication routes |
| `/dashboard` | Protected | Metrics overview, recent documents/conversations, quota indicators |
| `/documents` | Protected | PDF upload, status filters, list/grid views, Process/Retry, chunk & search modals |
| `/chat` | Protected | Persistent threads, streaming RAG answers, clickable citations, 14 category prompt personas |
| `/settings` | Protected | Profile, preferences, appearance, notifications, security, subscription |

### API Routes (15 Handlers)
| Endpoint | Method(s) | Purpose |
| :--- | :--- | :--- |
| `/api/chat` | `POST` | Streaming (SSE) & sync grounded RAG chat with atomic quota reservation |
| `/api/conversations` | `GET`, `POST` | List and create conversations |
| `/api/conversations/[conversationId]` | `GET`, `PATCH`, `DELETE` | Read history, rename/switch document, or delete thread |
| `/api/documents` | `GET`, `POST` | List documents; validate and upload PDF(s) to private S3 |
| `/api/documents/[id]` | `GET`, `DELETE` | Get metadata or cascade-delete document (S3 + DB + vectors) |
| `/api/documents/[id]/chunks` | `GET` | Retrieve chunks and page provenance |
| `/api/documents/[id]/download` | `GET` | Generate 1-hour (`3600s`) presigned download URL |
| `/api/documents/[id]/pages` | `GET` | Retrieve raw 1-indexed page text |
| `/api/documents/[id]/process` | `POST` | Extract text (`unpdf`), chunk, and generate embeddings |
| `/api/documents/search` | `POST` | Tenant-isolated `pgvector` semantic similarity search |
| `/api/search` | `POST` | Alias re-exporting `/api/documents/search` |
| `/api/stripe/checkout` | `POST` | Create Stripe Checkout session |
| `/api/stripe/portal` | `POST` | Create Stripe Customer Billing Portal session |
| `/api/stripe/webhook` | `POST` | Verify Stripe signature and sync subscriptions idempotently |
| `/api/usage` | `GET` | Return current tier usage summary and limits |

---

## Implementation Status & Known Limitations

### What Is Implemented & Verified (Phases 1–10)
- Auth, protected routes, tenant isolation, and ownership enforcement
- Private S3 PDF upload/download, `%PDF-` validation, cleanup on failure
- Page-aware text extraction (`unpdf`), deterministic chunking, `pgvector` HNSW search
- Streaming Gemini RAG chat with multi-turn context (last 6 turns) and page citations
- Persistent conversation CRUD, auto-titling, interrupted stream capture, cascade deletion
- Atomic usage quotas, Stripe Checkout/Portal/Webhooks (test/code verified)
- Security headers, secret/error redaction, and automated verification scripts (`verify-phase8.ts`, `verify-phase9-quotas.ts`, `verify-phase9-billing.ts`, `verify-phase10-security.ts`)

### Incomplete Features & Deployment Limitations
- **Phase 11 (Production Launch) Not Yet Verified:** Live Vercel deployment, production credentials, custom domain, live Stripe webhooks, and end-to-end production smoke tests are still pending.
- **No OCR:** Scanned or image-only PDFs emit quality warnings; text is not extracted (`DOC-14`).
- **14 Categories Are UI Prompt Wrappers:** Selecting a category in `/chat` updates UI styling, disclaimers, and 4 suggested prompt chips; all queries route to generic `POST /api/chat` with no category-specific backend endpoints or Zod schemas.
- **Single-Document Chat UI:** The database schema supports `ConversationDocument`, but the chat workspace currently scopes each thread to one active document.
- **In-Memory Rate Limiter:** `src/lib/rate-limiter.ts` stores counters in process memory; distributed Redis/Upstash is required for multi-instance serverless deployments (`SEC-05`).
- **Pending Future Work:** Phases 12–20 (Results Hub, Summarizer/Zod Extractor, Education tools, Multi-Doc Diff, OCR/Tables, DOCX/CSV/JSON Export, Workflow Builder, Multilingual Parity, Enterprise Audit Ledger) and the 18 Advanced Features (`ADV-01`–`ADV-18`) are **planned**, not implemented.
- **Mock Embeddings Fallback:** When `GEMINI_API_KEY` is omitted or `MOCK_EMBEDDINGS="true"`, deterministic mock vectors are used for local/offline development only.

---

## Local Setup

### Prerequisites
- Node.js 18+ (tested with Node.js 22 LTS)
- npm 9+
- PostgreSQL database with `pgvector` enabled (e.g., Neon)
- Clerk application credentials
- S3-compatible private storage bucket (e.g., Neon Object Storage, AWS S3, Cloudflare R2)

### Installation

```bash
npm install
cp .env.example .env.local
# Fill in your credentials in .env.local (never commit .env.local)
npm run db:generate
npm run db:push
npm run dev
```

Open `http://localhost:3000` in your browser.

### Environment Variables

See [`.env.example`](./.env.example) for the complete template with placeholders. Do **not** commit real keys or secrets.

- **Clerk Auth:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL`
- **Database:** `DATABASE_URL` (pooled), `DIRECT_URL` (direct)
- **Storage:** `S3_BUCKET_NAME`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` *(optional for AWS S3)*, `MAX_FILE_SIZE_MB` *(default: `10`)*
- **Processing:** `MAX_PAGE_COUNT`, `CHUNK_SIZE_CHARS`, `CHUNK_OVERLAP_CHARS`
- **Google Gemini:** `GEMINI_API_KEY`, `GEMINI_EMBEDDING_MODEL` *(default: `gemini-embedding-001`)*, `GEMINI_CHAT_MODEL` *(default: `gemini-3.5-flash`)*, `MOCK_EMBEDDINGS` *(optional dev flag)*
- **Stripe Billing:** `NEXT_PUBLIC_APP_URL`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL`

### Useful Commands

```bash
npm run typecheck      # Strict TypeScript check
npm run lint           # Next.js ESLint check
npm run build          # Production build check
npm run db:validate    # Validate Prisma schema
npm run db:generate    # Regenerate Prisma Client
npm run db:push        # Push schema to database
npm run db:migrate     # Run Prisma migrations (dev)
npm run db:studio      # Open Prisma Studio
```

For production deployment steps, consult [`DEPLOYMENT.md`](./DEPLOYMENT.md).
