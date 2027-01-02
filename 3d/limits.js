export const NUM = {
  lo: ['Lower edge', 0, 98, .5, ''], hi: ['Upper edge', 2, 100, .5, ''], neck: ['Neck opening', 0, 100, 1, ''], sleeve: ['Sleeves', 0, 100, 1, ''], strap: ['Strap width', 2, 14, .5, 'cm'], face: ['Face opening', 0, 100, 1, ''], eyes: ['Eye holes', 0, 100, 1, ''], points: ['Points', 0, 100, 1, ''], gap: ['Distance from the body', 0, 6, .05, 'cm'], thick: ['Thickness', .05, 2, .05, 'cm'], puff: ['Rounded out', 0, 6, .1, 'cm'], flare: ['Flared', 0, 8, .1, 'cm'], keel: ['Ridge', 0, 4, .1, 'cm'], smooth: ['Smooth over muscles', 0, 90, 1, ''],
  at: ['Height', 55, 80, .5, ''], wide: ['Width', 8, 40, .5, 'cm'], long: ['Length', 5, 160, 1, 'cm'], spread: ['Wider at the bottom', 0, 100, 1, ''], folds: ['Folds', 0, 100, 1, ''], stiff: ['Stiffness', 0, 100, 1, ''], weight: ['Weight', 0, 100, 1, ''],
  tip: ['Tip', 1, 100, 1, ''], lift: ['Up or down', -90, 90, 1, '°'], turn: ['Left or right', -90, 90, 1, '°'], roll: ['Roll', -180, 180, 1, '°'], curl: ['Curl', -360, 360, 1, '°'], bones: ['Number of bones', 1, 20, 1, ''], sway: ['Swings', 0, 100, 1, ''], wave: ['Moves by itself', 0, 100, 1, ''], speed: ['Speed', 0, 100, 1, ''], flat: ['Flat', 0, 90, 1, ''],
  scale: ['Size', 5, 400, 1, '%'], x: ['Left or right', -80, 80, .5, 'cm'], y: ['Up or down', -80, 80, .5, 'cm'], z: ['Back or front', -80, 80, .5, 'cm'], rx: ['Tilt', -180, 180, 1, '°'], ry: ['Turn', -180, 180, 1, '°'], rz: ['Roll', -180, 180, 1, '°'],
  rough: ['Rough', .05, 1, .01, ''], metal: ['Metal', 0, 1, .01, ''], coat: ['Shiny coat', 0, 1, .01, ''], sheen: ['Soft sheen', 0, 1, .01, ''], wear: ['Worn', 0, 1, .01, ''], glow: ['Glow', 0, 1, .01, ''], size: ['Pattern size', .3, 4, .05, ''], depth: ['Pattern depth', 0, 2, .05, ''], edgeW: ['Border width', .2, 4, .1, 'cm']
};
const fin = Number.isFinite, obj = o => o && typeof o === 'object' && !Array.isArray(o), rows = (L, most, good) => Array.isArray(L) ? L.filter(x => Array.isArray(x) && good(x)).slice(0, most) : [];
export const line = (s, most = 60) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').trim().slice(0, most);
export const MANY = 5000, SHORT = /^(?:horn|spike|ear)$/, LIMB = /^(?:tail|horn|spike|ear|tentacle|antenna|bones)$/;
const most = (kind, k, b) => k === 'thick' && LIMB.test(kind) ? SHORT.test(kind) ? 15 : 25 : k === 'wide' && kind === 'panel' ? 45 : b;
function piece(p) {
  for (const k in NUM) if (k in p) {
    if (k === 'at' && Array.isArray(p.at)) { if (p.at.length !== 3 || !p.at.every(v => fin(v) && Math.abs(v) < 5)) delete p.at; continue; }
    const [, a, b] = NUM[k]; if (fin(p[k])) p[k] = Math.max(a, Math.min(most(p.kind, k, b), p[k])); else delete p[k];
  }
  if ('ref' in p && !(p.ref > .5 && p.ref < 3)) delete p.ref;
  if ('paint' in p) p.paint = rows(p.paint, MANY, s => s.length === 5 && s.every(fin));
  for (const k of ['pic', 'file']) if (k in p && !(obj(p[k]) && typeof p[k].id === 'string')) delete p[k];
  if ('name' in p) p.name = line(p.name, 40);
  return p;
}
export function limited(make) {
  if (!obj(make) || !Array.isArray(make.parts)) return null;
  make.parts = make.parts.filter(p => obj(p) && typeof p.id === 'string' && !(p.id in {}) && typeof p.kind === 'string' && !(p.kind in {})).slice(0, 200).map(piece);
  if ('weights' in make) make.weights = rows(make.weights, MANY, w => w.length === 6 && typeof w[0] === 'string' && w.slice(1).every(fin) && w[4] > 0).map(([b, x, y, z, r, k]) => [b, x, y, z, Math.min(r, .3), Math.max(-1, Math.min(1, k))]);
  for (const k of ['mats', 'hair', 'over']) if (k in make && !obj(make[k])) delete make[k];
  if (make.mats) for (const k in make.mats) if (k in {} || !obj(make.mats[k])) delete make.mats[k]; else if ('pic' in make.mats[k] && typeof make.mats[k].pic?.id !== 'string') delete make.mats[k].pic;
  if (obj(make.hair) && 'strokes' in make.hair) make.hair.strokes = rows(make.hair.strokes, 1000, s => s.slice(1).every(fin));
  return make;
}
