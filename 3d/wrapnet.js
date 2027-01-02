// Two small models of our own that continue a person around the head: skin and hairline, and hair. On the processor, in the page.
import * as ort from './x/ort/ort.wasm.min.js';
const S = {}, at = n => S[n] ??= ort.InferenceSession.create(new URL(`./x/net/${n}.onnx`, import.meta.url).href, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
export async function run(name, x, dims) { try { const s = await at(name), r = await s.run({ x: new ort.Tensor('float32', x, dims) }); return r.y.data; } catch (e) { console.warn('wrap model', name, e.message); return null; } }
let PL; export const places = async () => PL ??= new Float32Array(await (await fetch(new URL('./x/head/place.bin', import.meta.url))).arrayBuffer());
