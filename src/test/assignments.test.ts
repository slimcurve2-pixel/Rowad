import { describe, it, expect } from "vitest";
import { gradeAnswers, spellingLetters, assignmentInput } from "@/lib/assignments";
const qs = [{ id: "1", question: "She ___", options: ["go", "goes"], correct_index: 1, explanation_ar: "مع She نستخدم goes" }];
describe("Teacher assignments and spelling", () => {
  it("scores student answers against the teacher answer", () => {
    expect(gradeAnswers(qs, [1])).toEqual({ score: 1, total: 1 });
    expect(gradeAnswers(qs, [0])).toEqual({ score: 0, total: 1 });
  });
  it("requires valid answers for every question", () => {
    expect(() => gradeAnswers(qs, [])).toThrow();
    expect(() => gradeAnswers(qs, [2])).toThrow();
  });
  it("spells English words in their correct order", () => {
    expect(spellingLetters("Tuesday")).toBe("T · u · e · s · d · a · y");
  });
  it("rejects an answer key outside the options", () => {
    expect(assignmentInput.safeParse({ title: "Test", kind: "quiz", grade: 3, instructions: "", questions: [{ ...qs[0], correct_index: 3 }] }).success).toBe(false);
  });
});