import { z } from "zod";
import type { LessonSectionType } from "@/types/lesson";

const id = z.string().min(1).max(100);
const text = z.string().max(100000);
const texts = z.array(text).max(500);
const list = <T extends z.ZodType>(schema: T) => z.array(schema).max(500);
const item = <T extends z.ZodRawShape>(shape: T) => z.object({ id, ...shape });
const question = item({ prompt: text, explanation: text, options: list(item({ text, isCorrect: z.boolean() })).min(2) }).refine(q => q.options.filter(o => o.isCorrect).length === 1, "Exactly one answer must be correct");
const activitySchemas = {
  "true-false": ["trueFalse", z.object({ statements: list(item({ statement: text, isTrue: z.boolean(), explanation: text })) })],
  "fill-blanks": ["fillBlanks", z.object({ wordBank: texts, blanks: list(item({ before: text, answer: text, after: text })), explanation: text })],
  matching: ["matching", z.object({ leftHeading: text, rightHeading: text, pairs: list(item({ left: text, right: text })) })],
  "drag-order": ["dragOrder", z.object({ prompt: text, items: list(item({ label: text, correctPosition: z.number().int() })), explanation: text })],
  "scenario-decision": ["scenarioDecision", z.object({ scenario: text, role: text, question: text, options: list(item({ label: text, description: text, isBest: z.boolean(), feedback: text, consequence: text })) })],
  hotspot: ["hotspot", z.object({ imageUrl: text, imageAlt: text, sceneTitle: text, pins: list(item({ xPercent: z.number().min(0).max(100), yPercent: z.number().min(0).max(100), label: text, category: text, description: text, actionRequired: text })) })],
  "reveal-cards": ["revealCards", z.object({ cards: list(item({ prompt: text, answer: text })) })],
  "quick-recap": ["quickRecap", z.object({ items: list(item({ statement: text, clarification: text })) })],
} as const;

const schemas: Record<Exclude<LessonSectionType, "activity">, z.ZodType> = {
  introduction: z.object({ overview: text, learningOutcome: text, assessmentCriterion: text, objectives: texts, keyParagraphs: texts }),
  definition: z.object({ items: list(item({ term: text, definition: text })) }),
  "key-concepts": z.object({ concepts: list(item({ heading: text, body: text, bullets: texts.optional() })) }),
  "important-notes": z.object({ notes: list(item({ label: text, severity: z.enum(["info", "warning", "statutory", "exam"]), content: text })) }),
  example: z.object({ examples: list(item({ title: text, content: text })) }),
  "workplace-example": z.object({ examples: list(item({ role: text, setting: text, title: text, situation: text, application: text })) }),
  "real-world-scenario": z.object({ setting: text, role: text, summary: text, stages: list(item({ label: text, narrative: text, revealedInsight: text })) }),
  "case-study": z.object({ organisation: text, sector: text, title: text, background: text, challenge: text, actionTaken: text, outcome: text, discussionPrompts: list(item({ prompt: text, modelAnswer: text })) }),
  "common-mistakes": z.object({ items: list(item({ mistake: text, whyItMatters: text, bestPractice: text })) }),
  tips: z.object({ tips: list(item({ category: text, tip: text })) }),
  flashcards: z.object({ instructions: text, cards: list(item({ term: text, meaning: text, example: text })) }),
  "knowledge-check": z.object({ instructions: text, question }),
  quiz: z.object({ instructions: text, passingPercent: z.number().min(0).max(100), questions: list(question) }),
  reflection: z.object({ prompt: text, guidingQuestions: texts, placeholder: text, strongResponseChecklist: texts }),
  summary: z.object({ recapIntro: text, keyTakeaways: texts, criterionChecklist: texts, closingNote: text }),
};

/** Validate all renderer-required fields and the selected activity subtype. */
export function validateSectionData(type: LessonSectionType, data: unknown): boolean {
  if (type !== "activity") return schemas[type].safeParse(data).success;
  const header = z.object({ subtype: z.enum(["true-false", "fill-blanks", "matching", "drag-order", "scenario-decision", "hotspot", "reveal-cards", "quick-recap"]), instructions: text }).safeParse(data);
  if (!header.success || !data || typeof data !== "object") return false;
  const [key, schema] = activitySchemas[header.data.subtype];
  return schema.safeParse((data as Record<string, unknown>)[key]).success;
}
