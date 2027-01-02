import { qm, qi, qr, qn, add, len } from './rig.js';
const FG = ['index', 'middle', 'ring', 'pinky'], both = f => ['l', 'r'].map(f), fingers = s => ['thumb', ...FG].flatMap(f => [1, 2, 3].map(k => `${f}_0${k}_${s}`)).concat(FG.map(f => `${f}_metacarpal_${s}`));
export const GROUPS = {
  body: ['Body', ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'spine_04', 'spine_05', 'neck_01', 'neck_02', 'head']],
  ...Object.fromEntries(['l', 'r'].flatMap(s => { const S = s === 'l' ? 'Left' : 'Right'; return [['arm_' + s, [S + ' arm', ['clavicle', 'upperarm', 'lowerarm', 'hand'].map(b => `${b}_${s}`)]], ['hand_' + s, [S + ' hand', fingers(s)]], ['leg_' + s, [S + ' leg', ['thigh', 'calf', 'foot', 'ball'].map(b => `${b}_${s}`)]]]; })), face: ['Face', []],
};
export const BONES = Object.values(GROUPS).flatMap(g => g[1]);
export const groupOf = b => Object.keys(GROUPS).find(g => GROUPS[g][1].includes(b));
const near = (a, b) => Math.abs(a - b) < .012;
const DEG = Math.PI / 180, LIMITS = [[[-50, 95], 20, 32], [[-30, 112], 0, 0], [[-25, 80], 0, 0]], THUMBS = [null, [[-30, 65], 0, 0], [[-30, 85], 0, 0]];
export function reachOf(b) { const k = /^(thumb|index|middle|ring|pinky)_0([123])_/.exec(b), l = k && (k[1] === 'thumb' ? THUMBS : LIMITS)[k[2] - 1]; return l ? { bend: l[0], twist: l[1], side: l[2] } : null; }
export const bendOf = q => { const x = 2 * Math.atan2(q[0], q[3]) / DEG; return x > 180 ? x - 360 : x < -180 ? x + 360 : x; };
export function natural(b, q) {
  if (/^thumb_01_/.test(b)) { const w = 2 * Math.acos(Math.min(1, Math.abs(q[3]))) / DEG; if (w <= 70) return q; const s = Math.sin(35 * DEG) / Math.hypot(q[0], q[1], q[2]) * (q[3] < 0 ? -1 : 1); return [q[0] * s, q[1] * s, q[2] * s, Math.cos(35 * DEG)]; }
  const l = reachOf(b); if (!l) return q; const [lo, hi] = l.bend, x = bendOf(q), h = x * DEG / 2, S = qm(q, [-Math.sin(h), 0, 0, Math.cos(h)]), g = S[3] < 0 ? -1 : 1, y = 2 * Math.asin(Math.max(-1, Math.min(1, S[1] * g))) / DEG, z = 2 * Math.asin(Math.max(-1, Math.min(1, S[2] * g))) / DEG, most = (v, m) => Math.max(-m, Math.min(m, v)), e = .05;
  if (x > lo - e && x < hi + e && Math.abs(y) < l.twist + e && Math.abs(z) < l.side + e) return q;
  const bend = x > lo && x < hi ? x : (x < lo ? lo - x : x - hi) < (x < lo ? x + 360 - hi : lo + 360 - x) ? x < lo ? lo : hi : x < lo ? hi : lo, a = Math.sin(most(y, l.twist) * DEG / 2), c = Math.sin(most(z, l.side) * DEG / 2), k = bend * DEG / 2; return qn(qm([0, a, c, Math.sqrt(Math.max(0, 1 - a * a - c * c))], [Math.sin(k), 0, 0, Math.cos(k)]));
}
function at(T, t, dur, loop, feel, quat, out) {
  const n = T.length, m = T[0].length - 1; if (n === 1) { for (let i = 0; i < m; i++) out[i] = T[0][i + 1]; return out; }
  let i = n - 1; while (i >= 0 && T[i][0] > t) i--; const g = k => loop ? [T[(k % n + n) % n], Math.floor(k / n) * dur] : [T[Math.max(0, Math.min(n - 1, k))], 0]; if (!loop && (i < 0 || i === n - 1)) { const K = T[i < 0 ? 0 : i]; for (let k = 0; k < m; k++) out[k] = K[k + 1]; return out; }
  const [B, tb] = g(i), [E, te] = g(i + 1), t1 = B[0] + tb, t2 = E[0] + te, h = t2 - t1 || 1e-6; if (feel === 'step') { for (let k = 0; k < m; k++) out[k] = B[k + 1]; return out; }
  const [A, ta] = g(i - 1), [F, tf] = g(i + 2), u = Math.max(0, Math.min(1, (t - t1) / h)), h0 = t1 - A[0] - ta, h2 = F[0] + tf - t2, sg = K => { if (!quat) return 1; let d = 0; for (let k = 1; k < 5; k++) d += K[k] * B[k]; return d < 0 ? -1 : 1; }, sa = sg(A), se = sg(E), sf = sg(F), u2 = u * u, u3 = u2 * u;
  for (let k = 1; k <= m; k++) { const b = B[k], e = E[k] * se; if (feel === 'even') { out[k - 1] = b + (e - b) * u; continue; } const d1 = (e - b) / h, d0 = h0 > 1e-4 ? (b - A[k] * sa) / h0 : 0, d2 = h2 > 1e-4 ? (F[k] * sf - e) / h2 : 0, tan = (x, y, hx, hy) => x * y <= 0 ? 0 : 3 * (hx + hy) / ((2 * hy + hx) / x + (hy + 2 * hx) / y); const m1 = tan(d0, d1, h0, h), m2 = tan(d1, d2, h, h2); out[k - 1] = b * (2 * u3 - 3 * u2 + 1) + m1 * h * (u3 - 2 * u2 + u) + e * (3 * u2 - 2 * u3) + m2 * h * (u3 - u2); }
  return out;
}
const buf = [0, 0, 0, 0];
export function pose(rig, a, t, floor = a.floor) {
  t = a.loop ? (t % a.dur + a.dur) % a.dur : Math.max(0, Math.min(a.dur, t)); const P = Array.from({ length: rig.n }, () => [0, 0, 0, 1]); for (const b in a.q) { const i = rig.ix[b]; if (i !== undefined && a.q[b].length) P[i] = natural(b, qn([...at(a.q[b], t, a.dur, a.loop, a.feel, true, buf)])); }
  const L = rig.J[rig.ix.thigh_l][1], off = a.off.length ? at(a.off, t, a.dur, a.loop, a.feel, false, [0, 0, 0]).map(x => x * L) : [0, 0, 0];
  if (floor && rig.G) { rig.fk(P, off); let y = 9; for (const g of [rig.G.Fl, rig.G.Fr]) { rig.place(g); y = Math.min(y, rig.lowest(g)); } if (y < 0) off[1] -= y; } return { P, off };
}
export function face(a, t) { let any = null; for (const n in a.e) if (a.e[n].length) { (any ??= {})[n] = Math.max(0, Math.min(1, at(a.e[n], a.loop ? (t % a.dur + a.dur) % a.dur : Math.max(0, Math.min(a.dur, t)), a.dur, a.loop, a.feel, false, buf)[0])); } return any; }
const r4 = x => Math.round(x * 1e4) / 1e4;
export function put(T, t, v, was) { const K = [r4(t), ...v.map(r4)]; if (!T.length && t > .012 && was) T.push([0, ...was.map(r4)]); const i = T.findIndex(k => near(k[0], t)); if (i >= 0) { K[0] = T[i][0]; T[i] = K; } else { let j = T.findIndex(k => k[0] > t); T.splice(j < 0 ? T.length : j, 0, K); } }
export const tracks = (a, g) => [...(g === 'all' || g === 'body' ? [a.off] : []), ...Object.keys(a.q).filter(b => g === 'all' || GROUPS[g][1].includes(b)).map(b => a.q[b]), ...(g === 'all' || g === 'face' ? Object.values(a.e) : [])];
export const times = (a, g) => { const s = []; for (const T of tracks(a, g)) for (const k of T) if (!s.some(x => near(x, k[0]))) s.push(k[0]); return s.sort((x, y) => x - y); };
export function drop(a, g, t) { for (const T of tracks(a, g)) { const i = T.findIndex(k => near(k[0], t)); if (i >= 0) T.splice(i, 1); } tidy(a); }
export function shift(a, g, from, to) { if (near(from, to)) return; for (const T of tracks(a, g)) { const i = T.findIndex(k => near(k[0], from)); if (i < 0) continue; const [k] = T.splice(i, 1), j = T.findIndex(x => near(x[0], to)); if (j >= 0) T.splice(j, 1); k[0] = r4(to); const e = T.findIndex(x => x[0] > to); T.splice(e < 0 ? T.length : e, 0, k); } }
const tidy = a => { for (const o of [a.q, a.e]) for (const n in o) if (!o[n].length) delete o[n]; };
export function stretch(a, dur) { const k = dur / a.dur; for (const T of tracks(a, 'all')) for (const x of T) x[0] = r4(x[0] * k); if (a.v) a.v = a.v.map(x => x / k); a.dur = r4(dur); }
const blank = o => ({ id: 'my-' + Date.now().toString(36) + (Math.random() * 1e3 | 0), name: 'My animation', dur: 2, loop: true, feel: 'smooth', floor: true, v: null, q: {}, off: [], e: {}, ...o });
export function fromPose(rig, p, o = {}) { const a = blank(o), L = rig.J[rig.ix.thigh_l][1]; for (const b of BONES) { const i = rig.ix[b]; if (i !== undefined) a.q[b] = [[0, ...p.P[i].map(r4)]]; } a.off = [[0, ...p.off.map(x => r4(x / L))]]; return a; }
export async function fromClip(rig, c, get, o = {}, say = () => { }) {
  const a = blank({ name: c.name, dur: r4(c.dur), loop: !!c.loop, v: c.v ? [...c.v] : null, ...o }), L = rig.J[rig.ix.thigh_l][1], N = Math.max(4, Math.round(c.dur * 30)), F = [], S = BONES.map(b => rig.ix[b]).filter(i => i !== undefined), nm = S.map(i => rig.c.bones[i]);
  for (let i = 0; i <= N; i++) { const p = get(Math.min(c.dur * (c.loop ? .99999 : 1), i / N * c.dur)); F.push({ P: S.map(k => [...p.P[k]]), off: p.off.map(x => x / L) }); if (i % 30 === 29) { say(i / N * .5); await new Promise(r => setTimeout(r)); } }
  const w = nm.map(b => /thumb|index|middle|ring|pinky/.test(b) ? .3 : /thigh|calf|spine|pelvis|upperarm/.test(b) ? 1.3 : 1), ks = [0, ...(c.loop ? [N >> 1] : [N])], write = () => { a.off = ks.map(i => [r4(i / N * c.dur), ...F[i].off.map(r4)]); a.q = {}; nm.forEach((b, j) => a.q[b] = ks.map(i => [r4(i / N * c.dur), ...F[i].P[j].map(r4)])); }, out = [0, 0, 0, 0]; write();
  for (let pass = 0; pass < 70; pass++) {
    const add1 = new Map(); for (let i = 0; i < N; i++) { if (ks.includes(i)) continue; const tight = ks.some(k => Math.abs(k - i) < 2 || c.loop && Math.abs(k + N - i) < 2); const t = i / N * c.dur; let e = 0; nm.forEach((b, j) => { at(a.q[b], t, a.dur, a.loop, 'smooth', true, out); const q = F[i].P[j], l = Math.hypot(...out), d = Math.abs(out[0] * q[0] + out[1] * q[1] + out[2] * q[2] + out[3] * q[3]) / l; e = Math.max(e, 2 * Math.acos(Math.min(1, d)) * 57.3 * w[j]); }); at(a.off, t, a.dur, a.loop, 'smooth', false, out); e = Math.max(e, Math.hypot(out[0] - F[i].off[0], out[1] - F[i].off[1], out[2] - F[i].off[2]) * 420); if (e > (tight ? 8 : 4.5)) { const seg = ks.filter(k => k <= i).length, o = add1.get(seg); if (!o || o[0] < e) add1.set(seg, [e, i]); } }
    if (!add1.size) break; for (const [, i] of add1.values()) ks.push(i); ks.sort((x, y) => x - y); write(); say(.5 + .5 * Math.min(1, pass / 12)); await new Promise(r => setTimeout(r));
  }
  return a;
}
export function mirrored(rig, p) {
  const { ix, R, c } = rig, W = [], M = [], other = n => /_l$/.test(n) ? n.slice(0, -1) + 'r' : /_r$/.test(n) ? n.slice(0, -1) + 'l' : n; rig.fk(p.P, p.off); for (let i = 0; i < rig.n; i++) W[i] = qm(rig.wq[i], qi(R[i])); const q = {}, wq = [];
  for (let i = 0; i < rig.n; i++) { const n = c.bones[i], j = ix[other(n)] ?? i, pa = c.parent[i], use = BONES.includes(n), d = W[j], up = pa < 0 ? null : wq[pa]; if (use) { wq[i] = qm([d[0], -d[1], -d[2], d[3]], R[i]); const l = qn(qm(qi(qm(up, rig.L[i])), wq[i])); q[n] = l; } else wq[i] = up ? qm(up, rig.L[i]) : rig.L[i]; }
  return { q, off: [-p.off[0], p.off[1], p.off[2]] };
}
const swapName = n => n.replace(/Left|Right/, m => m === 'Left' ? 'Right' : 'Left');
export const mirroredFace = e => e && Object.fromEntries(Object.entries(e).map(([n, v]) => [swapName(n), v]));
export function parse(text) {
  const j = JSON.parse(text), a = j?.animation || j, num = x => typeof x === 'number' && isFinite(x), T = (l, n) => { if (!Array.isArray(l) || l.length > 2000) throw new Error('This is not an animation from here.'); return l.map(k => { if (!Array.isArray(k) || k.length !== n + 1 || !k.every(num)) throw new Error('This is not an animation from here.'); return k.map(r4); }).sort((x, y) => x[0] - y[0]); };
  if (!a || !num(a.dur) || a.dur <= 0 || a.dur > 120 || typeof a.q !== 'object') throw new Error('This is not an animation from here.'); const o = blank({ name: String(a.name || 'My animation').slice(0, 60), dur: a.dur, loop: !!a.loop, feel: ['smooth', 'even', 'step'].includes(a.feel) ? a.feel : 'smooth', floor: a.floor !== false, v: Array.isArray(a.v) && a.v.length === 2 && a.v.every(num) ? a.v : null });
  for (const b in a.q) if (BONES.includes(b)) { const k = T(a.q[b], 4).map(x => [x[0], ...qn(x.slice(1))]); if (k.length) o.q[b] = k; } o.off = T(a.off || [], 3); for (const n in a.e || {}) if (/^[a-zA-Z]{3,30}$/.test(n)) { const k = T(a.e[n], 1); if (k.length) o.e[n] = k; } return o;
}
