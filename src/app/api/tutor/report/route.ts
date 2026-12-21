import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { courses, enrollments, lessons, lessonProgress, users } from "@/db/schema";
import { requireTutor } from "@/lib/authorization";
export const dynamic = "force-dynamic";
export async function GET() {
  const auth = await requireTutor();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    // Both course ownership and current enrolment are required. Only report the
    // learner's own account progress; guest and other tutor data cannot join.
    const rows = await db.select({ course: courses.title, learner: users.name, lesson: lessons.unitTitle, completionPercent: lessonProgress.completionPercent, quizScore: sql<number | null>`(SELECT score FROM quiz_submissions WHERE quiz_submissions.lesson_id = ${lessons.id} AND quiz_submissions.learner_id = ${users.id} AND quiz_submissions.lesson_updated_at = date_trunc('milliseconds', ${lessons.updatedAt}) ORDER BY submitted_at DESC, id DESC LIMIT 1)`, quizTotal: sql<number | null>`(SELECT total FROM quiz_submissions WHERE quiz_submissions.lesson_id = ${lessons.id} AND quiz_submissions.learner_id = ${users.id} AND quiz_submissions.lesson_updated_at = date_trunc('milliseconds', ${lessons.updatedAt}) ORDER BY submitted_at DESC, id DESC LIMIT 1)`, updatedAt: lessonProgress.updatedAt })
      .from(courses)
      .innerJoin(enrollments, eq(enrollments.courseId, courses.id))
      .innerJoin(users, and(eq(users.id, enrollments.learnerId), eq(users.role, "learner"), eq(users.active, true)))
      .innerJoin(lessons, and(eq(lessons.courseId, courses.id), eq(lessons.authorId, courses.tutorId), eq(lessons.status, "published")))
      .leftJoin(lessonProgress, and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.userId, users.id)))
      .where(eq(courses.tutorId, auth.user.id));
    return NextResponse.json({ rows }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Unable to load report." }, { status: 500 }); }
}
