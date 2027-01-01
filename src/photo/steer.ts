// What the 63 control numbers say to the light painter, before any picture is drawn. The same for the graphics chip (light.ts) and the processor (pen.ts).
import type { Maps } from './files';
import type { Pack, Told } from './light';
import type { Held } from './stand';

export const up4 = (n: number) => (n + 3) >> 2;
export const LIDS = [11, 13, 15, 16, 18],
  STEADY = [0, 1, 2, 3, 4, 7, 8, 9];
export const MOUTH = { w: 80, h: 56, S: 8, P: 64, Q: 128 },
  EYES = { w: 112, h: 36 },
  LIPS = [6, 12, 14, 17, 19, 20],
  FIRM = Array.from({ length: 21 }, (_, i) => i).filter(i => !LIPS.includes(i)); // FIRM: what does not move with speech

/** A tensor as numbers; big ones travel in 8 bits with a scale per row. */
export function read(name: string, from: Pack) {
  const t = from.tensors[name],
    n = t.shape.reduce((a, b) => a * b, 1);
  if (t.scale === undefined) return new Float32Array(from.bin.slice(t.at, t.at + n * 4));
  const q = new Int8Array(from.bin, t.at, n),
    s = new Float32Array(from.bin.slice(t.scale, t.scale + t.shape[0] * 4)),
    out = new Float32Array(n),
    each = n / t.shape[0];
  for (let i = 0; i < n; i++) out[i] = q[i] * s[Math.floor(i / each)];
  return out;
}

export class Steer {
  private say: Float32Array[];
  private wide: Float32Array;
  private like: number;
  private sure: number;
  private also: Float32Array;
  private lid: Float32Array;
  private firm = 1;
  rest!: Float32Array;
  private rest1!: Float32Array;
  private v!: Float32Array;
  private keys!: Float32Array;
  cut!: Float32Array;
  constructor(net: Pack) {
    const get = (n: string) => read(n, net);
    this.wide = get('wide');
    this.like = get('mouth.like')[0];
    this.sure = Math.log(1 + Math.exp(get('mouth.sure')[0]));
    this.also = get('mouth.also');
    this.lid = get('part.1.sure');
    this.say = [
      'say.0',
      'say.2',
      'film',
      'film2',
      'mouth.say.0',
      'mouth.say.2',
      'mouth.film',
      'mouth.fit.0',
      'mouth.fit.2',
      'mouth.fit.4',
      'part.1.fit.0',
      'part.1.fit.2',
    ].flatMap(n => [get(n + '.weight'), get(n + '.bias')]);
  }
  /** Where the three networks find their numbers in `film`, and how many there are. */
  get sizes() {
    const one = this.say[5].length,
      two = this.say[7].length;
    return { one, two, all: one + two + this.say[13].length };
  }
  person(who: Pack | Told) {
    const get = (n: string) => ('maps' in who ? who.maps[n] : read(n, who));
    this.firm = 'maps' in who ? (who.maps.firm?.[0] ?? 1) : who.tensors.firm ? get('firm')[0] : 1;
    this.rest = get('rest');
    this.rest1 = get('rest1');
    this.v = get('v');
    this.keys = get('keys');
    this.cut = get('cut');
  }
  /** How the whole head is turned: the 2 x 2 matrix, less one, that leads from places around kp to places around q. */
  private turned(kp: Float32Array, q: Float32Array) {
    const c = (x: Float32Array, a: number) => STEADY.reduce((v, i) => v + x[i * 3 + a], 0) / STEADY.length,
      a0 = c(kp, 0),
      a1 = c(kp, 1),
      b0 = c(q, 0),
      b1 = c(q, 1),
      e = 0.003;
    let u = e,
      v = 0,
      w = e,
      x = e,
      y = 0,
      z = 0,
      t = e;
    for (const i of STEADY) {
      const a = kp[i * 3] - a0,
        b = kp[i * 3 + 1] - a1,
        c = q[i * 3] - b0,
        d = q[i * 3 + 1] - b1;
      u += a * a;
      v += a * b;
      w += b * b;
      x += c * a;
      y += c * b;
      z += d * a;
      t += d * b;
    }
    const D = u * w - v * v;
    return [(x * w - y * v) / D - 1, (y * u - x * v) / D, (z * w - t * v) / D, (t * u - z * v) / D - 1];
  }
  /** The lips as they would be with the head as in the picture, about their own middle and in sizes of the face. */
  private plain(kp: Float32Array, points = LIPS, ids = FIRM) {
    const K = this.keys,
      n = ids.length,
      ma = [0, 0, 0],
      mb = [0, 0, 0];
    for (const i of ids)
      for (let a = 0; a < 3; a++) {
        ma[a] += kp[i * 3 + a] / n;
        mb[a] += K[i * 3 + a] / n;
      }
    const S = new Float64Array(9),
      X = new Float64Array(9);
    let v = 0;
    for (const i of ids)
      for (let a = 0; a < 3; a++) {
        const p = kp[i * 3 + a] - ma[a];
        v += (K[i * 3 + a] - mb[a]) ** 2;
        for (let b = 0; b < 3; b++) {
          S[a * 3 + b] += p * (kp[i * 3 + b] - ma[b]);
          X[a * 3 + b] += p * (K[i * 3 + b] - mb[b]);
        }
      }
    const size = Math.sqrt(v / (3 * n)),
      e = 0.1 * size * size * n;
    for (let a = 0; a < 3; a++) {
      S[a * 4] += e;
      X[a * 4] += e;
    }
    const c = (a: number, b: number) => {
        const i = (a + 1) % 3,
          j = (a + 2) % 3,
          k = (b + 1) % 3,
          l = (b + 2) % 3;
        return S[i * 3 + k] * S[j * 3 + l] - S[i * 3 + l] * S[j * 3 + k];
      },
      D = S[0] * c(0, 0) + S[1] * c(0, 1) + S[2] * c(0, 2),
      A = new Float64Array(9);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) A[a * 3 + b] += (c(k, a) / D) * X[k * 3 + b];
    const y = new Float32Array(points.length * 3),
      m = [0, 0, 0];
    points.forEach((i, j) => {
      for (let b = 0; b < 3; b++) {
        let q = 0;
        for (let a = 0; a < 3; a++) q += (kp[i * 3 + a] - ma[a]) * A[a * 3 + b];
        y[j * 3 + b] = q;
        m[b] += q / points.length;
      }
    });
    for (let i = 0; i < y.length; i++) y[i] = (y[i] - m[i % 3]) / size;
    return y;
  }
  /** The numbers steer the network: a small part of it runs right here. */
  of(kp: Float32Array) {
    const s = this.say,
      r = this.rest,
      layer = (x: Float32Array, i: number, bend = true) => {
        const w = s[i],
          b = s[i + 1],
          n = x.length,
          y = new Float32Array(b.length);
        for (let j = 0, o = 0; j < y.length; j++) {
          let v = b[j];
          for (let i = 0; i < n; i++) v += w[o++] * x[i];
          y[j] = bend ? v / (1 + Math.exp(-v)) : v;
        }
        return y;
      };
    const off = new Float32Array(63),
      rel = (ids: number[]) => {
        const y = new Float32Array(ids.length * 3);
        for (let a = 0; a < 3; a++) {
          let m = 0;
          for (const i of ids) m += (kp[i * 3 + a] - r[i * 3 + a]) / ids.length;
          ids.forEach((i, j) => (y[j * 3 + a] = (kp[i * 3 + a] - r[i * 3 + a] - m) * 50));
        }
        return y;
      },
      lips = rel(LIPS),
      lids = rel(LIDS),
      join = (...x: Float32Array[]) => {
        const y = new Float32Array(x.reduce((a, b) => a + b.length, 0));
        let o = 0;
        for (const q of x) {
          y.set(q, o);
          o += q.length;
        }
        return y;
      };
    for (let i = 0; i < 63; i++) off[i] = (kp[i] - r[i]) / this.wide[i];
    const eight = new Float32Array((8 * 21 + 24) * 4),
      like = new Float32Array(8),
      K = this.keys,
      sharp = 400 * Math.log(1 + Math.exp(this.like)),
      free = (x: Float32Array, o: number) => {
        const y = new Float32Array(18);
        for (let a = 0; a < 3; a++) {
          let m = 0;
          for (const i of LIPS) m += x[o + i * 3 + a] / 6;
          LIPS.forEach((i, j) => (y[j * 3 + a] = x[o + i * 3 + a] - m));
        }
        return y;
      },
      now = free(kp, 0);
    // which of the eight mouths fits best is told from the lips alone, with the turn of the head taken out
    const l0 = this.plain(kp),
      fit = Array.from({ length: 8 }, (_, q) => {
        const l8 = this.plain(K.subarray(q * 63, q * 63 + 63)),
          x = new Float32Array(54);
        let d = 0;
        for (let i = 0; i < 18; i++) {
          const e = l0[i] - l8[i];
          d += e * e;
          x[i] = l0[i] * 5;
          x[18 + i] = l8[i] * 5;
          x[36 + i] = e * 15;
        }
        return (
          layer(layer(layer(x, 14), 16), 18, false)[0] * 4 - d * 100 * this.sure - (this.firm > 1 && [1, 3, 6, 7].includes(q) ? 30 : 0)
        );
      }),
      top = Math.max(...fit);
    for (let q = 0; q < 8; q++) {
      const f = free(K, q * 63);
      let d = 0;
      for (let i = 0; i < 18; i++) d += (f[i] - now[i]) ** 2;
      like[q] = -d * sharp;
      for (let i = 0; i < 21; i++) eight.set(K.subarray(q * 63 + i * 3, q * 63 + i * 3 + 3), (q * 21 + i) * 4);
      eight.set(this.turned(kp, K.subarray(q * 63, q * 63 + 63)), (168 + q) * 4);
      eight.set([this.cut[q * 2], this.cut[q * 2 + 1], fit[q] - top], (176 + q) * 4);
    }
    [5, 2, 3].forEach((l, e) => {
      eight[(184 + e) * 4 + 2] = fit[l] - top + this.also[e] - (this.firm > 1 ? 9 : 0);
    });
    eight[189 * 4 + 2] = this.firm; // drawn characters: the whole mouth from one picture at a time, and no teeth held in place
    {
      // and how open each eye is, from the lids alone
      const a = this.plain(kp, LIDS, STEADY),
        r0 = this.plain(K, LIDS, STEADY),
        r3 = this.plain(K.subarray(189, 252), LIDS, STEADY),
        x = new Float32Array(45);
      let u = 0,
        v = 1e-6;
      for (let i = 0; i < 15; i++) {
        const e = r3[i] - r0[i];
        u += (a[i] - r0[i]) * e;
        v += e * e;
        x[i] = a[i] * 5;
        x[15 + i] = (a[i] - r0[i]) * 15;
        x[30 + i] = e * 15;
      }
      if (this.firm > 1) {
        const m = (ids: number[], a: number) => ids.reduce((v, i) => v + kp[i * 3 + a], 0) / ids.length,
          e = [m([11, 12, 13], 0), m([11, 12, 13], 1), m([14, 15, 16], 0), m([14, 15, 16], 1)],
          y = (e[1] + e[3]) / 2,
          low = m([17, 18, 19, 20], 1) - y;
        eight[189 * 4 + 3] = 1 / (1 + Math.exp((0.35 - u / v) * 3000));
        eight.set([...e, Math.hypot(e[2] - e[0], e[3] - e[1]), y + 0.62 * low, 20 / low, 0], 190 * 4);
      }
      layer(layer(x, 20), 22, false).forEach((o, e) => {
        eight[(187 + e) * 4 + 2] = 1 / (1 + Math.exp(((u / v - this.lid[0]) * this.lid[1] - o * 4) * 4));
      });
    }
    const z = layer(layer(join(off, this.v, lips, lids), 0), 2),
      m = layer(layer(join(off, lips, this.v, like), 8), 10),
      film = join(layer(z, 4, false), layer(z, 6, false), layer(m, 12, false));
    const mean = (ids: number[], a: number) => ids.reduce((v, i) => v + kp[i * 3 + a], 0) / ids.length,
      box = new Float32Array(8),
      p = new Float32Array(65 * 4),
      put = (i: number, w: number, h: number, c: number[]) => {
        const q = (v: number, n: number) => Math.min(256 - n, Math.max(0, Math.floor((v + 1) * 128 - n / 2 + 0.5)));
        box.set([q(c[0], w), q(c[1], h), ...c], i * 4);
      };
    const mouth = [0, 1].map(a => mean([17, 18, 19, 20], a)),
      eyes = [0, 1].map(a => {
        const e = mean([11, 12, 13, 14, 15, 16], a);
        return e + 0.21 * (mouth[a] - e);
      });
    put(0, MOUTH.w, MOUTH.h, mouth);
    put(1, EYES.w, EYES.h, eyes);
    [kp, r, this.rest1].forEach((q, k) => {
      for (let i = 0; i < 21; i++) p.set(q.subarray(i * 3, i * 3 + 3), (k * 21 + i) * 4);
    });
    [r, this.rest1].forEach((q, k) => p.set(this.turned(kp, q), (63 + k) * 4));
    return { eight, film, box, points: p };
  }
}

/** Where the face picture (512 across) lies in the photo: the makers' table is a straight (affine) one, three of its spots say it all. o: at the first pixel, X and Y: one to the right, one down. */
export function lies({ roi: [x0, x1, y0, y1], map1, map2 }: Maps) {
  const RW = x1 - x0,
    RH = y1 - y0,
    spot = (x: number, y: number) => {
      const k = y * RW + x;
      return [map1[2 * k] + (map2[k] & 31) / 32, map1[2 * k + 1] + (map2[k] >> 5) / 32];
    },
    o = spot(0, 0),
    a = spot(RW - 1, 0),
    b = spot(0, RH - 1),
    X = [(a[0] - o[0]) / (RW - 1), (a[1] - o[1]) / (RW - 1)],
    Y = [(b[0] - o[0]) / (RH - 1), (b[1] - o[1]) / (RH - 1)],
    turn = X[0] * Y[1] - X[1] * Y[0];
  return { o, X, Y, back: [Y[1] / turn, -Y[0] / turn, -X[1] / turn, X[0] / turn] }; // back: from the picture of the head to the photo
}
/** Where the middle of the face is in the photo. */
export function middle(maps: Maps): [number, number] {
  const { o, back: m } = lies(maps),
    u = 256 - o[0],
    v = 320 - o[1];
  return [maps.roi[0] + m[0] * u + m[1] * v, maps.roi[2] + m[2] * u + m[3] * v];
}
/**
 * The networks tilt and move the head inside its own picture, and with a body that would leave the neck behind. So that part is taken out again where
 * the head is laid onto the body (`still` in CLEAR), and the bones do it (stand.ts), from the shoulders up.
 */
export class Neck {
  private high?: number;
  constructor(
    private rest: Float32Array,
    private back: number[],
  ) {}
  hold(kp: Float32Array): { held: Held; still: Float32Array<ArrayBuffer> } {
    const r = this.rest,
      c = (q: Float32Array, a: number) => STEADY.reduce((v, i) => v + q[i * 3 + a], 0) / STEADY.length,
      [a, b, p, q] = [c(r, 0), c(r, 1), c(kp, 0), c(kp, 1)];
    let s = 0,
      k = 0;
    for (const i of STEADY) {
      const u = r[i * 3] - a,
        v = r[i * 3 + 1] - b,
        x = kp[i * 3] - p,
        y = kp[i * 3 + 1] - q;
      s += u * y - v * x;
      k += u * x + v * y;
    }
    const turn = Math.atan2(s, k),
      // the motion network lifts the head a little for good, which makes every neck longer: only what changes counts
      high = q - b;
    this.high = this.high === undefined ? high : this.high + 0.012 * (high - this.high);
    const x = 256 * (p - a),
      y = 256 * 0.4 * (high - this.high),
      [m0, m1, m2, m3] = this.back;
    return {
      held: { turn, x: m0 * x + m1 * y, y: m2 * x + m3 * y },
      still: new Float32Array([Math.cos(turn), Math.sin(turn), a, b, p, q, 0, 0]),
    };
  }
}
