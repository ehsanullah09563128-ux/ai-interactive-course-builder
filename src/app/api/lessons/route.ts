
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { LEARNER_COOKIE, learnerCookieOptions, resolveLearnerSession } from "@/lib/auth";
import { getAuthenticatedUser } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const level = (searchParams.get("level") ?? "").trim();
    const status = (searchParams.get("status") ?? "").trim();

    // Verify the current user's account and database role.
    const user = await getAuthenticatedUser();

    // Fetch only the fields needed by the course listing.
    // Original lecture content and internal AI metadata are excluded.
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

    // Tutors can see only their own lessons.
    // Learners and guests can see published lessons only.
    const accessibleRows =
      user?.role === "tutor"
        ? rows.filter((lesson) => lesson.authorId === user.id)
        : rows.filter((lesson) => lesson.status === "published");

    // Apply optional listing filters.
    const filtered = accessibleRows
      .filter((lesson) => {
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

    // Ignore progress belonging to lessons the current user cannot access.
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

      // Do not expose the internal author ID in the API response.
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

    // Aggregate statistics using accessible lessons and their progress.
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
