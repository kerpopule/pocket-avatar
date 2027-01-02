export class SolverPool {
  constructor(ids, lib, body) {
    this.list = [...ids]; this.jobs = new Map(ids.map(id => { let y; const p = new Promise(r => { y = r; }); return [id, { p, y }]; })); this.crew = [];
    const n = Math.min(ids.length, 8, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));
    for (let i = 0; i < n; i++) { let W; try { W = new Worker(new URL('solver.js', import.meta.url), { type: 'module' }); } catch { break; } const w = { W, id: null }; this.crew.push(w); W.onmessage = ({ data: d }) => { if (d.id !== w.id || !(d.end || d.fail)) return; this.jobs.get(d.id).y(d.fail ? null : { n: d.n, loop: d.loop, dur: d.dur, any: d.any, C: d.C, ground: d.g }); this.next(w); }; W.onerror = () => { W.terminate(); this.crew = this.crew.filter(x => x !== w); if (w.id) this.jobs.get(w.id).y(null); if (!this.crew.length) this.end(); }; for (const m of lib) W.postMessage(m); W.postMessage(body); this.next(w); }
    if (!this.crew.length) this.end();
  }
  next(w) { w.id = this.list.shift() ?? null; if (w.id) w.W.postMessage({ t: 'want', ids: [w.id], exact: true }); else { w.W.terminate(); this.crew = this.crew.filter(x => x !== w); } }
  track(id) { return this.jobs.get(id)?.p ?? null; }
  end() { for (const w of this.crew) w.W.terminate(); this.crew = []; this.list = []; for (const j of this.jobs.values()) j.y(null); }
}
