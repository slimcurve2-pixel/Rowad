import { companionForStars } from "@/lib/progress";
import { useI18n } from "@/lib/i18n";

export function RowadCompanion({ stars }: { stars: number }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const companion = companionForStars(stars);
  return <section className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-3xl border-2 border-border bg-secondary p-4" aria-label={ar ? "صديق روّاد" : "Rowad friend"}>
    <div className="relative flex size-24 items-center justify-center rounded-full bg-card text-6xl" aria-hidden="true">
      <span>🧑🏽‍🎓</span>
      {companion.accessory && <span className="absolute -top-3 text-4xl">{companion.accessory}</span>}
    </div>
    <div className="min-w-0 space-y-1">
      <h2 className="text-xl font-extrabold">{ar ? companion.titleAr : `Rowad friend · Level ${companion.level}`}</h2>
      <p className="font-bold text-primary">{ar ? companion.messageAr : "Your friend grows with every lesson!"}</p>
      <p className="text-sm text-muted-foreground">{ar ? `المستوى ${companion.level} · ${stars} نجمة` : `Level ${companion.level} · ${stars} stars`}</p>
      {companion.nextAt !== null && <p className="text-sm">{ar ? `بقي ${companion.nextAt - stars} نجمة للمظهر الجديد` : `${companion.nextAt - stars} stars to the next outfit`}</p>}
    </div>
  </section>;
}
