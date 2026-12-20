"use client";

import katex from "katex";
import { useMemo } from "react";

interface MathTextProps {
  expression: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Renders LaTeX/KaTeX expressions cleanly and falls back gracefully
 * to formatted plain text if parsing fails.
 */
export default function MathText({
  expression,
  displayMode = false,
  className = "",
}: MathTextProps) {
  const rendered = useMemo(() => {
    const trimmed = expression.trim();
    if (!trimmed) return { html: null, error: true, raw: expression };
    try {
      const prepared =
        displayMode && trimmed.includes("\\\\") && !trimmed.includes("\\begin{")
          ? `\\begin{gathered}${trimmed}\\end{gathered}`
          : trimmed;
      const html = katex.renderToString(prepared, {
        displayMode,
        throwOnError: true,
        strict: "ignore",
        trust: false,
      });
      return { html, error: false, raw: trimmed };
    } catch {
      return { html: null, error: true, raw: trimmed };
    }
  }, [expression, displayMode]);

  if (rendered.error || !rendered.html) {
    return (
      <span
        className={`font-mono text-sm break-words ${className}`}
        aria-label={`Math expression: ${rendered.raw}`}
      >
        {rendered.raw}
      </span>
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
}
