// Mathematics Blueprint & Question Paper Generator Engine (Classes 1–12)
// Supports all CBSE Classes 6–12 textbook chapters and board-wide topics,
// 19 question types, internal OR choices, step-wise marking schemes, and verification.

import { generateWorksheetLocally } from "./mathWorksheetEngine";

function formatTypeQuestion(baseQ, spec, topicsForChapter) {
  const { type, marks, chapter, difficulty, internalChoice } = spec;
  const subtopicLabel =
    topicsForChapter && topicsForChapter.length
      ? topicsForChapter[spec.no % topicsForChapter.length]
      : chapter;

  let text = baseQ.text;
  let answer = baseQ.answer;
  const stepsText = (baseQ.steps || []).map((s, i) => `Step ${i + 1}: ${s}`).join("\n");

  if (type === "MCQ" || type === "Multiple Select") {
    const opts = baseQ.options && baseQ.options.length === 4
      ? baseQ.options
      : [baseQ.answer, `${baseQ.answer} + 1`, `${baseQ.answer} - 1`, "None of these"];
    const letters = ["a", "b", "c", "d"];
    const idx = opts.indexOf(baseQ.answer);
    const correctLetter = letters[idx >= 0 ? idx : 0];
    text = `${baseQ.text}\n${opts.map((o, j) => `(${letters[j]}) ${o}`).join("\n")}`;
    answer = `(${correctLetter}) ${baseQ.answer}\n${stepsText}`;
  } else if (type === "Assertion and Reasoning") {
    text = `Assertion (A): In ${chapter} (${subtopicLabel}), ${baseQ.text.replace(/\?$/, "")} evaluates to ${baseQ.answer}.\nReason (R): ${baseQ.formula || `Standard rules of ${chapter} apply.`}\n(a) Both A and R are true, and R is the correct explanation of A.\n(b) Both A and R are true, but R is not the correct explanation of A.\n(c) A is true, but R is false.\n(d) A is false, but R is true.`;
    answer = `(a) Both A and R are true, and R is the correct explanation of A.\n${stepsText}`;
  } else if (type === "True or False") {
    text = `State True or False: For "${baseQ.text}", the correct value is ${baseQ.answer}.`;
    answer = `True.\n${stepsText}`;
  } else if (type === "Fill in the Blanks") {
    text = `Fill in the blank: ${baseQ.text} ________`;
    answer = `${baseQ.answer}\n${stepsText}`;
  } else if (type === "Match the Following") {
    text = `Match Column I with Column II based on ${chapter} (${subtopicLabel}):\nColumn I: (i) Formula used  (ii) Final value for "${baseQ.text}"\nColumn II: (P) ${baseQ.answer}  (Q) ${baseQ.formula || chapter}`;
    answer = `(i) – (Q), (ii) – (P)\n${stepsText}`;
  } else if (type === "Case Study" || type === "Source-Based") {
    text = `Case Study (${chapter} – ${subtopicLabel}): A school mathematics club is analysing a real-life problem involving ${subtopicLabel}.\nBased on this context: ${baseQ.text}`;
    answer = `${baseQ.answer}\n${stepsText}`;
  } else if (type === "Proof" || type === "Construction" || type === "Diagram-Based") {
    text = `[${type} – ${subtopicLabel}] ${baseQ.text} Justify each mathematical step clearly in words without relying on a printed figure.`;
    answer = `${baseQ.answer}\n${stepsText}`;
  } else {
    answer = `${baseQ.answer}\n${stepsText}`;
  }

  // Step-wise marking scheme summing cleanly to `marks`
  let marking = "";
  if (marks <= 1) {
    marking = `${marks} mark for the correct final answer.`;
  } else if (marks <= 2) {
    marking = `1 mark for identifying the correct formula/method (${baseQ.formula || subtopicLabel}); ${marks - 1} mark(s) for accurate calculation and final answer.`;
  } else {
    const setupM = 1;
    const finalM = 1;
    const workM = +(marks - setupM - finalM).toFixed(1);
    marking = `${setupM} mark for given data & formula; ${workM} marks for step-by-step substitution and working; ${finalM} mark for final answer with units.`;
  }

  if (internalChoice) {
    const altTopic =
      topicsForChapter && topicsForChapter.length > 1
        ? topicsForChapter[(spec.no + 1) % topicsForChapter.length]
        : subtopicLabel;
    const altGen = generateWorksheetLocally({
      board: "CBSE",
      grade: spec.grade || 8,
      topic: `${chapter} ${altTopic}`,
      diff: difficulty,
      nq: 1,
      dur: 10,
      lang: "English",
      types: ["Short Answer"],
      calc: false,
      rl: true,
      neg: false,
    });
    const altQ = altGen.questions[0];
    text += `\nOR\n${altQ.text}`;
    answer += `\n\nOR Answer:\n${altQ.answer}\n${(altQ.steps || []).join("\n")}`;
    marking += `\n(Same mark split applies to the OR choice.)`;
  }

  return {
    text,
    answer,
    marking,
    flag: "",
  };
}

export function generatePaperFromBlueprint(planItems, sections, chaptersList, gradeNum) {
  const usedTexts = new Set();

  return planItems.map((qItem, idx) => {
    const secRow = sections[qItem.s];
    const chapObj = chaptersList.find((c) => c.name === qItem.ch);
    const subtopics = chapObj?.topics || [qItem.ch];

    let attempt = 0;
    let built = null;
    do {
      const subtopic = subtopics[(idx + attempt) % subtopics.length] || qItem.ch;
      const ws = generateWorksheetLocally({
        board: "CBSE",
        grade: gradeNum,
        topic: `${qItem.ch} ${subtopic}`,
        diff: qItem.d,
        nq: 1,
        dur: 15,
        lang: "English",
        types: [
          secRow.t === "MCQ" || secRow.t === "Multiple Select"
            ? "MCQ"
            : "Short Answer",
        ],
        calc: false,
        rl: true,
        neg: false,
      });

      built = formatTypeQuestion(
        ws.questions[0],
        {
          no: idx + 1,
          type: secRow.t,
          marks: qItem.k,
          chapter: qItem.ch,
          difficulty: qItem.d,
          internalChoice: qItem.or,
          grade: gradeNum,
        },
        subtopics
      );
      attempt++;
    } while (usedTexts.has(built.text) && attempt < 6);

    usedTexts.add(built.text);
    return {
      ...qItem,
      ...built,
    };
  });
}
