"use client";

import Image from "next/image";

import { sameVisibleAnswer } from "@/lib/practice-validation";
import React, { useMemo, useState } from "react";
import { AnimatePresence, Reorder, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  HelpCircle,
  MapPin,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { ActivityData, OrderStepItem } from "@/types/lesson";
import { ACTIVITY_SUBTYPE_LABELS } from "@/types/lesson";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ActivityProps {
  data: ActivityData;
  onComplete?: (score: number, maxScore: number) => void;
}

const PAIR_COLORS = [
  "border-indigo-400 bg-indigo-50 text-indigo-900 dark:border-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-200",
  "border-teal-400 bg-teal-50 text-teal-900 dark:border-teal-600 dark:bg-teal-950/60 dark:text-teal-200",
  "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200",
  "border-violet-400 bg-violet-50 text-violet-900 dark:border-violet-600 dark:bg-violet-950/60 dark:text-violet-200",
];

function deterministicShuffle<T extends { id: string }>(arr: T[]): T[] {
  if (arr.length <= 1) return [...arr];
  const copy = [...arr];
  copy.sort((a, b) => {
    const ha = a.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    const hb = b.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    return (ha % 97) - (hb % 97);
  });
  // Guarantee not already identical order when length >= 2
  const same = copy.every((item, i) => item.id === arr[i].id);
  if (same && copy.length >= 2) {
    [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
  }
  return copy;
}

/* TRUE / FALSE */
function TrueFalseView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["trueFalse"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const total = data.statements.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = data.statements.filter(
    (s) => answers[s.id] !== undefined && answers[s.id] === s.isTrue
  ).length;

  function choose(id: string, val: boolean) {
    if (answers[id] !== undefined) return;
    const next = { ...answers, [id]: val };
    setAnswers(next);
    if (Object.keys(next).length >= total) {
      const score = data.statements.filter((s) => next[s.id] === s.isTrue).length;
      onComplete?.(score, total);
    }
  }

  return (
    <div className="space-y-3.5">
      {data.statements.map((st, idx) => {
        const picked = answers[st.id];
        const isAnswered = picked !== undefined;
        const isCorrect = isAnswered && picked === st.isTrue;
        return (
          <div
            key={st.id}
            className={cn(
              "rounded-2xl border bg-white p-5 transition-colors dark:bg-slate-900",
              !isAnswered
                ? "border-slate-200 dark:border-slate-800"
                : isCorrect
                  ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/25"
                  : "border-rose-300 bg-rose-50/40 dark:border-rose-800 dark:bg-rose-950/25"
            )}
          >
            <div className="mb-3 flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {idx + 1}
              </span>
              <p className="text-sm leading-relaxed font-medium text-slate-900 sm:text-base dark:text-white">
                {st.statement}
              </p>
            </div>
            <div className="ml-9 flex flex-wrap gap-2.5">
              {[
                { label: "True", value: true },
                { label: "False", value: false },
              ].map((btn) => {
                const chosen = picked === btn.value;
                return (
                  <button
                    key={btn.label}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => choose(st.id, btn.value)}
                    className={cn(
                      "cursor-pointer rounded-xl border px-5 py-2 text-sm font-semibold transition-all disabled:cursor-default",
                      !isAnswered
                        ? "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        : chosen && isCorrect
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : chosen && !isCorrect
                            ? "border-rose-600 bg-rose-600 text-white"
                            : btn.value === st.isTrue
                              ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40"
                    )}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="ml-9 mt-3 flex items-start gap-2 rounded-xl bg-white/90 p-3 text-xs leading-relaxed text-slate-700 shadow-xs dark:bg-slate-900/90 dark:text-slate-200"
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <span>{st.explanation}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {answeredCount >= total && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
          <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            Activity Complete — Score: {correctCount} / {total}
          </span>
          <Button variant="outline" size="sm" onClick={() => setAnswers({})}>
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </Button>
        </div>
      )}
    </div>
  );
}

/* FILL IN THE BLANKS */
function FillBlanksView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["fillBlanks"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string>(data.blanks[0]?.id ?? "");
  const [checked, setChecked] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const usedWords = new Set(Object.values(values).map((v) => v.trim().toLowerCase()));
  const allFilled = data.blanks.every((b) => (values[b.id] ?? "").trim().length > 0);
  const score = data.blanks.filter(
    (b) => (values[b.id] ?? "").trim().toLowerCase() === b.answer.trim().toLowerCase()
  ).length;

  function assignWord(word: string) {
    if (checked) return;
    const targetId =
      activeBlankId || data.blanks.find((b) => !(values[b.id] ?? "").trim())?.id;
    if (!targetId) return;
    const next = { ...values, [targetId]: word };
    setValues(next);
    const nextEmpty = data.blanks.find((b) => b.id !== targetId && !(next[b.id] ?? "").trim());
    if (nextEmpty) setActiveBlankId(nextEmpty.id);
  }

  function handleCheck() {
    setChecked(true);
    onComplete?.(score, data.blanks.length);
  }

  return (
    <div className="space-y-5">
      {/* Word Bank */}
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Word Bank (Click to insert into selected blank)
          </span>
          <button
            type="button"
            onClick={() => setShowHints((h) => !h)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <HelpCircle className="h-3.5 w-3.5" /> {showHints ? "Hide hints" : "Show hints"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.wordBank.map((word) => {
            const isUsed = usedWords.has(word.trim().toLowerCase());
            return (
              <button
                key={word}
                type="button"
                disabled={checked}
                onClick={() => assignWord(word)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition-all",
                  isUsed
                    ? "border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-800"
                    : "border-indigo-300 bg-white text-indigo-800 shadow-xs hover:-translate-y-0.5 hover:bg-indigo-600 hover:text-white dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200 dark:hover:bg-indigo-500"
                )}
              >
                {word}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentences */}
      <div className="space-y-3">
        {data.blanks.map((b, idx) => {
          const val = values[b.id] ?? "";
          const isCorrect =
            checked && val.trim().toLowerCase() === b.answer.trim().toLowerCase();
          const isWrong = checked && !isCorrect;
          return (
            <div
              key={b.id}
              onClick={() => !checked && setActiveBlankId(b.id)}
              className={cn(
                "rounded-2xl border bg-white p-4 transition-all sm:p-5 dark:bg-slate-900",
                activeBlankId === b.id && !checked
                  ? "border-indigo-400 ring-2 ring-indigo-500/15"
                  : "border-slate-200 dark:border-slate-800",
                isCorrect && "border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/25",
                isWrong && "border-rose-400 bg-rose-50/40 dark:bg-rose-950/25"
              )}
            >
              <p className="text-sm leading-loose text-slate-800 sm:text-base dark:text-slate-100">
                <span className="mr-2 font-mono text-xs font-bold text-slate-400">
                  {idx + 1}.
                </span>
                {b.before}
                <input
                  type="text"
                  disabled={checked}
                  value={val}
                  onFocus={() => setActiveBlankId(b.id)}
                  onChange={(e) => setValues((p) => ({ ...p, [b.id]: e.target.value }))}
                  placeholder="_______"
                  aria-label={`Blank ${idx + 1}`}
                  className={cn(
                    "mx-1 inline-block w-36 rounded-lg border-b-2 bg-slate-100 px-2.5 py-0.5 text-center font-semibold outline-none transition-colors sm:w-40 dark:bg-slate-800",
                    !checked && "border-indigo-400 text-indigo-700 focus:bg-indigo-50 dark:text-indigo-300",
                    isCorrect && "border-emerald-600 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
                    isWrong && "border-rose-600 bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200"
                  )}
                />
                {b.after}
              </p>
              {showHints && b.hint && !checked && (
                <p className="mt-1.5 text-xs text-indigo-600 dark:text-indigo-400">
                  Hint: {b.hint}
                </p>
              )}
              {isWrong && (
                <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Correct word: <span className="underline">{b.answer}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!checked ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setValues({});
                setActiveBlankId(data.blanks[0]?.id ?? "");
              }}
            >
              Clear all
            </Button>
            <Button onClick={handleCheck} disabled={!allFilled}>
              Check Answers
            </Button>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
            <div>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Score: {score} / {data.blanks.length} correct
              </p>
              <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90">
                {data.explanation}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setValues({});
                setChecked(false);
                setActiveBlankId(data.blanks[0]?.id ?? "");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* MATCHING */
function MatchingView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["matching"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const shuffledRight = useMemo(() => deterministicShuffle(data.pairs), [data.pairs]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(data.pairs[0]?.id ?? null);
  // map leftPairId -> chosenRightPairId
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const pairColorIdx = useMemo(() => {
    const map: Record<string, number> = {};
    data.pairs.forEach((p, idx) => {
      map[p.id] = idx % PAIR_COLORS.length;
    });
    return map;
  }, [data.pairs]);

  function handleRightClick(rightId: string) {
    if (checked || !selectedLeftId) return;
    const next: Record<string, string> = {};
    // remove any existing link to same rightId
    Object.entries(matches).forEach(([k, v]) => {
      if (v !== rightId) next[k] = v;
    });
    next[selectedLeftId] = rightId;
    setMatches(next);

    const nextUnmatched = data.pairs.find((p) => p.id !== selectedLeftId && !next[p.id]);
    setSelectedLeftId(nextUnmatched?.id ?? null);
  }

  const allPaired = data.pairs.every((p) => !!matches[p.id]);
  const matchesText = (leftId: string, rightId: string | undefined) => {
    const left = data.pairs.find((p) => p.id === leftId);
    const right = data.pairs.find((p) => p.id === rightId);
    return sameVisibleAnswer(left?.right, right?.right);
  };
  const score = data.pairs.filter((p) => matchesText(p.id, matches[p.id])).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {data.leftHeading}
          </p>
          {data.pairs.map((p, idx) => {
            const isSelected = selectedLeftId === p.id && !checked;
            const isPaired = !!matches[p.id];
            const isCorrect = checked && matchesText(p.id, matches[p.id]);
            const isWrong = checked && !matchesText(p.id, matches[p.id]);
            return (
              <button
                key={p.id}
                type="button"
                disabled={checked}
                onClick={() => setSelectedLeftId(p.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border p-4 text-left text-sm font-bold transition-all",
                  isCorrect
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : isWrong
                      ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                      : isPaired
                        ? PAIR_COLORS[pairColorIdx[p.id]]
                        : isSelected
                          ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/50"
                          : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/10 font-mono text-xs dark:bg-white/15">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {p.left}
                </span>
                {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                {isWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {data.rightHeading}
          </p>
          {shuffledRight.map((r) => {
            const linkedLeftEntry = Object.entries(matches).find(([, v]) => v === r.id);
            const linkedLeftId = linkedLeftEntry?.[0];
            const linkedLeftIdx = linkedLeftId
              ? data.pairs.findIndex((p) => p.id === linkedLeftId)
              : -1;
            const isCorrect = checked && !!linkedLeftId && matchesText(linkedLeftId, r.id);
            const isWrong = checked && (!linkedLeftId || !matchesText(linkedLeftId, r.id));
            return (
              <button
                key={r.id}
                type="button"
                disabled={checked}
                onClick={() => handleRightClick(r.id)}
                className={cn(
                  "flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 text-left text-xs leading-relaxed transition-all sm:text-sm",
                  isCorrect
                    ? "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100"
                    : isWrong
                      ? "border-rose-400 bg-rose-50/60 dark:bg-rose-950/25"
                      : linkedLeftId
                        ? PAIR_COLORS[pairColorIdx[linkedLeftId]]
                        : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
                )}
              >
                <span>{r.right}</span>
                {linkedLeftIdx >= 0 && (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/15 font-mono text-xs font-bold dark:bg-white/20">
                    {String.fromCharCode(65 + linkedLeftIdx)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!checked ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMatches({});
                setSelectedLeftId(data.pairs[0]?.id ?? null);
              }}
            >
              Reset pairs
            </Button>
            <Button
              disabled={!allPaired}
              onClick={() => {
                setChecked(true);
                onComplete?.(score, data.pairs.length);
              }}
            >
              Check Matches ({Object.keys(matches).length}/{data.pairs.length})
            </Button>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
            <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Matched {score} of {data.pairs.length} correctly!
              {score < data.pairs.length && " Try again to aim for 100%."}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setMatches({});
                setChecked(false);
                setSelectedLeftId(data.pairs[0]?.id ?? null);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* DRAG & ARRANGE IN ORDER (Framer Motion Reorder + keyboard/button controls) */
function DragOrderView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["dragOrder"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [items, setItems] = useState<OrderStepItem[]>(() => deterministicShuffle(data.items));
  const [checked, setChecked] = useState(false);

  function moveItem(idx: number, dir: -1 | 1) {
    if (checked) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setItems(copy);
  }

  const score = items.filter((item, idx) => item.correctPosition === idx + 1).length;

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{data.prompt}</p>

      <Reorder.Group
        axis="y"
        values={items}
        onReorder={(newOrder) => {
          if (!checked) setItems(newOrder);
        }}
        className="space-y-2.5"
      >
        {items.map((item, idx) => {
          const isRightSpot = checked && item.correctPosition === idx + 1;
          const isWrongSpot = checked && !isRightSpot;
          return (
            <Reorder.Item
              key={item.id}
              value={item}
              dragListener={!checked}
              className={cn(
                "flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-xs transition-colors select-none dark:bg-slate-900",
                !checked && "cursor-grab border-slate-200 hover:border-indigo-300 active:cursor-grabbing dark:border-slate-800",
                isRightSpot && "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/35",
                isWrongSpot && "border-rose-400 bg-rose-50/50 dark:bg-rose-950/25"
              )}
            >
              <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold",
                  isRightSpot
                    ? "bg-emerald-600 text-white"
                    : isWrongSpot
                      ? "bg-rose-600 text-white"
                      : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                )}
              >
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</p>
                {item.detail && item.detail !== item.label && (
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {item.detail}
                  </p>
                )}
                {isWrongSpot && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                    Belongs at position #{item.correctPosition}
                  </p>
                )}
              </div>
              {!checked && (
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move up"
                    className="cursor-pointer rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move down"
                    className="cursor-pointer rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              {isRightSpot && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!checked ? (
          <>
            <span className="text-xs text-slate-500">
              Tip: Drag handles or use arrow buttons
            </span>
            <Button
              onClick={() => {
                setChecked(true);
                onComplete?.(score, items.length);
              }}
            >
              Check Sequence
            </Button>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
            <div>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                {score === items.length
                  ? `Perfect sequence! ${score}/${items.length} in the right order.`
                  : `${score} of ${items.length} steps in the exact spot.`}
              </p>
              <p className="mt-0.5 text-xs text-emerald-800/90 dark:text-emerald-300/90">
                {data.explanation}
              </p>
            </div>
            <div className="flex gap-2">
              {score < items.length && (
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    setItems([...items].sort((a, b) => a.correctPosition - b.correctPosition))
                  }
                >
                  Show correct order
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setItems(deterministicShuffle(data.items));
                  setChecked(false);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Shuffle & retry
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* SCENARIO DECISION */
function ScenarioDecisionView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["scenarioDecision"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data.options.find((o) => o.id === selectedId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-white p-5 dark:border-indigo-900 dark:from-indigo-950/40 dark:to-slate-900">
        <Badge variant="default" className="mb-2">
          Your Role: {data.role}
        </Badge>
        <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
          {data.scenario}
        </p>
        <p className="mt-3 text-sm font-bold text-indigo-900 dark:text-indigo-200">
          {data.question}
        </p>
      </div>

      <div className="space-y-3">
        {data.options.map((opt) => {
          const isChosen = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSelectedId(opt.id);
                onComplete?.(opt.isBest ? 1 : 0, 1);
              }}
              className={cn(
                "w-full cursor-pointer rounded-2xl border p-4 text-left transition-all sm:p-5",
                !selectedId
                  ? "border-slate-200 bg-white hover:border-indigo-400 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  : isChosen && opt.isBest
                    ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/40"
                    : isChosen && !opt.isBest
                      ? "border-rose-400 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30"
                      : opt.isBest
                        ? "border-emerald-300 bg-white dark:border-emerald-800 dark:bg-slate-900"
                        : "border-slate-200 bg-slate-50/70 opacity-70 dark:border-slate-800 dark:bg-slate-900/50"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                    {opt.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {opt.description}
                  </p>
                </div>
                {selectedId && opt.isBest && (
                  <Badge variant="emerald" className="shrink-0">
                    Best Choice
                  </Badge>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-2xl border p-5 space-y-2",
              selected.isBest
                ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40"
                : "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/35"
            )}
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {selected.feedback}
            </p>
            <p className="text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
              <strong>Likely workplace outcome:</strong> {selected.consequence}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* INTERACTIVE HOTSPOT */
function HotspotView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["hotspot"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [activePinId, setActivePinId] = useState<string>(data.pins[0]?.id ?? "");
  const [visited, setVisited] = useState<Record<string, boolean>>(() =>
    data.pins[0] ? { [data.pins[0].id]: true } : {}
  );

  const activePin = data.pins.find((p) => p.id === activePinId) ?? data.pins[0];
  const visitedCount = data.pins.filter((p) => visited[p.id]).length;

  function clickPin(id: string) {
    setActivePinId(id);
    const next = { ...visited, [id]: true };
    setVisited(next);
    const count = data.pins.filter((p) => next[p.id]).length;
    if (count >= data.pins.length) {
      onComplete?.(data.pins.length, data.pins.length);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          <MapPin className="h-3.5 w-3.5 text-indigo-600" /> {data.sceneTitle}
        </span>
        <Badge variant={visitedCount >= data.pins.length ? "emerald" : "default"} className="font-mono">
          {visitedCount} / {data.pins.length} inspected
        </Badge>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <Image unoptimized width={800} height={450}
          src={data.imageUrl}
          alt={data.imageAlt}
          className="aspect-[3/2] w-full object-cover"
        />
        {data.pins.map((pin, idx) => {
          const isActive = pin.id === activePin?.id;
          const isVisited = !!visited[pin.id];
          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => clickPin(pin.id)}
              style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
              aria-label={`Inspect hotspot ${idx + 1}: ${pin.label}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
            >
              {!isVisited && (
                <span className="animate-hotspot-pulse absolute inset-0 rounded-full bg-indigo-500" />
              )}
              <span
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white font-mono text-xs font-extrabold shadow-lg transition-transform group-hover:scale-110",
                  isActive
                    ? "scale-115 bg-indigo-600 text-white ring-4 ring-indigo-500/35"
                    : isVisited
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 text-white"
                )}
              >
                {isVisited && !isActive ? <Check className="h-4 w-4" /> : idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      {activePin && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activePin.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-800 dark:bg-slate-900"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {activePin.label}
              </h4>
              <Badge variant="amber">{activePin.category}</Badge>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {activePin.description}
            </p>
            <div className="mt-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              <strong className="font-bold">Recommended Control / Action:</strong>{" "}
              {activePin.actionRequired}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

/* CLICK-TO-REVEAL CARDS */
function RevealCardsView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["revealCards"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});

  function toggleReveal(id: string) {
    const next = { ...revealed, [id]: !revealed[id] };
    setRevealed(next);
    const count = data.cards.filter((c) => next[c.id]).length;
    if (count >= data.cards.length) {
      onComplete?.(data.cards.length, data.cards.length);
    }
  }

  return (
    <div className="space-y-3">
      {data.cards.map((card, idx) => {
        const isShown = !!revealed[card.id];
        return (
          <div
            key={card.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fuchsia-100 font-mono text-xs font-bold text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300">
                {idx + 1}
              </span>
              <div className="flex-1 space-y-2.5">
                <p className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {card.prompt}
                </p>
                {card.hint && !isShown && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setHintOpen((p) => ({ ...p, [card.id]: !p[card.id] }))}
                      className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600"
                    >
                      {hintOpen[card.id] ? `Hint: ${card.hint}` : "Need a hint?"}
                    </button>
                  </div>
                )}
                <Button size="sm" variant={isShown ? "outline" : "soft"} onClick={() => toggleReveal(card.id)}>
                  {isShown ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide model answer
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Click to reveal answer
                    </>
                  )}
                </Button>
                <AnimatePresence>
                  {isShown && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm leading-relaxed text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                    >
                      {card.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* QUICK RECAP CHECKLIST */
function QuickRecapView({
  data,
  onComplete,
}: {
  data: NonNullable<ActivityData["quickRecap"]>;
  onComplete?: (score: number, max: number) => void;
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const count = data.items.filter((i) => checked[i.id]).length;

  function toggle(id: string) {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    const done = data.items.filter((i) => next[i.id]).length;
    if (done >= data.items.length) onComplete?.(done, data.items.length);
  }

  return (
    <div className="space-y-3">
      {data.items.map((item) => {
        const isDone = !!checked[item.id];
        return (
          <div
            key={item.id}
            onClick={() => toggle(item.id)}
            className={cn(
              "cursor-pointer rounded-2xl border p-4 transition-all",
              isDone
                ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/35"
                : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                  isDone
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-300 dark:border-slate-600"
                )}
              >
                {isDone && <Check className="h-3.5 w-3.5" />}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.statement}
                </p>
                {isDone && (
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
                    <strong>Verified note:</strong> {item.clarification}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <p className="text-xs font-medium text-slate-500">
        {count} of {data.items.length} checkpoints verified
      </p>
    </div>
  );
}

export function ActivitySection({ data, onComplete }: ActivityProps) {
  const meta = ACTIVITY_SUBTYPE_LABELS[data.subtype] ?? {
    label: "Interactive Activity",
    badge: "Activity",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.instructions}</p>
        <Badge variant="violet">
          <Sparkles className="h-3 w-3" /> {meta.badge}
        </Badge>
      </div>

      {data.subtype === "true-false" && data.trueFalse && (
        <TrueFalseView data={data.trueFalse} onComplete={onComplete} />
      )}
      {data.subtype === "fill-blanks" && data.fillBlanks && (
        <FillBlanksView data={data.fillBlanks} onComplete={onComplete} />
      )}
      {data.subtype === "matching" && data.matching && (
        <MatchingView data={data.matching} onComplete={onComplete} />
      )}
      {data.subtype === "drag-order" && data.dragOrder && (
        <DragOrderView data={data.dragOrder} onComplete={onComplete} />
      )}
      {data.subtype === "scenario-decision" && data.scenarioDecision && (
        <ScenarioDecisionView data={data.scenarioDecision} onComplete={onComplete} />
      )}
      {data.subtype === "hotspot" && data.hotspot && (
        <HotspotView data={data.hotspot} onComplete={onComplete} />
      )}
      {data.subtype === "reveal-cards" && data.revealCards && (
        <RevealCardsView data={data.revealCards} onComplete={onComplete} />
      )}
      {data.subtype === "quick-recap" && data.quickRecap && (
        <QuickRecapView data={data.quickRecap} onComplete={onComplete} />
      )}
    </div>
  );
}
