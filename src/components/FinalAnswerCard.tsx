"use client";

import { CheckCircle2, Lock, RotateCcw } from "lucide-react";
import type { FinalAnswer } from "@/lib/types";

interface FinalAnswerCardProps {
  isUnlocked: boolean;
  remainingSteps: number;
  finalAnswer: FinalAnswer;
  onUnlockClick: () => void;
  onRevealAllRequest: () => void;
  onNewProblem: () => void;
}

/**
 * Anti-spoiler guarantee: finalAnswer.value and finalAnswer.verification
 * are NEVER rendered in the DOM while isUnlocked is false.
 */
export default function FinalAnswerCard({
  isUnlocked,
  remainingSteps,
  finalAnswer,
  onUnlockClick,
  onRevealAllRequest,
  onNewProblem,
}: FinalAnswerCardProps) {
  if (!isUnlocked) {
    const allStepsVisible = remainingSteps === 0;
    return (
      <section
        aria-label="Locked final answer"
        className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-muted)]/65 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-base font-semibold text-[var(--text-primary)]">
                Final Answer Locked
              </h3>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                {allStepsVisible
                  ? "You've reached the last step! Ready to reveal the final answer?"
                  : `${remainingSteps} more ${remainingSteps === 1 ? "step" : "steps"} to go before unlocking the final answer.`}
              </p>
            </div>
          </div>

          {allStepsVisible ? (
            <button
              type="button"
              onClick={onUnlockClick}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Unlock Final Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={onRevealAllRequest}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Jump to Answer…
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="final-answer-heading"
      className="animate-step-reveal rounded-2xl border-2 border-[var(--success-border)] bg-[var(--success-bg)] p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--success-text)]">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Final Answer
      </div>

      <h3
        id="final-answer-heading"
        className="mt-2 font-serif text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl"
      >
        {finalAnswer.value}
      </h3>

      <div className="mt-4 rounded-xl border border-[var(--success-border)]/70 bg-[var(--bg-surface)]/80 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--success-text)]">
          Quick Verification
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
          {finalAnswer.verification}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onNewProblem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Solve Another Problem
        </button>
      </div>
    </section>
  );
}
