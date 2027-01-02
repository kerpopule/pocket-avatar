import { Follow, Recorder } from './follow.js';
import { b64 } from './net.js';
const MOST = 30, base = new URL('./see/', import.meta.url).href, WANT = 'live-camera-wanted', wait = ms => new Promise(r => setTimeout(r, ms)), clock = () => performance.now() / 1000;
const want = on => { try { on ? sessionStorage.setItem(WANT, Date.now()) : sessionStorage.removeItem(WANT); } catch { } };
export const wanted = () => { try { const t = +sessionStorage.getItem(WANT); want(false); return t > 0 && Date.now() - t < 9e4; } catch { return false; } };

let crew = null, rest = 0;
function readers(load, say) {
  clearTimeout(rest); if (crew) { crew.say = say; if (crew.last) say(crew.last); return crew; } const c = crew = { say, W: {}, ready: {} }; let wasm; const tell = x => { c.last = x; c.say(x); };
  for (const [kind, file] of [['face', 'face.json'], ['body', 'quick.json'], ['hand', 'hand.json']]) c.ready[kind] = (async () => {
    wasm ??= load(base + 'see.wasm', tell).then(b => new Blob([b], { type: 'application/wasm' })); const [w, m] = await Promise.all([wasm, load(base + file, tell)]); if (crew !== c) throw new Error('closed'); const model = b64(JSON.parse(new TextDecoder().decode(m)).data), W = c.W[kind] = new Worker(new URL('livework.js', import.meta.url), { type: 'module' });
    await new Promise((yes, no) => { W.onmessage = ({ data }) => data.ready ? yes() : no(new Error(data.failed)); W.onerror = e => no(new Error(e.message || 'reader')); W.postMessage({ open: kind, wasm: w, model }, [model.buffer]); }); W.idle = true; return W;
  })(); for (const [k, p] of Object.entries(c.ready)) p.catch(e => { if (k === 'hand') console.warn('hands', e); else if (crew === c) dismiss(); }); return c;
}
function dismiss() { const c = crew; crew = null; clearTimeout(rest); if (c) for (const W of Object.values(c.W)) W.terminate(); }

const why = e => { const n = e?.name; return n === 'NotFoundError' || n === 'OverconstrainedError' ? 'No camera was found on this device.' : n === 'NotReadableError' || n === 'AbortError' ? 'Another app is using the camera. Close it there and try again.' : n === 'NotAllowedError' || n === 'SecurityError' ? 'The camera was not allowed. If no question appeared, this window does not offer the camera. Open the page in a normal browser, such as Chrome or Edge.' : 'The camera is not available here. Open the page in a normal browser, such as Chrome or Edge.'; };

export function openLive(app, { ask = true } = {}) {
  const { el, stage } = app, F = new Follow(app), v = el('video', { muted: true, playsInline: true, autoplay: true, ariaLabel: 'Your camera' }), sign = el('b', { textContent: 'Live', hidden: true }), note = el('p', { role: 'status', textContent: 'Asking for the camera' }), big = el('div', { className: 'lcount', hidden: true, ariaLive: 'assertive' });
  let off = false, stream = null, crewed = null, R = null, timer = 0, hid = 0, said = '', busy = false, hint = 0; const cost = { n: 0, ms: 0, face: 0, body: 0, hand: 0, nf: 0, nb: 0, nh: 0 };
  const flip = (name, key, title) => { const b = el('button', { textContent: name, title, ariaPressed: 'true', onclick: () => { if (key !== 'mirror') { const other = key === 'useFace' ? 'useBody' : 'useFace'; if (F[key] && !F[other]) return say('Keep the face or the body on.'); } F[key] = !F[key]; b.ariaPressed = String(F[key]); if (key === 'mirror') { root.classList.toggle('plain', !F.mirror); F.forget(); } hint = 0; } }); return b; };
  const zero = el('button', { textContent: 'Set neutral', title: 'Look straight ahead with a relaxed face, then press', onclick: () => { F.neutral(); hint = 0; } }), rec = el('button', { className: 'lrec', textContent: 'Record', disabled: true, onclick: () => R || timer ? stop() : count() }), again = el('button', { className: 'lrec', textContent: 'Start camera', hidden: true, onclick: () => start() });
  const near = el('button', { textContent: 'Close-up', title: 'See the face from near', ariaPressed: 'false', onclick: () => { const on = near.ariaPressed !== 'true'; near.ariaPressed = String(on); app.look(on ? 'face' : 'full'); } });
  const keys = [flip('Face', 'useFace', 'Your face drives the face'), flip('Body', 'useBody', 'Your body and hands drive the body'), flip('Mirror', 'mirror', 'Move like a mirror picture of you'), near, zero], cam = el('div', { className: 'lcam' }, v, sign), root = el('div', { id: 'live', role: 'group', ariaLabel: 'Live camera' }, cam, el('div', { className: 'lbar' }, note, el('div', { className: 'lkeys' }, ...keys, rec, again, el('button', { textContent: 'Close', onclick: () => close() })))); stage.append(root, big); stage.parentNode.dataset.live = 1;
  const say = t => { if (t !== said) note.textContent = said = t; }, idle = on => { cam.hidden = on; for (const b of [...keys, rec]) b.hidden = on; again.hidden = !on; }, halt = () => { for (const t of stream?.getTracks() || []) t.stop(); stream = null; v.srcObject = null; sign.hidden = true; };
  const close = () => { if (off) return; off = true; clearInterval(timer); clearInterval(tell); halt(); app.hold(null); root.remove(); big.remove(); delete stage.parentNode.dataset.live; if (near.ariaPressed === 'true') app.look('full'); removeEventListener('pagehide', close); document.removeEventListener('visibilitychange', away); clearTimeout(rest); rest = setTimeout(dismiss, 12e4); app.closed?.(); };
  const away = () => { clearTimeout(hid); if (document.hidden) hid = setTimeout(close, 6e4); }; document.addEventListener('visibilitychange', away); addEventListener('pagehide', close);

  async function start() {
    if (busy) return; busy = true; again.hidden = true; say('Asking for the camera'); want(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none'); const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); if (off) { for (const t of s.getTracks()) t.stop(); return; }
      want(false); stream = s; s.getVideoTracks()[0].onended = () => { if (off || stream !== s) return; if (R) return stop(); halt(); idle(true); say('The camera was switched off.'); app.hold(null); }; v.srcObject = s; idle(false); await v.play().catch(() => { }); cam.classList.toggle('tall', v.videoHeight > v.videoWidth); look(performance.now());
    } catch (e) { busy = false; if (off) return; console.warn('camera', e?.name || e); idle(true); say(why(e)); return; }
    try { crewed = readers(app.load, x => { if (!off && stream) say(`Loading the reader, ${x.text}. Your picture stays on this device.`); }); await Promise.any([crewed.ready.face, crewed.ready.body]); if (off) return; for (const k of ['face', 'body', 'hand']) crewed.ready[k].then(W => { if (!off) listen(W, k); }, () => { }); app.hold(lens); sign.hidden = false; rec.disabled = false; turn(); } catch (e) { if (!off) { console.error(e); halt(); idle(true); say('The reader could not be loaded. Try again.'); } } busy = false;
  }
  const listen = (W, k) => { W.idle = true; W.onmessage = ({ data: d }) => { W.idle = true; if (off || !d.t) return; cost[k] += d.ms; cost['n' + k[0]]++; const t = d.t / 1000; if (k === 'face') F.putFace(d.face, t); else if (k === 'hand') F.putHands(d.hand, t); else { const a = performance.now(); F.putBody(d.body, t, v.videoWidth, v.videoHeight); cost.solve = Math.max((cost.solve || 0) * .98, performance.now() - a); } }; W.onerror = () => { W.idle = false; }; };
  const each = f => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(f) : requestAnimationFrame(f);
  const probe = el('canvas', { width: 32, height: 18 }), eye = probe.getContext('2d', { willReadFrequently: true }), light = { gain: 1, at: -9 }, pads = {};
  function look(now) { if (now - light.at < 340 || !v.videoWidth) return; const first = light.at < 0; light.at = now; eye.drawImage(v, 0, 0, 32, 18); const d = eye.getImageData(0, 0, 32, 18).data, L = []; for (let i = 0; i < d.length; i += 4) L.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); L.sort((a, b) => a - b); const mean = L.reduce((a, b) => a + b, 0) / L.length, top = L[Math.floor(L.length * .92)], want = Math.max(1, Math.min(3, 105 / Math.max(8, mean), 235 / Math.max(8, top))); light.gain += (want - light.gain) * (first ? 1 : .4); v.style.filter = light.gain > 1.05 ? `brightness(${light.gain.toFixed(2)})` : ''; }
  const paint = (k, w, h, draw) => { const c = pads[k] ??= el('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); draw(g); g.globalCompositeOperation = 'lighter'; for (let more = light.gain - 1; more > .05; more--) { g.globalAlpha = Math.min(1, more); draw(g); } return createImageBitmap(c); };
  const PAD = 288, closeUp = (b, h) => g => ['l', 'r'].forEach((s, i) => { const q = b[s]; if (!q) return; g.save(); g.beginPath(); g.rect(i * PAD, 0, PAD, PAD); g.clip(); const k = PAD / (2 * q.r * h); g.drawImage(v, i * PAD - (q.x - q.r) * h * k, -(q.y - q.r) * h * k, v.videoWidth * k, h * k); g.restore(); });
  function turn() {
    if (off || !stream) return; each(turn); const w = v.videoWidth, h = v.videoHeight, t = performance.now(); if (!w) return; look(t);
    for (const [k, on, most] of [['face', F.useFace, 960], ['body', F.useBody, 512]]) { const W = crewed.W[k]; if (!on || !W?.idle) continue; W.idle = false; const s = Math.min(1, most / Math.max(w, h)), x = Math.round(w * s), y = Math.round(h * s); (light.gain > 1.05 ? paint(k, x, y, g => g.drawImage(v, 0, 0, x, y)) : createImageBitmap(v, s < 1 ? { resizeWidth: x, resizeHeight: y, resizeQuality: 'low' } : {})).then(img => W.postMessage({ img, t }, [img]), () => { W.idle = true; }); }
    const W = crewed.W.hand, b = W?.idle && F.handBoxes(t / 1000); if (b) { W.idle = false; paint('hand', PAD * 2, PAD, closeUp(b, h)).then(img => W.postMessage({ img, t }, [img]), () => { W.idle = true; }); }
    cost.n++; cost.ms += performance.now() - t;
  }
  const tell = setInterval(() => { if (stream && !off && v.videoWidth) look(performance.now()); if (!stream || off || sign.hidden || R || timer) return; const s = F.state(clock()); if (++hint < 3) return; say(F.useFace && !s.face && !s.body ? 'Nobody is in the picture.' : F.useFace && s.face && s.learning ? 'Look straight ahead with a relaxed face for a second.' : F.useBody && s.body && !s.whole ? 'Face, head, arms and fingers follow you. Step back until your feet show to move the whole body.' : F.useBody && !s.body ? 'Your face is followed. Show your shoulders to move the body.' : F.useBody ? 'Your whole body is followed.' : s.face ? 'Your face plays on top of the animation.' : 'Your face is out of the picture.'); }, 350);

  function count() { let n = 3; const show = () => { big.hidden = false; big.textContent = n; }; rec.textContent = 'Cancel'; say('Get ready'); show(); timer = setInterval(() => { if (--n) return show(); clearInterval(timer); timer = 0; big.hidden = true; R = new Recorder(app.rig); rec.textContent = 'Stop'; root.classList.add('on'); }, 1000); }
  async function stop() {
    if (timer) { clearInterval(timer); timer = 0; big.hidden = true; rec.textContent = 'Record'; hint = 0; return; } const r = R; R = null; root.classList.remove('on'); rec.textContent = 'Record'; if (!r || r.R.length < 12) { say('That was too short. Try again.'); hint = -4; return; }
    rec.disabled = true; app.hold(null); halt(); try { const a = await r.make('My recording', u => say(`Making it editable, ${Math.round(u * 100)}%`)); if (off) return; close(); app.done(a); } catch (e) { console.error(e); idle(true); say('The recording could not be kept. Try again.'); }
  }
  const lens = {
    F, cost, get face() { return F.fw; }, get body() { return F.bw; }, pose: (P, o, dt) => F.pose(P, o, dt, clock()),
    shapes(dt) { const e = F.shapes(dt), l = app.lid(); if (e) for (const n of ['eyeBlinkLeft', 'eyeBlinkRight']) e[n] = l + (e[n] || 0) * (1 - l); return e; },
    keep(P, o, e, dt) { if (!R || !(dt > 0)) return; R.add(clock(), P, o, e); say(`Recording, ${R.t.toFixed(0)} of ${MOST} seconds`); if (R.t >= MOST) stop(); },
  };
  if (ask) start(); else { idle(true); say('The camera is ready. Your picture stays on this device.'); } root.F = F; return { close, lens, F, cost, get stream() { return stream; } };
}
