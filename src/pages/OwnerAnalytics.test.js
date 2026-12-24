import { render, screen, act, fireEvent } from "@testing-library/react";
import OwnerAnalytics from "./OwnerAnalytics";

let mockAuthCallback = null;
const mockGetCountFromServer = jest.fn();
const mockGetDocs = jest.fn();
const mockSignInWithPopup = jest.fn();
const mockSendPasswordResetEmail = jest.fn();

jest.mock("../firebase", () => ({
  auth: { currentUser: null },
  db: {},
}));

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: (authObj, cb) => {
    mockAuthCallback = cb;
    return () => {};
  },
  signInWithEmailAndPassword: jest.fn(),
  signInWithPopup: (...args) => mockSignInWithPopup(...args),
  GoogleAuthProvider: jest.fn(),
  sendEmailVerification: jest.fn(),
  sendPasswordResetEmail: (...args) => mockSendPasswordResetEmail(...args),
  signOut: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  collection: jest.fn(() => "colRef"),
  query: jest.fn((col) => col),
  orderBy: jest.fn(),
  limit: jest.fn(),
  getCountFromServer: (...args) => mockGetCountFromServer(...args),
  getDocs: (...args) => mockGetDocs(...args),
}));

beforeEach(() => {
  mockAuthCallback = null;
  mockGetCountFromServer.mockReset();
  mockGetDocs.mockReset();
  mockSignInWithPopup.mockReset();
  mockSendPasswordResetEmail.mockReset();
});

test("blocks unauthenticated visitors and does not leak metrics", async () => {
  render(<OwnerAnalytics />);
  act(() => {
    mockAuthCallback(null);
  });

  expect(
    await screen.findByRole("heading", { name: /Owner Analytics Sign-In/i })
  ).toBeInTheDocument();
  expect(mockGetCountFromServer).not.toHaveBeenCalled();
  expect(mockGetDocs).not.toHaveBeenCalled();
  expect(screen.queryByText(/Registered Users/i)).toBeNull();
});

test("blocks signed-in non-owner users cleanly", async () => {
  render(<OwnerAnalytics />);
  act(() => {
    mockAuthCallback({
      uid: "u-student",
      email: "student@example.com",
      emailVerified: true,
    });
  });

  expect(
    await screen.findByRole("heading", { name: /Owner Access Only/i })
  ).toBeInTheDocument();
  expect(screen.getByText(/student@example\.com/i)).toBeInTheDocument();
  expect(mockGetCountFromServer).not.toHaveBeenCalled();
  expect(mockGetDocs).not.toHaveBeenCalled();
});

test("requires verified email before exposing stats to owner email", async () => {
  render(<OwnerAnalytics />);
  act(() => {
    mockAuthCallback({
      uid: "u-owner-unverified",
      email: "sarikakjjain@gmail.com",
      emailVerified: false,
    });
  });

  expect(
    await screen.findByRole("heading", { name: /Verify Owner Email/i })
  ).toBeInTheDocument();
  expect(mockGetCountFromServer).not.toHaveBeenCalled();
  expect(mockGetDocs).not.toHaveBeenCalled();
});

test("displays visitor & registered user metrics exclusively to verified owner", async () => {
  const today = new Date().toISOString().slice(0, 10);
  mockGetCountFromServer.mockResolvedValue({ data: () => ({ count: 42 }) });
  mockGetDocs
    .mockResolvedValueOnce({
      docs: [
        {
          id: "u1",
          data: () => ({
            name: "Ananya",
            email: "ananya@example.com",
            country: "India",
            createdAt: "2026-12-19",
          }),
        },
      ],
    })
    .mockResolvedValueOnce({
      docs: [
        {
          id: "lt_testlearner_123456",
          data: () => ({
            name: "Aarav",
            email: "aarav@study.in",
            role: "Student",
            firstSeenPath: "/jee-mains",
            marketingConsent: true,
            progress: {
              jeeMains: { lastTitle: "CBT 1", completedCbts: 1 },
            },
            lastActiveAt: "2026-12-21",
          }),
        },
      ],
    })
    .mockResolvedValueOnce({
      docs: [
        {
          id: "fb_1",
          data: () => ({
            category: "Missing Topic / Feature",
            message: "Please add Grade 7 Symmetry worksheets",
            pagePath: "/students/mathematics",
            email: "teacher@school.edu",
            createdAt: "2026-12-24",
          }),
        },
      ],
    })
    .mockResolvedValueOnce({
      docs: [
        {
          data: () => ({
            date: today,
            visitorId: "v_11111111",
            firstPath: "/math-mastery",
            isLoggedIn: false,
          }),
        },
        {
          data: () => ({
            date: "2026-12-18",
            visitorId: "v_22222222",
            firstPath: "/career-compass",
            isLoggedIn: true,
          }),
        },
      ],
    });

  render(<OwnerAnalytics />);
  await act(async () => {
    mockAuthCallback({
      uid: "u-owner",
      email: "sarikakjjain@gmail.com",
      emailVerified: true,
    });
  });

  expect(await screen.findByText("42")).toBeInTheDocument();
  expect(screen.getByText("2")).toBeInTheDocument();
  expect(screen.getByText("Ananya")).toBeInTheDocument();
  expect(screen.getByText("/math-mastery")).toBeInTheDocument();
  expect(screen.getByText("aarav@study.in")).toBeInTheDocument();
  expect(screen.getByText(/JEE: CBT 1 \(1 CBT\)/i)).toBeInTheDocument();
});

test("places Google sign-in above password form, supports Forgot Password, and shows friendly unauthorized-domain message", async () => {
  mockSignInWithPopup.mockRejectedValueOnce({
    code: "auth/unauthorized-domain",
    message: "Firebase: Error (auth/unauthorized-domain).",
  });
  mockSendPasswordResetEmail.mockResolvedValueOnce();

  render(<OwnerAnalytics />);
  act(() => {
    mockAuthCallback(null);
  });

  const googleBtn = await screen.findByRole("button", {
    name: /Continue with Google \(No Password Needed\)/i,
  });
  const emailInput = screen.getByLabelText(/Owner Email/i);
  // Google button must appear before the email input in DOM order
  expect(googleBtn.compareDocumentPosition(emailInput) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

  // Unauthorized domain displays friendly guidance and working fallback URL
  await act(async () => {
    fireEvent.click(googleBtn);
  });
  expect(
    await screen.findByText(/not yet authorized in Firebase Authentication/i)
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /eduai-5d594\.web\.app\/owner-analytics/i })
  ).toBeInTheDocument();

  // Forgot Password sends reset email for entered owner email
  fireEvent.change(emailInput, { target: { value: "sarikakjjain@gmail.com" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Forgot Password\?/i }));
  });
  expect(mockSendPasswordResetEmail).toHaveBeenCalledWith(
    expect.anything(),
    "sarikakjjain@gmail.com"
  );
  expect(
    await screen.findByText(/Password reset email sent to sarikakjjain@gmail\.com/i)
  ).toBeInTheDocument();
});
