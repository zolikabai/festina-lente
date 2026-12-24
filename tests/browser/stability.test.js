// Festina Lente — regression tests.
// Browser emulation only.
'use strict';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs');
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp/festina-out', LABEL = process.env.LABEL || '';
fs.mkdirSync(OUT + '/screenshots', { recursive: true });
let pass = 0, fail = 0; const results = [];
function check(ok, name, info) { results.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info).slice(0, 420) : '')); } }
const LOCALE = { en: 'en-GB', hu: 'hu-HU', ro: 'ro-RO', de: 'de-DE' };
const shown = (p, id) => p.evaluate(id => FestinaLente.get(document.getElementById(id)).shown, id);
const until = (p, id, n) => p.waitForFunction(([id, n]) => { const c = window.FestinaLente && FestinaLente.get(document.getElementById(id)); return c && c.shown === n && !c.busy; }, [id, n], { timeout: 5000 }).then(() => true, () => false);
// the item at the top of the screen: this is what must stay when the texts below it change their length
const topItem = (p, id) => p.evaluate(id => { const c = FestinaLente.get(document.getElementById(id)), i = c.firstInView(); return [i, Math.round(c.nodes[i].getBoundingClientRect().top)]; }, id);
const topOf = (p, id, i) => p.evaluate(([id, i]) => Math.round(FestinaLente.get(document.getElementById(id)).nodes[i].getBoundingClientRect().top), [id, i]);
const FIXTURE = '<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="../src/festina-lente.css"><div id="a"><ol data-fl-items></ol></div><div id="b"><ol data-fl-items></ol></div><script src="../src/festina-lente.js" data-fl-manual></script><script src="../src/festina-prefs.js"></script></html>';

(async () => {
  const browser = await pw[ENGINE].launch(), errors = [], outside = [];
  async function open(url, opt, prep) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 664 }, locale: 'en-GB', hasTouch: true }, opt)), p = await ctx.newPage(); p.setDefaultTimeout(4000);
    p.on('pageerror', e => errors.push(url + ' ' + e)); p.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
    await p.route('**/demo/fixture.html', r => r.fulfill({ contentType: 'text/html', body: FIXTURE }));
    if (prep) await prep(p); await p.goto(BASE + url); await p.waitForTimeout(250); return p;
  }
  const close = p => p.context().close();
  // state of a collection: what it says, what it holds, what is in the page
  const state = `(c => ({ shown: c.shown, nodes: c.nodes.map(n => n.textContent).join(), dom: [...c.list.children].map(n => n.textContent).join(), visible: [...c.list.children].filter(n => !n.hidden).length, error: !!c.error, busy: c.busy, aria: c.list.getAttribute('aria-busy'), retry: !c.b.retry.hidden, lente: !c.b.lente.hidden, status: c.statusText.textContent }))`;
  // reloaded by the page itself: the automated Firefox reports a reload from outside as an ordinary visit
  const reloads = async p => { await Promise.all([p.waitForNavigation(), p.evaluate(() => { location.reload(); })]); return check(await p.evaluate(() => performance.getEntriesByType('navigation')[0].type) === 'reload', 'the browser reports the reload'); };
  const sections = {
    // F01: the settings panel must be reachable on every screen
    async panel() {
      const at = async (w, h, l, scheme, size) => {
        const p = await open('/demo/', { viewport: { width: w, height: h }, locale: LOCALE[l], colorScheme: scheme }, x => size ? x.addInitScript(s => { if (!localStorage.getItem('festina-demo.size')) localStorage.setItem('festina-demo.size', s); }, size) : null), name = `${w}×${h} ${l} ${scheme} ${size || 100}%`;
        await p.click('#settings-btn'); await p.waitForTimeout(60);
        const g = await p.evaluate(() => { const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom) }; }, n = document.querySelector('#settings-panel'); return { panel: r('#settings-panel'), flags: r('#flags-cb'), persist: r('#persist-cb'), w: document.documentElement.clientWidth, h: innerHeight, inner: n.scrollWidth - n.clientWidth, page: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
        check(g.panel.left >= 0 && g.panel.right <= g.w && g.panel.bottom <= g.h && g.inner <= 0 && g.page <= 0, 'F01 panel inside the screen: ' + name, g);
        let ok = true; for (const id of ['#flags-cb', '#persist-cb']) { const was = await p.isChecked(id), t = p.locator(id); ok = await t.scrollIntoViewIfNeeded({ timeout: 1500 }).then(() => t.tap({ timeout: 1500 })).then(() => true, () => false) && await p.isChecked(id) !== was && ok; }
        check(ok, 'F01 both boxes answer a real tap: ' + name);
        const last = await p.evaluate(() => { const n = document.querySelector('#settings-default'), q = document.querySelector('#settings-panel'); q.scrollTop = 9999; const b = n.getBoundingClientRect(), r = q.getBoundingClientRect(); return b.bottom <= r.bottom + 1 && b.bottom <= innerHeight; }); check(last, 'F01 the last line can be read: ' + name);
        if (ENGINE === 'chromium' && l !== 'en') { await p.evaluate(() => { document.querySelector('#settings-panel').scrollTop = 0; }); await p.screenshot({ path: `${OUT}/screenshots/panel${LABEL}-${w}x${h}-${l}-${size || 100}.png` }); }
        await close(p);
      };
      for (const [w, l] of [[320, 'hu'], [360, 'ro'], [390, 'de'], [430, 'en']]) for (const s of ['light', 'dark']) await at(w, 664, l, s);
      for (const l of ['hu', 'de']) { await at(320, 568, l, 'light', '130'); await at(664, 320, l, 'light'); await at(664, 320, l, 'dark', '130'); }
      await at(390, 664, 'hu', 'light', '130'); await at(768, 700, 'de', 'light', '130'); await at(1280, 800, 'de', 'light');
      const p = await open('/demo/', { locale: 'hu-HU' }); await p.focus('#settings-btn'); await p.keyboard.press('Enter'); const tab = ENGINE === 'webkit' ? 'Alt+Tab' : 'Tab'; await p.keyboard.press(tab);
      check(await p.evaluate(() => document.activeElement.id === 'flags-cb' && parseFloat(getComputedStyle(document.activeElement).outlineWidth) >= 1), 'F01 the keyboard walks from the button into the panel, focus visible', await p.evaluate(() => document.activeElement.id));
      await p.keyboard.press('Space'); check(!(await p.isChecked('#flags-cb')), 'F01 Space changes the box'); await p.keyboard.press('Escape'); check(!(await p.isVisible('#settings-panel')) && await p.evaluate(() => document.activeElement.id) === 'settings-btn', 'F01 Escape closes it and focus returns'); await close(p);
    },
    // F02: the entry page's own Back link
    // F03: one item cannot be shown → nothing of the batch is taken over, Retry brings everything
    async atomic() {
      const p = await open('/demo/fixture.html'), r = await p.evaluate(async state => {
        const S = eval(state), h = document.getElementById('a'), offs = []; let broken = 'render', out = {};
        const make = o => FestinaLente.create(h, Object.assign({ step: 2, restore: false, sharedMode: false, total: 6, provider: async ({ offset, limit }) => { offs.push(offset); return { items: Array.from({ length: Math.min(limit, 6 - offset) }, (_, i) => ({ id: offset + i + 1 })) }; }, render: it => { if (broken === 'render' && it.id === 4) throw new Error('cannot show 4'); return Object.assign(document.createElement('li'), { textContent: it.id }); } }, o));
        let c = make(); await c.ready; out.first = S(c); await c.act('lente'); out.failed = S(c); broken = ''; await c.act('retry'); out.retried = S(c); await c.act('lente'); out.end = S(c); out.offs = offs.slice(); c.destroy(); c.list.replaceChildren(); offs.length = 0;
        broken = 'key'; c = make({ key: it => { if (broken === 'key' && it.id === 4) throw new Error('no key'); return it.id; } }); await c.ready; await c.act('lente'); out.key = S(c); broken = ''; await c.act('retry'); out.keyRetried = S(c); return out;
      }, state);
      check(r.failed.nodes === '1,2' && r.failed.dom === '1,2' && r.failed.shown === 2 && r.failed.error && r.failed.retry, 'F03 a failing item leaves the list as it was, with Retry', r.failed);
      check(r.retried.nodes === '1,2,3,4' && r.retried.dom === '1,2,3,4' && r.retried.visible === 4 && r.retried.shown === 4 && !r.retried.error, 'F03 Retry shows every item once', r.retried); check(r.end.dom === '1,2,3,4,5,6' && r.end.shown === 6 && r.offs.join() === '0,2,2,4', 'F03 and the list can be finished', [r.end, r.offs]);
      check(r.key.nodes === r.key.dom && r.key.shown === 2 && r.keyRetried.dom === '1,2,3,4', 'F03 the same for a failing key()', [r.key, r.keyRetried]); await close(p);
    },
    // F04: repeated items in the source
    async repeated() {
      const p = await open('/demo/fixture.html'), run = (rows, opt) => p.evaluate(async ([rows, opt, state]) => {
        const S = eval(state), h = document.getElementById('a'), offs = [], log = []; h.querySelector('ol').replaceChildren();
        const c = FestinaLente.create(h, Object.assign({ step: 1, initial: 2, restore: false, sharedMode: false, render: it => Object.assign(document.createElement('li'), { textContent: it.id }), provider: async ({ consumed, limit }) => { const offset = consumed; offs.push(offset); const items = (opt.stuck ? rows.slice(0, limit) : rows.slice(offset, offset + limit)).map(id => ({ id })); return Object.assign({ items }, opt.say === undefined ? {} : { total: opt.say }); } }, opt.o || {}));
        await c.ready; for (let i = 0; i < 6 && (c.steps().length || c.error); i++) { await c.act(c.error ? 'retry' : 'lente'); log.push(c.shown); } const s = S(c); s.offs = offs; s.log = log; c.destroy(); return s;
      }, [rows, opt || {}, state]);
      let r = await run([1, 2, 2, 3], { say: 3 }); check(r.dom === '1,2,3' && r.shown === 3 && !r.lente && !/remaining/.test(r.status) && r.log[0] === 3, 'F04 a repeated item does not stop the list (total counts different items)', r);
      r = await run([1, 2, 2, 3], { say: 4 }); check(r.dom === '1,2,3' && r.shown === 3 && !r.lente && !/remaining/.test(r.status), 'F04 the same when the total counts rows: the count ends truthfully at 3', r);
      r = await run([1, 2, 2, 2, 3, 4]); check(r.dom === '1,2,3,4' && r.log[0] === 3 && r.offs.join() === '0,2,3,5,6', 'F04 unknown total: every press brings something new, the source is read on', r);
      r = await run([1, 2, 3, 4, 5, 6, 7, 8]); check(r.offs.join() === '0,2,3,4,5,6,7', 'F04 without repetition the requests are the same as before', r.offs);
      r = await run([1, 2], { stuck: true, say: 9 }); check(r.dom === '1,2' && r.shown === 2 && r.error && r.retry && r.offs.length === 61, 'F04 a source that only repeats itself ends in Retry, not in silence or a loop', { shown: r.shown, error: r.error, n: r.offs.length }); await close(p);
    },
    // provider answers in every other state
    async provider() {
      const p = await open('/demo/fixture.html'), r = await p.evaluate(async state => {
        const S = eval(state), wait = ms => new Promise(f => setTimeout(f, ms)), out = {}, a = document.getElementById('a'), b = document.getElementById('b'); let plan = 'ok', calls = 0, gate = [];
        const items = (o, l) => Array.from({ length: Math.max(0, Math.min(l, 40 - o)) }, (_, i) => ({ id: o + i + 1 }));
        const make = (h, o) => FestinaLente.create(h, Object.assign({ step: 4, total: 40, restore: false, sharedMode: false, autoDelay: 0, provider: async ({ offset, limit }) => { calls++; const now = plan; if (now === 'slow') await new Promise(f => gate.push(f)); if (now === 'reject') throw new Error('offline'); if (now === 'junk') return { message: 'internal error' }; if (now === 'empty') return { items: [] }; if (now === 'short') return { items: items(offset, 1), total: 40 }; return { items: items(offset, limit), total: 40 }; }, render: it => Object.assign(document.createElement('li'), { textContent: it.id }) }, o));
        const c = make(a), d = make(b); await c.ready; await d.ready;
        plan = 'reject'; await c.act('lente'); out.rejected = S(c); out.other = S(d); plan = 'ok'; await c.act('retry'); out.recovered = S(c);
        plan = 'junk'; await c.act('lente'); out.junk = S(c); plan = 'ok'; if (c.error) await c.act('retry'); else await c.act('lente'); out.afterJunk = S(c);
        plan = 'short'; await c.act('lente'); out.short = S(c); plan = 'ok';
        plan = 'slow'; calls = 0; const x = c.act('lente'); c.act('lente'); c.act('festina'); c.expandTo(40); out.once = calls; out.loading = S(c); c.collapse(); out.collapsed = S(c); gate.splice(0).forEach(f => f()); await x; await wait(20); out.late = S(c);
        plan = 'ok'; await c.act('lente'); out.again = S(c);
        plan = 'reject'; await c.expandTo(30, {}); plan = 'ok'; c.collapse(); out.collapsedAfterError = S(c); await c.act('lente'); out.afterThat = S(c);
        // an old answer arrives after a new request was made
        plan = 'slow'; const old = c.expandTo(30); const g1 = gate.splice(0); c.collapse(); plan = 'ok'; await c.expandTo(24); const fresh = S(c); g1.forEach(f => f()); await old; out.stale = [fresh, S(c)];
        plan = 'empty'; await d.expandTo(8); out.empty = S(d);
        const e = (b.querySelector('ol').replaceChildren(), d.destroy(), b.querySelector('ol').setAttribute('aria-busy', 'false'), plan = 'ok', make(b)); await e.ready; plan = 'slow'; const y = e.act('lente'); e.destroy(); gate.splice(0).forEach(f => f()); await y; await wait(20); out.destroyed = { aria: b.querySelector('ol').getAttribute('aria-busy'), n: b.querySelectorAll('li').length, bars: b.querySelectorAll('.fl-bar').length }; calls = 0; await e.expandTo(20); out.dead = calls;
        b.querySelector('ol').removeAttribute('aria-busy'); b.querySelector('ol').replaceChildren(); plan = 'ok'; const f = make(b); await f.ready; plan = 'slow'; const z = f.act('lente'); f.destroy(); gate.splice(0).forEach(k => k()); await z; out.busyGone = b.querySelector('ol').hasAttribute('aria-busy');
        return out;
      }, state);
      check(r.rejected.shown === 4 && r.rejected.dom === '1,2,3,4' && r.rejected.retry && !r.rejected.busy && r.other.shown === 4 && !r.other.error, 'a refused request keeps what was shown, offers Retry and leaves the other list alone', r.rejected); check(r.recovered.shown === 8 && r.recovered.dom === '1,2,3,4,5,6,7,8' && r.recovered.lente, 'Retry recovers', r.recovered);
      check(r.junk.shown === 8 && r.junk.retry && !/All/.test(r.junk.status), 'an answer without items is an error, not the end of the list', r.junk); check(r.afterJunk.shown === 12, 'and Retry recovers from it', r.afterJunk);
      check(r.short.shown === 13 && r.short.lente, 'fewer items than asked for: shown and counted as they are', r.short); check(r.once === 1 && r.loading.busy && r.loading.aria === 'true', 'pressing again while loading asks only once', r.once);
      check(r.collapsed.shown === 4 && !r.collapsed.busy && r.late.shown === 4 && r.late.dom === r.late.nodes && r.late.lente, 'Collapse during loading: the late answer changes nothing', r.late); check(r.again.shown === 8, 'and the turtle works again');
      check(r.collapsedAfterError.shown === 4 && r.collapsedAfterError.lente && !r.collapsedAfterError.error && r.afterThat.shown === 8, 'Collapse after an error gives the normal buttons back', r.collapsedAfterError);
      check(r.stale[0].shown === 24 && r.stale[1].shown === 24 && r.stale[1].dom === r.stale[0].dom && new Set(r.stale[1].dom.split(',')).size === r.stale[1].dom.split(',').length, 'an old answer cannot overwrite a newer state', r.stale[1]); check(r.empty.shown === 4 && r.empty.dom === '1,2,3,4' && r.empty.retry && !/All/.test(r.empty.status) && /40/.test(r.empty.status), 'an empty answer although 36 of 40 are missing is an error, not the end', r.empty);
      check(r.destroyed.n === 4 && r.destroyed.bars === 0 && r.dead === 0, 'destroy during loading: nothing is added later, nothing is requested', [r.destroyed, r.dead]); check(!r.busyGone && r.destroyed.aria === 'false', 'F08 destroy gives aria-busy back as it was', [r.busyGone, r.destroyed.aria]); await close(p);
    },
    // F05: a refusal to remember settings stays a refusal
    async remember() {
      const p = await open('/demo/', { viewport: { width: 1280, height: 800 } }), store = () => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]))), own = s => Object.keys(s).filter(k => /^festina-demo\./.test(k)); await p.evaluate(() => localStorage.setItem('another-site-part', 'keep'));
      await p.click('.lang[data-lang="hu"]'); await p.click('#theme-btn'); check(own(await store()).length === 2, 'remembering is on by default and keeps only what differs', await store()); await p.click('#settings-btn'); await p.uncheck('#persist-cb'); check(own(await store()).length === 0, 'F05 switching it off removes the stored settings');
      for (const u of ['/docs/', '/', '/about/', '/playground/']) { await p.goto(BASE + u); await p.click('.lang[data-lang="de"]'); await p.click('#theme-btn'); check(own(await store()).length === 0 && await p.evaluate(() => document.documentElement.lang) === 'de', 'F05 settings still work on ' + u + ' and nothing is stored', await store()); }
      await p.goto(BASE + '/demo/'); await p.click('#settings-btn'); check(!(await p.isChecked('#persist-cb')), 'F05 the box is still off after visiting other pages'); await p.reload(); await p.click('#settings-btn'); check(!(await p.isChecked('#persist-cb')), 'F05 and after a reload');
      await p.click('.lang[data-lang="ro"]'); await p.click('#reset-btn'); check(own(await store()).length === 0 && !(await p.isChecked('#persist-cb')) && await p.evaluate(() => document.documentElement.lang) === 'en', 'F05 Reset returns the settings, not the storing'); check((await store())['another-site-part'] === 'keep', 'other data of the website is untouched');
      const two = await p.context().newPage(); await two.goto(BASE + '/docs/'); if (!(await p.isVisible('#settings-panel'))) await p.click('#settings-btn'); await p.check('#persist-cb'); await two.click('.lang[data-lang="de"]'); check((await store())['festina-demo.lang'] === 'de', 'switched on again by the visitor: remembered again', await store()); await p.uncheck('#persist-cb'); await two.click('.lang[data-lang="hu"]'); check(own(await store()).length === 0, 'F05 a second open tab respects the refusal too', await store()); await close(p);
      const bad = await open('/demo/#memoria', {}, x => x.addInitScript(() => { const s = { theme: 'purple', size: '5000', columns: '9', lang: 'xx', content: 'klingon', mode: 'warp', flags: 'maybe' }; for (const k in s) localStorage.setItem('festina-demo.' + k, s[k]); }));
      const g = await bad.evaluate(() => ({ size: parseFloat(getComputedStyle(document.documentElement).fontSize), theme: document.documentElement.dataset.theme, words: document.querySelectorAll('#memoria-words blockquote').length, flags: document.querySelector('#flags-cb').checked, lang: document.documentElement.lang })); check(g.size <= 21 && g.theme === 'auto' && g.words > 0 && g.flags && g.lang === 'en', 'invalid stored values are ignored', g); await close(bad);
      const no = await open('/demo/', { viewport: { width: 1280, height: 800 } }, x => x.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('blocked'); } }); })); await no.click('.lang[data-lang="de"]'); check(await no.evaluate(() => document.documentElement.lang) === 'de', 'without storage the settings work on the page'); await close(no);
    },
    // F12: looking whether storage works must not destroy the host's data
    async probes() {
      const p = await open('/demo/fixture.html'), r = await p.evaluate(() => { sessionStorage.setItem('festina-lente.probe', 'host'); localStorage.setItem('__festina_probe__', 'host'); FestinaLente.create(document.getElementById('a')); const q = FestinaPrefs.create({ namespace: 'x', defaults: { a: '1' } }); q.set('a', '2'); return [sessionStorage.getItem('festina-lente.probe'), localStorage.getItem('__festina_probe__'), sessionStorage.length, localStorage.length]; });
      check(r[0] === 'host' && r[1] === 'host', 'F12 existing values of the host survive', r); check(r[2] === 1 && r[3] === 2, 'F12 and no trace of the test stays', r); await close(p);
    },
    // F06: a wrong address says so
    async address() {
      for (const q of ['?c=garbage&i=999999', '?c=notes&i=99999', '?c=chronicle&i=365&y=2026', '?c=chronicle&i=-1', '?c=chronicle&i=2x', '?c=chronicle&i=3&y=12', '']) { const p = await open('/demo/item.html' + q), t = await p.textContent('main'); check(/not here/i.test(t) && !/December/.test(t) && await p.isVisible('#back'), 'F06 no wrong entry for ' + (q || 'an empty address'), t.trim().slice(-120)); await close(p); }
      for (const [q, re] of [['?c=proverbia&id=hu-4874', /^Lassan siess, tovább érsz\.\s*$/], ['?c=proverbia&id=en-fair-and-softly', /softly/i]]) { const p = await open('/demo/item.html' + q); check(re.test(await p.textContent('#title')), 'F06 a right address still works: ' + q, await p.textContent('#title')); await close(p); }
    },
    // F07: midnight passes while the page is open and visible
    // reading place in combinations
    // F10: every year says which year it is
    async years() {
      const p = await open('/demo/#memoria-all'), meta = id => p.evaluate(id => { const n = document.getElementById(id); return n && n.querySelector('.meta').textContent; }, id); await p.waitForTimeout(400);
      for (const [id, re] of [['babits-esti-kerdes', /^written 1909 · /], ['creanga-amintiri', /^first printed 1881 · /], ['goga-rugaciune', /^first book edition 1905 · /], ['miorita', /^first printed 1850 · /], ['rilke-herbsttag', /^written 1902 · /], ['balcescu-carpati', /^edition of 1902 · /], ['seneca-tempus', /^Latin$/]]) check(re.test(await meta('memoria-' + id)), 'F10 ' + id, await meta('memoria-' + id));
      check(await p.evaluate(() => /Gummere.*1917/.test(document.getElementById('memoria-seneca-tempus').textContent) && /1892, p\. 33/.test(document.getElementById('memoria-creanga-amintiri').textContent)), 'F10 Seneca and Creangă name their edition');
      for (const [l, re] of [['hu', /^írva: 1909/], ['ro', /^scris: 1909/], ['de', /^geschrieben 1909/]]) { await p.evaluate(l => document.querySelector('.lang[data-lang="' + l + '"]').click(), l); await p.waitForTimeout(200); check(re.test(await meta('memoria-babits-esti-kerdes')), 'F10 in ' + l, await meta('memoria-babits-esti-kerdes')); } await close(p);
    },
    // a slow list: Back must wait for its items, and must not pull back a reader who has moved meanwhile
  };
  for (const n of process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(sections)) { await sections[n]().catch(e => check(false, 'section ' + n + ' stopped', String(e).slice(0, 400))); for (const c of browser.contexts()) await c.close(); }
  check(!errors.length, 'no page errors', errors.slice(0, 4)); check(!outside.length, 'no external requests', outside.slice(0, 4));
  await browser.close(); fs.writeFileSync(`${OUT}/stability${LABEL}-${ENGINE}.json`, JSON.stringify({ engine: ENGINE, base: BASE, pass, fail, results }, null, 1));
  console.log(`stability [${ENGINE}]: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
