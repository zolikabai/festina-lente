# Known limitations (v0.1.0)

**Download size and dependencies**
- Hiding existing HTML does not reduce the download. Use a provider for large lists.
- `IntersectionObserver` is needed for automatic mode. Without it, the manual buttons stay available; a list that offers only `scroll` gets the turtle instead.

**Back/Forward restoration**
- Tested in Chromium (with and without the back/forward cache), Firefox and WebKit engines. Safari itself, on macOS or iOS,
  has not been tested.
- The reading position is restored to the item at the top of the screen (±60 px in the tests), not to the pixel. If the text of the items changes its length, for example in another language,
  the item at the top stays and the ones below it move.

**Display and paging**
- Items are hidden with the `hidden` attribute and a scoped class. Grid and multi-column layouts work, but
  virtualised rendering is not done: 10 000 *displayed* items are 10 000 DOM nodes.
- Collapse aborts a running request.
- The rabbit doubles the *displayed* count. A provider that returns fewer items than requested is asked again on
  the next step.

**Themes and playground**
- The component does not detect whether a page is dark. Use `data-fl-scheme` with the coloured themes.
- A custom accent colour is not checked for contrast with your page.
- Festina Play needs the HTML `dialog` element (browsers since 2022). Without it, the games do not open.

- After a keyboard press the focus stays on the control, now below the new items. Screen-reader users hear how many were added and move back to read them.

**Not tested yet**
Real screen readers and real phones. See ACCESSIBILITY.md.

**Prior art**
We do not claim that this idea is new. “Load more” buttons and infinite scrolling are both common. The
combination here (the visitor picks the pace, automatic mode is opt-in and pauses) is simply what this project
offers.
