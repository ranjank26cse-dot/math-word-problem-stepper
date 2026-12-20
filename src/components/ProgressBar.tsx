"use client";

import { Check } from "lucide-react";

interface ProgressBarProps {
  totalSteps: number;
  revealedCount: number;
  activeStepNumber: number;
  finalUnlocked: boolean;
  onJumpToStep: (stepNumber: number) => void;
}

export default function ProgressBar({
  totalSteps,
  revealedCount,
  activeStepNumber,
  finalUnlocked,
  onJumpToStep,
}: ProgressBarProps) {
  const percentage = Math.min(
    100,
    Math.round(((finalUnlocked ? totalSteps : revealedCount) / Math.max(1, totalSteps)) * 100)
  );

  return (
    <div className="space-y-2.5" aria-label="Solution progress">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-[var(--text-primary)]">
          Step {Math.min(revealedCount, totalSteps)} of {totalSteps}
        </span>
        <span className="text-[var(--text-muted)]">
          {finalUnlocked ? "Complete" : `${percentage}% revealed`}
        </span>
      </div>

      {/* Thin horizontal bar */}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-valuenow={revealedCount}
        aria-label={`Revealed ${revealedCount} of ${totalSteps} steps`}
      >
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Interactive dot stepper */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
        {Array.from({ length: totalSteps }, (_, idx) => {
          const stepNum = idx + 1;
          const isRevealed = stepNum <= revealedCount;
          const isCurrent = stepNum === activeStepNumber;
          const isCompleted = stepNum < revealedCount || finalUnlocked;

          return (
            <button
              key={stepNum}
              type="button"
              disabled={!isRevealed}
              onClick={() => onJumpToStep(stepNum)}
              aria-label={
                isRevealed
                  ? `Jump to Step ${stepNum}`
                  : `Step ${stepNum} is locked`
              }
              aria-current={isCurrent ? "step" : undefined}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isCurrent
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-xs"
                  : isCompleted
                  ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)] hover:border-[var(--accent)]"
                  : isRevealed
                  ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  : "cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-muted)] opacity-60"
              }`}
            >
              {isCompleted && !isCurrent ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                stepNum
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
