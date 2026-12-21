"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  HelpCircle,
  Layers,
  Lightbulb,
  PenLine,
  Puzzle,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { LessonSection, LessonSectionType } from "@/types/lesson";
import { SECTION_TYPE_META } from "@/types/lesson";
import { cn } from "@/lib/utils";
import {
  CaseStudySection,
  CommonMistakesSection,
  DefinitionSection,
  ExampleSection,
  ImportantNotesSection,
  IntroductionSection,
  KeyConceptsSection,
  RealWorldScenarioSection,
  SummarySection,
  TipsSection,
  WorkplaceExampleSection,
} from "./content-sections";
import { FlashcardsSection } from "./flashcards-section";
import { AssessedQuiz } from "./assessed-quiz";
import { ActivitySection } from "./activity-section";
import {
  KnowledgeCheckSection,
  QuizSection,
  ReflectionSection,
} from "./quiz-section";

export function SectionIcon({
  type,
  className = "h-4 w-4",
}: {
  type: LessonSectionType;
  className?: string;
}) {
  switch (type) {
    case "introduction":
      return <BookOpen className={className} />;
    case "definition":
      return <BookMarked className={className} />;
    case "key-concepts":
      return <Layers className={className} />;
    case "important-notes":
      return <AlertTriangle className={className} />;
    case "example":
      return <FileCheck2 className={className} />;
    case "workplace-example":
      return <Briefcase className={className} />;
    case "real-world-scenario":
      return <Compass className={className} />;
    case "case-study":
      return <Building2 className={className} />;
    case "common-mistakes":
      return <XCircle className={className} />;
    case "tips":
      return <Lightbulb className={className} />;
    case "flashcards":
      return <Sparkles className={className} />;
    case "activity":
      return <Puzzle className={className} />;
    case "knowledge-check":
      return <CheckCircle2 className={className} />;
    case "quiz":
      return <HelpCircle className={className} />;
    case "reflection":
      return <PenLine className={className} />;
    case "summary":
      return <Award className={className} />;
  }
}

export interface SectionRendererProps {
  section: LessonSection;
  lessonContext?: {
    unitCode?: string;
    levelBadge?: string;
    qualificationTitle?: string;
    estimatedMinutes?: number;
    coverImage?: string;
    fidelityScore?: number;
    quizScore?: number;
    quizTotal?: number;
    completedActivities?: number;
  };
  showHeader?: boolean;
  reflectionValue?: string;
  flashcardMastery?: Record<string, "got-it" | "review">;
  onActivityComplete?: (sectionId: string, score: number, maxScore: number) => void;
  onQuizComplete?: (sectionId: string, score: number, maxScore: number) => void;
  onQuizSubmit?: (sectionId: string, answers: Record<string, string>) => Promise<{ score: number; total: number }>;
  onReflectionSave?: (sectionId: string, text: string) => Promise<boolean>;
  onFlashcardMastery?: (cardId: string, status: "got-it" | "review") => void;
}

export function SectionRenderer({
  section,
  lessonContext,
  showHeader = true,
  reflectionValue,
  flashcardMastery,
  onActivityComplete,
  onQuizComplete,
  onQuizSubmit,
  onReflectionSave,
  onFlashcardMastery,
}: SectionRendererProps) {
  const [showVerbatim, setShowVerbatim] = useState(false);
  const meta = SECTION_TYPE_META[section.type];

  return (
    <div className="space-y-5">
      {showHeader && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                meta.accentClass
              )}
            >
              <SectionIcon type={section.type} className="h-3.5 w-3.5" />
              {meta.label}
            </span>

            <div className="flex items-center gap-2">
              {section.isAiGenerated ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                  <Sparkles className="h-3 w-3" /> Generated Practice
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => section.verbatimSource && setShowVerbatim((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
                    section.verbatimSource && "cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                  )}
                  title={
                    section.verbatimSource
                      ? "Click to inspect original tutor lecture excerpt"
                      : "Tutor-provided lesson section"
                  }
                >
                  <ShieldCheck className="h-3 w-3" />
                  Tutor content
                  {section.verbatimSource && (
                    <span className="ml-0.5 underline opacity-75">
                      {showVerbatim ? "hide" : "source"}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>

          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="text-sm text-slate-500 sm:text-base dark:text-slate-400">
              {section.subtitle}
            </p>
          )}

          {showVerbatim && section.verbatimSource && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
              <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Tutor source excerpt — review against lesson
              </p>
              <p className="whitespace-pre-line italic">&ldquo;{section.verbatimSource}&rdquo;</p>
            </div>
          )}
        </div>
      )}

      {section.type === "introduction" && (
        <IntroductionSection
          data={section.data}
          unitCode={lessonContext?.unitCode}
          levelBadge={lessonContext?.levelBadge}
          qualificationTitle={lessonContext?.qualificationTitle}
          estimatedMinutes={lessonContext?.estimatedMinutes}
          coverImage={lessonContext?.coverImage}
        />
      )}
      {section.type === "definition" && (
        <DefinitionSection
          data={section.data}
          presentationStyle={section.presentationStyle}
        />
      )}
      {section.type === "key-concepts" && (
        <KeyConceptsSection
          data={section.data}
          presentationStyle={section.presentationStyle}
        />
      )}
      {section.type === "important-notes" && (
        <ImportantNotesSection data={section.data} />
      )}
      {section.type === "example" && <ExampleSection data={section.data} />}
      {section.type === "workplace-example" && (
        <WorkplaceExampleSection data={section.data} />
      )}
      {section.type === "real-world-scenario" && (
        <RealWorldScenarioSection data={section.data} />
      )}
      {section.type === "case-study" && <CaseStudySection data={section.data} />}
      {section.type === "common-mistakes" && (
        <CommonMistakesSection data={section.data} />
      )}
      {section.type === "tips" && <TipsSection data={section.data} />}
      {section.type === "flashcards" && (
        <FlashcardsSection
          key={JSON.stringify(section.data)}
          data={section.data}
          presentationStyle={section.presentationStyle}
          masteryMap={flashcardMastery}
          onMasteryChange={onFlashcardMastery}
          onComplete={(score, max) => onActivityComplete?.(section.id, score, max)}
        />
      )}
      {section.type === "activity" && (
        <ActivitySection
          key={JSON.stringify(section.data)}
          data={section.data}
          onComplete={(score, max) => onActivityComplete?.(section.id, score, max)}
        />
      )}
      {section.type === "knowledge-check" && (
        <KnowledgeCheckSection
          data={section.data}
          onComplete={(score, max) => onActivityComplete?.(section.id, score, max)}
        />
      )}
      {section.type === "quiz" && (
        onQuizSubmit ? <AssessedQuiz key={JSON.stringify(section.data)} data={section.data} onSubmit={(answers) => onQuizSubmit(section.id, answers)} /> : <QuizSection
          key={JSON.stringify(section.data)}
          data={section.data}
          onComplete={(score, max) => onQuizComplete?.(section.id, score, max)}
        />
      )}
      {section.type === "reflection" && (
        <ReflectionSection
          key={`${section.id}:${reflectionValue ?? ""}`}
          data={section.data}
          initialValue={reflectionValue ?? ""}
          onSave={(text) => onReflectionSave?.(section.id, text) ?? Promise.resolve(false)}
        />
      )}
      {section.type === "summary" && (
        <SummarySection
          data={section.data}
          quizScore={lessonContext?.quizScore}
          quizTotal={lessonContext?.quizTotal}
          completedActivities={lessonContext?.completedActivities}
          fidelityScore={lessonContext?.fidelityScore}
        />
      )}
    </div>
  );
}
