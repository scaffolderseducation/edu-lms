import { render, screen, fireEvent } from "@testing-library/react";
import MathWorksheetGenerator from "./MathWorksheetGenerator";
import TeacherMathWorksheetGenerator from "./TeacherMathWorksheetGenerator";
import { MATH_TOPICS_BY_GRADE, getTopicsForGrade } from "../data/mathTopicsByGrade";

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

test("provides explicit topics for every single grade 1 through 12 including Grade 7", () => {
  for (let g = 1; g <= 12; g += 1) {
    expect(Array.isArray(MATH_TOPICS_BY_GRADE[g])).toBe(true);
    expect(getTopicsForGrade(g).length).toBeGreaterThanOrEqual(8);
  }
  const g7 = getTopicsForGrade(7);
  expect(g7).toContain("Integers");
  expect(g7).toContain("Symmetry");
  expect(g7).toContain("Simple interest");
});

test("MathWorksheetGenerator flashes clickable Grade 7 topics and includes Word (.doc) download buttons", () => {
  render(<MathWorksheetGenerator />);

  // Switch grade to Grade 7 -> topics must immediately flash as clickable pills
  fireEvent.change(screen.getByLabelText(/^Grade$/i), {
    target: { value: "Grade 7" },
  });
  expect(screen.getByText(/Topics for Grade 7/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /\+ Symmetry/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /\+ Simple interest/i })).toBeInTheDocument();

  // Click Symmetry chip and generate worksheet
  fireEvent.click(screen.getByRole("button", { name: /\+ Symmetry/i }));
  fireEvent.click(
    screen.getByRole("button", { name: /Generate OMR practice worksheet/i })
  );

  expect(
    screen.getByRole("button", { name: /^Download Word \(\.doc\)$/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /^Download Word \+ Key \(\.doc\)$/i })
  ).toBeInTheDocument();
});

test("TeacherMathWorksheetGenerator flashes clickable Grade 7 topics when Grade changes", () => {
  render(<TeacherMathWorksheetGenerator />);

  fireEvent.change(screen.getByLabelText(/^Grade$/i), {
    target: { value: "Grade 7" },
  });
  expect(screen.getByText(/Topics for Grade 7/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /\+ Comparing quantities/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /\+ Exponents and powers/i })).toBeInTheDocument();
});
