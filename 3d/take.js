import { taker, clean, solve, LINES } from './capture.js';
import { fromClip, fromPose } from './anim.js';
const FPS = 30, MOST = 20, SIDE = 720, wait = ms => new Promise(r => setTimeout(r, ms)), sec = t => t.toFixed(1) + ' s';
const HELP = 'Works best with one person, the whole body in view and a camera that stands still. The file stays on your device.';

export function openTake(app, file) {
  const { el, stage } = app, url = URL.createObjectURL(file), film = !/^image\//.test(file.type) && !/\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name), name = (file.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 40) || (film ? 'My video' : 'My picture');
  let off = false, busy = false, T = null, W = 0, H = 0, k = 1; const cv = el('canvas', {}), g = cv.getContext('2d'), note = el('p', { role: 'status', textContent: 'Loading the file' }), bar = el('b'), line = el('i', { hidden: true }, bar), box = el('div', { className: 'tkc' }), go = el('button', { className: 'big', textContent: film ? 'Make the animation' : 'Try again', hidden: true }), x = el('button', { className: 'tkx', textContent: 'Cancel', onclick: () => close() });
  const root = el('div', { id: 'take', role: 'dialog', ariaLabel: film ? 'Animation from a video' : 'Pose from a picture' }, el('div', { className: 'tkh' }, el('h2', { textContent: film ? 'Animation from a video' : 'Pose from a picture' }), x), el('div', { className: 'tkv' }, cv), box, line, note, go); stage.append(root); x.focus();
  const close = keep => { if (off) return; off = true; T?.close(); app.pause(false); root.remove(); removeEventListener('keydown', esc); if (!keep) URL.revokeObjectURL(url); }, esc = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', esc);
  const say = (t, u = null) => { note.textContent = t; line.hidden = u === null; if (u !== null) bar.style.width = Math.round(u * 100) + '%'; }, fail = (t, e) => { if (e) console.error(e); busy = false; app.pause(false); say(t); go.hidden = false; go.disabled = false; };
  const size = (w, h) => { k = Math.min(1, SIDE / Math.max(w, h)); W = cv.width = Math.max(2, Math.round(w * k)); H = cv.height = Math.max(2, Math.round(h * k)); };
  const show = (src, f) => { g.drawImage(src, 0, 0, W, H); if (!f) return; g.lineWidth = Math.max(2, W / 200); g.lineCap = 'round'; g.strokeStyle = '#ff5a2c'; g.beginPath(); for (const [a, b] of LINES) if (f.v[a] > .3 && f.v[b] > .3) { g.moveTo(f.i[a][0], f.i[a][1]); g.lineTo(f.i[b][0], f.i[b][1]); } g.stroke(); };
  const start = async () => { busy = true; go.disabled = true; say('Loading the reader', 0); T ??= await taker(u => app.load(u, x => { if (!off) say(`Loading the reader, ${x.text}`, x.part); })); };
  const raw = document.createElement('canvas'), rg = raw.getContext('2d', { willReadFrequently: true });

  if (!film) {
    const im = new Image(), run = async () => { try { await start(); if (off) return; say('Looking for the body', .5); await wait(30); raw.width = W; raw.height = H; rg.drawImage(im, 0, 0, W, H); const f = T.one(raw, W, H); show(im, f); if (!f) return fail('No person was found in this picture. Try one that shows the whole body.'); say('Matching the pose', .8); await wait(30); app.pause(true); const [p] = await solve(app.rig, clean([f], FPS), { fps: FPS, size: [W, H] }); if (off) return; const a = fromPose(app.rig, p, { name }); close(true); app.done(a, { url, film: false, W, H }); } catch (e) { if (!off) fail('The picture could not be read. Try again.', e); } };
    go.onclick = run; im.onload = () => { size(im.naturalWidth, im.naturalHeight); show(im); run(); }; im.onerror = () => { note.textContent = 'This file could not be opened as a picture. JPG and PNG work.'; }; im.src = url; return close;
  }
  const v = el('video', { muted: true, playsInline: true, preload: 'auto' }); let A = 0, B = 0, D = 0, seeking = null;
  const seek = t => new Promise(r => { let done = false; const end = () => { if (done) return; done = true; clearTimeout(z); v.removeEventListener('seeked', end); r(); }, z = setTimeout(end, 2500); if (Math.abs(v.currentTime - t) < 1e-4 && v.readyState > 1) return end(); v.addEventListener('seeked', end); v.currentTime = t; });
  const peek = async t => { if (busy) return; if (seeking !== null) { seeking = t; return; } seeking = t; while (seeking !== null) { const q = seeking; await seek(q); if (!busy && !off) show(v); if (seeking === q) seeking = null; } };
  const range = (id, label) => { const o = el('output'), r = el('input', { type: 'range', id, min: 0, step: .05 }); return { r, o, row: el('div', { className: 'row' }, el('label', { htmlFor: id, textContent: label }), o, r) }; }, ra = range('tka', 'Start'), rb = range('tkb', 'End'), spot = el('input', { type: 'checkbox', id: 'tks' });
  const paint = () => { ra.r.value = A; rb.r.value = B; ra.o.textContent = sec(A); rb.o.textContent = sec(B); for (const [q, a, b] of [[ra.r, 0, A], [rb.r, 0, B]]) { q.style.setProperty('--a', a / D * 100 + '%'); q.style.setProperty('--b', b / D * 100 + '%'); } };
  ra.r.oninput = () => { A = Math.min(+ra.r.value, D - .3); B = Math.min(Math.max(B, A + .3), A + MOST); paint(); peek(A); }; rb.r.oninput = () => { B = Math.max(+rb.r.value, .3); A = Math.max(Math.min(A, B - .3), B - MOST); paint(); peek(B); };
  v.onerror = () => { note.textContent = 'This browser cannot play that video. MP4 (H.264) and WebM work.'; };
  v.onloadeddata = async () => { v.onloadeddata = null; D = v.duration; if (!isFinite(D)) { await seek(1e7); D = v.duration; if (!isFinite(D)) D = v.currentTime; } if (off) return; if (!v.videoWidth || !(D > .2)) return v.onerror(); size(v.videoWidth, v.videoHeight); B = Math.min(D, 10); ra.r.max = rb.r.max = D; paint(); box.append(ra.row, rb.row, el('label', { className: 'chk', htmlFor: 'tks' }, spot, 'Stay on the spot')); note.textContent = `${HELP} Up to ${MOST} seconds at a time.`; go.hidden = false; await seek(0); show(v); };
  go.onclick = async () => {
    try {
      A = +ra.r.value; B = +rb.r.value; for (const q of [ra.r, rb.r, spot]) q.disabled = true; await start(); if (off) return; app.pause(true); T.all.length = 0; raw.width = W; raw.height = H; const n = Math.max(6, Math.floor((B - A) * FPS)), t0 = performance.now(); let found = 0;
      for (let i = 0; i < n; i++) { await seek(Math.min(D - .001, A + (i + .5) / FPS)); if (off) return; rg.drawImage(v, 0, 0, W, H); const f = T.read(raw, W, H, i / FPS); if (f) found++; if (i % 2 === 0) { show(raw, f); const left = (performance.now() - t0) / (i + 1) * (n - i - 1) / 1000; say(`Loading the movement${i > 8 && left > 3 ? `, about ${Math.ceil(left)} s left` : ''}`, i / n * .85); await wait(0); } }
      const F = T.path(); if (found < n * .25 || F.filter(Boolean).length < 5) { for (const q of [ra.r, rb.r, spot]) q.disabled = false; return fail('No person could be followed in this part. Try a part where the whole body is in view.'); }
      const first = F.findIndex(Boolean); app.pause(true); const C = clean(F, FPS), P = await solve(app.rig, C, { fps: FPS, stay: spot.checked, size: [W, H], say: u => { if (!off) say('Matching the body', .85 + u * .1); } }); if (off) return; const dur = (P.length - 1) / FPS;
      const a = await fromClip(app.rig, { name, dur, loop: false }, t => P[Math.min(P.length - 1, Math.round(t * FPS))], { name }, u => { if (!off) say('Making it editable', .95 + u * .05); }); if (off) return; close(true); app.done(a, { url, film: true, W, H, at: A + first / FPS + .5 / FPS });
    } catch (e) { if (!off) { for (const q of [ra.r, rb.r, spot]) q.disabled = false; fail('The video could not be read. Try again.', e); } }
  };
  v.src = url; v.load(); return close;
}

export function besides(app, id, ref) {
  const { el, stage } = app, m = el(ref.film ? 'video' : 'img', ref.film ? { muted: true, playsInline: true } : { alt: 'The picture this pose came from' }); m.src = ref.url; const root = el('div', { id: 'ref', style: `aspect-ratio:${ref.W}/${ref.H}` }, m, el('button', { ariaLabel: 'Close the reference', textContent: '\u00d7', onclick: () => end() })); stage.append(root); root.classList.toggle('tall', ref.H > ref.W);
  const tick = setInterval(() => { const s = app.now(); if (!s || s.id !== id) return end(); if (!ref.film) return; const t = ref.at + s.t; if (!s.play) { if (!m.paused) m.pause(); if (Math.abs(m.currentTime - t) > .02 && !m.seeking) m.currentTime = t; return; } if (Math.abs(m.currentTime - t) > .15 && !m.seeking) m.currentTime = t; m.playbackRate = s.speed; if (m.paused) m.play().catch(() => { }); }, 100);
  const end = () => { clearInterval(tick); root.remove(); URL.revokeObjectURL(ref.url); app.gone?.(); }; return end;
}
