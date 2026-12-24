#!/usr/bin/env node
// Makes the archives of a release: core, examples, full, and their checksums. The same sources always give the same bytes.
// Usage: node tools/build-release.js <new-folder>
'use strict';
const fs = require('fs'), path = require('path'), zip = require('./zip.js'), { ROOT, VERSION, core, named, rd, sha } = require('./package.js');
const OUT = path.resolve(process.argv[2] || (console.error('output folder?'), process.exit(2)));
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) { console.error('not empty: ' + OUT); process.exit(2); }
if (require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'check-content.js')], { stdio: 'inherit' }).status !== 0) process.exit(1);
const N = 'festina-lente-' + VERSION, dir = d => fs.readdirSync(path.join(ROOT, d)).filter(f => fs.statSync(path.join(ROOT, d, f)).isFile()).map(f => d + '/' + f);
const examples = [['LICENSE', rd('LICENSE')], ['README.md', Buffer.from('# Festina Lente ' + VERSION + ': examples\n\nUnpack the archive and open a page of `examples/` in your browser. Start with `minimal.html`: it needs only `src/festina-lente.js` and `src/festina-lente.css`.\n`complete.html` also uses `festina-prefs.js`, `themes.html` the themes. The items on these pages are invented.\n')]].concat([...dir('examples'), ...dir('src')].map(f => [f, rd(f)]));
// everything in the repository, except what is made or fetched
const all = []; (function walk(d) { for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) { const p = d ? d + '/' + f : f; if (/^(\.git|node_modules|out|downloads)$/.test(f) || /\.zip$/.test(f)) continue; if (fs.statSync(path.join(ROOT, p)).isDirectory()) walk(p); else all.push([p, rd(p)]); } })('');
const archives = [['core', core()], ['examples', examples], ['full', all]];   // everything is checked before anything is written
fs.mkdirSync(OUT, { recursive: true }); let sums = '';
for (const [k, list] of archives) { const b = zip(named(N, list)), f = N + '-' + k + '.zip'; fs.writeFileSync(path.join(OUT, f), b); sums += sha(b) + '  ' + f + '\n'; console.log(f + ': ' + list.length + ' files, ' + b.length + ' bytes'); }
fs.writeFileSync(path.join(OUT, 'SHA256SUMS'), sums);
