// The ready voices, on a thread of their own: nano-edge-tts (drmhse, Apache 2.0) with Kokoro's voices. Answers like worker.ts, which makes the visitor's own voice.
import { asset, runtime } from '../assets';
import * as ort from 'onnxruntime-web/wasm';
import mjs from '../ort/ort-wasm-simd-threaded.mjs?url';
import type { Ask, Tell } from './worker';
// @ts-ignore
import { NanoEngine, audibleSpan } from './nano/engine.js';
// @ts-ignore
import { Guesser, Tagger, Tokenizer } from './nano/frontend.js';
// @ts-ignore
import { resolveNanoVoice } from './nano/voices.js';
// @ts-ignore
import { Buffer, drop, keep } from './nano/server.js';
import { FILES } from './nano/files';
import VOICES from './voices.json';
import { cores } from './cores';

const NETS = ['text_encoder', 'text_frames', 'decoder', 'tagger', 'g2p_enc', 'g2p_dec'],
  WORDS = ['words_tokenizer.json', 'words_tagger.json', 'config.json'],
  ROW = 1024;
/** A name is one voice, or two mixed: "af_heart+am_puck@0.3" has 30 % of the second. */
const parts_ = (name: string): [string, number][] => {
  const [two, much = '0'] = name.split('@'),
    [a, b] = two.split('+');
  return b
    ? [
        [a, 1 - +much],
        [b, +much],
      ]
    : [[a, 1]];
};
const loud = (name: string) => parts_(name).reduce((a, [id, w]) => a + w * (VOICES as Record<string, { loud: number }>)[id].loud, 0); // all about as loud as each other
const voiceOf = (name: string) => {
  const p = parts_(name);
  return resolveNanoVoice(p.length > 1 ? { blend: p } : p[0][0]);
};
const tell = (t: Tell, move: Transferable[] = []) => postMessage(t, { transfer: move });

async function files(names: string[]) {
  const total = names.reduce((a, n) => a + FILES[n][1], 0);
  let got = 0,
    told = 0;
  const add = (n: number) => {
    got += n;
    if (got - told > total / 100 || got === total) {
      told = got;
      tell({ share: got / total });
    }
  };
  return Object.fromEntries(await Promise.all(names.map(async n => [n, await file(n, add)] as const))) as Record<
    string,
    Uint8Array<ArrayBuffer>
  >;
}
async function file(name: string, add: (n: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const [kept, size, sum] = FILES[name],
    url = asset(`speech/${kept}`),
    store = await self.caches?.open('speech-model').catch(() => undefined),
    old = await store?.match(url);
  if (old) {
    const b = new Uint8Array(await old.arrayBuffer()) as Uint8Array<ArrayBuffer>;
    if (b.length === size) {
      add(size);
      return b;
    }
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`load ${name}`);
  const bytes = new Uint8Array(size),
    reader = r.body!.getReader();
  let at = 0;
  for (let part; (part = await reader.read()).value; at += part.value.length) {
    if (at + part.value.length > size) throw new Error(`not ${name}`);
    bytes.set(part.value, at);
    add(part.value.length);
  }
  const hash =
    crypto.subtle &&
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (at !== size || (hash && hash !== sum)) throw new Error(`not ${name}`);
  await store?.put(url, new Response(bytes)).catch(() => {});
  return bytes;
}
const unpack = async (b: Uint8Array<ArrayBuffer>) =>
  new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

/** Everything but the voices themselves; `first` is loaded with it, so that there is one bar. */
async function start(first: string) {
  (globalThis as any).ortPages = 8192; // 512 MB at most, see ort.mjs
  ort.env.wasm.wasmPaths = { mjs, wasm: `${runtime('ort')}ort-wasm-simd-threaded.wasm` };
  ort.env.wasm.numThreads = cores();
  const got = await files([...NETS.flatMap(n => [`${n}.onnx`, `${n}_data.onnx`]), ...WORDS, ...needs(first)]),
    net: Record<string, ort.InferenceSession> = {};
  for (const n of NETS)
    net[n] = await ort.InferenceSession.create(got[`${n}.onnx`], {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
      externalData: [{ path: `${n}.onnx.data`, data: got[`${n}_data.onnx`] }],
    });
  keep('tokenizer.json', got['words_tokenizer.json']);
  keep('tagger.json', got['words_tagger.json']);
  const cfg = JSON.parse(new TextDecoder().decode(got['config.json'])),
    tok = new Tokenizer(''),
    e: any = new NanoEngine();
  e.signs = Object.fromEntries(Object.entries(cfg.vocab).map(([k, v]) => [v, k]));
  Object.assign(e, {
    ort,
    enc: net.text_encoder,
    frames: net.text_frames,
    dec: net.decoder,
    cfg,
    packs: new Map(),
    folder: '',
    tok,
    tagger: new Tagger('', tok, net.tagger, ort),
    guesser: new Guesser(net.g2p_enc, net.g2p_dec, ort),
    frontends: new Map(),
  });
  await add(e, first, got);
  tell({ ready: true });
  return e;
}
const words = (name: string) => (voiceOf(name).lang === 'b' ? 'gb' : 'us'),
  needs = (name: string) => [...parts_(name).map(([id]) => `${id}.bin`), `lexicon_${words(name)}.bin`];
/** Half precision to numbers. */
function whole(b: Uint8Array<ArrayBuffer>) {
  const from = new Uint16Array(b.buffer),
    to = new Float32Array(from.length);
  for (let i = 0; i < from.length; i++) {
    const x = from[i],
      e = (x >> 10) & 31,
      f = x & 1023;
    to[i] = (x & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : f * 2 ** -24);
  }
  return new (Buffer as any)(to.buffer);
}
async function add(e: any, name: string, got: Record<string, Uint8Array<ArrayBuffer>>) {
  const { lang } = voiceOf(name);
  if (!e.frontends.has(lang)) {
    const n = `lexicon-${words(name)}.tsv.gz`;
    keep(n, await unpack(got[`lexicon_${words(name)}.bin`]));
    e.frontend(lang);
    drop(n);
  }
  for (const [id] of parts_(name))
    if (!e.packs.has(id)) {
      const b = whole(got[`${id}.bin`]);
      e.packs.set(id, { rows: b.length / ROW, width: ROW / 4, row: (r: number) => b.subarray(r * ROW, (r + 1) * ROW) });
    }
}

let engine: Promise<any> | undefined,
  job = 0;
async function learn(name: string) {
  const e = await (engine ??= start(name));
  const more = needs(name).filter(n => (n.startsWith('lexicon') ? !e.frontends.has(voiceOf(name).lang) : !e.packs.has(n.slice(0, -4))));
  if (more.length) await add(e, name, await files(more));
  tell({ voice: name });
}
const pause = () => new Promise(r => setTimeout(r));
async function say(text: string, name: string, mine: number, more?: boolean) {
  if (job !== mine) return;
  const e = await engine!,
    voice = voiceOf(name),
    much = loud(name);
  if (text.trim()) {
    tell({ job: mine, text });
    const parts = await e.inputs(text, voice);
    for (let i = 0; i < parts.length; i++) {
      await pause(); // a stop can come in
      if (job !== mine) return;
      const raw: Float32Array = await e.synthIds(parts[i], voice, { seed: i }),
        [from, to] = audibleSpan(raw, { leadMs: 40, tailMs: 140 }),
        rest = /[.!?…]["”)]?$/.test(parts[i].phonemes) ? 3600 : 0;
      if (to <= from) continue;
      const sound = new Float32Array(to - from + rest); // a breath after a sentence
      for (let k = from; k < to; k++) {
        const x = raw[k] * much,
          q = Math.abs(x);
        sound[k - from] = q < 0.8 ? x : Math.sign(x) * (0.8 + 0.18 * Math.tanh((q - 0.8) / 0.18));
      }
      if (job !== mine) return;
      tell({ job: mine, sound }, [sound.buffer]);
    }
  }
  if (!more) tell({ job: mine, end: true });
}

let line: Promise<unknown> = Promise.resolve(); // one thing at a time
self.onmessage = ({ data }: MessageEvent<Ask>) => {
  if ('stop' in data) {
    job = 0;
    return;
  }
  if ('forget' in data) return;
  if ('say' in data) job = data.job;
  line = line
    .then(() => ('say' in data ? say(data.say, data.voice, data.job, data.more) : 'voice' in data ? learn(data.voice) : undefined))
    .catch(error => {
      console.warn(error);
      if (!('say' in data)) engine = undefined;
      tell({ failed: String(error), ...('say' in data && { job: data.job }) });
    });
};
