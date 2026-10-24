export type DocumentStatus = "pending" | "ready" | "processing" | "failed";

export interface DocumentItem {
  id: string;
  name: string;
  size: number; // in bytes
  pageCount: number;
  status: DocumentStatus;
  uploadedAt: string;
  extractedChunks: number;
  embeddedChunks?: number;
  summary: string;
  storageKey?: string | null;
  mimeType?: string;
  errorMessage?: string | null;
}

export interface ChunkItem {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  startPage: number;
  endPage: number;
  charCount: number;
  tokenCount: number | null;
  isEmbedded?: boolean;
  metadata?: any;
  createdAt: string;
}

export interface SearchResultItem {
  chunkId: string;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  content: string;
  startPage: number;
  endPage: number;
  charCount: number;
  tokenCount: number | null;
  similarity: number;
  metadata?: any;
}

export interface SearchRequest {
  query: string;
  documentId?: string;
  topK?: number;
  minSimilarity?: number;
}

export interface SearchResponse {
  success: boolean;
  query: string;
  topK: number;
  resultsCount: number;
  results: SearchResultItem[];
  error?: string;
}

export interface PageItem {
  id: string;
  documentId: string;
  pageNumber: number;
  text: string;
  charCount: number;
  wordCount: number;
  metadata?: any;
  createdAt: string;
}

export interface Citation {
  id: string;
  pageNumber: number;
  documentId: string;
  documentName: string;
  snippet: string;
  confidenceScore?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  citations?: Citation[];
  isDemo?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  documentId: string;
  documentName: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessageSnippet: string;
  messages: Message[];
}

export interface UserUsage {
  tier: "free" | "pro";
  documentsUsed: number;
  documentsLimit: number;
  questionsUsed: number;
  questionsLimit: number;
  fileSizeLimitMB: number;
  resetDate: string;
}

export interface PricingPlan {
  id: "free" | "pro" | "enterprise";
  name: string;
  badge?: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: { name: string; included: boolean }[];
  isPopular?: boolean;
  ctaText: string;
  note?: string;
}

export interface UserPreferences {
  name: string;
  email: string;
  theme: "light" | "dark" | "system";
  emailNotifications: boolean;
  weeklyDigest: boolean;
  usageAlerts: boolean;
}

export type PlanTier = "FREE" | "PRO" | "ENTERPRISE";

export interface UserUsageSummary {
  tier: PlanTier;
  planName: string;
  isPro: boolean;
  documents: {
    used: number;
    limit: number;
    remaining: number;
    percentage: number;
  };
  storage: {
    usedBytes: number;
    limitBytes: number;
    remainingBytes: number;
    formattedUsed: string;
    formattedLimit: string;
    percentage: number;
  };
  questions: {
    used: number;
    limit: number;
    remaining: number;
    period: string;
    percentage: number;
  };
  chunks: {
    totalExtracted: number;
    totalEmbedded: number;
  };
  limits: {
    maxFileSizeMB: number;
    maxBatchFiles: number;
    maxBatchSizeMB: number;
  };
  subscription?: {
    status: string;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: string | null;
    isStripeConfigured: boolean;
    hasCustomerId: boolean;
  };
}

