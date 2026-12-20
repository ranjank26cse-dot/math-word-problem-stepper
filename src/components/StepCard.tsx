"use client";

import {
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type { SolutionStep, StepCheckState, StudyMode } from "@/lib/types";
import MathText from "./MathText";

interface StepCardProps {
  step: SolutionStep;
  totalSteps: number;
  isCurrent: boolean;
  isLatestRevealed: boolean;
  mode: StudyMode;
  hintOpen: boolean;
  onToggleHint: () => void;
  checkState?: StepCheckState;
  onCheckAnswer: (stepNumber: number, input: string) => void;
  stepRef?: (el: HTMLElement | null) => void;
}

export default function StepCard({
  step,
  totalSteps,
  isCurrent,
  isLatestRevealed,
  mode,
  hintOpen,
  onToggleHint,
  checkState,
  onCheckAnswer,
  stepRef,
}: StepCardProps) {
  const [draft, setDraft] = useState(checkState?.input ?? "");
  const [peekedMath, setPeekedMath] = useState(false);

  const isVerificationStep = step.stepNumber === totalSteps;
  const shouldGateMath =
    mode === "practice" &&
    step.stepNumber > 1 &&
    !peekedMath &&
    checkState?.status !== "correct";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onCheckAnswer(step.stepNumber, draft);
  };

  return (
    <article
      ref={stepRef}
      tabIndex={-1}
      data-step-card={step.stepNumber}
      aria-labelledby={`step-heading-${step.stepNumber}`}
      className={`animate-step-reveal rounded-2xl border bg-[var(--bg-surface)] p-5 transition-all sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        isCurrent
          ? "border-[var(--accent)]/55 shadow-md shadow-black/[0.03]"
          : "border-[var(--border-subtle)] shadow-xs"
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              isCurrent
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--accent-soft)] text-[var(--accent-text)]"
            }`}
          >
            {step.stepNumber}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Step {step.stepNumber} of {totalSteps}
              </span>
              {isVerificationStep && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--success-text)]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Verification
                </span>
              )}
              {isLatestRevealed && isCurrent && !isVerificationStep && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-text)]">
                  Current
                </span>
              )}
            </div>
            <h3
              id={`step-heading-${step.stepNumber}`}
              className="mt-1 font-serif text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl"
            >
              {step.title}
            </h3>
          </div>
        </div>
      </div>

      {/* Brief explanation */}
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
        {step.explanation}
      </p>

      {/* Try It Yourself gate (interactive check before revealing calculation) */}
      {shouldGateMath ? (
        <div className="mt-4 rounded-xl border border-dashed border-[var(--accent)]/40 bg-[var(--accent-soft)]/50 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-text)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Try It Yourself
          </div>
          <label
            htmlFor={`check-input-${step.stepNumber}`}
            className="mt-2 block text-sm font-medium text-[var(--text-primary)]"
          >
            {step.checkPrompt}
          </label>
          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id={`check-input-${step.stepNumber}`}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Enter value or equation…"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
            />
            <div className="flex shrink-0 gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:flex-none"
              >
                Check
              </button>
              <button
                type="button"
                onClick={() => setPeekedMath(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Reveal
              </button>
            </div>
          </form>

          {checkState && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium leading-relaxed ${
                checkState.status === "correct"
                  ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]"
                  : checkState.status === "close"
                  ? "border-[var(--hint-border)] bg-[var(--hint-bg)] text-[var(--hint-text)]"
                  : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
              }`}
            >
              {checkState.feedback}
            </div>
          )}
        </div>
      ) : (
        /* Revealed Math Expression */
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-4 py-4 text-center text-[var(--text-primary)]">
          <MathText expression={step.math} displayMode={true} />
        </div>
      )}

      {/* In Guided mode or after revealing math in practice mode, if correct feedback exists show badge */}
      {!shouldGateMath && checkState?.status === "correct" && (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--success-border)] bg-[var(--success-bg)] px-3 py-1 text-xs font-medium text-[var(--success-text)]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {checkState.feedback}
        </div>
      )}

      {/* Hint toggle bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleHint}
          aria-expanded={hintOpen}
          aria-controls={`hint-panel-${step.stepNumber}`}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            hintOpen
              ? "bg-[var(--hint-bg)] text-[var(--hint-text)] border border-[var(--hint-border)]"
              : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--hint-border)] hover:bg-[var(--hint-bg)] hover:text-[var(--hint-text)]"
          }`}
        >
          {hintOpen ? (
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {hintOpen ? "Hide Hint" : "Show Hint"}
          {isCurrent && (
            <kbd className="ml-1 hidden rounded border border-current/25 px-1 font-mono text-[10px] opacity-75 sm:inline">
              H
            </kbd>
          )}
        </button>

        {mode === "practice" && !shouldGateMath && step.stepNumber > 1 && peekedMath && checkState?.status !== "correct" && (
          <button
            type="button"
            onClick={() => setPeekedMath(false)}
            className="text-xs font-medium text-[var(--text-muted)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline"
          >
            Hide &amp; try again
          </button>
        )}
      </div>

      {/* Expandable Hint Panel */}
      {hintOpen && (
        <div
          id={`hint-panel-${step.stepNumber}`}
          role="note"
          className="animate-step-reveal mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--hint-border)] bg-[var(--hint-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--hint-text)]"
        >
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <span className="font-semibold">Hint: </span>
            {step.hint}
          </div>
        </div>
      )}
    </article>
  );
}
