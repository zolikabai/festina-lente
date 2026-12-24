// Festina Lente — regression tests: a slow Back, the refusal in an open tab, no lost item whatever the provider counts.
// Browser emulation only.
'use strict';
const pw = require(process.env.PW || 'playwright-core');
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE;
let pass = 0, fail = 0;
function check(ok, name, info) { if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info).slice(0, 420) : '')); } }
const FIXTURE = '<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="../src/festina-lente.css"><div id="a"><ol data-fl-items></ol></div><script src="../src/festina-lente.js" data-fl-manual></script></html>';
// a list with a provider as slow and as unreliable as the test says; what it says is kept in sessionStorage ("plan")
const SLOW = `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="../src/festina-lente.css"><style>li{height:90px}</style><h1 style="height:300px">x</h1><div id="a"><ol data-fl-items></ol></div><div style="height:900px"></div><script src="../src/festina-lente.js" data-fl-manual></script><script>
const plan = JSON.parse(sessionStorage.getItem('plan') || '{}'); window.calls = 0;
FestinaLente.create(document.getElementById('a'), { id: 'a', total: 100, render: x => Object.assign(document.createElement('li'), { textContent: x.id }), provider: async ({ offset, limit }) => { calls++; await new Promise(f => setTimeout(f, plan.ms || 0)); if (plan.fail && calls <= plan.fail) throw new Error('offline'); return { items: Array.from({ length: Math.min(limit, plan.cap || 100, 100 - offset) }, (_, i) => ({ id: offset + i + 1 })), total: 100 }; } });
</script></html>`;
const until = (p, id, n) => p.waitForFunction(([id, n]) => { const c = window.FestinaLente && FestinaLente.get(document.getElementById(id)); return c && c.shown === n && !c.busy; }, [id, n], { timeout: 9000 }).then(() => true, () => false);
const topOf = (p, id, i) => p.evaluate(([id, i]) => Math.round(FestinaLente.get(document.getElementById(id)).nodes[i].getBoundingClientRect().top), [id, i]);

(async () => {
  const browser = await pw[ENGINE].launch({ args: ENGINE === 'chromium' ? ['--disable-back-forward-cache'] : [] }), errors = [];
  async function open(url) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, locale: 'en-GB', hasTouch: true }), p = await ctx.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => errors.push(url + ' ' + e)); await p.route('**/demo/fixture.html', r => r.fulfill({ contentType: 'text/html', body: FIXTURE })); await p.route('**/demo/slow.html', r => r.fulfill({ contentType: 'text/html', body: SLOW }));
    await p.goto(BASE + url); await p.waitForTimeout(200); return p;
  }
  const close = p => p.context().close();
  // the list page answers only after `ms`; `count` tells how often it was asked for
  const slowList = async (p, ms) => { const seen = []; await p.route(u => /\/demo\/(index\.html)?$/.test(u.pathname), async r => { seen.push(r.request().url()); await new Promise(f => setTimeout(f, ms)); await r.continue().catch(() => {}); }); return seen; };
  const toEntry = async (start) => {
    const p = await open(start); await until(p, 'chronicle', 12); await p.click('#chronicle .fl-lente'); await until(p, 'chronicle', 24);
    await p.evaluate(() => scrollTo({ top: scrollY + FestinaLente.get(document.getElementById('chronicle')).nodes[20].getBoundingClientRect().top - 240, behavior: 'instant' })); await p.waitForTimeout(300);
    const y = await topOf(p, 'chronicle', 20), len = await p.evaluate(() => history.length); await p.locator('#chronicle .entry a').nth(20).click(); await p.waitForURL(/item\.html/); await p.waitForTimeout(150); return { p, y, len };
  };
  const home = async (o, start, name) => {
    await o.p.waitForURL(/\/demo\/(index\.html)?(#.*)?$/, { waitUntil: 'commit', timeout: 9000 }).catch(() => {}); const ok = await until(o.p, 'chronicle', 24); await o.p.waitForTimeout(500);
    const now = ok ? await topOf(o.p, 'chronicle', 20) : null, len = await o.p.evaluate(() => history.length);
    check(ok && Math.abs(now - o.y) < 60 && o.p.url() === BASE + start, 'F02 24 entries, same place, same address: ' + name, { url: o.p.url(), before: o.y, after: now });
    return len;
  };
  const sections = {
    // the same delays for the browser's own ways, for the page and for its scripts; counts and coordinates
    // the items themselves are late, fail, arrive in parts, or the reader leaves too early
    async slowItems() {
      const prepare = async plan => { const p = await open('/demo/slow.html'); await until(p, 'a', 12); await p.click('#a .fl-lente'); await until(p, 'a', 24); await p.evaluate(() => scrollTo({ top: scrollY + FestinaLente.get(document.getElementById('a')).nodes[18].getBoundingClientRect().top - 240, behavior: 'instant' })); await p.waitForTimeout(200); await say(p, plan); return p; };
      const say = (p, plan) => p.evaluate(x => sessionStorage.setItem('plan', JSON.stringify(x)), plan), again = async p => { await Promise.all([p.waitForNavigation(), p.evaluate(() => { location.reload(); })]); }, back = async p => { await p.goto(BASE + '/docs/'); await p.goBack(); };
      const there = async (p, name) => { const ok = await until(p, 'a', 24); await p.waitForTimeout(400); const y = ok ? await topOf(p, 'a', 18) : null; check(ok && Math.abs(y - 240) < 4, 'F02 24 items, same place: ' + name, { after: y, shown: await p.evaluate(() => FestinaLente.get(document.getElementById('a')).shown) }); };
      const jobs = []; for (const ms of [0, 250, 1300, 3000, 5000]) for (const [n, way] of [['Back', back], ['reload', again]]) jobs.push(async () => { const p = await prepare({ ms }); await way(p); await there(p, 'items ' + ms + ' ms late, ' + n); await close(p); });
      jobs.push(async () => { const p = await prepare({ ms: 3000 }); await again(p); await p.waitForTimeout(300); await say(p, { ms: 100 }); await back(p); await there(p, 'left again before the items had arrived'); await close(p); });
      jobs.push(async () => { const p = await prepare({ fail: 1 }); await again(p); await p.waitForTimeout(300); check(await p.isVisible('#a .fl-retry'), 'F02 a failed restoration offers Retry'); await p.waitForTimeout(300); check(await p.evaluate(() => calls) === 1, 'F02 and nothing is asked again by itself'); await p.click('#a .fl-retry'); await there(p, 'after a failure and Retry'); await close(p); });
      jobs.push(async () => { const p = await prepare({ fail: 1 }); await again(p); await p.waitForTimeout(300); await say(p, {}); await again(p); await there(p, 'after a failure and a reload'); await close(p); });
      jobs.push(async () => { const p = await prepare({ cap: 5 }); await again(p); await there(p, 'a source that gives five at a time'); check(await p.evaluate(() => calls) === 5, 'F02 in five requests, not more', await p.evaluate(() => calls)); await close(p); });
      jobs.push(async () => { const p = await prepare({ ms: 1300 }); await again(p); await p.waitForTimeout(200); await p.evaluate(() => { dispatchEvent(new WheelEvent('wheel', { deltaY: -300 })); scrollTo({ top: 0, behavior: 'instant' }); }); await until(p, 'a', 24); await p.waitForTimeout(400); check(await p.evaluate(() => scrollY) === 0 && await p.evaluate(() => FestinaLente.get(document.getElementById('a')).shown) === 24, 'F02 a reader who scrolls meanwhile keeps control, the items still arrive'); await close(p); });
      jobs.push(async () => { const p = await prepare({ ms: 3000 }); await again(p); await p.waitForTimeout(200); await p.goto(BASE + '/about/'); await p.waitForTimeout(3300); check(/about/.test(p.url()), 'F02 a reader who goes elsewhere stays there', p.url()); await close(p); });
      await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => check(false, 'slowItems stopped', String(e).slice(0, 200))); }));
    },
    // F05: a tab that is already open shows at once what holds
    async openTab() {
      const p = await open('/demo/'), q = await p.context().newPage(); await q.goto(BASE + '/demo/'); for (const x of [p, q]) await x.click('#settings-btn');
      const own = () => p.evaluate(() => Object.keys(localStorage).filter(k => /^festina-demo/.test(k)).join()), box = x => x.isChecked('#persist-cb'), y = await q.evaluate(() => { scrollTo({ top: 700, behavior: 'instant' }); return scrollY; });
      await p.uncheck('#persist-cb'); await q.waitForTimeout(300); check(!(await box(q)), 'F05 refused in one tab: the other open tab shows it without being touched'); check(await own() === 'festina-demo:persistence', 'F05 and only the refusal is stored', await own()); check(await q.evaluate(() => scrollY) === y, 'F05 the other tab does not move');
      await q.check('#persist-cb'); await p.waitForTimeout(300); check(await box(p), 'F05 allowed again in the other tab: the first one shows it'); check(await own() === '', 'F05 no mark is left', await own());
      await p.click('#theme-btn'); check(await own() === 'festina-demo.theme', 'F05 and the first tab remembers again, as its box says', await own());
      await q.uncheck('#persist-cb'); await p.waitForTimeout(300); await p.click('#theme-btn'); check(!(await box(p)) && await own() === 'festina-demo:persistence', 'F05 refused from the other side: nothing is stored here either', await own());
      await p.evaluate(() => { localStorage.setItem('another-site-part', 'keep'); localStorage.removeItem('festina-demo:persistence'); localStorage.setItem('festina-demo:persistence', 'banana'); }); await q.waitForTimeout(200); await q.uncheck('#persist-cb').catch(() => {}); check(await p.evaluate(() => localStorage.getItem('another-site-part')) === 'keep', 'F05 other data of the website stays');
      const fresh = await p.context().newPage(); await fresh.goto(BASE + '/demo/'); await fresh.evaluate(() => localStorage.setItem('festina-demo:persistence', 'banana')); await fresh.reload(); check(await fresh.isChecked('#persist-cb'), 'F05 an unknown value of the mark is no refusal'); await fresh.evaluate(() => localStorage.removeItem('festina-demo:persistence'));
      // a page the browser kept in memory hears nothing meanwhile: it looks again when it is brought back
      const kept = await p.context().newPage(); await kept.goto(BASE + '/demo/'); await kept.evaluate(() => { addEventListener('storage', e => e.stopImmediatePropagation(), true); }); await fresh.evaluate(() => localStorage.setItem('festina-demo:persistence', 'off')); await kept.waitForTimeout(150);
      await kept.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); check(!(await box(kept)), 'F05 a page brought back from memory shows the refusal'); await close(p);
    },
    // three tabs, a closed panel, Reset, a hidden tab, navigation, deleted data, no storage
    async threeTabs() {
      const a = await open('/demo/'), ctx = a.context(), tab = async u => { const p = await ctx.newPage(); await p.goto(BASE + u); return p; }, b = await tab('/demo/'), c = await tab('/demo/'), d = await tab('/docs/'), box = x => x.isChecked('#persist-cb'), own = () => a.evaluate(() => Object.keys(localStorage).filter(k => /^festina-demo/.test(k)).sort().join()), say = x => x.evaluate(() => { const p = document.querySelector('#persist-cb'); return p.checked; });
      await a.evaluate(() => localStorage.setItem('another-site-part', 'keep')); await a.click('#theme-btn'); await a.click('#settings-btn'); await a.uncheck('#persist-cb'); await b.waitForTimeout(300);
      check(!(await say(b)) && !(await say(c)), 'F05 three tabs, two panels closed: both others know'); await b.click('#settings-btn'); check(!(await box(b)), 'F05 and show it when their panel is opened');
      for (const x of [b, c, d]) { await x.click('#theme-btn'); await x.click('.lang[data-lang="de"]'); } check(await own() === 'festina-demo:persistence', 'F05 none of them, nor another page, stores anything', await own());
      await c.click('#reset-btn'); check(await own() === 'festina-demo:persistence' && !(await box(c)) && !(await say(a)), 'F05 Reset returns the settings and leaves the refusal', await own());
      check(await b.evaluate(() => document.documentElement.lang) === 'de', 'F05 Reset in one tab does not change how another tab looks');
      await b.bringToFront(); await b.click('#settings-btn'); await b.check('#persist-cb'); await a.waitForTimeout(300); check(await say(a) && await say(c), 'F05 allowed again in one tab: all three say so'); check(/festina-demo\.lang/.test(await own()), 'F05 that tab keeps its settings now', await own());
      await a.uncheck('#persist-cb').catch(() => {}); await b.waitForTimeout(300); await c.bringToFront(); check(!(await say(c)), 'F05 a tab brought to the front shows what holds'); await c.reload(); check(!(await say(c)), 'F05 after a reload too'); await c.goto(BASE + '/about/'); await c.goto(BASE + '/demo/'); check(!(await say(c)), 'F05 and after going to another page');
      check(await a.evaluate(() => localStorage.getItem('another-site-part')) === 'keep', 'F05 other data of the website is untouched');
      await b.evaluate(() => localStorage.clear()); await a.waitForTimeout(300); await a.click('#theme-btn'); check(!(await say(a)) && await own() === '', 'F05 deleted website data does not switch storing on again in an open tab; box and behaviour agree', [await say(a), await own()]); await close(a);
      const no = await browser.newContext({ locale: 'en-GB' }), n = await no.newPage(); n.on('pageerror', e => errors.push('no storage ' + e)); await n.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('blocked'); } }); }); await n.goto(BASE + '/demo/'); await n.click('#theme-btn'); check(!(await say(n)) && await n.evaluate(() => document.documentElement.dataset.theme) === 'light', 'F05 without storage the box is off and the settings work'); await no.close();
    },
    // what a provider may answer; everything else is an error with Retry and changes nothing
    async answers() {
      const p = await open('/demo/fixture.html'), r = await p.evaluate(async () => {
        const out = {}, h = document.getElementById('a'), I = n => ({ id: n });
        const cases = {
          'done "false"': { done: 'false' }, 'done "true" with items': { items: [I(3)], done: 'true' }, 'done 1': { items: [I(3)], done: 1 }, 'done 0': { items: [I(3)], done: 0 }, 'done null': { items: [I(3)], done: null }, 'items a string': { items: 'ab' }, 'items a string, done': { items: 'ab', done: true },
          'items an object, done': { items: { length: 1 }, done: true }, 'items null, done': { items: null, done: true }, 'nothing in it': {}, 'done false only': { done: false }, 'an array itself': [I(3)], 'false': false, 'zero': 0, 'empty text': '', 'text': 'error',
          'OK items': { items: [I(3), I(4)] }, 'OK items, done false': { items: [I(3), I(4)], done: false }, 'OK items, done': { items: [I(3)], done: true }, 'OK empty': { items: [] }, 'OK done only': { done: true }, 'OK null': null, 'OK undefined': undefined, 'OK total false is no number': { items: [I(3), I(4)], total: false }, 'OK total empty text is no number': { items: [I(3), I(4)], total: '' }, 'OK total as text': { items: [I(3), I(4)], total: '9' }
        };
        for (const name in cases) {
          h.querySelector('ol').replaceChildren(); let n = 0;
          const c = FestinaLente.create(h, { step: 2, restore: false, sharedMode: false, provider: async () => n++ ? cases[name] : { items: [I(1), I(2)] }, render: x => Object.assign(document.createElement('li'), { textContent: x && x.id || String(x) }) });
          await c.ready; await c.act('lente'); out[name] = { dom: [...c.list.children].map(x => x.textContent).join(), shown: c.shown, error: !!c.error, retry: !c.b.retry.hidden, more: c.steps().length > 0, total: c.knownTotal() }; c.destroy();
        } return out;
      });
      for (const name in r) if (!/^OK/.test(name)) check(r[name].error && r[name].retry && r[name].dom === '1,2' && r[name].shown === 2, 'provider: refused, list unchanged, Retry — ' + name, r[name]);
      const is = (n, dom, more, total) => check(!r[n].error && r[n].dom === dom && r[n].more === more && r[n].total === total, 'provider: accepted — ' + n, r[n]);
      is('OK items', '1,2,3,4', true, null); is('OK items, done false', '1,2,3,4', true, null); is('OK items, done', '1,2,3', false, 3); for (const n of ['OK empty', 'OK done only', 'OK null', 'OK undefined']) is(n, '1,2', false, 2);
      is('OK total false is no number', '1,2,3,4', true, null); is('OK total empty text is no number', '1,2,3,4', true, null); is('OK total as text', '1,2,3,4', true, 9); await close(p);
    },
    // known records, stable ids: the list on the page is compared with the complete expected sequence, not only counted
    async identity() {
      const p = await open('/demo/fixture.html'), out = await p.evaluate(async () => {
        const h = document.getElementById('a'), res = {}, li = x => Object.assign(document.createElement('li'), { textContent: x.id }), R = a => a.map(id => ({ id })), uniq = a => a.filter((x, i) => a.indexOf(x) === i);
        const adapters = { // three ways to read the same records
          'counts different items (0.2)': (rows, calls) => async ({ offset, limit }) => { calls.push([offset, limit]); const all = uniq(rows); return { items: R(offset ? all.slice(offset, offset + limit) : rows.slice(0, limit)), total: all.length }; },
          'cut by records, consumed': (rows, calls) => async ({ consumed, limit }) => { calls.push([consumed, limit]); return { items: R(rows.slice(consumed, consumed + limit)), done: consumed + limit >= rows.length }; },
          'cut by records, offset (0.2)': (rows, calls) => async ({ offset, limit }) => { calls.push([offset, limit]); return { items: R(rows.slice(offset, offset + limit)), total: uniq(rows).length }; } };
        const run = async (provider, opt, max) => { h.querySelector('ol').replaceChildren(); const c = FestinaLente.create(h, Object.assign({ step: 3, restore: false, sharedMode: false, provider, render: li }, opt)); await c.ready; let n = 0; for (; n < (max || 60) && (c.steps().length && !c.error); n++) await c.act(n % 3 === 2 && c.steps()[1] ? 'festina' : 'lente'); const r = { dom: [...c.list.children].filter(x => !x.hidden).map(x => x.textContent).join(), all: [...c.list.children].map(x => x.textContent).join(), shown: c.shown, total: c.knownTotal(), consumed: c.consumed, error: c.error && c.error.message, more: c.steps().length > 0, status: c.statusText.textContent }; c.destroy(); return r; };
        const sets = { ordinary: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'repeated within a batch': [1, 1, 2, 3, 4, 4, 4, 5], 'repeated across batches': [1, 2, 3, 3, 2, 4, 1, 5, 6], 'whole batches repeated': [1, 2, 3, 1, 2, 3, 1, 2, 3, 4, 5], 'repeated just before a new item': [1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4], 'partial last batch': [1, 2, 3, 4] };
        let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n; // always the same "random" records
        for (let k = 0; k < 40; k++) { const rows = []; let next = 1; while (next <= 14) rows.push(rnd(3) && next > 1 ? 1 + rnd(next - 1) : next++); sets['mixed ' + k] = rows; }
        for (const a in adapters) for (const n in sets) { const calls = []; const r = await run(adapters[a](sets[n], calls)); r.expected = uniq(sets[n]).join(); r.calls = calls; res[a + ' | ' + n] = r; }
        // the reviewer's adapter, word for word
        const calls = []; res.review = await run(async ({ offset, limit }) => { calls.push([offset, limit]); return { items: (offset ? [1, 2, 3, 4, 5].slice(offset, offset + limit) : [1, 1, 2]).map(id => ({ id })), total: 5 }; }, { total: 5 }); res.review.calls = calls;
        // the documentation, word for word: a source with page marks; one answer breaks once in render
        const pages = { '': { items: R([1, 2, 2]), next: 'x' }, x: { items: R([2, 3]), next: 'y' }, y: { items: R([4, 5]), next: null } }, asked = [], fetchPage = async m => { asked.push(m); return pages[m]; }; let broken = true;
        const marks = new Map([[0, '']]), provider = async ({ consumed }) => { const page = await fetchPage(marks.get(consumed)); marks.set(consumed + page.items.length, page.next); return { items: page.items, done: page.next === null }; };
        { const c = (h.querySelector('ol').replaceChildren(), FestinaLente.create(h, { step: 3, restore: false, sharedMode: false, provider, render: x => { if (x.id === 5 && broken) { broken = false; throw new Error('once'); } return li(x); } })); await c.ready; for (let i = 0; i < 9 && (c.steps().length || c.error); i++) await c.act(c.error ? 'retry' : 'lente'); res.marks = { dom: [...c.list.children].map(x => x.textContent).join(), asked: asked.join('|') }; c.destroy(); }
        // empty although more is known to be missing; then the source recovers. And a source that never recovers.
        { let n = 0; const c = (h.querySelector('ol').replaceChildren(), FestinaLente.create(h, { step: 2, restore: false, sharedMode: false, render: li, provider: async ({ consumed, limit }) => ++n === 2 ? { items: [] } : { items: R([1, 2, 3, 4, 5].slice(consumed, consumed + limit)), total: 5 } })); await c.ready; await c.act('lente'); res.hole = { dom: [...c.list.children].map(x => x.textContent).join(), error: c.error && c.error.message, status: c.statusText.textContent }; await c.act('retry'); await c.act('lente'); res.holeAfter = [...c.list.children].map(x => x.textContent).join(); c.destroy(); }
        { let n = 0; const c = (h.querySelector('ol').replaceChildren(), FestinaLente.create(h, { step: 2, restore: false, sharedMode: false, mode: 'auto', autoDelay: 0, render: li, provider: async () => { n++; return { items: R([1, 2]), total: 9 }; } })); await c.ready; await new Promise(f => setTimeout(f, 600)); res.stuck = { n, dom: [...c.list.children].map(x => x.textContent).join(), error: !!c.error, status: c.statusText.textContent }; c.destroy(); }
        { const c = (h.querySelector('ol').replaceChildren(), FestinaLente.create(h, { step: 2, restore: false, sharedMode: false, provider: async ({ consumed, limit }) => ({ items: ['a', 'b', 'a', 'c'].slice(consumed, consumed + limit), done: consumed + limit >= 4 }) })); await c.ready; await c.act('lente'); res.noIds = [...c.list.children].map(x => x.textContent).join(); c.destroy(); }
        return res;
      });
      for (const k in out) if (k.includes(' | ')) { const r = out[k], by = /consumed$|different/.test(k.split(' | ')[0]);
        if (by) check(r.dom === r.expected && r.all === r.expected && !r.error && !r.more && r.total === r.expected.split(',').length && r.shown === r.total, 'provider: every item once, in order — ' + k, r);
        else check((r.expected + ',').startsWith(r.dom + ',') && (r.dom === r.expected ? !r.error : !!r.error && !/All/.test(r.status)), 'provider: no item skipped; complete, or an open error — ' + k, r); }
      check(out.review.dom === '1,2,3,4,5' && out.review.total === 5 && !out.review.error && JSON.stringify(out.review.calls) === '[[0,3],[2,3]]', 'provider: the adapter of the review gets the same questions as in 0.2 and loses nothing', out.review);
      check(out.marks.dom === '1,2,3,4,5' && out.marks.asked === '|x|y|y', 'provider: a source with page marks; Retry asks for the same page', out.marks);
      check(out.hole.dom === '1,2' && /3 are missing/.test(out.hole.error) && !/All/.test(out.hole.status) && out.holeAfter === '1,2,3,4,5', 'provider: an empty answer in the middle is an error, Retry brings the rest', [out.hole, out.holeAfter]);
      check(out.stuck.n <= 12 && out.stuck.dom === '1,2' && out.stuck.error && !/All/.test(out.stuck.status), 'provider: automatic mode stops at a source that only repeats itself', out.stuck); check(out.noIds === 'a,b,a,c', 'provider: without identifiers nothing is dropped', out.noIds); await close(p);
    }
  };
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  // one browser; the sections do not depend on each other and run side by side in contexts of their own
  await Promise.all(Object.keys(sections).filter(k => !only.length || only.includes(k)).map(k => sections[k]().catch(e => check(false, k + ' stopped', String(e).slice(0, 300)))));
  check(!errors.length, 'no page errors', errors);
  await browser.close(); console.log('followup [' + ENGINE + ']: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
