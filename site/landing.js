// Festina Lente landing page — one real collection and the winter road that follows it.
(function () {
  'use strict';
  const { $, t, nf, start } = window.FLSite, S = window.FLScene, FL = window.FestinaLente;
  // one snowflake for every day of this year (365 or 366); fixed when the page opens, so nothing changes at midnight
  const C = window.FLCalendar, TOTAL = C.daysIn(C.today().year);
  let coll = null;
  const scene = S.createScene($('#scene'), $('#scene-art'), k => coll.act(k));
  function update() {
    if (!coll) return;
    const total = coll.knownTotal();
    scene.update({ shown: coll.shown, total, steps: coll.steps(), auto: coll.mode === 'auto', nf });
    $('#scene-shown').textContent = nf(coll.shown); $('#scene-total').textContent = '/ ' + nf(total);
    $('#scene-caption').textContent = coll.shown >= total ? t().done : coll.shown <= 12 ? t().tap : t().here;
  }
  $('#flakes').addEventListener('festina-lente:change', update);
  coll = FL.create($('#flakes'), {
    id: 'snow', total: TOTAL,
    provider: async ({ offset, limit }) => ({ total: TOTAL, items: Array.from({ length: Math.min(limit, TOTAL - offset) }, (_, i) => ({ id: offset + i + 1 })) }),
    render(item) {
      const f = S.flakePath(item.id), li = document.createElement('li'); li.className = 'flake';
      li.innerHTML = '<svg viewBox="-54 -54 108 108" aria-hidden="true"><path stroke-width="' + f.w + '" d="' + f.d + '"/></svg><span></span>';
      li.lastChild.textContent = '№ ' + item.id; return li;
    }
  });
  start(() => { FL.refresh(); update(); });
})();
