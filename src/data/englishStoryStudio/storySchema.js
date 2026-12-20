/**
 * ENGLISH STORY & SPEAKING STUDIO — CORE SCHEMA, VALIDATORS & CONFIG
 * Recorded Section 16 Owner Decisions (Scaffolders Education):
 * - 16.1/16.2 Speech & TTS: Free Browser Web SpeechRecognition + SpeechSynthesis (en-IN / en-GB / en-US)
 *   with pluggable Cloud/Azure adapter slot for future upgrade.
 * - 16.3 LLM & Batch Generator: Built-in structured batch builder + pluggable backend LLM adapter.
 * - 16.3a Illustrations: Original responsive SVG scene illustrations (1 cover + 3+ in-story scenes)
 *   with provenance metadata + pluggable AI/licensed image adapter.
 * - 16.4 Reviewers: Owner/Teachers (sarikakjjain@gmail.com / scaffolders.sj@gmail.com) with
 *   mandatory second sign-off (`factReviewed`) for Category K History & A–E traditional retellings.
 * - 16.5 Access Model: 100% Free for all students (unlimited retries always free).
 * - 16.6 Explanation Language: English-only child-friendly meanings & sound breakdowns.
 */

export const STUDIO_CATEGORIES = [
  { code: "A", name: "Panchatantra", targetMin: 40, secondReviewRequired: true },
  { code: "B", name: "Jataka Tales", targetMin: 30, secondReviewRequired: true },
  { code: "C", name: "Ramayana", targetMin: 30, secondReviewRequired: true },
  { code: "D", name: "Mahabharata", targetMin: 25, secondReviewRequired: true },
  { code: "E", name: "Hanuman", targetMin: 20, secondReviewRequired: true },
  { code: "F", name: "Indian Culture & Heritage", targetMin: 30, secondReviewRequired: false },
  { code: "G", name: "Everyday Life", targetMin: 75, secondReviewRequired: false },
  { code: "H", name: "Nature & Animals", targetMin: 40, secondReviewRequired: false },
  { code: "I", name: "Science & Imagination", targetMin: 40, secondReviewRequired: false },
  { code: "J", name: "Original Moral & Inspirational", targetMin: 70, secondReviewRequired: false },
  { code: "K", name: "Indian History: Discover India Through Stories", targetMin: 100, secondReviewRequired: true },
];

export const HISTORY_PERIODS = [
  { id: "ancient", label: "Ancient India", targetMin: 22, era: "Up to c. 600 CE" },
  { id: "medieval", label: "Medieval India", targetMin: 22, era: "c. 600 – 1700 CE" },
  { id: "modern", label: "Modern India (to 1947)", targetMin: 26, era: "1700 – 1947" },
  { id: "post1947", label: "India After Independence", targetMin: 15, era: "1947 – Present" },
  { id: "regional", label: "Regional History (Telangana, AP & Across India)", targetMin: 15, era: "Across Eras" },
];

export const AGE_GROUPS = [
  { id: "4-6", label: "Ages 4–6 · Beginner Readers", minWords: 60, maxWords: 220, avgSentMin: 4, avgSentMax: 9 },
  { id: "7-9", label: "Ages 7–9 · Developing Readers", minWords: 120, maxWords: 450, avgSentMin: 6, avgSentMax: 14 },
  { id: "10-12", label: "Ages 10–12 · Independent Readers", minWords: 180, maxWords: 850, avgSentMin: 7, avgSentMax: 18 },
  { id: "13-15", label: "Ages 13–15 · Advanced Young Readers", minWords: 220, maxWords: 1450, avgSentMin: 9, avgSentMax: 24 },
];

export const PROFICIENCY_LEVELS = [
  { level: 1, name: "Level 1 · Beginner", threshold: 0.55 },
  { level: 2, name: "Level 2 · Elementary", threshold: 0.62 },
  { level: 3, name: "Level 3 · Developing", threshold: 0.68 },
  { level: 4, name: "Level 4 · Intermediate", threshold: 0.74 },
  { level: 5, name: "Level 5 · Advanced", threshold: 0.8 },
];

// Curated difficult pronunciation + Indian proper noun dictionary
export const INDIAN_AND_TRICKY_PRONUNCIATION_DICT = {
  thought: {
    syllables: ["thought"],
    stress: "THOUGHT",
    soundBreakdown: "th (soft tongue-tip sound) + awt (rhymes with bought)",
    commonMistake: "Saying 'tot' without the soft 'th' or pronouncing the silent 'gh'",
    tip: "Put the tip of your tongue gently between your front teeth for 'th', and leave 'gh' completely silent.",
  },
  three: {
    syllables: ["three"],
    stress: "THREE",
    soundBreakdown: "th + r + ee",
    commonMistake: "Pronouncing 'tree' instead of 'three'",
    tip: "Let air pass softly over your tongue tip for 'th' before saying 'ree'.",
  },
  through: {
    syllables: ["through"],
    stress: "THROUGH",
    soundBreakdown: "th + roo (sounds just like 'threw')",
    commonMistake: "Pronouncing 'gh' like an 'f' or hard 'g'",
    tip: "Remember: 'o-u-g-h' here sounds simply like 'oo' in moon!",
  },
  beautiful: {
    syllables: ["beau", "ti", "ful"],
    stress: "BEAU-ti-ful",
    soundBreakdown: "byoo + ti + ful",
    commonMistake: "Saying 'bee-ow-tiful' instead of blending 'eau' as 'byoo'",
    tip: "Stress the first syllable 'BYOO', then say 'ti-ful' lightly.",
  },
  environment: {
    syllables: ["en", "vi", "ron", "ment"],
    stress: "en-VI-ron-ment",
    soundBreakdown: "en + vy + ruhn + muhnt",
    commonMistake: "Dropping the 'n' or 'r' in the middle",
    tip: "Say 'en-VY-ruhn-ment' slowly so every syllable stays clear.",
  },
  comfortable: {
    syllables: ["comf", "ta", "ble"],
    stress: "COMF-ta-ble",
    soundBreakdown: "kuhmf + tuh + buhl",
    commonMistake: "Pronouncing 'for-table' like a dining table",
    tip: "Blend the middle smoothly as 'kuhmf-tuh-buhl' with stress at the start.",
  },
  knowledge: {
    syllables: ["knowl", "edge"],
    stress: "KNOWL-edge",
    soundBreakdown: "nol + ij",
    commonMistake: "Pronouncing the silent 'k' or saying 'know-ledge'",
    tip: "The first 'k' is silent! Say 'NOL-ij'.",
  },
  courage: {
    syllables: ["cour", "age"],
    stress: "COUR-age",
    soundBreakdown: "kur + ij",
    commonMistake: "Saying 'cow-rage'",
    tip: "It sounds like 'KUR-ij', stressing the first part.",
  },
  chandragupta: {
    syllables: ["Chan", "dra", "gup", "ta"],
    stress: "Chan-dra-GUP-ta",
    soundBreakdown: "Chuhn + druh + gup + tuh",
    commonMistake: "Saying 'Kandra-gupta'",
    tip: "Start with 'Ch' as in 'chair' and stress 'GUP'.",
  },
  ashoka: {
    syllables: ["A", "sho", "ka"],
    stress: "a-SHO-ka",
    soundBreakdown: "uh + shoh + kuh",
    commonMistake: "Using a flat 's' instead of soft 'sh'",
    tip: "Give 'SHO' a warm, gentle stress in the middle.",
  },
  vijayanagara: {
    syllables: ["Vi", "ja", "ya", "na", "ga", "ra"],
    stress: "Vi-ja-ya-NA-ga-ra",
    soundBreakdown: "vi + juh + yuh + nuh + guh + ruh",
    commonMistake: "Rushing through the middle syllables",
    tip: "Break it cleanly into two parts: 'Vi-ja-ya' + 'NA-ga-ra'.",
  },
  krishnadevaraya: {
    syllables: ["Krish", "na", "de", "va", "ra", "ya"],
    stress: "Krish-na-DE-va-ra-ya",
    soundBreakdown: "krish + nuh + day + vuh + rah + yuh",
    commonMistake: "Saying 'deva' as 'deh-va' instead of 'day-va'",
    tip: "Speak smoothly: 'Krish-na' + 'DAY-va' + 'RA-ya'.",
  },
  "rudrama devi": {
    syllables: ["Ru", "dra", "ma", "De", "vi"],
    stress: "Ru-DRA-ma DAY-vi",
    soundBreakdown: "roo + druh + muh  day + vee",
    commonMistake: "Swallowing the 'dr' blend",
    tip: "Roll 'Ru-DRA-ma' cleanly and say 'DAY-vi' with a long 'ee'.",
  },
  shivaji: {
    syllables: ["Shi", "va", "ji"],
    stress: "Shi-VA-ji",
    soundBreakdown: "shi + vah + jee",
    commonMistake: "Using a flat 's' instead of 'sh'",
    tip: "Start with soft 'sh' and stretch 'VAH-jee'.",
  },
  lakshmibai: {
    syllables: ["Laksh", "mi", "bai"],
    stress: "Laksh-mi-BAI",
    soundBreakdown: "luhksh + mee + bah-ee",
    commonMistake: "Dropping the 'ksh' sound",
    tip: "Say 'Luhk-shmee-BAI' smoothly.",
  },
  constitution: {
    syllables: ["con", "sti", "tu", "tion"],
    stress: "con-sti-TU-tion",
    soundBreakdown: "kon + sti + tyoo + shuhn",
    commonMistake: "Dropping the 't' before 'u'",
    tip: "Remember '-tion' always says 'shuhn'.",
  },
  independence: {
    syllables: ["in", "de", "pen", "dence"],
    stress: "in-de-PEN-dence",
    soundBreakdown: "in + di + pen + duhns",
    commonMistake: "Stressing the very beginning too hard",
    tip: "Put the main beat on 'PEN': in-de-PEN-dence.",
  },
  civilisation: {
    syllables: ["civ", "i", "li", "sa", "tion"],
    stress: "civ-i-li-SA-tion",
    soundBreakdown: "siv + uh + lai + zay + shuhn",
    commonMistake: "Saying 'luh-zation' instead of 'lai-zay-shuhn'",
    tip: "Stress 'ZAY' right before '-tion'.",
  },
};

export function splitStorySentences(text) {
  return String(text || "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((sentenceText, idx) => ({
      id: `s${idx + 1}`,
      text: sentenceText,
    }));
}

function countSyllablesApprox(word) {
  const w = String(word || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function computeReadability(text) {
  const sentences = splitStorySentences(text);
  const words = String(text || "")
    .replace(/[^a-zA-Z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const sentCount = Math.max(1, sentences.length);
  const wordCount = Math.max(1, words.length);
  const totalSyllables = words.reduce((acc, w) => acc + countSyllablesApprox(w), 0);
  const avgSentenceLen = Number((wordCount / sentCount).toFixed(1));
  const avgSyllablesPerWord = Number((totalSyllables / wordCount).toFixed(2));
  const fleschKincaidGrade = Number(
    (0.39 * avgSentenceLen + 11.8 * avgSyllablesPerWord - 15.59).toFixed(1)
  );
  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    avgSentenceLen,
    avgSyllablesPerWord,
    fleschKincaidGrade: Math.max(0, fleschKincaidGrade),
    readingMinutes: Math.max(1, Math.ceil(words.length / 95)),
  };
}

export function detectDifficultPronunciationWords(text) {
  const words = String(text || "")
    .replace(/[^a-zA-Z\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const found = new Map();
  words.forEach((raw) => {
    const clean = raw.replace(/^['-]+|['-]+$/g, "");
    const lower = clean.toLowerCase();
    if (!clean || lower.length < 4) return;
    if (INDIAN_AND_TRICKY_PRONUNCIATION_DICT[lower]) {
      found.set(lower, {
        word: clean,
        ...INDIAN_AND_TRICKY_PRONUNCIATION_DICT[lower],
      });
    } else if (
      countSyllablesApprox(clean) >= 3 ||
      /ough|augh|tion|sion|kn|wr|ph|gh/.test(lower)
    ) {
      if (found.size < 12 && !found.has(lower)) {
        found.set(lower, {
          word: clean,
          syllables: [clean],
          stress: clean.toUpperCase(),
          soundBreakdown: `${clean} (say slowly syllable by syllable)`,
          commonMistake: "Rushing consonant clusters or skipping quiet letters",
          tip: `Listen once at Slow speed, break '${clean}' cleanly, then repeat aloud.`,
        });
      }
    }
  });
  return Array.from(found.values()).slice(0, 12);
}

const UNSAFE_OR_PII_PATTERNS = [
  { re: /\b\d{10}\b/, reason: "Contains a 10-digit phone number (privacy risk)." },
  { re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, reason: "Contains an email address (privacy risk)." },
  { re: /\b(?:tbd|lorem ipsum|\[insert)\b/i, reason: "Contains placeholder text ('TBD', 'lorem ipsum', '[insert')." },
  { re: /\b(?:bloodshed|gore|slaughtered|kill them all|stupid kid|dumb loser)\b/i, reason: "Contains unsafe/harsh wording unsuitable for young learners." },
];

export function runPrivacyAndSafetyScan(text) {
  const issues = [];
  UNSAFE_OR_PII_PATTERNS.forEach(({ re, reason }) => {
    if (re.test(String(text || ""))) {
      issues.push(reason);
    }
  });
  return issues;
}

export function validateStoryPackage(story, existingStories = []) {
  const errors = [];
  const warnings = [];

  if (!story || !story.title || String(story.title).trim().length < 4) {
    errors.push("Story title is missing or too short.");
  }
  if (!story?.category) {
    errors.push("Category (A–K) is required.");
  }
  const sentences =
    Array.isArray(story?.sentences) && story.sentences.length > 0
      ? story.sentences
      : splitStorySentences(story?.text || "");
  if (sentences.length < 4) {
    errors.push("Story must contain at least 4 complete sentences.");
  }

  const fullText = sentences.map((s) => s.text).join(" ");
  const safetyIssues = runPrivacyAndSafetyScan(`${story?.title || ""} ${fullText}`);
  errors.push(...safetyIssues);

  // Mandatory 1 Cover + 3 In-Story Scene Illustrations
  if (!story?.cover || !story.cover.alt || !story.cover.provenance) {
    errors.push("Missing cover illustration, alt text, or provenance record.");
  }
  const scenes = Array.isArray(story?.scenes) ? story.scenes : [];
  if (scenes.length < 3) {
    errors.push(`Must include at least 3 in-story scene illustrations (currently ${scenes.length}).`);
  }
  const validSentenceIds = new Set(sentences.map((s) => s.id));
  scenes.forEach((sc, idx) => {
    if (!sc.sentenceId || !validSentenceIds.has(sc.sentenceId)) {
      errors.push(`Scene ${idx + 1} has missing or invalid sentenceId attachment.`);
    }
    if (!sc.alt || !sc.provenance) {
      errors.push(`Scene ${idx + 1} missing alt text or provenance record.`);
    }
  });

  if (!Array.isArray(story?.vocabulary) || story.vocabulary.length < 4) {
    errors.push("Must include at least 4 vocabulary words with meanings.");
  }
  if (!Array.isArray(story?.questions) || story.questions.length < 5) {
    errors.push("Must include at least 5 comprehension questions.");
  }

  // History-specific gates (Category K)
  if (story?.category === "K") {
    if (!story.period) errors.push("History story missing historical period.");
    if (!Array.isArray(story.references) || story.references.length < 2) {
      errors.push("History story must cite at least 2 reliable references.");
    }
    if (!story.evidenceLabel) {
      errors.push("History story missing evidence label (documented history / interpretation / legend).");
    }
    if (/["“”]/.test(fullText)) {
      warnings.push("History text uses quotation marks — verify no invented quotes are included.");
    }
  }

  // Near-duplicate check
  const normTitle = String(story?.title || "").toLowerCase().trim();
  if (
    existingStories.some(
      (ex) =>
        ex.id !== story?.id &&
        String(ex.title || "").toLowerCase().trim() === normTitle
    )
  ) {
    errors.push("Duplicate title detected against existing library.");
  }

  const readability = computeReadability(fullText);

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    readability,
  };
}
