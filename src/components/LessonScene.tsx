import { useEffect, useRef, useState } from 'react';
import { BookOpen, CloudSun, Flag, Leaf, Pause, Play, RotateCcw, School, Sparkles, Turtle, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LearningTools } from '@/components/LearningTools';
import { DetailedLessonGuide } from '@/components/DetailedLessonGuide';
import { cardTranslation, lessonGuide, lessonWordCorpus } from '@/lib/lesson-guides';
import { EXPLANATION_SEED } from '@/lib/explanations';
import { useDB } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import type { LessonExplanation } from '@/lib/explanations';
import { estimatedWordIndex, lessonVocabulary, storyTheme, wordMeaning } from '@/lib/interactive-learning';
import { loadNarration, type NarrationPlayer } from '@/lib/stream-speech';

export function LessonScene({ card, lessonCards }: { card: LessonExplanation; lessonCards?: LessonExplanation[] }) {
  const { lang } = useI18n(); const ar=lang==='ar';
  const theme=storyTheme(card.lesson_id);
  const db=useDB();
  const translation=cardTranslation(card);
  const guide=lessonGuide(card.lesson_id);
  const [wordSearch,setWordSearch]=useState(''); const [showAllWords,setShowAllWords]=useState(false);
  const [status,setStatus]=useState<'idle'|'loading'|'playing'|'paused'|'ended'>('idle');
  const [error,setError]=useState(''); const [activeWord,setActiveWord]=useState(-1);
  const [selected,setSelected]=useState(''); const [rate,setRate]=useState(1);
  const [track,setTrack]=useState<'example'|'story'|'translation'>('example');
  const player=useRef<NarrationPlayer | null>(null); const request=useRef<AbortController | null>(null);
  useEffect(()=>()=>{ request.current?.abort(); void player.current?.dispose(); },[]);
  const narrative=`${guide?.story.map(s=>s.ar).join(' ') ?? theme.setting} ${card.arabic_text}`;
  const Icon=theme.icon==='nature'?Leaf:theme.icon==='weather'?CloudSun:theme.icon==='flag'?Flag:theme.icon==='story'?BookOpen:School;
  async function listen(nextTrack: 'example'|'story'|'translation' = track, replay=false) {
    setError('');
    if(player.current && nextTrack===track) {
      if(replay || status==='ended') await player.current.restart(); else await player.current.play();
      setStatus('playing'); return;
    }
    request.current?.abort(); await player.current?.dispose(); player.current=null;
    const controller=new AbortController(); request.current=controller;
    setTrack(nextTrack); setActiveWord(-1); setStatus('loading');
    try {
      const text=nextTrack==='example'?card.english_example:nextTrack==='translation'?(translation ?? card.english_example):narrative;
      const audio=await loadNarration(text,controller.signal,(elapsed,duration)=>{ if(!controller.signal.aborted && nextTrack!=='story') setActiveWord(estimatedWordIndex(text,elapsed,duration)); },()=>{ if(!controller.signal.aborted) { setStatus('ended'); setActiveWord(-1); } });
      if(controller.signal.aborted) { await audio.dispose(); return; }
      player.current=audio; audio.setRate(rate); await audio.play(); setStatus('playing');
    } catch(e) { if(!controller.signal.aborted){ setError(e instanceof Error?e.message:'Audio unavailable'); setStatus('idle'); } }
  }
  async function pause() { if(status==='loading') { request.current?.abort(); setStatus('idle'); return; } await player.current?.pause(); setStatus('paused'); }
  function slow(){ const next=rate===1?0.7:1; setRate(next); player.current?.setRate(next); }
  const words=card.english_example.trim().split(/\s+/);
  const cards=(lessonCards ?? EXPLANATION_SEED.filter(c=>c.lesson_id===card.lesson_id)).map(c=>c.card_order===card.card_order?card:c);
  const vocabulary=lessonVocabulary(lessonWordCorpus(card.lesson_id,cards,db.questions.filter(q=>q.lesson_id===card.lesson_id)));
  const filteredWords=vocabulary.filter(v=>`${v.word} ${v.meaning ?? ''}`.toLowerCase().includes(wordSearch.toLowerCase().trim()));
  return <article className="space-y-5 rounded-3xl border-2 border-border bg-card p-4 sm:p-6">
    <div className="flex items-center gap-2 text-sm font-bold text-primary"><Sparkles aria-hidden="true" />{ar?'حكاية الدرس • اكتشف واستمع':'Lesson story • explore and listen'}</div>
    <div className={`lesson-theatre relative overflow-hidden rounded-2xl bg-secondary p-6 ${status==='playing'?'is-speaking':''}`} aria-label={ar?'مشهد الحكاية':'Story scene'}>
      <div className="flex items-end justify-center gap-8" aria-hidden="true">
        <div className="paper-friend"><span className="block text-center text-5xl">🧑🏽‍🎓</span><span className="mt-2 block rounded-full bg-card px-4 py-1 text-sm font-bold">{ar?'صديق روّاد':'Rowad friend'}</span></div>
        <Icon className="scene-object size-20 text-primary" strokeWidth={1.4} />
        <span className="paper-friend text-5xl">📖</span>
      </div>
    </div>
    <p dir="rtl" className="text-2xl font-bold leading-relaxed">{card.arabic_text}</p>
    {translation?<div className="space-y-2 rounded-2xl bg-secondary p-4">
      <h2 className="font-bold">{ar?'الترجمة الإنجليزية الكاملة للشرح':'Full English translation of the explanation'}</h2>
      <p dir="ltr" aria-label={ar?'الترجمة الكاملة: المس كلمة لمعناها':'Full translation: touch a word for its meaning'} className="text-xl leading-relaxed">{translation.split(/\s+/).map((word,index)=><button type="button" key={index} aria-current={track==='translation'&&activeWord===index?'true':undefined} className={`rounded-lg px-1 ${track==='translation'&&activeWord===index?'bg-accent text-accent-foreground':'text-primary'}`} onClick={()=>{if(status==='playing')void pause();setSelected(word);}}>{word}{' '}</button>)}</p>
      <Button type="button" className="h-12" disabled={status==='loading'} onClick={()=>void listen('translation')}><Volume2 />{ar?'استمع للترجمة كاملة':'Listen to the full translation'}</Button>
    </div>:<p role="status" className="text-sm text-muted-foreground">{ar?'هذا شرح عدّله المعلم؛ لم تُعتمد ترجمة إنجليزية كاملة لهذا النص بعد. المثال أدناه ليس ترجمة كاملة.':'This explanation was edited by the teacher; a full English translation has not been approved yet. The example below is not a full translation.'}</p>}
    <h2 className="text-lg font-bold">{ar?'مثال للتطبيق':'Practice example'}</h2>
    <p dir="ltr" className="flex flex-wrap gap-x-1 gap-y-2 text-2xl font-bold leading-relaxed" aria-label={ar?'المثال الإنجليزي: المس كلمة لمعناها':'English example: touch a word for its meaning'}>
      {words.map((word,index)=><button key={`${word}-${index}`} type="button" aria-current={track==='example'&&activeWord===index?'true':undefined} className={`rounded-lg px-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring ${track==='example'&&activeWord===index?'bg-accent text-accent-foreground':'text-primary'}`} onClick={()=>{ if(status==='playing') void pause(); setSelected(word); }}>{word}</button>)}
    </p>
    <div className="flex flex-wrap gap-2">
      <Button type="button" disabled={status==='loading'} onClick={()=>void listen('example')} className="h-12"><Volume2 />{ar?'استمع للنطق':'Listen to example'}</Button>
      <Button type="button" variant="secondary" disabled={status==='loading'} onClick={()=>void listen('story')} className="h-12"><BookOpen />{ar?'استمع للحكاية بالعربي':'Listen to Arabic story'}</Button>
      {(status==='playing'||status==='loading')?<Button type="button" variant="outline" onClick={()=>void pause()} className="h-12"><Pause />{ar?'إيقاف مؤقت':'Pause'}</Button>:<Button type="button" variant="outline" disabled={!player.current} onClick={()=>void listen()} className="h-12"><Play />{ar?'متابعة':'Resume'}</Button>}
      <Button type="button" variant="outline" disabled={status==='loading'} onClick={()=>void listen(track,true)} className="h-12"><RotateCcw />{ar?'إعادة المشهد':'Replay scene'}</Button>
      <Button type="button" variant="outline" onClick={slow} aria-pressed={rate<1} className="h-12"><Turtle />{rate<1?(ar?'السرعة: بطيئة':'Speed: slow'):(ar?'تبطيء الصوت':'Slow down')}</Button>
    </div>
    <p role="status" className="text-sm text-muted-foreground">{status==='loading'?(ar?'نجهّز صوت المشهد…':'Preparing narration…'):status==='paused'?(ar?'المشهد متوقف؛ أكمل عندما تكون جاهزًا.':'Paused; continue when you are ready.'):status==='ended'?(ar?'انتهى المشهد. يمكنك سماعه مرة أخرى.':'Scene complete. You can replay it.'):(ar?'المس أي كلمة لاكتشاف معناها. تظليل الكلمات إرشادي بتوقيت تقديري للصوت.':'Touch any word for its meaning. Word highlighting uses estimated audio timing.')}</p>
    {error&&<p role="alert" className="text-sm text-destructive">{ar?'تعذّر تشغيل الصوت؛ يمكنك متابعة القراءة.':'Audio unavailable; you can keep reading.'} {error}</p>}
    {selected&&<div className="rounded-2xl bg-accent/20 p-4"><p className="text-xl font-bold"><span dir="ltr">{selected}</span> — {wordMeaning(selected.replace(/^[^\w]+|[^\w]+$/g,'')) ?? (ar?'اسم أو تعبير: راجع شرح المعلم أدناه.':'Name or expression: see the teacher explanation below.')}</p><LearningTools key={selected} text={selected} /></div>}
    <DetailedLessonGuide lessonId={card.lesson_id} />
    <section className="space-y-3 rounded-2xl border border-border p-4" aria-label={ar?'قاموس الدرس الكامل':'Complete lesson glossary'}>
      <h2 className="text-xl font-bold">{ar?'معاني كلمات الدرس كلها':'Meanings of all lesson words'} · {vocabulary.length}</h2>
      <p className="text-sm text-muted-foreground">{ar?'كلمات البطاقات الأربع والقصة والقواعد والأسئلة، بما فيها توضيح خيارات التهجئة.':'Words from all four cards, the story, grammar and questions, including explanations of spelling choices.'}</p>
      <input aria-label={ar?'ابحث عن كلمة أو معناها':'Search for a word or meaning'} value={wordSearch} onChange={e=>setWordSearch(e.target.value)} className="w-full rounded-xl border-2 border-input bg-background p-3" />
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">{(showAllWords||wordSearch?filteredWords:filteredWords.slice(0,12)).map(v=><div key={v.word} className="rounded-xl bg-muted p-3"><dt dir="ltr"><button type="button" className="min-h-11 font-bold text-primary" onClick={()=>setSelected(v.word)}>{v.word}</button></dt><dd dir="rtl">{v.meaning ?? (ar?'كلمة أضيفت في شرح المعلم؛ اطلب معناها منه.':'A word added in the teacher explanation; ask the teacher for its meaning.')}</dd></div>)}</dl>
      {!filteredWords.length&&<p>{ar?'لا توجد كلمة مطابقة.':'No matching word.'}</p>}
      {!wordSearch&&filteredWords.length>12&&<Button type="button" variant="outline" className="h-12" aria-expanded={showAllWords} onClick={()=>setShowAllWords(!showAllWords)}>{showAllWords?(ar?'عرض كلمات أقل':'Show fewer words'):(ar?'عرض كل الكلمات':'Show all words')}</Button>}
    </section>
    <LearningTools text={card.english_example} spelling />
  </article>;
}
