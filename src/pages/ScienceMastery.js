import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CUSTOM_SCIENCE_QUESTIONS } from "../data/customQuestions";
import "./ScienceMastery.css";

/* ===== DATA: [class, subject, chapter, topic, difficulty, question, options, correctIndex, explanation] ===== */
const BOARDS = [
  "CBSE",
  "ICSE/CISCE",
  "Telangana State Board",
  "Andhra Pradesh State Board",
  "Other State Boards",
];

const QB = [
  [10, "P", "Electricity", "Ohm's law", 1, "The SI unit of electrical resistance is", ["Ampere", "Volt", "Ohm", "Watt"], 2, "Resistance is measured in ohms (Ω); 1 Ω = 1 V/A."],
  [10, "P", "Electricity", "Ohm's law", 2, "A 4 Ω resistor is connected to a 12 V battery. The current through it is", ["0.33 A", "3 A", "8 A", "48 A"], 1, "I = V/R = 12 V ÷ 4 Ω = 3 A."],
  [10, "P", "Electricity", "Series and parallel circuits", 2, "Three 2 Ω resistors are joined in series. The equivalent resistance is", ["2/3 Ω", "2 Ω", "6 Ω", "8 Ω"], 2, "In series, R = R₁ + R₂ + R₃ = 2 + 2 + 2 = 6 Ω."],
  [10, "P", "Electricity", "Series and parallel circuits", 3, "Two 6 Ω resistors are connected in parallel. The equivalent resistance is", ["12 Ω", "6 Ω", "3 Ω", "1.5 Ω"], 2, "1/R = 1/6 + 1/6 = 1/3, so R = 3 Ω. A parallel combination is always smaller than the smallest resistor."],
  [10, "P", "Electricity", "Electric power", 3, "1 kWh of electrical energy equals", ["3.6 × 10³ J", "3.6 × 10⁶ J", "1 × 10³ J", "6 × 10⁴ J"], 1, "1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J."],
  [10, "P", "Light", "Refraction", 2, "When a ray of light passes from air into glass, it", ["bends towards the normal", "bends away from the normal", "goes straight", "is totally reflected"], 0, "Glass is optically denser, so light slows down and bends towards the normal."],
  [10, "P", "Light", "Spherical mirrors", 2, "A concave mirror has radius of curvature 20 cm. Its focal length is", ["5 cm", "10 cm", "20 cm", "40 cm"], 1, "f = R/2 = 20/2 = 10 cm."],
  [9, "P", "Motion", "Speed and velocity", 1, "A car covers 60 km in 2 hours at uniform speed. Its speed is", ["30 km/h", "60 km/h", "120 km/h", "2 km/h"], 0, "Speed = distance ÷ time = 60 ÷ 2 = 30 km/h."],
  [9, "P", "Laws of Motion", "Newton's first law", 1, "Newton's first law of motion is also called the law of", ["acceleration", "inertia", "action and reaction", "gravitation"], 1, "An object stays at rest or in uniform motion unless a net force acts on it. This tendency is inertia."],
  [9, "P", "Gravitation", "Acceleration due to gravity", 2, "Near Earth's surface, the acceleration due to gravity is about", ["9.8 m/s", "9.8 m/s²", "98 m/s²", "6.7 m/s²"], 1, "g ≈ 9.8 m/s². Acceleration has units of m/s², not m/s."],
  [9, "P", "Work and Energy", "Work", 2, "A force of 10 N moves an object 5 m in the direction of the force. The work done is", ["2 J", "15 J", "50 J", "50 N"], 2, "W = F × s = 10 × 5 = 50 J (work is measured in joules)."],
  [7, "P", "Heat", "Transfer of heat", 1, "Heat travels through a metal spoon by", ["conduction", "convection", "radiation", "evaporation"], 0, "In solids, heat passes from particle to particle without the particles moving along: conduction."],
  [10, "C", "Acids, Bases and Salts", "pH scale", 1, "The pH of a neutral solution at 25 °C is", ["0", "7", "10", "14"], 1, "pH 7 is neutral; below 7 is acidic and above 7 is basic."],
  [10, "C", "Acids, Bases and Salts", "Indicators", 1, "Which of these turns blue litmus red?", ["Lemon juice", "Soap solution", "Distilled water", "Baking soda solution"], 0, "Acids turn blue litmus red. Lemon juice contains citric acid."],
  [10, "C", "Acids, Bases and Salts", "Common salts", 2, "The chemical formula of baking soda is", ["Na₂CO₃", "NaHCO₃", "NaOH", "NaCl"], 1, "Baking soda is sodium hydrogencarbonate, NaHCO₃. Na₂CO₃ is washing soda."],
  [10, "C", "Chemical Reactions and Equations", "Balancing equations", 2, "When H₂ + O₂ → H₂O is balanced, the coefficients are", ["1, 1, 1", "2, 1, 2", "1, 2, 1", "2, 2, 1"], 1, "2H₂ + O₂ → 2H₂O has 4 H and 2 O atoms on each side."],
  [10, "C", "Metals and Non-metals", "Reactivity series", 2, "Which is the most reactive metal here?", ["Copper", "Iron", "Zinc", "Sodium"], 3, "Reactivity order: Na > Zn > Fe > Cu."],
  [10, "C", "Carbon and its Compounds", "Functional groups", 2, "The functional group present in ethanol is", ["–COOH", "–CHO", "–OH", "–Cl"], 2, "Ethanol (C₂H₅OH) is an alcohol, with the –OH group."],
  [9, "C", "Structure of the Atom", "Atomic number", 1, "The atomic number of an element equals the number of its", ["neutrons", "protons", "nucleons", "molecules"], 1, "Atomic number Z = number of protons. Mass number = protons + neutrons."],
  [9, "C", "Structure of the Atom", "Electronic configuration", 2, "Magnesium has atomic number 12. How many electrons are in its outermost shell?", ["1", "2", "8", "12"], 1, "Configuration is 2, 8, 2, so the outermost shell has 2 electrons."],
  [9, "C", "Matter in Our Surroundings", "Change of state", 2, "The change of a solid directly into a gas is called", ["melting", "sublimation", "evaporation", "condensation"], 1, "Camphor and naphthalene sublimate: solid to gas without becoming liquid."],
  [8, "C", "Physical and Chemical Changes", "Chemical change", 1, "Which of these is a chemical change?", ["Melting of ice", "Rusting of iron", "Dissolving sugar in water", "Cutting paper"], 1, "Rusting forms a new substance, iron oxide, so it is a chemical change."],
  [10, "B", "Life Processes", "Photosynthesis", 1, "Which gas is released during photosynthesis?", ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], 0, "Oxygen is released as a by-product when water molecules are split in the light reactions. Carbon dioxide is absorbed, not released."],
  [10, "B", "Life Processes", "Transportation", 1, "Blood vessels that carry blood away from the heart are", ["veins", "capillaries", "arteries", "nephrons"], 2, "Arteries carry blood away from the heart; veins bring it back."],
  [10, "B", "Life Processes", "Excretion", 1, "The structural and functional unit of the kidney is the", ["neuron", "nephron", "alveolus", "villus"], 1, "Each kidney has about a million nephrons that filter blood."],
  [10, "B", "Control and Coordination", "Plant hormones", 2, "Which plant hormone promotes cell elongation?", ["Auxin", "Abscisic acid", "Ethylene", "Cytokinin"], 0, "Auxin promotes cell elongation, which makes shoots bend towards light."],
  [10, "B", "Heredity and Evolution", "Mendel's laws", 2, "The phenotypic ratio in the F₂ generation of a monohybrid cross is", ["1 : 1", "3 : 1", "9 : 3 : 3 : 1", "1 : 2 : 1"], 1, "Monohybrid F₂ phenotypes appear 3 dominant : 1 recessive. (1 : 2 : 1 is the genotype ratio.)"],
  [10, "B", "How do Organisms Reproduce?", "Asexual reproduction", 2, "Amoeba reproduces by", ["budding", "spore formation", "binary fission", "fragmentation"], 2, "Amoeba divides into two daughter cells: binary fission."],
  [9, "B", "The Fundamental Unit of Life", "Cell organelles", 1, 'The "powerhouse of the cell" is the', ["ribosome", "mitochondrion", "Golgi apparatus", "nucleus"], 1, "Mitochondria release energy from food during respiration."],
  [9, "B", "The Fundamental Unit of Life", "Plant and animal cells", 1, "Which structure is absent in animal cells?", ["Cell membrane", "Cytoplasm", "Cell wall", "Nucleus"], 2, "Only plant cells (and fungi, bacteria) have a cell wall."],
  [8, "B", "Microorganisms", "Useful microbes", 1, "Milk is changed into curd by", ["Lactobacillus", "Rhizobium", "Amoeba", "Yeast"], 0, "Lactobacillus bacteria turn lactose into lactic acid, which sets the milk."],
  [6, "B", "Ecosystems", "Food chains", 1, "In a food chain, the producers are", ["green plants", "herbivores", "carnivores", "decomposers"], 0, "Green plants make their own food by photosynthesis."],

  /* ===== CLASSES 3–8 ADDITIONAL COVERAGE ===== */
  [3, "P", "Light, Sound and Force", "Sources of light", 1, "Which of these is a luminous object?", ["Moon", "Sun", "Wooden table", "Mirror"], 1, "Luminous objects give out their own light. The Sun emits its own light, whereas the Moon reflects sunlight."],
  [3, "C", "States of Matter", "Solids, liquids and gases", 1, "Which state of matter has a fixed volume but takes the shape of its container?", ["Solid", "Liquid", "Gas", "Plasma"], 1, "Liquids have a definite volume but flow to take the shape of their container."],
  [3, "B", "Living and Non-living Things", "Plants", 1, "Which part of a plant absorbs water and minerals from the soil?", ["Leaf", "Stem", "Root", "Flower"], 2, "Roots anchor the plant and absorb water and dissolved minerals from the soil."],
  [4, "P", "Force, Work and Energy", "Gravity and friction", 1, "Why does a rolling ball eventually stop on the floor?", ["Because of friction", "Because it gains mass", "Because of magnetism", "Because of evaporation"], 0, "Friction opposes the relative motion between surfaces in contact and slows down moving objects."],
  [4, "C", "Materials and Solutions", "Soluble substances", 1, "Which of the following dissolves completely in water?", ["Sand", "Chalk powder", "Common salt", "Sawdust"], 2, "Common salt (sodium chloride) is soluble in water and forms a clear solution."],
  [4, "B", "Human Body and Nutrition", "Digestive system", 1, "Where does digestion of food begin in humans?", ["Stomach", "Mouth", "Small intestine", "Large intestine"], 1, "Teeth chew food and salivary amylase in saliva starts breaking down starch right in the mouth."],
  [5, "P", "Simple Machines", "Levers and pulleys", 1, "A pair of scissors is an example of a", ["wedge only", "lever", "inclined plane", "screw"], 1, "Scissors act as a double first-class lever with the fulcrum (pivot) between effort and load."],
  [5, "C", "Air and Water", "Composition of air", 1, "Which gas makes up the largest percentage (about 78%) of Earth's atmosphere?", ["Oxygen", "Carbon dioxide", "Nitrogen", "Argon"], 2, "Dry air contains approximately 78% nitrogen, 21% oxygen, and 1% other gases."],
  [5, "B", "Human Skeleton & Nervous System", "Skeletal system", 1, "How many bones are present in an adult human skeleton?", ["106", "206", "256", "306"], 1, "An adult human body has 206 bones forming the internal framework."],
  [6, "P", "Motion and Measurement", "SI units", 1, "The SI unit of length is", ["Centimetre", "Kilometre", "Metre", "Millimetre"], 2, "Metre (m) is the standard SI base unit for length."],
  [6, "C", "Separation of Substances", "Separation methods", 1, "Tea leaves are separated from prepared tea using", ["filtration", "magnetism", "winnowing", "sublimation"], 0, "A strainer acts as a filter, retaining solid tea leaves while letting liquid tea pass through."],
  [7, "C", "Acids, Bases and Salts", "Natural indicators", 1, "Turmeric paste turns which colour in a basic (soap) solution?", ["Blue", "Green", "Reddish-brown", "Colourless"], 2, "Turmeric is a natural indicator that stays yellow in neutral/acidic media and turns reddish-brown in bases."],
  [7, "B", "Nutrition in Plants & Animals", "Modes of nutrition", 1, "Amarbel (Cuscuta) obtains food from a host plant. It is a", ["saprotroph", "autotroph", "parasite", "symbiotic alga"], 2, "Cuscuta lacks chlorophyll and derives ready-made food from the host plant as a parasite."],
  [8, "P", "Force and Pressure", "Pressure", 2, "The SI unit of pressure (N/m²) is called", ["Joule", "Newton", "Pascal", "Watt"], 2, "Pressure = Force ÷ Area; 1 N/m² = 1 Pascal (Pa)."],

  /* ===== CLASS 11 PHYSICS ===== */
  [11, "P", "Units and Measurements", "Dimensional analysis", 2, "The dimensional formula of force is", ["[M¹ L¹ T⁻¹]", "[M¹ L¹ T⁻²]", "[M¹ L² T⁻²]", "[M⁰ L¹ T⁻²]"], 1, "Force = mass × acceleration = [M] × [L T⁻²] = [M¹ L¹ T⁻²]."],
  [11, "P", "Kinematics", "Equations of motion", 2, "A stone dropped from rest falls freely under gravity (g = 10 m/s²). Its speed after 3 s is", ["10 m/s", "20 m/s", "30 m/s", "45 m/s"], 2, "v = u + gt = 0 + 10 × 3 = 30 m/s."],
  [11, "P", "Laws of Motion", "Impulse and momentum", 2, "The area under a Force–Time graph represents", ["work done", "impulse", "kinetic energy", "power"], 1, "Impulse J = ∫ F dt, which equals the change in linear momentum."],
  [11, "P", "Work, Energy and Power", "Conservation of energy", 3, "If the velocity of a moving body is doubled, its kinetic energy becomes", ["half", "twice", "four times", "eight times"], 2, "KE = ½mv². Replacing v by 2v gives ½m(4v²) = 4 KE."],
  [11, "P", "Gravitation", "Escape velocity", 3, "The escape velocity from Earth's surface is approximately", ["7.9 km/s", "9.8 km/s", "11.2 km/s", "22.4 km/s"], 2, "vₑ = √(2gR) ≈ 11.2 km/s for Earth."],
  [11, "P", "Thermodynamics", "First law of thermodynamics", 2, "The first law of thermodynamics is a statement of conservation of", ["mass", "linear momentum", "energy", "entropy"], 2, "ΔQ = ΔU + ΔW expresses conservation of energy for a thermodynamic system."],
  [11, "P", "Oscillations and Waves", "Simple pendulum", 3, "What happens to the time period of a simple pendulum if its length is quadrupled?", ["Halved", "Doubled", "Quadrupled", "Unchanged"], 1, "T = 2π√(L/g). Replacing L with 4L multiplies T by √4 = 2."],

  /* ===== CLASS 11 CHEMISTRY ===== */
  [11, "C", "Some Basic Concepts of Chemistry", "Mole concept", 2, "One mole of any substance contains how many elementary entities (Avogadro's number)?", ["6.022 × 10²¹", "6.022 × 10²²", "6.022 × 10²³", "1.602 × 10⁻¹⁹"], 2, "Avogadro's constant Nₐ = 6.022 × 10²³ mol⁻¹."],
  [11, "C", "Structure of Atom", "Quantum numbers", 2, "Which quantum number determines the shape of an atomic orbital?", ["Principal (n)", "Azimuthal (l)", "Magnetic (mₗ)", "Spin (mₛ)"], 1, "The azimuthal (orbital angular momentum) quantum number l defines subshell shape (s, p, d, f)."],
  [11, "C", "Classification of Elements", "Periodic trends", 2, "Which element has the highest electronegativity on the Pauling scale?", ["Oxygen", "Chlorine", "Nitrogen", "Fluorine"], 3, "Fluorine (χ = 3.98) is the most electronegative element in the periodic table."],
  [11, "C", "Chemical Bonding", "VSEPR theory", 3, "What is the molecular geometry of CH₄ (methane)?", ["Linear", "Trigonal planar", "Tetrahedral", "Square planar"], 2, "Carbon in CH₄ has sp³ hybridisation with 4 bond pairs and 0 lone pairs -> tetrahedral (109.5°)."],
  [11, "C", "Equilibrium", "Le Chatelier's principle", 3, "For an exothermic reaction at equilibrium, increasing temperature shifts the equilibrium", ["towards products", "towards reactants", "with no change", "to increase K_c"], 1, "By Le Chatelier's principle, raising temperature favours the endothermic (reverse) direction."],
  [11, "C", "Redox Reactions", "Oxidation number", 2, "What is the oxidation state of Mn in KMnO₄?", ["+4", "+5", "+6", "+7"], 3, "+1 + x + 4(-2) = 0 ⇒ x = +7."],
  [11, "C", "Organic Chemistry – Basic Principles", "Hybridisation", 2, "The hybridisation of carbon in ethyne (C₂H₂) is", ["sp", "sp²", "sp³", "sp³d"], 0, "Triple-bonded carbon has two sigma bonds and two pi bonds -> sp hybridised (linear)."],

  /* ===== CLASS 11 BIOLOGY ===== */
  [11, "B", "Biological Classification", "Five kingdom classification", 1, "Five Kingdom Classification was proposed by", ["Carolus Linnaeus", "R. H. Whittaker", "Ernst Haeckel", "Charles Darwin"], 1, "R. H. Whittaker (1969) proposed Monera, Protista, Fungi, Plantae, and Animalia."],
  [11, "B", "Cell Cycle and Cell Division", "Mitosis and meiosis", 2, "Crossing over takes place during which stage of meiosis I?", ["Leptotene", "Zygotene", "Pachytene", "Diakinesis"], 2, "Crossing over (exchange of genetic material between non-sister chromatids) occurs at pachytene."],
  [11, "B", "Biomolecules", "Enzymes", 2, "Enzymes speed up biochemical reactions by", ["raising activation energy", "lowering activation energy", "changing ΔG of reaction", "increasing equilibrium constant"], 1, "Enzymes act as biocatalysts by lowering the activation energy barrier."],
  [11, "B", "Photosynthesis in Higher Plants", "Calvin cycle", 2, "The primary CO₂ acceptor in C₃ plants is", ["PEP (3C)", "RuBP (5C)", "OAA (4C)", "PGA (3C)"], 1, "RuBisCO catalyses carboxylation of 5-carbon ribulose-1,5-bisphosphate (RuBP) in C₃ plants."],
  [11, "B", "Respiration in Plants", "Glycolysis", 2, "Where does glycolysis take place in a eukaryotic cell?", ["Mitochondrial matrix", "Cytoplasm", "Chloroplast stroma", "Inner mitochondrial membrane"], 1, "Glycolysis (EMP pathway) occurs in the cytoplasm without requiring oxygen."],
  [11, "B", "Body Fluids and Circulation", "Human heart", 1, "Which structure is known as the pacemaker of the human heart?", ["AV node", "SA node", "Bundle of His", "Purkinje fibres"], 1, "The sinoatrial (SA) node generates the maximum rhythmic action potentials (~70–75/min)."],

  /* ===== CLASS 12 PHYSICS ===== */
  [12, "P", "Electric Charges and Fields", "Gauss's law", 2, "The SI unit of electric flux is", ["N·m²/C", "N/C", "V/m", "C/m²"], 0, "Electric flux Φ = E·A, so its SI unit is (N/C)·m² = N·m²/C (or V·m)."],
  [12, "P", "Electrostatic Potential and Capacitance", "Capacitors", 3, "Three capacitors of 3 μF each are connected in series. The equivalent capacitance is", ["1 μF", "3 μF", "6 μF", "9 μF"], 0, "1/C = 1/3 + 1/3 + 1/3 = 1 ⇒ C = 1 μF."],
  [12, "P", "Current Electricity", "Wheatstone bridge", 2, "A balanced Wheatstone bridge satisfies the condition", ["P/Q = R/S", "P·Q = R·S", "P + Q = R + S", "P - Q = R - S"], 0, "Zero galvanometer current occurs when the ratio of resistances balances: P/Q = R/S."],
  [12, "P", "Electromagnetic Induction", "Lenz's law", 2, "Lenz's law is a direct consequence of the law of conservation of", ["charge", "mass", "energy", "angular momentum"], 2, "Induced current opposes its cause, requiring mechanical work that converts into electrical energy."],
  [12, "P", "Wave Optics", "Interference", 3, "Young's double-slit experiment demonstrates the", ["particle nature of light", "wave nature of light", "photoelectric effect", "Compton scattering"], 1, "Interference fringes in YDSE require superposition of coherent waves."],
  [12, "P", "Dual Nature of Radiation and Matter", "Photoelectric effect", 2, "In the photoelectric effect, the maximum kinetic energy of emitted photoelectrons depends linearly on the", ["intensity of light", "frequency of incident light", "area of emitter plate", "time of illumination"], 1, "By Einstein's equation, K_max = hν - φ₀, which depends on frequency ν (> ν₀)."],
  [12, "P", "Semiconductor Electronics", "Logic gates", 2, "Which logic gate gives a HIGH (1) output only when ALL its inputs are HIGH (1)?", ["OR", "AND", "NOR", "XOR"], 1, "An AND gate outputs 1 if and only if all inputs are 1 (Y = A·B)."],

  /* ===== CLASS 12 CHEMISTRY ===== */
  [12, "C", "Solutions", "Colligative properties", 2, "Which of the following is NOT a colligative property?", ["Relative lowering of vapour pressure", "Elevation in boiling point", "Optical activity", "Osmotic pressure"], 2, "Colligative properties depend only on solute particle number, not optical rotation."],
  [12, "C", "Electrochemistry", "Kohlrausch law & Nernst equation", 2, "At 298 K, the Nernst equation factor (2.303 RT / F) equals approximately", ["0.0295 V", "0.0591 V", "0.118 V", "1.059 V"], 1, "(2.303 × 8.314 × 298) / 96500 ≈ 0.0591 V."],
  [12, "C", "Chemical Kinetics", "Order and half-life", 3, "The half-life (t₁/₂) of a first-order reaction", ["is directly proportional to initial concentration [R]₀", "is independent of initial concentration [R]₀", "is inversely proportional to [R]₀", "increases with catalyst addition"], 1, "For a first-order reaction, t₁/₂ = 0.693 / k, completely independent of [R]₀."],
  [12, "C", "Coordination Compounds", "Werner's theory & IUPAC", 2, "What is the coordination number of Co in [Co(NH₃)₆]Cl₃?", ["3", "4", "6", "9"], 2, "Six monodentate NH₃ ligands are directly coordinated to Co -> coordination number 6."],
  [12, "C", "Aldehydes, Ketones and Carboxylic Acids", "Tests for aldehydes", 2, "Which reagent distinguishes aldehydes from ketones by forming a silver mirror?", ["Lucas reagent", "Tollens' reagent", "Hinsberg reagent", "Grignard reagent"], 1, "Tollens' reagent (ammoniacal AgNO₃) oxidises aldehydes to carboxylate ions, depositing metallic silver."],
  [12, "C", "Biomolecules", "Vitamins & nucleic acids", 2, "Which nitrogenous base is present in RNA instead of thymine?", ["Adenine", "Guanine", "Cytosine", "Uracil"], 3, "RNA contains A, G, C, and Uracil (U) instead of Thymine (T)."],

  /* ===== CLASS 12 BIOLOGY ===== */
  [12, "B", "Sexual Reproduction in Flowering Plants", "Pollination & fertilisation", 2, "Double fertilisation is a unique characteristic feature of", ["bryophytes", "pteridophytes", "gymnosperms", "angiosperms"], 3, "In angiosperms, one male gamete fuses with the egg (syngamy) and the other with polar nuclei (triple fusion)."],
  [12, "B", "Principles of Inheritance and Variation", "Genetic disorders", 2, "Turner's syndrome in humans is characterised by which chromosomal complement?", ["45, XO", "47, XXY", "47, +21", "44 + XYY"], 0, "Turner's syndrome results from monosomy of the X chromosome (45 with XO)."],
  [12, "B", "Molecular Basis of Inheritance", "Genetic code & DNA replication", 2, "The start codon on mRNA that codes for methionine is", ["UAA", "UAG", "AUG", "UGA"], 2, "AUG acts as the initiation codon and codes for methionine; UAA, UAG, UGA are stop codons."],
  [12, "B", "Human Health and Disease", "Immunity", 2, "Which immunoglobulin can cross the human placenta to protect the foetus?", ["IgA", "IgM", "IgE", "IgG"], 3, "IgG is the only antibody class capable of crossing the placental barrier (passive immunity)."],
  [12, "B", "Biotechnology: Principles and Processes", "Recombinant DNA", 2, "PCR (Polymerase Chain Reaction) uses which thermostable DNA polymerase?", ["DNA ligase", "Taq polymerase", "RNA primase", "Reverse transcriptase"], 1, "Taq polymerase isolated from Thermus aquaticus stays active during high-temperature DNA denaturation."],
  [12, "B", "Biodiversity and Conservation", "Ecological pyramids", 2, "Which pyramid is ALWAYS upright in all natural ecosystems?", ["Pyramid of numbers", "Pyramid of biomass", "Pyramid of energy", "All three"], 2, "Because energy decreases at each trophic level (10% law), the pyramid of energy is always upright."],

  /* ===== COMPETITIVE / ABOVE-AVERAGE TIER (CLASSES 11–12 JEE / NEET) ===== */
  [11, "P", "Rotational Motion", "Moment of inertia", 4, "The moment of inertia of a uniform solid sphere of mass M and radius R about its diameter is", ["½ MR²", "⅖ MR²", "⅔ MR²", "MR²"], 1, "For a solid sphere about any diameter, I = (2/5)MR² (whereas a hollow shell is (2/3)MR²)."],
  [11, "P", "Thermodynamics", "Carnot efficiency", 5, "A Carnot engine works between 600 K and 300 K. Its maximum theoretical efficiency is", ["25%", "50%", "66.7%", "75%"], 1, "η = 1 - T₂/T₁ = 1 - 300/600 = 0.5 = 50%."],
  [11, "C", "Chemical Thermodynamics", "Gibbs free energy", 4, "A reaction is spontaneous at all temperatures when", ["ΔH > 0 and ΔS < 0", "ΔH < 0 and ΔS > 0", "ΔH > 0 and ΔS > 0", "ΔH < 0 and ΔS < 0"], 1, "ΔG = ΔH - TΔS. If ΔH < 0 (exothermic) and ΔS > 0 (entropy rises), ΔG < 0 for every T > 0."],
  [11, "C", "Chemical Bonding", "Molecular orbital theory", 5, "Using Molecular Orbital Theory, what is the bond order of O₂?", ["1", "1.5", "2", "2.5"], 2, "Bond order = (10 bonding - 6 antibonding)/2 = 2 (with two unpaired electrons making O₂ paramagnetic)."],
  [11, "B", "Plant Kingdom & Genetics", "Aerobic respiration ATP", 4, "Which step of aerobic respiration acts as the main site for oxidative phosphorylation?", ["Cytosol", "Inner mitochondrial membrane", "Mitochondrial matrix", "Intermembrane space"], 1, "Complexes I–IV and ATP synthase (F₀–F₁) are embedded on the inner mitochondrial membrane (cristae)."],
  [12, "P", "Moving Charges and Magnetism", "Cyclotron / Magnetic force", 4, "A charged particle moves parallel to a uniform magnetic field B. The magnetic Lorentz force on it is", ["qvB", "qvB/2", "zero", "qE + qvB"], 2, "F = q(v × B) = qvB sin θ. When parallel, θ = 0° ⇒ sin 0° = 0 ⇒ F = 0."],
  [12, "P", "Atoms and Nuclei", "Radioactive decay", 5, "After 3 half-lives, what fraction of an initial radioactive sample remains undecayed?", ["1/3", "1/6", "1/8", "7/8"], 2, "N / N₀ = (1/2)ⁿ = (1/2)³ = 1/8 (whereas 7/8 has decayed)."],
  [12, "C", "Chemical Kinetics", "Arrhenius equation", 5, "In a plot of ln k versus 1/T (Arrhenius plot), the slope equals", ["-Eₐ / R", "+Eₐ / R", "-Eₐ / 2.303R", "ln A"], 0, "ln k = ln A - (Eₐ/R)(1/T), a straight line with slope -Eₐ/R."],
  [12, "C", "Coordination Compounds", "Crystal field splitting", 4, "For an octahedral complex, how do the d-orbitals split in energy?", ["t₂g higher than e_g", "e_g higher than t₂g", "all five remain degenerate", "only d_z² rises"], 1, "In octahedral symmetry, ligands approach along x, y, z axes, raising e_g (d_x²-y², d_z²) above t₂g."],
  [12, "B", "Molecular Basis of Inheritance", "Lac operon", 5, "In the lac operon of E. coli, lactose acts as an", ["corepressor", "inducer", "operator", "terminator"], 1, "Allolactose binds to and inactivates the repressor protein, switching the lac operon ON as an inducer."],
].map(([c, s, h, p, d, q, o, a, e], id) => ({ id, c, s, h, p, d, q, o, a, e })).concat(
  (CUSTOM_SCIENCE_QUESTIONS || []).map((q, idx) => ({ id: `custom-sci-${idx}`, ...q }))
);

const SN = { P: "Physics", C: "Chemistry", B: "Biology" };
const LV = [
  "Not attempted",
  "Needs learning",
  "Developing",
  "Good understanding",
  "Strong mastery",
];
const LETTERS = ["A", "B", "C", "D"];

function ld(k, d) {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : d;
  } catch (e) {
    return d;
  }
}

function sv(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    // Ignore storage errors
  }
}

function shuf(arr) {
  const a = [...arr];
  for (let i = a.length; i > 1; ) {
    const j = Math.floor(Math.random() * i--);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const getTopicKey = (q) => `${q.s}|${q.h}|${q.p}`;

function getLevel(v) {
  if (!v || !v[0]) return 0;
  if (v[0] < 2) return 2;
  const ratio = v[1] / v[0];
  if (ratio < 0.5) return 1;
  if (ratio < 0.7) return 2;
  if (ratio >= 0.9 && v[0] >= 4) return 4;
  return 3;
}

function BarRow({ label, total, correct }) {
  const pct = (correct / Math.max(total, 1)) * 100;
  return (
    <div className="sm-br">
      <span>{label}</span>
      <i
        style={{
          background: `linear-gradient(90deg, var(--sm-g) ${pct}%, var(--sm-b) ${pct}%)`,
        }}
      />
      <em>
        {correct}/{total}
      </em>
    </div>
  );
}

function GroupBars({ items, answers, getKey }) {
  const map = {};
  items.forEach((x, idx) => {
    const k = getKey(x.q);
    if (!map[k]) map[k] = [0, 0];
    map[k][0] += 1;
    if (answers[idx] === x.a) map[k][1] += 1;
  });
  return (
    <>
      {Object.entries(map).map(([k, v]) => (
        <BarRow key={k} label={k} total={v[0]} correct={v[1]} />
      ))}
    </>
  );
}

export default function ScienceMastery() {
  const [view, setView] = useState("home"); // 'home' | 'quiz' | 'result' | 'dash'
  const [cls, setCls] = useState(10);
  const [brd, setBrd] = useState(BOARDS[0]);
  const [sub, setSub] = useState("All");
  const [chs, setChs] = useState([]);
  const [tp, setTp] = useState("");
  const [mode, setMode] = useState("learn");
  const [nCount, setNCount] = useState(10);
  const [diff, setDiff] = useState(0);
  const [mins, setMins] = useState(10);
  const [msg, setMsg] = useState("");

  const [session, setSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [resultTimeSec, setResultTimeSec] = useState(0);

  const filteredByClassSub = QB.filter(
    (q) => q.c === cls && (sub === "All" || q.s === sub)
  );
  const availableChapters = [...new Set(filteredByClassSub.map((q) => q.h))];
  const availableTopics = [
    ...new Set(
      filteredByClassSub
        .filter((q) => !chs.length || chs.includes(q.h))
        .map((q) => q.p)
    ),
  ];

  useEffect(() => {
    if (view !== "quiz" || !session || !session.end) return undefined;
    const update = () => {
      const rem = Math.max(0, Math.floor((session.end - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        finishQuiz(session);
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, session?.end]);

  const recordQuestion = (item, ok) => {
    const st = ld("sm_st", {});
    const w = ld("sm_w", []);
    const k = getTopicKey(item.q);
    const prev = st[k] || [0, 0];
    st[k] = [prev[0] + 1, prev[1] + (ok ? 1 : 0)];
    sv("sm_st", st);
    sv(
      "sm_w",
      ok ? w.filter((id) => id !== item.q.id) : [...new Set([...w, item.q.id])]
    );
  };

  const finishQuiz = (activeSession) => {
    const cur = activeSession || session;
    if (!cur || cur.done) return;
    if (cur.mode === "exam") {
      cur.l.forEach((x, idx) => {
        if (cur.ans[idx] !== null) {
          recordQuestion(x, cur.ans[idx] === x.a);
        }
      });
    }
    const hist = ld("sm_h", []);
    hist.push({
      d: Date.now(),
      n: cur.l.length,
      at: cur.ans.filter((a) => a !== null).length,
      c: cur.l.filter((x, idx) => cur.ans[idx] === x.a).length,
    });
    sv("sm_h", hist.slice(-50));
    setResultTimeSec(Math.round((Date.now() - cur.t0) / 1000));
    setSession({ ...cur, done: true });
    setSecondsLeft(null);
    setView("result");
  };

  const startWithList = (list) => {
    if (!list.length) {
      setMsg(
        "No questions match this selection yet. Try another class, subject, topic or difficulty."
      );
      setView("home");
      return;
    }
    let selected = shuf(list).slice(0, nCount);
    if (diff === 9) {
      selected = [...selected].sort((a, b) => a.d - b.d);
    }
    const prepared = selected.map((q) => {
      const order = shuf([0, 1, 2, 3]);
      return { q, o: order, a: order.indexOf(q.a) };
    });
    const endTs = mode === "exam" ? Date.now() + Math.max(1, mins) * 60000 : 0;
    setMsg("");
    setSession({
      l: prepared,
      ans: prepared.map(() => null),
      mk: prepared.map(() => false),
      i: 0,
      t0: Date.now(),
      end: endTs,
      mode,
      done: false,
    });
    setSecondsLeft(endTs ? Math.max(1, mins) * 60 : null);
    setView("quiz");
  };

  const buildPool = () => {
    const base = QB.filter(
      (q) =>
        q.c === cls &&
        (sub === "All" || q.s === sub) &&
        (!chs.length || chs.includes(q.h)) &&
        (!tp || q.p === tp)
    );
    if (!diff || diff === 9) return base;
    const exact = base.filter((q) => q.d === diff);
    if (exact.length > 0) return exact;
    // Graceful fallback: return closest difficulty questions within the same class/subject/chapter
    return [...base].sort((a, b) => Math.abs(a.d - diff) - Math.abs(b.d - diff));
  };

  const handleWeak = () => {
    const st = ld("sm_st", {});
    const list = QB.filter((q) => {
      const v = st[getTopicKey(q)];
      return v && v[0] >= 2 && v[1] / v[0] < 0.6;
    });
    if (!list.length) {
      setMsg(
        "No weak areas identified yet. Weak areas appear after repeated practice on a topic."
      );
      setView("home");
      return;
    }
    startWithList(list);
  };

  const handleWrong = () => {
    const w = ld("sm_w", []);
    const list = QB.filter((q) => w.includes(q.id));
    if (!list.length) {
      setMsg("No incorrect questions to revise yet.");
      setView("home");
      return;
    }
    startWithList(list);
  };

  const pickOption = (k) => {
    if (!session) return;
    if (session.mode !== "exam" && session.ans[session.i] !== null) return;
    const nextAns = session.ans.map((v, idx) => (idx === session.i ? k : v));
    if (session.mode !== "exam") {
      recordQuestion(session.l[session.i], k === session.l[session.i].a);
    }
    setSession({ ...session, ans: nextAns });
  };

  const goQuestion = (j) => {
    if (!session || j < 0 || j >= session.l.length) return;
    setSession({ ...session, i: j });
  };

  const toggleMark = () => {
    if (!session) return;
    const nextMk = session.mk.map((v, idx) => (idx === session.i ? !v : v));
    setSession({ ...session, mk: nextMk });
  };

  const statsSnapshot = (() => {
    const st = ld("sm_st", {});
    const hist = ld("sm_h", []);
    const bySub = { P: [0, 0], C: [0, 0], B: [0, 0] };
    const rows = Object.entries(st)
      .map(([k, v]) => [k.split("|"), v, getLevel(v)])
      .sort((a, b) => a[2] - b[2]);
    rows.forEach(([parts, v]) => {
      if (bySub[parts[0]]) {
        bySub[parts[0]][0] += v[0];
        bySub[parts[0]][1] += v[1];
      }
    });
    const totalAttempts = Object.values(bySub).reduce((acc, v) => acc + v[0], 0);
    const totalCorrect = Object.values(bySub).reduce((acc, v) => acc + v[1], 0);
    return { hist, bySub, rows, totalAttempts, totalCorrect };
  })();

  const activeItem = session ? session.l[session.i] : null;
  const activeSelection = session ? session.ans[session.i] : null;

  return (
    <div className="sm-root">
      <div className="sm-app">
        <div className="sm-topbar">
          <div style={{ display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
            <Link to="/students" className="sm-back-link">
              ← Back to Student Portal
            </Link>
            <Link to="/math-mastery" className="sm-back-link">
              Math Mastery (Self-Test) →
            </Link>
          </div>
          <span className="sm-pill">Free OMR · Physics, Chemistry &amp; Biology</span>
        </div>

        {view === "home" && (
          <>
            <h1>SCIENCE MASTERY</h1>
            <p className="sm-sub">Learn. Practise. Understand. Excel.</p>

            <div className="sm-grid">
              {[
                ["All", "🔬 Complete Science"],
                ["P", "⚛️ Physics"],
                ["C", "🧪 Chemistry"],
                ["B", "🧬 Biology"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`sm-card sm-sc ${sub === val ? "on" : ""}`}
                  onClick={() => {
                    setSub(val);
                    setChs([]);
                    setTp("");
                    setMsg("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="sm-card">
              <div className="sm-grid">
                <div>
                  <label htmlFor="sm-cls">Class</label>
                  <select
                    id="sm-cls"
                    value={cls}
                    onChange={(e) => {
                      setCls(Number(e.target.value));
                      setChs([]);
                      setTp("");
                      setMsg("");
                    }}
                  >
                    {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((v) => (
                      <option key={v} value={v}>
                        Class {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sm-brd">Board</label>
                  <select
                    id="sm-brd"
                    value={brd}
                    onChange={(e) => setBrd(e.target.value)}
                  >
                    {BOARDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label>Chapters (none selected = all)</label>
              {availableChapters.length ? (
                <div className="sm-chips">
                  {availableChapters.map((c) => {
                    const active = chs.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        className={`sm-chip ${active ? "on" : ""}`}
                        onClick={() => {
                          setChs((prev) =>
                            prev.includes(c)
                              ? prev.filter((x) => x !== c)
                              : [...prev, c]
                          );
                          setTp("");
                        }}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <small>No questions for this class and subject yet.</small>
              )}

              <label htmlFor="sm-tp">Topic</label>
              <select
                id="sm-tp"
                value={tp}
                onChange={(e) => setTp(e.target.value)}
              >
                <option value="">All topics</option>
                {availableTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <div className="sm-grid">
                <div>
                  <label htmlFor="sm-mode">Mode</label>
                  <select
                    id="sm-mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                  >
                    <option value="learn">Instant Learning</option>
                    <option value="exam">Examination Simulation</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sm-n">Questions</label>
                  <select
                    id="sm-n"
                    value={nCount}
                    onChange={(e) => setNCount(Number(e.target.value))}
                  >
                    {[5, 10, 20, 25, 50, 100].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sm-diff">Difficulty</label>
                  <select
                    id="sm-diff"
                    value={diff}
                    onChange={(e) => setDiff(Number(e.target.value))}
                  >
                    <option value={0}>Mixed</option>
                    <option value={1}>Beginner</option>
                    <option value={2}>Easy</option>
                    <option value={3}>Moderate</option>
                    <option value={4}>Difficult</option>
                    <option value={5}>Advanced Competition</option>
                    <option value={9}>Progressive</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sm-mins">Time limit (exam, minutes)</label>
                  <input
                    id="sm-mins"
                    type="number"
                    min={1}
                    max={180}
                    value={mins}
                    onChange={(e) => setMins(Number(e.target.value) || 10)}
                  />
                </div>
              </div>
            </div>

            {msg && <p className="sm-msg">{msg}</p>}

            <div className="sm-row">
              <button
                type="button"
                className="sm-pri"
                onClick={() => startWithList(buildPool())}
              >
                Start Practice
              </button>
              <button type="button" onClick={handleWeak}>
                Practise My Weak Areas
              </button>
              <button type="button" onClick={handleWrong}>
                Revise Incorrect Questions
              </button>
              <button type="button" onClick={() => setView("dash")}>
                My Performance
              </button>
            </div>
          </>
        )}

        {view === "quiz" && session && activeItem && (
          <>
            <div className="sm-bar">
              <b>
                Q{session.i + 1}/{session.l.length}
              </b>
              <span>
                {secondsLeft !== null
                  ? `⏱ ${Math.floor(secondsLeft / 60)}:${String(
                      secondsLeft % 60
                    ).padStart(2, "0")}`
                  : ""}
              </span>
              <small>
                {SN[activeItem.q.s]} · {activeItem.q.h}
              </small>
            </div>

            <div className="sm-card">
              <h3 style={{ marginTop: 0 }}>{activeItem.q.q}</h3>
              {activeItem.o.map((optIdx, k) => {
                let clsName = "sm-opt";
                if (activeSelection !== null) {
                  if (session.mode !== "exam") {
                    if (k === activeItem.a) clsName += " ok";
                    else if (k === activeSelection) clsName += " no";
                  } else if (k === activeSelection) {
                    clsName += " sel";
                  }
                }
                return (
                  <button
                    key={k}
                    type="button"
                    className={clsName}
                    onClick={() => pickOption(k)}
                  >
                    <b>{LETTERS[k]}</b>
                    <span>{activeItem.q.o[optIdx]}</span>
                  </button>
                );
              })}

              {activeSelection !== null && session.mode !== "exam" && (
                <div
                  className={`sm-fb ${
                    activeSelection === activeItem.a ? "ok" : "no"
                  }`}
                >
                  <b>
                    {activeSelection === activeItem.a
                      ? "Correct Answer!"
                      : "Incorrect Answer."}
                  </b>
                  <br />
                  Correct Answer: {LETTERS[activeItem.a]}.{" "}
                  {activeItem.q.o[activeItem.q.a]}
                  <br />
                  {activeItem.q.e}
                </div>
              )}
            </div>

            {session.mode === "exam" ? (
              <>
                <div className="sm-pal">
                  {session.l.map((item, j) => {
                    const clsList = ["sm-pb"];
                    if (j === session.i) clsList.push("cur");
                    if (session.ans[j] !== null) clsList.push("an");
                    if (session.mk[j]) clsList.push("mk");
                    return (
                      <button
                        key={item.q.id}
                        type="button"
                        className={clsList.join(" ")}
                        onClick={() => goQuestion(j)}
                      >
                        {j + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="sm-row">
                  <button
                    type="button"
                    onClick={() => goQuestion(session.i - 1)}
                    disabled={session.i === 0}
                  >
                    ◀ Prev
                  </button>
                  <button type="button" onClick={toggleMark}>
                    {session.mk[session.i] ? "Unmark" : "Mark for review"}
                  </button>
                  <button
                    type="button"
                    onClick={() => goQuestion(session.i + 1)}
                    disabled={session.i === session.l.length - 1}
                  >
                    Next ▶
                  </button>
                  <button
                    type="button"
                    className="sm-pri"
                    onClick={() => finishQuiz(session)}
                  >
                    Submit ({session.ans.filter((a) => a === null).length}{" "}
                    unanswered)
                  </button>
                </div>
              </>
            ) : (
              <div className="sm-row">
                {activeSelection !== null ? (
                  <button
                    type="button"
                    className="sm-pri"
                    onClick={() => {
                      if (session.i === session.l.length - 1) {
                        finishQuiz(session);
                      } else {
                        goQuestion(session.i + 1);
                      }
                    }}
                  >
                    {session.i === session.l.length - 1
                      ? "Finish"
                      : "Next Question"}
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => finishQuiz(session)}>
                  End practice
                </button>
              </div>
            )}
          </>
        )}

        {view === "result" && session && (
          <>
            <h2>Results</h2>
            {(() => {
              const items = session.l;
              const n = items.length;
              const att = session.ans.filter((a) => a !== null).length;
              const corr = items.filter((x, i) => session.ans[i] === x.a).length;
              const acc = att ? Math.round((corr / att) * 100) : 0;
              return (
                <>
                  <div className="sm-card">
                    <div className="sm-stat-grid">
                      {[
                        ["Total questions", n],
                        ["Attempted", att],
                        ["Correct", corr],
                        ["Incorrect", att - corr],
                        ["Unattempted", n - att],
                        ["Accuracy", `${acc}%`],
                        [
                          "Time taken",
                          `${Math.floor(resultTimeSec / 60)}m ${
                            resultTimeSec % 60
                          }s`,
                        ],
                      ].map(([label, val]) => (
                        <div key={label}>
                          <small>{label}</small>
                          <br />
                          <b>{val}</b>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="sm-card">
                    <h4 style={{ marginTop: 0 }}>Subject-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => SN[q.s]}
                    />
                    <h4>Chapter-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => q.h}
                    />
                    <h4>Topic-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => q.p}
                    />
                    <h4>Difficulty-wise</h4>
                    <GroupBars
                      items={items}
                      answers={session.ans}
                      getKey={(q) => `Level ${q.d}`}
                    />
                  </div>

                  <h3>Answer review</h3>
                  {items.map((x, idx) => {
                    const s = session.ans[idx];
                    const q = x.q;
                    return (
                      <div key={q.id} className="sm-card">
                        <small>
                          {SN[q.s]} › {q.h} › {q.p}
                        </small>
                        <p>
                          {idx + 1}. {q.q}
                        </p>
                        <p>
                          Your answer:{" "}
                          <b>
                            {s === null
                              ? "Not attempted"
                              : `${LETTERS[s]}. ${q.o[x.o[s]]}`}
                          </b>{" "}
                          {s === x.a ? "✅" : "❌"}
                          <br />
                          Correct answer:{" "}
                          <b>
                            {LETTERS[x.a]}. {q.o[q.a]}
                          </b>
                        </p>
                        <small>{q.e}</small>
                      </div>
                    );
                  })}

                  <div className="sm-row">
                    <button
                      type="button"
                      className="sm-pri"
                      onClick={() => setView("home")}
                    >
                      Home
                    </button>
                    <button type="button" onClick={() => setView("dash")}>
                      My Performance
                    </button>
                  </div>
                </>
              );
            })()}
          </>
        )}

        {view === "dash" && (
          <>
            <h2>My Performance</h2>
            <div className="sm-card">
              <div className="sm-stat-grid">
                <div>
                  <small>Tests completed</small>
                  <br />
                  <b>{statsSnapshot.hist.length}</b>
                </div>
                <div>
                  <small>Questions attempted</small>
                  <br />
                  <b>{statsSnapshot.totalAttempts}</b>
                </div>
                <div>
                  <small>Overall accuracy</small>
                  <br />
                  <b>
                    {statsSnapshot.totalAttempts
                      ? Math.round(
                          (statsSnapshot.totalCorrect /
                            statsSnapshot.totalAttempts) *
                            100
                        )
                      : 0}
                    %
                  </b>
                </div>
              </div>
            </div>

            <div className="sm-card">
              <h4 style={{ marginTop: 0 }}>Subject accuracy</h4>
              {Object.entries(statsSnapshot.bySub).map(([sKey, v]) => (
                <BarRow
                  key={sKey}
                  label={SN[sKey]}
                  total={v[0]}
                  correct={v[1]}
                />
              ))}
            </div>

            <div className="sm-card">
              <h4 style={{ marginTop: 0 }}>Topic mastery (weakest first)</h4>
              {statsSnapshot.rows.length ? (
                statsSnapshot.rows.map(([parts, v, lv], idx) => (
                  <div key={`${parts.join("|")}-${idx}`} className="sm-br">
                    <span>
                      {parts[2]} <small>({SN[parts[0]]})</small>
                    </span>
                    <em>
                      {v[1]}/{v[0]} · {LV[lv]}
                    </em>
                  </div>
                ))
              ) : (
                <small>Practise to start tracking mastery.</small>
              )}
            </div>

            <div className="sm-card">
              <h4 style={{ marginTop: 0 }}>Recent sessions</h4>
              {statsSnapshot.hist.length ? (
                statsSnapshot.hist
                  .slice(-5)
                  .reverse()
                  .map((x, idx) => (
                    <div key={`${x.d}-${idx}`} className="sm-br">
                      <span>{new Date(x.d).toLocaleDateString()}</span>
                      <em>
                        {x.c}/{x.n} correct
                      </em>
                    </div>
                  ))
              ) : (
                <small>No sessions yet.</small>
              )}
            </div>

            <div className="sm-row">
              <button
                type="button"
                className="sm-pri"
                onClick={() => setView("home")}
              >
                Continue Learning
              </button>
              <button type="button" onClick={handleWeak}>
                Practise My Weak Areas
              </button>
              <button type="button" onClick={handleWrong}>
                Revise Incorrect Questions
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
