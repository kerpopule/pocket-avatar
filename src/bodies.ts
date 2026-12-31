// The bodies of the ready-made people: a photo of all of them, and what was worked out about it (about 6 MB each). Loaded when somebody first wants to see one, then kept in the browser.
import { asset } from './assets';
import { opened } from './keep';

/** Fails with 'body' if it is not here and cannot be loaded. */
export async function bodyFor(id: string) {
  const at = asset(`people/${id}-whole.bin`),
    good = async (url: string) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status}`);
      return r.blob();
    };
  try {
    const box = await self.caches?.open('avatar-bodies').catch(() => undefined),
      had = await box?.match(at),
      [shot, pack] = await Promise.all([good(asset(`people/${id}-whole.jpg`)), had ? had.blob() : good(at)]),
      made = await opened(pack);
    if (!made) throw new Error('broken');
    if (!had) await box?.put(at, new Response(pack)).catch(() => {});
    return { shot, made };
  } catch (cause) {
    throw Object.assign(new Error('body'), { cause });
  }
}
