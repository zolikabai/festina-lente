# Festina Play (optional)

> Before adding this little game to your website, consider how often we make life unnecessarily complicated for the
> people who visit us.

Two short, voluntary games: **Catch the rabbit** and **Wait for the turtle**. The core does not know about them and
loads nothing for them.

```html
<link rel="stylesheet" href="festina-play.css">
<script src="festina-play.js"></script>
<button type="button" id="play">🐇 Catch the rabbit</button>
<script>
  document.querySelector('#play').addEventListener('click', e => FestinaPlay.open('rabbit', { opener: e.currentTarget }));
</script>
```

`FestinaPlay.open('rabbit' | 'turtle', options)` resolves to `'done'` or `'skip'`.

| Option | Meaning |
|---|---|
| `opener` | Gets the focus back. Its nearest `lang` and `data-fl-scheme` are used. |
| `collection` | Return only this collection to manual loading. Default: every collection on the page. |
| `lang`, `scheme`, `labels` | Override the language, `'dark'` / `'auto'`, or single texts (`FestinaPlay.messages.en`). |

**What it promises**
- Opening a game sets loading to manual. Nothing switches it back.
- Skip and Escape work at every moment. Focus and scroll position are restored.
- The rabbit is a pointer target only. A fixed button does the same, so keyboard users never chase anything.
- The three seconds of the turtle start once. Moving, resizing or typing does not restart them.
- No score, no countdown on screen, no data collection.

## Invitations (off by default)

```js
FestinaPlay.attach({ frequency: 'session', optedIn: () => prefs.get('games') === 'on' });
```

| `frequency` | |
|---|---|
| `'demo'` (default) | Never invites. |
| `'session'` | At most once per browser session (one mark in sessionStorage, `festina-play.invited`). |
| `'occasional'` | At most once per `every` milliseconds (default ten minutes) on a page. |

An invitation appears only if `optedIn()` returns `true`, and only when the visitor takes a turtle step after a rabbit
leap or automatic loading. That fact is kept in memory for the current page only. The card does not block the page and
does not take the focus. Collapse and reset never lead to a game.

For a season, call `attach` or show the button only when you want to. There is no built-in calendar.
