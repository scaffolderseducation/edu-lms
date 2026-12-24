import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  buildDocumentWatermarkHtml,
  buildDocumentWatermarkText,
} from "../utils/printWatermark";
import {
  durLabel,
  generateLessonPlanLocally,
} from "../utils/lessonPlanEngine";
import {
  getActiveUserEmail,
  promptOptionalEmailBeforeStart,
} from "../utils/learnerSession";
import "./LessonPlanGenerator.css";

function safeFilename(topic, ext) {
  const clean = String(topic || "Lesson")
    .replace(/[^\w]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `Lesson-Plan-${clean || "Plan"}.${ext}`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildLessonPlanPdfBlob(plan, reviewWarning) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = M;
  const i = plan._in;

  const need = (h) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };

  const head = (title) => {
    need(40);
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(43, 63, 176);
    doc.text(title, M, y);
    y += 8;
    doc.setDrawColor(43, 63, 176);
    doc.line(M, y, W - M, y);
    y += 16;
    doc.setTextColor(20);
  };

  const para = (text, bold) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(10.5);
    const lines = doc.splitTextToSize(String(text || ""), W - 2 * M);
    lines.forEach((line) => {
      need(15);
      doc.text(line, M, y);
      y += 14;
    });
    y += 3;
  };

  const bullets = (items) => {
    (items || []).forEach((item) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      const lines = doc.splitTextToSize(String(item), W - 2 * M - 14);
      lines.forEach((line, k) => {
        need(15);
        if (k === 0) doc.text("\u2022", M + 2, y);
        doc.text(line, M + 14, y);
        y += 14;
      });
      y += 2;
    });
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(`Lesson Plan: ${i.topic}`, M, y);
  y += 24;

  if (reviewWarning && reviewWarning.trim()) {
    para(reviewWarning.trim(), true);
  }

  head("A. Lesson Overview");
  para(`Subject: ${i.subject}`);
  para(`Topic: ${i.topic}`);
  para(`Class / Grade: ${i.grade}`);
  para(`Duration: ${durLabel(i.minutes)}`);
  para(`Learning level: ${i.level || "Not specified"}`);
  para(`Teaching mode: ${i.mode || "Not specified"}`);
  if (i.board) para(`Board: ${i.board}`);

  head("B. Learning Objectives");
  bullets(plan.objectives);

  head("C. Prerequisite Knowledge");
  bullets(plan.prerequisites);

  head("D. Teaching Resources");
  bullets(plan.resources);

  head("E. Detailed Teaching Timeline");
  (plan.timeline || []).forEach((t) => {
    para(`[${t.minutes} min] ${t.title}`, true);
    para(`Activity: ${t.activity}`);
    para(`Teacher's explanation: ${t.explanation}`);
    para(`Student participation: ${t.participation}`);
    para(`Expected outcome: ${t.outcome}`);
  });

  head("F. Detailed Teaching Notes");
  (plan.notes || []).forEach((n) => {
    para(n.heading, true);
    para(n.text);
  });

  head("G. Classroom Engagement Activities");
  (plan.engagement || []).forEach((n) => {
    para(n.name, true);
    para(n.description);
  });

  const a = plan.assessment || {};
  head("H. Assessment and Evaluation");
  para("Knowledge check", true);
  (a.knowledge || []).forEach((q, idx) => {
    para(`${idx + 1}. ${q.q}`);
    para(`Answer: ${q.a}`);
  });
  para("Application-based questions", true);
  (a.application || []).forEach((q, idx) => {
    para(`${idx + 1}. ${q.q}`);
    para(`Answer: ${q.a}`);
  });
  para(`Quick assessment method: ${a.quick}`);

  const d = plan.differentiation || {};
  head("I. Differentiated Learning");
  para("Students needing support", true);
  bullets(d.support);
  para("At expected level", true);
  bullets(d.expected);
  para("Advanced learners", true);
  bullets(d.advanced);

  head("J. Homework / Follow-up Activity");
  para(plan.homework);

  head("K. Teacher's Closing Script");
  para(plan.closing);

  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(
      `Page ${p} of ${pageCount} · ${buildDocumentWatermarkText("Lesson Plan")}`,
      W / 2,
      H - 24,
      {
        align: "center",
      }
    );
  }

  return doc.output("blob");
}

function buildLessonPlanWordBlob(plan, reviewWarning) {
  const i = plan._in;
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const listHtml = (items) =>
    `<ul>${(items || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
  <head><meta charset="utf-8"><title>Lesson Plan - ${esc(i.topic)}</title>
  <style>
    body { font-family: Georgia, serif; line-height: 1.5; color: #16213e; }
    h1 { color: #2b3fb0; }
    h2 { color: #2b3fb0; border-bottom: 1px solid #2b3fb0; padding-bottom: 4px; margin-top: 18px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #eef1fa; }
  </style>
  </head>
  <body>
    <h1>Lesson Plan: ${esc(i.topic)}</h1>
    <p><em>Scaffolders Education</em></p>
    ${
      reviewWarning && reviewWarning.trim()
        ? `<div style="background:#fff3e0;border-left:4px solid #b45309;padding:8px 12px;margin:10px 0;">${esc(
            reviewWarning.trim()
          )}</div>`
        : ""
    }
    <h2>A. Lesson Overview</h2>
    <table>
      <tr><th>Subject</th><td>${esc(i.subject)}</td></tr>
      <tr><th>Topic</th><td>${esc(i.topic)}</td></tr>
      <tr><th>Class / Grade</th><td>${esc(i.grade)}</td></tr>
      <tr><th>Duration</th><td>${esc(durLabel(i.minutes))}</td></tr>
      <tr><th>Learning Level</th><td>${esc(i.level || "Not specified")}</td></tr>
      <tr><th>Teaching Mode</th><td>${esc(i.mode || "Not specified")}</td></tr>
      ${i.board ? `<tr><th>Board</th><td>${esc(i.board)}</td></tr>` : ""}
    </table>
    <h2>B. Learning Objectives</h2>${listHtml(plan.objectives)}
    <h2>C. Prerequisite Knowledge</h2>${listHtml(plan.prerequisites)}
    <h2>D. Teaching Resources</h2>${listHtml(plan.resources)}
    <h2>E. Detailed Teaching Timeline</h2>
    <table>
      <tr><th>Time</th><th>Activity</th><th>Teacher's Explanation</th><th>Student Participation</th><th>Expected Outcome</th></tr>
      ${(plan.timeline || [])
        .map(
          (t) =>
            `<tr><td><b>${esc(t.minutes)} min</b></td><td><b>${esc(t.title)}</b><br/>${esc(t.activity)}</td><td>${esc(t.explanation)}</td><td>${esc(t.participation)}</td><td>${esc(t.outcome)}</td></tr>`
        )
        .join("")}
    </table>
    <h2>F. Detailed Teaching Notes</h2>
    ${(plan.notes || []).map((n) => `<p><b>${esc(n.heading)}.</b> ${esc(n.text)}</p>`).join("")}
    <h2>G. Classroom Engagement Activities</h2>
    ${(plan.engagement || []).map((n) => `<p><b>${esc(n.name)}.</b> ${esc(n.description)}</p>`).join("")}
    <h2>H. Assessment and Evaluation</h2>
    <p><b>Knowledge check</b></p>
    <ol>${(plan.assessment?.knowledge || []).map((q) => `<li>${esc(q.q)}<br/><i>Answer: ${esc(q.a)}</i></li>`).join("")}</ol>
    <p><b>Application-based questions</b></p>
    <ol>${(plan.assessment?.application || []).map((q) => `<li>${esc(q.q)}<br/><i>Answer: ${esc(q.a)}</i></li>`).join("")}</ol>
    <p><b>Quick assessment method:</b> ${esc(plan.assessment?.quick)}</p>
    <h2>I. Differentiated Learning</h2>
    <p><b>Students needing support</b></p>${listHtml(plan.differentiation?.support)}
    <p><b>At expected level</b></p>${listHtml(plan.differentiation?.expected)}
    <p><b>Advanced learners</b></p>${listHtml(plan.differentiation?.advanced)}
    <h2>J. Homework / Follow-up Activity</h2>
    <p>${esc(plan.homework)}</p>
    <h2>K. Teacher's Closing Script</h2>
    <p>${esc(plan.closing)}</p>
    ${buildDocumentWatermarkHtml("Lesson Plan")}
  </body>
  </html>`;

  return new Blob([html], { type: "application/msword" });
}

const DEFAULT_LESSON_WARNING =
  "⚠️ Teacher Review Notice: Please check this generated lesson plan, timings, and activities before classroom delivery, as automated/AI-generated content can make mistakes. (Edit or clear this text to remove it before downloading or printing.)";

function LessonPlanGenerator() {
  const planRef = useRef(null);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("");
  const [duration, setDuration] = useState("45");
  const [customMinutes, setCustomMinutes] = useState("");
  const [board, setBoard] = useState("");
  const [mode, setMode] = useState("");
  const [level, setLevel] = useState("");

  const [genMsg, setGenMsg] = useState({ text: "", kind: "" });
  const [dlMsg, setDlMsg] = useState({ text: "", kind: "" });
  const [sendMsg, setSendMsg] = useState({ text: "", kind: "" });
  const [plan, setPlan] = useState(null);
  const [reviewWarning, setReviewWarning] = useState(DEFAULT_LESSON_WARNING);

  const [teacherName, setTeacherName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState(() => getActiveUserEmail());
  const [emailFormat, setEmailFormat] = useState("pdf");
  const [activeEmail, setActiveEmail] = useState(() => getActiveUserEmail());

  useEffect(() => {
    const syncEmail = () => {
      const current = getActiveUserEmail();
      setActiveEmail(current);
      if (current) {
        setRecipientEmail((prev) => prev || current);
      }
    };
    syncEmail();
    window.addEventListener("se-learner-changed", syncEmail);
    return () => window.removeEventListener("se-learner-changed", syncEmail);
  }, []);

  const resolvedMinutes =
    duration === "custom" ? parseInt(customMinutes, 10) : parseInt(duration, 10);

  const handleGenerate = () => {
    const s = subject.trim();
    const t = topic.trim();
    const g = grade.trim();

    if (!s || !t || !g) {
      setGenMsg({
        text: "Fill in subject, topic and class/grade.",
        kind: "err",
      });
      return;
    }

    if (!(resolvedMinutes >= 5 && resolvedMinutes <= 480)) {
      setGenMsg({
        text: "Enter a custom duration between 5 and 480 minutes.",
        kind: "err",
      });
      return;
    }

    promptOptionalEmailBeforeStart("Lesson Plan Generator", () => {
      const generated = generateLessonPlanLocally({
        subject: s,
        topic: t,
        grade: g,
        minutes: resolvedMinutes,
        board,
        mode,
        level,
      });

      setPlan(generated);
      setGenMsg({ text: "Lesson plan ready below.", kind: "ok" });
      setDlMsg({ text: "", kind: "" });
      setSendMsg({ text: "", kind: "" });

      setTimeout(() => {
        if (planRef.current) {
          planRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    });
  };

  const handleDownload = (kind, setter) => {
    if (!plan) return false;
    try {
      if (kind === "pdf") {
        const blob = buildLessonPlanPdfBlob(plan, reviewWarning);
        triggerDownload(blob, safeFilename(plan._in.topic, "pdf"));
        setter({ text: "PDF saved.", kind: "ok" });
      } else {
        const blob = buildLessonPlanWordBlob(plan, reviewWarning);
        triggerDownload(blob, safeFilename(plan._in.topic, "doc"));
        setter({ text: "Word document saved.", kind: "ok" });
      }
      return true;
    } catch (err) {
      setter({
        text: `Could not create the ${kind.toUpperCase()}: ${err.message}`,
        kind: "err",
      });
      return false;
    }
  };

  const handleSendEmail = () => {
    if (!plan) return;
    const to = recipientEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setSendMsg({
        text: "Enter a valid recipient email address.",
        kind: "err",
      });
      return;
    }

    let ok = true;
    if (emailFormat === "pdf" || emailFormat === "both") {
      ok = handleDownload("pdf", setSendMsg) && ok;
    }
    if (ok && (emailFormat === "doc" || emailFormat === "both")) {
      ok = handleDownload("doc", setSendMsg) && ok;
    }
    if (!ok) return;

    const name = teacherName.trim() || "Teacher";
    const body = `Hello ${name},\n\nYour generated lesson plan for ${plan._in.topic} (${plan._in.grade}) is ready!\n\nPlease find your lesson plan attached. It includes learning objectives, teaching resources, a detailed teaching timeline, classroom activities, assessments, differentiated learning strategies and homework.\n\nBest regards,\nScaffolders Education Lesson Plan Generator`;
    const mailtoUrl = `mailto:${encodeURIComponent(
      to
    )}?subject=${encodeURIComponent(
      `Your Lesson Plan – ${plan._in.topic}`
    )}&body=${encodeURIComponent(body)}`;

    setSendMsg({
      text: "Files saved. Opening your email app with the draft—attach the saved file(s) before sending.",
      kind: "ok",
    });
    window.open(mailtoUrl, "_top");
  };

  const inputMeta = plan?._in;
  const overviewRows = inputMeta
    ? [
        ["Subject", inputMeta.subject],
        ["Topic", inputMeta.topic],
        ["Class/Grade", inputMeta.grade],
        ["Duration", durLabel(inputMeta.minutes)],
        ["Learning level", inputMeta.level || "Not specified"],
        ["Teaching mode", inputMeta.mode || "Not specified"],
        ...(inputMeta.board ? [["Board", inputMeta.board]] : []),
      ]
    : [];

  return (
    <div className="lpg-root">
      <main className="lpg-main">
        <div className="lpg-topbar lpg-noprint">
          <Link to="/courses" className="lpg-back-link">
            ← Back to Courses
          </Link>
          <span className="lpg-free-pill">Free Teacher Tool</span>
        </div>

        <h1>
          Lesson plan <mark>generator</mark>
        </h1>
        <p className="lpg-lede">
          Enter the basics. Generate a full classroom-ready lesson plan fitted to
          the grade, level, board and time you choose.
        </p>

        <section className="lpg-card lpg-noprint">
          {activeEmail && (
            <div
              style={{
                background: "#ecfdf5",
                border: "1px solid #86efac",
                color: "#065f46",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "0.88rem",
                fontWeight: 600,
                marginBottom: "12px",
              }}
            >
              ✓ Logged in as <strong>{activeEmail}</strong> (email auto-filled for downloads &amp; saving)
            </div>
          )}
          <h2>Lesson details</h2>
          <div className="lpg-grid">
            <div>
              <label htmlFor="lpg-subject">
                Subject <span className="lpg-req">*</span>
              </label>
              <input
                id="lpg-subject"
                placeholder="e.g. Mathematics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="lpg-topic">
                Topic <span className="lpg-req">*</span>
              </label>
              <input
                id="lpg-topic"
                placeholder="e.g. Quadratic equations"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="lpg-grade">
                Class / Grade <span className="lpg-req">*</span>
              </label>
              <input
                id="lpg-grade"
                placeholder="e.g. Class 10"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="lpg-duration">
                Teaching duration <span className="lpg-req">*</span>
              </label>
              <select
                id="lpg-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">90 minutes</option>
                <option value="120">2 hours</option>
                <option value="180">3 hours</option>
                <option value="custom">Custom duration</option>
              </select>
            </div>

            {duration === "custom" && (
              <div>
                <label htmlFor="lpg-custom">
                  Custom minutes <span className="lpg-req">*</span>
                </label>
                <input
                  id="lpg-custom"
                  type="number"
                  min={5}
                  max={480}
                  placeholder="e.g. 50"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                />
              </div>
            )}
          </div>

          <h2 style={{ marginTop: "22px" }}>
            Additional preferences <span className="lpg-note">(optional)</span>
          </h2>
          <div className="lpg-grid">
            <div>
              <label htmlFor="lpg-board">Education board</label>
              <select
                id="lpg-board"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
              >
                <option value="">Not specified</option>
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="State Board">State Board</option>
                <option value="IB">IB</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="lpg-mode">Teaching mode</label>
              <select
                id="lpg-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="">Not specified</option>
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
              </select>
            </div>

            <div>
              <label htmlFor="lpg-level">Learning level</label>
              <select
                id="lpg-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="">Not specified</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="lpg-row">
            <button type="button" onClick={handleGenerate}>
              Generate Lesson Plan
            </button>
          </div>
          {genMsg.text && (
            <div className={`lpg-msg ${genMsg.kind}`} role="status">
              {genMsg.text}
            </div>
          )}
        </section>

        {plan && (
          <section>
            <section className="lpg-card lpg-noprint" style={{ background: "#fff3e0", borderLeft: "4px solid #b45309" }}>
              <label htmlFor="lpg-review-warning">
                Lesson plan review warning (editable — clear text to remove from PDF/Word/print exports)
              </label>
              <textarea
                id="lpg-review-warning"
                rows={2}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #d5dbea", font: "inherit" }}
                value={reviewWarning}
                onChange={(e) => setReviewWarning(e.target.value)}
              />
            </section>
            <section className="lpg-card">
              <div className="lpg-plan" ref={planRef}>
                {reviewWarning.trim() && (
                  <div
                    style={{
                      background: "#fff3e0",
                      borderLeft: "4px solid #b45309",
                      padding: "8px 12px",
                      marginBottom: "14px",
                      fontSize: "0.92rem",
                    }}
                  >
                    {reviewWarning.trim()}
                  </div>
                )}
                <h2>Lesson plan: {inputMeta.topic}</h2>

                <h3>A. Lesson overview</h3>
                <div className="lpg-tw">
                  <table>
                    <tbody>
                      {overviewRows.map(([k, v]) => (
                        <tr key={k}>
                          <th>{k}</th>
                          <td>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3>B. Learning objectives</h3>
                <ul>
                  {plan.objectives.map((o, idx) => (
                    <li key={idx}>{o}</li>
                  ))}
                </ul>

                <h3>C. Prerequisite knowledge</h3>
                <ul>
                  {plan.prerequisites.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>

                <h3>D. Teaching resources</h3>
                <ul>
                  {plan.resources.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>

                <h3>E. Detailed teaching timeline</h3>
                <div className="lpg-tw">
                  <table>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Activity</th>
                        <th>Teacher's explanation</th>
                        <th>Student participation</th>
                        <th>Expected outcome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.timeline.map((t, idx) => (
                        <tr key={idx}>
                          <td>
                            <span className="lpg-tag">{t.minutes} min</span>
                          </td>
                          <td>
                            <b>{t.title}</b>
                            <br />
                            {t.activity}
                          </td>
                          <td>{t.explanation}</td>
                          <td>{t.participation}</td>
                          <td>{t.outcome}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3>F. Detailed teaching notes</h3>
                {plan.notes.map((n, idx) => (
                  <p key={idx}>
                    <b>{n.heading}.</b> {n.text}
                  </p>
                ))}

                <h3>G. Classroom engagement activities</h3>
                {plan.engagement.map((n, idx) => (
                  <p key={idx}>
                    <b>{n.name}.</b> {n.description}
                  </p>
                ))}

                <h3>H. Assessment and evaluation</h3>
                <p>
                  <b>Knowledge check</b>
                </p>
                <ol>
                  {plan.assessment.knowledge.map((q, idx) => (
                    <li key={idx}>
                      {q.q}
                      <br />
                      <i>Answer: {q.a}</i>
                    </li>
                  ))}
                </ol>
                <p>
                  <b>Application-based questions</b>
                </p>
                <ol>
                  {plan.assessment.application.map((q, idx) => (
                    <li key={idx}>
                      {q.q}
                      <br />
                      <i>Answer: {q.a}</i>
                    </li>
                  ))}
                </ol>
                <p>
                  <b>Quick assessment method.</b> {plan.assessment.quick}
                </p>

                <h3>I. Differentiated learning</h3>
                <p>
                  <b>Students needing support</b>
                </p>
                <ul>
                  {plan.differentiation.support.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
                <p>
                  <b>At expected level</b>
                </p>
                <ul>
                  {plan.differentiation.expected.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
                <p>
                  <b>Advanced learners</b>
                </p>
                <ul>
                  {plan.differentiation.advanced.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>

                <h3>J. Homework / follow-up</h3>
                <p>{plan.homework}</p>

                <h3>K. Teacher's closing script</h3>
                <p>{plan.closing}</p>
              </div>
            </section>

            <section className="lpg-card lpg-noprint">
              <h2>Download & Print</h2>
              <div className="lpg-row" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  onClick={() => handleDownload("pdf", setDlMsg)}
                >
                  Download PDF
                </button>
                <button
                  type="button"
                  className="lpg-alt"
                  onClick={() => handleDownload("doc", setDlMsg)}
                >
                  Download Word (.doc)
                </button>
                <button
                  type="button"
                  className="lpg-alt"
                  onClick={() => window.print()}
                >
                  Print
                </button>
              </div>
              {dlMsg.text && (
                <div className={`lpg-msg ${dlMsg.kind}`} role="status">
                  {dlMsg.text}
                </div>
              )}
            </section>

            <section className="lpg-card lpg-noprint">
              <h2>Send Lesson Plan to Email</h2>
              <p className="lpg-note">
                Downloads the file(s) above directly to your device, then opens
                a prefilled draft in your email app so you can attach and send.
              </p>
              <div className="lpg-grid">
                <div>
                  <label htmlFor="lpg-tname">Teacher's name</label>
                  <input
                    id="lpg-tname"
                    placeholder="Optional"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="lpg-temail">
                    Recipient email <span className="lpg-req">*</span>
                  </label>
                  <input
                    id="lpg-temail"
                    type="email"
                    placeholder="name@school.org"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="lpg-fmt">Attachment format</label>
                  <select
                    id="lpg-fmt"
                    value={emailFormat}
                    onChange={(e) => setEmailFormat(e.target.value)}
                  >
                    <option value="pdf">PDF</option>
                    <option value="doc">Word Document (.doc)</option>
                    <option value="both">Both PDF and Word</option>
                  </select>
                </div>
              </div>
              <div className="lpg-row">
                <button type="button" onClick={handleSendEmail}>
                  Download files and open email draft
                </button>
              </div>
              {sendMsg.text && (
                <div className={`lpg-msg ${sendMsg.kind}`} role="status">
                  {sendMsg.text}
                </div>
              )}
            </section>
          </section>
        )}
      </main>
    </div>
  );
}

export default LessonPlanGenerator;
