"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  Info,
  Lightbulb,
  PenLine,
  RotateCcw,
} from "lucide-react";
import { useEffect, useRef } from "react";
import type { SavedSession, StudyMode } from "@/lib/types";
import FinalAnswerCard from "./FinalAnswerCard";
import MathText from "./MathText";
import ProgressBar from "./ProgressBar";
import StepCard from "./StepCard";

interface StepWorkspaceProps {
  session: SavedSession;
  mode: StudyMode;
  onModeChange: (mode: StudyMode) => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onJumpToStep: (stepNumber: number) => void;
  onToggleHint: (stepNumber: number) => void;
  onCheckAnswer: (stepNumber: number, input: string) => void;
  onRequestRevealAll: () => void;
  onUnlockFinalAnswer: () => void;
  onNewProblem: () => void;
  focusStepRequest: { stepNumber: number; seq: number } | null;
}

export default function StepWorkspace({
  session,
  mode,
  onModeChange,
  onNextStep,
  onPrevStep,
  onJumpToStep,
  onToggleHint,
  onCheckAnswer,
  onRequestRevealAll,
  onUnlockFinalAnswer,
  onNewProblem,
  focusStepRequest,
}: StepWorkspaceProps) {
  const stepRefs = useRef<Record<number, HTMLElement | null>>({});

  const totalSteps = session.solution.steps.length;
  const visibleSteps = session.solution.steps.slice(0, session.revealedCount);
  const remainingSteps = Math.max(0, totalSteps - session.revealedCount);
  const canRevealMore = session.revealedCount < totalSteps;
  const canGoPrev = session.activeStepNumber > 1;
  const currentHintOpen = session.revealedHints.includes(session.activeStepNumber);

  // Smoothly scroll and manage focus when a new step is revealed or navigated to
  useEffect(() => {
    if (!focusStepRequest) return;
    const el = stepRefs.current[focusStepRequest.stepNumber];
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      el.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusStepRequest]);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:pb-14 lg:pt-8">
      {/* Notice Banner (e.g. fallback solver message) */}
      {session.notice && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-[var(--hint-border)] bg-[var(--hint-bg)] px-4 py-2.5 text-xs font-medium text-[var(--hint-text)]"
        >
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{session.notice}</span>
        </div>
      )}

      {/* Mobile mode toggle */}
      <div
        className="mb-5 flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1 md:hidden"
        role="group"
        aria-label="Learning mode"
      >
        <button
          type="button"
          onClick={() => onModeChange("guided")}
          aria-pressed={mode === "guided"}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all ${
            mode === "guided"
              ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Guided Reveal
        </button>
        <button
          type="button"
          onClick={() => onModeChange("practice")}
          aria-pressed={mode === "practice"}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all ${
            mode === "practice"
              ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
          Try It Yourself
        </button>
      </div>

      {/* 2-column desktop split: Sticky Problem + Controls | Step Stack */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(310px,370px)_1fr] lg:items-start lg:gap-8">
        {/* LEFT COLUMN (Pinned Problem Statement & Controls) */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-text)]">
                {session.solution.category}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                {session.source === "local-engine" ? "Built-in solver" : "AI step engine"}
              </span>
            </div>

            <h1 className="mt-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Problem Statement
            </h1>
            <p className="mt-1.5 whitespace-pre-wrap font-serif text-[17px] leading-relaxed text-[var(--text-primary)]">
              {session.problemText}
            </p>

            {/* Variables dictionary */}
            {session.solution.variables.length > 0 && (
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Defined Variables
                </h2>
                <ul className="mt-2.5 space-y-2">
                  {session.solution.variables.map((v) => (
                    <li
                      key={`${v.symbol}-${v.meaning}`}
                      className="flex items-baseline gap-2.5 text-sm"
                    >
                      <span className="inline-flex shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-0.5 text-[var(--text-primary)]">
                        <MathText expression={v.symbol} />
                      </span>
                      <span className="text-xs leading-snug text-[var(--text-secondary)]">
                        {v.meaning}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Progress bar + dot stepper */}
            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <ProgressBar
                totalSteps={totalSteps}
                revealedCount={session.revealedCount}
                activeStepNumber={session.activeStepNumber}
                finalUnlocked={session.finalAnswerUnlocked}
                onJumpToStep={onJumpToStep}
              />
            </div>

            {/* Desktop Primary Controls */}
            <div className="mt-5 hidden flex-col gap-2.5 lg:flex">
              {canRevealMore ? (
                <button
                  type="button"
                  onClick={onNextStep}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
                >
                  Reveal Step {session.revealedCount + 1}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : !session.finalAnswerUnlocked ? (
                <button
                  type="button"
                  onClick={onUnlockFinalAnswer}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Unlock Final Answer
                </button>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onPrevStep}
                  disabled={!canGoPrev}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => onToggleHint(session.activeStepNumber)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--hint-border)] hover:bg-[var(--hint-bg)] hover:text-[var(--hint-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  {currentHintOpen ? (
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {currentHintOpen ? "Hide Hint" : "Hint"}
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={onNewProblem}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  New Problem
                </button>

                {!session.finalAnswerUnlocked && canRevealMore && (
                  <button
                    type="button"
                    onClick={onRequestRevealAll}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Reveal All
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Keyboard shortcut helper (desktop only) */}
          <div className="hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/55 px-4 py-3 text-[11px] text-[var(--text-muted)] lg:block">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span>
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  →
                </kbd>{" "}
                or{" "}
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  Space
                </kbd>{" "}
                Next
              </span>
              <span>
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  ←
                </kbd>{" "}
                Prev
              </span>
              <span>
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  H
                </kbd>{" "}
                Hint
              </span>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN (Revealed Steps Stack) */}
        <section className="space-y-4" aria-label="Step-by-step solution">
          {/* ONLY already-revealed steps are rendered in the DOM */}
          {visibleSteps.map((step) => (
            <StepCard
              key={`${session.id}-step-${step.stepNumber}`}
              step={step}
              totalSteps={totalSteps}
              isCurrent={step.stepNumber === session.activeStepNumber}
              isLatestRevealed={step.stepNumber === session.revealedCount}
              mode={mode}
              hintOpen={session.revealedHints.includes(step.stepNumber)}
              onToggleHint={() => onToggleHint(step.stepNumber)}
              checkState={session.checkedSteps[step.stepNumber]}
              onCheckAnswer={onCheckAnswer}
              stepRef={(el) => {
                stepRefs.current[step.stepNumber] = el;
              }}
            />
          ))}

          {/* Locked future-step preview bar (contains NO solution text) */}
          {remainingSteps > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/60 px-5 py-4">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Next: Step {session.revealedCount + 1} of {totalSteps}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {remainingSteps - 1 > 0
                    ? `${remainingSteps - 1} additional ${
                        remainingSteps - 1 === 1 ? "step" : "steps"
                      } hidden to prevent spoilers.`
                    : "Final calculation/verification step is hidden until you reveal it."}
                </p>
              </div>
              <button
                type="button"
                onClick={onNextStep}
                className="hidden items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] lg:inline-flex"
              >
                Next Step
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Final Answer Card (strictly locked until reached or confirmed) */}
          <FinalAnswerCard
            isUnlocked={session.finalAnswerUnlocked}
            remainingSteps={remainingSteps}
            finalAnswer={session.solution.finalAnswer}
            onUnlockClick={onUnlockFinalAnswer}
            onRevealAllRequest={onRequestRevealAll}
            onNewProblem={onNewProblem}
          />
        </section>
      </div>

      {/* Mobile thumb-friendly fixed bottom navigation */}
      <nav
        aria-label="Mobile step controls"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={!canGoPrev}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2.5 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>

          <button
            type="button"
            onClick={() => onToggleHint(session.activeStepNumber)}
            className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-semibold ${
              currentHintOpen
                ? "border-[var(--hint-border)] bg-[var(--hint-bg)] text-[var(--hint-text)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            }`}
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            {currentHintOpen ? "Hide Hint" : "Hint"}
          </button>

          {canRevealMore ? (
            <button
              type="button"
              onClick={onNextStep}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--accent)] py-2.5 text-xs font-semibold text-white"
            >
              Next Step
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={session.finalAnswerUnlocked ? onNewProblem : onUnlockFinalAnswer}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--accent)] py-2.5 text-xs font-semibold text-white"
            >
              {session.finalAnswerUnlocked ? "New" : "Answer"}
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
