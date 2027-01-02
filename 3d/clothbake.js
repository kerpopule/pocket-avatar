import { Mover, nearest, even, ringsOf } from './simwear.js';
import { qi, qr, qs } from './rig.js';
import { between, FINE, Fit, LOOKS, meet, mulM, put, round, smooth } from './clothfit.js';
import { normals } from './character.js';

const ARMS = /^(clavicle|upperarm|lowerarm|wrist|hand|thumb|index|middle|ring|pinky)/, SPACING = .08, MOST = 66, REACH = 10, NONE = 65535, STEP = 1 / 60, RUNUP = 40, MEET = 12, ATONCE = 8;

function along(V, rings, from, reach) {
  const D = new Float32Array(V.length / 3).fill(1e9), Q = [from], inQ = new Set(Q); D[from] = 0;
  for (let h = 0; h < Q.length; h++) { const i = Q[h]; inQ.delete(i); for (let k = rings.at[i]; k < rings.at[i + 1]; k++) { const j = rings.to[k], d = D[i] + Math.hypot(V[i * 3] - V[j * 3], V[i * 3 + 1] - V[j * 3 + 1], V[i * 3 + 2] - V[j * 3 + 2]); if (d < D[j] - 1e-6 && d < reach) { D[j] = d; if (!inQ.has(j)) { inQ.add(j); Q.push(j); } } } }
  return D;
}

const WIDE = [{ arm: { lift: 90, toward: 0 }, elbow: 10 }, { arm: { lift: 90, toward: 90 }, elbow: 0 }, { arm: { lift: 165, toward: 30 }, elbow: 15 }, { arm: { lift: 80, toward: -30 }, elbow: 95 }, { arm: { lift: 30, toward: 20, forearm: 'up' }, elbow: 135 }, { arm: { lift: 45, toward: 170 }, elbow: 40 }, { arm: { lift: 90, toward: 90, forearm: 'up' }, elbow: 90, spine: { turn_left: 30 } }, { hold: { gun: 'rifle' } }, { hold: { gun: 'rifle', at: 'carry' }, spine: { bend_forward: 10 } }, { thigh: { lift: 90, toward: 15 }, knee: 90, arm: { lift: 25, toward: 10 }, elbow: 60 }, { thigh: { lift: 118, toward: 25 }, knee: 130, spine: { bend_forward: 30 }, arm: { lift: 80, toward: 10 } }, { thigh_l: { lift: 85 }, knee_l: 85, thigh_r: { lift: 25, toward: 180 }, knee_r: 40, arm_l: { lift: 60, toward: 180 }, arm_r: { lift: 70, toward: 0 }, elbow: 60 }, { thigh_r: { lift: 85 }, knee_r: 85, thigh_l: { lift: 25, toward: 180 }, knee_l: 40, spine: { turn_left: -30 }, arm_l: { lift: 120, toward: 40 } }, { thigh_l: { lift: 105, toward: 40 }, spine: { lean_left: -20 }, elbow: 90 }, { thigh_r: { lift: 80, toward: 90 }, spine: { lean_left: 25 }, arm_r: { lift: 150, toward: 90 } }, { spine: { bend_forward: 60 }, hips: { tilt_forward: 40 }, arm: { lift: 70, toward: 0 } }];

const breath = () => { let t = performance.now(); return async () => { if (performance.now() - t > 24) { await new Promise(r => setTimeout(r)); t = performance.now(); } }; };

export async function clothBones(c, O, shape) {
  const rest = breath();
  const L = c.light, parts = {}, most = Math.min(MOST, 256 - c.bones.length); let all = [];
  const plan = []; for (const [g, p] of O.parts.entries()) { await rest();
    const V = shape(p), n = p.ids.length, T = Array.from(p.plain || p.idx, i => p.rv[i]), woven = []; for (let i = 0; i < T.length; i += 3) if (T[i] < n && T[i + 1] < n && T[i + 2] < n) woven.push(T[i], T[i + 1], T[i + 2]); const net = ringsOf(n, woven), near = nearest(V, L.V, 1, .06), loose = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = near.at[i] * 3; loose[i] = .92 * smooth((Math.hypot(V[i * 3] - L.V[a], V[i * 3 + 1] - L.V[a + 1], V[i * 3 + 2] - L.V[a + 2]) - .009) / .022); }
    if (!g) { let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, V[i * 3 + 1]); for (let i = 0; i < n; i++) { const h = smooth((top - V[i * 3 + 1] - .13) / .12); loose[i] = O.file.wear[0].skirt ? h : loose[i] * h; } }
    even(loose, 1, net, 12); const far = new Float32Array(n).fill(1e9), own = [], N = normals(p, V).slice();
    while (own.length < most) { let b = -1, m = 0; for (let i = 0; i < n; i++) if (loose[i] > .2) { const s = Math.min(far[i], 1) * (.5 + loose[i]); if (s > m) { m = s; b = i; } } if (b < 0 || far[b] < SPACING) break; const D = along(V, net, b, SPACING * 4.5); for (let i = 0; i < n; i++) far[i] = Math.min(far[i], D[i]); own.push({ D, seed: b, part: p, m }); await rest(); }
    plan.push({ p, g, V, n, net, woven, loose, own, N });
  }
  all = plan.flatMap(q => q.own).map((o, i) => [o, i]).sort((a, b) => b[0].m - a[0].m || a[1] - b[1]).slice(0, most).sort((a, b) => a[1] - b[1]).map(x => x[0]); all.forEach((o, k) => o.k = k);
  for (const q of plan) {
    const { p, g, V, n, net, woven, loose, N } = q, own = q.own.filter(o => all.includes(o)), wide = Math.max(SPACING, Math.min(.2, own.at(-1)?.m || 0)) * .75;
    const K = own.length, F = new Float32Array(n * (K || 1)); for (let i = 0; i < n; i++) { let t = 0; own.forEach(({ D }, e) => { const v = Math.exp(-((D[i] / wide) ** 2)); F[i * K + e] = v; t += v; }); for (let e = 0; e < K; e++) F[i * K + e] /= t || 1; if (!t) loose[i] = 0; } if (K) even(F, K, net, O.file.wear[0].skirt && !g ? 8 : 3); await rest();
    const J = new Uint8Array(p.n * 4), W = new Float32Array(p.n * 4), from = i => p.rings.to[p.rings.at[i]]; for (let i = 0; i < n; i++) {
      const s = [0, 1, 2, 3].map(e => [p.jw[i * 4 + e] / 255, p.ji[i * 4 + e]]).sort((a, b) => b[0] - a[0]), g = loose[i] < .06 ? 0 : loose[i]; let u = [];
      if (g) { const most = g > .97 ? 4 : g > .93 ? 3 : 2, near = own.map((_, e) => [F[i * K + e], c.bones.length + own[e].k]).sort((a, b) => b[0] - a[0]), cut = (near[most]?.[0] || 0) * .92, o = near.slice(0, most).map(x => [x[0] - cut, x[1]]).filter((x, e) => !e || x[0] > .01) , t = o.reduce((a, x) => a + x[0], 0); u = o.map(x => [x[0] / t * (g > .97 ? 1 : g), x[1]]); }
      const left = s.slice(0, 4 - u.length).filter(x => x[0] > 0), t = left.reduce((a, x) => a + x[0], 0), share = 1 - u.reduce((a, x) => a + x[0], 0); u.push(...left.map(x => [x[0] / t * share, x[1]])); u.forEach((x, e) => { W[i * 4 + e] = x[0]; J[i * 4 + e] = x[1]; });
    }
    const U = new Uint8Array(p.n * 4); for (let i = 0; i < n; i++) { let t = 255, b = 0; for (let e = 0; e < 4; e++) { U[i * 4 + e] = Math.round(W[i * 4 + e] * 255); t -= U[i * 4 + e]; if (U[i * 4 + e] > U[i * 4 + b]) b = e; } U[i * 4 + b] += t; for (let e = 0; e < 4; e++) { if (!U[i * 4 + e]) J[i * 4 + e] = 0; W[i * 4 + e] = U[i * 4 + e] / 255; } }
    await rest();
    const ends = p.ends ?? p.n, c0 = c.bones.length; between({ V, J, W, U, n, ends, rings: p.rings, pn: p.n });
    const imp = new Float32Array(p.n).fill(1), E = new Map(); for (let i = 0; i < p.ti.length; i += 3) for (let e = 0; e < 3; e++) { const a = p.ti[i + e], b = p.ti[i + (e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; E.set(k, (E.get(k) || 0) + 1); } for (const [k, v] of E) if (v === 1) imp[Math.floor(k / 65536)] = imp[k % 65536] = 4; for (let i = ends; i < p.n; i++) imp[from(i)] = 4;
    const k = 4 + REACH, near = new Uint16Array(n * k).fill(NONE); for (let i = 0; i < n; i++) { let c = 0; for (let e = 0; e < 4; e++) if (p.jw[i * 4 + e]) near[i * k + c++] = p.ji[i * 4 + e]; for (const [, b] of own.map(o => [o.D[i], c0 + o.k]).filter(x => x[0] < 1).sort((a, b) => a[0] - b[0]).slice(0, REACH)) near[i * k + c++] = b; }
    parts[p.name] = { V, N, J, W, U, n, g, imp, woven, net, near, k, ends, rings: p.rings, pn: p.n };
  }
  const nb = c.bones.length, bones = all.map((b, k) => {
    const q = parts[b.part.name], at = [0, 0, 0], by = new Float32Array(nb); let t = 0; for (let i = 0; i < q.n; i++) for (let e = 0; e < 4; e++) if (q.J[i * 4 + e] === nb + k && q.W[i * 4 + e] > 0) { const w = q.W[i * 4 + e]; t += w; for (let x = 0; x < 3; x++) at[x] += w * q.V[i * 3 + x]; for (let y = 0; y < 4; y++) by[b.part.ji[i * 4 + y]] += w * b.part.jw[i * 4 + y]; }
    return { at: t ? at.map(v => v / t) : [0, 1, 2].map(x => q.V[b.seed * 3 + x]), parent: by.indexOf(Math.max(...by)), name: `cloth_${q.g ? 'top' : 'bottom'}_${String(k + 1).padStart(2, '0')}` };
  });
  return { bones, parts, O };
}

export function veiled(c, O, rim, afar = false) {
  const more = O.file.wear[1].hood ? .16 : .035; const B = c.parts[0], n = B.n, V = B.V0, N = normals(B, V), S = .015, key = (x, y, z) => ((Math.floor(x / S) + 512) * 1024 + Math.floor(y / S) + 512) * 1024 + Math.floor(z / S) + 512, full = new Set(), skirt = O.file.wear[0].skirt; let low = skirt ? c.H[c.ix.thigh_l * 3 + 1] - .16 : -1; if (skirt && afar) { low = 9; for (let i = 1; i < O.parts[0].V0.length; i += 3) low = Math.min(low, O.parts[0].V0[i] + .03); }

  for (const p of O.parts) for (let i = 0; i < p.ids.length; i++) { const k = key(p.V0[i * 3], p.V0[i * 3 + 1], p.V0[i * 3 + 2]); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) full.add(k + (x * 1024 + y) * 1024 + z); }
  const D = new Float32Array(n).fill(1e9), nb = Array.from({ length: n }, () => []), out = new Uint8Array(n); for (let i = 0; i < B.ti.length; i += 3) for (let e = 0; e < 3; e++) { const a = B.ti[i + e], b = B.ti[i + (e + 1) % 3]; nb[a].push(b); nb[b].push(a); }
  for (let i = 0; i < n; i++) { if (V[i * 3 + 1] < low) { out[i] = 1; continue; } out[i] = 1; for (let t = 0; t < .24; t += S) if (full.has(key(V[i * 3] + N[i * 3] * t, V[i * 3 + 1] + N[i * 3 + 1] * t, V[i * 3 + 2] + N[i * 3 + 2] * t))) { out[i] = 0; break; } }
  const seen = new Uint8Array(n), Q = []; for (let i = 0; i < n; i++) { if (!out[i] || seen[i]) continue; const G = [i]; seen[i] = 1; for (let h = 0; h < G.length; h++) for (const j of nb[G[h]]) if (out[j] && !seen[j]) { seen[j] = 1; G.push(j); } if (G.length > (afar ? 200 : 40)) for (const j of G) { D[j] = 0; Q.push(j); } }
  for (let h = 0; h < Q.length; h++) { const i = Q[h]; for (const j of nb[i]) { const d = D[i] + Math.hypot(V[i * 3] - V[j * 3], V[i * 3 + 1] - V[j * 3 + 1], V[i * 3 + 2] - V[j * 3 + 2]); if (d < D[j] - 1e-5 && d < rim + more) { D[j] = d; Q.push(j); } } }
  return Uint8Array.from(D, (d, i) => d > rim + more * (O.throat?.[i] || 0) ? 1 : 0);
}

export class ClothBake {
  constructor(c, set, rest, inv) { Object.assign(this, { c, set, rest, nb: c.bones.length }); this.inv = new Float32Array(this.nb * 12); for (let i = 0; i < this.nb; i++) for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) this.inv[i * 12 + r * 4 + k] = inv[i * 16 + k * 4 + r]; this.id = 0; this.wait = null; this.ms = 0; }
  ask(m, move = []) { return new Promise((y, n) => { this.wait = { y, n }; this.W.postMessage(m, move); }); }
  async open() {
    const W = this.W = new Worker(new URL('clothwork.js', import.meta.url), { type: 'module' }), wasm = await fetch(new URL('cloth.wasm', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : new ArrayBuffer(0)).catch(() => new ArrayBuffer(0));
    W.onmessage = ({ data: m }) => { const w = this.wait; this.wait = null; if (!w) return; if (m.k === 'error' || m.k === 'broke') w.n(new Error('The cloth came apart')); else w.y(m); }; W.onerror = e => { this.wait?.n(new Error(e.message)); this.wait = null; };
    await this.ask({ k: 'start', wasm }); const { c, set: { O } } = this, L = c.light, f = O.file, w = {}; this.big = L.o.some(v => Math.abs(v) > .006); const q = this.cut(this.big ? 0 : 1); for (const k in f) if (ArrayBuffer.isView(f[k])) w[k] = f[k];
    Object.assign(w, { n: f.n, x: q.x.map(v => v * 2e4), el: q.el, coarse: O.coarse, meta: { ec: f.ecs, pinK: f.pks, wear: f.wear } }); await this.ask({ k: 'dress', id: 0, body: { V: q.V, J: L.J, W: L.W, T: L.T, C: L.C }, wear: w, nb: this.nb, fine: false }); this.at = null;
  }
  close() { this.W?.terminate(); this.W = null; this.wait?.n(new Error('Closed')); this.wait = null; }
  cut(u) { return Mover.prototype.cut.call(null, this.set.O, this.c.light, u); }
  world(q, t, M) { const o = new Float32Array(12); this.c.parent.forEach((p, i) => { put(o, 0, q[i], t[i]); if (p < 0) M.set(o, i * 12); else mulM(M, p * 12, o, 0, M, i * 12); }); return M; }
  pose(a, f) { const q = [], t = []; this.c.bones.forEach((n, i) => { const r = a.rot[n], s = a.tr[n]; q.push(r ? [...r.subarray(r.length === 4 ? 0 : f * 4, r.length === 4 ? 4 : f * 4 + 4)] : this.rest[i].q); t.push(s ? [...s.subarray(f * 3, f * 3 + 3)] : this.rest[i].t); }); return { q, t }; }
  skins(P, out, o) { const M = this.world(P.q, P.t, new Float32Array(this.nb * 12)); for (let i = 0; i < this.nb; i++) mulM(M, i * 12, this.inv, i * 12, out, o + i * 12); return M; }
  mix(A, B, u, w) { return { q: A.q.map((a, i) => qs(a, B.q[i], ARMS.test(this.c.bones[i]) ? w : u)), t: A.t.map((a, i) => a.map((v, e) => v + (B.t[i][e] - v) * u)) }; }
  async go(to, n, lead, late, quick = 1) {
    const K = this.nb * 12, fresh = !this.at, a = this.at || { q: this.rest.map(r => r.q), t: this.rest.map(r => r.t) }; for (let i = 0; i < n; i += 14) { if (fresh && this.big && i) { const q = this.cut(Math.max(0, Math.min(1, (i - 28) / 70))); this.W.postMessage({ k: 'fit', id: 0, ...q, x: q.x.map(v => v * 2e4) }); } const S = new Float32Array(K * 14); for (let k = 0; k < 14; k++) { const u = (i + k + 1 - late) / lead; this.skins(this.mix(a, to, smooth(fresh ? u * 1.8 : u), smooth(fresh ? u * 1.6 - .6 : u)), S, k * K); } await this.ask({ k: 'step', id: 0, sm: S, dt: STEP, blocks: 2 * quick, subs: 8, wind: [0, 0, 0], quiet: true, fresh: fresh && !i }, [S.buffer]); } this.at = to;
  }
  async clip(a, { loop, v = [0, 0] }, on = () => { }, from = 0, end = a.n) {
    const { nb, set: { parts, O } } = this, K = nb * 12, n = a.n, hip = this.c.ix.pelvis, lead = from ? Math.min(from, RUNUP) : loop ? Math.min(n - 1, Math.ceil(2 / a.dt)) : 0, first = this.pose(a, from - (from ? lead : 0)), by = this.at ? [0, 1, 2].map(e => this.at.t[hip][e] - first.t[hip][e]) : null, wind = [-v[0], 0, -v[1]];
    const up = by && qr(qi(this.rest[0].q), [0, 1, 0]), h = by?.reduce((s, x, e) => s + x * up[e], 0), pose = (f, p = this.pose(a, f)) => { if (by) p.t[hip] = p.t[hip].map((x, e) => x + by[e] - up[e] * h); return p; }; pose(0, first);
    if (this.at) await this.go(first, 56, 48, 0); else { await this.go(first, this.big ? 168 : 84, this.big ? 44 : 60, this.big ? 98 : 0); await this.go(first, 14, 12, 0); }
    const per = Math.max(1, Math.round(a.dt / STEP)), out = [], size = O.parts.reduce((s, p) => s + parts[p.name].n * 3, 0); let was = null;
    for (let k = from - lead; k < end;) {
      const dry = k < from, m = Math.min(ATONCE, (dry ? from : end) - k), S = new Float32Array(K * per * m), blocks = [], hips = [];
      for (let g = 0; g < m; g++, k++) {
        const f = k < 0 ? n - 1 + k : k, to = pose(f); let M; for (let s = 0; s < per; s++) M = this.skins(s === per - 1 || !was ? to : this.mix(was, to, (s + 1) / per, (s + 1) / per), S, (g * per + s) * K);
        let fast = 0; if (this.last) for (let i = 0; i < nb; i++) fast = Math.max(fast, Math.hypot(M[i * 12 + 3] - this.last[i * 12 + 3], M[i * 12 + 7] - this.last[i * 12 + 7], M[i * 12 + 11] - this.last[i * 12 + 11]) / a.dt); const jump = k === from - lead || loop && f === 0 && k === 0; this.last = M; was = to; if (jump) fast = 0;
        const quick = fast > 13 ? 3 : fast > 7 ? 2 : 1; for (let s = 0; s < per; s++) blocks.push(Math.max(1, Math.round(a.dt / per * 120)) * quick); hips.push([0, 1, 2].map(e => M[hip * 12 + e * 4 + 3]));
      }
      const { all } = await this.ask({ k: 'step', id: 0, sm: S, dt: a.dt / per, blocks, subs: 6, wind, quiet: true, each: dry ? 0 : per }, [S.buffer]); on((k - from + lead) / (end - from + lead));
      all.forEach((x, g) => { const X = new Int16Array(size); let o = 0; for (const p of O.parts) for (let i = 0; i < parts[p.name].n; i++) for (let e = 0; e < 3; e++) X[o++] = Math.max(-32767, Math.min(32767, Math.round((x[p.ids[i] * 3 + e] - hips[g][e]) * FINE))); out.push(X); });
    }
    this.at = was; return out;
  }
}
export { round };

export class ClothPool {
  constructor(c, set, rest, inv, count = 1) { this.a = [c, set, rest, inv]; const cores = navigator.hardwareConcurrency || 2, small = (navigator.deviceMemory || 8) < 4; this.most = small ? 1 : Math.max(1, Math.min(8, Math.floor(cores * .75))); this.L = []; this.free = []; this.line = []; this.tool = new ClothBake(...this.a); this.count = count; this.takes = []; this.crew = []; this.ready = new Promise((y, n) => { this.settled = y; this.fail = n; }); this.ready.catch(() => { }); }
  async open() { this.give(await this.take()); }
  async take() { if (this.shut) throw new Error('Closed'); if (this.free.length) return this.free.pop(); if (this.L.length < this.most) { const b = new ClothBake(...this.a); this.L.push(b); await b.open(); return b; } return new Promise(r => this.line.push(r)); }
  give(b) { const r = this.line.shift(); if (r) r(b); else this.free.push(b); }
  close() { this.shut = true; for (const b of this.L) b.close(); this.L = []; this.free = []; this.line = []; for (const W of this.crew) W.terminate(); this.crew = []; const e = new Error('Closed'); this.fail(e); for (const t of this.takes) t.n?.(e); }
  rest = breath();
  async clip(a, o, on = () => { }) {
    const n = a.n, k = Math.max(1, Math.min(this.most, Math.floor(n / (this.count > this.most ? 240 : 50)))) , at = Array.from({ length: k + 1 }, (_, i) => Math.round(i * n / k)), far = Array(k).fill(0), one = async (i, s, e) => { const b = await this.take(); try { return await b.clip(a, o, u => { far[i] = u; on(far.reduce((x, y) => x + y) / k * .75); }, s, e); } finally { this.give(b); } };
    try { const R = await Promise.all(at.slice(0, k).map((s, i) => one(i, i ? s - MEET : 0, at[i + 1]))), X = R[0]; for (let i = 1; i < k; i++) for (let f = at[i] - MEET; f < at[i + 1]; f++) { const x = R[i][f - at[i] + MEET], y = X[f], w = smooth((f - at[i] + MEET + .5) / MEET); if (y) for (let e = 0; e < x.length; e++) y[e] += (x[e] - y[e]) * w; else X[f] = x; }
      const t = { a, X, o, on }; t.done = new Promise((y, n) => { t.y = y; t.n = n; }); t.done.catch(() => { }); this.takes.push(t); if (this.takes.length === this.count) this.settle().then(this.settled, this.fail); await this.ready; return await t.done; } catch (e) { this.fail(e); throw e; }
  }
  pieces() { const { nb, c, set: { bones, parts, O } } = this.tool, own = v => ArrayBuffer.isView(v) ? v.slice() : v; return { nb, hip: c.ix.pelvis, bones: bones.map(({ at, parent }) => ({ at, parent })), parts: O.parts.map(p => { const o = {}, q = parts[p.name]; for (const k of ['V', 'N', 'J', 'W', 'U', 'n', 'g', 'imp', 'woven', 'near', 'k', 'ends', 'pn']) o[k] = own(q[k]); for (const k of ['net', 'rings']) o[k] = { at: own(q[k].at), to: own(q[k].to) }; return o; }) }; }
  async pictures({ a, X, o: { loop } }, F = X.map((_, f) => f)) { const K = this.tool.nb * 12, M = new Float32Array(F.length * K), skin = new Float32Array(F.length * K); for (const [i, f] of F.entries()) { M.set(this.tool.skins(this.tool.pose(a, f), skin, i * K), i * K); await this.rest(); } return { X: F.map(f => X[f]), loop: !!loop, M, skin }; }
  async reaches() {
    const { c, set: { parts, O }, rest, nb } = this.tool, { Rig } = await import('./crayon-rig.js'); let rig; try { rig = new Rig(c.bones.map((n, i) => ({ name: n, parent: c.bones[c.parent[i]] || '', position: [...rest[i].t], rotation: [...rest[i].q] }))); } catch { return null; }
    const K = nb * 12, M = new Float32Array(WIDE.length * K), skin = new Float32Array(WIDE.length * K), hip = c.ix.pelvis, X = [], size = O.parts.reduce((s, p) => s + parts[p.name].n * 3, 0);
    for (const [f, { hold, ...pose }] of WIDE.entries()) { rig.zero().pose(pose); if (hold) rig.hold(hold); const l = rig.locals(), P = { q: c.bones.map(n => l[n].rotation), t: c.bones.map(n => l[n].position) }; M.set(this.tool.skins(P, skin, f * K), f * K); const x = new Int16Array(size), S = skin.subarray(f * K, f * K + K), h = [0, 1, 2].map(e => M[f * K + hip * 12 + e * 4 + 3]); let o = 0;
      for (const p of O.parts) { const { V, n } = parts[p.name]; for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { let v = 0, t = 0; for (let y = 0; y < 4; y++) { const w = p.jw[i * 4 + y], b = p.ji[i * 4 + y] * 12 + e * 4; if (w) { t += w; v += w * (S[b] * V[i * 3] + S[b + 1] * V[i * 3 + 1] + S[b + 2] * V[i * 3 + 2] + S[b + 3]); } } x[o++] = Math.max(-32767, Math.min(32767, Math.round((v / (t || 1) - h[e]) * FINE))); } } X.push(x); await this.rest(); }
    return { X, loop: false, M, skin };
  }
  async settle() {
    const { set: { parts, O } } = this.tool, T = this.takes, n = T.length, all = u => { for (const t of T) t.on?.(.75 + .25 * u); }, laid = P => O.parts.forEach((p, g) => { for (const k of ['J', 'W', 'U']) parts[p.name][k].set(P[g][k]); }); let told = 0; const track = (i, r) => { T[i].X = null; T[i].y?.(r); all(.5 + .5 * ++told / n); };
    for (const b of this.L) b.close(); for (const t of T) if (t.o.loop) meet(t.X); const F = T.flatMap((t, i) => t.X.map((_, f) => [i, f])), m = Math.min(F.length, Math.max(LOOKS, Math.min(LOOKS * 2, n * 4))), by = T.map(() => []); for (let i = 0; i < m; i++) { const [q, f] = F[Math.floor((i + .5) * F.length / m)]; by[q].push(f); }
    const D = { ...this.pieces(), takes: [] }; for (const [i, t] of T.entries()) if (by[i].length) D.takes.push(await this.pictures(t, by[i]));
    const far = await this.reaches(); if (far) D.takes.push(far);
    const here = async () => { const f = new Fit(D, this.rest); await f.settle(u => all(u * .5)); laid(f.parts); (async () => { for (const [i, t] of T.entries()) track(i, await f.tracks(await this.pictures(t))); })().catch(e => T.forEach(t => t.n?.(e))); };
    const line = T.map((_, i) => i), thread = () => { const W = new Worker(new URL('clothfit.js', import.meta.url), { type: 'module' }); this.crew.push(W); return W; }; let W; try { W = thread(); } catch { return here(); }
    return new Promise((y, no) => { let sent = false; const lost = e => { T.forEach(t => t.n?.(e)); no(e); };
      const next = async W => { const i = line.shift(); if (i === undefined) return W.terminate(); const p = await this.pictures(T[i]); W.postMessage({ k: 'take', i, t: p }, [p.M.buffer, p.skin.buffer, ...p.X.map(x => x.buffer)]); }, hear = W => ({ data: m }) => {
        if (m.k === 'on') all(m.u * .5); else if (m.k === 'track') { track(m.i, m); next(W).catch(lost); } else if (m.k === 'error') lost(new Error(m.e));
        else if (m.k === 'here') { if (!sent) { sent = true; W.postMessage({ k: 'settle', D }); } else { W.postMessage({ k: 'parts', D: { ...this.pieces(), takes: [] } }); next(W).catch(lost); } }
        else if (m.k === 'settled') { laid(m.parts); y(); next(W).catch(lost); for (let i = 1; i < Math.min(this.most, n); i++) { let w; try { w = thread(); } catch { break; } let up = false; w.onmessage = e => { up = true; hear(w)(e); }; w.onerror = e => { e.preventDefault?.(); if (up) lost(new Error(e.message)); }; } } };
      W.onmessage = hear(W); W.onerror = e => { e.preventDefault?.(); W.terminate(); if (sent) lost(new Error(e.message)); else here().then(y, lost); }; });
  }
}
