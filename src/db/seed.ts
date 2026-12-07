import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { db } from "./index";
import { lessons, users } from "./schema";
import { SEED_LESSONS } from "./seed-data";

let seedPromise: Promise<void> | null = null;

export async function runSeed(): Promise<void> {
  // Seed demo tutor & learner accounts idempotently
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

  const [existingTutor] = await db.select().from(users).limit(1);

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
        authorId: existingTutor?.id ?? null,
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
      const [{ value }] = await db.select({ value: count() }).from(lessons);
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
