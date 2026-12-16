import { render, screen, fireEvent } from "@testing-library/react";
import MathWorksheetGenerator from "./MathWorksheetGenerator";
import LessonPlanGenerator from "./LessonPlanGenerator";
import SainikSchoolMastery from "./SainikSchoolMastery";
import HomePage from "./HomePage";

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: () => ({ search: "", pathname: "/" }),
  }),
  { virtual: true }
);

jest.mock("jspdf", () => ({
  jsPDF: jest.fn().mockImplementation(() => ({
    internal: { pageSize: { getWidth: () => 595, getHeight: () => 842 } },
    setFont: jest.fn(),
    setFontSize: jest.fn(),
    setTextColor: jest.fn(),
    setDrawColor: jest.fn(),
    text: jest.fn(),
    line: jest.fn(),
    addPage: jest.fn(),
    splitTextToSize: (txt) => [String(txt)],
    getNumberOfPages: () => 1,
    setPage: jest.fn(),
    output: () => new Blob(["pdf"], { type: "application/pdf" }),
  })),
}));

beforeEach(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

test("MathWorksheetGenerator generates verified worksheet and switches between student and teacher copies", () => {
  render(<MathWorksheetGenerator />);

  fireEvent.click(
    screen.getByRole("button", { name: /Generate mathematics worksheet/i })
  );

  expect(
    screen.getByText(/Independent re-solve agreed on every question/i)
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Grade 6 Mathematics Worksheet/i)
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole("button", { name: /Teacher copy \+ answer key/i })
  );
  expect(screen.getAllByText(/Answer:/i).length).toBeGreaterThan(0);
});

test("LessonPlanGenerator validates inputs and generates exact-duration lesson plan", () => {
  render(<LessonPlanGenerator />);

  fireEvent.click(screen.getByRole("button", { name: /Generate Lesson Plan/i }));
  expect(
    screen.getByText(/Fill in subject, topic and class\/grade/i)
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/Subject/i), {
    target: { value: "Mathematics" },
  });
  fireEvent.change(screen.getByLabelText(/Topic/i), {
    target: { value: "Quadratic equations" },
  });
  fireEvent.change(screen.getByLabelText(/Class \/ Grade/i), {
    target: { value: "Class 10" },
  });

  fireEvent.click(screen.getByRole("button", { name: /Generate Lesson Plan/i }));

  expect(screen.getByText(/Lesson plan ready below/i)).toBeInTheDocument();
  expect(
    screen.getByText(/Lesson plan: Quadratic equations/i)
  ).toBeInTheDocument();
  expect(
    screen.getByText(/E\. Detailed teaching timeline/i)
  ).toBeInTheDocument();
});

test("HomePage search surfaces Math Worksheet Generator and Lesson Plan Generator", () => {
  render(<HomePage />);
  const searchInput = screen.getByPlaceholderText(
    /Search courses, CTET topics/i
  );

  fireEvent.change(searchInput, { target: { value: "worksheet" } });
  expect(
    screen.getByRole("link", { name: /Open Math Worksheet Generator/i })
  ).toHaveAttribute("href", "/math-worksheet-generator");

  fireEvent.change(searchInput, { target: { value: "lesson plan" } });
  expect(
    screen.getByRole("link", { name: /Open Lesson Plan Generator/i })
  ).toHaveAttribute("href", "/lesson-plan-generator");

  fireEvent.change(searchInput, { target: { value: "omr" } });
  expect(
    screen.getByRole("link", { name: /Open Sainik School Mastery/i })
  ).toHaveAttribute("href", "/sainik-school-mastery");
});

test("SainikSchoolMastery creates Class VI/IX OMR worksheet, confirms submit, and shows solutions", () => {
  render(<SainikSchoolMastery />);

  // Switch to Class IX and verify Pythagoras Theorem appears in topics
  fireEvent.change(screen.getByLabelText(/Admission target/i), {
    target: { value: "Class IX" },
  });
  expect(screen.getByRole("option", { name: "Pythagoras Theorem" })).toBeInTheDocument();

  // Create 5-question worksheet
  fireEvent.change(screen.getByLabelText(/Questions/i), {
    target: { value: "5" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Create worksheet/i }));

  expect(screen.getByText(/Class IX Mathematics worksheet/i)).toBeInTheDocument();

  // First click arms confirmation; second click submits
  const submitBtn = screen.getByRole("button", { name: /Submit answers/i });
  fireEvent.click(submitBtn);
  expect(
    screen.getByRole("button", { name: /Press again to confirm/i })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Press again to confirm/i }));
  expect(screen.getByText(/Your result/i)).toBeInTheDocument();
  expect(screen.getByText(/accuracy/i)).toBeInTheDocument();
});
