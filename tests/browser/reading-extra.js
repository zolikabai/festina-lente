// Festina Lente — reading position: scrolling during a slow load, focus, the reader being elsewhere, collapse, automatic loading.
'use strict';
module.exports = async ({ open, place, settle, measure, check, shown, tap, good }) => {
  const until = (p, id, n) => p.waitForFunction(([id, n]) => document.getElementById(id).festinaLente.shown === n, [id, n], { timeout: 5000 });
  { // the reader scrolls on purpose while items are loading: we must not pull them back
    const p = await open('async'); await place(p, 'a', 'middle'); await settle(p); await tap(p, 'a', 'lente');
    const y = await p.evaluate(() => { scrollBy({ top: 700, behavior: 'instant' }); return Math.round(document.querySelector('#b li:not([hidden])').getBoundingClientRect().top); });
    await until(p, 'a', 24); await settle(p);
    const r = await p.evaluate(() => ({ b: Math.round(document.querySelector('#b li:not([hidden])').getBoundingClientRect().top), y: scrollY, bar: Math.round(document.getElementById('a').festinaLente.bar.getBoundingClientRect().bottom), anchor: CSS.supports('overflow-anchor', 'auto') }));
    if (r.anchor) check(Math.abs(r.b - y) < 4, 'scrolling on during a slow load is respected', [y, r]); else console.log('UNSUPPORTED: no scroll anchoring in this engine; the reader who scrolled on may see the page move by', r.b - y, 'px'); await p.context().close(); }
  { // a small deliberate scroll during loading, the end of the list still visible: no correction afterwards
    const p = await open('async'); await place(p, 'a', 'middle'); await settle(p); await tap(p, 'a', 'lente'); const y = await p.evaluate(() => { scrollBy({ top: 90, behavior: 'instant' }); return scrollY; });
    await until(p, 'a', 24); await settle(p); const m = await measure(p, 'a', 12); check(Math.abs(m.scrollY - y) <= 2 && good(m), 'a small scroll during loading stays as the reader left it', [y, m]); await p.context().close(); }
  { // keyboard: focus stays on the pressed control, nothing jumps
    const p = await open('static'); await place(p, 'a', 'top'); await settle(p); const y = await p.evaluate(() => { document.querySelector('#a .fl-lente').focus({ preventScroll: true }); return scrollY; });
    await p.keyboard.press('Enter'); await until(p, 'a', 24); await settle(p); const m = await measure(p, 'a', 12);
    check(good(m) && Math.abs(m.scrollY - y) < 100 && await p.evaluate(() => document.activeElement.classList.contains('fl-lente')), 'keyboard: new items begin where reading stopped, focus is kept', [y, m]);
    await p.keyboard.press('Enter'); await until(p, 'a', 36); check(true, 'Enter works again without looking for the button'); await p.context().close(); }
  { // underneath a sticky header: scroll up a little so that the header returns, end of the list just below its top edge
    const p = await open('static'); await place(p, 'a', 'top'); await p.evaluate(() => { scrollBy({ top: 200, behavior: 'instant' }); }); await p.waitForTimeout(100); await p.evaluate(() => { scrollBy({ top: -190, behavior: 'instant' }); }); await p.waitForTimeout(400);
    const h = await p.evaluate(() => Math.round(document.getElementById('h').getBoundingClientRect().bottom)); await p.evaluate(() => document.querySelector('#a .fl-lente').click()); await until(p, 'a', 24); await settle(p); const m = await measure(p, 'a', 12);
    check(h > 50 && m.firstNew.top >= h - 2, 'the first new item is not underneath the sticky header', [h, m]); await p.context().close(); }
  { // anchoring is switched off for a moment only
    const p = await open('static'); await place(p, 'a', 'middle'); await tap(p, 'a', 'lente'); await until(p, 'a', 24); await p.waitForTimeout(200);
    check(await p.evaluate(() => (document.documentElement.style.overflowAnchor || '') + (document.body.style.overflowAnchor || '')) === '', 'the browser setting is given back'); 
    await place(p, 'a', 'middle'); const b = await p.evaluate(() => document.querySelector('#a .fl-bar').getBoundingClientRect().top); await tap(p, 'a', 'collapse'); await until(p, 'a', 12); await settle(p);
    check(Math.abs(await p.evaluate(() => document.querySelector('#a .fl-bar').getBoundingClientRect().top) - b) < 3, 'collapse keeps the controls in place', b); await p.context().close(); }
  { // automatic loading: new items join below, and it still rests
    const p = await open('static'); await p.evaluate(() => FestinaLente.setMode('auto')); let skipped = 0;
    for (let i = 0; i < 40; i++) { const a = await p.evaluate(() => { const c = document.getElementById('a').festinaLente; const n = c.shown; if (!c.paused) scrollBy({ top: 300, behavior: 'instant' }); return [n, c.paused]; }); await p.waitForTimeout(130); if (await p.evaluate(n => document.getElementById('a').festinaLente.nodes[n - 1].getBoundingClientRect().bottom < -900, a[0])) skipped++; if (a[1]) break; }
    check(await shown(p, 'a') === 60 && !skipped, 'automatic loading rests after four batches and skips nothing', [await shown(p, 'a'), skipped]); await p.context().close(); }
  { // desktop size with four columns
    const p = await open('gallery', { width: 1280, height: 800 }); await place(p, 'a', 'top'); await settle(p); await p.evaluate(() => document.querySelector('#a .fl-lente').click()); await until(p, 'a', 24); await settle(p); const m = await measure(p, 'a', 12); check(good(m), 'four columns, late images', m); await p.context().close(); }
  { // the height of the screen changes (address bar) between two presses
    const p = await open('static'); await place(p, 'a', 'top'); await p.setViewportSize({ width: 390, height: 744 }); await settle(p); await tap(p, 'a', 'lente'); await until(p, 'a', 24); await p.setViewportSize({ width: 390, height: 664 }); await settle(p); const m = await measure(p, 'a', 12); check(good(m), 'changing viewport height', m); await p.context().close(); }
};
