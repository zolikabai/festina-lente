// Festina Lente — demonstration wiring (not part of the component). No network beyond this website's own files.
(function () {
  'use strict';
  const W = window.FLWorlds, FL = window.FestinaLente, FP = window.FestinaPrefs;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

  const T = window.FLDemoText;
  const LANGS = Object.keys(T);
  const browserLang = () => { for (const l of navigator.languages || [navigator.language || 'en']) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; } return 'en'; };

  const prefs = FP.create({ namespace: 'festina-demo', defaults: { theme: 'auto', size: '100', mode: 'manual', flags: 'on', columns: '3', lang: '', content: '' },
    values: { theme: ['auto', 'light', 'dark'], flags: ['on', 'off'], lang: ['', ...LANGS], size: ['100', '115', '130'], mode: ['manual', 'auto'], columns: ['1', '2', '3', '4'], content: ['', ...LANGS, 'all'] } });
  let page = document.documentElement.dataset.page || '';   // a language in the address (/hu/demo/) comes before every other choice
  const lang = () => { const l = page || prefs.get('lang'); return LANGS.includes(l) ? l : browserLang(); };
  for (const l in T) Object.assign(T[l], window.FLWorldsText[l]);
  const t = () => T[lang()];
  window.FLDemo = { prefs, T };   // for tests and curious developers

  // ── collections ──  (built in worlds.js; the demo offers all three modes, with one switch for the whole page in its header)
  const calls = window.__flCalls = { proverbs: 0 };
  W.setup({ t, lang, fmt, content: () => prefs.get('content'), setContent: v => prefs.set('content', v), calls, fail: () => $('#fail-cb').checked });

  // ── preferences → page ──
  function applyTexts() {
    const L = t(), M = FL.messages[lang()] || FL.messages.en;
    document.documentElement.lang = lang(); document.title = 'Festina Lente — ' + L.demoTitle;
    $$('[data-t]').forEach(n => { if (L[n.dataset.t]) n.textContent = L[n.dataset.t]; });
    $$('[data-t-label]').forEach(n => n.setAttribute('aria-label', L[n.dataset.tLabel]));
    $$('[data-own]').forEach(n => { const [a, b] = n.dataset.own.split('|'), ro = lang() === 'ro'; n.textContent = ro ? b : a; n.lang = ro ? 'ro' : 'hu'; });
    W.texts();
    $$('.lang').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang())));
    const th = prefs.get('theme');
    $('#theme-btn').setAttribute('aria-label', fmt(L.theme, { v: L.themeV[th] }));
    $('#theme-pict').textContent = th === 'light' ? '☀' : th === 'dark' ? '☾' : '◐';
    $('#size-btn').setAttribute('aria-label', fmt(L.size, { v: prefs.get('size') }));
    $('#settings-btn').setAttribute('aria-label', L.settings);
    $('#mode-group').setAttribute('aria-label', M.mode);
    $$('.mode').forEach(b => { b.setAttribute('aria-label', b.dataset.mode === 'auto' ? M.auto : M.manual); b.title = b.getAttribute('aria-label'); });
    $('#reset-btn').setAttribute('aria-label', M.reset); $('#reset-btn').title = M.reset;
    $$('.columns').forEach(g => $$('button', g).forEach(b => b.setAttribute('aria-label', b.dataset.cols === '1' ? L.col1 : fmt(L.colN, { n: b.dataset.cols }))));
    $$('.tools .tool[aria-label]').forEach(b => { if (!b.title) b.title = b.getAttribute('aria-label'); });
    $('#theme-btn').title = $('#theme-btn').getAttribute('aria-label'); $('#size-btn').title = $('#size-btn').getAttribute('aria-label');
    $('#settings-btn').title = L.settings;
    const ch = prefs.changed();
    $('#settings-default').textContent = ch.length ? fmt(L.resetNote, { list: ch.map(k => L.names[k]).join(', ') }) : L.allDefault;
  }
  let lastLang = null;
  function apply() {
    const root = document.documentElement;
    root.dataset.theme = prefs.get('theme');
    root.style.fontSize = (+prefs.get('size') || 100) + '%';
    root.dataset.flags = prefs.get('flags');
    $('#flags-cb').checked = prefs.get('flags') === 'on';
    $('#persist-cb').checked = prefs.persistent;
    const cols = prefs.get('columns');
    $$('.grid').forEach(g => { g.dataset.cols = cols; });
    $$('.columns button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cols === cols)));
    const mode = prefs.get('mode');
    $$('.mode').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    if (FL.getMode() !== mode) FL.setMode(mode);
    // the place is taken before any text changes its length
    const place = lastLang !== null && lastLang !== lang() && FL.instances().map(c => ({ el: c.el, at: c.snapshot() })).find(x => x.at.anchor);
    applyTexts();
    if (lastLang !== null && lastLang !== lang()) {
      // the entries carry translated notes: rebuild each list with the same number of displayed items, and return to the item being read
      W.rebuild(); W.texts();
      if (place) FL.get(place.el).restore(place.at);
    } else { W.sync(); FL.refresh(); }
    lastLang = lang();
  }

  // ── controls ──
  $$('.columns').forEach(g => {
    for (const n of ['1', '2', '3', '4']) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tool col'; b.dataset.cols = n;
      b.innerHTML = '<span class="bars" aria-hidden="true">' + '<i></i>'.repeat(+n) + '</span>';
      b.addEventListener('click', () => prefs.set('columns', n));
      g.append(b);
    }
  });
  $$('.lang').forEach(b => b.addEventListener('click', () => {
    const to = b.dataset.lang;
    if (page && to !== page) { history.replaceState(history.state, '', location.pathname.replace('/' + page + '/', '/' + to + '/') + location.search + location.hash); page = document.documentElement.dataset.page = to; }
    const before = prefs.get('lang'); prefs.set('lang', to === browserLang() ? '' : to); if (before === prefs.get('lang')) apply();
  }));
  $('#theme-btn').addEventListener('click', () => { const o = ['auto', 'light', 'dark']; prefs.set('theme', o[(o.indexOf(prefs.get('theme')) + 1) % 3]); });
  $('#size-btn').addEventListener('click', () => { const o = ['100', '115', '130']; prefs.set('size', o[(o.indexOf(prefs.get('size')) + 1) % 3]); });
  $$('.mode').forEach(b => b.addEventListener('click', () => prefs.set('mode', b.dataset.mode)));
  $('#flags-cb').addEventListener('change', e => prefs.set('flags', e.target.checked ? 'on' : 'off'));
  window.addEventListener('pageshow', e => { if (e.persisted) prefs.reload(); });
  $('#persist-cb').addEventListener('change', e => prefs.setPersistence(e.target.checked));
  const sBtn = $('#settings-btn'), sPanel = $('#settings-panel');
  const panel = open => { sPanel.hidden = !open; sBtn.setAttribute('aria-expanded', String(open)); };
  sBtn.addEventListener('click', () => panel(sPanel.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sPanel.hidden) { panel(false); sBtn.focus(); } });
  document.addEventListener('click', e => { if (!sPanel.hidden && !e.target.closest('.settings')) panel(false); });
  // the mode chosen in a collection's own UI (none here) or elsewhere stays in sync with the header
  document.addEventListener('festina-lente:mode', e => { if (prefs.get('mode') !== e.detail.mode) prefs.set('mode', e.detail.mode); });

  prefs.on(apply);
  FP.bindReset(prefs, $('#reset-btn'), { labels: k => t().names[k], describe: names => fmt(t().resetNote, { list: names.join(', ') }), focusAfter: () => sBtn });
  FL.setMode(prefs.get('mode'));
  W.rebuild();
  apply();
  FestinaHeader.attach($('#masthead'));
  W.route(true);
})();
