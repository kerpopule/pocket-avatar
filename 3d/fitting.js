import { read, unzip, KINDS } from './motion.js';
import { plan, adopt, adoptFace, named, skeletonOf, SLOTS } from './adopt.js';
import { squeeze, openPack, isPack } from './store.js';
const POOR = 3.9;
const hash = s => { let a = 2166136261, b = 5381; for (const c of s) { a = Math.imul(a ^ c.charCodeAt(0), 16777619); b = Math.imul(b, 33) ^ c.charCodeAt(0); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
export const pretty = s => { const t = s.replace(/\.(max|fbx|bvh|glb|gltf|vrma|npz|anim)(?=\.|$)/gi, '').replace(/^.*[|\\/]/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/(\d)_(?=\d)|[_\s]+/g, (_, d) => d ? d + '_' : ' ').trim(); return t ? t[0].toUpperCase() + t.slice(1) : 'Animation'; };
export const folder = (path, none = 'My files') => path.split('/').slice(0, -1).filter(Boolean).slice(-2).map(pretty).join(', ') || none;
export class Fitting {
  constructor(lib, maps = {}, o = {}) { this.lib = lib; this.maps = maps; this.o = o; this.skeletons = new Map(); this.later = []; this.bad = []; this.done = 0; this.ids = new Set(); }
  async file(path, bytes, out, near, deep = 0) {
    if (isPack(bytes)) { for (const c of openPack(bytes)) { await out(this.o.pack ? { ...c, pack: this.o.pack } : c); this.done++; } return; }
    if (/\.zip$/i.test(path)) { if (deep > 3) return this.fail(path, new Error('There are too many zips inside each other.')); const L = unzip(bytes), base = path.replace(/\.zip$/i, ''), one = new Set(L.map(f => f.name.split('/')[0])).size === 1 && L.some(f => f.name.includes('/')); for (const f of L) if (KINDS.test(f.name) || /\.(moves|zip)$/i.test(f.name)) { this.more?.(1); try { await this.file(one ? f.name : base + '/' + f.name, f.bytes(), out, u => { const d = f.name.split('/').slice(0, -1).concat(u).join('/'), x = L.find(k => k.name === d); return x && x.bytes(); }, deep + 1); } catch (e) { this.fail(path + '/' + f.name, e); } } return; }
    try { const m = read(path, bytes, near), key = skeletonOf(m); let k = this.skeletons.get(key); if (!k) this.skeletons.set(key, k = { key, n: 0, files: [], best: null, joints: m.names, notes: [], err: null }); k.files.push(path); let p;
      try { p = plan(m, { rest: this.lib.rest, given: this.maps[key], up: this.o.up }); } catch (e) { if (e.missing && e.map.thigh_l === undefined && e.map.upperarm_l === undefined && m.takes.some(t => t.shape)) { this.skeletons.delete(key); return await this.takes(path, m, { alone: true }, out, k); } if (e.missing) { k.err = e.message; k.names ??= Object.fromEntries(SLOTS.map(([s]) => [s, e.map[s] === undefined ? null : m.names[e.map[s]]])); } throw e; }
      if (!k.best || p.score > k.best.score + .05) { k.best = p; k.names = named(m, p); k.how = p.how; k.notes = p.notes; }
      if (p.score < POOR && !p.biped) { this.later.push({ path, m, p, out, k }); if (this.later.length > 40) await this.settle(20); return; } await this.takes(path, m, p, out, k);
    } catch (e) { this.fail(path, e); }
  }
  fail(path, e) { this.bad.push({ path, why: /JSON|Offset is outside|Invalid typed array|out of bounds|Invalid array/i.test(e.message) ? 'This file is damaged or was cut off.' : e.message || String(e) }); }
  async takes(path, m, p, out, k) {
    const file = path.split('/').pop().replace(/\.\w+$/, ''), many = m.takes.length > 1; for (const t of m.takes) { if (many && (t.dur < .1 || p.alone && !t.shape)) continue;
      const name = many ? pretty(t.name) : pretty(file); try { const c = p.alone ? adoptFace(t, this.lib) : adopt(m, t, p, this.lib, { name: `${file} ${many ? t.name : ''}`, loop: this.o.loop ?? null }); let id = 'in-' + hash(path + '|' + (many ? t.name : '')); while (this.ids.has(id)) id += 'x'; this.ids.add(id); await out({ id, name: name.slice(0, 80), pack: this.o.pack || folder(path), n: c.n, dur: c.dur, loop: c.loop, ...(c.v ? { v: c.v } : {}), src: path, bones: k.key, z: await squeeze(c) }, c, many); k.n++; this.done++; } catch (e) { this.fail(many ? `${path} (${t.name})` : path, e); } }
  }
  async settle(n = 1e9) { for (const { path, m, p, out, k } of this.later.splice(0, n)) { const b = k.best; await this.takes(path, m, b !== p && b.score > p.score + .15 && b.up === p.up && b.flip === p.flip ? b : p, out, k); } }
  report() { return [...this.skeletons.values()].map(({ key, n, joints, names, how, notes, err, best, files }) => ({ key, clips: n, files: files.length, joints, names, how, notes, err: n ? null : err, score: best?.score ?? 0, sample: files[0] })); }
}
