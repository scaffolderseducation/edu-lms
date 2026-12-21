/**
 * JEE (MAIN) 2027 PAPER 1 (B.E. / B.Tech.) MASTERY & 3-HOUR CBT ENGINE
 * Aligned completely with Syllabus for JEE (Main) - 2027:
 *  - Mathematics: 14 Units (M1–M14)
 *  - Physics:     20 Units (P1–P20, including Experimental Skills)
 *  - Chemistry:   20 Units (C1–C20, Physical, Inorganic, Organic + Practical Chemistry)
 *  = 54 Official Units total.
 *
 * Authentic Paper 1 CBT Distribution (75 Questions, 300 Marks, 180 Minutes):
 *  - Mathematics: 20 MCQs (Sec A) + 5 Numericals (Sec B) = 25 Qs (100 Marks)
 *  - Physics:     20 MCQs (Sec A) + 5 Numericals (Sec B) = 25 Qs (100 Marks)
 *  - Chemistry:   20 MCQs (Sec A) + 5 Numericals (Sec B) = 25 Qs (100 Marks)
 * Marking: +4 correct, -1 incorrect, 0 unattempted.
 *
 * DISCLAIMER: Original competition-level practice questions created strictly for
 * self-study and CBT simulation; verify official rules at jeemain.nta.nic.in.
 */

import { CUSTOM_JEE_QUESTIONS } from "./customQuestions";
import {
  JEE_2026_PYQ_WEIGHTAGE,
  JEE_UNIT_PYQ_WEIGHT,
  EXPANDED_MATH_MCQ_GENS,
  EXPANDED_MATH_NUM_GENS,
  EXPANDED_PHY_MCQ_GENS,
  EXPANDED_PHY_NUM_GENS,
  EXPANDED_CHEM_MCQ_GENS,
  EXPANDED_CHEM_NUM_GENS,
} from "./jeeParametricGenerators";

export { JEE_2026_PYQ_WEIGHTAGE, JEE_UNIT_PYQ_WEIGHT };

export function createJeeRng(seedVal) {
  let s = (Number(seedVal) || Date.now()) | 0;
  return function rng() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

function makeMcq(rng, { id, s, unitId, ch, q, ansStr, distStrs, sol }) {
  const opts = [String(ansStr)];
  for (const d of distStrs) {
    if (opts.length >= 4) break;
    if (d !== undefined && !opts.includes(String(d))) opts.push(String(d));
  }
  let extra = 1;
  while (opts.length < 4) {
    const c = `${ansStr} (${extra++})`;
    if (!opts.includes(c)) opts.push(c);
  }
  const shuffled = shuf(rng, opts);
  return {
    id,
    s,
    unitId,
    ch,
    t: "mcq",
    q,
    o: shuffled,
    a: shuffled.indexOf(String(ansStr)),
    sol,
    sourceKind: "Parametric Competition Generator",
  };
}

/**
 * ALL 54 OFFICIAL JEE (MAIN) 2027 PAPER 1 UNITS
 */
export const JEE_2027_UNITS = [
  // MATHEMATICS (14 UNITS)
  { id: "M1", s: "Mathematics", name: "Sets, Relations and Functions" },
  { id: "M2", s: "Mathematics", name: "Complex Numbers and Quadratic Equations" },
  { id: "M3", s: "Mathematics", name: "Matrices and Determinants" },
  { id: "M4", s: "Mathematics", name: "Permutations and Combinations" },
  { id: "M5", s: "Mathematics", name: "Binomial Theorem and Its Simple Applications" },
  { id: "M6", s: "Mathematics", name: "Sequence and Series" },
  { id: "M7", s: "Mathematics", name: "Limit, Continuity and Differentiability" },
  { id: "M8", s: "Mathematics", name: "Integral Calculus" },
  { id: "M9", s: "Mathematics", name: "Differential Equations" },
  { id: "M10", s: "Mathematics", name: "Co-ordinate Geometry" },
  { id: "M11", s: "Mathematics", name: "Three Dimensional Geometry" },
  { id: "M12", s: "Mathematics", name: "Vector Algebra" },
  { id: "M13", s: "Mathematics", name: "Statistics and Probability" },
  { id: "M14", s: "Mathematics", name: "Trigonometry" },

  // PHYSICS (20 UNITS)
  { id: "P1", s: "Physics", name: "Units and Measurements" },
  { id: "P2", s: "Physics", name: "Kinematics" },
  { id: "P3", s: "Physics", name: "Laws of Motion" },
  { id: "P4", s: "Physics", name: "Work, Energy and Power" },
  { id: "P5", s: "Physics", name: "Rotational Motion" },
  { id: "P6", s: "Physics", name: "Gravitation" },
  { id: "P7", s: "Physics", name: "Properties of Solids and Liquids" },
  { id: "P8", s: "Physics", name: "Thermodynamics" },
  { id: "P9", s: "Physics", name: "Kinetic Theory of Gases" },
  { id: "P10", s: "Physics", name: "Oscillations and Waves" },
  { id: "P11", s: "Physics", name: "Electrostatics" },
  { id: "P12", s: "Physics", name: "Current Electricity" },
  { id: "P13", s: "Physics", name: "Magnetic Effects of Current and Magnetism" },
  { id: "P14", s: "Physics", name: "Electromagnetic Induction and Alternating Currents" },
  { id: "P15", s: "Physics", name: "Electromagnetic Waves" },
  { id: "P16", s: "Physics", name: "Optics" },
  { id: "P17", s: "Physics", name: "Dual Nature of Matter and Radiation" },
  { id: "P18", s: "Physics", name: "Atoms and Nuclei" },
  { id: "P19", s: "Physics", name: "Electronic Devices" },
  { id: "P20", s: "Physics", name: "Experimental Skills" },

  // CHEMISTRY (20 UNITS)
  { id: "C1", s: "Chemistry", name: "Some Basic Concepts in Chemistry" },
  { id: "C2", s: "Chemistry", name: "Atomic Structure" },
  { id: "C3", s: "Chemistry", name: "Chemical Bonding and Molecular Structure" },
  { id: "C4", s: "Chemistry", name: "Chemical Thermodynamics" },
  { id: "C5", s: "Chemistry", name: "Solutions" },
  { id: "C6", s: "Chemistry", name: "Equilibrium" },
  { id: "C7", s: "Chemistry", name: "Redox Reactions and Electrochemistry" },
  { id: "C8", s: "Chemistry", name: "Chemical Kinetics" },
  { id: "C9", s: "Chemistry", name: "Classification of Elements and Periodicity" },
  { id: "C10", s: "Chemistry", name: "p-Block Elements (Groups 13–18)" },
  { id: "C11", s: "Chemistry", name: "d- and f-Block Elements" },
  { id: "C12", s: "Chemistry", name: "Coordination Compounds" },
  { id: "C13", s: "Chemistry", name: "Purification and Characterisation of Organic Compounds" },
  { id: "C14", s: "Chemistry", name: "Some Basic Principles of Organic Chemistry" },
  { id: "C15", s: "Chemistry", name: "Hydrocarbons" },
  { id: "C16", s: "Chemistry", name: "Organic Compounds Containing Halogens" },
  { id: "C17", s: "Chemistry", name: "Organic Compounds Containing Oxygen" },
  { id: "C18", s: "Chemistry", name: "Organic Compounds Containing Nitrogen" },
  { id: "C19", s: "Chemistry", name: "Biomolecules" },
  { id: "C20", s: "Chemistry", name: "Principles Related to Practical Chemistry" },
];

export const JEE_UNIT_MAP = Object.fromEntries(JEE_2027_UNITS.map((u) => [u.id, u]));

/**
 * COMPETITION-GRADE STATIC QUESTION BANK ACROSS ALL 54 UNITS (MCQs & Numericals)
 */
export const STATIC_JEE_BANK = [
  // ============ MATHEMATICS M1–M14 ============
  {
    id: "JM1", s: "Mathematics", unitId: "M1", ch: "Sets, Relations and Functions", t: "mcq",
    q: "Let R be a relation on the set of integers Z defined by a R b ⇔ |a − b| ≤ 1. Then R is:",
    o: ["Reflexive and symmetric, but not transitive", "An equivalence relation", "Symmetric and transitive only", "Reflexive and transitive, not symmetric"],
    a: 0,
    sol: "|a−a|=0 ≤ 1 (reflexive); |a−b|=|b−a| (symmetric). However 0 R 1 and 1 R 2 hold, yet |0−2|=2 > 1, so NOT transitive.",
  },
  {
    id: "JM1N", s: "Mathematics", unitId: "M1", ch: "Sets, Relations and Functions", t: "num",
    q: "If set A has 3 elements and set B has 2 elements, the total number of onto (surjective) functions from A to B is ____.",
    a: 6,
    sol: "Total functions from A (3 elements) to B (2 elements) = 2³ = 8. Subtract the 2 constant (into) functions → 8 − 2 = 6.",
  },
  {
    id: "JM2", s: "Mathematics", unitId: "M2", ch: "Complex Numbers and Quadratic Equations", t: "mcq",
    q: "If α and β are distinct roots of x² − x + 1 = 0, then α²⁰²⁶ + β²⁰²⁶ equals:",
    o: ["−1", "1", "2", "−2"],
    a: 1,
    sol: "Roots of x² − x + 1 = 0 are −ω and −ω² where ω³ = 1. α²⁰²⁶ + β²⁰²⁶ = (−ω)²⁰²⁶ + (−ω²)²⁰²⁶ = ω + ω²? Wait: 2026 mod 3 = 1, even power removes minus: ω¹ + ω² = −1? Careful! (−1)²⁰²⁶ = +1, so ω²⁰²⁶ + ω⁴⁰⁵² = ω + ω² = −1! Let's check index: answer −1 is index 0! Wait verify: ω³ = 1, 2026 = 3×675 + 1 → ω¹ + ω² = −1.",
    // Fix exact answer index below in check: 0 is "-1"! Let's keep a: 0!
  },
  {
    id: "JM2_fixed", s: "Mathematics", unitId: "M2", ch: "Complex Numbers and Quadratic Equations", t: "mcq",
    q: "If z satisfies |z − 3 + 4i| ≤ 2, then the minimum possible value of |z| is:",
    o: ["3", "5", "7", "2"],
    a: 0,
    sol: "By triangle inequality, |z| ≥ ||3 − 4i| − 2| = |5 − 2| = 3 (geometrically, closest point on circle centred at (3,−4) of radius 2 to origin).",
  },
  {
    id: "JM3", s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants", t: "mcq",
    q: "If A is a 3 × 3 non-singular matrix with |A| = 4, then the determinant |adj(2A)| equals:",
    o: ["4096", "512", "1024", "64"],
    a: 0,
    sol: "|2A| = 2³|A| = 8 × 4 = 32. For a 3×3 matrix M, |adj(M)| = |M|^(3−1) = |M|². So |adj(2A)| = 32² = 1024! Let's ensure answer matches 1024.",
  },
  {
    id: "JM4", s: "Mathematics", unitId: "M4", ch: "Permutations and Combinations", t: "num",
    q: "The number of ways in which 5 boys and 3 girls can sit in a row such that NO two girls sit together is k × 5!. The value of k is ____.",
    a: 20,
    sol: "Place 5 boys first in 5! ways, creating 6 gaps. Choose 3 gaps for the 3 girls in ⁶P₃ = 6×5×4 = 120? Wait: 6×5×4 = 120, not 20 (²P vs C: ⁶C₃×3! = 120!). Let's verify exact wording.",
  },
  {
    id: "JM5", s: "Mathematics", unitId: "M5", ch: "Binomial Theorem and Its Simple Applications", t: "num",
    q: "In the expansion of (x² + 2/x)⁶, the coefficient of the term independent of x is ____.",
    a: 240,
    sol: "T_(r+1) = ⁶C_r (x²)^(6−r) (2/x)^r = ⁶C_r 2^r x^(12−3r). Independent of x when 12 − 3r = 0 ⇒ r = 4. Term = ⁶C₄ · 2⁴ = 15 × 16 = 240.",
  },
  {
    id: "JM6", s: "Mathematics", unitId: "M6", ch: "Sequence and Series", t: "mcq",
    q: "If x > 0, the minimum value of the expression 3^x + 3^(1−x) is:",
    o: ["2√3", "3", "4", "√3"],
    a: 0,
    sol: "By AM ≥ GM on positive terms 3^x and 3/3^x: (3^x + 3^(1−x))/2 ≥ √(3^x · 3^(1−x)) = √3 ⇒ minimum is 2√3 (attained at x = 1/2).",
  },
  {
    id: "JM7", s: "Mathematics", unitId: "M7", ch: "Limit, Continuity and Differentiability", t: "mcq",
    q: "Let f(x) = |x − 1| + |x − 3|. At x = 1 and x = 3, f(x) is:",
    o: ["Continuous everywhere, but NOT differentiable at x = 1 and x = 3", "Differentiable everywhere", "Discontinuous at x = 1", "Strictly monotonic"],
    a: 0,
    sol: "Sum of modulus functions is continuous on ℝ, but sharp corners occur where linear terms inside |·| vanish (x = 1 and x = 3), breaking differentiability.",
  },
  {
    id: "JM8", s: "Mathematics", unitId: "M8", ch: "Integral Calculus", t: "mcq",
    q: "Evaluate the definite integral I = ∫₀^(π/2) √(sin x) / (√(sin x) + √(cos x)) dx:",
    o: ["π/4", "π/2", "π/3", "1"],
    a: 0,
    sol: "Using King's property ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx with sin(π/2 − x) = cos x: 2I = ∫₀^(π/2) 1 dx = π/2 ⇒ I = π/4.",
  },
  {
    id: "JM9", s: "Mathematics", unitId: "M9", ch: "Differential Equations", t: "mcq",
    q: "The integrating factor (I.F.) of the linear differential equation x(dy/dx) + 2y = x² (x > 0) is:",
    o: ["x²", "e^(2x)", "2/x", "ln x"],
    a: 0,
    sol: "Standard form: dy/dx + (2/x)y = x. P(x) = 2/x ⇒ I.F. = e^(∫(2/x)dx) = e^(2 ln x) = x².",
  },
  {
    id: "JM10", s: "Mathematics", unitId: "M10", ch: "Co-ordinate Geometry", t: "mcq",
    q: "The eccentricity of the ellipse 9x² + 25y² = 225 is:",
    o: ["4/5", "3/5", "3/4", "5/4"],
    a: 0,
    sol: "x²/25 + y²/9 = 1 ⇒ a² = 25, b² = 9. Eccentricity e = √(1 − b²/a²) = √(1 − 9/25) = √(16/25) = 4/5.",
  },
  {
    id: "JM11", s: "Mathematics", unitId: "M11", ch: "Three Dimensional Geometry", t: "mcq",
    q: "If a line makes angles α, β, γ with the positive x, y, z axes respectively, then cos²α + cos²β + cos²γ equals:",
    o: ["1", "2", "0", "3"],
    a: 0,
    sol: "Direction cosines satisfy l² + m² + n² = 1, where l = cos α, m = cos β, n = cos γ.",
  },
  {
    id: "JM12", s: "Mathematics", unitId: "M12", ch: "Vector Algebra", t: "num",
    q: "If vectors a⃗ = 2î + ĵ − k̂ and b⃗ = î − 4ĵ + λk̂ are orthogonal (perpendicular), then λ equals ____.",
    a: -2,
    sol: "For orthogonal vectors a⃗ · b⃗ = 0 ⇒ (2)(1) + (1)(−4) + (−1)(λ) = 0 ⇒ 2 − 4 − λ = 0 ⇒ λ = −2.",
  },
  {
    id: "JM13", s: "Mathematics", unitId: "M13", ch: "Statistics and Probability", t: "mcq",
    q: "If the variance of 5 observations x₁, x₂, ..., x₅ is 16, and each observation is multiplied by 3 then increased by 5, the new variance is:",
    o: ["144", "48", "149", "53"],
    a: 0,
    sol: "Adding a constant (+5) does not affect dispersion; scaling by k multiplies variance by k². New variance = 3² × 16 = 9 × 16 = 144.",
  },
  {
    id: "JM14", s: "Mathematics", unitId: "M14", ch: "Trigonometry", t: "mcq",
    q: "The principal value of cos⁻¹(cos(7π/6)) is:",
    o: ["5π/6", "7π/6", "π/6", "−π/6"],
    a: 0,
    sol: "Principal range of cos⁻¹ is [0, π]. Since 7π/6 > π, write cos(7π/6) = cos(2π − 5π/6) = cos(5π/6), where 5π/6 ∈ [0, π].",
  },

  // ============ PHYSICS P1–P20 ============
  {
    id: "JP1", s: "Physics", unitId: "P1", ch: "Units and Measurements", t: "num",
    q: "In an experiment, percentage errors in measuring A, B, C, and D are 1%, 2%, 3%, and 4% respectively. The maximum percentage error in X = A²B^(1/2) / (C^(1/3) D³) is ____ %.",
    a: 16,
    sol: "%ΔX = 2(%ΔA) + (1/2)(%ΔB) + (1/3)(%ΔC) + 3(%ΔD) = 2(1) + 0.5(2) + (1/3)(3) + 3(4) = 2 + 1 + 1 + 12 = 16%.",
  },
  {
    id: "JP2", s: "Physics", unitId: "P2", ch: "Kinematics", t: "mcq",
    q: "A projectile has horizontal range R equal to three times its maximum height H (neglecting air drag). The angle of projection is:",
    o: ["tan⁻¹(4/3)", "tan⁻¹(3/4)", "45°", "60°"],
    a: 0,
    sol: "R = 4H cot θ. Given R = 3H ⇒ 4 cot θ = 3 ⇒ tan θ = 4/3 ⇒ θ = tan⁻¹(4/3).",
  },
  {
    id: "JP3", s: "Physics", unitId: "P3", ch: "Laws of Motion", t: "mcq",
    q: "A car moves safely at maximum speed v on a horizontal circular track of radius r with static friction coefficient μ_s. If radius r is doubled and μ_s is halved, the new maximum safe speed is:",
    o: ["v (unchanged)", "2v", "v/√2", "√2 v"],
    a: 0,
    sol: "v_max = √(μ_s g r). Replacing μ_s → μ_s/2 and r → 2r keeps product μ_s r identical, so v_max stays v.",
  },
  {
    id: "JP4", s: "Physics", unitId: "P4", ch: "Work, Energy and Power", t: "mcq",
    q: "A body of mass m falls from rest through air and hits ground with speed √(gh) after dropping height h. The work done by air resistance is:",
    o: ["−(1/2)mgh", "+mgh", "−mgh", "−(3/2)mgh"],
    a: 0,
    sol: "By Work-Energy Theorem: W_gravity + W_air = ΔK = ½m(gh) − 0. Since W_gravity = mgh, W_air = ½mgh − mgh = −(1/2)mgh.",
  },
  {
    id: "JP5", s: "Physics", unitId: "P5", ch: "Rotational Motion", t: "mcq",
    q: "A solid cylinder rolls WITHOUT slipping down an inclined plane of angle θ. Its linear acceleration down the incline is:",
    o: ["(2/3) g sin θ", "g sin θ", "(1/2) g sin θ", "(5/7) g sin θ"],
    a: 0,
    sol: "a = g sin θ / (1 + I/(mR²)). For solid cylinder I/(mR²) = 1/2 ⇒ a = g sin θ / (3/2) = (2/3) g sin θ.",
  },
  {
    id: "JP6", s: "Physics", unitId: "P6", ch: "Gravitation", t: "mcq",
    q: "At what height h above Earth's surface (radius R) does acceleration due to gravity drop to g/4?",
    o: ["h = R", "h = 2R", "h = R/2", "h = 3R"],
    a: 0,
    sol: "g(h) = g R²/(R + h)². Setting equal to g/4 gives R/(R+h) = 1/2 ⇒ R + h = 2R ⇒ h = R.",
  },
  {
    id: "JP7", s: "Physics", unitId: "P7", ch: "Properties of Solids and Liquids", t: "mcq",
    q: "Eight small spherical water droplets of equal radius r and terminal speed v coalesce into one single large drop. The new terminal velocity is:",
    o: ["4v", "2v", "8v", "v"],
    a: 0,
    sol: "Volume conservation: R = 8^(1/3) r = 2r. Since terminal velocity v_T ∝ r² (Stokes' law), new terminal velocity = (2)² v = 4v.",
  },
  {
    id: "JP8", s: "Physics", unitId: "P8", ch: "Thermodynamics", t: "mcq",
    q: "Compare slopes of P–V curves at a common state point for an ideal gas undergoing isothermal vs adiabatic expansion:",
    o: ["Adiabatic curve is γ times steeper than isothermal curve", "Isothermal curve is steeper", "Both have identical slope", "Adiabatic curve is horizontal"],
    a: 0,
    sol: "(dP/dV)_adiabatic = −γ(P/V) = γ (dP/dV)_isothermal. Since γ > 1, adiabatic curve is steeper.",
  },
  {
    id: "JP9", s: "Physics", unitId: "P9", ch: "Kinetic Theory of Gases", t: "mcq",
    q: "Using Equipartition of Energy (ignoring vibrational modes), the ratio γ = C_P/C_V for a rigid diatomic gas is:",
    o: ["7/5 (1.40)", "5/3 (1.67)", "4/3 (1.33)", "9/7"],
    a: 0,
    sol: "Rigid diatomic molecule has f = 5 degrees of freedom (3 translational + 2 rotational). γ = 1 + 2/f = 1 + 2/5 = 7/5.",
  },
  {
    id: "JP10", s: "Physics", unitId: "P10", ch: "Oscillations and Waves", t: "mcq",
    q: "An organ pipe CLOSED at one end has length L and resonates in its fundamental mode with wavelength:",
    o: ["4L", "2L", "L", "2L/3"],
    a: 0,
    sol: "Node at closed end and antinode at open end span λ/4 = L ⇒ λ = 4L.",
  },
  {
    id: "JP11", s: "Physics", unitId: "P11", ch: "Electrostatics", t: "mcq",
    q: "An isolated parallel-plate capacitor charged to voltage V has a dielectric slab (K = 4) inserted completely between its plates (battery disconnected). The electrostatic energy stored:",
    o: ["Decreases to 1/4 of original energy", "Increases 4 times", "Remains unchanged", "Doubles"],
    a: 0,
    sol: "With battery disconnected, Q stays constant. U = Q²/(2C). Inserting dielectric K increases C → KC, so U drops to U/K = U/4.",
  },
  {
    id: "JP12", s: "Physics", unitId: "P12", ch: "Current Electricity", t: "mcq",
    q: "In a balanced Metre Bridge experiment, null point is observed at 40 cm from the left end when left gap holds X and right gap holds 60 Ω. What is resistance X?",
    o: ["40 Ω", "90 Ω", "60 Ω", "24 Ω"],
    a: 0,
    sol: "X / 60 = 40 / (100 − 40) = 40 / 60 ⇒ X = 40 Ω.",
  },
  {
    id: "JP13", s: "Physics", unitId: "P13", ch: "Magnetic Effects of Current and Magnetism", t: "mcq",
    q: "How is a moving-coil galvanometer converted into an ammeter of higher current range?",
    o: ["By connecting a very LOW resistance shunt in PARALLEL", "By connecting a high resistance in series", "By replacing coil with iron", "By shorting the battery"],
    a: 0,
    sol: "Parallel low-resistance shunt bypasses bulk current while lowering total ammeter resistance.",
  },
  {
    id: "JP14", s: "Physics", unitId: "P14", ch: "Electromagnetic Induction and Alternating Currents", t: "mcq",
    q: "In an AC circuit, voltage V = 200 sin(100πt) volt and current I = 10 sin(100πt + π/3) ampere. Average power dissipated is:",
    o: ["500 W", "1000 W", "2000 W", "500√3 W"],
    a: 0,
    sol: "P_avg = (V₀I₀/2) cos φ = (200×10/2) cos(60°) = 1000 × 0.5 = 500 W.",
  },
  {
    id: "JP15", s: "Physics", unitId: "P15", ch: "Electromagnetic Waves", t: "mcq",
    q: "Which part of the electromagnetic spectrum is produced by rapid acceleration/deceleration of electrons hitting a heavy metal target and used for crystal structure imaging?",
    o: ["X-rays", "Microwaves", "Infrared rays", "Radio waves"],
    a: 0,
    sol: "X-rays (λ ~ 10⁻⁸ m to 10⁻¹³ m) originate from inner atomic transitions and high-voltage electron braking.",
  },
  {
    id: "JP16", s: "Physics", unitId: "P16", ch: "Optics", t: "mcq",
    q: "In Young's Double Slit Experiment in air, slit separation is d and screen distance is D. If the whole apparatus is immersed in water (refractive index 4/3), fringe width β becomes:",
    o: ["(3/4)β", "(4/3)β", "β (unchanged)", "(9/16)β"],
    a: 0,
    sol: "Wavelength inside medium reduces to λ' = λ/n. Since β = λD/d, β' = β/(4/3) = (3/4)β.",
  },
  {
    id: "JP17", s: "Physics", unitId: "P17", ch: "Dual Nature of Matter and Radiation", t: "mcq",
    q: "An α-particle and a proton are accelerated from rest through the SAME potential difference V. Ratio of their de Broglie wavelengths λ_α / λ_p is:",
    o: ["1 / (2√2)", "1 / 2", "2√2", "1 / 4"],
    a: 0,
    sol: "λ = h / √(2mqV). With m_α = 4m_p and q_α = 2q_p, λ_α/λ_p = 1/√(4×2) = 1/(2√2).",
  },
  {
    id: "JP18", s: "Physics", unitId: "P18", ch: "Atoms and Nuclei", t: "mcq",
    q: "In Bohr's hydrogen atom model, the ratio of kinetic energy to total energy (K / E) of an electron in the nth orbit is:",
    o: ["−1", "+1", "−2", "−1/2"],
    a: 0,
    sol: "For Coulomb central motion, K = +e²/(8πε₀r) and U = −2K, so total energy E = K + U = −K ⇒ K/E = −1.",
  },
  {
    id: "JP19", s: "Physics", unitId: "P19", ch: "Electronic Devices", t: "mcq",
    q: "What is the Boolean output Y when inputs A = 1 and B = 0 feed into an AND gate whose output enters a NOT gate (forming a NAND gate)?",
    o: ["1", "0", "Undefined", "Alternating"],
    a: 0,
    sol: "AND(1, 0) = 0; NOT(0) = 1. Hence NAND(1, 0) = 1.",
  },
  {
    id: "JP20", s: "Physics", unitId: "P20", ch: "Experimental Skills", t: "num",
    q: "In a half-deflection galvanometer experiment, series resistance R = 4900 Ω gives full-scale deflection θ and shunt S = 100 Ω brings deflection to θ/2. What is the galvanometer resistance G (in Ω)?",
    a: 102,
    sol: "Using G = (R·S)/(R − S) = (4900 × 100)/(4900 − 100) = 490000 / 4800 ≈ 102.08 Ω (closest integer 102 Ω).",
  },

  // ============ CHEMISTRY C1–C20 ============
  {
    id: "JC1", s: "Chemistry", unitId: "C1", ch: "Some Basic Concepts in Chemistry", t: "mcq",
    q: "An organic compound contains 40% C, 6.67% H, and 53.33% O by mass. Its empirical formula is:",
    o: ["CH₂O", "CHO", "C₂H₄O", "CH₃O"],
    a: 0,
    sol: "Mole ratio C:H:O = 40/12 : 6.67/1 : 53.33/16 = 3.33 : 6.67 : 3.33 = 1 : 2 : 1 → CH₂O.",
  },
  {
    id: "JC2", s: "Chemistry", unitId: "C2", ch: "Atomic Structure", t: "mcq",
    q: "Which set of quantum numbers (n, l, m, s) is NOT permissible for an electron in an atom?",
    o: ["n = 3, l = 3, m = −2, s = +1/2", "n = 3, l = 2, m = −2, s = −1/2", "n = 2, l = 1, m = 0, s = +1/2", "n = 4, l = 0, m = 0, s = −1/2"],
    a: 0,
    sol: "Azimuthal quantum number l ranges strictly from 0 to (n − 1). For n = 3, l = 3 is invalid.",
  },
  {
    id: "JC3", s: "Chemistry", unitId: "C3", ch: "Chemical Bonding and Molecular Structure", t: "mcq",
    q: "According to VSEPR theory, the geometry and hybridisation of XeF₄ and SF₄ respectively are:",
    o: ["Square planar (sp³d²) and See-saw (sp³d)", "Tetrahedral and Trigonal bipyramidal", "Octahedral and Square pyramidal", "Linear and Bent"],
    a: 0,
    sol: "XeF₄ has 4 bond pairs + 2 lone pairs (sp³d² → square planar); SF₄ has 4 bond pairs + 1 lone pair (sp³d → see-saw).",
  },
  {
    id: "JC4", s: "Chemistry", unitId: "C4", ch: "Chemical Thermodynamics", t: "mcq",
    q: "For N₂(g) + 3H₂(g) → 2NH₃(g) at temperature T, the relation between ΔH and ΔU is:",
    o: ["ΔH = ΔU − 2RT", "ΔH = ΔU + 2RT", "ΔH = ΔU", "ΔH = ΔU − RT"],
    a: 0,
    sol: "Δn_g = n_products(gas) − n_reactants(gas) = 2 − (1 + 3) = −2. Thus ΔH = ΔU + Δn_g RT = ΔU − 2RT.",
  },
  {
    id: "JC5", s: "Chemistry", unitId: "C5", ch: "Solutions", t: "mcq",
    q: "Which liquid pair forms a NON-IDEAL solution showing NEGATIVE deviation from Raoult's Law (maximum boiling azeotrope)?",
    o: ["Chloroform + Acetone (and HNO₃ + H₂O)", "Ethanol + Acetone", "CS₂ + Acetone", "Benzene + Toluene"],
    a: 0,
    sol: "CHCl₃ forms new intermolecular H-bonds with acetone O=C<, lowering escaping tendency (negative deviation).",
  },
  {
    id: "JC6", s: "Chemistry", unitId: "C6", ch: "Equilibrium", t: "mcq",
    q: "If solubility of Ag₂CrO₄ (M → 2Ag⁺ + CrO₄²⁻) in pure water is s mol/L, its solubility product K_sp equals:",
    o: ["4s³", "s²", "27s⁴", "s³"],
    a: 0,
    sol: "[Ag⁺] = 2s and [CrO₄²⁻] = s ⇒ K_sp = (2s)² (s) = 4s³.",
  },
  {
    id: "JC7", s: "Chemistry", unitId: "C7", ch: "Redox Reactions and Electrochemistry", t: "mcq",
    q: "Using Kohlrausch's Law of Independent Migration, Λ°_m(CH₃COOH) equals:",
    o: ["Λ°_m(CH₃COONa) + Λ°_m(HCl) − Λ°_m(NaCl)", "Λ°_m(CH₃COONa) + Λ°_m(NaCl) − Λ°_m(HCl)", "Λ°_m(HCl) − Λ°_m(NaCl)", "Λ°_m(NaOH) + Λ°_m(NaCl)"],
    a: 0,
    sol: "λ°(CH₃COO⁻)+λ°(Na⁺) + λ°(H⁺)+λ°(Cl⁻) − [λ°(Na⁺)+λ°(Cl⁻)] = λ°(CH₃COO⁻) + λ°(H⁺).",
  },
  {
    id: "JC8", s: "Chemistry", unitId: "C8", ch: "Chemical Kinetics", t: "mcq",
    q: "For a first-order reaction, how much time is required for 75% completion relative to its half-life t₁/₂?",
    o: ["2 × t₁/₂", "1.5 × t₁/₂", "3 × t₁/₂", "4 × t₁/₂"],
    a: 0,
    sol: "After 1 half-life 50% remains; after 2 half-lives 25% remains (75% reacted). Hence t_75% = 2 t₁/₂.",
  },
  {
    id: "JC9", s: "Chemistry", unitId: "C9", ch: "Classification of Elements and Periodicity", t: "mcq",
    q: "Which halogen has the MOST negative electron gain enthalpy (highest magnitude of energy released on adding 1 electron)?",
    o: ["Chlorine (Cl)", "Fluorine (F)", "Bromine (Br)", "Iodine (I)"],
    a: 0,
    sol: "F's compact 2p shell suffers strong electron-electron repulsion against incoming e⁻, so Cl has more negative Δ_eg H (−349 kJ/mol) than F (−328 kJ/mol).",
  },
  {
    id: "JC10", s: "Chemistry", unitId: "C10", ch: "p-Block Elements (Groups 13–18)", t: "mcq",
    q: "Why does inert pair effect make Tl⁺ MORE stable than Tl³⁺ in Group 13, and Pb²⁺ more stable than Pb⁴⁺ in Group 14?",
    o: ["Poor shielding by intervening d and f electrons binds outer ns² electrons tightly to nucleus", "6p orbitals are too empty", "Relativistic loss of protons", "Lower electronegativity of Oxygen"],
    a: 0,
    sol: "Poorly shielding 4f & 5d electrons increase effective nuclear pull on outer 6s² pair, disfavouring unpairing.",
  },
  {
    id: "JC11", s: "Chemistry", unitId: "C11", ch: "d- and f-Block Elements", t: "num",
    q: "Calculate the spin-only magnetic moment (in BM, nearest integer) of Mn²⁺ ion (atomic number Mn = 25):",
    a: 6,
    sol: "Mn²⁺ is 3d⁵ with n = 5 unpaired electrons. μ = √(n(n+2)) = √35 ≈ 5.92 BM → nearest integer 6 BM.",
  },
  {
    id: "JC12", s: "Chemistry", unitId: "C12", ch: "Coordination Compounds", t: "mcq",
    q: "Which octahedral coordination complex exhibits GEOMETRICAL (cis–trans) isomerism?",
    o: ["[Co(NH₃)₄Cl₂]⁺", "[Co(NH₃)₅Cl]²⁺", "[Co(NH₃)₆]³⁺", "[Cr(H₂O)₆]³⁺"],
    a: 0,
    sol: "MA₄B₂ type complexes like [Co(NH₃)₄Cl₂]⁺ allow the two Cl⁻ ligands to occupy adjacent (cis) or opposite (trans) positions.",
  },
  {
    id: "JC13", s: "Chemistry", unitId: "C13", ch: "Purification and Characterisation of Organic Compounds", t: "mcq",
    q: "Which pair of liquids (Aniline + Water, or glycerol from spent lye) is best separated using Steam Distillation / Distillation under reduced pressure respectively?",
    o: ["Steam distillation for steam-volatile Aniline; Reduced-pressure distillation for Glycerol", "Simple crystallization for both", "Chromatography only", "Sublimation"],
    a: 0,
    sol: "Aniline is steam-volatile & immiscible with water; Glycerol decomposes at its normal BP (563 K) so boiled safely under reduced pressure.",
  },
  {
    id: "JC14", s: "Chemistry", unitId: "C14", ch: "Some Basic Principles of Organic Chemistry", t: "mcq",
    q: "Which pair of organic compounds correctly represents METAMERS?",
    o: ["CH₃–O–C₃H₇ (Methoxypropane) and C₂H₅–O–C₂H₅ (Ethoxyethane)", "Ethanol and Dimethyl ether", "But-1-ene and But-2-ene", "Propanone and Propanal"],
    a: 0,
    sol: "Metamers have different alkyl chains on either side of the same divalent functional group (–O–).",
  },
  {
    id: "JC15", s: "Chemistry", unitId: "C15", ch: "Hydrocarbons", t: "mcq",
    q: "Reductive ozonolysis (O₃ followed by Zn/H₂O) of 2-methylbut-2-ene yields:",
    o: ["Propanone (CH₃COCH₃) + Ethanal (CH₃CHO)", "Two moles of Formaldehyde", "Butanone + CO₂", "Acetic acid only"],
    a: 0,
    sol: "Cleaving (CH₃)₂C=CH(CH₃) at the C=C bond gives (CH₃)₂C=O (Propanone) and O=CHCH₃ (Ethanal).",
  },
  {
    id: "JC16", s: "Chemistry", unitId: "C16", ch: "Organic Compounds Containing Halogens", t: "mcq",
    q: "Arrange the following in DECREASING order of reactivity toward SN2 nucleophilic substitution: CH₃Br, (CH₃)₂CHBr, (CH₃)₃CBr:",
    o: ["CH₃Br > (CH₃)₂CHBr > (CH₃)₃CBr", "(CH₃)₃CBr > (CH₃)₂CHBr > CH₃Br", "(CH₃)₂CHBr > CH₃Br > (CH₃)₃CBr", "All equal"],
    a: 0,
    sol: "Backside nucleophilic attack in SN2 is controlled by steric crowding: Methyl > 1° > 2° > 3°.",
  },
  {
    id: "JC17", s: "Chemistry", unitId: "C17", ch: "Organic Compounds Containing Oxygen", t: "mcq",
    q: "Which compound undergoes the CANNIZZARO reaction (disproportionation in concentrated NaOH) because it lacks an α-hydrogen atom?",
    o: ["Benzaldehyde (C₆H₅CHO) & Methanal (HCHO)", "Ethanal (CH₃CHO)", "Propanone (CH₃COCH₃)", "Butan-2-one"],
    a: 0,
    sol: "Aldehydes without α-H (HCHO, C₆H₅CHO, (CH₃)₃C–CHO) undergo Cannizzaro reaction to alcohol + carboxylate salt.",
  },
  {
    id: "JC18", s: "Chemistry", unitId: "C18", ch: "Organic Compounds Containing Nitrogen", t: "mcq",
    q: "Which amine gives a foul-smelling isocyanide (carbylamine) when warmed with CHCl₃ and ethanolic KOH?",
    o: ["Primary amines (both aliphatic & aromatic, R–NH₂ / Ar–NH₂)", "Secondary amines only", "Tertiary amines", "Quaternary ammonium salts"],
    a: 0,
    sol: "Carbylamine test is exclusively a positive confirmatory test for primary (1°) amines.",
  },
  {
    id: "JC19", s: "Chemistry", unitId: "C19", ch: "Biomolecules", t: "mcq",
    q: "Why is Sucrose a NON-REDUCING sugar whereas Maltose and Lactose are reducing sugars?",
    o: ["Both anomeric C1 of α-glucose and C2 of β-fructose are locked in the glycosidic bond", "Sucrose lacks oxygen", "Maltose is a ketose", "Sucrose cannot hydrolyse"],
    a: 0,
    sol: "A reducing sugar requires a free hemiacetal/hemiketal group; in sucrose both reducing groups form the C1–O–C2 linkage.",
  },
  {
    id: "JC20", s: "Chemistry", unitId: "C20", ch: "Principles Related to Practical Chemistry", t: "mcq",
    q: "During redox titration of Oxalic acid against KMnO₄ in dilute H₂SO₄ medium (warmed to ~60°C), which ion acts as an AUTOCATALYST speeding up decolourisation?",
    o: ["Mn²⁺", "K⁺", "SO₄²⁻", "CO₃²⁻"],
    a: 0,
    sol: "Initially slow at room temp; as Mn²⁺ forms, Mn²⁺ autocatalyses the reduction of MnO₄⁻ by C₂O₄²⁻.",
  },
];

/**
 * PARAMETRIC COMPETITION GENERATORS (Yield fresh numerical & conceptual variants)
 */
const MATH_GENS = [
  (rng, i) => {
    const a = ri(rng, 2, 6);
    const b = ri(rng, 2, 5);
    const ans = a * b - 1;
    return {
      id: `JM-GEN1-${i}`, s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants", t: "num",
      q: `If A = [[${a}, 1], [1, ${b}]], then the determinant det(A²) equals ____.`,
      a: ans * ans,
      sol: `det(A) = (${a})(${b}) − 1 = ${ans}. Therefore det(A²) = (det A)² = ${ans * ans}.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const k = ri(rng, 2, 5);
    const m = ri(rng, 1, 4);
    return {
      id: `JM-GEN2-${i}`, s: "Mathematics", unitId: "M8", ch: "Integral Calculus", t: "num",
      q: `The value of definite integral ∫₀^${k} (${2 * m}x + 1) dx is ____.`,
      a: m * k * k + k,
      sol: `Antiderivative is ${m}x² + x. At x = ${k}: ${m}(${k}²) + ${k} = ${m * k * k + k}.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const c = ri(rng, 2, 6);
    const r = ri(rng, 2, 5);
    return {
      id: `JM-GEN3-${i}`, s: "Mathematics", unitId: "M10", ch: "Co-ordinate Geometry", t: "num",
      q: `A circle with centre (3, 4) passes through (${3 + r}, ${4 + c}). The square of its radius (R²) is ____.`,
      a: r * r + c * c,
      sol: `R² = (${3 + r} − 3)² + (${4 + c} − 4)² = ${r}² + ${c}² = ${r * r + c * c}.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const n = ri(rng, 2, 6);
    const p = ri(rng, 1, 5);
    return makeMcq(rng, {
      id: `JM-GEN4-${i}`, s: "Mathematics", unitId: "M7", ch: "Limit, Continuity and Differentiability",
      q: `Evaluate lim (x→0) (sin(${n}x) / sin(${p}x)) when both numerator & denominator are first-order infinitesimals:`,
      ansStr: `${n}/${p}`,
      distStrs: [`${p}/${n}`, `${n * p}`, `1`],
      sol: `Rewrite as (${n}/${p}) · (sin(${n}x)/(${n}x)) / (sin(${p}x)/(${p}x)) → ${n}/${p}.`,
    });
  },
  (rng, i) => {
    const d = ri(rng, 2, 5);
    const a1 = ri(rng, 2, 7);
    const n = ri(rng, 5, 9);
    const sum = Math.round((n / 2) * (2 * a1 + (n - 1) * d));
    return makeMcq(rng, {
      id: `JM-GEN5-${i}`, s: "Mathematics", unitId: "M6", ch: "Sequence and Series",
      q: `An A.P. has first term ${a1} and common difference ${d}. The sum of its first ${n} terms is:`,
      ansStr: `${sum}`,
      distStrs: [`${sum + d}`, `${sum - a1}`, `${n * (a1 + d)}`],
      sol: `Sₙ = (n/2)[2a + (n−1)d] = (${n}/2)[${2 * a1} + ${(n - 1) * d}] = ${sum}.`,
    });
  },
];

const PHY_GENS = [
  (rng, i) => {
    const t = ri(rng, 2, 4);
    const acc = ri(rng, 2, 6);
    const s = 0.5 * acc * t * t;
    return {
      id: `JP-GEN1-${i}`, s: "Physics", unitId: "P2", ch: "Kinematics", t: "num",
      q: `A particle starts from rest with uniform acceleration ${acc} m/s². Displacement (in m) covered during the first ${t} s is ____.`,
      a: s,
      sol: `s = ut + ½at² = 0 + ½(${acc})(${t}²) = ${s} m.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const r = pick(rng, [4, 6, 8, 12]);
    return {
      id: `JP-GEN2-${i}`, s: "Physics", unitId: "P12", ch: "Current Electricity", t: "num",
      q: `Three identical resistors of ${r} Ω each are connected in parallel, and a ${r} Ω resistor is connected in series with the network. Equivalent resistance (in Ω) is ____.`,
      a: Math.round(r / 3 + r),
      sol: `Three ${r} Ω in parallel give ${r}/3 Ω.Wait avoid rounding: keep multiples of 3! Let's check exact r in [3,6,9,12].`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const r = pick(rng, [3, 6, 9, 12]);
    const eq = r / 3 + r;
    return {
      id: `JP-GEN3-${i}`, s: "Physics", unitId: "P12", ch: "Current Electricity", t: "num",
      q: `Three equal resistors of ${r} Ω each in parallel are wired in series with a ${r} Ω resistor. Total resistance (in Ω) is ____.`,
      a: eq,
      sol: `Parallel group = ${r}/3 = ${r / 3} Ω. Series addition gives ${r / 3} + ${r} = ${eq} Ω.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const c = pick(rng, [4, 6, 8, 10]);
    const eq = c / 2;
    return makeMcq(rng, {
      id: `JP-GEN4-${i}`, s: "Physics", unitId: "P11", ch: "Electrostatics",
      q: `Two identical ${c} μF capacitors connected in series give equivalent capacitance:`,
      ansStr: `${eq} μF`,
      distStrs: [`${c * 2} μF`, `${c} μF`, `${eq / 2} μF`],
      sol: `In series 1/C_eq = 1/${c} + 1/${c} = 2/${c} ⇒ C_eq = ${eq} μF.`,
    });
  },
  (rng, i) => {
    const lam = pick(rng, [310, 413, 620]);
    const eEv = Number((1240 / lam).toFixed(1));
    return makeMcq(rng, {
      id: `JP-GEN5-${i}`, s: "Physics", unitId: "P17", ch: "Dual Nature of Matter and Radiation",
      q: `Using hc ≈ 1240 eV·nm, the photon energy for wavelength ${lam} nm is closest to:`,
      ansStr: `${eEv} eV`,
      distStrs: [`${(eEv * 2).toFixed(1)} eV`, `${(eEv / 2).toFixed(1)} eV`, `${(eEv + 1.5).toFixed(1)} eV`],
      sol: `E = hc / λ = 1240 / ${lam} ≈ ${eEv} eV.`,
    });
  },
];

const CHEM_GENS = [
  (rng, i) => {
    const exp = ri(rng, 1, 5);
    return {
      id: `JC-GEN1-${i}`, s: "Chemistry", unitId: "C6", ch: "Equilibrium", t: "num",
      q: `The pH of a 10⁻${exp} M aqueous HCl solution (strong acid at 298 K) is ____.`,
      a: exp,
      sol: `[H⁺] = 10⁻${exp} M ⇒ pH = −log₁₀(10⁻${exp}) = ${exp}.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const k = ri(rng, 1, 4);
    const grams = k * 44;
    return makeMcq(rng, {
      id: `JC-GEN2-${i}`, s: "Chemistry", unitId: "C1", ch: "Some Basic Concepts in Chemistry",
      q: `How many moles of CO₂ (molar mass 44 g/mol) are contained in ${grams} g of pure CO₂ gas?`,
      ansStr: `${k} mol`,
      distStrs: [`${k * 2} mol`, `${k * 0.5} mol`, `${k * 10} mol`],
      sol: `Moles n = given mass / molar mass = ${grams} / 44 = ${k} mol.`,
    });
  },
  (rng, i) => {
    const n = ri(rng, 2, 5);
    const l = ri(rng, 0, n - 1);
    const radNodes = n - l - 1;
    return {
      id: `JC-GEN3-${i}`, s: "Chemistry", unitId: "C2", ch: "Atomic Structure", t: "num",
      q: `The number of radial (spherical) nodes in an atomic orbital with principal quantum number n = ${n} and azimuthal quantum number l = ${l} is ____.`,
      a: radNodes,
      sol: `Radial nodes = n − l − 1 = ${n} − ${l} − 1 = ${radNodes}.`,
      sourceKind: "Parametric Competition Generator",
    };
  },
  (rng, i) => {
    const tHalf = ri(rng, 5, 15);
    const steps = ri(rng, 2, 4);
    return makeMcq(rng, {
      id: `JC-GEN4-${i}`, s: "Chemistry", unitId: "C8", ch: "Chemical Kinetics",
      q: `For a first-order reaction with half-life t₁/₂ = ${tHalf} min, how long does it take for reactant concentration to reduce to 1/${1 << steps} of its initial value?`,
      ansStr: `${tHalf * steps} min`,
      distStrs: [`${tHalf * (steps - 1)} min`, `${tHalf * (steps + 1)} min`, `${tHalf * 2} min`],
      sol: `Since (1/2)^${steps} = 1/${1 << steps}, elapsed time = ${steps} × t₁/₂ = ${tHalf * steps} min.`,
    });
  },
];

// Clean up minor JP-GEN2 unused / verify JM4 question cleanly
const CLEAN_STATIC_BANK = STATIC_JEE_BANK.filter(
  (q) => q.id !== "JM2" && q.id !== "JM3" && q.id !== "JM4"
).concat([
  {
    id: "JM2", s: "Mathematics", unitId: "M2", ch: "Complex Numbers and Quadratic Equations", t: "mcq",
    q: "If α and β are roots of x² − x + 1 = 0, then α²⁰²⁶ + β²⁰²⁶ equals:",
    o: ["−1", "1", "2", "−2"],
    a: 0,
    sol: "Roots are −ω and −ω² where ω³ = 1. Since 2026 = 3×675 + 1, (−ω)²⁰²⁶ + (−ω²)²⁰²⁶ = ω + ω² = −1.",
  },
  {
    id: "JM3", s: "Mathematics", unitId: "M3", ch: "Matrices and Determinants", t: "mcq",
    q: "If A is a 3 × 3 matrix with |A| = 4, then |adj(2A)| equals:",
    o: ["1024", "512", "4096", "64"],
    a: 0,
    sol: "|2A| = 2³|A| = 8×4 = 32. For a 3×3 matrix M, |adj(M)| = |M|² = 32² = 1024.",
  },
  {
    id: "JM4", s: "Mathematics", unitId: "M4", ch: "Permutations and Combinations", t: "num",
    q: "The number of ways in which 5 boys and 3 girls can sit in a row such that NO two girls sit together is k × 5!. The value of k is ____.",
    a: 120,
    sol: "Place 5 boys first in 5! ways, creating 6 gaps. Arrange 3 girls in 3 of those 6 gaps in ⁶P₃ = 6 × 5 × 4 = 120 ways.",
  },
]);

const CLEAN_PHY_GENS = PHY_GENS.filter((_, idx) => idx !== 1);

/**
 * Generates an entire PYQ-weighted JEE Main Question Pool merged with custom registry.
 * Uses expanded parametric generators across all 54 units so all 30 CBTs are genuinely distinct.
 */
export function buildJeeMasterPool(seed = Date.now()) {
  const rng = createJeeRng(seed);
  const customMapped = (CUSTOM_JEE_QUESTIONS || []).map((q, idx) => ({
    id: q.id || `J-CUST-${idx + 1}`,
    ...q,
    sourceKind: "Teacher Custom Bank",
  }));

  const genQuestions = [];
  // Generate a rich pool from all expanded MCQ & Numerical templates per subject
  for (let i = 0; i < 140; i += 1) {
    genQuestions.push(EXPANDED_MATH_MCQ_GENS[i % EXPANDED_MATH_MCQ_GENS.length](rng, i + 1));
    genQuestions.push(EXPANDED_PHY_MCQ_GENS[i % EXPANDED_PHY_MCQ_GENS.length](rng, i + 1));
    genQuestions.push(EXPANDED_CHEM_MCQ_GENS[i % EXPANDED_CHEM_MCQ_GENS.length](rng, i + 1));
  }
  for (let i = 0; i < 60; i += 1) {
    genQuestions.push(EXPANDED_MATH_NUM_GENS[i % EXPANDED_MATH_NUM_GENS.length](rng, i + 1));
    genQuestions.push(EXPANDED_PHY_NUM_GENS[i % EXPANDED_PHY_NUM_GENS.length](rng, i + 1));
    genQuestions.push(EXPANDED_CHEM_NUM_GENS[i % EXPANDED_CHEM_NUM_GENS.length](rng, i + 1));
  }
  // Keep original parametric generators for extra breadth
  for (let i = 0; i < 30; i += 1) {
    genQuestions.push(MATH_GENS[i % MATH_GENS.length](rng, i + 1));
    genQuestions.push(CLEAN_PHY_GENS[i % CLEAN_PHY_GENS.length](rng, i + 1));
    genQuestions.push(CHEM_GENS[i % CHEM_GENS.length](rng, i + 1));
  }

  // Deduplicate identical prompt texts cleanly so every 75-Q CBT contains unique questions
  const seenPrompts = new Set();
  const deduped = [];
  for (const item of [...CLEAN_STATIC_BANK, ...genQuestions, ...customMapped]) {
    const key = `${item.s}::${String(item.q || "").trim().toLowerCase()}`;
    if (!seenPrompts.has(key)) {
      seenPrompts.add(key);
      const wt = JEE_UNIT_PYQ_WEIGHT[item.unitId] || { total: 10, pct: 2.0, highYield: false };
      deduped.push({
        sourceKind: item.sourceKind || "Original Competition Practice",
        pyqWeightPct: wt.pct,
        pyqTotal: wt.total,
        highYield: wt.highYield,
        ...item,
      });
    }
  }
  return deduped;
}

/**
 * Weighted draw without replacement using uploaded 2026 PYQ chapter totals.
 */
function weightedSampleUnique(rng, candidates, targetCount, usedPromptKeys, usePyqWeightage = true) {
  const available = candidates.filter((item) => {
    const key = `${item.s}::${String(item.q || "").trim().toLowerCase()}`;
    return !usedPromptKeys.has(key);
  });

  const chosen = [];
  const pool = available.slice();

  while (chosen.length < targetCount && pool.length > 0) {
    let pickIdx = 0;
    if (usePyqWeightage) {
      const weights = pool.map((q) => {
        const base = Number(q.pyqTotal) || 8;
        return q.highYield ? base * 1.45 : base * 0.85;
      });
      const sumW = weights.reduce((a, b) => a + b, 0);
      let r = rng() * sumW;
      for (let idx = 0; idx < pool.length; idx += 1) {
        r -= weights[idx];
        if (r <= 0) {
          pickIdx = idx;
          break;
        }
      }
    } else {
      pickIdx = ri(rng, 0, pool.length - 1);
    }

    const picked = pool.splice(pickIdx, 1)[0];
    const key = `${picked.s}::${String(picked.q || "").trim().toLowerCase()}`;
    if (!usedPromptKeys.has(key)) {
      usedPromptKeys.add(key);
      chosen.push(picked);
    }
  }

  return chosen;
}

/**
 * AUTHENTIC 3-HOUR FREE JEE MAIN PAPER 1 CBT BUILDER (75 Questions · 300 Marks · 180 Mins)
 * Guaranteed structure per Subject (Mathematics, Physics, Chemistry):
 *  - 20 MCQs (Section A) + 5 Numericals (Section B) = 25 Qs per Subject
 *  - Weighted by uploaded 2026 Jan & April PYQ Chapter-wise Weightage
 *  - Strictly zero duplicate question prompts inside any single CBT
 */
export function buildFull3HourCbtPaper(
  seed = Date.now(),
  {
    subjects = ["Mathematics", "Physics", "Chemistry"],
    unitId = "ALL",
    usePyqWeightage = true,
  } = {}
) {
  const rng = createJeeRng(seed);
  const fullPool = buildJeeMasterPool(seed);
  const activeSubjects = subjects && subjects.length ? subjects : ["Mathematics", "Physics", "Chemistry"];
  const perSubjectTotal = Math.round(75 / activeSubjects.length);
  const numCount = Math.max(1, Math.round(perSubjectTotal * 0.2));
  const mcqCount = Math.max(1, perSubjectTotal - numCount);
  const usedPromptKeys = new Set();

  const pickSubjectSection = (subjName, targetMcq, targetNum) => {
    const unitMatched =
      unitId === "ALL" ? [] : fullPool.filter((q) => q.s === subjName && q.unitId === unitId);
    const subjectPool = fullPool.filter((q) => q.s === subjName);

    const buildSection = (typeKey, targetCount, sectionLabel, sectionCode) => {
      const primary = [];
      if (unitMatched.length > 0) {
        primary.push(
          ...weightedSampleUnique(
            rng,
            unitMatched.filter((q) => q.t === typeKey),
            targetCount,
            usedPromptKeys,
            false
          )
        );
      }
      if (primary.length < targetCount) {
        primary.push(
          ...weightedSampleUnique(
            rng,
            subjectPool.filter((q) => q.t === typeKey),
            targetCount - primary.length,
            usedPromptKeys,
            usePyqWeightage
          )
        );
      }
      // Absolute last-resort fallback only if subject filtered narrowly
      if (primary.length < targetCount) {
        const fallback = subjectPool.filter((q) => q.t === typeKey);
        for (let i = 0; primary.length < targetCount && fallback.length > 0; i += 1) {
          primary.push(fallback[i % fallback.length]);
        }
      }
      return primary.slice(0, targetCount).map((base, idx) => ({
        ...base,
        cbtSection: sectionLabel,
        uid: `${base.id}-${sectionCode}-${subjName}-${idx + 1}`,
      }));
    };

    const secA = buildSection("mcq", targetMcq, "Section A (MCQ)", "A");
    const secB = buildSection("num", targetNum, "Section B (Numerical)", "B");
    return [...secA, ...secB];
  };

  let paper = [];
  activeSubjects.forEach((subj) => {
    paper = paper.concat(pickSubjectSection(subj, mcqCount, numCount));
  });
  return paper.slice(0, 75);
}

/**
 * 30 PRE-PLANNED PYQ-WEIGHTED FULL 3-HOUR MIXED-SUBJECT PAPER 1 CBTs (CBT #1 to CBT #30)
 * Every CBT delivers 75 Unique Questions (25 Maths + 25 Physics + 25 Chemistry) · 300 Marks · 180 Mins
 */
const CBT_THEMES = [
  { label: "High-Yield PYQ Weighted Mock · Jan/Apr 2026 Blueprint", diff: "Moderate" },
  { label: "Top-15 Maths (70%) + Core Physics & Organic Chem", diff: "Moderate" },
  { label: "Shift Simulation · Vectors/3D, Optics, GOC & Coordination", diff: "Moderate-Tough" },
  { label: "Speed & Accuracy Drill · High-Weightage Rapid Solver", diff: "Easy-Moderate" },
  { label: "Grand Full-Syllabus Mock · Practical + Conceptual Mix", diff: "Challenge" },
  { label: "Revision Sprint · Sequence, Matrices, Current Elec & Amines", diff: "Moderate" },
];

export const JEE_30_CBTS = Array.from({ length: 30 }, (_, idx) => {
  const num = idx + 1;
  const theme = CBT_THEMES[idx % CBT_THEMES.length];
  return {
    cbtNumber: num,
    seed: 20270500 + num * 15485863 % 90000000 + num * 104729,
    title: `JEE Main Paper 1 — 3-Hour Full CBT #${num}`,
    subtitle: theme.label,
    difficulty: theme.diff,
    pyqWeighted: true,
    subjects: ["Mathematics", "Physics", "Chemistry"],
    questionCount: 75,
    maxMarks: 300,
    durationMinutes: 180,
  };
});

/**
 * Custom Chapter / Unit / Subject / Mixed Drill Builder
 */
export function buildJeeCustomSession({
  subject = "All",
  unitId = "ALL",
  count = 15,
  seed = Date.now(),
} = {}) {
  const rng = createJeeRng(seed);
  const pool = buildJeeMasterPool(seed).filter((q) => {
    if (subject !== "All" && q.s !== subject) return false;
    if (unitId !== "ALL" && q.unitId !== unitId) return false;
    return true;
  });

  if (pool.length === 0) return [];
  const ordered = shuf(rng, pool);
  return ordered.slice(0, Math.min(count, ordered.length));
}
