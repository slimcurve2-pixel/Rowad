import { describe, expect, it } from 'vitest';
import { EXPLANATION_SEED } from '@/lib/explanations';
import { getSeedDB } from '@/lib/store';
import { estimatedWordIndex, lessonVocabulary, pictureFeedback, pictureGameAllowed, PICTURE_ITEMS, storyTheme } from '@/lib/interactive-learning';

describe('Interactive lesson rules', () => {
  it('provides meanings for every example word in all existing lessons', () => {
    for (const card of EXPLANATION_SEED) {
      const missing = lessonVocabulary(card.english_example).filter(v=>!v.meaning).map(v=>v.word);
      expect(missing, card.lesson_id).toEqual([]);
    }
  });
  it('has a distinct story and detailed grammar for every current lesson', () => {
    const themes=getSeedDB().lessons.map(l=>storyTheme(l.id));
    expect(new Set(themes.map(t=>t.setting)).size).toBe(themes.length);
    for(const theme of themes){expect(theme.rule.length).toBeGreaterThan(70);expect(theme.challenge.length).toBeGreaterThan(20);}
  });
  it('never labels a picture choice wrong, in either language', () => {
    for(const chosen of PICTURE_ITEMS) for(const target of PICTURE_ITEMS) for(const ar of [true,false]) {
      const feedback=pictureFeedback(chosen.word,target.word,ar);
      expect(feedback).not.toMatch(/خطأ|غلط|wrong|incorrect/i);
      if(chosen.word!==target.word) expect(feedback).toContain(ar?chosen.ar:chosen.word);
      else expect(feedback).toContain(ar?'أحسنت':'Wonderful');
    }
  });
  it('offers the picture game only for the first three primary grades',()=>{
    expect([1,2,3].map(pictureGameAllowed)).toEqual([true,true,true]);
    expect([0,4,5,8,12,1.5].map(pictureGameAllowed)).toEqual([false,false,false,false,false,false]);
  });
  it('advances estimated word highlighting with audible elapsed time and clamps at the last word',()=>{
    expect(estimatedWordIndex('Good morning class',0,3)).toBe(0);
    expect(estimatedWordIndex('Good morning class',1.5,3)).toBe(1);
    expect(estimatedWordIndex('Good morning class',3,3)).toBe(2);
    expect(estimatedWordIndex('Good morning class',10,3)).toBe(2);
    expect(estimatedWordIndex('',0,3)).toBe(-1);
  });
});