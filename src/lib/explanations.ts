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
  "g5-u1-l1": [
    ["في المدرسة ندرس مواد كثيرة مثل العلوم والرياضيات والجغرافيا والتاريخ واللغة الإنجليزية والعربية والتربية الإسلامية.", "Science, Maths, Geography, History, English, Arabic and Islamic Studies."],
    ["للسؤال عن موعد مادة في الجدول نستخدم When is ثم اسم المادة واليوم.", "When is Science on Sunday?"],
    ["عند الإجابة عن الوقت نستخدم It's at، وعبارة half past nine تعني التاسعة والنصف.", "It's at half past nine."],
    ["للحديث عن المواد التي لدينا في أيام معينة نستخدم We've got مع حرف الجر on قبل اليوم.", "We've got History on Monday and Tuesday."],
  ],
  "g5-u1-l2": [
    ["للحديث عن الماضي نستخدم was مع المفرد مثل I و he و she و it عند وصف العطلة.", "I was in Khartoum with my family. It was fun."],
    ["نستخدم were مع الجمع والضمير you مثل we و they للحديث عن الماضي.", "We were busy in Port Sudan."],
    ["للسؤال عن المكان أو الأشخاص في العطلة نستخدم Where were و Who were.", "Where were you? Who were you with?"],
    ["للسؤال عن رأيك في العطلة نستخدم What was your holiday like؟ وقد نزور مدنًا مثل دبي أو الأبيض.", "What was your holiday like in Dubai and El Obeid?"],
  ],
  "g5-u1-l3": [
    ["في السودان تنمو التمور على أشجار النخيل الطويلة على ضفاف نهر النيل. الفعل grow يعني ينمو.", "Dates grow on tall palm trees along the River Nile."],
    ["تسبح أسماك القرش في البحر الأحمر. الفعل swim يعني يسبح.", "Sharks swim in the Red Sea."],
    ["تمشي الجمال وسط حرارة الصحراء. الفعل walk يعني يمشي.", "Camels walk through desert heat."],
    ["تعيش الفيلة والغزلان في حظيرة الدندر، وتطير الطيور في السماء، ونحن نعتني بالسودان. live يعيش و look after يعتني بـ.", "Elephants and deer live in Dinder Park, and we look after Sudan."],
  ],
  "g5-u1-l4": [
    ["طائر الكاتب هو شعار السودان. كلمة emblem تعني شعارًا أو رمزًا وطنيًا.", "The secretary bird is the emblem of Sudan."],
    ["يبلغ ارتفاع طائر الكاتب مترًا وثلاثين سنتيمترًا، ويصل طول جناحيه إلى مترين.", "It is 1m 30 tall and its wings are 2m wide."],
    ["طائر الكاتب يستطيع الجري بسرعة كبيرة على الأرض برجليه الطويلتين.", "The secretary bird can run very fast on its long legs."],
    ["يصطاد طائر الكاتب الثعابين والحشرات والحيوانات الصغيرة ليأكلها.", "It eats snakes, insects and small animals."],
  ],
  "g5-u1-l5": [
    ["سُكّر قرد ذكي يعيش على شجرة مانجو بجانب نهر النيل.", "Sukkar is a monkey. He lives in a mango tree by the River Nile."],
    ["يحب سُكّر أكل المانجو اللذيذة، وكان يسقط بعضها للتمساح. كلمة mangoes تعني ثمار المانجو.", "Sukkar drops sweet mangoes to the crocodile."],
    ["التمساح يعيش ويسبح في نهر النيل. كلمة crocodile تعني تمساحًا.", "The crocodile swims in the River Nile."],
    ["أرادت التماسيح أكل قلب القرد سُكّر فخدعه التمساح. كلمة heart تعني قلبًا.", "The crocodiles want to eat the monkey's heart."],
  ],
  "g5-u1-l6": [
    ["كان سُكّر ذكيًا جدًا، فقال للتمساح إن قلبه ما زال في الشجرة لينقذ نفسه.", "My heart is in my tree."],
    ["صدّق التمساح كلام سُكّر وأعاده إلى الشجرة، فقفز سُكّر بسرعة ونجا.", "Sukkar jumps back up his tree and is safe."],
    ["نستخدم Can في بداية السؤال للطلب أو الاستئذان بأدب، مثل طلب عبور النهر.", "Can we cross the river?"],
    ["نستخدم Can we have عندما نطلب الحصول على شيء، مثل بعض المانجو.", "Can we have some mangoes?"],
  ],
  "g5-u1-l7": [
    ["نال السودان استقلاله في الأول من يناير عام ١٩٥٦، وهو يوم تاريخي عظيم.", "Sudan became independent on the 1st of January 1956."],
    ["رفع الزعيم إسماعيل الأزهري العلم السوداني عاليًا في يوم الاستقلال.", "Isma'il AlAzhari raised the Sudanese flag."],
    ["كان الطقس في ذلك اليوم حارًا ومشمسًا. كلمة sunny تعني مشمسًا.", "The weather was hot and sunny."],
    ["كان الأطفال فرحين يلوّحون بالعلم السوداني. waving the flag تعني التلويح بالعلم.", "Happy children were waving the flag."],
  ],
  "g5-u1-l8": [
    ["نصنّف الكلمات في مجموعات: مواد دراسية مثل Science، وأفعال مثل swim، وأشخاص مثل children.", "Subjects: Science, History. Verbs: swim, grow. People: family, children."],
    ["النعامة طائر كبير يعيش في الصحاري ويزن نحو ٦٠ كيلوغرامًا.", "An ostrich lives in deserts and weighs 60kg."],
    ["لون النعامة أسود وأبيض، ويصل طول جناحيها إلى مترين.", "An ostrich is black and white, and it has 2m wings."],
    ["نتدرّب على التهجئة الصحيحة للكلمات المهمة في الوحدة لنكتبها بثقة.", "Spelling practice: Science, crocodile, ostrich, flag."],
  ],
};
export const EXPLANATION_SEED: LessonExplanation[] = Object.entries(content).flatMap(([lesson_id, cards], lessonIndex) => cards.map(([arabic_text, english_example], index) => ({ id: `11111111-1111-4111-8111-${String(lessonIndex * 4 + index + 1).padStart(12, "0")}`, lesson_id, card_order: index + 1, arabic_text, english_example, owner_id: null, created_at: "2026-11-23T00:00:00Z" })));
export const explanationInput = z.object({ lesson_id: z.string().min(1).max(100), cards: z.array(z.object({ card_order: z.number().int().min(1).max(4), arabic_text: z.string().trim().min(1).max(1500), english_example: z.string().trim().min(1).max(1000) })).min(3).max(4) }).refine(d => d.cards.every((c, i) => c.card_order === i + 1), "Cards must be ordered 1 to 3 or 4");
export function explanationStage(index: number, count: number) { return index + 1 >= count ? "questions" : "explanation"; }