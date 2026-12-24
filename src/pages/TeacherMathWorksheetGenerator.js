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
import "./TeacherMathWorksheetGenerator.css";

const DEFAULT_TEACHER_WS_WARNING =
  "⚠️ Teacher Review Notice: Please check all questions, answers, and marking schemes yourself before classroom or exam use, as automated/AI-generated content can make mistakes. (Edit or clear this text to remove it before downloading or printing.)";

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
  "IB",
  "Other / Custom",
];

const EXAM_NAMES = [
  "Practice Worksheet",
  "Class Test",
  "Unit Test",
  "Periodic Assessment",
  "Homework Assignment",
  "Revision Worksheet",
  "Competency-Based Worksheet",
  "Remedial Worksheet",
  "Olympiad Practice Sheet",
  "Custom",
];

const DIFFS = [
  "Beginner / Foundation",
  "Easy",
  "Moderate",
  "Intermediate",
  "Advanced",
  "Challenging",
  "Olympiad Level",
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
];

function TeacherMathWorksheetGenerator() {
  const paperRef = useRef(null);

  // QP-style placeholders
  const [schoolName, setSchoolName] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [examName, setExamName] = useState("Practice Worksheet");
  const [customExamName, setCustomExamName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [session, setSession] = useState("2026–27");
  const [examDate, setExamDate] = useState("");

  const [board, setBoard] = useState("CBSE");
  const [grade, setGrade] = useState("Grade 6");
  const [topic, setTopic] = useState("Fractions, Equivalent fractions");
  const [nq, setNq] = useState(10);
  const [dur, setDur] = useState(30);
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
  const [instructions, setInstructions] = useState(
    "Read each question carefully. Show all working clearly. Write units wherever applicable."
  );

  const [reviewWarning, setReviewWarning] = useState(DEFAULT_TEACHER_WS_WARNING);
  const [statusMsg, setStatusMsg] = useState(null);
  const [worksheet, setWorksheet] = useState(null);
  const [mode, setMode] = useState("s"); // "s" student copy | "t" teacher copy + key

  const gradeNum = useMemo(
    () => Number(grade.replace(/\D/g, "")) || 6,
    [grade]
  );

  const suggestedTopics = useMemo(
    () => getTopicsForGrade(gradeNum),
    [gradeNum]
  );

  const resolvedExamName =
    examName === "Custom"
      ? customExamName.trim() || "[Exam / Worksheet Name]"
      : examName;

  const resolvedSchoolName = schoolName.trim() || "[School Name]";

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    setLogoDataUrl("");
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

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
      year: session,
      topic: trimmedTopic,
      diff: diffText,
      nq: Number(nq),
      dur: Number(dur),
      lang: "English",
      types: selectedTypes,
      calc,
      rl,
      neg,
    };

    promptOptionalEmailBeforeStart("Teacher Math Worksheet Generator", () => {
      const generated = generateWorksheetLocally(cfg);
      setWorksheet(generated);
      setMode("s");
      setStatusMsg(null);

      setTimeout(() => {
        if (paperRef.current) {
          paperRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    });
  };

  const questions = worksheet?.questions || [];
  const totalMarks = questions.reduce((acc, q) => acc + (Number(q.marks) || 0), 0);
  const flagCount = worksheet ? Object.keys(worksheet.flags || {}).length : 0;

  const downloadWordDoc = (copyKind) => {
    if (!worksheet) return;
    const esc = (s) =>
      String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");

    let lastSec = "";
    let qsHtml = "";

    questions.forEach((q, idx) => {
      if (q.section !== lastSec) {
        lastSec = q.section;
        qsHtml += `<h3 style="background:#eef4f4;padding:5px 8px;">${esc(
          q.section
        )}</h3>`;
      }
      qsHtml += `<p><b>${idx + 1}.</b> ${esc(q.text)} <span style="float:right;"><b>[${
        q.marks
      } ${q.marks === 1 ? "mark" : "marks"}]</b></span></p>`;
      if (q.options && q.options.length > 0) {
        qsHtml += `<p style="margin-left:18px;">${q.options
          .map(
            (optText, j) =>
              `(${"abcd"[j]}) ${esc(
                optText.replace(/^\(?[a-dA-D][).]\s*/, "")
              )}`
          )
          .join(" &nbsp;&nbsp; ")}</p>`;
      }
      if (copyKind === "t") {
        qsHtml += `<div style="background:#f0faf4;border-left:3px solid #127a46;padding:6px 10px;margin:4px 0 10px 18px;">
          <b>Answer:</b> ${esc(q.answer)}<br/>
          ${q.formula ? `<b>Formula:</b> ${esc(q.formula)}<br/>` : ""}
          ${
            q.steps && q.steps.length
              ? `<b>Solution:</b><ol>${q.steps
                  .map((st) => `<li>${esc(st)}</li>`)
                  .join("")}</ol>`
              : ""
          }
          ${q.marking ? `<b>Marking scheme:</b> ${esc(q.marking)}` : ""}
        </div>`;
      }
    });

    const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${esc(resolvedExamName)}</title>
    <style>
      body { font-family: Georgia, serif; color: #111; line-height: 1.5; }
      h2, p.center { text-align: center; margin: 4px 0; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      td { border: 1px solid #444; padding: 5px 8px; }
    </style>
    </head>
    <body>
      ${
        reviewWarning.trim()
          ? `<div style="background:#fff3e0;border-left:4px solid #b45309;padding:8px 12px;margin-bottom:10px;">${esc(
              reviewWarning.trim()
            )}</div>`
          : ""
      }
      ${
        logoDataUrl
          ? `<p class="center"><img src="${logoDataUrl}" style="max-height:68px;"/></p>`
          : `<p class="center">[School Logo]</p>`
      }
      <h2>${esc(resolvedSchoolName)}</h2>
      <p class="center"><b>${esc(resolvedExamName)}${
      copyKind === "t" ? " – Teacher Copy & Answer Key" : ""
    } (${esc(session)})</b></p>
      <table>
        <tr><td><b>Board:</b> ${esc(worksheet.cfg.board)}</td><td><b>Grade:</b> Grade ${
      worksheet.cfg.grade
    }</td></tr>
        <tr><td><b>Subject:</b> Mathematics</td><td><b>Topics:</b> ${esc(
          worksheet.cfg.topic || "[Topics]"
        )}</td></tr>
        <tr><td><b>Duration:</b> ${worksheet.cfg.dur} minutes</td><td><b>Total Marks:</b> ${totalMarks}</td></tr>
        <tr><td><b>Date:</b> ${esc(examDate || "[Date]")}</td><td><b>Teacher:</b> ${esc(
      teacherName.trim() || "[Teacher Name]"
    )}</td></tr>
        ${
          copyKind === "s"
            ? `<tr><td><b>Student Name:</b> ______________________</td><td><b>Roll No.:</b> ______________</td></tr>`
            : ""
        }
      </table>
      <p><b>General Instructions:</b> ${esc(instructions)} ${
      worksheet.cfg.calc
        ? "Calculators are allowed."
        : "Calculators are not allowed."
    }${
      worksheet.cfg.neg ? " Negative marking applies to objective questions." : ""
    }</p>
      <hr/>
      ${qsHtml}
      ${buildDocumentWatermarkHtml("Teacher Mathematics Worksheet")}
    </body>
    </html>`;

    const filename =
      copyKind === "t"
        ? "teacher-math-worksheet-answer-key.doc"
        : "student-math-worksheet.doc";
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

  let lastSection = "";

  return (
    <div className="tmwg-root">
      <div className="tmwg-wrap">
        <div className="tmwg-noprint">
          <div className="tmwg-topbar">
            <Link to="/teachers" className="tmwg-back-link">
              ← Back to Teacher Portal
            </Link>
            <span className="tmwg-free-pill">
              Free Teacher Worksheet Tool · QP Placeholders
            </span>
          </div>

          <h1>Teacher Mathematics Worksheet Generator</h1>
          <p className="tmwg-sub">
            Scaffolders Education · Grades 1–12 · Includes School Logo, School
            Name, Exam Name &amp; Topic placeholders + Student &amp; Teacher
            Answer Key exports
          </p>

          <div className="tmwg-card">
            <h2>Worksheet &amp; School Header Placeholders</h2>
            <div className="tmwg-grid">
              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-school">
                  School Name
                </label>
                <input
                  id="tmwg-school"
                  type="text"
                  placeholder="e.g. [School Name]"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                />
              </div>

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-logo">
                  School Logo (optional)
                </label>
                <input
                  id="tmwg-logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                />
              </div>

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-exam">
                  Exam / Worksheet Name
                </label>
                <select
                  id="tmwg-exam"
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                >
                  {EXAM_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              {examName === "Custom" && (
                <div>
                  <label className="tmwg-lbl" htmlFor="tmwg-custom-exam">
                    Custom Exam / Worksheet Title
                  </label>
                  <input
                    id="tmwg-custom-exam"
                    type="text"
                    placeholder="e.g. [Exam Name]"
                    value={customExamName}
                    onChange={(e) => setCustomExamName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-teacher">
                  Teacher Name (optional)
                </label>
                <input
                  id="tmwg-teacher"
                  type="text"
                  placeholder="e.g. [Teacher Name]"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                />
              </div>

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-session">
                  Academic Session
                </label>
                <input
                  id="tmwg-session"
                  type="text"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                />
              </div>

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-date">
                  Date (optional)
                </label>
                <input
                  id="tmwg-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                />
              </div>
            </div>

            <h2 style={{ marginTop: "18px" }}>Curriculum &amp; Questions</h2>
            <div className="tmwg-grid">
              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-board">
                  Education Board
                </label>
                <select
                  id="tmwg-board"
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
                <label className="tmwg-lbl" htmlFor="tmwg-grade">
                  Grade
                </label>
                <select
                  id="tmwg-grade"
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
                <label className="tmwg-lbl" htmlFor="tmwg-topic">
                  Chapter / Topics (comma-separated)
                </label>
                <input
                  id="tmwg-topic"
                  type="text"
                  list="tmwg-topic-list"
                  placeholder="e.g. [Topics]"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                <datalist id="tmwg-topic-list">
                  {suggestedTopics.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="tmwg-lbl" htmlFor="tmwg-nq">
                  Number of Questions
                </label>
                <select
                  id="tmwg-nq"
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
                <label className="tmwg-lbl" htmlFor="tmwg-dur">
                  Duration (minutes)
                </label>
                <select
                  id="tmwg-dur"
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
                <label className="tmwg-lbl" htmlFor="tmwg-diff">
                  Difficulty
                </label>
                <select
                  id="tmwg-diff"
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
              <div className="tmwg-grid" style={{ marginTop: "10px" }}>
                {Object.keys(mix).map((level) => (
                  <div key={level}>
                    <label className="tmwg-lbl">{level} %</label>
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
                  className="tmwg-sec"
                  onClick={() => setTopic("")}
                  style={{
                    borderRadius: "999px",
                    padding: "2px 10px",
                    fontSize: "0.78rem",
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

            <label className="tmwg-lbl" style={{ marginTop: "12px" }}>
              Question Types
            </label>
            <div className="tmwg-chips">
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

            <div className="tmwg-chips" style={{ marginTop: "10px" }}>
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

            <label className="tmwg-lbl" htmlFor="tmwg-instr" style={{ marginTop: "12px" }}>
              General Instructions (editable)
            </label>
            <textarea
              id="tmwg-instr"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />

            <p style={{ margin: "14px 0 0" }}>
              <button type="button" onClick={handleGenerate}>
                Generate Teacher Worksheet
              </button>
            </p>

            {statusMsg && (
              <div className={`tmwg-msg ${statusMsg.kind || ""}`}>
                {statusMsg.text}
              </div>
            )}
          </div>
        </div>

        {worksheet && (
          <div>
            <div className="tmwg-tabs tmwg-noprint">
              <button
                type="button"
                className={mode === "s" ? "" : "tmwg-sec"}
                onClick={() => setMode("s")}
              >
                Student copy
              </button>
              <button
                type="button"
                className={mode === "t" ? "" : "tmwg-sec"}
                onClick={() => setMode("t")}
              >
                Teacher copy + answer key
              </button>
              <button
                type="button"
                className="tmwg-sec"
                onClick={() => downloadWordDoc("s")}
              >
                Download Student (.doc)
              </button>
              <button
                type="button"
                className="tmwg-sec"
                onClick={() => downloadWordDoc("t")}
              >
                Download Teacher Key (.doc)
              </button>
              <button
                type="button"
                className="tmwg-sec"
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
            </div>

            <div className="tmwg-msg tmwg-noprint">
              <span
                className={
                  worksheet.verified && flagCount === 0
                    ? "tmwg-okc"
                    : "tmwg-warn"
                }
              >
                {worksheet.verified && flagCount === 0
                  ? "Independent re-solve agreed on every question. "
                  : "Please review flagged answers. "}
              </span>
              <span>{worksheet.note}</span>
            </div>

            <div
              className="tmwg-msg tmwg-noprint"
              style={{ background: "#fff3e0", borderLeft: "4px solid #b45309" }}
            >
              <label className="tmwg-lbl" htmlFor="tmwg-review-warning">
                Worksheet review warning (editable — clear text to remove from downloaded/printed papers)
              </label>
              <textarea
                id="tmwg-review-warning"
                rows={2}
                value={reviewWarning}
                onChange={(e) => setReviewWarning(e.target.value)}
              />
            </div>

            <div className="tmwg-paper" ref={paperRef}>
              {reviewWarning.trim() && (
                <div
                  style={{
                    background: "#fff3e0",
                    borderLeft: "4px solid #b45309",
                    padding: "8px 12px",
                    marginBottom: "12px",
                    fontSize: "0.9rem",
                  }}
                >
                  {reviewWarning.trim()}
                </div>
              )}

              <div className="tmwg-qp-head">
                {logoDataUrl ? (
                  <img
                    src={logoDataUrl}
                    alt="School Logo"
                    className="tmwg-logo-img"
                  />
                ) : (
                  <div className="tmwg-logo-box">[School Logo]</div>
                )}
                <div className="tmwg-school-title">{resolvedSchoolName}</div>
                <div className="tmwg-exam-title">
                  {resolvedExamName}
                  {mode === "t" ? " — Teacher Copy & Answer Key" : ""} ({session})
                </div>
              </div>

              <div className="tmwg-meta">
                <div>
                  <b>Board: </b>
                  {worksheet.cfg.board}
                </div>
                <div>
                  <b>Grade: </b>
                  Grade {worksheet.cfg.grade}
                </div>
                <div>
                  <b>Subject: </b>Mathematics
                </div>
                <div>
                  <b>Topics: </b>
                  {worksheet.cfg.topic || "[Topics]"}
                </div>
                <div>
                  <b>Duration: </b>
                  {worksheet.cfg.dur} minutes
                </div>
                <div>
                  <b>Total Marks: </b>
                  {totalMarks}
                </div>
                <div>
                  <b>Date: </b>
                  {examDate || "[Date]"}
                </div>
                <div>
                  <b>Teacher: </b>
                  {teacherName.trim() || "[Teacher Name]"}
                </div>
                {mode === "s" && (
                  <>
                    <div>
                      <b>Student Name: </b>______________________
                    </div>
                    <div>
                      <b>Roll No.: </b>______________
                    </div>
                  </>
                )}
              </div>

              <div>
                <b>General Instructions: </b>
                {instructions}{" "}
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
                      <div className="tmwg-sec-h">{q.section}</div>
                    )}
                    <div className="tmwg-q">
                      <span className="tmwg-m">
                        [{q.marks} {q.marks === 1 ? "mark" : "marks"}]
                      </span>
                      <span>
                        {idx + 1}. {q.text}
                      </span>

                      {q.options && q.options.length > 0 ? (
                        <div className="tmwg-opts">
                          {q.options.map((optText, j) => (
                            <div key={j}>
                              ({"abcd"[j]}){" "}
                              {optText.replace(/^\(?[a-dA-D][).]\s*/, "")}
                            </div>
                          ))}
                        </div>
                      ) : (
                        mode === "s" &&
                        q.type !== "True or False" &&
                        Array.from({ length: q.marks >= 3 ? 3 : 1 }).map(
                          (_, k) => <div key={k} className="tmwg-lines" />
                        )
                      )}

                      {mode === "t" && (
                        <div
                          className={`tmwg-ans${isFlagged ? " tmwg-flag" : ""}`}
                        >
                          <div>
                            <b>Answer: </b>
                            {q.answer}
                          </div>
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

export default TeacherMathWorksheetGenerator;
