
import bcrypt from "bcryptjs";
import { count, inArray } from "drizzle-orm";
import { db } from "./index";
import { lessons, users } from "./schema";
import { SEED_LESSONS } from "./seed-data";

let seedPromise: Promise<void> | null = null;

const DEMO_ACCOUNTS = [
  "tutor@qualcraft.ac.uk",
  "learner@qualcraft.ac.uk",
];

export async function runSeed(): Promise<void> {
  // Never create publicly known demo accounts in production.
  if (process.env.NODE_ENV !== "production") {
    const tutorHash = await bcrypt.hash("TutorPass123!", 10);
    const learnerHash = await bcrypt.hash("LearnerPass123!", 10);

    await db
      .insert(users)
      .values([
        {
          name: "Dr. Eleanor Hughes",
          email: "tutor@qualcraft.ac.uk",
          passwordHash: tutorHash,
          role: "tutor",
          organisation: "QualCraft UK College",
        },
        {
          name: "Callum Patel",
          email: "learner@qualcraft.ac.uk",
          passwordHash: learnerHash,
          role: "learner",
          organisation: "QualCraft UK College",
        },
      ])
      .onConflictDoNothing({ target: users.email });
  }

  // Shared demo lessons are seeded in both development and production.
  const baseTime = Date.now() - 1000 * 60 * 60 * 24;

  for (let i = 0; i < SEED_LESSONS.length; i++) {
    const item = SEED_LESSONS[i];
    const ts = new Date(baseTime - i * 1000 * 60 * 60);

    await db
      .insert(lessons)
      .values({
        slug: item.slug,
        qualificationTitle: item.qualificationTitle,
        levelBadge: item.levelBadge,
        awardingBody: item.awardingBody,
        unitCode: item.unitCode,
        unitTitle: item.unitTitle,
        learningOutcome: item.learningOutcome,
        assessmentCriterion: item.assessmentCriterion,
        estimatedMinutes: item.estimatedMinutes,
        coverImage: item.coverImage,
        sourceLecture: item.sourceLecture,
        sectionsJson: item.sectionsJson,
        fidelityScore: item.fidelityScore,
        status: item.status,

        // Demo lessons are shared, not owned by an individual tutor.
        authorId: null,

        aiMetadata: item.aiMetadata,
        createdAt: ts,
        updatedAt: ts,
      })
      .onConflictDoNothing({ target: lessons.slug });
  }
}

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      // Remove old public demo accounts from production databases.
      // Their associated lesson/progress references use onDelete: set null.
      if (process.env.NODE_ENV === "production") {
        await db
          .delete(users)
          .where(inArray(users.email, DEMO_ACCOUNTS));
      }

      // Seed lessons only when the lessons table is empty.
      const [{ value }] = await db
        .select({ value: count() })
        .from(lessons);

      if (Number(value) === 0) {
        await runSeed();
      }
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();

  return seedPromise;
}
