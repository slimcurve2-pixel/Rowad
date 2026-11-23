import { useSyncExternalStore } from "react";
import { EXPLANATION_SEED, type LessonExplanation } from "./explanations";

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
export type DB = { lessons: Lesson[]; questions: Question[]; attempts: Attempt[]; teachers: Teacher[]; settings: Settings; lesson_explanations: LessonExplanation[] };

const q = (id: string, lesson_id: string, grade: 3 | 5, unit: string, skill: string, question: string, options: string[], correct_index: number, explanation_ar: string): Question =>
  ({ id, lesson_id, grade, subject: "English", unit, skill, question, options, correct_index, explanation_ar });

const seed: DB = {
  lesson_explanations: EXPLANATION_SEED,
  lessons: [
    { id: "g3-u1-l1", grade: 3, subject: "English", unit: "Unit 1 - Welcome Back to English", title: "Lesson 1 - A new pupil" },
    { id: "g3-u1-l2", grade: 3, subject: "English", unit: "Unit 1 - Welcome Back to English", title: "Lesson 2 - Days of the week" },
    { id: "g5-u2", grade: 5, subject: "English", unit: "Unit 2 - Daily Routines", title: "Present simple" },
    { id: "g5-u3", grade: 5, subject: "English", unit: "Unit 3 - Food", title: "Countable & uncountable" },
  ],
  questions: [
    q("a0", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "Good morning, ______.", ["class", "night", "bye", "sorry"], 0, "المعلم يحيي التلاميذ بقوله Good morning, class أي صباح الخير يا فصل."),
    q("a1", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Reading", "The teacher's name is ______.", ["Mr Ahmed", "Mr Gamar", "Mr Hassan", "Mr Osman"], 1, "في الدرس اسم المعلم هو Mr Gamar."),
    q("a2", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Reading", "Hassan is a new ______.", ["teacher", "pupil", "father", "school"], 1, "حسن تلميذ جديد = a new pupil."),
    q("a3", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Grammar", "Hassan is ______ El Fashir.", ["from", "in front", "behind", "next"], 0, "نستخدم from للتعبير عن المكان الذي جاء منه الشخص: He is from El Fashir."),
    q("a4", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "Please sit ______ to Ahmed.", ["next", "front", "behind", "on"], 0, "next to تعني بجانب."),
    q("a5", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "Hassan is in front of Osman and ______ Mustafa.", ["behind", "next", "from", "to"], 0, "behind تعني خلف، و in front of تعني أمام."),
    q("a6", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Grammar", "This ______ Hassan.", ["are", "am", "is", "be"], 2, "مع This (مفرد) نستخدم is."),
    q("a7", "g3-u1-l1", 3, "Unit 1 - Welcome Back to English", "Grammar", "He's from El Fashir. \"He's\" means ______.", ["He has", "He is", "He was", "His"], 1, "He's هي اختصار He is."),
    q("b0", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "Sunday, Monday, ______, Wednesday.", ["Friday", "Tuesday", "Saturday", "Thursday"], 1, "بعد Monday (الاثنين) يأتي Tuesday (الثلاثاء)."),
    q("b1", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "Wednesday and ______.", ["Thursday", "Sunday", "Monday", "Tuesday"], 0, "بعد Wednesday (الأربعاء) يأتي Thursday (الخميس)."),
    q("b2", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "______ and Saturday.", ["Sunday", "Monday", "Friday", "Tuesday"], 2, "يوم الجمعة Friday ويليه السبت Saturday."),
    q("b3", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Reading", "Is Friday a school day or a free day? Friday is a ______ day.", ["school", "free", "bad", "new"], 1, "الجمعة يوم عطلة = a free day."),
    q("b4", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Grammar", "What do you do on Tuesday? I ______ to school.", ["go", "goes", "going", "am"], 0, "مع I نستخدم الفعل بدون s: I go to school."),
    q("b5", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Reading", "Is Monday a school day? Yes, Monday is a ______ day.", ["free", "school", "sleep", "play"], 1, "الاثنين يوم دراسي = a school day."),
    q("b6", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "How many days are in a week?", ["five", "six", "seven", "eight"], 2, "أيام الأسبوع سبعة = seven."),
    q("b7", "g3-u1-l2", 3, "Unit 1 - Welcome Back to English", "Vocabulary", "The day after Saturday is ______.", ["Friday", "Sunday", "Monday", "Thursday"], 1, "بعد السبت Saturday يأتي الأحد Sunday."),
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

const KEY = "eng-primary-db-v2";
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
    const expl = parts.length > 5 ? (parts[parts.length - 1] ?? "") : "";
    const opts = parts.slice(1, expl ? -1 : undefined);
    const ci = Math.max(0, opts.findIndex((o) => o.startsWith("*")));
    return q(uid(), lesson.id, lesson.grade, lesson.unit, "General", question, opts.map((o) => o.replace(/^\*/, "")), ci, expl);
  });
}
