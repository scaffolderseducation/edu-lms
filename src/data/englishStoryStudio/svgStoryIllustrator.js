/**
 * ORIGINAL IN-STORY SVG ILLUSTRATION GENERATOR (NO EXTERNAL COPYRIGHTED ASSETS)
 * Generates consistent, accessible cover + scene illustrations stored as safe data/SVG URIs
 * with provenance, alt text, optional spoken descriptions, and vocabulary links.
 */

const PALETTES = {
  nature: { sky: "#dff4ec", hill1: "#82c596", hill2: "#3b8a5b", accent: "#f2a900", ink: "#12343b" },
  royal: { sky: "#fef3db", hill1: "#d7a467", hill2: "#8f4f23", accent: "#c0392b", ink: "#2c1a0e" },
  cosmic: { sky: "#e6eeff", hill1: "#93aee8", hill2: "#284b9e", accent: "#f59e0b", ink: "#0f172a" },
  warm: { sky: "#fdeee8", hill1: "#eab38f", hill2: "#9e472a", accent: "#0f6e6a", ink: "#2e1810" },
};

function escXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildSvgIllustrationDataUrl({
  title,
  subtitle = "",
  paletteKey = "warm",
  motif = "book",
  isHistory = false,
}) {
  const pal = PALETTES[paletteKey] || PALETTES.warm;
  const cleanTitle = escXml(title).slice(0, 44);
  const cleanSub = escXml(subtitle).slice(0, 54);
  const labelBadge = isHistory ? "Artist's Illustration · History" : "Scaffolders Original Art";

  let centerArt = "";
  if (motif === "monument" || motif === "fort") {
    centerArt = `
      <rect x="135" y="95" width="130" height="75" fill="#fffaf0" stroke="${pal.ink}" stroke-width="2.5" rx="4"/>
      <polygon points="125,95 200,52 275,95" fill="${pal.accent}" stroke="${pal.ink}" stroke-width="2.5"/>
      <rect x="184" y="122" width="32" height="48" rx="16" fill="${pal.hill2}"/>
      <rect x="150" y="112" width="16" height="22" rx="8" fill="${pal.sky}" stroke="${pal.ink}" stroke-width="1.5"/>
      <rect x="234" y="112" width="16" height="22" rx="8" fill="${pal.sky}" stroke="${pal.ink}" stroke-width="1.5"/>
    `;
  } else if (motif === "forest" || motif === "animal") {
    centerArt = `
      <circle cx="150" cy="112" r="28" fill="#2e7d32"/>
      <rect x="145" y="132" width="10" height="38" fill="#6d4c41"/>
      <circle cx="252" cy="118" r="22" fill="#388e3c"/>
      <rect x="248" y="134" width="8" height="36" fill="#6d4c41"/>
      <circle cx="202" cy="146" r="18" fill="${pal.accent}" stroke="${pal.ink}" stroke-width="2"/>
      <circle cx="196" cy="142" r="2.5" fill="${pal.ink}"/>
      <circle cx="208" cy="142" r="2.5" fill="${pal.ink}"/>
    `;
  } else if (motif === "space" || motif === "science") {
    centerArt = `
      <circle cx="200" cy="108" r="34" fill="${pal.accent}" stroke="${pal.ink}" stroke-width="2.2"/>
      <ellipse cx="200" cy="108" rx="64" ry="14" fill="none" stroke="${pal.hill2}" stroke-width="2.5"/>
      <circle cx="120" cy="70" r="4" fill="${pal.hill2}"/>
      <circle cx="285" cy="74" r="5" fill="${pal.hill2}"/>
      <circle cx="270" cy="145" r="3.5" fill="${pal.ink}"/>
    `;
  } else {
    centerArt = `
      <path d="M115 92 Q158 80 200 94 Q242 80 285 92 L285 162 Q242 150 200 164 Q158 150 115 162 Z" fill="#ffffff" stroke="${pal.ink}" stroke-width="2.5"/>
      <line x1="200" y1="94" x2="200" y2="164" stroke="${pal.ink}" stroke-width="2"/>
      <line x1="132" y1="112" x2="184" y2="112" stroke="${pal.hill2}" stroke-width="2.5"/>
      <line x1="132" y1="128" x2="178" y2="128" stroke="${pal.hill2}" stroke-width="2.5"/>
      <circle cx="242" cy="126" r="16" fill="${pal.accent}" opacity="0.9"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" role="img" aria-label="${cleanTitle}">
    <rect width="400" height="220" fill="${pal.sky}"/>
    <circle cx="338" cy="48" r="24" fill="${pal.accent}" opacity="0.35"/>
    <path d="M0 170 Q110 138 220 168 T400 156 L400 220 L0 220 Z" fill="${pal.hill1}"/>
    <path d="M0 185 Q140 160 280 188 L400 174 L400 220 L0 220 Z" fill="${pal.hill2}"/>
    ${centerArt}
    <rect x="14" y="14" width="184" height="22" rx="11" fill="#ffffff" opacity="0.92"/>
    <text x="106" y="29" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" font-weight="700" fill="${pal.ink}">${escXml(labelBadge)}</text>
    <rect x="18" y="176" width="364" height="34" rx="8" fill="#ffffff" opacity="0.94"/>
    <text x="200" y="193" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12.5" font-weight="700" fill="${pal.ink}">${cleanTitle}</text>
    ${cleanSub ? `<text x="200" y="206" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#475569">${cleanSub}</text>` : ""}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createStoryIllustrations({
  title,
  paletteKey = "warm",
  motif = "book",
  isHistory = false,
  sceneDescriptions = [],
  vocabWord = "",
}) {
  const provenanceBase = {
    origin: "generated-original-svg",
    author: "Scaffolders Education Studio Engine",
    licence: "Scaffolders Original Educational Illustration (Free Learning Use)",
    createdAt: "2026-12-20",
  };

  const cover = {
    id: "cover",
    src: buildSvgIllustrationDataUrl({
      title,
      subtitle: isHistory ? "Artist's Illustration · Historical Context" : "Illustrated Read-Along Edition",
      paletteKey,
      motif,
      isHistory,
    }),
    alt: `Cover illustration for ${title}`,
    spokenDescription: `Cover scene showing ${title}.`,
    provenance: provenanceBase,
  };

  const sceneDefaults = [
    { sentenceId: "s1", desc: "Opening scene introducing the main setting and characters", motif },
    { sentenceId: "s3", desc: `Story middle moment highlighting ${vocabWord || "the key challenge"}`, motif: motif === "monument" ? "book" : motif },
    { sentenceId: "s5", desc: "Inspiring resolution and reflection scene", motif },
  ];

  const scenes = (sceneDescriptions.length >= 3 ? sceneDescriptions : sceneDefaults).map(
    (sc, idx) => ({
      id: `scene-${idx + 1}`,
      sentenceId: sc.sentenceId || `s${idx * 2 + 1}`,
      caption: sc.desc,
      vocabLink: idx === 1 ? vocabWord : "",
      src: buildSvgIllustrationDataUrl({
        title: `Scene ${idx + 1}: ${title}`,
        subtitle: sc.desc,
        paletteKey,
        motif: sc.motif || motif,
        isHistory,
      }),
      alt: `${sc.desc} (${title})`,
      spokenDescription: sc.desc,
      provenance: provenanceBase,
    })
  );

  return { cover, scenes };
}
