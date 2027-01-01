// The planning of a face (Python) and the finder of faces, on a thread of their own, so that the page never stops for them.
// The page asks (think.ts), one question after the other. Nothing leaves the browser.
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { asset, runtime, told } from '../assets';
import { load, PY, RUN } from './files';
import { canvas as shelf } from './shelf';

/** Pixels or sound that Python gets as an array of its own. */
export type Grid = { grid: ArrayBufferView; of: 'uint8' | 'float32'; shape: number[] };
export type Ask =
  | { id: number; python: true }
  | { id: number; ready: { seen: Uint8Array; start: Uint8Array; start2: Uint8Array } }
  | { id: number; meet: Grid }
  | { id: number; live: number }
  | { id: number; end: number }
  | { id: number; set: string; to: unknown }
  /** `on`: which conversation, or the person. */
  | { id: number; on?: number; call: string; args: unknown[]; named?: Record<string, unknown> };
export type Answer = { got: number } | { busy: string; on: boolean } | { id: number; out?: unknown; failed?: string };

const self_ = globalThis as unknown as {
  postMessage(m: Answer, give?: Transferable[]): void;
  fetch: typeof fetch;
  importScripts: unknown;
  thMesh: unknown;
};
const held = new Map<string, Uint8Array>(),
  lives = new Map<number, any>();
let py: any, kw: any, avatar: any, finder: FaceLandmarker, others: boolean | undefined;

async function watch<T>(busy: string, p: Promise<T>): Promise<T> {
  self_.postMessage({ busy, on: true });
  try {
    return await p;
  } finally {
    self_.postMessage({ busy, on: false });
  }
}

async function python() {
  // The runtimes fetch their own files; they get the ones that are already here.
  const fetch_ = self_.fetch.bind(globalThis);
  self_.fetch = async (what, how) => {
    const url = what instanceof Request ? what.url : String(what),
      name = url.startsWith(runtime('pyodide')) || url.startsWith(runtime('vision')) ? url.split('/').at(-1)! : '',
      b = held.get(name),
      type = name.endsWith('.wasm') ? 'application/wasm' : name.endsWith('.json') ? 'application/json' : 'application/octet-stream';
    return b ? new Response(b as Uint8Array<ArrayBuffer>, { headers: { 'content-type': type } }) : fetch_(what, how);
  };
  for (const [f, size] of RUN)
    held.set(
      f,
      await watch(
        f,
        load(runtime(f.startsWith('vision') ? 'vision' : 'pyodide') + f, size, got => self_.postMessage({ got })),
      ),
    );
  const { loadPyodide } = await import(/* @vite-ignore */ `${runtime('pyodide')}pyodide.mjs`);
  py = await watch('python', loadPyodide({ indexURL: runtime('pyodide') }));
  await watch('packages', py.loadPackage(['numpy', 'opencv-python']));
  await Promise.all(
    PY.map(async f => {
      const from = asset(`photo/py/${f}`),
        r = await fetch_(from).catch(() => fetch_(from)),
        to = `/home/pyodide/${f.replace('-7.', '.')}`;
      if (!r.ok) throw new Error(`load ${f}`);
      const b = new Uint8Array(await r.arrayBuffer());
      py.FS.mkdirTree(to.slice(0, to.lastIndexOf('/')));
      py.FS.writeFile(to, b);
    }),
  );
}

async function ready({ seen, start, start2 }: { seen: Uint8Array; start: Uint8Array; start2: Uint8Array }) {
  // Google's tool starts its script as in a worker that is not a module, which this one is.
  const was = self_.importScripts,
    script = held.get('vision_wasm_internal.js')!;
  self_.importScripts = () => void (0, eval)(new TextDecoder().decode(script));
  try {
    finder = await watch(
      'mesh files',
      FilesetResolver.forVisionTasks(runtime('vision').replace(/\/$/, '')).then(f =>
        FaceLandmarker.createFromOptions(f, {
          baseOptions: { modelAssetBuffer: seen, delegate: 'CPU' },
        canvas: shelf(),
          runningMode: 'IMAGE',
          numFaces: 2,
        }),
      ),
    );
  } finally {
    self_.importScripts = was;
    held.clear();
  }
  self_.thMesh = mesh;
  py = py.pyimport('photo_avatar');
  kw = py.load_defaults(new TextDecoder().decode(start2), start);
}

/** Python asks where the face is. The biggest one is the one that will talk; whether there is another person is noted for the first look at a photo. */
function mesh(rgb: Uint8Array, w: number, h: number) {
  const all = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; j < all.length; i += 3, j += 4) {
    all[j] = rgb[i];
    all[j + 1] = rgb[i + 1];
    all[j + 2] = rgb[i + 2];
    all[j + 3] = 255;
  }
  const size = (f: { x: number; y: number }[]) => {
      const X = f.map(p => p.x),
        Y = f.map(p => p.y);
      return (Math.max(...X) - Math.min(...X)) * (Math.max(...Y) - Math.min(...Y));
    },
    faces = (finder.detect(new ImageData(all, w, h)).faceLandmarks ?? []).filter(f => f.length).sort((a, b) => size(b) - size(a)),
    face = faces[0];
  others ??= faces.length > 1 && size(faces[1]) > 0.3 * size(faces[0]);
  return face?.length ? new Float32Array(face.flatMap(p => [p.x, p.y, p.z])) : null;
}

const grid = (g: Grid) => py.array(g.grid, g.of, g.shape),
  isGrid = (x: unknown): x is Grid => !!x && typeof x === 'object' && 'grid' in x;
/** What a question answers with, and what of it can be handed over without a copy. */
function plain(x: any, give: Set<ArrayBuffer>): unknown {
  if (x?.toJs && x.destroy) {
    const y = x.toJs();
    x.destroy();
    return plain(y, give);
  }
  if (ArrayBuffer.isView(x)) give.add(x.buffer as ArrayBuffer);
  else if (x && typeof x === 'object') for (const v of Object.values(x)) plain(v, give);
  return x;
}

async function answer(q: Ask): Promise<unknown> {
  if ('python' in q) return python();
  if ('ready' in q) return ready(q.ready);
  if ('meet' in q) {
    avatar?.destroy();
    avatar = others = undefined;
    avatar = py.WebAvatar(grid(q.meet), kw);
    return !!others;
  }
  if ('live' in q) return void lives.set(q.live, py.Live(avatar));
  if ('end' in q) {
    lives.get(q.end)?.destroy();
    return void lives.delete(q.end);
  }
  if ('set' in q) return void (avatar[q.set] = q.to);
  const on = q.on === undefined ? avatar : lives.get(q.on);
  if (!on) throw new Error('gone');
  const args = q.args.map(a => (isGrid(a) ? grid(a) : a));
  return q.named ? on[q.call].callKwargs(...args, q.named) : on[q.call](...args);
}
let line: Promise<void> = told; // where the files are comes first
onmessage = ({ data }: MessageEvent<Ask>) => {
  line = line.then(async () => {
    try {
      const give = new Set<ArrayBuffer>(),
        out = plain(await answer(data), give);
      self_.postMessage({ id: data.id, out }, [...give]);
    } catch (e) {
      self_.postMessage({ id: data.id, failed: String((e as Error)?.message ?? e) });
    }
  });
};
