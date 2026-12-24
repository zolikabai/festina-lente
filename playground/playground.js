// Festina Lente playground — wiring (not part of the component). Settings live in the address (#…), nowhere else.
(function () {
  'use strict';
  const { $, $$, t, nf, fmt, lang, start } = window.FLSite, FL = window.FestinaLente, H = window.FLHosts, X = window.FLExport;

  // ── settings: one table drives the form, the address and the defaults ──
  // how: 'css' only restyles · 'keep' re-creates the list with the same items displayed · 'restart' begins again
  const px = v => (v < 0 ? t().asTheme : v + ' px');
  const FIELDS = {
    env: { def: 'gallery', of: H.names, how: 'restart' },
    theme: { group: 'look', def: 'classic', of: ['native', 'classic', 'editorial', 'modern', 'playful', 'contrast'], how: 'css' },
    icons: { group: 'look', def: 'colour', of: ['colour', 'mono', 'none'], how: 'css' },
    ownAccent: { group: 'look', def: false, how: 'css' },
    accent: { group: 'look', def: '#9b2c3a', colour: true, how: 'css' },
    host: { group: 'look', def: false, how: 'keep', hint: 'hostHint' },
    shape: { group: 'shape', of: ['asTheme', 'square', 'soft', 'round'], virtual: true },
    radius: { group: 'shape', def: -1, min: -1, max: 32, show: px, how: 'css' },
    gap: { group: 'shape', def: -1, min: -1, max: 32, show: px, how: 'css' },
    progress: { group: 'shape', def: true, how: 'keep' },
    thick: { group: 'shape', def: -1, min: -1, max: 16, show: px, how: 'css' },
    // the three ways to see more; what is off is neither built nor written into the code. `when`: a setting that would do nothing is not offered
    preset: { group: 'pace', of: ['preTwo', 'preAll'], virtual: true },
    turtle: { group: 'pace', def: true, how: 'restart' },
    rabbit: { group: 'pace', def: true, how: 'restart' },
    scroll: { group: 'pace', def: false, hint: 'waysHint', how: 'restart' },
    step: { group: 'pace', def: 12, min: 1, max: 60, how: 'restart', when: c => c.turtle || c.scroll },
    initial: { group: 'pace', def: 0, min: 0, max: 60, show: v => (v ? nf(v) : t().asStep), how: 'restart' },
    max: { group: 'pace', def: 0, min: 0, max: 200, by: 5, show: v => (v ? nf(v) : t().noLimit), how: 'restart', when: c => c.rabbit },
    pause: { group: 'pace', def: 4, min: 0, max: 10, show: v => (v ? fmt(t().batches, { n: v }) : t().never), hint: 'pauseHint', how: 'restart', when: c => c.scroll },
    collapse: { group: 'pace', def: true, how: 'keep' },
    restore: { group: 'pace', def: true, how: 'keep' },
    mode: { group: 'stage', def: 'manual', of: ['manual', 'auto'], hint: 'modeHint', how: 'mode', when: c => c.scroll },
    scheme: { group: 'stage', def: 'light', of: ['light', 'dark'], label: { light: 'sLight', dark: 'sDark' }, how: 'css' },
    total: { group: 'stage', def: 120, min: 0, max: 600, by: 1, how: 'restart' },
    width: { group: 'stage', def: 'full', of: ['full', 'tablet', 'phone'], how: 'css' },
    source: { group: 'export', def: 'html', of: ['html', 'js'], how: 'restart' },
    header: { group: 'export', def: false, how: 'code', label: 'withHeader' },
    play: { group: 'export', def: false, how: 'code', label: 'withPlay' }
  };
  const KEYS = Object.keys(FIELDS).filter(k => !FIELDS[k].virtual);
  const SHAPES = { asTheme: -1, square: 0, soft: 8, round: 32 };
  const PRESETS = { preTwo: { turtle: true, rabbit: true, scroll: false }, preAll: { turtle: true, rabbit: true, scroll: true } };
  const WAYS = ['turtle', 'rabbit', 'scroll'];
  const defaults = () => { const o = {}; KEYS.forEach(k => { o[k] = FIELDS[k].def; }); return o; };
  function clean(k, v) {       // the address can hold anything: accept only values within each setting's range
    const f = FIELDS[k];
    if (f.of) return f.of.includes(v) ? v : f.def;
    if (f.colour) return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : f.def;
    if (typeof f.def === 'boolean') return v === true || v === '1' ? true : v === false || v === '0' ? false : f.def;
    const n = v === '' ? NaN : Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(f.min, Math.min(f.max, n)) : f.def;
  }
  function settle(o) {         // one way at least has to stay, and without the scroll there is nothing automatic
    if (!WAYS.some(k => o[k])) Object.assign(o, PRESETS.preTwo);
    if (!o.scroll) o.mode = 'manual';
    return o;
  }
  const isSettings = () => location.hash.includes('=');
  function readHash() {
    const o = defaults(); if (!isSettings()) return o;
    const p = new URLSearchParams(location.hash.slice(1));
    KEYS.forEach(k => { if (p.has(k)) o[k] = clean(k, p.get(k)); });
    return settle(o);
  }
  function hash() {
    const p = new URLSearchParams();
    KEYS.forEach(k => { if (cfg[k] !== FIELDS[k].def) p.set(k, cfg[k] === true ? '1' : cfg[k] === false ? '0' : cfg[k]); });
    return String(p);
  }

  let cfg = readHash(), lists = [], kind = 'html', timer = 0, pending = null, lastLang = '';
  const changed = () => KEYS.some(k => cfg[k] !== FIELDS[k].def);

  // ── the live preview: real collections in an invented website ──
  const count = l => (l.kind === 'notes' ? Math.ceil(cfg.total / 3) : cfg.total);
  function build(keep) {
    const shown = keep ? lists.map(l => l.c.shown) : [];
    lists.forEach(l => l.c.destroy());
    const frame = $('#frame'), h = frame.offsetHeight;
    frame.style.minHeight = keep ? h + 'px' : '';                       // no jump while the list is exchanged
    lists = H.build(cfg.env, frame, lang());
    lists.forEach((l, i) => {
      const n = count(l), item = j => H.item(l.kind, j, lang());
      if (cfg.source === 'html') l.list.append(...Array.from({ length: n }, (_, j) => item(j)));
      // the preview runs on the very options the code is written from; only the stage's own things are added
      const o = Object.assign(X.options(cfg), { id: 'sample-' + l.kind, start: keep ? shown[i] : null, sharedMode: false, mode: cfg.mode }, cfg.host ? { buttonClass: 'site-button' } : {});
      if (cfg.source === 'js') Object.assign(o, { total: n, render: x => item(x.id), provider: async q => ({ total: n, items: Array.from({ length: Math.max(0, Math.min(q.limit, n - q.offset)) }, (_, j) => ({ id: q.offset + j })) }) });
      l.c = FL.create(l.el, o);
    });
    window.FLPlayground = { lists: lists.map(l => l.c), config: () => Object.assign({}, cfg) };   // for tests and curious developers
    Promise.all(lists.map(l => l.c.ready)).then(() => { frame.style.minHeight = ''; });
    restyle();
  }
  function restyle() {
    const v = X.vars(cfg);
    lists.forEach(l => {
      l.el.dataset.flTheme = cfg.theme; l.el.dataset.flIcons = cfg.icons;
      ['--fl-accent', '--fl-accent-ink', '--fl-radius', '--fl-gap', '--fl-meter-height'].forEach(k => { if (v[k]) l.el.style.setProperty(k, v[k]); else l.el.style.removeProperty(k); });
    });
    const f = $('#frame'); f.dataset.flScheme = cfg.scheme; f.dataset.width = cfg.width;
  }
  let noteTimer = 0;
  function note(sel, text) { const n = $(sel); n.textContent = text; clearTimeout(noteTimer); noteTimer = setTimeout(() => { n.textContent = ''; }, 6000); }

  function set(patch, sliding) {
    const old = cfg; cfg = Object.assign({}, cfg);
    for (const k in patch) if (KEYS.includes(k)) cfg[k] = clean(k, patch[k]);
    settle(cfg);
    const how = new Set(KEYS.filter(k => cfg[k] !== old[k]).map(k => FIELDS[k].how));
    if (!how.size) return;
    const h = hash(); history.replaceState(history.state, '', h ? '#' + h : location.pathname + location.search);
    sync(); code();
    if (how.has('restart')) pending = 'restart'; else if (how.has('keep') && !pending) pending = 'keep';
    if (how.has('css') || how.has('mode')) { restyle(); if (how.has('mode')) lists.forEach(l => l.c.setMode(cfg.mode)); }
    if (!pending) return;
    const again = cfg.env === old.env;
    clearTimeout(timer);
    const run = () => { const keep = pending === 'keep'; pending = null; build(keep); if (!keep) { if (again) note('#stage-note', t().restarted); const s = $('#preview'); if (s.getBoundingClientRect().top < 0) s.scrollIntoView({ block: 'start', behavior: 'instant' }); } };
    if (sliding) timer = setTimeout(run, 160); else run();
  }

  // ── form ──
  const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };
  const wide = () => matchMedia('(min-width: 62rem)').matches;
  function control(k) {
    const f = FIELDS[k], id = 'f-' + k, name = typeof f.label === 'string' ? f.label : k;
    let w;
    if (f.of) {
      w = el('fieldset', 'pg-choice'); const l = el('legend'), seg = el('div', 'seg'); l.dataset.t = name;
      f.of.forEach(v => {
        const b = el('button'); b.type = 'button'; b.dataset.field = k; b.dataset.value = v; b.dataset.t = f.label && f.label[v] || v;
        b.addEventListener('click', () => set(k === 'preset' ? PRESETS[v] : f.virtual ? { radius: SHAPES[v] } : { [k]: v })); seg.append(b);
      });
      w.append(l, seg);
    } else if (typeof f.def === 'boolean' || f.colour) {
      w = el('label', 'check'); const i = el('input'), l = el('span'); i.id = id; l.dataset.t = name;
      i.type = f.colour ? 'color' : 'checkbox';
      i.addEventListener(f.colour ? 'input' : 'change', () => set(f.colour ? { ownAccent: true, accent: i.value } : { [k]: i.checked })); w.append(i, l);
    } else {
      w = el('div', 'pg-field'); const l = el('label'), o = el('output'), i = el('input');
      i.type = 'range'; i.id = l.htmlFor = id; o.htmlFor = id; l.dataset.t = name; i.min = f.min; i.max = f.max; i.step = f.by || 1;
      i.addEventListener('input', () => set({ [k]: +i.value }, true)); w.append(l, o, i);
    }
    if (!f.hint) return keepFor(k, [w]);
    const p = el('p', 'pg-hint'); p.dataset.t = f.hint; p.id = id + '-hint';
    const c = $('input', w) || w; c.setAttribute('aria-describedby', p.id);
    return keepFor(k, [w, p]);
  }
  const nodesOf = {}, keepFor = (k, list) => (nodesOf[k] = list);
  function form() {
    const panel = $('#settings');
    ['look', 'shape', 'pace', 'stage'].forEach(g => {
      const d = el('details'), s = el('summary'), box = el('div', 'pg-fields');
      s.dataset.t = 'g_' + g; d.append(s, box); d.open = g === 'look' || (g === 'pace' && wide());
      Object.keys(FIELDS).filter(k => FIELDS[k].group === g).forEach(k => box.append(...control(k)));
      panel.append(d);
    });
    const r = el('button', 'pg-btn'); r.type = 'button'; r.id = 'reset'; r.dataset.t = 'reset';
    r.addEventListener('click', () => { set(defaults()); note('#stage-note', t().resetDone); $('summary', panel).focus({ preventScroll: true }); });
    panel.append(r); panel.addEventListener('submit', e => e.preventDefault());
    H.names.forEach(v => { const b = el('button'); b.type = 'button'; b.dataset.field = 'env'; b.dataset.value = v; b.dataset.t = v; b.addEventListener('click', () => set({ env: v })); $('#envs').append(b); });
    ['source', 'header', 'play'].forEach(k => $('#export-options').append(...control(k)));
  }
  function sync() {
    KEYS.forEach(k => {
      const f = FIELDS[k], v = cfg[k];
      if (f.when) nodesOf[k].forEach(n => { n.hidden = !f.when(cfg); });
      if (WAYS.includes(k)) $('#f-' + k).disabled = v && WAYS.filter(x => cfg[x]).length === 1;   // the last way stays
      if (f.of) { $$('[data-field="' + k + '"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === v))); return; }
      const i = $('#f-' + k);
      if (typeof f.def === 'boolean') { i.checked = v; return; }
      i.value = v; if (f.colour) return;
      const text = f.show ? f.show(v) : nf(v);
      i.setAttribute('aria-valuetext', text); $('output', i.parentNode).textContent = text;
    });
    $$('[data-field="shape"]').forEach(b => b.setAttribute('aria-pressed', String(SHAPES[b.dataset.value] === cfg.radius)));
    $$('[data-field="preset"]').forEach(b => b.setAttribute('aria-pressed', String(WAYS.every(k => PRESETS[b.dataset.value][k] === cfg[k]))));
    $('#reset').hidden = !changed();
  }

  // ── code ──
  function code() {
    const L = t(), text = X[kind](cfg);
    $('#code').textContent = text || (kind === 'css' ? '/* ' + L.noCss + ' */' : '// ' + L.noJs);
    $('#code-note').textContent = kind === 'config' ? L.confNote : kind === 'html' ? fmt(L.needs, { list: X.files(cfg).map(f => f[0]).join(', ') }) : '';
    $$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
  }
  async function copy(text, node) {
    try { await navigator.clipboard.writeText(text); note('#copied', t().copied); }
    catch (e) {                                       // no clipboard here: select the text, so that Ctrl+C or a long press works
      if (node.textContent !== text) { node.textContent = text; }
      const r = document.createRange(); r.selectNodeContents(node); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      note('#copied', t().copyFailed);
    }
  }
  async function download() {
    try {
      const url = URL.createObjectURL(new Blob([await X.standalone(cfg, (document.documentElement.dataset.root || '../') + 'src/', lang())], { type: 'text/html' }));
      const a = el('a'); a.href = url; a.download = 'festina-lente-example.html'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000); note('#copied', t().downloaded);
    } catch (e) { note('#copied', t().downloadFailed); }
  }

  // ── the rabbit hole ──
  // a game returns the preview to loading by hand; the setting follows the real state
  // the scroll button inside the preview and the setting beside it always agree
  document.addEventListener('festina-lente:mode', e => { if (cfg.scroll && lists.some(l => l.el === e.target)) set({ mode: e.detail.mode }); });
  document.addEventListener('festina-play:end', () => { if (cfg.mode !== 'manual') set({ mode: 'manual' }); });
  ['rabbit', 'turtle'].forEach(g => $('#play-' + g).addEventListener('click', e => window.FestinaPlay.open(g, { opener: e.currentTarget, scheme: document.documentElement.dataset.theme === 'auto' ? 'auto' : document.documentElement.dataset.theme })));
  window.FestinaPlay.attach({ frequency: 'occasional', every: 60000, optedIn: () => $('#invite').checked });

  form();
  $$('[data-kind]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; code(); }));
  $('#copy-code').addEventListener('click', () => copy($('#code').textContent, $('#code')));
  $('#copy-link').addEventListener('click', () => { const h = hash(); copy(location.href.split('#')[0] + (h ? '#' + h : ''), $('#code')); });
  if ($('#download')) $('#download').addEventListener('click', download);   // only where a page has such a button
  window.addEventListener('hashchange', () => { if (isSettings()) set(readHash()); });   // an in-page link is not a settings change
  start(() => {
    document.title = 'Festina Lente — ' + t().groundTitle;
    sync(); code();
    if (lastLang !== lang()) { build(!!lastLang); lastLang = lang(); }
  });
  if (location.hash && !isSettings()) { const n = document.getElementById(location.hash.slice(1)); if (n) n.scrollIntoView(); }
})();
