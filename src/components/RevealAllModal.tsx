"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useRef } from "react";

interface RevealAllModalProps {
  isOpen: boolean;
  remainingSteps: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function RevealAllModal({
  isOpen,
  remainingSteps,
  onCancel,
  onConfirm,
}: RevealAllModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reveal-all-title"
      aria-describedby="reveal-all-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="animate-step-reveal w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--hint-bg)] text-[var(--hint-text)]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="reveal-all-title"
          className="mt-4 font-serif text-xl font-semibold text-[var(--text-primary)]"
        >
          Are you sure?
        </h2>
        <p
          id="reveal-all-desc"
          className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]"
        >
          You still have{" "}
          <span className="font-semibold text-[var(--text-primary)]">
            {remainingSteps} hidden {remainingSteps === 1 ? "step" : "steps"}
          </span>{" "}
          and the final answer locked. Try revealing just the next step or using a hint first for
          better recall.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
          >
            Keep Stepping
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            Reveal All &amp; Answer
          </button>
        </div>
      </div>
    </div>
  );
}
