import { render, screen, fireEvent, act } from "@testing-library/react";
import { SEED_STORIES } from "../data/englishStoryStudio/seedStories";
import {
  STUDIO_CATEGORIES,
  HISTORY_PERIODS,
  validateStoryPackage,
  runPrivacyAndSafetyScan,
} from "../data/englishStoryStudio/storySchema";
import {
  build500StoryManifest,
  generateStoryFromBrief,
} from "../utils/storyGeneratorEngine";
import { evaluateSpokenText } from "../utils/speechStudioAdapter";
import EnglishStoryStudio from "./EnglishStoryStudio";
import StoryGeneratorAdmin from "./StoryGeneratorAdmin";

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: () => ({ search: "", pathname: "/student/english-story-studio" }),
  }),
  { virtual: true }
);

let mockAuthCallback = null;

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
  sendEmailVerification: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  collection: jest.fn(() => "colRef"),
  doc: jest.fn(() => "docRef"),
  query: jest.fn((c) => c),
  where: jest.fn(),
  getDocs: jest.fn(async () => ({ forEach: () => {} })),
  getDoc: jest.fn(async () => ({ exists: () => false })),
  setDoc: jest.fn(async () => {}),
  addDoc: jest.fn(async () => ({ id: "mockDocId" })),
  updateDoc: jest.fn(async () => {}),
  serverTimestamp: jest.fn(() => "mockTimestamp"),
}));

beforeEach(() => {
  localStorage.clear();
  mockAuthCallback = null;
});

test("all 21 seed stories cover Categories A–K + all 5 History Periods and pass validateStoryPackage", () => {
  expect(SEED_STORIES.length).toBeGreaterThanOrEqual(21);

  const catsFound = new Set(SEED_STORIES.map((s) => s.category));
  STUDIO_CATEGORIES.forEach((c) => {
    expect(catsFound.has(c.code)).toBe(true);
  });

  const histPeriodsFound = new Set(
    SEED_STORIES.filter((s) => s.category === "K").map((s) => s.period)
  );
  HISTORY_PERIODS.forEach((p) => {
    expect(histPeriodsFound.has(p.id)).toBe(true);
  });

  SEED_STORIES.forEach((story) => {
    const res = validateStoryPackage(story, SEED_STORIES);
    expect(res.errors).toEqual([]);
    expect(res.passed).toBe(true);
    expect(story.cover?.src).toContain("data:image/svg+xml");
    expect(story.scenes.length).toBeGreaterThanOrEqual(3);
  });
});

test("500-story curriculum manifest and batch story generator produce valid candidates", async () => {
  const manifest = build500StoryManifest();
  expect(manifest.length).toBe(500);

  const historySlots = manifest.filter((m) => m.category === "K");
  expect(historySlots.length).toBe(100);

  const sampleBrief = manifest[0];
  const { story, validation } = await generateStoryFromBrief(sampleBrief, {
    existingStories: SEED_STORIES,
    useBackendLlm: false,
  });

  expect(validation.passed).toBe(true);
  expect(story.scenes.length).toBeGreaterThanOrEqual(3);
  expect(story.questions.length).toBe(5);
  expect(story.status).toBe("pending_review");
});

test("speech evaluation supports Indian English pronunciation check without harsh failing labels", () => {
  const good = evaluateSpokenText({
    expectedText: "Deep in a green forest lived a proud lion.",
    spokenTranscript: "Deep in a green forest lived a proud lion",
    threshold: 0.62,
  });
  expect(good.passed).toBe(true);
  expect(good.wordMatchRatio).toBe(100);

  const practice = evaluateSpokenText({
    expectedText: "Rani Rudrama Devi defended Warangal Fort.",
    spokenTranscript: "Rani something fort",
    threshold: 0.65,
  });
  expect(practice.passed).toBe(false);
  expect(practice.unclearWords.length).toBeGreaterThan(0);
});

test("Student Studio enforces pronunciation-gated sentence unlocking and shows child-safe History Explorer & My Story Corner", async () => {
  render(<EnglishStoryStudio />);
  act(() => {
    if (mockAuthCallback) mockAuthCallback(null);
  });

  expect(screen.getByText(/English Story & Speaking Studio/i)).toBeInTheDocument();

  // Open first story in Read-Along Studio
  const openBtns = screen.getAllByRole("button", { name: /Open Story Studio/i });
  fireEvent.click(openBtns[0]);

  expect(screen.getByText(/Sentence 1 of/i)).toBeInTheDocument();

  // Next sentence button is locked until spoken practice passes
  const lockedBtn = screen.getByRole("button", {
    name: /Practise Sentence Above to Unlock Next/i,
  });
  expect(lockedBtn).toBeDisabled();

  // Simulate partial attempt -> friendly amber message, still locked
  const input = screen.getByPlaceholderText(/No mic right now/i);
  fireEvent.change(input, { target: { value: "random unrelated words" } });
  fireEvent.click(screen.getByRole("button", { name: /Check Attempt/i }));

  expect(
    screen.getByText(/Good try! Let's practise this word once more/i)
  ).toBeInTheDocument();
  expect(screen.queryByText(/poor reader/i)).not.toBeInTheDocument();

  // Simulate accurate read matching whichever story opened -> unlocks Next Sentence
  const firstSentenceText = Array.from(
    document.querySelectorAll(".ess-word-token")
  )
    .map((el) => el.textContent)
    .join(" ");
  fireEvent.change(input, {
    target: { value: firstSentenceText },
  });
  fireEvent.click(screen.getByRole("button", { name: /Check Attempt/i }));

  const nextBtn = screen.getByRole("button", { name: /Next Sentence/i });
  expect(nextBtn).toBeEnabled();
  fireEvent.click(nextBtn);
  expect(screen.getByText(/Sentence 2 of/i)).toBeInTheDocument();

  // Switch to Indian History Explorer and verify Telangana / Kakatiya story appears
  fireEvent.click(screen.getByRole("button", { name: /Indian History Explorer/i }));
  expect(screen.getByText(/Rani Rudrama Devi/i)).toBeInTheDocument();

  // Switch to My Story Corner and verify PII protection blocks phone numbers
  fireEvent.click(screen.getByRole("button", { name: /My Story Corner/i }));
  const piiIssues = runPrivacyAndSafetyScan("Call me at 9876543210 or mail test@example.com");
  expect(piiIssues.length).toBe(2);
});

test("StoryGeneratorAdmin restricts unauthorized users and enables verified owner dry-run", async () => {
  render(<StoryGeneratorAdmin />);
  act(() => {
    if (mockAuthCallback) mockAuthCallback(null);
  });

  expect(screen.getByRole("heading", { name: /Teacher & Owner Story Generator/i })).toBeInTheDocument();

  // Verify non-owner email is denied
  act(() => {
    mockAuthCallback({
      uid: "u2",
      email: "student@example.com",
      emailVerified: true,
    });
  });
  expect(screen.getByRole("heading", { name: /Access Restricted/i })).toBeInTheDocument();

  // Verify authorized verified owner unlocks the generator & runs Dry-Run
  await act(async () => {
    mockAuthCallback({
      uid: "owner1",
      email: "sarikakjjain@gmail.com",
      emailVerified: true,
    });
  });

  expect(
    await screen.findByRole("heading", { name: /Story Generator & Editorial Control Studio/i })
  ).toBeInTheDocument();

  const dryRunBtn = screen.getByRole("button", { name: /Run Dry-Run \(3 Sample Stories\)/i });
  await act(async () => {
    fireEvent.click(dryRunBtn);
  });

  expect(
    await screen.findByText(/Generated 3 structured story draft\(s\)/i)
  ).toBeInTheDocument();
});
