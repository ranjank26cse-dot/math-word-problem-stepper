"use client";

import {
  AlertCircle,
  ArrowRight,
  ImagePlus,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { SAMPLE_PROBLEMS } from "@/lib/samples";
import type { SampleProblem } from "@/lib/types";

interface ProblemInputViewProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onSelectSample: (sample: SampleProblem) => void;
  error: { message: string; suggestion?: string; canRetry?: boolean } | null;
  isLoading: boolean;
}

export default function ProblemInputView({
  value,
  onChange,
  onSubmit,
  onClear,
  onSelectSample,
  error,
  isLoading,
}: ProblemInputViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ocrStatus, setOcrStatus] = useState<{
    loading: boolean;
    message?: string;
    isError?: boolean;
  }>({ loading: false });

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setOcrStatus({
        loading: false,
        isError: true,
        message: "Please select an image file (PNG, JPG, or WebP).",
      });
      return;
    }

    setOcrStatus({ loading: true, message: "Reading text from photo…" });
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      const result = await worker.recognize(file);
      await worker.terminate();

      const extracted = result.data.text
        .replace(/\r\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (!extracted) {
        setOcrStatus({
          loading: false,
          isError: true,
          message: "No readable text found in that image. Try a clearer photo or type it in.",
        });
        return;
      }

      onChange(extracted);
      setOcrStatus({
        loading: false,
        message: "Text extracted! Review it below, then click Break Down Problem.",
      });
    } catch {
      setOcrStatus({
        loading: false,
        isError: true,
        message: "Could not read the image in this browser. Try typing or pasting the problem.",
      });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero heading */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-text)] shadow-2xs">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          Zero spoilers · One logical step at a time
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Math Word Problem Stepper
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Paste any word problem to reveal the solution step by step—with gentle hints and
          optional intermediate checks so you actually master the method.
        </p>
      </div>

      {/* Main Input Card */}
      <form
        onSubmit={handleFormSubmit}
        className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="problem-textarea"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
          >
            Enter your word problem
          </label>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              aria-label="Upload photo of a word problem"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={ocrStatus.loading || isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {ocrStatus.loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Scan photo (OCR)
            </button>
          </div>
        </div>

        <textarea
          id="problem-textarea"
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Example: A jacket originally costs $80. It is discounted by 25%, and then an 8% sales tax is applied. What is the final price?"
          disabled={isLoading}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "problem-error-alert" : undefined}
          className="mt-3 w-full resize-y rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)]/60 px-4 py-3.5 font-serif text-base leading-relaxed text-[var(--text-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
        />

        {/* OCR status notice */}
        {ocrStatus.message && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-2.5 text-xs font-medium ${
              ocrStatus.isError ? "text-[var(--danger-text)]" : "text-[var(--accent-text)]"
            }`}
          >
            {ocrStatus.message}
          </p>
        )}

        {/* Inline Validation / Error Banner */}
        {error && (
          <div
            id="problem-error-alert"
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug">{error.message}</p>
              {error.suggestion && (
                <p className="mt-1 text-xs leading-relaxed opacity-90">{error.suggestion}</p>
              )}
              {error.canRetry && (
                <button
                  type="button"
                  onClick={onSubmit}
                  className="mt-2 inline-flex items-center gap-1 rounded-lg border border-current/25 bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--bg-muted)]"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading || (!value && !error)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear / New Problem
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--accent-hover)] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Breaking Down…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Break Down Problem
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Preset Sample Problem Chips */}
      <section className="mt-7" aria-label="Sample word problems">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Or try a sample problem immediately
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {SAMPLE_PROBLEMS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              disabled={isLoading}
              className="group inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:bg-[var(--accent-soft)]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-50"
            >
              <span>{sample.label}</span>
              <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] group-hover:bg-[var(--bg-surface)] group-hover:text-[var(--accent-text)]">
                {sample.shortTag}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
