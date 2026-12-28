import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Send, RefreshCw, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { listAssignments, createAssignment, setAssignmentActive } from "@/lib/assignments.functions";
import { TeacherChallenges } from "@/components/TeacherChallenges";

export function TeacherRoom() {
  const { lang } = useI18n(); const ar = lang === "ar"; const db = useDB();
  const qc = useQueryClient();
  const [title, setTitle] = useState(""); const [kind, setKind] = useState<"quiz" | "exercise">("quiz");
  const [lessonId, setLessonId] = useState(db.lessons[0]?.id ?? "");
  const [selected, setSelected] = useState<string[]>([]); const [instructions, setInstructions] = useState("");
  const [msg, setMsg] = useState("");
  const session = useQuery({ queryKey: ["teacher-session"], queryFn: async () => (await supabase.auth.getUser()).data.user });
  const list = useServerFn(listAssignments); const create = useServerFn(createAssignment); const toggle = useServerFn(setAssignmentActive);
  const data = useQuery({ queryKey: ["teacher-assignments", session.data?.id], queryFn: () => list(), enabled: !!session.data });
  const createMutation = useMutation({ mutationFn: async () => {
    const lesson = db.lessons.find(l => l.id === lessonId); if (!lesson) throw new Error("Choose a lesson");
    return create({ data: { title, kind, grade: lesson.grade, instructions, questions: db.questions.filter(q => selected.includes(q.id)).map(q => ({ id: q.id, question: q.question, options: q.options, correct_index: q.correct_index, explanation_ar: q.explanation_ar })) } });
  }, onSuccess: () => { setTitle(""); setSelected([]); setMsg(ar ? "تم إرسال الواجب؛ رابط المشاركة جاهز" : "Assignment ready to share"); void qc.invalidateQueries({ queryKey: ["teacher-assignments"] }); }, onError: e => setMsg(e.message) });
  const toggleMutation = useMutation({ mutationFn: (input: { id: string; active: boolean }) => toggle({ data: input }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ["teacher-assignments"] }); }, onError: e => setMsg(e.message) });
  const input = "w-full rounded-md border border-input bg-background p-3";
  if (session.isPending) return <p>{ar ? "جارٍ التحميل…" : "Loading…"}</p>;
  if (!session.data) return <section className="space-y-4 py-4"><h2 className="text-xl font-bold">{ar ? "غرفة المعلم" : "Teacher room"}</h2><Button variant="outline" onClick={async () => { const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/teacher" }); if (result.error) setMsg(result.error.message); else if (!result.redirected) void qc.invalidateQueries({ queryKey: ["teacher-session"] }); }}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.97 1.16-2.03 0-4.81-2.11-5.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>{ar ? "المتابعة باستخدام Google" : "Continue with Google"}</Button>{msg && <p role="alert">{msg}</p>}</section>;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">{ar ? "غرفة المعلم" : "Teacher room"}</h2><Button size="sm" variant="ghost" onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); void qc.invalidateQueries({ queryKey: ["teacher-session"] }); }}><LogOut />{ar ? "خروج" : "Sign out"}</Button></div>
    <form className="space-y-3" onSubmit={e => { e.preventDefault(); setMsg(""); createMutation.mutate(); }}>
      <label className="block">{ar ? "عنوان الواجب" : "Assignment title"}<input required maxLength={120} className={input} value={title} onChange={e => setTitle(e.target.value)} /></label>
      <div className="flex gap-2">{(["quiz", "exercise"] as const).map(k => <Button key={k} type="button" aria-pressed={kind === k} variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>{k === "quiz" ? (ar ? "اختبار" : "Test") : (ar ? "تمرين" : "Exercise")}</Button>)}</div>
      <label className="block">{ar ? "الدرس" : "Lesson"}<select className={input} value={lessonId} onChange={e => { setLessonId(e.target.value); setSelected([]); }}>{db.lessons.map(l => <option key={l.id} value={l.id}>G{l.grade} · {l.title}</option>)}</select></label>
      <label className="block">{ar ? "تعليمات للطلبة" : "Student instructions"}<textarea maxLength={2000} className={input} value={instructions} onChange={e => setInstructions(e.target.value)} /></label>
      <fieldset className="space-y-2"><legend className="font-bold">{ar ? "اختر الأسئلة" : "Select questions"} ({selected.length})</legend>{db.questions.filter(q => q.lesson_id === lessonId).map(q => <label key={q.id} className="flex items-start gap-3 border-b border-border py-2" dir="ltr"><input type="checkbox" className="mt-1" checked={selected.includes(q.id)} onChange={e => setSelected(e.target.checked ? [...selected, q.id] : selected.filter(id => id !== q.id))} /><span>{q.question}</span></label>)}</fieldset>
      <Button className="w-full" type="submit" disabled={!title.trim() || !selected.length || createMutation.isPending}><Send />{createMutation.isPending ? (ar ? "جارٍ الحفظ…" : "Saving…") : (ar ? "إنشاء وإرسال الواجب" : "Create assignment")}</Button>
    </form>
    {msg && <p role="status" className="text-sm">{msg}</p>}
    <TeacherChallenges />
    <div className="flex items-center justify-between"><h3 className="font-bold">{ar ? "واجباتي ونتائج الطلبة" : "Assignments & student results"}</h3><Button size="icon" variant="ghost" title={ar ? "تحديث النتائج" : "Refresh results"} aria-label="Refresh results" onClick={() => data.refetch()}><RefreshCw /></Button></div>
    {data.error && <p role="alert" className="text-destructive">{data.error.message}</p>}
    {data.data?.assignments.length === 0 && <p className="text-muted-foreground">{ar ? "لا توجد واجبات بعد" : "No assignments yet"}</p>}
    {data.data?.assignments.map(a => <article key={a.id} className="space-y-3 rounded-lg border border-border bg-card p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{a.title}</h3><span className={a.active ? "text-success" : "text-muted-foreground"}>{a.active ? (ar ? "مفتوح" : "Open") : (ar ? "مغلق" : "Closed")}</span></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={async () => { const url = `${window.location.origin}/assignment/${a.share_token}`; try { await navigator.clipboard.writeText(url); setMsg(ar ? "تم نسخ رابط الواجب" : "Link copied"); } catch { setMsg(url); } }}><Copy />{ar ? "نسخ رابط الإرسال" : "Copy share link"}</Button><Button variant="secondary" size="sm" disabled={toggleMutation.isPending} onClick={() => toggleMutation.mutate({ id: a.id, active: !a.active })}>{a.active ? (ar ? "إغلاق الواجب" : "Close") : (ar ? "إعادة الفتح" : "Reopen")}</Button></div>{data.data?.submissions.filter(s => s.assignment_id === a.id).map(s => <div key={s.id} className="flex justify-between gap-3 border-t border-border pt-2"><span>{s.student_name}</span><b dir="ltr">{s.score}/{s.total}</b></div>)}</article>)}
  </div>;
}
