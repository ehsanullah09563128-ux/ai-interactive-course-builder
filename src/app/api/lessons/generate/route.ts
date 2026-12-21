
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { requireTutor } from "@/lib/authorization";
import { transformLectureToLesson } from "@/lib/ai-engine";
import { slugify } from "@/lib/utils";
import type { ActivitySubtype } from "@/types/lesson";

const generateSchema = z.object({
  qualificationTitle: z.string().min(2).max(160).default("UK Regulated Qualification"),
  levelBadge: z.string().min(2).max(40).default("RQF Level 3"),
  awardingBody: z.string().max(100).optional(),
  unitCode: z.string().min(1).max(32).default("Unit 1"),
  unitTitle: z.string().min(3).max(160),
  learningOutcome: z.string().min(4).max(360),
  assessmentCriterion: z.string().min(4).max(420),
  sourceLecture: z.string().min(40, "Please paste at least a short paragraph of lecture content (40+ characters).").max(100000),
  coverImage: z.string().optional(),
  strictVerbatimMode: z.boolean().optional().default(true),
  preferredActivities: z
    .array(
      z.enum([
        "true-false",
        "fill-blanks",
        "matching",
        "drag-order",
        "scenario-decision",
        "hotspot",
        "reveal-cards",
        "quick-recap",
      ])
    )
    .optional(),
  includeFlashcards: z.boolean().optional().default(true),
  includeQuiz: z.boolean().optional().default(true),
  includeReflection: z.boolean().optional().default(true),
  includeKnowledgeCheck: z.boolean().optional().default(true),
  chunkDensity: z.enum(["bite-sized", "balanced", "detailed"]).optional().default("balanced"),
  status: z.enum(["draft", "published"]).optional().default("draft"),
});

const COVER_IMAGES = [
  "/images/unit-health-safety.png",
  "/images/unit-adult-care.png",
  "/images/unit-business-leadership.png",
  "/images/unit-gdpr-digital.png",
];

function pickCoverImage(title: string, requested?: string): string {
  if (requested && requested.startsWith("/images/")) return requested;
  const lower = title.toLowerCase();
  if (/care|health|safeguard|wellbeing|nurse|mental/.test(lower)) {
    return "/images/unit-adult-care.png";
  }
  if (/gdpr|data|digital|cyber|admin|it|information/.test(lower)) {
    return "/images/unit-gdpr-digital.png";
  }
  if (/leader|manage|business|equality|diversity|hr|team/.test(lower)) {
    return "/images/unit-business-leadership.png";
  }
  return COVER_IMAGES[0];
}

export async function POST(req: Request) {
  try {
    // Only authenticated tutors can generate lessons.
    const auth = await requireTutor();

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await ensureSeeded();

    const body = await req.json();
    const parsed = generateSchema.safeParse(body);

    if (!parsed.success) {
      const firstMsg = parsed.error.issues[0]?.message || "Invalid lecture input.";
      return NextResponse.json(
        { error: firstMsg, issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const coverImage = pickCoverImage(
      `${input.unitTitle} ${input.qualificationTitle}`,
      input.coverImage
    );

    const generated = await transformLectureToLesson({
      qualificationTitle: input.qualificationTitle.trim(),
      levelBadge: input.levelBadge.trim(),
      awardingBody: input.awardingBody?.trim(),
      unitCode: input.unitCode.trim(),
      unitTitle: input.unitTitle.trim(),
      learningOutcome: input.learningOutcome.trim(),
      assessmentCriterion: input.assessmentCriterion.trim(),
      sourceLecture: input.sourceLecture.trim(),
      coverImage,
      strictVerbatimMode: input.strictVerbatimMode,
      preferredActivities: input.preferredActivities as ActivitySubtype[] | undefined,
      includeFlashcards: input.includeFlashcards,
      includeQuiz: input.includeQuiz,
      includeReflection: input.includeReflection,
      includeKnowledgeCheck: input.includeKnowledgeCheck,
      chunkDensity: input.chunkDensity,
    });

    const baseSlug = slugify(`${input.unitTitle}-${input.unitCode}`) || "interactive-lesson";
    let candidateSlug = baseSlug;

    const existing = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.slug, candidateSlug))
      .limit(1);

    if (existing.length > 0) {
      candidateSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const [created] = await db
      .insert(lessons)
      .values({
        slug: candidateSlug,
        qualificationTitle: input.qualificationTitle.trim(),
        levelBadge: input.levelBadge.trim(),
        awardingBody: input.awardingBody?.trim() || "UK Regulated Qualification",
        unitCode: input.unitCode.trim(),
        unitTitle: input.unitTitle.trim(),
        learningOutcome: input.learningOutcome.trim(),
        assessmentCriterion: input.assessmentCriterion.trim(),
        estimatedMinutes: generated.estimatedMinutes,
        coverImage,
        sourceLecture: input.sourceLecture.trim(),
        sectionsJson: generated.sections,
        fidelityScore: generated.fidelityScore,
        status: input.status,
        authorId: auth.user.id,
        aiMetadata: generated.aiMetadata,
      })
      .returning();

    return NextResponse.json({ lesson: created }, { status: 201 });

  } catch (error) {
    console.error("POST /api/lessons/generate error:", error);

    return NextResponse.json(
      { error: "Failed to transform lecture content. Please try again." },
      { status: 500 }
    );
  }
}
