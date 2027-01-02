import { icon } from './icons.js';
import { popups } from './popups.js';
import { makeStudio } from './studio.js';

const LEO = 'Athlete';
const PASTEL = { leo: '#FFD650', wren: '#7DCBED', yuna: '#E79BF5', imani: '#89DB7D', cole: '#FF9C69', marcus: '#B6A0FF', kai: '#FF948C', gus: '#A9B8FC' };
const PICTURES = {
  hair: { 'Swept back': 'hr-swept', 'Half-up bun': 'hr-bun', Short: 'hr-short', Long: 'hr-long', Shaved: 'hr-shaved' },
  looks: {
    'Off duty': 'o-off', Riviera: 'o-riviera', Gallery: 'o-gallery', Nineties: 'o-nineties', Workwear: 'o-work', Weekend: 'o-weekend', Studio: 'o-studio',
    Autumn: 'o-autumn', City: 'o-city', 'Run club': 'o-runclub', Lodge: 'o-lodge', 'Gig night': 'o-gig', Training: 'o-training', Jacket: 'o-jacket', Suit: 'o-suit',
  },
  top: {
    'T-shirt': 't-tee', 'Boxy tee': 't-boxy', 'Long tee': 't-long', 'Ribbed tank': 't-tank', 'Long sleeve': 't-sleeve', 'Roll neck': 't-roll',
    Sweatshirt: 't-sweat', Hoodie: 't-hoodie', Jumper: 't-jumper', Shirt: 't-shirt', 'Resort shirt': 't-resort',
  },
  bottom: {
    'Straight jeans': 'm-straight', 'Slim jeans': 'm-slim', 'Bootcut jeans': 'm-boot', 'Baggy jeans': 'm-baggy', Chinos: 'm-chinos', 'Pleated trousers': 'm-pleat',
    'Wide trousers': 'm-wide', Cargos: 'm-cargo', Joggers: 'm-jogger', 'Chino shorts': 'm-cshort', 'Running shorts': 'm-rshort', 'Midi skirt': 'm-midi',
  },
  shoes: { 'Leather sneaker': 's-court', Runner: 's-runner', 'Canvas high-top': 's-hightop', 'Chelsea boot': 's-chelsea', Barefoot: 's-bare' },
};
const PARTS = [['body', 'Body', 'person', 'full'], ['face', 'Face', 'smiley', 'face'], ['skin', 'Skin', 'drop', 'face'], ['hair', 'Hair', 'scissors', 'face'], ['clothes', 'Clothes', 't-shirt', 'full'], ['layers', 'Layers', 'stack', 'full']];
const LISTS = [['all', 'All', 'squares-four', 'All moves'], ['sets', 'Games', 'game-controller', 'For a game'], ['packs', 'Packs', 'package', 'Packs']];
const MOVES = [...LISTS, ['mood', 'Face', 'smiley'], ['phys', 'Physics', 'wind']];
const SIDES = [['looks', 'Looks'], ['top', 'Top'], ['bottom', 'Bottom'], ['shoes', 'Shoes']];
const WAYS = { 'Live camera': 'video-camera', 'From video or picture': 'file-video', 'Animation files': 'file', 'From scratch': 'pencil-simple' };

const QUESTIONS = [
  ['Are my photos uploaded?', 'No. Photos stay on your device. A saved character keeps the face made from it.'],
  ['Where do my characters go?', 'This browser remembers the last one. Press Save file to keep it, and open it again under Import.'],
  ['Which programs can I export to?', 'Blender, Unity, Unreal, Godot and Three.js in one click, or a file: GLB, FBX, USDZ, VRM, glTF, BVH, OBJ, STL or PLY.'],
  ['Can I customise a character I bring in?', 'Not yet. It plays every move under Animate and can be exported with them. Customise changes the built-in people.'],
  ['Do I need to credit Crayon?', 'Yes, wherever you use the character: “Made with Crayon Humans by Crayon”.'],
];
const REGIONS = { brow: 'Brows', eye: 'Eyes', cheek: 'Cheeks', nose: 'Nose', jaw: 'Jaw', mouth: 'Mouth', tongue: 'Tongue' };

const art = (name) => `ui/art/${name}.webp`;
const words = (node) => node?.textContent.trim() ?? '';
const find = (nodes, query) => nodes.find((node) => node.matches(query));
const inside = (fold) => [...(fold?.lastElementChild?.childNodes ?? [])];

export let pastelNow = () => PASTEL.kai;
export let dropdownOf = null;

export function arrange(app) {
  const { st, el, who, aim } = app;
  pastelNow = () => PASTEL[who(st.tpl, st.sex)?.name.split(' ')[0].toLowerCase()] ?? PASTEL.kai;
  const panel = document.getElementById('panel');
  const body = document.getElementById('body');
  const kit = el('div', { id: 'kit', role: 'toolbar', ariaLabel: 'Tools' });
  const rail = el('nav', { id: 'rail', ariaLabel: 'Parts' });
  const columns = el('div', { id: 'columns' });
  body.before(kit, columns);
  columns.append(rail, body);
  const ask = el('button', { id: 'faq', hidden: true, onclick: () => { faq = true; body.scrollTop = 0; app.draw(); } }, el('span', { textContent: 'FAQ' }), icon('caret-right', 12));
  const foot = el('div', { id: 'foot', hidden: true }, ask);
  columns.after(foot);

  const shade = document.getElementById('shade');
  const look = el('div', { id: 'look', className: 'seg', role: 'group', ariaLabel: 'Look of the character' }, ...[['dressed', 'Textured'], ['body', 'Clay']].map(([value, text]) => {
    const original = shade.querySelector(`[data-v=${value}]`);
    original.textContent = text;
    const button = el('button', { textContent: text, onclick: () => original.click() });
    button.dataset.look = value;
    return button;
  }));
  document.getElementById('viewer').prepend(look);
  const mirror = () => { for (const button of look.children) button.ariaPressed = String(shade.querySelector(`[data-v=${button.dataset.look}]`).ariaPressed === 'true'); };
  new MutationObserver(mirror).observe(shade, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  mirror();
  let part = 'body';
  let side = 'looks';
  let extra = '';
  let open = null;
  let faq = false;
  let folded = '';
  const opened = new Map();

  const label = (text) => el('h3', { textContent: text });
  const shut = (refocus) => {
    if (!open) return;
    const { box, by } = open;
    open = null;
    box.remove();
    by.ariaExpanded = 'false';
    if (refocus) by.focus({ preventScroll: true });
  };
  addEventListener('pointerdown', (event) => { if (open && !open.box.contains(event.target) && !open.by.contains(event.target)) shut(); }, true);
  addEventListener('resize', () => shut());
  body.addEventListener('scroll', () => shut(), { passive: true });
  addEventListener('keydown', (event) => {
    if (!open) return;
    const items = [...open.box.querySelectorAll('button')];
    const at = items.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at < 0 ? items.length - 1 : at - 1, Home: 0, End: items.length - 1 }[event.key];
    if (event.key === 'Tab') return shut();
    if (event.key === 'Escape') shut(true);
    else if (next !== undefined) items[(next + items.length) % items.length]?.focus();
    else return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  const sync = () => setTimeout(() => {
    const back = kit.querySelector('[aria-label=Undo]');
    if (back) back.disabled = !app.undos();
    const next = kit.querySelector('[aria-label=Redo]');
    if (next) next.disabled = !studio.canRedo();
  });
  for (const type of ['input', 'change', 'click', 'keyup']) panel.addEventListener(type, sync);

  function menu(by, items) {
    if (open?.by === by) return shut();
    shut();
    let group = '';
    const box = el('div', { className: 'menu', role: 'menu', ariaLabel: by.ariaLabel || words(by) });
    for (const item of items) {
      if (item.group && item.group !== group) box.append(el('p', { textContent: item.group }));
      group = item.group ?? '';
      const row = el('button', { role: item.on === undefined ? 'menuitem' : 'menuitemradio', onclick: () => { shut(true); item.go(); } });
      if (item.on !== undefined) row.ariaChecked = String(item.on);
      if (item.icon) row.append(icon(item.icon, 15));
      row.append(el('span', { textContent: item.text }));
      if (item.note) row.append(el('small', { textContent: item.note }));
      if (item.on) row.append(icon('check', 13));
      box.append(row);
    }
    document.body.append(box);
    const from = by.getBoundingClientRect();
    const width = Math.max(from.width, 190);
    const below = innerHeight - from.bottom - 12;
    const up = below < Math.min(box.scrollHeight, 220) && from.top > below;
    Object.assign(box.style, {
      width: `${width}px`,
      left: `${Math.max(8, Math.min(from.left, innerWidth - width - 8))}px`,
      maxHeight: `${Math.min(340, up ? from.top - 12 : below)}px`,
      ...(up ? { bottom: `${innerHeight - from.top + 4}px` } : { top: `${from.bottom + 4}px` }),
    });
    by.ariaExpanded = 'true';
    open = { box, by };
    const on = box.querySelector('[aria-checked=true]');
    if (on) box.scrollTop = on.offsetTop - box.clientHeight / 2;
    if (by.matches(':focus-visible')) (on ?? box.querySelector('button'))?.focus({ preventScroll: true });
  }
  function dropdown(name, items) {
    const now = items().find((item) => item.on);
    const value = el('span', { className: 'value', textContent: now?.text ?? 'Custom' });
    const button = el('button', { className: 'dropdown', ariaLabel: name, ariaHasPopup: 'menu', ariaExpanded: 'false', onclick: () => menu(button, items()) }, el('span', { textContent: name }), value, icon('caret-down', 12));
    return Object.assign(button, { value2: value });
  }
  dropdownOf = dropdown;
  const fromChips = (name, chips) => dropdown(name, () => [...chips.children].map((chip) => ({ text: words(chip), on: chip.ariaPressed === 'true', go: () => chip.click() })));
  function fromSelect(name, select) {
    const items = () => [...select.options].map((option) => {
      const [, text, note] = /^(.*?)(?: \(([\d,]+)\).*)?$/.exec(option.textContent);
      return {
        text, note, on: option.selected, group: option.parentElement.label,
        go: () => {
          select.value = option.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          button.value2.textContent = text;
        },
      };
    });
    const button = dropdown(name, items);
    return el('div', { className: 'choice' }, button, select);
  }

  function tiles(chips, pictures, kind) {
    for (const chip of chips.children) {
      const name = words(chip);
      const picture = pictures[name];
      if (!picture) continue;
      chip.className = 'pictured';
      chip.replaceChildren(el('img', { src: art(picture), alt: '', draggable: false }), el('span', { textContent: name }));
    }
    chips.className = `tiles ${kind}`;
    return chips;
  }
  function tool(button, image, name, wide, used) {
    const text = el('span', { textContent: name });
    if (!wide) text.className = 'unseen';
    button.className = `tool${wide ? ' named' : ''}${used ? ' used' : ''}`;
    button.replaceChildren(icon(image), text);
    button.ariaLabel = name;
    if (!wide) button.title ||= name;
    return button;
  }
  function way(button, image, name, note) {
    button.className = 'way';
    button.replaceChildren(icon(image, 18), el('span', {}, el('b', { textContent: name }), ...(note ? [el('small', { textContent: note })] : [])), icon('caret-right', 12));
    return button;
  }
  function accordion(name, count, shown, turn) {
    const button = el('button', { className: 'fold', ariaExpanded: String(shown) }, el('span', { textContent: name }), el('small', { textContent: count }), icon('caret-down', 12));
    button.onclick = () => {
      const next = button.ariaExpanded !== 'true';
      button.ariaExpanded = String(next);
      turn(next);
    };
    return button;
  }
  function groupMoves(box) {
    const heads = [...box.children].filter((node) => node.matches('h3'));
    heads.forEach((head, i) => {
      const rows = [];
      for (let node = head.nextElementSibling; node && node !== heads[i + 1]; node = node.nextElementSibling) rows.push(node);
      const name = words(head);
      const list = el('div', { className: 'folded' });
      const playing = rows.some((node) => node.matches('.on'));
      list.hidden = !(opened.get(name) ?? (playing || !i));
      head.replaceWith(accordion(name, String(rows.filter((node) => node.matches('.mv:not(.gap)')).length), !list.hidden, (on) => { opened.set(name, on); list.hidden = !on; }), list);
      list.append(...rows);
    });
  }
  function kinds(select, box) {
    const list = el('div', { id: 'kinds' });
    const place = () => {
      const now = select.value;
      list.replaceChildren(...[...select.options].flatMap((option) => {
        const [, name, count] = /^(.*?)(?: \(([\d,]+)\).*)?$/.exec(option.textContent);
        const mine = option.value === now;
        const head = accordion(name, count ?? '', mine && folded !== now, (on) => {
          folded = on ? '' : option.value;
          if (!mine) {
            select.value = option.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          }
          place();
          const at = [...list.querySelectorAll('.fold')].find((node) => words(node.firstElementChild) === name);
          if (on) at.scrollIntoView({ block: 'nearest' });
          at.focus({ preventScroll: true });
        });
        return mine ? [head, box] : [head];
      }), select);
      box.classList.toggle('shut', folded === now);
    };
    place();
    return list;
  }
  function regions(fold) {
    const sort = () => {
      const box = fold.lastElementChild;
      const rows = [...box.children].filter((node) => node.matches('.row'));
      if (!rows.length) return;
      const sets = new Map();
      for (const row of rows) {
        const first = words(row.querySelector('label')).toLowerCase();
        const name = REGIONS[Object.keys(REGIONS).find((key) => first.startsWith(key))] ?? 'More';
        sets.set(name, [...(sets.get(name) ?? []), row]);
      }
      box.replaceChildren(...[...sets].flatMap(([name, own]) => {
        const list = el('div', { className: 'folded', hidden: !opened.get(`face ${name}`) }, ...own);
        return [accordion(name, String(own.length), !list.hidden, (on) => { opened.set(`face ${name}`, on); list.hidden = !on; }), list];
      }));
    };
    fold.addEventListener('toggle', sort);
    sort();
    fold.firstElementChild.textContent = 'Face shapes';
    return fold;
  }
  const line = () => el('i', { className: 'line' });
  const unseen = (node) => { node.classList.add('unseen'); return node; };

  function reset(node) {
    const [again, ...rest] = [...node.children];
    tool(again, 'arrow-counter-clockwise', 'Reset');
    const back = rest.find((child) => child.id === 'tabback');
    if (back) back.className = 'tool named';
    return [again, ...rest.filter((child) => child !== back).map(unseen), ...(back ? [back] : [])];
  }
  function menuOf(list, now, pick) {
    rail.hidden = false;
    rail.replaceChildren(...list.map(([key, name, image]) => {
      const button = el('button', { ariaCurrent: String(key === now), onclick: () => pick(key) }, icon(image, 19), el('span', { textContent: name }));
      button.dataset.part = key;
      return button;
    }));
  }

  const studio = makeStudio(app, { label, fromChips, fromSelect, menu, accordion });
  const goTo = (next) => {
    part = next;
    body.scrollTop = 0;
    app.view(PARTS.find(([name]) => name === next)[3]);
    app.draw();
  };

  function answers(guest) {
    const files = guest?.querySelector('#glimits');
    const back = el('button', { className: 'back', onclick: () => { faq = false; body.scrollTop = 0; app.draw(); } }, el('span', { textContent: '\u2190', ariaHidden: 'true' }), 'Back');
    const item = (question, ...answer) => el('details', { name: 'faq' }, el('summary', { textContent: question }), el('div', {}, ...answer));
    return [back, el('p', { className: 't', textContent: 'FAQ', style: 'color:var(--ink)' }), el('div', { className: 'folds' }, ...(files ? [item('Which files work?', files)] : []), ...QUESTIONS.map(([question, answer]) => item(question, el('p', { textContent: answer }))))];
  }

  const isLeo = () => st.sex === 'female' && (aim.tpl || st.tpl) === LEO;
  const men = () => st.sex === 'male' || isLeo();
  function bodies(seg) {
    const inMen = men();
    [...seg.children].forEach((button, i) => {
      const male = i === 0;
      const on = !app.guest && male === inMen;
      button.ariaPressed = String(on);
      button.onclick = () => { if (!on) app.choose(male ? 'male' : 'female', male ? 'Athlete' : 'Survivor'); };
    });
    return seg;
  }

  function character(nodes) {
    kit.replaceChildren();
    rail.replaceChildren();
    rail.hidden = true;
    const out = [bodies(find(nodes, '.seg'))];
    const people = find(nodes, '.pick');
    if (people) {
      people.className = 'people';
      const inMen = men();
      const key = (button) => button.dataset.tpl;
      if (inMen === (st.sex === 'female')) for (const button of people.children) button.onclick = () => app.choose('male', key(button));
      if (inMen) {
        const leo = [...people.children].find((button) => key(button) === LEO).cloneNode(true);
        leo.onclick = () => app.choose('female', LEO);
        leo.ariaPressed = String(!app.guest && isLeo());
        leo.dataset.leo = 1;
        if (isLeo()) for (const button of people.children) button.ariaPressed = 'false';
        people.append(leo);
        people.dataset.five = 1;
      } else for (const button of [...people.children]) if (key(button) === LEO) button.remove();
      for (const button of people.children) {
        const person = who(key(button), button.dataset.leo ? 'female' : inMen ? 'male' : 'female');
        const id = person.name.split(' ')[0].toLowerCase();
        const face = el('span', { className: 'crop' }, el('img', { src: art(`f-${id}`), alt: '', draggable: false }));
        face.style.background = PASTEL[id];
        button.replaceChildren(face, el('span', { textContent: person.name.split(' ')[0] }));
      }
      out.push(people);
    }
    const guest = find(nodes, '#guest');
    const persona = find(nodes, '#persona');
    if (faq) return answers(guest);
    if (app.guest) return [...out, ...(guest ? [guest] : [])];
    if (persona) {
      const key = app.aim.tpl || st.tpl;
      const person = who(key, st.sex);
      const id = person.name.split(' ')[0].toLowerCase();
      const moves = persona.querySelector('.chips');
      for (const move of moves.children) {
        const on = move.ariaPressed === 'true';
        const name = words(move.lastChild);
        move.replaceChildren(icon(on ? 'pause-round' : 'play-round', 13), el('span', { textContent: name }));
      }
      moves.className = 'moves';
      const face = el('span', { className: 'crop' }, el('img', { src: art(`f-${id}`), alt: '', draggable: false }));
      face.style.background = PASTEL[id];
      persona.style.setProperty('--pastel', PASTEL[id]);
      persona.replaceChildren(
        el('div', { className: 'behind' }, el('span', { textContent: key })),
        el('div', { className: 'tab' }, face, el('b', { textContent: person.name })),
        el('div', { className: 'front' }, label('Preview animations'), moves),
      );
      out.push(persona);
    }
    const photo = find(nodes, '#ph');
    const ways = el('div', { className: 'ways' });
    const more = [];
    if (guest) {
      const bring = guest.querySelector('#gopen');
      const again = guest.querySelector('#gagain');
      const limits = [...guest.children].find((node) => node.matches('details') && /^What works/.test(words(node.firstElementChild)));
      if (bring) ways.append(way(bring, 'upload-simple', bring.disabled ? 'Loading your character' : 'Your own character', 'FBX, GLB or VRM'));
      if (again) ways.append(way(again, 'arrow-u-up-left', words(again)));
      more.push(...[...guest.children].filter((node) => ![bring, again, limits].includes(node) && !node.matches('h2, h2 + p')));
    }
    if (photo) ways.append(way(photo, 'camera', words(photo) === 'Another photo' ? 'Another photo' : 'From a photo', 'A clear face, from the front'));
    if (!guest?.querySelector('#gagain')) ways.append(way(el('button', { id: 'openfile', onclick: () => studio.openFile() }), 'file', 'A saved character file', 'To go on where you left off'));
    if (ways.children.length) out.push(label('Import'), ways);
    if (more.length) {
      guest.replaceChildren(...more);
      out.push(guest);
    }
    const from = nodes.findIndex((node) => node.matches('h2') && words(node) === 'From a photo');
    const matched = from < 0 ? [] : nodes.slice(from + 1).filter((node) => node !== photo);
    if (matched.length && !matched[0].matches('p')) out.push(label('Match with the photo'), ...matched.map((node) => (node.matches('h2') ? label(words(node)) : node)));
    return out;
  }

  function customise(nodes) {
    const at = { top: [] };
    let key = 'top';
    for (const node of nodes) {
      if (node.matches('h2')) at[key = words(node)] = [];
      else if (node.matches('.ward')) at[key = 'Clothes'] = [node];
      else at[key].push(node);
    }
    const [roll, back] = find(at.top, '#acts').children;
    const [sculpt] = at.top.filter((node) => node.matches('.opt'));
    studio.tools();
    if (!app.guest) studio.mind(part);
    back.disabled = !app.undos();
    back.onclick = () => studio.back();
    const next = el('button', { disabled: !studio.canRedo(), onclick: () => studio.again() });
    kit.replaceChildren(
      ...reset(find(at.top, '#treset')), tool(back, 'arrow-u-up-left', 'Undo'), tool(next, 'arrow-u-up-right', 'Redo'), tool(roll, 'dice-five', 'Randomise'), line(),
      tool(sculpt, 'paint-brush', 'Sculpt', true, !!st.sculpt), unseen(find(at.top, '#was')),
    );
    menuOf(PARTS, part, (key) => {
      if (key === 'layers') studio.home();
      goTo(key);
    });
    const notes = at.top.filter((node) => node.id === 'gnote');
    const rows = at.Face.find((node) => node.id === 'facerows');
    const folds = Object.fromEntries([...rows.children].filter((node) => node.matches('details')).map((node) => [words(node.firstElementChild), node]));
    const swatches = (name, list) => [label(name), ...list];

    const mix = (swatches, one) => { if (one) swatches.append(one); };
    const views = {
      layers: () => studio.layers(),
      body: () => {
        const [builds, main, fold] = at.Build;
        const [area] = inside(fold);
        const spot = document.createComment('');
        area.before(spot);
        spot.replaceWith(fromSelect('Body part', area));
        fold.firstElementChild.textContent = 'Advanced';
        return [fromChips('Select build', builds), label('Customise build'), main, fold, ...at.Build.slice(3)];
      },
      face: () => {
        const [area, box, detail] = inside(folds.Shape);
        const [moods, shapes] = inside(folds.Expression);
        const photo = inside(folds['From a photo']);
        const tuned = photo.filter((node) => node.id !== 'ph' && !node.matches('p'));
        const again = [...rows.children].find((node) => node.matches('.tools'));
        moods.className = 'grid';
        folds.Expression.lastElementChild.replaceChildren(moods);
        rows.replaceChildren(fromSelect('Face part', area), box, el('div', { className: 'ways' }, way(detail.firstElementChild, 'paint-brush', 'Sculpt and fine-tune')), ...tuned, folds.Expression, regions(shapes), again);
        return [...at.Face.filter((node) => node !== rows), rows];
      },
      skin: () => {
        const details = el('div', { className: 'folds', onpointerdown: rows.onpointerdown, onkeydown: rows.onkeydown }, ...inside(folds['Face details']));
        const own = studio.skin();
        studio.presetSkin(at.Skin[0]);
        mix(at.Skin[0], own.colour);
        return [...swatches('Skin tone', at.Skin), ...own.rest, ...swatches('Eye colour', at.Eyes), label('Details'), details];
      },
      hair: () => {
        const [styles, ...colours] = at.Hair;
        const own = studio.hair();
        if (colours[0]) {
          studio.presetHair(colours[0]);
          mix(colours[0], own.colour);
        }
        return [fromChips('Facial hair', at['Facial hair'][0]), ...at['Facial hair'].slice(1), label('Hairstyle'), tiles(styles, PICTURES.hair, 'square'), ...(colours.length ? swatches('Colour', colours) : []), ...own.rest];
      },
      clothes: () => {
        const list = at.Clothes;
        const [ward, looks, ...rest] = list;
        const sides = find(rest, '.sides');
        const wholes = find(rest, '.wholes');
        const off = find(rest, '.off');
        const own = rest.slice(rest.indexOf(sides) + 1);
        const [first, ...detail] = own.filter((node) => !node.matches('.sw:not(.dyes), .chk'));
        const whole = own.filter((node) => node.matches('.sw:not(.dyes), .chk'));
        if (side !== 'looks' && sides.querySelector('[aria-pressed=true]') !== [...sides.children].find((node) => words(node).toLowerCase() === side)) side = 'looks';
        const which = el('div', { className: 'seg', role: 'group', ariaLabel: 'Part of the outfit' }, ...SIDES.map(([name, text]) => el('button', {
          textContent: text,
          ariaPressed: String(name === side),
          onclick: () => {
            side = name;
            body.scrollTop = 0;
            const original = [...sides.children].find((node) => words(node).toLowerCase() === name);
            if (original) original.click();
            else app.draw();
          },
        })));
        const top = [which, ...(off ? [off] : [])];
        if (side === 'looks') {
          looks.append(...wholes.children);
          tiles(looks, PICTURES.looks, 'tall');
          const lucky = ward.querySelector('.surprise');
          return [...top, tool(lucky, 'dice-five', 'Surprise me', true), looks, ...whole];
        }
        return [...top, tiles(first, PICTURES[side], side === 'shoes' ? 'square' : 'upright'), ...detail, ...(side === 'top' || side === 'bottom' ? studio.cloth(side) : [])];
      },
    };
    return [...notes, ...views[part]()];
  }

  function animate(nodes) {
    const heading = nodes.findIndex((node) => node.matches('h2'));
    const list = nodes.slice(0, heading);
    const [moods, physics] = nodes.slice(heading + 1);
    const ways = [...find(list, '#mk').children];
    const add = el('button', { id: 'newmove', ariaHasPopup: 'menu', ariaExpanded: 'false', onclick: () => menu(add, ways.map((button) => ({ text: words(button), icon: WAYS[words(button)], go: () => button.click() }))) });
    kit.replaceChildren(...reset(find(list, '#treset')), line(), tool(add, 'plus', 'New move', true));
    const which = find(list, '#lib');
    const kind = st.lib === 'all' || st.lib === 'packs' ? st.lib : 'sets';
    menuOf(MOVES, extra || kind, (next) => {
      const known = LISTS.find(([key]) => key === next);
      extra = known ? '' : next;
      body.scrollTop = 0;
      if (next === 'mood') app.view('face');
      else if (st.view === 'face') app.view('full');
      const original = known && [...which.children].find((node) => words(node) === known[3]);
      if (original) original.click();
      else app.draw();
    });
    if (extra === 'mood') return [label('Expression'), Object.assign(moods, { className: 'grid' })];
    if (extra === 'phys') return [label('Physics'), el('div', { id: 'physics' }, ...inside(physics))];
    const taken = list.filter((node) => !['treset', 'mk', 'lib'].includes(node.id));
    const box = find(taken, '#moves');
    groupMoves(box);
    new MutationObserver(() => groupMoves(box)).observe(box, { childList: true });
    const all = kind === 'all' && find(taken, '#pack');
    return [which, ...taken.map((node) => (node.id === 'set' ? fromSelect('Game', node) : node === all ? kinds(node, box) : all && node === box ? null : node))];
  }

  addEventListener('editor:goto', (event) => {
    if (event.detail !== '#find' || !extra) return;
    extra = '';
    app.draw();
  });

  const views = { type: character, edit: customise, move: animate };
  let popped = false;
  const arranged = (tab, nodes) => {
    shut();
    if (!popped) { popped = true; popups(app); }
    panel.dataset.tab = tab;
    look.hidden = !!app.guest;
    if (tab !== 'type') faq = false;
    foot.hidden = tab !== 'type';
    ask.hidden = tab !== 'type' || faq;
    return views[tab](nodes.filter((node) => node instanceof Element)).filter(Boolean);
  };
  return Object.assign(arranged, { back: studio.back, again: studio.again });
}
