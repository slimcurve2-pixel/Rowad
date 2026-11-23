import { describe, expect, it } from "vitest";
import { EXPLANATION_SEED, explanationInput, explanationStage } from "@/lib/explanations";
describe("Lesson explanation rules", () => {
  it("provides 3–4 ordered cards for all four existing lessons", () => {
    for (const id of ["g3-u1-l1", "g3-u1-l2", "g5-u2", "g5-u3"]) {
      const cards = EXPLANATION_SEED.filter(c => c.lesson_id === id);
      expect(cards.length).toBeGreaterThanOrEqual(3); expect(cards.length).toBeLessThanOrEqual(4);
      expect(cards.map(c => c.card_order)).toEqual([1, 2, 3, 4]);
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