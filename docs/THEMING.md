# Theming

The component works without any theme. From least to most work:

1. **Do nothing.** The controls take the page's font, text colour and width.
2. **Pick a theme** (optional file).
3. **Set a few custom properties.**
4. **Use your site's own button classes.**
5. **Draw everything yourself** with the structure-only style sheet.

## Themes

```html
<link rel="stylesheet" href="festina-lente.css">
<link rel="stylesheet" href="festina-themes.css">   <!-- optional, after festina-lente.css -->

<section data-festina-lente data-fl-theme="modern"> … </section>
```

`native` · `classic` · `editorial` · `modern` · `playful` · `contrast`. Each list can have its own theme.

**Dark pages.** `native` needs nothing. For the others, say so with `data-fl-scheme="dark"` on the list or any
ancestor, or `data-fl-scheme="auto"` if your page follows the visitor's system. The component does not guess.

**Pictograms.** `data-fl-icons="mono"` shows them in grey, `data-fl-icons="none"` shows words instead. This needs no
theme file.

If the controls are placed outside the list element (`data-fl-controls` elsewhere, or the list element itself is the
collection), put these attributes on a common ancestor.

## Custom properties

Set them on the element that carries `data-fl-theme`. Without a theme, any ancestor will do.

```css
#archive { --fl-accent: #9b2c3a; --fl-radius: 8px; }
```

| For | Properties |
|---|---|
| Text | `--fl-color`, `--fl-muted`, `--fl-font`, `--fl-status-size` |
| Accent | `--fl-accent` (progress; filled buttons in some themes), `--fl-accent-ink` (text on the accent, theme file) |
| All buttons | `--fl-bg`, `--fl-bg-hover`, `--fl-btn-color`, `--fl-border`, `--fl-border-width`, `--fl-radius`, `--fl-btn-pad`, `--fl-touch` |
| Turtle and rabbit only | `--fl-step-bg`, `--fl-step-bg-hover`, `--fl-step-color`, `--fl-step-border`, `--fl-step-weight` |
| Spacing, icons | `--fl-gap`, `--fl-bar-margin`, `--fl-icon-size`, `--fl-collapse-border-style` |
| Focus | `--fl-focus`, `--fl-focus-width` |
| Progress | `--fl-meter-height`, `--fl-meter-radius`, `--fl-meter-track`, `--fl-meter-loaded`, `--fl-meter-pos` |

**Precedence:** component defaults, then the theme, then your rule on the same element. An `#id` rule or a `style`
attribute always wins over a theme. With a single class, load your style sheet after `festina-themes.css`.

## Your own button classes

```html
<section data-festina-lente data-fl-button-class="btn btn-outline"> … </section>
```

or `buttonClass: 'btn btn-outline'` in JavaScript. The generated buttons then drop the component's look, so the order of
the style sheets does not matter. The component keeps only the 44 px touch size, the hiding of unused buttons and a
visible keyboard focus. Works with any class names; no framework is needed.

## Structure only

Load `festina-lente-structure.css` **instead of** `festina-lente.css`. It keeps hiding, screen-reader text, the
progress geometry, touch size and focus. Everything else is yours. Do not combine it with `festina-themes.css`.
