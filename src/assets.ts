// Where the models, voices and characters come from. One address for all of them: Hugging Face, or a folder of your own
// (`npm run assets` fills one, `useAssets('/pocket-avatar/')` points to it). Threads are told the same address.
export const HUB = 'https://huggingface.co/darlow/pocket-avatar/resolve/main/';
const CDN = {
  pyodide: 'https://cdn.jsdelivr.net/pyodide/v0.29.0/full/',
  vision: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm/',
  ort: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',
};
/** Models that come unchanged from the pages of those who made them. */
export const MAKERS = {
  face: 'https://huggingface.co/suryatmodulus/talkinghead/resolve/bbd89cb39ad00effeb7c83511fb03611d59d0640/',
  voice: 'https://huggingface.co/maxime/pocket-tts-18m-onnx/resolve/9b874ef8e0be4a95a352a0fe0455e064e75404e0/english_18m_refl_2026-10/',
  ears: 'https://huggingface.co/TelegramMessenger/TinyASR/resolve/0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239/models/',
};
const page = typeof document !== 'undefined';
/** Whether what was fetched is put into the browser's store. */
export let storing = true;
let base = import.meta.env.VITE_ASSETS || HUB;

/** Loads everything from this folder instead of Hugging Face and jsDelivr. Call it before the first avatar is made. keep: also in the browser's store; not needed where the folder is on the same computer. */
export function useAssets(folder: string, keep = true) {
  storing = keep;
  base = new URL(folder.endsWith('/') ? folder : `${folder}/`, location.href).href;
}
export const asset = (path = '') => (page ? new URL(base + path, location.href).href : base + path);
/** Programs of others (Python, the face finder, what runs the networks): from jsDelivr, or from `photo/run/` in your folder. */
export const runtime = (of: keyof typeof CDN) => (base === HUB ? CDN[of] : asset('photo/run/'));
/** One of the makers' own files; with a folder of your own from `makers/` in it. */
export const maker = (of: keyof typeof MAKERS, file: string) => (base === HUB ? MAKERS[of] + file : asset(`makers/${of}/${file}`));

/** A model on Hugging Face that somebody asked for by name; with a folder of your own from `makers/brain/` in it. */
export const hub = (repo: string, rev: string, file: string) =>
  base === HUB ? `https://huggingface.co/${repo}/resolve/${rev}/${file}` : asset(`makers/brain/${repo.split('/')[1]}/${file}`);

/** Starts a thread and tells it the address, before anything else. A thread may not come from another website, but it may import from one. */
export function crew(program: string) {
  const far = new URL(program, location.href).origin !== location.origin,
    at = far ? URL.createObjectURL(new Blob([`import ${JSON.stringify(program)};`], { type: 'text/javascript' })) : program;
  const worker = new Worker(at, { type: 'module' });
  worker.postMessage({ assets: asset(), storing });
  return worker;
}
let known = () => {};
/** In a thread: settled once it knows the address. */
export const told = page
  ? Promise.resolve()
  : new Promise<void>(ok => {
      known = ok;
    });
if (!page)
  addEventListener('message', e => {
    const at = (e.data as { assets?: string } | undefined)?.assets;
    if (at) {
      storing = (e.data as { storing?: boolean }).storing !== false;
      base = at;
      known();
      e.stopImmediatePropagation();
    }
  });
