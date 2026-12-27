import { describe, expect, it } from 'vitest';
import { EXPLANATION_SEED } from '@/lib/explanations';
import { cardTranslation, lessonGuide, lessonWordCorpus } from '@/lib/lesson-guides';
import { lessonVocabulary } from '@/lib/interactive-learning';
import { getSeedDB } from '@/lib/store';

describe('Complete lesson learning material',()=>{
  it('provides an independent full English translation for every prewritten card',()=>{
    expect(EXPLANATION_SEED).toHaveLength(80);
    for(const card of EXPLANATION_SEED){
      const translated=cardTranslation(card);
      expect(translated,`${card.lesson_id}/${card.card_order}`).not.toBeNull();
      expect(translated?.trim().length).toBeGreaterThan(20);
      expect(translated).not.toBe(card.english_example);
    }
  });
  it('never presents a seed translation as a translation of edited teacher text',()=>{
    const original=EXPLANATION_SEED[0]!;
    expect(cardTranslation({...original,arabic_text:'شرح مختلف للمعلم'})).toBeNull();
    expect(cardTranslation({...original,lesson_id:'teacher-custom-lesson'})).toBeNull();
    expect(cardTranslation({...original,english_example:'A different practice example.'})).toBe(cardTranslation(original));
  });
  it('covers every current lesson with paired story stages and grammar examples',()=>{
    const db=getSeedDB();
    expect(db.lessons).toHaveLength(20);
    for(const lesson of db.lessons){
      const guide=lessonGuide(lesson.id);
      expect(guide,lesson.id).not.toBeNull();
      expect(guide!.story).toHaveLength(3);
      expect(guide!.grammar.length).toBeGreaterThanOrEqual(3);
      for(const pair of [...guide!.story,...guide!.grammar,...guide!.grammar.flatMap(g=>g.examples)]){
        expect(pair.ar.trim().length).toBeGreaterThan(5);
        expect(pair.en.trim().length).toBeGreaterThan(5);
      }
      expect(guide!.grammar.every(g=>g.examples.length>=2)).toBe(true);
    }
  });
  it('explains each pronoun with a concrete present-simple example for daily habits',()=>{
    const examples=lessonGuide('g5-u2')!.grammar.flatMap(g=>g.examples.map(e=>e.en));
    for(const pronoun of ['I','You','We','They','He','She','It']){
      expect(examples.some(e=>e.startsWith(`${pronoun} `)),pronoun).toBe(true);
    }
  });
  it('provides meanings for the whole lesson corpus, not only the current example',()=>{
    const db=getSeedDB();
    for(const lesson of db.lessons){
      const cards=EXPLANATION_SEED.filter(c=>c.lesson_id===lesson.id);
      const questions=db.questions.filter(q=>q.lesson_id===lesson.id);
      const words=lessonVocabulary(lessonWordCorpus(lesson.id,cards,questions));
      expect(words.filter(w=>!w.meaning).map(w=>w.word),lesson.id).toEqual([]);
      for(const card of cards)for(const word of lessonVocabulary(card.english_example))expect(words.some(w=>w.word===word.word)).toBe(true);
    }
  });
});
