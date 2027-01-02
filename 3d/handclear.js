import { qi, qr, add, sub, mul, len } from './rig.js';
const PAD = .003, BAND = .0015, FAR = .05, ASIDE = .017, MOST = .07, S = .045, ARM = /^(upperarm|lowerarm|wrist|shoulder|elbow|hand|thumb|index|middle|ring|pinky|soft_arm)/;
const key = (a, b, c) => ((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & 4095;
export function rims(q) { if (q.rim) return q.rim; const n = new Map(), { tri: T, src: S } = q, k = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a; for (let i = 0; i < T.length; i += 3) for (let e = 0; e < 3; e++) { const c = k(S[T[i + e]], S[T[i + (e + 1) % 3]]); n.set(c, (n.get(c) || 0) + 1); } const on = new Set(); for (const [c, m] of n) if (m === 1) on.add(c % 1048576).add(Math.floor(c / 1048576)); return q.rim = Uint8Array.from(S, i => on.has(i) ? 1 : 0); }
export class HandClear {
  constructor(rig) { this.rig = rig; this.v = { l: null, r: null }; this.head = new Int32Array(4096); this.next = new Int32Array(1); this.P = this.N = new Float32Array(3); this.K = new Uint8Array(1); this.n = 0; }
  reset() { this.v = { l: null, r: null }; }
  bones(q, i) { if (q.lead) return q.lead; const R = q.of.parts[i], names = this.rig.c.bones, m = new Map(); R.ids.forEach((id, j) => m.set(id, ARM.test(names[R.ji[j * 4]]) ? -1 : R.ji[j * 4])); return q.lead = Int16Array.from(q.src, id => m.get(id) ?? -1); }
  gather(mover, centres) {
    const { rig, head } = this, then = mover.now.bones, rel = new Map(), r2 = .15 * .15; head.fill(-1); let tot = 0, m = 0; for (const q of mover.parts) tot += q.src.length; if (this.next.length < tot) { this.next = new Int32Array(tot); this.P = new Float32Array(tot * 3); this.N = new Float32Array(tot * 3); this.K = new Uint8Array(tot); }
    const { P, N, K, next } = this, of = b => { let r = rel.get(b); if (r) return r; rig.mats([b]); const A = rig.M, a = b * 12, B = then; r = new Float32Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 4 + j] = A[a + i * 4] * B[a + j * 4] + A[a + i * 4 + 1] * B[a + j * 4 + 1] + A[a + i * 4 + 2] * B[a + j * 4 + 2]; for (let i = 0; i < 3; i++) r[i * 4 + 3] = A[a + i * 4 + 3] - r[i * 4] * B[a + 3] - r[i * 4 + 1] * B[a + 7] - r[i * 4 + 2] * B[a + 11]; rel.set(b, r); return r; };
    mover.parts.forEach((q, e) => { const L = this.bones(q, e), rim = rims(q), wrong = q.of.parts[e].wrong, neck = rig.wp[rig.ix.neck_01], p = mover.now.g[e].p, n = mover.now.g[e].q; for (let i = 0; i < L.length; i++) { if (L[i] < 0) continue; const r = of(L[i]), k = i * 3, a = p[k], b = p[k + 1], c = p[k + 2], x = r[0] * a + r[1] * b + r[2] * c + r[3], y = r[4] * a + r[5] * b + r[6] * c + r[7], z = r[8] * a + r[9] * b + r[10] * c + r[11]; let ok = false; for (const w of centres) if ((x - w[0]) ** 2 + (y - w[1]) ** 2 + (z - w[2]) ** 2 < r2) { ok = true; break; } if (!ok) continue;
      const u = n[k], v = n[k + 1], w = n[k + 2], o = m * 3, h = key(Math.floor(x / S), Math.floor(y / S), Math.floor(z / S)); K[m] = e + 2 * rim[i]; P[o] = x; P[o + 1] = y; P[o + 2] = z; N[o] = r[0] * u + r[1] * v + r[2] * w; N[o + 1] = r[4] * u + r[5] * v + r[6] * w; N[o + 2] = r[8] * u + r[9] * v + r[10] * w; if (wrong?.has(i) && N[o] * (x - neck[0]) + N[o + 1] * (y - neck[1]) + N[o + 2] * (z - neck[2]) < 0) for (let f = 0; f < 3; f++) N[o + f] *= -1; next[m] = head[h]; head[h] = m++; } }); this.n = m; return m;
  }
  need(g, pad = PAD) {
    const { head, next, P, N, K } = this, near = [0, 0], at = [-1, -1], p = g.p, A = { H: [0, 0, 0], E: [0, 0, 0], h: 0, e: 0, max: 0, by: false };
    for (let i = 0, k = 0; i < g.n; i++, k += 3) {
      const t = g.t[i]; if (t < .3) continue; const x = p[k], y = p[k + 1], z = p[k + 2], cx = Math.floor(x / S), cy = Math.floor(y / S), cz = Math.floor(z / S); near[0] = near[1] = FAR * FAR; at[0] = at[1] = -1;
      for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let j = head[key(cx + a, cy + e, cz + f)]; j >= 0; j = next[j]) { const X = x - P[j * 3], Y = y - P[j * 3 + 1], Z = z - P[j * 3 + 2], q = X * X + Y * Y + Z * Z; const c = K[j] & 1; if (q < near[c] && !(K[j] > 1 && X * N[j * 3] + Y * N[j * 3 + 1] + Z * N[j * 3 + 2] < 0)) { near[c] = q; at[c] = j * 3; } }
      for (let c = 0; c < 2; c++) { const b = at[c], m = near[c];
        if (b < 0) continue; const nx = N[b], ny = N[b + 1], nz = N[b + 2], d = (x - P[b]) * nx + (y - P[b + 1]) * ny + (z - P[b + 2]) * nz, side = m - d * d, dd = pad - d; if (dd <= -BAND || side > ASIDE * ASIDE || d < -.036) continue; A.by = true; if (dd <= 0) continue;
      const w = dd * dd; A.H[0] += nx * w * t; A.H[1] += ny * w * t; A.H[2] += nz * w * t; A.h = Math.max(A.h, dd * t); A.E[0] += nx * w * (1 - t); A.E[1] += ny * w * (1 - t); A.E[2] += nz * w * (1 - t); A.e = Math.max(A.e, dd * (1 - t)); A.max = Math.max(A.max, dd);
      }
    } return A;
  }
  step(P, dt, mover) {
    const { rig, v } = this, { ix, wp, wq, G } = rig, cloth = mover?.on && mover.now?.g; if (!cloth && !v.l && !v.r || !(dt > 0)) return; const ch = wq[ix.spine_05].slice(), centres = [], base = {};
    for (const s of 'lr') { const E = [...wp[ix['lowerarm_' + s]]], H = [...wp[ix['hand_' + s]]]; base[s] = { E, H }; centres.push(H, [...wp[ix['middle_02_' + s]]], add(mul(E, .5), H, .5)); }
    const any = cloth ? this.gather(mover, centres) : 0;
    for (const s of 'lr') {
      const o = v[s] ??= { E: [0, 0, 0], H: [0, 0, 0] }, held = rig.heldBy(P, s)?.w > .3, L = G['L' + s], { E, H } = base[s], live = len(o.E) + len(o.H) > 2e-4, put = k => rig.move(P, s, add(E, qr(ch, o.E), k), add(H, qr(ch, o.H), k)), ease = Math.exp(-dt * 5); if (live) put(1); if (!live && (held || !any)) { v[s] = null; continue; }
      const now = qr(qi(ch), sub(H, wp[ix.spine_05])), sp = o.at ? len(sub(now, o.at)) / dt : 0; o.at = now; o.sp = (o.sp || 0) + (sp - (o.sp || 0)) * Math.min(1, dt * 12); const pad = PAD + Math.max(0, Math.min(.01, (o.sp - .35) * .011)); let touch = false, deep = 0; if (any && !held) for (let it = 0; it < 5; it++) { rig.place(L); const A = this.need(L, pad); touch ||= A.by; if (!it) deep = A.max; if (A.max < BAND) break; const dir = (V, m) => { const l = len(V); return l > 1e-12 ? mul(V, Math.min(.03, m) / l) : [0, 0, 0]; }; rig.move(P, s, add(wp[ix['lowerarm_' + s]], dir(A.E, A.e)), add(wp[ix['hand_' + s]], dir(A.H, A.h))); }
      if (live && !touch) put(ease);
      const e = 1 - Math.exp(-dt * (6 + 39 * Math.min(1, Math.max(0, (deep - .003) / .006)))) , q = qi(ch), to = (a, b, c) => { let d = qr(q, sub(a, b)); const l = len(d); if (l > MOST) d = mul(d, MOST / l); const w = sub(d, c), m = len(w) * e, k = m > .8 * dt ? .8 * dt / m : 1; return c.map((x, i) => x + w[i] * e * k); }; o.E = to(wp[ix['lowerarm_' + s]], E, o.E); o.H = to(wp[ix['hand_' + s]], H, o.H); rig.move(P, s, add(E, qr(ch, o.E)), add(H, qr(ch, o.H)));
    }
  }
}
