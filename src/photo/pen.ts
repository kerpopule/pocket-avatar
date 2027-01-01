// The light painter without a graphics chip: pen.c (WebAssembly, four numbers at a time) does on the processor what light.ts does on the chip,
// with the same weights and the same maps. One Pen draws one picture after the other, so several of them work side by side (pens.ts).
import type { Alone } from './alone';
import type { Maps } from './files';
import { FADE, framed, type Pack, type Show, type Told } from './light';
import { EYES, lies, MOUTH, read, Steer, up4 } from './steer';
import relaxed from './pen/pen.wasm?url';
import plain from './pen/pen-plain.wasm?url';

type At = number; // an address in the memory of the WebAssembly
type C = Record<string, (...a: number[]) => number>;
/** What a picture needs to be drawn: the control points; of somebody without a background also how the head is held, how the body stands, and how much of them is there. */
export type Frame = { kp: Float32Array; still?: Float32Array; body?: Float32Array; share?: number };
/** A piece of the canvas that is new. */
export type Piece = { rgba: Uint8ClampedArray<ArrayBuffer>; x: number; y: number; w: number; h: number };
export type Scene = { pic: { rgb: Uint8Array; w: number; h: number }; maps: Maps; clear?: { body: Alone; show: Show }; most: number };

// (module (func (result v128) three times i32.const 0, i8x16.splat; f32x4.relaxed_madd))
export const MODERN = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 18, 1, 16, 0, 65, 0, 253, 15, 65, 0, 253, 15, 65, 0, 253, 15, 253,
  133, 2, 11,
]);
const PLAIN = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 8, 1, 6, 0, 65, 0, 253, 15, 11]);
/** Whether this browser can calculate with four numbers at a time; without that it is far too slow. */
export const possible = () => typeof WebAssembly !== 'undefined' && WebAssembly.validate(PLAIN);

const B4 = (n: number) => up4(n) * 4;
export class Pen {
  private top: At;
  private c: C;
  private steps: (() => void)[] = [];
  private steer: Steer;
  private at!: Record<string, At>;
  private look: At = 0;
  private alone: At = 0;
  private finish!: () => Piece;
  size: [number, number] = [0, 0];
  private constructor(
    e: WebAssembly.Exports,
    private memory: WebAssembly.Memory,
    net: Pack,
  ) {
    this.c = e as unknown as C;
    this.top = (e.__heap_base as WebAssembly.Global).value;
    this.steer = new Steer(net);
    this.build(net);
  }
  static async make(net: Pack) {
    const memory = new WebAssembly.Memory({ initial: 16, maximum: 16384 }),
      bytes = await (await fetch(WebAssembly.validate(MODERN) ? relaxed : plain)).arrayBuffer(),
      { instance } = await WebAssembly.instantiate(bytes, { env: { memory } });
    return new Pen(instance.exports, memory, net);
  }
  /** Room for so many bytes. */
  private room(bytes: number): At {
    const a = this.top;
    this.top = (a + bytes + 15) & ~15;
    const more = this.top - this.memory.buffer.byteLength;
    if (more > 0) this.memory.grow(Math.ceil(more / 65536));
    return a;
  }
  private f(at: At, n: number) {
    return new Float32Array(this.memory.buffer, at, n);
  }
  private put(x: Float32Array | Int32Array | Uint8Array, to = this.room(x.byteLength)) {
    new Uint8Array(this.memory.buffer).set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength), to);
    return to;
  }
  private build(net: Pack) {
    const { A, M, B, T, P } = net.cfg!,
      { Q, S } = MOUTH,
      { c, steps } = this,
      get = (n: string) => read(n, net),
      field = (n: number, c: number) => this.room(n * B4(c) * 4),
      film = this.room(this.steer.sizes.all * 4),
      space = this.room(6 * 130 * 104 * 4 + 36 * 32 * (104 + 56) * 4 + 4096),
      near = get('near'),
      pull = get('pull');
    this.f(c.reach(), 21).set(near.map(v => 0.5 / Math.exp(v) ** 2));
    this.f(c.strength(), 21).set(pull.map(Math.exp));
    c.still(Math.exp(get('still')[0]));
    /** One convolution, with what comes after it; see light.ts. */
    const conv = (
      name: string,
      from: At,
      to: At,
      W: number,
      o: { H?: number; film?: number; add?: At; bend?: boolean; two?: boolean; both?: At; wide?: [number, number, number][] } = {},
    ) => {
      const [out, inn, k] = net.tensors[name + '.weight'].shape,
        where = Int32Array.from({ length: inn }, (_, q) => {
          const r = o.wide?.find(([a, n]) => q >= a && q < a + n);
          return r ? q - r[0] + r[2] : q;
        }),
        In = B4(where[inn - 1] + 1),
        kind = k === 3 && !o.two ? 0 : 1,
        H = o.H ?? W,
        w = this.room(c.room(kind, k, In, out) * 4),
        bias = new Float32Array(B4(out)),
        keep = this.top;
      bias.set(get(name + '.bias'));
      c.prepare(kind, k, inn, out, this.put(get(name + '.weight')), this.put(where), In, w);
      this.top = keep; // the weights as they came are not needed any more
      const b = this.put(bias),
        more = [b, o.add ?? 0, o.film === undefined ? 0 : film + o.film * 4, o.bend ? 1 : 0, o.both ?? 0, space];
      steps.push(
        kind
          ? () => c.convk(w, from, to, W, H, k, o.two ? 2 : 1, In, B4(out), ...more)
          : () => c.conv3(w, from, to, W, H, In, B4(out), ...more),
      );
    };
    const grow = (a: At, u: At, to: At, W: number, H: number, n: number, o = -1) =>
      steps.push(() => c.grow(a, u, to, W, H, B4(n), o < 0 ? 0 : film + o * 4));
    let next = 0;
    const say = (n: number) => {
      const a = next;
      next += 2 * n;
      return a;
    };
    const N = 256 * 256,
      own = field(4096, 12),
      tex = field(N, T),
      tex2 = field(N, T),
      low = field(N, 3),
      low2 = field(N, 3),
      points = this.room(65 * 16),
      eight = this.room((8 * 21 + 24) * 16),
      cut = eight + 176 * 16,
      box = this.room(32);
    // the whole picture
    const [x0, a0, a1, a2, a3, a4] = [40, A, A, A, A, A].map(n => field(4096, n)),
      [y0, t, y1, y2, u] = [M, M, M, M, A].map(n => field(1024, n)),
      [move, go] = [4, 4].map(n => field(4096, n));
    steps.push(() => c.points(points, own, x0, move));
    conv('a0', x0, a0, 64, { film: say(A), bend: true });
    conv('a1', a0, a1, 64, { bend: true });
    conv('d', a1, y0, 64, { film: say(M), bend: true, two: true });
    conv('m.0', y0, t, 32, { film: say(M), bend: true });
    conv('m.1', t, y1, 32, { add: y0 });
    conv('m.2', y1, t, 32, { film: say(M), bend: true });
    conv('m.3', t, y2, 32, { add: y1, film: say(M), bend: true });
    conv('u', y2, u, 32);
    grow(a1, u, a2, 64, 64, A);
    conv('a2', a2, a3, 64, { film: say(A), bend: true });
    conv('a3', a3, a4, 64, { add: a2, bend: true });
    conv('go', a4, go, 64);
    const F = 128 * 128,
      In = 2 * T + 8 + A,
      [h0, h1, h2, h3, last, to] = [In, B, B, B, 56, 4].map(n => field(F, n)),
      rgb = field(512 * 512, 4),
      place = field(F, 4),
      much = this.room(F * 4);
    steps.push(() => c.fetch(go, move, a4, tex, tex2, low, low2, h0, to, T, A));
    conv('b0', h0, h1, 128, {
      film: say(B),
      bend: true,
      wide: [
        [0, 2 * T, 0],
        [2 * T, 3, 2 * T],
        [2 * T + 3, 3, 2 * T + 4],
        [2 * T + 6, A, 2 * T + 8],
      ],
    });
    conv('b1', h1, h2, 128, { bend: true });
    conv('b2', h2, h3, 128, { add: h1, bend: true });
    conv('out', h3, last, 128);
    steps.push(() => c.soft(last, to, rgb, place, much, cut));
    // the mouth, put together from this person's eight sharp ones
    const { one, two } = this.steer.sizes,
      { w: mw, h: mh } = MOUTH,
      mn = mw * mh,
      sheet = this.room(8 * mn * S * 4),
      mouths = this.room(8 * mn * 4 * 16),
      lead = this.room(16 * mn * 16),
      paint0 = field(mn * 4, 4),
      over = this.room(mn * 8);
    {
      const P = MOUTH.P, // wider than that of the eyes
        [z, x, x1, x1b, x2, s, x3] = [B + 4 + 11 * S, P, P, P, P, P, P].map(n => field(mn, n)),
        [y, t, y1, y2] = [Q, Q, Q, Q].map(n => field(mn / 4, n)),
        v = field(mn / 4, P),
        to8 = this.room(mn * 24 * 4),
        end = field(mn, 84),
        H = mh;
      next = one + two;
      steps.push(() => c.mouth_start(points, eight, box, place, much, lead, h3, sheet, to8, z, B));
      conv('mouth.q0', z, x, mw, {
        H,
        film: say(P),
        bend: true,
        wide: [
          [0, B + 2, 0],
          [B + 2, 11 * S, B + 4],
        ],
      });
      conv('mouth.q1', x, x1, mw, { H, add: x, both: x1b });
      conv('mouth.d', x1b, y, mw, { H, film: say(Q), bend: true, two: true });
      conv('mouth.m.0', y, t, mw / 2, { H: H / 2, bend: true });
      conv('mouth.m.1', t, y1, mw / 2, { H: H / 2, add: y, film: say(Q), bend: true });
      conv('mouth.m.2', y1, t, mw / 2, { H: H / 2, bend: true });
      conv('mouth.m.3', t, y2, mw / 2, { H: H / 2, add: y1, bend: true });
      conv('mouth.u', y2, v, mw / 2, { H: H / 2 });
      grow(x1, v, x2, mw, mh, P, say(P));
      conv('mouth.q2', x2, s, mw, { H, bend: true });
      conv('mouth.q3', s, x3, mw, { H, add: x2, bend: true });
      conv('mouth.out', x3, end, mw, { H });
      steps.push(() => c.mouth_paint(end, to8, eight, mouths, box, over, paint0));
    }
    // the eyes are corrected
    const { w: ew, h: eh } = EYES,
      en = ew * eh,
      lids = field(en, 8),
      paint1 = field(en * 4, 4),
      fix1 = field(en, 8);
    {
      const [z, x, t, x1, x1b, x2, end] = [B + 2 * T + 12, P, P, P, P, P, 20].map(n => field(en, n)),
        p = 'part.1.',
        H = eh;
      next = one + 2 * P;
      steps.push(() => c.start(h3, lids, place, tex, tex2, box + 16, z, ew, eh, B, T, 8));
      conv(p + 'q0', z, x, ew, {
        H,
        film: say(P),
        bend: true,
        wide: [
          [0, B + 2 * T + 2, 0],
          [B + 2 * T + 2, 8, B + 2 * T + 4],
        ],
      });
      conv(p + 'q1', x, t, ew, { H, bend: true });
      conv(p + 'q2', t, x1, ew, { H, add: x, both: x1b });
      conv(p + 'q3', x1b, t, ew, { H, bend: true });
      conv(p + 'q4', t, x2, ew, { H, add: x1, bend: true });
      conv(p + 'out', x2, end, ew, { H });
      steps.push(() => c.eyes_paint(end, eight, much, box, paint1, fix1, ew, eh));
    }
    const photo = this.room(1 << 22),
      photo2 = this.room(1 << 22);
    this.look = this.put(new Int32Array([rgb, place, much, paint0, paint1, fix1, box, photo, photo2, 0, 0, 0, 0]));
    this.at = { film, points, eight, box, own, tex, tex2, low, low2, lids, sheet, mouths, lead, photo, photo2 };
  }
  /** Who is drawn; once for each Pen. */
  person(who: Told) {
    const { at } = this,
      get = (n: string) => who.maps[n];
    this.steer.person(who);
    /** n spots with c numbers each, which lie apart in x. */
    const rows = (x: Float32Array, c: number, to: At, from = 0, n = x.length / c) => {
      const C = B4(c),
        y = this.f(to, n * C);
      for (let j = 0; j < c; j++) for (let i = 0; i < n; i++) y[i * C + j] = x[from + j * n + i];
    };
    rows(get('own'), 12, at.own);
    rows(get('part'), 8, at.lids);
    for (const n of ['tex', 'tex2', 'low', 'low2'] as const) rows(get(n), get(n).length / 65536, at[n]);
    const N = MOUTH.w * MOUTH.h,
      S = MOUTH.S;
    for (let q = 0; q < 8; q++) {
      rows(get('sheet'), S, at.sheet + q * N * S * 4, q * S * N, N);
      rows(get('mouths'), 3, at.mouths + q * N * 64, q * 12 * N, 4 * N);
    }
    const m = get('maps'),
      s = get('msure'),
      y = this.f(at.lead, 16 * N * 4);
    for (let q = 0; q < 16; q++)
      for (let i = 0; i < N; i++) {
        const o = (q * N + i) * 4;
        y[o] = m[2 * q * N + i];
        y[o + 1] = m[(2 * q + 1) * N + i];
        y[o + 2] = s[q * N + i];
      }
    who.photos.forEach((p, i) => this.put(p, i ? at.photo2 : at.photo));
    if (who.plate) {
      const { behind, loose } = who.plate,
        a = this.put(behind),
        b = this.put(loose);
      new Int32Array(this.memory.buffer, this.look + 36, 4).set([a, b, Math.sqrt(behind.length / 4), Math.sqrt(loose.length / 4)]);
    }
  }
  /** What the canvas shows, as in light.ts, at the most `most` pixels long. */
  stage({ pic: { rgb, w, h }, maps, clear, most }: Scene) {
    const {
        roi: [x0, x1, y0, y1],
        mask,
      } = maps,
      { o, X, Y, back } = lies(maps),
      { c } = this,
      RW = x1 - x0,
      RH = y1 - y0,
      view = clear && framed(clear.body, clear.show, maps),
      [vx, vy, VW, VH] = view ? view.box : [0, 0, w, h],
      share = Math.min(view?.share ?? 1, most / Math.max(VW, VH)),
      big = 1 / share,
      W = Math.round(VW * share),
      H = Math.round(VH * share),
      soft = Uint8Array.from(mask, v => Math.round(v * 255)),
      half = (v: number[]) => v.map(x => x / 2); // the face picture is counted in 256 here
    this.size = [W, H];
    if (!view) {
      // Only the pixels where the face is change. The rest of the photo is there from the start.
      const ax = Math.max(0, Math.floor(x0 * share)),
        ay = Math.max(0, Math.floor(y0 * share)),
        bw = Math.min(W, Math.ceil(x1 * share)) - ax,
        bh = Math.min(H, Math.ceil(y1 * share)) - ay,
        g = new OffscreenCanvas(w, h).getContext('2d')!,
        all = new ImageData(w, h),
        s = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true })!,
        part = new Uint8Array(bw * bh),
        r = [(ax + 0.5) * big - x0, (ay + 0.5) * big - y0];
      for (let i = 0, j = 0; j < all.data.length; i += 3, j += 4) {
        all.data[j] = rgb[i];
        all.data[j + 1] = rgb[i + 1];
        all.data[j + 2] = rgb[i + 2];
        all.data[j + 3] = 255;
      }
      g.putImageData(all, 0, 0);
      s.imageSmoothingQuality = 'high';
      s.drawImage(g.canvas, 0, 0, W, H);
      for (let v = 0; v < bh; v++)
        for (let u = 0; u < bw; u++) {
          const a = Math.min(RW - 1, Math.max(0, r[0] + u * big - 0.5)),
            b = Math.min(RH - 1, Math.max(0, r[1] + v * big - 0.5)),
            i = a | 0,
            j = b | 0,
            k = Math.min(RW - 1, i + 1),
            l = Math.min(RH - 1, j + 1),
            f = a - i,
            e = b - j;
          part[v * bw + u] =
            (soft[j * RW + i] * (1 - f) + soft[j * RW + k] * f) * (1 - e) + (soft[l * RW + i] * (1 - f) + soft[l * RW + k] * f) * e;
        }
      const under = s.getImageData(ax, ay, bw, bh).data,
        n = bw * bh * 4,
        m = this.put(part),
        b = this.put(under as unknown as Uint8Array),
        to = this.put(under as unknown as Uint8Array),
        first = [0, 1].map(k => (o[k] + (r[0] - 0.5) * X[k] + (r[1] - 0.5) * Y[k] + 0.5) / 2);
      this.finish = () => {
        c.face(this.look, to, m, b, bw, bh, first[0], first[1], (X[0] * big) / 2, (X[1] * big) / 2, (Y[0] * big) / 2, (Y[1] * big) / 2);
        return { rgba: new Uint8ClampedArray(this.memory.buffer.slice(to, to + n)), x: ax, y: ay, w: bw, h: bh };
      };
      return new ImageData(s.getImageData(0, 0, W, H).data, W, H);
    }
    const { rgba, w: pw, h: ph, chin = 0.13 } = clear!.body,
      step = (a: number, b: number, x: number) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      },
      edge = new Float32Array(W + H).fill(1),
      cut = this.steer.cut,
      n = W * H * 4,
      to = this.room(n),
      a = (this.alone = this.room(33 * 4));
    if (view.body) {
      if (view.cut.bottom) for (let j = 0; j < H; j++) edge[W + j] = 1 - step(1 - view.cut.bottom, 1, (j + 0.5) / H);
    } else {
      for (let i = 0; i < W; i++) edge[i] = step(0, 0.05, (i + 0.5) / W) * step(0, 0.05, 1 - (i + 0.5) / W);
      for (let j = 0; j < H; j++) edge[W + j] = 1 - step(0.8, 0.985, (j + 0.5) / H);
    }
    this.f(a, 27).set([
      ...[x0, y0, RW, RH],
      ...half([o[0] + 0.5, o[1] + 0.5, ...X, ...Y]),
      ...[1, 0, 0, 0, 0, 0, 0, 0],
      ...[(cut[0] + 40) / 256, (cut[1] + 28) / 256],
      ...back,
      ...[chin, 1, y0 < 3 ? 1 : 0],
    ]);
    const softly = this.put(soft),
      base = view.body ? this.put(rgba) : 0,
      rim = this.put(edge);
    new Int32Array(this.memory.buffer, a + 108, 6).set([softly, base, RW, pw, ph, view.body ? 1 : 0]);
    let side = 0;
    if (view.body && (view.cut.sides.left || view.cut.sides.right)) {
      // where an arm goes on beyond the photo it fades out towards that spot
      const s = new Uint8Array(pw * ph).fill(255),
        far = FADE * view.side;
      [view.cut.sides.left, view.cut.sides.right].forEach((e, i) => {
        if (!e) return;
        for (let y = 0; y < ph; y++)
          for (let x = 0; x < Math.min(pw, Math.ceil(far)); x++) {
            const k = y * pw + (i ? pw - 1 - x : x);
            s[k] = (s[k] * step(0, far, Math.hypot(x + 0.5, Math.max(0, e[0] - y, y - e[1])))) | 0;
          }
      });
      side = this.put(s);
    }
    let net: { at: At; from: At; faces: At; n: number } | undefined;
    this.finish = () => {
      if (net) c.netted(this.look, a, to, W, H, net.at, net.from, net.faces, net.n, rim, side);
      else c.bare(this.look, a, to, W, H, vx, vy, big, rim);
      c.plain_(to, W * H);
      return { rgba: new Uint8ClampedArray(this.memory.buffer.slice(to, to + n)), x: 0, y: 0, w: W, h: H };
    };
    this.stand = (rest, faces) => {
      net = { at: this.room(rest.byteLength), from: this.put(rest), faces: this.put(new Int32Array(faces)), n: faces.length };
    };
    this.lay = spots => {
      const p = this.f(net!.at, spots.length);
      for (let i = 0; i < p.length; i += 2) {
        p[i] = (spots[i] - vx) * share;
        p[i + 1] = (spots[i + 1] - vy) * share;
      }
    };
    return undefined;
  }
  /** The net a body hangs on (stand.ts), and how it lies at the moment. */
  stand?: (rest: Float32Array, faces: Uint32Array) => void;
  private lay?: (spots: Float32Array) => void;
  draw({ kp, still, body, share = 1 }: Frame): Piece {
    const t = this.steer.of(kp),
      { at } = this;
    for (const n of ['film', 'points', 'eight', 'box'] as const) this.put(t[n], at[n]);
    if (still) this.f(this.alone + 40, 8).set(still);
    if (this.alone) this.f(this.alone + 100, 1)[0] = share * share * (3 - 2 * share);
    if (body) this.lay!(body);
    for (const s of this.steps) s();
    return this.finish();
  }
  /** Where the time goes, in milliseconds; for looking into it. */
  clock() {
    return this.steps.map(s => {
      const a = performance.now();
      s();
      return performance.now() - a;
    });
  }
  get bytes() {
    return this.memory.buffer.byteLength;
  }
}
