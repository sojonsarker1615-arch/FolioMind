# Project Vision & Architecture

## Project Vision
A secure, scalable, AI-powered platform that enables users to upload PDF documents, ask questions in natural language, receive evidence-based answers with page citations, and manage their documents and conversations through a subscription-based SaaS application.

## Recommended Architecture

- **User Interface:** Next.js, TypeScript, Tailwind CSS, shadcn/ui
- **Application & Security Layer:** Clerk (Auth), Server APIs, Rate Limits
- **Relational Database:** PostgreSQL (Neon/Supabase) for users, chats, and subscriptions
- **File Storage:** UploadThing or AWS S3 for PDF documents
- **Document Pipeline:** PDF Extraction → Chunking → Embeddings → Indexing
- **Vector Database:** Pinecone for semantic retrieval
- **AI Engine:** OpenAI (Embeddings and Chat Models)
- **Streaming RAG Response:** Vercel AI SDK (Answer + Page Citations → Saved Chat)
- **Payments & Hosting:** Stripe (Billing), Vercel (Hosting), Background Jobs (for long-running PDF processing)

---

## Part 1: Foundation & Infrastructure (Phases 1-4)

### Phase 1 — Project Foundation & UI/UX
**Goal:** Establish a clean, consistent, and responsive application foundation.

- Initialize a Next.js project using App Router, TypeScript, and Tailwind CSS.
- Install and configure shadcn/ui.
- Establish a consistent design system (typography, colors, spacing, icons).
- Create the core application layout, navigation, buttons, cards, forms, dialogs, and notifications.
- Build core pages: Landing page, Dashboard, Document library, PDF chat workspace, Pricing page, and Settings page.
- Implement responsive layouts for desktop, tablet, and mobile.
- Add loading states, empty states, error states, and accessible UI controls.

**Deliverable:** A polished, navigable frontend with reusable components and consistent design.

---

### Phase 2 — Authentication & Access Control
**Goal:** Implement secure user identity and protected application routes.

- Integrate Clerk authentication.
- Configure Google and GitHub OAuth sign-in.
- Implement sign-up, sign-in, sign-out, and account management.
- Protect dashboard, document, and chat routes.
- Enforce authentication and authorization on every protected server action and API endpoint.
- Ensure users can access only their own documents, chats, and account data.

**Deliverable:** A working authentication system with server-enforced access control.

---

### Phase 3 — Database Architecture
**Goal:** Establish a reliable relational data layer.

- Set up PostgreSQL using Neon or Supabase and integrate Prisma ORM.
- Define relational models for: User, Document, Conversation, Message, Subscription, and UsageRecord.
- Store document metadata, processing status, ownership, and storage references.
- Store chat messages, timestamps, token usage, and relevant citations.
- Configure database migrations, indexes, constraints, and appropriate deletion behavior.
- Keep subscription and usage records consistent with authenticated users.

**Deliverable:** A structured, migration-managed database ready for application features.

---

### Phase 4 — PDF Upload & Storage
**Goal:** Build a secure and reliable document ingestion system.

- Integrate UploadThing or an S3-compatible storage service.
- Build a drag-and-drop PDF uploader.
- Validate file type, size, and upload permissions on the server.
- Display upload progress and processing status.
- Create a document record for every successful upload.
- Handle failed uploads, duplicate requests, and cleanup of orphaned files.
- Enforce free-plan document limits on the server.

**Deliverable:** Users can upload, view, and manage their own PDF documents.

---

## Part 2: Core AI Pipeline & RAG Engine (Phases 5-8)

### Phase 5 — PDF Processing Pipeline
**Goal:** Transform uploaded PDFs into searchable document content.

- Retrieve the uploaded file securely on the server.
- Extract text using a compatible PDF parser or LangChain document loader.
- Preserve page numbers and useful document metadata.
- Detect empty or unsupported documents (add optional OCR for scanned PDFs).
- Split text into chunks using RecursiveCharacterTextSplitter.
- Configure chunk size and overlap through testing.
- Generate embeddings using the selected OpenAI embedding model.
- Store the chunks and metadata in Pinecone.
- Track processing states, retries, and failures.

**Deliverable:** A reliable pipeline transforming PDFs into searchable, page-aware chunks.

---

### Phase 6 — Vector Database & Retrieval
**Goal:** Retrieve the most relevant PDF passages for each question.

- Create a Pinecone index with the correct embedding dimension and similarity metric.
- Associate every vector with the correct user, document, and page metadata.
- Implement semantic similarity search.
- Filter retrieval results strictly by authorized user and selected document.
- Tune retrieval parameters and evaluate relevance (add metadata filtering/reranking if needed).
- Handle empty results and irrelevant questions gracefully.

**Deliverable:** A document-aware retrieval engine that securely finds relevant passages.

---

### Phase 7 — AI Chat & RAG Engine
**Goal:** Generate grounded, useful answers from retrieved document content.

- Build the chat interface with message history and conversation navigation.
- Embed each user question and retrieve relevant chunks from Pinecone.
- Construct a controlled prompt containing the question and retrieved evidence.
- Generate answers using the selected OpenAI chat model.
- Instruct the model to acknowledge missing evidence rather than invent facts (hallucination prevention).
- Include page-level citations linked to the source PDF.
- Implement streaming responses with Vercel AI SDK.
- Handle rate limits, model errors, timeouts, empty retrievals, and untrusted input (prompt-injection risks).

**Deliverable:** A functional RAG chatbot that streams grounded answers with citations.

---

### Phase 8 — Persistent Conversations & Document Management
**Goal:** Provide a complete, manageable user workspace.

- Persist conversations and messages using Prisma.
- Restore conversation history after page reloads.
- Support creating, renaming, and deleting conversations.
- Display document lists, processing statuses, and upload dates.
- Allow users to select specific document(s) to query.
- Implement secure document deletion (including associated vectors and storage files).
- Keep citations connected to their original documents and page numbers.

**Deliverable:** A persistent workspace with manageable conversations and traceable answers.

---

## Part 3: Business Logic, Security & Launch (Phases 9-11)

### Phase 9 — Usage Limits & Subscription Management
**Goal:** Introduce a fair and enforceable free-to-paid upgrade system.

- Define configurable Free and Pro plans (e.g., limits for uploads, file size, AI usage).
- Enforce quotas on the server using atomic/transaction-safe operations.
- Display remaining usage in the dashboard.
- Implement upgrade prompts and a pricing page.
- Integrate Stripe Checkout and verify Stripe webhook signatures on the server.
- Handle duplicate events, renewals, cancellations, and payment failures.
- Update subscription entitlements strictly from server-side payment events (prevent API bypass).

**Deliverable:** A reliable SaaS foundation with secure usage enforcement and payment handling.

---

### Phase 10 — Security, Testing & Quality Assurance
**Goal:** Prepare the application for real users.

- Validate API inputs and sanitize user-controlled data.
- Verify authentication, document ownership, and authorization at every boundary.
- Keep API keys/secrets out of client bundles and version control.
- Configure rate limiting and abuse prevention.
- Add automated tests for core utilities, APIs, and user workflows.
- Test edge cases (upload failures, malformed PDFs, model failures, cross-user access attempts).
- Test payment webhooks using Stripe's test environment.
- Run TypeScript checks, linting, production builds, and dependency checks.

**Deliverable:** A secure, tested application with active error reporting and monitoring.

---

### Phase 11 — Deployment & Production Launch
**Goal:** Launch a scalable, maintainable application.

- Deploy the Next.js application to Vercel.
- Configure production environment variables and database connectivity.
- Apply Prisma migrations safely.
- Configure auth callback URLs, storage permissions, and webhook endpoints.
- Verify external integrations (Stripe, OpenAI, Pinecone, UploadThing) in production.
- Test the complete end-to-end user journey.
- Configure a custom domain and basic SEO metadata.
- Document setup, deployment, and troubleshooting procedures.

**Deliverable:** A deployed, production-ready FolioMind application.
