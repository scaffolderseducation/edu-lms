import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { generateWorksheetLocally } from "../utils/mathWorksheetEngine";
import { CUSTOM_MATH_QUESTIONS } from "../data/customQuestions";
import "./MathMastery.css";

/* ===== STATE BOARDS & SYLLABI ===== */
const STATE_BOARDS = [
  { name: "CBSE (NCERT)", note: "Aligned with NCERT Competency-Based & NEP 2020 syllabus." },
  { name: "ICSE / CISCE", note: "Aligned with CISCE analytical & structured problem-solving standards." },
  { name: "Telangana State Board (TS SCERT)", note: "Mapped to TS SCERT Mathematics textbook chapters & SSC patterns." },
  { name: "Andhra Pradesh State Board (AP SCERT)", note: "Mapped to AP SCERT revised bilingual Mathematics syllabus." },
  { name: "Maharashtra State Board (MSBSHSE)", note: "Aligned with Balbharati Algebra & Geometry Class 1–12 units." },
  { name: "Karnataka State Board (KSEEB)", note: "Aligned with KTBS NCERT-integrated State Mathematics syllabus." },
  { name: "Tamil Nadu State Board (TN SCERT)", note: "Aligned with Samacheer Kalvi Mathematics modules." },
  { name: "Kerala State Board (SCERT)", note: "Mapped to Kerala SCERT activity-based Mathematics curriculum." },
  { name: "UP / Bihar / Rajasthan State Board", note: "Aligned with NCERT-adopted State Board examination papers." },
  { name: "IB / Cambridge IGCSE", note: "Aligned with international inquiry & extended Mathematics tiers." },
];

const BRANCHES = {
  All: "Complete Mathematics",
  AR: "Arithmetic & Number Systems",
  AL: "Algebra & Equations",
  GE: "Geometry & Mensuration",
  TR: "Trigonometry, Coord. & Calculus",
  ST: "Data, Stats & Probability",
};

/* ===== CLASS-WISE CHAPTER & TOPIC CATALOG (NCERT & STATE BOARDS) ===== */
const CURRICULUM = [
  // Class 1-2 (Foundation)
  { minC: 1, maxC: 2, sub: "AR", ch: "Number Sense & Counting", topics: ["Place value", "Number comparison", "Addition", "Subtraction"] },
  { minC: 1, maxC: 2, sub: "GE", ch: "Shapes & Measurements", topics: ["2D shapes", "Length & weight measurement", "Time reading", "Money counting"] },

  // Class 3-5 (Primary)
  { minC: 3, maxC: 5, sub: "AR", ch: "Numbers & Operations", topics: ["Place value", "Addition and subtraction", "Multiplication", "Division"] },
  { minC: 3, maxC: 5, sub: "AR", ch: "Factors, Multiples & Fractions", topics: ["Factors and multiples", "Fractions", "Decimals", "Percentages"] },
  { minC: 3, maxC: 5, sub: "GE", ch: "Measurement, Time & Perimeter", topics: ["Perimeter and area", "Angles and shapes", "Time and calendar", "Money word problems"] },
  { minC: 3, maxC: 5, sub: "ST", ch: "Data & Patterns", topics: ["Data handling", "Number patterns"] },

  // Class 6-8 (Middle)
  { minC: 6, maxC: 8, sub: "AR", ch: "Number Systems & Comparing Quantities", topics: ["Integers", "Fractions and decimals", "Ratio and proportion", "Percentages", "Profit and loss", "Simple interest"] },
  { minC: 6, maxC: 8, sub: "AL", ch: "Algebraic Foundations", topics: ["Algebraic expressions", "Linear equations", "Exponents and powers", "Squares and square roots"] },
  { minC: 6, maxC: 8, sub: "GE", ch: "Geometry & Mensuration", topics: ["Lines and angles", "Triangles and congruence", "Quadrilaterals", "Perimeter and area", "Volume and surface area"] },
  { minC: 6, maxC: 8, sub: "ST", ch: "Data Handling & Probability", topics: ["Mean median mode", "Basic probability", "Graphs and data"] },

  // Class 9-10 (Secondary)
  { minC: 9, maxC: 10, sub: "AR", ch: "Real Numbers & Commercial Maths", topics: ["Real numbers & HCF/LCM", "Ratio and proportion", "Compound interest"] },
  { minC: 9, maxC: 10, sub: "AL", ch: "Polynomials, Linear & Quadratic Equations", topics: ["Polynomials", "Pair of linear equations", "Quadratic equations", "Arithmetic progressions"] },
  { minC: 9, maxC: 10, sub: "GE", ch: "Triangles, Circles & Mensuration", topics: ["Similar triangles", "Circles and tangents", "Area and perimeter", "Surface area and volume"] },
  { minC: 9, maxC: 10, sub: "TR", ch: "Coordinate Geometry & Trigonometry", topics: ["Coordinate geometry", "Trigonometric ratios", "Heights and distances"] },
  { minC: 9, maxC: 10, sub: "ST", ch: "Statistics & Probability", topics: ["Statistics (Mean, Median, Mode)", "Probability"] },

  // Class 11 (Senior Secondary Part I – NCERT / CBSE / ISC / State Boards)
  { minC: 11, maxC: 11, sub: "AL", ch: "Sets, Relations & Functions", topics: ["Sets and Venn diagrams", "Relations and functions"] },
  { minC: 11, maxC: 11, sub: "TR", ch: "Trigonometric Functions", topics: ["Trigonometric functions and identities", "Radian measure & equations"] },
  { minC: 11, maxC: 11, sub: "AL", ch: "Complex Numbers, P&C & Binomial Theorem", topics: ["Complex numbers", "Linear inequalities", "Permutations and combinations", "Binomial theorem"] },
  { minC: 11, maxC: 11, sub: "AL", ch: "Sequences & Series (AP & GP)", topics: ["Sequences and series (GP & means)", "Arithmetic progressions"] },
  { minC: 11, maxC: 11, sub: "GE", ch: "Straight Lines, Conics & 3D Intro", topics: ["Straight lines", "Conic sections (Circle, Parabola, Ellipse)", "Introduction to 3D geometry"] },
  { minC: 11, maxC: 11, sub: "TR", ch: "Limits & Derivatives", topics: ["Limits", "Derivatives"] },
  { minC: 11, maxC: 11, sub: "ST", ch: "Statistics & Axiomatic Probability", topics: ["Variance and standard deviation", "Probability"] },

  // Class 12 (Senior Secondary Part II – NCERT / CBSE / ISC / JEE / Board)
  { minC: 12, maxC: 12, sub: "AL", ch: "Relations, Functions & Inverse Trigonometry", topics: ["Relations and functions", "Inverse trigonometric functions"] },
  { minC: 12, maxC: 12, sub: "AL", ch: "Matrices & Determinants", topics: ["Matrices", "Determinants and adjoint"] },
  { minC: 12, maxC: 12, sub: "TR", ch: "Continuity, Differentiability & AOD", topics: ["Continuity and differentiability", "Application of derivatives (Tangents & Maxima)"] },
  { minC: 12, maxC: 12, sub: "TR", ch: "Integrals, Areas & Differential Equations", topics: ["Indefinite and definite integrals", "Application of integrals (Area)", "Differential equations"] },
  { minC: 12, maxC: 12, sub: "GE", ch: "Vectors & Three-Dimensional Geometry", topics: ["Vector algebra", "Three dimensional geometry"] },
  { minC: 12, maxC: 12, sub: "ST", ch: "Linear Programming & Probability", topics: ["Linear programming", "Conditional probability & Bayes theorem", "Random variables & binomial probability"] },
];

/* ===== CURATED CONCEPT QUESTION BANK (with step-by-step solutions) =====
   [minC, maxC, sub, ch, topic, difficulty, q, options, correctIdx, formula, steps[], mistake] */
const MATH_QB = [
  [1, 2, "AR", "Number Sense & Counting", "Place value", 1, "What is the place value of 7 in 74?", ["7", "70", "4", "17"], 1, "Tens digit value = digit × 10", ["7 is in the tens place.", "7 × 10 = 70."], "Confusing face value (7) with place value (70)."],
  [1, 2, "AR", "Number Sense & Counting", "Addition", 1, "Riya has 18 marbles and gets 15 more. How many marbles does she have now?", ["23", "32", "33", "35"], 2, "Total = Part 1 + Part 2", ["Add ones: 8 + 5 = 13 (write 3, carry 1).", "Add tens: 1 + 1 + 1 = 3.", "Total = 33 marbles."], "Forgetting to carry 1 ten when 8 + 5 > 9."],
  [1, 2, "AR", "Number Sense & Counting", "Subtraction", 1, "A basket had 42 apples. 16 apples were eaten. How many are left?", ["26", "28", "34", "58"], 0, "Remaining = Initial - Taken away", ["Borrow 1 ten from 4: ones become 12 - 6 = 6.", "Tens become 3 - 1 = 2.", "42 - 16 = 26."], "Subtracting smaller digit from larger digit directly (6 - 2)."],
  [1, 2, "GE", "Shapes & Measurements", "Time reading", 1, "When the minute hand points to 12 and the hour hand points to 5, what time is it?", ["12:05", "5:00", "5:12", "6:00"], 1, "Minute hand at 12 = exact hour (o'clock)", ["Hour hand points to 5.", "Minute hand points to 12 -> 00 minutes.", "Time = 5:00."], "Swapping hour hand and minute hand roles."],
  [1, 2, "GE", "Shapes & Measurements", "Money counting", 1, "How much do two ₹10 notes and one ₹5 coin make?", ["₹15", "₹20", "₹25", "₹30"], 2, "Total = Sum of all note and coin values", ["Two ₹10 notes = ₹10 + ₹10 = ₹20.", "Add ₹5 coin: ₹20 + ₹5 = ₹25."], "Counting only one ₹10 note instead of two."],

  [3, 5, "AR", "Factors, Multiples & Fractions", "Factors and multiples", 2, "What is the Least Common Multiple (LCM) of 12 and 18?", ["6", "24", "36", "72"], 2, "LCM = Smallest positive number divisible by both", ["Multiples of 18: 18, 36, 54...", "36 is also divisible by 12 (12 × 3 = 36).", "So LCM(12, 18) = 36."], "Finding HCF (6) instead of LCM (36)."],
  [3, 5, "GE", "Measurement, Time & Perimeter", "Angles and shapes", 1, "What is the measure of a right angle?", ["45°", "90°", "180°", "360°"], 1, "1 right angle = 90°", ["A quarter turn around a point forms a right angle = 90°."], "Confusing right angle (90°) with straight angle (180°)."],
  [3, 5, "ST", "Data & Patterns", "Number patterns", 2, "Find the next number in the pattern: 5, 11, 17, 23, ___", ["27", "28", "29", "31"], 2, "Each term = Previous term + Constant difference", ["Difference = 11 - 5 = 6.", "Next term = 23 + 6 = 29."], "Adding 5 or 4 instead of finding the exact difference (6)."],

  [6, 8, "AR", "Number Systems & Comparing Quantities", "Integers", 2, "Evaluate: (-12) + (+19) - (-5)", ["2", "12", "26", "-26"], 1, "-(-a) = +a", ["(-12) + 19 = +7.", "7 - (-5) = 7 + 5 = 12."], "Keeping minus instead of converting -(-5) to +5."],
  [6, 8, "AR", "Number Systems & Comparing Quantities", "Simple interest", 2, "Find the simple interest on ₹2000 at 5% per annum for 3 years.", ["₹100", "₹200", "₹300", "₹2300"], 2, "SI = (P × R × T) / 100", ["P = 2000, R = 5, T = 3.", "SI = (2000 × 5 × 3) / 100 = ₹300."], "Giving Amount (P + SI = ₹2300) when asked only for Interest."],
  [6, 8, "AL", "Algebraic Foundations", "Exponents and powers", 2, "Simplify: 2³ × 2⁴", ["2⁷", "2¹²", "4⁷", "4¹²"], 0, "aᵐ × aⁿ = aᵐ⁺ⁿ", ["Same base (2), add exponents: 3 + 4 = 7.", "Result = 2⁷."], "Multiplying exponents (3 × 4 = 12) instead of adding them."],
  [6, 8, "GE", "Geometry & Mensuration", "Triangles and congruence", 2, "Two angles of a triangle are 55° and 65°. Find the third angle.", ["50°", "60°", "70°", "120°"], 1, "Angle sum of a triangle = 180°", ["Sum of two angles = 55° + 65° = 120°.", "Third angle = 180° - 120° = 60°."], "Subtracting from 90° or 360° instead of 180°."],
  [6, 8, "ST", "Data Handling & Probability", "Basic probability", 2, "A fair six-sided die is rolled once. What is the probability of getting an even number?", ["1/6", "1/3", "1/2", "2/3"], 2, "P(E) = Favourable outcomes / Total outcomes", ["Even outcomes on a die: {2, 4, 6} -> 3 outcomes.", "Total outcomes = 6.", "P(even) = 3/6 = 1/2."], "Forgetting to reduce 3/6 to simplest form 1/2."],

  [9, 10, "AR", "Real Numbers & Commercial Maths", "Real numbers & HCF/LCM", 3, "If HCF(26, 91) = 13, find LCM(26, 91).", ["13", "91", "182", "2366"], 2, "HCF × LCM = Product of two numbers", ["26 × 91 = 13 × LCM.", "LCM = (26 × 91) / 13 = 2 × 91 = 182."], "Multiplying 26 × 91 without dividing by HCF."],
  [9, 10, "AL", "Polynomials, Linear & Quadratic Equations", "Arithmetic progressions", 3, "Find the 10th term of the AP: 2, 7, 12, 17, ...", ["42", "45", "47", "52"], 2, "aₙ = a + (n - 1)d", ["Here a = 2, d = 7 - 2 = 5, n = 10.", "a₁₀ = 2 + (10 - 1) × 5 = 2 + 45 = 47."], "Using n×d instead of (n - 1)×d."],
  [9, 10, "TR", "Coordinate Geometry & Trigonometry", "Coordinate geometry", 3, "Find the distance between points A(0, 0) and B(6, 8).", ["7", "10", "14", "100"], 1, "d = √[(x₂ - x₁)² + (y₂ - y₁)²]", ["d = √[(6 - 0)² + (8 - 0)²] = √(36 + 64) = √100 = 10."], "Forgetting to take the square root after adding 36 + 64."],
  [9, 10, "TR", "Coordinate Geometry & Trigonometry", "Trigonometric ratios", 2, "If sin θ = 3/5 (θ acute), what is cos θ?", ["3/4", "4/5", "5/4", "5/3"], 1, "sin²θ + cos²θ = 1", ["cos²θ = 1 - (3/5)² = 1 - 9/25 = 16/25.", "Taking positive root for acute angle: cos θ = 4/5."], "Using hypotenuse 5 as base instead of 4."],
  [9, 10, "GE", "Triangles, Circles & Mensuration", "Circles and tangents", 2, "How many tangents can be drawn parallel to a given secant of a circle?", ["1", "2", "3", "Infinitely many"], 1, "Tangents perpendicular to diameter parallel to secant", ["A circle has exactly 2 tangents parallel to any given line/secant (one on each side)."], "Thinking infinitely many tangents exist for a fixed direction."],
  [9, 10, "ST", "Statistics & Probability", "Statistics (Mean, Median, Mode)", 2, "Using the empirical relationship, if Mean = 20 and Median = 22, find Mode.", ["21", "24", "26", "28"], 2, "Mode = 3 Median - 2 Mean", ["Mode = 3(22) - 2(20) = 66 - 40 = 26."], "Writing 3 Mean - 2 Median instead of 3 Median - 2 Mean."],

  // Class 11 – Senior Secondary (Average, Above Average & Competitive)
  [11, 11, "AL", "Sets, Relations & Functions", "Sets and Venn diagrams", 3, "In a class of 50 students, 30 study Physics, 25 study Chemistry, and 10 study both. How many study NEITHER Physics nor Chemistry?", ["5", "10", "15", "20"], 0, "n(P ∪ C) = n(P) + n(C) - n(P ∩ C); Neither = Total - n(P ∪ C)", ["n(P ∪ C) = 30 + 25 - 10 = 45.", "Studying neither = 50 - 45 = 5."], "Forgetting to subtract from total 50 or double-counting the 10 students."],
  [11, 11, "AL", "Sets, Relations & Functions", "Relations and functions", 4, "Find the domain of the real function f(x) = √(9 - x²).", ["(-3, 3)", "[-3, 3]", "[0, 3]", "(-∞, 3]"], 1, "For √g(x) to be real, g(x) ≥ 0", ["Require 9 - x² ≥ 0 ⇒ x² ≤ 9.", "Thus -3 ≤ x ≤ 3, or x ∈ [-3, 3]."], "Writing open interval (-3, 3) when √0 = 0 is valid, or taking only [0, 3]."],
  [11, 11, "TR", "Trigonometric Functions", "Trigonometric functions and identities", 4, "Find the exact value of tan(75°).", ["√3 - 1", "2 - √3", "2 + √3", "(√3 + 1)/2"], 2, "tan(45° + 30°) = (tan 45° + tan 30°) / (1 - tan 45° tan 30°)", ["Substitute tan 45° = 1 and tan 30° = 1/√3: (√3 + 1)/(√3 - 1).", "Rationalise numerator & denominator: (√3 + 1)² / (3 - 1) = (4 + 2√3)/2 = 2 + √3."], "Using sign errors in denominator (1 + tan A tan B gives tan 15° = 2 - √3)."],
  [11, 11, "AL", "Complex Numbers, P&C & Binomial Theorem", "Complex numbers", 4, "Evaluate |(1 + i) / (1 - i)|.", ["0", "1", "√2", "2"], 1, "|z₁ / z₂| = |z₁| / |z₂|", ["|(1 + i)/(1 - i)| = |1 + i| / |1 - i| = √2 / √2 = 1.", "(In fact (1 + i)/(1 - i) = i, whose modulus is 1.)"], "Multiplying modulus instead of dividing, getting 2."],
  [11, 11, "AL", "Complex Numbers, P&C & Binomial Theorem", "Permutations and combinations", 4, "How many 4-letter permutations (with repetition allowed? No — distinct arrangements) can be formed from the letters of the word 'MATHEMATICS' taking all 11 letters?", ["11!", "11! / 2!", "11! / (2! 2! 2!)", "11! / 8!"], 2, "Repeated letters divide total permutations: n! / (p! q! r!)", ["'MATHEMATICS' has 11 letters with M×2, A×2, T×2.", "Distinct arrangements = 11! / (2! · 2! · 2!)."], "Dividing by 2! only once instead of once for each repeated letter (M, A, T)."],
  [11, 11, "AL", "Complex Numbers, P&C & Binomial Theorem", "Binomial theorem", 5, "Find the term independent of x in the expansion of (x² + 1/x)⁹.", ["84", "126", "36", "252"], 0, "General term T_(r+1) = ⁹C_r (x²)^(9-r) (x⁻¹)^r = ⁹C_r x^(18 - 3r)", ["Set exponent of x to zero: 18 - 3r = 0 ⇒ r = 6.", "Independent term = ⁹C₆ = ⁹C₃ = (9 × 8 × 7)/(3 × 2 × 1) = 84."], "Setting 9 - r = 0 instead of finding net power 18 - 3r = 0."],
  [11, 11, "AL", "Sequences & Series (AP & GP)", "Sequences and series (GP & means)", 4, "Find the sum to infinity of the geometric series 1 + 1/3 + 1/9 + 1/27 + …", ["4/3", "3/2", "2", "3"], 1, "S_∞ = a / (1 - r) for |r| < 1", ["First term a = 1, common ratio r = 1/3 (< 1).", "S_∞ = 1 / (1 - 1/3) = 1 / (2/3) = 3/2."], "Computing a/(1 + r) = 3/4 instead of a/(1 - r)."],
  [11, 11, "GE", "Straight Lines, Conics & 3D Intro", "Conic sections (Circle, Parabola, Ellipse)", 4, "Find the eccentricity of the hyperbola x²/9 - y²/16 = 1.", ["5/4", "5/3", "4/3", "√7/4"], 1, "For x²/a² - y²/b² = 1, c² = a² + b² and e = c/a", ["Here a² = 9 ⇒ a = 3, b² = 16 ⇒ b = 4.", "c = √(9 + 16) = 5, so e = c/a = 5/3 (> 1)."], "Using √(a² - b²) instead of √(a² + b²) for a hyperbola."],
  [11, 11, "TR", "Limits & Derivatives", "Limits", 5, "Evaluate lim (x → 0) [ (1 - cos 2x) / x² ].", ["0", "1", "2", "4"], 2, "1 - cos 2x = 2 sin²x and lim (sin x / x) = 1", ["Rewrite numerator as 2 sin²x.", "lim (x → 0) 2 · (sin x / x)² = 2 · 1² = 2."], "Directly substituting 0/0 or forgetting factor 2 in 1 - cos 2x = 2 sin²x."],
  [11, 11, "TR", "Limits & Derivatives", "Derivatives", 4, "Find dy/dx for y = x · sin x using the product rule.", ["cos x", "sin x + x cos x", "sin x - x cos x", "x cos x"], 1, "(u·v)' = u·v' + v·u'", ["u = x ⇒ u' = 1; v = sin x ⇒ v' = cos x.", "dy/dx = x cos x + sin x · 1 = sin x + x cos x."], "Differentiating product as u'·v' (just cos x)."],

  // Class 12 – Senior Secondary (CBSE Board, ISC, State Board & JEE Competitive)
  [12, 12, "AL", "Relations, Functions & Inverse Trigonometry", "Relations and functions", 5, "Let set A have 4 elements. How many one-one (injective) functions can be defined from A onto itself?", ["4", "16", "24", "256"], 2, "Number of bijections from an n-element set to itself = n!", ["Every one-one function from a finite set onto itself is a bijection.", "Total bijections = 4! = 4 × 3 × 2 × 1 = 24."], "Computing nⁿ = 4⁴ = 256 (all functions) instead of 4! = 24."],
  [12, 12, "AL", "Relations, Functions & Inverse Trigonometry", "Inverse trigonometric functions", 5, "Evaluate tan⁻¹(√3) - sec⁻¹(-2).", ["-π/3", "π/3", "2π/3", "π"], 0, "tan⁻¹(√3) = π/3; sec⁻¹(-x) = π - sec⁻¹(x) ∈ [0, π]\\{π/2}", ["tan⁻¹(√3) = π/3.", "sec⁻¹(-2) = π - sec⁻¹(2) = π - π/3 = 2π/3.", "Difference = π/3 - 2π/3 = -π/3."], "Writing sec⁻¹(-2) = -π/3 instead of π - π/3 = 2π/3."],
  [12, 12, "AL", "Matrices & Determinants", "Determinants and adjoint", 5, "If A is a 3×3 matrix with |A| = 5, find |2A|.", ["10", "20", "40", "125"], 2, "|kA| = kⁿ |A| for an n×n matrix", ["Here order n = 3 and scalar k = 2.", "|2A| = 2³ · |A| = 8 × 5 = 40."], "Taking |2A| = 2|A| = 10 instead of factoring 2 out from all 3 rows (2³)."],
  [12, 12, "TR", "Continuity, Differentiability & AOD", "Continuity and differentiability", 4, "Find dy/dx if y = e^(sin x).", ["e^(cos x)", "cos x · e^(sin x)", "sin x · e^(cos x)", "-cos x · e^(sin x)"], 1, "Chain rule: d/dx [e^(g(x))] = e^(g(x)) · g'(x)", ["Outer derivative of e^u is e^u = e^(sin x).", "Inner derivative d/dx(sin x) = cos x.", "Result = cos x · e^(sin x)."], "Replacing exponent by cos x instead of multiplying by the inner derivative."],
  [12, 12, "TR", "Continuity, Differentiability & AOD", "Application of derivatives (Tangents & Maxima)", 5, "Find the absolute maximum value of f(x) = -2x² + 12x - 7 on [0, 5].", ["7", "11", "18", "25"], 1, "Check stationary point f'(x) = 0 and endpoints", ["f'(x) = -4x + 12 = 0 ⇒ x = 3 ∈ [0, 5].", "f(0) = -7, f(3) = -2(9) + 36 - 7 = 11, f(5) = -50 + 60 - 7 = 3.", "Maximum value = 11."], "Reporting x = 3 instead of f(3) = 11."],
  [12, 12, "TR", "Integrals, Areas & Differential Equations", "Indefinite and definite integrals", 5, "Evaluate the definite integral ∫₋₂² (x⁵ + x³ + 1) dx.", ["0", "2", "4", "8"], 2, "For odd f(-x) = -f(x), ∫₋ₐᵃ f(x)dx = 0; for even f, 2∫₀ᵃ f(x)dx", ["x⁵ + x³ is an odd function, so its integral over [-2, 2] is 0.", "∫₋₂² 1 dx = [x]₋₂² = 2 - (-2) = 4."], "Integrating everything directly with sign mistakes or assuming constant 1 also vanishes."],
  [12, 12, "TR", "Integrals, Areas & Differential Equations", "Application of integrals (Area)", 4, "Find the area bounded by the curve y = x², the x-axis, and the lines x = 0 and x = 3.", ["3 sq. units", "9 sq. units", "27 sq. units", "9/2 sq. units"], 1, "Area = ∫ₐᵇ y dx", ["Area = ∫₀³ x² dx = [x³/3]₀³.", "= 27/3 - 0 = 9 sq. units."], "Evaluating x² at x = 3 directly without integrating to x³/3."],
  [12, 12, "TR", "Integrals, Areas & Differential Equations", "Differential equations", 4, "Find the integrating factor (IF) of the linear ODE: dy/dx + (2/x)y = x² (x > 0).", ["2/x", "e^(2x)", "x²", "2 ln x"], 2, "For dy/dx + P(x)y = Q(x), IF = e^(∫ P(x) dx)", ["Here P(x) = 2/x.", "∫ (2/x) dx = 2 ln x = ln(x²).", "IF = e^(ln x²) = x²."], "Leaving IF as ln(x²) without applying e^(ln u) = u."],
  [12, 12, "GE", "Vectors & Three-Dimensional Geometry", "Vector algebra", 4, "Find |a × b| if |a| = 5, |b| = 4 and the angle between a and b is 30°.", ["10", "10√3", "20", "20√3"], 0, "|a × b| = |a| |b| sin θ", ["|a × b| = 5 × 4 × sin(30°) = 20 × (1/2) = 10."], "Using cos 30° = √3/2 (dot product formula) instead of sin 30°."],
  [12, 12, "GE", "Vectors & Three-Dimensional Geometry", "Three dimensional geometry", 5, "If a line makes angles 90°, 60°, and θ with the positive x, y, and z axes respectively (acute θ), find θ.", ["30°", "45°", "60°", "90°"], 0, "Direction cosines satisfy l² + m² + n² = 1 (cos²α + cos²β + cos²γ = 1)", ["cos²90° + cos²60° + cos²θ = 1 ⇒ 0 + (1/2)² + cos²θ = 1.", "cos²θ = 3/4 ⇒ cos θ = √3/2 ⇒ θ = 30°."], "Computing cos α + cos β + cos γ = 1 without squaring direction cosines."],
  [12, 12, "ST", "Linear Programming & Probability", "Conditional probability & Bayes theorem", 5, "A fair die is thrown. Event E = {1, 3, 5} and F = {2, 3}. Find P(E | F).", ["1/6", "1/3", "1/2", "2/3"], 2, "P(E | F) = n(E ∩ F) / n(F)", ["E ∩ F = {3}, so n(E ∩ F) = 1.", "n(F) = 2 ⇒ P(E | F) = 1/2."], "Dividing by total sample space 6 instead of restricted sample space n(F) = 2."],
  [12, 12, "ST", "Linear Programming & Probability", "Random variables & binomial probability", 4, "For a Binomial distribution B(n, p) with mean 4 and variance 2, find n.", ["4", "6", "8", "16"], 2, "Mean = np, Variance = npq ⇒ q = Variance / Mean", ["q = 2 / 4 = 1/2 ⇒ p = 1 - 1/2 = 1/2.", "np = 4 ⇒ n × (1/2) = 4 ⇒ n = 8."], "Setting p = 2/4 without remembering q = Variance/Mean."],
].map(([minC, maxC, sub, ch, topic, d, q, o, a, formula, steps, mistake], id) => ({
  id: `mqb-${id}`,
  minC,
  maxC,
  sub,
  ch,
  topic,
  d,
  q,
  o,
  a,
  formula,
  steps,
  mistake,
})).concat(
  (CUSTOM_MATH_QUESTIONS || []).map((q, idx) => ({ id: `custom-math-${idx}`, ...q }))
);

const LV = [
  "Not attempted",
  "Needs learning",
  "Developing",
  "Good understanding",
  "Strong mastery",
];
const LETTERS = ["A", "B", "C", "D"];

function ld(k, d) {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : d;
  } catch (e) {
    return d;
  }
}

function sv(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    // Ignore storage errors
  }
}

function shuf(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const getTopicKey = (q) => `${q.sub}|${q.ch}|${q.topic}`;

function getLevel(v) {
  if (!v || !v[0]) return 0;
  if (v[0] < 2) return 2;
  const ratio = v[1] / v[0];
  if (ratio < 0.5) return 1;
  if (ratio < 0.7) return 2;
  if (ratio >= 0.9 && v[0] >= 4) return 4;
  return 3;
}

function diffLabelToParam(diffCode, cls) {
  if (diffCode === 1) return "Beginner / Foundation";
  if (diffCode === 2) return "Moderate";
  if (diffCode === 3) return "Advanced";
  if (diffCode === 4) return "Difficult";
  if (diffCode === 5) return "Olympiad Level";
  return cls >= 11 ? "Advanced" : "Moderate";
}

function buildDynamicMathQuestions({
  board,
  cls,
  diffCode,
  needed,
  chosenTopics,
  subBranch,
  chapterFilter,
}) {
  if (needed <= 0) return [];
  const safeGrade = Math.max(3, Math.min(12, cls));
  const topicFallback = chosenTopics.length
    ? chosenTopics
    : CURRICULUM.filter(
        (c) =>
          cls >= c.minC &&
          cls <= c.maxC &&
          (subBranch === "All" || c.sub === subBranch) &&
          (!chapterFilter.length || chapterFilter.includes(c.ch))
      ).flatMap((c) => c.topics);

  const uniqueTopics = topicFallback.length ? topicFallback : ["Mathematics"];
  const generated = generateWorksheetLocally({
    board,
    grade: safeGrade,
    diff: diffLabelToParam(diffCode, cls),
    nq: needed,
    topic: uniqueTopics.join(", "),
    types: ["MCQ"],
    rl: "Mixed",
    lang: "English",
  });

  return (generated.questions || []).map((gq, idx) => {
    const opts = gq.options && gq.options.length === 4 ? gq.options : [gq.answer, "0", "1", "2"];
    const correctIdx = Math.max(0, opts.indexOf(gq.answer));
    const matchedUnit = CURRICULUM.find((c) =>
      c.topics.some((t) => t.toLowerCase() === String(gq.subtopic || "").toLowerCase())
    );
    return {
      id: `dyn-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      sub: matchedUnit ? matchedUnit.sub : subBranch === "All" ? "AR" : subBranch,
      ch: matchedUnit ? matchedUnit.ch : "Custom Practice",
      topic: gq.subtopic || uniqueTopics[idx % uniqueTopics.length],
      d: diffCode === 0 || diffCode === 9 ? ((idx % 3) + 1) : diffCode,
      q: gq.text,
      o: opts,
      a: correctIdx,
      formula: gq.formula || "",
      steps: Array.isArray(gq.steps) && gq.steps.length ? gq.steps : [`Answer is ${gq.answer}.`],
      mistake: Array.isArray(gq.mistakes) && gq.mistakes.length ? gq.mistakes[0] : "",
    };
  });
}

function BarRow({ label, total, correct }) {
  const pct = (correct / Math.max(total, 1)) * 100;
  return (
    <div className="mm-br">
      <span>{label}</span>
      <i
        style={{
          background: `linear-gradient(90deg, var(--mm-g) ${pct}%, var(--mm-b) ${pct}%)`,
        }}
      />
      <em>
        {correct}/{total}
      </em>
    </div>
  );
}

function GroupBars({ items, answers, getKey }) {
  const map = {};
  items.forEach((x, idx) => {
    const k = getKey(x.q);
    if (!map[k]) map[k] = [0, 0];
    map[k][0] += 1;
    if (answers[idx] === x.a) map[k][1] += 1;
  });
  return (
    <>
      {Object.entries(map).map(([k, v]) => (
        <BarRow key={k} label={k} total={v[0]} correct={v[1]} />
      ))}
    </>
  );
}

export default function MathMastery() {
  const [view, setView] = useState("home"); // 'home' | 'quiz' | 'result' | 'dash'
  const [cls, setCls] = useState(10);
  const [board, setBoard] = useState(STATE_BOARDS[0].name);
  const [sub, setSub] = useState("All");
  const [selectedChapters, setSelectedChapters] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [customTopicInput, setCustomTopicInput] = useState("");
  const [customTopics, setCustomTopics] = useState([]);

  const [mode, setMode] = useState("learn"); // 'learn' | 'exam'
  const [nCount, setNCount] = useState(10);
  const [diff, setDiff] = useState(0);
  const [mins, setMins] = useState(15);
  const [marksPerQ, setMarksPerQ] = useState(1);
  const [negMark, setNegMark] = useState(0);
  const [testTitle, setTestTitle] = useState("");
  const [msg, setMsg] = useState("");

  const [session, setSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [resultTimeSec, setResultTimeSec] = useState(0);

  const boardObj = STATE_BOARDS.find((b) => b.name === board) || STATE_BOARDS[0];

  const availableUnits = CURRICULUM.filter(
    (u) => cls >= u.minC && cls <= u.maxC && (sub === "All" || u.sub === sub)
  );
  const availableChapters = [...new Set(availableUnits.map((u) => u.ch))];

  const topicsFromChapters = availableUnits
    .filter((u) => !selectedChapters.length || selectedChapters.includes(u.ch))
    .flatMap((u) => u.topics);
  const availableTopics = [...new Set([...topicsFromChapters, ...customTopics])];

  useEffect(() => {
    if (view !== "quiz" || !session || !session.end) return undefined;
    const update = () => {
      const rem = Math.max(0, Math.floor((session.end - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        finishQuiz(session);
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, session?.end]);

  const recordQuestion = (item, ok) => {
    const st = ld("mm_st", {});
    const w = ld("mm_w", []);
    const k = getTopicKey(item.q);
    const prev = st[k] || [0, 0];
    st[k] = [prev[0] + 1, prev[1] + (ok ? 1 : 0)];
    sv("mm_st", st);

    const itemToSave = { ...item.q };
    if (ok) {
      sv(
        "mm_w",
        w.filter((x) => x.q !== item.q.q)
      );
    } else {
      const exists = w.some((x) => x.q === item.q.q);
      if (!exists) {
        sv("mm_w", [...w, itemToSave].slice(-40));
      }
    }
  };

  const finishQuiz = (activeSession) => {
    const cur = activeSession || session;
    if (!cur || cur.done) return;
    if (cur.mode === "exam") {
      cur.l.forEach((x, idx) => {
        if (cur.ans[idx] !== null) {
          recordQuestion(x, cur.ans[idx] === x.a);
        }
      });
    }
    const hist = ld("mm_h", []);
    hist.push({
      d: Date.now(),
      title: cur.title,
      board: cur.board,
      cls: cur.cls,
      n: cur.l.length,
      at: cur.ans.filter((a) => a !== null).length,
      c: cur.l.filter((x, idx) => cur.ans[idx] === x.a).length,
    });
    sv("mm_h", hist.slice(-50));
    setResultTimeSec(Math.round((Date.now() - cur.t0) / 1000));
    setSession({ ...cur, done: true });
    setSecondsLeft(null);
    setView("result");
  };

  const launchQuiz = (rawQuestions, overrideMode, labelOverride) => {
    if (!rawQuestions.length) {
      setMsg("Select at least one topic or class to build your test.");
      return;
    }
    let list = shuf(rawQuestions).slice(0, nCount);
    if (diff === 9) {
      list = [...list].sort((a, b) => a.d - b.d);
    }
    const prepared = list.map((q) => {
      const order = shuf([0, 1, 2, 3]);
      return { q, o: order, a: order.indexOf(q.a) };
    });
    const activeMode = overrideMode || mode;
    const endTs =
      activeMode === "exam"
        ? Date.now() + Math.max(1, Math.min(180, mins || 15)) * 60000
        : 0;

    setMsg("");
    setSession({
      l: prepared,
      ans: prepared.map(() => null),
      mk: prepared.map(() => false),
      i: 0,
      t0: Date.now(),
      end: endTs,
      mode: activeMode,
      marksPerQ,
      negMark,
      cls,
      board,
      title:
        labelOverride ||
        testTitle.trim() ||
        `Class ${cls} ${BRANCHES[sub]} (${activeMode === "exam" ? "Self-Test" : "Instant Practice"})`,
      done: false,
    });
    setSecondsLeft(endTs ? Math.max(1, Math.min(180, mins || 15)) * 60 : null);
    setView("quiz");
  };

  const handleStartStandard = (forceMode) => {
    const activeTopicSet = selectedTopics;
    const curatedMatches = MATH_QB.filter(
      (q) =>
        cls >= q.minC &&
        cls <= q.maxC &&
        (sub === "All" || q.sub === sub) &&
        (!selectedChapters.length || selectedChapters.includes(q.ch)) &&
        (!activeTopicSet.length || activeTopicSet.includes(q.topic)) &&
        (!diff || diff === 9 || q.d === diff)
    );

    const remaining = Math.max(0, nCount - curatedMatches.length);
    const dynamicExtras =
      remaining > 0
        ? buildDynamicMathQuestions({
            board,
            cls,
            diffCode: diff,
            needed: remaining,
            chosenTopics:
              activeTopicSet.length > 0 ? activeTopicSet : availableTopics,
            subBranch: sub,
            chapterFilter: selectedChapters,
          })
        : [];

    const combined = [...curatedMatches, ...dynamicExtras];
    const titleStr =
      testTitle.trim() ||
      (forceMode === "exam"
        ? `Custom Self-Test · Class ${cls} (${activeTopicSet.length || availableTopics.length} topics)`
        : `Class ${cls} ${BRANCHES[sub]}`);
    launchQuiz(combined, forceMode, titleStr);
  };

  const handleWeak = () => {
    const st = ld("mm_st", {});
    const weakTopics = Object.entries(st)
      .filter(([, v]) => v && v[0] >= 2 && v[1] / v[0] < 0.6)
      .map(([k]) => k.split("|")[2])
      .filter(Boolean);

    if (!weakTopics.length) {
      setMsg(
        "No weak areas identified yet. Weak topics appear after practising at least 2 questions in a topic below 60% accuracy."
      );
      setView("home");
      return;
    }

    const curatedWeak = MATH_QB.filter((q) => weakTopics.includes(q.topic));
    const remaining = Math.max(0, nCount - curatedWeak.length);
    const generatedWeak = buildDynamicMathQuestions({
      board,
      cls,
      diffCode: diff,
      needed: remaining,
      chosenTopics: weakTopics,
      subBranch: "All",
      chapterFilter: [],
    });
    launchQuiz([...curatedWeak, ...generatedWeak], "learn", "Weak Areas Booster Practice");
  };

  const handleWrong = () => {
    const w = ld("mm_w", []);
    if (!w.length) {
      setMsg("No incorrect questions saved to revise yet.");
      setView("home");
      return;
    }
    launchQuiz(w, "learn", "Incorrect Questions Revision");
  };

  const pickOption = (k) => {
    if (!session) return;
    if (session.mode !== "exam" && session.ans[session.i] !== null) return;
    const nextAns = session.ans.map((v, idx) => (idx === session.i ? k : v));
    if (session.mode !== "exam") {
      recordQuestion(session.l[session.i], k === session.l[session.i].a);
    }
    setSession({ ...session, ans: nextAns });
  };

  const goQuestion = (j) => {
    if (!session || j < 0 || j >= session.l.length) return;
    setSession({ ...session, i: j });
  };

  const toggleMark = () => {
    if (!session) return;
    const nextMk = session.mk.map((v, idx) => (idx === session.i ? !v : v));
    setSession({ ...session, mk: nextMk });
  };

  const handleAddCustomTopic = () => {
    const val = customTopicInput.trim();
    if (!val) return;
    if (!customTopics.includes(val) && !availableTopics.includes(val)) {
      setCustomTopics((prev) => [...prev, val]);
    }
    if (!selectedTopics.includes(val)) {
      setSelectedTopics((prev) => [...prev, val]);
    }
    setCustomTopicInput("");
  };

  const statsSnapshot = (() => {
    const st = ld("mm_st", {});
    const hist = ld("mm_h", []);
    const bySub = { AR: [0, 0], AL: [0, 0], GE: [0, 0], TR: [0, 0], ST: [0, 0] };
    const rows = Object.entries(st)
      .map(([k, v]) => [k.split("|"), v, getLevel(v)])
      .sort((a, b) => a[2] - b[2]);
    rows.forEach(([parts, v]) => {
      if (bySub[parts[0]]) {
        bySub[parts[0]][0] += v[0];
        bySub[parts[0]][1] += v[1];
      }
    });
    const totalAttempts = Object.values(bySub).reduce((acc, v) => acc + v[0], 0);
    const totalCorrect = Object.values(bySub).reduce((acc, v) => acc + v[1], 0);
    return { hist, bySub, rows, totalAttempts, totalCorrect };
  })();

  const activeItem = session ? session.l[session.i] : null;
  const activeSelection = session ? session.ans[session.i] : null;

  return (
    <div className="mm-root">
      <div className="mm-app">
        <div className="mm-topbar">
          <div className="mm-topbar-links">
            <Link to="/students" className="mm-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/science-mastery" className="mm-back-link">
              Science Mastery (PCB OMR) →
            </Link>
            <Link to="/math-worksheet-generator" className="mm-back-link">
              Printable OMR Worksheet →
            </Link>
          </div>
          <span className="mm-pill">Free Student Tool · Classes 1–12</span>
        </div>

        {view === "home" && (
          <>
            <h1>MATHEMATICS MASTERY</h1>
            <p className="mm-sub">
              State &amp; Board-aligned Maths OMR practice &amp; custom Self-Test Creator with instant step-by-step solutions and timed exams.
            </p>

            {/* Subject / Branch Cards */}
            <div className="mm-branch-grid">
              {Object.entries(BRANCHES).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`mm-sc ${sub === key ? "on" : ""}`}
                  onClick={() => {
                    setSub(key);
                    setSelectedChapters([]);
                    setSelectedTopics([]);
                    setMsg("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mm-card">
              <div className="mm-grid">
                <div>
                  <label htmlFor="mm-board">State / Education Board</label>
                  <select
                    id="mm-board"
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                  >
                    {STATE_BOARDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mm-cls">Class</label>
                  <select
                    id="mm-cls"
                    value={cls}
                    onChange={(e) => {
                      setCls(Number(e.target.value));
                      setSelectedChapters([]);
                      setSelectedTopics([]);
                      setMsg("");
                    }}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((v) => (
                      <option key={v} value={v}>
                        Class {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mm-state-note">
                <b>{boardObj.name}:</b> {boardObj.note}
              </div>

              {/* Chapters Multi-Select */}
              <div className="mm-sec-head">
                <label>Chapters (none selected = all Class {cls} chapters)</label>
                <div className="mm-mini-actions">
                  <button
                    type="button"
                    className="mm-chip-sm"
                    onClick={() => setSelectedChapters(availableChapters)}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="mm-chip-sm"
                    onClick={() => {
                      setSelectedChapters([]);
                      setSelectedTopics([]);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="mm-chips">
                {availableChapters.map((ch) => {
                  const active = selectedChapters.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      className={`mm-chip ${active ? "on" : ""}`}
                      onClick={() => {
                        setSelectedChapters((prev) =>
                          prev.includes(ch)
                            ? prev.filter((x) => x !== ch)
                            : [...prev, ch]
                        );
                        setSelectedTopics([]);
                      }}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>

              {/* Chosen Topics Multi-Select (Self-Test Topic Picker) */}
              <div className="mm-sec-head">
                <label>
                  Chosen Topics ({selectedTopics.length || "All"} selected for practice / self-test)
                </label>
                <div className="mm-mini-actions">
                  <button
                    type="button"
                    className="mm-chip-sm"
                    onClick={() => setSelectedTopics(availableTopics)}
                  >
                    Select all topics
                  </button>
                  <button
                    type="button"
                    className="mm-chip-sm"
                    onClick={() => setSelectedTopics([])}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="mm-chips">
                {availableTopics.map((tp) => {
                  const active = selectedTopics.includes(tp);
                  return (
                    <button
                      key={tp}
                      type="button"
                      className={`mm-chip ${active ? "on" : ""}`}
                      onClick={() =>
                        setSelectedTopics((prev) =>
                          prev.includes(tp)
                            ? prev.filter((x) => x !== tp)
                            : [...prev, tp]
                        )
                      }
                    >
                      {tp}
                    </button>
                  );
                })}
              </div>

              <div className="mm-custom-row">
                <input
                  type="text"
                  aria-label="Add custom maths topic"
                  placeholder="Add custom topic (e.g. Bayes theorem, Linear equations)..."
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomTopic();
                    }
                  }}
                />
                <button type="button" onClick={handleAddCustomTopic}>
                  + Add topic
                </button>
              </div>
            </div>

            {/* Self-Test Creator & Practice Mode Controls */}
            <div className="mm-card">
              <div className="mm-sec-head" style={{ marginTop: 0, marginBottom: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "18px" }}>
                  Practice &amp; Self-Test Creator Settings
                </h2>
                <div className="mm-chips" style={{ marginTop: 0 }}>
                  {[
                    { label: "Foundation", d: 1, mpq: 1, neg: 0 },
                    { label: "Average / Board", d: 2, mpq: 1, neg: 0 },
                    { label: "Above Average", d: 3, mpq: 2, neg: 0 },
                    { label: "Competitive / JEE-Olympiad", d: 5, mpq: 4, neg: 1 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className={`mm-chip-sm ${diff === preset.d ? "on" : ""}`}
                      style={
                        diff === preset.d
                          ? { background: "var(--mm-p)", color: "#fff" }
                          : undefined
                      }
                      onClick={() => {
                        setDiff(preset.d);
                        setMarksPerQ(preset.mpq);
                        setNegMark(preset.neg);
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mm-grid">
                <div>
                  <label htmlFor="mm-mode">Practice mode</label>
                  <select
                    id="mm-mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                  >
                    <option value="learn">Instant Learning (immediate solution after each OMR click)</option>
                    <option value="exam">Timed Self-Test / Exam Simulation (OMR palette + countdown)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mm-title">Self-test title (optional)</label>
                  <input
                    id="mm-title"
                    type="text"
                    placeholder="e.g. Unit Test 1 – Quadratic & Triangles"
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="mm-grid-3">
                <div>
                  <label htmlFor="mm-n">Questions</label>
                  <select
                    id="mm-n"
                    value={nCount}
                    onChange={(e) => setNCount(Number(e.target.value))}
                  >
                    {[5, 10, 15, 20, 25, 30, 50, 100].map((v) => (
                      <option key={v} value={v}>
                        {v} questions
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mm-diff">Difficulty</label>
                  <select
                    id="mm-diff"
                    value={diff}
                    onChange={(e) => setDiff(Number(e.target.value))}
                  >
                    <option value={0}>Mixed (All Levels)</option>
                    <option value={1}>Foundation / Support</option>
                    <option value={2}>Average / Board Standard</option>
                    <option value={3}>Above Average / Intermediate</option>
                    <option value={4}>Difficult / HOTS</option>
                    <option value={5}>Competitive (JEE / NDA / Olympiad)</option>
                    <option value={9}>Progressive (Easy → Competitive)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mm-mins">Duration timer (minutes)</label>
                  <input
                    id="mm-mins"
                    type="number"
                    min={1}
                    max={180}
                    value={mins}
                    onChange={(e) => setMins(Number(e.target.value) || 15)}
                  />
                </div>
              </div>

              <div className="mm-grid">
                <div>
                  <label htmlFor="mm-mpq">Marks per correct answer</label>
                  <select
                    id="mm-mpq"
                    value={marksPerQ}
                    onChange={(e) => setMarksPerQ(Number(e.target.value))}
                  >
                    {[1, 2, 4].map((v) => (
                      <option key={v} value={v}>
                        +{v} mark{v > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mm-neg">Negative marking (wrong answer)</label>
                  <select
                    id="mm-neg"
                    value={negMark}
                    onChange={(e) => setNegMark(Number(e.target.value))}
                  >
                    <option value={0}>No negative marking (0)</option>
                    <option value={0.25}>-0.25 mark</option>
                    <option value={1}>-1 mark</option>
                  </select>
                </div>
              </div>
            </div>

            {msg && <p className="mm-msg">{msg}</p>}

            <div className="mm-row">
              <button
                type="button"
                className="mm-pri"
                onClick={() => handleStartStandard()}
              >
                Start Practice
              </button>
              <button
                type="button"
                className="mm-teal"
                onClick={() => handleStartStandard("exam")}
              >
                Launch Timed Self-Test ({mins}m)
              </button>
              <button type="button" onClick={handleWeak}>
                Practise My Weak Areas
              </button>
              <button type="button" onClick={handleWrong}>
                Revise Incorrect Questions
              </button>
              <button type="button" onClick={() => setView("dash")}>
                My Performance
              </button>
            </div>
          </>
        )}

        {view === "quiz" && session && activeItem && (
          <>
            <div className="mm-bar">
              <div>
                <b>
                  Q{session.i + 1}/{session.l.length}
                </b>{" "}
                <small style={{ color: "var(--mm-m)" }}>
                  · {session.board} · Class {session.cls}
                </small>
              </div>
              {secondsLeft !== null && (
                <span className={`mm-timer ${secondsLeft <= 60 ? "low" : ""}`}>
                  ⏱ {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, "0")} left
                </span>
              )}
              <small>
                {BRANCHES[activeItem.q.sub] || "Mathematics"} · {activeItem.q.topic}
              </small>
            </div>

            <div className="mm-card">
              <div style={{ fontSize: "12.5px", color: "var(--mm-m)", marginBottom: "6px" }}>
                {session.title} · +{session.marksPerQ} mark
                {session.negMark ? ` · -${session.negMark} negative` : ""}
              </div>
              <h3 style={{ marginTop: 0 }}>{activeItem.q.q}</h3>

              {activeItem.o.map((optIdx, k) => {
                let clsName = "mm-opt";
                if (activeSelection !== null) {
                  if (session.mode !== "exam") {
                    if (k === activeItem.a) clsName += " ok";
                    else if (k === activeSelection) clsName += " no";
                  } else if (k === activeSelection) {
                    clsName += " sel";
                  }
                }
                return (
                  <button
                    key={k}
                    type="button"
                    className={clsName}
                    onClick={() => pickOption(k)}
                  >
                    <b>{LETTERS[k]}</b>
                    <span>{activeItem.q.o[optIdx]}</span>
                  </button>
                );
              })}

              {activeSelection !== null && session.mode !== "exam" && (
                <div
                  className={`mm-fb ${
                    activeSelection === activeItem.a ? "ok" : "no"
                  }`}
                >
                  <b>
                    {activeSelection === activeItem.a
                      ? "Correct Answer!"
                      : "Incorrect Answer."}
                  </b>
                  <br />
                  Correct Answer:{" "}
                  <b>
                    {LETTERS[activeItem.a]}. {activeItem.q.o[activeItem.q.a]}
                  </b>
                  {activeItem.q.formula && (
                    <div className="mm-tip">
                      <b>Formula / Rule:</b> {activeItem.q.formula}
                    </div>
                  )}
                  {Array.isArray(activeItem.q.steps) &&
                    activeItem.q.steps.length > 0 && (
                      <>
                        <div className="mm-tip">
                          <b>Worked Solution:</b>
                        </div>
                        <ol className="mm-steps">
                          {activeItem.q.steps.map((stLine, idx) => (
                            <li key={idx}>{stLine}</li>
                          ))}
                        </ol>
                      </>
                    )}
                  {activeItem.q.mistake && (
                    <div className="mm-tip">
                      <b>Watch out:</b> {activeItem.q.mistake}
                    </div>
                  )}
                </div>
              )}
            </div>

            {session.mode === "exam" ? (
              <>
                <div className="mm-pal">
                  {session.l.map((item, j) => {
                    const clsList = ["mm-pb"];
                    if (j === session.i) clsList.push("cur");
                    if (session.ans[j] !== null) clsList.push("an");
                    if (session.mk[j]) clsList.push("mk");
                    return (
                      <button
                        key={item.q.id}
                        type="button"
                        className={clsList.join(" ")}
                        onClick={() => goQuestion(j)}
                      >
                        {j + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="mm-row">
                  <button
                    type="button"
                    onClick={() => goQuestion(session.i - 1)}
                    disabled={session.i === 0}
                  >
                    ◀ Prev
                  </button>
                  <button type="button" onClick={toggleMark}>
                    {session.mk[session.i] ? "Unmark" : "Mark for review"}
                  </button>
                  <button
                    type="button"
                    onClick={() => goQuestion(session.i + 1)}
                    disabled={session.i === session.l.length - 1}
                  >
                    Next ▶
                  </button>
                  <button
                    type="button"
                    className="mm-pri"
                    onClick={() => finishQuiz(session)}
                  >
                    Submit ({session.ans.filter((a) => a === null).length}{" "}
                    unanswered)
                  </button>
                </div>
              </>
            ) : (
              <div className="mm-row">
                {activeSelection !== null ? (
                  <button
                    type="button"
                    className="mm-pri"
                    onClick={() => {
                      if (session.i === session.l.length - 1) {
                        finishQuiz(session);
                      } else {
                        goQuestion(session.i + 1);
                      }
                    }}
                  >
                    {session.i === session.l.length - 1
                      ? "Finish"
                      : "Next Question"}
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => finishQuiz(session)}>
                  End practice
                </button>
              </div>
            )}
          </>
        )}

        {view === "result" && session && (
          <>
            <h2>Results</h2>
            {(() => {
              const items = session.l;
              const n = items.length;
              const att = session.ans.filter((a) => a !== null).length;
              const corr = items.filter((x, i) => session.ans[i] === x.a).length;
              const wrongCount = att - corr;
              const netScore = Number(
                (corr * session.marksPerQ - wrongCount * session.negMark).toFixed(2)
              );
              const maxScore = n * session.marksPerQ;
              const acc = att ? Math.round((corr / att) * 100) : 0;

              return (
                <>
                  <div className="mm-card">
                    <div style={{ fontSize: "13px", color: "var(--mm-m)", marginBottom: "8px" }}>
                      {session.title} · {session.board} · Class {session.cls}
                    </div>
                    <div className="mm-stat-grid">
                      {[
                        ["Score", `${netScore}/${maxScore}`],
                        ["Attempted", `${att}/${n}`],
                        ["Correct", corr],
                        ["Incorrect", wrongCount],
                        ["Accuracy", `${acc}%`],
                        [
                          "Time taken",
                          `${Math.floor(resultTimeSec / 60)}m ${
                            resultTimeSec % 60
                          }s`,
                        ],
                      ].map(([label, val]) => (
                        <div key={label}>
                          <small>{label}</small>
                          <br />
                          <b>{val}</b>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mm-card">
                    <h4 style={{ marginTop: 0 }}>Branch-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => BRANCHES[q.sub] || "Mathematics"}
                    />
                    <h4>Chapter-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => q.ch}
                    />
                    <h4>Topic-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => q.topic}
                    />
                    <h4>Difficulty-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => `Level ${q.d}`}
                    />
                  </div>

                  <h3>Answer &amp; Solution Review</h3>
                  {items.map((x, idx) => {
                    const s = session.ans[idx];
                    const q = x.q;
                    return (
                      <div key={q.id} className="mm-card">
                        <small>
                          {BRANCHES[q.sub] || "Mathematics"} › {q.ch} › {q.topic}
                        </small>
                        <p>
                          {idx + 1}. {q.q}
                        </p>
                        <p>
                          Your answer:{" "}
                          <b>
                            {s === null
                              ? "Not attempted"
                              : `${LETTERS[s]}. ${q.o[x.o[s]]}`}
                          </b>{" "}
                          {s === x.a ? "✅" : "❌"}
                          <br />
                          Correct answer:{" "}
                          <b>
                            {LETTERS[x.a]}. {q.o[q.a]}
                          </b>
                        </p>
                        {q.formula && (
                          <div className="mm-tip">
                            <b>Formula:</b> {q.formula}
                          </div>
                        )}
                        {Array.isArray(q.steps) && q.steps.length > 0 && (
                          <ol className="mm-steps">
                            {q.steps.map((stLine, sIdx) => (
                              <li key={sIdx}>{stLine}</li>
                            ))}
                          </ol>
                        )}
                      </div>
                    );
                  })}

                  <div className="mm-row">
                    <button
                      type="button"
                      className="mm-pri"
                      onClick={() => setView("home")}
                    >
                      New Self-Test / Practice
                    </button>
                    <button type="button" onClick={() => setView("dash")}>
                      My Performance
                    </button>
                  </div>
                </>
              );
            })()}
          </>
        )}

        {view === "dash" && (
          <>
            <h2>My Performance</h2>
            <div className="mm-card">
              <div className="mm-stat-grid">
                <div>
                  <small>Tests completed</small>
                  <br />
                  <b>{statsSnapshot.hist.length}</b>
                </div>
                <div>
                  <small>Questions attempted</small>
                  <br />
                  <b>{statsSnapshot.totalAttempts}</b>
                </div>
                <div>
                  <small>Overall accuracy</small>
                  <br />
                  <b>
                    {statsSnapshot.totalAttempts
                      ? Math.round(
                          (statsSnapshot.totalCorrect /
                            statsSnapshot.totalAttempts) *
                            100
                        )
                      : 0}
                    %
                  </b>
                </div>
              </div>
            </div>

            <div className="mm-card">
              <h4 style={{ marginTop: 0 }}>Subject / Branch accuracy</h4>
              {Object.entries(statsSnapshot.bySub).map(([sKey, v]) => (
                <BarRow
                  key={sKey}
                  label={BRANCHES[sKey]}
                  total={v[0]}
                  correct={v[1]}
                />
              ))}
            </div>

            <div className="mm-card">
              <h4 style={{ marginTop: 0 }}>Topic mastery (weakest first)</h4>
              {statsSnapshot.rows.length ? (
                statsSnapshot.rows.map(([parts, v, lv], idx) => (
                  <div key={`${parts.join("|")}-${idx}`} className="mm-br">
                    <span>
                      {parts[2]} <small>({BRANCHES[parts[0]] || "Maths"})</small>
                    </span>
                    <em>
                      {v[1]}/{v[0]} · {LV[lv]}
                    </em>
                  </div>
                ))
              ) : (
                <small>Practise to start tracking Maths topic mastery.</small>
              )}
            </div>

            <div className="mm-card">
              <h4 style={{ marginTop: 0 }}>Recent sessions</h4>
              {statsSnapshot.hist.length ? (
                statsSnapshot.hist
                  .slice(-5)
                  .reverse()
                  .map((x, idx) => (
                    <div key={`${x.d}-${idx}`} className="mm-br">
                      <span>
                        {new Date(x.d).toLocaleDateString()} · {x.title || `Class ${x.cls}`}
                      </span>
                      <em>
                        {x.c}/{x.n} correct
                      </em>
                    </div>
                  ))
              ) : (
                <small>No sessions yet.</small>
              )}
            </div>

            <div className="mm-row">
              <button
                type="button"
                className="mm-pri"
                onClick={() => setView("home")}
              >
                Continue Learning
              </button>
              <button type="button" onClick={handleWeak}>
                Practise My Weak Areas
              </button>
              <button type="button" onClick={handleWrong}>
                Revise Incorrect Questions
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
