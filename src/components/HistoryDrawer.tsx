"use client";

import { Clock, History, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import type { SavedSession } from "@/lib/types";

interface HistoryDrawerProps {
  isOpen: boolean;
  sessions: SavedSession[];
  activeSessionId: string | null;
  onClose: () => void;
  onSelect: (session: SavedSession) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatRelativeTime(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(iso).toLocaleDateString();
  } catch {
    return "";
  }
}

export default function HistoryDrawer({
  isOpen,
  sessions,
  activeSessionId,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Recent problems history"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-sm flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              Saved Problems
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label="Close history drawer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {sessions.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-muted)] text-[var(--text-muted)]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                No saved problems yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                Problems you solve are automatically saved here along with your current step.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {sessions.map((session) => {
                const total = session.solution.steps.length;
                const pct = Math.min(
                  100,
                  Math.round(
                    ((session.finalAnswerUnlocked ? total : session.revealedCount) /
                      Math.max(1, total)) *
                      100
                  )
                );
                const isActive = session.id === activeSessionId;

                return (
                  <li
                    key={session.id}
                    className={`group rounded-xl border p-3.5 transition-colors ${
                      isActive
                        ? "border-[var(--accent)]/60 bg-[var(--accent-soft)]/60"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelect(session)}
                        className="min-w-0 flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                            {session.solution.category}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {formatRelativeTime(session.updatedAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug text-[var(--text-primary)]">
                          {session.solution.problemSummary}
                        </p>
                        <div className="mt-2.5 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span>
                              {session.finalAnswerUnlocked
                                ? "Completed"
                                : `Step ${session.revealedCount} of ${total}`}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                            <div
                              className={`h-full rounded-full transition-all ${
                                session.finalAnswerUnlocked
                                  ? "bg-[var(--success-text)]"
                                  : "bg-[var(--accent)]"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(session.id)}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        aria-label={`Delete saved problem: ${session.solution.problemSummary}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {sessions.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] px-5 py-3.5">
            <button
              type="button"
              onClick={onClearAll}
              className="w-full rounded-xl border border-[var(--border-strong)] py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Clear All History
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
