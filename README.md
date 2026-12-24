# Festina Lente

**A fable, translated into code.**

Festina Lente is a lightweight, dependency-free JavaScript component that lets readers choose how much content to reveal and at what pace:
a reader-controlled alternative to infinite scroll, for lists, archives and galleries.

A little emergency kit for your attention.

1 JavaScript file.
1 CSS file.
2 little animals.

Under 11.2 KiB.

Take your time. It's yours.

<sub>9.62 KiB · Minified and gzip-compressed core. Optional companions and the website are not part of this number.</sub>

**[Live demo](https://festina-lente.kabai.name/en/demo/)** · **[Playground](https://festina-lente.kabai.name/en/playground/)** · [Quick start](#quick-start) ·
[Download](https://github.com/zolikabai/festina-lente/releases/latest) · [Documentation](docs/CONFIGURATION.md) ·
[Questions and answers](https://festina-lente.kabai.name/en/docs/#questions) · [The story](https://festina-lente.kabai.name/en/about/) · [Licence](#licence)

[Magyarul](https://festina-lente.kabai.name/hu/) · [În română](https://festina-lente.kabai.name/ro/) · [Auf Deutsch](https://festina-lente.kabai.name/de/)

![The landing page: a winter road with a turtle and a rabbit, a list of snowflakes and the button of the turtle](docs/images/landing.jpg)

## Quick start

Copy [`dist/festina-lente.min.js`](dist/festina-lente.min.js) and [`dist/festina-lente.min.css`](dist/festina-lente.min.css) next to your page. Nothing to install.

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

The first 12 items are shown, then the turtle. Without JavaScript everything stays visible. Hiding HTML that is already in the page does not make the download smaller; for that,
load on demand:

```html
<div id="archive"><ol data-fl-items></ol></div>
<script src="festina-lente.min.js" data-fl-manual></script>
<script>
FestinaLente.create(document.querySelector('#archive'), {
  modes: ['turtle', 'rabbit'],
  provider: async ({ consumed, limit, signal }) => {
    const r = await fetch(`/api/items?offset=${consumed}&limit=${limit}`, { signal });
    return r.json();                            // { items: [...], total?: n, done?: true }
  },
  render: item => { const li = document.createElement('li'); li.textContent = item.title; return li; }
});
</script>
```

If loading fails, the reader sees Retry and keeps what is there. Repeated items are left out. [Writing a provider](docs/CONFIGURATION.md#writing-a-provider)

## What it does

Many pages load more as soon as you come near the end. The end keeps moving away, and nobody asked you. Here the reader chooses:

| | Mode | |
|---|---|---|
| 🐢 | **Turtle** (*lente*) | A few more: small, predictable steps. |
| 🐇 | **Rabbit** (*festina*) | Doubles what is displayed: 24 → 48 → 96 → 192. |
| 📜 | **Scroll** | Optional automatic loading. You decide whether a list offers it, the reader decides whether it runs. It rests after a few batches, so the end of the page stays within reach. |

Offer any of the seven mixtures: `data-fl-modes="turtle rabbit"` is enough for most pages. What you leave out is not built.

## Good to know

- **Reading place.** After Back or a reload the list is as long as it was, at the same item.
- **Your style.** The buttons take the font and colours of your page. Use your own button classes (`data-fl-button-class`), a few CSS variables or a ready-made theme:
  [Theming](docs/THEMING.md).
- **Accessibility.** Real buttons with full names, 44 px high; quiet announcements; keyboard focus is never lost; reduced motion is respected: [Accessibility](docs/ACCESSIBILITY.md).
- **Privacy.** No cookies, no tracking, no requests of its own. The reading place stays in the tab: [Privacy](docs/PRIVACY.md).
- **Languages.** English, Hungarian, Romanian, German; one dictionary adds another.
- **Optional companions**, each in its own files: themes, a header that steps aside, stored preferences with a reset, and two small voluntary games that can be left at once: [Play](docs/PLAY.md).

| Example | Shows | Files |
|---|---|---|
| [minimal.html](examples/minimal.html) | turtle and rabbit, nothing else | the two of the component |
| [portfolio.html](examples/portfolio.html) | a gallery in a page with its own style | the same two |
| [complete.html](examples/complete.html) | all three modes, settings, reset | the same two + `festina-prefs.js` |
| [provider.html](examples/provider.html), [static.html](examples/static.html), [themes.html](examples/themes.html) | loading on demand with errors, several lists, all themes | see each page |

## Other paths worth exploring

Someone may already have built exactly what you're looking for. If you find them through us, we're glad our paths crossed.

- [Infinite Scroll](https://infinite-scroll.com/extras): When your site already has numbered pages and the next one should be added while the visitor scrolls.
- [Infinite Ajax Scroll](https://infiniteajaxscroll.com/): When your server already makes the pages and the address should follow the reader; free under the AGPL, or with a commercial licence.
- [Inertia.js](https://inertiajs.com/infinite-scroll): When your application is already built with Inertia.js and loads its data page by page.
- [CodyHouse](https://codyhouse.co/ds/components/info/infinite-scroll): When you want a component to copy into your own design that loads by scrolling, with a button, or both.
- [BestWebSoft Pagination](https://bestwebsoft.com/documentation/pagination/pagination-user-guide/): When you have a WordPress site and want to choose numbered pages, a button or infinite scroll in the settings of a plugin.
- [Simple Load More](https://www.skypack.dev/view/simple-load-more): When your page already uses jQuery and only needs a button that shows a few more of the items it contains.

Independent projects with their own licences. The order is not a ranking.

## Tests and limits

Automatic tests run in the browser engines Chromium, Firefox and WebKit. **Not tested yet:** real phones, Safari itself, and real screen readers. If you try one of them, please tell us.
Automatic loading needs `IntersectionObserver`; without it the buttons stay. 10,000 displayed items are 10,000 elements. [Known limitations](docs/LIMITATIONS.md)

## Build it yourself

You do not need this to use the component. Node 20 or newer.

```sh
node tools/serve.js 8480                    # the website from the sources: http://127.0.0.1:8480/
node tests/unit.test.js                     # quick tests, nothing to install
npm ci --prefix tools/min                   # once: esbuild, fixed version
node tools/build-min.js                     # src/ → dist/, with sizes; --check only compares
node tools/build-release.js out/release     # the three archives and SHA256SUMS of a release
node tools/build-public.js out/site         # the website as published, with the pages in four languages
node tests/site.test.js out/site            # languages, links, structured data and sitemap of that website
node tools/serve.js 8481 127.0.0.1 out/site # … and served
node tools/build-public.js out/copy --copy=https://you.github.io/festina-lente/   # the same website for a second address, for example GitHub Pages
bash tests/run-browser.sh /tmp/festina      # browser tests, with Docker; needs the two servers above
```

## The story

*My father never learned to use a computer. Yet he taught me one of the most important things I would eventually teach a computer.*

*„Csak lassan, csendesen.”* Slowly, quietly.

*This Christmas, we translated his advice into a language he has never spoken. We borrowed two little animals from an old fable and made one small change to their story:
in our version, the rabbit doesn't have to lose for the tortoise to win.*

[Read the whole story](https://festina-lente.kabai.name/en/about/), or the [Hungarian original](https://festina-lente.kabai.name/hu/about/).

*Festina lente*, “make haste slowly”, is an old Latin saying.

**How it was made.** The idea, the decisions and the story are Zoltán Kabai's. Design, code, tests and texts were made with the help of ChatGPT (OpenAI) and Claude (Anthropic);
Codex (OpenAI) reviewed the work independently. None of these companies, and no museum or library named here, endorses this project.

## There is still room in the workshop

A mistake noticed on a phone, a line of verse read more closely or an example of use can help the next reader. [How to contribute](CONTRIBUTING.md)

## Licence

The software is free under the [MIT License](LICENSE), © 2026 Zoltán Kabai. The proverbs, the literary texts, the museum images and the flags on the website are **not** ours and are not covered
by it: [content rights](CONTENT_RIGHTS.md), [sources](CONTENT_SOURCES.md), [third-party notices](THIRD_PARTY_NOTICES.md).

To mention the project in a text, use “Cite this repository” ([CITATION.cff](CITATION.cff)). In your website the notice inside the two files is enough.

A Christmas gift from BTerra.org · Timișoara, 2026
