# Configuration and API

## Which modes a list offers

🐢 `turtle`: small steps · 🐇 `rabbit`: doubles what is displayed · 📜 `scroll`: a button that starts automatic loading.

```html
<section data-festina-lente data-fl-modes="turtle rabbit"> … </section>
```
```js
FestinaLente.create(element, { modes: ['turtle', 'rabbit'] });      // the same; a string works, too
```

Recommended for new pages: `turtle rabbit`. **What you leave out is not built**: no button, no observer, no automatic request, no way to switch it on, not
even through `setMode('auto')` or a visitor's stored choice. Ordinary scrolling of the page is never touched.

| `modes` | What the visitor sees |
|---|---|
| `turtle` | One button, always the small step. |
| `rabbit` | One button that doubles; it is offered to the very end, also where it adds less than a turtle step. |
| `turtle rabbit` | Turtle, and rabbit as soon as it adds more than the turtle. |
| `turtle scroll`, `rabbit scroll`, `turtle rabbit scroll` | The same buttons, and one that starts automatic loading. While it runs, that button says Stop. |
| `scroll` | Only the button for automatic loading. Nothing loads before it is pressed. It rests after `autoPauseAfter` batches, then offers Resume. After Stop, pressing it again goes on. |

**Automatic loading is the visitor's choice.** Naming `scroll` only offers it. `mode: 'auto'` (`data-fl-mode="auto"`) is meant for one purpose: to return
to what this visitor chose before. Never set it for everybody.

| You write | You get |
|---|---|
| nothing (no `modes`) | Turtle and rabbit, no button for automatic loading. `FestinaLente.setMode('auto')` works all the same, for pages with a switch of their own. |
| `""`, `[]`, or something that is neither text nor an array | `turtle rabbit`, and a warning in the console |
| an unknown name | It is ignored, with a warning. If nothing is left: `turtle rabbit`. |
| a name twice, another order, capital letters | No difference |
| `scroll` in a browser without `IntersectionObserver` | `scroll` is left out. `scroll` alone becomes `turtle`, so nothing is out of reach. |
| `initial` larger than the list | Everything is displayed; the controls are not needed and stay hidden |
| a last batch smaller than the step | The button shows the real number, and its name says “the remaining …” |

Several lists on one page can offer different modes. With the shared mode (default) one switch starts automatic loading in all lists that offer it; the others
keep their buttons. A page with its own switch for all lists can leave out the button inside them: `modeButton: false`. Do this only if that switch exists.

The order of the provider's batches does not depend on the mode: automatic loading asks for `step` items each time.

## Declarative use

| Attribute (on the collection element) | Meaning | Default |
|---|---|---|
| `data-festina-lente` | Turns the element into a collection (initialised automatically on `DOMContentLoaded`). | — |
| `data-fl-items` | On a descendant: the item container. Otherwise the first `ol`/`ul` is used, or the element itself. | first list |
| `data-fl-controls` | On a descendant: where the controls go. Otherwise they go right after the list. | after list |
| `data-fl-modes` | What the list offers: `turtle`, `rabbit`, `scroll`, separated by spaces or commas. | turtle and rabbit, see above |
| `data-fl-mode-button="false"` | No button for automatic loading in the list, because the page has its own switch. Ignored when `scroll` is the only mode. | on |
| `data-fl-mode="auto"` | Starts in automatic mode if the list offers it. Only to restore this visitor's earlier choice, and only together with `data-fl-shared-mode="false"`. | `manual` |
| `data-fl-collapse="false"` | No Collapse button. | on |
| `data-fl-step` | Turtle step, and the size of an automatic batch. | `12` |
| `data-fl-initial` | Items shown at the start and after Collapse. | step |
| `data-fl-max-batch` | Largest rabbit step (useful for very large collections). | none |
| `data-fl-pause-after` | Automatic mode pauses after this many batches (`0` = never pause). | `4` |
| `data-fl-id` | Stable id used for Back/Forward restoration. | element id |
| `data-fl-progress="false"` | Hide the compact progress bar. | `compact` |
| `data-fl-restore="false"` | Do not restore after Back/Forward. | on |
| `data-fl-shared-mode="false"` | This collection keeps its own manual/automatic mode. | shared |
| `data-fl-hide-complete="false"` | Keep the status line even when everything fits in the first step. | hidden |
| `data-fl-button-class` | Your own CSS classes for the generated buttons; they replace the component's look. See THEMING.md. | — |
| `data-fl-icons` | `mono` (grey) or `none` (words). On the collection or an ancestor. | colour |
| `data-fl-skip` | On an item: ignored (not counted, never hidden). | — |

Add `data-fl-manual` to the `<script>` tag to turn off automatic initialisation.

## JavaScript

```js
const c = FestinaLente.create(element, {
  modes: ['turtle', 'rabbit'], modeButton: true, collapse: true,
  step: 12, initial: 12, start: null, maxBatch: 0,
  autoPauseAfter: 4, autoMargin: 240, autoDelay: 300,
  provider: null, render: null, key: null, total: null,
  lang: null, labels: null, icons: null,
  progress: 'compact', hideWhenComplete: true, restore: true, announce: true, sharedMode: true,
  buttonClass: ''
});
```

| Option | Meaning |
|---|---|
| `modes` | Array or text, see [above](#which-modes-a-list-offers). Default `null`: as if nothing was said. |
| `modeButton`, `collapse` | `false`: do not build this button. |
| `provider({ offset, consumed, limit, signal, collection })` | Async function returning `{ items, total?, done? }`. `offset`: how many different items the list holds. `consumed`: how many records you have delivered, repeated ones included. `limit`: how many are wanted. `signal` is aborted on Collapse and `destroy()`. A thrown error, an error in `render` or `key`, or an answer of another shape leads to Retry; the list then stays exactly as it was. See [Writing a provider](#writing-a-provider). |
| `render(item, index, collection)` | Returns a DOM node for one item. A returned string is inserted as **text** (never as HTML). |
| `key(item)` | Unique key, used to drop duplicates and to restore the reading position (default `item.id ?? item.key`). The first copy stays, later ones are dropped. If an answer holds only duplicates, the component asks again at once, at most ten times in a row; then it offers Retry. |
| `total` | Known total of different items. When the provider says `done` or the total is reached, the count of the items really received is final. |
| `start` | Show this many items at first (for example when re-creating a list). Collapse still returns to `initial`. |
| `lang` | `en`, `hu`, `ro`, `de`, or a language you added. Default: the nearest `lang` attribute. |
| `labels` | Override any message (see `FestinaLente.messages.en` for the keys). |
| `icons` | `{ lente, festina, scroll, collapse, retry, resume, auto }`: a string, a DOM node (cloned), or `''` for no icon. |
| `buttonClass` | Your own CSS classes for the generated buttons. |
| `maxBatch` | Largest rabbit step. `0`: no limit. |
| `autoPauseAfter` | Automatic mode rests after this many batches. `0`: it never rests; not recommended. |
| `autoMargin` | Distance in px before the end at which automatic mode loads. |
| `autoDelay` | Minimum gap in ms between automatic batches. |

### Writing a provider

**What the numbers mean**

| | Counts | Use it when |
|---|---|---|
| `offset` | Different items the list holds, displayed or not. | your source counts different items |
| `consumed` | Records you have delivered, repeated ones included. | your source is cut by records: `slice`, `LIMIT … OFFSET …`, page numbers |
| `limit` | Wanted now. You may return fewer or more. It can be larger than the visitor's step, after an answer with only repeated items. | always |
| displayed count (`c.shown`) | Items the visitor sees. | status line, `festina-lente:change` |
| `total` | Different items in all. If it counts records and some repeat, the list ends with the real count once all records were delivered. | when known |

Without repeated items `offset` and `consumed` are always equal. Only accepted answers count: after an error, Retry asks with the same numbers again.

**What you may answer**

| Answer | Meaning |
|---|---|
| `{ items: [ … ] }`, also with `done: false` | These items; there may be more. |
| `{ items: [ … ], done: true }` | These items, and then the list ends. |
| `{ done: true }` | The list ends. |
| `{ items: [] }`, or no answer (`null`, `undefined`) | The list ends, **unless** a known `total` says that records are missing: then error with Retry. |
| `done` that is neither `true` nor `false` (`'false'`, `1`, `null`) | Error with Retry. |
| `items` that is not an array (`'ab'`, `null`, an object), with or without `done` | Error with Retry. |
| No `items` and no `done: true` (`{}`, `{ done: false }`), or something else (`false`, `''`, an array itself) | Error with Retry. |

`total` is a whole number, or the same as text. Anything else is ignored, as if it was left out.

**Errors and Retry.** An error never changes what is displayed, and nothing of the faulty answer is kept. There is no automatic retry after an error: only the
visitor's press on Retry asks again. The reason is in the event `festina-lente:error` (`event.detail.error.message`). The component sets no time limit; if your
source can hang, end the request yourself, for example with `AbortSignal.timeout()`.

**Without stable identifiers** repeated records cannot be recognised: every record counts as a new item and is displayed, and the reading place is kept by
position. Give `key` whenever the source can repeat. **Without `total` and `done`** the list ends at the first empty answer. If your source can answer with
nothing although there is more, throw an error or give a `total`; otherwise the component cannot tell the difference.

### If you already have a provider

If you come from another “load more” script, your function probably takes an offset and a limit. It fits as it is. Look at two things.

1. *Your source is cut by records and can repeat an item.* The component leaves the repetition out and reads on, but `offset` counts different items only and never
   reaches the end of the records, so the list may finish with Retry. Use `consumed`:

```js
// fine while nothing is repeated
provider: async ({ offset, limit }) => ({ items: rows.slice(offset, offset + limit) })

// fine in every case
provider: async ({ consumed, limit }) => ({ items: rows.slice(consumed, consumed + limit), done: consumed + limit >= rows.length })
```

2. *Your answers are not exact.* Inexact answers are errors with Retry: see the table. If the list really ends before `total`, say `done: true`.

A source that gives a mark for the next page: keep the marks by `consumed`. Retry then asks for the same page again.

```js
const marks = new Map([[0, '']]);
provider: async ({ consumed }) => {
  const page = await fetchPage(marks.get(consumed));        // → { items, next }
  marks.set(consumed + page.items.length, page.next);
  return { items: page.items, done: page.next === null };
}
```

### Methods and events

| | |
|---|---|
| `FestinaLente.init(scope?)` | Initialise every `[data-festina-lente]` inside `scope`. |
| `FestinaLente.get(element)` | The collection object of an element. |
| `FestinaLente.setMode('manual' \| 'auto')` / `getMode()` | Shared mode for all collections with `sharedMode: true`. Fires `festina-lente:mode` on `document`. |
| `FestinaLente.steps(shown, total, { step, maxBatch, modes })` | The pure step rule (no DOM). |
| `FestinaLente.readModes(value)` | The names as the component understands them, in a fixed order. |
| `FestinaLente.addLanguage(code, dict)` | Add or replace a language. Missing keys fall back to English. |
| `FestinaLente.refresh()` | Re-render labels, for example after changing `<html lang>`. |
| `c.expandTo(n)`, `c.collapse()`, `c.setMode(m)` | Programmatic control. |
| `c.snapshot()` / `c.restore(state)` | For routers: save `{ shown, anchor, offset }` and restore it after re-rendering. |
| `c.destroy()` | Remove the controls and show every item again. |
| `festina-lente:change` | Bubbles from the collection: `{ id, shown, loaded, total, mode }`. |
| `festina-lente:error` | Bubbles when a provider fails. |

### The step rule

- LENTE adds `min(step, remaining)`.
- FESTINA adds `min(shown, maxBatch, remaining)`.
- FESTINA is offered only when it adds more than LENTE, or when the list has no turtle. At the start (12 shown, step 12) there is one button, as
  in the original reference implementation.
- When the remainder cuts a step, the button shows the real number (`+65`). Its accessible name then says
  “show the remaining 65”.

### Shared or per-collection mode

The manual/automatic **mode** is shared by default: one header switch controls every collection, which matches
the reference site. The **counts** (how many items are displayed) are always per collection. Use
`sharedMode: false` for a collection with its own mode.

### Styling

See [THEMING.md](THEMING.md) for themes, dark pages and host buttons. All rules are scoped to `.fl-*` classes. You can set these custom properties on any ancestor:

- Colours and focus: `--fl-accent`, `--fl-color`, `--fl-muted`, `--fl-border`, `--fl-bg`, `--fl-bg-hover`,
  `--fl-focus`, `--fl-focus-width`.
- Shape and size: `--fl-radius`, `--fl-touch`, `--fl-gap`, `--fl-btn-pad`, `--fl-bar-margin`,
  `--fl-status-size`, `--fl-step-weight`, `--fl-font`, `--fl-icon-size`, `--fl-border-width`, `--fl-collapse-border-style`.
- Progress bar: `--fl-meter-height`, `--fl-meter-track`, `--fl-meter-loaded`, `--fl-meter-pos`.

## FestinaHeader (optional)

```js
FestinaHeader.attach(headerElement, { down: 24, up: 48, topZone: 96 });   // + festina-header.css
```

- The header hides after you scroll **down** `down` px past `topZone`.
- It returns after an intentional scroll **up** of `up` px. Small movements are ignored.
- It never hides while it holds keyboard focus or contains an open menu (`[aria-expanded="true"]`).
- Focus moving to an element underneath the header scrolls that element into view.
- It publishes its height as `--fh-height`, for `scroll-padding-top`.

## FestinaPrefs (optional)

```js
const prefs = FestinaPrefs.create({ namespace: 'mysite', defaults: { theme: 'auto', size: '100' } });
prefs.set('theme', 'dark'); prefs.changed();   // → ['theme']
FestinaPrefs.bindReset(prefs, resetButton, { labels: { theme: 'theme' }, describe: names => 'Restores: ' + names.join(', ') });
```

- Values are stored under `namespace.key`. Only registered keys are ever read, written or removed, and
  `clear()` is never called.
- `values: { theme: ['auto', 'dark'] }` (optional): stored values outside the list are ignored.
- `reload()` reads the stored values again, for example on `pageshow` after the browser kept the page in memory.
- Setting a value equal to its default removes the stored key, so the reset button disappears again.
- `setPersistence(false)` removes the stored preferences and keeps new ones in memory only. The refusal itself is stored as
  `namespace:persistence` = `off`, so that it holds on other pages and in other tabs. Only `setPersistence(true)` removes it; Reset does not.
  Pages that are already open follow at once: `persistent` changes and the listeners of `on()` are called.
- Without storage (blocked, private mode) everything works for the current page view.
