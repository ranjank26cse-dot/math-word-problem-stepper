"use client";

import { BookOpen, History, Moon, PenLine, Sun } from "lucide-react";
import type { StudyMode } from "@/lib/types";

interface HeaderProps {
  mode: StudyMode;
  onModeChange: (mode: StudyMode) => void;
  historyCount: number;
  onOpenHistory: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onGoHome: () => void;
  hasActiveSession: boolean;
}

export default function Header({
  mode,
  onModeChange,
  historyCount,
  onOpenHistory,
  theme,
  onToggleTheme,
  onGoHome,
  hasActiveSession,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label="Go to Math Word Problem Stepper home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-sm transition-transform group-hover:scale-[1.03]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 17h5v-4h5V9h6" />
              <circle cx="4" cy="17" r="1.25" fill="currentColor" />
              <circle cx="9" cy="13" r="1.25" fill="currentColor" />
              <circle cx="14" cy="9" r="1.25" fill="currentColor" />
              <circle cx="20" cy="9" r="1.25" fill="currentColor" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="block truncate font-serif text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg">
              Math Stepper
            </span>
            {hasActiveSession && (
              <span className="hidden text-[11px] font-medium text-[var(--text-muted)] sm:block">
                Anti-spoiler study mode
              </span>
            )}
          </div>
        </button>

        {/* Center mode switcher (hidden on tiny screens, shown in workspace too) */}
        <div
          className="hidden items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1 md:flex"
          role="group"
          aria-label="Learning mode"
        >
          <button
            type="button"
            onClick={() => onModeChange("guided")}
            aria-pressed={mode === "guided"}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              mode === "guided"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Guided Reveal
          </button>
          <button
            type="button"
            onClick={() => onModeChange("practice")}
            aria-pressed={mode === "practice"}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              mode === "practice"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            Try It Yourself
          </button>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label={`Open problem history (${historyCount} saved)`}
          >
            <History className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] px-1.5 text-[11px] font-semibold text-[var(--accent-text)]">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
