/**
 * NCERT MATH GAMES & DISCOVERY LAB ENGINE (Classes 1–8)
 * - 16 authentic NCERT Mathematics curriculum topics (Joyful Mathematics / Maths Mela / Ganita Prakash)
 * - At least 5 distinct interactive game mechanics per topic (16 x 5 = 80 playable topic-games)
 * - Deterministic Mulberry32 PRNG (`createRng(seed)`) so simultaneous multi-device Challenge Rooms
 *   deliver the exact same fair sequence of questions across all connected devices.
 */

export function createRng(seedValue) {
  let s = (Number(seedValue) || Date.now()) | 0;
  return function rng() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ri(rng, a, b) {
  return Math.floor(rng() * (b - a + 1)) + a;
}

function pick(rng, arr) {
  return arr[ri(rng, 0, arr.length - 1)];
}

function shuf(rng, arr) {
  return arr
    .map((x) => [rng(), x])
    .sort((p, q) => p[0] - q[0])
    .map((x) => x[1]);
}

function buildIntOptions(rng, ans, spread = 4, minVal = 0) {
  const set = new Set([ans]);
  let guard = 0;
  while (set.size < 4 && guard < 80) {
    guard += 1;
    const cand = ans + ri(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    if (cand >= minVal) set.add(cand);
  }
  let fallback = minVal;
  while (set.size < 4) {
    if (!set.has(fallback)) set.add(fallback);
    fallback += 1;
  }
  return shuf(rng, [...set]);
}

function buildStringOptions(rng, ans, distractors) {
  const set = new Set([String(ans)]);
  for (const d of distractors) {
    if (set.size >= 4) break;
    if (d !== undefined && d !== null && String(d) !== String(ans)) {
      set.add(String(d));
    }
  }
  let extra = 1;
  while (set.size < 4) {
    set.add(`${ans} (${extra++})`);
  }
  return shuf(rng, [...set]);
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

const diceCount = (s) => 6 - Math.abs(s - 7);
const diceAtLeast = (g) => {
  let c = 0;
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      if (a + b >= g) c += 1;
    }
  }
  return c;
};

// Reusable SVG helpers
function svgScale(leftLabel, rightNum) {
  return `<svg viewBox="0 0 320 120" width="100%" style="max-width:340px" role="img" aria-label="Balance scale showing ${leftLabel} equals ${rightNum}"><line x1="38" y1="36" x2="282" y2="36" stroke="#b45309" stroke-width="6"/><polygon points="160,36 142,110 178,110" fill="#b45309"/><rect x="38" y="44" width="104" height="40" rx="8" fill="#a5b4fc"/><rect x="178" y="44" width="104" height="40" rx="8" fill="#fcd34d"/><text x="90" y="70" text-anchor="middle" font-size="18" font-weight="bold">${leftLabel}</text><text x="230" y="70" text-anchor="middle" font-size="18" font-weight="bold">${rightNum}</text></svg>`;
}

function svgNumberLine(minV, maxV, highlight, arrowTo = null) {
  const ticks = [];
  const step = Math.max(1, Math.round((maxV - minV) / 8));
  for (let v = minV; v <= maxV; v += step) {
    const x = 24 + ((v - minV) / Math.max(1, maxV - minV)) * 272;
    const isHi = v === highlight;
    ticks.push(
      `<line x1="${x.toFixed(1)}" y1="44" x2="${x.toFixed(1)}" y2="56" stroke="#475569" stroke-width="2"/><text x="${x.toFixed(1)}" y="74" text-anchor="middle" font-size="12" font-weight="${isHi ? "bold" : "normal"}">${v}</text>`
    );
    if (isHi) {
      ticks.push(`<circle cx="${x.toFixed(1)}" cy="50" r="6" fill="#4f46e5"/>`);
    }
  }
  let arc = "";
  if (arrowTo !== null) {
    const x1 = 24 + ((highlight - minV) / Math.max(1, maxV - minV)) * 272;
    const x2 = 24 + ((arrowTo - minV) / Math.max(1, maxV - minV)) * 272;
    const xm = (x1 + x2) / 2;
    arc = `<path d="M ${x1.toFixed(1)} 42 Q ${xm.toFixed(1)} 10 ${x2.toFixed(1)} 42" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="4 2"/><circle cx="${x2.toFixed(1)}" cy="50" r="6" fill="#16a34a"/>`;
  }
  return `<svg viewBox="0 0 320 88" width="100%" style="max-width:350px" role="img" aria-label="Number line from ${minV} to ${maxV}"><line x1="16" y1="50" x2="304" y2="50" stroke="#334155" stroke-width="3"/>${ticks.join("")}${arc}</svg>`;
}

function svgClock(hour, minute) {
  const mAngle = ((minute / 60) * 360 - 90) * (Math.PI / 180);
  const hAngle = ((((hour % 12) + minute / 60) / 12) * 360 - 90) * (Math.PI / 180);
  const hx = 60 + 26 * Math.cos(hAngle);
  const hy = 60 + 26 * Math.sin(hAngle);
  const mx = 60 + 38 * Math.cos(mAngle);
  const my = 60 + 38 * Math.sin(mAngle);
  const marks = [12, 3, 6, 9]
    .map((n, i) => {
      const a = ((i * 90 - 90) * Math.PI) / 180;
      return `<text x="${(60 + 44 * Math.cos(a)).toFixed(1)}" y="${(64 + 44 * Math.sin(a)).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold">${n}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 120 120" width="128" height="128" role="img" aria-label="Clock showing ${hour}:${String(minute).padStart(2, "0")}"><circle cx="60" cy="60" r="54" fill="#fffbeb" stroke="#b45309" stroke-width="4"/>${marks}<line x1="60" y1="60" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="60" r="3.5" fill="#1e293b"/></svg>`;
}

function svgRectBox(w, h, unit = "cm") {
  return `<svg viewBox="0 0 220 130" width="100%" style="max-width:260px" role="img" aria-label="Rectangle ${w} ${unit} by ${h} ${unit}"><rect x="40" y="25" width="140" height="75" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3" rx="4"/><text x="110" y="18" text-anchor="middle" font-size="14" font-weight="bold">${w} ${unit}</text><text x="195" y="66" text-anchor="middle" font-size="14" font-weight="bold">${h} ${unit}</text></svg>`;
}

function svgAngle(deg) {
  const rad = (-deg * Math.PI) / 180;
  const x2 = 40 + 95 * Math.cos(rad);
  const y2 = 100 + 95 * Math.sin(rad);
  return `<svg viewBox="0 0 180 120" width="180" height="120" role="img" aria-label="Angle diagram ${deg} degrees"><line x1="40" y1="100" x2="155" y2="100" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/><line x1="40" y1="100" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#4f46e5" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="100" r="4" fill="#b45309"/><text x="86" y="88" font-size="13" font-weight="bold">${deg}°</text></svg>`;
}

/**
 * 16 OFFICIAL NCERT CURRICULUM TOPICS (Grades 1–8)
 * Each topic strictly defines 5 DISTINCT GAMES (gameIndex 0..4):
 *  0: Visual Builder / Hands-On Model
 *  1: Precision Target / Step Lab
 *  2: Compare, Sort & Match Challenge
 *  3: Estimation & Error Detective ("Spot the Slip")
 *  4: Real-Life NCERT Story & Transfer
 */
export const NCERT_TOPICS = [
  // ================= 1. COUNTING & PLACE VALUE (Gr 1-2) =================
  {
    id: "counting_place_value",
    num: 1,
    title: "Counting in Groups & Place Value",
    ncertRef: "NCERT Joyful Mathematics (Classes 1–2) · Numbers & Tens-Ones",
    grades: [1, 2],
    goal: "Count objects in tens and ones and build accurate place values.",
    outcome: "Counts collections up to 999 by grouping into hundreds, tens, and ones.",
    pedagogy: "Concrete–Pictorial–Abstract (bundles → numerals)",
    games: [
      {
        id: "cp_orchard",
        name: "1. Counting Orchard & Ten-Bundles",
        mechanic: "Visual Counting",
        gen(rng, l, t) {
          const tens = l === 1 ? 0 : ri(rng, 1, l === 2 ? 4 : 8);
          const ones = ri(rng, 1, 9);
          const total = tens * 10 + ones;
          const vis =
            tens === 0
              ? "🍎".repeat(ones)
              : `${"[🔟] ".repeat(tens)}${"🍎".repeat(ones)}`;
          return {
            type: "c",
            p: t
              ? `Meera tied ${tens} bundles of 10 sticks and ${ones} loose sticks. How many sticks in total?`
              : `Count the bundles of 10 and single fruits:`,
            vis: t ? "" : vis,
            o: buildIntOptions(rng, total, 3, 1),
            a: total,
            h: tens > 0 ? `Count each [🔟] as 10, then add ${ones} ones.` : "Count each fruit once carefully.",
            e: `${tens} tens + ${ones} ones = ${total}.`,
          };
        },
      },
      {
        id: "cp_expanded",
        name: "2. Place Value Builder",
        mechanic: "Numeric Input",
        gen(rng, l, t) {
          const h = l === 3 ? ri(rng, 1, 4) : 0;
          const ten = ri(rng, 1, 9);
          const one = ri(rng, 0, 9);
          const ans = h * 100 + ten * 10 + one;
          return {
            type: "n",
            p: t
              ? `A cricket scoreboard has ${h ? h + " hundreds, " : ""}${ten} tens, and ${one} ones. Write the score:`
              : `Make the number: ${h ? `${h} × 100 + ` : ""}${ten} × 10 + ${one}`,
            vis: svgNumberLine(Math.max(0, ans - 8), ans + 8, ans),
            a: ans,
            h: `Put hundreds first, then ${ten} in tens place and ${one} in ones place.`,
            e: `Total value is ${ans}.`,
          };
        },
      },
      {
        id: "cp_skip",
        name: "3. Skip-Counting Hop",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const step = l === 1 ? 2 : l === 2 ? 5 : 10;
          const start = ri(rng, 1, 5) * step;
          const seq = [start, start + step, start + 2 * step, "?", start + 4 * step];
          const ans = start + 3 * step;
          return {
            type: "c",
            p: `Find the missing skip-count number: ${seq.join(", ")}`,
            vis: svgNumberLine(start, start + 4 * step, start + 2 * step, ans),
            o: buildIntOptions(rng, ans, step + 2, 1),
            a: ans,
            h: `Each jump adds ${step}. Add ${step} to ${start + 2 * step}.`,
            e: `${start + 2 * step} + ${step} = ${ans}.`,
          };
        },
      },
      {
        id: "cp_detective",
        name: "4. Spot the Digit Slip",
        mechanic: "Error Detective",
        gen(rng, l) {
          const t = ri(rng, 2, 8);
          const o = ri(rng, 1, 9);
          const num = l === 3 ? ri(rng, 1, 3) * 100 + t * 10 + o : t * 10 + o;
          return {
            type: "c",
            p: `Aarav says: "In ${num}, the digit ${t} stands for just ${t}." What is its true place value?`,
            vis: "",
            o: buildIntOptions(rng, t * 10, 20, 1),
            a: t * 10,
            h: `${t} sits in the TENS column, so multiply ${t} by 10.`,
            e: `In ${num}, digit ${t} is in the tens place, so its value is ${t * 10}.`,
          };
        },
      },
      {
        id: "cp_story",
        name: "5. Beach Shell Collector",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const b1 = ri(rng, 2, l === 1 ? 4 : 8);
          const loose = ri(rng, 1, 9);
          const gift = ri(rng, 1, 5);
          const ans = b1 * 10 + loose + gift;
          return {
            type: "n",
            p: `On a beach walk, Diya fills ${b1} bags of 10 shells each, keeps ${loose} loose shells, and finds ${gift} more. Total shells?`,
            vis: "",
            a: ans,
            h: `First find ${b1} tens + ${loose}, then count ${gift} more.`,
            e: `${b1 * 10 + loose} + ${gift} = ${ans} shells.`,
          };
        },
      },
    ],
  },

  // ================= 2. ADDITION & SUBTRACTION (Gr 1-3) =================
  {
    id: "addition_subtraction",
    num: 2,
    title: "Addition & Subtraction Lab",
    ncertRef: "NCERT Joyful Mathematics & Maths Mela (Classes 1–3)",
    grades: [1, 2, 3],
    goal: "Combine groups and find differences using place-value strategies.",
    outcome: "Adds and subtracts 1-digit to 3-digit numbers with regrouping.",
    pedagogy: "Concrete–Pictorial–Abstract + mental carry/borrow",
    games: [
      {
        id: "as_bakery",
        name: "1. Addition Bakery",
        mechanic: "Visual Addition",
        gen(rng, l, t) {
          const a = l === 1 ? ri(rng, 1, 5) : l === 2 ? ri(rng, 12, 48) : ri(rng, 120, 450);
          const b = l === 1 ? ri(rng, 1, 5) : l === 2 ? ri(rng, 11, 49) : ri(rng, 115, 340);
          return {
            type: "n",
            p: t ? `A bakery sold ${a} buns in the morning and ${b} in the evening. How many in total?` : `${a} + ${b} = ?`,
            vis: l === 1 && !t ? `${"🍪".repeat(a)} ➕ ${"🧁".repeat(b)}` : "",
            a: a + b,
            h: "Add ones first, then tens (and hundreds if present). Carry 10 ones as 1 ten.",
            e: `${a} + ${b} = ${a + b}.`,
          };
        },
      },
      {
        id: "as_takeaway",
        name: "2. Balloon Subtraction Hop",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const b = l === 1 ? ri(rng, 1, 4) : l === 2 ? ri(rng, 12, 35) : ri(rng, 45, 190);
          const a = b + ri(rng, 3, l === 1 ? 6 : l === 2 ? 40 : 250);
          return {
            type: "n",
            p: `${a} − ${b} = ?`,
            vis: l === 1 ? svgNumberLine(Math.max(0, a - 10), a + 1, a, a - b) : "",
            a: a - b,
            h: `Count back ${b} from ${a}, or ask: what + ${b} = ${a}?`,
            e: `${a} − ${b} = ${a - b}.`,
          };
        },
      },
      {
        id: "as_make100",
        name: "3. Missing Partner Match",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const target = l === 1 ? 10 : l === 2 ? 50 : 100;
          const given = ri(rng, 2, target - 1);
          const ans = target - given;
          return {
            type: "c",
            p: `Which number pairs with ${given} to make ${target}? (${given} + ? = ${target})`,
            vis: svgScale(`${given} + ?`, target),
            o: buildIntOptions(rng, ans, 6, 1),
            a: ans,
            h: `Subtract ${given} from ${target}.`,
            e: `${given} + ${ans} = ${target}.`,
          };
        },
      },
      {
        id: "as_estimate",
        name: "4. Closest Ten Detective",
        mechanic: "Estimation",
        gen(rng, l) {
          const a = l === 1 ? pick(rng, [9, 11, 18, 19, 21, 28, 29, 31, 39]) : pick(rng, [29, 38, 49, 58, 69, 78, 89, 41, 52, 61]);
          const b = l === 1 ? pick(rng, [8, 11, 12, 19, 21, 22, 29, 18, 9]) : pick(rng, [19, 21, 29, 32, 41, 48, 52, 61, 28, 39]);
          const ans = Math.round((a + b) / 10) * 10;
          return {
            type: "c",
            p: `Without counting every digit slowly, ${a} + ${b} is closest to which round ten?`,
            vis: "",
            o: buildStringOptions(rng, ans, [Math.max(10, ans - 10), ans + 10, ans + 20]),
            a: String(ans),
            h: `${a} is close to ${Math.round(a / 10) * 10}, and ${b} is close to ${Math.round(b / 10) * 10}.`,
            e: `${a} + ${b} = ${a + b}, which is closest to ${ans}.`,
          };
        },
      },
      {
        id: "as_festival",
        name: "5. Festival Garland Story",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const total = l === 1 ? ri(rng, 8, 15) : ri(rng, 45, 95);
          const used = ri(rng, 3, Math.floor(total / 2));
          const added = ri(rng, 2, 15);
          const ans = total - used + added;
          return {
            type: "n",
            p: `For school decoration, class had ${total} paper stars, hung ${used} on the door, and then crafted ${added} new stars. How many stars remain ready?`,
            vis: "",
            a: ans,
            h: `First subtract ${used} from ${total}, then add ${added}.`,
            e: `(${total} − ${used}) + ${added} = ${ans}.`,
          };
        },
      },
    ],
  },

  // ================= 3. SHAPES, LINES & SPATIAL SENSE (Gr 1-4) =================
  {
    id: "shapes_spatial",
    num: 3,
    title: "Shapes, Lines & Spatial Sense",
    ncertRef: "NCERT Joyful Mathematics Ch. 2, 4, 5 & Maths Mela",
    grades: [1, 2, 3, 4],
    goal: "Identify 2D & 3D shapes, corners, edges, faces, and shadow shapes.",
    outcome: "Distinguishes cubes, cuboids, cylinders, cones, triangles, and polygon edges.",
    pedagogy: "Observational & Shadow-play visual reasoning",
    games: [
      {
        id: "sh_sides",
        name: "1. Shape Side & Corner Counter",
        mechanic: "Visual Shape Lab",
        gen(rng, l) {
          const bank =
            l === 1
              ? [
                  { name: "Triangle", sides: 3, svg: `<svg viewBox="0 0 120 100" width="120"><polygon points="60,12 16,86 104,86" fill="#fde68a" stroke="#b45309" stroke-width="3"/></svg>` },
                  { name: "Square", sides: 4, svg: `<svg viewBox="0 0 120 100" width="120"><rect x="26" y="16" width="68" height="68" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3"/></svg>` },
                  { name: "Circle", sides: 0, svg: `<svg viewBox="0 0 120 100" width="120"><circle cx="60" cy="50" r="36" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/></svg>` },
                ]
              : [
                  { name: "Pentagon", sides: 5, svg: `<svg viewBox="0 0 120 100" width="120"><polygon points="60,10 102,42 86,88 34,88 18,42" fill="#e9d5ff" stroke="#7e22ce" stroke-width="3"/></svg>` },
                  { name: "Hexagon", sides: 6, svg: `<svg viewBox="0 0 120 100" width="120"><polygon points="36,14 84,14 104,50 84,86 36,86 16,50" fill="#fed7aa" stroke="#c2410c" stroke-width="3"/></svg>` },
                  { name: "Rectangle", sides: 4, svg: `<svg viewBox="0 0 120 100" width="120"><rect x="14" y="24" width="92" height="52" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/></svg>` },
                ];
          const item = pick(rng, bank);
          return {
            type: "n",
            p: `How many straight sides does this ${item.name} have?`,
            vis: item.svg,
            a: item.sides,
            h: "Count each straight outer edge carefully (curved shapes have 0 straight sides).",
            e: `A ${item.name} has ${item.sides} straight sides.`,
          };
        },
      },
      {
        id: "sh_3d",
        name: "2. 3D Faces & Edges Explorer",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const items = [
            { q: "How many flat faces does a dice (Cube) have?", a: 6, h: "Top, bottom, front, back, left, right.", e: "A cube has 6 flat square faces." },
            { q: "How many edges does a cuboid (matchbox) have?", a: 12, h: "4 on top + 4 on bottom + 4 standing edges.", e: "A cuboid has 12 edges." },
            { q: "How many flat circular faces does a closed cylinder have?", a: 2, h: "One flat circle at the top and one at the bottom.", e: "A cylinder has 2 flat circular faces." },
            { q: "How many corners (vertices) does a cube have?", a: 8, h: "4 corners at the top + 4 at the bottom.", e: "A cube has 8 corners." },
            { q: "How many flat circular faces does a cone (birthday cap) have?", a: 1, h: "Look at its flat base only.", e: "A cone has 1 flat circular face and 1 curved surface." },
            { q: "How many vertices (sharp tips) does a cone have?", a: 1, h: "Only the pointy tip at the top!", e: "A cone has 1 vertex." },
            { q: "How many flat faces does a sphere (football) have?", a: 0, h: "A ball is curved all around.", e: "A sphere has 0 flat faces." },
            { q: "How many edges does a triangular prism (tent) have?", a: 9, h: "3 on front triangle + 3 on back triangle + 3 connecting edges.", e: "A triangular prism has 9 edges." },
            { q: "How many faces does a square pyramid have (base + 4 sides)?", a: 5, h: "1 square base + 4 triangular side faces.", e: "A square pyramid has 5 faces." },
            { q: "How many vertices (corners) does a cuboid (brick) have?", a: 8, h: "4 top corners + 4 bottom corners.", e: "A cuboid has 8 vertices." },
            { q: "How many flat faces does a triangular pyramid (tetrahedron) have?", a: 4, h: "All faces are triangles: 1 base + 3 sides.", e: "A tetrahedron has 4 triangular faces." },
            { q: "How many straight edges does a closed cylinder have?", a: 0, h: "The rims of a cylinder are curved circles, not straight edges.", e: "A cylinder has 0 straight edges (2 curved edges)." },
          ];
          const it = items[(ri(rng, 0, items.length - 1) + l) % items.length];
          return { type: "n", p: it.q, vis: "", a: it.a, h: it.h, e: it.e };
        },
      },
      {
        id: "sh_shadow",
        name: "3. Togalu Shadow Match",
        mechanic: "Choice Matcher",
        gen(rng) {
          const bank = [
            { obj: "Cricket ball (Sphere)", sh: "Circle", dist: ["Triangle", "Square", "Hexagon"] },
            { obj: "Birthday cap (Cone) lit from the side", sh: "Triangle", dist: ["Square", "Pentagon", "Oval"] },
            { obj: "Book (Cuboid) flat on a table", sh: "Rectangle", dist: ["Circle", "Triangle", "Cone"] },
            { obj: "Dice (Cube) straight ahead", sh: "Square", dist: ["Circle", "Triangle", "Oval"] },
            { obj: "Steel glass (Cylinder) lit from straight above", sh: "Circle", dist: ["Rectangle", "Triangle", "Square"] },
            { obj: "Steel glass (Cylinder) lit from the side", sh: "Rectangle", dist: ["Circle", "Triangle", "Pentagon"] },
            { obj: "Coin lit straight from above", sh: "Circle", dist: ["Square", "Triangle", "Hexagon"] },
            { obj: "Birthday cap (Cone) lit straight from below its base", sh: "Circle", dist: ["Triangle", "Square", "Rectangle"] },
            { obj: "Brick (Cuboid) lit from its narrow end", sh: "Rectangle", dist: ["Circle", "Triangle", "Oval"] },
            { obj: "Carrom striker (flat disc) straight from above", sh: "Circle", dist: ["Square", "Triangle", "Diamond"] },
            { obj: "Set-square ruler (flat triangle) lit from above", sh: "Triangle", dist: ["Circle", "Square", "Rectangle"] },
            { obj: "Square tabletop lit straight from above", sh: "Square", dist: ["Circle", "Triangle", "Pentagon"] },
          ];
          const p = pick(rng, bank);
          return {
            type: "c",
            p: `Which 2D shadow shape does a ${p.obj} make?`,
            vis: "",
            o: buildStringOptions(rng, p.sh, p.dist),
            a: p.sh,
            h: "Imagine a torch shining straight onto the object's outline.",
            e: `A ${p.obj} casts a ${p.sh} shadow.`,
          };
        },
      },
      {
        id: "sh_roll",
        name: "4. Roll or Slide Detective",
        mechanic: "Classification",
        gen(rng) {
          const bank = [
            { obj: "Wooden duster (cuboid)", ans: "Slides only", dist: ["Rolls only", "Both rolls and slides", "Neither"] },
            { obj: "Football (sphere)", ans: "Rolls only", dist: ["Slides only", "Has flat edges", "Stays cubed"] },
            { obj: "Coin (flat cylinder)", ans: "Both rolls and slides", dist: ["Never rolls", "Has 8 corners", "Triangle only"] },
            { obj: "Marble (glass sphere)", ans: "Rolls only", dist: ["Slides only", "Both rolls and slides", "Neither"] },
            { obj: "Notebook (flat cuboid)", ans: "Slides only", dist: ["Rolls only", "Both rolls and slides", "Bounces flat"] },
            { obj: "Chalk stick (cylinder)", ans: "Both rolls and slides", dist: ["Slides only", "Never moves", "Square only"] },
            { obj: "Dice (cube)", ans: "Slides only", dist: ["Rolls only", "Both rolls and slides", "Floats"] },
            { obj: "Water bottle (cylinder)", ans: "Both rolls and slides", dist: ["Slides only", "Rolls only", "Neither"] },
            { obj: "Orange (nearly a sphere)", ans: "Rolls only", dist: ["Slides only", "Both rolls and slides", "Neither"] },
            { obj: "Matchbox (cuboid)", ans: "Slides only", dist: ["Rolls only", "Both rolls and slides", "Neither"] },
            { obj: "Rolling pin (belan)", ans: "Both rolls and slides", dist: ["Slides only", "Rolls only", "Has 6 faces"] },
          ];
          const p = pick(rng, bank);
          return {
            type: "c",
            p: `What happens when you push a ${p.obj} gently down a smooth ramp?`,
            vis: "",
            o: buildStringOptions(rng, p.ans, p.dist),
            a: p.ans,
            h: "Flat faces slide; curved surfaces roll!",
            e: `A ${p.obj}: ${p.ans}.`,
          };
        },
      },
      {
        id: "sh_story",
        name: "5. Tangram Tile Architect",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const tris = l === 1 ? ri(rng, 2, 4) : ri(rng, 3, 8);
          const sqs = ri(rng, 1, 4);
          const ans = tris * 3 + sqs * 4;
          return {
            type: "n",
            p: `Kiran crafts a rangoli border with ${tris} triangles (3 sticks each) and ${sqs} squares (4 sticks each). Total matchsticks used?`,
            vis: "",
            a: ans,
            h: `Multiply ${tris} × 3 for triangles and ${sqs} × 4 for squares, then add.`,
            e: `${tris * 3} + ${sqs * 4} = ${ans} sticks.`,
          };
        },
      },
    ],
  },

  // ================= 4. MEASUREMENT: LENGTH, MASS, CAPACITY (Gr 2-4) =================
  {
    id: "measurement",
    num: 4,
    title: "Measurement: Length, Mass & Capacity",
    ncertRef: "NCERT Joyful Mathematics & Maths Mela (Classes 2–4)",
    grades: [2, 3, 4],
    goal: "Convert and compare cm/m, g/kg, and ml/litre in daily situations.",
    outcome: "Applies 1 m = 100 cm, 1 kg = 1000 g, and 1 L = 1000 ml accurately.",
    pedagogy: "Experiential & real-object estimation",
    games: [
      {
        id: "me_convert",
        name: "1. Unit Scale Converter",
        mechanic: "Numeric Input",
        gen(rng, l) {
          if (l === 1) {
            const m = ri(rng, 1, 6);
            return { type: "n", p: `${m} metre${m > 1 ? "s" : ""} = ____ centimetres (cm)`, vis: "", a: m * 100, h: "1 metre = 100 centimetres.", e: `${m} × 100 = ${m * 100} cm.` };
          }
          const kg = ri(rng, 1, 4);
          const extra = l === 3 ? ri(rng, 1, 9) * 100 : 500;
          return {
            type: "n",
            p: `Convert ${kg} kg ${extra} g into grams (g):`,
            vis: svgScale(`${kg} kg + ${extra} g`, "? g"),
            a: kg * 1000 + extra,
            h: `1 kg = 1000 g. Multiply ${kg} by 1000 and add ${extra}.`,
            e: `${kg * 1000} + ${extra} = ${kg * 1000 + extra} g.`,
          };
        },
      },
      {
        id: "me_pour",
        name: "2. Jug & Bottle Pour Lab",
        mechanic: "Visual Capacity",
        gen(rng, l) {
          const cap = l === 1 ? 1000 : ri(rng, 1, 3) * 1000;
          const cup = pick(rng, [200, 250, 500]);
          const ans = cap / cup;
          return {
            type: "n",
            p: `How many ${cup} ml glasses fill a ${cap / 1000} litre jug?`,
            vis: "",
            a: ans,
            h: `1 litre = 1000 ml. So ${cap / 1000} L = ${cap} ml. Divide ${cap} by ${cup}.`,
            e: `${cap} ml ÷ ${cup} ml = ${ans} glasses.`,
          };
        },
      },
      {
        id: "me_unit_pick",
        name: "3. Sensible Unit Matcher",
        mechanic: "Choice Matcher",
        gen(rng) {
          const items = [
            { q: "The length of a classroom blackboard is best measured in:", a: "metres (m)", d: ["millilitres (ml)", "grams (g)", "kilometres (km)"] },
            { q: "Medicine in a small spoon is best measured in:", a: "millilitres (ml)", d: ["kilograms (kg)", "kilometres (km)", "metres (m)"] },
            { q: "Distance between Hyderabad and Warangal is measured in:", a: "kilometres (km)", d: ["centimetres (cm)", "grams (g)", "millilitres (ml)"] },
            { q: "Mass of a pencil is best measured in:", a: "grams (g)", d: ["kilolitres (kL)", "kilometres (km)", "hours (hr)"] },
            { q: "Water inside a school overhead tank is measured in:", a: "litres (L)", d: ["grams (g)", "centimetres (cm)", "minutes (min)"] },
            { q: "Mass of a sack of wheat is best measured in:", a: "kilograms (kg)", d: ["millilitres (ml)", "centimetres (cm)", "degrees (°)"] },
            { q: "Length of your thumb nail is best measured in:", a: "centimetres (cm) or mm", d: ["kilometres (km)", "litres (L)", "kilograms (kg)"] },
            { q: "Milk in a family daily packet is measured in:", a: "litres (L) or ml", d: ["metres (m)", "kilograms (kg)", "kilometres (km)"] },
            { q: "Height of a school building is best measured in:", a: "metres (m)", d: ["millilitres (ml)", "grams (g)", "kilometres (km)"] },
            { q: "Length of a highway between Delhi and Jaipur is measured in:", a: "kilometres (km)", d: ["centimetres (cm)", "millilitres (ml)", "grams (g)"] },
            { q: "Weight of a small gold ring is measured in:", a: "grams (g)", d: ["kilometres (km)", "litres (L)", "metres (m)"] },
            { q: "Juice in a small tetra-pack box is measured in:", a: "millilitres (ml)", d: ["metres (m)", "kilograms (kg)", "kilometres (km)"] },
          ];
          const p = pick(rng, items);
          return { type: "c", p: p.q, vis: "", o: buildStringOptions(rng, p.a, p.d), a: p.a, h: "Think about how big or heavy the real object is.", e: `Best unit: ${p.a}.` };
        },
      },
      {
        id: "me_detective",
        name: "4. Weighing Pan Balance",
        mechanic: "Error Detective",
        gen(rng, l) {
          const target = l === 1 ? pick(rng, [500, 600, 750]) : l === 2 ? 1000 : pick(rng, [1500, 2000, 2500]);
          const step = 50;
          const minUnits = 2;
          const maxUnits = Math.floor((target - 100) / step);
          const onPan = ri(rng, minUnits, Math.max(minUnits, maxUnits)) * step;
          const ans = target - onPan;
          const item = pick(rng, ["rice", "dal", "sugar", "flour", "peanuts", "oats"]);
          return {
            type: "n",
            p: `A shopkeeper wants ${target} g of ${item}. The pan shows ${onPan} g. How many more grams are needed?`,
            vis: svgScale(`${onPan} g + ?`, `${target} g`),
            a: ans,
            h: `Subtract ${onPan} from ${target}.`,
            e: `${target} − ${onPan} = ${ans} g.`,
          };
        },
      },
      {
        id: "me_ribbon",
        name: "5. Craft Ribbon & Bottle Story",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const len = l === 1 ? 200 : ri(rng, 3, 6) * 100;
          const cut = pick(rng, [45, 75, 120, 150]);
          const ans = len - cut;
          return {
            type: "n",
            p: `Rani has a ${len / 100} metre ribbon (${len} cm). She cuts ${cut} cm for her gift box. How many cm of ribbon are left?`,
            vis: "",
            a: ans,
            h: `Work in cm: ${len} cm − ${cut} cm.`,
            e: `${len} − ${cut} = ${ans} cm.`,
          };
        },
      },
    ],
  },

  // ================= 5. TIME, CALENDAR & MONEY (Gr 2-5) =================
  {
    id: "time_money",
    num: 5,
    title: "Time, Calendar & Indian Money",
    ncertRef: "NCERT Joyful Mathematics Ch. 9–10 & Maths Mela",
    grades: [2, 3, 4, 5],
    goal: "Read clocks, calculate elapsed time, and count Indian rupee coins/notes.",
    outcome: "Reads hours/minutes, calendar days, and makes ₹ change accurately.",
    pedagogy: "Real Indian currency & analog clock comprehension",
    games: [
      {
        id: "tm_clock",
        name: "1. Analog Clock Reader",
        mechanic: "Visual Clock",
        gen(rng, l) {
          const hr = ri(rng, 1, 11);
          const min = l === 1 ? 0 : l === 2 ? pick(rng, [0, 30]) : pick(rng, [15, 30, 45]);
          const ans = `${hr}:${String(min).padStart(2, "0")}`;
          return {
            type: "c",
            p: "What time does the clock show?",
            vis: svgClock(hr, min),
            o: buildStringOptions(rng, ans, [
              `${hr}:${String((min + 15) % 60).padStart(2, "0")}`,
              `${hr + 1}:${String(min).padStart(2, "0")}`,
              `${hr}:${String((min + 30) % 60).padStart(2, "0")}`,
            ]),
            a: ans,
            h: "Short hand points to the hour; long blue hand counts minutes (12→00, 3→15, 6→30, 9→45).",
            e: `The short hand is at ${hr} and minute hand shows ${min} minutes → ${ans}.`,
          };
        },
      },
      {
        id: "tm_money",
        name: "2. Fair Shop Rupee Counter",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const n50 = l === 1 ? 0 : ri(rng, 1, 3);
          const n10 = ri(rng, 1, 5);
          const c5 = ri(rng, 1, 4);
          const tot = n50 * 50 + n10 * 10 + c5 * 5;
          return {
            type: "n",
            p: `Count the money: ${n50 ? n50 + " notes of ₹50, " : ""}${n10} notes of ₹10, and ${c5} coins of ₹5. Total ₹?`,
            vis: "",
            a: tot,
            h: "Multiply each note/coin by its value, then add all rupees together.",
            e: `${n50 * 50} + ${n10 * 10} + ${c5 * 5} = ₹${tot}.`,
          };
        },
      },
      {
        id: "tm_cal",
        name: "3. Calendar & Week Jump",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const weeks = l === 1 ? 1 : ri(rng, 2, 4);
          const extra = l === 3 ? ri(rng, 1, 3) : 0;
          const ans = weeks * 7 + extra;
          return {
            type: "n",
            p: `How many days are there in ${weeks} week${weeks > 1 ? "s" : ""}${extra ? ` and ${extra} day${extra > 1 ? "s" : ""}` : ""}?`,
            vis: "",
            a: ans,
            h: "1 week = 7 days.",
            e: `${weeks} × 7 + ${extra} = ${ans} days.`,
          };
        },
      },
      {
        id: "tm_change",
        name: "4. Cash-Back Change Check",
        mechanic: "Estimation & Subtraction",
        gen(rng, l) {
          const paid = l === 1 ? 20 : l === 2 ? 50 : 100;
          const cost = ri(rng, 5, paid - 5);
          return {
            type: "n",
            p: `You buy storybooks for ₹${cost} and hand the shopkeeper a ₹${paid} note. How much change should you get back?`,
            vis: "",
            a: paid - cost,
            h: `Subtract ₹${cost} from ₹${paid}.`,
            e: `₹${paid} − ₹${cost} = ₹${paid - cost}.`,
          };
        },
      },
      {
        id: "tm_story",
        name: "5. Train Journey Schedule",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const hStart = ri(rng, 6, 10);
          const dur = l === 1 ? 2 : ri(rng, 2, 5);
          const ans = hStart + dur;
          return {
            type: "n",
            p: `A morning train leaves Hyderabad at ${hStart}:00 AM and takes ${dur} hours to reach Warangal. At what hour AM/PM does it arrive (12-hour value)?`,
            vis: "",
            a: ans > 12 ? ans - 12 : ans,
            h: `Count ${dur} hours forward from ${hStart}:00.`,
            e: `${hStart} + ${dur} = ${ans}:00 (${ans > 12 ? ans - 12 + ":00 PM" : ans + ":00"}).`,
          };
        },
      },
    ],
  },

  // ================= 6. MULTIPLICATION ARRAYS (Gr 3-5) =================
  {
    id: "multiplication_arrays",
    num: 6,
    title: "Multiplication Arrays & Tables",
    ncertRef: "NCERT Joyful Mathematics Ch. 8 & Maths Mela",
    grades: [3, 4, 5],
    goal: "Model multiplication using rows, columns, area arrays, and missing factors.",
    outcome: "Understands repeated addition, commutative property, and 2-digit products.",
    pedagogy: "Array CPA & Discovery learning",
    games: [
      {
        id: "mu_garden",
        name: "1. Multiplication Garden Array",
        mechanic: "Visual Array",
        gen(rng, l, t) {
          const max = l === 1 ? 5 : l === 2 ? 9 : 12;
          const r = ri(rng, 2, max);
          const c = ri(rng, 2, max);
          const arr = Array.from({ length: Math.min(r, 6) }, () => "🌱".repeat(Math.min(c, 10))).join("<br>");
          return {
            type: "n",
            p: t
              ? `A gardener plants ${r} neat rows with ${c} saplings in each row. How many saplings altogether?`
              : `${r} rows of ${c} saplings. How many in all?`,
            vis: l <= 2 && !t ? arr : "",
            a: r * c,
            h: `Add ${c} repeatedly ${r} times, or multiply ${r} × ${c}.`,
            e: `${r} × ${c} = ${r * c}.`,
          };
        },
      },
      {
        id: "mu_missing",
        name: "2. Missing Factor Lock",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const r = ri(rng, 2, l === 1 ? 6 : 11);
          const c = ri(rng, 2, l === 1 ? 6 : 12);
          return {
            type: "n",
            p: `${r} × ? = ${r * c}. Find the missing number:`,
            vis: svgScale(`${r} × ?`, r * c),
            a: c,
            h: `Ask: ${r} times what number equals ${r * c}?`,
            e: `${r} × ${c} = ${r * c}.`,
          };
        },
      },
      {
        id: "mu_pair",
        name: "3. Same Product Match",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const a = ri(rng, 2, l === 1 ? 6 : 9);
          const b = ri(rng, 3, l === 1 ? 7 : 10);
          const p = a * b;
          const ans = `${b} × ${a}`;
          return {
            type: "c",
            p: `Which expression always gives the exact same product as ${a} × ${b} (= ${p})?`,
            vis: "",
            o: buildStringOptions(rng, ans, [`${a} + ${b}`, `${a + 1} × ${b + 1}`, `${a * 2} × ${b * 2}`]),
            a: ans,
            h: "Swapping rows and columns keeps the product identical (Commutative Property).",
            e: `${a} × ${b} = ${b} × ${a} = ${p}.`,
          };
        },
      },
      {
        id: "mu_detective",
        name: "4. Spot the Zero-Product Rule",
        mechanic: "Error Detective",
        gen(rng) {
          const n = ri(rng, 12, 95);
          return {
            type: "c",
            p: `Kabir wrote: "${n} × 0 = ${n}." Is he right, or what should the true product be?`,
            vis: "",
            o: buildIntOptions(rng, 0, 5, 0),
            a: 0,
            h: "0 groups of any number means nothing is there!",
            e: `Any number multiplied by 0 is always 0.`,
          };
        },
      },
      {
        id: "mu_crates",
        name: "5. Mango Box Delivery",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const boxes = ri(rng, 3, l === 1 ? 5 : 12);
          const perBox = l === 3 ? ri(rng, 12, 24) : ri(rng, 4, 10);
          const extra = ri(rng, 1, 5);
          const ans = boxes * perBox + extra;
          return {
            type: "n",
            p: `A farmer packs ${boxes} boxes with ${perBox} mangoes each and keeps ${extra} loose mangoes in his basket. Total mangoes?`,
            vis: "",
            a: ans,
            h: `First multiply ${boxes} × ${perBox}, then add ${extra}.`,
            e: `${boxes} × ${perBox} + ${extra} = ${ans} mangoes.`,
          };
        },
      },
    ],
  },

  // ================= 7. DIVISION & EQUAL SHARING (Gr 3-5) =================
  {
    id: "division_sharing",
    num: 7,
    title: "Division & Equal Sharing",
    ncertRef: "NCERT Maths Mela (Classes 3–5)",
    grades: [3, 4, 5],
    goal: "Share fairly into equal groups and interpret quotients and remainders.",
    outcome: "Relates division to multiplication and solves fair-sharing problems.",
    pedagogy: "Equal-grouping visual inquiry",
    games: [
      {
        id: "dv_share",
        name: "1. Fair Sharing Picnic",
        mechanic: "Visual Grouping",
        gen(rng, l) {
          const groups = ri(rng, 2, l === 1 ? 4 : 8);
          const each = ri(rng, 2, l === 1 ? 5 : 10);
          const tot = groups * each;
          return {
            type: "n",
            p: `Share ${tot} laddoos equally among ${groups} plates. How many laddoos per plate?`,
            vis: l === 1 ? "🟡".repeat(Math.min(tot, 20)) : "",
            a: each,
            h: `Think: ${groups} × ? = ${tot}.`,
            e: `${tot} ÷ ${groups} = ${each} per plate.`,
          };
        },
      },
      {
        id: "dv_rem",
        name: "2. Remainder Explorer",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const d = ri(rng, 3, l === 1 ? 5 : 9);
          const q = ri(rng, 2, l === 1 ? 5 : 12);
          const r = ri(rng, 1, d - 1);
          const tot = d * q + r;
          return {
            type: "n",
            p: `Divide ${tot} marbles equally into ${d} bags. How many EXTRA marbles remain left over?`,
            vis: "",
            a: r,
            h: `Find the largest multiple of ${d} just below ${tot} (which is ${d * q}), then subtract.`,
            e: `${tot} = (${d} × ${q}) + ${r}. Remainder = ${r}.`,
          };
        },
      },
      {
        id: "dv_fact",
        name: "3. Fact Family Partner",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const a = ri(rng, 3, l === 1 ? 6 : 9);
          const b = ri(rng, 3, l === 1 ? 7 : 10);
          const prod = a * b;
          const ans = `${prod} ÷ ${a} = ${b}`;
          return {
            type: "c",
            p: `If ${a} × ${b} = ${prod}, which division fact MUST be true?`,
            vis: "",
            o: buildStringOptions(rng, ans, [`${a} ÷ ${b} = ${prod}`, `${prod} ÷ ${prod} = ${a}`, `${b} ÷ ${a} = ${prod}`]),
            a: ans,
            h: "Start with the big total and divide by one of the two factors.",
            e: `Since ${a} × ${b} = ${prod}, dividing ${prod} by ${a} gives ${b}.`,
          };
        },
      },
      {
        id: "dv_detective",
        name: "4. Spot the Packing Mistake",
        mechanic: "Error Detective",
        gen(rng) {
          const q = ri(rng, 4, 9);
          const d = 6;
          const rem = 2;
          const tot = d * q + rem;
          return {
            type: "c",
            p: `${tot} pencils are packed 6 per box. A student says they fill ${q} full boxes and 8 are left over. Wait — why can't 8 be the remainder?`,
            vis: "",
            o: buildStringOptions(rng, "Because 8 can make 1 more box of 6!", [
              "Because pencils are always even",
              "Because 6 is greater than 8",
              "Because remainders must be negative",
            ]),
            a: "Because 8 can make 1 more box of 6!",
            h: "The remainder must always be LESS than the divisor (6).",
            e: `You can put 6 more pencils into another box, leaving only ${rem} left over!`,
          };
        },
      },
      {
        id: "dv_bus",
        name: "5. School Picnic Cars",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const cars = ri(rng, 3, 7);
          const per = 4;
          const extra = ri(rng, 1, 3);
          const kids = cars * per + extra;
          return {
            type: "n",
            p: `${kids} students are going on a nature trip. Each car holds strictly 4 students. How many cars are needed so EVERY student gets a seat?`,
            vis: "",
            a: cars + 1,
            h: `${cars} full cars hold ${cars * 4} students, leaving ${extra} waiting. Need one more car!`,
            e: `${cars} + 1 = ${cars + 1} cars so nobody is left behind.`,
          };
        },
      },
    ],
  },

  // ================= 8. FRACTIONS & EQUAL PARTS (Gr 3-6) =================
  {
    id: "fractions",
    num: 8,
    title: "Fractions & Equal Parts",
    ncertRef: "NCERT Maths Mela & Ganita Prakash (Cl. 6 Ch. 7)",
    grades: [3, 4, 5, 6],
    goal: "Build shaded fractions, find equivalents, compare, and add like fractions.",
    outcome: "Represents a/b visually, recognizes equivalence (1/2 = 2/4), and compares parts.",
    pedagogy: "Concrete–Pictorial pizza manipulative",
    games: [
      {
        id: "fr_pizza",
        name: "1. Fraction Pizza Shop",
        mechanic: "Interactive Pizza Tap",
        gen(rng, l, t) {
          let n;
          let k;
          let s;
          if (l < 3) {
            n = pick(rng, l === 1 ? [2, 4] : [3, 6, 8]);
            k = ri(rng, 1, n - 1);
            s = `Order: ${k}/${n} of the pizza. Tap ${k} slice${k > 1 ? "s" : ""}.`;
          } else {
            const b = pick(rng, [2, 3, 4]);
            const a = ri(rng, 1, b - 1);
            n = b * 2;
            k = a * 2;
            s = `Make a fraction equal to ${a}/${b}. This pizza has ${n} slices.`;
          }
          return {
            type: "z",
            n,
            k,
            p: t ? `Transfer: ${s}` : s,
            h: `The whole pizza has ${n} equal slices. Each slice is 1/${n}.`,
            e: `${k} of ${n} slices = ${k}/${n}.`,
          };
        },
      },
      {
        id: "fr_of_set",
        name: "2. Fraction of a Collection",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const den = l === 1 ? 2 : pick(rng, [3, 4, 5]);
          const num = l === 3 ? ri(rng, 2, den - 1) : 1;
          const mult = ri(rng, 2, 6);
          const total = den * mult;
          const ans = num * mult;
          return {
            type: "n",
            p: `Find ${num}/${den} of ${total} flowers:`,
            vis: "",
            a: ans,
            h: `First divide ${total} into ${den} equal parts (${mult} each), then take ${num} part(s).`,
            e: `${num}/${den} of ${total} = ${ans}.`,
          };
        },
      },
      {
        id: "fr_compare",
        name: "3. Which Fraction is Larger?",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          if (l === 1) {
            const dBig = pick(rng, [2, 3, 4, 5]);
            const dSmall = pick(rng, [6, 8, 10, 12].filter((x) => x > dBig));
            const food = pick(rng, ["roti", "chapati", "paratha", "pizza", "cake", "chocolate bar", "dosa", "apple"]);
            return {
              type: "c",
              p: `Two identical ${food}s are shared equally. Which single piece is BIGGER: 1/${dBig} or 1/${dSmall}?`,
              vis: "",
              o: buildStringOptions(rng, `1/${dBig}`, [`1/${dSmall}`, `1/${dSmall + 2}`, `1/${dBig + dSmall}`]),
              a: `1/${dBig}`,
              h: `Sharing into ${dBig} pieces gives larger pieces than sharing into ${dSmall} pieces!`,
              e: `1/${dBig} > 1/${dSmall} because fewer equal cuts mean bigger slices.`,
            };
          }
          const d = pick(rng, [5, 6, 7, 8, 9, 10, 12]);
          const a = ri(rng, 1, d - 3);
          const b = a + ri(rng, 1, Math.min(3, d - 1 - a));
          return {
            type: "c",
            p: `Which fraction is GREATER: ${a}/${d} or ${b}/${d}?`,
            vis: "",
            o: buildStringOptions(rng, `${b}/${d}`, [`${a}/${d}`, "Both equal", `1/${d}`]),
            a: `${b}/${d}`,
            h: "When denominators are equal, compare the numerators (top numbers).",
            e: `${b} parts out of ${d} is more than ${a} parts out of ${d}.`,
          };
        },
      },
      {
        id: "fr_add",
        name: "4. Chocolate Bar Joiner",
        mechanic: "Fraction Addition",
        gen(rng, l) {
          const d = l === 1 ? 4 : pick(rng, [5, 6, 8]);
          const a = ri(rng, 1, Math.floor(d / 2));
          const b = ri(rng, 1, d - a);
          return {
            type: "c",
            p: `Riya ate ${a}/${d} of a bar and Aman ate ${b}/${d}. How much did they eat together?`,
            vis: "",
            o: buildStringOptions(rng, `${a + b}/${d}`, [`${a + b}/${d * 2}`, `${a}/${d}`, `1/${d}`]),
            a: `${a + b}/${d}`,
            h: "Keep the same denominator; only add the numerators.",
            e: `${a}/${d} + ${b}/${d} = ${a + b}/${d}.`,
          };
        },
      },
      {
        id: "fr_left",
        name: "5. Remainder Cake Story",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const d = l === 1 ? 4 : pick(rng, [6, 8, 10]);
          const ate = ri(rng, 1, d - 1);
          const left = d - ate;
          return {
            type: "c",
            p: `A cake had ${d} equal slices. Guests ate ${ate}/${d}. What fraction of the cake is LEFT?`,
            vis: "",
            o: buildStringOptions(rng, `${left}/${d}`, [`${ate}/${d}`, `${d}/${left}`, `1/${d}`]),
            a: `${left}/${d}`,
            h: `Whole cake = ${d}/${d}. Subtract ${ate} slices.`,
            e: `${d}/${d} − ${ate}/${d} = ${left}/${d}.`,
          };
        },
      },
    ],
  },

  // ================= 9. DECIMALS & PERCENTAGES (Gr 5-7) =================
  {
    id: "decimals_percentages",
    num: 9,
    title: "Decimals & Fractions in Disguise",
    ncertRef: "NCERT Maths Mela Cl. 5 & Ganita Prakash Cl. 7–8",
    grades: [5, 6, 7],
    goal: "Connect tenths, hundredths, decimals, and everyday percentages.",
    outcome: "Converts between fractions, decimals, and % (e.g. 1/2 = 0.5 = 50%).",
    pedagogy: "Place-value chart & real percentage benchmarks",
    games: [
      {
        id: "dp_tenths",
        name: "1. Decimal Number Line Zoom",
        mechanic: "Visual Decimal Match",
        gen(rng, l) {
          const t = l === 1 ? ri(rng, 1, 9) : ri(rng, 11, 29);
          const val = (t / 10).toFixed(1);
          return {
            type: "c",
            p: `Write ${t}/10 as a decimal:`,
            vis: "",
            o: buildStringOptions(rng, val, [`0.0${t}`, `${t}.0`, `${(t / 100).toFixed(2)}`]),
            a: val,
            h: "Dividing by 10 shifts the decimal point 1 place left.",
            e: `${t}/10 = ${val}.`,
          };
        },
      },
      {
        id: "dp_paise",
        name: "2. Rupee & Paise Converter",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const p = l === 1 ? ri(rng, 1, 9) * 5 : ri(rng, 1, 19) * 5;
          const r = l === 3 ? ri(rng, 1, 9) : 0;
          const ans = `₹${(r + p / 100).toFixed(2)}`;
          const prompt = r
            ? `Express ${r} rupees and ${p} paise in decimal rupees:`
            : `Express ${p} paise in decimal rupees (100 paise = ₹1):`;
          return {
            type: "c",
            p: prompt,
            vis: "",
            o: buildStringOptions(rng, ans, [
              `₹${r + p}.00`,
              `₹${(r + p / 10).toFixed(1)}`,
              `₹${r}.00${p}`,
            ]),
            a: ans,
            h: "Since 1 rupee = 100 paise, divide paise by 100 (2 decimal places).",
            e: `${r ? `${r} + ` : ""}${p}/100 rupee = ${ans}.`,
          };
        },
      },
      {
        id: "dp_pct",
        name: "3. Percent to Whole Number",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const pct = l === 1 ? 50 : l === 2 ? pick(rng, [25, 50, 10]) : pick(rng, [20, 75, 40]);
          const base = pct === 25 || pct === 75 ? ri(rng, 2, 5) * 40 : ri(rng, 2, 9) * 10;
          const ans = Math.round((pct / 100) * base);
          return {
            type: "n",
            p: `Find ${pct}% of ${base}:`,
            vis: "",
            a: ans,
            h: `50% = half, 25% = quarter, 10% = divide by 10.`,
            e: `${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}.`,
          };
        },
      },
      {
        id: "dp_detective",
        name: "4. Decimal Comparison Detective",
        mechanic: "Error Detective",
        gen(rng) {
          const d1 = ri(rng, 2, 9);
          const d2 = ri(rng, 1, d1 - 1);
          const extra = ri(rng, 1, 9);
          const name = pick(rng, ["Neha", "Aarav", "Riya", "Kabir", "Sana", "Vihaan", "Meera", "Arjun"]);
          const big = `0.${d1}`;
          const small = `0.${d2}${extra}`;
          return {
            type: "c",
            p: `${name} compares ${big} and ${small} and says "${small} is bigger because ${d2}${extra} > ${d1}!" Which is actually larger?`,
            vis: "",
            o: buildStringOptions(rng, `${big} (equals ${big}0)`, [small, "Both equal", "Cannot compare"]),
            a: `${big} (equals ${big}0)`,
            h: `Compare tenths first: ${big}0 has ${d1} tenths while ${small} has only ${d2} tenths.`,
            e: `${big} = ${big}0 (${d1}0 hundredths), which is greater than ${small} (${d2}${extra} hundredths)!`,
          };
        },
      },
      {
        id: "dp_discount",
        name: "5. Bookshop Discount Story",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const price = l === 1 ? 100 : pick(rng, [200, 400, 500]);
          const discPct = pick(rng, [10, 20, 25]);
          const finalPrice = price - (price * discPct) / 100;
          return {
            type: "n",
            p: `A storybook costs ₹${price}. During Reading Week, it has a ${discPct}% discount. How many rupees do you pay?`,
            vis: "",
            a: finalPrice,
            h: `First find ${discPct}% of ₹${price}, then subtract from ₹${price}.`,
            e: `Discount = ₹${(price * discPct) / 100}, so price = ₹${finalPrice}.`,
          };
        },
      },
    ],
  },

  // ================= 10. PRIME TIME: FACTORS, MULTIPLES, HCF & LCM (Gr 5-7) =================
  {
    id: "prime_factors_lcm",
    num: 10,
    title: "Prime Time: Factors, Multiples, HCF & LCM",
    ncertRef: "NCERT Ganita Prakash (Class 6 Ch. 5)",
    grades: [5, 6, 7],
    goal: "Master primes, factors, divisibility clues, HCF, and LCM.",
    outcome: "Finds prime factors, computes HCF & LCM, and solves bell/grouping puzzles.",
    pedagogy: "Number play & Idli-Vada Game inquiry",
    games: [
      {
        id: "pf_prime",
        name: "1. Prime Spotlight",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const primes = l === 1 ? [2, 3, 5, 7, 11] : [13, 17, 19, 23, 29, 31];
          const comps = l === 1 ? [4, 6, 8, 9, 10, 12] : [15, 21, 25, 27, 33, 35];
          const p = pick(rng, primes);
          const d = shuf(rng, comps).slice(0, 3);
          return {
            type: "c",
            p: "Which of these numbers is a PRIME number (has exactly 2 factors: 1 and itself)?",
            vis: "",
            o: shuf(rng, [p, ...d]),
            a: p,
            h: "Test whether the number divides evenly by 2, 3, or 5.",
            e: `${p} can only be divided evenly by 1 and ${p}.`,
          };
        },
      },
      {
        id: "pf_hcf",
        name: "2. HCF Ribbon Cutter",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const pairs =
            l === 1
              ? [[6, 9], [8, 12], [10, 15], [4, 10], [6, 10], [9, 12], [12, 16], [8, 14], [10, 20], [6, 15]]
              : [[12, 18], [16, 24], [18, 24], [20, 30], [28, 35], [14, 21], [24, 36], [15, 25], [21, 28], [18, 27], [30, 45], [32, 48]];
          const [a, b] = pick(rng, pairs);
          const ans = gcd(a, b);
          return {
            type: "n",
            p: `Find the Highest Common Factor (HCF / GCD) of ${a} and ${b}:`,
            vis: "",
            a: ans,
            h: `List the factors of ${a} and ${b} and pick the biggest factor in both lists.`,
            e: `HCF(${a}, ${b}) = ${ans}.`,
          };
        },
      },
      {
        id: "pf_lcm",
        name: "3. Traffic Lights Sync (LCM)",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const pairs =
            l === 1
              ? [[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [4, 5], [2, 7], [5, 6], [3, 6], [4, 8]]
              : [[6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [4, 10], [6, 10], [8, 10], [12, 15], [12, 18], [5, 8], [7, 10]];
          const [a, b] = pick(rng, pairs);
          const ans = lcm(a, b);
          return {
            type: "n",
            p: `Two bells ring every ${a} minutes and ${b} minutes. After starting together, after how many minutes will they ring together again (LCM)?`,
            vis: "",
            a: ans,
            h: `Check multiples of ${Math.max(a, b)} until one also divides by ${Math.min(a, b)}.`,
            e: `LCM(${a}, ${b}) = ${ans} minutes.`,
          };
        },
      },
      {
        id: "pf_div",
        name: "4. Divisibility Rule Detective",
        mechanic: "Classification",
        gen(rng, l) {
          const m = pick(rng, l === 1 ? [2, 5] : [3, 9, 10]);
          const ans = m * ri(rng, 11, 24);
          const dist = [];
          let step = 1;
          while (dist.length < 3) {
            const cand = ans + step;
            if (cand % m !== 0) dist.push(cand);
            step += 1;
          }
          return {
            type: "c",
            p: `Which number is completely divisible by ${m}?`,
            vis: "",
            o: shuf(rng, [ans, ...dist]),
            a: ans,
            h: m === 3 || m === 9 ? `Add all digits of the number — the digit sum must divide by ${m}.` : `Look closely at the last (ones) digit.`,
            e: `${ans} ÷ ${m} = ${ans / m} with 0 remainder.`,
          };
        },
      },
      {
        id: "pf_idli",
        name: "5. Ganita Prakash Idli-Vada Game",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const pairs = [[2, 5], [2, 7], [3, 4], [3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [4, 9], [5, 6], [5, 7], [6, 7]];
          const [a, b] = pick(rng, pairs);
          const ans = lcm(a, b);
          return {
            type: "n",
            p: `In the NCERT "Idli-Vada" counting game, say "Idli" on multiples of ${a}, "Vada" on multiples of ${b}, and "Idli-Vada" on multiples of BOTH. What is the FIRST number where you say "Idli-Vada"?`,
            vis: "",
            a: ans,
            h: `Find the LCM of ${a} and ${b}.`,
            e: `Both ${a} and ${b} meet first at ${ans}!`,
          };
        },
      },
    ],
  },

  // ================= 11. PATTERNS, SYMMETRY & TRANSFORMATIONS (Gr 4-7) =================
  {
    id: "patterns_symmetry",
    num: 11,
    title: "Patterns, Symmetry & Transformations",
    ncertRef: "NCERT Ganita Prakash (Class 6 Ch. 1 & Ch. 9)",
    grades: [4, 5, 6, 7],
    goal: "Decode square/triangular number sequences and lines of symmetry.",
    outcome: "Identifies square numbers, Fibonacci sums, reflection symmetry, and rotations.",
    pedagogy: "Visual pattern recognition (Virahanka / Triangular numbers)",
    games: [
      {
        id: "ps_sym",
        name: "1. Mirror Symmetry Lines",
        mechanic: "Visual Symmetry",
        gen(rng) {
          const bank = [
            { name: "Equilateral Triangle (all 3 sides equal)", ans: 3, d: [1, 2, 6] },
            { name: "Rectangle (not a square)", ans: 2, d: [1, 4, 8] },
            { name: "Square", ans: 4, d: [1, 2, 8] },
            { name: "Isosceles Triangle (2 equal sides)", ans: 1, d: [2, 3, 4] },
            { name: "Regular Pentagon (5 equal sides)", ans: 5, d: [2, 3, 4] },
            { name: "Regular Hexagon (6 equal sides)", ans: 6, d: [2, 3, 4] },
            { name: "Scalene Triangle (all sides different)", ans: 0, d: [1, 2, 3] },
            { name: "Rhombus (not a square)", ans: 2, d: [1, 4, 3] },
            { name: "Capital letter A", ans: 1, d: [0, 2, 4] },
            { name: "Capital letter H", ans: 2, d: [1, 3, 4] },
            { name: "Capital letter F", ans: 0, d: [1, 2, 4] },
          ];
          const it = pick(rng, bank);
          return {
            type: "c",
            p: `How many lines of mirror symmetry does a ${it.name} have?`,
            vis: "",
            o: shuf(rng, [it.ans, ...it.d]),
            a: it.ans,
            h: "Imagine folding the cutout shape in half so both sides overlap identically.",
            e: `A ${it.name} has ${it.ans} line(s) of symmetry.`,
          };
        },
      },
      {
        id: "ps_seq",
        name: "2. Square & Triangular Number Lab",
        mechanic: "Numeric Sequence",
        gen(rng, l) {
          if (l === 1) {
            const sqs = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
            const idx = ri(rng, 3, sqs.length - 1);
            return {
              type: "n",
              p: `Continue the Square Numbers pattern: ${sqs.slice(idx - 3, idx).join(", ")}, ?`,
              vis: "",
              a: sqs[idx],
              h: `Check the square roots: ${idx - 2}², ${idx - 1}², ${idx}²...`,
              e: `The next square number is ${idx + 1}² = ${sqs[idx]}.`,
            };
          }
          if (l === 2) {
            const tri = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78];
            const idx = ri(rng, 3, tri.length - 1);
            return {
              type: "n",
              p: `Find the next Triangular Number: ${tri.slice(idx - 3, idx).join(", ")}, ?`,
              vis: "",
              a: tri[idx],
              h: `Differences increase by 1 each step (+2, +3, +4, +5...).`,
              e: `Adding ${idx + 1} to ${tri[idx - 1]} gives ${tri[idx]}.`,
            };
          }
          const cubes = [1, 8, 27, 64, 125, 216, 343, 512, 729];
          const idx = ri(rng, 3, cubes.length - 1);
          return {
            type: "n",
            p: `Continue the Cube Numbers pattern: ${cubes.slice(idx - 3, idx).join(", ")}, ?`,
            vis: "",
            a: cubes[idx],
            h: `Look at n × n × n: ${idx - 2}³, ${idx - 1}³, ${idx}³...`,
            e: `The next cube number is ${idx + 1}³ = ${cubes[idx]}.`,
          };
        },
      },
      {
        id: "ps_virahanka",
        name: "3. Virahanka (Fibonacci) Rhythm",
        mechanic: "Choice Matcher",
        gen(rng) {
          const seq = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
          const i = ri(rng, 2, seq.length - 2);
          return {
            type: "c",
            p: `In India's classic Virahanka rhythm sequence (${seq.slice(i - 2, i + 1).join(", ")}, ?), each term is the sum of the previous two. What comes next?`,
            vis: "",
            o: buildIntOptions(rng, seq[i + 1], Math.max(4, Math.floor(seq[i + 1] * 0.15)), 1),
            a: seq[i + 1],
            h: `Add ${seq[i - 1]} + ${seq[i]}.`,
            e: `${seq[i - 1]} + ${seq[i]} = ${seq[i + 1]}.`,
          };
        },
      },
      {
        id: "ps_rot",
        name: "4. Quarter-Turn Rotation Check",
        mechanic: "Spatial Reasoning",
        gen(rng) {
          const bank = [
            { q: "The letter H turned upside down by 180° looks like:", a: "H (identical!)", d: ["M", "W", "Sideways E"] },
            { q: "A clock hand turns from 12 to 3. What fraction of a full turn is that?", a: "1/4 turn (90°)", d: ["1/2 turn", "3/4 turn", "Full turn"] },
            { q: "How many 90° quarter-turns bring a wheel back to its starting mark?", a: "4 turns", d: ["2 turns", "3 turns", "6 turns"] },
            { q: "A clock hand turns from 12 to 6. What fraction of a full turn is that?", a: "1/2 turn (180°)", d: ["1/4 turn", "3/4 turn", "Full turn"] },
            { q: "A clock hand turns clockwise from 12 to 9. What fraction of a full turn is that?", a: "3/4 turn (270°)", d: ["1/4 turn", "1/2 turn", "Full turn"] },
            { q: "The capital letter M rotated by 180° upside down looks like:", a: "W", d: ["N", "E", "H"] },
            { q: "The capital letter N rotated by 180° looks like:", a: "N (identical!)", d: ["Z", "W", "M"] },
            { q: "How many 60° turns complete one full 360° circle?", a: "6 turns", d: ["3 turns", "4 turns", "8 turns"] },
            { q: "A fan blade turning 180° makes what fraction of a full circle?", a: "Half turn (1/2)", d: ["Quarter turn (1/4)", "Full turn (1)", "Third turn (1/3)"] },
            { q: "The letter S turned upside down by 180° looks like:", a: "S (identical!)", d: ["2", "Z", "C"] },
          ];
          const p = pick(rng, bank);
          return { type: "c", p: p.q, vis: "", o: buildStringOptions(rng, p.a, p.d), a: p.a, h: "A full circle is 360°, which is four 90° quarters.", e: p.a };
        },
      },
      {
        id: "ps_tiles",
        name: "5. Rangoli Mirror Completion",
        mechanic: "NCERT Story Transfer",
        gen(rng, l) {
          const halfDots = ri(rng, 4, l === 1 ? 8 : 16);
          const centerLineDots = ri(rng, 2, 5);
          const tot = halfDots * 2 + centerLineDots;
          return {
            type: "n",
            p: `On one side of a mirror line, Priya places ${halfDots} rangoli dots, plus ${centerLineDots} dots sitting ON the mirror line itself. After reflecting symmetrically, how many dots are in the complete rangoli?`,
            vis: "",
            a: tot,
            h: `Dots on the mirror line stay single; dots on the left mirror onto the right!`,
            e: `${halfDots} (left) + ${halfDots} (right) + ${centerLineDots} (mirror line) = ${tot} dots.`,
          };
        },
      },
    ],
  },

  // ================= 12. PERIMETER, AREA & CONSTRUCTIONS (Gr 4-7) =================
  {
    id: "perimeter_area",
    num: 12,
    title: "Perimeter, Area & Constructions",
    ncertRef: "NCERT Ganita Prakash (Class 6 Ch. 6 & Ch. 8)",
    grades: [4, 5, 6, 7],
    goal: "Calculate boundary perimeters, interior areas, and circle compass radii.",
    outcome: "Distinguishes perimeter (cm) from area (sq cm) and solves rectangle problems.",
    pedagogy: "Visual rectangle diagrams & boundary vs interior contrast",
    games: [
      {
        id: "pa_perim",
        name: "1. Fence Builder (Perimeter)",
        mechanic: "Visual Mensuration",
        gen(rng, l) {
          const w = ri(rng, 3, l === 1 ? 8 : 18);
          const h = ri(rng, 2, l === 1 ? 6 : 14);
          return {
            type: "n",
            p: `Find the total boundary PERIMETER of this ${w} cm × ${h} cm rectangle:`,
            vis: svgRectBox(w, h, "cm"),
            a: 2 * (w + h),
            h: `Walk around all 4 sides: ${w} + ${h} + ${w} + ${h}.`,
            e: `Perimeter = 2 × (${w} + ${h}) = ${2 * (w + h)} cm.`,
          };
        },
      },
      {
        id: "pa_area",
        name: "2. Floor Tile Planner (Area)",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const w = ri(rng, 3, l === 1 ? 7 : 15);
          const h = ri(rng, 2, l === 1 ? 6 : 12);
          return {
            type: "n",
            p: `Find the interior AREA (in sq cm) of a ${w} cm × ${h} cm card:`,
            vis: svgRectBox(w, h, "cm"),
            a: w * h,
            h: "Area of a rectangle = length × breadth.",
            e: `${w} × ${h} = ${w * h} sq cm.`,
          };
        },
      },
      {
        id: "pa_circle",
        name: "3. Compass Radius & Diameter",
        mechanic: "Choice Matcher",
        gen(rng, l) {
          const r = ri(rng, 3, l === 1 ? 8 : 18);
          const askDia = l >= 2;
          return {
            type: "n",
            p: askDia
              ? `If a compass opens to a radius of ${r} cm to draw a circle, what is the circle's DIAMETER (cm)?`
              : `A circle has a diameter of ${r * 2} cm. What is its RADIUS (cm)?`,
            vis: "",
            a: askDia ? r * 2 : r,
            h: "Diameter = 2 × Radius.",
            e: askDia ? `2 × ${r} = ${r * 2} cm.` : `${r * 2} ÷ 2 = ${r} cm.`,
          };
        },
      },
      {
        id: "pa_detective",
        name: "4. Spot the Perimeter vs Area Trap",
        mechanic: "Error Detective",
        gen(rng) {
          const s = ri(rng, 5, 9);
          return {
            type: "c",
            p: `A square garden has side ${s} m. Two shapes share the same perimeter of ${4 * s} m, yet a 1×${2 * s - 1} rectangle has smaller area than a ${s}×${s} square. Does same perimeter ALWAYS mean same area?`,
            vis: "",
            o: buildStringOptions(rng, "No — same perimeter can give different areas!", [
              "Yes — always identical area",
              "Perimeter is measured in sq cm",
              "Squares always have 0 perimeter",
            ]),
            a: "No — same perimeter can give different areas!",
            h: `Try comparing ${s}×${s}=${s * s} vs a thin 1×${2 * s - 1}=${2 * s - 1} strip!`,
            e: `Same boundary length can enclose very different areas!`,
          };
        },
      },
      {
        id: "pa_missing",
        name: "5. Missing Side of a Garden Bed",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const w = ri(rng, 5, 12);
          const h = ri(rng, 3, 9);
          const area = w * h;
          return {
            type: "n",
            p: `A school flower bed has area ${area} sq m and length ${w} m. What is its breadth (width) in metres?`,
            vis: svgRectBox(w, "?", "m"),
            a: h,
            h: `Area = length × breadth, so divide ${area} by ${w}.`,
            e: `${area} ÷ ${w} = ${h} m.`,
          };
        },
      },
    ],
  },

  // ================= 13. INTEGERS: THE OTHER SIDE OF ZERO (Gr 6-8) =================
  {
    id: "integers_zero",
    num: 13,
    title: "Integers: The Other Side of Zero",
    ncertRef: "NCERT Ganita Prakash (Class 6 Ch. 10 & Class 7)",
    grades: [6, 7, 8],
    goal: "Navigate positive and negative temperatures, elevations, and integer operations.",
    outcome: "Compares negative integers and performs +/− lifts across zero.",
    pedagogy: "Building-lift & mountain/sea-level visual number line",
    games: [
      {
        id: "in_lift",
        name: "1. Bela's Building Lift (Cross Zero)",
        mechanic: "Visual Number Line",
        gen(rng, l) {
          const start = ri(rng, 1, 4);
          const down = start + ri(rng, 1, l === 1 ? 3 : 5);
          const ans = start - down;
          return {
            type: "n",
            p: `A mall lift starts on Floor +${start} and goes DOWN ${down} floors (passing Ground Floor 0 into basement floors −1, −2...). Which floor is it on?`,
            vis: svgNumberLine(-6, 6, start, ans),
            a: ans,
            h: `Go ${start} floors down to reach 0, then ${Math.abs(ans)} more below 0.`,
            e: `${start} − ${down} = ${ans}.`,
          };
        },
      },
      {
        id: "in_compare",
        name: "2. Which Winter Temperature is Warmer?",
        mechanic: "Choice Matcher",
        gen(rng) {
          const a = -ri(rng, 2, 5);
          const b = -ri(rng, 8, 15);
          return {
            type: "c",
            p: `Leh is at ${b}°C and Manali is at ${a}°C. Which temperature is WARMER (higher)?`,
            vis: svgNumberLine(b - 1, 2, b, a),
            o: buildStringOptions(rng, `${a}°C`, [`${b}°C`, "Both equal", "−100°C"]),
            a: `${a}°C`,
            h: "On a thermometer or number line, further RIGHT (closer to 0) is warmer!",
            e: `${a}°C is warmer than ${b}°C because ${a} > ${b}.`,
          };
        },
      },
      {
        id: "in_calc",
        name: "3. Integer Token Balance",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const a = -ri(rng, 2, l === 1 ? 6 : 14);
          const b = ri(rng, 4, l === 1 ? 10 : 18);
          return {
            type: "n",
            p: `Compute (${a}) + (+${b}) = ?`,
            vis: "",
            a: a + b,
            h: `Each +1 cancels one −1 (zero pair). Find how many remain!`,
            e: `${a} + ${b} = ${a + b}.`,
          };
        },
      },
      {
        id: "in_detective",
        name: "4. Spot the Minus Sign Trap",
        mechanic: "Error Detective",
        gen(rng) {
          const x = ri(rng, 4, 9);
          return {
            type: "n",
            p: `What is 5 − (−${x})? Remember: taking away a debt makes you richer!`,
            vis: "",
            a: 5 + x,
            h: "Subtracting a negative is the same as adding a positive: 5 + " + x + ".",
            e: `5 − (−${x}) = 5 + ${x} = ${5 + x}.`,
          };
        },
      },
      {
        id: "in_sea",
        name: "5. Sea Level to Mountain Summit",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const depth = -ri(rng, 40, 120);
          const height = ri(rng, 150, 400);
          const diff = height - depth;
          return {
            type: "n",
            p: `A submarine floats at ${depth} m below sea level, while a lighthouse stands +${height} m above sea level. What is the vertical distance between them?`,
            vis: "",
            a: diff,
            h: `Add distance below 0 (${Math.abs(depth)} m) and height above 0 (${height} m).`,
            e: `${height} − (${depth}) = ${diff} m.`,
          };
        },
      },
    ],
  },

  // ================= 14. LINES, ANGLES & TRIANGLES (Gr 6-8) =================
  {
    id: "lines_angles_triangles",
    num: 14,
    title: "Lines, Angles & Triangles",
    ncertRef: "NCERT Ganita Prakash (Cl. 6 Ch. 2 & Cl. 7 Intersecting Lines)",
    grades: [6, 7, 8],
    goal: "Classify acute/obtuse angles, solve straight-line angles, and apply triangle angle sum.",
    outcome: "Uses 90°/180° angle properties and triangle interior angle sum (180°).",
    pedagogy: "Protractor visuals & geometric reasoning",
    games: [
      {
        id: "la_classify",
        name: "1. Angle Type Classifier",
        mechanic: "Visual Angle Diagram",
        gen(rng) {
          const bank = [
            { deg: pick(rng, [15, 25, 30, 35, 45, 55, 60, 72, 80, 85]), type: "Acute Angle (< 90°)" },
            { deg: 90, type: "Right Angle (= 90°)" },
            { deg: pick(rng, [95, 105, 110, 120, 135, 145, 150, 165, 170]), type: "Obtuse Angle (between 90° and 180°)" },
            { deg: 180, type: "Straight Angle (= 180°)" },
            { deg: pick(rng, [210, 225, 240, 270, 300, 315]), type: "Reflex Angle (between 180° and 360°)" },
          ];
          const p = pick(rng, bank);
          return {
            type: "c",
            p: `Classify this ${p.deg}° angle:`,
            vis: svgAngle(p.deg),
            o: buildStringOptions(rng, p.type, ["Acute Angle (< 90°)", "Right Angle (= 90°)", "Obtuse Angle (between 90° and 180°)", "Straight Angle (= 180°)", "Reflex Angle (between 180° and 360°)"]),
            a: p.type,
            h: "Compare with the 90° L-corner of a book and a 180° straight line.",
            e: `${p.deg}° is a ${p.type}.`,
          };
        },
      },
      {
        id: "la_straight",
        name: "2. Linear Pair & Right-Angle Complement",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const base = l === 1 ? 90 : 180;
          const given = ri(rng, 25, base - 20);
          return {
            type: "n",
            p: l === 1
              ? `Two angles form a 90° corner. One is ${given}°. Find the missing angle (degrees):`
              : `Two angles sit on a straight line (total 180°). One measures ${given}°. Find the other angle:`,
            vis: svgAngle(given),
            a: base - given,
            h: `Subtract ${given}° from ${base}°.`,
            e: `${base}° − ${given}° = ${base - given}°.`,
          };
        },
      },
      {
        id: "la_trisum",
        name: "3. Third Angle of a Triangle",
        mechanic: "Numeric Input",
        gen(rng) {
          const a = ri(rng, 30, 80);
          const b = ri(rng, 35, 145 - a);
          const c = 180 - a - b;
          return {
            type: "n",
            p: `A triangle has two angles measuring ${a}° and ${b}°. What is the third angle (degrees)?`,
            vis: "",
            a: c,
            h: "The three angles inside any triangle always sum to 180°.",
            e: `180° − (${a}° + ${b}°) = ${c}°.`,
          };
        },
      },
      {
        id: "la_detective",
        name: "4. Can This Triangle Exist? (Triangle Inequality)",
        mechanic: "Error Detective",
        gen(rng) {
          const triples = [
            { s: [2, 3, 10], ok: false },
            { s: [3, 4, 8], ok: false },
            { s: [1, 4, 6], ok: false },
            { s: [2, 5, 7], ok: false },
            { s: [3, 4, 5], ok: true },
            { s: [4, 5, 6], ok: true },
            { s: [5, 6, 8], ok: true },
            { s: [2, 6, 11], ok: false },
            { s: [6, 7, 10], ok: true },
            { s: [4, 4, 9], ok: false },
          ];
          const name = pick(rng, ["Sana", "Rohan", "Anaya", "Kabir", "Priya", "Dev"]);
          const t = pick(rng, triples);
          const [a, b, c] = t.s;
          const ans = t.ok
            ? `Yes — ${a} + ${b} = ${a + b} > ${c}!`
            : `No — ${a} + ${b} = ${a + b} is not greater than ${c}!`;
          return {
            type: "c",
            p: `${name} tries building a triangle from sticks of length ${a} cm, ${b} cm, and ${c} cm. Can these 3 sticks form a closed triangle?`,
            vis: "",
            o: buildStringOptions(rng, ans, t.ok
              ? [`No — ${a} + ${b} is less than ${c}`, "Only if sticks are curved", "Triangles need 4 sticks"]
              : ["Yes — any 3 lengths work", "Yes — it makes an equilateral triangle", "Only if turned upside down"]
            ),
            a: ans,
            h: "The sum of the two shorter sticks must be strictly GREATER than the longest stick.",
            e: t.ok ? `Since ${a} + ${b} = ${a + b} > ${c}, the sticks close neatly into a triangle!` : `Since ${a} + ${b} = ${a + b} ≤ ${c}, the short sticks cannot span across ${c} cm!`,
          };
        },
      },
      {
        id: "la_clock",
        name: "5. Clock-Hand Angle Challenge",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const hr = ri(rng, 1, 11);
          const smallSteps = Math.min(hr, 12 - hr);
          const ans = smallSteps * 30;
          return {
            type: "n",
            p: `At ${hr}:00, the hour hand is at ${hr} and the minute hand is at 12. Since each hour mark is 30° apart (360° ÷ 12), what is the SMALLER angle (degrees) between the hands?`,
            vis: svgClock(hr, 0),
            a: ans,
            h: `Count the shorter gap of ${smallSteps} hour step(s) × 30°.`,
            e: `${smallSteps} × 30° = ${ans}°.`,
          };
        },
      },
    ],
  },

  // ================= 15. SIMPLE EQUATIONS & ALGEBRA (Gr 6-8) =================
  {
    id: "algebra_equations",
    num: 15,
    title: "Algebra & Simple Equations",
    ncertRef: "NCERT Ganita Prakash (Classes 7–8 · Linear Equations & Distribute)",
    grades: [6, 7, 8],
    goal: "Balance algebraic scales and evaluate expressions using inverse operations.",
    outcome: "Solves ax + b = c equations and simplifies brackets a(x + b).",
    pedagogy: "Balance-scale inquiry + algebraic error diagnosis",
    games: [
      {
        id: "al_balance",
        name: "1. Equation Balance Scale",
        mechanic: "Visual Scale",
        gen(rng, l, t) {
          const x = ri(rng, 2, 9);
          const m = l === 1 ? 1 : ri(rng, 2, 7);
          const a = l === 2 ? 0 : ri(rng, 1, 9);
          const c = m * x + a;
          const L = `${m > 1 ? m : ""}x${a ? ` + ${a}` : ""}`;
          return {
            type: "n",
            p: t
              ? `Ravi buys ${m} identical pens and a ₹${a} notebook for ₹${c}. Find the price of 1 pen:`
              : `${L} = ${c}. Find x:`,
            vis: t ? "" : svgScale(L, c),
            a: x,
            h: a ? `First take ${a} from both sides, then divide by ${m}.` : `Divide both sides by ${m}.`,
            e: `x = ${x}.`,
          };
        },
      },
      {
        id: "al_eval",
        name: "2. Expression Substitution Lab",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const x = ri(rng, 2, 6);
          const a = ri(rng, 2, l === 1 ? 4 : 7);
          const b = ri(rng, 1, 8);
          return {
            type: "n",
            p: `If x = ${x}, evaluate the expression ${a}x + ${b}:`,
            vis: "",
            a: a * x + b,
            h: `Replace x with ${x}: multiply ${a} × ${x}, then add ${b}.`,
            e: `${a}(${x}) + ${b} = ${a * x} + ${b} = ${a * x + b}.`,
          };
        },
      },
      {
        id: "al_dist",
        name: "3. Distribute Brackets Match",
        mechanic: "Choice Matcher",
        gen(rng) {
          const k = ri(rng, 2, 5);
          const a = ri(rng, 2, 7);
          const ans = `${k}x + ${k * a}`;
          return {
            type: "c",
            p: `Expand the brackets using distribution: ${k}(x + ${a}) = ?`,
            vis: "",
            o: buildStringOptions(rng, ans, [`${k}x + ${a}`, `x + ${k * a}`, `${k + a}x`]),
            a: ans,
            h: `Multiply ${k} by BOTH x and ${a} inside the bracket.`,
            e: `${k}(x + ${a}) = ${k}x + ${k * a}.`,
          };
        },
      },
      {
        id: "al_detective",
        name: "4. Spot the Term-Combining Slip",
        mechanic: "Error Detective",
        gen(rng) {
          const a = ri(rng, 2, 5);
          const b = ri(rng, 3, 6);
          return {
            type: "c",
            p: `Arjun simplifies ${a}x + ${b}x and asks whether it equals ${a + b}x or ${a + b}x². Which is correct?`,
            vis: "",
            o: buildStringOptions(rng, `${a + b}x`, [`${a + b}x²`, `${a * b}x`, `${a}${b}x`]),
            a: `${a + b}x`,
            h: `Adding ${a} boxes + ${b} boxes gives ${a + b} boxes (the power of x stays 1).`,
            e: `Combining like terms gives (${a} + ${b})x = ${a + b}x.`,
          };
        },
      },
      {
        id: "al_age",
        name: "5. Age & Riddle Transfer",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const age = ri(rng, 7, 14);
          const twicePlus = 2 * age + 4;
          return {
            type: "n",
            p: `Think of Meera's age (x). Double her age plus 4 years equals ${twicePlus}. How old is Meera?`,
            vis: svgScale("2x + 4", twicePlus),
            a: age,
            h: `Solve 2x + 4 = ${twicePlus}: subtract 4 first, then divide by 2.`,
            e: `2x = ${twicePlus - 4}, so x = ${age} years.`,
          };
        },
      },
    ],
  },

  // ================= 16. RATIO, DATA & PROBABILITY (Gr 6-8) =================
  {
    id: "ratio_data_probability",
    num: 16,
    title: "Ratio, Data & Probability Lab",
    ncertRef: "NCERT Ganita Prakash (Cl. 6 Ch. 4, Cl. 7–8 Proportional Reasoning & Chance)",
    grades: [6, 7, 8],
    goal: "Roll dice experiments, compute averages/ratios, and find theoretical probabilities.",
    outcome: "Calculates mean, simplifies ratios a:b, and counts outcomes out of 36 or N.",
    pedagogy: "Hands-on Predict-and-Test Dice Simulator + Data Literacy",
    games: [
      {
        id: "rd_dice",
        name: "1. Two-Dice Experiment Lab",
        mechanic: "Interactive Simulator",
        gen(rng, l, t) {
          const s = ri(rng, 2, 12);
          const sim = `<button data-sim="1">🎲 Roll 100 Times</button><div class="hist" id="hist" aria-live="polite"></div><div class="mute">Observed sums 2 to 12</div>`;
          if (l === 1) {
            return {
              type: "n",
              p: `Roll the simulator if you wish! Out of 36 equal outcomes of two dice, how many give sum ${s}?`,
              vis: sim,
              a: diceCount(s),
              h: `Count all ordered pairs (a, b) with a + b = ${s}, like (1,${s - 1}) etc.`,
              e: `${diceCount(s)} out of 36 outcomes give sum ${s}.`,
            };
          }
          if (l === 2) {
            const k = diceCount(s);
            return {
              type: "c",
              p: `What is the probability of rolling a sum of ${s} with two dice?`,
              vis: sim,
              o: buildStringOptions(rng, `${k}/36`, [`${k + 1}/36`, `${k + 2}/36`, `${Math.max(1, k - 1)}/36`]),
              a: `${k}/36`,
              h: "Favourable outcomes divided by 36.",
              e: `Probability = ${k}/36.`,
            };
          }
          const g = ri(rng, 6, 10);
          return {
            type: "n",
            p: t
              ? `Sam rolls two dice. In how many of the 36 outcomes is the sum AT LEAST ${g}?`
              : `How many of the 36 two-dice outcomes give a sum >= ${g}?`,
            vis: sim,
            a: diceAtLeast(g),
            h: `Add counts for sums ${g}, ${g + 1}, ... up to 12.`,
            e: `${diceAtLeast(g)} of 36 outcomes.`,
          };
        },
      },
      {
        id: "rd_mean",
        name: "2. Arithmetic Mean (Average)",
        mechanic: "Numeric Input",
        gen(rng, l) {
          const cnt = l === 1 ? 3 : 4;
          const mean = ri(rng, 10, 25);
          const nums = cnt === 3 ? [mean - 2, mean, mean + 2] : [mean - 3, mean - 1, mean + 1, mean + 3];
          return {
            type: "n",
            p: `Find the average (mean) of these test marks: ${shuf(rng, nums).join(", ")}`,
            vis: "",
            a: mean,
            h: `Add all ${cnt} numbers, then divide the sum by ${cnt}.`,
            e: `Sum = ${mean * cnt}; ${mean * cnt} ÷ ${cnt} = ${mean}.`,
          };
        },
      },
      {
        id: "rd_ratio",
        name: "3. Simplify the Recipe Ratio",
        mechanic: "Choice Matcher",
        gen(rng) {
          const k = ri(rng, 2, 5);
          const a = ri(rng, 1, 3);
          const b = a + ri(rng, 1, 3);
          const g = gcd(a, b);
          const ans = `${a / g}:${b / g}`;
          return {
            type: "c",
            p: `Lemonade uses ${a * k} cups lemon juice and ${b * k} cups water. Write the ratio in SIMPLEST form:`,
            vis: "",
            o: buildStringOptions(rng, ans, [`${b / g}:${a / g}`, `${a * k}:${b * k}`, `1:${a + b}`]),
            a: ans,
            h: `Divide both numbers by their HCF (${gcd(a * k, b * k)}).`,
            e: `${a * k}:${b * k} simplifies to ${ans}.`,
          };
        },
      },
      {
        id: "rd_detective",
        name: "4. Spot the Impossible Probability",
        mechanic: "Error Detective",
        gen(rng) {
          const red = ri(rng, 2, 7);
          const blue = ri(rng, 2, 6);
          const total = red + blue;
          const badVal = pick(rng, ["1.4 (more than 100%!)", "−0.3 (negative!)", "1.25 (above 1!)", "−2/5 (below 0!)", "150% (over 100%!)", "1.8 (greater than 1!)"]);
          return {
            type: "c",
            p: `A bag has only ${red} red marbles and ${blue} blue marbles (${total} total). Which probability value is IMPOSSIBLE for any real event?`,
            vis: "",
            o: buildStringOptions(rng, badVal, [`${red}/${total}`, "0 (zero chance)", `${blue}/${total}`]),
            a: badVal,
            h: "Every valid probability always lies between 0 and 1 (0% to 100%).",
            e: `${badVal} falls outside [0, 1], which is impossible for any probability!`,
          };
        },
      },
      {
        id: "rd_prop",
        name: "5. Unitary Speed & Cost Transfer",
        mechanic: "NCERT Story Transfer",
        gen(rng) {
          const per = ri(rng, 12, 25);
          const n1 = ri(rng, 3, 5);
          const n2 = ri(rng, 6, 9);
          return {
            type: "n",
            p: `${n1} notebooks cost ₹${n1 * per}. At the same rate, how much will ${n2} notebooks cost (₹)?`,
            vis: "",
            a: n2 * per,
            h: `First find the cost of 1 notebook (₹${n1 * per} ÷ ${n1}), then multiply by ${n2}.`,
            e: `1 notebook = ₹${per}, so ${n2} notebooks cost ₹${n2 * per}.`,
          };
        },
      },
    ],
  },
];

/**
 * Canonical deduplication key for any generated Math Game question
 */
export function getQuestionSignature(q) {
  const prompt = String(q?.p || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  const ans = q?.type === "z" ? `${q.k}/${q.n}` : String(q?.a ?? "");
  return `${prompt}|${ans}`;
}

/**
 * Generates ONE strictly non-repeating question for a topic/game.
 * Tries the requested level first, then rotates across other difficulty levels,
 * and finally borrows from sibling games in the same NCERT topic before ever repeating.
 */
export function generateUniqueQuestion(
  topic,
  gameIdx,
  level,
  rng,
  usedSignatures = new Set(),
  isTransfer = false
) {
  const safeGameIdx = Math.max(0, Math.min(topic.games.length - 1, gameIdx));
  const primaryGame = topic.games[safeGameIdx] || topic.games[0];
  const levelOrder = [level, ...[1, 2, 3].filter((lv) => lv !== level)];

  // Pass 1: same game across preferred level, then other levels
  for (const lv of levelOrder) {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const candidate = primaryGame.gen(rng, lv, isTransfer);
      const sig = getQuestionSignature(candidate);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return {
          ...candidate,
          level: lv,
          transfer: isTransfer,
          sig,
          gameName: primaryGame.name,
        };
      }
    }
  }

  // Pass 2: sibling games in the same NCERT topic so player never sees a repeat in-round
  for (let offset = 1; offset < topic.games.length; offset += 1) {
    const sibling = topic.games[(safeGameIdx + offset) % topic.games.length];
    for (const lv of levelOrder) {
      for (let attempt = 0; attempt < 25; attempt += 1) {
        const candidate = sibling.gen(rng, lv, isTransfer);
        const sig = getQuestionSignature(candidate);
        if (!usedSignatures.has(sig)) {
          usedSignatures.add(sig);
          return {
            ...candidate,
            level: lv,
            transfer: isTransfer,
            sig,
            gameName: sibling.name,
          };
        }
      }
    }
  }

  // Ultra-rare fallback
  const fallback = primaryGame.gen(rng, level, isTransfer);
  return {
    ...fallback,
    level,
    transfer: isTransfer,
    sig: getQuestionSignature(fallback),
    gameName: primaryGame.name,
  };
}

/**
 * Generates a full round of NON-REPEATING questions with progressive/mixed difficulty.
 * difficultyMode: "mixed" (cycles/progresses 1 -> 2 -> 3) | 1 | 2 | 3
 */
export function generateUniqueQuestionSequence(
  topic,
  gameIdx,
  difficultyMode = "mixed",
  count = 8,
  rng = createRng(Date.now()),
  allowTransfer = true,
  seenHistory = []
) {
  const usedSignatures = new Set(seenHistory || []);
  const roundSignatures = new Set();
  const qs = [];

  for (let i = 0; i < count; i += 1) {
    const isTransfer = allowTransfer && i === count - 1;
    let targetLevel = Number(difficultyMode);
    if (difficultyMode === "mixed" || ![1, 2, 3].includes(targetLevel)) {
      // Smooth progression across Level 1 -> Level 2 -> Level 3 inside every round
      const ratio = count <= 1 ? 0 : i / (count - 1);
      targetLevel = ratio < 0.34 ? 1 : ratio < 0.67 ? 2 : 3;
    }

    // First try strictly unseen across both current round AND previous rounds
    let q = generateUniqueQuestion(topic, gameIdx, targetLevel, rng, usedSignatures, isTransfer);

    // Ensure strict uniqueness inside the active round even if history filled up
    if (roundSignatures.has(q.sig)) {
      q = generateUniqueQuestion(topic, gameIdx, targetLevel, rng, roundSignatures, isTransfer);
    } else {
      roundSignatures.add(q.sig);
    }
    qs.push(q);
  }
  return qs;
}

/**
 * Automated Question Generator Validation Suite (like prototype's 3,000-check)
 * Validates every topic x game x level against structural integrity rules.
 */
export function runGeneratorValidationSuite(samplesPerBucket = 25) {
  const rows = [];
  let totalChecked = 0;
  let totalProblems = 0;
  const rng = createRng(20261220);

  for (const topic of NCERT_TOPICS) {
    for (const game of topic.games) {
      for (const lv of [1, 2, 3]) {
        let fails = 0;
        for (let i = 0; i < samplesPerBucket; i += 1) {
          totalChecked += 1;
          try {
            const q = game.gen(rng, lv, i === samplesPerBucket - 1);
            const plain = `${q.p || ""} ${q.vis || ""}`;
            let ok = !/undefined|NaN|null/.test(plain) && Boolean(q.h) && Boolean(q.e);
            if (q.type === "c") {
              ok =
                ok &&
                Array.isArray(q.o) &&
                new Set(q.o.map(String)).size === q.o.length &&
                q.o.map(String).includes(String(q.a));
            } else if (q.type === "n") {
              ok = ok && typeof q.a === "number" && Number.isFinite(q.a);
            } else if (q.type === "z") {
              ok = ok && q.n >= 2 && q.k >= 1 && q.k < q.n;
            }
            if (!ok) fails += 1;
          } catch (e) {
            fails += 1;
          }
        }
        totalProblems += fails;
        rows.push({
          topicId: topic.id,
          topicTitle: topic.title,
          gameName: game.name,
          level: lv,
          checked: samplesPerBucket,
          problems: fails,
        });
      }
    }
  }

  return {
    topicCount: NCERT_TOPICS.length,
    gameCount: NCERT_TOPICS.reduce((a, t) => a + t.games.length, 0),
    totalChecked,
    totalProblems,
    rows,
  };
}
