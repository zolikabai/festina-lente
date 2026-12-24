#!/usr/bin/env node
// Checks that Memoria, Proverbia and their provenance records agree: every shown entry is recorded, complete and unchanged.
// This is a check of data and files only. It cannot judge whether a source or a right was assessed correctly: a person has to.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), M = Object.assign({}, require('../demo/memoria-words.js'), require('../demo/memoria-art.js')), P = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/content-provenance.json'), 'utf8'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), bad = [], by = new Map(P.entries.map(e => [e.id, e]));
const KIND = { w: 'WRITTEN', p: 'FIRST_PRINTED', b: 'FIRST_BOOK_EDITION', e: 'EDITION_USED', s: 'AS_STATED_BY_REFERENCE' };
const need = (ok, what) => { if (!ok) bad.push(what); };
need(by.size === P.entries.length, 'duplicate id in the record');
const shown = M.words.concat(M.art); need(new Set(shown.map(x => x.id)).size === shown.length, 'duplicate id on the page'); need(shown.length === by.size, 'record and page differ in number');
for (const x of shown) {
  const e = by.get(x.id); if (!e) { bad.push('no record: ' + x.id); continue; }
  need(/^memoria-[a-z0-9-]+$/.test(x.id), x.id + ': id'); need(e.status === 'VERIFIED', x.id + ': not verified');
  for (const k of ['title', 'sourceInstitution', 'sourceUrl', 'sourceObject', 'rights', 'licenceUrl', 'accessed', 'humanReview', 'notes']) need(e[k], x.id + ': missing ' + k);
  need(/^https:\/\//.test(e.sourceUrl), x.id + ': source address');
  if (e.kind === 'text') {
    need(e.checksum === sha(x.text.join('\n')), x.id + ': text changed since it was checked'); need(e.author === x.author && e.title === x.work && e.sourceUrl === x.src && e.language === x.lang && e.edition, x.id + ': record differs');
    need(!('tr' in x) && !('translator' in e), x.id + ': only the original may be here'); need(x.edition && x.text[0] && x.text[x.text.length - 1], x.id + ': edition or text missing');
    need(x.year ? /^[wpbes]$/.test(x.yk) && e.yearShown === x.year && e.yearKind === KIND[x.yk] && e.yearEvidence : !x.yk && !e.yearShown, x.id + ': which year is shown, and why');
    need(e.firstPublished === (/^[pb]$/.test(x.yk) ? x.year : null) && x.edition === e.edition, x.id + ': first printing or edition differs'); need(x.yk !== 'e' || x.edition.includes(x.year), x.id + ': the year is not that of the edition');
  } else {
    need(e.sourceUrl.endsWith('/' + x.met) && /CC0/.test(e.rights) && e.rightsEvidence && e.title === x.museum, x.id + ': record differs');
    for (const k of ['title', 'alt']) need(x[k].length === 4 && x[k].every(Boolean), x.id + ': ' + k + ' in four languages');
    need(x.date.length === 4 && x.date.every(d => !!d === !!e.date), x.id + ': date, or none where the museum gives none');
    need(x.size[0] === e.dimensions[0] && x.size[1] === e.dimensions[1] && e.originalChecksum, x.id + ': size');
    need(e.localFiles.length === 2, x.id + ': files'); for (const f of e.localFiles) need(fs.existsSync(path.join(ROOT, f.file)) && sha(fs.readFileSync(path.join(ROOT, f.file))) === f.sha256, f.file + ': checksum');
  }
}
for (const r of P.needsReview) need(r.status === 'NEEDS_REVIEW' && !shown.some(x => x.id === r.id), r.id + ': must stay off the page');
need(new Set(M.art.map(a => a.met)).size === M.art.length && new Set(P.entries.filter(e => e.localFiles).map(e => e.originalChecksum)).size === M.art.length, 'the same artwork twice');
const known = new Set(P.entries.flatMap(e => (e.localFiles || []).map(f => path.basename(f.file)))); for (const f of fs.readdirSync(path.join(ROOT, 'demo/art'))) need(known.has(f), 'unrecorded picture: ' + f);
// ── Proverbia ──
const V = require('../demo/proverbia.js'), R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/proverbia-provenance.json'), 'utf8')), rec = new Map(R.entries.map(e => [e.id, e]));
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim(), all = V.LANGS.flatMap(l => V.list[l]);
need(rec.size === R.entries.length && rec.size === all.length && V.count() === all.length, 'proverbs: record and page differ in number, or an id appears twice');
for (const l of V.LANGS) {
  const c = V.COLLECTIONS[l], r = R.collections[l], seen = new Map();
  need(r && r.collector === c.by && r.title === c.title && r.edition === c.edition && r.year === c.year && r.rights && r.evidence && r.sourceUrl === 'https://archive.org/details/' + c.item, l + ': the book and its record differ');
  for (const x of V.list[l]) {
    const e = rec.get(x.id), k = plain(x.text.join(' ')); if (!e) { bad.push('no record: ' + x.id); continue; }
    need(!seen.has(k), x.id + ': the same proverb as ' + seen.get(k)); seen.set(k, x.id);
    need(x.id.startsWith(l + '-') && x.lang === l && x.text.every(s => s && s === s.trim()) && k, x.id + ': text');
    need(e.language === l && (l === 'de' ? e.column : e.page) === x.page && e.scanPage === x.leaf && e.sourceUrl === x.src && (e.entry || '') === x.entry && e.entryNumber === (x.entry ? x.counted ? 'COUNTED' : 'PRINTED' : 'NONE_IN_BOOK'), x.id + ': place in the book differs from the record');
    need(e.checksum === sha(x.text.join('\n') + (x.variant ? '\n~' + x.variant : '')), x.id + ': text changed since it was checked');
    need(e.status === 'VERIFIED_ON_PAGE_IMAGE' && e.humanReview, x.id + ': not verified'); need(x.themes.length && x.themes.every(t => V.THEMES.includes(t)) && String(e.themes) === String(x.themes), x.id + ': themes');
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`content: ${M.words.length} texts, ${M.art.length} artworks, ${known.size} files agree with the record; ${P.needsReview.length} candidates kept off the page`);
console.log(`proverbs: ${V.LANGS.map(l => l + ' ' + V.list[l].length).join(', ')}; ${all.length} of a planned ${R.planned.all}, all different, all with a page in a named book`);
