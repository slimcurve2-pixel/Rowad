export type Turn = { partner: string; expected: string; hint_ar: string };
export type Dialogue = { id: string; grade: number; lesson_id: string; title: string; title_ar: string; turns: Turn[] };

export const DIALOGUES: Dialogue[] = [
  { id: "d-g3-greet", grade: 3, lesson_id: "g3-u1-l1", title: "Meeting a new pupil", title_ar: "التعارف مع تلميذ جديد", turns: [
    { partner: "Good morning, class!", expected: "Good morning, Mr Gamar", hint_ar: "رُدّ التحية على المعلم: Good morning ثم اسمه" },
    { partner: "Hello! I'm Hassan. What's your name?", expected: "My name is Ali", hint_ar: "قل اسمك: My name is ثم اسمك" },
    { partner: "Where are you from?", expected: "I am from Khartoum", hint_ar: "قل من أين أنت: I am from ثم مدينتك" },
    { partner: "Who is next to you?", expected: "Hassan is next to me", hint_ar: "استخدم next to بمعنى بجانب" },
  ] },
  { id: "d-g3-days", grade: 3, lesson_id: "g3-u1-l2", title: "Days of the week", title_ar: "أيام الأسبوع", turns: [
    { partner: "What do you do on Tuesday?", expected: "I go to school", hint_ar: "قل: أذهب إلى المدرسة I go to school" },
    { partner: "Is Friday a school day?", expected: "No, Friday is a free day", hint_ar: "الجمعة يوم عطلة: Friday is a free day" },
    { partner: "What day comes after Sunday?", expected: "Monday", hint_ar: "اليوم بعد الأحد هو الإثنين Monday" },
  ] },
  { id: "d-g5-timetable", grade: 5, lesson_id: "g5-u1-l1", title: "Our timetable", title_ar: "جدول الحصص", turns: [
    { partner: "When is Science on Sunday?", expected: "Science is at eight o'clock", hint_ar: "اذكر الوقت: Science is at ثم الساعة" },
    { partner: "What is your favourite subject?", expected: "My favourite subject is Maths", hint_ar: "قل: مادتي المفضلة My favourite subject is" },
    { partner: "Do you have English on Monday?", expected: "Yes, I have English on Monday", hint_ar: "أجب بـ Yes ثم أعد الجملة" },
  ] },
  { id: "d-g5-holiday", grade: 5, lesson_id: "g5-u1-l2", title: "My holiday", title_ar: "عطلتي", turns: [
    { partner: "Where were you in the holiday?", expected: "I was in Port Sudan", hint_ar: "استخدم الماضي was: I was in ثم المكان" },
    { partner: "Was it hot?", expected: "Yes, it was very hot", hint_ar: "أجب بـ Yes, it was ..." },
    { partner: "Were your friends with you?", expected: "No, they were not with me", hint_ar: "مع الجمع نستخدم were" },
  ] },
  { id: "d-g5-animals", grade: 5, lesson_id: "g5-u1-l4", title: "Talking about animals", title_ar: "الحديث عن الحيوانات", turns: [
    { partner: "Can the secretary bird fly?", expected: "Yes, it can fly", hint_ar: "استخدم can: Yes, it can fly" },
    { partner: "Can a crocodile climb trees?", expected: "No, it can't climb trees", hint_ar: "للنفي استخدم can't" },
    { partner: "Where do ostriches live?", expected: "Ostriches live in deserts", hint_ar: "النعام يعيش في الصحاري: in deserts" },
  ] },
];

const norm = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

/** Word-overlap score 0–100 between what the student said and the expected sentence. Names/places differ freely only via hint; we score all words. */
export function scoreSpeech(said: string, expected: string): { score: number; missing: string[] } {
  const exp = norm(expected);
  const got = new Set(norm(said));
  if (!exp.length) return { score: 0, missing: [] };
  const missing = exp.filter((w) => !got.has(w));
  return { score: Math.round(((exp.length - missing.length) / exp.length) * 100), missing };
}

export function feedbackAr(score: number) {
  if (score >= 85) return "ممتاز! نطقك واضح وصحيح 🌟";
  if (score >= 60) return "جيد جدًا! انتبه للكلمات الناقصة وحاول مرة أخرى.";
  return "حاول مرة أخرى ببطء، واستمع للنطق أولًا.";
}
