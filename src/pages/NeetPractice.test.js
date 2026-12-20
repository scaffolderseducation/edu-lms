import { render, screen, fireEvent } from "@testing-library/react";
import {
  NEET_UNITS,
  NEET_50_TESTS,
  STATIC_NEET_BANK,
  buildNeetPracticeTest,
} from "../data/neetPracticeEngine";
import NeetPractice from "./NeetPractice";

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

test("covers all 50 NMC/NTA NEET UG units (Physics 20, Chemistry 20, Biology 10) with static bank coverage", () => {
  expect(NEET_UNITS.length).toBe(50);
  expect(NEET_UNITS.filter((u) => u.s === "Physics").length).toBe(20);
  expect(NEET_UNITS.filter((u) => u.s === "Chemistry").length).toBe(20);
  expect(NEET_UNITS.filter((u) => u.s === "Biology").length).toBe(10);

  const bankUnits = new Set(STATIC_NEET_BANK.map((q) => q.unitId));
  NEET_UNITS.forEach((u) => {
    expect(bankUnits.has(u.id)).toBe(true);
  });
});

test("generates 50 distinct daily practice tests with valid options and explanations", () => {
  expect(NEET_50_TESTS.length).toBe(50);

  const firstQuestionIdsPerDay = [];
  NEET_50_TESTS.forEach((testCfg) => {
    const built = buildNeetPracticeTest({
      subject: testCfg.subject,
      unitId: testCfg.subject === "All" ? "ALL" : testCfg.focusUnit.id,
      count: testCfg.recommendedCount,
      seed: testCfg.seed,
      padSameSubject: true,
    });

    expect(built.questions.length).toBe(20);
    built.questions.forEach((q) => {
      expect(q.o.length).toBe(4);
      expect(q.a).toBeGreaterThanOrEqual(0);
      expect(q.a).toBeLessThan(4);
      expect(q.sol).toBeTruthy();
    });
    firstQuestionIdsPerDay.push(built.questions.map((x) => x.id).join(","));
  });

  // Verify the 50 tests produce varied question sequences
  expect(new Set(firstQuestionIdsPerDay).size).toBeGreaterThan(25);
});

test("NeetPractice UI shows prominent practice-only disclaimer, 50 tests, custom generator, and instant NCERT feedback", () => {
  render(<NeetPractice />);

  expect(
    screen.getByText(/Important Educational Disclaimer \(Practice Purpose Only\)/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/neet\.nta\.nic\.in/i)).toBeInTheDocument();

  // Check Syllabus tab lists all 50 units
  fireEvent.click(
    screen.getByRole("button", { name: /Complete 50-Unit NMC Syllabus Map/i })
  );
  expect(screen.getByText(/Experimental Skills \(Physics Practicals\)/i)).toBeInTheDocument();
  expect(screen.getByText(/Biotechnology and Its Applications/i)).toBeInTheDocument();

  // Switch back to 50 Daily Tests and launch Test #1
  fireEvent.click(
    screen.getByRole("button", { name: /50 Daily Practice Tests/i })
  );
  fireEvent.click(screen.getByRole("button", { name: /^Start Test #1 →$/i }));

  expect(screen.getByText(/Question 1 of 20/i)).toBeInTheDocument();
  expect(screen.getByText(/For educational practice only/i)).toBeInTheDocument();

  // Pick option A and verify Learning Mode NCERT Explanation opens
  const optionButtons = screen
    .getAllByRole("button")
    .filter((b) => /^[A-D]\./.test(b.textContent || ""));
  fireEvent.click(optionButtons[0]);
  fireEvent.click(
    screen.getByRole("button", { name: /Check Answer & Read NCERT Explanation/i })
  );
  expect(screen.getByText(/Practice Notice:/i)).toBeInTheDocument();
});
