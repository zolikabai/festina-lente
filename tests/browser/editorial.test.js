// Festina Lente — tests of the editorial edition: flags on every page, a year on the landing page, original-language collections, the gallery.
// Browser emulation only. Works against the working copy and against the published folder.
'use strict';
const LIST = 'proverbs', WORLD = 'proverbia', ROW = '.proverb a';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs');
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp/festina-out';
fs.mkdirSync(OUT + '/screenshots', { recursive: true });
let pass = 0, fail = 0; const results = [];
function check(ok, name, info) { results.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info).slice(0, 700) : '')); } }
const LOCALE = { en: 'en-GB', hu: 'hu-HU', ro: 'ro-RO', de: 'de-DE' };
const PAGES = ['/', '/index.html', '/demo/', '/demo/index.html', '/demo/item.html?c=proverbia&id=ro-3629', '/playground/', '/docs/', '/about/'];
const shown = (p, id) => p.evaluate(id => FestinaLente.get(document.getElementById(id)).shown, id);
const until = (p, id, n) => p.waitForFunction(([id, n]) => { const c = FestinaLente.get(document.getElementById(id)); return c && c.shown === n; }, [id, n], { timeout: 6000 }).then(() => true, () => false);
const langs = p => p.$$eval('#memoria-words blockquote', q => [...new Set(q.map(x => x.lang))].sort().join());
const pick = (p, v) => p.selectOption('#content-lang', v).then(() => p.waitForTimeout(150));

(async () => {
  const browser = await pw[ENGINE].launch(), errors = [], outside = [], bad = [];
  async function open(url, opt, prep) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 800 }, locale: 'en-GB', hasTouch: true }, opt)), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(url + ' ' + e)); p.on('console', m => { if (m.type() === 'error') errors.push(url + ' ' + m.text()); });
    p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    p.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
    if (prep) await prep(p); await p.goto(BASE + url); await p.waitForTimeout(250); return p;
  }
  // a flag counts only if its picture was really painted: the pixels are read back
  const flags = p => p.$$eval('.lang', bs => bs.map(b => {
    const i = b.querySelector('img.flag'); if (!i) return { painted: 0, code: b.textContent.trim() };
    const r = i.getBoundingClientRect(), c = document.createElement('canvas'), s = new Set(); c.width = 40; c.height = 30;
    if (i.naturalWidth && r.width) { const x = c.getContext('2d'); x.drawImage(i, 0, 0, 40, 30); const d = x.getImageData(0, 0, 40, 30).data; for (let k = 0; k < d.length; k += 4) s.add([d[k] >> 5, d[k + 1] >> 5, d[k + 2] >> 5].join()); }
    return { painted: s.size, w: Math.round(r.width), alt: i.getAttribute('alt'), src: i.getAttribute('src').split('/').pop(), name: b.getAttribute('aria-label') || b.title, code: b.textContent.trim() };
  }));
  const sections = {
    async flags() {
      for (const u of PAGES) for (const [w, scheme] of [[320, 'light'], [390, 'dark'], [1280, 'light']]) {
        const p = await open(u, { viewport: { width: w, height: 800 }, colorScheme: scheme }), f = await flags(p);
        if (w === 320 && /^\/demo\/(index\.html)?$/.test(u)) { check(f.length === 4 && f.every(x => !x.w && x.name) && f.map(x => x.code).join() === 'EN,HU,RO,DE' && await p.evaluate(() => localStorage.getItem('festina-demo.flags')) === null, 'demo header at 320: codes only, for want of room; no choice is changed', f); await p.context().close(); continue; }
        const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        check(f.length === 4 && f.every(x => x.painted >= 2 && x.w >= 14 && x.alt === '' && x.name) && f.map(x => x.src).join() === 'gb.svg,hu.svg,ro.svg,de.svg' && f.map(x => x.code).join() === 'EN,HU,RO,DE' && over <= 1, `clean profile: four painted flags on ${u} at ${w} ${scheme}`, [f, over]);
        await p.context().close();
      }
    },
    async preference() {   // hidden once in the demo: hidden everywhere; Reset: back everywhere
      const p = await open('/demo/', { viewport: { width: 1280, height: 800 } });
      const seen = async () => { const r = []; for (const u of ['/', '/demo/', '/playground/', '/docs/', '/about/']) { await p.goto(BASE + u); await p.waitForTimeout(200); r.push(await p.$$eval('.lang img.flag', i => i.filter(x => x.getClientRects().length).length)); } return r.join(); };
      check(await seen() === '4,4,4,4,4', 'flags everywhere by default'); await p.goto(BASE + '/demo/'); await p.click('#settings-btn'); await p.uncheck('#flags-cb');
      check(await seen() === '0,0,0,0,0', 'hidden in the settings: hidden on every page'); check(await p.locator('.lang').first().isVisible(), 'the codes stay');
      await p.goto(BASE + '/demo/'); await p.waitForTimeout(200); await p.click('#reset-btn'); check(await seen() === '4,4,4,4,4', 'Reset brings them back on every page');
      const k = await open('/', { viewport: { width: 1280, height: 800 } }); await k.focus('.lang[data-lang="hu"]'); await k.keyboard.press('Enter'); check(await k.evaluate(() => document.documentElement.lang) === 'hu', 'the language buttons work with the keyboard');
    },
    async homepage() {
      for (const [now, days] of [['2026-12-23T10:00:00Z', 365], ['2028-02-29T10:00:00Z', 366], ['2027-12-31T22:30:00Z', 366], ['2100-03-01T10:00:00Z', 365]]) {
        const p = await open('/', { reducedMotion: 'reduce' }, x => x.clock.setFixedTime(new Date(now))), S = '#flakes .fl-status'; await until(p, 'flakes', 12);
        const s = await p.textContent(S), sc = await p.textContent('#scene');
        check(s.includes('12') && s.includes(String(days)) && s.includes(String(days - 12)) && sc.includes(String(days)), `landing page at ${now}: 12 of ${days}`, [s, sc]);
        await p.click('#flakes .fl-lente'); await until(p, 'flakes', 24); check((await p.textContent(S)).includes(String(days - 24)), 'the turtle updates what is left');
        if (days === 366) { await p.evaluate(() => { FestinaLente.get(document.getElementById('flakes')).expandTo(366, { quiet: true }); }); check(await until(p, 'flakes', 366) && await p.$eval('#scene', n => n.classList.contains('done')), 'leap year: the way ends at 366'); }
        await p.waitForTimeout(300); await p.context().close();
      }
    },
    async naming() {
      for (const l in LOCALE) {
        const p = await open('/demo/', { locale: LOCALE[l] }), t = await p.textContent('.worlds');
        check((/PROVERBIA/).test(t) && !/LORE IPSUM/i.test(t) && (!/FABULA/.test(t)) && await p.isVisible('#' + WORLD), 'the world is called ' + WORLD + ' in ' + l, t);
        await p.context().close();
      }
      const p = await open('/demo/#lore'); check(await p.isVisible('#' + WORLD) && await p.getAttribute(`[data-go="${WORLD}"]`, 'aria-current') === 'true', 'an old #lore link still opens it');
    },
    async collections() {
      for (const l in LOCALE) {
        const p = await open('/demo/#memoria', { locale: LOCALE[l] }), n = await p.$$eval('#memoria-words blockquote', q => q.length), who = await p.$$eval('#memoria-words .who', q => new Set(q.map(x => x.textContent)).size);
        check(n === 12 && await langs(p) === l && await shown(p, 'memoria-words') === 4, `${l}: twelve originals, four at first`, [n, await langs(p)]); check(who >= 11, l + ': many voices', who);
        check(await p.$$eval('#memoria-words li', q => q.every(x => x.querySelectorAll('blockquote').length === 1 && x.querySelector('.meta').textContent && x.querySelectorAll('a[href^="https"]').length >= 2)), l + ': one text each, with source'); await p.context().close();
      }
      const p = await open('/demo/#memoria-all'); check(await langs(p) === 'de,en,fr,grc,hu,la,ro,zh-Hant' && await p.$$eval('#memoria-words blockquote', q => q.length) === 53, 'all languages: 53 originals in eight languages', await langs(p));
      check(!/machine translation|working translation|munkafordítás|Arbeitsübersetzung/i.test(await p.content()), 'nothing speaks of translations any more');
      for (const f of ['memoria-words.js', 'worlds.js', 'worlds-text.js']) { const s = await (await p.request.get(BASE + '/demo/' + f)).text(); check(s.length > 1000 && !/\btr\s*:/.test(s) && !/munkafordítás|Arbeitsübersetzung/i.test(s), f + ' carries no translations'); }
    },
    async content() {   // the language of the texts is a choice of its own
      const p = await open('/demo/#memoria', { locale: 'hu-HU', viewport: { width: 1280, height: 900 } });
      const ui = async l => { await p.evaluate(l => document.querySelector('.lang[data-lang="' + l + '"]').click(), l); await p.waitForTimeout(250); };
      await ui('ro'); check(await langs(p) === 'ro', 'without a choice the texts follow the page'); await ui('hu');
      await pick(p, 'en'); check(await langs(p) === 'en' && await p.evaluate(() => document.documentElement.lang) === 'hu', 'English texts on a Hungarian page');
      await ui('de'); check(await langs(p) === 'en' && await p.inputValue('#content-lang') === 'en', 'changing the page language leaves the choice alone');
      await p.reload(); await p.waitForTimeout(400); check(await langs(p) === 'en', 'and it is remembered'); await pick(p, ''); check(await langs(p) === 'de', 'My language follows the page again');
      await pick(p, 'all'); await p.click('#memoria-words .fl-lente'); await until(p, 'memoria-words', 8); await pick(p, 'ro'); check(await shown(p, 'memoria-words') === 4, 'another collection begins at its beginning');
      await p.focus('#content-lang'); check(await p.evaluate(() => document.activeElement.id === 'content-lang' && !!document.activeElement.labels[0].textContent.trim()), 'the selector has a label and takes focus');
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('#reset-btn'); await p.waitForTimeout(300); check(await langs(p) === await p.evaluate(() => document.documentElement.lang), 'Reset returns to the page language');
    },
    async links() {
      for (const [ui, id, l] of [['hu', 'memoria-goethe-ein-gleiches', 'de'], ['de', 'memoria-arany-csaladi-kor', 'hu'], ['en', 'memoria-eminescu-somnoroase', 'ro'], ['ro', 'memoria-dickinson-a-book', 'en'], ['hu', 'memoria-laozi-first-step', 'zh-Hant'], ['en', 'memoria-seneca-tempus', 'la']]) {
        const p = await open('/demo/#' + id, { locale: LOCALE[ui] }); await p.waitForTimeout(400);
        const r = await p.evaluate(id => { const n = document.getElementById(id); return n && { top: Math.round(n.getBoundingClientRect().top), lang: n.querySelector('blockquote').lang, focus: document.activeElement.id === id, head: Math.round(document.querySelector('#masthead').getBoundingClientRect().bottom), ui: document.documentElement.lang }; }, id);
        check(r && r.lang === l && r.focus && r.ui === ui && r.top >= Math.max(0, r.head) - 1 && r.top < 300, `${id} opens exactly, page in ${ui}`, r);
        await p.goto(BASE + '/docs/'); await p.goto(BASE + '/demo/#memoria'); await p.waitForTimeout(300); check(await langs(p) === ui, 'a link is not taken for a lasting choice', await langs(p)); await p.context().close();
      }
      for (const v of ['hu', 'ro', 'en', 'de']) { const p = await open('/demo/#memoria-' + v, { locale: v === 'hu' ? 'de-DE' : 'hu-HU' }); check(await langs(p) === v, 'link to the collection ' + v); await p.context().close(); }
      // Back and Forward between works in different languages
      const p = await open('/demo/#memoria', { locale: 'hu-HU' }), to = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(400); };
      await to('memoria-goethe-ein-gleiches'); check(await langs(p) === 'de', 'from Hungarian to a German work');
      await to('memoria-art-kanbara'); check(await p.evaluate(() => document.activeElement.id) === 'memoria-art-kanbara', 'then to a picture');
      await p.goBack(); await p.waitForTimeout(400); check(await langs(p) === 'de', 'Back: German'); await p.goBack(); await p.waitForTimeout(400); check(await langs(p) === 'hu', 'Back again: Hungarian'); await p.goForward(); await p.waitForTimeout(400); check(await langs(p) === 'de', 'Forward: German');
    },
    async gallery() {
      const G = 'memoria-art', at = (p, n) => p.evaluate(n => Math.round(FestinaLente.get(document.getElementById('memoria-art')).nodes[n].getBoundingClientRect().top), n);
      const near = async p => { await p.evaluate(() => { const c = FestinaLente.get(document.getElementById('memoria-art')); scrollTo({ top: scrollY + c.bar.getBoundingClientRect().top - 300, behavior: 'instant' }); }); await p.waitForTimeout(150); };
      const slow = x => x.route('**/demo/art/*.jpg', async r => { await new Promise(f => setTimeout(f, 700)); await r.continue().catch(() => {}); });
      for (const [name, seq] of [['lente', [24, 36, 48, 60, 72]], ['festina', [24, 48, 72]]]) for (const w of [390, 1280]) {
        const p = await open('/demo/#memoria-art', { viewport: { width: w, height: 800 } }, slow); let from = await shown(p, G); check(from === 12, 'the gallery begins with 12');
        for (const n of seq) {   // where the rabbit would do the same as the turtle, only the turtle is offered
          await near(p); const kind = await p.isVisible('#memoria-art .fl-' + name) ? name : 'lente'; await p.click('#memoria-art .fl-' + kind); const ok = await until(p, G, n); await p.waitForTimeout(120); const a = await at(p, from); await p.waitForTimeout(1100); const b = await at(p, from);
          check(ok && a >= -2 && a < 480 && Math.abs(a - b) <= 2, `${name} ${w}: ${from} to ${n}, item ${from + 1} next, still there after slow pictures`, [a, b]); from = n;
        }
        check(!(await p.isVisible('#memoria-art .fl-lente')), 'nothing left to load at 72'); await p.context().close();
      }
      const p = await open('/demo/#memoria-art', { viewport: { width: 1280, height: 800 } }, slow), cols = []; let n = 12;
      for (const k of [2, 4, 3]) {
        await p.evaluate(k => document.querySelector('[data-world="memoria"] [data-cols="' + k + '"]').click(), k); await p.waitForTimeout(150); cols.push(await p.$eval('#memoria-art [data-fl-items]', x => getComputedStyle(x).gridTemplateColumns.split(' ').length));
        const kept = await shown(p, G) === n; await near(p); await p.click('#memoria-art .fl-lente'); const ok = await until(p, G, n + 12); await p.waitForTimeout(900); const y = await at(p, n); check(kept && ok && y >= -2 && y < 480, `after changing to ${k} columns the list and the place are right`, [kept, ok, y]); n += 12;
      }
      check(cols.join() === '2,4,3', 'the grid follows its buttons', cols); check(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'and fits');
    },
    async requests() {   // hidden pictures cost nothing
      const seen = new Set(), file = u => u.split('/').pop().replace(/-\d+\.jpg/, ''), p = await open('/demo/#memoria', {}, x => x.on('request', r => { if (/art\/.*jpg/.test(r.url())) seen.add(file(r.url())); })); await p.waitForTimeout(600);
      check(seen.size <= 12, 'at first at most the 12 shown places ask for pictures', seen.size); await p.evaluate(() => document.getElementById('memoria-art').scrollIntoView()); await p.waitForTimeout(500);
      const hidden = (await p.evaluate(() => FestinaLente.get(document.getElementById('memoria-art')).nodes.slice(12).map(n => n.querySelector('img').src))).map(file); check(hidden.length === 60 && !hidden.some(h => seen.has(h)), 'no hidden picture was requested', seen.size);
    },
    async auto() {
      const p = await open('/demo/#memoria-art', { viewport: { width: 1280, height: 800 } }), R = '#memoria-art .fl-resume'; await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('.mode[data-mode="auto"]');
      for (let i = 0; i < 80 && !(await p.isVisible(R)); i++) { await p.$eval('#memoria-art .fl-bar', b => b.scrollIntoView({ block: 'end' })); await p.waitForTimeout(120); }
      check(await shown(p, 'memoria-art') === 60, 'automatic loading rests after four batches', await shown(p, 'memoria-art')); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(900);
      check(await p.evaluate(() => document.querySelector('#footer').getBoundingClientRect().bottom <= innerHeight + 2), 'and the footer can be reached'); await p.click(R); check(await until(p, 'memoria-art', 72), 'it goes on when asked');
    }
  };
  for (const n of process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(sections)) { await sections[n]().catch(e => check(false, 'section ' + n + ' stopped', String(e).slice(0, 500))); for (const c of browser.contexts()) await c.close(); }
  check(!errors.length, 'no page or console errors', errors.slice(0, 4)); check(!bad.length, 'no missing file', bad.slice(0, 5)); check(!outside.length, 'no external requests', [...new Set(outside)].slice(0, 5));
  await browser.close(); fs.writeFileSync(`${OUT}/editorial-${ENGINE}.json`, JSON.stringify({ engine: ENGINE, base: BASE, pass, fail, results }, null, 1));
  console.log(`editorial [${ENGINE}]: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
