# FolioMind — Implementation Roadmap

This document outlines the phased engineering milestones for **FolioMind**.

---

## Part 1: Foundation & Infrastructure (Phases 1-4)

### Phase 1 — Project Foundation & UI/UX (Completed)
- Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui.
- 6 core routes: Landing page (`/`), Dashboard (`/dashboard`), Documents (`/documents`), Chat (`/chat`), Pricing (`/pricing`), and Settings (`/settings`).
- Accessible modal dialogs (`CitationModal`, `UploadDialog`), toast notification system, and responsive sidebar navigation.
- Realistic local mock data and simulated RAG response generation.

### Phase 2 — Authentication & Access Control
- Integrate Clerk authentication with Google and GitHub OAuth.
- Protect dashboard, document library, and chat workspace routes.
- Enforce tenant isolation across server actions and API boundaries.

### Phase 3 — Database Architecture
- Configure PostgreSQL (Neon / Supabase) with Prisma ORM.
- Define models: User, Document, Conversation, Message, Subscription, UsageRecord.
- Manage relational migrations, indexes, and cascading delete behaviors.

### Phase 4 — PDF Upload & Storage
- Integrate UploadThing or AWS S3 for secure document storage.
- Implement server-side mime-type and file-size validation (25 MB max on free tier).
- Track upload states, cleanup orphaned files, and record document metadata.

---

## Part 2: Core AI Pipeline & RAG Engine (Phases 5-8)

### Phase 5 — PDF Processing Pipeline
- Server-side text extraction preserving page boundaries and metadata.
- Text chunking via RecursiveCharacterTextSplitter with tuned overlap.
- Generate vector embeddings using OpenAI embedding models.

### Phase 6 — Vector Database & Retrieval
- Initialize Pinecone vector index with cosine similarity metric.
- Metadata-filtered retrieval strictly scoped by authorized user ID and document ID.
- Semantic ranking and citation metadata attachment.

### Phase 7 — AI Chat & RAG Engine
- Prompt orchestration combining retrieved chunks with user inquiry.
- Anti-hallucination instructions ensuring missing context is clearly acknowledged.
- Streaming responses via Vercel AI SDK with page-level citation anchors.

### Phase 8 — Persistent Conversations & Document Management
- Persist messages, tokens, and citations in PostgreSQL.
- Support thread renaming, archiving, and deletion.
- Secure cascading deletion removing document records, S3 files, and Pinecone vectors.

---

## Part 3: Business Logic, Security & Launch (Phases 9-11)

### Phase 9 — Usage Limits & Subscription Management
- Stripe Checkout integration and secure webhook signature verification.
- Enforce usage limits (documents count, queries per billing cycle).
- Automated customer portal access for invoice and plan management.

### Phase 10 — Security, Testing & Quality Assurance
- Automated unit and integration testing suites.
- OWASP LLM security hardening against prompt injections.
- API rate limiting, CSP headers, and secret isolation.

### Phase 11 — Deployment & Production Launch
- Production deployment to Vercel with environment variable configuration.
- Custom domain, SSL, and SEO optimization.
- Monitoring, error tracking, and production smoke tests.
