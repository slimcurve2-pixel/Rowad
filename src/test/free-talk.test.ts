import { describe, it, expect } from "vitest";
import { freeTalkAllowedGrade, freeTalkUnlocked, secondsLeft } from "@/lib/free-talk";
describe("free talk rules", () => {
  it("is for Grade 5 and above", () => { expect(freeTalkAllowedGrade(3)).toBe(false); expect(freeTalkAllowedGrade(5)).toBe(true); expect(freeTalkAllowedGrade(8)).toBe(true); });
  it("is free in launch mode, subscribers only in paid mode", () => { expect(freeTalkUnlocked("free", false)).toBe(true); expect(freeTalkUnlocked("paid", false)).toBe(false); expect(freeTalkUnlocked("paid", true)).toBe(true); });
  it("daily limit is 5 minutes", () => { expect(secondsLeft(0)).toBe(300); expect(secondsLeft(290)).toBe(10); expect(secondsLeft(400)).toBe(0); });
});
