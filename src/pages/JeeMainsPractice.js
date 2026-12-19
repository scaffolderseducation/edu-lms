import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CUSTOM_JEE_QUESTIONS } from "../data/customQuestions";
import "./JeeMainsPractice.css";

// ---- Configuration (versioned). Confirm against the current NTA Information Bulletin. ----
const PATTERN = {
  version: "2026-default",
  minutesPerQuestion: 2.4,
  marking: { mcq: { c: 4, w: -1, u: 0 }, num: { c: 4, w: -1, u: 0 } },
  note: "Default as reported for JEE Main 2026 Paper 1; verify with NTA before relying on it.",
};

// ---- Base sample bank merged with CUSTOM_JEE_QUESTIONS from src/data/customQuestions.js ----
const BASE_BANK = [
  { id: "M1", s: "Mathematics", ch: "Complex Numbers", t: "mcq", q: "If z = 1 + i, then |z⁸| equals", o: ["4", "8", "16", "32"], a: 2, sol: "|z| = √(1²+1²) = √2. So |z⁸| = |z|⁸ = (√2)⁸ = 2⁴ = 16." },
  { id: "M2", s: "Mathematics", ch: "Integral Calculus", t: "mcq", q: "∫₀¹ x·e^(x²) dx equals", o: ["e − 1", "(e − 1)/2", "e/2", "(e + 1)/2"], a: 1, sol: "Put u = x², du = 2x dx. The integral becomes (1/2)∫₀¹ eᵘ du = (1/2)(e − 1)." },
  { id: "M3", s: "Mathematics", ch: "Permutations and Combinations", t: "num", q: "The number of distinct arrangements of all the letters of the word LEVEL is ____.", a: 30, sol: "5 letters with L repeated 2 times and E repeated 2 times: 5!/(2!·2!) = 120/4 = 30." },
  { id: "M4", s: "Mathematics", ch: "Limits and Continuity", t: "num", q: "lim (x→0) (1 − cos 2x)/x² equals ____.", a: 2, sol: "1 − cos 2x = 2 sin²x. So the limit = 2·(sin x/x)² → 2·1 = 2." },
  { id: "M5", s: "Mathematics", ch: "Matrices and Determinants", t: "num", q: "If A = [[1, 2],[0, 1]], the element in the first row, second column of A⁵ is ____.", a: 10, sol: "Aⁿ = [[1, 2n],[0, 1]] (by induction, since the product adds the off-diagonal entries). For n = 5 the entry is 10." },
  { id: "P1", s: "Physics", ch: "Kinematics", t: "num", q: "A car starts from rest with constant acceleration 2 m/s². The distance covered in 5 s, in metres, is ____.", a: 25, sol: "s = ut + ½at² = 0 + ½(2)(5²) = 25 m." },
  { id: "P2", s: "Physics", ch: "Current Electricity", t: "mcq", q: "Resistors of 6 Ω and 3 Ω are connected in parallel. The equivalent resistance is", o: ["9 Ω", "2 Ω", "4.5 Ω", "18 Ω"], a: 1, sol: "1/R = 1/6 + 1/3 = 1/2, so R = 2 Ω." },
  { id: "P3", s: "Physics", ch: "Dual Nature of Matter and Radiation", t: "mcq", q: "Photons of wavelength 620 nm have energy approximately (use E(eV) = 1240/λ(nm))", o: ["1 eV", "2 eV", "3 eV", "4 eV"], a: 1, sol: "E = 1240/620 = 2 eV." },
  { id: "P4", s: "Physics", ch: "Work, Energy and Power", t: "num", q: "A body is dropped from a height of 20 m (g = 10 m/s², no air resistance). Its speed on reaching the ground, in m/s, is ____.", a: 20, sol: "Energy conservation: ½mv² = mgh, so v = √(2gh) = √(2·10·20) = √400 = 20 m/s." },
  { id: "P5", s: "Physics", ch: "Capacitance", t: "mcq", q: "Two capacitors of 4 µF each are connected in series. The equivalent capacitance is", o: ["8 µF", "4 µF", "2 µF", "1 µF"], a: 2, sol: "1/C = 1/4 + 1/4 = 1/2, so C = 2 µF." },
  { id: "C1", s: "Chemistry", ch: "Some Basic Concepts in Chemistry", t: "mcq", q: "The amount of CO₂ in 4.4 g of the gas is (molar mass of CO₂ = 44 g/mol)", o: ["0.01 mol", "0.1 mol", "1 mol", "10 mol"], a: 1, sol: "n = mass / molar mass = 4.4 / 44 = 0.1 mol." },
  { id: "C2", s: "Chemistry", ch: "Chemical Bonding", t: "mcq", q: "The molecular shape of NH₃ is", o: ["Trigonal planar", "Tetrahedral", "Trigonal pyramidal", "Linear"], a: 2, sol: "N has 3 bond pairs and 1 lone pair (4 electron pairs, sp³). The lone pair makes the shape trigonal pyramidal." },
  { id: "C3", s: "Chemistry", ch: "Equilibrium", t: "num", q: "The pH of a 0.01 M aqueous solution of HCl (a strong acid, fully ionised) is ____.", a: 2, sol: "[H⁺] = 0.01 = 10⁻² M, so pH = −log(10⁻²) = 2." },
  { id: "C4", s: "Chemistry", ch: "Nomenclature (Organic)", t: "mcq", q: "The IUPAC name of CH₃–CH(CH₃)–CH₂–OH is", o: ["2-Methylpropan-1-ol", "2-Methylpropan-2-ol", "Butan-2-ol", "Butan-1-ol"], a: 0, sol: "The longest chain containing the –OH carbon has 3 carbons (propane); –OH is on C1 and a methyl group is on C2: 2-methylpropan-1-ol." },
  { id: "C5", s: "Chemistry", ch: "Redox Reactions", t: "num", q: "The oxidation state of chromium in K₂Cr₂O₇ is ____.", a: 6, sol: "2(+1) + 2x + 7(−2) = 0 gives 2x = 12, so x = +6." },
];

const BANK = [
  ...BASE_BANK,
  ...(CUSTOM_JEE_QUESTIONS || []).map((q, idx) => ({
    id: q.id || `J-CUSTOM-${idx + 1}`,
    ...q,
  })),
];

function store(k, v) {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
    return v;
  } catch (e) {
    return null;
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isRight(q, v) {
  if (v === undefined || v === "" || Number.isNaN(v)) return false;
  return q.t === "mcq" ? v === q.a : Math.abs(Number(v) - Number(q.a)) < 1e-9;
}

function OriginTags({ q }) {
  return (
    <div>
      <span className="jmp-tag">{q.s}</span>
      <span className="jmp-tag">{q.ch}</span>
      <span className="jmp-tag">Original practice question</span>
      <span className="jmp-tag">Draft, not yet reviewed</span>
    </div>
  );
}

export default function JeeMainsPractice() {
  const [ack, setAck] = useState(() => store("jmp_ack") === "1");
  const [subFilter, setSubFilter] = useState("All");
  const [chpFilter, setChpFilter] = useState("All");
  const [cnt, setCnt] = useState(5);
  const [warnMsg, setWarnMsg] = useState("");

  const [session, setSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const subjects = [
    "All",
    ...BANK.map((q) => q.s).filter((v, i, a) => a.indexOf(v) === i),
  ];
  const chapters = [
    "All",
    ...BANK.filter((q) => subFilter === "All" || q.s === subFilter)
      .map((q) => q.ch)
      .filter((v, i, a) => a.indexOf(v) === i),
  ];

  const sessionDone = session?.done;
  const sessionMode = session?.mode;
  const sessionEnd = session?.end;

  useEffect(() => {
    if (sessionDone !== false || sessionMode !== "test" || !sessionEnd) return undefined;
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
    const id = setInterval(updateTimer, 500);
    return () => clearInterval(id);
  }, [sessionDone, sessionMode, sessionEnd]);

  const startSession = (mode) => {
    if (!ack) {
      setWarnMsg("Please tick the acknowledgement checkbox above first.");
      return;
    }
    store("jmp_ack", "1");
    const pool = BANK.filter(
      (q) =>
        (subFilter === "All" || q.s === subFilter) &&
        (chpFilter === "All" || q.ch === chpFilter)
    );
    if (!pool.length) {
      setWarnMsg("No questions for this selection yet.");
      return;
    }
    const n = Math.max(1, Math.min(Number(cnt) || 1, pool.length));
    const qs = shuffle(pool).slice(0, n);
    const durationMs = Math.round(n * PATTERN.minutesPerQuestion * 60000);
    setWarnMsg("");
    setSession({
      mode,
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
  };

  const goIndex = (nextIdx) => {
    if (!session) return;
    const bounded = Math.max(0, Math.min(session.qs.length - 1, nextIdx));
    setSession({
      ...session,
      cur: bounded,
      vis: { ...session.vis, [bounded]: true },
      confirmSubmit: false,
    });
  };

  const submitTimed = () => {
    if (!session || session.done) return;
    setSession({
      ...session,
      done: true,
      auto: false,
      took: Math.min(Date.now(), session.end) - session.t0,
      confirmSubmit: false,
    });
  };

  const formatTimer = (secs) => {
    const m = Math.floor(Math.max(0, secs) / 60);
    const s = Math.max(0, secs) % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="jmp-root">
      <main className="jmp-main">
        <div className="jmp-topbar">
          <div className="jmp-topbar-links">
            <Link to="/students" className="jmp-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/math-mastery" className="jmp-back-link">
              Math Mastery →
            </Link>
            <Link to="/science-mastery" className="jmp-back-link">
              Science Mastery →
            </Link>
          </div>
          <span className="jmp-pill">Free JEE Main Paper 1 Practice</span>
        </div>

        {/* HOME VIEW */}
        {!session && (
          <>
            <h1>JEE Mains Practice</h1>
            <p className="jmp-mu">
              Practice and revision for JEE Main Paper 1 (B.E./B.Tech.) by Scaffolders Education.
            </p>

            <div className="jmp-card">
              <strong>Please read</strong>
              <p className="jmp-mu">
                This is an independent practice tool. It is not affiliated with or endorsed by NTA, the IITs or any examination authority. Practice questions here are original questions created for practice and are not previous-year questions or official papers. Errors can occur; always refer to official NTA notifications for the syllabus, pattern and rules. Your results show how you did on these practice questions only and do not predict your JEE Main score, rank or admission.
              </p>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={ack}
                  onChange={(e) => {
                    setAck(e.target.checked);
                    if (e.target.checked) setWarnMsg("");
                  }}
                />
                <span>I have read and understood this.</span>
              </label>
            </div>

            <div className="jmp-card">
              <h2>Create a practice set</h2>
              <div className="jmp-row">
                <label>
                  Subject{" "}
                  <select
                    aria-label="Subject"
                    value={subFilter}
                    onChange={(e) => {
                      setSubFilter(e.target.value);
                      setChpFilter("All");
                    }}
                  >
                    {subjects.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Chapter{" "}
                  <select
                    aria-label="Chapter"
                    value={chpFilter}
                    onChange={(e) => setChpFilter(e.target.value)}
                  >
                    {chapters.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Questions{" "}
                  <input
                    aria-label="Questions"
                    type="number"
                    min={1}
                    max={BANK.length}
                    value={cnt}
                    onChange={(e) => setCnt(e.target.value)}
                    style={{ width: "78px" }}
                  />
                </label>
              </div>

              {warnMsg && (
                <p style={{ color: "var(--jmp-no)", fontWeight: 600, margin: "10px 0 0" }}>
                  {warnMsg}
                </p>
              )}

              <div className="jmp-row" style={{ marginTop: "12px" }}>
                <button
                  type="button"
                  className="jmp-p"
                  onClick={() => startSession("learn")}
                >
                  Learning mode (instant feedback)
                </button>
                <button
                  type="button"
                  className="jmp-p"
                  onClick={() => startSession("test")}
                >
                  Timed test
                </button>
              </div>

              <p className="jmp-mu" style={{ marginBottom: 0 }}>
                Question bank: {BANK.length} sample questions (expandable via custom content registry). Timed test duration: {PATTERN.minutesPerQuestion} minutes per question. Marking: +4 correct, −1 incorrect, 0 unattempted ({PATTERN.note})
              </p>
            </div>
          </>
        )}

        {/* ACTIVE SESSION VIEW */}
        {session && !session.done && (() => {
          const i = session.cur;
          const q = session.qs[i];
          const learn = session.mode === "learn";
          const locked = learn && Boolean(session.checked[i]);
          const chosen = session.ans[i];
          const answeredRight = isRight(q, chosen);

          return (
            <>
              <div className="jmp-row" style={{ justifyContent: "space-between" }}>
                <strong>{learn ? "Learning mode" : "Timed test"}</strong>
                {!learn && (
                  <span className="jmp-timer">{formatTimer(secondsLeft)}</span>
                )}
              </div>

              <div className="jmp-card">
                <OriginTags q={q} />
                <p>
                  <strong>
                    Q{i + 1} of {session.qs.length}.
                  </strong>{" "}
                  {q.q}
                </p>

                {q.t === "mcq" ? (
                  <div>
                    {q.o.map((optText, k) => {
                      let cls = "jmp-opt";
                      if (chosen === k) cls += " sel";
                      if (locked) {
                        if (k === q.a) cls += " good";
                        else if (chosen === k) cls += " bad";
                      }
                      return (
                        <button
                          key={k}
                          type="button"
                          className={cls}
                          disabled={locked}
                          onClick={() =>
                            setSession({
                              ...session,
                              ans: { ...session.ans, [i]: k },
                            })
                          }
                        >
                          {String.fromCharCode(65 + k)}. {optText}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="number"
                    step="any"
                    aria-label="Numerical answer"
                    placeholder="Enter a number"
                    disabled={locked}
                    value={chosen === undefined ? "" : chosen}
                    onChange={(e) => {
                      const val =
                        e.target.value === "" ? undefined : Number(e.target.value);
                      const nextAns = { ...session.ans };
                      if (val === undefined) delete nextAns[i];
                      else nextAns[i] = val;
                      setSession({ ...session, ans: nextAns });
                    }}
                  />
                )}

                {locked && (
                  <div className="jmp-sol">
                    <strong
                      style={{
                        color: answeredRight ? "var(--jmp-ok)" : "var(--jmp-no)",
                      }}
                    >
                      {answeredRight ? "Correct answer" : "Incorrect answer"}
                    </strong>
                    {q.t === "num" && (
                      <>
                        <br />
                        Correct value: {q.a}
                      </>
                    )}
                    <br />
                    {q.sol}
                  </div>
                )}
              </div>

              {learn ? (
                <div className="jmp-row">
                  <button
                    type="button"
                    className="jmp-p"
                    disabled={locked || chosen === undefined}
                    onClick={() =>
                      setSession({
                        ...session,
                        checked: { ...session.checked, [i]: true },
                      })
                    }
                  >
                    Check answer
                  </button>
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => goIndex(i - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (i < session.qs.length - 1) goIndex(i + 1);
                      else setSession({ ...session, done: true });
                    }}
                  >
                    {i < session.qs.length - 1 ? "Next" : "Finish"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="jmp-row">
                    <button
                      type="button"
                      className="jmp-p"
                      onClick={() => {
                        const nextRev = { ...session.rev };
                        delete nextRev[i];
                        const nextCur = Math.min(session.qs.length - 1, i + 1);
                        setSession({
                          ...session,
                          rev: nextRev,
                          cur: nextCur,
                          vis: { ...session.vis, [nextCur]: true },
                          confirmSubmit: false,
                        });
                      }}
                    >
                      Save &amp; Next
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCur = Math.min(session.qs.length - 1, i + 1);
                        setSession({
                          ...session,
                          rev: { ...session.rev, [i]: true },
                          cur: nextCur,
                          vis: { ...session.vis, [nextCur]: true },
                          confirmSubmit: false,
                        });
                      }}
                    >
                      Mark for Review &amp; Next
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextAns = { ...session.ans };
                        delete nextAns[i];
                        setSession({ ...session, ans: nextAns });
                      }}
                    >
                      Clear Response
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSession({
                          ...session,
                          confirmSubmit: true,
                        })
                      }
                    >
                      Submit Test
                    </button>
                  </div>

                  {session.confirmSubmit && (
                    <div className="jmp-card" style={{ borderColor: "var(--jmp-ac)" }}>
                      <strong>Submit the test now?</strong>
                      <div className="jmp-row" style={{ marginTop: "8px" }}>
                        <button
                          type="button"
                          className="jmp-p"
                          onClick={submitTimed}
                        >
                          Confirm Submit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSession({ ...session, confirmSubmit: false })
                          }
                        >
                          Continue Test
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="jmp-card">
                    <div className="jmp-pal">
                      {session.qs.map((qItem, k) => {
                        let cls = "";
                        if (session.ans[k] !== undefined) {
                          cls = session.rev[k] ? "r" : "a";
                        } else if (session.rev[k]) {
                          cls = "r";
                        } else if (session.vis[k]) {
                          cls = "n";
                        }
                        if (k === i) cls += " c";
                        return (
                          <button
                            key={qItem.id}
                            type="button"
                            className={cls.trim()}
                            onClick={() => goIndex(k)}
                          >
                            {k + 1}
                          </button>
                        );
                      })}
                    </div>
                    <p className="jmp-mu" style={{ marginBottom: 0 }}>
                      Green: answered. Orange: marked for review. Red: visited, not answered. Plain: not visited.
                    </p>
                  </div>
                </>
              )}
            </>
          );
        })()}

        {/* RESULT VIEW */}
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
            if (v === undefined) {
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
              [chp, `${q.s} – ${q.ch}`],
            ].forEach(([mapObj, key]) => {
              const row = (mapObj[key] = mapObj[key] || { n: 0, c: 0, m: 0 });
              row.n += 1;
              row.m += sc;
              if (sc === m.c) row.c += 1;
            });
          });

          const att = c + w;

          return (
            <>
              <h1>Results</h1>
              {session.auto && (
                <p className="jmp-mu">
                  Time ran out, so the test was submitted automatically.
                </p>
              )}

              <div className="jmp-card">
                <h2>
                  {session.mode === "test"
                    ? `${tot} / ${max} marks`
                    : `${c} of ${session.qs.length} correct`}
                </h2>
                <p>
                  Correct {c} · Incorrect {w} · Unattempted {u} · Accuracy{" "}
                  {att ? Math.round((100 * c) / att) : 0}% of attempted
                  {session.took ? ` · Time ${Math.round(session.took / 1000)} s` : ""}
                </p>
                <p className="jmp-mu" style={{ marginBottom: 0 }}>
                  These are your results on practice questions only and do not predict your JEE Main score, rank or admission.
                </p>
              </div>

              {[
                ["Subject-wise", subj],
                ["Chapter-wise", chp],
              ].map(([title, obj]) => (
                <div key={title} className="jmp-card jmp-sc">
                  <h2>{title}</h2>
                  <table>
                    <thead>
                      <tr>
                        <th />
                        <th>Questions</th>
                        <th>Correct</th>
                        <th>Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(obj).map((k) => (
                        <tr key={k}>
                          <td>{k}</td>
                          <td>{obj[k].n}</td>
                          <td>{obj[k].c}</td>
                          <td>{obj[k].m}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}

              <h2>Question review</h2>
              {session.qs.map((q, i) => {
                const v = session.ans[i];
                const ok = isRight(q, v);
                const your =
                  v === undefined
                    ? "Not attempted"
                    : q.t === "mcq"
                    ? `${String.fromCharCode(65 + v)}. ${q.o[v]}`
                    : v;
                const right =
                  q.t === "mcq"
                    ? `${String.fromCharCode(65 + q.a)}. ${q.o[q.a]}`
                    : q.a;
                const delta =
                  v === undefined
                    ? "0"
                    : ok
                    ? `+${PATTERN.marking[q.t].c}`
                    : `${PATTERN.marking[q.t].w}`;

                return (
                  <div key={q.id} className="jmp-card">
                    <OriginTags q={q} />
                    <p>
                      <strong>Q{i + 1}.</strong> {q.q}
                    </p>
                    <p>
                      Your answer: {your} · Correct answer: {right} ·{" "}
                      <strong
                        style={{
                          color:
                            v === undefined
                              ? "var(--jmp-mu)"
                              : ok
                              ? "var(--jmp-ok)"
                              : "var(--jmp-no)",
                        }}
                      >
                        {delta}
                      </strong>
                    </p>
                    <div className="jmp-sol">{q.sol}</div>
                  </div>
                );
              })}

              <div className="jmp-row">
                <button
                  type="button"
                  className="jmp-p"
                  onClick={() => setSession(null)}
                >
                  New practice set
                </button>
              </div>
            </>
          );
        })()}
      </main>
    </div>
  );
}
