// @ts-nocheck
// The little that frontend.js and engine.js use of a server: files that were loaded before, and bytes with Node's names.
export class Buffer extends Uint8Array {
  static from(x) { return typeof x === 'string' ? new Buffer(new TextEncoder().encode(x)) : new Buffer(x); }
  static alloc(n) { return new Buffer(n); }
  get view() { return this.v ??= new DataView(this.buffer, this.byteOffset, this.byteLength); }
  readBigUInt64LE(i) { return this.view.getBigUint64(i, true); }
  readFloatLE(i) { return this.view.getFloat32(i, true); }
  copy(to, at, from) { to.set(this.subarray(from), at); }
  toString(_ = 'utf8', a = 0, b = this.length) { return new TextDecoder().decode(new Uint8Array(this.buffer, this.byteOffset + a, b - a)); }
  /** This from c to d against x from a to b, as Node counts them. */
  compare(x, a = 0, b = x.length, c = 0, d = this.length) {
    const n = Math.min(b - a, d - c);
    for (let i = 0; i < n; i++) { const q = this[c + i] - x[a + i]; if (q) return q < 0 ? -1 : 1; }
    return Math.sign(d - c - (b - a));
  }
}
const kept = new Map();
export const keep = (name, bytes) => kept.set(name, new Buffer(bytes.buffer, bytes.byteOffset, bytes.byteLength));
export const drop = name => kept.delete(name);
export const path = { join: (...p) => p.at(-1) };
export const fs = { readFileSync(name, how) { const b = kept.get(name); if (!b) throw new Error(`no ${name}`); return how ? b.toString() : b; } };
export const zlib = { gunzipSync: b => b }; // unpacked when it was loaded
