
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { SEED_LESSONS } from "@/db/seed-data";
import {
  LEARNER_COOKIE,
  learnerCookieOptions,
  resolveLearnerSession,
} from "@/lib/auth";
import { getAuthenticatedUser } from "@/lib/authorization";

export const dynamic = "force-dynamic";

// Identify official demo lessons by their seeded slugs.
// This also recognises demo lessons already present in the database.
const demoLessonSlugs = new Set(SEED_LESSONS.map((lesson) => lesson.slug));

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

    // Tutors can access their own lessons AND official shared demo lessons.
    // Learners and guests can access published lessons only.
    const accessibleRows =
      user?.role === "tutor"
        ? rows.filter(
            (lesson) =>
              lesson.authorId === user.id ||
              demoLessonSlugs.has(lesson.slug)
          )
        : rows.filter((lesson) => lesson.status === "published");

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

    const lessonsWithProgress = filtered.map((lesson) => {
      const prog = progressMap.get(lesson.id);

      const { authorId, ...safeLesson } = lesson;

      return {
        ...safeLesson,
        progress: prog
          ? {
              completionPercent: prog.completionPercent,
              isCompleted: prog.isCompleted,
              completedCount: prog.completedSectionIds.length,
              totalSections: lesson.sectionsJson.length,
              quizScore: prog.quizScore,
              quizTotal: prog.quizTotal,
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

    const totalQuizScore = visibleProgressRows.reduce(
      (sum, progress) => sum + (progress.quizScore || 0),
      0
    );

    const totalQuizPossible = visibleProgressRows.reduce(
      (sum, progress) => sum + (progress.quizTotal || 0),
      0
    );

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
