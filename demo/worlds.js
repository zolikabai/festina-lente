// Festina Lente demo — the three worlds: Proverbia, Memoria with links to single entries, In Vivo (not part of the component).
(function (root) {
  'use strict';
  const P = root.FLProverbia, M = root.FLMemoria, FL = root.FestinaLente, LANGS = ['en', 'hu', 'ro', 'de'];
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const lines = (n, list) => { for (const s of list) n.append(el('span', s ? '' : 'gap', s), ' '); return n; };
  let api;
  const row = a => a[LANGS.indexOf(api.lang())];

  function arrive(node, focus) { node.scrollIntoView({ block: 'start', behavior: 'instant' }); (focus || node).focus({ preventScroll: true }); }

  // ── Memoria ──
  // Texts and proverbs appear only in their original language. Which ones are listed is a choice of its own ("content"), separate from the page's language.
  const NAMES = { hu: 'inHu', ro: 'inRo', en: 'inEn', de: 'inDe', fr: 'inFr', la: 'inLa', grc: 'inGrc', 'zh-Hant': 'inZh' }, VIEWS = ['hu', 'ro', 'en', 'de', 'all'];
  let view = null, built = {};      // view: opened by a link; holds until the visitor chooses something else
  const content = () => view || api.content() || api.lang();
  const LISTS = { proverbs: () => { const c = content(); return c === 'all' ? P.LANGS.flatMap(l => P.list[l]) : P.list[c]; }, 'memoria-words': () => { const c = content(); return c === 'all' ? M.words : M.words.filter(w => w.lang === c); }, 'memoria-art': () => M.art };
  const STEP = { proverbs: 12, 'memoria-words': 4, 'memoria-art': 12 };
  const byLang = id => id !== 'memoria-art';      // lists that follow the language of the texts
  function viewFor(h) { const v = h.replace(/^(memoria|proverbia)-/, ''), w = M.words.find(x => x.id === h); return VIEWS.includes(v) && v !== h ? v : w ? (VIEWS.includes(w.lang) ? w.lang : 'all') : null; }
  const ext = (href, text) => { const a = el('a', '', text); a.href = href; a.rel = 'external noreferrer'; return a; };
  function tools(it, links) {
    const t = api.t(), box = el('div', 'mem-tools'), b = el('button', 'copy', t.copy), note = el('p', 'copy-note');
    b.type = 'button'; note.setAttribute('role', 'status');
    b.addEventListener('click', async () => {
      const url = root.location.origin + root.location.pathname + '#' + it.id;
      try { await navigator.clipboard.writeText(url); note.textContent = t.copied; } catch (e) { note.textContent = t.copyBy + ' ' + url; }
    });
    box.append(...links, b, note); return box;
  }
  const fold = (title, ...kids) => { const d = el('details'); d.append(el('summary', '', title), ...kids); return d; };
  const begin = (it, cls) => { const li = el('li', 'mem ' + cls); li.id = it.id; li.tabIndex = -1; return li; };
  function renderWord(it) {
    const t = api.t(), li = begin(it, 'word'), f = el('figure'), q = lines(el('blockquote'), it.text), c = el('figcaption', 'credit');
    q.lang = it.lang; q.cite = it.src; if (it.text.length > 1) q.className = 'verse';
    const by = el('span', 'by'), who = el('span', 'who', it.author); who.lang = it.lang; by.append(who);
    if (it.authorNames) by.append(' · ' + row(it.authorNames));
    if (it.dates) by.append(' ', el('span', 'life', it.dates)); c.append(by);
    const work = el('cite', '', it.work), meta = el('span', 'meta', [it.year && api.fmt(t['y' + it.yk], { y: it.year }), t[NAMES[it.lang]]].filter(Boolean).join(' · ')); work.lang = it.lang;
    c.append(work, meta); f.append(q, c); li.append(f);
    const ed = el('span', '', it.edition); if (it.editionLang) ed.lang = it.editionLang;
    const e = el('p', 'fine', t.edition + ': '); e.append(ed);
    li.append(tools(it, [ext(it.about, t.aboutAuthor), ext(it.src, t.original), ...(it.pdf ? [el('span', 'file-note', api.fmt(t.pdfNote, { mb: it.pdf[0], p: it.pdf[1] }))] : [])]), fold(t.details, e, ...(it.yk === 's' ? [el('p', 'fine', t.yearAsStated)] : []), el('p', 'fine', it.at + ' · ' + decodeURI(it.src)), el('p', 'fine', t.pd)));
    return li;
  }
  function renderArt(it) {
    const t = api.t(), li = begin(it, 'art'), f = el('figure'), img = el('img'), base = (document.documentElement.dataset.root || '../') + 'demo/art/' + it.file, c = el('figcaption', 'credit');
    img.width = it.size[0]; img.height = it.size[1]; img.loading = 'lazy'; img.decoding = 'async'; img.alt = row(it.alt);
    img.sizes = '(max-width: 26rem) 90vw, (max-width: 44rem) 45vw, 22rem'; img.srcset = base + '-480.jpg 480w, ' + base + '-960.jpg 960w'; img.src = base + '-480.jpg';
    const name = it.artistNames ? row(it.artistNames) : it.artist;
    c.append(el('cite', '', row(it.title)), el('span', 'meta', (name ? (it.attributed ? api.fmt(t.attributed, { a: name }) : name) : t.unknown) + (row(it.date) ? ' · ' + row(it.date) : '')), el('span', 'meta', 'The Metropolitan Museum of Art'));
    f.append(img, c);
    const rec = el('span', '', it.museum); rec.lang = 'en'; const p = el('p', 'fine', t.recordTitle + ': '); p.append(rec);
    li.append(f, tools(it, [ext('https://www.metmuseum.org/art/collection/search/' + it.met, t.museumPage)]), fold(t.details, p, el('p', 'fine', t.inventory + ': ' + it.acc), el('p', 'fine', t.cc0)));
    return li;
  }
  // where a proverb stands in the book: entry number and page, or the headword of a dictionary and its column
  function place(it) { const c = P.COLLECTIONS[it.lang], who = c.by.split(' '); return (it.lang === 'hu' ? who[0] : who[who.length - 1]) + ' ' + c.year + ' · ' + (it.lang === 'de' ? it.entry + ', Sp. ' + it.page : it.entry ? it.entry + '.' : 'p. ' + it.page); }
  function renderProverb(it) {
    const li = el('li', 'entry proverb'), a = el('a'), q = lines(el('span', 'text'), it.text), s = el('span', 'place', place(it));
    a.href = 'item.html?c=proverbia&id=' + it.id; q.lang = s.lang = it.lang; a.append(q, s); li.append(a); return li;
  }
  // the proverbs come from a provider, as they would from a server: with a short delay, and with a failure when the visitor wants to see one
  const serve = async ({ consumed, limit, signal }) => {
    api.calls.proverbs++;
    await new Promise((ok, no) => { const id = setTimeout(ok, 120); if (signal) signal.addEventListener('abort', () => { clearTimeout(id); no(new Error('aborted')); }); });
    if (api.fail()) throw new Error('simulated failure');
    const all = LISTS.proverbs(); return { items: all.slice(consumed, consumed + limit), total: all.length };
  };
  let world = null, target = null;
  function rebuild(only) {
    for (const id in LISTS) {
      if (only && only !== id) continue;
      const host = document.getElementById(id), old = FL.get(host), same = !byLang(id) || built[id] === content(), shown = old && same ? old.shown : 0;
      if (old) old.destroy();
      host.querySelector('[data-fl-items]').replaceChildren(...(id === 'proverbs' ? [] : LISTS[id]().map(id === 'memoria-art' ? renderArt : renderWord)));
      if (byLang(id)) { built[id] = content(); for (const s of SELECTS()) s.value = view && view !== api.content() && !(view === api.lang() && !api.content()) ? view : api.content(); }
      FL.create(host, Object.assign({ id: byLang(id) ? id + '-' + built[id] : id, step: STEP[id], start: shown || null, modes: 'turtle rabbit scroll', modeButton: false }, id === 'proverbs' ? { provider: serve, render: renderProverb, total: LISTS.proverbs().length } : {}));
    }
    const n = target && document.getElementById(target); if (n) n.classList.add('is-target');
  }
  const SELECTS = () => [$('#content-lang'), $('#proverb-lang')];
  function sync() { for (const id in LISTS) if (byLang(id) && built[id] !== content()) rebuild(id); }
  function texts() {
    $$('[data-collection]').forEach(a => { a.href = '../' + (document.documentElement.dataset.page ? '' : api.lang() + '/') + a.dataset.collection + '/'; });   // complete lists as plain pages, made by tools/build-public.js
    const n = P.LANGS.map(l => P.list[l].length), c = content();
    $('#prov-count').textContent = api.fmt(api.t().provCount, { n: c === 'all' ? P.count() : P.list[c].length, a: P.count(), hu: n[0], ro: n[1], en: n[2], de: n[3] });
  }

  // ── addresses ──  #proverbia · #memoria, both also with -hu, -ro, -en, -de, -all · #in-vivo · #memoria-<entry>; ordinary anchors, so Back and Forward work as usual
  const seen = {}; let moving = false;
  const worldOf = h => (h.startsWith('memoria') ? 'memoria' : h === 'in-vivo' ? 'in-vivo' : 'proverbia');
  // addresses of the fictional collection that stood here before: they lead to the proverbs, which took its place
  const ALIAS = { fabula: 'proverbia', lore: 'proverbia', chronicle: 'proverbia', notes: 'proverbia', sketches: 'proverbia', vicinitas: 'proverbia' };
  const hash = () => { let h; try { h = decodeURIComponent(root.location.hash.slice(1)); } catch (e) { return 'memoria-?'; } return ALIAS[h] || h; };
  const mark = url => root.history.replaceState({ fl: 1, view }, '', url);
  const arriveAtWorlds = () => $('#worlds').scrollIntoView({ block: 'start', behavior: 'instant' });
  function show(next) {
    if (world === next) return false;
    world = next;
    $$('[data-world]').forEach(n => { n.hidden = n.dataset.world !== next; });
    $$('[data-go]').forEach(a => { if (a.dataset.go === next) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    FL.refresh(); return true;
  }
  async function route(first, travelled) {
    let h = hash();
    const changed = show(worldOf(h));
    $('#mem-note').textContent = ''; $$('.is-target').forEach(n => n.classList.remove('is-target')); target = null;
    // after Back or reload of the whole page the browser and the component restore the place
    const again = first && /back_forward|reload/.test((performance.getEntriesByType('navigation')[0] || {}).type);
    const whole = /^(memoria|proverbia)-/.test(h) && VIEWS.includes(h.replace(/^(memoria|proverbia)-/, ''));
    if (viewFor(h)) view = viewFor(h); else if (travelled) view = (root.history.state || {}).view || null;
    sync(); texts(); if (whole) h = h.startsWith('memoria') ? 'memoria-words' : 'proverbs';
    if (/^memoria-/.test(h) && !LISTS[h]) {
      const id = Object.keys(LISTS).find(k => LISTS[k]().some(x => x.id === h));
      if (!id) { $('#mem-note').textContent = api.t().missing; if (!travelled && !again) arriveAtWorlds(); return; }
      const c = FL.get(document.getElementById(id)), i = LISTS[id]().findIndex(x => x.id === h), li = document.getElementById(h);
      if (c.shown <= i) await c.expandTo(i + 1, { quiet: true });
      target = h; li.classList.add('is-target');
      if (!again && !(travelled && !changed)) arrive(li);
      return;
    }
    if (travelled) { if (changed && seen[world] !== undefined) root.scrollTo({ top: seen[world], behavior: 'instant' }); return; }
    if ((first || whole) && !again && h) { const n = document.getElementById(h); if (h === world) arriveAtWorlds(); else if (n) n.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  }
  root.addEventListener('scroll', () => { if (world && !moving) seen[world] = root.scrollY; }, { passive: true });
  root.addEventListener('popstate', e => {
    const travelled = !!(e.state && e.state.fl); moving = true;
    root.requestAnimationFrame(() => route(false, travelled).then(() => { moving = false; if (!travelled) mark(); }));
  });

  root.FLWorlds = {
    setup(a) {
      api = a; view = viewFor(hash()) || (root.history.state || {}).view || null; mark();
      for (const s of SELECTS()) s.addEventListener('change', e => { const v = e.target.value; view = null; target = null; mark(viewFor(hash()) ? '#' + world : undefined); api.setContent(v); sync(); texts(); SELECTS().forEach(x => { x.value = v; }); });
    },
    rebuild: () => rebuild(), sync: () => { sync(); texts(); }, route, texts
  };
})(window);
