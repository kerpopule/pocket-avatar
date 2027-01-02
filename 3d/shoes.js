import * as THREE from 'three';
export const SHOES = {
  court: { name: 'Leather sneaker', col: '#f1efe9', col2: '#2f5a46', sock: '#dedbd3', two: 'Heel tab' },
  runner: { name: 'Runner', col: '#d3d2cb', col2: '#5c6b7c', sock: '#dedbd3', two: 'Suede' },
  hightop: { name: 'Canvas high-top', col: '#26272a', col2: '#8f2f2b', sock: '#dedbd3', two: 'Stripe' },
  chelsea: { name: 'Chelsea boot', col: '#5a3a26', col2: '#2a221c', sock: '#3a3a3c', two: 'Elastic', boot: 1 },
  none: { name: 'Barefoot', col: '#f1efe9', col2: '#2f5a46', sock: 'none' },
};
const HEX = /^#[0-9a-f]{6}$/i, TA = { u8: Uint8Array, u16: Uint16Array, u32: Uint32Array };
export const shoesOf = s => { const k = Object.prototype.hasOwnProperty.call(SHOES, s?.k) ? s.k : 'court', g = SHOES[k], h = (v, d) => HEX.test(v) ? v : d; return { k, col: h(s?.col, g.col), col2: h(s?.col2, g.col2), sock: s?.sock === 'none' ? 'none' : h(s?.sock, g.sock) }; };
export function shoeMaterial(m, mask) {
  const u = m.userData.shoe = { shoeMask: { value: mask }, shoeA: { value: new THREE.Color(1, 1, 1) }, shoeB: { value: new THREE.Color(1, 1, 1) }, shoeBack: { value: 0 } }; m.roughness = 1; m.specularIntensity = .75;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float shoeBack; attribute float bow;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n if ( shoeBack > 0. ) { vec4 q = projectionMatrix * vec4( mvPosition.xy, mvPosition.z - shoeBack * ( 1. + 1.6 * smoothstep( .06, .1, position.y ) ), 1. ); gl_Position.z = q.z / q.w * gl_Position.w; if ( bow > .5 ) gl_Position = vec4( 0., 0., 2., 1. ); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D shoeMask; uniform vec3 shoeA, shoeB; vec3 shoeM;').replace('#include <map_fragment>', '#include <map_fragment>\n shoeM = texture2D( shoeMask, vMapUv ).rgb; diffuseColor.rgb *= max( vec3( 0. ), 1. - shoeM.r - shoeM.b ) + shoeM.r * shoeA + shoeM.b * shoeB;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp( shoeM.g, .05, 1. );'); };
  m.customProgramCacheKey = () => 'shoe'; return m;
}
export const dyeShoe = (m, c) => { const u = m.userData.shoe; if (u) { u.shoeA.value.set(c.col); u.shoeB.value.set(c.col2); } };

export function unpackShoes(j, buf) {
  const G = r => new TA[r[2]](buf, r[0], r[1]), { n, nr } = j, q = G(j.V), V0 = new Float32Array(n * 6), rv0 = G(j.rv), uv0 = G(j.uv), rv = new Uint16Array(nr * 2), uv = new Float32Array(nr * 4);
  for (let i = 0; i < n * 3; i++) { const x = j.lo[i % 3] + q[i] / 65535 * (j.hi[i % 3] - j.lo[i % 3]); V0[i] = x; V0[n * 3 + i] = i % 3 ? x : -x; } for (let i = 0; i < nr; i++) { rv[i] = rv0[i]; rv[nr + i] = rv0[i] + n; } for (let i = 0; i < nr * 2; i++) uv[i] = uv[nr * 2 + i] = uv0[i] / 65535;
  const lists = j.lv.map(r => { const a = G(r), o = new Uint16Array(a.length * 2); o.set(a); for (let i = 0, k = a.length; i < a.length; i += 3) { o[k++] = a[i] + nr; o[k++] = a[i + 2] + nr; o[k++] = a[i + 1] + nr; } return o; }); return { n: n * 2, nr: nr * 2, V0, rv, uv, lists, ji: G(j.ji), jw: G(j.jw), tie: G(j.tie), tw: G(j.tw), hide: G(j.hide), top: j.top };
}
function bowOf(u) {
  const up = Int32Array.from({ length: u.n }, (_, i) => i), of = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, T = u.lists[0], many = new Uint16Array(u.n), low = new Float32Array(u.n).fill(9);
  for (let i = 0; i < T.length; i += 3) { const a = of(u.rv[T[i]]); up[of(u.rv[T[i + 1]])] = a; up[of(u.rv[T[i + 2]])] = a; }
  for (let i = 0; i < u.n; i++) { const p = of(i); many[p]++; low[p] = Math.min(low[p], u.V0[i * 3 + 1]); }
  return Uint8Array.from(u.rv, v => { const p = of(v); return [30, 66, 102].includes(many[p]) || low[p] > u.top * .6 ? 1 : 0; });
}
export function shoePart(c, j, buf) {
  const u = unpackShoes(j, buf), B = c.parts[0], { n, nr } = u, h = n / 2, ji = new Uint8Array(n * 4), jw = new Uint8Array(n * 4), sIdx = new Uint32Array(n * 9), sW = new Float32Array(n * 9), other = c.bones.map((b, i) => b.endsWith('_l') ? c.ix[b.slice(0, -1) + 'r'] ?? i : i);
  for (let i = 0; i < h * 4; i++) { ji[i] = u.ji[i]; ji[h * 4 + i] = u.jw[i] ? other[u.ji[i]] : 0; jw[i] = jw[h * 4 + i] = u.jw[i]; }
  const W = i => { const k = i % h * 3, t = u.tw[k] + u.tw[k + 1] + u.tw[k + 2] || 1; return [u.tw[k] / t, u.tw[k + 1] / t, u.tw[k + 2] / t]; };
  for (let i = 0; i < n; i++) { const w = W(i); for (let q = 0; q < 3; q++) for (let e = 0; e < 3; e++) { sIdx[i * 9 + q * 3 + e] = B.bind.idx[u.tie[i * 3 + q] * 3 + e]; sW[i * 9 + q * 3 + e] = B.bind.w[u.tie[i * 3 + q] * 3 + e] * w[q]; } }
  const ex = {}; for (const m in B.ex) { const d = B.ex[m], at = new Map(); d.k.forEach((v, i) => at.set(v, i * 3)); const k = [], q = []; for (let i = 0; i < n; i++) { const w = W(i), o = [0, 0, 0]; for (let a = 0; a < 3; a++) { const z = at.get(u.tie[i * 3 + a]); if (z !== undefined) for (let e = 0; e < 3; e++) o[e] += d.q[z + e] * w[a]; } if (o[0] || o[1] || o[2]) { k.push(i); q.push(...o); } } if (k.length) ex[m] = { k: Uint32Array.from(k), q: Float32Array.from(q), s: d.s }; }
  const J = new Uint8Array(nr * 4), U = new Uint8Array(nr * 4); for (let i = 0; i < nr; i++) for (let e = 0; e < 4; e++) { J[i * 4 + e] = ji[u.rv[i] * 4 + e]; U[i * 4 + e] = jw[u.rv[i] * 4 + e]; }
  const g = a => [[0, a.length, 0]], idx = u.lists[0], hide = new Uint8Array(B.n); for (const i of u.hide) hide[i] = 1;
  return { name: j.name, mats: ['Outfit_' + j.name], n, nr, V0: u.V0, V: u.V0.slice(), rv: u.rv, uv: u.uv, idx, groups: g(idx), ti: Uint32Array.from(idx, i => u.rv[i]), ji, jw, J, W: U, ex, bind: null, skin: { base: B.bind.base, idx: sIdx, w: sW }, outfit: true, lift: 0, ...(/hightop/.test(j.name) ? { bow: bowOf(u) } : {}), shoe: { hide, top: u.top }, levels: [1, 2, 3, 4].map(l => ({ idx: u.lists[l], groups: g(u.lists[l]) })) };
}
export async function bakeShoe(get, c, px) {
  const f = `t/outfit_shoes_${c.k}`, two = await Promise.all(['', '_mask'].map(async s => { const b = await createImageBitmap(await get(f + s + '.jpg')), k = document.createElement('canvas'); k.width = k.height = Math.min(px, b.width); const g = k.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, k.width, k.height); b.close(); return [k, g, g.getImageData(0, 0, k.width, k.width)]; }));
  const [[C, g, A], [O, h, M]] = two, a = A.data, m = M.data, lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = Float32Array.from({ length: 256 }, (_, i) => lin(i)), srgb = new Uint8Array(4097).map((_, i) => { const v = i / 4096; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }), P = [c.col, c.col2].map(x => [1, 3, 5].map(i => L[parseInt(x.slice(i, i + 2), 16)]));
  for (let i = 0; i < a.length; i += 4) { const r = m[i] / 255, b = m[i + 2] / 255, o = Math.max(0, 1 - r - b); for (let e = 0; e < 3; e++) a[i + e] = srgb[Math.min(4096, L[a[i + e]] * (o + r * P[0][e] + b * P[1][e]) * 4096 | 0)]; m[i] = 255; m[i + 2] = 0; } g.putImageData(A, 0, 0); h.putImageData(M, 0, 0); return { color: C, orm: O };
}
