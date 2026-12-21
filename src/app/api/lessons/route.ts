
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  LEARNER_COOKIE,
  learnerCookieOptions,
  resolveLearnerSession,
} from "@/lib/auth";
import { latestQuizResults } from "@/lib/quiz-results";
import { redactQuizAnswers } from "@/lib/quiz-assessment";
import { canListLesson } from "@/lib/lesson-access";
import { getAuthenticatedUser, getEnrolledCourseIds } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const level = (searchParams.get("level") ?? "").trim();
    const status = (searchParams.get("status") ?? "").trim();

    const user = await getAuthenticatedUser();

    const rows = await db
      .select({
        id: lessons.id,
        slug: lessons.slug,
      courseId: lessons.courseId,
        qualificationTitle: lessons.qualificationTitle,
        levelBadge: lessons.levelBadge,
        awardingBody: lessons.awardingBody,
        unitCode: lessons.unitCode,
        unitTitle: lessons.unitTitle,
        learningOutcome: lessons.learningOutcome,
        assessmentCriterion: lessons.assessmentCriterion,
        estimatedMinutes: lessons.estimatedMinutes,
        coverImage: lessons.coverImage,
        sectionsJson: lessons.sectionsJson,
        fidelityScore: lessons.fidelityScore,
        status: lessons.status,
        authorId: lessons.authorId,
        createdAt: lessons.createdAt,
        updatedAt: lessons.updatedAt,
      })
      .from(lessons)
      .orderBy(desc(lessons.updatedAt));

    // Apply the same private-course policy as the lesson and progress endpoints.
    const enrolled = await getEnrolledCourseIds(user);
    const accessibleRows = rows.filter((lesson) => canListLesson(lesson, user, enrolled));

    const filtered = accessibleRows.filter((lesson) => {
      if (level && level !== "all" && lesson.levelBadge !== level) {
        return false;
      }

      // Only tutors can filter by draft or published status.
      if (user?.role === "tutor" && status && status !== "all") {
        if (
          (status === "draft" || status === "published") &&
          lesson.status !== status
        ) {
          return false;
        }
      }

      if (q) {
        const haystack = [
          lesson.unitTitle,
          lesson.qualificationTitle,
          lesson.unitCode,
          lesson.learningOutcome,
          lesson.assessmentCriterion,
          lesson.awardingBody,
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const session = await resolveLearnerSession();

    const progressRows = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.sessionKey, session.sessionKey));

    const accessibleLessonIds = new Set(
      accessibleRows.map((lesson) => lesson.id)
    );

    const visibleProgressRows = progressRows.filter((progress) =>
      accessibleLessonIds.has(progress.lessonId)
    );

    const progressMap = new Map(
      visibleProgressRows.map((progress) => [progress.lessonId, progress])
    );

    const graded = await latestQuizResults(user?.role === "learner" ? user.id : undefined, accessibleRows);
    const lessonsWithProgress = filtered.map((lesson) => {
      const prog = progressMap.get(lesson.id);
      const quiz = graded.get(lesson.id);

      const { authorId, ...safeLesson } = lesson;

      return {
        ...safeLesson,
        sectionsJson: user?.role === "learner" ? redactQuizAnswers(safeLesson.sectionsJson) : safeLesson.sectionsJson,
        progress: prog
          ? {
              completionPercent: prog.completionPercent,
              isCompleted: prog.isCompleted,
              completedCount: prog.completedSectionIds.length,
              totalSections: lesson.sectionsJson.length,
              quizScore: quiz?.score ?? 0,
              quizTotal: quiz?.total ?? 0,
              currentSectionIndex: prog.currentSectionIndex,
              unlockedIndex: prog.unlockedIndex,
            }
          : null,
      };
    });

    const totalLessons = accessibleRows.length;

    const completedLessons = visibleProgressRows.filter(
      (progress) => progress.isCompleted
    ).length;

    const completedActivities = visibleProgressRows.reduce(
      (sum, progress) =>
        sum +
        Object.values(progress.activityResults || {}).filter(
          (activity) => activity.completed
        ).length,
      0
    );

    const totalQuizScore = Array.from(graded.values()).reduce((sum, quiz) => sum + quiz.score, 0);
    const totalQuizPossible = Array.from(graded.values()).reduce((sum, quiz) => sum + quiz.total, 0);

    const overallProgressPercent =
      totalLessons > 0
        ? Math.round(
            visibleProgressRows.reduce(
              (sum, progress) => sum + (progress.completionPercent || 0),
              0
            ) / totalLessons
          )
        : 0;

    const res = NextResponse.json({
      lessons: lessonsWithProgress,
      summary: {
        totalLessons,
        completedLessons,
        completedActivities,
        quizAveragePercent:
          totalQuizPossible > 0
            ? Math.round((totalQuizScore / totalQuizPossible) * 100)
            : null,
        totalQuizScore,
        totalQuizPossible,
        overallProgressPercent,
      },
    });

    if (session.shouldSetCookie) {
      res.cookies.set(
        LEARNER_COOKIE,
        session.shouldSetCookie,
        learnerCookieOptions()
      );
    }

    return res;
  } catch (error) {
    console.error("GET /api/lessons error:", error);

    return NextResponse.json(
      { error: "Failed to load lessons." },
      { status: 500 }
    );
  }
}
