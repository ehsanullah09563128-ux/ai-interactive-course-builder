import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { LEARNER_COOKIE, learnerCookieOptions, resolveLearnerSession } from "@/lib/auth";
import type { ActivityAttempt } from "@/types/lesson";

export const dynamic = "force-dynamic";

const upsertProgressSchema = z.object({
  completedSectionIds: z.array(z.string()).optional(),
  unlockedIndex: z.number().int().min(0).optional(),
  currentSectionIndex: z.number().int().min(0).optional(),
  activityResults: z.record(z.string(), z.any()).optional(),
  quizScore: z.number().int().min(0).optional(),
  quizTotal: z.number().int().min(0).optional(),
  reflections: z.record(z.string(), z.string()).optional(),
  flashcardMastery: z.record(z.string(), z.enum(["got-it", "review"])).optional(),
  timeSpentSeconds: z.number().int().min(0).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();
    const { lessonId } = await context.params;
    const session = await resolveLearnerSession();

    const [row] = await db
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.lessonId, lessonId),
          eq(lessonProgress.sessionKey, session.sessionKey)
        )
      )
      .limit(1);

    const progress = row ?? {
      lessonId,
      completedSectionIds: [],
      unlockedIndex: 0,
      currentSectionIndex: 0,
      activityResults: {},
      quizScore: 0,
      quizTotal: 0,
      completionPercent: 0,
      isCompleted: false,
      reflections: {},
      flashcardMastery: {},
      timeSpentSeconds: 0,
    };

    const res = NextResponse.json({ progress });
    if (session.shouldSetCookie) {
      res.cookies.set(LEARNER_COOKIE, session.shouldSetCookie, learnerCookieOptions());
    }
    return res;
  } catch (error) {
    console.error("GET /api/progress/[lessonId] error:", error);
    return NextResponse.json({ error: "Failed to load lesson progress." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();
    const { lessonId } = await context.params;
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    const body = await req.json();
    const parsed = upsertProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid progress payload." }, { status: 400 });
    }

    const session = await resolveLearnerSession();
    const [existing] = await db
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.lessonId, lessonId),
          eq(lessonProgress.sessionKey, session.sessionKey)
        )
      )
      .limit(1);

    const validSectionIds = new Set(lesson.sectionsJson.map((s) => s.id));
    const mergedCompleted = Array.from(
      new Set(
        (parsed.data.completedSectionIds ?? existing?.completedSectionIds ?? []).filter((id) =>
          validSectionIds.has(id)
        )
      )
    );

    const totalSections = Math.max(1, lesson.sectionsJson.length);
    const completionPercent = Math.min(
      100,
      Math.round((mergedCompleted.length / totalSections) * 100)
    );
    const isCompleted = mergedCompleted.length >= totalSections;

    const nextUnlocked = Math.min(
      totalSections - 1,
      Math.max(
        existing?.unlockedIndex ?? 0,
        parsed.data.unlockedIndex ?? 0,
        mergedCompleted.length
      )
    );
    const nextCurrent = Math.min(
      totalSections - 1,
      parsed.data.currentSectionIndex ?? existing?.currentSectionIndex ?? 0
    );

    const mergedActivities: Record<string, ActivityAttempt> = {
      ...(existing?.activityResults ?? {}),
      ...((parsed.data.activityResults as Record<string, ActivityAttempt> | undefined) ?? {}),
    };

    const mergedReflections = {
      ...(existing?.reflections ?? {}),
      ...(parsed.data.reflections ?? {}),
    };

    const mergedFlashcards = {
      ...(existing?.flashcardMastery ?? {}),
      ...(parsed.data.flashcardMastery ?? {}),
    };

    const nextQuizScore = parsed.data.quizScore ?? existing?.quizScore ?? 0;
    const nextQuizTotal = parsed.data.quizTotal ?? existing?.quizTotal ?? 0;
    const nextTime = Math.max(
      existing?.timeSpentSeconds ?? 0,
      parsed.data.timeSpentSeconds ?? 0
    );

    let saved;
    if (existing) {
      [saved] = await db
        .update(lessonProgress)
        .set({
          userId: session.userId ?? existing.userId,
          completedSectionIds: mergedCompleted,
          unlockedIndex: nextUnlocked,
          currentSectionIndex: nextCurrent,
          activityResults: mergedActivities,
          quizScore: nextQuizScore,
          quizTotal: nextQuizTotal,
          completionPercent,
          isCompleted,
          reflections: mergedReflections,
          flashcardMastery: mergedFlashcards,
          timeSpentSeconds: nextTime,
          updatedAt: new Date(),
        })
        .where(eq(lessonProgress.id, existing.id))
        .returning();
    } else {
      [saved] = await db
        .insert(lessonProgress)
        .values({
          lessonId,
          userId: session.userId,
          sessionKey: session.sessionKey,
          completedSectionIds: mergedCompleted,
          unlockedIndex: nextUnlocked,
          currentSectionIndex: nextCurrent,
          activityResults: mergedActivities,
          quizScore: nextQuizScore,
          quizTotal: nextQuizTotal,
          completionPercent,
          isCompleted,
          reflections: mergedReflections,
          flashcardMastery: mergedFlashcards,
          timeSpentSeconds: nextTime,
        })
        .returning();
    }

    const res = NextResponse.json({ progress: saved });
    if (session.shouldSetCookie) {
      res.cookies.set(LEARNER_COOKIE, session.shouldSetCookie, learnerCookieOptions());
    }
    return res;
  } catch (error) {
    console.error("POST /api/progress/[lessonId] error:", error);
    return NextResponse.json({ error: "Failed to save progress." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();
    const { lessonId } = await context.params;
    const session = await resolveLearnerSession();

    await db
      .delete(lessonProgress)
      .where(
        and(
          eq(lessonProgress.lessonId, lessonId),
          eq(lessonProgress.sessionKey, session.sessionKey)
        )
      );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/progress/[lessonId] error:", error);
    return NextResponse.json({ error: "Failed to reset progress." }, { status: 500 });
  }
}
