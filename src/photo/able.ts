/** Edge and others switch WebAssembly off when their extra security is on; nothing here works without it. */
export const strict = () => typeof WebAssembly === 'undefined';
/** Why photos cannot talk in this browser, or nothing if they can. Only a finished video needs the encoders, talking live does not. */
export async function missing(film = true): Promise<string | undefined> {
  if (strict()) return 'strict';
  const gpu = await navigator.gpu?.requestAdapter().catch(() => null);
  if (!gpu) return 'graphics';
  if (!gpu.features.has('shader-f16')) return 'half';
  if (film && (typeof VideoEncoder === 'undefined' || typeof AudioEncoder === 'undefined')) return 'video';
  return undefined;
}
