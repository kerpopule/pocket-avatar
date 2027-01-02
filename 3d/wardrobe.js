import { CLOTHS, PRINTS, COLOURS } from './cloths.js';
import { SHOES, shoesOf } from './shoes.js';
import { CUTS, cutOf } from './tailor.js';

export const TOPS = {
  tee: { name: 'T-shirt', from: 'plain', part: 1, fabs: ['jersey', 'heavy', 'marl', 'waffle'], kinds: ['jersey', 'heavy'], col: '#e9e6de', col2: '#2b3850', print: 'none' },
  boxy: { name: 'Boxy tee', from: 'g5', part: 1, fabs: ['heavy', 'jersey', 'terry', 'marl'], kinds: ['heavy', 'jersey'], col: '#d9d2c3', col2: '#2f3336', print: 'none' },
  heavytee: { name: 'Long tee', from: 'black', part: 1, fabs: ['jersey', 'heavy', 'marl'], kinds: ['jersey', 'heavy'], col: '#26272a', col2: '#8c8f92', print: 'none' },
  tank: { name: 'Ribbed tank', from: 'g4', part: 1, fabs: ['rib', 'jersey', 'waffle'], kinds: ['ribknit', 'jersey'], col: '#efece4', col2: '#2b2c2f', print: 'none', armless: 1 },
  longsleeve: { name: 'Long sleeve', from: 'breton', part: 1, fabs: ['jersey', 'waffle', 'rib', 'marl'], kinds: ['jersey', 'ribknit'], col: '#ece8dd', col2: '#26324a', print: 'breton' },
  rollneck: { name: 'Roll neck', from: 'g2', part: 1, fabs: ['rib', 'jersey', 'knit'], kinds: ['ribknit', 'wool'], col: '#2c2c2e', col2: '#8d7a62', print: 'none', roll: 1 },
  sweatshirt: { name: 'Sweatshirt', from: 'sweats', part: 1, fabs: ['marl', 'fleece', 'terry', 'velvet'], kinds: ['fleece', 'heavy'], col: '#8f9a88', col2: '#e6e0d2', print: 'none' },
  hoodie: { name: 'Hoodie', from: 'g1', part: 1, fabs: ['marl', 'fleece', 'terry', 'velvet'], kinds: ['fleece', 'heavy'], col: '#8c8e90', col2: '#e6e0d2', print: 'none', hood: 1 },
  jumper: { name: 'Jumper', from: 'knit', part: 1, fabs: ['knit', 'rib', 'herring'], kinds: ['wool', 'ribknit'], col: '#d8cbb2', col2: '#3a4a5c', print: 'none' },
  shirt: { name: 'Shirt', from: 'shirt', part: 1, fabs: ['poplin', 'linen', 'canvas', 'denim', 'satin', 'cord'], kinds: ['cotton', 'linen', 'satin'], col: '#a9bdd0', col2: '#f0ece2', print: 'none' },
  resort: { name: 'Resort shirt', from: 'g3', part: 1, fabs: ['linen', 'crepe', 'satin', 'poplin', 'velvet'], kinds: ['linen', 'crepe', 'cotton', 'satin'], col: '#e4d9c2', col2: '#4f6b58', print: 'none' },
};
export const BOTTOMS = {
  jeans: { name: 'Straight jeans', from: 'plain', part: 0, fabs: ['denim', 'cord', 'canvas', 'leather'], kinds: ['denim'], col: '#4a6283', col2: '#20304a', print: 'none' },
  slim: { name: 'Slim jeans', from: 'black', part: 0, fabs: ['denim', 'cord', 'leather'], kinds: ['denim'], col: '#2a2b2f', col2: '#55585d', print: 'none' },
  bootcut: { name: 'Bootcut jeans', from: 'g3', part: 0, fabs: ['denim', 'cord', 'leather', 'velvet'], kinds: ['denim'], col: '#2f4566', col2: '#1c2a42', print: 'none' },
  baggy: { name: 'Baggy jeans', from: 'g4', part: 0, fabs: ['denim', 'canvas', 'cord'], kinds: ['denim', 'chino'], col: '#7f97b0', col2: '#4a6283', print: 'none' },
  chinos: { name: 'Chinos', from: 'breton', part: 0, fabs: ['chino', 'cord', 'linen'], kinds: ['chino', 'linen'], col: '#b49b78', col2: '#5a4a38', print: 'none' },
  pleated: { name: 'Pleated trousers', from: 'knit', part: 0, fabs: ['herring', 'chino', 'linen', 'crepe'], kinds: ['wool', 'crepe', 'chino'], col: '#4b4c50', col2: '#7a7c80', print: 'none' },
  wide: { name: 'Wide trousers', from: 'g5', part: 0, fabs: ['chino', 'crepe', 'linen', 'herring', 'satin'], kinds: ['chino', 'crepe', 'linen'], col: '#cdbfa4', col2: '#8d7a62', print: 'none' },
  cargos: { name: 'Cargos', from: 'shirt', part: 0, fabs: ['canvas', 'nylon', 'chino', 'cord'], kinds: ['chino', 'nylon'], col: '#5f6249', col2: '#3a3d2d', print: 'none' },
  joggers: { name: 'Joggers', from: 'sweats', part: 0, fabs: ['marl', 'fleece', 'terry', 'nylon'], kinds: ['fleece', 'heavy'], col: '#8c8e90', col2: '#e6e0d2', print: 'none' },
  shorts: { name: 'Chino shorts', from: 'summer', part: 0, fabs: ['chino', 'linen', 'cord', 'terry'], kinds: ['chino', 'linen'], col: '#c4ae88', col2: '#5a4a38', print: 'none', bare: 1 },
  runners: { name: 'Running shorts', from: 'g1', part: 0, fabs: ['nylon', 'jersey'], kinds: ['nylon'], col: '#2c2e33', col2: '#b9bcc0', print: 'none', bare: 1 },
  skirt: { name: 'Midi skirt', from: 'g2', part: 0, fabs: ['crepe', 'satin', 'linen', 'cord', 'denim', 'leather'], kinds: ['crepe', 'satin', 'linen'], col: '#7b5a48', col2: '#d9c9b0', print: 'none', bare: 1, skirt: 1 },
};
const w = (t, tc, b, bc, o = {}) => ({ top: { k: t, col: tc, ...o.t }, bottom: { k: b, col: bc, ...o.b }, shoes: o.s });
export const LOOKS = [
  { name: 'Off duty', wear: w('hoodie', '#8c8e90', 'wide', '#2b2c30', { s: { k: 'runner', col: '#d3d2cb', col2: '#6f7a86' } }) },
  { name: 'Riviera', wear: w('resort', '#e6dcc6', 'shorts', '#4f6156', { t: { fab: 'crepe', print: 'palm', col2: '#3f6a5c' }, b: { fab: 'linen' }, s: { k: 'court', col2: '#3f6a5c', sock: 'none' } }) },
  { name: 'Gallery', wear: w('rollneck', '#2a2a2c', 'pleated', '#8a7f70', { s: { k: 'chelsea', col: '#26221f', col2: '#1d1b1a' } }) },
  { name: 'Nineties', wear: w('tank', '#efece4', 'baggy', '#7f97b0', { s: { k: 'hightop' } }) },
  { name: 'Workwear', wear: w('boxy', '#cfc5b0', 'cargos', '#5f6249', { s: { k: 'chelsea', col: '#7a5230', col2: '#33281f' } }) },
  { name: 'Weekend', wear: w('longsleeve', '#ece8dd', 'jeans', '#3f5878', { t: { print: 'breton', col2: '#26324a' }, s: { k: 'court', col2: '#26324a' } }) },
  { name: 'Studio', wear: w('shirt', '#e9e6df', 'pleated', '#2f3542', { t: { print: 'gingham', col2: '#6e8ba8' }, s: { k: 'court', col2: '#8b8d90' } }) },
  { name: 'Autumn', wear: w('jumper', '#d8cbb2', 'bootcut', '#6f4e33', { b: { fab: 'cord' }, s: { k: 'chelsea', col: '#5a3a26' } }) },
  { name: 'City', wear: w('rollneck', '#d9cfbd', 'skirt', '#6a4a3c', { b: { fab: 'satin' }, s: { k: 'chelsea', col: '#26221f', col2: '#1d1b1a', sock: 'none' } }) },
  { name: 'Run club', wear: w('hoodie', '#4f5f52', 'runners', '#26282c', { s: { k: 'runner', col: '#d3d2cb', col2: '#4f5f52' } }) },
  { name: 'Lodge', wear: w('shirt', '#7d3a30', 'slim', '#2a2b2f', { t: { fab: 'canvas', print: 'tartan', col2: '#23262b' }, s: { k: 'chelsea', col: '#4a2f20' } }) },
  { name: 'Gig night', wear: w('boxy', '#26272a', 'slim', '#1f2023', { t: { print: 'peaks', col2: '#d8cdb8' }, b: { fab: 'leather' }, s: { k: 'hightop', col: '#26272a', col2: '#8f2f2b' } }) },
];
export const OLD = { plain: ['tee', 'jeans'], breton: ['longsleeve', 'chinos'], sweats: ['sweatshirt', 'joggers'], black: ['heavytee', 'slim'], summer: ['tee', 'shorts'], shirt: ['shirt', 'cargos'], knit: ['jumper', 'pleated'], g1: ['hoodie', 'runners'], g2: ['rollneck', 'skirt'], g3: ['resort', 'bootcut'], g4: ['tank', 'baggy'], g5: ['boxy', 'wide'] };
const OLDWEAR = { summer: { top: { col: '#5b7488' } }, breton: { top: { print: 'breton' } } };

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), HEX = /^#[0-9a-f]{6}$/i;
export const pairOf = k => { const [t, b, x] = String(k).split('_'); return x === undefined && has(TOPS, t) && b && has(BOTTOMS, b) ? [TOPS[t], BOTTOMS[b], t, b] : null; };
export const pairKey = v => `${v.top.k}_${v.bottom.k}`;
export const today = k => has(OLD, k) ? OLD[k].join('_') : k;
export const fabsOf = g => { const a = g.fabs.filter(k => has(CLOTHS, k)); if (a.length) return a; const b = Object.keys(CLOTHS).filter(k => g.kinds.includes(CLOTHS[k].kind)); return b.length ? b : Object.keys(CLOTHS).slice(0, 1); };
const whole = (G, c, d = {}) => { const k = has(G, c?.k) ? c.k : d.k, g = G[k], s = c?.k === k ? c : {}, f = fabsOf(g), p = s.print ?? g.print; return { k, fab: f.includes(s.fab) ? s.fab : f[0], col: HEX.test(s.col) ? s.col : g.col, print: p !== 'none' && has(PRINTS, p) ? p : 'none', col2: HEX.test(s.col2) ? s.col2 : g.col2, ...cutOf(G === BOTTOMS || g.armless ? { ...s, arm: 0 } : s) }; };
export function wearFor(k, v = null, old = null) { const p = pairOf(today(k)); if (!p) return v; const s = v || OLDWEAR[old || k] || {}, one = (G, c, id) => whole(G, c?.k === id || !c?.k ? { ...c, k: id } : null, { k: id }); return { top: one(TOPS, s.top, p[2]), bottom: one(BOTTOMS, s.bottom, p[3]), shoes: shoesOf(s.shoes) }; }

export function join(a, b, bottom = {}, top = {}) {
  if (a === b) { const f = { ...a, wear: a.wear.map(m => ({ ...m })) }; Object.assign(f.wear[0], mark(bottom)); Object.assign(f.wear[1], mark(top)); return f; }
  const pts = (f, g) => { const at = new Int32Array(f.n).fill(-1); let n = 0; for (let i = 0; i < f.n; i++) if (f.gid[i] === g) at[i] = n++; return { f, at, n }; }, B = pts(b, 0), T = pts(a, 1), n = B.n + T.n, S = [[B, 0, 0], [T, B.n, 1]];
  const o = { n, sex: a.sex, outfit: `${a.outfit}+${b.outfit}`, x: new Float32Array(n * 3), w: new Float32Array(n), gid: new Uint8Array(n), ecs: [], pks: [], wear: [{ ...b.wear[0], ...mark(bottom) }, { ...a.wear[1], ...mark(top) }] }, ei = [], el = [], ec = [], kind = [], pinI = [], pinK = [];
  for (const [P, off, g] of S) {
    const { f, at } = P; for (let i = 0; i < f.n; i++) { const k = at[i]; if (k < 0) continue; o.w[off + k] = f.w[i]; o.gid[off + k] = g; for (let e = 0; e < 3; e++) o.x[(off + k) * 3 + e] = f.x[i * 3 + e]; }
    const e0 = o.ecs.length, p0 = o.pks.length; o.ecs.push(...f.ecs); o.pks.push(...f.pks);
    for (let i = 0; i < f.el.length; i++) { const p = at[f.ei[i * 2]], q = at[f.ei[i * 2 + 1]]; if (p < 0 || q < 0) continue; ei.push(off + p, off + q); el.push(f.el[i]); ec.push(e0 + f.ec[i]); kind.push(f.kind[i]); }
    for (let i = 0; i < f.pinI.length; i++) { const p = at[f.pinI[i]]; if (p >= 0) { pinI.push(off + p); pinK.push(p0 + f.pinK[i]); } }
    o['uv' + g] = f['uv' + g]; o['tri' + g] = f['tri' + g]; o['rv' + g] = Uint32Array.from(f['rv' + g], i => off + at[i]);
  }
  Object.assign(o, { ei: Uint32Array.from(ei), el: Uint32Array.from(el), ec: Uint16Array.from(ec), kind: Uint8Array.from(kind), pinI: Uint32Array.from(pinI), pinK: Uint16Array.from(pinK) }); outside(o, B.n); return o;
}
const mark = g => ({ ...(g.skirt ? { skirt: 1 } : {}), ...(g.roll ? { roll: 1 } : {}), ...(g.hood ? { hood: 1 } : {}) });
export function outside(o, nb) {
  const x = o.x, n = o.n, U = 2e4, K = 64, H = .012, GAP = .007, thick = GAP + ((o.wear[0].thick || .004) + (o.wear[1].thick || .004)) * .5; let lo = 1e9, hi = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < nb; i++) { hi = Math.max(hi, x[i * 3 + 1] / U); } for (let i = nb; i < n; i++) if (Math.abs(x[i * 3]) < .3 * U) lo = Math.min(lo, x[i * 3 + 1] / U); if (lo > hi + .03) return;
  lo -= .04; hi += .001; for (let i = 0; i < nb; i++) { const y = x[i * 3 + 1] / U; if (y > hi - .12) { z0 = Math.min(z0, x[i * 3 + 2] / U); z1 = Math.max(z1, x[i * 3 + 2] / U); } } const cz = (z0 + z1) / 2, R = Math.ceil((hi - lo) / H) + 1, far = new Float32Array(R * K);
  const at = i => { const X = x[i * 3] / U, Z = x[i * 3 + 2] / U - cz; return [Math.hypot(X, Z), (Math.atan2(X, Z) / Math.PI / 2 + .5) * K, (x[i * 3 + 1] / U - lo) / H]; };
  for (let i = 0; i < nb; i++) { const [r, u, v] = at(i); if (v < 0 || v > R - 1) continue; for (const a of [Math.floor(u), Math.floor(u) + 1]) for (const b of [Math.floor(v), Math.floor(v) + 1]) if (b < R) { const k = b * K + a % K; far[k] = Math.max(far[k], r); } }
  for (let b = 0; b < R; b++) for (let a = 0; a < K; a++) if (!far[b * K + a]) far[b * K + a] = Math.min(far[b * K + (a + 1) % K] || 9, far[b * K + (a + K - 1) % K] || 9) % 9;
  { const raw = far.slice(); for (let b = 0; b < R; b++) for (let a = 0; a < K; a++) for (let d = -11; d < 12; d++) far[b * K + a] = Math.max(far[b * K + a], raw[b * K + (a + d + K) % K] * Math.cos(d / K * 2 * Math.PI)); }
  const need = i => { const [r, u, v] = at(i); if (v > R + 3) return 0; const a = Math.floor(u), s = u - a, L = (b, a) => far[Math.max(0, Math.min(R - 1, b)) * K + (a + K) % K], b = Math.floor(v), t = Math.max(0, v - b), q = Math.max(L(b, a), L(b, a + 1), L(b + 1, a), L(b + 1, a + 1)); const over = Math.max(0, 1 - Math.max(0, v - R) / 3); return q ? Math.max(0, q + thick - r) * over : 0; };
  const ring = Array.from({ length: n - nb }, () => []); for (let i = 0; i < o.ei.length; i += 2) { const p = o.ei[i] - nb, q = o.ei[i + 1] - nb; if (p >= 0 && q >= 0) { ring[p].push(q); ring[q].push(p); } }
  let D = new Float32Array(n - nb), any = 0; for (let i = nb; i < n; i++) any = Math.max(any, D[i - nb] = need(i)); o.pushed = any; if (!any) return; const D0 = D.slice();
  for (let t = 0; t < 14; t++) { const N = new Float32Array(D.length); for (let i = 0; i < D.length; i++) { let m = 0; for (const j of ring[i]) m += D[j]; N[i] = Math.max(D0[i], ring[i].length ? D[i] * .3 + m / ring[i].length * .7 : D[i]); } D = N; }
  for (let i = nb; i < n; i++) { const d = D[i - nb]; if (d < 1e-5) continue; const X = x[i * 3] / U, Z = x[i * 3 + 2] / U - cz, r = Math.hypot(X, Z) || 1e-6; x[i * 3] += X / r * d * U; x[i * 3 + 2] += Z / r * d * U; }
}

const rnd = L => L[Math.random() * L.length | 0], hsl = h => { const n = parseInt(h.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return [d ? ((a === r ? (g - b) / d : a === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360 : 0, s, l]; };
const WITH = { tee: 'jeans bootcut baggy chinos cargos shorts skirt wide', boxy: 'cargos wide baggy shorts skirt pleated', heavytee: 'slim cargos joggers jeans', tank: 'baggy cargos wide skirt shorts pleated', longsleeve: 'chinos jeans wide shorts bootcut', rollneck: 'pleated skirt wide slim bootcut chinos', sweatshirt: 'joggers jeans wide shorts baggy chinos', hoodie: 'wide baggy cargos joggers runners jeans', jumper: 'pleated bootcut chinos skirt jeans', shirt: 'pleated chinos wide jeans shorts skirt', resort: 'shorts wide bootcut pleated chinos' };
const shoesFor = (b, quiet) => { const k = rnd({ runners: ['runner', 'court'], joggers: ['runner', 'court', 'hightop'], shorts: ['court', 'hightop', 'runner'], skirt: ['court', 'chelsea', 'hightop'], pleated: ['chelsea', 'court'], slim: ['chelsea', 'hightop', 'court'] }[b] || ['court', 'hightop', 'chelsea', 'runner']), dark = quiet.filter(c => c.q[2] < .45); return shoesOf({ k, ...(k === 'hightop' && quiet.length ? { col: rnd(quiet).hex } : k === 'chelsea' && dark.length && Math.random() < .6 ? { col: rnd(dark).hex, col2: '#26241f' } : {}) }); };
export function surprise(now) {
  for (let t = 0; t < 40; t++) {
    const top = rnd(Object.keys(TOPS)), bottom = rnd(WITH[top].split(' ')); if (now && (now.top.k === top || now.bottom.k === bottom) && t < 20) continue; const G = [TOPS[top], BOTTOMS[bottom]], jean = /denim|wash|raw/;
    const fab = G.map(g => { const f = fabsOf(g); return Math.random() < .6 ? f[0] : rnd(f); }), C = COLOURS.map(c => ({ hex: c.hex, q: hsl(c.hex) })), quiet = C.filter(c => c.q[1] < .3 || c.q[2] < .2), blue = C.filter(c => c.q[0] > 195 && c.q[0] < 235 && c.q[2] < .62), dark = jean.test(fab[1]) && blue.length ? rnd([...blue, { hex: G[1].col, q: hsl(G[1].col) }]) : rnd(quiet.length ? quiet : C), loud = rnd(Math.random() < .55 && quiet.length ? quiet : C), ok = Math.abs(dark.q[2] - loud.q[2]) > .16 && (dark.q[1] < .3 || loud.q[1] < .3 || Math.abs((dark.q[0] - loud.q[0] + 540) % 360 - 180) < 40); if (!ok && t < 39) continue;
    const prints = Object.keys(PRINTS).filter(k => k !== 'none'), print = prints.length && /tee|boxy|longsleeve|shirt|resort/.test(top) && Math.random() < .35 ? rnd(prints) : 'none', far = C.filter(c => Math.abs(c.q[2] - loud.q[2]) > .25);
    return { top: whole(TOPS, { k: top, fab: fab[0], col: loud.hex, print, col2: (far.length ? rnd(far) : loud).hex }), bottom: whole(BOTTOMS, { k: bottom, fab: fab[1], col: dark.hex, print: 'none' }), shoes: shoesFor(bottom, quiet) };
  }
}

const same = (a, b) => !!a && !!b && shoesOf(a.shoes).k === shoesOf(b.shoes).k && ['top', 'bottom'].every(p => ['k', 'col'].every(q => a[p][q] === b[p][q]));
export function wardrobe(a) {
  const { el, chips, h2 } = a, v = a.wear, feet = a.side === 'shoes', side = a.side === 'bottom' ? 'bottom' : 'top', G = side === 'top' ? TOPS : BOTTOMS, f = shoesOf(v.shoes), on = !!pairOf(a.key), kit = !!a.shoes, c = v[side], g = G[c.k], set = o => a.put({ ...v, [side]: whole(G, { ...c, ...o }) });
  const shape = k => a.put({ ...v, [side]: whole(G, { k }) }), two = c.print !== 'none' && PRINTS[c.print]?.two, own = !COLOURS.some(x => x.hex.toLowerCase() === c.col.toLowerCase());
  const swatches = (name, hex, f, small) => { const mine = !COLOURS.some(x => x.hex.toLowerCase() === hex.toLowerCase()), i = el('input', { type: 'color', value: hex, ariaLabel: `Own ${name}`, title: `Own ${name}`, oninput: e => f(e.target.value, true), onchange: e => f(e.target.value) }); return el('div', { className: 'sw dyes', role: 'group', ariaLabel: name }, ...COLOURS.map(x => el('button', { ariaLabel: x.name, title: x.name, ariaPressed: String(x.hex.toLowerCase() === hex.toLowerCase()), style: 'background:' + x.hex, onclick: () => f(x.hex) })), el('label', { className: 'own' + (mine ? ' on' : ''), title: `Own ${name}`, style: mine ? `background:radial-gradient(${hex} 0 11px,transparent 12px),conic-gradient(#c8553d,#c9a13b,#5f8a55,#3f7f93,#5b5a9c,#a44f7c,#c8553d)` : '' }, i)); };
  const live = p => (x, moving) => a.put({ ...v, [side]: { ...c, [p]: x } }, moving), lab = t => el('h3', { textContent: t }), wear = (o, moving) => a.put({ ...v, shoes: shoesOf({ ...f, ...o }) }, moving);
  const shoeMenu = () => [chips(Object.entries(SHOES).map(([k, s]) => [k, s.name]), k => kit ? k === (a.shoes === 'on' ? f.k : 'none') : on && k === f.k, k => a.put({ ...v, shoes: shoesOf({ k, sock: f.sock === 'none' && f.k !== 'none' ? 'none' : undefined }) })), ...((on || a.shoes === 'on') && f.k !== 'none' ? [lab('Colour'), swatches('colour', f.col, (x, m) => wear({ col: x }, m)), lab(SHOES[f.k].two), swatches(SHOES[f.k].two.toLowerCase(), f.col2, (x, m) => wear({ col2: x }, m)), lab('Socks'), chips([['crew', 'Crew'], ['none', 'No-show']], k => (f.sock === 'none') === (k === 'none'), k => wear({ sock: k === 'none' ? k : SHOES[f.k].sock })), ...(f.sock === 'none' ? [] : [swatches('sock colour', f.sock, (x, m) => wear({ sock: x }, m))])] : [])];
  const cuts = () => Object.entries(CUTS).filter(([k]) => k !== 'arm' || side === 'top' && !g.armless).map(([k, [t, lo, hi]]) => a.slide(`${side}-${k}`, t, (c[k] || 0) / 100, `${lo} to the left, ${hi.toLowerCase()} to the right`, x => a.trim(side, k, x)));
  return [el('div', { className: 'ward' }, h2('Clothes'), el('button', { className: 'surprise', textContent: 'Surprise me', onclick: () => a.put(surprise(v)) })), el('div', { className: 'looks', role: 'group', ariaLabel: 'Whole looks' }, ...LOOKS.map(l => { const w = l.full ??= fill(l.wear); return el('button', { ariaPressed: String(on && same(w, v)), title: `${TOPS[w.top.k].name}, ${BOTTOMS[w.bottom.k].name.toLowerCase()}`, onclick: () => a.put(structuredClone(w), false, undefined, true) }, el('i', { style: `background:linear-gradient(${w.top.col} 0 46%,${w.bottom.col} 46%)` }), l.name); })),
    el('div', { className: 'chips wholes' }, ...a.whole.map(([k, t]) => el('button', { textContent: t, ariaPressed: String(a.key === k), onclick: () => a.pick(k) }))),
    el('div', { className: 'seg sides', role: 'group', ariaLabel: 'Part of the outfit' }, ...[['top', 'Top'], ['bottom', 'Bottom'], ['shoes', 'Shoes']].map(([k, t]) => el('button', { textContent: t, ariaPressed: String(k === (feet ? 'shoes' : side)), onclick: () => a.turn(k) }))),
    ...(feet ? shoeMenu() : [chips(Object.entries(G).map(([k, g]) => [k, g.name]), k => on && k === c.k, shape),
    ...(on ? [lab('Colour'), swatches('colour', c.col, live('col')), a.fold('cut', 'Fit and length', cuts), a.fold('cloth', 'Fabric and print', [
      lab('Fabric'), chips(fabsOf(g).map(k => [k, CLOTHS[k].name]), k => k === c.fab, fab => set({ fab })),
      lab('Print'), chips([['none', 'Plain'], ...Object.keys(PRINTS).filter(k => k !== 'none').map(k => [k, PRINTS[k].name])], k => k === c.print, print => set({ print })), ...(two ? [lab('Second colour'), swatches('second colour', c.col2, live('col2'))] : [])]), a.fold('ownpic', side === 'top' ? 'Your picture or logo' : 'Your own picture', () => [a.picture(side)])] : [])])];
}
const fill = v => ({ top: whole(TOPS, v.top), bottom: whole(BOTTOMS, v.bottom), shoes: shoesOf(v.shoes) });
export const outfit = (t, tc, b, bc, o) => fill(w(t, tc, b, bc, o));
