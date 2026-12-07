import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { LEARNER_COOKIE, learnerCookieOptions, resolveLearnerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const level = (searchParams.get("level") ?? "").trim();
    const status = (searchParams.get("status") ?? "").trim();

    const rows = await db.select().from(lessons).orderBy(desc(lessons.updatedAt));
    const session = await resolveLearnerSession();
    const progressRows = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.sessionKey, session.sessionKey));

    const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

    const filtered = rows
      .filter((l) => {
        if (level && level !== "all" && l.levelBadge !== level) return false;
        if (status && status !== "all" && l.status !== status) return false;
        if (q) {
          const hay = `${l.unitTitle} ${l.qualificationTitle} ${l.unitCode} ${l.learningOutcome} ${l.assessmentCriterion} ${l.awardingBody}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .map((l) => {
        const prog = progressMap.get(l.id);
        return {
          ...l,
          progress: prog
            ? {
                completionPercent: prog.completionPercent,
                isCompleted: prog.isCompleted,
                completedCount: prog.completedSectionIds.length,
                totalSections: l.sectionsJson.length,
                quizScore: prog.quizScore,
                quizTotal: prog.quizTotal,
                currentSectionIndex: prog.currentSectionIndex,
                unlockedIndex: prog.unlockedIndex,
              }
            : null,
        };
      });

    // Aggregate stats across all lessons
    const totalLessons = rows.length;
    const completedLessons = progressRows.filter((p) => p.isCompleted).length;
    const completedActivities = progressRows.reduce(
      (sum, p) => sum + Object.values(p.activityResults || {}).filter((a) => a.completed).length,
      0
    );
    const totalQuizScore = progressRows.reduce((sum, p) => sum + (p.quizScore || 0), 0);
    const totalQuizPossible = progressRows.reduce((sum, p) => sum + (p.quizTotal || 0), 0);
    const overallProgressPercent =
      totalLessons > 0
        ? Math.round(
            progressRows.reduce((sum, p) => sum + (p.completionPercent || 0), 0) / totalLessons
          )
        : 0;

    const res = NextResponse.json({
      lessons: filtered,
      summary: {
        totalLessons,
        completedLessons,
        completedActivities,
        quizAveragePercent:
          totalQuizPossible > 0 ? Math.round((totalQuizScore / totalQuizPossible) * 100) : null,
        totalQuizScore,
        totalQuizPossible,
        overallProgressPercent,
      },
    });

    if (session.shouldSetCookie) {
      res.cookies.set(LEARNER_COOKIE, session.shouldSetCookie, learnerCookieOptions());
    }
    return res;
  } catch (error) {
    console.error("GET /api/lessons error:", error);
    return NextResponse.json({ error: "Failed to load lessons." }, { status: 500 });
  }
}
