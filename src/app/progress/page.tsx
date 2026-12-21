"use client";

import Image from "next/image";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  PenLine,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDateShort } from "@/lib/utils";

interface ProgressDashboardResponse {
  stats: {
    totalLessons: number;
    completedLessons: number;
    inProgressLessons: number;
    completedActivities: number;
    totalActivities: number;
    quizScore: number;
    quizTotal: number;
    quizAveragePercent: number | null;
    masteredFlashcards: number;
    overallProgressPercent: number;
  };
  items: {
    lesson: {
      id: string;
      slug: string;
      qualificationTitle: string;
      levelBadge: string;
      unitCode: string;
      unitTitle: string;
      assessmentCriterion: string;
      coverImage: string;
      estimatedMinutes: number;
      totalSections: number;
      totalActivities: number;
      status: string;
      fidelityScore: number;
    };
    progress: {
      completedSections: number;
      completedActivities: number;
      quizScore: number;
      quizTotal: number;
      completionPercent: number;
      isCompleted: boolean;
      masteredFlashcards: number;
      updatedAt: string | null;
    };
  }[];
  reflections: {
    lessonId: string;
    lessonSlug: string;
    unitCode: string;
    unitTitle: string;
    assessmentCriterion: string;
    sectionId: string;
    sectionTitle: string;
    text: string;
    updatedAt: string;
  }[];
}

export default function ProgressPage() {
  const [data, setData] = useState<ProgressDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/progress", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resetLesson(lessonId: string, title: string) {
    if (!window.confirm(`Reset your saved progress for "${title}"?`)) return;
    await fetch(`/api/progress/${lessonId}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120]">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="default" className="mb-2">
              <TrendingUp className="h-3.5 w-3.5" /> Live Progress Tracker
            </Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Your Learning Progress
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Completed lessons, interactive activities, quiz scores, flashcards mastered, and
              workplace reflections saved in PostgreSQL.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Browse Course Hub</Link>
          </Button>
        </div>

        {loading || !data ? (
          <div className="flex items-center justify-center py-20 text-sm font-medium text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" /> Loading progress
            metrics…
          </div>
        ) : (
          <>
            {/* Top Stats Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:col-span-2 lg:col-span-1 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold text-slate-500">Overall Completion</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {data.stats.overallProgressPercent}%
                </p>
                <Progress value={data.stats.overallProgressPercent} className="mt-3 h-2" />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Completed Lessons</p>
                  <BookOpen className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.stats.completedLessons}
                  <span className="text-base font-medium text-slate-400">
                    {" "}
                    / {data.stats.totalLessons}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {data.stats.inProgressLessons} in progress
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Activities Done</p>
                  <Sparkles className="h-4 w-4 text-violet-500" />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.stats.completedActivities}
                  <span className="text-base font-medium text-slate-400">
                    {" "}
                    / {data.stats.totalActivities}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Interactive checks</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Quiz Score Avg</p>
                  <Award className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.stats.quizAveragePercent !== null
                    ? `${data.stats.quizAveragePercent}%`
                    : "—"}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {data.stats.quizTotal > 0
                    ? `${data.stats.quizScore}/${data.stats.quizTotal} correct`
                    : "Take a lesson quiz"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Flashcards Mastered</p>
                  <CheckCircle2 className="h-4 w-4 text-teal-500" />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.stats.masteredFlashcards}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Marked &ldquo;Got it!&rdquo;</p>
              </div>
            </div>

            {/* Per-Lesson Breakdown */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Unit &amp; Assessment Criterion Breakdown
              </h2>
              <div className="space-y-3">
                {data.items.map(({ lesson, progress }) => (
                  <div
                    key={lesson.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs md:flex-row md:items-center md:justify-between dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-4">
                      <Image unoptimized width={800} height={450}
                        src={lesson.coverImage}
                        alt={lesson.unitTitle}
                        className="hidden h-16 w-24 shrink-0 rounded-xl object-cover sm:block"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="default" className="font-mono text-[10px]">
                            {lesson.levelBadge} · {lesson.unitCode}
                          </Badge>
                          {progress.isCompleted && (
                            <Badge variant="emerald" className="text-[10px]">
                              Completed ✓
                            </Badge>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                            <ShieldCheck className="h-3 w-3" /> Tutor review required
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {lesson.unitTitle}
                        </h3>
                        <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {lesson.assessmentCriterion}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 md:min-w-[290px]">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">
                            {progress.completedSections}/{lesson.totalSections} steps
                            {progress.quizTotal > 0 &&
                              ` · Quiz ${progress.quizScore}/${progress.quizTotal}`}
                          </span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {progress.completionPercent}%
                          </span>
                        </div>
                        <Progress value={progress.completionPercent} className="h-2" />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        {progress.completedSections > 0 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => void resetLesson(lesson.id, lesson.unitTitle)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </Button>
                        )}
                        <Button asChild size="sm" variant={progress.isCompleted ? "outline" : "default"}>
                          <Link href={`/learn/${lesson.slug}`}>
                            <Play className="h-3.5 w-3.5" />
                            {progress.isCompleted
                              ? "Review"
                              : progress.completedSections > 0
                                ? "Continue"
                                : "Start Lesson"}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Saved Workplace Reflection Journal */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <PenLine className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Saved Workplace Reflections (Portfolio Evidence)
                </h2>
              </div>

              {data.reflections.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                  No reflections saved yet. Complete any Reflection section inside a lesson to
                  collect portfolio-ready workplace evidence here.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.reflections.map((r) => {
                    const key = `${r.lessonId}-${r.sectionId}`;
                    return (
                      <div
                        key={key}
                        className="rounded-2xl border border-teal-200/80 bg-white p-5 shadow-2xs dark:border-teal-900 dark:bg-slate-900"
                      >
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <div>
                            <Badge variant="emerald" className="font-mono text-[10px]">
                              {r.unitCode}
                            </Badge>
                            <h3 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                              {r.unitTitle}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(r.text);
                              setCopiedId(key);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                          >
                            {copiedId === key ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                          {r.text}
                        </p>
                        <p className="mt-2 text-[11px] text-slate-400">
                          Saved {formatDateShort(r.updatedAt)} ·{" "}
                          <Link
                            href={`/learn/${r.lessonSlug}`}
                            className="text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            Open lesson
                          </Link>
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
