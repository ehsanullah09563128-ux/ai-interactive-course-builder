"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  PenLine,
  RotateCcw,
  Save,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  KnowledgeCheckData,
  QuizData,
  QuizQuestion,
  ReflectionData,
} from "@/types/lesson";
import { cn, countWords } from "@/lib/utils";
import { allQuestionsChecked } from "@/lib/practice-validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

function QuestionCard({
  question,
  selectedOptionId,
  checked,
  onSelect,
  onCheck,
}: {
  question: QuizQuestion;
  selectedOptionId: string | null;
  checked: boolean;
  onSelect: (optionId: string) => void;
  onCheck: () => void;
}) {
  // Older lessons may contain duplicate text with conflicting correctness.
  // Prefer the correct option and never present indistinguishable choices.
  const correctTexts = new Set(question.options.filter((o) => o.isCorrect).map((o) => o.text.trim().toLowerCase()));
  const seen = new Set<string>();
  const options = question.options.filter((o) => {
    const text = o.text.trim().toLowerCase();
    if (seen.has(text) || (!o.isCorrect && correctTexts.has(text))) return false;
    seen.add(text);
    return true;
  });
  const selectedOpt = options.find((o) => o.id === selectedOptionId);
  const isCorrect = !!selectedOpt?.isCorrect;
  const distractors = options.filter((o) => !o.isCorrect);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {question.difficulty && (
          <Badge
            variant={
              question.difficulty === "evaluation"
                ? "violet"
                : question.difficulty === "applied"
                  ? "amber"
                  : "default"
            }
            className="uppercase text-[10px] tracking-wider"
          >
            {question.difficulty}
          </Badge>
        )}
        {question.sourceReference && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Source: {question.sourceReference}
          </span>
        )}
      </div>

      <h4 className="font-display text-lg leading-snug font-bold text-slate-900 sm:text-xl dark:text-white">
        {question.prompt}
      </h4>

      <div className="space-y-2.5">
        {options.map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          const letter = String.fromCharCode(65 + idx);
          return (
            <button
              key={opt.id}
              type="button"
              disabled={checked}
              onClick={() => onSelect(opt.id)}
              className={cn(
                "flex w-full cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left text-sm leading-relaxed transition-all disabled:cursor-default sm:text-base",
                !checked
                  ? isSelected
                    ? "border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/60"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                  : opt.isCorrect
                    ? "border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100"
                    : isSelected
                      ? "border-rose-500 bg-rose-50/80 text-rose-950 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100"
                      : "border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold",
                  !checked
                    ? isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    : opt.isCorrect
                      ? "bg-emerald-600 text-white"
                      : isSelected
                        ? "bg-rose-600 text-white"
                        : "bg-slate-200 text-slate-500 dark:bg-slate-800"
                )}
              >
                {checked && opt.isCorrect ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  letter
                )}
              </span>
              <span className="flex-1 font-medium">{opt.text}</span>
              {checked && opt.isCorrect && (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              {checked && isSelected && !opt.isCorrect && (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {!checked && (
        <div className="flex justify-end pt-1">
          <Button disabled={!selectedOptionId} onClick={onCheck}>
            Check Answer
          </Button>
        </div>
      )}

      {/* Detailed explanation + WHY OTHER ANSWERS ARE INCORRECT */}
      <AnimatePresence>
        {checked && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 pt-1"
          >
            <div
              className={cn(
                "rounded-2xl border p-4 sm:p-5",
                isCorrect
                  ? "border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/40"
                  : "border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/35"
              )}
            >
              <div className="mb-1.5 flex items-center gap-2 text-sm font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-900 dark:text-emerald-200">
                      Correct! Well done.
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" />
                    <span className="text-rose-900 dark:text-rose-200">
                      Not quite — inspect the explanation below.
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                {question.explanation}
              </p>
            </div>

            {distractors.some((d) => d.whyIncorrect) && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
                  Why the other answers are incorrect
                </p>
                <ul className="space-y-2">
                  {distractors.map((d) => (
                    <li
                      key={d.id}
                      className="rounded-xl bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-2xs dark:bg-slate-800/80 dark:text-slate-300"
                    >
                      <span className="font-semibold text-rose-700 dark:text-rose-400">
                        ✕ {d.text.length > 85 ? `${d.text.slice(0, 82)}…` : d.text}:
                      </span>{" "}
                      {d.whyIncorrect ||
                        "This option contradicts or omits key details from the tutor's lecture."}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* KNOWLEDGE CHECK */
export function KnowledgeCheckSection({
  data,
  onComplete,
}: {
  data: KnowledgeCheckData;
  onComplete?: (score: number, maxScore: number) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">{data.instructions}</p>
      <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-emerald-900/70 dark:bg-slate-900">
        <QuestionCard
          question={data.question}
          selectedOptionId={selected}
          checked={checked}
          onSelect={setSelected}
          onCheck={() => {
            setChecked(true);
            const ok = data.question.options.find((o) => o.id === selected)?.isCorrect;
            onComplete?.(ok ? 1 : 0, 1);
          }}
        />
        {checked && (
          <div className="mt-4 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelected(null);
                setChecked(false);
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

/* FULL CRITERION QUIZ */
export function QuizSection({
  data,
  onComplete,
}: {
  data: QuizData;
  onComplete?: (score: number, maxScore: number) => void;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);

  const total = data.questions.length;
  if (total === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        No quiz questions yet. Click Regenerate Quiz in the Studio editor.
      </p>
    );
  }

  const current = data.questions[Math.min(qIdx, total - 1)];
  const allChecked = allQuestionsChecked(data.questions.map((q) => q.id), checkedMap);
  const score = data.questions.filter((q) => {
    const sel = selections[q.id];
    return q.options.find((o) => o.id === sel)?.isCorrect;
  }).length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= (data.passingPercent || 70);

  function handleCheckCurrent() {
    const nextChecked = { ...checkedMap, [current.id]: true };
    setCheckedMap(nextChecked);
    const allDone = data.questions.every((q) => nextChecked[q.id]);
    if (allDone) {
      const nextScore = data.questions.filter((q) => {
        const sel = selections[q.id];
        return q.options.find((o) => o.id === sel)?.isCorrect;
      }).length;
      onComplete?.(nextScore, total);
    }
  }

  function resetQuiz() {
    setQIdx(0);
    setSelections({});
    setCheckedMap({});
    setFinished(false);
  }

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-6 text-center shadow-sm sm:p-8 dark:border-indigo-800 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/40"
      >
        <div
          className={cn(
            "mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-md",
            passed
              ? "bg-emerald-600 text-white shadow-emerald-600/25"
              : "bg-amber-500 text-white shadow-amber-500/25"
          )}
        >
          <Award className="h-8 w-8" />
        </div>
        <Badge variant={passed ? "emerald" : "amber"} className="mb-2">
          {passed ? "Criterion Target Met" : "Review Recommended"}
        </Badge>
        <h4 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          You scored {score} out of {total} ({percent}%)
        </h4>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
          {passed
            ? `Brilliant work — you exceeded the ${data.passingPercent || 70}% mastery benchmark grounded in your tutor's lecture.`
            : `Target score is ${data.passingPercent || 70}%. Review the distractor explanations or retake the quiz anytime.`}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="outline" onClick={() => setFinished(false)}>
            Review Questions
          </Button>
          <Button variant="soft" onClick={resetQuiz}>
            <RotateCcw className="h-4 w-4" /> Retake Quiz
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.instructions}</p>
        <Badge variant="violet" className="font-mono">
          Question {qIdx + 1} / {total}
        </Badge>
      </div>

      {/* Question progress pills */}
      <div className="flex items-center gap-1.5">
        {data.questions.map((q, idx) => {
          const isChecked = !!checkedMap[q.id];
          const isRight =
            isChecked && q.options.find((o) => o.id === selections[q.id])?.isCorrect;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setQIdx(idx)}
              aria-label={`Jump to question ${idx + 1}`}
              className={cn(
                "h-2.5 flex-1 cursor-pointer rounded-full transition-all",
                isChecked
                  ? isRight
                    ? "bg-emerald-500"
                    : "bg-rose-500"
                  : idx === qIdx
                    ? "bg-indigo-600 dark:bg-indigo-400"
                    : "bg-slate-200 dark:bg-slate-700"
              )}
            />
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <QuestionCard
          question={current}
          selectedOptionId={selections[current.id] ?? null}
          checked={!!checkedMap[current.id]}
          onSelect={(optId) => setSelections((p) => ({ ...p, [current.id]: optId }))}
          onCheck={handleCheckCurrent}
        />

        {checkedMap[current.id] && (
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-500">
              Current score: {score}/{Object.keys(checkedMap).length}
            </span>
            {qIdx < total - 1 ? (
              <Button size="sm" onClick={() => setQIdx((i) => i + 1)}>
                Next Question <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                variant="emerald"
                disabled={!allChecked}
                onClick={() => {
                  if (!allChecked) return;
                  onComplete?.(score, total);
                  setFinished(true);
                }}
              >
                <Sparkles className="h-4 w-4" /> View Quiz Results
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* REFLECTION */
export function ReflectionSection({
  data,
  initialValue = "",
  onSave,
}: {
  data: ReflectionData;
  initialValue?: string;
  onSave?: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState(initialValue);
  const [savedNotice, setSavedNotice] = useState(false);
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});

  const words = countWords(text);
  const suggested = data.minWordsSuggested ?? 30;

  async function handleSave() {
    setSavedNotice(false);
    if (!onSave || !(await onSave(text))) return;
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/80 to-white p-5 sm:p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
          <PenLine className="h-4 w-4" /> Active Reflection Prompt
        </div>
        <p className="font-display text-base leading-relaxed font-bold text-slate-900 sm:text-lg dark:text-white">
          {data.prompt}
        </p>
        {data.guidingQuestions.length > 0 && (
          <ul className="mt-3.5 space-y-1.5 border-t border-teal-200/60 pt-3 dark:border-teal-900">
            {data.guidingQuestions.map((gq, i) => (
              <li key={i} className="text-xs leading-relaxed text-teal-900/90 sm:text-sm dark:text-teal-200">
                • {gq}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            if (text.trim().length > 0) onSave?.(text);
          }}
          placeholder={data.placeholder}
          className="min-h-[150px] text-sm sm:text-base"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              "font-mono text-xs font-medium",
              words >= suggested
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-slate-500"
            )}
          >
            {words} words {words >= suggested ? "✓ Great depth" : `(suggested: ~${suggested}+)`}
          </span>
          <Button
            size="sm"
            variant={savedNotice ? "emerald" : "default"}
            onClick={handleSave}
            disabled={text.trim().length === 0}
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" /> Saved to journal!
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" /> Save reflection
              </>
            )}
          </Button>
        </div>
      </div>

      {data.strongResponseChecklist.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Self-Check: What a Strong Qualification Reflection Includes
          </p>
          <div className="space-y-2">
            {data.strongResponseChecklist.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCheckedRubric((p) => ({ ...p, [idx]: !p[idx] }))}
                className="flex w-full cursor-pointer items-center gap-2.5 text-left text-xs text-slate-700 sm:text-sm dark:text-slate-300"
              >
                <span
                  className={cn(
                    "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border",
                    checkedRubric[idx]
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                  )}
                >
                  {checkedRubric[idx] && <Check className="h-3 w-3" />}
                </span>
                <span className={cn(checkedRubric[idx] && "line-through opacity-70")}>{item}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
