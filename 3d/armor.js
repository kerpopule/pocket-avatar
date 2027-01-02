import { shell } from './make.js';
import { patience } from './strands.js';
const START = 20, WORK = 120, REST = 20000;
let crew = null, gone = false, jid = 0, idle = 0;
function helper() {
  const W = new Worker(new URL('./armorwork.js', import.meta.url), { type: 'module' }), jobs = new Map(), h = { left: 0, skin: null, now: null, dead: false };
  h.end = why => { if (h.dead) return; h.dead = true; up.stop(); W.terminate(); if (why) { gone = true; console.warn('armor:', why); } for (const j of jobs.values()) j.done(null); jobs.clear(); };
  const up = patience(START, () => h.end('no answer from the helper')); W.onerror = e => { e.preventDefault?.(); h.end(e.message || 'the helper stopped'); }; W.onmessage = ({ data: d }) => { if (d.up) { up.stop(); return; } const j = jobs.get(d.id); if (d.bad) console.warn('armor:', d.bad); j?.done(d.bad ? null : { r: d.r }); };
  h.ask = m => new Promise(y => { if (h.dead) { y(null); return; } const id = ++jid, late = patience(WORK, () => h.end('the helper is too slow')); h.left++; jobs.set(id, { done: v => { late.stop(); jobs.delete(id); h.left--; y(v); } }); W.postMessage({ ...m, id }); });
  h.knows = (Q, P, N) => { if (h.dead) return; if (h.skin !== Q) { const { S, M, ...q } = Q, { mid, ...m } = M; for (const k of ['ji0', 'jw0']) delete q[k]; W.postMessage({ skin: { ...q, M: m } }); h.skin = Q; h.now = null; } if (!h.now || h.now[0] !== P || h.now[1] !== N || h.now[2] !== Q.ji || h.now[3] !== Q.jw) { W.postMessage({ now: { P, N, ji: Q.ji, jw: Q.jw } }); h.now = [P, N, Q.ji, Q.jw]; } };
  return h;
}
const team = () => { clearTimeout(idle); idle = setTimeout(function rest() { if (crew?.some(h => h.left)) { idle = setTimeout(rest, REST); return; } crew?.forEach(h => h.end()); crew = null; }, REST); if (gone) return null; try { return crew ??= Array.from({ length: (c => c >= 8 ? 3 : c >= 4 ? 2 : 1)(navigator.hardwareConcurrency || 1) }, helper); } catch (e) { gone = true; console.warn('armor:', e.message); return null; } };
export const cutSoon = () => { team(); };
const least = T => T.reduce((a, b) => b.left < a.left ? b : a);
export async function cut(Q, p, P, N, out) { const T = team(); if (T) { const h = least(T); h.knows(Q, P, N); const a = await h.ask({ piece: p, out }); if (a) return a.r; } return shell(Q, p, P, N, out); }
export function cutAll(Q, L, P, N, base) {
  const T = team(); if (!T || T.length < 2 || L.length < 2) return null; for (const h of T) h.knows(Q, P, N); const reach = L.map((p, i) => T[i % T.length].ask({ reach: p })), done = [];
  L.forEach((p, i) => { done.push((async () => {
    const R = await Promise.all(reach.slice(0, i + 1)), mine = R[i]?.r, below = []; for (let k = 0; k < i; k++) { const r = R[k]?.r; let on = !r || !mine; for (let e = 0; !on && e < mine.length; e++) on = mine[e] && r[e] & 2; if (on) below.push(done[k]); }
    const out = Float32Array.from(base); for (const r of await Promise.all(below)) if (r) for (let e = 0; e < out.length; e++) if (r.cover[e] > out[e]) out[e] = r.cover[e]; return cut(Q, p, P, N, out);
  })()); }); for (const d of done) d.catch(() => { }); return done;
}
