// A second home for the website, for example on GitHub Pages: the same pages, with three marks on each.
//   1. noindex: search engines should list the original only (its address stays in rel="canonical")
//   2. the picture for link previews comes from the copy itself
//   3. one line in the footer says that this is a copy, and where the original is
// All links of the website are relative, so it works in any folder. undo() is there for the tests: without the marks the pages are those of the original.
'use strict';
const TEXT = { en: ['This is a copy on GitHub Pages.', 'The original website'], hu: ['Ez egy másolat a GitHub Pagesen.', 'Az eredeti webhely'], ro: ['Aceasta este o copie pe GitHub Pages.', 'Site-ul original'], de: ['Dies ist eine Kopie auf GitHub Pages.', 'Zur ursprünglichen Website'] };
const NOINDEX = '<!-- only on this copy of the website --><meta name="robots" content="noindex">\n', LANGS = Object.keys(TEXT);
const STYLE = '<style>.copy-of [lang] { display: none; } ' + LANGS.map(l => 'html:lang(' + l + ') .copy-of [lang=' + l + ']').join(', ') + ' { display: inline; }</style>\n';   // the language can change in place
const OMIT = ['sitemap.xml', 'robots.txt', 'llms.txt'];   // they speak for the original address; robots.txt has no effect in a folder

module.exports = (at, SITE) => {
  if (!/^https:\/\/[\w.-]+\/([\w.-]+\/)*$/.test(at)) throw new Error('address of the copy: https://…/ with a slash at the end');
  const line = u => '  <p class="foot-links copy-of">' + LANGS.map(l => '<span lang="' + l + '">' + TEXT[l][0] + ' <a href="' + SITE + u + '">' + TEXT[l][1] + '</a></span>').join('') + '</p>\n';
  const image = [SITE + 'site/share.jpg', at + 'site/share.jpg'], og = i => 'property="og:image" content="' + i + '"';
  function mark(s, f) {
    if (!f.endsWith('.html')) return s;
    if (!/name="robots" content="noindex/.test(s)) s = s.replace(/<meta name="viewport"[^>]*>\n/, m => m + NOINDEX);
    if (!/name="robots" content="noindex/.test(s)) throw new Error('no place for noindex: ' + f);
    if (!s.includes('<footer class="footer" id="footer">')) return s;   // the examples and the page of a single record have no footer
    return s.replace('</head>', () => STYLE + '</head>').replace('</footer>', () => line(f.replace(/index\.html$/, '')) + '</footer>').replace(og(image[0]), () => og(image[1]));
  }
  const undo = (s, f) => s.replace(NOINDEX, '').replace(STYLE, '').replace(line(f.replace(/index\.html$/, '')), '').replace(og(image[1]), () => og(image[0]));
  return { mark, undo, OMIT, at };
};
