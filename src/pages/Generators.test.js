import { render, screen, fireEvent } from "@testing-library/react";
import MathWorksheetGenerator from "./MathWorksheetGenerator";
import TeacherMathWorksheetGenerator from "./TeacherMathWorksheetGenerator";
import LessonPlanGenerator from "./LessonPlanGenerator";
import SainikSchoolMastery from "./SainikSchoolMastery";
import MathLabGenerator from "./MathLabGenerator";
import EnglishOmrMaster from "./EnglishOmrMaster";
import MathBlueprintGenerator from "./MathBlueprintGenerator";
import IndianGkPractice from "./IndianGkPractice";
import ScienceMastery from "./ScienceMastery";
import MathMastery from "./MathMastery";
import JeeMainsPractice from "./JeeMainsPractice";
import CareerCompass from "./CareerCompass";
import { generateWorksheetLocally } from "../utils/mathWorksheetEngine";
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
  window.scrollTo = jest.fn();
});

test("MathWorksheetGenerator generates interactive OMR questions and shows immediate answer and result", () => {
  render(<MathWorksheetGenerator />);

  fireEvent.click(
    screen.getByRole("button", { name: /Generate OMR practice worksheet/i })
  );

  expect(
    screen.getByText(/Grade 6 Mathematics Worksheet.*\(OMR Practice\)/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/Answered 0 of 10/i)).toBeInTheDocument();

  // Click first OMR bubble and verify immediate worked answer & updated count
  const bubbles = document.querySelectorAll(".mwg-omr-opt");
  expect(bubbles.length).toBeGreaterThan(0);
  fireEvent.click(bubbles[0]);

  expect(screen.getByText(/Answered 1 of 10/i)).toBeInTheDocument();
  expect(screen.getByText(/Worked Solution:/i)).toBeInTheDocument();

  // Show full result summary
  fireEvent.click(
    screen.getByRole("button", { name: /Show Result Summary/i })
  );
  expect(screen.getByText(/Your OMR Result:/i)).toBeInTheDocument();
});

test("TeacherMathWorksheetGenerator renders QP placeholders, editable warning, and Teacher Answer Key", () => {
  render(<TeacherMathWorksheetGenerator />);

  fireEvent.click(
    screen.getByRole("button", { name: /Generate Teacher Worksheet/i })
  );

  expect(screen.getByText("[School Logo]")).toBeInTheDocument();
  expect(screen.getByText("[School Name]")).toBeInTheDocument();
  expect(
    screen.getByText(/Practice Worksheet \(2026–27\)/i)
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole("button", { name: /Teacher copy \+ answer key/i })
  );
  expect(screen.getAllByText(/Answer:/i).length).toBeGreaterThan(0);

  // Editable review warning can be cleared
  const warningInput = screen.getByLabelText(/Worksheet review warning/i);
  expect(warningInput.value).toMatch(/Teacher Review Notice/i);
  fireEvent.change(warningInput, { target: { value: "" } });
  expect(screen.queryByText(/Teacher Review Notice/i)).toBeNull();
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
    screen.getAllByRole("link", { name: /Open Math Worksheet Generator/i })[0]
  ).toHaveAttribute("href", "/math-worksheet-generator");
  expect(
    screen.getAllByRole("link", { name: /Open Teacher Worksheet Generator/i })[0]
  ).toHaveAttribute("href", "/teachers/worksheet-generator");

  fireEvent.change(searchInput, { target: { value: "lesson plan" } });
  expect(
    screen.getAllByRole("link", { name: /Open Lesson Plan Generator/i })[0]
  ).toHaveAttribute("href", "/lesson-plan-generator");

  fireEvent.change(searchInput, { target: { value: "omr" } });
  expect(
    screen.getAllByRole("link", { name: /Open Sainik School Mastery/i })[0]
  ).toHaveAttribute("href", "/sainik-school-mastery");

  fireEvent.change(searchInput, { target: { value: "olympiad" } });
  expect(
    screen.getAllByRole("link", { name: /Open English OMR Master/i })[0]
  ).toHaveAttribute("href", "/english-omr-master");

  fireEvent.change(searchInput, { target: { value: "blueprint" } });
  expect(
    screen.getAllByRole("link", { name: /Open Blueprint & Paper Generator/i })[0]
  ).toHaveAttribute("href", "/math-blueprint-generator");

  fireEvent.change(searchInput, { target: { value: "indian gk" } });
  expect(
    screen.getAllByRole("link", { name: /Start Indian G\.K OMR Practice/i })[0]
  ).toHaveAttribute("href", "/indian-gk");

  fireEvent.change(searchInput, { target: { value: "polity" } });
  expect(
    screen.getAllByRole("link", { name: /Start Indian G\.K OMR Practice/i })[0]
  ).toHaveAttribute("href", "/indian-gk");

  fireEvent.change(searchInput, { target: { value: "science mastery" } });
  expect(
    screen.getAllByRole("link", { name: /Open Science Mastery/i })[0]
  ).toHaveAttribute("href", "/science-mastery");

  fireEvent.change(searchInput, { target: { value: "physics" } });
  expect(
    screen.getAllByRole("link", { name: /Open Science Mastery/i })[0]
  ).toHaveAttribute("href", "/science-mastery");

  fireEvent.change(searchInput, { target: { value: "math mastery" } });
  expect(
    screen.getAllByRole("link", { name: /Open Mathematics Mastery/i })[0]
  ).toHaveAttribute("href", "/math-mastery");

  fireEvent.change(searchInput, { target: { value: "jee mains" } });
  expect(
    screen.getAllByRole("link", { name: /Open JEE Mains Practice/i })[0]
  ).toHaveAttribute("href", "/jee-mains-practice");

  fireEvent.change(searchInput, { target: { value: "career compass" } });
  expect(
    screen.getAllByRole("link", { name: /Open Career Compass/i })[0]
  ).toHaveAttribute("href", "/career-compass");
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

test("MathLabGenerator updates topics by grade and generates activity with SVG diagram", () => {
  render(<MathLabGenerator />);

  fireEvent.change(screen.getByLabelText(/^Grade$/i), {
    target: { value: "10" },
  });
  expect(screen.getByRole("option", { name: "Trigonometry" })).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/^Topic$/i), {
    target: { value: "Trigonometry" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /Generate Math Lab Activity/i })
  );

  expect(
    screen.getByText(/Grade 10 Math Lab: Trigonometry/i)
  ).toBeInTheDocument();
  expect(screen.getByAltText(/Diagram of the activity/i)).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Copy activity/i })
  ).toBeInTheDocument();
});

test("EnglishOmrMaster generates test, runs on-screen OMR test, and scores results", () => {
  render(<EnglishOmrMaster />);

  fireEvent.click(screen.getByRole("button", { name: /Generate test/i }));
  expect(screen.getByText(/Test ready/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Start on screen/i }));
  expect(screen.getByText(/Question 1 of 10/i)).toBeInTheDocument();

  // Pick option A and mark for review
  const opts = document.querySelectorAll(".eom-opt");
  fireEvent.click(opts[0]);
  expect(opts[0]).toHaveAttribute("aria-pressed", "true");

  fireEvent.click(screen.getByRole("button", { name: /Mark for review/i }));
  expect(screen.getByRole("button", { name: /Unmark/i })).toBeInTheDocument();

  // Submit flow
  fireEvent.click(screen.getByRole("button", { name: /Submit test/i }));
  expect(screen.getByText(/Answered 1, unanswered 9/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Submit now/i }));
  expect(screen.getByText(/You scored/i)).toBeInTheDocument();
  expect(screen.getByText(/Accuracy:/i)).toBeInTheDocument();
});

test("MathBlueprintGenerator validates topics, builds blueprint, and generates editable question paper", () => {
  render(<MathBlueprintGenerator />);

  // Without ticked topics, validation message appears
  fireEvent.click(screen.getByRole("button", { name: /Generate blueprint/i }));
  expect(
    screen.getByText(/Tick or add at least one topic\./i)
  ).toBeInTheDocument();

  // Tick first topic ("Number System") and generate 40-mark blueprint
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  fireEvent.click(checkboxes[0]);
  fireEvent.click(screen.getByRole("button", { name: /Generate blueprint/i }));

  expect(
    screen.getByText(/Blueprint ready\. Change any chapter or difficulty, then approve\./i)
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Download blueprint \(\.doc\)/i })
  ).toBeInTheDocument();

  // Approve blueprint and generate paper
  fireEvent.click(
    screen.getByRole("button", {
      name: /Approve blueprint and generate question paper/i,
    })
  );

  expect(screen.getByText(/^Question 1$/i)).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Download question paper \(\.doc\)/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Download answer key \(\.doc\)/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Download marking scheme \(\.doc\)/i })
  ).toBeInTheDocument();

  // Editable review warning appears on paper and can be cleared/removed
  const warningBox = screen.getByLabelText(/Paper review warning/i);
  expect(warningBox.value).toMatch(/Teacher Review Notice/i);
  expect(screen.getAllByText(/Teacher Review Notice/i).length).toBeGreaterThan(0);

  fireEvent.change(warningBox, { target: { value: "" } });
  expect(screen.queryByText(/Teacher Review Notice/i)).toBeNull();
});

test("IndianGkPractice runs Instant Learning OMR feedback and displays Result analytics", () => {
  render(<IndianGkPractice />);

  expect(
    screen.getByRole("heading", { name: /Indian G\.K/i })
  ).toBeInTheDocument();
  expect(screen.getByText(/Set up your practice/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Start practice/i }));
  expect(screen.getByText(/Question 1 of 10/i)).toBeInTheDocument();

  // Select first OMR option in Instant Learning mode -> immediate answer & remember fact
  const opts = document.querySelectorAll(".igk-opt");
  fireEvent.click(opts[0]);
  expect(screen.getByText(/Correct Answer:/i)).toBeInTheDocument();
  expect(screen.getByText(/Remember:/i)).toBeInTheDocument();

  // Jump to last question via OMR grid and submit
  const navButtons = document.querySelectorAll(".igk-nav button");
  fireEvent.click(navButtons[navButtons.length - 1]);
  expect(screen.getByText(/Question 10 of 10/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Submit \(/i }));
  expect(screen.getByRole("heading", { name: /^Result$/i })).toBeInTheDocument();
  expect(screen.getByText(/Topic-wise/i)).toBeInTheDocument();
  expect(screen.getByText(/Difficulty-wise/i)).toBeInTheDocument();
  expect(screen.getByText(/Question-wise review/i)).toBeInTheDocument();
});

test("ScienceMastery filters subject, gives Instant Learning OMR feedback, and shows Results and Performance", () => {
  render(<ScienceMastery />);

  expect(
    screen.getByRole("heading", { name: /SCIENCE MASTERY/i })
  ).toBeInTheDocument();

  // Select Physics and verify Class 10 Physics chapters appear
  fireEvent.click(screen.getByRole("button", { name: /Physics/i }));
  expect(screen.getByRole("button", { name: /^Electricity$/i })).toBeInTheDocument();

  // Start practice
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\//i)).toBeInTheDocument();

  // Answer first OMR option -> immediate explanation + Next Question button
  const opts = document.querySelectorAll(".sm-opt");
  fireEvent.click(opts[0]);
  expect(screen.getByText(/Correct Answer:/i)).toBeInTheDocument();

  // Finish and inspect Results breakdowns
  fireEvent.click(screen.getByRole("button", { name: /End practice/i }));
  expect(screen.getByRole("heading", { name: /^Results$/i })).toBeInTheDocument();
  expect(screen.getByText(/Subject-wise/i)).toBeInTheDocument();
  expect(screen.getByText(/Chapter-wise/i)).toBeInTheDocument();
  expect(screen.getByText(/Answer review/i)).toBeInTheDocument();

  // Open My Performance dashboard
  fireEvent.click(screen.getByRole("button", { name: /My Performance/i }));
  expect(
    screen.getByRole("heading", { name: /^My Performance$/i })
  ).toBeInTheDocument();
  expect(screen.getByText(/Subject accuracy/i)).toBeInTheDocument();
  expect(screen.getByText(/Topic mastery/i)).toBeInTheDocument();
});

test("ScienceMastery generates tests for Class 11 and Class 12 across Physics, Chemistry & Biology", () => {
  render(<ScienceMastery />);

  const clsSelect = screen.getByLabelText(/^Class$/i);

  // Class 11 test generation
  fireEvent.change(clsSelect, { target: { value: "11" } });
  fireEvent.click(screen.getByRole("button", { name: /Complete Science/i }));
  expect(screen.getByRole("button", { name: /Units and Measurements/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\//i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /End practice/i }));
  fireEvent.click(screen.getByRole("button", { name: /^Home$/i }));

  // Class 12 test generation across Biology
  fireEvent.change(screen.getByLabelText(/^Class$/i), { target: { value: "12" } });
  fireEvent.click(screen.getByRole("button", { name: /Biology/i }));
  expect(
    screen.getByRole("button", { name: /Molecular Basis of Inheritance/i })
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\//i)).toBeInTheDocument();
});

test("MathMastery supports State/Board selection, chosen topics, Instant Learning solutions, and Timed Self-Test Creator", () => {
  render(<MathMastery />);

  expect(
    screen.getByRole("heading", { name: /MATHEMATICS MASTERY/i })
  ).toBeInTheDocument();

  // Select Telangana State Board & Algebra branch
  fireEvent.change(screen.getByLabelText(/State \/ Education Board/i), {
    target: { value: "Telangana State Board (TS SCERT)" },
  });
  expect(screen.getByText(/TS SCERT Mathematics textbook chapters/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Algebra & Equations/i }));
  fireEvent.click(screen.getByRole("button", { name: /^Quadratic equations$/i }));

  // Start Instant Learning practice -> check worked solution on OMR click
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\/10/i)).toBeInTheDocument();

  const opts = document.querySelectorAll(".mm-opt");
  fireEvent.click(opts[0]);
  expect(screen.getByText(/Correct Answer:/i)).toBeInTheDocument();
  expect(screen.getByText(/Worked Solution:/i)).toBeInTheDocument();

  // Finish and inspect Results -> return & test Timed Self-Test Creator
  fireEvent.click(screen.getByRole("button", { name: /End practice/i }));
  expect(screen.getByRole("heading", { name: /^Results$/i })).toBeInTheDocument();
  expect(screen.getByText(/Branch-wise/i)).toBeInTheDocument();
  expect(screen.getByText(/Answer & Solution Review/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /New Self-Test \/ Practice/i }));
  fireEvent.click(screen.getByRole("button", { name: /Launch Timed Self-Test/i }));
  expect(screen.getByText(/left/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Submit \(10 unanswered\)/i })).toBeInTheDocument();
});

test("Grade 11-12 MathMastery and shared engine generate authentic senior-level & competitive questions without primary fallbacks", () => {
  const ws = generateWorksheetLocally({
    board: "CBSE",
    grade: 12,
    topic: "Matrices, Determinants, Vectors, Differential equations, Conditional probability, Integrals",
    diff: "Olympiad Level",
    nq: 12,
    types: ["MCQ"],
    rl: "Mixed",
    lang: "English",
  });

  expect(ws.questions).toHaveLength(12);
  expect(ws.flags).toEqual({});
  ws.questions.forEach((q) => {
    expect(q.text).not.toMatch(/Evaluate using order of operations/i);
    expect(q.options).toHaveLength(4);
    expect(q.options).toContain(q.answer);
  });

  render(<MathMastery />);

  // Switch to Class 11 & Competitive preset
  fireEvent.change(screen.getByLabelText(/^Class$/i), { target: { value: "11" } });
  expect(screen.getByRole("button", { name: /^Binomial theorem$/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Competitive \/ JEE-Olympiad/i }));
  fireEvent.click(screen.getByRole("button", { name: /^Binomial theorem$/i }));
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\/10/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /End practice/i }));
  fireEvent.click(screen.getByRole("button", { name: /New Self-Test \/ Practice/i }));

  // Switch to Class 12 & Determinants
  fireEvent.change(screen.getByLabelText(/^Class$/i), { target: { value: "12" } });
  expect(screen.getByRole("button", { name: /^Matrices & Determinants$/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^Matrices & Determinants$/i }));
  fireEvent.click(screen.getByRole("button", { name: /Start Practice/i }));
  expect(screen.getByText(/^Q1\/10/i)).toBeInTheDocument();
});

test("JeeMainsPractice enforces acknowledgement, supports Learning & Timed Test (+4/-1), and shows breakdown tables", () => {
  render(<JeeMainsPractice />);

  expect(
    screen.getByRole("heading", { name: /JEE Mains Practice/i })
  ).toBeInTheDocument();

  // Attempting start without acknowledgement warns user
  fireEvent.click(
    screen.getByRole("button", { name: /Learning mode \(instant feedback\)/i })
  );
  expect(
    screen.getByText(/Please tick the acknowledgement checkbox above first\./i)
  ).toBeInTheDocument();

  // Acknowledge and start Timed test (all 15 or subset 5 questions)
  fireEvent.click(
    screen.getByLabelText(/I understand this tool is strictly for self-study and practice/i)
  );
  fireEvent.change(screen.getByLabelText(/Questions/i), {
    target: { value: "5" },
  });
  fireEvent.click(screen.getByRole("button", { name: /^Timed test$/i }));

  expect(screen.getByText(/^Timed test$/i)).toBeInTheDocument();
  expect(screen.getByText(/Q1 of 5\./i)).toBeInTheDocument();

  // Answer either MCQ or numerical input on Q1, Save & Next
  const optButtons = document.querySelectorAll(".jmp-opt");
  if (optButtons.length > 0) {
    fireEvent.click(optButtons[0]);
  } else {
    fireEvent.change(screen.getByLabelText(/Numerical answer/i), {
      target: { value: "2" },
    });
  }
  fireEvent.click(screen.getByRole("button", { name: /Save & Next/i }));
  expect(screen.getByText(/Q2 of 5\./i)).toBeInTheDocument();

  // Submit test and inspect +4/-1 result tables
  fireEvent.click(screen.getByRole("button", { name: /Submit Test/i }));
  fireEvent.click(screen.getByRole("button", { name: /Confirm Submit/i }));

  expect(screen.getByRole("heading", { name: /^Results$/i })).toBeInTheDocument();
  expect(screen.getByText(/\/ 20 marks/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Subject-wise/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Chapter-wise/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Question review/i })).toBeInTheDocument();
});

test("CareerCompass validates form, scores clusters with directional roadmaps, and switches explorer tabs", () => {
  render(<CareerCompass />);

  expect(
    screen.getByRole("heading", { name: /^Career Compass$/i })
  ).toBeInTheDocument();

  // Submitting before answering warns user
  fireEvent.click(
    screen.getByRole("button", { name: /Show my career roadmap & suggestions/i })
  );
  expect(
    screen.getByText(/Please answer every question across all sections/i)
  ).toBeInTheDocument();

  // Fill student name & stage
  fireEvent.change(screen.getByLabelText(/Your name/i), {
    target: { value: "Aarav" },
  });
  fireEvent.change(screen.getByLabelText(/Your stage/i), {
    target: { value: "10" },
  });

  // Select one radio option per radio group
  const seenNames = new Set();
  document.querySelectorAll('input[type="radio"]').forEach((radio) => {
    if (!seenNames.has(radio.name)) {
      seenNames.add(radio.name);
      fireEvent.click(radio);
    }
  });

  // Tick acknowledgement checkbox (last checkbox)
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  fireEvent.click(checkboxes[checkboxes.length - 1]);

  fireEvent.click(
    screen.getByRole("button", { name: /Show my career roadmap & suggestions/i })
  );

  expect(
    screen.getByRole("heading", { name: /Aarav, areas & roadmaps to explore/i })
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Top 3 Career Clusters & Directional Action Plan/i)
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Quick Reasoning Solution Review/i)
  ).toBeInTheDocument();

  // Explore all 8 career streams tab
  fireEvent.click(
    screen.getByRole("button", { name: /All 8 Career Streams & Exams/i })
  );
  expect(
    screen.getByText(/Student & Parent Guidance FAQs/i)
  ).toBeInTheDocument();
});
