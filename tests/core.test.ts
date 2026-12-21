import { test } from "node:test";
import assert from "node:assert/strict";
import { canListLesson } from "../src/lib/lesson-access";
import { computeFidelityScore, buildDefaultSectionTemplate } from "../src/lib/ai-engine";

const assigned = new Set(["course-a"]);
const draft = { status: "draft", authorId: "owner", courseId: "course-a" };
const published = { ...draft, status: "published" };
const owner = { id: "owner", role: "tutor" as const };
const other = { id: "other", role: "tutor" as const };
const learner = { id: "learner", role: "learner" as const };

test("private catalogue requires enrolment and protects drafts", () => {
  assert.equal(canListLesson(draft, null, assigned), false);
  assert.equal(canListLesson(published, null, assigned), false);
  assert.equal(canListLesson(draft, learner, assigned), false);
  assert.equal(canListLesson(draft, other, assigned), false);
  assert.equal(canListLesson(draft, owner, assigned), true);
  assert.equal(canListLesson(published, learner, new Set()), false);
  assert.equal(canListLesson(published, learner, assigned), true);
  assert.equal(canListLesson({ ...published, courseId: null }, learner, assigned), false);
});

test("source coverage has no artificial minimum and ignores hidden source", () => {
  const section = buildDefaultSectionTemplate("introduction", {
    unitTitle: "Safety", learningOutcome: "Understand safety", assessmentCriterion: "Explain safety", coverImage: "",
  });
  section.verbatimSource = "A unique sentence is only in hidden source.";
  const result = computeFidelityScore(section.verbatimSource, [section]);
  assert.equal(result.score, 0);
  assert.equal(result.preservedSentences, 0);
});

test("generated practice does not contain indistinguishable answer choices", async () => {
  const { transformLectureToLesson } = await import("../src/lib/ai-engine");
  const result = await transformLectureToLesson({
    qualificationTitle: "Workplace Safety", levelBadge: "Level 3", unitCode: "A1", unitTitle: "Safety",
    learningOutcome: "Understand hazards", assessmentCriterion: "Explain hazards",
    sourceLecture: "Key Definitions\nHazard: Something that can cause harm in the workplace.\nRisk: The likelihood of harm arising from a hazard in the workplace.\nControl: An action that reduces the likelihood of harm in the workplace.\n\nSteps\n1. Identify the hazards present in the workplace.\n2. Assess the likelihood and severity of harm.\n3. Record the findings and implement suitable controls.",
    preferredActivities: ["matching"], includeQuiz: true, includeKnowledgeCheck: true,
  });
  const normalize = (text: string) => text.trim().toLowerCase();
  const { validateSectionData } = await import("../src/lib/section-validation");
  let questionCount = 0;
  let matchingCount = 0;
  for (const section of result.sections) {
    assert.equal(validateSectionData(section.type, section.data), true, section.type);
    const questions = section.type === "quiz" ? section.data.questions : section.type === "knowledge-check" ? [section.data.question] : [];
    for (const question of questions) {
      questionCount++;
      const options = question.options.map((o) => normalize(o.text));
      assert.equal(new Set(options).size, options.length, question.prompt);
      assert.equal(question.options.filter((o) => o.isCorrect).length, 1);
    }
    if (section.type === "activity" && section.data.subtype === "matching" && section.data.matching) {
      matchingCount++;
      const answers = section.data.matching.pairs.map((pair) => normalize(pair.right));
      assert.equal(new Set(answers).size, answers.length);
    }
  }
  assert.ok(questionCount > 0);
  assert.ok(matchingCount > 0);
});

test("quiz completion requires every question to be checked", async () => {
  const { allQuestionsChecked } = await import("../src/lib/practice-validation");
  assert.equal(allQuestionsChecked(["a", "b", "c"], { c: true }), false);
  assert.equal(allQuestionsChecked(["a", "b", "c"], { a: true, b: true, c: true }), true);
  assert.equal(allQuestionsChecked([], {}), false);
});

test("matching scores identical visible answers equally", async () => {
  const { sameVisibleAnswer } = await import("../src/lib/practice-validation");
  assert.equal(sameVisibleAnswer(" Same definition ", "same definition"), true);
  assert.equal(sameVisibleAnswer("One", "Two"), false);
  assert.equal(sameVisibleAnswer(undefined, undefined), false);
});

test("all default section templates have valid renderer data", async () => {
  const { validateSectionData } = await import("../src/lib/section-validation");
  const { SECTION_TYPE_META } = await import("../src/types/lesson");
  for (const type of Object.keys(SECTION_TYPE_META) as (keyof typeof SECTION_TYPE_META)[]) {
    const section = buildDefaultSectionTemplate(type, { unitTitle: "Safety", learningOutcome: "Understand safety", assessmentCriterion: "Explain safety", coverImage: "" });
    assert.equal(validateSectionData(type, section.data), true, type);
    assert.equal(validateSectionData(type, {}), false, type);
  }
});

test("all generated activity subtypes have valid renderer data", async () => {
  const { validateSectionData } = await import("../src/lib/section-validation");
  const { buildActivityData } = await import("../src/lib/ai-engine");
  const subtypes = ["true-false", "fill-blanks", "matching", "drag-order", "scenario-decision", "hotspot", "reveal-cards", "quick-recap"] as const;
  for (const subtype of subtypes) {
    const data = buildActivityData(subtype, { definitions: [], steps: [], mistakes: [], examples: [], workplace: [], importantNotes: [], allSentences: ["Staff should identify hazards and take appropriate action in the workplace.", "Managers should review all risks and document the resulting safety measures.", "Employees should report hazards to the appropriate responsible person."], unitTitle: "Safety", coverImage: "/images/unit-health-safety.png" });
    assert.equal(validateSectionData("activity", data), true, subtype);
    assert.equal(validateSectionData("activity", { subtype, instructions: "test" }), false, subtype);
  }
});

test("authenticator secrets encrypt and codes validate", async () => {
  const { TOTP, Secret } = await import("otpauth");
  const { newMfaSecret, encryptMfaSecret, decryptMfaSecret, verifyMfaCode, mfaProvisioningUri } = await import("../src/lib/mfa");
  process.env.MFA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  const secret = newMfaSecret();
  const encrypted = encryptMfaSecret(secret);
  assert.notEqual(encrypted, secret);
  assert.equal(decryptMfaSecret(encrypted), secret);
  assert.match(mfaProvisioningUri(secret, "user@example.test"), /^otpauth:\/\/totp\//);
  const now = Date.now();
  const code = new TOTP({ secret: Secret.fromBase32(secret) }).generate({ timestamp: now });
  assert.equal(verifyMfaCode(secret, code, now), Math.floor(now / 30000));
  assert.equal(verifyMfaCode(secret, "not-a-code", now), null);
  delete process.env.MFA_ENCRYPTION_KEY;
});

test("quiz grading rejects invalid answers and learner view omits grading keys", async () => {
  const { gradeQuiz, redactQuizAnswers } = await import("../src/lib/quiz-assessment");
  const section = buildDefaultSectionTemplate("quiz", { unitTitle: "Safety", learningOutcome: "Understand safety", assessmentCriterion: "Explain safety", coverImage: "" });
  if (section.type !== "quiz") throw new Error("wrong section type");
  const questions = section.data.questions;
  assert.ok(questions.length > 0);
  const answers = Object.fromEntries(questions.map(q => [q.id, q.options.find(o => o.isCorrect)!.id]));
  assert.deepEqual(gradeQuiz(questions, answers), { score: questions.length, total: questions.length });
  assert.equal(gradeQuiz(questions, {}), null);
  assert.equal(gradeQuiz(questions, { ...answers, extra: "not-valid" }), null);
  const safe = redactQuizAnswers([section])[0];
  assert.equal(safe.type, "quiz");
  if (safe.type !== "quiz") throw new Error("wrong section type");
  for (const question of safe.data.questions) {
    assert.equal(question.explanation, "");
    assert.equal(question.options.some(option => option.isCorrect), false);
    assert.equal(question.options.some(option => option.whyIncorrect !== undefined), false);
  }
});
