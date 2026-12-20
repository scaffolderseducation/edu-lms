import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        <p>
          © {new Date().getFullYear()} Scaffolders Education · Original Educational Content &amp; Tools.
          Automated scraping, mirroring, or commercial resale strictly prohibited.
        </p>

        <div className="footer-links">
          <Link to="/teachers">
            Teachers
          </Link>

          <Link to="/students">
            Students
          </Link>

          <Link to="/school-leadership">
            School Leadership
          </Link>

          <Link to="/courses">
            Courses
          </Link>

          <Link to="/blog">
            Blog
          </Link>

          <Link to="/ctet-mastery">
            CTET Mastery
          </Link>

          <Link to="/math-worksheet-generator">
            Math Worksheets
          </Link>

          <Link to="/math-mastery">
            Math Mastery
          </Link>

          <Link to="/science-mastery">
            Science Mastery
          </Link>

          <Link to="/lesson-plan-generator">
            Lesson Plans
          </Link>

          <Link to="/sainik-school-mastery">
            Sainik Mastery
          </Link>

          <Link to="/math-lab-generator">
            Math Lab
          </Link>

          <Link to="/english-omr-master">
            English OMR
          </Link>

          <Link to="/math-blueprint-generator">
            Exam Blueprint
          </Link>
          <Link to="/indian-gk">
            Indian G.K OMR
          </Link>
          <Link to="/jee-mains-practice">
            JEE Mains Practice
          </Link>
          <Link to="/career-compass">
            Career Compass
          </Link>
          <Link to="/student/english-story-studio">
            Story &amp; Speaking Studio
          </Link>
          <Link to="/math-games">
            NCERT Math Games
          </Link>
          <Link to="/neet-practice">
            NEET Practice
          </Link>

          <Link to="/privacy-policy">
            Privacy Policy
          </Link>

          <Link to="/terms">
            Terms & Conditions
          </Link>

          <Link to="/refund-policy">
            Refund Policy
          </Link>

          

        </div>
      </div>
    </footer>
  );
}
