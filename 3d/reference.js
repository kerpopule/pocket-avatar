import { look, fit, isFace, spots, solve } from './photofit.js';
import { open, mapsOf, colours } from './photo.js';
import { qa, qm, qn, qr } from './rig.js';
import { bare, inLight, lit } from './facepaint.js';
import * as X from './sculpt.js';
const SIDE = 1280, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), range = n => Array.from({ length: n }, (_, i) => i), wait = ms => new Promise(r => setTimeout(r, ms));
const LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146], INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95], EYE = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]];
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109], NOSE = [98, 97, 2, 326, 327, 129, 358, 1, 4, 5, 64, 294, 48, 278];
const HAIRY = new Set([10, 338, 297, 332, 284, 251, 109, 67, 103, 54, 21, 389, 162, 127, 356, 104, 333, 69, 299, 68, 298]), JAW = new Set([58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288]), SMALL = new Set([...LIPS, ...EYE.flat(), ...NOSE]), SKIN = range(468).filter(k => !INNER.includes(k));
const FIRM = [33, 133, 362, 263, 168, 6, 197, 9, 151, 129, 358, 2, 234, 454, 61, 291, 152];
const mean = (P, L, e) => L.reduce((s, k) => s + P[k][e], 0) / L.length, wide = (a, b) => P => P[b][0] - P[a][0], tall = (a, b) => P => mean(P, [b].flat(), 1) - mean(P, [a].flat(), 1);
const SIZES = [
  ['Mouth, width', wide(61, 291), 'wider', 'narrower'], ['Upper lip, height', tall([0, 37, 267], [13, 82, 312]), 'fuller', 'thinner'], ['Lower lip, height', tall([14, 87, 317], [17, 84, 314]), 'fuller', 'thinner'],
  ['Mouth corners', P => mean(P, [13, 14], 1) - mean(P, [61, 291], 1), 'higher', 'lower'], ['Nose to lip', tall(2, 0), 'longer', 'shorter'],
  ['Between the eyes', wide(133, 362), 'wider', 'narrower'], ['Eyes, length', P => (P[133][0] - P[33][0] + P[263][0] - P[362][0]) / 2, 'longer', 'shorter'], ['Eyes, opening', tall([159, 386], [145, 374]), 'wider', 'narrower'],
  ['Outer corners of the eyes', P => mean(P, [133, 362], 1) - mean(P, [33, 263], 1), 'higher', 'lower'],
  ['Nose, width', wide(129, 358), 'wider', 'narrower'], ['Nose, length', tall(168, 2), 'longer', 'shorter'],
  ['Cheekbones, width', wide(234, 454), 'wider', 'narrower'], ['Jaw, width', wide(172, 397), 'wider', 'narrower'], ['Chin, width', wide(148, 377), 'wider', 'narrower'],
  ['Mouth to chin', tall(17, 152), 'longer', 'shorter'], ['Eyes to chin', tall([33, 133, 362, 263], 152), 'longer', 'shorter']];
const DETAILS = ['mouth_corner_out', 'mouth_corner_height', 'lip_upper_middle', 'lip_upper_side', 'lip_lower_middle', 'lip_lower_side', 'philtrum', 'cupid_bow', 'nose_base', 'nose_tip_height', 'nose_tip_width', 'nostril_out', 'nostril_height', 'nose_root_width', 'nose_bridge_width',
  'lid_upper_height', 'lid_lower_height', 'eye_inner_in', 'eye_inner_height', 'eye_outer_out', 'eye_outer_height', 'cheekbone_out', 'cheek_hollow', 'jaw_angle_out', 'jaw_angle_height', 'jaw_line', 'lower_face', 'chin_width', 'chin_drop', 'temple', 'forehead_corner'];
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, byte = v => Math.round(255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055, 0, 1)), hex = c => '#' + c.map(v => byte(v).toString(16).padStart(2, '0')).join(''), light = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16))), two = v => Math.round(v * 100) / 100;

const lab = ([r, g, b]) => { const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
function lay(A, B) {
  const n = A.length, mid = q => [0, 1].map(e => q.reduce((s, v) => s + v[e], 0) / n), a = mid(A), b = mid(B); let c = 0, s = 0, l = 0;
  A.forEach((q, i) => { const x = q[0] - a[0], y = q[1] - a[1], u = B[i][0] - b[0], v = B[i][1] - b[1]; c += x * u + y * v; s += x * v - y * u; l += x * x + y * y; }); c /= l; s /= l;
  return { c, s, x: b[0] - c * a[0] + s * a[1], y: b[1] - s * a[0] - c * a[1] };
}
const along = (T, q) => [T.c * q[0] - T.s * q[1] + T.x, T.s * q[0] + T.c * q[1] + T.y], roll = P => Math.atan2(P[263][1] - P[33][1], P[263][0] - P[33][0]);

function tints(cv, P) {
  const g = cv.getContext('2d', { willReadFrequently: true }), size = Math.hypot(P[10][0] - P[152][0], P[10][1] - P[152][1]);
  const at = (L, r) => { const o = [[], [], []], q = Math.max(1, Math.round(size * r)); for (const k of L) { const x = clamp(Math.round(mean(P, k, 0)) - q, 0, cv.width - 1), y = clamp(Math.round(mean(P, k, 1)) - q, 0, cv.height - 1), d = g.getImageData(x, y, 2 * q + 1, 2 * q + 1).data; for (let i = 0; i < d.length; i += 4) for (let e = 0; e < 3; e++) o[e].push(d[i + e]); } return o.map(v => lin(v.sort((a, b) => a - b)[v.length >> 1])); };
  return { skin: at([[50], [280], [205], [425], [101], [330]], .025), lips: at([[37, 82], [267, 312], [17, 14], [84, 87], [314, 317]], .009) };
}
function irises(cv, P) {
  const g = cv.getContext('2d', { willReadFrequently: true }), all = [];
  for (const [c, e] of [[468, 0], [473, 1]]) { if (!P[c]) continue; const L = EYE[e].map(k => P[k]), up = mean(P, EYE[e], 1), r = [1, 2, 3, 4].reduce((s, i) => s + Math.hypot(P[c + i][0] - P[c][0], P[c + i][1] - P[c][1]) / 4, 0); if (r < 4) continue; const x0 = Math.floor(P[c][0] - r), y0 = Math.floor(P[c][1] - r), n = Math.ceil(2 * r) + 1, d = g.getImageData(x0, y0, n, n).data;
    const inside = (x, y) => { let q = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if (L[i][1] > y !== L[j][1] > y && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) q = !q; return q; };
    for (let i = 0; i < n * n; i++) { const x = x0 + i % n, y = y0 + (i / n | 0), h = Math.hypot(x - P[c][0], y - P[c][1]) / r; if (h > .45 && h < .85 && y > up - r * .1 && inside(x, y - r * .12) && inside(x, y + r * .12)) all.push([0, 1, 2].map(k => lin(d[i * 4 + k]))); } }
  return all.length > 20 ? lab([0, 1, 2].map(k => all.map(v => v[k]).sort((a, b) => a - b)[all.length >> 1])) : null;
}
const EYES = { darkbrown: [10, 9, 11.5], brown: [23.5, 14, 25.5], hazel: [43.5, 5, 36], green: [49, -.6, 26], blue: [53, 0, 2], grey: [55.5, 2.7, 8] };
const eyeOf = c => c && Object.entries(EYES).map(([k, v]) => [k, Math.hypot((v[0] - c[0]) * .6, v[1] - c[1], v[2] - c[2])]).sort((a, b) => a[1] - b[1])[0][0];
const BROW_AT = [.05, .3, .55, .8, 1.05];
function brows(cv, P, mm) {
  const W = cv.width, H = cv.height, D = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, a = roll(P), c = Math.cos(a), s = Math.sin(a), at = (x, y) => { const i = (Math.round(clamp(y, 0, H - 1)) * W + Math.round(clamp(x, 0, W - 1))) * 4; return .2126 * lin(D[i]) + .7152 * lin(D[i + 1]) + .0722 * lin(D[i + 2]); }, sides = [];
  for (const [i, o] of [[133, 33], [362, 263]]) {
    const E = Math.hypot(P[o][0] - P[i][0], P[o][1] - P[i][1]), L = [];
    for (const t of BROW_AT) {
      const x = P[i][0] + (P[o][0] - P[i][0]) * t, y = P[i][1] + (P[o][1] - P[i][1]) * t, V = []; for (let h = .3 * E; h < 1.25 * E; h += E / 60) { let v = 0; for (let j = -3; j <= 3; j++) v += at(x + s * h + c * j * E / 50, y - c * h + s * j * E / 50) / 7; V.push([h, v]); }
      const skin = V.map(v => v[1]).sort((p, q) => p - q)[V.length * .8 | 0], dark = V.map(v => clamp(1 - v[1] / skin, 0, 1)), most = Math.max(...dark); let m = dark.length - 1; while (m > 0 && dark[m] > .3 * most) m--; while (m > 0 && dark[m] < .5 * most) m--; while (m > 0 && dark[m - 1] >= dark[m]) m--; if (most < .12 || V[m][0] < .4 * E) { L.push(null); continue; }
      let lo = m, hi = m; while (lo > 0 && dark[lo - 1] > dark[m] / 2) lo--; while (hi < dark.length - 1 && dark[hi + 1] > dark[m] / 2) hi++; L.push([(V[lo][0] + V[hi][0]) / 2 * mm, (V[hi][0] - V[lo][0]) / 2 * mm, dark[m]]);
    } sides.push(L);
  }
  return range(5).map(k => { const q = sides.map(L => L[k]).filter(Boolean); return q.length ? [0, 1, 2].map(e => q.reduce((t, v) => t + v[e], 0) / q.length) : null; });
}

const EDGE = [93, 132, 58, 172, 136, 150, 323, 361, 288, 397, 365, 379];
function outline(cv, P) {
  const W = cv.width, H = cv.height, D = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, size = Math.hypot(P[454][0] - P[234][0], P[454][1] - P[234][1]), n = 40, at = (x, y) => { const i = (Math.round(clamp(y, 0, H - 1)) * W + Math.round(clamp(x, 0, W - 1))) * 4; return [D[i], D[i + 1], D[i + 2]]; }, out = new Map();
  for (const L of [EDGE.slice(0, 6), EDGE.slice(6)]) {
    const rows = L.map(k => {
      const j = OVAL.indexOf(k), a = P[OVAL[j - 1]], b = P[OVAL[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [-t[1], t[0]]; if (o[0] * (P[k][0] - P[1][0]) + o[1] * (P[k][1] - P[1][1]) < 0) { o[0] *= -1; o[1] *= -1; }
      const V = range(n + 4).map(i => { const d = ((i - 2) / n * .15 - .04) * size, s = [0, 0, 0]; for (let q = -2; q <= 2; q++) at(P[k][0] + o[0] * d + t[0] * q * size * .008, P[k][1] + o[1] * d + t[1] * q * size * .008).forEach((v, e) => { s[e] += v / 5; }); return { d, s }; });
      return { k, o, d: range(n).map(i => V[i + 2].d), g: range(n).map(i => Math.min(90, Math.hypot(...V[i + 4].s.map((v, e) => v - V[i].s[e]))) / 90) };
    });
    let best = rows[0].g.slice(); const from = []; for (let r = 1; r < rows.length; r++) { const now = [], w = []; for (let i = 0; i < n; i++) { let m = -9, q = 0; for (let j = 0; j < n; j++) { const v = best[j] - ((i - j) / n * 5) ** 2; if (v > m) { m = v; q = j; } } now.push(m + rows[r].g[i]); w.push(q); } best = now; from.push(w); }
    let i = best.indexOf(Math.max(...best)); for (let r = rows.length - 1; r >= 0; r--) { const { k, o, d, g } = rows[r]; out.set(k, g[i] > .25 ? [P[k][0] + o[0] * d[i], P[k][1] + o[1] * d[i]] : null); if (r) i = from[r - 1][i]; }
  } return out;
}

export function makeReference(app, S) {
  const R = { pic: null, last: null, over: false, k: .5 }, st = app.st, C = () => app.C, el = app.el; let card = null, cover = null, frame = 0;

  R.take = async (src, say = () => { }) => {
    let im = src; if (typeof src === 'string') { if (!/^(data|blob):/.test(src) && new URL(src, location.href).origin !== location.origin) throw Error('Give the picture itself, as a file or a data address. Other websites are not opened.'); src = await (await fetch(src)).blob(); }
    if (src instanceof Blob) { const u = URL.createObjectURL(src); im = new Image(); try { await new Promise((yes, no) => { im.onload = yes; im.onerror = () => no(Error('This file could not be opened as a picture. JPG, PNG and WebP work.')); im.src = u; }); } finally { setTimeout(() => URL.revokeObjectURL(u), 1e3); } }
    const w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, k = Math.min(1, SIDE / Math.max(w0, h0)), W = Math.max(2, Math.round(w0 * k)), H = Math.max(2, Math.round(h0 * k)), cv = el('canvas', { width: W, height: H }); cv.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, W, H);
    say('Loading the face reader'); const [{ ask }, maps] = await Promise.all([open(u => app.load(u, q => say(`Loading the face reader, ${q.text}`))), mapsOf(app.load)]); say('Looking for the face'); await wait(30);
    const seen = await look(ask, cv, W, H); if (!seen) throw Error('No face was found. Take a picture that shows the whole face from the front.'); if (seen.size < 70) throw Error('The face is too small in this picture. Take one from closer.');
    const f = fit(C(), maps, seen, W, H, st.s, { real: false }); if (Math.abs(f.yaw) > 42) throw Error('This face looks to the side. Take a picture from the front.');
    const [a, b, c, d] = seen.box; R.forget();
    R.pic = { turns: 0, cv, W, H, seen, ask, maps, yaw: f.yaw, pitch: f.pitch, cam: { ...f.cam, F: f.f * Math.max(W, H), W, H }, mood: f.mood, sex: st.sex, P: seen.p.map(q => [q[0] * W, q[1] * H]), win: { x: (a + c) / 2 * W, y: (b + d) / 2 * H, r: Math.max((c - a) * W, (d - b) * H) * .9 }, col: colours(cv.getContext('2d'), seen, W, H, app.palette()) }; R.pic.eye = eyeOf(irises(cv, R.pic.P));
    show(); return notes();
  };
  const notes = () => {
    const p = R.pic, L = [], on = n => Math.max(p.mood[n + 'Left'] || 0, p.mood[n + 'Right'] || 0, p.mood[n] || 0); if (p.seen.faces > 1) L.push('There are several faces in the picture, so the largest one is used.'); if (Math.abs(p.yaw) > 15) L.push(`The face is turned by ${Math.round(Math.abs(p.yaw))} degrees, so widths are partly a guess.`);
    if (on('mouthSmile') > .25) L.push('The person in the picture smiles, so the mouth is wider there than at rest.'); if (on('jawOpen') > .2) L.push('The mouth is open in the picture.'); if (p.seen.size < 200) L.push('The face is small in this picture. One from closer gives better measures.'); return L;
  };
  R.forget = () => { R.pic = R.last = null; card?.remove(); cover?.remove(); card = cover = null; cancelAnimationFrame(frame); frame = 0; };

  const N = 640, inWin = k => { const { P, win } = R.pic; return [(P[k][0] - win.x + win.r) * N / 2 / win.r, (P[k][1] - win.y + win.r) * N / 2 / win.r]; };
  function show() {
    const { cv, win: { x, y, r } } = R.pic, cut = el('canvas', { width: N, height: N }); cut.getContext('2d').drawImage(cv, x - r, y - r, 2 * r, 2 * r, 0, 0, N, N); cut.ariaLabel = 'The reference picture'; card = el('div', { id: 'ref', className: 'beside' }, cut); app.stage.append(card);
    cover = el('canvas', { id: 'over', width: N, height: N, hidden: true }); const g = cover.getContext('2d'), L = OVAL.map(inWin), mid = [0, 1].map(e => L.reduce((s, q) => s + q[e], 0) / L.length); g.filter = 'blur(9px)'; g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q.map((v, e) => mid[e] + (v - mid[e]) * 1.06))); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.drawImage(cut, 0, 0); app.stage.append(cover); R.lay(R.over);
  }
  const step = () => { frame = 0; if (!R.over || !cover || !C()) return; const T = lay(FIRM.map(inWin), app.onScreen(FIRM, R.pic.maps[C().sex])); cover.style.transform = `matrix(${T.c},${T.s},${-T.s},${T.c},${T.x},${T.y})`; frame = requestAnimationFrame(step); };
  R.lay = on => { R.over = on; if (!cover) return; cover.hidden = !on; cover.style.opacity = R.k; if (on && !frame) step(); };
  R.strength = k => { R.k = k; if (cover) cover.style.opacity = k; };
  R.away = on => { if (card) card.hidden = on; if (cover) cover.hidden = on || !R.over; if (on) { cancelAnimationFrame(frame); frame = 0; } if (!on && R.over && !frame) step(); };

  async function draw(hair) {
    const { win, cam, ask } = R.pic, w = { ...win, r: win.r * 1.1 }, cv = await app.portrait(cam, w, hair), n = cv.width, seen = await look(ask, cv, n, n); if (!seen) throw Error('The face of the person could not be read. Take off what covers it and try again.');
    return { cv, win: w, own: seen.p.map(q => [q[0] * n, q[1] * n]), P: seen.p.map(q => [w.x - w.r + q[0] * 2 * w.r, w.y - w.r + q[1] * 2 * w.r]) };
  }
  R.compare = async () => {
    let r = await once();
    for (; R.pic.turns < 2; R.pic.turns++) { if (turn(r.tilt.map(v => v / 2) ) < .5) R.pic.turns = 2; r = await once(); } return R.last = r;
  };
  const turn = ([up, side]) => { const p = R.pic; p.cam.Q = qn(qm(qm(qa([1, 0, 0], clamp(up, -.2, .2)), qa([0, 1, 0], clamp(side, -.2, .2))), p.cam.Q)); const z = qr(p.cam.Q, [0, 0, 1]); p.yaw = Math.atan2(z[0], z[2]) * 57.3; p.pitch = -Math.asin(clamp(z[1], -1, 1)) * 57.3; return Math.hypot(up, side) * 57.3; };
  async function once() {
    const p = R.pic; if (!p) throw Error('There is no reference picture yet.'); if (p.sex !== st.sex) throw Error('The picture was measured on the other body. Choose it again.');
    const n = await draw(false ), mm = -p.cam.T[2] / p.cam.F * 1000, T = lay(SKIN.map(k => p.P[k]), SKIN.map(k => n.P[k])), a = -roll(n.P), up = q => [(q[0] * Math.cos(a) - q[1] * Math.sin(a)) * mm, (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * mm], ours = n.P.map(up), ref = p.P.map(q => up(along(T, q))), e0 = outline(n.cv, n.own), e1 = p.edge ??= outline(p.cv, p.P);
    for (const k of EDGE) if (e0.get(k) && e1.get(k)) { const [x, y] = e0.get(k), z = 2 * n.win.r / n.cv.width; n.P[k] = [n.win.x - n.win.r + x * z, n.win.y - n.win.r + y * z]; ours[k] = up(n.P[k]); ref[k] = up(along(T, e1.get(k))); }
    const differences = SIZES.map(([name, f, more, less]) => { const v = f(ours), w = f(ref), d = Math.round((v - w) * 10) / 10; return { name, mm: d, person: Math.round(v * 10) / 10, picture: Math.round(w * 10) / 10, says: Math.abs(d) < .6 ? 'fits' : `${Math.abs(d).toFixed(1)} mm ${d > 0 ? more : less}` }; });
    const c0 = tints(n.cv, n.own), c1 = tints(p.cv, p.P), b0 = brows(n.cv, n.own, mm * 2 * n.win.r / n.cv.width), b1 = brows(p.cv, p.P, mm * Math.hypot(T.c, T.s));
    const { tilt, ...found } = shape(ours, ref); return { tilt, differences, mean: two(SKIN.reduce((s, k) => s + Math.hypot(ours[k][0] - ref[k][0], ours[k][1] - ref[k][1]), 0) / SKIN.length), colours: { skin: { person: hex(c0.skin), picture: hex(c1.skin) }, lips: { person: hex(c0.lips), picture: hex(c1.lips) } },
      script: { ...found, paint: paint(c0, c1, b0, b1) }, look: { tone: p.col.tone, ...(p.col.hair ? { hairCol: p.col.hair } : {}), ...(p.eye ? { eye: p.eye } : {}) }, notes: notes(), n };
  };
  function shape(ours, ref) {
    const c = C(), s = S(), map = R.pic.maps[c.sex], Q = R.pic.cam.Q, shut = P => mean(P, [14], 1) - mean(P, [13], 1) < 1.5, use = [...SKIN.filter(k => map.sd[k] < 900), ...(shut(ours) && shut(ref) ? INNER : [])], now = st.sculpt?.c || {}, D = [], flat = v => { const r = qr(Q, v); return [r[0] * 1000, -r[1] * 1000, r[2] * 1000]; }, pick = (V, of) => use.map(k => [0, 1, 2].map(e => { let v = 0; for (let i = 0; i < 3; i++) v += map.w[k][i] * V[(of ? of[map.t[k][i]] : map.t[k][i]) * 3 + e]; return v; }));
    for (const id of DETAILS) { const f = X.field(s, id, 'l'), g = X.CONTROLS[id].pair ? X.field(s, id, 'r') : null, v = now[id] || 0; D.push({ id, kind: 'detail', now: Array.isArray(v) ? (v[0] + v[1]) / 2 : v, lo: -1, hi: 1, pay: /^(cheek|jaw|temple|lower_face)/.test(id) ? 3 : 1.3 , d: pick(X.skinOf(s, g ? f.map((v, i) => v + g[i]) : f), s.of[0]).map(flat) }); }
    for (const id of new Set(c.body.map(n => n.replace(/_(Plus|Minus)$/, '')).filter(isFace))) { const v = st.s[id] || 0, less = c.body.includes(id + '_Minus'), k = v < 0 ? -1 : 1, n = id + (v < 0 ? '_Minus' : '_Plus'); if (!c.body.includes(n)) continue; const o = spots(c, map, { [n]: 1 }); D.push({ id, kind: 'sliders', now: v, lo: less ? -1.1 : 0, hi: 1.1, pay: 1, d: use.map(q => flat([o[q * 3] * k, o[q * 3 + 1] * k, o[q * 3 + 2] * k])) }); }
    const V = pick(c.parts[0].V), mid = [0, 1, 2].map(e => V.reduce((t, v) => t + v[e], 0) / V.length), P = V.map(v => qr(Q, v.map((x, e) => x - mid[e]))), free = [() => [1, 0, 0], () => [0, 1, 0], v => [v[0] * 10, -v[1] * 10, 0], v => [v[1] * 10, v[0] * 10, 0], v => [v[2] * 10, 0, 0], v => [0, v[2] * 10, 0]].map(f => P.map(f));
    const M = D.length, K = M + free.length, col = [...D.map(o => o.d), ...free], W = use.map(k => SMALL.has(k) || INNER.includes(k) ? 2.2 : HAIRY.has(k) ? .15 : EDGE.includes(k) ? 3 / (1 + (Math.hypot(ref[k][0] - ours[k][0], ref[k][1] - ours[k][1]) / 5) ** 2) : JAW.has(k) ? 1 : .7), left = use.map(k => [ref[k][0] - ours[k][0], ref[k][1] - ours[k][1], 0 ]), dot = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += W[i] * (a[i][0] * b[i][0] + a[i][1] * b[i][1] + .3 * a[i][2] * b[i][2]); return t; }, A = new Float64Array(K * K), y = new Float64Array(K);
    for (let i = 0; i < K; i++) { y[i] = dot(col[i], left); for (let j = 0; j <= i; j++) A[i * K + j] = A[j * K + i] = dot(col[i], col[j]); } D.forEach((o, j) => { const l = 8 * o.pay ** 2; A[j * (K + 1)] += l; y[j] -= l * o.now * .2; }); for (let j = M; j < K; j++) A[j * (K + 1)] += [1e-3, 1e-3, 1e-3, 1e-3, 2, 60][j - M];
    const held = new Map(); let x = null; for (let t = 0; t < 6; t++) { const B = A.slice(), g = y.slice(); for (const [j, v] of held) for (let i = 0; i < K; i++) g[i] -= A[i * K + j] * v; for (const [j, v] of held) { for (let i = 0; i < K; i++) B[i * K + j] = B[j * K + i] = 0; B[j * (K + 1)] = 1; g[j] = v; } x = solve(B, g, K); if (!x) return { tilt: [0, 0] }; let more = false; D.forEach((o, j) => { const v = clamp(o.now + x[j], o.lo, o.hi) - o.now; if (!held.has(j) && Math.abs(v - x[j]) > 1e-6) { held.set(j, v); more = true; } }); if (!more) break; }
    const out = { detail: {}, sliders: {} }; D.forEach((o, j) => { const v = two(o.now + x[j]); if (Math.abs(v - o.now) > .03) out[o.kind][o.id] = v; }); return { ...out, tilt: [x[M + 5] * .01, x[M + 4] * .01] };
  }
  function paint(ours, pic, b0, b1) {
    const q = st.paint || {}, out = {}, far = (a, b) => Math.max(...a.map((v, e) => Math.abs(Math.log((v + .01) / (b[e] + .01))))), skin = bare(st.sex, ...app.skinNow()), fix = (own, a, b) => hex(lit(own.map((v, e) => clamp(v * clamp((b[e] + .004) / (a[e] + .004), .25, 4) ** 1.15 , .002, .95))).map(v => clamp(v, .001, 1))), one = v => two(clamp(v, -1, 1));
    if (far(ours.skin, pic.skin) > .06) out.skin = fix(skin, ours.skin, pic.skin); if (far(ours.lips, pic.lips) > .08) { out.lip_color = q.lip_color ? fix(inLight(light(q.lip_color)), ours.lips, pic.lips) : fix(skin, ours.skin, pic.lips) ; if (!q.lip_strength) out.lip_strength = .9; }
    const both = range(5).filter(k => b0[k] && b1[k]); if (both.length < 3) return out;
    const T = [.05, .3, .5, .72, .93], F = [() => 5, t => 5.5 * (t - .35), t => 4.2 * (Math.exp(-(((t - .66) / .3) ** 2)) - .45)], A = new Float64Array(9), g = new Float64Array(3); for (const k of both) F.forEach((f, i) => { g[i] += f(T[k]) * (b1[k][0] - b0[k][0]); F.forEach((h, j) => { A[i * 3 + j] += f(T[k]) * h(T[k]); }); }); for (let i = 0; i < 3; i++) A[i * 4] += 22;
    const x = solve(A, g, 3); ['brow_up', 'brow_tilt', 'brow_arch_hair'].forEach((id, i) => { if (Math.abs(x[i]) > .08) out[id] = one((q[id] || 0) + x[i]); });
    const m = (L, e) => both.reduce((t, k) => t + L[k][e], 0) / both.length, thick = m(b1, 1) / m(b0, 1) - 1, dark = m(b1, 2) - m(b0, 2); if (Math.abs(thick) > .1) out.brow_thick = one((q.brow_thick || 0) + thick / .85); if (Math.abs(dark) > .05) out.brow_dense = one((q.brow_dense || 0) + dark * 2); return out;
  }
  R.sheet = async (h = 520) => {
    const p = R.pic; if (!p) throw Error('There is no reference picture yet.'); const { n } = await R.compare(), own = await app.portrait(p.cam, n.win), out = el('canvas', { width: h * 4, height: h }), g = out.getContext('2d'), { x, y, r } = n.win, z = h / 2 / r, T = lay(FIRM.map(k => p.P[k]), FIRM.map(k => n.P[k])), ours = i => g.drawImage(own, i * h, 0, h, h);
    const pic = i => { g.save(); g.beginPath(); g.rect(i * h, 0, h, h); g.clip(); g.translate(i * h, 0); g.scale(z, z); g.translate(r - x, r - y); g.transform(T.c, T.s, -T.s, T.c, T.x, T.y); g.drawImage(p.cv, 0, 0); g.restore(); };
    pic(0); ours(1); ours(2); g.globalAlpha = .5; pic(2); g.globalAlpha = 1; ours(3); g.lineWidth = Math.max(1.2, h / 300); for (const [c, P] of [['#ff5a2c', p.P.map((q, k) => along(T, p.edge.get(k) || q))], ['#2f9dff', n.P]]) { g.strokeStyle = c; for (const L of [LIPS, ...EYE, OVAL]) { g.beginPath(); L.forEach((k, i) => g[i ? 'lineTo' : 'moveTo'](3 * h + (P[k][0] - x + r) * z, (P[k][1] - y + r) * z)); g.closePath(); g.stroke(); } }
    g.font = `600 ${Math.round(h / 26)}px sans-serif`; ['Picture', 'Person', 'Both', 'Orange: picture, blue: person'].forEach((t, i) => { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(i * h + 6, 6, g.measureText(t).width + 14, h / 17); g.fillStyle = '#fff'; g.fillText(t, i * h + 13, 6 + h / 23); }); return out;
  };
  return R;
}
