
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  regenerateSingleSection,
  transformLectureToLesson,
} from "@/lib/ai-engine";
import { requireTutor } from "@/lib/authorization";
import type { ActivitySubtype } from "@/types/lesson";

const regenSchema = z.object({
  mode: z
    .enum(["section", "all-activities", "full-rebuild"])
    .default("section"),
  sectionId: z.string().optional(),
  variantSeed: z.number().int().optional(),
  newActivitySubtype: z
    .enum([
      "true-false",
      "fill-blanks",
      "matching",
      "drag-order",
      "scenario-decision",
      "hotspot",
      "reveal-cards",
      "quick-recap",
    ])
    .optional(),
}).strict();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Only authenticated tutors can regenerate lessons.
    const auth = await requireTutor();

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await ensureSeeded();

    const { id } = await context.params;

    const [existing] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    // Tutors can only regenerate their own lessons.
    if (existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Access denied. You do not own this lesson." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = regenSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid regeneration request." },
        { status: 400 }
      );
    }

    const {
      mode,
      sectionId,
      variantSeed,
      newActivitySubtype,
    } = parsed.data;

    const seed =
      variantSeed ?? Math.floor(Math.random() * 97) + 1;

    let nextSections = existing.sectionsJson;
    let nextFidelity = existing.fidelityScore;
    let nextMeta = existing.aiMetadata;

    if (mode === "full-rebuild") {
      const rebuilt = await transformLectureToLesson({
        qualificationTitle: existing.qualificationTitle,
        levelBadge: existing.levelBadge,
        awardingBody: existing.awardingBody,
        unitCode: existing.unitCode,
        unitTitle: existing.unitTitle,
        learningOutcome: existing.learningOutcome,
        assessmentCriterion: existing.assessmentCriterion,
        sourceLecture: existing.sourceLecture,
        coverImage: existing.coverImage,
        strictVerbatimMode: true,
      });

      nextSections = rebuilt.sections;
      nextFidelity = rebuilt.fidelityScore;
      nextMeta = rebuilt.aiMetadata;
    } else if (mode === "all-activities") {
      nextSections = existing.sectionsJson.map((sec, idx) =>
        sec.isAiGenerated
          ? regenerateSingleSection(sec, existing, {
              variantSeed: seed + idx,
            })
          : sec
      );
    } else {
      if (!sectionId) {
        return NextResponse.json(
          { error: "sectionId is required." },
          { status: 400 }
        );
      }

      const target = existing.sectionsJson.find(
        (section) => section.id === sectionId
      );

      if (!target) {
        return NextResponse.json(
          { error: "Section not found." },
          { status: 404 }
        );
      }

      const updatedSec = regenerateSingleSection(
        target,
        existing,
        {
          variantSeed: seed,
          newActivitySubtype:
            newActivitySubtype as ActivitySubtype | undefined,
        }
      );

      nextSections = existing.sectionsJson.map((section) =>
        section.id === sectionId ? updatedSec : section
      );
    }

    const [saved] = await db
      .update(lessons)
      .set({
        sectionsJson: nextSections,
        fidelityScore: nextFidelity,
        aiMetadata: {
          ...nextMeta,
          sectionCount: nextSections.length,
          activityCount: nextSections.filter(
            (section) => section.isAiGenerated
          ).length,
        },
        updatedAt: new Date(),
      })
      .where(eq(lessons.id, existing.id))
      .returning();

    return NextResponse.json({ lesson: saved });
  } catch (error) {
    console.error(
      "POST /api/lessons/[id]/regenerate error:",
      error
    );

    return NextResponse.json(
      { error: "Failed to regenerate section." },
      { status: 500 }
    );
  }
}
