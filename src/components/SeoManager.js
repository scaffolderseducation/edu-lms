import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import blogData from "../blogs/blogData";

const BASE_URL = "https://scaffolderseducation.in";

const ROUTE_SEO = {
  "/": {
    title: "Scaffolders Education | AI for Teachers, CTET Mastery & Free Teaching Tools",
    description:
      "AI-powered learning platform by Scaffolders Education offering free CTET Mastery practice, Mathematics Worksheet & Lesson Plan generators, AI certification, and exam coaching.",
  },
  "/blog": {
    title: "Education & AI Blogs | Scaffolders Education",
    description:
      "Articles on AI in education, CTET preparation strategies, teacher development, and classroom analytics by Sarika Jain.",
  },
  "/courses": {
    title: "Online Courses & Free Teacher Tools | Scaffolders Education",
    description:
      "Explore AI for Educators certification, CTET Preparation, Quantitative Aptitude, Sainik School AISSEE coaching, and free Worksheet & Lesson Plan generators.",
  },
  "/ctet-mastery": {
    title: "CTET Mastery – Free Interactive Practice Hub | Scaffolders Education",
    description:
      "Free CTET Paper I & II interactive learning hub: search CDP, NEP 2020, NCF & pedagogy topics, switch Simple/Exam modes, take Daily 5 quizzes with explanations.",
  },
  "/courses/ctet/mastery": {
    title: "CTET Mastery – Free Interactive Practice Hub | Scaffolders Education",
    description:
      "Free CTET Paper I & II interactive learning hub with topic search, Simple/Exam modes, Daily 5 quizzes, and practice streaks.",
  },
  "/courses/ctet": {
    title: "CTET Paper 1 & 2 Online Coaching & Free Mastery Hub | Scaffolders Education",
    description:
      "Prepare for CTET Paper I and II with a 4-time CTET qualified educator plus free access to the interactive CTET Mastery practice hub.",
  },
  "/ctet": {
    title: "CTET Paper 1 & 2 Online Coaching & Free Mastery Hub | Scaffolders Education",
    description:
      "Prepare for CTET Paper I and II with structured pedagogy, mock tests, and free CTET Mastery practice hub.",
  },
  "/courses/aptitude": {
    title: "Quantitative Aptitude & Speed Maths Online Course | Scaffolders Education",
    description:
      "Master Quantitative Aptitude, Vedic Speed Maths, Data Interpretation, and Reasoning for Bank PO, SSC, CAT, and campus placements.",
  },
  "/aptitude": {
    title: "Quantitative Aptitude & Speed Maths Online Course | Scaffolders Education",
    description:
      "Master Quantitative Aptitude, Speed Maths, and Data Interpretation for competitive exams and placements.",
  },
  "/courses/sainik-school": {
    title: "Sainik School (AISSEE) Coaching for Class 5 & 9 | Scaffolders Education",
    description:
      "Comprehensive AISSEE coaching for Class 6 and Class 9 entrance covering Mathematics, Intelligence, English, GK, and OMR mock tests.",
  },
  "/sainik-school": {
    title: "Sainik School (AISSEE) Coaching for Class 5 & 9 | Scaffolders Education",
    description:
      "Comprehensive AISSEE coaching for Sainik School entrance examination for Class 5 and Class 9 students.",
  },
  "/sainik-school-mastery": {
    title: "Sainik School Entrance Mastery – Free OMR Practice Generator | Scaffolders Education",
    description:
      "Free Class VI & Class IX Sainik School (AISSEE) Mathematics and Intelligence OMR worksheet generator with timer, instant scoring, and worked solutions.",
  },
  "/courses/sainik-school/mastery": {
    title: "Sainik School Entrance Mastery – Free OMR Practice Generator | Scaffolders Education",
    description:
      "Free Class VI & Class IX Sainik School (AISSEE) Mathematics and Intelligence OMR worksheet generator with instant scoring and worked solutions.",
  },
  "/math-worksheet-generator": {
    title: "Free Mathematics Worksheet Generator (Grades 3–12) | Scaffolders Education",
    description:
      "Create printable Grade 3–12 mathematics student worksheets and verified teacher answer keys with step-by-step solutions for CBSE, ICSE, IB & State Boards.",
  },
  "/lesson-plan-generator": {
    title: "Free Lesson Plan Generator for Teachers | Scaffolders Education",
    description:
      "Generate classroom-ready lesson plans with exact-minute timelines, teaching notes, activities, assessments, and PDF/Word downloads.",
  },
  "/about": {
    title: "About Sarika Jain & Scaffolders Education | Lead Instructor",
    description:
      "Learn about Scaffolders Education and founder Sarika Jain (MSc Statistics, MBA, IIM Trichy, 4x CTET qualified educator).",
  },
  "/contact": {
    title: "Contact Scaffolders Education | Hyderabad, Telangana",
    description:
      "Reach Scaffolders Education for course admissions, teacher workshops, and academic inquiries.",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Scaffolders Education",
    description: "Privacy policy for Scaffolders Education learning platform.",
  },
  "/terms": {
    title: "Terms & Conditions | Scaffolders Education",
    description: "Terms and conditions for using Scaffolders Education.",
  },
  "/refund-policy": {
    title: "Refund Policy | Scaffolders Education",
    description: "Refund and cancellation policy for Scaffolders Education courses.",
  },
};

function upsertMeta(selector, createAttrs, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(createAttrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    let seo = ROUTE_SEO[pathname];
    let canonicalPath = pathname;

    if (!seo && pathname.startsWith("/blog/")) {
      const slug = pathname.replace("/blog/", "");
      const post = blogData.find((b) => b.slug === slug);
      if (post) {
        seo = {
          title: `${post.title} | Scaffolders Education`,
          description: post.excerpt,
        };
      }
    }

    if (!seo) {
      seo = ROUTE_SEO["/"];
      canonicalPath = "/";
    }

    const canonicalUrl = `${BASE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = seo.title;
    upsertMeta('meta[name="description"]', { name: "description" }, seo.description);
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, seo.title);
    upsertMeta(
      'meta[property="og:description"]',
      { property: "og:description" },
      seo.description
    );
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, seo.title);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: "twitter:description" },
      seo.description
    );

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);
  }, [pathname]);

  return null;
}

export default SeoManager;
