"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
} from "lucide-react";
import type { FlashcardsData, PresentationStyle } from "@/types/lesson";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function FlashcardsSection({
  data,
  presentationStyle,
  masteryMap = {},
  onMasteryChange,
  onComplete,
}: {
  data: FlashcardsData;
  presentationStyle?: PresentationStyle;
  masteryMap?: Record<string, "got-it" | "review">;
  onMasteryChange?: (cardId: string, status: "got-it" | "review") => void;
  onComplete?: (score: number, maxScore: number) => void;
}) {
  const [order, setOrder] = useState(data.cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [localMastery, setLocalMastery] = useState<Record<string, "got-it" | "review">>(
    masteryMap
  );
  const [gridFlipped, setGridFlipped] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOrder(data.cards);
    setIndex(0);
    setFlipped(false);
  }, [data.cards]);

  useEffect(() => {
    setLocalMastery((prev) => ({ ...prev, ...masteryMap }));
  }, [masteryMap]);

  if (order.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        No flashcards yet. Regenerate or add cards in the Studio editor.
      </p>
    );
  }

  const card = order[Math.min(index, order.length - 1)];
  const masteredCount = order.filter((c) => localMastery[c.id] === "got-it").length;
  const reviewedCount = order.filter((c) => !!localMastery[c.id]).length;

  function markCard(cardId: string, status: "got-it" | "review") {
    const next = { ...localMastery, [cardId]: status };
    setLocalMastery(next);
    onMasteryChange?.(cardId, status);

    const nextReviewed = order.filter((c) => !!next[c.id]).length;
    const nextMastered = order.filter((c) => next[c.id] === "got-it").length;
    if (nextReviewed >= order.length) {
      onComplete?.(nextMastered, order.length);
    }

    if (index < order.length - 1) {
      setFlipped(false);
      setTimeout(() => setIndex((i) => Math.min(order.length - 1, i + 1)), 120);
    }
  }

  function shuffleDeck() {
    const copy = [...order];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setOrder(copy);
    setIndex(0);
    setFlipped(false);
  }

  if (presentationStyle === "flip-cards") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.instructions}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {order.map((c) => {
            const isFlipped = !!gridFlipped[c.id];
            return (
              <div
                key={c.id}
                onClick={() => setGridFlipped((p) => ({ ...p, [c.id]: !p[c.id] }))}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setGridFlipped((p) => ({ ...p, [c.id]: !p[c.id] }));
                  }
                }}
                className="perspective-1200 min-h-[220px] cursor-pointer"
              >
                <div
                  className={cn(
                    "preserve-3d relative min-h-[220px] w-full transition-transform duration-500",
                    isFlipped && "rotate-y-180"
                  )}
                >
                  <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-violet-200 bg-white p-5 shadow-xs dark:border-violet-800 dark:bg-slate-900">
                    <Badge variant="violet" className="w-fit text-[11px]">
                      {c.category || "Term"}
                    </Badge>
                    <p className="text-center font-display text-xl font-extrabold text-slate-900 dark:text-white">
                      {c.term}
                    </p>
                    <p className="text-center text-xs font-medium text-violet-600 dark:text-violet-400">
                      Tap to flip
                    </p>
                  </div>
                  <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border border-violet-300 bg-violet-50 p-5 dark:border-violet-700 dark:bg-violet-950/60">
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                        Meaning
                      </p>
                      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                        {c.meaning}
                      </p>
                    </div>
                    <div className="mt-3 rounded-lg bg-white/80 p-2.5 text-xs text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                      <strong>Example:</strong> {c.example}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.instructions}</p>
        <div className="flex items-center gap-2">
          <Badge variant="emerald" className="font-mono">
            {masteredCount}/{order.length} mastered
          </Badge>
          <Button variant="ghost" size="sm" onClick={shuffleDeck}>
            <Shuffle className="h-3.5 w-3.5" /> Shuffle
          </Button>
        </div>
      </div>

      {/* Interactive 3D Single-Focus Deck */}
      <div
        className="perspective-1200 mx-auto max-w-xl cursor-pointer select-none"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        aria-label={`Flashcard ${index + 1} of ${order.length}: ${card.term}. Click to flip.`}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            setFlipped((f) => !f);
          } else if (e.key === "ArrowRight") {
            setFlipped(false);
            setIndex((i) => Math.min(order.length - 1, i + 1));
          } else if (e.key === "ArrowLeft") {
            setFlipped(false);
            setIndex((i) => Math.max(0, i - 1));
          }
        }}
      >
        <div
          className={cn(
            "preserve-3d relative min-h-[290px] w-full transition-transform duration-500 ease-out sm:min-h-[310px]",
            flipped && "rotate-y-180"
          )}
        >
          {/* Front */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-violet-200/80 bg-gradient-to-br from-white via-white to-violet-50/70 p-6 shadow-md shadow-violet-500/5 sm:p-8 dark:border-violet-800/70 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/40">
            <div className="flex items-center justify-between">
              <Badge variant="violet">{card.category || "Key Term"}</Badge>
              <span className="font-mono text-xs font-semibold text-slate-400">
                FRONT · {index + 1}/{order.length}
              </span>
            </div>
            <div className="my-auto py-4 text-center">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-500">
                Term
              </p>
              <h4 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {card.term}
              </h4>
              {localMastery[card.id] && (
                <span
                  className={cn(
                    "mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    localMastery[card.id] === "got-it"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  )}
                >
                  {localMastery[card.id] === "got-it" ? "Mastered" : "Marked for review"}
                </span>
              )}
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <RotateCw className="h-3.5 w-3.5" /> Click card or press Space to flip
            </div>
          </div>

          {/* Back */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-indigo-400/70 bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-lg shadow-indigo-600/20 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                {card.term}
              </span>
              <span className="font-mono text-xs text-indigo-100">BACK · MEANING & EXAMPLE</span>
            </div>
            <div className="my-auto space-y-4 py-3">
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                  Meaning
                </p>
                <p className="text-base leading-relaxed font-medium text-white sm:text-lg">
                  {card.meaning}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                  <Sparkles className="h-3 w-3" /> Example
                </p>
                <p className="text-xs leading-relaxed text-indigo-50 sm:text-sm">
                  {card.example}
                </p>
              </div>
            </div>
            <p className="text-center text-[11px] text-indigo-200">
              Click to flip back, or rate your confidence below
            </p>
          </div>
        </div>
      </div>

      {/* Mastery Controls */}
      <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => {
            setFlipped(false);
            setIndex((i) => Math.max(0, i - 1));
          }}
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/50"
            onClick={() => markCard(card.id, "review")}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Still learning
          </Button>
          <Button
            variant="emerald"
            size="sm"
            onClick={() => markCard(card.id, "got-it")}
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Got it!
          </Button>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={index >= order.length - 1}
          onClick={() => {
            setFlipped(false);
            setIndex((i) => Math.min(order.length - 1, i + 1));
          }}
        >
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Card indicator dots */}
      <div className="flex items-center justify-center gap-1.5">
        {order.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setFlipped(false);
              setIndex(i);
            }}
            aria-label={`Card ${i + 1}`}
            className={cn(
              "h-2.5 cursor-pointer rounded-full transition-all",
              i === index
                ? "w-7 bg-violet-600 dark:bg-violet-400"
                : localMastery[c.id] === "got-it"
                  ? "w-2.5 bg-emerald-500"
                  : localMastery[c.id] === "review"
                    ? "w-2.5 bg-amber-400"
                    : "w-2.5 bg-slate-200 dark:bg-slate-700"
            )}
          />
        ))}
      </div>

      {reviewedCount >= order.length && (
        <div className="mx-auto max-w-xl rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          Deck complete! You mastered {masteredCount} of {order.length} terms. You can continue to the next section.
        </div>
      )}
    </div>
  );
}
