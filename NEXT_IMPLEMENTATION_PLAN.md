# FolioMind — Next Implementation Plan & Phased Roadmap

> [!NOTE]
> **Historical Planning Snapshot (Canonical Source Moved):** The Phase 12–20 ordering defined in this document has been formally adopted and consolidated into **[MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md) Section 11** and synchronized in **[TASKS.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/TASKS.md)**. Use `MASTER_BLUEPRINT.md` as the single source of truth.

> **Document Version:** 2.1.1 *(Git status & feature count updated Dec 22, 2026)*  
> **Status:** Architecture Plan Only (No Implementation Performed)  
> **Baseline Completed:** Phases 1 through 10 Fully Implemented & Verified  
> **Immediate Production Milestone:** Phase 11 — Production Deployment & Launch  
> **Post-Launch Expansion Roadmap:** Proposed Phases 12 through 20  

---

## 1. Executive Strategy & Recommended Next Step

### The Primary Recommendation: Complete Phase 11 Before New Features

As established in the [FEATURE_AUDIT_REPORT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/FEATURE_AUDIT_REPORT.md), **the core FolioMind SaaS application (Phases 1–10) is 100% complete, fully tested, and technically sound**:
- 104 out of 104 automated tests pass across security, billing, quotas, and conversations.
- TypeScript strict check passes with 0 errors.
- The Next.js production build succeeds with 0 errors across all 15 API routes and 9 pages.
- Git repository is initialized on branch `main` and synced to `origin/main` through commit `16137bd` (`docs: add 18-feature advanced roadmap`), with secret files excluded. Current local documentation cleanup and `MASTER_BLUEPRINT.md` additions remain **uncommitted and unpushed** awaiting final approval.

**Therefore, the single most critical, highest-leverage next step is to execute Phase 11: Production Deployment & Launch.** 

Adding new features before production deployment creates unnecessary risk, delays time-to-market, and compounds testing complexity. Once FolioMind is live on Vercel with real users, future feature development should proceed in orderly, decoupled iterations.

---

## 2. Preservation of Core 11 Phases

This roadmap preserves the exact numbering, architectural decisions, and current progress of the foundational 11 phases:

| Phase | Title | Verified Status | Core Tech & Architecture |
| :---: | :--- | :---: | :--- |
| **Phase 1** | **Project Foundation & UI/UX** | **Completed & Verified** | Next.js 15 App Router, Tailwind CSS, shadcn/ui design tokens, 6 responsive pages. |
| **Phase 2** | **Authentication & Access Control** | **Completed & Verified** | Clerk Auth, route middleware guards, user synchronization. |
| **Phase 3** | **Database Architecture** | **Completed & Verified** | Neon PostgreSQL, Prisma ORM, models for Users, Docs, Pages, Chunks, Messages, Usage, Subscriptions. |
| **Phase 4** | **PDF Upload & Storage** | **Completed & Verified** | Private S3 object storage, `%PDF-` magic-byte checks, 10MB limits, 15-min presigned download URLs. |
| **Phase 5** | **PDF Processing & Text Extraction** | **Completed & Verified** | `unpdf` page-aware extraction, deterministic chunking (~1000 chars, 200 overlap), page provenance. |
| **Phase 6** | **Vector Database & Semantic Search** | **Completed & Verified** | Neon PostgreSQL `pgvector(1536)`, HNSW cosine index, `gemini-embedding-001`. |
| **Phase 7** | **AI Chat & RAG Engine** | **Completed & Verified** | Google Gemini (`@google/genai`), SSE streaming, anti-hallucination defense, verified citations. |
| **Phase 8** | **Persistent Conversations & Management**| **Completed & Verified** | Conversation CRUD, auto-titling, message history, document switching, cascade deletion. |
| **Phase 9** | **Usage Limits & Subscriptions** | **Completed & Verified** | Stripe Checkout, webhook verification, Free/Pro quota enforcement (`SELECT FOR UPDATE` locks). |
| **Phase 10** | **Security Hardening, Testing & QA** | **Completed & Verified** | CSP/HSTS headers, rate limiting, error sanitization, IDOR guards, 45 automated security tests. |
| **Phase 11** | **Deployment & Production Launch** | **READY FOR EXECUTION** | Vercel production hosting, environment secrets reference, DEPLOYMENT.md. |

---

## 3. Immediate Action Plan: Phase 11 (Production Launch)

### Step 1: GitHub Push Status *(Completed for Baseline; Cleanup Pending Approval)*
1. Baseline MVP (`0a15d19`) and `ADVANCED_FEATURE_ROADMAP.md` (`16137bd`) are already pushed to `https://github.com/sojonsarker1615-arch/FolioMind.git` (`origin/main`).
2. Local documentation synchronization (`MASTER_BLUEPRINT.md`, `TASKS.md`, `README.md`, `.env.example`, archived legacy docs, and reconciled audit snapshots) is pending explicit user approval before committing and pushing.

### Step 2: Import Project to Vercel
1. Log into [vercel.com](https://vercel.com) and click **"Add New Project"**.
2. Select the private `FolioMind` GitHub repository.
3. Keep the default Next.js build settings (`npm run build`, output `.next`).

### Step 3: Configure Production Environment Variables in Vercel
Input the production environment keys documented in [DEPLOYMENT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/DEPLOYMENT.md):
- **Clerk:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- **Database:** `DATABASE_URL` (pooled), `DIRECT_URL` (direct)
- **Storage:** `S3_BUCKET_NAME`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`
- **AI Engine:** `GEMINI_API_KEY`
- **Stripe:** `NEXT_PUBLIC_APP_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL`

### Step 4: Live Production Verification
- Verify successful sign-in via Clerk on the live Vercel URL.
- Upload a test PDF and verify S3 storage and pgvector indexing.
- Ask questions and verify Gemini SSE streaming and page citation links.
- Test Stripe Checkout test-mode transaction and verify webhook receipt.

---

## 4. Post-Launch Expansion Roadmap (Phases 12–20)

Once Phase 11 is live in production, the **205 non-implemented / UI-only category features** (`156` planned + `49` UI-only/generic RAG across the 14 categories; plus `18` Advanced Features = `263` total IDs) will be implemented in 9 subsequent phases, organized around the **6 core automation engines** identified in [AUTOMATION_INVENTORY.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/AUTOMATION_INVENTORY.md):

```mermaid
flowchart TD
    P11["Phase 11: Production Deployment (Immediate)"] --> P12["Phase 12: Automation Foundation & Results Hub"]
    P12 --> P13["Phase 13: Parameterized Summarization & Zod Extractor"]
    P13 --> P14["Phase 14: Student & Education Assessment Engine"]
    P14 --> P15["Phase 15: Multi-Document Collections & Cross-Retrieval"]
    P15 --> P16["Phase 16: Computer Vision, Table Extraction & OCR"]
    P16 --> P17["Phase 17: Multi-Format Export Hub (Word, CSV, JSON)"]
    P17 --> P18["Phase 18: Reusable Workflow Builder & Batch Queue"]
    P18 --> P19["Phase 19: Multilingual Parity (Bangla Synthesis)"]
    P19 --> P20["Phase 20: Enterprise Governance & Security Hardening"]
```

---

### Phase 12 — Automation Foundation & Results Hub
- **Objective:** Establish the database schema and UI foundation for persisting, editing, and managing generated artifacts (summaries, quizzes, SOPs) beyond ephemeral chat threads.
- **Database Models to Add:**
  - `AutomationResult`: Stores generated outputs with `featureId`, `content` (Markdown/HTML), `structuredData` (JSON), and source `documentId`.
  - `ResultVersion`: Historical edit snapshots supporting rollback.
  - `PromptTemplate`: User-saved custom prompts with `{{variables}}`.
- **Services Implemented:**
  - `S-14: Result Persistence & Versioning Service`
  - `S-10: Prompt & Feature Registry`
- **New UI Route:**
  - `/results` (Results Library) with search, filter by category, markdown editor, and re-export actions (`WRK-07`, `WRK-08`).
- **Dependencies:** Phase 3, Phase 8.

---

### Phase 13 — Parameterized Summarization & Structured Zod Extractor
- **Objective:** Deliver the two highest-volume automation capabilities, satisfying **73 feature IDs** in a single phase through reusable generic engines.
- **Engines Implemented:**
  - **Parameterized Summarizer (`S-07` / `DOC-01`):** Configurable summary microservice satisfying 36 feature IDs (`DOC-01`, `DOC-03`, `OFF-01`, `BIZ-01`, `LEG-01`, `DEV-01`, `FLC-05`, `HR-06`, `MED-01`, `FIN-04`).
  - **Structured Zod Extractor (`S-11` / `DOC-10`):** Enforces strict JSON Schema and Zod validation on Gemini completions, extracting structured records satisfying 37 feature IDs (`DOC-10`, `OFF-02`, `BIZ-04`, `LEG-02`, `DEV-04`, `HR-01`, `MED-02`, `FIN-01`).
- **Domain Guardrails Added:**
  - Medical Advisory Notice (`Category J`).
  - Legal Disclaimer (`Category F`).
  - Financial Arithmetic Checksum Validator (`Category K`).
- **Dependencies:** Phase 12.

---

### Phase 14 — Student & Education Assessment Engine
- **Objective:** Deliver interactive educational tools for Category A (`STU-01` to `STU-20`) and Category B (`TCH-01` to `TCH-14`).
- **Features Implemented:**
  - MCQ Generator (`STU-04`) and Quiz Generator (`STU-05`) with separate question and answer keys.
  - Interactive Flashcards Generator (`STU-08`) with 3D flip card UI component and Anki/CSV export.
  - Lesson Plan Generator (`TCH-01`), Rubric Builder (`TCH-09`), and Worksheet Handout Generator (`TCH-04`).
- **UI Components Added:**
  - Interactive Quiz Mode in `/chat` with score tracker.
  - Flashcard Study Deck component in `/results`.
- **Dependencies:** Phase 13.

---

### Phase 15 — Multi-Document Collections & Cross-Retrieval
- **Objective:** Expand the platform from single-document Q&A to multi-document synthesis and comparative analysis.
- **Database Models to Add:**
  - `DocumentCollection`: Virtual folder grouping multiple documents (e.g. "Biology 101", "Due Diligence").
  - `DocumentCollectionItem`: Join table linking documents to collections.
- **Services Implemented:**
  - `S-08: Multi-Document Cross-Retrieval Service`: Executes union semantic search across authorized document IDs, citing source documents (`[Doc A, Page 3]`).
- **Features Implemented:**
  - Multiple PDF Comparison (`DOC-06`), Document Difference Finder (`DOC-07`), Cross-Document Q&A (`DOC-12`).
  - Candidate-to-Job Fit Gap Analysis (`HR-03`).
  - Contract Version Comparison (`LEG-03`).
- **Dependencies:** Phase 12, Phase 6.

---

### Phase 16 — Computer Vision, Table Extraction & Production OCR
- **Objective:** Remove the digital-only text layer limitation, allowing users to upload scanned, photographed, and tabular PDFs.
- **Services Implemented:**
  - `S-03: Optical Character Recognition Engine`: Renders scanned pages to canvas and runs Tesseract.js / Google Cloud Vision to extract text layers (`DOC-14`).
  - `DOC-09: Complex Table Extractor`: Detects multi-row, multi-column tables and exports clean CSV/Excel spreadsheets without column drift.
- **UI Features Added:**
  - Split-Pane PDF Reference Viewer (`DOC-24`): Two-panel workspace rendering source PDF on left and AI answer on right, jumping to source page when citations are clicked.
- **Dependencies:** Phase 5, Phase 13.

---

### Phase 17 — Multi-Format Export Hub
- **Objective:** Enable single-click downloading of generated outputs into native office and productivity formats.
- **Engine Implemented:**
  - `S-15: Multi-Format Export Engine`
- **Features Delivered:**
  - Microsoft Word (`.docx`) Export (`WRK-10`): Styled documents with H1/H2 styles, tables, callout blocks, and citation footnotes using `docx` npm library.
  - CommonMark Markdown (`.md`) Export (`WRK-11`).
  - CSV Spreadsheet Export for tabular data (`WRK-12`).
  - GDPR/CCPA Complete Account Archive Export (`SEC-10`).
- **Dependencies:** Phase 12.

---

### Phase 18 — Reusable Workflow Builder & Background Batch Queue
- **Objective:** Enable users to chain multiple automations into macros and process batches of files asynchronously without HTTP timeouts.
- **Database Models to Add:**
  - `WorkflowRecipe`: Step definitions for chained operations.
  - `WorkflowRun`: Execution log tracking step statuses and durations.
- **Services Implemented:**
  - `S-09: Workflow Execution Engine`
  - `S-12: Background Task Worker`: Decoupled queue worker handling batch uploads and long-running jobs.
  - `S-13: Task Progress & Retry Handler`: Real-time SSE percentage bar and one-click retry of failed steps.
- **Features Delivered:**
  - `WRK-03` (Reusable Workflows), `WRK-14` (Batch Processing), `WRK-16` (Retry Failed Tasks), `WRK-20` (Custom Step Builder).
- **Dependencies:** Phase 12, Phase 15.

---

### Phase 19 — Multilingual Parity & Bengali (Bangla) Synthesis
- **Objective:** Complete native bilingual fluency for English and Bengali (Bangla) across prompts, pedagogical explanations, and UI interfaces.
- **Features Delivered:**
  - Simple Bangla & English Explanations (`STU-03`): Dual-language breakdown with preserved English technical terms in parentheses.
  - Multilingual Translation (`DOC-15`): Full document and excerpt translation into 20+ languages.
  - Cross-Lingual Input & Output (`WRK-18`): Querying English documents using Bengali prompts and receiving fluent Bengali answers with citations.
- **Dependencies:** Phase 7, Phase 13.

---

### Phase 20 — Enterprise Governance, Security Hardening & Audit Ledger
- **Objective:** Provide enterprise-grade compliance, security event auditing, and automated data governance.
- **Database Models to Add:**
  - `AuditLog`: Immutable security event ledger tracking logins, permission changes, exports, and deletions.
- **Features Delivered:**
  - `SEC-12` (Security Audit Logs) and `SEC-23` (Security Event Monitoring).
  - `SEC-24` (Automated Data Retention & Auto-Purge Policy).
  - Distributed Redis/Upstash rate limiting for multi-region serverless clusters (`SEC-05`).
- **Dependencies:** Phase 10, Phase 18.

---

## 5. Architectural Guardrails & Implementation Rules

When future implementation begins (after user approval):
1. **Never Break Phase 1–11 MVP Baseline:** The existing routes, Clerk auth, Neon database, S3 storage, and Gemini RAG must remain fully functional.
2. **Non-Destructive Database Expansions:** All future Prisma migrations must be additive (creating new tables or nullable foreign keys). Never delete or rename existing columns in `documents`, `conversations`, `messages`, or `subscriptions`.
3. **Strict Tenant Isolation on Every New Model:** Every new model (`AutomationResult`, `DocumentCollection`, `WorkflowRecipe`, `PromptTemplate`) must contain a mandatory `userId` foreign key indexed and enforced in every query.
4. **Grounded Citations are Non-Negotiable:** Any new analytical or summary tool must output traceable page citations (`[Page X]`). Zero hallucinated claims are permitted.
5. **No Implementation Without Explicit User Approval:** This document is an architectural blueprint. Execution of any phase requires explicit authorization.
