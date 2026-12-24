# Accessibility

**Controls**
- Every control is a native `<button>` with `aria-controls` pointing to its list.
- Pictograms are `aria-hidden`. Each button has a full accessible name, for example “Slowly: show 12 more” or
  “Faster: show the remaining 65”, and the same text as a tooltip.
- Touch targets are at least 2.75 rem (44 px). Focus rings are visible (`--fl-focus`).

**Status and announcements**
- The status line is plain text: “24 / 257 displayed · 233 remaining”. It never claims that anything was *read*.
- One polite live region per collection:
  - Manual steps are announced (“12 more displayed. 36 / 257.”).
  - Automatic mode stays silent and speaks only when it pauses, finishes or fails.

**Focus**
- Focus is never stranded. When the focused button disappears (everything shown, or after Collapse), focus moves
  to the next useful control in the same group.
- Nothing steals focus on its own.
- Collapse keeps the controls at the same place on screen, so the viewport does not jump.

**Motion, size and colour**
- Reduced motion: the progress bar and the header lose their transitions. The component never scrolls the page by
  itself. The only exceptions: a one-time correction after Collapse or Back; after the reader pressed a button, if the
  first new item would begin above the screen or under a fixed header, its beginning is brought into view, but not if the
  reader has scrolled meanwhile; and bringing a focused element out from under the header.
- With a fixed header set `scroll-padding-top` on the page: that is where the first new item will begin.
- The demo was checked at 320–1280 px and with 130 % text: no horizontal overflow.
- Contrast was measured automatically: ≥ 4.5 : 1 for the text checked, in light and dark themes.

**Festina Play**
- A native modal dialog with a name and a description. Skip and Escape always work; focus and scroll position return.
- The rabbit moves; the button that also catches it does not. No time limit ever punishes anyone.

**Without JavaScript**
Pages that use existing HTML show every item.

**Not done yet**
No testing with real screen readers (NVDA, JAWS, VoiceOver, TalkBack) or real phones. All checks so far are
automated browser checks.
