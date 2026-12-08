import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type {
  ActivityAttempt,
  LessonAiMetadata,
  LessonSection,
} from "@/types/lesson";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"tutor" | "learner">().notNull().default("learner"),
  organisation: text("organisation").notNull().default("Inspire London College"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  qualificationTitle: text("qualification_title").notNull(),
  levelBadge: text("level_badge").notNull().default("RQF Level 3"),
  awardingBody: text("awarding_body").notNull().default("UK Regulated Qualification"),
  unitCode: text("unit_code").notNull().default("Unit 1"),
  unitTitle: text("unit_title").notNull(),
  learningOutcome: text("learning_outcome").notNull(),
  assessmentCriterion: text("assessment_criterion").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull().default(12),
  coverImage: text("cover_image").notNull().default("/images/unit-health-safety.png"),
  sourceLecture: text("source_lecture").notNull(),
  sectionsJson: jsonb("sections_json").$type<LessonSection[]>().notNull(),
  fidelityScore: integer("fidelity_score").notNull().default(100),
  status: text("status").$type<"draft" | "published">().notNull().default("published"),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  aiMetadata: jsonb("ai_metadata").$type<LessonAiMetadata>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    sessionKey: text("session_key").notNull(),
    completedSectionIds: jsonb("completed_section_ids").$type<string[]>().notNull().default([]),
    unlockedIndex: integer("unlocked_index").notNull().default(0),
    currentSectionIndex: integer("current_section_index").notNull().default(0),
    activityResults: jsonb("activity_results")
      .$type<Record<string, ActivityAttempt>>()
      .notNull()
      .default({}),
    quizScore: integer("quiz_score").notNull().default(0),
    quizTotal: integer("quiz_total").notNull().default(0),
    completionPercent: integer("completion_percent").notNull().default(0),
    isCompleted: boolean("is_completed").notNull().default(false),
    reflections: jsonb("reflections").$type<Record<string, string>>().notNull().default({}),
    flashcardMastery: jsonb("flashcard_mastery")
      .$type<Record<string, "got-it" | "review">>()
      .notNull()
      .default({}),
    timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("lesson_progress_lesson_session_idx").on(table.lessonId, table.sessionKey)]
);
