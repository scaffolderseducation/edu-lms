import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { generatePaperFromBlueprint } from "../utils/mathBlueprintEngine";
import { buildDocumentWatermarkHtml } from "../utils/printWatermark";
import { promptOptionalEmailBeforeStart } from "../utils/learnerSession";
import "./MathBlueprintGenerator.css";

const DIFFS = ["Easy", "Moderate", "Difficult"];
const SEC_LETTERS = ["A", "B", "C", "D", "E", "F"];

const QUESTION_TYPES = [
  "MCQ",
  "Multiple Select",
  "Fill in the Blanks",
  "True or False",
  "Match the Following",
  "Assertion and Reasoning",
  "Very Short Answer",
  "Short Answer",
  "Long Answer",
  "Case Study",
  "Competency-Based",
  "Application-Based",
  "HOTS",
  "Numerical",
  "Proof",
  "Diagram-Based",
  "Construction",
  "Word Problem",
  "Source-Based",
];

const EXAM_NAMES = [
  "Periodic Test",
  "Unit Test",
  "Test 1",
  "Test 2",
  "Test 3",
  "Term 1",
  "Term 2",
  "Term 3",
  "Half-Yearly Examination",
  "Annual Examination",
  "Pre-Board Examination",
  "Revision Test",
  "Practice Examination",
  "Custom Examination",
];

const BOARDS = [
  "CBSE",
  "ICSE",
  "ISC",
  "IGCSE",
  "State Board",
  "IB",
  "Other / Custom",
];

const STATES = [
  "Telangana",
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
];

const CBSE_CHAPTERS = {
  "6": "Patterns in Mathematics|Number sequences,Shape patterns;Lines and Angles|Rays and line segments,Types of angles,Measuring angles;Number Play|Palindromes,Number patterns,Estimation;Data Handling and Presentation|Pictographs,Bar graphs;Prime Time|Factors and multiples,Primes,Divisibility tests;Perimeter and Area|Perimeter,Area;Fractions|Equivalent fractions,Comparison,Addition and subtraction;Playing with Constructions|Circles,Squares and rectangles;Symmetry|Line symmetry,Rotational symmetry;The Other Side of Zero|Integers,Addition and subtraction of integers",
  "7": "Large Numbers Around Us|Place value,Estimation;Arithmetic Expressions|Terms,Brackets;A Peek Beyond the Point|Decimals,Addition and subtraction of decimals;Expressions using Letter-Numbers|Algebraic expressions,Simplification;Parallel and Intersecting Lines|Vertically opposite angles,Transversals;Number Play|Parity,Cryptarithms;A Tale of Three Intersecting Lines|Triangle construction,Angle sum,Altitudes;Working with Fractions|Multiplication,Division;Geometric Twins|Congruence;Operations with Integers|Multiplication,Division;Finding Common Ground|HCF,LCM;Another Peek Beyond the Point|Decimal multiplication,Decimal division;Connecting the Dots|Mean and median,Graphs;Constructions and Tilings|Bisectors,Tiling;Finding the Unknown|Simple equations",
  "8": "A Square and A Cube|Squares and square roots,Cubes and cube roots;Power Play|Exponents,Standard form;A Story of Numbers|Number systems,Place value;Quadrilaterals|Parallelograms,Special quadrilaterals;Number Play|Divisibility,Digit puzzles;We Distribute, Yet Things Multiply|Distributive property,Identities;Proportional Reasoning-1|Ratios,Direct proportion;Fractions in Disguise|Percentages,Profit and loss,Interest;The Baudhayana-Pythagoras Theorem|Theorem,Applications;Proportional Reasoning-2|Inverse proportion,Sharing in ratios;Exploring Some Geometric Themes|Fractals,Views of solids;Tales by Dots and Lines|Mean and median,Line graphs;Algebra Play|Algebraic puzzles,Equations;Area|Triangles,Quadrilaterals",
  "9": "Orienting Yourself: The Use of Coordinates|Cartesian plane,Distance;Introduction to Linear Polynomials|Linear patterns,Graphs;The World of Numbers|Rational numbers,Irrational numbers;Exploring Algebraic Identities|Identities,Factorisation;I’m Up and Down, and Round and Round|Circles,Chords and arcs;Measuring Space: Perimeter and Area|Perimeter,Area;The Mathematics of Maybe: Introduction to Probability|Experiments,Events;Predicting What Comes Next? Exploring Sequences and Progressions|AP,GP;Propositions and their Converses|Statements,Converses;How Quantities Combine: Understanding Data|Averages,Data displays;The World of Algorithms|Steps,Flow of logic;Quadrilaterals|Parallelograms,Midpoint theorem;Two Variables, One Line|Linear equations,Graphs;Math of Space: Surface Area and Volume|Surface area,Volume",
  "10": "Real Numbers|Fundamental Theorem of Arithmetic,Irrationality;Polynomials|Zeroes,Coefficient relations;Pair of Linear Equations in Two Variables|Graphical method,Substitution,Elimination;Quadratic Equations|Factorisation,Quadratic formula,Nature of roots;Arithmetic Progressions|nth term,Sum of n terms;Triangles|Similarity,Basic Proportionality Theorem;Coordinate Geometry|Distance formula,Section formula;Introduction to Trigonometry|Ratios,Identities;Some Applications of Trigonometry|Heights and distances;Circles|Tangents;Areas Related to Circles|Sectors,Segments;Surface Areas and Volumes|Combined solids;Statistics|Mean,Median,Mode;Probability|Simple events",
  "11": "Sets|Operations,Venn diagrams;Relations and Functions|Domain and range;Trigonometric Functions|Identities,Graphs;Complex Numbers and Quadratic Equations|Algebra,Argand plane;Linear Inequalities|One variable;Permutations and Combinations|Counting,nPr and nCr;Binomial Theorem|Expansion;Sequences and Series|GP,Means;Straight Lines|Slope,Equations;Conic Sections|Circle,Parabola,Ellipse,Hyperbola;Introduction to Three Dimensional Geometry|Distance formula;Limits and Derivatives|Limits,Derivatives;Statistics|Mean deviation,Variance;Probability|Events,Axioms",
  "12": "Relations and Functions|Types of relations,Functions;Inverse Trigonometric Functions|Principal values;Matrices|Operations,Transpose;Determinants|Minors,Inverse,Linear systems;Continuity and Differentiability|Chain rule,Logarithmic differentiation;Application of Derivatives|Rate of change,Maxima and minima;Integrals|Indefinite,Definite;Application of Integrals|Area under curves;Differential Equations|Separable,Linear;Vector Algebra|Dot product,Cross product;Three Dimensional Geometry|Lines,Shortest distance;Linear Programming|Graphical method;Probability|Conditional probability,Bayes theorem",
};

const ALL_TOPICS = {
  "2": "Numbers|Counting,Place value,Comparison;Addition|Without and with carrying;Subtraction|Without and with borrowing;Multiplication|Repeated addition,Tables;Division|Equal sharing;Shapes|2D shapes,3D shapes;Patterns|Number and shape patterns;Measurement|Length,Weight,Capacity;Time|Clock,Calendar;Money|Coins and notes;Data Handling|Pictographs",
  "5": "Numbers|Place value,Comparison,Rounding,Roman numerals;Four Operations|Addition,Subtraction,Multiplication,Division,Word problems;Factors and Multiples|Factors,Multiples,LCM,HCF;Fractions|Types,Equivalent fractions,Operations;Decimals|Place value,Operations;Geometry|Lines and angles,Shapes,Symmetry;Measurement|Length,Mass,Capacity;Time and Money|Time,Money;Perimeter and Area|Perimeter,Area;Patterns|Number patterns;Data Handling|Pictographs,Bar graphs",
  "8": "Number System|Natural and whole numbers,Integers,Rational numbers;Factors and Multiples|Primes,HCF,LCM,Divisibility;Fractions and Decimals|Operations,Conversions;Squares, Cubes and Roots|Squares,Cubes,Roots;Exponents and Powers|Laws of exponents,Standard form;Algebraic Expressions|Terms,Operations,Identities;Factorisation|Common factors,Identities;Linear Equations|One variable,Word problems;Ratio and Proportion|Ratio,Direct and inverse proportion,Unitary method;Percentage and Applications|Percentage,Profit and loss,Simple and compound interest;Lines and Angles|Angle pairs,Parallel lines;Triangles and Quadrilaterals|Properties,Congruence,Pythagoras theorem;Practical Geometry and Symmetry|Constructions,Symmetry,Solid shapes;Mensuration|Perimeter,Area,Surface area,Volume;Data Handling|Mean, median and mode,Graphs;Probability|Simple events",
  "10": "Number System|Real numbers,Irrational numbers;Polynomials|Zeroes,Identities,Factorisation;Linear Equations|Two variables,Graphs;Quadratic Equations|Roots,Formula;Progressions|AP,GP;Coordinate Geometry|Distance,Section formula;Geometry|Triangles,Quadrilaterals,Circles,Constructions;Trigonometry|Ratios,Identities,Heights and distances;Mensuration|Areas,Surface areas,Volumes;Commercial Mathematics|Tax,Banking,Shares;Statistics|Mean,Median,Mode;Probability|Simple events",
  "12": "Sets, Relations and Functions|Sets,Relations,Functions;Algebra|Complex numbers,Permutations and combinations,Binomial theorem,Sequences;Matrices and Determinants|Operations,Inverse;Trigonometry|Functions,Inverse functions;Coordinate Geometry|Straight lines,Conics;Calculus|Limits,Differentiation,Integration,Differential equations;Vectors and 3D Geometry|Vectors,Lines and planes;Linear Programming|Graphical method;Statistics and Probability|Dispersion,Conditional probability",
};

function parseChapterString(rawStr) {
  return (rawStr || "")
    .split(";")
    .filter(Boolean)
    .map((entry) => {
      const [name, topicsRaw] = entry.split("|");
      return {
        name: String(name),
        topics: (topicsRaw || "")
          .replace("Mean, median and mode", "Mean median and mode")
          .split(",")
          .filter(Boolean),
        sel: [],
        w: 2,
        on: false,
      };
    });
}

function getInitialChapters(clsNum, mode, board) {
  const list =
    mode === "c"
      ? board === "CBSE"
        ? CBSE_CHAPTERS[String(clsNum)]
        : ""
      : ALL_TOPICS[String([2, 5, 8, 10, 12].find((x) => clsNum <= x))];
  return parseChapterString(list);
}

const DEFAULT_REVIEW_WARNING =
  "⚠️ Teacher Review Notice: Please check all questions, answers, and marking schemes carefully before classroom or exam use, as automated/AI-generated content can make mistakes. (Edit or clear this text to remove it before downloading or printing.)";

function MathBlueprintGenerator() {
  const [school, setSchool] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [exam, setExam] = useState("Periodic Test");
  const [customExam, setCustomExam] = useState("");
  const [session, setSession] = useState("2026-27");
  const [cls, setCls] = useState(8);
  const [board, setBoard] = useState("CBSE");
  const [stateName, setStateName] = useState("");
  const [marks, setMarks] = useState(40);
  const [dur, setDur] = useState("1.5 hours");
  const [font, setFont] = useState("Times New Roman");
  const [fontSize, setFontSize] = useState(12);
  const [examDate, setExamDate] = useState("");
  const [borderStyle, setBorderStyle] = useState("");

  const [mode, setMode] = useState("t");
  const [chs, setChs] = useState(() => getInitialChapters(8, "t", "CBSE"));
  const [newTopicName, setNewTopicName] = useState("");
  const [newSubtopics, setNewSubtopics] = useState("");
  const [instr, setInstr] = useState(
    "All questions are compulsory.\nShow your working clearly.\nCalculators are not allowed."
  );

  const [secs, setSecs] = useState([
    { sec: "A", t: "MCQ", n: 8, k: 1, c: 0 },
    { sec: "A", t: "Assertion and Reasoning", n: 2, k: 1, c: 0 },
    { sec: "B", t: "Short Answer", n: 5, k: 2, c: 1 },
    { sec: "C", t: "Long Answer", n: 4, k: 5, c: 1 },
  ]);
  const [diffPct, setDiffPct] = useState({ e: 30, m: 50, d: 20 });

  const [plan, setPlan] = useState([]);
  const [bpVisible, setBpVisible] = useState(false);
  const [paperVisible, setPaperVisible] = useState(false);
  const [reviewWarning, setReviewWarning] = useState(DEFAULT_REVIEW_WARNING);
  const [status, setStatus] = useState({ text: "", bad: false });

  const markStale = () => {
    setBpVisible(false);
    setPaperVisible(false);
  };

  const reloadChapters = (nextCls, nextMode, nextBoard) => {
    setChs(getInitialChapters(nextCls, nextMode, nextBoard));
    markStale();
  };

  const selectedChapters = useMemo(
    () =>
      chs
        .filter((c) => c.on)
        .map((c) => ({
          name: c.name,
          w: c.w,
          topics: c.sel.length ? c.sel : c.topics,
        })),
    [chs]
  );

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    setLogoDataUrl("");
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleAddChapter = () => {
    const trimmed = newTopicName.trim();
    if (!trimmed) {
      setStatus({ text: "Type a topic name first.", bad: true });
      return;
    }
    const subs = newSubtopics
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setChs((prev) => [
      ...prev,
      { name: trimmed, topics: subs, sel: [], w: 2, on: true },
    ]);
    setNewTopicName("");
    setNewSubtopics("");
    markStale();
    setStatus({ text: `Added topic "${trimmed}".`, bad: false });
  };

  const handleGenerateBlueprint = () => {
    if (!selectedChapters.length) {
      setStatus({ text: "Tick or add at least one topic.", bad: true });
      return;
    }
    const sortedSecs = [...secs].sort((a, b) => a.sec.localeCompare(b.sec));
    setSecs(sortedSecs);

    const total = sortedSecs.reduce((acc, s) => acc + s.n * s.k, 0);
    const max = Number(marks);
    if (Math.abs(total - max) > 0.001) {
      setStatus({
        text: `Sections add up to ${total} marks, but maximum marks is ${max}. ${
          total < max ? "Add" : "Remove"
        } ${Math.abs(max - total)} marks.`,
        bad: true,
      });
      return;
    }

    const pctSum =
      Number(diffPct.e) + Number(diffPct.m) + Number(diffPct.d);
    if (pctSum !== 100) {
      setStatus({
        text: "Easy, Moderate and Difficult must add up to 100%.",
        bad: true,
      });
      return;
    }

    if (sortedSecs.some((s) => s.c > s.n || !Number.isInteger(s.n))) {
      setStatus({
        text: "Check the question counts and OR choices.",
        bad: true,
      });
      return;
    }

    const nextPlan = [];
    sortedSecs.forEach((s, i) => {
      for (let j = 0; j < s.n; j++) {
        nextPlan.push({ s: i, k: s.k, or: j >= s.n - s.c });
      }
    });

    const W = selectedChapters.reduce((acc, c) => acc + c.w, 0);
    const got = selectedChapters.map(() => 0);

    [...nextPlan]
      .sort((a, b) => b.k - a.k)
      .forEach((q) => {
        let best = 0;
        selectedChapters.forEach((c, i) => {
          if (
            (c.w / W) * max - got[i] >
            (selectedChapters[best].w / W) * max - got[best]
          ) {
            best = i;
          }
        });
        q.ch = selectedChapters[best].name;
        got[best] += q.k;
      });

    let used = 0;
    nextPlan.forEach((q) => {
      const mid = ((used + q.k / 2) / max) * 100;
      q.d =
        DIFFS[
          mid < Number(diffPct.e)
            ? 0
            : mid < Number(diffPct.e) + Number(diffPct.m)
            ? 1
            : 2
        ];
      used += q.k;
    });

    setPlan(nextPlan);
    setBpVisible(true);
    setPaperVisible(false);
    setStatus({
      text: "Blueprint ready. Change any chapter or difficulty, then approve.",
      bad: false,
    });
  };

  const summaryRows = useMemo(() => {
    if (!plan.length) return [];
    const header = [
      "Topic",
      ...secs.map((s) => `${s.sec}: ${s.t}`),
      "Total marks",
    ];
    const rows = selectedChapters.map((c) => {
      const vals = secs.map((_, i) =>
        plan
          .filter((q) => q.ch === c.name && q.s === i)
          .reduce((acc, q) => acc + q.k, 0)
      );
      return [c.name, ...vals, vals.reduce((a, b) => a + b, 0)];
    });
    const totals = secs.map((s) => s.n * s.k);
    rows.push(["Total", ...totals, totals.reduce((a, b) => a + b, 0)]);
    return [header, ...rows];
  }, [plan, secs, selectedChapters]);

  const diffSummaryText = useMemo(() => {
    if (!plan.length) return "";
    return DIFFS.map(
      (d) =>
        `${d}: ${plan
          .filter((q) => q.d === d)
          .reduce((acc, q) => acc + q.k, 0)} marks`
    ).join(", ");
  }, [plan]);

  const missingChapters = useMemo(
    () =>
      selectedChapters
        .filter((c) => !plan.some((q) => q.ch === c.name))
        .map((c) => c.name),
    [selectedChapters, plan]
  );

  const handleGeneratePaper = () => {
    promptOptionalEmailBeforeStart("Math Blueprint Paper Generator", () => {
      const generatedPlan = generatePaperFromBlueprint(
        plan,
        secs,
        selectedChapters,
        Number(cls)
      );
      setPlan(generatedPlan);
      setPaperVisible(true);
      setStatus({
        text: "Paper ready. Read every question and answer before using it.",
        bad: false,
      });
    });
  };

  const downloadWordDoc = (kind) => {
    const esc = (s) =>
      String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");

    const title =
      exam === "Custom Examination" && customExam.trim()
        ? customExam.trim()
        : exam;
    const suffix =
      kind === "q"
        ? ""
        : kind === "a"
        ? " - Answer Key"
        : kind === "s"
        ? " - Marking Scheme"
        : " - Blueprint";

    const borderCss =
      borderStyle === "single"
        ? "border: 1px solid #000; padding: 18px;"
        : borderStyle === "double"
        ? "border: 4px double #000; padding: 18px;"
        : borderStyle === "thick"
        ? "border: 3px solid #000; padding: 18px;"
        : "";

    let bodyHtml = "";
    if (kind === "b") {
      bodyHtml += `<table>${summaryRows
        .map(
          (row, rIdx) =>
            `<tr>${row
              .map((cell) =>
                rIdx === 0 ? `<th>${esc(cell)}</th>` : `<td>${esc(cell)}</td>`
              )
              .join("")}</tr>`
        )
        .join("")}</table><p><b>Difficulty split:</b> ${esc(
        diffSummaryText
      )}</p><table><tr><th>Q</th><th>Section</th><th>Marks</th><th>Topic</th><th>Difficulty</th></tr>${plan
        .map(
          (q, i) =>
            `<tr><td>${i + 1}</td><td>${esc(secs[q.s]?.sec)}</td><td>${
              q.k
            }</td><td>${esc(q.ch)}</td><td>${esc(q.d)}</td></tr>`
        )
        .join("")}</table>`;
    } else {
      if (kind === "q") {
        bodyHtml += `<p><b>General instructions</b><br/>${esc(instr)}</p><hr/>`;
      }
      plan.forEach((q, i) => {
        const row = secs[q.s];
        const prev = i ? secs[plan[i - 1].s] : null;
        const group = secs.filter((x) => x.sec === row.sec);
        if (prev?.sec !== row.sec) {
          bodyHtml += `<h3 style="text-align:center;">SECTION ${esc(
            row.sec
          )}: ${esc(group.map((x) => x.t).join(" and "))} (${group.reduce(
            (a, x) => a + x.n * x.k,
            0
          )} marks)</h3>`;
        }
        if (group.length > 1 && prev !== row) {
          bodyHtml += `<p><b>${esc(row.t)} (${row.n} × ${row.k} = ${
            row.n * row.k
          } marks)</b></p>`;
        }
        const contentText =
          kind === "q" ? q.text : kind === "a" ? q.answer : q.marking;
        bodyHtml += `<p><b>${i + 1}.</b> ${esc(contentText)} <span style="float:right;"><b>[${
          q.k
        } marks]</b></span></p>`;
      });
    }

    const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${esc(title + suffix)}</title>
    <style>
      body { font-family: "${font}", serif; font-size: ${fontSize}pt; color: #000; ${borderCss} }
      h2, p.center { text-align: center; margin: 4px 0; }
      table { width: 100%; border-collapse: collapse; margin: 12px 0; }
      th, td { border: 1px solid #333; padding: 6px; text-align: left; }
    </style>
    </head>
    <body>
      ${
        logoDataUrl
          ? `<p class="center"><img src="${logoDataUrl}" style="max-height:70px;" /></p>`
          : `<p class="center">[School logo]</p>`
      }
      <h2>${esc(school || "[School name]")}</h2>
      <p class="center"><b>${esc(title + suffix)} (${esc(session)})</b></p>
      <p class="center">Class: ${cls} &nbsp;&nbsp; Subject: Mathematics &nbsp;&nbsp; Board: ${esc(
      board
    )} ${esc(stateName)}</p>
      <p class="center">Maximum marks: ${marks} &nbsp;&nbsp; Duration: ${esc(dur)}${
      examDate ? ` &nbsp;&nbsp; Date: ${esc(examDate)}` : ""
    }</p>
      ${
        reviewWarning.trim()
          ? `<div style="background:#fff3e0;border-left:4px solid #b45309;padding:8px 12px;margin:10px 0;font-size:0.92em;">${esc(
              reviewWarning.trim()
            )}</div>`
          : ""
      }
      <hr/>
      ${bodyHtml}
      ${buildDocumentWatermarkHtml("Mathematics Examination Paper")}
    </body>
    </html>`;

    const filenames = {
      q: "question-paper.doc",
      a: "answer-key.doc",
      b: "blueprint.doc",
      s: "marking-scheme.doc",
    };

    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filenames[kind];
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus({ text: `Saved ${filenames[kind]}.`, bad: false });
  };

  return (
    <div className="mbg-root">
      <main className="mbg-main">
        <div className="mbg-topbar mbg-noprint">
          <Link to="/teachers" className="mbg-back-link">
            ← Back to Teacher Portal
          </Link>
          <span className="mbg-free-pill">Free Teacher Exam Tool</span>
        </div>

        <h1>Mathematics Blueprint &amp; Question Paper Generator</h1>

        {/* EXAMINATION DETAILS */}
        <section className="mbg-sec">
          <h2>Examination details</h2>
          <div className="mbg-g">
            <label>
              School name
              <input
                value={school}
                onChange={(e) => setSchool(e.target.value)}
              />
            </label>
            <label>
              School logo
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
              />
            </label>
            <label>
              Examination
              <select
                value={exam}
                onChange={(e) => setExam(e.target.value)}
              >
                {EXAM_NAMES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Custom exam name
              <input
                value={customExam}
                onChange={(e) => setCustomExam(e.target.value)}
              />
            </label>
            <label>
              Academic session
              <input
                value={session}
                onChange={(e) => setSession(e.target.value)}
              />
            </label>
            <label>
              Class
              <select
                value={cls}
                onChange={(e) => {
                  const nextCls = Number(e.target.value);
                  setCls(nextCls);
                  reloadChapters(nextCls, mode, board);
                }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Board
              <select
                value={board}
                onChange={(e) => {
                  const nextBoard = e.target.value;
                  setBoard(nextBoard);
                  if (nextBoard !== "State Board") setStateName("");
                  reloadChapters(cls, mode, nextBoard);
                }}
              >
                {BOARDS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              State (for State Board)
              <select
                disabled={board !== "State Board"}
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value);
                  markStale();
                }}
              >
                <option value="">Choose state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Maximum marks
              <input
                type="number"
                min={1}
                value={marks}
                onChange={(e) => {
                  setMarks(Number(e.target.value));
                  markStale();
                }}
              />
            </label>
            <label>
              Duration
              <select value={dur} onChange={(e) => setDur(e.target.value)}>
                {["1 hour", "1.5 hours", "2 hours", "2.5 hours", "3 hours"].map(
                  (d) => (
                    <option key={d}>{d}</option>
                  )
                )}
              </select>
            </label>
            <label>
              Font
              <select value={font} onChange={(e) => setFont(e.target.value)}>
                {[
                  "Times New Roman",
                  "Arial",
                  "Calibri",
                  "Cambria",
                  "Georgia",
                  "Verdana",
                ].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Font size
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              >
                {[10, 11, 12, 13, 14, 16].map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date (optional)
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </label>
            <label>
              Page border
              <select
                value={borderStyle}
                onChange={(e) => setBorderStyle(e.target.value)}
              >
                <option value="">No border</option>
                <option value="single">Single line</option>
                <option value="double">Double line</option>
                <option value="thick">Thick line</option>
              </select>
            </label>
          </div>

          <h2 style={{ marginTop: "16px" }}>Topics</h2>
          <label>
            Choose by
            <select
              value={mode}
              onChange={(e) => {
                const nextMode = e.target.value;
                setMode(nextMode);
                reloadChapters(cls, nextMode, board);
              }}
            >
              <option value="t">Topics (all boards)</option>
              <option value="c">
                Textbook chapters (CBSE Classes 6 to 12)
              </option>
            </select>
          </label>
          <p>
            Tick topics, set weightage, and open “Subtopics” to narrow them. No
            ticked subtopic means the whole topic. Check against your school
            syllabus.
          </p>

          <div>
            {chs.length === 0 ? (
              <p>
                Textbook chapters are available only for CBSE Classes 6 to 12.
                Choose Topics instead.
              </p>
            ) : (
              chs.map((c, i) => (
                <div key={`${c.name}-${i}`} className="mbg-ch-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={c.on}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setChs((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, on: checked } : item
                          )
                        );
                        markStale();
                      }}
                    />
                    {c.name}
                  </label>
                  <select
                    aria-label={`Weightage for ${c.name}`}
                    value={c.w}
                    onChange={(e) => {
                      const w = Number(e.target.value);
                      setChs((prev) =>
                        prev.map((item, idx) =>
                          idx === i ? { ...item, w } : item
                        )
                      );
                      markStale();
                    }}
                  >
                    <option value={1}>Weightage: Low</option>
                    <option value={2}>Weightage: Normal</option>
                    <option value={3}>Weightage: High</option>
                    <option value={4}>Weightage: Very high</option>
                  </select>
                  {c.topics.length > 0 && (
                    <details style={{ marginTop: "4px" }}>
                      <summary style={{ cursor: "pointer" }}>Subtopics</summary>
                      {c.topics.map((t) => (
                        <label key={t} style={{ marginLeft: "14px" }}>
                          <input
                            type="checkbox"
                            checked={c.sel.includes(t)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setChs((prev) =>
                                prev.map((item, idx) => {
                                  if (idx !== i) return item;
                                  const sel = checked
                                    ? [...item.sel, t]
                                    : item.sel.filter((x) => x !== t);
                                  return { ...item, sel };
                                })
                              );
                              markStale();
                            }}
                          />
                          {t}
                        </label>
                      ))}
                    </details>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="mbg-g" style={{ marginTop: "10px" }}>
            <label>
              Add your own topic
              <input
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
              />
            </label>
            <label>
              Its subtopics, separated by commas
              <input
                value={newSubtopics}
                onChange={(e) => setNewSubtopics(e.target.value)}
              />
            </label>
          </div>
          <button type="button" onClick={handleAddChapter}>
            Add topic
          </button>

          <label style={{ marginTop: "12px" }}>
            General instructions (edit as you like)
            <textarea
              rows={3}
              value={instr}
              onChange={(e) => setInstr(e.target.value)}
            />
          </label>
        </section>

        {/* SECTIONS */}
        <section className="mbg-sec">
          <h2>Sections</h2>
          <p>
            To club two question types, give both rows the same section letter.
          </p>
          <div className="mbg-x">
            <table>
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Question type</th>
                  <th>Questions</th>
                  <th>Marks each</th>
                  <th>With OR choice</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {secs.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <select
                        value={s.sec}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSecs((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, sec: val } : row
                            )
                          );
                          markStale();
                        }}
                      >
                        {SEC_LETTERS.map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        value={s.t}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSecs((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, t: val } : row
                            )
                          );
                          markStale();
                        }}
                      >
                        {QUESTION_TYPES.map((qt) => (
                          <option key={qt}>{qt}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={s.n}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setSecs((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, n: val } : row
                            )
                          );
                          markStale();
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={s.k}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setSecs((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, k: val } : row
                            )
                          );
                          markStale();
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={s.c}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setSecs((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, c: val } : row
                            )
                          );
                          markStale();
                        }}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="mbg-sec-btn"
                        onClick={() => {
                          setSecs((prev) => prev.filter((_, idx) => idx !== i));
                          markStale();
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="mbg-sec-btn"
            onClick={() => {
              setSecs((prev) => [
                ...prev,
                {
                  sec: prev[prev.length - 1]?.sec || "A",
                  t: "Very Short Answer",
                  n: 1,
                  k: 2,
                  c: 0,
                },
              ]);
              markStale();
            }}
          >
            Add question type
          </button>

          <div className="mbg-g" style={{ marginTop: "12px" }}>
            <label>
              Easy %
              <input
                type="number"
                value={diffPct.e}
                onChange={(e) => {
                  setDiffPct((p) => ({ ...p, e: Number(e.target.value) }));
                  markStale();
                }}
              />
            </label>
            <label>
              Moderate %
              <input
                type="number"
                value={diffPct.m}
                onChange={(e) => {
                  setDiffPct((p) => ({ ...p, m: Number(e.target.value) }));
                  markStale();
                }}
              />
            </label>
            <label>
              Difficult %
              <input
                type="number"
                value={diffPct.d}
                onChange={(e) => {
                  setDiffPct((p) => ({ ...p, d: Number(e.target.value) }));
                  markStale();
                }}
              />
            </label>
          </div>

          <button type="button" onClick={handleGenerateBlueprint}>
            Generate blueprint
          </button>
        </section>

        {/* BLUEPRINT */}
        {bpVisible && (
          <section className="mbg-sec">
            <h2>Blueprint</h2>
            <div className="mbg-x">
              <table>
                <tbody>
                  {summaryRows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) =>
                        rIdx === 0 ? (
                          <th key={cIdx}>{cell}</th>
                        ) : (
                          <td key={cIdx}>{cell}</td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p />
              <table>
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Marks</th>
                    <th>Topic</th>
                    <th>Difficulty</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.map((q, i) => (
                    <tr key={i}>
                      <td>
                        {i + 1} ({secs[q.s]?.sec}){q.or ? " with OR" : ""}
                      </td>
                      <td>{q.k}</td>
                      <td>
                        <select
                          value={q.ch}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPlan((prev) =>
                              prev.map((item, idx) =>
                                idx === i ? { ...item, ch: val } : item
                              )
                            );
                            setPaperVisible(false);
                          }}
                        >
                          {selectedChapters.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          value={q.d}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPlan((prev) =>
                              prev.map((item, idx) =>
                                idx === i ? { ...item, d: val } : item
                              )
                            );
                            setPaperVisible(false);
                          }}
                        >
                          {DIFFS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>
              {diffSummaryText}
              {missingChapters.length > 0
                ? `. No questions from: ${missingChapters.join(", ")}`
                : ""}
            </p>

            <button type="button" onClick={handleGeneratePaper}>
              Approve blueprint and generate question paper
            </button>
            <button
              type="button"
              className="mbg-sec-btn"
              onClick={() => downloadWordDoc("b")}
            >
              Download blueprint (.doc)
            </button>
          </section>
        )}

        {/* GENERATED QUESTION PAPER */}
        {paperVisible && (
          <section className="mbg-sec">
            <h2>Question paper</h2>
            <div
              className="mbg-noprint"
              style={{
                background: "#fff3e0",
                borderLeft: "4px solid #b45309",
                padding: "10px 12px",
                borderRadius: "4px",
                marginBottom: "14px",
              }}
            >
              <label>
                Paper review warning (editable — clear text to remove from downloaded/printed papers)
                <textarea
                  rows={2}
                  value={reviewWarning}
                  onChange={(e) => setReviewWarning(e.target.value)}
                />
              </label>
            </div>
            {reviewWarning.trim() && (
              <p
                style={{
                  background: "#fff3e0",
                  borderLeft: "4px solid #b45309",
                  padding: "8px 12px",
                  marginBottom: "14px",
                }}
              >
                {reviewWarning.trim()}
              </p>
            )}
            <div style={{ fontFamily: font }}>
              {plan.map((q, i) => (
                <div key={i} style={{ marginBottom: "14px" }}>
                  <p>
                    <b>Question {i + 1}</b>, Section {secs[q.s]?.sec}, {q.k}{" "}
                    marks
                  </p>
                  {q.flag && <p className="mbg-bad">Please check: {q.flag}</p>}
                  <label>
                    Question
                    <textarea
                      rows={4}
                      value={q.text || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlan((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, text: val } : item
                          )
                        );
                      }}
                    />
                  </label>
                  <label>
                    Answer and marking
                    <textarea
                      rows={3}
                      value={q.answer || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlan((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, answer: val } : item
                          )
                        );
                      }}
                    />
                  </label>
                  <label>
                    Marking scheme
                    <textarea
                      rows={2}
                      value={q.marking || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlan((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, marking: val } : item
                          )
                        );
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>

            <div className="mbg-noprint">
              <button type="button" onClick={() => downloadWordDoc("q")}>
                Download question paper (.doc)
              </button>
              <button type="button" onClick={() => downloadWordDoc("a")}>
                Download answer key (.doc)
              </button>
              <button type="button" onClick={() => downloadWordDoc("s")}>
                Download marking scheme (.doc)
              </button>
              <button
                type="button"
                className="mbg-sec-btn"
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
            </div>
          </section>
        )}

        {status.text && (
          <p className={status.bad ? "mbg-bad" : ""} role="status">
            {status.text}
          </p>
        )}
      </main>
    </div>
  );
}

export default MathBlueprintGenerator;
