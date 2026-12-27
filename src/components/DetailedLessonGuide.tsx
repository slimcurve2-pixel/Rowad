import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningTools } from '@/components/LearningTools';
import { useI18n } from '@/lib/i18n';
import { lessonGuide } from '@/lib/lesson-guides';

export function DetailedLessonGuide({ lessonId }: { lessonId: string }) {
  const { lang } = useI18n(); const ar=lang==='ar';
  const guide=lessonGuide(lessonId);
  const [scene,setScene]=useState(0); const [rule,setRule]=useState(0);
  if(!guide) return null;
  const story=guide.story[scene]!; const grammar=guide.grammar[rule]!;
  return <section className="space-y-5" aria-label={ar?'الشرح القصصي المفصل':'Detailed story explanation'}>
    <h2 className="text-2xl font-extrabold">{ar?'حكاية الدرس خطوة بخطوة':'The lesson story, step by step'}</h2>
    <div className="space-y-3 rounded-2xl bg-secondary p-4">
      <p className="text-sm font-bold">{ar?'مشهد':'Scene'} {scene+1}/{guide.story.length}</p>
      <p dir="rtl" className="text-xl leading-relaxed">{story.ar}</p>
      <p dir="ltr" className="text-xl leading-relaxed text-primary">{story.en}</p>
      <LearningTools key={`story-${scene}`} text={story.en} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="h-12" disabled={scene===0} onClick={()=>setScene(scene-1)}>{ar?'المشهد السابق':'Previous story scene'}</Button>
        <Button type="button" className="h-12" disabled={scene===guide.story.length-1} onClick={()=>setScene(scene+1)}>{ar?'المشهد التالي':'Next story scene'}</Button>
      </div>
    </div>
    <h2 className="text-2xl font-extrabold">{ar?'القواعد بالتفصيل مع أمثلة':'Grammar in detail with examples'}</h2>
    <div className="space-y-4 rounded-2xl border-2 border-border p-4" aria-label={ar?'شرح القاعدة':'Grammar explanation'}>
      <p className="font-bold text-primary">{ar?'خطوة القاعدة':'Grammar step'} {rule+1}/{guide.grammar.length}</p>
      <p dir="rtl" className="text-xl leading-relaxed">{grammar.ar}</p>
      <p dir="ltr" className="text-lg leading-relaxed">{grammar.en}</p>
      <div className="space-y-3">{grammar.examples.map((example,index)=><div key={`${rule}-${index}`} className="rounded-xl bg-muted p-3">
        <p dir="ltr" className="text-xl font-bold text-primary">{example.en}</p>
        <p dir="rtl" className="mt-1 text-lg">{example.ar}</p>
        <LearningTools text={example.en} />
      </div>)}</div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="h-12" disabled={rule===0} onClick={()=>setRule(rule-1)}>{ar?'القاعدة السابقة':'Previous grammar step'}</Button>
        <Button type="button" className="h-12" disabled={rule===guide.grammar.length-1} onClick={()=>setRule(rule+1)}>{ar?'القاعدة التالية':'Next grammar step'}</Button>
      </div>
    </div>
    <p className="text-sm text-muted-foreground">{ar?'الأمثلة الإضافية للتدريب؛ أوقات الجدول وأسماء الأشخاص فيها ليست معلومات جديدة من الكتاب.':'Additional examples are for practice; their timetable times and names are not new textbook facts.'}</p>
  </section>;
}
