import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { createClassChallenge, listClassChallenges, setClassChallengeActive } from "@/lib/class-challenges.functions";

function mondayKey(): string {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const year = date.getFullYear(); const month = String(date.getMonth() + 1).padStart(2, "0"); const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export function TeacherChallenges() {
  const { lang } = useI18n(); const ar = lang === "ar";
  const qc = useQueryClient();
  const [title, setTitle] = useState(""); const [grade, setGrade] = useState("3"); const [msg, setMsg] = useState("");
  const list = useServerFn(listClassChallenges); const create = useServerFn(createClassChallenge); const toggle = useServerFn(setClassChallengeActive);
  const data = useQuery({ queryKey: ["teacher-class-challenges"], queryFn: () => list() });
  const createMutation = useMutation({ mutationFn: () => create({ data: { title, grade: Number(grade) } }), onSuccess: () => { setTitle(""); void qc.invalidateQueries({ queryKey: ["teacher-class-challenges"] }); }, onError: (error) => setMsg(error.message) });
  const toggleMutation = useMutation({ mutationFn: (input: { id: string; active: boolean }) => toggle({ data: input }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ["teacher-class-challenges"] }); }, onError: (error) => setMsg(error.message) });
  const week = mondayKey();
  return <section className="space-y-4 rounded-2xl border-2 border-border bg-card p-4">
    <div className="flex items-center gap-2"><Users className="text-primary" aria-hidden="true" /><h2 className="text-xl font-extrabold">{ar ? "تحدي الفصل" : "Class challenge"}</h2></div>
    <p className="text-sm text-muted-foreground">{ar ? "أنشئ رمزًا لصفك. يرى الطلاب الأسماء المستعارة والنجوم فقط." : "Create a class code. Students see nicknames and stars only."}</p>
    <form className="grid gap-2 sm:grid-cols-[1fr_120px_auto]" onSubmit={(event) => { event.preventDefault(); setMsg(""); createMutation.mutate(); }}>
      <input required maxLength={100} aria-label={ar ? "اسم التحدي" : "Challenge title"} className="min-h-12 rounded-xl border-2 border-input bg-background p-3" placeholder={ar ? "مثال: فصل النجوم" : "Example: Star class"} value={title} onChange={(event) => setTitle(event.target.value)} />
      <select aria-label={ar ? "صف التحدي" : "Challenge grade"} className="min-h-12 rounded-xl border-2 border-input bg-background p-3" value={grade} onChange={(event) => setGrade(event.target.value)}><option value="3">Grade 3</option><option value="5">Grade 5</option><option value="8">Grade 8</option></select>
      <Button type="submit" disabled={!title.trim() || createMutation.isPending}>{ar ? "إنشاء" : "Create"}</Button>
    </form>
    {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
    {data.error && <p role="alert" className="text-sm text-destructive">{data.error.message}</p>}
    {data.data?.challenges.map((challenge) => {
      const participants = data.data?.participants.filter((participant) => participant.challenge_id === challenge.id) ?? [];
      const board = participants.map((participant) => ({ alias: participant.alias, stars: data.data?.stars.filter((star) => star.participant_id === participant.id && star.week_start === week).reduce((sum, star) => sum + star.stars, 0) ?? 0 })).sort((a, b) => b.stars - a.stars || a.alias.localeCompare(b.alias));
      return <article key={challenge.id} className="space-y-3 rounded-2xl bg-muted p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-extrabold">{challenge.title}</h3><p className="text-sm">Grade {challenge.grade} · {challenge.active ? (ar ? "مفتوح" : "Open") : (ar ? "مغلق" : "Closed")}</p></div><Button type="button" variant="outline" size="sm" onClick={() => toggleMutation.mutate({ id: challenge.id, active: !challenge.active })}>{challenge.active ? (ar ? "إغلاق" : "Close") : (ar ? "فتح" : "Reopen")}</Button></div>
        <Button type="button" variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(challenge.join_code); setMsg(ar ? "تم نسخ رمز الفصل" : "Class code copied"); } catch { setMsg(challenge.join_code); } }}><Copy />{ar ? `رمز الفصل: ${challenge.join_code}` : `Class code: ${challenge.join_code}`}</Button>
        <div className="space-y-1">{board.slice(0, 10).map((row, index) => <div key={row.alias} className="flex justify-between border-t border-border pt-1 text-sm"><span>{index + 1}. {row.alias}</span><b>⭐ {row.stars}</b></div>)}</div>
        {!board.length && <p className="text-sm text-muted-foreground">{ar ? "شارك الرمز مع الطلاب ليظهروا هنا." : "Share the code; students appear here after joining."}</p>}
      </article>;
    })}
  </section>;
}
