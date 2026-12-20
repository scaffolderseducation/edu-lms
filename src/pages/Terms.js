import React from "react";
import { Link } from "react-router-dom";

export default function Terms() {
  const year = new Date().getFullYear();
  return (
    <div className="page" style={{ maxWidth: "880px", margin: "0 auto", padding: "28px 18px", lineHeight: 1.7 }}>
      <h1>Terms of Use &amp; Intellectual Property Protection</h1>
      <p style={{ color: "#475569" }}>
        <strong>Effective Date:</strong> December 2026 · <strong>Owner:</strong> Scaffolders Education (
        <a href="https://www.scaffolderseducation.in">www.scaffolderseducation.in</a>)
      </p>

      <section style={{ marginBottom: "18px" }}>
        <h2>1. Ownership &amp; Copyright Notice</h2>
        <p>
          © {year} Scaffolders Education. All original content on this platform — including lesson
          plans, mathematics and science generators, question banks, worked explanations, story
          libraries, custom SVG illustrations, syllabus guides, branding, logo, and software architecture —
          is the exclusive intellectual property of <strong>Scaffolders Education</strong> and founder{" "}
          <strong>Sarika Jain</strong>, protected under the <strong>Indian Copyright Act, 1957</strong> and
          international copyright treaties.
        </p>
      </section>

      <section style={{ marginBottom: "18px" }}>
        <h2>2. Strictly Permitted Educational Use</h2>
        <p>
          Students, parents, and individual school teachers are granted a limited, non-exclusive,
          revocable licence to view, study, print, and use worksheets or lesson plans generated on
          Scaffolders Education strictly for personal study or direct classroom teaching.
        </p>
      </section>

      <section style={{ marginBottom: "18px" }}>
        <h2>3. Prohibited Copying, Scraping &amp; Resale</h2>
        <ul>
          <li>
            <strong>No Automated Scraping or Harvesting:</strong> Using bots, scripts, crawlers, headless
            browsers, or API harvesting tools to bulk-extract question banks, story packages, lesson
            plans, or generated documents is strictly prohibited and actionable under the{" "}
            <strong>Information Technology Act, 2000</strong>.
          </li>
          <li>
            <strong>No Commercial Resale or Redistribution:</strong> Repackaging, selling, uploading to
            third-party paid portals, publishing compiled PDFs/workbooks, or mirroring this website
            without written permission from Scaffolders Education is strictly forbidden.
          </li>
          <li>
            <strong>No Framing or Brand Misrepresentation:</strong> Embedding Scaffolders Education tools
            inside unauthorized third-party websites or removing copyright watermarks from downloaded
            files violates these Terms.
          </li>
        </ul>
      </section>

      <section style={{ marginBottom: "18px" }}>
        <h2>4. Practice Disclaimers &amp; Account Integrity</h2>
        <p>
          Independent practice tools (including JEE Main, NEET UG, Sainik School, and CTET preparation
          modules) are provided strictly for educational practice and are not official exams of NTA,
          NMC, CBSE, or Sainik School Society. Accounts are individual and may not be shared for automated
          extraction.
        </p>
      </section>

      <section>
        <h2>5. DMCA / Copyright Enforcement</h2>
        <p>
          Unauthorized copies, scraped datasets, or cloned deployments are subject to hosting takedown
          notices, search-engine de-indexing requests, and legal remedies under Indian law. To request
          institutional licensing for a school, please contact us via our{" "}
          <Link to="/contact">Contact page</Link>.
        </p>
      </section>
    </div>
  );
}
