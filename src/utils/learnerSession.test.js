import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EmailAccessBar from "../components/EmailAccessBar";
import Login from "../pages/Login";
import {
  clearLearnerSession,
  getLearnerSession,
  recordLearnerProgress,
  startPasswordlessEmailSession,
} from "./learnerSession";

const mockNavigate = jest.fn();
const mockSetDoc = jest.fn(() => Promise.resolve());

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: () => ({ pathname: "/students" }),
    useNavigate: () => mockNavigate,
  }),
  { virtual: true }
);

jest.mock("../firebase", () => ({
  auth: { currentUser: null },
  db: {},
}));

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: () => () => {},
  signInWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn((_db, col, id) => ({ col, id })),
  setDoc: (...args) => mockSetDoc(...args),
  serverTimestamp: () => "MOCK_TS",
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  mockSetDoc.mockClear();
  mockNavigate.mockClear();
});

test("startPasswordlessEmailSession saves local learner profile and syncs to Firestore", async () => {
  const session = await startPasswordlessEmailSession({
    email: "Student.One@Example.com",
    name: "Rohan",
    role: "Student",
    marketingConsent: false,
    currentPath: "/neet-practice",
  });

  expect(session.email).toBe("Student.One@Example.com");
  expect(session.normalizedEmail).toBe("student.one@example.com");
  expect(session.learnerToken.length).toBeGreaterThanOrEqual(12);
  expect(getLearnerSession().email).toBe("Student.One@Example.com");
  expect(mockSetDoc).toHaveBeenCalledTimes(1);
});

test("recordLearnerProgress stores module summary in local learner session", async () => {
  await startPasswordlessEmailSession({
    email: "priya@example.com",
    name: "Priya",
    role: "Student",
    currentPath: "/jee-mains",
  });

  await recordLearnerProgress("jeeMains", {
    lastTitle: "CBT 1",
    completedCbts: 1,
    totalQuestions: 75,
  });

  const saved = getLearnerSession();
  expect(saved.progress.jeeMains.lastTitle).toBe("CBT 1");
  expect(saved.progress.jeeMains.completedCbts).toBe(1);

  clearLearnerSession();
  expect(getLearnerSession()).toBeNull();
});

test("EmailAccessBar collects email with no password and supports preview dismissal", async () => {
  render(<EmailAccessBar forceInTest />);

  expect(
    screen.getByRole("heading", { name: /Enter Your Email to Save Study Progress/i })
  ).toBeInTheDocument();

  const consentCheckbox = screen.getByRole("checkbox");
  expect(consentCheckbox.checked).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: /Preview without saving/i }));
  expect(
    screen.queryByRole("heading", { name: /Enter Your Email to Save Study Progress/i })
  ).toBeNull();

  // Re-open via floating pill and submit email
  fireEvent.click(screen.getByRole("button", { name: /Save Progress \(Email\)/i }));
  fireEvent.change(screen.getByLabelText(/Email Address/i), {
    target: { value: "teacher@school.edu" },
  });
  fireEvent.change(screen.getByLabelText(/First Name/i), {
    target: { value: "Meera" },
  });
  fireEvent.change(screen.getByLabelText(/I am a/i), {
    target: { value: "Teacher" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /Save Progress & Continue \(No Password\)/i })
  );

  await waitFor(() => {
    expect(getLearnerSession()?.email).toBe("teacher@school.edu");
  });
  expect(await screen.findByText(/Saved: teacher@school\.edu/i)).toBeInTheDocument();
});

test("Login page renders passwordless quick email login alongside existing password login", async () => {
  render(<Login />);

  expect(screen.getByText(/Quick Study Login \(Email Only · No Password\)/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText("Your Password")).toBeInTheDocument();
  expect(screen.getByText(/Forgot Password\?/i)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/Quick Study Email/i), {
    target: { value: "parent@family.org" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /Start & Save Progress \(No Password\)/i })
  );

  await waitFor(() => {
    expect(getLearnerSession()?.email).toBe("parent@family.org");
  });
});
