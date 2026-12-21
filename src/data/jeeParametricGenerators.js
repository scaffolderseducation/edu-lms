/**
 * JEE (MAIN) 2026 PYQ CHAPTER-WISE WEIGHTAGE DATA (Jan & April Sessions)
 * + EXPANDED PARAMETRIC QUESTION GENERATORS (Mathematics, Physics, Chemistry)
 *
 * Transcribed directly from official 2026 Jan (10 shifts = 250 Qs/subject)
 * and April (9 shifts = 225 Qs/subject) chapter-wise weightage analysis:
 *   - Mathematics: 29 chapters -> Jan 250 + Apr 225 = 475 Qs (Top 15 ~ 70%)
 *   - Physics:     30 chapters -> Jan 250 + Apr 225 = 475 Qs (Top 9  ~ 50%)
 *   - Chemistry:   22 chapters -> Jan 250 + Apr 225 = 475 Qs (Top 8  ~ 50%)
 */

function ri(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(rng, arr) {
  return arr[ri(rng, 0, arr.length - 1)];
}

function shuf(rng, arr) {
  return arr
    .map((x) => [rng(), x])
    .sort((p, q) => p[0] - q[0])
    .map((x) => x[1]);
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

function makeFrac(num, den) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? `${n}` : `${n}/${d}`;
}

function makeMcq(rng, { id, s, unitId, ch, q, ansStr, distStrs, sol, difficulty = "Moderate" }) {
  const opts = [String(ansStr)];
  for (const d of distStrs) {
    if (opts.length >= 4) break;
    if (d !== undefined && d !== null && !opts.includes(String(d))) {
      opts.push(String(d));
    }
  }
  let extra = 1;
  while (opts.length < 4) {
    const cand = `${ansStr} + ${extra++}`;
    if (!opts.includes(cand)) opts.push(cand);
  }
  const shuffled = shuf(rng, opts);
  return {
    id,
    s,
    unitId,
    ch,
    t: "mcq",
    difficulty,
    q,
    o: shuffled,
    a: shuffled.indexOf(String(ansStr)),
    sol,
    sourceKind: "PYQ-Weighted Parametric Generator",
  };
}

function makeNum({ id, s, unitId, ch, q, a, sol, difficulty = "Moderate" }) {
  return {
    id,
    s,
    unitId,
    ch,
    t: "num",
    difficulty,
    q,
    a,
    sol,
    sourceKind: "PYQ-Weighted Parametric Generator",
  };
}

/**
 * EXACT 2026 PYQ CHAPTER-WISE WEIGHTAGE (JAN & APRIL)
 */
export const JEE_2026_PYQ_WEIGHTAGE = {
  Mathematics: {
    topHighlightLabel: "70% Questions from Top 15 Chapters",
    topCount: 15,
    janTotal: 250,
    aprTotal: 225,
    chapters: [
      { chapter: "Sequence and Series", unitId: "M6", jan: 20, apr: 16, highYield: true },
      { chapter: "Matrices and Determinants", unitId: "M3", jan: 16, apr: 17, highYield: true },
      { chapter: "Three Dimensional Geometry", unitId: "M11", jan: 15, apr: 17, highYield: true },
      { chapter: "Vector Algebra", unitId: "M12", jan: 15, apr: 10, highYield: true },
      { chapter: "Definite Integration", unitId: "M8", jan: 14, apr: 14, highYield: true },
      { chapter: "Permutations and Combinations", unitId: "M4", jan: 11, apr: 10, highYield: true },
      { chapter: "Set Theory and Relations", unitId: "M1", jan: 11, apr: 4, highYield: true },
      { chapter: "Application of Integrals", unitId: "M8", jan: 10, apr: 9, highYield: true },
      { chapter: "Quadratic Equations", unitId: "M2", jan: 10, apr: 9, highYield: true },
      { chapter: "Binomial Theorem", unitId: "M5", jan: 9, apr: 9, highYield: true },
      { chapter: "Complex Numbers", unitId: "M2", jan: 9, apr: 8, highYield: true },
      { chapter: "Differential Equations", unitId: "M9", jan: 9, apr: 11, highYield: true },
      { chapter: "Functions", unitId: "M1", jan: 9, apr: 7, highYield: true },
      { chapter: "Ellipse", unitId: "M10", jan: 8, apr: 7, highYield: true },
      { chapter: "Parabola", unitId: "M10", jan: 8, apr: 5, highYield: true },
      { chapter: "Probability", unitId: "M13", jan: 8, apr: 9, highYield: false },
      { chapter: "Trigonometric Ratios and Identities", unitId: "M14", jan: 8, apr: 3, highYield: false },
      { chapter: "Circle", unitId: "M10", jan: 7, apr: 9, highYield: false },
      { chapter: "Continuity", unitId: "M7", jan: 7, apr: 3, highYield: false },
      { chapter: "Hyperbola", unitId: "M10", jan: 7, apr: 5, highYield: false },
      { chapter: "Statistics", unitId: "M13", jan: 7, apr: 9, highYield: false },
      { chapter: "Straight Lines and Pair of Straight Lines", unitId: "M10", jan: 7, apr: 7, highYield: false },
      { chapter: "Application of Derivatives", unitId: "M7", jan: 6, apr: 5, highYield: false },
      { chapter: "Indefinite Integration", unitId: "M8", jan: 6, apr: 1, highYield: false },
      { chapter: "Inverse Trigonometric Functions", unitId: "M14", jan: 6, apr: 5, highYield: false },
      { chapter: "Differentiability and Method of Differentiation", unitId: "M7", jan: 2, apr: 5, highYield: false },
      { chapter: "Limits of Functions", unitId: "M7", jan: 2, apr: 4, highYield: false },
      { chapter: "Trigonometric Equations", unitId: "M14", jan: 2, apr: 5, highYield: false },
      { chapter: "Basic Mathematics and Logarithm", unitId: "M1", jan: 1, apr: 2, highYield: false },
    ],
  },
  Physics: {
    topHighlightLabel: "50% Questions from Top 9 Chapters",
    topCount: 9,
    janTotal: 250,
    aprTotal: 225,
    chapters: [
      { chapter: "Units and Measurements", unitId: "P1", jan: 14, apr: 16, highYield: true },
      { chapter: "Rotational Motion", unitId: "P5", jan: 17, apr: 9, highYield: true },
      { chapter: "Mechanical Properties of Fluids", unitId: "P7", jan: 10, apr: 10, highYield: true },
      { chapter: "Thermodynamics", unitId: "P8", jan: 14, apr: 8, highYield: true },
      { chapter: "Current Electricity", unitId: "P12", jan: 20, apr: 11, highYield: true },
      { chapter: "Electrostatic Potential and Capacitance", unitId: "P11", jan: 13, apr: 9, highYield: true },
      { chapter: "Wave Optics", unitId: "P16", jan: 11, apr: 11, highYield: true },
      { chapter: "Ray Optics and Optical Instruments", unitId: "P16", jan: 20, apr: 17, highYield: true },
      { chapter: "Semiconductor Electronics: Materials, Devices and Simple Circuits", unitId: "P19", jan: 10, apr: 11, highYield: true },
      { chapter: "Laws of Motion", unitId: "P3", jan: 8, apr: 10, highYield: false },
      { chapter: "Motion in a Straight Line", unitId: "P2", jan: 6, apr: 4, highYield: false },
      { chapter: "Motion in a Plane", unitId: "P2", jan: 5, apr: 5, highYield: false },
      { chapter: "Gravitation", unitId: "P6", jan: 5, apr: 5, highYield: false },
      { chapter: "Vector and Calculus", unitId: "P2", jan: 2, apr: 0, highYield: false },
      { chapter: "Work Energy and Power", unitId: "P4", jan: 4, apr: 7, highYield: false },
      { chapter: "Mechanical Properties of Solids", unitId: "P7", jan: 4, apr: 11, highYield: false },
      { chapter: "Center of Mass & System of Particles", unitId: "P5", jan: 2, apr: 3, highYield: false },
      { chapter: "Kinetic Theory", unitId: "P9", jan: 6, apr: 6, highYield: false },
      { chapter: "Thermal Properties of Matter", unitId: "P8", jan: 4, apr: 4, highYield: false },
      { chapter: "Waves", unitId: "P10", jan: 5, apr: 3, highYield: false },
      { chapter: "Oscillations", unitId: "P10", jan: 6, apr: 6, highYield: false },
      { chapter: "Electric Charges and Fields", unitId: "P11", jan: 8, apr: 6, highYield: false },
      { chapter: "Alternating Current", unitId: "P14", jan: 5, apr: 6, highYield: false },
      { chapter: "Electromagnetic Waves", unitId: "P15", jan: 10, apr: 8, highYield: false },
      { chapter: "Moving Charges and Magnetism", unitId: "P13", jan: 7, apr: 10, highYield: false },
      { chapter: "Electromagnetic Induction", unitId: "P14", jan: 12, apr: 7, highYield: false },
      { chapter: "Magnetism and Matter", unitId: "P13", jan: 2, apr: 3, highYield: false },
      { chapter: "Dual Nature of Radiation and Matter", unitId: "P17", jan: 7, apr: 8, highYield: false },
      { chapter: "Atoms", unitId: "P18", jan: 4, apr: 5, highYield: false },
      { chapter: "Nuclei", unitId: "P18", jan: 9, apr: 6, highYield: false },
    ],
  },
  Chemistry: {
    topHighlightLabel: "50% Questions from Top 8 Chapters",
    topCount: 8,
    janTotal: 250,
    aprTotal: 225,
    chapters: [
      { chapter: "Organic Chemistry - Some Basic Principles and Techniques", unitId: "C14", jan: 23, apr: 18, highYield: true },
      { chapter: "Coordination Compounds", unitId: "C12", jan: 19, apr: 16, highYield: true },
      { chapter: "Amines", unitId: "C18", jan: 18, apr: 16, highYield: true },
      { chapter: "Equilibrium", unitId: "C6", jan: 16, apr: 17, highYield: true },
      { chapter: "Chemical Kinetics", unitId: "C8", jan: 14, apr: 13, highYield: true },
      { chapter: "Aldehydes, Ketones and Carboxylic Acids", unitId: "C17", jan: 17, apr: 10, highYield: true },
      { chapter: "Structure of Atom", unitId: "C2", jan: 14, apr: 12, highYield: true },
      { chapter: "Solutions", unitId: "C5", jan: 14, apr: 10, highYield: true },
      { chapter: "Hydrocarbons", unitId: "C15", jan: 12, apr: 11, highYield: false },
      { chapter: "Biomolecules", unitId: "C19", jan: 9, apr: 13, highYield: false },
      { chapter: "The d and f-Block Elements", unitId: "C11", jan: 10, apr: 12, highYield: false },
      { chapter: "Chemical Bonding and Molecular Structure", unitId: "C3", jan: 11, apr: 10, highYield: false },
      { chapter: "Electrochemistry", unitId: "C7", jan: 13, apr: 8, highYield: false },
      { chapter: "Thermodynamics", unitId: "C4", jan: 9, apr: 10, highYield: false },
      { chapter: "Classification of Elements and Periodicity in Properties", unitId: "C9", jan: 10, apr: 9, highYield: false },
      { chapter: "Principles Related to Practical Chemistry", unitId: "C20", jan: 11, apr: 8, highYield: false },
      { chapter: "Some Basic Concepts of Chemistry", unitId: "C1", jan: 6, apr: 10, highYield: false },
      { chapter: "Haloalkanes and Haloarenes", unitId: "C16", jan: 9, apr: 7, highYield: false },
      { chapter: "Alcohols, Phenols and Ethers", unitId: "C17", jan: 6, apr: 7, highYield: false },
      { chapter: "The p-Block Elements (Group 15 to 18)", unitId: "C10", jan: 5, apr: 4, highYield: false },
      { chapter: "The p-Block Elements", unitId: "C10", jan: 4, apr: 4, highYield: false },
      { chapter: "Redox Reactions", unitId: "C7", jan: 0, apr: 0, highYield: false },
    ],
  },
};

/**
 * Aggregated PYQ Weight per Official 2027 Syllabus Unit (M1–M14, P1–P20, C1–C20)
 */
export const JEE_UNIT_PYQ_WEIGHT = (() => {
  const map = {};
  Object.entries(JEE_2026_PYQ_WEIGHTAGE).forEach(([, data]) => {
    const grandTotal = data.janTotal + data.aprTotal;
    data.chapters.forEach((c) => {
      const prev = map[c.unitId] || { jan: 0, apr: 0, total: 0, highYield: false, pct: 0 };
      const jan = prev.jan + c.jan;
      const apr = prev.apr + c.apr;
      const total = jan + apr;
      map[c.unitId] = {
        jan,
        apr,
        total,
        highYield: prev.highYield || c.highYield,
        pct: Number(((total / grandTotal) * 100).toFixed(1)),
      };
    });
  });
  return map;
})();

/**
 * ============================================================
 * EXPANDED MATHEMATICS PARAMETRIC GENERATORS (M1–M14)
 * ============================================================
 */
export const EXPANDED_MATH_MCQ_GENS = [
  // M6: Sequence and Series (#1 PYQ chapter!)
  (rng, i) => {
    const a1 = ri(rng, 2, 18);
    const d = ri(rng, 2, 9);
    const n = ri(rng, 6, 18);
    const sum = (n * (2 * a1 + (n - 1) * d)) / 2;
    return makeMcq(rng, {
      id: `XM-M6-AP-${i}`, s: "Mathematics", unitId: "M6", ch: "Sequence and Series",
      q: `An A.P. has first term ${a1} and common difference ${d}. The sum of its first ${n} terms is:`,
      ansStr: `${sum}`, distStrs: [`${sum + d}`, `${sum - a1}`, `${n * (a1 + d)}`],
      sol: `Sₙ = (n/2)[2a + (n−1)d] = (${n}/2)[${2 * a1} + ${(n - 1) * d}] = ${sum}.`,
    });
  },
  (rng, i) => {
    const a = ri(rng, 2, 9);
    const r = ri(rng, 2, 3);
    const k = ri(rng, 3, 6);
    const term = a * r ** (k - 1);
    return makeMcq(rng, {
      id: `XM-M6-GP-${i}`, s: "Mathematics", unitId: "M6", ch: "Sequence and Series",
      q: `In a geometric progression with first term a = ${a} and common ratio r = ${r}, the ${k}th term is:`,
      ansStr: `${term}`, distStrs: [`${a * r ** k}`, `${a * r ** (k - 2)}`, `${a + (k - 1) * r}`],
      sol: `Tₖ = a·r^(k−1) = ${a} × ${r}^${k - 1} = ${term}.`,
    });
  },
  (rng, i) => {
    const p = ri(rng, 2, 12);
    const q = ri(rng, 2, 12);
    const sq = p * p;
    return makeMcq(rng, {
      id: `XM-M6-AMGM-${i}`, s: "Mathematics", unitId: "M6", ch: "Sequence and Series",
      q: `For positive real x, the minimum value of ${p}x + ${sq}/(${p}x) + ${q} is:`,
      ansStr: `${2 * p + q}`, distStrs: [`${p + q}`, `${sq + q}`, `${2 * sq + q}`],
      sol: `By AM ≥ GM, ${p}x + ${p}/x ≥ 2√(${p}²) = ${2 * p}. Adding ${q} gives minimum ${2 * p + q}.`,
      difficulty: "Moderate",
    });
  },
  // M3: Matrices & Determinants (#2 PYQ chapter!)
  (rng, i) => {
    const detA = ri(rng, 2, 7);
    const k = ri(rng, 2, 4);
    const ans = (k ** 3 * detA) ** 2;
    return makeMcq(rng, {
      id: `XM-M3-ADJ-${i}`, s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants",
      q: `If A is a 3 × 3 non-singular matrix with |A| = ${detA}, then |adj(${k}A)| equals:`,
      ansStr: `${ans}`, distStrs: [`${k ** 3 * detA}`, `${detA * detA * k}`, `${k ** 2 * detA ** 2}`],
      sol: `|${k}A| = ${k}³|A| = ${k ** 3 * detA}. For a 3×3 matrix, |adj(M)| = |M|² = ${ans}.`,
      difficulty: "Moderate-Tough",
    });
  },
  (rng, i) => {
    const a = ri(rng, 2, 9);
    const b = ri(rng, 1, 7);
    const c = ri(rng, 1, 6);
    const d = ri(rng, 3, 10);
    const tr = a + d;
    const det = a * d - b * c;
    return makeMcq(rng, {
      id: `XM-M3-CH-${i}`, s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants",
      q: `For the 2 × 2 matrix A = [[${a}, ${b}], [${c}, ${d}]], the trace tr(A) and determinant |A| respectively are:`,
      ansStr: `${tr} and ${det}`, distStrs: [`${b + c} and ${det}`, `${tr} and ${a * d + b * c}`, `${a * d} and ${tr}`],
      sol: `tr(A) = ${a} + ${d} = ${tr}; |A| = (${a})(${d}) − (${b})(${c}) = ${det}.`,
      difficulty: "Easy",
    });
  },
  // M11: Three Dimensional Geometry (#3 PYQ chapter!)
  (rng, i) => {
    const [dx, dy, dz] = pick(rng, [[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 1, 2], [3, 4, 12], [6, 2, 3], [4, 4, 7]]);
    const r = Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz));
    const sx = pick(rng, [1, -1]) * dx;
    const sy = pick(rng, [1, -1]) * dy;
    const sz = pick(rng, [1, -1]) * dz;
    const x1 = ri(rng, -3, 4);
    const y1 = ri(rng, -3, 4);
    const z1 = ri(rng, -3, 4);
    return makeMcq(rng, {
      id: `XM-M11-DIST-${i}`, s: "Mathematics", unitId: "M11", ch: "Three Dimensional Geometry",
      q: `The Euclidean distance between points P(${x1}, ${y1}, ${z1}) and Q(${x1 + sx}, ${y1 + sy}, ${z1 + sz}) in 3D space is:`,
      ansStr: `${r}`, distStrs: [`${r + 1}`, `${r * r}`, `${Math.abs(sx) + Math.abs(sy) + Math.abs(sz)}`],
      sol: `PQ = √((${sx})² + (${sy})² + (${sz})²) = √${r * r} = ${r}.`,
      difficulty: "Easy",
    });
  },
  (rng, i) => {
    const a = ri(rng, 1, 5);
    const b = ri(rng, 1, 5);
    const c = ri(rng, 1, 5);
    const d = ri(rng, 3, 18);
    return makeMcq(rng, {
      id: `XM-M11-DCS-${i}`, s: "Mathematics", unitId: "M11", ch: "Three Dimensional Geometry",
      q: `The direction ratios of a line segment joining (${a}, ${b}, ${c}) to (${a + 2}, ${b - 2}, ${c + 1}) have direction cosines:`,
      ansStr: `(2/3, −2/3, 1/3)`, distStrs: [`(2/5, −2/5, 1/5)`, `(1/3, 2/3, −2/3)`, `(2, −2, ${d > 0 ? 1 : -1})`],
      sol: `DRs = (2, −2, 1), magnitude = √(4 + 4 + 1) = 3 ⇒ DCs = (2/3, −2/3, 1/3).`,
    });
  },
  // M12: Vector Algebra (#4 PYQ chapter!)
  (rng, i) => {
    const a1 = ri(rng, 1, 6);
    const a2 = ri(rng, -5, 5);
    const a3 = ri(rng, 1, 6);
    const b1 = ri(rng, 1, 5);
    const b2 = ri(rng, 1, 5);
    const b3 = ri(rng, -4, 4);
    const dot = a1 * b1 + a2 * b2 + a3 * b3;
    return makeMcq(rng, {
      id: `XM-M12-DOT-${i}`, s: "Mathematics", unitId: "M12", ch: "Vector Algebra",
      q: `If a⃗ = ${a1}î ${a2 >= 0 ? "+" : "−"} ${Math.abs(a2)}ĵ + ${a3}k̂ and b⃗ = ${b1}î + ${b2}ĵ ${b3 >= 0 ? "+" : "−"} ${Math.abs(b3)}k̂, then a⃗ · b⃗ equals:`,
      ansStr: `${dot}`, distStrs: [`${dot + 2}`, `${dot - 3}`, `${-dot}`],
      sol: `a⃗ · b⃗ = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${dot}.`,
      difficulty: "Easy",
    });
  },
  // M8: Definite & Indefinite Integration (#5 & #8 PYQ chapters!)
  (rng, i) => {
    const c = pick(rng, [2, 3, 4, 5, 6, 8]);
    const p = pick(rng, ["π/2", "π"]);
    const ans = p === "π/2" ? `π/4` : `π/2`;
    const integrand = pick(rng, [
      `sin^${c}(x) / (sin^${c}(x) + cos^${c}(x))`,
      `cos^${c}(x) / (sin^${c}(x) + cos^${c}(x))`,
      `√(sin x) / (√(sin x) + √(cos x))`,
      `1 / (1 + tan^${c}(x))`,
    ]);
    return makeMcq(rng, {
      id: `XM-M8-KING-${i}`, s: "Mathematics", unitId: "M8", ch: "Integral Calculus",
      q: `Using symmetry property, ∫₀^(${p}) ${integrand} dx equals:`,
      ansStr: ans, distStrs: [p === "π/2" ? "π/2" : "π", p === "π/2" ? "π/8" : "π/4", "1"],
      sol: `Apply King's property x → (${p} − x). Adding original and transformed integrals gives 2I = ${p} ⇒ I = ${ans}.`,
      difficulty: "Moderate",
    });
  },
  (rng, i) => {
    const a = ri(rng, 2, 7);
    const b = ri(rng, 1, 5);
    const ans = (a * a * a) / 3;
    const areaTxt = Number.isInteger(ans) ? `${ans * b}` : `${a * a * a * b}/3`;
    return makeMcq(rng, {
      id: `XM-M8-AREA-${i}`, s: "Mathematics", unitId: "M8", ch: "Integral Calculus",
      q: `The area bounded by the curve y = ${b}x², the x-axis, and the ordinates x = 0 and x = ${a} is:`,
      ansStr: `${areaTxt} sq units`,
      distStrs: [`${a * a * b} sq units`, `${(a * a * b) / 2} sq units`, `${a * a * a * b} sq units`],
      sol: `Area = ∫₀^${a} ${b}x² dx = ${b}[x³/3]₀^${a} = ${areaTxt} sq units.`,
    });
  },
  // M4: Permutations & Combinations (#6 PYQ chapter!)
  (rng, i) => {
    const n = ri(rng, 5, 10);
    const r = ri(rng, 2, Math.min(4, n - 1));
    const fact = (m) => (m <= 1 ? 1 : m * fact(m - 1));
    const nCr = Math.round(fact(n) / (fact(r) * fact(n - r)));
    return makeMcq(rng, {
      id: `XM-M4-SEL-${i}`, s: "Mathematics", unitId: "M4", ch: "Permutations and Combinations",
      q: `From a group of ${n} distinct students, the number of ways to select a committee of ${r} students is:`,
      ansStr: `${nCr}`, distStrs: [`${nCr * fact(r)}`, `${n * r}`, `${nCr + n}`],
      sol: `Number of selections = ⁿCᵣ = ${n}C${r} = ${n}! / (${r}! ${n - r}!) = ${nCr}.`,
      difficulty: "Easy",
    });
  },
  // M1: Sets, Relations and Functions (#7 & #13 PYQ chapters!)
  (rng, i) => {
    const nA = ri(rng, 3, 6);
    const nB = ri(rng, 3, 6);
    const inter = ri(rng, 1, Math.min(nA, nB) - 1);
    const union = nA + nB - inter;
    return makeMcq(rng, {
      id: `XM-M1-SET-${i}`, s: "Mathematics", unitId: "M1", ch: "Sets, Relations and Functions",
      q: `If n(A) = ${nA}, n(B) = ${nB}, and n(A ∩ B) = ${inter}, then the number of subsets of (A ∪ B) is:`,
      ansStr: `${2 ** union}`, distStrs: [`${2 ** (nA + nB)}`, `${2 ** inter}`, `${union * 2}`],
      sol: `n(A ∪ B) = ${nA} + ${nB} − ${inter} = ${union}. Total subsets = 2^${union} = ${2 ** union}.`,
      difficulty: "Easy",
    });
  },
  // M2: Complex Numbers & Quadratic Equations (#9 & #11 PYQ chapters!)
  (rng, i) => {
    const r1 = ri(rng, 1, 7);
    const r2 = ri(rng, 2, 8);
    const sum = r1 + r2;
    const prod = r1 * r2;
    const sqSum = r1 * r1 + r2 * r2;
    return makeMcq(rng, {
      id: `XM-M2-QUAD-${i}`, s: "Mathematics", unitId: "M2", ch: "Complex Numbers and Quadratic Equations",
      q: `If α and β are the roots of x² − ${sum}x + ${prod} = 0, then the value of α² + β² is:`,
      ansStr: `${sqSum}`, distStrs: [`${sum * sum}`, `${sqSum + 2 * prod}`, `${Math.abs(sqSum - prod)}`],
      sol: `α + β = ${sum}, αβ = ${prod}. Thus α² + β² = (α + β)² − 2αβ = ${sum * sum} − ${2 * prod} = ${sqSum}.`,
    });
  },
  (rng, i) => {
    const [re, im] = pick(rng, [[3, 4], [5, 12], [8, 15], [6, 8], [7, 24], [9, 12]]);
    const mod = Math.round(Math.sqrt(re * re + im * im));
    const rad = ri(rng, 1, mod - 1);
    return makeMcq(rng, {
      id: `XM-M2-CPLX-${i}`, s: "Mathematics", unitId: "M2", ch: "Complex Numbers and Quadratic Equations",
      q: `If a complex number z satisfies |z − (${re} + ${im}i)| ≤ ${rad}, the minimum possible value of |z| is:`,
      ansStr: `${mod - rad}`, distStrs: [`${mod + rad}`, `${mod}`, `${rad}`],
      sol: `By reverse triangle inequality, |z| ≥ ||${re}+${im}i| − ${rad}| = |${mod} − ${rad}| = ${mod - rad}.`,
      difficulty: "Moderate-Tough",
    });
  },
  // M5: Binomial Theorem (#10 PYQ chapter!)
  (rng, i) => {
    const n = ri(rng, 4, 8);
    const a = ri(rng, 2, 4);
    const sumCoeff = (1 + a) ** n;
    return makeMcq(rng, {
      id: `XM-M5-COEFF-${i}`, s: "Mathematics", unitId: "M5", ch: "Binomial Theorem and Its Simple Applications",
      q: `The sum of all coefficients in the binomial expansion of (1 + ${a}x)^${n} is:`,
      ansStr: `${sumCoeff}`, distStrs: [`${2 ** n}`, `${a ** n}`, `${n * (1 + a)}`],
      sol: `Put x = 1 in (1 + ${a}x)^${n} ⇒ sum of coefficients = (1 + ${a})^${n} = ${sumCoeff}.`,
      difficulty: "Easy",
    });
  },
  // M9: Differential Equations (#12 PYQ chapter!)
  (rng, i) => {
    const k = ri(rng, 2, 8);
    return makeMcq(rng, {
      id: `XM-M9-IF-${i}`, s: "Mathematics", unitId: "M9", ch: "Differential Equations",
      q: `The integrating factor (I.F.) of x(dy/dx) + ${k}y = x^${k + 1} (for x > 0) is:`,
      ansStr: `x^${k}`, distStrs: [`e^(${k}x)`, `${k}/x`, `x^${k - 1}`],
      sol: `Standard linear form: dy/dx + (${k}/x)y = x^${k}. I.F. = e^(∫(${k}/x)dx) = e^(${k} ln x) = x^${k}.`,
    });
  },
  // M10: Co-ordinate Geometry (Ellipse, Parabola, Circle, Straight Line, Hyperbola)
  (rng, i) => {
    const [b, c, a] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]);
    return makeMcq(rng, {
      id: `XM-M10-ELL-${i}`, s: "Mathematics", unitId: "M10", ch: "Co-ordinate Geometry",
      q: `The eccentricity e of the ellipse x²/${a * a} + y²/${b * b} = 1 is:`,
      ansStr: makeFrac(c, a), distStrs: [makeFrac(b, a), makeFrac(a, c), makeFrac(b, c)],
      sol: `e = √(1 − b²/a²) = √(1 − ${b * b}/${a * a}) = √(${c * c}/${a * a}) = ${makeFrac(c, a)}.`,
    });
  },
  (rng, i) => {
    const a = ri(rng, 2, 12);
    return makeMcq(rng, {
      id: `XM-M10-PAR-${i}`, s: "Mathematics", unitId: "M10", ch: "Co-ordinate Geometry",
      q: `For the parabola y² = ${4 * a}x, the length of the latus rectum and focus coordinates are:`,
      ansStr: `${4 * a} and (${a}, 0)`, distStrs: [`${2 * a} and (${a}, 0)`, `${4 * a} and (0, ${a})`, `${a} and (${4 * a}, 0)`],
      sol: `Comparing with y² = 4ax gives a = ${a}. Focus is (${a}, 0) and latus rectum length is 4a = ${4 * a}.`,
      difficulty: "Easy",
    });
  },
  // M7: Limits, Continuity & Differentiability
  (rng, i) => {
    const n = ri(rng, 2, 11);
    const p = ri(rng, 1, 9);
    const ans = makeFrac(n, p);
    return makeMcq(rng, {
      id: `XM-M7-LIM-${i}`, s: "Mathematics", unitId: "M7", ch: "Limit, Continuity and Differentiability",
      q: `Evaluate lim (x→0) [sin(${n}x) / sin(${p}x)]:`,
      ansStr: ans, distStrs: [makeFrac(p, n), `${n * p}`, `${n + p}`],
      sol: `Using lim (θ→0) sin(θ)/θ = 1, rewrite ratio as (${n}/${p}) · [sin(${n}x)/(${n}x)] / [sin(${p}x)/(${p}x)] → ${ans}.`,
      difficulty: "Easy",
    });
  },
  // M13: Statistics & Probability
  (rng, i) => {
    const v = pick(rng, [4, 5, 6, 8, 9, 12, 16]);
    const k = ri(rng, 2, 6);
    const c = ri(rng, 3, 15);
    return makeMcq(rng, {
      id: `XM-M13-VAR-${i}`, s: "Mathematics", unitId: "M13", ch: "Statistics and Probability",
      q: `If the variance of observations x₁, x₂, …, xₙ is ${v}, and each observation is replaced by ${k}xᵢ + ${c}, the new variance is:`,
      ansStr: `${k * k * v}`, distStrs: [`${k * v}`, `${k * k * v + c}`, `${v + c}`],
      sol: `Shift (+${c}) leaves variance unchanged; scaling by ${k} multiplies variance by ${k}² = ${k * k} ⇒ ${k * k} × ${v} = ${k * k * v}.`,
    });
  },
  // M14: Trigonometry
  (rng, i) => {
    const [expr, ans, d1, d2, d3, sol] = pick(rng, [
      ["cos⁻¹(cos(7π/6))", "5π/6", "7π/6", "π/6", "−π/6", "Range of cos⁻¹ is [0, π]. cos(7π/6) = cos(2π − 5π/6) = cos(5π/6)."],
      ["sin⁻¹(sin(5π/6))", "π/6", "5π/6", "−π/6", "π/3", "Range of sin⁻¹ is [−π/2, π/2]. sin(5π/6) = sin(π − π/6) = sin(π/6)."],
      ["tan⁻¹(tan(5π/4))", "π/4", "5π/4", "−π/4", "3π/4", "Range of tan⁻¹ is (−π/2, π/2). tan(5π/4) = tan(π + π/4) = tan(π/4)."],
      ["cos⁻¹(cos(5π/3))", "π/3", "5π/3", "2π/3", "−π/3", "cos(5π/3) = cos(2π − π/3) = cos(π/3), with π/3 ∈ [0, π]."],
      ["sin⁻¹(sin(2π/3))", "π/3", "2π/3", "−π/3", "π/6", "sin(2π/3) = sin(π − π/3) = sin(π/3), with π/3 ∈ [−π/2, π/2]."],
      ["sin⁻¹(sin(7π/6))", "−π/6", "7π/6", "π/6", "5π/6", "sin(7π/6) = −sin(π/6) = sin(−π/6), inside [−π/2, π/2]."],
    ]);
    return makeMcq(rng, {
      id: `XM-M14-ITF-${i}`, s: "Mathematics", unitId: "M14", ch: "Trigonometry",
      q: `The principal value of ${expr} is:`,
      ansStr: ans, distStrs: [d1, d2, d3], sol,
    });
  },
];

export const EXPANDED_MATH_NUM_GENS = [
  (rng, i) => {
    const a = ri(rng, 2, 11);
    const b = ri(rng, 2, 9);
    const det = a * b - 1;
    return makeNum({
      id: `XMN-M3-${i}`, s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants",
      q: `If A = [[${a}, 1], [1, ${b}]], then det(A²) equals ____.`,
      a: det * det, sol: `det(A) = (${a})(${b}) − 1 = ${det}. So det(A²) = ${det}² = ${det * det}.`,
    });
  },
  (rng, i) => {
    const k = ri(rng, 2, 9);
    const m = ri(rng, 1, 6);
    const ans = m * k * k + k;
    return makeNum({
      id: `XMN-M8-${i}`, s: "Mathematics", unitId: "M8", ch: "Integral Calculus",
      q: `Evaluate the definite integral ∫₀^${k} (${2 * m}x + 1) dx = ____.`,
      a: ans, sol: `[${m}x² + x]₀^${k} = ${m}(${k * k}) + ${k} = ${ans}.`,
    });
  },
  (rng, i) => {
    const r = ri(rng, 2, 9);
    const c = ri(rng, 2, 9);
    const h = ri(rng, 1, 6);
    const k = ri(rng, 1, 6);
    return makeNum({
      id: `XMN-M10-${i}`, s: "Mathematics", unitId: "M10", ch: "Co-ordinate Geometry",
      q: `A circle with centre (${h}, ${k}) passes through (${h + r}, ${k + c}). The value of (radius)² is ____.`,
      a: r * r + c * c, sol: `R² = ${r}² + ${c}² = ${r * r + c * c}.`,
    });
  },
  (rng, i) => {
    const n = ri(rng, 4, 8);
    const k = ri(rng, 2, 4);
    const r = ri(rng, 1, 3);
    const fact = (m) => (m <= 1 ? 1 : m * fact(m - 1));
    const coeff = Math.round(fact(n) / (fact(r) * fact(n - r))) * k ** r;
    return makeNum({
      id: `XMN-M5-${i}`, s: "Mathematics", unitId: "M5", ch: "Binomial Theorem and Its Simple Applications",
      q: `In the expansion of (1 + ${k}x)^${n}, the coefficient of x^${r} is ____.`,
      a: coeff, sol: `Coeff = ${n}C${r} × ${k}^${r} = ${coeff}.`,
    });
  },
  (rng, i) => {
    const a1 = ri(rng, 1, 5);
    const a2 = ri(rng, 1, 5);
    const b1 = ri(rng, 2, 6);
    const lam = a1 * b1 + a2 * 2;
    return makeNum({
      id: `XMN-M12-${i}`, s: "Mathematics", unitId: "M12", ch: "Vector Algebra",
      q: `If vectors a⃗ = ${a1}î + ${a2}ĵ − k̂ and b⃗ = ${b1}î + 2ĵ + λk̂ are perpendicular, then λ = ____.`,
      a: lam, sol: `a⃗ · b⃗ = 0 ⇒ ${a1 * b1} + ${2 * a2} − λ = 0 ⇒ λ = ${lam}.`,
    });
  },
  (rng, i) => {
    const m = ri(rng, 2, 5);
    const n = ri(rng, 2, 4);
    const total = n ** m;
    return makeNum({
      id: `XMN-M1-${i}`, s: "Mathematics", unitId: "M1", ch: "Sets, Relations and Functions",
      q: `If set A has ${m} elements and set B has ${n} elements, total number of functions from A to B is ____.`,
      a: total, sol: `Each of the ${m} elements in A maps to any of ${n} elements in B ⇒ ${n}^${m} = ${total}.`,
    });
  },
  (rng, i) => {
    const n = ri(rng, 4, 9);
    const s = (n * (n + 1)) / 2;
    return makeNum({
      id: `XMN-M6-${i}`, s: "Mathematics", unitId: "M6", ch: "Sequence and Series",
      q: `The sum of the first ${n} terms of the series 1 + 2 + 3 + … + ${n} multiplied by 2 equals ____.`,
      a: 2 * s, sol: `2 × [n(n+1)/2] = n(n+1) = ${n} × ${n + 1} = ${2 * s}.`,
    });
  },
];

/**
 * ============================================================
 * EXPANDED PHYSICS PARAMETRIC GENERATORS (P1–P20)
 * ============================================================
 */
export const EXPANDED_PHY_MCQ_GENS = [
  // P12: Current Electricity (#1/#2 PYQ chapter!)
  (rng, i) => {
    const l = pick(rng, [20, 25, 40, 50, 60, 75, 80]);
    const rKnown = pick(rng, [20, 30, 40, 60, 90, 120]);
    const x = Math.round(((rKnown * l) / (100 - l)) * 100) / 100;
    return makeMcq(rng, {
      id: `XP-P12-MB-${i}`, s: "Physics", unitId: "P12", ch: "Current Electricity",
      q: `In a balanced Metre Bridge, null point is at ${l} cm from the left end when right gap holds ${rKnown} Ω. Left gap resistance X is:`,
      ansStr: `${x} Ω`, distStrs: [`${Math.round((rKnown * (100 - l)) / l)} Ω`, `${rKnown} Ω`, `${l} Ω`],
      sol: `X / ${rKnown} = ${l} / ${100 - l} ⇒ X = ${x} Ω.`,
    });
  },
  (rng, i) => {
    const v = pick(rng, [6, 10, 12, 18, 24, 30, 36, 48]);
    const r = pick(rng, [2, 3, 4, 6]);
    const p = (v * v) / r;
    return makeMcq(rng, {
      id: `XP-P12-PWR-${i}`, s: "Physics", unitId: "P12", ch: "Current Electricity",
      q: `A resistor of ${r} Ω is connected across an ideal ${v} V DC source. Power dissipated is:`,
      ansStr: `${p} W`, distStrs: [`${v * r} W`, `${p / 2} W`, `${v / r} W`],
      sol: `P = V² / R = ${v}² / ${r} = ${p} W.`,
      difficulty: "Easy",
    });
  },
  // P16: Ray & Wave Optics (#1 combined PYQ unit!)
  (rng, i) => {
    const [nNum, nDen] = pick(rng, [[4, 3], [3, 2], [5, 4], [5, 3], [6, 5]]);
    return makeMcq(rng, {
      id: `XP-P16-YDSE-${i}`, s: "Physics", unitId: "P16", ch: "Optics",
      q: `In YDSE, fringe width in air is β. If the setup is immersed in a liquid of refractive index ${nNum}/${nDen}, the new fringe width is:`,
      ansStr: `(${nDen}/${nNum})β`, distStrs: [`(${nNum}/${nDen})β`, `β`, `(${nDen * nDen}/${nNum * nNum})β`],
      sol: `Inside a medium of refractive index n, wavelength becomes λ' = λ/n, so β' = β/n = (${nDen}/${nNum})β.`,
    });
  },
  (rng, i) => {
    const f = pick(rng, [10, 12, 15, 20, 25]);
    const u = f * 2;
    return makeMcq(rng, {
      id: `XP-P16-LENS-${i}`, s: "Physics", unitId: "P16", ch: "Optics",
      q: `An object is placed at distance ${u} cm in front of a convex lens of focal length ${f} cm. The real image forms at:`,
      ansStr: `${u} cm (same size, inverted)`, distStrs: [`${f} cm`, `${u * 2} cm`, `${f / 2} cm`],
      sol: `At u = −2f, lens formula 1/v − 1/u = 1/f gives v = +2f = ${u} cm, real, inverted, same size.`,
      difficulty: "Easy",
    });
  },
  // P1: Units & Measurements (High Yield!)
  (rng, i) => {
    const [qty, dim] = pick(rng, [
      ["Planck's constant (h)", "[ML²T⁻¹]"],
      ["Surface tension (T)", "[ML⁰T⁻²]"],
      ["Coefficient of viscosity (η)", "[ML⁻¹T⁻¹]"],
      ["Gravitational constant (G)", "[M⁻¹L³T⁻²]"],
      ["Stress / Pressure", "[ML⁻¹T⁻²]"],
      ["Angular momentum (L)", "[ML²T⁻¹]"],
      ["Torque (τ)", "[ML²T⁻²]"],
      ["Moment of inertia (I)", "[ML²T⁰]"],
      ["Impulse (J)", "[MLT⁻¹]"],
      ["Power (P)", "[ML²T⁻³]"],
    ]);
    return makeMcq(rng, {
      id: `XP-P1-DIM-${i}`, s: "Physics", unitId: "P1", ch: "Units and Measurements",
      q: `The dimensional formula of ${qty} is:`,
      ansStr: dim, distStrs: ["[MLT⁻²]", "[ML²T⁻³]", "[M⁻¹L²T⁻²]", "[ML⁻¹T⁻¹]"],
      sol: `By definition of ${qty}, its SI base dimensions simplify directly to ${dim}.`,
      difficulty: "Easy",
    });
  },
  // P5: Rotational Motion (High Yield!)
  (rng, i) => {
    const [body, frac, ratio] = pick(rng, [
      ["Solid sphere", "5/7", "2/5"],
      ["Hollow sphere (thin shell)", "3/5", "2/3"],
      ["Solid cylinder / Disc", "2/3", "1/2"],
      ["Thin ring / Hollow cylinder", "1/2", "1"],
    ]);
    return makeMcq(rng, {
      id: `XP-P5-ROLL-${i}`, s: "Physics", unitId: "P5", ch: "Rotational Motion",
      q: `A ${body} rolls WITHOUT slipping down an incline of angle θ. Its translational acceleration is:`,
      ansStr: `(${frac}) g sin θ`, distStrs: [`g sin θ`, `(1/2) g sin θ`, `(3/4) g sin θ`, `(5/7) g sin θ`],
      sol: `a = g sin θ / (1 + I/mR²). For ${body}, I/mR² = ${ratio} ⇒ a = (${frac}) g sin θ.`,
    });
  },
  // P11: Electrostatics & Capacitance (High Yield!)
  (rng, i) => {
    const c = pick(rng, [2, 4, 6, 8, 10, 12, 16, 20, 24]);
    return makeMcq(rng, {
      id: `XP-P11-CAP-${i}`, s: "Physics", unitId: "P11", ch: "Electrostatics",
      q: `Two identical ${c} μF capacitors connected in series give an equivalent capacitance of:`,
      ansStr: `${c / 2} μF`, distStrs: [`${c * 2} μF`, `${c} μF`, `${c / 4} μF`],
      sol: `In series, C_eq = C/2 = ${c}/2 = ${c / 2} μF.`,
      difficulty: "Easy",
    });
  },
  (rng, i) => {
    const k = ri(rng, 2, 7);
    return makeMcq(rng, {
      id: `XP-P11-DIEL-${i}`, s: "Physics", unitId: "P11", ch: "Electrostatics",
      q: `An isolated charged parallel-plate capacitor has a dielectric slab of constant K = ${k} inserted fully (battery disconnected). Stored energy becomes:`,
      ansStr: `1/${k} of original`, distStrs: [`${k} times original`, `Unchanged`, `1/${k * k} of original`],
      sol: `Charge Q stays constant. U = Q²/(2C). With C → ${k}C, energy drops to U/${k}.`,
    });
  },
  // P8: Thermodynamics (High Yield!)
  (rng, i) => {
    const tLow = pick(rng, [200, 250, 300, 350, 400]);
    const mult = pick(rng, [2, 4]);
    const tHigh = tLow * mult;
    const eff = Math.round((1 - tLow / tHigh) * 100);
    return makeMcq(rng, {
      id: `XP-P8-CARNOT-${i}`, s: "Physics", unitId: "P8", ch: "Thermodynamics",
      q: `A Carnot engine operates between reservoirs at ${tHigh} K and ${tLow} K. Its maximum efficiency is:`,
      ansStr: `${eff}%`, distStrs: [`${100 - eff}%`, `${Math.min(95, eff + 15)}%`, `${Math.round(eff / 2)}%`],
      sol: `η = 1 − T_L / T_H = 1 − ${tLow}/${tHigh} = ${eff}%.`,
    });
  },
  // P19: Semiconductors (High Yield!)
  (rng, i) => {
    const [gate, a, b, out, sol] = pick(rng, [
      ["NAND", 1, 1, 0, "AND(1,1)=1; NOT(1)=0."],
      ["NAND", 1, 0, 1, "AND(1,0)=0; NOT(0)=1."],
      ["NOR", 0, 0, 1, "OR(0,0)=0; NOT(0)=1."],
      ["NOR", 1, 0, 0, "OR(1,0)=1; NOT(1)=0."],
      ["XOR", 1, 1, 0, "XOR gives 1 only when inputs differ."],
      ["XOR", 1, 0, 1, "XOR gives 1 when inputs differ."],
      ["AND", 1, 0, 0, "AND gives 1 only if both inputs are 1."],
      ["OR", 0, 1, 1, "OR gives 1 if at least one input is 1."],
    ]);
    return makeMcq(rng, {
      id: `XP-P19-GATE-${i}`, s: "Physics", unitId: "P19", ch: "Electronic Devices",
      q: `For a 2-input ${gate} gate with inputs A = ${a} and B = ${b}, the Boolean output Y is:`,
      ansStr: `${out}`, distStrs: [`${1 - out}`, "Undefined", "High-Z"], sol,
      difficulty: "Easy",
    });
  },
  // P17: Dual Nature
  (rng, i) => {
    const lam = pick(rng, [248, 310, 400, 413, 496, 620, 1240]);
    const eEv = Number((1240 / lam).toFixed(1));
    return makeMcq(rng, {
      id: `XP-P17-PHOT-${i}`, s: "Physics", unitId: "P17", ch: "Dual Nature of Matter and Radiation",
      q: `Taking hc = 1240 eV·nm, the photon energy for light of wavelength ${lam} nm is closest to:`,
      ansStr: `${eEv} eV`, distStrs: [`${(eEv * 2).toFixed(1)} eV`, `${(eEv / 2).toFixed(1)} eV`, `${(eEv + 1.2).toFixed(1)} eV`],
      sol: `E = hc / λ = 1240 / ${lam} ≈ ${eEv} eV.`,
    });
  },
  // P14: EMI & AC
  (rng, i) => {
    const v0 = pick(rng, [100, 160, 200, 240, 300, 400]);
    const i0 = pick(rng, [4, 6, 8, 10, 12]);
    const pAvg = (v0 * i0) / 4; // cos(60°) = 0.5
    return makeMcq(rng, {
      id: `XP-P14-AC-${i}`, s: "Physics", unitId: "P14", ch: "Electromagnetic Induction and Alternating Currents",
      q: `In an AC circuit with V = ${v0} sin(ωt) V and I = ${i0} sin(ωt + π/3) A, the average power dissipated is:`,
      ansStr: `${pAvg} W`, distStrs: [`${pAvg * 2} W`, `${pAvg * 4} W`, `${pAvg / 2} W`],
      sol: `P_avg = (V₀I₀/2) cos(60°) = (${v0}×${i0}/2)(1/2) = ${pAvg} W.`,
    });
  },
  // P7: Fluids & Solids
  (rng, i) => {
    const k = pick(rng, [2, 3, 4]);
    const nDrops = k ** 3;
    return makeMcq(rng, {
      id: `XP-P7-TERM-${i}`, s: "Physics", unitId: "P7", ch: "Properties of Solids and Liquids",
      q: `${nDrops} identical spherical droplets each having terminal speed v coalesce into one large drop. The new terminal speed is:`,
      ansStr: `${k * k}v`, distStrs: [`${k}v`, `${nDrops}v`, `v/${k * k}`],
      sol: `Volume conservation gives R = (${nDrops})^(1/3) r = ${k}r. Since v_T ∝ r², new v_T = ${k}²v = ${k * k}v.`,
    });
  },
  // P18: Atoms & Nuclei
  (rng, i) => {
    const nHalf = ri(rng, 2, 5);
    const tHalf = pick(rng, [5, 8, 10, 12, 15, 20]);
    return makeMcq(rng, {
      id: `XP-P18-DECAY-${i}`, s: "Physics", unitId: "P18", ch: "Atoms and Nuclei",
      q: `A radioactive sample has half-life ${tHalf} days. After ${nHalf * tHalf} days, the fraction of original nuclei remaining is:`,
      ansStr: `1/${2 ** nHalf}`, distStrs: [`1/${2 ** (nHalf - 1)}`, `1/${2 * nHalf}`, `${1 - 1 / 2 ** nHalf}`],
      sol: `Elapsed time = ${nHalf} half-lives ⇒ remaining fraction = (1/2)^${nHalf} = 1/${2 ** nHalf}.`,
    });
  },
  // P15: EM Waves
  (rng, i) => {
    const [b0, e0] = pick(rng, [[10, 3], [20, 6], [30, 9], [40, 12], [50, 15], [60, 18]]);
    return makeMcq(rng, {
      id: `XP-P15-EMW-${i}`, s: "Physics", unitId: "P15", ch: "Electromagnetic Waves",
      q: `An EM wave in vacuum has electric field amplitude E₀ = ${e0} V/m (taking c = 3 × 10⁸ m/s). Magnetic field amplitude B₀ is:`,
      ansStr: `${b0} nT`, distStrs: [`${b0 * 10} nT`, `${e0} nT`, `${b0 / 2} nT`],
      sol: `B₀ = E₀ / c = ${e0} / (3×10⁸) = ${b0} × 10⁻⁹ T = ${b0} nT.`,
    });
  },
];

export const EXPANDED_PHY_NUM_GENS = [
  (rng, i) => {
    const acc = ri(rng, 2, 8);
    const t = ri(rng, 2, 6);
    const s = 0.5 * acc * t * t;
    return makeNum({
      id: `XPN-P2-${i}`, s: "Physics", unitId: "P2", ch: "Kinematics",
      q: `A body starts from rest with uniform acceleration ${acc} m/s². Distance covered in ${t} s is ____ m.`,
      a: s, sol: `s = ½at² = ½(${acc})(${t}²) = ${s} m.`,
    });
  },
  (rng, i) => {
    const r = pick(rng, [3, 6, 9, 12, 15, 18]);
    const eq = r / 3 + r;
    return makeNum({
      id: `XPN-P12-${i}`, s: "Physics", unitId: "P12", ch: "Current Electricity",
      q: `Three identical ${r} Ω resistors in parallel are wired in series with one ${r} Ω resistor. Total resistance is ____ Ω.`,
      a: eq, sol: `Parallel = ${r}/3 = ${r / 3} Ω; plus ${r} Ω = ${eq} Ω.`,
    });
  },
  (rng, i) => {
    const ea = ri(rng, 1, 3);
    const eb = ri(rng, 1, 3);
    const ec = ri(rng, 1, 4);
    const pct = 2 * ea + eb + 3 * ec;
    return makeNum({
      id: `XPN-P1-${i}`, s: "Physics", unitId: "P1", ch: "Units and Measurements",
      q: `Percentage errors in A, B, C are ${ea}%, ${eb}%, and ${ec}%. Maximum percentage error in Z = A²B/C³ is ____ %.`,
      a: pct, sol: `2(${ea}) + ${eb} + 3(${ec}) = ${pct}%.`,
    });
  },
  (rng, i) => {
    const m = ri(rng, 2, 6);
    const v = ri(rng, 2, 8);
    const ke = 0.5 * m * v * v;
    return makeNum({
      id: `XPN-P4-${i}`, s: "Physics", unitId: "P4", ch: "Work, Energy and Power",
      q: `A ${m} kg particle moves at ${v} m/s. Its kinetic energy is ____ J.`,
      a: ke, sol: `K = ½mv² = ½(${m})(${v}²) = ${ke} J.`,
    });
  },
  (rng, i) => {
    const k = ri(rng, 10, 40) * 10;
    const x = pick(rng, [0.1, 0.2]);
    const u = Math.round(0.5 * k * x * x * 10) / 10;
    return makeNum({
      id: `XPN-P10-${i}`, s: "Physics", unitId: "P10", ch: "Oscillations and Waves",
      q: `An ideal spring (k = ${k} N/m) is stretched by ${Math.round(x * 100)} cm. Elastic potential energy stored is ____ J.`,
      a: u, sol: `U = ½kx² = ½(${k})(${x}²) = ${u} J.`,
    });
  },
];

/**
 * ============================================================
 * EXPANDED CHEMISTRY PARAMETRIC GENERATORS (C1–C20)
 * ============================================================
 */
export const EXPANDED_CHEM_MCQ_GENS = [
  // C14: GOC — #1 PYQ chapter!
  (rng, i) => {
    const [prompt, ans, d1, d2, d3, sol] = pick(rng, [
      ["Which carbocation is MOST stable due to hyperconjugation & +I effect?", "(CH₃)₃C⁺ (3°)", "(CH₃)₂CH⁺ (2°)", "CH₃CH₂⁺ (1°)", "CH₃⁺ (methyl)", "3° carbocation has 9 α-hydrogens giving maximal hyperconjugative stabilization."],
      ["Which species obeys Hückel's (4n + 2) π-electron rule and is AROMATIC?", "Cyclopentadienyl anion (C₅H₅⁻)", "Cyclobutadiene (C₄H₄)", "Cyclooctatetraene (C₈H₈)", "Cyclopentadienyl cation (C₅H₅⁺)", "C₅H₅⁻ is cyclic, planar, conjugated with 6π electrons (n = 1)."],
      ["Which group shows a strong −I and −M (electron-withdrawing) effect on a benzene ring?", "−NO₂", "−OH", "−OCH₃", "−CH₃", "−NO₂ pulls electron density both inductively (−I) and via resonance (−M)."],
      ["What is the hybridisation of the central carbon atom in CH₃–C≡C–H (triple-bonded carbons)?", "sp", "sp²", "sp³", "sp³d", "Triple-bonded carbons form 2 σ and 2 π bonds → linear sp hybridisation."],
      ["Which pair represents FUNCTIONAL ISOMERS?", "Ethanol (C₂H₅OH) & Dimethyl ether (CH₃OCH₃)", "But-1-ene & But-2-ene", "n-Butane & Isobutane", "Methoxypropane & Ethoxyethane", "Alcohol (−OH) and ether (−O−) share molecular formula C₂H₆O with different functional groups."],
      ["Which effect explains why chloroacetic acid is stronger than acetic acid?", "−I effect of Cl stabilizes carboxylate ion", "+I effect of Cl", "Steric hindrance", "Hyperconjugation", "Electronegative Cl withdraws e⁻ density via −I, stabilizing ClCH₂COO⁻."],
    ]);
    return makeMcq(rng, {
      id: `XC-C14-GOC-${i}`, s: "Chemistry", unitId: "C14", ch: "Some Basic Principles of Organic Chemistry",
      q: prompt, ansStr: ans, distStrs: [d1, d2, d3], sol,
    });
  },
  // C12: Coordination Compounds — #2 PYQ chapter!
  (rng, i) => {
    const [formula, ox, cn, unpaired] = pick(rng, [
      ["K₄[Fe(CN)₆]", "+2", "6", "0 (diamagnetic)"],
      ["K₃[Fe(CN)₆]", "+3", "6", "1 (paramagnetic)"],
      ["[Co(NH₃)₆]Cl₃", "+3", "6", "0 (diamagnetic)"],
      ["[Ni(CN)₄]²⁻", "+2", "4", "0 (square planar)"],
      ["[NiCl₄]²⁻", "+2", "4", "2 (tetrahedral)"],
      ["[Cu(NH₃)₄]SO₄", "+2", "4", "1 (paramagnetic)"],
      ["[Cr(H₂O)₆]Cl₃", "+3", "6", "3 (paramagnetic)"],
      ["K₂[PtCl₄]", "+2", "4", "0 (square planar)"],
    ]);
    return makeMcq(rng, {
      id: `XC-C12-OX-${i}`, s: "Chemistry", unitId: "C12", ch: "Coordination Compounds",
      q: `In the coordination compound ${formula}, the oxidation state and coordination number of the central metal are:`,
      ansStr: `${ox} and ${cn}`, distStrs: [`+1 and ${cn}`, `${ox} and ${Number(cn) === 6 ? 4 : 6}`, `+4 and ${cn}`],
      sol: `Balancing ligand & counter-ion charges gives metal oxidation state ${ox}, coordination number ${cn} (${unpaired}).`,
    });
  },
  // C18: Amines — #3 PYQ chapter!
  (rng, i) => {
    const [q, ans, d1, d2, d3, sol] = pick(rng, [
      ["Which test distinguishes 1°, 2°, and 3° amines using benzenesulphonyl chloride (C₆H₅SO₂Cl)?", "Hinsberg's test", "Fehling's test", "Tollens' test", "Lucas test", "1° gives alkali-soluble sulphonamide; 2° gives insoluble sulphonamide; 3° does not react."],
      ["Gabriel phthalimide synthesis yields ONLY which class of pure amines?", "Aliphatic primary (1°) amines", "Aromatic primary amines like aniline", "Secondary (2°) amines", "Tertiary (3°) amines", "Aryl halides resist SN2 attack on phthalimide, so Gabriel synthesis makes pure aliphatic 1° amines."],
      ["Why is aniline a weaker base than ethylamine (CH₃CH₂NH₂)?", "Lone pair on N delocalizes into benzene ring by resonance", "Phenyl is +I group", "Aniline is gaseous", "Ethylamine forms H-bonds only", "Resonance in aniline lowers electron availability on N for protonation."],
      ["Hoffmann bromamide degradation (Br₂ + NaOH) converts an amide RCONH₂ into:", "A 1° amine with ONE fewer carbon atom", "A carboxylic acid", "A 2° amine with same carbons", "A nitrile", "The carbonyl carbon is lost as carbonate, giving R−NH₂."],
      ["Which reagent converts benzenediazonium chloride (C₆H₅N₂⁺Cl⁻) into chlorobenzene (Sandmeyer)?", "CuCl / HCl", "AgNO₃", "Zn / HCl", "NaOH / H₂O", "CuCl/HCl performs Sandmeyer replacement of −N₂⁺ by −Cl."],
    ]);
    return makeMcq(rng, {
      id: `XC-C18-AM-${i}`, s: "Chemistry", unitId: "C18", ch: "Organic Compounds Containing Nitrogen",
      q, ansStr: ans, distStrs: [d1, d2, d3], sol,
    });
  },
  // C6: Equilibrium — #4 PYQ chapter!
  (rng, i) => {
    const [salt, expr] = pick(rng, [
      ["AgCl (AB type)", "s²"],
      ["BaSO₄ (AB type)", "s²"],
      ["Ag₂CrO₄ (A₂B type)", "4s³"],
      ["PbCl₂ (AB₂ type)", "4s³"],
      ["Al(OH)₃ (AB₃ type)", "27s⁴"],
      ["Fe(OH)₃ (AB₃ type)", "27s⁴"],
      ["Ca₃(PO₄)₂ (A₃B₂ type)", "108s⁵"],
    ]);
    return makeMcq(rng, {
      id: `XC-C6-KSP-${i}`, s: "Chemistry", unitId: "C6", ch: "Equilibrium",
      q: `If molar solubility of sparingly soluble salt ${salt} in pure water is s mol/L, its K_sp expression is:`,
      ansStr: expr, distStrs: ["s²", "4s³", "27s⁴", "108s⁵", "s³"].filter((x) => x !== expr),
      sol: `Substitute equilibrium ion concentrations in terms of s into the mass-action product → K_sp = ${expr}.`,
    });
  },
  // C8: Chemical Kinetics — #5 PYQ chapter!
  (rng, i) => {
    const tHalf = ri(rng, 4, 24);
    const steps = ri(rng, 2, 5);
    return makeMcq(rng, {
      id: `XC-C8-KIN-${i}`, s: "Chemistry", unitId: "C8", ch: "Chemical Kinetics",
      q: `A first-order reaction has half-life t₁/₂ = ${tHalf} min. Time needed for concentration to fall to 1/${2 ** steps} of initial value is:`,
      ansStr: `${tHalf * steps} min`, distStrs: [`${tHalf * (steps - 1)} min`, `${tHalf * (steps + 1)} min`, `${tHalf * 2} min`],
      sol: `(1/2)^${steps} = 1/${2 ** steps} ⇒ elapsed time = ${steps} × t₁/₂ = ${tHalf * steps} min.`,
    });
  },
  // C17: Aldehydes, Ketones, Acids — #6 PYQ chapter!
  (rng, i) => {
    const [q, ans, d1, d2, d3, sol] = pick(rng, [
      ["Which compound gives a positive IODOFORM (yellow CHI₃ precipitate) test with I₂/NaOH?", "Propanone (CH₃COCH₃)", "Benzaldehyde (C₆H₅CHO)", "Methanal (HCHO)", "Pentan-3-one", "Requires a CH₃CO− group (or CH₃CH(OH)−). Propanone has CH₃CO−."],
      ["Tollens' reagent (ammoniacal AgNO₃) gives a silver mirror test with:", "Both aliphatic & aromatic aldehydes (NOT ketones)", "Only ketones", "Alkanes only", "Ethers", "Aldehydes reduce Ag⁺ to metallic Ag while oxidizing to carboxylate."],
      ["Aldol condensation requires the aldehyde/ketone to contain at least one:", "α-hydrogen atom", "β-carbon double bond", "Aromatic ring", "Nitro group", "Base abstracts acidic α-H to form the enolate nucleophile."],
      ["Which acid is the STRONGEST due to electron-withdrawing −I effect?", "Trichloroacetic acid (CCl₃COOH)", "Acetic acid (CH₃COOH)", "Chloroacetic acid (CH₂ClCOOH)", "Propanoic acid", "Three Cl atoms maximally pull e⁻ density and stabilize the conjugate base."],
    ]);
    return makeMcq(rng, {
      id: `XC-C17-ALD-${i}`, s: "Chemistry", unitId: "C17", ch: "Organic Compounds Containing Oxygen",
      q, ansStr: ans, distStrs: [d1, d2, d3], sol,
    });
  },
  // C5: Solutions — #8 PYQ chapter!
  (rng, i) => {
    const [solute, iVal] = pick(rng, [
      ["Glucose (non-electrolyte)", 1],
      ["Urea (non-electrolyte)", 1],
      ["NaCl (complete dissociation)", 2],
      ["CaCl₂ (complete dissociation)", 3],
      ["K₂SO₄ (complete dissociation)", 3],
      ["AlCl₃ (complete dissociation)", 4],
      ["K₃[Fe(CN)₆] (complete dissociation)", 4],
    ]);
    return makeMcq(rng, {
      id: `XC-C5-VHF-${i}`, s: "Chemistry", unitId: "C5", ch: "Solutions",
      q: `The ideal van 't Hoff factor (i) for dilute aqueous ${solute} is:`,
      ansStr: `${iVal}`, distStrs: [`${iVal + 1}`, `${Math.max(1, iVal - 1)}`, `${iVal === 1 ? 3 : 1}`],
      sol: `van 't Hoff factor i equals the total number of particles formed per formula unit in solution → i = ${iVal}.`,
      difficulty: "Easy",
    });
  },
  // C1: Mole Concept
  (rng, i) => {
    const [gas, mm] = pick(rng, [["CO₂", 44], ["CH₄", 16], ["O₂", 32], ["N₂", 28], ["NH₃", 17], ["H₂O", 18], ["SO₂", 64]]);
    const k = ri(rng, 2, 7);
    const grams = k * mm;
    return makeMcq(rng, {
      id: `XC-C1-MOL-${i}`, s: "Chemistry", unitId: "C1", ch: "Some Basic Concepts in Chemistry",
      q: `How many moles are present in ${grams} g of pure ${gas} (molar mass = ${mm} g/mol)?`,
      ansStr: `${k} mol`, distStrs: [`${k * 2} mol`, `${(k * 0.5).toFixed(1)} mol`, `${k + 2} mol`],
      sol: `Moles = mass / molar mass = ${grams} / ${mm} = ${k} mol.`,
      difficulty: "Easy",
    });
  },
  // C2: Structure of Atom (#7 PYQ chapter!)
  (rng, i) => {
    const n = ri(rng, 2, 6);
    const l = ri(rng, 0, Math.min(3, n - 1));
    const labels = ["s", "p", "d", "f"];
    const totalNodes = n - 1;
    const radNodes = n - l - 1;
    return makeMcq(rng, {
      id: `XC-C2-NODE-${i}`, s: "Chemistry", unitId: "C2", ch: "Atomic Structure",
      q: `For a ${n}${labels[l]} atomic orbital, the number of radial nodes and angular nodes respectively are:`,
      ansStr: `${radNodes} and ${l}`, distStrs: [`${l} and ${radNodes}`, `${totalNodes} and ${l}`, `${radNodes + 1} and ${l}`],
      sol: `Radial nodes = n − l − 1 = ${radNodes}; Angular nodes = l = ${l}.`,
    });
  },
  // C3: Chemical Bonding
  (rng, i) => {
    const [sp, bo] = pick(rng, [["N₂", "3.0"], ["O₂", "2.0"], ["O₂⁺", "2.5"], ["O₂⁻", "1.5"], ["O₂²⁻", "1.0"], ["C₂", "2.0"], ["F₂", "1.0"], ["CO", "3.0"], ["NO", "2.5"]]);
    return makeMcq(rng, {
      id: `XC-C3-BO-${i}`, s: "Chemistry", unitId: "C3", ch: "Chemical Bonding and Molecular Structure",
      q: `According to Molecular Orbital Theory (MOT), the bond order of ${sp} is:`,
      ansStr: bo, distStrs: ["1.0", "1.5", "2.0", "2.5", "3.0"].filter((x) => x !== bo),
      sol: `Bond order = ½(N_b − N_a). For ${sp}, this yields ${bo}.`,
    });
  },
  // C11: d & f Block
  (rng, i) => {
    const [ion, nUnp, mu] = pick(rng, [
      ["Sc³⁺", 0, "0.00"],
      ["Ti³⁺", 1, "1.73"],
      ["V³⁺", 2, "2.83"],
      ["Cr³⁺", 3, "3.87"],
      ["Mn²⁺", 5, "5.92"],
      ["Fe²⁺", 4, "4.90"],
      ["Co²⁺", 3, "3.87"],
      ["Ni²⁺", 2, "2.83"],
      ["Cu²⁺", 1, "1.73"],
    ]);
    return makeMcq(rng, {
      id: `XC-C11-MU-${i}`, s: "Chemistry", unitId: "C11", ch: "d- and f-Block Elements",
      q: `The spin-only magnetic moment μ = √(n(n+2)) BM of the ${ion} ion is:`,
      ansStr: `${mu} BM`, distStrs: ["1.73 BM", "2.83 BM", "3.87 BM", "4.90 BM", "5.92 BM"].filter((x) => !x.startsWith(mu)),
      sol: `${ion} has n = ${nUnp} unpaired 3d electron(s) ⇒ μ = √(${nUnp}×${nUnp + 2}) = ${mu} BM.`,
    });
  },
];

export const EXPANDED_CHEM_NUM_GENS = [
  (rng, i) => {
    const exp = ri(rng, 1, 6);
    return makeNum({
      id: `XCN-C6-${i}`, s: "Chemistry", unitId: "C6", ch: "Equilibrium",
      q: `The pH of a 10⁻${exp} M aqueous HCl solution at 298 K is ____.`,
      a: exp, sol: `[H⁺] = 10⁻${exp} M ⇒ pH = ${exp}.`,
    });
  },
  (rng, i) => {
    const n = ri(rng, 2, 6);
    const l = ri(rng, 0, Math.min(3, n - 1));
    return makeNum({
      id: `XCN-C2-${i}`, s: "Chemistry", unitId: "C2", ch: "Atomic Structure",
      q: `How many radial (spherical) nodes exist in an orbital with n = ${n} and l = ${l}? ____`,
      a: n - l - 1, sol: `Radial nodes = n − l − 1 = ${n} − ${l} − 1 = ${n - l - 1}.`,
    });
  },
  (rng, i) => {
    const [ion, unp] = pick(rng, [["Mn²⁺ (3d⁵)", 5], ["Fe²⁺ (3d⁶)", 4], ["Co²⁺ (3d⁷)", 3], ["Ni²⁺ (3d⁸)", 2], ["Cu²⁺ (3d⁹)", 1], ["Cr³⁺ (3d³)", 3]]);
    return makeNum({
      id: `XCN-C11-${i}`, s: "Chemistry", unitId: "C11", ch: "d- and f-Block Elements",
      q: `Number of unpaired electrons in the ground state of ${ion} ion is ____.`,
      a: unp, sol: `Applying Hund's rule to ${ion} gives ${unp} unpaired electron(s).`,
    });
  },
  (rng, i) => {
    const mol = ri(rng, 1, 4);
    const vol = pick(rng, [250, 500, 1000]);
    const molarity = (mol * 1000) / vol;
    return makeNum({
      id: `XCN-C5-${i}`, s: "Chemistry", unitId: "C5", ch: "Solutions",
      q: `If ${mol} mol of NaOH is dissolved in ${vol} mL of total solution, its molarity (in M) is ____.`,
      a: molarity, sol: `M = n / V(L) = ${mol} / (${vol / 1000}) = ${molarity} M.`,
    });
  },
  (rng, i) => {
    const p1 = ri(rng, 2, 6);
    const r = ri(rng, 1, 3);
    const dn = p1 - r;
    return makeNum({
      id: `XCN-C4-${i}`, s: "Chemistry", unitId: "C4", ch: "Chemical Thermodynamics",
      q: `For a gas-phase reaction producing ${p1} moles of gas from ${r} moles of gas, Δn_g in ΔH = ΔU + Δn_gRT is ____.`,
      a: dn, sol: `Δn_g = n_products(g) − n_reactants(g) = ${p1} − ${r} = ${dn}.`,
    });
  },
];
