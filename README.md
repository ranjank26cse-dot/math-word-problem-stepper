# Math Word Problem Stepper

An anti-spoiler math learning web application that breaks word problems down into logical, atomic steps—revealing one step at a time instead of spoiling the final answer upfront.

## Features

- **Anti-Spoiler Stepper Engine:** Submitting a problem reveals **only Step 1**. Future steps and the final answer remain completely absent from the rendered DOM until explicitly unlocked.
- **5 Ready-to-Try Sample Problems:** Instant presets covering *Age*, *Distance / Rate / Time*, *Percentage / Discount*, *Mixture / Ratio*, and *System of Equations*.
- **Two Study Modes:**
  - **Guided Reveal** — read calmly one step at a time with expandable hints.
  - **Try It Yourself** — enter your intermediate value or equation and click **Check** before revealing each calculation step.
- **Crisp KaTeX Math Rendering:** Renders inline and display equations cleanly, with a graceful plain-text fallback on malformed LaTeX.
- **Optional Photo OCR Upload:** Extract text from an image of a word problem right in the browser via `tesseract.js` (loaded lazily on demand).
- **Progress Persistence & History Drawer:** Automatically saves solved problems, current step index, revealed hints, and check attempts in `localStorage`.
- **Distraction-Free Study UI:** Warm paper-like light mode, toggleable dark mode, sticky problem statement on desktop, thumb-friendly fixed bottom controls on mobile, and accessible keyboard shortcuts.
- **Hybrid Solver Backend (`POST /api/solve`):**
  - Strictly validated JSON contract using **Zod**.
  - Supports **Gemini** (`GEMINI_API_KEY`) or **OpenAI** (`OPENAI_API_KEY`) server-side for arbitrary custom word problems—API keys are never exposed to the client.
  - Includes a built-in deterministic math engine covering all 5 samples plus common discount/tax, percentage, distance/rate/time, geometry, equal-sharing, unit-price, and linear equation problems so the app runs out of the box with zero API keys.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `→`, `Space`, or `Enter` | Reveal next step (when not typing in an input) |
| `←` | Focus previous revealed step |
| `H` | Toggle hint for the current step |

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (custom paper-like light & dark CSS variables)
- **Math:** KaTeX
- **Validation:** Zod
- **Icons:** Lucide React
- **OCR:** Tesseract.js (optional dynamic client-side import)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables (optional)

Copy `.env.example` to `.env.local` if you want to enable AI solving for arbitrary custom word problems:

```bash
cp .env.example .env.local
```

Add either `GEMINI_API_KEY` or `OPENAI_API_KEY` (leave unset to use the built-in solver only):

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

> **Security:** Never commit `.env` or `.env.local` files to version control. All LLM requests run strictly inside `src/app/api/solve/route.ts`.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production build & checks

```bash
npm run lint
npm run build
npm start
```

## Project Structure

```text
src/
├── app/
│   ├── api/solve/route.ts      # Server-side solver endpoint (Zod-validated JSON contract)
│   ├── globals.css             # Study palette, dark theme tokens, animations
│   ├── layout.tsx              # Fonts, KaTeX CSS, metadata, theme init
│   └── page.tsx                # Entry page
├── components/
│   ├── FinalAnswerCard.tsx     # Locked vs unlocked final answer & verification
│   ├── Header.tsx              # Brand, mode toggle, history trigger, theme toggle
│   ├── HistoryDrawer.tsx       # Slide-over saved problems sidebar
│   ├── LoadingSkeleton.tsx     # Animated loading state
│   ├── MathStepperApp.tsx      # State orchestrator, persistence, keyboard shortcuts
│   ├── MathText.tsx            # Safe KaTeX renderer with plain-text fallback
│   ├── ProblemInputView.tsx    # Textarea, sample chips, validation, OCR photo scan
│   ├── ProgressBar.tsx         # Progress bar & interactive dot stepper
│   ├── RevealAllModal.tsx      # Anti-spoiler confirmation dialog
│   ├── StepCard.tsx            # Step anatomy, hint toggle, Try It Yourself checker
│   └── StepWorkspace.tsx       # 2-column sticky desktop + fixed mobile bottom nav
└── lib/
    ├── check-answer.ts         # Intermediate answer equivalence checker
    ├── llm-solver.ts           # Server-side Gemini / OpenAI structured JSON adapter
    ├── samples.ts              # 5 curated word problems & anti-spoiler step sets
    ├── solver-engine.ts        # Built-in deterministic word problem solver
    ├── storage.ts              # localStorage persistence helpers
    ├── types.ts                # TypeScript types & Zod contract schemas
    └── validation.ts           # Input sanitization & friendly validation
```

## License

MIT
