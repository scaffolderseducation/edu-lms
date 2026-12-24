/**
 * Comprehensive NCERT / CBSE / ICSE Mathematics Topics for Every Grade (1–12)
 * Shared by both MathWorksheetGenerator (OMR) and TeacherMathWorksheetGenerator.
 */
export const MATH_TOPICS_BY_GRADE = {
  1: [
    "Numbers 1 to 100",
    "Place value (Tens and Ones)",
    "Addition",
    "Subtraction",
    "Shapes and patterns",
    "Measurement (Length, Weight)",
    "Time",
    "Money",
    "Data handling",
  ],
  2: [
    "Numbers and place value",
    "Addition and subtraction",
    "Skip counting and patterns",
    "Multiplication basics",
    "Equal sharing (Division basics)",
    "Shapes and lines",
    "Measurement",
    "Time and calendar",
    "Money",
    "Data handling",
  ],
  3: [
    "Place value (up to 1000)",
    "Addition and subtraction",
    "Multiplication",
    "Division",
    "Fractions",
    "Shapes and patterns",
    "Measurement (Length, Mass, Capacity)",
    "Time and calendar",
    "Money",
    "Data handling",
  ],
  4: [
    "Large numbers and place value",
    "Addition and subtraction",
    "Multiplication and division",
    "Factors and multiples",
    "Fractions",
    "Decimals basics",
    "Perimeter and area",
    "Angles and shapes",
    "Symmetry and patterns",
    "Time and money",
    "Data handling",
  ],
  5: [
    "Large numbers",
    "Operations on large numbers",
    "Factors and multiples (HCF and LCM)",
    "Fractions",
    "Decimals",
    "Percentage basics",
    "Perimeter and area",
    "Volume basics",
    "Angles and triangles",
    "Symmetry and patterns",
    "Time and money",
    "Data handling",
  ],
  6: [
    "Knowing our numbers",
    "Whole numbers",
    "Factors and multiples (HCF and LCM)",
    "Integers",
    "Fractions",
    "Decimals",
    "Ratio and proportion",
    "Basic algebraic expressions",
    "Basic geometrical ideas",
    "Perimeter and area (Mensuration)",
    "Symmetry",
    "Data handling",
  ],
  7: [
    "Integers",
    "Fractions and decimals",
    "Data handling",
    "Simple equations (Linear equations)",
    "Lines and angles",
    "Triangles and its properties",
    "Comparing quantities",
    "Ratio and proportion",
    "Percentage",
    "Profit and loss",
    "Simple interest",
    "Rational numbers",
    "Perimeter and area (Mensuration)",
    "Algebraic expressions",
    "Exponents and powers",
    "Symmetry",
    "Probability",
  ],
  8: [
    "Rational numbers",
    "Linear equations in one variable",
    "Quadrilaterals",
    "Data handling",
    "Probability",
    "Squares and square roots",
    "Cubes and cube roots",
    "Comparing quantities",
    "Percentage and compound interest",
    "Algebraic expressions and identities",
    "Mensuration",
    "Exponents and powers",
    "Direct and inverse proportion",
    "Factorisation",
    "Introduction to graphs",
  ],
  9: [
    "Number systems (Real numbers)",
    "Polynomials",
    "Coordinate geometry",
    "Linear equations in two variables",
    "Lines and angles",
    "Triangles",
    "Quadrilaterals",
    "Circles",
    "Heron's formula (Area)",
    "Surface areas and volumes",
    "Statistics",
    "Probability",
  ],
  10: [
    "Real numbers",
    "Polynomials",
    "Linear equations in two variables",
    "Quadratic equations",
    "Arithmetic progressions",
    "Similar triangles",
    "Coordinate geometry",
    "Trigonometry",
    "Heights and distances",
    "Circles",
    "Areas related to circles",
    "Surface areas and volumes",
    "Statistics",
    "Probability",
  ],
  11: [
    "Sets",
    "Relations and functions",
    "Trigonometric functions",
    "Complex numbers",
    "Linear inequalities",
    "Permutations and combinations",
    "Binomial theorem",
    "Sequences and series",
    "Straight lines",
    "Conic sections",
    "Three dimensional geometry",
    "Limits and derivatives",
    "Statistics",
    "Probability",
  ],
  12: [
    "Relations and functions",
    "Inverse trigonometric functions",
    "Matrices",
    "Determinants",
    "Continuity and differentiability",
    "Application of derivatives",
    "Integrals",
    "Application of integrals",
    "Differential equations",
    "Vectors and 3D geometry",
    "Linear programming",
    "Conditional probability and Bayes theorem",
  ],
};

export function getTopicsForGrade(gradeNum) {
  const g = Math.max(1, Math.min(12, Number(gradeNum) || 6));
  return MATH_TOPICS_BY_GRADE[g] || MATH_TOPICS_BY_GRADE[6];
}

export function toggleTopicInList(currentTopicStr, clickedTopic) {
  const parts = String(currentTopicStr || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const existsIdx = parts.findIndex(
    (p) => p.toLowerCase() === clickedTopic.toLowerCase()
  );
  if (existsIdx >= 0) {
    const next = parts.filter((_, idx) => idx !== existsIdx);
    return next.join(", ");
  }
  return [...parts, clickedTopic].join(", ");
}

export function isTopicSelected(currentTopicStr, candidate) {
  const parts = String(currentTopicStr || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return parts.includes(String(candidate || "").trim().toLowerCase());
}
