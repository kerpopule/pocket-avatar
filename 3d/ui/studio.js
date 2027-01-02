import { icon } from './icons.js';

const GROUPS = [['Capes and cloth', 'Capes and cloth'], ['Armor', 'Armour'], ['Head', 'Head'], ['Clothing', 'Clothing'], ['Tails, horns and ears', 'Tails, horns and ears'], ['Model', 'Your own 3D models']];
const SPARE = /^(?:Pick a hairstyle|These two need|These tools change)/;
const words = (node) => node?.textContent.trim() ?? '';

export function makeStudio(app, ui) {
  const { st, el, who } = app;
  const { label, fromChips, fromSelect, menu, accordion } = ui;
  const opened = new Map();
  const redo = [];
  let loading = null;
  let failed = false;
  const first = () => who(st.tpl, st.sex)?.name.split(' ')[0] ?? 'this person';
  const button = (text, go, more = {}) => el('button', { textContent: text, onclick: go, ...more });

  function tools() {
    if (app.maker) return app.maker;
    loading ??= app.making().then(() => { failed = false; app.draw(); }, (error) => { console.error(error); failed = true; loading = null; app.draw(); });
    return null;
  }
  const waiting = () => (failed
    ? [el('p', { textContent: 'These tools did not load.' }), el('div', { className: 'tools' }, button('Try again', () => { failed = false; app.draw(); }))]
    : [el('p', { textContent: 'Loading the tools', role: 'status' })]);

  function mind(part) {
    const maker = app.maker;
    if (!maker) return;
    const wanted = part === 'layers' || (part === 'hair' && maker.tool === 'hair');
    if (part !== 'layers') maker.pick = null;
    if (part !== 'hair' && maker.tool === 'hair') maker.parts.tool(null);
    if (wanted) maker.wake();
    else maker.rest();
    document.getElementById('app').dataset.brush = maker.tool ? 1 : 0;
  }

  const canRedo = () => {
    const last = redo.at(-1);
    return !!last && app.steps.length === last.depth && app.steps.at(-1) === last.top;
  };
  async function settle() {
    if (app.maker) await app.maker.after();
    app.draw();
    app.save();
  }
  let turn = Promise.resolve();
  const inTurn = (work) => () => (turn = turn.then(work).catch(console.error));
  const back = inTurn(async () => {
    if (!app.undos()) return;
    const was = app.kit?.snap();
    const sex = JSON.parse(app.steps.at(-1))[6];
    if (sex && sex !== st.sex) await app.use(sex);
    const undone = app.undo();
    if (was) redo.push({ was, depth: app.steps.length, top: app.steps.at(-1) });
    if (redo.length > 60) redo.shift();
    app.draw();
    await undone;
    await settle();
  });
  const again = inTurn(async () => {
    if (!canRedo()) return;
    const { was } = redo.pop();
    const done = app.kit.putBack(was);
    app.draw();
    await done;
    const next = redo.at(-1);
    if (next) Object.assign(next, { depth: app.steps.length, top: app.steps.at(-1) });
    await settle();
  });

  function sections(nodes) {
    const at = { top: [] };
    let key = 'top';
    for (const node of nodes) {
      if (node.matches('h2')) at[key = words(node)] = [];
      else at[key].push(node);
    }
    return at;
  }
  function fold(key, title, kids, shown = false) {
    if (!kids.length) return null;
    const box = el('details', { open: opened.get(key) ?? shown, ontoggle: () => opened.set(key, box.open) }, el('summary', { textContent: title }), el('div', {}, ...kids));
    return box;
  }
  const inner = (node) => [...(node?.lastElementChild?.childNodes ?? [])];
  const said = (maker) => (maker.parts.says() ? el('p', { className: 'told', role: 'status', textContent: maker.parts.says() }) : null);

  const kindOf = (maker, one) => (one.kind === 'model' ? 'Model' : maker.parts.kinds[one.kind]?.group ?? ({ hang: 'Capes and cloth', limb: 'Tails, horns and ears' })[maker.parts.typeOf(one)] ?? 'Clothing');
  function row(maker, one) {
    const { whole, titleOf, materials } = maker.parts;
    const look = whole(one);
    const mine = one.kind === 'model' && !one.mat;
    const swatch = el('i', { className: 'patch' });
    if (mine) swatch.append(icon('cube', 13));
    else swatch.style.backgroundColor = look.col;
    const name = titleOf(one);
    return el('div', { className: `layer${one.hide ? ' off' : ''}` },
      el('button', { className: 'nm', onclick: () => maker.parts.choose(one.id) }, swatch, el('span', { textContent: name }), el('small', { textContent: mine ? '3D model' : one.kind === 'bones' ? '' : materials[look.mat]?.name ?? '' })),
      el('button', { className: 'see', ariaLabel: `${one.hide ? 'Show' : 'Hide'} ${name}`, title: one.hide ? 'Show' : 'Hide', onclick: () => maker.parts.hide(one) }, icon(one.hide ? 'eye-slash' : 'eye', 15)));
  }
  function addMenu(maker) {
    const { all } = maker.parts;
    const items = GROUPS.slice(0, -1).flatMap(([key, name]) => Object.entries(all).filter(([kind]) => kindOf(maker, { kind }) === key).map(([kind, one]) => ({ group: name, text: kind === 'bones' ? 'Only bones' : one.name, go: () => maker.parts.add(kind) })));
    return [...items, { group: 'Your own', text: 'Bring in a 3D model', icon: 'cube', note: 'GLB, FBX, OBJ, STL', go: () => maker.parts.model() }];
  }
  function layers() {
    const maker = tools();
    if (!maker) return waiting();
    const one = maker.parts.now();
    if (one) return layer(maker, one);
    const own = st.make?.parts ?? [];
    const add = el('button', { className: 'white', ariaHasPopup: 'menu', ariaExpanded: 'false', onclick: () => menu(add, addMenu(maker)) }, icon('plus', 14), 'Add layer');
    const out = [el('div', { className: 'headrow' }, el('b', {}, `On ${first()}`, el('small', { textContent: String(own.length) })), add), said(maker)];
    if (!own.length) out.push(el('p', { textContent: 'Armour, capes, horns, tails and your own 3D models go on here, over the clothes.' }));
    for (const [key, name] of GROUPS) {
      const rows = own.filter((piece) => kindOf(maker, piece) === key);
      if (!rows.length) continue;
      const box = el('div', { className: 'folded' }, ...rows.map((piece) => row(maker, piece)));
      box.hidden = opened.get(`layers ${key}`) === false;
      out.push(el('div', { className: 'layers' }, accordion(name, String(rows.length), !box.hidden, (on) => { opened.set(`layers ${key}`, on); box.hidden = !on; }), box));
    }
    out.push(bones(maker));
    return out;
  }
  function bones(maker) {
    const nodes = maker.parts.bones();
    const from = nodes.findIndex((node) => words(node) === 'What follows which bone');
    const kids = nodes.slice(from + 1).map((node) => (node.matches('select') ? fromSelect('Bone', node) : node));
    const box = fold('bones', 'Advanced: what follows which bone', kids);
    box.addEventListener('toggle', () => { if (!box.open && maker.tool === 'weight') { maker.parts.tool(null); app.draw(); } });
    return box;
  }
  function layer(maker, one) {
    const { titleOf, typeOf, copy, restore, remove } = maker.parts;
    const nodes = maker.parts.editor(one);
    const name = nodes.find((node) => node.id === 'aname');
    const at = sections(nodes);
    const folds = Object.fromEntries(nodes.filter((node) => node.matches('details')).map((node) => [words(node.firstElementChild), node]));
    const plain = (key) => (at[key] ?? []).filter((node) => !node.matches('details'));
    const type = typeOf(one);
    const chips = (title, key) => plain(key).map((node) => (node.matches('.chips') ? fromChips(title, node) : node));
    const [material, ...colours] = plain('Material');
    const head = el('div', { className: 'layerhead' }, el('button', { className: 'backto', ariaLabel: 'Back to layers', title: 'Back to layers', onclick: () => maker.parts.choose(null) }, icon('caret-left', 14)), name);
    const acts = el('div', { className: 'tools three' }, button('Duplicate', () => copy(one)), button('Reset', () => restore(one)), button('Remove', () => remove(one)));
    const out = [head, acts, said(maker)];
    if (material) out.push(fromChips('Material', material));
    if (type === 'hang') out.push(...chips('Lower edge', 'Lower edge'), ...chips('Open', 'Open'));
    if (type === 'model') out.push(...chips('Place', 'Where').slice(0, 1));
    if (type === 'limb') out.push(...plain('Place'));
    if (colours.length) out.push(label('Colour'), ...colours);
    const main = type === 'model' ? chips('Place', 'Where').slice(1) : plain('Shape').map((node) => (node.matches('.seg') && node.children.length > 3 ? fromChips('Covers', node) : node));
    if (main.length) out.push(label(type === 'model' ? 'Size and place' : 'Shape'), ...main);
    const moves = at['How the cloth moves'] ? chips('Cloth', 'How the cloth moves') : plain('How it moves');
    const box = (key, title, kids, shown) => fold(`layer ${key}`, title, kids, shown);
    out.push(el('div', { className: 'folds' }, ...[
      box('outline', 'Outline', plain('Outline'), !!maker.tool),
      box('more', 'More shape', inner(folds['More shape'])),
      box('moves', 'How it moves', moves),
      box('picture', 'Your own picture', plain('Your own picture')),
      box('edge', 'Border and stitching', chips('Edge', 'Edge')),
      box('finish', 'Fine-tune the material', inner(folds['Fine-tune the material']).map((node) => (node.matches('.chips') ? fromChips('Pattern', node) : node))),
    ].filter(Boolean)));
    for (const input of out.filter((node) => node?.matches('.picks')).flatMap((node) => [...node.querySelectorAll('input')])) input.title = `${titleOf(one)}, ${words(input.parentElement).toLowerCase()}`;
    return out;
  }

  const later = (nodes, there) => {
    for (const node of nodes) node?.addEventListener('change', () => {
      if (there()) return;
      const { id } = document.activeElement;
      app.draw();
      if (id) document.getElementById(id)?.focus({ preventScroll: true });
    });
    return nodes;
  };
  const swatch = (input, name, on) => {
    input.ariaLabel = name;
    return el('label', { className: `anycolour${on ? ' on' : ''}`, title: name }, input, icon('plus', 13));
  };
  function presets(colours, own, clear) {
    for (const button of colours.querySelectorAll('button')) {
      if (own()) button.ariaPressed = 'false';
      button.addEventListener('click', () => { if (own()) { clear(); app.maker.after(); } });
    }
  }
  function hair() {
    const maker = tools();
    if (!maker) return { colour: null, rest: waiting() };
    const at = sections(maker.parts.hair());
    const picks = Object.values(at).flat().find((node) => node.matches('.picks'));
    if (!at['All of the hair']) return { colour: null, rest: [] };
    const hand = at['By hand'];
    const acts = hand.pop();
    for (const node of hand) if (node.matches('.chips')) node.className = 'grid thirds';
    const [bald, undone] = acts.children;
    acts.className = 'tools';
    acts.replaceChildren(...[bald, undone].filter(Boolean));
    return {
      colour: picks && swatch(picks.querySelector('input'), 'Any hair colour', !!st.make?.hair?.col),
      rest: [label('All of the hair'), said(maker), ...later(at['All of the hair'], () => !!undone), label('Brush by hand'), ...hand, acts],
    };
  }
  function skin() {
    const maker = tools();
    if (!maker) return { colour: null, rest: [] };
    maker.side = 'skin';
    const nodes = maker.parts.clothes();
    const input = nodes.find((node) => node.matches('.picks'))?.querySelector('input');
    return { colour: input && swatch(input, 'Any skin colour', !!st.make?.mats?.skin), rest: nodes.filter((node) => node.matches('.row, .link')) };
  }
  function cloth(side) {
    const maker = tools();
    if (!maker) return [fold('cloth', 'How the cloth moves and shines', waiting())];
    maker.side = side;
    const nodes = maker.parts.clothes();
    const at = sections(nodes);
    const kids = at['How the cloth moves'] ? [...at['How the cloth moves'], ...at.Surface.filter((node) => !node.matches('p'))] : nodes.filter((node) => node.matches('p:not(#says), .mid'));
    const renamed = { 'Stiffer or softer': 'Stiffness', 'Heavier or lighter': 'Weight', 'Matte or shiny': 'Shine' };
    for (const node of kids) {
      const text = node.matches('.row') && node.querySelector('label');
      if (text && renamed[words(text)]) text.textContent = renamed[words(text)];
      if (node.matches('.mid')) node.className = 'mid wide';
      if (SPARE.test(words(node)) && node.matches('p')) node.classList.add('fine');
    }
    return later([fold('cloth', 'How the cloth moves and shines', kids)], () => kids.some((node) => node.matches('.link')));
  }

  return {
    layers, hair, skin, cloth, mind, tools, back, again, canRedo,
    openFile: () => app.askFile('.json,application/json', async (file) => {
      try {
        app.told('Opening your file');
        const maker = await app.making();
        app.told(await maker.open(await file.text()));
        app.save();
      } catch (error) {
        console.warn(error);
        app.told(error?.message || 'This file could not be opened.');
      }
      app.draw();
    }),
    presetHair: (colours) => presets(colours, () => st.make?.hair?.col, () => { delete st.make.hair.col; }),
    presetSkin: (colours) => presets(colours, () => st.make?.mats?.skin, () => { delete st.make.mats.skin; }),
    home: () => { if (app.maker) app.maker.pick = null; },
  };
}
