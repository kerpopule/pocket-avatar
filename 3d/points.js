const OWN = 'Own_Face', S = (k, name, r, near) => ({ k, name, r, near });
const UP = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291], DOWN = [146, 91, 181, 84, 17, 314, 405, 321, 375], LID = [246, 161, 160, 159, 158, 157, 173, 466, 388, 387, 386, 385, 384, 398], UNDER = [155, 154, 153, 145, 144, 163, 7, 382, 381, 380, 374, 373, 390, 249];
export const HANDLES = [
  S(0, 'Upper lip, middle', .008, DOWN), S(37, 'Upper lip, right bow', .008, DOWN), S(267, 'Upper lip, left bow', .008, DOWN), S(40, 'Upper lip, right side', .009, DOWN), S(270, 'Upper lip, left side', .009, DOWN), S(61, 'Mouth corner, right', .010), S(291, 'Mouth corner, left', .010),
  S(17, 'Lower lip, middle', .010, UP), S(91, 'Lower lip, right side', .010, UP), S(321, 'Lower lip, left side', .010, UP),
  S(159, 'Upper lid, right', .009, UNDER), S(386, 'Upper lid, left', .009, UNDER), S(145, 'Lower lid, right', .009, LID), S(374, 'Lower lid, left', .009, LID), S(133, 'Inner eye corner, right', .007), S(362, 'Inner eye corner, left', .007), S(33, 'Outer eye corner, right', .008), S(263, 'Outer eye corner, left', .008),
  S(1, 'Nose tip', .014), S(2, 'Under the nose', .009), S(129, 'Nostril, right', .011), S(358, 'Nostril, left', .011)];

export function makePoints(app, o) {
  const P = { on: false }, { el, st } = app; let box = null, dots = [], frame = 0, held = null, due = 0;
  const start = async h => { const { kit, map } = await app.ownKit(), C = app.C, was = st.own?.sex === st.sex ? st.own : { sex: st.sex, d: null }; return { was, d: kit.pull(C, map, st.s[OWN] ? was.d : null, h.k, { r: h.r, not: h.near, both: o.mirror() }) }; };
  const put = (q, mm) => { st.own = { ...q.was, d: q.d(mm) }; st.s = { ...st.s, [OWN]: 1 }; };
  function build() {
    box = el('div', { id: 'points', role: 'group', ariaLabel: 'Points to pull' }); dots = HANDLES.map(h => {
      const b = el('button', { ariaLabel: `${h.name}. Pull it, or press the arrow keys`, title: h.name });
      b.onpointerdown = async e => { if (e.button || held) return; e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); const me = held = { id: e.pointerId, b, h, from: null, at: e, q: null }; me.plane = o.plane(app.onSkin(h.k)); me.from = me.plane(e); me.q = await start(h); if (held === me) move(); };
      b.onpointermove = e => { if (held?.id !== e.pointerId) return; held.at = e; if (held.q) due ||= requestAnimationFrame(move); };
      b.onpointerup = b.onpointercancel = e => { if (held?.id !== e.pointerId) return; cancelAnimationFrame(due); if (held.q && held.moved) move(); due = 0; const moved = held.moved; held = null; if (moved) o.done(); };
      b.onkeydown = async e => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!v || held) return; e.preventDefault(); const q = await start(h); o.step(); put(q, o.back(v.map(x => x * .5))); o.done(); };
      box.append(b); return b; }); app.stage.append(box);
  }
  const move = () => { due = 0; const m = held, to = m?.q && m.plane(m.at); if (!to) return; const by = to.map((v, e) => (v - m.from[e]) * 1000); if (!m.moved) { if (Math.hypot(...by) < .15) return; m.moved = true; o.step(); } put(m.q, by); app.reshape(); };
  const step = () => { frame = 0; if (!P.on || !app.C) return; app.onScreen(HANDLES.map(h => h.k)).forEach(([x, y, , front], i) => { const b = dots[i]; b.style.transform = `translate(${x}px,${y}px)`; b.hidden = !front && held?.b !== b; }); frame = requestAnimationFrame(step); };
  P.show = on => { P.on = on; if (on && !box) build(); if (box) box.hidden = !on; if (on && !frame) step(); if (!on) { cancelAnimationFrame(frame); frame = 0; } };
  return P;
}
