/** A quiz cannot be submitted until every question has been checked. */
export function allQuestionsChecked(questionIds: readonly string[], checked: Record<string, boolean>): boolean {
  return questionIds.length > 0 && questionIds.every((id) => checked[id] === true);
}

/** Matching answers with identical visible text must be scored equivalently. */
export function sameVisibleAnswer(left: string | undefined, right: string | undefined): boolean {
  return left !== undefined && right !== undefined && left.trim().toLowerCase() === right.trim().toLowerCase();
}
