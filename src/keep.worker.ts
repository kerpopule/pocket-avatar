// Packs a face made from a photo small enough to keep (about 6 instead of 60 MB), writes it into the browser's store, and reads it back.
// Nothing leaves the device here: this thread only knows IndexedDB.
import './assets';
import { go } from './keep';
import type { Told } from './photo/light';
import type { Feeds } from './photo/files';
/** a: what the movement network said about the photo; told: what the light painter draws from. */
export type Made = { a: Feeds; told: Told };
export type Keep = { keep: Made; id: string } | { get: string } | { pack: Made } | { open: Blob };
export type Kept = { size: number } | { made?: Made } | { packed: Blob } | { failed: string; name: string };
/** Another number when the painter or the reader changes: older faces are then made again from their photo. 1 had no body yet, the rest is the same. */
const MADE = 2,
  FINE = [1, 2];
type Packed = {
  made: number;
  a: Feeds;
  maps: Record<string, { n: number; whole?: Float32Array; half?: ArrayBuffer; eight?: ArrayBuffer; low?: number[]; step?: number[] }>;
  pictures: Record<string, ArrayBuffer>;
  body?: { w: number; h: number; joints?: Float32Array; lower?: number; chin?: number };
};
const EIGHT = ['tex', 'tex2', 'low', 'low2', 'mouths'],
  HALF = (globalThis as any).Float16Array as
    { new (x: ArrayLike<number> | ArrayBuffer): ArrayLike<number> & { buffer: ArrayBuffer } } | undefined;

const zip = (b: BufferSource, way: 'in' | 'out') =>
  new Response(
    new Blob([b]).stream().pipeThrough(way === 'in' ? new CompressionStream('gzip') : new DecompressionStream('gzip')),
  ).arrayBuffer();
/** Colours as a JPEG, and what lies in the fourth channel by itself: a browser would mix the two. */
async function picture(x: Uint8Array, side: number, fourth: boolean, high = side): Promise<[ArrayBuffer, ArrayBuffer?]> {
  const all = new ImageData(side, high),
    a = new Uint8Array(side * high);
  all.data.set(x);
  for (let i = 0; i < a.length; i++) {
    a[i] = all.data[4 * i + 3];
    all.data[4 * i + 3] = 255;
  }
  const c = new OffscreenCanvas(side, high);
  c.getContext('2d')!.putImageData(all, 0, 0);
  return [await (await c.convertToBlob({ type: 'image/jpeg', quality: 0.96 })).arrayBuffer(), fourth ? await zip(a, 'in') : undefined];
}
async function pixels(b: ArrayBuffer, fourth?: ArrayBuffer) {
  const shot = await createImageBitmap(new Blob([b], { type: 'image/jpeg' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
    g = new OffscreenCanvas(shot.width, shot.height).getContext('2d', { willReadFrequently: true })!;
  g.drawImage(shot, 0, 0);
  const x = new Uint8Array(g.getImageData(0, 0, shot.width, shot.height).data.buffer) as Uint8Array<ArrayBuffer>;
  shot.close();
  if (fourth) {
    const a = new Uint8Array(await zip(fourth, 'out'));
    for (let i = 0; i < a.length; i++) x[4 * i + 3] = a[i];
  }
  return x;
}
async function pack({ a, told }: Made): Promise<Packed> {
  const maps: Packed['maps'] = {};
  for (const [k, x] of Object.entries(told.maps)) {
    const n = x.length,
      L = 65536;
    if (EIGHT.includes(k)) {
      // 8 bits a value, each layer with its own range, as in the ready-made people
      const m = n % L ? n : L,
        y = new Uint8Array(n),
        low: number[] = [],
        step: number[] = [];
      for (let o = 0; o < n; o += m) {
        let lo = Infinity,
          hi = -Infinity;
        for (let i = o; i < o + m; i++) {
          if (x[i] < lo) lo = x[i];
          if (x[i] > hi) hi = x[i];
        }
        const w = Math.max(hi - lo, 1e-6) / 255;
        low.push(lo);
        step.push(w);
        for (let i = o; i < o + m; i++) y[i] = Math.round((x[i] - lo) / w);
      }
      maps[k] = { n, eight: y.buffer, low, step };
    } else maps[k] = n > 4096 && HALF ? { n, half: new HALF(x).buffer } : { n, whole: x };
  }
  const pictures: Packed['pictures'] = {},
    put = async (k: string, x: Uint8Array, side: number, fourth: boolean, high = side) => {
      const [b, f] = await picture(x, side, fourth, high);
      pictures[k] = b;
      if (f) pictures[`${k}_`] = f;
    };
  await put('near', told.photos[0], 1024, !!told.body);
  await put('two', told.photos[1], 1024, !!told.body);
  if (told.body) await put('body', told.body.rgba, told.body.w, true, told.body.h);
  if (told.plate) {
    await put('behind', told.plate.behind, 1024, true);
    await put('loose', told.plate.loose, 512, true);
  }
  return {
    made: MADE,
    a: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { data: Float32Array.from(v.data as Float32Array), shape: v.shape }])),
    maps,
    pictures,
    body: told.body && { w: told.body.w, h: told.body.h, joints: told.body.joints, lower: told.body.lower, chin: told.body.chin },
  };
}
async function unpack(p: Packed): Promise<Made> {
  const maps: Record<string, Float32Array> = {},
    q = p.pictures;
  for (const [k, m] of Object.entries(p.maps)) {
    if (m.whole) maps[k] = m.whole;
    else if (m.half) maps[k] = Float32Array.from(new HALF!(m.half));
    else {
      const x = new Uint8Array(m.eight!),
        y = (maps[k] = new Float32Array(m.n)),
        n = m.n / m.low!.length;
      for (let l = 0, i = 0; l < m.low!.length; l++)
        for (const end = i + n, a = m.low![l], b = m.step![l]; i < end; i++) y[i] = a + b * x[i];
    }
  }
  return {
    a: p.a,
    told: {
      maps,
      photos: [await pixels(q.near, q.near_), await pixels(q.two, q.two_)],
      body: p.body && { ...p.body, rgba: await pixels(q.body, q.body_) },
      plate: q.behind && { behind: await pixels(q.behind, q.behind_), loose: await pixels(q.loose, q.loose_) },
    },
  };
}
const size = (x: unknown): number =>
  x instanceof ArrayBuffer
    ? x.byteLength
    : ArrayBuffer.isView(x)
      ? x.byteLength
      : x && typeof x === 'object'
        ? Object.values(x).reduce((a: number, v) => a + size(v), 0)
        : 8;

/** One file of it, for a program that keeps it itself: what there is in words, and after it all the numbers. */
function bundle(p: Packed) {
  const parts: ArrayBuffer[] = [];
  let at = 0;
  const words = JSON.stringify(p, (_, x) => {
    const f = x instanceof Float32Array,
      b = f ? (x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength) as ArrayBuffer) : x instanceof ArrayBuffer ? x : undefined;
    if (!b) return x;
    parts.push(b);
    at += b.byteLength;
    return { $: f ? 'f' : 'b', at: at - b.byteLength, n: b.byteLength };
  });
  const head = new TextEncoder().encode(words);
  return new Blob([Uint32Array.of(0x31415650, head.length), head, ...parts]);
}
async function unbundle(b: Blob): Promise<Packed | undefined> {
  const all = await b.arrayBuffer(),
    [mark, n] = new Uint32Array(all, 0, 2);
  if (mark !== 0x31415650) return;
  const from = 8 + n;
  return JSON.parse(new TextDecoder().decode(new Uint8Array(all, 8, n)), (_, x) => {
    if (!x || typeof x !== 'object' || (x.$ !== 'f' && x.$ !== 'b')) return x;
    const part = all.slice(from + x.at, from + x.at + x.n);
    return x.$ === 'f' ? new Float32Array(part) : part;
  });
}

self.onmessage = async ({ data }: MessageEvent<Keep>) => {
  try {
    if ('keep' in data) {
      const p = await pack(data.keep);
      await go<void>('readwrite', s => {
        const r = s('people').getKey(data.id.split('/')[0]);
        r.onsuccess = () => {
          if (r.result !== undefined) s('faces').put(p, data.id);
        };
      }); // not if they were deleted in the meantime
      return postMessage({ size: size(p) } satisfies Kept);
    }
    if ('pack' in data) return postMessage({ packed: bundle(await pack(data.pack)) } satisfies Kept);
    const p = 'open' in data ? await unbundle(data.open) : await go<Packed | undefined>('readonly', s => s('faces').get(data.get)),
      made = p && FINE.includes(p.made) ? await unpack(p) : undefined;
    const move = made
      ? [
          ...Object.values(made.told.maps),
          ...made.told.photos,
          ...Object.values(made.told.plate ?? {}),
          ...(made.told.body ? [made.told.body.rgba] : []),
        ].map(x => x.buffer as ArrayBuffer)
      : [];
    postMessage({ made } satisfies Kept, { transfer: [...new Set(move)] });
  } catch (e) {
    postMessage({ failed: String((e as Error)?.message ?? e), name: (e as Error)?.name ?? 'Error' } satisfies Kept);
  }
};
