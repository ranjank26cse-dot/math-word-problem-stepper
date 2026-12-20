import { z } from "zod";

export const ProblemCategorySchema = z.enum([
  "Algebra",
  "Arithmetic",
  "Geometry",
  "Probability",
  "Other",
]);

export type ProblemCategory = z.infer<typeof ProblemCategorySchema>;

export const VariableSchema = z.object({
  symbol: z.string().min(1).max(24),
  meaning: z.string().min(1).max(200),
});

export type Variable = z.infer<typeof VariableSchema>;

export const StepSchema = z.object({
  stepNumber: z.number().int().min(1).max(12),
  title: z.string().min(1).max(120),
  explanation: z.string().min(1).max(500),
  math: z.string().min(1).max(400),
  hint: z.string().min(1).max(320),
  checkPrompt: z.string().min(1).max(240),
  expectedCheckValue: z.string().min(1).max(160),
});

export type SolutionStep = z.infer<typeof StepSchema>;

export const FinalAnswerSchema = z.object({
  value: z.string().min(1).max(200),
  verification: z.string().min(1).max(400),
});

export type FinalAnswer = z.infer<typeof FinalAnswerSchema>;

/**
 * Strict JSON contract returned by /api/solve.
 */
export const SolutionPayloadSchema = z.object({
  problemSummary: z.string().min(1).max(120),
  category: ProblemCategorySchema,
  variables: z.array(VariableSchema).max(8),
  steps: z.array(StepSchema).min(2).max(12),
  finalAnswer: FinalAnswerSchema,
});

export type SolutionPayload = z.infer<typeof SolutionPayloadSchema>;

export type SolverSource = "llm-gemini" | "llm-openai" | "local-engine";

export interface SolveApiResponse {
  solution: SolutionPayload;
  source: SolverSource;
  notice?: string;
}

export interface SolveApiError {
  error: string;
  code:
    | "EMPTY_INPUT"
    | "INVALID_INPUT"
    | "MISSING_INFO"
    | "TOO_LONG"
    | "RATE_LIMIT"
    | "SOLVER_ERROR";
  suggestion?: string;
}

export type StudyMode = "guided" | "practice";

export interface StepCheckState {
  input: string;
  status: "correct" | "close" | "incorrect";
  feedback: string;
  attempts: number;
}

export interface SavedSession {
  id: string;
  problemText: string;
  createdAt: string;
  updatedAt: string;
  solution: SolutionPayload;
  source: SolverSource;
  notice?: string;
  revealedCount: number; // 1-based: 1 means Step 1 only
  revealAllConfirmed: boolean;
  finalAnswerUnlocked: boolean;
  revealedHints: number[]; // stepNumbers whose hint is expanded
  checkedSteps: Record<number, StepCheckState>;
  activeStepNumber: number;
  mode: StudyMode;
}

export interface SampleProblem {
  id: string;
  label: string;
  shortTag: string;
  category: ProblemCategory;
  problemText: string;
  solution: SolutionPayload;
}
