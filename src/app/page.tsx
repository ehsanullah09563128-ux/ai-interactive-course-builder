import React from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { Navbar } from "@/components/navbar";
import { CourseHubClient } from "@/components/course-hub-client";
import type { LessonRecord } from "@/types/lesson";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();
  const rows = await db.select().from(lessons).orderBy(desc(lessons.updatedAt));

  const initialLessons = rows.map((r) => ({
    ...(r as unknown as LessonRecord),
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    progress: null,
  }));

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
