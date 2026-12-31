// What is behind somebody without a background, and where they stand in front of it. The page and the videos lay it out in the same way.
import type { Show } from './photo/light';
export type Box = [x: number, y: number, w: number, h: number];
/** inner, outer: a soft light on a wall. `photo`: the room of the picture itself. `off`: nothing, one sees what is behind the avatar. `own`: a picture of one's own. */
export type Ground = { id: string; name: string; inner?: string; outer?: string };
export const GROUNDS: Ground[] = [
  { id: 'photo', name: 'From the photo' },
  { id: 'off', name: 'No background' },
  { id: 'white', name: 'White', inner: '#ffffff', outer: '#f1f2f4' },
  { id: 'grey', name: 'Studio', inner: '#d9dbe0', outer: '#8d929c' },
  { id: 'night', name: 'Night', inner: '#33528f', outer: '#0c1330' },
  { id: 'warm', name: 'Sunset', inner: '#ffc48a', outer: '#d9586b' },
  { id: 'mint', name: 'Mint', inner: '#c9f2de', outer: '#57a58c' },
  { id: 'green', name: 'Green screen', inner: '#00b140', outer: '#00b140' },
];
/** Where somebody whose canvas is w x h stands in a picture of W x H: on its lower edge, or with the feet on the floor. */
export function place(show: Show, w: number, h: number, W: number, H: number): Box {
  const feet = show === 'whole',
    // wide enough to fill a narrow picture: arms may go over its edge a little, a face never does
    k = Math.min((H * (feet ? 0.92 : 0.93)) / h, (W * { head: 1, bust: 1.3, half: 1.16, whole: 1.12 }[show]) / w);
  return [(W - w * k) / 2, H - h * k * (feet ? 1 : 0.975) - (feet ? 0.035 * H : 0), w * k, h * k];
}
/** The soft shadow under somebody's feet. */
export const shadow = ([x, y, w, h]: Box): Box => [x + 0.12 * w, y + h * 0.968, w * 0.76, h * 0.036];

/** Paints a background, w x h, without anybody. */
export function paint(g: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, w: number, h: number, of: Ground | undefined, picture?: ImageBitmap | HTMLImageElement, at?: Box) {
  if (picture) {
    const k = Math.max(w / picture.width, h / picture.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(picture, (w - picture.width * k) / 2, (h - picture.height * k) / 2, picture.width * k, picture.height * k);
  } else {
    const p = g.createRadialGradient(w * 0.5, h * 0.36, 0, w * 0.5, h * 0.36, 0.78 * Math.max(w, h));
    p.addColorStop(0, of?.inner ?? '#28405a');
    p.addColorStop(1, of?.outer ?? '#0b0d14');
    g.fillStyle = p;
    g.fillRect(0, 0, w, h);
  }
  if (!at || of?.id === 'green') return; // a shadow on a green screen could not be taken out again
  const [x, y, a, b] = shadow(at);
  g.save();
  g.translate(x + a / 2, y + b / 2);
  g.scale(a / 2, b / 2);
  const s = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  s.addColorStop(0, 'rgba(0,0,0,.42)');
  s.addColorStop(0.55, 'rgba(0,0,0,.2)');
  s.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = s;
  g.beginPath();
  g.arc(0, 0, 1, 0, 7);
  g.fill();
  g.restore();
}
/** The same for a page. */
export const css = (of: Ground) => (of.inner ? `radial-gradient(farthest-corner at 50% 36%, ${of.inner}, ${of.outer})` : 'none');

/**
 * The room in a photo without the person in it, a little out of focus as behind a portrait: where they stood it goes on from beside them.
 * still: the whole photo; who: how much of every spot is theirs (rgba, the fourth value).
 */
export async function room(photo: Blob, who: { rgba: Uint8Array; w: number; h: number }): Promise<Blob> {
  const shot = await createImageBitmap(photo),
    k = Math.min(1, 960 / Math.max(shot.width, shot.height)),
    w = Math.round(shot.width * k),
    h = Math.round(shot.height * k),
    g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!;
  g.drawImage(shot, 0, 0, w, h);
  const all = g.getImageData(0, 0, w, h),
    d = all.data,
    n = w * h,
    share = new Float32Array(n);
  // everything near them is left out as well: the shine of their clothes on the wall
  const R = Math.max(2, Math.round(w / 90));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let a = 0;
      for (const [u, v] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]] as const) {
        const X = Math.min(who.w - 1, Math.max(0, Math.round(((x + u) * who.w) / w))),
          Y = Math.min(who.h - 1, Math.max(0, Math.round(((y + v) * who.h) / h)));
        a = Math.max(a, who.rgba[4 * (Y * who.w + X) + 3]);
      }
      share[y * w + x] = a < 8 ? 1 : 0;
    }
  // means over ever larger places, each filled where the finer one knows nothing
  const c = [0, 1, 2].map(i => Float32Array.from({ length: n }, (_, j) => d[4 * j + i] * share[j]));
  const mean = (x: Float32Array, r: number) => {
    for (const [a, b, s, t] of [[w, h, 1, w], [h, w, w, 1]] as const) {
      const row = new Float32Array(a);
      for (let q = 0; q < b; q++) {
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += i < 0 || i >= a ? 0 : x[q * t + i * s];
        for (let i = 0; i < a; i++) {
          row[i] = sum;
          if (i + r + 1 < a) sum += x[q * t + (i + r + 1) * s];
          if (i - r >= 0) sum -= x[q * t + (i - r) * s];
        }
        for (let i = 0; i < a; i++) x[q * t + i * s] = Math.max(0, row[i]) / (2 * r + 1);
      }
    }
  };
  const one = new Float32Array(n),
    /** A mean that knows where the picture ends. */
    soft = (x: Float32Array, r: number) => {
      for (let i = 0; i < 3; i++) {
        one.fill(1);
        mean(x, r);
        mean(one, r);
        for (let j = 0; j < n; j++) x[j] /= one[j];
      }
    };
  const out = [0, 1, 2].map(() => new Float32Array(n)),
    left = new Float32Array(n).fill(1);
  for (const part of [0.008, 0.03, 0.09, 0.25, 0.6]) {
    const r = Math.max(1, Math.round(part * w)),
      y = [share, ...c].map(x => x.slice());
    for (const x of y) for (let i = 0; i < 2; i++) mean(x, r);
    for (let i = 0; i < n; i++) {
      const a = left[i] * Math.min(1, y[0][i] * (part < 0.01 ? 1 : 3));
      if (y[0][i] < 1e-3) continue;
      for (let q = 0; q < 3; q++) out[q][i] += (a * y[q + 1][i]) / y[0][i];
      left[i] -= a;
    }
  }
  // out of focus: the seam between what was there and what was filled in goes with it
  for (let q = 0; q < 3; q++) {
    for (let i = 0; i < n; i++) out[q][i] = left[i] > 0.98 ? 128 : out[q][i] / (1 - left[i]);
    soft(out[q], Math.max(2, Math.round(0.012 * w)));
    for (let i = 0; i < n; i++) d[4 * i + q] = out[q][i];
  }
  g.putImageData(all, 0, 0);
  return g.canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
}
