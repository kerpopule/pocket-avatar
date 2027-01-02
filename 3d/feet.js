import { qa, qi, qm, qr, qn, qs, sub, add, len, cross, unit, dot, mul } from './rig.js';
const D = Math.PI / 180, cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, RATE = 30, Y = [0, 1, 0], X = [1, 0, 0], Z = [0, 0, 1], soft = (x, z) => x - z * Math.tanh(x / z);
const FLAT = {};
const GENTLE = new Set(['walk-lavish-2', 'run-start-3', 'boxing-stance', 'dance-charleston-fancy', 'throw-ball', 'boxing-combo-3', 'boxing-footwork-combo-4']);
const LEAVE = new Set(['slide-start', 'dance-breakdance-long', 'yoga-4', 'dance-breakdance-footwork-3']);
const NONE = { F: null, nf: 0 };
function soles(rig) {
  const { ix, J, R, G } = rig, o = {}; if (rig.sole?.G === G && rig.sole.J === J) return rig.sole;
  for (const s of 'lr') {
    const S = G['F' + s], g = s === 'l' ? 1 : -1, f = J[ix['foot_' + s]], b = J[ix['ball_' + s]], P = [];
    for (let i = 0; i < S.n; i++) { let t = 0, w = 0, p = null; for (let q = 0; q < 4; q++) { const m = S.ww[i * 4 + q], k = S.wi[i * 4 + q]; if (!m) continue; p ??= add(J[k], qr(R[k], [S.l[i * 12 + q * 3], S.l[i * 12 + q * 3 + 1], S.l[i * 12 + q * 3 + 2]])); w += m; if (!/^(foot|calf)/.test(rig.c.bones[k])) t += m; } if (p && p[1] < .05) P.push({ p, f: sub(p, f), b: sub(p, b), t: t / w }); }
    const z0 = Math.min(...P.map(q => q.p[2])), low = k => { const a = P.map(q => q.p).filter(k).sort((p, q) => p[1] - q[1]).slice(0, 3); return a.length ? [0, 1, 2].map(e => a.reduce((t, p) => t + p[e], 0) / a.length) : null; }, h = low(p => p[2] < z0 + .06), i = low(p => Math.abs(p[2] - b[2]) < .025 && (p[0] - b[0]) * g < -.01), u = low(p => Math.abs(p[2] - b[2]) < .025 && (p[0] - b[0]) * g > .01); if (!h || !i || !u) return null;
    let n = unit(cross(sub(u, h), sub(i, h))); if (n[1] < 0) n = n.map(v => -v); if (n[1] < .9) n = Y; const c = cross(n, Y); o[s] = { flat: qn([c[0], c[1], c[2], 1 + n[1]]), pts: P, ob: sub(b, f) };
  }
  o.G = G; o.J = J; return rig.sole = o;
}
const lowest = (o, q, k) => { let m = 9; const B = qr(q, o.ob); for (const p of o.pts) { const y = (1 - p.t) * qr(q, p.f)[1] + p.t * (B[1] + qr(k, p.b)[1]); if (y < m) m = y; } return m; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function turnOut(Q, face, smooth) {
  for (const s of 'lr') {
    const g = s === 'l' ? 1 : -1, x = Q[s].map((a, i) => g * wrap(a.yaw - face[i])), ok = x.filter((_, i) => Q[s][i].low < .12 && Math.abs(Q[s][i].pit) < 1 && Q[s][i].over > .5).sort((a, b) => a - b), m = ok.length > 5 ? ok[ok.length >> 1] : 7 * D, bias = m < 4 * D ? Math.min(50 * D, 7 * D - m) : m > 38 * D ? 38 * D - m : 0;
    const t = x.map((v, i) => { const y = v + bias, lo = -6 * D, hi = 50 * D, z = y < lo ? lo - 9 * D * Math.tanh((lo - y) / (9 * D)) : y > hi ? hi + 15 * D * Math.tanh((y - hi) / (15 * D)) : y; return cl(z - v, -60 * D, 60 * D) * ss((1.35 - Math.abs(Q[s][i].pit)) / .5) * (1 - ss((Math.abs(v) - 1.75) / .7)) * Q[s][i].over; }); smooth(t, 2).forEach((v, i) => Q[s][i].turn = g * v);
  }
}
export function swivel(H, T, k, d) { const a = unit(sub(T, H)), p = add(k, a, -dot(k, a)), q = add(d, a, -dot(d, a)), an = Math.atan2(dot(cross(p, q), a), dot(p, q)), m = 12 * D; return cl(an - cl(an, -m, m), -.95, .95) * ss((len(q) - .25) / .4) * ss((len(p) - .2) / .4) * (1 - ss((Math.abs(an) - 1.7) / .8)); }
export function apart(G, smooth, wide) {
  const push = G.map(({ l, r, side }) => {
    const min = .66 * len(l.f), v = [l.t[0] - r.t[0] + (l.f[0] - r.f[0]) / 2, 0, l.t[2] - r.t[2] + (l.f[2] - r.f[2]) / 2], dir = unit(add(v, side, .07)), high = ss((Math.abs(l.t[1] - r.t[1]) - .07) / .07); if (high > .99 || len(v) > .4) return [0, 0, 0, 0];
    const gap = d => { let m = 9; for (let i = -3; i <= 13; i += 2) for (let j = -3; j <= 13; j += 2) m = Math.min(m, Math.hypot(v[0] + dir[0] * d + l.f[0] * (i / 10 - .5) - r.f[0] * (j / 10 - .5), v[2] + dir[2] * d + l.f[2] * (i / 10 - .5) - r.f[2] * (j / 10 - .5))); return m; }; let d = 0; while (d < .24 && gap(d) < min) d += .005; return [...mul(dir, d * (1 - high)), d * (1 - high)];
  });
  const big = smooth(wide(push.map(p => p[3]), 4), 4), e = [0, 2].map(k => smooth(push.map(p => p[k]), 5)); return big.map((d, i) => { const l = Math.hypot(e[0][i], e[1][i]); return l > 1e-5 ? [e[0][i] / l * d / 2, 0, e[1][i] / l * d / 2] : [0, 0, 0]; });
}
export function* footTrack(rig, lib, id, pose) {
  if (!rig.G?.Fl || LEAVE.has(id)) return NONE; const S = soles(rig); if (!S) return NONE; const { ix, R, J } = rig, c = lib.clips[id], loop = !!c.loop, n = Math.max(4, Math.round(c.dur * RATE) + (loop ? 0 : 1)), dt = loop ? c.dur / n : c.dur / (n - 1), at = i => loop ? (i % n + n) % n : cl(i, 0, n - 1), k = J[ix.thigh_l][1] / lib.rest.thigh_l[1], V = (c.v || [0, 0]).map(v => v * k), loco = Math.hypot(...(c.go || c.v || [0])) * k > .3, kick = /kick/.test(id), fix = FLAT[id], slow = GENTLE.has(id) ? 2.6 : 1, Q = { l: [], r: [] }, hips = [];
  const smooth = (a, sg) => { const r = Math.ceil(sg * 3), g = Array.from({ length: 2 * r + 1 }, (_, d) => Math.exp(-((d - r) ** 2) / (2 * sg * sg))); return a.map((_, i) => { let x = 0, w = 0; for (let d = -r; d <= r; d++) { x += g[d + r] * a[at(i + d)]; w += g[d + r]; } return x / w; }); }, wide = (a, r) => a.map((_, i) => { let m = -9; for (let d = -r; d <= r; d++) m = Math.max(m, a[at(i + d)]); return m; });
  for (let i = 0; i < n; i++) {
    const p = pose(Math.min(i * dt, c.dur * (loop ? .999999 : 1))); rig.fk(p.P, p.off); hips.push({ head: rig.skull(), q: rig.wq[ix.pelvis].slice(), l: rig.wp[ix.thigh_l].slice(), r: rig.wp[ix.thigh_r].slice() });
    const over = ss((rig.wp[ix.pelvis][1] / J[ix.pelvis][1] - .34) / .2); for (const s of 'lr') { const f = ix['foot_' + s], b = ix['ball_' + s], W = rig.wq[f].slice(), q = qm(W, qi(R[f])), M = qm(q, qi(S[s].flat)), d = qr(M, Z), kb = qm(rig.wq[b], qi(R[b])), t = qr(qm(qi(M), qm(kb, qi(S[s].flat))), Z); const kq = qr(qm(rig.wq[ix['calf_' + s]], qi(R[ix['calf_' + s]])), Z); Q[s].push({ over, knee: kq, W, M, A: rig.wp[f].slice(), yaw: Math.atan2(d[0], d[2]), pit: Math.asin(cl(-d[1], -1, 1)), up: qr(M, Y)[1], toe: Math.atan2(t[1], t[2]), low: rig.wp[f][1] + lowest(S[s], q, kb), ball: add(rig.wp[f], qr(q, S[s].ob)) }); }
    if (i % 4 === 3) yield null;
  }
  const turned = hips.map(h => { const d = qr(qm(h.q, qi(R[ix.pelvis])), Z); return Math.atan2(d[0], d[2]); }); turnOut(Q, turned, smooth);
  const w = {}, can = a => ss((a.up - .1) / .3) * a.over, T = i => (at(i + 1) - at(i - 1) + n) % n === 2 || loop ? 2 * dt : dt; for (const s of 'lr') w[s] = Q[s].map((a, i) => { const p = Q[s][at(i - 1)], q = Q[s][at(i + 1)], v = Math.min(...['A', 'ball'].map(e => Math.hypot((q[e][0] - p[e][0]) / T(i) + V[0], (q[e][2] - p[e][2]) / T(i) + V[1]))); return (1 - ss((a.low - .03) / .045)) * (1 - ss((v - .45) / .8)) * can(a); });
  if (!loco) {
    const m = Q.l.map((a, i) => Math.min(a.low, Q.r[i].low)), stand = m.map(() => .045); for (let i = 0; i < n;) { if (m[i] < .015) { i++; continue; } let e = i, top = 0; while (e < n && m[e] >= .015) top = Math.max(top, m[e++]); if ((e - i) * dt > .5 && top < .13) stand.fill(.14, i, e); i = e; }
    for (let i = 0; i < n; i++) { const s = Q.l[i].low < Q.r[i].low ? 'l' : 'r', a = Q[s][i]; w[s][i] = Math.max(w[s][i], (1 - ss((a.low - stand[i]) / .04)) * can(a)); }
  }
  for (const s of 'lr') w[s] = fix ? w[s].fill(1) : smooth(wide(w[s], 1), slow * 1.6); if (Math.max(...w.l, ...w.r) < .02) return NONE;
  let face = 0; if (fix) { let x = 0, z = 0; for (const h of hips) { const d = qr(qm(h.q, qi(R[ix.pelvis])), Z); x += d[0]; z += d[2]; } face = Math.atan2(x, z); } const mid = [0, 2].map(e => (Q.l.reduce((t, a) => t + a.ball[e], 0) + Q.r.reduce((t, a) => t + a.ball[e], 0)) / n / 2), leg = rig.leg('l'), L = leg[0] + leg[1], rows = [], drop = [], pos = [];
  for (let i = 0; i < n; i++) {
    const row = new Float64Array(17); pos.push({}); ['l', 'r'].forEach((s, e) => {
      const a = Q[s][i], u = w[s][i], g = s === 'l' ? 1 : -1, uo = loco || kick ? u : Math.max(u, .8 * (1 - ss((a.low - .03) / .17)) * can(a)); let yaw = a.yaw + a.turn, pit = soft(a.pit, (a.pit > 0 ? 9 : loco ? 12 : 26) * D), ball = a.ball; if (fix) { yaw = face + g * fix.out * D; pit = 0; ball = [mid[0] + Math.cos(face) * g * fix.wide * L / 2, 0, mid[1] - Math.sin(face) * g * fix.wide * L / 2]; }
      const toe0 = cl(a.toe, -6 * D, 30 * D), toe = toe0 + (Math.max(0, pit) - toe0) * u, M = qs(qm(qa(Y, a.turn), a.M), qm(qa(Y, yaw), qa(X, pit)), uo), q = qm(M, S[s].flat), lo = lowest(S[s], q, qm(qm(M, qa(X, -toe)), S[s].flat)), up = Math.max(0, a.low), want = up * (1 - u) * (loco ? 1 : 1 - can(a) * (1 - ss((up - .012) / .075))), off = qr(q, S[s].ob), t = [ball[0] - off[0], want - lo, ball[2] - off[2]];
      const r = qm(qm(q, R[ix['foot_' + s]]), qi(a.W)), h = Math.hypot(r[0], r[1], r[2]), an = 2 * Math.atan2(h, Math.abs(r[3])) * (r[3] < 0 ? -1 : 1); for (let z = 0; z < 3; z++) { row[e * 7 + z] = h > 1e-7 ? r[z] / h * an : 0; row[e * 7 + 3 + z] = t[z] - a.A[z]; } row[e * 7 + 6] = toe;
      pos[i][s] = { t, f: qr(q, S[s].ob), u, d: qr(M, Z) }; }); rows.push(row); }
  const go = fix ? null : apart(pos.map((p, i) => ({ ...p, side: unit([Math.cos(turned[i]), 0, -Math.sin(turned[i])]) })), smooth, wide);
  for (let i = 0; i < n; i++) {
    const row = rows[i]; let need = 0; ['l', 'r'].forEach((s, e) => {
      const { t, u, d } = pos[i][s], a = Q[s][i], g = go && go[i], H = hips[i][s]; if (g) for (const z of [0, 2]) { const v = (e ? -1 : 1) * g[z] * a.over; t[z] += v; row[e * 7 + 3 + z] += v; }
      row[15 + e] = swivel(H, t, a.knee, d) * (fix ? 1 : a.over) * (kick ? 1 - ss((a.low - .1) / .25) : 1); const x = Math.hypot(t[0] - H[0], t[2] - H[2]), mx = L * (loco || /idle|stand|turn-in/.test(id) ? .986 : .978); need = Math.max(need, (H[1] - t[1] - Math.sqrt(Math.max(0, mx * mx - x * x))) * ss(u * 1.6));
    }); drop.push(cl(need, 0, .14));
  }
  for (let e = 0; e < 14; e++) { const a = smooth(rows.map(r => r[e]), slow * .9); rows.forEach((r, i) => r[e] = a[i]); } for (const e of [15, 16]) { const a = smooth(rows.map(r => r[e]), 2.5); rows.forEach((r, i) => r[e] = a[i]); } const room = smooth(wide(hips.map(h => -h.head), 2).map(x => -x - .01), 1.8), dr = smooth(wide(drop, 4), 2.6).map((x, i) => { const d = x - Math.max(0, room[i]); return Math.max(0, x - (d + Math.hypot(d, .01)) / 2); }); yield null;
  const F = new Float64Array(n * 17); rows.forEach((r, i) => { ['l', 'r'].forEach((s, e) => { const a = Q[s][i], h = Math.hypot(r[e * 7], r[e * 7 + 1], r[e * 7 + 2]), q = qm(h > 1e-6 ? qm(qa([r[e * 7], r[e * 7 + 1], r[e * 7 + 2]], h), a.W) : a.W, qi(R[ix['foot_' + s]])), M = qm(q, qi(S[s].flat)), y = a.A[1] + r[e * 7 + 4] + lowest(S[s], q, qm(qm(M, qa(X, -r[e * 7 + 6])), S[s].flat)); if (y < -.001) r[e * 7 + 4] -= y + .001; }); r[14] = -dr[i]; F.set(r, i * 17); });
  return { F, nf: n };
}
export function feet(rig, P, off, v, u = 1) {
  const { ix, wq, wp } = rig, T = {}, W = {}; rig.fk(P, off); ['l', 'r'].forEach((s, i) => { const f = ix['foot_' + s], o = i * 7, r = [v[o], v[o + 1], v[o + 2]], a = Math.hypot(...r); T[s] = [wp[f][0] + v[o + 3], wp[f][1] + v[o + 4], wp[f][2] + v[o + 5]]; W[s] = a > 1e-6 ? qm(qa(r, a), wq[f]) : wq[f]; });
  off[1] += v[14]; rig.ease = Math.max(rig.ease ?? 0, .02); rig.fk(P, off); ['l', 'r'].forEach((s, i) => { const A = ix['thigh_' + s], B = ix['calf_' + s], k = v[15 + i]; if (Math.abs(k) > 1e-4) { const q = qa(sub(T[s], wp[A]), k), a = qm(q, wq[A]), b = qm(q, wq[B]); rig.setWorld(P, A, a); rig.setWorld(P, B, b); } }); rig.fk(P, off);
  for (const s of 'lr') { rig.setWorld(P, ix['foot_' + s], W[s]); rig.reach(P, 'thigh_' + s, 'calf_' + s, 'foot_' + s, T[s]); }
  ['l', 'r'].forEach((s, i) => { const b = ix['ball_' + s]; const q = qa(qr(qi(rig.R[b]), [1, 0, 0]), -v[i * 7 + 6]); P[b] = u < 1 ? qs(P[b], q, u) : q; }); rig.fk(P, off); rig.headUp(P, off);
}
