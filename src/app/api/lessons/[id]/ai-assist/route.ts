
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
import { getAuthenticatedUser } from "@/lib/authorization";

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

    const isOwner =
      user?.role === "tutor" && lesson.authorId === user.id;

    // Public users and learners can only use published lessons.
    if (lesson.status === "draft" && !isOwner) {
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
        note: "Plain-English reading support generated directly from your tutor's content without altering academic meaning.",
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
      message: `Structured JSON translation adapter ready for ${chosen}. Connect an LLM translation key (e.g. OPENAI_API_KEY) to translate section fields dynamically while preserving UK statutory terms and citation keys.`,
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
