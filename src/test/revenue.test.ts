import { describe, it, expect } from "vitest";
import { teacherRevenue, type DB } from "@/lib/store";
const base = (mode: "free" | "paid"): DB => ({ lessons: [], questions: [], teachers: [], lesson_explanations: [], progress: { lessons: {}, activity_dates: [] }, review_items: [], class_memberships: [], settings: { mode, monthly_price: 4, default_share: 25 },
  attempts: ["Ali", "ali", "Sara"].map((n, i) => ({ id: String(i), student_name: n, grade: 3, lesson_id: "x", teacher_code: "TCH-101", answers: [], score: 0, total: 1, created_at: "" })) });
const t = { code: "TCH-101", name: "T", share_percent: 25 };
describe("teacher revenue share", () => {
  it("is zero in free launch mode", () => expect(teacherRevenue(base("free"), t).share).toBe(0));
  it("pays 25% of unique referred students × price in paid mode", () => {
    const r = teacherRevenue(base("paid"), t); expect(r.students).toBe(2); expect(r.share).toBe(2);
  });
});
