"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  FileText,
  Globe,
  Headphones,
  Layers,
  MessageSquareText,
  PenTool,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import type { LessonRecord } from "@/types/lesson";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

interface LessonWithProgress extends LessonRecord {
  progress: {
    completionPercent: number;
    isCompleted: boolean;
    completedCount: number;
    totalSections: number;
    quizScore: number;
    quizTotal: number;
    currentSectionIndex: number;
    unlockedIndex: number;
  } | null;
}

interface ProgressSummary {
  totalLessons: number;
  completedLessons: number;
  completedActivities: number;
  quizAveragePercent: number | null;
  totalQuizScore: number;
  totalQuizPossible: number;
  overallProgressPercent: number;
}

export function CourseHubClient({
  initialLessons,
}: {
  initialLessons: LessonWithProgress[];
}) {
  const { viewMode } = useAppContext();
  const [lessons, setLessons] = useState<LessonWithProgress[]>(initialLessons);
  const [summary, setSummary] = useState<ProgressSummary>({
    totalLessons: initialLessons.length,
    completedLessons: 0,
    completedActivities: 0,
    quizAveragePercent: null,
    totalQuizScore: 0,
    totalQuizPossible: 0,
    overallProgressPercent: 0,
  });
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadLessons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/lessons", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setLessons(data.lessons ?? []);
        if (data.summary) setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLessons();
  }, [loadLessons]);

  const levels = Array.from(new Set(lessons.map((l) => l.levelBadge))).sort();

  const visibleLessons = lessons.filter((l) => {
    if (viewMode === "learner" && l.status === "draft") return false;
    if (statusFilter !== "all" && l.status !== statusFilter) return false;
    if (levelFilter !== "all" && l.levelBadge !== levelFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${l.unitTitle} ${l.qualificationTitle} ${l.unitCode} ${l.learningOutcome} ${l.assessmentCriterion} ${l.awardingBody}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  async function handleDelete(lessonId: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This removes the lesson and saved progress.`)) {
      return;
    }
    setDeletingId(lessonId);
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, { method: "DELETE" });
      if (res.ok) {
        await loadLessons();
      }
    } finally {
      setDeletingId(null);
    }
  }

  const featuredSlug =
    lessons.find((l) => l.slug === "workplace-risk-assessment-ac-1-1")?.slug ??
    lessons[0]?.slug ??
    "workplace-risk-assessment-ac-1-1";

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Compact Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-indigo-50/40 to-teal-50/50 p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/30 dark:to-teal-950/20">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald" className="px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero Invented Academic Content
              </Badge>
              <Badge variant="default" className="px-3 py-1 font-mono text-[11px]">
                Structured JSON · Not HTML/PDF
              </Badge>
            </div>

            <h1 className="font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Turn static lecture notes into{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-teal-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-teal-400">
                active UK learning
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Paste your tutor-written Word lecture for any Learning Outcome and Assessment
              Criterion. QualCraft AI preserves your exact academic text while transforming it
              into flip cards, timelines, hotspots, flashcards, quizzes, and progressive checks.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link href="/create">
                  <Sparkles className="h-4.5 w-4.5" />
                  Paste Lecture &amp; Build
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href={`/learn/${featuredSlug}`}>
                  <Play className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Experience Demo Lesson
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                16 modular React section types
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                8 interactive activity formats
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                RQF Levels 2–6 ready
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-indigo-950/8 dark:border-slate-700/80 dark:bg-slate-900">
              <img
                src="/images/hero-learning.png"
                alt="Static lecture notes transforming into interactive flashcards, quiz cards, and progress indicators"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
            {/* Floating fidelity proof chip */}
            <div className="absolute -bottom-3 left-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-sm dark:border-emerald-800 dark:bg-slate-900/95">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <div className="leading-tight">
                <p className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  99.5% Verbatim Fidelity
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Original tutor wording intact
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Progress Summary Strip */}
      <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completed Lessons
            </span>
            <BookOpen className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.completedLessons}{" "}
            <span className="text-sm font-medium text-slate-400">/ {summary.totalLessons}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completed Activities
            </span>
            <Sparkles className="h-4 w-4 text-violet-500" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.completedActivities}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Quiz Score Avg
            </span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.quizAveragePercent !== null ? `${summary.quizAveragePercent}%` : "—"}
            {summary.totalQuizPossible > 0 && (
              <span className="ml-1.5 text-xs font-medium text-slate-400">
                ({summary.totalQuizScore}/{summary.totalQuizPossible})
              </span>
            )}
          </p>
        </div>

        <Link
          href="/progress"
          className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overall Progress
            </span>
            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {summary.overallProgressPercent}% →
            </span>
          </div>
          <div className="mt-3">
            <Progress value={summary.overallProgressPercent} />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 group-hover:text-indigo-600 dark:text-slate-400">
            View full dashboard &amp; reflections
          </p>
        </Link>
      </section>

      {/* Course Library Header & Filters */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Interactive Qualification Lessons
              </h2>
              <Badge variant={viewMode === "tutor" ? "default" : "emerald"}>
                {viewMode === "tutor" ? "Tutor View" : "Learner View"}
              </Badge>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {viewMode === "tutor"
                ? "Edit structured JSON sections, regenerate activities/quizzes, or preview the learner journey."
                : "Study one concept at a time with progressive unlocking, flashcards, and instant feedback."}
            </p>
          </div>
          {viewMode === "tutor" && (
            <Button asChild>
              <Link href="/create">
                <Plus className="h-4 w-4" /> Transform New Lecture
              </Link>
            </Button>
          )}
        </div>

        {/* Search & Level Chips */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search unit title, LO, AC, or qualification..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLevelFilter("all")}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                levelFilter === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              )}
            >
              All Levels
            </button>
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  levelFilter === lvl
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                )}
              >
                {lvl}
              </button>
            ))}
            {viewMode === "tutor" && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            )}
          </div>
        </div>

        {/* Lesson Cards Grid */}
        {visibleLessons.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {loading ? "Loading lessons..." : "No matching lessons found"}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              Try clearing your filters or paste a UK qualification lecture note to build your
              next interactive lesson in seconds.
            </p>
            <Button asChild className="mt-5">
              <Link href="/create">
                <Sparkles className="h-4 w-4" /> Create Lesson
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleLessons.map((lesson, idx) => {
              const pct = lesson.progress?.completionPercent ?? 0;
              const isDone = !!lesson.progress?.isCompleted;
              const actCount = lesson.sectionsJson.filter((s) => s.isAiGenerated).length;
              return (
                <motion.article
                  key={lesson.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.25) }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={lesson.coverImage || "/images/unit-health-safety.png"}
                      alt={lesson.unitTitle}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
                    <div className="absolute left-4 top-3.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-white/92 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-900 shadow-xs">
                        {lesson.levelBadge}
                      </span>
                      <span className="rounded-full bg-indigo-600/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {lesson.unitCode}
                      </span>
                      {lesson.status === "draft" && (
                        <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                          Draft
                        </span>
                      )}
                    </div>
                    <div className="absolute right-3.5 top-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/92 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white shadow-xs">
                        <ShieldCheck className="h-3 w-3" /> {lesson.fidelityScore}% verbatim
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="truncate text-xs font-medium text-white/90">
                        {lesson.qualificationTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                    <div className="space-y-2.5">
                      <h3 className="font-display text-xl leading-snug font-bold text-slate-900 dark:text-white">
                        {lesson.unitTitle}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                        {lesson.assessmentCriterion}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5 text-indigo-500" />
                          {lesson.sectionsJson.length} sections
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                          {actCount} interactive checks
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-teal-500" />~{lesson.estimatedMinutes} mins
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-500 dark:text-slate-400">
                            {isDone
                              ? "Lesson completed ✓"
                              : pct > 0
                                ? `In progress (${lesson.progress?.completedCount}/${lesson.sectionsJson.length} steps)`
                                : "Not started yet"}
                          </span>
                          <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                            {pct}%
                          </span>
                        </div>
                        <Progress value={pct} className="h-2" />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            asChild
                            size="sm"
                            variant={viewMode === "learner" ? "emerald" : "default"}
                          >
                            <Link href={`/learn/${lesson.slug}`}>
                              <Play className="h-3.5 w-3.5" />
                              {pct > 0 && !isDone
                                ? "Resume Lesson"
                                : isDone
                                  ? "Review Lesson"
                                  : "Study Lesson"}
                            </Link>
                          </Button>
                          {viewMode === "tutor" && (
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/studio/${lesson.id}`}>
                                <PenTool className="h-3.5 w-3.5" /> Edit in Studio
                              </Link>
                            </Button>
                          )}
                        </div>
                        {viewMode === "tutor" && (
                          <button
                            type="button"
                            disabled={deletingId === lesson.id}
                            onClick={() => void handleDelete(lesson.id, lesson.unitTitle)}
                            title="Delete lesson"
                            aria-label={`Delete ${lesson.unitTitle}`}
                            className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Architecture Principles + Future AI Ready Strip */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Preserves Academic Content
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Unlike generic AI rewriters, every explanation, definition, law, and case study comes
            straight from the tutor&apos;s pasted notes — traceable via verbatim source inspection.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Code2 className="h-5 w-5" />
          </span>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Structured JSON, Zero HTML
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Lessons are stored strictly as typed JSON blocks in PostgreSQL and rendered by 16
            reusable React components — edit, reorder, or restyle anytime without touching code.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
            <Wand2 className="h-5 w-5" />
          </span>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Automatic Active Learning
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Generates flashcards, MCQs with per-distractor explanations, matching, drag-and-order,
            fill-in-the-blanks, hotspots, and reflections directly from your criterion notes.
          </p>
        </div>
      </section>

      {/* Future AI Capabilities Architecture Banner */}
      <section className="rounded-3xl border border-slate-200/90 bg-slate-900 px-6 py-7 text-white sm:px-8 dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
              Future-Ready AI Architecture · Live inside Learner View
            </p>
            <h3 className="font-display text-xl font-bold">
              Built for multilingual, accessible UK learning
            </h3>
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { icon: Sparkles, label: "Simpler English" },
                { icon: Headphones, label: "Voice Narration" },
                { icon: MessageSquareText, label: "Grounded AI Tutor" },
                { icon: Eye, label: "Dyslexia / A11y Mode" },
                { icon: Globe, label: "Welsh / Multilingual Hook" },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <span
                    key={feat.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-slate-100"
                  >
                    <Icon className="h-3.5 w-3.5 text-teal-300" />
                    {feat.label}
                  </span>
                );
              })}
            </div>
          </div>
          <Button asChild variant="emerald" className="shrink-0">
            <Link href="/create">
              Start Building <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
