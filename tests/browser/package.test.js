// Festina Lente — the component-only folder, served alone: the examples work without anything from the website. Browser emulation only.
// BASE serves the unpacked archive festina-lente-…-examples.zip.
'use strict';
const pw = require(process.env.PW || 'playwright-core'), fs = require('fs'), ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE, OUT = process.env.OUT || '/tmp';
let pass = 0, fail = 0; const results = [], check = (ok, name, info) => { results.push({ ok: !!ok, name, info }); if (ok) pass++; else { fail++; console.log('FAIL [' + ENGINE + '] ' + name + ' — ' + JSON.stringify(info)); } };
(async () => {
  const b = await pw[ENGINE].launch(), c = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await c.newPage(), asked = [], errors = [];
  p.on('request', r => asked.push(r.url())); p.on('pageerror', e => errors.push(String(e))); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
  const shown = id => p.evaluate(id => { const c = document.getElementById(id).festinaLente; return [c.shown, c.nodes.filter(n => n.getClientRects().length).length]; }, id);
  await p.goto(BASE + '/examples/static.html'); await p.waitForTimeout(200); check(String(await shown('book')) === '12,12', 'static: 12 of 40 at the start', await shown('book'));
  await p.click('#book .fl-lente'); check(String(await shown('book')) === '24,24', 'static: the turtle adds 12', await shown('book')); await p.click('#book .fl-lente'); await p.click('#book .fl-lente'); check(String(await shown('book')) === '40,40', 'static: the end is reached', await shown('book'));
  await p.goto(BASE + '/examples/provider.html'); await p.waitForTimeout(300); await p.click('#unknown .fl-festina, #unknown .fl-lente'); await p.waitForTimeout(300); check(String(await shown('unknown')) === '24,24', 'provider: 24 of an unknown total', await shown('unknown'));
  await p.click('#unknown .fl-festina'); await p.waitForTimeout(300); await p.click('#unknown .fl-lente'); await p.waitForTimeout(300); check(String(await shown('unknown')) === '50,50' && /50/.test(await p.textContent('#unknown .fl-status')), 'provider: the count ends truthfully at 50', await shown('unknown'));
  const ids = () => p.$$eval('#repeating li:not([hidden])', l => l.map(n => n.textContent).join()), all = Array.from({ length: 30 }, (_, i) => '#' + (i + 1)).join(); let presses = 0, retries = 0; for (; presses < 20 && await ids() !== all; presses++) { const r = await p.isVisible('#repeating .fl-retry'); if (r) retries++; await p.click('#repeating ' + (r ? '.fl-retry' : '.fl-lente')); await p.waitForTimeout(60); }
  check(await ids() === all && retries === 1 && /30 \/ 30/.test(await p.textContent('#repeating .fl-status')), 'provider: repeated records and one failure: all 30 items once, in order', [await ids(), retries]);
  check(!errors.length, 'no errors', errors); check(asked.every(u => u.startsWith(BASE)), 'no request leaves the folder', asked.filter(u => !u.startsWith(BASE)));
  await b.close(); fs.writeFileSync(`${OUT}/package-${ENGINE}.json`, JSON.stringify({ engine: ENGINE, pass, fail, results }, null, 1)); console.log(`package [${ENGINE}]: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
