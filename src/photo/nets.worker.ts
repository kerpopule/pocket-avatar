// The networks of the photo model, on a thread of their own. The page ends this thread after each stage: that is the only way a
// browser gives the memory back, and phones have little. Networks: ampixa-talkinghead, see photo.ts.
import '../assets';
import { maps as measure, smooth as even } from './maps';
import type * as Ort from 'onnxruntime-web/webgpu';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { Drawer } from './draw';
import { Bigs } from './bigs';
import type { Piece } from './pen';
import { Crew, pens } from './pens';
import { Quick, type Meta } from './quick';
import { LIDS, STEADY, Light, twice, type Pack, type Show, type Told } from './light';
import { about, file, FILES, FPS, type Feeds, type Maps, type Name, type Own } from './files';
import { runtime } from './run';
import { plate, grow, edge } from './plate';
import { alone, filled, sized, type Alone } from './alone';

export type Film = {
  n: number;
  kp_s: Float32Array;
  kp_d: Float32Array;
  look?: ArrayBufferView;
  pic: { rgb: Uint8Array; w: number; h: number };
  maps: Maps;
  sound: Float32Array;
  soft?: boolean;
  own?: Own;
  one?: Told;
  bare?: boolean;
  twice?: boolean | number;
  /** Without their background: how big the film is, how much of them it shows, what is behind them, and where in it they stand. */
  scene?: { size: [number, number]; show: Show; ground?: ImageBitmap; at?: [number, number, number, number] };
};
export type Stage = {
  canvas: OffscreenCanvas;
  look?: ArrayBufferView;
  pic: Film['pic'];
  maps: Maps;
  light: boolean;
  lean: boolean;
  own?: Own;
  one?: Told;
  norms?: Float32Array[];
  cpu?: boolean; // drawn by the processor
  clear?: Show; // without a background, and only there when asked for: how much of them
};
export type Pictures = { from: number; n: number; kp_s: Float32Array; kp_d: Float32Array };
export type Do =
  | {
      read: {
        look: ArrayBufferView;
        kp_s: Float32Array;
        kp_t?: Float32Array;
        smile?: Float32Array;
        keys: Float32Array;
        big: Uint8Array;
        who?: { of: Float32Array; w: number };
        open?: { look: ArrayBufferView; kp_s: Float32Array };
        lean: boolean;
      };
      id: number;
    }
  | { live: Stage; id: number }
  | { feel: Float32Array; id: number }
  | { pictures: Pictures; id: number }
  | { zero: number; id: number }
  | { chipless: boolean; id: number }
  | { there: boolean; ms: number; id: number }
  | { act: { kp_cond: Float32Array; aud_cond: Float32Array; seed: number }; id: number }
  | { net: Name; feeds: Feeds; id: number }
  | { gauge: true; id: number }
  | { alone: { rgb: Uint8Array; w: number; h: number; step: number; who?: { of: Float32Array; w: number }; share?: Float32Array; sw?: number; near?: [number, number, number]; done?: boolean }; id: number }
  | { look: Float32Array; id: number }
  | {
      teeth: {
        look: ArrayBufferView;
        kp_s?: Float32Array;
        kp_t?: Float32Array;
        poses?: { kp_s: Float32Array; kp: Float32Array };
        lean: boolean;
      };
      id: number;
    }
  | { stitch: { n: number; kp_s: Float32Array; kp_d: Float32Array }; id: number }
  | { film: Film; id: number };
export type Done =
  | { id: number; out: any; times?: Record<string, number> }
  | { id: number; failed: string }
  | { lost: string }
  | { share: number }
  | { pace: { fps: number; each: number; at: number; off: number } }
  | { light: boolean };

declare const Float16Array: { new (from: ArrayLike<number>): ArrayLike<number> }; // in every browser that has the half precision this needs
let ort: typeof Ort;
const tell = (t: Done, give: Transferable[] = []) => (postMessage as any)(t, give),
  on = new Map<Name, Ort.InferenceSession>(),
  times: Record<string, number> = {};

let most = 16384; // the memory it may take, set aside at once, in pieces of 64 KB: one's own light face takes 16 MB while it talks
/** There is no graphics chip for the networks either. */
let chipless = false;
async function net(name: Name) {
  let s = on.get(name);
  if (s) return s;
  ort ??= await runtime(most);
  if (name === 'act') return act();
  const way = about(name)[3],
    big = `${name}_` in FILES ? (`${name}_` as Name) : undefined;
  // While a photo is learnt, graphics memory is given back at once: a quarter as much at the most, and no slower. Safari's engine gives it back only
  // when all the work is done, so there the pieces are used again instead (4 GB at the most on an M5, where giving back came to 8).
  const given = await file(name, () => {});
  s = await ort.InferenceSession.create(given, {
    executionProviders: [
      way === 'cpu' || chipless
        ? 'wasm'
        : {
            name: 'webgpu',
            preferredLayout: way,
            ...(most === 16384 && { storageBufferCacheMode: SAFARI ? ('bucket' as const) : ('lazyRelease' as const) }),
          },
    ],
    ...(big && { externalData: [{ path: about(big)[0].split('/').at(-1)!.replace('.data', '.bin'), data: await file(big, () => {}) }] }),
  });
  on.set(name, s!);
  return s!;
}
const SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
const text = async (name: Name) => JSON.parse(new TextDecoder().decode(await file(name, () => {})));
/** The motion network: the original one, not the quick copy, which moves less. Its weights travel in 8 bits and are widened here. */
let plan: { size: number; parts: [number, number, number, number][]; steps: number[][] };
async function act() {
  plan = await text('act__');
  const packed = await file('act_', () => {}),
    from = packed.buffer as ArrayBuffer,
    wide = new (Float16Array as any)(plan.size / 2);
  for (const [rows, n, at, to] of plan.parts) {
    const scale = new Float32Array(from, at, rows),
      q = new Int8Array(from, at + rows * 4, n),
      each = n / rows;
    for (let r = 0, i = 0, o = to / 2; r < rows; r++) for (const end = i + each, k = scale[r]; i < end; i++) wide[o++] = q[i] * k;
  }
  const s = await ort.InferenceSession.create(await file('act', () => {}), {
    executionProviders: [{ name: 'webgpu', preferredLayout: 'NHWC' }],
    externalData: [{ path: 'act.bin', data: new Uint8Array(wide.buffer) }],
  });
  on.set('act', s);
  return s;
}
/** Seeded noise with the usual bell curve. */
function bell(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  const flat = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (n: number) => Float32Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - flat())) * Math.cos(2 * Math.PI * flat()));
}
/** Ten steps from noise to 80 pictures of motion (the makers use 50; ten are as lively). */
let fixed: { seed: number; noise: Float32Array[]; from: (n: number) => Float32Array } | undefined;
async function move({ kp_cond, aud_cond, seed }: { kp_cond: Float32Array; aud_cond: Float32Array; seed: number }) {
  const s = await net('act'),
    N = 80 * 265,
    kp = new ort.Tensor('float32', kp_cond, [1, 265]),
    aud = new ort.Tensor('float32', aud_cond, [1, 80, 1103]);
  if (fixed?.seed !== seed) {
    const from = bell(seed);
    fixed = { seed, from, noise: plan.steps.slice(1).map(() => from(N)) };
  }
  let x = fixed.from(N);
  for (const [i, [t, a, b, next, c, sigma]] of plan.steps.entries()) {
    const clean = (
      await s.run({
        x: new ort.Tensor('float32', x, [1, 80, 265]),
        kp_cond: kp,
        aud_cond: aud,
        t: new ort.Tensor('int64', BigInt64Array.of(BigInt(t)), [1]),
      })
    ).motion.data as Float32Array;
    if (next === undefined) return clean;
    const z = fixed.noise[i],
      y = new Float32Array(N);
    for (let j = 0; j < N; j++) y[j] = clean[j] * next + c * (a * x[j] - clean[j] / b) + sigma * z[j];
    x = y;
  }
  return x;
}
/** How much of every spot is the person's, by Longpipe (Bhattacharyya, MIT). It sees 768 x 1280 at once; `near` [x, y, side] is where the head is: it gets a
 * second, closer look, for the hair. If the network cannot run here, the small finder's answer, along the edges in the picture. */
async function outline(rgb: Uint8Array, w: number, h: number, step: number, who?: { of: Float32Array; w: number }, near?: [number, number, number]): Promise<[Float32Array, number]> {
  try {
    for (const [k, s] of on)
      if (k !== 'outline') {
        await s.release();
        on.delete(k);
      }
    const s = await net('outline'),
      W = 768,
      H = 1280,
      look = async (rgb: ArrayLike<number>, w: number, h: number, step: number): Promise<[Float32Array, number, number]> => {
        const k = Math.min(W / w, H / h),
          a = Math.min(W, Math.round(w * k)),
          b = Math.min(H, Math.round(h * k)),
          x = sized(rgb, w, h, a, b, 3, step),
          y = new Float32Array(3 * W * H),
          l = (W - a) >> 1,
          t = (H - b) >> 1;
        // beside the picture its edge goes on
        for (let v = 0, i = 0; v < H; v++) {
          const r = Math.min(b - 1, Math.max(0, v - t)) * a;
          for (let u = 0; u < W; u++, i++) {
            const o = 3 * (r + Math.min(a - 1, Math.max(0, u - l)));
            y[i] = x[o] / 255;
            y[i + W * H] = x[o + 1] / 255;
            y[i + 2 * W * H] = x[o + 2] / 255;
          }
        }
        const out = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', y, [1, 3, H, W]) }))[s.outputNames[0]].data as Float32Array,
          share = new Float32Array(a * b);
        for (let v = 0; v < b; v++) for (let u = 0; u < a; u++) share[v * a + u] = Math.min(1, Math.max(0, out[(v + t) * W + u + l]));
        filled(x, share, a, b);
        if (who && !near && share.reduce((p, q) => p + q, 0) < 0.01 * share.length) throw new Error('nobody');
        return [share, a, b];
      };
    let [share, a, b] = await look(rgb, w, h, step);
    if (near && near[2] < 0.55 * Math.max(w, h)) {
      const [x0, y0, n] = near.map(Math.round),
        x1 = Math.max(0, x0),
        y1 = Math.max(0, y0),
        cw = Math.min(w, x0 + n) - x1,
        ch = Math.min(h, y0 + n) - y1;
      if (cw > 64 && ch > 64) {
        const part = new Float32Array(cw * ch * 3);
        for (let v = 0, i = 0; v < ch; v++) for (let u = 0; u < cw; u++) for (let c = 0; c < 3; c++, i++) part[i] = rgb[((y1 + v) * w + x1 + u) * step + c];
        const [fine, fa, fb] = await look(part, cw, ch, 3),
          // everything at the size of the photo from here on: the head at its own sharpness, softly joined to the rest
          full = sized(share, a, b, w, h),
          big = sized(fine, fa, fb, cw, ch),
          soft = 0.1 * n;
        for (let v = 0; v < ch; v++)
          for (let u = 0; u < cw; u++) {
            const edge = Math.min(x1 ? u : 1e9, x1 + cw < w ? cw - 1 - u : 1e9, y1 ? v : 1e9, y1 + ch < h ? ch - 1 - v : 1e9),
              k = Math.min(1, edge / soft),
              i = (y1 + v) * w + x1 + u;
            full[i] += (big[v * cw + u] - full[i]) * k * k * (3 - 2 * k);
          }
        [share, a, b] = [full, w, h];
      }
    }
    return [share, a];
  } catch (e) {
    if (!who) throw e;
    console.warn('outline', e);
    const n = 512,
      g = sized(rgb, w, h, n, n, 3, step),
      I = new Float32Array(n * n);
    for (let i = 0; i < I.length; i++) I[i] = (0.3 * g[3 * i] + 0.59 * g[3 * i + 1] + 0.11 * g[3 * i + 2]) / 255;
    return [edge(I, grow(who.of, who.w, n), 6), n];
  }
}
const point3 = (x: Float32Array, i: number) => new ort.Tensor('float32', x.slice(i * 63, i * 63 + 63), [1, 21, 3]);

onmessage = async ({ data: d }: MessageEvent<Do>) => {
  try {
    if ('chipless' in d) return void (chipless = d.chipless);
    if ('zero' in d) zero = d.zero;
    else if ('there' in d) {
      there = { from: share(), to: d.there ? 1 : 0, at: performance.now(), ms: d.ms };
      again?.();
    }
    else if ('pictures' in d) {
      const { from, n, kp_s, kp_d } = d.pictures;
      for (const i of planned.keys()) if (i >= from || i < from - 200) planned.delete(i);
      for (let i = 0; i < n; i++) planned.set(from + i, [kp_s.subarray(i * 63, i * 63 + 63), kp_d.subarray(i * 63, i * 63 + 63)]);
    } else if ('live' in d) {
      if (d.live.one) most = 4096;
      tell({ id: d.id, out: await begin(d.live) });
    } else if ('gauge' in d) tell({ id: d.id, out: await gauge?.() });
    else if ('feel' in d) {
      const h = (await (await net('hear')).run({ wav: new ort.Tensor('float32', d.feel, [1, d.feel.length]) })).h50.data as Float32Array,
        n = 80,
        skip = Math.round(d.feel.length / 640 - 0.5) - n,
        h25 = new Float32Array(n * 512);
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 512; k++) h25[i * 512 + k] = (h[2 * (skip + i) * 512 + k] + h[(2 * (skip + i) + 1) * 512 + k]) / 2;
      tell({ id: d.id, out: (await (await net('hear2')).run({ h25: new ort.Tensor('float32', h25, [1, n, 512]) })).feat.data });
    } else if ('alone' in d) {
      const { rgb, w, h, step, who, share, sw, near, done } = d.alone,
        of = share ? ([share, sw!] as const) : await outline(rgb, w, h, step, who, near),
        out: Alone & { share?: Float32Array; sw?: number } = alone(rgb, w, h, ...of, step, done);
      if (!share) [out.share, out.sw] = of; // the same head again needs no second look
      tell({ id: d.id, out }, [out.rgba.buffer, ...(out.share ? [out.share.buffer as ArrayBuffer] : [])]);
    } else if ('net' in d) {
      for (const [k, s] of on)
        if (k !== d.net) {
          await s.release();
          on.delete(k);
        } // one at a time
      const s = await net(d.net),
        out = await s.run(
          Object.fromEntries(
            Object.entries(d.feeds).map(([k, v]) => [
              k,
              new ort.Tensor(v.data instanceof BigInt64Array ? 'int64' : 'float32', v.data as any, Array.from(v.shape)),
            ]),
          ),
        );
      tell({ id: d.id, out: Object.fromEntries(Object.entries(out).map(([k, t]) => [k, { data: t.data, shape: [...t.dims] }])) });
    } else if ('act' in d) {
      if (!planned.size)
        for (const [k, s] of on)
          if (k !== 'act') {
            await s.release();
            on.delete(k);
          }
      thinking = true;
      try {
        tell({ id: d.id, out: await move(d.act) });
      } finally {
        thinking = false;
      }
    } else if ('look' in d) {
      const s = await net('look'),
        t = (await s.run({ img256: new ort.Tensor('float16', new Float16Array(d.look) as any, [1, 3, 256, 256]) })).f_s;
      tell({ id: d.id, out: t.data });
    } else if ('teeth' in d) {
      // A photo with closed lips shows no teeth, and invented anew in every picture they flicker. So the network draws the open mouth once, and that picture is the source of all others.
      const { look, kp_s, kp_t, poses, lean } = d.teeth;
      let look2 = look,
        norms: Float32Array[] | undefined;
      const p = await Drawer.make(await text('face'), (await file('face_', () => {})).buffer, lean);
      if (!p) throw new Error('graphics');
      try {
        p.photo(new Float32Array(look as any));
        if (kp_s && kp_t) {
          const img: Uint8Array = await p.shoot(kp_s, kp_t);
          const x = new Float32Array(3 * 65536);
          for (let c = 0; c < 3; c++)
            for (let v = 0; v < 256; v++)
              for (let u = 0; u < 256; u++) {
                const i = 4 * (1024 * v + 2 * u) + c;
                x[c * 65536 + v * 256 + u] = (img[i] + img[i + 4] + img[i + 2048] + img[i + 2052]) / 1020;
              }
          look2 = (await (await net('look')).run({ img256: new ort.Tensor('float16', new Float16Array(x) as any, [1, 3, 256, 256]) })).f_s
            .data as any;
          if (poses) p.photo(new Float32Array(look2 as any));
        }
        // The averages over some poses, for the drawing of a part of the picture (see draw.ts).
        if (poses)
          for (let i = 0, n = poses.kp.length / 63; i < n; i++) {
            await p.shoot(kp_t ?? poses.kp_s, poses.kp.subarray(i * 63, i * 63 + 63));
            const one: Float32Array[] = await p.norms();
            norms = norms ? norms.map((a, k) => a.map((v, j) => v + one[k][j] / n)) : one.map(a => a.map(v => v / n));
          }
      } finally {
        p.end();
      }
      tell({ id: d.id, out: { look: look2, norms } });
    } else if ('read' in d) {
      const out = await read(d.read);
      tell({ id: d.id, out, times }, [...Object.values(out.maps).map(a => a.buffer as ArrayBuffer), ...out.photos.map(a => a.buffer)]);
    } else if ('stitch' in d) {
      const s = await net('stitch'),
        { n, kp_s, kp_d } = d.stitch;
      for (let i = 0; i < n; i++)
        kp_d.set((await s.run({ kp_s: point3(kp_s, i), kp_d: point3(kp_d, i) })).kp_d_new.data as Float32Array, i * 63);
      tell({ id: d.id, out: kp_d });
    } else {
      const out = await film(d.film);
      tell({ id: d.id, out, times }, [out]);
    }
  } catch (e) {
    tell({ id: d.id, failed: String((e as Error)?.message ?? e) });
  }
};

/** The light painter for every picture. */
const one = async () => {
  const m = (await text('one')) as Pack;
  m.bin = (await file('one_', () => {})).buffer as ArrayBuffer;
  return m;
};
/** The photo of somebody who smiles with their teeth, with the lips of look 0, which meet: what the network changed is added to the photo, so skin and hair keep
 * every detail; where the change is great (lips, teeth) the drawing takes over. */
function calm(big: Uint8Array, was: Uint8Array, K: Float32Array) {
  const n = 512,
    N = n * n,
    d = Array.from({ length: 3 }, () => new Float32Array(N)),
    hard = new Float32Array(N),
    out = new Uint8Array(big.length);
  for (let i = 0; i < N; i++) {
    let m = 0;
    for (let c = 0; c < 3; c++) {
      d[c][i] = 255 * K[c * N + i] - was[4 * i + c];
      m = Math.max(m, Math.abs(d[c][i]));
    }
    hard[i] = Math.min(1, m / 24);
  }
  const soft = (x: Float32Array, r: number) => {
    for (let way = 0; way < 2; way++)
      for (let turn = 0; turn < 2; turn++) {
        const y = x.slice(),
          step = way ? n : 1;
        for (let a = 0; a < n; a++) {
          let s = 0;
          const o = way ? a : a * n;
          for (let b = -r; b < n + r; b++) {
            if (b + r < n) s += y[o + (b + r) * step];
            if (b - r - 1 >= 0) s -= y[o + (b - r - 1) * step];
            if (b >= 0 && b < n) x[o + b * step] = s / (2 * r + 1);
          }
        }
      }
    return x;
  };
  soft(hard, 4);
  for (let i = 0; i < N; i++) {
    const t = Math.min(1, Math.max(0, (hard[i] - 0.25) / 0.3));
    hard[i] = t * t * (3 - 2 * t);
  }
  soft(hard, 2);
  const at = (f: (i: number) => number, x: number, y: number) => {
    const u = Math.min(n - 1.001, Math.max(0, x / 2 - 0.25)),
      v = Math.min(n - 1.001, Math.max(0, y / 2 - 0.25)),
      a = u | 0,
      b = v | 0,
      s = u - a,
      t = v - b,
      i = b * n + a;
    return (f(i) * (1 - s) + f(i + 1) * s) * (1 - t) + (f(i + n) * (1 - s) + f(i + n + 1) * s) * t;
  };
  for (let y = 0; y < 2 * n; y++)
    for (let x = 0; x < 2 * n; x++) {
      const o = 3 * (y * 2 * n + x),
        h = at(i => hard[i], x, y);
      for (let c = 0; c < 3; c++)
        out[o + c] = Math.min(255, Math.max(0, h * at(i => 255 * K[c * N + i], x, y) + (1 - h) * (big[o + c] + at(i => d[c][i], x, y))));
    }
  return out;
}
/** A new picture: the big network draws it with eight expressions, the reader turns those into the maps the light painter works from. The big ones are gone afterwards. */
async function read({ look, kp_s, kp_t, smile, keys, big, who, open, lean }: Extract<Do, { read: unknown }>['read']): Promise<Told> {
  let t = performance.now();
  const step = (n: string) => {
    times[n] = performance.now() - t;
    t = performance.now();
  };
  const s = await net('stitch');
  for (let i = 1; i < 8; i++)
    keys.set((await s.run({ kp_s: point3(kp_s, 0), kp_d: point3(keys, i) })).kp_d_new.data as Float32Array, i * 63);
  const p = chipless
      ? new Bigs(8 + +!!kp_t + +!!smile, part => tell({ share: part }))
      : await Drawer.make(await text('face'), (await file('face_', () => {})).buffer, lean),
    N = 512 * 512,
    K = new Float32Array(8 * 3 * N);
  if (!p) throw new Error('graphics');
  const put = (img: Uint8Array, k: number) => {
    for (let i = 0, o = k * 3 * N; i < N; i++, o++) {
      K[o] = img[4 * i] / 255;
      K[o + N] = img[4 * i + 1] / 255;
      K[o + 2 * N] = img[4 * i + 2] / 255;
    }
  };
  /** The chip draws one after the other, the processor several at the same time. */
  const all = async (from: Float32Array, to: (k: number) => Float32Array, which: number[]) => {
    if (chipless) await Promise.all(which.map(async k => put(await p.shoot(from, to(k)), k)));
    else for (const k of which) put(await p.shoot(from, to(k)), k);
  };
  step('read big');
  try {
    let from = look,
      at = smile ?? kp_s;
    p.photo(new Float32Array(from as any));
    if (kp_t) {
      // no teeth in the photo: they are invented once, and that picture is where all others come from
      const img: Uint8Array = await p.shoot(kp_s, kp_t),
        x = new Float32Array(3 * 65536);
      for (let c = 0; c < 3; c++)
        for (let v = 0; v < 256; v++)
          for (let u = 0; u < 256; u++) {
            const i = 4 * (1024 * v + 2 * u) + c;
            x[c * 65536 + v * 256 + u] = (img[i] + img[i + 4] + img[i + 2048] + img[i + 2052]) / 1020;
          }
      from = (await (await net('look')).run({ img256: new ort.Tensor('float16', new Float16Array(x) as any, [1, 3, 256, 256]) })).f_s
        .data as any;
      at = kp_t;
      p.photo(new Float32Array(from as any));
    }
    const lips = (k: number) => keys[k * 63 + 58] - keys[k * 63 + 61],
      wide = (k: number) => !!open && (k === 7 || lips(k) - lips(0) > 0.015); // a drawn character has a second picture with mouth open and eyes shut: the open mouths come from there, and the shut eyes
    const each = [0, 1, 2, 3, 4, 5, 6, 7];
    await all(at, k => keys.subarray(k * 63, k * 63 + 63), each.filter(k => !wide(k)));
    if (open) {
      p.photo(new Float32Array(open.look as any));
      await all(
        open.kp_s,
        k => {
          const to = keys.slice(k * 63, k * 63 + 63);
          for (let a = 0; a < 3; a++) {
            const d = STEADY.reduce((v, i) => v + to[i * 3 + a] - open.kp_s[i * 3 + a], 0) / STEADY.length;
            for (const i of LIDS) to[i * 3 + a] = open.kp_s[i * 3 + a] + d;
          } // nothing more to close
          return to;
        },
        each.filter(wide),
      );
    }
    if (smile) big = calm(big, await p.shoot(smile, smile), K);
  } finally {
    p.end();
  }
  step('read draw');
  for (const [k, s] of on) {
    await s.release();
    on.delete(k);
  }
  const r = await net('reader'),
    reading = r.run({ K: new ort.Tensor('float32', K, [1, 8, 3, 512, 512]), key: new ort.Tensor('float32', keys, [1, 8, 21, 3]) }),
    { maps: lead, msure } = measure(K, keys),
    out = await reading,
    maps: Record<string, Float32Array> = { maps: lead, msure };
  for (const [k, v] of Object.entries(out)) if (k !== 'two') maps[k] = (v.data as Float32Array).slice();
  step('read read');
  if (open) {
    even(maps.maps);
    even(maps.msure);
  }
  maps.firm = Float32Array.of(open ? 60 : 1);
  maps.keys = keys.slice();
  maps.rest = keys.slice(0, 63);
  const near = new Uint8Array(1024 * 1024 * 4).fill(255),
    two = twice(out.two.data as Float32Array);
  for (let i = 0; i < 1048576; i++) {
    near[4 * i] = big[3 * i];
    near[4 * i + 1] = big[3 * i + 1];
    near[4 * i + 2] = big[3 * i + 2];
  }
  await r.release();
  on.delete('reader');
  step('read rest');
  const behind = who && plate(near, who.of, who.w);
  step('read plate');
  return { maps, photos: [near, two], plate: behind };
}

// Live: the drawing goes on by itself, always the picture that is due now.
const SLOW = 80; // ms a picture: from there on (12 a second) the light network looks better than the sharp one
let zero = 0,
  thinking = false; // while it plans, the drawing leaves the graphics chip some room
const planned = new Map<number, [Float32Array, Float32Array]>();
/** Slow devices skip pictures. Of the one that is due and its neighbours they show the one where the lips meet, if there is one: that is what the eye checks. */
function telling(i: number, last: number) {
  const open = (k: number) => {
    const p = planned.get(k)?.[1];
    return p ? p[58] - p[61] : NaN;
  }; // lower lip against upper lip
  let best = i,
    low = open(i) - 0.002;
  for (const k of [i + 1, i - 1])
    if (k > last && open(k) < low) {
      low = open(k);
      best = k;
    }
  return best;
}
/** The ways to draw, best first: all with the big network; the light one with the mouth, and blinking eyes, by the big one; a light one alone. `own` is a light network that has learnt this one ready-made person. */
type Way = 'face' | 'pair+' | 'pair' | 'own' | 'soft'; // face and pair+: mouth and eyes enlarged as well
/** The control points at a moment between two planned pictures: a smooth curve through all of them, so that lips that meet still meet. */
function between(t: number, out: Float32Array) {
  const i = Math.floor(t),
    f = t - i,
    b = planned.get(i)?.[1];
  if (!b) return false;
  const c = planned.get(i + 1)?.[1] ?? b,
    a = planned.get(i - 1)?.[1] ?? b,
    d = planned.get(i + 2)?.[1] ?? c,
    g = f * f,
    h = g * f;
  for (let k = 0; k < 63; k++)
    out[k] = b[k] + 0.5 * ((c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * g + (3 * (b[k] - c[k]) + d[k] - a[k]) * h);
  return true;
}
/** A person with a small network of their own is drawn as often as the screen shows a picture, or evenly every second or third time. */
let again: (() => void) | undefined; // drawing goes on
let there = { from: 0, to: 0, at: 0, ms: 1 };
const share = () => there.from + (there.to - there.from) * Math.min(1, (performance.now() - there.at) / there.ms);
let gauge: (() => Promise<unknown>) | undefined;
async function smooth(stage: Stage, meta?: Meta, bin?: ArrayBuffer) {
  const { canvas, pic, maps, clear } = stage;
  let who = stage.one;
  stage.one = undefined;
  const p = who ? await Light.make(await one()) : await Quick.make(meta!, bin!);
  if (!p) throw new Error('graphics');
  if (who) await (p as Light).person(who);
  if (clear && who?.body) (p as Light).stage(canvas, pic, maps, 0, { body: who.body, show: clear });
  else p.stage(canvas, pic, maps);
  void p.lost.then(why => tell({ lost: String((why as GPUDeviceLostInfo)?.message || why) }));
  const own = !!who,
    kp = who ? who.maps.rest.slice() : new Float32Array(63),
    t: number[] = [];
  who = undefined; // it is all on the graphics chip now
  for (let i = 0; i < 12; i++) {
    const a = performance.now();
    await p.show(kp);
    t.push(performance.now() - a);
  }
  const each = t.sort((a, b) => a - b)[3];
  // for looking into it: a picture by itself, many at once, and one where only the body moves (milliseconds)
  gauge = async () => {
    const round = async (n: number, f: () => Promise<unknown>, wait: boolean) => {
      const a = performance.now(),
        all: Promise<unknown>[] = [];
      for (let i = 0; i < n; i++) wait ? await f() : all.push(f());
      const b = performance.now();
      await Promise.all(all);
      return [(performance.now() - a) / n, (b - a) / n].map(x => Math.round(x * 100) / 100);
    };
    const l = p as Light,
      q = kp.slice();
    return { alone: await round(30, () => p.show(q), true), together: await round(30, () => p.show(q), false), body: await round(30, () => l.move?.() ?? Promise.resolve(), true), bodies: await round(30, () => l.move?.() ?? Promise.resolve(), false), turn };
  };
  await net('stitch');
  let on = 0,
    took = each,
    // without a background the body moves with every picture of the screen, and a face 30 times a second is enough where 60 would keep the chip busy
    least = clear && own && each > 4 ? 2 : 1,
    step = clear && own ? (each > 45 ? 3 : least) : each > 28 ? 3 : each > 13 ? 2 : 1,
    beat = 0,
    before = 0,
    turn = 16.7,
    n = 0,
    sum = 0,
    since = performance.now(),
    calm = 0,
    free = 0, // a weak chip rests a little after each picture, so that the rest of the computer still answers
    gone = false;
  const tick = (at: number) => {
    if (clear && own && gone && !there.to) {
      before = 0;
      again = () => {
        again = undefined;
        requestAnimationFrame(tick);
      };
      return;
    }
    requestAnimationFrame(tick);
    if (before) turn += (Math.min(50, at - before) - turn) * 0.05; // how often the screen shows a picture
    before = at;
    if (turn < 12 && beat++ % 2) return; // 120 a second is more than anyone sees here
    const heavy = took > 34,
      skip = turn >= 12 && !!(beat++ % step) && !heavy;
    if (skip && clear && own && !gone && on < 2 && zero && (p as Light).move) {
      const now = share();
      if (now) {
        (p as Light).appear(now);
        void (p as Light).move();
      }
    }
    if (skip || on > (heavy ? 0 : 1) || !zero || performance.now() < free) return;
    if (clear && own) {
      const now = share();
      if (!now && !there.to) {
        if (gone) return; // nobody to be seen: nothing is drawn
        gone = true;
      } else gone = false;
      (p as Light).appear(now);
    }
    if (!between((performance.timeOrigin + performance.now() + took + turn / 2 - zero) / 40, kp)) return;
    on++;
    n++;
    const a = performance.now();
    void p.show(kp).then(() => {
      on--;
      const d = performance.now() - a;
      sum += d;
      took += (Math.min(250, d) - took) * 0.1;
      if (d > 34) free = performance.now() + Math.min(40, d * 0.2);
    });
    if (a - since > 1000) {
      const mean = sum / Math.max(1, n);
      tell({ pace: { fps: (n / (a - since)) * 1000, each: mean, at: 0, off: 0 } });
      if (mean > turn * step * (clear && own ? 1.6 : 0.9) && step < 3) {
        step++;
        calm = 0;
      } else if (step > least && mean < turn * (step - 1) * (clear && own ? 1.2 : 0.6) && ++calm > 3) {
        step--;
        calm = 0;
      }
      since = a;
      n = sum = 0;
    }
  };
  requestAnimationFrame(tick);
  return { sharp: true, way: 'quick', each, size: p.size, chip: p.chip };
}
/** No graphics chip that can do it: the processor draws (pens.ts). */
async function patient({ canvas, pic, maps, clear, one: who }: Stage) {
  const p = await pens({
    canvas,
    net: await one(),
    who: who!,
    pic,
    maps,
    clear,
    at: (ms, kp) => !!zero && between((performance.timeOrigin + ms - zero) / 40, kp),
    share,
    pace: (fps, each, off) => tell({ pace: { fps, each, at: 0, off } }),
    lost: why => tell({ lost: why }),
  });
  await net('stitch');
  return { sharp: true, way: 'quick', each: p.each, size: p.size, chip: `processor, ${p.cores} at a time` };
}
async function begin(stage: Stage) {
  const { canvas, look, pic, maps, light, lean, own, norms } = stage;
  if (stage.one && stage.cpu) return patient(stage);
  if (stage.one) return smooth(stage);
  if (stage.clear) throw new Error('nobody to draw');
  if (own) {
    const meta = await text(own);
    if (meta.quick) return smooth(stage, meta, (await file(`${own}_` as Name, () => {})).buffer as ArrayBuffer);
  }
  const ways: Way[] = own
    ? ['own']
    : [...(light ? [] : ['face' as const]), ...(norms ? ['pair+' as const, 'pair' as const, 'soft' as const] : ['soft' as const])];
  const get = async (n: Name) => [await text(n), (await file(`${n}_` as Name, () => {})).buffer] as const;
  const pen = async (way: Way, stage = true) => {
    const p = way.startsWith('pair')
      ? await Drawer.pair(...(await get('soft')), ...(await get('face')), norms, 32, lean)
      : await Drawer.make(...(await get(way === 'own' ? own! : (way as Name))), lean);
    if (!p) throw new Error('graphics');
    p.photo(new Float32Array(look as any));
    if (way === 'face' || way === 'pair+') await p.enlarge(...(await get('crisp')), true);
    if (stage) p.stage(canvas, pic, maps);
    return p;
  };
  let at = 0,
    p = await pen(ways[0]);
  const still = new Float32Array(63),
    speed = async () => {
      const t: number[] = [];
      for (let i = 0; i < 9; i++) {
        const a = performance.now();
        await p.shoot(still, still);
        t.push(performance.now() - a);
      }
      return t.sort((a, b) => a - b)[2];
    };
  let each = await speed(),
    top = 0; // the best way that was fast enough
  while (each > SLOW && at < ways.length - 1) {
    p.end();
    top = ++at;
    p = await pen(ways[at]);
    each = await speed();
  }
  for (const n of ['hear', 'hear2', 'stitch', 'act'] as const) await net(n);
  void (async () => {
    let last = -1,
      each_ = each,
      lag = each,
      n = 0,
      sum = 0,
      off = 0,
      since = 0,
      slow = 0,
      easy = 0,
      ups = 0,
      next: Drawer | undefined;
    const change = (to: number) => {
      at = to;
      void pen(ways[to], false).then(
        s => {
          next = s;
        },
        () => {},
      );
    };
    for (;;) {
      const now = performance.timeOrigin + performance.now(),
        due = Math.round((now + lag - zero) / 40);
      let i = due,
        of = zero ? planned.get(i) : undefined;
      if (of && i > last && each_ > 46) ((i = telling(i, last)), (of = planned.get(i)!));
      if (!of || i <= last) {
        await new Promise(r => setTimeout(r, 3));
        continue;
      }
      last = i;
      const t = performance.now();
      await p.show(...of);
      if (thinking) await new Promise(r => setTimeout(r, each * 0.7));
      else lag += (performance.now() - t - lag) * 0.1;
      n++;
      sum += performance.now() - t;
      off += performance.timeOrigin + performance.now() - zero - i * 40;
      if (performance.now() - since > 1000) {
        tell({ pace: { fps: (n / (performance.now() - since)) * 1000, each: sum / n, at: i, off: off / n } });
        each_ = sum / n;
        slow = sum / n > SLOW ? slow + 1 : 0;
        // Something else needs the computer now: on with the light network, ready before the sharp one goes.
        easy = at > top && sum / n < SLOW / 3 ? easy + 1 : 0;
        if (at < ways.length - 1 && slow === 4) change(at + 1);
        else if (easy === 5 && ups < 3) {
          ups++;
          change(at - 1);
        } // there is room again
        since = performance.now();
        n = sum = off = 0;
      }
      if (next) {
        p.end();
        p = next;
        next = undefined;
        p.stage(canvas, pic, maps);
        lag = 40;
        slow = easy = 0;
        tell({ light: ways[at] === 'soft' });
      }
    }
  })();
  return { sharp: ways[at] !== 'soft', way: ways[at], each, size: p.size };
}

/** The same film, head or whole person, without a graphics chip: several pictures are drawn at the same time and put together in order. */
async function patiently({ n, kp_s, kp_d, pic, maps, sound, one: who, bare, twice: more, scene }: Film) {
  const [W, H] = scene ? scene.size : [pic.w, pic.h],
    crew = new Crew({ net: await one(), who: who!, pic, maps, clear: scene?.show, most: Math.max(W, H) });
  await crew.hire();
  await Promise.all(Array.from({ length: crew.most }, () => crew.hire())); // nobody has to be spoken to meanwhile: one more than live
  const canvas = new OffscreenCanvas(...crew.size),
    c = canvas.getContext('2d', { willReadFrequently: true })!,
    paper = scene && new OffscreenCanvas(W, H),
    g = paper?.getContext('2d', { willReadFrequently: true }),
    every = more && !scene ? (typeof more === 'number' ? FPS / more : 0.5) : (crew.each * n) / crew.length > 90000 ? 2 : 1,
    sign = bare ? (p: Uint8Array) => p : mark(W, H),
    chunks = await tape(W, H),
    coming: Promise<Piece>[] = [],
    t = performance.now();
  if (crew.first) c.putImageData(crew.first, 0, 0);
  if (g) g.imageSmoothingQuality = 'high';
  times.first = crew.each;
  planned.clear();
  for (let i = 0; i < n; i++) planned.set(i, [kp_s.subarray(i * 63, i * 63 + 63), kp_d.subarray(i * 63, i * 63 + 63)]);
  let asked = 0;
  const ask = () => {
    while (crew.free && asked * every < n && coming.length < 2 * crew.length) {
      const kp = new Float32Array(63),
        i = asked++ * every;
      between(i, kp);
      const p = crew.draw(kp, 1 + i / FPS);
      p.then(ask, () => {});
      coming.push(p);
    }
  };
  ask();
  try {
    for (let k = 0, i = 0; i < n; i = ++k * every) {
      while (!coming.length) await new Promise(r => setTimeout(r, 1));
      const p = await coming[0];
      coming.shift();
      ask();
      c.putImageData(new ImageData(p.rgba, p.w, p.h), p.x, p.y);
      if (g) {
        if (scene!.ground) g.drawImage(scene!.ground, 0, 0, W, H);
        else g.fillRect(0, 0, W, H);
        const [x, y, w, h] = scene!.at ?? [0, 0, W, H];
        g.drawImage(canvas, x, y, w, h);
      }
      const f = new VideoFrame(sign(yuv((g ?? c).getImageData(0, 0, W, H).data, W, H)), {
        format: 'I420',
        colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
        codedWidth: W,
        codedHeight: H,
        timestamp: Math.round((i * 1e6) / FPS),
        duration: Math.round((every * 1e6) / FPS),
      });
      chunks.video.encode(f, { keyFrame: k % Math.round((2 * FPS) / every) === 0 });
      f.close();
      while (chunks.video.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 1));
      chunks.check();
      tell({ share: Math.min(1, (i + every) / n) });
    }
    times.each = (performance.now() - t) / Math.ceil(n / every);
    times.every = every;
    return await chunks.end(sound);
  } finally {
    chunks.close();
    crew.end();
    scene?.ground?.close();
  }
}
async function film({ n, kp_s, kp_d, look, pic, maps, sound, soft, own, one: who, bare, twice: more, scene }: Film) {
  if (chipless && who) return patiently({ n, kp_s, kp_d, pic, maps, sound, one: who, bare, twice: more, scene: who.body && scene } as Film);
  if (scene && who?.body) return stood({ n, kp_s, kp_d, pic, maps, sound, one: who, bare, scene } as Film);
  const { rgb, w: W, h: H } = pic,
    frame = new Uint8ClampedArray(W * H * 4);
  for (let i = 0, j = 0; j < frame.length; i += 3, j += 4) {
    frame[j] = rgb[i];
    frame[j + 1] = rgb[i + 1];
    frame[j + 2] = rgb[i + 2];
    frame[j + 3] = 255;
  }
  for (const [k, s] of on) {
    await s.release();
    on.delete(k);
  }
  let began = performance.now();
  const which = own ?? (soft ? 'soft' : 'face'),
    meta = who ? undefined : await text(which),
    bin = who ? undefined : ((await file(`${which}_` as Name, () => {})).buffer as ArrayBuffer),
    light = who && (await Light.make(await one())),
    quick = light ?? (meta?.quick ? await Quick.make(meta, bin!) : undefined),
    big = quick ? undefined : await Drawer.make(meta, bin),
    pen = quick ?? big;
  if (!pen) throw new Error('graphics');
  if (who) await light?.person(who);
  big?.photo(new Float32Array(look as any));
  times.pen = performance.now() - began;
  if (quick) {
    planned.clear();
    for (let i = 0; i < n; i++) planned.set(i, [kp_s.subarray(i * 63, i * 63 + 63), kp_d.subarray(i * 63, i * 63 + 63)]);
  }
  const shoot = (i: number): Promise<Uint8Array> =>
    quick
      ? (() => {
          const k = new Float32Array(63);
          between(i, k);
          return quick.shoot(k);
        })()
      : big!.shoot(kp_s.subarray(i * 63, i * 63 + 63), kp_d.subarray(i * 63, i * 63 + 63));
  await shoot(0); // the first ones also build the graphics programs
  let t = performance.now();
  await shoot(0);
  await shoot(0);
  let each = (performance.now() - t) / 2;
  if (!own && !who) {
    // the whole face enlarged; where the graphics chip is slow only mouth and eyes
    await big!.enlarge(await text('crisp'), (await file('crisp_', () => {})).buffer, each > 130);
    await shoot(0);
    t = performance.now();
    await shoot(0);
    await shoot(0);
    each = (performance.now() - t) / 2;
  }
  const every = each * n > 90000 ? 2 : more && quick ? (typeof more === 'number' ? FPS / more : 0.5) : 1; // slow devices draw every second picture
  times.first = each;
  const sign = bare ? (p: Uint8Array) => p : mark(W, H),
    chunks = await tape(W, H);
  t = performance.now();
  let next = shoot(0);
  try {
    for (let k = 0, i = 0; i < n; i = ++k * every) {
      const now = await next;
      next = i + every < n ? shoot(i + every) : next; // the graphics chip goes on while this picture is put together
      next.catch(() => {});
      paste(frame, rgb, W, now, maps);
      const f = new VideoFrame(sign(yuv(frame, W, H)), {
        format: 'I420',
        colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
        codedWidth: W,
        codedHeight: H,
        timestamp: Math.round((i * 1e6) / FPS),
        duration: Math.round((every * 1e6) / FPS),
      });
      chunks.video.encode(f, { keyFrame: k % Math.round((2 * FPS) / every) === 0 });
      f.close();
      while (chunks.video.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 1));
      chunks.check();
      tell({ share: (i + every) / n });
    }
    times.each = (performance.now() - t) / Math.ceil(n / every);
    times.every = every;
    return await chunks.end(sound);
  } finally {
    await next.catch(() => {});
    chunks.close();
    pen.end();
  }
}

/** Somebody without their background, on another one: the canvas of a conversation, picture by picture. */
async function stood({ n, kp_s, kp_d, pic, maps, sound, one: who, bare, scene }: Film) {
  const {
      size: [W, H],
      show,
      ground,
      at,
    } = scene!,
    canvas = new OffscreenCanvas(16, 16),
    paper = new OffscreenCanvas(W, H),
    g = paper.getContext('2d', { willReadFrequently: true })!,
    light = await Light.make(await one());
  if (!light) throw new Error('graphics');
  await light.person(who!);
  light.stage(canvas, pic, maps, 0, { body: who!.body!, show });
  light.appear(1);
  planned.clear();
  for (let i = 0; i < n; i++) planned.set(i, [kp_s.subarray(i * 63, i * 63 + 63), kp_d.subarray(i * 63, i * 63 + 63)]);
  const kp = new Float32Array(63),
    draw = (i: number) => {
      between(i, kp);
      void light.show(kp, 1 + i / FPS); // the canvas only holds a picture until the browser takes it, so it is looked at right away
      if (ground) g.drawImage(ground, 0, 0, W, H);
      else g.fillRect(0, 0, W, H);
      const [x, y, w, h] = at ?? [0, 0, W, H];
      g.drawImage(canvas, x, y, w, h);
      return g.getImageData(0, 0, W, H).data;
    };
  g.imageSmoothingQuality = 'high';
  draw(0); // the first one also builds the graphics programs
  let t = performance.now();
  draw(0);
  const each = performance.now() - t,
    every = each * n > 90000 ? 2 : 1,
    sign = bare ? (p: Uint8Array) => p : mark(W, H),
    chunks = await tape(W, H);
  t = performance.now();
  try {
    for (let k = 0, i = 0; i < n; i = ++k * every) {
      const f = new VideoFrame(sign(yuv(draw(i), W, H)), {
        format: 'I420',
        colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
        codedWidth: W,
        codedHeight: H,
        timestamp: Math.round((i * 1e6) / FPS),
        duration: Math.round((every * 1e6) / FPS),
      });
      chunks.video.encode(f, { keyFrame: k % Math.round((2 * FPS) / every) === 0 });
      f.close();
      while (chunks.video.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 1));
      chunks.check();
      tell({ share: (i + every) / n });
    }
    times.each = (performance.now() - t) / Math.ceil(n / every);
    return await chunks.end(sound);
  } finally {
    chunks.close();
    light.end();
    ground?.close();
  }
}

async function tape(W: number, H: number) {
  let v: VideoEncoderConfig | undefined,
    a: AudioEncoderConfig | undefined,
    kind: 'aac' | 'opus' = 'aac',
    bad: Error | undefined;
  for (const codec of ['avc1.640033', 'avc1.4d0033', 'avc1.42003e']) {
    const c: VideoEncoderConfig = { codec, width: W, height: H, bitrate: W > 1000 ? 10e6 : 6e6, framerate: FPS, avc: { format: 'avc' } };
    if ((await VideoEncoder.isConfigSupported(c)).supported) {
      v = c;
      break;
    }
  }
  for (const [codec, k] of [
    ['mp4a.40.2', 'aac'],
    ['opus', 'opus'],
  ] as const) {
    const c: AudioEncoderConfig = { codec, sampleRate: 48000, numberOfChannels: 1, bitrate: 128000 };
    if ((await AudioEncoder.isConfigSupported(c)).supported) {
      a = c;
      kind = k;
      break;
    }
  }
  if (!v || !a) throw new Error('video');
  const target = new ArrayBufferTarget(),
    muxer = new Muxer({
      target,
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
      video: { codec: 'avc', width: W, height: H },
      audio: { codec: kind, sampleRate: 48000, numberOfChannels: 1 },
    });
  const fail = (e: Error) => {
      bad ??= e;
    },
    video = new VideoEncoder({
      output: (c, m) =>
        muxer.addVideoChunk(
          c,
          m?.decoderConfig
            ? {
                ...m,
                decoderConfig: {
                  ...m.decoderConfig,
                  colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
                },
              }
            : m,
        ),
      error: fail,
    }),
    audio = new AudioEncoder({
      output: (c, m) =>
        muxer.addAudioChunk(
          c,
          m?.decoderConfig && kind === 'aac'
            ? {
                ...m,
                decoderConfig: { ...m.decoderConfig, sampleRate: 48000, numberOfChannels: 1, description: new Uint8Array([0x11, 0x88]) },
              }
            : m,
        ),
      error: fail,
    });
  video.configure(v);
  audio.configure(a);
  const check = () => {
    if (bad) throw bad;
  };
  return {
    video,
    check,
    close() {
      for (const e of [video, audio]) if (e.state !== 'closed') e.close();
    },
    async end(sound: Float32Array) {
      await video.flush();
      for (let i = 0; i < sound.length; i += 4096) {
        const data = sound.slice(i, i + 4096),
          d = new AudioData({
            format: 'f32-planar',
            sampleRate: 48000,
            numberOfFrames: data.length,
            numberOfChannels: 1,
            timestamp: Math.round((i * 1e6) / 48000),
            data,
          });
        audio.encode(d);
        d.close();
      }
      await audio.flush();
      check();
      muxer.finalize();
      return target.buffer;
    },
  };
}

/** Writes "Made with AI" into the picture, so that a saved video says it too. */
function mark(W: number, H: number) {
  const s = Math.round(Math.min(W, H) * 0.021 * (H > 1.5 * W ? 1.25 : 1)),
    w = Math.round((s * 8.4) / 2) * 2,
    h = Math.round((s * 1.9) / 2) * 2,
    x0 = Math.round((W * 0.018) / 2) * 2,
    y0 = Math.round((H * 0.985 - h) / 2) * 2,
    c = new OffscreenCanvas(w, h),
    g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.beginPath();
  g.roundRect(0, 0, w, h, h / 2);
  g.fill();
  g.fillStyle = '#fff';
  g.font = `600 ${s}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Made with AI', w / 2, h * 0.53);
  const { data } = g.getImageData(0, 0, w, h);
  return (p: Uint8Array) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x),
          white = data[i] / 255,
          a = (data[i + 3] / 255) * (0.5 + 0.5 * white),
          at = (y0 + y) * W + x0 + x;
        p[at] = p[at] * (1 - a) + (16 + 219 * white) * a;
        if (!(x % 2) && !(y % 2))
          for (const plane of [W * H, W * H * 1.25]) {
            const q = plane + ((y0 + y) / 2) * (W / 2) + (x0 + x) / 2;
            p[q] = p[q] * (1 - a) + 128 * a;
          }
      }
    return p;
  };
}

/** RGBA to BT.709 video colours. Browsers label the ones they make themselves differently, and Safari wrongly (pale). */
function yuv(p: Uint8ClampedArray, W: number, H: number) {
  const out = new Uint8Array((W * H * 3) / 2),
    U = W * H,
    V = U + U / 4;
  for (let y = 0, i = 0, o = 0; y < H; y++)
    for (let x = 0; x < W; x++, i += 4, o++) out[o] = 16.5 + 0.18259 * p[i] + 0.61423 * p[i + 1] + 0.06201 * p[i + 2];
  for (let y = 0, o = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2, o++) {
      const a = 4 * (y * W + x),
        b = a + 4 * W,
        r = (p[a] + p[a + 4] + p[b] + p[b + 4]) / 4,
        g = (p[a + 1] + p[a + 5] + p[b + 1] + p[b + 5]) / 4,
        l = (p[a + 2] + p[a + 6] + p[b + 2] + p[b + 6]) / 4;
      out[U + o] = 128.5 - 0.10064 * r - 0.33857 * g + 0.43922 * l;
      out[V + o] = 128.5 + 0.43922 * r - 0.39894 * g - 0.04027 * l;
    }
  return out;
}

/** The makers' paste-back: OpenCV's fixed-point bilinear sampling, then mask * new + (1 - mask) * photo. `img` is 512 x 512 RGBA, or 1024 x 1024. */
function paste(frame: Uint8ClampedArray, base: Uint8Array, W: number, img: Uint8Array, { roi: [x0, x1, y0, y1], mask, map1, map2 }: Maps) {
  const S = Math.sqrt(img.length / 4),
    big = S / 512,
    v = (c: number, x: number, y: number) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : img[(y * S + x) * 4 + c]);
  for (let y = y0, k = 0; y < y1; y++)
    for (let x = x0; x < x1; x++, k++) {
      const m = mask[k];
      if (m === 0) continue;
      const f = map2[k],
        u = (map1[2 * k] + (f & 31) / 32 + 0.5) * big - 0.5,
        w = (map1[2 * k + 1] + (f >> 5) / 32 + 0.5) * big - 0.5,
        sx = Math.floor(u),
        sy = Math.floor(w),
        ax = u - sx,
        ay = w - sy,
        o = 4 * (y * W + x),
        b = 3 * (y * W + x);
      for (let c = 0; c < 3; c++)
        frame[o + c] = Math.trunc(
          m *
            ((1 - ay) * ((1 - ax) * v(c, sx, sy) + ax * v(c, sx + 1, sy)) +
              ay * ((1 - ax) * v(c, sx, sy + 1) + ax * v(c, sx + 1, sy + 1))) +
            (1 - m) * base[b + c],
        );
    }
}
