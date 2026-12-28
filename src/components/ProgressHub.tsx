import { Link } from "@tanstack/react-router";
import { Flame, Star, Trophy } from "lucide-react";
import { useDB } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { dayStreak, dueReviewItems, totalStars, unitBadges } from "@/lib/progress";
import { RowadCompanion } from "@/components/RowadCompanion";

export function ProgressHub({ grade }: { grade: number }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const db = useDB();
  const stars = totalStars(db.progress);
  const badges = unitBadges(db.lessons.filter((lesson) => lesson.grade === grade), db.progress);
  const earned = badges.filter((badge) => badge.earned).length;
  const streak = dayStreak(db.progress.activity_dates);
  const reviewCount = dueReviewItems(db.review_items, grade).length;
  return <section className="space-y-4 rounded-3xl border-2 border-border bg-card p-4" aria-label={ar ? "تقدم الطالب" : "Student progress"}>
    <h2 className="text-2xl font-extrabold">{ar ? "رحلتك مع روّاد" : "Your Rowad journey"}</h2>
    <div className="grid grid-cols-3 gap-2 text-center">
      <div className="rounded-2xl bg-accent/30 p-3"><Star className="mx-auto size-6 text-primary" aria-hidden="true" /><div className="font-display text-3xl font-extrabold">{stars}</div><div className="text-sm font-bold">{ar ? "نجمة" : "Stars"}</div></div>
      <div className="rounded-2xl bg-secondary p-3"><Flame className="mx-auto size-6 text-primary" aria-hidden="true" /><div className="font-display text-3xl font-extrabold">{streak}</div><div className="text-sm font-bold">{ar ? "يوم متتالٍ" : "Day streak"}</div></div>
      <div className="rounded-2xl bg-muted p-3"><Trophy className="mx-auto size-6 text-primary" aria-hidden="true" /><div className="font-display text-3xl font-extrabold">{earned}</div><div className="text-sm font-bold">{ar ? "شارة" : "Badges"}</div></div>
    </div>
    <RowadCompanion stars={stars} />
    <div className="space-y-2">
      <h3 className="font-extrabold">{ar ? "شارات الوحدات" : "Unit badges"}</h3>
      {badges.map((badge) => <div key={badge.unit} className={`flex items-center justify-between gap-3 rounded-2xl p-3 ${badge.earned ? "bg-accent/40" : "bg-muted"}`}>
        <div className="min-w-0"><div dir="ltr" className="truncate font-bold">{badge.unit}</div><div className="text-sm text-muted-foreground">{badge.completed}/{badge.total} {ar ? "دروس" : "lessons"}</div></div>
        <span className="shrink-0 text-2xl" aria-label={badge.earned ? (ar ? "شارة مكتملة" : "Badge earned") : (ar ? "شارة غير مكتملة" : "Badge not earned")}>{badge.earned ? "🏅" : "🔒"}</span>
      </div>)}
    </div>
    {reviewCount > 0 ? <Link to="/review/$grade" params={{ grade: String(grade) }} className="block rounded-2xl bg-primary p-4 text-center text-lg font-extrabold text-primary-foreground">🧠 {ar ? `مراجعة ذكية: ${reviewCount} سؤال مستحق` : `Smart review: ${reviewCount} questions due`}</Link> : <p className="rounded-2xl bg-secondary p-3 text-sm font-bold">{ar ? "عندما تخطئ، سيعود السؤال للمراجعة بعد يوم ثم بعد أسبوع." : "Mistakes return for review after one day, then one week."}</p>}
  </section>;
}
