// Mathematics Lab Activity & SVG Diagram Generator (Grades 1–12)
// Produces structured, hands-on classroom lab activities with mathematically
// accurate SVG visual setup diagrams, materials, procedure, and quick assessment.

const MATERIALS_BY_CATEGORY = {
  "Low-cost materials": [
    "Paper strips / A4 sheets",
    "Ruler and coloured pencils",
    "Buttons, pebbles, or ice-cream sticks",
    "Scissors and glue stick",
  ],
  "Recycled materials": [
    "Used cardboard boxes / cereal cartons",
    "Bottle caps or old newspaper strips",
    "Used string / yarn",
    "Scrap grid or notebook paper",
  ],
  "Classroom stationery": [
    "Graph / squared paper",
    "Geometry box (ruler, protractor, compass)",
    "Coloured markers and sticky notes",
    "Index cards",
  ],
  "Mathematics lab equipment": [
    "Geoboard and rubber bands",
    "Fraction kits / base-ten blocks",
    "Clinometer or 3D geometric solids set",
    "Measuring tape and pan balance",
  ],
  "No-cost activities": [
    "Chalkboard / floor tiles as a grid",
    "Students' own notebooks and pencils",
    "Classroom desks, doors, and hand spans for measurement",
  ],
};

function buildDiagramSvg(topic, grade) {
  const t = topic.toLowerCase();

  // Fractions / Ratio / Percentage model
  if (/fraction|decimal|ratio|percent/.test(t)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Fraction &amp; Ratio Strip Model</text><rect x="50" y="55" width="300" height="40" fill="#e8eefb" stroke="#1f4fbf" stroke-width="2"/><text x="200" y="80" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">1 Whole</text><rect x="50" y="115" width="150" height="40" fill="#cfe0ff" stroke="#1f4fbf" stroke-width="2"/><rect x="200" y="115" width="150" height="40" fill="#ffffff" stroke="#1f4fbf" stroke-width="2"/><text x="125" y="140" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">1/2</text><text x="275" y="140" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">1/2</text><rect x="50" y="175" width="75" height="40" fill="#f2b01e" stroke="#14264a" stroke-width="2"/><rect x="125" y="175" width="75" height="40" fill="#f2b01e" stroke="#14264a" stroke-width="2"/><rect x="200" y="175" width="75" height="40" fill="#ffffff" stroke="#14264a" stroke-width="2"/><rect x="275" y="175" width="75" height="40" fill="#ffffff" stroke="#14264a" stroke-width="2"/><text x="87" y="200" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">1/4</text><text x="162" y="200" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">1/4</text><text x="237" y="200" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">1/4</text><text x="312" y="200" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">1/4</text><text x="200" y="242" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Observe: 1/2 = 2/4 (equivalent parts)</text></svg>`;
  }

  // Geometry / Triangles / Angles / Trigonometry / Pythagoras / Circles
  if (/triangle|angle|trigonometr|circle|geometry|symmetry|quadrilateral|shape/.test(t)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Geometric Verification Setup</text><polygon points="80,200 290,200 80,75" fill="#eef3fb" stroke="#1f4fbf" stroke-width="2.5"/><rect x="80" y="182" width="18" height="18" fill="none" stroke="#14264a" stroke-width="1.8"/><text x="185" y="222" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">Base = b</text><text x="48" y="142" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">h</text><text x="205" y="125" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#1f4fbf">Hypotenuse / Side c</text><circle cx="290" cy="200" r="4" fill="#f2b01e"/><circle cx="80" cy="75" r="4" fill="#f2b01e"/><text x="200" y="246" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Measure angles &amp; lengths to verify the property</text></svg>`;
  }

  // Algebra / Equations / Polynomials / Coordinate / Linear / Functions / Limits
  if (/algebra|equation|polynomial|coordinate|graph|function|limit|derivative|integral|linear/.test(t)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="26" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Coordinate &amp; Algebraic Model</text><line x1="60" y1="145" x2="340" y2="145" stroke="#14264a" stroke-width="2"/><line x1="200" y1="45" x2="200" y2="235" stroke="#14264a" stroke-width="2"/><line x1="90" y1="215" x2="310" y2="65" stroke="#1f4fbf" stroke-width="2.5"/><circle cx="200" cy="140" r="4.5" fill="#f2b01e"/><circle cx="260" cy="99" r="4.5" fill="#f2b01e"/><text x="335" y="137" font-family="sans-serif" font-size="13" fill="#14264a">X</text><text x="208" y="55" font-family="sans-serif" font-size="13" fill="#14264a">Y</text><text x="268" y="96" font-family="sans-serif" font-size="13" fill="#1f4fbf">(x, y)</text><text x="200" y="250" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Plot ordered pairs and observe constant rate</text></svg>`;
  }

  // Area / Perimeter / Mensuration / Volume / Measurement
  if (/area|perimeter|mensuration|volume|measure/.test(t)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Unit Grid Area &amp; Perimeter Model</text><rect x="90" y="55" width="220" height="132" fill="#eef3fb" stroke="#1f4fbf" stroke-width="2.5"/><line x1="145" y1="55" x2="145" y2="187" stroke="#9eb5e5" stroke-width="1.5"/><line x1="200" y1="55" x2="200" y2="187" stroke="#9eb5e5" stroke-width="1.5"/><line x1="255" y1="55" x2="255" y2="187" stroke="#9eb5e5" stroke-width="1.5"/><line x1="90" y1="99" x2="310" y2="99" stroke="#9eb5e5" stroke-width="1.5"/><line x1="90" y1="143" x2="310" y2="143" stroke="#9eb5e5" stroke-width="1.5"/><text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">Length = 4 units</text><text x="54" y="125" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#14264a">3 u</text><text x="200" y="240" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Count 12 square units: Area = 4 × 3</text></svg>`;
  }

  // Data handling / Statistics / Probability / Sets
  if (/data|statistic|probab|set/.test(t)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Observation &amp; Frequency Chart</text><line x1="70" y1="205" x2="340" y2="205" stroke="#14264a" stroke-width="2"/><line x1="70" y1="55" x2="70" y2="205" stroke="#14264a" stroke-width="2"/><rect x="100" y="125" width="45" height="80" fill="#1f4fbf"/><rect x="175" y="85" width="45" height="120" fill="#f2b01e"/><rect x="250" y="145" width="45" height="60" fill="#1f4fbf"/><text x="122" y="224" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">A</text><text x="197" y="224" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">B</text><text x="272" y="224" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">C</text><text x="200" y="248" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Record trials and compare frequencies</text></svg>`;
  }

  // Default: Number line / Arithmetic / Place value / Patterns / Matrices
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><text x="200" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14264a">Number Line &amp; Pattern Lab (Grade ${grade})</text><line x1="40" y1="145" x2="360" y2="145" stroke="#14264a" stroke-width="2.5"/><circle cx="80" cy="145" r="5" fill="#1f4fbf"/><circle cx="140" cy="145" r="5" fill="#1f4fbf"/><circle cx="200" cy="145" r="5" fill="#f2b01e"/><circle cx="260" cy="145" r="5" fill="#1f4fbf"/><circle cx="320" cy="145" r="5" fill="#1f4fbf"/><path d="M 80 135 Q 110 95 140 135" fill="none" stroke="#1f4fbf" stroke-width="2"/><path d="M 140 135 Q 170 95 200 135" fill="none" stroke="#1f4fbf" stroke-width="2"/><text x="80" y="172" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">0</text><text x="140" y="172" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">1</text><text x="200" y="172" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">2</text><text x="260" y="172" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">3</text><text x="320" y="172" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#14264a">4</text><text x="200" y="220" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#55627d">Visualise equal steps and relationships</text></svg>`;
}

export function generateMathLabActivity(cfg) {
  const {
    grade,
    board,
    topic,
    activityType,
    difficulty,
    duration,
    materials: materialCategory,
    notes,
  } = cfg;

  const cleanTopic = topic === "Other (describe below)" && notes.trim()
    ? notes.trim().slice(0, 60)
    : topic;

  const minsNum = parseInt(duration, 10) || 30;
  const setupMin = Math.max(2, Math.round(minsNum * 0.15));
  const exploreMin = Math.max(5, Math.round(minsNum * 0.45));
  const discussMin = Math.max(3, Math.round(minsNum * 0.25));
  const checkMin = Math.max(2, minsNum - setupMin - exploreMin - discussMin);

  const materials = [
    ...(MATERIALS_BY_CATEGORY[materialCategory] || MATERIALS_BY_CATEGORY["Low-cost materials"]),
    `Observation recording sheet for Grade ${grade} (${cleanTopic})`,
  ];

  const isGroup = /group|game/i.test(activityType);

  const preparation = [
    `Prepare one set of ${materialCategory.toLowerCase()} per ${isGroup ? "group of 3–4 students" : "learner or pair"} before class (${setupMin} min setup).`,
    `Draw or display the reference setup model for "${cleanTopic}" on the board aligned to ${board} Grade ${grade}.`,
    notes.trim()
      ? `Incorporate teacher note: "${notes.trim()}".`
      : `Keep one solved exemplar ready to scaffold students who need visual support.`,
  ];

  const steps = [
    `Warm-up & Demonstration (${setupMin} min): Introduce the goal of this ${activityType.toLowerCase()} and connect "${cleanTopic}" to a familiar everyday situation.`,
    `Hands-on Exploration (${exploreMin} min): ${isGroup ? "In small teams" : "Individually or in pairs"}, students manipulate the materials to build 3 test cases for ${cleanTopic} at the ${difficulty.toLowerCase()} level and record every measurement or count.`,
    `Pattern Discovery (${discussMin} min): Students compare results across trials, test one edge case, and formulate a rule in their own words before checking the mathematical relationship.`,
    `Consolidation & Quick Check (${checkMin} min): Conclude with a 2-question verification check and record the final conclusion in notebooks.`,
  ];

  const questions = [
    `What pattern did you observe across your trials in ${cleanTopic}, and did any case surprise you?`,
    `How would your result change if you doubled one input quantity or changed the shape/model?`,
    `Can you explain why this rule works using your physical model rather than only a formula?`,
  ];

  const assessment = [
    `Verify by construction: Ask each learner to demonstrate one new example of ${cleanTopic} using the lab model. (Expected answer: Accurate physical/visual setup matching the recorded numerical relationship.)`,
    `Conceptual check: "Why does the relationship in ${cleanTopic} hold true across different sizes or numbers?" (Expected answer: Because the underlying mathematical property/ratio remains invariant when constructed accurately.)`,
  ];

  return {
    title: `Grade ${grade} Math Lab: ${cleanTopic} (${activityType})`,
    diagram: buildDiagramSvg(cleanTopic, grade),
    objective: `Students in Grade ${grade} (${board}, ${difficulty} level) will explore and verify core concepts of ${cleanTopic} through a ${duration} ${activityType.toLowerCase()} using ${materialCategory.toLowerCase()}.`,
    materials,
    preparation,
    steps,
    questions,
    conclusion: `Learners establish through direct observation that mathematical rules in ${cleanTopic} arise from consistent structural patterns, building conceptual clarity beyond rote memorisation.`,
    assessment,
    extension:
      difficulty === "Advanced"
        ? `Challenge learners to generalise their findings algebraically or design a counter-example test for peers.`
        : `Invite fast finishers to create one real-life puzzle based on ${cleanTopic} and swap it with a classmate to solve using the same setup.`,
    safety:
      "Ensure scissors or pointed geometry tools (compasses/protractors) are handled safely at desks. Provide large-print labels, tactile counters, and peer-pairing so learners of all abilities can participate fully.",
  };
}
