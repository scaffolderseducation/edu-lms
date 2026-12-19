import { CUSTOM_ENGLISH_QUESTIONS } from "../data/customQuestions";

// English OMR Competition Master – Question Bank & Parametric Generator (Grades 3–12)
// Covers Grammar, Vocabulary, Reading Comprehension, Verbal Ability, SVA, Tenses,
// Voice, Direct/Indirect Speech, Prepositions, Synonyms/Antonyms, Idioms, One-Word Substitution.

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function mixOptions(item) {
  const paired = item.options.map((o, i) => [o, i === item.answer]);
  const mixed = shuffle(paired);
  return {
    ...item,
    options: mixed.map((p) => p[0]),
    answer: mixed.findIndex((p) => p[1]),
  };
}

const QUESTION_BANK = [
  // Subject-verb agreement
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 3,
    q: "Choose the correct verb: Neither the teacher nor the students ___ present in the lab today.",
    options: ["was", "were", "is", "has been"],
    answer: 1,
    why: "With 'neither...nor', the verb agrees with the nearer subject ('students', plural), so 'were' is correct.",
  },
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 3,
    q: "Choose the correct verb: Each of the participants ___ given a printed certificate.",
    options: ["were", "are", "was", "have been"],
    answer: 2,
    why: "'Each' is singular and takes a singular verb ('was'), even when followed by a plural noun phrase.",
  },
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 5,
    q: "Choose the correct option: A bouquet of yellow roses ___ placed on the principal's desk.",
    options: ["were", "was", "are", "have"],
    answer: 1,
    why: "The head noun of the subject is the singular collective noun 'bouquet', so it takes 'was'.",
  },
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 6,
    q: "Identify the grammatically correct sentence:",
    options: [
      "The captain, along with his teammates, were cheering.",
      "The captain, along with his teammates, was cheering.",
      "The captain, along with his teammates, are cheering.",
      "The captain, along with his teammates, have cheered.",
    ],
    answer: 1,
    why: "Phrases introduced by 'along with' do not change the number of the main singular subject ('The captain').",
  },
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 7,
    q: "Choose the correct verb: Mathematics ___ one of the most logical subjects in school.",
    options: ["are", "were", "is", "have been"],
    answer: 2,
    why: "Subjects ending in '-ics' like Mathematics and Physics are singular in meaning and take a singular verb ('is').",
  },

  // Tenses
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 3,
    q: "Fill in the blank: By the time we reached the station, the train ___.",
    options: ["left", "had left", "has left", "is leaving"],
    answer: 1,
    why: "For an earlier past action completed before another past action, use the past perfect tense ('had left').",
  },
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 4,
    q: "Choose the correct tense: She ___ in Hyderabad since 2021.",
    options: ["lives", "lived", "has been living", "is living"],
    answer: 2,
    why: "An action that began in the past ('since 2021') and continues into the present uses the present perfect continuous ('has been living').",
  },
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 5,
    q: "Fill in the blank: If it rains tomorrow, the outdoor assembly ___ postponed.",
    options: ["would be", "will be", "was", "had been"],
    answer: 1,
    why: "First conditional sentences pair a simple present 'if' clause with 'will + base verb' in the main clause.",
  },
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 6,
    q: "Choose the correct verb form: Water ___ at 100 degrees Celsius at sea level.",
    options: ["boiled", "is boiling", "boils", "has boiled"],
    answer: 2,
    why: "Scientific facts and universal truths always use the simple present tense ('boils').",
  },
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 7,
    q: "Fill in the blank: Hardly had the bell rung ___ the students lined up quietly.",
    options: ["than", "when", "then", "since"],
    answer: 1,
    why: "The correlative pair for 'Hardly / Scarcely' is 'when', whereas 'No sooner' pairs with 'than'.",
  },

  // Active and passive voice
  {
    topic: "Active and passive voice",
    area: "Grammar",
    minGrade: 4,
    q: "Change to passive voice: 'The librarian arranged the new books.'",
    options: [
      "The new books are arranged by the librarian.",
      "The new books were arranged by the librarian.",
      "The new books had arranged by the librarian.",
      "The new books were being arranged by the librarian.",
    ],
    answer: 1,
    why: "Simple past active ('arranged') becomes 'was/were + past participle' ('were arranged') in passive voice.",
  },
  {
    topic: "Active and passive voice",
    area: "Grammar",
    minGrade: 5,
    q: "Change to passive voice: 'Who taught you grammar?'",
    options: [
      "By whom were you taught grammar?",
      "Who was taught grammar by you?",
      "By whom are you taught grammar?",
      "Whom were you taught grammar?",
    ],
    answer: 0,
    why: "'Who' becomes 'By whom' in passive questions, and simple past 'taught' takes 'were you taught'.",
  },
  {
    topic: "Active and passive voice",
    area: "Grammar",
    minGrade: 6,
    q: "Change to active voice: 'The national anthem is being sung by the choir.'",
    options: [
      "The choir sang the national anthem.",
      "The choir sings the national anthem.",
      "The choir is singing the national anthem.",
      "The choir has sung the national anthem.",
    ],
    answer: 2,
    why: "Present continuous passive ('is being sung') corresponds to present continuous active ('is singing').",
  },
  {
    topic: "Active and passive voice",
    area: "Grammar",
    minGrade: 7,
    q: "Change to passive voice: 'Close the laboratory door immediately.'",
    options: [
      "The laboratory door is closed immediately.",
      "Let the laboratory door be closed immediately.",
      "You are closed the laboratory door immediately.",
      "The laboratory door was closed immediately.",
    ],
    answer: 1,
    why: "Imperative commands convert to passive using 'Let + object + be + past participle'.",
  },

  // Direct and indirect speech
  {
    topic: "Direct and indirect speech",
    area: "Grammar",
    minGrade: 4,
    q: "Convert to indirect speech: Ritu said, 'I am preparing for the Olympiad.'",
    options: [
      "Ritu said that she is preparing for the Olympiad.",
      "Ritu said that she was preparing for the Olympiad.",
      "Ritu said that I was preparing for the Olympiad.",
      "Ritu told that she prepared for the Olympiad.",
    ],
    answer: 1,
    why: "When the reporting verb is past ('said'), present continuous ('am preparing') shifts to past continuous ('was preparing') and 'I' becomes 'she'.",
  },
  {
    topic: "Direct and indirect speech",
    area: "Grammar",
    minGrade: 5,
    q: "Convert to indirect speech: The teacher said, 'The Earth revolves around the Sun.'",
    options: [
      "The teacher said that the Earth revolved around the Sun.",
      "The teacher said that the Earth revolves around the Sun.",
      "The teacher asked whether the Earth revolves around the Sun.",
      "The teacher said that the Earth had revolved around the Sun.",
    ],
    answer: 1,
    why: "Universal truths retain the simple present tense even when the reporting verb is in the past.",
  },
  {
    topic: "Direct and indirect speech",
    area: "Grammar",
    minGrade: 6,
    q: "Convert to indirect speech: Father asked me, 'Where have you kept the keys?'",
    options: [
      "Father asked me where had I kept the keys.",
      "Father asked me where I had kept the keys.",
      "Father asked me that where I kept the keys.",
      "Father told me where I have kept the keys.",
    ],
    answer: 1,
    why: "Reported WH-questions use statement word order (subject before verb) and shift present perfect ('have kept') to past perfect ('had kept').",
  },
  {
    topic: "Direct and indirect speech",
    area: "Grammar",
    minGrade: 7,
    q: "Convert to indirect speech: The coach said to the players, 'Practise every morning.'",
    options: [
      "The coach advised the players to practise every morning.",
      "The coach said the players practise every morning.",
      "The coach asked the players that practise every morning.",
      "The coach advised the players practising every morning.",
    ],
    answer: 0,
    why: "Imperative advice in indirect speech uses a reporting verb like 'advised' followed by 'to + base verb'.",
  },

  // Prepositions
  {
    topic: "Prepositions",
    area: "Grammar",
    minGrade: 3,
    q: "Fill in the blank: The cadets divided the relief packets ___ the four teams.",
    options: ["between", "among", "beside", "across"],
    answer: 1,
    why: "Use 'between' for two items/groups and 'among' when distributing across three or more.",
  },
  {
    topic: "Prepositions",
    area: "Grammar",
    minGrade: 4,
    q: "Fill in the blank: She is fond ___ reading historical biographies.",
    options: ["for", "with", "of", "in"],
    answer: 2,
    why: "The adjective 'fond' always collocates with the preposition 'of'.",
  },
  {
    topic: "Prepositions",
    area: "Grammar",
    minGrade: 5,
    q: "Choose the correct preposition: The meeting has been scheduled ___ 10:30 AM ___ Monday.",
    options: ["on, at", "at, on", "in, on", "by, at"],
    answer: 1,
    why: "Use 'at' for exact clock times and 'on' for specific days of the week.",
  },
  {
    topic: "Prepositions",
    area: "Grammar",
    minGrade: 6,
    q: "Fill in the blank: Despite working hard, he did not succeed ___ winning the medal, though he complied ___ every rule.",
    options: ["on, by", "in, with", "at, to", "for, with"],
    answer: 1,
    why: "'Succeed' pairs with 'in' (+ gerund), and 'comply' always takes 'with'.",
  },
  {
    topic: "Prepositions",
    area: "Grammar",
    minGrade: 7,
    q: "Choose the correct preposition: The bridge spans ___ the wide river.",
    options: ["into", "across", "among", "below"],
    answer: 1,
    why: "'Across' expresses extending from one side of a river or road to the opposite side.",
  },

  // Grammar (general)
  {
    topic: "Grammar",
    area: "Grammar",
    minGrade: 3,
    q: "Choose the correct article: He hopes to join ___ university in Bengaluru next year.",
    options: ["an", "a", "the", "no article"],
    answer: 1,
    why: "'University' starts with a consonant /juː/ sound ('yoo'), so it takes 'a', not 'an'.",
  },
  {
    topic: "Grammar",
    area: "Grammar",
    minGrade: 5,
    q: "Identify the part of speech of the underlined word: 'She spoke *politely* to the guest.'",
    options: ["Adjective", "Adverb", "Preposition", "Conjunction"],
    answer: 1,
    why: "'Politely' modifies the verb 'spoke' by showing manner, making it an adverb.",
  },
  {
    topic: "Grammar",
    area: "Grammar",
    minGrade: 6,
    q: "Choose the correct question tag: Let us revise the chapter together, ___?",
    options: ["will we", "shall we", "aren't we", "don't we"],
    answer: 1,
    why: "Suggestions beginning with 'Let us / Let's' always take the question tag 'shall we?'.",
  },
  {
    topic: "Grammar",
    area: "Grammar",
    minGrade: 7,
    q: "Choose the sentence with the correct degree of comparison:",
    options: [
      "This route is more shorter than the highway.",
      "Mount Everest is the highest peak in the world.",
      "She is elder than her cousin.",
      "Gold is more precious than any metal.",
    ],
    answer: 1,
    why: "'Highest' is the correct superlative. 'More shorter' is a double comparative, 'elder' takes 'to' (not 'than'), and comparing gold requires 'any other metal'.",
  },

  // Synonyms and antonyms
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 3,
    q: "Choose the SYNONYM of 'DILIGENT':",
    options: ["Careless", "Hardworking", "Timid", "Hasty"],
    answer: 1,
    why: "'Diligent' means showing steady, careful effort—closest in meaning to 'hardworking'.",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 4,
    q: "Choose the ANTONYM of 'ABUNDANT':",
    options: ["Plentiful", "Scarce", "Generous", "Ample"],
    answer: 1,
    why: "'Abundant' means existing in large quantities; its opposite is 'scarce' (insufficient/rare).",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 6,
    q: "Choose the SYNONYM of 'PRUDENT':",
    options: ["Reckless", "Wise and cautious", "Arrogant", "Silent"],
    answer: 1,
    why: "'Prudent' describes acting with care and good judgement for the future.",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 7,
    q: "Choose the ANTONYM of 'TRANSPARENT':",
    options: ["Clear", "Opaque", "Fragile", "Brittle"],
    answer: 1,
    why: "'Transparent' lets light pass clearly; 'opaque' blocks light completely.",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 8,
    q: "Choose the SYNONYM of 'EPHEMERAL':",
    options: ["Permanent", "Short-lived", "Ancient", "Massive"],
    answer: 1,
    why: "'Ephemeral' means lasting for a very short time.",
  },

  // Idioms and phrases
  {
    topic: "Idioms and phrases",
    area: "Vocabulary",
    minGrade: 4,
    q: "What does the idiom 'once in a blue moon' mean?",
    options: [
      "Every single night",
      "Very rarely",
      "Under bright moonlight",
      "Without any plan",
    ],
    answer: 1,
    why: "'Once in a blue moon' describes an event that happens very rarely.",
  },
  {
    topic: "Idioms and phrases",
    area: "Vocabulary",
    minGrade: 5,
    q: "What does 'burn the midnight oil' mean?",
    options: [
      "Waste electricity needlessly",
      "Study or work late into the night",
      "Cook a late dinner",
      "Give up on a difficult task",
    ],
    answer: 1,
    why: "Historically referring to oil lamps, it means working or studying late into the night.",
  },
  {
    topic: "Idioms and phrases",
    area: "Vocabulary",
    minGrade: 6,
    q: "Choose the meaning of 'a blessing in disguise':",
    options: [
      "Something hidden permanently",
      "A misfortune that turns out well later",
      "An expensive gift",
      "A dishonest promise",
    ],
    answer: 1,
    why: "It refers to something that initially seemed bad or unlucky but led to a good outcome.",
  },
  {
    topic: "Idioms and phrases",
    area: "Vocabulary",
    minGrade: 7,
    q: "What does 'hit the nail on the head' mean?",
    options: [
      "Make a noisy mistake",
      "Describe the exact cause or point accurately",
      "Work in a carpentry shop",
      "Postpone a decision",
    ],
    answer: 1,
    why: "To hit the nail on the head means to say or identify something with complete accuracy.",
  },

  // One-word substitution
  {
    topic: "One-word substitution",
    area: "Vocabulary",
    minGrade: 4,
    q: "One who writes dictionaries is called a:",
    options: ["Cartographer", "Lexicographer", "Calligrapher", "Biographer"],
    answer: 1,
    why: "A lexicographer compiles dictionaries; a cartographer draws maps, and a calligrapher practises decorative handwriting.",
  },
  {
    topic: "One-word substitution",
    area: "Vocabulary",
    minGrade: 5,
    q: "A place where birds are kept is known as an:",
    options: ["Apiary", "Aviary", "Aquarium", "Observatory"],
    answer: 1,
    why: "An aviary houses birds, whereas an apiary is for bees.",
  },
  {
    topic: "One-word substitution",
    area: "Vocabulary",
    minGrade: 6,
    q: "A person who can speak many languages fluently is a:",
    options: ["Polyglot", "Philanthropist", "Pessimist", "Optimist"],
    answer: 0,
    why: "'Poly' (many) + 'glot' (tongue/language) means a multilingual person.",
  },
  {
    topic: "One-word substitution",
    area: "Vocabulary",
    minGrade: 7,
    q: "Incapable of being corrected or reformed:",
    options: ["Infallible", "Incorrigible", "Inevitable", "Inaudible"],
    answer: 1,
    why: "'Incorrigible' means beyond correction or improvement; 'infallible' means incapable of making mistakes.",
  },

  // Vocabulary (general)
  {
    topic: "Vocabulary",
    area: "Vocabulary",
    minGrade: 3,
    q: "Choose the correctly spelt word:",
    options: ["Accomodate", "Accommodate", "Acommodate", "Accommadate"],
    answer: 1,
    why: "'Accommodate' has double 'c' and double 'm'.",
  },
  {
    topic: "Vocabulary",
    area: "Vocabulary",
    minGrade: 5,
    q: "Choose the correctly spelt word:",
    options: ["Enviornment", "Environment", "Enviroment", "Envyronment"],
    answer: 1,
    why: "'Environment' comes from 'environ' + '-ment' (note the 'n' before 'm').",
  },
  {
    topic: "Vocabulary",
    area: "Vocabulary",
    minGrade: 6,
    q: "Choose the best word to complete the sentence: The scientist presented ___ evidence to support her hypothesis.",
    options: ["fragile", "compelling", "vague", "trivial"],
    answer: 1,
    why: "'Compelling' means convincing and well-supported by strong proof.",
  },

  // Reading comprehension
  {
    topic: "Reading comprehension",
    area: "Comprehension",
    minGrade: 3,
    q: "Read the passage and answer:\n\"Urban trees do far more than add greenery to streets. Their canopies shade pavements, lowering surface temperatures by several degrees during summer afternoons. Tree roots also absorb rainwater, reducing sudden street flooding while filtering dust from city air.\"\n\nAccording to the passage, how do urban trees help reduce street flooding?",
    options: [
      "By blocking sunlight from pavements",
      "By absorbing rainwater through their roots",
      "By blowing dust away from buildings",
      "By growing taller than street lamps",
    ],
    answer: 1,
    why: "The passage states directly that 'Tree roots also absorb rainwater, reducing sudden street flooding'.",
  },
  {
    topic: "Reading comprehension",
    area: "Comprehension",
    minGrade: 4,
    q: "Read the passage and answer:\n\"Before mechanical clocks existed, sundials measured time by tracking the shadow cast by the Sun. Although accurate on sunny days, sundials became useless at night or under heavy cloud cover, prompting inventors to design water clocks and hourglasses.\"\n\nWhy were water clocks and hourglasses invented?",
    options: [
      "Sundials were too expensive for palaces",
      "Sundials could not work without sunlight",
      "Sundials moved faster in winter",
      "Water clocks used less space than watches",
    ],
    answer: 1,
    why: "The passage explains sundials failed at night or during cloudy weather, leading to water clocks and hourglasses.",
  },
  {
    topic: "Reading comprehension",
    area: "Comprehension",
    minGrade: 6,
    q: "Read the passage and answer:\n\"Effective note-taking is not about writing down every word a speaker says. When learners summarise ideas in their own words and connect new concepts to prior knowledge, their brains actively process information rather than merely recording it.\"\n\nWhat is the main idea of this passage?",
    options: [
      "Copying every spoken word guarantees full marks",
      "Active summarising improves understanding more than verbatim copying",
      "Speakers should talk more slowly during lectures",
      "Prior knowledge is unnecessary when taking notes",
    ],
    answer: 1,
    why: "The passage contrasts verbatim copying with summarising in one's own words for active processing.",
  },
  {
    topic: "Reading comprehension",
    area: "Comprehension",
    minGrade: 7,
    q: "Read the passage and answer:\n\"Mangrove forests grow along tropical coastlines where saltwater meets freshwater. Their tangled prop roots slow down ocean waves, protecting coastal villages from cyclones and serving as safe nurseries for young fish.\"\n\nWhich word best describes the role of mangroves for young fish?",
    options: ["Competitors", "Shelters", "Predators", "Obstacles"],
    answer: 1,
    why: "Calling them 'safe nurseries for young fish' means they provide shelter and protection.",
  },

  // Verbal ability
  {
    topic: "Verbal ability",
    area: "Verbal",
    minGrade: 3,
    q: "Choose the odd one out:",
    options: ["Sonnet", "Haiku", "Limerick", "Atlas"],
    answer: 3,
    why: "Sonnet, haiku, and limerick are forms of poetry, whereas an atlas is a book of maps.",
  },
  {
    topic: "Verbal ability",
    area: "Verbal",
    minGrade: 4,
    q: "Complete the analogy: Doctor : Hospital :: Astronomer : ___",
    options: ["Observatory", "Courtroom", "Greenhouse", "Dockyard"],
    answer: 0,
    why: "A doctor works in a hospital; an astronomer conducts observations in an observatory.",
  },
  {
    topic: "Verbal ability",
    area: "Verbal",
    minGrade: 5,
    q: "Rearrange the parts to form a meaningful sentence:\nP: every morning  Q: improves focus  R: reading for twenty minutes  S: before school",
    options: ["R P S Q", "P Q R S", "S R Q P", "Q R P S"],
    answer: 0,
    why: "'Reading for twenty minutes every morning before school improves focus' (R-P-S-Q) forms a grammatical sentence.",
  },
  {
    topic: "Verbal ability",
    area: "Verbal",
    minGrade: 6,
    q: "Complete the analogy: Prologue : Book :: Overture : ___",
    options: ["Opera", "Sculpture", "Painting", "Map"],
    answer: 0,
    why: "A prologue introduces a book just as an overture is the introductory musical piece to an opera.",
  },
  {
    topic: "Verbal ability",
    area: "Verbal",
    minGrade: 7,
    q: "Find the word that CANNOT be formed using the letters of 'COMPREHENSION' (each letter used at most as many times as it appears):",
    options: ["PERSON", "PROMISE", "MISSION", "SPHERE"],
    answer: 2,
    why: "'MISSION' requires two 'S' letters, whereas 'COMPREHENSION' contains only one 'S'.",
  },
  // Senior Secondary & Competitive (Grades 9–12 / Olympiad)
  {
    topic: "Subject-verb agreement",
    area: "Grammar",
    minGrade: 10,
    q: "Identify the sentence demonstrating formal subjunctive mood:",
    options: [
      "The committee insists that every candidate submits their portfolio on time.",
      "The committee insists that every candidate submit a portfolio before Friday.",
      "The committee insisted that every candidate will submit a portfolio.",
      "The committee insist that every candidate has submitted a portfolio.",
    ],
    answer: 1,
    why: "Verbs of demand/recommendation ('insists that') require the bare infinitive mandative subjunctive ('submit') regardless of a singular subject.",
  },
  {
    topic: "Tenses",
    area: "Grammar",
    minGrade: 10,
    q: "Choose the grammatically accurate inversion construction:",
    options: [
      "Hardly had the lecture begun than the microphone failed.",
      "Hardly had the lecture begun when the microphone failed.",
      "Hardly the lecture had begun when the microphone failed.",
      "Scarcely had the lecture begun than the microphone failed.",
    ],
    answer: 1,
    why: "'Hardly' and 'scarcely' invert auxiliary + subject ('had the lecture begun') and pair correlatively with 'when' (whereas 'no sooner' pairs with 'than').",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 11,
    q: "Choose the closest SYNONYM of 'UBIQUITOUS':",
    options: ["Scarce", "Omnipresent", "Obsolete", "Ephemeral"],
    answer: 1,
    why: "'Ubiquitous' means existing or appearing everywhere at the same time — synonymous with 'omnipresent'.",
  },
  {
    topic: "Synonyms and antonyms",
    area: "Vocabulary",
    minGrade: 11,
    q: "Choose the precise ANTONYM of 'EQUIVOCAL':",
    options: ["Ambiguous", "Unambiguous", "Vague", "Evasive"],
    answer: 1,
    why: "'Equivocal' means open to two or more interpretations or deliberately ambiguous; 'unambiguous' means clear and certain.",
  },
  {
    topic: "One-word substitution",
    area: "Vocabulary",
    minGrade: 11,
    q: "One who uses pragmatic reasoning and judges theories primarily by practical consequences:",
    options: ["Fatalist", "Pragmatist", "Stoic", "Pedant"],
    answer: 1,
    why: "A 'pragmatist' evaluates ideas and policies according to practical success rather than abstract dogma.",
  },
  {
    topic: "Reading comprehension",
    area: "Reading",
    minGrade: 11,
    q: "Read the excerpt: 'While technological automation displaces repetitive clerical tasks, empirical evidence indicates that roles demanding contextual judgement and ethical empathy expand in value.' What is the author's primary thesis?",
    options: [
      "Automation will eliminate every human profession within a decade.",
      "Clerical workers cannot retrain for analytical fields.",
      "Human-centric judgement and empathy remain uniquely valuable alongside automation.",
      "Empirical studies oppose all forms of technological innovation.",
    ],
    answer: 2,
    why: "The sentence contrasts automation of repetitive tasks with rising value for contextual judgement and ethical empathy.",
  },
  {
    topic: "Idioms and phrases",
    area: "Vocabulary",
    minGrade: 10,
    q: "What does the idiom 'to cut the Gordian knot' signify in formal prose?",
    options: [
      "To postpone a difficult committee decision indefinitely",
      "To solve an intricate problem swiftly through decisive action",
      "To divide an inheritance equally among heirs",
      "To tie loose ends before concluding a speech",
    ],
    answer: 1,
    why: "'Cutting the Gordian knot' refers to resolving a seemingly intractable problem boldly and decisively.",
  },
];

// Parametric extra grammar/vocab generators so 20/25/50-question sets never run dry
function buildParametricQuestions(topic, grade) {
  const generated = [];

  const svaPairs = [
    ["The quality of these apples", "is", "are", "were", "have been", "The head noun 'quality' is singular."],
    ["Ten kilometres", "is", "are", "were", "have been", "Distances treated as a single unit take a singular verb ('is')."],
    ["Both Meera and Arjun", "attend", "attends", "has attended", "was attending", "Compound subjects joined by 'and' take a plural verb ('attend')."],
    ["Either the monitor or the teachers", "are", "is", "was", "has been", "The verb agrees with the nearer plural noun 'teachers'."],
    ["Everyone in the auditorium", "was", "were", "are", "have been", "'Everyone' is an indefinite singular pronoun and takes 'was'."],
    ["Bread and butter", "is", "are", "were", "have been", "Two items forming a single dish/concept take a singular verb."],
  ];

  const prepPairs = [
    ["The train arrived ___ midnight.", "at", "on", "in", "by", "Use 'at' with midnight, noon, and exact clock times."],
    ["He is proficient ___ public speaking.", "in", "on", "to", "for", "'Proficient' collocates with 'in'."],
    ["Please refrain ___ littering the campus.", "from", "of", "with", "at", "'Refrain' always takes the preposition 'from'."],
    ["The cat jumped ___ the wooden fence.", "over", "among", "into", "between", "'Over' expresses movement from one side above an obstacle to the other."],
    ["We are grateful ___ our mentors for their guidance.", "to", "with", "upon", "into", "We are grateful 'to' a person 'for' something."],
    ["The exhibition will remain open ___ Friday.", "until", "since", "between", "into", "'Until' marks the end point in time."],
  ];

  const tensePairs = [
    ["Last Sunday, our class ___ the planetarium.", "visited", "visits", "has visited", "will visit", "'Last Sunday' indicates a finished past time, requiring simple past ('visited')."],
    ["Listen! Someone ___ the flute upstairs.", "is playing", "played", "plays", "had played", "'Listen!' signals an action happening right now (present continuous)."],
    ["She ___ her homework before dinner yesterday.", "had finished", "finishes", "is finishing", "will finish", "An action completed before another past point uses past perfect ('had finished')."],
    ["Tomorrow at this time, we ___ over the coast.", "will be flying", "flew", "have flown", "fly", "'Tomorrow at this time' points to an ongoing future action (future continuous)."],
    ["He usually ___ two chapters before breakfast.", "reads", "read", "is reading", "had read", "Habitual actions expressed with 'usually' take simple present ('reads')."],
  ];

  const vocabPairs = [
    ["SYNONYM of 'CONCISE'", "Brief", "Lengthy", "Confusing", "Noisy", "'Concise' means giving clear information in few words."],
    ["ANTONYM of 'OPTIMISTIC'", "Pessimistic", "Cheerful", "Hopeful", "Energetic", "'Optimistic' expects good outcomes; 'pessimistic' expects negative ones."],
    ["SYNONYM of 'RESILIENT'", "Adaptable and strong", "Fragile", "Lazy", "Indifferent", "'Resilient' means able to recover quickly from difficulties."],
    ["ANTONYM of 'HOSTILE'", "Friendly", "Aggressive", "Bitter", "Stern", "'Hostile' means unfriendly or opposed; 'friendly' is its opposite."],
    ["SYNONYM of 'METICULOUS'", "Very careful and precise", "Hasty", "Carefree", "Clumsy", "'Meticulous' means showing great attention to detail."],
    ["ANTONYM of 'MANDATORY'", "Optional", "Compulsory", "Urgent", "Strict", "'Mandatory' means required; 'optional' means left to choice."],
  ];

  const voicePairs = [
    ["'The gardener waters the plants daily.'", "The plants are watered daily by the gardener.", "The plants were watered daily by the gardener.", "The plants are watering daily by the gardener.", "The plants have watered daily by the gardener.", "Simple present active ('waters') becomes 'are watered' in passive voice."],
    ["'A young artist painted this mural.'", "This mural was painted by a young artist.", "This mural is painted by a young artist.", "This mural has painted by a young artist.", "This mural had painted by a young artist.", "Simple past active ('painted') becomes 'was painted' in passive voice."],
    ["'The committee will announce the results tomorrow.'", "The results will be announced tomorrow by the committee.", "The results are announced tomorrow by the committee.", "The results were announced tomorrow by the committee.", "The results will announce tomorrow by the committee.", "Simple future active ('will announce') becomes 'will be announced' in passive voice."],
  ];

  const addBatch = (rows, tName, area, prefix) => {
    rows.forEach(([prompt, ans, d1, d2, d3, why]) => {
      generated.push({
        topic: tName,
        area,
        minGrade: grade,
        q: prefix ? `${prefix} ${prompt}` : prompt,
        options: [ans, d1, d2, d3],
        answer: 0,
        why,
      });
    });
  };

  addBatch(svaPairs, "Subject-verb agreement", "Grammar", "Choose the correct verb:");
  addBatch(prepPairs, "Prepositions", "Grammar", "Fill in the blank:");
  addBatch(tensePairs, "Tenses", "Grammar", "Choose the correct verb form:");
  addBatch(vocabPairs, "Synonyms and antonyms", "Vocabulary", "Choose the");
  addBatch(voicePairs, "Active and passive voice", "Grammar", "Change to passive voice:");

  return generated;
}

export function generateEnglishOmrTest(cfg) {
  const gradeNum = Number(cfg.Grade) || 6;
  const want = Number(cfg.Questions) || 10;
  const selectedTopic = cfg.Topic || "Mixed";

  const combinedPool = [
    ...QUESTION_BANK,
    ...(CUSTOM_ENGLISH_QUESTIONS || []),
    ...buildParametricQuestions(selectedTopic, gradeNum),
  ];

  const topicMatches = (item) => {
    if (selectedTopic === "Mixed") return true;
    if (selectedTopic === "Grammar") return item.area === "Grammar";
    if (selectedTopic === "Vocabulary") return item.area === "Vocabulary";
    return item.topic === selectedTopic;
  };

  const isSenior = (Number(cfg.Grade) || 6) >= 9;
  const isDiffCompetition = /Advanced|Competition|Olympiad/i.test(String(cfg.Difficulty || ""));

  const gradeRelevance = (item) => {
    const mg = item.minGrade || 5;
    if (isSenior && isDiffCompetition) return -mg; // prefer senior items first
    return Math.abs(mg - gradeNum);
  };

  let primary = shuffle(combinedPool.filter(topicMatches)).sort(
    (a, b) => gradeRelevance(a) - gradeRelevance(b)
  );
  if (primary.length < want) {
    const rest = shuffle(combinedPool.filter((item) => !topicMatches(item))).sort(
      (a, b) => gradeRelevance(a) - gradeRelevance(b)
    );
    primary = [...primary, ...rest];
  }

  const seen = new Set();
  const list = [];
  for (const item of primary) {
    if (list.length >= want) break;
    if (seen.has(item.q)) continue;
    const distinctOpts = new Set(item.options.map((o) => String(o).trim().toLowerCase()));
    if (distinctOpts.size !== 4 || ![0, 1, 2, 3].includes(item.answer)) continue;
    seen.add(item.q);
    list.push(mixOptions(item));
  }

  return {
    list,
    cfg: { ...cfg },
    id: "EN" + gradeNum + "-" + Date.now().toString(36).toUpperCase(),
  };
}
