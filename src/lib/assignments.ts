import { z } from "zod";

export const assignmentQuestion = z.object({
  id: z.string().min(1).max(100), question: z.string().min(1).max(1000),
  options: z.array(z.string().min(1).max(300)).min(2).max(6),
  correct_index: z.number().int().min(0), explanation_ar: z.string().max(2000),
}).refine(q => q.correct_index < q.options.length, "Invalid correct answer");
export const assignmentInput = z.object({
  title: z.string().trim().min(1).max(120), kind: z.enum(["quiz", "exercise"]),
  grade: z.union([z.literal(3), z.literal(5), z.literal(8)]), instructions: z.string().max(2000),
  questions: z.array(assignmentQuestion).min(1).max(50),
});
export type AssignmentQuestion = z.infer<typeof assignmentQuestion>;
export function gradeAnswers(questions: AssignmentQuestion[], answers: number[]) {
  if (answers.length !== questions.length || answers.some((a, i) => !Number.isInteger(a) || a < 0 || a >= (questions[i]?.options.length ?? 0))) throw new Error("أجب عن جميع الأسئلة / Answer every question");
  return { score: questions.filter((q, i) => q.correct_index === answers[i]).length, total: questions.length };
}
export function spellingLetters(text: string) {
  return (text.match(/[a-z]/gi) ?? []).join(" · ");
}