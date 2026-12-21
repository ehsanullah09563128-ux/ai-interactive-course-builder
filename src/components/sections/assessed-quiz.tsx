"use client";
import { useState } from "react";
import type { QuizData } from "@/types/lesson";
import { Button } from "@/components/ui/button";

type Result = { score: number; total: number };
export function AssessedQuiz({ data, onSubmit }: { data: QuizData; onSubmit: (answers: Record<string, string>) => Promise<Result> }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    setError(""); setBusy(true);
    try { setResult(await onSubmit(answers)); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to submit quiz."); }
    finally { setBusy(false); }
  }
  if (!data.questions.length) return <p>No quiz questions are available. Contact your tutor.</p>;
  return <div className="space-y-5"><p>{data.instructions}</p><p className="text-sm text-slate-600">Answer every question. The server grades the submission; you may retry. This is practice, not a secure examination.</p>
    {data.questions.map((question, index) => <fieldset key={question.id} className="space-y-2 rounded-xl border p-4"><legend className="font-semibold">{index + 1}. {question.prompt}</legend>
      {question.options.map(option => <label key={option.id} className="flex cursor-pointer items-start gap-2 rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><input type="radio" name={`quiz-${question.id}`} checked={answers[question.id] === option.id} onChange={() => setAnswers(a => ({ ...a, [question.id]: option.id }))} /><span>{option.text}</span></label>)}
    </fieldset>)}
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {result && <p role="status" className="font-semibold">Server-graded score: {result.score} / {result.total}</p>}
    <Button disabled={busy || data.questions.some(q => !answers[q.id])} onClick={() => void submit()}>{busy ? "Submitting…" : "Submit quiz"}</Button>
  </div>;
}
