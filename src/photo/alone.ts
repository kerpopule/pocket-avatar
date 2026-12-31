// The person alone, for a picture without a background: how much of every spot is theirs, and what colour they have there by themselves.
// How much: Longpipe (Bhattacharyya, MIT), see `outline` in nets.worker.ts. It works for drawn people too.
// The colour: at a loose hair the camera saw hair and room together. The two are told apart from coarse to fine, as in "Fast Multi-Level
// Foreground Estimation" (Germer, Uelwer, Conrad, Harmeling, 2020): both colours change slowly where the share does not change.
/** rgba, w x h: the person's own colours, everywhere, and how much of the spot is theirs as A. */
/**
 * lower: the head is put that many pixels lower, for a neck that is too long in the picture.
 * chin: where the picture of the head ends below the mouth, in heights of that picture, for a chin that is higher than most (0.13).
 */
export type Alone = { rgba: Uint8Array<ArrayBuffer>; w: number; h: number; joints?: Float32Array; lower?: number; chin?: number };

/** Another size, by means over the spots it covers, or between them. n values a spot. */
export function sized(x: ArrayLike<number>, w: number, h: number, W: number, H: number, n = 1, step = n) {
  const y = new Float32Array(W * H * n),
    side = (a: number, A: number) =>
      Array.from({ length: A }, (_, i): [number, number, number][] => {
        if (A >= a) {
          const p = Math.min(a - 1, Math.max(0, ((i + 0.5) * a) / A - 0.5)),
            j = Math.min(Math.max(0, a - 2), p | 0),
            t = a > 1 ? p - j : 0;
          return [[j, 1 - t, 0], ...(a > 1 ? [[j + 1, t, 0] as [number, number, number]] : [])];
        }
        const from = (i * a) / A,
          to = ((i + 1) * a) / A,
          l: [number, number, number][] = [];
        for (let j = Math.floor(from); j < Math.min(a, Math.ceil(to)); j++) l.push([j, (Math.min(to, j + 1) - Math.max(from, j)) / (to - from), 0]);
        return l;
      }),
    X = side(w, W),
    Y = side(h, H),
    row = new Float32Array(W * h * n);
  for (let v = 0; v < h; v++)
    for (let u = 0, o = v * W * n; u < W; u++, o += n) for (const [j, k] of X[u]) for (let c = 0, a = (v * w + j) * step; c < n; c++) row[o + c] += x[a + c] * k;
  for (let v = 0; v < H; v++) for (const [j, k] of Y[v]) for (let i = 0, a = j * W * n, o = v * W * n; i < W * n; i++) y[o + i] += row[a + i] * k;
  return y;
}
/** rgb (step values a spot) and the person's share (0 to 1) of every spot: their own colours, 0 to 255. */
export function colours(rgb: ArrayLike<number>, share: Float32Array, w: number, h: number, step = 3): Float32Array {
  let F = new Float32Array(3).fill(128),
    B = new Float32Array(3).fill(128),
    pw = 1,
    ph = 1;
  const levels = Math.ceil(Math.log2(Math.max(w, h)));
  for (let l = 1; l <= levels; l++) {
    const W = l === levels ? w : Math.max(1, Math.round(w ** (l / levels))),
      H = l === levels ? h : Math.max(1, Math.round(h ** (l / levels))),
      I = l === levels ? rgb : sized(rgb, w, h, W, H, 3, step),
      s = l === levels ? step : 3,
      A = l === levels ? share : sized(share, w, h, W, H),
      f = new Float32Array(W * H * 3),
      b = new Float32Array(W * H * 3);
    for (let v = 0, o = 0; v < H; v++)
      for (let u = 0, r = Math.min(ph - 1, ((v * ph) / H) | 0) * pw; u < W; u++, o += 3) {
        const a = (r + Math.min(pw - 1, ((u * pw) / W) | 0)) * 3;
        for (let c = 0; c < 3; c++) {
          f[o + c] = F[a + c];
          b[o + c] = B[a + c];
        }
      }
    for (let turn = Math.max(W, H) <= 32 ? 10 : 2; turn--; )
      for (let v = 0, i = 0; v < H; v++)
        for (let u = 0; u < W; u++, i++) {
          const a = A[i],
            z = 1 - a;
          let a00 = a * a,
            a11 = z * z,
            f0 = 0,
            f1 = 0,
            f2 = 0,
            b0 = 0,
            b1 = 0,
            b2 = 0;
          for (let q = 0; q < 4; q++) {
            const j = q === 0 ? (u ? i - 1 : i) : q === 1 ? (u < W - 1 ? i + 1 : i) : q === 2 ? (v ? i - W : i) : v < H - 1 ? i + W : i,
              k = 1e-5 + 0.1 * Math.abs(a - A[j]),
              o = 3 * j;
            a00 += k;
            a11 += k;
            f0 += k * f[o];
            f1 += k * f[o + 1];
            f2 += k * f[o + 2];
            b0 += k * b[o];
            b1 += k * b[o + 1];
            b2 += k * b[o + 2];
          }
          const a01 = a * z,
            d = 1 / (a00 * a11 - a01 * a01),
            o = 3 * i,
            p = s * i;
          for (let c = 0; c < 3; c++) {
            const x = I[p + c],
              m = a * x + (c ? (c === 1 ? f1 : f2) : f0),
              n = z * x + (c ? (c === 1 ? b1 : b2) : b0),
              y = d * (a11 * m - a01 * n),
              e = d * (a00 * n - a01 * m);
            f[o + c] = y < 0 ? 0 : y > 255 ? 255 : y;
            b[o + c] = e < 0 ? 0 : e > 255 ? 255 : e;
          }
        }
    F = f;
    B = b;
    pw = W;
    ph = H;
  }
  return F;
}
/** Sum over a square of 2 r + 1 around every spot, in place. */
function summed(x: Float32Array, w: number, h: number, r: number) {
  for (const [a, b, s, t] of [
    [w, h, 1, w],
    [h, w, w, 1],
  ]) {
    const row = new Float32Array(a);
    for (let q = 0; q < b; q++) {
      let sum = 0;
      const o = q * t;
      for (let i = 0; i < Math.min(r, a); i++) sum += x[o + i * s];
      for (let i = 0; i < a; i++) {
        if (i + r < a) sum += x[o + (i + r) * s];
        if (i - r > 0) sum -= x[o + (i - r - 1) * s];
        row[i] = sum;
      }
      for (let i = 0; i < a; i++) x[o + i * s] = Math.max(0, row[i]);
    }
  }
}
/**
 * The network cuts a few spots too wide, and a rim of the room comes along. Close to the edge every spot is compared with the person a little further in and
 * with the room a little further out: what looks like the room goes. Where both have the same colour nothing can be told, and nothing is changed.
 */
function trimmed(rgb: ArrayLike<number>, a: Float32Array, w: number, h: number, step: number) {
  const R = Math.max(2, Math.round(Math.max(w, h) / 330)),
    n = w * h,
    sure = Float32Array.from(a, v => (v > 0.95 ? 0 : 1)),
    none = Float32Array.from(a, v => (v > 0.05 ? 1 : 0));
  summed(sure, w, h, R); // nothing: well inside
  summed(none, w, h, Math.max(1, R >> 1)); // nothing: well outside
  const near = Float32Array.from(sure, (v, i) => (v < 0.5 ? 1 : 0)),
    far = Float32Array.from(none, v => (v < 0.5 ? 1 : 0)),
    mean = (of: Float32Array) => {
      const k = of.slice();
      summed(k, w, h, 3 * R);
      return [
        k,
        ...[0, 1, 2].map(c => {
          const x = Float32Array.from(of, (v, i) => v * rgb[step * i + c]);
          summed(x, w, h, 3 * R);
          return x;
        }),
      ];
    },
    P = mean(near),
    Q = mean(far);
  for (let i = 0; i < n; i++) {
    if (!a[i] || near[i] || P[0][i] < 3 || Q[0][i] < 3) continue;
    let up = 0,
      d = 0;
    for (let c = 0; c < 3; c++) {
      const p = P[c + 1][i] / P[0][i],
        q = Q[c + 1][i] / Q[0][i];
      up += (rgb[step * i + c] - q) * (p - q);
      d += (p - q) ** 2;
    }
    const know = Math.min(1, Math.max(0, (Math.sqrt(d) - 35) / 45)),
      own = Math.min(1, Math.max(0, (up / (d || 1) - 0.08) / 0.55));
    a[i] = Math.min(a[i], 1 - know * (1 - own));
  }
}
/** share: any size, as wide against high as it likes, 0 to 1. done: it was already gone over. */
export function alone(rgb: ArrayLike<number>, w: number, h: number, share: Float32Array, sw: number, step = 3, done = false): Alone {
  const a = sized(share, sw, share.length / sw, w, h);
  // what is almost nothing is nothing, and what is almost all is all: a veil over the whole picture would be seen
  if (!done) {
    for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, (a[i] - 0.02) / 0.95));
    trimmed(rgb, a, w, h, step);
  }
  const f = colours(rgb, a, w, h, step),
    rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    // where it is surely them the photo itself stays, to the last detail
    for (let c = 0; c < 3; c++) rgba[4 * i + c] = Math.round(k >= 1 ? rgb[step * i + c] : f[3 * i + c]);
    rgba[4 * i + 3] = Math.round(255 * k);
  }
  return { rgba, w, h };
}
/**
 * Before one even colour, as in drawings, the network sometimes takes a shirt for the wall. There the wall can be followed from the edge of the
 * picture inwards; what it does not reach, is large and touches the person belongs to them. x: rgb, n x m; share is changed. True if anything was.
 */
export function filled(x: Float32Array, share: Float32Array, n: number, m = n): boolean {
  const all = n * m,
    edge: number[] = [];
  for (let i = 0; i < n; i++) edge.push(i);
  for (let v = 1; v < m * 0.6; v++) edge.push(v * n, v * n + n - 1);
  const mid = [0, 1, 2].map(c => edge.map(i => x[3 * i + c]).sort((a, b) => a - b)[edge.length >> 1]),
    off = (i: number) => Math.max(Math.abs(x[3 * i] - mid[0]), Math.abs(x[3 * i + 1] - mid[1]), Math.abs(x[3 * i + 2] - mid[2]));
  if (edge.filter(i => off(i) < 10).length < 0.8 * edge.length) return false; // not one even colour
  const wall = new Uint8Array(all),
    todo = new Int32Array(all),
    round = (i: number, f: (j: number) => void) => {
      const u = i % n;
      if (u) f(i - 1);
      if (u < n - 1) f(i + 1);
      if (i >= n) f(i - n);
      if (i < all - n) f(i + n);
    };
  let end = 0;
  for (const i of edge)
    if (off(i) < 10 && !wall[i]) {
      wall[i] = 1;
      todo[end++] = i;
    }
  for (let at = 0; at < end; at++) {
    const i = todo[at];
    round(i, j => {
      if (wall[j] || off(j) > 40) return; // a soft shadow on the wall is still wall
      if (Math.max(Math.abs(x[3 * i] - x[3 * j]), Math.abs(x[3 * i + 1] - x[3 * j + 1]), Math.abs(x[3 * i + 2] - x[3 * j + 2])) > 7) return;
      wall[j] = 1;
      todo[end++] = j;
    });
  }
  // it found nobody at all, as in front of a figure made of blocks: then they are whatever is not wall
  if (share.reduce((a, b) => a + b, 0) < 0.03 * all) {
    if (end > 0.95 * all) return false;
    for (let i = 0; i < all; i++) {
      let s = 0,
        k = 0;
      for (let y = -1; y <= 1; y++)
        for (let x = -1; x <= 1; x++) {
          const u = (i % n) + x,
            v = ((i / n) | 0) + y;
          if (u < 0 || v < 0 || u >= n || v >= m) continue;
          s += wall[v * n + u];
          k++;
        }
      share[i] = Math.max(0, 1 - (1.6 * s) / k);
    }
    return true;
  }
  let any = false;
  {
    // What is no wall, has another colour and lies well inside is solid. A piece of that which is mostly the person already is all theirs.
    const near = Float32Array.from(wall);
    summed(near, n, m, 4);
    const solid = (i: number) => near[i] < 0.5 && off(i) > 45,
      seen = new Uint8Array(all);
    for (let s = 0; s < all; s++) {
      if (seen[s] || !solid(s)) continue;
      let a = 0,
        b = 0,
        theirs = 0;
      todo[b++] = s;
      seen[s] = 1;
      while (a < b) {
        const i = todo[a++];
        if (share[i] > 0.5) theirs++;
        round(i, j => {
          if (!seen[j] && solid(j)) {
            seen[j] = 1;
            todo[b++] = j;
          }
        });
      }
      if (theirs < 0.6 * b || theirs === b) continue;
      any = true;
      for (let k = 0; k < b; k++) share[todo[k]] = 1;
    }
  }
  const seen = new Uint8Array(all);
  for (let s = 0; s < all; s++) {
    if (seen[s] || wall[s] || share[s] > 0.5) continue;
    let a = 0,
      b = 0,
      near = 0;
    todo[b++] = s;
    seen[s] = 1;
    while (a < b)
      round(todo[a++], j => {
        if (share[j] > 0.5) near++;
        else if (!wall[j] && !seen[j]) {
          seen[j] = 1;
          todo[b++] = j;
        }
      });
    // a piece of a shirt, or a hole in a face; not the thin seam between person and wall
    if (b < all / 100 || near < 1.2 * Math.sqrt(b)) continue; // the small ones are gaps in the hair
    let thick = 0;
    for (let k = 0; k < b; k++) {
      const i = todo[k],
        u = i % n;
      if (u > 3 && u < n - 4 && !wall[i - 4] && !wall[i + 4] && (i < 4 * n || !wall[i - 4 * n]) && (i >= all - 4 * n || !wall[i + 4 * n])) thick++;
    }
    if (thick < 0.5 * b) continue;
    // between legs, or under an arm, one often looks at the wall in the shadow: its own colour, only darker or a little lighter. Clothes have a colour of their own.
    let dark = 0;
    for (let k = 0; k < b; k++) {
      const i = 3 * todo[k],
        t = (x[i] * mid[0] + x[i + 1] * mid[1] + x[i + 2] * mid[2]) / (mid[0] ** 2 + mid[1] ** 2 + mid[2] ** 2);
      if (t > 0.35 && t < 1.3 && Math.max(Math.abs(x[i] - t * mid[0]), Math.abs(x[i + 1] - t * mid[1]), Math.abs(x[i + 2] - t * mid[2])) < 9) dark++;
    }
    if (dark > 0.6 * b) continue;
    any = true;
    for (let k = 0; k < b; k++) share[todo[k]] = 1;
  }
  return any;
}
