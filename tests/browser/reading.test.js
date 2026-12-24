// Festina Lente — reading position after 🐢 and 🐇, on touch-sized screens. Emulation, not a real phone.
// ONLY=static,gallery,async,extra runs some parts (default: all).
// REPORT_ONLY=1 records without failing (used to measure an older version). BASE serves the repository root.
'use strict';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs');
// one after the other: the tests share the machine with other services
const each = async (list, f) => { const r = []; let i = 0; for (const x of list) r.push(await f(x, i++)); return r; };
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp/festina-out', LABEL = process.env.LABEL || 'reading';
let pass = 0, fail = 0; const rows = [], extra = [];
const check = (ok, name, info) => { extra.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log(`FAIL [${ENGINE}] ${name} — ${JSON.stringify(info)}`); } };
const shown = (p, id) => p.evaluate(id => document.getElementById(id).festinaLente.shown, id);
// place the control bar in the viewport: its top at a share of the height, or only its buttons visible at the very top
const place = (p, id, where) => p.evaluate(([id, where]) => { const c = document.getElementById(id).festinaLente, b = c.bar.getBoundingClientRect(), a = c.actions.getBoundingClientRect();
  const want = where === 'buttons' ? b.top - a.top + 4 : where === 'top' ? 4 : where === 'middle' ? innerHeight * .4 : innerHeight - b.height - 8; scrollTo({ top: scrollY + b.top - want, behavior: 'instant' }); }, [id, where]);
const settle = async p => { let last = ''; for (let i = 0; i < 40; i++) { await p.waitForTimeout(120); const s = await p.evaluate(() => scrollY + '/' + document.documentElement.scrollHeight); if (s === last && i > 5) return; last = s; } };
const measure = (p, id, prev) => p.evaluate(([id, prev]) => { const c = document.getElementById(id).festinaLente, r = n => { const x = c.nodes[n - 1].getBoundingClientRect(); return { item: n, top: Math.round(x.top), bottom: Math.round(x.bottom) }; };
  const h = innerHeight, first = c.nodes.findIndex((n, i) => i < c.shown && n.getBoundingClientRect().bottom > 24) + 1;
  return { previousLast: r(prev), firstNew: c.shown > prev ? r(prev + 1) : null, firstReadable: first, barTop: Math.round(c.bar.getBoundingClientRect().top), scrollY: Math.round(scrollY), viewport: h }; }, [id, prev]);
const good = m => m.firstNew && m.firstNew.top >= -2 && m.firstNew.top < m.viewport - 40;

(async () => {
  const browser = await pw[ENGINE].launch();
  const open = async (kind, vp) => { const ctx = await browser.newContext(Object.assign({ viewport: vp || { width: 390, height: 664 }, hasTouch: true, deviceScaleFactor: 2 }, ENGINE === 'firefox' ? {} : { isMobile: true })), p = await ctx.newPage(); await p.goto(BASE + '/tests/fixtures/reading.html?kind=' + kind); await p.waitForFunction(() => document.getElementById('a').festinaLente.shown === 12 && document.getElementById('b').festinaLente.shown === 12); await settle(p); return p; };
  const tap = async (p, id, kind) => { const b = await p.$(`#${id} .fl-${kind}`), x = await b.boundingBox(); await p.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); };
  const press = async (p, id, kind, where, from, to, tag) => {
    await place(p, id, where); await settle(p); const before = await measure(p, id, from); await tap(p, id, kind);
    const ok = await p.waitForFunction(([id, n]) => document.getElementById(id).festinaLente.shown === n, [id, to], { timeout: 5000 }).then(() => true, () => false);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); const right = await measure(p, id, from); await settle(p); const m = await measure(p, id, from);
    const calm = !/bottom|middle/.test(where) || Math.abs(m.scrollY - before.scrollY) <= 4;   // room enough: the page must not move at all
    rows.push({ list: tag, control: kind, bar: where, step: from + '→' + to, before: { last: before.previousLast, barTop: before.barTop, scrollY: before.scrollY }, afterPaint: right, settled: m, ok: ok && calm && good(right) && good(m) });
    if (ok && calm && good(right) && good(m)) pass++; else { fail++; if (!process.env.REPORT_ONLY) console.log(`FAIL [${ENGINE}] ${tag} ${kind} ${from}→${to} bar ${where}: ${JSON.stringify([before, right, m])}`); }
  };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : ['static', 'gallery', 'async', 'extra'];
  await each(['static', 'gallery', 'async'].filter(k => only.includes(k)), async kind => each(['bottom', 'middle', 'top', 'buttons'], async where => {
    const p = await open(kind); let n = 12;
    for (const [k, to] of [['lente', 24], ['festina', 48], ['festina', 96], ['festina', 192], ['festina', 257]]) { await press(p, 'a', k, where, n, to, kind); n = to; }
    check(await shown(p, 'b') === 12, `${kind} ${where}: the second list is untouched`);
    // 🐢 at the same sizes, in the second, independent list
    await p.evaluate(() => { const c = document.getElementById('b').festinaLente; return c.expandTo(36, { quiet: true }); }); await settle(p);
    await press(p, 'b', 'lente', where, 36, 48, kind + ' (2nd list)');
    for (const big of [84, 180, 252]) { await p.evaluate(b => document.getElementById('b').festinaLente.expandTo(b, { quiet: true }), big); await settle(p); await press(p, 'b', 'lente', where, big, Math.min(257, big + 12), kind + ' (2nd list)'); }
    await p.context().close();
  }));
  if (only.includes('extra') && !process.env.REPORT_ONLY) await require('./reading-extra.js')({ open, place, settle, measure, check, shown, tap, good, rows });
  await browser.close(); fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${LABEL}-${ENGINE}.json`, JSON.stringify({ engine: ENGINE, emulated: true, pass, fail, rows, extra }, null, 1));
  const by = {}; for (const r of rows) { const k = `${r.control} / bar ${r.bar}`; (by[k] = by[k] || [0, 0])[r.ok ? 0 : 1]++; }
  console.log(`reading [${ENGINE}]: ${pass} passed, ${fail} failed`); if (process.env.REPORT_ONLY) console.log(JSON.stringify(by));
  process.exit(fail && !process.env.REPORT_ONLY ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
