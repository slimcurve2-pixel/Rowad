import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useDB } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Rowad (روّاد) – English for Grades 3 & 5" },
    { name: "description", content: "Free English practice quizzes for Grades 3 and 5 with Arabic explanations." },
    { property: "og:title", content: "Rowad (روّاد) – English for Grades 3 & 5" },
    { property: "og:description", content: "Free English practice quizzes for Grades 3 and 5 with Arabic explanations." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

function Index() {
  const { t } = useI18n();
  const db = useDB();
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground">
        <h1 className="font-display text-3xl font-extrabold leading-tight">{t("appName")}</h1>
        <p className="text-xl font-bold">{t("subject")}</p>
        <p>{t("tagline")}</p>
        <p className="mt-2 opacity-90">{t("chooseGrade")} 👇</p>
      </section>
      <div className="grid grid-cols-2 gap-4">
        {([3, 5] as const).map((g, i) => (
          <Link key={g} to="/grade/$grade" params={{ grade: String(g) }}
            className={`rounded-3xl border-b-8 p-5 text-center transition active:translate-y-1 ${i ? "border-destructive/40 bg-destructive/10" : "border-accent-foreground/20 bg-accent"}`}>
            <div className="text-sm font-bold opacity-70">{t("grade")}</div>
            <div className="font-display text-6xl font-extrabold">{g}</div>
            <div className="text-sm">{db.lessons.filter((l) => l.grade === g).length} {t("lessons")}</div>
          </Link>
        ))}
      </div>
      <Link to="/teacher" className="block rounded-2xl border-2 border-dashed border-foreground/20 p-4 text-center font-bold text-muted-foreground">
        👩‍🏫 {t("teacher")}
      </Link>
    </div>
  );
}
