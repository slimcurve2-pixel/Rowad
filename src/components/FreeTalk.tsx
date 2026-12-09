import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useDB } from "@/lib/store";
import { streamSpeech } from "@/lib/stream-speech";
import { LearningTools } from "@/components/LearningTools";
import { addUsed, freeTalkUnlocked, secondsLeft, usedToday, type TalkMsg, type TalkReply } from "@/lib/free-talk";

type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void };
type Line = TalkMsg & { fix?: TalkReply };

export function FreeTalk({ grade, onExit }: { grade: number; onExit: () => void }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const db = useDB();
  const topics = db.lessons.filter((l) => l.grade === grade).map((l) => l.title.replace(/^Lesson \d+ - /, ""));
  const [left, setLeft] = useState(() => secondsLeft(usedToday()));
  const [lines, setLines] = useState<Line[]>([]);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [noMic, setNoMic] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(Date.now());
  const unlocked = freeTalkUnlocked(db.settings.mode, false);

  // Count time while the conversation screen is open.
  useEffect(() => {
    if (!unlocked) return;
    const id = setInterval(() => {
      addUsed((Date.now() - started.current) / 1000);
      started.current = Date.now();
      setLeft(secondsLeft(usedToday()));
    }, 5000);
    return () => { clearInterval(id); addUsed((Date.now() - started.current) / 1000); };
  }, [unlocked]);

  async function send(text: string) {
    if (!text.trim() || busy || left <= 0) return;
    setBusy(true); setError(""); setTyped("");
    const next: Line[] = [...lines, { role: "user", text: text.trim() }];
    setLines(next);
    try {
      const res = await fetch("/api/public/talk", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade, topics, history: next.slice(-12).map(({ role, text }) => ({ role, text })) }) });
      const data = await res.json() as TalkReply & { message?: string };
      if (!res.ok) throw new Error(data.message ?? "Conversation unavailable");
      const withFix = next.map((l, k) => k === next.length - 1 && data.has_mistake ? { ...l, fix: data } : l);
      setLines([...withFix, { role: "assistant", text: data.reply }]);
      const spoken = data.has_mistake ? `${data.corrected}. ... ${data.reply}` : data.reply;
      await streamSpeech("/api/public/speech", spoken).catch(() => {});
    } catch (e) { setError(e instanceof Error ? e.message : "Error"); setLines(lines); }
    finally { setBusy(false); }
  }

  function record() {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) { setNoMic(true); return; }
    const r = new Ctor();
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => send(e.results[0]?.[0]?.transcript ?? "");
    r.onerror = () => { setListening(false); setNoMic(true); };
    r.onend = () => setListening(false);
    setListening(true); r.start();
  }

  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  if (!unlocked) return <div className="space-y-4 rounded-3xl bg-card p-6 text-center">
    <p className="text-lg font-bold">🔒 {ar ? "المحادثة الحرة متاحة في الباقة المدفوعة" : "Free conversation is part of the paid plan"}</p>
    <button onClick={onExit} className="w-full rounded-2xl bg-primary p-4 text-lg font-bold text-primary-foreground">{ar ? "رجوع" : "Back"}</button>
  </div>;

  return <div className="space-y-4">
    <div className="flex items-center justify-between rounded-2xl bg-accent p-4">
      <span className="font-bold">⏱️ {ar ? "المتبقي اليوم" : "Left today"}</span>
      <span dir="ltr" className="font-display text-2xl font-extrabold">{mm}</span>
    </div>
    {!lines.length && <p className="rounded-2xl bg-card p-4">{ar ? "ابدأ بقول: Hello! أو احكِ عن مدرستك وعطلتك ودروسك." : "Start with: Hello! or talk about your school, holiday and lessons."}</p>}
    <div className="space-y-3">{lines.map((l, k) => <div key={k} className={l.role === "user" ? "ms-8 rounded-2xl bg-primary/10 p-3" : "me-8 rounded-2xl bg-card p-3"}>
      <p className="text-xs font-bold opacity-60">{l.role === "user" ? (ar ? "أنت" : "You") : (ar ? "صديقك" : "Friend")}</p>
      <p dir="ltr" className="text-lg font-bold">{l.text}</p>
      {l.role === "assistant" && <LearningTools text={l.text} />}
      {l.fix && <div role="status" className="mt-2 space-y-1 rounded-xl bg-destructive/10 p-3">
        <p>❗ {l.fix.mistake_ar}</p>
        <p>{ar ? "الجملة الصحيحة" : "Correct sentence"}: <b dir="ltr">{l.fix.corrected}</b></p>
        <LearningTools text={l.fix.corrected} />
      </div>}
    </div>)}</div>
    {busy && <p className="text-center font-bold text-muted-foreground">{ar ? "صديقك يفكّر…" : "Your friend is thinking…"}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {left <= 0 ? <p className="rounded-2xl bg-card p-4 text-center font-bold">{ar ? "انتهت دقائق اليوم، أحسنت! عُد غدًا 🌙" : "Today's minutes are over, well done! Come back tomorrow 🌙"}</p> : <>
      <button onClick={record} disabled={listening || busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary p-5 text-xl font-extrabold text-primary-foreground disabled:opacity-60">
        <Mic /> {listening ? (ar ? "أستمع إليك…" : "Listening…") : (ar ? "اضغط وتكلّم" : "Tap and speak")}
      </button>
      {noMic && <div className="flex gap-2">
        <input dir="ltr" aria-label={ar ? "اكتب جملتك" : "Type your sentence"} className="flex-1 rounded-xl border-2 border-input bg-background p-3 text-lg" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(typed)} />
        <button disabled={!typed.trim() || busy} onClick={() => send(typed)} className="rounded-xl bg-secondary px-5 font-bold text-secondary-foreground disabled:opacity-40">{ar ? "أرسل" : "Send"}</button>
      </div>}
    </>}
    <button onClick={onExit} className="w-full rounded-2xl border-2 border-border bg-card p-4 font-bold">{ar ? "إنهاء المحادثة" : "End conversation"}</button>
  </div>;
}
