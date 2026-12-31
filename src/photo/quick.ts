// The phone's way to draw an invented ready-made person (training/net.py). A small network turns the 63 control numbers into
// small maps: where in the two portraits every spot comes from, how strongly, and the soft colours, teeth and lids no portrait shows.
// The final pixels are then fetched straight at the size of the canvas. About 2.5 billion multiplications a picture, against 100.
import type { Maps } from './files';

type T = { shape: number[]; at: number; scale?: number };
export type Meta = {
  quick: { A: number; M: number; B: number; T: number; P: number };
  tensors: Record<string, T>;
  detail: { offset: number; size: number };
};
const up4 = (n: number) => (n + 3) >> 2;
/** Mouth and eyes are painted once more, twice as fine: their points, and the size in cells of 4 x 4 pixels. */
const PARTS = [
  { of: [6, 12, 14, 17, 19, 20], w: 80, h: 56 },
  { of: [11, 13, 15, 16, 18], w: 112, h: 36 },
];

/** The last step: the soft picture, and the fine detail of the portraits where it belongs. q: 0 to 1 across the face picture. */
const LOOK = `
@group(0) @binding(0) var line: sampler;
@group(0) @binding(1) var rgb: texture_2d<f32>;
@group(0) @binding(2) var place: texture_2d<f32>;
@group(0) @binding(3) var much: texture_2d<f32>;
@group(0) @binding(4) var fine: texture_2d<f32>;
@group(0) @binding(5) var<uniform> box: array<vec4f, 2>;
${PARTS.map((_, i) => `@group(0) @binding(${6 + 2 * i}) var paint${i}: texture_2d<f32>;\n@group(0) @binding(${7 + 2 * i}) var fix${i}: texture_2d_array<f32>;`).join('\n')}
@vertex fn v(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i >> 1u) * 4.0 - 1.0, 0, 1); }
fn skin(p: vec2f, right: f32) -> vec3f { let q = clamp(p * 0.5 + 0.5, vec2f(0.5 / 1024.0), vec2f(1.0 - 1.0 / 1024.0)); return textureSampleLevel(fine, line, vec2f((q.x + right) * 0.5, q.y), 0.0).rgb - 0.5; }
fn face(q: vec2f) -> vec3f {
  var t = textureSampleLevel(place, line, q, 0.0) + (q * 2.0 - 1.0).xyxy; var s = textureSampleLevel(much, line, q, 0.0).xy; var c = textureSampleLevel(rgb, line, q, 0.0).rgb;
${PARTS.map(
  ({ w, h }, i) => `  { let u = (q * 256.0 - box[${i}].xy) / vec2f(${w}, ${h}); if (all(u > vec2f(0)) && all(u < vec2f(1))) {
    let a = textureSampleLevel(paint${i}, line, u, 0.0); c += a.rgb; t += a.a * textureSampleLevel(fix${i}, line, u, 0, 0.0); s = clamp(s + a.a * textureSampleLevel(fix${i}, line, u, 1, 0.0).xy, vec2f(0), vec2f(1.5));
  } }`,
).join('\n')}
  return clamp(c + s.x * skin(t.xy, 0.0) + s.y * skin(t.zw, 1.0), vec3f(0), vec3f(1));
}
`;

export class Quick {
  bytes = 0;
  ctx?: GPUCanvasContext;
  private steps: { name: string; pipe: GPUComputePipeline; bind: GPUBindGroup; n: [number, number, number] }[] = [];
  private coming: Promise<void>[] = [];
  chip = '';
  get lost(): Promise<unknown> {
    return this.dev.lost;
  }
  private pipe?: GPURenderPipeline;
  private bind?: GPUBindGroup;
  private film!: GPUBuffer;
  private points!: GPUBuffer;
  private mid!: Float32Array;
  private wide!: Float32Array;
  private say!: Float32Array[];
  private base = 0;
  private rgb!: GPUTexture;
  private from!: GPUTexture;
  private much!: GPUTexture;
  private detail!: GPUTexture;
  private tex!: GPUTexture;
  private box!: GPUBuffer;
  private parts: { paint: GPUTexture; fix: GPUTexture }[] = [];
  private constructor(
    private dev: GPUDevice,
    private meta: Meta,
    private bin: ArrayBuffer,
    private half: boolean,
  ) {}

  static async make(meta: Meta, bin: ArrayBuffer) {
    const gpu = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
    if (!gpu) return undefined;
    const half = gpu.features.has('shader-f16'),
      dev = await gpu.requestDevice({ requiredFeatures: (['shader-f16', 'timestamp-query'] as const).filter(f => gpu.features.has(f)) }),
      q = new Quick(dev, meta, bin, half);
    await q.build();
    await Promise.all(q.coming);
    return q;
  }
  /** A tensor as numbers; big ones travel in 8 bits with a scale per row. */
  private read(name: string) {
    const t = this.meta.tensors[name],
      n = t.shape.reduce((a, b) => a * b, 1);
    if (t.scale === undefined) return new Float32Array(this.bin.slice(t.at, t.at + n * 4));
    const q = new Int8Array(this.bin, t.at, n),
      s = new Float32Array(this.bin.slice(t.scale, t.scale + t.shape[0] * 4)),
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
    this.steps.push(s); // all at once and beside the page, see light.ts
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
    o: { film?: number; add?: GPUBuffer; bend?: boolean; two?: boolean; high?: number; both?: GPUBuffer } = {},
  ) {
    const [out, inn, k] = this.meta.tensors[name + '.weight'].shape,
      w = this.read(name + '.weight'),
      b = this.read(name + '.bias'),
      I = up4(inn),
      O = up4(out),
      K = k * k,
      m = new Float32Array(O * K * I * 16),
      S = side,
      s = o.two ? 2 : 1,
      D = S / s,
      H = o.high ?? S;
    for (let p = 0; p < out; p++)
      for (let q = 0; q < inn; q++)
        for (let t = 0; t < K; t++) m[(((p >> 2) * K + t) * I + (q >> 2)) * 16 + (q & 3) * 4 + (p & 3)] = w[(p * inn + q) * K + t];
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

  private async build() {
    const { A, M, B, T } = this.meta.quick,
      dev = this.dev,
      f = (n: number, c: number) => this.field(n * n, c);
    this.mid = this.read('mid');
    this.wide = this.read('wide');
    this.say = ['say.0.weight', 'say.0.bias', 'say.2.weight', 'say.2.bias', 'say2.weight', 'say2.bias'].map(n => this.read(n));
    this.film = this.room((this.say[3].length + this.say[5].length) * 4);
    this.box = this.room(32, GPUBufferUsage.UNIFORM);
    this.points = this.room(21 * 16);
    const rest = this.read('rest'),
      near = this.read('near'),
      pull = this.read('pull'),
      still = this.read('still')[0],
      n = (x: number) => {
        const s = x.toPrecision(8);
        return /[.e]/.test(s) ? s : s + '.0';
      };
    // the control points as fields: how near each one is, and how the surroundings moved with them
    const own = this.read('own'),
      o4 = new Float32Array(own.length);
    for (let c = 0; c < 12; c++) for (let i = 0; i < 4096; i++) o4[i * 12 + c] = own[c * 4096 + i];
    const x0 = f(64, 36),
      move = f(64, 4);
    this.step(
      `
@group(0) @binding(0) var<storage, read> kp: array<vec4f>;
@group(0) @binding(1) var<storage, read> own: array<V>;
@group(0) @binding(2) var<storage, read_write> x: array<V>;
@group(0) @binding(3) var<storage, read_write> drift: array<V>;
const rest = array<vec3f, 21>(${Array.from({ length: 21 }, (_, i) => `vec3f(${[0, 1, 2].map(j => n(rest[i * 3 + j]))})`)});
const near = array<f32, 21>(${Array.from(near, v => n(0.5 / Math.exp(v) ** 2))});
const pull = array<f32, 21>(${Array.from(pull, n)});
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let at = (vec2f(g.xy) + 0.5) / 32.0 - 1.0; var heat: array<f32, 24>; var sum = exp(${n(still)}); var m = vec3f(0);
  for (var i = 0; i < 21; i++) { let d = at - kp[i].xy; let e = -dot(d, d) * near[i]; heat[i] = exp(e); let w = exp(e + pull[i]); sum += w; m += w * (rest[i] - kp[i].xyz); }
  m /= sum; heat[21] = m.x * 8.0; heat[22] = m.y * 8.0; heat[23] = m.z * 8.0; let p = g.y * 64 + g.x;
  for (var c = 0u; c < 6; c++) { x[p * 9 + c] = V(vec4f(heat[c * 4], heat[c * 4 + 1], heat[c * 4 + 2], heat[c * 4 + 3])); }
  for (var c = 0u; c < 3; c++) { x[p * 9 + 6 + c] = own[p * 3 + c]; }
  drift[p] = V(m.xyxy);
}`,
      [this.points, this.put(o4), x0, move],
      [8, 8, 1],
    );
    this.base = this.say[3].length;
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
    const smooth = (
      name: string,
      S: number,
      C: number,
    ) => `fn ${name}_(p: vec2i, c: i32) -> V { let q = clamp(p, vec2i(0), vec2i(${S - 1})); return ${name}[(q.y * ${S} + q.x) * ${C} + c]; }
fn ${name}At(g: vec2u, c: i32) -> V { let s = (vec2f(g) + 0.5) * 0.5 - 0.5; let p = vec2i(floor(s)); let w = vec2<F>(fract(s)); return mix(mix(${name}_(p, c), ${name}_(p + vec2i(1, 0), c), w.x), mix(${name}_(p + vec2i(0, 1), c), ${name}_(p + vec2i(1, 1), c), w.x), w.y); }`;
    this.step(
      `
@group(0) @binding(0) var<storage, read> a: array<V>;
@group(0) @binding(1) var<storage, read> u: array<V>;
@group(0) @binding(2) var<storage, read_write> y: array<V>;
${smooth('u', 32, up4(A))}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let o = i32(g.y * 64 + g.x) * ${up4(A)};
  for (var c = 0; c < ${up4(A)}; c++) { let v = a[o + c] + uAt(g.xy, c); y[o + c] = select(v * 0.2, v, v > V(0)); }
}`,
      [a1, u, a2],
      [8, 8, 1],
    );
    this.conv('a2', a2, a3, 64, { film: film(A), bend: true });
    this.conv('a3', a3, a4, 64, { add: a2, bend: true });
    this.conv('go', a4, go, 64);
    // the learnt looks, fetched where they come from
    const deep = up4(T),
      looks = this.read('tex'),
      side = 256;
    this.tex = dev.createTexture({
      size: [side, side, deep * 2],
      format: 'rgba16float',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
    this.bytes += side * side * deep * 16;
    const F16 = (globalThis as any).Float16Array,
      all = new F16(side * side * 4 * deep * 2);
    for (let q = 0; q < 2; q++)
      for (let c = 0; c < T; c++)
        for (let i = 0, p = (q * T + c) * side * side, o = (q * deep + (c >> 2)) * side * side * 4 + (c & 3); i < side * side; i++)
          all[o + i * 4] = looks[p + i];
    dev.queue.writeTexture({ texture: this.tex }, all, { bytesPerRow: side * 8, rowsPerImage: side }, [side, side, deep * 2]);
    const h0 = f(128, 2 * T + A),
      h1 = f(128, B),
      h2 = f(128, B),
      h3 = f(128, B),
      last = f(128, 54),
      at128 = f(128, 4),
      line = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    this.step(
      `
@group(0) @binding(0) var<storage, read> go: array<V>;
@group(0) @binding(1) var<storage, read> drift: array<V>;
@group(0) @binding(2) var<storage, read> a: array<V>;
@group(0) @binding(3) var looks: texture_2d_array<f32>;
@group(0) @binding(4) var line: sampler;
@group(0) @binding(5) var<storage, read_write> y: array<V>;
@group(0) @binding(6) var<storage, read_write> to: array<V>;
${smooth('go', 64, 1)}
${smooth('drift', 64, 1)}
${smooth('a', 64, up4(A))}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y * 128 + g.x); let f = driftAt(g.xy, 0) + goAt(g.xy, 0) * 0.1; to[i] = f;
  let p = ((vec2f(g.xy) + 0.5) / 64.0 - 1.0).xyxy + vec4f(f); let q = p * 0.5 + 0.5; let o = i * ${2 * deep + up4(A)};
  for (var c = 0; c < ${deep}; c++) { y[o + c] = V(textureSampleLevel(looks, line, q.xy, c, 0.0)); y[o + ${deep} + c] = V(textureSampleLevel(looks, line, q.zw, ${deep} + c, 0.0)); }
  for (var c = 0; c < ${up4(A)}; c++) { y[o + ${2 * deep} + c] = aAt(g.xy, c); }
}`,
      [go, move, a4, this.tex.createView({ dimension: '2d-array' }), line, h0, at128],
      [16, 16, 1],
    );
    this.conv('b0', h0, h1, 128, { film: film(B), bend: true });
    this.conv('b1', h1, h2, 128, { bend: true });
    this.conv('b2', h2, h3, 128, { add: h1, bend: true });
    this.conv('out', h3, last, 128);
    const paper = (size: number, format: GPUTextureFormat) => {
      this.bytes += size * size * (format === 'rgba8unorm' ? 4 : 8);
      return dev.createTexture({ size: [size, size], format, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING });
    };
    this.rgb = paper(512, 'rgba8unorm');
    this.from = paper(128, 'rgba16float');
    this.much = paper(128, 'rgba8unorm');
    this.step(
      `
@group(0) @binding(0) var<storage, read> x: array<V>;
@group(0) @binding(1) var<storage, read> to: array<V>;
@group(0) @binding(2) var rgb: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(3) var place: texture_storage_2d<rgba16float, write>;
@group(0) @binding(4) var much: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let i = i32(g.y * 128 + g.x); let o = i * 14;
  for (var r = 0; r < 4; r++) { // 4 x 4 pixels at once
    let a = vec4f(x[o + r]); let b = vec4f(x[o + 4 + r]); let c = vec4f(x[o + 8 + r]); let m = 1.0 / (1.0 + exp(-a)); let n = 1.0 / (1.0 + exp(-b)); let l = 1.0 / (1.0 + exp(-c));
    for (var k = 0; k < 4; k++) { textureStore(rgb, vec2i(g.xy) * 4 + vec2i(k, r), vec4f(m[k], n[k], l[k], 1)); }
  }
  let e = vec4f(x[o + 12]); let s = vec4f(x[o + 13]);
  textureStore(place, vec2i(g.xy), vec4f(to[i]) + e * 0.02); textureStore(much, vec2i(g.xy), vec4f(1.0 / (1.0 + exp(-s.xy)), 0, 1));
}`,
      [last, at128, this.rgb.createView(), this.from.createView(), this.much.createView()],
      [16, 16, 1],
    );
    // Mouth and eyes once more, in cells of 4 pixels, painted at full size.
    const P = this.meta.quick.P,
      view = this.tex.createView({ dimension: '2d-array' }),
      smoothB = (name: string, C: number) =>
        `fn ${name}At(u: vec2f, c: i32) -> V { let s = u * 128.0 - 0.5; let p = vec2i(floor(s)); let w = vec2<F>(fract(s)); let a = clamp(p, vec2i(0), vec2i(127)); let b = clamp(p + 1, vec2i(0), vec2i(127)); return mix(mix(${name}[(a.y * 128 + a.x) * ${C} + c], ${name}[(a.y * 128 + b.x) * ${C} + c], w.x), mix(${name}[(b.y * 128 + a.x) * ${C} + c], ${name}[(b.y * 128 + b.x) * ${C} + c], w.x), w.y); }`;
    PARTS.forEach(({ w, h }, i) => {
      const n = `part.${i}.`,
        own = this.read(n + 'own'),
        mine = new Float32Array(w * h * 12),
        N = w * h,
        F_ = (c: number) => this.field(N, c),
        In = up4(B + 2 * T + 10),
        g0 = F_(In * 4),
        x0 = F_(P),
        t = F_(P),
        x1 = F_(P),
        x1b = F_(P),
        x2 = F_(P),
        last = F_(54);
      for (let c = 0; c < 8; c++) for (let j = 0; j < N; j++) mine[j * 12 + c + 2] = own[c * N + j];
      this.step(
        `
@group(0) @binding(0) var<storage, read> h: array<V>;
@group(0) @binding(1) var<storage, read> own: array<V>;
@group(0) @binding(2) var place: texture_2d<f32>;
@group(0) @binding(3) var looks: texture_2d_array<f32>;
@group(0) @binding(4) var line: sampler;
@group(0) @binding(5) var<uniform> box: array<vec4f, 2>;
@group(0) @binding(6) var<storage, read_write> y: array<V>;
${smoothB('h', up4(B))}
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= ${w}u || g.y >= ${h}u) { return; }
  let i = i32(g.y) * ${w} + i32(g.x); let o = i * ${In}; let u = (box[${i}].xy + vec2f(g.xy) + 0.5) / 256.0; let q = textureSampleLevel(place, line, u, 0.0) * 0.5 + u.xyxy;
  for (var c = 0; c < ${up4(B)}; c++) { y[o + c] = hAt(u, c); }
  for (var c = 0; c < ${deep}; c++) { y[o + ${up4(B)} + c] = V(textureSampleLevel(looks, line, q.xy, c, 0.0)); y[o + ${up4(B) + deep} + c] = V(textureSampleLevel(looks, line, q.zw, ${deep} + c, 0.0)); }
  y[o + ${up4(B) + 2 * deep}] = own[i * 3] + V(vec4f((u * 2.0 - 1.0 - box[${i}].zw) * 4.0, 0, 0)); y[o + ${up4(B) + 2 * deep + 1}] = own[i * 3 + 1]; y[o + ${up4(B) + 2 * deep + 2}] = own[i * 3 + 2];
}`,
        [h3, this.put(mine), this.from.createView(), view, line, this.box, g0],
        [Math.ceil(w / 8), Math.ceil(h / 4), 1],
        n + 'in',
      );
      this.conv(n + 'q0', g0, x0, w, { high: h, film: this.base + i * 2 * P, bend: true });
      this.conv(n + 'q1', x0, t, w, { high: h, bend: true });
      this.conv(n + 'q2', t, x1, w, { high: h, add: x0, both: x1b });
      this.conv(n + 'q3', x1b, t, w, { high: h, bend: true });
      this.conv(n + 'q4', t, x2, w, { high: h, add: x1, bend: true });
      this.conv(n + 'out', x2, last, w, { high: h });
      const usage = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
        paint = dev.createTexture({ size: [w * 4, h * 4], format: 'rgba16float', usage }),
        fix = dev.createTexture({ size: [w, h, 2], format: 'rgba16float', usage });
      this.bytes += N * 16 * 8 + N * 16;
      this.parts.push({ paint, fix });
      this.step(
        `
@group(0) @binding(0) var<storage, read> x: array<V>;
@group(0) @binding(1) var paint: texture_storage_2d<rgba16float, write>;
@group(0) @binding(2) var fix: texture_storage_2d_array<rgba16float, write>;
fn rim(p: vec2f) -> f32 { let e = clamp(min(p, vec2f(${w}, ${h}) - p) / 4.0, vec2f(0), vec2f(1)); let q = e.x * e.y; return q * q * (3.0 - 2.0 * q); }
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= ${w}u || g.y >= ${h}u) { return; }
  let o = i32(g.y * ${w}u + g.x) * 14;
  for (var r = 0; r < 4; r++) {
    let a = vec4f(x[o + r]); let b = vec4f(x[o + 4 + r]); let c = vec4f(x[o + 8 + r]);
    for (var k = 0; k < 4; k++) { let m = rim(vec2f(g.xy) + (vec2f(f32(k), f32(r)) + 0.5) / 4.0); textureStore(paint, vec2i(g.xy) * 4 + vec2i(k, r), vec4f(vec3f(a[k], b[k], c[k]) * 0.5 * m, m)); }
  }
  textureStore(fix, vec2i(g.xy), 0, vec4f(x[o + 12]) * 0.01); textureStore(fix, vec2i(g.xy), 1, vec4f(x[o + 13]) * 0.5);
}`,
        [last, paint.createView(), fix.createView({ dimension: '2d-array' })],
        [Math.ceil(w / 8), Math.ceil(h / 4), 1],
        n + 'paint',
      );
    });
    const { offset, size } = this.meta.detail,
      shot = await createImageBitmap(new Blob([this.bin.slice(offset, offset + size)], { type: 'image/jpeg' }), {
        colorSpaceConversion: 'none',
        premultiplyAlpha: 'none',
      });
    this.detail = dev.createTexture({
      size: [2048, 1024],
      format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    });
    this.bytes += 8388608;
    dev.queue.copyExternalImageToTexture({ source: shot }, { texture: this.detail }, [2048, 1024]);
    this.bin = new ArrayBuffer(0);
  }

  /** The canvas shows the whole photo; the face goes where it belongs. */
  stage(
    canvas: OffscreenCanvas | HTMLCanvasElement,
    { rgb, w, h }: { rgb: Uint8Array; w: number; h: number },
    { roi: [x0, x1, y0, y1], mask, map1, map2 }: Maps,
    size = 0,
  ) {
    const dev = this.dev,
      format = navigator.gpu.getPreferredCanvasFormat(),
      RW = x1 - x0,
      RH = y1 - y0,
      share = size ? Math.min(1, size / Math.max(w, h)) : 1;
    canvas.width = Math.round(w * share);
    canvas.height = Math.round(h * share);
    this.ctx = canvas.getContext('webgpu') as GPUCanvasContext;
    this.ctx.configure({ device: dev, format, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
    const base = dev.createTexture({
        size: [w, h],
        format: 'rgba8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
      }),
      px = new Uint8Array(w * h * 4);
    for (let i = 0, j = 0; j < px.length; i += 3, j += 4) {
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
@group(0) @binding(10) var base: texture_2d<f32>;
@group(0) @binding(11) var soft: texture_2d<f32>;
@fragment fn f(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let p = at.xy * ${n(1 / share)}; let b = textureSampleLevel(base, line, p / vec2f(${w}, ${h}), 0.0).rgb; let r = p - vec2f(${x0}, ${y0});
  let k = textureSampleLevel(soft, line, r / vec2f(${RW}, ${RH}), 0.0).r; if (any(r < vec2f(0)) || any(r > vec2f(${RW}, ${RH})) || k == 0.0) { return vec4f(b, 1); }
  let q = (vec2f(${n(o[0])}, ${n(o[1])}) + (r.x - 0.5) * vec2f(${n(X[0])}, ${n(X[1])}) + (r.y - 0.5) * vec2f(${n(Y[0])}, ${n(Y[1])}) + 0.5) / 512.0;
  return vec4f(mix(b, face(q), k), 1);
}`,
    });
    this.pipe = dev.createRenderPipeline({
      layout: 'auto',
      vertex: { module, entryPoint: 'v' },
      fragment: { module, entryPoint: 'f', targets: [{ format }] },
    });
    this.bind = this.looks(this.pipe, [base, soft]);
  }
  /** The numbers steer the network: a small part of it runs right here. */
  private steer(kp: Float32Array) {
    const [w0, b0, w1, b1, w2, b2] = this.say,
      h = b0.length,
      n = b1.length,
      y2 = new Float32Array(b2.length),
      box = new Float32Array(8),
      x = new Float32Array(h),
      y = new Float32Array(n),
      p = new Float32Array(84);
    for (let j = 0; j < h; j++) {
      let v = b0[j];
      for (let i = 0; i < 63; i++) v += (w0[j * 63 + i] * (kp[i] - this.mid[i])) / this.wide[i];
      x[j] = v / (1 + Math.exp(-v));
    }
    for (let j = 0; j < n; j++) {
      let v = b1[j];
      for (let i = 0, r = j * h; i < h; i++) v += w1[r + i] * x[i];
      y[j] = v;
    }
    for (let j = 0; j < b2.length; j++) {
      let v = b2[j];
      for (let i = 0, r = j * h; i < h; i++) v += w2[r + i] * x[i];
      y2[j] = v;
    }
    PARTS.forEach(({ of, w, h }, i) => {
      // where mouth and eyes are
      const c = [0, 1].map(a => of.reduce((s, k) => s + kp[k * 3 + a], 0) / of.length),
        at = (v: number, n: number) => Math.min(256 - n, Math.max(0, Math.floor((v + 1) * 128 - n / 2 + 0.5)));
      box.set([at(c[0], w), at(c[1], h), ...c], i * 4);
    });
    for (let i = 0; i < 21; i++) p.set(kp.subarray(i * 3, i * 3 + 3), i * 4);
    this.dev.queue.writeBuffer(this.film, 0, y);
    this.dev.queue.writeBuffer(this.film, y.byteLength, y2);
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
  private lay(e: GPUCommandEncoder, view: GPUTextureView, pipe: GPURenderPipeline, bind: GPUBindGroup) {
    const p = e.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] });
    p.setPipeline(pipe);
    p.setBindGroup(0, bind);
    p.draw(3);
    p.end();
  }
  /** Draws one picture onto the canvas; done when the graphics chip is done. */
  show(kp: Float32Array) {
    const e = this.draw(kp);
    if (this.ctx) this.lay(e, this.ctx.getCurrentTexture().createView(), this.pipe!, this.bind!);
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
  private looks(pipe: GPURenderPipeline, more: GPUTexture[] = []) {
    return this.dev.createBindGroup({
      layout: pipe.getBindGroupLayout(0),
      entries: [
        this.dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }),
        ...[this.rgb, this.from, this.much, this.detail].map(t => t.createView()),
        { buffer: this.box },
        ...this.parts.flatMap(p => [p.paint.createView(), p.fix.createView({ dimension: '2d-array' })]),
        ...more.map(t => t.createView()),
      ].map((resource, binding) => ({ binding, resource })),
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
