import { field, midOf, shell } from './make.js';
let Q = null, P = null, N = null;
onmessage = ({ data: d }) => {
  if (d.skin) { Q = d.skin; Q.M.mid = midOf(Q.M.spine); return; }
  if (d.now) { ({ P, N } = d.now); Q.ji = d.now.ji; Q.jw = d.now.jw; return; }
  try {
    if (d.reach) { const f = field(Q, d.reach), r = new Uint8Array(Q.n); for (let i = 0; i < Q.n; i++) r[i] = f[i] > 0 ? 3 : f[i] > -.03 ? 1 : 0; postMessage({ id: d.id, r }, [r.buffer]); return; }
    const r = shell(Q, d.piece, P, N, d.out), keep = r ? [r.cover.buffer, ...r.parts.flatMap(g => Object.values(g).filter(ArrayBuffer.isView).map(v => v.buffer))] : []; postMessage({ id: d.id, r }, keep);
  } catch (e) { postMessage({ id: d.id, bad: e.message }); }
};
postMessage({ up: 1 });
