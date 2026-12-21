import { render, screen, fireEvent } from "@testing-library/react";
import {
  JEE_2027_UNITS,
  JEE_30_CBTS,
  JEE_2026_PYQ_WEIGHTAGE,
  buildJeeMasterPool,
  buildFull3HourCbtPaper,
  buildJeeCustomSession,
} from "../data/jeePracticeEngine";
import JeeMainsPractice from "./JeeMainsPractice";

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  }),
  { virtual: true }
);

beforeEach(() => {
  localStorage.clear();
});

test("covers all 54 JEE (Main) 2027 Paper 1 units (Maths 14, Physics 20, Chemistry 20)", () => {
  expect(JEE_2027_UNITS.length).toBe(54);
  expect(JEE_2027_UNITS.filter((u) => u.s === "Mathematics").length).toBe(14);
  expect(JEE_2027_UNITS.filter((u) => u.s === "Physics").length).toBe(20);
  expect(JEE_2027_UNITS.filter((u) => u.s === "Chemistry").length).toBe(20);

  const pool = buildJeeMasterPool(12345);
  const unitSet = new Set(pool.map((q) => q.unitId).filter(Boolean));
  JEE_2027_UNITS.forEach((u) => {
    expect(unitSet.has(u.id)).toBe(true);
  });
});

test("builds authentic 75-question (300 marks) 3-hour Paper 1 CBT with 20 MCQ + 5 Numerical per subject", () => {
  const cbt = buildFull3HourCbtPaper(987654);
  expect(cbt.length).toBe(75);

  ["Mathematics", "Physics", "Chemistry"].forEach((sub) => {
    const items = cbt.filter((q) => q.s === sub);
    expect(items.length).toBe(25);
    expect(items.filter((q) => q.t === "mcq").length).toBe(20);
    expect(items.filter((q) => q.t === "num").length).toBe(5);
  });

  cbt.forEach((q) => {
    expect(q.sol).toBeTruthy();
    if (q.t === "mcq") {
      expect(q.o.length).toBe(4);
      expect(q.a).toBeGreaterThanOrEqual(0);
      expect(q.a).toBeLessThan(4);
    } else {
      expect(typeof q.a).toBe("number");
    }
  });
});

test("custom JEE unit filter targets specific 2027 syllabus chapters cleanly", () => {
  const practicalPhysics = buildJeeCustomSession({
    subject: "Physics",
    unitId: "P20",
    count: 5,
    seed: 555,
  });
  expect(practicalPhysics.length).toBeGreaterThanOrEqual(1);
  expect(practicalPhysics[0].unitId).toBe("P20");
});

test("provides 30 distinct PYQ-weighted 3-hour mixed-subject CBTs (75 unique Qs / 300 marks each) and custom 2-subject mix", () => {
  expect(JEE_30_CBTS.length).toBe(30);

  // Verify exact uploaded 2026 Jan & April PYQ weightage sums per subject
  ["Mathematics", "Physics", "Chemistry"].forEach((sub) => {
    const data = JEE_2026_PYQ_WEIGHTAGE[sub];
    const janSum = data.chapters.reduce((acc, c) => acc + c.jan, 0);
    const aprSum = data.chapters.reduce((acc, c) => acc + c.apr, 0);
    expect(janSum).toBe(250);
    expect(aprSum).toBe(225);
  });

  const paperSignatures = [];
  JEE_30_CBTS.forEach((cbt) => {
    expect(cbt.questionCount).toBe(75);
    expect(cbt.maxMarks).toBe(300);
    expect(cbt.durationMinutes).toBe(180);

    const paper = buildFull3HourCbtPaper(cbt.seed, { subjects: cbt.subjects, usePyqWeightage: true });
    expect(paper.length).toBe(75);
    expect(paper.filter((q) => q.s === "Mathematics").length).toBe(25);
    expect(paper.filter((q) => q.s === "Physics").length).toBe(25);
    expect(paper.filter((q) => q.s === "Chemistry").length).toBe(25);

    // Zero duplicate prompts within any single 75-Q CBT
    const promptSet = new Set(paper.map((q) => `${q.s}::${q.q.trim().toLowerCase()}`));
    expect(promptSet.size).toBe(75);

    paperSignatures.push(paper.map((x) => `${x.id}:${x.q.slice(0, 24)}`).join("|"));
  });

  // Verify all 30 CBTs generate distinct papers
  expect(new Set(paperSignatures).size).toBe(30);

  // Verify mixed 2-subject 3-hour CBT (Maths + Physics)
  const mpPaper = buildFull3HourCbtPaper(424242, { subjects: ["Mathematics", "Physics"] });
  expect(mpPaper.length).toBe(75);
  expect(mpPaper.some((q) => q.s === "Mathematics")).toBe(true);
  expect(mpPaper.some((q) => q.s === "Physics")).toBe(true);
});

test("JeeMainsPractice launches 3-Hour CBT with NTA sections, submission dialog, feedback and solution key", () => {
  render(<JeeMainsPractice />);

  expect(
    screen.getByText(/JEE Mains Practice & 3-Hour 2027 Paper 1 CBT/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/30 Full-Syllabus Mixed 3-Hour CBTs \(CBT #1 – #30\)/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Start 3-Hr CBT #1 →$/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Start 3-Hr CBT #30 →$/i })).toBeInTheDocument();
  expect(screen.getByText(/jeemain\.nta\.nic\.in/i)).toBeInTheDocument();

  // Clicking launch before ack warns cleanly
  fireEvent.click(
    screen.getByRole("button", { name: /Launch Free 3-Hour Full CBT \(75 Qs\)/i })
  );
  expect(
    screen.getByText(/Please tick the acknowledgement checkbox above first\./i)
  ).toBeInTheDocument();

  // Accept disclaimer and launch 3-Hour Free CBT
  fireEvent.click(
    screen.getByLabelText(/I understand this tool is strictly for self-study and practice/i)
  );
  fireEvent.click(
    screen.getByRole("button", { name: /Launch Free 3-Hour Full CBT \(75 Qs\)/i })
  );

  expect(screen.getByText(/Q1 of 75\./i)).toBeInTheDocument();
  expect(screen.getByText(/Question Palette \(75 Qs\)/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Physics$/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Chemistry$/i })).toBeInTheDocument();

  // Answer Q1 and submit CBT to verify feedback & solution key
  const optButtons = screen
    .getAllByRole("button")
    .filter((b) => /^[A-D]\./.test(b.textContent || ""));
  fireEvent.click(optButtons[0]);

  fireEvent.click(screen.getByRole("button", { name: /Submit Test/i }));
  expect(screen.getByText(/Ready to Submit Exam\?/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Confirm Submit/i }));

  expect(screen.getByText(/CBT Feedback Report/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Subject-wise Breakdown/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Question review & Complete Answer Key/i })).toBeInTheDocument();
  expect(screen.getByText(/Practice Result Notice:/i)).toBeInTheDocument();
});
