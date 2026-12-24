# Privacy

**What the component does not do**
- No cookies, no tracking, no analytics, no fingerprinting.
- No network requests of its own: only your `provider` fetches anything.
- No reading statistics, no reading-time estimates, no engagement data. “Displayed” never means “read”.

**sessionStorage (this tab only)**
- `festina-lente:<path>#<id>` → `{ shown, anchor, offset }`.
- Written only when the page is hidden, and read only after Back/Forward or a reload.
- A normal new visit removes it, so a new visit starts collapsed.
- Turn it off with `restore: false`.
- This is the current reading, not a preference: it does not depend on the “remember settings” choice.

**History state (demonstration website only)**
- `{ fl: 1, view }`: which text collection a history entry showed. It disappears with the tab.

**localStorage (FestinaPrefs only)**
- `<namespace>.<key>` for the keys the site registers.
- A value equal to its default is removed.
- If the visitor refuses remembering, all these keys are removed and one mark is kept: `<namespace>:persistence` = `off`.
  Without it the next page would start storing again.
- Reset removes only these keys; nothing else is touched.

**Festina Play (only if you add it)**
- With `frequency: 'session'` it writes one mark, `festina-play.invited`, to sessionStorage. Otherwise it stores nothing.

**Playground**
- Settings are kept in the page address (after `#`), which browsers do not send to the server. Export happens in the browser.

If storage is blocked, everything still works for the current page view.
