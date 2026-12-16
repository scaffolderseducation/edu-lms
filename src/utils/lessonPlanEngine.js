// Structured Classroom Lesson Plan Generator
// Produces exact-duration lesson timelines, teaching notes, assessments,
// differentiation strategies, and closing scripts tailored to grade, board, mode, and level.

export function durLabel(m) {
  if (m % 60 === 0) return m === 60 ? "1 hour" : `${m / 60} hours`;
  return `${m} minutes`;
}

function allocateTimelineMinutes(totalMinutes) {
  const weights = [0.12, 0.25, 0.22, 0.2, 0.12, 0.09];
  const raw = weights.map((w) => Math.max(1, Math.round(totalMinutes * w)));
  const sum = raw.reduce((a, b) => a + b, 0);
  raw[raw.length - 1] = Math.max(1, raw[raw.length - 1] + (totalMinutes - sum));

  // If rounding caused negative or mismatched total on very small durations (e.g. 5 min)
  let currentSum = raw.reduce((a, b) => a + b, 0);
  let idx = 1;
  while (currentSum !== totalMinutes && idx < raw.length) {
    if (currentSum > totalMinutes && raw[idx] > 1) {
      raw[idx]--;
      currentSum--;
    } else if (currentSum < totalMinutes) {
      raw[idx]++;
      currentSum++;
    } else {
      idx++;
    }
  }
  return raw;
}

export function generateLessonPlanLocally(input) {
  const { subject, topic, grade, minutes, board, mode, level } = input;
  const isOnline = mode === "Online";
  const boardNote = board ? ` (${board} curriculum alignment)` : "";
  const levelText = level || "typical grade level";
  const mins = allocateTimelineMinutes(minutes);

  const objectives = [
    `Define and explain the core principles of ${topic} in ${subject} at the ${grade} level${boardNote}.`,
    `Demonstrate conceptual understanding of ${topic} using age-appropriate examples and step-by-step reasoning.`,
    `Apply concepts from ${topic} to solve structured classroom problems and real-life scenarios.`,
    `Evaluate common misconceptions related to ${topic} through guided peer discussion and quick assessment.`,
  ];

  const prerequisites = [
    `Foundational ${subject} vocabulary and concepts introduced earlier in ${grade}.`,
    `Ability to follow multi-step reasoning and participate in guided questioning.`,
    `Familiarity with basic reading comprehension and classroom problem-solving norms.`,
  ];

  const resources = isOnline
    ? [
        `Interactive slide deck / digital whiteboard covering ${topic}`,
        `Screen-shared worked examples and live poll / chat check-in questions`,
        `Downloadable digital practice sheet for ${grade} (${levelText})`,
      ]
    : [
        `Chalkboard / whiteboard, markers, and visual anchor chart for ${topic}`,
        `Printed or board-displayed worked examples and quick-check exit slips`,
        `Student notebooks and classroom manipulatives / reference cards for ${subject}`,
      ];

  const timeline = [
    {
      minutes: mins[0],
      title: "Introduction and Warm-up",
      activity: isOnline
        ? `Quick poll / chat prompt connecting ${topic} to an everyday student experience.`
        : `Think-Pair-Share warm-up linking ${topic} to a familiar real-life scenario.`,
      explanation: `Introduce the day's goal for ${topic}, activate prior knowledge, and explain why the concept matters in ${subject}.`,
      participation: `Students respond to the warm-up prompt and share initial predictions or prior examples.`,
      outcome: `Learners connect prior knowledge to ${topic} and state what they expect to learn.`,
    },
    {
      minutes: mins[1],
      title: "Concept Explanation",
      activity: `Direct, structured breakdown of key definitions, rules, and core relationships in ${topic}.`,
      explanation: `Present ${topic} step by step using clear language suited for ${grade} (${levelText}), pausing every few minutes to check clarity.`,
      participation: `Students take structured notes, ask clarifying questions, and paraphrase key ideas in their own words.`,
      outcome: `Students accurately state the core rules and terminology of ${topic}.`,
    },
    {
      minutes: mins[2],
      title: "Practical Examples or Demonstrations",
      activity: `Walk through 2–3 graded worked examples of ${topic} from foundational to moderate complexity.`,
      explanation: `Model how to set up a problem, avoid common traps, and verify each step aloud ("think-aloud" modeling).`,
      participation: `Students predict the next step during the second example and spot intentional errors in a sample solution.`,
      outcome: `Learners follow the complete solution procedure without skipping critical steps.`,
    },
    {
      minutes: mins[3],
      title: "Interactive Student Activity",
      activity: isOnline
        ? `Breakout-room or shared-board collaborative challenge applying ${topic}.`
        : `Small-group / pair problem-solving station activity on ${topic}.`,
      explanation: `Circulate and provide targeted scaffolding hints without giving away final answers.`,
      participation: `Students collaborate to solve application prompts, justify their reasoning, and compare methods.`,
      outcome: `Students independently and collaboratively apply ${topic} to unfamiliar problems.`,
    },
    {
      minutes: mins[4],
      title: "Knowledge Check",
      activity: `Short formative assessment (mini-quiz / exit ticket) covering core concepts and one application item.`,
      explanation: `Collect responses and address the most common misconception immediately with a quick board clarification.`,
      participation: `Each student completes the check individually to demonstrate personal mastery.`,
      outcome: `Teacher identifies mastery levels and any learners needing targeted follow-up.`,
    },
    {
      minutes: mins[5],
      title: "Recap and Conclusion",
      activity: `Student-led 3-point summary of ${topic} and assignment of follow-up practice.`,
      explanation: `Reinforce the central takeaway, preview how ${topic} connects to the next lesson, and assign homework.`,
      participation: `Volunteers summarize one key rule, one real-world use, and one mistake to avoid.`,
      outcome: `Students leave with clear conceptual closure and next-step practice instructions.`,
    },
  ];

  const notes = [
    {
      heading: `Core Explanation of ${topic}`,
      text: `Begin with a concrete, intuitive example before introducing formal terminology in ${subject}. For ${grade} learners at the ${levelText} stage, keep each explanation chunk under 5 minutes followed by an immediate check for understanding.`,
    },
    {
      heading: "Analogy and Mental Model",
      text: `Frame ${topic} as a repeatable toolkit: first identify what is given, choose the appropriate principle or pattern, execute step by step, and verify whether the final result makes practical sense.`,
    },
    {
      heading: "Real-World Application",
      text: `Connect ${topic} to everyday decision-making, measurement, science, or school projects so ${grade} students see it as a meaningful life skill rather than isolated textbook memorization.`,
    },
  ];

  const engagement = [
    {
      name: "Spot the Misconception",
      description: `Display a partially flawed solution on ${topic} and challenge pairs to diagnose the exact faulty step and rewrite the correct version.`,
    },
    {
      name: isOnline ? "Rapid-Fire Poll & Explain" : "Gallery Walk / Peer Teach-Back",
      description: isOnline
        ? `Run a 2-question live poll on ${topic}, then invite two students with different reasoning to explain their thought process.`
        : `Groups solve one real-life scenario on chart paper or notebooks, then explain their approach to a neighbouring pair in 60 seconds.`,
    },
  ];

  const assessment = {
    knowledge: [
      {
        q: `Define ${topic} in your own words with one simple example.`,
        a: `A clear grade-appropriate definition stating the core idea of ${topic} accompanied by a valid example from ${subject}.`,
      },
      {
        q: `What is the first step to check before solving a problem on ${topic}?`,
        a: `Identify the given information, units/conditions, and what the question is asking to find.`,
      },
      {
        q: `Name one common mistake students make in ${topic} and how to avoid it.`,
        a: `Rushing through intermediate steps or misapplying rules; avoid it by checking each step against the core rule.`,
      },
      {
        q: `Which earlier concept from ${subject} connects directly to ${topic}?`,
        a: `Prerequisite foundational skills from earlier ${grade} units that support reasoning in ${topic}.`,
      },
      {
        q: `State one key rule or property that always holds true in ${topic}.`,
        a: `The foundational principle emphasized during the Concept Explanation segment.`,
      },
    ],
    application: [
      {
        q: `Create and solve a real-life classroom or household scenario using ${topic}.`,
        a: `A valid scenario setting up given values, applying the ${topic} method step by step, and verifying the final answer.`,
      },
      {
        q: `A classmate solved a ${topic} question incorrectly by skipping verification. Explain how you would guide them to the right answer.`,
        a: `Walk back through the setup, highlight the skipped step, and demonstrate the check step clearly.`,
      },
    ],
    quick: isOnline
      ? `2-minute chat waterfall or poll where every student submits one takeaway and answers one diagnostic MCQ before leaving.`
      : `3-minute exit ticket on a half-slip of paper (one concept question + one confidence rating from 1 to 3).`,
  };

  const differentiation = {
    support: [
      `Provide a step-by-step reference card with worked model examples for ${topic}.`,
      `Break multi-step tasks into smaller guided prompts and pair with a supportive peer.`,
    ],
    expected: [
      `Complete the standard classroom activity and explain reasoning for at least two examples.`,
      `Self-check answers using the verification checklist before submitting.`,
    ],
    advanced: [
      `Tackle an open-ended extension problem combining ${topic} with an earlier ${subject} concept.`,
      `Design one original challenge question with a full marking key for peers.`,
    ],
  };

  const homework = `Complete 5–8 practice items on ${topic} (${grade} level): 3 foundational fluency items, 2 real-life application items, and 1 reflection prompt ("Which step required the most care today, and why?").`;

  const closing = `"Fantastic work today on ${topic}! Remember, mastering ${subject} isn't about memorizing steps blindly—it's about understanding why each step works and checking your thinking. Take five minutes tonight to explain one idea from today's lesson to someone at home, and bring any questions to our next class!"`;

  return {
    objectives,
    prerequisites,
    resources,
    timeline,
    notes,
    engagement,
    assessment,
    differentiation,
    homework,
    closing,
    _in: input,
  };
}
