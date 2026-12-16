import { render, screen, fireEvent } from "@testing-library/react";
import CTETMastery from "./CTETMastery";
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

beforeEach(() => {
  localStorage.clear();
});

test("CTETMastery renders free hub, searches topics, toggles Piaget modes, and runs quiz with explanations", () => {
  render(<CTETMastery />);

  expect(screen.getByText(/Learn\. Practise\. Assess\. Master\./i)).toBeInTheDocument();
  expect(screen.getByText(/Free Access/i)).toBeInTheDocument();

  // Select Paper I
  fireEvent.click(screen.getByText(/Paper I: Classes I–V/i));
  expect(screen.getByText("Selected")).toBeInTheDocument();

  // Search ZPD -> Vygotsky (appears in search results + topic chip)
  const searchInput = screen.getByPlaceholderText(/Try: Piaget, ZPD, NEP, error analysis/i);
  fireEvent.change(searchInput, { target: { value: "zpd" } });
  expect(screen.getAllByText(/Vygotsky’s sociocultural theory/i).length).toBe(2);

  // Open Piaget in depth
  fireEvent.click(screen.getByText(/Piaget in depth/i));
  expect(screen.getByText(/Piaget’s theory of cognitive development/i)).toBeInTheDocument();
  expect(screen.getByText(/Some Pupils Can Fly/i)).toBeInTheDocument();

  // Switch to Exam preparation mode
  fireEvent.click(screen.getByRole("button", { name: /Exam preparation/i }));
  expect(screen.getByText(/Common traps:/i)).toBeInTheDocument();

  // Start Piaget knowledge check quiz
  fireEvent.click(screen.getByRole("button", { name: /Take the knowledge check/i }));
  expect(screen.getByText(/Question 1 of 4/i)).toBeInTheDocument();

  // Answer Q1 and check option-by-option explanation
  fireEvent.click(screen.getByRole("button", { name: "Conservation" }));
  expect(screen.getByText(/Why this is right:/i)).toBeInTheDocument();
  expect(screen.getAllByText(/Why not:/i).length).toBe(3);

  // Complete remaining 3 questions and verify streak updates
  fireEvent.click(screen.getByRole("button", { name: /Next question/i }));
  fireEvent.click(screen.getByRole("button", { name: /Move gradually from objects to pictures to symbols/i }));
  fireEvent.click(screen.getByRole("button", { name: /Next question/i }));
  fireEvent.click(screen.getByRole("button", { name: "Accommodation" }));
  fireEvent.click(screen.getByRole("button", { name: /Next question/i }));
  fireEvent.click(screen.getByRole("button", { name: /Preoperational – symbolic play and egocentric thinking/i }));
  fireEvent.click(screen.getByRole("button", { name: /See results/i }));

  expect(screen.getByText(/4 of 4 correct \(100%\)/i)).toBeInTheDocument();
  expect(screen.getByText(/1-day practice streak/i)).toBeInTheDocument();
});

test("HomePage search surfaces CTET Mastery hub for CTET and Piaget queries", () => {
  render(<HomePage />);

  const searchInput = screen.getByPlaceholderText(/Search courses, CTET topics/i);
  fireEvent.change(searchInput, { target: { value: "piaget" } });

  expect(screen.getByText(/Matching Courses & Free Practice Hubs/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Open Free CTET Mastery Hub/i })).toHaveAttribute(
    "href",
    "/ctet-mastery"
  );
});
