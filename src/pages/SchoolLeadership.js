import React from "react";
import { Link } from "react-router-dom";
import blogData from "../blogs/blogData";
import "./PortalPages.css";

const PROGRAMMES = [
  {
    title: "Academic Coordinator Training",
    summary:
      "Academic planning, curriculum implementation, lesson-plan monitoring, classroom observation, teacher support, and academic quality improvement.",
  },
  {
    title: "Assessment and Examination Management",
    summary:
      "Assessment planning, question-paper design, competency-based evaluation, examination administration, result analysis, and remedial planning.",
  },
  {
    title: "Teacher Mentoring",
    summary:
      "Teacher induction, classroom observation, professional development plans, constructive feedback, peer learning, and teaching effectiveness.",
  },
  {
    title: "School Data Analysis",
    summary:
      "Student performance analysis, subject-wise and class-wise comparisons, learning gap identification, attendance trends, and academic decision dashboards.",
  },
  {
    title: "AI Adoption in Schools",
    summary:
      "AI awareness for teachers, responsible AI usage, AI-powered lesson planning & assessments, classroom productivity, and school AI policy.",
  },
  {
    title: "Digital Transformation for School Administrators",
    summary:
      "Digital academic processes, learning management systems, online assessment, academic reporting, and digital resource management.",
  },
];

function SchoolLeadership() {
  const leadershipBlogs = blogData.filter((b) =>
    (b.audiences || []).includes("School Leadership")
  );

  return (
    <div className="se-portal">
      <section className="se-portal-hero school">
        <div className="se-portal-wrap">
          <span className="se-portal-kicker">
            Institutional Consulting &amp; Training
          </span>
          <h1>School Leadership &amp; Academic Excellence</h1>
          <p>
            Structured professional development and academic consulting for
            schools, principals, academic coordinators, and educator teams.
          </p>
          <div className="se-portal-actions">
            <Link to="/contact" className="se-portal-btn-light">
              Request a Consultation →
            </Link>
            <Link to="/teachers" className="se-portal-btn-outline">
              Explore Teacher Portal
            </Link>
          </div>
        </div>
      </section>

      <div className="se-portal-wrap">
        <section className="se-portal-sec">
          <h2>Leadership &amp; School Excellence Programmes</h2>
          <p className="se-portal-sub">
            Tailored programmes designed for school leadership teams and
            academic departments. Dedicated programme pages and custom school
            enquiries will be expanded in Phase 4.
          </p>

          <div className="se-portal-grid">
            {PROGRAMMES.map((prog) => (
              <div key={prog.title} className="se-portal-card">
                <div>
                  <span className="se-tag-soon">School Programme</span>
                  <h3>{prog.title}</h3>
                  <p>{prog.summary}</p>
                </div>
                <Link to="/contact" className="se-portal-cta navy">
                  Enquire / Request Consultation →
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="se-portal-sec">
          <h2>Insights on School Analytics &amp; Technology</h2>
          <p className="se-portal-sub">
            Relevant articles from Scaffolders Education on school-wide AI and
            data-driven academic quality.
          </p>
          <div className="se-portal-grid">
            {leadershipBlogs.map((blog) => (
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
                <Link to={`/blog/${blog.slug}`} className="se-portal-cta navy">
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

export default SchoolLeadership;
