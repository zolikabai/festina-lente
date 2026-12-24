// What belongs to the component alone: no website, no games, no texts, no pictures.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f)), sha = b => crypto.createHash('sha256').update(b).digest('hex');
const VERSION = rd('src/festina-lente.js').toString().match(/VERSION = '([^']+)'/)[1];
const STRANGE = /\/home\/|\/Users\/|localhost|127\.0\.0\.1|FLMemoria|FLProverbia|FLCalendar|FestinaPlay|metmuseum|wikisource|\.jpe?g|\.svg/i;
// → [[name, Buffer], …]; stops when dist/ was not made from the present sources, or something of the website slipped in
function core() {
  const build = JSON.parse(rd('dist/BUILD.json'));
  for (const [f, sum] of Object.entries(build.source).concat(build.files.map(x => ['dist/' + x.file, x.sha256]))) if (sha(rd(f)) !== sum) { console.error('dist/ is not up to date (' + f + '): node tools/build-min.js'); process.exit(1); }
  const out = [['LICENSE', rd('LICENSE')], ['README.md', rd('package/README.md')], ['CONFIGURATION.md', Buffer.from(configuration())]];
  for (const f of ['src/festina-lente.js', 'src/festina-lente.css', 'src/festina-lente-structure.css', 'dist/festina-lente.min.js', 'dist/festina-lente.min.css', 'dist/BUILD.json', 'examples/minimal.html']) out.push([f, rd(f)]);
  for (const [f, b] of out) { const bad = b.toString().match(STRANGE); if (bad) { console.error('does not belong in the package: ' + f + ': ' + bad[0]); process.exit(1); } }
  return out;
}
function configuration() { const s = rd('docs/CONFIGURATION.md').toString(); return s.slice(0, s.indexOf('## FestinaHeader (optional)')).trimEnd().replace(/ See THEMING\.md\./g, '').replace('See [THEMING.md](THEMING.md) for themes, dark pages and host buttons. ', '') + '\n'; }
const named = (top, list) => list.map(([f, b]) => [top + '/' + f, b]);
module.exports = { ROOT, VERSION, core, named, rd, sha };
