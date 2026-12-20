import type { SampleProblem } from "./types";

export const SAMPLE_PROBLEMS: SampleProblem[] = [
  {
    id: "sample-age",
    label: "Age Problem",
    shortTag: "Algebra",
    category: "Algebra",
    problemText:
      "Maya is 4 years older than twice her brother Leo's age. If the sum of their ages is 31 years, how old are Leo and Maya now?",
    solution: {
      problemSummary: "Maya and Leo's ages from a sum relationship",
      category: "Algebra",
      variables: [
        { symbol: "l", meaning: "Leo's current age (in years)" },
        { symbol: "m", meaning: "Maya's current age (in years)" },
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Identify knowns and define variables",
          explanation:
            "Choose a variable for the smaller unknown age (Leo's) and list the two relationships stated in the problem.",
          math: "l = \\text{Leo's age} \\\\ m = 2l + 4, \\quad l + m = 31",
          hint: "Translate '4 years older than twice Leo's age' into multiplying by 2 first, then adding 4.",
          checkPrompt: "Write the expression for Maya's age in terms of l:",
          expectedCheckValue: "2l + 4",
        },
        {
          stepNumber: 2,
          title: "Substitute into the sum equation",
          explanation:
            "Replace m in the sum equation with 2l + 4 so the equation contains only one variable.",
          math: "l + (2l + 4) = 31",
          hint: "Plug the expression for Maya's age directly into l + m = 31.",
          checkPrompt: "What single-variable equation do you get?",
          expectedCheckValue: "l + 2l + 4 = 31",
        },
        {
          stepNumber: 3,
          title: "Combine like terms",
          explanation:
            "Add the two l terms together to simplify the left side of the equation.",
          math: "3l + 4 = 31",
          hint: "Remember that l is the same as 1l, so combine 1l + 2l.",
          checkPrompt: "Simplify the left side (e.g., 3l + 4 = 31):",
          expectedCheckValue: "3l + 4 = 31",
        },
        {
          stepNumber: 4,
          title: "Isolate the variable term",
          explanation:
            "Subtract 4 from both sides to get the term containing l by itself.",
          math: "3l = 31 - 4 = 27",
          hint: "Undo the '+ 4' by subtracting 4 on both sides.",
          checkPrompt: "What does 3l equal?",
          expectedCheckValue: "27",
        },
        {
          stepNumber: 5,
          title: "Solve for Leo's age",
          explanation:
            "Divide both sides by 3 to find Leo's current age in years.",
          math: "l = \\frac{27}{3} = 9 \\text{ years}",
          hint: "Divide 27 by the coefficient 3.",
          checkPrompt: "How old is Leo (in years)?",
          expectedCheckValue: "9",
        },
        {
          stepNumber: 6,
          title: "Find Maya's age",
          explanation:
            "Substitute Leo's age back into m = 2l + 4 to calculate Maya's current age.",
          math: "m = 2(9) + 4 = 18 + 4 = 22 \\text{ years}",
          hint: "Double Leo's age, then add 4.",
          checkPrompt: "How old is Maya (in years)?",
          expectedCheckValue: "22",
        },
        {
          stepNumber: 7,
          title: "Verify in the original problem",
          explanation:
            "Check that both ages add up to 31 years and that Maya is 4 years older than twice Leo's age.",
          math: "9 + 22 = 31 \\quad \\checkmark",
          hint: "Add both ages together to verify the total matches 31.",
          checkPrompt: "What is the sum of their two ages?",
          expectedCheckValue: "31",
        },
      ],
      finalAnswer: {
        value: "Leo is 9 years old, Maya is 22 years old",
        verification:
          "2(9) + 4 = 22 (matches Maya's age) and 9 + 22 = 31 years total.",
      },
    },
  },
  {
    id: "sample-distance",
    label: "Distance / Rate / Time",
    shortTag: "Algebra",
    category: "Algebra",
    problemText:
      "Two trains leave the same station at the same time, traveling in opposite directions. The northbound train travels at 60 mph and the southbound train travels at 80 mph. After how many hours will they be 420 miles apart?",
    solution: {
      problemSummary: "Opposite-direction trains reaching 420 miles apart",
      category: "Algebra",
      variables: [
        { symbol: "t", meaning: "time traveled (in hours)" },
        { symbol: "d_1", meaning: "distance of northbound train (in miles)" },
        { symbol: "d_2", meaning: "distance of southbound train (in miles)" },
      ],
      steps: [
        {
          stepNumber: 1,
          title: "List the given rates and formula",
          explanation:
            "Use distance = rate × time for each train. Because they travel in opposite directions, their distances add together.",
          math: "d_1 = 60t, \\quad d_2 = 80t \\\\ d_1 + d_2 = 420",
          hint: "When two objects move apart in opposite directions, the gap between them equals the sum of their distances.",
          checkPrompt: "What is the total target distance in miles?",
          expectedCheckValue: "420",
        },
        {
          stepNumber: 2,
          title: "Set up the combined equation",
          explanation:
            "Add the distance expressions for both trains and set the sum equal to 420 miles.",
          math: "60t + 80t = 420",
          hint: "Substitute 60t for d₁ and 80t for d₂.",
          checkPrompt: "Write the equation using variable t:",
          expectedCheckValue: "60t + 80t = 420",
        },
        {
          stepNumber: 3,
          title: "Find the combined separation speed",
          explanation:
            "Combine like terms on the left side to see how many miles apart the trains get each hour.",
          math: "140t = 420",
          hint: "Add the two speeds together: 60 + 80.",
          checkPrompt: "What is the combined speed (in mph)?",
          expectedCheckValue: "140",
        },
        {
          stepNumber: 4,
          title: "Solve for time",
          explanation:
            "Divide both sides by 140 mph to find the number of hours.",
          math: "t = \\frac{420}{140} = 3 \\text{ hours}",
          hint: "Divide 420 miles by 140 miles per hour.",
          checkPrompt: "How many hours does it take?",
          expectedCheckValue: "3",
        },
        {
          stepNumber: 5,
          title: "Verify both distances",
          explanation:
            "Plug t = 3 hours back into each train's distance formula and confirm they sum to 420 miles.",
          math: "60(3) + 80(3) = 180 + 240 = 420 \\text{ miles} \\quad \\checkmark",
          hint: "Calculate 60 × 3 and 80 × 3 separately, then add them.",
          checkPrompt: "How far does the northbound train travel (in miles)?",
          expectedCheckValue: "180",
        },
      ],
      finalAnswer: {
        value: "3 hours",
        verification:
          "In 3 hours, the northbound train goes 180 miles and the southbound train goes 240 miles; 180 + 240 = 420 miles.",
      },
    },
  },
  {
    id: "sample-percent",
    label: "Percentage / Discount",
    shortTag: "Arithmetic",
    category: "Arithmetic",
    problemText:
      "A jacket originally costs $80. During a seasonal sale, it is discounted by 25%, and then an 8% sales tax is applied to the discounted price. What is the final price of the jacket?",
    solution: {
      problemSummary: "Final jacket price after 25% discount and 8% tax",
      category: "Arithmetic",
      variables: [
        { symbol: "P_0", meaning: "original jacket price ($80)" },
        { symbol: "D", meaning: "discount amount (in dollars)" },
        { symbol: "P_s", meaning: "discounted sale price before tax" },
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Identify the order of operations",
          explanation:
            "Always apply the 25% discount to the original $80 price first, then calculate the 8% sales tax on the new sale price—not the original price.",
          math: "P_0 = \\$80 \\\\ r_{\\text{discount}} = 0.25, \\quad r_{\\text{tax}} = 0.08",
          hint: "Convert each percentage to a decimal by dividing by 100.",
          checkPrompt: "Write 25% as a decimal:",
          expectedCheckValue: "0.25",
        },
        {
          stepNumber: 2,
          title: "Calculate the discount amount",
          explanation:
            "Multiply the original price by 0.25 to find how many dollars are taken off.",
          math: "D = \\$80 \\times 0.25 = \\$20",
          hint: "25% is the same as one quarter (1/4) of $80.",
          checkPrompt: "What is the discount amount in dollars?",
          expectedCheckValue: "20",
        },
        {
          stepNumber: 3,
          title: "Find the discounted sale price",
          explanation:
            "Subtract the discount amount from the original $80 price.",
          math: "P_s = \\$80 - \\$20 = \\$60",
          hint: "Subtract your answer from Step 2 from $80.",
          checkPrompt: "What is the sale price before tax (in dollars)?",
          expectedCheckValue: "60",
        },
        {
          stepNumber: 4,
          title: "Calculate the sales tax",
          explanation:
            "Apply the 8% tax rate (0.08) to the discounted sale price of $60.",
          math: "\\text{Tax} = \\$60 \\times 0.08 = \\$4.80",
          hint: "Compute 60 × 8 = 480, then move the decimal two places left.",
          checkPrompt: "What is the tax amount in dollars?",
          expectedCheckValue: "4.80",
        },
        {
          stepNumber: 5,
          title: "Add tax to get the final price",
          explanation:
            "Add the sales tax to the discounted price to find what you pay at the register.",
          math: "P_{\\text{final}} = \\$60 + \\$4.80 = \\$64.80",
          hint: "Add the tax from Step 4 to the $60 sale price.",
          checkPrompt: "What is the final price (in dollars)?",
          expectedCheckValue: "64.80",
        },
        {
          stepNumber: 6,
          title: "Verify using multipliers",
          explanation:
            "A 25% discount keeps 75% (× 0.75) and an 8% tax multiplies by 1.08. Multiply them together with $80 to confirm.",
          math: "\\$80 \\times 0.75 \\times 1.08 = \\$80 \\times 0.81 = \\$64.80 \\quad \\checkmark",
          hint: "Check that 0.75 × 1.08 = 0.81.",
          checkPrompt: "What single multiplier equals 0.75 × 1.08?",
          expectedCheckValue: "0.81",
        },
      ],
      finalAnswer: {
        value: "$64.80",
        verification:
          "Using combined multipliers: $80 × 0.75 × 1.08 = $64.80, matching step-by-step calculation.",
      },
    },
  },
  {
    id: "sample-mixture",
    label: "Mixture / Ratio",
    shortTag: "Algebra",
    category: "Algebra",
    problemText:
      "A chemist has a 20% saline solution and a 50% saline solution. How many liters of the 50% solution must be mixed with 6 liters of the 20% solution to produce a 30% saline solution?",
    solution: {
      problemSummary: "Mixing 20% and 50% saline to make a 30% solution",
      category: "Algebra",
      variables: [
        { symbol: "x", meaning: "liters of the 50% saline solution to add" },
        { symbol: "V", meaning: "total volume of final mixture (6 + x liters)" },
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Organize known volumes and concentrations",
          explanation:
            "Track the amount of pure salt in each liquid using (concentration) × (volume). Convert each percentage to a decimal.",
          math: "0.20(6) + 0.50(x) = 0.30(6 + x)",
          hint: "Pure salt from the 20% batch plus pure salt from the 50% batch must equal pure salt in the final (6 + x) liter batch.",
          checkPrompt: "How many liters of pure salt are in 6 L of 20% solution?",
          expectedCheckValue: "1.2",
        },
        {
          stepNumber: 2,
          title: "Multiply and distribute",
          explanation:
            "Evaluate 0.20 × 6 on the left side and distribute 0.30 across (6 + x) on the right side.",
          math: "1.2 + 0.50x = 1.8 + 0.30x",
          hint: "Multiply 0.30 × 6 and 0.30 × x separately.",
          checkPrompt: "What is 0.30 × 6?",
          expectedCheckValue: "1.8",
        },
        {
          stepNumber: 3,
          title: "Collect variable terms on one side",
          explanation:
            "Subtract 0.30x from both sides so all x terms are on the left.",
          math: "1.2 + 0.20x = 1.8",
          hint: "Compute 0.50x − 0.30x.",
          checkPrompt: "What coefficient remains in front of x?",
          expectedCheckValue: "0.20",
        },
        {
          stepNumber: 4,
          title: "Isolate the x term",
          explanation:
            "Subtract 1.2 from both sides to isolate 0.20x.",
          math: "0.20x = 1.8 - 1.2 = 0.6",
          hint: "Find the difference between 1.8 and 1.2.",
          checkPrompt: "What does 0.20x equal?",
          expectedCheckValue: "0.6",
        },
        {
          stepNumber: 5,
          title: "Solve for the liters needed",
          explanation:
            "Divide both sides by 0.20 to find the required liters of the 50% saline solution.",
          math: "x = \\frac{0.6}{0.20} = 3 \\text{ liters}",
          hint: "Think of 0.6 ÷ 0.2 as 6 ÷ 2.",
          checkPrompt: "How many liters of the 50% solution are needed?",
          expectedCheckValue: "3",
        },
        {
          stepNumber: 6,
          title: "Verify the final concentration",
          explanation:
            "Check that total pure salt divided by total volume equals 30%.",
          math: "\\frac{0.20(6) + 0.50(3)}{6 + 3} = \\frac{1.2 + 1.5}{9} = \\frac{2.7}{9} = 0.30 = 30\\% \\quad \\checkmark",
          hint: "Add the pure salt amounts (1.2 + 1.5) and divide by the total 9 liters.",
          checkPrompt: "What is the total volume of the final mixture (in liters)?",
          expectedCheckValue: "9",
        },
      ],
      finalAnswer: {
        value: "3 liters of the 50% saline solution",
        verification:
          "Total salt = 1.2 L + 1.5 L = 2.7 L in 9 L total; 2.7 ÷ 9 = 0.30 (30% saline).",
      },
    },
  },
  {
    id: "sample-system",
    label: "System of Equations",
    shortTag: "Algebra",
    category: "Algebra",
    problemText:
      "At a school play, 120 tickets were sold for a total of $940. Adult tickets cost $10 each and student tickets cost $6 each. How many adult tickets and how many student tickets were sold?",
    solution: {
      problemSummary: "Adult ($10) and student ($6) ticket counts from $940 total",
      category: "Algebra",
      variables: [
        { symbol: "a", meaning: "number of adult tickets sold" },
        { symbol: "s", meaning: "number of student tickets sold" },
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Write two equations from the problem",
          explanation:
            "Create one equation for the total number of tickets and a second equation for the total ticket revenue.",
          math: "a + s = 120 \\\\ 10a + 6s = 940",
          hint: "Count equation uses just a + s; money equation multiplies each count by its ticket price.",
          checkPrompt: "Write the equation for total ticket count:",
          expectedCheckValue: "a + s = 120",
        },
        {
          stepNumber: 2,
          title: "Express s in terms of a",
          explanation:
            "Rearrange the first equation so we can substitute s into the revenue equation.",
          math: "s = 120 - a",
          hint: "Subtract a from both sides of a + s = 120.",
          checkPrompt: "Write s in terms of a:",
          expectedCheckValue: "120 - a",
        },
        {
          stepNumber: 3,
          title: "Substitute into the revenue equation",
          explanation:
            "Replace s with (120 − a) inside 10a + 6s = 940.",
          math: "10a + 6(120 - a) = 940",
          hint: "Keep parentheses around (120 − a) so you distribute 6 to both terms.",
          checkPrompt: "What is 6 × 120?",
          expectedCheckValue: "720",
        },
        {
          stepNumber: 4,
          title: "Distribute and combine like terms",
          explanation:
            "Expand 6(120 − a) to 720 − 6a, then combine the a terms.",
          math: "10a + 720 - 6a = 940 \\implies 4a + 720 = 940",
          hint: "Combine 10a − 6a on the left side.",
          checkPrompt: "What does 4a + 720 equal?",
          expectedCheckValue: "940",
        },
        {
          stepNumber: 5,
          title: "Isolate and solve for adult tickets",
          explanation:
            "Subtract 720 from both sides, then divide by 4 to find the number of adult tickets.",
          math: "4a = 220 \\implies a = \\frac{220}{4} = 55 \\text{ adult tickets}",
          hint: "First compute 940 − 720, then divide by 4.",
          checkPrompt: "How many adult tickets were sold?",
          expectedCheckValue: "55",
        },
        {
          stepNumber: 6,
          title: "Find the number of student tickets",
          explanation:
            "Substitute a = 55 back into s = 120 − a to calculate the student tickets.",
          math: "s = 120 - 55 = 65 \\text{ student tickets}",
          hint: "Subtract the adult ticket count from 120 total tickets.",
          checkPrompt: "How many student tickets were sold?",
          expectedCheckValue: "65",
        },
        {
          stepNumber: 7,
          title: "Verify count and total revenue",
          explanation:
            "Check both original constraints: total tickets equal 120 and total revenue equals $940.",
          math: "55 + 65 = 120, \\quad 10(55) + 6(65) = 550 + 390 = \\$940 \\quad \\checkmark",
          hint: "Multiply 55 × $10 and 65 × $6, then add the two dollar amounts.",
          checkPrompt: "What is the revenue from student tickets alone ($)?",
          expectedCheckValue: "390",
        },
      ],
      finalAnswer: {
        value: "55 adult tickets and 65 student tickets",
        verification:
          "55 + 65 = 120 tickets, and 55($10) + 65($6) = $550 + $390 = $940.",
      },
    },
  },
];
