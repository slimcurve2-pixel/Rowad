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
  { id: "d-g8-weather", grade: 8, lesson_id: "g8-u1-l1", title: "Weather in Sudan", title_ar: "الطقس في السودان", turns: [
    { partner: "What is the weather like in the north of Sudan?", expected: "It is very dry and there is not enough rain", hint_ar: "استخدم not enough: there is not enough rain" },
    { partner: "When does Khartoum usually have rain?", expected: "Khartoum usually has rain from July to September", hint_ar: "from ... to ... للمدة" },
    { partner: "What do we call sandstorms in Sudan?", expected: "They are called haboobs", hint_ar: "They are called ..." },
  ] },
  { id: "d-g8-protect", grade: 8, lesson_id: "g8-u1-l4", title: "Protecting the environment", title_ar: "حماية البيئة", turns: [
    { partner: "How can we protect the environment?", expected: "We can recycle our rubbish", hint_ar: "We can ثم الفعل" },
    { partner: "Why is a clean environment important?", expected: "A clean environment protects us from diseases", hint_ar: "protects us from diseases تحمينا من الأمراض" },
    { partner: "What can we do on World Environment Day?", expected: "Let's clean the town", hint_ar: "اقترح بـ Let's" },
  ] },
  { id: "d-g8-danger", grade: 8, lesson_id: "g8-u1-l7", title: "Animals in danger", title_ar: "حيوانات في خطر", turns: [
    { partner: "Why are white rhinos in danger?", expected: "Because people hunt them for their horns", hint_ar: "Because ... للسبب" },
    { partner: "Why are pandas losing their homes?", expected: "Because people are cutting down the forests", hint_ar: "cutting down the forests قطع الغابات" },
    { partner: "What do we need to do to save these animals?", expected: "We need to stop cutting down trees", hint_ar: "We need to ..." },
  ] },
  { id: "d-g8-superlatives", grade: 8, lesson_id: "g8-u1-l2", title: "World quiz", title_ar: "مسابقة العالم", turns: [
    { partner: "What is the biggest desert in the world?", expected: "The biggest desert is the Sahara Desert", hint_ar: "the biggest أكبر" },
    { partner: "What is the highest mountain in Africa?", expected: "The highest mountain is Mount Kilimanjaro", hint_ar: "the highest أعلى" },
    { partner: "What is the longest river in the world?", expected: "I think the longest river is the Nile", hint_ar: "I think ... أعتقد" },
  ] },
  { id: "d-g8-frog", grade: 8, lesson_id: "g8-u1-l6", title: "A frog's life cycle", title_ar: "دورة حياة الضفدع", turns: [
    { partner: "What happens first?", expected: "First, the eggs hatch into tadpoles", hint_ar: "ابدأ بـ First" },
    { partner: "What happens then?", expected: "Then, the young frog grows legs", hint_ar: "Then ثم" },
    { partner: "What happens finally?", expected: "Finally, it is a frog", hint_ar: "Finally أخيرًا" },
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
