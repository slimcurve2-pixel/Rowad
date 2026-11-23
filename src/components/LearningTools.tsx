import { useState } from "react";
import { Volume2, SpellCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { streamSpeech } from "@/lib/stream-speech";
import { spellingLetters } from "@/lib/assignments";

export function LearningTools({ text, spelling = false }: { text: string; spelling?: boolean }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  async function listen(letters = false) {
    setBusy(true); setError("");
    try { await streamSpeech("/api/public/speech", letters ? `Spell each word letter by letter: ${text}` : text); }
    catch (e) {
      const msg = e instanceof Error ? e.message : "Speech unavailable";
      setError(msg);
    } finally { setBusy(false); }
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={busy} onClick={() => listen()}><Volume2 />{busy ? (ar ? "جارٍ النطق…" : "Speaking…") : (ar ? "استمع للنطق" : "Listen")}</Button>
      {spelling && <Button type="button" variant="secondary" disabled={busy} onClick={() => listen(true)}><SpellCheck />{ar ? "نطق الحروف" : "Spell aloud"}</Button>}
    </div>
    {spelling && <div className="space-y-2 border-s-4 border-primary ps-3">
      <p dir="ltr" className="break-words font-bold">{spellingLetters(text)}</p>
      <label className="block text-sm">{ar ? "تدريب التهجئة" : "Spelling practice"}
        <input dir="ltr" autoComplete="off" spellCheck={false} className="mt-1 w-full rounded-md border border-input bg-background p-2" value={typed} onChange={e => { setTyped(e.target.value); setChecked(false); }} />
      </label>
      <Button type="button" size="sm" variant="outline" disabled={!typed.trim()} onClick={() => setChecked(true)}>{ar ? "تحقق من التهجئة" : "Check spelling"}</Button>
      {checked && <p role="status" className={typed.trim().toLowerCase() === text.trim().toLowerCase() ? "text-success" : "text-destructive"}>{typed.trim().toLowerCase() === text.trim().toLowerCase() ? (ar ? "تهجئة صحيحة ✓" : "Correct spelling ✓") : `${ar ? "التهجئة الصحيحة" : "Correct spelling"}: ${text}`}</p>}
    </div>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
