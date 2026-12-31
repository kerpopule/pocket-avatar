// Somebody who stands there: the photo of a body on a net of triangles that hangs on their bones. They breathe, put their weight on one
// foot and then on the other, hips and shoulders tilt against each other, the arms hang and follow a little late, the feet stay where they are.
// Nothing is drawn anew, so everything keeps the sharpness of the photo. Movements are small: what a person does while they stand and talk.
import type { Alone } from './alone';
/** Where the joints are in the photo (Google's pose finder, 33 points): x, y in pixels and how surely it is seen. */
export type Joints = Float32Array;
type P = [number, number];
/** How the head is held at this moment, against the photo: tilted (radians, clockwise) and moved (pixels of the photo). */
export type Held = { turn: number; x: number; y: number };
/** A bone: from where to where, how thick, and what it does to a spot. */
type Bone = { a: P; b: P; r: number; m: Float32Array };
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
  far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  turned = (p: P, about: P, by: number, to: P): P => {
    const c = Math.cos(by),
      s = Math.sin(by),
      x = p[0] - about[0],
      y = p[1] - about[1];
    return [to[0] + c * x - s * y, to[1] + s * x + c * y];
  };
/** Turn by an angle about a spot that itself goes elsewhere. */
function rigid(m: Float32Array, about: P, by: number, to: P) {
  const c = Math.cos(by),
    s = Math.sin(by);
  m.set([c, -s, s, c, to[0] - c * about[0] + s * about[1], to[1] - s * about[0] - c * about[1]]);
}
/** From one piece of a line to another. */
function line(m: Float32Array, a: P, b: P, a2: P, b2: P) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    u = b2[0] - a2[0],
    v = b2[1] - a2[1],
    d = x * x + y * y || 1,
    c = (x * u + y * v) / d,
    s = (x * v - y * u) / d;
  m.set([c, -s, s, c, a2[0] - c * a[0] + s * a[1], a2[1] - s * a[0] - c * a[1]]);
}
/** Goes after what it is told like a thing on a spring: a little late and a little too far. */
class Spring {
  x = 0;
  v = 0;
  constructor(
    private pull: number,
    private brake: number,
  ) {}
  to(goal: number, dt: number) {
    this.v += ((goal - this.x) * this.pull - this.v * this.brake) * dt;
    return (this.x += this.v * dt);
  }
}
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (6 * t - 15) + 10));

export class Stand {
  /** The net: spots in the photo, x and y one after the other, and its triangles. */
  readonly rest: Float32Array<ArrayBuffer>;
  readonly faces: Uint32Array<ArrayBuffer>;
  private to: Float32Array<ArrayBuffer>;
  private weights: Float32Array;
  private bones: Bone[] = [];
  private set!: (t: number, dt: number, held?: Held) => void;
  constructor({ rgba, w, h, lower = 0 }: Alone, joints: Joints | undefined, [x0, y0, bw, bh]: number[], side: number, face: P) {
    const step = Math.max(6, side / 22),
      nx = Math.ceil(bw / step),
      ny = Math.ceil(bh / step),
      at = new Int32Array((nx + 1) * (ny + 1)).fill(-1),
      rest: number[] = [],
      faces: number[] = [];
    const spot = (i: number, j: number) => {
      const k = j * (nx + 1) + i;
      if (at[k] < 0) {
        at[k] = rest.length / 2;
        rest.push(x0 + (i * bw) / nx, y0 + (j * bh) / ny);
      }
      return at[k];
    };
    const full = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        let any = false;
        const xa = Math.max(0, Math.floor(x0 + (i * bw) / nx) - 1),
          xb = Math.min(w, Math.ceil(x0 + ((i + 1) * bw) / nx) + 1),
          ya = Math.max(0, Math.floor(y0 + (j * bh) / ny) - 1),
          yb = Math.min(h, Math.ceil(y0 + ((j + 1) * bh) / ny) + 1);
        for (let y = ya; y < yb && !any; y++) for (let x = xa; x < xb; x++) if (rgba[4 * (y * w + x) + 3]) any = true;
        full[j * nx + i] = +any;
      }
    // the head turns out of its own outline, so there is some empty net around it
    const neck = Math.min(ny, Math.ceil(((face[1] + 0.55 * side - y0) * ny) / bh));
    const near = (i: number, j: number) => {
      for (let y = Math.max(0, j - 3); y <= Math.min(ny - 1, j + 3); y++)
        for (let x = Math.max(0, i - 3); x <= Math.min(nx - 1, i + 3); x++) if (full[y * nx + x]) return true;
      return false;
    };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (!full[j * nx + i] && !(j < neck && near(i, j))) continue;
        const a = spot(i, j),
          b = spot(i + 1, j),
          c = spot(i, j + 1),
          d = spot(i + 1, j + 1);
        faces.push(a, b, c, b, d, c);
      }
    this.rest = Float32Array.from(rest);
    this.to = this.rest.slice();
    this.faces = Uint32Array.from(faces);
    this.build(joints, side, face, y0 + bh, lower);
    const n = rest.length / 2,
      B = this.bones.length;
    this.weights = new Float32Array(n * B);
    for (let i = 0; i < n; i++) {
      const x = rest[2 * i],
        y = rest[2 * i + 1];
      let sum = 0;
      this.bones.forEach(({ a, b, r }, k) => {
        const u = b[0] - a[0],
          v = b[1] - a[1],
          t = Math.min(1, Math.max(0, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))),
          d = Math.hypot(x - a[0] - t * u, y - a[1] - t * v) / r,
          q = 1 / (0.02 + d ** 5);
        this.weights[i * B + k] = q;
        sum += q;
      });
      for (let k = 0; k < B; k++) this.weights[i * B + k] /= sum;
    }
  }
  private bone(a: P, b: P, r: number) {
    const m = Float32Array.of(1, 0, 0, 1, 0, 0);
    this.bones.push({ a, b, r, m });
    return m;
  }
  private build(j: Joints | undefined, side: number, face: P, floor: number, lower: number) {
    const p = (i: number): P => [j![3 * i], j![3 * i + 1]],
      sure = (...l: number[]) => !!j && l.every(i => j[3 * i + 2] > 0.6),
      trunk = sure(11, 12) && Math.abs(p(11)[0] - p(12)[0]) > 0.25 * side,
      sl: P = trunk ? p(11) : [face[0] + 0.42 * side, face[1] + 0.6 * side],
      sr: P = trunk ? p(12) : [face[0] - 0.42 * side, face[1] + 0.6 * side],
      C = mid(sl, sr),
      wide = Math.max(far(sl, sr), 0.4 * side),
      hips = trunk && sure(23, 24) && p(23)[1] > C[1] + 0.5 * wide && p(23)[1] < floor,
      hl: P = hips ? p(23) : [C[0] + 0.3 * wide, C[1] + 1.45 * wide],
      hr: P = hips ? p(24) : [C[0] - 0.3 * wide, C[1] + 1.45 * wide],
      H = mid(hl, hr),
      // on their feet: knees and ankles well below the hips, one under the other. Who sits keeps the legs still.
      tall = far(C, H),
      legs =
        hips &&
        sure(25, 26, 27, 28) &&
        p(25)[1] > H[1] + 0.5 * tall &&
        p(26)[1] > H[1] + 0.5 * tall &&
        p(27)[1] > p(25)[1] + 0.4 * tall &&
        p(28)[1] > p(26)[1] + 0.4 * tall &&
        p(27)[1] < floor,
      seat = hips && !legs && sure(25, 26) && p(25)[1] < floor && p(25)[1] < H[1] + 0.5 * tall,
      head = this.bone([face[0], face[1] - 0.25 * side], [face[0], face[1] + 0.28 * side], 0.36 * side),
      // the neck: from between the shoulders to just below the chin. It bends half as far as the head, so that nothing breaks off anywhere.
      J: P = [face[0], Math.min(face[1] + 0.34 * side, C[1] - 0.08 * side)],
      neck = this.bone([face[0] + 0.4 * (C[0] - face[0]), J[1] + 0.4 * (C[1] - J[1])], [C[0], C[1] - 0.4 * (C[1] - J[1])], 0.2 * side),
      long_ = Math.max(far(J, C), 0.2 * side),
      chest = this.bone([C[0], C[1] + 0.12 * side], mid(C, H), 0.42 * wide),
      hip = this.bone([H[0], H[1] - 0.12 * tall], H, 0.42 * wide),
      limb = 0.17 * wide;
    type Arm = { s: P; e: P; w: P; f: P; up: Float32Array; low: Float32Array; out: number; free: number; a: Spring; b: Spring };
    const arms: Arm[] = [];
    if (trunk)
      for (const [s, e, w, f, out] of [
        [11, 13, 15, 19, 1],
        [12, 14, 16, 20, -1],
      ]) {
        if (!sure(s, e) || p(e)[1] > floor + 0.3 * side) continue;
        const A = p(s),
          E = p(e),
          W: P = sure(w) ? p(w) : [E[0], E[1] + 0.8 * far(A, E)],
          F: P = sure(w, f) ? p(f) : [W[0] + 0.3 * (W[0] - E[0]), W[1] + 0.3 * (W[1] - E[1])],
          hangs = W[1] > E[1] + 0.3 * far(E, W) && (W[0] - (out > 0 ? hl : hr)[0]) * Math.sign(sl[0] - sr[0]) * out > -0.05 * wide; // hands in front of the body, on the hips or in pockets stay where they are
        arms.push({
          s: A,
          e: E,
          w: W,
          f: F,
          up: this.bone(A, E, limb),
          low: this.bone(E, F, limb * 0.9),
          out: out * Math.sign(sl[0] - sr[0]),
          free: hangs ? 1 : 0.15,
          a: new Spring(26, 4.2),
          b: new Spring(34, 4.6),
        });
      }
    type Leg = { h: P; k: P; a: P; up: Float32Array; low: Float32Array; out: number };
    const legs_: Leg[] = [];
    if (legs)
      for (const [h, k, a, toe, out] of [
        [23, 25, 27, 31, 1],
        [24, 26, 28, 32, -1],
      ]) {
        legs_.push({
          h: p(h),
          k: p(k),
          a: p(a),
          up: this.bone(p(h), p(k), limb * 1.5),
          low: this.bone(p(k), p(a), limb * 1.2),
          out: out * Math.sign(hl[0] - hr[0]),
        });
        this.bone(p(a), sure(toe) ? p(toe) : [p(a)[0], p(a)[1] + 0.2 * wide], limb * 1.25);
      }
    else if (seat) {
      this.bone(p(23), p(25), limb * 1.6);
      this.bone(p(24), p(26), limb * 1.6);
    }
    // the weight: on one foot for some seconds, then over to the other, never the same twice
    let from = 0,
      to = 0.5,
      at = -1,
      long = 1,
      next = 0;
    const lean = new Spring(9, 5.5),
      small = legs ? 1 : seat ? 0 : 0.45;
    const follow = new Spring(30, 9);
    this.set = (t, dt, held) => {
      if (t > next) {
        from = from + (to - from) * ease((t - at) / long);
        const other = Math.random() < 0.7;
        to = (other ? -Math.sign(to || 1) : Math.sign(to || 1)) * (0.35 + 0.65 * Math.random());
        at = t;
        long = 1.5 + 1.3 * Math.random();
        next = t + long + 1.5 + 5 * Math.random();
      }
      // the shoulders go along with the head a little, and a little later
      const own = held ? Math.max(-0.14, Math.min(0.14, 0.5 * held.turn + (0.5 * held.x) / long_)) : 0,
        go = follow.to(0.12 * own, dt);
      const weight = from + (to - from) * ease((t - at) / long),
        drift = 0.1 * Math.sin(t * 0.61) + 0.07 * Math.sin(t * 1.13 + 1),
        s = (weight + drift) * small,
        air = 0.5 - 0.5 * Math.cos(t * 1.45),
        late = lean.to(s, dt),
        tilt = 0.034 * s, // the hip over the standing leg is the higher one
        H2: P = [H[0] + 0.085 * wide * s, H[1] + 0.012 * wide * Math.abs(s)],
        bow = (-0.05 * wide * s + 0.02 * wide * late) / tall + go, // the chest comes back over the feet
        C2 = turned(C, H, bow, H2);
      C2[1] -= 0.013 * wide * air;
      const back = -0.026 * late + 0.004 * Math.sin(t * 0.47);
      rigid(hip, H, -tilt, H2);
      rigid(chest, C, go - back, C2);
      // breathing in makes the chest wider
      const w = 1 + 0.009 * air;
      chest[0] *= w;
      chest[1] *= w;
      chest[4] = chest[4] * w + C2[0] * (1 - w);
      const up = -back * 0.35 + 0.006 * Math.sin(t * 0.71 + 2) + (held?.turn ?? 0),
        bend = -back * 0.7 + own,
        J2 = turned(J, C, bend, C2);
      const down = (held?.y ?? 0) + lower;
      J2[1] += down;
      rigid(neck, C, bend, [C2[0], C2[1] + 0.5 * down]);
      rigid(head, J, up, J2);
      for (const l of legs_) {
        const h2 = turned(l.h, H, -tilt, H2),
          load = Math.max(0, -s * l.out), // the leg without weight bends a little
          k2: P = [l.k[0] + 0.55 * (h2[0] - l.h[0]) + l.out * 0.02 * wide * load, l.k[1] + 0.5 * (h2[1] - l.h[1])];
        line(l.up, l.h, l.k, h2, k2);
        line(l.low, l.k, l.a, k2, l.a);
      }
      for (const [i, a] of arms.entries()) {
        const s2 = turned(a.s, C, -back, C2);
        s2[1] -= 0.006 * wide * air;
        const go = a.free * (0.02 * Math.sin(t * (0.53 + 0.11 * i) + 2 * i) + 0.012 * a.out * air),
          one = a.a.to(a.free * (0.5 * back + (0.05 * (s2[0] - a.s[0])) / wide) + go, dt),
          two = a.b.to(one * 1.35 + a.free * 0.015 * Math.sin(t * 0.77 + i), dt),
          e2 = turned(a.e, a.s, -one, s2),
          f2 = turned(a.f, a.e, -two, e2);
        line(a.up, a.s, a.e, s2, e2);
        line(a.low, a.e, a.f, e2, f2);
      }
    };
  }
  private was = 0;
  /** Where every spot of the net is at this moment (seconds). */
  at(t: number, held?: Held) {
    const dt = Math.min(0.05, Math.max(0, t - this.was));
    this.was = t;
    this.set(t, dt, held);
    const B = this.bones.length,
      { rest, to, weights } = this;
    for (let i = 0, k = 0; i < rest.length; i += 2) {
      const x = rest[i],
        y = rest[i + 1];
      let u = 0,
        v = 0;
      for (let b = 0; b < B; b++, k++) {
        const w = weights[k];
        if (w < 1e-4) continue;
        const m = this.bones[b].m;
        u += w * (m[0] * x + m[1] * y + m[4]);
        v += w * (m[2] * x + m[3] * y + m[5]);
      }
      to[i] = u;
      to[i + 1] = v;
    }
    return to;
  }
}
