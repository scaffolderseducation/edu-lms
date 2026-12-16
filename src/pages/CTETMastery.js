import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import "./CTETMastery.css";

const TOPICS = {
  "Child Development and Pedagogy": [
    "Piaget’s cognitive development",
    "Vygotsky’s sociocultural theory",
    "Kohlberg’s moral development",
    "Erikson’s psychosocial stages",
    "Inclusive education",
    "Assessment and evaluation",
  ],
  "NEP 2020 and NCF": [
    "NEP 2020: 5+3+3+4 structure",
    "Foundational literacy and numeracy",
    "NCF-FS 2022",
    "NCF-SE 2023",
  ],
  Mathematics: [
    "Number systems",
    "Geometry and shapes",
    "Mathematics pedagogy",
    "Error analysis and remedial teaching",
  ],
  "Environmental Studies (Paper I)": [
    "Plants and animals",
    "Food and water",
    "Environmental education",
  ],
  "Science (Paper II)": [
    "Scientific method",
    "Misconceptions in science",
    "Laboratory and demonstration methods",
  ],
  "Social Science (Paper II)": [
    "Historical thinking",
    "Maps and sources",
    "Democracy and the Constitution",
  ],
  "Hindi and English": [
    "Language acquisition and learning",
    "Error analysis in language",
    "Four language skills",
  ],
};

const QUESTIONS = [
  {
    t: "p",
    q: "A child watches water poured from a tall, thin glass into a wide glass and says the tall glass now has more. Which idea has this child not yet developed?",
    o: [
      "Conservation",
      "Object permanence",
      "Hypothetico-deductive reasoning",
      "Assimilation",
    ],
    a: 0,
    e: [
      "Correct. Conservation is understanding that quantity stays the same when only appearance changes. It develops in the concrete operational stage, around 7 years.",
      "Object permanence develops in infancy, in the sensorimotor stage. This child clearly knows the water still exists.",
      "This is formal operational thinking (about 11 years and above) and is not expected at this age.",
      "Assimilation is fitting new information into existing schemas. It is a process, not something a child lacks.",
    ],
  },
  {
    t: "p",
    q: "A teacher notices a Class 3 child solves addition with counters but struggles with written symbols. What is the best next step?",
    o: [
      "Give extra symbol drills only",
      "Move gradually from objects to pictures to symbols",
      "Stop using objects so the child adapts faster",
      "Wait until the child is older without extra support",
    ],
    a: 1,
    e: [
      "Drills without meaning rarely build understanding of abstract symbols.",
      "Correct. Concrete to pictorial to abstract matches how children in the concrete operational stage build understanding, and a teacher can scaffold each step.",
      "Removing objects too early takes away the support the child currently needs.",
      "Waiting passively ignores the teacher’s role in guiding learning.",
    ],
  },
  {
    t: "p",
    q: "A child first calls a zebra a “horse”, then learns that zebras are a different animal and creates a new category. This change is best described as:",
    o: ["Assimilation", "Accommodation", "Egocentrism", "Centration"],
    a: 1,
    e: [
      "Calling it a horse was assimilation: fitting the animal into an existing schema.",
      "Correct. Accommodation is changing or creating schemas when new information does not fit.",
      "Egocentrism is difficulty seeing another person’s viewpoint.",
      "Centration is focusing on one feature of a situation and ignoring others.",
    ],
  },
  {
    t: "p",
    q: "Which stage is correctly matched with a typical feature?",
    o: [
      "Sensorimotor – abstract hypothetical reasoning",
      "Preoperational – symbolic play and egocentric thinking",
      "Concrete operational – object permanence emerges",
      "Formal operational – centration and animism",
    ],
    a: 1,
    e: [
      "Abstract reasoning belongs to the formal operational stage.",
      "Correct. Pretend play, language and egocentrism are typical of ages 2–7.",
      "Object permanence develops in the sensorimotor stage.",
      "Centration and animism are features of the preoperational stage.",
    ],
  },
  {
    t: "d",
    q: "A teacher gives a learner hints that become fewer as the learner improves, until the learner works alone. This reflects:",
    o: [
      "Scaffolding within the zone of proximal development",
      "Operant conditioning by punishment",
      "Egocentric speech",
      "Rote memorisation",
    ],
    a: 0,
    e: [
      "Correct. Vygotsky’s ZPD is the gap between what a learner can do alone and with help. Scaffolding is temporary support that is withdrawn as competence grows.",
      "Nothing here involves punishment or reinforcement schedules.",
      "Egocentric speech is children talking aloud to guide themselves, not a teaching method.",
      "Gradual guidance towards independence is the opposite of rote learning.",
    ],
  },
  {
    t: "d",
    q: "A child shares toys only because the teacher will scold otherwise. According to Kohlberg, this reasoning is at which level?",
    o: [
      "Pre-conventional",
      "Conventional",
      "Post-conventional",
      "Formal operational",
    ],
    a: 0,
    e: [
      "Correct. Obeying to avoid punishment is stage 1 of the pre-conventional level.",
      "The conventional level focuses on approval from others and following rules and social order.",
      "The post-conventional level is based on universal principles and social contracts.",
      "Formal operational is a Piaget stage, not a Kohlberg level.",
    ],
  },
  {
    t: "d",
    q: "A teacher watches pupils during group work and gives feedback so they can improve before the unit test. This is mainly:",
    o: [
      "Assessment for learning",
      "Summative assessment",
      "Rote testing",
      "Norm-referenced ranking",
    ],
    a: 0,
    e: [
      "Correct. Assessment for learning is ongoing and feedback-focused, so that teaching and learning can be adjusted.",
      "Summative assessment judges learning at the end of a unit or term.",
      "The scenario involves feedback, not recall of memorised facts.",
      "Ranking pupils against each other is not what is happening here.",
    ],
  },
];

function getStored(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val === null ? fallback : JSON.parse(val);
  } catch (e) {
    return fallback;
  }
}

function setStored(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    // ignore storage errors
  }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function computeStreak(daysList) {
  let count = 0;
  const dt = new Date();
  if (daysList.indexOf(todayISO()) < 0) {
    dt.setDate(dt.getDate() - 1);
  }
  while (daysList.indexOf(dt.toISOString().slice(0, 10)) >= 0) {
    count++;
    dt.setDate(dt.getDate() - 1);
  }
  return count;
}

function CTETMastery() {
  const [view, setView] = useState("home"); // home | piaget | topic | quiz | result
  const [paper, setPaper] = useState(() => getStored("ctet_paper", ""));
  const [days, setDays] = useState(() => getStored("ctet_days", []));
  const [searchQuery, setSearchQuery] = useState("");
  const [piagetMode, setPiagetMode] = useState("simple");
  const [selectedTopic, setSelectedTopic] = useState("");

  // Quiz state
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizReturnTo, setQuizReturnTo] = useState("home");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [chosenAnswer, setChosenAnswer] = useState(null);
  const [score, setScore] = useState(0);

  const streakCount = useMemo(() => computeStreak(days), [days]);

  const searchMatches = useMemo(() => {
    const v = searchQuery.toLowerCase().trim();
    if (v.length < 2) return [];
    const matches = [];
    Object.keys(TOPICS).forEach((subject) => {
      TOPICS[subject].forEach((topicName) => {
        if (
          (topicName + " " + subject).toLowerCase().indexOf(v) >= 0 ||
          (v === "zpd" && /vygotsky/i.test(topicName)) ||
          (v === "nep" && /NEP/.test(topicName))
        ) {
          matches.push(topicName);
        }
      });
    });
    return matches.slice(0, 6);
  }, [searchQuery]);

  const recordPracticeToday = () => {
    const t = todayISO();
    if (days.indexOf(t) < 0) {
      const updated = [...days, t];
      setDays(updated);
      setStored("ctet_days", updated);
    }
  };

  const selectPaper = (p) => {
    setPaper(p);
    setStored("ctet_paper", p);
  };

  const openTopic = (topicName) => {
    if (/Piaget/i.test(topicName)) {
      setView("piaget");
    } else {
      setSelectedTopic(topicName);
      setView("topic");
    }
  };

  const startQuiz = (qs, title, returnView) => {
    setQuizQuestions(qs);
    setQuizTitle(title);
    setQuizReturnTo(returnView);
    setCurrentIdx(0);
    setChosenAnswer(null);
    setScore(0);
    setView("quiz");
  };

  const startDailyFive = () => {
    const shuffled = QUESTIONS.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    startQuiz(shuffled, "Daily 5", "home");
  };

  const handleChooseOption = (optionIndex) => {
    if (chosenAnswer !== null) return;
    setChosenAnswer(optionIndex);
    if (optionIndex === quizQuestions[currentIdx].a) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx < quizQuestions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setChosenAnswer(null);
    } else {
      recordPracticeToday();
      setView("result");
    }
  };

  const activeQuestion = quizQuestions[currentIdx];
  const percentage =
    quizQuestions.length > 0
      ? Math.round((score / quizQuestions.length) * 100)
      : 0;

  let resultMessage =
    "Strong result. Try mixed questions in Daily 5 to keep it fresh.";
  if (percentage < 50) {
    resultMessage =
      "Re-read the concept page in Simple mode, then try again. Each attempt makes the ideas clearer.";
  } else if (percentage <= 75) {
    resultMessage =
      "Good progress. Next, try more classroom-situation questions.";
  }

  return (
    <div className="ctet-mastery-root">
      <div className="ctet-mastery-wrap">
        <header className="ctet-mastery-header">
          <div className="ctet-mastery-header-left">
            <button
              type="button"
              className="cm-brand"
              onClick={() => setView("home")}
            >
              CTET Mastery
            </button>
            <Link to="/courses/ctet" className="cm-course-back">
              ← CTET Course Overview
            </Link>
          </div>
          <div className="cm-header-badges">
            <span className="cm-free-badge">Free Access</span>
            <span className="cm-streak">
              {streakCount
                ? `${streakCount}-day practice streak`
                : "Start your practice streak"}
            </span>
          </div>
        </header>

        <main>
          {view === "home" && (
            <>
              <section className="cm-hero">
                <h1>Learn. Practise. Assess. Master.</h1>
                <p>
                  Concept pages in plain language, exam-style questions with
                  explanations for every option, and a daily habit that builds
                  up to test day.
                </p>
                <label className="cm-search-label" htmlFor="ctet-topic-search">
                  Search any CTET topic, concept or educational theory
                </label>
                <input
                  id="ctet-topic-search"
                  className="cm-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try: Piaget, ZPD, NEP, error analysis"
                />
                {searchQuery.trim().length >= 2 && (
                  <div className="cm-search-results">
                    {searchMatches.length > 0 ? (
                      searchMatches.map((match) => (
                        <button
                          key={match}
                          type="button"
                          className="cm-search-item"
                          onClick={() => openTopic(match)}
                        >
                          {match}
                        </button>
                      ))
                    ) : (
                      <p style={{ marginTop: "8px", marginBottom: 0 }}>
                        No match yet. Try a theorist’s name or a policy such as
                        NEP.
                      </p>
                    )}
                  </div>
                )}
              </section>

              <h2 className="cm-sec">Choose your paper</h2>
              <div className="cm-row">
                <button
                  type="button"
                  className="cm-card cm-btn"
                  onClick={() => selectPaper("I")}
                >
                  <h3>Paper I: Classes I–V</h3>
                  <p>
                    Child Development and Pedagogy, Mathematics, Environmental
                    Studies, Language I and II. 150 questions.
                  </p>
                  {paper === "I" && <span className="cm-chip">Selected</span>}
                </button>
                <button
                  type="button"
                  className="cm-card cm-btn"
                  onClick={() => selectPaper("II")}
                >
                  <h3>Paper II: Classes VI–VIII</h3>
                  <p>
                    Child Development and Pedagogy, Language I and II, and
                    Mathematics and Science or Social Science. 150 questions.
                  </p>
                  {paper === "II" && <span className="cm-chip">Selected</span>}
                </button>
              </div>
              <p className="cm-muted" style={{ fontSize: "0.85rem", marginTop: "8px" }}>
                Pattern shown for orientation only. Check the latest official
                CTET bulletin for marking and timing.
              </p>

              <h2 className="cm-sec">Practise today</h2>
              <div className="cm-row">
                <button
                  type="button"
                  className="cm-card cm-btn"
                  onClick={startDailyFive}
                >
                  <h3>Daily 5</h3>
                  <p>
                    Five mixed questions, about five minutes. Finish one to
                    extend your streak.
                  </p>
                </button>
                <button
                  type="button"
                  className="cm-card cm-btn"
                  onClick={() => setView("piaget")}
                >
                  <h3>Piaget in depth</h3>
                  <p>Read the concept page, then test yourself.</p>
                </button>
              </div>

              <h2 className="cm-sec">Subjects and topics</h2>
              <div className="cm-row">
                {Object.keys(TOPICS).map((subject) => (
                  <div key={subject} className="cm-card">
                    <h3>{subject}</h3>
                    <div>
                      {TOPICS[subject].map((topicName) => (
                        <button
                          key={topicName}
                          type="button"
                          className="cm-chip cm-chip-btn"
                          onClick={() => openTopic(topicName)}
                        >
                          {topicName}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "topic" && (
            <>
              <button
                type="button"
                className="cm-btn-s"
                onClick={() => setView("home")}
              >
                Back
              </button>
              <h2 className="cm-sec">{selectedTopic}</h2>
              <div className="cm-box">
                This concept page is part of the next build stage. You can
                practise related questions now.
              </div>
              <button
                type="button"
                className="cm-btn-p"
                onClick={() =>
                  startQuiz(
                    QUESTIONS.filter((x) => x.t === "d"),
                    `${selectedTopic}: practice`,
                    "home"
                  )
                }
              >
                Practise Child Development questions
              </button>
            </>
          )}

          {view === "piaget" && (
            <>
              <button
                type="button"
                className="cm-btn-s"
                onClick={() => setView("home")}
              >
                Back
              </button>
              <h2 className="cm-sec">Piaget’s theory of cognitive development</h2>
              <div>
                <span className="cm-chip">Child Development and Pedagogy</span>
                <span className="cm-chip">Paper I and II</span>
              </div>
              <div>
                <div className="cm-tabs" role="group" aria-label="Explanation mode">
                  <button
                    type="button"
                    aria-pressed={piagetMode === "simple"}
                    onClick={() => setPiagetMode("simple")}
                  >
                    Simple learning
                  </button>
                  <button
                    type="button"
                    aria-pressed={piagetMode === "exam"}
                    onClick={() => setPiagetMode("exam")}
                  >
                    Exam preparation
                  </button>
                </div>
              </div>

              {piagetMode === "simple" ? (
                <div>
                  <p>
                    Jean Piaget observed that children do not just collect facts.
                    They actively build ideas, and the way they think changes in
                    stages as they grow.
                  </p>
                  <p>
                    Think of a child’s mind as a set of folders, called{" "}
                    <b>schemas</b>. When something new fits a folder, the child{" "}
                    <b>assimilates</b> it. When it does not fit, the child must{" "}
                    <b>accommodate</b>: change a folder or start a new one. The
                    push to keep understanding in balance is{" "}
                    <b>equilibration</b>.
                  </p>
                  <p>
                    <b>In class:</b> a Class 2 child who knows “four-legged
                    animals are dogs” meets a goat. The teacher’s questions and a
                    real look at the goat help the child build a new category.
                  </p>
                </div>
              ) : (
                <ul>
                  <li>
                    <b>Key terms:</b> schema, assimilation, accommodation,
                    equilibration, object permanence, egocentrism, centration,
                    conservation, reversibility, seriation,
                    hypothetico-deductive reasoning.
                  </li>
                  <li>
                    <b>Piaget stresses:</b> the child as an active learner who
                    constructs knowledge through interaction with the
                    environment.
                  </li>
                  <li>
                    <b>Often confused:</b> Piaget’s child works largely alone,
                    and development leads learning. Vygotsky stresses social
                    help, and learning can lead development.
                  </li>
                  <li>
                    <b>Common traps:</b> object permanence belongs to
                    sensorimotor, conservation to concrete operational, abstract
                    reasoning to formal operational.
                  </li>
                </ul>
              )}

              <h3>The four stages</h3>
              <div className="cm-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>Age</th>
                      <th>Typical features</th>
                      <th>Classroom implication</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Sensorimotor</td>
                      <td>0–2</td>
                      <td>
                        Learns through senses and actions; object permanence
                      </td>
                      <td>Safe exploration, touch and sound</td>
                    </tr>
                    <tr>
                      <td>Preoperational</td>
                      <td>2–7</td>
                      <td>
                        Symbolic play, language, egocentrism, centration,
                        animism; no conservation yet
                      </td>
                      <td>Concrete materials, role play, simple pictures</td>
                    </tr>
                    <tr>
                      <td>Concrete operational</td>
                      <td>7–11</td>
                      <td>
                        Logical thinking on concrete things; conservation,
                        reversibility, classification, seriation
                      </td>
                      <td>Manipulatives, experiments, real examples</td>
                    </tr>
                    <tr>
                      <td>Formal operational</td>
                      <td>11 and above</td>
                      <td>
                        Abstract and hypothetical reasoning; systematic problem
                        solving
                      </td>
                      <td>Open-ended problems, debate, hypotheses</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="cm-box">
                <b>Memory aid:</b> Sensorimotor, Preoperational, Concrete,
                Formal. “Some Pupils Can Fly.”
              </div>

              <button
                type="button"
                className="cm-btn-p"
                onClick={() =>
                  startQuiz(
                    QUESTIONS.filter((x) => x.t === "p"),
                    "Piaget knowledge check",
                    "piaget"
                  )
                }
              >
                Take the knowledge check
              </button>
            </>
          )}

          {view === "quiz" && activeQuestion && (
            <>
              <button
                type="button"
                className="cm-btn-s"
                onClick={() => setView(quizReturnTo)}
              >
                Exit
              </button>
              <h2 className="cm-sec">{quizTitle}</h2>
              <p className="cm-muted">
                Question {currentIdx + 1} of {quizQuestions.length}
              </p>
              <div className="cm-bar">
                <i
                  style={{
                    width: `${(currentIdx / quizQuestions.length) * 100}%`,
                  }}
                />
              </div>
              <h3 style={{ fontFamily: "inherit", fontSize: "1.05rem" }}>
                {activeQuestion.q}
              </h3>
              <div>
                {activeQuestion.o.map((optText, j) => {
                  let optClass = "cm-opt";
                  if (chosenAnswer !== null) {
                    if (j === activeQuestion.a) optClass += " ok";
                    else if (j === chosenAnswer) optClass += " no";
                  }
                  return (
                    <div key={j} className="cm-opt-wrap">
                      <button
                        type="button"
                        className={optClass}
                        disabled={chosenAnswer !== null}
                        onClick={() => handleChooseOption(j)}
                      >
                        {optText}
                      </button>
                      {chosenAnswer !== null && (
                        <p className="cm-why">
                          {j === activeQuestion.a
                            ? "Why this is right: "
                            : "Why not: "}
                          {activeQuestion.e[j]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {chosenAnswer !== null && (
                <div style={{ marginTop: "14px" }} aria-live="polite">
                  <p>
                    <b>
                      {chosenAnswer === activeQuestion.a
                        ? "Correct."
                        : "Not quite."}
                    </b>
                  </p>
                  <button
                    type="button"
                    className="cm-btn-p"
                    onClick={handleNextQuestion}
                  >
                    {currentIdx < quizQuestions.length - 1
                      ? "Next question"
                      : "See results"}
                  </button>
                </div>
              )}
            </>
          )}

          {view === "result" && (
            <>
              <h2 className="cm-sec">Your result</h2>
              <div className="cm-box">
                <h3>
                  {score} of {quizQuestions.length} correct ({percentage}%)
                </h3>
                <p>{resultMessage}</p>
                <p style={{ marginBottom: 0 }}>
                  Practice recorded. Current streak:{" "}
                  <b>
                    {streakCount} day{streakCount === 1 ? "" : "s"}
                  </b>
                  .
                </p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="cm-btn-p"
                  onClick={() =>
                    startQuiz(quizQuestions, quizTitle, quizReturnTo)
                  }
                >
                  Try again
                </button>
                <button
                  type="button"
                  className="cm-btn-s"
                  onClick={() => setView(quizReturnTo)}
                >
                  Back
                </button>
              </div>
            </>
          )}
        </main>

        <footer className="cm-footer">
          © Scaffolders Education. All rights reserved. This learning material
          is provided for personal educational practice within the platform.
          Unauthorized reproduction, redistribution, commercial use or bulk
          extraction is prohibited. Questions here are original practice items,
          not past CTET papers. Always check the official CTET information
          bulletin for the current exam pattern.
        </footer>
      </div>
    </div>
  );
}

export default CTETMastery;
