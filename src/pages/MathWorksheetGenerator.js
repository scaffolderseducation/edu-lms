import React, { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { generateWorksheetLocally } from "../utils/mathWorksheetEngine";
import { buildDocumentWatermarkHtml } from "../utils/printWatermark";
import { promptOptionalEmailBeforeStart } from "../utils/learnerSession";
import {
  getTopicsForGrade,
  isTopicSelected,
  toggleTopicInList,
} from "../data/mathTopicsByGrade";
import "./MathWorksheetGenerator.css";

const LETTERS = "ABCD";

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

function MathWorksheetGenerator() {
  const paperRef = useRef(null);

  const [studentName, setStudentName] = useState("");
  const [board, setBoard] = useState("CBSE");
  const [grade, setGrade] = useState("Grade 6");
  const [topic, setTopic] = useState("Fractions, Equivalent fractions");
  const [nq, setNq] = useState(10);
  const [diff, setDiff] = useState("Moderate");
  const [rl, setRl] = useState(true);

  const [statusMsg, setStatusMsg] = useState(null);
  const [worksheet, setWorksheet] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showSummary, setShowSummary] = useState(false);

  const gradeNum = useMemo(
    () => Number(grade.replace(/\D/g, "")) || 6,
    [grade]
  );

  const suggestedTopics = useMemo(
    () => getTopicsForGrade(gradeNum),
    [gradeNum]
  );

  const handleGenerate = () => {
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setStatusMsg({
        text: "Please enter at least one chapter or topic.",
        kind: "warn",
      });
      return;
    }

    const cfg = {
      board,
      grade: gradeNum,
      year: "2026–27",
      topic: trimmedTopic,
      diff,
      nq: Number(nq),
      dur: Number(nq) * 2,
      lang: "English",
      types: ["MCQ"], // OMR-type 4-option MCQs for immediate bubble checking
      calc: false,
      rl,
      neg: false,
    };

    promptOptionalEmailBeforeStart("Math Worksheet Generator", () => {
      const generated = generateWorksheetLocally(cfg);
      setWorksheet(generated);
      setSelectedAnswers({});
      setShowSummary(false);
      setStatusMsg(null);

      setTimeout(() => {
        if (paperRef.current) {
          paperRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    });
  };

  const questions = useMemo(() => worksheet?.questions || [], [worksheet]);
  const answeredCount = Object.keys(selectedAnswers).length;
  const totalMarks = questions.reduce(
    (acc, q) => acc + (Number(q.marks) || 1),
    0
  );

  const stats = useMemo(() => {
    let correctCount = 0;
    let earnedMarks = 0;
    const bySubtopic = {};

    questions.forEach((q, idx) => {
      const chosen = selectedAnswers[idx];
      const sub = q.subtopic || "Mathematics";
      if (!bySubtopic[sub]) bySubtopic[sub] = [0, 0];
      bySubtopic[sub][1] += 1;

      if (chosen !== undefined) {
        const isCorrect = String(chosen) === String(q.answer);
        if (isCorrect) {
          correctCount += 1;
          earnedMarks += Number(q.marks) || 1;
          bySubtopic[sub][0] += 1;
        }
      }
    });

    const pct =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    const reviseTopics = Object.keys(bySubtopic).filter(
      (k) => bySubtopic[k][0] / bySubtopic[k][1] < 0.6
    );

    return { correctCount, earnedMarks, pct, bySubtopic, reviseTopics };
  }, [questions, selectedAnswers]);

  const downloadWordDoc = (includeAnswers = false) => {
    if (!worksheet) return;
    const esc = (s) =>
      String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");

    let qsHtml = "";
    questions.forEach((q, idx) => {
      qsHtml += `<p><b>${idx + 1}.</b> ${esc(q.text)} <span style="float:right;"><b>[${
        q.marks || 1
      } ${(q.marks || 1) === 1 ? "mark" : "marks"}]</b></span></p>`;
      if (q.options && q.options.length > 0) {
        qsHtml += `<p style="margin-left:18px;">${q.options
          .map(
            (optText, j) =>
              `(${"ABCD"[j]}) ${esc(
                String(optText).replace(/^\(?[a-dA-D][).]\s*/, "")
              )}`
          )
          .join(" &nbsp;&nbsp; ")}</p>`;
      }
      if (includeAnswers) {
        qsHtml += `<div style="background:#f0faf4;border-left:3px solid #127a46;padding:6px 10px;margin:4px 0 10px 18px;">
          <b>Answer:</b> ${esc(q.answer)}<br/>
          ${q.formula ? `<b>Formula:</b> ${esc(q.formula)}<br/>` : ""}
          ${
            q.steps && q.steps.length
              ? `<b>Worked Solution:</b><ol>${q.steps
                  .map((st) => `<li>${esc(st)}</li>`)
                  .join("")}</ol>`
              : ""
          }
        </div>`;
      }
    });

    const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${esc(worksheet.title)}</title>
    <style>
      body { font-family: Georgia, serif; color: #111; line-height: 1.5; }
      h2, p.center { text-align: center; margin: 4px 0; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      td { border: 1px solid #444; padding: 5px 8px; }
    </style>
    </head>
    <body>
      <h2>SCAFFOLDERS EDUCATION</h2>
      <p class="center"><b>${esc(worksheet.title)}${
      includeAnswers ? " – With Answer Key & Worked Solutions" : ""
    }</b></p>
      <table>
        <tr><td><b>Student:</b> ${esc(studentName.trim() || "____________________")}</td><td><b>Board:</b> ${esc(worksheet.cfg.board)}</td></tr>
        <tr><td><b>Grade:</b> Grade ${worksheet.cfg.grade}</td><td><b>Total Marks:</b> ${totalMarks} (${questions.length} Qs)</td></tr>
        <tr><td colspan="2"><b>Topics:</b> ${esc(worksheet.cfg.topic)}</td></tr>
      </table>
      <hr/>
      ${qsHtml}
      ${buildDocumentWatermarkHtml("Mathematics OMR Worksheet")}
    </body>
    </html>`;

    const safeGrade = `grade-${worksheet.cfg.grade}`;
    const filename = includeAnswers
      ? `${safeGrade}-math-worksheet-answer-key.doc`
      : `${safeGrade}-math-worksheet.doc`;
    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleChooseBubble = (qIdx, optVal) => {
    if (selectedAnswers[qIdx] !== undefined) return;
    const next = { ...selectedAnswers, [qIdx]: optVal };
    setSelectedAnswers(next);
    if (Object.keys(next).length === questions.length) {
      setShowSummary(true);
    }
  };

  const allAnswered =
    questions.length > 0 && answeredCount === questions.length;

  let encouragement = "Keep practising — check the step-by-step solutions below!";
  if (stats.pct >= 80) {
    encouragement = "Excellent work! You have mastered these concepts.";
  } else if (stats.pct >= 50) {
    encouragement = "Good effort! Review the highlighted explanations to get 100%.";
  }

  return (
    <div className="mwg-root">
      <div className="mwg-wrap">
        <div className="mwg-noprint">
          <div className="mwg-topbar">
            <div style={{ display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
              <Link to="/students" className="mwg-back-link">
                ← Back to Student Portal
              </Link>
              <Link to="/math-mastery" className="mwg-back-link">
                Math Mastery (Self-Test) →
              </Link>
              <Link to="/science-mastery" className="mwg-back-link">
                Science Mastery (PCB OMR) →
              </Link>
            </div>
            <span className="mwg-free-pill">
              Free OMR Practice · Instant Answers
            </span>
          </div>

          <h1>Mathematics OMR Practice Generator</h1>
          <p className="mwg-sub">
            Scaffolders Education · Grades 1–12 · Click any OMR bubble (A–D) to
            see the immediate answer, solution, and your live score!
          </p>

          <div className="mwg-card">
            <div className="mwg-grid">
              <div>
                <label className="mwg-lbl" htmlFor="mwg-student-name">
                  Student name (optional)
                </label>
                <input
                  id="mwg-student-name"
                  type="text"
                  placeholder="Enter your name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>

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
                  onChange={(e) => {
                    const nextGrade = e.target.value;
                    setGrade(nextGrade);
                    const nextNum = Number(nextGrade.replace(/\D/g, "")) || 6;
                    const nextTopics = getTopicsForGrade(nextNum);
                    if (nextTopics.length > 0) {
                      setTopic(nextTopics[0]);
                    }
                  }}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={`Grade ${g}`}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mwg-lbl" htmlFor="mwg-topic">
                  Chapter / topics (comma-separated)
                </label>
                <input
                  id="mwg-topic"
                  type="text"
                  list="mwg-topic-list"
                  placeholder="e.g. Fractions, Percentage"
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

            <div style={{ marginTop: "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "6px",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "#1e3a8a" }}>
                  Topics for Grade {gradeNum} ({suggestedTopics.length} available — click to select/toggle):
                </span>
                <button
                  type="button"
                  onClick={() => setTopic("")}
                  style={{
                    background: "#f1f5f9",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "999px",
                    padding: "2px 10px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Clear topics
                </button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {suggestedTopics.map((t) => {
                  const selected = isTopicSelected(topic, t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic((prev) => toggleTopicInList(prev, t))}
                      style={{
                        background: selected ? "#2d4fd6" : "#eef2ff",
                        color: selected ? "#ffffff" : "#1e3a8a",
                        border: `1px solid ${selected ? "#2d4fd6" : "#c7d2fe"}`,
                        borderRadius: "999px",
                        padding: "4px 10px",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {selected ? `✓ ${t}` : `+ ${t}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mwg-chips" style={{ marginTop: "12px" }}>
              <label>
                <input
                  type="checkbox"
                  checked={rl}
                  onChange={(e) => setRl(e.target.checked)}
                />
                Include real-life word problems
              </label>
            </div>

            <div style={{ marginTop: "14px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button type="button" onClick={handleGenerate}>
                Generate OMR practice worksheet
              </button>
              <Link
                to="/teachers/worksheet-generator"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #d9deea",
                  color: "#2d4fd6",
                  fontWeight: 600,
                  textDecoration: "none",
                  background: "#ffffff",
                }}
              >
                Need a Teacher QP Worksheet? →
              </Link>
            </div>

            {statusMsg && (
              <div className={`mwg-msg ${statusMsg.kind || ""}`}>
                {statusMsg.text}
              </div>
            )}
          </div>
        </div>

        {worksheet && (
          <div>
            {/* LIVE OMR SCORE BAR */}
            <div className="mwg-score-bar mwg-noprint" aria-live="polite">
              <div>
                <strong>
                  Answered {answeredCount} of {questions.length}
                </strong>{" "}
                &bull; Score: <strong>{stats.earnedMarks}</strong> /{" "}
                {totalMarks} ({stats.pct}%)
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  style={{
                    background: "#ffd700",
                    color: "#16213e",
                    borderColor: "#ffd700",
                    padding: "6px 12px",
                  }}
                >
                  Show Result Summary
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setShowSummary(false);
                  }}
                  style={{
                    background: "transparent",
                    color: "#ffffff",
                    borderColor: "#ffffff",
                    padding: "6px 12px",
                  }}
                >
                  Reset OMR
                </button>
                <button
                  type="button"
                  onClick={() => downloadWordDoc(false)}
                  style={{
                    background: "#ffffff",
                    color: "#16213e",
                    borderColor: "#ffffff",
                    padding: "6px 12px",
                  }}
                >
                  Download Word (.doc)
                </button>
                <button
                  type="button"
                  onClick={() => downloadWordDoc(true)}
                  style={{
                    background: "#dcfce7",
                    color: "#166534",
                    borderColor: "#86efac",
                    padding: "6px 12px",
                  }}
                >
                  Download Word + Key (.doc)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    background: "transparent",
                    color: "#ffffff",
                    borderColor: "#ffffff",
                    padding: "6px 12px",
                  }}
                >
                  Print
                </button>
              </div>
            </div>

            {/* RESULT CARD */}
            {(showSummary || allAnswered) && (
              <div className="mwg-result-card" aria-live="polite">
                <h2 style={{ color: "#127a46", marginTop: 0 }}>
                  🎉 Your OMR Result: {stats.correctCount} / {questions.length}{" "}
                  Correct ({stats.pct}%)
                </h2>
                <p style={{ margin: "0 0 10px" }}>{encouragement}</p>
                <div style={{ fontSize: "0.93rem", color: "#333" }}>
                  {Object.entries(stats.bySubtopic).map(([topicName, [c, tot]]) => (
                    <div key={topicName}>
                      {topicName}: <strong>{c}</strong> of {tot}
                    </div>
                  ))}
                </div>
                {stats.reviseTopics.length > 0 && (
                  <p style={{ margin: "10px 0 0", color: "#b45309", fontWeight: 600 }}>
                    Revise next: {stats.reviseTopics.join(", ")}
                  </p>
                )}
              </div>
            )}

            <div className="mwg-paper" ref={paperRef}>
              <div className="mwg-br">SCAFFOLDERS EDUCATION</div>
              <h3>{worksheet.title} (OMR Practice)</h3>

              <div className="mwg-meta">
                <div>
                  <b>Student: </b>
                  {studentName.trim() || "Learner"}
                </div>
                <div>
                  <b>Grade &amp; Board: </b>
                  Grade {worksheet.cfg.grade} ({worksheet.cfg.board})
                </div>
                <div>
                  <b>Topics: </b>
                  {worksheet.cfg.topic}
                </div>
                <div>
                  <b>Total Marks: </b>
                  {totalMarks} ({questions.length} OMR MCQs)
                </div>
              </div>

              {questions.map((q, idx) => {
                const chosen = selectedAnswers[idx];
                const isAnswered = chosen !== undefined;
                const isCorrect = isAnswered && String(chosen) === String(q.answer);
                const correctIdx = (q.options || []).indexOf(q.answer);

                return (
                  <div key={q.id} className="mwg-q">
                    <span className="mwg-m">
                      [{q.marks} {q.marks === 1 ? "mark" : "marks"}]
                    </span>
                    <span>
                      <b>{idx + 1}.</b> {q.text}
                    </span>

                    <div className="mwg-omr-grid">
                      {(q.options || []).map((optText, j) => {
                        const cleanOpt = optText.replace(
                          /^\(?[a-dA-D][).]\s*/,
                          ""
                        );
                        let optClass = "mwg-omr-opt";
                        if (isAnswered) {
                          if (optText === q.answer) optClass += " ok";
                          else if (optText === chosen) optClass += " no";
                        }
                        return (
                          <button
                            key={j}
                            type="button"
                            className={optClass}
                            disabled={isAnswered}
                            aria-pressed={chosen === optText}
                            onClick={() => handleChooseBubble(idx, optText)}
                          >
                            <span className="mwg-bub">{LETTERS[j]}</span>
                            <span>{cleanOpt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className={`mwg-ans${isCorrect ? "" : " wrong"}`}>
                        <div>
                          <b>
                            {isCorrect
                              ? "✓ Correct!"
                              : `✗ Incorrect. Correct answer: (${
                                  LETTERS[correctIdx >= 0 ? correctIdx : 0]
                                }) ${q.answer}`}
                          </b>
                        </div>
                        {q.formula && (
                          <div>
                            <b>Formula: </b>
                            {q.formula}
                          </div>
                        )}
                        {q.steps && q.steps.length > 0 && (
                          <div>
                            <b>Worked Solution:</b>
                            <ol>
                              {q.steps.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MathWorksheetGenerator;
