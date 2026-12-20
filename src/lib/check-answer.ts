export interface AnswerCheckResult {
  status: "correct" | "close" | "incorrect";
  feedback: string;
}

const UNICODE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/−|–|—/g, "-"],
  [/×|·/g, "*"],
  [/÷/g, "/"],
  [/≈/g, "="],
  [/\s+/g, " "],
];

function stripUnitsAndFormatting(input: string): string {
  let s = input.trim().toLowerCase();
  for (const [pattern, replacement] of UNICODE_REPLACEMENTS) {
    s = s.replace(pattern, replacement);
  }
  // Remove LaTeX wrappers like \frac{a}{b}, \text{...}, \$, \%, \,
  s = s
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\left|\\right/g, "")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\\$|[\$€£₹,]/g, "")
    .replace(/\\%/g, "%")
    .replace(/[{}]/g, "")
    .replace(/\\,/g, "")
    .replace(/\.$/, "")
    .trim();

  return s;
}

function normalizeEquationText(input: string): string {
  return stripUnitsAndFormatting(input)
    .replace(/\s*([=+\-*/()])\s*/g, "$1")
    .replace(/\b(and|&|,|;)\b/g, ";")
    .replace(/\s+/g, " ")
    .trim();
}

function extractPrimaryNumber(input: string): number | null {
  const cleaned = stripUnitsAndFormatting(input)
    .replace(/^[a-z]\s*=\s*/i, "")
    .trim();

  // Check simple fraction like "3/4" or "-5/2"
  const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)\s*%?$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den !== 0 && Number.isFinite(num) && Number.isFinite(den)) {
      return num / den;
    }
  }

  // Check standalone number possibly with % or trailing unit words
  const numMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*(?:%|[a-zA-Z/°\s]+)?$/);
  if (numMatch) {
    const val = Number(numMatch[1]);
    return Number.isFinite(val) ? val : null;
  }

  return null;
}

function extractAllNumbers(input: string): number[] {
  const cleaned = stripUnitsAndFormatting(input);
  const matches = cleaned.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map(Number).filter((n) => Number.isFinite(n));
}

function hasPercent(input: string): boolean {
  return /%|\bpercent\b/i.test(input);
}

/**
 * Evaluates a user's intermediate check input against the expected value.
 * Supports exact normalized matches, commutative equations (a = b vs b = a),
 * fractions vs decimals, currency/units, and close-answer hints.
 */
export function checkUserAnswer(rawUser: string, rawExpected: string): AnswerCheckResult {
  const userTrim = rawUser.trim();
  if (!userTrim) {
    return {
      status: "incorrect",
      feedback: "Type your answer or equation first, or click Reveal Step if you'd like to skip ahead.",
    };
  }

  const userNorm = normalizeEquationText(userTrim);
  const expNorm = normalizeEquationText(rawExpected);

  // 1. Direct normalized match
  if (userNorm === expNorm) {
    return {
      status: "correct",
      feedback: "Spot on! You're ready for the next step.",
    };
  }

  // 2. Match ignoring spaces entirely and case, plus ignoring trailing units on single value
  const userCompact = userNorm.replace(/\s+/g, "");
  const expCompact = expNorm.replace(/\s+/g, "");
  if (userCompact === expCompact) {
    return {
      status: "correct",
      feedback: "Spot on! Nice work.",
    };
  }

  // 3. Equation check: handle LHS=RHS swapped (e.g. 10 = x - 3 vs x - 3 = 10)
  if (userCompact.includes("=") && expCompact.includes("=")) {
    // Multiple equations separated by ;
    const userEqs = userCompact.split(";").filter(Boolean).sort();
    const expEqs = expCompact.split(";").filter(Boolean).sort();
    if (userEqs.length === expEqs.length) {
      const allMatch = userEqs.every((ueq, i) => {
        const eeq = expEqs[i];
        if (ueq === eeq) return true;
        const [ul, ur] = ueq.split("=");
        const [el, er] = eeq.split("=");
        if (ul && ur && el && er) {
          if (ul === er && ur === el) return true;
          // Handle simple additive commutativity like x+y vs y+x
          const sortTerms = (expr: string) =>
            expr.includes("+") && !expr.includes("-") && !expr.includes("*") && !expr.includes("/")
              ? expr.split("+").sort().join("+")
              : expr;
          if (sortTerms(ul) === sortTerms(el) && sortTerms(ur) === sortTerms(er)) return true;
          if (sortTerms(ul) === sortTerms(er) && sortTerms(ur) === sortTerms(el)) return true;
        }
        return false;
      });
      if (allMatch) {
        return {
          status: "correct",
          feedback: "Spot on! Your equation matches cleanly.",
        };
      }
    }
  }

  // 4. Numeric comparison (handles units, currency, decimals, fractions)
  const userNum = extractPrimaryNumber(userTrim);
  const expNum = extractPrimaryNumber(rawExpected);

  if (userNum !== null && expNum !== null) {
    const diff = Math.abs(userNum - expNum);
    const tolerance = Math.max(0.011, Math.abs(expNum) * 0.005);

    if (diff <= tolerance) {
      // Check if percent notation mismatched (e.g. 0.2 vs 20%)
      if (hasPercent(rawExpected) !== hasPercent(userTrim)) {
        return {
          status: "close",
          feedback: "Very close! Double-check whether the answer should be written as a percentage or decimal.",
        };
      }
      return {
        status: "correct",
        feedback: "Spot on! Exact numeric match.",
      };
    }

    // Check percent <-> decimal conversion mistake (e.g. 20 vs 0.2)
    if (
      Math.abs(userNum * 100 - expNum) <= tolerance ||
      Math.abs(userNum / 100 - expNum) <= tolerance
    ) {
      return {
        status: "close",
        feedback: "Close—check your percentage/decimal conversion (multiply or divide by 100).",
      };
    }

    // Check sign error (e.g. -5 vs 5)
    if (Math.abs(userNum + expNum) <= tolerance) {
      return {
        status: "close",
        feedback: "Close! You have the right magnitude—double-check the positive/negative sign.",
      };
    }

    // Check off by small rounding error
    if (diff <= Math.max(0.5, Math.abs(expNum) * 0.08)) {
      return {
        status: "close",
        feedback: "Close! Check your rounding or final arithmetic step.",
      };
    }
  }

  // 5. Partial variable match for paired answers like "x = 4, y = 6"
  const userNums = extractAllNumbers(userTrim);
  const expNums = extractAllNumbers(rawExpected);
  if (expNums.length >= 2 && userNums.length >= 2) {
    const sortedUser = [...userNums].sort((a, b) => a - b);
    const sortedExp = [...expNums].sort((a, b) => a - b);
    if (
      sortedUser.length === sortedExp.length &&
      sortedUser.every((n, i) => Math.abs(n - sortedExp[i]) <= 0.015)
    ) {
      return {
        status: "correct",
        feedback: "Spot on! Those are the exact values.",
      };
    }
    const matchingCount = expNums.filter((en) =>
      userNums.some((un) => Math.abs(un - en) <= 0.015)
    ).length;
    if (matchingCount > 0 && matchingCount < expNums.length) {
      return {
        status: "close",
        feedback: "Partly right! One of your values matches—re-check the other part.",
      };
    }
  }

  // 6. Equation contains same numbers/variables hint
  if (expCompact.includes("=") && !userCompact.includes("=")) {
    return {
      status: "close",
      feedback: "Close—remember to write a full equation with an equals sign (=), or reveal the step to compare.",
    };
  }

  return {
    status: "incorrect",
    feedback: "Not quite yet—try using the hint, check your setup/units, or reveal this step when you're ready.",
  };
}
