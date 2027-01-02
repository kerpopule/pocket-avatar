import { limited, line } from './limits.js';
export { line };
export const own = (o, k) => o != null && typeof k === 'string' && Object.hasOwn(o, k);
const fin = Number.isFinite, obj = o => o && typeof o === 'object' && !Array.isArray(o);
export const nums = (o, m = 4) => Object.fromEntries(Object.entries(obj(o) ? o : {}).filter(([k, v]) => k !== '__proto__' && fin(v)).map(([k, v]) => [k, Math.max(-m, Math.min(m, v))]));
const plain = o => Object.keys(o).every(k => !(k in {}));
function sculpted({ c, p }) {
  const o = { c: Object.fromEntries(Object.entries(obj(c) ? c : {}).filter(([k, v]) => /^\w{1,60}$/.test(k) && !(k in {}) && (fin(v) || Array.isArray(v) && v.length === 2 && v.every(fin)))) };
  if (typeof p === 'string' && p.length < 4e6 && !/[^A-Za-z0-9+/=]/.test(p)) o.p = p; return o;
}
export function safeLook(o, T, D, kinds) {
  for (const k in T) if (k in o && !own(T[k], o[k])) o[k] = D[k];
  for (const k of ['make', 'own', 'paint', 'sculpt', 'wear', 'dye']) if (k in o && o[k] != null && !obj(o[k])) o[k] = k === 'dye' ? {} : null;
  if (o.make) { o.make = limited(o.make); if (o.make && kinds) o.make.parts = o.make.parts.filter(p => p.kind === 'model' || own(kinds, p.kind)); }
  if (o.sculpt) o.sculpt = sculpted(o.sculpt);
  if (o.own) for (const k of ['sheet', 'clear']) if (o.own[k] != null && !picture(o.own[k])) delete o.own[k];
  if (o.own?.tint != null && !(obj(o.own.tint) && plain(o.own.tint) && Object.values(o.own.tint).every(v => Array.isArray(v) && v.length === 3 && v.every(fin)))) delete o.own.tint;
  if (o.paint) o.paint = Object.fromEntries(Object.entries(o.paint).filter(([k, v]) => /^[a-z]\w{0,40}$/i.test(k) && !(k in {}) && (/(^skin|_color)$/.test(k) ? typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) : fin(v))));
  return o;
}
export const picture = u => { const m = typeof u === 'string' && /^data:image\/(?:png|jpeg|webp);base64,/.exec(u); return !!m && !/[^A-Za-z0-9+/=]/.test(u.slice(m[0].length)); };
export function goodOwn(a) {
  const rows = (L, n) => Array.isArray(L) && L.every(k => Array.isArray(k) && k.length === n && k.every(fin));
  return !!obj(a) && typeof a.id === 'string' && !(a.id in {}) && fin(a.dur) && a.dur > 0 && a.dur < 7200 && (a.from == null || typeof a.from === 'string') && obj(a.q) && plain(a.q) && Object.values(a.q).every(L => rows(L, 5)) && (a.off == null || rows(a.off, 4)) && (a.e == null || obj(a.e) && plain(a.e) && Object.values(a.e).every(L => rows(L, 2))) && (a.v == null || Array.isArray(a.v) && a.v.length === 2 && a.v.every(fin)) && (a.name == null || typeof a.name === 'string');
}
export function goodClip(c) {
  if (!obj(c) || typeof c.id !== 'string' || c.id in {} || c.id.length > 300 || !(Number.isInteger(c.n) && c.n > 1 && c.n < 1e5) || !(fin(c.dur) && c.dur > 0 && c.dur < 7200)) return null;
  const o = { id: c.id, name: line(c.name || 'Animation', 120), pack: line(c.pack || 'My files', 120), n: c.n, dur: c.dur, loop: !!c.loop }; if (Array.isArray(c.v) && c.v.length === 2 && c.v.every(fin)) o.v = c.v; for (const k of ['src', 'bones']) if (typeof c[k] === 'string') o[k] = line(c[k], 300); return o;
}
