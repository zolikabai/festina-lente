#!/usr/bin/env node
// Release-time step: makes dist/festina-lente.min.js and .min.css from the readable sources in src/, which stay the only ones edited by hand.
// Usage: node tools/build-min.js [--check]      --check: only compare dist/ with a fresh build
// Tool: esbuild, exact version in tools/min/package-lock.json. Get it once with:  npm ci --prefix tools/min
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), DIST = path.join(ROOT, 'dist'), LIMIT = 11468;   // 11.2 × 1024, rounded down
let esbuild; try { esbuild = require('./min/node_modules/esbuild'); } catch (e) { console.error('esbuild is missing: npm ci --prefix tools/min'); process.exit(2); }
const OPTIONS = { minify: true, target: 'es2018', charset: 'utf8', legalComments: 'inline' };   // legal comments: the notice at the top stays
const gz = b => zlib.gzipSync(b, { level: 9 }).length, check = process.argv.includes('--check');
const sum = { readable: 0, readableGzip: 0, minified: 0, gzip: 0 }, files = [];
for (const type of ['js', 'css']) {
  const source = fs.readFileSync(path.join(ROOT, 'src/festina-lente.' + type)), out = Buffer.from(esbuild.transformSync(source.toString(), Object.assign({ loader: type }, OPTIONS)).code);
  if (!out.toString().startsWith('/*! Festina Lente v')) { console.error('the notice is missing in the minified ' + type); process.exit(1); }
  const name = 'festina-lente.min.' + type, to = path.join(DIST, name);
  if (check) { if (!fs.existsSync(to) || !fs.readFileSync(to).equals(out)) { console.error('dist/' + name + ' is not made from the present source: run node tools/build-min.js'); process.exit(1); } }
  else { fs.mkdirSync(DIST, { recursive: true }); fs.writeFileSync(to, out); }
  const f = { file: name, readable: source.length, readableGzip: gz(source), minified: out.length, gzip: gz(out), sha256: crypto.createHash('sha256').update(out).digest('hex') };
  for (const k in sum) sum[k] += f[k]; files.push(f);
}
const source = {}; for (const t of ['js', 'css']) source['src/festina-lente.' + t] = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'src/festina-lente.' + t))).digest('hex');
const report = { tool: 'esbuild ' + esbuild.version, options: OPTIONS, gzip: 'each file on its own, level 9', source, files, total: sum, totalKiB: Number((sum.gzip / 1024).toFixed(3)), limit: LIMIT, under11_2KiB: sum.gzip <= LIMIT };
const text = JSON.stringify(report, null, 2) + '\n', record = path.join(DIST, 'BUILD.json');
if (check) { if (fs.readFileSync(record, 'utf8') !== text) { console.error('dist/BUILD.json does not agree'); process.exit(1); } } else fs.writeFileSync(record, text);
console.log(text);
if (!report.under11_2KiB) { console.error('larger than 11.2 KiB: the sentence on the landing page and in README.md is no longer true'); process.exit(1); }
