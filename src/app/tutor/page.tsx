"use client";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
type Row = { course: string; learner: string; lesson: string; completionPercent: number | null; quizScore: number | null; quizTotal: number | null };
export default function TutorReport() {
  const [rows, setRows] = useState<Row[]>([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/tutor/report", { cache: "no-store" }).then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error); setRows(data.rows); }).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  return <><Navbar/><main className="mx-auto max-w-5xl space-y-5 p-6"><h1 className="text-2xl font-bold">Learner progress</h1><p className="text-sm">Only learners currently enrolled in your courses are shown. Completion is self-reported. Quiz scores are server-graded practice, not certification.</p>{error && <p role="alert">{error}</p>}{loading ? <p>Loading…</p> : rows.length === 0 ? <p>No assigned learners and published lessons yet.</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Course</th><th>Learner</th><th>Lesson</th><th>Progress</th><th>Latest graded quiz</th></tr></thead><tbody>{rows.map((r,i) => <tr key={i} className="border-t"><td className="p-2">{r.course}</td><td>{r.learner}</td><td>{r.lesson}</td><td>{r.completionPercent ?? 0}%</td><td>{r.quizTotal ? `${r.quizScore}/${r.quizTotal}` : "Not attempted"}</td></tr>)}</tbody></table></div>}</main></>;
}
