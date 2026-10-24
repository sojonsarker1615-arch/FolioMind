import {
  DocumentItem,
  Conversation,
  UserUsage,
  PricingPlan,
  UserPreferences,
} from "@/types";

export const MOCK_USER: UserPreferences = {
  name: "Alex Mercer",
  email: "alex.mercer@enterprise.io",
  theme: "light",
  emailNotifications: true,
  weeklyDigest: false,
  usageAlerts: true,
};

export const MOCK_USAGE: UserUsage = {
  tier: "free",
  documentsUsed: 3,
  documentsLimit: 5,
  questionsUsed: 28,
  questionsLimit: 50,
  fileSizeLimitMB: 15,
  resetDate: "Nov 1, 2026",
};

export const MOCK_DOCUMENTS: DocumentItem[] = [
  {
    id: "doc-1",
    name: "Q3_2026_Global_Financial_Review.pdf",
    size: 4823449, // ~4.6 MB
    pageCount: 38,
    status: "ready",
    uploadedAt: "2026-10-10T14:32:00Z",
    extractedChunks: 142,
    summary:
      "Comprehensive analysis of quarterly operating revenue, EBITDA margins, international market expansion, and forward guidance for fiscal year 2027.",
  },
  {
    id: "doc-2",
    name: "AI_Safety_Governance_Framework_v2.pdf",
    size: 2145890, // ~2.0 MB
    pageCount: 24,
    status: "ready",
    uploadedAt: "2026-10-08T09:15:00Z",
    extractedChunks: 86,
    summary:
      "Enterprise guidelines on model alignment, data privacy guarantees, adversarial evaluation protocols, and human-in-the-loop oversight.",
  },
  {
    id: "doc-3",
    name: "Cloud_Infrastructure_SOC2_Audit_2026.pdf",
    size: 8945200, // ~8.5 MB
    pageCount: 62,
    status: "ready",
    uploadedAt: "2026-10-05T18:40:00Z",
    extractedChunks: 215,
    summary:
      "Independent Service Auditor's Report covering security, availability, processing integrity, and customer data encryption standards.",
  },
  {
    id: "doc-4",
    name: "B2B_SaaS_Master_Service_Agreement_Draft.pdf",
    size: 1523400, // ~1.4 MB
    pageCount: 18,
    status: "processing",
    uploadedAt: "2026-10-12T16:05:00Z",
    extractedChunks: 0,
    summary:
      "Standard client licensing contract with service level agreements (SLAs), indemnification, intellectual property warranties, and payment clauses.",
  },
  {
    id: "doc-5",
    name: "Legacy_Scanned_Patent_Filing_1998.pdf",
    size: 14205000, // ~13.5 MB
    pageCount: 45,
    status: "failed",
    uploadedAt: "2026-10-02T11:20:00Z",
    extractedChunks: 0,
    summary:
      "Scanned bitmap document failed optical text extraction. Requires higher-resolution OCR pipeline or clear text PDF.",
  },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    title: "Q3 Revenue Drivers & Guidance",
    documentId: "doc-1",
    documentName: "Q3_2026_Global_Financial_Review.pdf",
    createdAt: "2026-10-11T10:00:00Z",
    updatedAt: "2026-10-12T11:45:00Z",
    messageCount: 4,
    lastMessageSnippet:
      "Operating margins expanded to 28.4%, driven by cloud unit optimizations and enterprise expansion.",
    messages: [
      {
        id: "msg-1-1",
        conversationId: "conv-1",
        role: "user",
        content: "What were the primary revenue growth drivers and operating margins reported in Q3?",
        timestamp: "2026-10-11T10:00:00Z",
      },
      {
        id: "msg-1-2",
        conversationId: "conv-1",
        role: "assistant",
        isDemo: true,
        content: `Based on the financial disclosures in **Q3_2026_Global_Financial_Review.pdf**, the company recorded strong performance across core segments:

### Key Revenue Highlights
- **Total Net Revenue:** \$148.2 million, representing a **32% year-over-year increase** driven by enterprise platform adoption and sustained expansion in EMEA [Page 3].
- **Operating Margin Expansion:** GAAP operating margins improved to **28.4%** (up 420 basis points), primarily credited to automation in cloud workloads and higher gross profit contributions from subscription renewals [Page 7].
- **Net Dollar Retention:** Stood at **124%**, indicating steady account expansion among Fortune 500 customers [Page 12].

### Growth Drivers Breakdown
1. **Cloud & AI API Services:** Contributed \$68.5M (46.2% of total net revenue), representing an organic growth rate of 48% YoY [Page 7].
2. **Enterprise Subscriptions:** Generated \$59.2M, with 94 new large-enterprise agreements finalized in the quarter [Page 14].

> **Management Summary:** Forward guidance for Q4 projects revenue between \$160M and \$164M, maintaining an expected 30% full-year operating margin [Page 18].`,
        timestamp: "2026-10-11T10:01:15Z",
        citations: [
          {
            id: "cit-1",
            pageNumber: 3,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "Consolidated net revenue for the third quarter reached $148.2 million, reflecting 32.1% growth against Q3 FY25. Growth was accelerated by 41% expansion in EMEA corporate clients and strong subscription traction.",
            confidenceScore: 0.96,
          },
          {
            id: "cit-2",
            pageNumber: 7,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "GAAP operating income reached $42.1 million, producing an operating margin of 28.4%. Cloud infrastructure cost efficiencies achieved through automated cluster autoscaling delivered 210 bps of direct margin improvement.",
            confidenceScore: 0.94,
          },
          {
            id: "cit-3",
            pageNumber: 12,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "Net Dollar Retention Rate (NDRR) closed at 124% across cohorts with annualized contract values greater than $100k, reaffirming strong product-market fit and low client attrition (churn below 1.2%).",
            confidenceScore: 0.91,
          },
          {
            id: "cit-4",
            pageNumber: 18,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "For the fourth quarter of FY26, we expect total revenue between $160 million and $164 million, with operating margin anticipated to remain steady at or above 29.5%.",
            confidenceScore: 0.89,
          },
        ],
      },
      {
        id: "msg-1-3",
        conversationId: "conv-1",
        role: "user",
        content: "What risks or cost pressures were identified regarding supply chain and infrastructure?",
        timestamp: "2026-10-12T11:43:00Z",
      },
      {
        id: "msg-1-4",
        conversationId: "conv-1",
        role: "assistant",
        isDemo: true,
        content: `According to section 4 ("Risk Factors & Capital Allocation"), the report outlines two primary exposure areas:

- **GPU Cluster Procurement Costs:** Lead times for high-density compute clusters remained extended at 16–20 weeks, requiring advance capital commitments of \$18.5M [Page 22].
- **International Currency Headwinds:** Foreign exchange volatility across APAC shaved an estimated \$2.1M off reported dollar-denominated revenue [Page 25].

Management notes these were partially mitigated by multi-region cloud reserve contracts and pre-negotiated currency collars [Page 26].`,
        timestamp: "2026-10-12T11:44:10Z",
        citations: [
          {
            id: "cit-5",
            pageNumber: 22,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "Compute infrastructure procurement continues to experience component lead times ranging between 16 and 20 weeks. We have committed $18.5 million in forward hardware contracts to guarantee capacity for enterprise rollouts.",
            confidenceScore: 0.93,
          },
          {
            id: "cit-6",
            pageNumber: 25,
            documentId: "doc-1",
            documentName: "Q3_2026_Global_Financial_Review.pdf",
            snippet:
              "Adverse fluctuations in Japanese Yen and Euro exchange rates exerted a negative translation impact of approximately $2.1 million on net top-line performance.",
            confidenceScore: 0.9,
          },
        ],
      },
    ],
  },
  {
    id: "conv-2",
    title: "AI Governance & Oversight Protocols",
    documentId: "doc-2",
    documentName: "AI_Safety_Governance_Framework_v2.pdf",
    createdAt: "2026-10-09T14:20:00Z",
    updatedAt: "2026-10-09T15:10:00Z",
    messageCount: 2,
    lastMessageSnippet:
      "All high-risk autonomous workflows require two-party human approval and tamper-evident audit logging.",
    messages: [
      {
        id: "msg-2-1",
        conversationId: "conv-2",
        role: "user",
        content: "What are the required approval protocols for deploying high-risk autonomous agents?",
        timestamp: "2026-10-09T14:20:00Z",
      },
      {
        id: "msg-2-2",
        conversationId: "conv-2",
        role: "assistant",
        isDemo: true,
        content: `As specified in Section 3.2 ("Autonomous Agent Deployment Gates"), the governance policy mandates:

1. **Dual-Signoff Requirement:** Both the Engineering Lead and the appointed Data Privacy Officer must sign off on the risk matrix prior to production gateway access [Page 8].
2. **Adversarial Red-Teaming:** A minimum of 500 automated adversarial probe vectors covering prompt injection, data leakage, and jailbreaking must pass with zero critical vulnerabilities [Page 11].
3. **Continuous Audit Trails:** All prompt completions and retrieval sources must be logged in immutable, append-only cold storage for at least 365 days [Page 15].`,
        timestamp: "2026-10-09T14:21:40Z",
        citations: [
          {
            id: "cit-7",
            pageNumber: 8,
            documentId: "doc-2",
            documentName: "AI_Safety_Governance_Framework_v2.pdf",
            snippet:
              "High-risk agentic deployments (defined as services executing programmatic actions on client data) require dual cryptographically signed approvals from Engineering Director and Compliance Lead.",
            confidenceScore: 0.97,
          },
          {
            id: "cit-8",
            pageNumber: 11,
            documentId: "doc-2",
            documentName: "AI_Safety_Governance_Framework_v2.pdf",
            snippet:
              "Prior to staging promotion, systems must undergo automated fuzzing against the OWASP LLM Top 10 benchmark with zero unresolved Severity 1 or Severity 2 findings.",
            confidenceScore: 0.95,
          },
        ],
      },
    ],
  },
  {
    id: "conv-3",
    title: "SOC 2 Type II Encryption Policies",
    documentId: "doc-3",
    documentName: "Cloud_Infrastructure_SOC2_Audit_2026.pdf",
    createdAt: "2026-10-06T11:00:00Z",
    updatedAt: "2026-10-06T11:30:00Z",
    messageCount: 2,
    lastMessageSnippet:
      "Data at rest is secured with AES-256 GCM using AWS KMS customer managed keys with annual key rotation.",
    messages: [
      {
        id: "msg-3-1",
        conversationId: "conv-3",
        role: "user",
        content: "What encryption standards are validated for data at rest and in transit?",
        timestamp: "2026-10-06T11:00:00Z",
      },
      {
        id: "msg-3-2",
        conversationId: "conv-3",
        role: "assistant",
        isDemo: true,
        content: `Under Principle CC6.6 ("Protection of Information at Rest and in Transit"):

- **At Rest:** All relational databases, object stores, and vector indexes employ **AES-256 GCM** encryption using AWS KMS Customer Managed Keys (CMK) with automated 365-day rotation [Page 31].
- **In Transit:** Network communications enforce **TLS 1.3** across all external ingress endpoints and mutual TLS (mTLS) for inter-service cluster mesh communication [Page 34].
- **Key Management:** Cryptographic keys are isolated within FIPS 140-2 Level 3 certified hardware security modules [Page 38].`,
        timestamp: "2026-10-06T11:01:20Z",
        citations: [
          {
            id: "cit-9",
            pageNumber: 31,
            documentId: "doc-3",
            documentName: "Cloud_Infrastructure_SOC2_Audit_2026.pdf",
            snippet:
              "Auditors confirmed that all persistent data stores utilize AES-256 encryption. Key rotation policies were inspected and validated as operating effectively throughout the audit period.",
            confidenceScore: 0.98,
          },
        ],
      },
    ],
  },
];

export const MOCK_SUGGESTED_QUESTIONS: string[] = [
  "What were the primary revenue growth drivers and operating margins?",
  "What are the mandatory approval protocols before deploying AI agents?",
  "Summarize the data encryption standards verified in the SOC 2 report.",
  "What risks or supply chain delays are identified in the report?",
];

export const MOCK_PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Explorer",
    badge: "Current Demo Tier",
    description:
      "Ideal for individuals testing document-grounded AI questions and exploring citations.",
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      { name: "Up to 5 PDF documents", included: true },
      { name: "50 questions per month", included: true },
      { name: "Max 15 MB file size per document", included: true },
      { name: "Page-level citation previews", included: true },
      { name: "Standard processing speed", included: true },
      { name: "Persistent conversation history", included: true },
      { name: "Priority vector retrieval queue", included: false },
      { name: "OCR for scanned/bitmap documents", included: false },
      { name: "Multi-document batch queries", included: false },
    ],
    ctaText: "Current Plan",
    note: "Demo mode active — No credit card required",
  },
  {
    id: "pro",
    name: "Professional",
    badge: "Most Popular",
    description:
      "Designed for analysts, researchers, legal teams, and knowledge workers requiring high volume.",
    monthlyPrice: 20,
    annualPrice: 16, // $16/mo billed annually ($192/yr)
    isPopular: true,
    features: [
      { name: "Up to 100 PDF documents", included: true },
      { name: "Unlimited questions", included: true },
      { name: "Max 100 MB file size per document", included: true },
      { name: "Page-level citation previews & jump", included: true },
      { name: "High-speed parallel chunking", included: true },
      { name: "Persistent conversation history & export", included: true },
      { name: "Priority vector retrieval queue", included: true },
      { name: "OCR for scanned/bitmap documents", included: true },
      { name: "Multi-document batch queries", included: false },
    ],
    ctaText: "Upgrade to Pro (Demo)",
    note: "Demo upgrade simulation — Payments activated in Phase 9",
  },
  {
    id: "enterprise",
    name: "Enterprise Team",
    badge: "Scale & Security",
    description:
      "Dedicated infrastructure, tailored retrieval pipelines, SSO, and team-wide workspaces.",
    monthlyPrice: 99,
    annualPrice: 79,
    features: [
      { name: "Unlimited documents & storage", included: true },
      { name: "Unlimited questions & team seats", included: true },
      { name: "Up to 500 MB file size limit", included: true },
      { name: "Deep semantic reranking & citations", included: true },
      { name: "Dedicated Pinecone vector namespace", included: true },
      { name: "Team collaboration & role permissions", included: true },
      { name: "SOC 2 Type II & HIPAA compliance docs", included: true },
      { name: "Custom OCR & parsing fine-tuning", included: true },
      { name: "Dedicated 24/7 technical architect", included: true },
    ],
    ctaText: "Contact Enterprise (Demo)",
    note: "Demo contact modal — Contact sales simulation",
  },
];

export const MOCK_FAQS = [
  {
    question: "How does FolioMind generate evidence-based answers?",
    answer:
      "When you ask a question, FolioMind scans your document chunks using high-dimensional vector embeddings to find the most mathematically relevant passages. It passes those exact excerpts along with your prompt to the AI, ensuring answers cite real pages rather than hallucinating facts.",
  },
  {
    question: "How accurate are the page-level citations?",
    answer:
      "Every chunk retains the exact page boundary and structural metadata extracted from your PDF during ingestion. When a passage is selected as evidence, FolioMind creates a clickable citation tag referencing that page number and excerpt.",
  },
  {
    question: "Is my document data private and secure?",
    answer:
      "Yes. Documents are strictly scoped to your authenticated account. Vector embeddings and text chunks are isolated in tenant-specific namespaces and never used for public AI model training.",
  },
  {
    question: "What happens when I reach the Free plan document limit?",
    answer:
      "On the Free tier you can manage up to 5 documents. When you hit the limit, you can delete older documents to free up space or upgrade to the Professional plan for expanded capacity.",
  },
  {
    question: "Are payments live in this version of the application?",
    answer:
      "No. Phase 1 is a frontend preview and foundation. Real payment processing via Stripe Checkout and webhooks will be introduced in Phase 9.",
  },
];
