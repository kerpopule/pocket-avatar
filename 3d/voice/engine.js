// @ts-nocheck
// Written by voice/browser.py from voice/nano/engine.mjs. Change that one.
import { fs, path, zlib, Buffer } from './server.js';
/**
 * Nano's speech engine: text -> 24 kHz audio with ONNX Runtime (CPU only). From Co-Agent's daemon/src/voice/nano, where the
 * owner chose it by ear; changed here: the voice file is read a row at a time instead of being held, and one runtime is shared.
 * Runs inside a helper process (../worker.mjs), never in the server itself.
 *
 *   front end  frontend.mjs (misaki lexicons + spaCy tagger + g2p_en guesser; no espeak-ng)
 *   model      onnx/text_encoder -> text_frames -> decoder (nano-edge-tts, as its onnx_tts.py runs them)
 *   voices     voices-v1.0.bin: Kokoro's 54 packs (a zip of .npy files, read here without numpy)
 *
 * The decoder's breath noise and creak curve are drawn here from a fixed seed (the upstream draws them with numpy; the
 * draws differ, the distributions are the same). Each sentence's leading silence is cut (the model starts every clip
 * with ~370 ms of it) and its trailing silence is cut down to a short natural gap (TAIL_KEEP_MS).
 */
import { Frontend, Guesser, Tagger, Tokenizer, modelInput } from './frontend.js';
import { NANO_VOICE_IDS, resolveNanoVoice } from './voices.js';

export const NANO_RATE = 24_000;
export const LEAD_KEEP_MS = 15;
export const TAIL_KEEP_MS = 140;
export const SILENCE_LEVEL = 0.012;

// ---------------------------------------------------------------- silence trim

/**
 * [start, end) of the audible part: the first and last 5 ms window whose peak passes `level`, padded by `leadMs` and
 * `tailMs`. All silent -> [0, 0].
 */
export function audibleSpan(x, { rate = NANO_RATE, level = SILENCE_LEVEL, leadMs = LEAD_KEEP_MS, tailMs = TAIL_KEEP_MS } = {}) {
  const win = Math.max(1, Math.round(rate * 0.005));
  let first = -1; let last = -1;
  for (let i = 0; i < x.length; i += win) {
    let peak = 0;
    const end = Math.min(x.length, i + win);
    for (let k = i; k < end; k += 1) { const a = Math.abs(x[k]); if (a > peak) peak = a; }
    if (peak >= level) { if (first < 0) first = i; last = end; }
  }
  if (first < 0) return [0, 0];
  return [Math.max(0, first - Math.round((leadMs * rate) / 1000)), Math.min(x.length, last + Math.round((tailMs * rate) / 1000))];
}

export function trimSilence(x, opts) {
  const [a, b] = audibleSpan(x, opts);
  return x.subarray(a, b);
}

/** Float [-1, 1] -> PCM16 little-endian, the format every voice road here plays. */
export function toPcm16(x) {
  const b = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i += 1) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), i * 2);
  return b;
}

// ---------------------------------------------------------------- sentences

const SENTENCE_END = new Set(['.', '!', '?', '…']);
const CLOSERS = new Set(['”', '"', ')', '’']);

/** Merged front-end tokens -> sentence groups: a break after . ! ? … (and any closing quote or bracket after it). */
export function sentenceGroups(tokens) {
  const out = []; let cur = [];
  for (let i = 0; i < tokens.length; i += 1) {
    cur.push(tokens[i]);
    const ps = tokens[i].phonemes ?? '';
    if (SENTENCE_END.has(ps.slice(-1)) && ps.length <= 2) {
      while (i + 1 < tokens.length && CLOSERS.has(tokens[i + 1].phonemes ?? tokens[i + 1].text)) { i += 1; cur.push(tokens[i]); }
      if (i + 1 < tokens.length) { out.push(cur); cur = []; }
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

const groupPs = (tks) => tks.map((t) => (t.phonemes ?? '') + (t.whitespace ? ' ' : '')).join('').trim();

/**
 * Phonemes per model call. The decoder's working memory grows with the clip, and macOS keeps a process's peak, so a
 * long sentence is cut at its last clause mark (, ; : —) before this many phonemes (about 6 s of speech), else at a
 * word. Measured: a 40-word sentence in one call lifted the worker from 250 to 404 MB; cut, it stays near 300 MB.
 */
export const MAX_PHONEMES = 200;

/** A group past MAX_PHONEMES is cut at its last clause punctuation that fits, else at a word. */
export function splitLong(tks, max = MAX_PHONEMES) {
  if (tks.length < 2 || [...groupPs(tks)].length <= max) return [tks]; // one word alone cannot be cut here
  let cut = -1;
  for (let i = tks.length - 1; i > 0; i -= 1) {
    if ([...groupPs(tks.slice(0, i))].length > max) continue;
    if (cut < 0) cut = i;
    if (/[,;:—]$/.test(tks[i - 1].phonemes ?? '')) { cut = i; break; }
  }
  if (cut <= 0) cut = Math.max(1, Math.floor(tks.length / 2));
  return [...splitLong(tks.slice(0, cut), max), ...splitLong(tks.slice(cut), max)];
}

// ---------------------------------------------------------------- noise (seeded)

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand) {
  let spare = null;
  return () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0; while (u <= 1e-12) u = rand();
    const v = rand(); const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
}

export function whiteNoise(n, seed = 0) {
  const g = gaussian(mulberry32(seed + 0x9e3779b9));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) out[i] = g();
  return out;
}

/**
 * The creak curve: white noise low-passed to `bw` Hz, as onnx_tts.creak_jitter makes it (rfft, zero the bins above bw,
 * irfft). Built directly from the kept bins' random coefficients, on a coarse grid, then interpolated: the curve has
 * nothing above 25 Hz, so a 400 Hz grid loses nothing audible. Its spread matches the upstream (std ~ sqrt(2 bw / rate)).
 */
export function creakJitter(L, seed = 1, bw = 25, rate = NANO_RATE) {
  const K = Math.floor((bw * L) / rate);
  const g = gaussian(mulberry32(seed));
  const re = new Float64Array(K + 1); const im = new Float64Array(K + 1);
  re[0] = g() * Math.sqrt(L);
  for (let k = 1; k <= K; k += 1) { re[k] = g() * Math.sqrt(L / 2); im[k] = g() * Math.sqrt(L / 2); }
  const step = 60; const n = Math.floor(L / step) + 2;
  const coarse = new Float64Array(n);
  for (let j = 0; j < n; j += 1) {
    const t = (2 * Math.PI * j * step) / L;
    let s = re[0];
    for (let k = 1; k <= K; k += 1) s += 2 * (re[k] * Math.cos(k * t) - im[k] * Math.sin(k * t));
    coarse[j] = s / L;
  }
  const out = new Float32Array(L);
  for (let i = 0; i < L; i += 1) {
    const p = i / step; const j = Math.floor(p); const f = p - j;
    out[i] = coarse[j] * (1 - f) + coarse[Math.min(n - 1, j + 1)] * f;
  }
  return out;
}

// ---------------------------------------------------------------- voices-v1.0.bin (zip of .npy)

export function readVoicePacks(file) {
  const fd = fs.openSync(file, 'r'); const buf = fs.readFileSync(fd); const row1k = Buffer.alloc(1024);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70_000); i -= 1) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('voices: not a zip');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const packs = new Map();
  for (let e = 0; e < count; e += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('voices: bad central directory');
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28); const extraLen = buf.readUInt16LE(p + 30); const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (method !== 0) throw new Error(`voices: ${name} is compressed`);
    const data = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const npy = buf.subarray(data, data + size);
    if (npy.toString('latin1', 1, 6) !== 'NUMPY') throw new Error(`voices: ${name} is not .npy`);
    const major = npy[6];
    const hlen = major === 1 ? npy.readUInt16LE(8) : npy.readUInt32LE(8);
    const off = (major === 1 ? 10 : 12) + hlen;
    const header = npy.toString('latin1', major === 1 ? 10 : 12, off);
    if (!/'descr':\s*'<f4'/.test(header) || /'fortran_order':\s*True/.test(header)) throw new Error(`voices: ${name} is not little-endian float32`);
    const shape = (/'shape':\s*\(([^)]*)\)/.exec(header)?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean).map(Number);
    const n = shape.reduce((a, b) => a * b, 1);
    const rows = shape[0]; const width = n / rows;
    if (npy.length < off + n * 4) throw new Error(`voices: ${name} is short`);
    // A sentence needs one row of 256 numbers: it is read from the file then, and nothing of the 28 MB stays in memory.
    const at = data + off;
    packs.set(name.replace(/\.npy$/, ''), { rows, width, row: (r) => { fs.readSync(fd, row1k, 0, width * 4, at + r * width * 4); return row1k; } });
  }
  return packs;
}

// ---------------------------------------------------------------- the engine

export class NanoEngine {
  static async load(model, { threads = 1, ort: rt }) {
    const t0 = Date.now();
    // No CPU arena and no memory patterns: the worker gives memory back between sentences instead of holding its peak.
    const opts = { executionProviders: ['cpu'], intraOpNumThreads: threads, interOpNumThreads: 1, graphOptimizationLevel: 'all', enableCpuMemArena: false, enableMemPattern: false };
    const sess = async (name) => rt.InferenceSession.create(path.join(model, 'onnx', `${name}.onnx`), opts);
    const [enc, frames, dec, tagger, g2pEnc, g2pDec] = await Promise.all(['text_encoder', 'text_frames', 'decoder', 'tagger', 'g2p_enc', 'g2p_dec'].map(sess));
    const cfg = JSON.parse(fs.readFileSync(path.join(model, 'config.json'), 'utf8'));
    const packs = readVoicePacks(path.join(model, 'voices-v1.0.bin'));
    for (const id of NANO_VOICE_IDS) if (!packs.has(id)) throw new Error(`voices: ${id} missing`);
    const folder = path.join(model, 'frontend');
    const tok = new Tokenizer(folder);
    const e = new NanoEngine();
    e.signs = Object.fromEntries(Object.entries(cfg.vocab).map(([k, v]) => [v, k]));
    Object.assign(e, { ort: rt, enc, frames, dec, cfg, packs, folder, tok, tagger: new Tagger(folder, tok, tagger, rt), guesser: new Guesser(g2pEnc, g2pDec, rt), frontends: new Map() });
    e.frontend('a');
    e.loadMs = Date.now() - t0;
    return e;
  }

  frontend(lang) {
    if (!this.frontends.has(lang)) this.frontends.set(lang, new Frontend({ lang, folder: this.folder, tokenizer: this.tok, tagger: this.tagger, guesser: this.guesser }));
    return this.frontends.get(lang);
  }

  /** One phoneme row per voice for `n` phonemes: the packs' rows mixed by weight. */
  style(voice, nPhonemes) {
    const width = 256; const out = new Float32Array(width);
    for (const [id, w] of voice.packs) {
      const p = this.packs.get(id);
      const row = Math.min(nPhonemes - 1, p.rows - 1);
      const b = p.row(row);
      for (let k = 0; k < width; k += 1) out[k] += w * b.readFloatLE(k * 4);
    }
    return out;
  }

  /** One model input (ids, tags) -> raw audio, untrimmed. */
  async synthIds({ ids, tags }, voice, { speed = 1, seed = 0 } = {}) {
    const T = this.ort.Tensor;
    const style = new T('float32', this.style(voice, ids.length - 2), [1, 256]);
    const i64 = (a) => new T('int64', BigInt64Array.from(a.map(BigInt)), [1, a.length]);
    const e = await this.enc.run({ ids: i64(ids), tags: i64(tags), style, speed: new T('float32', Float32Array.from([speed]), [1]) });
    let frames = 0;
    for (const d of e.dur.data) frames += Number(d);
    const f = await this.frames.run({ hidden: e.hidden, feat: e.feat, dur: e.dur, style, frames: new T('float32', new Float32Array(frames), [frames]) });
    const L = f.f0.dims[1] * 300;
    const d = await this.dec.run({ asr: f.asr, f0: f.f0, energy: f.energy, style, noise: new T('float32', whiteNoise(L, seed), [1, L]), jitter: new T('float32', creakJitter(L, 1), [1, L]) });
    this.lengths = Array.from(e.dur.data, Number); this.total = frames;
    return d.audio.data;
  }

  /** Text -> the model's inputs, one per sentence (or per part of a sentence past 510 phonemes). */
  async inputs(text, voice) {
    const { tokens } = await this.frontend(voice.lang).g2p.run(String(text ?? '').replace(/\s*\n+\s*/g, ' ').trim());
    const out = [];
    for (const group of sentenceGroups(tokens)) {
      for (const tks of splitLong(group)) {
        const phonemes = groupPs(tks);
        const mi = phonemes ? modelInput({ phonemes, tokens: tks }, this.cfg.vocab, this.cfg.tags) : null;
        if (mi && mi.ids.length > 512) { mi.ids = [...mi.ids.slice(0, 511), 0]; mi.tags = [...mi.tags.slice(0, 511), 0]; } // all the model can take
        if (mi && mi.ids.length > 2) out.push({ phonemes, ...mi });
      }
    }
    return out;
  }

  /**
   * Text -> trimmed audio, one Float32Array per sentence as each is ready (the first can play while the rest render).
   * `voiceSpec`: a voice id or a blend (voices.mjs). `isCancelled()` stops between sentences.
   */
  async *speak(text, voiceSpec, { speed = 1, isCancelled = () => false } = {}) {
    const voice = resolveNanoVoice(voiceSpec);
    const parts = await this.inputs(text, voice);
    for (let i = 0; i < parts.length; i += 1) {
      if (isCancelled()) return;
      const raw = await this.synthIds(parts[i], voice, { speed, seed: i });
      const [from, to] = audibleSpan(raw, { leadMs: i === 0 ? LEAD_KEEP_MS : 60, tailMs: TAIL_KEEP_MS }), audio = raw.subarray(from, to);
      // when each sound is spoken, in seconds of this piece of audio
      const step = raw.length / this.total / NANO_RATE, sounds = []; let t = -from / NANO_RATE - 0.055; // measured: the model's own times are that much behind its sound (live/work/off.py)
      parts[i].ids.forEach((id, k) => { const d = this.lengths[k] * step; sounds.push([this.signs[id] ?? '', +t.toFixed(3), +(t + d).toFixed(3)]); t += d; });
      if (audio.length) yield { audio, sounds, phonemes: parts[i].phonemes };
    }
  }
}
