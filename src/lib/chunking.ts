/**
 * FolioMind — Document Text Chunking Engine
 *
 * Implements a deterministic, page-aware text chunking strategy.
 * Preserves source page boundaries and provenance for citations in later RAG phases.
 */

export interface ChunkingOptions {
  chunkSize?: number;
  chunkOverlap?: number;
  minChunkSize?: number;
}

export interface ExtractedPageInput {
  pageNumber: number;
  text: string;
}

export interface TextChunk {
  chunkIndex: number;
  content: string;
  startPage: number;
  endPage: number;
  charCount: number;
  tokenCount: number;
  metadata: {
    startPage: number;
    endPage: number;
    pages: number[];
    charCount: number;
    wordCount: number;
    tokenCount: number;
  };
}

const ENV_CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE_CHARS || "1000", 10);
const ENV_CHUNK_OVERLAP = parseInt(process.env.CHUNK_OVERLAP_CHARS || "200", 10);

export const DEFAULT_CHUNK_SIZE = isNaN(ENV_CHUNK_SIZE) ? 1000 : ENV_CHUNK_SIZE;
export const DEFAULT_CHUNK_OVERLAP = isNaN(ENV_CHUNK_OVERLAP) ? 200 : ENV_CHUNK_OVERLAP;
export const MIN_CHUNK_SIZE = 40;

interface Segment {
  text: string;
  pageNumber: number;
}

/**
 * Splits page text into semantic segments (paragraphs and sentences) while
 * preserving page provenance.
 */
function splitIntoSegments(pages: ExtractedPageInput[]): Segment[] {
  const segments: Segment[] = [];

  for (const page of pages) {
    const rawText = page.text.trim();
    if (!rawText) continue;

    // Split on double newlines (paragraphs) first
    const paragraphs = rawText.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

    for (const paragraph of paragraphs) {
      // If paragraph is reasonably sized, keep it intact
      if (paragraph.length <= DEFAULT_CHUNK_SIZE) {
        segments.push({
          text: paragraph.trim(),
          pageNumber: page.pageNumber,
        });
      } else {
        // Paragraph is long; split into sentences: period/question/exclamation followed by space or newline
        const sentences = paragraph
          .split(/(?<=[.?!])\s+(?=[A-Z0-9"'])/)
          .filter((s) => s.trim().length > 0);

        for (const sentence of sentences) {
          if (sentence.length <= DEFAULT_CHUNK_SIZE) {
            segments.push({
              text: sentence.trim(),
              pageNumber: page.pageNumber,
            });
          } else {
            // Unusually long sentence (e.g. table data or run-on code): split on words
            const words = sentence.split(/\s+/);
            let currentSlice = "";

            for (const word of words) {
              if ((currentSlice + " " + word).length > DEFAULT_CHUNK_SIZE) {
                if (currentSlice.trim()) {
                  segments.push({
                    text: currentSlice.trim(),
                    pageNumber: page.pageNumber,
                  });
                }
                currentSlice = word;
              } else {
                currentSlice = currentSlice ? currentSlice + " " + word : word;
              }
            }

            if (currentSlice.trim()) {
              segments.push({
                text: currentSlice.trim(),
                pageNumber: page.pageNumber,
              });
            }
          }
        }
      }
    }
  }

  return segments;
}

/**
 * Deterministically chunks extracted pages into overlapping text segments.
 *
 * Provenance Guarantee:
 * - Every chunk records `startPage` and `endPage`.
 * - Cross-page chunks retain the full set of pages they draw content from.
 * - Single-page chunks have `startPage === endPage`.
 */
export function chunkExtractedPages(
  pages: ExtractedPageInput[],
  options: ChunkingOptions = {}
): TextChunk[] {
  const chunkSize = options.chunkSize || DEFAULT_CHUNK_SIZE;
  const chunkOverlap = options.chunkOverlap || DEFAULT_CHUNK_OVERLAP;
  const minChunkSize = options.minChunkSize || MIN_CHUNK_SIZE;

  const segments = splitIntoSegments(pages);

  if (segments.length === 0) {
    return [];
  }

  const chunks: TextChunk[] = [];
  let currentSegments: Segment[] = [];
  let currentLength = 0;
  let chunkIndex = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const segLength = seg.text.length + 1; // +1 for spacing

    if (currentLength + segLength > chunkSize && currentSegments.length > 0) {
      // Finalize current chunk
      const content = currentSegments.map((s) => s.text).join("\n\n").trim();

      if (content.length >= minChunkSize) {
        const pagesInChunk = Array.from(new Set(currentSegments.map((s) => s.pageNumber))).sort(
          (a, b) => a - b
        );
        const startPage = pagesInChunk[0];
        const endPage = pagesInChunk[pagesInChunk.length - 1];
        const wordCount = content.split(/\s+/).filter(Boolean).length;
        // Approximate token count: ~1.33 tokens per English word
        const tokenCount = Math.ceil(wordCount * 1.33);

        chunks.push({
          chunkIndex: chunkIndex++,
          content,
          startPage,
          endPage,
          charCount: content.length,
          tokenCount,
          metadata: {
            startPage,
            endPage,
            pages: pagesInChunk,
            charCount: content.length,
            wordCount,
            tokenCount,
          },
        });
      }

      // Compute overlap: retain trailing segments whose combined length <= chunkOverlap
      let overlapLength = 0;
      const overlapSegments: Segment[] = [];

      for (let j = currentSegments.length - 1; j >= 0; j--) {
        const candidate = currentSegments[j];
        if (overlapLength + candidate.text.length <= chunkOverlap) {
          overlapSegments.unshift(candidate);
          overlapLength += candidate.text.length;
        } else {
          break;
        }
      }

      currentSegments = overlapSegments;
      currentLength = overlapSegments.reduce((acc, s) => acc + s.text.length + 1, 0);
    }

    currentSegments.push(seg);
    currentLength += segLength;
  }

  // Finalize the last remaining chunk
  if (currentSegments.length > 0) {
    const content = currentSegments.map((s) => s.text).join("\n\n").trim();

    if (content.length > 0) {
      const pagesInChunk = Array.from(new Set(currentSegments.map((s) => s.pageNumber))).sort(
        (a, b) => a - b
      );
      const startPage = pagesInChunk[0];
      const endPage = pagesInChunk[pagesInChunk.length - 1];
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      const tokenCount = Math.ceil(wordCount * 1.33);

      chunks.push({
        chunkIndex: chunkIndex++,
        content,
        startPage,
        endPage,
        charCount: content.length,
        tokenCount,
        metadata: {
          startPage,
          endPage,
          pages: pagesInChunk,
          charCount: content.length,
          wordCount,
          tokenCount,
        },
      });
    }
  }

  return chunks;
}
