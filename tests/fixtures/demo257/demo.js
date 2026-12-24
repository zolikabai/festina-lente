// Festina Lente — demonstration wiring (not part of the component). Synthetic data only, no network.
(function () {
  'use strict';
  const D = window.FLDemoData, FL = window.FestinaLente, FP = window.FestinaPrefs;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

  const T = {
    en: {
      nav: 'Pages', navDemo: 'Demo', navGround: 'Playground', navDocs: 'Docs', navAbout: 'About', preview: 'Early public preview',
      skip: 'Skip to content', tools: 'Page settings', lang: 'Language', tagline: 'Choose your own pace.',
      quote: 'The Internet learned how to scroll infinitely. We wanted to give people back the choice of pace.',
      lenteHow: 'Small, predictable steps of twelve.', festinaHow: 'Doubles what you already see.',
      scrollHow: 'Loads while you scroll, only when you choose it, and pauses so you can reach the end of the page.',
      chronicle: 'Chronicle of quiet places', chronicleNote: 'Synthetic, fictional entries — not historical facts.',
      notes: 'Quiet notes', notesNote: 'A second, independent collection on the same page.',
      sketches: 'Sketchbook', sketchesNote: 'Cards from an asynchronous provider with a simulated delay.',
      columns: 'Columns', colN: '{n} columns', col1: '1 column', fail: 'Simulate a loading failure',
      play: 'Open the playground', code: 'Integration', codeNote: 'Two files, no build step, no dependencies:', codeNote2: 'Or load items on demand:',
      footer: 'Festina lente: make haste slowly. No tracking, no cookies, no external requests.',
      theme: 'Theme: {v}', themeV: { auto: 'as the system', light: 'light', dark: 'dark' }, size: 'Text size: {v}%',
      settings: 'Settings', flags: 'Show language flags', persist: 'Remember settings in this browser',
      storageNote: 'Settings stay in this browser only. Nothing is sent anywhere.',
      allDefault: 'All settings are at their defaults.', resetNote: 'Restores: {list}. Expanded lists and reading positions stay as they are.',
      names: { theme: 'theme', size: 'text size', mode: 'loading mode', flags: 'language flags', columns: 'columns', lang: 'language' }
    },
    hu: {
      nav: 'Oldalak', navDemo: 'Bemutató', navGround: 'Játszótér', navDocs: 'Leírás', navAbout: 'Miért?', preview: 'Korai nyilvános előnézet',
      skip: 'Ugrás a tartalomra', tools: 'Oldalbeállítások', lang: 'Nyelv', tagline: 'Válaszd meg a saját tempódat.',
      quote: 'Az internet megtanult végtelenül görgetni. Mi vissza akartuk adni az embereknek a tempó megválasztását.',
      lenteHow: 'Kicsi, kiszámítható lépések, tizenkettesével.', festinaHow: 'Megduplázza, amit már látsz.',
      scrollHow: 'Görgetés közben tölt, csak ha te választod, és megáll, hogy elérd az oldal alját.',
      chronicle: 'Csendes helyek krónikája', chronicleNote: 'Szintetikus, kitalált bejegyzések — nem történelmi tények.',
      notes: 'Csendes jegyzetek', notesNote: 'Egy második, független gyűjtemény ugyanazon az oldalon.',
      sketches: 'Vázlatfüzet', sketchesNote: 'Kártyák aszinkron adatforrásból, szimulált késleltetéssel.',
      columns: 'Oszlopok', colN: '{n} oszlop', col1: '1 oszlop', fail: 'Betöltési hiba szimulálása',
      play: 'Irány a játszótér', code: 'Beépítés', codeNote: 'Két fájl, fordítási lépés és függőségek nélkül:', codeNote2: 'Vagy töltsd be az elemeket igény szerint:',
      footer: 'Festina lente: siess lassan. Nincs követés, nincs süti, nincs külső kérés.',
      theme: 'Téma: {v}', themeV: { auto: 'a rendszer szerint', light: 'világos', dark: 'sötét' }, size: 'Betűméret: {v}%',
      settings: 'Beállítások', flags: 'Nyelvi zászlók megjelenítése', persist: 'Beállítások megjegyzése ebben a böngészőben',
      storageNote: 'A beállítások csak ebben a böngészőben maradnak. Semmi nem kerül elküldésre.',
      allDefault: 'Minden beállítás az alapértéken van.', resetNote: 'Visszaáll: {list}. A kinyitott listák és az olvasási hely nem változik.',
      names: { theme: 'téma', size: 'betűméret', mode: 'betöltési mód', flags: 'nyelvi zászlók', columns: 'oszlopok', lang: 'nyelv' }
    },
    ro: {
      nav: 'Pagini', navDemo: 'Demo', navGround: 'Loc de joacă', navDocs: 'Ghid', navAbout: 'Despre', preview: 'Previzualizare publică timpurie',
      skip: 'Sari la conținut', tools: 'Setările paginii', lang: 'Limba', tagline: 'Alege-ți propriul ritm.',
      quote: 'Internetul a învățat să deruleze la nesfârșit. Noi am vrut să le dăm oamenilor înapoi alegerea ritmului.',
      lenteHow: 'Pași mici și previzibili, câte doisprezece.', festinaHow: 'Dublează ce vezi deja.',
      scrollHow: 'Încarcă în timp ce derulezi, doar dacă alegi asta, și face pauze ca să ajungi la finalul paginii.',
      chronicle: 'Cronica locurilor liniștite', chronicleNote: 'Înregistrări sintetice, fictive — nu sunt fapte istorice.',
      notes: 'Note liniștite', notesNote: 'O a doua colecție, independentă, pe aceeași pagină.',
      sketches: 'Caiet de schițe', sketchesNote: 'Carduri dintr-o sursă asincronă, cu întârziere simulată.',
      columns: 'Coloane', colN: '{n} coloane', col1: 'o coloană', fail: 'Simulează o eroare de încărcare',
      play: 'Spre locul de joacă', code: 'Integrare', codeNote: 'Două fișiere, fără compilare, fără dependențe:', codeNote2: 'Sau încarcă elementele la cerere:',
      footer: 'Festina lente: grăbește-te încet. Fără urmărire, fără cookie-uri, fără cereri externe.',
      theme: 'Temă: {v}', themeV: { auto: 'după sistem', light: 'luminoasă', dark: 'întunecată' }, size: 'Mărimea textului: {v}%',
      settings: 'Setări', flags: 'Afișează steagurile limbilor', persist: 'Ține minte setările în acest browser',
      storageNote: 'Setările rămân doar în acest browser. Nu se trimite nimic.',
      allDefault: 'Toate setările sunt la valorile implicite.', resetNote: 'Se resetează: {list}. Listele extinse și poziția de citire rămân neschimbate.',
      names: { theme: 'tema', size: 'mărimea textului', mode: 'modul de încărcare', flags: 'steagurile', columns: 'coloanele', lang: 'limba' }
    },
    de: {
      nav: 'Seiten', navDemo: 'Demo', navGround: 'Spielplatz', navDocs: 'Anleitung', navAbout: 'Über', preview: 'Frühe öffentliche Vorschau',
      skip: 'Zum Inhalt springen', tools: 'Seiteneinstellungen', lang: 'Sprache', tagline: 'Wähle dein eigenes Tempo.',
      quote: 'Das Internet hat gelernt, endlos zu scrollen. Wir wollten den Menschen die Wahl des Tempos zurückgeben.',
      lenteHow: 'Kleine, vorhersehbare Schritte zu je zwölf.', festinaHow: 'Verdoppelt, was du schon siehst.',
      scrollHow: 'Lädt beim Scrollen, nur wenn du es wählst, und pausiert, damit du das Seitenende erreichst.',
      chronicle: 'Chronik stiller Orte', chronicleNote: 'Synthetische, erfundene Einträge — keine historischen Tatsachen.',
      notes: 'Stille Notizen', notesNote: 'Eine zweite, unabhängige Sammlung auf derselben Seite.',
      sketches: 'Skizzenbuch', sketchesNote: 'Karten aus einer asynchronen Quelle mit simulierter Verzögerung.',
      columns: 'Spalten', colN: '{n} Spalten', col1: '1 Spalte', fail: 'Ladefehler simulieren',
      play: 'Zum Spielplatz', code: 'Einbindung', codeNote: 'Zwei Dateien, kein Build-Schritt, keine Abhängigkeiten:', codeNote2: 'Oder Einträge bei Bedarf laden:',
      footer: 'Festina lente: Eile mit Weile. Kein Tracking, keine Cookies, keine externen Anfragen.',
      theme: 'Design: {v}', themeV: { auto: 'wie das System', light: 'hell', dark: 'dunkel' }, size: 'Textgröße: {v}%',
      settings: 'Einstellungen', flags: 'Sprachflaggen anzeigen', persist: 'Einstellungen in diesem Browser merken',
      storageNote: 'Einstellungen bleiben nur in diesem Browser. Es wird nichts gesendet.',
      allDefault: 'Alle Einstellungen sind auf Standard.', resetNote: 'Zurückgesetzt wird: {list}. Aufgeklappte Listen und Leseposition bleiben.',
      names: { theme: 'Design', size: 'Textgröße', mode: 'Lademodus', flags: 'Sprachflaggen', columns: 'Spalten', lang: 'Sprache' }
    }
  };
  const LANGS = Object.keys(T);
  const browserLang = () => { for (const l of navigator.languages || [navigator.language || 'en']) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; } return 'en'; };

  const prefs = FP.create({ namespace: 'festina-demo', defaults: { theme: 'auto', size: '100', mode: 'manual', flags: 'on', columns: '3', lang: '' } });
  const lang = () => { const l = prefs.get('lang'); return LANGS.includes(l) ? l : browserLang(); };
  const t = () => T[lang()];
  window.FLDemo = { prefs, T };   // for tests and curious developers

  // ── collections ──
  const calls = window.__flCalls = { chronicle: 0, notes: 0, sketches: 0 };
  const range = (a, b) => { const r = []; for (let i = a; i < b; i++) r.push(i); return r; };
  const wait = (ms, signal) => new Promise((ok, no) => {
    const id = setTimeout(ok, ms);
    if (signal) signal.addEventListener('abort', () => { clearTimeout(id); no(new Error('aborted')); });
  });
  function provider(name, make, delay) {
    return async ({ offset, limit, signal }) => {
      calls[name]++;
      if (delay) await wait(delay, signal);
      if (name === 'sketches' && $('#fail-cb').checked) throw new Error('simulated failure');
      const total = D.totals[name], l = lang();
      return { items: range(offset, Math.min(total, offset + limit)).map(i => make(i, l)), total };
    };
  }
  const link = (c, it) => { const a = document.createElement('a'); a.href = 'item.html?c=' + c + '&i=' + it.index; return a; };
  const render = {
    chronicle(it) {
      const li = document.createElement('li'); li.className = 'entry';
      const a = link('chronicle', it);
      const y = document.createElement('span'); y.className = 'year'; y.textContent = it.year;
      const p = document.createElement('span'); p.className = 'place'; p.textContent = it.place;
      const x = document.createElement('span'); x.className = 'text'; x.textContent = it.text;
      a.append(y, p, x); li.append(a); return li;
    },
    notes(it) {
      const li = document.createElement('li'); li.className = 'note-card';
      const a = link('notes', it);
      const h = document.createElement('span'); h.className = 'note-title'; h.textContent = it.title;
      const x = document.createElement('span'); x.className = 'text'; x.textContent = it.text;
      a.append(h, x); li.append(a); return li;
    },
    sketches(it) {
      const li = document.createElement('li'); li.className = 'sketch';
      const a = link('sketches', it);
      a.insertAdjacentHTML('beforeend', sketchSVG(it));
      const c = document.createElement('span'); c.className = 'caption'; c.textContent = it.title;
      a.append(c); li.append(a); return li;
    }
  };
  function sketchSVG(it) {
    const s = it.shapes.map(k => `<circle cx="${k.x}" cy="${k.y}" r="${k.r}" fill="hsl(${k.h} 45% 55%)" fill-opacity="${k.o}"/>`).join('');
    return `<svg viewBox="0 0 100 75" role="img" aria-hidden="true" focusable="false"><rect width="100" height="75" fill="hsl(${it.hue} 30% 88%)"/>${s}</svg>`;
  }
  const makers = { chronicle: D.chronicle, notes: D.note, sketches: D.sketch };
  const delays = { chronicle: 0, notes: 120, sketches: 450 };
  function build(name, start) {
    const host = document.getElementById(name);
    $('[data-fl-items]', host).replaceChildren();
    return FL.create(host, { id: name, total: D.totals[name], provider: provider(name, makers[name], delays[name]), render: render[name], start: start || null });
  }

  // ── preferences → page ──
  function applyTexts() {
    const L = t(), M = FL.messages[lang()] || FL.messages.en;
    document.documentElement.lang = lang(); document.title = 'Festina Lente — ' + L.tagline;
    $$('[data-t]').forEach(n => { if (L[n.dataset.t]) n.textContent = L[n.dataset.t]; });
    $$('[data-t-label]').forEach(n => n.setAttribute('aria-label', L[n.dataset.tLabel]));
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
    applyTexts();
    if (lastLang !== null && lastLang !== lang()) {
      // content is generated per language: rebuild each list with the same number of displayed items
      for (const name of Object.keys(makers)) { const c = FL.get(document.getElementById(name)); const shown = c ? c.shown : 0; if (c) c.destroy(); build(name, shown); }
    } else FL.refresh();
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
  $$('.lang').forEach(b => b.addEventListener('click', () => prefs.set('lang', b.dataset.lang === browserLang() ? '' : b.dataset.lang)));
  $('#theme-btn').addEventListener('click', () => { const o = ['auto', 'light', 'dark']; prefs.set('theme', o[(o.indexOf(prefs.get('theme')) + 1) % 3]); });
  $('#size-btn').addEventListener('click', () => { const o = ['100', '115', '130']; prefs.set('size', o[(o.indexOf(prefs.get('size')) + 1) % 3]); });
  $$('.mode').forEach(b => b.addEventListener('click', () => prefs.set('mode', b.dataset.mode)));
  $('#flags-cb').addEventListener('change', e => prefs.set('flags', e.target.checked ? 'on' : 'off'));
  $('#persist-cb').addEventListener('change', e => prefs.setPersistence(e.target.checked));
  const sBtn = $('#settings-btn'), sPanel = $('#settings-panel');
  const panel = open => { sPanel.hidden = !open; sBtn.setAttribute('aria-expanded', String(open)); };
  sBtn.addEventListener('click', () => panel(sPanel.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sPanel.hidden) { panel(false); sBtn.focus(); } });
  document.addEventListener('click', e => { if (!sPanel.hidden && !e.target.closest('.settings')) panel(false); });
  $('#fail-cb').addEventListener('change', () => { /* takes effect on the next request; Retry uses it */ });
  // the mode chosen in a collection's own UI (none here) or elsewhere stays in sync with the header
  document.addEventListener('festina-lente:mode', e => { if (prefs.get('mode') !== e.detail.mode) prefs.set('mode', e.detail.mode); });

  prefs.on(apply);
  FP.bindReset(prefs, $('#reset-btn'), { labels: k => t().names[k], describe: names => fmt(t().resetNote, { list: names.join(', ') }), focusAfter: () => sBtn });
  FL.setMode(prefs.get('mode'));
  for (const name of Object.keys(makers)) build(name);
  apply();
  FestinaHeader.attach($('#masthead'));
})();
