/*! FestinaHeader v0.1.0 — a header that steps aside while you read down and returns when you scroll up a little.
 *  Independent of the loading engine. Respects reduced motion, keyboard focus and open menus.
 *  MIT License. Copyright (c) 2026 Zoltán Kabai. https://festina-lente.kabai.name/ */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FestinaHeader = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function attach(header, options) {
    const o = Object.assign({ down: 24, up: 48, topZone: 96, keepOpen: '[aria-expanded="true"]', scrollPadding: true }, options || {});
    const doc = header.ownerDocument;
    header.classList.add('fh-header');
    let lastY = root.scrollY, accDown = 0, accUp = 0, hidden = false, ticking = false;

    const pinned = () => header.contains(doc.activeElement) || !!header.querySelector(o.keepOpen);
    function show() { if (!hidden) return; hidden = false; header.classList.remove('fh-hidden'); header.removeAttribute('inert'); }
    function hide() {
      if (hidden || pinned()) return;
      hidden = true; header.classList.add('fh-hidden');
    }
    function measure() {
      if (o.scrollPadding) doc.documentElement.style.setProperty('--fh-height', header.offsetHeight + 'px');
    }
    function onScroll() {
      ticking = false;
      const y = root.scrollY, dy = y - lastY;
      lastY = y;
      if (y <= o.topZone) { accDown = accUp = 0; show(); return; }
      if (dy > 0) { accDown += dy; accUp = 0; if (accDown >= o.down) hide(); }
      else if (dy < 0) { accUp -= dy; accDown = 0; if (accUp >= o.up) show(); }
    }
    root.addEventListener('scroll', () => { if (!ticking) { ticking = true; root.requestAnimationFrame(onScroll); } }, { passive: true });
    header.addEventListener('focusin', show);
    // a focused element must never sit underneath the (visible) header
    doc.addEventListener('focusin', e => {
      if (header.contains(e.target) || hidden || !e.target.getBoundingClientRect) return;
      const hb = header.getBoundingClientRect().bottom, r = e.target.getBoundingClientRect();
      if (r.top < hb && r.bottom > 0) root.scrollBy({ top: r.top - hb - 8, behavior: 'instant' });
    });
    root.addEventListener('resize', measure);
    if (typeof root.ResizeObserver === 'function') new root.ResizeObserver(measure).observe(header);
    measure();
    return { show, hide, get hidden() { return hidden; } };
  }
  return { version: '0.1.0', attach };
});
