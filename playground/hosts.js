// Festina Lente playground — four invented websites around the same component. Original synthetic content, drawn locally.
(function (root) {
  'use strict';
  const D = root.FLDemoData;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const mix = (i, k) => { let h = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

  const L = {
    en: {
      book: ['Letters from the Long Garden', 'An invented book, one leaf at a time'], gallery: ['Lumen & Vale', 'Quiet landscapes'], archive: ['Archive of the Lower Valley', 'Chronicle', 'Margin notes'], workshop: ['The Slow Oven', 'Made this winter'],
      a: ['This morning the garden was silent', 'The gate had been left open', 'Rain fell on the glasshouse all night', 'Somebody had swept the long path', 'The old pear tree leaned a little more', 'A letter arrived without a stamp', 'The lamp in the kitchen burned late'],
      b: ['and nobody asked why.', 'so we sat down and waited.', 'as if the season had changed its mind.', 'and the dog slept through it.', 'while the kettle sang.'],
      c: ['By noon it no longer mattered.', 'I wrote it down so as not to forget.', 'Some things take the whole day.', 'We walked home the longer way.', 'The rest can wait until tomorrow.', 'You would have liked it.'],
      land: ['Early field', 'Far ridge', 'Still water', 'Late light', 'First snow', 'Open valley'], taste: ['Honey', 'Walnut', 'Plum', 'Poppy seed', 'Lemon', 'Cinnamon', 'Chestnut'], form: ['crescent', 'star', 'layer cake', 'biscuit', 'roll']
    },
    hu: {
      book: ['Levelek a Hosszúkertből', 'Kitalált könyv, laponként'], gallery: ['Lumen & Vale', 'Csendes tájak'], archive: ['Az Alsóvölgy archívuma', 'Krónika', 'Széljegyzetek'], workshop: ['A Lassú Kemence', 'Ezen a télen készült'],
      a: ['Ma reggel csend volt a kertben', 'Nyitva maradt a kapu', 'Egész éjjel esett az üvegházra', 'Valaki felsöpörte a hosszú ösvényt', 'Az öreg körtefa kicsit jobban megdőlt', 'Bélyeg nélküli levél érkezett', 'Sokáig égett a lámpa a konyhában'],
      b: ['és senki sem kérdezte, miért.', 'így hát leültünk és vártunk.', 'mintha az évszak meggondolta volna magát.', 'és a kutya átaludta az egészet.', 'miközben dudorászott a teáskanna.'],
      c: ['Délre már nem számított.', 'Leírtam, hogy el ne felejtsem.', 'Van, amihez egy egész nap kell.', 'A hosszabb úton mentünk haza.', 'A többi ráér holnap.', 'Neked is tetszett volna.'],
      land: ['Hajnali mező', 'Távoli gerinc', 'Álló víz', 'Kései fény', 'Első hó', 'Nyitott völgy'], taste: ['Mézes', 'Diós', 'Szilvás', 'Mákos', 'Citromos', 'Fahéjas', 'Gesztenyés'], form: ['kifli', 'csillag', 'szelet', 'keksz', 'tekercs']
    },
    ro: {
      book: ['Scrisori din Grădina Lungă', 'O carte inventată, filă cu filă'], gallery: ['Lumen & Vale', 'Peisaje liniștite'], archive: ['Arhiva Văii de Jos', 'Cronică', 'Note marginale'], workshop: ['Cuptorul Încet', 'Făcute iarna aceasta'],
      a: ['Azi-dimineață grădina era tăcută', 'Poarta rămăsese deschisă', 'Toată noaptea a plouat peste seră', 'Cineva măturase aleea lungă', 'Bătrânul păr s-a mai aplecat puțin', 'A sosit o scrisoare fără timbru', 'Lampa din bucătărie a ars până târziu'],
      b: ['și nimeni n-a întrebat de ce.', 'așa că ne-am așezat și am așteptat.', 'de parcă anotimpul s-ar fi răzgândit.', 'iar câinele a dormit tot timpul.', 'în timp ce ceainicul fredona.'],
      c: ['Până la prânz nu mai conta.', 'Am notat, ca să nu uit.', 'Unele lucruri cer o zi întreagă.', 'Am mers acasă pe drumul mai lung.', 'Restul poate aștepta până mâine.', 'Ți-ar fi plăcut.'],
      land: ['Câmp în zori', 'Creastă îndepărtată', 'Apă liniștită', 'Lumină târzie', 'Prima ninsoare', 'Vale deschisă'], taste: ['Miere', 'Nucă', 'Prune', 'Mac', 'Lămâie', 'Scorțișoară', 'Castane'], form: ['– cornuleț', '– stea', '– prăjitură', '– biscuit', '– ruladă']
    },
    de: {
      book: ['Briefe aus dem Langen Garten', 'Ein erfundenes Buch, Blatt für Blatt'], gallery: ['Lumen & Vale', 'Stille Landschaften'], archive: ['Archiv des Unteren Tals', 'Chronik', 'Randnotizen'], workshop: ['Der langsame Ofen', 'In diesem Winter gemacht'],
      a: ['Heute Morgen war der Garten still', 'Das Tor stand offen', 'Die ganze Nacht fiel Regen auf das Glashaus', 'Jemand hatte den langen Weg gefegt', 'Der alte Birnbaum neigte sich ein wenig mehr', 'Ein Brief kam ohne Marke', 'Die Lampe in der Küche brannte lange'],
      b: ['und niemand fragte, warum.', 'also setzten wir uns und warteten.', 'als hätte die Jahreszeit es sich anders überlegt.', 'und der Hund verschlief es.', 'während der Kessel summte.'],
      c: ['Gegen Mittag war es nicht mehr wichtig.', 'Ich schrieb es auf, um es nicht zu vergessen.', 'Manches braucht den ganzen Tag.', 'Wir gingen den längeren Weg nach Hause.', 'Der Rest kann bis morgen warten.', 'Es hätte dir gefallen.'],
      land: ['Frühes Feld', 'Ferner Grat', 'Stilles Wasser', 'Spätes Licht', 'Erster Schnee', 'Offenes Tal'], taste: ['Honig', 'Walnuss', 'Pflaumen', 'Mohn', 'Zitronen', 'Zimt', 'Maronen'], form: ['-Kipferl', '-Stern', '-Schnitte', '-Keks', '-Rolle']
    }
  };
  const words = lang => L[lang] || L.en;

  function landscape(i) {
    const h = Math.round(mix(i, 1) * 360), sun = 14 + mix(i, 2) * 72, night = mix(i, 3) < .25;
    const ridge = (base, amp, k) => { let d = 'M0 75'; for (let x = 0; x <= 100; x += 5) d += 'L' + x + ' ' + (base - amp * Math.sin(x / (9 + 9 * mix(i, k)) + 6 * mix(i, k + 1)) - amp * .4 * Math.sin(x / 5 + k)).toFixed(1); return d + 'L100 75z'; };
    const c = (s, l) => 'hsl(' + h + ' ' + s + '% ' + (night ? l * .55 : l).toFixed(0) + '%)';
    return '<svg viewBox="0 22 100 50" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h100v75H0z" fill="' + c(38, 84) + '"/><circle cx="' + sun.toFixed(0) + '" cy="' + (31 + mix(i, 4) * 8).toFixed(0) + '" r="6" fill="#fff4d6"/><path d="' + ridge(44, 7, 5) + '" fill="' + c(26, 66) + '"/><path d="' + ridge(54, 5, 8) + '" fill="' + c(28, 48) + '"/><path d="' + ridge(65, 4, 11) + '" fill="' + c(32, 30) + '"/></svg>';
  }
  const sweet = i => { const h = Math.round(18 + mix(i, 1) * 30), k = i % 5, c = 'hsl(' + h + ' 60% 62%)', dark = 'hsl(' + h + ' 45% 38%)';
    const body = ['<path d="M14 40Q24 14 40 14T66 40Q54 30 40 30T14 40z" fill="' + c + '"/>', '<path d="M40 8l7 13 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" fill="' + c + '"/>', '<path d="M16 18h48v26H16z" fill="' + c + '"/><path d="M16 26h48M16 35h48" stroke="' + dark + '" stroke-width="3"/>', '<circle cx="40" cy="29" r="18" fill="' + c + '"/><path d="M33 24h1M45 22h1M39 32h1M48 33h1M32 35h1" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>', '<circle cx="40" cy="29" r="18" fill="' + c + '"/><path d="M40 29q4-4 6 1t-7 7-11-9 13-13" fill="none" stroke="' + dark + '" stroke-width="3"/>'][k];
    return '<svg viewBox="0 0 80 54" aria-hidden="true"><ellipse cx="40" cy="48" rx="30" ry="4" fill="currentColor" opacity=".15"/>' + body + '</svg>'; };

  // item(kind, i, lang) → <li>
  const ITEMS = {
    book(i, w) { const li = el('li'), p = el('p'); p.textContent = w.a[i % 7] + ', ' + w.b[(i + Math.floor(i / 7)) % 5] + ' ' + w.c[(i + Math.floor(i / 35)) % 6]; li.append(p); return li; },
    gallery(i, w) { const li = el('li'); li.innerHTML = landscape(i); li.append(el('span', '', w.land[i % 6] + ' ' + (i + 1))); return li; },
    chronicle(i, w, lang) { const d = D.chronicle(i, lang), li = el('li'); li.append(el('b', '', d.year), el('i', '', d.place), el('span', '', d.text)); return li; },
    notes(i, w, lang) { const d = D.note(i, lang), li = el('li'); li.append(el('b', '', i + 1), el('span', '', d.text)); return li; },
    workshop(i, w) { const li = el('li'); li.innerHTML = sweet(i); const f = w.form[i % 5]; li.append(el('span', '', w.taste[(i + Math.floor(i / 5)) % 7] + (f[0] === '-' ? '' : ' ') + f)); return li; }
  };
  const LISTS = { gallery: ['gallery'], book: ['book'], archive: ['chronicle', 'notes'], workshop: ['workshop'] };

  // builds the page around the lists; returns [{ el, list, kind }]
  function build(env, frame, lang) {
    const w = words(lang), page = el('div', 'env env-' + env), head = el('div', 'env-head'), out = [];
    head.append(el('p', 'env-title', w[env][0])); if (env !== 'archive') head.append(el('p', 'env-sub', w[env][1]));
    const body = el('div', 'env-body');
    LISTS[env].forEach((kind, n) => {
      const box = el('div', 'env-list'), list = el('ol', 'items items-' + kind);
      list.dataset.flItems = ''; if (env === 'archive') box.append(el('p', 'env-sub', w.archive[n + 1]));
      box.append(list); body.append(box); out.push({ el: box, list, kind });
    });
    page.append(head, body); frame.replaceChildren(page);
    return out;
  }
  root.FLHosts = { names: Object.keys(LISTS), build, item: (kind, i, lang) => ITEMS[kind](i, words(lang), lang) };
})(window);
