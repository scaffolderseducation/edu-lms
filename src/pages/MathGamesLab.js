import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  NCERT_TOPICS,
  createRng,
  generateUniqueQuestion,
  generateUniqueQuestionSequence,
  runGeneratorValidationSuite,
} from "../data/ncertMathGamesEngine";
import {
  promptOptionalEmailBeforeStart,
  recordLearnerProgress,
} from "../utils/learnerSession";
import "./MathGamesLab.css";

const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐧", "🐙", "🦁", "🐳", "🦉"];
const LS_STARS_KEY = "scaffolders_ncert_math_games_stars_v1";
const LS_SEEN_KEY = "scaffolders_ncert_math_games_seen_v1";
const CHEER_MESSAGES = [
  "👏 Great effort!",
  "🌟 Keep thinking!",
  "🤝 Fair challenge!",
];

function loadSeenHistory(gameKey) {
  try {
    const raw = localStorage.getItem(LS_SEEN_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.[gameKey]) ? parsed[gameKey] : [];
  } catch (e) {
    return [];
  }
}

function saveSeenHistory(gameKey, signatures) {
  try {
    const raw = localStorage.getItem(LS_SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const merged = [...new Set([...(parsed[gameKey] || []), ...signatures])].slice(-60);
    parsed[gameKey] = merged;
    localStorage.setItem(LS_SEEN_KEY, JSON.stringify(parsed));
  } catch (e) {
    // ignore storage quota errors
  }
}

function loadSavedStars() {
  try {
    const raw = localStorage.getItem(LS_STARS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function sanitizeNickname(raw) {
  return String(raw || "")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .slice(0, 14);
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generateQuestionSequence(topic, gameIdx, level, count, rng, allowTransfer, seenHistory = []) {
  return generateUniqueQuestionSequence(
    topic,
    gameIdx,
    level,
    count,
    rng,
    allowTransfer,
    seenHistory
  );
}

export default function MathGamesLab() {
  // Navigation views: "home" | "play" | "done" | "pass_turn" | "live_lobby" | "generator"
  const [view, setView] = useState("home");

  // Grade & topic filtering
  const [grade, setGrade] = useState(4);
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [topicSearch, setTopicSearch] = useState("");
  const [soloDifficulty, setSoloDifficulty] = useState("mixed"); // "mixed" | 1 | 2 | 3
  const [savedStars, setSavedStars] = useState(loadSavedStars);

  // Audio speech
  const [soundOn, setSoundOn] = useState(false);

  // Active solo/pass-and-play/live-challenge game state
  const [session, setSession] = useState(null);
  const [numericAnswer, setNumericAnswer] = useState("");
  const [selectedSlices, setSelectedSlices] = useState([]);
  const [feedbackHtml, setFeedbackHtml] = useState(null);
  const [diceCounts, setDiceCounts] = useState(null);

  // Pass-and-Play (Single Device) state
  const [passNamesInput, setPassNamesInput] = useState("");
  const [passRoomLevel, setPassRoomLevel] = useState(2);
  const [passRoom, setPassRoom] = useState(null);

  // Multi-Device Real-Time Challenge Room (Firestore)
  const [nickname, setNickname] = useState("Learner 1");
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [liveRoomLevel, setLiveRoomLevel] = useState(2);
  const [liveRoomCount, setLiveRoomCount] = useState(5);
  const [activeRoomCode, setActiveRoomCode] = useState("");
  const [liveRoomData, setLiveRoomData] = useState(null);
  const [livePlayerKey, setLivePlayerKey] = useState("");
  const [roomError, setRoomError] = useState("");

  // Generator studio state
  const [genTopicId, setGenTopicId] = useState(NCERT_TOPICS[0].id);
  const [genGameIdx, setGenGameIdx] = useState(0);
  const [genLevel, setGenLevel] = useState(2);
  const [genSamples, setGenSamples] = useState([]);
  const [validationReport, setValidationReport] = useState(null);

  const soloRngRef = useRef(createRng(Date.now()));

  // Read `?room=XXXXXX` query param if opening an invite link from another device
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const rc = params.get("room");
      if (rc) {
        setJoinCodeInput(rc.toUpperCase().trim().slice(0, 8));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Real-time Firestore listener for the joined Multi-Device Challenge Room
  useEffect(() => {
    if (!activeRoomCode) return undefined;
    const roomRef = doc(db, "mathChallengeRooms", activeRoomCode);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          setLiveRoomData({ id: snap.id, ...snap.data() });
        } else {
          setRoomError("Challenge room no longer exists.");
        }
      },
      () => {
        setRoomError("Unable to sync room right now. Check connection.");
      }
    );
    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, [activeRoomCode]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_STARS_KEY, JSON.stringify(savedStars));
    } catch (e) {
      // ignore storage error
    }
  }, [savedStars]);

  const speakPrompt = (txt) => {
    if (!soundOn || typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(String(txt || "").replace(/<[^>]+>/g, " "))
      );
    } catch (e) {
      // ignore TTS error
    }
  };

  const visibleTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    return NCERT_TOPICS.filter((t) => {
      if (
        !showAllTopics &&
        !(Math.min(...t.grades) <= grade && grade <= Math.max(...t.grades))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.ncertRef.toLowerCase().includes(q) ||
        t.games.some((g) => g.name.toLowerCase().includes(q))
      );
    });
  }, [grade, showAllTopics, topicSearch]);

  const parsePassNames = () => {
    const list = [
      ...new Set(
        passNamesInput
          .split(",")
          .map((n) => sanitizeNickname(n))
          .filter(Boolean)
      ),
    ].slice(0, 10);
    return list;
  };

  const startSoloOrPassGame = (topicId, gameIdx) => {
    const topic = NCERT_TOPICS.find((t) => t.id === topicId) || NCERT_TOPICS[0];
    const game = topic.games[gameIdx] || topic.games[0];
    const passPlayers = parsePassNames();
    setRoomError("");

    const launchGame = () => {
      if (passPlayers.length >= 2) {
        const seedVal = (Date.now() % 900000) + Math.floor(Math.random() * 9999) + 101;
        const rng = createRng(seedVal);
        const questions = generateQuestionSequence(topic, gameIdx, passRoomLevel, 5, rng, false);
        const scores = {};
        const retries = {};
        passPlayers.forEach((p) => {
          scores[p] = 0;
          retries[p] = 0;
        });
        setPassRoom({
          topicId: topic.id,
          gameIdx,
          level: passRoomLevel,
          seed: seedVal,
          names: passPlayers,
          scores,
          retries,
          turnIdx: 0,
          prevOrder: passPlayers.slice(),
        });
        beginQuestionSession({
          mode: "pass",
          topic,
          gameIdx,
          level: passRoomLevel,
          questions,
          playerLabel: passPlayers[0],
        });
        return;
      }

      const freshSeed = Date.now() + Math.floor(Math.random() * 1000000);
      soloRngRef.current = createRng(freshSeed);
      const gameKey = `${topic.id}:${game.id}`;
      const seenHistory = loadSeenHistory(gameKey);
      const questions = generateUniqueQuestionSequence(
        topic,
        gameIdx,
        soloDifficulty,
        8,
        soloRngRef.current,
        true,
        seenHistory
      );
      saveSeenHistory(gameKey, questions.map((q) => q.sig).filter(Boolean));
      const initialLevel = questions[0]?.level || (soloDifficulty === "mixed" ? 1 : Number(soloDifficulty));
      beginQuestionSession({
        mode: "solo",
        topic,
        gameIdx,
        level: initialLevel,
        questions,
        totalCount: questions.length,
        difficultyMode: soloDifficulty,
      });
    };

    promptOptionalEmailBeforeStart(`${topic.title} — ${game.name}`, launchGame);
  };

  const beginQuestionSession = ({
    mode,
    topic,
    gameIdx,
    level,
    questions,
    totalCount = questions.length,
    playerLabel = "",
    roomCode = "",
    difficultyMode = "mixed",
  }) => {
    setSession({
      mode, // "solo" | "pass" | "live"
      topic,
      gameIdx,
      game: topic.games[gameIdx],
      level,
      difficultyMode,
      questions,
      totalCount,
      qIndex: 0,
      firstTryCount: 0,
      attempts: 0,
      hintsUsed: 0,
      streak: 0,
      missedStreak: 0,
      points: 0,
      retryWins: 0,
      transferPassed: false,
      wrongOnCurrent: 0,
      usedHintOnCurrent: false,
      finishedCurrent: false,
      startedAt: Date.now(),
      playerLabel,
      roomCode,
    });
    setNumericAnswer("");
    setSelectedSlices([]);
    setFeedbackHtml(null);
    setDiceCounts(null);
    setView("play");
    if (questions[0]) speakPrompt(questions[0].p);
  };

  // Multi-device challenge room creator
  const handleCreateLiveRoom = async (topicId, gameIdx) => {
    setRoomError("");
    const safeNick = sanitizeNickname(nickname) || "Player 1";
    const topic = NCERT_TOPICS.find((t) => t.id === topicId) || NCERT_TOPICS[0];

    const createNow = async () => {
      const roomCode = generateRoomCode();
      const seedVal = Math.floor(100000 + Math.random() * 899999);
      const pKey = `p_${Date.now()}_${Math.floor(Math.random() * 999)}`;

      const roomPayload = {
        roomCode,
        topicId: topic.id,
        topicTitle: topic.title,
        gameIdx,
        gameName: topic.games[gameIdx].name,
        level: Number(liveRoomLevel),
        questionCount: Number(liveRoomCount),
        seed: seedVal,
        hostKey: pKey,
        status: "open",
        participants: {
          [pKey]: {
            key: pKey,
            name: safeNick,
            avatar: AVATARS[avatarIdx % AVATARS.length],
            points: 0,
            firstTry: 0,
            retries: 0,
            qIndex: 0,
            finished: false,
            cheers: [],
          },
        },
        createdAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, "mathChallengeRooms", roomCode), roomPayload);
        setLivePlayerKey(pKey);
        setActiveRoomCode(roomCode);
        setLiveRoomData(roomPayload);
        setView("live_lobby");
      } catch (e) {
        setRoomError(
          "Could not create live Firestore room right now. Ensure internet access or use Single-Device Pass-and-Play."
        );
      }
    };

    promptOptionalEmailBeforeStart(`Live Math Room: ${topic.title}`, createNow);
  };

  const handleJoinLiveRoom = async (e) => {
    if (e) e.preventDefault();
    setRoomError("");
    const cleanCode = joinCodeInput.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (!cleanCode) {
      setRoomError("Enter the 6-character challenge room code.");
      return;
    }
    const safeNick = sanitizeNickname(nickname) || `Player ${Math.floor(Math.random() * 90 + 10)}`;
    const pKey = `p_${Date.now()}_${Math.floor(Math.random() * 999)}`;

    try {
      const roomRef = doc(db, "mathChallengeRooms", cleanCode);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) {
        setRoomError(`No active challenge room found for code "${cleanCode}".`);
        return;
      }
      const data = snap.data();
      const existingCount = Object.keys(data.participants || {}).length;
      if (existingCount >= 30) {
        setRoomError("This room already has 30 learners (healthy size cap). Please open a second room!");
        return;
      }

      await updateDoc(roomRef, {
        [`participants.${pKey}`]: {
          key: pKey,
          name: safeNick,
          avatar: AVATARS[existingCount % AVATARS.length],
          points: 0,
          firstTry: 0,
          retries: 0,
          qIndex: 0,
          finished: false,
          cheers: [],
        },
      });
      setLivePlayerKey(pKey);
      setActiveRoomCode(cleanCode);
      setView("live_lobby");
    } catch (err) {
      setRoomError("Unable to join room right now. Check connection and try again.");
    }
  };

  const handleStartLiveChallenge = () => {
    if (!liveRoomData) return;
    const topic =
      NCERT_TOPICS.find((t) => t.id === liveRoomData.topicId) || NCERT_TOPICS[0];
    const rng = createRng(liveRoomData.seed);
    const questions = generateQuestionSequence(
      topic,
      liveRoomData.gameIdx,
      liveRoomData.level,
      liveRoomData.questionCount,
      rng,
      false
    );
    const me = liveRoomData.participants?.[livePlayerKey];
    beginQuestionSession({
      mode: "live",
      topic,
      gameIdx: liveRoomData.gameIdx,
      level: liveRoomData.level,
      questions,
      playerLabel: me?.name || nickname,
      roomCode: liveRoomData.roomCode,
    });
  };

  const syncLiveProgress = async (nextSession, finishedFlag = false) => {
    if (!nextSession.roomCode || !livePlayerKey) return;
    try {
      await updateDoc(doc(db, "mathChallengeRooms", nextSession.roomCode), {
        [`participants.${livePlayerKey}.points`]: nextSession.points,
        [`participants.${livePlayerKey}.firstTry`]: nextSession.firstTryCount,
        [`participants.${livePlayerKey}.retries`]: nextSession.retryWins,
        [`participants.${livePlayerKey}.qIndex`]: nextSession.qIndex + (finishedFlag ? 1 : 0),
        [`participants.${livePlayerKey}.finished`]: finishedFlag,
      });
    } catch (e) {
      // non-blocking
    }
  };

  const handleSendCheer = async (targetKey, message) => {
    if (!activeRoomCode || !targetKey) return;
    const target = liveRoomData?.participants?.[targetKey];
    const prevCheers = Array.isArray(target?.cheers) ? target.cheers : [];
    const nextCheers = [...prevCheers.slice(-2), message];
    try {
      await updateDoc(doc(db, "mathChallengeRooms", activeRoomCode), {
        [`participants.${targetKey}.cheers`]: nextCheers,
      });
    } catch (e) {
      // ignore
    }
  };

  const currentQuestion = session?.questions?.[session.qIndex];

  const handleSubmitAnswer = (rawVal) => {
    if (!session || session.finishedCurrent || !currentQuestion) return;
    let isCorrect = false;
    if (currentQuestion.type === "z") {
      isCorrect = selectedSlices.length === currentQuestion.k;
    } else {
      const str = String(rawVal ?? "").trim();
      if (!str) return;
      isCorrect = str === String(currentQuestion.a);
    }

    const next = { ...session, attempts: session.attempts + 1 };

    if (isCorrect) {
      const firstTry = next.wrongOnCurrent === 0 && !next.usedHintOnCurrent;
      next.points += firstTry ? 10 + 2 * Math.min(next.streak, 3) : 5;
      if (!firstTry && next.wrongOnCurrent > 0) next.retryWins += 1;
      if (firstTry) {
        next.firstTryCount += 1;
        next.streak += 1;
        next.missedStreak = 0;
        if (currentQuestion.transfer) next.transferPassed = true;
      } else {
        next.streak = 0;
        next.missedStreak += 1;
      }

      let levelNote = "";
      if (next.mode === "solo" && next.streak >= 2 && next.level < 3 && !currentQuestion.transfer) {
        next.level += 1;
        next.streak = 0;
        levelNote = " Level up!";
      } else if (next.mode === "solo" && next.missedStreak >= 2 && next.level > 1) {
        next.level -= 1;
        next.missedStreak = 0;
        levelNote = " Let's reinforce fundamentals at a comfortable pace.";
      }

      next.finishedCurrent = true;
      setSession(next);
      setFeedbackHtml({
        kind: "ok",
        text: `${firstTry ? "Great thinking!" : "Well solved!"} ${currentQuestion.e}${levelNote}`,
      });
      if (next.mode === "live") {
        syncLiveProgress(next, false);
      }
    } else {
      next.wrongOnCurrent += 1;
      next.streak = 0;
      if (next.wrongOnCurrent >= 3) {
        next.missedStreak += 1;
        next.finishedCurrent = true;
        setSession(next);
        setFeedbackHtml({
          kind: "hint",
          text: `Let's learn from this one together: ${currentQuestion.e}`,
        });
      } else {
        const msg =
          next.wrongOnCurrent === 2
            ? `Good effort — mistakes help our brain grow! Here is a hint: ${currentQuestion.h}`
            : "Not quite yet — take your time and try again!";
        if (next.wrongOnCurrent === 2) next.usedHintOnCurrent = true;
        setSession(next);
        setFeedbackHtml({ kind: "hint", text: msg });
      }
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    const nextIdx = session.qIndex + 1;
    if (nextIdx >= session.totalCount) {
      // Finish session
      if (session.mode === "live") {
        syncLiveProgress(session, true);
        setView("live_lobby");
        return;
      }
      if (session.mode === "pass" && passRoom) {
        const player = passRoom.names[passRoom.turnIdx];
        const nextScores = { ...passRoom.scores, [player]: session.points };
        const nextRetries = { ...passRoom.retries, [player]: session.retryWins };
        const sorted = passRoom.names
          .slice()
          .sort(
            (a, b) =>
              nextScores[b] - nextScores[a] ||
              passRoom.names.indexOf(a) - passRoom.names.indexOf(b)
          );
        setPassRoom({
          ...passRoom,
          scores: nextScores,
          retries: nextRetries,
          prevOrder: sorted,
        });
        setView("pass_turn");
        return;
      }

      // Solo finish -> update stars
      const pct = session.firstTryCount / session.totalCount;
      const stars = pct >= 0.75 && session.transferPassed ? 3 : pct >= 0.5 ? 2 : 1;
      const starKey = `${session.topic.id}:${session.game.id}`;
      setSavedStars((prev) => ({
        ...prev,
        [starKey]: Math.max(prev[starKey] || 0, stars),
      }));
      recordLearnerProgress("mathGames", {
        lastTopic: session.topic?.title || "",
        lastGame: session.game?.title || "",
        stars,
        points: session.points || 0,
      });
      setSession({ ...session, finalStars: stars });
      setView("done");
      return;
    }

    // Advance using pre-generated unique question sequence (with fallback dedupe guard)
    let nextQuestions = session.questions;
    if (session.mode === "solo" && !nextQuestions[nextIdx]) {
      const isTransfer = nextIdx === session.totalCount - 1;
      const usedSet = new Set(nextQuestions.map((x) => x?.sig).filter(Boolean));
      const generated = generateUniqueQuestion(
        session.topic,
        session.gameIdx,
        session.level,
        soloRngRef.current,
        usedSet,
        isTransfer
      );
      nextQuestions = [...nextQuestions, generated];
    }

    const nextLevel = nextQuestions[nextIdx]?.level || session.level;
    setSession({
      ...session,
      questions: nextQuestions,
      qIndex: nextIdx,
      level: nextLevel,
      wrongOnCurrent: 0,
      usedHintOnCurrent: false,
      finishedCurrent: false,
    });
    setNumericAnswer("");
    setSelectedSlices([]);
    setFeedbackHtml(null);
    setDiceCounts(null);
    if (nextQuestions[nextIdx]) speakPrompt(nextQuestions[nextIdx].p);
  };

  const handleToggleSlice = (idx) => {
    if (!session || session.finishedCurrent) return;
    setSelectedSlices((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const handleRollDice100 = () => {
    const counts = Array(13).fill(0);
    for (let i = 0; i < 100; i += 1) {
      const s = Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6) + 1;
      counts[s] += 1;
    }
    setDiceCounts(counts);
  };

  const handlePassToNextPlayer = () => {
    if (!passRoom) return;
    const nextTurn = passRoom.turnIdx + 1;
    const topic = NCERT_TOPICS.find((t) => t.id === passRoom.topicId) || NCERT_TOPICS[0];
    const rng = createRng(passRoom.seed);
    const questions = generateQuestionSequence(
      topic,
      passRoom.gameIdx,
      passRoom.level,
      5,
      rng,
      false
    );
    setPassRoom({ ...passRoom, turnIdx: nextTurn });
    beginQuestionSession({
      mode: "pass",
      topic,
      gameIdx: passRoom.gameIdx,
      level: passRoom.level,
      questions,
      playerLabel: passRoom.names[nextTurn],
    });
  };

  // Sorted participants for live multi-device leaderboard
  const liveStandings = useMemo(() => {
    if (!liveRoomData?.participants) return [];
    return Object.values(liveRoomData.participants).sort(
      (a, b) => (b.points || 0) - (a.points || 0) || (b.firstTry || 0) - (a.firstTry || 0)
    );
  }, [liveRoomData]);

  return (
    <div className="mgl-page">
      <header className="mgl-hero">
        <div className="mgl-hero-inner">
          <div>
            <span className="mgl-kicker">
              16 NCERT Topics × 5 Distinct Games = 80 Learning Games · Multi-Device Challenge
            </span>
            <h1>NCERT Math Games &amp; Multi-Device Discovery Lab</h1>
            <p>
              Age-appropriate games aligned with <strong>NCERT Joyful Mathematics, Maths Mela &amp; Ganita Prakash</strong>{" "}
              (Classes 1–8). Play solo with hints, pass-and-play together, or challenge friends across{" "}
              <strong>different devices at the same time</strong> for healthy learning!
            </p>
          </div>
          <div className="mgl-chips">
            <button
              type="button"
              className="mgl-btn amber"
              onClick={() => setView("generator")}
            >
              ⚙️ Question Generator &amp; Validator
            </button>
          </div>
        </div>
      </header>

      <main className="mgl-main">
        {/* ================= HOME HUB ================= */}
        {view === "home" && (
          <>
            {/* GRADE & TOPIC FILTER CARD */}
            <section className="mgl-card">
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px", alignItems: "center" }}>
                <div>
                  <h2 style={{ margin: "0 0 6px" }}>1. Choose Your Class / Grade (Ages 6–14)</h2>
                  <div className="mgl-chips">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={`mgl-btn ${!showAllTopics && grade === g ? "on" : ""}`}
                        onClick={() => {
                          setShowAllTopics(false);
                          setGrade(g);
                        }}
                      >
                        Grade {g}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`mgl-btn ${showAllTopics ? "on" : ""}`}
                      onClick={() => setShowAllTopics((v) => !v)}
                    >
                      All 16 NCERT Topics
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  <label style={{ fontSize: "0.86rem", fontWeight: 700, color: "#334155" }}>
                    Difficulty:{" "}
                    <select
                      aria-label="Difficulty Mode"
                      value={soloDifficulty}
                      onChange={(e) => setSoloDifficulty(e.target.value)}
                      style={{
                        padding: "9px 10px",
                        borderRadius: "10px",
                        border: "2px solid #cbd5e1",
                        fontSize: "0.9rem",
                        fontWeight: 600,
                      }}
                    >
                      <option value="mixed">Auto Mixed (Level 1 → 2 → 3)</option>
                      <option value="1">Level 1 (Foundational)</option>
                      <option value="2">Level 2 (Standard)</option>
                      <option value="3">Level 3 (Challenge)</option>
                    </select>
                  </label>
                  <input
                    type="search"
                    placeholder="Search NCERT topic or game..."
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "2px solid #cbd5e1",
                      minWidth: "210px",
                      fontSize: "0.95rem",
                    }}
                  />
                </div>
              </div>
            </section>

            {/* MULTI-DEVICE CHALLENGE & PASS-AND-PLAY SETUP */}
            <section className="mgl-card" style={{ borderColor: "#93c5fd", background: "#f8fbff" }}>
              <h2 style={{ marginTop: 0 }}>
                2. Play Together: Live Multi-Device Room OR Single-Device Pass-and-Play
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "16px" }}>
                {/* Live Multi-Device Join */}
                <div style={{ border: "1px solid #cbd5e1", borderRadius: "12px", padding: "12px", background: "#ffffff" }}>
                  <span className="mgl-pill green">Live Multi-Device Sync (Different Phones/Laptops)</span>
                  <p style={{ fontSize: "0.86rem", color: "#475569", margin: "6px 0 10px" }}>
                    Use a first name or fun nickname only. Join a friend&apos;s room code or click{" "}
                    <strong>Live Room</strong> on any topic game below to get the same fair questions simultaneously!
                  </p>
                  <div style={{ display: "grid", gap: "8px" }}>
                    <label style={{ fontSize: "0.84rem" }}>
                      Your First Name / Nickname &amp; Avatar:
                      <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
                        <select
                          value={avatarIdx}
                          onChange={(e) => setAvatarIdx(Number(e.target.value))}
                          style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                        >
                          {AVATARS.map((av, idx) => (
                            <option key={av} value={idx}>
                              {av}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          maxLength={14}
                          placeholder="Nickname (no surname)"
                          style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                        />
                      </div>
                    </label>
                    <form onSubmit={handleJoinLiveRoom} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <input
                        type="text"
                        placeholder="Room Code (e.g. M7K4P2)"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                        style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "140px" }}
                      />
                      <button type="submit" className="mgl-btn primary">
                        Join Live Room →
                      </button>
                    </form>
                    <div style={{ display: "flex", gap: "10px", fontSize: "0.82rem", flexWrap: "wrap" }}>
                      <label>
                        Room Level:{" "}
                        <select
                          value={liveRoomLevel}
                          onChange={(e) => setLiveRoomLevel(Number(e.target.value))}
                        >
                          <option value={1}>Level 1 (Foundational)</option>
                          <option value={2}>Level 2 (Standard)</option>
                          <option value={3}>Level 3 (Challenge)</option>
                        </select>
                      </label>
                      <label>
                        Questions:{" "}
                        <select
                          value={liveRoomCount}
                          onChange={(e) => setLiveRoomCount(Number(e.target.value))}
                        >
                          <option value={5}>5 Questions</option>
                          <option value={8}>8 Questions</option>
                        </select>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Single-Device Pass and Play */}
                <div style={{ border: "1px solid #cbd5e1", borderRadius: "12px", padding: "12px", background: "#ffffff" }}>
                  <span className="mgl-pill indigo">Single-Device Pass-and-Play (2–10 Players)</span>
                  <p style={{ fontSize: "0.86rem", color: "#475569", margin: "6px 0 10px" }}>
                    Sharing one tablet or classroom screen? Enter 2 or more first names separated by commas, then click{" "}
                    <strong>Play</strong> on any game below!
                  </p>
                  <input
                    type="text"
                    value={passNamesInput}
                    onChange={(e) => setPassNamesInput(e.target.value)}
                    placeholder="e.g. Aarav, Diya, Kabir"
                    maxLength={120}
                    style={{ width: "100%", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", marginBottom: "8px" }}
                  />
                  <label style={{ fontSize: "0.84rem" }}>
                    Pass-and-Play Level:{" "}
                    <select
                      value={passRoomLevel}
                      onChange={(e) => setPassRoomLevel(Number(e.target.value))}
                    >
                      <option value={1}>Level 1</option>
                      <option value={2}>Level 2</option>
                      <option value={3}>Level 3</option>
                    </select>
                  </label>
                </div>
              </div>
              {roomError && (
                <div className="mgl-fb hint" role="alert">
                  {roomError}
                </div>
              )}
            </section>

            {/* TOPICS & 5 GAMES EACH */}
            <h2 style={{ margin: "12px 0" }}>
              {showAllTopics
                ? `All ${visibleTopics.length} NCERT Topics (80 Games Total)`
                : `NCERT Topics Recommended for Grade ${grade} (${visibleTopics.length} Topics · ${visibleTopics.length * 5} Games)`}
            </h2>
            <div className="mgl-topic-grid">
              {visibleTopics.map((topic) => (
                <article key={topic.id} className="mgl-card">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}>
                    <span className="mgl-pill indigo">
                      Topic {topic.num} · Grades {Math.min(...topic.grades)}–{Math.max(...topic.grades)}
                    </span>
                    <span className="mgl-pill green">5 Distinct Games</span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{topic.title}</h3>
                  <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "6px" }}>
                    {topic.ncertRef}
                  </div>
                  <p style={{ margin: "0 0 8px", fontSize: "0.9rem" }}>{topic.goal}</p>

                  <div className="mgl-games-list">
                    {topic.games.map((g, gIdx) => {
                      const stars = savedStars[`${topic.id}:${g.id}`] || 0;
                      return (
                        <div key={g.id} className="mgl-game-item">
                          <div>
                            <strong style={{ fontSize: "0.92rem" }}>{g.name}</strong>
                            <div style={{ fontSize: "0.76rem", color: "#64748b" }}>
                              {g.mechanic} · {stars > 0 ? "⭐".repeat(stars) : "Ready"}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              className="mgl-btn primary"
                              style={{ minHeight: "36px", padding: "5px 11px", fontSize: "0.82rem" }}
                              onClick={() => startSoloOrPassGame(topic.id, gIdx)}
                            >
                              Play
                            </button>
                            <button
                              type="button"
                              className="mgl-btn"
                              style={{ minHeight: "36px", padding: "5px 10px", fontSize: "0.82rem" }}
                              onClick={() => handleCreateLiveRoom(topic.id, gIdx)}
                            >
                              Live Room
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <details style={{ marginTop: "10px", fontSize: "0.84rem" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 700, color: "#4338ca" }}>
                      Teacher &amp; Parent Learning Notes
                    </summary>
                    <p style={{ margin: "6px 0 0", color: "#475569" }}>
                      <strong>Outcome:</strong> {topic.outcome}
                      <br />
                      <strong>Pedagogy:</strong> {topic.pedagogy}
                      <br />
                      <strong>Purpose:</strong> Healthy concept mastery &amp; cooperative classroom play.
                    </p>
                  </details>
                </article>
              ))}
            </div>
          </>
        )}

        {/* ================= MULTI-DEVICE LIVE CHALLENGE LOBBY & LIVE BOARD ================= */}
        {view === "live_lobby" && liveRoomData && (
          <section className="mgl-card mgl-game-stage">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <div>
                <span className="mgl-pill green">Live Multi-Device Challenge Room</span>
                <h2 style={{ margin: "6px 0 2px" }}>
                  Code: <span style={{ letterSpacing: "0.1em", color: "#4338ca" }}>{liveRoomData.roomCode}</span>
                </h2>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "#475569" }}>
                  {liveRoomData.topicTitle} · {liveRoomData.gameName} · Level {liveRoomData.level} ·{" "}
                  {liveRoomData.questionCount} Fair Seeded Questions
                </p>
              </div>
              <button type="button" className="mgl-btn" onClick={() => setView("home")}>
                ← Home
              </button>
            </div>

            <div className="mgl-fb ok" style={{ marginTop: "12px" }}>
              Share Room Code <strong>{liveRoomData.roomCode}</strong> or link{" "}
              <code>{`${window.location.origin}/math-games?room=${liveRoomData.roomCode}`}</code> with
              friends or students on different phones, tablets, or laptops — everyone receives the exact same questions simultaneously!
            </div>

            <div style={{ margin: "16px 0" }}>
              <h3>Connected Learners &amp; Live Healthy Scoreboard ({liveStandings.length})</h3>
              {liveStandings.map((p, idx) => (
                <div
                  key={p.key}
                  className={`mgl-leaderboard-row ${p.key === livePlayerKey ? "me" : ""}`}
                >
                  <div>
                    <strong>
                      {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}{" "}
                      {p.avatar} {p.name}
                    </strong>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      Progress: {p.qIndex || 0}/{liveRoomData.questionCount}{" "}
                      {p.finished ? "✓ Finished" : "Playing"} · First-Try: {p.firstTry || 0}
                      {p.retries > 0 ? ` · Steady Retries: ${p.retries}` : ""}
                      {Array.isArray(p.cheers) && p.cheers.length > 0 && ` · ${p.cheers[p.cheers.length - 1]}`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                    <strong>{p.points || 0} pts</strong>
                    {p.key !== livePlayerKey &&
                      CHEER_MESSAGES.slice(0, 2).map((msg) => (
                        <button
                          key={msg}
                          type="button"
                          className="mgl-btn"
                          style={{ minHeight: "32px", padding: "3px 8px", fontSize: "0.75rem" }}
                          onClick={() => handleSendCheer(p.key, msg)}
                        >
                          {msg}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mgl-chips">
              <button type="button" className="mgl-btn primary" onClick={handleStartLiveChallenge}>
                Start / Resume This Challenge on My Device →
              </button>
              <button
                type="button"
                className="mgl-btn"
                onClick={() => {
                  try {
                    navigator.clipboard?.writeText(
                      `${window.location.origin}/math-games?room=${liveRoomData.roomCode}`
                    );
                  } catch (e) {
                    // ignore
                  }
                }}
              >
                Copy Invite Link
              </button>
            </div>
          </section>
        )}

        {/* ================= ACTIVE GAME STAGE ================= */}
        {view === "play" && session && currentQuestion && (
          <section className="mgl-card mgl-game-stage">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                className="mgl-btn"
                onClick={() => setView(session.mode === "live" ? "live_lobby" : "home")}
              >
                ← {session.mode === "live" ? "Live Scoreboard" : "Exit"}
              </button>
              <strong>
                {session.topic.title} — {session.game.name}
                {session.playerLabel ? ` · ${session.playerLabel}` : ""} · {session.points} pts
              </strong>
              <button
                type="button"
                className="mgl-btn"
                onClick={() => setSoundOn((s) => !s)}
                aria-label="Toggle Voice Readout"
              >
                {soundOn ? "🔊 Voice ON" : "🔈 Voice"}
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
              <span className="mgl-pill indigo">
                Level {currentQuestion.level || session.level}
                {session.difficultyMode === "mixed" ? " · Auto Mix" : ""}
              </span>
              <span style={{ fontSize: "0.86rem", color: "#64748b" }}>
                {currentQuestion.transfer
                  ? "⭐ Transfer Challenge"
                  : `Question ${session.qIndex + 1} of ${session.totalCount}`}
              </span>
            </div>

            <div className="mgl-bar" aria-hidden="true">
              <div
                className="mgl-bar-fill"
                style={{ width: `${(session.qIndex / session.totalCount) * 100}%` }}
              />
            </div>

            <div className="mgl-question-prompt" aria-live="polite">
              {currentQuestion.p}
            </div>

            {/* VISUAL AREA */}
            {currentQuestion.vis && !String(currentQuestion.vis).includes("data-sim") && (
              <div
                className="mgl-visual"
                dangerouslySetInnerHTML={{ __html: currentQuestion.vis }}
              />
            )}

            {/* DICE SIMULATOR LAB */}
            {currentQuestion.vis && String(currentQuestion.vis).includes("data-sim") && (
              <div style={{ textAlign: "center", margin: "12px 0" }}>
                <button type="button" className="mgl-btn amber" onClick={handleRollDice100}>
                  🎲 Roll 2 Dice 100 Times
                </button>
                {diceCounts && (
                  <>
                    <div className="mgl-hist" aria-live="polite">
                      {diceCounts.slice(2).map((val, idx) => {
                        const mx = Math.max(1, ...diceCounts.slice(2));
                        return (
                          <div
                            key={idx + 2}
                            className="mgl-hist-col"
                            style={{ height: `${Math.max(14, (val / mx) * 100)}px` }}
                            title={`Sum ${idx + 2}: ${val} rolls`}
                          >
                            {val}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      Observed sums 2 to 12 across 100 fair rolls
                    </div>
                  </>
                )}
              </div>
            )}

            {/* MULTIPLE CHOICE INPUT */}
            {currentQuestion.type === "c" && (
              <div className="mgl-opts">
                {currentQuestion.o.map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    className="mgl-opt-btn"
                    disabled={session.finishedCurrent}
                    onClick={() => handleSubmitAnswer(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* NUMERIC INPUT */}
            {currentQuestion.type === "n" && (
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginTop: "12px" }}>
                <label style={{ fontWeight: 700 }}>
                  Your answer:{" "}
                  <input
                    type="number"
                    value={numericAnswer}
                    disabled={session.finishedCurrent}
                    onChange={(e) => setNumericAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSubmitAnswer(numericAnswer);
                    }}
                    style={{
                      width: "130px",
                      padding: "8px 12px",
                      fontSize: "1.2rem",
                      borderRadius: "10px",
                      border: "2px solid #4f46e5",
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="mgl-btn primary"
                  disabled={session.finishedCurrent}
                  onClick={() => handleSubmitAnswer(numericAnswer)}
                >
                  Check Answer
                </button>
              </div>
            )}

            {/* INTERACTIVE PIZZA SLICE PICKER */}
            {currentQuestion.type === "z" && (
              <div style={{ textAlign: "center", marginTop: "10px" }}>
                <svg viewBox="0 0 200 200" width="220" height="220" role="img" aria-label="Interactive fraction pizza">
                  {Array.from({ length: currentQuestion.n }, (_, i) => {
                    const a0 = (i * 2 * Math.PI) / currentQuestion.n - Math.PI / 2;
                    const a1 = ((i + 1) * 2 * Math.PI) / currentQuestion.n - Math.PI / 2;
                    const x0 = (100 + 90 * Math.cos(a0)).toFixed(1);
                    const y0 = (100 + 90 * Math.sin(a0)).toFixed(1);
                    const x1 = (100 + 90 * Math.cos(a1)).toFixed(1);
                    const y1 = (100 + 90 * Math.sin(a1)).toFixed(1);
                    const active = selectedSlices.includes(i);
                    return (
                      <path
                        key={i}
                        className={`mgl-pizza-slice ${active ? "selected" : ""}`}
                        tabIndex={0}
                        role="button"
                        aria-label={`Pizza slice ${i + 1} of ${currentQuestion.n}`}
                        d={`M100 100 L${x0} ${y0} A90 90 0 0 1 ${x1} ${y1} Z`}
                        onClick={() => handleToggleSlice(i)}
                        onKeyDown={(e) => {
                          if (e.key === " " || e.key === "Enter") {
                            e.preventDefault();
                            handleToggleSlice(i);
                          }
                        }}
                      />
                    );
                  })}
                </svg>
                <div style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: "8px" }}>
                  Selected: {selectedSlices.length} of {currentQuestion.n} slices
                </div>
                <button
                  type="button"
                  className="mgl-btn primary"
                  disabled={session.finishedCurrent}
                  onClick={() => handleSubmitAnswer("pizza")}
                >
                  Check Pizza Order
                </button>
              </div>
            )}

            {/* FEEDBACK */}
            {feedbackHtml && (
              <div className={`mgl-fb ${feedbackHtml.kind}`} role="status">
                {feedbackHtml.text}
                {session.finishedCurrent && (
                  <div style={{ marginTop: "10px" }}>
                    <button type="button" className="mgl-btn primary" onClick={handleNextQuestion}>
                      {session.qIndex + 1 >= session.totalCount ? "Finish Round →" : "Next Question →"}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "14px", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                className="mgl-btn"
                disabled={session.finishedCurrent}
                onClick={() => {
                  setSession({
                    ...session,
                    hintsUsed: session.hintsUsed + 1,
                    usedHintOnCurrent: true,
                  });
                  setFeedbackHtml({ kind: "hint", text: `💡 Hint: ${currentQuestion.h}` });
                }}
              >
                💡 Hint
              </button>
              {session.mode === "live" && (
                <button type="button" className="mgl-btn emerald" onClick={() => setView("live_lobby")}>
                  View Live Device Scoreboard
                </button>
              )}
            </div>
          </section>
        )}

        {/* ================= PASS-AND-PLAY TURN & PODIUM ================= */}
        {view === "pass_turn" && passRoom && (
          <section className="mgl-card mgl-game-stage">
            <h2>
              {passRoom.names[passRoom.turnIdx]}: {session?.points || 0} points
            </h2>
            <p style={{ color: "#475569" }}>
              Private Single-Device Room Scoreboard (Turn {passRoom.turnIdx + 1} of {passRoom.names.length})
            </p>
            {passRoom.prevOrder.map((name, idx) => (
              <div
                key={name}
                className={`mgl-leaderboard-row ${name === passRoom.names[passRoom.turnIdx] ? "me" : ""}`}
              >
                <strong>
                  {idx === 0 ? "🏆 " : ""}
                  {AVATARS[passRoom.names.indexOf(name)]} {name}
                </strong>
                <strong>{passRoom.scores[name] || 0} pts</strong>
              </div>
            ))}

            {passRoom.turnIdx < passRoom.names.length - 1 ? (
              <button type="button" className="mgl-btn primary" onClick={handlePassToNextPlayer}>
                Pass Device to {passRoom.names[passRoom.turnIdx + 1]} →
              </button>
            ) : (
              <div>
                <h3>Healthy Podium &amp; Effort Recognition</h3>
                {(() => {
                  const mxRetry = Math.max(...Object.values(passRoom.retries));
                  const neverGaveUp = passRoom.names.filter(
                    (n) => passRoom.retries[n] === mxRetry && mxRetry > 0
                  );
                  return neverGaveUp.length > 0 ? (
                    <p>🌟 <strong>Never Gave Up (Persistence):</strong> {neverGaveUp.join(", ")}</p>
                  ) : null;
                })()}
                <div className="mgl-chips">
                  <button
                    type="button"
                    className="mgl-btn primary"
                    onClick={() => startSoloOrPassGame(passRoom.topicId, passRoom.gameIdx)}
                  >
                    Play Another Round
                  </button>
                  <button type="button" className="mgl-btn" onClick={() => setView("home")}>
                    Home
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================= SOLO SUMMARY ================= */}
        {view === "done" && session && (
          <section className="mgl-card mgl-game-stage">
            <h1>
              {"⭐".repeat(session.finalStars || 1)} {session.topic.title} — {session.game.name} Complete!
            </h1>
            <p>
              First-try thoughtful solves: <strong>{session.firstTryCount} of {session.totalCount}</strong>
              <br />
              Total attempts: {session.attempts} · Hints used: {session.hintsUsed} · Transfer challenge:{" "}
              {session.transferPassed ? "passed ✅" : "keep exploring"} · Level reached: {session.level}
            </p>
            <div className="mgl-chips">
              <button
                type="button"
                className="mgl-btn primary"
                onClick={() => startSoloOrPassGame(session.topic.id, session.gameIdx)}
              >
                Play Again
              </button>
              <button
                type="button"
                className="mgl-btn amber"
                onClick={() => handleCreateLiveRoom(session.topic.id, session.gameIdx)}
              >
                Challenge Friends Across Devices
              </button>
              <button type="button" className="mgl-btn" onClick={() => setView("home")}>
                Back to All 16 Topics
              </button>
            </div>
          </section>
        )}

        {/* ================= QUESTION GENERATOR & VALIDATOR STUDIO ================= */}
        {view === "generator" && (
          <section className="mgl-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h2 style={{ margin: 0 }}>Question Generator &amp; Automated Validator</h2>
                <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.88rem" }}>
                  Inspect sample problems or run bulk integrity validation across all 16 NCERT topics × 5 games × 3 levels.
                </p>
              </div>
              <button type="button" className="mgl-btn" onClick={() => setView("home")}>
                ← Back to Games
              </button>
            </div>

            <div className="mgl-chips" style={{ marginTop: "14px", alignItems: "center" }}>
              <label>
                Topic:{" "}
                <select
                  value={genTopicId}
                  onChange={(e) => {
                    setGenTopicId(e.target.value);
                    setGenGameIdx(0);
                  }}
                >
                  {NCERT_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.num}. {t.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Game:{" "}
                <select
                  value={genGameIdx}
                  onChange={(e) => setGenGameIdx(Number(e.target.value))}
                >
                  {(NCERT_TOPICS.find((t) => t.id === genTopicId) || NCERT_TOPICS[0]).games.map(
                    (g, i) => (
                      <option key={g.id} value={i}>
                        {g.name}
                      </option>
                    )
                  )}
                </select>
              </label>
              <label>
                Level:{" "}
                <select value={genLevel} onChange={(e) => setGenLevel(Number(e.target.value))}>
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
              </label>

              <button
                type="button"
                className="mgl-btn primary"
                onClick={() => {
                  const topic = NCERT_TOPICS.find((t) => t.id === genTopicId) || NCERT_TOPICS[0];
                  const rng = createRng(Date.now());
                  setGenSamples(generateQuestionSequence(topic, genGameIdx, genLevel, 5, rng, true));
                }}
              >
                Generate 5 Sample Questions
              </button>
              <button
                type="button"
                className="mgl-btn emerald"
                onClick={() => setValidationReport(runGeneratorValidationSuite(25))}
              >
                Validate All 80 Games (6,000 Questions)
              </button>
            </div>

            {genSamples.length > 0 && (
              <div style={{ marginTop: "14px", display: "grid", gap: "10px" }}>
                {genSamples.map((q, i) => (
                  <div key={i} className="mgl-game-item" style={{ display: "block" }}>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      {q.transfer ? "Transfer Version" : `Question ${i + 1}`}
                    </div>
                    <strong>{q.p}</strong>
                    <div style={{ fontSize: "0.86rem", marginTop: "4px" }}>
                      <strong>Answer:</strong> {q.type === "z" ? `${q.k}/${q.n}` : q.a} ·{" "}
                      <em>Hint: {q.h}</em>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {validationReport && (
              <div style={{ marginTop: "16px" }}>
                <div className={`mgl-fb ${validationReport.totalProblems === 0 ? "ok" : "hint"}`}>
                  Checked <strong>{validationReport.totalChecked}</strong> generated questions across{" "}
                  <strong>{validationReport.topicCount} NCERT Topics</strong> and{" "}
                  <strong>{validationReport.gameCount} Games</strong> — Problems found:{" "}
                  <strong>{validationReport.totalProblems}</strong>
                </div>
                <div className="mgl-table-wrap" style={{ maxHeight: "340px", overflow: "auto", marginTop: "10px" }}>
                  <table className="mgl-table">
                    <thead>
                      <tr>
                        <th>Topic</th>
                        <th>Game</th>
                        <th>Level</th>
                        <th>Checked</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validationReport.rows.map((r, idx) => (
                        <tr key={idx}>
                          <td>{r.topicTitle}</td>
                          <td>{r.gameName}</td>
                          <td>{r.level}</td>
                          <td>{r.checked}</td>
                          <td>{r.problems === 0 ? "✅ 0 errors" : `❌ ${r.problems}`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
