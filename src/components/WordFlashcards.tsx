import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { LearningTools } from "@/components/LearningTools";
import { flashcardsForGrade } from "@/lib/flashcards";
import { useI18n } from "@/lib/i18n";

export function WordFlashcards({ grade }: { grade: number }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const cards = flashcardsForGrade(grade);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  if (!cards.length) return null;
  const visible = (showAll ? cards : cards.slice(0, 8));
  return <section className="space-y-4 rounded-3xl border-2 border-border bg-card p-4" aria-label={ar ? "بطاقات الكلمات المصوّرة" : "Picture word cards"}>
    <div><h2 className="text-2xl font-extrabold">{ar ? "بطاقات الكلمات المصوّرة" : "Picture word cards"}</h2><p className="text-muted-foreground">{ar ? "المس البطاقة لترى المعنى، ثم استمع للنطق." : "Touch a card to see the meaning, then listen."}</p></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {visible.map((card) => {
        const isFlipped = flipped.includes(card.id);
        return <article key={card.id} className="rounded-2xl border-2 border-border bg-background p-2">
          <button type="button" aria-expanded={isFlipped} aria-label={`${ar ? "بطاقة" : "Card"} ${card.word}`} onClick={() => setFlipped((current) => isFlipped ? current.filter((id) => id !== card.id) : [...current, card.id])} className="flex min-h-44 w-full flex-col items-center justify-center gap-2 rounded-xl bg-secondary p-3 text-center">
            <span className="text-5xl" aria-hidden="true">{card.emoji}</span>
            {isFlipped ? <><span className="text-xl font-extrabold">{card.meaningAr}</span><span dir="ltr" className="text-sm font-bold text-primary">{card.example}</span></> : <><span dir="ltr" className="text-2xl font-extrabold text-primary">{card.word}</span><span className="text-sm">{ar ? "المس لقلب البطاقة" : "Touch to flip"}</span></>}
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
          <div className="mt-2"><LearningTools text={card.word} /></div>
        </article>;
      })}
    </div>
    {cards.length > 8 && <button type="button" className="min-h-12 w-full rounded-2xl border-2 border-border font-bold text-primary" onClick={() => setShowAll(!showAll)}>{showAll ? (ar ? "عرض بطاقات أقل" : "Show fewer") : (ar ? `عرض كل البطاقات (${cards.length})` : `Show all ${cards.length} cards`)}</button>}
  </section>;
}
