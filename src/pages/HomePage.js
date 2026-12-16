import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import blogData from "../blogs/blogData";

const SEARCHABLE_PROGRAMS = [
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
    badge: "Live & Enrolling",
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
    badge: "Free Tool · Grades 3–12",
    title: "Mathematics Worksheet Generator",
    description:
      "Generate printable Student Worksheets and verified Teacher Answer Keys for CBSE, ICSE, IB, and State Boards with step-by-step solutions.",
    keywords:
      "math mathematics worksheet generator grades 3 4 5 6 7 8 9 10 11 12 cbse icse ib mcq word problem fractions quadratic trigonometry calculus answer key free",
    to: "/math-worksheet-generator",
    cta: "Open Math Worksheet Generator →",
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

  const filteredBlogs = blogData.filter(
    (blog) =>
      blog.title.toLowerCase().includes(query) ||
      blog.category.toLowerCase().includes(query) ||
      blog.excerpt.toLowerCase().includes(query)
  );

  return (
    <div style={styles.container}>
      <div style={{ textAlign: "center", marginBottom: "40px", display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
        <Link to="/courses" style={styles.startLearningBtn}>Start Learning</Link>
        <Link to="/ctet-mastery" style={styles.ctetMasteryBtn}>Free CTET Mastery Hub</Link>
        <Link to="/math-worksheet-generator" style={styles.toolBtn}>Math Worksheet Generator</Link>
        <Link to="/lesson-plan-generator" style={styles.toolBtn}>Lesson Plan Generator</Link>
        <Link to="/sainik-school-mastery" style={styles.sainikBtn}>Sainik School Mastery</Link>
      </div>
      <div style={styles.heroSection}>
        <h1 style={styles.heading}>Scaffolders Education</h1>
        <p style={styles.subheading}>
          AI | Teacher Development | CTET | Future Education | EdTech
        </p>
        <div style={styles.searchWrapper}>
          <input
            type="text"
            placeholder="Search courses, CTET topics (Piaget, ZPD, NEP), or articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>
      {filteredPrograms.length > 0 && (
        <div style={{ maxWidth: "1500px", margin: "0 auto 36px" }}>
          <h2 style={{ color: "#1f6b3a", marginBottom: "16px", fontSize: "24px" }}>
            Matching Courses & Free Practice Hubs
          </h2>
          <div style={styles.grid}>
            {filteredPrograms.map((prog) => (
              <div key={prog.id} style={{ ...styles.card, border: "2px solid #1f6b3a" }}>
                <div style={styles.cardContent}>
                  <span style={styles.category}>{prog.badge}</span>
                  <h2 style={styles.title}>{prog.title}</h2>
                  <p style={styles.excerpt}>{prog.description}</p>
                  <Link to={prog.to} style={{ ...styles.button, background: "#1f6b3a" }}>
                    {prog.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={styles.grid}>
        {filteredBlogs.map((blog) => (
          <div key={blog.id} style={styles.card}>
            <img src={blog.image} alt={blog.title} style={styles.image} />
            <div style={styles.cardContent}>
              <span style={styles.category}>{blog.category}</span>
              <h2 style={styles.title}>{blog.title}</h2>
              <p style={styles.excerpt}>{blog.excerpt}</p>
              <Link to={`/blog/${blog.slug}`} style={styles.button}>
                Read Full Article
              </Link>
            </div>
          </div>
        ))}
      </div>
      {filteredBlogs.length === 0 && filteredPrograms.length === 0 && (
        <div style={styles.noResult}>No matching courses or articles found.</div>
      )}
      <div style={{ textAlign: "center", marginTop: "60px" }}>
        <Link to="/courses" style={styles.startLearningBtn}>
          Start Learning
        </Link>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: "50px 20px", background: "#f4f8fb", minHeight: "100vh", fontFamily: "'Source Serif Pro', serif" },
  startLearningBtn: { display: "inline-block", background: "#00bfa6", color: "#fff", padding: "16px 36px", borderRadius: "30px", fontSize: "20px", fontWeight: "bold", textDecoration: "none", boxShadow: "0 4px 15px rgba(0, 191, 166, 0.3)", transition: "transform 0.2s ease" },
  ctetMasteryBtn: { display: "inline-block", background: "#1f6b3a", color: "#fff", padding: "16px 32px", borderRadius: "30px", fontSize: "20px", fontWeight: "bold", textDecoration: "none", boxShadow: "0 4px 15px rgba(31, 107, 58, 0.28)", transition: "transform 0.2s ease" },
  toolBtn: { display: "inline-block", background: "#2d4fd6", color: "#fff", padding: "16px 26px", borderRadius: "30px", fontSize: "18px", fontWeight: "bold", textDecoration: "none", boxShadow: "0 4px 15px rgba(45, 79, 214, 0.24)", transition: "transform 0.2s ease" },
  sainikBtn: { display: "inline-block", background: "#14254a", color: "#fff", padding: "16px 26px", borderRadius: "30px", fontSize: "18px", fontWeight: "bold", textDecoration: "none", boxShadow: "0 4px 15px rgba(20, 37, 74, 0.24)", transition: "transform 0.2s ease" },
  heroSection: { textAlign: "center", marginBottom: "50px" },
  heading: { fontSize: "52px", color: "#1b5e20", marginBottom: "12px", fontWeight: "700" },
  subheading: { fontSize: "19px", color: "#555", marginBottom: "35px", lineHeight: "1.7" },
  searchWrapper: { textAlign: "center", marginBottom: "20px" },
  searchInput: { width: "90%", maxWidth: "550px", padding: "15px 22px", borderRadius: "14px", border: "1px solid #d0d7de", fontSize: "16px", outline: "none", background: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.05)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "28px", maxWidth: "1500px", margin: "0 auto" },
  card: { background: "#fff", borderRadius: "20px", overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.10)", display: "flex", flexDirection: "column" },
  image: { width: "100%", height: "220px", objectFit: "cover" },
  cardContent: { padding: "24px", display: "flex", flexDirection: "column", flexGrow: 1 },
  category: { background: "#e8f5e9", color: "#1b5e20", padding: "6px 14px", borderRadius: "30px", fontSize: "13px", fontWeight: "bold", alignSelf: "flex-start" },
  title: { marginTop: "18px", fontSize: "24px", color: "#1b5e20", lineHeight: "1.4" },
  excerpt: { marginTop: "12px", color: "#555", lineHeight: "1.8", fontSize: "16px", flexGrow: 1 },
  button: { display: "inline-block", marginTop: "24px", background: "#1b5e20", color: "#fff", padding: "12px 22px", borderRadius: "10px", textDecoration: "none", fontWeight: "bold", fontSize: "15px", textAlign: "center" },
  noResult: { textAlign: "center", marginTop: "50px", fontSize: "22px", color: "#777" }
};

export default HomePage;