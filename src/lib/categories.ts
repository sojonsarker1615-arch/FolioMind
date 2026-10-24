import * as React from "react";
import {
  GraduationCap,
  BookOpen,
  Briefcase,
  BarChart3,
  Search,
  Scale,
  Code2,
  Sparkles,
  Users,
  Stethoscope,
  FileSpreadsheet,
  FileText,
  Cpu,
  ShieldCheck,
} from "lucide-react";

export interface CategoryConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  icon: React.ElementType;
  badgeVariant: "default" | "secondary" | "outline" | "success" | "info" | "warning";
  statusText: string;
  accent: {
    bg: string;
    text: string;
    border: string;
    pillBg: string;
    hoverBorder: string;
  };
  disclaimer?: string;
  examplePrompts: string[];
}

export const ALL_CATEGORIES: CategoryConfig[] = [
  {
    id: "cat-1",
    slug: "student-exam",
    name: "Student & Exam Assistant",
    tagline: "Academic Study & Examination Preparation",
    shortDescription: "Syllabi, textbook Q&A, chapter notes, and exam revision with verified page citations.",
    fullDescription: "Master coursework, synthesize textbook chapters, and review difficult concepts with traceable page-level evidence.",
    icon: GraduationCap,
    badgeVariant: "info",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-blue-50 dark:bg-blue-950/50",
      text: "text-blue-600 dark:text-blue-400",
      border: "border-blue-200 dark:border-blue-900",
      pillBg: "bg-blue-100/70 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
      hoverBorder: "hover:border-blue-400 dark:hover:border-blue-700",
    },
    examplePrompts: [
      "Create comprehensive study notes summarizing the core concepts in this document.",
      "Generate 5 practice multiple-choice questions with answer explanations and citations.",
      "Explain the most complex concept in simple, step-by-step terms with page citations.",
      "Extract all key definitions, formulas, and terminology into a structured revision table.",
    ],
  },
  {
    id: "cat-2",
    slug: "teacher-education",
    name: "Teacher & Education Assistant",
    tagline: "Curriculum Planning & Classroom Discussion",
    shortDescription: "Curriculum analysis, discussion prompts, reading guides, and rubric-aligned materials.",
    fullDescription: "Structure lesson plans, build rubric-aligned reading guides, and craft conceptual discussion prompts from course PDFs.",
    icon: BookOpen,
    badgeVariant: "info",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-sky-50 dark:bg-sky-950/50",
      text: "text-sky-600 dark:text-sky-400",
      border: "border-sky-200 dark:border-sky-900",
      pillBg: "bg-sky-100/70 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
      hoverBorder: "hover:border-sky-400 dark:hover:border-sky-700",
    },
    examplePrompts: [
      "Generate a structured lesson plan outline based on the material in this PDF.",
      "Create 4 classroom discussion prompts that encourage critical thinking.",
      "Identify the primary learning objectives and expected student competencies.",
      "Build a 10-question reading comprehension quiz citing specific pages.",
    ],
  },
  {
    id: "cat-3",
    slug: "office-productivity",
    name: "Office & Employee Productivity",
    tagline: "Corporate Policies & Executive Briefings",
    shortDescription: "Internal company policies, handbook queries, meeting notes, and executive summaries.",
    fullDescription: "Navigate corporate policies, extract meeting action items, and synthesize operational procedures in seconds.",
    icon: Briefcase,
    badgeVariant: "secondary",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-slate-100 dark:bg-slate-800",
      text: "text-slate-700 dark:text-slate-300",
      border: "border-slate-200 dark:border-slate-700",
      pillBg: "bg-slate-200/70 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
      hoverBorder: "hover:border-slate-400 dark:hover:border-slate-500",
    },
    examplePrompts: [
      "Summarize the primary policy guidelines and employee requirements.",
      "Extract all actionable tasks, deliverables, and designated deadlines.",
      "What are the standard operating procedures described in this document?",
      "Draft a concise executive email briefing covering the key takeaways.",
    ],
  },
  {
    id: "cat-4",
    slug: "business-entrepreneur",
    name: "Business & Entrepreneur Assistant",
    tagline: "Pitch Decks, Market Analysis & Proposals",
    shortDescription: "Pitch decks, quarterly updates, vendor proposals, and market analysis with verified numbers.",
    fullDescription: "Evaluate investor prospectuses, review vendor proposals, and verify financial metrics with grounded evidence.",
    icon: BarChart3,
    badgeVariant: "success",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-emerald-50 dark:bg-emerald-950/50",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-emerald-200 dark:border-emerald-900",
      pillBg: "bg-emerald-100/70 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
      hoverBorder: "hover:border-emerald-400 dark:hover:border-emerald-700",
    },
    examplePrompts: [
      "What were the primary revenue drivers and operating margins in Q3?",
      "Summarize the value proposition, target market, and growth strategy.",
      "Identify potential business risks, competitive threats, and market assumptions.",
      "Extract key financial milestones and projected performance metrics.",
    ],
  },
  {
    id: "cat-5",
    slug: "research-academic",
    name: "Research & Academic Assistant",
    tagline: "Scientific Literature & Methodology Analysis",
    shortDescription: "Multi-page scientific papers, experimental methodologies, and referenced data tables.",
    fullDescription: "Deconstruct peer-reviewed journal papers, examine experimental methodologies, and trace cited data tables.",
    icon: Search,
    badgeVariant: "info",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-violet-50 dark:bg-violet-950/50",
      text: "text-violet-600 dark:text-violet-400",
      border: "border-violet-200 dark:border-violet-900",
      pillBg: "bg-violet-100/70 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
      hoverBorder: "hover:border-violet-400 dark:hover:border-violet-700",
    },
    examplePrompts: [
      "Summarize the research methodology, sample size, and control variables.",
      "What were the primary empirical findings and statistical significance values?",
      "Extract and explain the key data tables and experimental charts.",
      "What limitations and future research directions do the authors acknowledge?",
    ],
  },
  {
    id: "cat-6",
    slug: "legal-contract",
    name: "Legal & Contract Assistant",
    tagline: "Commercial Agreements & Clause Analysis",
    shortDescription: "Commercial agreements, liability caps, dispute venue, and termination notice rules.",
    fullDescription: "Locate indemnity covenants, termination notice periods, governing law terms, and liability caps across commercial agreements.",
    icon: Scale,
    badgeVariant: "warning",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-amber-50 dark:bg-amber-950/50",
      text: "text-amber-600 dark:text-amber-400",
      border: "border-amber-200 dark:border-amber-900",
      pillBg: "bg-amber-100/70 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
      hoverBorder: "hover:border-amber-400 dark:hover:border-amber-700",
    },
    disclaimer: "Informational document analysis only. FolioMind is an AI assistant, not an attorney, and does not provide formal legal advice or contract execution counseling.",
    examplePrompts: [
      "What are the aggregate liability caps and excluded damages in this agreement?",
      "Summarize the termination for convenience notice periods and cure provisions.",
      "What are the governing law, dispute resolution venue, and arbitration rules?",
      "Identify all indemnification obligations, confidentiality terms, and warranties.",
    ],
  },
  {
    id: "cat-7",
    slug: "developer-it",
    name: "Developer & IT Assistant",
    tagline: "API Specs, Cloud Architecture & Technical RFCs",
    shortDescription: "API specifications, SDK documentation, token protocols, and architecture manuals.",
    fullDescription: "Query system architecture specs, SDK documentation, token protocols, and error response standards with exact page references.",
    icon: Code2,
    badgeVariant: "info",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-cyan-50 dark:bg-cyan-950/50",
      text: "text-cyan-600 dark:text-cyan-400",
      border: "border-cyan-200 dark:border-cyan-900",
      pillBg: "bg-cyan-100/70 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
      hoverBorder: "hover:border-cyan-400 dark:hover:border-cyan-700",
    },
    examplePrompts: [
      "Explain the authentication flow, token expiration, and header requirements.",
      "What are the rate limit thresholds, error codes, and retry strategies?",
      "Summarize the architecture components and data flow described in this spec.",
      "Extract the REST/GraphQL endpoints with their parameters and response schemas.",
    ],
  },
  {
    id: "cat-8",
    slug: "freelancer-creator",
    name: "Freelancer & Content Creator",
    tagline: "Client Briefs, Scope of Work & Content Outlines",
    shortDescription: "Project briefs, client style guides, scope boundaries, and research synthesis outlines.",
    fullDescription: "Synthesize client creative briefs, extract milestone deliverables, and structure content scripts without ambiguity.",
    icon: Sparkles,
    badgeVariant: "secondary",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-pink-50 dark:bg-pink-950/50",
      text: "text-pink-600 dark:text-pink-400",
      border: "border-pink-200 dark:border-pink-900",
      pillBg: "bg-pink-100/70 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
      hoverBorder: "hover:border-pink-400 dark:hover:border-pink-700",
    },
    examplePrompts: [
      "Summarize the client's creative brief, target audience, and brand tone.",
      "Extract all required deliverables, revision rounds, and milestone deadlines.",
      "Create an outline for a content series or article based on this document.",
      "What are the out-of-scope boundaries or explicit constraints mentioned?",
    ],
  },
  {
    id: "cat-9",
    slug: "job-seeker-hr",
    name: "Job Seeker & HR Assistant",
    tagline: "CV Evaluation, Job Descriptions & Screening",
    shortDescription: "Resume evaluation against job requirements, interview banks, and employee handbooks.",
    fullDescription: "Review candidate profiles against job requirements and generate structured interview questions backed by document evidence.",
    icon: Users,
    badgeVariant: "success",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-green-50 dark:bg-green-950/50",
      text: "text-green-600 dark:text-green-400",
      border: "border-green-200 dark:border-green-900",
      pillBg: "bg-green-100/70 text-green-700 dark:bg-green-900/40 dark:text-green-300",
      hoverBorder: "hover:border-green-400 dark:hover:border-green-700",
    },
    disclaimer: "Analytical evaluation aid only. FolioMind does not make autonomous employment or hiring determinations; qualified human review is required.",
    examplePrompts: [
      "Compare this candidate profile against the stated job requirements.",
      "Generate 5 competency-based interview questions tailored to this background.",
      "What are the candidate's strongest demonstrated skills and potential gaps?",
      "Summarize the compensation structure, benefits, and working conditions.",
    ],
  },
  {
    id: "cat-10",
    slug: "healthcare-document",
    name: "Healthcare Document Assistant",
    tagline: "Clinical Protocols & Medical Literature",
    shortDescription: "Clinical guidelines, reference ranges, laboratory documentation, and trial protocols.",
    fullDescription: "Synthesize medical guidelines, laboratory documentation, and clinical reference materials with strict source citations.",
    icon: Stethoscope,
    badgeVariant: "outline",
    statusText: "Reference Only",
    accent: {
      bg: "bg-rose-50 dark:bg-rose-950/50",
      text: "text-rose-600 dark:text-rose-400",
      border: "border-rose-200 dark:border-rose-900",
      pillBg: "bg-rose-100/70 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
      hoverBorder: "hover:border-rose-400 dark:hover:border-rose-700",
    },
    disclaimer: "Clinical reference and document review only. Never use FolioMind for medical diagnosis, patient treatment decisions, or emergency healthcare.",
    examplePrompts: [
      "Summarize the clinical trial protocol, patient cohorts, and dosage regimens.",
      "What inclusion and exclusion criteria were established for the study?",
      "Extract the reported adverse events, safety profile, and observed p-values.",
      "Explain the medical terminology and laboratory reference ranges cited.",
    ],
  },
  {
    id: "cat-11",
    slug: "finance-admin",
    name: "Finance & Personal Administration",
    tagline: "Statements, Mortgage Forms & Tax Inquiries",
    shortDescription: "Financial statements, mortgage forms, fees, deductible terms, and tax receipts.",
    fullDescription: "Inspect tax forms, mortgage agreements, insurance deductibles, and annual billing summaries with evidence-grounded precision.",
    icon: FileSpreadsheet,
    badgeVariant: "success",
    statusText: "Core RAG Ready",
    accent: {
      bg: "bg-teal-50 dark:bg-teal-950/50",
      text: "text-teal-600 dark:text-teal-400",
      border: "border-teal-200 dark:border-teal-900",
      pillBg: "bg-teal-100/70 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
      hoverBorder: "hover:border-teal-400 dark:hover:border-teal-700",
    },
    disclaimer: "Computational text analysis only. FolioMind is non-fiduciary; verify all financial figures against certified audit filings.",
    examplePrompts: [
      "Extract the itemized charges, interest rates, and recurring fee schedules.",
      "What are the deductible amounts, copay rules, and coverage limitations?",
      "Summarize the tax reporting classifications and declared income figures.",
      "Identify payment due dates, grace periods, and late payment penalties.",
    ],
  },
  {
    id: "cat-12",
    slug: "universal-pdf",
    name: "Universal PDF & Document Intelligence",
    tagline: "General Document Comprehension & Q&A",
    shortDescription: "Full-text page-aware PDF parsing, vector semantic search, and evidence citations.",
    fullDescription: "General-purpose document assistant: upload any PDF, ask questions in natural language, and verify answers with citations.",
    icon: FileText,
    badgeVariant: "info",
    statusText: "Core Engine",
    accent: {
      bg: "bg-blue-50 dark:bg-blue-950/50",
      text: "text-blue-700 dark:text-blue-300",
      border: "border-blue-200 dark:border-blue-800",
      pillBg: "bg-blue-100/70 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
      hoverBorder: "hover:border-blue-400 dark:hover:border-blue-700",
    },
    examplePrompts: [
      "Summarize the main themes, findings, and purpose of this document.",
      "What are the most critical sections or arguments presented?",
      "Extract key dates, names, locations, and numerical figures.",
      "Answer my questions with exact page references from this PDF.",
    ],
  },
  {
    id: "cat-13",
    slug: "universal-automation",
    name: "Universal AI Automation Workspace",
    tagline: "Multi-Turn Conversational Memory & Reports",
    shortDescription: "Multi-turn conversational memory with grounded citations and structured synthesis.",
    fullDescription: "Orchestrate multi-step inquiries across complex PDFs with persistent message provenance and traceable excerpts.",
    icon: Cpu,
    badgeVariant: "default",
    statusText: "Phase 8 Active",
    accent: {
      bg: "bg-purple-50 dark:bg-purple-950/50",
      text: "text-purple-700 dark:text-purple-300",
      border: "border-purple-200 dark:border-purple-800",
      pillBg: "bg-purple-100/70 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200",
      hoverBorder: "hover:border-purple-400 dark:hover:border-purple-700",
    },
    examplePrompts: [
      "Analyze this document and produce a structured Markdown synthesis report.",
      "Compare key assertions across earlier sections and later disclosures.",
      "Formulate an actionable 5-step implementation plan from this manual.",
      "Identify any conflicting statements or unresolved questions in the text.",
    ],
  },
  {
    id: "cat-14",
    slug: "security-privacy",
    name: "Security, Privacy & Account Management",
    tagline: "Compliance Specs, SOC2 & Privacy Policies",
    shortDescription: "Tenant isolation, Clerk session management, and encrypted S3 object storage.",
    fullDescription: "Verify data privacy policies, tenant isolation standards, and security compliance matrices with exact citations.",
    icon: ShieldCheck,
    badgeVariant: "success",
    statusText: "Secured",
    accent: {
      bg: "bg-emerald-50 dark:bg-emerald-950/50",
      text: "text-emerald-700 dark:text-emerald-300",
      border: "border-emerald-200 dark:border-emerald-800",
      pillBg: "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
      hoverBorder: "hover:border-emerald-400 dark:hover:border-emerald-700",
    },
    disclaimer: "Security and compliance documentation analysis. Verify formal certifications directly with compliance auditors.",
    examplePrompts: [
      "Summarize the data retention, encryption standards, and deletion policies.",
      "What security controls and incident response timelines are defined?",
      "How does the organization handle tenant data isolation and access keys?",
      "Identify the privacy disclosures regarding third-party subprocessors.",
    ],
  },
];

export const DEFAULT_CATEGORY_SLUG = "universal-pdf";

const CATEGORY_ALIASES: Record<string, string> = {
  "healthcare-doc": "healthcare-document",
  "healthcare": "healthcare-document",
  "universal-workspace": "universal-automation",
  "universal-ai": "universal-automation",
  "student": "student-exam",
  "teacher": "teacher-education",
  "legal": "legal-contract",
  "developer": "developer-it",
  "dev": "developer-it",
  "freelance": "freelancer-creator",
  "freelancer": "freelancer-creator",
  "hr": "job-seeker-hr",
  "jobs": "job-seeker-hr",
  "job-seeker": "job-seeker-hr",
  "finance": "finance-admin",
  "security": "security-privacy",
};

export function getCategoryBySlug(slug?: string | null): CategoryConfig {
  if (!slug) {
    return ALL_CATEGORIES.find((c) => c.slug === DEFAULT_CATEGORY_SLUG) || ALL_CATEGORIES[0];
  }
  const clean = String(slug).trim().toLowerCase();
  const canonicalSlug = CATEGORY_ALIASES[clean] || clean;
  const matched = ALL_CATEGORIES.find((c) => c.slug === canonicalSlug);
  return matched || ALL_CATEGORIES.find((c) => c.slug === DEFAULT_CATEGORY_SLUG) || ALL_CATEGORIES[0];
}

export function isValidCategorySlug(slug?: string | null): boolean {
  if (!slug) return false;
  const clean = String(slug).trim().toLowerCase();
  const canonicalSlug = CATEGORY_ALIASES[clean] || clean;
  return ALL_CATEGORIES.some((c) => c.slug === canonicalSlug);
}
