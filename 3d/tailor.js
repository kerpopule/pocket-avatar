import { add, cross, dot, len, mul, qft, qr, sub, unit } from './rig.js';
import { outside } from './wardrobe.js';

const U = 2e4, K = 36, ss = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, TAU = Math.PI * 2;
export const CUTS = { wide: ['Tighter or looser', 'Tighter', 'Looser'], long: ['Shorter or longer', 'Shorter', 'Longer'], arm: ['Shorter or longer sleeves', 'Shorter', 'Longer'] };
export const cutOf = c => { const o = {}; for (const k in CUTS) { const v = Math.round(Math.max(-100, Math.min(100, +c?.[k] || 0))); if (v) o[k] = v; } return o; };
export const cutKey = (top, bottom) => { const s = c => ['wide', 'long', 'arm'].map(k => cutOf(c)[k] || 0).join('.'), a = s(top), b = s({ ...bottom, arm: 0 }); return a === '0.0.0' && b === '0.0.0' ? '' : `~${a}~${b}`; };

function way(pts) {
  const seg = pts.slice(1).map((b, i) => { const a = pts[i], v = sub(b, a), l = len(v); return { a, u: mul(v, 1 / l), l }; }); let s = 0; for (const g of seg) { g.s = s; s += g.l; }
  const dir = t => { let u = seg[0].u; for (let i = 1; i < seg.length; i++) { const w = ss((t - seg[i].s + .05) / .10); if (w) u = unit(add(mul(u, 1 - w), mul(seg[i].u, w))); } return u; };
  const at = t => { let g = seg[0]; for (const q of seg) if (t >= q.s) g = q; return add(g.a, mul(g.u, t - g.s)); };
  const find = p => { let best = 1e9, t = 0; seg.forEach((g, i) => { let x = dot(sub(p, g.a), g.u); if (i) x = Math.max(0, x); if (i < seg.length - 1) x = Math.min(g.l, x); const d = len(sub(p, add(g.a, mul(g.u, x)))); if (d < best) { best = d; t = g.s + x; } }); return t; };
  return { dir, at, find, l: s };
}
function table(lo, hi, step) {
  const n = Math.max(2, Math.ceil((hi - lo) / step) + 1), R = new Float32Array(n * K);
  return {
    put(t, a, r) { const y = (t - lo) / step, x = a / TAU * K; if (y < -1 || y > n) return; for (const i of [Math.floor(y), Math.floor(y) + 1]) for (const j of [Math.floor(x), Math.floor(x) + 1]) if (i >= 0 && i < n) { const k = i * K + ((j % K) + K) % K; if (r > R[k]) R[k] = r; } },
    fill() { for (let g = 0; g < 8; g++) { const P = R.slice(); for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) if (!P[i * K + j]) { const L = [P[i * K + (j + 1) % K], P[i * K + (j + K - 1) % K], i ? P[(i - 1) * K + j] : 0, i < n - 1 ? P[(i + 1) * K + j] : 0].filter(v => v); if (L.length) R[i * K + j] = L.reduce((a, b) => a + b) / L.length; } } },
    hang(drop) { const E = { ...this }, W = R.slice(); for (let i = 1; i < n; i++) for (let j = 0; j < K; j++) W[i * K + j] = Math.max(W[i * K + j], W[(i - 1) * K + j] - drop * step); for (let g = 0; g < 3; g++) { const P = W.slice(); for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) W[i * K + j] = Math.max(P[i * K + j], (P[i * K + (j + 1) % K] + P[i * K + (j + K - 1) % K]) / 2); } E.get = (t, a) => read(W, t, a); return E; },
    get(t, a) { return read(R, t, a); },
  };
  function read(R, t, a) { const y = Math.max(0, Math.min(n - 1.001, (t - lo) / step)), x = a / TAU * K, i = Math.floor(y), j = Math.floor(x), u = y - i, v = x - j, q = (i, j) => R[i * K + ((j % K) + K) % K]; return (q(i, j) * (1 - v) + q(i, j + 1) * v) * (1 - u) + (q(i + 1, j) * (1 - v) + q(i + 1, j + 1) * v) * u; }
}
const longer = (t, from, end, by, keep) => { const L = end - from, u = t - from; if (u <= 0 || L <= .02) return t; const h = Math.min(keep, L * .35), k = (L + by - h) / (L - h); return from + (u < L - h ? u * k : (L - h) * k + u - (L - h)); };
const angle = (q, u) => { const x = unit(cross([0, 0, 1], u)), y = cross(u, x), a = Math.atan2(dot(q, y), dot(q, x)); return a < 0 ? a + TAU : a; };

export function tailored(c, f, top, bottom) {
  const T = cutOf(top), B = cutOf({ ...bottom, arm: 0 }); if (!Object.keys(T).length && !Object.keys(B).length) return f;
  const n = f.n, x = Float32Array.from(f.x, v => v / U), y = x.slice(), L = c.light, H = b => [0, 1, 2].map(e => c.H[c.ix[b] * 3 + e]), P = (A, i) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], put = (i, p) => { for (let e = 0; e < 3; e++) y[i * 3 + e] = p[e]; };
  const armBone = c.bones.map(b => /^(upperarm|lowerarm|elbow|hand|wrist|thumb|index|middle|ring|pinky|shoulder|soft_arm)/.test(b)), onArm = new Uint8Array(L.n); for (let i = 0; i < L.n; i++) { let w = 0; for (let q = 0; q < 4; q++) if (armBone[L.J[i * 4 + q]]) w += L.W[i * 4 + q]; if (w > (L.W[i * 4] > 1.5 ? 127 : .5)) onArm[i] = 1; }
  const to = Array.from({ length: n }, () => []); for (let e = 0; e < f.el.length; e++) { const a = f.ei[e * 2], b = f.ei[e * 2 + 1]; if (!f.kind[e] && f.gid[a] === f.gid[b]) { to[a].push(b); to[b].push(a); } }
  const mine = [[], []]; for (let i = 0; i < n; i++) mine[f.gid[i]].push(i); const sleeve = new Uint8Array(n), kind = [f.wear[0], f.wear[1]];
  const tube = ({ ids, path, from, by, keep, skin, wide, grow, fade, inner = null, least = .006, last = 9, drop = 0, rib = false }) => {
    const Q = ids.map(i => { const p = P(x, i), t = path.find(p), u = path.dir(t), q = sub(p, path.at(t)), o = sub(q, mul(u, dot(q, u))); return { i, t, u, o, along: dot(q, u), r: len(o), a: angle(o, u) }; }); let end = -1e9; for (const q of Q) end = Math.max(end, q.t); if (by > 0) by = Math.max(0, Math.min(by, last - end));
    const G = table(Math.min(from, 0) - .05, Math.max(end, end + by) + .06, .02); for (const p of skin) { const t = path.find(p), u = path.dir(t), q = sub(p, path.at(t)), o = sub(q, mul(u, dot(q, u))); G.put(t, angle(o, u), len(o)); } G.fill(); const F = drop ? G.hang(drop) : G, tc = end - (rib ? keep : .012), C = table(Math.min(from, 0) - .05, Math.max(end, tc) + .06, .02); for (const q of Q) if (q.t <= tc && q.t > from - .05) C.put(q.t, q.a, q.r); C.fill(); const own = (t, a) => C.get(Math.min(t, tc), a) + (t > end ? F.get(t, a) - F.get(end, a) : 0);
    for (const q of Q) { if (q.t < from) continue; const t = longer(q.t, from, end, by, keep), u = path.dir(t), R0 = G.get(q.t, q.a), R1 = G.get(t, q.a), k = fade(q, end); let d = q.r - R0; const s = ss((q.t - from) / .06); const was = own(q.t, q.a), over = Math.max(0, q.r - was - .005) * Math.min(1, Math.abs(t - q.t) / .03); let r = q.r + (own(t, q.a) - was - over) * s; const tight = wide < 0 ? -wide * .8 * k : 0; if (tight) { const free = Math.max(0, d - least); r -= free * tight; } if (wide > 0) r += wide * grow * k * (inner ? inner(q) : 1); r = Math.max(r, q.r + (Math.max(R1 + Math.min(d, least), 0) - q.r) * s * (r < R1 + Math.min(d, least) ? 1 : 0)); const dir = q.r > 1e-5 ? qr(qft(q.u, u), mul(q.o, 1 / q.r)) : [0, 0, 0]; put(q.i, add(add(path.at(t), mul(u, q.along)), mul(dir, r))); }
    return end + by;
  };
  const skinBody = [], skinLeg = { l: [], r: [] }; for (let i = 0; i < L.n; i++) if (!onArm[i]) skinBody.push(P(L.V0, i));
  const hip = H('pelvis'), th = H('thigh_l'), z0 = (() => { let a = 1e9, b = -1e9; for (const p of skinBody) if (Math.abs(p[1] - hip[1]) < .06) { a = Math.min(a, p[2]); b = Math.max(b, p[2]); } return (a + b) / 2; })();
  const trunk = y0 => ({ dir: () => [0, -1, 0], at: t => [0, y0 - t, z0], find: p => y0 - p[1], l: 2 });
  if (B.wide || B.long) {
    const w = (B.wide || 0) / 100, l = (B.long || 0) / 100, ids = mine[0];
    if (kind[0].skirt) { const y0 = th[1] - .02; let hem = 9; for (const i of ids) hem = Math.min(hem, x[i * 3 + 1]); const S = y0 - hem; tube({ ids, path: trunk(y0), from: 0, by: l < 0 ? l * S * .36 : Math.min(l * .28, hem - .06), keep: .03, skin: skinBody, wide: w, grow: .09, drop: .12, fade: (q, end) => Math.max(0, Math.min(1, q.t / end)) }); }
    else {
      let fork = 9; for (const i of ids) if (Math.abs(x[i * 3]) < .014) fork = Math.min(fork, x[i * 3 + 1]); if (fork > 8) fork = th[1] - .1;
      for (const s of 'lr') {
        const A = H('thigh_' + s), side = Math.sign(A[0]), path = way([A, H('calf_' + s), H('foot_' + s)]), leg = ids.filter(i => x[i * 3] * side > 0 && x[i * 3 + 1] < fork + .16), from = Math.max(.02, A[1] - fork + .015); let end = 0; for (const i of leg) end = Math.max(end, path.find(P(x, i))); const S = end - from, short = end < path.l * .72;
        const skin = skinBody.filter(p => p[0] * side > -.004); tube({ ids: leg, rib: !!kind[0].rib, path, from, by: l < 0 ? l * S * (short ? .45 : .42) : l * (short ? .22 : .06), last: path.l + .035, keep: kind[0].rib ? .05 : .025, skin, wide: w, grow: short ? .04 : .042, fade: (q, e) => ss((q.t - from) / .22) * (kind[0].rib ? 1 - .75 * ss((q.t - e + .09) / .05) : 1), inner: q => .45 + .55 * ss(.5 + .7 * q.o[0] * side / (q.r || 1)) });
      }
    }
  }
  if (T.wide || T.long || T.arm) {
    const w = (T.wide || 0) / 100, l = (T.long || 0) / 100, m = (T.arm || 0) / 100, ids = mine[1], arms = {};
    for (const s of 'lr') {
      const A = H('upperarm_' + s), side = Math.sign(A[0]), path = way([A, H('lowerarm_' + s), H('hand_' + s)]), near = [], t = new Float32Array(n).fill(-1), r = new Float32Array(n); let end = -1; const low = hip[1] + .10;
      for (const i of ids) { if (x[i * 3] * side < Math.abs(A[0]) * .6) continue; const p = P(x, i); t[i] = path.find(p); r[i] = len(sub(p, path.at(t[i]))); if (x[i * 3] * side > Math.abs(A[0]) && r[i] < .16 && (end < 0 || t[i] > t[end])) end = i; } if (end < 0 || t[end] < .07) continue;
      let from = .03, Q = null; for (; from < t[end] - .04; from += .01) { const on = new Uint8Array(n); Q = [end]; on[end] = 1; let whole = true; for (const i of Q) { if (t[i] < 0 || r[i] > .19) { whole = false; break; } for (const j of to[i]) if (!on[j] && (t[j] > from || t[j] < 0)) { on[j] = 1; Q.push(j); } } if (whole) break; Q = null; } if (!Q) continue; for (const i of Q) { sleeve[i] = 1; near.push(i); } arms[s] = { path, near, from, end: t[end], side };
    }
    if (w || l) {
      const y0 = H('upperarm_l')[1] - .10, body = ids.filter(i => !sleeve[i]), under = mine[0].map(i => { const p = P(y, i), d = [p[0], 0, p[2] - z0], r = len(d) || 1; return add(p, mul(d, .010 / r)); }); let hem = 9; for (const i of body) hem = Math.min(hem, x[i * 3 + 1]); const S = y0 - hem, rib = !!kind[1].rib;
      tube({ ids: body, rib, path: trunk(y0), from: 0, by: l < 0 ? l * S * .42 : l * .22, keep: rib ? .07 : .03, skin: [...skinBody, ...under], wide: w, grow: .036, drop: .12, least: .008, fade: (q, e) => ss(q.t / .24) * (rib ? 1 - .7 * ss((q.t - e + .10) / .05) : 1) });
    }
    if (w || m) for (const s in arms) { const { path, near, from, end, side } = arms[s], skin = []; for (let i = 0; i < L.n; i++) if (onArm[i] && L.V0[i * 3] * side > 0) { const p = P(L.V0, i), t = path.find(p); if (t < path.l + .01) skin.push(p); } const S = end - from, long = end > path.l * .75, rib = !!kind[1].rib && long; tube({ ids: near, rib, path, from, by: m < 0 ? m * S * .5 : m * (long ? .035 : .15), keep: rib ? .055 : .02, skin, wide: w, grow: .02, fade: (q, e) => ss((q.t - from) / .07) * (rib ? 1 - .8 * ss((q.t - e + .09) / .04) : 1) }); }
  }
  for (let g = 0; g < 2; g++) for (let k = 0; k < 3; k++) { const z = y.slice(); for (const i of mine[g]) { const N = to[i]; if (N.length < 5) continue; for (let e = 0; e < 3; e++) { let a = 0, b = 0; for (const j of N) { a += y[j * 3 + e] - x[j * 3 + e]; b++; } const d = y[i * 3 + e] - x[i * 3 + e]; z[i * 3 + e] = x[i * 3 + e] + d * .5 + a / b * .5; } } y.set(z); }
  let nb = 0; while (nb < n && !f.gid[nb]) nb++; if (f.gid.every((g, i) => g === (i < nb ? 0 : 1))) { const o = { n, x: Float32Array.from(y, v => v * U), ei: f.ei, wear: f.wear }; outside(o, nb); for (let i = 0; i < n * 3; i++) y[i] = o.x[i] / U; }
  const span = V => { const o = new Float32Array(f.el.length); for (let e = 0; e < o.length; e++) { const a = f.ei[e * 2] * 3, b = f.ei[e * 2 + 1] * 3; o[e] = Math.hypot(V[a] - V[b], V[a + 1] - V[b + 1], V[a + 2] - V[b + 2]); } return o; }, e0 = span(x), e1 = span(y);
  return { ...f, x: Float32Array.from(y, v => v * U), el: Uint32Array.from(f.el, (v, i) => e0[i] > 1e-5 ? v * Math.max(.4, Math.min(2.2, e1[i] / e0[i])) : v) };
}
