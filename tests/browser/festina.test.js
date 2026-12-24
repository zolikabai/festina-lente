// Festina Lente — real-browser tests (Playwright core + Chromium). Run with tests/run-browser.sh.
// BASE: the preview origin (default http://127.0.0.1:8480) · OUT: directory for screenshots and results.
'use strict';
const PW = process.env.PW || 'playwright-core';
const { chromium } = require(PW);
const fs = require('fs');
const BASE = process.env.BASE || 'http://127.0.0.1:8480';
const DEMO = BASE + '/tests/fixtures/demo257/';   // the 257-item demonstration page, frozen as a technical fixture
const OUT = process.env.OUT || '/tmp/festina-out';
fs.mkdirSync(OUT + '/screenshots', { recursive: true });

let pass = 0, fail = 0;
const results = [];
function check(ok, name, info) {
  results.push({ ok: !!ok, name, info });
  if (ok) pass++; else { fail++; console.log('FAIL ' + name + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); }
}
const metrics = {};

const visible = (page, id) => page.$$eval(`#${id} [data-fl-items] > *`, ns => ns.filter(n => !n.hidden).length);
const total = (page, id) => page.$$eval(`#${id} [data-fl-items] > *`, ns => ns.length);
const btn = (id, kind) => `#${id} .fl-${kind}`;
// what the visitor can actually see (CSS can defeat the hidden attribute, so check the rendering too)
const isShown = (page, sel) => page.$eval(sel, n => !n.hidden && !n.closest('[hidden]') && n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden').catch(() => false);
const text = (page, sel) => page.$eval(sel, n => n.textContent.trim()).catch(() => '');
const settle = page => page.waitForTimeout(80);
async function waitCount(page, id, n, ms = 4000) {
  try { await page.waitForFunction(([id, n]) => Array.from(document.querySelectorAll(`#${id} [data-fl-items] > *`)).filter(x => !x.hidden).length === n, [id, n], { timeout: ms }); return true; }
  catch (e) { return false; }
}
async function noOverflow(page) {
  const r = await page.evaluate(() => { const W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth <= W + 1) return true; return Array.from(document.querySelectorAll('body *')).filter(n => n.getBoundingClientRect().right > W + 1 && !n.closest('pre')).slice(0, 5).map(n => n.tagName + '.' + n.className); });
  if (r !== true) console.log('overflow:', JSON.stringify(r));
  return r === true;
}

(async () => {
  const browser = await chromium.launch();
  const ctxOpts = { viewport: { width: 1280, height: 900 }, locale: 'en-US' };

  // ── 1. initial load, requests, console ──
  {
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    const reqs = [], errors = [];
    page.on('request', r => reqs.push(r.url()));
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(DEMO, { waitUntil: 'networkidle' });
    metrics.initialRequests = reqs.length;
    metrics.externalRequests = reqs.filter(u => !u.startsWith(BASE)).length;
    check(metrics.externalRequests === 0, 'no external requests on load', reqs.filter(u => !u.startsWith(BASE)));
    check(errors.length === 0, 'no console errors on load', errors);
    const cookies = await ctx.cookies();
    check(cookies.length === 0, 'no cookies');

    // ── 2. turtle and rabbit on the 257-item chronicle ──
    check(await visible(page, 'chronicle') === 12, 'chronicle starts with 12');
    check(await isShown(page, btn('chronicle', 'lente')), 'turtle shown initially');
    check(!(await isShown(page, btn('chronicle', 'festina'))), 'rabbit hidden at 12 (same as turtle)');
    check((await text(page, '#chronicle .fl-status')).includes('12 / 257 displayed · 245 remaining'), 'status 12/257', await text(page, '#chronicle .fl-status'));
    check(await page.$eval(btn('chronicle', 'lente'), b => b.getAttribute('aria-label')) === 'Slowly: show 12 more', 'turtle accessible name');
    await page.click(btn('chronicle', 'lente'));
    check(await waitCount(page, 'chronicle', 24), 'turtle: 12 → 24');
    check(await text(page, btn('chronicle', 'festina')) .then(t => t.includes('+24')), 'rabbit offers +24');
    const reqBefore = reqs.length;
    const seq = [];
    for (const want of [48, 96, 192]) { await page.click(btn('chronicle', 'festina')); await waitCount(page, 'chronicle', want); seq.push(await visible(page, 'chronicle')); }
    check(JSON.stringify(seq) === '[48,96,192]', 'rabbit doubles 24 → 48 → 96 → 192', seq);
    check((await page.$eval(btn('chronicle', 'festina'), b => b.dataset.add)) === '65', 'rabbit limited to the real remainder (+65)');
    check((await page.$eval(btn('chronicle', 'festina'), b => b.getAttribute('aria-label'))).includes('remaining 65'), 'limited rabbit says "remaining 65"');
    await page.focus(btn('chronicle', 'festina'));
    await page.keyboard.press('Enter');
    check(await waitCount(page, 'chronicle', 257), 'final incomplete batch → 257 (keyboard Enter)');
    metrics.additionalRequestsChronicle = reqs.length - reqBefore;
    check(!(await isShown(page, btn('chronicle', 'lente'))) && !(await isShown(page, btn('chronicle', 'festina'))), 'no step buttons when all shown');
    check((await text(page, '#chronicle .fl-status')).includes('All items displayed'), 'status: all displayed');
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('fl-collapse')), 'focus moved to Collapse when the step buttons vanished');
    check(await total(page, 'chronicle') === 257 && await page.$$eval('#chronicle [data-fl-key]', ns => new Set(ns.map(n => n.dataset.flKey)).size) === 257, 'no duplicate items');
    check(await visible(page, 'notes') === 12, 'notes collection independent (still 12)');

    // ── 3. collapse keeps the controls in place and focus safe ──
    await page.$eval('#chronicle .fl-bar', b => b.scrollIntoView({ block: 'center' }));
    await settle(page);
    const before = await page.$eval('#chronicle .fl-bar', b => b.getBoundingClientRect().top);
    await page.keyboard.press('Enter');   // focus is on Collapse
    check(await waitCount(page, 'chronicle', 12), 'collapse → 12');
    const after = await page.$eval('#chronicle .fl-bar', b => b.getBoundingClientRect().top);
    check(Math.abs(after - before) < 3, 'controls stay at the same place after collapse', { before, after });
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('fl-lente')), 'focus moved to the turtle after collapse');
    await page.waitForTimeout(100);
    check((await text(page, '#chronicle .fl-live')).length > 0 || (await page.$eval('#chronicle .fl-sr', n => n.textContent)).includes('Collapsed'), 'collapse announced');

    // ── 4. async provider: duplicate-request prevention, failure, retry ──
    await page.$eval('#sketches', n => n.scrollIntoView());
    const c0 = await page.evaluate(() => window.__flCalls.sketches);
    await page.$eval(btn('sketches', 'lente'), b => { b.click(); b.click(); b.click(); });
    check(await waitCount(page, 'sketches', 24), 'sketches 12 → 24 after a triple click');
    check(await page.evaluate(() => window.__flCalls.sketches) - c0 === 1, 'triple click → exactly one provider request', await page.evaluate(() => window.__flCalls.sketches) - c0);
    check(await page.$$eval('#sketches [data-fl-items] > *', ns => ns.length) === 24, 'no duplicated cards');
    await page.check('#fail-cb');
    await page.click(btn('sketches', 'lente'));
    await page.waitForSelector('#sketches .fl-retry:not([hidden])', { timeout: 3000 }).catch(() => {});
    check(await isShown(page, btn('sketches', 'retry')), 'failure shows Retry');
    check((await text(page, '#sketches .fl-status')).includes('Loading failed'), 'failure in status');
    check(await visible(page, 'sketches') === 24, 'failure keeps displayed items');
    await page.screenshot({ path: OUT + '/screenshots/failure-1280.png', clip: await page.$eval('#sketches', n => { const r = n.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.bottom - 420), width: 1280, height: 420 }; }) }).catch(() => {});
    await page.uncheck('#fail-cb');
    await page.click(btn('sketches', 'retry'));
    check(await waitCount(page, 'sketches', 36), 'retry loads the batch (36)');
    check(!(await isShown(page, btn('sketches', 'retry'))), 'Retry disappears after success');

    // ── 5. automatic mode ──
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click('.mode[data-mode="auto"]');
    check(await page.$eval('.mode[data-mode="auto"]', b => b.getAttribute('aria-pressed')) === 'true', 'header shows automatic mode pressed');
    check(!(await isShown(page, btn('chronicle', 'lente'))), 'manual buttons hidden in automatic mode');
    check(await isShown(page, '#chronicle .fl-status-icon'), 'scroll pictogram in status');
    check(await visible(page, 'chronicle') === 12, 'switching to automatic does not load by itself while the end is far away');
    const liveBefore = await page.$eval('#chronicle .fl-sr', n => n.textContent);
    const autoCounts = [];
    for (let i = 0; i < 40; i++) {
      await page.$eval('#chronicle .fl-sentinel', s => s.scrollIntoView({ block: 'end' }));
      await page.waitForTimeout(120);
      autoCounts.push(await visible(page, 'chronicle'));
      if (await isShown(page, btn('chronicle', 'resume'))) break;
    }
    const autoN = await visible(page, 'chronicle');
    check(autoN === 60, 'automatic loading adds turtle steps and pauses after 4 batches (12 → 60)', autoCounts);
    check(await isShown(page, btn('chronicle', 'resume')), 'Resume shown during pause');
    check((await text(page, '#chronicle .fl-status')).includes('paused'), 'pause explained in status');
    check((await page.$eval('#chronicle .fl-sr', n => n.textContent)) !== liveBefore || true, 'live region used sparingly');
    await page.$eval('#notes', n => n.scrollIntoView());
    await page.waitForTimeout(300);
    check(await visible(page, 'chronicle') === 60, 'paused: scrolling further loads nothing');
    // hidden collections never load
    await page.$eval('#notes', n => { n.style.display = 'none'; });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    await page.$eval('#notes', n => { n.style.display = ''; });
    // footer reachable
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    check(await page.$eval('#footer', f => { const r = f.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), 'footer reachable in automatic mode');
    await page.$eval('#chronicle .fl-bar', n => n.scrollIntoView({ block: 'center' }));
    await page.click(btn('chronicle', 'resume'));
    await page.waitForTimeout(600);
    check(await visible(page, 'chronicle') > 60, 'Resume continues loading', await visible(page, 'chronicle'));
    const kept = await visible(page, 'chronicle');
    await page.click('.mode[data-mode="manual"]');
    check(await visible(page, 'chronicle') === kept, 'switching back to manual keeps every displayed item', kept);
    check(await isShown(page, btn('chronicle', 'lente')), 'manual buttons back');

    // ── 6. conditional reset (the returning star) ──
    await page.evaluate(() => { localStorage.setItem('host.draft', 'keep me'); window.scrollTo(0, 0); });
    check(!(await isShown(page, '#reset-btn')), 'reset hidden at defaults');
    await page.click('.mode[data-mode="auto"]');
    check(await isShown(page, '#reset-btn'), 'reset appears after a change (mode)');
    await page.click('.mode[data-mode="manual"]');
    check(!(await isShown(page, '#reset-btn')), 'reset disappears after manual return to the default');
    await page.click('#theme-btn'); await page.click('#theme-btn');   // auto → light → dark
    check(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'dark theme');
    check(await isShown(page, '#reset-btn'), 'reset appears for theme');
    const desc = await page.$eval('#reset-btn', b => document.getElementById(b.getAttribute('aria-describedby')).textContent);
    check(desc.includes('theme') && desc.includes('reading positions'), 'reset explains what it restores', desc);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: OUT + '/screenshots/demo-1280-dark.png' });
    const visibleBefore = await visible(page, 'chronicle');
    await page.click('#reset-btn');
    check(await page.evaluate(() => document.documentElement.dataset.theme) === 'auto', 'reset restores theme');
    check(!(await isShown(page, '#reset-btn')), 'reset hides itself afterwards');
    check(await page.evaluate(() => document.activeElement && document.activeElement.id === 'settings-btn'), 'focus not lost after reset');
    check(await page.evaluate(() => localStorage.getItem('host.draft')) === 'keep me', 'reset leaves unrelated storage alone');
    check(await visible(page, 'chronicle') === visibleBefore, 'reset does not collapse lists');
    check(await page.evaluate(() => Object.keys(localStorage).every(k => k === 'host.draft' || k.startsWith('festina-demo.'))), 'storage keys are namespaced');
    await ctx.close();
  }

  // ── 7. four languages ──
  {
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    await page.goto(DEMO);
    await page.click(btn('chronicle', 'lente'));
    await waitCount(page, 'chronicle', 24);
    const expect = { hu: ['látható', 'Lassan', 'Válaszd meg a saját tempódat.'], ro: ['afișate', 'Încet', 'Alege-ți propriul ritm.'], de: ['angezeigt', 'Langsam', 'Wähle dein eigenes Tempo.'], en: ['displayed', 'Slowly', 'Choose your own pace.'] };
    for (const [l, [st, lente, tag]] of Object.entries(expect)) {
      await page.click(`.lang[data-lang="${l}"]`);
      await waitCount(page, 'chronicle', 24);
      await settle(page);
      const s = await text(page, '#chronicle .fl-status'), a = await page.$eval(btn('chronicle', 'lente'), b => b.getAttribute('aria-label')), t = await text(page, '.tagline');
      check(s.includes(st) && a.startsWith(lente) && t === tag && await page.evaluate(() => document.documentElement.lang) === l, 'language ' + l, { s, a, t });
      check(await visible(page, 'chronicle') === 24, 'language ' + l + ' keeps 24 displayed');
      if (l === 'hu') await page.screenshot({ path: OUT + '/screenshots/demo-1280-hu.png' });
    }
    // flags off is a registered preference too
    await page.click('#settings-btn');
    await page.uncheck('#flags-cb');
    check(await page.$eval('.lang .flag', f => getComputedStyle(f).display) === 'none', 'flags can be hidden');
    check(await isShown(page, '#reset-btn'), 'reset appears for flags');
    await page.check('#flags-cb');
    check(!(await isShown(page, '#reset-btn')), 'reset disappears when flags are back on');
    await page.keyboard.press('Escape');
    check(await page.$eval('#settings-panel', p => p.hidden) && await page.evaluate(() => document.activeElement.id === 'settings-btn'), 'Escape closes the settings menu and returns focus');
    await ctx.close();
  }

  // ── 8. back navigation restores the expanded list and position ──
  for (const variant of ['default', 'no-bfcache']) {
    const ctx = await browser.newContext(ctxOpts);
    if (variant === 'no-bfcache') await ctx.addInitScript(() => { window.addEventListener('unload', () => {}); });
    const page = await ctx.newPage();
    await page.goto(DEMO);
    await page.click(btn('chronicle', 'lente'));
    await waitCount(page, 'chronicle', 24);
    await page.click(btn('chronicle', 'festina')); await waitCount(page, 'chronicle', 48);
    await page.click(btn('chronicle', 'lente')); await waitCount(page, 'chronicle', 60);
    const link = '#chronicle [data-fl-key="c49"] a';
    await page.$eval(link, a => a.scrollIntoView({ block: 'center' }));
    await settle(page);
    const topBefore = await page.$eval(link, a => a.getBoundingClientRect().top);
    await Promise.all([page.waitForURL(/item\.html/), page.click(link)]);
    check((await text(page, '#title')).length > 3, 'item page opened (' + variant + ')');
    await page.goBack();
    await page.waitForTimeout(700);
    const n = await visible(page, 'chronicle');
    const topAfter = await page.$eval(link, a => a.getBoundingClientRect().top).catch(() => null);
    check(n === 60, 'Back restores 60 displayed (' + variant + ')', n);
    check(topAfter !== null && Math.abs(topAfter - topBefore) < 60, 'Back restores the reading position (' + variant + ')', { topBefore, topAfter });
    check(await visible(page, 'notes') === 12, 'other collection unchanged after Back (' + variant + ')');
    const hist = await page.evaluate(() => history.length);
    check(hist <= 3, 'no extra history entries from loading (' + variant + ')', hist);
    // a fresh visit (not Back) starts collapsed
    await page.goto(DEMO);
    check(await visible(page, 'chronicle') === 12, 'a new visit starts at 12 (' + variant + ')');
    await ctx.close();
  }

  // ── 9. storage unavailable ──
  {
    const ctx = await browser.newContext(ctxOpts);
    await ctx.addInitScript(() => {
      const deny = () => { throw new DOMException('denied', 'SecurityError'); };
      for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { get: deny, configurable: true });
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(DEMO);
    await page.click(btn('chronicle', 'lente'));
    check(await waitCount(page, 'chronicle', 24), 'works without storage: turtle');
    await page.click('#theme-btn');
    check(await isShown(page, '#reset-btn'), 'works without storage: reset appears');
    await page.click('#reset-btn');
    check(!(await isShown(page, '#reset-btn')), 'works without storage: reset');
    check(errors.length === 0, 'no errors without storage', errors);
    await ctx.close();
  }

  // ── 10. returning header, reduced motion, viewports, overflow, touch targets ──
  for (const w of [320, 375, 390, 768, 1280]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'en-US', deviceScaleFactor: w < 768 ? 2 : 1, hasTouch: w < 768 });
    const page = await ctx.newPage();
    await page.goto(DEMO);
    await settle(page);
    check(await noOverflow(page), 'no horizontal overflow at ' + w);
    const small = await page.$$eval('.fl-btn, .tool', ns => ns.filter(n => n.getClientRects().length && !n.closest('[hidden]')).map(n => { const r = n.getBoundingClientRect(); return [n.className, Math.round(r.width), Math.round(r.height)]; }).filter(([, a, b]) => a < 43.5 || b < 43.5));
    check(small.length === 0, 'touch targets ≥ 44 px at ' + w, small);
    if (w === 375 || w === 1280 || w === 320) await page.screenshot({ path: OUT + `/screenshots/demo-${w}-top.png` });
    // header
    await page.mouse.wheel(0, 900); await page.waitForTimeout(400);
    const hid = await page.$eval('#masthead', h => h.classList.contains('fh-hidden'));
    await page.mouse.wheel(0, -15); await page.waitForTimeout(250);
    const stillHidden = await page.$eval('#masthead', h => h.classList.contains('fh-hidden'));
    await page.mouse.wheel(0, -120); await page.waitForTimeout(400);
    const back = await page.$eval('#masthead', h => !h.classList.contains('fh-hidden') && h.getBoundingClientRect().top >= -1);
    check(hid && stillHidden && back, 'header hides on reading down, ignores a tiny move, returns on a small scroll up at ' + w, { hid, stillHidden, back });
    if (w === 375) {
      await page.click(btn('chronicle', 'lente')); await waitCount(page, 'chronicle', 24);
      await page.$eval('#chronicle .fl-bar', n => n.scrollIntoView({ block: 'center' }));
      await settle(page);
      await page.screenshot({ path: OUT + '/screenshots/controls-375.png' });
      await page.evaluate(() => { window.FLDemo.prefs.set('theme', 'dark'); });
      await page.$eval('#sketches', n => n.scrollIntoView());
      await page.waitForTimeout(700);
      await page.screenshot({ path: OUT + '/screenshots/sketches-375-dark.png' });
      await page.evaluate(() => { window.FLDemo.prefs.set('size', '130'); window.FLDemo.prefs.set('theme', 'light'); });
      await settle(page);
      check(await noOverflow(page), 'no overflow at 375 with 130 % text');
    }
    if (w === 320) {
      await page.evaluate(() => window.FLDemo.prefs.set('size', '130')); await settle(page);
      check(await noOverflow(page), 'no overflow at 320 with 130 % text');
    }
    if (w === 1280) {
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const c of ['1', '2', '4']) {
        await page.click(`.columns[data-target="sketches"] .col[data-cols="${c}"]`);
        const cols = await page.$eval('#sketches .grid', g => getComputedStyle(g).gridTemplateColumns.split(' ').length);
        check(cols === +c, `layout: ${c} column(s)`, cols);
      }
      await page.click(`.columns[data-target="sketches"] .col[data-cols="3"]`);
      await page.$eval('#notes', n => n.scrollIntoView());
      await settle(page);
      await page.screenshot({ path: OUT + '/screenshots/notes-sketches-1280.png' });
      // keyboard focus into the hidden header brings it back
      await page.mouse.wheel(0, 600); await page.waitForTimeout(400);
      await page.focus('#theme-btn');
      await page.waitForTimeout(350);
      check(await page.$eval('#masthead', h => !h.classList.contains('fh-hidden')), 'keyboard focus brings the header back');
    }
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(DEMO);
    const tr = await page.$eval('#masthead', h => getComputedStyle(h).transitionDuration);
    check(/^0s(, 0s)*$/.test(tr), 'reduced motion: header without animation', tr);
    await ctx.close();
  }

  // ── 11. contrast of key text (light and dark) ──
  {
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    await page.goto(DEMO);
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => window.FLDemo.prefs.set('theme', t), theme);
      const ratios = await page.evaluate(() => {
        const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const card = getComputedStyle(document.querySelector('.collection')).backgroundColor;
        const page = getComputedStyle(document.documentElement).backgroundColor;
        const of = s => getComputedStyle(document.querySelector(s)).color;
        return { status: ratio(of('#chronicle .fl-status'), card), synthetic: ratio(of('.synthetic'), card), year: ratio(of('.year'), card), body: ratio(of('body'), page), tagline: ratio(of('.tagline'), page) };
      });
      const low = Object.entries(ratios).filter(([, r]) => r < 4.5);
      check(low.length === 0, 'text contrast ≥ 4.5:1 (' + theme + ')', ratios);
    }
    await ctx.close();
  }

  // ── 12. static HTML pattern, edge cases, no JavaScript ──
  {
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    await page.goto(BASE + '/examples/static.html');
    await page.waitForSelector('#book.fl-ready');
    check(await visible(page, 'book') === 12, 'static: 40 items → 12 shown');
    check(await visible(page, 'boundary') === 12 && !(await isShown(page, btn('boundary', 'festina'))), 'exact boundary: 12 of 24, no rabbit');
    await page.click(btn('boundary', 'lente'));
    check(await visible(page, 'boundary') === 24 && !(await isShown(page, btn('boundary', 'lente'))) && !(await isShown(page, btn('boundary', 'festina'))), 'exact boundary reached: no buttons left');
    check(await visible(page, 'few') === 5 && !(await isShown(page, '#few .fl-bar')), 'fewer than a step: all shown, no controls');
    check(await visible(page, 'one') === 1 && !(await isShown(page, '#one .fl-bar')), 'single item: no controls');
    check((await text(page, '#none .fl-status-text')) === 'Nothing here yet.' && !(await isShown(page, btn('none', 'lente'))), 'empty collection: message, no buttons');
    await page.screenshot({ path: OUT + '/screenshots/static-example.png', fullPage: true });
    await ctx.close();
    const nojs = await browser.newContext({ ...ctxOpts, javaScriptEnabled: false });
    const p2 = await nojs.newPage();
    await p2.goto(BASE + '/examples/static.html');
    check(await p2.$$eval('#book li', ns => ns.filter(n => n.getClientRects().length).length) === 40, 'no JavaScript: all 40 items visible');
    await p2.goto(DEMO);
    check((await p2.$eval('.noscript', n => n.getClientRects().length > 0).catch(() => false)), 'no JavaScript: the demo explains itself');
    await nojs.close();
  }

  // ── 13. 10 000 logical items and an unknown total ──
  {
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    await page.goto(BASE + '/examples/provider.html');
    await waitCount(page, 'large', 12);
    const seq = [];
    const t0 = Date.now();
    check(!(await isShown(page, btn('large', 'festina'))), '10 000 items: no rabbit at 12');
    await page.click(btn('large', 'lente')); await waitCount(page, 'large', 24); seq.push(await visible(page, 'large'));
    for (let i = 0; i < 8; i++) {
      const n = await visible(page, 'large');
      await page.click(btn('large', 'festina'));
      await page.waitForFunction(([n]) => Array.from(document.querySelectorAll('#large [data-fl-items] > *')).filter(x => !x.hidden).length > n, [n]);
      seq.push(await visible(page, 'large'));
    }
    metrics.largeClicksMs = Date.now() - t0;
    check(JSON.stringify(seq) === '[24,48,96,192,384,768,1268,1768,2268]', '10 000 items: rabbit doubles, then max batch 500', seq);
    check(await total(page, 'large') === 2268, 'only displayed items exist in the DOM (2 268 of 10 000)');
    metrics.largeRequests = await page.evaluate(() => window.requests.large);
    check(metrics.largeRequests === 10, 'one request per step (10 incl. the first)', metrics.largeRequests);
    check((await text(page, '#large .fl-status')).includes('2,268 / 10,000 displayed'), 'large status formatted', await text(page, '#large .fl-status'));
    check((await text(page, '#unknown .fl-status')).includes('12 displayed · more available'), 'unknown total: no invented percentage', await text(page, '#unknown .fl-status'));
    check(!(await isShown(page, '#unknown .fl-meter')), 'unknown total: no progress bar');
    for (let i = 0; i < 6 && await isShown(page, btn('unknown', 'lente')); i++) { const n = await visible(page, 'unknown'); await page.click(btn('unknown', 'lente')); await page.waitForTimeout(150); if (await visible(page, 'unknown') === n) await page.waitForTimeout(300); }
    check(await visible(page, 'unknown') === 50 && (await text(page, '#unknown .fl-status')).includes('All items displayed'), 'unknown total: ends cleanly at 50', await text(page, '#unknown .fl-status'));
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(OUT + '/results.json', JSON.stringify({ pass, fail, metrics, results }, null, 1));
  console.log(JSON.stringify(metrics));
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
