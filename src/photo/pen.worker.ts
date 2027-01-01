// One of several that draw at the same time, each a whole picture (pens.ts).
import { told } from '../assets'; // takes the address, which every thread is told first
import type { Pack, Told } from './light';
import { Pen, type Frame, type Piece, type Scene } from './pen';
export type Ask =
  | { net: Pack; who: Told; scene: Scene; net_?: { rest: Float32Array; faces: Uint32Array }; warm: Float32Array }
  | { frame: Frame; n: number };
export type Tell = { ready: { first?: ImageData; size: [number, number]; each: number; bytes: number } } | { n: number; piece: Piece; ms: number } | { failed: string };
let pen: Pen;
const tell = (t: Tell, give: Transferable[] = []) => (postMessage as any)(t, give);
onmessage = async ({ data: d }: MessageEvent<Ask>) => {
  try {
    await told;
    if ('net' in d) {
      pen = await Pen.make(d.net);
      pen.person(d.who);
      const first = pen.stage(d.scene);
      if (d.net_) pen.stand!(d.net_.rest, d.net_.faces);
      const still: Frame = { kp: d.warm, still: new Float32Array([1, 0, 0, 0, 0, 0, 0, 0]), body: d.net_?.rest };
      let each = 1e9;
      for (let i = 0; i < 4; i++) {
        const a = performance.now();
        pen.draw(still);
        each = Math.min(each, performance.now() - a);
      }
      tell({ ready: { first, size: pen.size, each, bytes: pen.bytes } });
    } else {
      const a = performance.now(),
        piece = pen.draw(d.frame);
      tell({ n: d.n, piece, ms: performance.now() - a }, [piece.rgba.buffer]);
    }
  } catch (e) {
    tell({ failed: String((e as Error)?.message ?? e) });
  }
};
