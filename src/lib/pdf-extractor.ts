import { getDocumentProxy, extractText, getMeta } from "unpdf";
import { validatePdfBuffer } from "@/lib/storage";

export interface ExtractedPage {
  pageNumber: number; // 1-indexed (1, 2, 3...)
  text: string;
  charCount: number;
  wordCount: number;
}

export interface ExtractedPdfResult {
  totalPages: number;
  pages: ExtractedPage[];
  totalChars: number;
  totalWords: number;
  metadata?: Record<string, any>;
  initialSummary: string;
}

const MAX_PAGE_COUNT = parseInt(process.env.MAX_PAGE_COUNT || "100", 10);

/**
 * Normalizes page text: standardizes line breaks, removes unprintable control characters,
 * trims line whitespace, and preserves paragraph spacing.
 */
function normalizeText(raw: string): string {
  if (!raw) return "";

  return raw
    // Replace CRLF / CR with standard newline
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    // Remove null bytes and unprintable control characters (except newline \n and tab \t)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    // Normalize excessive spaces/tabs on individual lines
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    // Consolidate three or more consecutive newlines into double newlines (paragraphs)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extracts a concise preview summary from the initial pages of text.
 */
function extractSummaryPreview(pages: ExtractedPage[]): string {
  const combined = pages
    .slice(0, 3)
    .map((p) => p.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!combined) {
    return "Document processed successfully. Extracted text is ready for citation and querying.";
  }

  if (combined.length <= 220) {
    return combined;
  }

  // Find natural sentence or word break around 200 characters
  const truncated = combined.substring(0, 200);
  const lastSpace = truncated.lastIndexOf(" ");
  return (lastSpace > 140 ? truncated.substring(0, lastSpace) : truncated) + "...";
}

/**
 * Extracts page-aware text and metadata from a PDF binary buffer.
 *
 * Security & Validation:
 * - Validates binary magic bytes (%PDF-)
 * - Detects and reports password-protected / encrypted PDFs
 * - Enforces maximum page limits (default 100 pages)
 * - Identifies scanned / image-only documents and honestly reports OCR limitations
 */
export async function extractPdfText(
  buffer: Buffer,
  filename = "document.pdf"
): Promise<ExtractedPdfResult> {
  // 1. Initial binary signature validation
  const validation = validatePdfBuffer(buffer, filename);
  if (!validation.isValid) {
    throw new Error(validation.error || "Invalid PDF document buffer.");
  }

  // 2. Load PDF document proxy safely
  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(buffer));
  } catch (err: any) {
    const errorMsg = String(err?.message || err).toLowerCase();
    if (errorMsg.includes("password") || errorMsg.includes("encrypt")) {
      throw new Error(
        "The PDF document is encrypted or password-protected and cannot be processed."
      );
    }
    if (errorMsg.includes("invalid") || errorMsg.includes("format")) {
      throw new Error("The PDF document structure is malformed or corrupted.");
    }
    throw new Error(`Failed to parse PDF document: ${err?.message || "Unknown error"}`);
  }

  // 3. Page count limit enforcement
  const totalPages = pdf.numPages;
  if (!totalPages || totalPages < 1) {
    throw new Error("The PDF document contains no pages.");
  }

  if (totalPages > MAX_PAGE_COUNT) {
    throw new Error(
      `Document has ${totalPages} pages, exceeding the maximum allowed limit of ${MAX_PAGE_COUNT} pages.`
    );
  }

  // 4. Extract text per page
  let extractionResult;
  try {
    extractionResult = await extractText(pdf, { mergePages: false });
  } catch (err: any) {
    throw new Error(`Failed to extract text from PDF pages: ${err?.message || "Unknown error"}`);
  }

  const rawPages = Array.isArray(extractionResult.text)
    ? extractionResult.text
    : [extractionResult.text || ""];

  const pages: ExtractedPage[] = [];
  let totalChars = 0;
  let totalWords = 0;

  for (let i = 0; i < totalPages; i++) {
    const rawText = rawPages[i] || "";
    const cleanText = normalizeText(rawText);
    const charCount = cleanText.length;
    const wordCount = cleanText ? cleanText.split(/\s+/).filter(Boolean).length : 0;

    pages.push({
      pageNumber: i + 1, // 1-indexed
      text: cleanText,
      charCount,
      wordCount,
    });

    totalChars += charCount;
    totalWords += wordCount;
  }

  // 5. Check for empty or image-only scanned PDFs
  if (totalChars === 0) {
    throw new Error(
      "No extractable text was found in the document. Scanned or image-only documents requiring OCR are not currently supported."
    );
  }

  // 6. Extract safe document metadata
  let metadata: Record<string, any> = {};
  try {
    const meta = await getMeta(pdf);
    if (meta && meta.info) {
      metadata = {
        title: meta.info.Title || null,
        author: meta.info.Author || null,
        creator: meta.info.Creator || null,
        producer: meta.info.Producer || null,
        creationDate: meta.info.CreationDate || null,
      };
    }
  } catch {
    // Non-fatal; continue if metadata parsing fails
  }

  const initialSummary = extractSummaryPreview(pages);

  return {
    totalPages,
    pages,
    totalChars,
    totalWords,
    metadata,
    initialSummary,
  };
}
