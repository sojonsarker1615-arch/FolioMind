# FolioMind — Production Deployment Guide & Operational Manual

This document provides step-by-step instructions for deploying FolioMind to production, configuring cloud services, managing database migrations safely, and conducting post-deployment verification.

---

## 1. Production Architecture Overview

FolioMind is built on an enterprise-ready serverless SaaS architecture:

- **Hosting & Edge Delivery:** [Vercel](https://vercel.com) (Next.js 15 App Router with Edge Middleware and Node.js Serverless Functions).
- **Authentication & User Identity:** [Clerk](https://clerk.com) (JWT session validation, social OAuth, multi-factor authentication).
- **Relational & Vector Database:** [Neon PostgreSQL](https://neon.tech) (PostgreSQL 16 with `pgvector` extension and HNSW cosine similarity indexing).
- **Object Storage:** Neon Object Storage or AWS S3 / Cloudflare R2 (private, S3-compatible pre-signed document storage).
- **AI & Retrieval-Augmented Generation (RAG):** Google Gemini 2.5/3.5 Flash (`@google/genai`) and `gemini-embedding-001` (1536-dimensional Matryoshka Representation Learning embeddings).
- **Subscription Billing:** [Stripe](https://stripe.com) (Stripe Checkout Sessions, Customer Billing Portal, and HMAC-signed webhook synchronization).
- **Security & Throttling:** Built-in sliding-window rate limiting, HTTP security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options), secret redaction, and strict server-side tenant isolation.

---

## 2. Pre-Deployment Readiness Checklist

Before triggering production deployment, verify that the following checks pass locally:

- [x] **TypeScript Validation:** `npm run typecheck` passes with 0 errors.
- [x] **Production Build:** `npm run build` compiles with 0 errors.
- [x] **Security Suite:** `npx tsx verify-phase10-security.ts` passes 45/45 checks.
- [x] **Billing Suite:** `npx tsx verify-phase9-billing.ts` passes 20/20 checks.
- [x] **Quota Suite:** `npx tsx verify-phase9-quotas.ts` passes 28/28 checks.
- [x] **Relational / Chat Suite:** `npx tsx verify-phase8.ts` passes 11/11 checks.
- [x] **Secret Audit:** `.env` and `.env*.local` are strictly excluded in `.gitignore`.
- [x] **Client Bundle Audit:** Zero API keys or secrets in `.next/static/` client chunks.

---

## 3. Production Environment Variables Reference

Configure the following environment variables in your hosting provider's project settings (e.g., **Vercel Dashboard -> Project Settings -> Environment Variables**).

> **CRITICAL SECURITY RULE:** Never commit production keys to Git or print them in build logs. Only configure them via the hosting provider's encrypted dashboard.

### A. Authentication (Clerk)
| Variable Name | Environment | Purpose / Source |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production | Clerk Dashboard -> API Keys -> Publishable Key (`pk_live_...` or `pk_test_...`) |
| `CLERK_SECRET_KEY` | Production | Clerk Dashboard -> API Keys -> Secret Key (`sk_live_...` or `sk_test_...`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Production | Set to `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Production | Set to `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Production | Set to `/dashboard` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Production | Set to `/dashboard` |

### B. Database (Neon PostgreSQL with pgvector)
| Variable Name | Environment | Purpose / Source |
| :--- | :--- | :--- |
| `DATABASE_URL` | Production | Neon Console -> Connection Details -> **Pooled connection** string (port 6543, pgbouncer enabled) |
| `DIRECT_URL` | Production | Neon Console -> Connection Details -> **Direct connection** string (port 5432, used by Prisma migrations) |

### C. Private Object Storage (Neon / AWS S3 / Cloudflare R2)
| Variable Name | Environment | Purpose / Source |
| :--- | :--- | :--- |
| `S3_BUCKET_NAME` | Production | Name of your private cloud storage bucket (e.g. `foliomind-production-docs`) |
| `AWS_REGION` | Production | AWS region or Neon storage region (e.g. `us-east-2`) |
| `AWS_ACCESS_KEY_ID` | Production | Storage access key ID |
| `AWS_SECRET_ACCESS_KEY` | Production | Storage secret access key |
| `AWS_ENDPOINT_URL_S3` | Production | *(Optional for AWS S3)* Required for Neon Object Storage, MinIO, or Cloudflare R2 |
| `MAX_FILE_SIZE_MB` | Production | Maximum allowed per-file upload size in megabytes (Default: `10`) |

### D. Google Gemini AI & Embeddings
| Variable Name | Environment | Purpose / Source |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Production | Google AI Studio -> API Keys (`AIza...`) |
| `GEMINI_EMBEDDING_MODEL` | Production | Set to `gemini-embedding-001` (1536-dimensional MRL embeddings) |
| `GEMINI_CHAT_MODEL` | Production | Set to `gemini-3.5-flash` |

### E. Subscription Billing (Stripe)
| Variable Name | Environment | Purpose / Source |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Production | Canonical public HTTPS URL of your deployment (e.g. `https://foliomind.com` or `https://foliomind.vercel.app`) |
| `STRIPE_SECRET_KEY` | Production | Stripe Dashboard -> Developers -> API keys (`sk_live_...` or `sk_test_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Production | Stripe Dashboard -> Developers -> API keys (`pk_live_...` or `pk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Production | Stripe Dashboard -> Developers -> Webhooks -> Signing secret (`whsec_...`) |
| `STRIPE_PRICE_PRO_MONTHLY` | Production | Stripe Dashboard -> Products -> Professional Monthly Price ID (`price_...`) |
| `STRIPE_PRICE_PRO_ANNUAL` | Production | Stripe Dashboard -> Products -> Professional Annual Price ID (`price_...`) |

---

## 4. Step-by-Step Vercel Deployment

### Method 1: Git-Connected Automated Deployment (Recommended)

1. **Initialize Git Repository (if not already initialized):**
   ```bash
   git init
   git add .
   git commit -m "feat: complete FolioMind MVP ready for production"
   ```
2. **Push to GitHub / GitLab / Bitbucket:**
   ```bash
   git remote add origin https://github.com/<your-username>/foliomind.git
   git branch -M main
   git push -u origin main
   ```
3. **Import Project into Vercel:**
   - Log into [Vercel](https://vercel.com).
   - Click **Add New...** -> **Project**.
   - Select your `foliomind` repository.
   - Framework Preset: **Next.js** (detected automatically).
   - Root Directory: `./`.
   - Build Command: `next build` (Prisma generates automatically via `postinstall`).
   - Output Directory: `.next`.
4. **Configure Environment Variables:**
   - In the **Environment Variables** panel, add all production variables listed in Section 3.
5. **Deploy:**
   - Click **Deploy**. Vercel will build and deploy the application to a production URL (e.g. `https://foliomind.vercel.app`).

---

### Method 2: Vercel CLI Direct Deployment

If you prefer to deploy directly from the local terminal using the Vercel CLI:

1. **Authenticate Vercel CLI:**
   ```bash
   npx vercel login
   ```
   Follow the browser prompt to authorize your Vercel account.
2. **Link the Project:**
   ```bash
   npx vercel link
   ```
3. **Push Environment Variables:**
   Add required production environment variables using the CLI:
   ```bash
   npx vercel env add GEMINI_API_KEY production
   npx vercel env add DATABASE_URL production
   # Repeat for all required production variables
   ```
4. **Deploy to Production:**
   ```bash
   npx vercel --prod
   ```

---

## 5. Production Database & Storage Setup

### Neon PostgreSQL Setup
1. In the Neon Console, verify that your production branch is active.
2. The `vector` extension is safe and automatically verified on startup by [`src/lib/vector-store.ts`](file:///c:/Users/Sojon%20Sarker/Desktop/docuchat-ai/src/lib/vector-store.ts):
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   CREATE INDEX IF NOT EXISTS "document_chunks_embedding_hnsw_idx" ON "document_chunks" USING hnsw ("embedding" vector_cosine_ops);
   ```
3. **Safe Schema Synchronization:**
   Run Prisma schema synchronization against the production database:
   ```bash
   npx prisma db push
   ```
   > **SAFETY RULE:** Never run `prisma migrate reset` in production, as it deletes existing data. `prisma db push` safely applies additive schema changes without dropping tables.

### S3 Storage Bucket Permissions
1. Ensure your S3 bucket (or Neon Object Storage bucket) is configured for **private access**.
2. Objects must **never** be publicly readable. All document downloads in FolioMind are served via expiring pre-signed URLs generated by `src/lib/storage.ts`.
3. Configure CORS on your S3 bucket if direct client uploads are used in the future:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
       "AllowedOrigins": ["https://foliomind.com", "https://*.vercel.app"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```

---

## 6. Authentication & External Service Configuration

### Clerk Production Settings
1. In the [Clerk Dashboard](https://dashboard.clerk.com), select your production application.
2. Under **Configure -> Paths**, set:
   - Sign-in path: `/sign-in`
   - Sign-up path: `/sign-up`
   - After sign-in path: `/dashboard`
   - After sign-up path: `/dashboard`
3. Under **Configure -> Domains & Allowed Origins**, add:
   - Your production domain: `https://foliomind.vercel.app` (and custom domain if configured).

### Stripe Webhook Configuration
1. In the [Stripe Dashboard](https://dashboard.stripe.com), go to **Developers -> Webhooks**.
2. Click **Add destination / endpoint**.
3. Set the Endpoint URL to: `https://<your-production-domain>/api/stripe/webhook`
4. Select the events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the **Signing secret** (`whsec_...`) and save it as `STRIPE_WEBHOOK_SECRET` in your Vercel Environment Variables.

---

## 7. Post-Deployment Verification Checklist

Once the production deployment is live, perform this end-to-end user verification:

1. [ ] **Public Landing Page:** Load `https://<domain>` over HTTPS. Verify responsive layout, pricing cards, and navigation.
2. [ ] **User Registration & Login:** Create a new test user account via Clerk. Confirm redirection to `/dashboard`.
3. [ ] **Dashboard Metrics:** Confirm metrics display zero initial documents, 0 questions asked, and Free Explorer quota bar (0/20 Docs, 0/50 MB).
4. [ ] **PDF Upload & Storage:**
   - Upload a test PDF file (under 10MB).
   - Confirm upload succeeds and file is stored securely in S3.
5. [ ] **Text Extraction & Vector Indexing:**
   - Click "Process" or verify automatic text processing.
   - Confirm status transitions from `PENDING` -> `PROCESSING` -> `READY`.
   - Inspect chunk count and verify 1536-dimensional embeddings were saved.
6. [ ] **AI Chat & Grounded Citations:**
   - Open `/chat` with the processed document.
   - Submit a question about the document content.
   - Verify streamed response arrives with interactive `[Page X]` citation tags.
   - Click citation tag to verify citation modal shows verified source text.
7. [ ] **Tenant Isolation Guard:**
   - Log in with a second test user account in an Incognito window.
   - Confirm User B cannot view, search, or access User A's uploaded documents or chat threads.
8. [ ] **Rate Limiting & Security Headers:**
   - Inspect response headers in browser DevTools: verify `Content-Security-Policy`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, and private `Cache-Control`.
   - Rapidly submit queries: verify HTTP 429 rate limit error when threshold is exceeded.
9. [ ] **Quota Enforcement:**
   - Confirm question counter increments in `/dashboard` and `/settings`.
   - Confirm attempt to upload more than 20 documents is gracefully rejected with clear explanation.
10. [ ] **Billing Portal & Checkout:**
    - Navigate to `/pricing`. Click **Upgrade to Professional**.
    - If Stripe test keys are configured, confirm checkout session opens with correct $20/month line item.
    - If Stripe keys are not yet configured, confirm graceful configuration modal opens without 500 error.

---

## 8. Ongoing Costs, Free-Tier Limits & Scaling

| Service | Free-Tier Limits | Scaling / Upgrade Threshold | Estimated Cost Beyond Free |
| :--- | :--- | :--- | :--- |
| **Vercel** | 100GB bandwidth, 1,000,000 Edge invocations/mo, 100GB-hours serverless execution | Upgrade to Vercel Pro ($20/user/mo) if execution exceeds 100GB-hrs or timeout > 60s needed | $20 / month |
| **Neon PostgreSQL** | 0.5 GB storage, 1 compute project, scale-to-zero | Scale compute as concurrent traffic exceeds 50 req/s | ~$19 / month (Launch plan) |
| **Google Gemini API** | 15 RPM / 1,500 RPD for free tier | Enable Pay-as-you-go billing in Google AI Studio | ~$0.15 / 1M input tokens, ~$0.60 / 1M output tokens |
| **Clerk Auth** | 10,000 monthly active users (MAUs) free | Scale to Pro ($25/mo) if MAU exceeds 10,000 or custom SAML needed | $0.02 / additional MAU |
| **Cloud Storage** | 5GB free (AWS / Neon / Cloudflare R2: 10GB free) | Standard object storage rates apply after free tier | ~$0.015 / GB / month |
| **Stripe** | Zero monthly fee | Pay-as-you-go per transaction | 2.9% + $0.30 per successful charge |

---

## 9. Rollback & Disaster Recovery Procedures

1. **Instant Vercel Rollback:**
   - In Vercel Dashboard -> **Deployments**, locate the last known healthy deployment.
   - Click the three dots (`...`) -> **Promote to Production**. Vercel routes 100% of traffic to the prior deployment instantaneously without rebuilding.
2. **Database Point-in-Time Restore (Neon):**
   - Neon maintains continuous write-ahead log (WAL) archiving.
   - In the Neon Console -> **Branches**, create a restore branch from any exact timestamp within the last 7 days.
   - Update `DATABASE_URL` in Vercel to point to the restored branch if emergency data recovery is required.
