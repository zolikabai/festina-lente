// Festina Lente site — language and page theme, shared by the landing page and the playground (not part of the component).
(function (root) {
  'use strict';
  const T = root.FLSiteText, LANGS = Object.keys(T), listeners = [];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const browserLang = () => { for (const l of navigator.languages || []) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; } return 'en'; };
  const prefs = root.FestinaPrefs.create({ namespace: 'festina-demo', defaults: { theme: 'auto', lang: '', flags: 'on' }, values: { theme: ['auto', 'light', 'dark'], flags: ['on', 'off'], lang: ['', ...LANGS] } });   // shared with the demo page
  let page = document.documentElement.dataset.page || '';   // /en/, /hu/, /ro/, /de/: always in that language, whatever the browser or an earlier choice says
  const lang = () => page || (LANGS.includes(prefs.get('lang')) ? prefs.get('lang') : browserLang());
  const t = () => T[lang()];
  function texts() {
    const L = t(), th = prefs.get('theme'), html = document.documentElement;
    html.lang = lang(); html.dataset.theme = th; html.dataset.flags = prefs.get('flags');
    $$('[data-t]').forEach(n => { n.textContent = L[n.dataset.t]; });
    $$('[data-own]').forEach(n => { const [a, b] = n.dataset.own.split('|'), ro = lang() === 'ro'; n.textContent = ro ? b : a; n.lang = ro ? 'ro' : 'hu'; });   // a father's words, as he says them
    $$('[data-t-label]').forEach(n => n.setAttribute('aria-label', L[n.dataset.tLabel]));
    $$('.lang').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang())));
    const n = fmt(L.theme_, { v: L[th === 'light' || th === 'dark' ? th : 'auto_'] }), b = $('#theme-btn');
    b.setAttribute('aria-label', n); b.title = n;
    $('#theme-pict').textContent = th === 'light' ? '☀' : th === 'dark' ? '☾' : '◐';
    if (document.body.dataset.title) document.title = 'Festina Lente — ' + L[document.body.dataset.title];
    listeners.forEach(f => f());
  }
  // the same page in another language lies at the same depth: the address changes, the reader stays where they are. Collections differ in content: they are opened.
  function go(to) {
    const html = document.documentElement, url = location.pathname.replace('/' + page + '/', '/' + to + '/') + location.search;
    if (html.dataset.switch === 'open') { location.href = url; return; }
    page = html.dataset.page = to; history.replaceState(history.state, '', url + location.hash);
  }
  $$('.lang').forEach(b => b.addEventListener('click', () => {
    const to = b.dataset.lang; if (page && to !== page) go(to);
    prefs.set('lang', to === browserLang() ? '' : to); texts();
  }));
  $('#theme-btn').addEventListener('click', () => { const o = ['auto', 'light', 'dark']; prefs.set('theme', o[(o.indexOf(prefs.get('theme')) + 1) % 3]); });
  prefs.on(texts);
  root.addEventListener('pageshow', e => { if (e.persisted) prefs.reload(); });   // brought back by the browser as it was: follow changes made meanwhile
  root.FLSite = { t, lang, fmt, $, $$, nf: n => new Intl.NumberFormat(lang()).format(n), start(fn) { listeners.push(fn); texts(); } };
})(window);
