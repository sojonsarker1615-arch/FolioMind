"use client";

import * as React from "react";
import { Copy, Check, Bookmark } from "lucide-react";
import { Citation } from "@/types";

interface MessageContentProps {
  content: string;
  isStreaming?: boolean;
  citations?: Citation[];
  onCitationClick?: (citation: Citation) => void;
}

export function MessageContent({
  content,
  isStreaming = false,
  citations,
  onCitationClick,
}: MessageContentProps) {
  const [copiedCodeIdx, setCopiedCodeIdx] = React.useState<number | null>(null);

  const handleCopyCode = (codeText: string, idx: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  // Helper to render inline elements (citations, bold, italic, code)
  const renderInline = (text: string) => {
    return renderInlineFormatted(text, citations, onCitationClick);
  };

  // Parse markdown blocks (code fences, tables, headings, lists, paragraphs)
  const renderedBlocks = React.useMemo(() => {
    if (!content) return null;

    const lines = content.split("\n");
    const blocks: React.ReactNode[] = [];
    let i = 0;
    let blockKey = 0;

    while (i < lines.length) {
      const line = lines[i];

      // 1. Fenced Code Block: ```lang ... ```
      if (line.trim().startsWith("```")) {
        const lang = line.trim().slice(3).trim() || "code";
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        const fullCode = codeLines.join("\n");
        const currentCodeIdx = blockKey;

        blocks.push(
          <div
            key={`code-${blockKey++}`}
            className="my-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 shadow-sm"
          >
            <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-950/80 border-b border-slate-800 text-[11px] font-mono text-slate-400">
              <span className="uppercase">{lang}</span>
              <button
                type="button"
                onClick={() => handleCopyCode(fullCode, currentCodeIdx)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors"
                title="Copy code snippet"
              >
                {copiedCodeIdx === currentCodeIdx ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed text-slate-200">
              <code>{fullCode}</code>
            </pre>
          </div>
        );
        continue;
      }

      // 2. Markdown Table: lines starting and ending with |
      if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
          tableLines.push(lines[i].trim());
          i++;
        }

        if (tableLines.length >= 2) {
          const headerRow = tableLines[0]
            .split("|")
            .slice(1, -1)
            .map((c) => c.trim());
          // tableLines[1] is typically separator |---|---|
          const bodyRows = tableLines.slice(2).map((row) =>
            row
              .split("|")
              .slice(1, -1)
              .map((c) => c.trim())
          );

          blocks.push(
            <div
              key={`tbl-${blockKey++}`}
              className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-foreground font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    {headerRow.map((cell, colIdx) => (
                      <th key={colIdx} className="px-3 py-2 border-r last:border-r-0 border-slate-200 dark:border-slate-700">
                        {renderInline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bodyRows.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      className={rowIdx % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/50 dark:bg-slate-800/30"}
                    >
                      {row.map((cell, cellIdx) => (
                        <td key={cellIdx} className="px-3 py-2 border-r last:border-r-0 border-slate-200/60 dark:border-slate-800/60 text-slate-700 dark:text-slate-300">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          continue;
        }
      }

      // 3. Blockquotes: > quote
      if (line.trim().startsWith(">")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s*/, ""));
          i++;
        }
        blocks.push(
          <blockquote
            key={`quote-${blockKey++}`}
            className="my-2.5 pl-3.5 border-l-2 border-primary/60 italic text-slate-600 dark:text-slate-300 text-xs sm:text-sm bg-primary/5 py-1.5 rounded-r-lg"
          >
            {quoteLines.map((qLine, qIdx) => (
              <p key={qIdx} className="leading-relaxed">
                {renderInline(qLine)}
              </p>
            ))}
          </blockquote>
        );
        continue;
      }

      // 4. Headings: ### H3, ## H2, # H1
      if (line.trim().startsWith("### ")) {
        blocks.push(
          <h4 key={`h3-${blockKey++}`} className="font-bold text-xs sm:text-sm text-foreground mt-3 mb-1 tracking-tight">
            {renderInline(line.trim().slice(4))}
          </h4>
        );
        i++;
        continue;
      }
      if (line.trim().startsWith("## ")) {
        blocks.push(
          <h3 key={`h2-${blockKey++}`} className="font-bold text-sm sm:text-base text-foreground mt-3.5 mb-1.5 tracking-tight border-b border-slate-100 dark:border-slate-800 pb-1">
            {renderInline(line.trim().slice(3))}
          </h3>
        );
        i++;
        continue;
      }
      if (line.trim().startsWith("# ")) {
        blocks.push(
          <h2 key={`h1-${blockKey++}`} className="font-bold text-base sm:text-lg text-foreground mt-4 mb-2 tracking-tight">
            {renderInline(line.trim().slice(2))}
          </h2>
        );
        i++;
        continue;
      }

      // 5. Bullet Lists: - item or * item
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const listItems: string[] = [];
        while (
          i < lines.length &&
          (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
        ) {
          listItems.push(lines[i].trim().slice(2));
          i++;
        }
        blocks.push(
          <ul key={`ul-${blockKey++}`} className="my-2 space-y-1 pl-4 list-disc text-xs sm:text-sm text-foreground/90">
            {listItems.map((item, itemIdx) => (
              <li key={itemIdx} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // 6. Numbered Lists: 1. item
      if (/^\d+\.\s/.test(line.trim())) {
        const listItems: string[] = [];
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
          listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        blocks.push(
          <ol key={`ol-${blockKey++}`} className="my-2 space-y-1 pl-4 list-decimal text-xs sm:text-sm text-foreground/90">
            {listItems.map((item, itemIdx) => (
              <li key={itemIdx} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ol>
        );
        continue;
      }

      // 7. Regular paragraph / text line
      if (line.trim() === "") {
        // Spacer for empty lines
        blocks.push(<div key={`space-${blockKey++}`} className="h-1.5" />);
      } else {
        blocks.push(
          <p key={`p-${blockKey++}`} className="text-xs sm:text-sm leading-relaxed text-foreground/90 break-words">
            {renderInline(line)}
          </p>
        );
      }
      i++;
    }

    return blocks;
  }, [content, copiedCodeIdx, citations, onCitationClick]);

  return (
    <div className="space-y-1.5 font-sans leading-relaxed text-foreground">
      {renderedBlocks}
      {isStreaming && (
        <span className="inline-block w-1.5 h-4 ml-0.5 bg-primary animate-pulse align-middle rounded-full" />
      )}
    </div>
  );
}

/**
 * Handles inline formatting: **bold**, *italic*, `code`, and [Page X] / [Doc: ...] citations.
 * Works seamlessly with English, Bengali, and Unicode text.
 */
function renderInlineFormatted(
  text: string,
  citations?: Citation[],
  onCitationClick?: (citation: Citation) => void
): React.ReactNode {
  if (!text) return null;

  // Split by inline code: `code`
  const codeParts = text.split(/(`[^`]+`)/g);

  return codeParts.map((part, pIdx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={pIdx}
          className="px-1.5 py-0.5 rounded-md font-mono text-[11px] bg-slate-100 dark:bg-slate-800 text-primary border border-slate-200/80 dark:border-slate-700/80"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Split by bold: **bold**
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);

    return boldParts.map((bPart, bIdx) => {
      if (bPart.startsWith("**") && bPart.endsWith("**") && bPart.length > 4) {
        return (
          <strong key={`${pIdx}-${bIdx}`} className="font-semibold text-foreground">
            {renderCitationMatches(bPart.slice(2, -2), citations, onCitationClick, `${pIdx}-${bIdx}`)}
          </strong>
        );
      }

      // Split by italic: *italic*
      const italicParts = bPart.split(/(\*[^*]+\*)/g);
      return italicParts.map((iPart, iIdx) => {
        if (iPart.startsWith("*") && iPart.endsWith("*") && iPart.length > 2) {
          return (
            <em key={`${pIdx}-${bIdx}-${iIdx}`} className="italic">
              {renderCitationMatches(iPart.slice(1, -1), citations, onCitationClick, `${pIdx}-${bIdx}-${iIdx}`)}
            </em>
          );
        }
        return renderCitationMatches(iPart, citations, onCitationClick, `${pIdx}-${bIdx}-${iIdx}`);
      });
    });
  });
}

/**
 * Recognizes citation tags like [Page 4], [Page 2-3], [Doc: Q3 Report, p. 12]
 * and converts them into interactive buttons that invoke the citation inspector modal.
 */
function renderCitationMatches(
  text: string,
  citations?: Citation[],
  onCitationClick?: (citation: Citation) => void,
  prefixKey = ""
): React.ReactNode {
  if (!text) return null;

  // Pattern matches [Page 4], [Page 4-5], [Doc: ...], etc.
  const citationPattern = /(\[(?:Page\s*\d+(?:-\d+)?|Doc:\s*[^\]]+)\])/gi;
  const segments = text.split(citationPattern);

  if (segments.length <= 1) {
    return text;
  }

  return segments.map((seg, sIdx) => {
    if (citationPattern.test(seg)) {
      // Extract page number if present
      const pageMatch = seg.match(/Page\s*(\d+)/i) || seg.match(/p\.\s*(\d+)/i);
      const pageNum = pageMatch ? parseInt(pageMatch[1], 10) : null;

      // Find best-matching citation object
      const matchedCitation =
        pageNum !== null
          ? citations?.find((c) => c.pageNumber === pageNum) || citations?.[0]
          : citations?.[0];

      if (matchedCitation && onCitationClick) {
        return (
          <button
            key={`${prefixKey}-cit-${sIdx}`}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCitationClick(matchedCitation);
            }}
            className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-colors align-baseline cursor-pointer"
            title={`Inspect verified ground-truth from ${matchedCitation.documentName}, Page ${matchedCitation.pageNumber}`}
          >
            <Bookmark className="h-3 w-3 inline shrink-0" />
            <span>{seg}</span>
          </button>
        );
      }

      return (
        <span
          key={`${prefixKey}-cit-${sIdx}`}
          className="inline-flex items-center gap-0.5 mx-0.5 px-1.5 py-0.2 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 align-baseline"
        >
          {seg}
        </span>
      );
    }

    return seg;
  });
}
