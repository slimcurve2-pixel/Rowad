import { z } from "zod";
export type LessonExplanation = { id: string; lesson_id: string; card_order: number; arabic_text: string; english_example: string; owner_id: string | null; created_at: string };
const publicCard = z.object({ id: z.string().uuid(), lesson_id: z.string(), card_order: z.number().int(), arabic_text: z.string(), english_example: z.string() });
/** Keep the local card shape without disclosing teacher metadata to students. */
export function publicExplanationCards(rows: unknown): LessonExplanation[] {
  return z.array(publicCard).parse(rows).map(card => ({ ...card, owner_id: null, created_at: "" }));
}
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
  "g8-u1-l1": [
    ["الجفاف (drought) يعني عدم وجود مطر كافٍ لفترة طويلة. في عام ١٩٨٤ لم يهطل المطر في السودان لسنوات.", "In 1984, there wasn't any rain for many years."],
    ["نستخدم not enough للنقص و enough للكفاية قبل الاسم.", "There's not enough rain. There's enough rain."],
    ["نستخدم too قبل الصفة بمعنى «زيادة عن اللازم»، و too much قبل الاسم غير المعدود.", "It's too hot. There's too much rain."],
    ["الطقس في السودان مختلف: الشمال جاف جدًا، والخرطوم تمطر من يوليو إلى سبتمبر، والعواصف الرملية تسمى الهبوب.", "There are lots of sandstorms. They are called haboobs."],
  ],
  "g8-u1-l2": [
    ["الصحراء مكان فيه نباتات قليلة جدًا وماء قليل. أكبر صحراء في العالم هي الصحراء الكبرى.", "The biggest desert in the world is the Sahara Desert."],
    ["نحتاج الأشجار لحياتنا؛ فهي تعطينا الأكسجين والغذاء والأدوية، لكن الغابات تصغر كل عام.", "Trees give us oxygen, food and medicines."],
    ["صيغة التفضيل العليا: نضيف the و est للصفة القصيرة: high ← the highest، large ← the largest.", "Mount Kilimanjaro is the highest mountain in Africa."],
    ["صيغ خاصة: big ← the biggest، dry ← the driest، good ← the best (شاذة).", "I think the longest river is the Nile."],
  ],
  "g8-u1-l3": [
    ["يحتفل العالم بيوم البيئة العالمي في الخامس من يونيو كل عام.", "World Environment Day is on the 5th of June."],
    ["الجمعية السودانية للبيئة تدعونا للاجتماع في سوق أم درمان الساعة التاسعة صباحًا لننظّف البيئة.", "Come along and help us tidy up our environment."],
    ["البيئة النظيفة تحمينا من الأمراض وتجعلنا أسعد وأكثر صحة.", "A clean environment protects us from diseases."],
    ["لتقديم اقتراح نستخدم Let's ثم الفعل في صورته الأساسية.", "Let's clean the town!"],
  ],
  "g8-u1-l4": [
    ["أطفال من بلدان مختلفة يتحدثون عن البيئة: ماري من كينيا، عمر من الأردن، تيم من نيوزيلندا، روبينا من بنغلاديش.", "Mary is from Kenya and Omar is from Jordan."],
    ["في بنغلاديش يستخدم كثيرون المواقد الشمسية لأن دخان حرق الخشب يمرض الناس.", "The smoke from wood fires makes people ill."],
    ["ليس لدى الجميع ماء كافٍ؛ بعض الناس يمشون مسافة طويلة لجلب الماء.", "Some people walk a long way to get their water."],
    ["نحمي البيئة بأفعال بسيطة مثل إعادة تدوير النفايات. نستخدم We can لاقتراح ما نستطيع فعله.", "How can we protect the environment? We can recycle our rubbish."],
  ],
  "g8-u1-l5": [
    ["قد يبدأ حريق الغابة بالبرق عندما يضرب شجرة، وقد يستمر طويلاً ويحرق أشجارًا كثيرة.", "Lightning can hit a tree and start a fire."],
    ["عندما تقترب النار من المدينة يجب على الناس ترك بيوتهم والذهاب إلى مكان آمن. have to تعني «يجب».", "People have to leave their homes and go somewhere safe."],
    ["الإعصار (tornado) ريح قوية جدًا تدور بسرعة، وفي أمريكا أكثر من ١٠٠٠ إعصار كل عام.", "A tornado is a very strong wind."],
    ["معظم الأعاصير تستمر عشر دقائق فقط لكنها تضر البيوت والأشجار. والعواصف الرملية تبدأ عادة في الصحاري.", "Sandstorms usually start in deserts."],
  ],
  "g8-u1-l6": [
    ["لكل كائن حي دورة حياة: بداية ونهاية. بعضها يعيش ساعات وبعضها مئات السنين.", "Every living thing on Earth has a life cycle."],
    ["دورة حياة الضفدع تبدأ ببيض يخرج منه شرغوف (tadpole).", "First, the eggs hatch into tadpoles."],
    ["ينمو للضفدع الصغير أرجل، ثم يفقد الشرغوف ذيله.", "Then, the young frog grows legs. After a few weeks, it loses its tail."],
    ["نرتّب الأحداث بكلمات: First أولاً، Then ثم، After a few weeks بعد أسابيع، Finally أخيرًا.", "Finally, it is a frog."],
  ],
  "g8-u1-l7": [
    ["حيوانات كثيرة حول العالم في خطر، مثل الباندا في الصين ووحيد القرن الأبيض والغزال في أفريقيا.", "Many different animals are in danger."],
    ["يُصطاد وحيد القرن الأبيض من أجل قرونه التي تُباع بمال كثير.", "People hunt white rhinos for their horns."],
    ["الغزال رفيع القرن يُصطاد من أجل لحمه، وقطع الغابات يُفقد الحيوانات بيوتها وطعامها.", "Pandas are losing their homes and their food."],
    ["نذكر السبب بـ because، ونقول ما يجب فعله بـ we need to.", "Some animals are in danger because people hunt them. To save them we need to stop."],
  ],
  "g8-u1-l8": [
    ["العالم مكان خطر: فيضانات وجفاف وعواصف. لكن أكبر خطر على الحيوانات هو الإنسان.", "For many animals the biggest danger is people."],
    ["نحن نصطاد الحيوانات ونقطع الأشجار ونلوّث الأنهار والهواء بالدخان والنفايات.", "We make the rivers and air dirty with smoke and rubbish."],
    ["هناك عالم واحد فقط، ومن المهم أن نفكّر في البيئة من أجلنا ومن أجل كل الحيوانات.", "There is only one world."],
    ["دورة الماء: ماء البحر والأنهار يصبح غازًا، ثم غيومًا، ثم مطرًا.", "First, water becomes a gas. Then, it makes clouds. Finally, it rains."],
  ],
};
export const EXPLANATION_SEED: LessonExplanation[] = Object.entries(content).flatMap(([lesson_id, cards], lessonIndex) => cards.map(([arabic_text, english_example], index) => ({ id: `11111111-1111-4111-8111-${String(lessonIndex * 4 + index + 1).padStart(12, "0")}`, lesson_id, card_order: index + 1, arabic_text, english_example, owner_id: null, created_at: "2026-11-23T00:00:00Z" })));
export const explanationInput = z.object({ lesson_id: z.string().min(1).max(100), cards: z.array(z.object({ card_order: z.number().int().min(1).max(4), arabic_text: z.string().trim().min(1).max(1500), english_example: z.string().trim().min(1).max(1000) })).min(3).max(4) }).refine(d => d.cards.every((c, i) => c.card_order === i + 1), "Cards must be ordered 1 to 3 or 4");
export function explanationStage(index: number, count: number) { return index + 1 >= count ? "questions" : "explanation"; }