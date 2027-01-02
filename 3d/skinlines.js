export const LINES = `
varying vec3 vSpot; uniform vec4 wrk[ 5 ]; uniform float wrkOn; float wrDeep = 0.;
float wrG( float d, float r ) { return exp( - d * d / ( r * r ) ); }
float wrSeg( vec2 p, vec2 a, vec2 b, inout float t ) { vec2 q = b - a, o = p - a; float h = clamp( dot( o, q ) / dot( q, q ), 0., 1. ); t = h; o -= q * h; return length( o ) * sign( o.x * -q.y + o.y * q.x ); }

float wrHeight( vec3 u ) {
  float x = abs( u.x ), y = u.y, h = 0., t, d; bool l = u.x > 0.; float front = smoothstep( -58., -40., u.z );
  { float a = wrk[ 0 ].x * wrG( u.x, 24. ) + ( l ? wrk[ 0 ].y : wrk[ 0 ].z ) * wrG( x - 38., 19. ); if ( a > .01 ) { float p = ( y - 108. + 1.3 * sin( u.x * .11 + 1. ) + .7 * sin( u.x * .31 ) + .0035 * x * x ) / 9.5, k = sin( 3.14159 * p ); h += a * .55 * smoothstep( 104., 111., y ) * smoothstep( 152., 138., y ) * ( .25 * cos( 6.28318 * p ) * -1. - ( .8 + .2 * sin( u.x * .2 + floor( p + .5 ) * 2. ) ) * exp( - k * k / .05 ) ); } }
  { float a = wrk[ 0 ].w; if ( a > .01 && x < 24. ) { d = x - 6.5 - .10 * ( y - 92. ); float w = smoothstep( 82., 90., y ) * smoothstep( 113., 99., y ); h += a * w * ( - .5 * wrG( d + .5 * sin( y * .35 ), 1.7 ) + .3 * wrG( d - 4.5, 3. ) + .30 * wrG( x, 3. ) ); h -= a * .4 * wrG( y - 81. + .05 * x * x, 1.2 ) * smoothstep( 9., 5., x ); } }
  { float a = l ? wrk[ 1 ].x : wrk[ 1 ].y; if ( a > .01 && x > 44. ) { vec2 q = vec2( x - 47., y - 72. + .25 * ( - u.z - 30. ) * 0. ); float s = - u.z * .55 - 15.; q.x += max( 0., s ) * .5; float r = length( q ), w = smoothstep( 4., 9., r ) * smoothstep( 23., 11., r ); for ( int i = 0; i < 4; i ++ ) { float an = - .62 + float( i ) * .36 + .008 * r; h -= a * w * ( i == 1 || i == 2 ? .34 : .22 ) * wrG( dot( q, vec2( - sin( an ), cos( an ) ) ), .95 ); } } }
  { float a = l ? wrk[ 1 ].z : wrk[ 1 ].w; if ( a > .01 && x < 20. ) { float w = smoothstep( 44., 50., y ) * smoothstep( 74., 66., y ) * smoothstep( 1., 5., x ) * smoothstep( 19., 13., x ), p = ( y + .75 * x + .9 * sin( x * .6 + y * .4 ) - 56. ) / 5.6; h += a * w * ( .22 * cos( 6.28318 * p ) ); } }
  { float a = l ? wrk[ 2 ].x : wrk[ 2 ].y; if ( a > .01 && y < 44. && y > -14. ) { vec2 p = vec2( x, y ), A = vec2( 17., 40. ), B = vec2( 21., 29. ), C = vec2( 28., 14. ), D = vec2( 32.5, 2. ), E = vec2( 33.5, -8. ); float e = 0., o; d = wrSeg( p, A, B, t ); e = t * .25; o = wrSeg( p, B, C, t ); if ( abs( o ) < abs( d ) ) { d = o; e = .25 + .25 * t; } o = wrSeg( p, C, D, t ); if ( abs( o ) < abs( d ) ) { d = o; e = .5 + .25 * t; } o = wrSeg( p, D, E, t ); if ( abs( o ) < abs( d ) ) { d = o; e = .75 + .25 * t; } float w = smoothstep( 0., .14, e ) * smoothstep( .95, .45, e ); h += a * w * front * ( - .8 * wrG( d, 3. ) - .08 * wrG( d, 1.2 ) + .55 * wrG( d - 5.5, 4.5 ) ); } }
  { float a = l ? wrk[ 2 ].z : wrk[ 2 ].w; if ( a > .01 && y < 4. ) { d = wrSeg( vec2( x, y ), vec2( 26.5, -4. ), vec2( 31., -24. ), t ); h += a * smoothstep( 0., .2, t ) * smoothstep( 1., .5, t ) * front * ( - .7 * wrG( d, 1.4 ) + .35 * wrG( d - 4., 3. ) ); } }
  { float a = l ? wrk[ 3 ].x : wrk[ 3 ].y; if ( a > .01 ) { d = x - 30.5 + .035 * ( y + 1. ) * ( y + 1. ); h -= a * .5 * wrG( d, 1.1 ) * wrG( y + 1., 7. ) * front; } }
  { float a = l ? wrk[ 3 ].z : wrk[ 3 ].w; if ( a > .01 ) { float c = x - 30.; h += a * wrG( c, 14. ) * ( - .45 * wrG( y - 58.5 - .014 * c * c, 1. ) + .3 * wrG( y - 61.8 - .014 * c * c, 1.6 ) - .25 * wrG( y - 54.5 - .012 * c * c + .12 * c, .9 ) ); } }
  { float a = wrk[ 4 ].x; if ( a > .01 && y < -8. ) { h -= a * .6 * wrG( y + 15.5 + .012 * x * x, 1.8 ) * wrG( x, 15. ); vec2 q = u.xy * .85; float n = sin( q.x * 1.7 + sin( q.y * 1.3 ) * 1.4 ) * sin( q.y * 1.9 + sin( q.x * 1.1 ) * 1.6 ); h += a * .22 * n * wrG( length( vec2( x, y + 29. ) ), 12. ); } }
  return h;
}
vec3 wrBend( vec3 n, float side ) {
  vec3 dx = dFdx( vSpot ), dy = dFdy( vSpot ); float h = wrHeight( vSpot ), hx = wrHeight( vSpot + dx ) - h, hy = wrHeight( vSpot + dy ) - h; wrDeep = clamp( - h, 0., 1.2 );
  vec3 px = dFdx( - vViewPosition ) * 1000., py = dFdy( - vViewPosition ) * 1000., a = cross( py, n ), b = cross( n, px ); float det = dot( px, a ) * side; return normalize( abs( det ) * n - sign( det ) * ( hx * a + hy * b ) );
}
`;
export function spots(c, p) {
  const { s, low, z } = faceFrame(c, p), V = p.V0, o = new Float32Array(p.nr * 3); for (let k = 0; k < p.nr; k++) { const a = p.rv[k] * 3; o[k * 3] = V[a] * s; o[k * 3 + 1] = (V[a + 1] - low) * s; o[k * 3 + 2] = (V[a + 2] - z) * s; } return o;
}
export function faceFrame(c, p) {
  const V = p.V0, i = n => c.ix[n] * 3, e = c.H[i('eye_l') + 1]; let low = 9, z = 0; {
    const up = c.H[i('lip_upper') + 1], zl = c.H[i('lip_upper') + 2]; low = up - (e - up) * .0995; let m = -9; for (let k = 0; k < p.n; k++) if (Math.abs(V[k * 3]) < .003 && Math.abs(V[k * 3 + 1] - low - .007) < .004) m = Math.max(m, V[k * 3 + 2]); z = m > -9 ? m : zl; }
  return { s: 73.9 / (e - low), low, z };
}
