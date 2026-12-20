"use client";

import { useCallback, useEffect, useState } from "react";
import { checkUserAnswer } from "@/lib/check-answer";
import {
  clearAllHistory,
  deleteHistorySession,
  loadActiveSessionId,
  loadHistory,
  loadPreferredMode,
  loadTheme,
  saveActiveSessionId,
  savePreferredMode,
  saveTheme,
  upsertHistorySession,
} from "@/lib/storage";
import type {
  SampleProblem,
  SavedSession,
  SolveApiError,
  SolveApiResponse,
  StudyMode,
} from "@/lib/types";
import { validateProblemInput } from "@/lib/validation";
import Header from "./Header";
import HistoryDrawer from "./HistoryDrawer";
import LoadingSkeleton from "./LoadingSkeleton";
import ProblemInputView from "./ProblemInputView";
import RevealAllModal from "./RevealAllModal";
import StepWorkspace from "./StepWorkspace";

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function MathStepperApp() {
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mode, setMode] = useState<StudyMode>("guided");
  const [history, setHistory] = useState<SavedSession[]>([]);
  const [activeSession, setActiveSession] = useState<SavedSession | null>(null);

  const [inputText, setInputText] = useState("");
  const [inputError, setInputError] = useState<{
    message: string;
    suggestion?: string;
    canRetry?: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [focusStepRequest, setFocusStepRequest] = useState<{
    stepNumber: number;
    seq: number;
  } | null>(null);

  // Hydrate client state from localStorage without synchronous setState in effect
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedTheme = loadTheme();
      const savedMode = loadPreferredMode();
      const savedHistory = loadHistory();
      const savedActiveId = loadActiveSessionId();

      setTheme(savedTheme);
      setMode(savedMode);
      setHistory(savedHistory);

      if (savedActiveId) {
        const found = savedHistory.find((s) => s.id === savedActiveId);
        if (found) {
          setActiveSession(found);
          setInputText(found.problemText);
        }
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Synchronize theme class with the DOM
  useEffect(() => {
    if (!hydrated) return;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme, hydrated]);

  // Helper to update active session and persist to localStorage
  const commitSessionUpdate = useCallback((updated: SavedSession) => {
    const stamped: SavedSession = {
      ...updated,
      updatedAt: new Date().toISOString(),
    };
    setActiveSession(stamped);
    saveActiveSessionId(stamped.id);
    const nextHistory = upsertHistorySession(stamped);
    setHistory(nextHistory);
  }, []);

  const announce = useCallback((msg: string) => {
    setAnnouncement("");
    window.setTimeout(() => setAnnouncement(msg), 20);
  }, []);

  const requestStepFocus = useCallback((stepNumber: number) => {
    setFocusStepRequest((prev) => ({
      stepNumber,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, []);

  // Toggle light/dark theme
  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      saveTheme(next);
      if (next === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  }, []);

  // Switch Guided Reveal / Try It Yourself mode
  const handleModeChange = useCallback(
    (nextMode: StudyMode) => {
      setMode(nextMode);
      savePreferredMode(nextMode);
      if (activeSession) {
        commitSessionUpdate({ ...activeSession, mode: nextMode });
      }
      announce(
        nextMode === "practice"
          ? "Switched to Try It Yourself mode."
          : "Switched to Guided Reveal mode."
      );
    },
    [activeSession, commitSessionUpdate, announce]
  );

  // Submit word problem to /api/solve
  const submitProblemText = useCallback(
    async (rawText: string) => {
      const validation = validateProblemInput(rawText);
      if (!validation.valid) {
        setInputError({
          message: validation.error ?? "Please enter a valid math word problem.",
          suggestion: validation.suggestion,
          canRetry: false,
        });
        return;
      }

      setInputError(null);
      setIsLoading(true);
      announce("Breaking down the problem into steps.");

      try {
        const res = await fetch("/api/solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ problem: validation.sanitized }),
        });

        const payload = (await res.json()) as SolveApiResponse | SolveApiError;

        if (!res.ok || !("solution" in payload)) {
          const errPayload = payload as SolveApiError;
          setInputError({
            message:
              errPayload.error ??
              "Something went wrong while breaking down your problem.",
            suggestion: errPayload.suggestion,
            canRetry: res.status >= 500 || res.status === 429,
          });
          setIsLoading(false);
          return;
        }

        const now = new Date().toISOString();
        const newSession: SavedSession = {
          id: generateId(),
          problemText: validation.sanitized,
          createdAt: now,
          updatedAt: now,
          solution: payload.solution,
          source: payload.source,
          notice: payload.notice,
          revealedCount: 1, // Strictly lock all future steps
          revealAllConfirmed: false,
          finalAnswerUnlocked: false,
          revealedHints: [],
          checkedSteps: {},
          activeStepNumber: 1,
          mode,
        };

        commitSessionUpdate(newSession);
        requestStepFocus(1);
        announce(
          `Ready. Step 1 of ${payload.solution.steps.length}: ${payload.solution.steps[0].title}.`
        );
      } catch {
        setInputError({
          message:
            "Unable to reach the solver right now. Your problem text is still saved below.",
          suggestion: "Check your connection and click Retry.",
          canRetry: true,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [mode, commitSessionUpdate, requestStepFocus, announce]
  );

  // Instant load for curated preset samples via the same state contract
  const handleSelectSample = useCallback(
    (sample: SampleProblem) => {
      setInputText(sample.problemText);
      setInputError(null);
      const now = new Date().toISOString();
      const newSession: SavedSession = {
        id: generateId(),
        problemText: sample.problemText,
        createdAt: now,
        updatedAt: now,
        solution: sample.solution,
        source: "local-engine",
        revealedCount: 1,
        revealAllConfirmed: false,
        finalAnswerUnlocked: false,
        revealedHints: [],
        checkedSteps: {},
        activeStepNumber: 1,
        mode,
      };
      commitSessionUpdate(newSession);
      requestStepFocus(1);
      announce(
        `Loaded ${sample.label}. Step 1 of ${sample.solution.steps.length}: ${sample.solution.steps[0].title}.`
      );
    },
    [mode, commitSessionUpdate, requestStepFocus, announce]
  );

  // Clear / return to new problem screen
  const handleNewProblem = useCallback(() => {
    setActiveSession(null);
    saveActiveSessionId(null);
    setInputText("");
    setInputError(null);
    setRevealModalOpen(false);
  }, []);

  const handleClearInput = useCallback(() => {
    setInputText("");
    setInputError(null);
  }, []);

  // Step navigation actions
  const handleNextStep = useCallback(() => {
    if (!activeSession) return;
    const total = activeSession.solution.steps.length;
    if (activeSession.revealedCount >= total) {
      if (!activeSession.finalAnswerUnlocked) {
        commitSessionUpdate({
          ...activeSession,
          finalAnswerUnlocked: true,
          activeStepNumber: total,
        });
        announce(`Final answer revealed: ${activeSession.solution.finalAnswer.value}.`);
      }
      return;
    }

    const nextCount = activeSession.revealedCount + 1;
    const nextStep = activeSession.solution.steps[nextCount - 1];
    commitSessionUpdate({
      ...activeSession,
      revealedCount: nextCount,
      activeStepNumber: nextCount,
    });
    requestStepFocus(nextCount);
    announce(`Step ${nextCount} of ${total} revealed: ${nextStep.title}.`);
  }, [activeSession, commitSessionUpdate, requestStepFocus, announce]);

  const handlePrevStep = useCallback(() => {
    if (!activeSession || activeSession.activeStepNumber <= 1) return;
    const prevStepNum = activeSession.activeStepNumber - 1;
    commitSessionUpdate({
      ...activeSession,
      activeStepNumber: prevStepNum,
    });
    requestStepFocus(prevStepNum);
    announce(`Focused Step ${prevStepNum}.`);
  }, [activeSession, commitSessionUpdate, requestStepFocus, announce]);

  const handleJumpToStep = useCallback(
    (stepNumber: number) => {
      if (!activeSession) return;
      if (stepNumber < 1 || stepNumber > activeSession.revealedCount) return;
      commitSessionUpdate({
        ...activeSession,
        activeStepNumber: stepNumber,
      });
      requestStepFocus(stepNumber);
    },
    [activeSession, commitSessionUpdate, requestStepFocus]
  );

  const handleToggleHint = useCallback(
    (stepNumber: number) => {
      if (!activeSession) return;
      const isOpen = activeSession.revealedHints.includes(stepNumber);
      const nextHints = isOpen
        ? activeSession.revealedHints.filter((n) => n !== stepNumber)
        : [...activeSession.revealedHints, stepNumber];
      commitSessionUpdate({
        ...activeSession,
        revealedHints: nextHints,
      });
      announce(
        isOpen ? `Hint hidden for Step ${stepNumber}.` : `Hint revealed for Step ${stepNumber}.`
      );
    },
    [activeSession, commitSessionUpdate, announce]
  );

  const handleCheckAnswer = useCallback(
    (stepNumber: number, input: string) => {
      if (!activeSession) return;
      const step = activeSession.solution.steps.find((s) => s.stepNumber === stepNumber);
      if (!step) return;
      const result = checkUserAnswer(input, step.expectedCheckValue);
      const prevAttempts = activeSession.checkedSteps[stepNumber]?.attempts ?? 0;
      commitSessionUpdate({
        ...activeSession,
        checkedSteps: {
          ...activeSession.checkedSteps,
          [stepNumber]: {
            input,
            status: result.status,
            feedback: result.feedback,
            attempts: prevAttempts + 1,
          },
        },
      });
      announce(result.feedback);
    },
    [activeSession, commitSessionUpdate, announce]
  );

  const handleConfirmRevealAll = useCallback(() => {
    if (!activeSession) return;
    const total = activeSession.solution.steps.length;
    setRevealModalOpen(false);
    commitSessionUpdate({
      ...activeSession,
      revealedCount: total,
      revealAllConfirmed: true,
      finalAnswerUnlocked: true,
      activeStepNumber: total,
    });
    requestStepFocus(total);
    announce("All steps and the final answer have been revealed.");
  }, [activeSession, commitSessionUpdate, requestStepFocus, announce]);

  const handleUnlockFinalAnswer = useCallback(() => {
    if (!activeSession) return;
    const total = activeSession.solution.steps.length;
    commitSessionUpdate({
      ...activeSession,
      revealedCount: total,
      finalAnswerUnlocked: true,
      activeStepNumber: total,
    });
    announce(`Final answer revealed: ${activeSession.solution.finalAnswer.value}.`);
  }, [activeSession, commitSessionUpdate, announce]);

  // History actions
  const handleSelectHistory = useCallback((session: SavedSession) => {
    setActiveSession(session);
    setInputText(session.problemText);
    saveActiveSessionId(session.id);
    setHistoryOpen(false);
    setInputError(null);
  }, []);

  const handleDeleteHistory = useCallback(
    (id: string) => {
      const updated = deleteHistorySession(id);
      setHistory(updated);
      if (activeSession?.id === id) {
        setActiveSession(null);
        setInputText("");
      }
    },
    [activeSession]
  );

  const handleClearAllHistory = useCallback(() => {
    clearAllHistory();
    setHistory([]);
    setActiveSession(null);
    setInputText("");
    setHistoryOpen(false);
  }, []);

  // Keyboard shortcuts: Right / Space / Enter = Next, Left = Prev, H = Hint
  useEffect(() => {
    if (!activeSession || historyOpen || revealModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        Boolean(target?.isContentEditable);

      if (isEditable || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextStep();
      } else if (e.key === " " || e.key === "Enter") {
        // Allow Space/Enter to trigger focused buttons naturally
        if (tag === "button" || tag === "a") return;
        e.preventDefault();
        handleNextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevStep();
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        handleToggleHint(activeSession.activeStepNumber);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeSession,
    historyOpen,
    revealModalOpen,
    handleNextStep,
    handlePrevStep,
    handleToggleHint,
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Screen-reader live announcer */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <Header
        mode={mode}
        onModeChange={handleModeChange}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onGoHome={() => {
          setActiveSession(null);
          saveActiveSessionId(null);
        }}
        hasActiveSession={Boolean(activeSession)}
      />

      <main className="flex flex-1 flex-col">
        {!hydrated ? (
          <LoadingSkeleton />
        ) : isLoading ? (
          <LoadingSkeleton />
        ) : activeSession ? (
          <StepWorkspace
            session={activeSession}
            mode={mode}
            onModeChange={handleModeChange}
            onNextStep={handleNextStep}
            onPrevStep={handlePrevStep}
            onJumpToStep={handleJumpToStep}
            onToggleHint={handleToggleHint}
            onCheckAnswer={handleCheckAnswer}
            onRequestRevealAll={() => setRevealModalOpen(true)}
            onUnlockFinalAnswer={handleUnlockFinalAnswer}
            onNewProblem={handleNewProblem}
            focusStepRequest={focusStepRequest}
          />
        ) : (
          <ProblemInputView
            value={inputText}
            onChange={(val) => {
              setInputText(val);
              if (inputError) setInputError(null);
            }}
            onSubmit={() => submitProblemText(inputText)}
            onClear={handleClearInput}
            onSelectSample={handleSelectSample}
            error={inputError}
            isLoading={isLoading}
          />
        )}
      </main>

      <HistoryDrawer
        isOpen={historyOpen}
        sessions={history}
        activeSessionId={activeSession?.id ?? null}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearAllHistory}
      />

      <RevealAllModal
        isOpen={revealModalOpen}
        remainingSteps={
          activeSession
            ? Math.max(0, activeSession.solution.steps.length - activeSession.revealedCount)
            : 0
        }
        onCancel={() => setRevealModalOpen(false)}
        onConfirm={handleConfirmRevealAll}
      />
    </div>
  );
}
