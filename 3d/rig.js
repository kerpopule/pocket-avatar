export const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qi = q => [-q[0], -q[1], -q[2], q[3]];
export const qr = (q, v) => { const x = q[0], y = q[1], z = q[2], w = q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
export const qn = q => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
export const qa = (ax, r) => { const l = Math.hypot(...ax) || 1, s = Math.sin(r / 2) / l; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(r / 2)]; };
const ss01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const qs = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let u, v; if (d > .9995) { u = 1 - t; v = t * s; } else { const o = Math.acos(d), n = Math.sin(o); u = Math.sin((1 - t) * o) / n; v = Math.sin(t * o) / n * s; } return qn([a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v, a[3] * u + b[3] * v]); };
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => mul(a, 1 / (len(a) || 1)), lerp = (a, b, t) => add(mul(a, 1 - t), b, t);
export const qft = (a, b) => { const c = cross(a, b), d = dot(a, b); if (d < -.9999) return qa(Math.abs(a[0]) < .8 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]), Math.PI); return qn([c[0], c[1], c[2], 1 + d]); };
 const CLAPS = /^(clapping|rb-[mf]-claphands-\d+|pray)$/;
 const CALLS = /^rb-[mf]-cell-phone-(talk|listen)-\d+$/;
const FOLD = Math.cos(141 * Math.PI / 180); const ID = [0, 0, 0, 1], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI / 180;
export const mat2q = (x, y, z) => { const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], t = m00 + m11 + m22; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; } else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; } else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; } else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s]; } return qn(q); };
const round = (a, from) => { const y = Math.abs(a); return y <= from ? 1 : 1 - ss01((y - from) / (Math.PI - from)); };
export const frame = (dir, hinge) => { const y = unit(dir), x = unit(add(hinge, y, -dot(hinge, y))); return mat2q(x, y, cross(x, y)); };
export const twistOf = q => { const l = Math.hypot(q[1], q[3]); if (l < 1e-6) return 0; let a = 2 * Math.atan2(q[1] / l, q[3] / l); return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
const FG = ['index', 'middle', 'ring', 'pinky'], TH = 'thumb';

const hang = (wq, wp, p, i, l, q, v) => {
  const a = wq[p], o = wp[p], x = a[0], y = a[1], z = a[2], w = a[3], X = w * l[0] + x * l[3] + y * l[2] - z * l[1], Y = w * l[1] - x * l[2] + y * l[3] + z * l[0], Z = w * l[2] + x * l[1] - y * l[0] + z * l[3], W = w * l[3] - x * l[0] - y * l[1] - z * l[2], A = 2 * (y * v[2] - z * v[1]), B = 2 * (z * v[0] - x * v[2]), C = 2 * (x * v[1] - y * v[0]);
  wq[i] = [W * q[0] + X * q[3] + Y * q[2] - Z * q[1], W * q[1] - X * q[2] + Y * q[3] + Z * q[0], W * q[2] + X * q[1] - Y * q[0] + Z * q[3], W * q[3] - X * q[0] - Y * q[1] - Z * q[2]]; wp[i] = [o[0] + (v[0] + w * A + y * C - z * B), o[1] + (v[1] + w * B + z * A - x * C), o[2] + (v[2] + w * C + x * B - y * A)];
};

const NEAR = Int8Array.from([-1, 0, 1].flatMap(a => [-1, 0, 1].flatMap(b => [-1, 0, 1].map(c => [a, b, c]))).sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).flat());
export class Rig {
  constructor(c, fist) {
    this.c = c; this.n = c.bones.length; this.ix = Object.fromEntries(c.bones.map((n, i) => [n, i])); this.R = c.Rq.map(q => [...q]); this.L = c.bones.map((_, i) => c.parent[i] < 0 ? this.R[i] : qm(qi(this.R[c.parent[i]]), this.R[i])); this.fist = fist.length > 37 ? fist : [...fist, ...[0, 4, 8, 12].flatMap(i => fist.slice(i, i + 3)), ...fist.slice(16, 21)]; this.wq = this.R.map(q => [...q]); this.wp = c.bones.map(() => [0, 0, 0]); this.corr = { l: null, r: null }; this.lift = 0;
    this.curl = {}; const y = i => qr(this.R[i], [0, 1, 0]), x = i => qr(this.R[i], [1, 0, 0]);
    for (const s of 'lr') for (const f of FG) for (let k = 1; k < 4; k++) { const i = this.ix[`${f}_0${k}_${s}`], p = c.parent[i], a = y(p), b = y(i), h = x(i); this.curl[`${f}${k}${s}`] = Math.atan2(dot(cross(a, b), h), dot(a, b)); }
    this.close = {}; this.away = {}; for (const s of 'lr') { const m = y(this.ix['middle_01_' + s]); for (const [f, keep] of [['index', 2.5], ['ring', 2], ['pinky', 5]]) { const i = this.ix[`${f}_01_${s}`], p = Math.atan2(dot(m, x(i)), dot(m, y(i))); this.away[f + s] = p; this.close[f + s] = -Math.sign(p) * Math.max(0, Math.abs(p) - keep * D); } this.close['middle' + s] = 0; }
  }
  joints(J) { this.flat = null; this.dips = new Map(); this.lifts = new Map(); this.held = new WeakMap(); this.J = this.c.bones.map((_, i) => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]]); this.lp = this.c.bones.map((_, i) => { const p = this.c.parent[i]; return p < 0 ? this.J[i] : qr(qi(this.R[p]), sub(this.J[i], this.J[p])); }); this.align = null;
    this.limb = {}; for (const s of 'lr') for (const [k, a, b, e, lo, hi] of [['arm', 'upperarm', 'lowerarm', 'hand', 4, 146], ['leg', 'thigh', 'calf', 'foot', 1, 150]]) { const A = this.ix[`${a}_${s}`], B = this.ix[`${b}_${s}`], E = this.ix[`${e}_${s}`], u = unit(sub(this.J[B], this.J[A])), f = unit(sub(this.J[E], this.J[B])), c = cross(u, f), x = k === 'arm' && len(c) > .1 ? c : qr(this.R[A], [1, 0, 0]); this.limb[k + s] = { A, B, E, lo: lo * D, hi: hi * D, Fa: qm(qi(frame(u, x)), this.R[A]), Fb: qm(qi(frame(f, x)), this.R[B]) }; } }
  fk(P, off = [0, 0, 0], from = 0) { const { c, L, lp, wq, wp } = this, pv = this.ix.pelvis; for (let i = from; i < this.n; i++) { const p = c.parent[i]; if (p < 0) { wq[i] = qm(L[i], P[i]); wp[i] = lp[i]; } else { hang(wq, wp, p, i, L[i], P[i] || ID , lp[i]); if (i === pv) wp[i] = add(wp[i], off); } } }
  knuckle(f, s) { const i = this.ix[`${f}_01_${s}`]; return sub(this.J[i], this.c.seat?.[i] || [0, 0, 0]); }
  local(i, q) { const p = this.c.parent[i]; return qn(qm(qi(qm(this.wq[p], this.L[i])), q)); }
  setWorld(P, i, q) { P[i] = this.local(i, q); this.wq[i] = q; }

  prepare(src) {
    const { ix, J, R } = this, S = src.rest, A = {}, dir = (a, b) => sub(J[ix[b]], J[ix[a]]), sd = (a, b) => sub(S[b], S[a]), al = (fs, ft) => qm(fs, qi(ft)), X = i => qr(R[i], [1, 0, 0]);
    for (const s of 'lr') {
      const g = s === 'l' ? 1 : -1, hs = [0, -g, 0]; for (const [b, n] of [['upperarm', 'lowerarm'], ['lowerarm', 'hand']]) A[`${b}_${s}`] = al(frame(sd(`${b}_${s}`, `${n}_${s}`), hs), frame(dir(`${b}_${s}`, `${n}_${s}`), X(ix[`${b}_${s}`])));
      const pal = (h, i, p) => mul(cross(sub(i, h), sub(p, h)), g), H = `hand_${s}`; const K = f => this.knuckle(f, s); A[H] = al(frame(sd(H, `middle_01_${s}`), pal(S[H], S[`index_01_${s}`], S[`pinky_01_${s}`])), frame(sub(K('middle'), J[ix[H]]), pal(J[ix[H]], K('index'), K('pinky'))));
      for (const [b, n] of [['thigh', 'calf'], ['calf', 'foot']]) A[`${b}_${s}`] = al(frame(sd(`${b}_${s}`, `${n}_${s}`), [1, 0, 0]), frame(dir(`${b}_${s}`, `${n}_${s}`), [1, 0, 0]));
      const yaw = v => Math.atan2(v[0], v[2]), d = yaw(sd(`foot_${s}`, `ball_${s}`)) - yaw(dir(`foot_${s}`, `ball_${s}`)); A[`foot_${s}`] = A[`ball_${s}`] = qa([0, 1, 0], d * .75);
    }
    this.align = A; this.srcRef = src; this.k = J[ix.thigh_l][1] / S.thigh_l[1]; return A;
  }
  retarget(src, f, ease = null) {
    if (!this.align || this.srcRef !== src) this.prepare(src);
    const { ix, J, R, wq, wp, align, k } = this, sp = Math.hypot(...(src.clips?.[f.id]?.v || src.clips?.[f.id]?.go || [0])), mxr = sp > 2 ? .992 : sp ? .995 : .9965; this.touch = !!src.clips?.[f.id]?.touch || CLAPS.test(f.id); this.ease = sp > 2 ? .02 : sp ? .013 : .006; const S = src.rest, P = Array.from({ length: this.n }, () => ID), d = f.d, W = (n, q) => this.setWorld(P, ix[n], qn(q)), base = (n, dq) => W(n, qm(dq, R[ix[n]]));
    wq[0] = R[0]; wp[0] = J[0]; const m = (a, b, t) => qs(d[a], d[b], t);
    let off = mul(sub(f.pelvis, S.pelvis), k); const dy = f.dy || 0; off[1] += dy * k;
    let dp = d.pelvis; { const x = qm(d.spine_01, qi(dp)), a = 2 * Math.acos(Math.min(1, Math.abs(x[3]))) / D; if (a > 45) { const e = a - 45 - 20 * Math.tanh((a - 45) / 20), h = sub(mul(add(J[ix.thigh_l], J[ix.thigh_r]), .5), J[ix.pelvis]), q = qs(dp, d.spine_01, e / a); off = add(off, sub(qr(dp, h), qr(q, h))); dp = q; } }
    base('pelvis', dp); base('spine_01', qs(dp, d.spine_01, .5)); base('spine_02', d.spine_01); base('spine_03', m('spine_01', 'spine_02', .6)); base('spine_04', m('spine_02', 'spine_03', .5)); base('spine_05', d.spine_03); base('neck_01', m('spine_03', 'neck_01', .6)); base('neck_02', d.neck_01); base('head', d.head);
    for (const s of 'lr') {
      const A = n => align[`${n}_${s}`], r = n => qm(qm(d[`${n}_${s}`], A(n)), R[ix[`${n}_${s}`]]); base(`clavicle_${s}`, d[`clavicle_${s}`]); W(`upperarm_${s}`, r('upperarm')); this.girdle(P, s);
      { const i = ix[`lowerarm_${s}`], q = this.local(i, qn(r('lowerarm'))), t = twistOf(q); W(`lowerarm_${s}`, qm(qm(wq[ix[`upperarm_${s}`]], this.L[i]), qm(q, qa([0, 1, 0], -t)))); }
      this.wrist(P, s, r('hand'), 1); W(`thigh_${s}`, r('thigh')); W(`calf_${s}`, r('calf')); W(`foot_${s}`, r('foot')); W(`ball_${s}`, r('ball')); this.fingers(P, s, f.fl[s], f.wide?.[s]);
    }
    this.palm = null; this.fk(P, off); this.elbows(P); if (CLAPS.test(f.id)) this.meet(P, f, src); if (CALLS.test(f.id)) this.call(P); const pl = src.clips?.[f.id]?.palm; if (pl) off = this.palms(P, off, f, src); if (this.wide) { for (const s of 'lr') { const A = ix[`thigh_${s}`], B = ix[`calf_${s}`], E = ix[`foot_${s}`], q = qa(unit(sub(wp[E], wp[A])), s === 'l' ? -.30 : .30), a = qm(q, wq[A]), b = qm(q, wq[B]), e = wq[E]; this.setWorld(P, A, a); this.setWorld(P, B, b); this.setWorld(P, E, e); } this.fk(P, off); }
    const tgt = {}, hw = Math.abs(J[ix.thigh_l][0]) - k * S.thigh_l[0]; let drop = 0, rise = 0;
    for (const s of 'lr') { const g = s === 'l' ? 1 : -1, a = f.foot[s], y0 = J[ix[`foot_${s}`]][1]; tgt[s] = [a[0] * k + g * hw * .8, y0 + k * (a[1] - S[`foot_${s}`][1] + dy) + (ease ? ease[s] : 0), a[2] * k + (J[ix[`foot_${s}`]][2] - S[`foot_${s}`][2] * k)]; if (this.wide) { const w = this.stance(src, f, hw * .8); tgt[s][0] += g * w[0]; tgt[s][2] += g * w[1]; } const h = wp[ix[`thigh_${s}`]], L = this.leg(s), mx = (L[0] + L[1]) * mxr, v = sub(tgt[s], h), hz = v[0] ** 2 + v[2] ** 2, mn = Math.sqrt(L[0] ** 2 + L[1] ** 2 + 2 * L[0] * L[1] * FOLD); if (len(v) < mn + .02) { const e = len(v) - mn, q = (Math.hypot(e, .012) + e) / 2 + mn; if (v[1] < .05) rise = Math.max(rise, Math.sqrt(Math.max(0, q * q - hz)) + v[1]); } if (len(v) > mx) { const b = `ball_${s}`, up = clamp((tgt[s][1] + wp[ix[b]][1] - wp[ix[`foot_${s}`]][1] - J[ix[b]][1] - .03) / .10, 0, 1); drop = Math.max(drop, Math.min(.12, -v[1] - Math.sqrt(Math.max(0, mx * mx - hz))) * (1 - up * up * (3 - 2 * up))); } }
    let sink = ease ? ease.y : -drop; if (sink < 0 && !this.probe && wp[ix.head][1] < .5) { const d = -sink - Math.max(0, this.skull() - .015); sink += (d + Math.hypot(d, .006)) / 2; sink = Math.min(0, sink); } if (sink) { off = [off[0], off[1] + sink, off[2]]; this.fk(P, off); }
    if (pl && this.palm) this.press(P, f, off, ease?.y || 0, src);
    this.plant(P, off, tgt); if (!this.probe) this.headUp(P, off); return { P, off, tgt, drop, rise };
  }
  stance(src, f, hw) {
    const T = this.wideT ??= { k: 0, m: {} }; if (T.k !== this.k + this.wide + hw || T.src !== src) { T.k = this.k + this.wide + hw; T.src = src; T.m = {}; } const k = this.k;
    const o = T.m[f.id] ??= (() => { const c = src.clips[f.id]; if (!c) return { w: 0, x: 1, z: 0, turn: 0 }; let lo = 9, X = 0, Z = 0; for (let i = 0; i < 48; i++) { const q = src.sample(f.id, i / 48 * c.dur), a = qr(q.d.pelvis, [1, 0, 0]), l = Math.hypot(a[0], a[2]); if (l < .6) continue; X += a[0] / l / 48; Z += a[2] / l / 48; const d = sub(q.foot.l, q.foot.r), s = (d[0] * a[0] + d[2] * a[2]) / l * k + 2 * hw, e = Math.abs(d[0] * a[2] - d[2] * a[0]) / l * k; if (e < .66 && Math.abs(d[1]) * k < .55) lo = Math.min(lo, s); } const m = Math.hypot(X, Z); return { w: clamp((this.wide - lo) / 2, 0, .11), x: X / (m || 1), z: Z / (m || 1), turn: m < .93 }; })();
    if (!o.turn) return [o.x * o.w, o.z * o.w]; const a = qr(f.d.pelvis, [1, 0, 0]), l = Math.max(.35, Math.hypot(a[0], a[2])); return [a[0] / l * o.w, a[2] / l * o.w];
  }
  plant(P, off, tgt) { for (const s of 'lr') this.reach(P, `thigh_${s}`, `calf_${s}`, `foot_${s}`, tgt[s]); this.fk(P, off); this.toes(P); }
  toes(P) {
    const { ix, wq, wp, J, R } = this; for (const s of 'lr') { const b = ix['ball_' + s], t = ix['indextoe_02_' + s]; if (t == null) continue; const o = sub(J[t], J[b]), B = wp[b], T = add(B, qr(qm(wq[b], qi(R[b])), o)), l = len(o), y = clamp((J[t][1] - B[1]) / l, -.98, .98), now = clamp((T[1] - B[1]) / l, -.98, .98), e = Math.asin(y) - Math.asin(now), up = qr(qm(wq[b], qi(R[b])), [0, 1, 0])[1], a = Math.min(1.1, (e + Math.hypot(e, .07)) / 2 - .008) * ss01((up + .35) / .35); if (a >= .002) { const ax = mul(qr(qm(wq[b], qi(R[b])), [1, 0, 0]), -1); this.setWorld(P, b, qm(qa(ax, a), wq[b])); this.sub(P, b); } this.toeLimit(P, s); }
  }
  toeLimit(P, s) {
    const b = this.ix['ball_' + s], q = P[b], e = 2 * Math.atan2(q[3] < 0 ? -q[0] : q[0], Math.abs(q[3])), soft = (x, m, k) => x < m - k ? x : m - k + k * Math.tanh((x - m + k) / k), over = e < 0 ? soft(-e, 75 * D, 13 * D) + e : e - (this.shod ? soft(e, 11 * D, 8 * D) : soft(e, 45 * D, 10 * D)); if (Math.abs(over) < .002) return;
    this.setWorld(P, b, qm(qa(qr(this.wq[b], [1, 0, 0]), -over), this.wq[b])); this.sub(P, b);
  }
  hinge(P, s, k = 'arm') {
    const { wq, wp } = this, { A, B, E, lo, hi, Fa, Fb } = this.limb[k + s], eq = wq[E], S = wp[A], v1 = sub(wp[B], S), v2 = sub(wp[E], wp[B]), l1 = len(v1), l2 = len(v2), c = mul(cross(v1, v2), 1 / (l1 * l2)), v = sub(wp[E], S), h = unit(v);
    let x = qr(qm(wq[A], qi(Fa)), [1, 0, 0]); x = unit(add(x, h, -dot(x, h))); const z = cross(h, x), t = Math.atan2(dot(c, z), Math.max(0, dot(c, x)) + .3), m = 1.2, turn = (Math.abs(t) < m * .6 ? t : Math.sign(t) * m * (.6 + .4 * Math.tanh((Math.abs(t) / m - .6) / .4))) * round(t, 2), n = add(mul(x, Math.cos(turn)), z, Math.sin(turn));
    const d0 = len(v), b0 = Math.acos(clamp((d0 * d0 - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), b = b0 < lo + .1 ? lo + .1 * Math.exp((b0 - lo - .1) / .1) : b0 > hi - .15 ? hi - .15 * Math.exp((hi - .15 - b0) / .15) : b0;
    const d = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(b)), a = (l1 * l1 + d * d - l2 * l2) / (2 * d), r = Math.sqrt(Math.max(0, l1 * l1 - a * a)), M = add(add(S, h, a), cross(h, n), r), T = add(S, h, d);
    this.setWorld(P, A, qm(frame(sub(M, S), n), Fa)); this.setWorld(P, B, qm(frame(sub(T, M), n), Fb)); wp[B] = M; wp[E] = T; return eq;
  }
  elbows(P) { for (const s of 'lr') { this.hold(P, s); const q = this.hinge(P, s); this.wrist(P, s, q); this.spin(P, s); this.sub(P, this.ix['hand_' + s]); } }
  palms(P, off, f, src) {
    const { ix, wp, k } = this, c = src.clips[f.id], v = c.v || [0, 0], w = { l: 0, r: 0 }, at = {}; for (const [s, a, b, x, z, yaw, mid] of c.palm) { const now = c.loop && f.t < a - .28 ? f.t + c.dur : f.t , u = Math.min(ss01((now - a + .28) / .3), ss01((b + .28 - now) / .3)); if (u <= 0) continue; w[s] = 1 - (1 - w[s]) * (1 - u) ; const t = now - mid, o = at[s] ??= { x: 0, z: 0, d: [0, 0, 0], n: 0 }, g = u * u; o.n += g; o.x += g * (x - v[0] * t) * k; o.z += g * (z - v[1] * t) * k; o.d[0] += g * Math.sin(yaw); o.d[2] += g * Math.cos(yaw); } for (const s in at) { const o = at[s]; o.x /= o.n; o.z /= o.n; o.d = unit(o.d); }
    const D = this.probe ? null : this.dip(src, f.id); let need = 0; for (const s of 'lr') if (at[s]) { const o = at[s], h = this.palmBone[s]; o.T = [o.x - o.d[0] * h.long, h.high, o.z - o.d[2] * h.long]; if (this.probe) { const L = this.arm(s), q = sub(o.T, wp[ix['upperarm_' + s]]), mx = (L[0] + L[1]) * .985, hz = Math.min(mx * .8, Math.hypot(q[0], q[2])); need = Math.max(need, w[s] * Math.min(.2, wp[ix['hand_' + s]][1] - h.high, -q[1] - Math.sqrt(mx * mx - hz * hz))); } }
    if (this.probe) { this.crown = this.skull(); this.probe = Math.min(need, Math.max(1e-9, this.crown - .03)); } const u = D ? clamp(f.t / c.dur, 0, 1) * (D.length - 1) : 0, i = Math.min(Math.floor(u), D ? D.length - 2 : 0), low = D ? D[i] + (D[i + 1] - D[i]) * (u - i) : 0; this.palm = { w, at }; if (low < 1e-4) return off;
    off = [off[0], off[1] - low, off[2]]; this.fk(P, off); return off;
  }
  skull(low = null) { const h = this.ix.head, g = this.G?.T, q = this.wq[h], p = this.wp[h]; if (!g) return p[1] - .12; let P = this.crowns; if (P?.g !== g) { P = this.crowns = []; P.g = g; for (let i = 0; i < g.n; i++) if (g.b[i] === h && g.wi[i * 4] === h) P.push([g.l[i * 12], g.l[i * 12 + 1], g.l[i * 12 + 2]]); } let y = 9, at = null; for (const v of P) { const z = qr(q, v)[1]; if (z < y) { y = z; at = v; } } if (low && at) add(p, qr(q, at)).forEach((x, e) => low[e] = x); return p[1] + y; }
  palmAt(s, T = this.wp[this.ix['hand_' + s]], q = this.wq[this.ix['hand_' + s]]) { const h = this.palmBone[s], w = qm(q, qi(h.F)), n = qr(w, [1, 0, 0]), m = qr(q, h.mid); return { at: add(add(T, m, .62), n, h.high - (this.c.sex === 'female' ? .012 : .017) - .62 * dot(m, n)), n, y: qr(w, [0, 1, 0]) }; }
  call(P) {
    const { ix, wp, wq } = this, h = ix.head; for (const s of 'lr') {
      const g = s === 'l' ? 1 : -1, H = ix['hand_' + s], L = qr(qi(wq[h]), sub(this.palmAt(s).at, wp[h])), u = 1 - ss01((len(sub(L, [g * .095, .02, .1])) - .045) / .17); if (u < 1e-3) continue;
      const T = add(wp[H], qr(wq[h], sub([g * .128, -.03, .068], L)), u * .85), face = [...wq[H]]; this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, T); wq[H] = face; this.wrist(P, s, this.hinge(P, s)); this.spin(P, s); this.sub(P, ix['upperarm_' + s]);
    }
  }
  meet(P, f, src) {
    const { ix, wp, wq } = this, a = this.palmAt('l'), b = this.palmAt('r'), v = sub(b.at, a.at), d = len(v), A = unit(add(sub(a.n, b.n), unit(v), .5)), across = Math.atan2(dot(cross(a.y, b.y), A), dot(a.y, b.y)) / D; if (this.gap) { this.gap.push(d); this.gap.across += across * Math.exp(-d / .05); return; }
    const I = this.dips.get('meet ' + f.id) || (() => { const c = src.clips[f.id], n = Math.ceil(c.dur * 60), keep = [this.wq.slice(), this.wp.slice(), this.palm, this.touch, this.ease], L = this.gap = Object.assign([], { across: 0 }); for (let i = 0; i < n; i++) this.retarget(src, src.sample(f.id, i / 60)); this.gap = null; [this.wq, this.wp, this.palm, this.touch, this.ease] = keep;
      const lo = Math.min(...L), low = L.filter((x, i) => i && i < n - 1 && x <= L[i - 1] && x <= L[i + 1] && x < lo + .09).sort((x, y) => x - y), hi = [...L].sort((x, y) => x - y)[Math.floor(n * .8)], at = low[Math.floor(low.length * .85)] ?? lo, o = { at: at + .002, wide: clamp((hi - at) * .9, .05, .14), side: L.across < 0 ? -1 : 1 }; this.dips.set('meet ' + f.id, o); return o; })();
    const u = 1 - ss01((d - I.at) / I.wide); if (u < 1e-3) return; const M = mul(add(a.at, b.at), .5), turn = f.id === 'pray' ? 0 : Math.max(0, 28 - across * I.side) / 2 * I.side * u * D;
    for (const s of 'lr') {
      const g = s === 'l' ? 1 : -1, p = s === 'l' ? a : b, H = ix['hand_' + s], up = 'upperarm_' + s, lo = 'lowerarm_' + s, was = this.bow(s), h = this.palmBone[s], N = mul(A, g), y = qr(qa(A, -g * turn), p.y), face = qn(qs(wq[H], qm(frame(add(y, N, -dot(y, N)), N), h.F), u * .9)), C = add(lerp(p.at, M, u), A, -g * .0015 * u); let T = add(wp[H], sub(C, p.at));
      for (let it = 0; it < 4; it++) { this.reach(P, up, lo, 'hand_' + s, T); wq[H] = face; this.wrist(P, s, this.hinge(P, s)); this.elbow(P, s, was, 1); wq[H] = face; this.wrist(P, s, face); T = add(T, sub(C, this.palmAt(s).at)); }
      this.spin(P, s); this.fingers(P, s, f.fl[s].map((x, i) => x + ((i > 11 ? -.42 : [.06, .16, .06][i % 3]) - x) * u * .85), f.wide?.[s]); this.sub(P, ix[up]);
    }
  }
  dip(src, id) {
    const c = src.clips[id], have = this.dips.get(c.palm); if (have) return have; const n = Math.max(3, Math.round(c.dur * 60) + 1), A = new Float64Array(n), C = new Float64Array(n), keep = [this.wq.slice(), this.wp.slice(), this.palm, this.touch, this.ease]; for (let i = 0; i < n; i += 2) { this.probe = 1e-9; this.retarget(src, src.sample(id, Math.min(c.dur, i / 60))); A[i] = this.probe; C[i] = Math.max(this.probe, this.crown - .07, 0); if (i + 1 < n) { A[i + 1] = this.probe; C[i + 1] = C[i]; } } this.probe = null; [this.wq, this.wp, this.palm, this.touch, this.ease] = keep;
    const W = i => c.loop ? (i % (n - 1) + n - 1) % (n - 1) : clamp(i, 0, n - 1), M = A.map((_, i) => { let m = 0; for (let j = -7; j <= 7; j++) m = Math.max(m, A[W(i + j)]); return m; }), sg = 6, O = M.map((_, i) => { let s = 0, t = 0; for (let j = -16; j <= 16; j++) { const g = Math.exp(-j * j / (2 * sg * sg)); s += g * M[W(i + j)]; t += g; } return s / t; });
    for (let it = 0; it < 4; it++) { const X = O.map((o, i) => Math.max(0, o - C[i])); if (Math.max(...X) < .002) break; const Y = X.map((_, i) => { let m = 0; for (let j = -3; j <= 3; j++) m = Math.max(m, X[W(i + j)]); return m; }); for (let i = 0; i < n; i++) { let s = 0, t = 0; for (let j = -9; j <= 9; j++) { const g = Math.exp(-j * j / 24); s += g * Y[W(i + j)]; t += g; } O[i] = Math.max(0, O[i] - s / t); } }
    this.dips.set(c.palm, O); return O;
  }
  early(src, f, s) {
    const c = src.clips[f.id]; if (this.probe) return { up: 0, turn: null }; let have = this.lifts.get(c.palm); if (!have) {
      const n = Math.max(3, Math.round(c.dur * 60) + 1), A = Object.fromEntries(['l', 'r', 'turnl', 'turnr'].map(k => [k, new Float64Array(n)])), keep = [this.wq.slice(), this.wp.slice(), this.palm, this.touch, this.ease]; for (let i = 0; i < n; i++) { this.lifting = { l: 0, r: 0, turnl: NaN, turnr: NaN }; this.retarget(src, src.sample(f.id, Math.min(c.dur, i / 60))); for (const k in A) A[k][i] = this.lifting[k]; } this.lifting = null; [this.wq, this.wp, this.palm, this.touch, this.ease] = keep;
      const W = i => c.loop ? (i % (n - 1) + n - 1) % (n - 1) : clamp(i, 0, n - 1); have = {}; for (const k of 'lr') {
        const M = A[k].map((_, i) => { let m = 0; for (let j = -2; j <= 2; j++) m = Math.max(m, A[k][W(i + j)]); return m; }), up = M.map((_, i) => { let v = 0, t = 0; for (let j = -8; j <= 8; j++) { const g = Math.exp(-j * j / 12.5); v += g * M[W(i + j)]; t += g; } return v / t; }), turn = A['turn' + k], near = (x, y) => x + 2 * Math.PI * Math.round((y - x) / 2 / Math.PI);
        for (let a = 0; a < n; a++) { if (turn[a] !== turn[a]) continue; let b = a; while (b + 1 < n && turn[b + 1] === turn[b + 1]) b++; let m = a; for (let i = a; i <= b; i++) if (Math.abs(turn[i]) < Math.abs(turn[m])) m = i; for (let i = m + 1; i <= b; i++) turn[i] = near(turn[i], turn[i - 1]); for (let i = m - 1; i >= a; i--) turn[i] = near(turn[i], turn[i + 1]); const raw = turn.slice(); for (let i = a; i <= b; i++) { let v = 0, t = 0; for (let j = -9; j <= 9; j++) { const g = Math.exp(-j * j / 18); v += g * raw[clamp(i + j, a, b)]; t += g; } turn[i] = v / t; } a = b; } have[k] = { up, turn };
      } this.lifts.set(c.palm, have);
    }
    const { up, turn } = have[s], u = clamp(f.t / c.dur, 0, 1) * (up.length - 1), i = Math.min(Math.floor(u), up.length - 2), t = turn[Math.round(u)]; return { up: up[i] + (up[i + 1] - up[i]) * (u - i), turn: t === t ? t : null };
  }
  press(P, f, off, up, src) {
    this.stoop(P, off, (.3 + .7 * ss01(up / .03)) * ss01((this.skull() - .02) / .1));
    const { ix, wp, wq } = this, { w, at } = this.palm, held = {}; for (const s of 'lr') {
      const o = at[s], u = w[s], H = ix['hand_' + s], h = this.palmBone[s], from = [...wp[H]], was = this.bow(s), low = -this.handLow(s), ahead = this.lifting ? null : this.early(src, f, s), turn = ahead?.turn ?? null, early = ahead?.up || 0, d = low - early, over = early + (d < -.05 ? 0 : (d + Math.hypot(d, .008)) / 2 * ss01((d + .05) / .03)); if (this.lifting) this.lifting[s] = Math.max(0, low); from[1] += over;
      if (!o || u < 1e-3) { if (over > 1e-4) { const q = [...wq[H]]; this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, from); wq[H] = q; this.wrist(P, s, this.hinge(P, s)); this.elbow(P, s, was, 1); this.sub(P, ix['upperarm_' + s]); } continue; } const K = [o.x, h.knuckle, o.z]; const flat = qn(qs(wq[H], qm(frame(o.d, [0, -1, 0]), h.F), u)); let q = flat;
      for (let it = 0; it < 3; it++) { const T = this.stretch(s, from, sub(K, qr(q, h.mid)), u); T[1] += Math.max(0, -this.under(h, T, q)) * ss01(u / .6); this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, T, it ? null : mul(o.d, -.22 * u)); if (turn != null) this.elbow(P, s, was, 1 - u, turn); wq[H] = flat; const e = this.hinge(P, s); this.wrist(P, s, e, Math.max(u, this.loaded(s, e))); this.spin(P, s); q = [...wq[H]]; }
      this.fingers(P, s, f.fl[s].map((x, i) => x + ((i > 11 ? -.1 : [0, .16, .03][i % 3]) - x) * u), f.wide?.[s]); held[s] = { w: ss01((u - .2) / .6), u, T: [...wp[H]], q, base: h.chains.map(c => c.map(b => P[b.i])) }; this.land(P, s, held[s]); this.elbow(P, s, was, 1 - u, turn); this.sub(P, ix['upperarm_' + s]);
    }
    this.held.set(P[ix.pelvis], held);
  }
  stretch(s, from, to, u) {
    const [a, b] = this.arm(s), S = this.wp[this.ix['upperarm_' + s]], v = sub(lerp(from, to, u), S), d = len(v), far = ss01((len(sub(to, S)) / (a + b) - 1) / .25), d0 = len(sub(from, S)), bend = Math.acos(clamp((d0 * d0 - a * a - b * b) / (2 * a * b), -1, 1)) * (1 - u), most = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(bend)), e = .16 * u * (1 - u);
    return add(S, v, 1 + far * ((d + most - Math.hypot(d - most, e)) / 2 / d - 1));
  }
  bow(s) { const { ix, wp } = this, S = wp[ix['upperarm_' + s]], u = unit(sub(wp[ix['hand_' + s]], S)), d = sub(wp[ix['lowerarm_' + s]], S); return [u, add(d, u, -dot(d, u))]; }
  elbow(P, s, was, k, near = null) {
    const { ix, wp, wq } = this, A = ix['upperarm_' + s], B = ix['lowerarm_' + s], H = ix['hand_' + s], [u, a] = this.bow(s), b = qr(qft(was[0], u), was[1]); if (len(a) < .004 || len(b) < .004) return;
    const th = Math.atan2(dot(cross(a, b), u), dot(a, b)); if (this.lifting) this.lifting['turn' + s] = th; const own = near == null ? 0 : ss01((.2 - k) / .2), by = near == null ? th * k : (th - near * (1 - k)) * (1 - own) + (th - 2 * Math.PI * Math.round((th - near) / 2 / Math.PI)) * k * own, q = [...wq[H]]; this.aim(P, A, B, H, add(sub(wp[B], a), qr(qa(u, by), a)), [...wp[H]], q); this.wrist(P, s, this.hinge(P, s)); this.spin(P, s);
  }
  heldBy(P, s) { return this.held.get(P[this.ix.pelvis])?.[s]; }
  carry(P, d) { for (const s of 'lr') { const h = this.heldBy(P, s); if (h) h.T = add(h.T, d); } }
  hold(P, s) { const h = this.heldBy(P, s); if (!h) return; const { ix, wq, wp } = this, H = ix['hand_' + s], q = qn(qs(wq[H], h.q, h.w)), T = lerp(wp[H], h.T, h.w); T[1] += Math.max(0, -this.under(this.palmBone[s], T, q)) * ss01(h.u / .6); this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, T); wq[H] = q; P[H] = this.local(H, wq[H]); this.land(P, s, h); }
  land(P, s, h) { const { ix, wq, wp } = this, H = ix['hand_' + s], left = this.conform(P, s, h) * .5 * ss01(h.u / .8); if (left < 1e-4) return; const q = wq[H], T = wp[H]; this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, [T[0], T[1] + left, T[2]]); wq[H] = q; P[H] = this.local(H, q); }
  stoop(P, off, u) {
    const { ix, wp, wq } = this, { w, at } = this.palm; for (let it = 0; it < 3; it++) { let V = [0, 0, 0], t = 0; for (const s of 'lr') { if (!at[s] || w[s] < .02) continue; const L = this.arm(s), S = wp[ix['upperarm_' + s]], v = sub(at[s].T, S), e = len(v) - (L[0] + L[1]) * .985, d = (e + Math.hypot(e, .008)) / 2, x = cross(sub(S, wp[ix.spine_01]), unit(v)), l = Math.max(.12, len(x)), a = .1 * Math.tanh(d / l / .1) * w[s] ** 2 * u; V = add(V, unit(x), a * a); t += a; } if (t < 1e-4) return;
      const a = len(V) / t; for (const b of ['spine_01', 'spine_03']) { const i = ix[b]; this.setWorld(P, i, qm(qa(unit(V), a / 2), wq[i])); this.fk(P, off, i); } }
  }
  arm(s) { const { J, ix } = this; return [len(sub(J[ix[`lowerarm_${s}`]], J[ix[`upperarm_${s}`]])), len(sub(J[ix[`hand_${s}`]], J[ix[`lowerarm_${s}`]]))]; }
  get palmBone() {
    return this.flat ??= Object.fromEntries(['l', 'r'].map(s => {
      const { J, R, ix, c } = this, i = ix['hand_' + s], g = s === 'l' ? -1 : 1, k = n => sub(this.knuckle(n, s), J[i]), m = k('middle'), fwd = unit(m), G = this.G?.['L' + s], flesh = b => { const o = []; if (G) for (let e = 0; e < G.n; e++) if (G.b[e] === b) for (let q = 0; q < 4; q++) if (G.wi[e * 4 + q] === b && G.ww[e * 4 + q]) { o.push([...G.l.slice(e * 12 + q * 3, e * 12 + q * 3 + 3)]); break; } return o; };
      let n = mul(unit(cross(k('index'), k('pinky'))), g); const pts = [i, ...FG.map(f => ix[`${f}_metacarpal_${s}`])].filter(b => b != null).flatMap(b => flesh(b).map(p => qr(qi(R[i]), sub(add(J[b], qr(R[b], p)), J[i])))), P = pts.map(p => qr(R[i], p)), side = unit(add(k('index'), k('pinky'), -1)), L = len(m), deep = (f, d) => { let b = null, x = -9; for (const p of P) if (f(p)) { const y = dot(p, d); if (y > x) { x = y; b = p; } } return b; };
      for (let it = 0; it < 5; it++) { const a = p => dot(p, fwd) / L, l = p => dot(sub(p, m), side), h = deep(p => a(p) < .45, n), x = deep(p => a(p) > .7 && l(p) > .008, n), y = deep(p => a(p) > .7 && l(p) < -.008, n); if (!h || !x || !y) break; let e = unit(cross(sub(x, h), sub(y, h))); if (dot(e, n) < 0) e = mul(e, -1); if (dot(e, n) < .85) break; n = unit(add(n, e)); }
      let high = Math.max(.02, ...P.map(p => dot(p, n))); if (!P.length || high > .12) high = .04; const down = dot(m, n), F = qm(qi(frame(m, n)), R[i]);
      const chains = [...FG, TH].map(f => [1, 2, 3].map(e => { const j = ix[`${f}_0${e}_${s}`]; return { i: j, v: e > 1 ? this.lp[j] : qr(qi(R[i]), sub(J[j], J[i])), pts: flesh(j) }; }));
      return [s, { F, high, knuckle: high - down, long: Math.sqrt(Math.max(0, L * L - down * down)), mid: qr(qi(R[i]), m), pts, chains }];
    }));
  }
  handLow(s) { const { ix, wq, wp } = this, h = this.palmBone[s], H = ix['hand_' + s]; let y = 9; if (wp[H][1] > .3) return y; for (const v of h.pts) y = Math.min(y, wp[H][1] + qr(wq[H], v)[1]); for (const c of h.chains) for (const b of c) for (const v of b.pts) y = Math.min(y, wp[b.i][1] + qr(wq[b.i], v)[1]); return y; }
  overFloor(P) {
    if (!this.palm || !this.G) return; const { ix, wp, wq } = this; for (const s of 'lr') for (let it = 0; it < 3; it++) {
      const H = ix['hand_' + s], h = this.heldBy(P, s), e = it ? .001 : .002 + .006 * (1 - (h?.w || 0)), low = -this.handLow(s) - .0025 - .006 * (h?.w || 0) ** 3 , up = low < -.03 ? 0 : (low + Math.hypot(low, e)) / 2 * ss01((low + .03) / .02); if (up < 2e-4) break;
      const q = [...wq[H]], was = this.bow(s); this.reach(P, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, add(wp[H], [0, up, 0])); wq[H] = q; this.elbow(P, s, was, 1); wq[H] = q; P[H] = this.local(H, q); this.spin(P, s); this.sub(P, ix['upperarm_' + s]); if (h) h.T = add(h.T, [0, up, 0]);
    }
  }
  under(h, T, q) { let y = 9; for (const p of h.pts) { const e = qr(q, p)[1]; if (e < y) y = e; } return y > 8 ? 0 : T[1] + y; }
  conform(P, s, h) {
    const H = this.ix['hand_' + s], Q0 = this.wq[H], T0 = this.wp[H], press = -.0015, C = this.palmBone[s].chains; let left = 0; if (T0[1] > .3) { h.base.forEach((b, f) => b.forEach((q, k) => P[C[f][k].i] = q)); return 0; }
    C.forEach((c, f) => {
      const b = h.base[f], thumb = f === 4, B = add(T0, qr(Q0, c[0].v)), q1 = qm(Q0, c[0].L ??= qm(qi(this.R[H]), this.R[c[0].i])), base = qm(q1, b[0]); if (!c[2].pts.length) return;
      const far = [], y = [0, 1, 0]; let q = ID, v = [0, 0, 0]; c.forEach((x, k) => { if (k) { v = add(v, qr(q, x.v)); q = qm(qm(q, this.L[x.i]), b[k]); } for (const p of x.pts) if (k || (!thumb && p[1] > .6 * c[1].v[1])) far.push(add(v, qr(q, p))); });
      const W = far.map(p => qr(base, p)), dir = W.reduce((a, p) => add(a, p), [0, 0, 0]), ax = thumb ? unit(cross(qr(Q0, h.n ??= qr(qi(this.palmBone[s].F), [-1, 0, 0])), dir)) : qr(base, [1, 0, 0]), low = a => { const co = Math.cos(a), si = Math.sin(a); let m = 9; for (const p of W) { const e = p[1] * co + (ax[2] * p[0] - ax[0] * p[2]) * si + ax[1] * dot(ax, p) * (1 - co); if (e < m) m = e; } return B[1] + m; };
      const now = thumb ? 0 : 2 * Math.atan2(b[0][0], b[0][3]), lo = (thumb ? -55 : -50) * D - now, hi = (thumb ? 30 : 55) * D - now; let a = lo, z, most = low(lo); for (let x = lo + .12; x < hi; x += .12) { const y = low(x); if (y > most) { most = y; a = x; } } const lvl = Math.min(press, most - .002); z = a; while (z < hi && low(z) > lvl) { a = z; z += .12; } for (let it = 0; it < 9; it++) { const m = (a + z) / 2; if (low(m) > lvl) a = m; else z = m; }
      const gap = low(0), turn = a < 0 ? a * ss01(-gap / (.045 * -a)) * ss01((h.u - .1) / .6) : a * h.u * h.u * (1 - ss01((gap - .02) / .03)); P[c[0].i] = qm(qa(qr(qi(q1), ax), turn), b[0]); P[c[1].i] = b[1]; P[c[2].i] = b[2]; if (a < 0) left = Math.max(left, lvl - low(turn));
    }); return left;
  }
  wrist(P, s, q, load = Math.max(this.heldBy(P, s)?.w || 0, this.loaded(s, q))) {
    const i = this.ix['hand_' + s], l = this.local(i, qn(q)), t = twistOf(l), sw = qn(qm(l, qa([0, 1, 0], -t))), a = 2 * Math.acos(clamp(Math.abs(sw[3]), 0, 1)), sg = sw[3] < 0 ? -1 : 1, n = Math.hypot(sw[0], sw[1], sw[2]) || 1, soft = (x, m) => { const y = Math.abs(x), k = m * .7; return y < k ? x : Math.sign(x) * (k + (m - k) * Math.tanh((y - k) / (m - k))); }; const X = sw[0] / n * a * sg, Z = sw[2] / n * a * sg, roll = soft(t, 105 * D) * round(t, 2.1);
    const lim = (tilt, bend) => { const x = soft(X, tilt), z = soft(Z, bend), b = Math.hypot(x, z); return b > 1e-5 ? qa([x, 0, z], b) : ID; }; let r = lim(38 * D, (74 + 40 * load) * D);
    if (load > 1e-3) { const c = Math.cos(t), e = Math.sin(t), x = soft(X * c - Z * e, 38 * D), z = soft(X * e + Z * c, 108 * D), x1 = x * c + z * e, z1 = z * c - x * e, b = Math.hypot(x1, z1); r = qs(r, b > 1e-5 ? qa([x1, 0, z1], b) : ID, load); }
    P[i] = qm(r, qa([0, 1, 0], roll)); this.wq[i] = qm(qm(this.wq[this.c.parent[i]], this.L[i]), P[i]);
  }
  loaded(s, q) { const y = this.wp[this.ix['hand_' + s]][1]; if (y > .2) return 0; return ss01((.2 - y) / .1) * ss01((-qr(qm(q, qi(this.palmBone[s].F)), [1, 0, 0])[1] - .5) / .35); }
  leg(s) { const { J, ix } = this; return [len(sub(J[ix[`calf_${s}`]], J[ix[`thigh_${s}`]])), len(sub(J[ix[`foot_${s}`]], J[ix[`calf_${s}`]]))]; }
  reach(P, a, b, e, T, pole = null) {
    const { ix, wq, wp } = this, A = ix[a], B = ix[b], E = ix[e], S = wp[A], M = wp[B], X = wp[E], l1 = len(sub(M, S)), l2 = len(sub(X, M)), mn = a[0] === 't' ? Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * FOLD) * .97 : Math.abs(l1 - l2) + .01; let v = sub(T, S); if (a[0] === 't' && len(v) < mn) { const w = ss01((mn - len(v)) / (mn * .7)); v = lerp(v, sub(X, S), w); } const u = unit(v), eq = wq[E], full = (l1 + l2) * .9985, soft = full * (a[0] === 't' ? (this.ease ?? .013) + this.airy(T[1]) : .02), d0 = len(v), d1 = d0 > full - soft ? full - soft * Math.exp(-(d0 - full + soft) / soft) : d0, dist = Math.max(d1, mn);
    let bend = sub(M, add(S, u, dot(sub(M, S), u))); const leg = a.startsWith('thigh'), fr = qr(qm(wq[A], qi(this.R[A])), [0, 0, leg ? 1 : -1]); if (leg) { const fp = add(fr, u, -dot(fr, u)), f = unit(fp), c = dot(bend, f), w = ss01((len(fp) - .15) / .5); bend = add(bend, f, w * (.05 - Math.min(0, c))); } if (pole) bend = add(bend, pole); if (len(bend) < 1e-3) bend = fr; bend = unit(add(bend, u, -dot(bend, u))); const c = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), M2 = add(add(S, u, l1 * c), bend, l1 * Math.sqrt(Math.max(0, 1 - c * c))), T2 = add(S, u, dist);
    this.aim(P, A, B, E, M2, T2, eq); if (leg) { this.hinge(P, a.at(-1), 'leg'); this.ankle(P, a.at(-1), eq); }
  }
  ankle(P, s, eq) {
    const { wq, wp, ix, R } = this, A = ix['thigh_' + s], B = ix['calf_' + s], E = ix['foot_' + s], l = this.L[E], le = qi(l), soft = (x, m, k) => { const y = Math.abs(x), a = m - k; return y < a ? x : Math.sign(x) * (a + k * Math.tanh((y - a) / k)); }, turned = () => { const q = qm(qm(l, qm(qi(qm(wq[B], l)), eq)), le); return { q, t: twistOf(q) }; };
    let { q, t } = turned(); const k = round(t, 2.2), more = (t - soft(t, 34 * D, 10 * D)) * k; if (Math.abs(more) > 1e-4) { const v1 = unit(sub(wp[B], wp[A])), v2 = unit(sub(wp[E], wp[B])), bent = Math.acos(clamp(dot(v1, v2), -1, 1)), g = soft(more, (62 - 34 * ss01((bent / D - 20) / 60)) * D, 14 * D), u = unit(sub(wp[E], wp[A])), r = qa(u, g); this.setWorld(P, A, qm(r, wq[A])); this.setWorld(P, B, qm(r, wq[B])); wp[B] = add(wp[A], qr(r, sub(wp[B], wp[A]))); ({ q, t } = turned()); }
    const sw = qn(qm(q, qa([0, 1, 0], -t))), m = 2 * Math.acos(clamp(Math.abs(sw[3]), 0, 1)), n = (Math.hypot(sw[0], sw[1], sw[2]) || 1) * (sw[3] < 0 ? -1 : 1), x = sw[0] / n * m, z = sw[2] / n * m, t1 = t + (soft(t, 40 * D, 10 * D) - t) * round(t, 2.2), x1 = x < 0 ? soft(x, 50 * D, 14 * D) : soft(x, 66 * D, 12 * D), z1 = soft(z, 38 * D, 12 * D);
    if (Math.abs(t1 - t) + Math.abs(x1 - x) + Math.abs(z1 - z) > 1e-4) { const b = Math.hypot(x1, z1), d = qm(b > 1e-5 ? qa([x1 / b, 0, z1 / b], b) : ID, qa([0, 1, 0], t1)); eq = qn(qm(qm(wq[B], d), l)); }
    this.setWorld(P, E, eq);
  }
  airy(y) { return .02 * ss01((y - .35) / .35); }
  slack(a, b, e) { const { ix, wp } = this, S = wp[ix[a]], M = wp[ix[b]], X = wp[ix[e]], full = (len(sub(M, S)) + len(sub(X, M))) * .9985, soft = full * ((this.ease ?? .013) + this.airy(X[1])), d = len(sub(X, S)), k = full - d; return k < soft ? Math.max(0, full - soft - soft * Math.log(Math.max(k, soft * .01) / soft) - d) : 0; }
  aim(P, A, B, E, M2, T2, eq) {
    const { wq, wp } = this, S = wp[A], M = wp[B], X = wp[E]; const q1 = qn(qm(qft(unit(sub(M, S)), unit(sub(M2, S))), wq[A])), bq = wq[B]; this.setWorld(P, A, q1); const q2 = qn(qm(qft(unit(sub(X, M)), unit(sub(T2, M2))), bq)); this.setWorld(P, B, q2); wp[B] = M2; this.setWorld(P, E, eq); wp[E] = T2;
  }
  fingers(P, s, v, wide = null) {
    const F = this.fist, g = s === 'l' ? 1 : -1, fat = clamp(this.fat || 0, 0, 1.5), k5 = Math.min(1, fat / .5), lim = 1 - .05 * k5 - .04 * Math.max(0, fat - .5), limT = (this.c.sex === 'female' ? .85 : 1) * (1 - k5) + .8 * k5;
    let flat = 0, over = ss01((v[12] - .55) / .4); FG.forEach((f, i) => { const u = [0, 0, 0]; let c = 0; for (let k = 0; k < 3; k++) { const mx = F[i * 4 + k] * D, rest = this.curl[`${f}${k + 1}${s}`]; u[k] = clamp((v[i * 3 + k] - rest) / mx, (-rest - .14) / mx, 1); c += clamp(u[k], 0, 1) / 3; } const e = clamp((c - .62) / .2, 0, 1), sn = e * e * (3 - 2 * e); for (let k = 0; k < 3; k++) P[this.ix[`${f}_0${k + 1}_${s}`]] = qa([1, 0, 0], (u[k] * F[i * 4 + k] * (1 - sn) + F[21 + i * 3 + k] * sn) * D * (u[k] > 0 ? lim : 1)); c += (1 - c) * sn; if (i < 2) over *= sn; const open = ss01(-(u[0] + u[1]) * 2.2); flat += open / 4; const p = this.away[f + s], w = wide?.[i > 1 ? i - 1 : i]; P[this.ix[`${f}_01_${s}`]] = qm(qa([0, 0, 1], i !== 1 && w === w && w !== undefined ? -Math.sign(p) * (Math.abs(p) - w * D) * (1 - c) : this.close[f + s] * (1 - c) * (.82 - .5 * open)), qm(P[this.ix[`${f}_01_${s}`]], qa([0, 0, 1], g * (F[i * 4 + 3] * (1 - k5) + [6.3, -8.2, -.3, -1.7][i] * k5) * D * c * c))); });
    const t0 = clamp(v[12], -.5, 1), t = (t0 + .24 * (1 - Math.abs(t0)) * (1 - flat)) * (t0 > 0 ? limT : 1), [x, y, z, m, e] = [16, 17, 18, 19, 20].map((j, k) => (F[j] * t + [0, 0, 0, 5, 6][k] * (1 - t)) * (1 - over) + F[j + 17] * over); P[this.ix[`thumb_01_${s}`]] = qm(qm(qa([0, 0, 1], g * z * D), qa([0, 1, 0], g * y * D)), qa([1, 0, 0], x * D)); P[this.ix[`thumb_02_${s}`]] = qa([1, 0, 0], m * D); P[this.ix[`thumb_03_${s}`]] = qa([1, 0, 0], e * D);
  }
  hand(P, s, u) { const v = []; FG.forEach((f, i) => { for (let k = 0; k < 3; k++) v.push(this.curl[`${f}${k + 1}${s}`] + u[i] * this.fist[i * 4 + k] * D); }); v.push(u[4]); this.fingers(P, s, v); }
  still(E) { const P = Array.from({ length: this.n }, () => ID); for (const n in E) { if (n === '_hand') continue; const i = this.ix[n]; let q = ID; for (const [m, a, d] of E[n]) q = qm(qa(m === 'G' ? qr(qi(this.R[i]), a) : a, d * D), q); P[i] = q; } if (E._hand) for (const s of 'lr') this.hand(P, s, E._hand[s]); this.fk(P); for (const s of 'lr') this.girdle(P, s); return P; }
  stand(P) { this.fk(P, [0, 0, 0]); let y = 9; for (const g of [this.G.Fl, this.G.Fr]) { this.place(g); y = Math.min(y, this.lowest(g)); } return [0, -y, 0]; }
  reachOf(s, q) { const { ix, R, wq } = this, g = s === 'l' ? 1 : -1, k = ix.spine_05, d = qr(qm(R[k], qi(q || R[k])), qr(q ? wq[ix['upperarm_' + s]] : R[ix['upperarm_' + s]], [0, 1, 0])), t = clamp((Math.acos(clamp(-d[1], -1, 1)) / D - 42) / 128, 0, 1), side = 1 - ss01((Math.abs(d[1]) - .55) / .45); return [31 * Math.pow(t, 1.2) - 2.5 * clamp(-d[1] - .75, 0, .25) * 4, (13 * ss01((d[2] - .15) / .85) + 9 * ss01(-d[0] * g / .7) - 8 * ss01((-d[2] - .2) / .6)) * side]; }
  girdle(P, s) {
    const { ix, R, wq } = this, g = s === 'l' ? 1 : -1, c = ix['clavicle_' + s], u = ix['upperarm_' + s], k = ix.spine_05, W = wq[u], a = this.reachOf(s, wq[k]), z = (this.reach0 ??= {})[s] ??= this.reachOf(s), ch = qm(wq[k], qi(R[k])), y0 = qr(R[c], [0, 1, 0]), y = qr(qi(ch), qr(wq[c], [0, 1, 0]));
    const e0 = (Math.asin(clamp(y[1], -1, 1)) - Math.asin(clamp(y0[1], -1, 1))) / D, p0 = (Math.atan2(y[2], y[0] * g) - Math.atan2(y0[2], y0[0] * g)) / D, more = (want, has) => want > 0 ? Math.max(0, want - Math.max(0, has)) : Math.min(0, want - Math.min(0, has)), e = e0 > 32 ? 32 - e0 : more(a[0] - z[0], e0), p = more(a[1] - z[1], p0);
    const q = qm(ch, qm(qm(qa([0, 1, 0], -p * g * D), qa([0, 0, 1], e * g * D)), qi(ch))); this.setWorld(P, c, qn(qm(q, wq[c]))); P[u] = this.local(u, W); wq[u] = W;
  }
  twists(P) { for (const s of 'lr') { this.spin(P, s); const t = P[this.ix['thigh_' + s]], w = twistOf(t); P[this.ix['thigh_twist_01_' + s]] = qa([0, 1, 0], w * -.75); P[this.ix['thigh_twist_02_' + s]] = qa([0, 1, 0], w * -.38); { const F = this.ix['foot_' + s], l = this.L[F]; P[this.ix['calf_twist_01_' + s]] = qa([0, 1, 0], twistOf(qm(qm(l, P[F]), qi(l))) * .5); } P[this.ix['hip_mid_' + s]] = qs(ID, qm(t, qa([0, 1, 0], -w)), .5); P[this.ix['knee_mid_' + s]] = qs(ID, P[this.ix['calf_' + s]], .5); } }
  spin(P, s) {
    const { ix, wq, wp, L, c } = this, u = P[ix['upperarm_' + s]], w = twistOf(u), h = twistOf(P[ix['hand_' + s]]), m = ix['shoulder_mid_' + s], p = c.parent[m]; P[ix['upperarm_twist_01_' + s]] = qa([0, 1, 0], w * -.8); P[ix['upperarm_twist_02_' + s]] = qa([0, 1, 0], w * -.4); P[ix['lowerarm_twist_02_' + s]] = qa([0, 1, 0], h * .35); P[ix['lowerarm_twist_01_' + s]] = qa([0, 1, 0], h * .72);
    P[m] = qs(ID, qm(u, qa([0, 1, 0], -w)), .5); P[ix['elbow_mid_' + s]] = qs(ID, P[ix['lowerarm_' + s]], .5); wq[m] = qm(qm(wq[p], L[m]), P[m]); wp[m] = wp[ix['upperarm_' + s]];
    const M = ix['wrist_mid_' + s], F = ix['wrist_mid_front_' + s], B = ix['wrist_mid_back_' + s], H = ix['hand_' + s], T = ix['lowerarm_twist_01_' + s]; if (M == null) return; const q = qm(qi(qm(qm(L[T], P[T]), L[M])), qm(L[H], P[H])), sw = qm(q, qa([0, 1, 0], -twistOf(q))), v = this.lp[F], g = Math.sign(v[0]), a = clamp(2 * Math.atan2(sw[2] * Math.sign(sw[3] || 1), Math.abs(sw[3])) * g, -1.9, 1.9) , b = Math.abs(a), fold = b * b / (b + .3) * .34, round = (1 / Math.cos(a / 2) - 1) * (a > 0 ? .75 : .5);
    P[M] = qs(ID, q, .5); for (const [i, way] of [[F, -1], [B, 1]]) { const [x, y] = this.lp[i]; P[i] = qa([0, 0, 1], g * way * Math.asin(Math.min(.7, Math.abs(x / y) * (a * way > 0 ? fold : round)))); }
  }

  contact(surfaces) {
    const { c, ix, J } = this, grp = c.bones.map(n => { const b = n.split('_')[0], s = n.at(-1); if (n.startsWith('hair') || n.startsWith('ik_') || /^(tongue|eye|teeth|jaw_t)/.test(n)) return null; if (b === 'upperarm' || b === 'shoulder' || b === 'elbow' || n.startsWith('soft_arm')) return 'U' + s; if (['lowerarm', 'wrist', 'hand', ...FG, TH].includes(b)) return 'L' + s; return 'T'; }), G = { T: new Map(), Ul: new Map(), Ur: new Map(), Ll: new Map(), Lr: new Map() };
    const tip = i => [J[i][0] + c.T[i * 3] - c.H[i * 3], J[i][1] + c.T[i * 3 + 1] - c.H[i * 3 + 1], J[i][2] + c.T[i * 3 + 2] - c.H[i * 3 + 2]], seg = c.bones.map((_, i) => { const e = sub(tip(i), J[i]); return [J[i][0], J[i][1], J[i][2], e[0], e[1], e[2], 1 / (dot(e, e) || 1)]; });
    for (const S of surfaces) for (let v = 0, k = 0; v < S.n; v++, k += 3) {
      const b = S.ji[v * 4], g = grp[b]; if (!g || (S.skip && S.skip[v])) continue; const x = S.V[k], y = S.V[k + 1], z = S.V[k + 2], q = seg[b], t = clamp(((x - q[0]) * q[3] + (y - q[1]) * q[4] + (z - q[2]) * q[5]) * q[6], 0, 1), rx = x - q[0] - q[3] * t, ry = y - q[1] - q[4] * t, rz = z - q[2] - q[5] * t, r = Math.sqrt(rx * rx + ry * ry + rz * rz);
      if (rx * S.N[k] + ry * S.N[k + 1] + rz * S.N[k + 2] < .25 * r) continue;
      const cs = g[0] === 'L' ? (r > .028 ? .013 : .0085) : .017, key = (Math.round(x / cs) + 512) + (Math.round(y / cs) + 512) * 1024 + (Math.round(z / cs) + 512) * 1048576, o = G[g].get(key); if (o && o.r >= r) continue; G[g].set(key, { r, S, v, b });
    }
    this.G = {}; for (const g in G) {
      const L = [...G[g].values()], n = L.length, o = this.G[g] = { n, b: new Uint16Array(n), wi: new Uint16Array(n * 4), ww: new Float32Array(n * 4), l: new Float32Array(n * 12), nl: new Float32Array(n * 3), t: new Float32Array(n), p: new Float32Array(n * 3), nr: new Float32Array(n * 3), used: null, foot: new Uint8Array(n) }, used = new Set();
      L.forEach(({ S, v, b }, i) => { o.b[i] = b; used.add(b); o.foot[i] = /^(foot|ball|[a-z]*toe)/.test(c.bones[b]) ? (c.bones[b].endsWith('_l') ? 1 : 2) : 0; const p = [S.V[v * 3], S.V[v * 3 + 1], S.V[v * 3 + 2]]; let sw = 0; for (let q = 0; q < 4; q++) if (S.jw[v * 4 + q] > 5) sw += S.jw[v * 4 + q]; for (let q = 0; q < 4; q++) { const w = S.jw[v * 4 + q]; if (w <= 5) continue; const j = S.ji[v * 4 + q]; used.add(j); o.wi[i * 4 + q] = j; o.ww[i * 4 + q] = w / sw; o.l.set(qr(qi(this.R[j]), sub(p, J[j])), i * 12 + q * 3); } o.nl.set(qr(qi(this.R[b]), [S.N[v * 3], S.N[v * 3 + 1], S.N[v * 3 + 2]]), i * 3); const s = g[1]; if (s) { const A = J[ix[(g[0] === 'L' ? 'lowerarm_' : 'upperarm_') + s]], u = sub(J[ix[(g[0] === 'L' ? 'hand_' : 'lowerarm_') + s]], A); o.t[i] = g[0] === 'L' && !/^(lowerarm|wrist)/.test(c.bones[b]) ? 1 : clamp(dot(sub(p, A), u) / dot(u, u), 0, 1); } });
      o.used = [...used];
    }
    for (const [k, f] of [['Fl', 1], ['Fr', 2]]) { const T = this.G.T, id = []; for (let i = 0; i < T.n; i++) if (T.foot[i] === f) id.push(i); const g = { n: id.length }; for (const [q, w] of [['b', 1], ['wi', 4], ['ww', 4], ['l', 12], ['nl', 3], ['p', 3], ['nr', 3]]) { const A = g[q] = new T[q].constructor(id.length * w); id.forEach((i, j) => { for (let e = 0; e < w; e++) A[j * w + e] = T[q][i * w + e]; }); } g.used = [...new Set([...g.b, ...g.wi])]; g.foot = new Uint8Array(g.n); this.G[k] = g; }
    this.M = new Float32Array(this.n * 12); this.corr = { l: null, r: null }; this.flat = null; this.dips = new Map(); this.lifts = new Map(); return this.G;
  }
  mats(list) { const M = this.M; for (const i of list) { const [x, y, z, w] = this.wq[i], p = this.wp[i], o = i * 12; M[o] = 1 - 2 * (y * y + z * z); M[o + 1] = 2 * (x * y - z * w); M[o + 2] = 2 * (x * z + y * w); M[o + 3] = p[0]; M[o + 4] = 2 * (x * y + z * w); M[o + 5] = 1 - 2 * (x * x + z * z); M[o + 6] = 2 * (y * z - x * w); M[o + 7] = p[1]; M[o + 8] = 2 * (x * z - y * w); M[o + 9] = 2 * (y * z + x * w); M[o + 10] = 1 - 2 * (x * x + y * y); M[o + 11] = p[2]; } }
  place(g) { const M = this.M, { n, wi, ww, l, nl, b, p, nr } = g; this.mats(g.used); for (let i = 0, k = 0; i < n; i++, k += 3) { let x = 0, y = 0, z = 0; for (let q = i * 4, e = q + 4, a = i * 12; q < e; q++, a += 3) { const w = ww[q]; if (!w) continue; const o = wi[q] * 12, X = l[a], Y = l[a + 1], Z = l[a + 2]; x += w * (M[o] * X + M[o + 1] * Y + M[o + 2] * Z + M[o + 3]); y += w * (M[o + 4] * X + M[o + 5] * Y + M[o + 6] * Z + M[o + 7]); z += w * (M[o + 8] * X + M[o + 9] * Y + M[o + 10] * Z + M[o + 11]); } p[k] = x; p[k + 1] = y; p[k + 2] = z; const o = b[i] * 12, X = nl[k], Y = nl[k + 1], Z = nl[k + 2]; nr[k] = M[o] * X + M[o + 1] * Y + M[o + 2] * Z; nr[k + 1] = M[o + 4] * X + M[o + 5] * Y + M[o + 6] * Z; nr[k + 2] = M[o + 8] * X + M[o + 9] * Y + M[o + 10] * Z; } }
  grid(groups, centres, rad) {
    const h = this.hash ??= { head: new Int32Array(8192), next: new Int32Array(1), id: new Int32Array(1), seen: new Int32Array(8192), near: new Uint8Array(8192) , P: new Float32Array(3), N: new Float32Array(3), n: 0 }; let tot = 0; for (const g of groups) tot += g.n; const o = h; if (o.next.length < tot) { o.next = new Int32Array(tot); o.id = new Int32Array(tot); o.P = new Float32Array(tot * 3); o.N = new Float32Array(tot * 3); } o.head.fill(-1); o.near.fill(0); let m = 0; const r2 = rad * rad, lo = [0, 1, 2].map(e => Math.min(...centres.map(q => q[e])) - rad), hi = [0, 1, 2].map(e => Math.max(...centres.map(q => q[e])) + rad), [x0, y0, z0] = lo, [x1, y1, z1] = hi;
    for (const g of groups) for (let i = 0, k = 0; i < g.n; i++, k += 3) { const x = g.p[k], y = g.p[k + 1], z = g.p[k + 2]; if (x < x0 || x > x1 || y < y0 || y > y1 || z < z0 || z > z1) continue; let ok = false; for (const q of centres) { const a = x - q[0], b = y - q[1], c = z - q[2]; if (a * a + b * b + c * c < r2) { ok = true; break; } } if (!ok) continue; const cx = Math.floor(x * 20), cy = Math.floor(y * 20), cz = Math.floor(z * 20), c = this.cell(cx, cy, cz); if (o.head[c] < 0 || o.seen[c] !== cx * 4096 + cy * 64 + cz) { o.seen[c] = cx * 4096 + cy * 64 + cz; for (let u = 0; u < 81; u += 3) o.near[this.cell(cx + NEAR[u], cy + NEAR[u + 1], cz + NEAR[u + 2])] = 1; } o.P[m * 3] = x; o.P[m * 3 + 1] = y; o.P[m * 3 + 2] = z; o.N[m * 3] = g.nr[k]; o.N[m * 3 + 1] = g.nr[k + 1]; o.N[m * 3 + 2] = g.nr[k + 2]; o.id[m] = i; o.next[m] = o.head[c]; o.head[c] = m++; } o.n = m; return m;
  }
  cell(a, b, c) { return ((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & 8191; }
  hits(g, tmin, upper, pad, A, scale, last = null) {
    const { head, next, P, N } = this.hash, p = g.p;
    for (let i = 0, k = 0; i < g.n; i++, k += 3) {
      const t = g.t[i]; if (t < tmin) continue; const x = p[k], y = p[k + 1], z = p[k + 2], cx = Math.floor(x * 20), cy = Math.floor(y * 20), cz = Math.floor(z * 20); if (!this.hash.n || !this.hash.near[this.cell(cx, cy, cz)]) { if (last) last.at[i] = -1; continue; } let m = .0064, b = -1; if (last && last.at[i] >= 0) { const q = last.at[i] * 3, a = x - last.g.p[q], c = y - last.g.p[q + 1], e = z - last.g.p[q + 2], l = a * a + c * c + e * e + 1e-9; if (l < m && Math.abs(Math.floor(last.g.p[q] * 20) - cx) < 2 && Math.abs(Math.floor(last.g.p[q + 1] * 20) - cy) < 2 && Math.abs(Math.floor(last.g.p[q + 2] * 20) - cz) < 2) m = l; } const fx = x / .05 - cx, fy = y / .05 - cy, fz = z / .05 - cz;
      if (this.hash.n) for (let w = 0; w < 27; w++) { const u = w * 3, a = NEAR[u], e = NEAR[u + 1], f = NEAR[u + 2], ga = a < 0 ? fx : a ? 1 - fx : 0, ge = e < 0 ? fy : e ? 1 - fy : 0, gf = f < 0 ? fz : f ? 1 - fz : 0; if ((ga * ga + ge * ge + gf * gf) * .0025 >= m) continue; for (let j = head[((((cx + a) * 73856093) ^ ((cy + e) * 19349663) ^ ((cz + f) * 83492791)) & 8191)]; j >= 0; j = next[j]) { const X = x - P[j * 3], Y = y - P[j * 3 + 1], Z = z - P[j * 3 + 2], q = X * X + Y * Y + Z * Z; if (q < m) { m = q; b = j; } } }
      if (last) last.at[i] = b < 0 ? -1 : this.hash.id[b]; if (b < 0) continue; const nx = N[b * 3], ny = N[b * 3 + 1], nz = N[b * 3 + 2], d = (x - P[b * 3]) * nx + (y - P[b * 3 + 1]) * ny + (z - P[b * 3 + 2]) * nz - pad; if (d >= 0) continue; if (!upper && t < 1 && -d > .004 && t < A.tm) { A.tm = t; A.en = [nx, ny, nz]; } this.push(A, nx, ny, nz, -d * scale, upper ? 0 : t, upper ? t : 1 - t); if (-d > A.max) A.max = -d;
    }
  }
  push(A, x, y, z, k, h, e) { A.n++; const a = k * k * h, b = k * k * e; A.H[0] += x * a; A.H[1] += y * a; A.H[2] += z * a; A.E[0] += x * b; A.E[1] += y * b; A.E[2] += z * b; if (k * h > A.hm) A.hm = k * h; if (k * e > A.em) A.em = k * e; }
  solveArms(P, off, dt = 0, iters = dt > 0 ? 14 : 45) {
    if (!this.G) return 0; const { G, ix, wp } = this; this.fk(P, off); this.place(G.T); let left = 0; const pad = .0025, st = {};
    for (const s of 'lr') { const E = wp[ix['lowerarm_' + s]], H = wp[ix['hand_' + s]], c = this.corr[s]; st[s] = { E, H }; if (c && dt > 0) { const k = Math.exp(-dt * 7); if (len(c.E) + len(c.H) > 1e-4) this.move(P, s, add(E, c.E, k), add(H, c.H, k)); } }
    for (const s of 'lr') for (const g of [G['U' + s], G['L' + s]]) { this.place(g); g.last ??= { g: G.T, at: new Int32Array(g.n).fill(-1) }; }
    for (let it = 0; it < iters; it++) {
      let any = false, worst = 0; for (const s of 'lr') {
        if (this.heldBy(P, s)?.w > .5) continue; const o = s === 'l' ? 'r' : 'l', L = G['L' + s], U = G['U' + s], h = wp[ix['hand_' + s]], e = wp[ix['lowerarm_' + s]], f = wp[ix['middle_02_' + s]], cs = [h, f, e, lerp(h, e, .5)], A = { H: [0, 0, 0], E: [0, 0, 0], hm: 0, em: 0, n: 0, max: 0, tm: 2, en: null };
        this.grid([G.T], cs, .16); this.hits(L, .12, false, pad, A, 1, L.last); this.hits(U, .55, true, -.004, A, 1, U.last);
        if (!this.touch) { this.grid([G['L' + o], G['U' + o]], cs, .16); this.hits(L, .22, false, .001, A, .6); }
        for (let i = 0, k = 1; i < L.n; i++, k += 3) if (L.p[k] < .002) { this.push(A, 0, 1, 0, .002 - L.p[k], L.t[i], 1 - L.t[i]); A.max = Math.max(A.max, .002 - L.p[k]); }
        for (let i = 0, k = 1; i < U.n; i++, k += 3) if (U.p[k] < .002 && U.t[i] > .5) { this.push(A, 0, 1, 0, .002 - U.p[k], 0, U.t[i]); A.max = Math.max(A.max, .002 - U.p[k]); }
        if (!A.n) continue; any = true; worst = Math.max(worst, A.max); if (it >= 5 && A.max > .015 && A.en) { const k = Math.min(.05, A.max * 1.2); this.move(P, s, add(e, A.en, k * .35), add(h, A.en, k)); this.place(L); this.place(U); continue; }
        const v = (V, m) => len(V) > 1e-9 ? mul(unit(V), Math.min(.06, m * 1.05 + .0004)) : [0, 0, 0]; this.move(P, s, add(e, v(A.E, A.em)), add(h, v(A.H, A.hm))); this.place(L); this.place(U);
      } left = worst; if (!any) break;
    }
    for (const s of 'lr') this.corr[s] = { E: sub(wp[ix['lowerarm_' + s]], st[s].E), H: sub(wp[ix['hand_' + s]], st[s].H) }; return left;
  }
  depths() { const { G, ix, wp } = this; this.place(G.T); return ['l', 'r'].map(s => { this.place(G['U' + s]); this.place(G['L' + s]); const h = wp[ix['hand_' + s]], e = wp[ix['lowerarm_' + s]], A = { H: [0, 0, 0], E: [0, 0, 0], hm: 0, em: 0, n: 0, max: 0, tm: 2, en: null }; this.grid([G.T], [h, wp[ix['middle_02_' + s]], e, lerp(h, e, .5)], .16); this.hits(G['L' + s], .12, false, 0, A, 1); return A.max; }); }
  lowest(g) { let y = 9; for (let i = 0; i < g.n; i++) if (!g.foot[i] && g.p[i * 3 + 1] < y) y = g.p[i * 3 + 1]; return y; }
  floor(P, off, tgt) {
    const { G, ix, J } = this; this.fk(P, off); if (off[1] < -.1 * J[ix.pelvis][1]) for (let it = 0; it < 6; it++) { this.place(G.T); let y = this.lowest(G.T); for (const g of [G.Ul, G.Ur]) { this.place(g); for (let i = 0; i < g.n; i++) if (g.t[i] < .6 && g.p[i * 3 + 1] < y) y = g.p[i * 3 + 1]; } if (y > -.001) break; off = [off[0], off[1] - y * 1.05, off[2]]; this.fk(P, off); if (tgt) { for (const s of 'lr') this.reach(P, `thigh_${s}`, `calf_${s}`, `foot_${s}`, tgt[s]); this.fk(P, off); } }
    for (let it = 0; it < 2; it++) { let any = false; for (const s of 'lr') { const g = G['F' + s]; this.place(g); const y = this.lowest(g); if (y < -.0005) { any = true; const f = this.wp[ix['foot_' + s]]; this.reach(P, `thigh_${s}`, `calf_${s}`, `foot_${s}`, [f[0], f[1] - y, f[2]]); } } if (!any) break; this.fk(P, off); } return off;
  }
  headUp(P, off) {
    const { ix, wp, wq } = this; if (!this.G || wp[ix.head][1] > .32) return; const nk = ['neck_01', 'neck_02', 'head'].map(n => ix[n]); for (let it = 0; it < 5; it++) { const low = [0, 0, 0], y = this.skull(low), e = .001 - y; if (e < -.02) return; const d = (e + Math.hypot(e, .003)) / 2; if (d < 5e-4) return;
      const N = wp[nk[1]], l = sub(low, N), tuck = qr(qm(wq[ix.spine_05], qi(this.R[ix.spine_05])), [1, 0, 0]), V = [-l[2] + tuck[0] * .05, tuck[1] * .02, l[0] + tuck[2] * .05], m = Math.max(.07, Math.hypot(l[0], l[2])), q = qa(unit(V), Math.min(.2, d / m) / 3); for (const i of nk) { this.setWorld(P, i, qm(q, wq[i])); this.fk(P, off, i); } }
  }
  frame(src, f, dt) { const a = this.retarget(src, f); if (this.G) { a.off = this.floor(a.P, a.off, a.tgt); a.left = this.solveArms(a.P, a.off, dt); } this.twists(a.P); return a; }
  move(P, s, E2, H2) { const { ix, wp, wq } = this, A = ix['upperarm_' + s], B = ix['lowerarm_' + s], firm = this.heldBy(P, s)?.w || 0; if (firm) E2 = lerp(E2, wp[B], firm); const C = ix['hand_' + s], S = wp[A], l1 = len(sub(wp[B], S)), l2 = len(sub(wp[C], wp[B])), E = add(S, unit(sub(E2, S)), l1), H = add(E, unit(sub(H2, E)), l2); this.aim(P, A, B, C, E, H, wq[C]); this.hold(P, s); this.spin(P, s); this.sub(P, A); }
  sub(P, root) { const { c, L, lp, wq, wp } = this; (this.kids ??= {}); const k = this.kids[root] ??= (() => { const o = [], s = new Set([root]); c.bones.forEach((_, i) => { if (s.has(c.parent[i])) { s.add(i); o.push(i); } }); return o; })(); for (const i of k) hang(wq, wp, c.parent[i], i, L[i], P[i] || ID, lp[i]); }
}

const travels = (c, raw) => raw || c.loop || !c.v ? { ...c } : { ...c, v: undefined, go: c.v, palm: c.palm?.map(([s, a, b, x, z, yaw, mid]) => [s, a, b, x + c.v[0] * mid, z + c.v[1] * mid, yaw, mid]) };
export function clipLibrary(meta, buf, raw = false) {
  const nb = meta.bones.length, fsz = nb * 8 + 18 + 26, W = nb * 4 + 9 + 26; let o = 0; const dv = new DataView(buf.buffer ?? buf, buf.byteOffset ?? 0), lib = { rest: meta.rest, k0: meta.k0, bones: meta.bones, clips: {} };
  for (const c of meta.clips) { const at = o; o += c.n * fsz; lib.clips[c.id] = { ...travels(c, raw), at, dv }; }
  lib.add = (list, bytes) => { const v = bytes && new DataView(bytes.buffer, bytes.byteOffset); let a = 0; for (const c of list) { const x = lib.clips[c.id] ??= travels(c, raw); if (v) { x.at = a; x.dv = v; a += c.n * fsz; } } };
  lib.put = (c, D) => { const x = lib.clips[c.id] = { ...lib.clips[c.id], ...c, dv: true, D, path: undefined }; return x; };
  lib.has = id => !!lib.clips[id]?.dv;
  const EASE = [15, 17, 9, 19, 21, 10, 22, 23, 12, 21, 21, 12].map(x => x * D), loosen = (c, D) => {
    for (const h of [0, 13]) {
      const at = W - 26 + h; let most = 0; for (let f = 0; f < 4; f++) { let stiff = 0; for (let i = 0; i < c.n; i++) { const k = i * W + at + f * 3; if (Math.abs(D[k]) + Math.abs(D[k + 1]) + Math.abs(D[k + 2]) < .06) stiff++; } most = Math.max(most, stiff / c.n); } if (most < .12) continue; (c.loose ??= {})[h ? 'r' : 'l'] = [3.5, 3, 7];
      const turns = Math.max(1, Math.round(c.dur / 2.8)); for (let i = 0; i < c.n; i++) for (let e = 0; e < 12; e++) { const k = i * W + at + e, v = D[k], u = v - EASE[e], open = clamp(1 - v / 1.1, 0, 1); D[k] = EASE[e] + (u + Math.hypot(u, .12)) / 2 - .03 + open * .045 * Math.sin(2 * Math.PI * turns * i / Math.max(1, c.n - 1) - (e / 3 | 0) * .7 - h * .13); }
    } return D;
  };
  const decode = c => { const dv = c.dv, D = new Float32Array(c.n * W); for (let i = 0; i < c.n; i++) { let p = c.at + i * fsz, k = i * W; for (let b = 0; b < nb; b++, k += 4, p += 8) { let d = 0; for (let e = 0; e < 4; e++) { D[k + e] = dv.getInt16(p + e * 2, true) / 32767; if (i) d += D[k + e] * D[k + e - W]; } if (d < 0) for (let e = 0; e < 4; e++) D[k + e] *= -1; } for (let e = 0; e < 9; e++, p += 2) D[k++] = dv.getInt16(p, true) / 8000; for (const s of 'lr') { for (let e = 0; e < 12; e++) D[k++] = dv.getUint8(p++) / 100 - .5; D[k++] = dv.getUint8(p++) / 170 - .5; } } return raw ? D : loosen(c, D); };
  const X = new Float64Array(W);
  lib.sample = (id, time) => {
    const c = lib.clips[id], D = c.D ??= decode(c), m = c.n - 1, u = c.loop ? ((time % c.dur) + c.dur) % c.dur : clamp(time, 0, c.dur), x = u / c.dur * m, i = Math.min(m - 1, Math.floor(x)), t = x - i, w = j => (c.loop ? (j % m + m) % m : clamp(j, 0, m)) * W, a = w(i - 1), b = i * W, e = (i + 1) * W, d = w(i + 2), t2 = t * t, t3 = t2 * t, A = -.5 * t + t2 - .5 * t3, B = 1 - 2.5 * t2 + 1.5 * t3, E = .5 * t + 2 * t2 - 1.5 * t3, F = -.5 * t2 + .5 * t3; let k = 0;
    const f = { id, t: u, d: {}, foot: {}, fl: {}, dy: c.dy || 0 }; for (const n of meta.bones) { let g = 0, h = 0; for (let q = 0; q < 4; q++) { g += D[a + k + q] * D[b + k + q]; h += D[d + k + q] * D[e + k + q]; } const sa = g < 0 ? -A : A, sd = h < 0 ? -F : F, r = [0, 0, 0, 0]; for (let q = 0; q < 4; q++, k++) r[q] = D[a + k] * sa + D[b + k] * B + D[e + k] * E + D[d + k] * sd; f.d[n] = qn(r); }
    for (; k < W; k++) X[k] = D[a + k] * A + D[b + k] * B + D[e + k] * E + D[d + k] * F; k = nb * 4; const v = () => { const r = [X[k], X[k + 1], X[k + 2]]; k += 3; return r; }; f.pelvis = v(); f.foot.l = v(); f.foot.r = v(); if (c.go) for (const p of [f.pelvis, f.foot.l, f.foot.r]) { p[0] += c.go[0] * u; p[2] += c.go[1] * u; } f.fl.l = Array.from(X.subarray(k, k + 13)); f.fl.r = Array.from(X.subarray(k + 13, k + 26)); if (c.wide) { const g = q => c.wide[i * 6 + q] + (c.wide[(i + 1) * 6 + q] - c.wide[i * 6 + q]) * t; f.wide = { l: [g(0), g(1), g(2)], r: [g(3), g(4), g(5)] }; } else if (c.loose) f.wide = c.loose; return f;
  };
  return lib;
}
export function unpackMoves(clips, z) {
  const Q = 97, H = 26, fsz = 88 * 2 + 18 + H; let tot = 0; for (const c of clips) tot += c.n * fsz; const out = new Uint8Array(tot), dv = new DataView(out.buffer); let p = 0, base = 0;
  for (const c of clips) {
    const n = c.n, hi = p + Q * n, h = p + 2 * Q * n; for (let k = 0; k < Q; k++) { const s = k < 88 ? 32767 / 8192 : 2; let v = 0, d = 0; for (let i = 0; i < n; i++) { const u = z[p + k * n + i] | z[hi + k * n + i] << 8, e = (u >> 1) ^ -(u & 1); if (i) { d += e; v += d; } else v = e; dv.setInt16(base + i * fsz + k * 2, Math.max(-32767, Math.min(32767, Math.round(v * s))), true); } }
    for (let k = 0; k < H; k++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + z[h + k * n + i]) & 255; out[base + i * fsz + 194 + k] = v; } } p = h + H * n; base += n * fsz;
  } return out;
}
