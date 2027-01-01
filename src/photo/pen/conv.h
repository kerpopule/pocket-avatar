// Convolutions on the processor, four numbers at a time. Pictures lie as [row][column][channels], channels filled up to a multiple of 4.
// 3 x 3 at full size goes through Winograd's F(4 x 4, 3 x 3): 2.25 multiplications for a number instead of 9.
#include <wasm_simd128.h>
#define OUT __attribute__((visibility("default")))
#define IN static inline __attribute__((always_inline))
typedef v128_t V;
typedef __INT32_TYPE__ i32;
typedef __UINT8_TYPE__ u8;
#define L(p) wasm_v128_load(p)
#define S(p, v) wasm_v128_store(p, v)
#define D(x) wasm_f32x4_splat(x)
#define ADD wasm_f32x4_add
#define SUB wasm_f32x4_sub
#define MUL wasm_f32x4_mul
#ifdef __wasm_relaxed_simd__
#define MAD(a, b, c) wasm_f32x4_relaxed_madd(a, b, c) // a * b + c
#else
#define MAD(a, b, c) ADD(MUL(a, b), c)
#endif
IN void copy(float *to, const float *from, int n) { __builtin_memcpy(to, from, n * 4); }
void *memcpy(void *d, const void *s, unsigned long n) { u8 *a = d; const u8 *b = s; while (n >= 16) { S(a, L(b)); a += 16; b += 16; n -= 16; } while (n--) *a++ = *b++; return d; }
void *memset(void *d, int c, unsigned long n) { u8 *a = d; while (n--) *a++ = c; return d; }

// out[rows][8] = a[rows][n] * b[n][8]
#define KERN(R, EACH)                                                                                                    \
  static __attribute__((noinline)) void k##R(const float *a, int as, const float *b, int n, float *o, int os) {             \
    EACH(ZERO) for (int i = 0; i < n; i++, b += 8) { V p = L(b), q = L(b + 4); EACH(STEP) } EACH(PUT)                       \
  }
#define ZERO(r) V x##r = D(0), y##r = D(0); const float *a##r = a + r * as;
#define STEP(r) { V s = wasm_v128_load32_splat(a##r + i); x##r = MAD(s, p, x##r); y##r = MAD(s, q, y##r); }
#define PUT(r) S(o + r * os, x##r); S(o + r * os + 4, y##r);
#define E1(f) f(0)
#define E2(f) E1(f) f(1)
#define E3(f) E2(f) f(2)
#define E4(f) E3(f) f(3)
#define E5(f) E4(f) f(4)
#define E6(f) E5(f) f(5)
KERN(1, E1) KERN(2, E2) KERN(3, E3) KERN(4, E4) KERN(5, E5) KERN(6, E6)
/** out[rows][cout] = a[rows][n] * b, b in panels of 8 columns. */
static void times(const float *a, int as, int rows, const float *b, int n, float *o, int cout) {
  for (int c = 0; c < cout; c += 8, b += n * 8)
    for (int r = 0; r < rows;) {
      int k = rows - r; if (k > 6) k = k == 8 ? 4 : k == 7 ? 4 : 6;
      const float *p = a + r * as; float *q = o + r * cout + c;
      switch (k) { case 1: k1(p, as, b, n, q, cout); break; case 2: k2(p, as, b, n, q, cout); break; case 3: k3(p, as, b, n, q, cout); break; case 4: k4(p, as, b, n, q, cout); break; case 5: k5(p, as, b, n, q, cout); break; default: k6(p, as, b, n, q, cout); }
      r += k;
    }
}
/** How many numbers the prepared weights take. kind 0: 3 x 3 at full size; else the plain way, k x k. */
OUT int room(int kind, int k, int in, int out) { in = (in + 3) & ~3; out = (out + 7) & ~7; return (kind ? k * k : 36) * in * out; }
static const float G[6][3] = {{.25f, 0, 0}, {-1 / 6.f, -1 / 6.f, -1 / 6.f}, {-1 / 6.f, 1 / 6.f, -1 / 6.f}, {1 / 24.f, 1 / 12.f, 1 / 6.f}, {1 / 24.f, -1 / 12.f, 1 / 6.f}, {0, 0, 1}};
/** w: [out][in][k][k] as in PyTorch. where: the column each input channel really lies in. */
OUT void prepare(int kind, int k, int in, int out, const float *w, const i32 *where, int wide, float *to) {
  int O = (out + 7) & ~7, K = kind ? k * k : 36; memset(to, 0, (unsigned long)K * wide * O * 4);
  for (int o = 0; o < out; o++) for (int i = 0; i < in; i++, w += k * k) {
    int c = where[i], at = (o >> 3) * 8 * wide + c * 8 + (o & 7);
    if (kind) for (int t = 0; t < K; t++) to[(o >> 3) * 8 * wide * K + (t * wide + c) * 8 + (o & 7)] = w[t];
    else { float a[6][3]; for (int y = 0; y < 6; y++) for (int x = 0; x < 3; x++) a[y][x] = G[y][0] * w[x] + G[y][1] * w[3 + x] + G[y][2] * w[6 + x];
      for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) to[(y * 6 + x) * wide * O + at] = a[y][0] * G[x][0] + a[y][1] * G[x][1] + a[y][2] * G[x][2]; }
  }
}
/** What comes after a convolution: shift, then onto `add`, scale and shift by `film`, then bent (0.2 below nothing). both: also bent, next to the plain one. */
typedef struct { const float *bias, *add, *film; int bend, C; float *both; } After;
IN void after(float *y, V v, int o, int c, const After *q) {
  v = ADD(v, L(q->bias + c));
  if (q->add) v = ADD(v, L(q->add + o + c));
  if (q->film) v = ADD(MAD(v, L(q->film + c), v), L(q->film + q->C + c));
  V low = MUL(v, D(.2f)), b = wasm_f32x4_pmax(low, v);
  if (q->both) S(q->both + o + c, b);
  S(y + o + c, q->bend ? b : v);
}
#define B6(a, s)                                                                                                         \
  { V p = a[0], q = a[s], r = a[2 * s], t = a[3 * s], u = a[4 * s], w = a[5 * s];                                             \
    V e = MAD(r, D(-4), u), f = MAD(q, D(-4), t), g = SUB(u, r), h = MUL(SUB(t, q), D(2));                                      \
    a[0] = ADD(MAD(p, D(4), MUL(r, D(-5))), u); a[s] = ADD(e, f); a[2 * s] = SUB(e, f); a[3 * s] = ADD(g, h); a[4 * s] = SUB(g, h);  \
    a[5 * s] = ADD(MAD(q, D(4), MUL(t, D(-5))), w); }
#define A6(a, s, o, t)                                                                                                   \
  { V p_ = a[0], q_ = a[s], r_ = a[2 * s], u_ = a[3 * s], v_ = a[4 * s], w_ = a[5 * s], e_ = ADD(q_, r_), f_ = SUB(q_, r_), g_ = ADD(u_, v_), h_ = SUB(u_, v_); \
    (o)[0] = ADD(ADD(p_, e_), g_); (o)[t] = MAD(h_, D(2), f_); (o)[2 * (t)] = MAD(g_, D(4), e_); (o)[3 * (t)] = ADD(MAD(h_, D(8), f_), w_); }
/** 3 x 3. W, H: multiples of 4; in: a multiple of 4; out too. space: room for one row of tiles. */
OUT void conv3(const float *w, const float *x, float *y, int W, int H, int in, int out, const float *bias, const float *add, const float *film, int bend, float *both, float *space) {
  int T = W / 4, O = (out + 7) & ~7, P = W + 2; float *strip = space, *a = strip + 6 * P * in, *b = a + 36 * T * in; After q = {bias, add, film, bend, out, both};
  for (int ty = 0; ty < H; ty += 4) {
    for (int r = 0; r < 6; r++) { int Y = ty + r - 1; float *s = strip + r * P * in; if (Y < 0 || Y >= H) memset(s, 0, P * in * 4); else { for (int c = 0; c < in; c += 4) { S(s + c, D(0)); S(s + (P - 1) * in + c, D(0)); } copy(s + in, x + Y * W * in, W * in); } }
    for (int t = 0; t < T; t++) for (int c = 0; c < in; c += 4) {
      V m[36]; const float *s = strip + t * 4 * in + c;
      for (int r = 0; r < 6; r++) { for (int k = 0; k < 6; k++) m[r * 6 + k] = L(s + (r * P + k) * in); V *z = m + r * 6; B6(z, 1) }
      for (int k = 0; k < 6; k++) { V *z = m + k; B6(z, 6) }
      for (int k = 0; k < 36; k++) S(a + (k * T + t) * in + c, m[k]);
    }
    for (int k = 0; k < 36; k++) times(a + k * T * in, in, T, w + k * in * O, in, b + k * T * O, O);
    for (int t = 0; t < T; t++) for (int c = 0; c < out; c += 4) {
      V m[36], n[24], o[4]; for (int k = 0; k < 36; k++) m[k] = L(b + (k * T + t) * O + c);
      for (int k = 0; k < 6; k++) { V *z = m + k, *u = n + k; A6(z, 6, u, 6) }
      for (int r = 0; r < 4; r++) { V *z = n + r * 6; A6(z, 1, o, 1) for (int k = 0; k < 4; k++) after(y, o[k], ((ty + r) * W + t * 4 + k) * out, c, &q); }
    }
  }
}
/** The plain way: k x k, every `two`th spot. */
OUT void convk(const float *w, const float *x, float *y, int W, int H, int k, int two, int in, int out, const float *bias, const float *add, const float *film, int bend, float *both, float *space) {
  int U = W / two, O = (out + 7) & ~7, n = k * k * in, e = k >> 1; float *o = space + U * n; After q = {bias, add, film, bend, out, both};
  for (int v = 0; v < H / two; v++) {
    const float *from = x + v * W * in;
    if (k > 1 || two > 1) { from = space; for (int u = 0; u < U; u++) for (int t = 0; t < k * k; t++) { int X = u * two + t % k - e, Y = v * two + t / k - e; float *s = space + u * n + t * in; if (X < 0 || Y < 0 || X >= W || Y >= H) memset(s, 0, in * 4); else copy(s, x + (Y * W + X) * in, in); } }
    times(from, n, U, w, n, o, O);
    for (int u = 0; u < U; u++) for (int c = 0; c < out; c += 4) after(y, L(o + u * O + c), (v * U + u) * out, c, &q);
  }
}
