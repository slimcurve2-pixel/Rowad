import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useDB } from "@/lib/store";
export function AppHeader() {
  const { t, lang, setLang } = useI18n();
  const db = useDB();
  return (
    <header className="sticky top-0 z-10 border-b-2 border-foreground/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="font-display text-xl font-extrabold text-primary">ABC · {t("appName")}</Link>
        <div className="flex items-center gap-2">
          <span className={`hidden rounded-full px-2 py-0.5 text-xs font-bold sm:inline ${db.settings.mode === "free" ? "bg-success/15 text-success" : "bg-accent text-accent-foreground"}`}>
            {db.settings.mode === "free" ? t("free") : t("paid")}
          </span>
          <button onClick={() => setLang(lang === "ar" ? "en" : "ar")} className="rounded-full border-2 border-foreground/15 px-3 py-1 text-sm font-bold">
            {lang === "ar" ? "EN" : "عربي"}
          </button>
        </div>
      </div>
    </header>
  );
}
