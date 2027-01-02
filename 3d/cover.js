export function coverMap(V, light) {
  const n = V.length / 3, L = light.V, cell = .035, m = new Map(), key = (x, y, z) => (x + 200) * 160000 + (y + 200) * 400 + z + 200, Q = v => Math.floor(v / cell), at = new Float32Array(n * 3), w = new Float32Array(n * 3);
  for (let i = 0; i < L.length; i += 3) { const k = key(Q(L[i]), Q(L[i + 1]), Q(L[i + 2])); (m.get(k) || m.set(k, []).get(k)).push(i / 3); }
  for (let i = 0; i < n; i++) {
    const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2], d = [9, 9, 9], b = [0, 0, 0]; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (const j of m.get(key(Q(x) + a, Q(y) + c, Q(z) + e)) || []) { const g = (L[j * 3] - x) ** 2 + (L[j * 3 + 1] - y) ** 2 + (L[j * 3 + 2] - z) ** 2; if (g < d[0]) { d[2] = d[1]; b[2] = b[1]; d[1] = d[0]; b[1] = b[0]; d[0] = g; b[0] = j; } else if (g < d[1]) { d[2] = d[1]; b[2] = b[1]; d[1] = g; b[1] = j; } else if (g < d[2]) { d[2] = g; b[2] = j; } }
    let s = 0; for (let e = 0; e < 3; e++) { const q = d[e] < 9 ? 1 / (d[e] + 1e-5) : 0; at[i * 3 + e] = b[e]; w[i * 3 + e] = q; s += q; } if (s > 0) for (let e = 0; e < 3; e++) w[i * 3 + e] /= s;
  }
  return { at, w };
}
export const DEEP = .012;
