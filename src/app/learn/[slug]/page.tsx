"use client";

import React, { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Eye,
  Globe,
  Headphones,
  ListChecks,
  Loader2,
  Lock,
  MessageSquareText,
  PenTool,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Unlock,
  Volume2,
  X,
} from "lucide-react";
import {
  SECTION_TYPE_META,
  type ActivityAttempt,
  type LessonProgressRecord,
  type LessonRecord,
} from "@/types/lesson";
import { extractPlainTextFromSection } from "@/lib/ai-engine";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/components/providers";
import { ThemeToggle } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionIcon, SectionRenderer } from "@/components/sections/section-renderer";

export default function LearnLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const { user } = useAppContext();
  const isTutorPreview = searchParams.get("preview") === "1" && user?.role === "tutor";

  const [lesson, setLesson] = useState<LessonRecord | null>(null);
  const [progress, setProgress] = useState<LessonProgressRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [unlockAllPreview, setUnlockAllPreview] = useState(searchParams.get("preview") === "1");
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [verifiedQuiz, setVerifiedQuiz] = useState<{score: number; total: number} | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const pendingSaves = useRef(0);

  // Future-ready AI Learning Tools state
  const [toolsOpen, setToolsOpen] = useState(false);
  const [toolsTab, setToolsTab] = useState<"simplify" | "tutor" | "a11y" | "translate">(
    "simplify"
  );
  const [a11ySpacing, setA11ySpacing] = useState(false);
  const [a11yCream, setA11yCream] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [simplifiedResult, setSimplifiedResult] = useState<string>("");
  const [simplifyLoading, setSimplifyLoading] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "ai"; text: string; quotes?: string[] }[]
  >([
    {
      role: "ai",
      text: "Ask about this assessment criterion. This source-search tool finds relevant sentences in the tutor notes; it is not an AI tutor.",
    },
  ]);

  const [targetLang, setTargetLang] = useState("cy");
  const [translateInfo, setTranslateInfo] = useState<string>("");

  const stageTopRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(async () => {
    try {
      const lessonRes = await fetch(`/api/lessons/${slug}`, { cache: "no-store" });
      if (!lessonRes.ok) {
        setLesson(null);
        return;
      }
      const lessonJson = await lessonRes.json();
      const loaded: LessonRecord = lessonJson.lesson;
      setLesson(loaded);

      const progRes = await fetch(`/api/progress/${loaded.id}`, { cache: "no-store" });

      if (progRes.ok) {
        const progJson = await progRes.json();
        const p: LessonProgressRecord = progJson.progress;
        setProgress(p);
        const startIdx = Math.min(
          Math.max(0, loaded.sectionsJson.length - 1),
          p.currentSectionIndex || 0
        );
        setCurrentIdx(startIdx);
      }

      const gradedResponse = await fetch(`/api/lessons/${loaded.id}/quiz`, { cache: "no-store" });
      if (gradedResponse.ok) {
        const graded = await gradedResponse.json();
        setVerifiedQuiz(graded.submissions?.[0] ?? null);
      } else setVerifiedQuiz(null);


    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadData();
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [loadData]);

  // Stop speech narration when switching steps
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [currentIdx]);

  const persistProgress = useCallback(
    async (lessonId: string, patch: Partial<LessonProgressRecord>): Promise<LessonProgressRecord | null> => {
      // Studio preview must never alter real learner progress.
      if (isTutorPreview) return {} as LessonProgressRecord;
      pendingSaves.current++;
      setSavingProgress(true);
      const task = saveQueue.current.then(async () => {
        const res = await fetch(`/api/progress/${lessonId}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch),
        });
        if (!res.ok) throw new Error("Progress could not be saved.");
        return (await res.json()).progress as LessonProgressRecord;
      });
      saveQueue.current = task.then(() => undefined, () => undefined);
      try {
        const saved = await task;
        setProgress(saved);
        setSaveError("");
        return saved;
      } catch {
        setSaveError("Progress could not be saved. Check your connection and try again.");
        return null;
      } finally {
        pendingSaves.current--;
        if (pendingSaves.current === 0) setSavingProgress(false);
      }
    }, [isTutorPreview]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" /> Preparing interactive lesson…
        </div>
      </div>
    );
  }

  if (!lesson || !progress) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center dark:bg-[#0b1120]">
        <h1 className="font-display text-2xl font-bold">Lesson not found</h1>
        <Button asChild>
          <Link href="/">Back to Course Hub</Link>
        </Button>
      </div>
    );
  }

  const sections = lesson.sectionsJson;
  const totalSections = sections.length;
  const activeSection = sections[Math.min(currentIdx, totalSections - 1)];
  const completedSet = new Set(progress.completedSectionIds ?? []);
  const visibleQuizScore = isTutorPreview ? progress.quizScore : (verifiedQuiz?.score ?? 0);
  const visibleQuizTotal = isTutorPreview ? progress.quizTotal : (verifiedQuiz?.total ?? 0);
  const effectiveUnlockAll = isTutorPreview && unlockAllPreview;
  const unlockedIndex = effectiveUnlockAll
    ? totalSections - 1
    : Math.max(progress.unlockedIndex ?? 0, completedSet.size);

  const completionPercent = Math.min(
    100,
    Math.round((completedSet.size / Math.max(1, totalSections)) * 100)
  );
  const completedActivitiesCount = Object.values(progress.activityResults || {}).filter(
    (a) => a.completed
  ).length;

  function goToStep(idx: number) {
    if (idx < 0 || idx >= totalSections) return;
    if (!effectiveUnlockAll && idx > unlockedIndex) return;
    setDirection(idx >= currentIdx ? 1 : -1);
    setSpeaking(false);
    setSimplifiedResult("");
    setCurrentIdx(idx);
    setCelebrating(false);
    setRoadmapOpen(false);
    stageTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (lesson) {
      void persistProgress(lesson.id, { currentSectionIndex: idx });
    }
  }

  async function handleCompleteAndContinue() {
    if (!lesson || !progress || !activeSection) return;
    const nextCompleted = Array.from(new Set([...progress.completedSectionIds, activeSection.id]));
    const isLast = currentIdx >= totalSections - 1;
    const nextStep = isLast ? currentIdx : currentIdx + 1;
    const nextUnlocked = Math.min(
      totalSections - 1,
      Math.max(progress.unlockedIndex ?? 0, nextStep, nextCompleted.length)
    );

    // Optimistic update
    setProgress({
      ...progress,
      completedSectionIds: nextCompleted,
      unlockedIndex: nextUnlocked,
      currentSectionIndex: nextStep,
      completionPercent: Math.round((nextCompleted.length / totalSections) * 100),
      isCompleted: nextCompleted.length >= totalSections,
    });

    const saved = await persistProgress(lesson.id, {
      completedSectionIds: nextCompleted,
      unlockedIndex: nextUnlocked,
      currentSectionIndex: nextStep,
    });

    if (!saved) {
      setProgress(progress);
      return;
    }
    if (isLast) {
      setCelebrating(true);
    } else {
      setDirection(1);
      setSpeaking(false);
      setSimplifiedResult("");
      setCurrentIdx(nextStep);
      stageTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleActivityDone(sectionId: string, score: number, maxScore: number) {
    if (!lesson || !progress) return;
    const sec = sections.find((s) => s.id === sectionId);
    const attempt: ActivityAttempt = {
      sectionId,
      type: sec?.type ?? "activity",
      subtype: sec?.type === "activity" ? sec.data.subtype : undefined,
      completed: true,
      score,
      maxScore,
      attemptedAt: new Date().toISOString(),
    };
    const nextResults = { ...(progress.activityResults || {}), [sectionId]: attempt };
    const nextCompleted = Array.from(new Set([...progress.completedSectionIds, sectionId]));
    const nextUnlocked = Math.min(
      totalSections - 1,
      Math.max(progress.unlockedIndex ?? 0, currentIdx + 1)
    );
    setProgress({
      ...progress,
      activityResults: nextResults,
      completedSectionIds: nextCompleted,
      unlockedIndex: nextUnlocked,
    });
    void persistProgress(lesson.id, {
      activityResults: { [sectionId]: attempt },
      completedSectionIds: [sectionId],
      unlockedIndex: nextUnlocked,
    });
  }

  function handleQuizDone(sectionId: string, score: number, maxScore: number) {
    if (!lesson || !progress) return;
    const attempt: ActivityAttempt = {
      sectionId,
      type: "quiz",
      completed: true,
      score,
      maxScore,
      attemptedAt: new Date().toISOString(),
    };
    const nextResults = { ...(progress.activityResults || {}), [sectionId]: attempt };
    const nextCompleted = Array.from(new Set([...progress.completedSectionIds, sectionId]));
    const nextUnlocked = Math.min(
      totalSections - 1,
      Math.max(progress.unlockedIndex ?? 0, currentIdx + 1)
    );
    setProgress({
      ...progress,
      activityResults: nextResults,
      completedSectionIds: nextCompleted,
      unlockedIndex: nextUnlocked,
      quizScore: score,
      quizTotal: maxScore,
    });
    void persistProgress(lesson.id, {
      activityResults: { [sectionId]: attempt },
      completedSectionIds: [sectionId],
      unlockedIndex: nextUnlocked,
      quizScore: score,
      quizTotal: maxScore,
    });
  }

  async function handleQuizSubmit(sectionId: string, answers: Record<string, string>) {
    if (!lesson) throw new Error("Lesson not loaded.");
    const response = await fetch(`/api/lessons/${lesson.id}/quiz`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sectionId, answers }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to submit quiz.");
    setVerifiedQuiz(data.submission as { score: number; total: number });
    return data.submission as { score: number; total: number };
  }

  async function handleReflectionSave(sectionId: string, text: string): Promise<boolean> {
    if (!lesson || !progress) return false;
    const nextResults = {
      ...(progress.activityResults || {}),
      [sectionId]: {
        sectionId,
        type: "reflection" as const,
        completed: text.trim().length > 0,
        score: 1,
        maxScore: 1,
        attemptedAt: new Date().toISOString(),
      },
    };
    const saved = await persistProgress(lesson.id, { reflections: { [sectionId]: text }, activityResults: { [sectionId]: nextResults[sectionId] } });
    return saved !== null;
  }

  function handleFlashcardMastery(cardId: string, status: "got-it" | "review") {
    if (!lesson || !progress) return;
    const next = { ...(progress.flashcardMastery || {}), [cardId]: status };
    setProgress({ ...progress, flashcardMastery: next });
    void persistProgress(lesson.id, { flashcardMastery: { [cardId]: status } });
  }

  function toggleVoiceNarration() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !activeSection) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = extractPlainTextFromSection(activeSection);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-GB";
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  }

  async function runSimplify() {
    if (!lesson || !activeSection) return;
    setSimplifyLoading(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/ai-assist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "simplify", sectionId: activeSection.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setSimplifiedResult(data.simplified);
      }
    } finally {
      setSimplifyLoading(false);
    }
  }

  async function sendTutorChat(e: React.FormEvent) {
    e.preventDefault();
    if (!lesson || !chatInput.trim()) return;
    const q = chatInput.trim();
    setChatMessages((p) => [...p, { role: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/ai-assist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "tutor-chat", question: q }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages((p) => [
          ...p,
          { role: "ai", text: data.answer, quotes: data.quotes },
        ]);
      }
    } finally {
      setChatLoading(false);
    }
  }

  async function checkTranslation(lang: string) {
    setTargetLang(lang);
    if (!lesson) return;
    const res = await fetch(`/api/lessons/${lesson.id}/ai-assist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "translate-preview", language: lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setTranslateInfo(data.message);
    }
  }

  async function handleResetProgress() {
    if (!lesson) return;
    if (!window.confirm("Reset your progress for this lesson?")) return;
    if (isTutorPreview) {
      setProgress({ ...progress!, completedSectionIds: [], unlockedIndex: 0, currentSectionIndex: 0, activityResults: {}, quizScore: 0, quizTotal: 0, completionPercent: 0, isCompleted: false, reflections: {}, flashcardMastery: {}, timeSpentSeconds: 0 });
      setCurrentIdx(0);
      setCelebrating(false);
      return;
    }
    await saveQueue.current;
    const response = await fetch(`/api/progress/${lesson.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) { setSaveError("Could not reset progress. Please try again."); return; }
    setCurrentIdx(0);
    setCelebrating(false);
    await loadData();
  }

  const isCurrentCompleted = activeSection ? completedSet.has(activeSection.id) : false;
  const isCurrentInteractiveDone = activeSection
    ? !!progress.activityResults?.[activeSection.id]?.completed
    : false;

  const roadmapList = (
    <div className="space-y-1.5">
      {sections.map((sec, idx) => {
        const done = completedSet.has(sec.id);
        const current = idx === currentIdx && !celebrating;
        const locked = !effectiveUnlockAll && idx > unlockedIndex;
        const meta = SECTION_TYPE_META[sec.type];
        return (
          <button
            key={sec.id}
            type="button"
            disabled={locked}
            onClick={() => goToStep(idx)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all",
              current
                ? "cursor-pointer border-indigo-500 bg-indigo-50/90 shadow-2xs ring-1 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/60"
                : done
                  ? "cursor-pointer border-emerald-200/70 bg-emerald-50/40 hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                  : locked
                    ? "cursor-not-allowed border-transparent bg-transparent opacity-45"
                    : "cursor-pointer border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70"
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                done
                  ? "bg-emerald-600 text-white"
                  : current
                    ? "bg-indigo-600 text-white"
                    : locked
                      ? "bg-slate-200 text-slate-500 dark:bg-slate-800"
                      : "border border-indigo-300 bg-white text-indigo-700 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
              )}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" />
              ) : locked ? (
                <Lock className="h-3 w-3" />
              ) : (
                idx + 1
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {sec.title}
              </p>
              <p className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <SectionIcon type={sec.type} className="h-2.5 w-2.5" />
                {meta.shortLabel} · {sec.estimatedMinutes}m
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col bg-slate-50 transition-colors dark:bg-[#0b1120]",
        a11yCream && "a11y-cream"
      )}
    >
      {/* Optional Tutor Preview Banner */}
      {isTutorPreview && (
        <div className="bg-indigo-600 px-4 py-2 text-white dark:bg-indigo-700">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Eye className="h-3.5 w-3.5" />
              Tutor preview — progress is not saved.
            </span>
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={unlockAllPreview}
                  onChange={(e) => setUnlockAllPreview(e.target.checked)}
                />
                {unlockAllPreview ? (
                  <span className="inline-flex items-center gap-1">
                    <Unlock className="h-3 w-3" /> All steps unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Sequential lock active
                  </span>
                )}
              </label>
              <Link
                href={`/studio/${lesson.id}`}
                className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 font-semibold hover:bg-white/30"
              >
                <PenTool className="h-3 w-3" /> Return to Studio
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Distraction-free Learning Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Exit to Course Hub"
              aria-label="Exit to Course Hub"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setRoadmapOpen(true)}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ListChecks className="h-4 w-4 text-indigo-600" />
              <span>
                {currentIdx + 1}/{totalSections}
              </span>
            </button>
            <div className="hidden sm:block">
              <p className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                {lesson.levelBadge} · {lesson.unitCode}
              </p>
              <p className="max-w-[200px] truncate font-display text-xs font-bold text-slate-900 md:max-w-[260px] dark:text-white">
                {lesson.unitTitle}
              </p>
            </div>
          </div>

          {/* Segmented Duolingo/Brilliant Progress Bar */}
          <div className="hidden flex-1 flex-col gap-1 px-4 md:flex md:max-w-md">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-500 dark:text-slate-400">
                Step {Math.min(currentIdx + 1, totalSections)} of {totalSections}
              </span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {completionPercent}% complete
              </span>
            </div>
            <div className="flex items-center gap-1">
              {sections.map((s, idx) => {
                const done = completedSet.has(s.id);
                const cur = idx === currentIdx && !celebrating;
                const locked = !effectiveUnlockAll && idx > unlockedIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={locked}
                    onClick={() => goToStep(idx)}
                    title={`${idx + 1}. ${s.title}${locked ? " (Locked)" : ""}`}
                    className={cn(
                      "h-2.5 flex-1 rounded-full transition-all duration-300",
                      done
                        ? "cursor-pointer bg-emerald-500"
                        : cur
                          ? "cursor-pointer bg-indigo-600 ring-2 ring-indigo-500/30 dark:bg-indigo-400"
                          : locked
                            ? "cursor-not-allowed bg-slate-200 dark:bg-slate-800"
                            : "cursor-pointer bg-indigo-200 dark:bg-indigo-900"
                    )}
                  />
                );
              })}
            </div>
          </div>

          {/* Right Tools */}
          <div className="flex items-center gap-2">
            {visibleQuizTotal > 0 && (
              <Badge variant="emerald" className="hidden font-mono sm:inline-flex">
                Quiz {visibleQuizScore}/{visibleQuizTotal}
              </Badge>
            )}
            <button
              type="button"
              onClick={toggleVoiceNarration}
              title={speaking ? "Stop voice narration" : "Listen to this section (Voice Narration)"}
              aria-label={speaking ? "Stop voice narration" : "Play voice narration"}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors",
                speaking
                  ? "border-indigo-500 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              )}
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span className="hidden xl:inline">Listen</span>
                </>
              )}
            </button>
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                setToolsOpen(true);
                if (!simplifiedResult && toolsTab === "simplify") {
                  void runSimplify();
                }
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Study Tools</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
        {/* Mobile slim progress strip */}
        <div className="h-1 w-full bg-slate-200 md:hidden dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </header>

      {/* Main Content Layout */}
      <div
        ref={stageTopRef}
        className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[265px_1fr]"
      >
        {/* Desktop Lesson Roadmap Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                Learning Path
              </h2>
              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {completedSet.size}/{totalSections}
              </span>
            </div>
            <div className="max-h-[calc(100vh-15rem)] overflow-y-auto pr-1">{roadmapList}</div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] dark:border-slate-800">
              <Link
                href={`/studio/${lesson.id}`}
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Edit in Studio
              </Link>
              {completedSet.size > 0 && (
                <button
                  type="button"
                  onClick={() => void handleResetProgress()}
                  className="inline-flex cursor-pointer items-center gap-1 text-slate-400 hover:text-rose-600"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Focused Single-Concept Learner Stage */}
        <main className={cn("mx-auto w-full max-w-3xl pb-24", a11ySpacing && "a11y-reading")}>
          {celebrating ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-indigo-50 p-8 text-center shadow-lg sm:p-12 dark:border-emerald-800 dark:from-emerald-950/60 dark:via-slate-900 dark:to-indigo-950/50"
            >
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-600/25">
                <Award className="h-10 w-10" />
              </div>
              <Badge variant="emerald" className="mb-3 px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> 100% Lesson Completed
              </Badge>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Brilliant work!
              </h1>
              <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                You completed every interactive concept, check, and recap for{" "}
                <strong>{lesson.unitTitle}</strong> ({lesson.unitCode}).
              </p>

              <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-medium text-slate-500">Steps Done</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {totalSections}/{totalSections}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-medium text-slate-500">Activities</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-violet-600 dark:text-violet-400">
                    {completedActivitiesCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-medium text-slate-500">Quiz Score</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {visibleQuizTotal > 0
                      ? `${Math.round((visibleQuizScore / visibleQuizTotal) * 100)}%`
                      : "Done"}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">

                <Button asChild size="lg" variant="outline">
                  <Link href="/progress">View Progress Dashboard</Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCelebrating(false)}>
                  Review summary again
                </Button>
              </div>
            </motion.div>
          ) : activeSection ? (
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeSection.id}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)] sm:p-8 dark:border-slate-800 dark:bg-slate-900/95"
              >
                <SectionRenderer
                  section={activeSection}
                  lessonContext={{
                    unitCode: lesson.unitCode,
                    levelBadge: lesson.levelBadge,
                    qualificationTitle: lesson.qualificationTitle,
                    estimatedMinutes: lesson.estimatedMinutes,
                    coverImage: lesson.coverImage,
                    fidelityScore: lesson.fidelityScore,
                    quizScore: visibleQuizScore,
                    quizTotal: visibleQuizTotal,
                    completedActivities: completedActivitiesCount,
                  }}
                  reflectionValue={progress.reflections?.[activeSection.id] ?? ""}
                  flashcardMastery={progress.flashcardMastery ?? {}}
                  onActivityComplete={handleActivityDone}
                  onQuizComplete={handleQuizDone}
                  onQuizSubmit={user?.role === "learner" ? handleQuizSubmit : undefined}
                  onReflectionSave={handleReflectionSave}
                  onFlashcardMastery={handleFlashcardMastery}
                />
              </motion.div>
            </AnimatePresence>
          ) : null}
        </main>
      </div>

      {saveError && <div role="alert" className="fixed bottom-20 right-4 z-50 rounded-lg bg-rose-700 p-3 text-sm text-white shadow-lg">{saveError}</div>}
      {/* Bottom Sticky Progressive Navigation Bar */}
      {!celebrating && activeSection && (
        <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 bg-white/92 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/92">
          <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Button
              variant="outline"
              disabled={currentIdx === 0}
              onClick={() => goToStep(currentIdx - 1)}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </Button>

            <div className="hidden text-center text-xs sm:block">
              {isCurrentCompleted ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Section completed
                </span>
              ) : activeSection.isAiGenerated && !isCurrentInteractiveDone ? (
                <span className="text-slate-500 dark:text-slate-400">
                  Practice is optional. Continue to unlock step{" "}
                  {Math.min(currentIdx + 2, totalSections)}
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  {currentIdx < totalSections - 1
                    ? `Next unlocks: ${sections[currentIdx + 1]?.title}`
                    : "Final step — claim your completion badge!"}
                </span>
              )}
            </div>

            <Button
              variant={
                currentIdx >= totalSections - 1 || isCurrentInteractiveDone
                  ? "emerald"
                  : "default"
              }
              disabled={savingProgress}
              onClick={() => void handleCompleteAndContinue()}
            >
              {savingProgress ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : currentIdx >= totalSections - 1 ? (
                <>
                  Complete Lesson <Award className="h-4 w-4" />
                </>
              ) : isCurrentCompleted ? (
                <>
                  Next Section <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Complete &amp; Unlock Next <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </footer>
      )}

      {/* Mobile Roadmap Sheet */}
      <AnimatePresence>
        {roadmapOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-xs lg:hidden"
            onClick={() => setRoadmapOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col bg-white p-4 shadow-2xl dark:bg-slate-900"
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Learning Path
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {completionPercent}% complete ({completedSet.size}/{totalSections})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoadmapOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{roadmapList}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Future-Ready AI Study & Accessibility Tools Modal */}
      <Dialog open={toolsOpen} onOpenChange={setToolsOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              AI Study &amp; Accessibility Tools
            </DialogTitle>
            <DialogDescription>
              Reading support grounded strictly in your tutor&apos;s lecture content — plus
              extensible adapters for future multilingual features.
            </DialogDescription>
          </DialogHeader>

          <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800">
            {[
              { id: "simplify", label: "Simpler", icon: Sparkles },
              { id: "tutor", label: "Search notes", icon: MessageSquareText },
              { id: "a11y", label: "Access", icon: Eye },
              { id: "translate", label: "Translate", icon: Globe },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    const nextTab = t.id as typeof toolsTab;
                    setToolsTab(nextTab);
                    if (nextTab === "simplify" && !simplifiedResult) void runSimplify();
                    if (nextTab === "translate" && !translateInfo)
                      void checkTranslation(targetLang);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-1 rounded-lg py-2 transition-colors",
                    toolsTab === t.id
                      ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {toolsTab === "simplify" && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">
                Plain-English breakdown for: <strong>{activeSection?.title}</strong>
              </p>
              <div className="min-h-[120px] rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-slate-100">
                {simplifyLoading ? (
                  <span className="inline-flex items-center gap-2 text-indigo-600">
                    <Loader2 className="h-4 w-4 animate-spin" /> Simplifying vocabulary…
                  </span>
                ) : (
                  simplifiedResult || "Click below to generate plain-English bullet points."
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Original terminology remains intact on the main lesson card.</span>
                <Button size="sm" variant="outline" onClick={() => void runSimplify()}>
                  Refresh
                </Button>
              </div>
            </div>
          )}

          {toolsTab === "tutor" && (
            <div className="space-y-3">
              <div className="max-h-60 space-y-2.5 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-xl p-3 text-xs leading-relaxed",
                      m.role === "user"
                        ? "ml-8 bg-indigo-600 text-white"
                        : "mr-6 border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                    )}
                  >
                    <p>{m.text}</p>
                    {m.quotes && m.quotes.length > 0 && (
                      <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 dark:border-slate-800">
                        {m.quotes.map((q, qi) => (
                          <p
                            key={qi}
                            className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] italic text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200"
                          >
                            &ldquo;{q}&rdquo;
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <form onSubmit={sendTutorChat} className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about a term, law, step, or example..."
                />
                <Button type="submit" size="icon" disabled={chatLoading || !chatInput.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          )}

          {toolsTab === "a11y" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Dyslexia-Friendly Spacing
                  </p>
                  <p className="text-xs text-slate-500">
                    Increases line-height, word spacing, and letter tracking across cards.
                  </p>
                </div>
                <Switch checked={a11ySpacing} onCheckedChange={setA11ySpacing} />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Warm Cream Reading Tint
                  </p>
                  <p className="text-xs text-slate-500">
                    Reduces stark visual contrast glare during longer reading sessions.
                  </p>
                </div>
                <Switch checked={a11yCream} onCheckedChange={setA11yCream} />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Headphones className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Voice Narration (en-GB)
                    </p>
                    <p className="text-xs text-slate-500">
                      Reads the current section aloud using browser Speech Synthesis.
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="soft" onClick={toggleVoiceNarration}>
                  {speaking ? "Stop" : "Listen"}
                </Button>
              </div>
            </div>
          )}

          {toolsTab === "translate" && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">
                Structured JSON translation hook (extensible future AI adapter):
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { code: "cy", label: "Welsh (Cymraeg)" },
                  { code: "pl", label: "Polish (Polski)" },
                  { code: "ur", label: "Urdu (اردو)" },
                  { code: "ar", label: "Arabic" },
                  { code: "es", label: "Spanish" },
                  { code: "fr", label: "French" },
                ].map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => void checkTranslation(l.code)}
                    className={cn(
                      "cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold",
                      targetLang === l.code
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "border-slate-200 dark:border-slate-700"
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-950 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
                {translateInfo ||
                  "Select a language to verify JSON field translation readiness while preserving UK statutory citations."}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
