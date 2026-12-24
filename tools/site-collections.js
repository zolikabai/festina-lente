// The collections as plain pages: Proverbia and Memoria once for each language of the texts, the gallery in the four languages of the website.
// Everything comes from the data of the demo; nothing is translated and nothing is added here. Used by build-public.js.
'use strict';
const P = require('../demo/proverbia.js'), M = Object.assign({}, require('../demo/memoria-words.js'), require('../demo/memoria-art.js'));
module.exports = (root, page, shell) => {
  const { LANGS, T, esc, at, address, SITE } = page, pages = [], map = [], X = root.FLItemText, put = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
  const ext = (u, text, l) => '<a rel="external noreferrer" href="' + esc(u) + '"' + (l ? ' lang="' + l + '"' : '') + '>' + esc(text) + '</a>';
  const lines = t => t.map(x => (x ? esc(x) : '')).join('<br>\n'), list = (cls, items, step, tag) => '  <div data-festina-lente data-fl-modes="turtle rabbit" data-fl-step="' + step + '" data-fl-id="' + cls.split(' ').pop() + '">\n  <' + tag + ' class="coll ' + cls + '" data-fl-items>\n' + items.join('') + '  </' + tag + '></div>\n';
  const wrap = (l, name, o) => {
    const f = name + '/index.html', t = T[l], alone = o.alone;
    const also = [['proverbia', t.proverbs], ['memoria', t.words], ['gallery', t.art]].filter(x => x[0] !== name).map(x => '<a href="../' + x[0] + '/">' + esc(x[1]) + '</a>').join(' · ');
    const others = alone ? '  <p>' + LANGS.filter(x => x !== l).map(x => '<a lang="' + x + '" hreflang="' + x + '" href="../../' + x + '/' + name + '/">' + esc(T[x][o.key]) + '</a>').join(' · ') + '</p>\n' : '';
    let s = page.fill(shell.replace(/<main[\s\S]*<\/main>/, '@@MAIN@@').replace(/ aria-current="page"/g, ''), l); s = page.links(s, 'docs/index.html', l);
    const main = '<main id="main" tabindex="-1">\n  <h1>' + esc(o.title) + '</h1>\n  <p class="what-is">' + esc(o.desc) + '</p>\n' + o.body + '  <p class="fine">' + esc(o.review) + '</p>\n  <h2>' + esc(t.pAlso) + '</h2>\n  <p>' + also + '</p>\n' + others + '  <p class="land-links"><a class="play-link" href="../demo/#' + (name === 'gallery' ? 'memoria-art' : name) + '">' + esc(t.pDemo) + '</a></p>\n</main>';
    s = s.replace('@@MAIN@@', () => main).replace('<html lang="en"', '<html lang="' + l + '" data-page="' + l + '" data-root="../../" data-switch="open"').replace(/ data-title="[^"]*"/, '')
      .replace(/<title>[\s\S]*?<meta name="twitter:card"[^>]*>\n/, () => page.head({ l, p: name + '/', title: o.title, desc: o.desc, alone, type: 'CollectionPage', main: o.data }))
      .replace('<link rel="stylesheet" href="../../demo/demo.css">', '<link rel="stylesheet" href="../../src/festina-lente.css">\n<link rel="stylesheet" href="../../demo/demo.css">')
      .replace(/<script>FLSite\.start[^\n]*\n/, '<script src="../../src/festina-lente.js" data-fl-manual></script>\n<script src="../../site/collection.js"></script>\n')
      .replace(/(<footer[^>]*>\n[\s\S]*?)(<\/footer>)/, (m, a, z) => a + page.languages(f, l, !alone) + z);
    if (/@@|undefined|\{\w+\}/.test(main)) throw new Error('unfinished: ' + l + '/' + f);
    pages.push([l + '/' + f, s]); map.push({ l, p: name + '/', alone, images: o.images });
  };
  const itemList = (n, items) => ({ '@type': 'ItemList', numberOfItems: n, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })) });

  for (const l of LANGS) {   // proverbs: the language of the page is the language of the proverbs
    const c = P.COLLECTIONS[l], all = P.list[l], t = X[l], url = address(l, 'proverbia/'), desc = put(T[l].pProvD, { n: all.length, title: c.title, by: c.by, year: c.year });
    const where = it => { const head = l === 'de' && it.entry.replace(/ \d+$/, ''), n = (it.entry.match(/\d+$/) || [''])[0]; return [head && put(t.head, { n: head }), n && put(t.entry, { n }), put(l === 'de' ? t.column : t.page, { n: it.page })].filter(Boolean).join(', '); };
    wrap(l, 'proverbia', { alone: true, key: 'pProvH', title: T[l].pProvH, desc, review: t.checked,
      body: '  <p class="fine">' + esc(t.book + ': ' + c.title + ' · ' + t.by + ': ' + c.by + ' · ' + t.edition + ': ' + c.edition + ' · ' + t.pd + ' ' + (t.spell[l] || t.spelling)) + '</p>\n'
        + list('proverbia', all.map(it => '    <li id="' + it.id + '"><blockquote>' + lines(it.text) + '</blockquote><p class="src">' + (it.variant ? esc(t.variant + ': ' + it.variant) + '<br>' : '') + ext(it.src, where(it)) + (it.counted ? ' · ' + esc(t.counted) : '') + '</p></li>\n'), 12, 'ol'),
      data: itemList(all.length, all.map(it => ({ url: url + '#' + it.id, name: it.text.join(' ') }))) });

    // passages: every one on one page only; the few in other languages stand on the English page
    const t2 = T[l], own = M.words.filter(w => w.lang === l), more = l === 'en' ? M.words.filter(w => !LANGS.includes(w.lang)) : [], names = own.map(w => w.author).filter((a, i, x) => x.indexOf(a) === i), wurl = address(l, 'memoria/');
    const LN = { fr: 'inFr', la: 'inLa', grc: 'inGrc', 'zh-Hant': 'inZh' };
    const word = w => { const a = (s, x) => (x !== l ? '<span lang="' + x + '">' + esc(s) + '</span>' : esc(s));
      return '    <li id="' + w.id + '"><figure><blockquote lang="' + w.lang + '" cite="' + esc(w.src) + '">' + lines(w.text) + '</blockquote><figcaption class="src"><strong>' + a(w.author, w.lang) + '</strong>' + (w.authorNames ? ' · ' + esc(w.authorNames[at(l)]) : '') + (w.dates ? ' (' + esc(w.dates) + ')' : '') + ': <cite>' + a(w.work, w.lang) + '</cite>'
        + [w.year && put(t2['y' + w.yk], { y: w.year }), LN[w.lang] && t2[LN[w.lang]]].filter(Boolean).map(x => ' · ' + esc(x)).join('') + '<br>' + esc(t2.edition) + ': ' + a(w.edition, w.editionLang || l) + (w.yk === 's' ? '<br>' + esc(t2.yearAsStated) : '') + '<br>' + ext(w.src, t2.original) + ' · ' + esc(w.at) + '. ' + esc(t2.pd) + '</figcaption></figure></li>\n'; };
    const quote = w => ({ item: { '@type': 'Quotation', '@id': wurl + '#' + w.id, url: wurl + '#' + w.id, inLanguage: w.lang, creator: { '@type': 'Person', name: w.author }, isPartOf: { '@type': 'CreativeWork', name: w.work }, isBasedOn: w.src } });
    wrap(l, 'memoria', { alone: true, key: 'pWordsH', title: t2.pWordsH, desc: put(t2.pWordsD, { who: names.slice(0, 4).join(', ') }), review: t2.pReview,
      body: list('memoria', own.map(word), 4, 'ol') + (more.length ? '  <h2>' + esc(t2.pMoreH) + '</h2>\n' + list('memoria-more', more.map(word), 5, 'ol') : ''), data: itemList(own.length + more.length, own.concat(more).map(quote)) });

    // the gallery: titles, dates and descriptions exist in four languages
    const g = address(l, 'gallery/'), n = M.art.length, MET = 'https://www.metmuseum.org/art/collection/search/', CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
    const maker = it => { const m = it.artistNames ? it.artistNames[at(l)] : it.artist; return m ? (it.attributed ? put(t2.attributed, { a: m }) : m) : t2.unknown; };
    wrap(l, 'gallery', { title: put(t2.pArtH, { n }), desc: put(t2.pArtD, { n }), review: t2.pArtReview, images: M.art.map(it => 'demo/art/' + it.file + '-960.jpg'),
      body: '  <script>document.documentElement.classList.add("early"); addEventListener("load", function () { document.documentElement.classList.remove("early"); });</script>\n' + list('pictures gallery', M.art.map((it, i) => { const b = '../../demo/art/' + it.file; return '    <li id="' + it.id + '"><figure><img ' + (i ? 'loading="lazy"' : 'fetchpriority="high"') + ' decoding="async" width="' + it.size[0] + '" height="' + it.size[1] + '" src="' + b + '-480.jpg" srcset="' + b + '-480.jpg 480w, ' + b + '-960.jpg 960w" sizes="(max-width: 40rem) 45vw, 15rem" alt="' + esc(it.alt[at(l)]) + '"><figcaption class="src"><cite>' + esc(it.title[at(l)]) + '</cite><br>' + esc(maker(it)) + (it.date[at(l)] ? ' · ' + esc(it.date[at(l)]) : '') + '<br>' + ext(MET + it.met, t2.museumPage) + ' · ' + esc(it.acc) + '</figcaption></figure></li>\n'; }), 12, 'ul')
        + '  <p class="fine">' + esc(t2.artNote + ' ' + t2.cc0) + '</p>\n',
      data: itemList(n, M.art.map(it => ({ item: { '@type': 'VisualArtwork', '@id': g + '#' + it.id, url: g + '#' + it.id, name: it.title[at(l)], ...(it.artist && !it.attributed ? { creator: { '@type': 'Person', name: it.artist } } : {}), sameAs: MET + it.met,
        image: { '@type': 'ImageObject', contentUrl: SITE + 'demo/art/' + it.file + '-960.jpg', width: it.size[0], height: it.size[1], license: CC0, acquireLicensePage: MET + it.met, creditText: 'The Metropolitan Museum of Art' } } }))) });
  }
  return { pages, map };
};
