import { createParser } from "eventsource-parser";

export function decodePCM(pending: Uint8Array, incoming: Uint8Array) {
  const bytes = new Uint8Array(pending.length + incoming.length);
  bytes.set(pending);
  bytes.set(incoming, pending.length);
  const usable = bytes.length - (bytes.length % 2);
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(usable / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
  return { samples, pending: bytes.slice(usable) };
}

export async function streamSpeech(endpoint: string, text: string, signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  const context = new AudioContext({ sampleRate: 24000 });
  const sources = new Set<AudioBufferSourceNode>();
  let playhead = 0;
  let pending = new Uint8Array(0);
  let completed = false;
  let samplesPlayed = 0;
  const controller = new AbortController();
  const abort = () => {
    controller.abort(signal?.reason);
    for (const source of sources) source.stop();
  };
  signal?.addEventListener("abort", abort, { once: true });
  let playback: Promise<void> = Promise.resolve();
  try {
    if (context.state === "suspended") await context.resume();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "تعذّر تشغيل النطق / Speech unavailable" })) as { message?: string };
      throw new Error(error.message ?? "تعذّر تشغيل النطق / Speech unavailable");
    }
    if (!response.body) throw new Error("تعذّر تشغيل النطق / Speech unavailable");
    const parser = createParser({
      onEvent(event) {
        const payload = JSON.parse(event.data) as { type: string; audio?: string; message?: string; error?: { message?: string } };
        if (payload.type === "error" || payload.error || payload.type === "denied") throw new Error(payload.error?.message ?? payload.message ?? "تعذّر تشغيل النطق / Speech unavailable");
        if (payload.type === "speech.audio.done") {
          completed = true;
          return;
        }
        if (payload.type !== "speech.audio.delta") return;
        if (completed || !payload.audio) throw new Error("Invalid speech audio event");
        const decoded = decodePCM(
          pending,
          Uint8Array.from(atob(payload.audio), (c) => c.charCodeAt(0)),
        );
        pending = new Uint8Array(decoded.pending);
        if (!decoded.samples.length) return;
        samplesPlayed += decoded.samples.length;
        const buffer = context.createBuffer(1, decoded.samples.length, 24000);
        buffer.copyToChannel(decoded.samples, 0);
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        sources.add(source);
        playback = new Promise<void>((resolve) => {
          source.onended = () => {
            sources.delete(source);
            resolve();
          };
        });
        // Device startup can clip audio scheduled exactly at currentTime.
        playhead = Math.max(playhead, context.currentTime + 0.05);
        source.start(playhead);
        playhead += buffer.duration;
      },
    });
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    try {
      while (true) {
        const next = await reader.read();
        if (next.done) break;
        parser.feed(next.value);
      }
      parser.reset({ consume: true });
    } finally {
      reader.releaseLock();
    }
    if (!completed || !samplesPlayed || pending.length) throw new Error("Incomplete speech stream");
    await playback;
    signal?.throwIfAborted();
  } finally {
    signal?.removeEventListener("abort", abort);
    controller.abort();
    for (const source of sources) source.stop();
    await context.close();
  }
}

export type NarrationPlayer = {
  play: () => Promise<void>; pause: () => Promise<void>; restart: () => Promise<void>;
  setRate: (rate: number) => void; dispose: () => Promise<void>;
};
/** Buffer one short card so pause/replay/speed never trigger another synthesis. */
export async function loadNarration(text: string, signal: AbortSignal, progress: (elapsed: number, duration: number) => void, ended: () => void): Promise<NarrationPlayer> {
  signal.throwIfAborted();
  const context = new AudioContext({ sampleRate: 24000 });
  let source: AudioBufferSourceNode | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let disposed = false;
  const dispose = async () => { if (disposed) return; disposed = true; if (timer) clearInterval(timer); source?.stop(); await context.close(); };
  const abort = () => { void dispose(); };
  signal.addEventListener('abort', abort, { once: true });
  try {
    // Unlock audio during the original touch, before awaiting the network.
    await context.resume();
    await context.suspend();
    const response = await fetch('/api/public/speech', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text}), signal });
    if (!response.ok) { const data = await response.json().catch(() => ({})) as { message?: string }; throw new Error(data.message ?? 'تعذّر تشغيل الصوت / Audio unavailable'); }
    if (!response.body) throw new Error('Audio unavailable');
    const chunks: Float32Array[] = [];
    let pending = new Uint8Array(0); let complete = false;
    const parser = createParser({ onEvent(event) {
      const data = JSON.parse(event.data) as { type?: string; audio?: string; message?: string; error?: {message?: string} };
      if (data.error || data.type === 'error' || data.type === 'denied') throw new Error(data.error?.message ?? data.message ?? 'Audio unavailable');
      if (data.type === 'speech.audio.done') complete = true;
      if (data.type === 'speech.audio.delta' && data.audio) { const pcm = decodePCM(pending, Uint8Array.from(atob(data.audio), c=>c.charCodeAt(0))); pending = new Uint8Array(pcm.pending); chunks.push(pcm.samples); }
    }});
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    try { while(true) { const next = await reader.read(); if(next.done) break; parser.feed(next.value); } parser.reset({consume:true}); } finally { reader.releaseLock(); }
    signal.throwIfAborted();
    const count = chunks.reduce((n,c)=>n+c.length,0);
    if(!complete || !count || pending.length) throw new Error('Incomplete speech stream');
    const buffer = context.createBuffer(1,count,24000); let offset=0;
    for(const chunk of chunks) { buffer.copyToChannel(new Float32Array(chunk),0,offset); offset+=chunk.length; }
    let rate=1, position=0, startedAt=0, playing=false;
    const elapsed = () => Math.min(buffer.duration, position + (playing ? (context.currentTime-startedAt)*rate : 0));
    const start = () => { source = context.createBufferSource(); source.buffer=buffer; source.playbackRate.value=rate; source.connect(context.destination); startedAt=context.currentTime; position=0; source.onended=()=>{ if(disposed) return; playing=false; progress(buffer.duration,buffer.duration); ended(); }; source.start(); };
    start();
    timer=setInterval(()=>{ if(playing) progress(elapsed(),buffer.duration); },60);
    const player: NarrationPlayer = {
      async play(){ if(disposed) return; playing=true; startedAt=context.currentTime; await context.resume(); },
      async pause(){ if(disposed) return; position=elapsed(); playing=false; await context.suspend(); },
      async restart(){ if(disposed) return; await context.suspend(); if(source){source.onended=null;source.stop();} start(); progress(0,buffer.duration); playing=true; await context.resume(); },
      setRate(next){ if(disposed) return; position=elapsed(); startedAt=context.currentTime; rate=Math.max(0.5,Math.min(1,next)); if(source) source.playbackRate.value=rate; },
      async dispose(){ signal.removeEventListener('abort',abort); await dispose(); },
    };
    return player;
  } catch(error) { signal.removeEventListener('abort',abort); await dispose(); throw error; }
}
