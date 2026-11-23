import { z } from "zod";
export type LessonExplanation = { id: string; lesson_id: string; card_order: number; arabic_text: string; english_example: string; owner_id: string | null; created_at: string };
const content: Record<string, [string, string][]> = {
  "g3-u1-l1": [
    ["نحيّي زملاءنا في الصباح بقول صباح الخير. كلمة class تعني الفصل أو تلاميذ الفصل.", "Good morning, class."],
    ["عندما نقدّم شخصًا نستخدم This is ثم اسمه. كلمة pupil تعني تلميذًا.", "This is Hassan. He is a new pupil."],
    ["نستخدم from لنقول من أين جاء الشخص. حسن من الفاشر.", "Hassan is from El Fashir."],
    ["نستخدم next to عندما يكون شخص بجانب شخص آخر.", "Please sit next to Ahmed."],
  ],
  "g3-u1-l2": [
    ["في الأسبوع سبعة أيام. نعدّها من الأحد إلى السبت.", "Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday."],
    ["نتذكّر ترتيب الأيام: يأتي الثلاثاء بعد الاثنين.", "Tuesday comes after Monday."],
    ["في هذا الدرس الجمعة يوم عطلة. free day تعني يومًا بلا مدرسة.", "Friday is a free day."],
    ["نستخدم I go عندما نتكلم عن ذهابنا إلى المدرسة. لا نضيف s إلى go مع I.", "I go to school on Tuesday."],
  ],
  "g5-u2": [
    ["المضارع البسيط يصف شيئًا نفعله عادة أو كل يوم.", "I go to school every morning."],
    ["مع she أو he نضيف s أو es للفعل. يصبح go هو goes.", "She goes to school every morning."],
    ["مع they نستخدم الفعل بدون s. نقول have وليس has.", "They have breakfast at seven o'clock."],
    ["كلمة teeth تعني أسنانًا. نستخدم brush my teeth عندما نتحدث عن تفريش أسناننا.", "I brush my teeth before bed."],
  ],
  "g5-u3": [
    ["الأسماء المعدودة أشياء يمكن عدّها واحدة واحدة، مثل التفاح.", "I have three apples."],
    ["الأسماء غير المعدودة مثل الحليب لا نعدّها واحدة واحدة.", "I drink milk every day."],
    ["للسؤال عن عدد أشياء معدودة نستخدم How many مع اسم جمع.", "How many apples are there?"],
    ["للسؤال عن كمية شيء غير معدود نستخدم How much.", "How much milk do you drink?"],
  ],
};
export const EXPLANATION_SEED: LessonExplanation[] = Object.entries(content).flatMap(([lesson_id, cards], lessonIndex) => cards.map(([arabic_text, english_example], index) => ({ id: `11111111-1111-4111-8111-${String(lessonIndex * 4 + index + 1).padStart(12, "0")}`, lesson_id, card_order: index + 1, arabic_text, english_example, owner_id: null, created_at: "2026-11-23T00:00:00Z" })));
export const explanationInput = z.object({ lesson_id: z.string().min(1).max(100), cards: z.array(z.object({ card_order: z.number().int().min(1).max(4), arabic_text: z.string().trim().min(1).max(1500), english_example: z.string().trim().min(1).max(1000) })).min(3).max(4) }).refine(d => d.cards.every((c, i) => c.card_order === i + 1), "Cards must be ordered 1 to 3 or 4");
export function explanationStage(index: number, count: number) { return index + 1 >= count ? "questions" : "explanation"; }