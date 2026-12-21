import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  JEE_2027_UNITS,
  JEE_30_CBTS,
  JEE_2026_PYQ_WEIGHTAGE,
  buildFull3HourCbtPaper,
  buildJeeCustomSession,
} from "../data/jeePracticeEngine";
import {
  promptOptionalEmailBeforeStart,
  recordLearnerProgress,
} from "../utils/learnerSession";
import "./JeeMainsPractice.css";

const LS_CBT_DONE_KEY = "scaffolders_jee_30cbts_done_v1";

function loadCompletedCbts() {
  try {
    const raw = localStorage.getItem(LS_CBT_DONE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

// Authentic JEE Main 2027 Paper 1 Configuration (+4 / -1 for both Section A MCQ & Section B Numerical)
const PATTERN = {
  version: "JEE Main 2027 Paper 1 (75 Qs · 300 Marks · 180 Min CBT)",
  fullCbtDurationMs: 180 * 60 * 1000, // Exact 3 hours (10,800 seconds)
  minutesPerQuestion: 2.4,
  marking: { mcq: { c: 4, w: -1, u: 0 }, num: { c: 4, w: -1, u: 0 } },
};

function store(k, v) {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
    return v;
  } catch (e) {
    return null;
  }
}

function isRight(q, v) {
  if (v === undefined || v === "" || Number.isNaN(Number(v))) return false;
  return q.t === "mcq"
    ? Number(v) === Number(q.a)
    : Math.abs(Number(v) - Number(q.a)) < 1e-6;
}

function formatHms(secs) {
  const safe = Math.max(0, Math.floor(secs));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function JeeMainsPractice() {
  const [ack, setAck] = useState(() => store("jmp_ack") === "1");
  const [homeTab, setHomeTab] = useState("cbt"); // "cbt" | "weightage" | "syllabus"
  const [subFilter, setSubFilter] = useState("All");
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [cnt, setCnt] = useState(15);
  const [warnMsg, setWarnMsg] = useState("");
  const [cbtMix, setCbtMix] = useState("ALL_MPC"); // ALL_MPC | MP | PC | MC | SINGLE
  const [cbtRange, setCbtRange] = useState("ALL"); // ALL | 1-10 | 11-20 | 21-30
  const [usePyqWeightage, setUsePyqWeightage] = useState(true);
  const [pyqSubjectTab, setPyqSubjectTab] = useState("Mathematics");
  const [completedCbts, setCompletedCbts] = useState(loadCompletedCbts);

  // Active exam / practice session
  const [session, setSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [reviewFilter, setReviewFilter] = useState("all"); // "all" | "wrong" | "unattempted" | "correct"

  const filteredSyllabusUnits = useMemo(() => {
    return JEE_2027_UNITS.filter(
      (u) => subFilter === "All" || u.s === subFilter
    );
  }, [subFilter]);

  const sessionDone = session?.done;
  const sessionMode = session?.mode;
  const sessionEnd = session?.end;

  useEffect(() => {
    if (!session || !session.done) return;
    recordLearnerProgress("jeeMains", {
      lastTitle: session.title || session.mode || "JEE Practice",
      mode: session.mode,
      completedCbts: completedCbts.length,
      totalQuestions: session.qs?.length || 0,
    });
  }, [session, completedCbts.length]);

  useEffect(() => {
    if (sessionDone !== false || (sessionMode !== "test" && sessionMode !== "cbt") || !sessionEnd) {
      return undefined;
    }
    const updateTimer = () => {
      const leftMs = sessionEnd - Date.now();
      if (leftMs <= 0) {
        setSecondsLeft(0);
        setSession((prev) =>
          prev && !prev.done
            ? {
                ...prev,
                done: true,
                auto: true,
                took: prev.end - prev.t0,
              }
            : prev
        );
      } else {
        setSecondsLeft(Math.floor(leftMs / 1000));
      }
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [sessionDone, sessionMode, sessionEnd]);

  const ensureAck = () => {
    if (!ack) {
      setWarnMsg("Please tick the acknowledgement checkbox above first.");
      return false;
    }
    store("jmp_ack", "1");
    setWarnMsg("");
    return true;
  };

  useEffect(() => {
    try {
      localStorage.setItem(LS_CBT_DONE_KEY, JSON.stringify(completedCbts));
    } catch (e) {
      // ignore storage write error
    }
  }, [completedCbts]);

  const visibleCbts = useMemo(() => {
    if (cbtRange === "1-10") return JEE_30_CBTS.filter((c) => c.cbtNumber <= 10);
    if (cbtRange === "11-20") return JEE_30_CBTS.filter((c) => c.cbtNumber >= 11 && c.cbtNumber <= 20);
    if (cbtRange === "21-30") return JEE_30_CBTS.filter((c) => c.cbtNumber >= 21);
    return JEE_30_CBTS;
  }, [cbtRange]);

  // Start Authentic 3-Hour Full Paper 1 CBT (75 Questions, 300 Marks, 180:00)
  const startFull3HourCbt = ({
    seed = Date.now() + Math.floor(Math.random() * 900000),
    title = "JEE (Main) 2027 Paper 1 — Full 3-Hour Free CBT Mock",
    cbtNumber = null,
    subjectsOverride = null,
    unitOverride = "ALL",
  } = {}) => {
    if (!ensureAck()) return;
    const launch = () => {
      let subjects = subjectsOverride;
      if (!subjects) {
        if (cbtMix === "MP") subjects = ["Mathematics", "Physics"];
        else if (cbtMix === "PC") subjects = ["Physics", "Chemistry"];
        else if (cbtMix === "MC") subjects = ["Mathematics", "Chemistry"];
        else if (cbtMix === "SINGLE" && subFilter !== "All") subjects = [subFilter];
        else subjects = ["Mathematics", "Physics", "Chemistry"];
      }
      const qs = buildFull3HourCbtPaper(seed, {
        subjects,
        unitId: unitOverride,
        usePyqWeightage,
      });
      const durationMs = PATTERN.fullCbtDurationMs;
      setSession({
        mode: "cbt",
        cbtNumber,
        cbtSubjects: subjects,
        title,
        qs,
        ans: {},
        vis: { 0: true },
        rev: {},
        cur: 0,
        done: false,
        auto: false,
        checked: {},
        end: Date.now() + durationMs,
        t0: Date.now(),
        took: 0,
        confirmSubmit: false,
      });
      setSecondsLeft(Math.floor(durationMs / 1000));
      setReviewFilter("all");
    };
    promptOptionalEmailBeforeStart(title, launch);
  };

  // Start Chapter / Unit / Subject Learning or Quick Timed Session
  const startCustomSession = (
    mode,
    overrideSub = subFilter,
    overrideUnit = unitFilter,
    overrideCnt = cnt
  ) => {
    if (!ensureAck()) return;
    const sessionTitle =
      overrideUnit === "ALL"
        ? `JEE Main Practice — ${overrideSub} (${overrideCnt} Qs)`
        : `Unit Focus: ${overrideUnit} (${overrideCnt} Qs)`;
    const launch = () => {
      const qs = buildJeeCustomSession({
        subject: overrideSub,
        unitId: overrideUnit,
        count: Number(overrideCnt) || 15,
        seed: Date.now() + Math.floor(Math.random() * 500000),
      });
      if (!qs.length) {
        setWarnMsg("No questions matched this unit filter. Try selecting a broader subject or mixed units.");
        return;
      }
      const durationMs = Math.round(qs.length * PATTERN.minutesPerQuestion * 60000);
      setSession({
        mode,
        title:
          overrideUnit === "ALL"
            ? `JEE Main Practice — ${overrideSub} (${qs.length} Qs)`
            : `Unit Focus: ${overrideUnit} (${qs.length} Qs)`,
        qs,
        ans: {},
        vis: { 0: true },
        rev: {},
        cur: 0,
        done: false,
        auto: false,
        checked: {},
        end: mode === "test" ? Date.now() + durationMs : 0,
        t0: Date.now(),
        took: 0,
        confirmSubmit: false,
      });
      if (mode === "test") {
        setSecondsLeft(Math.floor(durationMs / 1000));
      }
      setReviewFilter("all");
    };
    promptOptionalEmailBeforeStart(sessionTitle, launch);
  };

  const goIndex = (nextIdx) => {
    if (!session) return;
    const bounded = Math.max(0, Math.min(session.qs.length - 1, nextIdx));
    setSession((prev) => ({
      ...prev,
      cur: bounded,
      vis: { ...prev.vis, [bounded]: true },
      confirmSubmit: false,
    }));
  };

  const jumpToSubjectStart = (subj) => {
    if (!session) return;
    const found = session.qs.findIndex((q) => q.s === subj);
    if (found >= 0) goIndex(found);
  };

  const clearCurrentResponse = () => {
    if (!session) return;
    const nextAns = { ...session.ans };
    delete nextAns[session.cur];
    setSession({ ...session, ans: nextAns });
  };

  const submitFinalTest = () => {
    if (!session || session.done) return;
    if (session.cbtNumber && !completedCbts.includes(session.cbtNumber)) {
      setCompletedCbts((prev) => [...prev, session.cbtNumber]);
    }
    setSession({
      ...session,
      done: true,
      auto: false,
      took: Date.now() - session.t0,
      confirmSubmit: false,
    });
  };

  // Palette summary statistics for active CBT/Test
  const paletteStats = useMemo(() => {
    if (!session) return { answered: 0, notAnswered: 0, notVisited: 0, markedOnly: 0, ansAndMarked: 0 };
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let markedOnly = 0;
    let ansAndMarked = 0;
    session.qs.forEach((_, k) => {
      const hasAns = session.ans[k] !== undefined && session.ans[k] !== "";
      const isRev = Boolean(session.rev[k]);
      const isVis = Boolean(session.vis[k]);
      if (hasAns && isRev) ansAndMarked += 1;
      else if (hasAns) answered += 1;
      else if (isRev) markedOnly += 1;
      else if (isVis) notAnswered += 1;
      else notVisited += 1;
    });
    return { answered, notAnswered, notVisited, markedOnly, ansAndMarked };
  }, [session]);

  return (
    <div className="jmp-root">
      <main className={session && !session.done && session.mode === "cbt" ? "jmp-cbt-shell" : "jmp-main"}>
        <div className="jmp-topbar">
          <div className="jmp-topbar-links">
            <Link to="/students" className="jmp-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/math-mastery" className="jmp-back-link">
              Math Mastery →
            </Link>
            <Link to="/neet-practice" className="jmp-back-link">
              NEET Practice →
            </Link>
          </div>
          <span className="jmp-pill">100% Free · JEE (Main) 2027 Paper 1</span>
        </div>

        {/* ================= HOME / LANDING VIEW ================= */}
        {!session && (
          <>
            <h1>JEE Mains Practice &amp; 3-Hour 2027 Paper 1 CBT</h1>
            <p className="jmp-mu">
              Practice and revision for JEE Main 2027 Paper 1 (B.E./B.Tech.) across all{" "}
              <strong>54 Official Syllabus Units</strong> (Mathematics 14 + Physics 20 +
              Chemistry 20), including authentic 3-Hour CBT mock tests.
            </p>

            {/* MANDATORY DISCLAIMER */}
            <div className="jmp-card" style={{ borderColor: "#f59e0b", background: "#fffbeb" }}>
              <strong>Important Practice Disclaimer (Please Read):</strong>
              <p className="jmp-mu" style={{ color: "#78350f", marginTop: "6px" }}>
                This is an independent, free educational practice and CBT simulation tool by
                Scaffolders Education. It is <strong>not</strong> affiliated with, endorsed by, or an
                official examination of NTA or the IITs/NITs. Questions are competition-grade original
                practice items crafted for deep conceptual mastery, not official NTA question papers.
                Always verify official syllabus updates, exam rules, and dates at{" "}
                <strong>jeemain.nta.nic.in</strong>.
              </p>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={ack}
                  onChange={(e) => {
                    setAck(e.target.checked);
                    if (e.target.checked) setWarnMsg("");
                    store("jmp_ack", e.target.checked ? "1" : "0");
                  }}
                />
                I understand this tool is strictly for self-study and practice.
              </label>
              {warnMsg && (
                <div style={{ color: "#b91c1c", fontWeight: 700, marginTop: "8px" }}>
                  {warnMsg}
                </div>
              )}
            </div>

            {/* PROMINENT 3-HOUR FREE CBT BANNER & MIXED SUBJECT CREATOR */}
            <section className="jmp-cbt-banner">
              <span className="jmp-tag" style={{ background: "rgba(255,255,255,0.18)", color: "#fde68a", borderColor: "transparent" }}>
                Authentic 3-Hr Paper 1 CBT · 30+ Mixed Exams · Zero Cost
              </span>
              <h2>Full 3-Hour JEE Main Paper 1 CBT Simulation (Mixed Subjects or Topic)</h2>
              <p>
                Actual exam structure: <strong>75 Questions · 300 Marks · 180 Minutes (03:00:00)</strong>{" "}
                covering <strong>Mathematics (20 MCQ + 5 Numerical)</strong>,{" "}
                <strong>Physics (20 MCQ + 5 Numerical)</strong>, and{" "}
                <strong>Chemistry (20 MCQ + 5 Numerical)</strong> with 5-state NTA Question Palette,
                Section Switching, Mark-for-Review, +4/−1 marking, and comprehensive post-submission
                diagnostic feedback &amp; worked solutions.
              </p>

              <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
                <label style={{ fontSize: "0.9rem", fontWeight: 700, color: "#e0e7ff" }}>
                  CBT Subject Mix:{" "}
                  <select
                    value={cbtMix}
                    onChange={(e) => setCbtMix(e.target.value)}
                    style={{ padding: "8px 10px", borderRadius: "8px", border: "none", fontWeight: 700 }}
                  >
                    <option value="ALL_MPC">All 3 Subjects Mixed (Mathematics + Physics + Chemistry — 75 Qs)</option>
                    <option value="MP">Mixed: Mathematics + Physics (75 Qs · 3 Hrs)</option>
                    <option value="PC">Mixed: Physics + Chemistry (75 Qs · 3 Hrs)</option>
                    <option value="MC">Mixed: Mathematics + Chemistry (75 Qs · 3 Hrs)</option>
                  </select>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.88rem", color: "#fde68a", fontWeight: 700, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={usePyqWeightage}
                    onChange={(e) => setUsePyqWeightage(e.target.checked)}
                  />
                  Use 2026 PYQ Chapter-wise Weightage
                </label>
              </div>

              <button
                type="button"
                style={{
                  background: "#f59e0b",
                  color: "#111827",
                  border: "none",
                  borderRadius: "10px",
                  padding: "11px 18px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
                onClick={() => startFull3HourCbt()}
              >
                Launch Free 3-Hour Full CBT (75 Qs) →
              </button>
            </section>

            {/* MODE TABS: 30 MIXED 3-HR CBTs | 2026 PYQ WEIGHTAGE | COMPLETE 54-UNIT SYLLABUS */}
            <div className="jmp-tabs" role="tablist">
              <button
                type="button"
                className={`jmp-tab-btn ${homeTab === "cbt" ? "active" : ""}`}
                onClick={() => setHomeTab("cbt")}
              >
                30 Full 3-Hour Mixed CBTs &amp; Topic Drills
              </button>
              <button
                type="button"
                className={`jmp-tab-btn ${homeTab === "weightage" ? "active" : ""}`}
                onClick={() => setHomeTab("weightage")}
              >
                2026 PYQ Chapter-wise Weightage
              </button>
              <button
                type="button"
                className={`jmp-tab-btn ${homeTab === "syllabus" ? "active" : ""}`}
                onClick={() => setHomeTab("syllabus")}
              >
                Complete 54-Unit 2027 Syllabus
              </button>
            </div>

            {homeTab === "cbt" && (
              <>
                {/* 30 DISTINCT MIXED-SUBJECT 3-HOUR CBTs */}
                <section className="jmp-card">
                  <div className="jmp-row" style={{ justifyContent: "space-between", marginBottom: "10px" }}>
                    <div>
                      <h2 style={{ margin: 0 }}>30 Full-Syllabus Mixed 3-Hour CBTs (CBT #1 – #30)</h2>
                      <p className="jmp-mu" style={{ margin: "2px 0 0" }}>
                        Every CBT generates <strong>75 unique questions</strong> (25 Maths + 25 Physics + 25 Chemistry · 300 Marks · 180 Min) weighted by your 2026 Jan &amp; April PYQ analysis.
                      </p>
                    </div>
                    <span className="jmp-pill">{completedCbts.length}/30 Completed</span>
                  </div>

                  <div className="jmp-tabs" style={{ marginBottom: "12px" }}>
                    {[
                      { id: "ALL", label: "All 30 CBTs" },
                      { id: "1-10", label: "Set 1–10" },
                      { id: "11-20", label: "Set 11–20" },
                      { id: "21-30", label: "Set 21–30" },
                    ].map((rngBtn) => (
                      <button
                        key={rngBtn.id}
                        type="button"
                        className={`jmp-tab-btn ${cbtRange === rngBtn.id ? "active" : ""}`}
                        onClick={() => setCbtRange(rngBtn.id)}
                      >
                        {rngBtn.label}
                      </button>
                    ))}
                  </div>

                  <div className="jmp-cbt-30-grid">
                    {visibleCbts.map((cbt) => {
                      const isDone = completedCbts.includes(cbt.cbtNumber);
                      return (
                        <div
                          key={cbt.cbtNumber}
                          className={`jmp-cbt-30-card ${isDone ? "done" : ""}`}
                        >
                          <div>
                            <span className="jmp-tag" style={{ background: "#eef2ff", color: "#3730a3", borderColor: "#c7d2fe" }}>
                              PYQ Weighted
                            </span>
                            <span className="jmp-tag">{cbt.difficulty}</span>
                            {isDone && <span className="jmp-tag" style={{ color: "#15803d", borderColor: "#16a34a" }}>Done ✓</span>}
                            <h4 style={{ margin: "6px 0 4px" }}>{cbt.title}</h4>
                            <p className="jmp-mu" style={{ margin: 0, fontSize: "0.78rem" }}>
                              {cbt.subtitle} · 75 Qs · 300 Marks
                            </p>
                          </div>
                          <button
                            type="button"
                            className="jmp-p"
                            onClick={() =>
                              startFull3HourCbt({
                                seed: cbt.seed,
                                title: cbt.title,
                                cbtNumber: cbt.cbtNumber,
                                subjectsOverride: cbt.subjects,
                              })
                            }
                          >
                            Start 3-Hr CBT #{cbt.cbtNumber} →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="jmp-card">
                  <h2 style={{ marginTop: 0 }}>Topic-Wise &amp; Mixed Subject Custom Practice</h2>
                <div className="jmp-row" style={{ marginBottom: "12px" }}>
                  <label>
                    Subject{" "}
                    <select
                      value={subFilter}
                      onChange={(e) => {
                        setSubFilter(e.target.value);
                        setUnitFilter("ALL");
                      }}
                    >
                      <option value="All">All Subjects Mixed (MPC)</option>
                      <option value="Mathematics">Mathematics (14 Units)</option>
                      <option value="Physics">Physics (20 Units)</option>
                      <option value="Chemistry">Chemistry (20 Units)</option>
                    </select>
                  </label>
                  <label>
                    2027 Syllabus Unit{" "}
                    <select
                      value={unitFilter}
                      onChange={(e) => setUnitFilter(e.target.value)}
                    >
                      <option value="ALL">All Units Mixed</option>
                      {filteredSyllabusUnits.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.id}: {u.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Questions{" "}
                    <select value={cnt} onChange={(e) => setCnt(Number(e.target.value))}>
                      <option value={5}>5 Qs</option>
                      <option value={10}>10 Qs</option>
                      <option value={15}>15 Qs</option>
                      <option value={25}>25 Qs</option>
                      <option value={45}>45 Qs</option>
                    </select>
                  </label>
                </div>
                <div className="jmp-row">
                  <button
                    type="button"
                    className="jmp-p"
                    onClick={() => startCustomSession("learn")}
                  >
                    Learning mode (instant feedback)
                  </button>
                  <button
                    type="button"
                    onClick={() => startCustomSession("test")}
                  >
                    Timed test
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      startFull3HourCbt({
                        title:
                          unitFilter === "ALL"
                            ? `3-Hr Custom CBT (${subFilter === "All" ? "Mixed MPC" : subFilter})`
                            : `3-Hr CBT Leading with ${unitFilter}`,
                        subjectsOverride:
                          subFilter === "All"
                            ? ["Mathematics", "Physics", "Chemistry"]
                            : [subFilter],
                        unitOverride: unitFilter,
                      })
                    }
                  >
                    Create 3-Hr CBT from This Selection
                  </button>
                </div>
              </section>
              </>
            )}

            {homeTab === "weightage" && (() => {
              const subData = JEE_2026_PYQ_WEIGHTAGE[pyqSubjectTab];
              const combinedTotal = subData.janTotal + subData.aprTotal;
              return (
                <section className="jmp-card">
                  <h2 style={{ marginTop: 0 }}>
                    JEE Main 2026 Chapter-wise PYQ Weightage Analysis (Jan + April)
                  </h2>
                  <p className="jmp-mu">
                    Based on <strong>{combinedTotal} PYQ questions per subject</strong> ({subData.janTotal} Jan + {subData.aprTotal} April). All 30 CBTs prioritize these high-yield chapters automatically.
                  </p>
                  <div className="jmp-tabs">
                    {["Mathematics", "Physics", "Chemistry"].map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        className={`jmp-tab-btn ${pyqSubjectTab === sub ? "active" : ""}`}
                        onClick={() => setPyqSubjectTab(sub)}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                  <div
                    className="jmp-card"
                    style={{ background: "#eef2ff", borderColor: "#c7d2fe", padding: "10px 14px", marginBottom: "12px" }}
                  >
                    <strong>{subData.topHighlightLabel}</strong> in {pyqSubjectTab} (highlighted below)
                  </div>
                  <div className="jmp-sc">
                    <table>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Chapter Name</th>
                          <th>Unit</th>
                          <th>Jan</th>
                          <th>April</th>
                          <th>Total</th>
                          <th>Weight %</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subData.chapters.map((row, idx) => {
                          const total = row.jan + row.apr;
                          const pct = ((total / combinedTotal) * 100).toFixed(1);
                          return (
                            <tr
                              key={row.chapter}
                              style={row.highYield ? { background: "#f0fdf4" } : undefined}
                            >
                              <td>{idx + 1}</td>
                              <td>
                                <strong>{row.chapter}</strong>{" "}
                                {row.highYield && (
                                  <span
                                    className="jmp-tag"
                                    style={{ background: "#dcfce7", color: "#166534", borderColor: "#86efac", marginLeft: "4px" }}
                                  >
                                    High Yield
                                  </span>
                                )}
                              </td>
                              <td>{row.unitId}</td>
                              <td>{row.jan}</td>
                              <td>{row.apr}</td>
                              <td><strong>{total}</strong></td>
                              <td>{pct}%</td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => startCustomSession("learn", pyqSubjectTab, row.unitId, 10)}
                                >
                                  Practise
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })()}

            {homeTab === "syllabus" && (
              <section className="jmp-card">
                <h2 style={{ marginTop: 0 }}>Syllabus for JEE (Main) 2027 — All 54 Units</h2>
                <p className="jmp-mu">
                  Select any official Mathematics (14), Physics (20), or Chemistry (20) unit below
                  to launch focused practice questions right away.
                </p>
                <div className="jmp-syl-grid">
                  {JEE_2027_UNITS.map((u) => (
                    <div key={u.id} className="jmp-syl-card">
                      <div>
                        <span className="jmp-tag">{u.s}</span>
                        <span className="jmp-tag">{u.id}</span>
                        <h4 style={{ margin: "6px 0 4px" }}>{u.name}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => startCustomSession("learn", u.s, u.id, 10)}
                      >
                        Practise {u.id} →
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ================= ACTIVE CBT / TEST / LEARNING SESSION ================= */}
        {session && !session.done && (() => {
          const i = session.cur;
          const q = session.qs[i];
          const val = session.ans[i];
          const isCheckedLearn = session.mode === "learn" && Boolean(session.checked[i]);
          const isCbt = session.mode === "cbt" || session.mode === "test";

          return (
            <>
              <div
                className="jmp-card"
                style={{ borderColor: "#f59e0b", background: "#fffbeb", padding: "10px 14px", fontSize: "0.86rem", color: "#78350f" }}
              >
                <strong>Practice Disclaimer:</strong> Free self-study CBT simulation only (not affiliated with NTA). Verify official notices at{" "}
                <strong>jeemain.nta.nic.in</strong>.
              </div>

              {/* CBT / TEST TOP HEADER */}
              <div className="jmp-card">
                <div className="jmp-row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <strong style={{ fontSize: "1.05rem" }}>
                      {session.mode === "test" ? "Timed test" : session.title}
                    </strong>
                    <div className="jmp-mu">
                      Q{i + 1} of {session.qs.length}. ·{" "}
                      {q.cbtSection || (q.t === "mcq" ? "Multiple Choice (+4/−1)" : "Numerical Value (+4/−1)")}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    {isCbt && (
                      <div className={`jmp-timer ${secondsLeft < 600 ? "urgent" : ""}`} aria-live="polite">
                        ⏱ {formatHms(secondsLeft)}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setSession(null)}
                    >
                      Exit
                    </button>
                  </div>
                </div>

                {/* SUBJECT SECTION TABS IN CBT */}
                {session.mode === "cbt" && (
                  <div className="jmp-tabs" style={{ marginTop: "10px", marginBottom: 0 }}>
                    {(session.cbtSubjects || ["Mathematics", "Physics", "Chemistry"]).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        className={`jmp-tab-btn ${q.s === sub ? "active" : ""}`}
                        onClick={() => jumpToSubjectStart(sub)}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className={session.mode === "cbt" ? "jmp-cbt-grid" : ""}>
                {/* QUESTION STAGE */}
                <div className="jmp-card">
                  <div>
                    <span className="jmp-tag">{q.s}</span>
                    <span className="jmp-tag">{q.unitId ? `${q.unitId}: ${q.ch}` : q.ch}</span>
                    <span className="jmp-tag">{q.t === "mcq" ? "Single Correct MCQ" : "Numerical Value"}</span>
                    {q.highYield && (
                      <span className="jmp-tag" style={{ background: "#dcfce7", color: "#166534", borderColor: "#86efac" }}>
                        High-Yield PYQ ({q.pyqWeightPct}%)
                      </span>
                    )}
                    <span className="jmp-tag">{q.sourceKind}</span>
                  </div>

                  <p className="jmp-q" style={{ fontSize: "1.12rem", fontWeight: 700, margin: "12px 0" }}>
                    Q{i + 1}. {q.q}
                  </p>

                  {q.t === "mcq" ? (
                    q.o.map((opt, oi) => {
                      let cls = "jmp-opt";
                      if (isCheckedLearn) {
                        if (oi === q.a) cls += " good";
                        else if (val === oi) cls += " bad";
                      } else if (val === oi) {
                        cls += " sel";
                      }
                      return (
                        <button
                          key={`${q.id}-${oi}`}
                          type="button"
                          className={cls}
                          onClick={() =>
                            setSession((prev) => ({
                              ...prev,
                              ans: { ...prev.ans, [i]: oi },
                            }))
                          }
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                        </button>
                      );
                    })
                  ) : (
                    <div style={{ margin: "14px 0" }}>
                      <label style={{ fontWeight: 700 }}>
                        Numerical answer:{" "}
                        <input
                          type="number"
                          step="any"
                          value={val === undefined ? "" : val}
                          onChange={(e) => {
                            const nextV = e.target.value;
                            setSession((prev) => {
                              const nextAns = { ...prev.ans };
                              if (nextV === "") delete nextAns[i];
                              else nextAns[i] = nextV;
                              return { ...prev, ans: nextAns };
                            });
                          }}
                          style={{
                            padding: "8px 12px",
                            fontSize: "1.08rem",
                            borderRadius: "8px",
                            border: "2px solid var(--jmp-ac)",
                            width: "160px",
                          }}
                        />
                      </label>
                    </div>
                  )}

                  {session.mode === "learn" && val !== undefined && !isCheckedLearn && (
                    <button
                      type="button"
                      className="jmp-p"
                      onClick={() =>
                        setSession((prev) => ({
                          ...prev,
                          checked: { ...prev.checked, [i]: true },
                        }))
                      }
                    >
                      Check Answer &amp; Worked Solution
                    </button>
                  )}

                  {isCheckedLearn && (
                    <div className="jmp-sol">
                      <strong>
                        {isRight(q, val) ? "✓ Correct!" : `Review (Correct: ${q.t === "mcq" ? String.fromCharCode(65 + q.a) : q.a}):`}
                      </strong>{" "}
                      {q.sol}
                    </div>
                  )}

                  {/* NTA CBT ACTION CONTROLS */}
                  <div className="jmp-row" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid var(--jmp-bd)" }}>
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => goIndex(i - 1)}
                    >
                      ← Previous
                    </button>

                    <button type="button" onClick={clearCurrentResponse}>
                      Clear Response
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSession((prev) => ({
                          ...prev,
                          rev: { ...prev.rev, [i]: !prev.rev[i] },
                        }));
                        if (i < session.qs.length - 1) goIndex(i + 1);
                      }}
                    >
                      {session.rev[i] ? "Unmark Review" : "Mark for Review & Next"}
                    </button>

                    {i < session.qs.length - 1 && (
                      <button
                        type="button"
                        className="jmp-p"
                        onClick={() => goIndex(i + 1)}
                      >
                        Save &amp; Next →
                      </button>
                    )}

                    <button
                      type="button"
                      style={{ background: "#15803d", color: "#fff", borderColor: "#15803d" }}
                      onClick={() => setSession((prev) => ({ ...prev, confirmSubmit: true }))}
                    >
                      Submit Test
                    </button>
                  </div>

                  {session.confirmSubmit && (
                    <div className="jmp-card" style={{ marginTop: "12px", borderColor: "var(--jmp-ac)", background: "#f8faff" }}>
                      <strong>Ready to Submit Exam?</strong>
                      <p className="jmp-mu" style={{ margin: "6px 0" }}>
                        Answered: <strong>{paletteStats.answered + paletteStats.ansAndMarked}</strong> (including Answered &amp; Marked for Review) ·
                        Not Answered: <strong>{paletteStats.notAnswered}</strong> ·
                        Marked Only: <strong>{paletteStats.markedOnly}</strong> ·
                        Not Visited: <strong>{paletteStats.notVisited}</strong>
                      </p>
                      <div className="jmp-row">
                        <button type="button" className="jmp-p" onClick={submitFinalTest}>
                          Confirm Submit
                        </button>
                        <button
                          type="button"
                          onClick={() => setSession((prev) => ({ ...prev, confirmSubmit: false }))}
                        >
                          Continue Exam
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* NTA PALETTE PANEL */}
                <div className="jmp-card">
                  <strong style={{ display: "block", marginBottom: "8px" }}>
                    Question Palette ({session.qs.length} Qs)
                  </strong>
                  <div className="jmp-pal">
                    {session.qs.map((item, k) => {
                      const hasAns = session.ans[k] !== undefined && session.ans[k] !== "";
                      const isRev = Boolean(session.rev[k]);
                      const isVis = Boolean(session.vis[k]);
                      let cls = "";
                      if (hasAns && isRev) cls = "am";
                      else if (hasAns) cls = "a";
                      else if (isRev) cls = "m";
                      else if (isVis) cls = "n";
                      if (k === i) cls += " c";
                      return (
                        <button
                          key={item.uid || `${item.id}-${k}`}
                          type="button"
                          className={cls.trim()}
                          onClick={() => goIndex(k)}
                        >
                          {k + 1}
                        </button>
                      );
                    })}
                  </div>
                  <div className="jmp-legend">
                    <div className="jmp-leg-item">
                      <span className="jmp-leg-box" style={{ background: "#15803d" }} />
                      Answered ({paletteStats.answered})
                    </div>
                    <div className="jmp-leg-item">
                      <span className="jmp-leg-box" style={{ background: "#b91c1c" }} />
                      Not Answered ({paletteStats.notAnswered})
                    </div>
                    <div className="jmp-leg-item">
                      <span className="jmp-leg-box" style={{ background: "#6d28d9" }} />
                      Marked Only ({paletteStats.markedOnly})
                    </div>
                    <div className="jmp-leg-item">
                      <span className="jmp-leg-box" style={{ background: "#6d28d9", boxShadow: "inset 0 -3px 0 #4ade80" }} />
                      Ans + Review ({paletteStats.ansAndMarked})
                    </div>
                    <div className="jmp-leg-item">
                      <span className="jmp-leg-box" style={{ background: "#fff" }} />
                      Not Visited ({paletteStats.notVisited})
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}

        {/* ================= POST-SUBMISSION FEEDBACK & COMPLETE ANSWER KEY ================= */}
        {session && session.done && (() => {
          let tot = 0;
          let max = 0;
          let c = 0;
          let w = 0;
          let u = 0;
          const subj = {};
          const chp = {};

          session.qs.forEach((q, i) => {
            const m = PATTERN.marking[q.t];
            const v = session.ans[i];
            let sc = 0;
            max += m.c;
            if (v === undefined || v === "") {
              u += 1;
              sc = m.u;
            } else if (isRight(q, v)) {
              c += 1;
              sc = m.c;
            } else {
              w += 1;
              sc = m.w;
            }
            tot += sc;

            [
              [subj, q.s],
              [chp, `${q.s} — ${q.ch}`],
            ].forEach(([mapObj, key]) => {
              const row = (mapObj[key] = mapObj[key] || { n: 0, c: 0, w: 0, m: 0, max: 0 });
              row.n += 1;
              row.m += sc;
              row.max += m.c;
              if (sc === m.c) row.c += 1;
              else if (sc === m.w) row.w += 1;
            });
          });

          const att = c + w;
          const accuracy = att > 0 ? Math.round((c / att) * 100) : 0;

          const reviewItems = session.qs
            .map((q, idx) => ({ q, idx, val: session.ans[idx] }))
            .filter(({ q, val }) => {
              if (reviewFilter === "correct") return val !== undefined && val !== "" && isRight(q, val);
              if (reviewFilter === "wrong") return val !== undefined && val !== "" && !isRight(q, val);
              if (reviewFilter === "unattempted") return val === undefined || val === "";
              return true;
            });

          return (
            <>
              <div className="jmp-card" style={{ borderColor: "#f59e0b", background: "#fffbeb" }}>
                <strong>Practice Result Notice:</strong> These scores measure your performance on
                practice questions using JEE Main Paper 1 (+4/−1) marking for self-study feedback
                only and do not predict official NTA ranks.
              </div>

              <div className="jmp-card">
                <h1 style={{ marginTop: 0 }}>Results</h1>
                <p className="jmp-mu" style={{ marginTop: 0 }}>{session.title} — CBT Feedback Report</p>
                {session.auto && (
                  <p className="jmp-mu">
                    Timer reached 00:00:00, so your CBT was automatically submitted.
                  </p>
                )}
                <p style={{ fontSize: "1.18rem" }}>
                  Total Score: <strong>{tot} / {max} marks</strong> · Correct: <strong>{c}</strong> ·
                  Incorrect: <strong>{w}</strong> (Negative Marks Lost: <strong>−{w}</strong>) ·
                  Unattempted: <strong>{u}</strong> · Accuracy: <strong>{accuracy}%</strong> ·
                  Time Taken: <strong>{formatHms(session.took / 1000)}</strong>
                </p>

                <div className="jmp-sol" style={{ marginBottom: "14px" }}>
                  <strong>Targeted Feedback:</strong>{" "}
                  {accuracy >= 80
                    ? "Strong conceptual control and accuracy! Now work on increasing speed across remaining unattempted questions."
                    : w > c
                    ? "High negative marking hurt your score — practise skipping uncertain multi-step items unless two options are cleanly eliminated."
                    : "Solid attempt! Review every incorrect and unattempted unit below using the step-by-step NCERT/JEE worked solutions."}
                </div>

                <h3>Subject-wise Breakdown</h3>
                <div className="jmp-sc">
                  <table>
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Correct / Total</th>
                        <th>Incorrect</th>
                        <th>Marks Scored</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(subj).map(([k, r]) => (
                        <tr key={k}>
                          <td><strong>{k}</strong></td>
                          <td>{r.c} / {r.n}</td>
                          <td>{r.w}</td>
                          <td><strong>{r.m} / {r.max}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3 style={{ marginTop: "18px" }}>Chapter-wise Diagnostic Breakdown</h3>
                <div className="jmp-sc" style={{ maxHeight: "260px", overflow: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Syllabus Chapter / Unit</th>
                        <th>Correct / Total</th>
                        <th>Score</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(chp).map(([k, r]) => (
                        <tr key={k}>
                          <td>{k}</td>
                          <td>{r.c} / {r.n}</td>
                          <td>{r.m} / {r.max}</td>
                          <td>{r.c === r.n ? "Strong ✓" : "Revise Formulae & Key Concepts"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="jmp-row" style={{ marginTop: "14px" }}>
                  <button type="button" className="jmp-p" onClick={() => setSession(null)}>
                    ← Back to CBT &amp; Practice Setup
                  </button>
                </div>
              </div>

              {/* COMPLETE QUESTION-BY-QUESTION ANSWER KEY & WORKED SOLUTIONS */}
              <div className="jmp-card">
                <div className="jmp-row" style={{ justifyContent: "space-between", marginBottom: "10px" }}>
                  <h2 style={{ margin: 0 }}>Question review &amp; Complete Answer Key</h2>
                  <div className="jmp-tabs" style={{ marginBottom: 0 }}>
                    {[
                      ["all", `All (${session.qs.length})`],
                      ["wrong", `Incorrect (${w})`],
                      ["unattempted", `Unattempted (${u})`],
                      ["correct", `Correct (${c})`],
                    ].map(([fk, label]) => (
                      <button
                        key={fk}
                        type="button"
                        className={`jmp-tab-btn ${reviewFilter === fk ? "active" : ""}`}
                        onClick={() => setReviewFilter(fk)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {reviewItems.map(({ q, idx, val }) => {
                  const unatt = val === undefined || val === "";
                  const ok = !unatt && isRight(q, val);
                  const correctText =
                    q.t === "mcq"
                      ? `${String.fromCharCode(65 + q.a)}. ${q.o[q.a]}`
                      : String(q.a);
                  const userText = unatt
                    ? "Not Attempted"
                    : q.t === "mcq"
                    ? `${String.fromCharCode(65 + Number(val))}. ${q.o[Number(val)]}`
                    : String(val);

                  return (
                    <div
                      key={`${q.id}-${idx}`}
                      className="jmp-card"
                      style={{
                        borderColor: ok ? "#16a34a" : unatt ? "#94a3b8" : "#dc2626",
                        background: ok ? "#f0fdf4" : unatt ? "#f8fafc" : "#fef2f2",
                      }}
                    >
                      <div>
                        <span className="jmp-tag">{q.s}</span>
                        <span className="jmp-tag">{q.unitId ? `${q.unitId}: ${q.ch}` : q.ch}</span>
                        <span className="jmp-tag">
                          {ok ? "+4 Marks ✓" : unatt ? "0 Marks" : "−1 Mark ✗"}
                        </span>
                      </div>
                      <p style={{ fontWeight: 700, margin: "8px 0" }}>
                        Q{idx + 1}. {q.q}
                      </p>
                      <p style={{ margin: "4px 0", fontSize: "0.92rem" }}>
                        <strong>Your Response:</strong> {userText} &nbsp;|&nbsp;{" "}
                        <strong>Correct Answer:</strong>{" "}
                        <span style={{ color: "#15803d", fontWeight: 700 }}>{correctText}</span>
                      </p>
                      <div className="jmp-sol">
                        <strong>Step-by-Step Solution:</strong> {q.sol}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}
      </main>
    </div>
  );
}
