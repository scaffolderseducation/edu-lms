import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  addDoc,
  doc,
  getDocs,
  getDoc,
  query,
  setDoc,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import {
  STUDIO_CATEGORIES,
  HISTORY_PERIODS,
  AGE_GROUPS,
  PROFICIENCY_LEVELS,
  INDIAN_AND_TRICKY_PRONUNCIATION_DICT,
  splitStorySentences,
  runPrivacyAndSafetyScan,
} from "../data/englishStoryStudio/storySchema";
import { SEED_STORIES } from "../data/englishStoryStudio/seedStories";
import { createStoryIllustrations } from "../data/englishStoryStudio/svgStoryIllustrator";
import {
  ACCENT_LOCALES,
  speakModelAudio,
  evaluateSpokenText,
  isSpeechRecognitionSupported,
  listenOnceForSpeech,
} from "../utils/speechStudioAdapter";
import {
  promptOptionalEmailBeforeStart,
  recordLearnerProgress,
} from "../utils/learnerSession";
import "./EnglishStoryStudio.css";

const READING_MODES = [
  { id: "listen", label: "1. Listen & Learn", gated: false, desc: "Hear fluent narration with word-by-word highlighting." },
  { id: "read_along", label: "2. Read Along (Guided)", gated: true, desc: "Hear the sentence first, then speak clearly to unlock the next line." },
  { id: "independent", label: "3. Independent Voice", gated: true, desc: "Read each sentence aloud into your microphone with gentle word coaching." },
  { id: "word_practice", label: "4. Word Practice", gated: false, desc: "Zoom in on tricky or new Indian & English words syllable by syllable." },
  { id: "sentence_practice", label: "5. Sentence Practice", gated: true, desc: "Repeat challenging sentences until steady pronunciation is achieved." },
  { id: "story_mastery", label: "6. Story Mastery", gated: true, desc: "Full story check plus comprehension, vocabulary, and story reflection." },
];

const TEACHER_OVERRIDE_EMAILS = [
  "sarikakjjain@gmail.com",
  "scaffolders.sj@gmail.com",
];

const LS_PROGRESS_KEY = "scaffolders_story_studio_progress_v1";
const LS_DRAFTS_KEY = "scaffolders_story_studio_student_drafts_v1";

function loadLocalProgress() {
  try {
    const raw = localStorage.getItem(LS_PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore storage read error
  }
  return {
    ageGroup: "7-9",
    level: 2,
    completedStoryIds: [],
    sentenceMastery: {}, // { [storyId]: { [sentenceId]: { passed, matchPct, attempts } } }
    lastStoryId: SEED_STORIES[0]?.id || "st-a1",
    difficultWords: [], // [{ word, syllables, stress, soundBreakdown, tip, count }]
    practiceSessions: 0,
    totalWordsMatchedPctSum: 0,
    totalSpokenChecks: 0,
  };
}

function loadLocalDrafts() {
  try {
    const raw = localStorage.getItem(LS_DRAFTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore storage read error
  }
  return [];
}

function getLookupPronunciation(rawWord, storyPronunciationList = []) {
  const clean = String(rawWord || "").replace(/[^a-zA-Z'-]/g, "");
  const lower = clean.toLowerCase();
  const inStory = (storyPronunciationList || []).find(
    (w) => String(w.word || "").toLowerCase() === lower
  );
  if (inStory) return inStory;
  if (INDIAN_AND_TRICKY_PRONUNCIATION_DICT[lower]) {
    return { word: clean, ...INDIAN_AND_TRICKY_PRONUNCIATION_DICT[lower] };
  }
  return {
    word: clean || rawWord,
    syllables: [clean || rawWord],
    stress: String(clean || rawWord).toUpperCase(),
    soundBreakdown: `${clean || rawWord} (speak each letter sound steadily)`,
    commonMistake: "Speaking too quickly or skipping ending consonants",
    tip: "Tap Slow Audio once, pause briefly, and say the word smoothly.",
  };
}

export default function EnglishStoryStudio() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("library");

  // Library state (seed + published stories from Firestore)
  const [publishedRemoteStories, setPublishedRemoteStories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  // Student learning profile & persistence
  const [progress, setProgress] = useState(loadLocalProgress);

  // Active Story Reader state
  const [selectedStoryId, setSelectedStoryId] = useState(
    () => loadLocalProgress().lastStoryId || SEED_STORIES[0].id
  );
  const [readingMode, setReadingMode] = useState("read_along");
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [accent, setAccent] = useState("indian");
  const [speechRate, setSpeechRate] = useState(1.0);
  const [fontSize, setFontSize] = useState("m");
  const [dyslexiaMode, setDyslexiaMode] = useState(false);

  // Live audio / microphone states
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [isSpeakingModel, setIsSpeakingModel] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenResult, setSpokenResult] = useState(null);
  const [unclearNotice, setUnclearNotice] = useState("");
  const [selectedCoachWord, setSelectedCoachWord] = useState(null);
  const [typedPracticeText, setTypedPracticeText] = useState("");

  // Post-story Quiz & Activities state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [reflectionNote, setReflectionNote] = useState("");

  // Lightbox Modal for Illustrations
  const [zoomScene, setZoomScene] = useState(null);

  // History Timeline state
  const [historyPeriodFilter, setHistoryPeriodFilter] = useState("all");
  const [historyRegionFilter, setHistoryRegionFilter] = useState("all");
  const [historyQuery, setHistoryQuery] = useState("");

  // Word Bank instant practice
  const [practisingBankWord, setPractisingBankWord] = useState(null);
  const [wordBankStatus, setWordBankStatus] = useState("");

  // My Story Corner (Child writer)
  const [studentDrafts, setStudentDrafts] = useState(loadLocalDrafts);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftAuthor, setDraftAuthor] = useState("Young Writer");
  const [draftCategory, setDraftCategory] = useState("J");
  const [draftText, setDraftText] = useState("");
  const [draftPrivacy, setDraftPrivacy] = useState("class_review");
  const [parentConsent, setParentConsent] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");

  const stopAudioRef = useRef(() => {});
  const stopListenRef = useRef(() => {});

  // Combine Seed Stories + Remote Published Stories + Approved Student Stories
  const allStories = useMemo(() => {
    const map = new Map();
    SEED_STORIES.forEach((s) => map.set(s.id, s));
    publishedRemoteStories.forEach((s) => {
      if (s && s.id) map.set(s.id, s);
    });
    return Array.from(map.values());
  }, [publishedRemoteStories]);

  const activeStory = useMemo(() => {
    return (
      allStories.find((s) => s.id === selectedStoryId) ||
      allStories[0] ||
      SEED_STORIES[0]
    );
  }, [allStories, selectedStoryId]);

  const currentThreshold = useMemo(() => {
    const prof = PROFICIENCY_LEVELS.find(
      (p) => Number(p.level) === Number(progress.level)
    );
    return prof ? prof.threshold : 0.62;
  }, [progress.level]);

  const isTeacherOrOwner = useMemo(() => {
    if (!user?.email) return false;
    return TEACHER_OVERRIDE_EMAILS.includes(user.email.toLowerCase());
  }, [user]);

  // Auth listener + Firestore remote published stories & progress load
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u || null);
      if (u?.uid) {
        try {
          const snap = await getDoc(doc(db, "storyProgress", u.uid));
          if (snap.exists()) {
            const remote = snap.data();
            setProgress((prev) => ({
              ...prev,
              ...remote,
              sentenceMastery: {
                ...(prev.sentenceMastery || {}),
                ...(remote.sentenceMastery || {}),
              },
            }));
          }
        } catch (e) {
          // keep local progress silently if offline/rules restricted
        }
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    async function loadRemoteStories() {
      try {
        const qPub = query(
          collection(db, "stories"),
          where("status", "==", "published")
        );
        const snap = await getDocs(qPub);
        const items = [];
        snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
        const qSub = query(
          collection(db, "studentSubmissions"),
          where("status", "==", "approved")
        );
        const subSnap = await getDocs(qSub);
        subSnap.forEach((d) => items.push({ id: d.id, ...d.data() }));
        if (active && items.length > 0) {
          setPublishedRemoteStories(items);
        }
      } catch (e) {
        // graceful fallback to built-in seed stories
      }
    }
    loadRemoteStories();
    return () => {
      active = false;
    };
  }, []);

  // Persist local progress whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(LS_PROGRESS_KEY, JSON.stringify(progress));
    } catch (e) {
      // ignore quota error
    }
  }, [progress]);

  // Save synced progress helper
  const syncProgressRemote = async (nextProg) => {
    recordLearnerProgress("englishStory", {
      completedStories: (nextProg?.completedStoryIds || []).length,
      practiceSessions: nextProg?.practiceSessions || 0,
    });
    if (!user?.uid) return;
    try {
      await setDoc(
        doc(db, "storyProgress", user.uid),
        {
          ...nextProg,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      // silent fallback
    }
  };

  useEffect(() => {
    return () => {
      stopAudioRef.current();
      stopListenRef.current();
    };
  }, []);

  // Library filtering
  const filteredStories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allStories.filter((st) => {
      if (selectedCategory !== "ALL" && st.category !== selectedCategory) {
        return false;
      }
      if (
        progress.ageGroup &&
        selectedCategory === "ALL" &&
        !q &&
        st.ageGroup &&
        st.ageGroup !== progress.ageGroup
      ) {
        // keep all visible if user searches or filters, but sort matching age first
        return true;
      }
      if (!q) return true;
      return (
        String(st.title || "").toLowerCase().includes(q) ||
        String(st.text || "").toLowerCase().includes(q) ||
        String(st.personality || "").toLowerCase().includes(q) ||
        String(st.region || "").toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const aMatch = a.ageGroup === progress.ageGroup ? 0 : 1;
      const bMatch = b.ageGroup === progress.ageGroup ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [allStories, selectedCategory, searchTerm, progress.ageGroup]);

  const todayStory = useMemo(() => {
    const dayNum = Math.floor(Date.now() / 86400000);
    const matching = allStories.filter((s) => s.ageGroup === progress.ageGroup);
    const pool = matching.length ? matching : allStories;
    return pool[dayNum % pool.length] || SEED_STORIES[0];
  }, [allStories, progress.ageGroup]);

  const historyStoryOfWeek = useMemo(() => {
    const weekNum = Math.floor(Date.now() / (86400000 * 7));
    const hist = allStories.filter((s) => s.category === "K");
    return hist[weekNum % Math.max(1, hist.length)] || allStories[0];
  }, [allStories]);

  const historyStoriesFiltered = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    return allStories.filter((st) => {
      if (st.category !== "K") return false;
      if (historyPeriodFilter !== "all" && st.period !== historyPeriodFilter) {
        return false;
      }
      if (
        historyRegionFilter !== "all" &&
        !String(st.region || "")
          .toLowerCase()
          .includes(historyRegionFilter.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(st.title || "").toLowerCase().includes(q) ||
        String(st.personality || "").toLowerCase().includes(q) ||
        String(st.region || "").toLowerCase().includes(q) ||
        String(st.text || "").toLowerCase().includes(q)
      );
    });
  }, [allStories, historyPeriodFilter, historyRegionFilter, historyQuery]);

  // Open a story inside the Voice Studio
  const openStoryInStudio = (storyId, preferredMode = readingMode) => {
    const startStory = () => {
      stopAudioRef.current();
      stopListenRef.current();
      setSelectedStoryId(storyId);
      setReadingMode(preferredMode);
      setSentenceIndex(0);
      setSpokenResult(null);
      setUnclearNotice("");
      setSelectedCoachWord(null);
      setTypedPracticeText("");
      setQuizAnswers({});
      setActiveTab("studio");
      setProgress((prev) => {
        const next = { ...prev, lastStoryId: storyId };
        syncProgressRemote(next);
        return next;
      });
    };
    promptOptionalEmailBeforeStart("English Story & Speaking Studio", startStory);
  };

  const sentences = useMemo(() => {
    if (Array.isArray(activeStory?.sentences) && activeStory.sentences.length > 0) {
      return activeStory.sentences;
    }
    return splitStorySentences(activeStory?.text || "");
  }, [activeStory]);

  const currentSentence = sentences[sentenceIndex] || sentences[0] || { id: "s1", text: "" };
  const activeModeMeta = READING_MODES.find((m) => m.id === readingMode) || READING_MODES[0];

  const isCurrentSentenceUnlocked = useMemo(() => {
    if (!activeModeMeta.gated) return true;
    const mastery = progress.sentenceMastery?.[activeStory.id]?.[currentSentence.id];
    return Boolean(mastery?.passed);
  }, [activeModeMeta.gated, progress.sentenceMastery, activeStory.id, currentSentence.id]);

  const currentSentenceScene = useMemo(() => {
    return (activeStory?.scenes || []).find(
      (sc) => sc.sentenceId === currentSentence.id
    );
  }, [activeStory?.scenes, currentSentence.id]);

  // Record a spoken/practised evaluation result cleanly
  const applyEvaluationOutcome = (transcript, confidence = null) => {
    const res = evaluateSpokenText({
      expectedText: currentSentence.text,
      spokenTranscript: transcript,
      asrConfidence: confidence,
      threshold: currentThreshold,
    });
    setSpokenResult(res);
    setUnclearNotice("");

    setProgress((prev) => {
      const prevStoryMap = prev.sentenceMastery?.[activeStory.id] || {};
      const prevSent = prevStoryMap[currentSentence.id] || { passed: false, attempts: 0 };
      const nextSent = {
        passed: prevSent.passed || res.passed,
        matchPct: Math.max(prevSent.matchPct || 0, res.wordMatchRatio),
        attempts: (prevSent.attempts || 0) + 1,
      };
      const nextStoryMap = { ...prevStoryMap, [currentSentence.id]: nextSent };
      const nextMastery = { ...prev.sentenceMastery, [activeStory.id]: nextStoryMap };

      // Update Difficult Words bank for unclear words
      const nextBank = [...(prev.difficultWords || [])];
      if (!res.passed && res.unclearWords.length > 0) {
        res.unclearWords.slice(0, 3).forEach((uw) => {
          const info = getLookupPronunciation(uw, activeStory.pronunciationWords);
          const idx = nextBank.findIndex(
            (b) => b.word.toLowerCase() === info.word.toLowerCase()
          );
          if (idx >= 0) {
            nextBank[idx] = { ...nextBank[idx], count: (nextBank[idx].count || 1) + 1 };
          } else {
            nextBank.push({ ...info, count: 1 });
          }
        });
      }

      const allDone = sentences.every((s) => nextStoryMap[s.id]?.passed);
      const completedSet = new Set(prev.completedStoryIds || []);
      if (allDone) completedSet.add(activeStory.id);

      const next = {
        ...prev,
        sentenceMastery: nextMastery,
        difficultWords: nextBank,
        completedStoryIds: Array.from(completedSet),
        practiceSessions: (prev.practiceSessions || 0) + 1,
        totalWordsMatchedPctSum:
          (prev.totalWordsMatchedPctSum || 0) + res.wordMatchRatio,
        totalSpokenChecks: (prev.totalSpokenChecks || 0) + 1,
      };
      syncProgressRemote(next);
      return next;
    });

    if (!res.passed && res.unclearWords.length > 0) {
      setSelectedCoachWord(
        getLookupPronunciation(res.unclearWords[0], activeStory.pronunciationWords)
      );
    }
  };

  const handlePlaySentenceAudio = (customRate = speechRate, textOverride = null) => {
    stopAudioRef.current();
    setIsSpeakingModel(true);
    setActiveWordIdx(0);
    stopAudioRef.current = speakModelAudio({
      text: textOverride || currentSentence.text,
      accent,
      rate: customRate,
      onBoundaryWord: (idx) => setActiveWordIdx(idx),
      onEnd: () => {
        setIsSpeakingModel(false);
        setActiveWordIdx(-1);
      },
    });
  };

  const handleStartMicrophone = () => {
    stopAudioRef.current();
    stopListenRef.current();
    setUnclearNotice("");
    setIsListening(true);
    stopListenRef.current = listenOnceForSpeech({
      accent,
      onResult: ({ transcript, confidence }) => {
        setIsListening(false);
        applyEvaluationOutcome(transcript, confidence);
      },
      onUnclearOrError: (msg) => {
        setIsListening(false);
        setUnclearNotice(msg || "I couldn't hear you clearly. Let's try again.");
      },
    });
  };

  const handleWordClick = (word) => {
    const info = getLookupPronunciation(word, activeStory.pronunciationWords);
    setSelectedCoachWord(info);
    speakModelAudio({
      text: info.word,
      accent,
      rate: 0.78,
    });
  };

  const handleTeacherUnlockSentence = () => {
    if (!isTeacherOrOwner) return;
    setProgress((prev) => {
      const prevStoryMap = prev.sentenceMastery?.[activeStory.id] || {};
      const next = {
        ...prev,
        sentenceMastery: {
          ...prev.sentenceMastery,
          [activeStory.id]: {
            ...prevStoryMap,
            [currentSentence.id]: {
              passed: true,
              matchPct: 100,
              attempts: (prevStoryMap[currentSentence.id]?.attempts || 0) + 1,
              teacherOverrideBy: user.email,
            },
          },
        },
      };
      syncProgressRemote(next);
      return next;
    });
    setSpokenResult({
      passed: true,
      wordMatchRatio: 100,
      recognitionConfidence: null,
      unclearWords: [],
      sourceLabel: `Unlocked by Teacher (${user.email})`,
    });
  };

  const handleNextSentence = () => {
    if (!isCurrentSentenceUnlocked) return;
    stopAudioRef.current();
    stopListenRef.current();
    setSpokenResult(null);
    setUnclearNotice("");
    setSelectedCoachWord(null);
    setTypedPracticeText("");
    if (sentenceIndex < sentences.length - 1) {
      setSentenceIndex((i) => i + 1);
    } else {
      // Mark story completed
      setProgress((prev) => {
        const nextSet = new Set(prev.completedStoryIds || []);
        nextSet.add(activeStory.id);
        const next = { ...prev, completedStoryIds: Array.from(nextSet) };
        syncProgressRemote(next);
        return next;
      });
    }
  };

  const handlePrevSentence = () => {
    stopAudioRef.current();
    stopListenRef.current();
    setSpokenResult(null);
    setUnclearNotice("");
    setSentenceIndex((i) => Math.max(0, i - 1));
  };

  // Word Bank Practice
  const handlePractiseBankWord = (entry) => {
    setPractisingBankWord(entry.word);
    setWordBankStatus("Listening... say the word clearly!");
    if (!isSpeechRecognitionSupported()) {
      speakModelAudio({ text: entry.word, accent, rate: 0.72 });
      setWordBankStatus(
        "Model pronunciation played. Repeat aloud twice! Tap 'Mark Practised' when ready."
      );
      return;
    }
    listenOnceForSpeech({
      accent,
      onResult: ({ transcript, confidence }) => {
        const res = evaluateSpokenText({
          expectedText: entry.word,
          spokenTranscript: transcript,
          asrConfidence: confidence,
          threshold: 0.75,
        });
        if (res.passed) {
          setWordBankStatus(`Great job! "${entry.word}" sounded clear (${res.wordMatchRatio}% match). Removed from practice bank.`);
          setProgress((prev) => {
            const next = {
              ...prev,
              difficultWords: (prev.difficultWords || []).filter(
                (w) => w.word.toLowerCase() !== entry.word.toLowerCase()
              ),
            };
            syncProgressRemote(next);
            return next;
          });
          setPractisingBankWord(null);
        } else {
          setWordBankStatus(
            `Good try! You sounded close ("${transcript}"). Listen once slowly and tap Practise again.`
          );
        }
      },
      onUnclearOrError: (msg) => {
        setWordBankStatus(msg || "I couldn't hear you clearly. Let's try again.");
      },
    });
  };

  // My Story Corner handlers
  const handleTxtUpload = (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = String(e.target?.result || "").slice(0, 6000);
      setDraftText(content);
      if (!draftTitle) {
        setDraftTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    };
    reader.readAsText(file);
  };

  const buildStudentStoryPackage = (status) => {
    const sents = splitStorySentences(draftText);
    const { cover, scenes } = createStoryIllustrations({
      title: draftTitle || "My Story",
      paletteKey: "sky",
      motif: "book",
      isHistory: false,
      sceneDescriptions: [
        { sentenceId: sents[0]?.id || "s1", desc: "Student story opening" },
        { sentenceId: sents[Math.floor(sents.length / 2)]?.id || "s1", desc: "Student story middle" },
        { sentenceId: sents[sents.length - 1]?.id || "s1", desc: "Student story ending" },
      ],
    });
    return {
      id: `usr-${Date.now()}`,
      title: draftTitle.trim(),
      authorAlias: (draftAuthor || "Young Writer").trim(),
      category: draftCategory,
      ageGroup: progress.ageGroup,
      level: progress.level,
      text: draftText.trim(),
      sentences: sents,
      cover,
      scenes,
      vocabulary: [],
      pronunciationWords: [],
      questions: [],
      moral: "Created with curiosity in My Story Corner.",
      privacyLevel: draftPrivacy,
      parentConsentConfirmed: parentConsent,
      status, // "draft" | "submitted"
      createdAt: new Date().toISOString(),
    };
  };

  const handleSaveOrSubmitStudentStory = async (submitForReview) => {
    setDraftMessage("");
    if (draftTitle.trim().length < 3 || splitStorySentences(draftText).length < 3) {
      setDraftMessage("Please write a clear title and at least 3 complete sentences for your story.");
      return;
    }
    const safetyIssues = runPrivacyAndSafetyScan(`${draftTitle} ${draftText} ${draftAuthor}`);
    if (safetyIssues.length > 0) {
      setDraftMessage(
        `Safety check paused submission: ${safetyIssues.join(" ")} Please remove personal info before saving.`
      );
      return;
    }
    if (submitForReview && !parentConsent) {
      setDraftMessage(
        "Parent or Guardian confirmation is required before submitting a child's story for teacher review."
      );
      return;
    }

    const pkg = buildStudentStoryPackage(submitForReview ? "submitted" : "draft");
    const updatedDrafts = [pkg, ...studentDrafts];
    setStudentDrafts(updatedDrafts);
    try {
      localStorage.setItem(LS_DRAFTS_KEY, JSON.stringify(updatedDrafts));
    } catch (e) {
      // ignore storage error
    }

    if (submitForReview) {
      try {
        await addDoc(collection(db, "studentSubmissions"), {
          ...pkg,
          userId: user?.uid || "guest",
          submittedAt: serverTimestamp(),
        });
        setDraftMessage(
          "Submitted for Teacher Review! You can also preview and practise speaking it now."
        );
      } catch (e) {
        setDraftMessage(
          "Saved locally and queued for review (connect your account or internet to sync to teachers)."
        );
      }
    } else {
      setDraftMessage("Saved safely as your Private Draft!");
    }
  };

  const storyMasteredCount = (progress.completedStoryIds || []).length;
  const avgWordMatch = progress.totalSpokenChecks
    ? Math.round(progress.totalWordsMatchedPctSum / progress.totalSpokenChecks)
    : 0;

  return (
    <div className="ess-page">
      {/* HERO & LEARNER PROFILE STRIP */}
      <header className="ess-hero">
        <div className="ess-hero-inner">
          <div>
            <span className="ess-kicker">
              100% Free Interactive Reading &amp; Pronunciation Coach
            </span>
            <h1>English Story &amp; Speaking Studio</h1>
            <p>
              Illustrated stories across Indian culture, Panchatantra, Science, and{" "}
              <strong>Indian History</strong> — read along, listen in{" "}
              <strong>Indian, British, or American English</strong>, practise tricky words aloud,
              and grow your reading confidence one sentence at a time.
            </p>
          </div>

          <div className="ess-profile-strip" aria-label="Learner Profile Settings">
            <div className="ess-profile-field">
              <label htmlFor="ess-age-select">Age Group</label>
              <select
                id="ess-age-select"
                value={progress.ageGroup}
                onChange={(e) => {
                  const next = { ...progress, ageGroup: e.target.value };
                  setProgress(next);
                  syncProgressRemote(next);
                }}
              >
                {AGE_GROUPS.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="ess-profile-field">
              <label htmlFor="ess-level-select">Speaking Level</label>
              <select
                id="ess-level-select"
                value={progress.level}
                onChange={(e) => {
                  const next = { ...progress, level: Number(e.target.value) };
                  setProgress(next);
                  syncProgressRemote(next);
                }}
              >
                {PROFICIENCY_LEVELS.map((lv) => (
                  <option key={lv.level} value={lv.level}>
                    {lv.name} ({Math.round(lv.threshold * 100)}%)
                  </option>
                ))}
              </select>
            </div>
            {isTeacherOrOwner && (
              <Link to="/admin/story-generator" className="ess-btn-amber" style={{ textDecoration: "none" }}>
                Teacher Story Generator →
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="ess-main">
        {/* TOP NAVIGATION TABS */}
        <nav className="ess-tabs" aria-label="English Story Studio Sections">
          <button
            type="button"
            className={`ess-tab-btn ${activeTab === "library" ? "active" : ""}`}
            onClick={() => setActiveTab("library")}
          >
            Story Library ({allStories.length} Live / 500 Plan)
          </button>
          <button
            type="button"
            className={`ess-tab-btn ${activeTab === "studio" ? "active" : ""}`}
            onClick={() => setActiveTab("studio")}
          >
            Read-Along &amp; Voice Studio
          </button>
          <button
            type="button"
            className={`ess-tab-btn ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            Indian History Explorer
          </button>
          <button
            type="button"
            className={`ess-tab-btn ${activeTab === "progress" ? "active" : ""}`}
            onClick={() => setActiveTab("progress")}
          >
            Difficult Words ({progress.difficultWords?.length || 0}) &amp; Progress
          </button>
          <button
            type="button"
            className={`ess-tab-btn ${activeTab === "writer" ? "active" : ""}`}
            onClick={() => setActiveTab("writer")}
          >
            My Story Corner
          </button>
        </nav>

        {/* ================= TAB 1: LIBRARY ================= */}
        {activeTab === "library" && (
          <section>
            <div className="ess-highlights">
              <div className="ess-highlight-card today-accent">
                <div>
                  <div className="ess-badge-row">
                    <span className="ess-pill level">Today&apos;s English Story</span>
                    <span className="ess-pill free">100% Free</span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{todayStory.title}</h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "#334155" }}>
                    {todayStory.readingMinutes || 2} min read · Ages {todayStory.ageGroup} · Level{" "}
                    {todayStory.level}
                  </p>
                </div>
                <button
                  type="button"
                  className="ess-btn-primary"
                  onClick={() => openStoryInStudio(todayStory.id, "read_along")}
                >
                  Start Today&apos;s Read-Along →
                </button>
              </div>

              <div className="ess-highlight-card history-accent">
                <div>
                  <div className="ess-badge-row">
                    <span className="ess-pill history">History Story of the Week</span>
                    <span className="ess-pill free">Verified Sources</span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{historyStoryOfWeek.title}</h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "#78350f" }}>
                    {historyStoryOfWeek.region || "India"} ·{" "}
                    {historyStoryOfWeek.evidenceLabel || "Documented History"}
                  </p>
                </div>
                <button
                  type="button"
                  className="ess-btn-amber"
                  onClick={() => openStoryInStudio(historyStoryOfWeek.id, "read_along")}
                >
                  Explore History Story →
                </button>
              </div>

              <div className="ess-highlight-card">
                <div>
                  <div className="ess-badge-row">
                    <span className="ess-pill">Continue Reading</span>
                    <span className="ess-pill free">{storyMasteredCount} Completed</span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{activeStory.title}</h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "#475569" }}>
                    Unlimited free speaking retries · {progress.difficultWords?.length || 0} words in your practice bank
                  </p>
                </div>
                <button
                  type="button"
                  className="ess-btn-emerald"
                  onClick={() => openStoryInStudio(activeStory.id, readingMode)}
                >
                  Resume Studio →
                </button>
              </div>
            </div>

            <div className="ess-filters">
              <div className="ess-search-row">
                <input
                  type="search"
                  className="ess-search-input"
                  placeholder="Search stories by title, hero, state, or topic (e.g. Rudrama, Ashoka, Moon)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span className="ess-pill">
                  Showing {filteredStories.length} published stories
                </span>
              </div>
              <div className="ess-cat-pills" role="group" aria-label="Story Categories">
                <button
                  type="button"
                  className={`ess-cat-pill ${selectedCategory === "ALL" ? "active" : ""}`}
                  onClick={() => setSelectedCategory("ALL")}
                >
                  All Categories ({allStories.length})
                </button>
                {STUDIO_CATEGORIES.map((cat) => (
                  <button
                    key={cat.code}
                    type="button"
                    className={`ess-cat-pill ${selectedCategory === cat.code ? "active" : ""}`}
                    onClick={() => setSelectedCategory(cat.code)}
                  >
                    {cat.code}: {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="ess-story-grid">
              {filteredStories.map((st) => {
                const catName =
                  STUDIO_CATEGORIES.find((c) => c.code === st.category)?.name || st.category;
                const isDone = (progress.completedStoryIds || []).includes(st.id);
                return (
                  <article key={st.id} className="ess-story-card">
                    <img
                      className="ess-cover-img"
                      src={st.cover?.src}
                      alt={st.cover?.alt || `Illustration for ${st.title}`}
                    />
                    <div className="ess-story-body">
                      <div className="ess-badge-row">
                        <span className={`ess-pill ${st.category === "K" ? "history" : "level"}`}>
                          {st.category}: {catName}
                        </span>
                        <span className="ess-pill free">Free</span>
                        {isDone && <span className="ess-pill free">Completed ✓</span>}
                      </div>
                      <h3 className="ess-story-title">{st.title}</h3>
                      <div className="ess-story-meta">
                        Ages {st.ageGroup} · Level {st.level} · {st.wordCount || 80} words ·{" "}
                        {st.scenes?.length || 3} scene drawings
                      </div>
                      <div style={{ marginTop: "auto", paddingTop: "8px" }}>
                        <button
                          type="button"
                          className="ess-btn-primary"
                          style={{ width: "100%" }}
                          onClick={() => openStoryInStudio(st.id, "read_along")}
                        >
                          Open Story Studio
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= TAB 2: READ-ALONG & VOICE STUDIO ================= */}
        {activeTab === "studio" && (
          <section className={`ess-studio-shell ess-font-${fontSize} ${dyslexiaMode ? "ess-dyslexia-mode" : ""}`}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px", alignItems: "center" }}>
              <div>
                <div className="ess-badge-row">
                  <span className="ess-pill free">Free Unlimited Practice</span>
                  <span className="ess-pill level">
                    Sentence {sentenceIndex + 1} of {sentences.length}
                  </span>
                  {activeStory.evidenceLabel && (
                    <span className="ess-pill history">{activeStory.evidenceLabel}</span>
                  )}
                </div>
                <h2 style={{ margin: "6px 0 2px" }}>{activeStory.title}</h2>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#475569" }}>
                  {activeModeMeta.desc}
                </p>
              </div>
              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() => setActiveTab("library")}
              >
                ← Change Story
              </button>
            </div>

            {/* 6 READING MODES */}
            <div className="ess-mode-strip" role="tablist" aria-label="Reading Modes">
              {READING_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={readingMode === m.id}
                  className={`ess-mode-btn ${readingMode === m.id ? "active" : ""}`}
                  onClick={() => {
                    setReadingMode(m.id);
                    setSpokenResult(null);
                    setUnclearNotice("");
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* ACCESSIBILITY & VOICE TOOLBAR */}
            <div className="ess-a11y-bar">
              <label>
                Accent:{" "}
                <select value={accent} onChange={(e) => setAccent(e.target.value)}>
                  {Object.entries(ACCENT_LOCALES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Speed:{" "}
                <select
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                >
                  <option value={1}>Normal (1.0x)</option>
                  <option value={0.72}>Slow Learner Mode (0.72x)</option>
                </select>
              </label>

              <label>
                Text Size:{" "}
                <select value={fontSize} onChange={(e) => setFontSize(e.target.value)}>
                  <option value="s">Standard</option>
                  <option value="m">Large</option>
                  <option value="l">Extra Large</option>
                </select>
              </label>

              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() => setDyslexiaMode((v) => !v)}
              >
                {dyslexiaMode ? "Dyslexia Spacing: ON" : "Dyslexia Spacing: OFF"}
              </button>
            </div>

            {/* MODE 4 VIEW: DEDICATED WORD PRACTICE CARDS */}
            {readingMode === "word_practice" ? (
              <div className="ess-reader-stage">
                <h3 style={{ marginTop: 0 }}>Key Words to Master in This Story</h3>
                <p style={{ fontSize: "0.9rem", color: "#475569" }}>
                  Tap any word card to hear it clearly, inspect syllables, and practise aloud.
                </p>
                <div className="ess-story-grid">
                  {(activeStory.pronunciationWords || []).map((pw) => (
                    <div key={pw.word} className="ess-quiz-card">
                      <strong style={{ fontSize: "1.2rem", color: "#1d4ed8" }}>{pw.word}</strong>
                      <div style={{ fontSize: "0.84rem", marginTop: "4px" }}>
                        Syllables: <strong>{pw.syllables?.join(" · ")}</strong>
                      </div>
                      <div style={{ fontSize: "0.84rem" }}>
                        Stress: <strong>{pw.stress}</strong>
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "#475569", marginTop: "4px" }}>
                        {pw.soundBreakdown}
                      </div>
                      <div className="ess-controls-row">
                        <button
                          type="button"
                          className="ess-btn-secondary"
                          onClick={() => speakModelAudio({ text: pw.word, accent, rate: 0.72 })}
                        >
                          Hear Slowly
                        </button>
                        <button
                          type="button"
                          className="ess-btn-primary"
                          onClick={() => handleWordClick(pw.word)}
                        >
                          Coach Card
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* SENTENCE READER STAGE */
              <div className="ess-reader-stage">
                <p className="ess-active-sentence" aria-live="polite">
                  {currentSentence.text.split(/\s+/).filter(Boolean).map((tok, idx) => {
                    const cleanLower = tok.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
                    const isPractice = (progress.difficultWords || []).some(
                      (dw) => dw.word.toLowerCase() === cleanLower
                    );
                    const isActiveToken = isSpeakingModel && activeWordIdx === idx;
                    return (
                      <React.Fragment key={`${currentSentence.id}-${idx}`}>
                        <span
                          role="button"
                          tabIndex={0}
                          title="Click word to hear pronunciation and syllables"
                          className={`ess-word-token ${isActiveToken ? "spoken-active" : ""} ${
                            isPractice ? "needs-practice" : ""
                          }`}
                          onClick={() => handleWordClick(tok)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleWordClick(tok);
                            }
                          }}
                        >
                          {tok}
                        </span>{" "}
                      </React.Fragment>
                    );
                  })}
                </p>

                {/* INLINE SCENE ILLUSTRATION ATTACHED TO SENTENCE */}
                {currentSentenceScene && (
                  <div className="ess-scene-inline">
                    <img
                      src={currentSentenceScene.src}
                      alt={currentSentenceScene.alt}
                      onClick={() => setZoomScene(currentSentenceScene)}
                    />
                    <div className="ess-scene-caption">
                      <span>
                        <strong>Scene Illustration:</strong> {currentSentenceScene.alt}
                      </span>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="ess-btn-secondary"
                          onClick={() =>
                            speakModelAudio({
                              text: currentSentenceScene.spokenDescription || currentSentenceScene.alt,
                              accent,
                              rate: 0.9,
                            })
                          }
                        >
                          Tell me about the picture
                        </button>
                        <button
                          type="button"
                          className="ess-btn-secondary"
                          onClick={() => setZoomScene(currentSentenceScene)}
                        >
                          Enlarge Picture
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* AUDIO & MICROPHONE CONTROLS */}
                <div className="ess-controls-row">
                  <button
                    type="button"
                    className="ess-btn-secondary"
                    onClick={() => handlePlaySentenceAudio(speechRate)}
                  >
                    {isSpeakingModel ? "Playing Audio..." : "Listen to Sentence"}
                  </button>
                  <button
                    type="button"
                    className="ess-btn-secondary"
                    onClick={() => handlePlaySentenceAudio(0.7)}
                  >
                    Hear Slowly (0.7x)
                  </button>
                  <button
                    type="button"
                    className="ess-btn-primary"
                    disabled={isListening}
                    onClick={handleStartMicrophone}
                  >
                    {isListening ? "Listening... Speak Now" : "Speak Sentence Aloud"}
                  </button>
                </div>

                {/* Keyboard/Headless Practice Fallback if browser has no Web SpeechRecognition or user is practising quietly */}
                <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="No mic right now? Read aloud, then type or check spoken words here..."
                    value={typedPracticeText}
                    onChange={(e) => setTypedPracticeText(e.target.value)}
                    style={{ flex: "1 1 260px", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
                  />
                  <button
                    type="button"
                    className="ess-btn-secondary"
                    onClick={() => {
                      if (!typedPracticeText.trim()) return;
                      applyEvaluationOutcome(typedPracticeText.trim(), null);
                    }}
                  >
                    Check Attempt
                  </button>
                </div>

                {/* FAIRNESS NOTICE FOR UNCLEAR SPEECH / MIC SILENCE */}
                {unclearNotice && (
                  <div className="ess-feedback-info" role="status">
                    <strong>No penalty — let&apos;s try again:</strong> {unclearNotice}
                  </div>
                )}

                {/* GENTLE FEEDBACK PANEL */}
                {spokenResult && spokenResult.passed && (
                  <div className="ess-feedback-emerald" role="status">
                    <strong>Well done! You read clearly ({spokenResult.wordMatchRatio}% word match).</strong>
                    <div style={{ fontSize: "0.82rem", color: "#065f46", marginTop: "4px" }}>
                      {spokenResult.sourceLabel}
                      {spokenResult.recognitionConfidence !== null &&
                        ` · Mic recognition confidence: ${spokenResult.recognitionConfidence}%`}
                    </div>
                  </div>
                )}

                {spokenResult && !spokenResult.passed && (
                  <div className="ess-feedback-amber" role="status">
                    <strong style={{ fontSize: "1.02rem", color: "#92400e" }}>
                      Good try! Let&apos;s practise this word once more before moving ahead.
                    </strong>
                    <div style={{ marginTop: "6px", fontSize: "0.88rem" }}>
                      Word match achieved: <strong>{spokenResult.wordMatchRatio}%</strong> (goal for Level{" "}
                      {progress.level}: {Math.round(currentThreshold * 100)}%). Unlimited retries are 100% free!
                    </div>
                    {spokenResult.unclearWords.length > 0 && (
                      <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                        <span>Practise words:</span>
                        {spokenResult.unclearWords.slice(0, 4).map((w) => (
                          <button
                            key={w}
                            type="button"
                            className="ess-btn-amber"
                            onClick={() => handleWordClick(w)}
                          >
                            Hear &amp; Coach: &ldquo;{w}&rdquo;
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SELECTED WORD PRONUNCIATION COACH CARD */}
                {selectedCoachWord && (
                  <div className="ess-feedback-info">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <strong style={{ fontSize: "1.1rem", color: "#0369a1" }}>
                        Word Coach: {selectedCoachWord.word}
                      </strong>
                      <button
                        type="button"
                        className="ess-btn-secondary"
                        onClick={() =>
                          speakModelAudio({ text: selectedCoachWord.word, accent, rate: 0.72 })
                        }
                      >
                        Listen Slowly
                      </button>
                    </div>
                    <div style={{ fontSize: "0.88rem", marginTop: "6px" }}>
                      <strong>Syllables:</strong> {selectedCoachWord.syllables?.join(" · ")} |{" "}
                      <strong>Stress:</strong> {selectedCoachWord.stress}
                    </div>
                    <div style={{ fontSize: "0.86rem", marginTop: "4px" }}>
                      <strong>Sound guide:</strong> {selectedCoachWord.soundBreakdown}
                    </div>
                    <div style={{ fontSize: "0.86rem", marginTop: "4px", color: "#475569" }}>
                      <strong>Helpful tip:</strong> {selectedCoachWord.tip}
                    </div>
                  </div>
                )}

                {/* STRICT PRONUNCIATION-GATED NAVIGATION FOOTER */}
                <div className="ess-controls-row" style={{ justifyContent: "space-between", borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
                  <button
                    type="button"
                    className="ess-btn-secondary"
                    disabled={sentenceIndex === 0}
                    onClick={handlePrevSentence}
                  >
                    ← Previous Sentence
                  </button>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                    {activeModeMeta.gated && !isCurrentSentenceUnlocked && isTeacherOrOwner && (
                      <button
                        type="button"
                        className="ess-btn-amber"
                        onClick={handleTeacherUnlockSentence}
                      >
                        Teacher Unlock Override
                      </button>
                    )}

                    <button
                      type="button"
                      className="ess-btn-primary"
                      disabled={activeModeMeta.gated && !isCurrentSentenceUnlocked}
                      onClick={handleNextSentence}
                    >
                      {activeModeMeta.gated && !isCurrentSentenceUnlocked
                        ? "Practise Sentence Above to Unlock Next →"
                        : sentenceIndex === sentences.length - 1
                        ? "Finish Story & Review Exercises ✓"
                        : "Next Sentence →"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VOCABULARY, COMPREHENSION & REFLECTION ACTIVITIES */}
            <div className="ess-section-box">
              <h3 style={{ marginTop: 0 }}>Story Vocabulary, Questions &amp; Reflection</h3>
              {Array.isArray(activeStory.vocabulary) && activeStory.vocabulary.length > 0 && (
                <div style={{ marginBottom: "18px" }}>
                  <h4>Key Vocabulary (Tap to Hear)</h4>
                  <div className="ess-story-grid">
                    {activeStory.vocabulary.map((v) => (
                      <div key={v.word} className="ess-quiz-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong>{v.word}</strong>
                          <button
                            type="button"
                            className="ess-btn-secondary"
                            onClick={() => speakModelAudio({ text: `${v.word}. ${v.meaning}`, accent, rate: 0.9 })}
                          >
                            Hear
                          </button>
                        </div>
                        <p style={{ margin: "6px 0 4px", fontSize: "0.86rem" }}>{v.meaning}</p>
                        <p style={{ margin: 0, fontSize: "0.8rem", color: "#475569" }}>
                          <em>Example: {v.example}</em>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(activeStory.questions) && activeStory.questions.length > 0 && (
                <div>
                  <h4>Comprehension Check (5 Questions)</h4>
                  {activeStory.questions.map((qItem, qi) => {
                    const chosen = quizAnswers[qi];
                    const isPicked = typeof chosen === "number";
                    const isCorrect = isPicked && chosen === qItem.a;
                    return (
                      <div key={qItem.q} className="ess-quiz-card">
                        <strong>
                          Q{qi + 1}. {qItem.q}
                        </strong>
                        <div className="ess-quiz-options">
                          {qItem.options.map((opt, oi) => (
                            <button
                              key={opt}
                              type="button"
                              className={`ess-quiz-option ${
                                chosen === oi
                                  ? oi === qItem.a
                                    ? "selected-ok"
                                    : "selected-hint"
                                  : ""
                              }`}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))
                              }
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {isPicked && (
                          <div style={{ marginTop: "8px", fontSize: "0.85rem", color: isCorrect ? "#166534" : "#92400e" }}>
                            {isCorrect
                              ? `Well done! ${qItem.why}`
                              : `Good try! Let's look closer: ${qItem.why}`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="ess-quiz-card">
                <strong>Moral &amp; Your Spoken Reflection:</strong>{" "}
                <span>{activeStory.moral}</span>
                <textarea
                  rows={2}
                  placeholder="Write or practise saying what you learned from this story..."
                  value={reflectionNote}
                  onChange={(e) => setReflectionNote(e.target.value)}
                  style={{ width: "100%", marginTop: "8px", padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
                {activeStory.category === "K" && (
                  <div style={{ marginTop: "10px", fontSize: "0.84rem", color: "#78350f" }}>
                    <strong>Legend vs Documented History Note:</strong>{" "}
                    {activeStory.evidenceLabel || "Documented History"} |{" "}
                    <strong>References:</strong>{" "}
                    {(activeStory.references || []).join(" · ")}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= TAB 3: INDIAN HISTORY EXPLORER ================= */}
        {activeTab === "history" && (
          <section>
            <div className="ess-studio-shell" style={{ marginBottom: "18px" }}>
              <h2 style={{ marginTop: 0 }}>Indian History: Discover India Through Stories</h2>
              <p style={{ color: "#475569", marginBottom: "14px" }}>
                Explore verified stories from Ancient, Medieval, Modern (to 1947), Post-Independence,
                and <strong>Regional History including Telangana &amp; Andhra Pradesh</strong>. Every
                history story clearly labels documented evidence versus traditional legends and cites
                trusted educational references.
              </p>

              {/* CHRONOLOGICAL TIMELINE */}
              <div className="ess-timeline-bar">
                <button
                  type="button"
                  className={`ess-timeline-step ${historyPeriodFilter === "all" ? "active" : ""}`}
                  onClick={() => setHistoryPeriodFilter("all")}
                >
                  <strong>All Periods</strong>
                  <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                    Complete Timeline (100-story roadmap)
                  </div>
                </button>
                {HISTORY_PERIODS.map((per) => (
                  <button
                    key={per.id}
                    type="button"
                    className={`ess-timeline-step ${historyPeriodFilter === per.id ? "active" : ""}`}
                    onClick={() => setHistoryPeriodFilter(per.id)}
                  >
                    <strong>{per.label}</strong>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>{per.era}</div>
                  </button>
                ))}
              </div>

              <div className="ess-search-row">
                <input
                  type="search"
                  className="ess-search-input"
                  placeholder="Filter by historical personality, event, or kingdom (e.g. Rudrama, Ashoka, Kalam)..."
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                />
                <select
                  value={historyRegionFilter}
                  onChange={(e) => setHistoryRegionFilter(e.target.value)}
                  style={{ padding: "10px", borderRadius: "10px", border: "1px solid #cbd5e1" }}
                >
                  <option value="all">All Regions of India</option>
                  <option value="Telangana">Telangana &amp; Deccan</option>
                  <option value="Pan-India">Pan-India &amp; National</option>
                  <option value="Magadha">Magadha / Bihar</option>
                  <option value="Kerala">Kerala &amp; South India</option>
                  <option value="Maharashtra">Maharashtra &amp; West</option>
                </select>
              </div>
            </div>

            <div className="ess-story-grid">
              {historyStoriesFiltered.map((hs) => (
                <article key={hs.id} className="ess-story-card">
                  <img
                    className="ess-cover-img"
                    src={hs.cover?.src}
                    alt={hs.cover?.alt || hs.title}
                  />
                  <div className="ess-story-body">
                    <div className="ess-badge-row">
                      <span className="ess-pill history">
                        {HISTORY_PERIODS.find((p) => p.id === hs.period)?.label || hs.period}
                      </span>
                      <span className="ess-pill">{hs.region}</span>
                    </div>
                    <h3 className="ess-story-title">{hs.title}</h3>
                    <div className="ess-story-meta">
                      <strong>Personality:</strong> {hs.personality || "Heritage"} ·{" "}
                      {hs.evidenceLabel}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      Refs: {(hs.references || []).slice(0, 2).join("; ")}
                    </div>
                    <button
                      type="button"
                      className="ess-btn-amber"
                      style={{ marginTop: "auto" }}
                      onClick={() => openStoryInStudio(hs.id, "read_along")}
                    >
                      Read &amp; Speak History Story →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ================= TAB 4: DIFFICULT WORDS & PROGRESS ================= */}
        {activeTab === "progress" && (
          <section>
            <div className="ess-stats-grid">
              <div className="ess-stat-box">
                <strong>{storyMasteredCount}</strong>
                <span>Stories Completed</span>
              </div>
              <div className="ess-stat-box">
                <strong>{progress.practiceSessions || 0}</strong>
                <span>Speaking Checks Done</span>
              </div>
              <div className="ess-stat-box">
                <strong>{avgWordMatch}%</strong>
                <span>Average Spoken Word Match</span>
              </div>
              <div className="ess-stat-box">
                <strong>{progress.difficultWords?.length || 0}</strong>
                <span>Words in Practice Bank</span>
              </div>
            </div>

            <div className="ess-studio-shell" style={{ marginBottom: "18px" }}>
              <h3 style={{ marginTop: 0 }}>Effort &amp; Curiosity Badges (No Pressure, Your Pace!)</h3>
              <div className="ess-badge-row">
                <span className={`ess-pill ${storyMasteredCount >= 1 ? "free" : ""}`}>
                  First Story Finisher {storyMasteredCount >= 1 ? "✓" : "(Read 1 story)"}
                </span>
                <span className={`ess-pill ${(progress.practiceSessions || 0) >= 5 ? "free" : ""}`}>
                  Voice Explorer {(progress.practiceSessions || 0) >= 5 ? "✓" : "(5 spoken checks)"}
                </span>
                <span
                  className={`ess-pill ${
                    (progress.completedStoryIds || []).some((id) => id.startsWith("st-k")) ? "free" : ""
                  }`}
                >
                  History Discoverer{" "}
                  {(progress.completedStoryIds || []).some((id) => id.startsWith("st-k"))
                    ? "✓"
                    : "(Finish 1 History story)"}
                </span>
              </div>
            </div>

            <div className="ess-studio-shell">
              <h3 style={{ marginTop: 0 }}>Words I Need to Practise</h3>
              {wordBankStatus && (
                <div className="ess-feedback-info" style={{ marginBottom: "12px" }}>
                  {wordBankStatus}
                </div>
              )}
              {(progress.difficultWords || []).length === 0 ? (
                <p style={{ color: "#475569" }}>
                  Your word practice bank is clear right now! Whenever a spoken word needs another try
                  in the studio, it appears right here with syllable help.
                </p>
              ) : (
                <div className="ess-story-grid">
                  {progress.difficultWords.map((dw) => (
                    <div key={dw.word} className="ess-quiz-card">
                      <strong style={{ fontSize: "1.18rem", color: "#b45309" }}>{dw.word}</strong>
                      <div style={{ fontSize: "0.84rem", marginTop: "4px" }}>
                        Syllables: {dw.syllables?.join(" · ")} | Stress: {dw.stress}
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "#475569", marginTop: "4px" }}>
                        {dw.soundBreakdown}
                      </div>
                      <div className="ess-controls-row">
                        <button
                          type="button"
                          className="ess-btn-secondary"
                          onClick={() => speakModelAudio({ text: dw.word, accent, rate: 0.72 })}
                        >
                          Hear Word
                        </button>
                        <button
                          type="button"
                          className="ess-btn-primary"
                          disabled={practisingBankWord === dw.word}
                          onClick={() => handlePractiseBankWord(dw)}
                        >
                          {practisingBankWord === dw.word ? "Listening..." : "Practise Now"}
                        </button>
                        <button
                          type="button"
                          className="ess-btn-secondary"
                          onClick={() =>
                            setProgress((prev) => ({
                              ...prev,
                              difficultWords: (prev.difficultWords || []).filter(
                                (x) => x.word.toLowerCase() !== dw.word.toLowerCase()
                              ),
                            }))
                          }
                        >
                          Mark Clear
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================= TAB 5: MY STORY CORNER ================= */}
        {activeTab === "writer" && (
          <section className="ess-studio-shell">
            <h2 style={{ marginTop: 0 }}>My Story Corner (Child-Safe Creative Studio)</h2>
            <p style={{ color: "#475569" }}>
              Write your own short story or upload a <code>.txt</code> story file, preview it with
              Read-Along Voice Coaching, and optionally submit it for Teacher moderation. No full
              names, phone numbers, emails, or personal details are allowed for your safety.
            </p>

            <div style={{ display: "grid", gap: "12px", maxWidth: "760px" }}>
              <label>
                Story Title
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g. The Kind Sparrow of Warangal"
                  style={{ display: "block", width: "100%", padding: "9px 12px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
                <label>
                  Author Pseudonym / First Name Only
                  <input
                    type="text"
                    value={draftAuthor}
                    onChange={(e) => setDraftAuthor(e.target.value)}
                    style={{ display: "block", width: "100%", padding: "9px 12px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value)}
                    style={{ display: "block", width: "100%", padding: "9px 12px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    {STUDIO_CATEGORIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}: {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Visibility Preference
                  <select
                    value={draftPrivacy}
                    onChange={(e) => setDraftPrivacy(e.target.value)}
                    style={{ display: "block", width: "100%", padding: "9px 12px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="private">Private Draft Only</option>
                    <option value="class_review">Submit for Library Review (Teacher Approved)</option>
                  </select>
                </label>
              </div>

              <label>
                Write Story Text (minimum 3 sentences) or Upload .txt File
                <textarea
                  rows={6}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write clear sentences ending with full stops. An automated safety filter checks for personal information before saving."
                  style={{ display: "block", width: "100%", padding: "10px 12px", marginTop: "4px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </label>

              <div>
                <label style={{ fontSize: "0.86rem", color: "#334155" }}>
                  Upload TXT story:{" "}
                  <input type="file" accept=".txt,.md" onChange={handleTxtUpload} />
                </label>
              </div>

              <label style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "0.86rem" }}>
                <input
                  type="checkbox"
                  checked={parentConsent}
                  onChange={(e) => setParentConsent(e.target.checked)}
                />
                <span>
                  I confirm a <strong>Parent or Guardian consents</strong> to submitting this child&apos;s
                  story for teacher moderation (no real surname, school, phone, or email included).
                </span>
              </label>

              {draftMessage && <div className="ess-feedback-info">{draftMessage}</div>}

              <div className="ess-controls-row">
                <button
                  type="button"
                  className="ess-btn-secondary"
                  onClick={() => handleSaveOrSubmitStudentStory(false)}
                >
                  Save Private Draft
                </button>
                <button
                  type="button"
                  className="ess-btn-primary"
                  onClick={() => handleSaveOrSubmitStudentStory(true)}
                >
                  Submit for Teacher Review
                </button>
              </div>
            </div>

            {studentDrafts.length > 0 && (
              <div style={{ marginTop: "24px" }}>
                <h3>Your Saved &amp; Submitted Stories</h3>
                <div className="ess-story-grid">
                  {studentDrafts.map((sd) => (
                    <div key={sd.id} className="ess-quiz-card">
                      <div className="ess-badge-row">
                        <span className="ess-pill level">{sd.status}</span>
                        <span className="ess-pill">{sd.privacyLevel}</span>
                      </div>
                      <h4 style={{ margin: "6px 0" }}>{sd.title}</h4>
                      <p style={{ fontSize: "0.82rem", color: "#475569" }}>
                        {sd.sentences?.length || 0} sentences · By {sd.authorAlias}
                      </p>
                      <button
                        type="button"
                        className="ess-btn-secondary"
                        onClick={() => {
                          setPublishedRemoteStories((prev) => [...prev, sd]);
                          openStoryInStudio(sd.id, "read_along");
                        }}
                      >
                        Read Aloud in Studio
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* ILLUSTRATION ZOOM MODAL */}
      {zoomScene && (
        <div
          className="ess-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Illustration Preview"
          onClick={() => setZoomScene(null)}
        >
          <div className="ess-modal-card" onClick={(e) => e.stopPropagation()}>
            <img src={zoomScene.src} alt={zoomScene.alt} />
            <p style={{ marginTop: "10px", fontWeight: 600 }}>{zoomScene.alt}</p>
            <p style={{ fontSize: "0.82rem", color: "#64748b" }}>
              Source: {zoomScene.provenance}
            </p>
            <div className="ess-controls-row">
              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() =>
                  speakModelAudio({
                    text: zoomScene.spokenDescription || zoomScene.alt,
                    accent,
                    rate: 0.9,
                  })
                }
              >
                Read Description Aloud
              </button>
              <button
                type="button"
                className="ess-btn-primary"
                onClick={() => setZoomScene(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
