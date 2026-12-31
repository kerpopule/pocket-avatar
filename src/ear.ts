// Listens to an open microphone: cuts out what is said, sentence by sentence, and has it understood by speech/ears.ts.
import { crew } from './assets';
import ears_ from './speech/ears.ts?worker&url';
import type { Heard, Listen } from './speech/ears';

const TAP = `class Tap extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const x=i[0][0];if(x){this.b.set(x,this.n);if((this.n+=x.length)>=1024){this.port.postMessage(this.b.slice());this.n=0}}return true}}registerProcessor('tap',Tap)`;
type Guess = { n: number; words: Promise<string>; open: boolean | undefined };
/** So long is waited for the rest of an unfinished sentence, in thousandths of a second. */
const THINK = 2200;
let worker: Worker | undefined,
  tongue = 'en',
  count = 0,
  told: (h: Heard) => void = () => {};
const asked = new Map<number, { ok(w: string): void; no(e: Error): void }>();
let broke: (why: string) => void = () => {},
  tries = 0;
/** Loads the ears (34 MB, once). `share` hears how far it is, `lost` why they do not start; they try twice more by themselves. */
export function ears(share: (part: number) => void, lost: (why: string) => void, of = 'en') {
  if (worker && of !== tongue) deafen(); // another language, other ears
  tongue = of;
  broke = why => {
    console.warn('ears', why);
    for (const a of asked.values()) a.no(new Error('ears'));
    asked.clear();
    worker?.terminate();
    worker = undefined;
    share(0);
    if (++tries > 2) {
      tries = 0;
      lost(why);
    } else
      setTimeout(() => {
        if (!worker) ears(share, lost, of);
      }, 1200);
  };
  told = h => {
    if ('share' in h) share(Math.min(0.99, h.share));
    else if ('ready' in h) {
      tries = 0;
      share(1);
    }
  };
  if (worker) return;
  worker = crew(ears_);
  worker.onmessage = ({ data }: MessageEvent<Heard>) => {
    if ('words' in data) {
      asked.get(data.job)?.ok(data.words);
      asked.delete(data.job);
    } else if ('failed' in data) {
      if (data.job === undefined) broke(data.failed);
      else {
        console.warn(data.failed);
        asked.get(data.job)?.no(new Error(data.failed));
        asked.delete(data.job);
      }
    } else told(data);
  };
  worker.onerror = e => broke(e.message || 'The thread ended');
  worker.postMessage({ load: true, tongue } satisfies Listen);
}
/** Ends the ears, for the room they take; they come back with ears(). */
export function deafen() {
  for (const a of asked.values()) a.no(new Error('ears'));
  asked.clear();
  worker?.terminate();
  worker = undefined;
  tries = 0;
}
async function understand(x: Float32Array, rate: number) {
  const n = Math.ceil((x.length / rate) * 16000),
    c = new OfflineAudioContext(1, n, 16000),
    b = c.createBuffer(1, x.length, rate);
  b.copyToChannel(x as Float32Array<ArrayBuffer>, 0);
  const s = new AudioBufferSourceNode(c, { buffer: b });
  s.connect(c.destination);
  s.start();
  const y = (await c.startRendering()).getChannelData(0).slice(),
    top = y.reduce((a, v) => Math.max(a, Math.abs(v)), 0.02);
  for (let i = 0; i < y.length; i++) y[i] *= 0.7 / top;
  if (!worker) throw new Error('ears');
  const job = ++count;
  return new Promise<string>((ok, no) => {
    asked.set(job, { ok, no });
    worker!.postMessage({ sound: y, job } satisfies Listen, [y.buffer]);
  });
}

/** Is somebody still in the middle of a sentence? The ears write "…" when it sounds unfinished. They also do that with short answers ("Okay…"), so those need a last word that hangs in the air.
 *  With 399 recordings of people (outside/turns): of the finished ones 1 to 3 in 100 are taken for unfinished, of the others 8 in 10 are found. */
export const unfinished = (w: string) =>
  (/…$/.test(w) && w.split(/\s+/).length > 5) ||
  /\b(and|or|but|because|the|an?|my|your|um|uh)[.,…]*$/i.test(w) ||
  /\b(to|of|if|with|for|just|like|was|were|is|are|do|does|can|i'm|so)…$/i.test(w);

export interface Ear {
  stop(): void;
}
/** start(): somebody began to speak; real(): is this somebody else, not the avatar itself from the loudspeaker; pause(): they stop for a moment, or have spoken for long: time for a nod; words(): what they said ('' if it was nothing); loud(): 0..1; bar(): how much louder they must be right now, 0 = do not listen. */
export async function listen(
  ctx: AudioContext,
  from: MediaStream,
  on: {
    start(): void;
    pause(): void;
    real(w: string): boolean;
    words(w: string, began: number): void;
    failed(why: string): void;
    loud(x: number): void;
    bar(): number;
  },
): Promise<Ear> {
  const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
  const source = ctx.createMediaStreamSource(from),
    tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 1 }),
    low = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 90 });
  source.connect(low).connect(tap).connect(ctx.destination); // its output is silent; without a way out some browsers stop it
  const ms = (1024 / ctx.sampleRate) * 1000,
    keep = Math.ceil(150 / ms),
    most = 20000 / ms,
    longish = 12000 / ms;
  let trial = 0,
    before: Float32Array[] = [],
    said: Float32Array[] | null = null,
    floor = 0.004,
    up = 0,
    down = 0,
    voiced = 0,
    nodded = 0,
    began = 0,
    guess: Guess | undefined,
    parts: Promise<string>[] = [],
    total = 0;
  const whole = () => {
    const l = said!,
      x = new Float32Array(l.length * 1024);
    l.forEach((p, i) => x.set(p, i * 1024));
    return x;
  };
  tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    const r = Math.sqrt(data.reduce((a, v) => a + v * v, 0) / data.length),
      bar = on.bar();
    on.loud(Math.min(1, r * 7));
    if (!said) {
      if (!bar) {
        before = [];
        up = 0;
        return;
      }
      const is = r > Math.max(0.008, floor * 3) * bar;
      if (!is && bar === 1) floor = floor * 0.96 + Math.min(r, floor * 3) * 0.04;
      before.push(data);
      up = is ? up + ms : Math.max(0, up - ms);
      if (before.length > keep + up / ms) before.shift();
      if (up < (bar > 1 ? 300 : 110)) return;
      said = before;
      before = [];
      down = 0;
      voiced = up;
      up = 0;
      began = performance.now();
      parts = [];
      total = 0;
      guess = undefined;
      nodded = 0;
      trial = bar > 1 ? 1 : 0; // it speaks itself right now: listen a moment before stopping it
      if (!trial) on.start();
      return;
    }
    said.push(data);
    if (r > Math.max(0.006, floor * 2.2)) {
      if (guess && down > 320 && said.length > longish) {
        parts.push(guess.words);
        said = said.slice(-keep);
        guess = undefined;
      } // a long talk is understood piece by piece, cut where they paused
      down = 0;
      voiced += ms;
    } else down += ms;
    total += ms;
    if (trial) {
      if (trial === 1 && (said.length * ms > 1300 || down > 320)) {
        const mine = said;
        trial = 2;
        understand(whole(), ctx.sampleRate)
          .catch(() => '')
          .then(w => {
            if (said !== mine) return;
            if (on.real(w)) {
              trial = 0;
              on.start();
            } else {
              said = null;
              before = [];
            }
          });
      }
      return;
    }
    if ((down > 190 && voiced - nodded > 700) || (down > 40 && voiced - nodded > 4500)) {
      nodded = voiced;
      on.pause();
    }
    if (down > 320 && voiced > 150 && (!guess || guess.n !== voiced)) {
      // while they may be done
      const g: Guess = { n: voiced, words: understand(whole(), ctx.sampleRate), open: undefined };
      guess = g;
      g.words.then(
        w => {
          g.open = unfinished(w);
        },
        () => {
          g.open = false;
        },
      );
    }
    if (down < 700) {
      if (said.length < most) return;
      if (total < 60000) {
        // no pause for long: go on in the next piece, unless it is only noise
        const p = understand(whole(), ctx.sampleRate),
          mine = began;
        parts.push(p);
        said = [];
        guess = undefined;
        p.then(
          w => {
            if (said && began === mine && !/[\p{L}\p{N}]/u.test(w)) {
              said = null;
              before = [];
              on.words('', mine);
            }
          },
          () => {},
        );
        return;
      }
    } else if (guess?.n === voiced && guess.open !== false && down < THINK) return; // they are thinking, or that is not known yet
    const all = [...parts, guess?.n === voiced ? guess.words : understand(whole(), ctx.sampleRate)],
      short = voiced < 180,
      at = began;
    said = null;
    guess = undefined;
    if (short) return on.words('', at);
    Promise.all(all).then(
      l => {
        const w = l
          .map((x, i) => (i < l.length - 1 ? x.replace(/…$/, '') : x.replace(/…$/, '.')))
          .filter(x => /[\p{L}\p{N}]/u.test(x))
          .join(' ');
        on.words(w, at);
      },
      e => on.failed(String((e as Error)?.message ?? e)),
    );
  };
  return {
    stop() {
      tap.port.onmessage = null;
      source.disconnect();
      low.disconnect();
      tap.disconnect();
      for (const t of from.getTracks()) t.stop();
    },
  };
}

/** The plain sound of a microphone until it is stopped, at 24 kHz. Nothing is packed and unpacked again, which not every phone can do with its own recording. */
export async function record(ctx: AudioContext, from: MediaStream, loud: (x: number) => void, rate = 24000) {
  const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
  const source = ctx.createMediaStreamSource(from),
    tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 1 }),
    all: Float32Array[] = [];
  source.connect(tap).connect(ctx.destination); // its output is silent
  tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    all.push(data);
    loud(Math.sqrt(data.reduce((a, v) => a + v * v, 0) / data.length));
  };
  return {
    get seconds() {
      return (all.length * 1024) / ctx.sampleRate;
    },
    async stop() {
      tap.port.onmessage = null;
      source.disconnect();
      tap.disconnect();
      if (!all.length) return new Float32Array(0);
      const x = new Float32Array(all.length * 1024),
        c = new OfflineAudioContext(1, Math.ceil((x.length / ctx.sampleRate) * rate), rate),
        b = c.createBuffer(1, x.length, ctx.sampleRate),
        s = new AudioBufferSourceNode(c, { buffer: b });
      all.forEach((p, i) => x.set(p, i * 1024));
      b.copyToChannel(x, 0);
      s.connect(c.destination);
      s.start();
      return (await c.startRendering()).getChannelData(0).slice();
    },
  };
}
