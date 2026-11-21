import { useSyncExternalStore } from "react";

// Shapes mirror future Supabase tables: lessons, questions, attempts, teachers_revenue.
export type Lesson = { id: string; grade: 3 | 5; subject: string; unit: string; title: string };
export type Question = {
  id: string; lesson_id: string; grade: 3 | 5; subject: string; unit: string; skill: string;
  question: string; options: string[]; correct_index: number; explanation_ar: string;
};
export type Attempt = {
  id: string; student_name: string; grade: 3 | 5; lesson_id: string; teacher_code: string | null;
  answers: { question_id: string; chosen: number; correct: boolean }[]; score: number; total: number; created_at: string;
};
export type Teacher = { code: string; name: string; share_percent: number };
export type Settings = { mode: "free" | "paid"; monthly_price: number; default_share: number };
export type DB = { lessons: Lesson[]; questions: Question[]; attempts: Attempt[]; teachers: Teacher[]; settings: Settings };

const q = (id: string, lesson_id: string, grade: 3 | 5, unit: string, skill: string, question: string, options: string[], correct_index: number, explanation_ar: string): Question =>
  ({ id, lesson_id, grade, subject: "English", unit, skill, question, options, correct_index, explanation_ar });

const seed: DB = {
  lessons: [
    { id: "g3-u1", grade: 3, subject: "English", unit: "Unit 1 - My Family", title: "Family members" },
    { id: "g3-u2", grade: 3, subject: "English", unit: "Unit 2 - Colours & Toys", title: "Colours and toys" },
    { id: "g5-u2", grade: 5, subject: "English", unit: "Unit 2 - Daily Routines", title: "Present simple" },
    { id: "g5-u3", grade: 5, subject: "English", unit: "Unit 3 - Food", title: "Countable & uncountable" },
  ],
  questions: [
    q("q1", "g3-u1", 3, "Unit 1 - My Family", "Vocabulary", "My father's brother is my ______.", ["sister", "uncle", "mother", "teacher"], 1, "أخ الأب يُسمّى uncle (العم أو الخال)."),
    q("q2", "g3-u1", 3, "Unit 1 - My Family", "Vocabulary", "My mother's mother is my ______.", ["grandmother", "aunt", "cousin", "brother"], 0, "أم الأم هي الجدة grandmother."),
    q("q3", "g3-u1", 3, "Unit 1 - My Family", "Grammar", "This ______ my sister.", ["are", "am", "is", "be"], 2, "مع المفرد this نستخدم is."),
    q("q4", "g3-u2", 3, "Unit 2 - Colours & Toys", "Vocabulary", "The sky is ______.", ["red", "blue", "green", "black"], 1, "لون السماء أزرق = blue."),
    q("q5", "g3-u2", 3, "Unit 2 - Colours & Toys", "Grammar", "I have ______ ball.", ["a", "an", "two", "some"], 0, "قبل الكلمة التي تبدأ بحرف ساكن مثل ball نستخدم a."),
    q("q6", "g5-u2", 5, "Unit 2 - Daily Routines", "Grammar", "She ______ to school every morning.", ["go", "goes", "going", "gone"], 1, "مع الضمير المفرد She في المضارع البسيط نضيف (es) للفعل الأساسي ليصبح goes."),
    q("q7", "g5-u2", 5, "Unit 2 - Daily Routines", "Grammar", "They ______ breakfast at 7 o'clock.", ["has", "having", "have", "had to"], 2, "مع الجمع They لا نضيف s للفعل، فنقول have."),
    q("q8", "g5-u2", 5, "Unit 2 - Daily Routines", "Vocabulary", "I brush my ______ before bed.", ["teeth", "shoes", "books", "hair cut"], 0, "نُفرّش الأسنان = brush my teeth."),
    q("q9", "g5-u3", 5, "Unit 3 - Food", "Grammar", "How ______ milk do you drink?", ["many", "much", "lot", "few"], 1, "الحليب غير معدود لذلك نستخدم much."),
    q("q10", "g5-u3", 5, "Unit 3 - Food", "Grammar", "How ______ apples are there?", ["much", "many", "any", "little"], 1, "التفاح معدود (جمع) لذلك نستخدم many."),
  ],
  attempts: [],
  teachers: [{ code: "TCH-101", name: "Ms. Huda", share_percent: 25 }],
  settings: { mode: "free", monthly_price: 3, default_share: 25 },
};

const KEY = "eng-primary-db-v1";
let db: DB = seed;
let loaded = false;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const raw = localStorage.getItem(KEY); if (raw) db = { ...seed, ...JSON.parse(raw) }; } catch { /* ignore */ }
}
export function update(fn: (d: DB) => DB) {
  load(); db = fn(db); localStorage.setItem(KEY, JSON.stringify(db)); listeners.forEach((l) => l());
}
export function useDB(): DB {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => { load(); return db; },
    () => seed,
  );
}
export const uid = () => Math.random().toString(36).slice(2, 10);

/** Teacher revenue: active referred students × price × share%. Zero in free mode. */
export function teacherRevenue(d: DB, t: Teacher) {
  const students = new Set(d.attempts.filter((a) => a.teacher_code === t.code).map((a) => a.student_name.trim().toLowerCase()));
  const gross = d.settings.mode === "paid" ? students.size * d.settings.monthly_price : 0;
  return { students: students.size, gross, share: Math.round(gross * t.share_percent) / 100 };
}

/** Parses "Question | opt1 | *opt2 | opt3 | explanation_ar" lines or a JSON array. */
export function parseQuestions(text: string, lesson: Lesson): Question[] {
  const t = text.trim();
  if (t.startsWith("[")) {
    const arr = JSON.parse(t) as Partial<Question>[];
    return arr.map((x) => ({ ...q(uid(), lesson.id, lesson.grade, x.unit ?? lesson.unit, x.skill ?? "General", x.question ?? "", x.options ?? [], x.correct_index ?? 0, x.explanation_ar ?? "") }));
  }
  return t.split("\n").filter((l) => l.includes("|")).map((line) => {
    const parts = line.split("|").map((s) => s.trim());
    const question = parts[0] ?? "";
    const expl = parts.length > 5 ? parts[parts.length - 1]! : "";
    const opts = parts.slice(1, expl ? -1 : undefined);
    const ci = Math.max(0, opts.findIndex((o) => o.startsWith("*")));
    return q(uid(), lesson.id, lesson.grade, lesson.unit, "General", question, opts.map((o) => o.replace(/^\*/, "")), ci, expl);
  });
}
