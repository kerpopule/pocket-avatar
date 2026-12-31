// What the lips do at each moment of a voice: callable-lipsync (Callable, Apache-2.0), small enough for the processor alone.
// It has a thread of its own, so that neither the drawing nor the other networks wait for it. How it is used: photo/py/mouth.py.
import { told } from '../assets';
import { Engine } from 'callable-lipsync/engine';
import { file } from './files';
import { runtime } from './run';

/** How much a moment sounds like F or V, from what the small network says: a straight line through its numbers. */
const TEETH = [
  -0.1022, -0.8916, -0.02866, -0.2779, 0.004255, 0.1482, -0.05631, 0.02374, -0.003522, -0.1195, -0.09451, -0.2807, -0.2352, 0.09716,
  -0.3115, 0.1714, -0.1318, -0.04637, 0.1287, 0.2013, 0.02217, 0.105, 0.02193, -0.01796, 0.02393, 0.2003, 0.05931, 0.1694, 0.0202, 0.02203,
  -0.03212, 0.06177, -0.454, -0.4734, 0.009786, 0.04889, -0.1304, 0.05921, 0.0589, -0.04929, 0.005849, 0.03241, 0.05686, 0.2014, -0.03039,
  0.08476, -0.08659, 0.0808, -0.2409, 0.1856, -0.1947, 0.04956, 0.01001, -0.1798, 0.1951, -0.1021, 0.04752, 0.1097, -0.03113, -0.07502,
  0.4906, 0.03327, 0.02908, 0.1731, -0.05276, 0.02864, -0.09218, -0.02514, 0.1785, -0.03953, 0.02969, -0.03705, -0.06789, -0.0985, -0.03081,
  0.2334, -0.09393, -0.117, 0.08886, 0.01999, -0.3967, -0.3806, -0.03646, 0.007495, -0.04689, 0.4003, 0.3874, -0.04436, -0.1111, -0.03122,
  0.07025, 0.07611, -0.01997, 0.04582, -0.08168, -0.004992, -0.01558, -0.04456, 0.06398, -0.3086, -0.01636, 0, 0, -0.2149,
];

const ready = (async () => {
  await told;
  const { meta, parts, lips, ring } = JSON.parse(new TextDecoder().decode(await file('mouth', () => {}))) as {
    meta: object;
    parts: Record<string, [number, number]>;
    lips: number[];
    ring: number[];
  };
  const all = await file('mouth_', () => {}),
    cut = async (name: string) => {
      if (name === 'meta.json') return new TextEncoder().encode(JSON.stringify(meta)).buffer as ArrayBuffer;
      const [at, n] = parts[name.replace('.onnx', '')];
      return all.slice(at, at + n).buffer as ArrayBuffer;
    };
  return { engine: await Engine.create(await runtime(2048), cut, { session: { executionProviders: ['wasm'] } }), lips, ring };
})();
ready.catch(() => {
  /* it is told below */
});

// The small motion network for the ready-made people: it has learnt from the big one, and runs here too.
let moves: Promise<any> | undefined;
const small = () =>
  (moves ??= (async () => {
    const ort = await runtime(2048);
    return { ort, s: await ort.InferenceSession.create(await file('moves', () => {}), { executionProviders: ['wasm'] }) };
  })());
type Want = { cond: Float32Array; kp: Float32Array };

let turn: Promise<unknown> = Promise.resolve();
/** `sound`: 16 kHz. Answers seven measures for each of the `n` pictures from picture `skip` on; with `want` also 80 pictures of movement. */
onmessage = ({
  data: { id, sound, skip, n, want },
}: MessageEvent<{ id: number; sound: Float32Array; skip: number; n: number; want?: Want }>) => {
  turn = turn.then(async () => {
    try {
      const { engine, lips, ring } = await ready,
        out = new Float32Array(n * 7),
        heard = want && new Float32Array(110 * 107);
      engine.reset({});
      engine.push(sound);
      engine.push(new Float32Array(640 * 6)); // it hears 0.16 s ahead
      for (const { index, data } of await engine.step()) {
        if (heard && index >= 0 && index < 110) for (let j = 0; j < 106; j++) heard[index * 107 + j] = data[j];
        const i = index - skip;
        if (i < 0 || i >= n) continue;
        for (let k = 0; k < 5; k++) {
          let sum = lips[103 * 5 + k];
          for (let j = 0; j < 103; j++) sum += data[j < 100 ? j : j + 3] * lips[j * 5 + k];
          out[i * 7 + k] = sum;
        }
        let round = ring[103];
        for (let j = 0; j < 103; j++) round += data[j < 100 ? j : j + 3] * ring[j];
        out[i * 7 + 5] = round;
        let teeth = TEETH[103];
        for (let j = 0; j < 103; j++) teeth += data[j < 100 ? j : j + 3] * TEETH[j];
        out[i * 7 + 6] = teeth;
      }
      let motion: Float32Array | undefined;
      if (want && heard) {
        for (let i = 0; i < 110; i++) {
          let e = 0;
          for (let j = i * 640; j < i * 640 + 640; j++) e += (sound[j] ?? 0) ** 2;
          heard[i * 107 + 106] = Math.log(Math.sqrt(e / 640) + 1e-4);
        }
        const { ort, s } = await small();
        motion = (
          await s.run({
            heard: new ort.Tensor('float32', heard, [1, 110, 107]),
            cond: new ort.Tensor('float32', want.cond, [1, 80, 79]),
            kp: new ort.Tensor('float32', want.kp, [1, 265]),
          })
        ).motion.data as Float32Array;
      }
      postMessage({ id, out: { lips: out, motion } });
    } catch (e) {
      postMessage({ id, failed: String((e as Error)?.message ?? e) });
    }
  });
};
