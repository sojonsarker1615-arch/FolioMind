"use client";

import * as React from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import {
  Sparkles,
  ArrowRight,
  FileText,
  Search,
  Bookmark,
  ShieldCheck,
  History,
  CreditCard,
  CheckCircle2,
  Menu,
  X,
  ChevronRight,
  UploadCloud,
  FileCheck2,
  Bot,
  ExternalLink,
  Lock,
  Scale,
  GraduationCap,
  Briefcase,
  Code2,
  Stethoscope,
  Layers,
  Sparkle,
  BookOpen,
  Users,
  FileSpreadsheet,
  Cpu,
  Database,
  AlertTriangle,
  Check,
  FolderOpen,
  HelpCircle,
  Send,
  Zap,
  Globe2,
  BarChart3,
  Server,
  FileCode,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { CitationModal } from "@/components/shared/citation-modal";
import { Citation } from "@/types";
import { MOCK_PRICING_PLANS } from "@/lib/mock-data";

// Sample preview dataset across multiple professional domains
interface SampleDocumentPreview {
  id: string;
  tabLabel: string;
  badge: string;
  documentName: string;
  fileSize: string;
  pageCount: number;
  question: string;
  answerSummary: string;
  citations: Citation[];
}

const SAMPLE_PREVIEWS: SampleDocumentPreview[] = [
  {
    id: "finance",
    tabLabel: "Financial Report",
    badge: "Corporate Finance",
    documentName: "Q3_2026_Global_Financial_Review.pdf",
    fileSize: "2.4 MB",
    pageCount: 48,
    question: "What were the primary revenue drivers and operating margins in Q3?",
    answerSummary:
      "According to disclosures in the report, consolidated net revenue reached $148.2 million (reflecting 32.1% YoY growth), accelerated by enterprise subscription renewals and a 41% expansion in EMEA corporate clients. Operating margin expanded to 28.4%, driven by cloud infrastructure cost efficiencies.",
    citations: [
      {
        id: "fin-cit-1",
        pageNumber: 3,
        documentId: "preview-fin-doc",
        documentName: "Q3_2026_Global_Financial_Review.pdf",
        snippet:
          "Consolidated net revenue for the third quarter reached $148.2 million, reflecting 32.1% growth against Q3 FY25. Growth was accelerated by 41% expansion in EMEA corporate clients.",
        confidenceScore: 0.96,
      },
      {
        id: "fin-cit-2",
        pageNumber: 7,
        documentId: "preview-fin-doc",
        documentName: "Q3_2026_Global_Financial_Review.pdf",
        snippet:
          "GAAP operating income reached $42.1 million, producing an operating margin of 28.4%. Cloud infrastructure cost efficiencies delivered 210 bps of direct margin improvement.",
        confidenceScore: 0.94,
      },
    ],
  },
  {
    id: "legal",
    tabLabel: "Legal Contract",
    badge: "Contract Review",
    documentName: "CloudScale_Enterprise_MSA_2026.pdf",
    fileSize: "1.1 MB",
    pageCount: 32,
    question: "What are the liability caps, service uptime commitments, and termination notice rules?",
    answerSummary:
      "The agreement establishes a 99.95% monthly uptime SLA. In Section 8.2, direct liability is capped at 12 months of paid subscription fees, excluding data protection indemnification. Section 12.1 mandates a 60-day written notice for termination without cause.",
    citations: [
      {
        id: "legal-cit-1",
        pageNumber: 8,
        documentId: "preview-legal-doc",
        documentName: "CloudScale_Enterprise_MSA_2026.pdf",
        snippet:
          "8.2 Aggregate Liability Cap. Each party's aggregate liability under this Agreement shall not exceed the total fees paid or payable by Customer in the twelve (12) months preceding the incident.",
        confidenceScore: 0.98,
      },
      {
        id: "legal-cit-2",
        pageNumber: 12,
        documentId: "preview-legal-doc",
        documentName: "CloudScale_Enterprise_MSA_2026.pdf",
        snippet:
          "12.1 Termination for Convenience. Either party may terminate this Master Services Agreement by providing at least sixty (60) calendar days prior written notice to the other party.",
        confidenceScore: 0.95,
      },
    ],
  },
  {
    id: "research",
    tabLabel: "Academic Paper",
    badge: "Scientific Research",
    documentName: "Targeted_Therapies_Oncology_Study.pdf",
    fileSize: "3.8 MB",
    pageCount: 22,
    question: "What were the primary clinical endpoints and statistical outcomes in Cohort B?",
    answerSummary:
      "In Cohort B (n=142), the median progression-free survival reached 14.6 months (95% CI: 12.8–16.4) compared to 8.2 months in the control group (p < 0.001). Adverse events of grade 3 or higher were documented in 11.4% of active participants.",
    citations: [
      {
        id: "res-cit-1",
        pageNumber: 5,
        documentId: "preview-res-doc",
        documentName: "Targeted_Therapies_Oncology_Study.pdf",
        snippet:
          "Cohort B achieved a median progression-free survival (PFS) of 14.6 months (95% CI: 12.8 to 16.4), representing a statistically significant improvement over historical baseline (hazard ratio: 0.62; p < 0.001).",
        confidenceScore: 0.97,
      },
      {
        id: "res-cit-2",
        pageNumber: 9,
        documentId: "preview-res-doc",
        documentName: "Targeted_Therapies_Oncology_Study.pdf",
        snippet:
          "Treatment-emergent grade 3/4 adverse events occurred in 16 of 142 patients (11.4%), primarily consisting of transient neutropenia resolving without therapy discontinuation.",
        confidenceScore: 0.93,
      },
    ],
  },
  {
    id: "technical",
    tabLabel: "Engineering Spec",
    badge: "Systems Architecture",
    documentName: "Distributed_Gateway_Architecture_Spec.pdf",
    fileSize: "1.9 MB",
    pageCount: 19,
    question: "How does the gateway handle token expiration and upstream circuit breaker thresholds?",
    answerSummary:
      "The gateway validates cryptographic JWT signatures using cached JWKS with a 15-minute rotation cycle. When upstream error rates exceed 5% over a 10-second rolling window, the circuit breaker trips into OPEN state for 30 seconds before half-open probing.",
    citations: [
      {
        id: "tech-cit-1",
        pageNumber: 4,
        documentId: "preview-tech-doc",
        documentName: "Distributed_Gateway_Architecture_Spec.pdf",
        snippet:
          "Token Validation Pipeline: Expired tokens emit HTTP 401 with WWW-Authenticate header. Asymmetric RS256 keys are cached in memory and refreshed every 900 seconds from identity provider endpoints.",
        confidenceScore: 0.99,
      },
      {
        id: "tech-cit-2",
        pageNumber: 11,
        documentId: "preview-tech-doc",
        documentName: "Distributed_Gateway_Architecture_Spec.pdf",
        snippet:
          "Circuit Breaker Configuration: A trip condition triggers when error rate >= 5% across 100+ requests in a 10s window. Breaker status transitions to OPEN, immediately returning cached fallback or HTTP 503.",
        confidenceScore: 0.94,
      },
    ],
  },
];

// The 14 official profession categories from FEATURE_BLUEPRINT.md
interface ProfessionCategory {
  id: string;
  name: string;
  group: "academic" | "corporate" | "tech" | "specialized" | "universal";
  icon: React.ElementType;
  description: string;
  sampleFeatures: { name: string; status: "available" | "planned" }[];
  accentColor: string;
}

const PROFESSION_CATEGORIES: ProfessionCategory[] = [
  {
    id: "cat-1",
    name: "Student & Exam Assistant",
    group: "academic",
    icon: GraduationCap,
    description: "Master academic syllabi, extract key lecture concepts, and prepare for exams with grounded textbook citations.",
    accentColor: "from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900",
    sampleFeatures: [
      { name: "Textbook Q&A with Page References", status: "available" },
      { name: "Concept Summarization", status: "available" },
      { name: "AI Study Notes & MCQ Generator", status: "planned" },
      { name: "Digital Flashcards Deck", status: "planned" },
    ],
  },
  {
    id: "cat-2",
    name: "Teacher & Education Assistant",
    group: "academic",
    icon: BookOpen,
    description: "Generate structured lesson plans, student discussion questions, and rubric-aligned reading materials from curriculum PDFs.",
    accentColor: "from-sky-500/10 to-cyan-500/10 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-900",
    sampleFeatures: [
      { name: "Curriculum Material Ingestion", status: "available" },
      { name: "Evidence-Based Explanations", status: "available" },
      { name: "Lesson Plan Generator", status: "planned" },
      { name: "Question Paper & Rubric Builder", status: "planned" },
    ],
  },
  {
    id: "cat-3",
    name: "Office & Employee Productivity",
    group: "corporate",
    icon: Briefcase,
    description: "Cut through dense corporate policies, internal handbooks, project charters, and weekly executive briefings in seconds.",
    accentColor: "from-slate-500/10 to-zinc-500/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800",
    sampleFeatures: [
      { name: "Handbook & SOP Question Answering", status: "available" },
      { name: "Executive Briefing Generation", status: "available" },
      { name: "Meeting Minutes & Action Item Extractor", status: "planned" },
      { name: "Email Draft from Document", status: "planned" },
    ],
  },
  {
    id: "cat-4",
    name: "Business & Entrepreneur Assistant",
    group: "corporate",
    icon: BarChart3,
    description: "Evaluate pitch decks, investor prospectuses, vendor proposals, and market reports with verified numerical attribution.",
    accentColor: "from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900",
    sampleFeatures: [
      { name: "Financial Report Analysis", status: "available" },
      { name: "Market Research Inquiries", status: "available" },
      { name: "SWOT Analysis Generator", status: "planned" },
      { name: "Competitor Proposal Matrix", status: "planned" },
    ],
  },
  {
    id: "cat-5",
    name: "Research & Academic Assistant",
    group: "academic",
    icon: Search,
    description: "Deconstruct multi-column scientific journals, identify statistical methodologies, and cite specific data tables reliably.",
    accentColor: "from-violet-500/10 to-purple-500/10 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-900",
    sampleFeatures: [
      { name: "Multi-Page Paper Q&A with Citations", status: "available" },
      { name: "Methodology Synthesis", status: "available" },
      { name: "Literature Review Matrix", status: "planned" },
      { name: "BibTeX / Citation Exporter", status: "planned" },
    ],
  },
  {
    id: "cat-6",
    name: "Legal & Contract Assistant",
    group: "specialized",
    icon: Scale,
    description: "Locate indemnity clauses, termination notice periods, governing law terms, and covenants across complex commercial agreements.",
    accentColor: "from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900",
    sampleFeatures: [
      { name: "Clause Extraction & Page Reference", status: "available" },
      { name: "Plain-English Clause Breakdown", status: "available" },
      { name: "Side-by-Side Clause Comparison", status: "planned" },
      { name: "Contract Risk Flagging Engine", status: "planned" },
    ],
  },
  {
    id: "cat-7",
    name: "Developer & IT Assistant",
    group: "tech",
    icon: Code2,
    description: "Query API specifications, SDK documentation, cloud architecture whitepapers, and technical RFCs without guessing.",
    accentColor: "from-cyan-500/10 to-blue-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900",
    sampleFeatures: [
      { name: "API Spec & Architecture Q&A", status: "available" },
      { name: "Code Snippet & Endpoint Extraction", status: "available" },
      { name: "Postman Collection Generator", status: "planned" },
      { name: "Architecture Diagram Description", status: "planned" },
    ],
  },
  {
    id: "cat-8",
    name: "Freelancer & Content Creator",
    group: "corporate",
    icon: Sparkles,
    description: "Transform dense project briefs, client style guides, and research PDFs into punchy outlines, scripts, and deliverable summaries.",
    accentColor: "from-pink-500/10 to-rose-500/10 text-pink-600 dark:text-pink-400 border-pink-200 dark:border-pink-900",
    sampleFeatures: [
      { name: "Client Brief Comprehension", status: "available" },
      { name: "Research Grounding for Articles", status: "available" },
      { name: "Project Scope of Work Generator", status: "planned" },
      { name: "Content Repurposing Hub", status: "planned" },
    ],
  },
  {
    id: "cat-9",
    name: "Job Seeker & HR Assistant",
    group: "specialized",
    icon: Users,
    description: "Analyze candidate CVs against job specifications, review employee handbooks, and generate interview question frameworks.",
    accentColor: "from-green-500/10 to-emerald-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-900",
    sampleFeatures: [
      { name: "Resume & Job Description Analysis", status: "available" },
      { name: "Skill Match Inquiries", status: "available" },
      { name: "Structured Interview Question Bank", status: "planned" },
      { name: "Multi-Candidate Comparison Table", status: "planned" },
    ],
  },
  {
    id: "cat-10",
    name: "Healthcare Document Assistant",
    group: "specialized",
    icon: Stethoscope,
    description: "Synthesize medical guidelines, laboratory documentation, and clinical reference materials for research and administrative clarity.",
    accentColor: "from-red-500/10 to-rose-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900",
    sampleFeatures: [
      { name: "Clinical Reference Q&A with Citations", status: "available" },
      { name: "Medical Terminology Clarification", status: "available" },
      { name: "Lab Test Glossary & Reference Range Note", status: "planned" },
      { name: "Healthcare Protocol Checklist", status: "planned" },
    ],
  },
  {
    id: "cat-11",
    name: "Finance & Personal Administration",
    group: "corporate",
    icon: FileSpreadsheet,
    description: "Inspect tax forms, mortgage agreements, insurance policies, and annual statements to find specific line items and obligations.",
    accentColor: "from-teal-500/10 to-emerald-500/10 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-900",
    sampleFeatures: [
      { name: "Statement & Policy Line Item Q&A", status: "available" },
      { name: "Fee & Deductible Extraction", status: "available" },
      { name: "Recurring Expense Audit", status: "planned" },
      { name: "Tax Deduction Itemizer", status: "planned" },
    ],
  },
  {
    id: "cat-12",
    name: "Universal PDF & Document Intelligence",
    group: "universal",
    icon: FileText,
    description: "Core general-purpose document engine for arbitrary PDFs: multi-page text extraction, bilingual translations, and semantic lookup.",
    accentColor: "from-blue-600/10 to-indigo-600/10 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800",
    sampleFeatures: [
      { name: "Full-Text Page-Aware PDF Parsing", status: "available" },
      { name: "Vector Semantic Similarity Search", status: "available" },
      { name: "OCR for Scanned Document Layers", status: "planned" },
      { name: "Cross-Document Collection Search", status: "planned" },
    ],
  },
  {
    id: "cat-13",
    name: "Universal AI Automation Workspace",
    group: "universal",
    icon: Cpu,
    description: "Orchestrate multi-step pipelines: transform one document into multiple structured artifacts (reports, flashcards, quizzes, exports).",
    accentColor: "from-purple-600/10 to-indigo-600/10 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800",
    sampleFeatures: [
      { name: "Multi-Turn Conversational Memory", status: "available" },
      { name: "Markdown Output Rendering", status: "available" },
      { name: "Automated Multi-Step Workflows", status: "planned" },
      { name: "DOCX, JSON, & PDF Export Hub", status: "planned" },
    ],
  },
  {
    id: "cat-14",
    name: "Security, Privacy & Account Management",
    group: "universal",
    icon: ShieldCheck,
    description: "Tenant isolation, Clerk session management, encrypted object storage, and audit transparency safeguarding all user assets.",
    accentColor: "from-emerald-600/10 to-green-600/10 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800",
    sampleFeatures: [
      { name: "Strict User-Isolated Document Scoping", status: "available" },
      { name: "Presigned Private S3 Storage URLs", status: "available" },
      { name: "Encrypted Vector Tenant Boundaries", status: "available" },
      { name: "Audit Logging & Quota Accounting", status: "planned" },
    ],
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeCitation, setActiveCitation] = React.useState<Citation | null>(null);
  const [activePreviewIndex, setActivePreviewIndex] = React.useState<number>(0);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState<
    "all" | "academic" | "corporate" | "tech" | "specialized" | "universal"
  >("all");

  const currentPreview = SAMPLE_PREVIEWS[activePreviewIndex];

  const filteredCategories = React.useMemo(() => {
    if (selectedCategoryFilter === "all") return PROFESSION_CATEGORIES;
    return PROFESSION_CATEGORIES.filter((cat) => cat.group === selectedCategoryFilter);
  }, [selectedCategoryFilter]);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* Citation Preview Modal for Interactive Verification */}
      <CitationModal
        citation={activeCitation}
        open={!!activeCitation}
        onOpenChange={(open) => !open && setActiveCitation(null)}
      />

      {/* Header & Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/80 dark:border-slate-800 dark:bg-slate-900/90">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5 transition-transform hover:scale-[1.02]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-blue-600 text-primary-foreground shadow-sm shadow-primary/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-foreground leading-none">
                Folio<span className="text-primary">Mind</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">
                AI Document Assistant
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#how-it-works" className="hover:text-primary transition-colors">
              How It Works
            </a>
            <a href="#product-preview" className="hover:text-primary transition-colors">
              Interactive Preview
            </a>
            <a href="#verified-engine" className="hover:text-primary transition-colors">
              RAG Engine
            </a>
            <a href="#professions-grid" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <span>14 Use Cases</span>
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-normal bg-primary/5 text-primary border-primary/20">
                All Roles
              </Badge>
            </a>
            <a href="#security-trust" className="hover:text-primary transition-colors">
              Security
            </a>
            <Link href="/pricing" className="hover:text-primary transition-colors">
              Pricing
            </Link>
          </nav>

          {/* Auth Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <Show when="signed-out">
              <Link href="/sign-in">
                <Button variant="ghost" size="sm" className="text-sm font-medium">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="gap-1.5 text-sm font-medium shadow-sm bg-primary hover:bg-primary/90 text-primary-foreground">
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">
                <Button size="sm" variant="outline" className="gap-1.5 text-sm font-medium border-primary/30 text-primary hover:bg-primary/5">
                  <FolderOpen className="h-4 w-4" />
                  <span>Workspace Dashboard</span>
                </Button>
              </Link>
              <Link href="/chat">
                <Button size="sm" className="gap-1.5 text-sm font-medium shadow-sm">
                  <Bot className="h-4 w-4" />
                  <span>Chat Engine</span>
                </Button>
              </Link>
              <div className="pl-1 border-l border-slate-200 dark:border-slate-800">
                <UserButton />
              </div>
            </Show>
          </div>

          {/* Mobile hamburger button */}
          <button
            className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-border bg-white px-4 py-4 dark:bg-slate-900 space-y-3 shadow-lg">
            <nav className="flex flex-col space-y-2 text-sm font-medium">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#product-preview"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Interactive Preview
              </a>
              <a
                href="#verified-engine"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Core RAG Engine
              </a>
              <a
                href="#professions-grid"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-between"
              >
                <span>14 Professional Use Cases</span>
                <Badge variant="outline" className="text-[10px]">14 Categories</Badge>
              </a>
              <a
                href="#security-trust"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Security &amp; Privacy
              </a>
              <Link
                href="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Pricing Plans
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Workspace Dashboard
              </Link>
            </nav>
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Show when="signed-out">
                <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Get Started Free</Button>
                </Link>
              </Show>
              <Show when="signed-in">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Open Workspace Dashboard</Button>
                </Link>
                <Link href="/chat" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">Open Chat Engine</Button>
                </Link>
                <div className="flex items-center justify-between px-2 py-1 pt-2">
                  <span className="text-xs text-muted-foreground">Signed In Account</span>
                  <UserButton />
                </div>
              </Show>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-slate-200/60 dark:border-slate-800/60">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-primary/10 via-blue-500/10 to-indigo-500/10 blur-3xl pointer-events-none -z-10" />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Architecture Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-medium text-primary mb-6 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
            <span>Grounded RAG Engine • Page-Level Citations • Google Gemini + Neon pgvector</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white max-w-4xl mx-auto leading-tight sm:leading-tight">
            Ask Complex PDFs Anything. <br className="hidden sm:block" />
            <span className="text-primary bg-gradient-to-r from-primary via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Receive Evidence-Grounded Answers.
            </span>
          </h1>

          {/* Subtext */}
          <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Upload dense financial disclosures, legal agreements, research papers, or engineering specifications. Ask in natural language and verify every answer with clickable, page-level citations.
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Show when="signed-out">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-base font-semibold px-7 shadow-md bg-primary hover:bg-primary/90 text-primary-foreground">
                  <span>Start Free Explorer</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-base font-semibold px-7 shadow-md">
                  <span>Open Workspace Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Show>
            <a href="#product-preview" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-base font-medium px-6 border-slate-300 dark:border-slate-700">
                Explore Sample Preview
              </Button>
            </a>
          </div>

          {/* Architecture Trust Highlights */}
          <div className="mt-10 pt-6 border-t border-slate-200/60 dark:border-slate-800/60 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-muted-foreground">
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Evidence-Grounded Answers</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Clickable Page Citations</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Private Tenant S3 Storage</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Multi-Turn Chat History</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Illustrative Product Preview Section */}
      <section id="product-preview" className="py-16 md:py-24 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Interactive Product Preview
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              See How Citations Ground Every Answer
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Click through different professional document domains below to inspect how FolioMind answers questions and cites source pages in real time.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-1 rounded-full">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Sample Illustrative Preview — Click any citation tag below to view the source verification modal.</span>
            </div>
          </div>

          {/* Interactive Domain Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6 max-w-2xl mx-auto">
            {SAMPLE_PREVIEWS.map((sample, idx) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => setActivePreviewIndex(idx)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  activePreviewIndex === idx
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {sample.tabLabel}
              </button>
            ))}
          </div>

          {/* Browser / Workspace Mockup */}
          <div className="max-w-5xl mx-auto rounded-2xl border border-slate-200/90 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 p-3 sm:p-5 shadow-2xl overflow-hidden">
            {/* Window Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 mb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400 inline-block" />
                <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" />
                <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block" />
                <span className="ml-2 text-xs font-mono text-muted-foreground truncate max-w-[260px] sm:max-w-md">
                  workspace/chat &bull; {currentPreview.documentName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[11px] font-normal">
                  {currentPreview.fileSize} &bull; {currentPreview.pageCount} Pages
                </Badge>
                <Badge variant="success" className="text-[11px] gap-1 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Grounding Active</span>
                </Badge>
              </div>
            </div>

            {/* Split Workspace View: Document Context + Chat Stream */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Document Context Panel (Left) */}
              <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between text-xs space-y-3">
                <div>
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                      Source PDF Provenance
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      {currentPreview.badge}
                    </Badge>
                  </div>
                  <div className="flex items-start gap-2.5 mt-2">
                    <FileText className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100 text-xs">
                        {currentPreview.documentName}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Indexed via pgvector &bull; Cosine similarity ready
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    Retrieved Chunks in Context:
                  </div>
                  {currentPreview.citations.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setActiveCitation(c)}
                      className="p-2 rounded border border-blue-100 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100/60 dark:hover:bg-blue-900/40 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold text-blue-700 dark:text-blue-300 mb-1">
                        <span>Page {c.pageNumber}</span>
                        <span>{Math.round((c.confidenceScore || 0.95) * 100)}% Match</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 italic">
                        &ldquo;{c.snippet}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>

                <div className="text-[10px] text-muted-foreground text-center pt-1">
                  Tenant Isolation: Scoped strictly to authenticated user session
                </div>
              </div>

              {/* Chat Interaction Panel (Right) */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  {/* User query bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-white text-xs sm:text-sm shadow-sm leading-relaxed">
                      {currentPreview.question}
                    </div>
                  </div>

                  {/* Assistant grounded response bubble */}
                  <div className="flex justify-start">
                    <div className="max-w-2xl rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800/90 p-4 sm:p-5 text-slate-800 dark:text-slate-200 text-xs sm:text-sm shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold text-primary text-xs">
                          <Bot className="h-4 w-4" />
                          <span>FolioMind Grounded Assistant</span>
                        </div>
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                          Strict RAG Synthesis
                        </span>
                      </div>

                      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                        {currentPreview.answerSummary}
                      </p>

                      {/* Clickable citation tags */}
                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Verified Source Citations:
                          </span>
                          {currentPreview.citations.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setActiveCitation(c)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                            >
                              <Bookmark className="h-3 w-3" />
                              <span>Page {c.pageNumber}</span>
                              <span className="text-[10px] text-blue-500 font-normal underline">
                                Inspect
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simulated Input Bar */}
                <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <div className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-muted-foreground flex items-center justify-between">
                    <span>Ask a specific question about this document...</span>
                    <kbd className="hidden sm:inline-block text-[10px] font-mono bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-muted-foreground">
                      Enter
                    </kbd>
                  </div>
                  <Show when="signed-out">
                    <Link href="/sign-up">
                      <Button size="sm" className="gap-1.5 text-xs">
                        <span>Try Free</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </Show>
                  <Show when="signed-in">
                    <Link href="/chat">
                      <Button size="sm" className="gap-1.5 text-xs">
                        <Send className="h-3.5 w-3.5" />
                        <span>Open Live Chat</span>
                      </Button>
                    </Link>
                  </Show>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Verified Capabilities (Phases 1-8 Tech Pillars) */}
      <section id="verified-engine" className="py-16 md:py-24 bg-slate-50/50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Verified Production Architecture
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Built on Modern AI &amp; Vector Infrastructure
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              FolioMind does not rely on third-party black-box wrappers. Every layer—from page-aware parsing to pgvector indexing and multi-turn persistence—is engineered for auditability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Capability 1 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-3">
                  <FileText className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Page-Aware PDF Extraction</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  Extracts text while preserving 1-indexed page boundaries using <code className="font-mono text-xs">unpdf</code>. Text is chunked deterministically (1,000 chars, 200 overlap) retaining exact page provenance.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Capability 2 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 mb-3">
                  <Cpu className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Google Gemini Embeddings</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  High-dimensional semantic representation with Google Gemini <code className="font-mono text-xs">text-embedding-004</code> (1536 dimensions) for superior conceptual similarity mapping.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Capability 3 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 mb-3">
                  <Database className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Neon PostgreSQL &amp; pgvector</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  Sub-second vector retrieval powered by PostgreSQL HNSW cosine indexing. Every vector search query enforces strict user and document tenant isolation.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Capability 4 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 mb-3">
                  <Bot className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Evidence-Grounded RAG Engine</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  Gemini completes queries using strictly supplied context. Anti-hallucination guardrails instruct the model to state if facts are missing rather than fabricating answers.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Capability 5 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 mb-3">
                  <History className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Persistent Multi-Turn Conversations</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  Complete conversation management with persistent message history, citation metadata storage, document switching, and clean cascade deletion across devices.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Capability 6 */}
            <Card className="hover:shadow-md transition-shadow border-slate-200/90 dark:border-slate-800">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 mb-3">
                  <Lock className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Private S3 Object Storage</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-relaxed">
                  User documents are stored in private S3 buckets with magic-byte validation (<code className="font-mono text-xs">%PDF-</code>) and secure, time-limited presigned URLs.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works 3-Step Pipeline */}
      <section id="how-it-works" className="py-16 md:py-24 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Deterministic Workflow
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              From Dense PDF to Traceable Insights in 3 Steps
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              A transparent, verifiable pipeline designed to eliminate hallucinations and preserve source provenance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/50 shadow-sm relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-lg mb-4 shadow-sm shadow-primary/20">
                1
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Upload &amp; Extract</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Upload your PDF (up to 50MB). The backend extracts page-by-page text, checks integrity, and deterministically chunks content with start-page and end-page metadata.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/50 shadow-sm relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-lg mb-4 shadow-sm shadow-primary/20">
                2
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Vector Index &amp; Semantic Query</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Embeddings are generated via Google Gemini and indexed in Neon PostgreSQL pgvector. When you ask a question, cosine similarity retrieval isolates the top matching passages in milliseconds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/50 shadow-sm relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-lg mb-4 shadow-sm shadow-primary/20">
                3
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Synthesize &amp; Verify Citations</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Gemini constructs an evidence-based answer referencing exact pages. You can click any citation chip to preview the original passage in the source document.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 14 Profession-Specific Use-Case Categories Showcase */}
      <section id="professions-grid" className="py-16 md:py-24 bg-slate-50/50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Universal Document Intelligence
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              14 Purpose-Built Solutions for Every Profession
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              Whether you are analyzing legal agreements, dissecting medical trials, or preparing for academic examinations, FolioMind delivers tailored document automation across 14 specialized domains.
            </p>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {[
                { key: "all", label: "All Categories (14)" },
                { key: "academic", label: "Education & Study" },
                { key: "corporate", label: "Corporate & Business" },
                { key: "tech", label: "Developer & IT" },
                { key: "specialized", label: "Legal, HR & Healthcare" },
                { key: "universal", label: "Universal Intelligence" },
              ].map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(filter.key as any)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    selectedCategoryFilter === filter.key
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* 14 Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className={`p-3 rounded-xl border bg-gradient-to-tr ${cat.accentColor}`}>
                        <IconComp className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className="text-[10px] font-normal text-muted-foreground capitalize">
                        {cat.group}
                      </Badge>
                    </div>

                    <h3 className="text-base font-bold text-foreground mb-2">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                      {cat.description}
                    </p>
                  </div>

                  {/* Capabilities List */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Key Capabilities &amp; Roadmap
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {cat.sampleFeatures.map((feat, idx) => (
                        <li key={idx} className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1.5 truncate max-w-[210px] sm:max-w-xs">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                feat.status === "available" ? "bg-emerald-500" : "bg-amber-400"
                              }`}
                            />
                            <span className="truncate">{feat.name}</span>
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                              feat.status === "available"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                          >
                            {feat.status === "available" ? "In Core RAG" : "Planned Expansion"}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3">
                      <Show when="signed-out">
                        <Link href="/sign-up" className="block">
                          <Button variant="ghost" size="sm" className="w-full text-xs justify-between text-primary hover:bg-primary/5">
                            <span>Use with this document type</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </Show>
                      <Show when="signed-in">
                        <Link href="/chat" className="block">
                          <Button variant="ghost" size="sm" className="w-full text-xs justify-between text-primary hover:bg-primary/5">
                            <span>Upload document &amp; query</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </Show>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Security, Privacy & Compliance Section */}
      <section id="security-trust" className="py-16 md:py-24 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Enterprise Trust &amp; Privacy
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Engineered with Strict Boundaries
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              We uphold transparent engineering principles: strict tenant isolation, encrypted document storage, and zero-falsification guarantees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Trust Point 1 */}
            <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">User Tenant Isolation</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Every document upload, chunk record, vector embedding, and chat message is rigorously keyed to your Clerk authenticated <code className="font-mono text-xs">userId</code>. Cross-tenant access is strictly rejected at the database query layer.
              </p>
            </div>

            {/* Trust Point 2 */}
            <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">Private S3-Compatible Storage</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Raw PDF files are stored in private Neon Object Storage / AWS S3 compatible buckets. Access is granted exclusively through short-lived cryptographic presigned URLs generated server-side.
              </p>
            </div>

            {/* Trust Point 3 */}
            <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">Verifiable Page Provenance</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Answers are backed by interactive page citation chips linking directly to extracted passages. Our prompts enforce strict evidence bounds rather than inventing unsupported assertions.
              </p>
            </div>
          </div>

          {/* Professional Disclaimers Notice Box */}
          <div className="mt-12 max-w-5xl mx-auto rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
            <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-200 font-semibold text-sm">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Professional Practice &amp; Domain Disclaimers</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground leading-relaxed">
              <div className="p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900">
                <strong className="text-slate-800 dark:text-slate-200">Legal Document Exploration:</strong>{" "}
                Outputs are generated for informational assistance and document summarization only. FolioMind is not a law firm or licensed attorney and does not provide legal advice or formal contract execution counseling.
              </div>
              <div className="p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900">
                <strong className="text-slate-800 dark:text-slate-200">Healthcare Document Assistance:</strong>{" "}
                Clinical paper summaries, lab ranges, and medical terminology breakdowns are for organizational reference only. Never use FolioMind for clinical diagnosis, patient treatment decisions, or emergency healthcare.
              </div>
              <div className="p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900">
                <strong className="text-slate-800 dark:text-slate-200">HR &amp; Candidate Evaluation:</strong>{" "}
                Resume screening and rubric checks are analytical aids requiring qualified human oversight. FolioMind does not make autonomous employment or hiring determinations.
              </div>
              <div className="p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900">
                <strong className="text-slate-800 dark:text-slate-200">Financial Data Summaries:</strong>{" "}
                Financial statement inquiries represent computational text analysis, not fiduciary, investment, or certified audit advice. All figures should be reconciled with certified filings.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="py-16 md:py-24 bg-slate-50/50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="outline" className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary border-primary/20">
              Subscription Tiers
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Transparent, Scalable Pricing
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Preview of plan allowances and entitlements. Stripe checkout infrastructure connects in Phase 9.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
            {MOCK_PRICING_PLANS.slice(0, 2).map((plan) => (
              <Card
                key={plan.id}
                className={`relative flex flex-col justify-between border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 ${
                  plan.isPopular
                    ? "border-primary ring-2 ring-primary/20 shadow-lg"
                    : "shadow-sm"
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" className="text-xs font-semibold px-3 py-0.5 bg-primary text-primary-foreground shadow-sm">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">{plan.description}</CardDescription>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">
                      ${plan.monthlyPrice}
                    </span>
                    <span className="text-sm text-muted-foreground">/ month</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Included Capabilities
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm">
                    {plan.features.slice(0, 6).map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        {feat.included ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                        )}
                        <span
                          className={
                            feat.included
                              ? "text-foreground"
                              : "text-muted-foreground/60 line-through"
                          }
                        >
                          {feat.name}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link href="/pricing" className="block pt-4">
                    <Button
                      variant={plan.isPopular ? "default" : "outline"}
                      className="w-full"
                    >
                      {plan.ctaText}
                    </Button>
                  </Link>

                  {plan.note && (
                    <p className="text-[11px] text-center text-muted-foreground mt-2">
                      {plan.note}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/pricing">
              <Button variant="link" className="text-sm gap-1 text-primary">
                <span>View Full Feature Matrix, Enterprise Plan &amp; FAQ</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 bg-gradient-to-tr from-slate-900 to-slate-800 text-white dark:from-slate-950 dark:to-slate-900 border-b border-slate-800">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Ready to explore your documents with confidence?
          </h2>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
            Join users across all 14 profession categories who rely on FolioMind for grounded, verifiable document insights.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Show when="signed-out">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 shadow-lg">
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sign-in" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-white border-slate-600 hover:bg-slate-800">
                  <span>Sign In</span>
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 shadow-lg">
                  <span>Open Your Workspace Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Show>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-slate-100/60 py-14 dark:border-slate-800 dark:bg-slate-950">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10 text-sm">
            {/* Col 1: Brand */}
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-3 font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-base">FolioMind</span>
              </Link>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mb-4">
                Evidence-grounded AI PDF assistant with verified page citations, powered by Google Gemini and Neon PostgreSQL pgvector.
              </p>
              <div className="text-xs text-slate-500 space-y-1">
                <div>Phase 1–8 Verified &bull; Next.js 15 App Router</div>
                <div>Neon PostgreSQL pgvector &bull; Clerk Auth</div>
              </div>
            </div>

            {/* Col 2: Product */}
            <div>
              <h4 className="font-semibold text-foreground mb-3 text-xs uppercase tracking-wider">
                Product Workspace
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link href="/dashboard" className="hover:text-foreground transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/documents" className="hover:text-foreground transition-colors">
                    Document Library
                  </Link>
                </li>
                <li>
                  <Link href="/chat" className="hover:text-foreground transition-colors">
                    Chat &amp; RAG Engine
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-foreground transition-colors">
                    Plans &amp; Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Solutions */}
            <div>
              <h4 className="font-semibold text-foreground mb-3 text-xs uppercase tracking-wider">
                14 Solutions
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <a href="#professions-grid" className="hover:text-foreground transition-colors">
                    Student &amp; Exam
                  </a>
                </li>
                <li>
                  <a href="#professions-grid" className="hover:text-foreground transition-colors">
                    Legal &amp; Contract
                  </a>
                </li>
                <li>
                  <a href="#professions-grid" className="hover:text-foreground transition-colors">
                    Research &amp; Academic
                  </a>
                </li>
                <li>
                  <a href="#professions-grid" className="hover:text-foreground transition-colors">
                    Office &amp; Employee
                  </a>
                </li>
                <li>
                  <a href="#professions-grid" className="hover:text-foreground transition-colors">
                    Healthcare &amp; Finance
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Account & Safety */}
            <div>
              <h4 className="font-semibold text-foreground mb-3 text-xs uppercase tracking-wider">
                Account &amp; Security
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link href="/settings" className="hover:text-foreground transition-colors">
                    User Settings
                  </Link>
                </li>
                <li>
                  <Link href="/sign-in" className="hover:text-foreground transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/sign-up" className="hover:text-foreground transition-colors">
                    Create Account
                  </Link>
                </li>
                <li>
                  <a href="#security-trust" className="hover:text-foreground transition-colors">
                    Security Architecture
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground dark:border-slate-800">
            <div>&copy; {new Date().getFullYear()} FolioMind. All rights reserved.</div>
            <div className="mt-2 sm:mt-0 flex items-center gap-4">
              <span>Step 3 Verified Landing Page</span>
              <span>&bull;</span>
              <span className="text-primary font-medium">Grounded RAG Platform</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
