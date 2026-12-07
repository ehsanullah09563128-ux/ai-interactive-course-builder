"use client";

import React from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import {
  ACTIVITY_SUBTYPE_LABELS,
  SECTION_TYPE_META,
  type ActivitySubtype,
  type LessonSection,
  type PresentationStyle,
} from "@/types/lesson";
import { createSectionId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface SectionEditorFormProps {
  section: LessonSection;
  onChange: (updated: LessonSection) => void;
  onRegenerate?: (sectionId: string, newActivitySubtype?: ActivitySubtype) => void;
  regenerating?: boolean;
}

const PRESENTATION_LABELS: Record<PresentationStyle, string> = {
  "hero-card": "Hero Card",
  accordion: "Accordion",
  tabs: "Interactive Tabs",
  "step-by-step": "Step-by-Step Carousel",
  timeline: "Interactive Timeline",
  "flip-cards": "3D Flip Cards",
  "expandable-cards": "Expandable Cards",
  "highlight-cards": "Highlight Cards",
  "callout-stack": "Animated Callouts",
  "reveal-cards": "Click-to-Reveal Cards",
  "scenario-cards": "Workplace Scenario Cards",
  "interactive-deck": "Interactive Deck",
  "comparison-toggle": "Pitfall vs Best Practice Toggle",
};

export function SectionEditorForm({
  section,
  onChange,
  onRegenerate,
  regenerating = false,
}: SectionEditorFormProps) {
  const meta = SECTION_TYPE_META[section.type];

  function patchBase(partial: Partial<LessonSection>) {
    onChange({ ...section, ...partial } as LessonSection);
  }

  return (
    <div className="space-y-6">
      {/* Common section metadata */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/30">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Section Heading
          </label>
          <Input
            value={section.title}
            onChange={(e) => patchBase({ title: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Subtitle / Learner Prompt
          </label>
          <Input
            value={section.subtitle ?? ""}
            onChange={(e) => patchBase({ subtitle: e.target.value })}
            placeholder="Optional short guidance line"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Presentation Component Style
          </label>
          <select
            value={section.presentationStyle}
            onChange={(e) =>
              patchBase({ presentationStyle: e.target.value as PresentationStyle })
            }
            className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {meta.availablePresentations.map((ps) => (
              <option key={ps} value={ps}>
                {PRESENTATION_LABELS[ps] ?? ps}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Estimated Study Minutes
          </label>
          <Input
            type="number"
            min={1}
            max={45}
            value={section.estimatedMinutes}
            onChange={(e) =>
              patchBase({ estimatedMinutes: Math.max(1, Number(e.target.value) || 1) })
            }
          />
        </div>
      </div>

      {/* AI Regeneration bar for AI-generated practice blocks */}
      {section.isAiGenerated && onRegenerate && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-800 dark:bg-violet-950/40">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-violet-900 dark:text-violet-200">
              AI Practice Generator (Grounded in Tutor&apos;s Source Lecture)
            </p>
            <p className="text-[11px] text-violet-700 dark:text-violet-300">
              Regenerate fresh items from your original pasted notes without altering tutor text.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {section.type === "activity" && (
              <select
                value={section.data.subtype}
                disabled={regenerating}
                onChange={(e) =>
                  onRegenerate(section.id, e.target.value as ActivitySubtype)
                }
                aria-label="Swap activity type"
                className="h-9 rounded-lg border border-violet-300 bg-white px-2.5 text-xs font-semibold text-violet-900 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200"
              >
                {(Object.keys(ACTIVITY_SUBTYPE_LABELS) as ActivitySubtype[]).map((sub) => (
                  <option key={sub} value={sub}>
                    Format: {ACTIVITY_SUBTYPE_LABELS[sub].label}
                  </option>
                ))}
              </select>
            )}
            <Button
              size="sm"
              variant="soft"
              disabled={regenerating}
              onClick={() => onRegenerate(section.id)}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
              {regenerating
                ? "Regenerating…"
                : section.type === "quiz"
                  ? "Regenerate Quiz"
                  : section.type === "flashcards"
                    ? "Regenerate Flashcards"
                    : "Regenerate Activity"}
            </Button>
          </div>
        </div>
      )}

      {/* INTRODUCTION */}
      {section.type === "introduction" && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Overview (Verbatim Tutor Lead)</label>
            <Textarea
              value={section.data.overview}
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, overview: e.target.value } })
              }
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Learning Outcome</label>
              <Textarea
                className="min-h-[75px]"
                value={section.data.learningOutcome}
                onChange={(e) =>
                  onChange({
                    ...section,
                    data: { ...section.data, learningOutcome: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Assessment Criterion</label>
              <Textarea
                className="min-h-[75px]"
                value={section.data.assessmentCriterion}
                onChange={(e) =>
                  onChange({
                    ...section,
                    data: { ...section.data, assessmentCriterion: e.target.value },
                  })
                }
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Objectives (one per line)
            </label>
            <Textarea
              value={section.data.objectives.join("\n")}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: {
                    ...section.data,
                    objectives: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                  },
                })
              }
            />
          </div>
        </div>
      )}

      {/* DEFINITION */}
      {section.type === "definition" && (
        <div className="space-y-3">
          {section.data.items.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default">Term #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        items: section.data.items.filter((i) => i.id !== item.id),
                      },
                    })
                  }
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={item.term}
                  placeholder="Key Term"
                  onChange={(e) => {
                    const items = section.data.items.map((i) =>
                      i.id === item.id ? { ...i, term: e.target.value } : i
                    );
                    onChange({ ...section, data: { ...section.data, items } });
                  }}
                />
                <Input
                  value={item.context ?? ""}
                  placeholder="Context / Category tag"
                  onChange={(e) => {
                    const items = section.data.items.map((i) =>
                      i.id === item.id ? { ...i, context: e.target.value } : i
                    );
                    onChange({ ...section, data: { ...section.data, items } });
                  }}
                />
              </div>
              <Textarea
                className="min-h-[80px]"
                value={item.definition}
                placeholder="Exact definition from lecture"
                onChange={(e) => {
                  const items = section.data.items.map((i) =>
                    i.id === item.id ? { ...i, definition: e.target.value } : i
                  );
                  onChange({ ...section, data: { ...section.data, items } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  items: [
                    ...section.data.items,
                    {
                      id: createSectionId("def"),
                      term: "New Term",
                      definition: "Enter verbatim definition here.",
                      context: "Core Terminology",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Definition Card
          </Button>
        </div>
      )}

      {/* KEY CONCEPTS */}
      {section.type === "key-concepts" && (
        <div className="space-y-3">
          {section.data.concepts.map((c, idx) => (
            <div
              key={c.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default">Concept #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        concepts: section.data.concepts.filter((x) => x.id !== c.id),
                      },
                    })
                  }
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Input
                    value={c.heading}
                    placeholder="Concept Heading"
                    onChange={(e) => {
                      const concepts = section.data.concepts.map((x) =>
                        x.id === c.id ? { ...x, heading: e.target.value } : x
                      );
                      onChange({ ...section, data: { ...section.data, concepts } });
                    }}
                  />
                </div>
                <Input
                  value={c.badge ?? ""}
                  placeholder="Badge (e.g. Step 1)"
                  onChange={(e) => {
                    const concepts = section.data.concepts.map((x) =>
                      x.id === c.id ? { ...x, badge: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, concepts } });
                  }}
                />
              </div>
              <Textarea
                className="min-h-[85px]"
                value={c.body}
                placeholder="Original lecture text..."
                onChange={(e) => {
                  const concepts = section.data.concepts.map((x) =>
                    x.id === c.id ? { ...x, body: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, concepts } });
                }}
              />
              <Input
                value={c.takeaway ?? ""}
                placeholder="Optional short key takeaway callout"
                onChange={(e) => {
                  const concepts = section.data.concepts.map((x) =>
                    x.id === c.id ? { ...x, takeaway: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, concepts } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  concepts: [
                    ...section.data.concepts,
                    {
                      id: createSectionId("con"),
                      heading: `Concept ${section.data.concepts.length + 1}`,
                      badge: `Step ${section.data.concepts.length + 1}`,
                      body: "Add academic explanation here.",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Concept Block
          </Button>
        </div>
      )}

      {/* IMPORTANT NOTES */}
      {section.type === "important-notes" && (
        <div className="space-y-3">
          {section.data.notes.map((n, idx) => (
            <div
              key={n.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="amber">Note #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        notes: section.data.notes.filter((x) => x.id !== n.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={n.label}
                  onChange={(e) => {
                    const notes = section.data.notes.map((x) =>
                      x.id === n.id ? { ...x, label: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, notes } });
                  }}
                />
                <select
                  value={n.severity}
                  onChange={(e) => {
                    const notes = section.data.notes.map((x) =>
                      x.id === n.id
                        ? {
                            ...x,
                            severity: e.target.value as
                              | "info"
                              | "warning"
                              | "statutory"
                              | "exam",
                          }
                        : x
                    );
                    onChange({ ...section, data: { ...section.data, notes } });
                  }}
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="statutory">Statutory / UK Law</option>
                  <option value="warning">Warning / Critical Rule</option>
                  <option value="exam">Assessment Pointer</option>
                  <option value="info">Info Callout</option>
                </select>
              </div>
              <Textarea
                className="min-h-[75px]"
                value={n.content}
                onChange={(e) => {
                  const notes = section.data.notes.map((x) =>
                    x.id === n.id ? { ...x, content: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, notes } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  notes: [
                    ...section.data.notes,
                    {
                      id: createSectionId("note"),
                      label: "Key Reminder",
                      severity: "info",
                      content: "Enter important note here.",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Note Callout
          </Button>
        </div>
      )}

      {/* EXAMPLES */}
      {section.type === "example" && (
        <div className="space-y-3">
          {section.data.examples.map((ex, idx) => (
            <div
              key={ex.id}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="emerald">Example #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        examples: section.data.examples.filter((x) => x.id !== ex.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                value={ex.title}
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === ex.id ? { ...x, title: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
              <Textarea
                className="min-h-[75px]"
                value={ex.content}
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === ex.id ? { ...x, content: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
              <Input
                value={ex.analysis ?? ""}
                placeholder="Click-to-reveal analysis"
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === ex.id ? { ...x, analysis: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  examples: [
                    ...section.data.examples,
                    {
                      id: createSectionId("ex"),
                      title: `Example ${section.data.examples.length + 1}`,
                      content: "Enter tutor example text.",
                      analysis: "Explain how this illustrates the criterion.",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Example
          </Button>
        </div>
      )}

      {/* WORKPLACE EXAMPLES */}
      {section.type === "workplace-example" && (
        <div className="space-y-3">
          {section.data.examples.map((wp, idx) => (
            <div
              key={wp.id}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="emerald">Workplace #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        examples: section.data.examples.filter((x) => x.id !== wp.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <Input
                  value={wp.title}
                  placeholder="Title"
                  onChange={(e) => {
                    const examples = section.data.examples.map((x) =>
                      x.id === wp.id ? { ...x, title: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, examples } });
                  }}
                />
                <Input
                  value={wp.setting}
                  placeholder="Setting"
                  onChange={(e) => {
                    const examples = section.data.examples.map((x) =>
                      x.id === wp.id ? { ...x, setting: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, examples } });
                  }}
                />
                <Input
                  value={wp.role}
                  placeholder="Role"
                  onChange={(e) => {
                    const examples = section.data.examples.map((x) =>
                      x.id === wp.id ? { ...x, role: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, examples } });
                  }}
                />
              </div>
              <Textarea
                className="min-h-[65px]"
                value={wp.situation}
                placeholder="1. Situation"
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === wp.id ? { ...x, situation: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
              <Textarea
                className="min-h-[65px]"
                value={wp.application}
                placeholder="2. Applied Principle"
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === wp.id ? { ...x, application: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
              <Input
                value={wp.outcome ?? ""}
                placeholder="3. Outcome"
                onChange={(e) => {
                  const examples = section.data.examples.map((x) =>
                    x.id === wp.id ? { ...x, outcome: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, examples } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  examples: [
                    ...section.data.examples,
                    {
                      id: createSectionId("wp"),
                      role: "Practitioner",
                      setting: "UK Workplace",
                      title: "New Workplace Scenario",
                      situation: "Describe situation.",
                      application: "Describe how theory applies.",
                      outcome: "Describe outcome.",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Workplace Example
          </Button>
        </div>
      )}

      {/* CASE STUDY */}
      {section.type === "case-study" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={section.data.organisation}
              placeholder="Organisation Name"
              onChange={(e) =>
                onChange({
                  ...section,
                  data: { ...section.data, organisation: e.target.value },
                })
              }
            />
            <Input
              value={section.data.sector}
              placeholder="Sector / Context"
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, sector: e.target.value } })
              }
            />
          </div>
          {(["background", "challenge", "actionTaken", "outcome"] as const).map((field) => (
            <div key={field}>
              <label className="mb-1 block text-xs font-semibold capitalize">
                {field === "actionTaken" ? "Action Taken" : field}
              </label>
              <Textarea
                className="min-h-[70px]"
                value={section.data[field]}
                onChange={(e) =>
                  onChange({ ...section, data: { ...section.data, [field]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
      )}

      {/* COMMON MISTAKES */}
      {section.type === "common-mistakes" && (
        <div className="space-y-3">
          {section.data.items.map((m, idx) => (
            <div
              key={m.id}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="rose">Pitfall #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        items: section.data.items.filter((x) => x.id !== m.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                value={m.mistake}
                placeholder="Common mistake to avoid"
                onChange={(e) => {
                  const items = section.data.items.map((x) =>
                    x.id === m.id ? { ...x, mistake: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, items } });
                }}
              />
              <Input
                value={m.whyItMatters}
                placeholder="Why it matters"
                onChange={(e) => {
                  const items = section.data.items.map((x) =>
                    x.id === m.id ? { ...x, whyItMatters: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, items } });
                }}
              />
              <Input
                value={m.bestPractice}
                placeholder="Recommended best practice"
                onChange={(e) => {
                  const items = section.data.items.map((x) =>
                    x.id === m.id ? { ...x, bestPractice: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, items } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  items: [
                    ...section.data.items,
                    {
                      id: createSectionId("mis"),
                      mistake: "Describe pitfall",
                      whyItMatters: "Explain consequence",
                      bestPractice: "Describe best practice",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Pitfall Card
          </Button>
        </div>
      )}

      {/* TIPS */}
      {section.type === "tips" && (
        <div className="space-y-3">
          {section.data.tips.map((t, idx) => (
            <div
              key={t.id}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="amber">Tip #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        tips: section.data.tips.filter((x) => x.id !== t.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                value={t.category}
                onChange={(e) => {
                  const tips = section.data.tips.map((x) =>
                    x.id === t.id ? { ...x, category: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, tips } });
                }}
              />
              <Textarea
                className="min-h-[65px]"
                value={t.tip}
                onChange={(e) => {
                  const tips = section.data.tips.map((x) =>
                    x.id === t.id ? { ...x, tip: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, tips } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  tips: [
                    ...section.data.tips,
                    { id: createSectionId("tip"), category: "Assessor Tip", tip: "New study tip" },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Tip
          </Button>
        </div>
      )}

      {/* FLASHCARDS */}
      {section.type === "flashcards" && (
        <div className="space-y-3">
          {section.data.cards.map((c, idx) => (
            <div
              key={c.id}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="violet">Card #{idx + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        cards: section.data.cards.filter((x) => x.id !== c.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Input
                  value={c.term}
                  placeholder="Front: Key Term"
                  onChange={(e) => {
                    const cards = section.data.cards.map((x) =>
                      x.id === c.id ? { ...x, term: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, cards } });
                  }}
                />
                <Input
                  value={c.category ?? ""}
                  placeholder="Category badge"
                  onChange={(e) => {
                    const cards = section.data.cards.map((x) =>
                      x.id === c.id ? { ...x, category: e.target.value } : x
                    );
                    onChange({ ...section, data: { ...section.data, cards } });
                  }}
                />
              </div>
              <Textarea
                className="min-h-[65px]"
                value={c.meaning}
                placeholder="Back: Meaning"
                onChange={(e) => {
                  const cards = section.data.cards.map((x) =>
                    x.id === c.id ? { ...x, meaning: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, cards } });
                }}
              />
              <Input
                value={c.example}
                placeholder="Back: Workplace Example"
                onChange={(e) => {
                  const cards = section.data.cards.map((x) =>
                    x.id === c.id ? { ...x, example: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, cards } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  cards: [
                    ...section.data.cards,
                    {
                      id: createSectionId("fc"),
                      term: "New Term",
                      category: "Key Term",
                      meaning: "Definition from lecture",
                      example: "Applied example",
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Flashcard
          </Button>
        </div>
      )}

      {/* QUIZ */}
      {section.type === "quiz" && (
        <div className="space-y-4">
          {section.data.questions.map((q, qi) => (
            <div
              key={q.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <Badge variant="violet">Question #{qi + 1}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...section,
                      data: {
                        ...section.data,
                        questions: section.data.questions.filter((x) => x.id !== q.id),
                      },
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Textarea
                className="min-h-[65px]"
                value={q.prompt}
                placeholder="Quiz question prompt"
                onChange={(e) => {
                  const questions = section.data.questions.map((x) =>
                    x.id === q.id ? { ...x, prompt: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, questions } });
                }}
              />
              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <div
                    key={opt.id}
                    className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={opt.isCorrect}
                        onChange={() => {
                          const questions = section.data.questions.map((x) =>
                            x.id === q.id
                              ? {
                                  ...x,
                                  options: x.options.map((o) => ({
                                    ...o,
                                    isCorrect: o.id === opt.id,
                                  })),
                                }
                              : x
                          );
                          onChange({ ...section, data: { ...section.data, questions } });
                        }}
                        aria-label={`Mark option ${oi + 1} as correct`}
                      />
                      <Input
                        value={opt.text}
                        onChange={(e) => {
                          const questions = section.data.questions.map((x) =>
                            x.id === q.id
                              ? {
                                  ...x,
                                  options: x.options.map((o) =>
                                    o.id === opt.id ? { ...o, text: e.target.value } : o
                                  ),
                                }
                              : x
                          );
                          onChange({ ...section, data: { ...section.data, questions } });
                        }}
                      />
                    </div>
                    {!opt.isCorrect && (
                      <Input
                        className="h-8 text-xs"
                        value={opt.whyIncorrect ?? ""}
                        placeholder="Why this distractor is incorrect..."
                        onChange={(e) => {
                          const questions = section.data.questions.map((x) =>
                            x.id === q.id
                              ? {
                                  ...x,
                                  options: x.options.map((o) =>
                                    o.id === opt.id
                                      ? { ...o, whyIncorrect: e.target.value }
                                      : o
                                  ),
                                }
                              : x
                          );
                          onChange({ ...section, data: { ...section.data, questions } });
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
              <Input
                value={q.explanation}
                placeholder="Primary explanation for the correct answer"
                onChange={(e) => {
                  const questions = section.data.questions.map((x) =>
                    x.id === q.id ? { ...x, explanation: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, questions } });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  questions: [
                    ...section.data.questions,
                    {
                      id: createSectionId("q"),
                      prompt: "New assessment question?",
                      difficulty: "core",
                      explanation: "Explain the correct answer.",
                      options: [
                        { id: createSectionId("o"), text: "Correct option", isCorrect: true },
                        {
                          id: createSectionId("o"),
                          text: "Incorrect option A",
                          isCorrect: false,
                          whyIncorrect: "Why A is incorrect.",
                        },
                        {
                          id: createSectionId("o"),
                          text: "Incorrect option B",
                          isCorrect: false,
                          whyIncorrect: "Why B is incorrect.",
                        },
                      ],
                    },
                  ],
                },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Quiz Question
          </Button>
        </div>
      )}

      {/* KNOWLEDGE CHECK */}
      {section.type === "knowledge-check" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Input
            value={section.data.instructions}
            placeholder="Instructions"
            onChange={(e) =>
              onChange({
                ...section,
                data: { ...section.data, instructions: e.target.value },
              })
            }
          />
          <Textarea
            className="min-h-[65px]"
            value={section.data.question.prompt}
            onChange={(e) =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  question: { ...section.data.question, prompt: e.target.value },
                },
              })
            }
          />
          {section.data.question.options.map((o) => (
            <div key={o.id} className="flex items-center gap-2">
              <input
                type="radio"
                checked={o.isCorrect}
                onChange={() =>
                  onChange({
                    ...section,
                    data: {
                      ...section.data,
                      question: {
                        ...section.data.question,
                        options: section.data.question.options.map((x) => ({
                          ...x,
                          isCorrect: x.id === o.id,
                        })),
                      },
                    },
                  })
                }
              />
              <Input
                value={o.text}
                onChange={(e) =>
                  onChange({
                    ...section,
                    data: {
                      ...section.data,
                      question: {
                        ...section.data.question,
                        options: section.data.question.options.map((x) =>
                          x.id === o.id ? { ...x, text: e.target.value } : x
                        ),
                      },
                    },
                  })
                }
              />
            </div>
          ))}
          <Input
            value={section.data.question.explanation}
            placeholder="Feedback explanation"
            onChange={(e) =>
              onChange({
                ...section,
                data: {
                  ...section.data,
                  question: { ...section.data.question, explanation: e.target.value },
                },
              })
            }
          />
        </div>
      )}

      {/* REFLECTION */}
      {section.type === "reflection" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label className="mb-1 block text-xs font-semibold">Reflection Prompt</label>
            <Textarea
              value={section.data.prompt}
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, prompt: e.target.value } })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Guiding Questions (one per line)
            </label>
            <Textarea
              value={section.data.guidingQuestions.join("\n")}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: {
                    ...section.data,
                    guidingQuestions: e.target.value
                      .split("\n")
                      .filter((l) => l.trim().length > 0),
                  },
                })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Strong Response Checklist (one per line)
            </label>
            <Textarea
              value={section.data.strongResponseChecklist.join("\n")}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: {
                    ...section.data,
                    strongResponseChecklist: e.target.value
                      .split("\n")
                      .filter((l) => l.trim().length > 0),
                  },
                })
              }
            />
          </div>
        </div>
      )}

      {/* SUMMARY */}
      {section.type === "summary" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label className="mb-1 block text-xs font-semibold">Summary Paragraph</label>
            <Textarea
              value={section.data.recapIntro}
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, recapIntro: e.target.value } })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Key Takeaways (one per line)
            </label>
            <Textarea
              value={section.data.keyTakeaways.join("\n")}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: {
                    ...section.data,
                    keyTakeaways: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                  },
                })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Closing Assessor Note</label>
            <Input
              value={section.data.closingNote}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: { ...section.data, closingNote: e.target.value },
                })
              }
            />
          </div>
        </div>
      )}

      {/* REAL-WORLD SCENARIO & GENERIC ACTIVITY QUICK EDITOR */}
      {section.type === "real-world-scenario" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={section.data.setting}
              placeholder="Setting"
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, setting: e.target.value } })
              }
            />
            <Input
              value={section.data.role}
              placeholder="Role"
              onChange={(e) =>
                onChange({ ...section, data: { ...section.data, role: e.target.value } })
              }
            />
          </div>
          <Textarea
            className="min-h-[65px]"
            value={section.data.summary}
            onChange={(e) =>
              onChange({ ...section, data: { ...section.data, summary: e.target.value } })
            }
          />
          {section.data.stages.map((st, idx) => (
            <div key={st.id} className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <Badge variant="default">Stage {idx + 1}</Badge>
              <Input
                value={st.label}
                onChange={(e) => {
                  const stages = section.data.stages.map((x) =>
                    x.id === st.id ? { ...x, label: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, stages } });
                }}
              />
              <Textarea
                className="min-h-[60px]"
                value={st.narrative}
                onChange={(e) => {
                  const stages = section.data.stages.map((x) =>
                    x.id === st.id ? { ...x, narrative: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, stages } });
                }}
              />
              <Input
                value={st.revealedInsight}
                placeholder="Revealed insight"
                onChange={(e) => {
                  const stages = section.data.stages.map((x) =>
                    x.id === st.id ? { ...x, revealedInsight: e.target.value } : x
                  );
                  onChange({ ...section, data: { ...section.data, stages } });
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* ACTIVITY STRUCTURED EDITORS */}
      {section.type === "activity" && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label className="mb-1 block text-xs font-semibold">Activity Instructions</label>
            <Input
              value={section.data.instructions}
              onChange={(e) =>
                onChange({
                  ...section,
                  data: { ...section.data, instructions: e.target.value },
                })
              }
            />
          </div>

          {section.data.subtype === "true-false" && section.data.trueFalse && (
            <div className="space-y-2.5">
              {section.data.trueFalse.statements.map((st, idx) => (
                <div
                  key={st.id}
                  className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">Statement #{idx + 1}</span>
                    <select
                      value={st.isTrue ? "true" : "false"}
                      onChange={(e) => {
                        const statements = section.data.trueFalse!.statements.map((x) =>
                          x.id === st.id ? { ...x, isTrue: e.target.value === "true" } : x
                        );
                        onChange({
                          ...section,
                          data: { ...section.data, trueFalse: { statements } },
                        });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="true">Answer: True</option>
                      <option value="false">Answer: False</option>
                    </select>
                  </div>
                  <Input
                    value={st.statement}
                    onChange={(e) => {
                      const statements = section.data.trueFalse!.statements.map((x) =>
                        x.id === st.id ? { ...x, statement: e.target.value } : x
                      );
                      onChange({
                        ...section,
                        data: { ...section.data, trueFalse: { statements } },
                      });
                    }}
                  />
                  <Input
                    className="h-8 text-xs"
                    value={st.explanation}
                    placeholder="Feedback explanation"
                    onChange={(e) => {
                      const statements = section.data.trueFalse!.statements.map((x) =>
                        x.id === st.id ? { ...x, explanation: e.target.value } : x
                      );
                      onChange({
                        ...section,
                        data: { ...section.data, trueFalse: { statements } },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {section.data.subtype === "matching" && section.data.matching && (
            <div className="space-y-2.5">
              {section.data.matching.pairs.map((p, idx) => (
                <div key={p.id} className="grid gap-2 sm:grid-cols-[0.4fr_0.6fr]">
                  <Input
                    value={p.left}
                    placeholder={`Term ${idx + 1}`}
                    onChange={(e) => {
                      const pairs = section.data.matching!.pairs.map((x) =>
                        x.id === p.id ? { ...x, left: e.target.value } : x
                      );
                      onChange({
                        ...section,
                        data: {
                          ...section.data,
                          matching: { ...section.data.matching!, pairs },
                        },
                      });
                    }}
                  />
                  <Input
                    value={p.right}
                    placeholder={`Matching explanation ${idx + 1}`}
                    onChange={(e) => {
                      const pairs = section.data.matching!.pairs.map((x) =>
                        x.id === p.id ? { ...x, right: e.target.value } : x
                      );
                      onChange({
                        ...section,
                        data: {
                          ...section.data,
                          matching: { ...section.data.matching!, pairs },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {section.data.subtype === "drag-order" && section.data.dragOrder && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Listed below in their correct final order (learners see them shuffled):
              </p>
              {section.data.dragOrder.items.map((it, idx) => (
                <div key={it.id} className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-600">#{idx + 1}</span>
                  <Input
                    value={it.label}
                    onChange={(e) => {
                      const items = section.data.dragOrder!.items.map((x) =>
                        x.id === it.id ? { ...x, label: e.target.value } : x
                      );
                      onChange({
                        ...section,
                        data: {
                          ...section.data,
                          dragOrder: { ...section.data.dragOrder!, items },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {section.data.subtype !== "true-false" &&
            section.data.subtype !== "matching" &&
            section.data.subtype !== "drag-order" && (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                Switch to the <strong>Live Preview</strong> tab above to interact with this{" "}
                <strong>{ACTIVITY_SUBTYPE_LABELS[section.data.subtype].label}</strong>, or use
                the purple toolbar above to swap activity type or regenerate fresh items from
                your source lecture.
              </p>
            )}
        </div>
      )}
    </div>
  );
}
