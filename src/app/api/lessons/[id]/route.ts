
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { computeFidelityScore } from "@/lib/ai-engine";
import { countWords } from "@/lib/utils";
import {
  getAuthenticatedUser,
  requireTutor,
} from "@/lib/authorization";
import type { LessonSection } from "@/types/lesson";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findLessonByIdOrSlug(idOrSlug: string) {
  if (UUID_REGEX.test(idOrSlug)) {
    const [row] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, idOrSlug))
      .limit(1);

    if (row) return row;
  }

  const [bySlug] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.slug, idOrSlug))
    .limit(1);

  return bySlug ?? null;
}

const patchLessonSchema = z.object({
  qualificationTitle: z.string().min(2).max(160).optional(),
  levelBadge: z.string().min(2).max(40).optional(),
  awardingBody: z.string().max(100).optional(),
  unitCode: z.string().min(1).max(32).optional(),
  unitTitle: z.string().min(2).max(160).optional(),
  learningOutcome: z.string().min(2).max(360).optional(),
  assessmentCriterion: z.string().min(2).max(420).optional(),
  coverImage: z.string().optional(),
  sourceLecture: z.string().min(20).optional(),
  status: z.enum(["draft", "published"]).optional(),
  sectionsJson: z.array(z.any()).optional(),
}).strict();

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();

    const { id } = await context.params;
    const found = await findLessonByIdOrSlug(id);

    if (!found) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    const user = await getAuthenticatedUser();

    const isOwner =
      user?.role === "tutor" && found.authorId === user.id;

    // Draft lessons are only accessible to their owners.
    if (found.status === "draft" && !isOwner) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    // Owners can access the complete lesson data.
    if (isOwner) {
      return NextResponse.json({ lesson: found });
    }

    // Hide internal information from learners and public users.
    const {
      sourceLecture,
      aiMetadata,
      authorId,
      ...safeLesson
    } = found;

    return NextResponse.json({ lesson: safeLesson });
  } catch (error) {
    console.error("GET /api/lessons/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to load lesson." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Only authenticated tutors can update lessons.
    const auth = await requireTutor();

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await ensureSeeded();

    const { id } = await context.params;
    const existing = await findLessonByIdOrSlug(id);

    if (!existing) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    // Tutors can only update their own lessons.
    if (existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Access denied. You do not own this lesson." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = patchLessonSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid update payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const nextSource = data.sourceLecture ?? existing.sourceLecture;

    const nextSections =
      (data.sectionsJson as LessonSection[] | undefined) ??
      existing.sectionsJson;

    const fidelity = computeFidelityScore(
      nextSource,
      nextSections
    );

    const estimatedMinutes = Math.max(
      2,
      nextSections.reduce(
        (sum, section) =>
          sum + (Number(section.estimatedMinutes) || 2),
        0
      )
    );

    const [updated] = await db
      .update(lessons)
      .set({
        qualificationTitle:
          data.qualificationTitle ?? existing.qualificationTitle,
        levelBadge: data.levelBadge ?? existing.levelBadge,
        awardingBody: data.awardingBody ?? existing.awardingBody,
        unitCode: data.unitCode ?? existing.unitCode,
        unitTitle: data.unitTitle ?? existing.unitTitle,
        learningOutcome:
          data.learningOutcome ?? existing.learningOutcome,
        assessmentCriterion:
          data.assessmentCriterion ?? existing.assessmentCriterion,
        coverImage: data.coverImage ?? existing.coverImage,
        sourceLecture: nextSource,
        sectionsJson: nextSections,
        fidelityScore: fidelity.score,
        estimatedMinutes,
        status: data.status ?? existing.status,
        aiMetadata: {
          ...existing.aiMetadata,
          wordCount: countWords(nextSource),
          totalSentences: fidelity.totalSentences,
          preservedSentences: fidelity.preservedSentences,
          sectionCount: nextSections.length,
          activityCount: nextSections.filter(
            (section) => section.isAiGenerated
          ).length,
        },
        updatedAt: new Date(),
      })
      .where(eq(lessons.id, existing.id))
      .returning();

    return NextResponse.json({ lesson: updated });
  } catch (error) {
    console.error("PATCH /api/lessons/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to save lesson." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Only authenticated tutors can delete lessons.
    const auth = await requireTutor();

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await ensureSeeded();

    const { id } = await context.params;
    const existing = await findLessonByIdOrSlug(id);

    if (!existing) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    // Tutors can only delete their own lessons.
    if (existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Access denied. You do not own this lesson." },
        { status: 403 }
      );
    }

    await db
      .delete(lessons)
      .where(eq(lessons.id, existing.id));

    return NextResponse.json({
      ok: true,
      id: existing.id,
    });
  } catch (error) {
    console.error("DELETE /api/lessons/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to delete lesson." },
      { status: 500 }
    );
  }
}
