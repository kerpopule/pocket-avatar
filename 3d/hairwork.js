import { growing } from './groom.js';
const crew = [], waits = new Map(); let row = Promise.resolve(), num = 0;
const until = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]), all = w => { let r; while (!(r = w.next()).done); return r.value; };
const share = (h, m) => until(new Promise(y => { const n = ++num; waits.set(n, y); h.postMessage({ n, ...m }); }), 20000).then(P => { if (!P) crew.splice(crew.indexOf(h) >>> 0, 1); return P; });
async function job({ id, head, style, amount }) {
  await until(Promise.all(crew.map(h => h.up)), 150); const L = crew.filter(h => h.here), team = L.length + 1, parts = L.map((h, k) => share(h, { head, style, amount, part: [k + 1, team] })), w = growing(head, style, amount, { team }); let r, give;
  while (!(r = w.next(give)).done) { give = undefined; if (r.value.need) { give = await Promise.all(parts); for (let k = 0; k < give.length; k++) give[k] ??= all(growing(head, style, amount, { part: [k + 1, team] })); } else postMessage({ id, at: r.value }); }
  const g = r.value, keep = new Set(); for (const v of [...Object.values(g), ...Object.values(g.neck || {})]) if (ArrayBuffer.isView(v)) keep.add(v.buffer); postMessage({ id, g }, [...keep]);
}
onmessage = ({ data: d }) => {
  if (d.lead) { const to = d.lead; to.onmessage = ({ data: m }) => { let P = null; try { P = all(growing(m.head, m.style, m.amount, { part: m.part })); } catch (e) { console.warn('hair:', e.message); } to.postMessage({ n: m.n, P }, P ? [P.buffer] : []); }; to.postMessage({ up: 1 }); return; }
  if (d.helper) { const h = d.helper; h.up = new Promise(y => { h.onmessage = ({ data: m }) => { if (m.up) { h.here = true; y(); return; } waits.get(m.n)?.(m.P); waits.delete(m.n); }; }); crew.push(h); return; }
  row = row.then(() => job(d)).catch(e => { setTimeout(() => { throw e; }); });
};
postMessage({ up: 1 });
