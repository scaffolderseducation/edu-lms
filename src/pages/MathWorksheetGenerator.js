import React, { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { generateWorksheetLocally } from "../utils/mathWorksheetEngine";
import "./MathWorksheetGenerator.css";

const BOARDS = [
  "CBSE",
  "ICSE",
  "ISC",
  "State Board – Andhra Pradesh",
  "State Board – Telangana",
  "State Board – Maharashtra",
  "State Board – Karnataka",
  "State Board – Tamil Nadu",
  "State Board – Kerala",
  "Other State Board",
  "NIOS",
  "Cambridge IGCSE",
  "Cambridge AS & A Level",
  "IB PYP",
  "IB MYP",
  "IB Diploma",
  "American Curriculum",
  "British Curriculum",
  "Other International",
];

const DIFFS = [
  "Beginner / Foundation",
  "Easy",
  "Moderate",
  "Intermediate",
  "Advanced",
  "Challenging",
  "Olympiad Level",
  "Competitive Exam Level",
  "Mixed Difficulty",
];

const TYPES = [
  "MCQ",
  "Fill in the Blanks",
  "True or False",
  "Match the Following",
  "One-Word Answer",
  "Short Answer",
  "Long Answer",
  "Numerical Problem",
  "Word Problem",
  "Application-Based",
  "Case Study",
  "Assertion and Reason",
  "Competency-Based",
  "HOTS",
  "Logical Reasoning",
  "Proof-Based",
  "Real-Life Problem",
  "Olympiad-Style",
];

const TOPICS_BY_BAND = {
  p: [
    "Place value",
    "Addition",
    "Subtraction",
    "Multiplication",
    "Division",
    "Factors and multiples",
    "Fractions",
    "Decimals",
    "Perimeter and area",
    "Time",
    "Money",
    "Data handling",
    "Patterns",
  ],
  m: [
    "Integers",
    "Fractions and decimals",
    "Rational numbers",
    "Exponents and powers",
    "Ratio and proportion",
    "Percentage",
    "Profit and loss",
    "Algebraic expressions",
    "Linear equations",
    "Lines and angles",
    "Triangles",
    "Mensuration",
    "Data handling",
    "Probability",
  ],
  s: [
    "Real numbers",
    "Polynomials",
    "Linear equations in two variables",
    "Quadratic equations",
    "Arithmetic progressions",
    "Coordinate geometry",
    "Similar triangles",
    "Circles",
    "Trigonometry",
    "Surface areas and volumes",
    "Statistics",
    "Probability",
  ],
  h: [
    "Sets",
    "Relations and functions",
    "Trigonometric functions",
    "Complex numbers",
    "Permutations and combinations",
    "Binomial theorem",
    "Sequences and series",
    "Straight lines",
    "Limits",
    "Derivatives",
    "Integrals",
    "Matrices",
    "Determinants",
    "Vectors",
    "Probability",
  ],
};

function getBand(gradeNum) {
  if (gradeNum <= 5) return "p";
  if (gradeNum <= 8) return "m";
  if (gradeNum <= 10) return "s";
  return "h";
}

function MathWorksheetGenerator() {
  const paperRef = useRef(null);

  const [board, setBoard] = useState("CBSE");
  const [grade, setGrade] = useState("Grade 6");
  const [year, setYear] = useState("2026–27");
  const [topic, setTopic] = useState("Fractions, Equivalent fractions");
  const [nq, setNq] = useState(10);
  const [dur, setDur] = useState(30);
  const [lang, setLang] = useState("English");
  const [diff, setDiff] = useState("Moderate");
  const [mix, setMix] = useState({
    Easy: 30,
    Moderate: 40,
    Advanced: 20,
    Challenging: 10,
  });

  const [selectedTypes, setSelectedTypes] = useState([
    "MCQ",
    "Short Answer",
    "Word Problem",
  ]);
  const [calc, setCalc] = useState(false);
  const [rl, setRl] = useState(true);
  const [neg, setNeg] = useState(false);

  const [statusMsg, setStatusMsg] = useState(null);
  const [worksheet, setWorksheet] = useState(null);
  const [mode, setMode] = useState("s"); // "s" student | "t" teacher

  const gradeNum = useMemo(
    () => Number(grade.replace(/\D/g, "")) || 6,
    [grade]
  );

  const suggestedTopics = useMemo(
    () => TOPICS_BY_BAND[getBand(gradeNum)],
    [gradeNum]
  );

  const toggleType = (typeName) => {
    setSelectedTypes((prev) =>
      prev.includes(typeName)
        ? prev.filter((item) => item !== typeName)
        : [...prev, typeName]
    );
  };

  const handleGenerate = () => {
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setStatusMsg({
        text: "Please enter at least one chapter or topic.",
        kind: "warn",
      });
      return;
    }
    if (selectedTypes.length === 0) {
      setStatusMsg({
        text: "Select at least one question type.",
        kind: "warn",
      });
      return;
    }

    const diffText =
      diff === "Mixed Difficulty"
        ? `Mixed: Easy ${mix.Easy}%, Moderate ${mix.Moderate}%, Advanced ${mix.Advanced}%, Challenging ${mix.Challenging}%`
        : diff;

    const cfg = {
      board,
      grade: gradeNum,
      year,
      topic: trimmedTopic,
      diff: diffText,
      nq: Number(nq),
      dur: Number(dur),
      lang,
      types: selectedTypes,
      calc,
      rl,
      neg,
    };

    const generated = generateWorksheetLocally(cfg);
    setWorksheet(generated);
    setMode("s");
    setStatusMsg(null);

    setTimeout(() => {
      if (paperRef.current) {
        paperRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  const questions = worksheet?.questions || [];
  const totalMarks = questions.reduce((acc, q) => acc + (Number(q.marks) || 0), 0);
  const flagCount = worksheet ? Object.keys(worksheet.flags || {}).length : 0;

  // Group section headers sequentially like original
  let lastSection = "";

  return (
    <div className="mwg-root">
      <div className="mwg-wrap">
        <div className="mwg-noprint">
          <div className="mwg-topbar">
            <Link to="/courses" className="mwg-back-link">
              ← Back to Courses
            </Link>
            <span className="mwg-free-pill">Free Teacher & Student Tool</span>
          </div>

          <h1>Mathematics Worksheet Generator</h1>
          <p className="mwg-sub">
            Scaffolders Education · Grades 3–12 · Printable Student Worksheet &
            Verified Teacher Answer Key
          </p>

          <div className="mwg-card">
            <div className="mwg-grid">
              <div>
                <label className="mwg-lbl" htmlFor="mwg-board">
                  Education board
                </label>
                <select
                  id="mwg-board"
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-grade">
                  Grade
                </label>
                <select
                  id="mwg-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                >
                  {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={`Grade ${g}`}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-year">
                  Academic year
                </label>
                <input
                  id="mwg-year"
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-topic">
                  Chapter / topics (comma-separated)
                </label>
                <input
                  id="mwg-topic"
                  type="text"
                  list="mwg-topic-list"
                  placeholder="e.g. Fractions, Equivalent fractions"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                <datalist id="mwg-topic-list">
                  {suggestedTopics.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-nq">
                  Number of questions
                </label>
                <select
                  id="mwg-nq"
                  value={nq}
                  onChange={(e) => setNq(Number(e.target.value))}
                >
                  {[5, 10, 15, 20, 25, 30].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-dur">
                  Duration (minutes)
                </label>
                <select
                  id="mwg-dur"
                  value={dur}
                  onChange={(e) => setDur(Number(e.target.value))}
                >
                  {[15, 20, 30, 45, 60, 90, 120].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-lang">
                  Language
                </label>
                <select
                  id="mwg-lang"
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-diff">
                  Difficulty
                </label>
                <select
                  id="mwg-diff"
                  value={diff}
                  onChange={(e) => setDiff(e.target.value)}
                >
                  {DIFFS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {diff === "Mixed Difficulty" && (
              <div className="mwg-grid" style={{ marginTop: "10px" }}>
                {Object.keys(mix).map((level) => (
                  <div key={level}>
                    <label className="mwg-lbl">{level} %</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={mix[level]}
                      onChange={(e) =>
                        setMix((prev) => ({
                          ...prev,
                          [level]: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            <label className="mwg-lbl" style={{ marginTop: "12px" }}>
              Question types
            </label>
            <div className="mwg-chips">
              {TYPES.map((t) => (
                <label key={t}>
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(t)}
                    onChange={() => toggleType(t)}
                  />
                  {t}
                </label>
              ))}
            </div>

            <div className="mwg-chips" style={{ marginTop: "10px" }}>
              <label>
                <input
                  type="checkbox"
                  checked={calc}
                  onChange={(e) => setCalc(e.target.checked)}
                />
                Calculator allowed
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={rl}
                  onChange={(e) => setRl(e.target.checked)}
                />
                Real-life contexts
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={neg}
                  onChange={(e) => setNeg(e.target.checked)}
                />
                Negative marking
              </label>
            </div>

            <p style={{ margin: "14px 0 0" }}>
              <button type="button" onClick={handleGenerate}>
                Generate mathematics worksheet
              </button>
            </p>

            {statusMsg && (
              <div className={`mwg-msg ${statusMsg.kind || ""}`}>
                {statusMsg.text}
              </div>
            )}
          </div>
        </div>

        {worksheet && (
          <div>
            <div className="mwg-tabs mwg-noprint">
              <button
                type="button"
                className={mode === "s" ? "" : "mwg-sec"}
                onClick={() => setMode("s")}
              >
                Student copy
              </button>
              <button
                type="button"
                className={mode === "t" ? "" : "mwg-sec"}
                onClick={() => setMode("t")}
              >
                Teacher copy + answer key
              </button>
              <button
                type="button"
                className="mwg-sec"
                onClick={() => window.print()}
              >
                Print / Save as PDF
              </button>
            </div>

            <div className="mwg-msg mwg-noprint">
              <span
                className={
                  worksheet.verified && flagCount === 0
                    ? "mwg-okc"
                    : "mwg-warn"
                }
              >
                {worksheet.verified
                  ? flagCount > 0
                    ? `${flagCount} question(s) flagged for teacher review. `
                    : "Independent re-solve agreed on every question. "
                  : "Automatic verification could not run: review all answers. "}
              </span>
              <span>
                Teachers should review answers and syllabus alignment before
                classroom use. {worksheet.note}
              </span>
            </div>

            <div className="mwg-paper" ref={paperRef}>
              <div className="mwg-br">SCAFFOLDERS EDUCATION</div>
              <h3>{worksheet.title}</h3>

              <div className="mwg-meta">
                <div>
                  <b>Board: </b>
                  {worksheet.cfg.board}
                </div>
                <div>
                  <b>Grade: </b>
                  {worksheet.cfg.grade}
                </div>
                <div>
                  <b>Academic year: </b>
                  {worksheet.cfg.year}
                </div>
                <div>
                  <b>Subject: </b>Mathematics
                </div>
                <div>
                  <b>Chapter: </b>
                  {worksheet.chapter}
                </div>
                <div>
                  <b>Topics: </b>
                  {worksheet.cfg.topic}
                </div>
                <div>
                  <b>Difficulty: </b>
                  {worksheet.cfg.diff}
                </div>
                <div>
                  <b>Duration: </b>
                  {worksheet.cfg.dur} minutes
                </div>
                <div>
                  <b>Total marks: </b>
                  {totalMarks}
                </div>
                <div>
                  <b>Mode: </b>
                  {mode === "s" ? "Student copy" : "Teacher copy"}
                </div>
                {mode === "s" && (
                  <>
                    <div>
                      <b>Name: </b>______________________
                    </div>
                    <div>
                      <b>Student ID / Date: </b>______________
                    </div>
                  </>
                )}
              </div>

              <div>
                <b>Instructions: </b>
                Read each question carefully. Show all working. Write units
                where needed.{" "}
                {worksheet.cfg.calc
                  ? "Calculators are allowed."
                  : "Calculators are not allowed."}
                {worksheet.cfg.neg
                  ? " Negative marking applies to objective questions."
                  : ""}
              </div>

              {questions.map((q, idx) => {
                const showSectionHeader = q.section !== lastSection;
                if (showSectionHeader) lastSection = q.section;
                const isFlagged =
                  Boolean(worksheet.flags?.[q.id]) || !worksheet.verified;

                return (
                  <React.Fragment key={q.id}>
                    {showSectionHeader && (
                      <div className="mwg-sec-h">{q.section}</div>
                    )}
                    <div className="mwg-q">
                      <span className="mwg-m">
                        [{q.marks} {q.marks === 1 ? "mark" : "marks"}]
                      </span>
                      <span>
                        {idx + 1}. {q.text}
                      </span>

                      {q.options && q.options.length > 0 ? (
                        <div className="mwg-opts">
                          {q.options.map((optText, j) => (
                            <div key={j}>
                              ({"abcd"[j]}) {optText.replace(/^\(?[a-dA-D][).]\s*/, "")}
                            </div>
                          ))}
                        </div>
                      ) : (
                        mode === "s" &&
                        q.type !== "True or False" &&
                        Array.from({ length: q.marks >= 3 ? 3 : 1 }).map(
                          (_, k) => <div key={k} className="mwg-lines" />
                        )
                      )}

                      {mode === "t" && (
                        <div
                          className={`mwg-ans${isFlagged ? " mwg-flag" : ""}`}
                        >
                          <div>
                            <b>Answer: </b>
                            {q.answer}
                          </div>
                          {isFlagged && (
                            <div className="mwg-warn">
                              ⚠ Needs teacher review
                              {worksheet.flags?.[q.id]
                                ? `: ${worksheet.flags[q.id]}`
                                : ""}
                            </div>
                          )}
                          {q.formula && (
                            <div>
                              <b>Formula: </b>
                              {q.formula}
                            </div>
                          )}
                          {q.steps && q.steps.length > 0 && (
                            <div>
                              <b>Solution:</b>
                              <ol>
                                {q.steps.map((st, sIdx) => (
                                  <li key={sIdx}>{st}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                          {q.mistakes && q.mistakes.length > 0 && (
                            <div>
                              <b>Common mistakes: </b>
                              {q.mistakes.join("; ")}
                            </div>
                          )}
                          {q.marking && (
                            <div>
                              <b>Marking scheme: </b>
                              {q.marking}
                            </div>
                          )}
                          <div style={{ opacity: 0.72 }}>
                            Difficulty: {q.difficulty} · Subtopic: {q.subtopic}
                          </div>
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}

              {mode === "s" && (
                <div style={{ textAlign: "center", marginTop: "18px" }}>
                  — End of worksheet —
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MathWorksheetGenerator;
