export type LessonProgress = {
  stars: number;
  best_score: number;
  best_total: number;
  completions: number;
  last_completed_at: string;
};
export type StudentProgress = {
  lessons: Record<string, LessonProgress>;
  activity_dates: string[];
};
export type ReviewItem = {
  question_id: string;
  lesson_id: string;
  grade: number;
  stage: 0 | 1 | 2;
  due_date: string;
  wrong_count: number;
};
export type ClassMembership = {
  challenge_id: string;
  participant_id: string;
  participant_token: string;
  grade: number;
  title: string;
  alias: string;
};
export const EMPTY_PROGRESS: StudentProgress = { lessons: {}, activity_dates: [] };

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export function addDaysKey(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}
export function starsForScore(score: number, total: number): number {
  if (total <= 0) return 0;
  if (score === total) return 3;
  return score / total >= 0.7 ? 2 : 1;
}
export function dayStreak(dates: string[], today = new Date()): number {
  const days = new Set(dates);
  let cursor = localDateKey(today);
  if (!days.has(cursor)) cursor = addDaysKey(cursor, -1);
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDaysKey(cursor, -1);
  }
  return streak;
}
export function completeLesson(progress: StudentProgress, lessonId: string, score: number, total: number, now = new Date()): StudentProgress {
  const stars = starsForScore(score, total);
  const previous = progress.lessons[lessonId];
  const today = localDateKey(now);
  return {
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        stars: Math.max(previous?.stars ?? 0, stars),
        best_score: Math.max(previous?.best_score ?? 0, score),
        best_total: total,
        completions: (previous?.completions ?? 0) + 1,
        last_completed_at: now.toISOString(),
      },
    },
    activity_dates: [...new Set([...progress.activity_dates, today])].sort(),
  };
}
export function totalStars(progress: StudentProgress): number {
  return Object.values(progress.lessons).reduce((sum, lesson) => sum + lesson.stars, 0);
}
export function unitBadges(lessons: { id: string; unit: string }[], progress: StudentProgress) {
  const units = [...new Set(lessons.map((lesson) => lesson.unit))];
  return units.map((unit) => {
    const unitLessons = lessons.filter((lesson) => lesson.unit === unit);
    const completed = unitLessons.filter((lesson) => (progress.lessons[lesson.id]?.stars ?? 0) > 0).length;
    return { unit, completed, total: unitLessons.length, earned: unitLessons.length > 0 && completed === unitLessons.length };
  });
}
const COMPANION_LEVELS = [
  { at: 0, accessory: "", titleAr: "صديق روّاد", messageAr: "كل درس يجعلنا أقوى!" },
  { at: 3, accessory: "🧢", titleAr: "قبعة المستكشف", messageAr: "حصل صديقك على قبعة جديدة!" },
  { at: 8, accessory: "🎒", titleAr: "حقيبة العالم", messageAr: "صديقك مستعد لرحلة معرفة جديدة!" },
  { at: 15, accessory: "🦺", titleAr: "سترة البطل", messageAr: "استمر؛ صديقك يكبر معك!" },
  { at: 25, accessory: "👑", titleAr: "تاج النجوم", messageAr: "مجموعتك من النجوم رائعة!" },
  { at: 40, accessory: "🎓", titleAr: "قبعة روّاد", messageAr: "أصبح صديقك قائد التعلّم!" },
] as const;
export function companionForStars(stars: number) {
  let level = 0;
  COMPANION_LEVELS.forEach((item, index) => { if (stars >= item.at) level = index; });
  const current = COMPANION_LEVELS[level]!;
  const next = COMPANION_LEVELS[level + 1];
  return { level: level + 1, ...current, nextAt: next?.at ?? null };
}
export function recordQuizMistakes(items: ReviewItem[], answers: { question_id: string; correct: boolean }[], lessonId: string, grade: number, now = new Date()): ReviewItem[] {
  const next = [...items];
  const tomorrow = addDaysKey(localDateKey(now), 1);
  answers.filter((answer) => !answer.correct).forEach((answer) => {
    const index = next.findIndex((item) => item.question_id === answer.question_id);
    if (index >= 0) {
      const old = next[index]!;
      next[index] = { ...old, stage: 0, due_date: tomorrow, wrong_count: old.wrong_count + 1 };
    } else {
      next.push({ question_id: answer.question_id, lesson_id: lessonId, grade, stage: 0, due_date: tomorrow, wrong_count: 1 });
    }
  });
  return next;
}
export function answerReviewItem(items: ReviewItem[], questionId: string, correct: boolean, now = new Date()): ReviewItem[] {
  const today = localDateKey(now);
  return items.map((item) => {
    if (item.question_id !== questionId) return item;
    if (!correct) return { ...item, stage: 0, due_date: addDaysKey(today, 1), wrong_count: item.wrong_count + 1 };
    if (item.stage === 0) return { ...item, stage: 1, due_date: addDaysKey(today, 7) };
    return { ...item, stage: 2 };
  });
}
export function dueReviewItems(items: ReviewItem[], grade: number, now = new Date()): ReviewItem[] {
  const today = localDateKey(now);
  return items.filter((item) => item.grade === grade && item.stage < 2 && item.due_date <= today);
}
type ReportAttempt = { grade: number; lesson_id: string; score: number; total: number; created_at: string; answers: { question_id: string; correct: boolean }[] };
export function weeklyParentReport(attempts: ReportAttempt[], lessons: { id: string; title: string }[], questions: { id: string; skill: string }[], grade: number, now = new Date()): string {
  const from = addDaysKey(localDateKey(now), -6);
  const week = attempts.filter((attempt) => attempt.grade === grade && localDateKey(new Date(attempt.created_at)) >= from);
  if (!week.length) return `تقرير روّاد الأسبوعي\nلم تُسجّل محاولات لهذا الصف خلال الأيام السبعة الماضية. شجّع الطالب على إكمال درس قصير.`;
  const lessonNames = [...new Set(week.map((attempt) => lessons.find((lesson) => lesson.id === attempt.lesson_id)?.title ?? attempt.lesson_id))];
  const average = Math.round((week.reduce((sum, attempt) => sum + attempt.score / attempt.total, 0) / week.length) * 100);
  const weak = new Map<string, number>();
  week.forEach((attempt) => attempt.answers.filter((answer) => !answer.correct).forEach((answer) => {
    const skill = questions.find((question) => question.id === answer.question_id)?.skill ?? "General";
    weak.set(skill, (weak.get(skill) ?? 0) + 1);
  }));
  const weakText = [...weak.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([skill, count]) => `${skill} (${count})`).join("، ");
  return `تقرير روّاد الأسبوعي\nالصف: ${grade}\nالدروس: ${lessonNames.join("، ")}\nعدد المحاولات: ${week.length}\nمتوسط النتيجة: ${average}%\n${weakText ? `يحتاج مساعدة في: ${weakText}` : "لم تظهر مهارات تحتاج مساعدة هذا الأسبوع."}\nنقترح مراجعة قصيرة مع النطق والاستماع، ثم إعادة المحاولة بتشجيع.`;
}
