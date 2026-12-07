import { describe, it, expect } from "vitest";
import { scoreSpeech } from "@/lib/dialogues";
describe("scoreSpeech", () => {
  it("full match scores 100", () => expect(scoreSpeech("I go to school.", "I go to school").score).toBe(100));
  it("partial match lists missing words", () => {
    const r = scoreSpeech("I go school", "I go to school");
    expect(r.score).toBe(75); expect(r.missing).toEqual(["to"]);
  });
  it("ignores case and apostrophes", () => expect(scoreSpeech("no it cant climb trees", "No, it can't climb trees").score).toBe(100));
});
