// One light painter for every picture (training/anynet.py). What is special about a person was read once from the picture and comes
// as maps; the painter turns 63 control numbers and those maps into the picture, about 4.7 billion multiplications a frame.
import type { Maps } from './files';

type T = { shape: number[]; at: number; scale?: number };
export type Pack = {
  tensors: Record<string, T>;
  bin: ArrayBuffer;
  cfg?: { A: number; M: number; B: number; T: number; P: number; V: number };
  detail?: { offset: number; size: number };
};
/** What the reader said about a picture just now: its maps, and the two photos (1024 x 1024 RGBA) everything is bent from. */
import type { Plate } from './plate';
import { ends, type Alone, type Ends } from './alone';
import { Stand, type Held } from './stand';
export type Told = {
  maps: Record<string, Float32Array>;
  photos: [Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>];
  plate?: Plate;
  body?: Alone;
};
/** The eight expressions a new picture is drawn with once. */
export const looks = (net: Pack) => new Float32Array(net.bin.slice(net.tensors.looks.at, net.tensors.looks.at + 8 * 63 * 4));
/** Twice as large, 512 to 1024 (bicubic, as in PyTorch). x: three planes, 0 to 1. */
export function twice(x: Float32Array) {
  const c = (d: number) => {
      const t = Math.abs(d),
        A = -0.75;
      return t < 1 ? ((A + 2) * t - (A + 3)) * t * t + 1 : ((A * t - 5 * A) * t + 8 * A) * t - 4 * A;
    },
    N = 512,
    S = 1024,
    out = new Uint8Array(S * S * 4).fill(255),
    row = new Float32Array(N * S),
    W = [0, 1].map(k => [-1, 0, 1, 2].map(j => c(j - (k ? 0.25 : 0.75)))); // an even spot lies at -0.25, an odd one at +0.25
  const from = Array.from({ length: S }, (_, i) => {
    const a = (i >> 1) - (i & 1 ? 0 : 1);
    return [-1, 0, 1, 2].map(j => Math.min(N - 1, Math.max(0, a + j)));
  });
  for (let p = 0; p < 3; p++) {
    for (let y = 0; y < N; y++)
      for (let i = 0; i < S; i++) {
        const w = W[i & 1],
          f = from[i],
          o = p * N * N + y * N;
        row[y * S + i] = x[o + f[0]] * w[0] + x[o + f[1]] * w[1] + x[o + f[2]] * w[2] + x[o + f[3]] * w[3];
      }
    for (let i = 0; i < S; i++) {
      const w = W[i & 1],
        f = from[i];
      for (let u = 0; u < S; u++)
        out[(i * S + u) * 4 + p] = Math.min(
          255,
          Math.max(
            0,
            Math.round(255 * (row[f[0] * S + u] * w[0] + row[f[1] * S + u] * w[1] + row[f[2] * S + u] * w[2] + row[f[3] * S + u] * w[3])),
          ),
        );
    }
  }
  return out;
}
const up4 = (n: number) => (n + 3) >> 2;
export const LIDS = [11, 13, 15, 16, 18],
  STEADY = [0, 1, 2, 3, 4, 7, 8, 9];
const MOUTH = { w: 80, h: 56, S: 8, P: 64, Q: 128 },
  EYES = { w: 112, h: 36 },
  LIPS = [6, 12, 14, 17, 19, 20],
  FIRM = Array.from({ length: 21 }, (_, i) => i).filter(i => !LIPS.includes(i)); // FIRM: what does not move with speech

/** How much of somebody without a background is shown: only the head, head and shoulders, down to the hips, or all there is in the photo. */
export type Show = 'head' | 'bust' | 'half' | 'whole';
type View = {
  chin?: number;
  back: string[];
  at: string;
  big: string;
  roi: number[];
  box: number[];
  photo: number[];
  side: number;
  body: boolean;
  cut: { sides: Ends; bottom: number };
};
/** The person alone (see alone.ts), coming together out of nothing. The head moves; the body stands as in stand.ts. */
/** How far from the side of the photo somebody who goes on there begins to fade, in widths of the face picture. */
export const FADE = 0.2;
const CLEAR = ({ chin = 0.13, back, at, big, roi: [x0, y0, w, h], box: [vx, vy, vw, vh], photo: [pw, ph], side, body, cut }: View) => `
struct Now { x: f32, y: f32, z: f32, w: f32, turn: vec4f, to: vec4f }
@group(0) @binding(14) var<uniform> there: Now;
/** Where in the picture of the head a spot of the head at rest is now. */
fn still(q: vec2f) -> vec2f { let d = q * 2.0 - 1.0 - there.turn.zw; return (there.to.xy + vec2f(there.turn.x * d.x - there.turn.y * d.y, there.turn.y * d.x + there.turn.x * d.y)) * 0.5 + 0.5; }
fn hash(p: vec2f) -> f32 { var q = fract(vec3f(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
fn cloud(p: vec2f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2f(1, 0)), u.x), mix(hash(i + vec2f(0, 1)), hash(i + vec2f(1, 1)), u.x), u.y); }
/** Nothing beyond the photo; and where an arm goes on there, it fades out towards that spot, the rest of the side does not. */
fn ends(p: vec2f) -> f32 {
  var k = clamp(p.x + 0.5, 0.0, 1.0) * clamp(${pw}.0 - p.x + 0.5, 0.0, 1.0);
${[cut.sides.left, cut.sides.right]
  .map((e, i) =>
    e
      ? `  k *= smoothstep(0.0, ${(FADE * side).toFixed(1)}, length(vec2f(max(0.0, ${i ? `${pw}.0 - p.x` : 'p.x'}), max(0.0, max(${e[0]}.0 - p.y, p.y - ${e[1]}.0)))));`
      : '',
  )
  .join('\n')}
  return k;
}
fn theirs(p: vec2f, right: f32) -> vec4f { let q = clamp(p * 0.5 + 0.5, vec2f(0.5 / 1024.0), vec2f(1.0 - 1.0 / 1024.0)); let c = textureSampleLevel(photo, line, vec2f((q.x + right) * 0.5, q.y), 0.0); return vec4f(c.rgb * c.a, c.a); }
/** The head as it is now, colours times share. */
fn head(q: vec2f) -> vec4f {
  var t = textureSampleLevel(place, line, q, 0.0) + (q * 2.0 - 1.0).xyxy; var s = textureSampleLevel(much, line, q, 0.0).x; var c = textureSampleLevel(rgb, line, q, 0.0).rgb;
  let a = (q * 256.0 - box[0].xy) / vec2f(80, 56); let b = (q * 256.0 - box[1].xy) / vec2f(112, 36); var lay = vec4f(0);
  if (all(a > vec2f(0)) && all(a < vec2f(1))) { let m = rim(a, vec2f(80, 56)); lay = textureSampleLevel(paint0, line, a, 0.0); lay.a *= m; t += m * textureSampleLevel(fix0, line, a, 0, 0.0); let d = textureSampleLevel(fix0, line, a, 1, 0.0); s = clamp(s + m * (d.x - d.y), 0.0, 1.0); }
  if (all(b > vec2f(0)) && all(b < vec2f(1))) { let m = rim(b, vec2f(112, 36)); c = c * (1.0 - m) + m * textureSampleLevel(paint1, line, b, 0.0).rgb; t += m * textureSampleLevel(fix1, line, b, 0, 0.0); let d = textureSampleLevel(fix1, line, b, 1, 0.0); s = clamp(s + m * (d.x - d.y), 0.0, 1.0); }
  let p = mix(theirs(t.zw, 1.0), theirs(t.xy, 0.0), s); return vec4f(mix(clamp(p.rgb + c * p.a, vec3f(0), vec3f(p.a)), lay.rgb * p.a, lay.a), p.a);
}
${
  body
    ? `struct Spot { @builtin(position) at: vec4f, @location(0) source: vec2f }
@vertex fn net(@location(0) to: vec2f, @location(1) source: vec2f) -> Spot { let u = (to - vec2f(${vx}, ${vy})) / vec2f(${vw}, ${vh}) * 2.0 - 1.0; return Spot(vec4f(u.x, -u.y, 0, 1), source); }
@fragment fn g(spot: Spot) -> @location(0) vec4f { let at = spot.at; var full = spot.source;`
    : `@fragment fn g(@builtin(position) at: vec4f) -> @location(0) vec4f { var full = at.xy * ${big} + vec2f(${vx}, ${vy});`
}
  let r0 = at.xy * ${big} / vec2f(${vw}, ${vh});
  // a soft front of light goes up; just before it fine grains are already there
  let fine = full / ${side.toFixed(1)}; let slant = vec2f(0.8 * fine.x - 0.6 * fine.y, 0.6 * fine.x + 0.8 * fine.y); let grain = cloud(slant * 210.0) * 0.45 + cloud(slant.yx * 74.0 + 3.0) * 0.35 + cloud(fine * 19.0) * 0.2; let when = clamp((${body ? '1.0' : '0.86'} - r0.y) / ${body ? '0.95' : '0.78'}, 0.0, 1.0) * 0.70 + grain * 0.12;
  let much_ = smoothstep(when, when + 0.18, there.x); if (much_ <= 0.0) { return vec4f(0); } let far = 1.0 - much_; let front = much_ * far * 4.0;
  full += vec2f(cloud(fine * 22.0 + there.y) - 0.5, 0.35 * far) * far * ${(0.05 * side).toFixed(1)};
  let r = full - vec2f(${x0}, ${y0}); let u = r / vec2f(${w}, ${h}); let inside = all(u > vec2f(0)) && all(u < vec2f(1));
  var k = textureSampleLevel(soft, line, u, 0.0).r; if (!inside) { k = 0.0; }
  let spot_ = (${at} + 0.5) / 512.0;
  ${
    body
      ? `// The picture of the head ends just below the jaw, in a curve. From there on the body's own picture goes along with what the head does, less and less:
  // at the seam both show the same, so a neck, its outline and long hair go through.
  let aside = spot_.x - there.z; let below = spot_.y - there.w + min(4.0 * aside * aside, 0.1);
  if (inside) {
    let q = still(spot_); let edge = smoothstep(vec2f(0.0), vec2f(0.03), min(u + vec2f(0.0, ${y0 < 3 ? '1.0' : '0.0'}), 1.0 - u)); let e = (textureSampleLevel(place, line, q, 0.0).xy + (q - spot_) * 2.0) * 256.0 * edge.x * edge.y * (1.0 - smoothstep(${(chin + 0.04).toFixed(4)}, ${(chin + 0.29).toFixed(4)}, below));
    full += vec2f(${back[0]} * e.x + ${back[1]} * e.y, ${back[2]} * e.x + ${back[3]} * e.y);
  }
  k *= 1.0 - smoothstep(${chin.toFixed(4)}, ${(chin + 0.04).toFixed(4)}, below);
  let under = textureSampleLevel(base, line, full / vec2f(${pw}, ${ph}), 0.0);`
      : 'let under = vec4f(0);'
  }
  var p = vec4f(under.rgb * under.a, under.a); if (k > 0.0) { p = mix(p, head(still(spot_)), k); }
  p *= much_ * ${
    body
      ? `${cut.bottom ? `(1.0 - smoothstep(${(1 - cut.bottom).toFixed(4)}, 1.0, r0.y))` : '1.0'} * ends(full)`
      : '(1.0 - smoothstep(0.80, 0.985, r0.y)) * smoothstep(0.0, 0.05, r0.x) * smoothstep(0.0, 0.05, 1.0 - r0.x)'
  };
  let glow = p.a * front * (0.35 + 0.5 * grain); return vec4f(min(p.rgb + vec3f(0.62, 0.82, 1.0) * glow, vec3f(p.a)), p.a);
}`;
const LOOK = `
@group(0) @binding(0) var line: sampler;
@group(0) @binding(1) var rgb: texture_2d<f32>;
@group(0) @binding(2) var place: texture_2d<f32>;
@group(0) @binding(3) var much: texture_2d<f32>;
@group(0) @binding(4) var photo: texture_2d<f32>;
@group(0) @binding(5) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(6) var paint0: texture_2d<f32>;
@group(0) @binding(7) var fix0: texture_2d_array<f32>;
@group(0) @binding(8) var paint1: texture_2d<f32>;
@group(0) @binding(9) var fix1: texture_2d_array<f32>;
@group(0) @binding(10) var behind: texture_2d<f32>;
@group(0) @binding(11) var loose: texture_2d<f32>;
@vertex fn v(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i >> 1u) * 4.0 - 1.0, 0, 1); }
fn skin(p: vec2f, right: f32) -> vec3f { let q = clamp(p * 0.5 + 0.5, vec2f(0.5 / 1024.0), vec2f(1.0 - 1.0 / 1024.0)); return textureSampleLevel(photo, line, vec2f((q.x + right) * 0.5, q.y), 0.0).rgb; }
fn rim(u: vec2f, n: vec2f) -> f32 { let e = clamp(min(u, 1.0 - u) * n / 4.0, vec2f(0), vec2f(1)); let q = e.x * e.y; return q * q * (3.0 - 2.0 * q); }
fn face(q: vec2f) -> vec3f {
  var t = textureSampleLevel(place, line, q, 0.0) + (q * 2.0 - 1.0).xyxy; var s = textureSampleLevel(much, line, q, 0.0).x; var c = textureSampleLevel(rgb, line, q, 0.0).rgb;
  let a = (q * 256.0 - box[0].xy) / vec2f(80, 56); let b = (q * 256.0 - box[1].xy) / vec2f(112, 36); var lay = vec4f(0);
  if (all(a > vec2f(0)) && all(a < vec2f(1))) { let m = rim(a, vec2f(80, 56)); lay = textureSampleLevel(paint0, line, a, 0.0); lay.a *= m; t += m * textureSampleLevel(fix0, line, a, 0, 0.0); let d = textureSampleLevel(fix0, line, a, 1, 0.0); s = clamp(s + m * (d.x - d.y), 0.0, 1.0); }
  if (all(b > vec2f(0)) && all(b < vec2f(1))) { let m = rim(b, vec2f(112, 36)); c = c * (1.0 - m) + m * textureSampleLevel(paint1, line, b, 0.0).rgb; t += m * textureSampleLevel(fix1, line, b, 0, 0.0); let d = textureSampleLevel(fix1, line, b, 1, 0.0); s = clamp(s + m * (d.x - d.y), 0.0, 1.0); }
  // The background does not go along: what was behind the person where this spot comes from is taken away, what is behind them here is put in.
  let own_ = textureSampleLevel(behind, line, t.xy * 0.5 + 0.5, 0.0).a; let here = textureSampleLevel(behind, line, q, 0.0).rgb; let l = textureSampleLevel(loose, line, t.xy * 0.5 + 0.5, 0.0); let first = skin(t.xy, 0.0);
  return clamp(mix(c * own_ + mix(skin(t.zw, 1.0), first, s) + (1.0 - own_) * (here - mix(l.rgb, first, l.a)), lay.rgb, lay.a), vec3f(0), vec3f(1));
}
`;

/** Which part of the photo is shown, and where the person goes on beyond it: there they fade out. */
function seen({ rgba, w, h, joints: j }: Alone, show: Show, roi: number[], side: number): Pick<View, 'box' | 'body' | 'cut'> {
  if (show === 'head') return { box: roi, body: false, cut: { sides: {}, bottom: 0 } };
  const on = (x: number, y: number) => rgba[4 * (y * w + x) + 3] > 40;
  let top = 0;
  const row = (y: number) => {
    let k = 0;
    for (let x = 0; x < w; x += 2) if (on(x, y)) k++;
    return k > w / 200;
  };
  while (top < h - 1 && !row(top)) top++;
  let end = h - 1;
  while (end > top && !row(end)) end--;
  // half of somebody goes to a little below the hips
  const hips = j && j[3 * 23 + 2] > 0.5 && j[3 * 24 + 2] > 0.5 ? 0.5 * (j[3 * 23 + 1] + j[3 * 24 + 1]) : 0,
    chest = hips ? 0.5 * (j![3 * 11 + 1] + j![3 * 12 + 1]) : 0,
    far = show !== 'half' ? end : Math.min(end, Math.round(hips ? hips + 0.22 * (hips - chest) : top + 2.8 * side));
  let left = w - 1,
    right = 0;
  for (let y = top; y <= far; y += 2) {
    let a = 0,
      b = w - 1;
    while (a < left && !on(a, y)) a++;
    while (b > right && !on(b, y)) b--;
    left = Math.min(left, a);
    right = Math.max(right, b);
  }
  const room = Math.round(0.05 * side),
    aside = Math.round(0.14 * side), // for putting the weight on the other foot
    x0 = left - aside,
    x1 = right + aside,
    y0 = Math.max(0, top - room),
    y1 = far < end ? far : Math.min(h, end + room),
    more = far < end || end > h - 4;
  return {
    box: [x0, y0, x1 - x0, y1 - y0],
    body: true,
    // who is shown down to the lower edge of a picture ends there, sharp; the canvas is laid a little below that edge
    cut: {
      bottom: more && show === 'whole' ? Math.min(0.3, (0.22 * side) / (y1 - y0)) : 0,
      sides: ends({ rgba, w, h }),
    },
  };
}

/** How wide the face picture is in the photo: the makers' table is a straight one, two of its spots say it. */
const wide = ({ roi: [x0, x1], map1 }: Maps) =>
  (512 / Math.hypot(map1[2 * (x1 - x0 - 1)] - map1[0], map1[2 * (x1 - x0 - 1) + 1] - map1[1])) * (x1 - x0 - 1);
/** Which part of the photo the canvas shows, and how many pixels it has. */
export function framed(body: Alone, show: Show, maps: Maps) {
  const side = wide(maps),
    [x0, x1, y0, y1] = maps.roi,
    view = seen(body, show, [x0, y0, x1 - x0, y1 - y0], side),
    share = Math.min(2, { head: 768, bust: 1100, half: 1280, whole: 1600 }[show] / Math.max(view.box[2], view.box[3]));
  return { ...view, side, share, size: [Math.round(view.box[2] * share), Math.round(view.box[3] * share)] as [number, number] };
}

export class Light {
  bytes = 0;
  ctx?: GPUCanvasContext;
  private steps: { name: string; pipe: GPUComputePipeline; bind: GPUBindGroup; n: [number, number, number] }[] = [];
  private coming: Promise<void>[] = [];
  /** Whose graphics chip it is, for looking into it. */
  chip = '';
  /** The system took the graphics chip away, for instance because a picture took too long. */
  get lost(): Promise<unknown> {
    return this.dev.lost;
  }
  private pipe?: GPURenderPipeline;
  private bind?: GPUBindGroup;
  private film!: GPUBuffer;
  private points!: GPUBuffer;
  private box!: GPUBuffer;
  private say!: Float32Array[];
  private wide!: Float32Array;
  private rgb!: GPUTexture;
  private from!: GPUTexture;
  private much!: GPUTexture;
  private detail!: GPUTexture;
  private back: GPUTexture[] = [];
  private tex!: GPUTexture;
  private lows!: GPUTexture;
  private own!: GPUBuffer;
  private sheet!: GPUTexture;
  private mouths!: GPUTexture;
  private lead!: GPUTexture;
  private eight!: GPUBuffer;
  private lids!: GPUBuffer;
  private parts: { paint: GPUTexture; fix: GPUTexture }[] = [];
  private like = 0;
  private sure = 0;
  private also!: Float32Array;
  private lid!: Float32Array;
  private firm = 1;
  private rest!: Float32Array;
  private rest1!: Float32Array;
  private v!: Float32Array;
  private keys!: Float32Array;
  private cut!: Float32Array;
  private constructor(
    private dev: GPUDevice,
    private net: Pack,
    private half: boolean,
  ) {}

  static async make(net: Pack) {
    const gpu = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
    if (!gpu) return undefined;
    const half = gpu.features.has('shader-f16'),
      dev = await gpu.requestDevice({ requiredFeatures: (['shader-f16', 'timestamp-query'] as const).filter(f => gpu.features.has(f)) }),
      q = new Light(dev, net, half);
    q.chip = `${gpu.info?.vendor ?? ''} ${gpu.info?.architecture ?? ''}`.trim();
    q.build();
    await Promise.all(q.coming);
    return q;
  }
  /** A tensor as numbers; big ones travel in 8 bits with a scale per row. */
  private read(name: string, from: Pack = this.net) {
    const t = from.tensors[name],
      n = t.shape.reduce((a, b) => a * b, 1);
    if (t.scale === undefined) return new Float32Array(from.bin.slice(t.at, t.at + n * 4));
    const q = new Int8Array(from.bin, t.at, n),
      s = new Float32Array(from.bin.slice(t.scale, t.scale + t.shape[0] * 4)),
      out = new Float32Array(n),
      each = n / t.shape[0];
    for (let i = 0; i < n; i++) out[i] = q[i] * s[Math.floor(i / each)];
    return out;
  }
  private room(size: number, usage = 0) {
    this.bytes += size;
    return this.dev.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | usage });
  }
  private put(x: Float32Array) {
    const half = this.half,
      data = half ? new (globalThis as any).Float16Array(x) : x,
      b = this.room(Math.ceil(data.byteLength / 16) * 16);
    this.dev.queue.writeBuffer(b, 0, data);
    return b;
  }
  /** n pixels with c numbers each. */
  private field(n: number, c: number) {
    return this.room(n * up4(c) * (this.half ? 8 : 16));
  }
  private step(code: string, things: (GPUBuffer | GPUTextureView | GPUSampler)[], n: [number, number, number], name = 'other') {
    const head = this.half
      ? 'enable f16;\nalias F = f16; alias V = vec4<f16>; alias M4 = mat4x4<f16>;\n'
      : 'alias F = f32; alias V = vec4<f32>; alias M4 = mat4x4<f32>;\n';
    const s = { name, n } as (typeof this.steps)[number];
    this.steps.push(s);
    // All at once and beside the page: one after the other they hold up the whole browser, on Windows for many seconds.
    this.coming.push(
      this.dev
        .createComputePipelineAsync({
          layout: 'auto',
          compute: { module: this.dev.createShaderModule({ code: head + code }), entryPoint: 'main' },
        })
        .then(pipe => {
          s.pipe = pipe;
          s.bind = this.dev.createBindGroup({
            layout: pipe.getBindGroupLayout(0),
            entries: things.map((t, binding) => ({ binding, resource: t instanceof GPUBuffer ? { buffer: t } : t })),
          });
        }),
    );
  }
  /** One convolution, with what comes after it: `film` (scale and shift from the numbers), `add` (onto this), bend (leaky, 0.2). */
  private conv(
    name: string,
    from: GPUBuffer,
    to: GPUBuffer,
    side: number,
    o: {
      film?: number;
      add?: GPUBuffer;
      bend?: boolean;
      two?: boolean;
      high?: number;
      both?: GPUBuffer;
      wide?: [number, number, number][];
    } = {},
  ) {
    const [out, inn, k] = this.net.tensors[name + '.weight'].shape,
      w = this.read(name + '.weight'),
      b = this.read(name + '.bias'),
      where = Array.from({ length: inn }, (_, q) => {
        const r = o.wide?.find(([a, n]) => q >= a && q < a + n);
        return r ? q - r[0] + r[2] : q;
      }),
      I = up4(where[inn - 1] + 1),
      O = up4(out),
      K = k * k,
      m = new Float32Array(O * K * I * 16),
      S = side,
      s = o.two ? 2 : 1,
      D = S / s,
      H = o.high ?? S;
    for (let p = 0; p < out; p++)
      for (let q = 0; q < inn; q++)
        for (let t = 0; t < K; t++)
          m[(((p >> 2) * K + t) * I + (where[q] >> 2)) * 16 + (where[q] & 3) * 4 + (p & 3)] = w[(p * inn + q) * K + t];
    const bias = new Float32Array(O * 4);
    bias.set(b);
    const things = [this.put(m), this.put(bias), from, to];
    let more = '';
    if (o.film !== undefined) {
      more += `@group(0) @binding(${things.length}) var<storage, read> say: array<vec4f>;\n`;
      things.push(this.film);
    }
    if (o.add) {
      more += `@group(0) @binding(${things.length}) var<storage, read> plus: array<V>;\n`;
      things.push(o.add);
    }
    if (o.both) {
      more += `@group(0) @binding(${things.length}) var<storage, read_write> bent: array<V>;\n`;
      things.push(o.both);
    }
    this.step(
      `
@group(0) @binding(0) var<storage, read> w: array<M4>;
@group(0) @binding(1) var<storage, read> b: array<V>;
@group(0) @binding(2) var<storage, read> x: array<V>;
@group(0) @binding(3) var<storage, read_write> y: array<V>;
${more}
fn inside(g: vec3u) -> bool { return i32(g.x) < ${D} && i32(g.y) < ${H / s}; }
@compute @workgroup_size(8, 8, 1) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (!inside(g)) { return; } let at = vec2i(g.xy) * ${s}; let c = i32(g.z); var v = b[c]; var r = c * ${K * I};
  for (var t = 0; t < ${K}; t++) {
    let p = at + vec2i(t % ${k}, t / ${k}) - ${k >> 1};
    if (all(p >= vec2i(0)) && all(p < vec2i(${S}, ${H}))) { let q = (p.y * ${S} + p.x) * ${I}; ${Array.from({ length: I }, (_, i) => `v += w[r + ${i}] * x[q + ${i}];`).join(' ')} }
    r += ${I};
  }
  let o = (i32(g.y) * ${D} + i32(g.x)) * ${O} + c;
  ${o.add ? 'v += plus[o];' : ''}
  ${o.film !== undefined ? `v = v * (1.0 + V(say[${o.film / 4} + c])) + V(say[${o.film / 4 + O} + c]);` : ''}
  ${o.bend ? 'v = select(v * 0.2, v, v > V(0));' : ''}
  y[o] = v;${o.both ? ' bent[o] = select(v * 0.2, v, v > V(0));' : ''}
}`,
      things,
      [Math.ceil(D / 8), Math.ceil(H / s / 8), O],
      name,
    );
  }

  /** Onto `a` comes `u`, half its size, drawn out smoothly; then scale and shift, then bend. */
  private grow(a: GPUBuffer, u: GPUBuffer, to: GPUBuffer, W: number, H: number, c: number, film = -1, name = 'grow') {
    const C = up4(c),
      w = W / 2,
      h = H / 2,
      things = [a, u, to];
    if (film >= 0) things.push(this.film);
    this.step(
      `
@group(0) @binding(0) var<storage, read> a: array<V>;
@group(0) @binding(1) var<storage, read> u: array<V>;
@group(0) @binding(2) var<storage, read_write> y: array<V>;
${film >= 0 ? '@group(0) @binding(3) var<storage, read> say: array<vec4f>;' : ''}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= ${W}u || g.y >= ${H}u) { return; }
  let s = (vec2f(g.xy) + 0.5) * 0.5 - 0.5; let p = vec2i(floor(s)); let k = vec2<F>(fract(s)); let l = clamp(p, vec2i(0), vec2i(${w - 1}, ${h - 1})); let r = clamp(p + 1, vec2i(0), vec2i(${w - 1}, ${h - 1})); let o = i32(g.y * ${W} + g.x) * ${C};
  for (var c = 0; c < ${C}; c++) {
    var v = a[o + c] + mix(mix(u[(l.y * ${w} + l.x) * ${C} + c], u[(l.y * ${w} + r.x) * ${C} + c], k.x), mix(u[(r.y * ${w} + l.x) * ${C} + c], u[(r.y * ${w} + r.x) * ${C} + c], k.x), k.y);
    ${film >= 0 ? `v = v * (1.0 + V(say[${film / 4} + c])) + V(say[${film / 4 + C} + c]);` : ''}
    y[o + c] = select(v * 0.2, v, v > V(0));
  }
}`,
      things,
      [Math.ceil(W / 8), Math.ceil(H / 8), 1],
      name,
    );
  }

  private build() {
    const { A, M, B, T, P } = this.net.cfg!,
      dev = this.dev,
      f = (n: number, c: number) => this.field(n * n, c),
      F16 = (globalThis as any).Float16Array;
    this.wide = this.read('wide');
    this.like = this.read('mouth.like')[0];
    this.sure = Math.log(1 + Math.exp(this.read('mouth.sure')[0]));
    this.also = this.read('mouth.also');
    this.lid = this.read('part.1.sure');
    this.say = [
      'say.0',
      'say.2',
      'film',
      'film2',
      'mouth.say.0',
      'mouth.say.2',
      'mouth.film',
      'mouth.fit.0',
      'mouth.fit.2',
      'mouth.fit.4',
      'part.1.fit.0',
      'part.1.fit.2',
    ].flatMap(n => [this.read(n + '.weight'), this.read(n + '.bias')]);
    const one = this.say[5].length,
      two = this.say[7].length,
      three = this.say[13].length;
    this.film = this.room((one + two + three) * 4);
    this.box = this.room(32, GPUBufferUsage.UNIFORM);
    this.points = this.room(65 * 16);
    const near = this.read('near'),
      pull = this.read('pull'),
      still = this.read('still')[0],
      n = (x: number) => {
        const s = x.toPrecision(8);
        return /[.e]/.test(s) ? s : s + '.0';
      };
    this.own = f(64, 12);
    this.eight = this.room((8 * 21 + 24) * 16);
    const layers = (w: number, h: number, n: number) => {
      this.bytes += w * h * n * 8;
      return dev.createTexture({
        size: [w, h, n],
        format: 'rgba16float',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
      });
    };
    this.sheet = layers(MOUTH.w, MOUTH.h, (8 * MOUTH.S) / 4);
    this.mouths = layers(MOUTH.w * 2, MOUTH.h * 2, 8);
    this.lead = layers(MOUTH.w, MOUTH.h, 16);
    this.lids = this.field(EYES.w * EYES.h, 8);
    const deep = up4(T),
      side = 256;
    this.tex = dev.createTexture({
      size: [side, side, deep * 2],
      format: 'rgba16float',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
    this.lows = dev.createTexture({
      size: [side, side, 2],
      format: 'rgba16float',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
    this.bytes += side * side * (deep + 1) * 16;
    this.detail = dev.createTexture({
      size: [2048, 1024],
      format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    });
    this.bytes += 8388608;
    this.layers([new Uint8Array([0, 0, 0, 255]), new Uint8Array(4)]); // everything belongs to the person
    // the control points as fields, and how the surroundings moved with them: towards the first and towards the second picture
    const x0 = f(64, 40),
      move = f(64, 4);
    this.step(
      `
@group(0) @binding(0) var<storage, read> k: array<vec4f, 65>;
@group(0) @binding(1) var<storage, read> own: array<V>;
@group(0) @binding(2) var<storage, read_write> x: array<V>;
@group(0) @binding(3) var<storage, read_write> drift: array<V>;
const near = array<f32, 21>(${Array.from(near, v => n(0.5 / Math.exp(v) ** 2))});
const pull = array<f32, 21>(${Array.from(pull, n)});
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let at = (vec2f(g.xy) + 0.5) / 32.0 - 1.0; var h: array<f32, 21>; var sum = exp(${n(still)}); var all = 0.0; var c = vec2f(0); var a = vec3f(0); var b = vec3f(0);
  for (var i = 0; i < 21; i++) { let d = at - k[i].xy; let e = -dot(d, d) * near[i]; h[i] = exp(e); let w = exp(e + pull[i]); all += w; c += w * k[i].xy; a += w * (k[21 + i].xyz - k[i].xyz); b += w * (k[42 + i].xyz - k[i].xyz); }
  sum += all; let far = (at * all - c) / sum; let s = k[63]; let t = k[64]; a = a / sum + vec3f(dot(s.xy, far), dot(s.zw, far), 0); b = b / sum + vec3f(dot(t.xy, far), dot(t.zw, far), 0);
  let p = g.y * 64 + g.x; let o = p * 10; let q = p * 3; let u = a * 8.0; let v = b * 8.0; let i = own[q]; let j = own[q + 1]; let l = own[q + 2];
  for (var r = 0u; r < 5; r++) { x[o + r] = V(vec4f(h[r * 4], h[r * 4 + 1], h[r * 4 + 2], h[r * 4 + 3])); }
  x[o + 5] = V(vec4f(h[20], u)); x[o + 6] = i; x[o + 7] = j; x[o + 8] = l; x[o + 9] = V(vec4f(v, 0)); drift[p] = V(vec4f(a.xy, b.xy));
}`,
      [this.points, this.own, x0, move],
      [8, 8, 1],
      'points',
    );
    let at = 0;
    const film = (c: number) => {
      const a = at;
      at += 2 * c;
      return a;
    };
    const a0 = f(64, A),
      a1 = f(64, A),
      y0 = f(32, M),
      t = f(32, M),
      y1 = f(32, M),
      y2 = f(32, M),
      u = f(32, A),
      a2 = f(64, A),
      a3 = f(64, A),
      a4 = f(64, A),
      go = f(64, 4);
    this.conv('a0', x0, a0, 64, { film: film(A), bend: true });
    this.conv('a1', a0, a1, 64, { bend: true });
    this.conv('d', a1, y0, 64, { film: film(M), bend: true, two: true });
    this.conv('m.0', y0, t, 32, { film: film(M), bend: true });
    this.conv('m.1', t, y1, 32, { add: y0 });
    this.conv('m.2', y1, t, 32, { film: film(M), bend: true });
    this.conv('m.3', t, y2, 32, { add: y1, film: film(M), bend: true });
    this.conv('u', y2, u, 32);
    this.grow(a1, u, a2, 64, 64, A);
    this.conv('a2', a2, a3, 64, { film: film(A), bend: true });
    this.conv('a3', a3, a4, 64, { add: a2, bend: true });
    this.conv('go', a4, go, 64);
    const smooth = (
      name: string,
      C: number,
    ) => `fn ${name}_(p: vec2i, c: i32) -> V { let q = clamp(p, vec2i(0), vec2i(63)); return ${name}[(q.y * 64 + q.x) * ${C} + c]; }
fn ${name}At(g: vec2u, c: i32) -> V { let s = (vec2f(g) + 0.5) * 0.5 - 0.5; let p = vec2i(floor(s)); let w = vec2<F>(fract(s)); return mix(mix(${name}_(p, c), ${name}_(p + vec2i(1, 0), c), w.x), mix(${name}_(p + vec2i(0, 1), c), ${name}_(p + vec2i(1, 1), c), w.x), w.y); }`;
    const In = 2 * deep + 2 + up4(A),
      h0 = f(128, In * 4),
      h1 = f(128, B),
      h2 = f(128, B),
      h3 = f(128, B),
      last = f(128, 56),
      at128 = f(128, 4),
      both = f(128, 8),
      line = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }),
      looks = this.tex.createView({ dimension: '2d-array' });
    // The painter wants two times three colours next to each other, then the numbers from below: 48 + 6 + 48. The six are put at the end instead, see `sorted`.
    this.step(
      `
@group(0) @binding(0) var<storage, read> go: array<V>;
@group(0) @binding(1) var<storage, read> drift: array<V>;
@group(0) @binding(2) var<storage, read> a: array<V>;
@group(0) @binding(3) var looks: texture_2d_array<f32>;
@group(0) @binding(4) var line: sampler;
@group(0) @binding(5) var<storage, read_write> y: array<V>;
@group(0) @binding(6) var<storage, read_write> to: array<V>;
@group(0) @binding(7) var lows: texture_2d_array<f32>;
@group(0) @binding(8) var<storage, read_write> two: array<V>;
${smooth('go', 1)}
${smooth('drift', 1)}
${smooth('a', up4(A))}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y * 128 + g.x); let f = driftAt(g.xy, 0) + goAt(g.xy, 0) * 0.1; to[i] = f;
  let p = ((vec2f(g.xy) + 0.5) / 64.0 - 1.0).xyxy + vec4f(f); let q = p * 0.5 + 0.5; let o = i * ${In};
  let c = textureSampleLevel(lows, line, q.xy, 0, 0.0).rgb; let d = textureSampleLevel(lows, line, q.zw, 1, 0.0).rgb; two[i * 2] = V(vec4f(c, 0)); two[i * 2 + 1] = V(vec4f(d, 0));
  for (var r = 0; r < ${deep}; r++) { y[o + r] = V(textureSampleLevel(looks, line, q.xy, r, 0.0)); y[o + ${deep} + r] = V(textureSampleLevel(looks, line, q.zw, ${deep} + r, 0.0)); }
  y[o + ${2 * deep}] = V(vec4f(c - 0.5, 0)); y[o + ${2 * deep + 1}] = V(vec4f(d - 0.5, 0));
  for (var r = 0; r < ${up4(A)}; r++) { y[o + ${2 * deep + 2} + r] = aAt(g.xy, r); }
}`,
      [go, move, a4, looks, line, h0, at128, this.lows.createView({ dimension: '2d-array' }), both],
      [16, 16, 1],
      'fetch',
    );
    this.conv('b0', h0, h1, 128, {
      film: film(B),
      bend: true,
      wide: [
        [0, 2 * T, 0],
        [2 * T, 3, 2 * T],
        [2 * T + 3, 3, 2 * T + 4],
        [2 * T + 6, A, 2 * T + 8],
      ],
    });
    this.conv('b1', h1, h2, 128, { bend: true });
    this.conv('b2', h2, h3, 128, { add: h1, bend: true });
    this.conv('out', h3, last, 128);
    const paper = (w: number, h = w, deep = 1) => {
      this.bytes += w * h * deep * 8;
      return dev.createTexture({
        size: [w, h, deep],
        format: 'rgba16float',
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
      });
    };
    this.rgb = paper(512);
    this.from = paper(128);
    this.much = paper(128);
    this.step(
      `
@group(0) @binding(0) var<storage, read> x: array<V>;
@group(0) @binding(1) var<storage, read> to: array<V>;
@group(0) @binding(2) var rgb: texture_storage_2d<rgba16float, write>;
@group(0) @binding(3) var place: texture_storage_2d<rgba16float, write>;
@group(0) @binding(4) var much: texture_storage_2d<rgba16float, write>;
@group(0) @binding(5) var<storage, read> eight: array<vec4f, 192>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y * 128 + g.x); let o = i * 14;
  for (var r = 0; r < 4; r++) { let a = vec4f(x[o + r]); let b = vec4f(x[o + 4 + r]); let c = vec4f(x[o + 8 + r]); for (var k = 0; k < 4; k++) { textureStore(rgb, vec2i(g.xy) * 4 + vec2i(k, r), vec4f(vec3f(a[k], b[k], c[k]) * 0.5, 1)); } }
  var s = vec4f(1.0 / (1.0 + exp(-f32(x[o + 13].z) * select(1.0, 3.0, eight[189].z > 1.0))));
  if (eight[189].z > 1.0) { // drawn characters: above the nose all of the first picture; in a blink both eyes, as large as they are far apart, from the second
    let u = (vec2f(g.xy) + 0.5) / 64.0 - 1.0; let e = eight[190]; let q = eight[191]; let size = vec2f(0.42, 0.55) * q.x; let a = (u - e.xy - vec2f(0.08, 0.12) * q.x) / size; let b = (u - e.zw - vec2f(-0.08, 0.12) * q.x) / size; let a2 = a * a; let b2 = b * b;
    let near_ = 1.0 - min(dot(a2, a2), dot(b2, b2)); let eye = 1.0 - eight[189].w / (1.0 + exp(-near_ * 16.0)); s = mix(vec4f(eye), s, 1.0 / (1.0 + exp(-(u.y - q.y) * q.z)));
  }
  textureStore(place, vec2i(g.xy), vec4f(to[i]) + vec4f(x[o + 12]) * 0.02); textureStore(much, vec2i(g.xy), s);
}`,
      [last, at128, this.rgb.createView(), this.from.createView(), this.much.createView(), this.eight],
      [16, 16, 1],
      'soft',
    );
    // Mouth and eyes once more, in cells of 4 of the 1024 pixels.
    const start = (i: number, w: number, h: number, more: GPUBuffer, C: number, to: GPUBuffer) =>
      this.step(
        `
@group(0) @binding(0) var<storage, read> h: array<V>;
@group(0) @binding(1) var<storage, read> more: array<V>;
@group(0) @binding(2) var place: texture_2d<f32>;
@group(0) @binding(3) var looks: texture_2d_array<f32>;
@group(0) @binding(4) var line: sampler;
@group(0) @binding(5) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(6) var<storage, read_write> y: array<V>;
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= ${w}u || g.y >= ${h}u) { return; }
  let i = i32(g.y) * ${w} + i32(g.x); let o = i * ${up4(B) + 2 * deep + 1 + C}; let u = (box[${i}].xy + vec2f(g.xy) + 0.5) / 256.0; let q = (textureSampleLevel(place, line, u, 0.0) + (u * 2.0 - 1.0).xyxy) * 0.5 + 0.5;
  let s = u * 128.0 - 0.5; let p = vec2i(floor(s)); let w = vec2<F>(fract(s)); let a = clamp(p, vec2i(0), vec2i(127)); let b = clamp(p + 1, vec2i(0), vec2i(127));
  for (var c = 0; c < ${up4(B)}; c++) { y[o + c] = mix(mix(h[(a.y * 128 + a.x) * ${up4(B)} + c], h[(a.y * 128 + b.x) * ${up4(B)} + c], w.x), mix(h[(b.y * 128 + a.x) * ${up4(B)} + c], h[(b.y * 128 + b.x) * ${up4(B)} + c], w.x), w.y); }
  for (var c = 0; c < ${deep}; c++) { y[o + ${up4(B)} + c] = V(textureSampleLevel(looks, line, q.xy, c, 0.0)); y[o + ${up4(B) + deep} + c] = V(textureSampleLevel(looks, line, q.zw, ${deep} + c, 0.0)); }
  y[o + ${up4(B) + 2 * deep}] = V(vec4f((u * 2.0 - 1.0 - box[${i}].zw) * 4.0, 0, 0)); for (var c = 0; c < ${C}; c++) { y[o + ${up4(B) + 2 * deep + 1} + c] = more[i * ${C} + c]; }
}`,
        [h3, more, this.from.createView(), looks, line, this.box, to],
        [Math.ceil(w / 8), Math.ceil(h / 4), 1],
        `start ${i}`,
      );
    const eights = `struct Eight { k: array<array<vec4f, 21>, 8>, turn: array<vec4f, 8>, cut: array<vec4f, 16> }`; // cut 8-10: how much the held teeth are wanted, 11-12: how open the eyes are
    const wide = (c: number): [number, number, number][] => [
      [0, B + 2 * T + 2, 0],
      [B + 2 * T + 2, c, B + 2 * T + 4],
    ];
    {
      // the mouth is put together from this person's eight sharp ones: which of them, and from where, for 2 x 2 spots in every cell
      const { w, h, S, P, Q } = MOUTH,
        N = w * h,
        G = (c: number) => this.field(N, c),
        g_ = (c: number) => this.field(N / 4, c),
        all = B + 4 + 11 * S,
        z0 = G(all),
        to8 = this.room((N * 6 + 3) * 16),
        x0 = G(P),
        x1 = G(P),
        x1b = G(P),
        y0 = g_(Q),
        t = g_(Q),
        y1 = g_(Q),
        y2 = g_(Q),
        v = g_(P),
        x2 = G(P),
        s = G(P),
        x3 = G(P),
        end = G(84);
      at = one + two;
      const LOOK = 'const LOOKS = array<i32, 11>(0, 1, 2, 3, 4, 5, 6, 7, 5, 2, 3);';
      this.step(
        `
${eights}
@group(0) @binding(0) var<storage, read> k: array<vec4f, 65>;
@group(0) @binding(1) var<storage, read> eight: Eight;
@group(0) @binding(2) var line: sampler;
@group(0) @binding(3) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(4) var<storage, read_write> to: array<vec4f>;
@group(0) @binding(5) var place: texture_2d<f32>;
@group(0) @binding(6) var much: texture_2d<f32>;
@group(0) @binding(7) var lead: texture_2d_array<f32>;
const near = array<f32, 21>(${Array.from(near, v => n(0.5 / Math.exp(v) ** 2))});
const pull = array<f32, 21>(${Array.from(pull, n)});
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y) * ${w} + i32(g.x); let u = (box[0].xy + vec2f(g.xy) + 0.5) / 256.0; let here = u * 2.0 - 1.0; var w: array<f32, 21>; var sum = exp(${n(still)}); var all = 0.0; var c = vec2f(0);
  for (var j = 0; j < 21; j++) { let d = here - k[j].xy; let e = exp(-dot(d, d) * near[j] + pull[j]); w[j] = e; all += e; c += e * k[j].xy; }
  sum += all; let far = (here * all - c) / sum; var was = vec2f(0); let came = textureSampleLevel(place, line, u, 0.0); let which = textureSampleLevel(much, line, u, 0.0).x;
  let at0 = ((here + came.xy + 1.0) * 128.0 - eight.cut[0].xy) / vec2f(${w}, ${h}); let at3 = ((here + came.zw + 1.0) * 128.0 - eight.cut[3].xy) / vec2f(${w}, ${h}); // where this spot lies in look 0 and in look 3; from there the measured maps of this person lead to all eight
  for (var q = 0; q < 8; q++) {
    var m = vec2f(0); for (var j = 0; j < 21; j++) { m += w[j] * (eight.k[q][j].xy - k[j].xy); } let r = eight.turn[q]; m = m / sum + vec2f(dot(r.xy, far), dot(r.zw, far));
    let l0 = textureSampleLevel(lead, line, at0, q, 0.0); let l3 = textureSampleLevel(lead, line, at3, q + 8, 0.0); let w0 = l0.z * l0.z * (0.15 + which); let w3 = l3.z * l3.z * (1.15 - which); m = (m * 0.1 + w0 * (came.xy + l0.xy) + w3 * (came.zw + l3.xy)) / (0.1 + w0 + w3);
    if ((q & 1) == 0) { was = m; } else { to[i * 6 + (q >> 1)] = vec4f(was, m); }
  }
}`,
        [
          this.points,
          this.eight,
          line,
          this.box,
          to8,
          this.from.createView(),
          this.much.createView(),
          this.lead.createView({ dimension: '2d-array' }),
        ],
        [w / 8, h / 4, 1],
        'mouth.places',
      );
      // Teeth do not squeeze when a mouth is half open: those of the talking mouths, look 5 and look 2, are offered once more held still with the skull, and those of look 3 held still with the jaw. How far the skull and the jaw went is the middle of a strip above the lips and of one on the chin.
      this.step(
        `
@group(0) @binding(0) var<storage, read_write> to: array<vec4f>;
fn middle(q: i32, top: i32) -> vec2f { var m = vec2f(0); for (var y = top; y < top + 8; y++) { for (var x = 28; x < 52; x++) { let a = to[(y * ${w} + x) * 6 + (q >> 1)]; m += select(a.xy, a.zw, (q & 1) == 1); } } return m / 192.0; }
@compute @workgroup_size(1) fn main() { to[${N * 6}] = vec4f(middle(5, 8), 40.0, 12.0); to[${N * 6 + 1}] = vec4f(middle(2, 8), 40.0, 12.0); to[${N * 6 + 2}] = vec4f(middle(3, 42), 40.0, 46.0); }`,
        [to8],
        [1, 1, 1],
        'mouth.held',
      );
      this.step(
        `
${eights}
${LOOK}
@group(0) @binding(0) var<storage, read> h: array<V>;
@group(0) @binding(1) var<storage, read> eight: Eight;
@group(0) @binding(2) var sheet: texture_2d_array<f32>;
@group(0) @binding(3) var line: sampler;
@group(0) @binding(4) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(5) var<storage, read_write> y: array<V>;
@group(0) @binding(6) var<storage, read_write> to: array<vec4f>;
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y) * ${w} + i32(g.x); let o = i * ${all / 4}; let u = (box[0].xy + vec2f(g.xy) + 0.5) / 256.0; let here = u * 2.0 - 1.0; var held: array<vec2f, 3>;
  for (var e = 0; e < 3; e++) { let v = to[${N * 6} + e]; let r = eight.turn[LOOKS[8 + e]]; let d = (vec2f(g.xy) + 0.5 - v.zw) / 128.0; held[e] = v.xy + vec2f(dot(r.xy, d), dot(r.zw, d)); }
  to[i * 6 + 4] = vec4f(held[0], held[1]); to[i * 6 + 5] = vec4f(held[2], 0, 0);
  for (var q = 0; q < 11; q++) {
    let a = to[i * 6 + (q >> 1)]; let m = select(a.xy, a.zw, (q & 1) == 1); let l = LOOKS[q];
    let p = ((here + m + 1.0) * 128.0 - eight.cut[l].xy) / vec2f(${w}, ${h}); y[o + ${up4(B) + 1} + q * 2] = V(textureSampleLevel(sheet, line, p, l * 2, 0.0)); y[o + ${up4(B) + 2} + q * 2] = V(textureSampleLevel(sheet, line, p, l * 2 + 1, 0.0));
  }
  let s = u * 128.0 - 0.5; let p = vec2i(floor(s)); let f = vec2<F>(fract(s)); let a = clamp(p, vec2i(0), vec2i(127)); let b = clamp(p + 1, vec2i(0), vec2i(127));
  for (var c = 0; c < ${up4(B)}; c++) { y[o + c] = mix(mix(h[(a.y * 128 + a.x) * ${up4(B)} + c], h[(a.y * 128 + b.x) * ${up4(B)} + c], f.x), mix(h[(b.y * 128 + a.x) * ${up4(B)} + c], h[(b.y * 128 + b.x) * ${up4(B)} + c], f.x), f.y); }
  y[o + ${up4(B)}] = V(vec4f((here - box[0].zw) * 4.0, 0, 0));
}`,
        [h3, this.eight, this.sheet.createView({ dimension: '2d-array' }), line, this.box, z0, to8],
        [w / 8, h / 4, 1],
        'mouth.start',
      );
      this.conv('mouth.q0', z0, x0, w, {
        high: h,
        film: film(P),
        bend: true,
        wide: [
          [0, B + 2, 0],
          [B + 2, 11 * S, B + 4],
        ],
      });
      this.conv('mouth.q1', x0, x1, w, { high: h, add: x0, both: x1b });
      this.conv('mouth.d', x1b, y0, w, { high: h, film: film(Q), bend: true, two: true });
      this.conv('mouth.m.0', y0, t, w / 2, { high: h / 2, bend: true });
      this.conv('mouth.m.1', t, y1, w / 2, { high: h / 2, add: y0, film: film(Q), bend: true });
      this.conv('mouth.m.2', y1, t, w / 2, { high: h / 2, bend: true });
      this.conv('mouth.m.3', t, y2, w / 2, { high: h / 2, add: y1, bend: true });
      this.conv('mouth.u', y2, v, w / 2, { high: h / 2 });
      this.grow(x1, v, x2, w, h, P, film(P), 'mouth.grow');
      this.conv('mouth.q2', x2, s, w, { high: h, bend: true });
      this.conv('mouth.q3', s, x3, w, { high: h, add: x2, bend: true });
      this.conv('mouth.out', x3, end, w, { high: h });
      const paint = paper(w * 2, h * 2),
        fix = paper(w, h, 2);
      this.parts.push({ paint, fix });
      this.step(
        `
${eights}
${LOOK}
@group(0) @binding(0) var<storage, read> x: array<V>;
@group(0) @binding(1) var<storage, read> go: array<vec4f>;
@group(0) @binding(2) var<storage, read> eight: Eight;
@group(0) @binding(3) var mouths: texture_2d_array<f32>;
@group(0) @binding(4) var line: sampler;
@group(0) @binding(5) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(6) var paint: texture_storage_2d<rgba16float, write>;
fn off(x_: i32, y_: i32, q: i32) -> vec2f { let i = clamp(y_, 0, ${h - 1}) * ${w} + clamp(x_, 0, ${w - 1}); let a = go[i * 6 + (q >> 1)] + vec4f(x[i * 21 + select(q >> 1, 16 + ((q - 8) >> 1), q > 7)]) * select(0.05, 0.0, eight.cut[13].z > 1.0); return select(a.xy, a.zw, (q & 1) == 1); }
// lips and teeth are this painter's, the skin around them is the picture itself; and how light it is as a whole
fn over(x_: i32, y_: i32) -> vec2f { let p = vec2i(clamp(x_, 0, ${w - 1}), clamp(y_, 0, ${h - 1})); let i = (p.y * ${w} + p.x) * 21; let d = (vec2f(p) + 0.5 - vec2f(${w / 2}, ${h / 2})) / vec2f(22.0, 15.0); let q = dot(d, d); return vec2f(dot(vec4f(x[i + 15]), vec4f(0.25)) + select(4.0, 60.0, eight.cut[13].z > 1.0) * exp(-q * q), f32(x[i + 20].z)); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let c = vec2i(g.xy >> vec2u(1)); let k = i32((g.x & 1u) + 2u * (g.y & 1u)); let o = (c.y * ${w} + c.x) * 21; let s = (vec2f(g.xy) + 0.5) * 0.5; let e = s - 0.5; let p = vec2i(floor(e)); let f = fract(e); let here = (box[0].xy + s) / 128.0 - 1.0;
  let free = select(4.0, 0.0, eight.cut[13].z > 1.0); var like: array<f32, 11>; var top = -1e9; for (var q = 0; q < 8; q++) { like[q] = f32(x[o + 4 + q][k]) * free + eight.cut[q].z; top = max(top, like[q]); }
  for (var e = 0; e < 3; e++) { let c = 70 + e * 4 + k; like[8 + e] = f32(x[o + (c >> 2)][c & 3]) * free + eight.cut[8 + e].z; top = max(top, like[8 + e]); }
  var sum = 0.0; var rgb = vec3f(0);
  for (var q = 0; q < 11; q++) { let a = exp((like[q] - top) * eight.cut[13].z); sum += a; let l = LOOKS[q]; if (a < 0.002) { continue; } let m = mix(mix(off(p.x, p.y, q), off(p.x + 1, p.y, q), f.x), mix(off(p.x, p.y + 1, q), off(p.x + 1, p.y + 1, q), f.x), f.y); rgb += a * textureSampleLevel(mouths, line, ((here + m + 1.0) * 128.0 - eight.cut[l].xy) / vec2f(${w}, ${h}), l, 0.0).rgb; }
  let al = mix(mix(over(p.x, p.y), over(p.x + 1, p.y), f.x), mix(over(p.x, p.y + 1), over(p.x + 1, p.y + 1), f.x), f.y);
  textureStore(paint, vec2i(g.xy), vec4f(rgb / sum * (1.0 + al.y * 0.125 * free) + vec3f(f32(x[o + 12][k]), f32(x[o + 13][k]), f32(x[o + 14][k])) * 0.075 * free, 1.0 / (1.0 + exp(-al.x))));
}`,
        [end, to8, this.eight, this.mouths.createView({ dimension: '2d-array' }), line, this.box, paint.createView()],
        [w / 4, h / 4, 1],
        'mouth.paint',
      );
    }
    {
      // the eyes are corrected
      const { w, h } = EYES,
        N = w * h,
        G = (c: number) => this.field(N, c),
        z0 = G(B + 2 * T + 12),
        x0 = G(P),
        t = G(P),
        x1 = G(P),
        x1b = G(P),
        x2 = G(P),
        end = G(20),
        p = 'part.1.';
      at = one + 2 * P;
      start(1, w, h, this.lids, 2, z0);
      this.conv(p + 'q0', z0, x0, w, { high: h, film: film(P), bend: true, wide: wide(8) });
      this.conv(p + 'q1', x0, t, w, { high: h, bend: true });
      this.conv(p + 'q2', t, x1, w, { high: h, add: x0, both: x1b });
      this.conv(p + 'q3', x1b, t, w, { high: h, bend: true });
      this.conv(p + 'q4', t, x2, w, { high: h, add: x1, bend: true });
      this.conv(p + 'out', x2, end, w, { high: h });
      const paint = paper(w * 2, h * 2),
        fix = paper(w, h, 2);
      this.parts.push({ paint, fix });
      this.step(
        `
${eights}
@group(0) @binding(0) var<storage, read> x: array<V>;
@group(0) @binding(1) var paint: texture_storage_2d<rgba16float, write>;
@group(0) @binding(2) var fix: texture_storage_2d_array<rgba16float, write>;
@group(0) @binding(3) var<storage, read> eight: Eight;
@group(0) @binding(4) var much: texture_2d<f32>;
@group(0) @binding(5) var line: sampler;
@group(0) @binding(6) var<uniform> box: array<vec4f, 2>;
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  let o = i32(g.y * ${w}u + g.x) * 5; let a = vec4f(x[o]); let b = vec4f(x[o + 1]); let c = vec4f(x[o + 2]); let own_ = select(1.0, 0.0, eight.cut[13].z > 1.0); // drawn eyes are told for the picture as a whole
  for (var k = 0; k < 4; k++) { textureStore(paint, vec2i(g.xy) * 2 + vec2i(k & 1, k >> 1), vec4f(vec3f(a[k], b[k], c[k]) * 0.5 * own_, 1)); }
  textureStore(fix, vec2i(g.xy), 0, vec4f(x[o + 3]) * 0.01 * own_); // an eye is either the open one of the picture or the shut one of the second picture, not both on top of each other
  let e = vec2f(g.xy) + 0.5 - vec2f(${w / 2}, ${h / 2}); let q = e / vec2f(40.0, 12.0); let q2 = q * q; let right = 1.0 / (1.0 + exp(-e.x / 3.0)); let near_ = exp(-dot(q2, q2)); let s = textureSampleLevel(much, line, (box[1].xy + vec2f(g.xy) + 0.5) / 256.0, 0.0).x;
  var d = vec4f(x[o + 4]) * 0.5; d.x += near_ * (mix(eight.cut[11].z, eight.cut[12].z, right) - s); textureStore(fix, vec2i(g.xy), 1, d * own_);
}`,
        [end, paint.createView(), fix.createView({ dimension: '2d-array' }), this.eight, this.much.createView(), line, this.box],
        [w / 8, h / 4, 1],
        'eyes.paint',
      );
    }
    this.net = { tensors: {}, bin: new ArrayBuffer(0) };
  }

  /** What is behind the person (plate.ts), square pictures. */
  private layers(all: Uint8Array<ArrayBuffer>[]) {
    this.back = all.map(x => {
      const n = Math.sqrt(x.length / 4),
        t = this.dev.createTexture({
          size: [n, n],
          format: 'rgba8unorm',
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
        });
      this.dev.queue.writeTexture({ texture: t }, x, { bytesPerRow: 4 * n }, [n, n]);
      this.bytes += x.length;
      return t;
    });
  }
  /** Another person: only their maps change, nothing is built anew. */
  async person(who: Pack | Told) {
    const dev = this.dev,
      F16 = (globalThis as any).Float16Array,
      get = (n: string) => ('maps' in who ? who.maps[n] : this.read(n, who));
    this.firm = 'maps' in who ? (who.maps.firm?.[0] ?? 1) : who.tensors.firm ? get('firm')[0] : 1;
    this.rest = get('rest');
    this.rest1 = get('rest1');
    this.v = get('v');
    const rows = (x: Float32Array, c: number, to: GPUBuffer) => {
      const n = x.length / c,
        C = up4(c) * 4,
        y = new Float32Array(n * C);
      for (let j = 0; j < c; j++) for (let i = 0; i < n; i++) y[i * C + j] = x[j * n + i];
      dev.queue.writeBuffer(to, 0, this.half ? new F16(y) : y);
    };
    rows(get('own'), 12, this.own);
    rows(get('part'), 8, this.lids);
    const sheets = (x: Float32Array, c: number, to: GPUTexture, first: number) => {
      const n = 65536,
        C = up4(c),
        y = new Float32Array(n * 4 * C);
      for (let j = 0; j < c; j++) for (let i = 0, o = (j >> 2) * n * 4 + (j & 3); i < n; i++) y[o + i * 4] = x[j * n + i];
      dev.queue.writeTexture({ texture: to, origin: [0, 0, first] }, new F16(y), { bytesPerRow: 2048, rowsPerImage: 256 }, [256, 256, C]);
    };
    const deep = this.tex.depthOrArrayLayers / 2;
    sheets(get('tex'), deep * 4, this.tex, 0);
    sheets(get('tex2'), deep * 4, this.tex, deep);
    sheets(get('low'), 3, this.lows, 0);
    sheets(get('low2'), 3, this.lows, 1);
    this.keys = get('keys');
    this.cut = get('cut');
    const layers = (x: Float32Array, c: number, to: GPUTexture) => {
      const { width: w, height: h } = to,
        n = w * h,
        L = up4(c),
        y = new Float32Array(n * 4 * L * 8);
      for (let q = 0; q < 8; q++)
        for (let j = 0; j < c; j++)
          for (let i = 0, a = (q * c + j) * n, o = (q * L + (j >> 2)) * n * 4 + (j & 3); i < n; i++) y[o + i * 4] = x[a + i];
      dev.queue.writeTexture({ texture: to }, new F16(y), { bytesPerRow: w * 8, rowsPerImage: h }, [w, h, 8 * L]);
    };
    {
      const n = MOUTH.w * MOUTH.h,
        m = get('maps'),
        s = get('msure'),
        y = new Float32Array(n * 4 * 16);
      for (let q = 0; q < 16; q++)
        for (let i = 0; i < n; i++) {
          const o = (q * n + i) * 4;
          y[o] = m[2 * q * n + i];
          y[o + 1] = m[(2 * q + 1) * n + i];
          y[o + 2] = s[q * n + i];
        }
      dev.queue.writeTexture({ texture: this.lead }, new F16(y), { bytesPerRow: MOUTH.w * 8, rowsPerImage: MOUTH.h }, [
        MOUTH.w,
        MOUTH.h,
        16,
      ]);
    }
    layers(get('sheet'), MOUTH.S, this.sheet);
    layers(get('mouths'), 3, this.mouths);
    if ('maps' in who && who.plate) this.layers([who.plate.behind, who.plate.loose]);
    if ('maps' in who) {
      who.photos.forEach((p, i) =>
        dev.queue.writeTexture({ texture: this.detail, origin: [1024 * i, 0] }, p, { bytesPerRow: 4096 }, [1024, 1024]),
      );
      return;
    }
    const { offset, size } = who.detail!,
      shot = await createImageBitmap(new Blob([who.bin.slice(offset, offset + size)], { type: 'image/jpeg' }), {
        colorSpaceConversion: 'none',
        premultiplyAlpha: 'none',
      });
    dev.queue.copyExternalImageToTexture({ source: shot }, { texture: this.detail }, [2048, 1024]);
  }

  /** The canvas shows the whole photo; the face goes where it belongs. */
  stage(
    canvas: OffscreenCanvas | HTMLCanvasElement,
    { rgb, w, h }: { rgb: Uint8Array; w: number; h: number },
    maps: Maps,
    size = 0,
    clear?: { body: Alone; show: Show },
  ) {
    const {
        roi: [x0, x1, y0, y1],
        mask,
        map1,
        map2,
      } = maps,
      dev = this.dev,
      format = navigator.gpu.getPreferredCanvasFormat(),
      RW = x1 - x0,
      RH = y1 - y0,
      view = clear && framed(clear.body, clear.show, maps),
      side = view ? view.side : 0,
      [, , VW, VH] = view ? view.box : [0, 0, w, h],
      // only what is to be seen, however small it is in the photo
      share = view ? view.share : size ? Math.min(1, size / Math.max(w, h)) : 1;
    canvas.width = Math.round(VW * share);
    canvas.height = Math.round(VH * share);
    this.ctx = canvas.getContext('webgpu') as GPUCanvasContext;
    this.ctx.configure({
      device: dev,
      format,
      alphaMode: clear ? 'premultiplied' : 'opaque',
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
    });
    const base = dev.createTexture({
        size: [w, h],
        format: 'rgba8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
      }),
      px = clear ? clear.body.rgba : new Uint8Array(w * h * 4);
    for (let i = 0, j = 0; !clear && j < px.length; i += 3, j += 4) {
      px[j] = rgb[i];
      px[j + 1] = rgb[i + 1];
      px[j + 2] = rgb[i + 2];
      px[j + 3] = 255;
    }
    dev.queue.writeTexture({ texture: base }, px, { bytesPerRow: w * 4 }, [w, h]);
    // Where a pixel of the photo lies in the face picture: the makers' table is a straight (affine) one, three of its spots say it all.
    const spot = (x: number, y: number) => {
        const k = y * RW + x;
        return [map1[2 * k] + (map2[k] & 31) / 32, map1[2 * k + 1] + (map2[k] >> 5) / 32];
      },
      o = spot(0, 0),
      a = spot(RW - 1, 0),
      b = spot(0, RH - 1);
    const X = [(a[0] - o[0]) / (RW - 1), (a[1] - o[1]) / (RW - 1)],
      Y = [(b[0] - o[0]) / (RH - 1), (b[1] - o[1]) / (RH - 1)],
      n = (x: number) => {
        const s = x.toPrecision(9);
        return /[.e]/.test(s) ? s : s + '.0';
      };
    const turn = X[0] * Y[1] - X[1] * Y[0],
      back = [Y[1] / turn, -Y[0] / turn, -X[1] / turn, X[0] / turn]; // from the picture of the head to the photo
    const soft = dev.createTexture({
        size: [RW, RH],
        format: 'r8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
      }),
      row = Math.ceil(RW / 256) * 256,
      m = new Uint8Array(row * RH);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) m[y * row + x] = Math.round(mask[y * RW + x] * 255);
    dev.queue.writeTexture({ texture: soft }, m, { bytesPerRow: row }, [RW, RH]);
    this.bytes += w * h * 4 + RW * RH;
    const module = dev.createShaderModule({
      code:
        LOOK +
        `
@group(0) @binding(12) var base: texture_2d<f32>;
@group(0) @binding(13) var soft: texture_2d<f32>;
${view ? CLEAR({ chin: clear!.body.chin, back: back.map(n), at: `vec2f(${n(o[0])}, ${n(o[1])}) + (r.x - 0.5) * vec2f(${n(X[0])}, ${n(X[1])}) + (r.y - 0.5) * vec2f(${n(Y[0])}, ${n(Y[1])})`, big: n(1 / share), roi: [x0, y0, RW, RH], photo: [w, h], ...view }) : ''}
@fragment fn f(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let p = at.xy * ${n(1 / share)}; let b = textureSampleLevel(base, line, p / vec2f(${w}, ${h}), 0.0).rgb; let r = p - vec2f(${x0}, ${y0});
  let k = textureSampleLevel(soft, line, r / vec2f(${RW}, ${RH}), 0.0).r; if (any(r < vec2f(0)) || any(r > vec2f(${RW}, ${RH})) || k == 0.0) { return vec4f(b, 1); }
  let q = (vec2f(${n(o[0])}, ${n(o[1])}) + (r.x - 0.5) * vec2f(${n(X[0])}, ${n(X[1])}) + (r.y - 0.5) * vec2f(${n(Y[0])}, ${n(Y[1])}) + 0.5) / 512.0;
  return vec4f(mix(b, face(q), k), 1);
}`,
    });
    void module
      .getCompilationInfo()
      .then(i => i.messages.forEach(m => m.type === 'error' && console.error(`light ${m.lineNum}: ${m.message}`)));
    this.pipe = dev.createRenderPipeline({
      layout: 'auto',
      vertex: view?.body
        ? {
            module,
            entryPoint: 'net',
            buffers: [0, 1].map(shaderLocation => ({
              arrayStride: 8,
              attributes: [{ shaderLocation, offset: 0, format: 'float32x2' as const }],
            })),
          }
        : { module, entryPoint: 'v' },
      fragment: {
        module,
        entryPoint: clear ? 'g' : 'f',
        targets: [
          {
            format,
            ...(view?.body && {
              blend: {
                color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
              },
            }),
          },
        ],
      },
    });
    if (clear && view?.body) {
      // where the middle of the face is in the photo
      const d = X[0] * Y[1] - X[1] * Y[0],
        u = 256 - o[0],
        v = 320 - o[1],
        stand = new Stand(clear.body, clear.body.joints, view.box, side, [x0 + (u * Y[1] - v * Y[0]) / d, y0 + (v * X[0] - u * X[1]) / d]),
        put = (x: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>, usage: number) => {
          const b = dev.createBuffer({ size: x.byteLength, usage: usage | GPUBufferUsage.COPY_DST });
          dev.queue.writeBuffer(b, 0, x);
          return b;
        };
      this.net_ = {
        back,
        stand,
        to: put(stand.rest, GPUBufferUsage.VERTEX),
        from: put(stand.rest, GPUBufferUsage.VERTEX),
        faces: put(stand.faces, GPUBufferUsage.INDEX),
      };
    }
    if (clear) {
      this.there = dev.createBuffer({ size: 48, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      dev.queue.writeBuffer(this.there, 16, new Float32Array([1, 0, 0, 0, 0, 0, 0, 0]));
    }
    this.bind = this.looks(this.pipe, [base, soft], !!clear);
  }
  /** How the whole head is turned: the 2 x 2 matrix, less one, that leads from places around kp to places around q. */
  private turned(kp: Float32Array, q: Float32Array) {
    const c = (x: Float32Array, a: number) => STEADY.reduce((v, i) => v + x[i * 3 + a], 0) / STEADY.length,
      a0 = c(kp, 0),
      a1 = c(kp, 1),
      b0 = c(q, 0),
      b1 = c(q, 1),
      e = 0.003;
    let u = e,
      v = 0,
      w = e,
      x = e,
      y = 0,
      z = 0,
      t = e;
    for (const i of STEADY) {
      const a = kp[i * 3] - a0,
        b = kp[i * 3 + 1] - a1,
        c = q[i * 3] - b0,
        d = q[i * 3 + 1] - b1;
      u += a * a;
      v += a * b;
      w += b * b;
      x += c * a;
      y += c * b;
      z += d * a;
      t += d * b;
    }
    const D = u * w - v * v;
    return [(x * w - y * v) / D - 1, (y * u - x * v) / D, (z * w - t * v) / D, (t * u - z * v) / D - 1];
  }
  /** The lips as they would be with the head as in the picture, about their own middle and in sizes of the face. */
  private plain(kp: Float32Array, points = LIPS, ids = FIRM) {
    const K = this.keys,
      n = ids.length,
      ma = [0, 0, 0],
      mb = [0, 0, 0];
    for (const i of ids)
      for (let a = 0; a < 3; a++) {
        ma[a] += kp[i * 3 + a] / n;
        mb[a] += K[i * 3 + a] / n;
      }
    const S = new Float64Array(9),
      X = new Float64Array(9);
    let v = 0;
    for (const i of ids)
      for (let a = 0; a < 3; a++) {
        const p = kp[i * 3 + a] - ma[a];
        v += (K[i * 3 + a] - mb[a]) ** 2;
        for (let b = 0; b < 3; b++) {
          S[a * 3 + b] += p * (kp[i * 3 + b] - ma[b]);
          X[a * 3 + b] += p * (K[i * 3 + b] - mb[b]);
        }
      }
    const size = Math.sqrt(v / (3 * n)),
      e = 0.1 * size * size * n;
    for (let a = 0; a < 3; a++) {
      S[a * 4] += e;
      X[a * 4] += e;
    }
    const c = (a: number, b: number) => {
        const i = (a + 1) % 3,
          j = (a + 2) % 3,
          k = (b + 1) % 3,
          l = (b + 2) % 3;
        return S[i * 3 + k] * S[j * 3 + l] - S[i * 3 + l] * S[j * 3 + k];
      },
      D = S[0] * c(0, 0) + S[1] * c(0, 1) + S[2] * c(0, 2),
      A = new Float64Array(9);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) A[a * 3 + b] += (c(k, a) / D) * X[k * 3 + b];
    const y = new Float32Array(points.length * 3),
      m = [0, 0, 0];
    points.forEach((i, j) => {
      for (let b = 0; b < 3; b++) {
        let q = 0;
        for (let a = 0; a < 3; a++) q += (kp[i * 3 + a] - ma[a]) * A[a * 3 + b];
        y[j * 3 + b] = q;
        m[b] += q / points.length;
      }
    });
    for (let i = 0; i < y.length; i++) y[i] = (y[i] - m[i % 3]) / size;
    return y;
  }
  /** The numbers steer the network: a small part of it runs right here. */
  private steer(kp: Float32Array) {
    const s = this.say,
      r = this.rest,
      layer = (x: Float32Array, i: number, bend = true) => {
        const w = s[i],
          b = s[i + 1],
          n = x.length,
          y = new Float32Array(b.length);
        for (let j = 0, o = 0; j < y.length; j++) {
          let v = b[j];
          for (let i = 0; i < n; i++) v += w[o++] * x[i];
          y[j] = bend ? v / (1 + Math.exp(-v)) : v;
        }
        return y;
      };
    const off = new Float32Array(63),
      rel = (ids: number[]) => {
        const y = new Float32Array(ids.length * 3);
        for (let a = 0; a < 3; a++) {
          let m = 0;
          for (const i of ids) m += (kp[i * 3 + a] - r[i * 3 + a]) / ids.length;
          ids.forEach((i, j) => (y[j * 3 + a] = (kp[i * 3 + a] - r[i * 3 + a] - m) * 50));
        }
        return y;
      },
      lips = rel(LIPS),
      lids = rel(LIDS),
      join = (...x: Float32Array[]) => {
        const y = new Float32Array(x.reduce((a, b) => a + b.length, 0));
        let o = 0;
        for (const q of x) {
          y.set(q, o);
          o += q.length;
        }
        return y;
      };
    for (let i = 0; i < 63; i++) off[i] = (kp[i] - r[i]) / this.wide[i];
    const eight = new Float32Array((8 * 21 + 24) * 4),
      like = new Float32Array(8),
      K = this.keys,
      sharp = 400 * Math.log(1 + Math.exp(this.like)),
      free = (x: Float32Array, o: number) => {
        const y = new Float32Array(18);
        for (let a = 0; a < 3; a++) {
          let m = 0;
          for (const i of LIPS) m += x[o + i * 3 + a] / 6;
          LIPS.forEach((i, j) => (y[j * 3 + a] = x[o + i * 3 + a] - m));
        }
        return y;
      },
      now = free(kp, 0);
    // which of the eight mouths fits best is told from the lips alone, with the turn of the head taken out
    const l0 = this.plain(kp),
      fit = Array.from({ length: 8 }, (_, q) => {
        const l8 = this.plain(K.subarray(q * 63, q * 63 + 63)),
          x = new Float32Array(54);
        let d = 0;
        for (let i = 0; i < 18; i++) {
          const e = l0[i] - l8[i];
          d += e * e;
          x[i] = l0[i] * 5;
          x[18 + i] = l8[i] * 5;
          x[36 + i] = e * 15;
        }
        return (
          layer(layer(layer(x, 14), 16), 18, false)[0] * 4 - d * 100 * this.sure - (this.firm > 1 && [1, 3, 6, 7].includes(q) ? 30 : 0)
        );
      }),
      top = Math.max(...fit);
    for (let q = 0; q < 8; q++) {
      const f = free(K, q * 63);
      let d = 0;
      for (let i = 0; i < 18; i++) d += (f[i] - now[i]) ** 2;
      like[q] = -d * sharp;
      for (let i = 0; i < 21; i++) eight.set(K.subarray(q * 63 + i * 3, q * 63 + i * 3 + 3), (q * 21 + i) * 4);
      eight.set(this.turned(kp, K.subarray(q * 63, q * 63 + 63)), (168 + q) * 4);
      eight.set([this.cut[q * 2], this.cut[q * 2 + 1], fit[q] - top], (176 + q) * 4);
    }
    [5, 2, 3].forEach((l, e) => {
      eight[(184 + e) * 4 + 2] = fit[l] - top + this.also[e] - (this.firm > 1 ? 9 : 0);
    });
    eight[189 * 4 + 2] = this.firm; // drawn characters: the whole mouth from one picture at a time, and no teeth held in place
    {
      // and how open each eye is, from the lids alone
      const a = this.plain(kp, LIDS, STEADY),
        r0 = this.plain(K, LIDS, STEADY),
        r3 = this.plain(K.subarray(189, 252), LIDS, STEADY),
        x = new Float32Array(45);
      let u = 0,
        v = 1e-6;
      for (let i = 0; i < 15; i++) {
        const e = r3[i] - r0[i];
        u += (a[i] - r0[i]) * e;
        v += e * e;
        x[i] = a[i] * 5;
        x[15 + i] = (a[i] - r0[i]) * 15;
        x[30 + i] = e * 15;
      }
      if (this.firm > 1) {
        const m = (ids: number[], a: number) => ids.reduce((v, i) => v + kp[i * 3 + a], 0) / ids.length,
          e = [m([11, 12, 13], 0), m([11, 12, 13], 1), m([14, 15, 16], 0), m([14, 15, 16], 1)],
          y = (e[1] + e[3]) / 2,
          low = m([17, 18, 19, 20], 1) - y;
        eight[189 * 4 + 3] = 1 / (1 + Math.exp((0.35 - u / v) * 3000));
        eight.set([...e, Math.hypot(e[2] - e[0], e[3] - e[1]), y + 0.62 * low, 20 / low, 0], 190 * 4);
      }
      layer(layer(x, 20), 22, false).forEach((o, e) => {
        eight[(187 + e) * 4 + 2] = 1 / (1 + Math.exp(((u / v - this.lid[0]) * this.lid[1] - o * 4) * 4));
      });
    }
    const z = layer(layer(join(off, this.v, lips, lids), 0), 2),
      m = layer(layer(join(off, lips, this.v, like), 8), 10),
      film = join(layer(z, 4, false), layer(z, 6, false), layer(m, 12, false));
    const mean = (ids: number[], a: number) => ids.reduce((v, i) => v + kp[i * 3 + a], 0) / ids.length,
      box = new Float32Array(8),
      p = new Float32Array(65 * 4),
      put = (i: number, w: number, h: number, c: number[]) => {
        const q = (v: number, n: number) => Math.min(256 - n, Math.max(0, Math.floor((v + 1) * 128 - n / 2 + 0.5)));
        box.set([q(c[0], w), q(c[1], h), ...c], i * 4);
      };
    const mouth = [0, 1].map(a => mean([17, 18, 19, 20], a)),
      eyes = [0, 1].map(a => {
        const e = mean([11, 12, 13, 14, 15, 16], a);
        return e + 0.21 * (mouth[a] - e);
      });
    put(0, MOUTH.w, MOUTH.h, mouth);
    put(1, EYES.w, EYES.h, eyes);
    [kp, r, this.rest1].forEach((q, k) => {
      for (let i = 0; i < 21; i++) p.set(q.subarray(i * 3, i * 3 + 3), (k * 21 + i) * 4);
    });
    [r, this.rest1].forEach((q, k) => p.set(this.turned(kp, q), (63 + k) * 4));
    this.dev.queue.writeBuffer(this.eight, 0, eight);
    this.dev.queue.writeBuffer(this.film, 0, film);
    this.dev.queue.writeBuffer(this.box, 0, box);
    this.dev.queue.writeBuffer(this.points, 0, p);
  }
  private draw(kp: Float32Array) {
    this.steer(kp);
    const e = this.dev.createCommandEncoder(),
      c = e.beginComputePass();
    for (const s of this.steps) {
      c.setPipeline(s.pipe);
      c.setBindGroup(0, s.bind);
      c.dispatchWorkgroups(...s.n);
    }
    c.end();
    return e;
  }
  private lay(e: GPUCommandEncoder, view: GPUTextureView, pipe: GPURenderPipeline, bind: GPUBindGroup, net?: Light['net_']) {
    const p = e.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] });
    p.setPipeline(pipe);
    p.setBindGroup(0, bind);
    if (net) {
      p.setVertexBuffer(0, net.to);
      p.setVertexBuffer(1, net.from);
      p.setIndexBuffer(net.faces, 'uint32');
      p.drawIndexed(net.stand.faces.length);
    } else p.draw(3);
    p.end();
  }
  /**
   * The networks tilt and move the head inside its own picture, and with a body that would leave the neck behind. So that part is taken out again where
   * the head is laid onto the body (`still` in CLEAR), and the bones do it (stand.ts), from the shoulders up.
   */
  private hold(kp: Float32Array) {
    const net = this.net_;
    if (!net) return;
    const r = this.rest,
      c = (q: Float32Array, a: number) => STEADY.reduce((v, i) => v + q[i * 3 + a], 0) / STEADY.length,
      [a, b, p, q] = [c(r, 0), c(r, 1), c(kp, 0), c(kp, 1)];
    let s = 0,
      k = 0;
    for (const i of STEADY) {
      const u = r[i * 3] - a,
        v = r[i * 3 + 1] - b,
        x = kp[i * 3] - p,
        y = kp[i * 3 + 1] - q;
      s += u * y - v * x;
      k += u * x + v * y;
    }
    const turn = Math.atan2(s, k),
      // the motion network lifts the head a little for good, which makes every neck longer: only what changes counts
      high = q - b;
    net.high = net.high === undefined ? high : net.high + 0.012 * (high - net.high);
    const x = 256 * (p - a),
      y = 256 * 0.4 * (high - net.high),
      [m0, m1, m2, m3] = net.back;
    net.held = { turn, x: m0 * x + m1 * y, y: m2 * x + m3 * y };
    this.dev.queue.writeBuffer(this.there!, 16, new Float32Array([Math.cos(turn), Math.sin(turn), a, b, p, q, 0, 0]));
  }
  /** Draws one picture onto the canvas; done when the graphics chip is done. */
  show(kp: Float32Array, at = performance.now() / 1000) {
    this.hold(kp);
    const e = this.draw(kp);
    if (this.net_) this.dev.queue.writeBuffer(this.net_.to, 0, this.net_.stand.at(at, this.net_.held));
    if (this.ctx) this.lay(e, this.ctx.getCurrentTexture().createView(), this.pipe!, this.bind!, this.net_);
    this.dev.queue.submit([e.finish()]);
    return this.dev.queue.onSubmittedWorkDone();
  }
  /** The same face again on a body that has moved on: costs next to nothing. */
  move() {
    if (!this.net_ || !this.ctx) return Promise.resolve();
    const e = this.dev.createCommandEncoder();
    this.dev.queue.writeBuffer(this.net_.to, 0, this.net_.stand.at(performance.now() / 1000, this.net_.held));
    this.lay(e, this.ctx.getCurrentTexture().createView(), this.pipe!, this.bind!, this.net_);
    this.dev.queue.submit([e.finish()]);
    return this.dev.queue.onSubmittedWorkDone();
  }
  private paper?: { to: GPUTexture; read: GPUBuffer; pipe: GPURenderPipeline; bind: GPUBindGroup };
  private turn: Promise<unknown> = Promise.resolve();
  /** The face alone, 1024 x 1024 RGBA, for films. */
  shoot(kp: Float32Array): Promise<Uint8Array> {
    const p = (this.paper ??= (() => {
      const module = this.dev.createShaderModule({
          code: LOOK + `@fragment fn f(@builtin(position) at: vec4f) -> @location(0) vec4f { return vec4f(face(at.xy / 1024.0), 1); }`,
        }),
        pipe = this.dev.createRenderPipeline({
          layout: 'auto',
          vertex: { module, entryPoint: 'v' },
          fragment: { module, entryPoint: 'f', targets: [{ format: 'rgba8unorm' }] },
        });
      return {
        pipe,
        bind: this.looks(pipe),
        to: this.dev.createTexture({
          size: [1024, 1024],
          format: 'rgba8unorm',
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        }),
        read: this.dev.createBuffer({ size: 1 << 22, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }),
      };
    })());
    const now = this.turn.then(async () => {
      const e = this.draw(kp);
      this.lay(e, p.to.createView(), p.pipe, p.bind);
      e.copyTextureToBuffer({ texture: p.to }, { buffer: p.read, bytesPerRow: 4096 }, [1024, 1024]);
      this.dev.queue.submit([e.finish()]);
      await p.read.mapAsync(GPUMapMode.READ);
      const out = new Uint8Array(p.read.getMappedRange().slice(0));
      p.read.unmap();
      return out;
    });
    this.turn = now.catch(() => {});
    return now;
  }
  private there?: GPUBuffer;
  private net_?: { held?: Held; high?: number; back: number[]; stand: Stand; to: GPUBuffer; from: GPUBuffer; faces: GPUBuffer };
  /** How much of the person is there already, 0 to 1: they come out of nothing and go again. */
  appear(share: number) {
    if (this.there)
      this.dev.queue.writeBuffer(
        this.there,
        0,
        new Float32Array([share, performance.now() / 1000, (this.cut[0] + 40) / 256, (this.cut[1] + 28) / 256]),
      );
  }
  private looks(pipe: GPURenderPipeline, more: GPUTexture[] = [], clear = false) {
    return this.dev.createBindGroup({
      layout: pipe.getBindGroupLayout(0),
      entries: [
        this.dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }),
        ...[this.rgb, this.from, this.much, this.detail].map(t => t.createView()),
        { buffer: this.box },
        ...this.parts.flatMap(p => [p.paint.createView(), p.fix.createView({ dimension: '2d-array' })]),
        ...this.back.map(t => t.createView()),
      ]
        .map((resource, binding) => ({ binding, resource: resource as GPUBindingResource }))
        .filter(b => !clear || b.binding < 10) // what is behind them is not asked for
        .concat(more.map((t, i) => ({ binding: 12 + i, resource: t.createView() })))
        .concat(this.there && pipe === this.pipe ? [{ binding: 14, resource: { buffer: this.there } }] : []),
    });
  }
  /** Where the time goes on the graphics chip, in microseconds; for looking into it. */
  async clock(kp: Float32Array) {
    const n = this.steps.length,
      set = this.dev.createQuerySet({ type: 'timestamp', count: 2 * n }),
      a = this.dev.createBuffer({ size: 16 * n, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }),
      b = this.dev.createBuffer({ size: 16 * n, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    this.steer(kp);
    const e = this.dev.createCommandEncoder();
    this.steps.forEach((s, i) => {
      const c = e.beginComputePass({
        timestampWrites: { querySet: set, beginningOfPassWriteIndex: 2 * i, endOfPassWriteIndex: 2 * i + 1 },
      });
      c.setPipeline(s.pipe);
      c.setBindGroup(0, s.bind);
      c.dispatchWorkgroups(...s.n);
      c.end();
    });
    e.resolveQuerySet(set, 0, 2 * n, a, 0);
    e.copyBufferToBuffer(a, 0, b, 0, 16 * n);
    this.dev.queue.submit([e.finish()]);
    await b.mapAsync(GPUMapMode.READ);
    const t = new BigInt64Array(b.getMappedRange().slice(0));
    set.destroy();
    a.destroy();
    b.destroy();
    return this.steps.map((s, i) => [s.name, Number(t[2 * i + 1] - t[2 * i]) / 1000] as const);
  }
  get size() {
    return Math.round(this.bytes / 1e6);
  }
  end() {
    this.dev.destroy();
  }
}
