// Festina Lente — tests of the public website as it is published (the folder made by tools/build-public.js).
// ENGINE: chromium (default) · firefox · webkit. BASE: where that folder is served. COPY: the address given with --copy, when the folder is a copy for a second address.
'use strict';
const PATHS = require('../../site/paths.js');   // other projects: their names and addresses are the same in every language
const LIST = 'proverbs', WORLD = 'proverbia', ROW = '.proverb a';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs');
// one after the other: the tests share the machine with other services
const each = async (list, f) => { const r = []; let i = 0; for (const x of list) r.push(await f(x, i++)); return r; };
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp/festina-out', LIVE = /^https:/.test(BASE);
fs.mkdirSync(OUT + '/screenshots', { recursive: true });
let pass = 0, fail = 0; const results = [];
function check(ok, name, info) { results.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info).slice(0, 700) : '')); } }
const COPY = process.env.COPY || '', ORIGINAL = 'https://festina-lente.kabai.name/';
const PAGES = { landing: '/', demo: '/demo/', playground: '/playground/', docs: '/docs/', about: '/about/' };
const LOCALE = { en: 'en-GB', hu: 'hu-HU', ro: 'ro-RO', de: 'de-DE' };
const QUESTION = { en: 'What if the internet', hu: 'Mi lenne, ha', ro: 'Cum ar fi dacă', de: 'Wie wäre es' };
// the annual list has as many items as the current year has days (it had 257 before); so does the landing page
const Y = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', year: 'numeric' }).format(new Date())), DAYS = Y % 4 || (Y % 100 === 0 && Y % 400) ? 365 : 366;
const visible = (p, s) => p.$eval(s + ' [data-fl-items]', l => Array.from(l.children).filter(n => n.getClientRects().length).length);
const waitCount = (p, s, n) => p.waitForFunction(([s, n]) => { const l = document.querySelector(s + ' [data-fl-items]'); return l && Array.from(l.children).filter(x => x.getClientRects().length).length === n; }, [s, n], { timeout: 8000 }).then(() => true, () => false);

(async () => {
  const browser = await pw[ENGINE].launch(), errors = [], bad = [], outside = [];
  async function open(url, opt, prep) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, locale: 'en-GB' }, opt)), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(url + ' ' + e)); p.on('console', m => { if (m.type() === 'error') errors.push(url + ' ' + m.text()); });
    p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    p.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
    if (prep) await prep(p); await p.goto(BASE + url); return p;
  }
  // what a reader sees: visible text pieces, without code and language names
  const words = p => p.evaluate(() => { const out = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode, e = n.parentElement, s = n.textContent.trim(); if (s.length > 3 && /[a-z]{3}/i.test(s) && e.getClientRects().length && !e.closest('pre,code,script,style,noscript,.lang,[lang="hu"]:not(html),dd[lang],.place')) out.add(s); }
    document.querySelectorAll('[aria-label]').forEach(e => { if (e.getClientRects().length && !e.closest('.lang')) out.add(e.getAttribute('aria-label')); }); return [...out]; });

  const sections = {
    async languages() {
      const seen = {};
      for (const [name, url] of Object.entries(PAGES)) {
        seen[name] = {};
        await each(Object.keys(LOCALE), async l => {
          const p = await open(url, { locale: LOCALE[l], viewport: { width: 390, height: 844 } }); await p.waitForTimeout(500);
          const r = await p.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, robots: !!document.querySelector('meta[name=robots]'), junk: (Array.from(document.querySelectorAll('header, main > *:not(pre), footer')).map(n => { const c = n.cloneNode(true); c.querySelectorAll('pre, script, style, noscript').forEach(x => x.remove()); return c.textContent; }).join(' ').match(/undefined|\{\w+\}|\bnull\b/) || [])[0], empty: Array.from(document.querySelectorAll('[data-t]')).filter(n => !n.textContent.trim()).map(n => n.dataset.t) }));
          check(r.lang === l && r.robots === !!COPY && !r.junk && !r.empty.length && r.title.startsWith('Festina Lente — '), name + ' follows a ' + l + ' browser', r);
          seen[name][l] = { words: await words(p), title: r.title };
          if (name === 'landing') check((await p.textContent('.question')).startsWith(QUESTION[l]), 'opening question in ' + l);
          if (ENGINE === 'chromium') await p.screenshot({ path: `${OUT}/screenshots/${name}-${l}-390.png` });
          await p.context().close();
        });
        const same = {};
        for (const l of ['hu', 'ro', 'de']) { same[l] = seen[name][l].words.filter(w => seen[name].en.words.includes(w) && !PATHS.some(x => x.name === w) && !/^(Festina Lente|Zoltán Kabai|English|Magyar|Română|Deutsch|LENTE|FESTINA|SCROLL|Demo|Csak lassan.*|№.*|FABULA|PROVERBIA|MEMORIA|IN VIVO|Modern|Editorial|JavaScript|Code|Tablet|Lumen & Vale|Tihaláz|Stillbrook|Podul Verde|Sonnhalde|Elderbridge|Mézeskút)$/.test(w)); check(!same[l].length && seen[name][l].title !== seen[name].en.title, name + ': no English left in ' + l, [same[l], seen[name][l].title]); }
      }
    },
    async choice() {
      const p = await open('/', { locale: 'fr-FR' }); check(await p.evaluate(() => document.documentElement.lang) === 'en', 'unsupported browser language: English');
      await p.click('[data-lang="ro"]'); await p.click('#theme-btn'); await p.click('#theme-btn');
      for (const u of Object.values(PAGES).concat('/demo/item.html?c=notes&i=3')) { await p.goto(BASE + u); check(await p.evaluate(() => document.documentElement.lang + document.documentElement.dataset.theme) === 'rodark', 'chosen language and theme are kept at ' + u); }
    },
    async firstScreen() {
      for (const [w, h] of [[390, 664], [360, 640], [430, 740], [320, 568]]) for (const l of ['de', 'ro', 'hu', 'en']) {
        const p = await open('/', { locale: LOCALE[l], viewport: { width: w, height: h }, hasTouch: true }); await waitCount(p, '#flakes', 12);
        const r = await p.evaluate(() => { const b = s => Math.round(document.querySelector(s).getBoundingClientRect().bottom); return { q: b('.question'), road: b('.walker.turtle'), turtle: b('#flakes .fl-lente'), h: innerHeight }; });
        check(r.q < r.h && r.road < r.h && (w === 320 || r.turtle <= r.h), `first screen ${w} × ${h} ${l}: purpose and a turtle to press`, r);
        if (ENGINE === 'chromium') await p.screenshot({ path: `${OUT}/screenshots/first-${w}-${l}.png` });
        if (l === 'ro') { check(new RegExp('12.*' + DAYS + '.*' + (DAYS - 12)).test(await p.textContent('#flakes .fl-status')), 'one snowflake for every day of the year'); await p.tap('#flakes .fl-lente'); check(await waitCount(p, '#flakes', 24), 'one tap: 24 snowflakes at ' + w); }
        await p.context().close();
      }
    },
    async layout() {
      await each([320, 360, 390, 430, 768, 1280], async w => { for (const scheme of ['light', 'dark']) for (const [name, url] of Object.entries(PAGES)) {
        const p = await open(url, { viewport: { width: w, height: 800 }, locale: 'de-DE', colorScheme: scheme }); await p.waitForTimeout(250);
        const r = await p.evaluate(() => {
          const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
          const bg = n => { for (; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] === 1) return c; } return [255, 255, 255]; };
          const ratio = n => { const x = lum(rgb(getComputedStyle(n).color)), y = lum(bg(n)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, vis = n => n.getClientRects().length && n.textContent.trim();
          return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: Array.from(document.querySelectorAll('button, nav a, summary, .land-links a')).filter(b => vis(b) && b.getBoundingClientRect().height < 43.5).map(b => b.textContent),
            low: Array.from(document.querySelectorAll('main p, h1, h2, main dd, main code, nav a, .footer p, main .fl-btn')).filter(n => vis(n) && !n.closest('.scene') && ratio(n) < 4.5).map(n => n.textContent.slice(0, 30)) }; });
        check(r.over <= 1 && !r.small.length && !r.low.length, `${name} ${w} px ${scheme}: no overflow, targets ≥ 44 px, contrast ≥ 4.5`, r);
        if (ENGINE === 'chromium' && (w === 1280 || w === 390)) await p.screenshot({ path: `${OUT}/screenshots/${name}-${scheme}-${w}.png`, fullPage: name !== 'playground' });
        await p.context().close();
      } });
    },
    async demo() {
      const p = await open('/demo/', { viewport: { width: 390, height: 800 }, locale: 'ro-RO' }); const C = '#' + LIST, ALL = 72, OTHER = '#memoria-art';
      check(await waitCount(p, C, 12) && await p.evaluate(() => FestinaLente.getMode()) === 'manual', 'demo starts by hand with 12');
      await p.click(C + ' .fl-lente'); await waitCount(p, C, 24); await p.click(C + ' .fl-festina'); check(await waitCount(p, C, 48) && await p.evaluate(s => FestinaLente.get(document.querySelector(s)).shown, OTHER) === 12, 'turtle 24, rabbit 48; the other list is untouched');
      check(new RegExp('48.*' + ALL).test(await p.textContent(C + ' .fl-status')) && new RegExp(ALL - 48).test(await p.textContent(C + ' .fl-status')), 'accurate progress', await p.textContent(C + ' .fl-status'));
      await p.click(C + ' .fl-collapse'); check(await waitCount(p, C, 12), 'collapse');
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('.mode[data-mode="auto"]');
      for (let i = 0; i < 80 && !(await p.$eval(C + ' .fl-resume', b => b.getClientRects().length)); i++) { await p.$eval(C + ' .fl-bar', b => b.scrollIntoView({ block: 'end' })); await p.waitForTimeout(120); }
      check(await visible(p, C) === 60, 'scroll mode rests after four batches', await visible(p, C)); await p.click(C + ' .fl-resume');
      check(await p.waitForFunction(s => FestinaLente.get(document.querySelector(s)).shown > 60, C, { timeout: 5000 }).then(() => true, () => false), 'and continues when asked');
      let reached = false; for (let i = 0; i < 150 && !reached; i++) { await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(150); reached = await p.evaluate(() => { const y = document.querySelector('#footer').getBoundingClientRect(); return y.bottom <= innerHeight + 2; }); if (reached) { await p.waitForTimeout(900); reached = await p.evaluate(() => document.querySelector('#footer').getBoundingClientRect().bottom <= innerHeight + 2); } }
      check(reached, 'the footer can be reached in scroll mode'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('#reset-btn');
      check(await p.evaluate(() => FestinaLente.getMode()) === 'manual', 'reset returns to loading by hand at once');
      const f = await open('/demo/', { viewport: { width: 390, height: 800 } }); const F = C; await waitCount(f, F, 12); await f.click('.prov-try summary'); await f.check('#fail-cb'); await f.click(F + ' .fl-lente'); await f.waitForSelector(F + ' .fl-retry', { state: 'visible' }); await f.uncheck('#fail-cb'); await f.click(F + ' .fl-retry'); check(await waitCount(f, F, 24), 'a failed loading can be repeated');
      const b = await open('/demo/', { viewport: { width: 390, height: 800 } }); await waitCount(b, C, 12); await b.click(C + ' .fl-lente'); await waitCount(b, C, 24); const link = b.locator(C + ' ' + ROW).nth(20); await link.scrollIntoViewIfNeeded(); const top = (await link.boundingBox()).y;
      await Promise.all([b.waitForURL(/item\.html/), link.click()]); await b.goBack(); const back = await waitCount(b, C, 24); await b.waitForTimeout(500); check(back && Math.abs((await link.boundingBox()).y - top) < 60, 'Back returns to the same place', [top, (await link.boundingBox()).y]);
    },
    async keyboard() {
      const p = await open('/', { reducedMotion: 'reduce' }); await waitCount(p, '#flakes', 12); const tab = ENGINE === 'webkit' ? 'Alt+Tab' : 'Tab'; const path = [];
      for (let i = 0; i < 25; i++) { await p.keyboard.press(tab); const c = await p.evaluate(() => { const e = document.activeElement; return { c: e.className, o: parseFloat(getComputedStyle(e).outlineWidth), t: e.textContent.trim().slice(0, 20) }; }); path.push(c); if (/fl-lente/.test(c.c)) break; }
      check(/fl-lente/.test(path[path.length - 1].c) && path.every(x => x.o >= 2), 'keyboard reaches the turtle, focus always visible', path); await p.keyboard.press('Enter'); check(await waitCount(p, '#flakes', 24), 'Enter presses it');
      const a = await p.evaluate(() => ({ snow: getComputedStyle(document.querySelector('.snow')).animationName, unnamed: Array.from(document.querySelectorAll('button, a')).filter(n => n.getClientRects().length && !(n.getAttribute('aria-label') || n.textContent.trim())).length })); check(a.snow === 'none' && !a.unnamed, 'reduced motion respected; every control has a name', a);
    },
    async playground() {
      const p = await open('/playground/', { viewport: { width: 390, height: 800 }, locale: 'ro-RO' }); await waitCount(p, '#frame', 12);
       check(!(await p.$('.fp-dialog, .fp-invite')), 'no game starts by itself');
      for (const g of ['rabbit', 'turtle']) { await p.click('#play-' + g); check(await p.isVisible('.fp-dialog'), g + ' game opens on request'); await p.keyboard.press('Escape'); await p.waitForSelector('.fp-dialog', { state: 'detached' }); await p.click('#play-' + g); await p.click('.fp-main'); await p.click('.fp-skip'); check(await p.waitForSelector('.fp-dialog', { state: 'detached', timeout: 3000 }).then(() => true, () => false) && await p.evaluate(() => document.activeElement.id) === 'play-' + g, g + ': Escape and Skip leave, focus returns'); }
      await p.$eval('[data-field="theme"][data-value="modern"]', b => b.click()); check((await p.textContent('#code')).includes('data-fl-theme="modern"'), 'the code follows the settings'); await p.$eval('#reset', b => b.click()); check(!(await p.textContent('#code')).includes('modern'), 'reset');
    },
    async sharing() {   // what a link preview reads: the file as sent, without running anything
      const SITE = ORIGINAL, get = async u => (await (await browser.newContext()).request.get(BASE + u)), titles = new Set();
      const all = ['en', 'hu', 'ro', 'de'].flatMap(l => ['', 'about/', 'demo/', 'playground/', 'docs/', 'proverbia/', 'memoria/', 'gallery/'].map(u => [l + '/' + u, l]));
      for (const [u, l] of all) { const h = await (await get('/' + u)).text(), m = n => (h.match(new RegExp('(?:property|name)="' + n + '" content="([^"]*)"')) || [])[1];
        titles.add(m('og:title')); check(h.includes('<html lang="' + l + '"') && h.includes('<link rel="canonical" href="' + SITE + u + '">') && m('og:url') === SITE + u && m('og:title') && m('og:description').length > 40 && m('description') === m('og:description') && m('og:image') === (COPY || SITE) + 'site/share.jpg' && m('og:image:alt').length > 40 && /noindex/.test(h) === !!COPY, 'sharing: /' + u, [m('og:title'), m('og:url'), m('og:description')]); }
      check(titles.size === all.length, 'every page has its own title', [...titles]); const i = await get('/site/share.jpg'); check(i.status() === 200 && i.headers()['content-type'] === 'image/jpeg' && (await i.body()).length < 300000, 'the picture is there', i.headers()); check(/noindex/.test(await (await get('/demo/item.html')).text()), 'single records stay out of search engines');
    },
    async story() {
      const FIRST = { en: 'My father never learned to use a computer.', hu: 'Édesapám nem tud számítógépezni.', ro: 'Tata nu știe să folosească un calculator.', de: 'Mein Vater kann nicht mit dem Computer umgehen.' };
      for (const l in FIRST) for (const js of [true, false]) { const c = await browser.newContext({ locale: 'fr-FR', javaScriptEnabled: js, viewport: { width: 390, height: 800 } }), p = await c.newPage(); await p.goto(BASE + '/' + l + '/about/'); const n = p.locator('.story:visible'); check(await n.count() === 1 && await n.getAttribute('lang') === l && (await n.textContent()).includes(FIRST[l]) && (await n.textContent()).includes('Csak lassan, csendesen') && /2026/.test(await n.locator('.story-sign').textContent()) && await p.locator('h1:visible').count() === 1, 'the story in ' + l + (js ? '' : ', without JavaScript')); await c.close(); }
      const p = await open('/ro/', { locale: 'en-GB', viewport: { width: 390, height: 800 } }); await waitCount(p, '#flakes', 12); check(await p.evaluate(() => document.documentElement.lang) === 'ro' && /ritmul cititorului/.test(await p.title()), 'a Romanian link opens in Romanian on an English phone', await p.title());
      await p.click('a[href$="demo/"] >> visible=true'); await p.waitForURL(/\/demo\//); check(await p.evaluate(() => document.documentElement.lang) === 'ro', 'and the demo follows');
      await p.goto(BASE + '/ro/about/'); await p.click('[data-lang="de"]'); await p.waitForURL(/\/de\/about\//); check(await p.evaluate(() => document.documentElement.lang) === 'de', 'another language leads to its own page'); await p.click('[data-lang="en"]'); await p.waitForURL(u => /\/about\//.test(u.pathname) && !/\/de\//.test(u.pathname)); check(await p.evaluate(() => document.documentElement.lang) === 'en', 'and English back to the first one');
      const h = await open('/ro/', { locale: 'hu-HU' }); await h.click('[data-lang="hu"]'); await h.waitForURL(/\/hu\//); await h.goto(BASE + '/'); check(await h.evaluate(() => document.documentElement.lang) === 'hu', 'the reader’s own language is not lost');
    },
    async download() {
      const r = await (await browser.newContext()).request.get(BASE + '/downloads/festina-lente-0.1.0-core.zip'), b = await r.body(); check(r.status() === 200 && b.readUInt32LE(0) === 0x04034b50 && b.includes('dist/festina-lente.min.js') && b.includes('MIT License'), 'the component can be downloaded', r.status());
      const t = await (await browser.newContext()).request.get(BASE + '/LICENSE.txt'); check(/Copyright \(c\) 2026 Zoltán Kabai/.test(await t.text()) && /text\/plain/.test(t.headers()['content-type']), 'the licence can be read', t.headers());
    },
    async links() {
      const p = await open('/'), todo = [BASE + '/'], done = new Map();
      while (todo.length) { const u = todo.pop(), [page, frag] = u.split('#'); if (done.has(u)) continue; if (!page.startsWith(BASE)) { done.set(u, page === 'https://github.com/zolikabai/festina-lente' || PATHS.some(x => x.url === u) || (COPY && page.startsWith(ORIGINAL)) ? 200 : 'outside'); continue; }
        if (/\.(zip|txt)$/.test(page)) { done.set(u, (await p.request.get(page)).status()); continue; }
        const r = await p.goto(page); await p.waitForTimeout(150); done.set(u, ![200, 304].includes(r.status()) ? r.status() : frag && !(await p.evaluate(f => !!document.getElementById(f), frag)) ? 'no #' + frag : 200);
        if (!frag && !/item\.html/.test(u)) for (const h of await p.$$eval('a[href]', a => a.filter(x => !x.closest('#frame, .fl-root, [data-fl-items]')).map(x => x.href))) if (!done.has(h)) todo.push(h); }
      const wrong = [...done].filter(x => x[1] !== 200); check(done.size >= 8 && !wrong.length, 'every link and anchor works, only the source code and the six other paths are elsewhere (' + done.size + ')', wrong);
      const codes = await each(['/.git/config', '/README.md', '/CHANGELOG.md', '/package/README.md', '/dist/BUILD.json', '/docs/LIMITATIONS.md', '/tests/unit.test.js', '/tools/serve.js', '/examples/themes.html', '/SHA256SUMS', '/content/content-provenance.json', '/demo/memoria.js', '/src/', '/site/', '/site/flags/', '/demo/art/'], async u => [u, (await p.request.get(BASE + u)).status()]);
      check(codes.every(c => c[1] === 404 || c[1] === 403), 'nothing private is reachable, no folder listing', codes);
      const h = (await p.request.get(BASE + '/')).headers(); check(!h['x-robots-tag'] && (COPY || /default-src 'self'/.test(h['content-security-policy'] || '')), 'server headers: open for search engines, content policy', h);
      const n = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); for (const u of Object.values(PAGES)) { await n.goto(BASE + u); check(await n.locator('.noscript').first().isVisible() || await n.locator('.story').first().isVisible() || (await n.locator('main').innerText()).length > 4000, 'without JavaScript an explanation at ' + u); }
    }
  };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(sections);
  await each(only, n => sections[n]().catch(e => check(false, 'section ' + n + ' stopped', String(e).slice(0, 500))).then(async () => { for (const c of browser.contexts()) await c.close(); }));
  check(!errors.length, 'no page or console errors', errors.slice(0, 5)); check(!bad.length, 'no missing file', bad.slice(0, 8)); check(!outside.length, 'no external requests', [...new Set(outside)].slice(0, 8));
  await browser.close(); fs.writeFileSync(`${OUT}/public-results-${LIVE ? 'live-' : ''}${ENGINE}.json`, JSON.stringify({ engine: ENGINE, base: BASE, pass, fail, results }, null, 1));
  console.log(`public [${ENGINE}]: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
