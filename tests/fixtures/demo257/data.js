// Festina Lente demo — synthetic, fictional content generated locally. Nothing here is a historical fact.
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
  // fictional place names (invented for this demo)
  const PLACES = ['Valea Lină', 'Lindenfeld', 'Csendesvölgy', 'Stillbrook', 'Moara Veche', 'Fenyvespatak', 'Kleinwald',
    'Podul Verde', 'Mézeskút', 'Sonnhalde', 'Elderbridge', 'Tihaláz', 'Lunca Mică', 'Ruhebach'];
  const CHRONICLE = {
    en: ['The old bridge was repaired before the spring floods.', 'A travelling clockmaker arrived and stayed for the winter.',
      'The first market was held; it rained all day.', 'The bells were recast by a craftsman from the valley.',
      'Children planted a row of lime trees along the road.', 'The mill turned again after a dry summer.',
      'A small library opened in the schoolhouse.', 'The river froze so hard that carts crossed it.'],
    hu: ['A régi hidat a tavaszi árvíz előtt megjavították.', 'Egy vándor órásmester érkezett, és ott töltötte a telet.',
      'Megtartották az első vásárt; egész nap esett.', 'A harangokat egy völgybeli mester öntötte újra.',
      'A gyerekek hársfasort ültettek az út mentén.', 'Egy száraz nyár után újra forogni kezdett a malom.',
      'Kis könyvtár nyílt az iskolaházban.', 'A folyó olyan keményre fagyott, hogy szekerek keltek át rajta.'],
    ro: ['Podul vechi a fost reparat înainte de viiturile de primăvară.', 'Un ceasornicar călător a sosit și a rămas peste iarnă.',
      'S-a ținut primul târg; a plouat toată ziua.', 'Clopotele au fost turnate din nou de un meșter din vale.',
      'Copiii au plantat un șir de tei de-a lungul drumului.', 'Moara s-a învârtit din nou după o vară secetoasă.',
      'S-a deschis o mică bibliotecă în școală.', 'Râul a înghețat atât de tare încât l-au traversat cu căruțele.'],
    de: ['Die alte Brücke wurde vor dem Frühjahrshochwasser repariert.', 'Ein wandernder Uhrmacher kam und blieb über den Winter.',
      'Der erste Markt fand statt; es regnete den ganzen Tag.', 'Die Glocken wurden von einem Meister aus dem Tal neu gegossen.',
      'Kinder pflanzten eine Reihe Linden entlang der Straße.', 'Nach einem trockenen Sommer drehte sich die Mühle wieder.',
      'Im Schulhaus wurde eine kleine Bibliothek eröffnet.', 'Der Fluss fror so fest, dass Wagen ihn überquerten.']
  };
  const NOTES = {
    en: ['Read one page, then look out of the window.', 'Water the plants before the coffee.', 'Write the letter today, send it tomorrow.',
      'Walk the long way home once a week.', 'Leave one evening without a screen.', 'Bake bread slowly; the dough knows the time.',
      'Mend one thing instead of buying it.'],
    hu: ['Olvass el egy oldalt, aztán nézz ki az ablakon.', 'Előbb öntözd meg a növényeket, aztán jöhet a kávé.', 'Ma írd meg a levelet, holnap küldd el.',
      'Hetente egyszer menj haza a hosszabb úton.', 'Hagyj egy estét képernyő nélkül.', 'Lassan süsd a kenyeret; a tészta tudja az időt.',
      'Javíts meg egy dolgot ahelyett, hogy újat vennél.'],
    ro: ['Citește o pagină, apoi privește pe fereastră.', 'Udă florile înainte de cafea.', 'Scrie scrisoarea azi, trimite-o mâine.',
      'Mergi spre casă pe drumul lung o dată pe săptămână.', 'Lasă o seară fără ecran.', 'Coace pâinea încet; aluatul știe timpul.',
      'Repară un lucru în loc să cumperi altul.'],
    de: ['Lies eine Seite und schau dann aus dem Fenster.', 'Gieß die Pflanzen vor dem Kaffee.', 'Schreib den Brief heute, schick ihn morgen.',
      'Geh einmal pro Woche den langen Weg nach Hause.', 'Lass einen Abend ohne Bildschirm.', 'Back das Brot langsam; der Teig kennt die Zeit.',
      'Repariere eine Sache, statt sie neu zu kaufen.']
  };
  const STUDY = { en: 'Study', hu: 'Tanulmány', ro: 'Studiu', de: 'Studie' };
  const NOTE = { en: 'Note', hu: 'Jegyzet', ro: 'Notă', de: 'Notiz' };

  const data = {
    totals: { chronicle: 257, notes: 113, sketches: 72 },
    chronicle(i, lang) {
      const r = rng(1000 + i), L = CHRONICLE[lang] || CHRONICLE.en;
      return { id: 'c' + i, index: i, year: 1201 + i * 3 + Math.floor(r() * 3), place: PLACES[Math.floor(r() * PLACES.length)], text: L[Math.floor(r() * L.length)] };
    },
    note(i, lang) {
      const r = rng(5000 + i), L = NOTES[lang] || NOTES.en;
      return { id: 'n' + i, index: i, title: (NOTE[lang] || NOTE.en) + ' ' + (i + 1), text: L[Math.floor(r() * L.length)], week: 1 + (i % 52) };
    },
    sketch(i, lang) {
      const r = rng(9000 + i);
      const shapes = [];
      const n = 3 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) shapes.push({ x: Math.round(r() * 100), y: Math.round(r() * 75), r: Math.round(8 + r() * 26), h: Math.round(r() * 360), o: +(0.35 + r() * 0.5).toFixed(2) });
      return { id: 's' + i, index: i, title: (STUDY[lang] || STUDY.en) + ' ' + (i + 1), hue: Math.round(r() * 360), shapes };
    }
  };
  root.FLDemoData = data;
})(typeof globalThis !== 'undefined' ? globalThis : this);
