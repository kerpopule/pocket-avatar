import { qm, qi, qr, qn, qa, qs, add } from './rig.js';
import { BONES, GROUPS, natural, pose, stretch, times } from './anim.js';

const D = Math.PI / 180, WAY = { up: [1, 1], down: [1, -1], left: [0, 1], right: [0, -1], forward: [2, 1], back: [2, -1] }, TURN = { bend: [1, 0, 0], twist: [0, 1, 0], tilt: [0, 0, 1] };
const KEYS = ['move', 'name', 'speed', 'seconds', 'changes'], ONE = ['part', ...Object.keys(WAY), ...Object.keys(TURN), 'shape', 'spread', 'face', 'from', 'to', 'fade'];
const list = L => L.join(', '), number = (o, k, lo, hi) => { const v = o[k]; if (v === undefined) return undefined; if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw new Error(`${k} needs a number from ${lo} to ${hi}, not ${JSON.stringify(v)}`); return v; };
const only = (o, allowed, where) => { if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error(`${where} has to be an object { ... }`); const x = Object.keys(o).find(k => !allowed.includes(k)); if (x) throw new Error(`${where} has no "${x}". It takes: ${list(allowed)}`); };

export function read(order, { dots, shapes, moods, expr }) {
  only(order, KEYS, 'change()'); const changes = order.changes ?? []; if (!Array.isArray(changes)) throw new Error('"changes" is a list: [ { "part": "bone:hand_r", "up": 10 } ]'); number(order, 'speed', .1, 10); number(order, 'seconds', .2, 60);
  if (!changes.length && order.speed === undefined && order.seconds === undefined && !order.name) throw new Error('Nothing to change. Give "changes", "speed", "seconds" or "name"'); if (order.speed !== undefined && order.seconds !== undefined) throw new Error('Give "speed" or "seconds", not both');
  return changes.map((c, i) => {
    const where = `Change ${i + 1}`; only(c, ONE, where); const o = { from: number(c, 'from', 0, 120), to: number(c, 'to', 0, 120), fade: number(c, 'fade', 0, 10) ?? .25, by: [0, 0, 0], turn: [], did: [] }; if (o.from !== undefined && o.to !== undefined && o.to < o.from) throw new Error(`${where}: "to" is before "from"`);
    for (const k in WAY) { const v = number(c, k, -200, 200); if (v) { o.by[WAY[k][0]] += WAY[k][1] * v / 100; o.move = true; o.did.push(`${v} cm ${k}`); } } for (const k in TURN) { const v = number(c, k, -180, 180); if (v) { o.turn.push([TURN[k], v]); o.did.push(`${k} ${v}°`); } }
    if (c.face !== undefined) { const f = typeof c.face === 'string' ? moods[Object.keys(moods).find(k => k.toLowerCase() === c.face.toLowerCase())] : c.face; if (!f) throw new Error(`${where}: there is no expression "${c.face}". There are: ${list(Object.keys(moods))}`); only(f, expr, `${where}, "face",`); for (const k in f) number(f, k, 0, 1); o.face = f; o.did.push(typeof c.face === 'string' ? c.face : 'face'); }
    const id = c.part === undefined ? '' : String(c.part).replace(/^bone:/, ''), dot = id && dots.find(d => d.id === id || d.at === id && (d.drag || !o.move) || d.turn.includes(id)); if (id && !dot) throw new Error(`${where}: there is no part "${c.part}". There are: ${list([...new Set(dots.map(d => 'bone:' + d.turn.at(-1)))])}`);
    if (c.shape !== undefined) { const k = Object.keys(shapes).find(k => k.toLowerCase() === String(c.shape).toLowerCase()); if (!k) throw new Error(`${where}: there is no hand shape "${c.shape}". There are: ${list(Object.keys(shapes))}`); if (!/^hand_[lr]$/.test(id)) throw new Error(`${where}: "shape" goes with "part": "bone:hand_l" or "bone:hand_r"`); o.shape = shapes[k]; o.did.push(k); }
    o.spread = number(c, 'spread', -.6, 1); if (o.spread !== undefined && o.shape === undefined) throw new Error(`${where}: "spread" goes with "shape"`);
    if ((o.move || o.turn.length) && !dot) throw new Error(`${where}: say which part, for example "part": "bone:hand_r"`); if (!o.did.length) throw new Error(`${where} changes nothing. Give ${list(ONE.slice(1, -3))}`); o.dot = dot; o.label = dot ? 'bone:' + (dot.turn.includes(id) ? id : dot.turn.at(-1)) : 'face'; return o;
  });
}

export async function run({ E, rig, app, order, changes, spread }) {
  const a = E.a, R = rig(), notes = []; E.mark();
  for (const c of changes) {
    const all = c.from === undefined && c.to === undefined, x0 = c.from ?? 0, x1 = Math.min(c.to ?? a.dur, a.dur), end = a.dur * (a.loop ? .9999 : 1); if (x0 > a.dur) throw new Error(`"from" is ${x0} s, but the animation ends after ${a.dur.toFixed(2)} s`);
    const w = t => { if (all) return 1; const u = c.fade ? Math.max(0, Math.min(1, 1 - Math.max(x0 - t, t - x1) / c.fade)) : t >= x0 - .001 && t <= x1 + .001 ? 1 : 0; return u * u * (3 - 2 * u); };
    if (!all) for (const t of [x0 - c.fade, x0 - c.fade / 2, x0, (x0 + x1) / 2, x1, x1 + c.fade / 2, x1 + c.fade]) if (t > 0 && t < end && !times(a, 'all').some(k => Math.abs(k - t) < .02)) { E.at(t); E.keep(); }
    const K = [...times(a, 'all'), ...(c.face && !times(a, 'all').length ? [0] : [])], was = K.map(k => ({ ...pose(R, a, k, false), e: E.faceAt(a, k) || {} })); let short = 0, when = 0, bones = new Set();
    for (const [n, k] of K.entries()) {
      const u = w(k); if (u < .002 && !c.face) continue; E.at(k); let P = was[n].P.map(q => [...q]), off = [...was[n].off]; R.fk(P, off); const used = new Set(); let moved = false;
      if (c.move) { const to = add(E.spot(c.dot), c.by.map(x => x * u)), r = E.drag(c.dot, { P, off }, to); P = r.P; if (r.moved) { off = r.off; moved = true; } r.used.forEach(b => used.add(b)); R.fk(P, off); const d = Math.hypot(...E.spot(c.dot).map((x, e) => x - to[e])); if (d > short) { short = d; when = k; } }
      for (const [ax, deg] of c.turn) for (const b of c.dot.turn) { const i = R.ix[b]; P[i] = natural(b, qn(qm(P[i], qa(ax, deg * u * D / c.dot.turn.length)))); used.add(b); }
      if (c.turn.length && /^hand_/.test(c.dot.turn[0])) { R.fk(P, off); R.wrist(P, c.dot.s, R.wq[R.ix[c.dot.turn[0]]], 0); }
      if (c.shape) { const s = c.dot.s, L = GROUPS['hand_' + s][1], old = L.map(b => P[R.ix[b]]); R.fk(P, off); R.hand(P, s, c.shape); spread(P, s, c.spread ?? 0); L.forEach((b, j) => { const i = R.ix[b]; if (i === undefined) return; P[i] = qs(old[j], P[i], u); used.add(b); }); }
      if (used.size) E.write(P, [...used], moved ? off : null, true); used.forEach(b => bones.add(b));
      if (c.face) { const old = was[n].e, f = {}; for (const m of app.C.expr) { if (/^pupil/.test(m)) continue; const v = c.face[m] || 0; if (v || old[m] || a.e[m]) f[m] = (old[m] || 0) * (1 - u) + v * u; } E.writeFace(f); }
      if (n % 6 === 5) await new Promise(r => setTimeout(r));
    }
    if (short > .02) notes.push(`${c.label} stays up to ${Math.round(short * 100)} cm short of the place, most at ${when.toFixed(2)} s: the limb is not long enough or something is in the way`);
  }
  if (order.speed) stretch(a, Math.max(.2, Math.min(60, a.dur / order.speed))); if (order.seconds) stretch(a, order.seconds); if (order.name) a.name = String(order.name).trim().slice(0, 60) || a.name; E.at(0); E.touch(); return notes;
}
