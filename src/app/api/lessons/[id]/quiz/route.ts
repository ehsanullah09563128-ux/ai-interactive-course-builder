import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessons, quizSubmissions } from "@/db/schema";
import { getAuthenticatedUser, getEnrolledCourseIds } from "@/lib/authorization";
import { canListLesson } from "@/lib/lesson-access";
import { gradeQuiz } from "@/lib/quiz-assessment";

export const dynamic = "force-dynamic";
const input = z.object({ sectionId: z.string().min(1).max(100), answers: z.record(z.string().min(1).max(100), z.string().min(1).max(100)) }).strict();
const headers = { "Cache-Control": "no-store" };
async function authorize(id: string) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "learner") return null;
  if (!z.string().uuid().safeParse(id).success) return null;
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
  if (!lesson || !canListLesson(lesson, user, await getEnrolledCourseIds(user))) return null;
  return { user, lesson };
}
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await authorize(id);
  if (!access) return NextResponse.json({ error: "Lesson not found." }, { status: 404, headers });
  const submissions = await db.select({ sectionId: quizSubmissions.sectionId, score: quizSubmissions.score, total: quizSubmissions.total, submittedAt: quizSubmissions.submittedAt }).from(quizSubmissions).where(and(eq(quizSubmissions.lessonId, id), eq(quizSubmissions.learnerId, access.user.id), eq(quizSubmissions.lessonUpdatedAt, access.lesson.updatedAt))).orderBy(desc(quizSubmissions.submittedAt)).limit(100);
  return NextResponse.json({ submissions }, { headers });
}
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const access = await authorize(id);
    if (!access) return NextResponse.json({ error: "Lesson not found." }, { status: 404, headers });
    const parsed = input.safeParse(await req.json());
    if (!parsed.success || Object.keys(parsed.data.answers).length > 200) return NextResponse.json({ error: "Invalid quiz submission." }, { status: 400, headers });
    const section = access.lesson.sectionsJson.find(s => s.id === parsed.data.sectionId && s.type === "quiz");
    if (!section || section.type !== "quiz") return NextResponse.json({ error: "Quiz not found." }, { status: 404, headers });
    const grade = gradeQuiz(section.data.questions, parsed.data.answers);
    if (!grade) return NextResponse.json({ error: "Answer every question using current quiz options." }, { status: 400, headers });
    const contentHash = createHash("sha256").update(JSON.stringify(section.data.questions)).digest("hex");
    const [submission] = await db.insert(quizSubmissions).values({ lessonId: id, learnerId: access.user.id, sectionId: section.id, ...grade, contentHash, lessonUpdatedAt: access.lesson.updatedAt }).returning({ score: quizSubmissions.score, total: quizSubmissions.total, sectionId: quizSubmissions.sectionId, submittedAt: quizSubmissions.submittedAt });
    return NextResponse.json({ submission }, { status: 201, headers });
  } catch (error) {
    console.error("Quiz submission failed", error);
    return NextResponse.json({ error: "Unable to submit quiz." }, { status: 500, headers });
  }
}
