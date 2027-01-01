// Somebody alive without a graphics chip. Several workers draw at the same time, each a whole picture for a moment a little ahead; they are shown in
// order when their moment has come. That needs no shared memory, so it works on every website, and a slow computer only shows fewer pictures.
import { crew } from '../assets';
import type { Alone } from './alone';
import pen_worker_ from './pen.worker.ts?worker&url';
import { FPS, type Maps } from './files';
import { framed, type Pack, type Show, type Told } from './light';
import type { Frame, Piece } from './pen';
import type { Ask, Tell } from './pen.worker';
import { Stand } from './stand';
import { lies, middle, Neck } from './steer';

export const SLOWEST = 260; // ms a picture on one core: beyond that even several of them do not look alive
const MOST = 896, // pixels: the longer side of the canvas
  TOP = FPS; // pictures a second, as many as are planned
type Ready = Extract<Tell, { ready: unknown }>['ready'];
type Given = {
  net: Pack;
  who: Told;
  pic: { rgb: Uint8Array; w: number; h: number };
  maps: Maps;
  clear?: Show;
  /** Pixels at the most, for somebody in front of their own background. */
  most?: number;
};

/** The workers, and what goes on from one picture to the next: how the head is held and how the body moves. */
export class Crew {
  private crew: { w: Worker; on?: { ok: (p: Piece) => void; no: (e: Error) => void } }[] = [];
  private ask: Ask;
  private neck?: Neck;
  private stand?: Stand;
  size: [number, number] = [0, 0];
  first?: ImageData;
  /** Milliseconds for one picture: on its own, and lately. */
  each = 0;
  took = 0;
  bytes = 0;
  lost = (_: Error) => {};
  /** How many may work here: one core stays for the page, one for the voice and the movements. */
  readonly most = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
  constructor({ net, who, pic, maps, clear, most = MOST }: Given) {
    const body: Alone | undefined = clear && who.body,
      view = body && framed(body, clear!, maps);
    if (view?.body) {
      this.neck = new Neck(who.maps.rest, lies(maps).back);
      this.stand = new Stand(body!, body!.joints, view.box, view.side, middle(maps));
    }
    this.ask = {
      net,
      who,
      scene: { pic, maps, clear: body && { body, show: clear! }, most },
      net_: this.stand && { rest: this.stand.rest, faces: this.stand.faces },
      warm: who.maps.rest,
    };
  }
  async hire() {
    const w = crew(pen_worker_),
      one: Crew['crew'][0] = { w },
      r = await new Promise<Ready>((ok, no) => {
        w.onerror = e => no(new Error(e.message || 'pen'));
        w.onmessage = ({ data }: MessageEvent<Tell>) => ('ready' in data ? ok(data.ready) : 'failed' in data && no(new Error(data.failed)));
        w.postMessage(this.ask);
      });
    this.bytes += r.bytes;
    if (!this.crew.length) {
      this.each = this.took = r.each;
      this.size = r.size;
      this.first = r.first;
    }
    const failed = (e: Error) => {
      one.on?.no(e);
      this.lost(e);
    };
    w.onmessage = ({ data }: MessageEvent<Tell>) => {
      if ('failed' in data) return failed(new Error(data.failed));
      if (!('n' in data)) return;
      this.took += (data.ms - this.took) * 0.1;
      const { on } = one;
      one.on = undefined;
      on?.ok(data.piece);
    };
    w.onerror = e => failed(new Error(e.message || 'pen'));
    this.crew.push(one);
  }
  get length() {
    return this.crew.length;
  }
  get free() {
    return this.crew.some(c => !c.on);
  }
  /** One picture by whoever is free. at: seconds, for the body; the pictures have to be asked for in order. */
  draw(kp: Float32Array, at: number, share = 1): Promise<Piece> {
    const c = this.crew.find(c => !c.on)!,
      frame: Frame = { kp, share };
    if (this.neck) {
      const { held, still } = this.neck.hold(kp);
      frame.still = still;
      frame.body = this.stand!.at(at, held).slice();
    }
    c.w.postMessage({ frame, n: 0 } satisfies Ask);
    return new Promise((ok, no) => (c.on = { ok, no }));
  }
  end() {
    for (const c of this.crew) c.w.terminate();
  }
}

export async function pens({
  canvas,
  at,
  share,
  pace,
  lost,
  ...given
}: Given & {
  canvas: OffscreenCanvas;
  /** The control points at a time (performance.now()), or nothing if nobody has to be drawn. */
  at: (ms: number, kp: Float32Array) => boolean;
  /** How much of them is there, 0 to 1. */
  share: () => number;
  /** Pictures a second, milliseconds for one, and how late they come on average. */
  pace: (fps: number, each: number, off: number) => void;
  lost: (why: string) => void;
}) {
  const crew = new Crew(given);
  // The first one says how fast this computer is; only then the others are worth their memory.
  await crew.hire();
  const { each } = crew;
  if (each > SLOWEST) {
    crew.end();
    throw new Error('slow');
  }
  crew.lost = e => lost(e.message);
  const [W, H] = (([canvas.width, canvas.height] = crew.size), crew.size),
    g = canvas.getContext('2d')!,
    need = Math.min(crew.most, Math.ceil(each / (1000 / TOP) + 0.3));
  if (crew.first) g.putImageData(crew.first, 0, 0);
  void (async () => {
    while (crew.length < need) await crew.hire();
  })().catch(e => console.warn('pen', e)); // with fewer it goes on slower

  const coming: { due: number; piece?: Piece }[] = [];
  let last = 0, // the moment of the picture that was asked for last
    shown = 0,
    off = 0,
    since = performance.now(),
    empty = true;
  setInterval(() => {
    const now = performance.now();
    // what is due is shown; of two the later one
    let k = -1;
    coming.forEach((c, i) => {
      if (c.piece && c.due <= now + 6) k = i;
    });
    if (k >= 0) {
      const { piece: p, due } = coming[k];
      off += now - due;
      coming.splice(0, k + 1);
      g.putImageData(new ImageData(p!.rgba, p!.w, p!.h), p!.x, p!.y);
      shown++;
    }
    const s = given.clear ? share() : 1;
    if (!s && !empty) {
      empty = true;
      coming.length = 0;
      g.clearRect(0, 0, W, H);
    }
    // whoever is free draws the next moment: as many of them as there are, evenly apart
    const ahead = crew.took * 1.15 + 4,
      step = Math.max(1000 / TOP, (crew.took * 1.12) / crew.length);
    while (s && crew.free) {
      const due = Math.max(last + step, now + ahead);
      if (due > now + ahead + step) break;
      const kp = new Float32Array(63);
      if (!at(due, kp)) break;
      empty = false;
      last = due;
      const c: (typeof coming)[0] = { due };
      coming.push(c);
      crew.draw(kp, due / 1000, s).then(
        p => (c.piece = p),
        () => {},
      );
    }
    if (now - since > 1000) {
      pace((shown / (now - since)) * 1000, crew.took, shown && off / shown);
      since = now;
      shown = off = 0;
    }
  }, 5);
  return { each, size: Math.round((need * crew.bytes) / 1e6 / crew.length), cores: need };
}
