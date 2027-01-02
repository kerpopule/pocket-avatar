const HAND = .06, SOFT = .12, RATE = 60;
export function pathOf(at, dur, loop) {
  const n = Math.max(3, Math.round(dur * RATE) + (loop ? 0 : 1)), P = Array.from({ length: n }, (_, i) => at(loop ? i / n * dur : i / (n - 1) * dur)), A = new Float64Array(n * 2), c = [...P[0]]; let far = 0;
  for (let k = loop ? -2 * n : 0; k < n; k++) { const p = P[(k + 2 * n) % n], x = p[0] - c[0], z = p[1] - c[1], d = Math.hypot(x, z); if (d > HAND) { c[0] += x * (1 - HAND / d); c[1] += z * (1 - HAND / d); } if (k >= 0) { A[k * 2] = c[0]; A[k * 2 + 1] = c[1]; } }
  for (let i = 0; i < n; i++) far = Math.max(far, Math.hypot(A[i * 2] - A[0], A[i * 2 + 1] - A[1])); if (far < .03) return null;
  const sg = SOFT * RATE, r = Math.ceil(sg * 2.6), w = Array.from({ length: 2 * r + 1 }, (_, q) => Math.exp(-((q - r) ** 2) / (2 * sg * sg))), O = new Float64Array(n * 2), t = w.reduce((a, b) => a + b);
  for (let i = 0; i < n; i++) for (let q = -r; q <= r; q++) { const j = loop ? ((i + q) % n + n) % n : Math.max(0, Math.min(n - 1, i + q)); O[i * 2] += A[j * 2] * w[q + r] / t; O[i * 2 + 1] += A[j * 2 + 1] * w[q + r] / t; }
  const x0 = O[0], z0 = O[1]; if (!loop) for (let i = 0; i < n; i++) { O[i * 2] -= x0; O[i * 2 + 1] -= z0; }
  return { n, dur, loop: !!loop, O };
}
export function onPath(p, t) {
  if (!p) return [0, 0]; const { n, O, loop, dur } = p, u = loop ? ((t / dur) % 1 + 1) % 1 * n : Math.max(0, Math.min(1, t / dur)) * (n - 1), i = Math.floor(u), f = u - i, g = k => (loop ? k % n : Math.min(n - 1, k)) * 2, a = g(i), b = g(i + 1); return [O[a] + (O[b] - O[a]) * f, O[a + 1] + (O[b + 1] - O[a + 1]) * f];
}
export const clipPath = (lib, id) => { const c = lib.clips[id]; return c.path !== undefined ? c.path : c.path = pathOf(t => { const p = lib.sample(id, Math.min(t, c.dur * (c.loop ? .999999 : 1))).pelvis; return [p[0], p[2]]; }, c.dur, c.loop); };
export const DRIFTS = new Set('walk-stealth walk-bouncy-2 walk-quick walk-attitude walk-stride walk-large walk-stern zombie-walk zombie-walk-3 zombie-run run-fast run-stealth run-anime run-steady run-forward run-forward-2 sprint jog rb-m-run-fast-01 rb-f-run-fast-01 rb-m-run-injured fighting-idle'.split(' '));
export const soles = (rig, at) => ['Fl', 'Fr'].map(s => { const f = rig.G[s]; rig.place(f); const o = Float64Array.from(f.p.slice(0, f.n * 3)); for (let j = 0; j < o.length; j += 3) { o[j] += at[0]; o[j + 2] += at[1]; } return o; });
const SOLE = .01, DOWN = .012, FAR = .5;
export function slipOf(was, now, way, reach) {
  if (!was) return null; let best = null, by = 1e9;
  for (let s = 0; s < 2; s++) { const a = was[s], q = now[s]; let low = 9, d = null, m = 1e9; for (let j = 1; j < q.length; j += 3) low = Math.min(low, Math.max(q[j], a[j])); if (low > reach) continue; for (let j = 0; j < q.length; j += 3) if (Math.max(q[j + 1], a[j + 1]) < low + SOLE) { const x = q[j] - a[j], z = q[j + 2] - a[j + 2], l = Math.hypot(x, z); if (l < m) { m = l; d = [x, z]; } } if (!d || m > FAR) continue; const c = Math.hypot(-d[0] - way[0], -d[1] - way[1]) + (low > DOWN ? 1 : 0); if (c < by) { by = c; best = d; } }
  return best;
}
