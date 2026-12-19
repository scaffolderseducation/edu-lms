/**
 * CENTRAL FUTURE CONTENT REGISTRY — CAREER COMPASS (Scaffolders Education)
 * =========================================================================
 * Add new Career Clusters, Reasoning Check items, Tech Sub-domains, or
 * Student/Parent FAQs here without modifying UI code in CareerCompass.js.
 */

/**
 * 1. EXTRA CAREER CLUSTERS
 * Format:
 * {
 *   id: "aviation-defence",
 *   name: "Defence & Aviation",
 *   interests: ["I feel drawn to disciplined service and leadership", "I am curious about aircraft or maritime navigation"],
 *   worthExploring: "NDA Officer Cadets, Commercial Aviation, Coast Guard, Merchant Navy, Aerospace Ops",
 *   route: "PCM in Class 11–12 for NDA Air Force/Navy & Commercial Pilot; Any stream for NDA Army",
 *   entranceExams: ["UPSC NDA & NA", "CDS", "AFCAT", "DGCA Pilot Exams"],
 *   streamsAfter10: ["PCM (Physics + Chemistry + Maths) — strongly recommended", "Humanities (for NDA Army wing)"],
 *   miniProjects: ["Track physical fitness benchmarks & current affairs in Indian G.K OMR", "Solve NDA Maths & GAT timed papers"],
 *   scaffoldersTool: { label: "Indian G.K – OMR Practice", to: "/indian-gk" },
 *   fitProfile: { reasoningIndices: [0, 4], workStyle: [1, 0, 1, 1], values: ["Job security", "Helping people"] }
 * }
 */
export const CUSTOM_CAREER_CLUSTERS = [];

/**
 * 2. EXTRA REASONING & APTITUDE CHECK QUESTIONS
 * Format:
 * {
 *   q: "Question text?",
 *   options: ["Option A", "Option B", "Option C"],
 *   a: 1, // Correct index (0..2)
 *   why: "Short explanation shown in full report."
 * }
 */
export const CUSTOM_REASONING_QUESTIONS = [];

/**
 * 3. EXTRA DATA, AI & TECH CAREER GROUPS
 * Format:
 * {
 *   title: "Robotics & Embedded Systems",
 *   roles: "Robotics Engineer, Embedded Systems Developer, Mechatronics Specialist, Drone Systems Engineer"
 * }
 */
export const CUSTOM_TECH_GROUPS = [];

/**
 * 4. EXTRA STUDENT & PARENT GUIDANCE NOTES / FAQs
 * Format:
 * {
 *   q: "Question from a student or parent?",
 *   a: "Clear, balanced guidance answer."
 * }
 */
export const CUSTOM_CAREER_FAQS = [];
