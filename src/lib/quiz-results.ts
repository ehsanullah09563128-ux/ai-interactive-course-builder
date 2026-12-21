import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { quizSubmissions } from "@/db/schema";

/** Latest server-graded score for each accessible, unchanged lesson version. */
export async function latestQuizResults(userId: string | undefined, lessons: { id: string; updatedAt: Date }[]) {
  const latest = new Map<string, { score: number; total: number }>();
  if (!userId || !lessons.length) return latest;
  const versions = new Map(lessons.map(lesson => [lesson.id, lesson.updatedAt.getTime()]));
  const results = await db.select({ lessonId: quizSubmissions.lessonId, lessonUpdatedAt: quizSubmissions.lessonUpdatedAt, score: quizSubmissions.score, total: quizSubmissions.total }).from(quizSubmissions).where(eq(quizSubmissions.learnerId, userId)).orderBy(desc(quizSubmissions.submittedAt), desc(quizSubmissions.id));
  for (const result of results) {
    if (!latest.has(result.lessonId) && versions.get(result.lessonId) === result.lessonUpdatedAt.getTime()) latest.set(result.lessonId, { score: result.score, total: result.total });
  }
  return latest;
}
