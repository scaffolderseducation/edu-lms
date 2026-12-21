import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  NEET_UNITS,
  NEET_50_TESTS,
  buildNeetPracticeTest,
} from "../data/neetPracticeEngine";
import {
  promptOptionalEmailBeforeStart,
  recordLearnerProgress,
} from "../utils/learnerSession";
import "./NeetPractice.css";

const LS_DONE_KEY = "scaffolders_neet_completed_days_v1";
const LS_ACK_KEY = "scaffolders_neet_disclaimer_ack_v1";

function loadCompletedDays() {
  try {
    const raw = localStorage.getItem(LS_DONE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export default function NeetPractice() {
  const [ack, setAck] = useState(() => {
    try {
      return localStorage.getItem(LS_ACK_KEY) === "1";
    } catch (e) {
      return false;
    }
  });

  const [tab, setTab] = useState("daily50"); // "daily50" | "custom" | "syllabus"
  const [completedDays, setCompletedDays] = useState(loadCompletedDays);
  const [seriesFilter, setSeriesFilter] = useState("All");

  // Custom Generator Controls
  const [subFilter, setSubFilter] = useState("All");
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [qCount, setQCount] = useState(20);
  const [practiceMode, setPracticeMode] = useState("learning"); // "learning" | "timed"
  const [padSameSubject, setPadSameSubject] = useState(true);

  // Active Test Session
  const [session, setSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(LS_DONE_KEY, JSON.stringify(completedDays));
    } catch (e) {
      // ignore
    }
  }, [completedDays]);

  useEffect(() => {
    if (!session || session.submitted || session.mode !== "timed") return undefined;
    if (secondsLeft <= 0) {
      setSession((prev) => (prev ? { ...prev, submitted: true } : prev));
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [session, secondsLeft]);

  const filteredUnits = useMemo(() => {
    return NEET_UNITS.filter((u) => subFilter === "All" || u.s === subFilter);
  }, [subFilter]);

  const filtered50Tests = useMemo(() => {
    if (seriesFilter === "All") return NEET_50_TESTS;
    if (seriesFilter === "Mixed") {
      return NEET_50_TESTS.filter((t) => t.subject === "All");
    }
    return NEET_50_TESTS.filter((t) => t.subject === seriesFilter);
  }, [seriesFilter]);

  const handleAck = () => {
    setAck(true);
    try {
      localStorage.setItem(LS_ACK_KEY, "1");
    } catch (e) {
      // ignore
    }
  };

  const launchTest = ({
    title,
    subject = "All",
    unitId = "ALL",
    count = 20,
    seed = Date.now(),
    mode = practiceMode,
    dayNumber = null,
    pad = true,
  }) => {
    const startNow = () => {
      const built = buildNeetPracticeTest({
        subject,
        unitId,
        count,
        seed,
        padSameSubject: pad,
      });
      const qList = built.questions;
      setSession({
        title,
        dayNumber,
        mode,
        questions: qList,
        subjectBreakdown: built.subjectBreakdown,
        matchedExactUnitCount: built.matchedExactUnitCount,
        idx: 0,
        answers: {},
        checkedLearning: {},
        submitted: false,
      });
      // Standard NEET pace ~ 1 minute per MCQ (180 mins for 180 MCQs)
      if (mode === "timed") {
        setSecondsLeft(qList.length * 60);
      }
    };
    promptOptionalEmailBeforeStart(title || "NEET Practice Test", startNow);
  };

  const handleFinishSession = () => {
    if (!session) return;
    if (session.dayNumber && !completedDays.includes(session.dayNumber)) {
      setCompletedDays((prev) => [...prev, session.dayNumber]);
    }
    setSession({ ...session, submitted: true });
  };

  useEffect(() => {
    if (!session || !session.submitted) return;
    recordLearnerProgress("neetPractice", {
      lastTitle: session.title || "NEET Practice",
      mode: session.mode,
      completedDays: completedDays.length,
      totalQuestions: session.questions?.length || 0,
    });
  }, [session, completedDays.length]);

  const subjectTagClass = (s) => {
    if (s === "Physics") return "np-tag phy";
    if (s === "Chemistry") return "np-tag chem";
    return "np-tag bio";
  };

  // ================= ACTIVE TEST VIEW =================
  if (session) {
    const qList = session.questions;
    const curQ = qList[session.idx];
    const total = qList.length;

    if (session.submitted) {
      let correct = 0;
      let wrong = 0;
      let unattempted = 0;
      const bySub = {
        Physics: { c: 0, t: 0 },
        Chemistry: { c: 0, t: 0 },
        Biology: { c: 0, t: 0 },
      };
      qList.forEach((item, i) => {
        if (bySub[item.s]) bySub[item.s].t += 1;
        const ans = session.answers[i];
        if (ans === undefined) {
          unattempted += 1;
        } else if (ans === item.a) {
          correct += 1;
          if (bySub[item.s]) bySub[item.s].c += 1;
        } else {
          wrong += 1;
        }
      });
      const score = correct * 4 - wrong;
      const maxScore = total * 4;

      return (
        <div className="np-root">
          <div className="np-main">
            <div className="np-disclaimer-banner">
              <strong>Disclaimer — Practice &amp; Revision Only:</strong> Scores follow standard NEET
              (+4 / −1) practice marking for student self-evaluation. Always verify official rules and
              syllabus on <strong>neet.nta.nic.in</strong> and <strong>nmc.org.in</strong>.
            </div>

            <div className="np-card">
              <h1 style={{ marginTop: 0 }}>{session.title} — Performance &amp; Solution Review</h1>
              <p style={{ fontSize: "1.1rem" }}>
                Score: <strong>{score} / {maxScore}</strong> · Correct: <strong>{correct}</strong> ·
                Incorrect: <strong>{wrong}</strong> · Unattempted: <strong>{unattempted}</strong>
              </p>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "14px" }}>
                <span className="np-tag phy">Physics: {bySub.Physics.c}/{bySub.Physics.t}</span>
                <span className="np-tag chem">Chemistry: {bySub.Chemistry.c}/{bySub.Chemistry.t}</span>
                <span className="np-tag bio">Biology: {bySub.Biology.c}/{bySub.Biology.t}</span>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button type="button" className="np-btn np-btn-primary" onClick={() => setSession(null)}>
                  ← Back to 50 Daily Tests &amp; Generator
                </button>
              </div>
            </div>

            {qList.map((item, i) => {
              const userAns = session.answers[i];
              const isOk = userAns === item.a;
              return (
                <div key={`${item.id}-${i}`} className="np-card">
                  <div>
                    <span className={subjectTagClass(item.s)}>{item.s}</span>
                    <span className="np-tag">{item.unitId}: {item.ch}</span>
                    <span className="np-tag">{item.kind}</span>
                  </div>
                  <p style={{ fontWeight: 700, margin: "8px 0" }}>
                    Q{i + 1}. {item.q}
                  </p>
                  {item.o.map((opt, oi) => (
                    <div
                      key={opt}
                      className={`np-option ${
                        oi === item.a ? "correct" : userAns === oi && !isOk ? "wrong" : ""
                      }`}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}{" "}
                      {oi === item.a ? "✓ (Correct Answer)" : userAns === oi ? "✗ (Your Choice)" : ""}
                    </div>
                  ))}
                  <div className="np-sol-box">
                    <strong>NCERT Deep Explanation:</strong> {item.sol}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    const userChoice = session.answers[session.idx];
    const showLearningCheck =
      session.mode === "learning" && session.checkedLearning[session.idx];

    const mins = Math.floor(secondsLeft / 60);
    const secs = String(secondsLeft % 60).padStart(2, "0");

    return (
      <div className="np-root">
        <div className="np-main">
          <div className="np-topbar">
            <button type="button" className="np-btn np-btn-secondary" onClick={() => setSession(null)}>
              ← Exit Test
            </button>
            <strong>{session.title}</strong>
            {session.mode === "timed" ? (
              <span className="np-tag chem" style={{ fontSize: "0.95rem" }}>
                ⏱ {mins}:{secs}
              </span>
            ) : (
              <span className="np-tag bio">Instant Learning Mode</span>
            )}
          </div>

          <div className="np-disclaimer-banner">
            <strong>Practice Notice:</strong> For educational practice only. Questions &amp;
            solutions support conceptual NEET UG preparation and do not represent official NTA
            papers.
          </div>

          <div className="np-card">
            <div>
              <span className={subjectTagClass(curQ.s)}>{curQ.s}</span>
              <span className="np-tag">{curQ.unitId}: {curQ.ch}</span>
              <span className="np-tag">{curQ.kind}</span>
              <span className="np-tag">
                Question {session.idx + 1} of {total}
              </span>
            </div>

            <p style={{ fontSize: "1.08rem", fontWeight: 700, margin: "12px 0" }}>
              {curQ.q}
            </p>

            {curQ.o.map((opt, oi) => {
              let cls = "np-option";
              if (showLearningCheck) {
                if (oi === curQ.a) cls += " correct";
                else if (userChoice === oi) cls += " wrong";
              } else if (userChoice === oi) {
                cls += " selected";
              }
              return (
                <button
                  key={`${curQ.id}-${oi}`}
                  type="button"
                  className={cls}
                  onClick={() =>
                    setSession((prev) => ({
                      ...prev,
                      answers: { ...prev.answers, [prev.idx]: oi },
                    }))
                  }
                >
                  {String.fromCharCode(65 + oi)}. {opt}
                </button>
              );
            })}

            {session.mode === "learning" && userChoice !== undefined && !showLearningCheck && (
              <button
                type="button"
                className="np-btn np-btn-primary"
                onClick={() =>
                  setSession((prev) => ({
                    ...prev,
                    checkedLearning: { ...prev.checkedLearning, [prev.idx]: true },
                  }))
                }
              >
                Check Answer &amp; Read NCERT Explanation
              </button>
            )}

            {showLearningCheck && (
              <div className="np-sol-box">
                <strong>
                  {userChoice === curQ.a ? "✓ Correct!" : "Review Solution:"}
                </strong>{" "}
                {curQ.sol}
              </div>
            )}

            <div className="np-palette" aria-label="Question Palette">
              {qList.map((_, pi) => (
                <button
                  key={pi}
                  type="button"
                  className={`np-pal-btn ${pi === session.idx ? "cur" : ""} ${
                    session.answers[pi] !== undefined ? "ans" : ""
                  }`}
                  onClick={() => setSession((prev) => ({ ...prev, idx: pi }))}
                >
                  {pi + 1}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginTop: "10px" }}>
              <button
                type="button"
                className="np-btn np-btn-secondary"
                disabled={session.idx === 0}
                onClick={() => setSession((prev) => ({ ...prev, idx: prev.idx - 1 }))}
              >
                ← Previous
              </button>
              <div style={{ display: "flex", gap: "10px" }}>
                {session.idx < total - 1 ? (
                  <button
                    type="button"
                    className="np-btn np-btn-primary"
                    onClick={() => setSession((prev) => ({ ...prev, idx: prev.idx + 1 }))}
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="np-btn np-btn-amber"
                    onClick={handleFinishSession}
                  >
                    Submit &amp; View Scoreboard
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN LANDING VIEW =================
  return (
    <div className="np-root">
      <div className="np-main">
        <div className="np-topbar">
          <div className="np-topbar-links">
            <Link to="/students" className="np-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/jee-mains-practice" className="np-back-link">
              JEE Mains Practice →
            </Link>
          </div>
          <span className="np-tag bio">
            {completedDays.length}/50 Daily Tests Completed
          </span>
        </div>

        {/* PROMINENT MANDATORY DISCLAIMER */}
        <div className="np-disclaimer-banner" role="note">
          <strong>Important Educational Disclaimer (Practice Purpose Only):</strong> This{" "}
          <strong>NEET (UG) Practice Test Generator</strong> is an independent learning aid created
          solely to help students practise daily, build deep NCERT conceptual mastery, and track
          revision across all 50 NMC units. It is <strong>not</strong> affiliated with or an
          official exam of the National Testing Agency (NTA) or National Medical Commission (NMC).
          Always check official notices, syllabus changes, and marking schemes at{" "}
          <strong>neet.nta.nic.in</strong> and <strong>nmc.org.in</strong>.
          {!ack && (
            <div style={{ marginTop: "8px" }}>
              <button type="button" className="np-btn np-btn-amber" onClick={handleAck}>
                I Understand — Start Practising
              </button>
            </div>
          )}
        </div>

        <div className="np-card">
          <span className="np-tag bio">100% Free · All 50 NMC Units</span>
          <span className="np-tag phy">Physics (20 Units)</span>
          <span className="np-tag chem">Chemistry (20 Units)</span>
          <span className="np-tag bio">Biology (10 Units)</span>
          <h1 style={{ margin: "10px 0 6px" }}>NEET (UG) 50-Test Daily &amp; Topic Practice Generator</h1>
          <p style={{ margin: 0, color: "#475569" }}>
            Deep conceptual NCERT MCQs, Statement I/II, practical competencies, and parametric
            numerical problems across <strong>Physics, Chemistry, Botany &amp; Zoology</strong>. Take a
            fresh test every day from the <strong>50-Day Practice Series</strong> or generate custom{" "}
            <strong>Topic-Wise</strong> and <strong>Mixed</strong> tests anytime.
          </p>
        </div>

        {/* MODE SELECTOR */}
        <div className="np-card" style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <strong>Choose Practice Mode:</strong>{" "}
            <label style={{ marginLeft: "10px" }}>
              <input
                type="radio"
                name="npMode"
                checked={practiceMode === "learning"}
                onChange={() => setPracticeMode("learning")}
              />{" "}
              Instant Learning Mode (Immediate NCERT Explanations)
            </label>{" "}
            <label style={{ marginLeft: "12px" }}>
              <input
                type="radio"
                name="npMode"
                checked={practiceMode === "timed"}
                onChange={() => setPracticeMode("timed")}
              />{" "}
              Timed Test Simulation (+4 / −1 Marking)
            </label>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="np-tabs" role="tablist">
          <button
            type="button"
            className={`np-tab-btn ${tab === "daily50" ? "active" : ""}`}
            onClick={() => setTab("daily50")}
          >
            50 Daily Practice Tests (#1–#50)
          </button>
          <button
            type="button"
            className={`np-tab-btn ${tab === "custom" ? "active" : ""}`}
            onClick={() => setTab("custom")}
          >
            Custom Topic-Wise / Mixed Generator
          </button>
          <button
            type="button"
            className={`np-tab-btn ${tab === "syllabus" ? "active" : ""}`}
            onClick={() => setTab("syllabus")}
          >
            Complete 50-Unit NMC Syllabus Map
          </button>
        </div>

        {/* TAB 1: 50 DAILY TESTS */}
        {tab === "daily50" && (
          <section className="np-card">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <h2 style={{ margin: 0 }}>50-Day NEET Practice Test Series</h2>
                <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "#64748b" }}>
                  Take one seeded test every day — alternating Topic-Focused Deep Drills and Full Mixed Grand Sets.
                </p>
              </div>
              <select
                aria-label="Filter 50 daily tests"
                value={seriesFilter}
                onChange={(e) => setSeriesFilter(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              >
                <option value="All">Show All 50 Tests</option>
                <option value="Mixed">Mixed Grand Tests Only (25)</option>
                <option value="Physics">Physics-Focused Tests</option>
                <option value="Chemistry">Chemistry-Focused Tests</option>
                <option value="Biology">Biology-Focused Tests</option>
              </select>
            </div>

            <div className="np-series-grid">
              {filtered50Tests.map((t) => {
                const isDone = completedDays.includes(t.testNumber);
                return (
                  <div key={t.testNumber} className={`np-series-card ${isDone ? "done" : ""}`}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "6px" }}>
                        <span className={t.subject === "All" ? "np-tag bio" : subjectTagClass(t.subject)}>
                          {t.subject === "All" ? "Mixed PCB" : t.subject}
                        </span>
                        {isDone && <span className="np-tag bio">Completed ✓</span>}
                      </div>
                      <h4 style={{ margin: "6px 0 4px", fontSize: "0.95rem" }}>{t.title}</h4>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                        Focus Unit: {t.focusUnit.id} ({t.focusUnit.name}) · {t.recommendedCount} Qs
                      </div>
                    </div>
                    <button
                      type="button"
                      className="np-btn np-btn-primary"
                      onClick={() =>
                        launchTest({
                          title: t.title,
                          subject: t.subject,
                          unitId: t.subject === "All" ? "ALL" : t.focusUnit.id,
                          count: t.recommendedCount,
                          seed: t.seed,
                          dayNumber: t.testNumber,
                          pad: true,
                        })
                      }
                    >
                      Start Test #{t.testNumber} →
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: CUSTOM GENERATOR */}
        {tab === "custom" && (
          <section className="np-card">
            <h2 style={{ marginTop: 0 }}>Custom Topic-Wise &amp; Mixed Test Generator</h2>
            <div className="np-grid-2">
              <label style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                Subject Filter
                <select
                  value={subFilter}
                  onChange={(e) => {
                    setSubFilter(e.target.value);
                    setUnitFilter("ALL");
                  }}
                  style={{ display: "block", width: "100%", padding: "9px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="All">All Subjects Mixed (Physics + Chemistry + Biology)</option>
                  <option value="Physics">Physics Only (20 NMC Units)</option>
                  <option value="Chemistry">Chemistry Only (20 NMC Units)</option>
                  <option value="Biology">Biology Only (10 NMC Units: Botany &amp; Zoology)</option>
                </select>
              </label>

              <label style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                Topic / NMC Unit
                <select
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                  style={{ display: "block", width: "100%", padding: "9px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="ALL">All Units Mixed</option>
                  {filteredUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.id} · {u.name} (Cl. {u.cls})
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                Questions in Test
                <select
                  value={qCount}
                  onChange={(e) => setQCount(Number(e.target.value))}
                  style={{ display: "block", width: "100%", padding: "9px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value={10}>10 Questions (Quick Drill)</option>
                  <option value={20}>20 Questions (Daily Practice)</option>
                  <option value={30}>30 Questions (Deep Revision)</option>
                  <option value={45}>45 Questions (Subject Mock)</option>
                  <option value={75}>75 Questions (Grand Mixed Set)</option>
                </select>
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.86rem", paddingTop: "18px" }}>
                <input
                  type="checkbox"
                  checked={padSameSubject}
                  onChange={(e) => setPadSameSubject(e.target.checked)}
                />
                Include related same-subject revision questions if a single narrow unit has fewer bank items than selected test length
              </label>
            </div>

            <div style={{ marginTop: "16px" }}>
              <button
                type="button"
                className="np-btn np-btn-primary"
                onClick={() =>
                  launchTest({
                    title:
                      unitFilter === "ALL"
                        ? `Custom ${subFilter} NEET Practice (${qCount} Qs)`
                        : `Topic Drill: ${unitFilter} (${qCount} Qs)`,
                    subject: subFilter,
                    unitId: unitFilter,
                    count: qCount,
                    seed: Date.now(),
                    pad: padSameSubject,
                  })
                }
              >
                Generate Fresh Practice Test Now →
              </button>
            </div>
          </section>
        )}

        {/* TAB 3: COMPLETE 50-UNIT SYLLABUS */}
        {tab === "syllabus" && (
          <section className="np-card">
            <h2 style={{ marginTop: 0 }}>Complete NMC / NTA NEET (UG) 50-Unit Syllabus Explorer</h2>
            <p style={{ color: "#475569", fontSize: "0.9rem" }}>
              Click any unit below to immediately generate a focused practice drill leading with that chapter.
            </p>
            <div className="np-grid-2">
              {NEET_UNITS.map((u) => (
                <div key={u.id} className="np-series-card">
                  <div>
                    <span className={subjectTagClass(u.s)}>{u.s}</span>
                    <span className="np-tag">{u.id} · Class {u.cls}</span>
                    <h4 style={{ margin: "6px 0 4px" }}>{u.name}</h4>
                  </div>
                  <button
                    type="button"
                    className="np-btn np-btn-secondary"
                    onClick={() =>
                      launchTest({
                        title: `Unit Practice: ${u.name}`,
                        subject: u.s,
                        unitId: u.id,
                        count: 15,
                        seed: Date.now(),
                        pad: true,
                      })
                    }
                  >
                    Practise {u.id} →
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
