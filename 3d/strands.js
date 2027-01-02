import * as THREE from 'three';
import { normals } from './character.js';
import { growing, STYLES } from './groom.js';
const mix2 = (a, b, t) => a + (b - a) * t, put16 = v => Math.max(0, Math.min(65535, Math.round(v * 65535)));
export const CHAINS = ['fl', 'l', 'bl', 'b', 'br', 'r', 'fr'];
export const TONES = { black: [.0075, .0068, .0066], darkbrown: [.040, .026, .018], brown: [.150, .100, .064], auburn: [.170, .060, .028], blonde: [.50, .33, .165], grey: [.42, .41, .40] };
export const hairShade = { sky: { value: new THREE.Color(.95, .95, 1) }, ground: { value: new THREE.Color(.30, .27, .25) }, px: { value: .001 } };
const VERT = `precision highp usampler2D;
uniform usampler2D tP; uniform sampler2D tO; uniform vec3 lo, sz, hc0; uniform int M, per; uniform float thick, px, minPx, hy; uniform vec3 flop; uniform mat4 head, sway; uniform vec2 hood;
attribute vec4 aA; attribute vec3 aO; varying vec3 vT, vV, vN; varying vec4 vO, vS; varying float vC, vF, vG, vY;
#ifdef LONG
attribute vec3 aC; attribute float aL;
#ifdef TWIST
attribute vec4 aQ;
#endif
 uniform float tip, loose, drape; uniform int tubes; uniform vec3 fall, skull, ahead; uniform vec4 tA[ 7 ], tB[ 7 ]; uniform mat4 bn[ 35 ]; uniform float by[ 5 ]; uniform vec3 hp[ 84 ], hq[ 84 ]; uniform int hm;
#define aO0 aO
#elif defined( BEARD )
#define aO0 aO
#else
attribute vec4 aK; attribute vec3 aJ; uniform mat4 nape; 
#endif
ivec2 cell( int k ) { return ivec2( ( gl_InstanceID % per ) * M + k, gl_InstanceID / per ); }
vec3 pt( int k ) { return lo + vec3( texelFetch( tP, cell( k ), 0 ).xyz ) / 65535. * sz; }
#ifdef LONG

vec3 part( vec3 x, vec3 o, mat3 R, float go, float root, float own, inout vec3 d ) { vec3 h = ( x - o ) * R; float w = .070 * smoothstep( .01, .10, go ) * smoothstep( .0, .035, h.z ) * ( 1. - smoothstep( .06, .12, h.y - .8 * h.z ) ) + own * .012, side = root < 0. ? -1. : 1., m = w - h.x * side; if ( m > 0. && w > .013 ) { vec3 a = R * vec3( side, 0., 0. ); x += a * m; d = normalize( d - a * min( dot( d, a ), 0. ) + 1e-6 ); } return x; }
#endif
void main() {
  int k = int( position.x ); float u = position.x / float( M - 1 ); vec3 a = pt( max( k - 1, 0 ) ), p = pt( k ), c = pt( min( k + 1, M - 1 ) ), t = c - a; mat4 B = head;
#ifdef LONG
  if ( aC.z >= 0. ) { float y = p.y, s = 0.; int j = 0; for ( int i = 0; i < 4; i ++ ) if ( y < by[ i + 1 ] ) j = i + 1; s = j < 4 ? clamp( ( by[ j ] - y ) / ( by[ j ] - by[ j + 1 ] ), 0., 1. ) : 0.; int A = int( aC.x ) * 5, D = int( aC.y ) * 5, q = min( j + 1, 4 );
    mat4 X = bn[ A + j ] * ( 1. - s ) + bn[ A + q ] * s, Y = bn[ D + j ] * ( 1. - s ) + bn[ D + q ] * s, Z = X * ( 1. - aC.z ) + Y * aC.z; float f = smoothstep( by[ 0 ] + .015, by[ 0 ] - .035, y ); B = head * ( 1. - f ) + Z * f; }
#else
  { float f = u * u * max( 0., aA.w ) * .6;
#ifdef BEARD
  f = 0.;
#endif
  B = head * ( 1. - f ) + sway * f;
#ifndef BEARD
  f = aK.w * u; if ( f > 0. ) B = B * ( 1. - f ) + nape * f;
#endif
  }
#ifndef BEARD
  vec3 aO1 = aO * ( 1. - u ) * ( 1. - 2. * u ) + aJ * 4. * u * ( 1. - u ) + aK.xyz * u * ( 2. * u - 1. );
#define aO0 aO1
#endif
#endif
  vec4 o = texelFetch( tO, cell( k ), 0 ); o.yzw = mat3( B ) * ( o.yzw * 2. - 1. ); vec4 g = B * vec4( p + aO0, 1. ); t = mat3( B ) * t;
#ifndef LONG
  if ( dot( flop, flop ) > 1e-6 && k > 0 ) {  vec3 r = ( head * vec4( pt( 0 ) + aO, 1. ) ).xyz, d = g.xyz - r, n = normalize( g.xyz - ( head * vec4( hc0, 1. ) ).xyz ); float L = length( d ), f = u * ( .92 + .16 * aA.z ); vec3 e = flop * L * f; float into = dot( e, n ); if ( into < 0. ) e -= n * into * ( 1. - .25 * u ); vec3 q = d + e; q *= L / max( length( q ), 1e-5 ); q += n * max( 0., dot( d, n ) - .06 * L - dot( q, n ) ); g.xyz = r + q; t = normalize( t ) + e / max( L, 1e-5 ); }
#endif
#ifdef LONG
  vec3 hang = vec3( 0. ); float lean = smoothstep( .97, .80, head[ 1 ][ 1 ] ), chin = by[ 0 ] + .045 * lean; 
  if ( drape > 0. && tip < 1. && aC.z >= 0. && p.y < chin + .055 && ! ( hood.x > -9. && p.z < hood.y ) ) { 
    mat3 R = mat3( head ); vec3 last = pt( 0 ), lock = floor( last * 62. ), h1 = fract( sin( vec3( dot( lock, vec3( 12.99, 78.23, 37.7 ) ), dot( lock, vec3( 39.35, 11.13, 83.1 ) ), dot( lock, vec3( 73.15, 52.23, 9.15 ) ) ) ) * 43758.5 ), side = ( h1 - .5 ) * .10 + ( vec3( aA.x, aA.z, fract( aA.x * 7.3 ) ) - .5 ) * .05; float rank = mix( clamp( texelFetch( tO, cell( M / 2 ), 0 ).x * 1.2, 0., 1. ), mix( h1.x, aA.z, .5 ), .3 ),  lay = .002 + .016 * rank * ( 1. - .6 * lean ), cut = .80 + .20 * fract( aA.z * 5.7 + h1.z ), way = hood.x > -9. ? 1. : 0.;  vec3 wide = normalize( cross( vec3( 0., 1., 0. ), ahead ) );
    int j0 = 0, j1 = k; for ( int i = 0; i < 5; i ++ ) { if ( j1 - j0 < 2 ) break; int h = ( j0 + j1 ) / 2; if ( pt( h ).y > chin + .055 ) j0 = h; else j1 = h; } last = pt( j0 ); vec3 x = ( head * vec4( last + aO, 1. ) ).xyz, d = normalize( R * ( last - pt( max( j0 - 1, 0 ) ) ) + vec3( 0., -1e-5, 0. ) ); 
    for ( int i = 1; i <= 8; i ++ ) {  float at = float( j0 ) + float( k - j0 ) * float( i ) / 8.; int h = min( int( at ), M - 2 ); vec3 q = mix( pt( h ), pt( h + 1 ), at - float( h ) ), s = R * ( q - last ); last = q; float f = smoothstep( chin + .055, chin - .06, q.y ), L = length( s ); if ( L < 1e-6 ) continue;
      d = normalize( s / L * ( 1. - f ) + ( ( fall + side ) * f * L * ( 52. + 130. * lean ) + d ) * max( f, .3 ) ); x += d * L * mix( 1., cut, f );
      if ( way == 0. && f > 0. ) way = dot( x - mix( tA[ 1 ].xyz, tA[ 2 ].xyz, .5 ), ahead ) + .012 > 0. ? 1. : -1.; 
      for ( int e = 0; e < tubes; e ++ ) { vec3 ab = tB[ e ].xyz - tA[ e ].xyz, n = x - tA[ e ].xyz; float v = clamp( dot( n, ab ) / dot( ab, ab ), 0., 1. ), r = mix( tA[ e ].w, tB[ e ].w, v ) + lay * f; n -= ab * v; float l = dot( n, n ); if ( e == 0 && lean > 0. && l > 1e-6 ) {  float near = sqrt( l ); vec3 o1 = n / near; d = normalize( d - o1 * min( dot( d, o1 ), 0. ) * smoothstep( r + .022, r + .002, near ) * .8 * lean + 1e-6 ); } if ( l < r * r ) { l = max( sqrt( l ), 1e-5 ); n /= l; vec3 to = e == 0 ? n : normalize( n - wide * dot( n, wide ) * .9 + ahead * way * .8 ); x += to * ( r - l ) * min( 1.6, 1. / max( .3, dot( to, n ) ) ); d = normalize( d - n * min( dot( d, n ), 0. ) + ahead * way * ( e == 0 ? 0. : .12 ) ); d = normalize( d - wide * dot( d, wide ) * ( e == 0 ? .5 * ( 1. - lean ) : 1. ) ); } } }
    float m = drape * smoothstep( chin + .055, chin - .035, p.y ); g.xyz = mix( g.xyz, x, m ); t = mix( normalize( t + 1e-7 ), d, m ); m *= smoothstep( chin + .015 * lean, chin - .06 + .03 * lean, p.y ); o.x = mix( o.x, .12 + .5 * rank + lean * mix( .06, .14, rank ), ( .8 + .15 * lean ) * m );  }
  if ( drape > 0. ) { float rk = .5 * fract( aA.x * 7.3 ) + .5 * aA.z; o.x = mix( o.x, max( o.x, .16 + .42 * rk ), ( 1. - tip ) * smoothstep( chin + .17, chin + .04, p.y ) ); }
#ifdef TWIST
  { vec3 T = normalize( t + 1e-7 ), h = normalize( vec3( T.z, 0., - T.x ) + vec3( 1e-4, 0., 0. ) ), q = cross( T, h ); float w = aQ.x * smoothstep( aQ.w, aQ.w + .22, u ), G = aQ.y + aQ.z * u, cg = cos( G ), sg = sin( G ); g.xyz += ( h * cg + q * sg ) * w; t = T + ( q * cg - h * sg ) * w * aQ.z / max( aL, .02 ); o.yzw = o.yzw * .6 + ( h * cg + q * sg ) * .45; o.x *= .72 + .36 * ( .5 + .5 * dot( h * cg + q * sg, normalize( o.yzw + 1e-4 ) ) ); }
#endif
  if ( tip > 0. && ( aC.z >= 0. || loose > 0. ) ) { 
    mat3 R = mat3( head ); vec3 r0 = pt( 0 ) + aO, o0 = ( head * vec4( hc0, 1. ) ).xyz, x = ( head * vec4( r0, 1. ) ).xyz, a0 = r0 - hc0; a0.y = 0.; a0.z = min( a0.z, abs( a0.x ) * .9 ); float a0x = r0.x - hc0.x + ( aA.x - .5 ) * .004; 
    vec3 lock = floor( r0 * 62. ), h1 = fract( sin( vec3( dot( lock, vec3( 12.99, 78.23, 37.7 ) ), dot( lock, vec3( 39.35, 11.13, 83.1 ) ), dot( lock, vec3( 73.15, 52.23, 9.15 ) ) ) ) * 43758.5 ), own = vec3( aA.x, aA.z, fract( aA.x * 7.3 + aA.z * 3.1 ) ), side = ( h1 - .5 ) * .34 + ( own - .5 ) * .12; 
    float lay = aC.z < 0. ? 0. : .003 + .013 * mix( h1.x, aA.z, .35 ),  ds = aL * u * ( .88 + .12 * own.z ) / 10., turn = ( h1.y - .5 ) * 1.5 + ( aA.x - .5 ) * .5, pile = .004 + .022 * mix( h1.z, aA.z, .5 ); a0 = R * normalize( a0 + 1e-6 ); vec3 d = normalize( R * normalize( pt( 1 ) - pt( 0 ) + 1e-6 ) * .12 + a0 * .5 + fall * .5 );
    for ( int i = 0; i < 10; i ++ ) { d = normalize( d + ( fall + side ) * ds * 70. ); x += d * ds; float off = lay * min( 1., float( i + 1 ) * ds / .05 );
      for ( int e = 0; e < 3; e ++ ) {  vec3 at = o0, rr = skull + .002 + off; if ( e == 1 ) { at += R * vec3( 0., -.067, .055 ); rr = skull * vec3( .86, .82, .80 ) + off; } else if ( e == 2 ) { at += R * vec3( 0., -.155, .006 ); rr = skull * vec3( .70, .8, .50 ) + off; }
        vec3 q = ( ( x - at ) * R ) / rr; float l = length( q ); if ( l < 1. ) { vec3 nn = normalize( R * ( q / rr ) + a0 * ( e == 0 ? 6. : e == 1 ? 14. : 1. ) ); x += nn * ( 1. - l ) * min( rr.x, rr.z ); d = normalize( d - nn * min( dot( d, nn ), 0. ) + 1e-6 ); } }
      x = part( x, o0, R, float( i + 1 ) * ds, a0x, own.x, d );
      if ( x.y < pile ) { x.y = pile; vec3 w = x - o0; w.y = 0.; w = normalize( w + side * .08 + 1e-5 ); d.y = 0.; d = normalize( d + w * .45 + vec3( - w.z, 0., w.x ) * turn * .5 + 1e-5 ); } }
    float m = tip; hang = x - o0; g.xyz = part( mix( g.xyz, x, m ), o0, R, aL * u, a0x, own.x, d ); t = mix( normalize( t + 1e-7 ), d, m ); hang = vec3( hang.x, hang.y * ( hang.y > 0. ? 1. : .15 ), hang.z ) * m; o = mix( o, vec4( aC.z < 0. ? o.x * .3 : mix( o.x, .22 + .42 * aA.z, u ), normalize( hang + 1e-6 ) * .35 ), m * .7 ); }
  if ( hm > 0 && p.y < hy && ! ( hood.x > -9. && p.z < hood.y ) ) {  float w = 0., d = 0.; vec3 n = vec3( 0. ); float reach = mix( .0144, .0225, drape ); for ( int i = 0; i < hm; i ++ ) { vec3 r = g.xyz - hp[ i ]; float e = 1. - dot( r, r ) / reach; if ( e <= 0. ) continue; e *= e; e *= e; w += e; d += e * dot( r, hq[ i ] ); n += e * hq[ i ]; } if ( w > .004 ) { d /= w; n = normalize( n ); float to = .002 + .004 * aA.z + .010 * smoothstep( .04, .45, o.x ), z = min( clamp( to - d, 0., .09 + .05 * drape ), .034 + .09 * drape ) * smoothstep( .004, .05, w ) * smoothstep( 0., .11, hy - p.y ) * ( 1. - .85 * tip ); g.xyz += n * z;
      z = smoothstep( 0., .008, z ) * ( 1. - tip ) * ( aC.z >= 0. ? 1. - .9 * drape : 1. ); o = mix( o, vec4( max( o.x, .16 + .34 * aA.z ), o.yzw + n * .3 ), z );  } }
#endif
  vec4 v = modelViewMatrix * g; mat3 nm = mat3( modelViewMatrix ); t = normalize( nm * t + 1e-7 ); vec3 e = normalize( isOrthographic ? vec3( 0., 0., -1. ) : v.xyz ), s = normalize( cross( t, e ) + 1e-7 );
  float w = thick * aA.y *
#ifdef LONG
    mix( .22, 1., smoothstep( 0., .07, u ) )
#else
    ( .75 + .25 * smoothstep( 0., .1, u ) )
#endif
    * mix( 1., .10, smoothstep( .45, 1., u ) ), h = max( w, px * minPx * ( isOrthographic ? 1. : -v.z ) ); vC = w / h; vF = 1. - min( 1., thick * aA.y / ( px * minPx * ( isOrthographic ? 1. : -v.z ) ) ); if ( p.y < hood.x && p.z < hood.y ) h = 0.;  v.xyz += s * position.y * h; gl_Position = projectionMatrix * v;
  vO = vec4( o.x, nm * o.yzw ); vT = t; vV = -e; vec3 away = p - hc0; away.y *= away.y < 0. ? .15 : 1.; vN = normalize( nm * ( mat3( B ) * away ) );
#ifdef LONG
  if ( dot( hang, hang ) > 0. ) vN = normalize( mix( vN, normalize( nm * hang ), tip ) );
#endif
  vS = vec4( aA.x, u, aA.z, position.y ); vG = abs( aA.w ); vY = p.y;
}`;
const FRAG = `#include <common>
#ifdef GROWN
#define MATTE .60
#define GREYS .25
#elif defined( BEARD )
#define MATTE .16
#define GREYS .25
#else
#define MATTE 1.
#define GREYS .75
#endif
#ifdef LONG
#define PALE .02
#define LIT .92
#define SOFT .65
#else
#define PALE .34
#define LIT 1.1
#define SOFT 0.
#endif
uniform vec3 tone, sky, ground; uniform float solid, grow, pepper, hoary, deep; uniform vec2 peak; varying vec3 vT, vV, vN; varying vec4 vO, vS; varying float vC, vF, vG, vY;
struct DirectionalLight { vec3 direction; vec3 color; };
#if NUM_DIR_LIGHTS > 0
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
#endif
#ifdef LONG
#define GLOW 1.15
#else
#define GLOW .34 
#endif
float ga( float b, float x ) { return exp( -.5 * x * x / ( b * b ) ) / ( b * 2.5066 ); }

vec3 strand( vec3 T, vec3 V, vec3 L, vec3 C, float sh, float back, float w ) {
  float sl = dot( T, L ), sv = dot( T, V ), cd = cos( .5 * abs( asin( clamp( sv, -1., 1. ) ) - asin( clamp( sl, -1., 1. ) ) ) ); vec3 lp = L - sl * T, vp = V - sv * T; float cp = dot( lp, vp ) / sqrt( dot( lp, lp ) * dot( vp, vp ) + 1e-4 ), ch = sqrt( clamp( .5 + .5 * cp, 0., 1. ) ), x = sl + sv;
  float f = .046 + .954 * pow( 1. - clamp( cd * ch, 0., 1. ), 5. ); vec3 r = vec3( ga( sqrt( .018 + w ), x - .07 - sh ) * .20 * ch * f * 1.5 ) * mix( vec3( 1. ), sqrt( C / max( .004, max( C.r, max( C.g, C.b ) ) ) ), .8 );
  r += ga( sqrt( .0056 + w ), x + .045 - sh ) * exp( -3.65 * cp - 3.98 ) * pow( C, vec3( .5 / cd ) ) * back * back * .45;
  r += ga( sqrt( .04 + w ), x + .14 - sh ) * exp( 17. * cp - 16.78 ) * pow( C, vec3( .8 / cd ) ) * GLOW; return r; }
void main() {
  float pq = smoothstep( .10, .55, dot( tone, vec3( .3, .59, .11 ) ) ) * ( 1. - .9 * deep ), OX = mix( vO.x, .5 + .5 * vO.x, pq );
  if ( vS.y > grow * 1.12 - .12 * vS.z ) discard; 
  #ifdef LONG
  float fine = 1. - .93 * smoothstep( mix( .66, .94, fract( vS.z * 19.3 ) ), 1.02, vS.y );
#else
  float fine = 1.;
#endif
  if ( max( vC * 2.2, solid ) * fine < fract( vS.z * 43.7 ) ) discard; 
  vec3 T = normalize( vT ), V = normalize( vV ), N = normalize( vN ); float r = vS.x, u = vS.y; vec3 C = clamp( pow( tone, vec3( 1. - ( r - .5 ) * .42 ) ) * mix( .74, 1.16, r ), 0., .95 ); 
#if defined( BEARD ) && ! defined( GROWN )
  if ( fract( r * 61.3 + .17 ) < vG ) C = vec3( .66, .65, .63 ) * mix( .55, 1.25, fract( r * 17.9 ) ); else C = mix( C, vec3( dot( C, vec3( .3, .59, .11 ) ) ), .55 * hoary );
#endif
  C *= 1. - .85 * step( fract( r * 37.7 ), mix( pepper, max( pepper, peak.y ), smoothstep( .045, .085, vY - peak.x ) ) ) * ( 1. - .35 * u ); C = pow( C, vec3( mix( 1.10, .90, smoothstep( .1, 1., u ) ) ) );
#if ! defined( BEARD ) || defined( GROWN )
  C *= mix( 1., mix( .62, 1.28, vG ), .45 + .55 * deep );   // locks differ, not only single hairs
  C *= mix( 1., mix( .30, 1., smoothstep( .02, .62, u ) ), .16 + .69 * deep );   // roots lie in the dark
#endif
  float sh = ( vS.z - .5 ) * mix( .22, .55, pq ), gl = mix( .6, 1.25, fract( vS.z * 7.31 ) ); vec3 out3 = vec3( 0. ); float many = 0.;
#ifndef LONG
  many = vF * vF * .09; gl = mix( gl, 1., vF * .75 ); sh *= 1. - .6 * vF; 
#endif
  vec3 fake = normalize( V - T * dot( V, T ) ); float lum = max( dot( C, vec3( .3, .59, .11 ) ), 1e-3 ); vec3 sc = sqrt( C );
#if NUM_DIR_LIGHTS > 0
  for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) { vec3 L = directionalLights[ i ].direction; float vis = clamp( OX + dot( vO.yzw, L ) * .95, 0., 1. ); vis = pow( vis, .8 ) * smoothstep( -.55, .25, dot( N, L ) ); vis = mix( vis, .15 + .5 * smoothstep( -.8, .9, dot( N, L ) ), SOFT * pq ); vec3 n = normalize( mix( fake, N, .6 ) ); float wr = clamp( ( dot( n, L ) + 1. ) / 4., 0., 1. ), kj = sqrt( max( 0., 1. - dot( T, L ) * dot( T, L ) ) );
    out3 += directionalLights[ i ].color * vis * ( gl * MATTE * mix( 1., PALE, pq ) * strand( T, V, L, C, sh, vis, many ) + sc * pow( C / lum, vec3( .6 - .6 * vis ) ) * wr * kj * .3183 * mix( 1.1, LIT, pq ) ); }
#endif
  float o = OX; vec3 bent = normalize( vO.yzw + N * .15 + 1e-4 ), up = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ), am = mix( ground, sky, .5 + .5 * dot( bent, up ) );
  out3 += am * pow( o, 1.25 ) * sc * .30 * mix( C / lum, vec3( 1. ), GREYS );
  { vec3 L = normalize( up * .9 + N * .7 ); float vis = clamp( o + dot( vO.yzw, L ) * .9, 0., 1. ); float x = dot( T, L ) + dot( T, V ); out3 += sky * vis * gl * MATTE * mix( 1., .5, pq ) * ( ga( .26, x - .05 - sh ) * .018 + ga( .34, x + .12 - sh ) * .10 * C ); }
#ifdef LONG
  { float e = smoothstep( .35, .95, u ); float g = dot( out3, vec3( .3, .59, .11 ) ); out3 = mix( out3, g * mix( vec3( 1. ), C / lum, .8 ), e * .4 ) * ( 1. - .30 * e ); } 
#endif
  { float q = pq; out3 += q * sc * ( am * .34 * ( .35 + .65 * sqrt( o ) ) + .10 * dot( out3, vec3( .33 ) ) ); }
#ifdef LONG
  gl_FragColor = vec4( out3, mix( 1., .34, smoothstep( .80, 1., vS.y ) * ( 1. - .5 * vC ) ) );
#else
  gl_FragColor = vec4( out3, 1. );
#endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const helpers = {}; let jid = 0; const START = 20, WORK = 160, TICK = 250;
export const patience = (n, f) => { const t = setInterval(() => { if (!--n) { clearInterval(t); f(); } }, TICK); return { stop: () => clearInterval(t), more: k => { n = Math.max(n, k); } }; };
const beside = kind => helpers[kind] ??= new Promise((ok, no) => {
  const thread = () => new Worker(new URL('./hairwork.js', import.meta.url), { type: 'module' }), W = thread(), more = [], jobs = new Map(), end = e => { t.stop(); W.terminate(); for (const w of more) w.terminate(); helpers[kind] = Promise.reject(e); helpers[kind].catch(() => { }); no(e); for (const j of jobs.values()) j.no(e); jobs.clear(); }, t = patience(START, () => end(new Error('no answer from the hair helper')));
   const cores = navigator.hardwareConcurrency || 1, others = () => { for (let i = kind === 'beard' ? 0 : cores >= 8 ? 3 : cores >= 4 ? 1 : 0; i > 0; i--) try { const w = thread(), { port1, port2 } = new MessageChannel(); w.onerror = e => { e.preventDefault(); w.terminate(); }; w.postMessage({ lead: port1 }, [port1]); W.postMessage({ helper: port2 }, [port2]); more.push(w); } catch { break; } };
  W.onerror = e => end(new Error(e.message || 'the hair helper stopped')); W.onmessage = ({ data: d }) => { if (d.up) { t.stop(); others(); return ok((m, on) => new Promise((y, n) => { const id = ++jid, late = patience(WORK, () => end(new Error('the hair helper is too slow'))); jobs.set(id, { on, late, y: g => { late.stop(); y(g); }, no: e => { late.stop(); n(e); } }); W.postMessage({ ...m, id }); })); } const j = jobs.get(d.id); if (d.at !== undefined) { for (const k of jobs.values()) k.late.more(WORK); return j?.on?.(d.at); } jobs.delete(d.id); j?.y(d.g); };
});
export const hairSoon = () => { beside('hair').catch(() => { }); };
const inside = B => { const o = new Uint8Array(B.n), I = B.idx, T = B.ti; for (let i = 0; i < B.groups[0][1]; i++) if (B.uv[I[i] * 2] > .804) o[T[i]] = 1; return o; };
const pause = () => new Promise(r => setTimeout(r, 0)), ask = async (head, style, amount, on) => { try { return await (await beside(head.beard ? 'beard' : 'hair'))({ head, style, amount }, on); } catch (e) { console.warn('hair:', e.message); const w = growing(head, style, amount); for (; ;) { await pause(); const r = w.next(); if (r.done) return r.value; on?.(r.value); } } };
export class Strands {
  static async make(c, style, amount, beard = false, on = null, line = null) {
    const B = c.parts[0], ix = c.ix, ey = [c.H[ix.eye_l * 3 + 1], c.H[ix.eye_l * 3 + 2]], N = c.x.N0 ??= Float32Array.from(normals(B, B.V0)); const hz = c.H[ix.head * 3 + 2], long = !beard && !!STYLES[style].low, h = { V: Float32Array.from(B.V0), N, ti: Uint32Array.from(B.ti.subarray(0, B.groups[0][1])), eye: ey, tris: B.groups[0][1], ...(line && !beard ? { line } : {}), ...(beard ? { beard, sex: c.sex, skip: inside(B), ready: {} } : { ready: long ? { long, z: hz, at: CHAINS.map(s => { const b = ix[`hair_${s}_01`] * 3; return Math.atan2(c.H[b], c.H[b + 2] - hz); }) } : { ji: B.ji.slice(), jw: B.jw.slice(), n1: ix.neck_01, n2: ix.neck_02 } }) }; const g = await ask(h, style, amount, on); return new Strands(c, style, g, ey, beard);
  }
  constructor(c, style, g, ey, beard) {
    this.c = c; this.style = style; this.g = g; this.beard = beard; this.grown = !!g.grown; this.long = !beard && !!STYLES[style].low; const { n, m, W, Hh, per, lo, sz } = g, H = i => [c.H[i * 3], c.H[i * 3 + 1], c.H[i * 3 + 2]], ix = c.ix;
    const T1 = new THREE.DataTexture(g.tp, W, Hh, THREE.RGBAIntegerFormat, THREE.UnsignedShortType), T2 = new THREE.DataTexture(g.O8, W, Hh, THREE.RGBAFormat, THREE.UnsignedByteType); T1.internalFormat = 'RGBA16UI'; T1.needsUpdate = T2.needsUpdate = true;
    const G = this.geo = new THREE.InstancedBufferGeometry(), v = new Float32Array(m * 6), id = []; for (let k = 0; k < m; k++) { v.set([k, -1, 0, k, 1, 0], k * 6); } this.ranges = []; for (const s of [1, 2, 3]) { const a = id.length; for (let k = 0; k < m - 1; k += s) { const e = Math.min(m - 1, k + s) * 2, b = k * 2; id.push(b, b + 1, e, b + 1, e + 1, e); } this.ranges.push([a, id.length - a]); }
    G.setAttribute('position', new THREE.BufferAttribute(v, 3)); G.setIndex(id); G.setAttribute('aA', new THREE.InstancedBufferAttribute(g.aA, 4)); this.off = new Float32Array(n * 3); G.setAttribute('aO', new THREE.InstancedBufferAttribute(this.off, 3)); G.instanceCount = n;
    if (g.neck) { this.neck = { ...g.neck, J: new Float32Array(n * 3) }; G.setAttribute('aK', new THREE.InstancedBufferAttribute(g.neck.W, 4)); G.setAttribute('aJ', new THREE.InstancedBufferAttribute(this.neck.J, 3)); }
    if (this.long) { this.bones = CHAINS.flatMap(s => [1, 2, 3, 4, 5].map(k => ix[`hair_${s}_0${k}`])); G.setAttribute('aC', new THREE.InstancedBufferAttribute(g.aC, 3)); G.setAttribute('aL', new THREE.InstancedBufferAttribute(g.aL, 1)); const tw = STYLES[style].twist; if (tw) { const [rad, pitch, o] = tw, q = new Float32Array(n * 4), P = g.P, h = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < n; i++) { const k = Math.round(g.A[4 * i + 3]) - 2, L = g.aL[i], x = P[i * m * 3]; if (L < .03 || k < 0) continue; const big = .6 + .7 * h(k + .5); q[4 * i] = (g.bend || 1) * Math.min(rad, L * .12) * big * (.72 + .36 * h(i)); q[4 * i + 1] = h(k) * 6.28 + (h(i * 3.1) - .5) * .9; q[4 * i + 2] = (x < 0 ? -1 : 1) * L / (pitch * (.82 + .36 * h(k + .25))) * 6.28319; q[4 * i + 3] = o.from || 0; } this.aQ = q; G.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4)); } }
    const eyeL = H(ix.eye_l), M4 = () => new THREE.Matrix4(); this.u = { tP: { value: T1 }, tO: { value: T2 }, lo: { value: new THREE.Vector3(...lo) }, sz: { value: new THREE.Vector3(...sz) }, hc0: { value: new THREE.Vector3(0, eyeL[1] + (beard ? -.055 : .02), eyeL[2] - (beard ? .05 : .11)) }, M: { value: m }, per: { value: per }, thick: { value: g.thick }, minPx: { value: .38 }, solid: { value: .3 }, grow: { value: 1 }, pepper: { value: 0 }, deep: { value: 0 }, hoary: { value: g.hoary || 0 }, peak: { value: new THREE.Vector2(0, 0) }, head: { value: M4() }, sway: { value: M4() }, nape: { value: M4() }, flop: { value: new THREE.Vector3() }, tone: { value: new THREE.Color() }, hood: { value: new THREE.Vector2(-9, 0) }, bn: { value: Array.from({ length: 35 }, M4) }, by: { value: this.long ? [1, 2, 3, 4, 5].map(k => H(ix['hair_b_0' + k])[1]) : [0, 0, 0, 0, 0] }, hp: { value: Array.from({ length: 84 }, () => new THREE.Vector3()) }, hq: { value: Array.from({ length: 84 }, () => new THREE.Vector3()) }, hm: { value: 0 }, hy: { value: 0 }, tip: { value: 0 }, loose: { value: this.long && !STYLES[style].bun ? 1 : 0 }, drape: { value: 0 }, tubes: { value: 5 }, ahead: { value: new THREE.Vector3(0, 0, 1) }, tA: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, tB: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, fall: { value: new THREE.Vector3(0, -1, 0) }, skull: { value: new THREE.Vector3(.08, .1, .1) } };
    const mat = this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: 2, lights: true, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, defines: this.long ? { LONG: 1, ...(STYLES[style].twist ? { TWIST: 1 } : {}) } : beard ? { BEARD: 1, ...(g.grown ? { GROWN: 1 } : {}) } : {}, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...hairShade, ...this.u } });
    const K = this.mesh = new THREE.Mesh(G, mat); K.frustumCulled = false; K.castShadow = true; K.name = beard ? 'Beard' : 'Strands'; K.customDepthMaterial = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'varying float vC; void main() { gl_FragColor = vec4( 1. ); }', side: 2, defines: mat.defines, uniforms: { ...this.u, px: { value: 0 }, thick: { value: g.thick * 6 } } });
    this.count = n; K.onBeforeShadow = () => { G.instanceCount = Math.min(this.count, n / 6 | 0); G.setDrawRange(...this.ranges[!this.beard && STYLES[this.style]?.shape ? 0 : 2]); }; K.onAfterShadow = () => { G.instanceCount = this.count; G.setDrawRange(...this.ranges[this.step]); }; this.step = 0; this.detail(1, 0); c.group.add(K); this.fit();
  }
  get grow() { return this.u.grow.value; } set grow(v) { this.u.grow.value = v; this.mesh.castShadow = v > .5; }
  detail(share, step, solid = .3) { if (!this.beard && STYLES[this.style]?.shape) step = 0; this.u.solid.value = solid; this.count = Math.max(500, Math.round(this.g.n * share)); this.step = step; this.geo.instanceCount = this.count; this.geo.setDrawRange(...this.ranges[step]); this.u.thick.value = this.g.thick * Math.pow(this.g.n / this.count, .62); }
  hood(on) { const H = this.c.H, n = this.c.ix.neck_01 * 3; this.u.hood.value.set(on ? H[n + 1] + .012 : -9, H[n + 2] + .015); }
  tone(name) { this.u.tone.value.setRGB(...(TONES[name] || TONES.darkbrown)); }
  went(i, u, e) { const a = this.off[i * 3 + e]; return this.neck ? a * (1 - u) * (1 - 2 * u) + this.neck.J[i * 3 + e] * 4 * u * (1 - u) + this.neck.W[i * 4 + e] * u * (2 * u - 1) : a; }
  fit() { const kit = !this.beard && !this.grown, B = this.c.parts[0], V = this.g.own ? this.g.own.now() : this.beard ? this.face() : B.V, V0 = this.g.own?.V0 || B.V0, R = this.g.B, o = this.off; if (!V) return; { const sk = kit && this.c.gface?.onSkull; if (sk) { sk.up = this.c.gface.up || 0; const L = []; for (let i = 0; i < this.g.n; i += 3) { const a = R[i * 5] * 3, b = R[i * 5 + 1] * 3, d = R[i * 5 + 2] * 3, u = R[i * 5 + 3], v = R[i * 5 + 4], w = 1 - u - v; L.push([0, 1, 2].map(e => V[a + e] * w + V[b + e] * u + V[d + e] * v)); } if (sk.up) for (const q of L) q[1] -= sk.up; sk.measure(L); } } for (let i = 0; i < this.g.n; i++) { const a = R[i * 5] * 3, b = R[i * 5 + 1] * 3, d = R[i * 5 + 2] * 3, u = R[i * 5 + 3], v = R[i * 5 + 4], w = 1 - u - v; for (let e = 0; e < 3; e++) o[i * 3 + e] = (V[a + e] - V0[a + e]) * w + (V[b + e] - V0[b + e]) * u + (V[d + e] - V0[d + e]) * v; const sk = kit && this.c.gface?.onSkull; if (sk) { const q = [0, 1, 2].map(e => V[a + e] * w + V[b + e] * u + V[d + e] * v), up = sk.up, z = sk(q[0], q[1] - up, q[2]); z[1] += up; for (let e = 0; e < 3; e++) o[i * 3 + e] += z[e] - q[e]; } } if (kit && this.c.gface?.onSkull) { this.g.taper = STYLES[this.style]?.taper || null; this.c.gface.onSkull.thin(this.g, o); if (this.g.taper) { this.u.tP.value.needsUpdate = true; const q = this.mesh?.geometry.attributes.aA; if (q) { if (q.array !== this.g.aA && q.array.length === this.g.aA.length) q.array.set(this.g.aA); q.needsUpdate = true; } } } this.geo.attributes.aO.needsUpdate = true; if (this.neck) { const { L, W, J } = this.neck; for (let i = 0; i < this.g.n; i++) for (let e = 0; e < 3; e++) W[i * 4 + e] = J[i * 3 + e] = o[i * 3 + e]; for (let q = 0; q < L.length; q += 3) for (let e = 0; e < 3; e++) { W[L[q] * 4 + e] = V[L[q + 1] * 3 + e] - V0[L[q + 1] * 3 + e]; J[L[q] * 3 + e] = V[L[q + 2] * 3 + e] - V0[L[q + 2] * 3 + e]; }
      if (kit && this.c.gface?.onSkull) { const P = this.g.P, M = this.g.m * 3, K = this.neck.w0 ??= Float32Array.from({ length: this.g.n }, (_, i) => W[i * 4 + 3]); for (let i = 0; i < this.g.n; i++) { const a = i * M, b = a + M - 3, l = Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]), f = Math.min(1, Math.max(0, (l - .035) / .05)); W[i * 4 + 3] = K[i] * f; for (let e = 0; e < 3; e++) { W[i * 4 + e] += (1 - f) * (o[i * 3 + e] - W[i * 4 + e]); J[i * 3 + e] += (1 - f) * (o[i * 3 + e] - J[i * 3 + e]); } } } this.geo.attributes.aK.needsUpdate = this.geo.attributes.aJ.needsUpdate = true; } if (this.long) this.scalp(); { let q = (this.c.gface?.onSkull?.up || 0) * 1e3 + (this.c.gface?.onSkull ? 1 : 0); for (let i = 0; i < o.length; i += 97) q = q * 1.0000173 + o[i] * (1 + i % 13); if (this.laid !== undefined && Math.abs(q - this.laid) < 1e-7) return; this.laid = q; } if (kit && STYLES[this.style]?.tied && this.c.gface?.onSkull) this.overEars(); if (kit && this.long && STYLES[this.style]?.part && this.c.gface?.onSkull) this.flatTop(STYLES[this.style].part); if (kit && this.long && this.c.gface?.onSkull) this.baby(STYLES[this.style]); }
  // the fine short hairs along the forehead: without them long hair starts like a wig
  baby(T) { const { P, n, m, tp, lo, sz, aA } = this.g, sk = this.c.gface.onSkull, up = sk.up || 0, c = sk.c, rnd = k => { const s = Math.sin(k * 91.345 + 47.853) * 47453.5453; return s - Math.floor(s); }, E = Array.from({ length: 36 }, () => []), pt = (a, b, l) => { const th = b / 128 * Math.PI, ph = a / 256 * 6.28319; return [c[0] + l * Math.sin(th) * Math.sin(ph), c[1] + l * Math.cos(th) + up, c[2] + l * Math.sin(th) * Math.cos(ph)]; }; for (let i = 0; i < n; i += 2) { const q = i * m * 3, [a, b] = sk.dir(P[q] + this.off[3 * i] - c[0], P[q + 1] + this.off[3 * i + 1] - up - c[1], P[q + 2] + this.off[3 * i + 2] - c[2]), az = ((a / 256 + .5) % 1 - .5) * 360; if (Math.abs(az) < 90) E[(az + 90) / 5 | 0].push(b); }
    const L = E.map(v => { v.sort((p, q) => p - q); return v.length > 30 ? v[v.length * .96 | 0] : 0; }), at = az => { const f = Math.max(0, Math.min(34.999, (az + 90) / 5 - .5)), j = f | 0; return L[j] && L[j + 1] ? L[j] + (L[j + 1] - L[j]) * (f - j) : 0; }, N = Math.min(3400, n / 20 | 0), px = T.part ? T.part(0, -.04) : 0, k0 = this.was ??= Float32Array.from({ length: N }, (_, i) => aA[(i * 17 + 5) * 4 + 1]); let put = 0;
    for (let h = 0; h < N; h++) { const i = h * 17 + 5, az = (rnd(h) * 2 - 1) * 68, b0 = at(az); if (!b0 || b0 > 74) continue; const out = 2.6 * rnd(h + .3) ** 1.6 - 1.4 * rnd(h + .7), a0 = az / 360 * 256, side = T.tied ? Math.sign(az) * .35 : Math.sign(pt(a0, b0, .1)[0] - px) * (.9 + .5 * rnd(h + .9)), back = T.tied ? 1 : .75 + .5 * rnd(h + .2), len = (.007 + .013 * rnd(h + .5)) * (1 - .15 * Math.max(0, out)), R0 = sk.at(a0, b0), ka = len / R0 / 6.28319 * 256 / Math.max(.3, Math.sin(b0 / 128 * Math.PI)), kb = len / R0 / Math.PI * 128; for (let k = 0; k < m; k++) { const u = k / (m - 1), A = a0 + ka * side * (u * .6 + u * u * .4), B = b0 + out - kb * back * (u * (1.1 - .35 * u)), p = pt(A, B, sk.at(A, B) + .0004 + .0016 * Math.sin(Math.min(1, u * 1.3) * 2.2) * (.4 + .6 * rnd(h + .4))), q = 4 * (i * m + k); for (let e = 0; e < 3; e++) tp[q + e] = put16((p[e] - this.went(i, u, e) - lo[e]) / sz[e]); } aA[4 * i + 1] = k0[h] * (.42 + .25 * rnd(h + .6)); if (this.aQ) this.aQ[4 * i] = 0; put++; } if (this.aQ) this.geo.attributes.aQ.needsUpdate = true; this.u.tP.value.needsUpdate = true; this.geo.attributes.aA.needsUpdate = true; console.log('head ready: fine hairs at the forehead', put); }
  // at the parting the hair lies on the head and rises slowly to both sides; at the edge of the forehead it starts flat as well
  flatTop(part) { const { P, n, m, tp, lo, sz } = this.g, sk = this.c.gface.onSkull, up = sk.up || 0, c = sk.c, ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = i * m + k, u = k / (m - 1), x = P[3 * q] + this.went(i, u, 0), y = P[3 * q + 1] + this.went(i, u, 1) - up, z = P[3 * q + 2] + this.went(i, u, 2), [a, b, l] = sk.dir(x - c[0], y - c[1], z - c[2]); if (b > 70) continue; const g = sk.at(a, b), s = l - g; if (s < .0008 || s > .09) continue; const w = 1 - ss(14, 70, b), cap = mix2(.0030, .0125, ss(0, .060, Math.abs(x - part(0, P[3 * q + 2])))) * (STYLES[this.style].puff || 1), e = w * (.0008 + cap * (1 - Math.exp(-(s - .0008) / cap)) - s), r = e / (l || 1); tp[4 * q] = put16((P[3 * q] + (x - c[0]) * r - lo[0]) / sz[0]); tp[4 * q + 1] = put16((P[3 * q + 1] + (y - c[1]) * r - lo[1]) / sz[1]); tp[4 * q + 2] = put16((P[3 * q + 2] + (z - c[2]) * r - lo[2]) / sz[2]); } this.u.tP.value.needsUpdate = true; }
  // hair that is tied back goes over the ear and round behind it, never across it
  overEars() { const { P, n, m, tp, lo, sz } = this.g, sk = this.c.gface.onSkull, up = sk.up || 0, c = sk.c, T = this.ear ??= (() => { const e = sk.earTop, on = [...e.keys()].filter(k => e[k] < 99), v = new Float32Array(40), w = new Float32Array(40); for (let k = 0; k < 40; k++) { const q = Math.max(on[0], Math.min(on.at(-1), k)), d = Math.max(0, on[0] - k, k - on.at(-1)); let s = 99; for (let x = -1; x < 2; x++) s = Math.min(s, e[q + x] ?? 99); v[k] = s; w[k] = Math.max(0, 1 - d / 3); w[k] = w[k] * w[k] * (3 - 2 * w[k]); } return { v, w }; })(); let hit = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = i * m + k, u = k / (m - 1), x = P[3 * q] + this.went(i, u, 0), y = P[3 * q + 1] + this.went(i, u, 1) - up, z = P[3 * q + 2] + this.went(i, u, 2), [a, b, l] = sk.dir(x - c[0], y - c[1], z - c[2]), f = Math.abs(((a / 256 + .5) % 1 - .5) * 360) / 5 - .5; if (f < 0 || f > 38) continue; const j = f | 0, t = f - j, w = T.w[j] * (1 - t) + T.w[j + 1] * t; if (!w) continue; const e = T.v[j] * (1 - t) + T.v[j + 1] * t - 12; if (b < e || b > e + 60) continue; const b1 = b + (e + 10 * (1 - Math.exp(-(b - e) / 10)) - b) * w, l1 = sk.at(a, b1) + Math.max(.001, Math.min(.016, l - sk.at(a, b))), th = b1 / 128 * Math.PI, ph = a / 256 * 6.28319, p = [c[0] + l1 * Math.sin(th) * Math.sin(ph) - x, c[1] + l1 * Math.cos(th) - y, c[2] + l1 * Math.sin(th) * Math.cos(ph) - z]; for (let s = 0; s < 3; s++) tp[4 * q + s] = Math.max(0, Math.min(65535, Math.round((P[3 * q + s] + p[s] - lo[s]) / sz[s] * 65535))); hit++; } this.u.tP.value.needsUpdate = true; console.log('head ready: over the ears', hit); }
  scalp() { const { P, n, m } = this.g, o = this.off, h = this.u.hc0.value, M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0]; for (let i = 0; i < n; i += 7) { const q = [h.x, h.y, h.z].map((x, e) => (P[i * m * 3 + e] + o[i * 3 + e] - x) ** 2); for (let e = 0; e < 3; e++) { b[e] += q[e]; for (let f = 0; f < 3; f++) M[e][f] += q[e] * q[f]; } } const det = A => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), D = det(M), r = [0, 1, 2].map(e => 1 / Math.sqrt(det(M.map((R, i) => R.map((x, j) => j === e ? b[i] : x))) / D)); if (r.every(x => x > .05 && x < .2)) this.u.skull.value.set(...r); }
  face() { const B = this.c.parts[0], a = B.geo?.attributes.position.array; if (!a || !B.V) return null; if (!this.at) { const f = new Int32Array(B.n).fill(-1); for (let i = 0; i < B.nr; i++) if (f[B.rv[i]] < 0) f[B.rv[i]] = i; this.at = new Uint32Array(new Set(this.g.B.filter((_, i) => i % 5 < 3))).map(v => v); this.to = this.at.map(v => f[v]); this.now = new Float32Array(B.n * 3); } const o = this.now; for (let i = 0; i < this.at.length; i++) { const v = this.at[i] * 3, k = this.to[i] * 3; o[v] = a[k]; o[v + 1] = a[k + 1]; o[v + 2] = a[k + 2]; } return o; }
  free() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); this.mesh.customDepthMaterial.dispose(); this.u.tP.value.dispose(); this.u.tO.value.dispose(); }
  // laid hair keeps its shape: the swinging chains only add what they move away from rest; what lies on the shoulders goes with the chest, not with the head
  settle(put) { const n = this.bones.length, H = this.u.head.value, q = this.sw ??= { I: new THREE.Matrix4(), T: new THREE.Matrix4(), D: new THREE.Matrix4(), E: new THREE.Matrix4(), R: Array.from({ length: n }, () => null) }, y0 = this.c.gface.chin + (this.c.soles || 0), by = this.u.by.value; q.n = (q.n || 0) + 1; put(q.T, this.c.ix.spine_05); q.I.copy(H).invert(); for (let i = 0; i < n; i++) { const Z = this.u.bn.value[i], k = i % 5; q.D.multiplyMatrices(q.I, Z); const R = q.R[i] ??= q.D.clone(); for (let e = 0; e < 16; e++) R.elements[e] += (q.n < 90 ? .25 : .05) * (q.D.elements[e] - R.elements[e]); q.E.copy(R).invert(); Z.multiplyMatrices(H, q.D).multiply(q.E); let g = Math.max(0, Math.min(1, (y0 + .01 - by[k]) / .13)); g = g * g * (3 - 2 * g); q.E.copy(H).invert().multiply(q.T); for (let e = 0; e < 16; e++) q.E.elements[e] = (e % 5 ? 0 : 1) * (1 - g) + q.E.elements[e] * g; Z.multiply(q.E); } }
  pose(hu) { const c = this.c, inv = (this.t ??= new THREE.Matrix4()).copy(c.group.matrixWorld).invert(), put = (m, i) => m.multiplyMatrices(inv, c.b[i].matrixWorld).multiply(c.inv[i]); put(this.u.head.value, c.ix.head); if (this.long) { this.bones.forEach((b, i) => put(this.u.bn.value[i], b)); if (this.rested) this.settle(put); this.u.hp.value = hu.hp.value; this.u.hq.value = hu.hq.value; this.u.hm.value = this.rested ? 0 : hu.hm.value; this.u.hy.value = hu.hy.value + .085; const l = c.hs?.limp; this.u.tip.value = l ? l.tip : 0; if (l) this.u.fall.value.set(...l.d); const D = c.hs?.drape; this.u.drape.value = D && !this.rested && (!STYLES[this.style]?.shape || STYLES[this.style].twist) ? 1 : 0; if (D) { this.u.ahead.value.set(...c.hs.ahead); this.u.tubes.value = D.length; D.forEach(([a, r, b, q], i) => { this.u.tA.value[i].set(...a, r); this.u.tB.value[i].set(...b, q); }); } } else { put(this.u.sway.value, c.ix.hair_fringe_c); if (this.neck) { put(this.u.nape.value, c.ix.neck_02); const A = this.u.nape.value.elements, E = put(this.t2 ??= new THREE.Matrix4(), c.ix.neck_01).elements, t = this.neck.t; for (let i = 0; i < 16; i++) A[i] = E[i] + (A[i] - E[i]) * t; } const f = !this.beard && c.hs?.flop; if (f) this.u.flop.value.set(f[0], f[1], f[2]); else this.u.flop.value.set(0, 0, 0); } }
  ribbons(lod) {
    const { P, A, O8, n, m } = this.g, c = this.c, [want, K] = (this.beard ? RIBB : RIB)[lod], N = Math.min(want, n), nv = N * K * 2, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Uint16Array(nv * 4), J = new Uint8Array(nv * 4), W = new Uint8Array(nv * 4), idx = new Uint32Array(N * (K - 1) * 6), T = this.u.tone.value.toArray(), hc = this.u.hc0.value.toArray(), by = this.u.by.value, C = this.geo.attributes.aC?.array, aA = this.geo.attributes.aA.array, hd = c.ix.head, fr = c.ix.hair_fringe_c, wd = this.g.thick * Math.pow(n / N, .72); let q = 0;
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) {
      const f = k / (K - 1) * (m - 1), a = Math.min(m - 2, f | 0), t = f - a, o = (i * m + a) * 3, u = k / (K - 1), p = [0, 1, 2].map(e => P[o + e] * (1 - t) + P[o + e + 3] * t), d = [0, 1, 2].map(e => P[o + e + 3] - P[o + e]), r = p.map((x, e) => (x - hc[e]) * (e === 1 && x < hc[1] ? .15 : 1)), s = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]], l = Math.hypot(...s) || 1, w = (p[1] < this.u.hood.value.x && p[2] < this.u.hood.value.y ? 0 : wd) * A[i * 4 + 1] * (1 - .75 * Math.max(0, (u - .5) * 2) ** 2), rl = Math.hypot(...r) || 1, sh = (.62 + .7 * A[i * 4]) * (.35 + .65 * Math.min(1, O8[(i * m + a) * 4] / 70));
      let j = [hd, 0, 0, 0], ww = [255, 0, 0, 0]; if (this.long) { const L = C[i * 3 + 2]; if (L >= 0) { let g = 0; for (let e = 0; e < 4; e++) if (p[1] < by[e + 1]) g = e + 1; const x = g < 4 ? Math.max(0, Math.min(1, (by[g] - p[1]) / (by[g] - by[g + 1]))) : 0, h = Math.min(4, g + 1), z = p[1] > by[0]; if (!z) { const X = C[i * 3] * 5, Y = C[i * 3 + 1] * 5; j = [this.bones[X + g], this.bones[X + h], this.bones[Y + g], this.bones[Y + h]]; ww = [(1 - L) * (1 - x), (1 - L) * x, L * (1 - x), L * x].map(v => Math.round(v * 255)); ww[0] += 255 - ww.reduce((a, b) => a + b); } } } else { const v = Math.round(u * u * Math.max(0, aA[i * 4 + 3]) * .6 * 255); j = [hd, v ? fr : 0, 0, 0]; ww = [255 - v, v, 0, 0]; if (this.neck) { const q = Math.round(this.neck.W[i * 4 + 3] * u * 255), h = Math.round(q * this.neck.t); if (q) { j = [hd, c.ix.neck_02, c.ix.neck_01, 0]; ww = [255 - q, h, q - h, 0]; } } }
      const tip = (((i * 7919) % 97) / 97 - .5) * .5;
      for (const e of [-1, 1]) { const v = q * 3, rn = Math.hypot(1, e * .7 + tip); for (let x = 0; x < 3; x++) { pos[v + x] = p[x] + this.went(i, u, x) + s[x] / l * w * e; nor[v + x] = (r[x] / rl + s[x] / l * (e * .7 + tip)) / rn; col[q * 4 + x] = Math.min(65535, Math.round(T[x] * sh * 1.05 * 65535)); } col[q * 4 + 3] = 65535; uv[q * 2] = e > 0 ? 1 : 0; uv[q * 2 + 1] = u; J.set(j, q * 4); W.set(ww, q * 4); q++; }
      if (k < K - 1) { const b = (i * K + k) * 2; idx.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], (i * (K - 1) + k) * 6); }
    }
    return { pos, nor, uv, col, J, W, idx, per: K * 2 };
  }
  moved(h, d) { const B = this.g.B, N = h.pos.length / 3 / h.per, D = new Float32Array(N * 3); let sum = 0; for (let i = 0; i < N; i++) { const a = B[i * 5] * 3, b = B[i * 5 + 1] * 3, c = B[i * 5 + 2] * 3, u = B[i * 5 + 3], v = B[i * 5 + 4]; for (let e = 0; e < 3; e++) D[i * 3 + e] = d[a + e] * (1 - u - v) + d[b + e] * u + d[c + e] * v; sum += Math.hypot(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]); } const k = [], v = []; if (sum / N < 2.5e-4) return [k, v]; for (let i = 0; i < N; i++) if (Math.hypot(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]) > 2e-4) for (let q = 0; q < h.per; q++) { k.push(i * h.per + q); v.push(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]); } return [k, v]; }
}
const RIB = [[9000, 8], [4200, 7], [2600, 6], [900, 5]], RIBB = [[3200, 4], [1800, 4], [1000, 4], [400, 3]];
export const ribbonTris = (lod, beard) => { const R = (beard ? RIBB : RIB)[lod]; return R[0] * (R[1] - 1) * 2; };
