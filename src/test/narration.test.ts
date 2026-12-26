import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadNarration } from '@/lib/stream-speech';

class TestAudioContext {
  static latest: TestAudioContext;
  currentTime=0; state='suspended'; destination={};
  sources: {onended: (()=>void)|null; playbackRate:{value:number}; stop:ReturnType<typeof vi.fn>; start:ReturnType<typeof vi.fn>}[]=[];
  constructor(){TestAudioContext.latest=this;}
  resume=vi.fn(async()=>{this.state='running';});
  suspend=vi.fn(async()=>{this.state='suspended';});
  close=vi.fn(async()=>{this.state='closed';});
  createBuffer(_channels:number,count:number,rate:number){ return {duration:count/rate,copyToChannel:vi.fn()}; }
  createBufferSource(){const source={onended:null as (()=>void)|null,playbackRate:{value:1},stop:vi.fn(),start:vi.fn(),connect:vi.fn(),buffer:null};this.sources.push(source);return source;}
}
function setup(){
  vi.stubGlobal('AudioContext',TestAudioContext);vi.useFakeTimers();
  const audio=btoa(String.fromCharCode(...new Uint8Array(4800)));
  const fetchMock=vi.fn(async()=>new Response(`data: ${JSON.stringify({type:'speech.audio.delta',audio})}\n\ndata: {"type":"speech.audio.done"}\n\n`));
  vi.stubGlobal('fetch',fetchMock);return fetchMock;
}
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
describe('Narrated scene playback',()=>{
  it('pauses audio and highlighting together, and replays/slows without resynthesizing',async()=>{
    const fetchMock=setup();const progress=vi.fn(),end=vi.fn();
    const player=await loadNarration('Good morning',new AbortController().signal,progress,end);
    const context=TestAudioContext.latest;
    await player.play();context.currentTime=0.04;await vi.advanceTimersByTimeAsync(60);
    expect(progress).toHaveBeenLastCalledWith(0.04,0.1);
    await player.pause();expect(context.state).toBe('suspended');
    const calls=progress.mock.calls.length;await vi.advanceTimersByTimeAsync(180);expect(progress).toHaveBeenCalledTimes(calls);
    player.setRate(0.7);expect(context.sources[0]?.playbackRate.value).toBe(0.7);
    await player.restart();expect(context.sources[0]?.stop).toHaveBeenCalled();expect(context.sources.length).toBe(2);
    expect(context.sources[1]?.playbackRate.value).toBe(0.7);expect(fetchMock).toHaveBeenCalledTimes(1);
    context.sources[1]?.onended?.();expect(end).toHaveBeenCalledTimes(1);
    await player.dispose();expect(context.close).toHaveBeenCalledTimes(1);
  });
  it('stops and closes the audio when leaving a scene',async()=>{
    setup();const controller=new AbortController();const player=await loadNarration('Hello',controller.signal,vi.fn(),vi.fn());
    await player.play();controller.abort();expect(TestAudioContext.latest.sources[0]?.stop).toHaveBeenCalled();expect(TestAudioContext.latest.close).toHaveBeenCalledTimes(1);
    await player.dispose();expect(TestAudioContext.latest.close).toHaveBeenCalledTimes(1);
  });
  it('closes the player and reports an unavailable speech service',async()=>{
    setup();vi.stubGlobal('fetch',vi.fn(async()=>Response.json({message:'Speech unavailable'},{status:403})));
    await expect(loadNarration('Hello',new AbortController().signal,vi.fn(),vi.fn())).rejects.toThrow('Speech unavailable');
    expect(TestAudioContext.latest.close).toHaveBeenCalledTimes(1);
  });
});
