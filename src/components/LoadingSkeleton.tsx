"use client";

import { Sparkles } from "lucide-react";

export default function LoadingSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-3xl space-y-5 px-4 py-10 sm:px-6"
      role="status"
      aria-live="polite"
      aria-label="Breaking down the problem"
    >
      <div className="flex items-center justify-center gap-2.5 text-sm font-medium text-[var(--accent-text)]">
        <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
        <span>Breaking down the problem into logical steps…</span>
      </div>

      {/* Problem card skeleton */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs">
        <div className="mb-3 h-3 w-28 animate-pulse rounded-full bg-[var(--bg-muted)]" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-muted)]" />
        </div>
      </div>

      {/* Step 1 skeleton */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-full bg-[var(--accent-soft)]" />
          <div className="h-5 w-48 animate-pulse rounded bg-[var(--bg-muted)]" />
        </div>
        <div className="space-y-2.5">
          <div className="h-4 w-11/12 animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--bg-muted)]" />
        </div>
        <div className="mt-5 h-14 w-full animate-pulse rounded-xl bg-[var(--bg-muted)]" />
      </div>

      {/* Locked placeholder bar */}
      <div className="flex items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] px-5 py-4">
        <div className="h-3.5 w-44 animate-pulse rounded bg-[var(--bg-muted)]" />
        <div className="h-3.5 w-16 animate-pulse rounded bg-[var(--bg-muted)]" />
      </div>
    </div>
  );
}
