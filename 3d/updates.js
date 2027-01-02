const KEY = 'rigged-human-updates', DATE = /^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/, text = (x, n) => typeof x === 'string' && x.trim() ? x.trim().slice(0, n) : '';

export const clean = list => {
  if (!Array.isArray(list)) throw new Error('updates.json is not a list');
  const ok = list.slice(0, 500).filter(u => u && DATE.test(u.at) && Number.isFinite(Date.parse(u.at)) && text(u.title, 80)).map(u => ({ at: u.at, title: text(u.title, 80), lines: (Array.isArray(u.lines) ? u.lines : []).map(l => text(l, 300)).filter(Boolean).slice(0, 4) }));
  if (!ok.length) throw new Error('updates.json has no updates');
  return ok.sort((a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : 0);
};

export function makeUpdates({ el, $, before = () => false }) {
  const B = $('#ub'), P = $('#up'), box = P.appendChild(el('div', { className: 'log' }));
  let list = null, failed = false, asking = null, known = false, shown = null, mark = null;
  try { const v = localStorage.getItem(KEY); if (DATE.test(v)) mark = v; } catch { }

  const returning = () => { try { return before(); } catch { return false; } };
  const open = () => !P.hidden;
  const read = at => { mark = at; try { localStorage.setItem(KEY, at); } catch { } };
  const day = at => new Date(at).toDateString();
  const unread = () => !list ? [] : list.filter(u => mark ? u.at > mark : day(u.at) === day(list[0].at));
  const badge = () => {
    const n = open() ? 0 : unread().length;
    B.dataset.dot = n ? '1' : '0';
    B.setAttribute('aria-description', n ? `${n} new ${n === 1 ? 'update' : 'updates'}` : '');
  };

  const draw = () => {
    const kids = [el('h2', { textContent: "What's new" })];
    if (!list) kids.push(failed ? el('div', { className: 'ready' }, el('span', { textContent: 'The list could not be loaded' }), el('button', { textContent: 'Try again', onclick: () => load() })) : el('p', { textContent: 'Loading the list' }));
    let last = '', part = null;
    for (const u of list || []) {
      const d = new Date(u.at);
      if (day(u.at) !== last) { last = day(u.at); part = el('section', {}, el('h3', { textContent: d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) })); kids.push(part); }
      const time = el('time', { dateTime: u.at, textContent: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) });
      const head = el('h4', { textContent: u.title }); if (shown?.has(u.at)) head.append(' ', el('b', { textContent: 'New' }));
      part.append(el('article', {}, time, head, el('ul', {}, ...u.lines.map(l => el('li', { textContent: l })))));
    }
    const top = P.scrollTop; box.replaceChildren(...kids); P.scrollTop = top;
  };

  const seen = () => { if (!list) return; for (const u of unread()) shown.add(u.at); if (!mark || list[0].at > mark) read(list[0].at); };
  const load = () => asking ??= (async () => {
    failed = false; if (open()) draw();
    try {
      const r = await fetch('updates.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('updates.json: ' + r.status);
      list = clean(await r.json()); if (!known) { known = true; if (!mark && !returning()) read(list[0].at); }
    } catch (e) { failed = true; console.warn('The list of updates could not be loaded', e); }
    asking = null; if (open()) { seen(); draw(); } badge();
  })();

  new MutationObserver(() => { if (open()) { shown = new Set(); P.scrollTop = 0; seen(); draw(); if (!list && !asking) load(); } badge(); }).observe(P, { attributes: true, attributeFilter: ['hidden'] });
  badge(); if (open()) { shown = new Set(); draw(); }
  return { ready: load(), get list() { return list; }, get unread() { return unread().length; } };
}
