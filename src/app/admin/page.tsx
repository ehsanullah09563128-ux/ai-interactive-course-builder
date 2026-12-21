"use client";
import { useCallback, useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";

type Person = { id: string; name: string; email: string; role: string; active: boolean };
type Course = { id: string; title: string; tutorId: string };
type Data = { people: Person[]; courses: Course[]; lessons: { id: string; unitTitle: string; authorId: string | null; courseId: string | null }[]; enrollments: { courseId: string; learnerId: string }[]; invitations: { id: string; email: string; role: string; usedAt: string | null; revokedAt: string | null; expiresAt: string }[] };
const field = "w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-900";
const button = "rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
export default function AdminPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [email, setEmail] = useState(""); const [role, setRole] = useState("learner");
  const [title, setTitle] = useState(""); const [tutor, setTutor] = useState("");
  const [course, setCourse] = useState(""); const [learner, setLearner] = useState(""); const [lesson, setLesson] = useState("");
  const load = useCallback(async () => {
    try { const res = await fetch("/api/admin", { cache: "no-store" }); const body = await res.json(); if (!res.ok) throw new Error(body.error); setData(body); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to load administration."); }
  }, []);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin", { cache: "no-store" }).then(async res => {
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      if (!cancelled) setData(body);
    }).catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : "Unable to load administration."); });
    return () => { cancelled = true; };
  }, []);
  async function send(payload: object) {
    setBusy(true); setError(""); setMessage("");
    if ((payload as { action?: string }).action === "invite") setCode("");
    try { const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const body = await res.json(); if (!res.ok) throw new Error(body.error); if (body.invitationCode) setCode(body.invitationCode); setMessage("Saved successfully."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  }
  const tutors = data?.people.filter(p => p.role === "tutor" && p.active) ?? [];
  const learners = data?.people.filter(p => p.role === "learner" && p.active) ?? [];
  const selectedCourse = data?.courses.find(c => c.id === course);
  return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar/><main className="mx-auto max-w-5xl space-y-6 px-5 py-10 text-slate-900 dark:text-slate-100">
    <h1 className="text-3xl font-bold">Administration</h1><p>Manage invitations, accounts and access to private courses.</p>
    {error && <p role="alert" className="rounded-lg bg-rose-100 p-3 text-rose-900">{error}</p>}{message && <p role="status" className="rounded-lg bg-emerald-100 p-3 text-emerald-900">{message}</p>}
    {data && <>
      <section className="space-y-3 rounded-xl border p-5"><h2 className="text-xl font-bold">Invite a person</h2><p className="text-sm">Send the code securely to the invited person. It is shown only once and expires after seven days.</p>
      <form className="grid gap-3 sm:grid-cols-3" onSubmit={e => { e.preventDefault(); void send({ action: "invite", email, role }); }}><input className={field} type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" aria-label="Invitation email"/><select className={field} value={role} onChange={e => setRole(e.target.value)} aria-label="Invited role"><option value="learner">Learner</option><option value="tutor">Tutor</option></select><button className={button} disabled={busy}>Create invitation</button></form>
      {code && <div className="break-all rounded bg-amber-100 p-3 text-sm text-slate-900"><strong>Copy now:</strong> {code}</div>}
      {data.invitations.map(i => <div key={i.id} className="flex flex-wrap items-center gap-3 text-sm"><span>{i.email} · {i.role} · {i.usedAt ? "Used" : i.revokedAt ? "Revoked" : new Date(i.expiresAt) < new Date() ? "Expired" : "Pending"}</span>{!i.usedAt && !i.revokedAt && <button className="underline" disabled={busy} onClick={() => void send({ action: "revoke", invitationId: i.id })}>Revoke</button>}</div>)}
      </section>
      <section className="space-y-3 rounded-xl border p-5"><h2 className="text-xl font-bold">Accounts</h2>{data.people.map(p => <div key={p.id} className="flex flex-wrap items-center gap-3 border-b py-2 text-sm"><span className="min-w-48 flex-1">{p.name} · {p.email}</span><span>{p.role} · {p.active ? "Active" : "Suspended"}</span>{p.role !== "admin" && <><button className="underline" disabled={busy} onClick={() => void send({ action: "account", userId: p.id, role: p.role, active: !p.active })}>{p.active ? "Suspend" : "Activate"}</button><button className="underline" disabled={busy} onClick={() => { if (confirm(`Change ${p.name}'s role?`)) void send({ action: "account", userId: p.id, role: p.role === "tutor" ? "learner" : "tutor", active: p.active }); }}>Make {p.role === "tutor" ? "learner" : "tutor"}</button></>}</div>)}</section>
      <section className="space-y-3 rounded-xl border p-5"><h2 className="text-xl font-bold">Create course</h2><form className="grid gap-3 sm:grid-cols-3" onSubmit={e => { e.preventDefault(); void send({ action: "course", title, tutorId: tutor }); }}><input className={field} required value={title} onChange={e => setTitle(e.target.value)} placeholder="Course title" aria-label="Course title"/><select className={field} required value={tutor} onChange={e => setTutor(e.target.value)} aria-label="Course tutor"><option value="">Select tutor</option>{tutors.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button className={button} disabled={busy}>Create course</button></form></section>
      <section className="space-y-3 rounded-xl border p-5"><h2 className="text-xl font-bold">Assign lessons and learners</h2><select className={field} value={course} onChange={e => setCourse(e.target.value)} aria-label="Course"><option value="">Select course</option>{data.courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      {selectedCourse && <><form className="flex gap-3" onSubmit={e => { e.preventDefault(); void send({ action: "assignLesson", courseId: course, lessonId: lesson }); }}><select className={field} required value={lesson} onChange={e => setLesson(e.target.value)} aria-label="Lesson"><option value="">Select tutor&apos;s lesson</option>{data.lessons.filter(l => l.authorId === selectedCourse.tutorId).map(l => <option key={l.id} value={l.id}>{l.unitTitle}{l.courseId === course ? " (assigned)" : ""}</option>)}</select><button className={button} disabled={busy}>Assign</button></form>
      <form className="flex gap-3" onSubmit={e => { e.preventDefault(); void send({ action: "enroll", courseId: course, learnerId: learner, enrolled: true }); }}><select className={field} required value={learner} onChange={e => setLearner(e.target.value)} aria-label="Learner"><option value="">Select learner</option>{learners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button className={button} disabled={busy}>Enrol</button></form>
      {data.enrollments.filter(e => e.courseId === course).map(e => <div key={e.learnerId} className="flex gap-3 text-sm"><span>{data.people.find(p => p.id === e.learnerId)?.name ?? "Learner"}</span><button className="underline" disabled={busy} onClick={() => void send({ action: "enroll", courseId: course, learnerId: e.learnerId, enrolled: false })}>Remove</button></div>)}</>}
      </section>
    </>}
  </main></div>;
}
