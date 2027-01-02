import { Rig, clipLibrary } from './rig.js';
import { solveClip, soleTrack } from './bake.js';
let lib = null, fist = null, rig = null, key = '', list = [], gen = null, cur = '', busy = false, ground = null, plans = {}, exact = false; const rigs = {};
const ch = new MessageChannel(); ch.port1.onmessage = () => { busy = false; pump(); };
onmessage = ({ data: m }) => {
  if (m.t === 'lib') { lib = clipLibrary(m.meta, m.buf); fist = m.fist; } else if (m.t === 'more') m.D ? lib?.put(m.list[0], m.D) : lib?.add(m.list, m.buf); else if (m.t === 'body') { rig = rigs[m.sex] ??= new Rig(m.c, fist); rig.fat = m.fat; rig.wide = m.wide; rig.shod = m.shod; rig.joints(m.J); rig.G = m.G; rig.M = new Float32Array(rig.n * 12); key = m.key; gen = null; list = []; } else if (m.t === 'want') { list = m.ids; exact = !!m.exact; plans = m.plans || {}; if (gen && cur !== list[0]) gen = null; }
  pump();
};
function pump() {
  if (busy || !lib || !rig) return; if (!gen) { if (!list.length) return; cur = list[0]; gen = plans[cur] ? onlyFeet(cur, plans[cur]) : solveClip(rig, lib, cur); } const end = performance.now() + 12;
  try { do { const r = gen.next(); if (r.value?.part && !exact) { const t = r.value.part; postMessage({ id: cur, key, n: t.n, loop: t.loop, dur: t.dur, any: t.any, C: t.C, g: ground }); } else if (r.value?.E) ground = r.value; if (r.done) { const t = r.value; if (t.feet) postMessage({ id: cur, key, feet: t.feet }); else postMessage({ id: cur, key, n: t.n, loop: t.loop, dur: t.dur, any: t.any, C: t.C, g: t.ground, end: true }); list = list.filter(x => x !== cur); gen = null; break; } } while (performance.now() < end); } catch (e) { list = list.filter(x => x !== cur); gen = null; console.error(e); if (exact) postMessage({ id: cur, key, fail: true }); }
  if (gen || list.length) { busy = true; ch.port2.postMessage(0); }
}
function* onlyFeet(id, g) { return { feet: yield* soleTrack(rig, lib, id, g) }; }
