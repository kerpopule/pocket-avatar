// Makes the page a proper web app: it opens at once and works without a connection. Only programs, models and ready-made pictures are
// kept here; nothing a visitor makes passes through. The biggest models keep themselves (src/photo/files.ts, src/speech/*.ts, src/brain/stock.ts).
const KEPT = 'pocket-avatar-1',
  AT = new URL('./', location).pathname;
const ours = u =>
  u.origin === location.origin
    ? u.pathname.startsWith(AT) && /\/(assets|people|say|photo\/(run|py))\/|\.(webmanifest|png|txt)$|\/files\.json$/.test(u.pathname)
    : u.host === 'cdn.jsdelivr.net' ||
      (u.host === 'huggingface.co' && /^\/darlow\/pocket-avatar\/resolve\/[^/]+\/(people|say|photo\/py|words\.txt)/.test(u.pathname) && !u.pathname.endsWith('.bin'));
// The page itself is kept from the first visit on, so that it opens without a connection.
addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(KEPT)
      .then(c => c.add(new Request(AT, { cache: 'reload' })))
      .catch(() => {})
      .then(() => skipWaiting()),
  ),
);
addEventListener('activate', e => e.waitUntil(clients.claim()));
/** From the store, else from the net and into the store. */
async function kept(request) {
  const c = await caches.open(KEPT),
    old = await c.match(request.url);
  if (old) return old;
  const near = new URL(request.url).origin === location.origin,
    r = await fetch(request.url, near ? {} : { mode: 'cors', credentials: 'omit' });
  if (r.status === 200) await c.put(request.url, r.clone()).catch(() => {});
  return r;
}
/** A film is asked for in parts, and kept as a whole. */
async function film(request) {
  const r = await kept(request),
    want = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!r.ok) return r;
  const b = await r.arrayBuffer(),
    n = b.byteLength,
    head = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
  if (!want || (!want[1] && !want[2])) return new Response(b, { headers: { ...head, 'Content-Length': String(n) } });
  const from = want[1] ? +want[1] : Math.max(0, n - +want[2]),
    to = want[1] && want[2] ? Math.min(+want[2], n - 1) : n - 1;
  if (from > to || from >= n) return new Response(null, { status: 416, headers: { ...head, 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(from, to + 1), {
    status: 206,
    headers: { ...head, 'Content-Range': `bytes ${from}-${to}/${n}`, 'Content-Length': String(to - from + 1) },
  });
}
addEventListener('fetch', e => {
  const { request } = e,
    u = new URL(request.url);
  if (request.method !== 'GET') return; // words of a talk: not our business
  if (request.mode === 'navigate')
    return e.respondWith(
      (async () => {
        const c = await caches.open(KEPT);
        try {
          const r = await fetch(request);
          if (r.ok) await c.put(AT, r.clone());
          return r;
        } catch (error) {
          const old = await c.match(AT);
          if (old) return old;
          throw error;
        }
      })(),
    );
  if (!ours(u)) return;
  if (/\/people\/[\w-]+\.mp4$/.test(u.pathname)) return e.respondWith(film(request));
  if (request.headers.has('range')) return;
  e.respondWith(kept(request));
});
