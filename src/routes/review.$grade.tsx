import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { LearningTools } from "@/components/LearningTools";
import { Button } from "@/components/ui/button";
import { gradeInfo } from "@/lib/grades";
import { answerReviewItem, dueReviewItems } from "@/lib/progress";
import { update, useDB } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/review/$grade")({
  beforeLoad: ({ params }) => { if (!gradeInfo(Number(params.grade))) throw notFound(); },
  head: ({ params }) => ({ meta: [
    { title: `Rowad – Grade ${params.grade} Smart Review` },
    { name: "description", content: "Review mistaken English questions after one day and one week." },
    { property: "og:title", content: `Rowad – Grade ${params.grade} Smart Review` },
    { property: "og:description", content: "Review mistaken English questions after one day and one week." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SmartReview,
});
function SmartReview() {
  const { grade } = Route.useParams();
  const gradeNumber = Number(grade);
  const { lang } = useI18n(); const ar = lang === "ar";
  const db = useDB();
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const due = dueReviewItems(db.review_items, gradeNumber);
  const item = due.find((candidate) => candidate.question_id === currentId) ?? due[0];
  const question = db.questions.find((candidate) => candidate.id === item?.question_id);
  if (!item || !question) return <div className="space-y-4"><h1 className="text-2xl font-extrabold">{ar ? "المراجعة الذكية" : "Smart review"}</h1><p className="rounded-2xl bg-secondary p-4 text-lg font-bold">{ar ? "لا توجد مراجعة مستحقة اليوم. أحسنت! ستظهر الأسئلة التي تخطئ فيها هنا بعد يوم." : "No review is due today. Mistakes will appear here after one day."}</p><Link to="/grade/$grade" params={{ grade }} className="font-bold text-primary">← {ar ? "العودة إلى الصف" : "Back to grade"}</Link></div>;
  const isRight = chosen === question.correct_index;
  function next() {
    if (chosen === null) return;
    if (!checked) { setChecked(true); return; }
    update((current) => ({ ...current, review_items: answerReviewItem(current.review_items, question!.id, isRight) }));
    setChosen(null); setChecked(false); setCurrentId(null);
  }
  return <div className="space-y-5">
    <Link to="/grade/$grade" params={{ grade }} className="text-sm font-bold text-primary">← {ar ? "العودة إلى الصف" : "Back to grade"}</Link>
    <h1 className="font-display text-3xl font-extrabold">{ar ? "المراجعة الذكية" : "Smart review"}</h1>
    <p className="rounded-2xl bg-secondary p-3 font-bold">{ar ? `${due.length} سؤال مستحق · إجابة صحيحة اليوم تعيده بعد أسبوع` : `${due.length} due · a correct answer today brings it back in one week`}</p>
    <div className="text-sm font-bold text-muted-foreground" dir="ltr">{question.skill}</div>
    <h2 dir="ltr" className="text-2xl font-extrabold">{question.question}</h2>
    <LearningTools text={question.question.replace(/_+/g, "blank")} />
    <div className="grid gap-3" dir="ltr">{question.options.map((option, index) => <button type="button" key={option} disabled={checked} onClick={() => setChosen(index)} className={`min-h-14 rounded-2xl border-2 p-4 text-start text-lg font-bold ${checked ? (index === question.correct_index ? "border-success bg-success/15" : index === chosen ? "border-destructive bg-destructive/10" : "border-border opacity-60") : index === chosen ? "border-primary bg-secondary" : "border-border bg-card"}`}>{option}</button>)}</div>
    {checked && <div className={`rounded-2xl p-4 ${isRight ? "bg-success/15" : "bg-destructive/10"}`}><p className="font-bold">{isRight ? (ar ? "أحسنت!" : "Well done!") : (ar ? "لنراجع معًا" : "Let's review")}</p><p>{question.explanation_ar}</p><p dir="ltr" className="mt-2 font-bold">{ar ? "الإجابة الصحيحة" : "Correct answer"}: {question.options[question.correct_index]}</p><LearningTools text={question.options[question.correct_index] ?? ""} /></div>}
    <Button type="button" className="h-14 w-full text-lg" disabled={chosen === null} onClick={next}>{checked ? (ar ? "السؤال التالي" : "Next question") : (ar ? "تحقق" : "Check")}</Button>
  </div>;
}
