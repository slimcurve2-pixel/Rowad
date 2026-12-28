import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useDB } from "@/lib/store";
import { gradeInfo } from "@/lib/grades";
import { DIALOGUES } from "@/lib/dialogues";
import { PictureGame } from "@/components/PictureGame";
import { pictureGameAllowed } from "@/lib/interactive-learning";
import { ProgressHub } from "@/components/ProgressHub";
import { ClassChallenge } from "@/components/ClassChallenge";
import { WordFlashcards } from "@/components/WordFlashcards";
import { ParentReport } from "@/components/ParentReport";

const UPCOMING_UNITS: Record<number, string[]> = {
  8: ["Unit 2 - Stay Healthy", "Unit 3 - Amazing Places", "Unit 4 - School Time", "Unit 5 - Animals and Nature", "Unit 6 - The Universe", "Unit 7 - Sport and Health", "Unit 8 - Looking Back"],
};

export const Route = createFileRoute("/grade/$grade")({
  beforeLoad: ({ params }) => { if (!gradeInfo(Number(params.grade))) throw notFound(); },
  head: ({ params }) => ({ meta: [
    { title: `Rowad – Grade ${params.grade} English Lessons` },
    { name: "description", content: `Units and lesson quizzes for Grade ${params.grade} English.` },
    { property: "og:title", content: `Rowad – Grade ${params.grade} English Lessons` },
    { property: "og:description", content: `Units and lesson quizzes for Grade ${params.grade} English.` },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: GradePage,
});

function GradePage() {
  const { grade } = Route.useParams();
  const { t, lang } = useI18n();
  const ar = lang === "ar";
  const info = gradeInfo(Number(grade));
  const hasTalk = DIALOGUES.some((d) => d.grade === Number(grade));
  const db = useDB();
  const lessons = db.lessons.filter((l) => l.grade === Number(grade));
  const units = [...new Set(lessons.map((l) => l.unit))];
  return (
    <div className="space-y-5">
      <Link to="/" className="text-sm font-bold text-primary">← {t("back")}</Link>
      <h1 className="font-display text-3xl font-extrabold">{t("grade")} {info ? (ar ? info.ar : info.en) : grade}</h1>
      <p className="text-xl font-bold text-primary">{t("subject")}</p>
      <ProgressHub grade={Number(grade)} />
      {pictureGameAllowed(Number(grade)) && <PictureGame />}
      <ClassChallenge grade={Number(grade)} />
      <WordFlashcards grade={Number(grade)} />
      {!lessons.length && <div className="rounded-2xl border-2 border-dashed border-border p-6 text-center text-lg font-bold text-muted-foreground">{ar ? "دروس هذا الصف قريباً ⏳" : "Lessons for this grade are coming soon ⏳"}</div>}
      {hasTalk && <Link to="/speak/$grade" params={{ grade }} className="block rounded-2xl bg-secondary p-4 text-center text-lg font-extrabold text-secondary-foreground">🎤 {ar ? "ركن المحادثة" : "Speaking corner"}</Link>}
      {units.map((u) => (
        <section key={u} className="space-y-2">
          <h2 className="font-bold text-muted-foreground" dir="ltr">{u}</h2>
          {lessons.filter((l) => l.unit === u).map((l) => {
            const n = db.questions.filter((q) => q.lesson_id === l.id).length;
            return (
              <Link key={l.id} to="/quiz/$lessonId" params={{ lessonId: l.id }}
                className="flex items-center justify-between rounded-2xl border-2 border-border bg-card p-4 shadow-sm active:scale-[.99]">
                <div className="min-w-0"><div dir="ltr" className="font-bold">{l.title}</div><div className="text-sm text-muted-foreground">{ar?"شرح قصصي مفصل • ترجمة • قواعد ومعاني الكلمات":"Detailed story • translation • grammar and vocabulary"}</div><div className="text-sm text-muted-foreground">{n} {t("questions")}</div><div className="text-sm font-bold text-primary">{"⭐".repeat(db.progress.lessons[l.id]?.stars ?? 0) || (ar ? "لم يبدأ بعد" : "Not started")}</div></div>
                <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("start")}</span>
              </Link>
            );
          })}
        </section>
      ))}
      {(UPCOMING_UNITS[Number(grade)] ?? []).map((u) => (
        <div key={u} className="flex items-center justify-between rounded-2xl border-2 border-dashed border-border bg-muted p-4 opacity-70">
          <span className="font-bold" dir="ltr">{u}</span>
          <span className="text-sm font-bold text-muted-foreground">{ar ? "قريباً" : "Coming soon"}</span>
        </div>
      ))}
      <ParentReport grade={Number(grade)} />
    </div>
  );
}
