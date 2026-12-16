import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import "./SainikSchoolMastery.css";

const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[r(0, a.length - 1)];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fr = (n, d) => {
  const g = gcd(n, d);
  return d / g === 1 ? "" + n / g : n / g + "/" + d / g;
};
const sup = (n) =>
  String(n)
    .split("")
    .map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c])
    .join("");
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = r(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const Q = (q, a, s, d = []) => ({ q, a: String(a), s, d: d.map(String) });

const IQ = {
  "Number Series": (L) => {
    const a = r(2, 10 * L);
    const d = r(2, 3 + 2 * L);
    const v = [a];
    for (let i = 0; i < 4; i++) {
      v.push(L === 1 ? v[i] + d : L === 2 ? v[i] + d + i : v[i] * 2 + d);
    }
    const rule =
      L === 1
        ? `Add ${d} each time.`
        : L === 2
        ? `The gaps are ${d}, ${d + 1}, ${d + 2}, ${d + 3}.`
        : `Double and add ${d}.`;
    return Q(`What comes next? ${v.slice(0, 4).join(", ")}, ?`, v[4], rule);
  },
  Analogies: (L) => {
    const a = r(2, 5 + 2 * L);
    let b;
    do {
      b = r(3, 8 + 3 * L);
    } while (b === a);
    const f = (x) => (L === 3 ? x * x + x : x * x);
    return Q(
      `${a} : ${f(a)} :: ${b} : ?`,
      f(b),
      L === 3
        ? `Each number is squared, then added to itself: ${b}² + ${b} = ${f(b)}.`
        : `Square the number: ${b}² = ${f(b)}.`,
      [(b * f(a)) / a, 2 * b]
    );
  },
  "Coding and Decoding": (L) => {
    const w = [
      "CAT",
      "DOG",
      "SUN",
      "MAP",
      "FLAG",
      "SHIP",
      "BOOK",
      "TREE",
      "RIVER",
      "CADET",
      "BRAVE",
      "INDIA",
    ];
    const x = pick(w);
    let y;
    do {
      y = pick(w);
    } while (y === x);
    const k = (s, n) =>
      [...s]
        .map((c) =>
          String.fromCharCode(((c.charCodeAt(0) - 65 + n + 26) % 26) + 65)
        )
        .join("");
    return Q(
      `If ${x} is written as ${k(x, L)}, how is ${y} written?`,
      k(y, L),
      `Each letter moves ${L} place(s) forward.`,
      [k(y, L + 1), k(y, -L), k(y, L + 2)]
    );
  },
  "Direction and Distance": (L) => {
    const [a, b, c] = pick([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
    ]).map((v) => v * L);
    return Q(
      `Ravi walks ${a} m north, then ${b} m east. How far is he from his starting point, in a straight line?`,
      c + " m",
      `The path forms a right triangle: √(${a}² + ${b}²) = ${c} m.`,
      [a + b + " m", Math.abs(b - a) + " m"]
    );
  },
};

const DATA = {
  "Class VI": {
    Mathematics: {
      "LCM and HCF": (L) => {
        let m;
        let n;
        do {
          m = r(2, 4 + L * 2);
          n = r(2, 4 + L * 2);
        } while (m === n || gcd(m, n) > 1);
        const g = r(2, 5 * L);
        const h = Math.random() < 0.5;
        const l = g * m * n;
        return Q(
          `Find the ${h ? "HCF" : "LCM"} of ${g * m} and ${g * n}.`,
          h ? g : l,
          `${g * m} = ${g} × ${m} and ${g * n} = ${g} × ${n}. ${m} and ${n} share no factor, so HCF = ${g} and LCM = ${g} × ${m} × ${n} = ${l}.`,
          [h ? l : g, g * m + g * n]
        );
      },
      Percentage: (L) => {
        const p = pick(
          [
            [10, 20, 50],
            [5, 25, 40],
            [15, 35, 75],
          ][L - 1]
        );
        const n = 20 * r(2, 10 * L);
        return Q(
          `What is ${p}% of ${n}?`,
          (p * n) / 100,
          `${p}/100 × ${n} = ${(p * n) / 100}.`
        );
      },
      "Ratio and Proportion": (L) => {
        let a;
        let b;
        do {
          a = r(1, 3 + L);
          b = r(a + 1, 5 + 2 * L);
        } while (gcd(a, b) > 1);
        const k = r(2, 10 * L);
        const t = (a + b) * k;
        return Q(
          `₹${t} is shared in the ratio ${a} : ${b}. What is the larger share?`,
          "₹" + b * k,
          `Total parts = ${a + b}. One part = ₹${k}. Larger share = ${b} × ${k} = ₹${b * k}.`,
          ["₹" + a * k, "₹" + k]
        );
      },
      Average: (L) => {
        const m = r(10, 30 * L);
        const d = r(1, 3 * L);
        const v = shuffle([-2, -1, 0, 1, 2].map((i) => m + i * d));
        return Q(
          `Find the average of ${v.join(", ")}.`,
          m,
          `Sum = ${5 * m}. Average = ${5 * m} ÷ 5 = ${m}.`
        );
      },
      "Profit and Loss": (L) => {
        const c = 20 * r(5, 10 * L);
        const p = pick([5, 10, 20, 25]);
        const g = Math.random() < 0.5;
        const s = (c * (100 + (g ? p : -p))) / 100;
        return Q(
          `An item bought for ₹${c} is sold for ₹${s}. Find the ${
            g ? "profit" : "loss"
          } per cent.`,
          p + "%",
          `${g ? "Profit" : "Loss"} = ₹${Math.abs(s - c)}. Per cent = ${Math.abs(
            s - c
          )}/${c} × 100 = ${p}%.`
        );
      },
      "Simple Interest": (L) => {
        const P = 100 * r(5, 20 * L);
        const R = r(2, 4 + 2 * L);
        const T = r(2, 2 + L);
        const I = (P * R * T) / 100;
        return Q(
          `Find the simple interest on ₹${P} at ${R}% per year for ${T} years.`,
          "₹" + I,
          `SI = P × R × T ÷ 100 = ${P} × ${R} × ${T} ÷ 100 = ₹${I}.`,
          ["₹" + (P + I), "₹" + (P * R) / 100]
        );
      },
      "Area and Perimeter": (L) => {
        const b = r(3, 8 * L);
        const l = b + r(1, 6 * L);
        const A = Math.random() < 0.5;
        const v = A ? l * b : 2 * (l + b);
        const u = A ? " sq cm" : " cm";
        return Q(
          `A rectangle is ${l} cm long and ${b} cm wide. Find its ${
            A ? "area" : "perimeter"
          }.`,
          v + u,
          A
            ? `Area = ${l} × ${b} = ${v} sq cm.`
            : `Perimeter = 2 × (${l} + ${b}) = ${v} cm.`,
          [(A ? 2 * (l + b) : l * b) + u, l + b + u]
        );
      },
      "Speed and Time": (L) => {
        const s = 5 * r(6, 8 + 4 * L);
        const t = r(2, 2 + L);
        return Q(
          `A bus travels at ${s} km/h for ${t} hours. How far does it go?`,
          s * t + " km",
          `Distance = speed × time = ${s} × ${t} = ${s * t} km.`
        );
      },
      Fractions: (L) => {
        const b = r(2, 3 + 2 * L);
        const d = r(2, 3 + 2 * L);
        const a = r(1, b - 1);
        const c = r(1, d - 1);
        const x = fr(a * d + c * b, b * d);
        return Q(
          `Add: ${a}/${b} + ${c}/${d}`,
          x,
          `Using denominator ${b * d}: ${a * d}/${b * d} + ${c * b}/${b * d} = ${x}.`,
          [fr(a + c, b + d), fr(a * c, b * d)]
        );
      },
    },
    Intelligence: IQ,
  },
  "Class IX": {
    Mathematics: {
      "Linear Equations": (L) => {
        const x = r(2, 8 * L);
        const c = r(1, 3 * L);
        const a = c + r(1, 3 * L);
        const b = r(1, 20);
        const d = (a - c) * x + b;
        return Q(
          `Solve: ${a}x + ${b} = ${c}x + ${d}`,
          x,
          `${a - c}x = ${d - b}, so x = ${x}.`
        );
      },
      "Pythagoras Theorem": (L) => {
        const t = pick([
          [3, 4, 5],
          [5, 12, 13],
          [8, 15, 17],
          [7, 24, 25],
        ]);
        const k = r(1, 2 * L);
        const [a, b, c] = t.map((v) => v * k);
        const h = L === 1 || Math.random() < 0.5;
        return Q(
          h
            ? `The legs of a right triangle are ${a} cm and ${b} cm. Find the hypotenuse.`
            : `A right triangle has hypotenuse ${c} cm and one leg ${a} cm. Find the other leg.`,
          (h ? c : b) + " cm",
          h ? `√(${a}² + ${b}²) = ${c} cm.` : `√(${c}² − ${a}²) = ${b} cm.`
        );
      },
      "Compound Interest": (L) => {
        const k = r(2, 5 * L);
        const R = pick([10, 20]);
        const P = 1000 * k;
        const I = (P * ((100 + R) ** 2 - 10000)) / 10000;
        return Q(
          `Find the compound interest on ₹${P} at ${R}% per year for 2 years, compounded yearly.`,
          "₹" + I,
          `Amount = ${P} × (1 + ${R}/100)² = ₹${P + I}. CI = ₹${P + I} − ₹${P} = ₹${I}.`,
          ["₹" + (P * R * 2) / 100, "₹" + (P + I)]
        );
      },
      "Exponents and Powers": (L) => {
        const b = r(2, 3 + L);
        const m = r(3, 4 + 2 * L);
        const n = r(2, 3 + L);
        const c = r(1, m);
        const p = (x) => b + sup(x);
        const e = m + n - c;
        return Q(
          `Simplify: ${p(m)} × ${p(n)} ÷ ${p(c)}`,
          p(e),
          `Add powers when multiplying, subtract when dividing: ${m} + ${n} − ${c} = ${e}.`,
          [p(m + n + c), p(e + 1), p(e - 1)]
        );
      },
      "Time and Work": (L) => {
        const [a, b] = pick([
          [3, 6],
          [4, 12],
          [6, 12],
          [10, 15],
          [12, 24],
          [20, 30],
        ]).map((v) => v * L);
        const t = (a * b) / (a + b);
        return Q(
          `A can do a job in ${a} days and B in ${b} days. How many days do they take together?`,
          t + " days",
          `One day's work = 1/${a} + 1/${b} = 1/${t}.`,
          [(a + b) / 2 + " days", a + b + " days"]
        );
      },
      Probability: (L) => {
        const x = r(2, 4 + 3 * L);
        let y;
        do {
          y = r(2, 4 + 3 * L);
        } while (y === x);
        return Q(
          `A bag has ${x} red and ${y} blue balls. One is drawn at random. What is the probability that it is red?`,
          fr(x, x + y),
          `Red ÷ total = ${x}/${x + y} = ${fr(x, x + y)}.`,
          [fr(y, x + y), fr(x, y), fr(1, x + y)]
        );
      },
    },
    Intelligence: IQ,
  },
};

function buildOptions(x) {
  const set = [...new Set([x.a, ...x.d])].slice(0, 4);
  for (let k = 1; set.length < 4; k++) {
    const v = /\d+/.test(x.a)
      ? x.a.replace(/\d+/, (n) => String(Number(n) + k))
      : `${x.a} (${k})`;
    if (!set.includes(v)) set.push(v);
  }
  return shuffle(set);
}

function SainikSchoolMastery() {
  const sheetRef = useRef(null);
  const barRef = useRef(null);

  const [studentName, setStudentName] = useState("");
  const [track, setTrack] = useState("Class VI");
  const [subject, setSubject] = useState("Mathematics");
  const [topic, setTopic] = useState("All topics");
  const [level, setLevel] = useState(1);
  const [count, setCount] = useState(10);
  const [mins, setMins] = useState(0);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [marksPerQ, setMarksPerQ] = useState(3);
  const [sheetMeta, setSheetMeta] = useState(null);
  const [armed, setArmed] = useState(false);
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [results, setResults] = useState(null);

  const availableTopics = [
    "All topics",
    ...Object.keys(DATA[track][subject]),
  ];

  const handleTrackChange = (newTrack) => {
    setTrack(newTrack);
    setTopic("All topics");
  };

  const handleSubjectChange = (newSubject) => {
    setSubject(newSubject);
    setTopic("All topics");
  };

  const finishWorksheet = useCallback(() => {
    setDone((wasDone) => {
      if (wasDone) return true;
      setSecondsLeft(null);
      return true;
    });
  }, []);

  // Compute results whenever `done` transitions to true
  useEffect(() => {
    if (!done || questions.length === 0) return;

    let right = 0;
    const byTopic = {};
    const perQuestion = questions.map((x, i) => {
      const chosenIdx = answers[i];
      const mine = chosenIdx !== undefined ? x.o[chosenIdx] : null;
      const ok = mine === x.a;
      if (ok) right++;
      if (!byTopic[x.topic]) byTopic[x.topic] = [0, 0];
      byTopic[x.topic][0] += ok ? 1 : 0;
      byTopic[x.topic][1] += 1;
      return { mine, ok };
    });

    const weak = Object.keys(byTopic).filter(
      (k) => byTopic[k][0] / byTopic[k][1] < 0.6
    );

    setResults({
      right,
      totalMarks: questions.length * marksPerQ,
      scoredMarks: right * marksPerQ,
      accuracy: Math.round((right / questions.length) * 100),
      byTopic,
      weak,
      perQuestion,
    });

    if (barRef.current) {
      barRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [done, questions, answers, marksPerQ]);

  // Countdown timer
  useEffect(() => {
    if (secondsLeft === null || done) return undefined;
    if (secondsLeft <= 0) {
      finishWorksheet();
      return undefined;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          finishWorksheet();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft, done, finishWorksheet]);

  const createWorksheet = () => {
    const bank = DATA[track][subject];
    const allTopics = shuffle(Object.keys(bank));
    const n = Number(count);
    const L = Number(level);
    const seen = new Set();
    const generated = [];

    for (let i = 0; generated.length < n && i < 500; i++) {
      const tName =
        topic === "All topics" ? allTopics[generated.length % allTopics.length] : topic;
      const item = bank[tName](L);
      if (seen.has(item.q)) continue;
      seen.add(item.q);
      generated.push({ ...item, topic: tName, o: buildOptions(item) });
    }

    const m = subject === "Intelligence" ? 2 : track === "Class VI" ? 3 : 4;
    const who = studentName.replace(/[<>&]/g, "").trim() || "________";

    setQuestions(generated);
    setAnswers({});
    setMarksPerQ(m);
    setSheetMeta({
      track,
      subject,
      topic,
      who,
      date: new Date().toLocaleDateString("en-IN"),
      marksPerQ: m,
    });
    setArmed(false);
    setDone(false);
    setResults(null);
    setSecondsLeft(Number(mins) > 0 ? Number(mins) * 60 : null);

    setTimeout(() => {
      if (sheetRef.current) {
        sheetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleSubmitClick = () => {
    if (!armed) {
      setArmed(true);
    } else {
      finishWorksheet();
    }
  };

  const timerText =
    !done && secondsLeft !== null
      ? `Time left ${Math.floor(secondsLeft / 60)}:${String(
          secondsLeft % 60
        ).padStart(2, "0")}`
      : "";

  return (
    <div className="ssm-root">
      <header className="ssm-header">
        <div className="ssm-header-inner">
          <div className="ssm-header-top ssm-noprint">
            <Link to="/courses/sainik-school" className="ssm-back-link">
              ← Sainik School Course Overview
            </Link>
            <span className="ssm-free-pill">Free OMR Practice</span>
          </div>
          <h1>Sainik School Entrance Mastery</h1>
          <div>Worksheet generator by Scaffolders Education</div>
        </div>
      </header>

      <main className="ssm-main">
        <section className="ssm-card ssm-noprint">
          <div className="ssm-grid">
            <label className="ssm-lbl">
              Student name
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Optional"
              />
            </label>

            <label className="ssm-lbl">
              Admission target
              <select
                value={track}
                onChange={(e) => handleTrackChange(e.target.value)}
              >
                <option value="Class VI">Class VI</option>
                <option value="Class IX">Class IX</option>
              </select>
            </label>

            <label className="ssm-lbl">
              Subject
              <select
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value)}
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Intelligence">Intelligence</option>
              </select>
            </label>

            <label className="ssm-lbl">
              Topic
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                {availableTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="ssm-lbl">
              Difficulty
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
              >
                <option value={1}>Easy</option>
                <option value={2}>Moderate</option>
                <option value={3}>Difficult</option>
              </select>
            </label>

            <label className="ssm-lbl">
              Questions
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>

            <label className="ssm-lbl">
              Time limit
              <select
                value={mins}
                onChange={(e) => setMins(Number(e.target.value))}
              >
                <option value={0}>No timer</option>
                <option value={10}>10 minutes</option>
                <option value={20}>20 minutes</option>
                <option value={40}>40 minutes</option>
              </select>
            </label>
          </div>

          <button type="button" onClick={createWorksheet}>
            Create worksheet
          </button>
          {questions.length > 0 && (
            <button
              type="button"
              className="ssm-sec"
              onClick={() => window.print()}
            >
              Print / Save as PDF
            </button>
          )}
        </section>

        {(timerText || results) && (
          <div className="ssm-bar" ref={barRef} aria-live="polite">
            {results
              ? `Score ${results.scoredMarks} of ${results.totalMarks}, accuracy ${results.accuracy}%`
              : timerText}
          </div>
        )}

        {sheetMeta && (
          <div ref={sheetRef}>
            {results && (
              <div className="ssm-card">
                <h2>Your result</h2>
                {Object.entries(results.byTopic).map(([k, v]) => (
                  <div key={k}>
                    {k}: {v[0]} of {v[1]}
                  </div>
                ))}
                <p style={{ marginBottom: 0 }}>
                  <b>
                    {results.weak.length > 0
                      ? `Revise next: ${results.weak.join(", ")}`
                      : "Well done. Try the next difficulty level."}
                  </b>
                </p>
              </div>
            )}

            <div className="ssm-card">
              <h2>
                {sheetMeta.track} {sheetMeta.subject} worksheet
              </h2>
              <div>Name: {sheetMeta.who}</div>
              <div>Date: {sheetMeta.date}</div>
              <div>Topic: {sheetMeta.topic}</div>
              <div>
                {questions.length} questions, {sheetMeta.marksPerQ} marks each,
                total {questions.length * sheetMeta.marksPerQ}. Choose one
                answer per question. No negative marking.
              </div>
            </div>

            {questions.map((x, i) => {
              const res = results?.perQuestion[i];
              return (
                <fieldset key={i} className="ssm-card">
                  <p style={{ marginTop: 0 }}>
                    <b>{i + 1}.</b> {x.q}
                  </p>
                  {x.o.map((optVal, j) => (
                    <label key={j} className="ssm-opt">
                      <input
                        type="radio"
                        name={`ssm-q${i}`}
                        value={j}
                        checked={answers[i] === j}
                        disabled={done}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [i]: j }))
                        }
                      />
                      <span className="ssm-b">{"ABCD"[j]}</span>
                      <span>{optVal}</span>
                    </label>
                  ))}

                  {res && (
                    <div style={{ marginTop: "10px" }}>
                      <p className={res.ok ? "ssm-ok" : "ssm-no"}>
                        {res.ok
                          ? "✓ Correct"
                          : res.mine === null
                          ? "Not attempted"
                          : `✗ Your answer: ${res.mine}`}
                        . Answer: {"ABCD"[x.o.indexOf(x.a)]}, {x.a}
                      </p>
                      <p style={{ marginBottom: 0 }}>{x.s}</p>
                    </div>
                  )}
                </fieldset>
              );
            })}

            {!done && (
              <button
                type="button"
                className="ssm-noprint"
                onClick={handleSubmitClick}
              >
                {armed ? "Press again to confirm" : "Submit answers"}
              </button>
            )}
          </div>
        )}

        <small className="ssm-small">
          Scaffolders Education is an independent learning and examination
          preparation platform. It is not affiliated with or endorsed by the
          National Testing Agency or Sainik Schools Society.
        </small>
      </main>
    </div>
  );
}

export default SainikSchoolMastery;
