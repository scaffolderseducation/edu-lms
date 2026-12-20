/**
 * NEET (UG) PRACTICE GENERATOR ENGINE
 * - Covers ALL 50 NMC / NTA Updated Syllabus Units:
 *   Physics (20 Units), Chemistry (20 Units), Biology (10 Units across Botany & Zoology)
 * - Combines curated NCERT deep-knowledge MCQs (conceptual, Assertion–Reason, Statement I/II,
 *   practical competencies) with deterministic parametric Physics, Chemistry, and Genetics/Ecology
 *   generators so 50 distinct Daily / Topic-Wise / Mixed Tests produce fresh high-yield practice.
 * - DISCLAIMER: Practice & learning aid only. Always verify official rules on neet.nta.nic.in & nmc.org.in.
 */

import { CUSTOM_NEET_QUESTIONS } from "./customQuestions";

export function createNeetRng(seedVal) {
  let s = (Number(seedVal) || Date.now()) | 0;
  return function rng() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ri(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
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

function buildNumericMcq(rng, { id, s, unitId, ch, q, ansStr, distStrs, sol }) {
  const unique = [String(ansStr)];
  for (const d of distStrs) {
    if (unique.length >= 4) break;
    if (d !== undefined && !unique.includes(String(d))) unique.push(String(d));
  }
  let extra = 1;
  while (unique.length < 4) {
    const c = `${ansStr} (${extra++})`;
    if (!unique.includes(c)) unique.push(c);
  }
  const shuffled = shuf(rng, unique);
  return {
    id,
    s,
    unitId,
    ch,
    q,
    o: shuffled,
    a: shuffled.indexOf(String(ansStr)),
    sol,
    kind: "Parametric Deep Practice",
  };
}

/**
 * ALL 50 NMC / NTA UPDATED NEET UG UNITS
 */
export const NEET_UNITS = [
  // PHYSICS (20 UNITS)
  { id: "P1", s: "Physics", name: "Physics and Measurement", cls: "11" },
  { id: "P2", s: "Physics", name: "Kinematics", cls: "11" },
  { id: "P3", s: "Physics", name: "Laws of Motion", cls: "11" },
  { id: "P4", s: "Physics", name: "Work, Energy, and Power", cls: "11" },
  { id: "P5", s: "Physics", name: "Rotational Motion", cls: "11" },
  { id: "P6", s: "Physics", name: "Gravitation", cls: "11" },
  { id: "P7", s: "Physics", name: "Properties of Solids and Liquids", cls: "11" },
  { id: "P8", s: "Physics", name: "Thermodynamics", cls: "11" },
  { id: "P9", s: "Physics", name: "Kinetic Theory of Gases", cls: "11" },
  { id: "P10", s: "Physics", name: "Oscillations and Waves", cls: "11" },
  { id: "P11", s: "Physics", name: "Electrostatics", cls: "12" },
  { id: "P12", s: "Physics", name: "Current Electricity", cls: "12" },
  { id: "P13", s: "Physics", name: "Magnetic Effects of Current and Magnetism", cls: "12" },
  { id: "P14", s: "Physics", name: "Electromagnetic Induction and Alternating Currents", cls: "12" },
  { id: "P15", s: "Physics", name: "Electromagnetic Waves", cls: "12" },
  { id: "P16", s: "Physics", name: "Optics (Ray & Wave)", cls: "12" },
  { id: "P17", s: "Physics", name: "Dual Nature of Matter and Radiation", cls: "12" },
  { id: "P18", s: "Physics", name: "Atoms and Nuclei", cls: "12" },
  { id: "P19", s: "Physics", name: "Electronic Devices (Semiconductors & Gates)", cls: "12" },
  { id: "P20", s: "Physics", name: "Experimental Skills (Physics Practicals)", cls: "11–12" },

  // CHEMISTRY (20 UNITS)
  { id: "C1", s: "Chemistry", name: "Some Basic Concepts in Chemistry", cls: "11" },
  { id: "C2", s: "Chemistry", name: "Structure of Atom", cls: "11" },
  { id: "C3", s: "Chemistry", name: "Chemical Bonding and Molecular Structure", cls: "11" },
  { id: "C4", s: "Chemistry", name: "Chemical Thermodynamics", cls: "11" },
  { id: "C5", s: "Chemistry", name: "Solutions", cls: "12" },
  { id: "C6", s: "Chemistry", name: "Equilibrium (Chemical & Ionic)", cls: "11" },
  { id: "C7", s: "Chemistry", name: "Redox Reactions and Electrochemistry", cls: "11–12" },
  { id: "C8", s: "Chemistry", name: "Chemical Kinetics", cls: "12" },
  { id: "C9", s: "Chemistry", name: "Classification of Elements & Periodicity", cls: "11" },
  { id: "C10", s: "Chemistry", name: "p-Block Elements", cls: "11–12" },
  { id: "C11", s: "Chemistry", name: "d- and f-Block Elements", cls: "12" },
  { id: "C12", s: "Chemistry", name: "Coordination Compounds", cls: "12" },
  { id: "C13", s: "Chemistry", name: "Purification & Characterisation of Organic Compounds", cls: "11" },
  { id: "C14", s: "Chemistry", name: "Some Basic Principles of Organic Chemistry (GOC)", cls: "11" },
  { id: "C15", s: "Chemistry", name: "Hydrocarbons", cls: "11" },
  { id: "C16", s: "Chemistry", name: "Organic Compounds Containing Halogens", cls: "12" },
  { id: "C17", s: "Chemistry", name: "Organic Compounds Containing Oxygen", cls: "12" },
  { id: "C18", s: "Chemistry", name: "Organic Compounds Containing Nitrogen", cls: "12" },
  { id: "C19", s: "Chemistry", name: "Biomolecules (Chemistry)", cls: "12" },
  { id: "C20", s: "Chemistry", name: "Principles Related to Practical Chemistry", cls: "11–12" },

  // BIOLOGY (10 UNITS: BOTANY & ZOOLOGY)
  { id: "B1", s: "Biology", name: "Diversity in Living World", cls: "11" },
  { id: "B2", s: "Biology", name: "Structural Organisation in Animals & Plants", cls: "11" },
  { id: "B3", s: "Biology", name: "Cell Structure and Function", cls: "11" },
  { id: "B4", s: "Biology", name: "Plant Physiology", cls: "11" },
  { id: "B5", s: "Biology", name: "Human Physiology", cls: "11" },
  { id: "B6", s: "Biology", name: "Reproduction (Plants & Humans)", cls: "12" },
  { id: "B7", s: "Biology", name: "Genetics and Evolution", cls: "12" },
  { id: "B8", s: "Biology", name: "Biology and Human Welfare", cls: "12" },
  { id: "B9", s: "Biology", name: "Biotechnology and Its Applications", cls: "12" },
  { id: "B10", s: "Biology", name: "Ecology and Environment", cls: "12" },
];

export const UNIT_MAP = Object.fromEntries(NEET_UNITS.map((u) => [u.id, u]));

/**
 * CURATED DEEP NCERT CONCEPTUAL BANK ACROSS ALL 50 NMC UNITS
 */
export const STATIC_NEET_BANK = [
  // PHYSICS P1–P20
  {
    id: "NP1", s: "Physics", unitId: "P1", ch: "Physics and Measurement",
    q: "Which physical pair has identical dimensional formulas [M¹ L² T⁻²]?",
    o: ["Torque and Work", "Momentum and Impulse", "Pressure and Energy", "Power and Force"],
    a: 0,
    sol: "Work = Force × distance ([M¹L²T⁻²]), and Torque = Force × perpendicular distance ([M¹L²T⁻²]). Torque is a vector/axial moment while Work is scalar.",
  },
  {
    id: "NP2", s: "Physics", unitId: "P2", ch: "Kinematics",
    q: "A projectile is launched from horizontal ground at angle θ with speed u. At its highest point, what is the angle between its velocity and acceleration?",
    o: ["0°", "45°", "90°", "180°"],
    a: 2,
    sol: "At the highest point, vertical velocity is zero, so velocity is purely horizontal (u cos θ) while acceleration g points vertically downward → angle is 90°.",
  },
  {
    id: "NP3", s: "Physics", unitId: "P3", ch: "Laws of Motion",
    q: "A block rests on a rough horizontal table and is not moving despite a small horizontal push F < f_max. What is the friction acting on the block?",
    o: ["μ_s N", "μ_k N", "Equal to applied force F", "Zero"],
    a: 2,
    sol: "Static friction is self-adjusting! Up to the limiting value μ_s N, static friction exactly balances the applied force F.",
  },
  {
    id: "NP4", s: "Physics", unitId: "P4", ch: "Work, Energy, and Power",
    q: "Statement I: In an elastic collision, both linear momentum and total kinetic energy are conserved. Statement II: During the instant of deformation, kinetic energy temporarily converts into potential energy.",
    o: ["Both I and II are correct", "Both I and II are incorrect", "I correct, II incorrect", "I incorrect, II correct"],
    a: 0,
    sol: "Both statements reflect NCERT mechanics: kinetic energy is identical before and after the elastic collision, while at maximum compression during impact it is stored momentarily as elastic PE.",
  },
  {
    id: "NP5", s: "Physics", unitId: "P5", ch: "Rotational Motion",
    q: "Arrange the radius of gyration (K/R) in ascending order for: (i) Solid sphere, (ii) Hollow sphere, (iii) Solid cylinder, (iv) Thin ring (all about symmetry axis).",
    o: ["Solid sphere < Solid cylinder < Hollow sphere < Thin ring", "Thin ring < Hollow sphere < Solid cylinder < Solid sphere", "Solid cylinder < Solid sphere < Thin ring < Hollow sphere", "Hollow sphere < Solid sphere < Solid cylinder < Thin ring"],
    a: 0,
    sol: "K/R ratios: Solid sphere √(2/5) ≈ 0.632, Solid cylinder √(1/2) ≈ 0.707, Hollow sphere √(2/3) ≈ 0.816, Thin ring 1. Thus (i) < (iii) < (ii) < (iv).",
  },
  {
    id: "NP6", s: "Physics", unitId: "P6", ch: "Gravitation",
    q: "Where is acceleration due to gravity g minimum on Earth's surface (ignoring local topography)?",
    o: ["At the Equator", "At the North Pole", "At the South Pole", "At 45° latitude"],
    a: 0,
    sol: "Equatorial radius is slightly larger (~21 km) than polar radius, AND Earth's rotation reduces effective g most strongly at the equator (g' = g − ω²R).",
  },
  {
    id: "NP7", s: "Physics", unitId: "P7", ch: "Properties of Solids and Liquids",
    q: "Two soap bubbles of radii r₁ and r₂ (r₁ < r₂) are connected by a narrow open tube. Which way does air flow?",
    o: ["From smaller bubble r₁ to larger bubble r₂", "From larger bubble r₂ to smaller bubble r₁", "No flow occurs", "Both burst immediately"],
    a: 0,
    sol: "Excess pressure inside a soap bubble is 4T/r. Since r₁ < r₂, excess pressure inside the smaller bubble is HIGHER, pushing air into the larger bubble.",
  },
  {
    id: "NP8", s: "Physics", unitId: "P8", ch: "Thermodynamics",
    q: "During an isothermal expansion of an ideal gas at constant temperature T:",
    o: ["Internal energy change ΔU = 0 and heat absorbed Q = Work done W", "Heat Q = 0", "Work W = 0", "Temperature rises continuously"],
    a: 0,
    sol: "For an ideal gas, internal energy U depends only on T. Isothermal means ΔT = 0 ⇒ ΔU = 0. By First Law Q = ΔU + W = W.",
  },
  {
    id: "NP9", s: "Physics", unitId: "P9", ch: "Kinetic Theory of Gases",
    q: "At the same temperature T, which gas molecule has the highest root-mean-square speed (v_rms)?",
    o: ["H₂ (Hydrogen)", "N₂ (Nitrogen)", "O₂ (Oxygen)", "CO₂ (Carbon dioxide)"],
    a: 0,
    sol: "v_rms = √(3RT/M). At fixed T, lighter molar mass M gives highest speed — H₂ (2 g/mol) is fastest.",
  },
  {
    id: "NP10", s: "Physics", unitId: "P10", ch: "Oscillations and Waves",
    q: "In a simple harmonic motion x = A sin(ωt), where is the acceleration magnitude maximum?",
    o: ["At the extreme positions x = ±A", "At the mean position x = 0", "At x = A/2", "Everywhere constant"],
    a: 0,
    sol: "a = −ω²x, so |a| is zero at the mean position and maximum (ω²A) at the turning points x = ±A.",
  },
  {
    id: "NP11", s: "Physics", unitId: "P11", ch: "Electrostatics",
    q: "Inside a uniformly charged thin spherical shell of radius R, the electrostatic potential V is:",
    o: ["Constant and equal to kq/R everywhere inside", "Zero everywhere inside", "Inversely proportional to r", "Proportional to r²"],
    a: 0,
    sol: "Electric field E = 0 inside a charged shell (Gauss's Law), meaning V does not change inside (−dV/dr = 0), staying constant at its surface value kq/R.",
  },
  {
    id: "NP12", s: "Physics", unitId: "P12", ch: "Current Electricity",
    q: "Why does the resistivity of a pure semiconductor DECREASE as temperature increases, unlike copper?",
    o: ["Charge carrier concentration n increases exponentially with temperature", "Relaxation time τ increases sharply", "Electrons stop colliding", "Lattice vibrations vanish"],
    a: 0,
    sol: "In semiconductors, heating breaks covalent bonds and raises carrier density n exponentially, outweighing the slight drop in relaxation time τ.",
  },
  {
    id: "NP13", s: "Physics", unitId: "P13", ch: "Magnetic Effects of Current and Magnetism",
    q: "A proton enters a uniform magnetic field B perpendicular to its velocity v. Which quantity of the proton CHANGES?",
    o: ["Direction of momentum", "Speed", "Kinetic energy", "Rest mass"],
    a: 0,
    sol: "Magnetic Lorentz force q(v × B) is always perpendicular to velocity v, so it does zero work (speed and KE stay constant) while turning momentum continuously.",
  },
  {
    id: "NP14", s: "Physics", unitId: "P14", ch: "Electromagnetic Induction and Alternating Currents",
    q: "At resonance in a series LCR circuit driven by AC source of frequency f₀ = 1/(2π√(LC)), what is the phase difference between voltage and current?",
    o: ["0° (circuit acts purely resistive)", "90°", "45°", "180°"],
    a: 0,
    sol: "At resonance X_L = X_C, so impedance Z = R (minimum) and tan φ = (X_L − X_C)/R = 0 ⇒ φ = 0°.",
  },
  {
    id: "NP15", s: "Physics", unitId: "P15", ch: "Electromagnetic Waves",
    q: "In an electromagnetic wave propagating along +z axis, if E points along +x, which direction does magnetic field B point?",
    o: ["+y axis", "−x axis", "+z axis", "−y axis"],
    a: 0,
    sol: "Direction of propagation matches E × B. Since x̂ × ŷ = ẑ, B points along +y.",
  },
  {
    id: "NP16", s: "Physics", unitId: "P16", ch: "Optics (Ray & Wave)",
    q: "Total Internal Reflection (TIR) can ONLY take place when light travels from:",
    o: ["Optically denser medium to rarer medium at angle i > i_c", "Rarer to denser medium at any angle", "Air into diamond at small incidence", "Vacuum into glass"],
    a: 0,
    sol: "TIR requires n₁ > n₂ (denser → rarer) and angle of incidence exceeding critical angle sin⁻¹(n₂/n₁).",
  },
  {
    id: "NP17", s: "Physics", unitId: "P17", ch: "Dual Nature of Matter and Radiation",
    q: "In photoelectric effect above threshold frequency, doubling the intensity of incident monochromatic light causes:",
    o: ["Photocurrent to double while stopping potential stays unchanged", "Both photocurrent and stopping potential to double", "Stopping potential to halve", "Photoelectrons to slow down"],
    a: 0,
    sol: "Intensity governs photon flux (photoelectrons per second → photocurrent), whereas K_max = hν − φ depends strictly on frequency ν, not intensity.",
  },
  {
    id: "NP18", s: "Physics", unitId: "P18", ch: "Atoms and Nuclei",
    q: "What happens to the mass number A and atomic number Z of a nucleus after emitting one β⁻ particle (electron) and one γ photon?",
    o: ["A unchanged, Z increases by 1", "A decreases by 4, Z decreases by 2", "A unchanged, Z decreases by 1", "Both A and Z decrease by 1"],
    a: 0,
    sol: "In β⁻ decay, n → p + e⁻ + ν̄_e, so nucleon count A is unchanged and proton count Z rises by +1. Gamma emission changes neither A nor Z.",
  },
  {
    id: "NP19", s: "Physics", unitId: "P19", ch: "Electronic Devices (Semiconductors & Gates)",
    q: "Which logic gate acts as a 'Universal Gate' capable of constructing NOT, AND, and OR gates by itself?",
    o: ["NAND (and NOR)", "XOR only", "AND only", "OR only"],
    a: 0,
    sol: "NAND and NOR are the two universal gates in digital electronics (NCERT Class 12 Semiconductor Electronics).",
  },
  {
    id: "NP20", s: "Physics", unitId: "P20", ch: "Experimental Skills (Physics Practicals)",
    q: "A screw gauge has 100 circular scale divisions and a pitch of 1 mm. On closing its jaws, the 3rd circular division lies BELOW the reference line (zero error). What is the Least Count and Zero Error correction?",
    o: ["LC = 0.01 mm; zero error = +0.03 mm (subtract 0.03 mm)", "LC = 0.1 mm; zero error = −0.03 mm", "LC = 0.001 mm; zero error = 0", "LC = 0.01 cm; zero error = +0.3 mm"],
    a: 0,
    sol: "LC = Pitch / Divisions = 1 mm / 100 = 0.01 mm. When circular zero lies below the reference line (3rd division coincides), it is a POSITIVE zero error (+0.03 mm), which is subtracted from observed reading.",
  },

  // CHEMISTRY C1–C20
  {
    id: "NC1", s: "Chemistry", unitId: "C1", ch: "Some Basic Concepts in Chemistry",
    q: "Which of the following concentration terms is completely INDEPENDENT of temperature?",
    o: ["Molality (m) and Mole Fraction (χ)", "Molarity (M)", "Normality (N)", "% (w/V)"],
    a: 0,
    sol: "Molality (mol/kg solvent) and mole fraction depend purely on mass/moles, whereas Molarity/Normality depend on solution volume which expands with temperature.",
  },
  {
    id: "NC2", s: "Chemistry", unitId: "C2", ch: "Structure of Atom",
    q: "How many radial nodes and angular nodes are present in a 3p orbital?",
    o: ["1 radial node and 1 angular node", "2 radial nodes and 0 angular nodes", "0 radial nodes and 2 angular nodes", "3 radial nodes and 1 angular node"],
    a: 0,
    sol: "Radial nodes = n − l − 1 = 3 − 1 − 1 = 1. Angular nodes = l = 1.",
  },
  {
    id: "NC3", s: "Chemistry", unitId: "C3", ch: "Chemical Bonding and Molecular Structure",
    q: "Using Molecular Orbital Theory, what is the bond order and magnetic nature of O₂⁺ vs O₂?",
    o: ["O₂⁺ has bond order 2.5 (higher stability) and is paramagnetic", "O₂⁺ has bond order 1.5 and is diamagnetic", "O₂⁺ has bond order 3.0", "Removing an electron from antibonding π* decreases bond order"],
    a: 0,
    sol: "O₂ has 10 bonding and 6 antibonding electrons (BO = 2.0). Removing 1 electron from antibonding π*2p raises BO to (10−5)/2 = 2.5 while keeping 1 unpaired electron (paramagnetic).",
  },
  {
    id: "NC4", s: "Chemistry", unitId: "C4", ch: "Chemical Thermodynamics",
    q: "Under what condition is a reaction spontaneous at ALL temperatures?",
    o: ["ΔH < 0 and ΔS > 0", "ΔH > 0 and ΔS < 0", "ΔH > 0 and ΔS > 0", "ΔH < 0 and ΔS < 0"],
    a: 0,
    sol: "ΔG = ΔH − TΔS. If ΔH is negative (exothermic) and ΔS is positive (more disorder), ΔG < 0 at every T.",
  },
  {
    id: "NC5", s: "Chemistry", unitId: "C5", ch: "Solutions",
    q: "For comparing boiling point elevation of 0.1 M aqueous solutions of NaCl, Glucose, and CaCl₂ (assuming complete dissociation), the correct order is:",
    o: ["CaCl₂ > NaCl > Glucose", "Glucose > NaCl > CaCl₂", "All have identical ΔT_b", "NaCl > CaCl₂ > Glucose"],
    a: 0,
    sol: "Boiling point elevation ΔT_b = i K_b m. Ideal van 't Hoff factors: i(Glucose) = 1, i(NaCl) = 2, i(CaCl₂) = 3.",
  },
  {
    id: "NC6", s: "Chemistry", unitId: "C6", ch: "Equilibrium (Chemical & Ionic)",
    q: "In the exothermic Haber process N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH < 0), which shift increases NH₃ yield at equilibrium?",
    o: ["High pressure and moderately low temperature", "Low pressure and very high temperature", "Adding an inert gas at constant volume", "Adding a catalyst alone"],
    a: 0,
    sol: "Forward reaction reduces gas moles (4 → 2), so high pressure favours NH₃; exothermic forward direction is favoured by lower temperature (catalyst only speeds attainment).",
  },
  {
    id: "NC7", s: "Chemistry", unitId: "C7", ch: "Redox Reactions and Electrochemistry",
    q: "What are the products obtained at the cathode and anode during electrolysis of aqueous NaCl (brine) using inert Pt electrodes?",
    o: ["H₂(g) at cathode and Cl₂(g) at anode", "Na(s) at cathode and O₂(g) at anode", "Na(s) at cathode and Cl₂(g) at anode", "H₂(g) at cathode and O₂(g) at anode"],
    a: 0,
    sol: "Water reduces more easily than Na⁺ (giving H₂ + OH⁻ at cathode), while Cl⁻ oxidizes preferentially over H₂O due to oxygen overpotential (giving Cl₂ at anode).",
  },
  {
    id: "NC8", s: "Chemistry", unitId: "C8", ch: "Chemical Kinetics",
    q: "For a first-order reaction, how does the half-life t₁/₂ depend on initial reactant concentration [R]₀?",
    o: ["Independent of [R]₀ (t₁/₂ = 0.693/k)", "Directly proportional to [R]₀", "Inversely proportional to [R]₀", "Inversely proportional to [R]₀²"],
    a: 0,
    sol: "Zero-order t₁/₂ ∝ [R]₀; First-order t₁/₂ = ln(2)/k is independent of [R]₀; Second-order t₁/₂ ∝ 1/[R]₀.",
  },
  {
    id: "NC9", s: "Chemistry", unitId: "C9", ch: "Classification of Elements & Periodicity",
    q: "Why is the first ionisation enthalpy of Nitrogen (N) GREATER than that of Oxygen (O)?",
    o: ["Nitrogen has a stable half-filled 2p³ subshell", "Oxygen has a smaller nuclear charge", "Nitrogen has a larger atomic radius", "Oxygen has half-filled 2p orbitals"],
    a: 0,
    sol: "N (1s²2s²2p³) has extra exchange stability from half-filled 2p orbitals, whereas O (2p⁴) experiences inter-electronic repulsion in a paired p orbital.",
  },
  {
    id: "NC10", s: "Chemistry", unitId: "C10", ch: "p-Block Elements",
    q: "Why does Boron prefer forming covalent compounds like BF₃ rather than B³⁺ ions?",
    o: ["Sum of first three ionisation enthalpies is extremely high due to tiny atomic size", "Boron has 5 valence electrons", "Boron has d-orbitals available", "Fluorine cannot accept electrons"],
    a: 0,
    sol: "Small size of B gives very high Σ(IE₁+IE₂+IE₃), preventing ionic B³⁺ formation and favouring covalent sp² bonding.",
  },
  {
    id: "NC11", s: "Chemistry", unitId: "C11", ch: "d- and f-Block Elements",
    q: "What causes Lanthanoid Contraction across the 4f series (La to Lu)?",
    o: ["Poor shielding of nuclear charge by 4f electrons", "Strong shielding by 4f electrons", "Increasing principal quantum number", "Absence of outer s-electrons"],
    a: 0,
    sol: "Diffuse 4f orbitals shield poorly, so effective nuclear charge felt by outer electrons rises across the series, pulling radii down steadily (making Zr & Hf nearly identical in size).",
  },
  {
    id: "NC12", s: "Chemistry", unitId: "C12", ch: "Coordination Compounds",
    q: "Predict the hybridisation, geometry, and magnetic property of [Ni(CN)₄]²⁻ (Ni atomic number = 28; CN⁻ is a strong field ligand):",
    o: ["dsp², square planar, diamagnetic", "sp³, tetrahedral, paramagnetic (2 unpaired e⁻)", "sp³d², octahedral, paramagnetic", "d²sp³, octahedral, diamagnetic"],
    a: 0,
    sol: "Ni²⁺ is d⁸. Strong field CN⁻ forces pairing of the two 3d electrons, freeing one 3d orbital → dsp² square planar, all electrons paired (diamagnetic).",
  },
  {
    id: "NC13", s: "Chemistry", unitId: "C13", ch: "Purification & Characterisation of Organic Compounds",
    q: "In Lassaigne's test for Nitrogen in an organic compound, the Prussian blue colour is due to the formation of:",
    o: ["Fe₄[Fe(CN)₆]₃ (Iron(III) hexacyanoferrate(II))", "Cu₂[Fe(CN)₆]", "Na₂[Fe(CN)₅NO]", "Fe(SCN)₃"],
    a: 0,
    sol: "Sodium fusion gives NaCN; reaction with FeSO₄ forms [Fe(CN)₆]⁴⁻ which reacts with Fe³⁺ to precipitate Prussian blue Fe₄[Fe(CN)₆]₃.",
  },
  {
    id: "NC14", s: "Chemistry", unitId: "C14", ch: "Some Basic Principles of Organic Chemistry (GOC)",
    q: "Arrange the carbocations in decreasing order of stability: (I) (CH₃)₃C⁺, (II) (CH₃)₂CH⁺, (III) CH₃CH₂⁺, (IV) CH₃⁺",
    o: ["I > II > III > IV (3° > 2° > 1° > methyl)", "IV > III > II > I", "II > I > III > IV", "III > II > I > IV"],
    a: 0,
    sol: "3° carbocation has 9 hyperconjugating α-H atoms and strong +I stabilization, making stability 3° > 2° > 1° > CH₃⁺.",
  },
  {
    id: "NC15", s: "Chemistry", unitId: "C15", ch: "Hydrocarbons",
    q: "When propene (CH₃–CH=CH₂) reacts with HBr in the PRESENCE of organic peroxide (Kharasch effect), the major product is:",
    o: ["1-Bromopropane (anti-Markovnikov free radical addition)", "2-Bromopropane", "1,2-Dibromopropane", "Propane"],
    a: 0,
    sol: "Only HBr (not HCl/HI) exhibits the Peroxide Effect via Br• radical adding to terminal carbon to give the more stable 2° radical intermediate → 1-bromopropane.",
  },
  {
    id: "NC16", s: "Chemistry", unitId: "C16", ch: "Organic Compounds Containing Halogens",
    q: "Which alkyl halide undergoes SN1 reaction FASTEST in aqueous ethanol?",
    o: ["tert-Butyl bromide ((CH₃)₃C–Br)", "Methyl bromide (CH₃–Br)", "Ethyl bromide", "Vinyl chloride"],
    a: 0,
    sol: "SN1 rate depends on carbocation stability (3° > 2° > 1°) and good leaving group (I⁻ > Br⁻ > Cl⁻). tert-Butyl bromide forms a stable 3° carbocation rapidly.",
  },
  {
    id: "NC17", s: "Chemistry", unitId: "C17", ch: "Organic Compounds Containing Oxygen",
    q: "Which test cleanly distinguishes an Aldehyde (e.g., Ethanal) from a Ketone (e.g., Propanone)?",
    o: ["Tollens' reagent (ammoniacal AgNO₃ gives silver mirror with aldehydes)", "2,4-DNP test", "Sodium metal test", "Lassaigne test"],
    a: 0,
    sol: "Both aldehydes and ketones form orange-red 2,4-DNP hydrazones, whereas mild oxidants like Tollens' and Fehling's reagent oxidize only aldehydes (silver mirror / red Cu₂O).",
  },
  {
    id: "NC18", s: "Chemistry", unitId: "C18", ch: "Organic Compounds Containing Nitrogen",
    q: "In aqueous solution, why is (CH₃)₂NH (2° amine) a stronger base than (CH₃)₃N (3° amine)?",
    o: ["Combined balance of +I effect, steric hindrance, and stronger H-bond hydration of 2° ammonium ion", "Nitrogen in 3° amine is sp-hybridised", "3° amine has no lone pair", "Methyl groups are electron withdrawing"],
    a: 0,
    sol: "In aqueous phase, solvation stabilization of R₂NH₂⁺ plus +I effect beats the bulky R₃NH⁺; thus for methylamines in water: (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃.",
  },
  {
    id: "NC19", s: "Chemistry", unitId: "C19", ch: "Biomolecules (Chemistry)",
    q: "Which bond joins two amino acids in a polypeptide chain, and which joins monosaccharides in sucrose?",
    o: ["Peptide bond (–CO–NH–) and Glycosidic bond", "Phosphodiester and Ester bond", "Hydrogen bond and Ionic bond", "Ester bond and Disulphide bond"],
    a: 0,
    sol: "Amino acids condense via amide/peptide linkages (–CO–NH–); monosaccharides link via C–O–C glycosidic linkages.",
  },
  {
    id: "NC20", s: "Chemistry", unitId: "C20", ch: "Principles Related to Practical Chemistry",
    q: "In qualitative inorganic salt analysis, passing H₂S gas in acidic medium (dilute HCl) precipitates Group II cations such as:",
    o: ["Cu²⁺ (black CuS) and Pb²⁺", "Fe³⁺ and Al³⁺", "Zn²⁺ and Mn²⁺", "Ba²⁺ and Ca²⁺"],
    a: 0,
    sol: "Common ion effect from HCl suppresses [S²⁻] so only low-Ksp Group II sulphides (CuS, PbS, Bi₂S₃, CdS, As₂S₃) precipitate.",
  },

  // BIOLOGY B1–B10 (DEEP COVERAGE ACROSS BOTANY & ZOOLOGY)
  {
    id: "NB1", s: "Biology", unitId: "B1", ch: "Diversity in Living World",
    q: "Which feature is UNIQUE to Bryophytes (like Mosses and Marchantia) compared to Pteridophytes?",
    o: ["Dominant haploid gametophyte with sporophyte nutritionally dependent on it", "Vascular tissues (xylem & phloem)", "Double fertilization", "Seeds inside fruits"],
    a: 0,
    sol: "In Bryophytes, the main green plant body is the haploid gametophyte; in Pteridophytes and seed plants, the diploid sporophyte is dominant and vascular.",
  },
  {
    id: "NB1b", s: "Biology", unitId: "B1", ch: "Diversity in Living World",
    q: "In Phylum Cnidaria (Coelenterata) and Phylum Ctenophora, symmetry and tissue level are typically:",
    o: ["Radial symmetry with diploblastic tissue grade", "Bilateral symmetry with coelom", "Asymmetrical cellular level", "Pseudocoelomate triploblastic"],
    a: 0,
    sol: "Porifera have cellular grade; Cnidaria & Ctenophora show tissue level, radial symmetry, and diploblastic organization.",
  },
  {
    id: "NB2", s: "Biology", unitId: "B2", ch: "Structural Organisation in Animals & Plants",
    q: "In a dicot root anatomy, what is the function of Casparian strips in the endodermis?",
    o: ["Regulate apoplastic water & ion entry via suberin barrier into vascular cylinder", "Store starch in mesophyll", "Allow free gaseous exchange in leaves", "Transport sugars downward"],
    a: 0,
    sol: "Waxy suberin bands (Casparian strips) block passive apoplastic flow at the endodermis, forcing water/minerals across selective plasma membranes.",
  },
  {
    id: "NB2b", s: "Biology", unitId: "B2", ch: "Structural Organisation in Animals & Plants",
    q: "Where are intercalated discs specifically found in human tissues?",
    o: ["Cardiac muscle cells (acting as communication junctions / gap junctions)", "Skeletal biceps muscle fibres", "Smooth stomach muscle", "Hyaline cartilage matrix"],
    a: 0,
    sol: "Intercalated discs synchronize heart muscle cells to contract as a coordinated unit (NCERT Class 11 Frog / Structural Organisation).",
  },
  {
    id: "NB3", s: "Biology", unitId: "B3", ch: "Cell Structure and Function",
    q: "During which phase of Meiosis I does crossing over (recombination mediated by recombinase) occur?",
    o: ["Pachytene of Prophase I", "Zygotene of Prophase I", "Metaphase II", "Anaphase I"],
    a: 0,
    sol: "Leptotene (condensation) → Zygotene (synapsis) → Pachytene (crossing over at recombination nodules) → Diplotene (chiasmata) → Diakinesis.",
  },
  {
    id: "NB3b", s: "Biology", unitId: "B3", ch: "Cell Structure and Function",
    q: "According to the Fluid Mosaic Model of Singer & Nicolson, what explains the 'fluid' nature of the plasma membrane?",
    o: ["Quasi-fluid lipid bilayer allowing lateral movement of proteins", "Rigid cellulose wall", "Static triple layer of nucleic acids", "Peptidoglycan cross-links"],
    a: 0,
    sol: "Quasi-fluid phospholipids let integral & peripheral proteins shift laterally, measured as membrane fluidity (vital for secretion & endocytosis).",
  },
  {
    id: "NB4", s: "Biology", unitId: "B4", ch: "Plant Physiology",
    q: "In C₄ plants (such as Maize & Sugarcane), where do initial CO₂ fixation by PEPcase and the Calvin cycle (RuBisCO) take place respectively?",
    o: ["Mesophyll cells (PEPcase) and Bundle sheath cells (RuBisCO)", "Both inside guard cells", "Bundle sheath first, mesophyll second", "Root cortex only"],
    a: 0,
    sol: "Kranz anatomy spatially separates initial C₄ fixation in mesophyll from RuBisCO inside thick-walled bundle sheath cells, virtually eliminating photorespiration.",
  },
  {
    id: "NB4b", s: "Biology", unitId: "B4", ch: "Plant Physiology",
    q: "Which plant growth regulator is known as the 'stress hormone' because it closes stomata during drought and promotes seed dormancy?",
    o: ["Abscisic Acid (ABA)", "Auxin (IAA)", "Gibberellin (GA₃)", "Cytokinin"],
    a: 0,
    sol: "ABA triggers stomatal closure under water stress and counteracts GA during seed germination/dormancy.",
  },
  {
    id: "NB5", s: "Biology", unitId: "B5", ch: "Human Physiology",
    q: "During blood clotting, which enzyme converts soluble fibrinogen into insoluble fibrin threads?",
    o: ["Thrombin (formed from prothrombin via thrombokinase + Ca²⁺)", "Trypsin", "Pepsin", "Amylase"],
    a: 0,
    sol: "Platelets & damaged tissue release thromboplastin → thrombokinase activates prothrombin to thrombin (with Ca²⁺), converting fibrinogen → fibrin mesh.",
  },
  {
    id: "NB5b", s: "Biology", unitId: "B5", ch: "Human Physiology",
    q: "Which region of the human nephron is IMPERMEABLE to water while actively/passively transporting electrolytes (NaCl) outward into medullary interstitium?",
    o: ["Ascending limb of Loop of Henle", "Descending limb of Loop of Henle", "Proximal convoluted tubule (PCT)", "Bowman's capsule"],
    a: 0,
    sol: "Descending limb is water-permeable (concentrates filtrate); Ascending limb is water-impermeable and pumps NaCl out (dilutes filtrate & builds medullary gradient).",
  },
  {
    id: "NB5c", s: "Biology", unitId: "B5", ch: "Human Physiology",
    q: "A shift of the oxygen-haemoglobin dissociation curve to the RIGHT occurs under:",
    o: ["High pCO₂, high H⁺ (low pH), and higher temperature (Bohr effect)", "High pO₂ and low CO₂", "Low temperature in lungs", "Fetal haemoglobin in placenta"],
    a: 0,
    sol: "Active metabolizing tissues produce CO₂, H⁺, and heat, shifting the curve right to promote O₂ unloading from oxyhaemoglobin.",
  },
  {
    id: "NB6", s: "Biology", unitId: "B6", ch: "Reproduction (Plants & Humans)",
    q: "In angiosperms, double fertilization produces two distinct structures: a diploid Zygote (2n) and a triploid Primary Endosperm Nucleus (PEN, 3n). What fuses to form PEN?",
    o: ["One male gamete (n) + two polar nuclei (n + n) in the central cell", "Two male gametes together", "Egg cell + synergid", "Antipodal + nucellus"],
    a: 0,
    sol: "Syngamy (n + n → 2n zygote) + Triple fusion (n male gamete + 2n secondary/polar nuclei → 3n PEN for nourishing embryo).",
  },
  {
    id: "NB6b", s: "Biology", unitId: "B6", ch: "Reproduction (Plants & Humans)",
    q: "The sudden surge of which pituitary hormone around Day 14 triggers ovulation (rupture of Graafian follicle)?",
    o: ["Luteinising Hormone (LH surge)", "Progesterone alone", "Oxytocin", "Prolactin"],
    a: 0,
    sol: "Rising estrogen triggers positive feedback causing the rapid LH surge in mid-cycle, inducing ovulation.",
  },
  {
    id: "NB7", s: "Biology", unitId: "B7", ch: "Genetics and Evolution",
    q: "In the Lac Operon of E. coli, what happens when Lactose (allolactose) enters the cell?",
    o: ["Lactose binds to the repressor protein, inactivating it so RNA polymerase transcribes lacZ, lacY, lacA", "Lactose activates the repressor to block operator", "Glucose stimulates lacY directly", "Operator is deleted"],
    a: 0,
    sol: "Inducer lactose binds repressor → conformational change prevents operator binding → RNA polymerase transcribes β-galactosidase (lacZ), permease (lacY), transacetylase (lacA).",
  },
  {
    id: "NB7b", s: "Biology", unitId: "B7", ch: "Genetics and Evolution",
    q: "Colour blindness is an X-linked recessive trait. A carrier mother (X^C X^c) and a normal-vision father (X^C Y) have a son. What is the probability their SON is colour-blind?",
    o: ["50%", "0%", "25%", "100%"],
    a: 0,
    sol: "Sons inherit Y from father and either X^C (50% normal) or X^c (50% colour-blind) from their carrier mother.",
  },
  {
    id: "NB8", s: "Biology", unitId: "B8", ch: "Biology and Human Welfare",
    q: "Which microbe is used in commercial production of Citric Acid, and which immunosuppressant molecule comes from Trichoderma polysporum?",
    o: ["Aspergillus niger (citric acid) and Cyclosporin A (immunosuppressant)", "Saccharomyces cerevisiae and Streptokinase", "Acetobacter aceti and Statins", "Lactobacillus and Penicillin"],
    a: 0,
    sol: "Aspergillus niger → Citric acid; Trichoderma polysporum → Cyclosporin A (organ transplant immunosuppressant); Monascus purpureus → Statins.",
  },
  {
    id: "NB9", s: "Biology", unitId: "B9", ch: "Biotechnology and Its Applications",
    q: "In recombinant DNA cloning using pBR322 vector, why is 'insertional inactivation' of the β-galactosidase gene preferred over simple two-antibiotic plating?",
    o: ["White colonies (recombinant) vs blue colonies (non-recombinant) distinguish inserts in a single chromogenic plate step", "It eliminates need for restriction enzymes", "It doubles plasmid size", "White colonies cannot survive"],
    a: 0,
    sol: "Inserting foreign DNA inside lacZ disrupts β-galactosidase synthesis, preventing blue pigment formation from X-gal (white = recombinant, blue = non-recombinant).",
  },
  {
    id: "NB9b", s: "Biology", unitId: "B9", ch: "Biotechnology and Its Applications",
    q: "In Bt cotton, why does the Cry toxin produced by Bacillus thuringiensis kill bollworm larvae WITHOUT harming the bacterium itself?",
    o: ["It is produced as an inactive protoxin and dissolves/cleaves to active toxin only in the ALKALINE gut of the insect", "Bacteria digest the toxin immediately", "Bacterium lacks water", "Insect has acidic stomach pH 1"],
    a: 0,
    sol: "Alkaline insect midgut solubilizes inactive Cry crystals and activates toxin that binds midgut epithelial cells, creating pores and lysis.",
  },
  {
    id: "NB10", s: "Biology", unitId: "B10", ch: "Ecology and Environment",
    q: "According to David Tilman's long-term ecosystem plots and Paul Ehrlich's 'Rivet Popper Hypothesis', what happens when species diversity increases?",
    o: ["Year-to-year biomass productivity becomes MORE stable and ecosystem resistance improves", "Productivity drops sharply", "Only invasive weeds survive", "Food webs collapse"],
    a: 0,
    sol: "Tilman showed richer biodiversity exhibits less year-to-year variation in total biomass and higher resistance to seasonal disturbance.",
  },
];

/**
 * PARAMETRIC DEEP GENERATORS (Fresh numerical / genetics / kinetics problems across runs)
 */
const PARAMETRIC_NEET_GENERATORS = [
  (rng, idx) => {
    const u = ri(rng, 2, 5) * 10;
    const g = 10;
    const maxH = (u * u) / (2 * g);
    return buildNumericMcq(rng, {
      id: `NP-G1-${idx}`, s: "Physics", unitId: "P2", ch: "Kinematics",
      q: `A ball is thrown vertically upward with speed ${u} m/s (g = 10 m/s²). What maximum height does it reach?`,
      ansStr: `${maxH} m`,
      distStrs: [`${maxH * 2} m`, `${u * 2} m`, `${Math.round(maxH / 2)} m`],
      sol: `At peak v = 0. Using v² = u² − 2gH ⇒ H = u²/(2g) = ${u * u}/20 = ${maxH} m.`,
    });
  },
  (rng, idx) => {
    const r = ri(rng, 2, 8);
    const eq = r / 2;
    return buildNumericMcq(rng, {
      id: `NP-G2-${idx}`, s: "Physics", unitId: "P12", ch: "Current Electricity",
      q: `Two identical resistors of ${r} Ω each are connected in parallel, and this combination is connected in series with another ${r} Ω resistor. Total equivalent resistance is:`,
      ansStr: `${r + eq} Ω`,
      distStrs: [`${r * 3} Ω`, `${eq} Ω`, `${r * 2} Ω`],
      sol: `Parallel pair = ${r}/2 = ${eq} Ω. Adding series ${r} Ω gives ${r + eq} Ω.`,
    });
  },
  (rng, idx) => {
    const tHigh = pick(rng, [600, 800, 900]);
    const tLow = pick(rng, [300, 400]);
    const eff = Math.round((1 - tLow / tHigh) * 100);
    return buildNumericMcq(rng, {
      id: `NP-G3-${idx}`, s: "Physics", unitId: "P8", ch: "Thermodynamics",
      q: `A Carnot engine operates between a source at ${tHigh} K and a sink at ${tLow} K. Its theoretical maximum efficiency is:`,
      ansStr: `${eff}%`,
      distStrs: [`${100 - eff}%`, `${Math.round((tLow / tHigh) * 100)}%`, `85%`],
      sol: `η = (1 − T_sink/T_source) × 100% = (1 − ${tLow}/${tHigh}) × 100% = ${eff}%.`,
    });
  },
  (rng, idx) => {
    const half = ri(rng, 2, 6);
    const nSteps = ri(rng, 2, 4);
    const totalT = half * nSteps;
    const frac = 1 << nSteps;
    return buildNumericMcq(rng, {
      id: `NP-G4-${idx}`, s: "Physics", unitId: "P18", ch: "Atoms and Nuclei",
      q: `A radioactive sample has half-life ${half} days. What fraction of active nuclei remains undecayed after ${totalT} days?`,
      ansStr: `1/${frac}`,
      distStrs: [`1/${frac / 2}`, `1/${frac * 2}`, `${nSteps}/${frac}`],
      sol: `Number of half-lives n = ${totalT}/${half} = ${nSteps}. Remaining fraction = (1/2)^${nSteps} = 1/${frac}.`,
    });
  },
  (rng, idx) => {
    const exp = ri(rng, 1, 4);
    return buildNumericMcq(rng, {
      id: `NC-G1-${idx}`, s: "Chemistry", unitId: "C6", ch: "Equilibrium (Chemical & Ionic)",
      q: `Calculate the pH of a 10⁻${exp} M aqueous HCl solution at 298 K (complete ionisation):`,
      ansStr: `${exp}`,
      distStrs: [`${14 - exp}`, `${exp + 2}`, `${Math.max(1, exp - 1)}`],
      sol: `[H⁺] = 10⁻${exp} M ⇒ pH = −log₁₀(10⁻${exp}) = ${exp}.`,
    });
  },
  (rng, idx) => {
    const mol = ri(rng, 2, 5) * 0.5;
    const volMl = pick(rng, [250, 500, 1000]);
    const M = Number((mol / (volMl / 1000)).toFixed(2));
    return buildNumericMcq(rng, {
      id: `NC-G2-${idx}`, s: "Chemistry", unitId: "C5", ch: "Solutions",
      q: `${mol} mol of NaOH is dissolved in water to prepare ${volMl} mL of solution. The Molarity (M) is:`,
      ansStr: `${M} M`,
      distStrs: [`${(M * 2).toFixed(2)} M`, `${(M / 2).toFixed(2)} M`, `${mol} M`],
      sol: `Molarity = moles / volume(L) = ${mol} / (${volMl}/1000) = ${M} M.`,
    });
  },
  (rng, idx) => {
    const aPct = ri(rng, 18, 34);
    const gPct = 50 - aPct;
    return buildNumericMcq(rng, {
      id: `NB-G1-${idx}`, s: "Biology", unitId: "B7", ch: "Genetics and Evolution",
      q: `By Chargaff's Rule, if a double-stranded DNA molecule contains ${aPct}% Adenine (A), what percentage of Cytosine (C) does it contain?`,
      ansStr: `${gPct}%`,
      distStrs: [`${aPct}%`, `${100 - aPct}%`, `${2 * aPct}%`],
      sol: `In dsDNA, A = T = ${aPct}% (total A+T = ${2 * aPct}%). Remaining ${100 - 2 * aPct}% is split equally between G and C ⇒ C = ${gPct}%.`,
    });
  },
  (rng, idx) => {
    const prodEnergy = pick(rng, [10000, 20000, 50000]);
    const secCons = prodEnergy / 100;
    return buildNumericMcq(rng, {
      id: `NB-G2-${idx}`, s: "Biology", unitId: "B10", ch: "Ecology and Environment",
      q: `In a grazing food chain (Plants → Herbivore → Carnivore), if green plants trap ${prodEnergy} J of NPP energy, how much energy reaches the Secondary Consumer (Carnivore) by Lindeman's 10% Law?`,
      ansStr: `${secCons} J`,
      distStrs: [`${prodEnergy / 10} J`, `${prodEnergy / 1000} J`, `${prodEnergy} J`],
      sol: `Herbivore receives 10% = ${prodEnergy / 10} J; Carnivore (secondary consumer) receives 10% of that = ${secCons} J.`,
    });
  },
  (rng, idx) => {
    const qVal = pick(rng, [0.2, 0.3, 0.4]);
    const pVal = Number((1 - qVal).toFixed(1));
    const hetPct = Math.round(2 * pVal * qVal * 100);
    return buildNumericMcq(rng, {
      id: `NB-G3-${idx}`, s: "Biology", unitId: "B7", ch: "Genetics and Evolution",
      q: `In a Hardy–Weinberg equilibrium population, if recessive allele frequency q = ${qVal} (so p = ${pVal}), what percentage of individuals are heterozygous carriers (2pq)?`,
      ansStr: `${hetPct}%`,
      distStrs: [`${Math.round(qVal * qVal * 100)}%`, `${Math.round(pVal * pVal * 100)}%`, `${Math.round(qVal * 100)}%`],
      sol: `p + q = 1 ⇒ p = ${pVal}. Heterozygotes = 2pq = 2 × ${pVal} × ${qVal} = ${(2 * pVal * qVal).toFixed(2)} = ${hetPct}%.`,
    });
  },
];

/**
 * Generate a test of `count` questions filtered by Subject / Unit / Deterministic Seed
 */
export function buildNeetPracticeTest({
  subject = "All",
  unitId = "ALL",
  count = 20,
  seed = Date.now(),
  padSameSubject = true,
} = {}) {
  const rng = createNeetRng(seed);

  const customMapped = (CUSTOM_NEET_QUESTIONS || []).map((q, idx) => ({
    id: q.id || `NCUST-${idx + 1}`,
    ...q,
    kind: "Teacher Custom Bank",
  }));

  const parametricBatch = [];
  for (let i = 0; i < 36; i += 1) {
    const gen = PARAMETRIC_NEET_GENERATORS[i % PARAMETRIC_NEET_GENERATORS.length];
    parametricBatch.push(gen(rng, i + 1));
  }

  const combined = [...STATIC_NEET_BANK, ...parametricBatch, ...customMapped].map(
    (q) => ({
      kind: q.kind || "NCERT Conceptual Practice",
      ...q,
    })
  );

  const exactPool = combined.filter((q) => {
    if (subject !== "All" && q.s !== subject) return false;
    if (unitId !== "ALL" && q.unitId !== unitId) return false;
    return true;
  });

  const orderedExact = shuf(rng, exactPool);
  const selected = orderedExact.slice(0, count);

  if (padSameSubject && selected.length < count) {
    const selectedIds = new Set(selected.map((x) => x.id));
    const targetSub = unitId !== "ALL" && UNIT_MAP[unitId] ? UNIT_MAP[unitId].s : subject;
    const extraPool = shuf(
      rng,
      combined.filter(
        (q) =>
          !selectedIds.has(q.id) &&
          (targetSub === "All" || q.s === targetSub)
      )
    );
    for (const q of extraPool) {
      if (selected.length >= count) break;
      selected.push({ ...q, kind: `${q.kind} · Related ${q.s}` });
    }
  }

  return {
    questions: selected,
    matchedExactUnitCount: exactPool.length,
    subjectBreakdown: {
      Physics: selected.filter((x) => x.s === "Physics").length,
      Chemistry: selected.filter((x) => x.s === "Chemistry").length,
      Biology: selected.filter((x) => x.s === "Biology").length,
    },
  };
}

/**
 * 50 DISTINCT DAILY PRACTICE TESTS (Set #1 to Set #50)
 * Children can take 1 test per day for 50 days OR generate unlimited topic-wise / mixed custom tests!
 */
export const NEET_50_TESTS = Array.from({ length: 50 }, (_, idx) => {
  const day = idx + 1;
  const unit = NEET_UNITS[idx]; // Cycles neatly across all 50 official NMC Units (P1..P20, C1..C20, B1..B10)
  const isMixedDay = day % 2 === 0;
  return {
    testNumber: day,
    seed: 20261200 + day * 7919,
    modeType: isMixedDay ? "Mixed Daily NEET Practice" : "Topic-Focused + Mixed Reinforcement",
    focusUnit: unit,
    subject: isMixedDay ? "All" : unit.s,
    title: isMixedDay
      ? `Daily Test #${day}: Mixed NEET UG Practice (Physics + Chemistry + Biology)`
      : `Daily Test #${day}: ${unit.s} — ${unit.name}`,
    recommendedCount: 20,
  };
});
