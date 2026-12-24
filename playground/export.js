// Festina Lente playground — turns the settings into code. Uses only the documented attributes and options.
(function (root) {
  'use strict';
  const END = '</' + 'script>';
  const HOST_CLASS = 'your-button';

  // white or near-black, whichever reads better on the chosen accent
  function ink(hex) {
    const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)));
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] > .179 ? '#111111' : '#ffffff';
  }
  // custom properties; -1 means "as the theme"
  function vars(c) {
    const v = {};
    if (c.ownAccent) { v['--fl-accent'] = c.accent; v['--fl-accent-ink'] = ink(c.accent); }
    if (c.radius >= 0) v['--fl-radius'] = c.radius + 'px';
    if (c.gap >= 0) v['--fl-gap'] = c.gap + 'px';
    if (c.thick >= 0) v['--fl-meter-height'] = c.thick + 'px';
    return v;
  }
  function options(c) {          // for FestinaLente.create(); defaults are left out, the modes are always named, and what a missing mode would ignore is not written
    const o = { modes: ['turtle', 'rabbit', 'scroll'].filter(m => c[m]) };
    if (c.step !== 12 && (c.turtle || c.scroll)) o.step = c.step;
    if (c.initial) o.initial = c.initial;
    if (c.max && c.rabbit) o.maxBatch = c.max;
    if (c.pause !== 4 && c.scroll) o.autoPauseAfter = c.pause;
    if (!c.progress) o.progress = false;
    if (!c.collapse) o.collapse = false;
    if (!c.restore) o.restore = false;
    if (c.host) o.buttonClass = HOST_CLASS;
    return o;
  }
  const DATA = { modes: 'modes', collapse: 'collapse', step: 'step', initial: 'initial', maxBatch: 'max-batch', autoPauseAfter: 'pause-after', progress: 'progress', restore: 'restore', buttonClass: 'button-class' };
  function look(c) {             // attributes read by the style sheets, whatever way the list is created
    const a = [];
    if (c.theme !== 'native') { a.push('data-fl-theme="' + c.theme + '"'); if (c.scheme === 'dark') a.push('data-fl-scheme="dark"'); }
    if (c.icons !== 'colour') a.push('data-fl-icons="' + c.icons + '"');
    return a;
  }
  function css(c) {
    const v = vars(c), k = Object.keys(v);
    return k.length ? '#archive {\n' + k.map(n => '  ' + n + ': ' + v[n] + ';').join('\n') + '\n}' : '';
  }
  const literal = v => (Array.isArray(v) ? '[' + v.map(literal).join(', ') + ']' : typeof v === 'string' ? "'" + v + "'" : String(v));
  function js(c, local) {
    const parts = [];
    if (c.source === 'js') {
      const o = options(c);
      parts.push((local ? "const items = Array.from({ length: " + c.total + " }, (_, i) => ({ id: i + 1, title: 'Item ' + (i + 1) }));\n" : '') +
        "FestinaLente.create(document.querySelector('#archive'), {\n" + Object.keys(o).map(k => '  ' + k + ': ' + literal(o[k]) + ',\n').join('') +
        (local ? '  provider: async ({ consumed, limit }) => ({ items: items.slice(consumed, consumed + limit), total: items.length }),\n'
          : '  provider: async ({ consumed, limit, signal }) => {\n    const r = await fetch(`/api/items?offset=${consumed}&limit=${limit}`, { signal });\n' +
            "    if (!r.ok) throw new Error('HTTP ' + r.status);   // the visitor sees Retry\n    return r.json();   // { items: [{ id, title }, …], total: 257 }\n  },\n") +
        "  render: item => { const li = document.createElement('li'); li.textContent = item.title; return li; }\n});");
    }
    if (c.header) parts.push("FestinaHeader.attach(document.querySelector('#site-header'));");
    if (c.play) parts.push("document.querySelector('#play').addEventListener('click', e => FestinaPlay.open('rabbit', { opener: e.currentTarget }));");
    return parts.join('\n');
  }
  function files(c) {
    const f = [['festina-lente.css', 'required'], ['festina-lente.js', 'required']];
    if (c.theme !== 'native') f.splice(1, 0, ['festina-themes.css', 'optional: theme']);
    if (c.header) f.push(['festina-header.css', 'optional: header'], ['festina-header.js', 'optional: header']);
    if (c.play) f.push(['festina-play.css', 'optional: game'], ['festina-play.js', 'optional: game']);
    return f;
  }
  function parts(c, local) {
    const attrs = [], o = options(c);
    if (c.source === 'html') { attrs.push('data-festina-lente'); for (const k in o) attrs.push('data-fl-' + DATA[k] + '="' + [].concat(o[k]).join(' ') + '"'); }
    attrs.push(...look(c));
    const body = (c.header ? '<header id="site-header">My website</header>\n\n' : '') +
      '<section id="archive"' + (attrs.length > 2 ? attrs.map(a => '\n  ' + a).join('') : attrs.map(a => ' ' + a).join('')) + '>\n  <ol data-fl-items>' +
      (c.source === 'js' ? '' : local ? '\n' + Array.from({ length: c.total }, (_, i) => '    <li>Item ' + (i + 1) + '</li>').join('\n') + '\n  ' : '\n    <li>…</li>   <!-- every item stays in the HTML -->\n  ') + '</ol>\n</section>' +
      (c.play ? '\n\n<button type="button" id="play">🐇 Catch the rabbit</button>' : '');
    return { body, css: css(c), js: js(c, local) };
  }
  function html(c) {
    const p = parts(c), f = files(c), manual = c.source === 'js' ? ' data-fl-manual' : '';
    return f.filter(x => x[0].endsWith('.css')).map(x => '<link rel="stylesheet" href="' + x[0] + '">   <!-- ' + x[1] + ' -->').join('\n') +
      (p.css ? '\n<style>\n' + p.css + '\n</style>' : '') + '\n\n' + p.body + '\n\n' +
      f.filter(x => x[0].endsWith('.js')).map(x => '<script src="' + x[0] + '"' + (x[0] === 'festina-lente.js' ? manual : '') + '>' + END + '   <!-- ' + x[1] + ' -->').join('\n') +
      (p.js ? '\n<script>\n' + p.js + '\n' + END : '');
  }
  const config = c => JSON.stringify(options(c), null, 2);

  // one file with everything inside; the component's own files are read from this site
  async function standalone(c, base, lang) {
    const p = parts(c, true), f = files(c), src = {};
    await Promise.all(f.map(async x => { const r = await fetch(base + x[0]); if (!r.ok) throw new Error(x[0]); src[x[0]] = await r.text(); }));
    const dark = c.scheme === 'dark', safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1');
    return '<!doctype html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Festina Lente example</title>\n<style>\n' +
      '/* this example page only */\nbody { max-width: 40rem; margin: 2rem auto; padding: 0 1rem; font: 1.05rem/1.6 system-ui, sans-serif; ' + (dark ? 'background: #14201b; color: #ece4d2;' : 'background: #fff; color: #222;') + ' }\n' +
      (c.header ? '#site-header { padding: 1rem 0; background: ' + (dark ? '#14201b' : '#fff') + '; }\n' : '') +
      (c.host ? '.' + HOST_CLASS + ' { padding: .5rem 1.2rem; border: 2px solid currentColor; border-radius: 0; background: transparent; color: inherit; font: inherit; }\n' : '') + '</style>\n' +
      f.filter(x => x[0].endsWith('.css')).map(x => '<style>\n' + safe(src[x[0]]) + '</style>\n').join('') + (p.css ? '<style>\n' + p.css + '\n</style>\n' : '') +
      '</head>\n<body>\n' + p.body + '\n' + f.filter(x => x[0].endsWith('.js')).map(x => '<script' + (x[0] === 'festina-lente.js' && c.source === 'js' ? ' data-fl-manual' : '') + '>\n' + safe(src[x[0]]) + END + '\n').join('') +
      (p.js ? '<script>\n' + p.js + '\n' + END + '\n' : '') + '</body>\n</html>\n';
  }
  root.FLExport = { options, vars, css, js, html, config, files, standalone };
})(window);
