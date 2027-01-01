// Thirty more languages, on a thread of their own: Supertonic 3 by Supertone (OpenRAIL-M), packed to a quarter (102 MB, once).
// Answers like nano.ts and worker.ts. The graphics chip does it in a fraction of the time; where there is none the processor does.
import type * as Ort from 'onnxruntime-web/webgpu';
import { asset, storing, told as told_ } from '../assets';
import { runtime } from '../photo/run';
import { END, tongueOf } from './tongues';
import type { Ask, Tell } from './worker';
import { cores } from './cores';

const FILES: Record<string, [number, string]> = {
  // bytes, SHA-256
  'length.onnx': [1187882, '3599c13fffe889458bd355db644dfd9c75272318954e1e73f4263b80d6a0042e'],
  'text.onnx': [9701185, '7a08d541549eeaabfdac1e13d101b78e4f88f70af7b379d67f6e0ffac9a9ce69'],
  'steps.onnx': [65668615, 'ee7b04c57653ec4f62328ca311e7b0ef8de3fbe69a99279bb41f57a68a09e596'],
  'sound.onnx': [25789263, 'd464e80ddd55d2611b8110226201e9c091381347962af6ac4a0c2ebd1f1b0376'],
  'signs.bin': [19369, '844f1a77234f400d0534d99b656b2434a191207b4d58bb0f6cdc8d1adaab92f9'],
  'voices.bin': [258560, '672976f4e8aa911d6f1b9750ea11a977c90f86820b0b3a0eab70bfde86d653a1'],
};
const SIZE = Object.values(FILES).reduce((a, f) => a + f[0], 0);
const RATE = 44100,
  OUT = 24000,
  CHUNK = 3072,
  DIM = 144,
  LOUD = 1.95; // LOUD: as loud as the English voices
const tell = (t: Tell, move: Transferable[] = []) => postMessage(t, { transfer: move });

let got = 0,
  told = 0;
const add = (n: number) => {
  got += n;
  if (got - told > SIZE / 100 || got === SIZE) {
    told = got;
    tell({ share: got / SIZE });
  }
};
async function file(name: string): Promise<Uint8Array<ArrayBuffer>> {
  await told_;
  const [size, sum] = FILES[name],
    url = asset(`speech/world/${name}`),
    store = await self.caches?.open('speech-model').catch(() => undefined),
    kept = await store?.match(url);
  if (kept) {
    const b = new Uint8Array(await kept.arrayBuffer());
    if (b.length === size) {
      add(size);
      return b as Uint8Array<ArrayBuffer>;
    }
  }
  for (let turn = 0; ; turn++) {
    let at = 0;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`load ${name}`);
      const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(size),
        reader = r.body!.getReader();
      for (let part; (part = await reader.read()).value; at += part.value.length) {
        if (at + part.value.length > size) throw new Error(`not ${name}`);
        bytes.set(part.value, at);
        add(part.value.length);
      }
      const hash =
        crypto.subtle &&
        Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
      if (at !== size || (hash && hash !== sum)) throw new Error(`not ${name}`);
      if (storing) await store?.put(url, new Response(bytes)).catch(() => {});
      return bytes;
    } catch (e) {
      add(-at);
      if (turn > 1) throw e;
      await new Promise(r => setTimeout(r, 800 * 2 ** turn));
    }
  }
}
const half = (b: Uint8Array<ArrayBuffer>): Float32Array =>
  Float32Array.from(new Uint16Array(b.buffer), x => {
    const e = (x >> 10) & 31,
      f = x & 1023;
    return (x & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : f * 2 ** -24);
  });

type Engine = { ort: typeof Ort; net: Record<string, Ort.InferenceSession>; chip: boolean; signs: Int16Array; voices: Float32Array };
async function start(chip: boolean): Promise<Engine> {
  got = told = 0;
  const ort = await runtime(12288),
    net: Engine['net'] = {};
  if (!chip) ort.env.wasm.numThreads = cores(); // without a graphics chip the processor makes the voice
  const signs = new Int16Array(
      await new Response(new Blob([await file('signs.bin')]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    ),
    voices = half(await file('voices.bin'));
  for (const n of ['length', 'text', 'steps', 'sound'])
    // one after the other, so that never all of them are here twice
    net[n] = await ort.InferenceSession.create(await file(`${n}.onnx`), {
      executionProviders: [chip && (n === 'steps' || n === 'sound') ? 'webgpu' : 'wasm'],
      graphOptimizationLevel: 'all',
    });
  tell({ ready: true });
  return { ort, net, chip, signs, voices };
}
const able = async () => {
  try {
    return !!(await (navigator as any).gpu?.requestAdapter());
  } catch {
    return false;
  }
};

/** Ready for the network: as its makers prepare a text. */
function proper(text: string, tongue: string) {
  const t = text
    .normalize('NFKD')
    .replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, '')
    .replace(/[–‑—]/g, '-')
    .replace(/[_[\]|/#→←]/g, ' ')
    .replace(/[“”„«»]/g, '"')
    .replace(/[‘’´`]/g, "'")
    .replace(/[♥☆♡©\\]/g, '')
    .replace(/@/g, ' at ')
    .replace(/ ([,.!?;:'])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return `<${tongue}>${t}${/[.!?;:,'")\]}…。」』】〉》]$/.test(t) ? '' : '.'}</${tongue}>`;
}
/** Sentence by sentence, long ones at a comma: the first words are there sooner, and no piece is longer than the network knows. */
export function cut(text: string, most: number): string[] {
  const out: string[] = [];
  let rest = text.replace(/\s+/g, ' ').trim();
  while (rest) {
    const m = END.exec(rest);
    let l = m ? m.index + m[0].length : rest.length;
    while (m && /["”'’)」』]/.test(rest[l] ?? '')) l++;
    if (l > most) {
      const s = rest.slice(0, most),
        c = Math.max(...[', ', '، ', '; ', ': ', ' - '].map(k => s.lastIndexOf(k)), s.lastIndexOf('、'), s.lastIndexOf('，'));
      l = c > most * 0.3 ? c + 1 : s.lastIndexOf(' ') > most * 0.3 ? s.lastIndexOf(' ') : most;
    }
    const p = rest.slice(0, l).trim();
    if (/[\p{L}\p{N}]/u.test(p)) out.push(p);
    rest = rest.slice(l).trim();
  }
  return out;
}
/** "hi:F1", or two mixed: "hi:F1+hi:M2@0.3" has 30 % of the second. */
function style(e: Engine, name: string) {
  const [two, much = '0'] = name.split('@'),
    l = two.split('+').map(v => v.slice(-2)),
    at = (v: string) => ((v[0] === 'M' ? 5 : 0) + +v[1] - 1) * 12928,
    a = at(l[0]),
    b = at(l[1] ?? l[0]),
    w = l[1] ? +much : 0;
  const s = Float32Array.from({ length: 12928 }, (_, i) => e.voices[a + i] * (1 - w) + e.voices[b + i] * w);
  return {
    style_ttl: new e.ort.Tensor('float32', s.slice(0, 12800), [1, 50, 256]),
    style_dp: new e.ort.Tensor('float32', s.slice(12800), [1, 8, 16]),
  };
}
/** From 44.1 to 24 thousand numbers a second, without the hiss that would come from leaving some out. */
const TAPS = 48,
  KERNEL = Float32Array.from({ length: 80 * TAPS }, (_, i) => {
    const p = Math.floor(i / 80),
      f = (i % 80) / 80,
      x = p - TAPS / 2 + 1 - f,
      c = ((0.5 * OUT) / RATE) * 2 * 0.94,
      w = 0.5 + 0.5 * Math.cos((Math.PI * x) / (TAPS / 2));
    return Math.abs(x) >= TAPS / 2 ? 0 : w * c * (x ? Math.sin(Math.PI * c * x) / (Math.PI * c * x) : 1);
  });
export function lower(x: Float32Array) {
  const y = new Float32Array(Math.floor((x.length * 80) / 147));
  for (let i = 0; i < y.length; i++) {
    const at = Math.floor((i * 147) / 80),
      f = (i * 147) % 80;
    let s = 0;
    for (let k = 0; k < TAPS; k++) s += (x[at + k - TAPS / 2 + 1] ?? 0) * KERNEL[k * 80 + f];
    y[i] = s;
  }
  return y;
}
let slow = false; // the processor needs longer than the sentence lasts
async function speak(e: Engine, text: string, name: string, seed: number): Promise<Float32Array> {
  const { ort, net } = e,
    f = (a: Float32Array, s: number[]) => new ort.Tensor('float32', a, s),
    began = performance.now();
  const ids = Array.from(proper(text, tongueOf(name)), c => e.signs[c.codePointAt(0)!] ?? -1).filter(i => i >= 0),
    n = ids.length;
  const text_ids = new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, n]),
    text_mask = f(new Float32Array(n).fill(1), [1, 1, n]),
    { style_ttl, style_dp } = style(e, name);
  const long = ((await net.length.run({ text_ids, style_dp, text_mask })).duration.data[0] as number) / 1.05,
    text_emb = (await net.text.run({ text_ids, style_ttl, text_mask })).text_emb;
  const len = Math.max(1, Math.ceil((long * RATE) / CHUNK)),
    x = new Float32Array(DIM * len);
  let r = 1 + seed * 7919;
  const any = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < x.length; i++) x[i] = Math.sqrt(-2 * Math.log(any())) * Math.cos(2 * Math.PI * any());
  let z: Ort.Tensor = f(x, [1, DIM, len]);
  const total = e.chip ? 8 : slow ? 4 : 5,
    latent_mask = f(new Float32Array(len).fill(1), [1, 1, len]);
  for (let s = 0; s < total; s++)
    z = (
      await net.steps.run({
        noisy_latent: z,
        text_emb,
        style_ttl,
        latent_mask,
        text_mask,
        current_step: f(new Float32Array([s]), [1]),
        total_step: f(new Float32Array([total]), [1]),
      })
    ).denoised_latent;
  const w = (await (await net.sound.run({ latent: z })).wav_tts.getData()) as Float32Array;
  if (!e.chip) slow = performance.now() - began > 900 * long;
  return lower(w.subarray(0, Math.floor(long * RATE)));
}

let engine: Promise<Engine> | undefined,
  spared = false, // the graphics chip is wanted for something else
  job = 0;
const engine_ = () =>
  (engine ??= (spared ? Promise.resolve(false) : able()).then(chip =>
    start(chip).catch(e => {
      if (!chip) throw e;
      console.warn('voice', e);
      return start(false);
    }),
  ));
async function say(text: string, name: string, mine: number, more?: boolean) {
  if (job !== mine) return;
  const first = await engine_();
  if (text.trim()) {
    tell({ job: mine, text });
    const l = cut(text, first.chip ? (/^(ja|ko)/.test(name) ? 110 : 240) : 90);
    for (let i = 0; i < l.length; i++) {
      await new Promise(r => setTimeout(r)); // a stop can come in
      if (job !== mine) return;
      let y: Float32Array;
      try {
        y = await speak(await engine_(), l[i], name, i);
        if (!y.some(v => Math.abs(v) > 0.01)) throw new Error('silent');
      } catch (e) {
        if (!(await engine_()).chip) throw e;
        console.warn('voice', e);
        engine = start(false);
        y = await speak(await engine, l[i], name, i);
      } // the chip was taken away
      if (job !== mine) return;
      const top = 0.012;
      let a = 0,
        b = y.length;
      while (a < b && Math.abs(y[a]) < top) a++;
      while (b > a && Math.abs(y[b - 1]) < top) b--;
      a = Math.max(0, a - 960);
      b = Math.min(y.length, b + 3360);
      if (b <= a) continue;
      const sound = new Float32Array(b - a + 3600); // a breath after it
      for (let k = a; k < b; k++) {
        const v = y[k] * LOUD,
          q = Math.abs(v);
        sound[k - a] = q < 0.8 ? v : Math.sign(v) * (0.8 + 0.18 * Math.tanh((q - 0.8) / 0.18));
      }
      tell({ job: mine, sound }, [sound.buffer]);
    }
  }
  if (!more) tell({ job: mine, end: true });
}
let line: Promise<unknown> = Promise.resolve(); // one thing at a time
self.onmessage = ({ data }: MessageEvent<Ask | { spare: boolean }>) => {
  if ('spare' in data) return void (spared = data.spare);
  if ('stop' in data) {
    job = 0;
    return;
  }
  if ('forget' in data) return;
  if ('say' in data) job = data.job;
  line = line
    .then(async () => {
      if ('say' in data) await say(data.say, data.voice, data.job, data.more);
      else if ('voice' in data) {
        const cold = !engine,
          e = await engine_();
        if (cold && e.chip) await speak(e, 'A.', data.voice, 0).catch(() => {});
        tell({ voice: data.voice });
      }
    }) // the chip prepares its programs once, before it matters
    .catch(error => {
      console.warn(error);
      if (!('say' in data)) engine = undefined;
      tell({ failed: String(error), ...('say' in data && { job: data.job }) });
    });
};
