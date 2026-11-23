import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { parseQuestions, teacherRevenue, update, useDB } from "@/lib/store";
import { TeacherRoom } from "@/components/TeacherRoom";
import { Button } from "@/components/ui/button";
import { ExplanationEditor } from "@/components/ExplanationEditor";

export const Route = createFileRoute("/teacher")({
  head: () => ({ meta: [
    { title: "Rowad (روّاد) – Teacher Dashboard" },
    { name: "description", content: "Track student results, weak topics, question bank and teacher revenue share." },
    { property: "og:title", content: "Rowad (روّاد) – Teacher Dashboard" },
    { property: "og:description", content: "Track student results, weak topics, question bank and teacher revenue share." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Teacher,
});

const tabs = [["room", "غرفة المعلم", "Teacher room"], ["perf", "الأداء", "Performance"], ["bank", "بنك الأسئلة", "Question bank"], ["money", "الاشتراك والعمولة", "Plans & share"]] as const;
const card = "rounded-2xl border-2 border-border bg-card p-4";
const input = "w-full rounded-xl border-2 border-input bg-background p-2";

function Teacher() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("room");
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold">{ar ? "لوحة المعلم / الإدارة" : "Teacher / Admin dashboard"}</h1>
      <div className="flex gap-1 overflow-x-auto rounded-2xl bg-muted p-1">
        {tabs.map(([k, a, e]) => <Button variant="ghost" key={k} onClick={() => setTab(k)} className={`shrink-0 whitespace-nowrap px-3 py-2 text-sm font-bold ${tab === k ? "bg-card shadow" : "text-muted-foreground"}`}>{ar ? a : e}</Button>)}
      </div>
      {tab === "room" && <TeacherRoom />}
      {tab === "perf" && <Perf ar={ar} />}
      {tab === "bank" && <Bank ar={ar} />}
      {tab === "money" && <Money ar={ar} />}
      <ExplanationEditor />
    </div>
  );
}

function Perf({ ar }: { ar: boolean }) {
  const db = useDB();
  const [grade, setGrade] = useState("all");
  const [lesson, setLesson] = useState("all");
  const atts = db.attempts.filter((a) => (grade === "all" || String(a.grade) === grade) && (lesson === "all" || a.lesson_id === lesson));
  const stats = new Map<string, { wrong: number; total: number }>();
  atts.forEach((a) => a.answers.forEach((x) => { const s = stats.get(x.question_id) ?? { wrong: 0, total: 0 }; s.total++; if (!x.correct) s.wrong++; stats.set(x.question_id, s); }));
  const weak = [...stats.entries()].map(([id, s]) => ({ q: db.questions.find((q) => q.id === id), ...s })).filter((x) => x.q && x.wrong).sort((a, b) => b.wrong / b.total - a.wrong / a.total).slice(0, 5);
  const skills = new Map<string, { wrong: number; total: number }>();
  [...stats.entries()].forEach(([id, s]) => { const sk = db.questions.find((q) => q.id === id)?.skill ?? "?"; const v = skills.get(sk) ?? { wrong: 0, total: 0 }; v.wrong += s.wrong; v.total += s.total; skills.set(sk, v); });
  const avg = atts.length ? Math.round((atts.reduce((s, a) => s + a.score / a.total, 0) / atts.length) * 100) : 0;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <select className={input} value={grade} onChange={(e) => { setGrade(e.target.value); setLesson("all"); }}>
          <option value="all">{ar ? "كل الصفوف" : "All grades"}</option><option value="3">Grade 3</option><option value="5">Grade 5</option>
        </select>
        <select className={input} value={lesson} onChange={(e) => setLesson(e.target.value)}>
          <option value="all">{ar ? "كل الدروس" : "All lessons"}</option>
          {db.lessons.filter((l) => grade === "all" || String(l.grade) === grade).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className={card}><div className="text-sm text-muted-foreground">{ar ? "المحاولات" : "Attempts"}</div><div className="font-display text-3xl font-extrabold">{atts.length}</div></div>
        <div className={card}><div className="text-sm text-muted-foreground">{ar ? "متوسط الدرجة" : "Average"}</div><div className="font-display text-3xl font-extrabold">{avg}%</div></div>
      </div>
      <div className={card}>
        <h3 className="mb-2 font-bold">{ar ? "المهارات الأضعف" : "Weak skills"}</h3>
        {[...skills.entries()].map(([k, v]) => { const p = Math.round((v.wrong / v.total) * 100); return (
          <div key={k} className="mb-2" dir="ltr"><div className="flex justify-between text-sm"><span>{k}</span><span>{p}% wrong</span></div>
            <div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-destructive" style={{ width: `${p}%` }} /></div></div>); })}
        <h3 className="mb-2 mt-4 font-bold">{ar ? "الأسئلة الأصعب" : "Hardest questions"}</h3>
        {weak.length ? weak.map((w) => <div key={w.q!.id} className="border-t border-border py-2 text-sm" dir="ltr">{w.q!.question} <b className="text-destructive">{w.wrong}/{w.total}</b></div>) : <p className="text-sm text-muted-foreground">{ar ? "لا توجد بيانات بعد — جرّب اختبارًا." : "No data yet — take a quiz."}</p>}
      </div>
      <div className={card}>
        <h3 className="mb-2 font-bold">{ar ? "آخر النتائج" : "Recent results"}</h3>
        {atts.slice(-10).reverse().map((a) => <div key={a.id} className="flex justify-between border-t border-border py-2 text-sm" dir="ltr"><span>{a.student_name} · G{a.grade} · {db.lessons.find((l) => l.id === a.lesson_id)?.title}</span><b>{a.score}/{a.total}</b></div>)}
      </div>
    </div>
  );
}

function Bank({ ar }: { ar: boolean }) {
  const db = useDB();
  const [lessonId, setLessonId] = useState(db.lessons[0]?.id ?? "");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [nl, setNl] = useState({ grade: "3", unit: "", title: "" });
  const lesson = db.lessons.find((l) => l.id === lessonId);
  const add = () => {
    if (!lesson) return;
    try {
      const qs = parseQuestions(text, lesson).filter((q) => q.question && q.options.length >= 2);
      update((d) => ({ ...d, questions: [...d.questions, ...qs] }));
      setMsg(ar ? `تمت إضافة ${qs.length} سؤال` : `Added ${qs.length} questions`); setText("");
    } catch { setMsg(ar ? "صيغة غير صحيحة" : "Invalid format"); }
  };
  return (
    <div className="space-y-4">
      <div className={card + " space-y-2"}>
        <h3 className="font-bold">{ar ? "إضافة أسئلة (لصق)" : "Paste questions"}</h3>
        <select className={input} value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
          {db.lessons.map((l) => <option key={l.id} value={l.id}>G{l.grade} · {l.unit} · {l.title}</option>)}
        </select>
        <p className="text-xs text-muted-foreground">{ar ? "الصق مصفوفة JSON، أو سطرًا لكل سؤال:" : "Paste a JSON array, or one line per question:"}<br /><code dir="ltr">Question | opt | *correct | opt | opt | الشرح بالعربي</code></p>
        <textarea dir="ltr" rows={6} className={input + " font-mono text-sm"} value={text} onChange={(e) => setText(e.target.value)} placeholder="He ___ a cat. | have | *has | having | had | مع He نستخدم has" />
        <button onClick={add} disabled={!text.trim()} className="w-full rounded-xl bg-primary p-3 font-bold text-primary-foreground disabled:opacity-40">{ar ? "إضافة" : "Add"}</button>
        {msg && <p className="text-sm font-bold text-success">{msg}</p>}
      </div>
      <div className={card + " space-y-2"}>
        <h3 className="font-bold">{ar ? "درس جديد" : "New lesson"}</h3>
        <div className="grid grid-cols-3 gap-2">
          <select className={input} value={nl.grade} onChange={(e) => setNl({ ...nl, grade: e.target.value })}><option>3</option><option>5</option></select>
          <input className={input + " col-span-2"} placeholder="Unit 4 - Animals" value={nl.unit} onChange={(e) => setNl({ ...nl, unit: e.target.value })} dir="ltr" />
        </div>
        <input className={input} placeholder="Lesson title" value={nl.title} onChange={(e) => setNl({ ...nl, title: e.target.value })} dir="ltr" />
        <button disabled={!nl.unit || !nl.title} onClick={() => { const id = `g${nl.grade}-${Date.now()}`; update((d) => ({ ...d, lessons: [...d.lessons, { id, grade: Number(nl.grade) as 3 | 5, subject: "English", unit: nl.unit, title: nl.title }] })); setLessonId(id); setNl({ grade: nl.grade, unit: "", title: "" }); }} className="w-full rounded-xl bg-secondary p-3 font-bold text-secondary-foreground disabled:opacity-40">{ar ? "إنشاء الدرس" : "Create lesson"}</button>
      </div>
      <div className={card}>
        <h3 className="mb-2 font-bold">{ar ? "أسئلة الدرس" : "Lesson questions"} ({db.questions.filter((q) => q.lesson_id === lessonId).length})</h3>
        {db.questions.filter((q) => q.lesson_id === lessonId).map((q) => (
          <div key={q.id} className="flex items-start justify-between gap-2 border-t border-border py-2 text-sm">
            <div dir="ltr">{q.question} <span className="text-success">✓ {q.options[q.correct_index]}</span></div>
            <button onClick={() => update((d) => ({ ...d, questions: d.questions.filter((x) => x.id !== q.id) }))} className="text-destructive">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Money({ ar }: { ar: boolean }) {
  const db = useDB();
  const s = db.settings;
  const [tn, setTn] = useState("");
  const nextCode = `TCH-${101 + db.teachers.length}`;
  const setS = (p: Partial<typeof s>) => update((d) => ({ ...d, settings: { ...d.settings, ...p } }));
  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className="mb-3 font-bold">{ar ? "وضع التطبيق" : "App mode"}</h3>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          {(["free", "paid"] as const).map((m) => <button key={m} onClick={() => setS({ mode: m })} className={`rounded-lg p-2 font-bold ${s.mode === m ? (m === "free" ? "bg-success text-primary-foreground" : "bg-accent text-accent-foreground") : "text-muted-foreground"}`}>
            {m === "free" ? (ar ? "الإطلاق المجاني" : "Free Launch Mode") : (ar ? "الخطة المدفوعة" : "Paid Plan Mode")}</button>)}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{s.mode === "free" ? (ar ? "كل شيء مجاني. يتم تتبّع الإحالات فقط، والعمولة = 0." : "Everything is free. Referrals are tracked; commission is 0.") : (ar ? "تُحسب العمولة لكل طالب مُحال (تتبّع فقط، لا يتم تحصيل دفعات بعد)." : "Commission is calculated per referred student (tracking only — no payments collected yet).")}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <label>{ar ? "السعر الشهري ($)" : "Monthly price ($)"}<input type="number" min={0} className={input} value={s.monthly_price} onChange={(e) => setS({ monthly_price: Number(e.target.value) })} /></label>
          <label>{ar ? "نسبة المعلم الافتراضية %" : "Default share %"}<input type="number" min={0} max={100} className={input} value={s.default_share} onChange={(e) => setS({ default_share: Number(e.target.value) })} /></label>
        </div>
      </div>
      <div className={card + " space-y-2"}>
        <h3 className="font-bold">{ar ? "تعيين كود معلم" : "Assign teacher code"}</h3>
        <div className="flex gap-2">
          <input className={input} placeholder={ar ? "اسم المعلم" : "Teacher name"} value={tn} onChange={(e) => setTn(e.target.value)} />
          <button disabled={!tn.trim()} onClick={() => { update((d) => ({ ...d, teachers: [...d.teachers, { code: nextCode, name: tn.trim(), share_percent: d.settings.default_share }] })); setTn(""); }} className="whitespace-nowrap rounded-xl bg-primary px-4 font-bold text-primary-foreground disabled:opacity-40">+ {nextCode}</button>
        </div>
      </div>
      <div className={card}>
        <h3 className="mb-2 font-bold">{ar ? "متتبع عمولة المعلمين" : "Teacher commission tracker"}</h3>
        <div className="space-y-2">
          {db.teachers.map((t) => { const r = teacherRevenue(db, t); return (
            <div key={t.code} className="rounded-xl bg-muted p-3">
              <div className="flex items-center justify-between"><b dir="ltr">{t.code}</b><span>{t.name}</span></div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
                <div><div className="text-muted-foreground">{ar ? "طلاب" : "Students"}</div><b>{r.students}</b></div>
                <div><div className="text-muted-foreground">{ar ? "النسبة %" : "Share %"}</div>
                  <input type="number" min={0} max={100} className="w-16 rounded border border-input bg-card text-center" value={t.share_percent} onChange={(e) => update((d) => ({ ...d, teachers: d.teachers.map((x) => x.code === t.code ? { ...x, share_percent: Number(e.target.value) } : x) }))} /></div>
                <div><div className="text-muted-foreground">{ar ? "العمولة" : "Earned"}</div><b className="text-success">${r.share.toFixed(2)}</b></div>
              </div>
            </div>); })}
        </div>
      </div>
    </div>
  );
}
