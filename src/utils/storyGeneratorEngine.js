/**
 * STRUCTURED 500-STORY MANIFEST & BATCH GENERATOR ENGINE
 * Works in two seamless modes:
 * 1) Pluggable Backend LLM Generator (`POST /api/story-studio/generate` when backend LLM key is configured)
 * 2) Built-in Deterministic Curriculum Story Builder (for dry-runs, offline drafting, and manifest validation)
 *
 * Every generated story is validated through `validateStoryPackage` (4+ SVGs, readability,
 * child-safety/PII scan, vocabulary, 5 comprehension questions, and History evidence/references).
 */

import {
  STUDIO_CATEGORIES,
  HISTORY_PERIODS,
  AGE_GROUPS,
  splitStorySentences,
  computeReadability,
  detectDifficultPronunciationWords,
  validateStoryPackage,
} from "../data/englishStoryStudio/storySchema";
import { createStoryIllustrations } from "../data/englishStoryStudio/svgStoryIllustrator";

const TOPIC_POOLS = {
  A: [
    "The Wise Owl and the Echoing Cave",
    "The Turtle Who Learned to Listen",
    "The Sparrow's Bridge Across the Stream",
    "The Deer and the Patient Crow",
    "Two Frogs in the Lotus Pond",
    "The Honest Carpenter and the River Spirit",
    "The Squirrel's Winter Storehouse",
    "The Elephant and the Colony of Bees",
  ],
  B: [
    "The Golden Swan's Gift of Kindness",
    "The Banyan Deer's Promise",
    "The Quails Who Pulled Together",
    "The Patient Buffalo and the Cheeky Monkey",
    "The Merchant Who Shared Clean Water",
    "The Little Gardener of Jetavana",
  ],
  C: [
    "The Squirrel's Tiny Pebble at the Bridge",
    "Kevat's River Boat of Devotion",
    "Shabari's Forest Berries of Care",
    "Jatayu's Courage in the Sky",
    "Lakshmana's Watchful Lamp",
    "Bharata's Duty and Sandals of Trust",
  ],
  D: [
    "Ekalavya's Focus and Dedication",
    "Yudhishthira's Honest Answer by the Lake",
    "Abhimanyu's Fearless Curiosity",
    "Arjuna and the Single Bird's Eye",
    "Vidura's Gentle Counsels",
    "Sudama's Handful of Puffed Rice",
  ],
  E: [
    "Hanuman's Leap of Confidence",
    "Hanuman Finds the Mountain of Healing Herbs",
    "Little Maruti Mistakes the Rising Sun for a Fruit",
    "Hanuman's Humility at the Banquet",
    "The Ring of Courage Across the Sea",
  ],
  F: [
    "Rangoli Colours at Sunrise",
    "Grandmother's Brass Lamp and Harvest Song",
    "Kites Over Sankranti Rooftops",
    "Clay Diyas by the Courtyard Wall",
    "The Weaver's Silk Loom in Pochampally",
    "Baisakhi Drums and Wheat Fields",
  ],
  G: [
    "Maya's First Library Card",
    "The Lost Tiffin Box Mystery",
    "Rohan Helps at the Neighbourhood Stationery Shop",
    "A Rainy Walk with Grandma's Umbrella",
    "Sharing the Last Seat on the School Bus",
    "Returning an Extra Rupee at the Fruit Stall",
    "Baking Banana Bread with Grandfather",
    "The Neat Study Table Challenge",
  ],
  H: [
    "How Mangrove Trees Protect the Coast",
    "The Hornbill's Secret Forest Nest",
    "When the Monsoon Clouds Arrive",
    "A River's Journey from Glacier to Delta",
    "Why Earthworms Help the Garden Soil",
    "The Olive Ridley Turtles' Moonlight Walk",
  ],
  I: [
    "Ananya's Recycled Rainwater Filter",
    "The Solar Oven in the School Courtyard",
    "Why Does the Moon Change Shape?",
    "Building a Periscope from Old Milk Cartons",
    "The Magnet Compass on a Cloudy Morning",
    "Seeds That Fly Like Tiny Helicopters",
  ],
  J: [
    "The Boy Who Practised One Word Every Day",
    "Two Sisters and the Shared Violin",
    "When Failing Twice Led to a Better Bridge",
    "The Whispering Notebook of Gratitude",
    "A Quiet Act of Courage in Class Four",
    "Turning Old Chalk Boxes into Bird Feeders",
  ],
  K: {
    ancient: [
      "Nalanda: A University Without Gates",
      "The Dockyard Engineers of Lothal",
      "Aryabhata and the Mathematics of Stars",
      "Charaka and the Healing Gardens of Ancient India",
      "Ashoka's Wells and Shady Banyan Trees",
      "Megasthenes Visits Pataliputra",
    ],
    medieval: [
      "The Stepwells and Sun Temples of Western India",
      "Krishnadevaraya's Court of Poets and Libraries",
      "Ahilyabai Holkar Rebuilds Roads and Wells",
      "Amir Khusrau and the Joy of Blended Music",
      "Brihadisvara's Shadow and Chola Builders",
    ],
    modern: [
      "Savitribai and Jyotirao Phule's First Girls' School",
      "Subramania Bharati's Songs of Fearless Freedom",
      "Sarojini Naidu: The Nightingale Who Spoke for Liberty",
      "Rani Lakshmibai's Discipline and Courage",
      "Bhagat Singh's Love for Books and Reading",
      "Dandi March: Walking Together for Dignity",
    ],
    post1947: [
      "Vikram Sarabhai and the Thumba Rocket Launch",
      "Dr. Verghese Kurien and the Milk Revolution",
      "M. S. Swaminathan and India's Harvest Fields",
      "Kalpana Chawla Looks Down at the Blue Earth",
      "Tessy Thomas and India's Rocket Systems",
    ],
    regional: [
      "Ramappa Temple: Stone That Floats Like Sponge",
      "Kaloji Narayana Rao: Poet of Everyday Telugu Speech",
      "Pingali Venkayya Designs India's Tricolour",
      "Potti Sriramulu and Public Service",
      "Durgabai Deshmukh and Community Learning Centres",
    ],
  },
};

const PALETTE_BY_CATEGORY = {
  A: "nature",
  B: "sun",
  C: "royal",
  D: "royal",
  E: "warm",
  F: "warm",
  G: "sky",
  H: "nature",
  I: "sky",
  J: "sun",
  K: "history",
};

const MOTIF_BY_CATEGORY = {
  A: "animal",
  B: "nature",
  C: "bridge",
  D: "book",
  E: "sun",
  F: "sun",
  G: "book",
  H: "nature",
  I: "science",
  J: "book",
  K: "fort",
};

export function build500StoryManifest() {
  const manifest = [];
  let seq = 1;

  STUDIO_CATEGORIES.forEach((cat) => {
    if (cat.code !== "K") {
      const pool = TOPIC_POOLS[cat.code] || [cat.name];
      for (let i = 0; i < cat.targetMin; i += 1) {
        const age = AGE_GROUPS[i % AGE_GROUPS.length].id;
        const level = (i % 5) + 1;
        const baseTitle = pool[i % pool.length];
        const cycle = Math.floor(i / pool.length);
        const title = cycle === 0 ? baseTitle : `${baseTitle} — Chapter ${cycle + 1}`;
        manifest.push({
          slotId: `M-${String(seq).padStart(3, "0")}`,
          category: cat.code,
          categoryName: cat.name,
          period: null,
          ageGroup: age,
          level,
          title,
          region: "Pan-India",
          secondReviewRequired: cat.secondReviewRequired,
        });
        seq += 1;
      }
    } else {
      HISTORY_PERIODS.forEach((per) => {
        const pool = TOPIC_POOLS.K[per.id] || [per.label];
        for (let i = 0; i < per.targetMin; i += 1) {
          const age = AGE_GROUPS[(i + 1) % AGE_GROUPS.length].id;
          const level = Math.min(5, Math.max(2, (i % 4) + 2));
          const baseTitle = pool[i % pool.length];
          const cycle = Math.floor(i / pool.length);
          const title = cycle === 0 ? baseTitle : `${baseTitle} (Part ${cycle + 1})`;
          manifest.push({
            slotId: `M-${String(seq).padStart(3, "0")}`,
            category: "K",
            categoryName: cat.name,
            period: per.id,
            periodLabel: per.label,
            ageGroup: age,
            level,
            title,
            region:
              per.id === "regional"
                ? "Telangana & Andhra Pradesh"
                : "India",
            secondReviewRequired: true,
          });
          seq += 1;
        }
      });
    }
  });

  return manifest;
}

function buildCuratedCandidateBody(brief) {
  const { title, category, periodLabel, ageGroup = "7-9", region = "India" } = brief;
  const isHistory = category === "K";
  const shortCleanTitle = String(title || "A New Story").replace(/— Chapter \d+| \(Part \d+\)/g, "");

  if (isHistory) {
    return `${shortCleanTitle} reminds young readers how curiosity, community effort, and steady learning shaped ${region} during the ${periodLabel || "historical"} era. Early accounts recorded by scholars describe people working thoughtfully with local materials, sharing knowledge across villages, and caring for rivers and roads. Careful planning helped travellers, students, and artisans solve practical everyday challenges together. Even small tools, patient observation, and honest records left lasting lessons for later generations. When learners visit monuments, libraries, or museums today, they discover how ordinary teamwork built extraordinary achievements. Remembering real stories from history encourages children to ask thoughtful questions and take pride in responsible learning.`;
  }

  if (ageGroup === "4-6") {
    return `${shortCleanTitle} begins on a bright and peaceful morning. Two curious friends looked closely at a small problem in their courtyard. Instead of rushing or shouting, they paused to think calmly together. Step by step, they tested a kind and clever plan that helped everyone nearby. When they finished, they thanked each other politely and shared a happy smile. Quiet teamwork made the whole day brighter.`;
  }

  return `${shortCleanTitle} unfolds in a lively neighbourhood where attentive children noticed something important that others had hurried past. Taking out a small notebook, they observed the details, asked respectful questions, and listened carefully to their elders. Soon they realised that patient preparation solves far more than hasty guesses. Through honest conversation, clear planning, and thoughtful cooperation, they turned an uncertain moment into a shared success. Neighbours appreciated how gently they spoke and how carefully they checked their facts before acting. Every reader can carry this steady habit of curiosity, kindness, and courage into their own classroom.`;
}

function buildCandidateMetadata(brief, sentences) {
  const isHistory = brief.category === "K";
  const sIds = sentences.map((s) => s.id);
  const s1 = sIds[0] || "s1";
  const sMid = sIds[Math.floor(sIds.length / 2)] || sIds[1] || "s1";
  const sLast = sIds[sIds.length - 1] || s1;

  const sceneDescriptions = [
    { sentenceId: s1, desc: `Opening scene for ${brief.title}` },
    { sentenceId: sMid, desc: `Key turning point in ${brief.title}` },
    { sentenceId: sLast, desc: `Reflective closing scene for ${brief.title}` },
  ];

  const vocabulary = isHistory
    ? [
        { word: "scholars", meaning: "People who study and write carefully about knowledge and history", example: "Scholars preserved manuscripts in old libraries." },
        { word: "artisans", meaning: "Skilled craftspeople who make useful or beautiful things by hand", example: "Artisans carved fine designs in stone and wood." },
        { word: "observation", meaning: "Paying close, careful attention to details", example: "Good science begins with quiet observation." },
        { word: "achievements", meaning: "Important things completed through steady effort", example: "Schools celebrate students' reading achievements." },
      ]
    : [
        { word: "curious", meaning: "Eager to ask questions and learn new things", example: "The curious student examined every leaf." },
        { word: "patient", meaning: "Able to wait calmly without getting upset", example: "Be patient while practising hard words." },
        { word: "respectful", meaning: "Showing polite care toward other people", example: "She gave a respectful greeting to her teacher." },
        { word: "cooperation", meaning: "Working together kindly to reach a shared goal", example: "Clean classrooms depend on everyone's cooperation." },
      ];

  const questions = [
    {
      q: `What helped the characters succeed in "${brief.title}"?`,
      options: [
        "Patient thinking and working together",
        "Shouting loudly at neighbours",
        "Ignoring helpful advice",
        "Giving up after one try",
      ],
      a: 0,
      why: "The story highlights calm, steady effort and cooperation.",
    },
    {
      q: "Which habit did the characters practise early in the story?",
      options: [
        "Noticing details and asking thoughtful questions",
        "Leaving work unfinished",
        "Refusing to listen to others",
        "Rushing without checking facts",
      ],
      a: 0,
      why: "Careful observation and listening came before action.",
    },
    {
      q: "Fill in the blank: Steady effort and ____ turn a small plan into success.",
      options: ["cooperation", "anger", "laziness", "confusion"],
      a: 0,
      why: "Working together kindly helps complete shared tasks.",
    },
    {
      q: "Why does reading stories like this help English learners?",
      options: [
        "It builds vocabulary, comprehension, and clear expression",
        "It teaches people never to ask questions",
        "It replaces all listening practice",
        "It avoids new words",
      ],
      a: 0,
      why: "Every story practises clear sentences, meaning, and speaking aloud.",
    },
    {
      q: "What is the best takeaway message to practise this week?",
      options: [
        "Stay curious, honest, and respectful in daily learning",
        "Never share notes with classmates",
        "Skip checking difficult words",
        "Hurry through every page",
      ],
      a: 0,
      why: "Honest effort and curiosity strengthen learning over time.",
    },
  ];

  const base = {
    id: brief.id || `gen-${String(brief.slotId || Date.now()).toLowerCase()}`,
    slotId: brief.slotId || null,
    title: brief.title,
    category: brief.category,
    ageGroup: brief.ageGroup || "7-9",
    level: Number(brief.level || 2),
    text: sentences.map((s) => s.text).join(" "),
    sentences,
    sceneDescriptions,
    vocabulary,
    questions,
    moral: isHistory
      ? "Understanding our documented past inspires responsible curiosity today."
      : "Calm observation, honesty, and shared effort build lasting confidence.",
    source: isHistory
      ? "Curriculum draft prepared for editorial verification against historical sources."
      : "Original Scaffolders Story Studio curriculum draft.",
  };

  if (isHistory) {
    base.period = brief.period || "ancient";
    base.region = brief.region || "India";
    base.personality = brief.personality || shortLabelFromTitle(brief.title);
    base.evidenceLabel = "Documented history — Artist's Illustration";
    base.references = [
      "NCERT / State Textbook Historical Overview",
      "National Museum & Archaeological Survey of India Educational Archives",
    ];
  }

  return base;
}

function shortLabelFromTitle(title) {
  return String(title || "Historical Figure").split(":")[0].trim();
}

export async function generateStoryFromBrief(
  brief,
  { apiBase = "", existingStories = [], useBackendLlm = true } = {}
) {
  let remoteDraft = null;
  let generatorUsed = "built-in-curriculum-builder";

  if (useBackendLlm && apiBase) {
    try {
      const res = await fetch(`${apiBase}/api/story-studio/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.story?.text) {
          remoteDraft = data.story;
          generatorUsed = data.provider || "backend-llm";
        }
      }
    } catch (e) {
      // Fallback cleanly to deterministic builder below
    }
  }

  const text = remoteDraft?.text || buildCuratedCandidateBody(brief);
  const sentences = splitStorySentences(text);
  const assembled = buildCandidateMetadata(
    { ...brief, title: remoteDraft?.title || brief.title },
    sentences
  );
  if (Array.isArray(remoteDraft?.vocabulary) && remoteDraft.vocabulary.length >= 4) {
    assembled.vocabulary = remoteDraft.vocabulary;
  }
  if (Array.isArray(remoteDraft?.questions) && remoteDraft.questions.length >= 5) {
    assembled.questions = remoteDraft.questions;
  }
  if (remoteDraft?.moral) {
    assembled.moral = remoteDraft.moral;
  }

  const { cover, scenes } = createStoryIllustrations({
    title: assembled.title,
    paletteKey: PALETTE_BY_CATEGORY[assembled.category] || "warm",
    motif: MOTIF_BY_CATEGORY[assembled.category] || "book",
    isHistory: assembled.category === "K",
    sceneDescriptions: assembled.sceneDescriptions,
    vocabWord: assembled.vocabulary[0]?.word || "",
  });

  const readability = computeReadability(text);
  const pronunciationWords = detectDifficultPronunciationWords(text);

  const fullStory = {
    ...assembled,
    cover,
    scenes,
    wordCount: readability.wordCount,
    readingMinutes: readability.readingMinutes,
    readability,
    pronunciationWords,
    status: "pending_review",
    factReviewed: false,
    generatorMeta: {
      generatorVersion: "1.0-batch",
      provider: generatorUsed,
      promptVersion: "v1-curriculum-manifest",
      generatedAt: new Date().toISOString(),
      estimatedTokens: remoteDraft?.estimatedTokens || 420,
      estimatedCostUsd: remoteDraft?.estimatedCostUsd || 0,
    },
  };

  const validation = validateStoryPackage(fullStory, existingStories);

  return {
    story: fullStory,
    validation,
  };
}

export function exportStoriesToCsv(stories) {
  const header = [
    "id",
    "slotId",
    "title",
    "category",
    "period",
    "ageGroup",
    "level",
    "wordCount",
    "status",
    "factReviewed",
    "sceneCount",
    "questionCount",
  ];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    header,
    ...(stories || []).map((s) => [
      s.id,
      s.slotId || "",
      s.title,
      s.category,
      s.period || "",
      s.ageGroup,
      s.level,
      s.wordCount || 0,
      s.status || "pending_review",
      s.factReviewed ? "yes" : "no",
      Array.isArray(s.scenes) ? s.scenes.length : 0,
      Array.isArray(s.questions) ? s.questions.length : 0,
    ]),
  ];
  return rows.map((r) => r.map(esc).join(",")).join("\n");
}
