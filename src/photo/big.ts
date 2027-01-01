// The big drawing network without a graphics chip: big.c does on the processor what draw.ts does on the chip, with the same weights. A new photo needs
// nine pictures of it, once; from then on the light painter draws (pen.ts). Layer after layer for a few pictures at a time, so that little memory is needed.
import { MODERN } from './pen';
import relaxed from './pen/big.wasm?url';
import plain from './pen/big-plain.wasm?url';

type At = number;
type C = Record<string, (...a: number[]) => number>;
export type Meta = { nb: number; n_mid: number; motion_down: number; tensors: Record<string, { shape: number[]; offset: number; scale?: number; q?: number }> };
/** From the control points of the photo to those wanted. */
export type Move = { from: Float32Array; to: Float32Array };
const D = 16,
  N = 64,
  P4 = (n: number) => (n + 3) & ~3,
  P8 = (n: number) => (n + 7) & ~7;

export class Big {
  private c: C;
  private top: At;
  private feat: At;
  private small: At;
  private ground: At;
  private constructor(
    e: WebAssembly.Exports,
    private memory: WebAssembly.Memory,
    private meta: Meta,
    private bin: ArrayBuffer,
  ) {
    this.c = e as unknown as C;
    this.top = (e.__heap_base as WebAssembly.Global).value;
    this.feat = this.room(D * N * N * 32);
    this.small = this.room(D * N * N * 4);
    this.ground = this.top;
  }
  static async make(meta: Meta, bin: ArrayBuffer) {
    if (meta.motion_down !== 1) throw new Error('size');
    const memory = new WebAssembly.Memory({ initial: 16, maximum: 16384 }),
      bytes = await (await fetch(WebAssembly.validate(MODERN) ? relaxed : plain)).arrayBuffer(),
      { instance } = await WebAssembly.instantiate(bytes, { env: { memory } });
    return new Big(instance.exports, memory, meta, bin);
  }
  get bytes() {
    return this.memory.buffer.byteLength;
  }
  /** Room for so many numbers. */
  private room(n: number): At {
    const a = this.top;
    this.top = (a + n * 4 + 15) & ~15;
    const more = this.top - this.memory.buffer.byteLength;
    if (more > 0) this.memory.grow(Math.ceil(more / 65536));
    return a;
  }
  private f(at: At, n: number) {
    return new Float32Array(this.memory.buffer, at, n);
  }
  /** What was made room for inside is free again afterwards. */
  private within<T>(f: () => T): T {
    const top = this.top;
    try {
      return f();
    } finally {
      this.top = top;
    }
  }
  private shape = (n: string) => this.meta.tensors[`${n}.w`]?.shape;
  /** A tensor as numbers. */
  private raw(name: string): Float32Array {
    const t = this.meta.tensors[name],
      n = t.shape.reduce((a, b) => a * b, 1),
      out = new Float32Array(n);
    if (!t.q) {
      const h = new Uint16Array(this.bin, t.offset, n);
      for (let i = 0; i < n; i++) {
        const e = (h[i] >> 10) & 31,
          m = h[i] & 1023;
        out[i] = (h[i] & 0x8000 ? -1 : 1) * (e ? (1 + m / 1024) * 2 ** (e - 15) : m * 2 ** -24);
      }
      return out;
    }
    const q = new Int8Array(this.bin, t.offset, n),
      s = new Float32Array(this.bin, t.scale!, t.shape[0]),
      each = n / t.shape[0];
    for (let i = 0; i < n; i++) out[i] = q[i] * s[(i / each) | 0];
    return out;
  }
  private put(x: Float32Array, n = x.length) {
    const a = this.room(n);
    this.f(a, n).fill(0).set(x);
    return a;
  }
  /** The weights of a 3 x 3 (x 3) convolution, ready. */
  private ready(name: string) {
    const t = this.meta.tensors[`${name}.w`],
      [out, in_] = t.shape,
      planes = t.shape.length === 5 ? 3 : 1,
      n = out * in_ * planes * 9,
      w = this.room(36 * P4(in_) * planes * P8(out)),
      bias = this.put(this.raw(`${name}.b`), P8(out));
    this.within(() => {
      let q: Int8Array, s: Float32Array;
      if (t.q) {
        q = new Int8Array(this.bin, t.offset, n);
        s = new Float32Array(this.bin, t.scale!, out);
        const a = this.room(n / 4 + 4);
        new Int8Array(this.memory.buffer, a, n).set(q);
        this.c.unpack(a, this.put(s), out, in_, planes, w);
      } else {
        // the last one is not in eight bits: two halves of sixteen do it exactly enough
        const x = this.raw(`${name}.w`),
          each = n / out,
          high = new Int8Array(n),
          low = new Int8Array(n),
          top = new Float32Array(out).map((_, o) => x.subarray(o * each, (o + 1) * each).reduce((a, b) => Math.max(a, Math.abs(b)), 1e-9) / 127);
        for (let i = 0; i < n; i++) {
          const o = (i / each) | 0;
          high[i] = Math.round(x[i] / top[o]);
          low[i] = Math.round((x[i] / top[o] - high[i]) * 250);
        }
        const a = this.room(n / 4 + 4),
          size = 36 * P4(in_) * planes * P8(out),
          more = this.room(size);
        new Int8Array(this.memory.buffer, a, n).set(high);
        this.c.unpack(a, this.put(top), out, in_, planes, w);
        new Int8Array(this.memory.buffer, a, n).set(low);
        this.c.unpack(a, this.put(top.map(v => v / 250)), out, in_, planes, more);
        const to = this.f(w, size),
          m = this.f(more, size);
        for (let i = 0; i < size; i++) to[i] += m[i];
      }
    });
    return { w, bias, in_: P4(in_), out, planes };
  }
  /** Rows y0 to y1 of a convolution. */
  private conv(
    k: { w: At; bias: At; in_: number; out: number; planes: number },
    x: At,
    W: number,
    to: At,
    o: { cx?: number; off?: number; up?: number; z?: number; bend?: boolean; stride?: number; low?: number; add?: At; y0?: number; y1?: number } = {},
  ) {
    this.within(() => {
      const cx = o.cx ?? k.in_,
        up = o.up ?? 1,
        skip = (W / up) * (W / up) * cx,
        z = o.z ?? 0,
        from = this.room(12),
        space = this.room(this.c.space(W, W, k.in_ * k.planes, P4(k.out)));
      new Int32Array(this.memory.buffer, from, 12).set([x, W, W, k.in_, cx, o.off ?? 0, up, k.planes, skip, +(z > 0), +(z < D - 1), +!!o.bend]);
      this.c.conv(k.w, from, k.out, k.bias, o.y0 ?? 0, o.y1 ?? W, to, o.stride ?? P4(k.out), o.low ?? 1, o.add ?? 0, space);
    });
  }

  /** What the look network says about the photo: [32][16][64][64]. */
  photo(fs: Float32Array) {
    const n = D * N * N,
      f = this.f(this.feat, 32 * n),
      s = this.f(this.small, 4 * n).fill(0),
      w = this.raw('compress.w'),
      b = this.raw('compress.b');
    for (let c = 0; c < 32; c++) for (let i = 0; i < n; i++) f[i * 32 + c] = fs[c * n + i];
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        let v = b[k];
        for (let c = 0; c < 32; c++) v += w[k * 32 + c] * f[i * 32 + c];
        s[i * 4 + k] = Math.max(0, v);
      }
  }
  /** Pictures, 512 x 512 RGBA. */
  shoot(all: Move[], share: (part: number) => void = () => {}): Uint8Array<ArrayBuffer>[] {
    this.top = this.ground;
    const seg = this.within(() => this.movement(all, share)); // it lies above; what follows begins above it too
    this.top = seg.top;
    return this.picture(seg.at, share);
  }
  private movement(all: Move[], share: (part: number) => void) {
    const { c, meta } = this,
      nb = meta.nb,
      segs = all.map(() => this.room(N * N * 256)),
      top = this.top,
      side = Array.from({ length: nb + 1 }, (_, i) => N >> i),
      // level i holds [what comes back up | what went down]; level 0 the other way round begins with the input
      up = Array.from({ length: nb }, (_, i) => this.shape(`up${nb - 1 - i}`)![0]),
      down = [112, ...Array.from({ length: nb - 1 }, (_, i) => this.shape(`down${i}`)![0])],
      cx = up.map((u, i) => u + down[i]),
      deep = this.shape(`down${nb - 1}`)![0];
    const on = all.map(({ from, to }) => {
      const kp = new Float32Array(21 * 8),
        bells = new Float32Array(21 * 2 * (D + 2 * N));
      for (let k = 0; k < 21; k++) {
        kp.set(from.subarray(k * 3, k * 3 + 3), k * 8);
        kp.set(to.subarray(k * 3, k * 3 + 3), k * 8 + 4);
        [to, from].forEach((p, q) => {
          const at = (k * 2 + q) * (D + 2 * N);
          for (let i = 0; i < D; i++) bells[at + i] = Math.exp(-50 * ((i / (D - 1)) * 2 - 1 - p[k * 3 + 2]) ** 2);
          for (let i = 0; i < N; i++) {
            bells[at + D + i] = Math.exp(-50 * ((i / (N - 1)) * 2 - 1 - p[k * 3 + 1]) ** 2);
            bells[at + D + N + i] = Math.exp(-50 * ((i / (N - 1)) * 2 - 1 - p[k * 3]) ** 2);
          }
        });
      }
      const levels = cx.map((n, i) => this.room(n * D * side[i] ** 2)),
        o = { kp: this.put(kp), levels, deep: this.room(deep * D * side[nb] ** 2), pred: this.room(144 * D * N * N), mask: this.room(24 * D * N * N) };
      this.within(() => c.ways(this.small, o.kp, this.put(bells), levels[0], cx[0], up[0]));
      return o;
    });
    const layer = (name: string, f: (k: ReturnType<Big['ready']>, p: (typeof on)[0], z: number) => void) =>
      this.within(() => {
        const k = this.ready(name);
        for (const p of on) for (let z = 0; z < D; z++) f(k, p, z);
      });
    for (let i = 0; i < nb; i++)
      layer(`down${i}`, (k, p, z) =>
        this.within(() => {
          const S = side[i],
            full = this.room(S * S * k.out),
            last = i === nb - 1,
            stride = last ? deep : cx[i + 1];
          this.conv(k, p.levels[i] + z * S * S * cx[i] * 4, S, full, { cx: cx[i], off: up[i], z, low: 0 });
          c.half(full, S, S, k.out, (last ? p.deep : p.levels[i + 1]) + (z * (S / 2) ** 2 * stride + (last ? 0 : up[i + 1])) * 4, stride);
        }),
      );
    share(0.06);
    for (let j = 0; j < nb; j++) {
      const l = nb - 1 - j,
        S = side[l],
        n = j ? cx[l + 1] : deep;
      layer(`up${j}`, (k, p, z) =>
        this.conv(k, (j ? p.levels[l + 1] : p.deep) + z * (S / 2) ** 2 * n * 4, S, p.levels[l] + z * S * S * cx[l] * 4, { cx: n, up: 2, z, low: 0, stride: cx[l] }),
      );
    }
    layer('hg', (k, p, z) => this.conv(k, p.levels[0] + z * N * N * 144 * 4, N, p.pred + z * N * N * 144 * 4, { z, low: 0 }));
    layer('mask', (k, p, z) => this.conv(k, p.pred + z * N * N * 144 * 4, N, p.mask + z * N * N * 24 * 4, { z }));
    share(0.17);
    // the look, moved, and what was hidden
    const occ = this.raw('occ.w'),
      shift = this.raw('occ.b')[0],
      ok = new Float32Array(D * 49 * 144);
    for (let ch = 0; ch < 142; ch++) for (let d = 0; d < D; d++) for (let q = 0; q < 49; q++) ok[(d * 49 + q) * 144 + ch] = occ[(ch * D + d) * 49 + q];
    const kOcc = this.put(ok),
      third = this.ready('third'),
      w4 = this.raw('fourth.w'),
      fourth = this.room(256 * 256),
      b4 = this.put(this.raw('fourth.b'));
    this.within(() => c.panel(this.put(w4), 256, 256, fourth));
    on.forEach((p, i) =>
      this.within(() => {
        const open = this.room(N * N),
          f = this.room(4 * D * N * N),
          vol = this.room(N * N * 512),
          t3 = this.room(N * N * 256);
        c.hidden(p.pred, kOcc, 144, open);
        const o = this.f(open, N * N);
        for (let j = 0; j < o.length; j++) o[j] = 1 / (1 + Math.exp(-o[j] - shift));
        c.flow(p.mask, p.kp, f);
        c.moved(this.feat, f, vol);
        this.conv(third, vol, N, t3, { low: 0.01 });
        c.each(fourth, t3, N * N, 256, 256, b4, segs[i]);
        c.dim(segs[i], N * N, 256, open);
      }),
    );
    share(0.19);
    return { at: segs, top };
  }
  private picture(segs: At[], share: (part: number) => void) {
    const { c, meta } = this,
      n = segs.length;
    let x = segs.map(() => this.room(N * N * 512)),
      y = segs.map(() => this.room(N * N * 512));
    this.within(() => {
      const fc = this.ready('fc');
      segs.forEach((s, i) => this.conv(fc, s, N, x[i]));
    });
    const block = (b: string, from: At[], to: At[], W: number, twice: boolean, part: number) =>
      this.within(() => {
        const cin = this.shape(`${b}.c0`)![1],
          mid = this.shape(`${b}.c0`)![0],
          scale = W / N,
          side = !!this.shape(`${b}.cs`),
          [sh0, gb0, sh1, gb1, c0, c1] = ['0.sh', '0.gb', '1.sh', '1.gb', 'c0', 'c1'].map(k => this.ready(`${b}.${k}`)),
          shS = side ? this.ready(`${b}.s.sh`) : undefined,
          gbS = side ? this.ready(`${b}.s.gb`) : undefined,
          out = this.shape(`${b}.c1`)![0],
          cs = side ? this.room(cin * P8(out)) : 0;
        if (side) this.within(() => c.panel(this.put(this.raw(`${b}.cs.w`)), out, cin, cs));
        const sh = this.room(128 * W * W),
          flat = this.room(cin * W * W),
          dx = this.room(mid * W * W),
          res = side ? this.room(out * W * W) : 0,
          step = c.rows(W),
          st = this.room(2 * cin);
        /** Even, then the brightness and shift this spot should have, a few rows at a time. */
        const norm = (seg: At, a: typeof sh0, g: typeof sh0, x: At, st: At, ch: number, half: boolean, low: number, done: (rows: At, y0: number, y1: number) => void, into?: At) => {
          this.conv(a, seg, W, sh, { up: scale, low: 0 });
          this.within(() => {
            const gb = this.room(2 * ch * W * step),
              band = into ? 0 : this.room(ch * W * step);
            for (let y0 = 0; y0 < W; y0 += step) {
              const y1 = Math.min(W, y0 + step),
                at = into ? into + y0 * W * ch * 4 : band;
              this.conv(g, sh, W, gb, { y0, y1 });
              c.spade(x, st, gb, W, y0, y1, ch, +half, low, at);
              done(at, y0, y1);
            }
          });
        };
        for (let i = 0; i < n; i++) {
          const S = twice ? W / 2 : W;
          c.norm(from[i], S * S, cin, st);
          norm(segs[i], sh0, gb0, from[i], st, cin, twice, 0.2, () => {}, flat);
          this.conv(c0, flat, W, dx);
          if (side) norm(segs[i], shS!, gbS!, from[i], st, cin, twice, 1, (rows, y0, y1) => c.each(cs, rows, (y1 - y0) * W, cin, out, 0, res + y0 * W * out * 4));
          c.norm(dx, W * W, mid, st);
          norm(segs[i], sh1, gb1, dx, st, mid, false, 0.2, () => {}, flat);
          this.conv(c1, flat, W, to[i], { add: side ? res : from[i] });
          share(part + 0);
        }
      });
    let done = 0.19;
    for (let i = 0; i < meta.n_mid; i++) {
      block(`G_middle_${i}`, x, y, N, false, done);
      [x, y] = [y, x];
      share((done += 0.06));
    }
    const u0 = segs.map(() => this.room(4 * N * N * 256)),
      u1 = segs.map(() => this.room(16 * N * N * 64));
    block('up_0', x, u0, 2 * N, true, done);
    share((done += 0.17));
    block('up_1', u0, u1, 4 * N, true, done);
    const pictures = this.within(() => {
      const k = this.ready('img'),
        im = this.room(16 * N * N * 12),
        to = this.room(512 * 512);
      return u1.map(u => {
        this.conv(k, u, 4 * N, im, { bend: true });
        c.image(im, 4 * N, to);
        return new Uint8Array(this.memory.buffer, to, 512 * 512 * 4).slice();
      });
    });
    share(1);
    return pictures;
  }
}
