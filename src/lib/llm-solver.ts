import { SolutionPayloadSchema, type SolutionPayload, type SolverSource } from "./types";

const SYSTEM_PROMPT = `You are an expert, patient math tutor powering "Math Word Problem Stepper".
Given a math word problem, produce a strictly valid JSON object (no markdown fences, no extra prose) following this exact schema:
{
  "problemSummary": "Short 1-line title for history list WITHOUT revealing the answer",
  "category": "Algebra | Arithmetic | Geometry | Probability | Other",
  "variables": [
    { "symbol": "x", "meaning": "clear definition including units" }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "title": "Short step title (no answer spoilers)",
      "explanation": "1-2 concise sentences explaining WHY this step is taken.",
      "math": "Valid KaTeX/LaTeX math expression (escape backslashes for JSON).",
      "hint": "Gentle nudge that helps the student think without giving away the final answer.",
      "checkPrompt": "Short active-learning question asking for this step's intermediate value or equation.",
      "expectedCheckValue": "Concise plain-text expected answer (e.g. 'x - 3 = 10' or '24' or '0.25')."
    }
  ],
  "finalAnswer": {
    "value": "Final numeric answer WITH units (e.g. '13 apples')",
    "verification": "Clear verification plugging the answer back into the original word problem."
  }
}

CRITICAL GUARDRAILS:
1. NEVER mention the final numeric answer in problemSummary, or in any early step's title, explanation, or hint (until the final computation/verification step).
2. Keep every step atomic — one logical transformation per step; do not skip algebra lines.
3. Generate between 3 and 12 steps total (hard cap: 12).
4. Always include a final verification step that plugs the answer back into the original problem.
5. Preserve all units consistently (meters, dollars, hours, %, liters, etc.).
6. Ensure all LaTeX inside "math" is valid KaTeX syntax (no unsupported packages).`;

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

function normalizeSolution(payload: SolutionPayload): SolutionPayload {
  // Enforce sequential stepNumber and hard cap of 12 steps
  const cappedSteps = payload.steps.slice(0, 12).map((step, index) => ({
    ...step,
    stepNumber: index + 1,
  }));

  // Anti-spoiler safeguard: if problemSummary accidentally embeds the exact final answer value, scrub it
  const answerTrim = payload.finalAnswer.value.trim();
  let summary = payload.problemSummary.trim();
  if (answerTrim.length >= 2 && summary.toLowerCase().includes(answerTrim.toLowerCase())) {
    summary = `${payload.category} word problem breakdown`;
  }

  return {
    ...payload,
    problemSummary: summary,
    steps: cappedSteps,
  };
}

export async function solveWithLLM(
  problemText: string
): Promise<{ solution: SolutionPayload; source: SolverSource } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: problemText }] }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (res.status === 429) {
      const err = new Error("RATE_LIMIT");
      err.name = "RateLimitError";
      throw err;
    }

    if (!res.ok) {
      throw new Error(`Gemini API request failed with status ${res.status}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsedJson = JSON.parse(extractJsonObject(rawText));
    const validated = SolutionPayloadSchema.parse(parsedJson);
    return {
      solution: normalizeSolution(validated),
      source: "llm-gemini",
    };
  }

  if (openaiKey) {
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.15,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: problemText },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (res.status === 429) {
      const err = new Error("RATE_LIMIT");
      err.name = "RateLimitError";
      throw err;
    }

    if (!res.ok) {
      throw new Error(`OpenAI API request failed with status ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawText = data.choices?.[0]?.message?.content ?? "";
    const parsedJson = JSON.parse(extractJsonObject(rawText));
    const validated = SolutionPayloadSchema.parse(parsedJson);
    return {
      solution: normalizeSolution(validated),
      source: "llm-openai",
    };
  }

  return null;
}
