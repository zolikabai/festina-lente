// Festina Lente — the website as a search engine without JavaScript gets it: addresses, languages, texts, structured data, sitemap.
// Usage: node tests/site.test.js <folder made by tools/build-public.js> [--copy=https://…/ as given there]      No browser and no network.
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert'), DIR = path.resolve(process.argv[2] || (console.error('folder?'), process.exit(2))), SITE = 'https://festina-lente.kabai.name/', LANGS = ['en', 'hu', 'ro', 'de'];
const to = process.argv.find(a => a.startsWith('--copy=')), copy = to && require('../tools/mirror.js')(to.slice(7), SITE);   // a copy is read without its marks: everything below must be true for it too
let n = 0; const t = (name, fn) => { try { fn(); n++; } catch (e) { console.log('FAIL ' + name + ': ' + e.message.slice(0, 600)); process.exitCode = 1; } };
const has = u => { let p = path.join(DIR, decodeURI(u)); if (u === '' || u.endsWith('/')) p = path.join(p, 'index.html'); return fs.existsSync(p) && fs.statSync(p).isFile() ? p : null; }, raw = u => fs.readFileSync(has(u) || path.join(DIR, u), 'utf8'), rd = u => (copy ? copy.undo(raw(u), u === '' || u.endsWith('/') ? u + 'index.html' : u) : raw(u));
const TRANSLATED = ['', 'demo/', 'playground/', 'docs/', 'about/', 'gallery/'], OWN = ['proverbia/', 'memoria/'], all = LANGS.flatMap(l => TRANSLATED.concat(OWN).map(p => ({ l, p, u: l + '/' + p })));
const un = s => s.replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), one = (h, re) => { const m = [...h.matchAll(re)]; assert.strictEqual(m.length, 1, re + ' ' + m.length + '×'); return un(m[0][1]); };
const text = h => un(h.replace(/<(script|style|pre|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/[\s\S]*<main[^>]*>/, '').replace(/<\/main>[\s\S]*/, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ld = h => JSON.parse(one(h.replace(/&/g, '&amp;').replace(/&amp;(?=lt;|quot;|amp;)/g, '&'), /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g));
const page = {}; for (const x of all) page[x.u] = rd(x.u);

for (const { l, p, u } of all) t(u + ': language, address, title, words', () => {
  const h = page[u]; assert.strictEqual(one(h, /<html[^>]* lang="(\w+)"/g), l); assert.strictEqual(one(h, /<link rel="canonical" href="([^"]+)"/g), SITE + u); assert.strictEqual(one(h, /property="og:url" content="([^"]+)"/g), SITE + u); assert.ok(!/noindex/.test(h));
  const title = one(h, /<title>([^<]+)</g), d = one(h, /name="description" content="([^"]+)"/g); assert.strictEqual(one(h, /property="og:title" content="([^"]+)"/g), title); assert.strictEqual(one(h, /property="og:description" content="([^"]+)"/g), d); assert.ok(d.length > 60 && d.length < 260, d);
  assert.strictEqual((h.match(/<h1[ >]/g) || []).length, 1); assert.ok(text(h).split(' ').length > (p === 'playground/' ? 20 : 70), text(h).length + ' characters'); assert.ok(!/undefined|\{\w+\}|@@/.test(text(h)), 'unfinished'); assert.ok(!/data-t="\w+"><\//.test(h), 'empty text');
  const alt = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => m[1] + ' ' + m[2]); assert.deepStrictEqual(alt, TRANSLATED.includes(p) ? LANGS.map(x => x + ' ' + SITE + x + '/' + p).concat('x-default ' + SITE + 'en/' + p) : []);
});
t('titles and descriptions: none twice', () => { for (const re of [/<title>([^<]+)</g, /name="description" content="([^"]+)"/g]) { const v = all.map(x => one(page[x.u], re)); assert.deepStrictEqual(v.filter((x, i) => v.indexOf(x) !== i), []); } });
t('the old addresses stay, point to the English page as the one to list, and offer all languages', () => { for (const p of ['', 'demo/', 'playground/', 'docs/', 'about/']) { const h = rd(p); assert.strictEqual(one(h, /<link rel="canonical" href="([^"]+)"/g), SITE + 'en/' + p); assert.ok(!/rel="alternate"|noindex|data-page/.test(h)); assert.strictEqual(one(h, /property="og:url" content="([^"]+)"/g), SITE + p); for (const l of LANGS) assert.ok(h.includes('hreflang="' + l + '" href="' + '../'.repeat(p ? 1 : 0) + l + '/' + p + '"')); } });
t('single records are not for search results', () => { for (const l of ['', 'en/', 'hu/', 'ro/', 'de/']) assert.ok(/name="robots" content="noindex/.test(rd(l + 'demo/item.html'))); });
t('every link in the files leads somewhere, also its anchor; every page is reached from the first one', () => {
  const seen = new Set(), todo = [''], bad = [], bare = new Set(); while (todo.length) { const u = todo.pop(); if (seen.has(u)) continue; seen.add(u); if (!/(^|\/)$|\.html$/.test(u)) continue; const h = rd(u).replace(/<pre[\s\S]*?<\/pre>/g, '');
    for (const m of h.matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) { const v = un(m[1]); if (/^(https?|data):/.test(v)) continue; const x = new URL(v, SITE + u), w = decodeURI(x.pathname.slice(1)); if (!has(w)) { bad.push(u + ' → ' + v); continue; } if (/index\.html$/.test(w)) bare.add(u + ' → ' + v);
      if (x.hash && !/=/.test(x.hash) && !rd(w).includes('id="' + x.hash.slice(1) + '"')) bad.push(u + ' → ' + v + ' (anchor)'); if (!seen.has(w)) todo.push(w); } }
  assert.deepStrictEqual(bad, []); assert.deepStrictEqual([...bare], []); assert.deepStrictEqual(all.filter(x => !seen.has(x.u)).map(x => x.u), []);
});
t('links inside a language stay in it', () => { for (const { l, u } of all) for (const m of page[u].matchAll(/<a (?![^>]*hreflang)[^>]*href="(?!https?:|#)([^"]+)"/g)) { const w = new URL(m[1], SITE + u).pathname; assert.ok(w.startsWith('/' + l + '/') || /^\/(downloads|examples|docs\/[A-Z]|[A-Z_]+\.txt)/.test(w), u + ' → ' + w); } });
t('code shown to the reader is unchanged', () => { const pre = h => (h.match(/<pre[\s\S]*?<\/pre>/g) || []).join(), src = pre(fs.readFileSync(path.join(__dirname, '../docs/index.html'), 'utf8')); for (const l of LANGS) assert.strictEqual(pre(page[l + '/docs/']), src); });
t('the collections are complete, each text once on the whole website, in its own language', () => {
  const P = require('../demo/proverbia.js'), W = require('../demo/memoria-words.js').words, A = require('../demo/memoria-art.js').art, ids = u => [...page[u].matchAll(/<li id="([^"]+)"/g)].map(m => m[1]);
  for (const l of LANGS) { assert.deepStrictEqual(ids(l + '/proverbia/'), P.list[l].map(x => x.id)); assert.deepStrictEqual(ids(l + '/gallery/'), A.map(x => x.id)); }
  assert.deepStrictEqual(LANGS.flatMap(l => ids(l + '/memoria/')).sort(), W.map(x => x.id).sort());
  for (const w of W) { const l = LANGS.includes(w.lang) ? w.lang : 'en', h = page[l + '/memoria/']; const li = h.slice(h.indexOf('<li id="' + w.id + '"'), h.indexOf('</li>', h.indexOf('<li id="' + w.id + '"'))); assert.ok(li.includes('<blockquote lang="' + w.lang + '"') && w.text.every(x => un(li).includes(x)) && un(li).includes(w.src), w.id); }
  for (const l of LANGS) { const h = page[l + '/gallery/']; assert.strictEqual((h.match(/<img loading="lazy"[^>]* width="\d+" height="\d+"[^>]* alt="[^"]{20,}"/g) || []).length, A.length - 1); assert.strictEqual((h.match(/<img fetchpriority="high"/g) || []).length, 1); assert.ok(!/<img(?![^>]*alt=)/.test(h)); }
});
t('structured data: valid, consistent, and the same as what the page shows', () => {
  for (const { l, p, u } of all) { const h = page[u], g = ld(h)['@graph'], ids = g.map(x => x['@id']), get = y => g.filter(x => x['@type'] === y)[0]; assert.strictEqual(new Set(ids).size, ids.length); const web = g.find(x => x['@id'] === SITE + u + '#webpage');
    assert.strictEqual(web.url, SITE + u); assert.strictEqual(web.inLanguage, l); assert.strictEqual(web.name, one(h, /<title>([^<]+)</g)); assert.strictEqual(web.description, one(h, /name="description" content="([^"]+)"/g)); assert.strictEqual(get('WebSite').url, SITE); assert.strictEqual(get('Person').name, 'Zoltán Kabai');
    assert.ok(!/aggregateRating|review|datePublished|offers|Organization/i.test(JSON.stringify(g).replace(/"(name|description|text)":"[^"]*"/g, '')));
    const s = get('SoftwareSourceCode'); assert.strictEqual(!!s, ['', 'demo/', 'playground/', 'docs/'].includes(p)); if (s) { assert.strictEqual(s.version, require('../src/festina-lente.js').version); assert.strictEqual(s.license, 'https://opensource.org/license/mit'); }
    if (p) assert.strictEqual(get('BreadcrumbList').itemListElement[1].item, SITE + u);
    if (['proverbia/', 'memoria/', 'gallery/'].includes(p)) { const m = web.mainEntity, shown = [...h.matchAll(/<li id="([^"]+)"/g)].map(x => SITE + u + '#' + x[1]); assert.strictEqual(web['@type'], 'CollectionPage'); assert.strictEqual(m.numberOfItems, shown.length); assert.deepStrictEqual(m.itemListElement.map(x => x.url || x.item.url), shown); assert.ok(!/opensource/.test(JSON.stringify(web))); for (const x of m.itemListElement) { const name = x.name || x.item.name; if (name) assert.ok(text(h).includes(name.replace(/\s+/g, ' ')), name); if (x.item && x.item.image) assert.ok(has(x.item.image.contentUrl.replace(SITE, ''))); } }
  }
});
t('the four stories end as approved, and the father speaks as he does', () => {
  const END = { en: ['My father may never read a single line of this program.', 'Yet every time I press the turtle, I hear his voice.', '„Csak lassan, csendesen.”', 'And how good it is that, if I want to hear it today, I can still call him.'],
    hu: ['Édesapám talán soha nem fogja elolvasni ennek a programnak egyetlen sorát sem.', 'Én azonban, valahányszor megnyomom a teknőst, hallom a hangját.', '„Csak lassan, csendesen.”', 'És milyen jó, hogy ha ma hallani szeretném, még fel is hívhatom.'],
    ro: ['Poate că tata nu va citi niciodată nici măcar un rând din codul acestui program.', 'Eu însă, ori de câte ori apăs pe țestoasă, îi aud vocea.', '„Cătingan.”', 'Și ce bine că, dacă vreau să-i aud vocea astăzi, încă mai pot să-l sun.'],
    de: ['Mein Vater wird vielleicht nie auch nur eine einzige Zeile dieses Programms lesen.', 'Ich aber höre seine Stimme, jedes Mal, wenn ich die Schildkröte antippe.', '„Csak lassan, csendesen.”', 'Und wie schön, dass ich ihn noch anrufen kann, wenn ich sie heute hören möchte.'] };
  const story = (h, l) => { const i = h.indexOf('<article class="story" lang="' + l + '">'); assert.ok(i > 0, l); return h.slice(i, h.indexOf('</article>', i)); }, count = (s, x) => s.split(x).length - 1;
  for (const l of LANGS) for (const u of ['about/', l + '/about/']) { const a = story(rd(u), l), w = un(a.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' '); assert.ok(w.includes(END[l].join(' ')), u + ' ' + l); if (l === 'ro') { assert.strictEqual(count(a, 'Csak lassan, csendesen'), 1); assert.strictEqual(count(a, '„Cătingan.”'), 2); assert.ok(w.includes('Tata are o vorbă. „Cătingan.” Cei care îl cunosc probabil că, citind acest cuvânt, îi și aud vocea. Eu o aud.')); } }
  for (const { l, p, u } of all) { const f = page[u].slice(page[u].indexOf('<footer')), ro = l === 'ro'; assert.ok(new RegExp('class="motto-small" lang="' + (ro ? 'ro' : 'hu') + '"[^>]*>' + (ro ? 'Cătingan\\.' : 'Csak lassan, csendesen\\.') + '<').test(f), u + ' footer'); if (ro && p !== 'memoria/' && p !== 'proverbia/') { assert.strictEqual(page[u], page[u].normalize('NFC'), u); assert.ok(!/[şţŞŢ]/.test(page[u]), u + ': cedilla'); } }
  for (const x of ['ă', 'â', 'î', 'ș', 'ț']) assert.ok(story(page['ro/about/'], 'ro').includes(x), x); assert.ok(/data-own="[^"]*">„Cătingan\.”</.test(page['ro/']) && !/„Cătingan/.test(page['hu/'].replace(/data-own="[^"]*"/g, '')));
});
t('other paths and the workshop: in every language, plain links', () => {
  const P = require('../site/paths.js'); assert.strictEqual(P.length, 6); LANGS.forEach((l, k) => { const h = page[l + '/docs/'], s = h.slice(h.indexOf('id="paths"'), h.indexOf('id="questions"')); for (const x of P) { assert.ok(s.includes('<a href="' + x.url + '">' + x.name + '</a>') && un(s).includes(x.when[k]), l + ' ' + x.name); assert.ok(!/[?#]/.test(x.url)); }
    assert.ok(h.includes('id="workshop"') && h.includes('CONTRIBUTING.txt"')); for (const p of ['', 'playground/']) assert.ok(/docs\/#paths"/.test(page[l + '/' + p]), l + '/' + p); }); assert.ok(has('CONTRIBUTING.txt'));
});
if (copy) t('the copy: out of search results, its own picture, a link to the original on every page, no files that speak for the original address', () => {
  const html = fs.readdirSync(DIR, { recursive: true }).map(String).filter(f => f.endsWith('.html')); assert.strictEqual(html.length, 45);
  for (const f of html) { const h = raw(f), u = f.replace(/index\.html$/, ''), foot = h.includes('<footer class="footer"'); assert.strictEqual((h.match(/<meta name="robots" content="noindex/g) || []).length, 1, f); assert.ok(!/http-equiv="refresh/.test(h), f); assert.strictEqual(foot, !/^examples|item\.html$/.test(f), f); if (!foot) continue;
    assert.strictEqual(one(h, /property="og:image" content="([^"]+)"/g), copy.at + 'site/share.jpg'); assert.ok(one(h, /<link rel="canonical" href="([^"]+)"/g).startsWith(SITE)); const c = h.slice(h.indexOf('<p class="foot-links copy-of">'), h.indexOf('</footer>')); for (const l of LANGS) assert.ok(c.includes('<span lang="' + l + '">')); assert.strictEqual(c.split('href="' + SITE + u + '"').length, 5, f); assert.ok(h.includes('href="https://github.com/zolikabai/festina-lente"'), f); }
  for (const f of copy.OMIT) assert.ok(!has(f), f);
});
else t('sitemap and robots.txt', () => {
  const x = rd('sitemap.xml'), loc = [...x.matchAll(/<loc>([^<]+)</g)].map(m => m[1]); assert.deepStrictEqual(loc.slice().sort(), all.map(y => SITE + y.u).sort()); assert.ok(!/lastmod/.test(x));
  for (const m of x.matchAll(/<image:loc>([^<]+)</g)) assert.ok(has(m[1].replace(SITE, ''))); assert.ok(has('site/share.jpg')); const r = rd('robots.txt'); assert.ok(/^User-agent: \*\nAllow: \/$/m.test(r) && !/Disallow/.test(r) && r.includes('Sitemap: ' + SITE + 'sitemap.xml'));
  for (const m of rd('llms.txt').matchAll(/\]\((https:\/\/festina[^)]+)\)/g)) assert.ok(has(m[1].replace(SITE, '')), m[1]);
});
if (!process.exitCode) console.log('site: ' + n + ' passed, 0 failed');
