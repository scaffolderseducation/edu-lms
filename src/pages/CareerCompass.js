import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  CUSTOM_CAREER_CLUSTERS,
  CUSTOM_REASONING_QUESTIONS,
  CUSTOM_TECH_GROUPS,
  CUSTOM_CAREER_FAQS,
} from "../data/customCareerData";
import "./CareerCompass.css";

const BASE_CLUSTERS = [
  {
    id: "eng-tech",
    name: "Engineering and technology",
    interests: [
      "I like fixing or building things",
      "I enjoy working with tools, machines or electronics",
    ],
    worthExploring:
      "Engineering (Mechanical, Electrical, Electronics, Civil, Robotics), Mechatronics, Polytechnic Diploma or ITI Trades",
    route:
      "PCM in Class 11–12 for B.Tech / B.E. degrees; Polytechnic Diploma or ITI directly after Class 10",
    streamsAfter10: [
      "Science with Physics, Chemistry & Maths (PCM) + Computer Science",
      "Polytechnic Engineering Diploma (3 years after Class 10)",
    ],
    entranceExams: ["JEE Main & Advanced", "BITSAT", "State Engineering CETs", "State Polytechnic CET"],
    miniProjects: [
      "Build a simple working circuit, bridge model, or Arduino/sensors kit project",
      "Practise speed & accuracy in Class 11–12 Physics and Maths numericals",
    ],
    scaffoldersTool: { label: "Try JEE Mains & Maths Mastery →", to: "/jee-mains-practice" },
    fitProfile: {
      reasoningIndices: [0, 4],
      workStyle: [0.5, 0, 0.5, 0],
      values: ["High income", "Job security"],
    },
  },
  {
    id: "sci-research",
    name: "Science, medicine and research",
    interests: [
      "I like finding out why things happen in nature or the human body",
      "I enjoy maths, biology or scientific experiments and puzzles",
    ],
    worthExploring:
      "Pure Science Research, Medicine (MBBS / BDS / AYUSH), Allied Health & Nursing, Biotechnology, Pharmacy, Astrophysics & Statistics",
    route:
      "PCB for Medical / Healthcare / Life Sciences; PCM / PCMB for Pure Sciences, Research Institutes (IISER/NISER) & Biotech",
    streamsAfter10: [
      "Science with PCB (Biology) for Medicine, Biotechnology & Healthcare",
      "Science with PCM or PCMB for Pure Sciences, Research & Bioinformatics",
    ],
    entranceExams: ["NEET UG", "IISER Aptitude Test (IAT)", "NEST", "CUET Science"],
    miniProjects: [
      "Design a controlled science observation experiment or lab notebook",
      "Test conceptual clarity in Physics, Chemistry & Biology chapters",
    ],
    scaffoldersTool: { label: "Try Science Mastery (PCB OMR) →", to: "/science-mastery" },
    fitProfile: {
      reasoningIndices: [0, 2],
      workStyle: [0, 1, 0, 0],
      values: ["Independence", "Helping people"],
    },
  },
  {
    id: "data-ai",
    name: "Data, AI and digital computing",
    interests: [
      "I enjoy spotting patterns in numbers, charts or digital systems",
      "I am curious about software, AI tools or cybersecurity",
    ],
    worthExploring:
      "Data Analyst, Machine Learning & AI Engineer, Software Engineer, Cybersecurity Analyst, Cloud & Product Analytics",
    route:
      "Any graduation with strong Statistics, SQL & Python skills; Science with Maths / BCA / B.Tech / B.Sc Data Science gives the widest entry",
    streamsAfter10: [
      "PCM or Commerce with Core/Applied Mathematics + Informatics / Computer Science",
    ],
    entranceExams: ["JEE Main", "CUET (CS/Maths)", "NIMCET (MCA)", "University B.Sc Data Science Tests"],
    miniProjects: [
      "Analyse your class or sports scores in Excel / Google Sheets and chart trends",
      "Build logical accuracy through Mathematics Mastery & Data Interpretation",
    ],
    scaffoldersTool: { label: "Try Mathematics Mastery →", to: "/math-mastery" },
    fitProfile: {
      reasoningIndices: [1, 5],
      workStyle: [0, 0.5, 0.5, 0],
      values: ["High income", "Independence"],
    },
  },
  {
    id: "design-media",
    name: "Design, architecture and media",
    interests: [
      "I enjoy drawing, writing, music, photography or visual design",
      "I like creating something original rather than following a script",
    ],
    worthExploring:
      "UX / UI Product Design, Architecture (B.Arch), Animation & Game Art, Journalism, Film & Mass Communication",
    route:
      "Strong creative portfolio across any stream; B.Arch specifically requires Mathematics in Class 11–12 and NATA / JEE Paper 2",
    streamsAfter10: [
      "Any stream (Humanities / Commerce / Science) + Fine Arts / Design electives",
      "PCM required if aiming specifically for Architecture (B.Arch)",
    ],
    entranceExams: ["UCEED / CEED (IIT Design)", "NID DAT", "NIFT", "NATA (Architecture)", "CUET Mass Media"],
    miniProjects: [
      "Redesign a mobile app screen or create a 5-page illustrated story/poster series",
      "Sharpen crisp written expression via English OMR Competition Master",
    ],
    scaffoldersTool: { label: "Try English OMR Master →", to: "/english-omr-master" },
    fitProfile: {
      reasoningIndices: [4, 3],
      workStyle: [0, 1, 1, 0.5],
      values: ["Creativity", "Independence"],
    },
  },
  {
    id: "teaching-people",
    name: "Teaching, psychology and people care",
    interests: [
      "I like explaining things clearly so others understand",
      "People often trust me with their questions or problems",
    ],
    worthExploring:
      "School & College Teaching (B.Ed / CTET / NET), Clinical/Counselling Psychology, Social Work, Speech Therapy & Nursing",
    route:
      "BA / B.Sc + B.Ed & CTET / TET for teaching; Psychology degrees from any stream; Nursing requires Science (PCB)",
    streamsAfter10: [
      "Humanities / Social Sciences (Psychology, Sociology, Languages) or Science",
      "Integrated 4-Year ITEP (B.A. B.Ed / B.Sc. B.Ed) right after Class 12",
    ],
    entranceExams: ["NCET (4-Yr Integrated B.Ed)", "CUET Psychology/Education", "CTET / State TET (post degree)"],
    miniProjects: [
      "Tutor a younger sibling or classmate for 2 weeks using a structured lesson plan",
      "Explore Pedagogy & Child Development inside CTET Mastery",
    ],
    scaffoldersTool: { label: "Explore CTET Mastery Hub →", to: "/ctet-mastery" },
    fitProfile: {
      reasoningIndices: [3, 2],
      workStyle: [1, 1, 0.5, 1],
      values: ["Helping people", "Work-life balance"],
    },
  },
  {
    id: "law-civil-defence",
    name: "Law, civil services and public leadership",
    interests: [
      "I enjoy debating ideas, reading about society, governance or history",
      "I feel motivated by fairness, national service or public policy",
    ],
    worthExploring:
      "Corporate & Litigation Law (B.A. LLB), UPSC Civil Services (IAS/IPS), Defence Services (NDA/CDS), Public Policy & Journalism",
    route:
      "Any Class 12 stream eligible for CLAT (Law) and NDA Army; PCM needed for NDA Air Force/Navy; Graduation in any stream for UPSC CSE",
    streamsAfter10: [
      "Humanities (Political Science, History, Economics, Legal Studies) OR any stream of interest",
      "PCM if also keeping NDA Navy/Air Force wings open",
    ],
    entranceExams: ["CLAT / AILET (5-Yr Integrated Law)", "UPSC NDA", "CUET Humanities", "UPSC CSE (Post Graduation)"],
    miniProjects: [
      "Practise Indian Polity, History & Constitution daily and join school debates",
      "Track General Knowledge readiness with Indian G.K – OMR Practice",
    ],
    scaffoldersTool: { label: "Try Indian G.K – OMR Practice →", to: "/indian-gk" },
    fitProfile: {
      reasoningIndices: [2, 3],
      workStyle: [1, 1, 0.5, 1],
      values: ["Helping people", "Job security"],
    },
  },
  {
    id: "business-leadership",
    name: "Business, management and entrepreneurship",
    interests: [
      "I like leading a group project or organising events",
      "I would enjoy pitching an idea, managing teams or running a venture",
    ],
    worthExploring:
      "Business Management, Product & Brand Marketing, Operations, Entrepreneurship, E-Commerce & Hospitality Leadership",
    route:
      "Any stream after Class 12 into BBA / BMS / B.Com / B.A. Economics (keeping Maths keeps Finance & IIM IPMAT options widest), then MBA",
    streamsAfter10: [
      "Commerce with Mathematics / Applied Maths (or any stream with strong communication)",
    ],
    entranceExams: ["IIM IPMAT (Indore/Rohtak/JIPMAT)", "DU CUET (BMS/BBA FIA)", "SET / NPAT", "CAT (for MBA later)"],
    miniProjects: [
      "Organise a mini school fair, budget the costs, and track profit/loss",
      "Build quantitative speed in Quantitative Aptitude & Percentages",
    ],
    scaffoldersTool: { label: "Explore Aptitude Mastery →", to: "/courses/aptitude" },
    fitProfile: {
      reasoningIndices: [3, 5],
      workStyle: [1, 0.5, 1, 1],
      values: ["High income", "Independence"],
    },
  },
  {
    id: "finance-precision",
    name: "Finance, commerce and precision",
    interests: [
      "I like keeping numbers, budgets and records accurate and organised",
      "I am comfortable analysing money, taxes, compliance or risk",
    ],
    worthExploring:
      "Chartered Accountancy (CA), Company Secretary (CS), Cost Management (CMA), Banking, Actuarial Science, Equity & Risk Analysis",
    route:
      "Commerce + Maths/Accountancy strongly helps; CA/CS/CMA have staged professional exams starting right after Class 12",
    streamsAfter10: [
      "Commerce with Accountancy, Business Studies, Economics & Core/Applied Mathematics",
    ],
    entranceExams: ["CA Foundation (ICAI)", "CSEET (ICSI)", "CMA Foundation", "ACET (Actuarial Science)", "CUET B.Com (Hons)"],
    miniProjects: [
      "Create a monthly household or student club budget spreadsheet in Excel",
      "Sharpen Ratio, Profit & Loss, Compound Interest and Statistics in Math Mastery",
    ],
    scaffoldersTool: { label: "Try Math Mastery (Commercial & Stats) →", to: "/math-mastery" },
    fitProfile: {
      reasoningIndices: [1, 5],
      workStyle: [0, 0.5, 0, 0],
      values: ["High income", "Job security"],
    },
  },
];

const CLUSTERS = [...BASE_CLUSTERS, ...(CUSTOM_CAREER_CLUSTERS || [])];

const BASE_REASONING = [
  {
    q: "2, 6, 12, 20, ?",
    options: ["28", "30", "32"],
    a: 1,
    why: "Differences increase by 2 each step: +4, +6, +8, +10 ⇒ 20 + 10 = 30.",
  },
  {
    q: "A shirt costs ₹800 after a 20% discount. What was the original price?",
    options: ["₹960", "₹1,000", "₹1,200"],
    a: 1,
    why: "80% of Original = 800 ⇒ Original = 800 ÷ 0.8 = ₹1,000.",
  },
  {
    q: "All roses are flowers. Some flowers fade fast. Therefore:",
    options: [
      "All roses fade fast",
      "Some roses must fade fast",
      "Neither is certain",
    ],
    a: 2,
    why: "The roses could belong entirely to the flowers that do NOT fade fast.",
  },
  {
    q: "Doctor is to patient as teacher is to ?",
    options: ["school", "student", "book"],
    a: 1,
    why: "Relationship: professional to the person they serve/guide (student).",
  },
  {
    q: "Two gears mesh together. The left turns clockwise. The right turns:",
    options: ["clockwise", "anticlockwise", "does not turn"],
    a: 1,
    why: "Meshing teeth push in the opposite rotational direction (anticlockwise).",
  },
  {
    q: "Sales: Jan 20, Feb 30, Mar 50. Which month saw the biggest rise?",
    options: ["February (+10)", "March (+20)", "Both equal"],
    a: 1,
    why: "Jan→Feb rose by 10; Feb→Mar rose by 20, so March saw the biggest rise.",
  },
];

const REASONING_QS = [...BASE_REASONING, ...(CUSTOM_REASONING_QUESTIONS || [])];

const WORK_STYLE_QS = [
  ["At work I would prefer", "Working mostly alone with deep focus", "Working closely in a team"],
  ["I enjoy more", "Hands-on, practical building or solving", "Ideas, concepts and theory"],
  ["I like", "A steady, predictable routine", "Changing, varied tasks and new challenges"],
  ["I would rather be", "Behind the scenes crafting the work", "Meeting, guiding or presenting to people"],
];

const HABIT_QS = [
  {
    q: "You have prepared for an exam for six months and your mock scores have stopped improving. What would you most likely do?",
    options: [
      ["Keep doing the same thing and hope it improves", 1],
      ["Find the exact topics where I lose marks and change how I practise them", 3],
      ["Ask a teacher or mentor for targeted feedback on my mistakes", 3],
      ["Take a long break without setting a restart date", 1],
    ],
  },
  {
    q: "Your study plan slips for a week because of distractions. You would:",
    options: [
      ["Give up on planning altogether", 0],
      ["Restart the next day with a smaller, realistic daily target", 3],
      ["Wait until next month to begin again", 1],
      ["Ask a parent or study buddy to check on my daily progress", 2],
    ],
  },
  {
    q: "When you meet an unfamiliar topic that looks hard at first glance, how do you respond?",
    options: [
      ["Skip it permanently and avoid similar questions", 0],
      ["Break it into basic examples first and solve 5 easy questions before hard ones", 3],
      ["Memorise one solution without checking why it works", 1],
      ["Watch one short explanation and test myself immediately", 3],
    ],
  },
];

const VALUES_LIST = [
  "High income",
  "Job security",
  "Creativity",
  "Helping people",
  "Independence",
  "Early earning",
  "Work-life balance",
];

const BASE_TECH_GROUPS = [
  {
    title: "Analytics and business intelligence",
    roles:
      "Data Analyst, Business Analyst, BI Analyst, BI Developer, Reporting Analyst, MIS Analyst, Operations Analyst, Financial Data Analyst, Marketing Analyst, Sales Analyst, HR/People Analytics Specialist, Product Analyst, Supply Chain Analyst, Risk Analyst, Quantitative Analyst, Decision Scientist",
  },
  {
    title: "Data engineering and architecture",
    roles:
      "Data Engineer, Big Data Engineer, Data Architect, Cloud Data Architect, Data Warehouse Architect, Database Administrator, ETL Developer, Analytics Engineer, Data Platform Engineer, Data Modelling Specialist, Data Governance & Quality Analyst",
  },
  {
    title: "Data science and AI",
    roles:
      "Data Scientist, Applied Data Scientist, Machine Learning Engineer, AI Engineer, Generative AI Engineer, NLP Engineer, Computer Vision Engineer, Deep Learning Specialist, AI Research Scientist, MLOps Engineer, AI Product Manager, Robotics & Intelligent Systems Specialist",
  },
  {
    title: "Cybersecurity and digital infrastructure",
    roles:
      "Cybersecurity Analyst, Security Engineer, Ethical Hacker / Penetration Tester, Security Architect, Cloud Engineer, Cloud Architect, DevOps Engineer, Site Reliability Engineer, Network Engineer, Digital Forensics Specialist",
  },
  {
    title: "Technology management and product",
    roles:
      "Product Manager, Technical Product Manager, IT Project Manager, Scrum Master, Technology Consultant, Digital Transformation Consultant, Enterprise Architect, Solutions Architect, Technical Program Manager",
  },
  {
    title: "Emerging and interdisciplinary careers",
    roles:
      "Computational Statistician, Bioinformatics Analyst, Healthcare Data Analyst, Sports Data Analyst, Climate Data Analyst, Geospatial Data Analyst, Actuarial Data Analyst, Educational Data Analyst, AI-in-Education Specialist, IoT & Digital Twin Specialist",
  },
];

const TECH_GROUPS = [...BASE_TECH_GROUPS, ...(CUSTOM_TECH_GROUPS || [])];

const BASE_FAQS = [
  {
    q: "What if I am in Class 10 and still undecided between PCM, PCB, Commerce, or Humanities?",
    a: "Choose the stream that keeps your TOP 2–3 clusters open rather than locking into a single job title at age 15. For example, PCM with Computer Science or Economics keeps Engineering, Data/AI, Design (B.Arch), Finance, Law, and Civil Services all open. Humanities with Economics/Maths keeps Law, Design, Teaching, Policy, and Management wide open.",
  },
  {
    q: "Does picking Biology (PCB) prevent me from entering Data or Technology later?",
    a: "No! Students from Biology often excel in Bioinformatics, Healthcare Data Analytics, Clinical Research, Public Health Epidemiology, and Biotechnology. However, pure engineering degrees (B.Tech CSE/ECE) typically require Class 12 Mathematics.",
  },
  {
    q: "What if two clusters scored close together in my Career Compass report?",
    a: "Close scores are a strength — many high-growth careers sit at the intersection of two clusters (for example: Tech + Design = UX Designer; Biology + Data = Bioinformatics Analyst; Law + Finance = Corporate Lawyer; Maths + Teaching = EdTech Educator).",
  },
];

const FAQS = [...BASE_FAQS, ...(CUSTOM_CAREER_FAQS || [])];

export default function CareerCompass() {
  const [view, setView] = useState("compass"); // 'compass' | 'explore' | 'tech'
  const [studentName, setStudentName] = useState("");
  const [stage, setStage] = useState("10");

  // Interests: key = `${clusterIdx}_${qIdx}` -> 0 | 1 | 2
  const [interests, setInterests] = useState({});
  // Reasoning: key = index -> optionIndex
  const [reasoning, setReasoning] = useState({});
  // Work style: key = index -> 0 | 1
  const [workStyle, setWorkStyle] = useState({});
  // Habits: key = index -> score (0..3)
  const [habits, setHabits] = useState({});
  // Selected values (max 3)
  const [values, setValues] = useState([]);

  const [ack, setAck] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [report, setReport] = useState(null);

  const toggleValue = (val) => {
    setValues((prev) => {
      if (prev.includes(val)) return prev.filter((x) => x !== val);
      if (prev.length >= 3) return prev;
      return [...prev, val];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const totalInterestQs = CLUSTERS.reduce((sum, c) => sum + c.interests.length, 0);
    if (
      Object.keys(interests).length < totalInterestQs ||
      Object.keys(reasoning).length < REASONING_QS.length ||
      Object.keys(workStyle).length < WORK_STYLE_QS.length ||
      Object.keys(habits).length < HABIT_QS.length
    ) {
      setErrorMsg("Please answer every question across all sections before generating your report.");
      return;
    }
    if (!ack) {
      setErrorMsg("Please tick the box confirming you understand these results are exploratory suggestions.");
      return;
    }

    setErrorMsg("");

    const reasoningScores = REASONING_QS.map((rq, idx) =>
      reasoning[idx] === rq.a ? 1 : 0
    );

    const ranked = CLUSTERS.map((c, idx) => {
      const interestVals = c.interests.map((_, j) => Number(interests[`${idx}_${j}`] ?? 0));
      const maxInt = Math.max(1, c.interests.length * 2);
      const interestRatio = interestVals.reduce((a, b) => a + b, 0) / maxInt;

      const rIndices = c.fitProfile?.reasoningIndices || [0, 1];
      const validIndices = rIndices.filter((ri) => ri < reasoningScores.length);
      const reasoningRatio = validIndices.length
        ? validIndices.reduce((s, ri) => s + reasoningScores[ri], 0) / validIndices.length
        : 0.5;

      const wsTarget = c.fitProfile?.workStyle || [0.5, 0.5, 0.5, 0.5];
      const workStyleRatio =
        1 -
        wsTarget.reduce(
          (sum, t, k) => sum + Math.abs(t - Number(workStyle[k] ?? 0.5)),
          0
        ) /
          4;

      const cValues = c.fitProfile?.values || [];
      const valuesRatio = values.length
        ? Math.min(
            1,
            values.filter((v) => cValues.includes(v)).length /
              Math.min(values.length, 2)
          )
        : 0.5;

      const pct = (n) => Math.round(n * 100);
      const fit = pct(
        (0.35 * interestRatio +
          0.25 * reasoningRatio +
          0.15 * workStyleRatio +
          0.15 * valuesRatio) /
          0.9
      );

      return {
        cluster: c,
        interestPct: pct(interestRatio),
        reasoningPct: pct(reasoningRatio),
        workStylePct: pct(workStyleRatio),
        valuesPct: pct(valuesRatio),
        fit,
      };
    }).sort((a, b) => b.fit - a.fit);

    const habitScore =
      HABIT_QS.reduce((sum, _, idx) => sum + Number(habits[idx] ?? 0), 0) /
      (3 * HABIT_QS.length);
    const habitLevel =
      habitScore >= 0.8
        ? "strong and reflective"
        : habitScore >= 0.5
        ? "developing steadily"
        : "at an early stage — small daily habits will help a lot";

    const allInterestSelections = CLUSTERS.flatMap((c, idx) =>
      c.interests.map((_, j) => interests[`${idx}_${j}`])
    );
    const allSameInterest = new Set(allInterestSelections).size === 1;
    const reasoningCorrect = reasoningScores.filter((x) => x === 1).length;

    const stageNextMap = {
      "8-9":
        "Use Classes 8–9 to try small projects and strengthen core Maths, Science & Language basics before Class 10 stream selection.",
      "10":
        "Compare the recommended Class 11–12 streams side-by-side with your parents and teachers so you keep your top 2–3 clusters open.",
      "12":
        "Shortlist degree programmes & official entrance exams allowed by your subjects, check NTA/university eligibility dates, and start mock practice.",
      change:
        "Pick one small 4-week project or foundational certificate in your top cluster to test day-to-day enjoyment before committing long term.",
    };

    setReport({
      name: studentName.trim(),
      stage,
      ranked,
      reasoningCorrect,
      reasoningTotal: REASONING_QS.length,
      habitLevel,
      allSameInterest,
      earlyEarningSelected: values.includes("Early earning"),
      nextStep: stageNextMap[stage] || stageNextMap["10"],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="cc-root">
      <main className="cc-main">
        <div className="cc-topbar cc-noprint">
          <div className="cc-topbar-links">
            <Link to="/students" className="cc-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/math-mastery" className="cc-back-link">
              Math Mastery
            </Link>
            <Link to="/science-mastery" className="cc-back-link">
              Science Mastery
            </Link>
          </div>
          <span className="cc-pill">Free Guidance · Classes 8–12 &amp; Beyond</span>
        </div>

        <h1>Career Compass</h1>
        <p className="cc-sub">
          Discover your strengths. Compare streams &amp; entrance routes. Plan your future with clarity.
        </p>

        <div className="cc-tabs cc-noprint">
          <button
            type="button"
            className={`cc-tab ${view === "compass" ? "on" : ""}`}
            onClick={() => setView("compass")}
          >
            Career Discovery Compass
          </button>
          <button
            type="button"
            className={`cc-tab ${view === "explore" ? "on" : ""}`}
            onClick={() => setView("explore")}
          >
            All {CLUSTERS.length} Career Streams &amp; Exams
          </button>
          <button
            type="button"
            className={`cc-tab ${view === "tech" ? "on" : ""}`}
            onClick={() => setView("tech")}
          >
            Data, AI &amp; Tech Explorer
          </button>
        </div>

        <p className="cc-note">
          <b>These are suggestions, not a final verdict.</b> Your interests, marks, circumstances and goals evolve with time. Discuss your options openly with parents, teachers or a school counsellor.
        </p>

        {view === "compass" && !report && (
          <form onSubmit={handleSubmit}>
            <section className="cc-section">
              <div className="cc-grid-2">
                <label className="cc-field-lbl">
                  Your name
                  <input
                    type="text"
                    aria-label="Your name"
                    placeholder="Enter student name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                  />
                </label>

                <label className="cc-field-lbl">
                  Your current stage
                  <select
                    aria-label="Your stage"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                  >
                    <option value="8-9">Classes 8–9 (Early Exploration)</option>
                    <option value="10">Class 10 (Choosing Stream)</option>
                    <option value="12">Class 12 or completed 12</option>
                    <option value="change">Graduate / Considering a career change</option>
                  </select>
                </label>
              </div>
            </section>

            <h2>1. What you enjoy</h2>
            {CLUSTERS.map((cluster, idx) =>
              cluster.interests.map((qText, j) => {
                const key = `${idx}_${j}`;
                return (
                  <fieldset key={key}>
                    <legend>{qText}</legend>
                    {[
                      [0, "Not really"],
                      [1, "Sometimes"],
                      [2, "Very much"],
                    ].map(([val, lbl]) => (
                      <label key={val} className="cc-opt-lbl">
                        <input
                          type="radio"
                          name={`i_${key}`}
                          checked={interests[key] === val}
                          onChange={() =>
                            setInterests((prev) => ({ ...prev, [key]: val }))
                          }
                        />
                        <span>{lbl}</span>
                      </label>
                    ))}
                  </fieldset>
                );
              })
            )}

            <h2>2. Short reasoning &amp; pattern check</h2>
            {REASONING_QS.map((rq, idx) => (
              <fieldset key={idx}>
                <legend>{rq.q}</legend>
                {rq.options.map((opt, k) => (
                  <label key={k} className="cc-opt-lbl">
                    <input
                      type="radio"
                      name={`r_${idx}`}
                      checked={reasoning[idx] === k}
                      onChange={() =>
                        setReasoning((prev) => ({ ...prev, [idx]: k }))
                      }
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </fieldset>
            ))}

            <h2>3. Your work style</h2>
            {WORK_STYLE_QS.map((wq, idx) => (
              <fieldset key={idx}>
                <legend>{wq[0]}</legend>
                {[1, 2].map((optIdx) => {
                  const val = optIdx - 1;
                  return (
                    <label key={val} className="cc-opt-lbl">
                      <input
                        type="radio"
                        name={`w_${idx}`}
                        checked={workStyle[idx] === val}
                        onChange={() =>
                          setWorkStyle((prev) => ({ ...prev, [idx]: val }))
                        }
                      />
                      <span>{wq[optIdx]}</span>
                    </label>
                  );
                })}
              </fieldset>
            ))}

            <h2>4. Study habits and setbacks</h2>
            {HABIT_QS.map((hq, idx) => (
              <fieldset key={idx}>
                <legend>{hq.q}</legend>
                {hq.options.map(([optText, scoreVal], optIdx) => (
                  <label key={optIdx} className="cc-opt-lbl">
                    <input
                      type="radio"
                      name={`h_${idx}`}
                      checked={habits[idx] === scoreVal && optIdx === hq.options.findIndex((o) => o[1] === scoreVal && o[0] === optText)}
                      onChange={() =>
                        setHabits((prev) => ({ ...prev, [idx]: scoreVal }))
                      }
                    />
                    <span>{optText}</span>
                  </label>
                ))}
              </fieldset>
            ))}

            <fieldset>
              <legend>5. What matters most to you? Choose up to 3 values.</legend>
              {VALUES_LIST.map((val) => (
                <label key={val} className="cc-opt-lbl">
                  <input
                    type="checkbox"
                    checked={values.includes(val)}
                    onChange={() => toggleValue(val)}
                  />
                  <span>{val}</span>
                </label>
              ))}
            </fieldset>

            <section className="cc-section">
              <label className="cc-opt-lbl">
                <input
                  type="checkbox"
                  checked={ack}
                  onChange={(e) => {
                    setAck(e.target.checked);
                    if (e.target.checked) setErrorMsg("");
                  }}
                />
                <span>
                  <b>I understand these results are exploratory suggestions, not a rigid prediction.</b>
                </span>
              </label>

              {errorMsg && (
                <p className="cc-msg" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="cc-row">
                <button type="submit" className="cc-btn">
                  Show my career roadmap &amp; suggestions →
                </button>
              </div>
            </section>
          </form>
        )}

        {view === "compass" && report && (
          <div>
            <section className="cc-section">
              <h2>
                {report.name
                  ? `${report.name}, areas & roadmaps to explore`
                  : "Your career areas & roadmaps to explore"}
              </h2>
              <p>
                <b>Reasoning check:</b> {report.reasoningCorrect} of {report.reasoningTotal} correct{" "}
                <span className="cc-soft">(a quick sample to explore patterns, not a fixed IQ score).</span>
              </p>
              <p>
                <b>Current study &amp; setback habits:</b> {report.habitLevel}.
              </p>
              {report.earlyEarningSelected && (
                <p className="cc-note">
                  You selected <b>Early earning</b>: compare shorter vocational, ITI, polytechnic, B.Sc/BBA, or skill-based routes alongside longer degrees.
                </p>
              )}
              {report.allSameInterest && (
                <p className="cc-note">
                  All your interest answers were identical, so treat these rankings with extra caution and discuss real-world subjects with teachers.
                </p>
              )}
              <p>
                <b>Recommended next step for your stage:</b> {report.nextStep}
              </p>
              <div className="cc-row cc-noprint">
                <button
                  type="button"
                  className="cc-btn"
                  onClick={() => window.print()}
                >
                  Print / Save PDF Roadmap
                </button>
                <button
                  type="button"
                  className="cc-btn-sec"
                  onClick={() => setReport(null)}
                >
                  Change my answers
                </button>
                <button
                  type="button"
                  className="cc-btn-sec"
                  onClick={() => setView("tech")}
                >
                  Explore Data &amp; AI Careers →
                </button>
              </div>
            </section>

            <h2>Top 3 Career Clusters &amp; Directional Action Plan</h2>
            {report.ranked.slice(0, 3).map((item, rankIdx) => {
              const c = item.cluster;
              return (
                <section key={c.id} className="cc-section">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <h3>
                      #{rankIdx + 1} · {c.name}
                    </h3>
                    <span className="cc-tag">Profile Match: {item.fit}%</span>
                  </div>

                  <div className="cc-meter-wrap" aria-label={`Fit ${item.fit}%`}>
                    <div className="cc-meter-fill" style={{ width: `${item.fit}%` }} />
                  </div>

                  <p style={{ fontSize: "14px", color: "var(--cc-soft)", margin: "0 0 8px" }}>
                    Interest {item.interestPct}% · Reasoning {item.reasoningPct}% · Work style {item.workStylePct}% · Values {item.valuesPct}%
                  </p>

                  <p>
                    <b>Careers worth exploring:</b> {c.worthExploring}
                  </p>
                  <p>
                    <b>Academic route:</b> {c.route}
                  </p>

                  <div className="cc-roadmap-box">
                    {(report.stage === "10" || report.stage === "8-9") && (
                      <>
                        <b>Streams to consider after Class 10:</b>
                        <ul>
                          {c.streamsAfter10.map((st, sIdx) => (
                            <li key={sIdx}>{st}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    <div style={{ marginTop: "8px" }}>
                      <b>Key Indian Entrance &amp; Scholarship Pathways:</b>
                      <div className="cc-chip-list">
                        {c.entranceExams.map((ex) => (
                          <span key={ex} className="cc-tag">
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>

                    <b>Actionable mini-steps you can start this month:</b>
                    <ul>
                      {c.miniProjects.map((mp, mIdx) => (
                        <li key={mIdx}>{mp}</li>
                      ))}
                    </ul>

                    {c.scaffoldersTool && (
                      <Link to={c.scaffoldersTool.to} className="cc-tool-link">
                        {c.scaffoldersTool.label}
                      </Link>
                    )}
                  </div>
                </section>
              );
            })}

            <section className="cc-section">
              <h3>Quick Reasoning Solution Review</h3>
              {REASONING_QS.map((rq, idx) => (
                <p key={idx} style={{ fontSize: "14.5px", margin: "6px 0" }}>
                  <b>Q{idx + 1}.</b> {rq.q} → <b>{rq.options[rq.a]}</b>{" "}
                  <span style={{ color: "var(--cc-soft)" }}>({rq.why})</span>
                </p>
              ))}
            </section>
          </div>
        )}

        {view === "explore" && (
          <>
            <h2>All {CLUSTERS.length} Career Clusters — Complete Indian Student Roadmap</h2>
            {CLUSTERS.map((c) => (
              <section key={c.id} className="cc-section">
                <h3>{c.name}</h3>
                <p>
                  <b>Careers:</b> {c.worthExploring}
                </p>
                <p>
                  <b>Eligibility &amp; Route:</b> {c.route}
                </p>
                <div className="cc-chip-list">
                  {c.entranceExams.map((ex) => (
                    <span key={ex} className="cc-tag">
                      {ex}
                    </span>
                  ))}
                </div>
                {c.scaffoldersTool && (
                  <Link to={c.scaffoldersTool.to} className="cc-tool-link">
                    {c.scaffoldersTool.label}
                  </Link>
                )}
              </section>
            ))}

            <h2>Student &amp; Parent Guidance FAQs</h2>
            <section className="cc-section">
              {FAQS.map((f, idx) => (
                <details key={idx} open={idx === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
          </>
        )}

        {(view === "tech" || (view === "compass" && report)) && (
          <div id="cc-data-explorer">
            <h2>Data, AI and technology careers</h2>
            <p>Working in technology does not always mean being a traditional software engineer.</p>
            <section className="cc-section">
              {TECH_GROUPS.map((grp) => (
                <details key={grp.title}>
                  <summary>{grp.title}</summary>
                  <p>{grp.roles}</p>
                </details>
              ))}
            </section>

            <h3>Compare common roles</h3>
            <div className="cc-wide">
              <table>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>What they do</th>
                    <th>Maths and coding</th>
                    <th>Usual entry</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Data Analyst</td>
                    <td>Finds patterns and builds reports for decisions</td>
                    <td>Basic statistics; SQL, some Python</td>
                    <td>Graduation plus Excel, SQL, Power BI or Tableau projects</td>
                  </tr>
                  <tr>
                    <td>Business Analyst</td>
                    <td>Studies business problems and writes requirements</td>
                    <td>Light to moderate; coding often optional</td>
                    <td>Graduation, process and communication skills</td>
                  </tr>
                  <tr>
                    <td>Data Scientist</td>
                    <td>Builds and tests predictive models</td>
                    <td>Strong statistics and programming</td>
                    <td>Quantitative degree or strong portfolio; sometimes postgraduate</td>
                  </tr>
                  <tr>
                    <td>Data Engineer</td>
                    <td>Builds pipelines that move and store data</td>
                    <td>Strong SQL, programming, databases</td>
                    <td>Computing background or equivalent skills</td>
                  </tr>
                  <tr>
                    <td>Data Architect</td>
                    <td>Designs how an organisation's data is structured and secured</td>
                    <td>Deep systems and database knowledge</td>
                    <td>Usually after years in data or software roles</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>Routes by school background</h3>
            <section className="cc-section">
              <ul>
                <li><b>Science with Maths:</b> analytics, data science, AI, engineering, actuarial work.</li>
                <li><b>Science with Biology:</b> bioinformatics, healthcare and public health analytics.</li>
                <li><b>Commerce:</b> business, finance, risk and reporting analytics (Mathematics keeps more options open).</li>
                <li><b>Humanities:</b> policy research, market research, behavioural &amp; business analysis.</li>
              </ul>

              <h3>A starting sequence for data analysis</h3>
              <ol>
                <li>Excel / Google Sheets and basic statistics</li>
                <li>SQL</li>
                <li>Power BI or Tableau</li>
                <li>Python or R</li>
                <li>Portfolio projects (such as a student performance or sales dashboard), then internships</li>
              </ol>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
