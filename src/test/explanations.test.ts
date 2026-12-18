import { describe, expect, it } from "vitest";
import { EXPLANATION_SEED, explanationInput, explanationStage, publicExplanationCards } from "@/lib/explanations";
import { getSeedDB } from "@/lib/store";
describe("Lesson explanation rules", () => {
  it("keeps public learning content without exposing teacher ownership or creation metadata", () => {
    const card = EXPLANATION_SEED[0]!;
    const rows = publicExplanationCards([{ ...card, owner_id: "22222222-2222-4222-8222-222222222222", created_at: "2026-12-18T08:00:00Z", private_note: "not public" }]);
    expect(rows).toEqual([{ id: card.id, lesson_id: card.lesson_id, card_order: card.card_order, arabic_text: card.arabic_text, english_example: card.english_example, owner_id: null, created_at: "" }]);
  });
  it("provides 4 ordered cards and Arabic-explained questions for every seeded lesson including Grade 5 Unit 1", () => {
    const db = getSeedDB();
    const g5u1 = ["g5-u1-l1", "g5-u1-l2", "g5-u1-l3", "g5-u1-l4", "g5-u1-l5", "g5-u1-l6", "g5-u1-l7", "g5-u1-l8"];
    for (const id of g5u1) {
      const lesson = db.lessons.find((l) => l.id === id);
      expect(lesson?.grade).toBe(5);
      expect(lesson?.unit).toBe("Unit 1 - Back to School");
    }
    const g8u1 = Array.from({ length: 8 }, (_, i) => `g8-u1-l${i + 1}`);
    for (const id of g8u1) expect(db.lessons.find((l) => l.id === id)?.grade).toBe(8);
    for (const id of ["g3-u1-l1", "g3-u1-l2", ...g5u1, ...g8u1, "g5-u2", "g5-u3"]) {
      const cards = EXPLANATION_SEED.filter(c => c.lesson_id === id);
      expect(cards.map(c => c.card_order)).toEqual([1, 2, 3, 4]);
      const qs = db.questions.filter(q => q.lesson_id === id);
      expect(qs.length).toBeGreaterThanOrEqual(2);
      expect(qs.every(q => q.explanation_ar.trim().length > 0 && q.correct_index >= 0 && q.correct_index < q.options.length)).toBe(true);
    }
  });
  it("keeps the student in explanations until the last card", () => {
    expect(explanationStage(0, 4)).toBe("explanation"); expect(explanationStage(2, 4)).toBe("explanation"); expect(explanationStage(3, 4)).toBe("questions");
  });
  it("rejects fewer than three cards and duplicate orders", () => {
    const cards = EXPLANATION_SEED.filter(c => c.lesson_id === "g5-u3");
    expect(explanationInput.safeParse({ lesson_id: "g5-u3", cards: cards.slice(0, 2) }).success).toBe(false);
    expect(explanationInput.safeParse({ lesson_id: "g5-u3", cards: cards.map(c => ({ ...c, card_order: 1 })) }).success).toBe(false);
  });
});