import { icon } from './icons.js';

const CHOICES = { gq: 'Quality', gl: 'Detail', gt: 'Textures', gs: 'Shadows', gr: 'Resolution' };
const SWITCHES = { gc: ['Moving cloth', '1', '0'], gh: ['Moving hair', '1', '0'], bones: ['Skeleton', '1', '0'], tagsw: ['Labels', '1', '0'], back: ['Dark studio', 'studio', 'plain'] };
const SPEEDS = [0.25, 0.5, 1, 1.5];
const MAC = /Mac|iPhone|iPad/.test(navigator.platform);
const KEYS = {
  Space: [['Space']], ', and .': [[','], ['.']], 'Ctrl or Cmd + Z': [[MAC ? '⌘' : 'Ctrl', 'Z']], Escape: [['Esc']],
};
const SAY = { 'Make somebody taller or heavier': 'Change height or weight', 'Make it run faster': 'Speed up the editor', 'Take back a change': 'Undo a change' };

export function popups({ el, st }) {
  const $ = (id) => document.getElementById(id);
  const watch = (node, then) => {
    new MutationObserver(then).observe(node, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'disabled'] });
    then();
  };
  const chosen = (seg) => seg.querySelector('[aria-pressed=true]');
  const at = (seg, value) => seg.querySelector(`[data-v="${value}"]`);

  function slider(name, steps, { show, pick }) {
    const value = el('output', { className: 'on' });
    const input = el('input', { type: 'range', min: 0, max: steps.length - 1, step: 1, ariaLabel: name });
    let held = false;
    const paint = (index, text) => {
      input.style.setProperty('--p', `${(index / (steps.length - 1)) * 100}%`);
      value.textContent = text;
      input.setAttribute('aria-valuetext', text);
    };
    const refresh = () => {
      if (held) return;
      const { index, text } = show();
      input.value = index;
      paint(index, text);
    };
    input.oninput = () => { held = true; paint(+input.value, show(steps[+input.value]).text); };
    input.onchange = () => { held = false; pick(steps[+input.value]); refresh(); };
    const row = el('div', { className: 'row' }, el('label', { textContent: name }), value, input);
    return { row, refresh };
  }
  function flip(name, isOn, set) {
    const button = el('button', { className: 'flip', role: 'switch', onclick: () => { set(!isOn()); refresh(); } }, el('span', { textContent: name }), el('i', {}));
    const refresh = () => { button.ariaChecked = String(isOn()); };
    return { row: button, refresh };
  }
  function over(seg, ...controls) {
    const box = seg.parentElement;
    box.classList.add('swapped');
    box.append(...controls.map(({ row }) => row));
    watch(seg, () => controls.forEach(({ refresh }) => refresh()));
  }

  for (const [id, name] of Object.entries(CHOICES)) {
    const seg = $(id);
    const box = seg.parentElement;
    box.classList.add('lined');
    box.firstElementChild.textContent = name;
    const unit = id === 'gl' ? ' triangles' : '';
    watch(seg, () => {
      for (const button of seg.children) {
        const amount = button.querySelector('small')?.textContent.trim();
        if (amount) button.title = amount + unit;
      }
    });
  }
  for (const [id, [name, on, off]] of Object.entries(SWITCHES)) {
    const seg = $(id);
    over(seg, flip(name, () => chosen(seg)?.dataset.v === on, (next) => at(seg, next ? on : off).click()));
  }

  const perf = $('perf');
  const facts = el('div', { id: 'facts' });
  perf.after(facts);
  watch(perf, () => {
    const [all, more] = perf.textContent.split('. ');
    facts.replaceChildren(...all.split(', ').filter(Boolean).map((one) => {
      const [, amount, unit] = /^([\d.,]+(?:k|M| MB)?)\s*(.*)$/.exec(one) ?? [null, one, ''];
      return el('span', {}, el('b', { textContent: amount }), unit.replace('of graphics ', ''));
    }));
    facts.title = more ?? '';
  });

  const help = $('hp');
  const tidy = () => {
    for (const button of help.querySelectorAll('.ways button:not([data-tidy])')) {
      button.dataset.tidy = 1;
      const text = button.textContent.trim();
      button.replaceChildren(el('span', { textContent: SAY[text] ?? text }), icon('caret-right', 12));
    }
    for (const dt of help.querySelectorAll('dt:not([data-tidy])')) {
      dt.dataset.tidy = 1;
      const text = dt.textContent.trim();
      const caps = KEYS[text] ?? [[text]];
      dt.replaceChildren(...caps.map((keys) => el('span', {}, ...keys.map((key) => el('kbd', { textContent: key })))));
      if (text === 'Ctrl or Cmd + Z') {
        const redo = el('dt', {}, el('span', {}, ...[MAC ? '⇧' : 'Shift', MAC ? '⌘' : 'Ctrl', 'Z'].map((key) => el('kbd', { textContent: key }))));
        redo.dataset.tidy = 1;
        dt.nextElementSibling.after(redo, el('dd', { textContent: 'Redo' }));
      }
    }
  };
  new MutationObserver(tidy).observe(help, { childList: true, subtree: true });
  tidy();

  const speed = $('spd');
  const next = speed.onclick;
  const pop = el('div', { id: 'pace', hidden: true });
  const pace = slider('Speed', SPEEDS, {
    show: (value) => ({ index: Math.max(0, SPEEDS.indexOf(st.speed)), text: `${value ?? st.speed}×` }),
    pick: (value) => { for (let i = 0; i < SPEEDS.length && st.speed !== value; i++) next.call(speed); },
  });
  pop.append(pace.row);
  $('stage').append(pop);
  const close = () => { pop.hidden = true; speed.ariaExpanded = 'false'; };
  speed.ariaExpanded = 'false';
  speed.onclick = () => {
    pop.hidden = !pop.hidden;
    const [stage, bar] = [$('stage'), $('trans')].map((node) => node.getBoundingClientRect());
    pop.style.right = `${stage.right - bar.right}px`;
    pop.style.bottom = `${stage.bottom - bar.top + 8}px`;
    speed.ariaExpanded = String(!pop.hidden);
    pace.refresh();
    if (!pop.hidden) pop.querySelector('input').focus({ preventScroll: true });
  };
  watch(speed, pace.refresh);
  addEventListener('resize', close);
  addEventListener('pointerdown', (event) => { if (!pop.contains(event.target) && !speed.contains(event.target)) close(); }, true);
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || pop.hidden) return;
    close();
    speed.focus({ preventScroll: true });
    event.stopImmediatePropagation();
  }, true);
}
