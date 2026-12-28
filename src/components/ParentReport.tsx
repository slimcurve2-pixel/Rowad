import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { weeklyParentReport } from "@/lib/progress";

export function ParentReport({ grade }: { grade: number }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const db = useDB();
  const [phone, setPhone] = useState("");
  const report = weeklyParentReport(db.attempts, db.lessons, db.questions, grade);
  function share() {
    const digits = phone.replace(/\D/g, "");
    const target = digits ? `https://wa.me/${digits}` : "https://wa.me/";
    window.open(`${target}?text=${encodeURIComponent(report)}`, "_blank", "noopener,noreferrer");
  }
  return <details className="rounded-3xl border-2 border-border bg-card p-4">
    <summary className="cursor-pointer text-xl font-extrabold">{ar ? "تقرير ولي الأمر الأسبوعي" : "Weekly parent report"}</summary>
    <div className="mt-4 space-y-3">
      <pre className="whitespace-pre-wrap rounded-2xl bg-secondary p-4 font-sans text-base leading-relaxed">{report}</pre>
      <label className="block font-bold">{ar ? "رقم ولي الأمر مع رمز الدولة (اختياري)" : "Parent number with country code (optional)"}
        <input dir="ltr" inputMode="tel" className="mt-1 min-h-12 w-full rounded-xl border-2 border-input bg-background p-3" placeholder="249…" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      <Button type="button" className="h-12 w-full" onClick={share}><MessageCircle />{ar ? "فتح التقرير في واتساب" : "Open report in WhatsApp"}</Button>
      <p className="text-sm text-muted-foreground">{ar ? "يفتح واتساب بالنص جاهزًا؛ راجعه واضغط إرسال بنفسك. لا يُرسل التطبيق أي شيء تلقائيًا." : "WhatsApp opens with the report ready; review and send it yourself. Nothing is sent automatically."}</p>
    </div>
  </details>;
}
