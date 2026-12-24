import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FeedbackWidget from "./FeedbackWidget";
import { startPasswordlessEmailSession } from "../utils/learnerSession";

const mockAddDoc = jest.fn(() => Promise.resolve({ id: "fb-123" }));

jest.mock(
  "react-router-dom",
  () => ({
    useLocation: () => ({ pathname: "/teachers/worksheet-generator" }),
  }),
  { virtual: true }
);

jest.mock("../firebase", () => ({
  auth: { currentUser: null },
  db: {},
}));

jest.mock("firebase/firestore", () => ({
  collection: jest.fn((_db, name) => name),
  doc: jest.fn((_db, col, id) => `${col}/${id}`),
  addDoc: (...args) => mockAddDoc(...args),
  setDoc: jest.fn(() => Promise.resolve()),
  serverTimestamp: () => "MOCK_TS",
}));

beforeEach(() => {
  localStorage.clear();
  mockAddDoc.mockClear();
});

test("FeedbackWidget auto-fills logged-in email and submits suggestions to Firestore", async () => {
  await startPasswordlessEmailSession({
    email: "teacher@school.edu",
    name: "Anjali",
    role: "Teacher",
    currentPath: "/teachers/worksheet-generator",
  });

  render(<FeedbackWidget forceInTest />);

  fireEvent.click(
    screen.getByRole("button", { name: /Open suggestion and feedback form/i })
  );

  expect(
    screen.getByRole("heading", { name: /Looking for Something Else\?/i })
  ).toBeInTheDocument();

  const emailField = screen.getByLabelText(/Your Email/i);
  expect(emailField.value).toBe("teacher@school.edu");

  fireEvent.change(
    screen.getByLabelText(/What are you looking for or what can we improve\?/i),
    { target: { value: "Please add Grade 7 Symmetry Word export!" } }
  );

  fireEvent.click(screen.getByRole("button", { name: /Send Suggestion →/i }));

  await waitFor(() => {
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
  });
  expect(mockAddDoc.mock.calls[0][1]).toMatchObject({
    email: "teacher@school.edu",
    pagePath: "/teachers/worksheet-generator",
    message: "Please add Grade 7 Symmetry Word export!",
  });
  expect(
    await screen.findByText(/Thank you! We received your suggestion/i)
  ).toBeInTheDocument();
});
