import { SAMPLE_PROBLEMS } from "./samples";
import type { SolutionPayload } from "./types";

function roundClean(value: number, maxDecimals = 2): number {
  const factor = 10 ** maxDecimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function fmt(value: number, maxDecimals = 2): string {
  const r = roundClean(value, maxDecimals);
  if (Number.isInteger(r)) return String(r);
  return r.toFixed(maxDecimals).replace(/\.?0+$/, "");
}

function fmtMoney(value: number): string {
  const r = roundClean(value, 2);
  return Number.isInteger(r) ? `${r}` : r.toFixed(2);
}

function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function extractNumbers(text: string): number[] {
  const matches = text.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map(Number).filter((n) => Number.isFinite(n));
}

function detectCurrencySymbol(text: string): string {
  if (text.includes("€")) return "€";
  if (text.includes("£")) return "£";
  if (text.includes("₹")) return "₹";
  if (text.includes("$") || /\bdollar/i.test(text)) return "$";
  return "";
}

function latexCurrency(symbol: string): string {
  if (symbol === "$") return "\\$";
  return symbol;
}

function makeShortSummary(problem: string, fallback: string): string {
  const trimmed = problem.replace(/\s+/g, " ").trim();
  if (trimmed.length <= 58) return trimmed;
  return fallback;
}

/**
 * Deterministic word-problem solver used when no LLM API key is configured
 * or as a reliable fallback. Never returns the final numeric answer in early steps.
 */
export function solveLocally(problemText: string): SolutionPayload | null {
  const norm = normalizeForMatch(problemText);

  // 1. Exact or near-exact match with curated sample problems
  for (const sample of SAMPLE_PROBLEMS) {
    if (normalizeForMatch(sample.problemText) === norm) {
      return sample.solution;
    }
  }

  // 2. Pattern: Discount + optional sales tax
  // e.g. "A shirt costs $60 with a 20% discount and 5% tax"
  const discountMatch =
    norm.match(/(\d+(?:\.\d+)?)\s*%\s*(?:off|discount|markdown|sale)/) ??
    norm.match(/(?:discounted|reduced|decreased)\s+by\s+(\d+(?:\.\d+)?)\s*%/);
  const taxMatch = norm.match(/(\d+(?:\.\d+)?)\s*%\s*(?:sales\s+)?(?:tax|tip|markup|fee)/);
  if (discountMatch) {
    const currency = detectCurrencySymbol(problemText) || "$";
    const cTex = latexCurrency(currency);
    const discountPct = Number(discountMatch[1]);
    const taxPct = taxMatch ? Number(taxMatch[1]) : 0;
    const allNums = extractNumbers(problemText);
    const price = allNums.find(
      (n) => n !== discountPct && n !== taxPct && n > 0
    );
    if (price !== undefined) {
      const decDiscount = discountPct / 100;
      const discountAmt = roundClean(price * decDiscount, 2);
      const salePrice = roundClean(price - discountAmt, 2);
      const decTax = taxPct / 100;
      const taxAmt = roundClean(salePrice * decTax, 2);
      const finalPrice = roundClean(salePrice + taxAmt, 2);

      const steps = [
        {
          stepNumber: 1,
          title: "Identify the original price and percentages",
          explanation: taxPct
            ? `Apply the ${discountPct}% discount to the original price first, then calculate the ${taxPct}% tax on the discounted price.`
            : `Convert the ${discountPct}% discount into a decimal before multiplying by the original price.`,
          math: taxPct
            ? `P_0 = ${cTex}${fmtMoney(price)}, \\quad d = ${fmt(decDiscount, 4)}, \\quad t = ${fmt(decTax, 4)}`
            : `P_0 = ${cTex}${fmtMoney(price)}, \\quad d = ${fmt(decDiscount, 4)}`,
          hint: "Divide each percentage by 100 to convert it to a decimal.",
          checkPrompt: `Write ${discountPct}% as a decimal:`,
          expectedCheckValue: fmt(decDiscount, 4),
        },
        {
          stepNumber: 2,
          title: "Calculate the discount amount",
          explanation: `Multiply the original price by ${fmt(decDiscount, 4)} to determine how much is subtracted.`,
          math: `D = ${cTex}${fmtMoney(price)} \\times ${fmt(decDiscount, 4)} = ${cTex}${fmtMoney(discountAmt)}`,
          hint: `Compute ${fmtMoney(price)} × ${fmt(decDiscount, 4)}.`,
          checkPrompt: `What is the discount amount (${currency})?`,
          expectedCheckValue: fmtMoney(discountAmt),
        },
        {
          stepNumber: 3,
          title: "Subtract the discount from the original price",
          explanation:
            "Subtract the discount amount from the starting price to get the sale price.",
          math: `P_{\\text{sale}} = ${cTex}${fmtMoney(price)} - ${cTex}${fmtMoney(discountAmt)} = ${cTex}${fmtMoney(salePrice)}`,
          hint: `Take ${fmtMoney(discountAmt)} away from ${fmtMoney(price)}.`,
          checkPrompt: `What is the discounted price (${currency})?`,
          expectedCheckValue: fmtMoney(salePrice),
        },
      ];

      if (taxPct > 0) {
        steps.push(
          {
            stepNumber: 4,
            title: "Calculate the tax on the sale price",
            explanation: `Multiply the discounted price by ${fmt(decTax, 4)} to find the added tax.`,
            math: `\\text{Tax} = ${cTex}${fmtMoney(salePrice)} \\times ${fmt(decTax, 4)} = ${cTex}${fmtMoney(taxAmt)}`,
            hint: `Use the discounted price (${fmtMoney(salePrice)}), not the original price.`,
            checkPrompt: `What is the tax amount (${currency})?`,
            expectedCheckValue: fmtMoney(taxAmt),
          },
          {
            stepNumber: 5,
            title: "Add tax to get the final price",
            explanation:
              "Add the sales tax to the discounted price to determine the final amount due.",
            math: `P_{\\text{final}} = ${cTex}${fmtMoney(salePrice)} + ${cTex}${fmtMoney(taxAmt)} = ${cTex}${fmtMoney(finalPrice)}`,
            hint: "Add the sale price and tax together.",
            checkPrompt: `What is the final price (${currency})?`,
            expectedCheckValue: fmtMoney(finalPrice),
          },
          {
            stepNumber: 6,
            title: "Verify using multipliers",
            explanation:
              "Check your result by multiplying the original price by both percent multipliers at once.",
            math: `${cTex}${fmtMoney(price)} \\times ${fmt(1 - decDiscount, 4)} \\times ${fmt(1 + decTax, 4)} = ${cTex}${fmtMoney(finalPrice)} \\quad \\checkmark`,
            hint: `Multiply ${fmt(1 - decDiscount, 4)} by ${fmt(1 + decTax, 4)}.`,
            checkPrompt: `What is ${fmt(1 - decDiscount, 4)} × ${fmt(1 + decTax, 4)}?`,
            expectedCheckValue: fmt(roundClean((1 - decDiscount) * (1 + decTax), 4), 4),
          }
        );
      } else {
        steps.push({
          stepNumber: 4,
          title: "Verify using the remaining percentage",
          explanation: `A ${discountPct}% discount leaves ${fmt(100 - discountPct)}% of the original price.`,
          math: `${cTex}${fmtMoney(price)} \\times ${fmt(1 - decDiscount, 4)} = ${cTex}${fmtMoney(finalPrice)} \\quad \\checkmark`,
          hint: `Multiply the original price by ${fmt(1 - decDiscount, 4)}.`,
          checkPrompt: `What percentage of the original price do you still pay (%)?`,
          expectedCheckValue: `${fmt(100 - discountPct)}%`,
        });
      }

      return {
        problemSummary: taxPct
          ? `${discountPct}% discount with ${taxPct}% tax on ${currency}${fmtMoney(price)}`
          : `${discountPct}% discount on ${currency}${fmtMoney(price)}`,
        category: "Arithmetic",
        variables: [
          { symbol: "P_0", meaning: `original price (${currency}${fmtMoney(price)})` },
          { symbol: "D", meaning: "discount amount" },
        ],
        steps,
        finalAnswer: {
          value: `${currency}${fmtMoney(finalPrice)}`,
          verification: taxPct
            ? `${currency}${fmtMoney(price)} × ${fmt(1 - decDiscount, 4)} × ${fmt(1 + decTax, 4)} = ${currency}${fmtMoney(finalPrice)}.`
            : `${currency}${fmtMoney(price)} × ${fmt(1 - decDiscount, 4)} = ${currency}${fmtMoney(finalPrice)}.`,
        },
      };
    }
  }

  // 3. Pattern: Simple percentage of a number ("What is 15% of 240?")
  const pctOfMatch = norm.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*[$€£₹]?\s*(\d+(?:\.\d+)?)/);
  if (pctOfMatch) {
    const pct = Number(pctOfMatch[1]);
    const whole = Number(pctOfMatch[2]);
    const currency = detectCurrencySymbol(problemText);
    const cTex = latexCurrency(currency);
    const dec = pct / 100;
    const part = roundClean(dec * whole, 2);
    return {
      problemSummary: `Finding ${pct}% of ${currency}${fmt(whole)}`,
      category: "Arithmetic",
      variables: [{ symbol: "x", meaning: `${pct}% of ${currency}${fmt(whole)}` }],
      steps: [
        {
          stepNumber: 1,
          title: "Convert the percentage to a decimal",
          explanation: "Divide the percentage by 100 so you can multiply directly.",
          math: `${pct}\\% = \\frac{${pct}}{100} = ${fmt(dec, 4)}`,
          hint: "Move the decimal point two places to the left.",
          checkPrompt: `Write ${pct}% as a decimal:`,
          expectedCheckValue: fmt(dec, 4),
        },
        {
          stepNumber: 2,
          title: "Multiply by the whole value",
          explanation: "The word 'of' indicates multiplication in percentage problems.",
          math: `x = ${fmt(dec, 4)} \\times ${cTex}${fmt(whole)} = ${cTex}${fmt(part)}`,
          hint: `Multiply ${fmt(dec, 4)} by ${fmt(whole)}.`,
          checkPrompt: "What value do you get?",
          expectedCheckValue: fmt(part),
        },
        {
          stepNumber: 3,
          title: "Verify by converting back to a percentage",
          explanation: "Divide your result by the original whole and multiply by 100%.",
          math: `\\frac{${fmt(part)}}{${fmt(whole)}} \\times 100\\% = ${pct}\\% \\quad \\checkmark`,
          hint: "Check that part ÷ whole equals the decimal from Step 1.",
          checkPrompt: `What does (${fmt(part)} ÷ ${fmt(whole)}) × 100 equal (%)?`,
          expectedCheckValue: `${pct}%`,
        },
      ],
      finalAnswer: {
        value: `${currency}${fmt(part)}`,
        verification: `${fmt(part)} ÷ ${fmt(whole)} = ${fmt(dec, 4)} = ${pct}%.`,
      },
    };
  }

  // 4. Pattern: Simple "had X, gave away / spent / lost / ate Y, how many left?"
  const subWordMatch = norm.match(
    /(?:had|has|starts? with|started with|bought|earned|saved)\s+[$€£₹]?(\d+(?:\.\d+)?).*?(?:gave(?:\s+away)?|lost|spent|ate|sold|used|removed|subtract|left with)\s+[$€£₹]?(\d+(?:\.\d+)?)/
  );
  if (subWordMatch && /(?:left|remaining|have now|remain|many more)/.test(norm)) {
    const start = Number(subWordMatch[1]);
    const removed = Number(subWordMatch[2]);
    if (start >= removed) {
      const currency = detectCurrencySymbol(problemText);
      const cTex = latexCurrency(currency);
      const remaining = roundClean(start - removed, 2);
      return {
        problemSummary: makeShortSummary(problemText, `Subtracting ${removed} from ${start}`),
        category: "Arithmetic",
        variables: [{ symbol: "r", meaning: "remaining amount" }],
        steps: [
          {
            stepNumber: 1,
            title: "Identify the starting amount and amount removed",
            explanation:
              "List the initial quantity and how much is taken away, then define r for what remains.",
            math: `\\text{Start} = ${cTex}${fmt(start)}, \\quad \\text{Removed} = ${cTex}${fmt(removed)}, \\quad r = \\text{Remaining}`,
            hint: "Read carefully for what was originally there versus what was given away or used.",
            checkPrompt: "What is the starting amount?",
            expectedCheckValue: fmt(start),
          },
          {
            stepNumber: 2,
            title: "Set up the subtraction equation",
            explanation: "Subtract the removed amount from the starting quantity.",
            math: `r = ${cTex}${fmt(start)} - ${cTex}${fmt(removed)}`,
            hint: "Because something was removed or spent, use subtraction.",
            checkPrompt: "Write the equation for r:",
            expectedCheckValue: `r = ${fmt(start)} - ${fmt(removed)}`,
          },
          {
            stepNumber: 3,
            title: "Compute the remaining value",
            explanation: "Perform the subtraction to find what is left.",
            math: `r = ${cTex}${fmt(remaining)}`,
            hint: `Subtract ${fmt(removed)} from ${fmt(start)}.`,
            checkPrompt: "How much remains?",
            expectedCheckValue: fmt(remaining),
          },
          {
            stepNumber: 4,
            title: "Verify by adding back",
            explanation: "Check that the remaining amount plus the removed amount equals the starting amount.",
            math: `${cTex}${fmt(remaining)} + ${cTex}${fmt(removed)} = ${cTex}${fmt(start)} \\quad \\checkmark`,
            hint: "Add your answer and the removed amount together.",
            checkPrompt: `What is ${fmt(remaining)} + ${fmt(removed)}?`,
            expectedCheckValue: fmt(start),
          },
        ],
        finalAnswer: {
          value: `${currency}${fmt(remaining)}`,
          verification: `${currency}${fmt(remaining)} + ${currency}${fmt(removed)} = ${currency}${fmt(start)}, matching the starting quantity.`,
        },
      };
    }
  }

  // 5. Pattern: Distance / Rate / Time (two opposite directions OR single object)
  if (/(?:distance|speed|rate|mph|km\/h|m\/s|miles|kilometers|meters)/.test(norm)) {
    const unitDist = /km|kilometer/.test(norm)
      ? "km"
      : /meter|\bm\b/.test(norm)
      ? "meters"
      : "miles";
    const unitRate = unitDist === "km" ? "km/h" : unitDist === "meters" ? "m/s" : "mph";
    const unitTime = unitDist === "meters" ? "seconds" : "hours";

    const nums = extractNumbers(problemText);
    if (/(?:opposite directions|toward each other|towards each other)/.test(norm) && nums.length >= 3) {
      const [r1, r2, totalD] = nums;
      const combined = roundClean(r1 + r2, 2);
      if (combined > 0 && totalD > 0) {
        const time = roundClean(totalD / combined, 2);
        return {
          problemSummary: `Combined travel at ${r1} and ${r2} ${unitRate} over ${totalD} ${unitDist}`,
          category: "Algebra",
          variables: [{ symbol: "t", meaning: `elapsed time (${unitTime})` }],
          steps: [
            {
              stepNumber: 1,
              title: "Identify the rates and total distance",
              explanation:
                "Because the two objects move in opposite directions (or toward each other), their distances combine.",
              math: `r_1 = ${fmt(r1)}\\text{ ${unitRate}}, \\quad r_2 = ${fmt(r2)}\\text{ ${unitRate}}, \\quad d_{\\text{total}} = ${fmt(totalD)}\\text{ ${unitDist}}`,
              hint: "Use d = r × t for each traveler.",
              checkPrompt: "What is the target total distance?",
              expectedCheckValue: fmt(totalD),
            },
            {
              stepNumber: 2,
              title: "Set up the distance equation",
              explanation: "Add both travelers' distance expressions and set equal to the total distance.",
              math: `${fmt(r1)}t + ${fmt(r2)}t = ${fmt(totalD)}`,
              hint: "Write each distance as rate × t.",
              checkPrompt: "Write the equation in terms of t:",
              expectedCheckValue: `${fmt(r1)}t + ${fmt(r2)}t = ${fmt(totalD)}`,
            },
            {
              stepNumber: 3,
              title: "Combine like terms",
              explanation: "Add the two speeds to get the combined closing or separation rate.",
              math: `${fmt(combined)}t = ${fmt(totalD)}`,
              hint: `Add ${fmt(r1)} + ${fmt(r2)}.`,
              checkPrompt: `What is the combined speed (${unitRate})?`,
              expectedCheckValue: fmt(combined),
            },
            {
              stepNumber: 4,
              title: "Solve for time",
              explanation: "Divide the total distance by the combined rate.",
              math: `t = \\frac{${fmt(totalD)}}{${fmt(combined)}} = ${fmt(time)}\\text{ ${unitTime}}`,
              hint: `Divide ${fmt(totalD)} by ${fmt(combined)}.`,
              checkPrompt: `How many ${unitTime} does it take?`,
              expectedCheckValue: fmt(time),
            },
            {
              stepNumber: 5,
              title: "Verify the total distance",
              explanation: "Substitute the time back into both distance formulas and add them.",
              math: `${fmt(r1)}(${fmt(time)}) + ${fmt(r2)}(${fmt(time)}) = ${fmt(r1 * time)} + ${fmt(r2 * time)} = ${fmt(totalD)}\\text{ ${unitDist}} \\quad \\checkmark`,
              hint: "Confirm both partial distances add up to the target distance.",
              checkPrompt: "What is the first traveler's distance?",
              expectedCheckValue: fmt(r1 * time),
            },
          ],
          finalAnswer: {
            value: `${fmt(time)} ${unitTime}`,
            verification: `${fmt(r1)}(${fmt(time)}) + ${fmt(r2)}(${fmt(time)}) = ${fmt(totalD)} ${unitDist}.`,
          },
        };
      }
    }

    // Simple single-object D = R * T
    if (nums.length >= 2) {
      const rateMatch = problemText.match(/(\d+(?:\.\d+)?)\s*(?:mph|km\/h|m\/s|miles per hour|kilometers per hour)/i);
      const timeMatch = problemText.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|minutes?|mins?|seconds?|secs?)/i);
      const distMatch = problemText.match(/(\d+(?:\.\d+)?)\s*(?:miles?|mi|km|kilometers?|meters?|m)\b/i);

      if (rateMatch && timeMatch && !distMatch) {
        const rate = Number(rateMatch[1]);
        const time = Number(timeMatch[1]);
        const dist = roundClean(rate * time, 2);
        return {
          problemSummary: `Finding distance at ${rate} ${unitRate} for ${time} ${unitTime}`,
          category: "Algebra",
          variables: [{ symbol: "d", meaning: `distance traveled (${unitDist})` }],
          steps: [
            {
              stepNumber: 1,
              title: "Identify rate and time",
              explanation: "Recall the distance formula d = r × t and list the known values.",
              math: `r = ${fmt(rate)}\\text{ ${unitRate}}, \\quad t = ${fmt(time)}\\text{ ${unitTime}}`,
              hint: "Distance equals speed multiplied by time.",
              checkPrompt: "What is the speed (rate)?",
              expectedCheckValue: fmt(rate),
            },
            {
              stepNumber: 2,
              title: "Multiply rate by time",
              explanation: "Substitute r and t into d = r × t.",
              math: `d = ${fmt(rate)} \\times ${fmt(time)} = ${fmt(dist)}\\text{ ${unitDist}}`,
              hint: `Compute ${fmt(rate)} × ${fmt(time)}.`,
              checkPrompt: `What distance is traveled (${unitDist})?`,
              expectedCheckValue: fmt(dist),
            },
            {
              stepNumber: 3,
              title: "Verify using distance ÷ time",
              explanation: "Divide the distance by the time to confirm it reproduces the given speed.",
              math: `\\frac{${fmt(dist)}}{${fmt(time)}} = ${fmt(rate)}\\text{ ${unitRate}} \\quad \\checkmark`,
              hint: "Check that d ÷ t equals the original rate.",
              checkPrompt: `What is ${fmt(dist)} ÷ ${fmt(time)}?`,
              expectedCheckValue: fmt(rate),
            },
          ],
          finalAnswer: {
            value: `${fmt(dist)} ${unitDist}`,
            verification: `${fmt(dist)} ${unitDist} ÷ ${fmt(time)} ${unitTime} = ${fmt(rate)} ${unitRate}.`,
          },
        };
      }

      if (rateMatch && distMatch && !timeMatch) {
        const rate = Number(rateMatch[1]);
        const dist = Number(distMatch[1]);
        if (rate > 0) {
          const time = roundClean(dist / rate, 2);
          return {
            problemSummary: `Finding travel time for ${dist} ${unitDist} at ${rate} ${unitRate}`,
            category: "Algebra",
            variables: [{ symbol: "t", meaning: `travel time (${unitTime})` }],
            steps: [
              {
                stepNumber: 1,
                title: "Identify distance and rate",
                explanation: "Start with d = r × t and list the known values.",
                math: `d = ${fmt(dist)}\\text{ ${unitDist}}, \\quad r = ${fmt(rate)}\\text{ ${unitRate}}`,
                hint: "Rearrange d = r × t to isolate t.",
                checkPrompt: "Which formula solves for t? (e.g., t = d / r)",
                expectedCheckValue: "t = d / r",
              },
              {
                stepNumber: 2,
                title: "Divide distance by rate",
                explanation: "Substitute the given distance and speed into t = d / r.",
                math: `t = \\frac{${fmt(dist)}}{${fmt(rate)}} = ${fmt(time)}\\text{ ${unitTime}}`,
                hint: `Divide ${fmt(dist)} by ${fmt(rate)}.`,
                checkPrompt: `What is the travel time (${unitTime})?`,
                expectedCheckValue: fmt(time),
              },
              {
                stepNumber: 3,
                title: "Verify by multiplying back",
                explanation: "Check that rate × time equals the original distance.",
                math: `${fmt(rate)} \\times ${fmt(time)} = ${fmt(dist)}\\text{ ${unitDist}} \\quad \\checkmark`,
                hint: "Multiply your time by the speed.",
                checkPrompt: `What is ${fmt(rate)} × ${fmt(time)}?`,
                expectedCheckValue: fmt(dist),
              },
            ],
            finalAnswer: {
              value: `${fmt(time)} ${unitTime}`,
              verification: `${fmt(rate)} ${unitRate} × ${fmt(time)} ${unitTime} = ${fmt(dist)} ${unitDist}.`,
            },
          };
        }
      }
    }
  }

  // 6. Pattern: Rectangle area or perimeter
  if (/rectangle/.test(norm) && /(?:area|perimeter)/.test(norm)) {
    const nums = extractNumbers(problemText);
    if (nums.length >= 2) {
      const [length, width] = nums;
      const askPerimeter = /perimeter/.test(norm) && !/area/.test(norm);
      const result = askPerimeter
        ? roundClean(2 * (length + width), 2)
        : roundClean(length * width, 2);
      const unitMatch = problemText.match(/\b(cm|mm|m|meters?|ft|feet|in|inches|yd|yards|km)\b/i);
      const unit = unitMatch ? unitMatch[1] : "units";
      return {
        problemSummary: `Rectangle ${askPerimeter ? "perimeter" : "area"} (${fmt(length)} by ${fmt(width)})`,
        category: "Geometry",
        variables: [
          { symbol: "l", meaning: `length (${fmt(length)} ${unit})` },
          { symbol: "w", meaning: `width (${fmt(width)} ${unit})` },
        ],
        steps: [
          {
            stepNumber: 1,
            title: "List dimensions and choose formula",
            explanation: askPerimeter
              ? "The perimeter of a rectangle is the total distance around all four sides: P = 2(l + w)."
              : "The area of a rectangle is length multiplied by width: A = l × w.",
            math: askPerimeter
              ? `l = ${fmt(length)}, \\quad w = ${fmt(width)}, \\quad P = 2(l + w)`
              : `l = ${fmt(length)}, \\quad w = ${fmt(width)}, \\quad A = l \\times w`,
            hint: askPerimeter
              ? "A rectangle has two equal lengths and two equal widths."
              : "Multiply the two perpendicular side lengths.",
            checkPrompt: askPerimeter
              ? "Write the sum of one length and one width:"
              : "What is the length value?",
            expectedCheckValue: askPerimeter ? fmt(length + width) : fmt(length),
          },
          {
            stepNumber: 2,
            title: "Substitute and calculate",
            explanation: askPerimeter
              ? "Add length and width, then multiply by 2."
              : "Multiply length by width to get the square units.",
            math: askPerimeter
              ? `P = 2(${fmt(length)} + ${fmt(width)}) = 2(${fmt(length + width)}) = ${fmt(result)}\\text{ ${unit}}`
              : `A = ${fmt(length)} \\times ${fmt(width)} = ${fmt(result)}\\text{ ${unit}}^2`,
            hint: askPerimeter ? "Double the sum of the two sides." : `Compute ${fmt(length)} × ${fmt(width)}.`,
            checkPrompt: askPerimeter ? `What is the perimeter (${unit})?` : `What is the area (${unit}²)?`,
            expectedCheckValue: fmt(result),
          },
          {
            stepNumber: 3,
            title: "Verify by checking opposite sides",
            explanation: askPerimeter
              ? "Sum all four individual sides to confirm."
              : "Divide the area by the length to confirm you recover the width.",
            math: askPerimeter
              ? `${fmt(length)} + ${fmt(length)} + ${fmt(width)} + ${fmt(width)} = ${fmt(result)}\\text{ ${unit}} \\quad \\checkmark`
              : `\\frac{${fmt(result)}}{${fmt(length)}} = ${fmt(width)}\\text{ ${unit}} \\quad \\checkmark`,
            hint: askPerimeter ? "Check l + l + w + w." : "Check area ÷ length.",
            checkPrompt: askPerimeter ? "How many sides does a rectangle have?" : "What width do you recover?",
            expectedCheckValue: askPerimeter ? "4" : fmt(width),
          },
        ],
        finalAnswer: {
          value: askPerimeter ? `${fmt(result)} ${unit}` : `${fmt(result)} ${unit}²`,
          verification: askPerimeter
            ? `${fmt(length)} + ${fmt(length)} + ${fmt(width)} + ${fmt(width)} = ${fmt(result)} ${unit}.`
            : `${fmt(result)} ÷ ${fmt(length)} = ${fmt(width)} ${unit}.`,
        },
      };
    }
  }

  // 7. Pattern: Direct linear equation like "3x + 5 = 20" or "Solve 2x - 4 = 10"
  const eqMatch = problemText.match(
    /(-?\d*(?:\.\d+)?)\s*([a-zA-Z])\s*([+\-])\s*(\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/
  );
  if (eqMatch) {
    const [, rawA, variable, op, rawB, rawC] = eqMatch;
    const a = rawA === "" || rawA === "+" ? 1 : rawA === "-" ? -1 : Number(rawA);
    const b = Number(rawB) * (op === "-" ? -1 : 1);
    const c = Number(rawC);
    if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const rhsAfterB = roundClean(c - b, 4);
      const xVal = roundClean(rhsAfterB / a, 4);
      const bSign = b >= 0 ? `+ ${fmt(b)}` : `- ${fmt(Math.abs(b))}`;
      const undoWord = b >= 0 ? "Subtract" : "Add";
      const undoVal = fmt(Math.abs(b));
      return {
        problemSummary: `Solving linear equation ${fmt(a)}${variable} ${bSign} = ${fmt(c)}`,
        category: "Algebra",
        variables: [{ symbol: variable, meaning: "unknown value to solve for" }],
        steps: [
          {
            stepNumber: 1,
            title: "Identify the equation and goal",
            explanation: `We need to isolate ${variable} on one side of the equation using inverse operations.`,
            math: `${fmt(a)}${variable} ${bSign} = ${fmt(c)}`,
            hint: "Undo addition/subtraction before undoing multiplication/division.",
            checkPrompt: `Which constant term sits on the same side as ${variable}?`,
            expectedCheckValue: fmt(Math.abs(b)),
          },
          {
            stepNumber: 2,
            title: "Undo the constant term",
            explanation: `${undoWord} ${undoVal} ${b >= 0 ? "from" : "to"} both sides of the equation.`,
            math: `${fmt(a)}${variable} = ${fmt(c)} ${b >= 0 ? "-" : "+"} ${undoVal} = ${fmt(rhsAfterB)}`,
            hint: `Compute ${fmt(c)} ${b >= 0 ? "-" : "+"} ${undoVal}.`,
            checkPrompt: `What does ${fmt(a)}${variable} equal?`,
            expectedCheckValue: fmt(rhsAfterB),
          },
          {
            stepNumber: 3,
            title: `Divide to solve for ${variable}`,
            explanation: `Divide both sides by ${fmt(a)} to isolate ${variable}.`,
            math: `${variable} = \\frac{${fmt(rhsAfterB)}}{${fmt(a)}} = ${fmt(xVal)}`,
            hint: `Divide ${fmt(rhsAfterB)} by ${fmt(a)}.`,
            checkPrompt: `What is ${variable}?`,
            expectedCheckValue: fmt(xVal),
          },
          {
            stepNumber: 4,
            title: "Verify by substitution",
            explanation: `Plug ${variable} = ${fmt(xVal)} back into the original equation to confirm both sides match.`,
            math: `${fmt(a)}(${fmt(xVal)}) ${bSign} = ${fmt(a * xVal)} ${bSign} = ${fmt(c)} \\quad \\checkmark`,
            hint: `Evaluate ${fmt(a)} × ${fmt(xVal)} ${bSign}.`,
            checkPrompt: "What value do you get on the left side?",
            expectedCheckValue: fmt(c),
          },
        ],
        finalAnswer: {
          value: `${variable} = ${fmt(xVal)}`,
          verification: `${fmt(a)}(${fmt(xVal)}) ${bSign} = ${fmt(c)}, confirming the solution.`,
        },
      };
    }
  }

  // 8. Pattern: Equal sharing / division ("split $120 among 4 friends")
  if (/(?:split|share|divide|equally|each person|per person)/.test(norm)) {
    const nums = extractNumbers(problemText);
    if (nums.length >= 2) {
      const total = Math.max(nums[0], nums[1]);
      const count = Math.min(nums[0], nums[1]);
      if (count > 0 && count !== total) {
        const currency = detectCurrencySymbol(problemText);
        const cTex = latexCurrency(currency);
        const share = roundClean(total / count, 2);
        return {
          problemSummary: `Splitting ${currency}${fmt(total)} equally into ${fmt(count)} parts`,
          category: "Arithmetic",
          variables: [{ symbol: "s", meaning: "amount per equal share" }],
          steps: [
            {
              stepNumber: 1,
              title: "Identify the total and number of equal groups",
              explanation: "List the total quantity being divided and how many equal parts it is split into.",
              math: `\\text{Total} = ${cTex}${fmt(total)}, \\quad \\text{Groups} = ${fmt(count)}`,
              hint: "Equal sharing means dividing the total by the number of groups.",
              checkPrompt: "How many equal groups are there?",
              expectedCheckValue: fmt(count),
            },
            {
              stepNumber: 2,
              title: "Divide the total by the number of groups",
              explanation: "Compute the amount each group receives.",
              math: `s = \\frac{${cTex}${fmt(total)}}{${fmt(count)}} = ${cTex}${fmt(share)}`,
              hint: `Divide ${fmt(total)} by ${fmt(count)}.`,
              checkPrompt: "How much is each share?",
              expectedCheckValue: fmt(share),
            },
            {
              stepNumber: 3,
              title: "Verify by multiplying back",
              explanation: "Multiply each share by the number of groups to confirm it equals the original total.",
              math: `${fmt(count)} \\times ${cTex}${fmt(share)} = ${cTex}${fmt(total)} \\quad \\checkmark`,
              hint: `Check ${fmt(count)} × ${fmt(share)}.`,
              checkPrompt: "What total do you recover?",
              expectedCheckValue: fmt(total),
            },
          ],
          finalAnswer: {
            value: `${currency}${fmt(share)} each`,
            verification: `${fmt(count)} × ${currency}${fmt(share)} = ${currency}${fmt(total)}.`,
          },
        };
      }
    }
  }

  // 9. Pattern: Simple addition / total of multiple items ("bought 3 books for $12 each")
  const eachMatch = norm.match(
    /(\d+(?:\.\d+)?)\s+[a-z]+.*?(?:at|for|cost|costs|price)\s*[$€£₹]?(\d+(?:\.\d+)?)\s*(?:each|per|apiece)/
  );
  if (eachMatch) {
    const qty = Number(eachMatch[1]);
    const unitPrice = Number(eachMatch[2]);
    const currency = detectCurrencySymbol(problemText) || "$";
    const cTex = latexCurrency(currency);
    const total = roundClean(qty * unitPrice, 2);
    return {
      problemSummary: `Total cost of ${fmt(qty)} items at ${currency}${fmtMoney(unitPrice)} each`,
      category: "Arithmetic",
      variables: [{ symbol: "T", meaning: "total cost" }],
      steps: [
        {
          stepNumber: 1,
          title: "Identify quantity and unit price",
          explanation: "Multiply the number of items by the cost of a single item.",
          math: `n = ${fmt(qty)}, \\quad p = ${cTex}${fmtMoney(unitPrice)}`,
          hint: "Each item costs the same amount, so multiply quantity × unit price.",
          checkPrompt: "What is the unit price?",
          expectedCheckValue: fmtMoney(unitPrice),
        },
        {
          stepNumber: 2,
          title: "Calculate the total cost",
          explanation: "Compute the product of the quantity and unit price.",
          math: `T = ${fmt(qty)} \\times ${cTex}${fmtMoney(unitPrice)} = ${cTex}${fmtMoney(total)}`,
          hint: `Multiply ${fmt(qty)} by ${fmtMoney(unitPrice)}.`,
          checkPrompt: `What is the total cost (${currency})?`,
          expectedCheckValue: fmtMoney(total),
        },
        {
          stepNumber: 3,
          title: "Verify by dividing back",
          explanation: "Divide the total cost by the quantity to confirm it matches the original unit price.",
          math: `\\frac{${cTex}${fmtMoney(total)}}{${fmt(qty)}} = ${cTex}${fmtMoney(unitPrice)} \\quad \\checkmark`,
          hint: "Check T ÷ quantity.",
          checkPrompt: "What unit price do you recover?",
          expectedCheckValue: fmtMoney(unitPrice),
        },
      ],
      finalAnswer: {
        value: `${currency}${fmtMoney(total)}`,
        verification: `${currency}${fmtMoney(total)} ÷ ${fmt(qty)} = ${currency}${fmtMoney(unitPrice)} each.`,
      },
    };
  }

  return null;
}
