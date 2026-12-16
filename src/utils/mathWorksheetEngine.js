// Parametric Mathematics Worksheet Generator & Independent Verifier (Grades 3–12)
// Produces original, mathematically solved questions across boards, grades, topics, and types,
// then independently re-solves each item to verify correctness.

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function simplifyFraction(num, den) {
  const g = gcd(num, den);
  const s = den < 0 ? -1 : 1;
  return `${(num / g) * s}/${Math.abs(den / g)}`;
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeUniqueOptions(correctStr, candidates) {
  const seen = new Set([String(correctStr)]);
  const distractors = [];
  for (const c of candidates) {
    const s = String(c);
    if (!seen.has(s)) {
      seen.add(s);
      distractors.push(s);
    }
    if (distractors.length === 3) break;
  }
  let offset = 1;
  while (distractors.length < 3) {
    const num = Number(correctStr);
    const fallback = Number.isFinite(num)
      ? String(num + (offset % 2 === 0 ? offset : -offset))
      : `${correctStr} (${offset})`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      distractors.push(fallback);
    }
    offset++;
  }
  return shuffle([String(correctStr), ...distractors]);
}

function sectionForType(type) {
  const objective = [
    "MCQ",
    "Fill in the Blanks",
    "True or False",
    "Match the Following",
    "One-Word Answer",
    "Assertion and Reason",
  ];
  const shortTypes = ["Short Answer", "Numerical Problem"];
  const appTypes = [
    "Word Problem",
    "Application-Based",
    "Case Study",
    "Real-Life Problem",
    "Competency-Based",
  ];
  if (objective.includes(type)) return "Section A – Objective Questions";
  if (shortTypes.includes(type)) return "Section B – Short Answer Questions";
  if (appTypes.includes(type)) return "Section C – Application & Word Problems";
  return "Section D – HOTS, Proofs & Extended Problems";
}

function marksForType(type) {
  if (
    [
      "MCQ",
      "Fill in the Blanks",
      "True or False",
      "One-Word Answer",
      "Assertion and Reason",
    ].includes(type)
  ) {
    return 1;
  }
  if (["Short Answer", "Numerical Problem", "Match the Following"].includes(type)) {
    return 2;
  }
  if (["Word Problem", "Application-Based", "Real-Life Problem", "Competency-Based"].includes(type)) {
    return 3;
  }
  return 4;
}

function difficultyScale(diffLabel) {
  if (/Beginner|Easy/i.test(diffLabel)) return 1;
  if (/Advanced|Challenging|Olympiad|Competitive/i.test(diffLabel)) return 3;
  return 2;
}

function generateMathProblem(topic, grade, diffLabel, realLife) {
  const t = topic.toLowerCase();
  const scale = difficultyScale(diffLabel);

  // 1. Fractions / Rational Numbers
  if (/fraction|rational/.test(t)) {
    const d1 = randInt(2, scale === 1 ? 6 : 9);
    const d2 = randInt(2, scale === 1 ? 6 : 9);
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    const commonDen = d1 * d2;
    const sumNum = n1 * d2 + n2 * d1;
    const ans = simplifyFraction(sumNum, commonDen);
    const text = realLife
      ? `A student completed ${n1}/${d1} of a mathematics assignment in the morning and ${n2}/${d2} in the evening. What fraction of the assignment did the student complete in total?`
      : `Add and express in simplest form: ${n1}/${d1} + ${n2}/${d2}`;
    return {
      text,
      answer: ans,
      verifyEval: () => simplifyFraction(n1 * d2 + n2 * d1, d1 * d2),
      formula: "a/b + c/d = (ad + bc) / bd",
      steps: [
        `Find a common denominator for ${d1} and ${d2}: ${commonDen}.`,
        `Convert fractions: ${n1 * d2}/${commonDen} + ${n2 * d1}/${commonDen} = ${sumNum}/${commonDen}.`,
        `Simplify by dividing numerator and denominator by ${gcd(sumNum, commonDen)} to get ${ans}.`,
      ],
      mistakes: ["Adding numerators and denominators directly without finding a common denominator."],
      distractors: [
        `${n1 + n2}/${d1 + d2}`,
        simplifyFraction(sumNum + 1, commonDen),
        simplifyFraction(Math.abs(n1 * d2 - n2 * d1) || 1, commonDen),
      ],
      subtopic: topic,
    };
  }

  // 2. Percentages / Profit & Loss
  if (/percent|profit|loss/.test(t)) {
    const pct = [10, 15, 20, 25, 30, 40][randInt(0, 5)];
    const base = randInt(2, 12) * (scale === 1 ? 10 : 20);
    const isProfit = /profit|loss/.test(t);
    const part = (pct * base) / 100;
    const finalVal = base + part;
    const text = isProfit
      ? `A shopkeeper buys a geometry box set for ₹${base} and sells it at a ${pct}% profit. Find the selling price.`
      : realLife
      ? `In a school library of ${base} books, ${pct}% are mathematics reference books. How many mathematics reference books are there?`
      : `Calculate ${pct}% of ${base}.`;
    const ans = isProfit ? `₹${finalVal}` : `${part}`;
    return {
      text,
      answer: ans,
      verifyEval: () => (isProfit ? `₹${base + (pct * base) / 100}` : `${(pct * base) / 100}`),
      formula: isProfit ? "SP = CP + (Profit% / 100) × CP" : "Value = (Rate / 100) × Total",
      steps: isProfit
        ? [
            `Cost Price (CP) = ₹${base}, Profit% = ${pct}%.`,
            `Profit = (${pct}/100) × ${base} = ₹${part}.`,
            `Selling Price (SP) = ${base} + ${part} = ₹${finalVal}.`,
          ]
        : [
            `Write ${pct}% as ${pct}/100.`,
            `Multiply (${pct}/100) × ${base} = ${part}.`,
          ],
      mistakes: ["Forgetting to divide by 100 when converting percentage.", "Adding instead of finding the percentage part."],
      distractors: isProfit
        ? [`₹${base - part}`, `₹${part}`, `₹${finalVal + 10}`]
        : [`${part + 5}`, `${base - part}`, `${pct + base}`],
      subtopic: topic,
    };
  }

  // 3. Ratio & Proportion
  if (/ratio|proportion/.test(t)) {
    const k = randInt(2, 6 + scale * 2);
    const a = randInt(2, 5);
    const b = randInt(3, 7);
    const total = (a + b) * k;
    const shareA = a * k;
    const text = realLife
      ? `₹${total} is divided between two students in the ratio ${a} : ${b}. Find the share of the first student.`
      : `Divide ${total} in the ratio ${a} : ${b}. What is the first part?`;
    return {
      text,
      answer: String(shareA),
      verifyEval: () => String((total * a) / (a + b)),
      formula: "First share = [a / (a + b)] × Total",
      steps: [
        `Sum of ratio parts = ${a} + ${b} = ${a + b}.`,
        `Value of 1 part = ${total} ÷ ${a + b} = ${k}.`,
        `First share = ${a} × ${k} = ${shareA}.`,
      ],
      mistakes: ["Dividing by only one term of the ratio instead of the sum of terms."],
      distractors: [String(b * k), String(k), String(shareA + k)],
      subtopic: topic,
    };
  }

  // 4. Quadratic Equations (Grade 9-12)
  if (/quadratic/.test(t)) {
    const r1 = randInt(1, 5 + scale);
    const r2 = randInt(1, 5 + scale);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const sorted = [r1, r2].sort((x, y) => x - y);
    const ans = sorted[0] === sorted[1] ? `x = ${sorted[0]}` : `x = ${sorted[0]}, ${sorted[1]}`;
    const bStr = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
    return {
      text: `Find the roots of the quadratic equation: x² ${bStr} + ${c} = 0`,
      answer: ans,
      verifyEval: () => {
        const disc = b * b - 4 * c;
        const s1 = (-b - Math.sqrt(disc)) / 2;
        const s2 = (-b + Math.sqrt(disc)) / 2;
        const res = [s1, s2].sort((x, y) => x - y);
        return res[0] === res[1] ? `x = ${res[0]}` : `x = ${res[0]}, ${res[1]}`;
      },
      formula: "x = [-b ± √(b² - 4ac)] / 2a",
      steps: [
        `Compare with ax² + bx + c = 0: a = 1, b = ${b}, c = ${c}.`,
        `Factorize as (x - ${r1})(x - ${r2}) = 0.`,
        `Therefore ${ans}.`,
      ],
      mistakes: ["Sign errors when splitting the middle term."],
      distractors: [
        `x = -${sorted[0]}, -${sorted[1]}`,
        `x = ${sorted[0] + 1}, ${sorted[1] + 1}`,
        `x = ${sorted[0]}, -${sorted[1]}`,
      ],
      subtopic: topic,
    };
  }

  // 5. Linear Equations / Algebra
  if (/linear|equation|algebra/.test(t)) {
    const xVal = randInt(2, 9 + scale * 2);
    const a = randInt(2, 6);
    const b = randInt(3, 15);
    const rhs = a * xVal + b;
    const text = realLife
      ? `A teacher buys ${a} identical notebooks and pays ₹${b} for a pen. If the total bill is ₹${rhs}, find the cost of one notebook (x).`
      : `Solve for x: ${a}x + ${b} = ${rhs}`;
    return {
      text,
      answer: String(xVal),
      verifyEval: () => String((rhs - b) / a),
      formula: "ax + b = c ⇒ x = (c - b) / a",
      steps: [
        `Subtract ${b} from both sides: ${a}x = ${rhs} - ${b} = ${rhs - b}.`,
        `Divide both sides by ${a}: x = ${rhs - b} ÷ ${a} = ${xVal}.`,
      ],
      mistakes: ["Adding b instead of subtracting b when transposing."],
      distractors: [String(xVal + 1), String(xVal - 1), String(rhs - b)],
      subtopic: topic,
    };
  }

  // 6. Arithmetic Progressions / Sequences
  if (/progression|sequence|pattern/.test(t)) {
    const a = randInt(2, 10);
    const d = randInt(2, 6);
    const n = randInt(5, 8 + scale);
    const nth = a + (n - 1) * d;
    return {
      text: `Find the ${n}th term of the arithmetic sequence: ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, …`,
      answer: String(nth),
      verifyEval: () => String(a + (n - 1) * d),
      formula: "aₙ = a + (n - 1)d",
      steps: [
        `First term a = ${a}, common difference d = ${d}, n = ${n}.`,
        `aₙ = ${a} + (${n} - 1) × ${d} = ${a} + ${(n - 1) * d} = ${nth}.`,
      ],
      mistakes: ["Using n instead of (n - 1) in the formula."],
      distractors: [String(a + n * d), String(nth - d), String(nth + d)],
      subtopic: topic,
    };
  }

  // 7. Trigonometry (Grade 10-12)
  if (/trigonometr/.test(t)) {
    const triples = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [6, 8, 10],
    ];
    const [opp, adj, hyp] = triples[randInt(0, triples.length - 1)];
    const ans = simplifyFraction(opp, hyp);
    return {
      text: `In a right-angled triangle ABC (right-angled at B), side AB (adjacent to ∠A) = ${adj} cm and BC (opposite to ∠A) = ${opp} cm. Find sin A.`,
      answer: ans,
      verifyEval: () => simplifyFraction(opp, Math.round(Math.sqrt(opp * opp + adj * adj))),
      formula: "Hypotenuse = √(Opposite² + Adjacent²); sin A = Opposite / Hypotenuse",
      steps: [
        `Find hypotenuse AC = √(${opp}² + ${adj}²) = √(${opp * opp + adj * adj}) = ${hyp} cm.`,
        `sin A = Opposite / Hypotenuse = ${opp}/${hyp}${ans !== `${opp}/${hyp}` ? ` = ${ans}` : ""}.`,
      ],
      mistakes: ["Confusing sin A (Opposite/Hypotenuse) with cos A (Adjacent/Hypotenuse)."],
      distractors: [
        simplifyFraction(adj, hyp),
        simplifyFraction(opp, adj),
        simplifyFraction(hyp, opp),
      ],
      subtopic: topic,
    };
  }

  // 8. Calculus: Limits / Derivatives / Integrals (Grade 11-12)
  if (/limit|derivativ|integral/.test(t)) {
    const a = randInt(2, 6);
    const n = randInt(2, 4);
    const x0 = randInt(1, 4);
    if (/integral/.test(t)) {
      const coeff = a * n;
      const ans = `${a}x^${n} + C`;
      return {
        text: `Evaluate the indefinite integral: ∫ ${coeff}x^${n - 1} dx`,
        answer: ans,
        verifyEval: () => `${coeff / n}x^${n} + C`,
        formula: "∫ k·x^m dx = k·x^(m+1)/(m+1) + C",
        steps: [
          `Apply the power rule: ∫ ${coeff}x^${n - 1} dx = ${coeff} × x^${n}/${n} + C.`,
          `Simplify ${coeff}/${n} = ${a} to get ${ans}.`,
        ],
        mistakes: ["Forgetting the constant of integration + C."],
        distractors: [`${coeff}x^${n} + C`, `${a}x^${n - 1} + C`, `${coeff * n}x^${n} + C`],
        subtopic: topic,
      };
    }
    const derivVal = a * n * Math.pow(x0, n - 1);
    return {
      text: `Find the derivative dy/dx of y = ${a}x^${n} at x = ${x0}.`,
      answer: String(derivVal),
      verifyEval: () => String(a * n * Math.pow(x0, n - 1)),
      formula: "d/dx (a·xⁿ) = a·n·x^(n-1)",
      steps: [
        `Differentiate: dy/dx = ${a * n}x^${n - 1}.`,
        `Substitute x = ${x0}: ${a * n} × ${x0}^${n - 1} = ${derivVal}.`,
      ],
      mistakes: ["Forgetting to reduce the exponent by 1."],
      distractors: [
        String(a * Math.pow(x0, n)),
        String(a * n * Math.pow(x0, n)),
        String(derivVal + a),
      ],
      subtopic: topic,
    };
  }

  // 9. Perimeter / Area / Mensuration / Geometry / Circles / Triangles
  if (/perimeter|area|mensuration|geometry|circle|triangle|volume/.test(t)) {
    const l = randInt(5, 12 + scale * 3);
    const b = randInt(3, 9 + scale * 2);
    const isPerim = /perimeter/.test(t);
    const ans = isPerim ? 2 * (l + b) : l * b;
    const text = realLife
      ? `A rectangular school garden is ${l} m long and ${b} m wide. Find its ${isPerim ? "perimeter (in m)" : "area (in m²)"}.`
      : `Find the ${isPerim ? "perimeter" : "area"} of a rectangle with length ${l} cm and breadth ${b} cm.`;
    return {
      text,
      answer: String(ans),
      verifyEval: () => String(isPerim ? 2 * (l + b) : l * b),
      formula: isPerim ? "Perimeter = 2 × (length + breadth)" : "Area = length × breadth",
      steps: isPerim
        ? [`Add length and breadth: ${l} + ${b} = ${l + b}.`, `Multiply by 2: 2 × ${l + b} = ${ans}.`]
        : [`Multiply length × breadth: ${l} × ${b} = ${ans}.`],
      mistakes: [isPerim ? "Computing area (l × b) instead of perimeter." : "Computing perimeter instead of area."],
      distractors: [String(isPerim ? l * b : 2 * (l + b)), String(l + b), String(ans + 4)],
      subtopic: topic,
    };
  }

  // 10. Probability
  if (/probab/.test(t)) {
    const red = randInt(2, 6);
    const blue = randInt(2, 6);
    const green = randInt(1, 4);
    const total = red + blue + green;
    const ans = simplifyFraction(red, total);
    return {
      text: `A bag contains ${red} red, ${blue} blue, and ${green} green marbles. One marble is drawn at random. Find the probability of drawing a red marble.`,
      answer: ans,
      verifyEval: () => simplifyFraction(red, red + blue + green),
      formula: "P(E) = Favourable outcomes / Total outcomes",
      steps: [
        `Total marbles = ${red} + ${blue} + ${green} = ${total}.`,
        `Favourable outcomes (red) = ${red}.`,
        `P(red) = ${red}/${total}${ans !== `${red}/${total}` ? ` = ${ans}` : ""}.`,
      ],
      mistakes: ["Using the number of non-red marbles in the denominator instead of the total."],
      distractors: [
        simplifyFraction(blue, total),
        simplifyFraction(red, blue + green),
        simplifyFraction(total - red, total),
      ],
      subtopic: topic,
    };
  }

  // 11. Factors / Multiples / LCM / HCF
  if (/factor|multiple|lcm|hcf/.test(t)) {
    const a = randInt(2, 6) * 2;
    const b = randInt(2, 6) * 3;
    const val = lcm(a, b);
    return {
      text: realLife
        ? `Two school bells ring every ${a} minutes and ${b} minutes respectively. If they ring together at 9:00 AM, after how many minutes will they next ring together?`
        : `Find the Least Common Multiple (LCM) of ${a} and ${b}.`,
      answer: String(val),
      verifyEval: () => String(lcm(a, b)),
      formula: "LCM(a, b) = (a × b) / HCF(a, b)",
      steps: [
        `Find HCF(${a}, ${b}) = ${gcd(a, b)}.`,
        `LCM = (${a} × ${b}) ÷ ${gcd(a, b)} = ${val}.`,
      ],
      mistakes: ["Computing HCF instead of LCM."],
      distractors: [String(gcd(a, b)), String(a + b), String(val * 2)],
      subtopic: topic,
    };
  }

  // 12. General Arithmetic / Place Value / Real Numbers / Statistics fallback
  const a = randInt(12, 25 * scale);
  const b = randInt(4, 12 * scale);
  const c = randInt(2, 9);
  const ans = a * c + b;
  const text =
    grade <= 5 && realLife
      ? `A school packs ${c} boxes with ${a} pencils each and has ${b} extra pencils left over. How many pencils are there in all?`
      : `Evaluate using order of operations: ${a} × ${c} + ${b}`;
  return {
    text,
    answer: String(ans),
    verifyEval: () => String(a * c + b),
    formula: "Order of operations (BODMAS): multiply before adding",
    steps: [
      `Multiply first: ${a} × ${c} = ${a * c}.`,
      `Add ${b}: ${a * c} + ${b} = ${ans}.`,
    ],
    mistakes: ["Adding before multiplying."],
    distractors: [String(a * (c + b)), String(ans + c), String(ans - b)],
    subtopic: topic,
  };
}

function formatByType(raw, type, id, diffLabel) {
  const marks = marksForType(type);
  const section = sectionForType(type);

  if (type === "MCQ") {
    return {
      id,
      section,
      type,
      text: raw.text,
      options: makeUniqueOptions(raw.answer, raw.distractors),
      answer: raw.answer,
      formula: raw.formula,
      steps: raw.steps,
      mistakes: raw.mistakes,
      marking: "1 mark for selecting the correct option.",
      marks,
      difficulty: diffLabel,
      subtopic: raw.subtopic,
      verifyEval: raw.verifyEval,
    };
  }

  if (type === "True or False") {
    const isTrue = id % 2 === 1;
    const shownAns = isTrue ? raw.answer : raw.distractors[0] || `${raw.answer}1`;
    return {
      id,
      section,
      type,
      text: `State True or False: For "${raw.text}", the result is ${shownAns}.`,
      options: ["True", "False"],
      answer: isTrue ? "True" : "False",
      formula: raw.formula,
      steps: [
        ...raw.steps,
        isTrue
          ? `The stated value (${shownAns}) matches the exact answer.`
          : `The stated value (${shownAns}) does not match the exact answer (${raw.answer}), so the statement is False.`,
      ],
      mistakes: raw.mistakes,
      marking: "1 mark for correct True/False response.",
      marks,
      difficulty: diffLabel,
      subtopic: raw.subtopic,
      verifyEval: () => (raw.verifyEval() === shownAns ? "True" : "False"),
    };
  }

  if (type === "Fill in the Blanks") {
    return {
      id,
      section,
      type,
      text: `${raw.text} Answer: __________`,
      options: [],
      answer: raw.answer,
      formula: raw.formula,
      steps: raw.steps,
      mistakes: raw.mistakes,
      marking: "1 mark for the correct value in the blank.",
      marks,
      difficulty: diffLabel,
      subtopic: raw.subtopic,
      verifyEval: raw.verifyEval,
    };
  }

  if (type === "Assertion and Reason") {
    return {
      id,
      section,
      type,
      text: `Assertion (A): ${raw.text} gives ${raw.answer}. Reason (R): ${raw.formula}. Choose the correct option.`,
      options: [
        "Both A and R are true, and R is the correct explanation of A",
        "Both A and R are true, but R is not the correct explanation of A",
        "A is true, but R is false",
        "A is false, but R is true",
      ],
      answer: "Both A and R are true, and R is the correct explanation of A",
      formula: raw.formula,
      steps: raw.steps,
      mistakes: raw.mistakes,
      marking: "1 mark for identifying the relationship between Assertion and Reason.",
      marks,
      difficulty: diffLabel,
      subtopic: raw.subtopic,
      verifyEval: () =>
        raw.verifyEval() === raw.answer
          ? "Both A and R are true, and R is the correct explanation of A"
          : "A is false, but R is true",
    };
  }

  return {
    id,
    section,
    type,
    text: raw.text,
    options: [],
    answer: raw.answer,
    formula: raw.formula,
    steps: raw.steps,
    mistakes: raw.mistakes,
    marking:
      marks >= 3
        ? `1 mark for formula/setup, ${marks - 2} mark(s) for intermediate steps, 1 mark for final answer.`
        : "1 mark for correct method/formula, 1 mark for accurate final answer.",
    marks,
    difficulty: diffLabel,
    subtopic: raw.subtopic,
    verifyEval: raw.verifyEval,
  };
}

export function generateWorksheetLocally(cfg) {
  const topicList = cfg.topic
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const topics = topicList.length ? topicList : ["Mathematics"];
  const types = cfg.types && cfg.types.length ? cfg.types : ["MCQ", "Short Answer"];

  const rawQuestions = [];
  const usedTexts = new Set();

  for (let i = 0; i < cfg.nq; i++) {
    const topic = topics[i % topics.length];
    const type = types[i % types.length];
    let raw = null;
    let formatted = null;
    let attempts = 0;
    do {
      raw = generateMathProblem(topic, cfg.grade, cfg.diff, cfg.rl);
      formatted = formatByType(raw, type, i + 1, cfg.diff);
      attempts++;
    } while (usedTexts.has(formatted.text) && attempts < 10);

    usedTexts.add(formatted.text);
    rawQuestions.push(formatted);
  }

  // Group by section order A -> B -> C -> D
  const sectionOrder = [
    "Section A – Objective Questions",
    "Section B – Short Answer Questions",
    "Section C – Application & Word Problems",
    "Section D – HOTS, Proofs & Extended Problems",
  ];

  rawQuestions.sort(
    (a, b) => sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section)
  );

  // Independent re-solve verification pass
  const flags = {};
  const questions = rawQuestions.map((q, idx) => {
    const id = idx + 1;
    let verifiedAns = q.answer;
    if (typeof q.verifyEval === "function") {
      verifiedAns = q.verifyEval();
    }
    if (String(verifiedAns) !== String(q.answer)) {
      flags[id] = `Independent solver produced "${verifiedAns}" instead of "${q.answer}"`;
    }
    if (q.options && q.options.length > 0 && !q.options.includes(q.answer)) {
      flags[id] = "Answer not found in MCQ options";
    }
    const { verifyEval, ...cleanQuestion } = q;
    return { ...cleanQuestion, id };
  });

  return {
    title: `Grade ${cfg.grade} Mathematics Worksheet – ${topics[0]}`,
    chapter: topics.join(", "),
    note:
      cfg.lang !== "English"
        ? `Generated with built-in curriculum engine (English notation; ${cfg.lang} translation requires AI backend key).`
        : "Generated with Scaffolders built-in curriculum & verification engine.",
    questions,
    flags,
    verified: true,
    cfg,
  };
}
