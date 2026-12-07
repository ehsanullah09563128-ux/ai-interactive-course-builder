"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileText,
  Layers,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SAMPLE_LECTURE_TEMPLATES } from "@/lib/sample-lectures";
import { ACTIVITY_SUBTYPE_LABELS, type ActivitySubtype } from "@/types/lesson";
import { cn, countWords } from "@/lib/utils";

const ALL_ACTIVITY_SUBTYPES: ActivitySubtype[] = [
  "matching",
  "drag-order",
  "fill-blanks",
  "true-false",
  "scenario-decision",
  "hotspot",
  "reveal-cards",
  "quick-recap",
];

const PIPELINE_STEPS = [
  "Parsing headings, definitions, examples & statutory clauses…",
  "Locking verbatim academic content (zero hallucination check)…",
  "Selecting interactive components (flip cards, tabs, timelines)…",
  "Generating flashcards, activities & per-distractor MCQ feedback…",
  "Saving typed structured JSON lesson to PostgreSQL…",
];

const COVER_OPTIONS = [
  { url: "/images/unit-health-safety.png", label: "Workplace & Safety" },
  { url: "/images/unit-adult-care.png", label: "Care & Education" },
  { url: "/images/unit-business-leadership.png", label: "Business & Leadership" },
  { url: "/images/unit-gdpr-digital.png", label: "Digital & GDPR" },
];

export default function CreateLessonPage() {
  const router = useRouter();

  const [qualificationTitle, setQualificationTitle] = useState(
    "Level 3 Award in Education and Training"
  );
  const [levelBadge, setLevelBadge] = useState("RQF Level 3");
  const [awardingBody, setAwardingBody] = useState("Pearson / NCFE / City & Guilds");
  const [unitCode, setUnitCode] = useState("Unit 304");
  const [unitTitle, setUnitTitle] = useState("");
  const [learningOutcome, setLearningOutcome] = useState("");
  const [assessmentCriterion, setAssessmentCriterion] = useState("");
  const [sourceLecture, setSourceLecture] = useState("");
  const [coverImage, setCoverImage] = useState("/images/unit-adult-care.png");

  const [strictVerbatimMode, setStrictVerbatimMode] = useState(true);
  const [includeFlashcards, setIncludeFlashcards] = useState(true);
  const [includeQuiz, setIncludeQuiz] = useState(true);
  const [includeKnowledgeCheck, setIncludeKnowledgeCheck] = useState(true);
  const [includeReflection, setIncludeReflection] = useState(true);
  const [chunkDensity, setChunkDensity] = useState<"bite-sized" | "balanced" | "detailed">(
    "balanced"
  );
  const [preferredActivities, setPreferredActivities] = useState<ActivitySubtype[]>([
    "drag-order",
    "matching",
    "true-false",
  ]);
  const [publishStatus, setPublishStatus] = useState<"published" | "draft">("published");

  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  const words = countWords(sourceLecture);
  const paragraphs = sourceLecture
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  function loadTemplate(id: string) {
    const tpl = SAMPLE_LECTURE_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setQualificationTitle(tpl.qualificationTitle);
    setLevelBadge(tpl.levelBadge);
    setAwardingBody(tpl.awardingBody);
    setUnitCode(tpl.unitCode);
    setUnitTitle(tpl.unitTitle);
    setLearningOutcome(tpl.learningOutcome);
    setAssessmentCriterion(tpl.assessmentCriterion);
    setSourceLecture(tpl.sourceLecture);
    setCoverImage(tpl.coverImage);
    setError("");
  }

  function toggleActivity(sub: ActivitySubtype) {
    setPreferredActivities((prev) => {
      if (prev.includes(sub)) {
        return prev.length > 1 ? prev.filter((x) => x !== sub) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), sub];
      }
      return [...prev, sub];
    });
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (unitTitle.trim().length < 3) {
      setError("Please enter the Unit Title.");
      return;
    }
    if (learningOutcome.trim().length < 4) {
      setError("Please enter the Learning Outcome (e.g. LO1: Understand...).");
      return;
    }
    if (assessmentCriterion.trim().length < 4) {
      setError("Please enter the Assessment Criterion (e.g. AC 1.1: Explain...).");
      return;
    }
    if (sourceLecture.trim().length < 40) {
      setError(
        "Please paste your complete lecture content for this criterion (at least 40 characters) or load a sample UK lecture."
      );
      return;
    }

    setGenerating(true);
    setStageIdx(0);

    const interval = window.setInterval(() => {
      setStageIdx((s) => (s < PIPELINE_STEPS.length - 1 ? s + 1 : s));
    }, 340);

    try {
      const [res] = await Promise.all([
        fetch("/api/lessons/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            qualificationTitle,
            levelBadge,
            awardingBody,
            unitCode,
            unitTitle,
            learningOutcome,
            assessmentCriterion,
            sourceLecture,
            coverImage,
            strictVerbatimMode,
            preferredActivities,
            includeFlashcards,
            includeQuiz,
            includeKnowledgeCheck,
            includeReflection,
            chunkDensity,
            status: publishStatus,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 1450)),
      ]);

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to transform lecture content.");
        setGenerating(false);
        return;
      }

      router.push(`/studio/${data.lesson.id}?created=1`);
    } catch {
      setError("Network error while transforming lecture. Please try again.");
      setGenerating(false);
    } finally {
      window.clearInterval(interval);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Course Hub
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              AI Lecture-to-Lesson Builder
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Paste your existing Microsoft Word lecture notes for one Assessment Criterion. Zero
              HTML required — original academic wording is strictly preserved.
            </p>
          </div>
          <Badge variant="emerald" className="px-3 py-1.5">
            <ShieldCheck className="h-4 w-4" /> Strict Fidelity Mode Active
          </Badge>
        </div>

        {/* One-Click UK Sample Templates */}
        <div className="mb-6 rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
              <FileText className="h-4 w-4" />
              Try with a realistic UK qualification lecture:
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_LECTURE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => loadTemplate(tpl.id)}
                  className="cursor-pointer rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Left: Tutor Lecture Input */}
          <div className="space-y-5">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                1. Qualification &amp; Criterion Details
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Qualification Title
                  </label>
                  <Input
                    value={qualificationTitle}
                    onChange={(e) => setQualificationTitle(e.target.value)}
                    placeholder="e.g. Level 3 Diploma in Business Administration"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    RQF Level
                  </label>
                  <select
                    value={levelBadge}
                    onChange={(e) => setLevelBadge(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option>RQF Level 1</option>
                    <option>RQF Level 2</option>
                    <option>RQF Level 3</option>
                    <option>RQF Level 4</option>
                    <option>RQF Level 5</option>
                    <option>RQF Level 6</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Unit Code
                  </label>
                  <Input
                    value={unitCode}
                    onChange={(e) => setUnitCode(e.target.value)}
                    placeholder="Unit 301"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Unit Title <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    required
                    value={unitTitle}
                    onChange={(e) => setUnitTitle(e.target.value)}
                    placeholder="e.g. Understanding Safeguarding and Prevent in Education"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Learning Outcome (LO) <span className="text-rose-500">*</span>
                </label>
                <Input
                  required
                  value={learningOutcome}
                  onChange={(e) => setLearningOutcome(e.target.value)}
                  placeholder="e.g. LO1: Understand statutory safeguarding duties and referral procedures"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Assessment Criterion (AC) <span className="text-rose-500">*</span>
                </label>
                <Input
                  required
                  value={assessmentCriterion}
                  onChange={(e) => setAssessmentCriterion(e.target.value)}
                  placeholder="e.g. AC 1.1: Explain the difference between safeguarding and child protection..."
                />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    2. Complete Lecture Content <span className="text-rose-500">*</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Paste directly from Microsoft Word. Include headings, definitions, examples,
                    steps, case studies, common mistakes, tips, or summary if available.
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                    {words} words
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                    {paragraphs} blocks
                  </span>
                </div>
              </div>

              <Textarea
                required
                value={sourceLecture}
                onChange={(e) => setSourceLecture(e.target.value)}
                placeholder={`Paste your complete lecture notes for one criterion here...\n\nIntroduction\n...\n\nKey Definitions\nTerm: Exact meaning...\n\nWorkplace Examples\n...\n\nCommon Mistakes\n...\n\nSummary\n...`}
                className="min-h-[340px] font-sans text-sm leading-relaxed"
              />

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Your exact source text is saved intact alongside the generated JSON sections.
                </span>
                {sourceLecture.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSourceLecture("")}
                    className="cursor-pointer font-medium text-slate-400 hover:text-rose-600"
                  >
                    Clear text
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: AI Transformation Controls */}
          <div className="space-y-5">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Wand2 className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                Transformation Rules
              </h2>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/35">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    Preserve Original Content
                  </span>
                  <Switch
                    checked={strictVerbatimMode}
                    onCheckedChange={setStrictVerbatimMode}
                    aria-label="Preserve original academic content"
                  />
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-800/90 dark:text-emerald-300/90">
                  AI will NOT invent academic facts — it only formats your notes and generates
                  practice activities, flashcards, reflections, and quizzes.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Auto-Generate Components
                </p>
                {[
                  {
                    label: "Active Recall Flashcards",
                    val: includeFlashcards,
                    set: setIncludeFlashcards,
                  },
                  {
                    label: "Mid-Lesson Knowledge Check",
                    val: includeKnowledgeCheck,
                    set: setIncludeKnowledgeCheck,
                  },
                  {
                    label: "MCQ Quiz + Distractor Notes",
                    val: includeQuiz,
                    set: setIncludeQuiz,
                  },
                  {
                    label: "Workplace Reflection Prompt",
                    val: includeReflection,
                    set: setIncludeReflection,
                  },
                ].map((opt) => (
                  <div key={opt.label} className="flex items-center justify-between py-0.5">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {opt.label}
                    </span>
                    <Switch checked={opt.val} onCheckedChange={opt.set} />
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Activity Pack (up to 3)
                  </p>
                  <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                    {preferredActivities.length}/3 selected
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_ACTIVITY_SUBTYPES.map((sub) => {
                    const active = preferredActivities.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleActivity(sub)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all",
                          active
                            ? "border-violet-500 bg-violet-50 text-violet-800 dark:border-violet-600 dark:bg-violet-950/60 dark:text-violet-200"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        )}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {ACTIVITY_SUBTYPE_LABELS[sub].badge}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Card Chunking Pace
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["bite-sized", "balanced", "detailed"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setChunkDensity(d)}
                      className={cn(
                        "cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold capitalize transition-colors",
                        chunkDensity === d
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Cover Theme Visual
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {COVER_OPTIONS.map((c) => (
                    <button
                      key={c.url}
                      type="button"
                      onClick={() => setCoverImage(c.url)}
                      className={cn(
                        "cursor-pointer overflow-hidden rounded-xl border-2 text-left transition-all",
                        coverImage === c.url
                          ? "border-indigo-600 ring-2 ring-indigo-500/20"
                          : "border-slate-200 opacity-80 hover:opacity-100 dark:border-slate-700"
                      )}
                    >
                      <img src={c.url} alt={c.label} className="h-12 w-full object-cover" />
                      <p className="truncate px-2 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                        {c.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Initial Status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(["published", "draft"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPublishStatus(st)}
                      className={cn(
                        "cursor-pointer rounded-lg border py-1.5 text-xs font-semibold capitalize",
                        publishStatus === st
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                          : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400"
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" /> Transforming…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4.5 w-4.5" /> Transform into Interactive Lesson
                  </>
                )}
              </Button>
              <p className="text-center text-[11px] text-slate-500">
                Opens directly in the Tutor Studio to inspect, edit, reorder, or preview.
              </p>
            </div>
          </div>
        </form>
      </main>

      {/* Multi-Stage AI Analysis Overlay */}
      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md rounded-3xl border border-indigo-200/60 bg-white p-7 shadow-2xl dark:border-indigo-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-lg shadow-indigo-600/25">
                  <Layers className="h-6 w-6 animate-pulse" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    Building Interactive Lesson
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Preserving tutor wording · Generating structured JSON
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {PIPELINE_STEPS.map((step, i) => {
                  const done = i < stageIdx;
                  const active = i === stageIdx;
                  return (
                    <div
                      key={step}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all",
                        done
                          ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : active
                            ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                            : "text-slate-400 dark:text-slate-500"
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : active ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                      ) : (
                        <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 dark:border-slate-700" />
                      )}
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
