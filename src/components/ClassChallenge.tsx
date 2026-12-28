import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDB, update } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { joinClassChallenge, readClassChallenge } from "@/lib/class-challenges.functions";

export function ClassChallenge({ grade }: { grade: number }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const db = useDB();
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const [alias, setAlias] = useState("");
  const membership = db.class_memberships.find((item) => item.grade === grade);
  const join = useServerFn(joinClassChallenge);
  const read = useServerFn(readClassChallenge);
  const board = useQuery({
    queryKey: ["class-challenge", membership?.participant_token],
    enabled: !!membership,
    queryFn: () => read({ data: { participant_token: membership!.participant_token } }),
  });
  const joinMutation = useMutation({
    mutationFn: () => join({ data: { join_code: code, alias } }),
    onSuccess: (data) => {
      update((current) => ({ ...current, class_memberships: [...current.class_memberships.filter((item) => item.challenge_id !== data.challenge_id), data] }));
      setCode(""); setAlias("");
      void qc.invalidateQueries({ queryKey: ["class-challenge"] });
    },
  });
  return <section className="space-y-4 rounded-3xl border-2 border-border bg-card p-4" aria-label={ar ? "تحدي الفصل" : "Class challenge"}>
    <div className="flex items-center gap-2"><Users className="size-6 text-primary" aria-hidden="true" /><h2 className="text-2xl font-extrabold">{ar ? "تحدي الفصل الأسبوعي" : "Weekly class challenge"}</h2></div>
    <p className="text-muted-foreground">{ar ? "تنافس بلطف باسم مستعار؛ لا يظهر اسمك الحقيقي لزملائك." : "A friendly challenge with a nickname; your real name stays private."}</p>
    {!membership ? <div className="space-y-3">
      <input aria-label={ar ? "رمز الفصل" : "Class code"} dir="ltr" className="min-h-12 w-full rounded-xl border-2 border-input bg-background p-3" placeholder={ar ? "رمز الفصل" : "Class code"} value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} />
      <input aria-label={ar ? "اسمك المستعار" : "Your nickname"} className="min-h-12 w-full rounded-xl border-2 border-input bg-background p-3" placeholder={ar ? "مثال: النجم الصغير" : "Example: Little Star"} value={alias} onChange={(event) => setAlias(event.target.value)} />
      <Button type="button" className="h-12 w-full" disabled={!code.trim() || alias.trim().length < 2 || joinMutation.isPending} onClick={() => joinMutation.mutate()}>{joinMutation.isPending ? (ar ? "جارٍ الانضمام…" : "Joining…") : (ar ? "انضم إلى فصلك" : "Join your class")}</Button>
      {joinMutation.error && <p role="alert" className="text-sm text-destructive">{joinMutation.error.message}</p>}
    </div> : <div className="space-y-3">
      <div className="flex items-center justify-between gap-2"><div><h3 className="font-extrabold">{board.data?.title ?? membership.title}</h3><p className="text-sm text-muted-foreground">{ar ? `أنت: ${membership.alias}` : `You: ${membership.alias}`}</p></div><Button type="button" variant="outline" size="icon" aria-label={ar ? "تحديث ترتيب الفصل" : "Refresh class board"} onClick={() => void board.refetch()}><RefreshCw /></Button></div>
      {board.isPending && <p>{ar ? "جارٍ تحميل الترتيب…" : "Loading the board…"}</p>}
      {board.error && <p role="alert" className="text-sm text-destructive">{board.error.message}</p>}
      <ol className="space-y-2">{board.data?.rankings.slice(0, 10).map((row) => <li key={row.alias} className={`flex items-center justify-between rounded-2xl p-3 ${row.alias === membership.alias ? "bg-accent/40" : "bg-muted"}`}><span className="font-bold">{row.rank}. {row.alias}{row.alias === membership.alias ? (ar ? " (أنت)" : " (you)") : ""}</span><span className="font-extrabold">⭐ {row.stars}</span></li>)}</ol>
      {board.data && !board.data.rankings.length && <p>{ar ? "لا يوجد مشاركون بعد." : "No participants yet."}</p>}
      <p className="text-sm text-muted-foreground">{ar ? "تُحسب أفضل نجومك في كل درس خلال هذا الأسبوع. أكمل درسًا ليظهر تقدمك." : "Your best stars per lesson count this week. Finish a lesson to add yours."}</p>
    </div>}
  </section>;
}
