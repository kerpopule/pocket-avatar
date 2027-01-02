import { icon } from './icons.js';
import { dropdownOf } from './panel.js';

const LEVELS = [[4, 'LOD 0', 'Close-ups'], [1, 'LOD 1', 'Normal play'], [2, 'LOD 2', 'Middle distance'], [3, 'LOD 3', 'Crowds']];
const size = (bytes) => (bytes < 1e5 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

const fits = (kind, id) => (kind === 'bvh' ? id === 'moves' : kind === 'vrm' ? /^lod/.test(id) : id === 'moves' ? !/^(obj|stl|ply)$/.test(kind) : true);
const WHY = { bvh: 'BVH holds only movement, so pick animations below.', vrm: 'VRM holds a whole person, not single parts or animations.' };
const opened = new Map();

export function exportView(a) {
  const { el, par, check, st, kind, parts, names, busy, triangles } = a;
  const [, level, use] = LEVELS.find(([l]) => l === st.lod) ?? [0, 'Source', 'The original'];

  const row = ({ id, title, note, about, bytes, guess, off }) => {
    const saving = busy === id;
    return el('button', { id: `get-${id}`, className: 'asset', title: about || '', ariaLabel: `Download ${title.toLowerCase()}`, ariaBusy: String(saving), disabled: !!busy || !!off, onclick: () => a.save(id) },
      el('b', { textContent: title }), el('small', { textContent: note || '' }), el('i', { textContent: saving ? 'Saving' : kind !== 'glb' ? '' : bytes ? size(bytes) : guess || '' }), icon('download-simple', 15));
  };
  const choice = (name, list, now, pick) => el('div', { className: 'lined' }, el('p', { textContent: name }),
    el('div', { className: 'seg', role: 'group', ariaLabel: name }, ...list.map(([value, text]) => el('button', { textContent: text, ariaPressed: String(value === now), onclick: () => pick(value) }))));
  const list = (name, options, now, pick) => dropdownOf(name, () => options.map(([value, text, note]) => ({ text, note, on: value === now, go: () => pick(value) })));
  const fold = (id, title, now, start, ...inside) => {
    const box = el('details', { open: opened.get(id) ?? start }, el('summary', { onclick: () => opened.set(id, !box.open) }, el('span', { textContent: title }), el('small', { textContent: now })), el('div', {}, ...inside.filter(Boolean)));
    return box;
  };

  const whole = { id: `lod${st.lod}`, title: 'Whole character', about: 'Body, hair, clothes and skeleton in one file, without animations.', bytes: a.sizes[st.lod], guess: a.about4[st.lod] };
  const single = parts
    ? parts.map(({ id, data, triangles: n }) => ({ id, title: a.titles[id], note: names[id], about: [`${a.count(n)} triangles`, a.pictures(data)].join(', '), bytes: data.length }))
    : a.guess.map((id) => ({ id, title: a.titles[id], note: names[id] }));
  const files = [whole, ...single].filter(({ id }) => fits(kind, id));
  const moves = fits(kind, 'moves');
  const count = triangles(st.lod);

  return [
    el('button', { className: 'back', onclick: a.close }, el('span', { textContent: '\u2190', ariaHidden: 'true' }), 'Back'),
    el('p', { className: 't', textContent: 'Export', style: 'color:var(--ink)' }),
    a.nameBox,
    list('File type', a.formats, kind, a.format),
    choice('Detail', LEVELS, st.lod, a.level),
    el('p', { id: 'only', textContent: WHY[kind] ?? `${use}${count ? `, ${count} triangles` : ''}. ${a.about}.` }),

    ...(files.length ? [el('div', { className: 'assets' }, ...files.map(row))] : []),

    el('div', { className: 'extras' },
      moves && fold('moves', 'Animations', a.moves.find(([k]) => k === st.anim)?.[1] ?? '', kind === 'bvh',
        list('Animations', a.moves, st.anim, a.pickMoves), ...a.sets,
        a.way && choice('Movement', [['still', 'In place'], ['root', 'Moves forward']], a.way.now, a.way.pick),
        a.way?.now === 'root' && par('Turn on root motion in your engine, or the character jumps back at each repeat.'),
        a.cloth, st.anim !== 'none' && row({ id: 'moves', title: 'Download animations', note: a.moveNote })),
      fold('options', 'Options', [a.textures && `${a.textures.now}K clothes`, a.hasFaces && 'face shapes'].filter(Boolean).join(', '), false,
        a.textures && choice('Clothes', [[2, '2K'], [4, '4K']], a.textures.now, a.textures.pick), a.faces),
      fold('send', 'Send to a program', '', false, ...a.programs, check('c-lods', 'Send all four detail levels', !!st.sendAll, a.sendAll)),
      fold('more', 'More', '', false, el('div', { className: 'more' }, ...a.more))),
    el('p', { className: 'credit', textContent: 'Please credit "Made with Crayon Humans by Crayon".' }),
  ].filter(Boolean);
}
