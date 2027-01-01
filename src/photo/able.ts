import { possible } from './pen';
/** Edge and others switch WebAssembly off when their extra security is on; nothing here works without it. */
export const strict = () => typeof WebAssembly === 'undefined';
/** There is no graphics chip that can draw a face: the processor does it (pens.ts, bigs.ts). */
export async function chipless() {
  const gpu = await navigator.gpu?.requestAdapter().catch(() => null);
  return !gpu?.features.has('shader-f16');
}
/** Why faces cannot talk in this browser, or nothing if they can. Only a finished video needs the encoders, talking live does not. */
export async function missing(film = true): Promise<string | undefined> {
  if (strict()) return 'strict';
  if (!possible() && (await chipless())) return 'graphics';
  if (film && (typeof VideoEncoder === 'undefined' || typeof AudioEncoder === 'undefined')) return 'video';
  return undefined;
}
