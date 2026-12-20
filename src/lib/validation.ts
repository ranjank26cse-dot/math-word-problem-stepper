export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
  code?: "EMPTY_INPUT" | "INVALID_INPUT" | "MISSING_INFO" | "TOO_LONG";
  suggestion?: string;
}

const MAX_PROBLEM_LENGTH = 1500;
const MIN_PROBLEM_LENGTH = 8;

const MATH_KEYWORDS = [
  "how many",
  "how much",
  "how old",
  "how long",
  "how far",
  "how fast",
  "find",
  "calculate",
  "solve",
  "what is",
  "what are",
  "what was",
  "what will",
  "determine",
  "compute",
  "total",
  "sum",
  "difference",
  "product",
  "quotient",
  "ratio",
  "percent",
  "%",
  "discount",
  "tax",
  "tip",
  "interest",
  "price",
  "cost",
  "profit",
  "loss",
  "sale",
  "dollar",
  "euro",
  "pound",
  "rupee",
  "$",
  "€",
  "£",
  "₹",
  "age",
  "older",
  "younger",
  "years",
  "speed",
  "rate",
  "distance",
  "miles",
  "mile",
  "km",
  "kilometer",
  "meter",
  "hour",
  "hours",
  "minute",
  "minutes",
  "second",
  "seconds",
  "mph",
  "km/h",
  "m/s",
  "mix",
  "mixture",
  "solution",
  "concentration",
  "liters",
  "liter",
  "gallons",
  "gallon",
  "grams",
  "gram",
  "kg",
  "ounces",
  "area",
  "perimeter",
  "volume",
  "radius",
  "diameter",
  "length",
  "width",
  "height",
  "triangle",
  "rectangle",
  "circle",
  "square",
  "angle",
  "average",
  "mean",
  "median",
  "probability",
  "chance",
  "twice",
  "double",
  "triple",
  "half",
  "quarter",
  "third",
  "times",
  "more than",
  "less than",
  "altogether",
  "combined",
  "left",
  "remaining",
  "each",
  "per",
  "every",
  "equal",
  "equals",
  "split",
  "share",
  "divide",
  "multiply",
  "subtract",
  "add",
  "equation",
  "system",
  "train",
  "car",
  "bike",
  "walk",
  "boat",
  "upstream",
  "downstream",
  "ticket",
  "tickets",
  "apple",
  "apples",
  "book",
  "books",
  "marbles",
  "coins",
  "students",
  "workers",
  "paint",
  "tank",
];

const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|half|third|quarter|twice|double|triple)\b/i;

export function sanitizeProblemText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

export function validateProblemInput(raw: string): ValidationResult {
  const sanitized = sanitizeProblemText(raw);

  if (!sanitized) {
    return {
      valid: false,
      sanitized,
      code: "EMPTY_INPUT",
      error: "Please enter a math word problem before breaking it down.",
      suggestion: "Try typing a problem or clicking one of the sample prompts below.",
    };
  }

  if (sanitized.length > MAX_PROBLEM_LENGTH) {
    return {
      valid: false,
      sanitized,
      code: "TOO_LONG",
      error: `That problem is a bit too long (${sanitized.length} characters). Please keep it under ${MAX_PROBLEM_LENGTH} characters.`,
      suggestion: "Focus on one problem at a time so each step stays clear and manageable.",
    };
  }

  if (sanitized.length < MIN_PROBLEM_LENGTH) {
    return {
      valid: false,
      sanitized,
      code: "INVALID_INPUT",
      error: "That looks too short to be a math word problem.",
      suggestion:
        "Include the full scenario, the known numbers, and the question you want to solve.",
    };
  }

  const lower = sanitized.toLowerCase();
  const hasDigit = /\d/.test(sanitized);
  const hasNumberWord = NUMBER_WORDS.test(sanitized);
  const hasMathOperator = /[+\-*/=^%$€£₹]/.test(sanitized);
  const hasMathKeyword = MATH_KEYWORDS.some((kw) => lower.includes(kw));

  // Detect keyboard mash / gibberish: no spaces or very low vowel/consonant realism
  const words = sanitized.split(/\s+/).filter(Boolean);
  const alphaOnly = sanitized.replace(/[^a-zA-Z]/g, "");
  const vowels = (alphaOnly.match(/[aeiouAEIOU]/g) ?? []).length;
  const vowelRatio = alphaOnly.length > 0 ? vowels / alphaOnly.length : 1;

  // Reject pure symbols or repeated characters
  if (/(.)\1{6,}/.test(sanitized.replace(/\s+/g, ""))) {
    return {
      valid: false,
      sanitized,
      code: "INVALID_INPUT",
      error: "That doesn't look like a math word problem.",
      suggestion:
        "Please enter a real word problem with quantities and a question, or pick a sample below.",
    };
  }

  // Reject single gibberish token without operators/numbers
  if (words.length === 1 && !hasMathOperator) {
    return {
      valid: false,
      sanitized,
      code: "INVALID_INPUT",
      error: "We couldn't recognize a math problem in that text.",
      suggestion:
        "Write a short word problem (for example: \"Sara had 13 apples and gave away 3. How many are left?\").",
    };
  }

  // Reject non-math chat or gibberish
  if (
    !hasDigit &&
    !hasNumberWord &&
    !hasMathOperator &&
    (!hasMathKeyword || (alphaOnly.length > 10 && vowelRatio < 0.2))
  ) {
    return {
      valid: false,
      sanitized,
      code: "INVALID_INPUT",
      error: "This doesn't look like a math word problem yet.",
      suggestion:
        "Try including numbers, relationships (like 'twice as many' or '20% off'), and what you're trying to find.",
    };
  }

  // Check for vowel-starved random strings containing stray digits (e.g., "asdfghjkl 123 qwrtyp")
  if (alphaOnly.length >= 12 && vowelRatio < 0.16 && !hasMathOperator) {
    return {
      valid: false,
      sanitized,
      code: "INVALID_INPUT",
      error: "We couldn't make sense of that phrasing as a math problem.",
      suggestion: "Please rewrite the problem clearly in plain sentences or try a sample problem.",
    };
  }

  // Missing numbers/quantities when user writes something like "Find the total cost"
  if (!hasDigit && !hasNumberWord && !/[a-zA-Z]\s*=/.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      code: "MISSING_INFO",
      error: "This problem seems to be missing numeric values or quantities.",
      suggestion:
        "Try adding the given numbers (for example: price, speed, time, or counts) so we can solve it step by step.",
    };
  }

  return {
    valid: true,
    sanitized,
  };
}
