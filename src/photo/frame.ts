// What a photo shows of somebody: where the head is, and whether hips and feet are in it too. By Google's pose finder.
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { runtime } from '../assets';
import { file } from './files';
import { canvas as shelf } from './shelf';
/** head: the square a headshot is cut from; body: how far down the photo goes. */
export type Frame = { head: [x: number, y: number, side: number]; body?: 'half' | 'whole' };

/** Where shoulders, hips, feet and so on are in a picture: x, y and how surely it is seen, 33 times. */
export async function joints(of: ImageData): Promise<Float32Array | undefined> {
  const find = await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(runtime('vision').replace(/\/$/, '')), {
    baseOptions: { modelAssetBuffer: await file('bones', () => {}), delegate: 'CPU' },
        canvas: shelf(),
    runningMode: 'IMAGE',
    numPoses: 1,
  });
  try {
    const l = find.detect(of).landmarks[0];
    return l && Float32Array.from(l.flatMap(p => [p.x * of.width, p.y * of.height, p.visibility ?? 0]));
  } finally {
    find.close();
  }
}

/** Nothing if nobody is found. */
export async function frame(shot: ImageBitmap): Promise<Frame | undefined> {
  const k = Math.min(1, 900 / Math.max(shot.width, shot.height)),
    w = Math.round(shot.width * k),
    h = Math.round(shot.height * k),
    g = new OffscreenCanvas(w, h).getContext('2d')!;
  g.drawImage(shot, 0, 0, w, h);
  const j = await joints(g.getImageData(0, 0, w, h));
  if (!j) return;
  const p = (i: number) => [j[3 * i], j[3 * i + 1]] as const,
    there = (i: number) => j[3 * i + 2] > 0.5 && p(i)[1] < h * 0.995,
    far = (a: number, b: number) => Math.hypot(p(a)[0] - p(b)[0], p(a)[1] - p(b)[1]),
    mid = (l: number[], c: 0 | 1) => l.reduce((v, i) => v + p(i)[c], 0) / l.length;
  // a headshot as the ready-made ones: the face in the upper middle, shoulders below
  const tall = Math.hypot(mid([2, 5], 0) - mid([9, 10], 0), mid([2, 5], 1) - mid([9, 10], 1)), // eyes to mouth
    ideal = Math.max(7.2 * tall, 3.7 * far(7, 8), 1.25 * far(11, 12)),
    side = Math.min(w, h, ideal),
    x = Math.min(w - side, Math.max(0, mid([0, 2, 5], 0) - side / 2)),
    y = Math.min(h - side, Math.max(0, mid([2, 5], 1) - 0.42 * side)),
    hips = there(23) && there(24) && mid([23, 24], 1) > mid([11, 12], 1) + 0.6 * far(11, 12),
    feet = hips && there(27) && there(28);
  return { head: [x / k, y / k, side / k], body: feet ? 'whole' : hips ? 'half' : undefined };
}
