import React from "react";
import { Link } from "react-router-dom";
import blogData from "../blogs/blogData";
import "./PortalPages.css";

const TEACHER_TOOLS = [
  {
    code: "A",
    title: "AI Lesson Plan Generator",
    status: "live",
    description:
      "Create classroom-ready lesson plans with exact-minute timelines, objectives, teaching notes, assessments, and PDF/Word export.",
    to: "/teachers/lesson-plan-generator",
    cta: "Launch Lesson Plan Generator →",
  },
  {
    code: "B",
    title: "Teacher Math Worksheet Generator (QP Format)",
    status: "live",
    description:
      "Generate printable & Word Maths worksheets with School Logo, School Name, Exam Name & Topics placeholders, editable warning, and Teacher Answer Key.",
    to: "/teachers/worksheet-generator",
    cta: "Launch Teacher Worksheet Generator →",
  },
  {
    code: "B2",
    title: "Mathematics Blueprint & Question Paper Generator",
    status: "live",
    description:
      "Design weightage-based exam blueprints across CBSE/ICSE/State chapters, approve section mixes with OR choices, and export Question Papers, Answer Keys & Marking Schemes.",
    to: "/teachers/blueprint-generator",
    cta: "Launch Blueprint & Paper Generator →",
  },
  {
    code: "C",
    title: "Differentiated Learning Generator",
    status: "phase2",
    description:
      "Create Foundation, Developing, and Advanced assessment versions aligned to one shared learning objective.",
  },
  {
    code: "D",
    title: "Competency-Based Assessment Generator",
    status: "phase2",
    description:
      "Build NEP-aligned questions testing conceptual clarity, critical thinking, case studies, and real-life application with marking schemes.",
  },
  {
    code: "E",
    title: "Remedial Activity Generator",
    status: "phase2",
    description:
      "Turn struggling topics into foundational explanations, hands-on tasks, small-group interventions, and follow-up checks.",
  },
  {
    code: "F",
    title: "Rubric Generator",
    status: "phase2",
    description:
      "Design structured rubrics for projects, presentations, experiments, group work, and oral assessments.",
  },
  {
    code: "G",
    title: "Report-Card Comment Generator",
    status: "phase2",
    description:
      "Draft constructive, non-judgemental, personalised remarks covering academics, participation, creativity, and next steps.",
  },
  {
    code: "H",
    title: "Classroom Activity & Math Lab Generator",
    status: "live",
    description:
      "Generate hands-on Grades 1–12 Mathematics Lab activities with setup diagrams, low-cost materials, procedures, and quick assessments.",
    to: "/teachers/math-lab-generator",
    cta: "Launch Math Lab Generator →",
  },
  {
    id: "story-generator-admin",
    tag: "Editorial & Story Studio",
    title: "English Story Generator & Curriculum Queue",
    description:
      "Generate curriculum story drafts across the 500-story plan, inspect 4 SVG illustrations per story, run safety & readability gates, and moderate student stories.",
    to: "/admin/story-generator",
    cta: "Open Story Generator →",
  },
  {
    id: "ncert-math-games-teacher",
    tag: "Classroom Challenge & Validator",
    title: "NCERT Math Games & Discovery Lab (16 Topics × 5 Games)",
    description:
      "Launch simultaneous multi-device classroom challenge rooms for Classes 1–8 with one room code, teacher pedagogy notes, and a 6,000-question generator validator.",
    to: "/math-games",
    cta: "Launch Math Games & Validator →",
  },
];

function TeacherPortal() {
  const teacherBlogs = blogData
    .filter((b) => (b.audiences || []).includes("Teachers"))
    .slice(0, 6);

  return (
    <div className="se-portal">
      <section className="se-portal-hero teacher">
        <div className="se-portal-wrap">
          <span className="se-portal-kicker">Teacher Entrance</span>
          <h1>Teacher Portal</h1>
          <p>
            Save preparation time. Create better learning experiences. Access
            lesson-planning tools, worksheet builders, CTET mastery, and AI
            certification programmes designed for Indian classrooms.
          </p>
          <div className="se-portal-actions">
            <Link
              to="/teachers/lesson-plan-generator"
              className="se-portal-btn-light"
            >
              Create Lesson Plan →
            </Link>
            <Link
              to="/teachers/worksheet-generator"
              className="se-portal-btn-light"
            >
              Generate Worksheet →
            </Link>
            <Link
              to="/teachers/math-lab-generator"
              className="se-portal-btn-light"
            >
              Math Lab Activity →
            </Link>
            <Link
              to="/teachers/blueprint-generator"
              className="se-portal-btn-light"
            >
              Exam Blueprint &amp; Paper →
            </Link>
            <Link
              to="/ctet-mastery"
              className="se-portal-btn-light"
            >
              CTET Mastery Hub →
            </Link>
            <Link to="/courses/ctet" className="se-portal-btn-outline">
              CTET Preparation Course
            </Link>
            <Link to="/courses" className="se-portal-btn-outline">
              AI for Educators Certification
            </Link>
          </div>
        </div>
      </section>

      <div className="se-portal-wrap">
        <section className="se-portal-sec">
          <h2>Teacher AI &amp; Classroom Toolkit</h2>
          <p className="se-portal-sub">
            Start with our live Lesson Plan and Worksheet generators today;
            additional Phase 2 tools are scheduled next.
          </p>

          <div className="se-portal-grid">
            {TEACHER_TOOLS.map((tool) => (
              <div key={tool.code} className="se-portal-card">
                <div>
                  <span
                    className={
                      tool.status === "live" ? "se-tag-live" : "se-tag-soon"
                    }
                  >
                    {tool.status === "live"
                      ? "Available Free Now"
                      : "Scheduled · Phase 2"}
                  </span>
                  <h3>
                    {tool.code}. {tool.title}
                  </h3>
                  <p>{tool.description}</p>
                </div>
                {tool.status === "live" ? (
                  <Link to={tool.to} className="se-portal-cta">
                    {tool.cta}
                  </Link>
                ) : (
                  <Link
                    to="/contact"
                    className="se-portal-cta"
                    style={{ background: "#4a5978" }}
                  >
                    Request Early Access →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="se-portal-sec">
          <h2>Professional Development &amp; Institutional Programmes</h2>
          <p className="se-portal-sub">
            Upgrade classroom pedagogy, qualify for teaching exams, or partner
            with us for school-wide academic excellence.
          </p>
          <div className="se-portal-grid">
            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">Live Certification · Free Now</span>
                <h3>AI for Educators – Professional Certification</h3>
                <p>
                  Self-paced LMS modules on AI tools, prompt engineering,
                  responsible AI ethics, classroom projects, and verified
                  certification.
                </p>
              </div>
              <Link to="/courses" className="se-portal-cta">
                View Certification Course →
              </Link>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-live">For Teachers · Free Practice + Coaching</span>
                <h3>CTET Mastery &amp; Preparation Course (Paper I &amp; II)</h3>
                <p>
                  Designed exclusively for aspiring &amp; in-service teachers:
                  practise Child Development &amp; Pedagogy, NEP 2020, Piaget
                  Simple/Exam concept modes, Daily 5 quizzes, and structured
                  4-time CTET qualified coaching.
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Link to="/ctet-mastery" className="se-portal-cta">
                  Open CTET Mastery Hub →
                </Link>
                <Link to="/courses/ctet" className="se-portal-cta blue">
                  CTET Course Details
                </Link>
              </div>
            </div>

            <div className="se-portal-card">
              <div>
                <span className="se-tag-soon">For Schools &amp; Leaders</span>
                <h3>School Leadership &amp; Academic Excellence</h3>
                <p>
                  Academic Coordinator Training, Assessment Management, Teacher
                  Mentoring, School Data Analysis, AI Adoption &amp; Digital
                  Transformation.
                </p>
              </div>
              <Link to="/school-leadership" className="se-portal-cta navy">
                Explore School Programmes →
              </Link>
            </div>
          </div>
        </section>

        <section className="se-portal-sec">
          <h2>Articles &amp; Guides for Teachers</h2>
          <p className="se-portal-sub">
            Curated from our existing Scaffolders Education knowledge base.
          </p>
          <div className="se-portal-grid">
            {teacherBlogs.map((blog) => (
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
                <Link to={`/blog/${blog.slug}`} className="se-portal-cta">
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

export default TeacherPortal;
