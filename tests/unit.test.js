// Pure-logic tests: node tests/unit.test.js  (no dependencies)
'use strict';
const assert = require('assert');
const FL = require('../src/festina-lente.js');
const FP = require('../src/festina-prefs.js');
let n = 0;
const t = (name, fn) => { fn(); n++; };
const adds = (s, tot, o) => FL.steps(s, tot, o).map(x => x.kind + '+' + x.add).join(' ');

t('initial: rabbit equals turtle → only turtle', () => assert.strictEqual(adds(12, 257), 'lente+12'));
t('24 → turtle +12, rabbit +24', () => assert.strictEqual(adds(24, 257), 'lente+12 festina+24'));
t('192 of 257 → rabbit limited to 65', () => { const s = FL.steps(192, 257); assert.strictEqual(s[1].add, 65); assert.strictEqual(s[1].limited, true); });
t('252 of 256 → one button +4', () => assert.strictEqual(adds(252, 256), 'lente+4'));
t('all shown → no buttons', () => assert.strictEqual(adds(257, 257), ''));
t('empty → no buttons', () => assert.strictEqual(adds(0, 0), ''));
t('one item shown → nothing', () => assert.strictEqual(adds(1, 1), ''));
t('rabbit never smaller than turtle', () => assert.strictEqual(adds(6, 100), 'lente+12'));
t('maxBatch caps the rabbit', () => assert.strictEqual(adds(768, 10000, { maxBatch: 500 }), 'lente+12 festina+500'));
t('unknown total → uncapped', () => assert.strictEqual(adds(48, null), 'lente+12 festina+48'));
t('custom step', () => assert.strictEqual(adds(5, 30, { step: 5 }), 'lente+5'));
t('custom step 2', () => assert.strictEqual(adds(10, 30, { step: 5 }), 'lente+5 festina+10'));
t('sequence 24 → 257', () => { let s = 24; const seq = [s]; while (FL.steps(s, 257).length) { const st = FL.steps(s, 257); s += st[st.length - 1].add; seq.push(s); } assert.deepStrictEqual(seq, [24, 48, 96, 192, 257]); });
t('every language has every key', () => { const keys = Object.keys(FL.messages.en); for (const l of ['hu', 'ro', 'de']) assert.deepStrictEqual(Object.keys(FL.messages[l]).filter(k => !keys.includes(k)), []), assert.deepStrictEqual(keys.filter(k => !(k in FL.messages[l])), [], l); });

// preferences with an in-memory storage double
const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => { throw new Error('clear() must never be called'); }, m }; };
t('prefs: changed / reset only own keys', () => {
  const s = mem(); global.localStorage = s; s.setItem('other.app', 'x');
  const p = FP.create({ namespace: 'demo', defaults: { theme: 'auto', size: '100' } });
  assert.strictEqual(p.isDefault(), true);
  p.set('theme', 'dark'); assert.deepStrictEqual(p.changed(), ['theme']); assert.strictEqual(s.getItem('demo.theme'), 'dark');
  p.set('theme', 'auto'); assert.strictEqual(p.isDefault(), true); assert.strictEqual(s.getItem('demo.theme'), null);
  p.set('size', '130'); p.reset(); assert.strictEqual(p.isDefault(), true); assert.strictEqual(s.getItem('other.app'), 'x');
  p.set('unregistered', 'x'); assert.strictEqual(s.getItem('demo.unregistered'), null);
});
t('prefs: no storage', () => { global.localStorage = undefined; const p = FP.create({ defaults: { a: '1' } }); p.set('a', '2'); assert.strictEqual(p.get('a'), '2'); p.reset(); assert.strictEqual(p.get('a'), '1'); assert.strictEqual(p.persistent, false); });
t('prefs: persistence off removes own keys only', () => { const s = mem(); global.localStorage = s; s.setItem('x', 'y'); const p = FP.create({ namespace: 'n', defaults: { a: '1' } }); p.set('a', '2'); p.setPersistence(false); assert.strictEqual(s.getItem('n.a'), null); assert.strictEqual(s.getItem('x'), 'y'); assert.strictEqual(p.get('a'), '2'); });
t('prefs: a refusal holds for the next page and the other tab; reset does not undo it', () => { const s = mem(); global.localStorage = s; const make = () => FP.create({ namespace: 'n', defaults: { a: '1' } }), one = make(), other = make(); one.set('a', '2'); one.setPersistence(false); assert.deepStrictEqual([...s.m], [['n:persistence', 'off']]); other.set('a', '3'); assert.deepStrictEqual([...s.m.keys()], ['n:persistence']); const next = make(); assert.strictEqual(next.persistent, false); assert.strictEqual(next.get('a'), '1'); next.reset(); assert.strictEqual(make().persistent, false); next.setPersistence(true); next.set('a', '4'); assert.strictEqual(make().get('a'), '4'); });
t('prefs: the storage probe leaves a stranger’s key alone', () => { const s = mem(); global.localStorage = s; s.setItem('__festina_probe__', 'mine'); FP.create({ defaults: { a: '1' } }).set('a', '2'); assert.strictEqual(s.getItem('__festina_probe__'), 'mine'); });
t('prefs: a stored value outside the list is ignored; reload follows another page', () => { const s = mem(); global.localStorage = s; s.setItem('n.size', '5000'); const p = FP.create({ namespace: 'n', defaults: { size: '100' }, values: { size: ['100', '130'] } }); assert.strictEqual(p.get('size'), '100'); s.setItem('n.size', '130'); p.reload(); assert.strictEqual(p.get('size'), '130'); });
t('the public build stops when text and record differ, and accepts only expected files', () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), root = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-gate-'));
  const run = (tool, change) => { const w = fs.mkdtempSync(path.join(dir, 'w-')); for (const d of ['about', 'content', 'demo', 'dist', 'docs', 'examples', 'index.html', 'package', 'LICENSE', 'README.md', 'CONTENT_RIGHTS.md', 'CONTENT_SOURCES.md', 'THIRD_PARTY_NOTICES.md', 'CONTRIBUTING.md', 'playground', 'site', 'src', 'tools']) fs.cpSync(path.join(root, d), path.join(w, d), { recursive: true }); change(w); const r = spawnSync(process.execPath, [path.join(w, 'tools', tool), path.join(w, 'out')]); return { code: r.status, made: fs.existsSync(path.join(w, 'out')) }; };
  const edit = (f, fn) => w => { const p = path.join(w, f); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); }, stopped = { code: 1, made: false };
  try {
    assert.deepStrictEqual(run('build-public.js', () => {}), { code: 0, made: true });
    assert.deepStrictEqual(run('build-public.js', edit('demo/memoria-words.js', s => s.replace('Este van', 'Este volt'))), stopped);
    assert.deepStrictEqual(run('build-public.js', edit('content/content-provenance.json', s => s.replace('demo/art/', 'content/../demo/art/'))), stopped);
    assert.deepStrictEqual(run('build-public.js', edit('src/festina-play.js', s => s + '\n// /home/someone')), stopped);
    assert.deepStrictEqual(run('build-release.js', () => {}), { code: 0, made: true });
    assert.deepStrictEqual(run('build-release.js', edit('src/festina-lente.js', s => s + '\n// FLMemoria')), stopped);
    assert.deepStrictEqual(run('build-release.js', edit('package/README.md', s => s + '\nFLMemoria')), stopped);
    assert.deepStrictEqual(run('build-release.js', edit('src/festina-lente.css', s => s + '\n/* newer than dist */')), stopped);
    assert.deepStrictEqual(run('build-public.js', edit('demo/proverbia.js', s => s.replace('Lassan siess', 'Lassan sietve'))), stopped);
    assert.deepStrictEqual(run('build-public.js', edit('demo/proverbia.js', s => s.replace('|Egy harcz nem győzelem.', '|Mindennek van ideje!'))), stopped);
  } finally { fs.rmSync(dir, { recursive: true }); }
});
// demonstration calendar (Gregorian; the component itself knows nothing about it)
const CAL = Object.assign({}, require('../demo/calendar.js'));
t('leap years', () => assert.deepStrictEqual([1900, 2000, 2026, 2027, 2028, 2100].map(CAL.daysIn), [365, 366, 365, 365, 366, 365]));
t('day numbers around the edges', () => { assert.strictEqual(CAL.numberOf(2026, 12, 23), 357); assert.strictEqual(CAL.numberOf(2028, 2, 29), 60); assert.strictEqual(CAL.numberOf(2028, 12, 31), 366); assert.deepStrictEqual(CAL.dateOf(2027, 60), { year: 2027, month: 3, day: 1 }); assert.deepStrictEqual(CAL.dateOf(2028, 59), { year: 2028, month: 2, day: 28 }); });
t('today is the date in Bucharest, winter and summer', () => { assert.strictEqual(CAL.today(new Date('2026-12-31T21:59:59Z')).number, 365); assert.deepStrictEqual(CAL.today(new Date('2026-12-31T22:00:00Z')), { year: 2027, month: 1, day: 1, number: 1 }); assert.strictEqual(CAL.today(new Date('2026-06-30T21:00:00Z')).month, 7); });
t('the component contains no calendar, flag or cultural data', () => { for (const f of ['festina-lente.js', 'festina-lente.css']) assert.ok(!/FLCalendar|memoria|Bucharest|\.svg|leap/i.test(require('fs').readFileSync(__dirname + '/../src/' + f, 'utf8'))); });
// which modes a list offers
const quiet = fn => { const w = console.warn, said = []; console.warn = x => said.push(x); try { return [fn(), said.length]; } finally { console.warn = w; } };
t('modes: every mixture, in any order, case and repetition', () => {
  for (const m of [['turtle'], ['rabbit'], ['scroll'], ['turtle', 'rabbit'], ['turtle', 'scroll'], ['rabbit', 'scroll'], ['turtle', 'rabbit', 'scroll']]) {
    assert.deepStrictEqual(quiet(() => FL.readModes(m)), [m, 0]); assert.deepStrictEqual(quiet(() => FL.readModes(m.slice().reverse().join(' ').toUpperCase())), [m, 0]); assert.deepStrictEqual(quiet(() => FL.readModes(m.concat(m).join(', '))), [m, 0]);
  }
});
t('modes: nothing said keeps the earlier behaviour; nothing usable is turtle and rabbit, never automatic', () => {
  assert.deepStrictEqual(quiet(() => FL.readModes(null)), [null, 0]); assert.deepStrictEqual(quiet(() => FL.readModes(undefined)), [null, 0]);
  for (const bad of ['', '  ', [], 'hare', ['snail', 'fox'], 5, true, {}, [null]]) assert.deepStrictEqual(quiet(() => FL.readModes(bad)), [['turtle', 'rabbit'], 1], JSON.stringify(bad));
  assert.deepStrictEqual(quiet(() => FL.readModes('turtle hare')), [['turtle'], 1]);
});
t('steps by mode: turtle alone, rabbit alone up to the end, scroll alone has none', () => {
  const T = { modes: ['turtle'] }, R = { modes: ['rabbit'] };
  assert.strictEqual(adds(48, 257, T), 'lente+12'); assert.strictEqual(adds(12, 257, R), 'festina+12'); assert.strictEqual(adds(96, 257, R), 'festina+96'); assert.strictEqual(adds(250, 257, R), 'festina+7');
  assert.strictEqual(adds(6, 100, R), 'festina+6'); assert.strictEqual(adds(200, 1000, { modes: ['rabbit'], maxBatch: 50 }), 'festina+50'); assert.strictEqual(adds(48, 257, { modes: ['scroll'] }), ''); assert.strictEqual(adds(257, 257, R), '');
  let s = 12, k = 0; while (FL.steps(s, 5000, R).length) { s += FL.steps(s, 5000, R)[0].add; k++; } assert.deepStrictEqual([s, k], [5000, 9]);
});
// Proverbia
const PV = require('../demo/proverbia.js');
t('proverbs: four languages, no text twice, every one with a place in its book', () => {
  assert.deepStrictEqual(PV.LANGS, ['hu', 'ro', 'en', 'de']); let all = 0; const texts = new Set();
  for (const l of PV.LANGS) { assert.ok(PV.list[l].length >= 24, l); for (const x of PV.list[l]) { all++; texts.add(x.text.join(' ').toLowerCase()); assert.strictEqual(PV.get(x.id), x); assert.ok(x.page > 0 && x.leaf > 0 && /^https:\/\/archive\.org\/details\/[a-z0-9]+\/page\/n\d+\/mode\/1up$/.test(x.src)); } }
  assert.strictEqual(all, PV.count()); assert.strictEqual(texts.size, all); assert.strictEqual(PV.get('hu-0'), null); assert.strictEqual(PV.get('constructor'), null);
});
t('proverbs: a proverb for the day only when there is one for every day', () => {
  for (const l of PV.LANGS) assert.strictEqual(PV.forDay(l, 12, 24), null);     // today no language has 366
  const rows = Array.from({ length: 366 }, (_, i) => i), of = (m, d) => PV.forDay('hu', m, d, rows);
  assert.deepStrictEqual([of(1, 1), of(2, 28), of(2, 29), of(3, 1), of(12, 31)], [0, 58, 59, 60, 365]); for (const [m, d] of [[2, 30], [13, 1], [0, 1], [4, 31]]) assert.strictEqual(of(m, d), null); assert.strictEqual(PV.forDay('hu', 1, 1, rows.slice(1)), null);
});
t('the minified files are made from the present sources, keep the notice and stay under 11.2 KiB', () => {
  const fs = require('fs'), path = require('path'), sha = b => require('crypto').createHash('sha256').update(b).digest('hex'), root = path.join(__dirname, '..'), B = JSON.parse(fs.readFileSync(path.join(root, 'dist/BUILD.json'), 'utf8'));
  for (const f in B.source) assert.strictEqual(sha(fs.readFileSync(path.join(root, f))), B.source[f], f);
  let gz = 0; for (const f of B.files) { const b = fs.readFileSync(path.join(root, 'dist', f.file)); assert.strictEqual(sha(b), f.sha256); assert.ok(b.toString().startsWith('/*! Festina Lente v' + FL.version)); gz += require('zlib').gzipSync(b, { level: 9 }).length; } assert.ok(gz <= 11468 && Math.abs(gz - B.total.gzip) < 60, String(gz));
  const small = require('../dist/festina-lente.min.js'); assert.strictEqual(small.version, FL.version); assert.deepStrictEqual(Object.keys(small), Object.keys(FL)); assert.deepStrictEqual(small.messages, FL.messages);
});
t('the size told on the page and in the README is the measured one', () => {
  const fs = require('fs'), rd = f => fs.readFileSync(__dirname + '/../' + f, 'utf8'), B = JSON.parse(rd('dist/BUILD.json')), k = (B.total.gzip / 1024).toFixed(2);
  assert.ok(rd('README.md').includes(k + ' KiB')); assert.ok(rd('index.html').includes(k + ' KiB')); const i = rd('site/i18n.js'); assert.ok(i.includes(k + ' KiB') && i.split(k.replace('.', ',') + ' KiB').length === 4);
  assert.ok(rd('LICENSE').startsWith('MIT License\n\nCopyright (c) 2026 Zoltán Kabai\n')); for (const f of fs.readdirSync(__dirname + '/../src')) assert.ok(rd('src/' + f).slice(0, 1200).includes('MIT License. Copyright (c) 2026 Zoltán Kabai'), f);
});
t('site texts: no name is used twice, every text is there in four languages', () => {
  const fs = require('fs'), src = ['site/i18n.js', 'site/pages-text.js'].map(f => fs.readFileSync(__dirname + '/../' + f, 'utf8')), names = src.join('\n').match(/(?<=^ {4}|\], )\w+(?=: \[')/gm);
  assert.ok(names.length > 100); assert.deepStrictEqual(names.filter((n, i) => names.indexOf(n) !== i), []); const w = {}; for (const s of src) new Function('window', s)(w);
  for (const l of ['en', 'hu', 'ro', 'de']) for (const n of names) assert.ok(w.FLSiteText[l][n], l + ' ' + n);
});
t('other paths: the README and the page say what the common list says', () => {
  const fs = require('fs'), rd = f => fs.readFileSync(__dirname + '/../' + f, 'utf8'), P = require('../site/paths.js'), R = rd('README.md'), H = rd('docs/index.html');
  P.forEach((p, i) => { assert.ok(p.when.length === 4 && p.when.every(x => x.length > 40)); assert.ok(R.includes('- [' + p.name + '](' + p.url + '): ' + p.when[0] + '\n'), p.name); assert.ok(H.includes('<li><a href="' + p.url + '">' + p.name + '</a> <span data-t="path' + (i + 1) + '">'), p.name); }); assert.strictEqual((H.match(/data-t="path\d/g) || []).length, P.length);
});
t('the version is the same everywhere', () => { const fs = require('fs'), v = require('../src/festina-lente.js').version; assert.ok(fs.readFileSync(__dirname + '/../CITATION.cff', 'utf8').includes('version: ' + v + '\n')); });
t('archives: the same content always gives the same bytes', () => { const z = require('../tools/zip.js'), a = [['b', Buffer.from('2')], ['a', Buffer.from('1')]]; assert.ok(z(a).equals(z(a.slice().reverse()))); assert.strictEqual(z(a).readUInt32LE(14), 0x83dcefb7); });
console.log(n + ' passed, 0 failed');
