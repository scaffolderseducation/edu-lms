import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { generateEnglishOmrTest } from "../utils/englishOmrEngine";
import "./EnglishOmrMaster.css";

const LETTERS = "ABCD";

const OPTIONS = {
  Grade: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  Topic: [
    "Mixed",
    "Grammar",
    "Vocabulary",
    "Reading comprehension",
    "Verbal ability",
    "Subject-verb agreement",
    "Tenses",
    "Active and passive voice",
    "Direct and indirect speech",
    "Prepositions",
    "Synonyms and antonyms",
    "Idioms and phrases",
    "One-word substitution",
  ],
  Difficulty: [
    "Foundation",
    "Intermediate",
    "Advanced",
    "Competition",
    "Olympiad",
  ],
  Exam: [
    "School practice",
    "English Olympiad",
    "Sainik School style",
    "Navodaya style",
    "Military School style",
    "Scholarship exam",
  ],
  Questions: [10, 20, 25, 50],
  Minutes: [10, 20, 30, 45, 60],
  Marks: [1, 2, 4],
  Negative: ["Off", "¼ of marks", "⅓ of marks"],
};

function formatClock(secs) {
  const s = Math.max(0, secs);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function EnglishOmrMaster() {
  const [cfg, setCfg] = useState({
    Grade: "6",
    Topic: "Mixed",
    Difficulty: "Intermediate",
    Exam: "School practice",
    Questions: "10",
    Minutes: "10",
    Marks: "1",
    Negative: "Off",
  });

  const [phase, setPhase] = useState("home"); // home | ready | test | result
  const [testSet, setTestSet] = useState(null);

  // Active test state
  const [curIdx, setCurIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [seen, setSeen] = useState({});
  const [flagged, setFlagged] = useState({});
  const [askSubmit, setAskSubmit] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [usedSeconds, setUsedSeconds] = useState(0);

  const finishTest = useCallback(() => {
    setUsedSeconds((prev) => {
      if (phase !== "test") return prev;
      const totalAllowed = Number(testSet?.cfg?.Minutes || 10) * 60;
      return Math.min(
        totalAllowed,
        Math.max(1, Math.round((Date.now() - startTime) / 1000))
      );
    });
    setPhase("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase, startTime, testSet]);

  useEffect(() => {
    if (phase !== "test") return undefined;
    if (secondsLeft <= 0) {
      finishTest();
      return undefined;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, secondsLeft, finishTest]);

  const handleGenerate = () => {
    const generated = generateEnglishOmrTest(cfg);
    setTestSet(generated);
    setPhase("ready");
  };

  const handleStartTest = () => {
    if (!testSet) return;
    setCurIdx(0);
    setAnswers({});
    setSeen({ 0: true });
    setFlagged({});
    setAskSubmit(false);
    setStartTime(Date.now());
    setSecondsLeft(Number(testSet.cfg.Minutes) * 60);
    setPhase("test");
  };

  const goToQuestion = (idx) => {
    setCurIdx(idx);
    setSeen((prev) => ({ ...prev, [idx]: true }));
  };

  // Compute results
  const computeResult = () => {
    if (!testSet) return null;
    const N = testSet.list.length;
    const byArea = {};
    let ok = 0;
    let attempted = 0;

    testSet.list.forEach((item, n) => {
      if (!byArea[item.area]) byArea[item.area] = [0, 0];
      byArea[item.area][1] += 1;
      if (answers[n] !== undefined) attempted += 1;
      if (answers[n] === item.answer) {
        ok += 1;
        byArea[item.area][0] += 1;
      }
    });

    const m = Number(testSet.cfg.Marks) || 1;
    const negFactor =
      testSet.cfg.Negative === "¼ of marks"
        ? m / 4
        : testSet.cfg.Negative === "⅓ of marks"
        ? m / 3
        : 0;
    const rawScore = ok * m - (attempted - ok) * negFactor;
    const score = Number(rawScore.toFixed(2));
    const accuracy = attempted ? Math.round((ok / attempted) * 100) : 0;

    return { N, byArea, ok, attempted, m, score, accuracy };
  };

  const activeQuestion = testSet?.list?.[curIdx];
  const answeredCount = Object.keys(answers).length;
  const resultSummary = phase === "result" ? computeResult() : null;

  return (
    <div className="eom-root">
      <main className="eom-main eom-screen-only">
        <div className="eom-topbar">
          <Link to="/students" className="eom-back-link">
            ← Back to Student Portal
          </Link>
          <span className="eom-free-pill">Free Grades 3–12 OMR Practice</span>
        </div>

        {phase === "home" && (
          <>
            <h1>English OMR Competition Master</h1>
            <p>Master English. Practise Smart. Compete Confidently.</p>
            <div className="eom-box eom-form">
              {Object.entries(OPTIONS).map(([key, vals]) => (
                <label key={key}>
                  {key}
                  <select
                    value={cfg[key]}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                  >
                    {vals.map((val) => (
                      <option key={val} value={String(val)}>
                        {val}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="eom-main-btn"
                onClick={handleGenerate}
              >
                Generate test
              </button>
              {testSet && (
                <button type="button" onClick={() => setPhase("ready")}>
                  Back to last set
                </button>
              )}
            </div>

            <p role="status">
              Original practice questions covering Grammar, Vocabulary,
              Comprehension, and Verbal Ability. Ready for on-screen OMR or
              printed test sheets.
            </p>
          </>
        )}

        {phase === "ready" && testSet && (
          <>
            <h1>Test ready</h1>
            <p>
              {testSet.list.length} questions, {testSet.cfg.Minutes} minutes, ID{" "}
              {testSet.id}.
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="eom-main-btn"
                onClick={handleStartTest}
              >
                Start on screen
              </button>
              <button type="button" onClick={() => window.print()}>
                Print Paper + OMR + Key
              </button>
              <button type="button" onClick={() => setPhase("home")}>
                New settings
              </button>
            </div>
            <p>
              Printing produces the question paper, OMR bubble sheet, and
              teacher’s answer key on separate pages; remove the key before
              handing out.
            </p>
          </>
        )}

        {phase === "test" && testSet && activeQuestion && (
          <>
            <div className="eom-row">
              <b>
                Question {curIdx + 1} of {testSet.list.length}
              </b>
              <b role="timer">{formatClock(secondsLeft)}</b>
            </div>

            <div className="eom-box">
              {activeQuestion.q}
              {activeQuestion.options.map((optText, j) => (
                <button
                  key={j}
                  type="button"
                  className="eom-opt"
                  aria-pressed={answers[curIdx] === j}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [curIdx]: j }))
                  }
                >
                  <span className="eom-bub">{LETTERS[j]}</span>
                  <span>{optText}</span>
                </button>
              ))}

              <div className="eom-row">
                <button
                  type="button"
                  onClick={() => goToQuestion(Math.max(0, curIdx - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({
                      ...prev,
                      [curIdx]: !prev[curIdx],
                    }))
                  }
                >
                  {flagged[curIdx] ? "Unmark" : "Mark for review"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[curIdx];
                      return next;
                    })
                  }
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() =>
                    goToQuestion(
                      Math.min(testSet.list.length - 1, curIdx + 1)
                    )
                  }
                >
                  Next
                </button>
              </div>
            </div>

            <div className="eom-nav">
              {testSet.list.map((_, n) => {
                const cls = [
                  answers[n] !== undefined ? "done" : seen[n] ? "seen" : "",
                  flagged[n] ? "flag" : "",
                  n === curIdx ? "cur" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={n}
                    type="button"
                    className={cls}
                    onClick={() => goToQuestion(n)}
                  >
                    {n + 1}
                  </button>
                );
              })}
            </div>

            <p>
              Filled: answered. Dashed: visited, unanswered. Gold ring: marked.
            </p>

            {askSubmit ? (
              <div className="eom-box">
                Answered {answeredCount}, unanswered{" "}
                {testSet.list.length - answeredCount}.
                <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="eom-main-btn"
                    onClick={finishTest}
                  >
                    Submit now
                  </button>
                  <button type="button" onClick={() => setAskSubmit(false)}>
                    Keep working
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="eom-main-btn"
                onClick={() => setAskSubmit(true)}
              >
                Submit test
              </button>
            )}
          </>
        )}

        {phase === "result" && testSet && resultSummary && (
          <>
            <h1>
              You scored {resultSummary.score} out of{" "}
              {resultSummary.N * resultSummary.m}
            </h1>
            <p>
              Correct {resultSummary.ok}, incorrect{" "}
              {resultSummary.attempted - resultSummary.ok}, unanswered{" "}
              {resultSummary.N - resultSummary.attempted}. Accuracy:{" "}
              {resultSummary.accuracy}%. Time: {formatClock(usedSeconds)}.
            </p>
            <p>
              {Object.entries(resultSummary.byArea).map(([area, [c, tot]]) => (
                <span key={area} style={{ display: "block" }}>
                  {area}: {c}/{tot}
                </span>
              ))}
            </p>

            {testSet.list.map((item, n) => {
              const userAns = answers[n];
              const isCorrect = userAns === item.answer;
              return (
                <div key={n} className="eom-box">
                  <div>
                    {n + 1}. {item.q}
                  </div>
                  <div
                    style={{
                      color: isCorrect
                        ? "var(--eom-ok)"
                        : "var(--eom-rose)",
                      fontWeight: 600,
                    }}
                  >
                    Your answer:{" "}
                    {userAns !== undefined
                      ? item.options[userAns]
                      : "not answered"}
                  </div>
                  <div>
                    Correct: {LETTERS[item.answer]}. {item.options[item.answer]}
                  </div>
                  <div>{item.why}</div>
                </div>
              );
            })}

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="eom-main-btn"
                onClick={handleStartTest}
              >
                Retry this set
              </button>
              <button type="button" onClick={() => setPhase("home")}>
                New test
              </button>
              <button type="button" onClick={() => window.print()}>
                Print Paper + OMR + Key
              </button>
            </div>
          </>
        )}
      </main>

      {/* PRINTABLE QUESTION PAPER + OMR SHEET + TEACHER ANSWER KEY */}
      {testSet && (
        <main className="eom-print-only">
          <h1>English OMR Competition Master</h1>
          <p>
            Grade {testSet.cfg.Grade}, {testSet.cfg.Exam}. Test ID {testSet.id}
          </p>
          {testSet.list.map((item, i) => (
            <p key={i} className="eom-q">
              {i + 1}. {item.q}
              {"\n"}
              {item.options
                .map((optText, j) => `(${LETTERS[j]}) ${optText}`)
                .join("\n")}
            </p>
          ))}

          <section className="eom-page">
            <h1>English OMR Competition Master</h1>
            <p>
              Grade {testSet.cfg.Grade}, {testSet.cfg.Exam}. Test ID{" "}
              {testSet.id}
            </p>
            <p>Name: ______________________ Roll no.: ________ Grade: ____</p>
            <p>Date: ____________ Fill one bubble completely with a dark pen.</p>
            <div className="eom-sheet">
              {testSet.list.map((_, i) => (
                <div key={i}>
                  <b>{i + 1}</b>
                  {[...LETTERS].map((l) => (
                    <span key={l} className="eom-bub">
                      {l}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="eom-page">
            <h1>English OMR Competition Master</h1>
            <h2>Teacher’s answer key</h2>
            {testSet.list.map((item, i) => (
              <p key={i} className="eom-q">
                {i + 1}. {LETTERS[item.answer]}: {item.why}
              </p>
            ))}
          </section>
        </main>
      )}
    </div>
  );
}

export default EnglishOmrMaster;
