/*! Festina Play v0.1.0 — an optional, voluntary companion to Festina Lente: Catch the rabbit · Wait for the turtle.
 *  Nothing starts by itself. No score, no countdown, no storage except one "already invited" mark per browser session.
 *  MIT License. Copyright (c) 2026 Zoltán Kabai. https://festina-lente.kabai.name/ */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FestinaPlay = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  const MESSAGES = {
    en: {
      rabbitTitle: 'Catch the rabbit', turtleTitle: 'Wait for the turtle', skip: 'Skip', start: 'Start', back: 'Back to reading',
      rabbitIntro: 'Tap the rabbit twice, or use the button below. You can leave whenever you like.', turtleIntro: 'A rabbit will appear. Do nothing for about three seconds. You can leave whenever you like.',
      rabbit: 'Rabbit', catchIt: 'Catch the rabbit', catch1: 'There it is. Catch it.', catch2: 'It hopped away. Once more.', caught: 'The turtle is here. Who was controlling whom?',
      wait: 'Just wait a moment.', waited: 'Sometimes it is enough to stop.',
      invite: 'You are reading slowly again. Would you like to catch the rabbit?', yes: 'Yes, let me', no: 'No, thank you'
    },
    hu: {
      rabbitTitle: 'Kapd el a nyulat', turtleTitle: 'Várd meg a teknőst', skip: 'Kihagyom', start: 'Kezdés', back: 'Vissza az olvasáshoz',
      rabbitIntro: 'Koppints kétszer a nyúlra, vagy használd a lenti gombot. Bármikor kiléphetsz.', turtleIntro: 'Megjelenik egy nyúl. Körülbelül három másodpercig ne csinálj semmit. Bármikor kiléphetsz.',
      rabbit: 'Nyúl', catchIt: 'Elkapom a nyulat', catch1: 'Ott van. Kapd el!', catch2: 'Elugrott. Még egyszer!', caught: 'Megjött a teknős. Ki irányított kit?',
      wait: 'Csak várj egy kicsit.', waited: 'Néha elég megállni.',
      invite: 'Újra lassan olvasol. Elkapnád a nyulat?', yes: 'Igen, szeretném', no: 'Köszönöm, nem'
    },
    ro: {
      rabbitTitle: 'Prinde iepurele', turtleTitle: 'Așteaptă țestoasa', skip: 'Sari peste', start: 'Începe', back: 'Înapoi la citit',
      rabbitIntro: 'Atinge iepurele de două ori sau folosește butonul de mai jos. Poți ieși oricând.', turtleIntro: 'Va apărea un iepure. Nu face nimic timp de vreo trei secunde. Poți ieși oricând.',
      rabbit: 'Iepure', catchIt: 'Prind iepurele', catch1: 'Iată-l. Prinde-l!', catch2: 'A sărit mai departe. Încă o dată!', caught: 'A sosit țestoasa. Cine pe cine a condus?',
      wait: 'Așteaptă doar o clipă.', waited: 'Uneori e suficient să te oprești.',
      invite: 'Citești din nou încet. Vrei să prinzi iepurele?', yes: 'Da, vreau', no: 'Nu, mulțumesc'
    },
    de: {
      rabbitTitle: 'Fang den Hasen', turtleTitle: 'Warte auf die Schildkröte', skip: 'Überspringen', start: 'Beginnen', back: 'Zurück zum Lesen',
      rabbitIntro: 'Tippe zweimal auf den Hasen oder nutze den Knopf unten. Du kannst jederzeit gehen.', turtleIntro: 'Ein Hase erscheint. Tu etwa drei Sekunden lang nichts. Du kannst jederzeit gehen.',
      rabbit: 'Hase', catchIt: 'Den Hasen fangen', catch1: 'Da ist er. Fang ihn!', catch2: 'Er ist weggehüpft. Noch einmal!', caught: 'Die Schildkröte ist da. Wer hat hier wen gelenkt?',
      wait: 'Warte einfach einen Moment.', waited: 'Manchmal genügt es, innezuhalten.',
      invite: 'Du liest wieder langsam. Möchtest du den Hasen fangen?', yes: 'Ja, gern', no: 'Nein, danke'
    }
  };
  const RABBIT = '<svg viewBox="0 0 48 52" aria-hidden="true" focusable="false"><path d="M27 20Q20 4 24 1q5 0 8 17zM33 19Q32 2 37 1q5 3 1 18z" fill="#d9c7b0"/><path d="M28 17q-4-10-3-13 3 3 5 12zM35 17q0-10 2-13 2 4 0 12z" fill="#d9a79a"/><circle cx="7" cy="40" r="5" fill="#fff" stroke="#cbb698"/><path d="M8 48Q4 30 20 27q8-2 12 4 5 8 2 17z" fill="#bfa88a"/><path d="M14 50q0-11 9-11 8 1 8 11zM31 38h5l3 12h-8z" fill="#d9c7b0"/><ellipse cx="34" cy="24" rx="9.5" ry="8" fill="#d9c7b0"/><circle cx="37" cy="22.5" r="1.4" fill="#2b2620"/><path d="M42.5 25l2 .3-1.3 1.5z" fill="#b5675c"/><path d="M26 30q7 5 13 1l1 3q-7 5-14 0z" fill="#3f6b4c"/></svg>';
  const TURTLE = '<svg viewBox="0 0 64 40" aria-hidden="true" focusable="false"><path d="M10 32q-6 0-8 3 5 2 11-1z" fill="#7d9a5b"/><path d="M15 30h9v8q-5 2-9 0zM39 30h9v8q-5 2-9 0z" fill="#7d9a5b"/><path d="M46 28q5-12 11-12 6 1 6 7 0 5-6 6-4 1-6 4z" fill="#8fae69"/><path d="M8 32Q10 8 29 8t21 24q-21 5-42 0z" fill="#3f6b4c"/><path d="M29 8l-7 10 5 9h9l5-9zM22 18l-11 3M41 18l8 4M27 27l-3 7M36 27l3 7" fill="none" stroke="#a9c78a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="58" cy="21" r="1.3" fill="#1c2a20"/><path d="M47 25q5 4 9 3l-1 4q-6 1-10-3z" fill="#c8493d"/></svg>';
  const WAIT_MS = 3000;
  const doc = root.document;
  let current = null;

  const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; };
  function texts(o) {
    const near = o.opener && o.opener.closest('[lang]');
    const lang = String(o.lang || (near || doc.documentElement).lang || 'en').toLowerCase();
    return Object.assign({}, MESSAGES.en, MESSAGES[lang] || MESSAGES[lang.slice(0, 2)], o.labels);
  }
  function dark(o) {
    const n = (o.opener || doc.documentElement).closest('[data-fl-scheme]'), s = o.scheme || (n && n.getAttribute('data-fl-scheme'));
    return s === 'dark' || (s === 'auto' && !!root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  // slow reading again: one collection, or every collection of the page. Nothing is ever switched back to automatic.
  function manual(collection) {
    if (collection) { collection.setMode('manual'); return; }
    const FL = root.FestinaLente; if (!FL) return;
    if (FL.getMode() !== 'manual') FL.setMode('manual');
    FL.instances().forEach(c => c.setMode('manual'));
  }

  // open('rabbit' | 'turtle', { opener, collection, lang, scheme, labels }) → Promise<'done' | 'skip'>
  function open(game, options) {
    const o = options || {};
    if (current) return current;
    if (!root.HTMLDialogElement || (game !== 'rabbit' && game !== 'turtle')) return Promise.resolve('skip');
    const t = texts(o), opener = o.opener || doc.activeElement, x = root.scrollX, y = root.scrollY;
    manual(o.collection);

    const d = el('dialog', 'fp-dialog' + (dark(o) ? ' fp-dark' : '')), id = 'fp-' + game;
    const top = el('div', 'fp-top'), title = el('h2', 'fp-title', t[game + 'Title']), skip = el('button', 'fp-btn fp-skip', t.skip);
    const text = el('p', 'fp-text', t[game + 'Intro']), field = el('div', 'fp-field'), foot = el('div', 'fp-foot'), main = el('button', 'fp-btn fp-main', t.start);
    title.id = id + '-title'; text.id = id + '-text'; text.setAttribute('aria-live', 'polite');
    d.setAttribute('aria-labelledby', title.id); d.setAttribute('aria-describedby', text.id);
    if (o.lang) d.lang = o.lang;
    top.append(title, skip); foot.append(main); d.append(top, text, field, foot); doc.body.append(d);

    let phase = 0, done = false, timer = 0, pos = null, animal = null;
    function show(svg, tag, place) {
      if (animal) animal.remove();
      animal = el(tag, 'fp-animal'); animal.innerHTML = svg;
      if (place) { animal.style.setProperty('--fp-x', place[0]); animal.style.setProperty('--fp-y', place[1]); }
      field.append(animal); return animal;
    }
    function hop() {   // somewhere clearly else; always a share of the free space, never over the controls
      let p; do { p = [Math.random(), Math.random()].map(v => +v.toFixed(2)); } while (pos && Math.hypot(p[0] - pos[0], p[1] - pos[1]) < .45);
      pos = p;
      const r = show(RABBIT, 'button', p);
      r.tabIndex = -1; r.setAttribute('aria-label', t.rabbit);   // the fixed button below does the same and never moves
      r.addEventListener('click', next);
    }
    function finish(message) { done = true; show(TURTLE, 'div'); text.textContent = message; main.textContent = t.back; main.hidden = false; }
    function next() {
      if (done) { d.close(); return; }
      phase++;
      if (game === 'turtle') {
        main.hidden = true; skip.focus({ preventScroll: true });
        show(RABBIT, 'div'); text.textContent = t.wait;
        timer = setTimeout(() => finish(t.waited), WAIT_MS);     // starts once; moving, resizing or typing never restarts it
      } else if (phase === 3) finish(t.caught);
      else { text.textContent = phase === 1 ? t.catch1 : t.catch2; main.textContent = t.catchIt; hop(); }
      if (game === 'rabbit') main.focus({ preventScroll: true });
    }
    main.addEventListener('click', next);
    main.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
    skip.addEventListener('click', () => d.close());

    current = new Promise(resolve => {
      d.addEventListener('close', () => {      // Skip, Escape and "Back to reading" all end here
        clearTimeout(timer); d.remove(); current = null;
        if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
        root.scrollTo({ left: x, top: y, behavior: 'instant' });
        const result = done ? 'done' : 'skip';
        doc.dispatchEvent(new CustomEvent('festina-play:end', { detail: { game, result } }));
        resolve(result);
      });
    });
    d.showModal(); main.focus({ preventScroll: true });
    root.scrollTo({ left: x, top: y, behavior: 'instant' });
    return current;
  }

  // Optional adapter. frequency: 'demo' (default: never invites) · 'session' (once per browser session) · 'occasional'.
  // An invitation also needs the visitor's own consent: optedIn() must return true. It never blocks and never takes focus.
  function attach(options) {
    const o = Object.assign({ frequency: 'demo', optedIn: () => false, every: 10 * 60 * 1000 }, options || {});
    const last = new WeakMap();
    let card = null, invitedAt = -Infinity;
    const KEY = 'festina-play.invited';
    const mark = write => { try { if (write) root.sessionStorage.setItem(KEY, '1'); return root.sessionStorage.getItem(KEY) === '1'; } catch (e) { return invitedAt > 0; } };
    function close() { if (card) { card.remove(); card = null; } }
    function invite(collection) {
      if (card || current || !o.optedIn()) return;
      if (o.frequency === 'session' ? mark() : o.frequency !== 'occasional' || Date.now() - invitedAt < o.every) return;
      invitedAt = Date.now(); if (o.frequency === 'session') mark(true);
      const opt = { opener: collection.el, lang: o.lang }, t = texts(opt);
      card = el('div', 'fp-invite' + (dark(opt) ? ' fp-dark' : '')); card.setAttribute('role', 'status');
      const row = el('div'), yes = el('button', 'fp-btn fp-main', t.yes), no = el('button', 'fp-btn', t.no);
      row.append(yes, no); card.append(el('p', '', t.invite), row); doc.body.append(card);
      yes.addEventListener('click', () => { close(); const step = collection.b.lente || collection.b.festina; open('rabbit', { opener: !step || step.hidden ? collection.statusEl : step, collection, lang: o.lang }); });
      no.addEventListener('click', close);
    }
    function onChange(e) {       // remembers only "was the last growth fast?", in memory, for this page view
      const c = e.target.festinaLente; if (!c) return;
      const s = last.get(c), n = e.detail.shown;
      if (!s) { last.set(c, { n, fast: false }); return; }
      const grew = n - s.n; s.n = n;
      if (grew <= 0) return;     // collapse and reset never lead to a game
      if (e.detail.mode === 'auto' || grew > c.step) s.fast = true;
      else if (s.fast) { s.fast = false; invite(c); }
    }
    doc.addEventListener('festina-lente:change', onChange);
    return { close, detach() { close(); doc.removeEventListener('festina-lente:change', onChange); } };
  }

  return { version: '0.1.0', open, attach, messages: MESSAGES };
});
