import SIZE from './sizes.js';
const QUIET = 12000, TRIES = 4;
export const job = (on = () => { }, plan = 0) => ({ got: 0, tot: 0, on, plan, top: 0, n: 0 });
export const part = j => { if (!j.tot) j.top = 0; return j.top = Math.max(j.top, Math.min(1, j.got / Math.max(j.tot, j.plan, 1))); };
export const sizeOf = u => SIZE[u] || 0;
export const mb = n => (n / 1e6).toFixed(n < 9.95e6 ? 1 : 0);
export const left = j => `${mb(Math.min(j.got, j.tot))} of ${mb(j.tot)} MB`;
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function grab(u, j = null, halt = null) {
  const size = SIZE[u] || 0; if (j) { j.tot += size; j.n = (j.n || 0) + 1; j.on(j); }
  try { for (let t = 1; ; t++) {
    let n = 0, timer; const stop = new AbortController(), quit = () => stop.abort(new Error('not needed any more')); halt?.addEventListener('abort', quit); const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(new Error('no data')), QUIET); };
    try {
      if (halt?.aborted) quit(); alive(); const r = await fetch(u, { signal: stop.signal, ...(t > 1 ? { cache: 'reload' } : {}) }); if (!r.ok) throw Object.assign(new Error('answer ' + r.status), { gone: r.status === 404 || r.status === 403 });
      const ch = []; if (r.body?.getReader) { const rd = r.body.getReader(); for (; ;) { alive(); const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; if (j) { j.got += value.length; j.on(j); } } } else { const b = new Uint8Array(await r.arrayBuffer()); ch.push(b); n = b.length; if (j) j.got += n; }
      clearTimeout(timer); if (j) { j.tot += n - size; j.on(j); } return new Blob(ch, { type: r.headers.get('content-type') || '' });
    } catch (e) { clearTimeout(timer); if (j) j.got -= n; if (e.gone || t >= TRIES || halt?.aborted) { if (j) { j.tot -= size; j.on(j); } throw new Error(`${u}: ${e.message}`); } if (j) { j.again = t; j.on(j); } await wait(500 * 2 ** t); } finally { halt?.removeEventListener('abort', quit); }
  } } finally { if (j) j.n--; }
}
export const getJSON = async (u, j, halt) => JSON.parse(await (await grab(u, j, halt)).text());
export const b64 = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), z = new Uint8Array(b.length); for (let i = 0; i < z.length; i++) z[i] = b.charCodeAt(i); return z; };
