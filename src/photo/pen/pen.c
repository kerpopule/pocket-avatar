// The light painter on the processor: the same steps as light.ts runs on the graphics chip, in the same order. pen.ts calls them.
#include "conv.h"
#define A __attribute__((aligned(16)))
IN float f1(V v) { return wasm_f32x4_extract_lane(v, 0); }
IN float sum(V v) { V a = ADD(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1)); return f1(ADD(a, wasm_i32x4_shuffle(a, a, 1, 0, 3, 2))); }
IN float dot2(const float *m, float x, float y) { return m[0] * x + m[1] * y; }
IN float mn(float a, float b) { return a < b ? a : b; }
IN float mx(float a, float b) { return a > b ? a : b; }
IN float lim(float x, float a, float b) { return mn(mx(x, a), b); }
/** e to the x, right to about six digits. */
IN V vexp(V x) {
  x = wasm_f32x4_pmin(D(87), wasm_f32x4_pmax(D(-87), x)); V n = wasm_f32x4_nearest(MUL(x, D(1.44269504f))), r = MAD(n, D(-0.693145752f), x); r = MAD(n, D(-1.42860677e-6f), r);
  V p = MAD(D(1 / 720.f), r, D(1 / 120.f)); p = MAD(p, r, D(1 / 24.f)); p = MAD(p, r, D(1 / 6.f)); p = MAD(p, r, D(.5f)); p = MAD(p, r, D(1)); p = MAD(p, r, D(1));
  return MUL(p, wasm_i32x4_shl(wasm_i32x4_add(wasm_i32x4_trunc_sat_f32x4(n), wasm_i32x4_splat(127)), 23));
}
IN float fexp(float x) { return f1(vexp(D(x))); }
IN float sig(float x) { return 1 / (1 + fexp(-x)); }
/** Between four spots of a picture: x and y in its own pixels, the middle of the first being 0. */
typedef struct { int a, b, c, d; V p, q, r, s; } Spot;
IN Spot spot(float x, float y, int W, int H) {
  x = lim(x, 0, W - 1); y = lim(y, 0, H - 1); int i = (int)x, j = (int)y, k = i < W - 1, l = j < H - 1 ? W : 0; float u = x - i, v = y - j;
  return (Spot){j * W + i, j * W + i + k, j * W + i + l, j * W + i + l + k, D((1 - u) * (1 - v)), D(u * (1 - v)), D((1 - u) * v), D(u * v)};
}
IN V MIX(Spot s, const float *t, int C, int c) { t += c; return MAD(L(t + s.a * C), s.p, MAD(L(t + s.b * C), s.q, MAD(L(t + s.c * C), s.r, MUL(L(t + s.d * C), s.s)))); }
IN V bytes(const u8 *p) { return wasm_f32x4_convert_i32x4(wasm_u32x4_extend_low_u16x8(wasm_u16x8_extend_low_u8x16(wasm_v128_load32_zero(p)))); }
IN V pic(const u8 *t, int W, int H, float x, float y) { Spot s = spot(x, y, W, H); return MUL(MAD(bytes(t + s.a * 4), s.p, MAD(bytes(t + s.b * 4), s.q, MAD(bytes(t + s.c * 4), s.r, MUL(bytes(t + s.d * 4), s.s)))), D(1 / 255.f)); }
IN V bend(V v) { return wasm_f32x4_pmax(MUL(v, D(.2f)), v); }

/** near and pull of the 21 points, each filled up to 24: how far they reach (0.5 / size squared), how strongly (e to the pull); near of the filling is 0, its strength too. */
static float near[24] A, pull[24] A, rest_;
OUT float *reach() { return near; }
OUT float *strength() { return pull; }
OUT void still(float v) { rest_ = v; }

/** The control points as fields, and how the surroundings moved with them: towards the first and towards the second picture. k: 65 x 4, own: 64 x 64 x 12, x: 64 x 64 x 40, drift: 64 x 64 x 4 */
OUT void points(const float *k, const float *own, float *x, float *drift) {
  float kx[24] A = {0}, ky[24] A = {0}, d[6][24] A = {{0}}; const float *s = k + 63 * 4, *t = k + 64 * 4;
  for (int i = 0; i < 21; i++) { kx[i] = k[i * 4]; ky[i] = k[i * 4 + 1]; for (int a = 0; a < 3; a++) { d[a][i] = k[(21 + i) * 4 + a] - k[i * 4 + a]; d[3 + a][i] = k[(42 + i) * 4 + a] - k[i * 4 + a]; } }
  for (int p = 0; p < 4096; p++, x += 40, own += 12, drift += 4) {
    float u = ((p & 63) + .5f) / 32 - 1, v = ((p >> 6) + .5f) / 32 - 1; V all = D(0), cx = all, cy = all, m[6] = {all, all, all, all, all, all};
    for (int i = 0; i < 24; i += 4) { V a = SUB(D(u), L(kx + i)), b = SUB(D(v), L(ky + i)), h = vexp(MUL(MAD(a, a, MUL(b, b)), SUB(D(0), L(near + i)))), w = MUL(h, L(pull + i)); S(x + i, h); all = ADD(all, w); cx = MAD(w, L(kx + i), cx); cy = MAD(w, L(ky + i), cy); for (int a_ = 0; a_ < 6; a_++) m[a_] = MAD(w, L(d[a_] + i), m[a_]); }
    float g = sum(all), e = 1 / (rest_ + g), fx = (u * g - sum(cx)) * e, fy = (v * g - sum(cy)) * e, a0 = sum(m[0]) * e + dot2(s, fx, fy), a1 = sum(m[1]) * e + dot2(s + 2, fx, fy), b0 = sum(m[3]) * e + dot2(t, fx, fy), b1 = sum(m[4]) * e + dot2(t + 2, fx, fy);
    x[21] = a0 * 8; x[22] = a1 * 8; x[23] = sum(m[2]) * e * 8; for (int c = 0; c < 12; c += 4) S(x + 24 + c, L(own + c)); x[36] = b0 * 8; x[37] = b1 * 8; x[38] = sum(m[5]) * e * 8; x[39] = 0; drift[0] = a0; drift[1] = a1; drift[2] = b0; drift[3] = b1;
  }
}
/** Onto `a` comes `u`, half its size, drawn out smoothly; then scale and shift, then bend. */
OUT void grow(const float *a, const float *u, float *y, int W, int H, int C, const float *film) {
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { Spot s = spot(i * .5f - .25f, j * .5f - .25f, W / 2, H / 2); for (int c = 0; c < C; c += 4, a += 4, y += 4) { V v = ADD(L(a), MIX(s, u, C, c)); if (film) v = ADD(MAD(v, L(film + c), v), L(film + C + c)); S(y, bend(v)); } }
}
/** What lies in the two pictures at the spots each place comes from. y: 128 x 128 x (2 * T + 8 + C), to: 128 x 128 x 4 */
OUT void fetch(const float *go, const float *drift, const float *a, const float *tex, const float *tex2, const float *low, const float *low2, float *y, float *to, int T, int C) {
  V h3 = wasm_f32x4_make(.5f, .5f, .5f, 0);
  for (int j = 0; j < 128; j++) for (int i = 0; i < 128; i++, to += 4) {
    Spot s = spot(i * .5f - .25f, j * .5f - .25f, 64, 64); V f = MAD(MIX(s, go, 4, 0), D(.1f), MIX(s, drift, 4, 0)); S(to, f);
    float u = (i + .5f) * 2 - .5f, v = (j + .5f) * 2 - .5f; Spot p = spot(u + 128 * to[0], v + 128 * to[1], 256, 256), q = spot(u + 128 * to[2], v + 128 * to[3], 256, 256);
    for (int c = 0; c < T; c += 4, y += 4) S(y, MIX(p, tex, T, c));
    for (int c = 0; c < T; c += 4, y += 4) S(y, MIX(q, tex2, T, c));
    S(y, SUB(MIX(p, low, 4, 0), h3)); S(y + 4, SUB(MIX(q, low2, 4, 0), h3)); y += 8; for (int c = 0; c < C; c += 4, y += 4) S(y, MIX(s, a, C, c));
  }
}
/** x: 128 x 128 x 56; rgb: 512 x 512 x 4, place: 128 x 128 x 4, much: 128 x 128. cut: see steer.ts */
OUT void soft(const float *x, const float *to, float *rgb, float *place, float *much, const float *cut) {
  int drawn = cut[13 * 4 + 2] > 1; const float *e = cut + 14 * 4, *q = cut + 15 * 4;
  for (int j = 0; j < 128; j++) for (int i = 0; i < 128; i++, x += 56, to += 4, place += 4) {
    for (int r = 0; r < 4; r++) { V a = MUL(L(x + r * 4), D(.5f)), b = MUL(L(x + 16 + r * 4), D(.5f)), c = MUL(L(x + 32 + r * 4), D(.5f)), z = D(0); float *o = rgb + ((j * 4 + r) * 512 + i * 4) * 4;
      V ab = wasm_i32x4_shuffle(a, b, 0, 4, 1, 5), cd = wasm_i32x4_shuffle(a, b, 2, 6, 3, 7), cz = wasm_i32x4_shuffle(c, z, 0, 4, 1, 5), dz = wasm_i32x4_shuffle(c, z, 2, 6, 3, 7); S(o, wasm_i64x2_shuffle(ab, cz, 0, 2)); S(o + 4, wasm_i64x2_shuffle(ab, cz, 1, 3)); S(o + 8, wasm_i64x2_shuffle(cd, dz, 0, 2)); S(o + 12, wasm_i64x2_shuffle(cd, dz, 1, 3)); }
    float s = sig(x[54] * (drawn ? 3 : 1));
    if (drawn) { // above the nose all of the first picture; in a blink both eyes, as large as they are far apart, from the second
      float u = (i + .5f) / 64 - 1, v = (j + .5f) / 64 - 1, w = .42f * q[0], h = .55f * q[0], a = (u - e[0] - .08f * q[0]) / w, b = (v - e[1] - .12f * q[0]) / h, c = (u - e[2] + .08f * q[0]) / w, d = (v - e[3] - .12f * q[0]) / h; a *= a; b *= b; c *= c; d *= d;
      float eye = 1 - cut[13 * 4 + 3] * sig((1 - mn(a * a + b * b, c * c + d * d)) * 16), k = sig((v - q[1]) * q[2]); s = eye + (s - eye) * k; }
    S(place, MAD(L(x + 48), D(.02f), L(to))); much[j * 128 + i] = s;
  }
}
IN float one(const float *t, Spot s) { return t[s.a] * f1(s.p) + t[s.b] * f1(s.q) + t[s.c] * f1(s.r) + t[s.d] * f1(s.s); }
/** The eyes once more, in cells of 4 of the 1024 pixels. y: w x h x (B + 2 T + 4 + C) */
OUT void start(const float *h, const float *more, const float *place, const float *tex, const float *tex2, const float *box, float *y, int w, int hh, int B, int T, int C) {
  for (int j = 0; j < hh; j++) for (int i = 0; i < w; i++) {
    float x = box[0] + i + .5f, z = box[1] + j + .5f, f[4] A; Spot s = spot(x * .5f - .5f, z * .5f - .5f, 128, 128); S(f, MIX(s, place, 4, 0)); Spot p = spot(x - .5f + 128 * f[0], z - .5f + 128 * f[1], 256, 256), q = spot(x - .5f + 128 * f[2], z - .5f + 128 * f[3], 256, 256);
    for (int c = 0; c < B; c += 4, y += 4) S(y, MIX(s, h, B, c));
    for (int c = 0; c < T; c += 4, y += 4) S(y, MIX(p, tex, T, c));
    for (int c = 0; c < T; c += 4, y += 4) S(y, MIX(q, tex2, T, c));
    S(y, wasm_f32x4_make((x / 128 - 1 - box[2]) * 4, (z / 128 - 1 - box[3]) * 4, 0, 0)); y += 4; for (int c = 0; c < C; c += 4, y += 4, more += 4) S(y, L(more));
  }
}
static const int LOOKS[11] = {0, 1, 2, 3, 4, 5, 6, 7, 5, 2, 3};
enum { MW = 80, MH = 56, MN = MW * MH };
/** Where every spot of the mouth lies in this person's eight sharp ones, and in the three whose teeth are held still. to: MN x 24 numbers; x: MN x (B + 4 + 88) */
OUT void mouth_start(const float *k, const float *eight, const float *box, const float *place, const float *much, const float *lead, const float *h, const float *sheet, float *to, float *x, int B) {
  const float *turn = eight + 168 * 4, *cut = eight + 176 * 4; float kx[24] A = {0}, ky[24] A = {0}, dx[8][24] A = {{0}}, dy[8][24] A = {{0}}, held[3][2] = {{0}};
  for (int i = 0; i < 21; i++) { kx[i] = k[i * 4]; ky[i] = k[i * 4 + 1]; for (int q = 0; q < 8; q++) { dx[q][i] = eight[(q * 21 + i) * 4] - kx[i]; dy[q][i] = eight[(q * 21 + i) * 4 + 1] - ky[i]; } }
  float *o = to;
  for (int j = 0; j < MH; j++) for (int i = 0; i < MW; i++, o += 24) {
    float X = box[0] + i + .5f, Y = box[1] + j + .5f, u = X / 128 - 1, v = Y / 128 - 1, c[4] A; V w[6], all = D(0), cx = all, cy = all;
    for (int n = 0; n < 6; n++) { V a = SUB(D(u), L(kx + n * 4)), b = SUB(D(v), L(ky + n * 4)); w[n] = MUL(vexp(MUL(MAD(a, a, MUL(b, b)), SUB(D(0), L(near + n * 4)))), L(pull + n * 4)); all = ADD(all, w[n]); cx = MAD(w[n], L(kx + n * 4), cx); cy = MAD(w[n], L(ky + n * 4), cy); }
    float g = sum(all), e = 1 / (rest_ + g), fx = (u * g - sum(cx)) * e, fy = (v * g - sum(cy)) * e; Spot s = spot(X * .5f - .5f, Y * .5f - .5f, 128, 128); S(c, MIX(s, place, 4, 0)); float which = one(much, s);
    Spot p0 = spot((u + c[0] + 1) * 128 - cut[0] - .5f, (v + c[1] + 1) * 128 - cut[1] - .5f, MW, MH), p3 = spot((u + c[2] + 1) * 128 - cut[12] - .5f, (v + c[3] + 1) * 128 - cut[13] - .5f, MW, MH); // look 0 and look 3; from there the measured maps of this person lead to all eight
    for (int q = 0; q < 8; q++) {
      V a = D(0), b = a; for (int n = 0; n < 6; n++) { a = MAD(w[n], L(dx[q] + n * 4), a); b = MAD(w[n], L(dy[q] + n * 4), b); }
      float m0 = sum(a) * e + dot2(turn + q * 4, fx, fy), m1 = sum(b) * e + dot2(turn + q * 4 + 2, fx, fy), l[4] A, r[4] A; S(l, MIX(p0, lead + q * MN * 4, 4, 0)); S(r, MIX(p3, lead + (q + 8) * MN * 4, 4, 0));
      float w0 = l[2] * l[2] * (.15f + which), w3 = r[2] * r[2] * (1.15f - which), d = 1 / (.1f + w0 + w3); o[q * 2] = (m0 * .1f + w0 * (c[0] + l[0]) + w3 * (c[2] + r[0])) * d; o[q * 2 + 1] = (m1 * .1f + w0 * (c[1] + l[1]) + w3 * (c[3] + r[1])) * d;
    }
  }
  static const int of[3][2] = {{5, 8}, {2, 8}, {3, 42}}; // teeth do not squeeze: those of the talking mouths held still with the skull, those of look 3 with the jaw
  for (int e = 0; e < 3; e++) { for (int j = of[e][1]; j < of[e][1] + 8; j++) for (int i = 28; i < 52; i++) for (int a = 0; a < 2; a++) held[e][a] += to[(j * MW + i) * 24 + of[e][0] * 2 + a]; held[e][0] /= 192; held[e][1] /= 192; }
  o = to;
  for (int j = 0; j < MH; j++) for (int i = 0; i < MW; i++, o += 24) {
    float X = box[0] + i + .5f, Y = box[1] + j + .5f, u = X / 128 - 1, v = Y / 128 - 1; for (int e = 0; e < 3; e++) { const float *r = turn + LOOKS[8 + e] * 4; float a = (i + .5f - 40) / 128, b = (j + .5f - (e == 2 ? 46 : 12)) / 128; o[16 + e * 2] = held[e][0] + dot2(r, a, b); o[17 + e * 2] = held[e][1] + dot2(r + 2, a, b); } o[22] = o[23] = 0;
    Spot s = spot(X * .5f - .5f, Y * .5f - .5f, 128, 128); for (int c = 0; c < B; c += 4, x += 4) S(x, MIX(s, h, B, c)); S(x, wasm_f32x4_make((u - box[2]) * 4, (v - box[3]) * 4, 0, 0)); x += 4;
    for (int q = 0; q < 11; q++, x += 8) { int l = LOOKS[q]; Spot p = spot((u + o[q * 2] + 1) * 128 - cut[l * 4] - .5f, (v + o[q * 2 + 1] + 1) * 128 - cut[l * 4 + 1] - .5f, MW, MH); const float *t = sheet + l * MN * 8; S(x, MIX(p, t, 8, 0)); S(x + 4, MIX(p, t, 8, 4)); }
  }
}
/** The mouth from its eight sharp ones. x: MN x 84, over: MN x 2 to work in, out: 160 x 112 x 4 */
OUT void mouth_paint(const float *x, const float *to, const float *eight, const float *mouths, const float *box, float *over, float *out) {
  const float *cut = eight + 176 * 4; float firm = cut[13 * 4 + 2], free = firm > 1 ? 0 : 4, bias[12] A = {0}, move = firm > 1 ? 0 : .05f; for (int q = 0; q < 11; q++) bias[q] = cut[q * 4 + 2]; bias[11] = -1e9f;
  for (int j = 0, i = 0; j < MH; j++) for (int k = 0; k < MW; k++, i++) { const float *y = x + i * 84; float a = (k + .5f - MW / 2) / 22, b = (j + .5f - MH / 2) / 15, d = a * a + b * b; over[i * 2] = (y[60] + y[61] + y[62] + y[63]) * .25f + (firm > 1 ? 60 : 4) * fexp(-d * d); over[i * 2 + 1] = y[82]; }
  for (int j = 0; j < MH * 2; j++) for (int i = 0; i < MW * 2; i++, out += 4) {
    int k = (i & 1) + 2 * (j & 1); const float *y = x + ((j >> 1) * MW + (i >> 1)) * 84; float X = i * .5f + .25f, Y = j * .5f + .25f, u = (box[0] + X) / 128 - 1, v = (box[1] + Y) / 128 - 1, like[12] A;
    for (int q = 0; q < 8; q++) like[q] = y[16 + q * 4 + k] * free; for (int e = 0; e < 3; e++) like[8 + e] = y[70 + e * 4 + k] * free; like[11] = 0;
    V a = ADD(L(like), L(bias)), b = ADD(L(like + 4), L(bias + 4)), c = ADD(L(like + 8), L(bias + 8)), t = wasm_f32x4_pmax(a, wasm_f32x4_pmax(b, c)); t = wasm_f32x4_pmax(t, wasm_i32x4_shuffle(t, t, 2, 3, 0, 1)); t = wasm_f32x4_pmax(t, wasm_i32x4_shuffle(t, t, 1, 0, 3, 2));
    a = vexp(MUL(SUB(a, t), D(firm))); b = vexp(MUL(SUB(b, t), D(firm))); c = vexp(MUL(SUB(c, t), D(firm))); S(like, a); S(like + 4, b); S(like + 8, c); float all = sum(ADD(ADD(a, b), c));
    Spot s = spot(X - .5f, Y - .5f, MW, MH); int at[4] = {s.a, s.b, s.c, s.d}; float w[4] = {f1(s.p), f1(s.q), f1(s.r), f1(s.s)}; V rgb = D(0); float al = 0, li = 0; for (int n = 0; n < 4; n++) { al += w[n] * over[at[n] * 2]; li += w[n] * over[at[n] * 2 + 1]; }
    float lay = sig(al);
    if (lay > .002f) for (int q = 0; q < 11; q++) { if (like[q] < .002f) continue; int l = LOOKS[q], z = q < 8 ? q * 2 : 64 + (q - 8) * 2; float m0 = 0, m1 = 0;
      for (int n = 0; n < 4; n++) { const float *g = to + at[n] * 24 + q * 2, *f = x + at[n] * 84 + z; m0 += w[n] * (g[0] + f[0] * move); m1 += w[n] * (g[1] + f[1] * move); }
      Spot p = spot(((u + m0 + 1) * 128 - cut[l * 4]) * 2 - .5f, ((v + m1 + 1) * 128 - cut[l * 4 + 1]) * 2 - .5f, MW * 2, MH * 2); rgb = MAD(MIX(p, mouths + l * MN * 16, 4, 0), D(like[q]), rgb); }
    float g = (1 + li * .125f * free) / all, n = .075f * free; S(out, MAD(rgb, D(g), wasm_f32x4_make(y[48 + k] * n, y[52 + k] * n, y[56 + k] * n, 0))); out[3] = lay;
  }
}
/** The eyes are corrected. x: w x h x 20; paint: 2w x 2h x 4; fix: w x h x 8 (from where, and how much) */
OUT void eyes_paint(const float *x, const float *eight, const float *much, const float *box, float *paint, float *fix, int w, int h) {
  const float *cut = eight + 176 * 4; float own = cut[13 * 4 + 2] > 1 ? 0 : 1;
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++, x += 20, fix += 8) {
    for (int k = 0; k < 4; k++) S(paint + ((j * 2 + (k >> 1)) * 2 * w + i * 2 + (k & 1)) * 4, wasm_f32x4_make(x[k] * .5f * own, x[4 + k] * .5f * own, x[8 + k] * .5f * own, 0));
    S(fix, MUL(L(x + 12), D(.01f * own))); float ex = i + .5f - w / 2, ey = j + .5f - h / 2, a = ex / 40, b = ey / 12; a *= a; b *= b; float right = sig(ex / 3), close = fexp(-(a * a + b * b)), s = one(much, spot((box[4] + i + .5f) * .5f - .5f, (box[5] + j + .5f) * .5f - .5f, 128, 128));
    S(fix + 4, D(0)); fix[4] = (x[16] * .5f + close * (cut[11 * 4 + 2] + (cut[12 * 4 + 2] - cut[11 * 4 + 2]) * right - s)) * own; fix[5] = x[17] * .5f * own;
  }
}
/** Everything a finished pixel is made of. behind, loose: what is behind the person, BN x BN and LN x LN, or nothing. */
typedef struct { const float *rgb, *place, *much, *paint0, *paint1, *fix1, *box; const u8 *photo, *photo2, *behind, *loose; i32 bn, ln; } Look;
IN float rim(float a, float b, float w, float h) { float x = lim(mn(a, w - a) * .25f, 0, 1), y = lim(mn(b, h - b) * .25f, 0, 1), q = x * y; return q * q * (3 - 2 * q); }
/** The parts that change, at a spot of the face picture (256 across): where it comes from, how much of the first picture, colour, and the mouth laid over. */
IN void now(const Look *l, float X, float Y, float *t, float *s, V *c, V *lay, float *al) {
  Spot p = spot(X * .5f - .5f, Y * .5f - .5f, 128, 128); V T = MIX(p, l->place, 4, 0); float k = one(l->much, p); *c = MIX(spot(X * 2 - .5f, Y * 2 - .5f, 512, 512), l->rgb, 4, 0); *al = 0; *lay = D(0);
  float a = X - l->box[0], b = Y - l->box[1]; if (a > 0 && b > 0 && a < MW && b < MH) { V q = MIX(spot(a * 2 - .5f, b * 2 - .5f, MW * 2, MH * 2), l->paint0, 4, 0); *lay = q; *al = wasm_f32x4_extract_lane(q, 3) * rim(a, b, MW, MH); }
  a = X - l->box[4]; b = Y - l->box[5]; if (a > 0 && b > 0 && a < 112 && b < 36) { float m = rim(a, b, 112, 36), d[4] A; Spot e = spot(a - .5f, b - .5f, 112, 36); *c = MAD(*c, D(1 - m), MUL(MIX(spot(a * 2 - .5f, b * 2 - .5f, 224, 72), l->paint1, 4, 0), D(m))); T = MAD(MIX(e, l->fix1, 8, 0), D(m), T); S(d, MIX(e, l->fix1, 8, 4)); k = lim(k + m * (d[0] - d[1]), 0, 1); }
  S(t, T); *s = k;
}
IN V skin(const u8 *p, float X, float Y, float a, float b) { return pic(p, 1024, 1024, (X + 128 * a) * 4 - .5f, (Y + 128 * b) * 4 - .5f); }
IN void put(u8 *o, V c) { c = wasm_i32x4_trunc_sat_f32x4(MAD(wasm_f32x4_pmin(D(1), wasm_f32x4_pmax(D(0), c)), D(255), D(.5f))); c = wasm_u8x16_narrow_i16x8(wasm_i16x8_narrow_i32x4(c, c), c); wasm_v128_store32_lane(o, c, 0); }
/** The face in its photo. to: W x H pixels; at, dx, dy: the face picture at the first of them, and one to the right and down; mask: how much of it is the face, back: the photo there. */
OUT void face(const Look *l, u8 *to, const u8 *mask, const u8 *back, int W, int H, float X0, float Y0, float Xx, float Yx, float Xy, float Yy) {
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++, to += 4, mask++, back += 4) {
    if (!*mask) continue; float X = X0 + Xx * i + Xy * j, Y = Y0 + Yx * i + Yy * j, t[4] A, s, al; V c, lay; now(l, X, Y, t, &s, &c, &lay, &al);
    if (al < .998f) { V first = s > .002f || l->behind ? skin(l->photo, X, Y, t[0], t[1]) : D(0), p = s < .998f ? MAD(skin(l->photo2, X, Y, t[2], t[3]), D(1 - s), MUL(first, D(s))) : first;
      if (l->behind) { float n = l->bn / 256.f, x = (X + 128 * t[0]) * n - .5f, y = (Y + 128 * t[1]) * n - .5f; float own = wasm_f32x4_extract_lane(pic(l->behind, l->bn, l->bn, x, y), 3); c = MUL(c, D(own)); if (own < .998f) { float r = (float)l->ln / l->bn; V o = pic(l->loose, l->ln, l->ln, (x + .5f) * r - .5f, (y + .5f) * r - .5f), here = pic(l->behind, l->bn, l->bn, X * n - .5f, Y * n - .5f); float a = wasm_f32x4_extract_lane(o, 3); c = MAD(SUB(here, MAD(first, D(a), MUL(o, D(1 - a)))), D(1 - own), c); } }
      c = wasm_f32x4_pmin(D(1), wasm_f32x4_pmax(D(0), ADD(c, p))); if (al > 0) c = MAD(lay, D(al), MUL(c, D(1 - al))); } else c = lay;
    if (*mask < 255) { float k = *mask / 255.f; c = MAD(c, D(k), MUL(MUL(bytes(back), D(1 / 255.f)), D(1 - k))); }
    put(to, c); to[3] = 255;
  }
}
/** The head alone, colours times share. */
IN V theirs(const u8 *p, float X, float Y) { V c = pic(p, 1024, 1024, X * 4 - .5f, Y * 4 - .5f); return wasm_f32x4_replace_lane(MUL(c, D(wasm_f32x4_extract_lane(c, 3))), 3, wasm_f32x4_extract_lane(c, 3)); }
IN V head(const Look *l, float X, float Y) {
  float t[4] A, s, al; V c, lay; now(l, X, Y, t, &s, &c, &lay, &al); V p = s > .002f ? theirs(l->photo, X + 128 * t[0], Y + 128 * t[1]) : D(0); if (s < .998f) p = MAD(theirs(l->photo2, X + 128 * t[2], Y + 128 * t[3]), D(1 - s), MUL(p, D(s)));
  float a = wasm_f32x4_extract_lane(p, 3); V q = wasm_f32x4_pmin(D(a), wasm_f32x4_pmax(D(0), MAD(c, D(a), p))); if (al > 0) q = MAD(lay, D(al * a), MUL(q, D(1 - al))); return wasm_f32x4_replace_lane(q, 3, a);
}
IN float step(float a, float b, float x) { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
/** roi: where the face picture lies in the photo (x, y, w, h); at, dx, dy: as above, for a pixel of the photo; still: see `hold`; mid: of the lips at rest. */
typedef struct { float roi[4], at[6], turn[8], mid[2], back[4], chin, share, top; const u8 *soft, *base; i32 sw, pw, ph, body; } Alone;
/** One pixel of somebody alone: full, a spot of the photo. */
IN V alone(const Look *l, const Alone *a, float fx, float fy) {
  float rx = fx - a->roi[0], ry = fy - a->roi[1], w = a->roi[2], h = a->roi[3], k = 0, u = 0, v = 0; int in = rx > 0 && ry > 0 && rx < w && ry < h; V p = D(0);
  if (in) { Spot s = spot(rx - .5f, ry - .5f, w, h); k = (a->soft[s.a] * f1(s.p) + a->soft[s.b] * f1(s.q) + a->soft[s.c] * f1(s.r) + a->soft[s.d] * f1(s.s)) / 255; u = a->at[0] + a->at[2] * (rx - .5f) + a->at[4] * (ry - .5f); v = a->at[1] + a->at[3] * (rx - .5f) + a->at[5] * (ry - .5f); }
  const float *t = a->turn; float qx = 0, qy = 0; if (in) { float x = u / 128 - 1 - t[2], y = v / 128 - 1 - t[3]; qx = (t[4] + t[0] * x - t[1] * y + 1) * 128; qy = (t[5] + t[1] * x + t[0] * y + 1) * 128; }
  if (a->body) { float sx = u / 256, sy = v / 256, d = sx - a->mid[0], below = sy - a->mid[1] + mn(4 * d * d, .1f);
    if (in) { // the head's picture ends just below the jaw, in a curve; from there on the body's own picture goes along with what the head does, less and less
      float e[4] A, g = step(0, .03f, mn(rx / w, 1 - rx / w)) * step(0, .03f, mn(ry / h + a->top, 1 - ry / h)) * (1 - step(a->chin + .04f, a->chin + .29f, below)) * 256;
      if (g > 0) { S(e, MIX(spot(qx * .5f - .5f, qy * .5f - .5f, 128, 128), l->place, 4, 0)); float ex = (e[0] + (qx / 256 - sx) * 2) * g, ey = (e[1] + (qy / 256 - sy) * 2) * g; fx += a->back[0] * ex + a->back[1] * ey; fy += a->back[2] * ex + a->back[3] * ey; }
      k *= 1 - step(a->chin, a->chin + .04f, below); }
    if (k < .998f) { p = pic(a->base, a->pw, a->ph, fx - .5f, fy - .5f); float n = wasm_f32x4_extract_lane(p, 3); p = wasm_f32x4_replace_lane(MUL(p, D(n)), 3, n); } }
  if (k > .002f) p = MAD(head(l, qx, qy), D(k), MUL(p, D(1 - k))); return p;
}
/** edge: how much of each column and row stays, W then H numbers, or nothing. Colours are kept times share until `plain_`. */
OUT void bare(const Look *l, const Alone *a, u8 *to, int W, int H, float x0, float y0, float big, const float *edge) {
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++, to += 4) { float g = edge[i] * edge[W + j] * a->share; if (g <= .002f) { *(i32 *)to = 0; continue; } put(to, MUL(alone(l, a, x0 + (i + .5f) * big, y0 + (j + .5f) * big), D(g))); }
}
/** The same on a net of triangles: where its spots are on the canvas (pixels), and where in the photo they come from. side: what stays towards the left and right end of the photo, pw numbers a row, or nothing. */
OUT void netted(const Look *l, const Alone *a, u8 *to, int W, int H, const float *at, const float *from, const i32 *faces, int n, const float *edge, const u8 *side) {
  memset(to, 0, W * H * 4);
  for (int f = 0; f < n; f += 3) {
    const float *A0 = at + faces[f] * 2, *B0 = at + faces[f + 1] * 2, *C0 = at + faces[f + 2] * 2, *a0 = from + faces[f] * 2, *b0 = from + faces[f + 1] * 2, *c0 = from + faces[f + 2] * 2;
    float ux = B0[0] - A0[0], uy = B0[1] - A0[1], vx = C0[0] - A0[0], vy = C0[1] - A0[1], d = ux * vy - uy * vx; if (d > -1e-6f && d < 1e-6f) continue; d = 1 / d;
    int x0 = mx(0, mn(A0[0], mn(B0[0], C0[0])) - .5f), x1 = mn(W - 1, mx(A0[0], mx(B0[0], C0[0])) + .5f), y0 = mx(0, mn(A0[1], mn(B0[1], C0[1])) - .5f), y1 = mn(H - 1, mx(A0[1], mx(B0[1], C0[1])) + .5f);
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
      float px = x + .5f - A0[0], py = y + .5f - A0[1], s = (px * vy - py * vx) * d, t = (ux * py - uy * px) * d; if (s < 0 || t < 0 || s + t >= 1) continue;
      float fx = a0[0] + s * (b0[0] - a0[0]) + t * (c0[0] - a0[0]), fy = a0[1] + s * (b0[1] - a0[1]) + t * (c0[1] - a0[1]), g = edge[W + y] * a->share; if (side) { int i = lim(fx, 0, a->pw - 1), j = lim(fy, 0, a->ph - 1); g *= side[j * a->pw + i] / 255.f; } if (g <= .002f) continue;
      V p = MUL(alone(l, a, fx, fy), D(g)); u8 *o = to + (y * W + x) * 4; if (o[3]) p = MAD(MUL(bytes(o), D(1 / 255.f)), D(1 - wasm_f32x4_extract_lane(p, 3)), p); put(o, p);
    }
  }
}
/** Colours as a canvas wants them: not times share. */
OUT void plain_(u8 *o, int n) { for (; n--; o += 4) if (o[3] && o[3] < 255) { int a = o[3]; for (int c = 0; c < 3; c++) { int v = (o[c] * 255 + a / 2) / a; o[c] = v > 255 ? 255 : v; } } }
