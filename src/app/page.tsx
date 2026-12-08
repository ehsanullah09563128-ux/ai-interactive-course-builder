
import React from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { SEED_LESSONS } from "@/db/seed-data";
import { getAuthenticatedUser } from "@/lib/authorization";
import { Navbar } from "@/components/navbar";
import { CourseHubClient } from "@/components/course-hub-client";
import type { LessonRecord } from "@/types/lesson";

export const dynamic = "force-dynamic";

// Official seeded demo lessons are shared with every tutor.
const demoLessonSlugs = new Set(
  SEED_LESSONS.map((lesson) => lesson.slug)
);

export default async function HomePage() {
  await ensureSeeded();

  // Verify the authenticated user and their database role.
  const user = await getAuthenticatedUser();

  // Select only the fields required by the course listing.
  // Never send original lecture content or internal AI metadata to the client.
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

  // Tutors see their own lessons and all shared demo lessons.
  // Learners and guests see published lessons only.
  const accessibleRows =
    user?.role === "tutor"
      ? rows.filter(
          (lesson) =>
            lesson.authorId === user.id ||
            demoLessonSlugs.has(lesson.slug)
        )
      : rows.filter((lesson) => lesson.status === "published");

  // Remove internal ownership information before sending data to the client.
  const initialLessons = accessibleRows.map((r) => {
    const {
      authorId,
      ...safeLesson
    } = r;

    return {
      ...safeLesson,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      progress: null,
    } as unknown as LessonRecord & { progress: null };
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120]">
      <Navbar />

      <CourseHubClient initialLessons={initialLessons} />

      <footer className="mt-12 border-t border-slate-200/80 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        QualCraft AI · Interactive UK Qualification Course Builder · Structured JSON Component Engine
      </footer>
    </div>
  );
}
