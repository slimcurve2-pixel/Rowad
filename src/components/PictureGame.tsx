import { useEffect, useRef, useState } from 'react';
import { Apple, BookOpen, Scissors, School, Sun, TreePine, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { PICTURE_ITEMS, pictureFeedback } from '@/lib/interactive-learning';
import { streamSpeech } from '@/lib/stream-speech';
const icons={scissors:Scissors,book:BookOpen,apple:Apple,sun:Sun,school:School,tree:TreePine};
export function PictureGame() {
  const {lang}=useI18n(); const ar=lang==='ar';
  const [round,setRound]=useState(0); const [feedback,setFeedback]=useState(''); const [found,setFound]=useState(false);
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const item=PICTURE_ITEMS[round % PICTURE_ITEMS.length]!;
  async function speak(text:string){ request.current?.abort(); const controller=new AbortController();request.current=controller;setBusy(true);setError('');try{await streamSpeech('/api/public/speech',text,controller.signal);}catch{if(!controller.signal.aborted)setError(ar?'يمكنك متابعة اللعب بالصور حتى يتوفر الصوت.':'You can keep playing with pictures while audio is unavailable.');}finally{if(!controller.signal.aborted)setBusy(false);} }
  function choose(word:string){ setFeedback(pictureFeedback(word,item.word,ar)); if(word===item.word){setFound(true);void speak(`Wonderful! This is the ${word}.`);}else void speak(`This is the ${word}. Touch the ${item.word}.`); }
  return <section className="space-y-4 rounded-3xl border-2 border-border bg-card p-4 sm:p-6">
    <h2 className="text-2xl font-extrabold">{ar?'لعبة المس الصورة':'Touch the picture'}</h2>
    <div className="rounded-2xl bg-secondary p-4 text-center"><span className="text-5xl" aria-hidden="true">🧑🏽‍🎓</span><p dir="ltr" className="mt-2 text-2xl font-bold text-primary">Touch the {item.word}</p><p className="mt-1 text-lg">{ar?`لنجد صورة ${item.ar} معًا!`:`Let's find the ${item.word} together!`}</p></div>
    <Button type="button" className="h-12 w-full" disabled={busy} onClick={()=>void speak(`Touch the ${item.word}.`)}><Volume2 />{ar?'استمع وابدأ اللعب':'Listen and play'}</Button>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{PICTURE_ITEMS.map(p=>{const Icon=icons[p.icon];return <button type="button" key={p.word} disabled={found} aria-label={p.word} onClick={()=>choose(p.word)} className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-border bg-background p-4 text-lg font-bold focus-visible:outline-2 focus-visible:outline-ring active:bg-accent/30 disabled:opacity-80"><Icon className="size-16 text-primary" strokeWidth={1.5} aria-hidden="true" /><span>{ar?p.ar:p.word}</span></button>;})}</div>
    <p role="status" className="min-h-8 text-lg font-bold text-primary">{feedback || (ar?'المس الصورة؛ سنتعلّم معًا خطوة خطوة.':'Touch a picture; we will learn together.')}</p>
    {error&&<p role="alert" className="text-sm text-muted-foreground">{error}</p>}
    {found&&<Button type="button" className="h-12 w-full" onClick={()=>{request.current?.abort();setBusy(false);setRound(round+1);setFound(false);setFeedback('');setError('');}}>{ar?'صورة جديدة':'New picture'}</Button>}
  </section>;
}
