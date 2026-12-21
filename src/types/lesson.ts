export type LessonSectionType =
  | "introduction"
  | "definition"
  | "key-concepts"
  | "important-notes"
  | "example"
  | "workplace-example"
  | "real-world-scenario"
  | "case-study"
  | "common-mistakes"
  | "tips"
  | "flashcards"
  | "activity"
  | "knowledge-check"
  | "quiz"
  | "reflection"
  | "summary";

export type PresentationStyle =
  | "hero-card"
  | "accordion"
  | "tabs"
  | "step-by-step"
  | "timeline"
  | "flip-cards"
  | "expandable-cards"
  | "highlight-cards"
  | "callout-stack"
  | "reveal-cards"
  | "scenario-cards"
  | "interactive-deck"
  | "comparison-toggle";

export type ActivitySubtype =
  | "true-false"
  | "fill-blanks"
  | "matching"
  | "drag-order"
  | "scenario-decision"
  | "hotspot"
  | "reveal-cards"
  | "quick-recap";

export type FidelityTag = "preserved" | "structured" | "ai-activity";

export interface FutureAiAssistMeta {
  simplifiedSummary?: string;
  readingLevel?: "standard" | "accessible" | "advanced";
  keywords?: string[];
  translationLocales?: string[];
  narrationScript?: string;
}

export interface BaseLessonSection<TType extends LessonSectionType, TData> {
  id: string;
  type: TType;
  title: string;
  subtitle?: string;
  presentationStyle: PresentationStyle;
  isAiGenerated: boolean;
  fidelityTag: FidelityTag;
  verbatimSource?: string;
  estimatedMinutes: number;
  data: TData;
  aiAssistMeta?: FutureAiAssistMeta;
}

export interface IntroductionData {
  overview: string;
  hook?: string;
  learningOutcome: string;
  assessmentCriterion: string;
  objectives: string[];
  keyParagraphs: string[];
}

export interface DefinitionItem {
  id: string;
  term: string;
  definition: string;
  context?: string;
  keyPhrase?: string;
  sourceNote?: string;
}

export interface DefinitionData {
  intro?: string;
  items: DefinitionItem[];
}

export interface ConceptItem {
  id: string;
  heading: string;
  badge?: string;
  body: string;
  bullets?: string[];
  takeaway?: string;
}

export interface KeyConceptsData {
  intro?: string;
  concepts: ConceptItem[];
}

export interface ImportantNoteItem {
  id: string;
  label: string;
  severity: "info" | "warning" | "statutory" | "exam";
  content: string;
  revealDetail?: string;
}

export interface ImportantNotesData {
  intro?: string;
  notes: ImportantNoteItem[];
}

export interface ExampleItem {
  id: string;
  title: string;
  contextTag?: string;
  content: string;
  analysis?: string;
  linkedPrinciple?: string;
}

export interface ExampleData {
  intro?: string;
  examples: ExampleItem[];
}

export interface WorkplaceExampleItem {
  id: string;
  role: string;
  setting: string;
  title: string;
  situation: string;
  application: string;
  outcome?: string;
}

export interface WorkplaceExampleData {
  intro?: string;
  examples: WorkplaceExampleItem[];
}

export interface ScenarioStage {
  id: string;
  label: string;
  narrative: string;
  question?: string;
  revealedInsight: string;
}

export interface RealWorldScenarioData {
  setting: string;
  role: string;
  imageUrl?: string;
  summary: string;
  stages: ScenarioStage[];
}

export interface CaseStudyQuestion {
  id: string;
  prompt: string;
  modelAnswer: string;
}

export interface CaseStudyData {
  organisation: string;
  sector: string;
  title: string;
  background: string;
  challenge: string;
  actionTaken: string;
  outcome: string;
  discussionPrompts: CaseStudyQuestion[];
}

export interface MistakeItem {
  id: string;
  mistake: string;
  whyItMatters: string;
  bestPractice: string;
}

export interface CommonMistakesData {
  intro?: string;
  items: MistakeItem[];
}

export interface TipItem {
  id: string;
  category: string;
  tip: string;
  whyHelpful?: string;
}

export interface TipsData {
  intro?: string;
  tips: TipItem[];
}

export interface FlashcardItem {
  id: string;
  term: string;
  category?: string;
  meaning: string;
  example: string;
}

export interface FlashcardsData {
  instructions: string;
  cards: FlashcardItem[];
}

export interface TrueFalseStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  sourceQuote?: string;
}

export interface FillBlankItem {
  id: string;
  before: string;
  answer: string;
  after: string;
  hint?: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface OrderStepItem {
  id: string;
  label: string;
  detail?: string;
  correctPosition: number;
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  isBest: boolean;
  feedback: string;
  consequence: string;
}

export interface HotspotPin {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  category: string;
  description: string;
  actionRequired: string;
  checkQuestion?: string;
  checkAnswer?: string;
}

export interface RevealCardItem {
  id: string;
  prompt: string;
  hint?: string;
  answer: string;
}

export interface RecapCheckItem {
  id: string;
  statement: string;
  clarification: string;
}

export interface ActivityData {
  subtype: ActivitySubtype;
  instructions: string;
  trueFalse?: {
    statements: TrueFalseStatement[];
  };
  fillBlanks?: {
    contextTitle?: string;
    wordBank: string[];
    blanks: FillBlankItem[];
    explanation: string;
  };
  matching?: {
    leftHeading: string;
    rightHeading: string;
    pairs: MatchingPair[];
  };
  dragOrder?: {
    prompt: string;
    items: OrderStepItem[];
    explanation: string;
  };
  scenarioDecision?: {
    scenario: string;
    role: string;
    question: string;
    options: DecisionOption[];
  };
  hotspot?: {
    imageUrl: string;
    imageAlt: string;
    sceneTitle: string;
    pins: HotspotPin[];
  };
  revealCards?: {
    cards: RevealCardItem[];
  };
  quickRecap?: {
    items: RecapCheckItem[];
  };
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  whyIncorrect?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  difficulty?: "core" | "applied" | "evaluation";
  options: QuizOption[];
  explanation: string;
  sourceReference?: string;
}

export interface KnowledgeCheckData {
  instructions: string;
  question: QuizQuestion;
}

export interface QuizData {
  instructions: string;
  passingPercent: number;
  questions: QuizQuestion[];
}

export interface ReflectionData {
  prompt: string;
  guidingQuestions: string[];
  placeholder: string;
  strongResponseChecklist: string[];
  minWordsSuggested?: number;
}

export interface SummaryData {
  recapIntro: string;
  keyTakeaways: string[];
  criterionChecklist: string[];
  nextStepHint?: string;
  closingNote: string;
}

export type LessonSection =
  | BaseLessonSection<"introduction", IntroductionData>
  | BaseLessonSection<"definition", DefinitionData>
  | BaseLessonSection<"key-concepts", KeyConceptsData>
  | BaseLessonSection<"important-notes", ImportantNotesData>
  | BaseLessonSection<"example", ExampleData>
  | BaseLessonSection<"workplace-example", WorkplaceExampleData>
  | BaseLessonSection<"real-world-scenario", RealWorldScenarioData>
  | BaseLessonSection<"case-study", CaseStudyData>
  | BaseLessonSection<"common-mistakes", CommonMistakesData>
  | BaseLessonSection<"tips", TipsData>
  | BaseLessonSection<"flashcards", FlashcardsData>
  | BaseLessonSection<"activity", ActivityData>
  | BaseLessonSection<"knowledge-check", KnowledgeCheckData>
  | BaseLessonSection<"quiz", QuizData>
  | BaseLessonSection<"reflection", ReflectionData>
  | BaseLessonSection<"summary", SummaryData>;

export interface LessonAiMetadata {
  provider: "qualcraft-deterministic-nlp" | "openai-compatible";
  modelLabel: string;
  generatedAt: string;
  wordCount: number;
  totalSentences: number;
  preservedSentences: number;
  sectionCount: number;
  activityCount: number;
  strictVerbatimMode: boolean;
  futureFeatures: {
    simplifiedEnglishReady: boolean;
    translationReady: boolean;
    additionalExamplesReady: boolean;
    morePracticeQuestionsReady: boolean;
    aiTutorChatEnabled: boolean;
    voiceNarrationEnabled: boolean;
    accessibilityModeEnabled: boolean;
    difficultyAdjustmentReady: boolean;
  };
}

export interface LessonRecord {
  id: string;
  slug: string;
  qualificationTitle: string;
  levelBadge: string;
  awardingBody: string;
  unitCode: string;
  unitTitle: string;
  learningOutcome: string;
  assessmentCriterion: string;
  estimatedMinutes: number;
  coverImage: string;
  sourceLecture: string;
  sectionsJson: LessonSection[];
  fidelityScore: number;
  status: "draft" | "published";
  authorId: string | null;
  aiMetadata: LessonAiMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityAttempt {
  sectionId: string;
  type: LessonSectionType;
  subtype?: ActivitySubtype;
  completed: boolean;
  score: number;
  maxScore: number;
  attemptedAt: string;
}

export interface LessonProgressRecord {
  id?: string;
  lessonId: string;
  sessionKey?: string;
  completedSectionIds: string[];
  unlockedIndex: number;
  currentSectionIndex: number;
  activityResults: Record<string, ActivityAttempt>;
  quizScore: number;
  quizTotal: number;
  completionPercent: number;
  isCompleted: boolean;
  reflections: Record<string, string>;
  flashcardMastery: Record<string, "got-it" | "review">;
  timeSpentSeconds: number;
  updatedAt?: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: "admin" | "tutor" | "learner";
  organisation: string;
}

export const SECTION_TYPE_META: Record<
  LessonSectionType,
  {
    label: string;
    shortLabel: string;
    category: "tutor-content" | "interactive-ai" | "synthesis";
    accentClass: string;
    description: string;
    defaultPresentation: PresentationStyle;
    availablePresentations: PresentationStyle[];
  }
> = {
  introduction: {
    label: "Introduction",
    shortLabel: "Intro",
    category: "tutor-content",
    accentClass: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800",
    description: "Sets the Learning Outcome, Assessment Criterion, and overview.",
    defaultPresentation: "hero-card",
    availablePresentations: ["hero-card", "expandable-cards"],
  },
  definition: {
    label: "Definition",
    shortLabel: "Definition",
    category: "tutor-content",
    accentClass: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
    description: "Core academic definitions using flip or highlight cards.",
    defaultPresentation: "flip-cards",
    availablePresentations: ["flip-cards", "highlight-cards", "accordion"],
  },
  "key-concepts": {
    label: "Key Concepts",
    shortLabel: "Concepts",
    category: "tutor-content",
    accentClass: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800",
    description: "Structured explanation broken into tabs, steps, accordion, or timeline.",
    defaultPresentation: "tabs",
    availablePresentations: ["tabs", "step-by-step", "accordion", "timeline", "expandable-cards"],
  },
  "important-notes": {
    label: "Important Notes",
    shortLabel: "Notes",
    category: "tutor-content",
    accentClass: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    description: "Statutory duties, exam pointers, and animated callout boxes.",
    defaultPresentation: "callout-stack",
    availablePresentations: ["callout-stack", "reveal-cards"],
  },
  example: {
    label: "Examples",
    shortLabel: "Examples",
    category: "tutor-content",
    accentClass: "text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800",
    description: "Tutor-provided examples with click-to-reveal analysis.",
    defaultPresentation: "expandable-cards",
    availablePresentations: ["expandable-cards", "tabs", "reveal-cards"],
  },
  "workplace-example": {
    label: "Workplace Examples",
    shortLabel: "Workplace",
    category: "tutor-content",
    accentClass: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
    description: "UK vocational workplace illustrations grouped by role and setting.",
    defaultPresentation: "scenario-cards",
    availablePresentations: ["scenario-cards", "tabs", "step-by-step"],
  },
  "real-world-scenario": {
    label: "Real-world Scenario",
    shortLabel: "Scenario",
    category: "tutor-content",
    accentClass: "text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200 dark:border-cyan-800",
    description: "Staged progressive disclosure scenario grounded in real practice.",
    defaultPresentation: "step-by-step",
    availablePresentations: ["step-by-step", "scenario-cards"],
  },
  "case-study": {
    label: "Case Study",
    shortLabel: "Case Study",
    category: "tutor-content",
    accentClass: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800",
    description: "Background, challenge, action, outcome, and analytical prompts.",
    defaultPresentation: "tabs",
    availablePresentations: ["tabs", "step-by-step", "accordion"],
  },
  "common-mistakes": {
    label: "Common Mistakes",
    shortLabel: "Mistakes",
    category: "tutor-content",
    accentClass: "text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800",
    description: "Pitfall vs best-practice flip comparisons to protect marks.",
    defaultPresentation: "comparison-toggle",
    availablePresentations: ["comparison-toggle", "accordion"],
  },
  tips: {
    label: "Assessor Tips",
    shortLabel: "Tips",
    category: "tutor-content",
    accentClass: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    description: "Practical advice for distinction-level assessment answers.",
    defaultPresentation: "highlight-cards",
    availablePresentations: ["highlight-cards", "reveal-cards"],
  },
  flashcards: {
    label: "Flashcards",
    shortLabel: "Flashcards",
    category: "interactive-ai",
    accentClass: "text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-800",
    description: "3D flip deck: Term on front, meaning & example on back.",
    defaultPresentation: "interactive-deck",
    availablePresentations: ["interactive-deck", "flip-cards"],
  },
  activity: {
    label: "Interactive Activity",
    shortLabel: "Activity",
    category: "interactive-ai",
    accentClass: "text-fuchsia-700 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/60 border-fuchsia-200 dark:border-fuchsia-800",
    description: "True/False, Fill Blanks, Matching, Drag & Order, Decision, Hotspot.",
    defaultPresentation: "interactive-deck",
    availablePresentations: ["interactive-deck"],
  },
  "knowledge-check": {
    label: "Knowledge Check",
    shortLabel: "Check",
    category: "interactive-ai",
    accentClass: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
    description: "Quick mid-lesson checkpoint question with instant feedback.",
    defaultPresentation: "interactive-deck",
    availablePresentations: ["interactive-deck"],
  },
  quiz: {
    label: "Criterion Quiz",
    shortLabel: "Quiz",
    category: "interactive-ai",
    accentClass: "text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-800",
    description: "Auto-generated MCQs with explanations & why each distractor is wrong.",
    defaultPresentation: "interactive-deck",
    availablePresentations: ["interactive-deck"],
  },
  reflection: {
    label: "Reflection",
    shortLabel: "Reflection",
    category: "interactive-ai",
    accentClass: "text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800",
    description: "Saved workplace reflection prompt with assessor self-check.",
    defaultPresentation: "hero-card",
    availablePresentations: ["hero-card"],
  },
  summary: {
    label: "Summary & Next",
    shortLabel: "Summary",
    category: "synthesis",
    accentClass: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
    description: "Key takeaways recap, completion stats, and next lesson button.",
    defaultPresentation: "highlight-cards",
    availablePresentations: ["highlight-cards"],
  },
};

export const ACTIVITY_SUBTYPE_LABELS: Record<ActivitySubtype, { label: string; badge: string }> = {
  "true-false": { label: "True or False", badge: "True / False" },
  "fill-blanks": { label: "Fill in the Blanks", badge: "Cloze Blanks" },
  matching: { label: "Match the Following", badge: "Matching" },
  "drag-order": { label: "Drag & Arrange in Order", badge: "Drag & Order" },
  "scenario-decision": { label: "Workplace Decision", badge: "Decision" },
  hotspot: { label: "Interactive Hotspot", badge: "Hotspot" },
  "reveal-cards": { label: "Click-to-Reveal Cards", badge: "Reveal Cards" },
  "quick-recap": { label: "Quick Recap Checklist", badge: "Quick Recap" },
};
