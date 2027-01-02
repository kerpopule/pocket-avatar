import { qm, qi, qr, qn, qs, qa, add, sub, dot, len, mul, cross, unit, qft, frame, lerp, twistOf } from './rig.js';
import { swivel } from './feet.js';
const D = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const PT = { l: { ear: 7, eye: 2, sh: 11, el: 13, wr: 15, pinky: 17, index: 19, thumb: 21, hip: 23, knee: 25, ankle: 27, heel: 29, toe: 31 }, r: { ear: 8, eye: 5, sh: 12, el: 14, wr: 16, pinky: 18, index: 20, thumb: 22, hip: 24, knee: 26, ankle: 28, heel: 30, toe: 32 } };
export const LINES = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32], [15, 19], [16, 20]];

let ready = null; const base = new URL('./see/', import.meta.url).href;
export function reader(load) {
  return ready ??= (async () => {
    const [{ PoseLandmarker }, see, wasm, model] = await Promise.all([import('./see/vision.js'), import('./see/see.js'), load(base + 'see.wasm'), load(base + 'body.json')]);
    const s = JSON.parse(new TextDecoder().decode(model)).data, b = atob(s), m = new Uint8Array(b.length); for (let i = 0; i < m.length; i++) m[i] = b.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })), make = mode => (self.ModuleFactory = see.default, PoseLandmarker.createFromOptions({ wasmLoaderPath: '', wasmBinaryPath: url }, { baseOptions: { modelAssetBuffer: m.slice(), delegate: 'CPU' }, runningMode: mode, numPoses: 1 }));
    return { make };
  })().catch(e => { ready = null; throw e; });
}
export const points = (r, t, W, H) => r.worldLandmarks?.[0] ? { t, w: r.worldLandmarks[0].map(p => [p.x, -p.y, -p.z]), i: r.landmarks[0].map(p => [p.x * W, p.y * H, p.z * W]), v: r.landmarks[0].map(p => p.visibility ?? 1) } : null;

export async function taker(load) {
  const { make } = await reader(load), film = await make('VIDEO'), still = await make('IMAGE'), turned = document.createElement('canvas'), g = turned.getContext('2d', { willReadFrequently: true }), all = []; let last = -1;
  const from = (img, W, H, t, a) => { const swap = a % 2, w = swap ? H : W, h = swap ? W : H; if (turned.width !== w || turned.height !== h) { turned.width = w; turned.height = h; } g.setTransform(1, 0, 0, 1, w / 2, h / 2); g.rotate(a * Math.PI / 2); g.drawImage(img, -W / 2, -H / 2, W, H); g.setTransform(1, 0, 0, 1, 0, 0); const f = points(still.detect(turned), t, w, h); if (!f || !a) return f; const back = (x, y) => a === 1 ? [y, -x] : a === 2 ? [-x, -y] : [-y, x]; return { ...f, i: f.i.map(([x, y, z]) => { const q = back(x - w / 2, y - h / 2); return [q[0] + W / 2, q[1] + H / 2, z]; }), w: f.w.map(([x, y, z]) => { const q = back(x, -y); return [q[0], -q[1], z]; }) }; };
  return {
    all, close() { film.close(); still.close(); },
    read(img, W, H, t) { const ms = Math.max(last + 1, Math.round(t * 1000)); last = ms; const f = points(film.detectForVideo(img, ms), t, W, H), was = all.at(-1)?.at(0), tilt = f ? upright(f) : -1, far = f && was ? apart(f, was) : 0; const L = f ? [f] : []; if (!f || tilt < .75 || far > .28) for (let a = 0; a < 4; a++) { const q = from(img, W, H, t, a); if (q) L.push(q); } all.push(L); return f || L[0] || null; },
    one(img, W, H) { let best = null, top = -9; for (let a = 0; a < 4; a++) { const f = from(img, W, H, 0, a); if (!f) continue; const v = sure(f) + (a ? 0 : .03); if (v > top) { top = v; best = f; } if (!a && sure(f) > .9 && upright(f) > .6) break; } return best; },
    path() { return path(all); },
  };
}
const KEY = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28], sure = f => KEY.reduce((s, k) => s + f.v[k], 0) / KEY.length;
const upright = f => { const x = (f.i[11][0] + f.i[12][0] - f.i[23][0] - f.i[24][0]) / 2, y = (f.i[23][1] + f.i[24][1] - f.i[11][1] - f.i[12][1]) / 2; return y / (Math.hypot(x, y) || 1); };
const size = f => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const k of KEY) { a = Math.min(a, f.i[k][0]); b = Math.max(b, f.i[k][0]); c = Math.min(c, f.i[k][1]); d = Math.max(d, f.i[k][1]); } return Math.max(20, Math.hypot(b - a, d - c)); };
const apart = (a, b) => { const s = Math.max(size(a), size(b)); let e = 0; for (const k of KEY) e += Math.hypot(a.i[k][0] - b.i[k][0], a.i[k][1] - b.i[k][1]) / s + .25 * Math.hypot(a.w[k][0] - b.w[k][0], a.w[k][1] - b.w[k][1], a.w[k][2] - b.w[k][2]); return e / KEY.length; };
export function path(all) {
  const N = all.map(L => [...L.map(f => ({ f, c: .5 * (1 - sure(f)) })), { f: null, c: .42 }]); let prev = null;
  for (const L of N) { for (const x of L) { x.f ??= null; if (!prev) { x.s = x.c; x.last = x.f; x.gap = 0; continue; } let best = 1e9; for (const y of prev) { const d = x.f && y.last ? apart(x.f, y.last) / (1 + .5 * y.gap) : 0, v = y.s + d * 1.6; if (v < best) { best = v; x.from = y; } } x.s = best + x.c; x.last = x.f || x.from.last; x.gap = x.f ? 0 : x.from.gap + 1; } prev = L; }
  let x = prev?.reduce((a, b) => a.s < b.s ? a : b); const out = []; while (x) { out.unshift(x.f); x = x.from; } return out;
}

export function clean(F, fps, soft = SOFT) {
  const ok = F.filter(Boolean); if (!ok.length) return []; const t0 = ok[0].t, n = Math.max(1, Math.round((ok.at(-1).t - t0) * fps) + 1), out = [];
  for (let i = 0, k = 0; i < n; i++) { const t = t0 + i / fps; while (k < ok.length - 2 && ok[k + 1].t < t) k++; const a = ok[k], b = ok[Math.min(k + 1, ok.length - 1)], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0, mix = (x, y) => x.map((p, j) => p.map((q, e) => q + (y[j][e] - q) * u)); out.push({ t: i / fps, w: mix(a.w, b.w), i: mix(a.i, b.i), v: a.v.map((q, j) => q + (b.v[j] - q) * u) }); }
  if (n < 5) return out;
  const run = (get, dims, sig) => { const N = 33, R = Math.ceil(sig * 2.6), med = Array.from({ length: n }, () => null); for (let i = 0; i < n; i++) med[i] = get(out[i]).map((p, j) => p.map((q, e) => { const s = [-2, -1, 0, 1, 2].map(k => get(out[clamp(i + k, 0, n - 1)])[j][e]).sort((x, y) => x - y); return clamp(q, s[1], s[3]); })); const res = []; for (let i = 0; i < n; i++) { const o = Array.from({ length: N }, () => new Array(dims).fill(0)); let W = 0; for (let k = -R; k <= R; k++) { const a = Math.exp(-k * k / (2 * sig * sig)); W += a; const m = i + k; for (let j = 0; j < N; j++) for (let e = 0; e < dims; e++) { const q = m < 0 ? 2 * med[0][j][e] - med[Math.min(n - 1, -m)][j][e] : m >= n ? 2 * med[n - 1][j][e] - med[Math.max(0, 2 * n - 2 - m)][j][e] : med[m][j][e]; o[j][e] += q * a; } } res.push(o.map(p => p.map(q => q / W))); } return res; };
  const w = run(f => f.w, 3, .045 * fps * soft), px = run(f => f.i, 2, .045 * fps * soft), size = mean(out.map(f => scaleOf(f).s)), res = out.map((f, i) => ({ ...f, w: w[i].map(p => [...p]), i: px[i].map(p => [...p]) }));
  const steady = steadily(out, fps);
  for (let j = 0; j < 33; j++) { const v = out.map(f => f.v[j]), wob = shaking(out.map(f => [f.i[j][0] / size, f.i[j][1] / size, f.w[j][2] * .5]), fps), at = i => { const f = res[clamp(i, 0, n - 1)]; return [f.i[j][0] / size, f.i[j][1] / size]; }, fast = smooth(out.map((_, i) => Math.hypot(...sub2(at(i + 1), at(i - 1))) / 2), .08 * fps), k = smooth(wob.map((x, i) => Math.max(ss((x - .009 - .3 * fast[i]) / .02), .8 * ss((.55 - v[i]) / .35)) * steady[i]), .07 * fps).map((x, i) => x * steady[i]); if (Math.max(...k) < .02) continue;
    for (const [src, to, dims] of [[f => f.w[j], (i, q) => res[i].w[j] = q, 3], [f => f.i[j], (i, q) => res[i].i[j] = q, 2]]) { const raw = out.map(src), cap = dims === 3 ? .05 : .05 * size, slow = curve(raw, v, .1 * fps, cap); slow.forEach((q, i) => { if (k[i] > .01) to(i, lerpN(src(res[i]), q, k[i])); }); } }
  return res;
}
const steadily = (F, fps) => { const up = F.map(f => ss((upright(f) - .35) / .35)), near = Math.round(.7 * fps); return smooth(up.map((_, i) => Math.min(...up.slice(Math.max(0, i - near), i + near + 1))), .08 * fps); };
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], mean = a => a.reduce((s, x) => s + x, 0) / a.length, lerpN = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function shaking(P, fps) { const n = P.length, D3 = P.map((_, i) => { const at = k => P[clamp(i + k, 0, n - 1)]; let s = 0; for (let e = 0; e < P[0].length; e++) s += (at(2)[e] - 3 * at(1)[e] + 3 * at(0)[e] - at(-1)[e]) ** 2; return s / 20; }); return smooth(D3, .1 * fps).map(Math.sqrt); }
function curve(P, v, sig, cap) {
  const n = P.length, R = Math.ceil(sig * 2.4), d = P[0].length; let out = P; for (let it = 0; it < 3; it++) { const was = out; out = P.map((_, i) => { const S = new Float64Array(5), B = Array.from({ length: d }, () => [0, 0, 0]); for (let k = -R; k <= R; k++) { const m = i + k; if (m < 0 || m >= n) continue; let e2 = 0; if (it) for (let e = 0; e < d; e++) e2 += (P[m][e] - was[m][e]) ** 2; const x = k / sig, g = Math.exp(-x * x / 2) * (.08 + v[m] ** 2) / (1 + e2 / (cap * cap)) ** 2; let q = g; for (let r = 0; r < 5; r++) { S[r] += q; if (r < 3) for (let e = 0; e < d; e++) B[e][r] += q * P[m][e]; q *= x; } }
      const r = S[0] * .02; S[2] += r; S[4] += r; const [a, b, c, u, w] = S, A0 = c * w - u * u, A1 = c * u - b * w, A2 = b * u - c * c, det = a * A0 + b * A1 + c * A2; return B.map((y, e) => Math.abs(det) > 1e-9 ? (y[0] * A0 + y[1] * A1 + y[2] * A2) / det : P[i][e]); }); }
  return out;
}
const smooth = (a, sig) => { const n = a.length, R = Math.ceil(sig * 2.6); return a.map((_, i) => { let s = 0, W = 0; for (let k = -R; k <= R; k++) { const g = Math.exp(-k * k / (2 * sig * sig)); s += a[clamp(i + k, 0, n - 1)] * g; W += g; } return s / W; }); };

const mid = (a, b) => lerp(a, b, .5);
export function body(rig, f, prev = null) {
  const { J, ix, R, wq } = rig, P = Array.from({ length: rig.n }, () => [0, 0, 0, 1]), w = f.w, set = (n, q) => { const i = ix[n]; rig.setWorld(P, i, q); rig.sub(P, i); };
  const j = n => J[ix[n]], hipR = sub(j('thigh_l'), j('thigh_r')), shR = sub(j('upperarm_l'), j('upperarm_r')), upR = sub(mid(j('upperarm_l'), j('upperarm_r')), mid(j('thigh_l'), j('thigh_r'))); rig.fk(P);
  const hip = sub(w[23], w[24]), sh = sub(w[11], w[12]), up = sub(mid(w[11], w[12]), mid(w[23], w[24])), turn = (y, x, y0, x0) => qn(qm(frame(y, x), qi(frame(y0, x0))));
  const Dp = turn(up, hip, upR, hipR), Dc = turn(up, sh, upR, shR); set('pelvis', qm(Dp, R[ix.pelvis])); for (let k = 1; k <= 5; k++) set('spine_0' + k, qm(qs(Dp, Dc, k / 5), R[ix['spine_0' + k]]));
  {
    const e = sub(w[7], w[8]), fw = sub(lerp(mid(w[2], w[5]), w[0], .5), mid(w[7], w[8])), x = unit(e), z = unit(add(fw, x, -dot(fw, x))), y = cross(z, x), Dh = qn(qm(frame(y, x), qa([1, 0, 0], HEAD))), rel = qm(qi(Dc), Dh), a = 2 * Math.acos(clamp(Math.abs(rel[3]), 0, 1)), D2 = a > 75 * D ? qs(Dc, Dh, 75 * D / a) : Dh; for (const [n, k] of [['neck_01', .3], ['neck_02', .6], ['head', 1]]) set(n, qm(qs(Dc, D2, k), R[ix[n]])); }
  for (const s of 'lr') { const p = PT[s], g = s === 'l' ? 1 : -1;
    { const A = ix['upperarm_' + s], B = ix['lowerarm_' + s], H = ix['hand_' + s], swing = (i, n, d) => qn(qm(qft(unit(qr(qm(wq[i], qi(R[i])), sub(j(n), J[i]))), unit(d)), wq[i])); const u = sub(w[p.el], w[p.sh]), l = sub(w[p.wr], w[p.el]);
      set('upperarm_' + s, swing(A, 'lowerarm_' + s, u)); rig.girdle(P, s); rig.sub(P, ix['clavicle_' + s]); set('upperarm_' + s, swing(A, 'lowerarm_' + s, u)); set('lowerarm_' + s, swing(B, 'hand_' + s, l));
      const kn = mid(w[p.index], w[p.pinky]), d = sub(kn, w[p.wr]), across = sub(w[p.index], w[p.pinky]), k0 = mid(rig.knuckle('index', s), rig.knuckle('pinky', s)), d0 = sub(k0, J[H]), a0 = sub(rig.knuckle('index', s), rig.knuckle('pinky', s)), straight = wq[H], palm = qn(qm(turn(d, across, d0, a0), R[H])), sure = ss((len(cross(unit(d), across)) - .012) / .03) * ss((f.v[p.wr] - .3) / .4); wq[H] = qn(qs(straight, palm, .8 * sure)); P[H] = rig.local(H, wq[H]); }
    { const A = ix['thigh_' + s], B = ix['calf_' + s], F = ix['foot_' + s], swing = (i, n, d) => qn(qm(qft(unit(qr(qm(wq[i], qi(R[i])), sub(j(n), J[i]))), unit(d)), wq[i])); const th = sub(w[p.knee], w[p.hip]); set('thigh_' + s, swing(A, 'calf_' + s, add(th, qr(Dp, [0, 0, 1]), HIP * len(th)))); set('calf_' + s, swing(B, 'foot_' + s, sub(w[p.ankle], w[p.knee]))); rig.hinge(P, s, 'leg'); rig.sub(P, B);
      const t = sub(w[p.toe], w[p.heel]), shin = sub(w[p.knee], w[p.ankle]), t0 = sub(j('ball_' + s), J[F]), Q = frame([0, 1, 0], [1, 0, 0]); t0[1] = 0; const b0 = basis(t0, sub(j('calf_' + s), J[F])), b1 = basis(t, shin); let q = qn(qm(qm(b1, qi(b0)), R[F])); q = ankle(rig, F, B, q); wq[F] = q; P[F] = rig.local(F, q); rig.sub(P, F); } }
  for (const s of 'lr') rig.hand(P, s, [.1, .13, .17, .2, .15]);
  return P;
}
const basis = (z, y) => { const f = unit(z), x = unit(cross(y, f)); return frame(cross(f, x), x); };
function ankle(rig, F, B, q) { const rest = qm(rig.wq[B], rig.L[F]), r = qm(qi(rest), q), a = 2 * Math.acos(clamp(Math.abs(r[3]), 0, 1)), m = 48 * D; return a > m ? qn(qs(rest, q, (m + .25 * (Math.min(a, 1.6) - m)) / a)) : q; }
const TILT = 21 * D, TWIST = 18 * D, soften = (x, m, r) => { const y = Math.abs(x); return y < m ? x : Math.sign(x) * (m + r * Math.tanh((y - m) / r)); };
function legs(rig, res, load, fps) {
  const { ix, R, wq, wp } = rig, still = (a) => res.length > 4 ? smooth(a, .05 * fps) : a, at = (i, s) => { const r = res[i], F = ix['foot_' + s], B = ix['calf_' + s]; rig.fk(r.P, r.off); const W = qm(wq[F], qi(R[F])); return { P: r.P, F, B, A: ix['thigh_' + s], a: unit(sub(wp[B], wp[F])), x: qr(W, [1, 0, 0]), z: qr(W, [0, 0, 1]), k: qr(qm(wq[B], qi(R[B])), [0, 0, 1]) }; }, foot = (o, q) => { rig.setWorld(o.P, o.F, qn(qm(q, wq[o.F]))); };
  for (const [e, s] of [[0, 'l'], [1, 'r']]) { const N = res.map((_, i) => i);
    still(N.map(i => { const { a, x } = at(i, s), g = dot(a, x), L = Math.sign(g) * Math.sin(TILT), A = a[0] * x[0] + a[2] * x[2], E = a[0] * x[2] - a[2] * x[0], c = a[1] * x[1], h = Math.hypot(A, E); if (Math.abs(g) <= Math.abs(L) || h < .05) return 0; const m = Math.atan2(E, A), b = Math.acos(clamp((L - c) / h, -1, 1)), t = [m + b, m - b].map(v => Math.atan2(Math.sin(v), Math.cos(v))).sort((p, q) => Math.abs(p) - Math.abs(q))[0]; return soften(t, 20 * D, 16 * D) * ss(load[i][e]) * (1 - ss((Math.abs(t) - 1.3) / .5)); })).forEach((v, i) => { if (Math.abs(v) > 1e-4) foot(at(i, s), qa([0, 1, 0], v)); });
    still(N.map(i => { const o = at(i, s); return swivel(wp[o.A], wp[o.F], o.k, o.z); })).forEach((v, i) => { if (Math.abs(v) < 1e-4) return; const o = at(i, s), W = wq[o.F], q = qa(sub(wp[o.F], wp[o.A]), v), a = qm(q, wq[o.A]), b = qm(q, wq[o.B]); rig.setWorld(o.P, o.A, a); rig.setWorld(o.P, o.B, b); rig.setWorld(o.P, o.F, W); });
    for (const k of [0, 1]) still(N.map(i => { const o = at(i, s), l = rig.L[o.F], t = k ? Math.asin(clamp(dot(o.a, o.x), -1, 1)) : twistOf(qm(qm(l, o.P[o.F]), qi(l))); return k ? t - soften(t, TILT + 2 * D * ss(load[i][e]), 5 * D) : t - soften(t, TWIST * .7, TWIST * .45); })).forEach((v, i) => { if (Math.abs(v) < 1e-4) return; const o = at(i, s); foot(o, k ? qa(o.z, -v) : qa(lerp(mul(o.a, -1), [0, -1, 0], ss(load[i][e])), -v)); });
    for (const i of N) rig.sub(res[i].P, ix['foot_' + s]);
  }
}
let SOFT = .7, HEAD = 0, HIP = .2; export const tune = o => { if ('head' in o) HEAD = o.head; if ('soft' in o) SOFT = o.soft; if ('hip' in o) HIP = o.hip; if ('depth' in o) DEPTH = o.depth; if ('trust' in o) TRUST = o.trust; };

const scaleOf = f => { let a = 0, b = 0; const use = [11, 12, 23, 24, 25, 26, 27, 28, 13, 14], cw = [0, 0], ci = [0, 0]; for (const k of use) for (let e = 0; e < 2; e++) { cw[e] += f.w[k][e] / use.length; ci[e] += f.i[k][e] / use.length; } for (const k of use) for (let e = 0; e < 2; e++) { const g = e ? -1 : 1, x = (f.w[k][e] - cw[e]) * g, y = f.i[k][e] - ci[e]; a += x * y; b += x * x; } return { s: Math.max(1, a / (b || 1)), x: ci[0], y: ci[1], cw }; };
let TRUST = 1, DEPTH = .6;

export async function solve(rig, F, { fps = 30, stay = false, say = () => { }, size = [1280, 720] } = {}) {
  const n = F.length, { ix } = rig, out = [], low = [], foot = [], leg = len(sub(rig.J[ix.thigh_l], rig.J[ix.calf_l])) + len(sub(rig.J[ix.calf_l], rig.J[ix.foot_l]));
  const lowest = () => { let y = 9; for (const g of [rig.G.T, rig.G.Ul, rig.G.Ur, rig.G.Ll, rig.G.Lr]) { rig.place(g); y = Math.min(y, rig.lowest(g)); } const f = [rig.G.Fl, rig.G.Fr].map(g => { rig.place(g); return rig.lowest(g); }); return [Math.min(y, ...f), ...f, y]; };
  F = F.map(f => { const c = scaleOf(f); return { ...f, w: f.w.map((p, j) => { const T = j > 28 ? TRUST * .3 : TRUST, x = (f.i[j][0] - c.x) / c.s + c.cw[0], y = -(f.i[j][1] - c.y) / c.s + c.cw[1]; return [p[0] + (x - p[0]) * T, p[1] + (y - p[1]) * T, p[2]]; }) }; });
  const chains = 'lr'.split('').flatMap(s => [['hip', 'knee', 'ankle', ['heel', 'toe']], ['sh', 'el', 'wr', ['pinky', 'index', 'thumb']]].map(c => c.map(x => Array.isArray(x) ? x.map(y => PT[s][y]) : PT[s][x])));
  for (const [a, b, c, ends] of chains) { const L = [[a, b], [b, c]].map(([x, y]) => { const l = F.map(f => len(sub(f.w[y], f.w[x]))).sort((p, q) => p - q); return l[Math.floor(l.length * .6)]; }); for (const f of F) { const v = [sub(f.w[b], f.w[a]), sub(f.w[c], f.w[b])], q = v.map((d, i) => { const z = Math.sqrt(Math.max(0, L[i] ** 2 - d[0] ** 2 - d[1] ** 2)), k = DEPTH * (z < Math.abs(d[2]) ? 1 : ss((Math.abs(d[2]) - .03) / .12)); return d[2] + (Math.sign(d[2]) * z - d[2]) * k; }), dz = f.w[a][2] + q[0] + q[1] - f.w[c][2]; f.w[b][2] = f.w[a][2] + q[0]; f.w[c][2] += dz; for (const e of ends) f.w[e][2] += dz; } }
  for (let i = 0; i < n; i++) { const P = body(rig, F[i]); out.push(P); if (i % 6 === 5) { say(i / n * .8); await new Promise(r => setTimeout(r)); } }
  for (let j = 0; j < rig.n; j++) for (let i = 1; i < n; i++) { const a = out[i - 1][j], b = out[i][j]; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) out[i][j] = b.map(x => -x); }
  if (n > 4) { const sg = .03 * fps, R = Math.ceil(sg * 2.6), src = out.map(P => P.map(q => q)); for (let i = 0; i < n; i++) for (let j = 0; j < rig.n; j++) { const o = [0, 0, 0, 0]; for (let k = -R; k <= R; k++) { const g = Math.exp(-k * k / (2 * sg * sg)), q = src[clamp(i + k, 0, n - 1)][j]; for (let e = 0; e < 4; e++) o[e] += q[e] * g; } out[i][j] = qn(o); } }
  if (n > 8) { const steady = steadily(F, fps), sg = .11 * fps, R = Math.ceil(sg * 2.4); for (const s of 'lr') { const L = ['clavicle_', 'upperarm_', 'lowerarm_', 'hand_'].map(b => ix[b + s]), src = out.map(P => L.map(j => P[j])), turn = src.map((q, i) => i && i < n - 1 ? Math.max(...[1, 2].map(b => { const m = qn(q[b].map((x, e) => (src[i - 1][b][e] + src[i + 1][b][e]) / 2)); return 2 * Math.acos(Math.min(1, Math.abs(m[0] * q[b][0] + m[1] * q[b][1] + m[2] * q[b][2] + m[3] * q[b][3]))); })) : 0), hard = turn.map((_, i) => Math.max(...turn.slice(Math.max(0, i - 3), i + 4))), k = smooth(hard.map((x, i) => ss((x / D - 5) / 5) * steady[i]), .07 * fps);
    for (let i = 0; i < n; i++) { if (k[i] < .01) continue; L.forEach((j, b) => { const o = [0, 0, 0, 0]; for (let m = -R; m <= R; m++) { const g = Math.exp(-m * m / (2 * sg * sg)), q = src[clamp(i + m, 0, n - 1)][b]; for (let e = 0; e < 4; e++) o[e] += q[e] * g; } out[i][j] = qs(src[i][b], qn(o), k[i]); }); } } }
  for (let i = 0; i < n; i++) { rig.fk(out[i]); rig.elbows(out[i]); rig.fk(out[i]); low.push(lowest()); foot.push(['l', 'r'].map(s => { const a = rig.wp[ix['foot_' + s]], b = rig.wp[ix['ball_' + s]]; return [a[0] * .4 + b[0] * .6, a[2] * .4 + b[2] * .6]; })); }
  const cam = F.map(scaleOf);
  const me = (() => { const l = F.map(f => len(sub(f.w[23], f.w[25])) + len(sub(f.w[25], f.w[27])) + len(sub(f.w[24], f.w[26])) + len(sub(f.w[26], f.w[28]))).sort((a, b) => a - b); return 2 * leg / (l[n >> 1] || 1.6); })();
  const S = smooth(cam.map(c => c.s), .25 * fps), foc = Math.max(...size) * 1.1, X = cam.map((c, i) => ((c.x - size[0] / 2) / S[i] - c.cw[0]) * me), Y = cam.map((c, i) => (-(c.y - size[1] / 2) / S[i] - c.cw[1]) * me), Z = S.map(s => -foc / s * me);
  const near = F.map(f => { let y = 9; for (const k of [15, 16, 19, 20, 25, 26, 27, 28, 29, 30, 31, 32]) y = Math.min(y, f.w[k][1]); return ['l', 'r'].map(s => { const h = Math.min(f.w[PT[s].heel][1], f.w[PT[s].toe][1]) - y; return 1 - ss((h - .05) / .10); }); }), nearS = [0, 1].map(k => smooth(near.map(q => q[k]), .04 * fps)), stand = low.map((l, i) => { const a = nearS[0][i], b = nearS[1][i], up = a * b, both = (a * l[1] + b * l[2]) / (a + b || 1); return Math.abs(l[1] - l[2]) < .35 ? l[0] + (both - l[0]) * up * .7 : l[0]; });
  const H = stand.map(l => -l), gap = Y.map((y, i) => y - H[i]), win = Math.round(.9 * fps), line = smooth(gap.map((_, i) => { const w = gap.slice(Math.max(0, i - win), i + win + 1).sort((a, b) => a - b); return w[Math.floor(w.length * .3)]; }), .3 * fps), air = new Array(n).fill(0);
  for (let i = 0; i < n;) { if (gap[i] - line[i] < .05) { i++; continue; } let k = i, top = 0; while (k < n && gap[k] - line[k] >= .05) top = Math.max(top, gap[k++] - line[k - 1]); const T = (k - i) / fps; if (top > .1 && T > .12 && T < 1.1 && i > 0 && k < n) for (let q = i; q < k; q++) air[q] = Math.max(0, gap[q] - line[q] - .05) * top / (top - .05); i = k; }
  const up = smooth(H.map((h, i) => h + air[i]), .035 * fps);
  const rx = [0], rz = [0]; let stepX = smooth(X.map((x, i) => i ? x - X[i - 1] : 0), .08 * fps), stepZ = smooth(Z.map((z, i) => i ? z - Z[i - 1] : 0), .3 * fps); const load = low.map((l, i) => [1, 2].map(k => air[i] > .01 ? 0 : Math.max(ss((l[0] + .05 - l[k]) / .045), nearS[k - 1][i] * (Math.abs(l[k] - l[0]) < .35 ? .8 : 0))));
  for (let i = 1; i < n; i++) { const a = [0, 1].map(k => Math.min(load[i][k], load[i - 1][k])), t = a[0] + a[1], m = Math.min(1, t * 1.5), fx = t ? -(a[0] * (foot[i][0][0] - foot[i - 1][0][0]) + a[1] * (foot[i][1][0] - foot[i - 1][1][0])) / t : 0, fz = t ? -(a[0] * (foot[i][0][1] - foot[i - 1][0][1]) + a[1] * (foot[i][1][1] - foot[i - 1][1][1])) / t : 0; rx.push(rx[i - 1] + fx * m + stepX[i] * (1 - m)); rz.push(rz[i - 1] + fz * m + stepZ[i] * (1 - m)); }
  let ox = smooth(rx, .09 * fps), oz = smooth(rz, .09 * fps); if (stay && n > 1) { const a = smooth(ox, .6 * fps), b = smooth(oz, .6 * fps); ox = ox.map((x, i) => x - a[i]); oz = oz.map((z, i) => z - b[i]); }
  const res = out.map((P, i) => ({ P, off: [ox[i], up[i], oz[i]] }));
  if (!stay && n > 4) for (const [k, s] of [[0, 'l'], [1, 'r']]) { const A = res.map(r => { rig.fk(r.P, r.off); return [...rig.wp[ix['foot_' + s]]]; }), T = new Array(n).fill(null); for (let i = 0; i < n;) { if (load[i][k] < .5) { i++; continue; } let e = i, c = [...A[i]], m = 1; while (e + 1 < n && load[e + 1][k] >= .5 && Math.hypot(A[e + 1][0] - c[0] / m, A[e + 1][2] - c[2] / m) < .09) { e++; c = add(c, A[e]); m++; } if (m > 3) for (let q = i; q <= e; q++) { const w = ss(Math.min(q - i + 1, i ? 99 : 99) / 5) * ss((e - q + 1) / 5); T[q] = [lerp(A[q], [c[0] / m, A[q][1], c[2] / m], w), w]; } i = e + 1; }
    res.forEach((r, i) => { if (!T[i]) return; rig.fk(r.P, r.off); rig.reach(r.P, 'thigh_' + s, 'calf_' + s, 'foot_' + s, T[i][0]); }); }
  for (const [k, s, G] of [[0, 'l', 'Fl'], [1, 'r', 'Fr']]) { const w0 = smooth(res.map((_, i) => air[i] > .01 ? 0 : nearS[k][i]), .04 * fps); res.forEach((r, i) => { const w = ss(w0[i]); if (w < .02) return; const F0 = ix['foot_' + s]; rig.fk(r.P, r.off); const q = rig.wq[F0], z = qr(qm(q, qi(rig.R[F0])), [0, 0, 1]), y = qr(qm(q, qi(rig.R[F0])), [0, 1, 0]), pitch = Math.asin(clamp(z[1], -1, 1)), flat = Math.hypot(z[0], z[2]) > .3 ? qn(qm(frame([0, 1, 0], cross([0, 1, 0], unit([z[0], 0, z[2]]))), rig.R[F0])) : q, keep = ss((-pitch / D - 22) / 22), c = w * (1 - keep) * (y[1] > .2 ? 1 : 0); rig.wq[F0] = qn(qs(q, flat, c)); r.P[F0] = rig.local(F0, rig.wq[F0]); rig.sub(r.P, F0); const g = rig.G[G]; rig.place(g); const l = rig.lowest(g), a = rig.wp[F0]; rig.reach(r.P, 'thigh_' + s, 'calf_' + s, 'foot_' + s, [a[0], a[1] - l * w, a[2]]); rig.fk(r.P, r.off); }); }
  legs(rig, res, load.map((l, i) => air[i] > .01 ? [0, 0] : [0, 1].map(k => nearS[k][i])), fps);
  for (let i = 0; i < n; i++) { const r = res[i]; rig.fk(r.P, r.off); r.off = rig.floor(r.P, r.off, null); rig.solveArms(r.P, r.off, i ? 1 / fps : 0); rig.twists(r.P); if (i % 6 === 5) { say(.8 + .2 * i / n); await new Promise(x => setTimeout(x)); } }
  return res;
}
