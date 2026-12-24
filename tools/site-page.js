// The head of a page (title, description, addresses, sharing, structured data), its texts in one language, and the files for crawlers. Used by build-public.js.
'use strict';
const path = require('path').posix, SITE = 'https://festina-lente.kabai.name/', REPO = 'https://github.com/zolikabai/festina-lente';
const LANGS = ['en', 'hu', 'ro', 'de'], LOCALE = { en: 'en_GB', hu: 'hu_HU', ro: 'ro_RO', de: 'de_DE' };
// file → address without language, key of the title, descriptions
const PAGES = {
  'index.html': ['', 'pageTitle', [
    'A lightweight, dependency-free JavaScript component: readers choose how much of a long list to reveal and at what pace. A Christmas gift from BTerra.org.',
    'Kis, függőségek nélküli JavaScript-komponens hosszú listákhoz: az olvasó választja a tempót, teknőssel vagy nyúllal. Karácsonyi ajándék a BTerra.org-tól.',
    'O mică componentă JavaScript fără dependențe pentru liste lungi: cititorul alege ritmul, cu țestoasa sau cu iepurele. Un dar de Crăciun din partea BTerra.org.',
    'Eine kleine JavaScript-Komponente ohne Abhängigkeiten für lange Listen: Wer liest, wählt das Tempo, mit Schildkröte oder Hase. Ein Weihnachtsgeschenk von BTerra.org.']],
  'demo/index.html': ['demo/', 'demoTitle', [
    'Proverbs, poems and paintings in their original language, at your own pace: a few more with the turtle, twice as many with the rabbit.',
    'Közmondások, versek és képek eredeti nyelven, a saját tempódban: a teknős néhányat hoz, a nyúl megduplázza, ami látszik.',
    'Proverbe, versuri și tablouri în limba originală, în ritmul tău: câteva în plus cu țestoasa, de două ori mai multe cu iepurele.',
    'Sprichwörter, Verse und Bilder in der Originalsprache, in deinem Tempo: ein paar mehr mit der Schildkröte, doppelt so viele mit dem Hasen.']],
  'playground/index.html': ['playground/', 'groundTitle', [
    'Try Festina Lente in four different websites, change its settings and its look, and take working code home.',
    'Próbáld ki a Festina Lentét négyféle weboldalon, állítsd be, alakítsd a külsejét, és vidd magaddal a működő kódot.',
    'Încearcă Festina Lente în patru site-uri diferite, schimbă setările și aspectul și ia cu tine codul funcțional.',
    'Probiere Festina Lente auf vier verschiedenen Websites aus, ändere Einstellungen und Aussehen und nimm funktionierenden Code mit.']],
  'docs/index.html': ['docs/', 'docsTitle', [
    'Two files, no framework, no build step: how to add the turtle and the rabbit to a long list on your website. With answers to common questions.',
    'Két fájl, keretrendszer és fordítási lépés nélkül: így kerül a teknős és a nyúl a weboldalad hosszú listája alá. Válaszok a gyakori kérdésekre.',
    'Două fișiere, fără framework și fără compilare: cum adaugi țestoasa și iepurele la o listă lungă de pe site-ul tău. Cu răspunsuri la întrebări frecvente.',
    'Zwei Dateien, kein Framework, kein Build-Schritt: So kommen Schildkröte und Hase unter eine lange Liste auf deiner Website. Mit Antworten auf häufige Fragen.']],
  'about/index.html': ['about/', 'storyTitle', [
    'My father never learned to use a computer. Yet he taught me one of the most important things I would eventually teach a computer.',
    'Édesapám nem tud számítógépezni. Mégis tőle tanultam az egyik legfontosabb dolgot, amelyre egyszer majd megtanítok egy számítógépet.',
    'Tata nu știe să folosească un calculator. Și totuși, de la el am învățat unul dintre cele mai importante lucruri pe care, într-o zi, aveam să le transmit unui calculator.',
    'Mein Vater kann nicht mit dem Computer umgehen. Und doch habe ich von ihm eines der wichtigsten Dinge gelernt, die ich eines Tages einem Computer beibringen sollte.']]
};
const ALT = ['A winter road at dusk with a turtle and a rabbit. Festina Lente. Csak lassan, csendesen. A Christmas gift from BTerra.org.', 'Téli út alkonyatkor, teknőssel és nyúllal. Festina Lente. Csak lassan, csendesen.', 'Un drum de iarnă în amurg, cu o țestoasă și un iepure. Festina Lente. Csak lassan, csendesen.', 'Ein Winterweg in der Dämmerung mit Schildkröte und Hase. Festina Lente. Csak lassan, csendesen.'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

module.exports = (root, VERSION, noGitHub) => {
  const T = {}; for (const l of LANGS) T[l] = Object.assign({}, root.FLWorldsText[l], root.FLDemoText[l], root.FLSiteText[l]);
  const at = l => LANGS.indexOf(l), address = (l, p) => SITE + l + '/' + p;
  // ── structured data ── only what the page itself says or the repository proves; the software licence never covers the texts and pictures
  const ID = { site: SITE + '#website', author: SITE + '#author', software: SITE + '#software', image: SITE + 'site/share.jpg' };
  const author = { '@type': 'Person', '@id': ID.author, name: 'Zoltán Kabai', ...(noGitHub ? {} : { sameAs: 'https://github.com/zolikabai' }) };
  const site = { '@type': 'WebSite', '@id': ID.site, url: SITE, name: 'Festina Lente', inLanguage: LANGS, publisher: { '@id': ID.author } };
  const software = l => ({ '@type': 'SoftwareSourceCode', '@id': ID.software, name: 'Festina Lente', description: T[l].whatIs, version: VERSION, programmingLanguage: ['JavaScript', 'CSS'], runtimePlatform: 'Web browser',
    license: 'https://opensource.org/license/mit', isAccessibleForFree: true, author: { '@id': ID.author }, copyrightHolder: { '@id': ID.author }, copyrightYear: 2026, url: SITE, ...(noGitHub ? {} : { codeRepository: REPO }) });
  function graph(o) {   // o: l, p, url, title, desc, type, extra
    const web = { '@type': o.type || 'WebPage', '@id': o.url + '#webpage', url: o.url, name: 'Festina Lente — ' + o.title, description: o.desc, inLanguage: o.l, isPartOf: { '@id': ID.site }, ...(o.type ? {} : { about: { '@id': ID.software }, primaryImageOfPage: { '@type': 'ImageObject', url: ID.image, width: 1200, height: 630 } }), ...(o.main ? { mainEntity: o.main } : {}) };
    const list = [site, author, web]; if (!o.type && o.p !== 'about/') list.push(software(o.l));
    if (o.p) { web.breadcrumb = { '@id': o.url + '#breadcrumb' }; list.push({ '@type': 'BreadcrumbList', '@id': o.url + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Festina Lente', item: address(o.l, '') }, { '@type': 'ListItem', position: 2, name: o.title, item: o.url }] }); }
    if (o.p === 'about/') { web.mainEntity = { '@id': o.url + '#story' }; delete web.about; list.push({ '@type': 'CreativeWork', '@id': o.url + '#story', name: o.title, inLanguage: o.l, author: { '@id': ID.author }, copyrightHolder: { '@id': ID.author }, copyrightYear: 2026, about: { '@type': 'SoftwareSourceCode', '@id': ID.software, name: 'Festina Lente' } }); }
    return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': list }).replace(/</g, '\\u003c') + '</script>\n';
  }
  // ── head ── alone: a page that exists in this language only
  const alternates = p => LANGS.map(l => '<link rel="alternate" hreflang="' + l + '" href="' + address(l, p) + '">\n').join('') + '<link rel="alternate" hreflang="x-default" href="' + address('en', p) + '">\n';
  function head(o) {
    const url = address(o.l, o.p), title = 'Festina Lente — ' + o.title, own = o.own || url;
    return '<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(o.desc) + '">\n<link rel="canonical" href="' + url + '">\n' + (o.alone || o.own ? '' : alternates(o.p))
      + [['type', o.p === 'about/' ? 'article' : 'website'], ['site_name', 'Festina Lente'], ['locale', LOCALE[o.l]], ...(o.alone ? [] : LANGS.filter(l => l !== o.l).map(l => ['locale:alternate', LOCALE[l]])), ['url', own], ['title', title], ['description', o.desc], ['image', ID.image], ['image:type', 'image/jpeg'], ['image:width', 1200], ['image:height', 630], ['image:alt', ALT[at(o.l)]]].map(([k, v]) => '<meta property="og:' + k + '" content="' + esc(v) + '">\n').join('')
      + '<meta name="twitter:card" content="summary_large_image">\n' + graph({ ...o, url });
  }
  // the words are in the file itself, for search engines, link previews and readers without JavaScript
  const fill = (s, l, demo) => { const W = demo ? Object.assign({}, root.FLWorldsText[l], root.FLDemoText[l]) : T[l]; return s.replace(/(<(\w+)[^>]*\sdata-t="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (m, a, t, k, z) => { if (W[k] === undefined) throw new Error('no text: ' + k); return a + esc(W[k]).replace(/&quot;/g, '"') + z; })
    .replace(/ lang="hu" data-own="([^"|]+)\|([^"]+)">[^<]*</g, (m, a, b) => ' lang="' + (l === 'ro' ? 'ro' : 'hu') + '" data-own="' + a + '|' + b + '">' + (l === 'ro' ? b : a) + '<')
    .replace(/data-t-label="(\w+)" aria-label="[^"]*"/g, (m, k) => 'data-t-label="' + k + '" aria-label="' + esc(W[k]) + '"'); };   // the demo has texts of its own under the same names
  const NAMES = { en: 'English', hu: 'Magyar', ro: 'Română', de: 'Deutsch' };
  // links between the pages stay in the language; files are found one folder higher; folders are named without index.html, as in the sitemap
  function links(s, f, l) {
    const here = path.dirname(f), depth = (l ? 1 : 0) + (here === '.' ? 0 : here.split('/').length), up = '../'.repeat(depth);
    return s.replace(/<pre[\s\S]*?<\/pre>|(\s(?:href|src)=")(?!https?:|#|data:)([^"#?]*)([^"]*)"/g, (m, a, u, rest) => {
      if (!a) return m;   // code shown to the reader stays as it is
      let t = path.normalize(path.join(here, u)); if (t.startsWith('../')) throw new Error('outside: ' + u);
      const inside = l && (/^(index|(demo|playground|docs|about)\/(index|item))\.html$/.test(t)), other = t.match(/^(en|hu|ro|de)\/(.*)$/);
      const home = inside || other && l;   // relative to the folder of the language, so that the link still fits after the language was changed in place
      if (other && l) t = other[2];
      return a + (((home ? up.slice(3) : up) + t).replace(/(^|\/)index\.html$/, '$1') || './') + rest + '"';
    });
  }
  const languages = (f, l, all) => '  <p class="foot-links languages">' + LANGS.map(x => '<a lang="' + x + '" hreflang="' + x + '" href="' + '../'.repeat((l ? 1 : 0) + f.split('/').length - 1) + x + '/' + f.replace(/index\.html$/, '') + '"' + (x === l ? ' aria-current="' + (all ? 'page' : 'true') + '"' : '') + '>' + NAMES[x] + '</a>').join(' ') + '</p>\n';
  function adapt(s, f, l) {
    const item = f === 'demo/item.html', L = l || 'en'; s = links(fill(s, L, f === 'demo/index.html'), f, l);
    if (l) s = s.replace('<html lang="en"', '<html lang="' + l + '" data-page="' + l + '" data-root="' + '../'.repeat(f.split('/').length) + '"');
    if (item) return s;
    if (f === 'docs/index.html') s = s.replace(/  <noscript>[\s\S]*?<\/noscript>\n/, '');   // everything can be read without JavaScript
    if (l && f === 'about/index.html') s = s.replace(/  <article class="story" lang="(\w+)">[\s\S]*?<\/article>\n/g, (m, x) => (x === l ? m : '')).replace(' data-root=', ' data-switch="open" data-root=');   // one story in one language
    const [p, key, desc] = PAGES[f];
    return s.replace(/<title>[\s\S]*?<meta name="twitter:card"[^>]*>\n/, () => head({ l: L, p, title: T[L][key], desc: desc[at(L)], own: l ? '' : SITE + p })).replace(/(<footer[^>]*>\n[\s\S]*?)(<\/footer>)/, (m, a, z) => a + languages(f, l, true) + z);
  }
  function sitemap(coll) {
    const u = (loc, p, images) => '  <url>\n    <loc>' + loc + '</loc>\n' + (p === null ? '' : LANGS.concat('x-default').map(l => '    <xhtml:link rel="alternate" hreflang="' + l + '" href="' + address(l === 'x-default' ? 'en' : l, p) + '"/>\n').join('')) + (images || []).map(i => '    <image:image><image:loc>' + SITE + i + '</image:loc></image:image>\n').join('') + '  </url>\n';
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
      + Object.values(PAGES).map(([p]) => LANGS.map(l => u(address(l, p), p)).join('')).join('') + coll.map.map(m => u(address(m.l, m.p), m.alone ? null : m.p, m.images)).join('') + '</urlset>\n';
  }
  const robots = () => '# Everybody may read this website. Pages that should not appear in search results say so themselves (noindex).\nUser-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n';
  function llms() {   // a short guide in plain text; every sentence is taken from the texts of the website
    const t = T.en, l = (n, u, d) => '- [' + n + '](' + u + ')' + (d ? ': ' + d : '');
    return ['# Festina Lente', '> ' + t.whatIs, t.a1, 'Version ' + VERSION + '. ' + t.lic1, '## Questions and answers', ...Array.from({ length: 12 }, (_, i) => '**' + t['q' + (i + 1)] + '** ' + t['a' + (i + 1)]), '## Modes', ['turtle: ' + t.lenteHow, 'rabbit: ' + t.festinaHow, 'scroll: ' + t.scrollHow].map(x => '- ' + x).join('\n'),
      '## Documentation', [l(t.docsTitle, address('en', 'docs/')), l(t.refConf, SITE + 'docs/CONFIGURATION.txt', 'the API'), l(t.refTheme, SITE + 'docs/THEMING.txt'), l(t.docsA11yH, SITE + 'docs/ACCESSIBILITY.txt'), l(t.refPriv, SITE + 'docs/PRIVACY.txt'), l(t.refLim, SITE + 'docs/LIMITATIONS.txt'), l('Example: turtle and rabbit', SITE + 'examples/minimal.html'), l('Example: all three modes', SITE + 'examples/complete.html'), l('Playground', address('en', 'playground/'))].join('\n'),
      '## Source and licence', [l('Download', SITE + 'downloads/festina-lente-' + VERSION + '-core.zip'), ...(noGitHub ? [] : [l('Source code', REPO), l('Releases', REPO + '/releases')]), l('MIT License', SITE + 'LICENSE.txt', 'the software only'), l('Content rights', SITE + 'CONTENT_RIGHTS.txt', 'proverbs, literary texts and museum images keep their own terms')].join('\n'),
      '## The story and the demonstration', [l(t.storyTitle, address('en', 'about/'), 'by Zoltán Kabai'), l('Demo', address('en', 'demo/')), ...LANGS.map(x => l(T[x].pProvH, address(x, 'proverbia/'))), ...LANGS.map(x => l(T[x].pWordsH, address(x, 'memoria/'))), l('Gallery', address('en', 'gallery/'))].join('\n')].join('\n\n') + '\n';
  }
  return { LANGS, T, SITE, PAGES, NAMES, ID, at, address, esc, head, fill, links, languages, adapt, sitemap, robots, llms };
};
