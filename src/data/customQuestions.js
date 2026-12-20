/**
 * CENTRAL FUTURE CONTENT REGISTRY — Scaffolders Education
 * =======================================================
 * Add new MCQs / questions below anytime to expand the Mastery & OMR hubs
 * without modifying component or UI code. Questions added here automatically
 * flow into chapter/topic filters, OMR sheets, instant feedback, and analytics.
 */

/**
 * 1. EXTRA SCIENCE MASTERY QUESTIONS (Classes 3–12: Physics, Chemistry, Biology)
 * Format per entry:
 * {
 *   c: 11,                           // Class (3–12)
 *   s: "P",                          // Subject: "P" (Physics), "C" (Chemistry), "B" (Biology)
 *   h: "Gravitation",                // Chapter name
 *   p: "Kepler's laws",              // Topic name
 *   d: 3,                            // Difficulty: 1 (Beginner) to 5 (Competitive)
 *   q: "Question text here?",        // Prompt
 *   o: ["Opt A", "Opt B", "Opt C", "Opt D"], // 4 options
 *   a: 0,                            // Correct index (0..3)
 *   e: "Worked explanation here."    // Shown in instant feedback & answer review
 * }
 */
export const CUSTOM_SCIENCE_QUESTIONS = [];

/**
 * 2. EXTRA MATHEMATICS MASTERY QUESTIONS (Classes 1–12)
 * Format per entry:
 * {
 *   minC: 11,                        // Minimum Class (1–12)
 *   maxC: 12,                        // Maximum Class (1–12)
 *   sub: "TR",                       // Branch: "AR", "AL", "GE", "TR", "ST"
 *   ch: "Integrals",                 // Must match or extend CURRICULUM chapter name
 *   topic: "Definite integrals",     // Must match or extend topic name
 *   d: 4,                            // Difficulty: 1..5
 *   q: "Question text?",
 *   o: ["A", "B", "C", "D"],
 *   a: 1,                            // Correct index (0..3)
 *   formula: "Key formula / rule",
 *   steps: ["Step 1...", "Step 2..."],
 *   mistake: "Common student pitfall"
 * }
 */
export const CUSTOM_MATH_QUESTIONS = [];

/**
 * 3. EXTRA INDIAN G.K – OMR PRACTICE QUESTIONS
 * Format per entry:
 * {
 *   id: "custom-gk-1",
 *   c: "GEO",                        // Category: GEO, HIS, POL, CUL, SCI, ENV, ECO, SPO, AWD, MIS
 *   lv: 2,                           // Level: 1 (Classes 3-5) to 5 (Open Competition)
 *   d: 2,                            // Difficulty: 1..5
 *   q: "Question text?",
 *   o: ["Correct Option", "Distractor 1", "Distractor 2", "Distractor 3"], // 0th item is correct (auto-shuffled)
 *   e: "Detailed explanation.",
 *   f: "Quick remember fact."
 * }
 */
export const CUSTOM_GK_QUESTIONS = [];

/**
 * 4. EXTRA ENGLISH OMR COMPETITION MASTER QUESTIONS
 * Format per entry:
 * {
 *   topic: "Grammar",                // Matches EnglishOmrMaster topic options
 *   area: "Grammar",                 // "Grammar" | "Vocabulary" | "Reading" | "Verbal"
 *   minGrade: 9,                     // Recommended starting Grade (3–12)
 *   q: "Question text?",
 *   options: ["Opt A", "Opt B", "Opt C", "Opt D"],
 *   answer: 0,                       // Correct index (0..3)
 *   why: "Concise grammar/vocabulary rule explanation."
 * }
 */
export const CUSTOM_ENGLISH_QUESTIONS = [];

/**
 * 5. EXTRA JEE MAIN PRACTICE QUESTIONS (Paper 1: Mathematics, Physics, Chemistry)
 * Format for MCQ:
 * {
 *   id: "JEE-CUSTOM-1",
 *   s: "Physics",                    // "Mathematics" | "Physics" | "Chemistry"
 *   ch: "Rotational Motion",         // Chapter name
 *   t: "mcq",                        // "mcq"
 *   q: "Question text?",
 *   o: ["Opt A", "Opt B", "Opt C", "Opt D"],
 *   a: 0,                            // Correct index (0..3)
 *   sol: "Step-by-step worked solution."
 * }
 *
 * Format for Numerical Value question:
 * {
 *   id: "JEE-CUSTOM-2",
 *   s: "Mathematics",
 *   ch: "Differential Equations",
 *   t: "num",                        // "num"
 *   q: "Prompt ending with ____.",
 *   a: 12,                           // Exact numeric answer
 *   sol: "Step-by-step worked solution."
 * }
 */
export const CUSTOM_JEE_QUESTIONS = [];

/**
 * 6. EXTRA NEET (UG) PRACTICE QUESTIONS (Physics, Chemistry, Biology)
 * Format per entry:
 * {
 *   id: "NEET-CUSTOM-1",
 *   s: "Biology",                    // "Physics" | "Chemistry" | "Biology"
 *   unitId: "B5",                    // NMC Unit ID (P1..P20, C1..C20, B1..B10)
 *   ch: "Human Physiology",          // Chapter / Unit title
 *   q: "Question text?",
 *   o: ["Opt A", "Opt B", "Opt C", "Opt D"],
 *   a: 0,                            // Correct index (0..3)
 *   sol: "Detailed NCERT-aligned explanation."
 * }
 */
export const CUSTOM_NEET_QUESTIONS = [];
