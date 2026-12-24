/*! Festina Lente v0.1.0 — progressive content loading at the visitor's own pace.
 *  🐢 LENTE: small steps · 🐇 FESTINA: double what is shown · 📜 SCROLL: optional automatic loading, off until the visitor asks for it.
 *  No dependencies, no network of its own, no cookies, no tracking.
 *  MIT License. Copyright (c) 2026 Zoltán Kabai. https://festina-lente.kabai.name/ */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FestinaLente = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const VERSION = '0.1.0';

  // ── Pure step rule (no DOM) ────────────────────────────────────────────────────────────────────────────────────
  // LENTE   add = min(step, remaining)
  // FESTINA add = min(shown, maxBatch, remaining)  — doubles what is really shown now
  // FESTINA is offered only when it adds more than LENTE (no two buttons doing the same thing, no smaller "faster").
  // total === null → unknown total: nothing is capped by a remainder that nobody knows.
  // options.modes (optional): only the steps named there. A rabbit without a turtle is always offered, whatever its size.
  function steps(shown, total, options) {
    const o = options || {};
    const step = Math.max(1, Math.floor(Number(o.step) || 12));
    const max = Number(o.maxBatch) > 0 ? Math.floor(o.maxBatch) : Infinity;
    const s = Math.max(0, Math.floor(Number(shown) || 0));
    const known = total !== null && total !== undefined && isFinite(total);
    const remaining = known ? Math.max(0, Math.floor(total) - s) : Infinity;
    if (remaining <= 0) return [];
    const turtle = !o.modes || o.modes.includes('turtle'), rabbit = !o.modes || o.modes.includes('rabbit');
    const lente = Math.min(step, remaining);
    const out = turtle ? [{ kind: 'lente', nominal: step, add: lente, limited: lente < step }] : [];
    const nominal = Math.min(s || step, max);
    const festina = Math.min(nominal, remaining);
    if (rabbit && (!turtle || festina > lente)) out.push({ kind: 'festina', nominal, add: festina, limited: festina < nominal });
    return out;
  }

  // ── Which modes a collection offers ──  "turtle rabbit scroll", or an array; order, case and repetition do not matter.
  // Nothing said → null: turtle and rabbit, and automatic loading only through setMode(). Nothing usable said → turtle and rabbit, never automatic loading.
  const MODES = ['turtle', 'rabbit', 'scroll'];
  function readModes(value) {
    if (value === null || value === undefined) return null;
    const list = (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[\s,]+/) : [typeof value]).map(m => String(m).trim().toLowerCase()).filter(Boolean);
    const modes = MODES.filter(m => list.includes(m)), unknown = list.filter(m => !MODES.includes(m));
    if (root.console && (unknown.length || !modes.length)) root.console.warn('Festina Lente: ' + (unknown.length ? 'unknown mode ignored: ' + unknown.join(', ') : 'no mode given') + (modes.length ? '' : '; using turtle and rabbit'));
    return modes.length ? modes : ['turtle', 'rabbit'];
  }

  // ── Messages (replaceable, extendable) ─────────────────────────────────────────────────────────────────────────
  const MESSAGES = {
    en: {
      more: 'Show more', another: 'Show another quantity', lente: 'Slowly', festina: 'Faster',
      add: 'show {n} more', addRest: 'show the remaining {n}',
      manual: 'Manual loading', auto: 'Automatic loading', mode: 'Loading mode',
      collapse: 'Collapse', collapsed: 'Collapsed. {shown} / {total} displayed.',
      shown: '{shown} / {total} displayed', shownUnknown: '{shown} displayed', loaded: '{n} loaded',
      remaining: '{n} remaining', moreAvailable: 'more available', all: 'All items displayed',
      added: '{n} more displayed. {shown} / {total}.', addedUnknown: '{n} more displayed. {shown} so far.',
      loading: 'Loading…', failed: 'Loading failed.', retry: 'Retry', empty: 'Nothing here yet.',
      paused: 'Automatic loading paused, so you can reach the end of the page.', resume: 'Resume', stop: 'Stop',
      reset: 'Reset settings'
    },
    hu: {
      more: 'Továbbiak megjelenítése', another: 'Más mennyiség megjelenítése', lente: 'Lassan', festina: 'Gyorsabban',
      add: 'még {n} megjelenítése', addRest: 'a maradék {n} megjelenítése',
      manual: 'Kézi betöltés', auto: 'Automatikus betöltés', mode: 'Betöltési mód',
      collapse: 'Összecsukás', collapsed: 'Összecsukva. {shown} / {total} látható.',
      shown: '{shown} / {total} látható', shownUnknown: '{shown} látható', loaded: '{n} betöltve',
      remaining: 'még {n}', moreAvailable: 'van még', all: 'Minden elem látható',
      added: 'Még {n} elem látható. {shown} / {total}.', addedUnknown: 'Még {n} elem látható. Eddig {shown}.',
      loading: 'Betöltés…', failed: 'A betöltés nem sikerült.', retry: 'Újra', empty: 'Még nincs itt semmi.',
      paused: 'Az automatikus betöltés szünetel, hogy elérd az oldal alját.', resume: 'Folytatás', stop: 'Leállítás',
      reset: 'Beállítások visszaállítása'
    },
    ro: {
      more: 'Arată mai multe', another: 'Arată altă cantitate', lente: 'Încet', festina: 'Mai repede',
      add: 'arată încă {n}', addRest: 'arată restul de {n}',
      manual: 'Încărcare manuală', auto: 'Încărcare automată', mode: 'Mod de încărcare',
      collapse: 'Restrânge', collapsed: 'Restrâns. {shown} / {total} afișate.',
      shown: '{shown} / {total} afișate', shownUnknown: '{shown} afișate', loaded: '{n} încărcate',
      remaining: '{n} rămase', moreAvailable: 'mai sunt', all: 'Toate elementele sunt afișate',
      added: 'Încă {n} afișate. {shown} / {total}.', addedUnknown: 'Încă {n} afișate. {shown} până acum.',
      loading: 'Se încarcă…', failed: 'Încărcarea nu a reușit.', retry: 'Încearcă din nou', empty: 'Încă nimic aici.',
      paused: 'Încărcarea automată e în pauză, ca să poți ajunge la finalul paginii.', resume: 'Continuă', stop: 'Oprește',
      reset: 'Resetează setările'
    },
    de: {
      more: 'Mehr anzeigen', another: 'Andere Menge anzeigen', lente: 'Langsam', festina: 'Schneller',
      add: '{n} weitere anzeigen', addRest: 'die restlichen {n} anzeigen',
      manual: 'Manuelles Laden', auto: 'Automatisches Laden', mode: 'Lademodus',
      collapse: 'Einklappen', collapsed: 'Eingeklappt. {shown} / {total} angezeigt.',
      shown: '{shown} / {total} angezeigt', shownUnknown: '{shown} angezeigt', loaded: '{n} geladen',
      remaining: 'noch {n}', moreAvailable: 'weitere verfügbar', all: 'Alle Einträge angezeigt',
      added: '{n} weitere angezeigt. {shown} / {total}.', addedUnknown: '{n} weitere angezeigt. Bisher {shown}.',
      loading: 'Wird geladen…', failed: 'Laden fehlgeschlagen.', retry: 'Erneut versuchen', empty: 'Noch nichts hier.',
      paused: 'Automatisches Laden pausiert, damit du das Seitenende erreichst.', resume: 'Fortsetzen', stop: 'Anhalten',
      reset: 'Einstellungen zurücksetzen'
    }
  };
  const ICONS = { lente: '🐢', festina: '🐇', scroll: '📜', collapse: '↑', retry: '↻', resume: '📜', auto: '📜' };

  const DEFAULTS = {
    step: 12, initial: null, start: null, maxBatch: 0, modes: null, modeButton: true, collapse: true, sharedMode: true, mode: 'manual',
    autoPauseAfter: 4, autoMargin: 240, autoDelay: 300,
    provider: null, render: null, key: null, total: null,
    lang: null, labels: null, icons: null, progress: 'compact', hideWhenComplete: true,
    restore: true, announce: true, buttonClass: ''
  };

  const doc = root.document;
  const instances = new Set();
  let sharedMode = 'manual';
  let uid = 0;

  function fmt(s, v) { return String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); }
  function int(v, d) { const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= 0 ? n : d; }
  function probe(name) {
    try { const s = root[name]; if (!s) return null; const k = 'festina-lente.probe.' + Math.random(); s.setItem(k, '1'); s.removeItem(k); return s; }
    catch (e) { return null; }
  }
  function navType() {
    try { const e = root.performance.getEntriesByType('navigation')[0]; return e ? e.type : ''; } catch (e) { return ''; }
  }
  function fromData(d) {
    const o = {};
    const num = { flStep: 'step', flInitial: 'initial', flStart: 'start', flMaxBatch: 'maxBatch', flPauseAfter: 'autoPauseAfter', flTotal: 'total' };
    for (const k in num) if (d[k] !== undefined && d[k] !== '') o[num[k]] = Number(d[k]);
    if (d.flId) o.id = d.flId;
    if (d.flLang) o.lang = d.flLang;
    if (d.flProgress) o.progress = d.flProgress === 'false' ? false : d.flProgress;
    if (d.flRestore === 'false') o.restore = false;
    if (d.flSharedMode === 'false') o.sharedMode = false;
    if (d.flHideComplete === 'false') o.hideWhenComplete = false;
    if (d.flMode) o.mode = d.flMode;
    if (d.flModes !== undefined) o.modes = d.flModes;
    if (d.flModeButton === 'false') o.modeButton = false;
    if (d.flCollapse === 'false') o.collapse = false;
    if (d.flButtonClass) o.buttonClass = d.flButtonClass;
    return o;
  }
  // Browsers with scroll anchoring may pin the control bar while items are inserted above it: the page then moves by the height
  // of everything new and the reader skips it. hold() switches anchoring off for the two frames around one insertion only.
  const held = new Map();
  function hold(scrollers) {
    if (!('overflowAnchor' in doc.documentElement.style)) return;
    for (const n of scrollers) {
      if (!held.has(n)) held.set(n, { was: n.style.overflowAnchor, turn: 0 });
      n.style.overflowAnchor = 'none';
      const turn = ++held.get(n).turn;
      root.requestAnimationFrame(() => root.requestAnimationFrame(() => {
        const h = held.get(n);
        if (h && h.turn === turn) { n.style.overflowAnchor = h.was; held.delete(n); }
      }));
    }
  }
  const el = (tag, cls) => { const n = doc.createElement(tag); if (cls) n.className = cls; return n; };

  class Collection {
    constructor(host, options) {
      if (host.festinaLente) return host.festinaLente;
      const o = this.o = Object.assign({}, DEFAULTS, fromData(host.dataset), options || {});
      this.el = host; host.festinaLente = this;
      this.id = o.id || host.id || 'festina-' + (++uid);
      this.list = host.querySelector('[data-fl-items]') || host.querySelector('ol,ul') || host;
      if (!this.list.id) this.list.id = this.id + '-items';
      this.step = Math.max(1, int(o.step, 12));
      this.initial = Math.max(1, int(o.initial === null ? this.step : o.initial, this.step));
      this.provider = typeof o.provider === 'function' ? o.provider : null;
      this.nodes = this.provider ? [] : Array.prototype.filter.call(this.list.children, n => !n.hasAttribute('data-fl-skip'));
      this.keys = new Set();
      this.consumed = 0;   // how many records the provider has delivered, repeated ones included
      this.run = 0;      // an answer counts only while its own request is the current one
      this.wasBusy = this.list.getAttribute('aria-busy');
      this.total = this.provider ? (o.total === null || !isFinite(o.total) ? null : int(o.total, null)) : this.nodes.length;
      this.done = !this.provider;
      this.shown = 0; this.busy = false; this.error = null; this.paused = false; this.autoRun = 0; this.lastAuto = 0;
      // what a collection does not offer is not built: no button, no observer, no way to switch it on. Without an observer there is no scroll mode.
      const canScroll = typeof root.IntersectionObserver === 'function', modes = this.modes = readModes(o.modes);
      if (modes && !canScroll && modes.includes('scroll')) this.modes = modes.length > 1 ? modes.filter(m => m !== 'scroll') : ['turtle'];
      this.canAuto = canScroll && (!modes || modes.includes('scroll'));
      this.mode = this.canAuto && (o.sharedMode ? sharedMode : o.mode) === 'auto' ? 'auto' : 'manual';
      const has = m => !this.modes || this.modes.includes(m);
      const built = { lente: has('turtle'), festina: has('rabbit'), auto: this.canAuto && modes && (o.modeButton || modes.length === 1), resume: this.canAuto, retry: true, collapse: o.collapse };
      this.kinds = Object.keys(built).filter(k => built[k]);
      this.store = o.restore ? probe('sessionStorage') : null;
      this.build();
      instances.add(this);
      host.classList.add('fl-ready');
      const saved = this.readSaved();
      this.pendingAnchor = saved && saved.anchor ? saved : null;
      const start = Math.max(this.initial, int(o.start, 0), saved ? saved.shown : 0);
      this.goal = start > this.initial ? start : 0;   // a list to be restored: until this many are shown, leaving the page must not forget it
      this.ready = this.provider ? this.expandTo(start, { quiet: true }).then(() => this.tryAnchor())
        : Promise.resolve(this.setShown(Math.min(start, this.nodes.length)));
      if (this.mode === 'auto') this.observe();
    }

    // ── build ──
    build() {
      const o = this.o;
      this.sentinel = el('div', 'fl-sentinel'); this.sentinel.setAttribute('aria-hidden', 'true');
      this.bar = el('div', 'fl-bar'); this.bar.setAttribute('role', 'group');
      this.statusEl = el('p', 'fl-status'); this.statusEl.tabIndex = -1;
      this.statusIcon = el('span', 'fl-icon fl-status-icon'); this.statusIcon.setAttribute('aria-hidden', 'true');
      this.statusText = el('span', 'fl-status-text');
      this.statusEl.append(this.statusIcon, this.statusText);
      this.meter = el('div', 'fl-meter'); this.meter.setAttribute('aria-hidden', 'true');
      this.meterLoaded = el('span', 'fl-meter-loaded'); this.meterShown = el('span', 'fl-meter-shown'); this.meterPos = el('span', 'fl-meter-pos');
      this.meter.append(this.meterLoaded, this.meterShown, this.meterPos);
      this.actions = el('div', 'fl-actions');
      this.b = {};
      for (const kind of this.kinds) {
        const b = el('button', (o.buttonClass ? 'fl-btn-host ' + o.buttonClass : 'fl-btn') + ' fl-' + kind); b.type = 'button'; b.dataset.flAction = kind;
        b.setAttribute('aria-controls', this.list.id);
        const ic = el('span', 'fl-icon'); ic.setAttribute('aria-hidden', 'true'); this.icon(ic, kind);
        const tx = el('span', 'fl-label');
        b.append(ic, tx); b.hidden = true;
        b.addEventListener('click', () => this.act(kind));
        this.b[kind] = b; this.actions.append(b);
      }
      this.live = el('div', 'fl-sr'); this.live.setAttribute('aria-live', 'polite'); this.live.setAttribute('aria-atomic', 'true');
      this.bar.append(this.statusEl, this.meter, this.actions, this.live);
      if (o.progress !== 'compact') this.meter.hidden = true;
      const slot = this.el.querySelector('[data-fl-controls]');
      if (slot) { this.list.after(this.sentinel); slot.append(this.bar); }
      else if (this.list === this.el) this.el.after(this.sentinel, this.bar);
      else this.list.after(this.sentinel, this.bar);
    }
    icon(target, kind) {
      const v = (this.o.icons && this.o.icons[kind] !== undefined) ? this.o.icons[kind] : ICONS[kind];
      target.replaceChildren();
      if (v && typeof v === 'object' && v.nodeType) target.append(v.cloneNode(true));
      else if (v) target.textContent = String(v);
      target.hidden = !v;
    }
    get t() {
      const lang = String(this.o.lang || (this.el.closest('[lang]') || doc.documentElement).lang || 'en').toLowerCase();
      const base = MESSAGES[lang] || MESSAGES[lang.slice(0, 2)] || MESSAGES.en;
      return Object.assign({}, MESSAGES.en, base, this.o.labels || {});
    }
    nf(n) {
      try { return new Intl.NumberFormat((this.el.closest('[lang]') || doc.documentElement).lang || undefined).format(n); }
      catch (e) { return String(n); }
    }

    // ── state ──
    available() { return this.nodes.length; }
    knownTotal() { return this.total !== null ? this.total : (this.done ? this.nodes.length : null); }
    steps() { return steps(this.shown, this.knownTotal(), { step: this.step, maxBatch: this.o.maxBatch, modes: this.modes }); }
    next() { return steps(this.shown, this.knownTotal(), { step: this.step })[0]; }   // the next automatic batch: as large as a turtle step

    act(kind) {
      if (kind === 'collapse') return this.collapse();
      if (kind === 'retry') { this.error = null; return this.expandTo(this.retryTarget || this.shown + this.step, { reader: true }).then(ok => { if (ok) this.tryAnchor(); if (ok && this.mode === 'auto') this.watch(); return ok; }); }
      if (kind === 'auto') {
        const mode = this.mode === 'auto' ? 'manual' : 'auto';
        if (this.o.sharedMode) return api.setMode(mode);
        this.setMode(mode); return this.emit('mode', { mode });
      }
      if (kind === 'resume') { this.paused = false; this.autoRun = 0; this.render(); return this.autoStep(); }
      if (this.busy) return;
      const s = this.steps().find(x => x.kind === kind);
      if (s) return this.expandTo(this.shown + s.add, { reader: true });
    }

    async expandTo(target, opt) {
      opt = opt || {};
      if (this.busy || this.gone) return false;
      const y = this.keepPlace();
      if (this.provider && target > this.nodes.length && !this.done) {
        this.busy = true; this.error = null; this.render();
        const run = ++this.run, ctrl = this.ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        try {
          // An answer with nothing but repeated items is no progress for the reader: read on, but not for ever, and ask for more
          // than was only repeated, so that a source cut at `offset` gets past it too. A list being restored is read up to its goal.
          let tries = 0, repeated = 0;
          do {
            if (tries++ === 10) throw new Error('the provider only repeats items: if it cuts records, use consumed instead of offset');
            target = Math.max(target, this.goal);
            const from = this.consumed, res = await this.provider({ offset: this.nodes.length, consumed: from, limit: target - this.nodes.length + repeated, signal: ctrl && ctrl.signal, collection: this });
            if (run !== this.run) return false;
            if (this.accept(res === null || res === undefined ? { items: [] } : res)) tries = repeated = 0; else repeated = this.consumed - from;
          } while (!this.done && (tries || this.nodes.length < this.goal));
        } catch (e) {
          if (run !== this.run) return false;
          this.busy = false; this.ctrl = null; this.error = e || new Error('failed'); this.retryTarget = target;
          this.render(); this.say(this.t.failed, true);
          this.emit('error', { error: this.error });
          return false;
        }
        this.busy = false; this.ctrl = null;
      }
      const before = this.shown, stayed = this.keepPlace() === y;
      this.setShown(Math.min(target, this.available()));
      const added = this.shown - before;
      if (added > 0 && opt.reader && y !== null && stayed) this.uncover(this.nodes[before]);
      if (added > 0 && !opt.quiet) {
        const t = this.t, tot = this.knownTotal();
        this.say(fmt(tot === null ? t.addedUnknown : t.added, { n: this.nf(added), shown: this.nf(this.shown), total: tot === null ? '' : this.nf(tot) }));
      }
      return true;
    }
    // The end of the list is on screen: what is inserted there must appear there. Returns the scroll offset, or null when the
    // reader is elsewhere (then the browser's own anchoring keeps their place and we stay out of it).
    keepPlace() {
      const b = this.bar.getBoundingClientRect();
      if (!this.shown || !b.height || b.bottom <= 0 || b.top >= root.innerHeight) return null;
      const list = [doc.documentElement, doc.body];   // which of the two stands for the page depends on the host's overflow styles
      for (let p = this.el.parentElement; p && p !== doc.body && p !== list[0]; p = p.parentElement) if (/auto|scroll/.test(root.getComputedStyle(p).overflowY)) list.push(p);
      hold(list);
      return list.reduce((sum, n) => sum + n.scrollTop, 0);
    }
    // Only when the first new item begins above the screen or underneath a fixed header: bring just its beginning into view.
    uncover(node) {
      const r = node.getBoundingClientRect(), hit = r.top >= 0 && doc.elementFromPoint(r.left + r.width / 2, r.top + 2);
      if (r.top < 0 || (hit && !this.el.contains(hit))) node.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    // All or nothing: the list, the keys and the page change only after every item of the answer could be rendered.
    accept(res) {
      // `done` is true, false or left out; `items` is an array, and may be left out only together with done: true
      if (res.done !== undefined && typeof res.done !== 'boolean') throw new Error('the provider returned a done that is neither true nor false');
      if (!Array.isArray(res.items) && !(res.items === undefined && res.done)) throw new Error('the provider returned no items array');
      const items = res.items || [], nodes = [], keys = new Set();
      const total = typeof res.total === 'number' || (typeof res.total === 'string' && res.total.trim()) ? int(res.total, this.total) : this.total;
      if (!items.length && !res.done && total !== null && this.consumed < total) throw new Error('the provider returned no items although ' + (total - this.consumed) + ' are missing; done: true would end the list');
      for (const item of items) {
        const key = this.o.key ? this.o.key(item) : (item && typeof item === 'object' ? (item.id !== undefined ? item.id : item.key) : undefined);
        if (key !== undefined && key !== null) { if (this.keys.has(String(key)) || keys.has(String(key))) continue; keys.add(String(key)); }
        let node = this.o.render ? this.o.render(item, this.nodes.length + nodes.length, this) : null;
        if (!node || !node.nodeType) { const li = el('li'); li.textContent = node === null || node === undefined ? String(item) : String(node); node = li; }
        if (key !== undefined && key !== null && node.nodeType === 1 && !node.dataset.flKey) node.dataset.flKey = String(key);
        node.classList.add('fl-hidden'); node.hidden = true;
        nodes.push(node);
      }
      const frag = doc.createDocumentFragment();
      for (const n of nodes) { this.nodes.push(n); frag.append(n); }
      keys.forEach(k => this.keys.add(k)); this.consumed += items.length;
      this.list.append(frag);
      this.total = total;
      if (res.done || !items.length || (this.total !== null && this.nodes.length >= this.total)) {
        this.done = true;
        this.total = this.nodes.length;
      }
      return nodes.length;
    }
    setShown(n) {
      const nodes = this.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const hide = i >= n;
        if (hide !== nodes[i].classList.contains('fl-hidden')) { nodes[i].classList.toggle('fl-hidden', hide); nodes[i].hidden = hide; }
      }
      this.shown = Math.min(n, nodes.length); this.goal = 0;
      this.render();
      this.emit('change', { shown: this.shown, loaded: this.nodes.length, total: this.knownTotal(), mode: this.mode });
    }

    cancel() { this.run++; if (this.ctrl) this.ctrl.abort(); this.ctrl = null; this.busy = false; }
    collapse() {
      if (this.shown <= this.initial) return;
      const before = this.bar.getBoundingClientRect().top;
      this.cancel(); this.error = null;
      if (this.mode === 'auto') { this.paused = true; this.autoRun = 0; }
      this.setShown(Math.min(this.initial, this.available()));
      // keep the controls where the visitor's eyes (and finger) are: no jump of the viewport
      const after = this.bar.getBoundingClientRect().top;
      if (before >= 0 && before <= root.innerHeight && after !== before) root.scrollTo({ top: root.scrollY + (after - before), behavior: 'instant' });
      const t = this.t, tot = this.knownTotal();
      this.say(fmt(t.collapsed, { shown: this.nf(this.shown), total: tot === null ? '?' : this.nf(tot) }));
    }

    setMode(mode) {
      mode = mode === 'auto' && this.canAuto ? 'auto' : 'manual';
      if (mode === this.mode) return;
      this.mode = mode; this.paused = false; this.autoRun = 0;
      this.render();
      if (mode === 'auto') { this.observe(); this.watch(); } else this.unobserve();
    }

    // ── automatic loading ──  (nothing here runs before it has been switched on)
    unobserve() { if (this.io) this.io.disconnect(); this.io = null; clearTimeout(this.tAuto); }
    observe() {
      this.io = new root.IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) this.autoStep(); },
        { rootMargin: '0px 0px ' + int(this.o.autoMargin, 240) + 'px 0px' });
      this.io.observe(this.sentinel);
    }
    // look again after the layout has settled; observing anew always reports, even if nothing crossed the edge since
    watch() {
      root.requestAnimationFrame(() => {
        if (this.near()) this.autoStep();
        else if (this.io && this.mode === 'auto') { this.io.unobserve(this.sentinel); this.io.observe(this.sentinel); }
      });
    }
    near() {
      if (!this.el.getClientRects().length) return false;
      const r = this.sentinel.getBoundingClientRect();
      return r.top < root.innerHeight + int(this.o.autoMargin, 240) && r.bottom > -1;
    }
    autoStep() {
      if (this.mode !== 'auto' || this.busy || this.paused || this.error || (doc && doc.hidden)) return;
      if (!this.el.isConnected || !this.el.getClientRects().length) return;       // hidden collection: never load
      const s = this.next();
      if (!s) return;
      const wait = this.lastAuto + int(this.o.autoDelay, 300) - Date.now();
      if (wait > 0) { clearTimeout(this.tAuto); this.tAuto = setTimeout(() => this.autoStep(), wait); return; }
      this.lastAuto = Date.now(); this.autoRun++;
      return this.expandTo(this.shown + s.add, { quiet: true }).then(ok => {
        if (!ok || this.mode !== 'auto') return;
        const t = this.t;
        if (!this.next()) { this.say(t.all); return; }
        const pauseAfter = int(this.o.autoPauseAfter, 4);
        if (pauseAfter && this.autoRun >= pauseAfter) { this.paused = true; this.render(); this.say(t.paused); return; }
        this.watch();
      });
    }

    // ── presentation ──
    render() {
      const t = this.t, tot = this.knownTotal(), auto = this.mode === 'auto', st = this.steps();
      const hadFocus = this.bar.contains(doc.activeElement);
      this.el.dataset.flMode = this.mode;
      this.list.setAttribute('aria-busy', String(this.busy));
      this.bar.setAttribute('aria-label', t.more);
      const empty = tot === 0;
      const complete = tot !== null && this.shown >= tot;
      this.bar.hidden = !!(this.o.hideWhenComplete && tot !== null && tot > 0 && tot <= this.initial && !this.error);
      this.bar.toggleAttribute('data-busy', this.busy);
      // status
      const parts = [];
      if (empty) parts.push(t.empty);
      else {
        parts.push(fmt(tot === null ? t.shownUnknown : t.shown, { shown: this.nf(this.shown), total: tot === null ? '' : this.nf(tot) }));
        if (this.nodes.length > this.shown) parts.push(fmt(t.loaded, { n: this.nf(this.nodes.length) }));
        if (complete) parts.push(t.all);
        else if (tot !== null) parts.push(fmt(t.remaining, { n: this.nf(tot - this.shown) }));
        else if (!this.done) parts.push(t.moreAvailable);
      }
      if (this.busy) parts.push(t.loading);
      if (this.error) parts.push(t.failed);
      if (auto && this.paused && !complete) parts.push(t.paused);
      this.statusText.textContent = parts.join(' · ');
      this.icon(this.statusIcon, 'scroll'); this.statusIcon.hidden = !auto || this.statusIcon.hidden;
      // meter
      if (this.o.progress === 'compact') {
        this.meter.hidden = tot === null || tot === 0;
        if (tot) {
          this.meterShown.style.width = (100 * this.shown / tot) + '%';
          this.meterLoaded.style.width = (100 * this.nodes.length / tot) + '%';
        }
      }
      // buttons
      for (const kind of ['lente', 'festina']) {
        const b = this.b[kind], s = st.find(x => x.kind === kind);
        if (b) b.hidden = !(!auto && s && !this.error);
        if (!b || !s) continue;
        const name = t[kind] + ': ' + fmt(s.limited ? t.addRest : t.add, { n: this.nf(s.add) });
        b.querySelector('.fl-label').textContent = '+' + this.nf(s.add);
        b.setAttribute('aria-label', name); b.title = name;
        b.dataset.add = String(s.add); b.dataset.flWord = t[kind];
        b.setAttribute('aria-disabled', String(this.busy));
      }
      const put = (k, text, on) => { const b = this.b[k]; if (b) { b.querySelector('.fl-label').textContent = text; b.hidden = !on; } };
      put('collapse', t.collapse, this.shown > this.initial);
      put('retry', t.retry, this.error);
      put('resume', t.resume, auto && this.paused && !complete && !this.error);
      put('auto', auto ? t.stop : t.auto, !complete && !empty && !this.error);
      // never strand keyboard focus on a control that just disappeared
      if (hadFocus) {
        const a = doc.activeElement;
        if (!a || !this.bar.contains(a) || a.hidden || a.closest('[hidden]')) {
          const next = ['retry', 'resume', 'lente', 'festina', 'auto', 'collapse'].map(k => this.b[k]).find(b => b && !b.hidden);
          (next || this.statusEl).focus({ preventScroll: true });
        }
      }
      this.position();
    }
    position() {
      if (this.o.progress !== 'compact' || this.meter.hidden) return;
      const tot = this.knownTotal(); if (!tot) return;
      const i = this.firstInView();
      this.meterPos.hidden = i < 0;
      if (i >= 0) this.meterPos.style.left = 'calc(' + (100 * i / tot) + '% - 1px)';
    }
    // index of the first displayed item whose bottom is below the top of the viewport (binary search); −1 if off-screen
    firstInView() {
      const n = this.shown; if (!n || !this.el.getClientRects().length) return -1;
      const r0 = this.list.getBoundingClientRect();
      if (r0.bottom < 0 || r0.top > root.innerHeight) return -1;
      let lo = 0, hi = n - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (this.nodes[mid].getBoundingClientRect().bottom > 0) hi = mid; else lo = mid + 1; }
      return lo;
    }
    say(text, urgent) {
      if (!this.o.announce && !urgent) return;
      this.live.textContent = '';
      setTimeout(() => { this.live.textContent = text; }, 30);
    }
    emit(name, detail) { this.el.dispatchEvent(new CustomEvent('festina-lente:' + name, { bubbles: true, detail: Object.assign({ id: this.id }, detail) })); }

    // ── return to position (sessionStorage, only after Back/Forward or reload) ──
    storageKey() { return 'festina-lente:' + root.location.pathname + '#' + this.id; }
    readSaved() {
      if (!this.store) return null;
      const k = this.storageKey();
      const type = navType();
      if (type !== 'back_forward' && type !== 'reload') { try { this.store.removeItem(k); } catch (e) { /* ignore */ } return null; }
      try {
        const v = JSON.parse(this.store.getItem(k)); this.store.removeItem(k);   // once: a list re-created on this page starts fresh
        return v && v.v === 1 && Number.isSafeInteger(v.shown) ? v : null;
      } catch (e) { return null; }
    }
    snapshot() {
      const s = { v: 1, shown: Math.max(this.shown, this.goal) }, a = this.pendingAnchor;
      if (a) return Object.assign(s, { anchor: a.anchor, offset: a.offset });   // not there yet: the place is still the old one
      const i = this.firstInView();
      if (i >= 0) {
        const node = this.nodes[i], r = node.getBoundingClientRect();
        if (r.top < root.innerHeight) { s.anchor = node.dataset.flKey || node.id || 'i' + i; s.offset = Math.round(r.top); }
      }
      return s;
    }
    save() {
      if (!this.store) return;
      try { this.store.setItem(this.storageKey(), JSON.stringify(this.snapshot())); } catch (e) { /* storage full or blocked */ }
    }
    restore(state) {   // for hosts with their own router: restore(snapshot()) after re-rendering
      if (!state || !Number.isSafeInteger(state.shown)) return Promise.resolve(false);
      this.pendingAnchor = state.anchor ? state : null; this.goal = state.shown;
      const go = this.provider ? this.expandTo(Math.max(this.initial, state.shown), { quiet: true }) : Promise.resolve(this.setShown(Math.max(this.initial, Math.min(state.shown, this.nodes.length))));
      return go.then(() => this.tryAnchor(true));
    }
    tryAnchor(force, keep) {
      const a = this.pendingAnchor;
      if (!a) return false;
      if (!force && doc.readyState !== 'complete') return false;
      const node = this.nodes.find((n, i) => (n.dataset.flKey || n.id || 'i' + i) === a.anchor);
      if (!node && (this.busy || this.error)) return false;   // a slow or failed list: the place waits until its items have arrived
      if (!keep) this.pendingAnchor = null;
      if (!node || node.hidden) return false;
      const delta = node.getBoundingClientRect().top - (a.offset || 0);
      if (Math.abs(delta) > 2) root.scrollTo({ top: root.scrollY + delta, behavior: 'instant' });
      return true;
    }

    destroy() {
      this.mode = 'manual';   // a pending automatic step must not run any more
      this.unobserve(); this.cancel(); this.gone = true;
      if (this.wasBusy === null) this.list.removeAttribute('aria-busy'); else this.list.setAttribute('aria-busy', this.wasBusy);
      this.sentinel.remove(); this.bar.remove();
      for (const n of this.nodes) { n.classList.remove('fl-hidden'); n.hidden = false; }
      this.el.classList.remove('fl-ready'); delete this.el.dataset.flMode;
      instances.delete(this); delete this.el.festinaLente;
    }
  }

  // ── page-level wiring ──
  if (doc) {
    let ticking = false;
    root.addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      root.requestAnimationFrame(() => { ticking = false; instances.forEach(c => c.position()); });
    }, { passive: true });
    // a place still waiting to be restored is given up as soon as the reader moves; walking to Retry and pressing it is no moving
    for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) root.addEventListener(type, e => instances.forEach(c => { if (!c.error || !(e.key === 'Tab' || c.bar.contains(e.target))) c.pendingAnchor = null; }), { passive: true });
    root.addEventListener('pagehide', () => instances.forEach(c => c.save()));
    doc.addEventListener('visibilitychange', () => { instances.forEach(c => { if (doc.hidden) c.save(); else if (c.mode === 'auto') c.watch(); }); });
    // some browsers return to the place first and jump to the #fragment of the address afterwards: look a second time
    root.addEventListener('load', () => { root.requestAnimationFrame(() => instances.forEach(c => c.tryAnchor(false, true))); setTimeout(() => instances.forEach(c => c.tryAnchor()), 150); });
    const script = doc.currentScript;
    const auto = () => { if (!script || !script.hasAttribute('data-fl-manual')) api.init(); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', auto); else setTimeout(auto, 0);
  }

  const api = {
    version: VERSION, steps, readModes, messages: MESSAGES, icons: ICONS, defaults: DEFAULTS,
    create(host, options) { return new Collection(host, options); },
    init(scope, options) {
      return Array.prototype.map.call((scope || doc).querySelectorAll('[data-festina-lente]'), h => h.festinaLente || new Collection(h, options));
    },
    get(host) { return host && host.festinaLente || null; },
    instances() { return Array.from(instances); },
    getMode() { return sharedMode; },
    setMode(mode) {
      sharedMode = mode === 'auto' ? 'auto' : 'manual';
      instances.forEach(c => { if (c.o.sharedMode) c.setMode(sharedMode); });
      if (doc) doc.dispatchEvent(new CustomEvent('festina-lente:mode', { detail: { mode: sharedMode } }));
    },
    refresh() { instances.forEach(c => { for (const k of c.kinds) c.icon(c.b[k].querySelector('.fl-icon'), k); c.render(); }); },
    addLanguage(code, dict) { MESSAGES[String(code).toLowerCase()] = Object.assign({}, MESSAGES.en, dict); }
  };
  return api;
});
