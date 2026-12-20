import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import blogData from "../blogs/blogData";
import "./HomePage.css";

const SEARCHABLE_PROGRAMS = [
  {
    id: "teacher-portal",
    badge: "Teacher Entrance",
    title: "Teacher Portal – AI Lesson Plans, Worksheets & Classroom Tools",
    description:
      "Save preparation time with Lesson Plan Generator, Grades 1–12 Worksheet Generator, and upcoming AI teaching suites.",
    keywords:
      "teacher portal teachers lesson plan worksheet differentiated rubric report card remedial competency classroom activity",
    to: "/teachers",
    cta: "Open Teacher Portal →",
  },
  {
    id: "student-portal",
    badge: "Student & Parent Entrance",
    title: "Student & Parent Portal – Practice, Quizzes & Exam Preparation",
    description:
      "Understand concepts, practise Mathematics Grades 3–12, CTET Mastery, and Sainik School AISSEE OMR worksheets.",
    keywords:
      "student parent portal students practice mock tests revision mathematics ctet sainik school",
    to: "/students",
    cta: "Open Student & Parent Portal →",
  },
  {
    id: "ctet-mastery",
    badge: "Free Practice Hub",
    title: "CTET Mastery – Learn. Practise. Assess. Master.",
    description:
      "Search CTET Paper I & II topics (Piaget, Vygotsky, ZPD, Kohlberg, NEP 2020, NCF), read Simple/Exam concept modes, and take Daily 5 quizzes with option-by-option explanations.",
    keywords:
      "ctet mastery paper 1 paper 2 piaget vygotsky zpd kohlberg erikson nep 2020 ncf fln child development pedagogy evs mathematics science social science error analysis free quiz practice",
    to: "/ctet-mastery",
    cta: "Open Free CTET Mastery Hub →",
  },
  {
    id: "ctet-course",
    badge: "Upcoming Cohort",
    title: "CTET Preparation Program",
    description:
      "Structured Paper I & II coaching with CDP, Mathematics, EVS, Science, Social Science, solved papers, and pre-registration.",
    keywords: "ctet preparation program paper 1 paper 2 cdp coaching course",
    to: "/courses/ctet",
    cta: "View CTET Course →",
  },
  {
    id: "ai-educators",
    badge: "Live & Enrolling · Free",
    title: "AI for Educators – Professional Certification Program",
    description:
      "Self-paced AI LMS certification for teachers covering prompt engineering, automated lesson planning, assessments, and classroom projects.",
    keywords: "ai for educators certification lms workshop teachers chatgpt",
    to: "/courses",
    cta: "Explore Course →",
  },
  {
    id: "aptitude",
    badge: "Upcoming Cohort",
    title: "Quantitative Aptitude Mastery",
    description:
      "Speed maths, arithmetic, algebra, data interpretation, and logical reasoning for Bank PO, SSC, CAT, and campus placements.",
    keywords: "quantitative aptitude mastery speed maths vedic arithmetic reasoning ssc bank cat",
    to: "/courses/aptitude",
    cta: "View Aptitude Course →",
  },
  {
    id: "math-worksheet-generator",
    badge: "Free Student OMR · Grades 1–12",
    title: "Mathematics OMR Practice Generator",
    description:
      "Interactive OMR bubble maths practice for children (Grades 1–12) with immediate right/wrong answers, worked solutions, and live results.",
    keywords:
      "math mathematics omr worksheet practice children student immediate answers results grades 1 12 cbse icse mcq fractions quadratic trigonometry free",
    to: "/math-worksheet-generator",
    cta: "Open Math Worksheet Generator →",
  },
  {
    id: "math-mastery",
    badge: "Free Student Self-Test & OMR · Classes 1–12",
    title: "Mathematics Mastery (State, Class, Topic & Self-Test Creator)",
    description:
      "State-board & CBSE Maths OMR mastery by branch, class (1–12), chapter & chosen topics with Instant Learning step-by-step solutions, timed Self-Test Creator, and weak-area tracking.",
    keywords:
      "math mathematics mastery state board cbse icse telangana ap maharashtra self test creator timer topic wise algebra geometry trigonometry calculus probability free",
    to: "/math-mastery",
    cta: "Open Mathematics Mastery →",
  },
  {
    id: "science-mastery",
    badge: "Free Student OMR · Classes 3–12",
    title: "Science Mastery (Physics, Chemistry & Biology)",
    description:
      "Class & board-aligned Science OMR practice for Physics, Chemistry & Biology with chapter/topic filters, Instant Learning, Exam Simulation, and weak-area revision.",
    keywords:
      "science mastery physics chemistry biology pcb omr mcq practice class 6 7 8 9 10 11 12 cbse icse telangana andhra pradesh board electricity light acids life processes free",
    to: "/science-mastery",
    cta: "Open Science Mastery →",
  },
  {
    id: "teacher-math-worksheet-generator",
    badge: "Free Teacher Tool · QP Placeholders",
    title: "Teacher Mathematics Worksheet Generator",
    description:
      "Generate printable & editable Word Maths worksheets with School Logo, School Name, Exam Name & Topic placeholders plus Teacher Answer Key.",
    keywords:
      "teacher mathematics worksheet generator school logo school name exam name topics placeholders qp word doc answer key free",
    to: "/teachers/worksheet-generator",
    cta: "Open Teacher Worksheet Generator →",
  },
  {
    id: "lesson-plan-generator",
    badge: "Free Tool · Educators",
    title: "Lesson Plan Generator",
    description:
      "Create classroom-ready lesson plans with exact-minute timelines, teaching notes, engagement activities, assessments, and PDF/Word downloads.",
    keywords:
      "lesson plan generator teacher timeline objectives assessment homework differentiation pdf word cbse icse free",
    to: "/lesson-plan-generator",
    cta: "Open Lesson Plan Generator →",
  },
  {
    id: "math-blueprint-generator",
    badge: "Free Teacher Exam Tool · Classes 1–12",
    title: "Mathematics Blueprint & Question Paper Generator",
    description:
      "Create weightage-balanced exam blueprints, approve section-wise difficulty mixes with internal OR choices, and export Word Question Papers, Answer Keys & Marking Schemes.",
    keywords:
      "mathematics blueprint question paper generator marking scheme answer key cbse icse state board sections internal choice word doc exam paper teacher free",
    to: "/math-blueprint-generator",
    cta: "Open Blueprint & Paper Generator →",
  },
  {
    id: "english-omr-master",
    badge: "Free OMR · Grades 3–12",
    title: "English OMR Competition Master",
    description:
      "Timed English OMR practice & printable test sheets for Grammar, Vocabulary, Comprehension, Olympiad, Sainik School & Navodaya prep.",
    keywords:
      "english omr competition master grammar vocabulary comprehension verbal ability tenses voice speech prepositions idioms synonyms antonyms olympiad navodaya sainik school free",
    to: "/english-omr-master",
    cta: "Open English OMR Master →",
  },
  {
    id: "math-lab-generator",
    badge: "Free Tool · Grades 1–12",
    title: "Math Lab Activity Generator",
    description:
      "Generate hands-on mathematics lab activities for Grades 1–12 with SVG setup diagrams, low-cost materials, procedures, and assessments.",
    keywords:
      "math lab activity generator hands on mathematics model puzzle experiment grades 1 12 cbse icse low cost materials svg diagram free",
    to: "/math-lab-generator",
    cta: "Open Math Lab Generator →",
  },
  {
    id: "indian-gk",
    badge: "Free OMR · Classes 3–9",
    title: "Indian G.K – OMR Practice",
    description:
      "Practise 40 Indian General Knowledge MCQs across History, Geography, Polity, Economy, Science, Culture, Sports & Defence with Instant Learning and Exam Simulation modes.",
    keywords:
      "indian gk general knowledge omr practice history geography polity constitution economy science culture sports defence sainik school navodaya olympiad free",
    to: "/indian-gk",
    cta: "Start Indian G.K OMR Practice →",
  },
  {
    id: "jee-mains-practice",
    badge: "Free Paper 1 Practice · +4/−1",
    title: "JEE Mains Practice (Mathematics, Physics & Chemistry)",
    description:
      "Practise JEE Main Paper 1 MCQs and numerical-value problems by subject & chapter with Learning Mode instant solutions and Timed Tests (+4/−1 marking & question palette).",
    keywords:
      "jee mains practice paper 1 nta btech mathematics physics chemistry mcq numerical value +4 -1 timed test instant solution complex numbers kinematics equilibrium free",
    to: "/jee-mains-practice",
    cta: "Open JEE Mains Practice →",
  },
  {
    id: "career-compass",
    badge: "Free Guidance · Classes 8–12",
    title: "Scaffolders Career Compass (Stream & Career Discovery)",
    description:
      "Elaborative career discovery compass for Classes 8–12 covering 8 career clusters, Class 10/12 stream & Indian entrance exam roadmaps, Data & AI explorer, and printable reports.",
    keywords:
      "career compass career guidance stream selection class 10 class 12 pcm pcb commerce humanities jee neet clat nda ca data analyst ai engineering free",
    to: "/career-compass",
    cta: "Open Career Compass →",
  },
  {
    id: "sainik-school-mastery",
    badge: "Free OMR Practice · Class VI & IX",
    title: "Sainik School Entrance Mastery: Worksheet Generator",
    description:
      "Interactive Class VI & Class IX Mathematics and Intelligence OMR practice worksheets with countdown timer, instant scoring, and worked solutions.",
    keywords:
      "sainik school entrance mastery aissee class 6 class 9 class vi class ix omr mathematics intelligence lcm hcf pythagoras number series coding decoding direction worksheet free",
    to: "/sainik-school-mastery",
    cta: "Open Sainik School Mastery →",
  },
  {
    id: "sainik",
    badge: "Upcoming Cohort",
    title: "Sainik School Entrance Coaching (AISSEE)",
    description:
      "Class 5 & 9 AISSEE preparation covering Mathematics, Intelligence, GK, and OMR mock test practice.",
    keywords: "sainik school entrance aissee class 5 class 9 coaching",
    to: "/courses/sainik-school",
    cta: "View Sainik School Course →",
  },
  {
    id: "neet-practice",
    badge: "Free · 50 Daily Tests · All 50 NMC Units",
    title: "NEET (UG) 50-Test Daily & Topic Practice Generator",
    description:
      "50 daily NEET UG practice sets + custom topic-wise or mixed tests across Physics (20), Chemistry (20) & Biology (10) NMC units with deep NCERT explanations.",
    keywords:
      "neet ug practice test generator 50 daily tests physics chemistry biology botany zoology nmc syllabus ncert mcq assertion reason free",
    to: "/neet-practice",
    cta: "Open NEET Practice Generator →",
  },
  {
    id: "ncert-math-games",
    badge: "Free · 16 Topics × 5 Games · Multi-Device",
    title: "NCERT Math Games & Multi-Device Discovery Lab",
    description:
      "80 interactive mathematics games across 16 NCERT Class 1–8 topics (Joyful Mathematics, Maths Mela & Ganita Prakash) with live multi-device healthy challenge rooms.",
    keywords:
      "ncert math games joyful mathematics ganita prakash maths mela class 1 to 8 fraction pizza multiplication equation balance probability dice multi device challenge",
    to: "/math-games",
    cta: "Play NCERT Math Games →",
  },
  {
    id: "english-story-studio",
    badge: "100% Free · Ages 4–15",
    title: "English Story & Speaking Studio (With Indian History)",
    description:
      "Read illustrated Panchatantra, Culture, Science & Indian History stories with voice pronunciation practice, syllable coaching, comprehension quizzes, and child-safe My Story Corner.",
    keywords:
      "english story speaking studio pronunciation reading aloud kids indian history panchatantra rudrama devi ashoka free",
    to: "/student/english-story-studio",
    cta: "Open Story & Speaking Studio →",
  },
  {
    id: "school-leadership",
    badge: "School Solutions",
    title: "School Leadership & Academic Excellence",
    description:
      "Institutional consulting and teacher leadership programmes: Academic Coordinator Training, Assessment Management, Mentoring, Data Analysis, AI Adoption & Digital Transformation.",
    keywords:
      "school leadership academic coordinator assessment teacher mentoring school data analysis ai adoption digital transformation administrators consulting",
    to: "/school-leadership",
    cta: "Explore School Solutions →",
  },
];

function HomePage() {
  const location = useLocation();
  const [search, setSearch] = useState(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    return q || "";
  });

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q");
    if (q !== null) {
      setSearch(q);
    }
  }, [location.search]);

  const query = search.toLowerCase().trim();

  const filteredPrograms = query
    ? SEARCHABLE_PROGRAMS.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.keywords.includes(query)
      )
    : [];

  const filteredBlogs = query
    ? blogData.filter(
        (blog) =>
          blog.title.toLowerCase().includes(query) ||
          blog.category.toLowerCase().includes(query) ||
          blog.excerpt.toLowerCase().includes(query)
      )
    : [];

  const latestBlogs = blogData.slice(-4).reverse();

  return (
    <div className="se-home">
      {/* 1. HERO WITH TWO CLEAR ENTRANCES */}
      <section className="se-home-hero">
        <div className="se-home-inner">
          <div className="se-home-hero-head">
            <span className="se-home-brand-pill">SCAFFOLDERS EDUCATION</span>
            <h1>Learn Better. Teach Smarter. Achieve More.</h1>
            <p>
              Practical AI-powered tools, learning resources and professional
              development for teachers, students and schools.
            </p>
          </div>

          <div className="se-entrances">
            {/* ENTRANCE A: TEACHER */}
            <div className="se-entrance-card teacher">
              <div>
                <div className="se-entrance-top">
                  <div>
                    <span className="se-entrance-kicker">I'm a Teacher</span>
                    <h2>Teacher Portal</h2>
                    <p className="se-entrance-lead">
                      Save preparation time. Create better learning experiences.
                    </p>
                  </div>
                  <div className="se-entrance-illus" aria-hidden="true">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 3h20v12H2z" />
                      <path d="M12 15v6" />
                      <path d="M8 21h8" />
                      <path d="M7 8h6" />
                      <path d="M7 11h10" />
                    </svg>
                  </div>
                </div>

                <ul className="se-entrance-bullets">
                  <li>✓ AI Lesson Plan &amp; Worksheets</li>
                  <li>✓ Math Lab Activity Generator</li>
                  <li>✓ Exam Blueprints &amp; Rubrics</li>
                  <li>✓ CTET Mastery &amp; Prep (Teachers)</li>
                </ul>
              </div>

              <div className="se-entrance-actions">
                <Link to="/teachers" className="se-cta-primary">
                  Enter Teacher Portal →
                </Link>
                <Link to="/lesson-plan-generator" className="se-cta-secondary">
                  Lesson Plan Tool
                </Link>
                <Link to="/teachers/worksheet-generator" className="se-cta-secondary">
                  Worksheet Tool
                </Link>
                <Link to="/teachers/math-lab-generator" className="se-cta-secondary">
                  Math Lab Activity
                </Link>
                <Link to="/math-blueprint-generator" className="se-cta-secondary">
                  Blueprint &amp; Paper
                </Link>
                <Link to="/ctet-mastery" className="se-cta-secondary">
                  CTET Mastery (Teachers)
                </Link>
              </div>
            </div>

            {/* ENTRANCE B: STUDENT / PARENT */}
            <div className="se-entrance-card student">
              <div>
                <div className="se-entrance-top">
                  <div>
                    <span className="se-entrance-kicker">
                      I'm a Student / Parent
                    </span>
                    <h2>Student &amp; Parent Portal</h2>
                    <p className="se-entrance-lead">
                      Understand concepts. Practise confidently. Prepare for
                      success.
                    </p>
                  </div>
                  <div className="se-entrance-illus" aria-hidden="true">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 10L12 5 2 10l10 5 10-5z" />
                      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
                    </svg>
                  </div>
                </div>

                <ul className="se-entrance-bullets">
                  <li>✓ Maths &amp; Science Mastery (1–12)</li>
                  <li>✓ JEE Mains &amp; Sainik OMR Prep</li>
                  <li>✓ Free Psychometric Career Compass</li>
                  <li>✓ English Story &amp; Speaking Studio (4–15)</li>
                  <li>✓ Instant Solutions &amp; Quizzes</li>
                </ul>
              </div>

              <div className="se-entrance-actions">
                <Link to="/students" className="se-cta-primary">
                  Enter Student Portal →
                </Link>
                <Link to="/math-mastery" className="se-cta-secondary">
                  Math Mastery
                </Link>
                <Link to="/science-mastery" className="se-cta-secondary">
                  Science Mastery
                </Link>
                <Link to="/sainik-school-mastery" className="se-cta-secondary">
                  Sainik Mastery
                </Link>
                <Link to="/english-omr-master" className="se-cta-secondary">
                  English OMR
                </Link>
                <Link to="/indian-gk" className="se-cta-secondary">
                  Indian G.K
                </Link>
                <Link to="/jee-mains-practice" className="se-cta-secondary">
                  JEE Mains
                </Link>
                <Link to="/career-compass" className="se-cta-secondary">
                  Career Compass (Free Psychometric Test)
                </Link>
                <Link to="/student/english-story-studio" className="se-cta-secondary">
                  Story &amp; Speaking Studio
                </Link>
                <Link to="/math-games" className="se-cta-secondary">
                  NCERT Math Games (1–8)
                </Link>
                <Link to="/neet-practice" className="se-cta-secondary">
                  NEET Practice (50 Tests)
                </Link>
              </div>
            </div>
          </div>

          {/* SITE-WIDE SEARCH */}
          <div className="se-home-search-box">
            <input
              type="text"
              className="se-home-search-input"
              placeholder="Search courses, CTET topics (Piaget, ZPD, NEP), generators, or articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* LIVE SEARCH RESULTS */}
      {query && (
        <section className="se-section alt">
          <div className="se-home-inner">
            <div className="se-sec-head">
              <div>
                <h2>Search Results for &ldquo;{search}&rdquo;</h2>
                <p>
                  {filteredPrograms.length} matching tools/programmes &bull;{" "}
                  {filteredBlogs.length} matching articles
                </p>
              </div>
            </div>

            {filteredPrograms.length > 0 && (
              <div style={{ marginBottom: "28px" }}>
                <h3 style={{ margin: "0 0 14px", color: "#1f6b3a" }}>
                  Matching Courses &amp; Free Practice Hubs
                </h3>
                <div className="se-grid-3">
                  {filteredPrograms.map((prog) => (
                    <div
                      key={prog.id}
                      className="se-card"
                      style={{ border: "2px solid #1f6b3a" }}
                    >
                      <div>
                        <span className="se-badge">{prog.badge}</span>
                        <h3>{prog.title}</h3>
                        <p>{prog.description}</p>
                      </div>
                      <Link to={prog.to} className="se-card-btn">
                        {prog.cta}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredBlogs.length > 0 && (
              <div className="se-grid-3">
                {filteredBlogs.map((blog) => (
                  <div key={blog.id} className="se-card">
                    <div>
                      <img
                        src={blog.image}
                        alt={blog.title}
                        className="se-blog-img"
                      />
                      <span className="se-badge">{blog.category}</span>
                      <h3>{blog.title}</h3>
                      <p>{blog.excerpt}</p>
                    </div>
                    <Link to={`/blog/${blog.slug}`} className="se-card-btn">
                      Read Full Article →
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {filteredPrograms.length === 0 && filteredBlogs.length === 0 && (
              <p style={{ textAlign: "center", color: "#55627a", fontSize: "18px" }}>
                No matching courses, tools, or articles found.
              </p>
            )}
          </div>
        </section>
      )}

      {/* 2. POPULAR FREE TOOLS */}
      <section className="se-section">
        <div className="se-home-inner">
          <div className="se-sec-head">
            <div>
              <h2>Popular Free Tools</h2>
              <p>
                Open-access practice hubs and teacher productivity generators —
                start using them right away.
              </p>
            </div>
            <Link to="/courses" className="se-sec-link">
              View All Courses &amp; Tools →
            </Link>
          </div>

          <div className="se-grid-4">
            <div className="se-card">
              <div>
                <span className="se-badge">Free Tool · Educators</span>
                <h3>Lesson Plan Generator</h3>
                <p>
                  Build structured classroom lesson plans with exact-minute
                  timelines, activities, assessments, and PDF/Word export.
                </p>
              </div>
              <Link to="/lesson-plan-generator" className="se-card-btn blue">
                Open Lesson Plan Generator →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge blue">Free OMR · Grades 1–12</span>
                <h3>Math OMR Practice (Students)</h3>
                <p>
                  Interactive OMR bubble maths worksheets for children with
                  immediate answers, step-by-step solutions &amp; live score.
                </p>
              </div>
              <Link
                to="/math-worksheet-generator"
                className="se-card-btn blue"
              >
                Open Math OMR Practice →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge blue">Free Self-Test &amp; OMR · Classes 1–12</span>
                <h3>Mathematics Mastery (Students)</h3>
                <p>
                  State-wise &amp; branch-wise Maths practice with custom
                  Self-Test Creator (chosen topics &amp; duration timer) and
                  step-by-step solutions.
                </p>
              </div>
              <Link
                to="/math-mastery"
                className="se-card-btn blue"
              >
                Open Mathematics Mastery →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#ece8fc", color: "#5b3fd6" }}>
                  Free OMR · Physics, Chemistry &amp; Biology
                </span>
                <h3>Science Mastery (Students)</h3>
                <p>
                  Practise Physics, Chemistry &amp; Biology by class, board,
                  chapter &amp; topic with Instant Learning, Exam Simulation, and
                  mastery tracking.
                </p>
              </div>
              <Link
                to="/science-mastery"
                className="se-card-btn"
                style={{ background: "#5b3fd6" }}
              >
                Open Science Mastery →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#e4f1f1", color: "#0f6b6b" }}>
                  Free QP Tool · Teachers
                </span>
                <h3>Teacher Math Worksheet Generator</h3>
                <p>
                  Includes School Logo, School Name, Exam Name &amp; Topics
                  placeholders + Word &amp; PDF exports with Answer Key.
                </p>
              </div>
              <Link
                to="/teachers/worksheet-generator"
                className="se-card-btn"
                style={{ background: "#0f6b6b" }}
              >
                Open Teacher Worksheet →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge">Free Hub · CTET</span>
                <h3>CTET Mastery Hub</h3>
                <p>
                  Search CDP, NEP 2020 &amp; pedagogy topics, toggle Simple/Exam
                  modes, and practise Daily 5 quizzes with explanations.
                </p>
              </div>
              <Link to="/ctet-mastery" className="se-card-btn">
                Open CTET Mastery →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge blue">Free Lab · Grades 1–12</span>
                <h3>Math Lab Activity Generator</h3>
                <p>
                  Create hands-on math lab activities, models &amp; puzzles with
                  setup diagrams and low-cost materials for Grades 1–12.
                </p>
              </div>
              <Link to="/math-lab-generator" className="se-card-btn blue">
                Open Math Lab Generator →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge navy">Free OMR · AISSEE</span>
                <h3>Sainik School Mastery</h3>
                <p>
                  Class VI &amp; Class IX Mathematics and Intelligence OMR
                  worksheets with countdown timer and worked solutions.
                </p>
              </div>
              <Link to="/sainik-school-mastery" className="se-card-btn navy">
                Open Sainik Mastery →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#fce7ef", color: "#b4235a" }}>
                  Free OMR · Grades 3–12
                </span>
                <h3>English OMR Competition Master</h3>
                <p>
                  Timed OMR English tests &amp; printable Paper + OMR + Key for
                  Grammar, Vocabulary, Comprehension &amp; Olympiad prep.
                </p>
              </div>
              <Link
                to="/english-omr-master"
                className="se-card-btn"
                style={{ background: "#b4235a" }}
              >
                Open English OMR Master →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#e3efef", color: "#0f6b6b" }}>
                  Free Exam Tool · Classes 1–12
                </span>
                <h3>Math Blueprint &amp; Paper Generator</h3>
                <p>
                  Build weightage blueprints, approve OR-choice sections, and
                  download editable Question Papers, Keys &amp; Marking Schemes.
                </p>
              </div>
              <Link
                to="/math-blueprint-generator"
                className="se-card-btn"
                style={{ background: "#0f6b6b" }}
              >
                Open Blueprint &amp; Paper Generator →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#e1f0f7", color: "#145374" }}>
                  Free OMR · Classes 3–9
                </span>
                <h3>Indian G.K – OMR Practice</h3>
                <p>
                  40 Indian General Knowledge MCQs across History, Geography,
                  Polity, Economy, Science &amp; Defence with Instant Learning &amp;
                  Exam Simulation OMR modes.
                </p>
              </div>
              <Link
                to="/indian-gk"
                className="se-card-btn"
                style={{ background: "#145374" }}
              >
                Start Indian G.K OMR Practice →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#e6eeff", color: "#2557d6" }}>
                  Free Paper 1 · PCM
                </span>
                <h3>JEE Mains Practice</h3>
                <p>
                  Original JEE Main Paper 1 MCQs &amp; numerical problems across
                  Maths, Physics &amp; Chemistry with Learning Mode or +4/−1 Timed Tests.
                </p>
              </div>
              <Link
                to="/jee-mains-practice"
                className="se-card-btn"
                style={{ background: "#2557d6" }}
              >
                Open JEE Mains Practice →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#d7eeeb", color: "#0f6e6a" }}>
                  Free Psychometric Test · Classes 8–12
                </span>
                <h3>Scaffolders Career Compass</h3>
                <p>
                  Free psychometric career test exploring strengths, work style,
                  Class 10/12 streams, entrance exams &amp; personalised roadmaps.
                </p>
              </div>
              <Link
                to="/career-compass"
                className="se-card-btn"
                style={{ background: "#0f6e6a" }}
              >
                Open Career Compass →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
                  100% Free · Ages 4–15 · Voices &amp; History
                </span>
                <h3>English Story &amp; Speaking Studio</h3>
                <p>
                  Illustrated stories across Panchatantra, Science &amp; Indian
                  History with interactive pronunciation coaching, slow-learner audio,
                  and My Story Corner.
                </p>
              </div>
              <Link
                to="/student/english-story-studio"
                className="se-card-btn"
                style={{ background: "#1d4ed8" }}
              >
                Open Story &amp; Speaking Studio →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#e0e7ff", color: "#4338ca" }}>
                  Free · 80 Games · Multi-Device Sync
                </span>
                <h3>NCERT Math Games &amp; Discovery Lab</h3>
                <p>
                  16 NCERT Class 1–8 Maths topics × 5 unique games each (Visual Builders,
                  Error Detectives &amp; Stories) with live multi-device challenge rooms.
                </p>
              </div>
              <Link
                to="/math-games"
                className="se-card-btn"
                style={{ background: "#4f46e5" }}
              >
                Play NCERT Math Games →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge" style={{ background: "#ccfbf1", color: "#0f766e" }}>
                  Free Practice · 50 Daily Tests · PCB
                </span>
                <h3>NEET (UG) Practice Generator</h3>
                <p>
                  50 distinct daily tests &amp; custom topic-wise/mixed drills across
                  all 50 NMC Physics, Chemistry &amp; Biology units with NCERT solutions.
                </p>
              </div>
              <Link
                to="/neet-practice"
                className="se-card-btn"
                style={{ background: "#0f766e" }}
              >
                Open NEET Practice →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RECENTLY ADDED RESOURCES & EXAMINATION PREP */}
      <section className="se-section alt">
        <div className="se-home-inner">
          <div className="se-sec-head">
            <div>
              <h2>Examination Preparation Programmes</h2>
              <p>
                Structured cohorts led by experienced faculty, paired with free
                interactive practice tools.
              </p>
            </div>
            <Link to="/students" className="se-sec-link">
              Explore Student &amp; Parent Portal →
            </Link>
          </div>

          <div className="se-grid-3">
            <div className="se-card">
              <div>
                <span className="se-badge amber">Upcoming Cohort · Paper I &amp; II</span>
                <h3>CTET Preparation Program</h3>
                <p>
                  Designed by a 4-time CTET qualified educator covering CDP,
                  Mathematics, EVS, Science, Languages &amp; solved papers.
                </p>
              </div>
              <Link to="/courses/ctet" className="se-card-btn">
                Explore CTET Programme →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge blue">Upcoming Cohort · Competitive</span>
                <h3>Quantitative Aptitude Mastery</h3>
                <p>
                  Vedic speed maths, arithmetic, algebra, and data
                  interpretation for Bank PO, SSC CGL, CAT &amp; campus drives.
                </p>
              </div>
              <Link to="/courses/aptitude" className="se-card-btn blue">
                Explore Aptitude Programme →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge navy">Upcoming Cohort · Class 5 &amp; 9</span>
                <h3>Sainik School Entrance Coaching</h3>
                <p>
                  Complete AISSEE preparation covering Mathematics,
                  Intelligence, GK, OMR practice &amp; confidence building.
                </p>
              </div>
              <Link to="/courses/sainik-school" className="se-card-btn navy">
                Explore Sainik School Coaching →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TEACHER DEVELOPMENT & FEATURED COURSES + RECENT RESOURCES */}
      <section className="se-section">
        <div className="se-home-inner">
          <div className="se-sec-head">
            <div>
              <h2>Teacher Development &amp; Featured Courses</h2>
              <p>
                Practical certifications and recently added classroom resources
                for modern educators.
              </p>
            </div>
            <Link to="/teachers" className="se-sec-link">
              Go to Teacher Portal →
            </Link>
          </div>

          <div className="se-grid-2">
            <div className="se-card" style={{ borderLeft: "5px solid #1f6b3a" }}>
              <div>
                <span className="se-badge">Featured Course · Free Access for Now</span>
                <h3>AI for Educators – Professional Certification Program</h3>
                <p>
                  Master prompt engineering, automated lesson planning,
                  personalized assessments, ethical AI use, and hands-on classroom
                  projects with lifetime LMS access and completion certificate.
                </p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <Link to="/courses" className="se-card-btn">
                  View Course Details →
                </Link>
                <Link to="/dashboard" className="se-cta-secondary">
                  Start Free Now →
                </Link>
              </div>
            </div>

            <div className="se-card" style={{ borderLeft: "5px solid #2d4fd6" }}>
              <div>
                <span className="se-badge blue">Recently Added Resources</span>
                <h3>Interactive Practice &amp; Teacher Productivity Suite</h3>
                <p>
                  Recently added: Mathematics Blueprint &amp; Question Paper
                  Generator (Classes 1–12), English OMR Competition Master, Math
                  Lab Activity Generator with SVG diagrams, and Class VI &amp; IX
                  AISSEE OMR worksheets.
                </p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <Link to="/teachers" className="se-card-btn blue">
                  Teacher Tools →
                </Link>
                <Link to="/students" className="se-cta-secondary">
                  Student Practice →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SCHOOL SOLUTIONS */}
      <section className="se-section alt">
        <div className="se-home-inner">
          <div className="se-school-banner">
            <div>
              <span className="se-home-brand-pill">School Solutions</span>
              <h2>School Leadership &amp; Academic Excellence</h2>
              <p>
                Professional development and institutional academic consulting
                for schools, principals, academic coordinators, and teaching
                teams.
              </p>
              <Link
                to="/school-leadership"
                className="se-cta-primary"
                style={{ background: "#ffd700", color: "#14254a" }}
              >
                Explore School Programmes →
              </Link>
            </div>

            <div className="se-school-pills">
              <div className="se-school-pill">Academic Coordinator Training</div>
              <div className="se-school-pill">Assessment &amp; Exam Management</div>
              <div className="se-school-pill">Teacher Mentoring</div>
              <div className="se-school-pill">School Data Analysis</div>
              <div className="se-school-pill">AI Adoption in Schools</div>
              <div className="se-school-pill">Digital Transformation</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. LATEST FROM SCAFFOLDERS (EXISTING BLOG SYSTEM) */}
      <section className="se-section">
        <div className="se-home-inner">
          <div className="se-sec-head">
            <div>
              <h2>Latest from Scaffolders</h2>
              <p>
                Research-backed guides on AI in classrooms, CTET strategies,
                and educational analytics.
              </p>
            </div>
            <Link to="/blog" className="se-sec-link">
              View All {blogData.length} Articles →
            </Link>
          </div>

          <div className="se-grid-4">
            {latestBlogs.map((blog) => (
              <div key={blog.id} className="se-card">
                <div>
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="se-blog-img"
                  />
                  <span className="se-badge">{blog.category}</span>
                  <h3>{blog.title}</h3>
                  <p>{blog.excerpt}</p>
                </div>
                <Link to={`/blog/${blog.slug}`} className="se-card-btn">
                  Read Full Article →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. ABOUT & CONTACT */}
      <section className="se-section alt">
        <div className="se-home-inner">
          <div className="se-grid-2">
            <div className="se-card">
              <div>
                <span className="se-badge">About Scaffolders Education</span>
                <h3>Led by Sarika Jain</h3>
                <p>
                  MSc (Statistics), MBA, IIM Trichy (Business Analytics), 4-time
                  CTET qualified, UGC NET &amp; APS-CSB qualified educator with
                  10+ years of teaching experience including Army Public School.
                </p>
              </div>
              <Link to="/about" className="se-card-btn">
                Read Full Profile &amp; Mission →
              </Link>
            </div>

            <div className="se-card">
              <div>
                <span className="se-badge blue">Contact &amp; Support</span>
                <h3>Get in Touch With Our Team</h3>
                <p>
                  Email: <strong>scaffolders.sj@gmail.com</strong>
                  <br />
                  Location: Hyderabad, Telangana, India
                  <br />
                  Hours: Monday – Saturday, 10:00 AM – 6:00 PM
                </p>
              </div>
              <Link to="/contact" className="se-card-btn blue">
                Contact Support →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
