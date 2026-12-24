#!/usr/bin/env node
// Copies the public website into an empty folder, from an explicit list of files. Nothing else is ever published.
// Usage: node tools/build-public.js <empty-or-new-folder> [--copy=https://…/]      --copy: for a second address, see mirror.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.resolve(process.argv[2] || (console.error('output folder?'), process.exit(2)));
const FILES = [
  'index.html', 'about/index.html', 'docs/index.html',
  'demo/index.html', 'demo/item.html', 'demo/demo.css', 'demo/demo.js', 'demo/data.js',
  'demo/calendar.js', 'demo/proverbia.js', 'demo/memoria-words.js', 'demo/memoria-art.js', 'demo/worlds-text.js', 'demo/demo-text.js', 'demo/item-text.js', 'demo/worlds.js', 'demo/worlds.css',
  'playground/index.html', 'playground/playground.css', 'playground/playground.js', 'playground/hosts.js', 'playground/export.js',
  'examples/minimal.html', 'examples/portfolio.html', 'examples/complete.html',
  'site/site.css', 'site/site.js', 'site/i18n.js', 'site/pages-text.js', 'site/paths.js', 'site/landing.js', 'site/collection.js', 'site/scene.js',
  'src/festina-lente.js', 'src/festina-lente.css', 'src/festina-themes.css', 'src/festina-play.js', 'src/festina-play.css',
  'src/festina-prefs.js', 'src/festina-header.js', 'src/festina-header.css'
];
// copied byte for byte: pictures named in the provenance record, flags and their licence
// nothing is built unless the content agrees with its record
if (require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'check-content.js')], { stdio: 'inherit' }).status !== 0) { console.error('content check failed: nothing was built'); process.exit(1); }
const ASSETS = ['gb.svg', 'hu.svg', 'ro.svg', 'de.svg', 'LICENSE.txt'].map(f => 'site/flags/' + f)
  .concat(...JSON.parse(fs.readFileSync(path.join(ROOT, 'content/content-provenance.json'), 'utf8')).entries.map(e => (e.localFiles || []).map(f => f.file)));
const strange = ASSETS.filter(f => !/^(demo\/art\/[a-z0-9-]+-(480|960)\.jpg|site\/flags\/([a-z]{2}\.svg|LICENSE\.txt))$/.test(f));
if (strange.length) { console.error('unexpected file in the record: ' + strange[0]); process.exit(1); }
ASSETS.push('site/share.jpg', 'site/icon-180.png');
const PRIVATE = /\/home\/|\/Users\/|127\.0\.0\.1|localhost|[\w.+-]+@[\w-]+\.\w{2,}/i, noGitHub = process.argv.includes('--without-github');
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) { console.error('not empty: ' + OUT); process.exit(2); }

// the texts of the pages, read from the same files the browser reads
const root = {}; for (const f of ['site/i18n.js', 'site/pages-text.js', 'site/paths.js', 'demo/worlds-text.js', 'demo/demo-text.js', 'demo/item-text.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(root);
const { VERSION, core, named } = require('./package.js'), page = require('./site-page.js')(root, VERSION, noGitHub), LANGS = page.LANGS;
const to = process.argv.find(a => a.startsWith('--copy=')), copy = to && require('./mirror.js')(to.slice(7), page.SITE);
const ready = [], add = (f, s) => {   // first everything is read and checked, then written
  if (noGitHub && f.endsWith('.html')) s = s.replace(/ ?<a [^>]*href="https:\/\/github\.com\/[^>]*>[^<]*<\/a>/g, '');
  const bad = s.match(PRIVATE); if (bad) { console.error('private text in ' + f + ': ' + bad[0]); process.exit(1); }
  if (f.endsWith('.html') && !f.startsWith('examples/') && !f.endsWith('demo/item.html') && !(s.includes('og:image"') && s.includes('rel="canonical"') && s.includes('application/ld+json') && !/noindex/.test(s))) { console.error('not ready for sharing: ' + f); process.exit(1); }
  if (!copy) ready.push([f, s]); else if (!copy.OMIT.includes(f)) ready.push([f, copy.mark(s, f)]);
};
// every page five times: once at its old address, in the language of the browser, and once for each language at an address of its own
for (const f of FILES) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), p = f.endsWith('.html') && !f.startsWith('examples/');
  if (!p) { add(f, s); continue; }
  add(f, page.adapt(s, f, null)); for (const l of LANGS) add(l + '/' + f, page.adapt(s, f, l));
}
// the collections as plain pages: every entry in the HTML, once, in its own language
const shell = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8'), coll = require('./site-collections.js')(root, page, shell);
for (const [f, s] of coll.pages) add(f, s);
for (const f of ['CONFIGURATION', 'THEMING', 'ACCESSIBILITY', 'PRIVACY', 'LIMITATIONS']) add('docs/' + f + '.txt', fs.readFileSync(path.join(ROOT, 'docs', f + '.md'), 'utf8'));
add('sitemap.xml', page.sitemap(coll)); add('robots.txt', page.robots()); add('llms.txt', page.llms());
for (const f of ['LICENSE', 'CONTENT_RIGHTS.md', 'CONTENT_SOURCES.md', 'THIRD_PARTY_NOTICES.md', 'CONTRIBUTING.md']) add(f.replace(/\.md$/, '') + '.txt', fs.readFileSync(path.join(ROOT, f), 'utf8'));
const archive = require('./zip.js')(named('festina-lente-' + VERSION, core()));
for (const [f, s] of ready) { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); }
for (const f of ASSETS) { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f)); }
fs.mkdirSync(path.join(OUT, 'downloads')); fs.writeFileSync(path.join(OUT, 'downloads/festina-lente-' + VERSION + '-core.zip'), archive);
console.log(ready.length + ASSETS.length + 1 + ' files → ' + OUT);
