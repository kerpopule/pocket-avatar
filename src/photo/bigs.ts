// The big network's pictures of a new photo without a graphics chip: shared out to a few workers (big.ts says how one of them does it).
import { crew } from '../assets';
import type { Move } from './big';
import big_worker_ from './big.worker.ts?worker&url';
import type { Job, Said } from './big.worker';
type Wish = { look: number; move: Move; ok: (p: Uint8Array) => void; no: (e: Error) => void };

export class Bigs {
  private crew: { w: Worker; look: number; busy: number; on: Wish[]; part: number }[] = [];
  private looks: Float32Array[] = [];
  private wishes: Wish[] = [];
  private soon = 0;
  private done = 0;
  private many: number;
  /** all: how many pictures there will be; share: how much of that is done. */
  constructor(
    private all: number,
    private share: (part: number) => void,
  ) {
    const cores = navigator.hardwareConcurrency || 4,
      memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8; // each takes about 400 MB
    this.many = Math.max(1, Math.min(4, cores - 1, navigator.maxTouchPoints > 1 ? 1 : memory <= 4 ? 2 : 4)); // a phone ends pages that take too much
  }
  get size() {
    return 420 * this.crew.length;
  }
  photo(look: Float32Array) {
    this.looks.push(look);
  }
  /** One picture, 512 x 512 RGBA. Ask for all at once: they are drawn at the same time. */
  shoot(from: Float32Array, to: Float32Array): Promise<Uint8Array> {
    clearTimeout(this.soon);
    this.soon = setTimeout(() => this.next(), 0) as unknown as number;
    return new Promise((ok, no) => this.wishes.push({ look: this.looks.length - 1, move: { from: from.slice(), to: to.slice() }, ok, no }));
  }
  private next() {
    while (this.wishes.length) {
      let one = this.crew.find(c => !c.on.length);
      if (!one) {
        if (this.crew.length >= this.many) return;
        this.crew.push((one = this.hire()));
      }
      const c = one,
        free = this.crew.filter(c => !c.on.length).length + this.many - this.crew.length,
        { look } = this.wishes[0],
        n = Math.min(3, Math.ceil(this.wishes.length / free)); // the weights are made ready once for a few pictures
      while (c.on.length < n && this.wishes[0]?.look === look) c.on.push(this.wishes.shift()!);
      const job: Job = { look, photo: c.look === look ? undefined : this.looks[look], moves: c.on.map(w => w.move) };
      c.look = look;
      c.w.postMessage(job);
    }
  }
  private hire() {
    const w = crew(big_worker_),
      c: Bigs['crew'][0] = { w, look: -1, busy: 0, on: [], part: 0 },
      failed = (e: Error) => {
        for (const x of [...c.on, ...this.wishes]) x.no(e);
        this.wishes = [];
        c.on = [];
      };
    w.onerror = e => failed(new Error(e.message || 'big'));
    w.onmessage = ({ data: d }: MessageEvent<Said>) => {
      if ('failed' in d) return failed(new Error(d.failed));
      if ('part' in d) c.part = d.part;
      if ('pictures' in d) {
        const on = c.on;
        c.on = [];
        c.part = 0;
        this.done += on.length;
        on.forEach((x, i) => x.ok(d.pictures[i]));
        this.next();
      }
      this.share(Math.min(1, (this.done + this.crew.reduce((a, c) => a + c.part * c.on.length, 0)) / this.all));
    };
    return c;
  }
  end() {
    for (const c of this.crew) c.w.terminate();
    this.crew = [];
  }
}
