import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { update, uid, useDB, type Attempt } from "@/lib/store";
import { LearningTools } from "@/components/LearningTools";

export const Route = createFileRoute("/quiz/$lessonId")({
  head: () => ({ meta: [
    { title: "Lesson Quiz – Primary English" },
    { name: "description", content: "Short interactive quiz with instant feedback and Arabic explanations." },
    { property: "og:title", content: "Lesson Quiz – Primary English" },
    { property: "og:description", content: "Short interactive quiz with instant feedback and Arabic explanations." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Quiz,
});

function Quiz() {
  const { lessonId } = Route.useParams();
  const { t } = useI18n();
  const db = useDB();
  const lesson = db.lessons.find((l) => l.id === lessonId);
  const qs = db.questions.filter((q) => q.lesson_id === lessonId);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Attempt["answers"]>([]);

  if (!lesson) return <p>Lesson not found. <Link to="/" className="text-primary">Home</Link></p>;
  const done = answers.length === qs.length && qs.length > 0 && !checked;

  if (!started) return (
    <div className="space-y-4">
      <Link to="/grade/$grade" params={{ grade: String(lesson.grade) }} className="text-sm font-bold text-primary">← {t("back")}</Link>
      <h1 className="font-display text-2xl font-extrabold" dir="ltr">{lesson.title}</h1>
      <p className="text-muted-foreground">{qs.length} {t("questions")}</p>
      <input className="w-full rounded-xl border-2 border-input bg-card p-3" placeholder={t("yourName")} value={name} onChange={(e) => setName(e.target.value)} />
      <input className="w-full rounded-xl border-2 border-input bg-card p-3" placeholder={t("teacherCode")} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} dir="ltr" />
      <button disabled={!name.trim() || !qs.length} onClick={() => setStarted(true)} className="w-full rounded-2xl bg-primary p-4 text-lg font-bold text-primary-foreground disabled:opacity-40">{t("start")}</button>
    </div>
  );

  if (done) {
    const score = answers.filter((a) => a.correct).length;
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-3xl bg-accent p-8">
          <div className="font-bold">{t("result")}</div>
          <div className="font-display text-6xl font-extrabold">{score}/{qs.length}</div>
          <div className="text-4xl">{score === qs.length ? "🏆" : score >= qs.length / 2 ? "👏" : "💪"}</div>
        </div>
        <div className="space-y-2 text-start">
          {qs.map((q, k) => { const a = answers[k]; return (
            <div key={q.id} className={`rounded-xl p-3 ${a?.correct ? "bg-success/10" : "bg-destructive/10"}`}>
              <div dir="ltr" className="font-bold">{a?.correct ? "✅" : "❌"} {q.question}</div>
              <div className="text-sm" dir="rtl">{q.options[q.correct_index]} — {q.explanation_ar}</div>
              <LearningTools text={q.options[q.correct_index] ?? ""} spelling />
            </div>); })}
        </div>
        <button onClick={() => { setAnswers([]); setI(0); }} className="w-full rounded-2xl bg-primary p-4 font-bold text-primary-foreground">{t("retry")}</button>
        <Link to="/grade/$grade" params={{ grade: String(lesson.grade) }} className="block font-bold text-primary">{t("back")}</Link>
      </div>
    );
  }

  const q = qs[i];
  if (!q) return <p>لا توجد أسئلة / No questions available</p>;
  const isRight = chosen === q.correct_index;
  const onCheck = () => {
    if (chosen === null) return;
    if (!checked) { setChecked(true); return; }
    const next = [...answers, { question_id: q.id, chosen, correct: isRight }];
    setAnswers(next); setChecked(false); setChosen(null);
    if (next.length === qs.length) {
      const attempt: Attempt = { id: uid(), student_name: name.trim(), grade: lesson.grade, lesson_id: lesson.id, teacher_code: code.trim() || null, answers: next, score: next.filter((a) => a.correct).length, total: qs.length, created_at: new Date().toISOString() };
      update((d) => ({ ...d, attempts: [...d.attempts, attempt] }));
    } else setI(i + 1);
  };
  return (
    <div className="space-y-5">
      <div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <div className="text-sm font-bold text-muted-foreground" dir="ltr">{q.skill} · {i + 1}/{qs.length}</div>
      <h2 className="font-display text-2xl font-extrabold" dir="ltr">{q.question}</h2>
      <LearningTools key={q.id} text={q.question.replace(/_+/g, "blank")} />
      <div className="grid gap-3" dir="ltr">
        {q.options.map((o, k) => {
          const state = checked ? (k === q.correct_index ? "border-success bg-success/15" : k === chosen ? "border-destructive bg-destructive/10" : "border-border bg-card opacity-60") : k === chosen ? "border-primary bg-secondary" : "border-border bg-card";
          return <button key={k} disabled={checked} onClick={() => setChosen(k)} className={`rounded-2xl border-2 border-b-4 p-4 text-start text-lg font-bold ${state}`}>{o}</button>;
        })}
      </div>
      {checked && (
        <div className={`rounded-2xl p-4 ${isRight ? "bg-success/15" : "bg-destructive/10"}`}>
          <div className="font-bold">{isRight ? t("correct") : t("wrong")}</div>
          <p dir="rtl" className="mt-1">{q.explanation_ar}</p>
          <LearningTools key={`${q.id}-answer`} text={q.options[q.correct_index] ?? ""} spelling />
        </div>
      )}
      <button disabled={chosen === null} onClick={onCheck} className="w-full rounded-2xl bg-primary p-4 text-lg font-bold text-primary-foreground disabled:opacity-40">{checked ? t("next") : t("check")}</button>
    </div>
  );
}
