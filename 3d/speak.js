// Lets the avatar say any sound: lips, face, eyes and head for it are worked out here, then played exactly with the sound. In between it waits and lives.
import { perform, idle, ready as faceReady } from './perform.js';
let work = null, up = null, n = 0; const jobs = new Map();
const start = () => up ??= new Promise((ok, no) => { work = new Worker(new URL('./lipwork.js', import.meta.url), { type: 'module' }); work.onerror = e => no(new Error(e.message || 'lip model')); work.onmessage = ({ data: d }) => { if (d.ready) return ok(); if (d.id == null) return no(new Error(d.bad)); const j = jobs.get(d.id); jobs.delete(d.id); d.bad ? j?.no(new Error(d.bad)) : j?.ok(d); }; }).catch(e => { up = null; throw e; });
export const ready = () => Promise.all([faceReady(), start()]);
// sound at any rate -> 16 000 a second, low-passed by the browser itself
export async function to16k(pcm, rate) { if (rate === 16000) return pcm; const c = new OfflineAudioContext(1, Math.ceil(pcm.length * 16000 / rate), 16000), b = c.createBuffer(1, pcm.length, rate), s = c.createBufferSource(); b.copyToChannel(pcm, 0); s.buffer = b; s.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); }
export async function lips(pcm16, o = {}) { await ready(); const id = ++n, d = await new Promise((ok, no) => { jobs.set(id, { ok, no }); work.postMessage({ id, pcm: pcm16, ...o }); }); const F = []; for (let i = 0; i < d.out.length; i += 118) F.push(d.out.subarray(i, i + 118)); F.ms = d.ms; return F; }
// the voice: text in, sound out, in its own thread
let voiceWork = null, vn = 0; const vj = new Map();
export function speech(text, voice, { part, load, still } = {}) { voiceWork ??= (() => { const w = new Worker(new URL('./voicework.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data: d }) => { if (d.share != null) { for (const j of vj.values()) j.load?.(d.share); return; } const j = vj.get(d.id); if (!j) return; if (d.sound) j.part?.(d.sound); else { vj.delete(d.id); d.bad ? j.no(new Error(d.bad)) : j.ok(); } }; w.onerror = e => { for (const j of vj.values()) j.no(new Error(e.message || 'voice')); vj.clear(); voiceWork = null; }; return w; })(); const id = ++vn; return new Promise((ok, no) => { vj.set(id, { ok, no, part, load }); voiceWork.postMessage({ id, text, voice }); }); }
// what a sentence feels like, from its words and its mark
const MOOD = [['concerned', /\b(sorry|sad|unfortunately|afraid|worried|hurts?|lost|miss(ed)? you|hard time|terrible|awful)\b/i], ['surprised', /\b(wow|oh my|no way|really\?|unbelievable|whoa|incredible)\b/i], ['happy', /\b(happy|love|great|awesome|amazing|wonderful|excited|fun|glad|congrat\w*|thank|haha|yay|beautiful|perfect)\b/i], ['serious', /\b(important|must|never|careful|warning|serious|danger\w*|listen)\b/i], ['think', /\b(hmm+|let me think|maybe|perhaps|i guess|i wonder|not sure)\b/i]];
export const mood = t => MOOD.find(([, r]) => r.test(t))?.[0] || (/\?\s*$/.test(t) ? 'curious' : /!\s*$/.test(t) ? 'happy' : 'warm');
const HOW = { warm: .6, happy: .85, curious: .8, concerned: .85, surprised: .9, serious: .8, think: .8, calm: 0 };
export function parts(text, feel) { const L = String(text).replace(/\s+/g, ' ').trim().match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)/g) || [], o = []; for (const t of L.map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s))) { const m = feel && feel !== 'auto' ? feel : mood(t); o.push({ text: t, mood: m, feel: [[0, m, HOW[m] ?? .7]] }); } return o; }
const mixed = { f: {}, blink: 0, say: new Float32Array(32), b: {} }, ss = x => x * x * (3 - 2 * x);
function blend(a, b, k) { if (k >= 1) return b; const o = mixed, u = 1 - k; o.f = {}; for (const q in a.f) o.f[q] = a.f[q] * u; for (const q in b.f) o.f[q] = (o.f[q] || 0) + b.f[q] * k; o.b = {}; for (const q in a.b) o.b[q] = a.b[q] * u; for (const q in b.b) o.b[q] = (o.b[q] || 0) + b.b[q] * k; for (let i = 0; i < 32; i++) o.say[i] = a.say[i] * u + b.say[i] * k; o.blink = Math.max(a.blink * u, b.blink * k); return o; }
const copy = v => ({ f: { ...v.f }, blink: v.blink, say: v.say.slice(), b: { ...v.b } });
export class Speaker {
  constructor() { this.now = null; this.wait = null; this.from = null; this.cut = 0; this.t0 = 0; this.queue = []; this.last = null; }
  async open() { if (this.on) return; this.want = true; await faceReady(); if (this.on || !this.want) return; this.wait = idle(80, { seed: 3 }); this.t0 = performance.now() / 1e3; this.on = true; const go = () => { if (!this.on) { globalThis.__talk = null; return; } globalThis.__talk = this.step(); requestAnimationFrame(go); }; go(); }
  close() { this.stop(); this.on = this.want = false; }
  // what the face does at this very moment
  step() { const t = performance.now() / 1e3; if (this.now && this.now.time() > this.now.P.T - .02) this.turn(null); const live = this.now ? this.now.P.at(Math.max(0, this.now.time())) : this.wait.at((t - this.t0) % 79.9), k = Math.min(1, (t - this.cut) / (this.now ? .16 : .45)), v = this.from ? blend(this.from, live, ss(k)) : live; if (k >= 1) this.from = null; return this.last = v; }
  turn(next) { this.from = this.last && copy(this.last); this.cut = performance.now() / 1e3; const was = this.now; this.now = next; was?.done?.(); }
  // Words -> sound -> lips and face, a sentence at a time: the second is worked out while the first is heard.
  async tell(text, voice, ctx, { feel, on = {}, out } = {}) {
    const P = parts(text, feel), mine = this.telling = {}, sound = []; let more = null, end = null, bad = null; const poke = () => { more?.(); more = null; }; if (!P.length) return; if (ctx.state !== 'running') await ctx.resume();
    (async () => { for (const p of P) { if (this.telling !== mine) return; await speech(p.text, voice, { part: pcm => { if (this.telling === mine) { sound.push(this.prepare(pcm, 24000, { feel: p.feel, mood: p.mood, text: p.text })); poke(); } }, load: on.load, still: () => this.telling === mine }); } })().then(() => { end = 1; poke(); }, e => { bad = e; poke(); });
    for (let first = 1; this.telling === mine;) { if (!sound.length) { if (bad) { this.telling = null; throw bad; } if (end) break; await new Promise(r => more = r); continue; } const q = await sound.shift(); if (this.telling !== mine) break; if (first) { on.start?.(); first = 0; } on.part?.(q); await this.play(q, ctx, { out }); }
    if (this.telling === mine) { this.telling = null; on.end?.(); } else on.end?.(1);
  }
  async prepare(pcm, rate, { feel = [[0, 'warm', .6]], mood, text } = {}) { const F = await lips(await to16k(pcm, rate), { seed: 1 + (n % 9) }); return { P: perform(F, { feel, seed: 7 + n }), pcm, rate, mood, text, ms: F.ms, words: F }; }
  async play(q, ctx, { out } = {}) { const b = ctx.createBuffer(1, q.pcm.length, q.rate), s = ctx.createBufferSource(); b.copyToChannel(q.pcm, 0); s.buffer = b; s.connect(out || ctx.destination); if (ctx.state !== 'running') await ctx.resume(); if (this.now) { try { this.now.source.stop(); } catch {} this.turn(null); } const at = ctx.currentTime + .03, late = Math.min(.25, ctx.outputLatency || ctx.baseLatency || 0); s.start(at); return new Promise(done => this.turn({ P: q.P, source: s, done, time: () => ctx.currentTime - at - late })); }
  // pcm: one channel of sound; ctx: a running AudioContext. Ends when it has been said.
  async say(pcm, rate, ctx, { feel, out } = {}) { const q = await this.prepare(pcm, rate, { feel }); this.stop(); this.ms = q.ms; return this.play(q, ctx, { out }); }
  stop() { this.telling = null; voiceWork?.postMessage({ stop: 1 }); if (this.now) { try { this.now.source.stop(); } catch {} this.turn(null); } }
}
