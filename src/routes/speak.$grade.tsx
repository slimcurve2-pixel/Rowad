import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Mic } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { gradeInfo } from "@/lib/grades";
import { DIALOGUES, scoreSpeech, feedbackAr, type Dialogue } from "@/lib/dialogues";
import { LearningTools } from "@/components/LearningTools";
import { FreeTalk } from "@/components/FreeTalk";
import { freeTalkAllowedGrade } from "@/lib/free-talk";
import { streamSpeech } from "@/lib/stream-speech";

export const Route = createFileRoute("/speak/$grade")({
  beforeLoad: ({ params }) => { if (!gradeInfo(Number(params.grade))) throw notFound(); },
  head: ({ params }) => ({ meta: [
    { title: `Rowad – Speaking corner, Grade ${params.grade}` },
    { name: "description", content: "Guided English dialogues from your lessons with voice answers and Arabic corrections." },
    { property: "og:title", content: `Rowad – Speaking corner, Grade ${params.grade}` },
    { property: "og:description", content: "Guided English dialogues from your lessons with voice answers and Arabic corrections." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SpeakPage,
});

type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void };

function SpeakPage() {
  const { grade } = Route.useParams();
  const { lang } = useI18n();
  const ar = lang === "ar";
  const list = DIALOGUES.filter((d) => d.grade === Number(grade));
  const [active, setActive] = useState<Dialogue | null>(null);
  const [free, setFree] = useState(false);
  return (
    <div className="space-y-5">
      <Link to="/grade/$grade" params={{ grade }} className="text-sm font-bold text-primary">← {ar ? "رجوع" : "Back"}</Link>
      <h1 className="font-display text-3xl font-extrabold">🎤 {ar ? "ركن المحادثة" : "Speaking corner"}</h1>
      {free ? <FreeTalk grade={Number(grade)} onExit={() => setFree(false)} /> : active ? <Talk key={active.id} d={active} onExit={() => setActive(null)} /> : <>
        {freeTalkAllowedGrade(Number(grade)) && <button onClick={() => setFree(true)} className="flex w-full items-center justify-between rounded-2xl bg-primary p-5 text-start text-primary-foreground">
          <div><div className="text-xl font-extrabold">🗣️ {ar ? "محادثة حرة" : "Free conversation"}</div><div className="text-sm opacity-90">{ar ? "تحدّث بحرية مع صديق ذكي، 5 دقائق يوميًا" : "Talk freely with a smart friend, 5 minutes a day"}</div></div>
          <span className="rounded-full bg-background px-4 py-1.5 text-sm font-bold text-primary">{ar ? "ابدأ" : "Start"}</span>
        </button>}
        <p className="text-muted-foreground">{ar ? "اختر موقفًا من دروسك وتحدّث بالإنجليزية" : "Pick a situation from your lessons and speak English"}</p>
        {!list.length && <p className="rounded-2xl border-2 border-dashed border-border p-6 text-center font-bold">{ar ? "قريباً" : "Coming soon"}</p>}
        {list.map((d) => (
          <button key={d.id} onClick={() => setActive(d)} className="flex w-full items-center justify-between rounded-2xl border-2 border-border bg-card p-4 text-start">
            <div><div className="text-lg font-bold">{d.title_ar}</div><div dir="ltr" className="text-sm text-muted-foreground">{d.title}</div></div>
            <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{ar ? "ابدأ" : "Start"}</span>
          </button>
        ))}
      </>}
    </div>
  );
}

function Talk({ d, onExit }: { d: Dialogue; onExit: () => void }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [i, setI] = useState(0);
  const [said, setSaid] = useState("");
  const [listening, setListening] = useState(false);
  const [noMic, setNoMic] = useState(false);
  const [scores, setScores] = useState<number[]>([]);
  const [checked, setChecked] = useState<ReturnType<typeof scoreSpeech> | null>(null);
  const turn = d.turns[i];

  function record() {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) { setNoMic(true); return; }
    const r = new Ctor();
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => { const text = e.results[0]?.[0]?.transcript ?? ""; setSaid(text); check(text); };
    r.onerror = () => { setListening(false); setNoMic(true); };
    r.onend = () => setListening(false);
    setListening(true); setChecked(null); r.start();
  }
  function check(text = said) {
    if (!turn) return;
    const r = scoreSpeech(text, turn.expected);
    setChecked(r);
    if (r.score < 85) streamSpeech("/api/public/speech", turn.expected).catch(() => {});
  }
  function next() {
    if (!checked) return;
    setScores([...scores, checked.score]); setI(i + 1); setSaid(""); setChecked(null);
  }

  if (!turn) {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1));
    return <div className="space-y-4 rounded-3xl bg-card p-6 text-center">
      <p className="text-lg font-bold">{ar ? "درجة النطق" : "Pronunciation score"}</p>
      <p className="font-display text-6xl font-extrabold text-primary">{avg}%</p>
      <p className="text-lg">{feedbackAr(avg)}</p>
      <div className="space-y-2 text-start">{d.turns.map((t, k) => <div key={k} className="flex justify-between border-t border-border pt-2"><span dir="ltr">{t.expected}</span><b>{scores[k] ?? 0}%</b></div>)}</div>
      <button onClick={onExit} className="w-full rounded-2xl bg-primary p-4 text-lg font-bold text-primary-foreground">{ar ? "اختر موقفًا آخر" : "Choose another"}</button>
    </div>;
  }
  return <div className="space-y-4">
    <div className="h-3 rounded-full bg-muted"><div className="h-3 rounded-full bg-primary" style={{ width: `${(i / d.turns.length) * 100}%` }} /></div>
    <div className="space-y-3 rounded-3xl bg-accent p-5">
      <p className="text-sm font-bold opacity-70">{ar ? "صديقك يقول:" : "Your friend says:"}</p>
      <p dir="ltr" className="text-2xl font-extrabold">{turn.partner}</p>
      <LearningTools text={turn.partner} />
    </div>
    <div className="rounded-2xl border-s-4 border-primary bg-card p-4">
      <p className="font-bold">💡 {turn.hint_ar}</p>
      <p dir="ltr" className="mt-1 text-muted-foreground">{ar ? "مثال" : "Example"}: {turn.expected}</p>
    </div>
    <button onClick={record} disabled={listening} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary p-5 text-xl font-extrabold text-primary-foreground disabled:opacity-60">
      <Mic /> {listening ? (ar ? "أستمع إليك…" : "Listening…") : (ar ? "اضغط وتكلّم" : "Tap and speak")}
    </button>
    {noMic && <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{ar ? "الميكروفون غير متاح في هذا المتصفح، اكتب إجابتك:" : "Microphone unavailable here, type your answer:"}</p>
      <input dir="ltr" aria-label={ar ? "إجابتك" : "Your answer"} className="w-full rounded-xl border-2 border-input bg-background p-3 text-lg" value={said} onChange={(e) => { setSaid(e.target.value); setChecked(null); }} />
      <button disabled={!said.trim()} onClick={() => check()} className="w-full rounded-xl bg-secondary p-3 font-bold text-secondary-foreground disabled:opacity-40">{ar ? "تحقق" : "Check"}</button>
    </div>}
    {checked && <div role="status" className={`space-y-2 rounded-2xl p-4 ${checked.score >= 60 ? "bg-success/15" : "bg-destructive/10"}`}>
      <p dir="ltr">{ar ? "قلت" : "You said"}: <b>{said || "—"}</b></p>
      <p className="text-2xl font-extrabold">{checked.score}%</p>
      <p>{feedbackAr(checked.score)}</p>
      {checked.missing.length > 0 && <p>{ar ? "كلمات تحتاج تدريبًا" : "Words to practise"}: <b dir="ltr">{checked.missing.join(", ")}</b></p>}
      <p>{ar ? "الجملة الصحيحة" : "Correct sentence"}: <b dir="ltr">{turn.expected}</b></p>
      <p className="text-sm">{ar ? "استمع للجملة الصحيحة وكرّرها:" : "Listen to the correct sentence and repeat it:"}</p>
      <LearningTools text={turn.expected} />
      <div className="flex gap-2">
        <button onClick={record} className="flex-1 rounded-xl border-2 border-border bg-card p-3 font-bold">{ar ? "أعد المحاولة" : "Try again"}</button>
        <button onClick={next} className="flex-1 rounded-xl bg-primary p-3 font-bold text-primary-foreground">{ar ? "التالي" : "Next"}</button>
      </div>
    </div>}
  </div>;
}
