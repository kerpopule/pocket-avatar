// The 3D avatar inside the avatar page: sound comes in piece by piece from there, the lips and the face follow it here.
import { perform, idle, ready as faceReady } from './perform.js';
import { mood } from './speak.js';
const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, HOW = { warm: .6, happy: .85, curious: .8, concerned: .85, surprised: .9, serious: .8, think: .8 };
const copy = v => ({ f: { ...v.f }, blink: v.blink, say: v.say.slice(), b: { ...v.b } });
function blend(a, b, k) { const u = 1 - k, o = { f: {}, b: {}, say: new Float32Array(32), blink: a.blink * u + b.blink * k }; for (const q in a.f) o.f[q] = a.f[q] * u; for (const q in b.f) o.f[q] = (o.f[q] || 0) + b.f[q] * k; for (const q in a.b) o.b[q] = a.b[q] * u; for (const q in b.b) o.b[q] = (o.b[q] || 0) + b.b[q] * k; for (let i = 0; i < 32; i++) o.say[i] = a.say[i] * u + b.say[i] * k; return o; }
/** The clock of the page around this one, in milliseconds. */
const now = () => performance.timeOrigin + performance.now();
export class Live {
  constructor({ gesture, still }) { this.gesture = gesture; this.still = still; this.talk = null; this.from = null; this.cut = 0; this.last = null; this.n = 0; this.as = { listen: 0, think: 0 }; this.want = ''; this.nod = 0; this.seg = null; }
  async open() {
    if (this.on) return; await faceReady(); this.work = new Worker(new URL('./lipwork.js', import.meta.url), { type: 'module' });
    await new Promise((ok, no) => { this.work.onmessage = ({ data: d }) => { if (d.ready) return ok(); if (d.bad && !this.on) return no(new Error(d.bad)); const t = this.talk; if (!t || d.talk !== t.id) return; if (d.bad) { console.warn(d.bad); t.end = true; return this.lay(); } for (let i = 0; i < d.out.length; i += 118) t.F.push(d.out.subarray(i, i + 118)); if (d.end) t.end = true; this.lay(); }; this.work.onerror = e => no(new Error(e.message || 'lips')); });
    this.wait = idle(80, { seed: 3 }); this.t0 = now(); this.on = true; let was = now();
    const go = () => { if (!this.on) { globalThis.__talk = null; return; } requestAnimationFrame(go); const t = now(); this.lay(); globalThis.__talk = this.step(t, Math.min(.1, (t - was) / 1000)); was = t; }; go();
  }
  close() { this.on = false; this.talk = null; this.work?.terminate(); globalThis.__talk = null; }
  words(text) { const t = this.start(); t.moods.push([t.sent / 24000, mood(text)]); }
  start() { return this.talk ??= (this.work.postMessage({ talk: ++this.n, open: 1 + (this.n % 9) }), { id: this.n, F: [], sent: 0, segs: [], used: 0, moods: [], end: false, done: false, zero: 0 }); }
  speech(pcm) { const t = this.start(); t.sent += pcm.length; this.work.postMessage({ talk: t.id, push: new Float32Array(pcm) }); }
  go(begun) { this.start().begun = begun; this.lay(); }
  pause(s) { if (this.talk) this.speech(new Float32Array(Math.round(s * 24000))); }
  over() { const t = this.talk; if (t && !t.done) { t.done = true; this.work.postMessage({ talk: t.id, end: 1 }); } }
  hush() { if (!this.talk) return; this.work.postMessage({ talk: this.talk.id, drop: 1 }); this.talk = null; this.turn(); this.still(); }
  react(what) { if (what === 'nod') { if (now() - this.nod > 1500) this.nod = now(); } else { this.want = what === 'rest' ? '' : what; } }
  turn() { this.from = this.last && copy(this.last); this.cut = now(); }
  /** What is known of the lips becomes a performance, in stretches: a new one where there is enough, or where the one before would run out. */
  lay() {
    const t = this.talk; if (!t) return; const left = t.F.length - t.used, at = t.zero ? (now() - t.zero) / 40 : 0;
    if (left > 0 && (t.end || (t.used ? left >= 60 || t.used - at < 8 : left >= 12))) {
      const a = t.used, m = (t.moods.filter(([s]) => s <= a / 25 + .4).at(-1) || [0, 'warm'])[1]; t.segs.push({ a, b: t.F.length, m, P: perform(t.F.slice(a), { feel: [[0, m, HOW[m] ?? .7]], seed: 7 + this.n * 5 + t.segs.length }) }); t.used = t.F.length;
    }
    if (t.begun && !t.zero && (t.segs.length || t.end)) { t.zero = now() + 90; const f = t.begun; t.begun = null; f(t.zero); this.turn(); this.want = ''; }
    if (t.zero && t.end && now() > t.zero + Math.max(t.used * 40, t.sent / 24) + 60) { this.talk = null; this.seg = null; this.turn(); this.still(); }
  }
  step(t, dt) {
    const T = this.talk; let live;
    if (T?.zero && t >= T.zero) { const k = (t - T.zero) / 40, s = T.segs.find(s => k < s.b) || T.segs.at(-1); if (s) { if (s !== this.seg) { if (this.seg) this.turn(); this.seg = s; this.gesture(s.m); } live = s.P.at(Math.max(0, (k - s.a) / 25)); } }
    live ??= this.wait.at(((t - this.t0) / 1000) % 79.9);
    const k = (t - this.cut) / (T?.zero ? 160 : 450); if (this.from && k < 1) live = blend(this.from, live, ss(k)); else this.from = null; this.last = live;
    for (const q of ['listen', 'think']) this.as[q] += ((this.want === q ? 1 : 0) - this.as[q]) * Math.min(1, dt * 4);
    const { listen: l, think: h } = this.as, v = now() - this.nod; if (l < .01 && h < .01 && v > 900) return live;
    const o = copy(live), add = (n, x) => { o.f[n] = Math.min(1, (o.f[n] || 0) + x); };
    if (l > .01) { o.b.tilt = (o.b.tilt || 0) + 2.6 * l; o.b.nod = (o.b.nod || 0) + 1.2 * l; add('browInnerUp', .10 * l); add('browOuterUpLeft', .08 * l); add('mouthSmileLeft', .05 * l); add('mouthSmileRight', .04 * l); }
    if (h > .01) { o.b.tilt = (o.b.tilt || 0) - 2.4 * h; o.b.turn = (o.b.turn || 0) + 2.5 * h; add('eyeLookUpLeft', .28 * h); add('eyeLookUpRight', .28 * h); add('eyeLookOutLeft', .22 * h); add('eyeLookInRight', .22 * h); add('browInnerUp', .10 * h); add('mouthPressLeft', .10 * h); }
    if (v < 900) o.b.nod = (o.b.nod || 0) + 4.2 * Math.sin(Math.PI * Math.min(1, v / 450)) ** 2 * (v < 450 ? 1 : 0) + 2 * Math.sin(Math.PI * Math.max(0, v - 450) / 450) ** 2;
    return o;
  }
}
