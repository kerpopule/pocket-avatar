import { qm, qi, qr, qn, qs, qa, add, sub, len, mul, cross, unit, frame, lerp } from './rig.js';
import { body, PT } from './capture.js';
import { BONES, fromClip } from './anim.js';
const D = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ease = (dt, tau) => 1 - Math.exp(-dt / tau), near4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? b.map(x => -x) : b;

class Calm {
  constructor(slow, quick) { Object.assign(this, { slow, quick, x: null, d: null, t: 0 }); }
  put(v, t) { if (!this.x || t - this.t > .5) { this.x = [...v]; this.d = v.map(() => 0); this.t = t; return this.x; } const dt = Math.max(.004, t - this.t), k = f => { const r = 2 * Math.PI * f * dt; return r / (r + 1); }, a = k(1); this.t = t; for (let i = 0; i < v.length; i++) { this.d[i] += ((v[i] - this.x[i]) / dt - this.d[i]) * a; this.x[i] += (v[i] - this.x[i]) * k(this.slow + this.quick * Math.abs(this.d[i])); } return this.x; }
}

let SLOW = 1.8, QUICK = 2.5; export const tune = o => { if ('slow' in o) SLOW = o.slow; if ('quick' in o) QUICK = o.quick; };
const SIDES = [[1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32]], OTHER = Array.from({ length: 33 }, (_, i) => { for (const [a, b] of SIDES) { if (a === i) return b; if (b === i) return a; } return i; });
export const flipBody = f => ({ w: OTHER.map(j => [-f.w[j][0], f.w[j][1], f.w[j][2]]), i: OTHER.map(j => [1 - f.i[j][0], f.i[j][1], f.i[j][2]]), v: OTHER.map(j => f.v[j]) });
const swapName = n => n.replace(/Left|Right/, m => m === 'Left' ? 'Right' : 'Left'), SAME = new Set(['mouthLeft', 'mouthRight', 'jawLeft', 'jawRight']);

const TOP = { eyeBlink: .55, eyeWide: .35, eyeSquint: .85, eyeLook: .75, browDown: .55, browInnerUp: .7, browOuterUp: .6, noseSneer: .4, jawOpen: .75, jawForward: .4, jawLeft: .4, jawRight: .4, mouthClose: .4, mouthFunnel: .5, mouthPucker: .97, mouthLeft: .5, mouthRight: .5, mouthSmile: .7, mouthFrown: .4, mouthStretch: .5, mouthDimple: .5, mouthPress: .5, mouthLowerDown: .6, mouthUpperUp: .6, mouthRoll: .55, mouthShrug: .55, cheekPuff: .4, cheekSquint: .3 };
const FROM = { mouthPucker: .12, eyeSquint: .08, mouthRoll: .08, mouthShrug: .08, eyeBlink: .06, eyeLook: .04 }, KIND = Object.keys(TOP).sort((a, b) => b.length - a.length), kindOf = n => KIND.find(k => n.startsWith(k));
export function shapes(e, rest) {
  const o = {}; for (const n in e) { const k = kindOf(n); if (!k) continue; const r = Math.min(rest[n] || 0, TOP[k] * .75), f = r + (FROM[k] ?? .05); o[n] = clamp((e[n] - f) / Math.max(.15, TOP[k] - f), 0, 1); }
  { const [a, b] = ['eyeBlinkLeft', 'eyeBlinkRight'].map(n => Math.max(0, (e[n] || 0) - (rest[n] || 0))), w = ss((Math.abs(a - b) - .13) / .12) * (1 - ss((Math.min(a, b) - .22) / .15)), m = (o.eyeBlinkLeft + o.eyeBlinkRight) / 2, hi = Math.max(a, b), both = Math.max(m, Math.min(o.eyeBlinkLeft, o.eyeBlinkRight)); o.eyeBlinkLeft = both + (((a === hi ? clamp((a - .05) / .3, 0, 1) : 0)) - both) * w; o.eyeBlinkRight = both + (((b === hi ? clamp((b - .05) / .3, 0, 1) : 0)) - both) * w; }
  const down = Math.max(o.eyeLookDownLeft || 0, o.eyeLookDownRight || 0), shut = Math.min(o.eyeBlinkLeft, o.eyeBlinkRight);
  for (const S of ['Left', 'Right']) { const b = 'eyeBlink' + S; if (o[b] < .8) o[b] = Math.max(0, o[b] - .3 * down * (1 - o[b])); for (const w of ['Down', 'Up', 'In', 'Out']) o[`eyeLook${w}${S}`] *= 1 - ss(shut * 1.4); if (o[b] > .3) { o['eyeWide' + S] = 0; o['eyeSquint' + S] *= 1 - ss((o[b] - .3) / .4); } }
  for (const w of ['Down', 'Up']) { const m = ((o[`eyeLook${w}Left`] || 0) + (o[`eyeLook${w}Right`] || 0)) / 2; o[`eyeLook${w}Left`] = o[`eyeLook${w}Right`] = m; }
  { const r = ((o.eyeLookOutLeft || 0) + (o.eyeLookInRight || 0) - (o.eyeLookInLeft || 0) - (o.eyeLookOutRight || 0)) / 2; o.eyeLookOutLeft = o.eyeLookInRight = Math.max(0, r); o.eyeLookInLeft = o.eyeLookOutRight = Math.max(0, -r); }
  for (const [n, k] of [['browOuterUp', .5], ['browDown', .35], ['mouthSmile', .25]]) { const [a, b] = [o[n + 'Left'] || 0, o[n + 'Right'] || 0], m = Math.max(a, b); o[n + 'Left'] = a + (m - a) * k; o[n + 'Right'] = b + (m - b) * k; }
  { const sm = Math.max(o.mouthSmileLeft, o.mouthSmileRight), pu = o.mouthPucker || 0; for (const S of ['Left', 'Right']) o['mouthPress' + S] *= 1 - .8 * sm; o.mouthRollUpper *= 1 - pu; o.mouthRollLower *= 1 - pu; }
  for (const S of ['Left', 'Right']) { const sm = o['mouthSmile' + S] || 0, open = 1 - ss((o['eyeBlink' + S] || 0) / .5); o['cheekSquint' + S] = Math.max(o['cheekSquint' + S] || 0, .72 * sm); o['eyeSquint' + S] = Math.max(o['eyeSquint' + S] || 0, .18 * sm * open); }
  { const jaw = ss(((o.jawOpen || 0) - .45) / .4); if (o.mouthPucker) o.mouthPucker *= 1 - .75 * jaw; if (o.mouthFunnel) o.mouthFunnel *= 1 - .35 * jaw; }
  if (o.mouthClose) o.mouthClose = Math.min(o.mouthClose, o.jawOpen); return o;
}
const headOf = m => qn(frame([m[4], m[5], m[6]], [m[0], m[1], m[2]]));

const FG = ['index', 'middle', 'ring', 'pinky'], TIPS = ['thumb', ...FG], ang = (a, b) => Math.atan2(len(cross(a, b)), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
const OPEN = [12, 9, 7], SHUT = [68, 92, 52];
export function handOf(i, w, s) { const a = fingersOf(i, s), b = fingersOf(w, s); for (let f = 0; f < 12; f += 3) { const k = ss((a.v[f + 1] - .4) / .4); for (let j = f; j < f + 3; j++) a.v[j] += (Math.max(a.v[j], b.v[j]) - a.v[j]) * k; } return a; }
function fingersOf(p, s) {
  const d = unit(sub(p[9], p[0])), x = cross(d, sub(p[5], p[17])), n = unit(s === 'l' ? x : x.map(k => -k)), side = unit(cross(n, d)), v = [], dir = [], u = k => 5 + k * 4;
  for (let k = 0; k < 4; k++) { const a = u(k), B = [sub(p[a], p[0]), sub(p[a + 1], p[a]), sub(p[a + 2], p[a + 1]), sub(p[a + 3], p[a + 2])], m = unit(B[0]), b = unit(B[1]), up = b[0] * n[0] + b[1] * n[1] + b[2] * n[2], on = b[0] * m[0] + b[1] * m[1] + b[2] * m[2]; let k0 = Math.atan2(up, on); if (k0 < -2) k0 += 2 * Math.PI;
    v.push(...[k0, ang(B[1], B[2]), ang(B[2], B[3])].map((r, j) => clamp((r / D - OPEN[j]) / (SHUT[j] - OPEN[j]), j ? 0 : -.35, 1))); dir.push(Math.atan2(b[0] * side[0] + b[1] * side[1] + b[2] * side[2], Math.max(.2, on)) / D); }
  const palm = len(sub(p[9], p[0])) || .09, near = len(sub(p[4], lerp(p[9], p[13], .5))) / palm, bend = ang(sub(p[3], p[2]), sub(p[4], p[3])) / D; return { v, thumb: clamp(1.18 - near / .8 + clamp((bend - 25) / 200, 0, .2), -.5, 1), wide: [0, 2, 3].map(k => Math.abs(dir[k] - dir[1])) };
}

const LIMBS = 'lr'.split('').flatMap(s => [['hip', 'knee', 'ankle', ['heel', 'toe']], ['sh', 'el', 'wr', ['pinky', 'index', 'thumb']]].map(c => c.map(x => Array.isArray(x) ? x.map(y => PT[s][y]) : PT[s][x])));
export class Follow {
  constructor(app) { this.app = app; this.mirror = true; this.useFace = this.useBody = true; this.fw = this.bw = this.legs = 0; this.forget(); }
  forget() { this.lastF = this.lastB = -9; this.F = null; this.B = null; this.calmE = new Calm(3, 4); this.calmQ = new Calm(1.6, 1.8); this.calmW = new Calm(SLOW, QUICK); this.calmI = new Calm(SLOW, QUICK * 2); this.neutral(); this.newBody(); this.hands = { l: null, r: null }; this.fist = { l: { w: 0 }, r: { w: 0 } }; this.boxes = null; }
  newBody() { this.long = new Map(); this.arms = { l: 0, r: 0 }; this.legSeen = 0; this.lock = { l: null, r: null }; this.root = [0, 0]; this.floorY = null; this.fly = null; this.air = 0; this.mid = this.start = this.tall = this.hipY = this.rise = this.X = undefined; this.corr = { l: null, r: null }; this.size = null; }
  neutral() { this.rest0 = null; this.learn = { n: 0, e: {}, q: null, t0: null }; }
  get face() { return this.fw; } get body() { return this.bw; }
  gone(k, now) { const t = now - this['last' + k]; return this['miss' + k] || t > 3 ? t : 0; }
  state(now) { return { face: this.gone('F', now) < .5, body: this.gone('B', now) < .7, whole: this.legSeen > .5, learning: !this.rest0 }; }

  putFace(f, t) {
    this.missF = !f; if (!f) return; let q = headOf(f.m), e = f.e; if (this.mirror) { q = [q[0], -q[1], -q[2], q[3]]; e = Object.fromEntries(Object.entries(e).map(([n, v]) => [swapName(n), v])); } const fresh = t - this.lastF > .5; this.lastF = t; if (this.names === undefined) this.names = Object.keys(e);
    const L = this.learn; if (L) { L.t0 ??= t; if (t - L.t0 > .5 && Math.max(e.eyeBlinkLeft || 0, e.eyeBlinkRight || 0) < .5) { L.n++; for (const n in e) L.e[n] = (L.e[n] || 0) + e[n]; L.q = L.q ? qs(L.q, near4(L.q, q), 1 / L.n) : q; if (t - L.t0 > 1.1 && L.n > 5) { for (const n in L.e) L.e[n] /= L.n; const a = 2 * Math.acos(clamp(Math.abs(L.q[3]), 0, 1)); this.rest0 = { e: L.e, q: a > 28 * D ? qs([0, 0, 0, 1], near4([0, 0, 0, 1], L.q), 28 * D / a) : L.q }; this.learn = null; } } }
    if (!this.rest0) { this.F = { e: this.F?.e || {}, q: this.F?.q || [0, 0, 0, 1] }; return; }
    const s = shapes(e, this.rest0.e), v = this.calmE.put(this.names.map(n => s[n] || 0), t), o = {}; this.names.forEach((n, i) => { if (/^eyeBlink/.test(n)) o[n] = s[n]; else if (v[i] > .015) o[n] = v[i]; }); let h = qm(qi(this.rest0.q), q); if (this.q1 && !fresh) h = near4(this.q1, h); h = qn(this.calmQ.put(h, t)); this.q1 = h; this.F = { e: o, q: h };
  }

  handBoxes(now) { const b = this.boxes; return this.useBody && b && now - b.t < .35 && (b.l || b.r) ? b : null; }
  putHands(h, t) {
    if (!h) return; this.miss ??= { l: 0, r: 0 }; for (const s of 'lr') { const q = h[s], to = this.mirror ? s === 'l' ? 'r' : 'l' : s; if (!q) { this.miss[s]++; continue; } this.miss[s] %= 3; const big = .09 / (len(sub(q.i[9], q.i[0])) || 1), m = this.mirror ? -1 : 1, p = q.i.map(([x, y, z]) => [x * big * m, y * big, z * big]), H = this.hands[to] ??= { calm: new Calm(2.2, 3), turn: new Calm(1.8, 14), t: -9 }, f = handOf(p, q.w.map(([x, y, z]) => [x * m, y, z]), to), o = H.calm.put([...f.v, f.thumb, ...f.wide.map(x => x / 20)], t); H.v = o.slice(0, 13); H.wide = o.slice(13).map(x => x * 20); { const r = H.turn.put([...sub(p[5], p[0]), ...sub(p[17], p[0])], t); H.index = r.slice(0, 3); H.pinky = r.slice(3); } H.t = t; }
  }
  closing(P, s, dt, now, w) {
    const rig = this.app.rig, H = this.hands[s], A = this.fist[s], seen = this.boxes?.[this.mirror ? s === 'l' ? 'r' : 'l' : s], ok = H?.v && now - H.t < (seen ? 2 : .5); A.w = clamp(A.w + (ok ? dt / .15 : -dt / .4), 0, 1); if (!A.w || !H?.v) { A.v = null; return; } const k = ease(dt, .04); A.v = A.v ? A.v.map((x, i) => x + (H.v[i] - x) * k) : [...H.v]; A.wide = A.wide ? lerp(A.wide, H.wide, k) : [...H.wide];
    const v = A.v.slice(0, 12).map((u, i) => { const r = rig.curl[`${FG[Math.floor(i / 3)]}${i % 3 + 1}${s}`], full = rig.fist[Math.floor(i / 3) * 4 + i % 3] * D; return u > 0 ? r * (1 - u) + (r + full) * u - r * .7 * (1 - u) : r * .3 + u * .5; }), T = []; rig.fingers(T, s, [...v, A.v[12]]);
    [0, 2, 3].forEach((f, i) => { const j = rig.ix[`${FG[f]}_01_${s}`], out = -Math.sign(rig.close[FG[f] + s]), more = clamp(A.wide[i] - [7, 5, 12][i], -3, 14) * (1 - clamp(A.v[f * 3] * 1.6, 0, 1)) * (1 - clamp(A.v[f * 3 + 1], 0, 1)); T[j] = qm(qa([0, 0, 1], out * more * D), T[j]); });
    const m = ss(A.w) * w; for (const f of TIPS) for (let j = 1; j < 4; j++) { const i = rig.ix[`${f}_0${j}_${s}`]; if (T[i]) P[i] = qn(qs(P[i], near4(P[i], T[i]), m)); }
  }

  putBody(f, t, W, H) {
    const rig = this.app.rig; this.missB = !f; if (!f) this.boxes = null; if (!f || !rig?.G) return; const raw = f; if (this.mirror) f = flipBody(f); const { ix } = rig, gap = t - this.lastB; if (gap > 1.5) this.newBody(); const dt = clamp(gap, .01, .2); this.lastB = t;
    const seen = f.i.map(([x, y], k) => f.v[k] * (1 - ss((Math.max(-x, x - 1, -y, y - 1) + .01) / .05))); if (Math.max(seen[11], seen[12]) < .35) { this.lastB = t - gap; this.missB = true; return; }
    const flat = a => a.flat(), back = a => { const o = []; for (let k = 0; k < a.length; k += 3) o.push([a[k], a[k + 1], a[k + 2]]); return o; }; let w = back(this.calmW.put(flat(f.w), t)), px = back(this.calmI.put(flat(f.i.map(([x, y, z]) => [x * W / H, y, z])), t));
    const leg = Math.min(...['l', 'r'].map(s => Math.min(seen[PT[s].hip], seen[PT[s].knee], Math.max(seen[PT[s].ankle], seen[PT[s].toe])))), want = leg > (this.legSeen > .5 ? .3 : .5) ? 1 : 0; this.legSeen = clamp(this.legSeen + Math.sign(want - this.legSeen) * dt / .45, 0, 1); const g = ss(this.legSeen);
    const use = [11, 12, 23, 24, 25, 26, 27, 28, 13, 14].map(k => [k, seen[k] ** 2 + 1e-4]), tot = use.reduce((a, [, x]) => a + x, 0), cw = [0, 0], ci = [0, 0]; for (const [k, m] of use) for (const e of [0, 1]) { cw[e] += w[k][e] * m / tot; ci[e] += px[k][e] * m / tot; } let a = 0, b = 0; for (const [k, m] of use) for (const e of [0, 1]) { const x = (w[k][e] - cw[e]) * (e ? -1 : 1), y = px[k][e] - ci[e]; a += x * y * m; b += x * x * m; } let s0 = Math.max(.05, a / (b || 1));
    { const sh = Math.abs(w[11][0] - w[12][0]), hp = Math.abs(w[23][0] - w[24][0]), hv = Math.min(seen[23], seen[24]) > .5 ? 1 : 0, across = (Math.abs(px[11][0] - px[12][0]) + hv * Math.abs(px[23][0] - px[24][0])) / (sh + hv * hp || 1); if (sh > .2) s0 = Math.max(s0, Math.min(across, s0 * 1.35)); }
    this.size = this.size ? this.size + (s0 - this.size) * ease(dt, .15) : s0; const s = this.size;
    { const b = this.boxes = { t }, A = W / H, zoom = [1, .74, 1.3]; for (const k of 'lr') { const p = PT[k], at = j => [raw.i[j][0] * A, raw.i[j][1]], wr = at(p.wr), kn = lerp(at(p.index), at(p.pinky), .5), d = [kn[0] - wr[0], kn[1] - wr[1]], r = clamp(Math.max(.23 * s, 1.35 * Math.hypot(...d)), .03, .5) * zoom[(this.miss?.[k] || 0) % 3], x = wr[0] + d[0] * 1.1, y = wr[1] + d[1] * 1.1; b[k] = raw.v[p.wr] > .25 && x > -.4 * r && x < A + .4 * r && y > -.4 * r && y < 1 + .4 * r ? { x, y, r } : null; } }
    w = w.map((p, j) => { const T = (j > 28 ? .3 : 1) * ss((seen[j] - .2) / .4), x = (px[j][0] - ci[0]) / s + cw[0], y = -(px[j][1] - ci[1]) / s + cw[1]; return [p[0] + (x - p[0]) * T, p[1] + (y - p[1]) * T, p[2]]; });
    const facing = ((x, z) => x / Math.hypot(x, z || 1e-6))(w[11][0] - w[12][0], w[11][2] - w[12][2]);
    for (const [p, q, r, ends] of LIMBS) { const ok = Math.min(seen[p], seen[q], seen[r]) > .5, L = [[p, q], [q, r]].map(([x, y]) => { const l = len(sub(w[y], w[x])), S = this.long.get(y) || []; if (ok) { S.push(l); if (S.length > 90) S.shift(); this.long.set(y, S); } return S.length > 8 ? [...S].sort((x, y) => x - y)[Math.floor(S.length * .6)] : l; }), v = [sub(w[q], w[p]), sub(w[r], w[q])], z = v.map((d, i) => { const shin = p > 20 ? (i ? -.07 : .07) * facing : 0, dir = Math.sign(d[2] + shin) || 1, h = Math.sqrt(Math.max(0, L[i] ** 2 - d[0] ** 2 - d[1] ** 2)), k = (p > 20 ? .85 : .6) * (h < Math.abs(d[2]) ? 1 : ss((Math.abs(d[2] + shin) - .03) / .12)) * (ok ? 1 : 0); return d[2] + (dir * h - d[2]) * k; }), dz = w[p][2] + z[0] + z[1] - w[r][2]; w[q][2] = w[p][2] + z[0]; w[r][2] += dz; for (const e of ends) w[e][2] += dz; }
    for (const k of 'lr') { const h = this.hands[k], p = PT[k]; if (!h?.index || t - h.t > .3) continue; w[p.index] = add(w[p.wr], h.index); w[p.pinky] = add(w[p.wr], h.pinky); }
    const rest = this.rest(); this.sitting(w, seen, g); this.idle(w, seen, rest, dt);
    const keep = rig.corr, P = body(rig, { w, i: px, v: f.v }); rig.corr = this.corr; let off;
    rig.fk(P); rig.elbows(P); rig.fk(P); if (g > 0) off = this.walk(P, w, px, seen, s, dt, g); const mid = (px[11][0] + px[12][0]) / 2 / s;
    if (g < 1) {
      this.mid ??= mid; this.mid += (mid - this.mid) * ease(dt, 4); const o = add(rest.off, [clamp((mid - this.mid) * .45, -.09, .09), 0, 0]), T = o.map((x, k) => x + (k === 1 ? 0 : this.home?.[k] || 0)), feet = {}; off = off ? lerp(T, off, g) : T; rig.fk(P, off);
      for (const k of 'lr') { const F = ix['foot_' + k], b = ix['ball_' + k], h = add(rest.foot[k], [this.home?.[0] || 0, 0, this.home?.[2] || 0]); feet[k] = lerp(h, rig.wp[F], g); rig.wq[F] = qn(qs(rest.turn[k], near4(rest.turn[k], rig.wq[F]), g)); P[F] = rig.local(F, rig.wq[F]); P[b] = qs(rest.P[b], near4(rest.P[b], P[b]), g); rig.sub(P, F); } rig.plant(P, off, feet); }
    else this.home = [off[0] - rest.off[0], 0, off[2] - rest.off[2]];
    off = rig.floor(P, off, null); rig.solveArms(P, off, dt); this.corr = rig.corr; rig.corr = keep; rig.twists(P); this.B = { P: P.map(q => [...q]), off: [...off] };
  }
  rest() {
    const rig = this.app.rig, now = rig.J; if (this.restOf === rig && this.restJ === now && this.restN-- > 0) return this.restNow; const r = this.app.rest(), { ix } = rig; rig.fk(r.P, r.off); const at = n => [...rig.wp[ix[n]]], o = { P: r.P.map(q => [...q]), off: [...r.off], foot: {}, turn: {}, arm: {} };
    for (const s of 'lr') { o.foot[s] = at('foot_' + s); o.turn[s] = [...rig.wq[ix['foot_' + s]]]; o.arm[s] = [unit(sub(at('lowerarm_' + s), at('upperarm_' + s))), unit(sub(at('hand_' + s), at('lowerarm_' + s)))]; } this.restOf = rig; this.restJ = now; this.restN = 60; return this.restNow = o;
  }
  sitting(w, seen, g) {
    if (g >= 1) return; const S = lerp(w[11], w[12], .5), H = lerp(w[23], w[24], .5), sh = sub(w[11], w[12]), yaw = Math.atan2(-sh[2], Math.max(.05, sh[0])), roll = Math.atan2(sh[1], Math.hypot(sh[0], sh[2])), hv = Math.min(seen[23], seen[24]), up = unit(lerp([0, 1, 0], unit(sub(S, H)), .2 + .5 * ss((hv - .4) / .4))), u = qr(qa([0, 0, 1], clamp(roll, -.5, .5) * .5), up), h = qr(qa([0, 1, 0], clamp(yaw, -1.2, 1.2) * .35), [.1, 0, 0]), T = {}, C = add(S, u, -.5);
    T[23] = add(C, h); T[24] = sub(C, h); for (const s of 'lr') { const p = PT[s], a = T[p.hip]; T[p.knee] = add(a, [0, -.42, .02]); T[p.ankle] = add(a, [0, -.82, 0]); T[p.heel] = add(a, [0, -.88, -.05]); T[p.toe] = add(a, [0, -.88, .15]); } for (const k in T) w[k] = lerp(T[k], w[k], g);
  }
  idle(w, seen, rest, dt) {
    for (const s of 'lr') { const p = PT[s], A = this.arms[s] ||= { e: 0, w: 0 }, to = (k, x) => { A[k] += (ss((x - .25) / .3) - A[k]) * ease(dt, .16); return A[k]; }, ve = to('e', seen[p.el]), vw = to('w', Math.min(seen[p.wr], Math.max(seen[p.el], .5))), l1 = Math.max(.15, len(sub(w[p.el], w[p.sh]))), l2 = Math.max(.15, len(sub(w[p.wr], w[p.el]))), [a, b] = rest.arm[s], was = w[p.wr], now = unit(sub(w[p.wr], w[p.el])); if (seen[p.wr] > .5) A.dir = now;
      const e = lerp(add(w[p.sh], a, l1), w[p.el], Math.max(ve, vw * .8)), fore = sub(w[p.wr], w[p.el]); w[p.el] = e; const high = ve * ss((unit(sub(e, w[p.sh]))[1] + .6) / .45), off = unit(lerp(b, A.dir || now, high)); w[p.wr] = add(e, unit(lerp(off, unit(fore), vw)), l2); const d = sub(w[p.wr], was); for (const k of [p.pinky, p.index, p.thumb]) w[k] = add(w[k], d); }
  }
  walk(P, w, px, seen, s, dt, g) {
    const rig = this.app.rig, { ix, wp, wq, R, G } = rig, me = len(sub(rig.J[ix.thigh_l], rig.J[ix.foot_l])) / Math.max(.5, (['l', 'r'].reduce((a, k) => a + ((q => q?.length > 8 ? q[Math.floor(q.length / 2)] : .41)(this.long.get(PT[k].knee))) + ((q => q?.length > 8 ? q[Math.floor(q.length / 2)] : .41)(this.long.get(PT[k].ankle))), 0)) / 2);
    const zh = (w[23][2] + w[24][2]) / 2, under = ['l', 'r'].map(k => Math.max(...['heel', 'toe', 'ankle'].map(n => px[PT[k][n]][1] - .28 * s * (w[PT[k][n]][2] - zh)))) , lowest = Math.max(...under), near = under.map(y => 1 - ss(((lowest - y) / s - .05) / .1)); this.floorY ??= lowest;
    const hipY = (px[23][1] + px[24][1]) / 2; this.hipY ??= hipY; const rise = Math.min((this.floorY - lowest) / s * me, (this.hipY - hipY) / s * me), was = this.rise ?? rise; this.rise = rise; const speed = (rise - was) / dt; if (!this.fly && rise > .05 && speed > .5 && near[0] * near[1] > .35) this.fly = { t: 0 }; if (this.fly) { this.fly.t += dt; this.fly.still = Math.abs(speed) < .3 ? (this.fly.still || 0) + dt : 0; if (rise < .015 || this.fly.t > .9 || this.fly.still > .16) { if (rise > .015) { this.floorY = lowest; this.hipY = hipY; } this.fly = null; } }
    this.floorY += (lowest - this.floorY) * (.1 + .9 * near[0] * near[1]) * (lowest > this.floorY ? ease(dt, .06) : this.fly ? 0 : ease(dt, .5)); this.hipY += (hipY - this.hipY) * (this.fly ? 0 : ease(dt, hipY < this.hipY ? .35 : .7)); this.air = this.fly ? Math.min(.8, Math.max(0, rise)) : this.air * Math.exp(-dt / .05);
    const up = this.air > .02, y = ['l', 'r'].map(k => { const q = G['F' + k]; rig.place(q); return rig.lowest(q); }), other = Math.min(...['hand_l', 'hand_r'].map(n => wp[ix[n]][1] - .03), ...['calf_l', 'calf_r'].map(n => wp[ix[n]][1] - .05), wp[ix.pelvis][1] - .1), a = near[0] * near[1], both = (near[0] * y[0] + near[1] * y[1]) / (near[0] + near[1]), foot = Math.min(...y), low = Math.min(other, Math.abs(y[0] - y[1]) < .3 ? foot + (both - foot) * a * .7 : foot);
    const load = near.map(n => up ? 0 : ss((n - .3) / .5)), X = (px[23][0] + px[24][0]) / 2 / s * me, Z = -1.15 / s * me; let sx = 0, sz = 0, sw = 0; ['l', 'r'].forEach((k, e) => { const f = wp[ix['foot_' + k]], L = this.lock[k]; if (L && load[e] > .05) { sx += (L[0] - f[0]) * load[e]; sz += (L[2] - f[2]) * load[e]; sw += load[e]; } });
    if (sw > .05) this.root = [sx / sw, sz / sw]; else if (this.X !== undefined && up) this.root[0] += clamp(X - this.X, -.06, .06); this.X = X;
    { this.start ??= [X - this.root[0], Z - this.root[1]]; const one = 1 - load[0] * load[1], k = ease(dt, .6) * one, dx = (X - this.start[0] - this.root[0]) * k, dz = (Z - this.start[1] - this.root[1]) * k * .5; this.root[0] += dx; this.root[1] += dz; for (const f of 'lr') if (this.lock[f]) { this.lock[f][0] += dx; this.lock[f][2] += dz; } }
    const high = (lowest - hipY) / s * me; this.tall = this.tall === undefined ? high : this.tall + (high - this.tall) * ease(dt, high > this.tall ? .25 : 25); const sunk = Math.max(0, this.tall - high - .03) * a * (up ? 0 : 1), y0 = -low + this.air, off = [this.root[0], sunk ? Math.min(y0, y0 + (this.restNow.off[1] - sunk - y0) * ss(sunk / .06)) : y0, this.root[1]]; rig.fk(P, off);
    ['l', 'r'].forEach((k, e) => { const F = ix['foot_' + k], f = wp[F]; if (load[e] < .05) { this.lock[k] = null; return; } const L = this.lock[k] ??= [...f], d = Math.hypot(f[0] - L[0], f[2] - L[2]); if (d > .03) { const m = ease(dt, d > .12 ? .06 : .3); L[0] += (f[0] - L[0]) * m; L[2] += (f[2] - L[2]) * m; } });
    ['l', 'r'].forEach((k, e) => { const m = ss(load[e]); if (m < .02) return; const F = ix['foot_' + k], q = wq[F], z = qr(qm(q, qi(R[F])), [0, 0, 1]), u = qr(qm(q, qi(R[F])), [0, 1, 0]), pitch = Math.asin(clamp(z[1], -1, 1)), flat = Math.hypot(z[0], z[2]) > .3 ? qn(qm(frame([0, 1, 0], cross([0, 1, 0], unit([z[0], 0, z[2]]))), R[F])) : q, c = m * (1 - ss((-pitch / D - 22) / 22)) * (u[1] > .2 ? 1 : 0); wq[F] = qn(qs(q, near4(q, flat), c)); P[F] = rig.local(F, wq[F]); rig.sub(P, F); const gr = G['F' + k]; rig.place(gr); const l = rig.lowest(gr), L = this.lock[k] || wp[F]; rig.reach(P, 'thigh_' + k, 'calf_' + k, 'foot_' + k, lerp(wp[F], [L[0], wp[F][1] - l, L[2]], m)); rig.fk(P, off); }); return off;
  }

  pose(P, off, dt, now) {
    const rig = this.app.rig, ok = this.useBody && this.B; this.bw = clamp(this.bw + (ok ? dt : -dt) / .5, 0, 1); if (!this.bw) this.S = null;
    if (this.bw && (this.B || this.S)) { const lost = this.gone('B', now) > .7, r = lost ? this.rest() : null, to = r ? { P: r.P, off: add(r.off, [this.home?.[0] || 0, 0, this.home?.[2] || 0]) } : this.B; if (to) { if (!this.S || this.S.P.length !== to.P.length) this.S = { P: to.P.map(q => [...q]), off: [...to.off] }; const k = ease(dt, lost ? .3 : .045); this.S.P = this.S.P.map((q, i) => qn(qs(q, near4(q, to.P[i]), k))); this.S.off = lerp(this.S.off, to.off, ease(dt, lost ? .3 : .04)); }
      const w = ss(this.bw); for (let i = 0; i < P.length; i++) P[i] = w >= 1 ? [...this.S.P[i]] : qn(qs(P[i], near4(P[i], this.S.P[i]), w)); off = lerp(off, this.S.off, w); for (const s of 'lr') this.closing(P, s, dt, now, w); }
    const face = this.useFace && this.rest0 && this.gone('F', now) < .4; this.fw = clamp(this.fw + (face ? dt / .25 : -dt / .5), 0, 1);
    if (this.fw && this.F?.q) {
      this.H = this.H ? qn(qs(this.H, near4(this.H, this.F.q), ease(dt, .04))) : this.F.q; const { ix, wq, R } = rig, f = ss(this.fw), w = ss(this.bw); rig.fk(P, off); const W = n => qm(wq[ix[n]], qi(R[ix[n]])), chest = W('spine_05'), h = W('head'), on = qm(h, this.H); let to = qn(qs(on, near4(on, this.H), w)); const rel = qm(qi(chest), to), a = 2 * Math.acos(clamp(Math.abs(rel[3]), 0, 1)); if (a > 72 * D) to = qs(chest, near4(chest, to), 72 * D / a); const full = qn(qs(h, near4(h, to), f)), base = ['neck_01', 'neck_02'].map(n => [n, W(n)]); for (const [n, b] of [...base, ['head', h]]) { const k = n === 'head' ? 1 : n === 'neck_02' ? .6 : .3, q = n === 'head' ? full : qn(qs(b, near4(b, qn(qs(chest, near4(chest, full), k))), f)), i = ix[n]; rig.fk(P, off); rig.setWorld(P, i, qm(q, R[i])); } rig.fk(P, off); }
    else this.H = null;
    return off;
  }
  shapes(dt) {
    if (!this.fw || !this.F) { this.E = null; return null; } const E = this.E ??= {}, to = this.F.e, k = ease(dt, .035), q = ease(dt, .016), f = ss(this.fw), o = {}; for (const n of new Set([...Object.keys(E), ...Object.keys(to)])) { E[n] = (E[n] || 0) + ((to[n] || 0) - (E[n] || 0)) * (/Blink/.test(n) ? q : k); if (E[n] < .002 && !to[n]) delete E[n]; else o[n] = E[n] * f; } return o;
  }
}

export function thin(T, tol = .035) { const keep = new Set([0, T.length - 1]), go = (a, b) => { let m = 0, at = -1; for (let i = a + 1; i < b; i++) { const u = (T[i][0] - T[a][0]) / (T[b][0] - T[a][0] || 1), d = Math.abs(T[i][1] - T[a][1] - (T[b][1] - T[a][1]) * u); if (d > m) { m = d; at = i; } } if (m > tol) { keep.add(at); go(a, at); go(at, b); } }; if (T.length > 2) go(0, T.length - 1); return [...keep].sort((a, b) => a - b).map(i => T[i]); }
export class Recorder {
  constructor(rig) { this.rig = rig; this.S = BONES.map(b => rig.ix[b]).filter(i => i !== undefined); this.R = []; this.t = 0; }
  add(t, P, off, e) { this.t0 ??= t; this.t = t - this.t0; const l = this.R.at(-1); if (l && this.t - l.t < 1 / 32) return; this.R.push({ t: this.t, q: this.S.map(i => [...P[i]]), off: [...off], e }); }
  async make(name, say = () => { }) {
    const R = this.R, t0 = R[0].t, dur = Math.round((R.at(-1).t - t0) * 30) / 30, n = Math.max(2, Math.round(dur * 30)), F = []; for (let i = 0, k = 0; i <= n; i++) { const t = t0 + i / 30; while (k < R.length - 2 && R[k + 1].t < t) k++; const a = R[k], b = R[Math.min(k + 1, R.length - 1)], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0; F.push({ q: a.q.map((q, j) => qn(qs(q, near4(q, b.q[j]), u))), off: lerp(a.off, b.off, u), e: [a.e || {}, b.e || {}, u] }); }
    const at = t => { const x = clamp(t * 30, 0, n), i = Math.min(n - 1, Math.floor(x)), u = x - i, P = Array.from({ length: this.rig.n }, () => [0, 0, 0, 1]); this.S.forEach((b, j) => P[b] = qs(F[i].q[j], near4(F[i].q[j], F[i + 1].q[j]), u)); return { P, off: lerp(F[i].off, F[i + 1].off, u) }; };
    let A = null; const part = 4; for (let s = 0; s < dur - .01; s += part) { let d = Math.min(part, dur - s); if (dur - s - d < .5) d = dur - s; const a = await fromClip(this.rig, { name, dur: d, loop: false }, t => at(s + t), { name, floor: false }, u => say((s + u * d) / dur)); if (!A) A = a; else { const move = T => T.slice(1).map(k => [Math.round((k[0] + s) * 1e4) / 1e4, ...k.slice(1)]); A.off.push(...move(a.off)); for (const b in a.q) A.q[b].push(...move(a.q[b])); } if (s + d >= dur - .01) break; } A.dur = Math.round(dur * 1e4) / 1e4;
    const names = new Set(F.flatMap(f => [...Object.keys(f.e[0]), ...Object.keys(f.e[1])])); for (const m of names) { const T = F.map((f, i) => [Math.round(i / 30 * 1e4) / 1e4, Math.round(((f.e[0][m] || 0) + ((f.e[1][m] || 0) - (f.e[0][m] || 0)) * f.e[2]) * 1e3) / 1e3]); if (Math.max(...T.map(k => k[1])) < .05) continue; A.e[m] = thin(T, /Blink/.test(m) ? .05 : .04); } return A;
  }
}
