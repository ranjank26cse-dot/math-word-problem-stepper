import { NextResponse } from "next/server";
import { solveWithLLM } from "@/lib/llm-solver";
import { solveLocally } from "@/lib/solver-engine";
import { SolutionPayloadSchema, type SolveApiError, type SolveApiResponse } from "@/lib/types";
import { validateProblemInput } from "@/lib/validation";

export async function POST(request: Request) {
  let body: { problem?: unknown };
  try {
    body = (await request.json()) as { problem?: unknown };
  } catch {
    return NextResponse.json<SolveApiError>(
      {
        error: "Invalid request payload. Please submit your word problem again.",
        code: "INVALID_INPUT",
      },
      { status: 400 }
    );
  }

  const rawProblem = typeof body.problem === "string" ? body.problem : "";
  const validation = validateProblemInput(rawProblem);

  if (!validation.valid) {
    return NextResponse.json<SolveApiError>(
      {
        error: validation.error ?? "Please enter a valid math word problem.",
        code: validation.code ?? "INVALID_INPUT",
        suggestion: validation.suggestion,
      },
      { status: 400 }
    );
  }

  const problemText = validation.sanitized;

  // 1. Attempt server-side LLM solver if an API key is configured
  try {
    const llmResult = await solveWithLLM(problemText);
    if (llmResult) {
      return NextResponse.json<SolveApiResponse>({
        solution: llmResult.solution,
        source: llmResult.source,
      });
    }
  } catch (err) {
    const isRateLimit = err instanceof Error && err.name === "RateLimitError";
    // Try deterministic local engine as a graceful fallback before surfacing an error
    const fallback = solveLocally(problemText);
    if (fallback) {
      return NextResponse.json<SolveApiResponse>({
        solution: SolutionPayloadSchema.parse(fallback),
        source: "local-engine",
        notice: isRateLimit
          ? "AI solver rate limit reached — solved using the built-in math engine."
          : "AI solver was temporarily unavailable — solved using the built-in math engine.",
      });
    }
    return NextResponse.json<SolveApiError>(
      {
        error: isRateLimit
          ? "The solver is receiving too many requests right now. Please wait a moment and try again."
          : "We ran into a temporary error while breaking down this problem. Your text is saved — please retry.",
        code: isRateLimit ? "RATE_LIMIT" : "SOLVER_ERROR",
        suggestion: "Click Retry to try again without losing your problem.",
      },
      { status: isRateLimit ? 429 : 502 }
    );
  }

  // 2. Built-in deterministic solver (works out-of-the-box with no API keys)
  const localSolution = solveLocally(problemText);
  if (localSolution) {
    return NextResponse.json<SolveApiResponse>({
      solution: SolutionPayloadSchema.parse(localSolution),
      source: "local-engine",
    });
  }

  // 3. Friendly guidance when custom problem is outside offline solver patterns and no LLM key is set
  return NextResponse.json<SolveApiError>(
    {
      error:
        "This custom problem needs the AI solver backend, and no API key is configured yet.",
      code: "MISSING_INFO",
      suggestion:
        "Try one of the 5 sample problems, a standard discount/distance/rate/rectangle/linear equation problem, or add GEMINI_API_KEY (or OPENAI_API_KEY) to .env.local to solve any arbitrary word problem.",
    },
    { status: 422 }
  );
}
