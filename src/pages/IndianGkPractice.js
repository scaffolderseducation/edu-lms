import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { CUSTOM_GK_QUESTIONS } from "../data/customQuestions";
import "./IndianGkPractice.css";

const CATS = {
  GEO: "Geography",
  HIS: "History",
  POL: "Polity",
  CUL: "Culture & Heritage",
  SCI: "Science",
  ENV: "Environment",
  ECO: "Economy",
  SPO: "Sports",
  AWD: "Books & Awards",
  MIS: "Miscellaneous",
};

const DIFF = ["Beginner", "Easy", "Moderate", "Difficult", "Advanced"];
const LV = [
  "Classes 3–5",
  "Classes 6–8",
  "Classes 9–10",
  "Classes 11–12",
  "Open Competition",
];
const LETTERS = "ABCD";

const BANK = [
  ["GEO", 1, 1, "Which river is known as the ‘Sorrow of Bihar’?", ["Kosi", "Ganga", "Yamuna", "Godavari"], "The Kosi changes its course often and causes severe floods in Bihar.", "Kosi rises in Nepal and joins the Ganga."],
  ["GEO", 1, 1, "What is the capital of Arunachal Pradesh?", ["Itanagar", "Dispur", "Kohima", "Imphal"], "Itanagar is the capital of Arunachal Pradesh.", "Dispur is the capital of Assam."],
  ["GEO", 2, 2, "Which is the highest peak lying entirely within India?", ["Kangchenjunga", "Nanda Devi", "K2", "Mount Everest"], "Kangchenjunga (Sikkim) is India’s highest peak. K2 is in Pakistan-administered area and Everest is on the Nepal–China border.", "Nanda Devi is the highest peak wholly in Uttarakhand."],
  ["GEO", 2, 3, "Chilika Lake, a large coastal lagoon, is located in which state?", ["Odisha", "Kerala", "Andhra Pradesh", "West Bengal"], "Chilika is a brackish water lagoon on the east coast of Odisha.", "Vembanad is the large lake of Kerala."],
  ["GEO", 3, 3, "The Hirakud Dam, one of the longest earthen dams, is built on which river?", ["Mahanadi", "Krishna", "Narmada", "Damodar"], "Hirakud Dam is on the Mahanadi in Odisha.", "Sardar Sarovar is on the Narmada."],
  ["GEO", 2, 2, "The Thar Desert lies mainly in which state?", ["Rajasthan", "Gujarat", "Punjab", "Madhya Pradesh"], "Most of the Thar Desert lies in western Rajasthan.", "It is also called the Great Indian Desert."],
  ["HIS", 1, 1, "The Great Bath was found at which Indus Valley site?", ["Mohenjo-daro", "Lothal", "Kalibangan", "Dholavira"], "The Great Bath is a famous structure of Mohenjo-daro.", "Lothal is known for its dockyard."],
  ["HIS", 2, 2, "Which Mauryan emperor adopted Buddhism after the Kalinga war?", ["Ashoka", "Chandragupta Maurya", "Bindusara", "Samudragupta"], "The destruction of the Kalinga war moved Ashoka towards Buddhism and non-violence.", "Ashoka’s edicts are inscribed on rocks and pillars."],
  ["HIS", 2, 2, "Who was defeated by Babur in the First Battle of Panipat (1526)?", ["Ibrahim Lodi", "Hemu", "Rana Sanga", "Sher Shah Suri"], "Babur defeated Ibrahim Lodi and founded Mughal rule in India.", "Gunpowder artillery helped Babur win."],
  ["HIS", 2, 2, "The Salt Satyagraha of 1930 began with which march?", ["Dandi March", "Champaran Satyagraha", "Bardoli Satyagraha", "Quit India March"], "Gandhiji marched from Sabarmati to Dandi to break the salt law.", "It started the Civil Disobedience Movement."],
  ["HIS", 4, 4, "Arrange in chronological order: (1) Partition of Bengal (2) Revolt of 1857 (3) Jallianwala Bagh massacre (4) Quit India Movement", ["2, 1, 3, 4", "1, 2, 3, 4", "2, 3, 1, 4", "2, 1, 4, 3"], "Revolt of 1857, Partition of Bengal (1905), Jallianwala Bagh (1919), Quit India (1942).", "Dates: 1857, 1905, 1919, 1942."],
  ["HIS", 3, 3, "The mathematician Aryabhata, author of the Aryabhatiya, belonged to which period?", ["Gupta period", "Mauryan period", "Mughal period", "Vedic period"], "Aryabhata lived in the Gupta age (born 476 CE).", "India’s first satellite (1975) was named after him."],
  ["POL", 1, 1, "On which date did the Constitution of India come into force?", ["26 January 1950", "15 August 1947", "26 November 1949", "2 October 1950"], "The Constitution was adopted on 26 Nov 1949 and came into effect on 26 Jan 1950.", "26 January is celebrated as Republic Day."],
  ["POL", 2, 2, "Who was the Chairman of the Drafting Committee of the Constitution?", ["Dr B. R. Ambedkar", "Dr Rajendra Prasad", "Jawaharlal Nehru", "Sardar Patel"], "Dr Ambedkar chaired the Drafting Committee.", "Dr Rajendra Prasad presided over the Constituent Assembly."],
  ["POL", 3, 3, "Fundamental Rights are contained in which Part of the Constitution?", ["Part III", "Part II", "Part IV", "Part IV-A"], "Part III (Articles 12–35) deals with Fundamental Rights.", "Part IV has Directive Principles; Part IV-A Fundamental Duties."],
  ["POL", 4, 4, "Fundamental Duties were added to the Constitution by which Amendment?", ["42nd Amendment", "44th Amendment", "73rd Amendment", "1st Amendment"], "The 42nd Amendment (1976) added Fundamental Duties on the Swaran Singh Committee’s recommendation.", "They are in Article 51A."],
  ["POL", 3, 3, "Which Amendment gave constitutional status to Panchayati Raj?", ["73rd Amendment", "74th Amendment", "86th Amendment", "61st Amendment"], "The 73rd Amendment (1992) did so for rural local bodies.", "The 74th Amendment deals with urban local bodies."],
  ["POL", 2, 2, "Who is the ex officio Chairman of the Rajya Sabha?", ["The Vice-President", "The President", "The Prime Minister", "The Speaker"], "The Vice-President of India presides over the Rajya Sabha.", "The Speaker presides over the Lok Sabha."],
  ["CUL", 1, 1, "Bharatanatyam is a classical dance form of which state?", ["Tamil Nadu", "Kerala", "Odisha", "Manipur"], "Bharatanatyam originated in Tamil Nadu.", "Kathakali is from Kerala; Odissi from Odisha."],
  ["CUL", 2, 2, "The Sun Temple at Konark is in which state?", ["Odisha", "Gujarat", "Rajasthan", "Karnataka"], "The Konark Sun Temple, shaped like a chariot, is in Odisha.", "It is a UNESCO World Heritage Site."],
  ["CUL", 1, 1, "Pongal is a harvest festival mainly celebrated in which state?", ["Tamil Nadu", "Punjab", "Assam", "Gujarat"], "Pongal is the harvest festival of Tamil Nadu.", "Baisakhi is Punjab’s and Bihu is Assam’s."],
  ["CUL", 2, 2, "Kuchipudi is a classical dance form from which state?", ["Andhra Pradesh", "Kerala", "Uttar Pradesh", "Karnataka"], "Kuchipudi takes its name from Kuchipudi village in Andhra Pradesh.", "Kathak is associated with North India."],
  ["SCI", 2, 2, "Who won the Nobel Prize in Physics in 1930 for the Raman Effect?", ["C. V. Raman", "H. J. Bhabha", "Vikram Sarabhai", "S. Chandrasekhar"], "C. V. Raman won it for work on the scattering of light.", "National Science Day (28 Feb) marks the discovery."],
  ["SCI", 1, 1, "Deficiency of which vitamin causes scurvy?", ["Vitamin C", "Vitamin A", "Vitamin D", "Vitamin K"], "Lack of Vitamin C causes scurvy.", "Citrus fruits and amla are rich in Vitamin C."],
  ["SCI", 3, 4, "Assertion (A): The sky appears blue. Reason (R): Blue light is scattered more than red light by air molecules. Which is correct?", ["Both A and R are true, and R explains A", "Both A and R are true, but R does not explain A", "A is true but R is false", "A is false but R is true"], "Shorter wavelengths scatter more (Rayleigh scattering), so scattered blue light reaches our eyes.", "At sunrise and sunset, red light dominates."],
  ["SCI", 1, 1, "Which pigment helps plants make food by photosynthesis?", ["Chlorophyll", "Haemoglobin", "Melanin", "Carotene only"], "Chlorophyll absorbs sunlight for photosynthesis.", "It gives leaves their green colour."],
  ["SCI", 2, 2, "India’s first satellite, launched in 1975, was named what?", ["Aryabhata", "INSAT-1A", "Bhaskara", "Rohini"], "Aryabhata was launched by the USSR in 1975.", "ISRO is headquartered in Bengaluru."],
  ["ENV", 2, 2, "Which is India’s oldest national park, established in 1936?", ["Jim Corbett National Park", "Kaziranga", "Ranthambore", "Gir"], "Jim Corbett (Uttarakhand) was set up as Hailey National Park in 1936.", "Project Tiger began in 1973."],
  ["ENV", 1, 2, "Kaziranga National Park is famous for which animal?", ["One-horned rhinoceros", "Asiatic lion", "Snow leopard", "Red panda"], "Kaziranga in Assam holds most of the world’s one-horned rhinos.", "Gir in Gujarat is home to the Asiatic lion."],
  ["ENV", 3, 3, "Which international agreement of 1987 protects the ozone layer?", ["Montreal Protocol", "Kyoto Protocol", "Paris Agreement", "Ramsar Convention"], "The Montreal Protocol phases out ozone-depleting substances.", "Ramsar protects wetlands."],
  ["ECO", 2, 2, "The Reserve Bank of India was established in which year?", ["1935", "1947", "1949", "1969"], "RBI began operating on 1 April 1935.", "It is headquartered in Mumbai."],
  ["ECO", 3, 3, "The Green Revolution in India is associated with which scientist?", ["M. S. Swaminathan", "Verghese Kurien", "Homi Bhabha", "A. P. J. Abdul Kalam"], "M. S. Swaminathan led high-yielding wheat and rice efforts.", "Verghese Kurien led the White Revolution."],
  ["SPO", 1, 1, "National Sports Day (29 August) honours which hockey legend?", ["Major Dhyan Chand", "Milkha Singh", "Kapil Dev", "Sachin Tendulkar"], "It is Dhyan Chand’s birthday.", "He won three Olympic golds with India."],
  ["SPO", 3, 3, "Who became India’s first individual Olympic gold medallist (2008)?", ["Abhinav Bindra", "Neeraj Chopra", "Leander Paes", "Sushil Kumar"], "Abhinav Bindra won gold in 10 m air rifle at Beijing 2008.", "The Olympic flag has five rings."],
  ["AWD", 2, 2, "Who wrote ‘Gitanjali’, for which he received the Nobel Prize in 1913?", ["Rabindranath Tagore", "Premchand", "Sarojini Naidu", "Bankim Chandra Chatterjee"], "Tagore was the first Asian Nobel laureate in Literature.", "He wrote India’s national anthem."],
  ["AWD", 3, 3, "The ancient text ‘Arthashastra’ was written by whom?", ["Kautilya (Chanakya)", "Kalidasa", "Banabhatta", "Vishakhadatta"], "Arthashastra is a treatise on statecraft and economy by Kautilya.", "He advised Chandragupta Maurya."],
  ["AWD", 1, 1, "What is India’s highest civilian award?", ["Bharat Ratna", "Padma Shri", "Padma Bhushan", "Padma Vibhushan"], "Bharat Ratna is the highest civilian honour.", "It was instituted in 1954."],
  ["MIS", 1, 1, "How many spokes does the Ashoka Chakra on the Indian flag have?", ["24", "12", "20", "32"], "The Chakra has 24 spokes.", "It comes from the Sarnath Lion Capital."],
  ["MIS", 2, 2, "National Youth Day (12 January) marks whose birth anniversary?", ["Swami Vivekananda", "Subhas Chandra Bose", "Bhagat Singh", "Lal Bahadur Shastri"], "It honours Swami Vivekananda’s birth in 1863.", "Teachers’ Day (5 Sept) honours Dr S. Radhakrishnan."],
  ["MIS", 1, 1, "Which is the national animal of India?", ["Tiger", "Lion", "Elephant", "Leopard"], "The Bengal tiger is India’s national animal.", "The peacock is the national bird."],
].map((r, i) => ({
  id: "igk-" + String(i + 1).padStart(3, "0"),
  c: r[0],
  lv: r[1],
  d: r[2],
  q: r[3],
  o: r[4],
  e: r[5],
  f: r[6],
})).concat(
  (CUSTOM_GK_QUESTIONS || []).map((q, idx) => ({ id: q.id || `custom-gk-${idx}`, ...q }))
);

function ld(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}

function sv(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    // ignore storage quota errors
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function IndianGkPractice() {
  const [cfg, setCfg] = useState({
    lv: 5,
    cat: "ALL",
    d: 0,
    n: 10,
    mode: "learn",
    min: 0,
  });

  const [history, setHistory] = useState(() => ld("igkH", {})).concat(
  (CUSTOM_GK_QUESTIONS || []).map((q, idx) => ({ id: q.id || `custom-gk-${idx}`, ...q }))
);
  const [sessions, setSessions] = useState(() => ld("igkS", []));
  const [homeMsg, setHomeMsg] = useState("");

  // Active session state
  const [view, setView] = useState("home"); // home | play | result
  const [qs, setQs] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const [playMode, setPlayMode] = useState("learn");
  const [note, setNote] = useState("");
  const [startTime, setStartTime] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [resultData, setResultData] = useState(null);

  const progressSummary = useMemo(() => {
    let att = 0;
    let cor = 0;
    const cs = {};
    sessions.forEach((s) => {
      att += s.a;
      cor += s.c;
      for (const k in s.cat) {
        cs[k] = cs[k] || [0, 0];
        cs[k][0] += s.cat[k][0];
        cs[k][1] += s.cat[k][1];
      }
    });
    const weakCount = Object.keys(history).filter((id) => history[id]?.w).length;
    const ranked = Object.entries(cs)
      .filter((e) => e[1][0] >= 2)
      .map((e) => [e[0], e[1][1] / e[1][0]])
      .sort((a, b) => a[1] - b[1]);
    return { att, cor, weakCount, ranked };
  }, [history, sessions]);

  const beginSession = useCallback((poolList, mode, minutes, bannerNote) => {
    const prepared = poolList.map((q) => ({
      ...q,
      o: shuffle(q.o.map((t, i) => ({ t, c: i === 0 }))),
    })).concat(
  (CUSTOM_GK_QUESTIONS || []).map((q, idx) => ({ id: q.id || `custom-gk-${idx}`, ...q }))
);
    setQs(prepared);
    setAnswers(prepared.map(() => null));
    setCurIdx(0);
    setPlayMode(mode);
    setNote(bannerNote || "");
    setStartTime(Date.now());
    setSecondsLeft(minutes > 0 ? minutes * 60 : null);
    setResultData(null);
    setHomeMsg("");
    setView("play");
  }, []);

  const finishSession = useCallback(() => {
    if (view !== "play" || qs.length === 0) return;

    const H = { ...ld("igkH", {}) };
    const cat = {};
    const df = {};
    let c = 0;
    let w = 0;
    const sec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const ac = {};

    qs.forEach((q, i) => {
      const v = answers[i];
      cat[q.c] = cat[q.c] || [0, 0];
      df[q.d] = df[q.d] || [0, 0];
      cat[q.c][0]++;
      df[q.d][0]++;

      if (v === null || v === undefined) return;
      ac[q.c] = ac[q.c] || [0, 0];
      ac[q.c][0]++;

      const ok = q.o[v].c;
      if (ok) {
        c++;
        cat[q.c][1]++;
        df[q.d][1]++;
        ac[q.c][1]++;
      } else {
        w++;
      }

      H[q.id] = {
        w: ok ? 0 : 1,
        n: ((H[q.id] || {}).n || 0) + 1,
      };
    });

    const att = c + w;
    const nextSessions = [
      ...ld("igkS", []),
      { d: Date.now(), m: playMode, a: att, c, cat: ac },
    ].slice(-100);

    sv("igkS", nextSessions);
    sv("igkH", H);
    setSessions(nextSessions);
    setHistory(H);

    const missed = qs.filter((_, i) => answers[i] === null || !qs[i].o[answers[i]]?.c);
    setResultData({
      total: qs.length,
      att,
      c,
      w,
      sec,
      cat,
      df,
      missed,
    });
    setSecondsLeft(null);
    setView("result");
  }, [view, qs, answers, startTime, playMode, setHistory]);

  useEffect(() => {
    if (view !== "play" || secondsLeft === null) return undefined;
    if (secondsLeft <= 0) {
      finishSession();
      return undefined;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          finishSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [view, secondsLeft, finishSession]);

  const handleStart = () => {
    const H = ld("igkH", {});
    const filtered = BANK.filter(
      (q) =>
        q.lv <= cfg.lv &&
        (cfg.cat === "ALL" || q.c === cfg.cat) &&
        (!cfg.d || q.d === cfg.d)
    )
      .map((q) => ({
        q,
        s: H[q.id] ? (H[q.id].w ? 0 : 2) : 1,
        r: Math.random(),
      }))
      .sort((a, b) => a.s - b.s || a.r - b.r)
      .map((x) => x.q)
      .slice(0, cfg.n);

    if (!filtered.length) {
      setHomeMsg(
        "No questions match these filters yet. Try another category, level or difficulty."
      );
      return;
    }

    const limitMin = cfg.mode === "exam" ? cfg.min : 0;
    const noteMsg =
      filtered.length < cfg.n
        ? `Only ${filtered.length} questions match your filters, so this set has ${filtered.length}.`
        : "";
    beginSession(filtered, cfg.mode, limitMin, noteMsg);
  };

  const handlePractiseWeak = () => {
    const H = ld("igkH", {});
    const weakList = BANK.filter((q) => H[q.id] && H[q.id].w);
    if (!weakList.length) return;
    beginSession(shuffle(weakList).slice(0, 25), "learn", 0, "");
  };

  const activeQ = qs[curIdx];
  const chosenAns = answers[curIdx];
  const isLearn = playMode === "learn";
  const isLocked = isLearn && chosenAns !== null && chosenAns !== undefined;

  return (
    <div className="igk-root">
      <div className="igk-w">
        <div className="igk-topbar">
          <Link to="/students" className="igk-back-link">
            ← Back to Student Portal
          </Link>
          <span className="igk-free-pill">Free OMR Practice</span>
        </div>

        {view === "home" && (
          <>
            <h1>
              Indian <span>G.K</span>
            </h1>
            <div className="igk-mu">
              Static general knowledge · OMR practice with instant learning
            </div>
            {homeMsg && <div className="igk-card">{homeMsg}</div>}

            <div className="igk-card">
              <h2 style={{ marginTop: 0 }}>Set up your practice</h2>
              <div className="igk-g2">
                <div>
                  <label htmlFor="igk-lv">Class / level</label>
                  <select
                    id="igk-lv"
                    value={cfg.lv}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, lv: Number(e.target.value) }))
                    }
                  >
                    {LV.map((label, i) => (
                      <option key={label} value={i + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="igk-cat">Category</label>
                  <select
                    id="igk-cat"
                    value={cfg.cat}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, cat: e.target.value }))
                    }
                  >
                    <option value="ALL">Mixed – all categories</option>
                    {Object.entries(CATS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="igk-dd">Difficulty</label>
                  <select
                    id="igk-dd"
                    value={cfg.d}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, d: Number(e.target.value) }))
                    }
                  >
                    <option value={0}>Any difficulty</option>
                    {DIFF.map((label, i) => (
                      <option key={label} value={i + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="igk-nn">Number of questions</label>
                  <select
                    id="igk-nn"
                    value={cfg.n}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, n: Number(e.target.value) }))
                    }
                  >
                    {[10, 20, 25, 50, 100].map((num) => (
                      <option key={num} value={num}>
                        {num} questions
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label>Practice mode</label>
              <div className="igk-modes">
                <button
                  type="button"
                  className={`igk-mode ${cfg.mode === "learn" ? "on" : ""}`}
                  onClick={() => setCfg((p) => ({ ...p, mode: "learn" }))}
                >
                  <b>Instant Learning</b>
                  <span className="igk-mu">
                    Feedback and explanation after every answer
                  </span>
                </button>
                <button
                  type="button"
                  className={`igk-mode ${cfg.mode === "exam" ? "on" : ""}`}
                  onClick={() => setCfg((p) => ({ ...p, mode: "exam" }))}
                >
                  <b>Exam Simulation</b>
                  <span className="igk-mu">
                    Answers shown only after submitting
                  </span>
                </button>
              </div>

              <label htmlFor="igk-mn">Time limit (optional, Exam mode)</label>
              <select
                id="igk-mn"
                value={cfg.min}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, min: Number(e.target.value) }))
                }
              >
                {[
                  [0, "No time limit"],
                  [10, "10 minutes"],
                  [20, "20 minutes"],
                  [30, "30 minutes"],
                  [60, "60 minutes"],
                ].map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="igk-row">
                <button
                  type="button"
                  className="igk-btn"
                  onClick={handleStart}
                >
                  Start practice
                </button>
              </div>
              <div className="igk-mu" style={{ marginTop: "8px" }}>
                No negative marking. Questions you haven’t seen or got wrong
                come first.
              </div>
            </div>

            <div className="igk-card">
              <h2 style={{ marginTop: 0 }}>My progress</h2>
              {sessions.length > 0 ? (
                <>
                  <div className="igk-st">
                    <div>
                      <b>{sessions.length}</b>sessions
                    </div>
                    <div>
                      <b>{progressSummary.att}</b>attempted
                    </div>
                    <div>
                      <b>
                        {progressSummary.att
                          ? Math.round(
                              (progressSummary.cor / progressSummary.att) * 100
                            )
                          : 0}
                        %
                      </b>
                      accuracy
                    </div>
                  </div>
                  <p className="igk-mu">
                    Strongest:{" "}
                    {progressSummary.ranked.length
                      ? `${
                          CATS[
                            progressSummary.ranked[
                              progressSummary.ranked.length - 1
                            ][0]
                          ]
                        } (${Math.round(
                          progressSummary.ranked[
                            progressSummary.ranked.length - 1
                          ][1] * 100
                        )}%)`
                      : "–"}{" "}
                    · Needs work:{" "}
                    {progressSummary.ranked.length
                      ? `${CATS[progressSummary.ranked[0][0]]} (${Math.round(
                          progressSummary.ranked[0][1] * 100
                        )}%)`
                      : "–"}
                  </p>
                </>
              ) : (
                <p className="igk-mu">
                  Complete a session to see your progress here.
                </p>
              )}
              <button
                type="button"
                className="igk-btn s"
                disabled={progressSummary.weakCount === 0}
                onClick={handlePractiseWeak}
              >
                Practise my weak areas ({progressSummary.weakCount} questions)
              </button>
            </div>

            <div className="igk-mu">
              Question bank: {BANK.length} reviewed questions across{" "}
              {Object.keys(CATS).length} categories. Progress is saved in this
              browser only.
            </div>
          </>
        )}

        {view === "play" && activeQ && (
          <>
            <div className="igk-top">
              <span className="igk-badge">
                {isLearn ? "Instant Learning" : "Exam Simulation"}
              </span>
              <span>
                {secondsLeft !== null && (
                  <b>
                    ⏱ {Math.floor(secondsLeft / 60)}:
                    {String(secondsLeft % 60).padStart(2, "0")}
                  </b>
                )}
              </span>
            </div>

            {note && <div className="igk-mu">{note}</div>}

            <div className="igk-top" style={{ marginTop: "8px" }}>
              <b>
                Question {curIdx + 1} of {qs.length}
              </b>
              <span className="igk-mu">
                {CATS[activeQ.c]} · {DIFF[activeQ.d - 1]}
              </span>
            </div>

            <div className="igk-bar">
              <i
                style={{
                  width: `${
                    (answers.filter((x) => x !== null).length / qs.length) * 100
                  }%`,
                }}
              />
            </div>

            <div className="igk-card">
              <div className="igk-q">{activeQ.q}</div>
              {activeQ.o.map((optObj, k) => {
                let cls = "igk-opt";
                if (isLocked) {
                  if (optObj.c) cls += " ok";
                  else if (k === chosenAns) cls += " bad";
                } else if (chosenAns === k) {
                  cls += " sel";
                }
                return (
                  <button
                    key={k}
                    type="button"
                    className={cls}
                    disabled={isLocked}
                    onClick={() => {
                      if (isLocked) return;
                      setAnswers((prev) =>
                        prev.map((v, i) => (i === curIdx ? k : v))
                      );
                    }}
                  >
                    <span className="igk-bub">{LETTERS[k]}</span>
                    <span>{optObj.t}</span>
                  </button>
                );
              })}

              {isLocked && (
                <div
                  className={`igk-fb ${activeQ.o[chosenAns].c ? "ok" : "bad"}`}
                >
                  <b className="h">
                    {activeQ.o[chosenAns].c
                      ? "✔ Correct Answer!"
                      : "✖ Incorrect Answer"}
                  </b>
                  <br />
                  Correct Answer:{" "}
                  <b>
                    {LETTERS[activeQ.o.findIndex((o) => o.c)]}.{" "}
                    {activeQ.o.find((o) => o.c).t}
                  </b>
                  <br />
                  {activeQ.e}
                  <br />
                  <span className="igk-mu">
                    <b>Remember:</b> {activeQ.f}
                  </span>
                </div>
              )}
            </div>

            <div className="igk-row">
              <button
                type="button"
                className="igk-btn s"
                disabled={curIdx === 0}
                onClick={() => setCurIdx((i) => i - 1)}
              >
                ← Previous
              </button>
              {curIdx < qs.length - 1 ? (
                <button
                  type="button"
                  className="igk-btn"
                  onClick={() => setCurIdx((i) => i + 1)}
                >
                  Next →
                </button>
              ) : (
                <button
                  type="button"
                  className="igk-btn"
                  onClick={finishSession}
                >
                  Submit ({answers.filter((x) => x === null).length} unanswered)
                </button>
              )}
            </div>

            <div className="igk-nav">
              {qs.map((qItem, i) => {
                const v = answers[i];
                let c = "";
                if (v !== null) {
                  c = isLearn ? (qItem.o[v].c ? "ok" : "bad") : "a";
                }
                return (
                  <button
                    key={qItem.id}
                    type="button"
                    className={`${c} ${i === curIdx ? "cur" : ""}`.trim()}
                    onClick={() => setCurIdx(i)}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="igk-row">
              <button
                type="button"
                className="igk-btn s"
                onClick={() => {
                  setSecondsLeft(null);
                  setView("home");
                }}
              >
                Exit practice
              </button>
            </div>
          </>
        )}

        {view === "result" && resultData && (
          <>
            <h1>Result</h1>
            <div className="igk-card">
              <div className="igk-st">
                <div>
                  <b>{resultData.total}</b>total
                </div>
                <div>
                  <b>{resultData.att}</b>attempted
                </div>
                <div>
                  <b style={{ color: "var(--igk-ok)" }}>{resultData.c}</b>
                  correct
                </div>
                <div>
                  <b style={{ color: "var(--igk-bad)" }}>{resultData.w}</b>
                  incorrect
                </div>
                <div>
                  <b>{resultData.total - resultData.att}</b>unattempted
                </div>
                <div>
                  <b>
                    {resultData.att
                      ? Math.round((resultData.c / resultData.att) * 100)
                      : 0}
                    %
                  </b>
                  accuracy
                </div>
                <div>
                  <b>
                    {Math.floor(resultData.sec / 60)}m {resultData.sec % 60}s
                  </b>
                  time
                </div>
              </div>
            </div>

            <div className="igk-card">
              <h2 style={{ marginTop: 0 }}>Topic-wise</h2>
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>Questions</th>
                    <th>Correct</th>
                    <th>Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(resultData.cat).map((k) => (
                    <tr key={k}>
                      <td>{CATS[k]}</td>
                      <td>{resultData.cat[k][0]}</td>
                      <td>{resultData.cat[k][1]}</td>
                      <td>
                        {resultData.cat[k][0]
                          ? Math.round(
                              (resultData.cat[k][1] / resultData.cat[k][0]) *
                                100
                            )
                          : 0}
                        %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h2>Difficulty-wise</h2>
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>Questions</th>
                    <th>Correct</th>
                    <th>Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(resultData.df).map((k) => (
                    <tr key={k}>
                      <td>{DIFF[Number(k) - 1]}</td>
                      <td>{resultData.df[k][0]}</td>
                      <td>{resultData.df[k][1]}</td>
                      <td>
                        {resultData.df[k][0]
                          ? Math.round(
                              (resultData.df[k][1] / resultData.df[k][0]) * 100
                            )
                          : 0}
                        %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2>Question-wise review</h2>
            <div className="igk-card">
              {qs.map((q, i) => {
                const v = answers[i];
                const ok = v !== null && q.o[v].c;
                const correctIdx = q.o.findIndex((o) => o.c);
                return (
                  <div
                    key={q.id}
                    className={`igk-rv ${
                      v === null ? "" : ok ? "ok" : "bad"
                    }`.trim()}
                  >
                    <b>
                      {i + 1}. {q.q}
                    </b>
                    <br />
                    Your answer:{" "}
                    {v === null ? (
                      <i>Not attempted</i>
                    ) : (
                      `${LETTERS[v]}. ${q.o[v].t}`
                    )}{" "}
                    {v === null ? "" : ok ? "✔" : "✖"}
                    <br />
                    Correct:{" "}
                    <b>
                      {LETTERS[correctIdx]}. {q.o[correctIdx].t}
                    </b>
                    <br />
                    <span className="igk-mu">
                      {q.e} <b>Remember:</b> {q.f}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="igk-row">
              {resultData.missed.length > 0 && (
                <button
                  type="button"
                  className="igk-btn"
                  onClick={() =>
                    beginSession(
                      shuffle(
                        resultData.missed.map((m) =>
                          BANK.find((b) => b.id === m.id)
                        )
                      ),
                      "learn",
                      0,
                      ""
                    )
                  }
                >
                  Practise the {resultData.missed.length} missed questions
                </button>
              )}
              <button
                type="button"
                className="igk-btn s"
                onClick={() => setView("home")}
              >
                New practice
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default IndianGkPractice;
