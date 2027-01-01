// How fast this browser runs our programs, found out in a few milliseconds. With its extra security Edge works through WebAssembly step by step, about
// thirteen times slower; an old computer is two to five times slower than a new one. Neither shows in what a browser says about itself.
let known: number | undefined;
/** Milliseconds for a million small steps, the best of five: 0.3 on a new Mac, 0.6 on a middling PC, up to 2 on a very busy one, 8 on that PC with the extra security. */
export function steps() {
  if (known !== undefined) return known;
  known = Infinity;
  try {
    // a loop that counts to a million
    const f = new WebAssembly.Instance(
      new WebAssembly.Module(
        // prettier-ignore
        new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,127,3,2,1,0,7,5,1,1,102,0,0,10,25,1,23,1,1,127,3,64,32,0,65,1,106,34,0,65,192,132,61,72,13,0,11,32,0,11]),
      ),
    ).exports.f as () => number;
    for (let i = 0; i < 5; i++) {
      const t = performance.now();
      f();
      known = Math.min(known, performance.now() - t);
    }
  } catch {
    /* It has none: photo/able.ts says so. */
  }
  return known;
}
/** Everything here would take many times as long as it should. */
export const held = () => steps() > 4.5;
/** The full face would start, but hold up the page for many seconds while it does. */
export const weary = () => {
  const cores = navigator.hardwareConcurrency || 4,
    memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8; // not in every browser
  return steps() > 2.8 || cores <= 2 || (cores <= 4 && memory <= 4);
};

const KEY = 'avatar-slow',
  DAYS = 14;
type Slow = { voice?: number; face?: number; full?: number; chip?: number };
const read = (): Slow => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
};
/** What turned out too much for this device stays so for two weeks, or until the visitor asks for it. */
export const was = (what: keyof Slow, days = DAYS) => Date.now() - (read()[what] ?? 0) < days * 864e5;
export function note(what: keyof Slow, on = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [what]: on ? Date.now() : undefined }));
  } catch {
    /* Then it is found out again next time. */
  }
}

/** The longest time the page did not answer, for the details. */
export const stuck = { most: 0, all: 0 };
try {
  new PerformanceObserver(l => {
    for (const e of l.getEntries()) {
      stuck.most = Math.max(stuck.most, e.duration);
      stuck.all += e.duration;
    }
  }).observe({ type: 'longtask', buffered: true });
} catch {
  /* Not in every browser. */
}
