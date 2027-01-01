// One of several that draw the pictures a new photo needs (bigs.ts).
import { told } from '../assets';
import { file } from './files';
import { Big, type Move } from './big';
export type Job = { look: number; photo?: Float32Array; moves: Move[] };
export type Said = { ready: true } | { part: number } | { pictures: Uint8Array<ArrayBuffer>[] } | { failed: string };
let big: Big;
const tell = (t: Said, give: Transferable[] = []) => (postMessage as any)(t, give);
onmessage = async ({ data: d }: MessageEvent<Job>) => {
  try {
    await told;
    big ??= await Big.make(JSON.parse(new TextDecoder().decode(await file('face', () => {}))), (await file('face_', () => {})).buffer as ArrayBuffer);
    if (d.photo) big.photo(d.photo);
    const pictures = big.shoot(d.moves, part => tell({ part }));
    tell({ pictures }, pictures.map(p => p.buffer));
  } catch (e) {
    tell({ failed: String((e as Error)?.message ?? e) });
  }
};
