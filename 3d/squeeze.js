export const SIZE = { u8: 1, i8: 1, u16: 2, i16: 2, u32: 4, i32: 4, f32: 4 };
const word = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array }, sign = { 1: Int8Array, 2: Int16Array, 4: Int32Array };
export const WAYS = [0, 1, 2, 3, 4, 9];
export function code(raw, size, way) {
  if (!way) return raw; const u = new word[size](raw.slice().buffer), n = u.length, bits = size * 8, o = new Uint8Array(raw.length), Z = new sign[size](1); for (let i = 0; i < n; i++) { let v = u[i]; if (way < 9) { Z[0] = v - (i >= way ? u[i - way] : 0); v = Z[0] << 1 ^ Z[0] >> 31; } for (let b = 0; b < size; b++) o[b * n + i] = v >>> b * 8; } return bits ? o : null;
}
function back(src, at, n, size, way, out) {
  const u = new word[size](out, at, n); if (!way) { new Uint8Array(out, at, n * size).set(src); return; } for (let i = 0; i < n; i++) { let v = 0; for (let b = 0; b < size; b++) v |= src[b * n + i] << b * 8; u[i] = way < 9 ? (v >>> 1 ^ -(v & 1)) + (i >= way ? u[i - way] : 0) : v; }
}
export function restore(j, packed, into = null) { const out = into || new ArrayBuffer(j.size), src = new Uint8Array(packed); let p = 0; for (const [at, n, size, way] of j.lists) { back(src.subarray(p, p + n * size), at, n, size, way, out); p += n * size; } return out; }
