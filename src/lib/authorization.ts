
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { users, lessons, enrollments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import type { UserSummary } from "@/types/lesson";

export async function getAuthenticatedUser(): Promise<UserSummary | null> {
  try {
    const tokenUser = await getCurrentUser();

    if (!tokenUser) {
      return null;
    }

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        organisation: users.organisation,
      })
      .from(users)
      .where(and(eq(users.id, tokenUser.id), eq(users.active, true)))
      .limit(1);

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organisation: user.organisation,
    };
  } catch {
    return null;
  }
}

export async function requireTutor(): Promise<{
  user: UserSummary | null;
  error: string | null;
  status: number;
}> {
  const user = await getAuthenticatedUser();

  if (!user) {
    return {
      user: null,
      error: "Authentication required. Please log in.",
      status: 401,
    };
  }

  if (user.role !== "tutor") {
    return {
      user: null,
      error: "Access denied. Tutor permissions are required.",
      status: 403,
    };
  }

  return {
    user,
    error: null,
    status: 200,
  };
}

export async function requireLessonOwner(
  lessonId: string
): Promise<{
  user: UserSummary | null;
  lesson: typeof lessons.$inferSelect | null;
  error: string | null;
  status: number;
}> {
  const tutorResult = await requireTutor();

  if (!tutorResult.user) {
    return {
      user: null,
      lesson: null,
      error: tutorResult.error,
      status: tutorResult.status,
    };
  }

  try {
    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);

    if (!lesson) {
      return {
        user: null,
        lesson: null,
        error: "Lesson not found.",
        status: 404,
      };
    }

    if (lesson.authorId !== tutorResult.user.id) {
      return {
        user: null,
        lesson: null,
        error: "Access denied. You do not own this lesson.",
        status: 403,
      };
    }

    return {
      user: tutorResult.user,
      lesson,
      error: null,
      status: 200,
    };
  } catch {
    return {
      user: null,
      lesson: null,
      error: "Unable to verify lesson ownership.",
      status: 500,
    };
  }
}

export async function requireAdmin() {
  const user = await getAuthenticatedUser();
  if (!user) return { user: null, error: "Authentication required.", status: 401 };
  if (user.role !== "admin") return { user: null, error: "Administrator access required.", status: 403 };
  return { user, error: null, status: 200 };
}

export async function getEnrolledCourseIds(user: UserSummary | null): Promise<Set<string>> {
  if (!user || user.role !== "learner") return new Set();
  const rows = await db.select({ id: enrollments.courseId }).from(enrollments).where(eq(enrollments.learnerId, user.id));
  return new Set(rows.map((row) => row.id));
}
