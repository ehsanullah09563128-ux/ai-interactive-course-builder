
import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessonProgress, lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  LEARNER_COOKIE,
  learnerCookieOptions,
  resolveLearnerSession,
} from "@/lib/auth";
import { getAuthenticatedUser, getEnrolledCourseIds } from "@/lib/authorization";
import { canListLesson } from "@/lib/lesson-access";
import type {
  ActivityAttempt,
  LessonSectionType,
} from "@/types/lesson";

export const dynamic = "force-dynamic";

const activityAttemptSchema = z.object({
  sectionId: z.string().min(1).max(100),
  type: z.enum([
    "introduction",
    "definition",
    "key-concepts",
    "important-notes",
    "example",
    "workplace-example",
    "real-world-scenario",
    "case-study",
    "common-mistakes",
    "tips",
    "flashcards",
    "activity",
    "knowledge-check",
    "quiz",
    "reflection",
    "summary",
  ]),
  subtype: z.enum([
    "true-false",
    "fill-blanks",
    "matching",
    "drag-order",
    "scenario-decision",
    "hotspot",
    "reveal-cards",
    "quick-recap",
  ]).optional(),
  completed: z.boolean(),
  score: z.number().int().min(0).max(10000),
  maxScore: z.number().int().min(1).max(10000),
  attemptedAt: z.string().min(1).max(50),
}).strict().superRefine((attempt, ctx) => {
  if (attempt.score > attempt.maxScore) {
    ctx.addIssue({
      code: "custom",
      message: "Score cannot exceed maximum score.",
      path: ["score"],
    });
  }
});

const upsertProgressSchema = z.object({
  completedSectionIds: z.array(z.string().min(1).max(100)).max(200).optional(),
  unlockedIndex: z.number().int().min(0).max(200).optional(),
  currentSectionIndex: z.number().int().min(0).max(200).optional(),
  activityResults: z.record(
    z.string(),
    activityAttemptSchema
  ).optional(),
  quizScore: z.number().int().min(0).max(10000).optional(),
  quizTotal: z.number().int().min(0).max(10000).optional(),
  reflections: z.record(
    z.string(),
    z.string().max(5000)
  ).optional(),
  flashcardMastery: z.record(
    z.string(),
    z.enum(["got-it", "review"])
  ).optional(),
  timeSpentSeconds: z.number().int().min(0).max(2678400).optional(),
}).strict().superRefine((data, ctx) => {
  if (
    data.quizScore !== undefined &&
    data.quizTotal !== undefined &&
    data.quizScore > data.quizTotal
  ) {
    ctx.addIssue({
      code: "custom",
      message: "Quiz score cannot exceed quiz total.",
      path: ["quizScore"],
    });
  }
});

async function getAccessibleLesson(lessonId: string) {
  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lesson) {
    return {
      lesson: null,
      error: "Lesson not found.",
      status: 404,
    };
  }

  const user = await getAuthenticatedUser();

  if (!canListLesson(lesson, user, await getEnrolledCourseIds(user))) {
    return {
      lesson: null,
      error: "Lesson not found.",
      status: 404,
    };
  }

  return {
    lesson,
    user,
    error: null,
    status: 200,
  };
}

function validateProgressData(
  data: z.infer<typeof upsertProgressSchema>,
  sections: Array<{
    id: string;
    type: LessonSectionType;
    data: unknown;
  }>
) {
  const sectionMap = new Map(
    sections.map((section) => [section.id, section])
  );

  const validSectionIds = new Set(sectionMap.keys());
  if (data.quizTotal !== undefined && data.quizTotal !== 0) {
    const quizLengths = sections.filter((s) => s.type === "quiz").map((s) => {
      const quiz = s.data as { questions?: unknown[] };
      return Array.isArray(quiz.questions) ? quiz.questions.length : 0;
    });
    if (!quizLengths.includes(data.quizTotal)) return "Quiz total does not match a lesson quiz.";
  }

  // Validate submitted activity attempts against actual lesson sections.
  for (const [key, attempt] of Object.entries(data.activityResults ?? {})) {
    const section = sectionMap.get(key);

    if (
      !section ||
      attempt.sectionId !== key ||
      section.type !== attempt.type
    ) {
      return "Invalid activity section.";
    }

    if (section.type === "activity") {
      const activityData = section.data as {
        subtype?: string;
      };

      if (
        !attempt.subtype ||
        activityData.subtype !== attempt.subtype
      ) {
        return "Activity subtype does not match the lesson.";
      }
    } else if (attempt.subtype) {
      return "Unexpected activity subtype.";
    }
  }

  // Reflections must belong to actual reflection sections.
  for (const sectionId of Object.keys(data.reflections ?? {})) {
    const section = sectionMap.get(sectionId);

    if (!section || section.type !== "reflection") {
      return "Invalid reflection section.";
    }
  }

  // Flashcard mastery must reference actual flashcards.
  const validFlashcardIds = new Set<string>();

  for (const section of sections) {
    if (section.type === "flashcards") {
      const flashcardData = section.data as {
        cards?: Array<{ id: string }>;
      };

      for (const card of flashcardData.cards ?? []) {
        validFlashcardIds.add(card.id);
      }
    }
  }

  for (const cardId of Object.keys(data.flashcardMastery ?? {})) {
    if (!validFlashcardIds.has(cardId)) {
      return "Invalid flashcard ID.";
    }
  }

  // Completed section IDs must exist in the lesson.
  for (const sectionId of data.completedSectionIds ?? []) {
    if (!validSectionIds.has(sectionId)) {
      return "Invalid completed section ID.";
    }
  }

  return null;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();

    const { lessonId } = await context.params;

    const access = await getAccessibleLesson(lessonId);

    if (!access.lesson) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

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

    const progress = row
      ? {
          id: row.id,
          lessonId: row.lessonId,
          completedSectionIds: row.completedSectionIds,
          unlockedIndex: row.unlockedIndex,
          currentSectionIndex: row.currentSectionIndex,
          activityResults: row.activityResults,
          quizScore: row.quizScore,
          quizTotal: row.quizTotal,
          completionPercent: row.completionPercent,
          isCompleted: row.isCompleted,
          reflections: row.reflections,
          flashcardMastery: row.flashcardMastery,
          timeSpentSeconds: row.timeSpentSeconds,
          updatedAt: row.updatedAt,
        }
      : {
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
      res.cookies.set(
        LEARNER_COOKIE,
        session.shouldSetCookie,
        learnerCookieOptions()
      );
    }

    return res;
  } catch (error) {
    console.error("GET /api/progress/[lessonId] error:", error);

    return NextResponse.json(
      { error: "Failed to load lesson progress." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();

    const { lessonId } = await context.params;

    const access = await getAccessibleLesson(lessonId);

    if (!access.lesson) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    const lesson = access.lesson;

    const body = await req.json();
    const parsed = upsertProgressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid progress payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (access.user?.role === "learner" && (parsed.data.quizScore !== undefined || parsed.data.quizTotal !== undefined || Object.values(parsed.data.activityResults ?? {}).some((attempt) => attempt.type === "quiz"))) {
      return NextResponse.json({ error: "Quiz grades must be submitted through the server-grading endpoint." }, { status: 400 });
    }

    const validationError = validateProgressData(
      parsed.data,
      lesson.sectionsJson
    );

    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    const session = await resolveLearnerSession();

    return await db.transaction(async (tx) => {
    // Serialize writes for this learner and lesson, including the first insert.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${session.sessionKey + ":" + lessonId}, 0))`);
    const [existing] = await tx
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.lessonId, lessonId),
          eq(lessonProgress.sessionKey, session.sessionKey)
        )
      )
      .limit(1);

    const totalSections = lesson.sectionsJson.length;

    const validSectionIds = new Set(
      lesson.sectionsJson.map((section) => section.id)
    );

    // Preserve existing completed sections and accept only valid IDs.
    const mergedCompleted = Array.from(
      new Set([
        ...(existing?.completedSectionIds ?? []),
        ...(parsed.data.completedSectionIds ?? []),
      ])
    ).filter((id) => validSectionIds.has(id));

    const completedSet = new Set(mergedCompleted);

    const completionPercent =
      totalSections > 0
        ? Math.round(
            (mergedCompleted.length / totalSections) * 100
          )
        : 0;

    const isCompleted =
      totalSections > 0 &&
      mergedCompleted.length === totalSections;

    // Unlock only sections following the contiguous completed sequence.
    let nextUnlocked = 0;

    while (
      nextUnlocked < totalSections - 1 &&
      completedSet.has(lesson.sectionsJson[nextUnlocked].id)
    ) {
      nextUnlocked++;
    }

    const nextCurrent = Math.min(
      Math.max(
        parsed.data.currentSectionIndex ??
          existing?.currentSectionIndex ??
          0,
        0
      ),
      Math.max(0, totalSections - 1)
    );

    // Merge activity records only after validating their section IDs/types.
    const mergedActivities: Record<string, ActivityAttempt> = {
      ...(existing?.activityResults ?? {}),
      ...((parsed.data.activityResults ?? {}) as Record<
        string,
        ActivityAttempt
      >),
    };

    const mergedReflections = {
      ...(existing?.reflections ?? {}),
      ...(parsed.data.reflections ?? {}),
    };

    const mergedFlashcards = {
      ...(existing?.flashcardMastery ?? {}),
      ...(parsed.data.flashcardMastery ?? {}),
    };

    const nextQuizScore =
      parsed.data.quizScore ?? existing?.quizScore ?? 0;

    const nextQuizTotal =
      parsed.data.quizTotal ?? existing?.quizTotal ?? 0;

    if (nextQuizScore > nextQuizTotal) {
      return NextResponse.json(
        { error: "Quiz score cannot exceed quiz total." },
        { status: 400 }
      );
    }

    const nextTime = Math.max(
      existing?.timeSpentSeconds ?? 0,
      parsed.data.timeSpentSeconds ?? 0
    );

    let saved;

    if (existing) {
      [saved] = await tx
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
      [saved] = await tx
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

    const safeProgress = {
      id: saved.id,
      lessonId: saved.lessonId,
      completedSectionIds: saved.completedSectionIds,
      unlockedIndex: saved.unlockedIndex,
      currentSectionIndex: saved.currentSectionIndex,
      activityResults: saved.activityResults,
      quizScore: saved.quizScore,
      quizTotal: saved.quizTotal,
      completionPercent: saved.completionPercent,
      isCompleted: saved.isCompleted,
      reflections: saved.reflections,
      flashcardMastery: saved.flashcardMastery,
      timeSpentSeconds: saved.timeSpentSeconds,
      updatedAt: saved.updatedAt,
    };

    const res = NextResponse.json({
      progress: safeProgress,
    });

    if (session.shouldSetCookie) {
      res.cookies.set(
        LEARNER_COOKIE,
        session.shouldSetCookie,
        learnerCookieOptions()
      );
    }

    return res;
    });
  } catch (error) {
    console.error("POST /api/progress/[lessonId] error:", error);

    return NextResponse.json(
      { error: "Failed to save progress." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await ensureSeeded();

    const { lessonId } = await context.params;

    const access = await getAccessibleLesson(lessonId);

    if (!access.lesson) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    const session = await resolveLearnerSession();

    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${session.sessionKey + ":" + lessonId}, 0))`);
      await tx
      .delete(lessonProgress)
      .where(
        and(
          eq(lessonProgress.lessonId, lessonId),
          eq(lessonProgress.sessionKey, session.sessionKey)
        )
      );
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/progress/[lessonId] error:", error);

    return NextResponse.json(
      { error: "Failed to reset progress." },
      { status: 500 }
    );
  }
}
