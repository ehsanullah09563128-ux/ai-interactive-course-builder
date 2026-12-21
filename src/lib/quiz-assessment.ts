import type { LessonSection, QuizQuestion } from "@/types/lesson";

/** Remove scoring keys from learner-facing quiz data. Other activities remain practice. */
export function redactQuizAnswers(sections: LessonSection[]): LessonSection[] {
  return sections.map(section => {
    if (section.type !== "quiz") return section;
    return { id: section.id, type: section.type, title: section.title, subtitle: section.subtitle, presentationStyle: section.presentationStyle, isAiGenerated: section.isAiGenerated, fidelityTag: section.fidelityTag, estimatedMinutes: section.estimatedMinutes, data: { instructions: section.data.instructions, passingPercent: section.data.passingPercent, questions: section.data.questions.map(question => {
      const correctTexts = new Set(question.options.filter(o => o.isCorrect).map(o => o.text.trim().toLowerCase()));
      const seen = new Set<string>();
      const options = question.options.filter(option => {
        const text = option.text.trim().toLowerCase();
        if (seen.has(text) || (!option.isCorrect && correctTexts.has(text))) return false;
        seen.add(text); return true;
      }).map(option => ({ id: option.id, text: option.text, isCorrect: false }));
      return { id: question.id, prompt: question.prompt, difficulty: question.difficulty, sourceReference: question.sourceReference, explanation: "", options };
    }) } };
  });
}

export function gradeQuiz(questions: QuizQuestion[], selections: Record<string, string>): { score: number; total: number } | null {
  if (!questions.length || Object.keys(selections).length !== questions.length || new Set(questions.map(q => q.id)).size !== questions.length) return null;
  let score = 0;
  for (const question of questions) {
    if (question.options.filter(o => o.isCorrect).length !== 1 || new Set(question.options.map(o => o.id)).size !== question.options.length) return null;
    const chosen = question.options.find(o => o.id === selections[question.id]);
    if (!chosen) return null;
    if (chosen.isCorrect) score++;
  }
  return { score, total: questions.length };
}
