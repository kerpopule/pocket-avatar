// What the page asks of the planning of a face, see think.worker.ts. Every question is answered later, in the order they were asked.
import think_worker_ from './think.worker.ts?worker&url';
import { crew } from '../assets';
import type { Answer, Ask, Grid } from './think.worker';

type Without<T> = T extends unknown ? Omit<T, 'id'> : never;
/** One conversation: its motion goes on for ever and can change its mind. */
export interface Plan {
  begin(feel: unknown, s: number, said: Float32Array, at: number): Promise<any>;
  accept(motion: unknown, e: number, voice: Float32Array, lips: unknown, firm: number): Promise<any>;
  react(what: string, s: number): void;
  end(): void;
}
export class Think {
  private crew = crew(think_worker_);
  private jobs = new Map<number, { ok(x: any): void; no(e: Error): void }>();
  private last = 0;
  private lost?: Error;
  constructor(got: (bytes: number) => void, busy: Set<string>) {
    this.crew.onmessage = ({ data }: MessageEvent<Answer>) => {
      if ('got' in data) return got(data.got);
      if ('busy' in data) return void (data.on ? busy.add(data.busy) : busy.delete(data.busy));
      const j = this.jobs.get(data.id);
      this.jobs.delete(data.id);
      if (data.failed !== undefined) j?.no(new Error(data.failed));
      else j?.ok(data.out);
    };
    this.crew.onerror = e => {
      this.lost = new Error(e.message || 'worker');
      for (const j of this.jobs.values()) j.no(this.lost);
      this.jobs.clear();
    };
  }
  private ask(q: Without<Ask>, give: Transferable[] = []): Promise<any> {
    if (this.lost) return Promise.reject(this.lost);
    return new Promise((ok, no) => {
      const id = ++this.last;
      this.jobs.set(id, { ok, no });
      this.crew.postMessage({ ...q, id } as Ask, give);
    });
  }
  /** Loads and starts Python. */
  python = (): Promise<void> => this.ask({ python: true });
  ready = (files: { seen: Uint8Array; start: Uint8Array; start2: Uint8Array }): Promise<void> => this.ask({ ready: files });
  /** A new person. Says whether somebody else is in the photo too. */
  meet = (photo: Grid): Promise<boolean> => this.ask({ meet: photo }, [photo.grid.buffer as ArrayBuffer]);
  set = (set: string, to: unknown) => this.ask({ set, to });
  /** Something about the person; `named` are arguments by name. */
  call = (call: string, args: unknown[] = [], named?: Record<string, unknown>) => this.ask({ call, args, named });
  live(): Plan {
    const on = ++this.last,
      // a failure shows where the next answer is waited for
      quietly = (p: Promise<unknown>) => void p.catch(() => {});
    quietly(this.ask({ live: on }));
    return {
      begin: (...args) => this.ask({ on, call: 'begin', args }),
      accept: (...args) => this.ask({ on, call: 'accept', args }),
      react: (...args) => quietly(this.ask({ on, call: 'react', args })),
      end: () => quietly(this.ask({ end: on })),
    };
  }
  stop() {
    this.crew.terminate();
  }
}
