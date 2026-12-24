/*! FestinaPrefs v0.1.0 — a small, namespaced store of visual preferences with a "returning star" reset (↺).
 *  Only registered keys are ever read, written or removed, and one mark: <namespace>:persistence = off, when remembering is refused. Never calls storage.clear(). Works without storage.
 *  MIT License. Copyright (c) 2026 Zoltán Kabai. https://festina-lente.kabai.name/ */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FestinaPrefs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function probe(name) {
    try { const s = root[name]; if (!s) return null; const k = '__festina_probe__' + Math.random(); s.setItem(k, '1'); s.removeItem(k); return s; }
    catch (e) { return null; }
  }

  function create(options) {
    const o = Object.assign({ namespace: 'festina', defaults: {}, persist: true, storage: 'localStorage', values: {} }, options || {});
    const defaults = Object.assign({}, o.defaults);
    const memory = {};
    const listeners = new Set();
    let persist = !!o.persist;
    const mark = o.namespace + ':persistence';   // the refusal has to outlive the page, or the next page would store again
    const refused = s => { try { return s.getItem(mark) === 'off'; } catch (e) { return false; } };
    const store = () => { const s = persist ? probe(o.storage) : null; return s && !refused(s) ? s : null; };
    const key = k => o.namespace + '.' + k;
    // a refusal given anywhere holds here; it ends only when somebody allows remembering again, not because the mark is missing
    const follow = () => { const s = probe(o.storage); if (s && refused(s)) persist = false; };
    const norm = v => (v === undefined || v === null ? null : String(v));

    // load registered keys once (values outside the registry are never touched)
    function load(k) {
      const s = store(); if (!s) return;
      try { const v = s.getItem(key(k)); if (v !== null && (!o.values[k] || o.values[k].includes(v))) memory[k] = v; else delete memory[k]; } catch (e) { /* unavailable */ }
    }
    follow();
    Object.keys(defaults).forEach(load);
    if (root.addEventListener) root.addEventListener('storage', e => { if (e.key !== mark) return; if (e.newValue === null) persist = true; else follow(); emit([]); });

    const api = {
      namespace: o.namespace,
      get persistent() { return persist && !!store(); },
      keys() { return Object.keys(defaults); },
      register(k, def) { if (!(k in defaults)) { defaults[k] = norm(def); load(k); emit([k]); } return api; },
      default(k) { return k in defaults ? norm(defaults[k]) : null; },
      get(k) { if (!(k in defaults)) return null; return k in memory ? memory[k] : norm(defaults[k]); },
      set(k, v) {
        if (!(k in defaults)) return api;
        v = norm(v);
        const isDef = v === null || v === norm(defaults[k]);
        if (isDef) delete memory[k]; else memory[k] = v;
        const s = store();
        if (s) { try { if (isDef) s.removeItem(key(k)); else s.setItem(key(k), v); } catch (e) { /* this page view keeps it */ } }
        emit([k]);
        return api;
      },
      // keys whose current value differs from the defined default
      changed() { return Object.keys(defaults).filter(k => k in memory && memory[k] !== norm(defaults[k])); },
      isDefault() { return api.changed().length === 0; },
      reset(keys) {
        const list = (keys || Object.keys(defaults)).filter(k => k in defaults);
        const s = probe(o.storage);   // also clean a store that was used before persistence was switched off
        for (const k of list) { delete memory[k]; if (s) { try { s.removeItem(key(k)); } catch (e) { /* nothing to remove */ } } }
        emit(list);
        return api;
      },
      // read the stored values again, for example when the browser brings back a page it had kept in memory
      reload() { follow(); if (store()) Object.keys(defaults).forEach(load); emit(Object.keys(defaults)); return api; },
      setPersistence(on) {
        persist = !!on;
        const s = probe(o.storage);
        if (s) {
          try { if (persist) s.removeItem(mark); else s.setItem(mark, 'off'); } catch (e) { /* this page view keeps it */ }
          for (const k of Object.keys(defaults)) {
            try { if (persist && k in memory) s.setItem(key(k), memory[k]); else if (!persist) s.removeItem(key(k)); } catch (e) { /* ignore */ }
          }
        }
        emit([]);
        return api;
      },
      on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
    };
    function emit(keys) { listeners.forEach(fn => { try { fn(keys, api); } catch (e) { setTimeout(() => { throw e; }); } }); }
    return api;
  }

  // Binds a reset button: visible only while something differs from the defaults; its description lists what returns.
  // labels: { key: 'Human name' }  ·  describe(namesArray) → string  ·  after reset, focus goes to `focusAfter`.
  function bindReset(prefs, button, options) {
    const o = Object.assign({ labels: {}, describe: names => names.join(', '), focusAfter: null }, options || {});
    const doc = button.ownerDocument;
    let desc = o.descriptionElement;
    if (!desc) {
      desc = doc.createElement('span'); desc.hidden = true;
      desc.id = (button.id || 'festina-reset') + '-desc';
      button.after(desc);
    }
    button.setAttribute('aria-describedby', desc.id);
    function update() {
      const ch = prefs.changed();
      const hadFocus = doc.activeElement === button;
      button.hidden = ch.length === 0;
      desc.textContent = o.describe(ch.map(k => (typeof o.labels === 'function' ? o.labels(k) : o.labels[k]) || k));
      if (hadFocus && button.hidden) {
        const t = typeof o.focusAfter === 'function' ? o.focusAfter() : o.focusAfter;
        if (t && t.focus) t.focus();
      }
    }
    button.addEventListener('click', () => prefs.reset());
    prefs.on(update);
    update();
    return { update };
  }

  return { version: '0.1.0', create, bindReset };
});
