// Festina Lente website — calendar rules for the landing page and the demo (not part of the component; no DOM).
// Policy: Gregorian calendar; "today" is the date in Europe/Bucharest for every visitor. The year is fixed when the page opens.
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FLCalendar = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ZONE = 'Europe/Bucharest', DAY = 86400000;
  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const daysIn = y => (isLeap(y) ? 366 : 365);
  const dateOf = (y, n) => { const d = new Date(Date.UTC(y, 0, n)); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; };
  const numberOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / DAY) + 1;
  function today(now) {
    const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now || new Date()).forEach(x => { p[x.type] = Number(x.value); });
    return { year: p.year, month: p.month, day: p.day, number: numberOf(p.year, p.month, p.day) };
  }
  const label = (y, n, lang) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(new Date(Date.UTC(y, 0, n)));

  return { ZONE, isLeap, daysIn, dateOf, numberOf, today, label };
});
