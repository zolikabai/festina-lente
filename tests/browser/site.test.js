// Festina Lente — real-browser tests of the themes, the playground, the export and the optional games.
// Run with tests/run-browser.sh. ENGINE: chromium (default) · firefox · webkit. Sections run side by side.
'use strict';
const LIST = 'proverbs', WORLD = 'proverbia', ROW = '.proverb a';
const pw = require(process.env.PW || 'playwright-core');
// one after the other: the tests share the machine with other services
const each = async (list, f) => { const r = []; let i = 0; for (const x of list) r.push(await f(x, i++)); return r; };
const fs = require('fs'), http = require('http'), path = require('path');
const ENGINE = process.env.ENGINE || 'chromium';
const BASE = process.env.BASE || 'http://127.0.0.1:8480', OUT = process.env.OUT || '/tmp/festina-out', REPO = process.env.REPO || path.resolve(__dirname, '../..');
fs.mkdirSync(OUT + '/screenshots', { recursive: true });

let pass = 0, fail = 0;
const results = [];
function check(ok, name, info) {
  results.push({ ok: !!ok, name, info });
  if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); }
}
const F = '#frame';
const count = (p, s = F) => p.$eval(s, r => Array.from(r.querySelector('[data-fl-items]').children).filter(n => n.getClientRects().length).length);
const waitCount = (p, n, s = F) => p.waitForFunction(([s, n]) => { const l = document.querySelector(s + ' [data-fl-items]'); return l && Array.from(l.children).filter(x => x.getClientRects().length).length === n; }, [s, n], { timeout: 5000 }).then(() => true, () => false);
const text = (p, s) => p.$eval(s, n => n.textContent.trim());
const shown = (p, s) => p.$eval(s, n => n.getClientRects().length > 0).catch(() => false);
const css = (p, s, k) => p.$eval(s, (n, k) => getComputedStyle(n)[k], k);
const slide = (p, id, v) => p.$eval('#f-' + id, (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const field = (p, k, v) => p.$eval('[data-field="' + k + '"][data-value="' + v + '"]', b => b.click());
const tick = (p, id) => p.$eval('#f-' + id, i => i.click());
const gone = p => p.waitForSelector('.fp-dialog', { state: 'detached', timeout: 2000 }).then(() => true, () => false);   // the close event is asynchronous
const focused = p => p.evaluate(() => document.activeElement.id || document.activeElement.className);

(async () => {
  const browser = await pw[ENGINE].launch();
  const errors = [], outside = [];
  async function open(url, opt, prepare) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, locale: 'en-US' }, opt)), page = await ctx.newPage();
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => { if (!/^(data|blob|file):/.test(r.url()) && !/^http:\/\/127\.0\.0\.1[:/]/.test(r.url())) outside.push(r.url()); });
    if (prepare) await prepare(page, ctx);
    await page.goto(url.includes('://') ? url : BASE + url); return page;
  }
  const play = (h, opt, prep) => open('/playground/index.html' + (h || ''), opt, prep);

  const sections = {
    async core() {
      const p = await open('/examples/themes.html');
      const bare = await p.evaluate(async () => {        // the component alone, in a page with its own typography
        document.body.innerHTML = '<div style="font-family:monospace;color:rgb(10,20,200)"><div id="n"><ol data-fl-items>' + '<li>x</li>'.repeat(60) + '</ol></div></div>' +
          '<style>.btn{display:inline-block;background:rgb(1,2,3);border-radius:7px}</style><div id="h" data-festina-lente data-fl-button-class="btn btn-big" data-fl-start="24"><ol data-fl-items>' + '<li>x</li>'.repeat(60) + '</ol></div>';
        FestinaLente.create(document.querySelector('#n')); FestinaLente.init();
        const s = q => getComputedStyle(document.querySelector(q)), b = document.querySelector('#h .fl-lente');
        b.focus();
        return { font: s('#n .fl-lente').fontFamily, colour: s('#n .fl-lente').color, border: s('#n .fl-lente').borderTopColor, host: [s('#h .fl-lente').backgroundColor, s('#h .fl-lente').borderRadius, b.className],
          hiddenRetry: document.querySelector('#h .fl-retry').getClientRects().length, type: b.type, name: b.getAttribute('aria-label'), h: b.getBoundingClientRect().height, games: typeof window.FestinaPlay, pause: FestinaLente.defaults.autoPauseAfter };
      });
      check(bare.font === 'monospace' && bare.colour === 'rgb(10, 20, 200)' && bare.border === 'rgb(10, 20, 200)', 'native look inherits the host font and colour', bare);
      check(bare.host[0] === 'rgb(1, 2, 3)' && bare.host[1] === '7px' && /\bbtn btn-big\b/.test(bare.host[2]) && !bare.host[2].split(' ').includes('fl-btn'), 'host button classes decide the look', bare.host);
      check(bare.hiddenRetry === 0 && bare.type === 'button' && bare.name === 'Slowly: show 12 more' && bare.h >= 43.5, 'host-styled buttons keep hiding, semantics and size', bare);
      check(bare.games === 'undefined' && bare.pause === 4, 'works without optional modules; pause after four batches is the default');
      await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
      check(parseFloat(await css(p, '#h .fl-lente', 'outlineWidth')) >= 3, 'keyboard focus stays visible on host-styled buttons', await css(p, '#h .fl-lente', 'outlineWidth'));
      const st = await p.evaluate(async () => {
        document.querySelectorAll('link').forEach(l => l.remove());
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '../src/festina-lente-structure.css'; document.head.append(l); await new Promise(r => { l.onload = r; });
        const r = q => document.querySelector(q).getBoundingClientRect();
        return { items: Array.from(document.querySelectorAll('#n li')).filter(n => n.getClientRects().length).length, h: r('#n .fl-lente').height, live: r('#n .fl-sr').width, meter: r('#n .fl-meter-shown').width > 0, retry: document.querySelector('#n .fl-retry').getClientRects().length };
      });
      check(st.items === 12 && st.h >= 43.5 && st.live <= 1 && st.meter && st.retry === 0, 'structure-only style sheet keeps the function', st);
    },
    async themes() {
      const p = await open('/examples/themes.html', { reducedMotion: 'reduce' });
      const r = await p.evaluate(() => {
        const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), alpha = c => (c.length > 3 ? c[3] : 1);
        const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
        const bg = n => { for (; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (alpha(c) === 1) return c; } return [255, 255, 255]; };
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
        const out = {};
        document.querySelectorAll('section').forEach(s => {
          const b = s.querySelector('.fl-lente'), c = getComputedStyle(b);
          out[s.id] = { sig: [c.backgroundColor, c.borderRadius, c.fontFamily, c.borderTopWidth, c.borderBottomColor].join('|'), low: Array.from(s.querySelectorAll('.fl-status, .fl-lente, .fl-festina, .fl-collapse')).map(n => [n.className, +ratio(rgb(getComputedStyle(n).color), bg(n)).toFixed(2)]).filter(x => x[1] < 4.5),
            bar: +ratio(rgb(getComputedStyle(s.querySelector('.fl-meter-shown')).backgroundColor), bg(s)).toFixed(2), n: Array.from(s.querySelectorAll('li')).filter(x => !x.hidden).length };
        });
        return out;
      });
      const ids = Object.keys(r);
      check(ids.length === 12 && new Set(ids.map(i => r[i].sig)).size === 12, 'six themes, light and dark, all different on one page', ids.length);
      check(ids.every(i => !r[i].low.length && r[i].bar >= 3), 'theme contrast: text ≥ 4.5 : 1, bar ≥ 3 : 1', ids.filter(i => r[i].low.length || r[i].bar < 3).map(i => [i, r[i]]));
      await p.click('#light-modern .fl-lente'); await p.click('#dark-playful .fl-festina');
      check(await count(p, '#light-modern') === 36 && await count(p, '#dark-playful') === 48 && await count(p, '#light-native') === 24, 'themed lists stay independent');
      check(await p.$eval('#light-modern .fl-meter-shown', n => getComputedStyle(n).transitionDuration) === '0s', 'reduced motion: the bar has no transition');
      if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/themes.png', fullPage: true });
    },
    async preview() {
      const p = await play(); check(await waitCount(p, 12), 'playground starts with a real list of 12');
      check(p.url().endsWith('index.html') && !(await shown(p, '#reset')), 'defaults: clean address, no reset button');
      check(await p.$eval('#frame .fl-lente', b => b.getBoundingClientRect().bottom <= innerHeight), 'the turtle is on the first desktop screen');
      await p.click(F + ' .fl-lente'); await waitCount(p, 24); await p.click(F + ' .fl-festina'); check(await waitCount(p, 48), 'turtle, then rabbit: 12 → 24 → 48');
      await p.$eval(F + ' .fl-bar', b => b.scrollIntoView({ block: 'center' })); const y = await p.evaluate(() => scrollY);
      for (const th of ['native', 'editorial', 'modern', 'playful', 'contrast', 'classic']) await field(p, 'theme', th);
      await field(p, 'icons', 'none'); await field(p, 'shape', 'soft'); await slide(p, 'thick', 9); await field(p, 'scheme', 'dark'); await tick(p, 'host'); await tick(p, 'host'); await tick(p, 'progress'); await tick(p, 'progress');
      await p.waitForTimeout(300);
      check(await count(p) === 48 && Math.abs(await p.evaluate(() => scrollY) - y) < 3, 'looks change without losing the expanded list or the position', [y, await p.evaluate(() => scrollY)]);
      check(await css(p, F + ' .fl-lente', 'borderRadius') === '8px' && await css(p, F + ' .fl-meter', 'height') === '9px', 'fine details reach the real component');
      check(await p.$$eval(F + ' .fl-bar', b => b.length) === 1 && await p.evaluate(() => FestinaLente.instances().length) === 1, 'no duplicate controls or instances after many changes');
      check(await p.$eval(F + ' .fl-lente', b => b.dataset.flWord === 'Slowly' && !['none', 'normal'].includes(getComputedStyle(b, '::before').content)) && !(await shown(p, F + ' .fl-lente .fl-icon')), 'words instead of pictograms');
      await slide(p, 'step', 20); check(await waitCount(p, 20) && (await text(p, '#stage-note')).includes('started again'), 'a new pace restarts the list and says so');
      await p.click(F + ' .fl-lente'); await waitCount(p, 40); await p.click(F + ' .fl-collapse'); check(await waitCount(p, 20), 'collapse');
      for (const [env, n] of [['archive', 2], ['workshop', 1], ['book', 1], ['gallery', 1]]) { await field(p, 'env', env); await waitCount(p, 20); check(await p.evaluate(() => FestinaLente.instances().length) === n && await count(p) === 20, 'website ' + env); }
      await p.evaluate(() => localStorage.setItem('other.key', 'keep')); await p.click('#reset');
      check(await waitCount(p, 12) && !(await shown(p, '#reset')) && !p.url().includes('#') && await p.evaluate(() => localStorage.getItem('other.key')) === 'keep', 'reset: defaults back, unrelated data untouched');
      const bad = await play('#step=-9&total=1e99&pause=x&accent=red;}body{&ownAccent=1&env=../&radius=999&theme=%3Cb%3E'); await waitCount(bad, 1);
      const c = await bad.evaluate(() => FLPlayground.config());
      check(c.step === 1 && c.total === 600 && c.pause === 4 && c.accent === '#9b2c3a' && c.radius === 32 && c.theme === 'classic' && c.env === 'gallery', 'nonsense in the address is made safe', c);
    },
    async automatic() {
      const p = await play('#mode=auto&scroll=1&env=workshop&source=js');
      for (let i = 0; i < 50 && !(await shown(p, F + ' .fl-resume')); i++) { await p.$eval(F + ' .fl-bar', b => b.scrollIntoView({ block: 'end' })); await p.waitForTimeout(120); }
      check(await shown(p, F + ' .fl-resume') && await count(p) === 60, 'automatic loading rests after four batches (12 → 60)', await count(p));
      await p.waitForTimeout(700); check(await count(p) === 60, 'and stays at rest');
      await p.click(F + ' .fl-resume'); check(await p.waitForFunction(() => FLPlayground.lists[0].shown > 60, null, { timeout: 5000 }).then(() => true, () => false), 'Resume continues');
      const q = await open('/examples/themes.html');      // items with estimated heights once hid the end of the list
      await q.evaluate(() => { document.body.innerHTML = '<style>#v li{height:60px;content-visibility:auto;contain-intrinsic-size:auto 700px}</style><div id="v"><ol data-fl-items>' + '<li>x</li>'.repeat(300) + '</ol></div>'; FestinaLente.create(document.querySelector('#v'), { sharedMode: false, mode: 'auto' }); });
      for (let i = 0; i < 50 && !(await shown(q, '#v .fl-resume')); i++) { await q.$eval('#v .fl-bar', b => b.scrollIntoView({ block: 'end' })); await q.waitForTimeout(120); }
      check(await count(q, '#v') === 60, 'automatic loading survives content-visibility', await count(q, '#v'));
      await q.evaluate(() => { window.away = true; Object.defineProperty(document, 'hidden', { get: () => window.away, configurable: true }); scrollTo(0, 0); document.body.innerHTML = '<div id="w"><ol data-fl-items>' + '<li>x</li>'.repeat(300) + '</ol></div>'; FestinaLente.create(document.querySelector('#w'), { sharedMode: false, mode: 'auto', restore: false }); });
      await q.waitForTimeout(500); const away = await count(q, '#w'); await q.evaluate(() => { window.away = false; document.dispatchEvent(new Event('visibilitychange')); });
      check(away === 12 && await q.waitForFunction(() => FestinaLente.get(document.querySelector('#w')).shown > 12, null, { timeout: 5000 }).then(() => true, () => false), 'a background tab loads nothing, and goes on when the visitor returns', away);
    },
    async exports() {
      const dir = fs.mkdtempSync('/tmp/export-'), cases = [
        ['minimal', '#theme=native', { css: 1, js: 1 }, 12, 24],
        ['html, everything', '#theme=modern&scheme=dark&step=7&initial=9&max=10&scroll=1&pause=2&progress=0&host=1&header=1&play=1&radius=0&ownAccent=1&accent=%23ffee00&total=60&icons=mono', { css: 4, js: 3 }, 9, 16],
        ['on demand', '#source=js&theme=playful&step=15&gap=20&thick=12&total=80&restore=0', { css: 2, js: 1 }, 15, 30]];
      await each(cases, async ([name, h, files, first, second], i) => {
        const p = await play(h); await waitCount(p, first);
        const snippet = await text(p, '#code');
        check((snippet.match(/<link /g) || []).length === files.css && (snippet.match(/<script src/g) || []).length === files.js, name + ': only the files it needs', snippet.match(/(href|src)="[^"]+"/g));
        check((snippet.match(/data-festina-lente\b/g) || []).length + (snippet.match(/FestinaLente\.create/g) || []).length === 1, name + ': initialised exactly once');
        const [d] = await Promise.all([p.waitForEvent('download'), p.click('#download')]);
        const file = dir + '/' + i + '.html'; await d.saveAs(file);
        // 1. the download, from an empty folder, without any server · 2. the snippet with the real files next to it
        const folder = fs.mkdtempSync('/tmp/snippet-'); fs.readdirSync(REPO + '/src').forEach(f => fs.copyFileSync(REPO + '/src/' + f, folder + '/' + f));
        let page = snippet.replace(/ *<li>.*-->/, '<li>x</li>'.repeat(60)).replace(/provider: async[\s\S]*?\n {2}\},/, 'provider: async ({ offset, limit }) => ({ total: 80, items: Array.from({ length: Math.min(limit, 80 - offset) }, (_, i) => ({ id: offset + i, title: "t" + i })) }),');
        fs.writeFileSync(folder + '/index.html', '<!doctype html><html lang="en"><meta charset="utf-8"><body>' + page + '</body></html>');
        for (const [kind, f] of [['download', file], ['snippet', folder + '/index.html']]) {
          const reqs = [], q = await open('file://' + f, {}, x => x.on('request', r => { if (r.url().startsWith('http')) reqs.push(r.url()); }));
          const a = await waitCount(q, first, '#archive'); await q.click('#archive .fl-lente'); const b = await waitCount(q, second, '#archive');
          check(a && b && await q.$$eval('.fl-bar', n => n.length) === 1 && !reqs.length, name + ', ' + kind + ': runs on its own (' + first + ' → ' + second + ')', [a, b, reqs]);
          if (i === 1) {
            await q.click('#archive .fl-festina'); check(await waitCount(q, 26, '#archive'), kind + ': rabbit limited to 10');
            const s = await q.evaluate(() => { const n = document.querySelector('#archive'), v = getComputedStyle(n); return [v.getPropertyValue('--fl-accent').trim(), v.getPropertyValue('--fl-accent-ink').trim(), document.querySelector('.fl-lente').className, document.querySelector('.fl-meter').hidden, n.festinaLente.o.autoPauseAfter, document.querySelector('#site-header').className]; });
            check(s[0] === '#ffee00' && s[1] === '#111111' && s[2].includes('your-button') && s[3] && s[4] === 2 && s[5].includes('fh-header'), kind + ': every setting carried over', s);
            await q.click('#play'); check(await shown(q, '.fp-dialog'), kind + ': the optional game opens'); await q.keyboard.press('Escape'); check(!(await shown(q, '.fp-dialog')), kind + ': Escape closes it');
          }
          if (i === 2) check(await css(q, '#archive .fl-meter', 'height') === '12px' && await q.$eval('#archive', n => n.festinaLente.o.restore) === false, kind + ': settings carried over');
          if (ENGINE === 'chromium' && kind === 'download') await q.screenshot({ path: OUT + '/screenshots/export-' + (i + 1) + '.png' });
        }
        if (i === 1) {
          for (const [k, want] of [['css', '--fl-accent: #ffee00'], ['js', 'FestinaPlay.open'], ['config', '"maxBatch": 10']]) { await p.click('[data-kind="' + k + '"]'); check((await text(p, '#code')).includes(want), 'code part: ' + k); }
          const o = await p.evaluate(() => { const o = JSON.parse(document.querySelector('#code').textContent); return Object.keys(o).filter(k => !(k in FestinaLente.defaults)); }); check(!o.length, 'settings use only real option names', o);
        }
      });
      const n = await play('', {}, x => x.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))); await waitCount(n, 12); await n.click('#copy-code');
      await n.waitForFunction(() => document.querySelector('#copied').textContent);
      check((await text(n, '#copied')).includes('by hand') && (await n.evaluate(() => getSelection().toString())).includes('data-festina-lente'), 'clipboard blocked: the text is selected instead');
      if (ENGINE === 'chromium') { const c = await play('', { permissions: ['clipboard-read', 'clipboard-write'] }); await waitCount(c, 12); await c.click('#copy-code'); await c.waitForFunction(() => document.querySelector('#copied').textContent); check(await c.evaluate(() => navigator.clipboard.readText()) === await c.$eval('#code', x => x.textContent), 'Copy copies exactly the code'); }
    },
    async rabbit() {
      const p = await play('#mode=auto&scroll=1'); await waitCount(p, 12);
      check(!(await p.$('.fp-dialog')) && !(await p.$('.fp-invite')), 'no game starts by itself');
      await p.$eval('#play-rabbit', b => b.scrollIntoView({ block: 'center' })); const y = await p.evaluate(() => scrollY);
      await p.click('#play-rabbit');
      check(await p.evaluate(() => FLPlayground.lists.every(c => c.mode === 'manual')) && await p.getAttribute('.fp-dialog', 'aria-labelledby') !== null, 'opening it returns to loading by hand; it is a named dialog');
      await p.waitForTimeout(400); const before = await count(p);       // automatic loading may have run until now
      await p.click('.fp-main'); await p.click('.fp-animal'); await p.click('.fp-animal');
      check((await text(p, '.fp-text')).includes('Who was controlling whom?') && await p.$eval('.fp-animal', n => n.tagName) === 'DIV', 'two catches, then the turtle');
      if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/rabbit-end.png' });
      await p.click('.fp-main');
      check(await gone(p) && await focused(p) === 'play-rabbit' && Math.abs(await p.evaluate(() => scrollY) - y) < 3, 'back to the same button and the same place', [await focused(p), y, await p.evaluate(() => scrollY)]);
      check(await p.evaluate(() => FLPlayground.lists[0].mode) === 'manual', 'loading stays by hand afterwards'); await p.$eval(F + ' .fl-bar', b => b.scrollIntoView({ block: 'end' })); await p.waitForTimeout(700);
      check(await count(p) === before, 'nothing was loaded meanwhile, not even at the end of the list', [before, await count(p)]);
      await p.focus('#play-rabbit'); await p.keyboard.press('Enter'); const seen = [];
      for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); seen.push(await focused(p)); }
      check(seen.every(s => s.includes('fp-main')) && (await text(p, '.fp-text')).includes('Who'), 'keyboard: one button that never moves', seen);
      await p.keyboard.press('Escape'); check(await gone(p) && await focused(p) === 'play-rabbit', 'Escape leaves and restores focus');
      await p.click('#play-rabbit'); await p.click('.fp-main'); await p.click('.fp-skip'); check(await gone(p) && await focused(p) === 'play-rabbit', 'Skip leaves in the middle');
      await each([[320, 480], [375, 667], [390, 844], [768, 1024], [667, 320]], async ([w, h]) => {
        const q = await play('', { viewport: { width: w, height: h }, locale: 'de-DE' }); await waitCount(q, 12); await q.click('#play-rabbit'); await q.click('.fp-main');
        const bad = [];
        const inside = async vw => { const r = await q.evaluate(() => { const b = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; return { a: b('.fp-animal'), s: b('.fp-skip'), m: b('.fp-main'), w: innerWidth, h: innerHeight }; });
          const hit = (x, z) => x[0] < z[2] && x[2] > z[0] && x[1] < z[3] && x[3] > z[1];
          if (r.a[0] < 0 || r.a[1] < 0 || r.a[2] > r.w + 1 || r.a[3] > r.h + 1 || r.a[2] - r.a[0] < 43.5 || hit(r.a, r.s) || hit(r.a, r.m)) bad.push([vw, r]); };
        for (const [x, z] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { await q.$eval('.fp-animal', (n, v) => { n.style.setProperty('--fp-x', v[0]); n.style.setProperty('--fp-y', v[1]); }, [x, z]); await inside(w); }
        await q.setViewportSize({ width: h, height: Math.max(320, w) }); await q.waitForTimeout(200); await inside('rotated ' + w);
        check(!bad.length, w + ' × ' + h + ': the rabbit stays visible, tappable and off the controls, also after rotation', bad[0]);
      });
    },
    async turtle() {
      const p = await play('', { reducedMotion: 'reduce', locale: 'hu-HU' }); await waitCount(p, 12);
      await p.click('#play-turtle');
      await p.evaluate(() => { const m = document.querySelector('.fp-main'), x = document.querySelector('.fp-text'); let t; m.addEventListener('click', () => { t = t || performance.now(); }); new MutationObserver(() => { if (x.textContent.includes('Néha elég megállni.')) window.waited = performance.now() - t; }).observe(x, { childList: true, characterData: true, subtree: true }); });
      await p.click('.fp-main');
      check(await css(p, '.fp-animal', 'animationName') === 'none', 'reduced motion: the animal simply appears');
      if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/turtle-wait.png' });
      for (let i = 0; i < 8; i++) { await p.mouse.move(100 + i * 40, 300); await p.keyboard.press('Shift'); await p.waitForTimeout(150); }
      await p.setViewportSize({ width: 900, height: 700 });
      await p.waitForFunction(() => window.waited, null, { timeout: 15000 }); const ms = Math.round(await p.evaluate(() => window.waited));
      check(ms > 2900 && ms < 4000, 'the turtle comes after about three seconds, whatever the visitor moves', ms);
      if (ENGINE === 'chromium') await p.screenshot({ path: OUT + '/screenshots/turtle-end.png' });
      await p.click('.fp-main'); check(await gone(p) && await focused(p) === 'play-turtle', 'focus returns');
      await p.click('#play-turtle'); await p.click('.fp-main'); await p.keyboard.press('Escape'); await p.waitForTimeout(3300); check(!(await p.$('.fp-dialog')), 'Escape while waiting: nothing comes back later');
    },
    async invitation() {
      const p = await play('#total=300'); await waitCount(p, 12);
      const fastThenSlow = async () => { await p.click(F + ' .fl-festina'); await p.waitForTimeout(60); await p.click(F + ' .fl-lente'); await p.waitForTimeout(60); };
      await p.click(F + ' .fl-lente'); await waitCount(p, 24); await fastThenSlow(); check(!(await p.$('.fp-invite')), 'without consent there is no invitation');
      await p.click('#invite'); await fastThenSlow();
      check(await p.$('.fp-invite') !== null && (await focused(p)).includes('fl-lente') && await p.evaluate(() => scrollY >= 0), 'with consent: a small invitation that leaves the focus alone');
      await p.click('.fp-invite .fp-btn:not(.fp-main)'); await p.click(F + ' .fl-collapse'); check(!(await p.$('.fp-invite')) && await waitCount(p, 12), 'declined; Collapse bypasses the games');
    },
    async languages() {
      const p = await play('', { viewport: { width: 320, height: 700 } }); await waitCount(p, 12);
      await p.click(F + ' .fl-lente'); await waitCount(p, 24); await p.$$eval('details', d => d.forEach(x => { x.open = true; }));
      for (const [l, hole] of [['hu', 'A nyúl ürege'], ['ro', 'Vizuina iepurelui'], ['de', 'Der Kaninchenbau'], ['en', 'The rabbit hole']]) {
        await p.click('[data-lang="' + l + '"]');
        const r = await p.evaluate(() => ({ lang: document.documentElement.lang, hole: document.querySelector('#hole-h').textContent, bad: (document.body.innerText.match(/undefined|\{\w+\}/) || [])[0], empty: Array.from(document.querySelectorAll('[data-t]')).filter(n => !n.textContent).map(n => n.dataset.t), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
        check(r.lang === l && r.hole === hole && !r.bad && !r.empty.length && r.wide <= 1 && await count(p) === 24, 'playground in ' + l + ' at 320 px, list kept', r);
        const keys = await p.evaluate(l => [FLSiteText, FestinaPlay.messages].map(T => Object.keys(T.en).filter(k => !T[l][k])).flat(), l); check(!keys.length, 'no missing text in ' + l, keys);
      }
    },
    async layout() {
      await each([320, 375, 390, 768, 1280], async w => {
        for (const [name, url] of [['landing', '/'], ['playground', '/playground/index.html'], ['themes', '/examples/themes.html']]) {
          const p = await open(url, { viewport: { width: w, height: 800 }, locale: 'de-DE' }); await p.waitForTimeout(300); await p.$$eval('details', d => d.forEach(x => { x.open = true; }));
          const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: Array.from(document.querySelectorAll('button, summary, nav a, .files a')).filter(b => b.getClientRects().length && b.getBoundingClientRect().height < 43.5).map(b => b.textContent) }));
          check(r.over <= 1 && !r.small.length, name + ' at ' + w + ' px (German): no overflow, targets ≥ 44 px', r);
          if (ENGINE === 'chromium') { await p.$$eval('details', d => d.forEach((x, i) => { x.open = !i; })); await p.screenshot({ path: OUT + '/screenshots/' + name + '-' + w + '.png' }); }
          await p.context().close();
        }
      });
      if (ENGINE === 'chromium') await each(['book', 'gallery', 'archive', 'workshop'], async e => { const p = await play('#env=' + e + '&scheme=' + (e === 'archive' ? 'dark' : 'light') + '&theme=' + { book: 'editorial', gallery: 'modern', archive: 'native', workshop: 'playful' }[e]); await waitCount(p, 12); await p.click(F + ' .fl-lente'); await p.$eval(F + ' .fl-bar', b => b.scrollIntoView({ block: 'end' })); await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/screenshots/website-' + e + '.png' }); });
      const d = await play('', { colorScheme: 'dark' }); await waitCount(d, 12);
      if (ENGINE === 'chromium') { await d.screenshot({ path: OUT + '/screenshots/playground-dark.png' }); await d.$eval('#export', n => n.scrollIntoView()); await d.screenshot({ path: OUT + '/screenshots/export-dark.png' }); }
      const low = await d.evaluate(() => { const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, bg = n => { for (; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] === 1) return c; } return [255, 255, 255]; };
        return Array.from(document.querySelectorAll('main p, main h1, main h2, main button, main output, main label, main legend, #code, nav a')).filter(n => n.getClientRects().length && n.textContent.trim()).map(n => { const x = lum(rgb(getComputedStyle(n).color)), y = lum(bg(n)); return [n.textContent.slice(0, 30), +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2)]; }).filter(x => x[1] < 4.5); });
      check(!low.length, 'playground contrast in the dark theme ≥ 4.5 : 1', low);
    },
    async landing() {
      const Y = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', year: 'numeric' }).format(new Date())), DAYS = Y % 4 || (Y % 100 === 0 && Y % 400) ? 365 : 366;
      const p = await open('/', { reducedMotion: 'reduce' }); check(await waitCount(p, 12, '#flakes'), 'landing page: a real list');
      await p.click('.walker.turtle'); await waitCount(p, 24, '#flakes'); await p.click('.walker.rabbit'); check(await waitCount(p, 48, '#flakes'), 'the animals on the road press the real buttons');
      for (const n of [96, 192, DAYS]) { await p.click('#flakes .fl-festina'); await waitCount(p, n, '#flakes'); }
      check(await p.$eval('#scene', n => n.classList.contains('done')), 'the star is lit at the end');
      check(await p.evaluate(() => { const s = new Set(); for (let i = 1; i <= 366; i++) s.add(FLScene.flakePath(i).d); return s.size; }) === 366, 'no two snowflakes alike, even in a leap year');
      const links = await p.$$eval('a[href]', a => a.map(x => x.href)); const codes = await each([...new Set(links.map(l => l.split('#')[0]))], async l => [l, (await p.request.get(l)).status()]);
      const made = /\/downloads\/|\/(en|hu|ro|de)\/|\/docs\/[A-Z]+\.txt$|\/(LICENSE|CONTENT_\w+|THIRD_PARTY_NOTICES)\.txt$|^https:\/\/github\.com\/zolikabai\/festina-lente$/;   // made by tools/build-public.js, checked in public.test.js
      check(codes.every(c => c[1] === 200 || made.test(c[0])), 'every link works', codes.filter(c => c[1] !== 200));
      const m = await open('/', {}, x => x.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('blocked'); } }); })); check(await waitCount(m, 12, '#flakes'), 'works with storage blocked');
    },
    // the site as a static host would serve it: under a sub-folder, only files, no redirects from us
    async subfolder() {
      const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' }, missing = [];
      const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = u.startsWith('/some/project/') && path.join(REPO, path.normalize(u.slice(13)));
        if (!f || !fs.existsSync(f)) { missing.push(u); r.writeHead(404).end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f)); });
      await new Promise(r => srv.listen(0, '127.0.0.1', r)); const B = 'http://127.0.0.1:' + srv.address().port + '/some/project/';
      for (const [u, s] of [['', '#flakes'], ['playground/', F], ['demo/', '#' + LIST]]) { const p = await open(B + u); check(await waitCount(p, 12, s), 'under a sub-folder: /' + u); }
      const p = await open(B + 'demo/'); await p.click('.play-link'); check(await waitCount(p, 12), 'the demo leads to the playground');
      check(!missing.length, 'no missing file under a sub-folder', missing); srv.close();
    },
    async position() {
      const p = await play('#env=book&total=200'); await waitCount(p, 12); await p.click(F + ' .fl-lente'); await waitCount(p, 24); await p.click(F + ' .fl-festina'); await waitCount(p, 48);
      await Promise.all([p.waitForNavigation(), p.evaluate(() => { location.reload(); })]); check(await waitCount(p, 48), 'reload returns to the expanded list', await count(p));
      await slide(p, 'step', 10); check(await waitCount(p, 10), 'a list re-created afterwards starts fresh', await count(p));
      const v = await open('/demo/'); await waitCount(v, 12, '#' + LIST); await v.click('#' + LIST + ' .fl-lente'); await waitCount(v, 24, '#' + LIST); const link = v.locator('#' + LIST + ' ' + ROW).nth(20); await link.scrollIntoViewIfNeeded(); const top = (await link.boundingBox()).y;
      await Promise.all([v.waitForURL(/item\.html/), link.click()]); await v.goBack(); const back = await waitCount(v, 24, '#' + LIST); await v.waitForTimeout(400);
      check(back && Math.abs((await link.boundingBox()).y - top) < 60, 'Back returns to the expanded list and the reading position', [back, top, (await link.boundingBox()).y]);
      const n = await browser.newContext({ javaScriptEnabled: false }).then(c => c.newPage()); await n.goto(BASE + '/playground/index.html'); check(await n.locator('.noscript').isVisible(), 'without JavaScript: an explanation');
    }
  };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(sections);
  await each(only, n => sections[n]().catch(e => check(false, 'section ' + n + ' stopped', String(e).slice(0, 500))).then(async () => { for (const c of browser.contexts()) await c.close(); }));
  check(!errors.length, 'no page or console errors', errors.slice(0, 5)); check(!outside.length, 'no external requests', outside);
  await browser.close();
  fs.writeFileSync(OUT + '/site-results-' + ENGINE + '.json', JSON.stringify({ engine: ENGINE, pass, fail, results }, null, 1));
  console.log(`site [${ENGINE}]: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
