
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  answerTutorQuestion,
  extractPlainTextFromSection,
  simplifyTextForLearner,
} from "@/lib/ai-engine";
import { getAuthenticatedUser, getEnrolledCourseIds } from "@/lib/authorization";
import { canListLesson } from "@/lib/lesson-access";

const assistSchema = z.object({
  action: z.enum(["simplify", "tutor-chat", "translate-preview"]),
  sectionId: z.string().optional(),
  question: z.string().max(400).optional(),
  language: z.string().max(40).optional(),
}).strict();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();

    const { id } = await context.params;

    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (!lesson) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    // Verify the current user against the database.
    const user = await getAuthenticatedUser();

    if (!canListLesson(lesson, user, await getEnrolledCourseIds(user))) {
      return NextResponse.json(
        { error: "Lesson not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = assistSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assist request." },
        { status: 400 }
      );
    }

    const {
      action,
      sectionId,
      question,
      language,
    } = parsed.data;

    if (action === "simplify") {
      const section = lesson.sectionsJson.find(
        (s) => s.id === sectionId
      );

      if (sectionId && !section) {
        return NextResponse.json(
          { error: "Section not found." },
          { status: 404 }
        );
      }

      const raw = section
        ? extractPlainTextFromSection(section)
        : lesson.sectionsJson
            .slice(0, 1)
            .map((s) => extractPlainTextFromSection(s))
            .join(" ")
            .slice(0, 600);

      return NextResponse.json({
        title: section?.title ?? lesson.unitTitle,
        simplified: simplifyTextForLearner(raw),
        note: "A short rule-based reading aid. Check it against the original; wording and meaning may change.",
      });
    }

    if (action === "tutor-chat") {
      if (!question?.trim()) {
        return NextResponse.json(
          { error: "Please provide a question." },
          { status: 400 }
        );
      }

      const res = answerTutorQuestion(
        question.trim(),
        lesson
      );

      return NextResponse.json({
        answer: res.answer,
        quotes: res.quotes,
        groundedInTutorSource: true,
      });
    }

    // Future-ready translation hook preview.
    const langLabels: Record<string, string> = {
      cy: "Welsh (Cymraeg)",
      pl: "Polish (Polski)",
      ur: "Urdu (اردو)",
      ar: "Arabic (العربية)",
      es: "Spanish (Español)",
      fr: "French (Français)",
    };

    const chosen =
      langLabels[language ?? "cy"] ??
      language ??
      "Welsh (Cymraeg)";

    return NextResponse.json({
      language: chosen,
      status: "architecture-ready",
      message: `Translation to ${chosen} is not available yet. No content has been translated.`,
      translatableFieldCount: lesson.sectionsJson.length * 4,
    });

  } catch (error) {
    console.error(
      "POST /api/lessons/[id]/ai-assist error:",
      error
    );

    return NextResponse.json(
      { error: "AI assist request failed." },
      { status: 500 }
    );
  }
}
