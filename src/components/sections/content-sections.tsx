"use client";

import Image from "next/image";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookMarked,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  FileWarning,
  Info,
  Lightbulb,
  RotateCw,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import type {
  CaseStudyData,
  CommonMistakesData,
  DefinitionData,
  ExampleData,
  ImportantNotesData,
  IntroductionData,
  KeyConceptsData,
  PresentationStyle,
  RealWorldScenarioData,
  SummaryData,
  TipsData,
  WorkplaceExampleData,
} from "@/types/lesson";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/* 1. INTRODUCTION */
export function IntroductionSection({
  data,
  unitCode,
  levelBadge,
  qualificationTitle,
  estimatedMinutes,
  coverImage,
}: {
  data: IntroductionData;
  unitCode?: string;
  levelBadge?: string;
  qualificationTitle?: string;
  estimatedMinutes?: number;
  coverImage?: string;
}) {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-600 via-indigo-700 to-teal-600 p-6 text-white shadow-lg shadow-indigo-600/15 sm:p-8 dark:border-indigo-800/70">
        <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1fr_200px]">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {levelBadge && (
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-xs font-semibold backdrop-blur-xs">
                  {levelBadge}
                </span>
              )}
              {unitCode && (
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-xs font-medium backdrop-blur-xs">
                  {unitCode}
                </span>
              )}
              {estimatedMinutes && (
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-medium text-emerald-100">
                  ~{estimatedMinutes} min study
                </span>
              )}
            </div>
            {qualificationTitle && (
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-100/90">
                {qualificationTitle}
              </p>
            )}
            <p className="text-base leading-relaxed text-white/95 sm:text-lg">
              {data.overview}
            </p>
            {data.hook && (
              <p className="inline-flex items-center gap-2 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-medium text-indigo-50 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                {data.hook}
              </p>
            )}
          </div>
          {coverImage && (
            <div className="hidden overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-md md:block">
              <Image unoptimized width={800} height={450}
                src={coverImage}
                alt={qualificationTitle ?? "Lesson visual"}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* LO & AC Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Target className="h-4 w-4" />
            Learning Outcome
          </div>
          <p className="text-sm leading-relaxed font-medium text-slate-800 dark:text-slate-200">
            {data.learningOutcome}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            <Award className="h-4 w-4" />
            Assessment Criterion
          </div>
          <p className="text-sm leading-relaxed font-medium text-slate-800 dark:text-slate-200">
            {data.assessmentCriterion}
          </p>
        </div>
      </div>

      {data.keyParagraphs.filter((p) => p.trim() !== data.overview.trim()).length > 0 && (
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 space-y-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          {data.keyParagraphs
            .filter((p) => p.trim() !== data.overview.trim())
            .map((p, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300"
              >
                {p}
              </p>
            ))}
        </div>
      )}

      {data.objectives.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            <Compass className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            In this interactive lesson you will:
          </h4>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {data.objectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* 2. DEFINITION */
export function DefinitionSection({
  data,
  presentationStyle,
}: {
  data: DefinitionData;
  presentationStyle: PresentationStyle;
}) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [openId, setOpenId] = useState<string>(data.items[0]?.id ?? "");

  const toggleFlip = (id: string) =>
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-4">
      {data.intro && (
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>
      )}

      {presentationStyle === "accordion" ? (
        <div className="space-y-2.5">
          {data.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? "" : item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                      <BookMarked className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {item.term}
                      </span>
                      {item.context && (
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                          · {item.context}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-slate-400 transition-transform duration-200",
                      isOpen && "rotate-180 text-indigo-600"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200">
                        {item.definition}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ) : presentationStyle === "highlight-cards" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.items.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -2 }}
              className="rounded-2xl border border-sky-200/80 bg-gradient-to-b from-sky-50/60 to-white p-5 shadow-xs dark:border-sky-900/60 dark:from-sky-950/30 dark:to-slate-900"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {item.term}
                </h4>
                {item.context && (
                  <Badge variant="slate" className="text-[11px]">
                    {item.context}
                  </Badge>
                )}
              </div>
              {item.keyPhrase && (
                <p className="mb-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  Key anchor: {item.keyPhrase}
                </p>
              )}
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {item.definition}
              </p>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Flip cards default */
        <>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {Object.values(flippedIds).filter(Boolean).length} of {data.items.length} revealed
            </span>
            <button
              type="button"
              onClick={() => {
                const allFlipped = data.items.every((i) => flippedIds[i.id]);
                const next: Record<string, boolean> = {};
                data.items.forEach((i) => {
                  next[i.id] = !allFlipped;
                });
                setFlippedIds(next);
              }}
              className="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {data.items.every((i) => flippedIds[i.id]) ? "Reset all cards" : "Flip all cards"}
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.items.map((item) => {
              const flipped = !!flippedIds[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleFlip(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleFlip(item.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={flipped}
                  className="perspective-1200 group min-h-[205px] cursor-pointer outline-none"
                >
                  <div
                    className={cn(
                      "preserve-3d relative h-full min-h-[205px] w-full transition-transform duration-500",
                      flipped && "rotate-y-180"
                    )}
                  >
                    {/* Front */}
                    <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors group-hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:group-hover:border-indigo-700">
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="text-[11px]">
                          {item.context || "Definition"}
                        </Badge>
                        <RotateCw className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-45 group-hover:text-indigo-500" />
                      </div>
                      <div className="py-3 text-center">
                        <h4 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                          {item.term}
                        </h4>
                        {item.keyPhrase && (
                          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                            Hint: {item.keyPhrase}
                          </p>
                        )}
                      </div>
                      <p className="text-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        Click to reveal verbatim definition →
                      </p>
                    </div>
                    {/* Back */}
                    <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border border-indigo-300 bg-indigo-50/80 p-5 shadow-sm dark:border-indigo-700 dark:bg-indigo-950/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-indigo-900 dark:text-indigo-200">
                          {item.term}
                        </span>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="my-2 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                        {item.definition}
                      </p>
                      <span className="text-[11px] font-medium text-indigo-700/80 dark:text-indigo-300/80">
                        Click to flip back
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* 3. KEY CONCEPTS (tabs, step-by-step, accordion, timeline, expandable-cards) */
export function KeyConceptsSection({
  data,
  presentationStyle,
}: {
  data: KeyConceptsData;
  presentationStyle: PresentationStyle;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [data.concepts[0]?.id ?? ""]: true,
  });

  const concepts = data.concepts;
  if (concepts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        No concepts added yet. Use the Studio editor to add items.
      </p>
    );
  }

  const activeConcept = concepts[Math.min(activeIdx, concepts.length - 1)];

  return (
    <div className="space-y-4">
      {data.intro && (
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>
      )}

      {presentationStyle === "accordion" && (
        <div className="space-y-2.5">
          {concepts.map((c, idx) => {
            const isOpen = !!openIds[c.id];
            return (
              <div
                key={c.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenIds((p) => ({ ...p, [c.id]: !p[c.id] }))}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {c.badge || idx + 1}
                    </span>
                    <span className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                      {c.heading}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                      isOpen && "rotate-180 text-indigo-600"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/30">
                        <p className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                          {c.body}
                        </p>
                        {c.bullets && c.bullets.length > 0 && (
                          <ul className="space-y-1.5 pl-1">
                            {c.bullets.map((b, bi) => (
                              <li
                                key={bi}
                                className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                              >
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {c.takeaway && (
                          <div className="flex items-start gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{c.takeaway}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {presentationStyle === "timeline" && (
        <div className="space-y-4">
          {/* Interactive vertical timeline + focused preview */}
          <div className="relative pl-6 before:absolute before:bottom-4 before:left-[11px] before:top-4 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:to-emerald-500">
            <div className="space-y-3">
              {concepts.map((c, idx) => {
                const isSelected = idx === activeIdx;
                const isVisited = idx <= activeIdx;
                return (
                  <div key={c.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={cn(
                        "absolute -left-6 top-4 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 text-[11px] font-bold transition-all",
                        isSelected
                          ? "scale-110 border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                          : isVisited
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white text-slate-500 dark:border-slate-600 dark:bg-slate-900"
                      )}
                    >
                      {isVisited && !isSelected ? <Check className="h-3 w-3" /> : idx + 1}
                    </button>
                    <div
                      onClick={() => setActiveIdx(idx)}
                      className={cn(
                        "cursor-pointer rounded-2xl border p-4 transition-all sm:p-5",
                        isSelected
                          ? "border-indigo-300 bg-white shadow-sm ring-1 ring-indigo-500/15 dark:border-indigo-700 dark:bg-slate-900"
                          : "border-slate-200/80 bg-slate-50/70 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={isSelected ? "default" : "slate"} className="font-mono text-[11px]">
                            {c.badge || `Step ${idx + 1}`}
                          </Badge>
                          <h4 className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                            {c.heading}
                          </h4>
                        </div>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 text-slate-400 transition-transform",
                            isSelected && "rotate-90 text-indigo-600"
                          )}
                        />
                      </div>
                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                              {c.body}
                            </p>
                            {c.takeaway && (
                              <p className="mt-3 flex items-center gap-2 rounded-xl bg-indigo-50/80 px-3 py-2 text-xs font-medium text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                                {c.takeaway}
                              </p>
                            )}
                            {idx < concepts.length - 1 && (
                              <div className="mt-3 flex justify-end">
                                <Button
                                  size="sm"
                                  variant="soft"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveIdx(idx + 1);
                                  }}
                                >
                                  Next step <ArrowRight className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {presentationStyle === "step-by-step" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <Badge variant="default" className="font-mono">
              {activeConcept.badge || `Step ${activeIdx + 1} of ${concepts.length}`}
            </Badge>
            <div className="flex items-center gap-1.5">
              {concepts.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Go to step ${idx + 1}`}
                  className={cn(
                    "h-2 cursor-pointer rounded-full transition-all",
                    idx === activeIdx
                      ? "w-7 bg-indigo-600 dark:bg-indigo-400"
                      : idx < activeIdx
                        ? "w-2 bg-emerald-500"
                        : "w-2 bg-slate-200 dark:bg-slate-700"
                  )}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeConcept.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="min-h-[150px] space-y-3"
            >
              <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {activeConcept.heading}
              </h4>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {activeConcept.body}
              </p>
              {activeConcept.bullets && activeConcept.bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {activeConcept.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeConcept.takeaway && (
                <div className="rounded-xl border border-teal-200/70 bg-teal-50/70 px-4 py-3 text-xs font-medium text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200">
                  <strong>Key takeaway:</strong> {activeConcept.takeaway}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="font-mono text-xs text-slate-500">
              {activeIdx + 1} / {concepts.length}
            </span>
            <Button
              variant="soft"
              size="sm"
              disabled={activeIdx >= concepts.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(concepts.length - 1, i + 1))}
            >
              Next step <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {presentationStyle === "expandable-cards" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {concepts.map((c, idx) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <Badge variant="default" className="mb-2.5 font-mono text-[11px]">
                {c.badge || `Point ${idx + 1}`}
              </Badge>
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {c.heading}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {c.body}
              </p>
              {c.takeaway && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {c.takeaway}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Default: Interactive Tabs */}
      {presentationStyle !== "accordion" &&
        presentationStyle !== "timeline" &&
        presentationStyle !== "step-by-step" &&
        presentationStyle !== "expandable-cards" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {concepts.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm",
                    idx === activeIdx
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-500"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700"
                  )}
                >
                  {c.heading}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeConcept.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                {activeConcept.badge && (
                  <Badge variant="default" className="mb-3 font-mono text-[11px]">
                    {activeConcept.badge}
                  </Badge>
                )}
                <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {activeConcept.heading}
                </h4>
                <p className="mt-2.5 text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeConcept.body}
                </p>
                {activeConcept.bullets && activeConcept.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {activeConcept.bullets.map((b, bi) => (
                      <li
                        key={bi}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {activeConcept.takeaway && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{activeConcept.takeaway}</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
    </div>
  );
}

/* 4. IMPORTANT NOTES */
export function ImportantNotesSection({ data }: { data: ImportantNotesData }) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const severityStyles = {
    statutory: {
      wrap: "border-indigo-200 bg-indigo-50/60 dark:border-indigo-800/80 dark:bg-indigo-950/40",
      icon: Scale,
      iconColor: "text-indigo-600 dark:text-indigo-400",
      pill: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200",
    },
    warning: {
      wrap: "border-amber-200 bg-amber-50/70 dark:border-amber-800/80 dark:bg-amber-950/35",
      icon: AlertTriangle,
      iconColor: "text-amber-600 dark:text-amber-400",
      pill: "bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200",
    },
    exam: {
      wrap: "border-teal-200 bg-teal-50/70 dark:border-teal-800/80 dark:bg-teal-950/35",
      icon: ShieldAlert,
      iconColor: "text-teal-600 dark:text-teal-400",
      pill: "bg-teal-100 text-teal-800 dark:bg-teal-900/80 dark:text-teal-200",
    },
    info: {
      wrap: "border-sky-200 bg-sky-50/70 dark:border-sky-800/80 dark:bg-sky-950/35",
      icon: Info,
      iconColor: "text-sky-600 dark:text-sky-400",
      pill: "bg-sky-100 text-sky-800 dark:bg-sky-900/80 dark:text-sky-200",
    },
  };

  return (
    <div className="space-y-4">
      {data.intro && <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>}
      <div className="space-y-3.5">
        {data.notes.map((note, idx) => {
          const style = severityStyles[note.severity] ?? severityStyles.info;
          const Icon = style.icon;
          const isShown = !!revealed[note.id];
          return (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className={cn("rounded-2xl border p-5 transition-shadow hover:shadow-xs", style.wrap)}
            >
              <div className="flex items-start gap-3.5">
                <div className={cn("mt-0.5 rounded-xl bg-white/80 p-2 shadow-xs dark:bg-slate-900/80", style.iconColor)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-2">
                  <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider", style.pill)}>
                    {note.label}
                  </span>
                  <p className="text-sm leading-relaxed font-medium text-slate-800 sm:text-base dark:text-slate-100">
                    {note.content}
                  </p>
                  {note.revealDetail && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setRevealed((p) => ({ ...p, [note.id]: !p[note.id] }))}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 underline decoration-slate-400/60 underline-offset-4 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                      >
                        {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {isShown ? "Hide why this matters" : "Why assessors look for this"}
                      </button>
                      <AnimatePresence>
                        {isShown && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
                          >
                            {note.revealDetail}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* 5. EXAMPLES */
export function ExampleSection({ data }: { data: ExampleData }) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  return (
    <div className="space-y-4">
      {data.intro && <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>}
      <div className="space-y-3.5">
        {data.examples.map((ex, idx) => (
          <div
            key={ex.id}
            className="rounded-2xl border border-teal-200/80 bg-white p-5 shadow-xs dark:border-teal-900/70 dark:bg-slate-900"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-100 font-mono text-xs font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  {idx + 1}
                </span>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {ex.title}
                </h4>
              </div>
              {ex.contextTag && <Badge variant="emerald">{ex.contextTag}</Badge>}
            </div>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
              {ex.content}
            </p>
            {ex.analysis && (
              <div className="mt-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRevealed((p) => ({ ...p, [ex.id]: !p[ex.id] }))}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                >
                  {revealed[ex.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {revealed[ex.id] ? "Hide analysis" : "Click to reveal key analysis"}
                </button>
                {revealed[ex.id] && (
                  <p className="mt-2.5 rounded-xl border border-teal-100 bg-teal-50/50 p-3.5 text-xs leading-relaxed text-teal-950 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-100">
                    {ex.analysis}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 6. WORKPLACE EXAMPLES */
export function WorkplaceExampleSection({ data }: { data: WorkplaceExampleData }) {
  const [selected, setSelected] = useState(0);
  const current = data.examples[Math.min(selected, Math.max(0, data.examples.length - 1))];
  if (!current) return null;

  return (
    <div className="space-y-4">
      {data.intro && <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>}
      {data.examples.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {data.examples.map((wp, idx) => (
            <button
              key={wp.id}
              type="button"
              onClick={() => setSelected(idx)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                idx === selected
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              {wp.setting}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-emerald-50/60 px-6 py-4 dark:border-slate-800 dark:bg-emerald-950/30">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                UK Workplace Setting · {current.setting}
              </p>
              <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {current.title}
              </h4>
            </div>
            <Badge variant="emerald">Role: {current.role}</Badge>
          </div>
          <div className="grid gap-4 p-6 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1. Situation
              </p>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {current.situation}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50/70 p-4 dark:bg-indigo-950/40">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                2. Applied Principle
              </p>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                {current.application}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-4 dark:bg-emerald-950/40">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                3. Outcome / Control
              </p>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                {current.outcome || "Safeguards quality and meets UK qualification criteria."}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* 7. REAL-WORLD SCENARIO */
export function RealWorldScenarioSection({ data }: { data: RealWorldScenarioData }) {
  const [stageIdx, setStageIdx] = useState(0);
  const [shownInsight, setShownInsight] = useState<Record<string, boolean>>({});
  const stage = data.stages[Math.min(stageIdx, Math.max(0, data.stages.length - 1))];
  if (!stage) return null;

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {data.imageUrl && (
          <div className="relative h-48 w-full overflow-hidden bg-slate-100 sm:h-56 dark:bg-slate-800">
            <Image unoptimized width={800} height={450}
              src={data.imageUrl}
              alt={data.setting}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {data.setting} · {data.role}
              </p>
              <p className="mt-1 text-sm text-white/95">{data.summary}</p>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {data.stages.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all",
                  idx === stageIdx
                    ? "bg-cyan-600 text-white"
                    : idx < stageIdx
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                )}
              >
                {idx + 1}. {st.label.replace(/^Stage \d+:\s*/i, "")}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-4"
            >
              <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {stage.label}
              </h4>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {stage.narrative}
              </p>

              <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/60 p-4 dark:border-cyan-900 dark:bg-cyan-950/30">
                {stage.question && (
                  <p className="mb-2.5 text-sm font-semibold text-cyan-950 dark:text-cyan-100">
                    Think first: {stage.question}
                  </p>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setShownInsight((p) => ({ ...p, [stage.id]: !p[stage.id] }))
                  }
                >
                  {shownInsight[stage.id] ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide insight
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Reveal practice insight
                    </>
                  )}
                </Button>
                {shownInsight[stage.id] && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    {stage.revealedInsight}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <Button
              size="sm"
              variant="ghost"
              disabled={stageIdx === 0}
              onClick={() => setStageIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous stage
            </Button>
            <Button
              size="sm"
              variant="soft"
              disabled={stageIdx >= data.stages.length - 1}
              onClick={() => setStageIdx((i) => Math.min(data.stages.length - 1, i + 1))}
            >
              Next stage <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 8. CASE STUDY */
export function CaseStudySection({ data }: { data: CaseStudyData }) {
  const tabs = [
    { key: "background", label: "1. Background", body: data.background },
    { key: "challenge", label: "2. Challenge", body: data.challenge },
    { key: "action", label: "3. Action Taken", body: data.actionTaken },
    { key: "outcome", label: "4. Outcome", body: data.outcome },
  ];
  const [active, setActive] = useState(0);
  const [revealedQs, setRevealedQs] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-blue-200/80 bg-white p-6 shadow-xs dark:border-blue-900/70 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {data.organisation}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{data.sector}</p>
            </div>
          </div>
          <Badge variant="default">Progressive Case Study</Badge>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tabs.map((t, idx) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActive(idx)}
              className={cn(
                "cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                active === idx
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tabs[active].key}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="min-h-[100px] rounded-xl bg-slate-50 p-5 text-base leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
          >
            {tabs[active].body}
          </motion.div>
        </AnimatePresence>
      </div>

      {data.discussionPrompts.length > 0 && (
        <div className="space-y-2.5">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Analytical Check — Think & Reveal
          </h5>
          {data.discussionPrompts.map((q) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
              <button
                type="button"
                onClick={() => setRevealedQs((p) => ({ ...p, [q.id]: !p[q.id] }))}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                {revealedQs[q.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {revealedQs[q.id] ? "Hide model insight" : "Reveal model insight"}
              </button>
              {revealedQs[q.id] && (
                <p className="mt-2.5 rounded-xl bg-emerald-50/80 p-3 text-sm leading-relaxed text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100">
                  {q.modelAnswer}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 9. COMMON MISTAKES */
export function CommonMistakesSection({ data }: { data: CommonMistakesData }) {
  const [showBest, setShowBest] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {data.intro && <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>}
      <div className="space-y-3.5">
        {data.items.map((item) => {
          const best = !!showBest[item.id];
          return (
            <div
              key={item.id}
              className={cn(
                "overflow-hidden rounded-2xl border transition-all",
                best
                  ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30"
                  : "border-rose-200 bg-rose-50/50 dark:border-rose-900/70 dark:bg-rose-950/25"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 px-5 py-3 dark:border-white/5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider",
                    best
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-rose-700 dark:text-rose-400"
                  )}
                >
                  {best ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Recommended Best Practice
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> Common Mistake to Avoid
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setShowBest((p) => ({ ...p, [item.id]: !p[item.id] }))}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold shadow-xs transition-colors",
                    best
                      ? "bg-white text-rose-700 hover:bg-rose-50 dark:bg-slate-900 dark:text-rose-300"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  )}
                >
                  {best ? "Show pitfall again" : "See best practice →"}
                </button>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed font-medium text-slate-900 sm:text-base dark:text-white">
                  {best ? item.bestPractice : item.mistake}
                </p>
                {!best && item.whyItMatters && (
                  <p className="mt-2.5 flex items-start gap-2 text-xs text-rose-800/90 dark:text-rose-300/90">
                    <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{item.whyItMatters}</span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 10. TIPS */
export function TipsSection({ data }: { data: TipsData }) {
  return (
    <div className="space-y-4">
      {data.intro && <p className="text-sm text-slate-600 dark:text-slate-400">{data.intro}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {data.tips.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-xs dark:border-amber-900/70 dark:from-amber-950/30 dark:to-slate-900"
          >
            <div className="mb-2.5 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                <Lightbulb className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t.category}
              </span>
            </div>
            <p className="text-sm leading-relaxed font-medium text-slate-800 dark:text-slate-100">
              {t.tip}
            </p>
            {t.whyHelpful && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.whyHelpful}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 11. SUMMARY */
export function SummarySection({
  data,
  quizScore,
  quizTotal,
  completedActivities,
  fidelityScore,
}: {
  data: SummaryData;
  quizScore?: number;
  quizTotal?: number;
  completedActivities?: number;
  fidelityScore?: number;
}) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white p-6 dark:border-emerald-900 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="emerald">
            <Award className="h-3.5 w-3.5" /> Criterion Recap
          </Badge>
          {typeof fidelityScore === "number" && (
            <Badge variant="slate" className="font-mono">
              Review source content with your tutor
            </Badge>
          )}
        </div>
        <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
          {data.recapIntro}
        </p>

        {(typeof quizTotal === "number" && quizTotal > 0) ||
        (typeof completedActivities === "number" && completedActivities > 0) ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {typeof completedActivities === "number" && (
              <div className="rounded-xl border border-emerald-200/70 bg-white/90 p-3 dark:border-emerald-900 dark:bg-slate-900/90">
                <p className="text-[11px] font-medium text-slate-500">Activities Done</p>
                <p className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {completedActivities}
                </p>
              </div>
            )}
            {typeof quizTotal === "number" && quizTotal > 0 && (
              <div className="rounded-xl border border-indigo-200/70 bg-white/90 p-3 dark:border-indigo-900 dark:bg-slate-900/90">
                <p className="text-[11px] font-medium text-slate-500">Quiz Score</p>
                <p className="font-display text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {quizScore ?? 0}/{quizTotal}{" "}
                  <span className="text-sm font-semibold">
                    ({Math.round(((quizScore ?? 0) / quizTotal) * 100)}%)
                  </span>
                </p>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Key Takeaways */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Key Takeaways to Remember
        </h4>
        <div className="space-y-2.5">
          {data.keyTakeaways.map((point, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Readiness Checklist */}
      {data.criterionChecklist.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">
            Assessment Readiness Self-Check
          </h4>
          <div className="space-y-2">
            {data.criterionChecklist.map((item, idx) => {
              const isDone = !!checked[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setChecked((p) => ({ ...p, [idx]: !p[idx] }))}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                    isDone
                      ? "border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                      isDone
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 dark:border-slate-600"
                    )}
                  >
                    {isDone && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {data.closingNote && (
        <p className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 px-4 py-3 text-sm text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200">
          {data.closingNote}
        </p>
      )}
    </div>
  );
}
