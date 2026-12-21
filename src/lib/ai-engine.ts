import type {
  ActivityData,
  ActivitySubtype,
  CaseStudyData,
  ConceptItem,
  DefinitionItem,
  ExampleItem,
  FillBlankItem,
  FlashcardItem,
  ImportantNoteItem,
  LessonAiMetadata,
  LessonRecord,
  LessonSection,
  LessonSectionType,
  MatchingPair,
  MistakeItem,
  OrderStepItem,
  QuizOption,
  QuizQuestion,
  TipItem,
  TrueFalseStatement,
  WorkplaceExampleItem,
} from "@/types/lesson";
import { countWords, createSectionId } from "./utils";

export interface TransformLectureInput {
  qualificationTitle: string;
  levelBadge: string;
  awardingBody?: string;
  unitCode: string;
  unitTitle: string;
  learningOutcome: string;
  assessmentCriterion: string;
  sourceLecture: string;
  coverImage?: string;
  strictVerbatimMode?: boolean;
  preferredActivities?: ActivitySubtype[];
  includeFlashcards?: boolean;
  includeQuiz?: boolean;
  includeReflection?: boolean;
  includeKnowledgeCheck?: boolean;
  chunkDensity?: "bite-sized" | "balanced" | "detailed";
}

interface ParsedBlock {
  heading: string;
  category:
    | "intro"
    | "definition"
    | "steps"
    | "concepts"
    | "important"
    | "example"
    | "workplace"
    | "case-study"
    | "mistakes"
    | "tips"
    | "summary";
  lines: string[];
  rawText: string;
}

const STOP_WORDS = new Set([
  "about",
  "above",
  "after",
  "again",
  "against",
  "although",
  "always",
  "among",
  "because",
  "before",
  "being",
  "between",
  "cannot",
  "could",
  "during",
  "either",
  "ensure",
  "every",
  "example",
  "first",
  "found",
  "further",
  "having",
  "however",
  "important",
  "include",
  "including",
  "instead",
  "likely",
  "might",
  "never",
  "other",
  "others",
  "often",
  "people",
  "rather",
  "really",
  "should",
  "since",
  "someone",
  "something",
  "still",
  "their",
  "there",
  "these",
  "thing",
  "things",
  "those",
  "though",
  "through",
  "under",
  "using",
  "where",
  "whether",
  "which",
  "while",
  "without",
  "would",
]);

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [cleaned];
  return parts.map((s) => s.trim()).filter((s) => s.length > 10);
}

function classifyHeading(heading: string): ParsedBlock["category"] | null {
  const h = heading.toLowerCase().replace(/[:\-–—]/g, "").trim();
  if (!h || h.length > 90) return null;
  if (/^(introduction|overview|background|context|aim|welcome)/.test(h)) return "intro";
  if (/(key\s+)?definition|terminology|glossary|meaning|key\s+terms?/.test(h)) return "definition";
  if (/step|stage|process|procedure|reporting|how\s+to|sequence|phases?/.test(h)) return "steps";
  if (/workplace\s+example|in\s+practice|applied\s+example|sector\s+example/.test(h))
    return "workplace";
  if (/case\s+study|real[\s-]world\s+scenario|mini\s+case/.test(h)) return "case-study";
  if (/^examples?|illustrations?/.test(h)) return "example";
  if (/important(\s+note)?|key\s+note|note\s+well|legal\s+note|warning|remember/.test(h))
    return "important";
  if (/common\s+mistake|pitfall|avoid|misconception|errors?/.test(h)) return "mistakes";
  if (/^tips?|assessor|study\s+tip|best\s+practice\s+tip|exam\s+tip|guidance/.test(h))
    return "tips";
  if (/summary|conclusion|recap|key\s+takeaway|wrap\s*up/.test(h)) return "summary";
  if (
    /concept|principle|framework|theory|explanation|statutory|characteristic|evaluation|analysis|types\s+of|benefits|factors|legislation|duties|responsibilit/.test(
      h
    )
  ) {
    return "concepts";
  }
  return null;
}

function isLikelyHeading(line: string, nextLine?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 80) return false;
  if (/^\d+\.\s/.test(trimmed) || /^[-•*]\s/.test(trimmed)) return false;
  if (trimmed.includes(":") && trimmed.split(":")[1].trim().length > 25) return false;
  if (/[.!?]$/.test(trimmed)) return false;
  if (classifyHeading(trimmed) !== null) return true;
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount <= 7 && nextLine && nextLine.trim().length > 25) {
    const startsUpper = /^[A-Z#]/.test(trimmed);
    return startsUpper;
  }
  return false;
}

function parseLectureBlocks(sourceLecture: string): ParsedBlock[] {
  const rawLines = sourceLecture
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/^#+\s*/, "").trim());

  const blocks: ParsedBlock[] = [];
  let current: ParsedBlock | null = null;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (!line) continue;
    const nextLine = rawLines.slice(i + 1).find((l) => l.length > 0);

    if (isLikelyHeading(line, nextLine)) {
      const cat = classifyHeading(line) ?? "concepts";
      current = {
        heading: line.replace(/:$/, "").trim(),
        category: cat,
        lines: [],
        rawText: "",
      };
      blocks.push(current);
      continue;
    }

    if (!current) {
      current = {
        heading: blocks.length === 0 ? "Introduction" : "Core Explanation",
        category: blocks.length === 0 ? "intro" : "concepts",
        lines: [],
        rawText: "",
      };
      blocks.push(current);
    }

    current.lines.push(line);
  }

  for (const b of blocks) {
    b.rawText = b.lines.join("\n").trim();
  }

  return blocks.filter((b) => b.lines.length > 0);
}

function extractDefinitions(
  blocks: ParsedBlock[],
  sourceLecture: string
): DefinitionItem[] {
  const defs: DefinitionItem[] = [];
  const seen = new Set<string>();

  const pushDef = (term: string, definition: string, context?: string) => {
    const cleanTerm = term.replace(/^[-•*\d.)\s]+/, "").trim();
    const cleanDef = definition.trim();
    if (cleanTerm.length < 2 || cleanTerm.length > 68 || cleanDef.length < 18) return;
    const lower = cleanTerm.toLowerCase();
    if (
      /^(important|tip|note|common mistake|example|workplace example|summary|case study|lo\d|ac\s*\d)/i.test(
        lower
      )
    ) {
      return;
    }
    if (seen.has(lower) || defs.some((d) => d.definition.toLowerCase().replace(/\s+/g, " ") === cleanDef.toLowerCase().replace(/\s+/g, " "))) return;
    seen.add(lower);
    defs.push({
      id: createSectionId("def"),
      term: cleanTerm,
      definition: cleanDef,
      context,
      keyPhrase: cleanDef.split(/[.,;]/)[0]?.slice(0, 72),
      sourceNote: `${cleanTerm}: ${cleanDef}`,
    });
  };

  for (const b of blocks) {
    if (b.category === "definition") {
      for (const line of b.lines) {
        const colonIdx = line.indexOf(":");
        if (colonIdx > 1 && colonIdx < 62) {
          pushDef(line.slice(0, colonIdx), line.slice(colonIdx + 1), b.heading);
        } else {
          const dashMatch = line.match(/^([^–—-]{3,55})\s+[–—-]\s+(.{20,})$/);
          if (dashMatch) {
            pushDef(dashMatch[1], dashMatch[2], b.heading);
          } else {
            const isMatch = line.match(
              /^([A-Z][A-Za-z0-9\s/()&-]{2,50}?)\s+(?:is defined as|refers to|means|is the)\s+(.{20,})$/
            );
            if (isMatch) {
              pushDef(isMatch[1], isMatch[0], b.heading);
            }
          }
        }
      }
    }
  }

  // Fallback scan across entire lecture for inline definitions
  if (defs.length < 2) {
    const sentences = splitSentences(sourceLecture);
    for (const sentence of sentences) {
      const colonMatch = sentence.match(/^([A-Z][A-Za-z0-9\s()/-]{2,45}):\s+(.{24,})$/);
      if (colonMatch) {
        pushDef(colonMatch[1], colonMatch[2], "Extracted from tutor notes");
        continue;
      }
      const pattern = sentence.match(
        /^([A-Z][A-Za-z0-9\s()/-]{2,42}?)\s+(?:is defined as|refers to|means|describes|represents)\s+(.{22,})$/
      );
      if (pattern) {
        pushDef(pattern[1], sentence, "Extracted from tutor notes");
      }
    }
  }

  return defs.slice(0, 8);
}

function extractSteps(blocks: ParsedBlock[], sourceLecture: string): OrderStepItem[] {
  const steps: OrderStepItem[] = [];

  for (const b of blocks) {
    if (b.category === "steps") {
      b.lines.forEach((line) => {
        const stripped = line.replace(/^(?:step\s*\d+[:.)\s-]*|\d+[:.)]\s*|[-•*]\s*)/i, "").trim();
        if (stripped.length > 14) {
          const firstClause = stripped.split(/[,.;:]/)[0] ?? stripped;
          steps.push({
            id: createSectionId("step"),
            label:
              firstClause.length > 18 && firstClause.length < 75
                ? firstClause
                : stripped.slice(0, 68) + (stripped.length > 68 ? "…" : ""),
            detail: stripped,
            correctPosition: steps.length + 1,
          });
        }
      });
    }
  }

  if (steps.length < 3) {
    const numbered = sourceLecture
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => /^\d+[.)]\s+.{12,}/.test(l));
    if (numbered.length >= 3) {
      steps.length = 0;
      numbered.slice(0, 6).forEach((line, idx) => {
        const stripped = line.replace(/^\d+[.)]\s+/, "").trim();
        steps.push({
          id: createSectionId("step"),
          label: stripped.split(/[,.;:]/)[0]?.slice(0, 72) || stripped.slice(0, 72),
          detail: stripped,
          correctPosition: idx + 1,
        });
      });
    }
  }

  return steps.slice(0, 6);
}

function extractImportantNotes(
  blocks: ParsedBlock[],
  sourceLecture: string
): ImportantNoteItem[] {
  const notes: ImportantNoteItem[] = [];
  const addNote = (raw: string, labelHint = "Key Note") => {
    const cleaned = raw.replace(/^(?:important|note|warning|remember)[:\s-]*/i, "").trim();
    if (cleaned.length < 18) return;
    if (notes.some((n) => n.content === cleaned)) return;
    const isStatutory = /\b(act\s+\d{4}|regulation|gdpr|statutory|legal|law|duty|kcsie|ico|hse)\b/i.test(
      cleaned
    );
    const isWarning = /\b(never|must not|avoid|prohibit|cannot|risk|danger)\b/i.test(cleaned);
    notes.push({
      id: createSectionId("note"),
      label: isStatutory ? "Statutory / UK Law" : isWarning ? "Critical Rule" : labelHint,
      severity: isStatutory ? "statutory" : isWarning ? "warning" : "info",
      content: cleaned,
      revealDetail: isStatutory
        ? "Cite this legislation or statutory requirement directly when evidencing the assessment criterion."
        : "Keep this principle visible when applying the lecture concepts to workplace scenarios.",
    });
  };

  for (const b of blocks) {
    if (b.category === "important") {
      b.lines.forEach((l) => addNote(l, b.heading));
    }
  }

  for (const line of sourceLecture.split("\n")) {
    const trimmed = line.trim();
    if (/^(?:important|remember|note|warning|key point):/i.test(trimmed)) {
      addNote(trimmed, "Tutor Highlight");
    }
  }

  return notes.slice(0, 5);
}

function extractExamples(
  blocks: ParsedBlock[],
  sourceLecture: string
): { standard: ExampleItem[]; workplace: WorkplaceExampleItem[] } {
  const standard: ExampleItem[] = [];
  const workplace: WorkplaceExampleItem[] = [];

  const parseWorkplaceLine = (line: string, idx: number) => {
    const roleMatch = line.match(
      /^workplace\s+example\s*(?:\(([^)]+)\))?[:\s-]*(.+)$/i
    );
    const body = roleMatch ? roleMatch[2].trim() : line.replace(/^[-•*]\s*/, "").trim();
    const setting = roleMatch?.[1]?.trim() || `UK Workplace Scenario ${idx + 1}`;
    const sentences = splitSentences(body);
    workplace.push({
      id: createSectionId("wp"),
      role: setting.includes("College") || setting.includes("Training")
        ? "Education Practitioner"
        : setting.includes("Care")
          ? "Care Worker"
          : setting.includes("Retail") || setting.includes("Customer")
            ? "Front-line Adviser"
            : "Workplace Practitioner",
      setting,
      title: `Applied Practice: ${setting}`,
      situation: sentences[0] ?? body,
      application: sentences.slice(1).join(" ") || body,
      outcome:
        sentences.length > 2
          ? sentences[sentences.length - 1]
          : "Demonstrates faithful application of the tutor's stated principle in a real UK setting.",
    });
  };

  for (const b of blocks) {
    if (b.category === "workplace") {
      b.lines.forEach((line, idx) => {
        if (line.length > 22) parseWorkplaceLine(line, idx);
      });
    } else if (b.category === "example") {
      b.lines.forEach((line, idx) => {
        if (/^workplace\s+example/i.test(line)) {
          parseWorkplaceLine(line, workplace.length);
        } else if (line.length > 22) {
          const titleMatch = line.match(/^([^:]{4,52}):\s+(.{18,})$/);
          standard.push({
            id: createSectionId("ex"),
            title: titleMatch ? titleMatch[1].trim() : `Example ${idx + 1}`,
            contextTag: "From Tutor Lecture",
            content: titleMatch ? titleMatch[2].trim() : line,
            analysis:
              "Notice how this concrete illustration translates the abstract assessment criterion into observable evidence.",
          });
        }
      });
    }
  }

  if (standard.length === 0 && workplace.length === 0) {
    for (const sentence of splitSentences(sourceLecture)) {
      if (/\b(for example|for instance|such as)\b/i.test(sentence) && sentence.length > 36) {
        standard.push({
          id: createSectionId("ex"),
          title: `Illustrative Example ${standard.length + 1}`,
          contextTag: "Verbatim Extract",
          content: sentence,
          analysis:
            "Compare this example with the definitions presented earlier to reinforce conceptual accuracy.",
        });
      }
      if (standard.length >= 3) break;
    }
  }

  return { standard: standard.slice(0, 5), workplace: workplace.slice(0, 5) };
}

function extractCaseStudy(blocks: ParsedBlock[], unitTitle: string): CaseStudyData | null {
  const block = blocks.find((b) => b.category === "case-study");
  if (!block || block.rawText.length < 60) return null;
  const sentences = splitSentences(block.rawText);
  const bg = sentences[0] ?? block.rawText;
  const challenge = sentences[1] ?? sentences[0] ?? block.rawText;
  const actionTaken =
    sentences.length >= 4 ? sentences[2] : sentences[sentences.length - 1] ?? block.rawText;
  const outcome =
    sentences.length >= 4
      ? sentences.slice(3).join(" ")
      : sentences[sentences.length - 1] ?? block.rawText;

  return {
    organisation: block.heading.replace(/case study[:\s-]*/i, "").trim() || "UK Workplace Case Study",
    sector: unitTitle,
    title: block.heading || "Applied Case Study",
    background: bg,
    challenge,
    actionTaken,
    outcome,
    discussionPrompts: [
      {
        id: createSectionId("csq"),
        prompt: "What was the core risk, tension, or compliance issue illustrated in this case study?",
        modelAnswer: challenge,
      },
      {
        id: createSectionId("csq"),
        prompt: "How did the response resolve the issue in line with good UK practice?",
        modelAnswer: `${actionTaken} ${outcome !== actionTaken ? outcome : ""}`.trim(),
      },
    ],
  };
}

function extractMistakes(blocks: ParsedBlock[], sourceLecture: string): MistakeItem[] {
  const items: MistakeItem[] = [];
  const parseLine = (line: string) => {
    const cleaned = line.replace(/^(?:common\s+mistake|mistake|pitfall)[:\s-]*/i, "").trim();
    if (cleaned.length < 18) return;
    const sentences = splitSentences(cleaned);
    const mistake = sentences[0] ?? cleaned;
    const bestPractice =
      sentences.length > 1
        ? sentences.slice(1).join(" ")
        : "Apply the accurate principle from the lecture notes consistently and verify against statutory or organisational procedures.";
    items.push({
      id: createSectionId("mis"),
      mistake,
      whyItMatters: "Assessors frequently penalise this error because it weakens workplace safety, compliance, or precision.",
      bestPractice,
    });
  };

  for (const b of blocks) {
    if (b.category === "mistakes") {
      b.lines.forEach(parseLine);
    }
  }

  if (items.length === 0) {
    for (const line of sourceLecture.split("\n")) {
      if (/^common\s+mistake:/i.test(line.trim())) parseLine(line.trim());
    }
  }

  return items.slice(0, 5);
}

function extractTips(blocks: ParsedBlock[], sourceLecture: string): TipItem[] {
  const tips: TipItem[] = [];
  const parseLine = (line: string) => {
    const cleaned = line.replace(/^(?:tip|assessor\s+tip|exam\s+tip|study\s+tip)[:\s-]*/i, "").trim();
    if (cleaned.length < 16) return;
    tips.push({
      id: createSectionId("tip"),
      category: "Assessment Guidance",
      tip: cleaned,
      whyHelpful: "Directly strengthens evidence for this Assessment Criterion.",
    });
  };

  for (const b of blocks) {
    if (b.category === "tips") b.lines.forEach(parseLine);
  }
  if (tips.length === 0) {
    for (const line of sourceLecture.split("\n")) {
      if (/^(?:tip|assessor tip):/i.test(line.trim())) parseLine(line.trim());
    }
  }
  return tips.slice(0, 4);
}

function rotateArray<T>(arr: T[], seed: number): T[] {
  if (arr.length <= 1) return [...arr];
  const offset = ((seed % arr.length) + arr.length) % arr.length;
  return [...arr.slice(offset), ...arr.slice(0, offset)];
}

function pickKeyWord(sentence: string, used: Set<string>): string | null {
  const words = sentence.match(/\b[A-Za-z][a-zA-Z-]{4,}\b/g) ?? [];
  const candidates = words.filter(
    (w) => !STOP_WORDS.has(w.toLowerCase()) && !used.has(w.toLowerCase())
  );
  if (candidates.length === 0) return null;
  // Prefer domain-feeling longer words
  candidates.sort((a, b) => b.length - a.length);
  return candidates[0] ?? null;
}

function buildQuizQuestions(
  definitions: DefinitionItem[],
  steps: OrderStepItem[],
  mistakes: MistakeItem[],
  allSentences: string[],
  assessmentCriterion: string,
  variantSeed = 0
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const rotatedDefs = rotateArray(definitions, variantSeed);

  // 1. Definition MCQs with explicit distractor explanations
  for (let i = 0; i < Math.min(2, rotatedDefs.length); i++) {
    const target = rotatedDefs[i];
    const others = definitions.filter((d) => d.term !== target.term);
    const distractors: QuizOption[] = [];

    for (let j = 0; j < Math.min(3, others.length); j++) {
      const other = others[(j + variantSeed) % others.length];
      distractors.push({
        id: createSectionId("opt"),
        text: other.definition.length > 145 ? `${other.definition.slice(0, 142)}…` : other.definition,
        isCorrect: false,
        whyIncorrect: `This actually describes "${other.term}", not "${target.term}". Be careful not to confuse these two terms in your assessment.`,
      });
    }

    const fallbackDistractors = [
      {
        text: `An optional informal preference that staff only follow when managers are physically observing.`,
        why: `According to the tutor's lecture, ${target.term} is an established core principle rather than an optional informal habit.`,
      },
      {
        text: `A retrospective administrative task carried out solely at the end of the financial year.`,
        why: `The lecture notes frame ${target.term} as part of active, ongoing professional practice rather than an annual paperwork exercise.`,
      },
      {
        text: `A responsibility restricted exclusively to external regulators with no involvement from everyday practitioners.`,
        why: `In UK qualifications, practitioners have direct day-to-day responsibility for applying ${target.term} in their setting.`,
      },
    ];

    let fIdx = 0;
    while (distractors.length < 3 && fIdx < fallbackDistractors.length) {
      const fb = fallbackDistractors[fIdx++];
      distractors.push({
        id: createSectionId("opt"),
        text: fb.text,
        isCorrect: false,
        whyIncorrect: fb.why,
      });
    }

    const correctOpt: QuizOption = {
      id: createSectionId("opt"),
      text: target.definition.length > 145 ? `${target.definition.slice(0, 142)}…` : target.definition,
      isCorrect: true,
    };

    const used = new Set([correctOpt.text.toLowerCase().trim()]);
    const uniqueDistractors = distractors.filter((option) => {
      const text = option.text.toLowerCase().trim();
      if (used.has(text)) return false;
      used.add(text);
      return true;
    });
    const options = rotateArray([correctOpt, ...uniqueDistractors], i + variantSeed + 1);
    questions.push({
      id: createSectionId("q"),
      prompt: `According to the lecture notes, which statement best defines "${target.term}"?`,
      difficulty: "core",
      options,
      explanation: `Correct! As stated in the tutor's lecture, ${target.term} is: "${target.definition}"`,
      sourceReference: `Tutor Definition · ${target.term}`,
    });
  }

  // 2. Step sequence question if steps exist
  if (steps.length >= 3) {
    const firstStep = steps[0];
    const laterSteps = steps.slice(1, 4);
    const options: QuizOption[] = rotateArray(
      [
        {
          id: createSectionId("opt"),
          text: firstStep.detail ?? firstStep.label,
          isCorrect: true,
        },
        ...laterSteps.map((st, idx) => ({
          id: createSectionId("opt"),
          text: st.detail ?? st.label,
          isCorrect: false,
          whyIncorrect: `This occurs later in the sequence (Step ${idx + 2}), after establishing Step 1 first.`,
        })),
      ],
      variantSeed + 2
    );

    questions.push({
      id: createSectionId("q"),
      prompt: `When following the structured process outlined in the lecture, which action should come FIRST?`,
      difficulty: "applied",
      options,
      explanation: `Step 1 must come first: "${firstStep.detail ?? firstStep.label}". Establishing this foundation ensures all subsequent stages are safe, accurate, and compliant.`,
      sourceReference: "Structured Process · Step 1",
    });
  }

  // 3. Common mistake / best-practice question
  if (mistakes.length >= 1) {
    const targetMistake = mistakes[variantSeed % mistakes.length];
    const options: QuizOption[] = rotateArray(
      [
        {
          id: createSectionId("opt"),
          text: targetMistake.bestPractice,
          isCorrect: true,
        },
        {
          id: createSectionId("opt"),
          text: targetMistake.mistake,
          isCorrect: false,
          whyIncorrect: `The tutor explicitly flags this as a common mistake to avoid because it undermines professional standards.`,
        },
        {
          id: createSectionId("opt"),
          text: `Delay action until colleagues raise the issue independently during an annual review.`,
          isCorrect: false,
          whyIncorrect: `Passive delay creates preventable risk and contradicts the proactive duty described in the lecture.`,
        },
        {
          id: createSectionId("opt"),
          text: `Rely purely on personal assumptions without recording facts or checking organisational policy.`,
          isCorrect: false,
          whyIncorrect: `Assumptions without factual evidence or policy alignment fail UK qualification assessment requirements.`,
        },
      ],
      variantSeed + 3
    );

    questions.push({
      id: createSectionId("q"),
      prompt: `Which approach demonstrates recommended UK best practice while avoiding a common mistake highlighted in this lecture?`,
      difficulty: "evaluation",
      options,
      explanation: `Recommended practice: ${targetMistake.bestPractice} (Avoiding the pitfall: "${targetMistake.mistake}")`,
      sourceReference: "Common Mistakes & Best Practice",
    });
  }

  // 4. Reverse-term / concept recall question
  if (rotatedDefs.length >= 3 && questions.length < 4) {
    const target = rotatedDefs[2];
    const others = rotatedDefs.filter((d) => d.term !== target.term).slice(0, 3);
    const options: QuizOption[] = rotateArray(
      [
        { id: createSectionId("opt"), text: target.term, isCorrect: true },
        ...others.map((o) => ({
          id: createSectionId("opt"),
          text: o.term,
          isCorrect: false,
          whyIncorrect: `"${o.term}" refers instead to: ${o.definition.slice(0, 105)}${o.definition.length > 105 ? "…" : ""}`,
        })),
      ],
      variantSeed + 1
    );
    questions.push({
      id: createSectionId("q"),
      prompt: `Which key term matches this explanation: "${target.definition.slice(0, 140)}${target.definition.length > 140 ? "…" : ""}"?`,
      difficulty: "applied",
      options,
      explanation: `"${target.term}" is the exact term defined this way in the tutor's lecture material.`,
      sourceReference: `Terminology Check · ${target.term}`,
    });
  }

  // 5. Fallback grounded sentence question if lecture had few definitions/steps
  if (questions.length < 3) {
    const richSentences = rotateArray(
      allSentences.filter((s) => s.length >= 45 && s.length <= 185),
      variantSeed
    );
    for (const s of richSentences) {
      if (questions.length >= 3) break;
      const kw = pickKeyWord(s, new Set());
      if (!kw) continue;
      const blanked = s.replace(new RegExp(`\\b${kw}\\b`), "________");
      const altWords = rotateArray(
        Array.from(
          new Set(
            allSentences
              .join(" ")
              .match(/\b[A-Za-z][a-zA-Z-]{5,}\b/g)
              ?.filter(
                (w) =>
                  w.toLowerCase() !== kw.toLowerCase() &&
                  !STOP_WORDS.has(w.toLowerCase())
              ) ?? []
          )
        ),
        variantSeed + questions.length
      ).slice(0, 3);
      while (altWords.length < 3) {
        altWords.push(["informality", "discretion", "exemption"][altWords.length] ?? "exception");
      }

      const options: QuizOption[] = rotateArray(
        [
          { id: createSectionId("opt"), text: kw, isCorrect: true },
          ...altWords.map((aw) => ({
            id: createSectionId("opt"),
            text: aw,
            isCorrect: false,
            whyIncorrect: `"${aw}" does not accurately reflect the wording or meaning stated in the tutor's lecture for this point.`,
          })),
        ],
        variantSeed + questions.length
      );

      questions.push({
        id: createSectionId("q"),
        prompt: `Complete this statement from the lecture accurately: "${blanked}"`,
        difficulty: "core",
        options,
        explanation: `The verbatim lecture statement reads: "${s}" (supporting ${assessmentCriterion.slice(0, 65)}).`,
        sourceReference: "Lecture Content Recall",
      });
    }
  }

  return questions.map((question) => {
    const correctTexts = new Set(question.options.filter((option) => option.isCorrect).map((option) => option.text.trim().toLowerCase()));
    const seen = new Set<string>();
    const options = question.options.filter((option) => {
      const text = option.text.trim().toLowerCase();
      if (seen.has(text) || (!option.isCorrect && correctTexts.has(text))) return false;
      seen.add(text);
      return true;
    });
    return { ...question, options };
  }).filter((question) => question.options.length >= 2).slice(0, 5);
}

function buildFlashcards(
  definitions: DefinitionItem[],
  examples: ExampleItem[],
  workplace: WorkplaceExampleItem[],
  allSentences: string[],
  variantSeed = 0
): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  const rotatedDefs = rotateArray(definitions, variantSeed);

  rotatedDefs.slice(0, 6).forEach((d, idx) => {
    const matchedEx =
      examples.find((e) => e.content.toLowerCase().includes(d.term.toLowerCase()))?.content ||
      workplace.find((w) =>
        `${w.situation} ${w.application}`.toLowerCase().includes(d.term.toLowerCase())
      )?.situation ||
      allSentences.find(
        (s) =>
          s.toLowerCase().includes(d.term.toLowerCase()) &&
          s.trim() !== d.definition.trim() &&
          s.length > 35
      ) ||
      examples[idx % Math.max(1, examples.length)]?.content ||
      workplace[idx % Math.max(1, workplace.length)]?.situation ||
      `Apply "${d.term}" accurately when explaining workplace practice for this assessment criterion.`;

    cards.push({
      id: createSectionId("fc"),
      term: d.term,
      category: d.context || "Key Term",
      meaning: d.definition,
      example: matchedEx.length > 180 ? `${matchedEx.slice(0, 177)}…` : matchedEx,
    });
  });

  if (cards.length < 3) {
    const candidates = rotateArray(
      allSentences.filter((s) => s.length >= 45 && s.length <= 180),
      variantSeed
    );
    const used = new Set(cards.map((c) => c.term.toLowerCase()));
    for (const s of candidates) {
      if (cards.length >= 4) break;
      const kw = pickKeyWord(s, used);
      if (!kw) continue;
      used.add(kw.toLowerCase());
      cards.push({
        id: createSectionId("fc"),
        term: kw.charAt(0).toUpperCase() + kw.slice(1),
        category: "Core Concept",
        meaning: s,
        example: "Reference this principle directly with a workplace example in your written evidence.",
      });
    }
  }

  return cards;
}

export function buildActivityData(
  subtype: ActivitySubtype,
  parsed: {
    definitions: DefinitionItem[];
    steps: OrderStepItem[];
    mistakes: MistakeItem[];
    examples: ExampleItem[];
    workplace: WorkplaceExampleItem[];
    importantNotes: ImportantNoteItem[];
    allSentences: string[];
    unitTitle: string;
    coverImage: string;
  },
  variantSeed = 0
): ActivityData {
  const {
    definitions,
    steps,
    mistakes,
    examples,
    workplace,
    importantNotes,
    allSentences,
    unitTitle,
    coverImage,
  } = parsed;

  if (subtype === "matching") {
    const pairs: MatchingPair[] = rotateArray(definitions, variantSeed)
      .slice(0, 4)
      .map((d) => ({
        id: createSectionId("pair"),
        left: d.term,
        right: d.definition.length > 115 ? `${d.definition.slice(0, 112)}…` : d.definition,
      }));
    if (pairs.length < 3) {
      const fallbacks = rotateArray(steps, variantSeed).slice(0, 4);
      fallbacks.forEach((st, idx) => {
        if (pairs.length < 4) {
          pairs.push({
            id: createSectionId("pair"),
            left: `Stage ${idx + 1}`,
            right: (st.detail ?? st.label).slice(0, 110),
          });
        }
      });
    }
    while (pairs.length < 3) {
      const s = allSentences[(pairs.length + variantSeed) % Math.max(1, allSentences.length)] ??
        "Core lecture principle applied in UK workplace practice.";
      const kw = pickKeyWord(s, new Set(pairs.map((p) => p.left.toLowerCase()))) ?? `Concept ${pairs.length + 1}`;
      pairs.push({
        id: createSectionId("pair"),
        left: kw.charAt(0).toUpperCase() + kw.slice(1),
        right: s.slice(0, 110),
      });
    }
    return {
      subtype: "matching",
      instructions:
        "Select a key term on the left, then click its matching explanation from the tutor's lecture on the right.",
      matching: {
        leftHeading: "Key Terms",
        rightHeading: "Lecture Explanations",
        pairs: pairs.filter((pair, index) => pairs.findIndex((other) => other.right.trim().toLowerCase() === pair.right.trim().toLowerCase() || other.left.trim().toLowerCase() === pair.left.trim().toLowerCase()) === index),
      },
    };
  }

  if (subtype === "drag-order") {
    const items: OrderStepItem[] =
      steps.length >= 3
        ? steps.slice(0, 5).map((s, idx) => ({ ...s, id: createSectionId("ord"), correctPosition: idx + 1 }))
        : allSentences.slice(0, 4).map((s, idx) => ({
            id: createSectionId("ord"),
            label: s.split(/[,.;]/)[0]?.slice(0, 62) || `Step ${idx + 1}`,
            detail: s,
            correctPosition: idx + 1,
          }));
    return {
      subtype: "drag-order",
      instructions:
        "Drag the cards (or use the up/down arrows) to arrange these stages into the exact recommended order from the lecture.",
      dragOrder: {
        prompt: `Order the key stages for ${unitTitle} from first to last:`,
        items,
        explanation:
          "Following this logical sequence ensures compliance, thorough documentation, and consistent learner/workplace outcomes.",
      },
    };
  }

  if (subtype === "fill-blanks") {
    const used = new Set<string>();
    const blanks: FillBlankItem[] = [];
    const pool = rotateArray(
      [
        ...definitions.map((d) => `${d.term}: ${d.definition}`),
        ...importantNotes.map((n) => n.content),
        ...allSentences.filter((s) => s.length >= 42 && s.length <= 160),
      ],
      variantSeed
    );

    for (const sentence of pool) {
      if (blanks.length >= 3) break;
      const kw = pickKeyWord(sentence, used);
      if (!kw) continue;
      const match = sentence.match(new RegExp(`\\b${kw}\\b`));
      if (!match || match.index === undefined) continue;
      used.add(kw.toLowerCase());
      blanks.push({
        id: createSectionId("blk"),
        before: sentence.slice(0, match.index),
        answer: match[0],
        after: sentence.slice(match.index + match[0].length),
        hint: `Starts with "${match[0][0].toUpperCase()}" (${match[0].length} letters)`,
      });
    }

    const extraWord =
      pickKeyWord(allSentences.join(" "), used) ?? "optional";
    const wordBank = rotateArray(
      [...blanks.map((b) => b.answer), extraWord],
      variantSeed + 1
    );

    return {
      subtype: "fill-blanks",
      instructions:
        "Complete these exact statements taken from the tutor's lecture using the word bank below (1 distractor word will remain unused).",
      fillBlanks: {
        contextTitle: "Verbatim Lecture Recall",
        wordBank,
        blanks,
        explanation:
          "All completed sentences match the tutor's original academic wording verbatim.",
      },
    };
  }

  if (subtype === "true-false") {
    const statements: TrueFalseStatement[] = [];
    const truthPool = rotateArray(
      [
        ...importantNotes.map((n) => n.content),
        ...definitions.map((d) => `${d.term} refers to: ${d.definition}`),
        ...allSentences.filter((s) => s.length >= 38 && s.length <= 165),
      ],
      variantSeed
    );

    if (truthPool[0]) {
      statements.push({
        id: createSectionId("tf"),
        statement: truthPool[0],
        isTrue: true,
        explanation: "True — this statement reflects the exact guidance provided in the tutor's lecture.",
        sourceQuote: truthPool[0],
      });
    }

    if (mistakes[0]) {
      statements.push({
        id: createSectionId("tf"),
        statement: `Good UK practice recommends the following approach: ${mistakes[0].mistake}`,
        isTrue: false,
        explanation: `False — the lecture identifies this as a common mistake! Instead: ${mistakes[0].bestPractice}`,
        sourceQuote: mistakes[0].mistake,
      });
    } else if (definitions.length >= 2) {
      statements.push({
        id: createSectionId("tf"),
        statement: `"${definitions[0].term}" is defined in this lecture as: ${definitions[1].definition}`,
        isTrue: false,
        explanation: `False — that definition belongs to "${definitions[1].term}". "${definitions[0].term}" means: ${definitions[0].definition}`,
      });
    }

    if (truthPool[1]) {
      statements.push({
        id: createSectionId("tf"),
        statement: truthPool[1],
        isTrue: true,
        explanation: "True — verified directly against your tutor's core lecture explanation.",
        sourceQuote: truthPool[1],
      });
    }

    if (mistakes[1]) {
      statements.push({
        id: createSectionId("tf"),
        statement: `According to this criterion, it is acceptable to ${mistakes[1].mistake.charAt(0).toLowerCase()}${mistakes[1].mistake.slice(1)}`,
        isTrue: false,
        explanation: `False — avoid this pitfall. Best practice: ${mistakes[1].bestPractice}`,
      });
    } else {
      statements.push({
        id: createSectionId("tf"),
        statement: `The principles covered in "${unitTitle}" are purely optional and do not need factual evidence in workplace practice.`,
        isTrue: false,
        explanation:
          "False — UK regulated qualification standards require accurate, evidence-based workplace application.",
      });
    }

    return {
      subtype: "true-false",
      instructions:
        "Evaluate each statement against the tutor's lecture notes and choose True or False for immediate feedback.",
      trueFalse: { statements: statements.slice(0, 4) },
    };
  }

  if (subtype === "scenario-decision") {
    const wp = workplace[variantSeed % Math.max(1, workplace.length)];
    const bestMistake = mistakes[0];
    return {
      subtype: "scenario-decision",
      instructions:
        "Put yourself in the practitioner's role. Read the scenario and select the decision that best aligns with the lecture guidance.",
      scenarioDecision: {
        role: wp?.role ?? "UK Practitioner",
        scenario:
          wp?.situation ??
          examples[0]?.content ??
          `During a routine shift related to ${unitTitle}, a colleague asks you to cut corners to save time while facing an urgent deadline.`,
        question: "What is the most compliant and effective immediate action to take?",
        options: rotateArray(
          [
            {
              id: createSectionId("dec"),
              label: "Follow structured policy & record objectively",
              description:
                wp?.application ??
                steps[0]?.detail ??
                "Follow the structured process outlined in the lecture, maintain accurate factual records, and escalate appropriately.",
              isBest: true,
              feedback:
                "Excellent judgement! This matches the tutor's exact guidance and protects both individuals and the organisation.",
              consequence:
                "Risks are controlled promptly, audit evidence is robust, and statutory duties are upheld.",
            },
            {
              id: createSectionId("dec"),
              label: "Handle informally without documenting",
              description:
                bestMistake?.mistake ??
                "Resolve it casually through verbal chat and skip making any written record to keep things simple.",
              isBest: false,
              feedback:
                "Not recommended — skipping structured records or acting informally exposes learners and staff to recurring risk.",
              consequence:
                "If reviewed later by a manager, assessor, or regulator, no reliable evidence exists.",
            },
            {
              id: createSectionId("dec"),
              label: "Defer responsibility to next month's meeting",
              description:
                "Wait to see whether the issue resolves on its own before raising it with the responsible lead.",
              isBest: false,
              feedback:
                "Incorrect — delaying action allows minor issues to escalate into serious compliance or safety failures.",
              consequence:
                "Potential harm or non-compliance continues unaddressed.",
            },
          ],
          variantSeed
        ),
      },
    };
  }

  if (subtype === "hotspot") {
    const notePool = [
      ...definitions.slice(0, 2).map((d) => ({ label: d.term, desc: d.definition, cat: "Definition" })),
      ...importantNotes.slice(0, 2).map((n) => ({ label: n.label, desc: n.content, cat: "Key Check" })),
      ...steps.slice(0, 2).map((s, i) => ({ label: `Step ${i + 1}`, desc: s.detail ?? s.label, cat: "Action" })),
    ].slice(0, 4);

    const coords = [
      { x: 24, y: 42 },
      { x: 52, y: 34 },
      { x: 76, y: 50 },
      { x: 38, y: 72 },
    ];

    return {
      subtype: "hotspot",
      instructions:
        "Click each numbered marker on the workplace scene to inspect how key lecture principles apply in practice.",
      hotspot: {
        imageUrl: coverImage || "/images/unit-health-safety.png",
        imageAlt: `Interactive workplace inspection scene for ${unitTitle}`,
        sceneTitle: `Interactive Scene: ${unitTitle}`,
        pins: notePool.map((item, idx) => ({
          id: createSectionId("pin"),
          xPercent: coords[idx]?.x ?? 50,
          yPercent: coords[idx]?.y ?? 50,
          label: item.label,
          category: item.cat,
          description: item.desc,
          actionRequired:
            mistakes[idx]?.bestPractice ??
            "Verify that daily workplace practice aligns with this lecture requirement and keep accurate evidence.",
        })),
      },
    };
  }

  if (subtype === "quick-recap") {
    const sourceItems = rotateArray(
      [
        ...definitions.slice(0, 2).map((d) => ({
          statement: `I can define "${d.term}" accurately in my own assessment work.`,
          clarification: d.definition,
        })),
        ...importantNotes.slice(0, 2).map((n) => ({
          statement: `I understand the key statutory/practical rule: ${n.label}.`,
          clarification: n.content,
        })),
      ],
      variantSeed
    );
    return {
      subtype: "quick-recap",
      instructions:
        "Tap each checkpoint once you have mentally recalled the explanation, then inspect the tutor's exact note to verify.",
      quickRecap: {
        items: sourceItems.slice(0, 4).map((it) => ({
          id: createSectionId("rc"),
          statement: it.statement,
          clarification: it.clarification,
        })),
      },
    };
  }

  // reveal-cards
  const cards: { id: string; prompt: string; hint?: string; answer: string }[] = rotateArray(
    definitions,
    variantSeed
  )
    .slice(0, 4)
    .map((d) => ({
      id: createSectionId("rev"),
      prompt: `How would you explain "${d.term}" to an assessor?`,
      hint: `Key phrase: ${d.keyPhrase?.slice(0, 42) ?? "Think of core purpose"}…`,
      answer: d.definition,
    }));
  if (cards.length < 3) {
    allSentences.slice(0, 3).forEach((s, idx) => {
      cards.push({
        id: createSectionId("rev"),
        prompt: `Recall Key Point ${idx + 1} from this criterion before revealing:`,
        answer: s,
      });
    });
  }
  return {
    subtype: "reveal-cards",
    instructions:
      "Pause and formulate your answer aloud or in your head, then click each card to reveal the exact academic note.",
    revealCards: { cards: cards.slice(0, 4) },
  };
}

export function computeFidelityScore(
  sourceLecture: string,
  sections: LessonSection[]
): { score: number; preservedSentences: number; totalSentences: number } {
  const sourceSentences = splitSentences(sourceLecture);
  if (sourceSentences.length === 0) {
    return { score: 100, preservedSentences: 0, totalSentences: 0 };
  }

  // Approximate source coverage, not proof of factual correctness. Do not
  // count the hidden verbatimSource field as learner-facing content.
  const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const content = normalize(sections.filter((section) => !section.isAiGenerated).map(extractPlainTextFromSection).join(" "));
  const preserved = sourceSentences.filter((sentence) => {
    const normalized = normalize(sentence);
    return normalized.length > 0 && content.includes(normalized);
  }).length;
  const score = Math.round((preserved / sourceSentences.length) * 100);
  return {
    score,
    preservedSentences: preserved,
    totalSentences: sourceSentences.length,
  };
}

export async function transformLectureToLesson(
  input: TransformLectureInput
): Promise<{
  sections: LessonSection[];
  fidelityScore: number;
  estimatedMinutes: number;
  aiMetadata: LessonAiMetadata;
}> {
  const blocks = parseLectureBlocks(input.sourceLecture);
  const allSentences = splitSentences(input.sourceLecture);
  const definitions = extractDefinitions(blocks, input.sourceLecture);
  const steps = extractSteps(blocks, input.sourceLecture);
  const importantNotes = extractImportantNotes(blocks, input.sourceLecture);
  const { standard: examples, workplace } = extractExamples(blocks, input.sourceLecture);
  const caseStudy = extractCaseStudy(blocks, input.unitTitle);
  const mistakes = extractMistakes(blocks, input.sourceLecture);
  const tips = extractTips(blocks, input.sourceLecture);
  const coverImage = input.coverImage || "/images/unit-health-safety.png";

  const sections: LessonSection[] = [];

  // 1. Introduction (Mandatory)
  const introBlock = blocks.find((b) => b.category === "intro") ?? blocks[0];
  const introParagraphs = introBlock ? introBlock.lines : allSentences.slice(0, 2);
  const overview =
    introParagraphs[0] ??
    `Explore ${input.unitTitle} interactively using your tutor's original academic material.`;

  const objectives: string[] = [
    input.assessmentCriterion,
    ...(definitions.length > 0
      ? [`Define key terms including ${definitions.slice(0, 3).map((d) => d.term).join(", ")}`]
      : []),
    ...(workplace.length > 0 || examples.length > 0
      ? ["Apply concepts to realistic UK workplace examples and scenarios"]
      : []),
    "Demonstrate understanding through interactive activities and a knowledge quiz",
  ];

  sections.push({
    id: createSectionId("intro"),
    type: "introduction",
    title: input.unitTitle,
    subtitle: `${input.unitCode} · Interactive Learning Module`,
    presentationStyle: "hero-card",
    isAiGenerated: false,
    fidelityTag: "preserved",
    verbatimSource: introBlock?.rawText ?? overview,
    estimatedMinutes: 2,
    data: {
      overview,
      hook: "Study one bite-sized concept at a time — unlock each stage as you complete interactive checks.",
      learningOutcome: input.learningOutcome,
      assessmentCriterion: input.assessmentCriterion,
      objectives,
      keyParagraphs: introParagraphs,
    },
    aiAssistMeta: {
      simplifiedSummary: simplifyTextForLearner(overview),
      readingLevel: "standard",
      keywords: definitions.slice(0, 4).map((d) => d.term),
    },
  });

  // 2. Definitions (if detected)
  if (definitions.length > 0) {
    sections.push({
      id: createSectionId("defs"),
      type: "definition",
      title: "Core Definitions & Key Terms",
      subtitle: "Click each term card to flip and inspect the tutor's exact definition",
      presentationStyle: definitions.length <= 4 ? "flip-cards" : "accordion",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: definitions.map((d) => `${d.term}: ${d.definition}`).join("\n"),
      estimatedMinutes: Math.max(2, Math.ceil(definitions.length * 0.7)),
      data: {
        intro: "Tap each card to reveal the exact academic terminology preserved from your tutor's lecture.",
        items: definitions,
      },
      aiAssistMeta: {
        keywords: definitions.map((d) => d.term),
        readingLevel: "standard",
      },
    });
  }

  // 3. Key Concepts / Core Explanation (non-empty concept & step blocks)
  const conceptBlocks = blocks.filter(
    (b) =>
      b.category === "concepts" ||
      (b.category === "steps" && b.lines.length > 0) ||
      (b !== introBlock && b.category === "intro")
  );

  const conceptItems: ConceptItem[] = [];
  for (const b of conceptBlocks) {
    if (b.category === "steps") {
      b.lines.forEach((line, idx) => {
        const cleaned = line.replace(/^\d+[.)]\s*|^[-•*]\s*/, "").trim();
        if (!cleaned) return;
        conceptItems.push({
          id: createSectionId("con"),
          heading: `${b.heading} — Step ${idx + 1}`,
          badge: `Step ${idx + 1}`,
          body: cleaned,
        });
      });
    } else if (b.lines.length === 1 && b.lines[0].length > 260) {
      // Break dense wall of text into bite-sized sentence chunks preserving verbatim wording
      const sents = splitSentences(b.lines[0]);
      const chunkSize = input.chunkDensity === "bite-sized" ? 2 : 3;
      for (let i = 0; i < sents.length; i += chunkSize) {
        const chunk = sents.slice(i, i + chunkSize).join(" ");
        conceptItems.push({
          id: createSectionId("con"),
          heading: `${b.heading}${sents.length > chunkSize ? ` (${Math.floor(i / chunkSize) + 1})` : ""}`,
          badge: "Core Concept",
          body: chunk,
        });
      }
    } else {
      conceptItems.push({
        id: createSectionId("con"),
        heading: b.heading,
        badge: b.heading.toLowerCase().includes("statut") || b.heading.toLowerCase().includes("act")
          ? "UK Framework"
          : "Explanation",
        body: b.lines[0] ?? b.rawText,
        bullets: b.lines.length > 1 ? b.lines.slice(1).map((l) => l.replace(/^[-•*]\s*/, "")) : undefined,
      });
    }
  }

  if (conceptItems.length === 0 && allSentences.length > 2) {
    const rest = allSentences.slice(1, Math.min(allSentences.length, 9));
    for (let i = 0; i < rest.length; i += 2) {
      conceptItems.push({
        id: createSectionId("con"),
        heading: `Key Point ${Math.floor(i / 2) + 1}`,
        badge: "Core Concept",
        body: rest.slice(i, i + 2).join(" "),
      });
    }
  }

  if (conceptItems.length > 0) {
    const hasSteps = conceptBlocks.some((b) => b.category === "steps");
    sections.push({
      id: createSectionId("concepts"),
      type: "key-concepts",
      title: hasSteps ? "Key Concepts & Structured Steps" : "Interactive Explanation",
      subtitle: hasSteps
        ? "Walk through each stage one concept at a time"
        : "Switch tabs or steps to digest each academic point without walls of text",
      presentationStyle: hasSteps ? "step-by-step" : conceptItems.length <= 4 ? "tabs" : "accordion",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: conceptBlocks.map((b) => `${b.heading}\n${b.rawText}`).join("\n\n"),
      estimatedMinutes: Math.max(2, Math.ceil(conceptItems.length * 0.8)),
      data: {
        intro: "Every statement below is preserved from the tutor's original notes and chunked for active reading.",
        concepts: conceptItems,
      },
      aiAssistMeta: {
        simplifiedSummary: simplifyTextForLearner(conceptItems.map((c) => c.body).join(" ")),
      },
    });
  }

  // 4. Important Notes (if detected)
  if (importantNotes.length > 0) {
    sections.push({
      id: createSectionId("notes"),
      type: "important-notes",
      title: "Important Notes & Statutory Duties",
      subtitle: "Critical rules and legal reminders highlighted from your lecture",
      presentationStyle: "callout-stack",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: importantNotes.map((n) => n.content).join("\n"),
      estimatedMinutes: 2,
      data: {
        intro: "Pay particular attention to these callouts when answering written assessment prompts.",
        notes: importantNotes,
      },
    });
  }

  // 5. Mid-lesson Flashcards (AI-formatted from tutor terms)
  const parsedPool = {
    definitions,
    steps,
    mistakes,
    examples,
    workplace,
    importantNotes,
    allSentences,
    unitTitle: input.unitTitle,
    coverImage,
  };

  if (input.includeFlashcards !== false) {
    const cards = buildFlashcards(definitions, examples, workplace, allSentences, 0);
    if (cards.length > 0) {
      sections.push({
        id: createSectionId("flash"),
        type: "flashcards",
        title: "Active Recall Flashcards",
        subtitle: "Front: Key term · Back: Verbatim meaning & example",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        verbatimSource: cards.map((c) => `${c.term}: ${c.meaning}`).join("\n"),
        estimatedMinutes: 3,
        data: {
          instructions:
            "Flip each card to test recall, then mark whether you have mastered it or want to review it again.",
          cards,
        },
      });
    }
  }

  // 6. Standard Examples
  if (examples.length > 0) {
    sections.push({
      id: createSectionId("ex"),
      type: "example",
      title: "Illustrative Examples",
      subtitle: "Expand each example to reveal how it evidences the criterion",
      presentationStyle: "expandable-cards",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: examples.map((e) => `${e.title}: ${e.content}`).join("\n"),
      estimatedMinutes: 2,
      data: {
        intro: "Explore the tutor's examples below before clicking to reveal the assessment insight.",
        examples,
      },
    });
  }

  // 7. Workplace Examples
  if (workplace.length > 0) {
    sections.push({
      id: createSectionId("wp"),
      type: "workplace-example",
      title: "UK Workplace Examples",
      subtitle: "Real vocational scenarios showing theory in everyday practice",
      presentationStyle: "scenario-cards",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: workplace.map((w) => `${w.situation} ${w.application}`).join("\n"),
      estimatedMinutes: 3,
      data: {
        intro: "Examine how UK practitioners apply these lecture notes inside real workplace settings.",
        examples: workplace,
      },
    });
  }

  // 8. Case Study (if detected)
  if (caseStudy) {
    sections.push({
      id: createSectionId("case"),
      type: "case-study",
      title: `Case Study: ${caseStudy.organisation}`,
      subtitle: "Progressive breakdown: Background → Challenge → Action → Outcome",
      presentationStyle: "tabs",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: `${caseStudy.background} ${caseStudy.challenge} ${caseStudy.actionTaken} ${caseStudy.outcome}`,
      estimatedMinutes: 3,
      data: caseStudy,
    });
  }

  // 9. Interactive Activity #1 (Matching or Drag-Order or preferred)
  const preferred =
    input.preferredActivities && input.preferredActivities.length > 0
      ? input.preferredActivities
      : steps.length >= 3
        ? (["drag-order", "true-false", "fill-blanks"] as ActivitySubtype[])
        : (["matching", "fill-blanks", "scenario-decision"] as ActivitySubtype[]);

  const primaryActivities = preferred.slice(0, 2);
  primaryActivities.forEach((subtype, idx) => {
    const actData = buildActivityData(subtype, parsedPool, idx);
    const titleMap: Record<ActivitySubtype, string> = {
      matching: "Activity: Match Terms & Meanings",
      "drag-order": "Activity: Arrange the Steps in Order",
      "fill-blanks": "Activity: Fill in the Blanks",
      "true-false": "Activity: True or False Rapid Check",
      "scenario-decision": "Activity: Workplace Decision Maker",
      hotspot: "Activity: Interactive Scene Inspection",
      "reveal-cards": "Activity: Think & Reveal Challenge",
      "quick-recap": "Activity: Quick Confidence Recap",
    };
    sections.push({
      id: createSectionId("act"),
      type: "activity",
      title: titleMap[subtype],
      subtitle: "Auto-generated practice exercise grounded in your tutor's lecture",
      presentationStyle: "interactive-deck",
      isAiGenerated: true,
      fidelityTag: "ai-activity",
      estimatedMinutes: 3,
      data: actData,
    });
  });

  // 10. Common Mistakes
  if (mistakes.length > 0) {
    sections.push({
      id: createSectionId("mis"),
      type: "common-mistakes",
      title: "Common Mistakes to Avoid",
      subtitle: "Compare common pitfalls against best practice to protect assessment marks",
      presentationStyle: "comparison-toggle",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: mistakes.map((m) => `${m.mistake} ${m.bestPractice}`).join("\n"),
      estimatedMinutes: 2,
      data: {
        intro: "Toggle each pitfall card to compare what to avoid with what assessors want to see.",
        items: mistakes,
      },
    });
  }

  // 11. Tips
  if (tips.length > 0) {
    sections.push({
      id: createSectionId("tips"),
      type: "tips",
      title: "Assessor & Study Tips",
      subtitle: "Practical advice for writing strong qualification evidence",
      presentationStyle: "highlight-cards",
      isAiGenerated: false,
      fidelityTag: "preserved",
      verbatimSource: tips.map((t) => t.tip).join("\n"),
      estimatedMinutes: 1,
      data: {
        tips,
      },
    });
  }

  // 12. Third activity if requested
  if (preferred.length >= 3) {
    const subtype = preferred[2];
    sections.push({
      id: createSectionId("act"),
      type: "activity",
      title:
        subtype === "fill-blanks"
          ? "Activity: Complete the Key Statements"
          : subtype === "scenario-decision"
            ? "Activity: Apply Your Judgement"
            : subtype === "hotspot"
              ? "Activity: Workplace Hotspot Check"
              : "Activity: Interactive Practice",
      subtitle: "Immediate feedback exercise from this assessment criterion",
      presentationStyle: "interactive-deck",
      isAiGenerated: true,
      fidelityTag: "ai-activity",
      estimatedMinutes: 3,
      data: buildActivityData(subtype, parsedPool, 2),
    });
  }

  // 13. Knowledge Check mini checkpoint
  const allQuizQs = buildQuizQuestions(
    definitions,
    steps,
    mistakes,
    allSentences,
    input.assessmentCriterion,
    0
  );

  if (input.includeKnowledgeCheck !== false && allQuizQs.length >= 1) {
    sections.push({
      id: createSectionId("kc"),
      type: "knowledge-check",
      title: "Quick Knowledge Check",
      subtitle: "Pause and verify your grasp of the core concept before the final quiz",
      presentationStyle: "interactive-deck",
      isAiGenerated: true,
      fidelityTag: "ai-activity",
      estimatedMinutes: 2,
      data: {
        instructions: "Choose the single best answer based strictly on the tutor's lecture notes.",
        question: allQuizQs[0],
      },
    });
  }

  // 14. Full Criterion Quiz (with distractor explanations)
  if (input.includeQuiz !== false) {
    const quizQs =
      allQuizQs.length > 1
        ? buildQuizQuestions(
            definitions,
            steps,
            mistakes,
            allSentences,
            input.assessmentCriterion,
            1
          )
        : allQuizQs;
    sections.push({
      id: createSectionId("quiz"),
      type: "quiz",
      title: "Assessment Criterion Quiz",
      subtitle: "Includes explanations for the correct answer AND why other answers are incorrect",
      presentationStyle: "interactive-deck",
      isAiGenerated: true,
      fidelityTag: "ai-activity",
      estimatedMinutes: Math.max(3, quizQs.length),
      data: {
        instructions:
          "Answer every question to unlock your criterion summary. Inspect the distractor notes after checking each answer.",
        passingPercent: 70,
        questions: quizQs,
      },
    });
  }

  // 15. Reflection prompt
  if (input.includeReflection !== false) {
    sections.push({
      id: createSectionId("refl"),
      type: "reflection",
      title: "Workplace Reflection",
      subtitle: "Connect this criterion to your own UK study or workplace context",
      presentationStyle: "hero-card",
      isAiGenerated: true,
      fidelityTag: "ai-activity",
      estimatedMinutes: 3,
      data: {
        prompt: `How does ${input.assessmentCriterion} apply directly to your current or intended workplace role? Describe one concrete adjustment or good practice you will maintain.`,
        guidingQuestions: [
          `Which core term from "${input.unitTitle}" is most critical in your day-to-day responsibilities?`,
          "What common mistake could happen under time pressure, and how would you prevent it?",
          "What factual record or evidence would show an assessor that you met this standard?",
        ],
        placeholder:
          "Write a short reflection referencing your workplace, a specific principle from the lecture, and one practical step you would take...",
        strongResponseChecklist: [
          "Uses at least two accurate terms directly from the tutor's lecture notes",
          "Links theory to a concrete UK workplace or training example",
          "Mentions relevant statutory duty, procedure, or record-keeping step",
        ],
        minWordsSuggested: 30,
      },
    });
  }

  // 16. Summary & Next
  const summaryBlock = blocks.find((b) => b.category === "summary");
  const summaryText =
    summaryBlock?.rawText ??
    allSentences.slice(-2).join(" ") ??
    `You have completed all structured concepts and practice checks for ${input.unitTitle}.`;

  const takeaways = [
    ...splitSentences(summaryText).slice(0, 2),
    ...definitions.slice(0, 2).map((d) => `${d.term}: ${d.definition}`),
    ...importantNotes.slice(0, 1).map((n) => n.content),
  ].slice(0, 5);

  sections.push({
    id: createSectionId("sum"),
    type: "summary",
    title: "Lesson Summary & Readiness",
    subtitle: "Review your key takeaways and confirm criterion readiness",
    presentationStyle: "highlight-cards",
    isAiGenerated: false,
    fidelityTag: "preserved",
    verbatimSource: summaryText,
    estimatedMinutes: 2,
    data: {
      recapIntro: summaryText,
      keyTakeaways: takeaways.length > 0 ? takeaways : [summaryText],
      criterionChecklist: [
        `I can address ${input.assessmentCriterion}`,
        "I have reviewed the tutor's verbatim definitions and examples",
        "I completed the interactive practice activities and quiz",
      ],
      nextStepHint: "Continue to the next assessment criterion or review your saved reflections in the Progress Dashboard.",
      closingNote:
        "Great work! Every concept in this lesson stayed faithful to your tutor's original academic notes.",
    },
  });

  const fidelity = computeFidelityScore(input.sourceLecture, sections);
  const estimatedMinutes = sections.reduce((sum, s) => sum + (s.estimatedMinutes || 2), 0);
  const activityCount = sections.filter((s) => s.isAiGenerated).length;

  const aiMetadata: LessonAiMetadata = {
    provider: "qualcraft-deterministic-nlp",
    modelLabel: "QualCraft Fidelity Engine v2.4 (Strict Verbatim)",
    generatedAt: new Date().toISOString(),
    wordCount: countWords(input.sourceLecture),
    totalSentences: fidelity.totalSentences,
    preservedSentences: fidelity.preservedSentences,
    sectionCount: sections.length,
    activityCount,
    strictVerbatimMode: input.strictVerbatimMode !== false,
    futureFeatures: {
      simplifiedEnglishReady: true,
      translationReady: true,
      additionalExamplesReady: true,
      morePracticeQuestionsReady: true,
      aiTutorChatEnabled: true,
      voiceNarrationEnabled: true,
      accessibilityModeEnabled: true,
      difficultyAdjustmentReady: true,
    },
  };

  return {
    sections,
    fidelityScore: fidelity.score,
    estimatedMinutes,
    aiMetadata,
  };
}

export function regenerateSingleSection(
  section: LessonSection,
  lesson: {
    sourceLecture: string;
    unitTitle: string;
    assessmentCriterion: string;
    coverImage: string;
  },
  options?: { variantSeed?: number; newActivitySubtype?: ActivitySubtype }
): LessonSection {
  const seed = options?.variantSeed ?? Math.floor(Math.random() * 17) + 1;
  const blocks = parseLectureBlocks(lesson.sourceLecture);
  const allSentences = splitSentences(lesson.sourceLecture);
  const definitions = extractDefinitions(blocks, lesson.sourceLecture);
  const steps = extractSteps(blocks, lesson.sourceLecture);
  const importantNotes = extractImportantNotes(blocks, lesson.sourceLecture);
  const { standard: examples, workplace } = extractExamples(blocks, lesson.sourceLecture);
  const mistakes = extractMistakes(blocks, lesson.sourceLecture);

  if (section.type === "quiz") {
    const questions = buildQuizQuestions(
      definitions,
      steps,
      mistakes,
      allSentences,
      lesson.assessmentCriterion,
      seed
    );
    return {
      ...section,
      data: {
        ...section.data,
        questions,
      },
    };
  }

  if (section.type === "knowledge-check") {
    const questions = buildQuizQuestions(
      definitions,
      steps,
      mistakes,
      allSentences,
      lesson.assessmentCriterion,
      seed
    );
    return {
      ...section,
      data: {
        ...section.data,
        question: questions[seed % Math.max(1, questions.length)] ?? section.data.question,
      },
    };
  }

  if (section.type === "flashcards") {
    const cards = buildFlashcards(definitions, examples, workplace, allSentences, seed);
    return {
      ...section,
      data: {
        ...section.data,
        cards,
      },
    };
  }

  if (section.type === "activity") {
    const allSubtypes: ActivitySubtype[] = [
      "matching",
      "true-false",
      "fill-blanks",
      "drag-order",
      "scenario-decision",
      "reveal-cards",
      "hotspot",
      "quick-recap",
    ];
    const nextSubtype =
      options?.newActivitySubtype ??
      section.data.subtype ??
      allSubtypes[seed % allSubtypes.length];

    const data = buildActivityData(
      nextSubtype,
      {
        definitions,
        steps,
        mistakes,
        examples,
        workplace,
        importantNotes,
        allSentences,
        unitTitle: lesson.unitTitle,
        coverImage: lesson.coverImage,
      },
      seed
    );

    const titleMap: Record<ActivitySubtype, string> = {
      matching: "Activity: Match Terms & Meanings",
      "drag-order": "Activity: Arrange the Steps in Order",
      "fill-blanks": "Activity: Fill in the Blanks",
      "true-false": "Activity: True or False Rapid Check",
      "scenario-decision": "Activity: Workplace Decision Maker",
      hotspot: "Activity: Interactive Scene Inspection",
      "reveal-cards": "Activity: Think & Reveal Challenge",
      "quick-recap": "Activity: Quick Confidence Recap",
    };

    return {
      ...section,
      title: options?.newActivitySubtype ? titleMap[nextSubtype] : section.title,
      data,
    };
  }

  if (section.type === "reflection") {
    const prompts = [
      `Reflect on a realistic scenario in your UK workplace where applying ${lesson.assessmentCriterion} would prevent an error or improve outcomes.`,
      `Imagine mentoring a new colleague starting today. How would you explain the core expectations of "${lesson.unitTitle}" using plain language and one workplace example?`,
      `Evaluate your own confidence with "${lesson.unitTitle}". Which concept do you already practise consistently, and which area will you strengthen next?`,
    ];
    return {
      ...section,
      data: {
        ...section.data,
        prompt: prompts[seed % prompts.length],
      },
    };
  }

  return section;
}

export function buildDefaultSectionTemplate(
  type: LessonSectionType,
  context: {
    unitTitle: string;
    learningOutcome: string;
    assessmentCriterion: string;
    coverImage?: string;
  }
): LessonSection {
  const id = createSectionId(type.slice(0, 4));
  switch (type) {
    case "introduction":
      return {
        id,
        type: "introduction",
        title: `Introduction: ${context.unitTitle}`,
        presentationStyle: "hero-card",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          overview: "Add your opening overview paragraph from the lecture notes here.",
          learningOutcome: context.learningOutcome,
          assessmentCriterion: context.assessmentCriterion,
          objectives: ["Understand the core principles for this assessment criterion"],
          keyParagraphs: ["Paste tutor introduction notes here."],
        },
      };
    case "definition":
      return {
        id,
        type: "definition",
        title: "Key Definitions",
        presentationStyle: "flip-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          intro: "Click each card to flip and read the exact definition.",
          items: [
            {
              id: createSectionId("def"),
              term: "New Key Term",
              definition: "Enter the exact tutor definition from your lecture notes.",
              context: "Core Terminology",
            },
          ],
        },
      };
    case "key-concepts":
      return {
        id,
        type: "key-concepts",
        title: "Key Concepts",
        presentationStyle: "tabs",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 3,
        data: {
          intro: "Explore each concept tab in turn.",
          concepts: [
            {
              id: createSectionId("con"),
              heading: "Concept 1",
              badge: "Core Point",
              body: "Enter the structured academic explanation from your lecture.",
            },
          ],
        },
      };
    case "important-notes":
      return {
        id,
        type: "important-notes",
        title: "Important Notes",
        presentationStyle: "callout-stack",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 1,
        data: {
          notes: [
            {
              id: createSectionId("note"),
              label: "Statutory Requirement",
              severity: "statutory",
              content: "Highlight a vital legal rule, regulation, or reminder here.",
            },
          ],
        },
      };
    case "example":
      return {
        id,
        type: "example",
        title: "Illustrative Examples",
        presentationStyle: "expandable-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          examples: [
            {
              id: createSectionId("ex"),
              title: "Example 1",
              content: "Paste a concrete example illustrating the criterion.",
              analysis: "Explain briefly why this example meets the criterion.",
            },
          ],
        },
      };
    case "workplace-example":
      return {
        id,
        type: "workplace-example",
        title: "Workplace Examples",
        presentationStyle: "scenario-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          examples: [
            {
              id: createSectionId("wp"),
              role: "Team Member",
              setting: "UK Workplace",
              title: "Applied Example",
              situation: "Describe the workplace situation.",
              application: "Describe how the principle from the lecture is applied.",
              outcome: "Describe the positive outcome achieved.",
            },
          ],
        },
      };
    case "real-world-scenario":
      return {
        id,
        type: "real-world-scenario",
        title: "Real-world Scenario",
        presentationStyle: "step-by-step",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 3,
        data: {
          setting: "UK Sector Setting",
          role: "Practitioner",
          summary: "Walk through this realistic scenario stage by stage.",
          stages: [
            {
              id: createSectionId("stg"),
              label: "Stage 1: Initial Situation",
              narrative: "Describe what happens first.",
              question: "What should the practitioner consider here?",
              revealedInsight: "Highlight the key insight from your lecture notes.",
            },
          ],
        },
      };
    case "case-study":
      return {
        id,
        type: "case-study",
        title: "Mini Case Study",
        presentationStyle: "tabs",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 3,
        data: {
          organisation: "UK Organisation Name",
          sector: "Business / Care / Industry",
          title: "Case Study Title",
          background: "Describe the context of the organisation.",
          challenge: "Describe the core challenge encountered.",
          actionTaken: "Describe the action taken in response.",
          outcome: "Describe the final result and lessons learned.",
          discussionPrompts: [
            {
              id: createSectionId("csq"),
              prompt: "What was the most important factor in achieving a positive outcome?",
              modelAnswer: "Include the key evidence-based takeaway.",
            },
          ],
        },
      };
    case "common-mistakes":
      return {
        id,
        type: "common-mistakes",
        title: "Common Mistakes",
        presentationStyle: "comparison-toggle",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          items: [
            {
              id: createSectionId("mis"),
              mistake: "Describe a common learner or workplace pitfall.",
              whyItMatters: "Explain why assessors or regulators penalise this error.",
              bestPractice: "Describe the recommended correct approach.",
            },
          ],
        },
      };
    case "tips":
      return {
        id,
        type: "tips",
        title: "Assessor & Study Tips",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 1,
        data: {
          tips: [
            {
              id: createSectionId("tip"),
              category: "Assessment Tip",
              tip: "Share a practical tip for demonstrating high-level competence.",
              whyHelpful: "Helps learners structure precise written evidence.",
            },
          ],
        },
      };
    case "flashcards":
      return {
        id,
        type: "flashcards",
        title: "Flashcards Deck",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          instructions: "Click a card to flip between term and meaning + example.",
          cards: [
            {
              id: createSectionId("fc"),
              term: "Key Term",
              category: "Terminology",
              meaning: "Accurate definition from lecture notes.",
              example: "Short applied example from the UK workplace.",
            },
          ],
        },
      };
    case "activity":
      return {
        id,
        type: "activity",
        title: "Activity: True or False",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          subtype: "true-false",
          instructions: "Decide whether each statement is True or False based on the lecture.",
          trueFalse: {
            statements: [
              {
                id: createSectionId("tf"),
                statement: "Enter a true or false statement grounded in the lecture.",
                isTrue: true,
                explanation: "Explain clearly why the statement is true or false.",
              },
            ],
          },
        },
      };
    case "knowledge-check":
      return {
        id,
        type: "knowledge-check",
        title: "Knowledge Check",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 1,
        data: {
          instructions: "Select the single best answer.",
          question: {
            id: createSectionId("q"),
            prompt: "Write a quick checkpoint question here.",
            difficulty: "core",
            options: [
              { id: createSectionId("opt"), text: "Correct option", isCorrect: true },
              {
                id: createSectionId("opt"),
                text: "Incorrect option A",
                isCorrect: false,
                whyIncorrect: "Explain why this option is incorrect.",
              },
              {
                id: createSectionId("opt"),
                text: "Incorrect option B",
                isCorrect: false,
                whyIncorrect: "Explain why this option is incorrect.",
              },
            ],
            explanation: "Explain why the correct answer accurately matches the lecture.",
          },
        },
      };
    case "quiz":
      return {
        id,
        type: "quiz",
        title: "Criterion Quiz",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 4,
        data: {
          instructions: "Answer each question for immediate feedback and distractor explanations.",
          passingPercent: 70,
          questions: [
            {
              id: createSectionId("q"),
              prompt: "Enter your first assessment quiz question.",
              difficulty: "core",
              options: [
                { id: createSectionId("opt"), text: "Correct answer", isCorrect: true },
                {
                  id: createSectionId("opt"),
                  text: "Distractor 1",
                  isCorrect: false,
                  whyIncorrect: "Explain why distractor 1 is incorrect.",
                },
                {
                  id: createSectionId("opt"),
                  text: "Distractor 2",
                  isCorrect: false,
                  whyIncorrect: "Explain why distractor 2 is incorrect.",
                },
              ],
              explanation: "Provide the full feedback explanation.",
            },
          ],
        },
      };
    case "reflection":
      return {
        id,
        type: "reflection",
        title: "Reflection Exercise",
        presentationStyle: "hero-card",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          prompt: "How will you apply this concept in your workplace practice?",
          guidingQuestions: ["Give one specific example from your role or studies."],
          placeholder: "Write your reflection notes here...",
          strongResponseChecklist: [
            "References accurate terminology from the lecture",
            "Connects to realistic UK practice",
          ],
          minWordsSuggested: 25,
        },
      };
    case "summary":
      return {
        id,
        type: "summary",
        title: "Lesson Summary",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        estimatedMinutes: 2,
        data: {
          recapIntro: "Key takeaways from this assessment criterion:",
          keyTakeaways: ["Key takeaway point 1", "Key takeaway point 2"],
          criterionChecklist: [`I am confident addressing ${context.assessmentCriterion}`],
          closingNote: "Well done completing this lesson!",
        },
      };
  }
}

export function simplifyTextForLearner(text: string): string {
  const replacements: [RegExp, string][] = [
    [/\bstatutory\b/gi, "required by law"],
    [/\bproactive\b/gi, "early and planned"],
    [/\bmitigate\b/gi, "reduce"],
    [/\bsubstantial\b/gi, "large or serious"],
    [/\bproportionate\b/gi, "fair and balanced"],
    [/\bconsolidat(ed|es)\b/gi, "brought together"],
    [/\bdisseminat(e|ing)\b/gi, "sharing"],
    [/\bconfidentiality\b/gi, "keeping information private"],
    [/\bobjective justification\b/gi, "a fair, clear business or safety reason"],
    [/\bimplement(ing|ation)?\b/gi, "putting into place"],
    [/\bevaluat(e|ing)\b/gi, "weighing up"],
    [/\bprioritis(e|ing)\b/gi, "putting first"],
    [/\bnon-compliance\b/gi, "not following the rules"],
    [/\bverbatim\b/gi, "word-for-word"],
    [/\baccountability\b/gi, "taking responsibility"],
    [/\bempowerment\b/gi, "helping people make their own choices"],
  ];

  let out = text.replace(/\s+/g, " ").trim();
  for (const [pattern, rep] of replacements) {
    out = out.replace(pattern, rep);
  }
  const sentences = splitSentences(out).slice(0, 4);
  return sentences.map((s) => `• ${s}`).join("\n");
}

export function extractPlainTextFromSection(section: LessonSection): string {
  const parts: string[] = [section.title];
  if (section.subtitle) parts.push(section.subtitle);
  const d = section.data;

  switch (section.type) {
    case "introduction":
      parts.push(section.data.overview, ...section.data.keyParagraphs);
      break;
    case "definition":
      section.data.items.forEach((i) => parts.push(`${i.term}: ${i.definition}`));
      break;
    case "key-concepts":
      section.data.concepts.forEach((c) => parts.push(`${c.heading}. ${c.body}`));
      break;
    case "important-notes":
      section.data.notes.forEach((n) => parts.push(`${n.label}: ${n.content}`));
      break;
    case "example":
      section.data.examples.forEach((e) => parts.push(`${e.title}: ${e.content}`));
      break;
    case "workplace-example":
      section.data.examples.forEach((e) =>
        parts.push(`${e.title}. ${e.situation} ${e.application}`)
      );
      break;
    case "real-world-scenario":
      parts.push(section.data.summary);
      section.data.stages.forEach((s) => parts.push(`${s.label}. ${s.narrative}`));
      break;
    case "case-study":
      parts.push(
        section.data.background,
        section.data.challenge,
        section.data.actionTaken,
        section.data.outcome
      );
      break;
    case "common-mistakes":
      section.data.items.forEach((m) =>
        parts.push(`Avoid: ${m.mistake} Instead: ${m.bestPractice}`)
      );
      break;
    case "tips":
      section.data.tips.forEach((t) => parts.push(t.tip));
      break;
    case "flashcards":
      section.data.cards.forEach((c) => parts.push(`${c.term}: ${c.meaning}`));
      break;
    case "reflection":
      parts.push(section.data.prompt);
      break;
    case "summary":
      parts.push(section.data.recapIntro, ...section.data.keyTakeaways);
      break;
    default:
      if ("instructions" in d && typeof d.instructions === "string") {
        parts.push(d.instructions);
      }
  }
  return parts.filter(Boolean).join(" ");
}

export function answerTutorQuestion(
  question: string,
  lesson: Pick<LessonRecord, "unitTitle" | "sourceLecture" | "learningOutcome" | "assessmentCriterion">
): { answer: string; quotes: string[] } {
  const qWords = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const sentences = splitSentences(lesson.sourceLecture);
  const scored = sentences
    .map((s) => {
      const lower = s.toLowerCase();
      const hits = qWords.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
      return { sentence: s, hits };
    })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      answer: `I only answer using your tutor's original lecture for "${lesson.unitTitle}" so no academic content is invented. Try asking about a specific term, law, step, or example from ${lesson.assessmentCriterion}.`,
      quotes: sentences.slice(0, 2),
    };
  }

  return {
    answer: `Based strictly on your tutor's lecture notes for ${lesson.unitTitle}, here is the most relevant academic explanation:`,
    quotes: scored.map((s) => s.sentence),
  };
}
