import * as THREE from 'three';
export const BOXES = [
  [-3.2, -4, 1.6, 1.2, .25], [-3.2, -5.2, 1.6, 1.2, .5], [-3.2, -6.4, 1.6, 1.2, .75], [-3.2, -8.4, 3.2, 2.8, 1], [3, -3.6, 1.2, 1.2, .4], [4.6, -5, 1.2, 1.2, .6], [3, -6.6, 1.2, 1.2, .8], [.6, -9.6, 1.6, 1.6, .6], [0, 6, 7, .4, .5], [7.4, 1.5, .5, 4, 1.4], [-8, 2.4, 2, 2, .3], [-10.6, 2.4, 2, 2, .6], [-9, 8, 1.4, 1.4, .9], [-6.4, 9, 1.4, 1.4, .9], [9.5, 8.5, 3, 1.2, .45], [9.5, 9.7, 3, 1.2, .9], [10.6, -8, 1.2, 5, 1],
].map(([x, z, w, d, h]) => ({ x, z, w, d, h })), MARKS = [[0, -13, 1.5], [-3, -11.6, 2.2], [3.2, -11, 1.3], [7.5, -10, 1.7], [-9, -8, 1.5], [12, -2, 1.5], [-12.6, 5, 1.6], [0, 12.6, 1.5], [6, 12, 1.9]], ROOM = 15, WALL = 3, DISC = .36;
export const SUN = (v => v.map(x => x / Math.hypot(...v)))([-.68, .8, .5]);
export const INK = '#d8431c';

export const MAP = [1024, 1536], EDGE = 1;
export const CHARTS = (() => {
  const L = [{ kind: 0, o: [-ROOM, 0, ROOM], a: [2 * ROOM, 0, 0], b: [0, 0, -2 * ROOM], n: [0, 1, 0], px: 1024 / (2 * ROOM) }], R = ROOM, H = WALL;
  for (const [o, a, n] of [[[-R, 0, -R], [2 * R, 0, 0], [0, 0, 1]], [[R, 0, R], [-2 * R, 0, 0], [0, 0, -1]], [[-R, 0, R], [0, 0, -2 * R], [1, 0, 0]], [[R, 0, -R], [0, 0, 2 * R], [-1, 0, 0]]]) L.push({ kind: 1, o, a, b: [0, H, 0], n, px: 17 });
  for (const { x, z, w, d, h } of BOXES) { const l = x - w / 2, r = x + w / 2, k = z - d / 2, f = z + d / 2, px = 38, s = { kind: 2, b: [0, h, 0], px, high: h };
    L.push({ kind: 3, o: [l, h, f], a: [w, 0, 0], b: [0, 0, -d], n: [0, 1, 0], px, high: h }, { ...s, o: [l, 0, f], a: [w, 0, 0], n: [0, 0, 1] }, { ...s, o: [r, 0, k], a: [-w, 0, 0], n: [0, 0, -1] }, { ...s, o: [r, 0, f], a: [0, 0, -d], n: [1, 0, 0] }, { ...s, o: [l, 0, k], a: [0, 0, d], n: [-1, 0, 0] }); }
  for (const c of L) { c.wide = Math.hypot(...c.a); c.tall = Math.hypot(...c.b); c.w = Math.min(MAP[0], Math.ceil(c.wide * c.px) + 2 * EDGE); c.h = Math.ceil(c.tall * c.px) + 2 * EDGE; }
  let x = 0, y = 0, row = 0; for (const c of [L[0], ...L.slice(1).sort((p, q) => q.h - p.h)]) { if (x + c.w > MAP[0]) { x = 0; y += row; row = 0; } c.x = x; c.y = y; x += c.w; row = Math.max(row, c.h); } if (y + row > MAP[1]) throw new Error('place.jpg is too small: ' + (y + row)); return L;
})();

const drawn = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); f(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function skin(list) {
  const P = [], N = [], U = [], Q = [], I = []; for (const c of list) { const n = P.length / 3; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(...c.o.map((x, i) => x + c.a[i] * s + c.b[i] * t)); N.push(...c.n); U.push((c.x + EDGE + s * (c.w - 2 * EDGE)) / MAP[0], 1 - (c.y + EDGE + t * (c.h - 2 * EDGE)) / MAP[1]); Q.push(s * c.wide, t * c.tall, c.wide, c.tall, c.kind); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(), q = new THREE.InterleavedBuffer(new Float32Array(Q), 5); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('at', new THREE.InterleavedBufferAttribute(q, 4, 0)); g.setAttribute('kind', new THREE.InterleavedBufferAttribute(q, 1, 4)); g.setIndex(I); return g;
}
const SURFACE = `
  vec3 base; float n1 = blot( vPlace.xz * .55 + vPlace.y * 1.7 ), n2 = blot( vPlace.xz * 3.1 + vPlace.y * 5.3 + 7. ), n3 = blot( vPlace.xz * 23. + vPlace.y * 31. + vAt.xy * 3. ), near = exp( - vDeep * .16 );
  vec2 e = min( vAt.xy, vAt.zw - vAt.xy ); float rim = min( e.x, e.y ), px = fwidth( vAt.x ) + fwidth( vAt.y );
  if ( vKind < .5 ) { 
    vec2 s = abs( fract( vPlace.xz / 3. + .5 ) - .5 ) * 3., m = abs( fract( vPlace.xz + .5 ) - .5 ); vec2 id = floor( vPlace.xz / 3. ); vec2 f = fwidth( vPlace.xz );
    base = vec3( .47, .455, .43 ) * ( .93 + .14 * fract( sin( dot( id, vec2( 12.98, 78.23 ) ) ) * 43758.5 ) ) * ( .86 + .2 * n1 + .1 * n2 + .1 * ( n3 - .5 ) * near );
    vec2 j = 1. - smoothstep( vec2( .008 ), vec2( .014 ) + f, s ); base *= 1. - .5 * max( j.x, j.y ) * min( 1., .03 / max( max( f.x, f.y ), .001 ) );
    vec2 k = 1. - smoothstep( vec2( .004 ), vec2( .008 ) + f, m ); float cross = max( k.x * step( m.y, .09 ), k.y * step( m.x, .09 ) ); base = mix( base, vec3( .8, .78, .74 ), cross * .5 * near );
    float r = length( vPlace.xz ), w = fwidth( r ), ring = smoothstep( .03 + w, .03, abs( r - 2.5 ) ); base = mix( base, vec3( .68, .13, .04 ), ring * ( .62 + .3 * n2 ) );
  } else if ( vKind < 1.5 ) { 
    float g = abs( fract( vAt.y + .5 ) - .5 ), f = fwidth( vAt.y ), v = abs( fract( vAt.x / 3. + .5 ) - .5 ) * 3.; base = vec3( .66, .635, .59 ) * ( .9 + .13 * n1 + .06 * n2 ); base *= 1. - .3 * ( 1. - smoothstep( .008, .016 + f, g ) ) * step( .3, vAt.y ) * step( vAt.y, 2.7 ); base *= 1. - .28 * ( 1. - smoothstep( .006, .012 + fwidth( vAt.x ), v ) );
    base = mix( base, vec3( .33, .33, .32 ), smoothstep( .3 + f, .3, vAt.y ) * .75 );
  } else { base = vec3( .78, .755, .71 ) * ( .93 + .08 * n1 + .05 * n2 + .04 * ( n3 - .5 ) * near ); float lip = vKind < 2.5 ? vAt.w - vAt.y : rim; base = mix( base, vec3( .7, .115, .035 ), smoothstep( .05 + px, .05, lip ) * ( .88 + .12 * n2 ) ); base *= 1. + .22 * smoothstep( .012 + px, .0, rim ) * min( 1., .012 / px ); }
  vec3 lay = texture2D( bake, vMap ).rgb; lay *= lay; float sun = lay.r;
  vec3 d = vPlace - who.xyz; float under = 1. / ( 1. + dot( d.xz, d.xz ) * 9. + max( 0., d.y * d.y - .0025 ) * 14. ) * who.w; 
  #if NUM_DIR_LIGHT_SHADOWS > 0
  if ( facing > 0. && receiveShadow ) sun = min( sun, getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) );
  #else 
  sun *= 1. - .55 * under;
  #endif
  vec3 lit = base * ( sunny * sun * facing + ( heaven * lay.g + warm * lay.b * 2. ) * ( 1. - .55 * under ) ); float haze = 1. - exp( - max( 0., vDeep - 6. ) * .011 ); gl_FragColor = vec4( mix( lit, air, haze ), 1. );`;
function surface(U) {
  const m = new THREE.ShadowMaterial({ transparent: false }); m.shadowSide = THREE.BackSide; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec4 at; attribute float kind; varying vec4 vAt; varying float vKind, vDeep, facing; varying vec2 vMap; varying vec3 vPlace; uniform vec3 toSun; void main() { vAt = at; vKind = kind; vMap = uv; vPlace = position; facing = max( 0., dot( normal, toSun ) );').replace('#include <fog_vertex>', '#include <fog_vertex>\n vDeep = - mvPosition.z;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec4 vAt; varying float vKind, vDeep, facing; varying vec2 vMap; varying vec3 vPlace; uniform sampler2D bake; uniform vec3 sunny, heaven, warm, air; uniform vec4 who; float dot1( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); } float blot( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3. - 2. * f ); return mix( mix( dot1( i ), dot1( i + vec2( 1, 0 ) ), f.x ), mix( dot1( i + vec2( 0, 1 ) ), dot1( i + 1. ), f.x ), f.y ); }\nvoid main() {`).replace(/gl_FragColor = vec4\( color, opacity[^;]*;/, SURFACE);
  }; m.customProgramCacheKey = () => 'yard'; return m;
}
const SKY = `float dot1( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); } float blot( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3. - 2. * f ); return mix( mix( dot1( i ), dot1( i + vec2( 1, 0 ) ), f.x ), mix( dot1( i + vec2( 0, 1 ) ), dot1( i + 1. ), f.x ), f.y ); } float cloud( vec2 p ) { float s = 0., a = .5; for ( int i = 0; i < 5; i ++ ) { s += a * blot( p ); p = p * 2.03 + 17.; a *= .5; } return s; }
  vec3 heavenAt( vec3 d ) { float u = max( d.y, 0. ); vec3 c = mix( vec3( .80, .80, .76 ), vec3( .27, .45, .68 ), 1. - exp( - u * 3.4 ) ); float s = max( 0., dot( d, toSun ) ); c += vec3( 1., .78, .5 ) * ( .28 * pow( s, 6. ) + .7 * pow( s, 90. ) );
    if ( d.y > .015 ) { vec2 p = d.xz / ( d.y + .16 ) * 1.15; float k = smoothstep( .5, .82, cloud( p + 3.7 ) ) * smoothstep( .02, .22, d.y ); c = mix( c, vec3( .97, .95, .91 ), k * .72 ); } return c; }`;
function dome(U) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: `varying vec3 vD; uniform vec3 toSun, air; ${SKY}
  void main() { vec3 d = normalize( vD ), c = heavenAt( d ); float a = atan( d.x, d.z ), h; h = .075 + .06 * cloud( vec2( cos( a ), sin( a ) ) * 2.6 + 9. ) ; c = mix( c, vec3( .55, .62, .66 ), smoothstep( h, h - .004, d.y ) ); h = .03 + .085 * cloud( vec2( cos( a ), sin( a ) ) * 4.1 + 2. ) + .006 * blot( vec2( a * 90., 1. ) ); c = mix( c, vec3( .30, .375, .35 ), smoothstep( h, h - .003, d.y ) ); gl_FragColor = vec4( c, 1. );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` }), o = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), m); o.renderOrder = -99; o.frustumCulled = false; return o;
}
export function skyLight(R) {
  const s = new THREE.Scene(), U = { toSun: { value: new THREE.Vector3(...SUN) } }, ball = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: U, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: `varying vec3 vD; uniform vec3 toSun; ${SKY}
  void main() { vec3 d = normalize( vD ), c = heavenAt( d ) * 1.25; float s = max( 0., dot( d, toSun ) ); c += vec3( 1., .82, .6 ) * 2.6 * smoothstep( .86, .97, s ); if ( d.y < .16 ) c = mix( c, vec3( .60, .575, .53 ), smoothstep( .16, .1, d.y ) ); if ( d.y < 0. ) c = mix( vec3( .60, .575, .53 ), vec3( .46, .43, .385 ), smoothstep( 0., - .35, d.y ) ); gl_FragColor = vec4( c, 1. ); }` }));
  s.add(ball); const g = new THREE.PMREMGenerator(R), t = g.fromScene(s, .02); g.dispose(); ball.geometry.dispose(); ball.material.dispose(); return t;
}
export async function yard(G) {
  const got = await fetch(new URL('place.jpg', import.meta.url)); if (!got.ok) throw new Error('The picture of the place is missing.'); const url = URL.createObjectURL(await got.blob()), pic = await new THREE.TextureLoader().loadAsync(url); URL.revokeObjectURL(url); pic.colorSpace = THREE.NoColorSpace; pic.anisotropy = 4;
  const U = { bake: { value: pic }, toSun: { value: new THREE.Vector3(...SUN) }, sunny: { value: new THREE.Color(1.02, .90, .74) }, heaven: { value: new THREE.Color(.50, .56, .64) }, warm: { value: new THREE.Color(.62, .56, .47) }, air: { value: new THREE.Color(.72, .75, .76) }, who: { value: new THREE.Vector4(0, 0, 0, 1) } }, mat = surface(U);
  const ground = new THREE.Mesh(skin(CHARTS.filter(c => c.kind < 2)), mat), boxes = new THREE.Mesh(skin(CHARTS.filter(c => c.kind > 1)), mat); ground.receiveShadow = boxes.receiveShadow = boxes.castShadow = true; ground.name = 'yard'; boxes.name = 'boxes'; G.add(dome(U), ground, boxes);
  const hs = [...new Set(BOXES.map(b => b.h))], cell = 64, ink = drawn(256, cell * hs.length, g => { g.fillStyle = '#3d4340'; g.font = '600 46px Inter, system-ui, sans-serif'; g.textBaseline = 'middle'; hs.forEach((h, i) => g.fillText(h + ' m', 6, cell * (i + .54))); }), P = [], T = [], I = []; for (const c of CHARTS) { if (c.kind !== 2 || c.wide < 1 || c.tall < .25) continue; const w = .4, h = w * cell / 256, x0 = .07 / c.wide, y0 = .05, u = c.a.map(x => x / c.wide), i = hs.indexOf(c.high), n = P.length / 3; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(...c.o.map((x, k) => x + u[k] * (.07 + s * w) + (k === 1 ? y0 + t * h : 0) + c.n[k] * .002)); T.push(s, 1 - (i + 1 - t) / hs.length); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const words = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: ink, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); words.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); words.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); words.geometry.setIndex(I); G.add(words);
  const face = drawn(256, 256, g => { for (const [r, c] of [[128, '#f4f0e6'], [104, INK], [78, '#f4f0e6'], [52, INK], [24, '#f4f0e6']]) { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } }), metal = new THREE.MeshStandardMaterial({ color: '#4a4f4d', roughness: .55 }), pale = new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: .8 }), front = new THREE.MeshStandardMaterial({ map: face, roughness: .7 }), plate = new THREE.CylinderGeometry(DISC, DISC, .05, 40), foot = new THREE.CylinderGeometry(.24, .26, .03, 24);
  const marks = MARKS.map(([x, z, y]) => { const g = new THREE.Group(), post = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, y - DISC, 12), metal), base = new THREE.Mesh(foot, metal), hub = new THREE.Group(), disc = new THREE.Mesh(plate, [pale, front, pale]); post.position.y = (y - DISC) / 2; base.position.y = .015; disc.rotation.x = disc.rotation.y = Math.PI / 2; disc.position.y = DISC; hub.position.y = y - DISC; hub.add(disc); g.add(post, base, hub); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); G.add(g); disc.mark = { hub, down: 0, a: 0 }; return disc; });
  return { solid: [ground, boxes], marks, U };
}
