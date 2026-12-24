# Contributing

Thank you for looking in. This is a small project that wants to stay small, and there is still room in the workshop:
a mistake noticed on a phone, a line of verse read more closely or an example of use can help the next reader.

**Before you write code**, please open an issue and say what you miss. Fixes, clearer words, better translations and reports from real phones and screen readers are the
most welcome. New features usually fit better into your own page: that is what the options and events are for.

**Languages.** Hungarian, Romanian, English and German readers can help most: the proverbs, the interface and the Romanian and German story have not been
reviewed by a native reader yet.

**Examples.** A small page that shows the component in a place we did not think of is welcome: one self-contained file in `examples/`, with your own or freely usable content.

**If you change something**
1. Edit `src/`, never `dist/`.
2. `node tests/unit.test.js` and `node tools/check-content.js` (no installation needed). After a change of the website also `node tools/build-public.js out/site` and `node tests/site.test.js out/site`.
3. After a change in the two core files: `npm ci --prefix tools/min` once, then `node tools/build-min.js`.
4. Browser tests: `bash tests/run-browser.sh <folder>` (needs Docker).
5. The core must stay without dependencies and under 11.2 KiB (minified, gzip).

**Cultural content** needs a named source that can be opened, and a reason why it may be reused. No machine translations of literature, no invented proverbs.

Your contribution is published under the MIT licence of this project.
