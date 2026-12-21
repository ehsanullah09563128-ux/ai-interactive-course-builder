import type { UserSummary } from "@/types/lesson";

/** Private by default. Course enrolment never grants access to drafts. */
export function canListLesson(
  lesson: { status: string; authorId: string | null; courseId: string | null },
  user: Pick<UserSummary, "id" | "role"> | null,
  enrolledCourseIds: ReadonlySet<string>
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "tutor") return lesson.authorId === user.id;
  return lesson.status === "published" && !!lesson.courseId && enrolledCourseIds.has(lesson.courseId);
}
