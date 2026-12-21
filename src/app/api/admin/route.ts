import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { users, courses, enrollments, invitations, auditEvents, lessons } from "@/db/schema";
import { requireAdmin } from "@/lib/authorization";

export const dynamic = "force-dynamic";
class AdminInputError extends Error {}
const id = z.string().uuid();
const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("invite"), email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), role: z.enum(["tutor", "learner"]) }),
  z.object({ action: z.literal("revoke"), invitationId: id }),
  z.object({ action: z.literal("account"), userId: id, active: z.boolean(), role: z.enum(["tutor", "learner"]) }),
  z.object({ action: z.literal("course"), title: z.string().trim().min(2).max(160), tutorId: id }),
  z.object({ action: z.literal("enroll"), courseId: id, learnerId: id, enrolled: z.boolean() }),
  z.object({ action: z.literal("assignLesson"), courseId: id, lessonId: id }),
]);
export async function GET() {
  const auth = await requireAdmin(); if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const people = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active }).from(users);
    const allCourses = await db.select().from(courses);
    const allEnrollments = await db.select().from(enrollments);
    const allLessons = await db.select({ id: lessons.id, unitTitle: lessons.unitTitle, authorId: lessons.authorId, courseId: lessons.courseId, status: lessons.status }).from(lessons);
    const pending = await db.select({ id: invitations.id, email: invitations.email, role: invitations.role, expiresAt: invitations.expiresAt, usedAt: invitations.usedAt, revokedAt: invitations.revokedAt }).from(invitations);
    return NextResponse.json({ people, courses: allCourses, enrollments: allEnrollments, lessons: allLessons, invitations: pending }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { console.error("Unable to load administration", error); return NextResponse.json({ error: "Unable to load administration." }, { status: 500 }); }
}
export async function POST(req: Request) {
  const auth = await requireAdmin(); if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const parsed = requestSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const data = parsed.data;
    let token: string | undefined;
    await db.transaction(async tx => {
      let target: string = "";
      if (data.action === "invite") {
        const [existing] = await tx.select({ id: users.id }).from(users).where(eq(users.email, data.email));
        if (existing) throw new AdminInputError("Account already exists.");
        token = randomBytes(32).toString("hex");
        const [invite] = await tx.insert(invitations).values({ email: data.email, role: data.role, tokenHash: createHash("sha256").update(token).digest("hex"), createdBy: auth.user!.id, expiresAt: new Date(Date.now() + 7 * 86400000) }).returning({ id: invitations.id });
        target = invite.id;
      } else if (data.action === "revoke") {
        const [updated] = await tx.update(invitations).set({ revokedAt: new Date() }).where(eq(invitations.id, data.invitationId)).returning({ id: invitations.id });
        if (!updated) throw new AdminInputError("Invitation not found."); target = updated.id;
      } else if (data.action === "account") {
        const [existing] = await tx.select().from(users).where(eq(users.id, data.userId));
        if (!existing || existing.role === "admin") throw new AdminInputError("Cannot change this account.");
        // Do not silently transfer ownership or leave a tutor's courses unmanaged.
        if (existing.role !== data.role) {
          const [owned] = await tx.select({ id: courses.id }).from(courses).where(eq(courses.tutorId, existing.id)).limit(1);
          const [authored] = await tx.select({ id: lessons.id }).from(lessons).where(eq(lessons.authorId, existing.id)).limit(1);
          if (authored && data.role !== "tutor") throw new AdminInputError("Tutors with lessons cannot currently change roles.");
          if (owned) throw new AdminInputError("Tutors with courses cannot currently change roles.");
          await tx.delete(enrollments).where(eq(enrollments.learnerId, existing.id));
        }
        await tx.update(users).set({ role: data.role, active: data.active }).where(eq(users.id, data.userId)); target = data.userId;
      } else if (data.action === "course") {
        const [tutor] = await tx.select().from(users).where(and(eq(users.id, data.tutorId), eq(users.role, "tutor"), eq(users.active, true)));
        if (!tutor) throw new AdminInputError("Select an active tutor.");
        const [course] = await tx.insert(courses).values({ title: data.title, tutorId: tutor.id }).returning(); target = course.id;
      } else if (data.action === "enroll") {
        const [learner] = await tx.select().from(users).where(and(eq(users.id, data.learnerId), eq(users.role, "learner"), eq(users.active, true)));
        const [course] = await tx.select().from(courses).where(eq(courses.id, data.courseId));
        if (!learner || !course) throw new AdminInputError("Select an active learner and valid course.");
        if (data.enrolled) await tx.insert(enrollments).values({ courseId: data.courseId, learnerId: data.learnerId }).onConflictDoNothing();
        else await tx.delete(enrollments).where(and(eq(enrollments.courseId, data.courseId), eq(enrollments.learnerId, data.learnerId)));
        target = `${data.courseId}:${data.learnerId}`;
      } else {
        const [course] = await tx.select().from(courses).where(eq(courses.id, data.courseId));
        const [lesson] = await tx.select().from(lessons).where(eq(lessons.id, data.lessonId));
        if (!course || !lesson || lesson.authorId !== course.tutorId) throw new AdminInputError("Lesson must belong to the assigned tutor.");
        await tx.update(lessons).set({ courseId: course.id }).where(eq(lessons.id, lesson.id)); target = lesson.id;
      }
      await tx.insert(auditEvents).values({ actorId: auth.user!.id, action: `admin.${data.action}`, target });
    });
    return NextResponse.json({ ok: true, ...(token ? { invitationCode: token } : {}) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AdminInputError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Admin action failed", error);
    return NextResponse.json({ error: "Unable to perform action." }, { status: 500 });
  }
}
