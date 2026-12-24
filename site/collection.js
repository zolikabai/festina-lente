// Festina Lente site — one collection as a plain page: every entry is in the HTML, the component shows it at the reader's pace (not part of the component).
(function () {
  'use strict';
  const FL = window.FestinaLente, lists = () => FL.instances();
  // an address with # leads to its entry, also when it is not displayed yet
  async function find() {
    let n = null; try { n = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (!n || !n.matches('[data-fl-items] > *')) return;
    const c = lists().find(x => x.el.contains(n)), i = Array.from(n.parentNode.children).indexOf(n); if (c.shown <= i) await c.expandTo(i + 1, { quiet: true });
    n.tabIndex = -1; n.scrollIntoView({ block: 'start', behavior: 'instant' }); n.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-festina-lente]').forEach(el => FL.create(el));
  document.documentElement.classList.remove('early');   // from here on the component keeps the later entries hidden
  window.FLSite.start(() => FL.refresh());
  const back = /back_forward|reload/.test((performance.getEntriesByType('navigation')[0] || {}).type);
  if (!back) find();
  window.addEventListener('hashchange', find);
})();
