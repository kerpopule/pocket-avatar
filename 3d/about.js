import { grab } from './net.js';
let A = null, F = null, wait = null; const N = 30, LIMBS = [[1, 0], [1, 2], [1, 3], [3, 4], [4, 5], [1, 6], [6, 7], [7, 8], [2, 9], [9, 10], [10, 11], [2, 12], [12, 13], [13, 14]];
export const about = () => wait ??= grab('about.json').then(b => b.text()).then(t => { const j = JSON.parse(t), s = atob(j.figures); F = Uint8Array.from(s, c => c.charCodeAt(0)); A = j.clips; }).catch(e => { wait = null; throw e; });
export const known = id => !!A?.[id];
export function figure(id, which = 'one', h = 40) {
  const c = document.createElement('canvas'), a = A?.[id], n = which === 'all' ? 4 : 1, w = Math.round(h * (n > 1 ? .8 : .92)), r = Math.min(3, devicePixelRatio || 1); c.className = 'fig'; c.width = w * n * r; c.height = h * r; c.style.width = w * n + 'px'; c.style.height = h + 'px'; c.ariaHidden = 'true'; if (!a) return c;
  const g = c.getContext('2d'), at = a[10] * N * 4, k = h * r / 205; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(1.6 * r, 9 * k); let ink = '#777'; const paint = () => { ink = getComputedStyle(c).color || ink; g.clearRect(0, 0, c.width, c.height); g.strokeStyle = g.fillStyle = ink;
    for (let f = 0; f < n; f++) { const o = at + (n > 1 ? f : a[9]) * N, X = i => (f + .5) * w * r + (F[o + i * 2] - 128) * k, Y = i => c.height - (F[o + i * 2 + 1] - 2) * k; for (const [i, j] of LIMBS) { g.globalAlpha = i && (j >= 6 && j <= 8 || j >= 12) ? .5 : 1; g.beginPath(); g.moveTo(X(i), Y(i)); g.lineTo(X(j), Y(j)); g.stroke(); } g.globalAlpha = 1; g.beginPath(); g.arc(X(0), Y(0), 13 * k, 0, 7); g.fill(); } }; paint(); requestAnimationFrame(paint); return c;
}
const way0 = a => Math.hypot(a[0], a[1]);
function facts(id, c) {
  const a = A?.[id]; if (!a) return []; const [on, side, far, turn, top, low, off, kick, speed] = a, L = [], pass = c?.loop && way0(a) > 3, m = x => pass ? `${(Math.abs(x) / 10 / c.dur).toFixed(1)} m a second` : (Math.abs(x) / 10).toFixed(Math.abs(x) < 100 ? 1 : 0).replace(/\.0$/, '') + ' m', way = Math.hypot(on, side);
  if (off > 22) L.push(['jump', `${off} cm off the floor`]); if (low < 45) L.push(['low', low < 28 ? 'down on the floor' : 'low to the floor']); else if (low < 70) L.push(['low', 'bends or sits low']); if (low > 60 && kick > -25) L.push(['kick', kick > 45 ? 'foot up to the head' : kick > 14 ? 'foot up to the chest' : 'foot up to the hip']);
  if (way >= 6 || pass) L.push(['way', Math.abs(on) > Math.abs(side) * 1.5 ? on > 0 ? `${m(on)} forwards` : `${m(on)} backwards` : Math.abs(side) > Math.abs(on) * 1.5 ? `${m(side)} to the ${side > 0 ? 'left' : 'right'}` : `${m(way)} diagonally`]); else if (far >= 8) L.push(['way', `moves ${m(far)} and back`]);
  if (Math.abs(turn) >= 60) L.push(['turn', Math.abs(turn) >= 330 ? `${Math.round(Math.abs(turn) / 360) > 1 ? Math.round(Math.abs(turn) / 360) + ' full turns' : 'full turn'}` : `turns ${Math.abs(turn)}° ${turn > 0 ? 'left' : 'right'}`]);
  if (top > 12) L.push(['hands', 'hands over the head']); else if (top > -14) L.push(['hands', 'hands at face height']); L.push(['pace', speed > 190 ? 'fast' : speed > 95 ? 'lively' : speed > 40 ? 'relaxed' : 'small movements']); return L;
}
const secs = c => c ? `${c.dur < 9.95 ? c.dur.toFixed(1) : Math.round(c.dur)} s` : '';
export const describe = (id, c) => [secs(c), ...facts(id, c).slice(0, 3).map(f => f[1]), ...(c?.loop ? ['repeats'] : [])].filter(Boolean).join(', ');
export function apart(ids, clip) { const L = ids.map(id => facts(id, clip(id))), all = L.flat().map(f => f[1]), often = w => all.filter(x => x === w).length; return L.map((f, i) => { const own = f.map(x => x[1]).filter(x => often(x) <= Math.max(1, ids.length * .6)).sort((a, b) => often(a) - often(b)).slice(0, 2); return [secs(clip(ids[i])), ...own].join(', '); }); }
