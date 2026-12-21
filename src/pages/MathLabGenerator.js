import React, { useState } from "react";
import { Link } from "react-router-dom";
import { generateMathLabActivity } from "../utils/mathLabEngine";
import { promptOptionalEmailBeforeStart } from "../utils/learnerSession";
import "./MathLabGenerator.css";

const TOPICS_BY_GRADE = {
  "1": "Numbers to 100|Addition and subtraction|Shapes|Patterns|Measurement|Time and money",
  "2": "Place value|Addition and subtraction|Multiplication readiness|Shapes|Measurement|Data handling",
  "3": "Numbers to 1000|Multiplication and division|Fractions|Geometry|Measurement|Time and money",
  "4": "Large numbers|Factors and multiples|Fractions|Perimeter and area|Angles|Data handling",
  "5": "Fractions and decimals|Factors and multiples|Area and volume|Symmetry|Angles|Data handling",
  "6": "Integers|Fractions and decimals|Ratio and proportion|Algebra basics|Basic geometry|Mensuration|Data handling",
  "7": "Integers|Rational numbers|Simple equations|Lines and angles|Triangles|Perimeter and area|Data handling",
  "8": "Linear equations|Quadrilaterals|Squares and cubes|Algebraic identities|Mensuration|Graphs|Probability",
  "9": "Number systems|Polynomials|Coordinate geometry|Triangles|Circles|Surface area and volume|Statistics",
  "10": "Real numbers|Quadratic equations|Arithmetic progressions|Similar triangles|Trigonometry|Circles|Probability",
  "11": "Sets|Relations and functions|Trigonometric functions|Permutations and combinations|Conic sections|Limits|Statistics",
  "12": "Relations and functions|Matrices|Differentiation|Applications of derivatives|Integrals|Vectors|Linear programming|Probability",
};

const BOARDS = ["CBSE", "ICSE", "State Board", "Other/Custom"];
const ACTIVITY_TYPES = [
  "Hands-on activity",
  "Mathematical model",
  "Mathematical puzzle",
  "Group activity",
  "Individual activity",
  "Game-based activity",
  "Experiment and exploration",
  "Real-life application",
];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
const DURATIONS = ["15 minutes", "30 minutes", "45 minutes", "60 minutes"];
const MATERIALS = [
  "Low-cost materials",
  "Recycled materials",
  "Classroom stationery",
  "Mathematics lab equipment",
  "No-cost activities",
];

const SECTIONS = [
  ["objective", "Learning objective"],
  ["materials", "Materials"],
  ["preparation", "Teacher preparation"],
  ["steps", "Procedure"],
  ["questions", "Observe and discuss"],
  ["conclusion", "Expected conclusion"],
  ["assessment", "Quick assessment"],
  ["extension", "Extension"],
  ["safety", "Safety and inclusion"],
];

const DEFAULT_LAB_WARNING =
  "⚠️ Teacher Review Notice: Please check the mathematics, procedure, and safety instructions yourself before using in class, as automated/AI-generated content can make mistakes. (Edit or clear this text to remove it.)";

function buildPlainText(activity, reviewWarning) {
  if (!activity) return "";
  let out = reviewWarning && reviewWarning.trim()
    ? `${reviewWarning.trim()}\n\n${activity.title}`
    : activity.title;
  SECTIONS.forEach(([key, label]) => {
    const val = activity[key];
    if (!val) return;
    out += `\n\n${label}`;
    if (Array.isArray(val)) {
      val.forEach((item) => {
        out += `\n- ${item}`;
      });
    } else {
      out += `\n${val}`;
    }
  });
  return out;
}

function MathLabGenerator() {
  const [grade, setGrade] = useState("1");
  const [board, setBoard] = useState("CBSE");
  const [topic, setTopic] = useState("Numbers to 100");
  const [activityType, setActivityType] = useState("Hands-on activity");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [duration, setDuration] = useState("15 minutes");
  const [materials, setMaterials] = useState("Low-cost materials");
  const [notes, setNotes] = useState("");

  const [activity, setActivity] = useState(null);
  const [reviewWarning, setReviewWarning] = useState(DEFAULT_LAB_WARNING);
  const [msg, setMsg] = useState(
    "Choose your class details, then generate an activity. It will appear here."
  );
  const [copied, setCopied] = useState(false);

  const gradeTopics = [
    ...TOPICS_BY_GRADE[grade].split("|"),
    "Other (describe below)",
  ];

  const handleGradeChange = (newGrade) => {
    setGrade(newGrade);
    const firstTopic = TOPICS_BY_GRADE[newGrade].split("|")[0];
    setTopic(firstTopic);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    promptOptionalEmailBeforeStart("Math Lab Activity Generator", () => {
      const generated = generateMathLabActivity({
        grade,
        board,
        topic,
        activityType,
        difficulty,
        duration,
        materials,
        notes,
      });
      setActivity(generated);
      setCopied(false);
      setMsg("Check the mathematics before using it in class.");
    });
  };

  const handleCopy = async () => {
    if (!activity) return;
    const text = buildPlainText(activity, reviewWarning);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } else {
        setMsg("Copying is blocked here. Select the text to copy it.");
      }
    } catch (err) {
      setMsg("Copying is blocked here. Select the text to copy it.");
    }
  };

  return (
    <div className="mlg-root">
      <main className="mlg-main">
        <div className="mlg-topbar mlg-noprint">
          <Link to="/teachers" className="mlg-back-link">
            ← Back to Teacher Portal
          </Link>
          <span className="mlg-free-pill">Free Grades 1–12 Tool</span>
        </div>

        <header className="mlg-header mlg-noprint">
          <h1>Math Lab Activity Generator</h1>
          <p>Make Mathematics visible, tangible and enjoyable.</p>
        </header>

        <div className="mlg-grid">
          <section className="mlg-card mlg-noprint">
            <form onSubmit={handleSubmit}>
              <label>
                Grade
                <select
                  value={grade}
                  onChange={(e) => handleGradeChange(e.target.value)}
                >
                  {Object.keys(TOPICS_BY_GRADE).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Board
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Topic
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  {gradeTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Activity type
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                >
                  {ACTIVITY_TYPES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Difficulty
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Duration
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Materials
                <select
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value)}
                >
                  {MATERIALS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Additional instructions
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: specify classroom size, custom topic, or focus area"
                />
              </label>

              <button type="submit">Generate Math Lab Activity</button>
            </form>
          </section>

          <section className="mlg-card" aria-live="polite">
            <p style={{ marginTop: 0 }}>{msg}</p>

            {activity && (
              <div>
                <div
                  className="mlg-noprint"
                  style={{
                    background: "#fff3e0",
                    borderLeft: "4px solid #b45309",
                    padding: "8px 10px",
                    borderRadius: "4px",
                    marginBottom: "10px",
                  }}
                >
                  <label htmlFor="mlg-review-warning" style={{ marginBottom: 0 }}>
                    Activity review warning (editable — clear text to remove from printed/copied activity)
                    <textarea
                      id="mlg-review-warning"
                      rows={2}
                      value={reviewWarning}
                      onChange={(e) => setReviewWarning(e.target.value)}
                    />
                  </label>
                </div>
                {reviewWarning.trim() && (
                  <p
                    style={{
                      background: "#fff3e0",
                      borderLeft: "4px solid #b45309",
                      padding: "8px 10px",
                      marginBottom: "10px",
                    }}
                  >
                    {reviewWarning.trim()}
                  </p>
                )}
                <h2>{activity.title}</h2>
                {activity.diagram && (
                  <img
                    src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
                      activity.diagram
                    )}`}
                    alt="Diagram of the activity"
                    className="mlg-diagram"
                  />
                )}

                {SECTIONS.map(([key, label]) => {
                  const val = activity[key];
                  if (!val) return null;
                  return (
                    <div key={key}>
                      <h3>{label}</h3>
                      {Array.isArray(val) ? (
                        key === "steps" ? (
                          <ol>
                            {val.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ol>
                        ) : (
                          <ul>
                            {val.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        )
                      ) : (
                        <p>{val}</p>
                      )}
                    </div>
                  );
                })}

                <div className="mlg-noprint" style={{ marginTop: "12px" }}>
                  <button type="button" onClick={handleCopy}>
                    {copied ? "Copied" : "Copy activity"}
                  </button>
                  <button
                    type="button"
                    className="mlg-sec"
                    onClick={() => window.print()}
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default MathLabGenerator;
