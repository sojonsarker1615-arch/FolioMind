# FolioMind — Project Vision, Architecture & Implementation Plan

## Project Vision

A secure, scalable, AI-powered platform that enables users to upload PDF documents, ask questions in natural language, receive evidence-based answers with accurate page citations, and manage their documents and conversations through a subscription-based SaaS application.

The application must preserve document privacy, enforce user-level access control, handle failures safely, and provide a reliable experience from PDF upload to AI-generated answers.

> [!NOTE]
> **Authoritative Master Blueprint:** [MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md) is the single source of truth consolidating this document, `FEATURE_BLUEPRINT.md`, `ADVANCED_FEATURE_ROADMAP.md`, and verified codebase constants (**245** category feature IDs + **18** Advanced Features = **263** total).  
> **Long-Term Feature Roadmap & Expansion:** See [FEATURE_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/FEATURE_BLUEPRINT.md) and [ADVANCED_FEATURE_ROADMAP.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/ADVANCED_FEATURE_ROADMAP.md).

## Architecture Decisions

This section reflects the architecture currently implemented in FolioMind. Existing working integrations must be preserved unless a deliberate architecture change is approved.

### Current Technology Stack

- **User Interface:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui.
- **Authentication:** Clerk, including server-side authentication and authorization.
- **Relational Database:** Neon PostgreSQL.
- **ORM:** Prisma.
- **PDF Storage:** Private Neon S3-compatible Object Storage using AWS SDK v3.
- **PDF Extraction:** `unpdf`, with page-aware text extraction.
- **Chunking:** Deterministic chunking with configurable size and overlap.
- **Embeddings:** Google Gemini Embedding API using `gemini-embedding-001`.
- **Vector Database:** PostgreSQL with `pgvector`.
- **Vector Index:** Existing HNSW cosine similarity index.
- **AI Chat:** Google Gemini using the configured `@google/genai` SDK.
- **RAG Pipeline:** Server-side retrieval, evidence-grounded prompting, Gemini answer generation, and page citations.
- **Streaming:** Vercel AI SDK or another compatible streaming implementation supported by the existing Gemini integration.
- **Payments:** Stripe (code & tests verified; live production launch pending Phase 11).
- **Hosting:** Vercel (`vercel.json` configured; live deployment pending Phase 11).
- **Background Processing:** Use the existing processing architecture; introduce a background-job service only if required by actual workload and deployment constraints.

### Architecture Rules

1. Preserve the existing Gemini integration. Do not introduce OpenAI API dependencies or costs without explicit approval.
2. Preserve PostgreSQL and `pgvector`. Do not introduce Pinecone or migrate vector storage without explicit approval.
3. Keep the existing 1536-dimensional embedding configuration compatible with the database schema and index.
4. Reuse existing authentication, database models, file storage, PDF processing, and semantic retrieval services.
5. Inspect the actual codebase before modifying any feature.
6. Treat `PROJECT_PLAN.md`, `TASKS.md`, and the latest progress audit as references, while verifying the actual implementation.
7. Never claim that a feature, test, migration, or deployment succeeded unless it was actually verified.
8. Never expose API keys, credentials, private storage URLs, or sensitive server errors.
9. Work on one phase at a time. Stop after that phase and provide a report before proceeding.
10. If a major architectural change is necessary, explain the reason, costs, risks, and alternatives before requesting approval.

---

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

**Status:** Completed and verified (real-time SSE streaming and multi-turn conversation history active in `src/lib/rag.ts` and `src/app/api/chat/route.ts`).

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

**Status:** Completed and verified in code & test suites (`verify-phase9-quotas.ts`: 28/28, `verify-phase9-billing.ts`: 20/20); live Stripe production credentials & webhook verification pending Phase 11 launch.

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

**Status:** Completed and verified in code & test suites (`verify-phase10-security.ts`: 45/45; CSP/HSTS headers, in-memory rate limiting, secret/error redaction active). *Remaining hardening for multi-instance production:* distributed Redis/Upstash rate limiting (`SEC-05`) and automated CI/Dependabot CVE scanning (`SEC-22`).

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

**Status:** Partially prepared / live deployment not yet verified (`vercel.json` and `DEPLOYMENT.md` created; live Vercel deployment, production credentials, custom domain, live Stripe webhooks, and end-to-end production smoke tests remain pending user action).

---

# Implementation Workflow for Antigravity

For every phase:

1. Read `PROJECT_PLAN.md`, `TASKS.md`, the latest audit report, and the relevant source files.
2. Verify which requirements are already implemented and which remain incomplete.
3. Prepare a concise implementation checklist.
4. Implement only the current phase.
5. Preserve existing working integrations and completed phases.
6. Use the configured Gemini, Neon PostgreSQL, and `pgvector` architecture unless an approved change is required.
7. Do not introduce paid services or major architecture changes without explaining them and obtaining approval.
8. Run relevant tests, TypeScript checks, linting, and production build as available.
9. Fix regressions caused by the changes.
10. Update `TASKS.md` based on actual implementation and test results.
11. Report changed files, verified functionality, test outcomes, remaining limitations, and required manual configuration.
12. Stop after the current phase. Do not automatically begin the next phase.

## Final Project Completion Criteria

FolioMind is considered ready for production only after:

- All 11 phases have been implemented and verified.
- Authentication and tenant isolation are enforced.
- PDF processing, embeddings, and retrieval work reliably.
- AI responses stream correctly and include accurate citations.
- Conversations persist across browser refreshes.
- Usage quotas and payment entitlements are enforced server-side.
- Security, automated testing, and production configuration are reviewed.
- The production deployment and complete end-to-end workflow are verified.

A successful local build alone does not establish production readiness.

---

# Architecture Change Log

This section records deliberate differences between the original proposed architecture and the implemented architecture.

| Component | Original proposal | Current architecture |
|---|---|---|
| AI provider | OpenAI | Google Gemini (`gemini-3.5-flash` default; fallback `gemini-3.5-flash-lite` → `gemini-flash-lite-latest`) |
| Embeddings | OpenAI embeddings | `gemini-embedding-001` (1536-dim MRL) |
| Vector database | Pinecone | Neon PostgreSQL + `pgvector` |
| Vector index | Pinecone index | PostgreSQL HNSW cosine index |
| PDF storage | UploadThing or AWS S3 | Neon S3-compatible Object Storage (`3600s` / 1-hour presigned URLs, `10 MB` free-tier per file) |
| PDF extraction | PDF parser or LangChain | `unpdf` |
| ORM | Prisma | Prisma |
| Authentication | Clerk | Clerk |
| Hosting | Vercel | Vercel (`vercel.json` configured; live deployment pending) |
| Payments | Stripe | Stripe (code & tests verified; live production launch pending) |

These are intentional implementation differences, not instructions to migrate back to the original proposal.

Future work must follow the current architecture unless a change is explicitly approved, justified, and documented.

---

## Future Product Expansion & Automation Roadmap

The foundational 11 phases in this document establish the core FolioMind platform, from UI/UX and Clerk authentication through PDF processing, pgvector semantic RAG, conversation persistence, Stripe subscriptions, and Vercel production deployment.

### 1. The 14 Multi-Category Domain Blueprint
For the comprehensive **245-feature** inventory across 14 professional domains (Categories A through N: Student, Teacher, Office, Business, Research, Legal, Developer, Freelancer, HR, Healthcare, Finance, Universal Document Intelligence, AI Automation Workspace, and Security Governance), see:
👉 [FEATURE_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/FEATURE_BLUEPRINT.md) *(consolidated into [MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md))*

### 2. The 18 Advanced Features Roadmap (`ADV-01` to `ADV-18`)
For the architectural specification, data models, engine requirements, and 5-stage staged implementation roadmap for the 18 enterprise-grade advanced features:
- **Original 8 Advanced Features:** AI Agent & Multi-Step Automation (`ADV-01`), Cross-Document Knowledge Graph (`ADV-02`), Evidence Verification Engine (`ADV-03`), Multimodal PDF Intelligence (`ADV-04`), Document Version Intelligence (`ADV-05`), Automation Marketplace (`ADV-06`), Team Workspace & Collaboration (`ADV-07`), and AI Cost, Quality & Security Control Center (`ADV-08`).
- **10 Additional Advanced Features:** Voice AI & Audio Assistant (`ADV-09`), Advanced Multilingual Intelligence (`ADV-10`), AI Document & Report Generator (`ADV-11`), Scheduled & Event-Triggered Automation (`ADV-12`), Web Research Integration (`ADV-13`), Personal Knowledge Memory (`ADV-14`), Visual Workflow Builder (`ADV-15`), Intelligent Form & Data Entry Automation (`ADV-16`), Anomaly & Inconsistency Detection (`ADV-17`), and External App & API Integration Hub (`ADV-18`).

See the dedicated architectural blueprint:
👉 [ADVANCED_FEATURE_ROADMAP.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/ADVANCED_FEATURE_ROADMAP.md)
