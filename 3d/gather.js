import * as THREE from 'three';
const plain = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); plain.needsUpdate = true;
const v = () => ({ value: new THREE.Vector3(0, -9, 0) });
export const GATHER = { cGather: { value: plain }, jArm: v(), jElbow: v(), jHand: v(), jHip: v(), jKnee: v(), jFoot: v(), jWaist: v() };
export function jointsOf(c) { for (const [u, n] of [['jArm', 'upperarm_l'], ['jElbow', 'lowerarm_l'], ['jHand', 'hand_l'], ['jHip', 'thigh_l'], ['jKnee', 'calf_l'], ['jFoot', 'foot_l'], ['jWaist', 'spine_02']]) { const i = c.ix[n] * 3; GATHER[u].value.set(Math.abs(c.H[i]), c.H[i + 1], c.H[i + 2]); } }
export function restOf(p, kind) {
  const o = new Float32Array(p.nr * 4); let low = 9; for (let i = 1; i < p.n * 3; i += 3) low = Math.min(low, p.V0[i]); for (let i = 0; i < p.nr; i++) { const k = p.rv[i] * 3; o[i * 4] = p.V0[k]; o[i * 4 + 1] = p.V0[k + 1]; o[i * 4 + 2] = p.V0[k + 2]; o[i * 4 + 3] = kind === 1 ? p.V0[k + 1] - low : kind === 2 ? 9 : kind - 1; } return o;
}
export function restBy(p, uv, idx) {
  const R = p.geo.attributes.rest.array, at = new Map(), key = (u, v) => Math.round(u * 16384) * 65536 + Math.round(v * 16384), n = uv.length / 2, o = new Float32Array(n * 4), miss = [];
  for (let i = 0; i < p.nr; i++) at.set(key(p.uv[i * 2], p.uv[i * 2 + 1]), [i, i]); for (let i = 0; i < p.idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = p.idx[i + e], b = p.idx[i + (e + 1) % 3], k = key((p.uv[a * 2] + p.uv[b * 2]) / 2, (p.uv[a * 2 + 1] + p.uv[b * 2 + 1]) / 2); if (!at.has(k)) at.set(k, [a, b]); }
  const ok = new Uint8Array(n); for (let i = 0; i < n; i++) { let h = null; const k = key(uv[i * 2], uv[i * 2 + 1]); for (const d of [0, 1, -1, 65536, -65536, 65537, -65537, 65535, -65535]) if (h = at.get(k + d)) break; if (!h) { miss.push(i); continue; } ok[i] = 1; for (let e = 0; e < 4; e++) o[i * 4 + e] = (R[h[0] * 4 + e] + R[h[1] * 4 + e]) / 2; }
  for (let t = 0; t < 4 && miss.length; t++) for (let i = 0; i < idx.length; i += 3) { const g = [idx[i], idx[i + 1], idx[i + 2]], y = g.find(x => ok[x]); if (y !== undefined) for (const x of g) if (!ok[x]) { ok[x] = 1; for (let e = 0; e < 4; e++) o[x * 4 + e] = o[y * 4 + e]; } } return o;
}
export const GATHERED = `uniform sampler2D cGather; uniform vec3 jArm, jElbow, jHand, jHip, jKnee, jFoot, jWaist; vec3 gG;
void fold( vec2 u, vec2 dx, vec2 dy, float w ) { if ( w < .01 ) return; const vec2 S = vec2( ${(1 / .24).toFixed(5)}, ${(1 / .36).toFixed(5)} ); vec3 t = ( textureGrad( cGather, u * S, dx * S, dy * S ).rgb * 2. - 1. ) * w; gG += vec3( dot( t.xy, dx ), dot( t.xy, dy ), t.z ); }
void fan( vec2 p, vec2 px, vec2 py, vec2 to, float k, vec2 lean, float w ) { 
  float r2 = max( dot( p, p ), 1e-6 ), r = sqrt( r2 ), a = atan( to.x * p.y - to.y * p.x, dot( to, p ) ); w *= smoothstep( 2.5, 1.5, abs( a ) ); fold( vec2( a * k, r ) + lean, vec2( ( p.x * px.y - p.y * px.x ) / r2 * k, dot( p, px ) / r ), vec2( ( p.x * py.y - p.y * py.x ) / r2 * k, dot( p, py ) / r ), w ); }
vec3 gather( vec4 rest, vec2 fx, vec2 fy ) {
  vec3 R = rest.xyz, dx = dFdx( R ), dy = dFdy( R ); gG = vec3( 0. ); if ( jArm.y < 0. || dot( R, R ) < 1e-4 ) return gG; float s = R.x < 0. ? - 1. : 1., h = rest.w; R.x *= s; dx.x *= s; dy.x *= s; float o = s * .043;
  if ( h > - .5 ) {
    vec3 A = jArm, D = normalize( jElbow - A ); vec2 pit = A.xy + vec2( - .012, - .080 ), p = R.xy - pit; float r = length( p ), arm = dot( R - A, D );
    fan( p, dx.xy, dy.xy, normalize( vec2( - .62, - .78 ) ), .105, vec2( R.z * .20 + o, R.z * .4 ), .8 * smoothstep( .030, .085, r ) * smoothstep( .23, .08, r ) * smoothstep( .10, .02, R.y - A.y ) );
    { vec3 E = jElbow, N = normalize( normalize( jHand - E ) + D ); float t = dot( R - E, N ), w = R.x > pit.x + .05 ? 1.1 * exp( - t * t / .0045 ) + .55 * smoothstep( .05, .12, t ) + .38 * smoothstep( - .04, - .12, t ) * smoothstep( .05, .12, arm ) : 0.; vec3 Q = vec3( .12, .30, .62 ); 
      fold( vec2( t + R.z * .28 + o, dot( R, Q ) ), vec2( dot( dx, N ) + dx.z * .28, dot( dx, Q ) ), vec2( dot( dy, N ) + dy.z * .28, dot( dy, Q ) ), w ); }
    float side = R.x / max( length( vec2( R.x, R.z - jWaist.z ) ), .01 ), body = smoothstep( .05, .0, R.x - pit.x - .03 ), y = R.y - jWaist.y - .02;
    fold( vec2( R.y - .42 * R.x + o, R.x * .8 + R.z ), vec2( dx.y - .42 * dx.x, dx.x * .8 + dx.z ), vec2( dy.y - .42 * dy.x, dy.x * .8 + dy.z ), .85 * body * smoothstep( .45, .92, side ) * exp( - y * y / .0068 ) );
    if ( h < 8. ) { vec2 q = R.xz - vec2( 0., jWaist.z ); float d = max( dot( q, q ), 1e-4 ); fold( vec2( atan( q.x * s, q.y ) * .15279, R.y ), vec2( ( q.y * dx.x - q.x * dx.z ) * s / d * .15279, dx.y ), vec2( ( q.y * dy.x - q.x * dy.z ) * s / d * .15279, dy.y ), .42 * body * smoothstep( .13, .02, h ) ); }
  }
  if ( h < - .5 && h > - 1.5 || h > 8. ) {
    if ( R.x < jHip.x + .16 ) { vec2 p = R.xy - vec2( .012, jHip.y - .085 ); float r = length( p ); fan( p, dx.xy, dy.xy, normalize( vec2( .97, .18 ) ), .085, vec2( R.z * .15 + o, R.z * .5 ), .85 * smoothstep( .0, .035, R.x ) * smoothstep( .02, .07, r ) * smoothstep( .21, .07, r ) );
      float t = R.y - jKnee.y, f = R.y - jFoot.y, k = mix( .55, 1., smoothstep( .03, - .03, R.z - jKnee.z ) );
      fold( vec2( R.y + .30 * ( R.x - jKnee.x ) + .12 * R.z + o, R.x * .6 + R.z ), vec2( dx.y + .30 * dx.x + .12 * dx.z, dx.x * .6 + dx.z ), vec2( dy.y + .30 * dy.x + .12 * dy.z, dy.x * .6 + dy.z ), .95 * k * exp( - t * t / .0062 ) + .75 * smoothstep( .17, .04, f ) + .16 * smoothstep( .30, .10, abs( t ) ) ); }
  } else if ( h < - 1.5 ) { vec2 q = R.xz; float d = max( dot( q, q ), 1e-4 ); fold( vec2( atan( q.x * s, q.y ) * .15279, R.y ), vec2( ( q.y * dx.x - q.x * dx.z ) * s / d * .15279, dx.y ), vec2( ( q.y * dy.x - q.x * dy.z ) * s / d * .15279, dy.y ), .5 ); }
  float d = fx.x * fy.y - fx.y * fy.x; vec2 g = abs( d ) > 1e-16 ? vec2( gG.x * fy.y - gG.y * fx.y, gG.y * fx.x - gG.x * fy.x ) / d : vec2( 0. ); float l = length( g ); return vec3( g * min( 1., .8 / max( l, 1e-4 ) ), gG.z );
}
`;
