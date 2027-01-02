// How a person speaks, not only the mouth: eyes that hold contact and glance away to think, soft blinks, brows on the words that matter, feelings that build slowly and start in the eyes, a head that leans into what is said.
import * as Say from './say.js';
import { Arkit } from './x/say/arkit.js';
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lr = (k, l, r = l) => ({ [k + 'Left']: l, [k + 'Right']: r });
// a feeling as the face shows it: upper face first, mouth later and little; never the same on both sides
export const FEEL = {
  calm: {}, warm: { eyes: { ...lr('cheekSquint', .22, .18), ...lr('eyeSquint', .16, .13) }, mouth: lr('mouthSmile', .16, .11) },
  happy: { eyes: { ...lr('cheekSquint', .42, .36), ...lr('eyeSquint', .26, .22), browInnerUp: .06 }, mouth: { ...lr('mouthSmile', .30, .24), ...lr('mouthDimple', .10, .06) } },
  curious: { eyes: { browInnerUp: .16, ...lr('browOuterUp', .26, .10), ...lr('eyeWide', .07) }, mouth: lr('mouthPress', .03), tilt: 3.4 },
  concerned: { eyes: { browInnerUp: .34, ...lr('browDown', .16, .20), ...lr('eyeSquint', .08) }, mouth: lr('mouthFrown', .10, .07), tilt: 2, nod: 1.5 },
  serious: { eyes: { ...lr('browDown', .24, .20), ...lr('eyeSquint', .12) }, mouth: lr('mouthPress', .06), nod: 1 },
  surprised: { eyes: { browInnerUp: .34, ...lr('browOuterUp', .36, .30), ...lr('eyeWide', .22) }, mouth: {}, nod: -2 },
  think: { eyes: { ...lr('browDown', .12, .05), browInnerUp: .10, ...lr('eyeSquint', .10) }, mouth: lr('mouthPress', .08, .03), tilt: -2 } };
let arkit = null;
export const ready = () => Promise.all([Say.ready(), arkit ?? Arkit.load({ model: 'tiny', load: f => fetch('x/say/arkit/' + f).then(r => r.arrayBuffer()) }).then(a => arkit = a)]);
const rng = s => () => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, s | 61); return ((s ^ s >>> 14) >>> 0) / 4294967296; };
// frames: 25 pictures a second of 118 numbers; feel: [[second, name, how much]]
export function perform(frames, { feel = [[0, 'warm', .6]], seed = 7, mouth = .92, head = 1.15 } = {}) {
  const N = frames.length, rest = arkit.rest, R = rng(seed), W = [], M = []; for (const f of frames) { W.push(arkit.convert(f).slice()); M.push(Say.amounts(f, rest)); }
  const ix = arkit.index, T = N / 25, open = W.map(w => w[ix.jawOpen] + .5 * (w[ix.mouthLowerDownLeft] + w[ix.mouthUpperUpLeft])), move = open.map((_, i) => { let s = 0; for (let k = -4; k <= 4; k++) { const j = clamp(i + k, 1, N - 1); s += Math.abs(open[j] - open[j - 1]); } return s; }), busy = Math.max(.05, ...move) * .22, talk = move.map(v => v > busy);
  // pauses: where thoughts begin and end
  const gaps = []; for (let i = 0; i < N; i++) if (!talk[i]) { let j = i; while (j < N && !talk[j]) j++; if (j - i > 5) gaps.push([i / 25, j / 25]); i = j; }
  const look = []; let t = .4; while (t < T) { const g = gaps.find(([a, b]) => a >= t && a < t + 2.6 && b < T - .3); const at = g ? g[0] + .05 : t + 1.8 + 2.2 * R(), away = g ? R() < .55 : R() < .22; if (at > T - .5) break; if (away) { const side = R() < .5 ? -1 : 1, up = R() < .6 ? 1 : -1, d = .45 + .6 * R(); look.push([at, at + d, side * (5 + 6 * R()), up * (2 + 4 * R())]); t = at + d + 1; } else t = at + .5; }
  // blinks: with a glance, at the end of a thought, else every few seconds; now and then a pair
  const blinks = []; const put = b => { if (b > .15 && b < T - .15 && blinks.every(q => Math.abs(q[0] - b) > .55)) blinks.push([b, .84 + .16 * R(), .9 + .3 * R()]); }; for (const [a, b] of look) { put(a - .04); if (R() < .5) put(b - .03); } for (const [a] of gaps) if (R() < .6) put(a + .08); for (let b = .8 + R(); b < T; b += 1.9 + 2.9 * R()) put(b); blinks.sort((p, q) => p[0] - q[0]);
  const lid = t => { let v = 0; for (const [b, top, k] of blinks) { const q = (t - b) / k; if (q < 0 || q > .34) continue; v = Math.max(v, top * (q < .075 ? ss(0, .075, q) : q < .10 ? 1 : 1 - ss(.10, .30, q) ** .85)); } return v; };
  const noise = (t, k) => Math.sin(t * .83 + k * 2.1) * .5 + Math.sin(t * 1.37 + k * 4.7) * .3 + Math.sin(t * 2.21 + k * 1.3) * .2, mix = (A, a, b, f, k) => A[a][k] + (A[b][k] - A[a][k]) * f;
  const jump = (t, k) => { const q = Math.floor(t / .62 + k), h = Math.sin(q * 12.9898 + k * 78.2) * 43758.5453; return (h - Math.floor(h) - .5); }, say = new Float32Array(32);
  // how much of each feeling at a moment: the eyes start, the mouth follows half a second later, both take their time
  const level = (t, lag, rise) => { const o = {}; feel.forEach(([a, n, v], i) => { const b = feel[i + 1]?.[0] ?? 1e9, x = v * ss(a + lag, a + lag + rise, t + (a ? 0 : rise + lag)) * (1 - ss(b + lag, b + lag + rise, t)); if (x > .001) o[n] = (o[n] || 0) + x; }); return o; };
  return { T, blinks, look, gaps, at(t) {
    const x = clamp(t * 25, 0, N - 1.001), a = x | 0, b = Math.min(N - 1, a + 1), f = x - a, w = k => mix(W, a, b, f, ix[k]), p = (o, k) => frames[a][k] + (frames[b][k] - frames[a][k]) * f - rest[k], e = level(t, 0, 1.3), m = level(t, .45, 1.6), F = {}, go = (o, k) => { for (const n in o) F[n] = (F[n] || 0) + o[n] * k; }; let tilt = 0, nod = 0; for (const n in e) { const q = FEEL[n]; go(q.eyes, e[n]); tilt += (q.tilt || 0) * e[n]; nod += (q.nod || 0) * e[n]; }
    const speak = clamp(mix([move.map(v => [v])][0], a, b, f, 0) / (busy * 3), 0, 1); for (const n in m) go(FEEL[n].mouth, m[n] * (1 - .55 * speak));
    for (const k of ['browInnerUp', 'browOuterUpLeft', 'browOuterUpRight', 'browDownLeft', 'browDownRight']) F[k] = clamp((F[k] || 0) + .75 * (w(k)) + .025 * noise(t * 1.3, k.length), 0, 1); for (const k of ['cheekSquintLeft', 'cheekSquintRight']) F[k] = clamp((F[k] || 0) + .5 * w(k), 0, .7); for (const k of ['noseSneerLeft', 'noseSneerRight']) F[k] = clamp(.35 * w(k), 0, .25);
    let gx = 1.1 * jump(t, .2), gy = .7 * jump(t, .7); for (const [q, r, X, Y] of look) { const k = ss(q, q + .07, t) * (1 - ss(r, r + .08, t)); gx += X * k; gy += Y * k; tilt += .25 * X * ss(q, q + .4, t) * (1 - ss(r, r + .5, t)) * .4; }
    const shut = lid(t), sx = gx / 26, sy = gy / 22; F.eyeLookOutLeft = Math.max(0, sx); F.eyeLookInLeft = Math.max(0, -sx); F.eyeLookInRight = Math.max(0, sx); F.eyeLookOutRight = Math.max(0, -sx); F.eyeLookUpLeft = F.eyeLookUpRight = Math.max(0, sy); F.eyeLookDownLeft = F.eyeLookDownRight = Math.max(0, -sy) + .10 * shut; F.browDownLeft = (F.browDownLeft || 0) + .05 * shut; F.browDownRight = (F.browDownRight || 0) + .05 * shut;
    for (let k = 0; k < 32; k++) say[k] = mouth * mix(M, a, b, f, k); const g = 57.3 * head, breath = Math.sin(t * 1.42);
    return { f: F, blink: shut, say, b: { nod: g * (p(0, 106) + .35 * p(0, 100)) + nod + .5 * noise(t * .5, 1), turn: g * (p(0, 107) + .30 * p(0, 101)) + 1.4 * noise(t * .31, 2), tilt: -g * (p(0, 108) + .35 * p(0, 102)) + tilt + .9 * noise(t * .27, 3), chest: .35 * breath + g * .25 * p(0, 100), shrug: .30 * breath } }; } }; }
// nobody speaks: a living face that waits or listens
export const idle = (T = 600, o = {}) => perform(Array.from({ length: Math.ceil(T * 25) }, () => arkit.rest), { feel: [[0, 'warm', .5]], ...o });
