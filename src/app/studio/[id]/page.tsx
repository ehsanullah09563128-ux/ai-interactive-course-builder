"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Reorder } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Code2,
  Copy,
  Eye,
  FileText,
  GripVertical,
  Loader2,
  PenTool,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  SECTION_TYPE_META,
  type ActivitySubtype,
  type LessonRecord,
  type LessonSection,
  type LessonSectionType,
} from "@/types/lesson";
import { buildDefaultSectionTemplate } from "@/lib/ai-engine";
import { cn, createSectionId } from "@/lib/utils";
import { BrandLogo, ThemeToggle } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionIcon, SectionRenderer } from "@/components/sections/section-renderer";
import { SectionEditorForm } from "@/components/studio/section-editor-form";

const ALL_SECTION_TYPES: LessonSectionType[] = [
  "introduction",
  "definition",
  "key-concepts",
  "important-notes",
  "example",
  "workplace-example",
  "real-world-scenario",
  "case-study",
  "common-mistakes",
  "tips",
  "flashcards",
  "activity",
  "knowledge-check",
  "quiz",
  "reflection",
  "summary",
];

export default function StudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get("created") === "1";

  const [lesson, setLesson] = useState<LessonRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");
  const [editorTab, setEditorTab] = useState<"edit" | "preview" | "metadata">("edit");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string>(
    justCreated ? "Lesson generated from your lecture notes! Review or preview below." : ""
  );
  const [regenerating, setRegenerating] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const fetchLesson = useCallback(async () => {
    try {
      const res = await fetch(`/api/lessons/${id}`, { cache: "no-store" });
      if (!res.ok) {
        setLesson(null);
        return;
      }
      const data = await res.json();
      const loaded: LessonRecord = data.lesson;
      setLesson(loaded);
      setSelectedId((prev) =>
        loaded.sectionsJson.some((s) => s.id === prev)
          ? prev
          : loaded.sectionsJson[0]?.id ?? ""
      );
      setDirty(false);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchLesson();
  }, [fetchLesson]);

  useEffect(() => {
    if (!saveToast) return;
    const t = window.setTimeout(() => setSaveToast(""), 4200);
    return () => window.clearTimeout(t);
  }, [saveToast]);

  async function saveLesson(override?: Partial<LessonRecord>, toastMsg = "Changes saved to PostgreSQL") {
    if (!lesson) return false;
    setSaving(true);
    try {
      const payload = {
        qualificationTitle: override?.qualificationTitle ?? lesson.qualificationTitle,
        levelBadge: override?.levelBadge ?? lesson.levelBadge,
        awardingBody: override?.awardingBody ?? lesson.awardingBody,
        unitCode: override?.unitCode ?? lesson.unitCode,
        unitTitle: override?.unitTitle ?? lesson.unitTitle,
        learningOutcome: override?.learningOutcome ?? lesson.learningOutcome,
        assessmentCriterion: override?.assessmentCriterion ?? lesson.assessmentCriterion,
        sourceLecture: override?.sourceLecture ?? lesson.sourceLecture,
        status: override?.status ?? lesson.status,
        sectionsJson: override?.sectionsJson ?? lesson.sectionsJson,
      };
      const res = await fetch(`/api/lessons/${lesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setLesson(data.lesson);
        setDirty(false);
        setSaveToast(toastMsg);
        return true;
      } else {
        const body = await res.json().catch(() => ({}));
        setSaveToast(body.error || "Unable to save changes. Please try again.");
        return false;
      }
    } catch {
      setSaveToast("Network error. Changes have not been saved.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function updateSection(updated: LessonSection) {
    if (!lesson) return;
    const nextSections = lesson.sectionsJson.map((s) => (s.id === updated.id ? updated : s));
    setLesson({ ...lesson, sectionsJson: nextSections });
    setDirty(true);
  }

  function moveSection(index: number, dir: -1 | 1) {
    if (!lesson) return;
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= lesson.sectionsJson.length) return;
    const copy = [...lesson.sectionsJson];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setLesson({ ...lesson, sectionsJson: copy });
    setDirty(true);
  }

  function deleteSection(sectionId: string) {
    if (!lesson || lesson.sectionsJson.length <= 1) return;
    const nextSections = lesson.sectionsJson.filter((s) => s.id !== sectionId);
    setLesson({ ...lesson, sectionsJson: nextSections });
    if (selectedId === sectionId) {
      setSelectedId(nextSections[0]?.id ?? "");
    }
    setDirty(true);
  }

  function duplicateSection(sec: LessonSection) {
    if (!lesson) return;
    // Rewrite nested identifiers and references consistently in the copy.
    const ids = new Map<string, string>();
    const collect = (value: unknown) => {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) { value.forEach(collect); return; }
      const record = value as Record<string, unknown>;
      if (typeof record.id === "string") ids.set(record.id, createSectionId("copy"));
      Object.values(record).forEach(collect);
    };
    collect(sec.data);
    const rewrite = (value: unknown): unknown => {
      if (typeof value === "string") return ids.get(value) ?? value;
      if (Array.isArray(value)) return value.map(rewrite);
      if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rewrite(item)]));
      return value;
    };
    const clone = {
      ...sec,
      data: rewrite(sec.data),
      id: createSectionId(sec.type.slice(0, 4)),
      title: `${sec.title} (Copy)`,
    } as LessonSection;
    const idx = lesson.sectionsJson.findIndex((s) => s.id === sec.id);
    const copy = [...lesson.sectionsJson];
    copy.splice(idx + 1, 0, clone);
    setLesson({ ...lesson, sectionsJson: copy });
    setSelectedId(clone.id);
    setDirty(true);
  }

  function addSection(type: LessonSectionType) {
    if (!lesson) return;
    const fresh = buildDefaultSectionTemplate(type, {
      unitTitle: lesson.unitTitle,
      learningOutcome: lesson.learningOutcome,
      assessmentCriterion: lesson.assessmentCriterion,
      coverImage: lesson.coverImage,
    });
    const nextSections = [...lesson.sectionsJson, fresh];
    setLesson({ ...lesson, sectionsJson: nextSections });
    setSelectedId(fresh.id);
    setEditorTab("edit");
    setAddModalOpen(false);
    setDirty(true);
    setSaveToast(`Added new "${SECTION_TYPE_META[type].label}" section. Click Save to persist.`);
  }

  async function handleRegenerate(
    mode: "section" | "all-activities" | "full-rebuild",
    sectionId?: string,
    newActivitySubtype?: ActivitySubtype
  ) {
    if (!lesson) return;
    if (
      mode === "full-rebuild" &&
      !window.confirm(
        "Re-run AI transformation from the source lecture? This replaces current section layout while keeping your exact source text."
      )
    ) {
      return;
    }
    setRegenerating(true);
    try {
      // Save unsaved source edits first if doing full rebuild
      if (dirty) {
        if (!(await saveLesson(undefined, "Saved before regenerating…"))) return;
      }
      const res = await fetch(`/api/lessons/${lesson.id}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          sectionId,
          newActivitySubtype,
          variantSeed: Math.floor(Math.random() * 200) + 1,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLesson(data.lesson);
        setDirty(false);
        if (mode === "full-rebuild") {
          setSelectedId(data.lesson.sectionsJson[0]?.id ?? "");
        }
        setSaveToast(
          mode === "all-activities"
            ? "Regenerated all AI activities & quizzes from your source lecture!"
            : mode === "full-rebuild"
              ? "Rebuilt interactive lesson from source lecture!"
              : "Regenerated section from your tutor lecture notes!"
        );
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDeleteLesson() {
    if (!lesson) return;
    if (!window.confirm(`Permanently delete "${lesson.unitTitle}"?`)) return;
    const res = await fetch(`/api/lessons/${lesson.id}`, { method: "DELETE" });
    if (res.ok) router.push("/");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" /> Loading Tutor Studio…
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center dark:bg-[#0b1120]">
        <h1 className="font-display text-2xl font-bold">Lesson not found</h1>
        <Button asChild>
          <Link href="/">Return to Course Hub</Link>
        </Button>
      </div>
    );
  }

  const activeSection =
    lesson.sectionsJson.find((s) => s.id === selectedId) ?? lesson.sectionsJson[0];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0b1120]">
      {/* Sticky Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Back to Course Hub"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="hidden sm:block">
              <BrandLogo compact />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {lesson.unitTitle}
                </h1>
                <Badge variant="emerald" className="hidden font-mono text-[10px] md:inline-flex">
                  <ShieldCheck className="h-3 w-3" /> Tutor review required
                </Badge>
              </div>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {lesson.levelBadge} · {lesson.unitCode} · {lesson.sectionsJson.length} JSON blocks
                {dirty && (
                  <span className="ml-2 font-semibold text-amber-600 dark:text-amber-400">
                    • Unsaved edits
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="hidden lg:inline-flex"
              onClick={() => setSourceModalOpen(true)}
            >
              <FileText className="h-3.5 w-3.5" /> Original Source
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="hidden xl:inline-flex"
              onClick={() => setJsonModalOpen(true)}
            >
              <Code2 className="h-3.5 w-3.5" /> View JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void saveLesson(
                  { status: lesson.status === "published" ? "draft" : "published" },
                  lesson.status === "published"
                    ? "Lesson moved to Draft"
                    : "Lesson Published for Learners!"
                )
              }
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  lesson.status === "published" ? "bg-emerald-500" : "bg-amber-400"
                )}
              />
              {lesson.status === "published" ? "Published" : "Draft"}
            </Button>
            <Button
              size="sm"
              variant={dirty ? "default" : "secondary"}
              disabled={saving}
              onClick={() => void saveLesson()}
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save
            </Button>
            <Button asChild size="sm" variant="emerald" className="hidden sm:inline-flex">
              <Link href={`/learn/${lesson.slug}?preview=1`}>
                <Eye className="h-3.5 w-3.5" /> Preview Learner View
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {saveToast && (
        <div className="border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          ✓ {saveToast}
        </div>
      )}

      {/* Main Split Studio Workspace */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[310px_1fr]">
        {/* Left Rail: Reorderable Section Outline */}
        <aside className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs lg:sticky lg:top-22 lg:max-h-[calc(100vh-7rem)] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Lesson Outline
              </h2>
              <p className="text-[11px] text-slate-500">Drag or click arrows to reorder</p>
            </div>
            <Button size="sm" variant="soft" onClick={() => setAddModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            <Reorder.Group
              axis="y"
              values={lesson.sectionsJson}
              onReorder={(newOrder) => {
                setLesson({ ...lesson, sectionsJson: newOrder });
                setDirty(true);
              }}
              className="space-y-1.5"
            >
              {lesson.sectionsJson.map((sec, idx) => {
                const isSelected = activeSection?.id === sec.id && editorTab !== "metadata";
                const meta = SECTION_TYPE_META[sec.type];
                return (
                  <Reorder.Item
                    key={sec.id}
                    value={sec}
                    onClick={() => {
                      setSelectedId(sec.id);
                      if (editorTab === "metadata") setEditorTab("edit");
                    }}
                    className={cn(
                      "group flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 transition-all select-none",
                      isSelected
                        ? "border-indigo-500 bg-indigo-50/80 shadow-2xs dark:border-indigo-500 dark:bg-indigo-950/60"
                        : "border-transparent bg-slate-50/70 hover:border-slate-200 hover:bg-slate-100/70 dark:bg-slate-800/40 dark:hover:border-slate-700"
                    )}
                  >
                    <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-slate-400 active:cursor-grabbing" />
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs",
                        meta.accentClass
                      )}
                    >
                      <SectionIcon type={sec.type} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {idx + 1}. {sec.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            sec.isAiGenerated ? "bg-violet-500" : "bg-emerald-500"
                          )}
                        />
                        <span>{meta.shortLabel}</span>
                        <span>· {sec.estimatedMinutes}m</span>
                      </div>
                    </div>
                    <div className="hidden flex-col gap-0.5 group-hover:flex">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, -1);
                        }}
                        aria-label="Move section up"
                        className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-25 dark:hover:bg-slate-700"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === lesson.sectionsJson.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, 1);
                        }}
                        aria-label="Move section down"
                        className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-25 dark:hover:bg-slate-700"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <Button
              size="sm"
              variant="outline"
              className="w-full justify-start text-xs"
              disabled={regenerating}
              onClick={() => void handleRegenerate("all-activities")}
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
              {regenerating ? "Regenerating…" : "Regenerate All Activities"}
            </Button>
            <div className="flex items-center justify-between px-1 text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Tutor content
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-500" /> AI practice
              </span>
            </div>
          </div>
        </aside>

        {/* Main Editor & Preview Stage */}
        <section className="space-y-4">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setEditorTab("edit")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all",
                  editorTab === "edit"
                    ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300"
                    : "text-slate-600 dark:text-slate-400"
                )}
              >
                <PenTool className="h-3.5 w-3.5" /> Edit Section
              </button>
              <button
                type="button"
                onClick={() => setEditorTab("preview")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all",
                  editorTab === "preview"
                    ? "bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-300"
                    : "text-slate-600 dark:text-slate-400"
                )}
              >
                <Eye className="h-3.5 w-3.5" /> Live Preview
              </button>
              <button
                type="button"
                onClick={() => setEditorTab("metadata")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all",
                  editorTab === "metadata"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400"
                )}
              >
                <FileText className="h-3.5 w-3.5" /> Unit &amp; Source
              </button>
            </div>

            {activeSection && editorTab !== "metadata" && (
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => duplicateSection(activeSection)}
                  title="Duplicate section"
                >
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={lesson.sectionsJson.length <= 1}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/60"
                  onClick={() => deleteSection(activeSection.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            )}
          </div>

          {/* Editor Panel */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900">
            {editorTab === "metadata" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Qualification Metadata &amp; Original Lecture Source
                    </h2>
                    <p className="text-xs text-slate-500">
                      Your pasted notes are always preserved here for fidelity auditing and future AI regeneration.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => void handleDeleteLesson()}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Lesson
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold">Qualification Title</label>
                    <Input
                      value={lesson.qualificationTitle}
                      onChange={(e) => {
                        setLesson({ ...lesson, qualificationTitle: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">RQF Level</label>
                    <Input
                      value={lesson.levelBadge}
                      onChange={(e) => {
                        setLesson({ ...lesson, levelBadge: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <Input
                    value={lesson.unitCode}
                    onChange={(e) => {
                      setLesson({ ...lesson, unitCode: e.target.value });
                      setDirty(true);
                    }}
                  />
                  <div className="sm:col-span-3">
                    <Input
                      value={lesson.unitTitle}
                      onChange={(e) => {
                        setLesson({ ...lesson, unitTitle: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Learning Outcome</label>
                  <Input
                    value={lesson.learningOutcome}
                    onChange={(e) => {
                      setLesson({ ...lesson, learningOutcome: e.target.value });
                      setDirty(true);
                    }}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Assessment Criterion</label>
                  <Input
                    value={lesson.assessmentCriterion}
                    onChange={(e) => {
                      setLesson({ ...lesson, assessmentCriterion: e.target.value });
                      setDirty(true);
                    }}
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold">
                      Original Tutor Lecture Notes (Verbatim Reference)
                    </label>
                    <Button
                      size="sm"
                      variant="soft"
                      disabled={regenerating}
                      onClick={() => void handleRegenerate("full-rebuild")}
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
                      Rebuild All Sections from Notes
                    </Button>
                  </div>
                  <Textarea
                    className="min-h-[280px] text-xs leading-relaxed sm:text-sm"
                    value={lesson.sourceLecture}
                    onChange={(e) => {
                      setLesson({ ...lesson, sourceLecture: e.target.value });
                      setDirty(true);
                    }}
                  />
                </div>
              </div>
            ) : activeSection && editorTab === "edit" ? (
              <SectionEditorForm
                section={activeSection}
                onChange={updateSection}
                regenerating={regenerating}
                onRegenerate={(secId, newSub) =>
                  void handleRegenerate("section", secId, newSub)
                }
              />
            ) : activeSection ? (
              <div className="mx-auto max-w-3xl py-2">
                <SectionRenderer
                  section={activeSection}
                  lessonContext={{
                    unitCode: lesson.unitCode,
                    levelBadge: lesson.levelBadge,
                    qualificationTitle: lesson.qualificationTitle,
                    estimatedMinutes: lesson.estimatedMinutes,
                    coverImage: lesson.coverImage,
                    fidelityScore: lesson.fidelityScore,
                  }}
                />
              </div>
            ) : null}
          </div>

          {/* Mobile quick preview link */}
          <div className="flex justify-center sm:hidden">
            <Button asChild variant="emerald" className="w-full">
              <Link href={`/learn/${lesson.slug}?preview=1`}>
                <Eye className="h-4 w-4" /> Preview Learner View
              </Link>
            </Button>
          </div>
        </section>
      </div>

      {/* Add Section Modal (all 16 section types) */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Interactive Section</DialogTitle>
            <DialogDescription>
              Choose any reusable React component section type to append to this lesson&apos;s
              structured JSON.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {ALL_SECTION_TYPES.map((type) => {
              const meta = SECTION_TYPE_META[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => addSection(type)}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-left transition-all hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      meta.accentClass
                    )}
                  >
                    <SectionIcon type={type} className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                      {meta.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {meta.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Source Fidelity Comparison Modal */}
      <Dialog open={sourceModalOpen} onOpenChange={setSourceModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Original Tutor Source Lecture (review against lesson)
            </DialogTitle>
            <DialogDescription>
              Side-by-side audit reference proving your original academic text was never rewritten
              into fabricated content.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {lesson.sourceLecture}
          </div>
        </DialogContent>
      </Dialog>

      {/* Structured JSON Inspector Modal */}
      <Dialog open={jsonModalOpen} onOpenChange={setJsonModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-indigo-600" />
              Structured JSON Schema (Zero HTML Output)
            </DialogTitle>
            <DialogDescription>
              Every section is stored cleanly as typed JSON in PostgreSQL and rendered by reusable
              React components.
            </DialogDescription>
          </DialogHeader>
          <div className="mb-2 flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                void navigator.clipboard.writeText(
                  JSON.stringify(lesson.sectionsJson, null, 2)
                );
                setCopiedJson(true);
                setTimeout(() => setCopiedJson(false), 2000);
              }}
            >
              {copiedJson ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedJson ? "Copied!" : "Copy JSON"}
            </Button>
          </div>
          <pre className="max-h-[58vh] overflow-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-emerald-300">
            {JSON.stringify(
              {
                lessonId: lesson.id,
                unitCode: lesson.unitCode,
                fidelityScore: lesson.fidelityScore,
                aiMetadata: lesson.aiMetadata,
                sections: lesson.sectionsJson,
              },
              null,
              2
            )}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}
