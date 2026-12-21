# FolioMind — Comprehensive Product Blueprint & AI Automation Roadmap

> **Document Version:** 2.1.0 *(synced to verified codebase constants Dec 22, 2026)*  
> **Authoritative Master Blueprint:** [MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md) *(single source of truth consolidating this blueprint, `PROJECT_PLAN.md`, and `ADVANCED_FEATURE_ROADMAP.md`)*  
> **Status:** Planning & Specification Only (No Implementation)  
> **Target Platform:** FolioMind SaaS Document Automation Platform  
> **Architecture Alignment:** Next.js App Router, TypeScript, PostgreSQL (Neon) + pgvector, Prisma ORM, Clerk Auth, Neon S3 Storage, Google Gemini GenAI SDK (`@google/genai`).  
> **Master Reference:** Companion specification to [PROJECT_PLAN.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/PROJECT_PLAN.md) and [TASKS.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/TASKS.md).

---

## Table of Contents

1. [Executive Summary & Long-Term Product Vision](#1-executive-summary--long-term-product-vision)
2. [Preservation of Core 11 Phases & Baseline Architecture](#2-preservation-of-core-11-phases--baseline-architecture)
3. [Universal Product Principles & User Experience Design](#3-universal-product-principles--user-experience-design)
4. [Shared Platform Services Architecture](#4-shared-platform-services-architecture)
5. [Complete Product Feature Inventory & Specifications](#5-complete-product-feature-inventory--specifications)
   - [Category A: Student & Exam Assistant (STU-01 to STU-20)](#category-a-student--exam-assistant)
   - [Category B: Teacher & Education Assistant (TCH-01 to TCH-14)](#category-b-teacher--education-assistant)
   - [Category C: Office & Employee Productivity (OFF-01 to OFF-15)](#category-c-office--employee-productivity)
   - [Category D: Business & Entrepreneur Assistant (BIZ-01 to BIZ-15)](#category-d-business--entrepreneur-assistant)
   - [Category E: Research & Academic Assistant (RES-01 to RES-15)](#category-e-research--academic-assistant)
   - [Category F: Legal & Contract Assistant (LEG-01 to LEG-14)](#category-f-legal--contract-assistant)
   - [Category G: Developer & IT Assistant (DEV-01 to DEV-15)](#category-g-developer--it-assistant)
   - [Category H: Freelancer & Content Creator (FLC-01 to FLC-15)](#category-h-freelancer--content-creator)
   - [Category I: Job Seeker & HR Assistant (HR-01 to HR-14)](#category-i-job-seeker--hr-assistant)
   - [Category J: Healthcare Document Assistant (MED-01 to MED-12)](#category-j-healthcare-document-assistant)
   - [Category K: Finance & Personal Administration (FIN-01 to FIN-14)](#category-k-finance--personal-administration)
   - [Category L: Universal PDF & Document Intelligence (DOC-01 to DOC-24)](#category-l-universal-pdf--document-intelligence)
   - [Category M: Universal AI Automation Workspace (WRK-01 to WRK-30)](#category-m-universal-ai-automation-workspace)
   - [Category N: Security, Privacy & Account Management (SEC-01 to SEC-28)](#category-n-security-privacy--account-management)
6. [Data Model & API Evolution Plan](#6-data-model--api-evolution-plan)
7. [AI Model Strategy, Quota Economics & Cost Management](#7-ai-model-strategy-quota-economics--cost-management)
8. [Security, Compliance & Human-in-the-Loop Governance](#8-security-compliance--human-in-the-loop-governance)
9. [Proposed Phased Implementation Roadmap (Phases 12–20)](#9-proposed-phased-implementation-roadmap-phases-1220)
10. [Audit of Existing Tests, Regressions & Current Health](#10-audit-of-existing-tests-regressions--current-health)

---

## 1. Executive Summary & Long-Term Product Vision

FolioMind is evolving from a single-turn PDF question-answering assistant into an end-to-end, general-purpose **AI Document Automation & Intelligence Platform**. The long-term vision is to democratize sophisticated document extraction, synthesis, and workflow automation across professions without compartmentalizing users into restrictive silos.

Whether the user is a high school student studying biology, an attorney comparing lease agreements, a software engineer dissecting architecture RFCs, a clinician summarizing patient discharge papers, or a founder drafting pitch materials from financial reports, FolioMind provides a unified, secure workspace.

### Core Value Proposition

1. **Grounded Truth & Absolute Traceability:** Every factual assertion generated from an uploaded document retains verified, clickable page-level citations.
2. **Unified Omnichannel Workspace:** A single user identity accesses all professional capabilities without requiring separate subscription tiers or distinct role selections.
3. **From Passive Q&A to Active Workflow Automation:** Moving beyond chat into automated synthesis: generating quizzes, flashcards, contract risk matrices, SOP drafts, code documentation, and exportable reports in DOCX/Markdown/JSON.
4. **Multilingual Inclusivity:** Native support for English, Bengali (Bangla), and other regional languages across prompts, summaries, and pedagogical explanations.
5. **Zero Data Leakage & Strict Tenant Isolation:** Cryptographically signed private storage, parameterized pgvector queries, Clerk-guarded API boundaries, and strict ownership validation prevent cross-tenant exposure.

---

## 2. Preservation of Core 11 Phases & Baseline Architecture

The existing foundation of FolioMind comprises 11 sequentially planned phases detailed in [PROJECT_PLAN.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/PROJECT_PLAN.md). This expansion blueprint strictly respects and preserves the numbering, architectural decisions, and current completion status of those original 11 phases.

| Phase | Title | Current Status | Baseline Tech / Deliverable |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Project Foundation & Complete UI/UX | **Completed & Verified** | Next.js 15 App Router, Tailwind CSS, shadcn/ui design system, 6 responsive pages. |
| **Phase 2** | Authentication, OAuth & Access Control | **Completed & Verified** | Clerk Auth, route middleware guards, User entity synchronization. |
| **Phase 3** | Database Architecture | **Completed & Verified** | Neon PostgreSQL, Prisma ORM, models for Users, Docs, Pages, Chunks, Conversations, Messages, Usage. |
| **Phase 4** | PDF Upload & File Storage | **Completed & Verified** | Neon S3-compatible private storage, magic-byte validation, 10MB/50MB limits, signed download URLs. |
| **Phase 5** | PDF Processing & Text Extraction | **Completed & Verified** | `unpdf` page-aware extraction, deterministic chunking (1000 char / 200 overlap), provenance tracking. |
| **Phase 6** | Vector Database & Semantic Retrieval | **Completed & Verified** | Neon PostgreSQL `pgvector`, HNSW cosine index, 1536-dim embeddings (`gemini-embedding-001`). |
| **Phase 7** | AI Chat & RAG Engine | **Completed & Verified** | Google Gemini (`@google/genai`), SSE token streaming, grounded citations, multi-turn context. |
| **Phase 8** | Persistent Conversations & Document Mgmt | **Completed & Verified** | Multi-conversation CRUD, message persistence, citation metadata, document switching, cascade deletion. |
| **Phase 9** | Usage Limits & Subscriptions | **Completed & Verified (Code/Tests)** | Stripe Checkout/Portal/Webhooks, `StripeEvent` deduplication, atomic quota enforcement; live prod launch pending Ph 11. |
| **Phase 10** | Security, Testing & QA | **Completed & Verified (Code/Tests)** | CSP/HSTS headers, in-memory rate limiting (Redis pending for multi-instance), secret/error redaction, 45/45 security tests. |
| **Phase 11** | Deployment & Production Launch | **Partially Prepared / Live Deploy Not Verified** | `vercel.json` and `DEPLOYMENT.md` ready; live Vercel deploy, prod secrets, custom domain, and smoke tests pending. |

> [!IMPORTANT]
> The features outlined in this blueprint constitute **proposed future expansions** (Phases 12 through 20) designed to build atop Phase 11. None of the specifications in this document supersede, alter, or replace the established architecture of Phases 1–11.

---

## 3. Universal Product Principles & User Experience Design

To prevent fragmentation and user cognitive overload, FolioMind adheres to ten universal product requirements:

1. **Unified Account & Shared Workspace:** Every registered user accesses the full suite of document tools. Registration requires no profession, role, or company size declaration.
2. **Context-Aware Dynamic Tool Suggestions:** Upon document upload and extraction, FolioMind analyzes the document’s structural metadata and suggests the top 4 most relevant tools (e.g., uploading a textbook chapter suggests *Study Notes*, *MCQ Generator*, and *Flashcards*; uploading an employment agreement suggests *Contract Summary* and *Risk Flagging*).
3. **Cross-Professional Tool Freedom:** Users can execute any tool on any document. A researcher can generate flashcards from a journal paper; a developer can generate an executive summary from an API manual.
4. **Single-Document and Multi-Document Workspaces:** Tools operate either against an isolated document or across user-curated *Document Collections* (e.g., comparing 3 candidate resumes against a single job description).
5. **Grounded Attribution & Anti-Hallucination:** All document-dependent analytical tools must surface page citations (`[Page X]`). When source evidence is lacking, the AI explicitly states that the document does not contain the answer.
6. **Bilingual & Multilingual Fluency:** Seamless handling of dual-language inputs and outputs, with specialized support for Bengali (Bangla) translation, phonetic queries, and English-to-Bangla pedagogical explanations.
7. **Persistent Automation Results & Versioning:** Every generated artifact (quizzes, contract summaries, SOPs, outlines) is stored as a persistent, versioned result linked to the user's account and source documents.
8. **Multi-Format Export Hub:** Single-click export of generated results into formatted Markdown (`.md`), Microsoft Word (`.docx`), PDF, and structured JSON.
9. **Transparent Error Messaging & Actionable Recovery:** Every pipeline failure (e.g., scanned PDF lacking text layer, rate limit exceeded, transient AI error) presents a human-readable explanation and an instant retry mechanism.
10. **Clear Delineation of AI Autonomy:** Outputs in critical domains (Medical, Legal, Financial, HR/Hiring) are accompanied by prominent advisory notices mandating human review.

---

## 4. Shared Platform Services Architecture

To avoid duplicating boilerplate, code pipelines, and database models across **263 catalogued features (245 category + 18 advanced)**, FolioMind utilizes **20 Shared Platform Services**. Every feature specification in Section 5 references one or more of these core services:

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

---

## 5. Complete Product Feature Inventory & Specifications

Every feature across all 14 categories is enumerated below with its permanent Feature ID, specifications, dependencies, priority, complexity, and status.

### Status & Priority Coding Standard
- **Status:** `Existing` (fully implemented & verified in Phases 1–8), `Partially Implemented` (underlying data/UI exists), `Planned` (specified for future phase), `Blocked` (requires prior phase completion or external credentials).
- **Priority:** `P0` (essential MVP requirement), `P1` (high-value core feature), `P2` (useful expansion), `P3` (advanced/specialized capability).
- **Complexity:** `Low` (1–2 days, UI/prompt refinement), `Medium` (3–5 days, API/data model expansion), `High` (1–2 weeks, background worker/OCR/multi-doc integration).

---

### Category A: Student & Exam Assistant

Targeted at school, college, and university students preparing for exams, reviewing coursework, and mastering complex subjects.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **STU-01** | AI Study Notes Generator | Extracts core themes, concepts, and definitions from textbooks or lecture slides. Input: 1 PDF. | Comprehensive structured study notes with bullet points, bold key terms, and page citations. | `gemini-3.5-flash`, S-02, S-04, S-07, S-14, S-15. | Verifies notes include all major headings; all citations map to actual textbook pages. | **P0** \| Planned (Med) |
| **STU-02** | Chapter-wise Summary | Condenses dense academic chapters into digestible overviews. Input: PDF + Chapter page range. | Chapter summaries with key takeaways, formulas, and critical review points. | `gemini-3.5-flash`, S-02, S-07, S-14. | Page range boundary enforcement; summary length proportional to input density. | **P0** \| Planned (Low) |
| **STU-03** | Simple Bangla & English Explanation | Explains difficult concepts in colloquial Bangla, clear English, or bilingual Banglish. Input: Document text/query. | Dual-language breakdown using everyday analogies and glossary of academic terms. | `gemini-3.5-flash`, S-07, S-10. | Verify accurate Bengali vocabulary; technical terms preserved in parentheses. | **P1** \| Planned (Low) |
| **STU-04** | MCQ Generator | Generates multiple-choice questions for self-testing. Input: Selected pages or entire doc. | 10–25 MCQs with 4 options, marked correct answer, and explanation with page reference. | `gemini-3.5-flash`, S-07, S-11 (Zod JSON), S-14. | Output strictly validates against Zod MCQ schema; exactly one correct answer per question. | **P0** \| Planned (Med) |
| **STU-05** | Quiz Generator with Answer Key | Builds timed test simulation with separate question paper and answer key. Input: Document + difficulty. | Formatted Quiz PDF/MD + hidden or separate Answer Key with scoring rationale. | `gemini-3.5-flash`, S-11, S-14, S-15. | Exportable DOCX/PDF; answer key explains why distractors are incorrect. | **P1** \| Planned (Med) |
| **STU-06** | Short Question Generator | Creates 2–3 sentence concept questions (Knowledge & Comprehension). Input: Document text. | 10 short questions with concise 50-word model answers and page citations. | `gemini-3.5-flash`, S-07, S-11. | High factual accuracy; questions focus on 'What', 'Why', and 'Define'. | **P1** \| Planned (Low) |
| **STU-07** | Long Question Generator | Creates analytical, essay-type questions for deep learning. Input: Syllabus or chapter. | 5 analytical essay prompts with grading guidelines and expected structural points. | `gemini-3.5-flash`, S-07, S-14. | Prompts require synthesis across multiple document sections. | **P1** \| Planned (Low) |
| **STU-08** | Flashcards Generator | Generates digital flashcards for active recall. Input: Processed document. | Interactive card deck: Front (Concept/Question), Back (Definition/Answer), Page Tag. | `gemini-3.5-flash`, S-11 (JSON), S-14. | Interactive flip UI; CSV/Anki export format support. | **P0** \| Planned (Med) |
| **STU-09** | Revision Question Generator | Rapid-fire review questions for the night before exams. Input: Document. | 20 rapid-fire questions covering highest-frequency topics. | `gemini-3.5-flash`, S-07, S-10. | Highlights must-know core facts without unnecessary minutiae. | **P1** \| Planned (Low) |
| **STU-10** | Formula & Definition Extractor | Scans technical or science PDFs for equations and terminology. Input: STEM PDF. | Indexed table of all mathematical/scientific formulas, variables, and verbatim definitions. | `gemini-3.5-flash`, S-07, S-11, S-15. | Correct LaTeX mathematical notation; page number for every formula. | **P1** \| Planned (Med) |
| **STU-11** | Topic-wise Practice Questions | Groups practice questions strictly by chapter subheadings. Input: Multi-topic PDF. | Categorized practice sets allowing students to drill weak individual sub-modules. | `gemini-3.5-flash`, S-04, S-07, S-11. | Questions correctly tagged with document section and topic metadata. | **P1** \| Planned (Low) |
| **STU-12** | Difficulty-based Questions | Categorizes assessment questions into Easy, Medium, and Hard tiers. Input: Document. | 3-tiered question bank calibrated by Bloom's Taxonomy. | `gemini-3.5-flash`, S-10, S-11. | Clear cognitive distinction between recall (Easy) and evaluation (Hard). | **P2** \| Planned (Low) |
| **STU-13** | AI Study Planner | Formulates structured study timetables based on syllabus length. Input: Syllabus PDF + exam date. | Daily study calendar with allocated page quotas, milestones, and review slots. | `gemini-3.5-flash`, S-07, S-14, S-15. | Realistic workload pacing; accounts for total page counts and difficulty. | **P2** \| Planned (Med) |
| **STU-14** | Weak Topic Finder | Evaluates student quiz performance to isolate conceptual gaps. Input: Quiz response log. | Diagnostic report highlighting unmastered chapters with direct links to review pages. | `gemini-3.5-flash`, S-14, S-18. | Actionable remediation tips with direct jump-to-page citation links. | **P2** \| Planned (Med) |
| **STU-15** | Interactive Practice Mode | Conversational tutor that quizzes the user and grades responses interactively. Input: Topic. | Multi-turn conversational assessment with real-time feedback and hints. | `gemini-3.5-flash`, S-07, Phase 8 Messages. | Socratic dialogue flow; never reveals answer without student attempt. | **P1** \| Planned (Med) |
| **STU-16** | Spaced Revision Reminders | Calculates optimal review intervals (1, 3, 7, 14 days) for mastered topics. Input: Saved cards. | In-app notification queue surfacing flashcards due for memory consolidation. | S-14, S-20, Background cron (Phase 12+). | Adheres to Ebbinghaus forgetting curve; notifications dismissable. | **P3** \| Planned (High) |
| **STU-17** | Exam Preparation Roadmap | High-level 30-day or 7-day tactical revision strategy. Input: Course outline PDF. | Phased roadmap dividing chapters into High-Yield, Secondary, and Quick Revision. | `gemini-3.5-flash`, S-07, S-14. | Prioritizes heavily weighted syllabus sections. | **P2** \| Planned (Low) |
| **STU-18** | Syllabus & Course Material Analyzer | Compares lecture slides/notes against formal syllabus. Input: 2+ PDFs. | Coverage matrix showing which syllabus requirements are met and which are missing. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Cross-document alignment; flags orphaned syllabus topics. | **P2** \| Planned (High) |
| **STU-19** | Assignment Requirement Extractor | Parses rubric and project brief PDFs for deliverables. Input: Assignment PDF. | Checklist of mandatory deliverables, formatting rules, word counts, and deadlines. | `gemini-3.5-flash`, S-07, S-11. | Zero omission of explicit submission constraints or grading criteria. | **P1** \| Planned (Low) |
| **STU-20** | Study Progress Summary | Visual dashboard tracking read pages, completed quizzes, and flashcard counts. Input: User history. | Progress percentage graphs, mastery score, and completed materials archive. | S-14, S-16, Next.js UI charts. | Accurate calculation of user activity metrics across sessions. | **P2** \| Planned (Med) |

---

### Category B: Teacher & Education Assistant

Targeted at school teachers, university professors, tutors, and instructional designers preparing curriculum materials.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TCH-01** | Lesson Plan Generator | Creates 45-min or 90-min pedagogical lesson structures. Input: Chapter or topic PDF. | Structured plan: Learning Objectives, Warm-up, Direct Instruction, Activity, Assessment. | `gemini-3.5-flash`, S-07, S-14, S-15. | Follows standard pedagogical structures; includes time allocations. | **P1** \| Planned (Med) |
| **TCH-02** | Question Paper Generator | Compiles balanced formal exam papers. Input: Textbook chapters + mark distribution. | Formatted exam paper ready for printing, adhering to target total marks and sections. | `gemini-3.5-flash`, S-07, S-11, S-15. | Exact match with specified total marks; clean typography for print. | **P1** \| Planned (Med) |
| **TCH-03** | Answer Key Generator | Produces comprehensive grading keys for generated exams. Input: Generated question paper. | Marking scheme with partial credit allocations, key points, and citation references. | `gemini-3.5-flash`, S-07, S-14. | Explicit step-by-step point distribution for partial credit. | **P1** \| Planned (Low) |
| **TCH-04** | Worksheet Generator | Creates student practice handouts with fill-in-the-blanks, matching, and short questions. | Ready-to-print student worksheet with dedicated writing space and header fields. | `gemini-3.5-flash`, S-07, S-15. | Clean printable layout with name/date blanks; includes answer overlay. | **P1** \| Planned (Med) |
| **TCH-05** | Learning Objective Extractor | Isolates explicit and implicit pedagogical outcomes from curriculum texts. Input: Syllabus. | Bloom's Taxonomy-aligned objectives (Remember, Understand, Apply, Analyze). | `gemini-3.5-flash`, S-07, S-11. | All objectives framed with measurable action verbs. | **P2** \| Planned (Low) |
| **TCH-06** | Difficulty-based Assessment Generator | Builds differentiated tests tailored for mixed-ability classrooms. Input: Unit PDF. | Tiered assessment: Foundation, Intermediate, and Advanced skill tiers. | `gemini-3.5-flash`, S-10, S-11. | Questions graduated in cognitive load; verified against textbook facts. | **P2** \| Planned (Low) |
| **TCH-07** | Class Notes Generator | Drafts teacher lecture notes and board presentation outlines. Input: Textbook PDF. | Bulleted lecture script, key diagrams to draw, board summary points, and discussion prompts. | `gemini-3.5-flash`, S-07, S-14. | Concise teacher-facing cue notes; organized sequentially. | **P1** \| Planned (Low) |
| **TCH-08** | Assignment Generator | Generates creative homework, lab tasks, or research projects. Input: Topic PDF. | Project brief with task instructions, submission guidelines, and required resources. | `gemini-3.5-flash`, S-07, S-14. | Engaging scenarios connecting textbook theory to real-world context. | **P2** \| Planned (Low) |
| **TCH-09** | Rubric Generator | Creates objective analytic grading grids. Input: Assignment brief. | Matrix table defining 4 proficiency tiers across 4–5 evaluation criteria. | `gemini-3.5-flash`, S-11, S-15. | Descriptive language in every grid cell; unambiguous scoring tiers. | **P1** \| Planned (Med) |
| **TCH-10** | Learning Material Creator | Transforms dry text into engaging supplementary study guides. Input: PDF text. | Simplified reading guides with real-life case studies and discussion questions. | `gemini-3.5-flash`, S-07, S-14. | Appropriate reading level; engaging formatting with callout boxes. | **P2** \| Planned (Low) |
| **TCH-11** | Topic-wise Question Bank | Creates an extensive repository of 50+ questions per module. Input: Textbook PDF. | Searchable question repository tagged by topic, cognitive level, and marks. | `gemini-3.5-flash`, S-07, S-11, S-14. | Stored in structured database; filterable by tags. | **P2** \| Planned (High) |
| **TCH-12** | Teaching Resource Summarizer | Summarizes educational research, guidelines, and manuals for faculty. Input: Report. | 1-page executive summary highlighting pedagogical recommendations. | `gemini-3.5-flash`, S-07, S-14. | Focuses on actionable teaching interventions rather than pure theory. | **P2** \| Planned (Low) |
| **TCH-13** | Curriculum Document Analyzer | Analyzes government or board curriculum standards. Input: Curriculum PDF. | Structural breakdown of required competencies, core themes, and pacing recommendations. | `gemini-3.5-flash`, S-07, S-14. | Comprehensive topic mapping; identifies changes from previous editions. | **P2** \| Planned (Med) |
| **TCH-14** | Assessment Coverage Checker | Audits a draft exam paper against syllabus standards. Input: Exam PDF + Syllabus PDF. | Gap report showing over-tested modules, under-tested chapters, and missed objectives. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Quantitative percentage coverage report per syllabus unit. | **P2** \| Planned (High) |

---

### Category C: Office & Employee Productivity

Targeted at corporate professionals, operations staff, administrative coordinators, and project managers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OFF-01** | Meeting Notes Summarizer | Condenses multi-page meeting transcripts or minutes. Input: Transcript PDF. | Executive summary, key debates, final agreements, and next meeting objectives. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear chronological or thematic synthesis; captures consensus decisions. | **P0** \| Planned (Low) |
| **OFF-02** | Action Items Extractor | Isolates operational deliverables from meeting records. Input: Meeting PDF. | Action item table: Task Description, Assignee, Due Date, and Priority. | `gemini-3.5-flash`, S-07, S-11 (Zod JSON). | Zero omission of explicit commitments; assignees correctly matched. | **P0** \| Planned (Med) |
| **OFF-03** | To-do List Generator | Converts policy guidelines or project briefs into prioritized checklists. Input: Document. | Interactive checklist organized into Immediate, Short-Term, and Long-Term tasks. | `gemini-3.5-flash`, S-07, S-14. | Checkable UI items; exportable to Markdown or task trackers. | **P1** \| Planned (Low) |
| **OFF-04** | Deadline & Obligation Extractor | Scans corporate documents for critical compliance and filing milestones. Input: PDF. | Chronological timeline of binding deadlines, notice windows, and penalty clauses. | `gemini-3.5-flash`, S-07, S-11. | Accurate date extraction; ISO format mapping; page citations included. | **P0** \| Planned (Med) |
| **OFF-05** | Email Draft Generator | Drafts professional internal or external email communications based on document data. | Polished email drafts with customizable tone (Formal, Assertive, Collaborative). | `gemini-3.5-flash`, S-10, S-14. | Contextually grounded; includes subject line and clear call-to-action. | **P1** \| Planned (Low) |
| **OFF-06** | Professional Report Generator | Synthesizes multi-page corporate dossiers into executive briefings. Input: Complex PDF. | Multi-section business report with Executive Summary, Findings, and Recommendations. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clean corporate formatting; page citations on all statistical claims. | **P1** \| Planned (Med) |
| **OFF-07** | Proposal Draft Generator | Extracts requirements from RFPs to generate initial bid proposals. Input: RFP PDF. | Draft proposal addressing client requirements, scope of work, and project approach. | `gemini-3.5-flash`, S-07, S-14, S-15. | Aligns directly with client RFP evaluation criteria. | **P2** \| Planned (Med) |
| **OFF-08** | Decision Summary Generator | Distills the core decisions made across complex committee records. Input: Board PDF. | Concise log of motions passed, voting outcomes, dissenting opinions, and rationale. | `gemini-3.5-flash`, S-07, S-14. | Neutral reporting; preserves exact wording of binding resolutions. | **P1** \| Planned (Low) |
| **OFF-09** | Standard Operating Procedure (SOP) Generator | Turns technical or workflow documents into numbered procedural manuals. Input: Policy PDF. | Step-by-step SOP with Purpose, Scope, Prerequisites, Procedure, and Troubleshooting. | `gemini-3.5-flash`, S-07, S-14, S-15. | Unambiguous imperative steps; includes safety/compliance warnings. | **P1** \| Planned (Med) |
| **OFF-10** | Work Progress Summary | Analyzes weekly status reports or sprint documentation. Input: Sprint PDF. | Accomplishments summary, blockers encountered, and upcoming deliverables. | `gemini-3.5-flash`, S-07, S-14. | Highlights variance between planned and actual output. | **P2** \| Planned (Low) |
| **OFF-11** | Internal Policy Q&A | Grounded chatbot answering employee inquiries on HR/corporate rules. Input: Handbook PDF. | Conversational answers with exact clause citations and HR contact referrals. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; refuses to interpret ambiguous disciplinary rules. | **Existing** (Ph 7/8) |
| **OFF-12** | Project Requirement Extractor | Pulls functional and non-functional requirements from project specifications. Input: Spec PDF. | Categorized requirement matrix with Acceptance Criteria and priority tags. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes 'Must-Have' from 'Nice-to-Have' based on text cues. | **P1** \| Planned (Low) |
| **OFF-13** | Task Dependency Extractor | Maps interdependencies between corporate project milestones. Input: Project Plan PDF. | Dependency list showing prerequisite tasks, blocking items, and critical path risks. | `gemini-3.5-flash`, S-07, S-11. | Accurately identifies sequential constraints between milestones. | **P2** \| Planned (Med) |
| **OFF-14** | Document-based Work Checklist | Generates operational quality-assurance checklists. Input: Process document. | Interactive verification checklist ensuring operational compliance before sign-off. | `gemini-3.5-flash`, S-07, S-14. | Actionable verification steps directly tied to procedural guidelines. | **P1** \| Planned (Low) |
| **OFF-15** | Workflow Summary Generator | Diagrams and explains complex organizational business logic. Input: Process PDF. | Narrative workflow explanation paired with generated Mermaid flowchart diagram. | `gemini-3.5-flash`, S-07, S-14. | Valid Mermaid.js diagram syntax; reflects exact process decision branches. | **P2** \| Planned (Med) |

---

### Category D: Business & Entrepreneur Assistant

Targeted at business owners, founders, executive directors, and corporate strategists.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BIZ-01** | Business Document Summarizer | Distills investor decks, annual reports, or operational reviews. Input: Business PDF. | Executive summary of business model, market position, risks, and financial health. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear focus on commercial viability and strategic inflection points. | **P0** \| Planned (Low) |
| **BIZ-02** | Business Plan Draft Generator | Synthesizes brainstorming notes or market reports into business plans. Input: Notes PDF. | Structured Business Plan: Value Prop, Market Size, Revenue Model, GTM Strategy. | `gemini-3.5-flash`, S-07, S-14, S-15. | Professional business plan formatting; rigorous commercial terminology. | **P1** \| Planned (Med) |
| **BIZ-03** | Market Research Document Analyzer | Extracts industry trends, consumer habits, and growth rates. Input: Market report PDF. | Synthesis of TAM/SAM/SOM, CAGR metrics, competitor landscape, and growth drivers. | `gemini-3.5-flash`, S-07, S-14. | Page citations for all market statistics and percentage figures. | **P1** \| Planned (Med) |
| **BIZ-04** | Invoice Information Extractor | Extracts structured accounting fields from supplier invoices. Input: Invoice PDF. | JSON record: Vendor Name, Invoice #, Date, Line Items, Subtotal, Tax, Total. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Mathematical validation (Sum of items + Tax == Total); 99%+ extraction accuracy. | **P0** \| Planned (Med) |
| **BIZ-05** | Receipt Information Extractor | Extracts expense data from commercial receipts. Input: Receipt PDF/Scan. | Merchant Name, Date, Currency, Payment Method, Total Amount, Category. | `gemini-3.5-flash`, S-02/S-03, S-11. | Accurate OCR parsing of crumpled or low-res receipts; expense categorization. | **P1** \| Planned (Med) |
| **BIZ-06** | Business Report Generator | Compiles performance data and updates into board-level reports. Input: Data PDF. | Formal quarterly or annual report draft with commentary on KPIs and outlook. | `gemini-3.5-flash`, S-07, S-14, S-15. | Polished corporate voice; executive-ready typography in DOCX export. | **P1** \| Planned (Med) |
| **BIZ-07** | Proposal & Quotation Draft Generator | Builds commercial price quotations and sales proposals. Input: Client spec PDF. | Formal Commercial Proposal: Deliverables, Timeline, Payment Terms, Guarantees. | `gemini-3.5-flash`, S-07, S-14, S-15. | Preserves client-specific pricing models and contract stipulations. | **P2** \| Planned (Low) |
| **BIZ-08** | Customer Feedback Analyzer | Analyzes survey results, reviews, or interview transcripts. Input: Feedback PDF. | Sentiment overview, top recurring complaints, requested features, and promoter quotes. | `gemini-3.5-flash`, S-07, S-14. | Quantifies frequency of recurring themes with representative citations. | **P1** \| Planned (Med) |
| **BIZ-09** | Business Policy Summarizer | Condenses corporate compliance policies for team distribution. Input: Policy PDF. | Plain-language summary explaining what employees can and cannot do. | `gemini-3.5-flash`, S-07, S-10. | Eliminates legal jargon; highlights mandatory compliance rules. | **P1** \| Planned (Low) |
| **BIZ-10** | Competitor Document Comparison | Cross-analyzes competitor whitepapers, filings, or pricing sheets. Input: 2+ PDFs. | Feature-by-feature comparison matrix highlighting strengths, weaknesses, and gaps. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Balanced comparative analysis; cites specific pages for each claim. | **P2** \| Planned (High) |
| **BIZ-11** | Business Task & Deadline Extractor | Identifies commercial obligations across partner agreements. Input: Contract PDF. | Action calendar tracking partner commitments, SLA dates, and payment milestones. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes between one-time deadlines and recurring obligations. | **P1** \| Planned (Low) |
| **BIZ-12** | Product Requirement Extractor | Converts market feedback and customer requests into product specs. Input: Feedback. | PRD draft: Problem Statement, User Personas, Functional Requirements, Success Metrics. | `gemini-3.5-flash`, S-07, S-14. | Standard product management format; traceable to source feedback. | **P2** \| Planned (Med) |
| **BIZ-13** | Business Process Documentation | Documents undocumented operational procedures. Input: Raw employee notes. | Standardized process manual with workflow diagrams and designated roles. | `gemini-3.5-flash`, S-07, S-14. | Clear RACI matrix (Responsible, Accountable, Consulted, Informed). | **P2** \| Planned (Med) |
| **BIZ-14** | Sales Report Summarizer | Extracts pipeline metrics, conversion rates, and revenue figures. Input: Sales PDF. | High-level sales executive summary: Quota attainment, Win/Loss analysis, Forecast. | `gemini-3.5-flash`, S-07, S-14. | Accurate financial calculations; highlights top-performing reps/regions. | **P1** \| Planned (Low) |
| **BIZ-15** | Business Knowledge Base Q&A | Grounded conversational Q&A across the company's entire document collection. | Direct answers with page references drawn across multiple company policies/reports. | `gemini-3.5-flash`, S-06, S-08, Phase 8. | Multi-document synthesis; cross-references multiple source documents. | **Existing** (Ph 7/8) |

---

### Category E: Research & Academic Assistant

Targeted at PhD scholars, academic researchers, research institutions, and literature reviewers.

> [!CAUTION]
> **Academic Integrity & Citation Guarantee:** The Research Assistant must never invent, hallucinate, or synthesize citations, authors, DOIs, or findings not present in the uploaded research papers. Any claim not explicitly evidenced must be labeled as unverified.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RES-01** | Research Paper Analyzer | Dissects academic papers into structural components. Input: Journal paper PDF. | Breakdown: Research Question, Theoretical Framework, Methodology, Findings, Limitations. | `gemini-3.5-flash`, S-07, S-14. | Accurate identification of core scientific claims with verbatim page citations. | **P0** \| Planned (Low) |
| **RES-02** | Multiple Paper Comparison | Cross-examines 2 to 10 academic papers on a shared subject. Input: Collection. | Comparative literature synthesis table: Sample Size, Methods, Key Findings, Conflicts. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14, S-15. | Clear side-by-side matrix; page citations for every entry. | **P1** \| Planned (High) |
| **RES-03** | Methodology & Findings Extractor | Deep-dives into the experimental design of studies. Input: Research PDF. | Detailed extraction of experimental variables, control groups, statistical tests, and p-values. | `gemini-3.5-flash`, S-07, S-11. | Exact preservation of numerical data, confidence intervals, and statistical metrics. | **P1** \| Planned (Med) |
| **RES-04** | Literature Review Assistant | Synthesizes prior work across a curated folder of papers. Input: Paper collection. | Narrative literature review organized thematically with in-text academic citations. | `gemini-3.5-flash`, S-08, S-14, S-15. | Synthesizes schools of thought; zero fabricated references. | **P1** \| Planned (High) |
| **RES-05** | Research Gap Explorer | Identifies unaddressed questions, conflicts, and blind spots. Input: Papers. | Analysis of conflicting findings between papers and unexplored research vectors. | `gemini-3.5-flash`, S-08, S-14. | Rationale grounded strictly in the limitations sections of the uploaded papers. | **P1** \| Planned (Med) |
| **RES-06** | Research Question Generator | Proposes novel, testable research hypotheses based on document gaps. Input: Literature. | 5 viable research questions with theoretical justification and suggested methodology. | `gemini-3.5-flash`, S-07, S-14. | Novel questions explicitly linked to identified gaps in uploaded evidence. | **P2** \| Planned (Low) |
| **RES-07** | Evidence Matrix Generator | Builds structured evidence grids for systematic reviews. Input: Studies. | Table: Author (Year), Population, Intervention, Outcome, Effect Size, Risk of Bias. | `gemini-3.5-flash`, S-08, S-11, S-15. | Standard PRISMA review table structure; exportable to CSV/DOCX. | **P1** \| Planned (Med) |
| **RES-08** | Citation-aware Research Summary | Summarizes a paper while embedding exact page provenance. Input: Research paper. | Executive academic summary with interactive page links for every major claim. | `gemini-3.5-flash`, S-07, S-14. | Every paragraph contains at least one verifiable page anchor. | **P0** \| Planned (Low) |
| **RES-09** | Research Notes Generator | Organizes personal reading notes for graduate literature logs. Input: Paper PDF. | Structured log: 1-paragraph summary, 3 critical quotes, 2 critique points, and future ideas. | `gemini-3.5-flash`, S-07, S-14. | Concise, standardized format optimized for reference management. | **P1** \| Planned (Low) |
| **RES-10** | Reference Information Extractor | Extracts the bibliography and references list from a paper. Input: PDF. | Cleaned list of cited works formatted in APA/MLA/BibTeX with extracted DOIs where available. | `gemini-3.5-flash`, S-07, S-11. | Accurate parsing of complex reference strings into structured metadata. | **P2** \| Planned (Med) |
| **RES-11** | Research Objective Extractor | Isolates the author's primary research goals and questions. Input: Introduction. | Explicit statement of primary and secondary research aims and null hypotheses. | `gemini-3.5-flash`, S-07, S-14. | Differentiates between stated goals and incidental observations. | **P1** \| Planned (Low) |
| **RES-12** | Hypothesis & Claim Extractor | Maps all asserted scientific claims against their supporting data. Input: Paper. | Verification table: Claim, Claimed Page, Supporting Data/Table, Degree of Evidence. | `gemini-3.5-flash`, S-07, S-11. | Flags claims that lack clear empirical backing in the text. | **P1** \| Planned (Med) |
| **RES-13** | Dataset Description Summarizer | Extracts metadata on research datasets used in empirical papers. Input: PDF. | Data summary: Dataset Name, Source, Size, Attributes, Preprocessing steps, Availability. | `gemini-3.5-flash`, S-07, S-11. | Accurate reporting of sample sizes, survey dates, and public access links. | **P2** \| Planned (Low) |
| **RES-14** | Limitations & Future Work Extractor | Isolates methodological caveats acknowledged by the authors. Input: Paper. | Comprehensive list of self-reported study limitations and recommended future work. | `gemini-3.5-flash`, S-07, S-14. | Direct verbatim page citations to the Discussion/Limitations sections. | **P1** \| Planned (Low) |
| **RES-15** | Research Document Organization | Automatically tags and categorizes a library of research papers. Input: Library. | Taxonomical hierarchy grouping papers by methodology, domain, and publication year. | `gemini-3.5-flash`, S-08, S-14, S-17. | Generates intuitive folder structure and tags across uploaded PDFs. | **P2** \| Planned (High) |

---

### Category F: Legal & Contract Assistant

Targeted at corporate counsel, paralegals, procurement teams, contract managers, and consumers reviewing legal agreements.

> [!WARNING]
> **Legal Disclaimer Requirement:** All outputs from the Legal & Contract Assistant must display the disclaimer: *"Informational assistance only. Not a substitute for professional legal advice. Always consult a qualified attorney for binding legal determinations."*

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **LEG-01** | Contract Summary | Provides an executive overview of commercial agreements. Input: Contract PDF. | Plain-language summary of Parties, Term, Consideration, Key Covenants, and Termination. | `gemini-3.5-flash`, S-07, S-14, S-15. | Accurate identification of contract type, governing law, and core obligations. | **P0** \| Planned (Low) |
| **LEG-02** | Important Clause Extractor | Extracts critical risk clauses (Indemnity, Liability, Non-Compete, Governing Law). | Verbatim text of high-impact clauses paired with plain-language risk commentary. | `gemini-3.5-flash`, S-07, S-11. | Exact page and section numbering; zero paraphrasing of operative legal text. | **P0** \| Planned (Med) |
| **LEG-03** | Contract Version Comparison | Compares redlines or two versions of an agreement. Input: 2 Contract PDFs. | Clause-by-clause diff highlighting substantive additions, deletions, and shifts in liability. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Categorizes differences into Substantive, Minor, and Formatting changes. | **P1** \| Planned (High) |
| **LEG-04** | Obligation & Deadline Tracker | Maps ongoing legal covenants and milestone notice dates. Input: Contract. | Calendar of binding notice periods (e.g., "30 days prior written notice before renewal"). | `gemini-3.5-flash`, S-07, S-11. | Explicit calculation of notice triggers and auto-renewal dates. | **P0** \| Planned (Med) |
| **LEG-05** | Potential Risk Flagging | Flags one-sided covenants, uncapped liabilities, and ambiguous indemnities. Input: PDF. | Risk assessment report highlighting aggressive clauses with benchmark severity scores. | `gemini-3.5-flash`, S-07, S-14. | Rationale provided for every flagged clause citing standard commercial norms. | **P1** \| Planned (Med) |
| **LEG-06** | Legal Document Q&A with Page References | Answers specific legal queries with strict clause provenance. Input: Legal PDF. | Direct answers citing exact Article, Section, and Page numbers for every statement. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; refuses to extrapolate beyond the four corners of the document. | **Existing** (Ph 7/8) |
| **LEG-07** | Policy Comparison | Cross-compares corporate compliance policies against regulatory standards. Input: 2 PDFs. | Compliance alignment matrix highlighting coverage gaps and audit vulnerabilities. | `gemini-3.5-flash`, S-08, S-14. | Pinpoints specific regulatory requirements unaddressed by the company policy. | **P2** \| Planned (High) |
| **LEG-08** | Terms & Conditions Summarizer | Translates lengthy consumer terms and privacy policies into clear rights summaries. | Consumer checklist: What Data is Collected, How it is Shared, Can You Sue, Opt-outs. | `gemini-3.5-flash`, S-07, S-10. | Highlights mandatory arbitration and class-action waiver clauses prominently. | **P1** \| Planned (Low) |
| **LEG-09** | Document Inconsistency Finder | Detects contradictory terms across different sections of a large contract. Input: PDF. | Conflict report highlighting conflicting definitions, payment schedules, or dates. | `gemini-3.5-flash`, S-07, S-14. | Direct cross-reference comparing conflicting clauses side-by-side. | **P2** \| Planned (Med) |
| **LEG-10** | Contract Party & Date Extractor | Identifies all contracting legal entities, addresses, and effective dates. Input: Contract. | Structured entity record: Full Legal Names, State of Incorporation, Effective Date, Term. | `gemini-3.5-flash`, S-07, S-11. | Accurately extracts signatory authority and formal business addresses. | **P1** \| Planned (Low) |
| **LEG-11** | Renewal & Expiration Info Extractor | Locates evergreen clauses, renewal triggers, and termination procedures. Input: PDF. | Actionable memo stating termination deadlines and step-by-step notice procedures. | `gemini-3.5-flash`, S-07, S-14. | Pinpoints exact method of notice required (e.g., Certified Mail vs. Email). | **P1** \| Planned (Low) |
| **LEG-12** | Compliance Checklist Draft | Converts regulatory manuals or statutory PDFs into compliance verification checklists. | Operational checklist of mandatory controls required to achieve compliance. | `gemini-3.5-flash`, S-07, S-14, S-15. | Clear checkable items directly mapped to specific statutory sections. | **P2** \| Planned (Med) |
| **LEG-13** | Contract Change Summary | Summarizes addenda, amendments, and renewal exhibits. Input: Amendment + Master. | Summary explaining how the amendment modifies the underlying master agreement. | `gemini-3.5-flash`, S-08, S-14. | Explains the practical business impact of the modification. | **P2** \| Planned (High) |
| **LEG-14** | Document-based Legal Research Organization | Groups and indexes multi-file case archives or evidentiary exhibits. Input: Collection. | Structured legal index organizing exhibits chronologically with key factual summaries. | `gemini-3.5-flash`, S-08, S-14, S-17. | Searchable exhibit directory; tags documents by relevant legal issues. | **P2** \| Planned (High) |

---

### Category G: Developer & IT Assistant

Targeted at software engineers, DevOps specialists, system architects, and technical product managers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEV-01** | Technical PDF Explainer | Explains complex computer science papers, RFCs, or technical whitepapers. Input: Spec. | Deep-dive architectural breakdown with simplified analogies and code concept mappings. | `gemini-3.5-flash`, S-07, S-14. | Preserves technical accuracy; explains protocol flows clearly. | **P1** \| Planned (Low) |
| **DEV-02** | API Documentation Summarizer | Distills sprawling API PDF specifications into quick-start guides. Input: API manual. | Quickstart guide: Base URLs, Auth Flow, Endpoints Table, Sample Curl commands. | `gemini-3.5-flash`, S-07, S-14, S-15. | Syntax-highlighted code blocks; accurate HTTP methods and status codes. | **P0** \| Planned (Med) |
| **DEV-03** | Software Manual Q&A | Interactive technical inquiry over hardware or software manuals. Input: User manual. | Step-by-step configuration instructions citing exact manual pages and schematics. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict adherence to manual steps; warns against dangerous configuration overrides. | **Existing** (Ph 7/8) |
| **DEV-04** | Technical Requirements Extractor | Parses architectural documents for infrastructure and system constraints. Input: Spec. | Spec list: Compute/Memory minimums, Network latency, DB schemas, SLA uptimes. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes hard architectural limits from advisory suggestions. | **P1** \| Planned (Low) |
| **DEV-05** | System Specification Summarizer | Condenses infrastructure RFCs and architecture decision records. Input: ADR/RFC. | Executive technical summary: Context, Decision, Consequences, and Tech Stack. | `gemini-3.5-flash`, S-07, S-14. | Highlights trade-offs (e.g., latency vs. consistency) documented in the text. | **P1** \| Planned (Low) |
| **DEV-06** | Error Log Analyzer | Analyzes exported error trace files or log documentation. Input: Log dump PDF. | Diagnosis of primary failure root cause, affected stack frames, and recommended fix. | `gemini-3.5-flash`, S-07, S-14. | Isolates first fatal exception in cascade; provides remediation steps. | **P1** \| Planned (Med) |
| **DEV-07** | Code Documentation Draft Generator | Generates developer documentation from technical whitepapers. Input: Technical PDF. | Markdown documentation: Function signatures, Parameter definitions, Error schemas. | `gemini-3.5-flash`, S-07, S-14, S-15. | Ready for inclusion in Docusaurus or Gitbook; adheres to Markdown syntax. | **P2** \| Planned (Med) |
| **DEV-08** | Technical Report Generator | Drafts post-mortem analyses or system evaluation reports. Input: Incident data. | Post-mortem report: Incident Summary, Timeline, Impact, Root Cause, Action Items. | `gemini-3.5-flash`, S-07, S-14, S-15. | Blameless post-mortem tone; chronological incident timeline. | **P1** \| Planned (Med) |
| **DEV-09** | Security Policy Document Analyzer | Audits IT security PDFs against industry frameworks (SOC2, ISO 27001). Input: Policy. | Security gap report highlighting missing password rules, 2FA mandates, or encryption. | `gemini-3.5-flash`, S-07, S-14. | Maps company policies directly against security framework controls. | **P1** \| Planned (Med) |
| **DEV-10** | IT Procedure & SOP Generator | Turns vendor whitepapers into internal sysadmin runbooks. Input: Vendor manual. | Runbook: Prerequisites, Terminal commands, Rollback procedure, Verification tests. | `gemini-3.5-flash`, S-07, S-14, S-15. | Verbatim bash/powershell command blocks; clear verification checkpoints. | **P1** \| Planned (Med) |
| **DEV-11** | Architecture Document Summarizer | Analyzes distributed systems blueprints and microservice designs. Input: Architecture PDF. | Architectural breakdown: Service boundaries, Data stores, Message buses, Failure modes. | `gemini-3.5-flash`, S-07, S-14. | Explains data flow between services accurately based on document text. | **P2** \| Planned (Low) |
| **DEV-12** | Release Notes Draft Generator | Summarizes technical changelogs and git milestone documents. Input: Changelog. | User-facing Release Notes: New Features, Improvements, Bug Fixes, Breaking Changes. | `gemini-3.5-flash`, S-07, S-14. | Prominently highlights breaking changes and migration instructions. | **P1** \| Planned (Low) |
| **DEV-13** | Technical Change Comparison | Compares two API or framework specification versions. Input: 2 Technical PDFs. | Deprecation guide: Removed endpoints, New parameters, Modified response types. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Clear migration path for developers updating from v1 to v2. | **P2** \| Planned (High) |
| **DEV-14** | Troubleshooting Guide Draft Generator | Synthesizes field failure reports into a diagnostic troubleshooting guide. Input: Reports. | Symptom-Cause-Solution diagnostic matrix for support engineers. | `gemini-3.5-flash`, S-07, S-14. | Actionable diagnostic flowcharts and error code lookup table. | **P1** \| Planned (Med) |
| **DEV-15** | Configuration Documentation Analyzer | Parses `.env` or server configuration manuals. Input: Config guide PDF. | Environment variable reference table: Key, Required/Optional, Default, Description. | `gemini-3.5-flash`, S-07, S-11. | Flags security-critical variables (e.g., debug modes enabled in production). | **P2** \| Planned (Low) |

---

### Category H: Freelancer & Content Creator

Targeted at copywriters, marketing consultants, video creators, independent contractors, and creative directors.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FLC-01** | Content Brief Generator | Extracts target audience, tone, and goals from client briefs. Input: Brief PDF. | Structured Content Brief: Core Message, Target Persona, Key Takeaways, CTA, Tone. | `gemini-3.5-flash`, S-07, S-14. | Captures client objectives accurately; eliminates editorial guesswork. | **P1** \| Planned (Low) |
| **FLC-02** | Blog Outline Generator | Converts research whitepapers into engaging article outlines. Input: Research PDF. | Comprehensive blog outline: SEO H2/H3 headings, hook, bullet points, and data citations. | `gemini-3.5-flash`, S-07, S-14. | Logical narrative pacing; integrates source document data points. | **P1** \| Planned (Low) |
| **FLC-03** | Social Media Content Draft | Repurposes long-form reports into multi-platform social posts. Input: Report PDF. | Platform-tailored drafts: LinkedIn thought-leadership post, Twitter/X thread, Instagram caption. | `gemini-3.5-flash`, S-10, S-14. | Adheres to platform character limits and formatting norms (e.g., hooks). | **P1** \| Planned (Low) |
| **FLC-04** | YouTube Script Draft | Adapts educational or corporate PDFs into video script blueprints. Input: PDF. | Video script: Visual Cues, Spoken Dialogue, B-Roll Suggestions, Timestamp structure. | `gemini-3.5-flash`, S-07, S-14. | Dual-column format (Audio vs. Video); engaging spoken cadence. | **P2** \| Planned (Med) |
| **FLC-05** | Client Brief Summarizer | Distills confusing or rambling client requirements into clear specs. Input: Client brief. | 1-page action summary: Goals, Constraints, Deliverables, Timeline, Missing Info. | `gemini-3.5-flash`, S-07, S-14. | Highlights ambiguous requirements where client clarification is needed. | **P0** \| Planned (Low) |
| **FLC-06** | Project Requirement Extractor | Pulls freelance milestones and scope constraints from contracts. Input: Scope PDF. | Scope checklist: Deliverable specifications, Revision limits, Acceptance criteria. | `gemini-3.5-flash`, S-07, S-11. | Explicitly lists revision policies and scope boundary definitions. | **P1** \| Planned (Low) |
| **FLC-07** | Proposal & Cover Letter Draft | Drafts high-converting freelance proposals targeting client briefs. Input: Brief PDF. | Customized pitch proposal highlighting relevant experience, approach, and timeline. | `gemini-3.5-flash`, S-07, S-14. | Avoids generic templates; references specific client pain points from brief. | **P1** \| Planned (Low) |
| **FLC-08** | Portfolio Content Assistant | Translates technical project reports into public case studies. Input: Project report. | Case study draft: Challenge, Strategy, Implementation, Measurable Results, Testimonial. | `gemini-3.5-flash`, S-07, S-14. | Compelling narrative arc highlighting freelance value delivery. | **P2** \| Planned (Low) |
| **FLC-09** | Content Repurposing | Transforms a single long PDF into a multi-asset content bundle. Input: Whitepaper. | Omnichannel pack: 1 Blog, 5 Tweets, 2 LinkedIn Posts, 1 Email Newsletter draft. | `gemini-3.5-flash`, S-07, S-14. | Consistent core messaging maintained across diverse content formats. | **P1** \| Planned (Med) |
| **FLC-10** | Client Feedback Summarizer | Synthesizes chaotic client redlines or change requests. Input: Feedback PDF. | Categorized revision list: Urgent Changes, Minor Tweaks, Out-of-Scope Requests. | `gemini-3.5-flash`, S-07, S-14. | Identifies scope creep by comparing feedback against original brief. | **P2** \| Planned (Med) |
| **FLC-11** | Content Calendar Draft | Formulates monthly editorial calendars based on marketing reports. Input: Strategy PDF. | 4-week editorial schedule: Publishing Date, Content Title, Format, Goal, Channel. | `gemini-3.5-flash`, S-07, S-14, S-15. | Balanced distribution of content pillars; realistic production rhythm. | **P2** \| Planned (Med) |
| **FLC-12** | Brand Guideline Summarizer | Distills complex 50-page brand books into a quick-reference cheat sheet. Input: Brand PDF. | Quick guide: Brand Voice, Color Hex Codes, Typography Rules, Dos and Don'ts. | `gemini-3.5-flash`, S-07, S-11. | Accurate extraction of color values, font pairings, and voice examples. | **P1** \| Planned (Low) |
| **FLC-13** | Creative Brief Comparison | Compares multiple design concepts against an overarching client brief. Input: 2+ PDFs. | Alignment audit assessing which creative concept best satisfies the client goals. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Objective scoring based on client criteria. | **P2** \| Planned (High) |
| **FLC-14** | Content Review Checklist | Audits draft content against client guidelines. Input: Draft + Brand Guidelines. | Pre-submission checklist verifying tone, prohibited words, formatting, and links. | `gemini-3.5-flash`, S-08, S-14. | Detects brand guideline violations prior to client delivery. | **P2** \| Planned (Med) |
| **FLC-15** | Deliverable Requirement Extractor | Isolates asset delivery technical specifications (dimensions, file types, DPI). | Technical specs sheet: File formats, Aspect ratios, Color profiles, Deadlines. | `gemini-3.5-flash`, S-07, S-11. | Zero omission of technical submission standards. | **P1** \| Planned (Low) |

---

### Category I: Job Seeker & HR Assistant

Targeted at candidates seeking employment, recruitment consultants, human resources generalists, and talent managers.

> [!IMPORTANT]
> **Fairness & Human-in-the-Loop Mandate:** Automated resume-matching outputs are informational assistive tools. They must never make autonomous hiring or rejection decisions and must not incorporate discriminatory or biased criteria.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **HR-01** | Resume/CV Information Extractor | Converts unstructured resumes into standardized candidate profiles. Input: Resume PDF. | JSON profile: Contact Info, Work History, Education, Skills, Certifications. | `gemini-3.5-flash`, S-02, S-11 (Zod JSON). | Accurate extraction across single and multi-column resume layouts. | **P0** \| Planned (Med) |
| **HR-02** | Job Description Analyzer | Deconstructs job postings into core competencies and qualifications. Input: JD PDF. | JD breakdown: Mandatory Requirements, Preferred Skills, Core Responsibilities, Benefits. | `gemini-3.5-flash`, S-07, S-11. | Distinguishes hard requirements (e.g. "5+ years Java") from nice-to-haves. | **P0** \| Planned (Low) |
| **HR-03** | CV-to-Job Requirement Comparison | Performs side-by-side gap analysis between candidate CV and JD. Input: CV + JD PDFs. | Match report: Matched Competencies, Missing Skills, Experience Gaps, Fit Score. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Objective matching; cites specific resume lines for each match. | **P0** \| Planned (High) |
| **HR-04** | Cover Letter Draft Generator | Drafts personalized, persuasive cover letters based on candidate CV and target JD. | Tailored cover letter connecting candidate's genuine achievements to JD requirements. | `gemini-3.5-flash`, S-08, S-14. | Grounded solely in actual CV achievements; zero fabricated job experience. | **P0** \| Planned (Med) |
| **HR-05** | Interview Question Generator | Generates targeted behavioral and technical interview questions based on CV gaps. | Customized interview guide: 10 Behavioral questions, 5 Technical drills, Evaluation criteria. | `gemini-3.5-flash`, S-08, S-14. | Probes specific resume transitions and required job competencies. | **P1** \| Planned (Med) |
| **HR-06** | Candidate Profile Summarizer | Produces 1-page executive briefs on candidate qualifications for hiring managers. | Executive summary: Strengths, Years of Relevance, Notice Period, Notable Achievements. | `gemini-3.5-flash`, S-07, S-14. | Objective, concise briefing format optimized for rapid manager review. | **P1** \| Planned (Low) |
| **HR-07** | Interview Notes Summarizer | Synthesizes interviewer scorecards and raw notes into consensus summaries. Input: Notes. | Consensus evaluation: Strengths, Concerns, Recommendation (Hire/No Hire consensus), Level. | `gemini-3.5-flash`, S-07, S-14. | Synthesizes divergent interviewer opinions into clear summary. | **P2** \| Planned (Low) |
| **HR-08** | HR Policy Summarizer | Condenses corporate employment regulations for new hires. Input: Policy PDF. | Plain-language guides: PTO accrual, Parental Leave, Remote Work, Benefits enrollment. | `gemini-3.5-flash`, S-07, S-10. | Clear employee-friendly tone; highlights critical deadlines. | **P1** \| Planned (Low) |
| **HR-09** | Job Application Information Extractor | Pulls standardized fields from candidate application packets. Input: Application PDF. | Standardized applicant data record for ATS database synchronization. | `gemini-3.5-flash`, S-07, S-11. | Validates complete applicant contact information and work eligibility. | **P2** \| Planned (Med) |
| **HR-10** | Employee Handbook Q&A | Dedicated conversational assistant answering employee queries on workplace rules. | Direct answers with page citations to specific employee handbook policies. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Strict grounding; prevents conflicting interpretations of workplace policies. | **Existing** (Ph 7/8) |
| **HR-11** | Job Requirement Checklist | Creates a self-assessment checklist for job applicants before applying. Input: JD PDF. | Checklist of must-have credentials, portfolio items, and screening questions. | `gemini-3.5-flash`, S-07, S-14. | Helps candidates self-screen before submitting applications. | **P1** \| Planned (Low) |
| **HR-12** | Interview Preparation Planner | Formulates structured study and practice roadmaps for candidates. Input: Target JD PDF. | 7-day interview preparation calendar: Company research, STAR stories, Technical practice. | `gemini-3.5-flash`, S-07, S-14. | Step-by-step preparation prompts mapped to required competencies. | **P1** \| Planned (Low) |
| **HR-13** | Resume Improvement Suggestions | Analyzes candidate CVs for clarity, impact metrics, and action verbs. Input: CV PDF. | Actionable critique: Weak bullet points rewritten with XYZ formula (Accomplished [X], measured by [Y], by doing [Z]). | `gemini-3.5-flash`, S-07, S-14. | Actionable recommendations; focuses on measurable impact metrics. | **P1** \| Planned (Low) |
| **HR-14** | Onboarding Document Checklist | Extracts mandatory new-hire paperwork and compliance requirements. Input: Onboarding PDF. | Interactive checklist of required documents (tax forms, IDs, signed agreements). | `gemini-3.5-flash`, S-07, S-14. | Organizes documents by deadline (Day 1, Week 1, Month 1). | **P2** \| Planned (Low) |

---

### Category J: Healthcare Document Assistant

Targeted at patients organizing health histories, caregivers, medical transcriptionists, and clinical researchers.

> [!CAUTION]
> **Strict Medical Disclaimer:** The Healthcare Document Assistant is an organizational and informational tool only. It does not provide medical diagnoses, clinical treatment recommendations, or emergency triage. Users must always seek professional clinical advice from qualified medical providers.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **MED-01** | Medical Report Summarizer | Distills complex clinical discharge reports or diagnostic summaries. Input: Report PDF. | Layperson-friendly summary of primary findings, recommended follow-ups, and page citations. | `gemini-3.5-flash`, S-07, S-14. | Accurate non-diagnostic synthesis; prominent clinical advice disclaimer. | **P1** \| Planned (Low) |
| **MED-02** | Lab Report Information Extractor | Extracts laboratory bloodwork values and reference ranges. Input: Lab test PDF. | Table: Test Name, Measured Value, Unit, Standard Reference Range, Flag (Normal/High/Low). | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Verbatim numerical extraction; zero alteration of test values or units. | **P0** \| Planned (Med) |
| **MED-03** | Medical Document Q&A | Conversational clarification over personal health documents. Input: Health records. | Explanations citing exact page numbers and advising user to confirm with doctor. | `gemini-3.5-flash`, S-06, S-07, Phase 8. | Refuses to diagnose or prescribe; strictly explains documented test results. | **Existing** (Ph 7/8) |
| **MED-04** | Appointment Document Organizer | Organizes disparate clinic visits and instructions into an agenda. Input: Visit notes. | Chronological doctor visit summary with scheduled upcoming appointments. | `gemini-3.5-flash`, S-07, S-14. | Captures exact clinic dates, doctor names, and clinic locations. | **P2** \| Planned (Low) |
| **MED-05** | Discharge Summary Explainer | Translates dense hospital discharge instructions into a home care guide. Input: Discharge PDF. | Plain-language care plan: Wound care, Activity restrictions, Warning signs to seek ER. | `gemini-3.5-flash`, S-07, S-10. | Clear emergency warning sign callout; highlights immediate care actions. | **P1** \| Planned (Low) |
| **MED-06** | Medical Terms in Simple Language | Explains intimidating medical terminology using accessible language. Input: Health PDF. | Glossary translating clinical jargon (e.g., 'hypertension' -> 'high blood pressure'). | `gemini-3.5-flash`, S-07, S-10. | Understandable analogies without sacrificing physiological accuracy. | **P1** \| Planned (Low) |
| **MED-07** | Multiple Report Comparison | Compares bloodwork or test panels over time. Input: 2+ Historical Lab PDFs. | Longitudinal trend table: Test Marker, Date 1, Date 2, Trend (Increasing/Decreasing). | `gemini-3.5-flash`, S-08 (Multi-doc), S-11. | Accurate chronological ordering; page citations for every test date. | **P2** \| Planned (High) |
| **MED-08** | Health Record Timeline Draft | Constructs an integrated chronological medical history. Input: Medical record collection. | Health timeline: Year, Diagnosis/Procedure, Treating Facility, Outcome, Source Page. | `gemini-3.5-flash`, S-08, S-14. | Comprehensive multi-year medical history timeline. | **P2** \| Planned (High) |
| **MED-09** | Medication Info Extractor | Extracts prescribed medications, dosages, and schedules. Input: Prescription/Report. | Medication schedule table: Drug Name, Dosage, Frequency, Special Instructions (e.g. With food). | `gemini-3.5-flash`, S-07, S-11. | 100% precision on dosage units (mg, mL); explicit instruction to check with pharmacist. | **P1** \| Planned (Med) |
| **MED-10** | Appointment Question Preparation | Formulates informed questions for the patient's next clinical visit. Input: Test PDF. | 5–10 specific questions to ask the physician regarding abnormal test results. | `gemini-3.5-flash`, S-07, S-14. | Empowers patient self-advocacy; directly references documented test findings. | **P2** \| Planned (Low) |
| **MED-11** | Report Date & Measurement Extractor | Pulls biometric readings and vital signs across records. Input: Medical records. | Structured biometric log: Blood Pressure, Heart Rate, Glucose, Weight across dates. | `gemini-3.5-flash`, S-07, S-11. | Verbatim extraction of numerical vital measurements and recording dates. | **P2** \| Planned (Med) |
| **MED-12** | Document-based Medical History Summary | Generates a 1-page health background brief for new patient intakes. Input: Records. | Concise intake sheet: Chronic Conditions, Prior Surgeries, Known Allergies, Current Meds. | `gemini-3.5-flash`, S-08, S-14, S-15. | Formatted for clinical intake; includes page references for every chronic diagnosis. | **P2** \| Planned (Med) |

---

### Category K: Finance & Personal Administration

Targeted at bookkeepers, personal finance managers, budget planners, and households managing financial affairs.

> [!CAUTION]
> **Financial Advisory Disclaimer:** Financial extraction and analysis features provide operational assistance and document transcription. They do not execute banking transactions, provide accredited tax advice, or offer fiduciary investment counseling.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FIN-01** | Bank Statement Information Extractor | Extracts tabular transaction logs from bank PDF statements. Input: Bank statement PDF. | Structured JSON/CSV: Date, Description, Inflow, Outflow, Running Balance. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Mathematical integrity check (Opening Balance + Inflows - Outflows == Closing Balance). | **P0** \| Planned (Med) |
| **FIN-02** | Expense Report Summarizer | Aggregates and summarizes corporate expense statements. Input: Expense sheets. | Categorized expense breakdown: Travel, Meals, Software, Supplies, Total Reimbursable. | `gemini-3.5-flash`, S-07, S-11, S-15. | Accurate category assignment; flags expenses lacking proper receipt backups. | **P1** \| Planned (Low) |
| **FIN-03** | Receipt Data Extractor | Extracts point-of-sale data from expense receipts. Input: Receipt PDF. | Merchant, Transaction Date, Tax Amount, Tip, Total, Category. | `gemini-3.5-flash`, S-02/S-03, S-11. | Reliable extraction across varying POS receipt formats. | **P1** \| Planned (Med) |
| **FIN-04** | Financial Report Summarizer | Distills public 10-K, 10-Q, or audited annual financial reports. Input: Report PDF. | Executive summary: Revenue, Net Margin, EBITDA, Free Cash Flow, Debt ratios. | `gemini-3.5-flash`, S-07, S-14, S-15. | Citations for every financial metric pointing to audited balance sheets. | **P1** \| Planned (Med) |
| **FIN-05** | Budget Document Analyzer | Analyzes departmental or household budget spreadsheets. Input: Budget PDF. | Variance analysis highlighting over-budget line items, burn rate, and savings opportunities. | `gemini-3.5-flash`, S-07, S-14. | Quantifies percentage variance between budgeted allocations and actual spends. | **P1** \| Planned (Low) |
| **FIN-06** | Payment & Deadline Extractor | Identifies payment obligations, recurring dues, and penalty terms. Input: Bills/Loans. | Payment schedule: Creditor, Due Date, Minimum Payment, Interest Rate, Grace Period. | `gemini-3.5-flash`, S-07, S-11. | Chronological due date sequencing; flags imminent penalty dates. | **P0** \| Planned (Low) |
| **FIN-07** | Financial Document Comparison | Compares financial results across two quarters or fiscal years. Input: 2 Financial PDFs. | Financial comparison table showing YoY or QoQ growth rates across P&L lines. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Accurate percentage calculations; notes structural accounting changes. | **P2** \| Planned (High) |
| **FIN-08** | Tax Document Organizer | Organizes W2s, 1099s, and tax deduction receipts for annual filing. Input: Tax docs. | Tax organizer summary sheet grouping reported income, withholdings, and deductions. | `gemini-3.5-flash`, S-08, S-14, S-15. | Categorizes documents by IRS form type; flags missing document years. | **P2** \| Planned (High) |
| **FIN-09** | Personal Document Organizer | Manages personal vital records (wills, insurance, deeds). Input: Document library. | Personal vault index: Document Title, Effective Date, Beneficiary, Location. | `gemini-3.5-flash`, S-08, S-14, S-17. | Categorized family records index with key contact numbers extracted. | **P2** \| Planned (Med) |
| **FIN-10** | Transaction Category Extraction | Automatically assigns accounting categories to raw line items. Input: Bank log. | Categorized ledger adhering to standard tax categories (Office, Travel, Utilities). | `gemini-3.5-flash`, S-07, S-11. | Consistent categorization rules applied to recurring merchants. | **P1** \| Planned (Med) |
| **FIN-11** | Subscription Info Extractor | Discovers active recurring software/service charges. Input: Bank/Card statements. | Active subscription inventory: Service Name, Monthly Cost, Billing Cycle, Annual Total. | `gemini-3.5-flash`, S-07, S-11. | Highlights forgotten recurring charges; calculates total monthly subscription burn. | **P1** \| Planned (Low) |
| **FIN-12** | Financial Obligation Checklist | Builds monthly payment checklist from loans, mortgages, and leases. Input: Loan docs. | Monthly debt repayment tracker with principal, interest, and payoff target dates. | `gemini-3.5-flash`, S-07, S-14. | Accurate amortization and payoff schedule summaries. | **P2** \| Planned (Low) |
| **FIN-13** | Expense Summary Draft | Drafts executive expense review memos for management approval. Input: Expense PDFs. | Formal expense narrative explaining high-value line items and business justifications. | `gemini-3.5-flash`, S-07, S-14, S-15. | Professional business tone; itemizes high-value expenditures clearly. | **P2** \| Planned (Low) |
| **FIN-14** | Financial Record Search | Natural-language query interface over historical receipts and bills. Input: Records. | Immediate answers identifying when, where, and how much was spent on specific items. | `gemini-3.5-flash`, S-06, S-08, Phase 8. | Returns exact transaction dates, amounts, and source receipt citations. | **Existing** (Ph 7/8) |

---

### Category L: Universal PDF & Document Intelligence

Core document processing, advanced semantic extraction, computer vision, and document comparison features applicable to all file types.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DOC-01** | PDF Summary | High-level overview of any uploaded PDF document. Input: 1 PDF. | 3-paragraph executive summary covering objective, key arguments, and final takeaways. | `gemini-3.5-flash`, S-07, S-14. | Proportional synthesis; includes page citations for key statements. | **P0** \| Planned (Low) |
| **DOC-02** | Detailed Notes Generator | In-depth chapter-by-chapter or section-by-section study notes. Input: PDF. | Comprehensive structured notes capturing all substantive arguments and data points. | `gemini-3.5-flash`, S-07, S-14, S-15. | Captures full depth of source text; organizes with clear hierarchical headings. | **P0** \| Planned (Med) |
| **DOC-03** | Chapter-wise Summary | Modular section-by-section breakdown of multi-chapter files. Input: PDF. | Discrete summaries for each chapter with key concepts and conclusion points. | `gemini-3.5-flash`, S-04, S-07, S-14. | Correct boundary alignment matching table of contents. | **P1** \| Planned (Low) |
| **DOC-04** | Custom Summary | User-guided summary calibrated to specific length and focus. Input: PDF + User Prompt. | Tailored summary focusing exclusively on user-specified topics or page budgets. | `gemini-3.5-flash`, S-07, S-10. | Strictly adheres to user constraint instructions (e.g., "Summarize in 100 words"). | **P1** \| Planned (Low) |
| **DOC-05** | Document Q&A with Page Citations | Real-time conversational question answering with clickable page citations. Input: Query. | Grounded streamed AI answers with verified inline citation chips opening CitationModal. | `gemini-3.5-flash`, S-06, S-07, Phase 7/8. | Token streaming; verified citations; anti-hallucination defense. | **Existing** (Ph 7/8) |
| **DOC-06** | Multiple PDF Comparison | High-level synthesis comparing multiple documents on shared topics. Input: 2–5 PDFs. | Side-by-side comparative table and narrative highlighting agreements and discrepancies. | `gemini-3.5-flash`, S-08 (Multi-doc), S-14. | Cross-document provenance citations; highlights unique contributions of each file. | **P1** \| Planned (High) |
| **DOC-07** | Document Difference Finder | Precise semantic diff identifying text and structural discrepancies. Input: 2 PDF versions. | Granular list of changes: Additions, Deletions, Modified phrasing, and Altered figures. | `gemini-3.5-flash`, S-08, S-14. | Detects subtle clause alterations and numerical changes between revisions. | **P1** \| Planned (High) |
| **DOC-08** | Smart Document Search | Natural-language semantic search across the user's document repository. Input: Query. | Ranked list of relevant passages with similarity percentages and jump-to-page links. | S-05, S-06, PostgreSQL `pgvector`. | Sub-second semantic search response time; strict tenant isolation. | **Existing** (Ph 6) |
| **DOC-09** | Table & Data Extraction | Extracts complex PDF tables into editable spreadsheets. Input: Tabular PDF pages. | Structured tables exported to CSV, Excel, or interactive HTML data tables. | `gemini-3.5-flash`, S-02/S-03, S-11 (Zod). | Preserves multi-column headers, merged cells, and numerical values without drift. | **P0** \| Planned (Med) |
| **DOC-10** | Important Information Extractor | High-speed sweep isolating key entities, dates, sums, and decisions. Input: PDF. | Executive dashboard cards highlighting key metrics, dates, and signers. | `gemini-3.5-flash`, S-07, S-11. | Scans entire document to isolate highest-leverage facts into brief cards. | **P1** \| Planned (Low) |
| **DOC-11** | Contradiction Detection | Flags internal self-contradictions within a single document or across documents. | Integrity report identifying opposing statements made on different pages. | `gemini-3.5-flash`, S-07, S-14. | Displays conflicting excerpts side-by-side with page citations. | **P2** \| Planned (Med) |
| **DOC-12** | Cross-document Question Answering | Answers complex questions requiring knowledge synthesis across distinct files. Input: Query. | Synthesized response pulling evidence from multiple PDFs with multi-document citations. | `gemini-3.5-flash`, S-08, Phase 7/8. | Citations indicate both document title and page number (`[Doc A, Page 4]`). | **P1** \| Planned (High) |
| **DOC-13** | Selected-page Q&A | Restricts AI search and answer generation strictly to a user-selected page range. | Answer generated exclusively from specified page range, ignoring other sections. | `gemini-3.5-flash`, S-06 (Page filter), S-07. | Retrieval query strictly filters by `startPage >= min AND endPage <= max`. | **P1** \| Planned (Low) |
| **DOC-14** | OCR for Scanned PDFs | Extracts text from image-only, scanned, or photographed PDF documents. Input: Scanned PDF. | Searchable text layer with page boundaries, preserving layout and typography. | S-03 (Tesseract / Cloud Vision / Gemini). | High character accuracy on 300 DPI scans; emits low-quality warning for blurry scans. | **P0** \| Planned (High) |
| **DOC-15** | Multilingual Translation | Translates full documents or selected excerpts into 20+ languages. Input: PDF + Target Lang. | Professional translation preserving technical jargon and original paragraph structure. | `gemini-3.5-flash`, S-07, S-14, S-15. | Accurate idiom and technical vocabulary translation; side-by-side view option. | **P1** \| Planned (Med) |
| **DOC-16** | Simple-language Explanation | Simplifies dense academic, legal, or bureaucratic prose for general audiences. Input: Text. | Plain-language rewrite written at a 6th-grade reading level. | `gemini-3.5-flash`, S-07, S-10. | Eliminates jargon while maintaining factual fidelity to original text. | **P1** \| Planned (Low) |
| **DOC-17** | Automatic Document Type Detection | Classifies uploaded documents into semantic categories upon ingestion. Input: New PDF. | Category tag: Invoice, Academic Paper, Contract, Resume, Lab Report, Textbook. | `gemini-3.5-flash`, S-02, S-11, Prisma Doc. | 95%+ classification accuracy; triggers relevant tool suggestions. | **P0** \| Planned (Med) |
| **DOC-18** | Metadata Extraction | Extracts structural and embedded metadata from PDF binaries. Input: PDF file. | Author, Title, Creation Date, Producer, Page Count, Security flags, Font list. | S-02 (`unpdf` metadata parser). | Instantaneous metadata extraction during Phase 4/5 ingestion. | **Existing** (Ph 4/5) |
| **DOC-19** | Key Entity & Date Extraction | Isolates named entities (People, Organizations, Locations, Dates, Monetary Amounts). | Entity index tagging where key individuals and dates appear across the document. | `gemini-3.5-flash`, S-07, S-11. | Categorized named-entity recognition (NER) table with jump-to-page links. | **P1** \| Planned (Med) |
| **DOC-20** | Document Classification | Tags documents with user or enterprise taxonomy tags. Input: Document library. | Multi-label classification applying departmental, project, or topic tags. | `gemini-3.5-flash`, S-07, S-17. | Automated tagging based on content analysis; filterable in document library. | **P2** \| Planned (Med) |
| **DOC-21** | Duplicate Document Detection | Detects identical or near-duplicate files uploaded to the user's workspace. Input: PDF. | Warning notification indicating duplicate upload with link to existing file. | SHA-256 hash check, Cosine similarity. | Exact hash matching for identical files; semantic vector check for near-duplicates. | **P1** \| Planned (Low) |
| **DOC-22** | Document Quality & Extraction Warnings | Diagnoses problematic documents (blurry scans, password encryption, corrupted fonts). | User alert modal explaining processing deficiencies with actionable guidance. | S-01, S-02, S-03. | Displays clear warnings in UI when text layer is absent or extraction is degraded. | **Existing** (Ph 4/5) |
| **DOC-23** | Structured JSON Output | Exports extracted entities, summaries, and Q&A pairs in machine-readable JSON. | Validated JSON payload adhering to public API schemas for external integration. | S-11 (Zod), S-14. | Schema-validated JSON download; compatible with Zapier/Make automations. | **P1** \| Planned (Low) |
| **DOC-24** | Evidence & Source Reference Viewer | Interactive split-pane UI displaying source PDF page alongside generated AI answer. | Two-panel UI: Left panel renders source PDF page; Right panel renders AI text. | Next.js PDF Viewer, S-07, CitationModal. | Clicking citation in text scrolls left-hand PDF viewer directly to source page. | **P1** \| Planned (High) |

---

### Category M: Universal AI Automation Workspace

Automation orchestration, batch processing, custom workflows, export capabilities, and workspace management.

| ID | Feature Name | Purpose & Inputs | Expected Outputs | Gemini Model & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WRK-01** | Automatic Tool Suggestions after Upload | Recommends relevant tools based on classified document type. Input: Uploaded PDF. | Dynamic banner: "Looks like a textbook chapter! Try: Study Notes, MCQ Generator, Quiz". | S-01, DOC-17, Frontend UI state. | Appears within 1 second of successful ingestion; one-click tool execution. | **P0** \| Planned (Low) |
| **WRK-02** | Custom Prompt Templates | Allows users to craft and save reusable customized prompts. Input: User prompt. | User prompt template library accessible via `/` slash-command in chat composer. | S-10, S-14, Prisma `PromptTemplate`. | Templates persist per user; support dynamic variables (e.g. `{{topic}}`). | **P1** \| Planned (Med) |
| **WRK-03** | Reusable AI Workflows | Chains multiple automated actions into a one-click macro. Input: Workflow config. | Automated multi-step execution: (e.g., Upload -> Summarize -> Extract FAQs -> Export DOCX). | S-09, S-12, S-14. | Sequential execution with intermediate data passing; logs step status. | **P1** \| Planned (High) |
| **WRK-04** | Workflow Templates | Curated pre-built workflows for common professional tasks. Input: Template choice. | Pre-packaged workflows: "Exam Prep Pack", "Contract Risk Audit", "Meeting Synthesis". | S-09, S-10, S-17. | One-click execution of standard multi-tool suites across documents. | **P1** \| Planned (Med) |
| **WRK-05** | Multi-document Workspace | Unified workspace interface capable of handling multiple active documents. | Multi-file context chip selector in chat workspace header. | S-08, Phase 8 Chat Workspace. | Users can toggle active documents on and off within a chat thread. | **P0** \| Planned (Med) |
| **WRK-06** | Document Collections | Groups related documents into named folders or research binders. Input: Doc list. | Virtual collection entity: "Biology 101", "Acquisition Due Diligence 2026". | S-17, Prisma `DocumentCollection`. | CRUD collection management; bulk actions across all collection documents. | **P1** \| Planned (Med) |
| **WRK-07** | Saved Automation Results | Persistent storage for all generated summaries, quizzes, and extracted tables. | Dedicated "Results Library" page displaying historical generated assets. | S-14, Prisma `AutomationResult`. | Results linked to source document; searchable by date and tool type. | **P0** \| Planned (Med) |
| **WRK-08** | Result History & Reopen | Enables users to revisit, edit, and re-export past automation outputs. Input: Result ID. | Interactive result viewer with Markdown editor, version history, and export actions. | S-14, S-15, S-18. | Users can modify AI text, save new revisions, and export updated copies. | **P0** \| Planned (Med) |
| **WRK-09** | Export Center | Centralized export modal with multi-format download triggers. Input: Result ID. | Download options: Markdown (`.md`), Word (`.docx`), PDF, JSON, and Clipboard. | S-15, Presigned S3 download URLs. | High-fidelity file formatting; generates within 2 seconds. | **P0** \| Planned (Med) |
| **WRK-10** | DOCX Export | Generates formatted Microsoft Word files with clean styling. Input: Markdown text. | Standard `.docx` file with H1/H2 styles, tables, callout blocks, and page citations. | S-15 (`docx` npm library). | Opens cleanly in Microsoft Word and Google Docs without formatting errors. | **P0** \| Planned (Med) |
| **WRK-11** | Markdown Export | Generates raw GitHub-flavored Markdown text files. Input: Generated text. | Plain `.md` file download retaining headers, code blocks, tables, and links. | S-15. | 100% compliant with standard CommonMark and GFM specifications. | **P0** \| Planned (Low) |
| **WRK-12** | Other Export Formats | Generates CSV exports for tabular extractions and JSON for programmatic use. | Formatted `.csv` spreadsheet and validated `.json` data payloads. | S-15. | CSV properly escapes quotes and commas; JSON validates against schema. | **P1** \| Planned (Low) |
| **WRK-13** | Usage & Quota Tracking | Visual tracking of user consumption against tier allowances. Input: User ID. | Real-time usage indicators in sidebar and dashboard (Questions, Uploads, Storage). | S-16, Phase 9 Subscription engine. | Server-side quota validation; prevents quota bypass attempts. | **P0** \| Partially Impl (Ph 9) |
| **WRK-14** | Batch Document Processing | Queues automated processing across multiple uploaded PDFs simultaneously. Input: Batch. | Background processing progress bar; batch status notifications upon completion. | S-12 (Worker), S-13 (Progress), S-20. | Concurrency throttling (max 3 concurrent jobs); handles individual file failures. | **P1** \| Planned (High) |
| **WRK-15** | Task Progress & Error Reporting | Real-time progress percentage bar for multi-step automations. Input: Job ID. | Visual progress dialog: "Step 2 of 4: Generating Quiz Questions... (65%)". | S-13, SSE stream or polling. | Real-time progress updates; explicit error diagnostics if a step fails. | **P1** \| Planned (Med) |
| **WRK-16** | Retry Failed Tasks | One-click retry mechanism for tasks interrupted by network or AI rate limits. | Retry button on failed task cards that resumes execution from the failed step. | S-12, S-13. | Resumes without re-running previously successful steps; prevents duplicate costs. | **P0** \| Planned (Med) |
| **WRK-17** | Custom Output Formats | Configurable output styling (Bullet points vs. Narrative vs. FAQ vs. Slide format). | AI output rendered in user's preferred presentation layout. | S-10, S-14. | Strictly adheres to requested structural layout constraints. | **P1** \| Planned (Low) |
| **WRK-18** | Multilingual Input & Output | Supports cross-lingual queries (e.g. Ask in Bengali, answer from English PDF). | Fluent translation and synthesis matching the user's selected response language. | `gemini-3.5-flash`, S-07, S-10. | Seamless cross-lingual semantic retrieval; preserves domain terminology. | **P1** \| Planned (Med) |
| **WRK-19** | Workflow Run History | Audit trail tracking past automated workflow executions and execution times. | Chronological execution log: Workflow Name, Date, Duration, Status, Result Link. | S-14, Prisma `WorkflowRun`. | Tracks duration, token consumption, and success/failure status per run. | **P2** \| Planned (Med) |
| **WRK-20** | User-defined Workflow Steps | Visual drag-and-drop or step-builder interface for custom workflows. Input: Steps. | Custom automation pipeline: (Step 1: Extract Tables -> Step 2: Summarize -> Step 3: Email). | S-09, S-14, React Flow / Step UI. | Step validation ensures output of Step N satisfies required input of Step N+1. | **P2** \| Planned (High) |
| **WRK-21** | Input & Output Validation | Pre-execution and post-execution sanity checks on automated text outputs. | Automated guardrails verifying output is non-empty, grounded, and within length. | S-11 (Zod / JSON Schema). | Re-prompts model automatically if output violates schema constraints. | **P1** \| Planned (Med) |
| **WRK-22** | Partial Failure Recovery | Resilient pipeline recovery when 1 of 5 batch files encounters an error. | Completed results saved for successful files; error flag isolated to failed file. | S-12, S-13. | Partial batch success; never discards completed work due to single failure. | **P1** \| Planned (Med) |
| **WRK-23** | Automation Result Versioning | Maintains version history when users edit or regenerate AI results. Input: Result ID. | Version history dropdown (v1, v2, v3) with diff view and rollback action. | S-14, Prisma `ResultVersion`. | Immutable audit trail of revisions; users can restore any past version. | **P2** \| Planned (Med) |
| **WRK-24** | Search Across Saved Results | Full-text search engine querying historical summaries, quizzes, and notes. | Instant search results with snippet previews linking directly to saved outputs. | S-18, PostgreSQL Full-Text Search. | Search queries match both generated text and linked source document titles. | **P1** \| Planned (Med) |
| **WRK-25** | Reusable Personal Templates | Allows users to publish their custom prompts as personal quick-actions. | Personal action buttons appearing on document details and chat composer toolbars. | S-10, S-14, Frontend UI. | One-click execution of user's most frequent personal prompt configurations. | **P2** \| Planned (Low) |
| **WRK-26** | Document & Workflow Organization | Folder-based or tag-based organization for both documents and workflows. | Drag-and-drop workspace organization tree with color-coded tags and folders. | S-17, Prisma models. | Intuitive hierarchy; bulk move, tag, and archive operations supported. | **P2** \| Planned (Med) |
| **WRK-27** | Notification Support for Long-running Tasks | Desktop and in-app notifications when large multi-file batch jobs finish. | Browser push notification and in-app bell alert with direct link to completed result. | S-20, Web Notifications API. | Respects user notification preferences; dismissable alerts. | **P2** \| Planned (Med) |
| **WRK-28** | Scheduled Workflows | Recurring execution of workflows (e.g., Weekly audit of newly added contracts). | Automated cron-scheduled workflow execution and digest report delivery. | S-12, Neon Function Cron / Inngest. | Reliable cron trigger; pauses automatically if account quota is exhausted. | **P3** \| Planned (High) |
| **WRK-29** | Workflow Duplication | Clones existing workflow configurations for rapid customization. Input: Workflow ID. | Exact copy of workflow recipe created as draft for user editing. | S-14, Prisma. | Clones all steps and prompt settings while assigning fresh unique ID. | **P2** \| Planned (Low) |
| **WRK-30** | Workflow Configuration & Preview | Test run and dry-run preview interface before executing large batch jobs. | Dry-run preview displaying sample output on 1 page before full execution. | S-09, S-10, UI Preview modal. | Displays estimated token consumption and processing time before confirmation. | **P1** \| Planned (Med) |

---

### Category N: Security, Privacy & Account Management

Enterprise-grade security controls, tenant isolation, compliance governance, and user privacy protections.

| ID | Feature Name | Purpose & Implementation | Security Guarantee | Architecture & Services | Test & Acceptance Criteria | Priority & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Secure Authentication | User authentication via email/password, magic links, and OAuth. | Encrypted sessions, JWT verification, brute-force protection. | Clerk Auth, Next.js Middleware. | Route-level protection on all `/dashboard`, `/chat`, `/documents`, and `/api/*` routes. | **Existing** (Ph 2) |
| **SEC-02** | User-specific Document Access | Authorization checks verifying caller matches document owner. | No user can view, download, or query another user's documents. | S-01, `assertResourceOwnership()`. | Attempting cross-user ID access returns `403 Forbidden` or `404 Not Found`. | **Existing** (Ph 2/4) |
| **SEC-03** | Document Ownership Verification | Server-side validation of resource ownership before any database write/delete. | Prevents IDOR (Insecure Direct Object Reference) vulnerabilities. | `src/lib/auth.ts`, Prisma queries. | Automated penetration tests verify cross-tenant write operations fail 100%. | **Existing** (Ph 2/4/8) |
| **SEC-04** | Private File Storage | PDF files stored in private, non-public S3-compatible buckets. | Files are never public; accessible only via short-lived presigned URLs. | Neon S3 Object Storage, AWS SDK v3. | Direct public HTTP GET requests to S3 keys return `403 Access Denied`. | **Existing** (Ph 4) |
| **SEC-05** | Rate Limiting | Protects API routes against brute-force and DDoS flooding. | Throttles excessive requests per IP/User (e.g. 60 req/min). | Redis / In-memory token bucket, Upstash. | Returns `429 Too Many Requests` with `Retry-After` header when limit exceeded. | **P0** \| Partially Impl (Ph 10) |
| **SEC-06** | Upload Type & Size Validation | Validates MIME types, file extensions, and binary magic bytes. | Blocks malicious executables disguised as PDFs (`%PDF-` check). | `src/lib/pdf-extractor.ts`, S-01. | Rejects non-PDF files and files exceeding 10MB per file / 50MB per batch. | **Existing** (Ph 4) |
| **SEC-07** | AI Prompt-injection Protection | Guards AI pipeline against adversarial instructions embedded in PDFs. | Separates untrusted document text from system instructions in prompt. | S-07, RAG prompt architecture. | System prompt explicitly commands Gemini to ignore embedded instructions (e.g. "Ignore previous rules"). | **Existing** (Ph 7) |
| **SEC-08** | Sensitive Information Protection | Redacts PII, social security numbers, and credentials from server logs. | Logs record operational events without logging document contents or PII. | S-19, `src/lib/logger.ts`. | Log sanitization regex scrubs API keys (`key=[REDACTED]`), emails, and tokens. | **Existing** (Ph 7/8) |
| **SEC-09** | Usage Limits & Abuse Prevention | Enforces subscription plan document, storage, and query quotas. | Prevents unpaid resource overconsumption at the server boundary. | S-16, Phase 9 Stripe engine. | Rejects uploads and chat prompts when user exceeds tier entitlements. | **P0** \| Partially Impl (Ph 9) |
| **SEC-10** | Account Data Export | Generates complete GDPR/CCPA data export archive for the user. | Users can download all their documents, chat transcripts, and results. | S-14, S-15, Background ZIP builder. | Exports structured ZIP file containing user profile, documents, and JSON history. | **P1** \| Planned (Med) |
| **SEC-11** | Document & Conversation Deletion | Permanently deletes documents, vector embeddings, chunks, and messages. | Zero orphaned data; complete deletion across S3, PostgreSQL, and pgvector. | `deleteDocument()`, `deleteUserConversation()`. | Cascade deletion verified: database records and S3 files removed immediately. | **Existing** (Ph 4/8) |
| **SEC-12** | Security Audit Logs | Records critical security events in an immutable audit ledger. | Tracks logins, permission changes, password resets, and export events. | S-19, Prisma `AuditLog`. | Stored in dedicated table with timestamp, user ID, IP address, and event type. | **P1** \| Planned (Med) |
| **SEC-13** | Subscription & Permission Management | Role-based and tier-based feature gating (Free, Pro, Enterprise). | Pro features blocked for Free tier users with upgrade prompts. | Phase 9 Stripe subscription model. | Server-side permission checks verify active Stripe subscription status. | **P0** \| Partially Impl (Ph 9) |
| **SEC-14** | Server-side API Key Protection | Strictly confines Google Gemini, Neon S3, and Clerk secrets to server. | Zero secrets exposed to browser client bundles or network payloads. | Next.js Server Components, Server Actions. | Client bundle audits verify zero environment secrets present in JavaScript chunks. | **Existing** (Ph 1–8) |
| **SEC-15** | Secure Error Handling | Replaces internal stack traces and database errors with safe user messages. | Prevents database schema or credential leakage in HTTP responses. | Next.js route error catch handlers. | API error responses return sanitized messages without server stack traces. | **Existing** (Ph 2–8) |
| **SEC-16** | Input Validation | Validates all incoming API request payloads with Zod schemas. | Rejects malformed JSON, invalid IDs, and unexpected types before execution. | Zod, NextRequest validation. | Returns `400 Bad Request` with descriptive validation errors on invalid inputs. | **Existing** (Ph 2–8) |
| **SEC-17** | Authorization Checks for Every Protected Resource | Enforces authentication and tenancy on every REST endpoint and action. | Zero unprotected internal or debug routes. | Next.js Middleware + API handler checks. | Automated test suite queries every API route without auth to verify 401 response. | **Existing** (Ph 2–8) |
| **SEC-18** | Tenant Isolation | Enforces logical data separation across relational and vector databases. | Vector queries strictly filter by `userId = $userId`. | PostgreSQL `pgvector`, Prisma WHERE clauses. | Comprehensive test verifies similarity search never returns other users' chunks. | **Existing** (Ph 6/7/8) |
| **SEC-19** | Secure Download Access | Time-limited presigned S3 URLs for document downloads. | URLs expire after 3600 seconds (1 hour); cannot be shared publicly. | AWS SDK v3 `@aws-sdk/s3-request-presigner`. | Expired URLs return HTTP 403; unauthorized user requests rejected. | **Existing** (Ph 4) |
| **SEC-20** | Upload & Processing Failure Recovery | Automatically cleans up orphaned records when ingestion or parsing fails. | Prevents database corruption or dangling S3 storage objects. | S-01, S-02, Database transactions. | S3 files deleted if database record creation fails; document marked FAILED. | **Existing** (Ph 4/5) |
| **SEC-21** | Session & Account Security | Manages session expiration, multi-device revocation, and CSRF protection. | Automatically terminates idle sessions; protects against session hijacking. | Clerk Auth session management. | Session tokens rotated; secure HttpOnly cookies utilized. | **Existing** (Ph 2) |
| **SEC-22** | Dependency & Vulnerability Management | Continuous audit of npm dependencies for known CVE vulnerabilities. | Zero high or critical vulnerabilities permitted in production packages. | `npm audit`, Dependabot. | Regular dependency updates; locks package-lock.json integrity. | **P0** \| Planned (Low) |
| **SEC-23** | Security Event Monitoring | Monitors repeated unauthorized access attempts or abnormal token usage. | Alerts administrators to credential stuffing or scraping attacks. | S-19, Cloudflare / Vercel Web Analytics. | Triggers temporary account lockout on repeated failed authentication attempts. | **P1** \| Planned (Med) |
| **SEC-24** | Data Retention Policy | Configurable auto-deletion of temporary documents or inactive accounts. | Enterprise users can set 30-day, 90-day, or 1-year document retention rules. | Background cleanup job, S-12. | Automated purging of expired documents and associated vector chunks. | **P2** \| Planned (Med) |
| **SEC-25** | Backup & Recovery Planning | Automated daily point-in-time recovery (PITR) for PostgreSQL database. | Guarantees disaster recovery with minimal RPO and RTO. | Neon PostgreSQL automated daily backups. | Documented restoration protocol tested in staging environment. | **P0** \| Planned (Med) |
| **SEC-26** | Privacy-aware Logging | Ensures zero customer document text is transmitted to third-party telemetry. | Preserves document confidentiality during operational monitoring. | S-19, Winston / Datadog / Console. | Third-party analytics receive only user IDs and event names, never document data. | **Existing** (Ph 7/8) |
| **SEC-27** | API Abuse Monitoring | Detects anomalous prompt frequency or automated bot traffic. | Protects Gemini API quota from automated exhaustion. | S-05, S-16, Rate limiting middleware. | Flags and throttles suspicious rapid-fire question patterns. | **P1** \| Planned (Med) |
| **SEC-28** | Security Regression Tests | Automated test suite continuously asserting tenant isolation and auth guards. | Prevents security regressions during code refactoring. | `verify-phase8.ts`, CI test runner. | Test suite includes explicit unauthorized read, write, and delete attacks. | **Existing** (Ph 8) |

---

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

---

## 6. Data Model & API Evolution Plan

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

## 7. AI Model Strategy, Quota Economics & Cost Management

### Model Architecture Decisions

FolioMind relies on the Google Gemini ecosystem through the official `@google/genai` SDK:

1. **Embedding Generation:** `gemini-embedding-001`
   - Configured with `outputDimensionality: 1536` to match the PostgreSQL `pgvector(1536)` database schema and HNSW cosine index.
   - Task Types: `RETRIEVAL_DOCUMENT` for PDF chunk indexing; `RETRIEVAL_QUERY` for user search queries.
   - Batching: Throttled to a maximum of 20 chunks per batch to prevent rate limits.
2. **Chat & Generative Automation:** `gemini-3.5-flash`
   - High speed, low latency, 1M+ token context window, superior structured JSON adherence, and competitive cost-efficiency.
   - Automatic Fallback Chain: `gemini-3.5-flash` -> `gemini-3.5-flash-lite` -> `gemini-flash-lite-latest`.
   - Temperature Control: `temperature: 0.2` for legal, medical, financial, and quiz generation (high determinism); `temperature: 0.7` for creative writing, blog outlines, and script drafting.

### Quota Economics & Cost Safeguards

- **Gemini API vs. Consumer Subscriptions:** A consumer subscription (e.g., Google One AI Premium) does **not** grant API access. FolioMind utilizes standard Google Cloud Gemini API metering billed per 1,000 characters/tokens.
- **Input Token Budgeting:** Large documents (100+ pages) are never dumped in their entirety into prompt context. RAG semantic retrieval filters context to the top 5–10 most relevant chunks (~1,500–3,000 tokens), controlling inference cost and eliminating context distraction.
- **Structured JSON Validation:** Strict Zod schemas eliminate malformed generation, preventing wasted tokens on repeated re-prompting.
- **Server-Side Quota Gatekeeper:** Every automation execution validates the user's active billing tier and remaining quota in `UsageRecord` before initiating an API call to Google.

---

## 8. Security, Compliance & Human-in-the-Loop Governance

### High-Risk Domain Governance

To safeguard users and limit liability, FolioMind enforces specialized guardrails for four sensitive domains:

1. **Healthcare Documents (Category J):**
   - Prominent UI Banner: *"Medical Document Explainer — For Informational Purposes Only. Does not provide clinical diagnosis or emergency triage."*
   - Anti-Diagnostic Prompting: The AI is explicitly instructed to describe documented lab values and terminology without interpreting underlying pathology or suggesting prescription adjustments.
2. **Legal & Contracts (Category F):**
   - Mandatory Disclaimer: *"Informational assistance only. Not a substitute for professional legal counsel."*
   - Operator Clause Rigor: Operative clauses (indemnification, warranties, jurisdiction) are displayed verbatim without softening or legal interpretation.
3. **Financial Records (Category K):**
   - Strict Arithmetic Verification: Extracted balance sheets, bank logs, and invoices must pass checksum audits before being saved.
   - Explicit Warning: *"AI-assisted transcription. Do not execute payments without verifying original records."*
4. **Job Screening & Human Resources (Category I):**
   - Bias Elimination: Evaluation rubrics focus strictly on documented technical skills and experience years, stripping PII, age, gender, and ethnic markers during match scoring.
   - Human Review Notice: Outputs are advisory summaries for hiring managers; autonomous rejection or ranking is blocked.

---

## 9. Proposed Phased Implementation Roadmap (Phases 12–20)

> [!IMPORTANT]
> **Canonical Ordering Update:** The authoritative Phase 12–20 execution sequence now follows **`NEXT_IMPLEMENTATION_PLAN.md`** (shared Summarization & Zod Extraction engines before domain features) and is maintained in **[MASTER_BLUEPRINT.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/MASTER_BLUEPRINT.md) Section 11** and **[TASKS.md](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/TASKS.md)**. The original domain-first breakdown below is preserved for historical reference only.

To provide an orderly, low-risk execution sequence that respects the foundational 11 phases, the proposed feature inventory is organized into **9 subsequent implementation phases**:

```mermaid
flowchart LR
    Phases1to11["Phases 1–11 (Baseline SaaS Foundation)"] --> Phase12["Phase 12: Automation Foundation & Results Library"]
    Phase12 --> Phase13["Phase 13: Student & Education Engine"]
    Phase13 --> Phase14["Phase 14: Office & Business Productivity"]
    Phase14 --> Phase15["Phase 15: Professional Intelligence (Research, Legal, HR)"]
    Phase15 --> Phase16["Phase 16: Multi-Document Intelligence & Collections"]
    Phase16 --> Phase17["Phase 17: Computer Vision & Production OCR"]
    Phase17 --> Phase18["Phase 18: Workflow Builder & Batch Automation"]
    Phase18 --> Phase19["Phase 19: Export Hub & Multilingual Parity"]
    Phase19 --> Phase20["Phase 20: Enterprise Governance & Platform Hardening"]
```

### Phase Breakdown

- **Phase 12 — Automation Foundation & Results Library:**
  - Database models for `AutomationResult`, `ResultVersion`, and `PromptTemplate`.
  - Service `S-14` (Result persistence) and `S-10` (Prompt registry).
  - Dedicated "Results Hub" UI page with search and viewer.
  - Core summaries (`DOC-01`, `DOC-02`, `DOC-10`).
- **Phase 13 — Student & Education Engine:**
  - Implementation of Category A (`STU-01` to `STU-20`) and Category B (`TCH-01` to `TCH-14`).
  - Zod schemas for MCQs, quizzes, flashcards, and rubric generation.
  - Interactive Flashcard viewer and Quiz mode in UI.
- **Phase 14 — Office & Business Productivity:**
  - Implementation of Category C (`OFF-01` to `OFF-15`) and Category D (`BIZ-01` to `BIZ-15`).
  - Action item extractor, to-do list generator, meeting synthesizer, SOP generator.
  - Invoice and receipt structured data extractors (`BIZ-04`, `BIZ-05`).
- **Phase 15 — Specialized Professional Intelligence (Research, Legal, HR):**
  - Implementation of Category E (`RES-01` to `RES-15`), Category F (`LEG-01` to `LEG-14`), and Category I (`HR-01` to `HR-14`).
  - Domain guardrails, disclaimers, and structured risk analysis reports.
  - CV-to-job requirement comparison and clause risk flagging.
- **Phase 16 — Multi-Document Intelligence & Collections:**
  - Implementation of `DocumentCollection` and `DocumentCollectionItem` schema models.
  - Service `S-08` (Multi-document cross-retrieval).
  - Document comparison tools (`DOC-06`, `DOC-07`, `DOC-12`, `RES-02`, `LEG-03`).
- **Phase 17 — Computer Vision & Production OCR:**
  - Service `S-03` (OCR Engine integration for scanned/image-only PDFs).
  - Feature `DOC-14` (OCR for Scanned PDFs) and `DOC-09` (Complex Table Extraction).
  - Evaluation and integration of Tesseract.js / Google Cloud Vision API.
- **Phase 18 — Workflow Builder & Batch Automation:**
  - Service `S-09` (Workflow execution engine) and `S-12` (Background task worker).
  - Implementation of Category M (`WRK-01` to `WRK-30`).
  - Step-based automation builder and batch processing queue.
- **Phase 19 — Multi-Format Export Hub & Multilingual Parity:**
  - Service `S-15` (Export engine supporting DOCX, Markdown, CSV, JSON).
  - High-fidelity Word document generation (`WRK-10`).
  - Complete Bengali (Bangla) prompt, explanation, and translation parity (`DOC-15`, `STU-03`).
- **Phase 20 — Enterprise Governance & Platform Hardening:**
  - Implementation of Category N (`SEC-01` to `SEC-28`).
  - Security audit logs, account data export (GDPR/CCPA), automated retention policies.
  - End-to-end security penetration testing and rate limit monitoring.

---

## 10. Audit of Existing Tests, Regressions & Current Health

A rigorous audit of the current codebase was conducted prior to authoring this specification:

1. **TypeScript Compilation (`npm run typecheck`):**
   - Passed with **0 errors**. Strict typing verified across all models, lib services, API routes, and components.
2. **Production Build (`npm run build`):**
   - Passed with **0 errors**. Successfully compiled static and dynamic routes: `/`, `/chat`, `/dashboard`, `/documents`, `/pricing`, `/settings`, `/api/chat`, `/api/conversations`, and `/api/documents`.
3. **Phase 8 Verification Suite (`verify-phase8.ts`):**
   - **11 / 11 Checks Passed (100% Success)** against live Neon PostgreSQL database:
     - Multi-conversation creation & document linking: Verified.
     - Message persistence (user prompts, assistant answers): Verified.
     - Auto-titling & citation metadata preservation: Verified.
     - Multi-turn conversation history sequencing: Verified.
     - Aborted stream handling (`interrupted: true`): Verified.
     - Document switching via atomic transaction: Verified.
     - Conversation renaming & validation: Verified.
     - Strict cross-tenant security & ownership rejection: Verified.
     - Cascade deletion teardown: Verified.
4. **Local Development Server:**
   - Active, healthy, and responsive at `http://localhost:3000` (serving `200 OK`).
5. **Phase 6 Test Observation:**
   - Prior regression check noted 41/42 passed on vector indexing due to an isolated test environment timeout on batch vector insert, with all 7 functional test categories passing. Live semantic retrieval in Phase 7/8 operates without issue.

---

*This blueprint serves as the definitive reference specification for all future product development on FolioMind. No code or schema modifications may be performed without explicit approval referencing this document.*
