import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { latestQuizResults } from "@/lib/quiz-results";
import { canListLesson } from "@/lib/lesson-access";
import { getAuthenticatedUser, getEnrolledCourseIds } from "@/lib/authorization";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { LEARNER_COOKIE, learnerCookieOptions, resolveLearnerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const session = await resolveLearnerSession();
    const user = await getAuthenticatedUser();
    const rowsForAccess = await db.select().from(lessons).orderBy(desc(lessons.updatedAt));
    const enrolled = await getEnrolledCourseIds(user);
    const allLessons = rowsForAccess.filter((lesson) => canListLesson(lesson, user, enrolled));
    const rows = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.sessionKey, session.sessionKey));

    const map = new Map(rows.map((r) => [r.lessonId, r]));
    const graded = await latestQuizResults(user?.role === "learner" ? user.id : undefined, allLessons);

    const items = allLessons.map((lesson) => {
      const p = map.get(lesson.id);
      const quiz = graded.get(lesson.id);
      const totalSections = lesson.sectionsJson.length;
      const totalActivities = lesson.sectionsJson.filter((s) => s.isAiGenerated).length;
      const completedActivities = p
        ? Object.values(p.activityResults || {}).filter((a) => a.completed).length
        : 0;
      const masteredFlashcards = p
        ? Object.values(p.flashcardMastery || {}).filter((v) => v === "got-it").length
        : 0;

      const reflectionEntries = p
        ? Object.entries(p.reflections || {})
            .filter(([, text]) => text && text.trim().length > 0)
            .map(([sectionId, text]) => {
              const sec = lesson.sectionsJson.find((s) => s.id === sectionId);
              return {
                lessonId: lesson.id,
                lessonSlug: lesson.slug,
                unitCode: lesson.unitCode,
                unitTitle: lesson.unitTitle,
                assessmentCriterion: lesson.assessmentCriterion,
                sectionId,
                sectionTitle: sec?.title ?? "Reflection",
                text,
                updatedAt: p.updatedAt,
              };
            })
        : [];

      return {
        lesson: {
          id: lesson.id,
          slug: lesson.slug,
          qualificationTitle: lesson.qualificationTitle,
          levelBadge: lesson.levelBadge,
          unitCode: lesson.unitCode,
          unitTitle: lesson.unitTitle,
          assessmentCriterion: lesson.assessmentCriterion,
          coverImage: lesson.coverImage,
          estimatedMinutes: lesson.estimatedMinutes,
          totalSections,
          totalActivities,
          status: lesson.status,
          fidelityScore: lesson.fidelityScore,
        },
        progress: p
          ? {
              completedSectionIds: p.completedSectionIds,
              completedSections: p.completedSectionIds.length,
              unlockedIndex: p.unlockedIndex,
              currentSectionIndex: p.currentSectionIndex,
              completedActivities,
              quizScore: quiz?.score ?? 0,
              quizTotal: quiz?.total ?? 0,
              completionPercent: p.completionPercent,
              isCompleted: p.isCompleted,
              masteredFlashcards,
              timeSpentSeconds: p.timeSpentSeconds,
              updatedAt: p.updatedAt,
            }
          : {
              completedSectionIds: [],
              completedSections: 0,
              unlockedIndex: 0,
              currentSectionIndex: 0,
              completedActivities: 0,
              quizScore: quiz?.score ?? 0,
              quizTotal: quiz?.total ?? 0,
              completionPercent: 0,
              isCompleted: false,
              masteredFlashcards: 0,
              timeSpentSeconds: 0,
              updatedAt: null,
            },
        reflectionEntries,
      };
    });

    const totalLessons = allLessons.length;
    const completedLessons = items.filter((i) => i.progress.isCompleted).length;
    const inProgressLessons = items.filter(
      (i) => !i.progress.isCompleted && i.progress.completedSections > 0
    ).length;
    const completedActivities = items.reduce((s, i) => s + i.progress.completedActivities, 0);
    const totalActivities = items.reduce((s, i) => s + i.lesson.totalActivities, 0);
    const totalQuizScore = items.reduce((s, i) => s + i.progress.quizScore, 0);
    const totalQuizTotal = items.reduce((s, i) => s + i.progress.quizTotal, 0);
    const masteredFlashcards = items.reduce((s, i) => s + i.progress.masteredFlashcards, 0);
    const overallProgressPercent =
      totalLessons > 0
        ? Math.round(
            items.reduce((s, i) => s + i.progress.completionPercent, 0) / totalLessons
          )
        : 0;

    const allReflections = items.flatMap((i) => i.reflectionEntries);

    const res = NextResponse.json({
      stats: {
        totalLessons,
        completedLessons,
        inProgressLessons,
        completedActivities,
        totalActivities,
        quizScore: totalQuizScore,
        quizTotal: totalQuizTotal,
        quizAveragePercent:
          totalQuizTotal > 0 ? Math.round((totalQuizScore / totalQuizTotal) * 100) : null,
        masteredFlashcards,
        overallProgressPercent,
      },
      items,
      reflections: allReflections,
    });

    if (session.shouldSetCookie) {
      res.cookies.set(LEARNER_COOKIE, session.shouldSetCookie, learnerCookieOptions());
    }
    return res;
  } catch (error) {
    console.error("GET /api/progress error:", error);
    return NextResponse.json({ error: "Failed to load progress." }, { status: 500 });
  }
}
