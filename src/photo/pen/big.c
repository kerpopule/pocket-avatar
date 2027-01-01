// The makers' big drawing network on the processor, for the few pictures a new photo needs once (big.ts). Same arithmetic as draw.ts on the graphics chip.
// Three dimensions are done as two: the plane before, the plane itself and the one behind it lie next to each other as channels.
#include "conv.h"
#define AT(p, i) wasm_f32x4_extract_lane(p, i)
/** Where a convolution reads: W x H spots as they come out, `in` channels (filled up) from `off` on, of `cx`; enlarged `up` times; planes 3: with the neighbours `skip` numbers before and after, if there are any. */
typedef struct { const float *x; int W, H, in, cx, off, up, planes, skip, before, behind, bend; } From;
IN void row(const From *f, int Y, float *to) { // one row with a spot of nothing at both ends
  int all = f->in * f->planes, P = f->W + 2;
  if (Y < 0 || Y >= f->H) { memset(to, 0, P * all * 4); return; }
  memset(to, 0, all * 4); memset(to + (P - 1) * all, 0, all * 4);
  for (int p = 0; p < f->planes; p++) {
    int z = f->planes == 1 ? 0 : p - 1, none = (z < 0 && !f->before) || (z > 0 && !f->behind);
    const float *x = f->x + z * f->skip + (Y / f->up) * (f->W / f->up) * f->cx + f->off; float *o = to + all + p * f->in;
    for (int X = 0; X < f->W; X++, o += all) {
      if (none) { for (int c = 0; c < f->in; c += 4) S(o + c, D(0)); continue; }
      const float *s = x + X / f->up * f->cx;
      if (f->bend) for (int c = 0; c < f->in; c += 4) { V v = L(s + c); S(o + c, wasm_f32x4_pmax(MUL(v, D(.2f)), v)); } else for (int c = 0; c < f->in; c += 4) S(o + c, L(s + c));
    }
  }
}
/** Weights of eight bits to what conv needs: [36][in * planes][out]. */
OUT void unpack(const signed char *w, const float *scale, int out, int in, int planes, float *to) {
  int I = (in + 3) & ~3, all = I * planes, O = (out + 7) & ~7, step = all * O; memset(to, 0, 144ul * step);
  for (int o = 0; o < out; o++) { float s = scale[o];
    for (int i = 0; i < in; i++) for (int z = 0; z < planes; z++, w += 9) {
      V a[6], r0 = wasm_f32x4_make(w[0] * s, w[1] * s, w[2] * s, 0), r1 = wasm_f32x4_make(w[3] * s, w[4] * s, w[5] * s, 0), r2 = wasm_f32x4_make(w[6] * s, w[7] * s, w[8] * s, 0);
      for (int y = 0; y < 6; y++) a[y] = ADD(ADD(MUL(r0, D(G[y][0])), MUL(r1, D(G[y][1]))), MUL(r2, D(G[y][2])));
      float *t = to + (o >> 3) * 8 * all + (z * I + i) * 8 + (o & 7);
      for (int y = 0; y < 6; y++) { float p = AT(a[y], 0), q = AT(a[y], 1), u = AT(a[y], 2), m = (p + u) * (-1 / 6.f), n = p * (1 / 24.f) + u * (1 / 6.f);
        t[0] = p * .25f; t[step] = m - q * (1 / 6.f); t[2 * step] = m + q * (1 / 6.f); t[3 * step] = n + q * (1 / 12.f); t[4 * step] = n - q * (1 / 12.f); t[5 * step] = u; t += 6 * step; }
    }
  }
}
#define BAND 256 // tiles at a time: the numbers of one of the 36 products stay near the processor, and the weights are fetched once for many
OUT int rows(int W) { int T = W / 4, r = BAND / T; return (r < 1 ? 1 : r) * 4; }
OUT int space(int W, int H, int in, int out) { int r = rows(W); if (r > H) r = H; return 6 * (W + 2) * in + 36 * (W / 4) * (r / 4) * (in + ((out + 7) & ~7)) + 64; }
/** Rows y0 to y1 of a 3 x 3 convolution. low: what is below nothing is multiplied by it (1: stays). to: its first row is y0. */
OUT void conv(const float *w, const From *f, int out, const float *bias, int y0, int y1, float *to, int stride, float low, const float *add, float *space_) {
  int W = f->W, in = f->in * f->planes, T = W / 4, O = (out + 7) & ~7, P = W + 2, step = rows(W); out = (out + 3) & ~3; float *strip = space_, *a = strip + 6 * P * in; V lo = D(low);
  for (int b0 = y0; b0 < y1; b0 += step) {
    int R = (y1 - b0 < step ? y1 - b0 : step) / 4, N = R * T; float *b = a + 36 * N * in;
    for (int r = 0; r < R; r++) {
      for (int k = 0; k < 6; k++) row(f, b0 + r * 4 + k - 1, strip + k * P * in);
      for (int t = 0; t < T; t++) for (int c = 0; c < in; c += 4) {
        V m[36]; const float *s = strip + t * 4 * in + c;
        for (int q = 0; q < 6; q++) { for (int k = 0; k < 6; k++) m[q * 6 + k] = L(s + (q * P + k) * in); V *z = m + q * 6; B6(z, 1) }
        for (int k = 0; k < 6; k++) { V *z = m + k; B6(z, 6) }
        for (int k = 0; k < 36; k++) S(a + (k * N + r * T + t) * in + c, m[k]);
      }
    }
    for (int k = 0; k < 36; k++) times(a + k * N * in, in, N, w + k * in * O, in, b + k * N * O, O);
    for (int r = 0; r < R; r++) for (int t = 0; t < T; t++) for (int c = 0; c < out; c += 4) {
      V m[36], n[24], o[4], shift = L(bias + c); for (int k = 0; k < 36; k++) m[k] = L(b + (k * N + r * T + t) * O + c);
      for (int k = 0; k < 6; k++) { V *z = m + k, *u = n + k; A6(z, 6, u, 6) }
      for (int q = 0; q < 4; q++) { V *z = n + q * 6; A6(z, 1, o, 1) int at = ((b0 + r * 4 + q) * W + t * 4) * stride + c; for (int k = 0; k < 4; k++, at += stride) {
        V v = ADD(o[k], shift); v = wasm_f32x4_pmax(MUL(v, lo), v); if (add) v = ADD(v, L(add + at)); S(to + at - y0 * W * stride, v); } }
    }
  }
}
/** Every spot for itself. w: [in][out] in panels of eight, from `times_`. */
OUT void panel(const float *w, int out, int in, float *to) { int I = (in + 3) & ~3, O = (out + 7) & ~7; memset(to, 0, 4ul * I * O); for (int o = 0; o < out; o++) for (int i = 0; i < in; i++) to[(o >> 3) * 8 * I + i * 8 + (o & 7)] = *w++; }
OUT void each(const float *w, const float *x, int n, int in, int out, const float *bias, float *to) {
  for (int i = 0; i < n; i += 64) { int k = n - i < 64 ? n - i : 64; times(x + i * in, in, k, w, in, to + i * out, out); if (bias) for (int j = i; j < i + k; j++) for (int c = 0; c < out; c += 4) S(to + j * out + c, ADD(L(to + j * out + c), L(bias + c))); } }
/** 2 x 2 to one, into `stride` from `to` on. */
OUT void half(const float *x, int W, int H, int c, float *to, int stride) {
  for (int y = 0; y < H / 2; y++) for (int i = 0; i < W / 2; i++) for (int k = 0; k < c; k += 4) { const float *p = x + (2 * y * W + 2 * i) * c + k; S(to + (y * (W / 2) + i) * stride + k, MUL(ADD(ADD(L(p), L(p + c)), ADD(L(p + W * c), L(p + W * c + c))), D(.25f))); } }
/** The average of every channel, and one over its spread. */
OUT void norm(const float *x, int n, int c, float *to) {
  for (int k = 0; k < c; k += 4) { V s = D(0), q = D(0); for (int i = 0; i < n; i += 256) { V a = D(0), b = D(0); for (int j = i; j < i + 256 && j < n; j++) { V v = L(x + j * c + k); a = ADD(a, v); b = MAD(v, v, b); } s = ADD(s, a); q = ADD(q, b); }
    V m = wasm_f32x4_div(s, D(n)), v = wasm_f32x4_pmax(D(0), SUB(wasm_f32x4_div(q, D(n)), MUL(m, m))); S(to + k, m); S(to + c + k, wasm_f32x4_div(D(1), wasm_f32x4_sqrt(ADD(v, D(1e-5f))))); } }
/** Rows y0 to y1: even, then the brightness and shift of that spot (gb, its first row is y0). twice: x is half as large. to: its first row is y0. */
OUT void spade(const float *x, const float *st, const float *gb, int W, int y0, int y1, int c, int twice, float low, float *to) { V lo = D(low);
  for (int y = y0; y < y1; y++) for (int i = 0; i < W; i++, gb += 2 * c, to += c) { const float *p = x + (twice ? (y / 2) * (W / 2) + i / 2 : y * W + i) * c;
    for (int k = 0; k < c; k += 4) { V n = MUL(SUB(L(p + k), L(st + k)), L(st + c + k)), v = ADD(MAD(n, L(gb + k), n), L(gb + c + k)); S(to + k, wasm_f32x4_pmax(MUL(v, lo), v)); } } }

IN V e4(V x) { x = wasm_f32x4_pmax(x, D(-87)); V n = wasm_f32x4_nearest(MUL(x, D(1.44269504f))), r = ADD(x, MUL(n, D(-.693359375f))); r = ADD(r, MUL(n, D(2.12194440e-4f)));
  V p = D(1.3981999e-3f); p = ADD(MUL(p, r), D(8.3737559e-3f)); p = ADD(MUL(p, r), D(4.1666519e-2f)); p = ADD(MUL(p, r), D(1.6666577e-1f)); p = ADD(MUL(p, r), D(.5f)); p = ADD(MUL(p, r), D(1)); p = ADD(MUL(p, r), D(1));
  return MUL(p, wasm_i32x4_shl(wasm_i32x4_add(wasm_i32x4_trunc_sat_f32x4(n), wasm_i32x4_splat(127)), 23)); }
#define Z 16
#define M 64
/** What the movement network gets: for every spot of the room the 22 ways it may have come, with the look of where it came from.
 *  bells: [21][driven, source][Z + M + M] how near a row, line or plane is to a point; kp: [21][source xyz0, driven xyz0]; to: [Z][M][M][cx] from off on. */
OUT void ways(const float *small, const float *kp, const float *bells, float *to, int cx, int off) {
  for (int z = 0; z < Z; z++) for (int y = 0; y < M; y++) for (int x = 0; x < M; x++) { float *o = to + ((z * M + y) * M + x) * cx + off, a[112] = {0};
    for (int k = 0; k < 22; k++) { float qx = x, qy = y, qz = z, h = 0; 
      if (k) { const float *b = bells + (k - 1) * 2 * (Z + M + M), *c = b + Z + M + M, *p = kp + (k - 1) * 8; h = b[z] * b[Z + y] * b[Z + M + x] - c[z] * c[Z + y] * c[Z + M + x]; qx += (p[0] - p[4]) * 31.5f; qy += (p[1] - p[5]) * 31.5f; qz += (p[2] - p[6]) * 7.5f; }
      // from corners to the middle of spots
      float gx = qx * (M / (M - 1.f)) - .5f, gy = qy * (M / (M - 1.f)) - .5f, gz = qz * (Z / (Z - 1.f)) - .5f;
      float fx = __builtin_floorf(gx), fy = __builtin_floorf(gy), fz = __builtin_floorf(gz); int ix = fx, iy = fy, iz = fz; float wx = gx - fx, wy = gy - fy, wz = gz - fz; V s = D(0);
      for (int n = 0; n < 8; n++) { int X = ix + (n & 1), Y = iy + (n >> 1 & 1), Q = iz + (n >> 2); if (X < 0 || Y < 0 || Q < 0 || X >= M || Y >= M || Q >= Z) continue;
        s = ADD(s, MUL(L(small + ((Q * M + Y) * M + X) * 4), D((n & 1 ? wx : 1 - wx) * (n & 2 ? wy : 1 - wy) * (n & 4 ? wz : 1 - wz)))); }
      a[k * 5] = h; S(a + k * 5 + 1, s); }
    copy(o, a, 112); } }
/** The most likely mixture of those ways: where every spot of the room comes from. mask: [Z][M][M][24]; to: [Z][M][M][4] */
OUT void flow(const float *mask, const float *kp, float *to) {
  for (int z = 0; z < Z; z++) for (int y = 0; y < M; y++) for (int x = 0; x < M; x++, mask += 24, to += 4) { float top = -1e9f, e[24], sum = 0; for (int k = 0; k < 22; k++) if (mask[k] > top) top = mask[k];
    for (int k = 0; k < 24; k += 4) S(e + k, e4(SUB(L(mask + k), D(top)))); V f = D(0); for (int k = 0; k < 22; k++) { sum += e[k]; if (k) f = ADD(f, MUL(D(e[k]), SUB(L(kp + (k - 1) * 8), L(kp + (k - 1) * 8 + 4)))); }
    S(to, ADD(wasm_f32x4_make(x * (2.f / (M - 1)) - 1, y * (2.f / (M - 1)) - 1, z * (2.f / (Z - 1)) - 1, 0), MUL(f, D(1 / sum)))); } }
/** What was hidden before, by all planes: 7 x 7. x: [Z][M][M][c], k: [Z][49][c]; to: [M][M], before the curve. */
OUT void hidden(const float *x, const float *k, int c, float *to) {
  for (int y = 0; y < M; y++) for (int i = 0; i < M; i++) { V s = D(0); for (int z = 0; z < Z; z++) for (int q = 0; q < 49; q++) { int Y = y + q / 7 - 3, X = i + q % 7 - 3; if (X < 0 || Y < 0 || X >= M || Y >= M) continue;
      const float *a = x + ((z * M + Y) * M + X) * c, *b = k + (z * 49 + q) * c; for (int j = 0; j < c; j += 4) s = MAD(L(a + j), L(b + j), s); }
    to[y * M + i] = AT(s, 0) + AT(s, 1) + AT(s, 2) + AT(s, 3); } }
/** The look, moved: [Z][M][M][32] to [M][M][Z * 32] */
OUT void moved(const float *feat, const float *f, float *to) {
  for (int z = 0; z < Z; z++) for (int y = 0; y < M; y++) for (int x = 0; x < M; x++, f += 4) { float *o = to + (y * M + x) * Z * 32 + z * 32; float gx = ((f[0] + 1) * M - 1) * .5f, gy = ((f[1] + 1) * M - 1) * .5f, gz = ((f[2] + 1) * Z - 1) * .5f;
    float fx = __builtin_floorf(gx), fy = __builtin_floorf(gy), fz = __builtin_floorf(gz); int ix = fx, iy = fy, iz = fz; float wx = gx - fx, wy = gy - fy, wz = gz - fz; V a[8]; for (int j = 0; j < 8; j++) a[j] = D(0);
    for (int n = 0; n < 8; n++) { int X = ix + (n & 1), Y = iy + (n >> 1 & 1), Q = iz + (n >> 2); if (X < 0 || Y < 0 || Q < 0 || X >= M || Y >= M || Q >= Z) continue;
      V w = D((n & 1 ? wx : 1 - wx) * (n & 2 ? wy : 1 - wy) * (n & 4 ? wz : 1 - wz)); const float *p = feat + ((Q * M + Y) * M + X) * 32; for (int j = 0; j < 8; j++) a[j] = MAD(L(p + j * 4), w, a[j]); }
    for (int j = 0; j < 8; j++) S(o + j * 4, a[j]); } }
OUT void dim(float *x, int n, int c, const float *by) { for (int i = 0; i < n; i++) for (int k = 0; k < c; k += 4, x += 4) S(x, MUL(L(x), D(by[i]))); }
/** 2 x 2 pixels from every spot of W x W. */
OUT void image(const float *x, int W, u8 *to) {
  for (int y = 0; y < W; y++) for (int i = 0; i < W; i++, x += 12) { float v[12]; for (int k = 0; k < 12; k += 4) S(v + k, MUL(D(255), wasm_f32x4_div(D(1), ADD(D(1), e4(wasm_f32x4_neg(L(x + k))))))); 
    for (int k = 0; k < 4; k++) { u8 *p = to + ((y * 2 + k / 2) * 2 * W + i * 2 + k % 2) * 4; for (int c = 0; c < 3; c++) p[c] = (u8)(v[c * 4 + k] + .5f); p[3] = 255; } } }
