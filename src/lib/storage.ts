import type { SavedSession, StudyMode } from "./types";

const HISTORY_KEY = "mwps_history_v1";
const ACTIVE_SESSION_KEY = "mwps_active_session_v1";
const THEME_KEY = "mwps_theme_v1";
const MODE_KEY = "mwps_mode_v1";
const MAX_HISTORY_ITEMS = 30;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadHistory(): SavedSession[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ITEMS) as SavedSession[];
  } catch {
    return [];
  }
}

export function saveHistory(sessions: SavedSession[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(sessions.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertHistorySession(session: SavedSession): SavedSession[] {
  const existing = loadHistory();
  const filtered = existing.filter((item) => item.id !== session.id);
  const updated = [session, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  saveHistory(updated);
  return updated;
}

export function deleteHistorySession(id: string): SavedSession[] {
  const existing = loadHistory();
  const updated = existing.filter((item) => item.id !== id);
  saveHistory(updated);
  if (loadActiveSessionId() === id) {
    saveActiveSessionId(null);
  }
  return updated;
}

export function clearAllHistory(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function loadActiveSessionId(): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveActiveSessionId(id: string | null): void {
  if (!isBrowser()) return;
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_SESSION_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadTheme(): "light" | "dark" {
  if (!isBrowser()) return "light";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore
  }
  return "light";
}

export function saveTheme(theme: "light" | "dark"): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadPreferredMode(): StudyMode {
  if (!isBrowser()) return "guided";
  try {
    const saved = window.localStorage.getItem(MODE_KEY);
    if (saved === "guided" || saved === "practice") return saved;
  } catch {
    // Ignore
  }
  return "guided";
}

export function savePreferredMode(mode: StudyMode): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Ignore
  }
}
