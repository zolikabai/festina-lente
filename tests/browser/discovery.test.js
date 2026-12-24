// Festina Lente — tests of the demonstration's three worlds: year, today, Memoria, links, flags. Browser emulation only.
'use strict';
const LIST = 'proverbs', WORLD = 'proverbia', ROW = '.proverb a';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs');
// one after the other: the tests share the machine with other services
const each = async (list, f) => { const r = []; let i = 0; for (const x of list) r.push(await f(x, i++)); return r; };
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp/festina-out';
fs.mkdirSync(OUT + '/screenshots', { recursive: true });
let pass = 0, fail = 0; const results = [];
function check(ok, name, info) { results.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info).slice(0, 600) : '')); } }
const LOCALE = { en: 'en-GB', hu: 'hu-HU', ro: 'ro-RO', de: 'de-DE' };
const shown = (p, id) => p.evaluate(id => FestinaLente.get(document.getElementById(id)).shown, id);
const until = (p, id, n) => p.waitForFunction(([id, n]) => { const c = FestinaLente.get(document.getElementById(id)); return c && c.shown === n; }, [id, n], { timeout: 6000 }).then(() => true, () => false);
const box = (p, s) => p.$eval(s, n => { const r = n.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: r.left, width: r.width }; });

(async () => {
  const browser = await pw[ENGINE].launch(), errors = [], outside = [];
  async function open(url, opt, now) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 800 }, locale: 'en-GB', hasTouch: true }, opt)), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(url + ' ' + e)); p.on('console', m => { if (m.type() === 'error') errors.push(url + ' ' + m.text()); });
    p.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
    if (now) await p.clock.setFixedTime(new Date(now));
    await p.goto(BASE + url); await p.waitForFunction(n => window.FestinaLente && FestinaLente.instances().length >= n, 3); await p.waitForTimeout(200); return p;
  }
  const sections = {
    async reading() {   // the owner's case on the real page: rabbit pressed while the controls are near the top of the screen
      for (const [hash, id, from, to, kind] of [...([['', 'proverbs', 24, 48, 'festina'], ['', 'proverbs', 12, 24, 'lente']]), ['#memoria', 'memoria-art', 24, 48, 'festina'], ['#memoria', 'memoria-art', 12, 24, 'lente'], ['#memoria', 'memoria-words', 4, 8, 'lente']]) {
        const p = await open('/demo/' + hash); await p.evaluate(([id, n]) => { const c = FestinaLente.get(document.getElementById(id)); return c.ready.then(() => c.expandTo(n, { quiet: true })); }, [id, from]); await until(p, id, from); await p.waitForTimeout(300);
        await p.evaluate(id => { const c = FestinaLente.get(document.getElementById(id)); scrollTo({ top: scrollY + c.bar.getBoundingClientRect().top - 6, behavior: 'instant' }); }, id); await p.waitForTimeout(300);
        // like a person: press only once the header has slid away and the button itself is under the finger
        const free = await p.waitForFunction(s => { const n = document.querySelector(s), r = n.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && n.contains(e); }, '#' + id + ' .fl-' + kind, { timeout: 6000 }).then(() => true, () => false);
        check(free, id + ': the header leaves the button free'); const b = await (await p.$('#' + id + ' .fl-' + kind)).boundingBox(); await p.evaluate(() => { window.__ev = []; for (const k of ['touchstart', 'click']) addEventListener(k, e => __ev.push(k + ':' + (e.target.className || e.target.tagName)), true); });
        await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); const done = await until(p, id, to);
        if (!done) { check(false, id + ': the tap did not show ' + to + ' items', await p.evaluate(id => { const c = FestinaLente.get(document.getElementById(id)); return { shown: c.shown, nodes: c.nodes.length, events: __ev, bar: c.bar.innerText, y: scrollY }; }, id)); await p.context().close(); continue; }
        await p.waitForTimeout(700);
        const r = await p.evaluate(([id, n]) => { const c = FestinaLente.get(document.getElementById(id)), x = c.nodes[n].getBoundingClientRect(); return { firstNewTop: Math.round(x.top), h: innerHeight }; }, [id, from]);
        check(r.firstNewTop >= -2 && r.firstNewTop < r.h * .6, `${id}: after ${from} → ${to} item ${from + 1} comes next`, r); await p.context().close();
      }
    },
    async flags() {
      for (const scheme of ['light', 'dark']) {
        const p = await open('/demo/', { viewport: { width: 1280, height: 800 }, colorScheme: scheme });
        const f = await p.$$eval('.lang', bs => bs.map(b => { const i = b.querySelector('img.flag'), r = i.getBoundingClientRect(); return { src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, ratio: +(r.width / r.height).toFixed(2), alt: i.getAttribute('alt'), code: b.querySelector('.code').textContent, name: b.getAttribute('aria-label') }; }));
        check(f.length === 4 && f.every(x => x.ok && Math.abs(x.ratio - 4 / 3) < .03 && x.alt === '' && x.src.endsWith('.svg') && x.name) && f.map(x => x.code).join() === 'EN,HU,RO,DE', 'four local SVG flags, hidden from assistive technology, ' + scheme, f);
        check(!/[\u{1F1E6}-\u{1F1FF}]/u.test(await p.content()), 'no emoji flags left in the page'); if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/flags-' + scheme + '.png', clip: { x: 0, y: 0, width: 1280, height: 70 } });
        await p.click('#settings-btn'); await p.uncheck('#flags-cb'); check(!(await p.isVisible('.lang .flag')) && await p.isVisible('.lang .code') && await p.isVisible('#reset-btn'), 'flags off: codes stay, reset appears'); await p.reload(); await p.waitForTimeout(300); check(!(await p.isVisible('.lang .flag')), 'the choice is remembered'); await p.click('#reset-btn'); check(await p.isVisible('.lang .flag'), 'reset brings the flags back'); await p.context().close();
      }
    },
    async memoria() {
      const p = await open('/demo/#memoria', { locale: 'hu-HU' }); check(await p.isVisible('#memoria') && !(await p.isVisible('#' + WORLD)) && await p.getAttribute('[data-go="memoria"]', 'aria-current') === 'true', '#memoria opens Memoria');
      await p.evaluate(() => { for (const id of ['memoria-words', 'memoria-art']) FestinaLente.get(document.getElementById(id)).expandTo(99, { quiet: true }); }); await p.waitForTimeout(200);
      const w = await p.evaluate(() => FLMemoria.words.filter(x => x.lang === 'hu').map(x => { const n = document.getElementById(x.id), q = n.querySelector('blockquote'); return { id: x.id, same: Array.from(q.children, c => c.textContent).join('|') === x.text.join('|'), lang: q.lang === x.lang, author: n.querySelector('.who').textContent === x.author, tr: n.querySelectorAll('blockquote').length === 1 && !('tr' in x) && n.querySelectorAll('details').length === 1, src: !!n.querySelector('a[href="' + x.src + '"]') }; }));
      check(w.length === 12 && w.every(x => x.same && x.lang && x.author && x.tr && x.src), 'originals unchanged, language marked, no translation', w.filter(x => !(x.same && x.lang && x.author && x.tr && x.src)));
      for (let i = 0; i < 72; i++) { await p.evaluate(i => document.querySelectorAll('.art')[i].scrollIntoView({ block: 'center' }), i); await p.waitForTimeout(60); } await p.waitForFunction(() => Array.from(document.querySelectorAll('.art img')).every(i => i.complete && i.naturalWidth), null, { timeout: 8000 }).catch(() => {});
      const a = await p.$$eval('.art', ns => Promise.all(ns.map(async n => { const i = n.querySelector('img'), real = await createImageBitmap(await (await fetch(i.currentSrc)).blob());   // the pixels of the file itself: naturalWidth is rounded
        return { ok: i.complete && i.naturalWidth > 0 && i.alt.length > 30 && i.loading === 'lazy' && Math.abs(real.height - real.width * i.getAttribute('height') / i.getAttribute('width')) <= 1, credit: n.querySelectorAll('.meta').length === 2 && /Metropolitan/.test(n.textContent), src: i.currentSrc.split('/').pop() }; })));
      check(a.length === 72 && new Set(a.map(x => x.src)).size === 72 && a.every(x => x.ok && x.credit), '72 different images: loaded, described, credited, size declared', a.filter(x => !(x.ok && x.credit)));
      await p.evaluate(() => document.querySelector('.lang[data-lang="de"]').click()); await p.waitForTimeout(300); check(/Worte/.test(await p.textContent('#words-h')) && await shown(p, 'memoria-words') === 4 && await shown(p, 'memoria-art') === 72 && await p.isVisible('#memoria'), 'changing the language keeps the world and the gallery, and opens the German collection'); await p.context().close();
    },
    async links() {
      for (const [l, id] of [['ro', 'memoria-thoreau-stream'], ['hu', 'memoria-art-soap-bubbles'], ['de', 'memoria-aesop-chelone'], ['en', 'memoria-arany-csaladi-kor']]) {
        const p = await open('/demo/#' + id, { locale: LOCALE[l] }); await p.waitForTimeout(500); const b = await box(p, '#' + id), h = await box(p, '#masthead');
        check(b.top >= Math.max(0, h.bottom) - 1 && b.top < 300 && await p.evaluate(id => document.activeElement.id === id, id) && await p.evaluate(() => document.documentElement.lang) === l, 'shared link in ' + l + ': ' + id, [b, h]);
        if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/shared-' + l + '-390.png' });
        const ctx = p.context(); if (ENGINE === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write']); await p.click('#' + id + ' .copy'); await p.waitForTimeout(150); const n = await p.textContent('#' + id + ' .copy-note'); check(n.length > 5, 'copying answers in words', n);
        if (ENGINE === 'chromium') check(await p.evaluate(() => navigator.clipboard.readText()) === BASE + '/demo/#' + id, 'the copied link is clean'); await ctx.close();
      }
      const p = await open('/demo/#memoria-nothing-here'); check(await p.isVisible('#memoria') && /not here/.test(await p.textContent('#mem-note')) && await shown(p, 'memoria-words') === 4, 'an unknown entry shows the collection and says so');
      const bad = await open('/demo/#memoria-%E0%A4%A'); check(await bad.isVisible('#memoria'), 'a broken address does no harm');
      // Back and Forward between worlds
      const q = await open('/demo/'); await q.click('#' + LIST + ' .fl-lente'); await until(q, LIST, 24); await q.evaluate(() => document.querySelector('#worlds').scrollIntoView()); await q.waitForTimeout(250); const y = await q.evaluate(() => scrollY);
      await q.click('[data-go="memoria"]'); await q.waitForSelector('#memoria', { state: 'visible' }); await q.waitForTimeout(200); check(Math.abs(await q.evaluate(() => scrollY) - y) < 3, 'changing worlds does not move the page');
      await q.evaluate(() => scrollTo(0, 1500)); await q.waitForTimeout(250); await q.click('[data-go="in-vivo"]', { force: true }).catch(() => {}); await q.waitForTimeout(300); check(await q.isVisible('#in-vivo'), 'In Vivo opens');
      await q.goBack(); await q.waitForTimeout(500); check(await q.isVisible('#memoria') && !(await q.isVisible('#in-vivo')), 'Back: Memoria'); await q.goBack(); await q.waitForTimeout(500); check(await q.isVisible('#' + WORLD) && await shown(q, LIST) === 24, 'Back again: the first list, still at 24'); await q.goForward(); await q.waitForTimeout(500); check(await q.isVisible('#memoria'), 'Forward works');
      // leave for a day's own page and return
      const d = await open('/demo/'); await d.click('#' + LIST + ' .fl-lente'); await until(d, LIST, 24); const link = d.locator('#' + LIST + ' ' + ROW).nth(20); await link.scrollIntoViewIfNeeded(); const top = (await link.boundingBox()).y, words = (await link.locator('.text').textContent()).trim(); await Promise.all([d.waitForURL(/item\.html/), link.click()]); check((await d.textContent('#title')).includes(words), 'a day has its own page', await d.textContent('#title'));
      await d.goBack(); const ok = await until(d, LIST, 24); await d.waitForTimeout(500); check(ok && Math.abs((await link.boundingBox()).y - top) < 60, 'and Back returns to the same place');
    },
    async pages() {   // layout and screenshots in four languages
      await each([['ro', 320], ['hu', 390], ['de', 390], ['ro', 390], ['en', 390], ['hu', 1280], ['de', 1280], ['ro', 1280], ['en', 1280]], async ([l, w]) => { for (const [name, hash] of [[WORLD, ''], ['memoria', '#memoria'], ['art', '#memoria-art'], ['in-vivo', '#in-vivo']]) {
        const p = await open('/demo/' + hash, { locale: LOCALE[l], viewport: { width: w, height: 844 }, colorScheme: l === 'de' ? 'dark' : 'light', reducedMotion: 'reduce' }); await p.waitForTimeout(500);
        const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: Array.from(document.querySelectorAll('main button, .worlds a, .mem-tools a, summary')).filter(b => b.getClientRects().length && b.getBoundingClientRect().height < 43.5).map(b => b.textContent), junk: (document.querySelector('main').innerText.match(/undefined|\{[a-z]\}|\bnull\b/) || [])[0] }));
        check(r.over <= 1 && !r.small.length && !r.junk, `${name} ${l} ${w}: fits, targets ≥ 44 px`, r);
        if (ENGINE === 'chromium') await p.screenshot({ path: `${OUT}/screenshots/${name}-${l}-${w}.png`, fullPage: name !== 'art' }); await p.context().close();
      } });
    }
  };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(sections);
  await each(only, n => sections[n]().catch(e => check(false, 'section ' + n + ' stopped', String(e).slice(0, 500))).then(async () => { for (const c of browser.contexts()) await c.close(); }));
  check(!errors.length, 'no page or console errors', errors.slice(0, 4)); check(!outside.length, 'no external requests', [...new Set(outside)].slice(0, 5));
  await browser.close(); fs.writeFileSync(`${OUT}/discovery-${ENGINE}.json`, JSON.stringify({ engine: ENGINE, base: BASE, pass, fail, results }, null, 1));
  console.log(`discovery [${ENGINE}]: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
