import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LearningTools } from "@/components/LearningTools";
import { readAssignment, submitAssignment } from "@/lib/assignments.functions";
import { useI18n } from "@/lib/i18n";

const assignmentQuery = (token: string) => queryOptions({ queryKey: ["student-assignment", token], queryFn: () => readAssignment({ data: { token } }), retry: false, staleTime: 0 });
export const Route = createFileRoute("/assignment/$token")({
  loader: ({ params, context }) => context.queryClient.ensureQueryData(assignmentQuery(params.token)),
  head: () => ({ meta: [{ title: "Teacher Assignment – Primary English" }, { name: "description", content: "Complete your teacher's English test or exercise and receive Arabic explanations." }, { property: "og:title", content: "Teacher Assignment – Primary English" }, { property: "og:description", content: "Complete your teacher's English test or exercise and receive Arabic explanations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  errorComponent: ({ error }) => <div className="space-y-4"><h1 className="text-xl font-bold">الواجب غير متاح / Assignment unavailable</h1><p role="alert">{error instanceof Error ? error.message : "تعذّر فتح الواجب / Unable to open assignment"}</p><Link to="/" className="text-primary">الرئيسية / Home</Link></div>,
  component: Assignment,
});
function Assignment() {
  const { token } = Route.useParams(); const { data } = useSuspenseQuery(assignmentQuery(token));
  const { lang } = useI18n(); const ar = lang === "ar";
  const send = useServerFn(submitAssignment);
  const [name, setName] = useState(""); const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Awaited<ReturnType<typeof submitAssignment>> | null>(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  if (result) return <div className="space-y-5"><h1 className="text-2xl font-bold">{ar ? "وصل حلك إلى المعلم" : "Your answers reached your teacher"}</h1><p className="text-4xl font-bold" dir="ltr">{result.score}/{result.total}</p>{result.questions.map((q, i) => <section key={q.id} className="space-y-2 border-b border-border pb-4"><h2 dir="ltr" className="font-bold">{q.question}</h2><p className={answers[q.id] === q.correct_index ? "text-success" : "text-destructive"} dir="ltr">{q.options[answers[q.id] ?? -1]} → {q.options[q.correct_index]}</p><p dir="rtl">{q.explanation_ar}</p><LearningTools text={q.options[q.correct_index] ?? ""} spelling /></section>)}<Link to="/" className="text-primary">{ar ? "الرئيسية" : "Home"}</Link></div>;
  return <form className="space-y-6" onSubmit={async e => { e.preventDefault(); setBusy(true); setError(""); try { const ordered = data.questions.map(q => answers[q.id] ?? -1); setResult(await send({ data: { token, student_name: name, answers: ordered } })); } catch (e) { setError(e instanceof Error ? e.message : "Unable to submit"); } finally { setBusy(false); } }}>
    <header className="space-y-2"><p className="text-sm text-muted-foreground">{ar ? "واجب المعلم" : "Teacher assignment"} · G{data.grade} · {data.kind === "quiz" ? (ar ? "اختبار" : "Test") : (ar ? "تمرين" : "Exercise")}</p><h1 className="text-2xl font-bold">{data.title}</h1>{data.instructions && <p className="whitespace-pre-wrap">{data.instructions}</p>}</header>
    <label className="block">{ar ? "اسم الطالب" : "Student name"}<input required maxLength={100} value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-card p-3" /></label>
    {data.questions.map((q, i) => <fieldset key={q.id} className="space-y-3 border-b border-border pb-5"><legend dir="ltr" className="text-lg font-bold">{i + 1}. {q.question}</legend><LearningTools text={q.question.replace(/_+/g, "blank")} /><div className="grid gap-2" dir="ltr">{q.options.map((option, index) => <label key={index} className={`flex items-center gap-3 rounded-lg border p-3 ${answers[q.id] === index ? "border-primary bg-secondary" : "border-border bg-card"}`}><input type="radio" required name={q.id} checked={answers[q.id] === index} onChange={() => setAnswers({ ...answers, [q.id]: index })} />{option}</label>)}</div></fieldset>)}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <Button type="submit" className="w-full" disabled={busy || !name.trim() || data.questions.some(q => answers[q.id] === undefined)}>{busy ? (ar ? "جارٍ إرسال الحل…" : "Submitting…") : (ar ? "إرسال الحل للمعلم" : "Submit to teacher")}</Button>
  </form>;
}