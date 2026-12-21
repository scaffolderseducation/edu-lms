import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  NCERT_TOPICS,
  createRng,
  generateUniqueQuestionSequence,
  getQuestionSignature,
  runGeneratorValidationSuite,
} from "../data/ncertMathGamesEngine";
import MathGamesLab from "./MathGamesLab";

const mockSetDoc = jest.fn(async () => {});
const mockUpdateDoc = jest.fn(async () => {});
const mockGetDoc = jest.fn(async () => ({ exists: () => false }));

jest.mock("../firebase", () => ({
  auth: { currentUser: null },
  db: {},
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn((dbArg, col, id) => `${col}/${id}`),
  getDoc: (...args) => mockGetDoc(...args),
  setDoc: (...args) => mockSetDoc(...args),
  updateDoc: (...args) => mockUpdateDoc(...args),
  onSnapshot: () => () => {},
  serverTimestamp: jest.fn(() => "mockTs"),
}));

beforeEach(() => {
  localStorage.clear();
  mockSetDoc.mockReset();
  mockUpdateDoc.mockReset();
  mockGetDoc.mockReset();
});

test("provides 16 NCERT topics with at least 5 distinct games each (80 total) and passes 6,000-question validation", () => {
  expect(NCERT_TOPICS.length).toBe(16);

  NCERT_TOPICS.forEach((topic) => {
    expect(topic.games.length).toBeGreaterThanOrEqual(5);
    expect(topic.ncertRef).toBeTruthy();
    expect(topic.grades.length).toBeGreaterThanOrEqual(2);
  });

  const report = runGeneratorValidationSuite(25);
  expect(report.topicCount).toBe(16);
  expect(report.gameCount).toBe(80);
  expect(report.totalChecked).toBe(6000);
  expect(report.totalProblems).toBe(0);
});

test("seeded RNG delivers identical challenge questions across different devices", () => {
  const rngDeviceA = createRng(774411);
  const rngDeviceB = createRng(774411);

  const topic = NCERT_TOPICS[7]; // Fractions
  const qA = topic.games[0].gen(rngDeviceA, 2, false);
  const qB = topic.games[0].gen(rngDeviceB, 2, false);

  expect(qA.p).toBe(qB.p);
  expect(qA.a).toBe(qB.a);
  expect(qA.k).toBe(qB.k);
  expect(qA.n).toBe(qB.n);
});

test("every single one of the 80 Math Games delivers 8 non-repeating questions with varying difficulty in mixed mode", () => {
  const rng = createRng(20261221);
  NCERT_TOPICS.forEach((topic) => {
    topic.games.forEach((game, gIdx) => {
      const round = generateUniqueQuestionSequence(topic, gIdx, "mixed", 8, rng, true);
      expect(round.length).toBe(8);

      // Strictly ZERO duplicate prompts inside any single 8-question round
      const sigs = round.map((q) => getQuestionSignature(q));
      expect(new Set(sigs).size).toBe(8);

      // Mixed mode MUST vary difficulty across Level 1, Level 2, and Level 3
      const levels = new Set(round.map((q) => q.level));
      expect(levels.size).toBeGreaterThanOrEqual(2);
      expect(levels.has(1)).toBe(true);
      expect(levels.has(3)).toBe(true);
    });
  });
});

test("renders age-appropriate grade filters, solo play with hints, and live multi-device room creation", async () => {
  render(<MathGamesLab />);

  expect(
    screen.getByText(/NCERT Math Games & Multi-Device Discovery Lab/i)
  ).toBeInTheDocument();

  // Switch to All 16 NCERT Topics and verify 80 games note
  fireEvent.click(screen.getByRole("button", { name: /All 16 NCERT Topics/i }));
  expect(screen.getByText(/All 16 NCERT Topics \(80 Games Total\)/i)).toBeInTheDocument();

  // Switch to Grade 1 -> only Class 1 appropriate topics show
  fireEvent.click(screen.getByRole("button", { name: /Grade 1/i }));
  expect(screen.getByText(/Counting in Groups & Place Value/i)).toBeInTheDocument();

  // Launch first game in Solo mode and test hint + exit
  const playBtns = screen.getAllByRole("button", { name: /^Play$/i });
  fireEvent.click(playBtns[0]);
  expect(screen.getByText(/Question 1 of 8/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Hint/i }));
  expect(screen.getByText(/💡 Hint:/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Exit/i }));

  // Create a Live Multi-Device Challenge Room
  const liveBtns = screen.getAllByRole("button", { name: /^Live Room$/i });
  await act(async () => {
    fireEvent.click(liveBtns[0]);
  });

  expect(mockSetDoc).toHaveBeenCalledTimes(1);
  expect(
    screen.getByText(/Connected Learners & Live Healthy Scoreboard/i)
  ).toBeInTheDocument();
});

test("Question Generator & Validator UI runs cleanly on demand", () => {
  render(<MathGamesLab />);
  fireEvent.click(
    screen.getByRole("button", { name: /Question Generator & Validator/i })
  );

  fireEvent.click(
    screen.getByRole("button", { name: /Validate All 80 Games \(6,000 Questions\)/i })
  );
  expect(screen.getByText(/6000/i)).toBeInTheDocument();
  expect(screen.getAllByText(/16 NCERT Topics/i).length).toBeGreaterThanOrEqual(1);
});
