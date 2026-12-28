import { useSyncExternalStore } from "react";
import { EXPLANATION_SEED, type LessonExplanation } from "./explanations";
import { EMPTY_PROGRESS, type ClassMembership, type ReviewItem, type StudentProgress } from "./progress";

// Shapes mirror future Supabase tables: lessons, questions, attempts, teachers_revenue.
export type Lesson = { id: string; grade: 3 | 5 | 8; subject: string; unit: string; title: string };
export type Question = {
  id: string; lesson_id: string; grade: 3 | 5 | 8; subject: string; unit: string; skill: string;
  question: string; options: string[]; correct_index: number; explanation_ar: string;
};
export type Attempt = {
  id: string; student_name: string; grade: 3 | 5 | 8; lesson_id: string; teacher_code: string | null;
  answers: { question_id: string; chosen: number; correct: boolean }[]; score: number; total: number; created_at: string;
};
export type Teacher = { code: string; name: string; share_percent: number };
export type Settings = { mode: "free" | "paid"; monthly_price: number; default_share: number };
export type DB = {
  lessons: Lesson[]; questions: Question[]; attempts: Attempt[]; teachers: Teacher[]; settings: Settings; lesson_explanations: LessonExplanation[];
  progress: StudentProgress; review_items: ReviewItem[]; class_memberships: ClassMembership[];
};

const q = (id: string, lesson_id: string, grade: 3 | 5 | 8, unit: string, skill: string, question: string, options: string[], correct_index: number, explanation_ar: string): Question =>
  ({ id, lesson_id, grade, subject: "English", unit, skill, question, options, correct_index, explanation_ar });

const seed: DB = {
  lesson_explanations: EXPLANATION_SEED,
  lessons: [
    { id: "g3-u1-l1", grade: 3, subject: "English", unit: "Unit 1 - Welcome Back to English", title: "Lesson 1 - A new pupil" },
    { id: "g3-u1-l2", grade: 3, subject: "English", unit: "Unit 1 - Welcome Back to English", title: "Lesson 2 - Days of the week" },
    { id: "g5-u1-l1", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 1 - Back to School & Timetable" },
    { id: "g5-u1-l2", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 2 - Holiday & Past Simple was/were" },
    { id: "g5-u1-l3", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 3 - Our Great Sudan" },
    { id: "g5-u1-l4", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 4 - The Secretary Bird" },
    { id: "g5-u1-l5", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 5 - Sukkar the Monkey and the Crocodiles (Part 1)" },
    { id: "g5-u1-l6", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 6 - Sukkar Part 2 & Asking with 'Can'" },
    { id: "g5-u1-l7", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 7 - Sudan Independence Day 1956" },
    { id: "g5-u1-l8", grade: 5, subject: "English", unit: "Unit 1 - Back to School", title: "Lesson 8 - Unit 1 Revision" },
    { id: "g8-u1-l1", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 1 - Drought" },
    { id: "g8-u1-l2", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 2 - Forests, Deserts and Mountains" },
    { id: "g8-u1-l3", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 3 - A Clean Environment" },
    { id: "g8-u1-l4", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 4 - Protect the Environment" },
    { id: "g8-u1-l5", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 5 - Forest Fires, Tornadoes and Sandstorms" },
    { id: "g8-u1-l6", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 6 - Life Cycles" },
    { id: "g8-u1-l7", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 7 - Animals in Danger" },
    { id: "g8-u1-l8", grade: 8, subject: "English", unit: "Unit 1 - Environment", title: "Lesson 8 - The World (Revision)" },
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
    q("g5u1l1-1", "g5-u1-l1", 5, "Unit 1 - Back to School", "Vocabulary", "Which school subject teaches us about maps and countries?", ["Geography", "Maths", "Arabic", "History"], 0, "مادة الجغرافيا (Geography) تعلّمنا عن الخرائط والدول والطبيعة."),
    q("g5u1l1-2", "g5-u1-l1", 5, "Unit 1 - Back to School", "Vocabulary", "We learn about numbers and sums in ______.", ["History", "Maths", "Islamic Studies", "Geography"], 1, "مادة الرياضيات (Maths) هي مادة الأرقام والعمليات الحسابية."),
    q("g5u1l1-3", "g5-u1-l1", 5, "Unit 1 - Back to School", "Grammar", "______ is Science on Sunday?", ["Who", "Where", "When", "What"], 2, "للسؤال عن الوقت أو الموعد في الجدول نستخدم When (متى)."),
    q("g5u1l1-4", "g5-u1-l1", 5, "Unit 1 - Back to School", "Vocabulary", "Science is at 9:30. It's at ______.", ["nine o'clock", "half past eight", "half past nine", "half past ten"], 2, "الساعة 9:30 تعني التاسعة والنصف، ونقولها بالإنجليزية half past nine."),
    q("g5u1l1-5", "g5-u1-l1", 5, "Unit 1 - Back to School", "Grammar", "We've got History ______ Monday and Tuesday.", ["in", "at", "on", "to"], 2, "قبل أيام الأسبوع (Monday, Tuesday) نستخدم حرف الجر on."),
    q("g5u1l1-6", "g5-u1-l1", 5, "Unit 1 - Back to School", "Grammar", "Arabic is ______ half past nine.", ["on", "at", "in", "from"], 1, "قبل الساعة والوقت المحدد نستخدم حرف الجر at."),
    q("g5u1l2-1", "g5-u1-l2", 5, "Unit 1 - Back to School", "Grammar", "I ______ in Khartoum with my family.", ["were", "was", "are", "be"], 1, "مع الضمير المفرد I في الماضي البسيط نستخدم was وليس were."),
    q("g5u1l2-2", "g5-u1-l2", 5, "Unit 1 - Back to School", "Grammar", "We ______ very busy during the holiday.", ["was", "is", "were", "am"], 2, "مع الضمير الجمع We في الماضي البسيط نستخدم were."),
    q("g5u1l2-3", "g5-u1-l2", 5, "Unit 1 - Back to School", "Grammar", "______ were you in the holiday? I was in Port Sudan.", ["Who", "Where", "What", "When"], 1, "للسؤال عن المكان (في بورتسودان) نستخدم Where (أين)."),
    q("g5u1l2-4", "g5-u1-l2", 5, "Unit 1 - Back to School", "Grammar", "______ were you with? I was with my uncle in El Obeid.", ["Where", "What", "Who", "When"], 2, "للسؤال عن الشخص الذي كنت معه نستخدم Who (من)."),
    q("g5u1l2-5", "g5-u1-l2", 5, "Unit 1 - Back to School", "Grammar", "What ______ your holiday like? It was fun.", ["were", "are", "was", "is"], 2, "كلمة holiday مفرد في الماضي، لذلك نستخدم معها was."),
    q("g5u1l2-6", "g5-u1-l2", 5, "Unit 1 - Back to School", "Reading", "They were in ______ for the holiday.", ["Dubai", "Science", "Monday", "half past"], 0, "دبي (Dubai) مدينة يمكن قضاء العطلة فيها، أما باقي الكلمات فليست أماكن."),
    q("g5u1l3-1", "g5-u1-l3", 5, "Unit 1 - Back to School", "Vocabulary", "Dates ______ on tall palm trees along the River Nile.", ["swim", "grow", "fly", "walk"], 1, "التمور تنمو على أشجار النخيل، والفعل grow يعني ينمو."),
    q("g5u1l3-2", "g5-u1-l3", 5, "Unit 1 - Back to School", "Vocabulary", "Sharks ______ in the Red Sea.", ["walk", "grow", "swim", "fly"], 2, "أسماك القرش تسبح في البحر الأحمر، والفعل swim يعني يسبح."),
    q("g5u1l3-3", "g5-u1-l3", 5, "Unit 1 - Back to School", "Vocabulary", "Camels ______ through desert heat.", ["swim", "fly", "walk", "grow"], 2, "الجمال تمشي وسط حرارة الصحراء، والفعل walk يعني يمشي."),
    q("g5u1l3-4", "g5-u1-l3", 5, "Unit 1 - Back to School", "Reading", "Elephants and deer ______ in Dinder Park.", ["live", "fly", "swim", "grow"], 0, "الفيلة والغزلان تعيش في حظيرة الدندر، والفعل live يعني يعيش."),
    q("g5u1l3-5", "g5-u1-l3", 5, "Unit 1 - Back to School", "Vocabulary", "Birds ______ in the sky over Sudan.", ["swim", "fly", "grow", "walk"], 1, "الطيور تطير في السماء، والفعل fly يعني يطير."),
    q("g5u1l3-6", "g5-u1-l3", 5, "Unit 1 - Back to School", "Vocabulary", "We must ______ our great country Sudan.", ["look after", "swim in", "grow on", "fly over"], 0, "عبارة look after تعني نعتني بـ أو نحافظ على."),
    q("g5u1l4-1", "g5-u1-l4", 5, "Unit 1 - Back to School", "Reading", "The secretary bird is the ______ of Sudan.", ["river", "emblem", "holiday", "school"], 1, "طائر الكاتب هو شعار السودان، وكلمة emblem تعني شعارًا."),
    q("g5u1l4-2", "g5-u1-l4", 5, "Unit 1 - Back to School", "Reading", "How wide are the secretary bird's wings?", ["2m", "5m", "30cm", "10m"], 0, "في الدرس يصل طول أجنحة طائر الكاتب إلى مترين (2m)."),
    q("g5u1l4-3", "g5-u1-l4", 5, "Unit 1 - Back to School", "Reading", "How tall is the secretary bird?", ["50cm", "1m 30", "3m", "10cm"], 1, "يبلغ ارتفاع طائر الكاتب مترًا وثلاثين سنتيمترًا (1m 30)."),
    q("g5u1l4-4", "g5-u1-l4", 5, "Unit 1 - Back to School", "Reading", "The secretary bird has long legs and can ______ very fast.", ["swim", "run", "grow", "sleep"], 1, "يمتلك طائر الكاتب رجلين طويلتين تساعدانه على الجري السريع (run)."),
    q("g5u1l4-5", "g5-u1-l4", 5, "Unit 1 - Back to School", "Reading", "What does the secretary bird eat?", ["dates and milk", "snakes and insects", "books and pens", "palm trees"], 1, "يتغذى طائر الكاتب على الثعابين والحشرات والحيوانات الصغيرة (snakes and insects)."),
    q("g5u1l4-6", "g5-u1-l4", 5, "Unit 1 - Back to School", "Vocabulary", "The secretary bird is a famous ______ in Sudan.", ["bird", "fish", "camel", "shark"], 0, "طائر الكاتب (secretary bird) هو طائر مشهور في السودان."),
    q("g5u1l5-1", "g5-u1-l5", 5, "Unit 1 - Back to School", "Reading", "Who is Sukkar in the story?", ["a crocodile", "a monkey", "a shark", "a bird"], 1, "في القصة سُكّر هو قرد (a monkey)."),
    q("g5u1l5-2", "g5-u1-l5", 5, "Unit 1 - Back to School", "Reading", "Where do Sukkar and the crocodiles live?", ["by the River Nile", "in Dubai", "in the Red Sea", "at school"], 0, "تدور أحداث قصة سُكّر والتماسيح عند نهر النيل (by the River Nile)."),
    q("g5u1l5-3", "g5-u1-l5", 5, "Unit 1 - Back to School", "Vocabulary", "What fruit grows on Sukkar's tree?", ["apples", "dates", "mangoes", "oranges"], 2, "شجرة سُكّر هي شجرة مانجو (mangoes)."),
    q("g5u1l5-4", "g5-u1-l5", 5, "Unit 1 - Back to School", "Reading", "Which animal lives in the river and talks to Sukkar?", ["a camel", "a crocodile", "an elephant", "a deer"], 1, "الحيوان الذي يعيش في النهر ويتحدث مع سُكّر هو التمساح (a crocodile)."),
    q("g5u1l5-5", "g5-u1-l5", 5, "Unit 1 - Back to School", "Reading", "What did the crocodiles want from Sukkar?", ["his heart", "his book", "his hat", "his shoes"], 0, "أرادت التماسيح أكل قلب القرد سُكّر (his heart)."),
    q("g5u1l5-6", "g5-u1-l5", 5, "Unit 1 - Back to School", "Vocabulary", "The word 'heart' in Arabic means ______.", ["شجرة", "نهر", "قلب", "مانجو"], 2, "كلمة heart تعني قلب بالعربية."),
    q("g5u1l6-1", "g5-u1-l6", 5, "Unit 1 - Back to School", "Reading", "How does Sukkar save himself from the crocodile?", ["He says his heart is in his tree", "He swims to the Red Sea", "He runs to Khartoum", "He gives the crocodile dates"], 0, "خدع سُكّر التمساح بقوله إن قلبه في الشجرة (My heart is in my tree) ليعيده إليها."),
    q("g5u1l6-2", "g5-u1-l6", 5, "Unit 1 - Back to School", "Reading", "\"My ______ is in my tree,\" says Sukkar.", ["river", "heart", "school", "wing"], 1, "قال سُكّر للتمساح: قلبي في شجرتي (My heart is in my tree)."),
    q("g5u1l6-3", "g5-u1-l6", 5, "Unit 1 - Back to School", "Grammar", "______ we cross the river?", ["Can", "Are", "Is", "Has"], 0, "للطلب أو الاستئذان في بداية السؤال نستخدم Can."),
    q("g5u1l6-4", "g5-u1-l6", 5, "Unit 1 - Back to School", "Grammar", "Can we ______ some mangoes, please?", ["having", "has", "have", "had"], 2, "بعد الفعل Can يأتي الفعل في المصدر بدون إضافات، فنقول have."),
    q("g5u1l6-5", "g5-u1-l6", 5, "Unit 1 - Back to School", "Grammar", "Can we cross the river? Yes, we ______.", ["are", "can", "is", "was"], 1, "السؤال يبدأ بـ Can لذلك تكون الإجابة القصيرة بـ Yes, we can."),
    q("g5u1l6-6", "g5-u1-l6", 5, "Unit 1 - Back to School", "Vocabulary", "Sukkar was very ______ because he saved himself.", ["clever", "busy", "free", "hot"], 0, "كلمة clever تعني ذكي، وقد أنقذ سُكّر نفسه بذكائه."),
    q("g5u1l7-1", "g5-u1-l7", 5, "Unit 1 - Back to School", "Reading", "When was Sudan's Independence Day?", ["1st of January 1956", "1st of May 1990", "2nd of June 1956", "10th of January 1965"], 0, "يوم استقلال السودان هو الأول من يناير ١٩٥٦ (1st of January 1956)."),
    q("g5u1l7-2", "g5-u1-l7", 5, "Unit 1 - Back to School", "Reading", "Who raised the Sudanese flag on Independence Day?", ["Mr Gamar", "Isma'il AlAzhari", "Hassan", "Sukkar"], 1, "الذي رفع العلم السوداني في يوم الاستقلال هو إسماعيل الأزهري (Isma'il AlAzhari)."),
    q("g5u1l7-3", "g5-u1-l7", 5, "Unit 1 - Back to School", "Reading", "What was the weather like on Independence Day?", ["cold and rainy", "hot and sunny", "snowy and windy", "dark and wet"], 1, "في النص كان الطقس في ذلك اليوم حارًا ومشمسًا (hot and sunny)."),
    q("g5u1l7-4", "g5-u1-l7", 5, "Unit 1 - Back to School", "Reading", "What were the children doing with the flag?", ["eating it", "waving the flag", "hiding it", "reading it"], 1, "كان الأطفال يلوّحون بالعلم فرحًا بالاستقلال (waving the flag)."),
    q("g5u1l7-5", "g5-u1-l7", 5, "Unit 1 - Back to School", "Vocabulary", "On Independence Day, people celebrated raising the Sudanese ______.", ["flag", "mango", "timetable", "camel"], 0, "كلمة flag تعني العَلَم، وقد احتفل الناس برفع العلم السوداني."),
    q("g5u1l7-6", "g5-u1-l7", 5, "Unit 1 - Back to School", "Grammar", "The weather ______ hot and sunny on the 1st of January 1956.", ["were", "are", "was", "is"], 2, "كلمة weather مفرد ونتحدث عن عام ١٩٥٦ في الماضي، لذلك نستخدم was."),
    q("g5u1l8-1", "g5-u1-l8", 5, "Unit 1 - Back to School", "Vocabulary", "Which group does 'Geography' belong to?", ["Subjects", "Verbs", "People", "Animals"], 0, "الجغرافيا (Geography) من المواد الدراسية (Subjects)."),
    q("g5u1l8-2", "g5-u1-l8", 5, "Unit 1 - Back to School", "Vocabulary", "Which word is a verb (action word)?", ["History", "swim", "uncle", "flag"], 1, "كلمة swim (يسبح) هي فعل (verb)، بينما باقي الكلمات أسماء."),
    q("g5u1l8-3", "g5-u1-l8", 5, "Unit 1 - Back to School", "Vocabulary", "Which word belongs to the 'People' group?", ["children", "grow", "Maths", "desert"], 0, "كلمة children (أطفال) تنتمي إلى مجموعة الأشخاص (People)."),
    q("g5u1l8-4", "g5-u1-l8", 5, "Unit 1 - Back to School", "Reading", "Where does an ostrich live and how much does it weigh?", ["In the sea, 5kg", "In deserts, 60kg", "In trees, 10kg", "In rivers, 100kg"], 1, "تعيش النعامة في الصحاري (deserts) وتزن نحو ٦٠ كيلوغرامًا (60kg)."),
    q("g5u1l8-5", "g5-u1-l8", 5, "Unit 1 - Back to School", "Reading", "What colour is an ostrich, and how wide are its wings?", ["Green and red, 1m", "Black and white, 2m", "Blue and yellow, 5m", "Brown and orange, 50cm"], 1, "لون النعامة أسود وأبيض (black and white) وطول جناحيها متران (2m)."),
    q("g5u1l8-6", "g5-u1-l8", 5, "Unit 1 - Back to School", "Spelling", "Choose the correct spelling of the animal in Unit 1:", ["crocodyle", "crocodile", "crocadile", "krokodile"], 1, "التهجئة الصحيحة لكلمة تمساح هي crocodile."),
    q("g8u1l1-1", "g8-u1-l1", 8, "Unit 1 - Environment", "Reading", "In 1984 in Sudan, there wasn't any ______ for many years.", ["food", "rain", "sand", "wind"], 1, "قالت السيدة خديجة إنه لم يكن هناك مطر (rain) لسنوات عديدة، وهذا هو الجفاف."),
    q("g8u1l1-2", "g8-u1-l1", 8, "Unit 1 - Environment", "Grammar", "There's not ______ rain, so the plants are dying.", ["too", "enough", "much too", "many"], 1, "نستخدم not enough بمعنى «غير كافٍ» قبل الاسم: not enough rain."),
    q("g8u1l1-3", "g8-u1-l1", 8, "Unit 1 - Environment", "Grammar", "It's ______ hot to play outside at midday.", ["enough", "too", "too much", "many"], 1, "نستخدم too قبل الصفة (hot) بمعنى «أكثر من اللازم». too much تأتي قبل الاسم."),
    q("g8u1l1-4", "g8-u1-l1", 8, "Unit 1 - Environment", "Grammar", "There's ______ rain and the river floods the farms.", ["too much", "too many", "enough not", "too"], 0, "المطر اسم غير معدود فنقول too much rain، وtoo many للأسماء المعدودة."),
    q("g8u1l1-5", "g8-u1-l1", 8, "Unit 1 - Environment", "Reading", "When does Khartoum usually have rain?", ["From January to March", "From July to September", "All year", "Never"], 1, "في النص: الخرطوم عادة تمطر من يوليو إلى سبتمبر (from July to September)."),
    q("g8u1l1-6", "g8-u1-l1", 8, "Unit 1 - Environment", "Vocabulary", "What are sandstorms called in Sudan?", ["floods", "tornadoes", "haboobs", "droughts"], 2, "العواصف الرملية في السودان تُسمّى الهبوب (haboobs)."),
    q("g8u1l2-1", "g8-u1-l2", 8, "Unit 1 - Environment", "Reading", "What is the biggest desert in the world?", ["The Atlas", "The Sahara", "Kilimanjaro", "The Nile"], 1, "أكبر صحراء في العالم هي الصحراء الكبرى (The Sahara Desert)."),
    q("g8u1l2-2", "g8-u1-l2", 8, "Unit 1 - Environment", "Grammar", "Mount Kilimanjaro is ______ mountain in Africa.", ["the higher", "the highest", "most high", "the more high"], 1, "صيغة التفضيل العليا من high هي the highest بإضافة est."),
    q("g8u1l2-3", "g8-u1-l2", 8, "Unit 1 - Environment", "Grammar", "The Sahara is ______ desert in the world.", ["the bigest", "the biggest", "the most big", "bigger"], 1, "في big نضاعف حرف g ثم نضيف est: the biggest."),
    q("g8u1l2-4", "g8-u1-l2", 8, "Unit 1 - Environment", "Grammar", "This is ______ book in the library.", ["the goodest", "the best", "the most good", "better"], 1, "good فعل شاذ في التفضيل: good → better → the best."),
    q("g8u1l2-5", "g8-u1-l2", 8, "Unit 1 - Environment", "Grammar", "The Atacama is ______ desert in the world.", ["the dryest", "the driest", "the most dry", "drier"], 1, "في dry نحوّل y إلى i ثم نضيف est: the driest."),
    q("g8u1l2-6", "g8-u1-l2", 8, "Unit 1 - Environment", "Reading", "Why do we need trees?", ["They give us oxygen, food and medicines", "They make sandstorms", "They make the rivers dirty", "They stop the rain"], 0, "في النص: الأشجار تعطينا الأكسجين والغذاء والأدوية (oxygen, food and medicines)."),
    q("g8u1l3-1", "g8-u1-l3", 8, "Unit 1 - Environment", "Reading", "When is World Environment Day?", ["On the 1st of January", "On the 5th of June", "On the 5th of July", "Every Friday"], 1, "يوم البيئة العالمي في الخامس من يونيو (the 5th of June)."),
    q("g8u1l3-2", "g8-u1-l3", 8, "Unit 1 - Environment", "Reading", "Who wants to make Sudan cleaner?", ["The Sudanese Environment Society", "The football team", "The Sahara people", "Mrs Khadija's cat"], 0, "الجمعية السودانية للبيئة (The Sudanese Environment Society) هي التي تدعو لنظافة السودان."),
    q("g8u1l3-3", "g8-u1-l3", 8, "Unit 1 - Environment", "Reading", "Where is the meeting?", ["In Port Sudan", "In Souq Omdurman", "At the school", "In El Fashir"], 1, "الاجتماع في سوق أم درمان (Souq Omdurman) الساعة التاسعة صباحًا."),
    q("g8u1l3-4", "g8-u1-l3", 8, "Unit 1 - Environment", "Reading", "Why is a clean environment important?", ["It makes us ill", "It protects us from diseases", "It makes more rubbish", "It stops the rain"], 1, "البيئة النظيفة تحمينا من الأمراض (protects us from diseases) فنعيش حياة أصح."),
    q("g8u1l3-5", "g8-u1-l3", 8, "Unit 1 - Environment", "Grammar", "Choose the correct suggestion:", ["Let's to clean the town!", "Let's clean the town!", "Let's cleaning the town!", "Let clean the town!"], 1, "بعد Let's يأتي الفعل في صورته الأساسية بدون to: Let's clean."),
    q("g8u1l3-6", "g8-u1-l3", 8, "Unit 1 - Environment", "Vocabulary", "'Tidy up' means:", ["make dirty", "make clean and neat", "cut down", "burn"], 1, "tidy up تعني يرتّب وينظّف المكان."),
    q("g8u1l4-1", "g8-u1-l4", 8, "Unit 1 - Environment", "Reading", "True or false: The smoke from wood fires makes people ill.", ["True", "False"], 0, "صحيح؛ دخان حرق الخشب يسبب المرض للناس، لذلك تُستخدم مواقد الطاقة الشمسية."),
    q("g8u1l4-2", "g8-u1-l4", 8, "Unit 1 - Environment", "Reading", "True or false: Everyone in Jordan has enough water.", ["True", "False"], 1, "خطأ؛ ليس لدى الجميع في الأردن ماء كافٍ، وبعض الناس يمشون مسافة طويلة لجلب الماء."),
    q("g8u1l4-3", "g8-u1-l4", 8, "Unit 1 - Environment", "Reading", "In Bangladesh lots of people use ______ to cook food.", ["wood fires only", "solar cookers", "haboobs", "rubbish"], 1, "في بنغلاديش يستخدم كثيرون المواقد الشمسية (solar cookers) للطهي."),
    q("g8u1l4-4", "g8-u1-l4", 8, "Unit 1 - Environment", "Reading", "True or false: There is too much recycling.", ["True", "False"], 1, "خطأ؛ المشكلة أن إعادة التدوير قليلة وليست كثيرة."),
    q("g8u1l4-5", "g8-u1-l4", 8, "Unit 1 - Environment", "Speaking", "How can we protect the environment?", ["We can recycle our rubbish.", "We can burn the forests.", "We can make the river dirty.", "We can hunt animals."], 0, "نحمي البيئة بإعادة تدوير النفايات (recycle our rubbish)."),
    q("g8u1l4-6", "g8-u1-l4", 8, "Unit 1 - Environment", "Vocabulary", "'Recycle' means:", ["throw away", "use again after changing it", "burn", "buy new"], 1, "recycle تعني إعادة تدوير الشيء لاستخدامه مرة أخرى."),
    q("g8u1l5-1", "g8-u1-l5", 8, "Unit 1 - Environment", "Reading", "Forest fires are sometimes started by ______.", ["rain", "lightning", "snow", "frogs"], 1, "قد يبدأ حريق الغابات بسبب البرق (lightning) عندما يضرب شجرة."),
    q("g8u1l5-2", "g8-u1-l5", 8, "Unit 1 - Environment", "Reading", "What is a tornado?", ["A very strong wind", "A big river", "A dry desert", "A kind of tree"], 0, "الإعصار (tornado) هو ريح قوية جدًا تدور بسرعة."),
    q("g8u1l5-3", "g8-u1-l5", 8, "Unit 1 - Environment", "Reading", "How many tornadoes are there in the USA every year?", ["About 10", "About 100", "More than 1,000", "None"], 2, "في أمريكا أكثر من ١٠٠٠ إعصار كل عام (more than 1,000)."),
    q("g8u1l5-4", "g8-u1-l5", 8, "Unit 1 - Environment", "Reading", "How long do most tornadoes last?", ["About ten minutes", "Ten days", "A year", "Hundreds of years"], 0, "معظم الأعاصير تستمر نحو عشر دقائق فقط، لكنها تسبب أضرارًا كبيرة."),
    q("g8u1l5-5", "g8-u1-l5", 8, "Unit 1 - Environment", "Grammar", "People ______ leave their homes when the fire is near the town.", ["has to", "have to", "having to", "to have"], 1, "مع people (جمع) نستخدم have to بمعنى «يجب عليهم»."),
    q("g8u1l5-6", "g8-u1-l5", 8, "Unit 1 - Environment", "Speaking", "Where do sandstorms usually start?", ["In deserts", "In the sea", "In forests", "In snow"], 0, "العواصف الرملية تبدأ عادة في الصحاري (in deserts)."),
    q("g8u1l6-1", "g8-u1-l6", 8, "Unit 1 - Environment", "Reading", "Every living thing has a life cycle: a beginning and an ______.", ["egg", "end", "tail", "water"], 1, "دورة الحياة لها بداية ونهاية (an end)."),
    q("g8u1l6-2", "g8-u1-l6", 8, "Unit 1 - Environment", "Sequencing", "What happens first in a frog's life cycle?", ["The frog jumps", "There are eggs", "The tadpole loses its tail", "It grows legs"], 1, "أولاً (First) يكون بيضًا، ثم يخرج منه الشرغوف."),
    q("g8u1l6-3", "g8-u1-l6", 8, "Unit 1 - Environment", "Sequencing", "What comes out of the frog eggs?", ["A tadpole", "A bird", "A young frog with legs", "A fish"], 0, "يخرج من بيض الضفدع الشرغوف (tadpole)."),
    q("g8u1l6-4", "g8-u1-l6", 8, "Unit 1 - Environment", "Sequencing", "After the young frog grows legs, ______.", ["it lays eggs again at once", "the tadpole loses its tail", "it becomes an egg", "it grows a tail"], 1, "بعد نمو الأرجل يفقد الشرغوف ذيله (loses its tail) ثم يصبح ضفدعًا."),
    q("g8u1l6-5", "g8-u1-l6", 8, "Unit 1 - Environment", "Grammar", "Choose the last sequencing word: '______, it is a frog.'", ["First", "Then", "Finally", "After"], 2, "Finally تعني «أخيرًا» وتأتي في آخر خطوة."),
    q("g8u1l6-6", "g8-u1-l6", 8, "Unit 1 - Environment", "Vocabulary", "Some animals live for only a few ______.", ["hours", "years old", "metres", "degrees"], 0, "بعض الكائنات تعيش ساعات قليلة فقط (a few hours)."),
    q("g8u1l7-1", "g8-u1-l7", 8, "Unit 1 - Environment", "Reading", "Why do people hunt white rhinos?", ["For their horns", "For their meat only", "For their eggs", "For fun only"], 0, "يُصطاد وحيد القرن الأبيض من أجل قرونه (horns) التي تُباع بمال كثير."),
    q("g8u1l7-2", "g8-u1-l7", 8, "Unit 1 - Environment", "Reading", "The slender-horned gazelle is hunted for its ______.", ["horns", "meat", "eggs", "wool"], 1, "الغزال رفيع القرن يُصطاد من أجل لحمه (meat) وليس قرونه."),
    q("g8u1l7-3", "g8-u1-l7", 8, "Unit 1 - Environment", "Reading", "Which animal in China is in danger?", ["The camel", "The panda", "The crocodile", "The ostrich"], 1, "الباندا (pandas) في الصين مهددة بالخطر."),
    q("g8u1l7-4", "g8-u1-l7", 8, "Unit 1 - Environment", "Reading", "Why are pandas losing their homes?", ["People are cutting down forests", "There is too much snow", "They don't like bamboo", "Tornadoes"], 0, "قطع الغابات (cutting down the forests) يجعل الحيوانات تفقد بيوتها وطعامها."),
    q("g8u1l7-5", "g8-u1-l7", 8, "Unit 1 - Environment", "Grammar", "Some animals are in danger ______ people hunt them.", ["but", "because", "so", "then"], 1, "نستخدم because لذكر السبب: لأن الناس يصطادونها."),
    q("g8u1l7-6", "g8-u1-l7", 8, "Unit 1 - Environment", "Speaking", "To save these animals we need to ______.", ["stop cutting down forests", "hunt more animals", "sell more horns", "build more roads"], 0, "لحماية الحيوانات يجب أن نتوقف عن قطع الغابات."),
    q("g8u1l8-1", "g8-u1-l8", 8, "Unit 1 - Environment", "Reading", "For many animals, the biggest danger is ______.", ["rain", "people", "snow", "the sun"], 1, "في النص: أكبر خطر على كثير من الحيوانات هو الإنسان (people)."),
    q("g8u1l8-2", "g8-u1-l8", 8, "Unit 1 - Environment", "Reading", "What is the best title for the text?", ["The danger of people", "My holiday", "Football games", "Our timetable"], 0, "النص يتحدث عن خطر الإنسان على البيئة، فالعنوان الأنسب The danger of people."),
    q("g8u1l8-3", "g8-u1-l8", 8, "Unit 1 - Environment", "Sequencing", "In the water cycle, water from the sea and rivers first becomes ______.", ["a type of gas", "rain", "clouds", "ice"], 0, "أولاً يتبخر الماء ويصبح نوعًا من الغاز (a type of gas)، ثم غيومًا، ثم مطرًا."),
    q("g8u1l8-4", "g8-u1-l8", 8, "Unit 1 - Environment", "Sequencing", "After the clouds, what comes next in the water cycle?", ["Rain", "Gas", "The sea dries", "Sand"], 0, "بعد تكوّن الغيوم (clouds) ينزل المطر (rain)."),
    q("g8u1l8-5", "g8-u1-l8", 8, "Unit 1 - Environment", "Grammar", "Floods, droughts and storms ______ all around the world.", ["happens", "happen", "happening", "is happen"], 1, "الفاعل جمع فيأتي الفعل بدون s: happen."),
    q("g8u1l8-6", "g8-u1-l8", 8, "Unit 1 - Environment", "Spelling", "Choose the correct spelling:", ["envirment", "environment", "enviroment", "envyronment"], 1, "التهجئة الصحيحة: environment (البيئة)."),
    q("q6", "g5-u2", 5, "Unit 2 - Daily Routines", "Grammar", "She ______ to school every morning.", ["go", "goes", "going", "gone"], 1, "مع الضمير المفرد She في المضارع البسيط نضيف (es) للفعل الأساسي ليصبح goes."),
    q("q7", "g5-u2", 5, "Unit 2 - Daily Routines", "Grammar", "They ______ breakfast at 7 o'clock.", ["has", "having", "have", "had to"], 2, "مع الجمع They لا نضيف s للفعل، فنقول have."),
    q("q8", "g5-u2", 5, "Unit 2 - Daily Routines", "Vocabulary", "I brush my ______ before bed.", ["teeth", "shoes", "books", "hair cut"], 0, "نُفرّش الأسنان = brush my teeth."),
    q("q9", "g5-u3", 5, "Unit 3 - Food", "Grammar", "How ______ milk do you drink?", ["many", "much", "lot", "few"], 1, "الحليب غير معدود لذلك نستخدم much."),
    q("q10", "g5-u3", 5, "Unit 3 - Food", "Grammar", "How ______ apples are there?", ["much", "many", "any", "little"], 1, "التفاح معدود (جمع) لذلك نستخدم many."),
  ],
  attempts: [],
  progress: EMPTY_PROGRESS,
  review_items: [],
  class_memberships: [],
  teachers: [{ code: "TCH-101", name: "Ms. Huda", share_percent: 25 }],
  settings: { mode: "free", monthly_price: 3, default_share: 25 },
};

const KEY = "eng-primary-db-v4";
const PREV_KEY = "eng-primary-db-v3";
let db: DB = seed;
let loaded = false;
const listeners = new Set<() => void>();
function mergeSeed(prev: Partial<DB>): DB {
  const lessonIds = new Set(seed.lessons.map((l) => l.id));
  const questionIds = new Set(seed.questions.map((q) => q.id));
  const prevCards = prev.lesson_explanations ?? [];
  const prevCardKeys = new Set(prevCards.map((c) => `${c.lesson_id}:${c.card_order}`));
  return {
    ...seed,
    ...prev,
    lessons: [...seed.lessons, ...(prev.lessons ?? []).filter((l) => !lessonIds.has(l.id))],
    questions: [...seed.questions, ...(prev.questions ?? []).filter((q) => !questionIds.has(q.id))],
    lesson_explanations: [...prevCards, ...seed.lesson_explanations.filter((c) => !prevCardKeys.has(`${c.lesson_id}:${c.card_order}`))],
  };
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { db = { ...seed, ...JSON.parse(raw) }; return; }
    const prev = localStorage.getItem(PREV_KEY);
    if (prev) db = mergeSeed(JSON.parse(prev) as Partial<DB>);
  } catch { /* ignore */ }
}
export function getSeedDB(): DB { return seed; }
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
