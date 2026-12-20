import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import blogData from "../blogs/blogData";
import { recordSiteVisit } from "../utils/visitorTracker";

const BASE_URL = "https://scaffolderseducation.in";

const ROUTE_SEO = {
  "/": {
    title: "Scaffolders Education | Learn Better. Teach Smarter. Achieve More.",
    description:
      "Practical AI-powered tools, learning resources and professional development for teachers, students and schools by Scaffolders Education.",
  },
  "/teachers": {
    title: "Teacher Portal – AI Lesson Plans, Worksheets & Classroom Tools | Scaffolders Education",
    description:
      "Save preparation time and create better learning experiences with Lesson Plan Generator, Grades 1–12 Worksheet Generator, and teacher professional development.",
  },
  "/teachers/lesson-plan-generator": {
    title: "Free Lesson Plan Generator for Teachers | Scaffolders Education",
    description:
      "Generate classroom-ready lesson plans with exact-minute timelines, teaching notes, activities, assessments, and PDF/Word downloads.",
  },
  "/teachers/worksheet-generator": {
    title: "Teacher Mathematics Worksheet Generator (QP Format) | Scaffolders Education",
    description:
      "Create Grade 1–12 Mathematics worksheets with School Logo, School Name, Exam Name & Topics placeholders, editable review warning, Word exports & Answer Key.",
  },
  "/teacher-math-worksheet-generator": {
    title: "Teacher Mathematics Worksheet Generator (QP Format) | Scaffolders Education",
    description:
      "Create Grade 1–12 Mathematics worksheets with School Logo, School Name, Exam Name & Topics placeholders and Word exports.",
  },
  "/teachers/math-lab-generator": {
    title: "Free Math Lab Activity Generator (Grades 1–12) | Scaffolders Education",
    description:
      "Generate hands-on mathematics lab activities for Grades 1–12 with SVG setup diagrams, low-cost materials, procedures, and quick assessments.",
  },
  "/teachers/blueprint-generator": {
    title: "Mathematics Blueprint & Question Paper Generator | Scaffolders Education",
    description:
      "Create weightage-balanced exam blueprints across CBSE/ICSE/State chapters, generate editable question papers, answer keys & marking schemes.",
  },
  "/students": {
    title: "Student & Parent Portal – Practice, Quizzes & Exam Prep | Scaffolders Education",
    description:
      "Understand concepts, practise Mathematics (Grades 3–12), CTET Mastery, and Sainik School AISSEE OMR worksheets confidently.",
  },
  "/students/english-omr": {
    title: "English OMR Competition Master (Grades 3–12) | Scaffolders Education",
    description:
      "Timed English OMR practice tests and printable paper, OMR sheet, and answer key for Grammar, Vocabulary, Comprehension & Olympiad prep.",
  },
  "/students/indian-gk": {
    title: "Indian G.K – OMR Practice for Students | Scaffolders Education",
    description:
      "Free interactive Indian General Knowledge OMR practice across History, Geography, Polity, Economy, Science, Culture, Sports & Defence with Instant Learning and Exam Simulation modes.",
  },
  "/school-leadership": {
    title: "School Leadership & Academic Excellence | Scaffolders Education",
    description:
      "Professional development and institutional consulting for schools: Academic Coordinator Training, Assessment Management, Mentoring, Data Analysis, and AI Adoption.",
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
    title: "Free Mathematics OMR Practice Generator (Grades 1–12) | Scaffolders Education",
    description:
      "Interactive Grade 1–12 Mathematics OMR worksheet generator for children with immediate answers, worked solutions, and instant results.",
  },
  "/science-mastery": {
    title: "Free Science Mastery – Physics, Chemistry & Biology OMR Practice | Scaffolders Education",
    description:
      "Pick class, board, subject (Physics, Chemistry, Biology), chapter and topic to practise OMR MCQs with instant feedback, exam mode, and weak-area revision.",
  },
  "/math-mastery": {
    title: "Free Mathematics Mastery – State, Topic & Self-Test Creator | Scaffolders Education",
    description:
      "Choose state/board, Maths branch, class (1–12) and topics to practise OMR MCQs with instant step-by-step solutions, timed self-tests, and weak-area analytics.",
  },
  "/jee-mains-practice": {
    title: "Free JEE Mains Practice – Maths, Physics & Chemistry | Scaffolders Education",
    description:
      "Original JEE Main Paper 1 practice MCQs and numerical questions across Mathematics, Physics, and Chemistry with instant solutions, +4/−1 timed tests, and chapter-wise review.",
  },
  "/career-compass": {
    title: "Free Career Compass – Stream, Exam & Career Guidance | Scaffolders Education",
    description:
      "Discover your strengths and explore Class 10/12 streams, JEE/NEET/CLAT/NDA/CA routes, Data & AI careers, and personalised action roadmaps for students.",
  },
  "/students/mathematics": {
    title: "Free Mathematics OMR Practice Generator (Grades 1–12) | Scaffolders Education",
    description:
      "Interactive Grade 1–12 Mathematics OMR worksheet generator for children with immediate answers and live scoring.",
  },
  "/students/science": {
    title: "Science Mastery – Physics, Chemistry & Biology OMR Practice | Scaffolders Education",
    description:
      "Free student OMR practice for Physics, Chemistry & Biology across CBSE, ICSE and State Boards with Instant Learning, Exam Simulation, and topic mastery tracking.",
  },
  "/students/math-mastery": {
    title: "Mathematics Mastery – State, Topic & Self-Test Hub | Scaffolders Education",
    description:
      "State-wise, branch-wise, class 1–12 and topic-wise Mathematics OMR practice with Instant Learning step-by-step solutions and timed Self-Test Creator.",
  },
  "/students/jee-mains": {
    title: "JEE (Main) 2027 Mastery & Free 3-Hour Paper 1 CBT | Scaffolders Education",
    description:
      "Free JEE Main 2027 Paper 1 mastery across all 54 official units (Mathematics 14, Physics 20, Chemistry 20) with authentic 3-hour 75-question CBT simulation and worked solutions.",
  },
  "/students/career-compass": {
    title: "Scaffolders Career Compass – Student Guidance & Streams | Scaffolders Education",
    description:
      "Interactive Career Compass for Class 8–12 students with 8 career clusters, reasoning & work-style checks, Indian entrance exam roadmaps, Data/AI careers, and printable reports.",
  },
  "/math-lab-generator": {
    title: "Free Math Lab Activity Generator (Grades 1–12) | Scaffolders Education",
    description:
      "Generate hands-on mathematics lab activities for Grades 1–12 across CBSE, ICSE & State Boards with visual diagrams and printable activity plans.",
  },
  "/english-omr-master": {
    title: "Free English OMR Competition Master (Grades 3–12) | Scaffolders Education",
    description:
      "Timed English OMR test generator for Grades 3–12 covering Grammar, Vocabulary, Comprehension & Olympiad styles with printable OMR sheet & key.",
  },
  "/math-blueprint-generator": {
    title: "Free Mathematics Blueprint & Question Paper Generator | Scaffolders Education",
    description:
      "Set marks, chapters, sections and OR choices, approve a blueprint, and generate a Mathematics question paper, answer key & marking scheme.",
  },
  "/indian-gk": {
    title: "Free Indian G.K – OMR Practice | Scaffolders Education",
    description:
      "Practise Indian General Knowledge MCQs with interactive OMR bubbles, Instant Learning remember facts, Exam Simulation mode, weak-area retry, and topic-wise analytics.",
  },
  "/lesson-plan-generator": {
    title: "Free Lesson Plan Generator for Teachers | Scaffolders Education",
    description:
      "Generate classroom-ready lesson plans with exact-minute timelines, teaching notes, activities, assessments, and PDF/Word downloads.",
  },
  "/about": {
    title: "About Sarika Jain & Scaffolders Education | Lead Instructor",
    description:
      "Learn about Scaffolders Education and founder Sarika Jain (MSc Statistics, MBA, B.Ed Topper, IIM Trichy, 4x CTET qualified educator).",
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
  "/owner-analytics": {
    title: "Owner Analytics | Scaffolders Education",
    description: "Private owner analytics dashboard.",
  },
  "/student/english-story-studio": {
    title: "English Story & Speaking Studio (Free Reading & Pronunciation) | Scaffolders Education",
    description:
      "100% free English reading and speaking studio for children ages 4–15 with illustrated Panchatantra, Science, and Indian History stories, syllable coaching, and Read-Along voice feedback.",
  },
  "/english-story-studio": {
    title: "English Story & Speaking Studio | Scaffolders Education",
    description:
      "Free child-friendly English reading, speaking, and pronunciation studio with Indian History stories.",
  },
  "/admin/story-generator": {
    title: "Story Generator & Moderation Queue | Scaffolders Education",
    description: "Restricted teacher/owner story curation workspace.",
  },
  "/math-games": {
    title: "NCERT Math Games & Discovery Lab (16 Topics × 5 Games) | Scaffolders Education",
    description:
      "80 interactive NCERT Mathematics games across 16 Class 1–8 topics (Joyful Mathematics, Maths Mela & Ganita Prakash) with live multi-device challenges.",
  },
  "/students/math-games": {
    title: "NCERT Math Games & Multi-Device Challenge | Scaffolders Education",
    description:
      "Play 80 NCERT Maths games across 16 topics with hints, solo adaptive mode, and simultaneous multi-device healthy challenge rooms.",
  },
  "/neet-practice": {
    title: "NEET (UG) 50-Test Daily & Topic Practice Generator | Scaffolders Education",
    description:
      "50 daily NEET UG practice tests and custom topic-wise or mixed test generator covering all 50 NMC units (Physics, Chemistry & Biology) with NCERT deep solutions.",
  },
  "/students/neet-practice": {
    title: "NEET UG Practice Tests (Physics, Chemistry, Biology) | Scaffolders Education",
    description:
      "Free student practice test generator for NEET UG with 50 daily sets, +4/-1 timed simulation, Instant Learning mode, and NCERT explanations.",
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

    const isPrivateRoute =
      pathname.startsWith("/owner-analytics") ||
      pathname.startsWith("/admin-upload") ||
      pathname.startsWith("/admin/story-generator") ||
      pathname.startsWith("/test-login") ||
      pathname.startsWith("/dashboard");
    upsertMeta(
      'meta[name="robots"]',
      { name: "robots" },
      isPrivateRoute ? "noindex, nofollow" : "index, follow"
    );

    recordSiteVisit(pathname);
  }, [pathname]);

  return null;
}

export default SeoManager;
