import React from "react";
import { Link } from "react-router-dom";
import blogData from "../blogs/blogData";
import "./PortalPages.css";

function StudentPortal() {
  const studentBlogs = blogData.filter((b) =>
    (b.audiences || []).includes("Students")
  );

  return (
    <div className="se-portal">
      <section className="se-portal-hero student">
        <div className="se-portal-wrap">
          <span className="se-portal-kicker">Student &amp; Parent Entrance</span>
          <h1>Student &amp; Parent Portal</h1>
          <p>
            Understand concepts. Practise confidently. Prepare for success.
            Explore free Mathematics &amp; Science Mastery, JEE Mains, Sainik
            School AISSEE OMR practice, and Career Compass (Free Psychometric
            Test)—with or without registration.
          </p>
          <div className="se-portal-actions">
            <Link
              to="/math-worksheet-generator"
              className="se-portal-btn-light"
            >
              Maths Worksheets (Grades 3–12) →
            </Link>
            <Link
              to="/math-mastery"
              className="se-portal-btn-light"
            >
              Math Mastery (Self-Test &amp; OMR) →
            </Link>
            <Link
              to="/science-mastery"
              className="se-portal-btn-light"
            >
              Science Mastery (PCB OMR) →
            </Link>
            <Link to="/sainik-school-mastery" className="se-portal-btn-light">
              Sainik School OMR Practice →
            </Link>
            <Link to="/english-omr-master" className="se-portal-btn-light">
              English OMR Practice →
            </Link>
            <Link to="/indian-gk" className="se-portal-btn-light">
              Indian G.K OMR Practice →
            </Link>
            <Link to="/jee-mains-practice" className="se-portal-btn-light">
              JEE Mains Practice →
            </Link>
            <Link to="/career-compass" className="se-portal-btn-light">
              Career Compass (Free Psychometric Test) →
            </Link>
            <Link to="/student/english-story-studio" className="se-portal-btn-light">
              Story &amp; Speaking Studio →
            </Link>
            <Link to="/math-games" className="se-portal-btn-light">
              NCERT Math Games (1–8) →
            </Link>
            <Link to="/neet-practice" className="se-portal-btn-light">
              NEET Practice (50 Tests) →
            </Link>
          </div>
        </div>
      </section>

      <div className="se-portal-wrap">
        <section className="se-portal-sec">
          <h2>Practice &amp; Examination Programmes</h2>
          <p className="se-portal-sub">
            Select a learning hub below to practise immediately for free or
            explore upcoming guided cohorts.
          </p>

          <div className="se-portal-grid">
            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">80 Games · Multi-Device Challenge</span>
                <h3>NCERT Math Games &amp; Discovery Lab</h3>
                <p>
                  5 interactive games on every NCERT topic across 16 Class 1–8 units,
                  featuring Solo Adaptive Play, Pass-and-Play, and Live Multi-Device Rooms.
                </p>
              </div>
              <Link to="/math-games" className="se-portal-cta blue">
                Play NCERT Math Games →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free OMR Practice · Grades 1–12</span>
                <h3>Mathematics OMR Worksheets – Grades 1–12</h3>
                <p>
                  Practise CBSE, ICSE, IB &amp; State Board maths topics with
                  interactive OMR bubbles (A–D), immediate right/wrong feedback,
                  step-by-step solutions, and instant results.
                </p>
              </div>
              <Link
                to="/math-worksheet-generator"
                className="se-portal-cta blue"
              >
                Practise Mathematics OMR →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free Self-Test &amp; OMR · Classes 1–12</span>
                <h3>Mathematics Mastery – State, Topic &amp; Self-Test Hub</h3>
                <p>
                  State &amp; board-aligned Maths practice by branch (Arithmetic,
                  Algebra, Geometry, Trigonometry, Calculus &amp; Stats), class
                  1–12 &amp; chosen topics, with Instant Learning solutions, custom
                  Self-Test Creator, countdown timer, and weak-area revision.
                </p>
              </div>
              <Link
                to="/math-mastery"
                className="se-portal-cta"
                style={{ background: "#1d4ed8" }}
              >
                Open Mathematics Mastery →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free OMR · Classes 3–12</span>
                <h3>Science Mastery – Physics, Chemistry &amp; Biology</h3>
                <p>
                  Pick class, board (CBSE, ICSE, State Boards), chapter &amp;
                  topic, and practise OMR MCQs in Instant Learning or Examination
                  Simulation mode with mastery levels &amp; weak-area revision.
                </p>
              </div>
              <Link
                to="/science-mastery"
                className="se-portal-cta"
                style={{ background: "#5b3fd6" }}
              >
                Open Science Mastery →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free OMR Practice + Cohort</span>
                <h3>Sainik School Entrance Mastery</h3>
                <p>
                  Class VI &amp; Class IX Mathematics and Intelligence MCQs with
                  OMR-style bubbles, timer mode, instant scoring, and revision
                  suggestions.
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Link
                  to="/sainik-school-mastery"
                  className="se-portal-cta navy"
                >
                  Open OMR Practice →
                </Link>
                <Link
                  to="/courses/sainik-school"
                  className="se-portal-cta blue"
                >
                  AISSEE Coaching
                </Link>
              </div>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free Hands-On Lab · Grades 1–12</span>
                <h3>Math Lab Activity Generator</h3>
                <p>
                  Explore hands-on mathematics activities, visual SVG setup
                  diagrams, models, puzzles, and low-cost experiments across
                  Grades 1–12.
                </p>
              </div>
              <Link to="/math-lab-generator" className="se-portal-cta blue">
                Open Math Lab Activities →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">100% Free · Ages 4–15 · Voices &amp; Art</span>
                <h3>English Story &amp; Speaking Studio</h3>
                <p>
                  Read illustrated stories (Panchatantra, Science, and{" "}
                  <strong>Indian History</strong>), listen in Indian/British/American
                  English, and practise pronunciation sentence by sentence.
                </p>
              </div>
              <Link to="/student/english-story-studio" className="se-portal-cta emerald">
                Open Story &amp; Speaking Studio →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free OMR · Grades 3–12</span>
                <h3>English OMR Competition Master</h3>
                <p>
                  Practise Grammar, Vocabulary, Comprehension, and Verbal
                  Ability in timed OMR mode (Olympiad, Sainik, Navodaya &amp;
                  Scholarship styles) or print Paper + OMR + Key.
                </p>
              </div>
              <Link
                to="/english-omr-master"
                className="se-portal-cta"
                style={{ background: "#b4235a" }}
              >
                Open English OMR Master →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free OMR · Classes 3–9</span>
                <h3>Indian G.K – OMR Practice</h3>
                <p>
                  Interactive Indian General Knowledge OMR practice across
                  History, Geography, Polity, Economy, Science, Culture, Sports
                  &amp; Defence with Instant Learning and Exam Simulation modes.
                </p>
              </div>
              <Link
                to="/indian-gk"
                className="se-portal-cta"
                style={{ background: "#145374" }}
              >
                Start Indian G.K OMR Practice →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free 3-Hr CBT · All 54 JEE 2027 Units</span>
                <h3>JEE (Main) 2027 Mastery &amp; 3-Hour Free CBT</h3>
                <p>
                  Authentic 75-question (300 marks, 180 min) JEE Main Paper 1 CBT
                  simulation + unit-wise practice across Mathematics (14), Physics (20)
                  &amp; Chemistry (20) with full post-CBT feedback and answer keys.
                </p>
              </div>
              <Link
                to="/jee-mains-practice"
                className="se-portal-cta"
                style={{ background: "#2557d6" }}
              >
                Open JEE Main 3-Hr CBT &amp; Mastery →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free Practice · 50 Daily Tests · All 50 NMC Units</span>
                <h3>NEET (UG) Practice Generator (Physics, Chemistry &amp; Biology)</h3>
                <p>
                  Take 50 distinct daily tests or build custom topic-wise and mixed
                  practice tests across Botany, Zoology, Physics &amp; Chemistry with
                  deep NCERT explanations (for self-study &amp; practice only).
                </p>
              </div>
              <Link
                to="/neet-practice"
                className="se-portal-cta"
                style={{ background: "#0f766e" }}
              >
                Open NEET Practice Generator →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Free Psychometric Test · Classes 8–12</span>
                <h3>Scaffolders Career Compass</h3>
                <p>
                  Free psychometric test &amp; career discovery across 8
                  clusters with reasoning and work-style analysis, Class 10/12
                  stream &amp; entrance roadmaps, and printable PDF reports.
                </p>
              </div>
              <Link
                to="/career-compass"
                className="se-portal-cta"
                style={{ background: "#0f6e6a" }}
              >
                Open Career Compass →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-soon">Upcoming Cohort</span>
                <h3>Quantitative Aptitude Mastery</h3>
                <p>
                  Build speed calculation techniques, arithmetic, algebra, and
                  data interpretation skills for Bank PO, SSC, CAT, and campus
                  drives.
                </p>
              </div>
              <Link to="/courses/aptitude" className="se-portal-cta blue">
                View Aptitude Programme →
              </Link>
            </div>
          </div>
        </section>

        <div className="se-portal-notice">
          <h3 style={{ margin: "0 0 8px", color: "#14254a" }}>
            Open Exploration &amp; Minor Privacy Safeguards
          </h3>
          <p style={{ margin: "0 0 12px", color: "#3d4b66", lineHeight: "1.6" }}>
            Students can explore free practice hubs and concept pages without
            creating an account. To save progress, practice history, and course
            enrolments,{" "}
            <Link to="/signup" style={{ color: "#2d4fd6", fontWeight: 700 }}>
              create an account
            </Link>{" "}
            or{" "}
            <Link to="/login" style={{ color: "#2d4fd6", fontWeight: 700 }}>
              log in
            </Link>
            . For learners under 18 (such as Class 5–9 AISSEE aspirants), a
            parent or guardian should supervise registration and communication
            preferences; student email addresses are never automatically added
            to marketing lists.
          </p>
        </div>

        <section className="se-portal-sec">
          <h2>Study Guides &amp; Exam Preparation Articles</h2>
          <p className="se-portal-sub">
            Practical preparation strategies and study advice from Scaffolders
            Education.
          </p>
          <div className="se-portal-grid">
            {studentBlogs.map((blog) => (
              <div key={blog.id} className="se-portal-card">
                <div>
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="se-portal-blog-img"
                  />
                  <span className="se-tag-live">{blog.category}</span>
                  <h3>{blog.title}</h3>
                  <p>{blog.excerpt}</p>
                </div>
                <Link to={`/blog/${blog.slug}`} className="se-portal-cta blue">
                  Read Full Article →
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default StudentPortal;
