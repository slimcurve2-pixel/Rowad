import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useDB } from "@/lib/store";
import { STAGES } from "@/lib/grades";
import { pictureGameAllowed } from "@/lib/interactive-learning";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Rowad (روّاد) – English from Grade 1 to Secondary 3" },
    { name: "description", content: "Free English practice for every school grade with Arabic explanations and a speaking corner." },
    { property: "og:title", content: "Rowad (روّاد) – English for every grade" },
    { property: "og:description", content: "Free English practice for every school grade with Arabic explanations and a speaking corner." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

function Index() {
  const { t, lang } = useI18n();
  const ar = lang === "ar";
  const db = useDB();
  const [stage, setStage] = useState<string>("primary");
  const current = STAGES.find((s) => s.id === stage) ?? STAGES[0]!;
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground">
        <h1 className="font-display text-3xl font-extrabold leading-tight">{t("appName")}</h1>
        <p className="text-xl font-bold">{t("subject")}</p>
        <p>{t("tagline")}</p>
      </section>
      <div>
        <p className="mb-2 font-bold">{ar ? "اختر المرحلة" : "Choose your stage"} 👇</p>
        <div className="grid grid-cols-3 gap-2">
          {STAGES.map((s) => (
            <button key={s.id} onClick={() => setStage(s.id)} aria-pressed={s.id === stage}
              className={`rounded-2xl border-2 p-3 text-sm font-bold ${s.id === stage ? "border-primary bg-primary/10 text-primary" : "border-border bg-card"}`}>
              {ar ? s.ar : s.en}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 font-bold">{t("chooseGrade")}</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {current.grades.map((g, i) => {
            const n = db.lessons.filter((l) => l.grade === g.n).length;
            return (
              <Link key={g.n} to="/grade/$grade" params={{ grade: String(g.n) }}
                className={`rounded-3xl border-b-8 p-5 text-center transition active:translate-y-1 ${!n ? "border-border bg-muted opacity-70" : i % 2 ? "border-destructive/40 bg-destructive/10" : "border-accent-foreground/20 bg-accent"}`}>
                <div className="text-sm font-bold opacity-70">{ar ? "الصف" : "Grade"}</div>
                <div className="font-display text-lg font-extrabold">{ar ? g.ar : g.en}</div>
                <div className="text-sm">{n ? `${n} ${t("lessons")}` : (ar ? "الدروس قريباً" : "Lessons coming soon")}</div>
                {pictureGameAllowed(g.n)&&<div className="mt-2 rounded-full bg-card px-2 py-1 text-sm font-bold text-primary">{ar?"لعبة المس الصورة متاحة":"Touch the picture available"}</div>}
              </Link>
            );
          })}
        </div>
      </div>
      <Link to="/teacher" className="block rounded-2xl border-2 border-dashed border-foreground/20 p-4 text-center font-bold text-muted-foreground">
        👩‍🏫 {t("teacher")}
      </Link>
    </div>
  );
}
