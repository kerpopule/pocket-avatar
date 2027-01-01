// The visitor's photo in a conversation: always moving, and speaking as soon as there is something to say.
// The motion is planned a little ahead, in windows of 80 pictures (25 a second), from the sound that is known so far.
import nets_worker_ from './nets.worker.ts?worker&url';
import { crew } from '../assets';
import { FIRM } from './files';
import type { PhotoAvatar } from './photo';
import type { Do, Done } from './nets.worker';
import { Mouth } from './mouth';
import type { Plan } from './think';

const PIC = 40,
  WIN = 80,
  BEFORE = 25,
  HOP = 640,
  OVER = 10; // ms; pictures; pictures of sound heard before a window; samples; pictures of cross-fade
type Talk = { at: number; sound: Float32Array; n: number; done: boolean }; // at: picture where it begins, sound: 24 kHz

export class PhotoLive {
  private crew = crew(nets_worker_);
  private mouth = new Mouth();
  private jobs = new Map<number, { ok(x: any): void; no(e: Error): void }>();
  private last = 0;
  private plan!: Plan;
  private photo?: PhotoAvatar;
  private alive = true;
  private zero = 0;
  private until = 0;
  private cost = 500;
  private talks: Talk[] = [];
  private next?: Talk;
  private begun?: (at: number) => void;
  private turn = false;
  private quick = false;
  private news: string[] = [];
  /** For looking into it. */
  readonly seen = {
    way: '',
    chip: '',
    sharp: false,
    each: 0,
    size: 0,
    fps: 0,
    off: 0,
    cost: 0,
    ahead: 0,
    late: 0,
    steps: {} as Record<string, number>,
  };
  constructor() {
    this.crew.onmessage = ({ data }: MessageEvent<Done>) => {
      if ('pace' in data) {
        this.seen.fps = data.pace.fps;
        this.seen.each = data.pace.each;
        this.seen.off = data.pace.off;
        return;
      }
      if ('lost' in data) {
        console.warn('graphics', data.lost);
        return this.stop();
      }
      if ('light' in data) {
        this.seen.sharp = !data.light;
        return;
      }
      if (!('id' in data)) return;
      const j = this.jobs.get(data.id);
      this.jobs.delete(data.id);
      if ('failed' in data) j?.no(new Error(data.failed));
      else j?.ok(data.out);
    };
    this.crew.onerror = e => {
      for (const j of this.jobs.values()) j.no(new Error(e.message || 'worker'));
      this.stop();
    };
  }
  private send(what: Record<string, unknown>, give: Transferable[] = []) {
    this.crew.postMessage({ ...what, id: ++this.last } as Do, give);
    return this.last;
  }
  private work(what: Record<string, unknown>, give: Transferable[] = []): Promise<any> {
    const id = this.send(what, give);
    return new Promise((ok, no) => this.jobs.set(id, { ok, no }));
  }

  /** Ready when the first pictures are planned; from then on the canvas shows the person. */
  async start(photo: PhotoAvatar, canvas: HTMLCanvasElement, light: boolean) {
    const off = canvas.transferControlToOffscreen(),
      { plan, stage, give } = photo.live(off, light);
    this.plan = plan;
    this.photo = photo;
    Object.assign(this.seen, await this.work({ live: stage }, [off, ...give]));
    this.quick = this.seen.way === 'quick';
    await this.window(0, WIN); // also warms everything up
    const t = performance.now();
    await this.window(OVER, WIN + OVER);
    this.cost = performance.now() - t;
    this.zero = performance.timeOrigin + performance.now() + 60;
    this.send({ zero: this.zero });
    void this.run().catch(e => {
      if (this.alive) console.warn(e);
      this.stop();
    });
  }
  /** It has ended, on purpose or not. */
  get gone() {
    return !this.alive;
  }
  /** The picture that is due now. */
  private get now() {
    return (performance.timeOrigin + performance.now() - this.zero) / PIC;
  }

  /** Sound that will be said, piece by piece; `go` lets it begin and hears when (in the time of `performance.now()`). */
  speech(sound: Float32Array) {
    const t = (this.next ??= { at: -1, sound: new Float32Array(24000 * 8), n: 0, done: false });
    if (t.n + sound.length > t.sound.length) {
      const more = new Float32Array((t.n + sound.length) * 2);
      more.set(t.sound.subarray(0, t.n));
      t.sound = more;
    }
    t.sound.set(sound, t.n);
    t.n += sound.length;
  }
  go(begun: (at: number) => void) {
    this.begun = begun;
  }
  /** The sound had to wait: the lips wait too. */
  pause(seconds: number) {
    if (this.next) this.speech(new Float32Array(Math.round(seconds * 24000)));
  }
  over() {
    if (this.next) {
      this.next.done = true;
    }
  }
  /** Stops speaking right now. */
  hush() {
    const t = this.next;
    this.begun = undefined;
    this.next = undefined;
    if (t && t.at >= 0) {
      t.n = Math.min(t.n, Math.max(0, Math.round((this.now - t.at) * 960)));
      t.done = true;
      this.turn = true;
    }
  }
  /** What the other person does: begins to speak, pauses, is done, or it was only a noise. Seen as soon as the next pictures are planned. */
  react(what: 'listen' | 'nod' | 'think' | 'rest') {
    if (what === 'nod') {
      if (!this.next && !this.news.length) this.news.push(what);
    } else this.news = [what];
  }
  private slept = 0;
  private sleepy = 0;
  private up?: () => void;
  /** Without a background: they come out of nothing, and go again. Once gone their time stands still, and nothing is worked out or drawn. */
  appear(there: boolean, ms: number) {
    clearTimeout(this.sleepy);
    if (there) this.wake();
    else
      this.sleepy = self.setTimeout(() => {
        this.slept ||= performance.now();
      }, ms + 100);
    this.send({ there, ms });
  }
  private wake() {
    if (!this.slept) return;
    this.zero += performance.now() - this.slept;
    this.slept = 0;
    this.send({ zero: this.zero });
    this.up?.();
    this.up = undefined;
  }
  /** Sound that somebody else is playing: this piece is heard at `at` (milliseconds since 1970). The lips join in as soon as they can. */
  follow(sound: Float32Array, at: number) {
    this.wake();
    let t = this.next;
    if (t && !(t.at >= 0 && !t.done)) t = undefined;
    if (t) {
      const late = Math.round((((at - this.zero) / PIC - t.at) * 960 - t.n) / 960) * 960; // it had to wait: so do the lips
      if (late > 0) this.speech(new Float32Array(late));
      this.speech(sound);
      return;
    }
    this.next = undefined;
    this.speech(sound);
    this.next!.at = Math.max(0, Math.round((at - this.zero) / PIC));
    this.talks = [...this.talks.slice(-1), this.next!];
    this.turn = true;
  }
  /** How long a picture takes here, for looking into it. */
  gauge() {
    return this.work({ gauge: true });
  }
  stop() {
    this.alive = false;
    this.crew.terminate();
    this.mouth.stop();
    for (const j of this.jobs.values()) j.no(new DOMException('stopped', 'AbortError'));
    this.jobs.clear();
  }

  /** 16 kHz sound of the pictures from `s` on. */
  private wave(s: number, n: number) {
    const out = new Float32Array(n * HOP + 400),
      R = 12;
    for (const t of this.talks) {
      const from = (s - t.at) * 960; // where the window begins in this speech, in its samples
      for (let j = Math.max(0, Math.ceil((-from - R) / 1.5)); j < out.length; j++) {
        const x = from + j * 1.5,
          a = Math.ceil(x - R);
        if (a >= t.n) break;
        let sum = 0;
        for (let k = Math.max(0, a); k <= x + R && k < t.n; k++) {
          const d = (k - x) * Math.PI,
            w = 0.5 + 0.5 * Math.cos(d / R);
          sum += t.sound[k] * w * (Math.abs(d) < 1e-6 ? 2 / 3 : Math.sin((d * 2) / 3) / d);
        }
        out[j] += sum;
      }
    }
    return out;
  }
  /** What is being said there, from its beginning (16 kHz), and the picture where it began: for nods on what is stressed. */
  private said(s: number): [Float32Array, number] {
    const t = this.next;
    return t && t.at >= 0 && t.n && s >= t.at - 5
      ? [
          Float32Array.from({ length: Math.floor(t.n / 1.5) - 1 }, (_, j) =>
            j & 1 ? (t.sound[(3 * j - 1) / 2] + t.sound[(3 * j + 1) / 2]) / 2 : t.sound[1.5 * j],
          ),
          t.at,
        ]
      : [new Float32Array(0), 0];
  }
  /** How much it speaks in each of these pictures; at rest the lips are as in the photo. */
  private voice(s: number, e: number) {
    return Float32Array.from({ length: e - s }, (_, k) => {
      const i = s + k,
        near = Math.min(...this.talks.map(t => Math.max(t.at - i, t.done ? i - t.at - t.n / 960 : 0, 0)), 9);
      return 0.12 + 0.88 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, near / 7)));
    });
  }
  /** Plans the pictures s to e. */
  private async window(s: number, e: number) {
    for (const w of this.news.splice(0)) {
      this.plan.react(w, s);
      (globalThis as any).liveNews?.(w, (s - this.now) * PIC);
    }
    const t0 = performance.now(),
      quiet = !this.talks.some(t => t.at < e + 5 && t.at + t.n / 960 > s - 8);
    if (this.quick) {
      // everything on the processor: the graphics chip only draws
      const want = await this.plan.begin(undefined, s, ...this.said(s)),
        t1 = performance.now(),
        got = await this.mouth.ask(this.wave(s - BEFORE, BEFORE + WIN + 5), BEFORE, e - s, {
          cond: want.aud_cond.data,
          kp: want.kp_cond.data,
        }),
        t2 = performance.now();
      if (!got?.motion) throw new Error('movement');
      const plan = await this.plan.accept(got.motion, e, this.voice(s, e), quiet ? undefined : got.lips, 0),
        t3 = performance.now();
      return this.told(plan, e, { begin: t1 - t0, hear: t2 - t1, accept: t3 - t2 });
    }
    const lips = quiet ? undefined : this.mouth.say(this.wave(s - BEFORE, BEFORE + e - s + 5), BEFORE, e - s);
    const feel = await this.work({ feel: this.wave(s - BEFORE, BEFORE + WIN) }),
      t1 = performance.now();
    const want = await this.plan.begin(feel, s, ...this.said(s)),
      t2 = performance.now(),
      motion = await this.work({ act: { kp_cond: want.kp_cond.data, aud_cond: want.aud_cond.data, seed: 1 } }),
      t3 = performance.now();
    const got = await this.plan.accept(motion, e, this.voice(s, e), await lips, this.seen.sharp ? 0 : FIRM),
      t4 = performance.now();
    await this.told(got, e, { hear: t1 - t0, begin: t2 - t1, act: t3 - t2, accept: t4 - t3 });
  }
  private async told(got: any, e: number, steps: Record<string, number>) {
    const t = performance.now();
    got.kp_d = await this.work({ stitch: { n: got.n, kp_s: got.kp_s, kp_d: got.kp_d } });
    this.photo!.source(got.kp_s);
    (globalThis as any).livePlan?.(got, this.next?.at);
    this.send({ pictures: got });
    this.until = e;
    this.seen.steps = { ...steps, stitch: performance.now() - t };
  }
  private async run() {
    while (this.alive) {
      if (this.slept) await new Promise<void>(r => (this.up = r));
      const now = this.now,
        soon = Math.ceil(now + (this.cost * 1.15) / PIC + 2),
        t = this.next;
      let s = -1,
        e = 0,
        start = false;
      this.seen.ahead = this.until - now;
      if (t && t.at < 0 && this.begun) {
        s = soon;
        t.at = s + 4;
        start = true;
        this.talks = [...this.talks.slice(-1), t];
      } else if (this.turn || (this.news.length && (!t || t.at < 0))) {
        this.turn = false;
        s = soon;
      } else {
        const known = !t || t.at < 0 || t.done ? Infinity : Math.floor(t.at + t.n / 960) - 3,
          to = Math.min(this.until - OVER + WIN, known);
        if (this.until - now < this.cost / PIC + (t && t.at >= 0 ? 22 : 14) && to - this.until >= 6) s = Math.max(this.until - OVER, soon);
      }
      if (s < 0) {
        await new Promise(r => setTimeout(r, 15));
        continue;
      }
      const known = !t || t.at < 0 || t.done ? Infinity : Math.floor(t.at + t.n / 960) - 3;
      e = Math.max(s + OVER, Math.min(s + WIN, known));
      const began = performance.now();
      await this.window(s, e);
      this.cost += (performance.now() - began - this.cost) * 0.5;
      this.seen.cost = this.cost;
      if (this.now > s) this.seen.late++;
      if (start && this.next === t) {
        const early = this.now + 2 - t!.at; // planned too slowly: the pictures wait, so that lips and sound begin together
        if (early > 0) {
          this.zero += early * PIC;
          this.send({ zero: this.zero });
        }
      }
      if (start && this.next === t) {
        const go = this.begun;
        this.begun = undefined;
        go?.(this.zero + t!.at * PIC - performance.timeOrigin);
      }
      if (t?.done && this.next === t && this.until > t.at + t.n / 960) this.next = undefined;
    }
  }
}
