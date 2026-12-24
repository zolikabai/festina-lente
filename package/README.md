# Festina Lente 0.1.0: the component

A small component for long lists. The reader chooses the pace: 🐢 a few more, 🐇 twice as many, or, if you offer it, automatic loading that rests by itself.

## Three steps
1. Copy **two files** next to your page: `dist/festina-lente.min.js` and `dist/festina-lente.min.css`.
2. Put this into your page:

```html
<link rel="stylesheet" href="festina-lente.min.css">

<section data-festina-lente data-fl-modes="turtle rabbit">
  <ol data-fl-items>
    <li>First</li>
    <li>Second</li>
    <!-- … all your items … -->
  </ol>
</section>

<script defer src="festina-lente.min.js"></script>
```

3. Open the page. With more than 12 items the turtle appears. That is all.

To see it work first, open `examples/minimal.html` in your browser.

## What is in this folder
| | |
|---|---|
| `dist/` | the two small files for your website; `BUILD.json` has their sizes and checksums |
| `src/` | the same two files, readable; and `festina-lente-structure.css` for those who want to draw everything themselves |
| `CONFIGURATION.md` | all settings, loading on demand, methods and events |
| `examples/minimal.html` | the example to start with |
| `LICENSE` | MIT: use it, change it, share it; keep the notice |

It has no dependencies, sets no cookies and makes no network requests of its own. It remembers the reading place in `sessionStorage`, only for Back and reload in the same
tab; `data-fl-restore="false"` turns that off.

Tested automatically in the browser engines Chromium, Firefox and WebKit. Not tested yet: real phones, Safari itself, real screen readers.

Try it, change it, read the story: https://festina-lente.kabai.name/
