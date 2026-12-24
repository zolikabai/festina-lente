// Festina Lente site — the winter road and the snowflakes. Original drawings, generated locally, no network.
(function (root) {
  'use strict';
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── snowflakes: one arm is drawn, mirrored and turned six times, all in a single <path> ──
  function flakePath(index) {
    const r = rng(index * 7919 + 13), seg = [];
    const arm = 36 + r() * 9;
    seg.push([0, 0, arm, 0]);
    const twigs = 2 + Math.floor(r() * 4), lean = Math.PI / 3 * (r() < .75 ? 1 : .75);
    for (let k = 0; k < twigs; k++) {
      const at = arm * (.26 + .66 * (k + r() * .6) / twigs);
      const len = Math.min(at * .52, (arm - at) * (.45 + r() * .5) + 4);
      const x = at + Math.cos(lean) * len, y = Math.sin(lean) * len;
      seg.push([at, 0, x, y], [at, 0, x, -y]);
      if (len > 11 && r() < .55) {
        const mx = at + Math.cos(lean) * len * .55, my = Math.sin(lean) * len * .55, b = len * .32;
        seg.push([mx, my, mx + b, my], [mx, -my, mx + b, -my]);
      }
    }
    const ring = r() < .7 ? 6 + r() * 9 : 0;
    if (ring) seg.push([ring, 0, ring / 2, ring * Math.sin(Math.PI / 3)]);
    if (r() < .45) { const d = 2.4 + r() * 2; seg.push([arm, 0, arm + d, d], [arm + d, d, arm + 2 * d, 0], [arm + 2 * d, 0, arm + d, -d], [arm + d, -d, arm, 0]); }
    let out = '';
    for (let a = 0; a < 6; a++) {
      const c = Math.cos(a * Math.PI / 3 + Math.PI / 6), s = Math.sin(a * Math.PI / 3 + Math.PI / 6);
      for (const [x1, y1, x2, y2] of seg) out += 'M' + (x1 * c - y1 * s).toFixed(1) + ' ' + (x1 * s + y1 * c).toFixed(1) + 'L' + (x2 * c - y2 * s).toFixed(1) + ' ' + (x2 * s + y2 * c).toFixed(1);
    }
    return { d: out, w: (1.3 + r() * 1.3).toFixed(1) };
  }

  const TURTLE = '<svg viewBox="0 0 64 40"><path d="M10 32q-6 0-8 3 5 2 11-1z" fill="#7d9a5b"/><path d="M15 30h9v8q-5 2-9 0zM39 30h9v8q-5 2-9 0z" fill="#7d9a5b"/><path d="M46 28q5-12 11-12 6 1 6 7 0 5-6 6-4 1-6 4z" fill="#8fae69"/><path d="M8 32Q10 8 29 8t21 24q-21 5-42 0z" fill="#3f6b4c"/><path d="M29 8l-7 10 5 9h9l5-9zM22 18l-11 3M41 18l8 4M27 27l-3 7M36 27l3 7" fill="none" stroke="#a9c78a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="58" cy="21" r="1.3" fill="#1c2a20"/><path d="M47 25q5 4 9 3l-1 4q-6 1-10-3z" fill="#c8493d"/></svg>';
  const RABBIT = '<svg viewBox="0 0 48 52"><path d="M27 20Q20 4 24 1q5 0 8 17zM33 19Q32 2 37 1q5 3 1 18z" fill="#e9dccb"/><path d="M28 17q-4-10-3-13 3 3 5 12zM35 17q0-10 2-13 2 4 0 12z" fill="#d9a79a"/><circle cx="7" cy="40" r="5" fill="#fffaf1"/><path d="M8 48Q4 30 20 27q8-2 12 4 5 8 2 17z" fill="#d8c6b0"/><path d="M14 50q0-11 9-11 8 1 8 11zM31 38h5l3 12h-8z" fill="#e9dccb"/><ellipse cx="34" cy="24" rx="9.5" ry="8" fill="#e9dccb"/><circle cx="37" cy="22.5" r="1.4" fill="#2b2620"/><path d="M42.5 25l2 .3-1.3 1.500z" fill="#b5675c"/><path d="M26 30q7 5 13 1l1 3q-7 5-14 0z" fill="#3f6b4c"/></svg>';
  const LANTERN = '<svg viewBox="0 0 20 34"><circle cx="10" cy="14" r="17" fill="#ffd27a" opacity=".28"/><path d="M6 6q4-7 8 0" fill="none" stroke="#3a2f22" stroke-width="1.6"/><path d="M4 7h12l-1.5 3h-9zM4 24h12v3H4z" fill="#3a2f22"/><path d="M5 10h10v14H5z" fill="#ffd98c" stroke="#3a2f22" stroke-width="1.4"/><path d="M10 13q4 5 0 8-4-3 0-8z" fill="#e8743b"/><path d="M10 27v7" stroke="#3a2f22" stroke-width="1.8"/></svg>';
  const FIR = '<svg viewBox="0 0 24 40"><path d="M10.5 34h3v6h-3z" fill="#4a3a2c"/><path d="M12 2l6 11h-3l5 10h-3l5 12H2l5-12H4l5-10H6z" fill="#1f4236"/><path d="M12 2l6 11q-6-2-9 0H6zM9 23l-2 0 5-4 5 4q-4-1-8 0z" fill="#eef4f1" opacity=".85"/></svg>';
  const HOUSE = '<svg viewBox="0 0 40 34"><path d="M28 4h4v8h-4z" fill="#59463a"/><path d="M5 16h30v18H5z" fill="#7b5a48"/><path d="M1 17L20 3l19 14z" fill="#eef4f1"/><path class="win" d="M10 21h7v7h-7zM23 21h7v7h-7z"/><path d="M13.5 21v7M10 24.500h7M26.5 21v7M23 24.500h7" stroke="#4a352a"/></svg>';
  const LAMP = '<svg viewBox="0 0 10 34"><circle class="glow" cx="5" cy="5" r="11" fill="#ffd27a" fill-opacity=".35"/><path d="M5 8v26" stroke="#2f3b40" stroke-width="1.6"/><circle class="bulb" cx="5" cy="5" r="3.4"/></svg>';
  const TREE = '<svg viewBox="0 0 60 92"><circle class="halo" cx="30" cy="9" r="20" fill="#ffd766" fill-opacity=".35"/><path d="M26 80h8v12h-8z" fill="#4a3a2c"/><path d="M30 10l13 22h-6l12 21h-6l14 28H3l14-28h-6l12-21h-6z" fill="#1d4a38"/><path class="star" d="M30 0l2.6 6 6.4.6-4.9 4.2 1.5 6.300L30 13.700l-5.6 3.4 1.5-6.300L21 6.600l6.4-.6z"/><g><circle class="bauble" cx="27" cy="30" r="2.6"/><circle class="bauble alt" cx="35" cy="43" r="2.6"/><circle class="bauble" cx="22" cy="51" r="2.6"/><circle class="bauble alt" cx="17" cy="71" r="2.8"/><circle class="bauble" cx="33" cy="64" r="2.8"/><circle class="bauble" cx="45" cy="74" r="2.8"/></g></svg>';

  // height of the road (share of the scene, from the bottom) at x = 0…1; walkers and drawing use the same curve
  const road = x => .24 + .045 * Math.sin(x * 7 + .6) + .02 * Math.sin(x * 17);
  const START = .05, SPAN = .85;

  function hill(fn, fill) {
    let d = 'M0 100';
    for (let i = 0; i <= 60; i++) d += 'L' + (i / 60 * 100).toFixed(2) + ' ' + (100 - 100 * fn(i / 60)).toFixed(2);
    return '<path d="' + d + 'L100 100z" fill="' + fill + '"/>';
  }
  function snow(cls, n, size, seed) {
    const r = rng(seed); let c = '';
    for (let i = 0; i < n; i++) { const x = (r() * 100).toFixed(1), y = r() * 50, w = (size * (.6 + r() * .8)).toFixed(1);
      c += [y, y + 50].map(v => '<line x1="' + x + '%" x2="' + x + '%" y1="' + v.toFixed(1) + '%" y2="' + v.toFixed(1) + '%" stroke-width="' + w + '"/>').join(''); }
    return '<svg class="snow ' + cls + '" stroke="#fff" stroke-linecap="round">' + c + '</svg>';
  }

  function createScene(host, art, onStep) {
    const far = x => .5 + .1 * Math.sin(x * 5 + 2) + .04 * Math.sin(x * 13), mid = x => .38 + .06 * Math.sin(x * 6 + 4.2) + .02 * Math.sin(x * 19);
    const sprite = (cls, x, y, svg) => '<div class="sprite ' + cls + '" style="left:' + (x * 100).toFixed(2) + '%;bottom:' + (y * 100).toFixed(2) + '%">' + svg + '</div>';
    const layer = body => '<svg class="layer" viewBox="0 0 100 100" preserveAspectRatio="none">' + body + '</svg>';
    let html = '<div class="sprite moon"></div>' + layer(hill(far, '#5d7a8a')) + snow('far', 40, 1.6, 5) + layer(hill(mid, '#a9bfc6'));
    const r = rng(42);
    for (let i = 0; i < 17; i++) { const x = .02 + .96 * (i + r() * .7) / 17; if (!(x > .3 && x < .56)) html += sprite('fir', x, mid(x) - .04, FIR); }
    [.34, .41, .475, .53].forEach(x => { html += sprite('house', x, mid(x) - .05, HOUSE); });
    html += layer(hill(road, '#f1f4f1') + hill(x => road(x) - .07, '#dfe7e5'));
    for (let i = 1; i <= 10; i++) { const x = START + SPAN * i / 11; html += sprite('lamp', x, road(x) - .01, LAMP); }
    html += sprite('last-tree', .955, road(.955) - .06, TREE) + snow('near', 45, 2.6, 9);
    for (const [k, svg] of [['lantern', LANTERN], ['rabbit', RABBIT], ['turtle', TURTLE]]) html += '<div class="sprite walker ' + k + '" data-off>' + svg + '<b></b></div>';
    art.innerHTML = html;
    const q = s => art.querySelector(s), W = { lantern: q('.lantern'), turtle: q('.turtle'), rabbit: q('.rabbit') };
    const lamps = art.querySelectorAll('.lamp'), houses = art.querySelectorAll('.house');
    // Pointer shortcut only: the component's own buttons do the same and are the accessible route.
    // While they walk they overlap, and a click could reach the wrong one: wait until they stand still.
    const still = () => ![W.turtle, W.rabbit].some(n => n.getAnimations().length);
    W.turtle.addEventListener('click', () => { if (still()) onStep('lente'); });
    W.rabbit.addEventListener('click', () => { if (still()) onStep('festina'); });

    function put(node, px, width, on, label) {
      const x = Math.max(14, Math.min(width - 14, px));
      node.style.left = x + 'px'; node.style.bottom = (road(x / width) - .035) * 100 + '%';
      node.toggleAttribute('data-off', !on);
      node.querySelector('b').textContent = label || '';
    }
    // state: { shown, total (null = unknown), steps: [{kind, add}], auto, nf }
    let last = null;
    function update(state) {
      last = state;
      const width = art.clientWidth; if (!width) return;
      const { shown, total, steps, auto, nf } = state;
      const known = total !== null, end = known ? total : Math.max(30, shown * 2.6);
      const at = n => (START + SPAN * (end ? Math.min(1, n / end) : 0)) * width;
      const done = known && total > 0 && shown >= total;
      host.classList.toggle('done', done);
      const part = end ? shown / end : 0;
      lamps.forEach((l, i) => l.classList.toggle('lit', part >= (i + 1) / 11));
      houses.forEach((h, i) => h.classList.toggle('lit', done || part >= (i + 1) / 5));
      const here = at(shown), s = k => steps.find(v => v.kind === k), lente = s('lente'), festina = !auto && s('festina');
      put(W.lantern, here, width, !done && end > 0);
      if (done) { put(W.turtle, at(end) - 52, width, true); put(W.rabbit, at(end) - 12, width, true); }
      else {
        // exact places, nudged apart only as far as needed to stay legible
        const tx = Math.max(at(shown + (lente ? lente.add : 0)), here + 34);
        put(W.turtle, tx, width, !!lente && shown > 0, lente && '+' + nf(lente.add));
        put(W.rabbit, festina ? Math.max(at(shown + festina.add), tx + 46) : tx, width, !!festina, festina && '+' + nf(festina.add));
      }
      W.turtle.classList.toggle('can', !done && !auto); W.rabbit.classList.toggle('can', !done && !auto);
    }
    root.addEventListener('resize', () => { if (last) update(last); });
    return { update };
  }

  root.FLScene = { flakePath, createScene };
})(window);
