# Scaffolders Education — Future Content & Resilience Guide

This project is structured so you can continuously add new questions, topics, blogs, and courses cleanly without touching the core application logic or breaking SEO.

---

## 1. Where to Add New Questions (Zero UI Code Changes Needed)

Open [customQuestions.js](file:///D:/sarika/edu-lms/src/data/customQuestions.js) and append items to any of the four exported arrays:

1. **`CUSTOM_SCIENCE_QUESTIONS`** -> Automatically included in **Science Mastery** (`/science-mastery`) for Classes 3–12 (Physics `P`, Chemistry `C`, Biology `B`).
2. **`CUSTOM_MATH_QUESTIONS`** -> Automatically included in **Mathematics Mastery** (`/math-mastery`) for Classes 1–12 across branches (`AR`, `AL`, `GE`, `TR`, `ST`).
   - If you introduce a brand-new chapter or topic name for a class, also list its string in `CURRICULUM` inside [MathMastery.js](file:///D:/sarika/edu-lms/src/pages/MathMastery.js) so its chip appears in the topic picker.
3. **`CUSTOM_GK_QUESTIONS`** -> Automatically included in **Indian G.K – OMR Practice** (`/indian-gk`).
4. **`CUSTOM_ENGLISH_QUESTIONS`** -> Automatically included in **English OMR Competition Master** (`/english-omr-master`).
5. **`CUSTOM_JEE_QUESTIONS`** -> Automatically included in **JEE Mains Practice** (`/jee-mains-practice`) for Paper 1 Mathematics, Physics & Chemistry (both `mcq` and `num` types).
6. **`CUSTOM_NEET_QUESTIONS`** -> Automatically included in **NEET (UG) Practice** (`/neet-practice`) across all 50 NMC Physics, Chemistry & Biology units.

---

## 1B. Where to Add New Career Compass Clusters, Reasoning Questions & Tech Tracks

Open [customCareerData.js](file:///D:/sarika/edu-lms/src/data/customCareerData.js) and append items to:
1. **`CUSTOM_CAREER_CLUSTERS`** -> Adds a scorable career cluster (with Class 10 streams, entrance exams, mini-projects, and Scaffolders practice tool link) directly into [CareerCompass.js](file:///D:/sarika/edu-lms/src/pages/CareerCompass.js).
2. **`CUSTOM_REASONING_QUESTIONS`** -> Expands the interactive reasoning & pattern check + solution review.
3. **`CUSTOM_TECH_GROUPS`** -> Adds new tracks under **Data, AI & Tech Explorer**.
4. **`CUSTOM_CAREER_FAQS`** -> Adds new Student & Parent Guidance FAQ accordion items.

## 1C. Where to Add New English Story & Speaking Studio Stories & Pronunciations

Open [customStoriesRegistry.js](file:///D:/sarika/edu-lms/src/data/englishStoryStudio/customStoriesRegistry.js) or use the Teacher/Owner batch generator at `/admin/story-generator` (with optional `GEMINI_API_KEY` / `OPENAI_API_KEY` configured on `scaffolders-backend`) to add stories across Categories A–K (up to and beyond the 500-story roadmap) and custom Indian pronunciation entries.

---

## 2. Where to Add New Math Topics or Chapters for Worksheets & Blueprints

- **Student Math OMR Worksheets (`TOPICS_BY_BAND`)**: [MathWorksheetGenerator.js](file:///D:/sarika/edu-lms/src/pages/MathWorksheetGenerator.js)
- **Teacher Math Worksheets (`TOPICS_BY_BAND`)**: [TeacherMathWorksheetGenerator.js](file:///D:/sarika/edu-lms/src/pages/TeacherMathWorksheetGenerator.js)
- **Exam Blueprints (`CBSE_CHAPTERS` / `ALL_TOPICS`)**: [MathBlueprintGenerator.js](file:///D:/sarika/edu-lms/src/pages/MathBlueprintGenerator.js)
- **Parametric Math Solver Engine**: [mathWorksheetEngine.js](file:///D:/sarika/edu-lms/src/utils/mathWorksheetEngine.js) (every generator returns `answer` + `verifyEval()` so answers are verified before rendering).

---

## 3. Where to Add New Blog Posts (Preserving Existing Slugs & SEO)

- Append new blog objects in [blogData.js](file:///D:/sarika/edu-lms/src/blogs/blogData.js) with unique `slug` values and appropriate `audiences` (`["Teachers"]`, `["Students"]`, etc.).
- Add the new `/blog/<slug>` URL to [sitemap.xml](file:///D:/sarika/edu-lms/public/sitemap.xml).
- Never delete or rename existing `slug` strings so Google Search rankings remain intact.

---

## 4. High-Concurrency & Crash Resilience Architecture

- **Global CDN Edge Caching (`firebase.json`)**: Hashed JS/CSS files under `/static/**` use `immutable` 1-year caching on Firebase Hosting's global CDN so thousands of simultaneous users load all client-side Mastery & OMR hubs without backend bottlenecks; `/index.html` uses `no-cache` so every visitor receives fresh updates immediately after deployment.
- **Chunk Recovery (`src/utils/lazyWithRetry.js`) + `ErrorBoundary` (`src/components/ErrorBoundary.js`)**: Automatically recovers if a code-split chunk fails during a live deployment or unstable mobile network.
- **Backend Protection (`scaffolders-backend/server.js`)**: Includes `/health`, `1mb` payload limit, IP burst rate-limiting (`120 req/min`), and `unhandledRejection` / `uncaughtException` guards.
- **GitHub Backup**: Both `edu-lms` (`https://github.com/scaffolderseducation/edu-lms`) and `scaffolders-backend` (`https://github.com/scaffolderseducation/scaffolders-backend`) hold the complete source on `feature/update` and `main` (never tracking `.env` or `.firebase/`).
