// Fetches every model, voice, character and runtime into a folder, for a website that should load nothing from anywhere else:
//   npm run assets -- app/public/files        (about 1.1 GB)
//   VITE_ASSETS=./files/ npm run build:app    or, with the library, useAssets('/files/')
import fs from 'node:fs';
import path from 'node:path';
const to = process.argv[2] ?? 'app/public/files',
  HUB = 'https://huggingface.co/darlow/pocket-avatar',
  CDN = 'https://cdn.jsdelivr.net/';
const list = (await (await fetch(`${HUB.replace('.co/', '.co/api/models/')}/tree/main?recursive=true`)).json())
  .filter(f => f.type === 'file' && /^(photo|people|say|speech|words)/.test(f.path) && !f.path.startsWith('speech/clean/'))
  .map(f => [f.path, `${HUB}/resolve/main/${f.path}`, f.size]);
const more = (folder, files) => files.map(f => [`photo/run/${f}`, `${CDN}${folder}/${f}`]);
list.push(
  ...more('pyodide/v0.29.0/full', [
    'numpy-2.2.5-cp313-cp313-pyodide_2025_0_wasm32.whl',
    'opencv_python-4.11.0.86-cp313-cp313-pyodide_2025_0_wasm32.whl',
    'pyodide-lock.json',
    'pyodide.asm.js',
    'pyodide.asm.wasm',
    'pyodide.mjs',
    'python_stdlib.zip',
  ]),
  ...more('npm/@mediapipe/tasks-vision@1.2.3/wasm', ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']),
  ...more(
    'npm/onnxruntime-web@1.31.1/dist',
    ['', '.jspi', '.asyncify'].map(k => `ort-wasm-simd-threaded${k}.wasm`),
  ),
);
// What comes unchanged from the pages of those who made it.
const from = fs.readFileSync(new URL('../src/assets.ts', import.meta.url), 'utf8');
const ears = [
  ...new Set(
    ['en', ...(process.env.LANGUAGES ?? '').split(',').filter(Boolean)].map(
      l =>
        `${new RegExp(`^  ${l}: .*ears: '([^']+)'`, 'm').exec(fs.readFileSync(new URL('../src/speech/tongues.ts', import.meta.url), 'utf8'))[1]}.tzf.gz`,
    ),
  ),
];
const maker = (of, files) => files.map(f => [`makers/${of}/${f}`, new RegExp(`${of}: '(https:[^']+)'`).exec(from)[1] + f]);
list.push(
  ...maker('face', [
    'web/motion_extractor.onnx',
    'web/hubert_body.onnx',
    'web/hubert_out.onnx',
    'web/stitch.onnx',
    'common/face_landmarker.task',
    'common/defaults.npz',
    'common/defaults.json',
  ]),
  ...maker('voice', [
    'bos_before_voice.npy',
    'flow_lm_flow.onnx',
    'mimi_decoder.onnx',
    'mimi_encoder.onnx',
    'text_conditioner.onnx',
    'tokenizer.model',
  ]),
  // Listening: English by itself, or the languages you name, LANGUAGES=hi,ja (31 to 39 MB for each group of languages).
  ...maker('ears', ['silero_vad.onnx.gz', ...ears]),
);
// The brain for the device, only if you ask for it: BRAIN=small (0.3 GB), BRAIN=big (1.3 GB) or BRAIN=small,big.
const { models } = JSON.parse(fs.readFileSync(new URL('../src/brain/files.json', import.meta.url), 'utf8'));
for (const k of (process.env.BRAIN ?? '').split(',').filter(Boolean)) {
  const { name, rev, files } = models[k];
  for (const [f, [size]] of Object.entries(files))
    list.push([`makers/brain/${name.split('/')[1]}/${f}`, `https://huggingface.co/${name}/resolve/${rev}/${f}`, size]);
}
let done = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let f; (f = list.shift());) {
      const [name, url, size] = f,
        at = path.join(to, name);
      if (!(fs.existsSync(at) && (!size || fs.statSync(at).size === size))) {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`${url}: ${r.status}`);
        fs.mkdirSync(path.dirname(at), { recursive: true });
        fs.writeFileSync(at, Buffer.from(await r.arrayBuffer()));
      }
      process.stdout.write(`\r${++done} files`);
    }
  }),
);
console.log(` in ${to}`);
