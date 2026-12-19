import React from "react";
import { Link } from "react-router-dom";
import CourseInterestForm from "../components/CourseInterestForm";

function SainikSchoolPage() {
  return (
    <div style={{ maxWidth: "1100px", margin: "auto", padding: "40px 20px" }}>
      <span
        style={{
          display: "inline-block",
          background: "#e2d9f3",
          color: "#59359a",
          padding: "5px 14px",
          borderRadius: "20px",
          fontSize: "13px",
          fontWeight: "bold",
          marginBottom: "12px",
          textTransform: "uppercase",
        }}
      >
        Upcoming Cohort • Pre-Registration Open
      </span>

      <h1 style={{ color: "#6f42c1", margin: "4px 0 16px 0" }}>
        Sainik School Entrance Coaching (AISSEE)
      </h1>

      <p style={{ fontSize: "16px", color: "#444", lineHeight: "1.7" }}>
        Comprehensive preparation for All India Sainik Schools Entrance Examination
        for Class 6 (Class 5 students) and Class 9 entrance.
      </p>

      <div
        style={{
          marginTop: "24px",
          padding: "24px",
          borderRadius: "14px",
          background: "linear-gradient(135deg, #f3f5f9 0%, #e7ecf7 100%)",
          border: "2px solid #14254a",
          borderBottom: "5px solid #b8901f",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div style={{ flex: "1 1 420px" }}>
          <span
            style={{
              display: "inline-block",
              background: "#b8901f",
              color: "#0c1428",
              padding: "4px 10px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "700",
              marginBottom: "8px",
            }}
          >
            FREE INTERACTIVE OMR PRACTICE HUB
          </span>
          <h2 style={{ margin: "0 0 8px 0", color: "#14254a", fontSize: "22px" }}>
            Sainik School Entrance Mastery — Worksheet & OMR Generator
          </h2>
          <p style={{ margin: 0, color: "#2c3e50", fontSize: "15px", lineHeight: "1.6" }}>
            Practise Class VI & Class IX Mathematics and Intelligence MCQs with OMR-style bubbles,
            optional timed mode, instant scoring, worked solutions, and topic revision guidance — free for all students.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <Link
            to="/sainik-school-mastery"
            style={{
              background: "#14254a",
              color: "#ffffff",
              padding: "13px 22px",
              borderRadius: "10px",
              fontWeight: "700",
              fontSize: "15px",
              textDecoration: "none",
            }}
          >
            Open Sainik School Mastery →
          </Link>
          <Link
            to="/indian-gk"
            style={{
              background: "#145374",
              color: "#ffffff",
              padding: "13px 22px",
              borderRadius: "10px",
              fontWeight: "700",
              fontSize: "15px",
              textDecoration: "none",
            }}
          >
            Indian G.K OMR Practice →
          </Link>
        </div>
      </div>

      <div
        style={{
          marginTop: "16px",
          padding: "20px",
          borderRadius: "12px",
          background: "#e9eeff",
          border: "1px solid #2d4fd6",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div style={{ flex: "1 1 380px" }}>
          <strong style={{ color: "#2d4fd6", fontSize: "17px" }}>
            Free Practice Tool: Mathematics Worksheet Generator (Grades 3–12)
          </strong>
          <p style={{ margin: "4px 0 0", color: "#333", fontSize: "14px" }}>
            Create Class 5–9 mathematics practice worksheets with step-by-step solutions for free.
          </p>
        </div>
        <Link
          to="/math-worksheet-generator"
          style={{
            background: "#2d4fd6",
            color: "#ffffff",
            padding: "11px 18px",
            borderRadius: "8px",
            fontWeight: "700",
            fontSize: "14px",
            textDecoration: "none",
          }}
        >
          Open Math Worksheet Generator →
        </Link>
      </div>

      <h2 style={{ marginTop: "35px", color: "#333" }}>Subjects Covered</h2>
      <ul style={{ color: "#555", lineHeight: "1.8", paddingLeft: "20px" }}>
        <li>Mathematics (Foundational to Advanced)</li>
        <li>Intelligence & Logical Reasoning</li>
        <li>English Language & Comprehension</li>
        <li>General Knowledge & General Science</li>
        <li>Personality Development & Interview Guidance</li>
      </ul>

      <h2 style={{ marginTop: "35px", color: "#333" }}>Program Features</h2>
      <ul style={{ color: "#555", lineHeight: "1.8", paddingLeft: "20px" }}>
        <li>Specialized Focus on Class 5 and Class 9 Entrance</li>
        <li>Interactive Daily Practice Problems</li>
        <li>OMR-based Mock Tests for Exam Conditioning</li>
        <li>Dedicated Parent-Teacher Progress Reviews</li>
      </ul>

      {/* Embedded Pre-Registration Form */}
      <div style={{ marginTop: "40px" }}>
        <CourseInterestForm initialCourse="Sainik School Entrance Coaching" />
      </div>
    </div>
  );
}

export default SainikSchoolPage;
