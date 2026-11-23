import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDB, update } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { explanationsQuery } from "@/lib/explanations-query";
import { saveExplanations } from "@/lib/explanations.functions";
import { supabase } from "@/integrations/supabase/client";
import type { LessonExplanation } from "@/lib/explanations";

export function ExplanationEditor() {
  const db = useDB(); const { lang } = useI18n(); const ar = lang === "ar";
  const [lessonId, setLessonId] = useState(db.lessons[0]?.id ?? "");
  const [editing, setEditing] = useState(false);
  const session = useQuery({ queryKey: ["teacher-session"], queryFn: async () => (await supabase.auth.getUser()).data.user });
  return <section className="space-y-3 border-t border-border pt-4"><Button variant="outline" onClick={() => setEditing(!editing)}><Pencil />{ar ? "تعديل الشرح" : "Edit explanations"}</Button>{editing && <>
    {!session.data && <p className="text-sm">{ar ? "سجّل الدخول من غرفة المعلم لحفظ الشرح" : "Sign in from the teacher room to save explanations"}</p>}
    <label className="block">{ar ? "الدرس" : "Lesson"}<select className="w-full rounded-lg border border-input bg-background p-3" value={lessonId} onChange={e => setLessonId(e.target.value)}>{db.lessons.map(l => <option key={l.id} value={l.id}>G{l.grade} · {l.title}</option>)}</select></label>
    <Editor key={lessonId} lessonId={lessonId} canSave={!!session.data} />
  </>}</section>;
}
function Editor({ lessonId, canSave }: { lessonId: string; canSave: boolean }) {
  const query = useQuery(explanationsQuery(lessonId));
  if (query.isPending) return <p>جارٍ تحميل الشرح… / Loading explanations…</p>;
  return <CardForm lessonId={lessonId} cards={query.data ?? []} canSave={canSave} />;
}
function CardForm({ lessonId, cards, canSave }: { lessonId: string; cards: LessonExplanation[]; canSave: boolean }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const qc = useQueryClient();
  const [draft, setDraft] = useState(cards.length ? cards.map(c => ({ card_order: c.card_order, arabic_text: c.arabic_text, english_example: c.english_example })) : [1, 2, 3].map(card_order => ({ card_order, arabic_text: "", english_example: "" })));
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const save = useServerFn(saveExplanations);
  return <form className="space-y-4" onSubmit={async e => { e.preventDefault(); setBusy(true); setMsg(""); try {
    const rows = await save({ data: { lesson_id: lessonId, cards: draft } });
    update(d => ({ ...d, lesson_explanations: [...d.lesson_explanations.filter(c => c.lesson_id !== lessonId), ...rows] }));
    qc.setQueryData(["lesson-explanations", lessonId], rows);
    setMsg(ar ? "تم حفظ الشرح للطلبة" : "Explanations saved for students");
  } catch (e) { setMsg(e instanceof Error ? e.message : "Unable to save"); } finally { setBusy(false); } }}>
    {draft.map((c, i) => <fieldset key={c.card_order} className="space-y-2 rounded-lg border border-border bg-card p-4"><legend className="font-bold">{ar ? "البطاقة" : "Card"} {c.card_order}</legend>
      <label className="block">{ar ? "الشرح بالعربي" : "Arabic explanation"}<textarea dir="rtl" required maxLength={1500} rows={3} className="mt-1 w-full rounded-md border border-input bg-background p-3 text-lg" value={c.arabic_text} onChange={e => setDraft(draft.map((card, k) => k === i ? { ...card, arabic_text: e.target.value } : card))} /></label>
      <label className="block">{ar ? "مثال إنجليزي" : "English example"}<input dir="ltr" required maxLength={1000} className="mt-1 w-full rounded-md border border-input bg-background p-3 text-lg" value={c.english_example} onChange={e => setDraft(draft.map((card, k) => k === i ? { ...card, english_example: e.target.value } : card))} /></label>
    </fieldset>)}
    <Button type="submit" disabled={!canSave || busy} className="h-12 w-full text-lg"><Save />{busy ? (ar ? "جارٍ الحفظ…" : "Saving…") : (ar ? "حفظ الشرح" : "Save explanations")}</Button>
    {msg && <p role="status">{msg}</p>}
  </form>;
}