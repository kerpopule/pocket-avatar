// Understands what a visitor says, on their own device and on a thread of its own: TinyASR by Telegram (Apache 2.0), its own
// WebAssembly engine and the English, Spanish, Italian and Portuguese pack. 16 kHz mono in, words out. The sound never leaves this thread.
import { maker, told as told_ } from '../assets';
import plain from './tiny/tinyasr.wasm?url';
import relaxed from './tiny/tinyasr-relaxed.wasm?url';
import { TONGUES } from './tongues';

export type Listen = { load: true; tongue?: string } | { sound: Float32Array; job: number };
export type Heard = { share: number } | { ready: true } | { job: number; words: string } | { failed: string; job?: number };

const PACKS: Record<string, [number, string]> = {
  // bytes, SHA-256
  ar: [31288180, 'ab77dcb6a17fd2b4b0d0ecf1534f6b1147ab28dbabcd6e5a4c4340bdd5eeb4e3'],
  'bg-sr-hr-bs-sl-mk': [36792910, '5a0818f88129b4ca15a6e5684901329a056661d9b8b8025d69ac8bb242d9d189'],
  el: [35845004, 'd3f8672c1908d2bcc34c92ee33b32ea89deea0c0e94559b923d5b4a7f3cc2361'],
  'en-es-it-pt': [32201841, '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20'],
  'en-ru-uk': [33400935, '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53'],
  'fr-de': [32274593, 'bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226'],
  'hi-mr-ur': [31845582, 'e3e961db0dfb0fc7508b70015280a1e7aae97d5a458840ca08b7d475e59a94ed'],
  'hu-fi-et': [37774766, '1a9748a89206e1dd0d34111d36e9c26e6ce81118da9258287601adcaaebca353'],
  'id-ms': [31307736, '5f4dc3a9a59b4ffbac3dfcef3cbd487c1859cb3967f38c1400e7a85230ae7eac'],
  ja: [38764152, 'a45ae9ceefd835f445129186d305162ee40a2c7603b2c8bd762e4a51cbb303d7'],
  ko: [37771646, '90628502ceb88b0d06f7d47a0d01f2a2c5be7ff5df940050c8a58837396a24f0'],
  'lt-lv': [36807639, '908d833e27a77289c20ff114b9567e45836d33eb7b79af037df649906b7d6991'],
  'nl-sv-no-da-is-af': [38278216, 'f3953e13b986071c11fc333ae6d9ca973fc0a67e9364fb5203e4ac7082e8d234'],
  'pl-cs-sk': [31813763, '66ecf9a7b787e9dc77e8b1eb56357e38f309101ea8c531825b34961f8da891fd'],
  'ro-sq': [36809390, '3ded1e7a2330cf38ebabbf1521d90f91ab6f3c32fbf01be009910fc190546d91'],
  'tr-az': [31313496, '8c24de3262e4615cb0734a32be7ebf9e48eaddf60d9a9bfd4f95d16bb0691a78'],
  vi: [36794068, '57435cb0ccc03aabd571b15fe550dcb5474f7abc75d4e7f541aaa7d5cf6d25fe'],
};
let tongue = 'en';
const files = (): [string, number, string][] => [
  [`${TONGUES[tongue].ears}.tzf.gz`, ...PACKS[TONGUES[tongue].ears]],
  ['silero_vad.onnx.gz', 1936861, '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13'],
];
const tell = (t: Heard) => postMessage(t);

let total = 1,
  got = 0,
  told = 0;
const add = (n: number) => {
  got += n;
  if (got - told > total / 100 || got === total) {
    told = got;
    tell({ share: got / total });
  }
};
async function file([name, size, sum]: [string, number, string]) {
  await told_;
  const url = maker('ears', name),
    store = await self.caches?.open('speech-model').catch(() => undefined),
    kept = await store?.match(url);
  if (kept) {
    const b = new Uint8Array(await kept.arrayBuffer());
    if (b.length === size) {
      add(size);
      return b;
    }
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`load ${name}`);
  const bytes = new Uint8Array(size),
    reader = r.body!.getReader();
  let at = 0;
  for (let part; (part = await reader.read()).value; at += part.value.length) {
    bytes.set(part.value, at);
    add(part.value.length);
  }
  const hash =
    crypto.subtle &&
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (at !== size || (hash && hash !== sum)) throw new Error(`not ${name}`);
  await store?.put(url, new Response(bytes)).catch(() => {});
  return bytes;
}
const unpack = async (b: Uint8Array) =>
  new Uint8Array(
    await new Response(new Blob([b as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
/** The quicker engine where the browser has relaxed SIMD, the plain one elsewhere (Safari). */
async function program() {
  for (const url of [relaxed, plain])
    try {
      return await WebAssembly.compile(await (await fetch(url)).arrayBuffer());
    } catch (e) {
      if (url === plain) throw e;
    }
  throw new Error('program');
}
type X = Record<string, (...a: number[]) => number> & { memory: WebAssembly.Memory };
async function start() {
  const FILES = files();
  total = FILES.reduce((a, f) => a + f[1], 0);
  got = told = 0;
  const [mod, pack, quiet] = (await Promise.all([program(), ...FILES.map(f => file(f).then(unpack))])) as [
    WebAssembly.Module,
    Uint8Array,
    Uint8Array,
  ];
  const x = (await WebAssembly.instantiate(mod, { env: { now: () => performance.now() / 1000 } })).exports as unknown as X,
    mem = () => new Uint8Array(x.memory.buffer);
  const put = (b: Uint8Array) => {
    const p = x.tinyasr_alloc(b.length);
    mem().set(b, p);
    return [p, b.length] as const;
  };
  const str = (p: number) => {
    if (!p) return '';
    const m = mem();
    let e = p;
    while (m[e]) e++;
    return new TextDecoder().decode(m.slice(p, e));
  };
  const a = put(pack),
    v = put(quiet),
    why = x.tinyasr_alloc(512),
    lang = put(new TextEncoder().encode(`${tongue}\0`))[0];
  mem()[why] = 0;
  const models = x.tinyasr_load(...a, ...v, why, 512);
  if (!models) throw new Error(str(why) || 'model');
  x.tinyasr_dealloc(...a);
  x.tinyasr_dealloc(...v);
  tell({ ready: true });
  return (sound: Float32Array) => {
    mem()[why] = 0;
    const f = x.tinyasr_file_new(models, lang, 1, why, 512); // 1: greedy, as good as its slower way
    if (!f) throw new Error(str(why) || 'listen');
    const n = sound.length * 4,
      p = x.tinyasr_alloc(n),
      words: string[] = [];
    new Float32Array(x.memory.buffer, p, sound.length).set(sound);
    x.tinyasr_file_push(f, p, sound.length);
    x.tinyasr_dealloc(p, n);
    x.tinyasr_file_finish(f);
    for (let r; (r = x.tinyasr_file_next(f));) for (const w of JSON.parse(str(r)) as { text: string }[]) words.push(w.text);
    x.tinyasr_file_free(f);
    return words
      .join(' ')
      .replace(/\s*(\.\.\.|…)/g, '…')
      .trim()
      .replace(/…(?!$)/g, '.');
  };
}
let engine: ReturnType<typeof start> | undefined;

let line: Promise<unknown> = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<Listen>) => {
  if ('load' in data && data.tongue && data.tongue in TONGUES) tongue = data.tongue; // before anything else; another language gets another thread
  engine ??= start();
  engine.catch(e => {
    if (engine) tell({ failed: String(e) });
    engine = undefined;
  });
  if ('sound' in data)
    line = line
      .then(async () => tell({ job: data.job, words: (await engine!)(data.sound) }))
      .catch(e => tell({ failed: String(e), job: data.job }));
};
