// PROVERBIA — proverbs from four printed collections, each only in its own language (not part of the component).
// One row: entry | printed page | page of the scan | themes | text (" / " = new line) | variant printed under the same entry.
// An entry number after "~" is cut off in the scan and was counted from its neighbours. Record and checks: content/proverbia-provenance.json
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.FLProverbia = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const COLLECTIONS = {
    hu: { by: 'Erdélyi János', title: 'Magyar közmondások könyve', edition: 'Pest, 1851', year: 1851, item: 'magyarkzmondsok00erdgoog' },
    ro: { by: 'Iuliu A. Zanne', title: 'Proverbele Românilor', edition: 'edițiune populară, Socec, București, 1907', year: 1907, item: 'proverbeleromni00zanngoog' },
    en: { by: 'John Ray', title: 'A Collection of English Proverbs', edition: 'second edition, Cambridge, 1678', year: 1678, item: 'rayenglishproverbs2ed' },
    de: { by: 'Karl Friedrich Wilhelm Wander', title: 'Deutsches Sprichwörter-Lexikon', edition: 'Band 2, F. A. Brockhaus, Leipzig, 1870', year: 1870, item: 'deutschessprich00sprigoog' }
  };
  const THEMES = { W: 'work', L: 'learning', F: 'family', N: 'nature', T: 'travel', C: 'community', R: 'relationships', E: 'wisdom' };
  const ROWS = {
    hu: `4874|257|267|TE|Lassan siess, tovább érsz.|Lassan járj, tovább jutsz.
235|12|22|WE|Ki jókor kel, aranyat lel.
231|12|22|E|Nem mind arany, a mi fénylik.
234|12|22|WE|Az aranyból sem lesz gyürü ha meg nem verik.
650|32|42|R|Ki mást becsül, magát becsüli meg.
654|32|42|E|Azt becsüld, a mi van.
659|32|42|CE|A becsület a keresőt kerüli, a kerülőt keresi.
612|30|40|R|Te is jó katona, én is jó katona, ne bántsuk egymást.
1009|47|57|WE|Nem kell a jó bornak czégér.
1018|47|57|E|Borban lakik az igazság.
1387|65|75|LE|Uj cserépbe avult szag tartós szokott lenni.
1390|65|75|N|Magrul kel a cserfa is.
2314|116|126|E|Ha sokat akarsz enni, keveset egyél.
2304|116|126|E|Elég hamar eszik, ki jóllakik.
2653|135|145|C|Mennyi fej, annyi ész.
2655|135|145|RE|Hallgass nyelvem, nem fáj fejem.
2654|135|145|C|Mondj igazat, betörik a fejed.
2658|135|145|C|Nem lehet minden fejet egy kalap alá vonni.
2868|148|158|E|Fösvény többet költ.
2871|148|158|E|Fösvénynek a mie van sincs.
3150|165|175|T|Ki gyalog jár, lova mindig készen.
3158|165|175|W|Kinek gyapju kell, utána jár.
3154|165|175|R|Száz gyanu közt kilenczven kilencz helytelen.
3162|165|175|E|Szükség idején a gyáva is megbátorodik.
3164|165|175|N|Ne bolygasd a régi gyepüt, kigyó jön belőle.
3329|174|184|R|Sokat hallj, de keveset szólj.
3334|174|184|WE|Halkkal jobb cselekedni, hogysem mint hirtelenséggel.
3335|174|184|WE|Sok kicsinből halom nő.
3336|174|184|W|Elég hamar, ha elég jól.
3337|174|184|E|Hamar hamvas, késő kedves.
3327|174|184|WN|Háló előtt halász nem fogja csukáját.
3339|175|185|W|A hamarban egy betüje sincs a jónak.
3341|175|185|E|Két hamar nem jó: hamar inni és hamar itélni.
3343|175|185|R|Hamar szól, hamar bán.
3344|175|185|W|Hamar lett, roszul lett.
3345|175|185|TW|Hamar fekszik, hamar kél, / Hamar indul, hamar ér.
3346|175|185|T|Hamar járó, hamar fáradó.
3350|175|185|W|Hamar munka, késő haszon.
3392|177|187|W|Azért tart harapófogót a kovács, hogy meg ne süsse kezét.
3393|177|187|NE|Nem zörög a haraszt ha szél nem fu.
3396|177|187|E|Egy harcz nem győzelem.
3401|177|187|FC|Harmad napra mind a hal mind a vendég büdös.
3623|190|200|C|Drága kincs a jó hir, valaki azzal bir.
3625|190|200|C|Rosz hir szárnyon jár, a jó alig kullog.
3634|190|200|E|Többet hiszünk a szemnek mint a fülnek.
3632|190|200|F|Söprött szeméttel nem jó a hirt is kihordani a házból.
3742|196|206|E|Az idő jár, senkit nem vár.
3745|196|206|E|Az idő mindent kiderít.
3747|196|206|L|Egyik idő a másiknak mestere.
3749|196|206|C|Más idők, más erkölcsök.
3751|196|206|E|Mindennek van ideje.
3752|196|206|E|A vas is megvásik idővel.
3757|197|207|E|Legjobb orvos az idő.
3759|197|207|N|Idővel, szalmával a naszpolya is megérik.
3769|197|207|WN|Ki idején kel, harmatot szed.
3770|197|207|W|Ki idején kezdi, idején végzi.
3775|197|207|L|Ifju szokás, öreg gyakorlás.
4845|255|265|EN|A mely kuvasz egyszer általuszta a Dunát, nem fél többé a viztől.
4888|257|267|T|Sok láb nyomja addig a földet, mig utnak nevezik.
4890|257|267|R|Jobb lábbal megbotlani, mint nyelvvel.
5223|275|285|E|Jobb ma egy veréb mint holnap egy tuzok.
5225|275|285|W|Mit ma elvégezhetsz, ne halaszd holnapra.
5231|275|285|N|Alamuz macska nagyot ugrik.
5236|275|285|FN|Macska mikor szunyad, egerek tánczolnak.
5419|286|296|E|Sok mákszem mázsát nyom.
5429|286|296|E|Más a czifra más a szép.
5430|286|296|L|Más kárán tanulj.
5492|289|299|E|A ki meri, a nyeri.
5519|291|301|W|Kétszer mér, egyszer vág.
5529|291|301|R|A milyen mértékkel te mérsz, oly mértékkel kapod vissza.
5531|291|301|FE|Mértékletesség legjobb örökség.
8152|403|413|E|Ki sárga üvegen néz, mindent sárgának lát.`,
    ro: `3629|212|222|T|Cine merge încet departe ajunge.
11|1|11|E|Mai bine azi un ou / Decât mâine un bou.
4|1|11|E|Decât o mie de ani răi, mai bine unul bun.
38|3|13|W|Un ceas al dimineții plătește cât trei după prânz.
39|3|13|N|Cea mai frumoasă dimineață are seara întunecoasă.
41|3|13|T|Cine pleacă mai de dimineață, ajunge mai înainte.
48|3|13|TN|După furtună și liman.
57|4|14|N|După întunerec vine și lumină.
66|4|14|E|Nu știi ce aduce ziua de mâine.
74|4|14|N|După nor vine și senin.
76|4|14|T|Cui i-e frică de orice nor nici o călătorie face.
81|5|15|E|Toate lucrurile la vremea lor / Și la Paște ouă roșii.
82|5|15|N|Picătură lângă picătură baltă mare ne adună.
87|5|15|N|Ploaia măruntică multă vreme ține, iar cea repede, cum vine așa se duce.
92|5|15|N|Până nu vine primăvara, nu se face vară.
94|5|15|NC|Soarele încălzește și pe bun și pe rău.
98|5|15|WN|Toamna se numără bobocii.
100|5|15|W|Vara cine își câștigă / Iearna nu se încârligă.
103|6|16|W|Cei ce cântă toată vara, iearna joacă păpară.
118|6|16|N|Vremea frumoasă nu ține multă vreme.
121|6|16|NE|Cu încetul, încetul agurida se face miere.
123|6|16|LN|Pomul altuit mai bun rod ne dă.
125|6|16|C|Apa, vântu și gura lumii nu o poți oprì.
128|6|16|N|Apele mici fac râurile mari.
166|8|18|TE|Buturuga mică răstoarnă carul mare.
167|8|18|T|Calea bătută este cea mai scurtă.
169|8|18|T|Pe cale strâmbă în veci te încurci.
209|10|20|NC|La copacul fără poame nimenea nu aruncă peatră.
221|10|20|E|De nu curge, pică.
222|10|20|R|Deal cu deal se ajunge dar încă om cu om.
223|10|20|T|Cine nu sue dealul, nu coboară coastele.
230|11|21|T|Cel ce perde drumul e bucuros și de cărare.
235|11|21|N|Când seacă apa se cunoaște prețul fàntânei.
237|11|21|R|Nu turburà fântâna ce te-a îndestulat.
245|11|21|N|Cu o floare numai vară nu se face.
303|14|24|N|Pe lângă lemnul uscat arde și cel verde.
304|14|24|E|Lemnul care se îndoește e mai bun decât cel care se rupe.
406|19|29|L|Rădăcina e amară, dar roadele dulci.
411|19|29|N|Toate râurile curg în mare.
419|19|29|N|Cea mai mică scânteie aprinde focul cel mai mare.
421|19|29|W|Cine seamănă culege.
422|19|29|WN|Sămânță bună, bun rod îți dă.
426|19|29|FN|Din stejar, stejar răsare.
462|22|32|TW|Boul cu încetul departe merge; de-l silești se poticnește.
463|22|32|C|Boii uniți la pășune, / Lupul nu-i poate răpune.
478|22|32|R|Calul de dar nu se caută după dinți.
483|22|32|E|Calul de e cal, și tot se poticnește.
632|29|39|F|Când mâța nu-i acasă / Șoarecii joacă pe masă.
634|29|39|E|Mâța cu clopoței nu prinde șoareci.
809|38|48|C|Decât coada frunții mai bine fruntea cozii.
813|38|48|R|Gura îndulcește, / Gura amărăște.
1063|51|61|T|Cine aleargă (mult) se poticnește.
1067|51|61|E|Cine s'a ars cu ciorbă suflă și în iaurt.
1068|51|61|L|Ascultă cu urechile, vezi cu ochii, dar taci cu gura.
1069|51|61|R|Cine se aseamănă se adună.
1072|51|61|L|Alta e a auzì și alta e a vedeà.
1141|56|66|W|Cine mult grăiește, puțin sporește.
1143|56|66|R|Graiul dulce / Mult aduce.
1148|56|66|E|Intinde-te cât îți ajunge plapoma.
3348|196|206|W|Munca e brățară de aur.
3350|196|206|W|Cu muncă și îngăduială dinții șorecuțului taie odgonul dela corabie.
3353|196|206|W|Cum muncești, așa ți se plătește.
3357|196|206|C|Numele bun e mai scump decât aurul.
3361|196|206|R|Omenia e mai scumpă ca avuția.
3363|196|206|E|Paza bună trece primejdia rea.
3628|212|222|W|Cine la mult năzuește, nici una nu isprăvește.
3633|212|222|R|Cine nu e iertat nu știe să ierte.
3635|212|222|E|Cine nu e mulțumit cu puțin nu e vrednic de mult.
3738|218|228|FC|Fericit e acel ce poate încălzì mai mulți la soba lui.
3743|218|228|W|Graba / Strică treaba.
3744|218|228|L|Greu se cunoaște cineva pe sine.
3755|218|228|W|Lucrul bine început / E pe jumătate făcut.`,
    en: `fair-and-softly|135|150|TE|Fair and softly goes far in a day.
wind-in-the-east|45|60|N|When the wind's in the East, / It's neither good for man nor beast.
swarm-of-bees|45|60|N|A swarm of Bees in May, is worth a load of hay: / But a swarm in July, is not worth a fly.
cat-may-look|109|124|C|A cat may look on a King.
cat-is-away|109|124|F|When the cat is away, the mice play.
candles-are-out|109|124|E|When candles are out, all cats are gray.
change-of-pasture|111|126|TN|Change of pasture makes fat calves.
charity-begins|111|126|FR|Charity begins at home.
all-covet|117|132|E|All covet all lose.
good-counsell|117|132|L|Good counsell lightly never comes too late.
count-not-your-chickens|117|132|E|Count not your chickens before they be hatch't.
so-many-countreys|117|132|TC|So many countreys so many customes.
far-from-court|117|132|C|Far from Court far from care.
early-sow|130|145|WN|Early sow early mow.
early-pricks|130|145|LN|It early pricks that will be a thorn.
early-bird|130|145|W|The early bird catcheth the worm.
penny-worth-of-ease|130|145|E|A penny-worth of ease is worth a penny.
eat-your-cake|130|145|E|You can't eat your cake, and have your cake.
empty-vessels|132|147|L|Empty vessels make the greatest sound.
empty-hands|132|147|WN|Empty hands no hawks allure.
every-thing-hath-an-end|132|147|E|Every thing hath an end, and a pudding hath two.
all-is-well|132|147|E|All's well that ends well.
enough-is-as-good|132|147|E|Enough is as good as a feast.
praise-a-fair-day|135|150|N|Praise a fair day at night.
fairest-silk|135|150|E|The fairest silk is soonest stained.
hold-his-tongue|155|170|R|A man may hold his tongue in an ill time.
home-is-home|155|170|F|Home is home though it be never so homely.
honest-mans-word|155|170|R|An honest mans word is as good as his bond.
honey-tongue|155|170|R|An honey tongue a heart of gall.
honours-change|155|170|C|Honours change manners.
house-burns|159|174|F|When a mans house burns, it's not good playing at chess.
house-ridge|159|174|F|A man may love his house well, and yet not ride on the ridge.
huge-winds|159|174|N|Huge winds blow on high hills.
best-sawce|159|174|E|Hunger is the best sawce.
stone-walls|159|174|E|Hunger will break through stone walls.
hunger-in-frost|159|174|W|They must hunger in frost that will not work in heat.
many-hands|173|188|WC|Many hands make light [or quick] work.
many-sands|173|188|TN|Many sands will sink a ship.
so-many-minds|173|188|C|So many men so many minds.
forsake-not-the-market|173|188|WC|Forsake not the market for the toll.
masters-eye|173|188|W|The masters eye makes the horse fat.
empty-purse|194|209|E|That's but an empty purse that is full of other mens money.
quick-at-meat|194|209|W|Quick at meat, quick at work.
quietness|194|209|R|Next to love quietness.
small-rain|194|209|N|Small rain lays great dust.
after-rain|194|209|N|After rain comes fair weather.
rolling-stone|197|212|TN|A rolling stone gathers no moss.
rome-was-not-built|197|212|W|Rome was not built in one day.
no-rose|197|212|N|No rose without a thorn.
runs-fastest|197|212|T|He that runs fastest, gets most ground.
cannot-goe|197|212|TL|He may ill run that cannot goe.
general-rule|197|212|L|There's no general rule without some exception.
right-horse|198|213|TW|Set the saddle on the right horse.
sadness-and-gladness|198|213|E|Sadness and gladness succeed each other.
egg-shell|198|213|T|It's hard to sail o're the sea in an egg shell.
salve-for-every-sore|198|213|E|There's a salve for every sore.`,
    de: `Langsam 12|1788|908|T|Langsam kommt auch ans Ziel.
Langsam 10|1788|908|W|Langsam aber wol (sicher).
Langsam 2|1787|908|T|Besser langsam (spät) als nimmer.
Langsam 18|1788|908|E|Langsam schadet sich selbst.
Langeweile 5|1787|908|E|Langeweile macht aus der Secunde eine Stunde.
Gut (Adj.) ~205|181|113|T|Ueberall ist gut, wo wir nicht sind.
Gut (Adj.) ~218|181|113|WL|Was gut werden soll, muss klein angehen.
Gut (Adj.) ~219|181|113|W|Was gut werden will, schickt sich beizeiten.
Gut (Adj.) ~228|181|113|R|Wem es gut geht, dem fehlt's an Freunden nicht.
Gut (Adj.) 233|182|113|R|Wenn es gut geht, sind alle gute Rathgeber.
Gut (Adj.) 234|182|113|E|Wenn es gut ist, ist's genug.
Gut (Adj.) 249|182|113|W|Wer's so gut macht, als er kann, macht's gut genug.
Handwerk 96|342|193|W|Viel Handwerke verderben den Meister.
Handwerk 103|342|193|W|Wer das Handwerk gelernt hat, der soll's treiben.
Handwerk 105|342|193|W|Wer ein fremdes Handwerk treibt, giesst die Suppe in den Brotkorb.
Heute 114|638|341|E|Ist's heute nicht, so ist's morgen.
Heute 117|638|341|E|Lieber heute ein Ei, als morgen eine Henne.
Heute 120|638|341|E|Man soll sich nicht heute den Kopf einstossen, weil man morgen Zahnschmerzen haben kann!
Heute 121|638|341|E|Von heute bis morgen sind noch viel Stunden.
Heute 123|638|341|W|Was du heute thun kannst, verschiebe nicht auf morgen.
Heute 126|638|341|E|Was heut ist new, wird morgen alt.
Hochmuth 38|694|369|E|Wo Hochmut zunimpt, da nimpt Glück ab.
Hochmüthig 1|694|369|E|Hochmüthig im Glück, muthlos im Unglück.
Hoffnung 106|726|385|E|Wer nach der Hoffnung jagt, der fängt nebel.
Hoffnung 113|726|385|EN|Wo Hoffnung wohnt, da ist immer Frühling.
Jung 42|1055|546|L|Jung und weise sitzen nicht auf Einem Stuhle.
Jung 46|1055|546|F|Jung zu bleiben und alt zu werden ist das höchste Gut.
Jung 49|1055|546|F|Man ist nur einmal jung.
Jung 58|1055|546|LW|Was einer jung seet, das erndet er, wenn er alt wird.
Jung 59|1055|546|F|Was jung getollt, wird alt gezollt.
Jung 60|1055|546|L|Was jung gewohnt, ist alt gethan.
Jung 68|1055|546|L|Was man jung lernt, das bleibt.
Jung 69|1055|546|L|Was man jung nicht lernt, braucht man alt nicht zu vergessen.
Kind 949|1314|671|F|Wenn ein Kind im Schlafe lächelt, so plaudert es mit einem Engel.
Kind 970|1314|671|F|Wenn man dem Kinde den Finger gibt, so greift es nach der Hand.
Krähe ~52|1565|797|N|Eine Krähe macht keinen Winter.
Krähe ~55|1565|797|RN|Eine Krähe sitzt gern bey der andern.
Krähe ~58|1565|797|N|Eine Krähe wird keine Nachtigall.
Krähe ~75|1565|797|F|Jede Krähe hält ihre Jungen für schön.
Krähe 78|1566|797|E|Keine Krähe stirbt vom Drohen.
Krähe 82|1566|797|FC|Meine Krähe singt schöner als des Nachbars Zeisig.
Krähe 83|1566|797|NC|Mögen die Krähen krächzen, unser Weizen blüht doch.
Kutscher ~2|1737|883|TW|Der beste Kutscher kann umwerfen.
Kutscher ~3|1737|883|T|Der hat leicht Kutscher sein, der auf ebener Strasse fährt.
Kutscher 8|1738|883|TW|Könnte der Kutscher den Wagen selber ziehen, so brauchte er kein Pferd.
Kutschiren|1738|883|TL|Man muss nicht eher kutschiren, bis man auf dem Bocke sitzt.
Kutte 1|1738|883|C|Die kut macht keinen mönch.
Lampe ~1|1761|895|LC|An Einer Lampe werden tausend Lampen angezündet.
Lampe ~7|1761|895|E|Eine Lampe, die zu viel Oel bekommt, verlischt auch.
Lampe ~11|1761|895|FC|Man muss erst die eigene Lampe mit Oel versorgen, ehe man in die des Nachbars eingiesst.
Lampe ~13|1761|895|E|So lange die Lampe Oel hat, brennt sie.
Lampe 16|1762|895|E|Wenn die Lampe einmal vergeht, dann ist das Oelkaufen zu spät.
Lampe 17|1762|895|WL|Wenn die Lampe mehr scheinen soll, muss man mehr Oel zugiessen.
Lampe 18|1762|895|E|Wer die Lampe am Tage brennt, der wird nachts kein Oel haben.
Lämplein 1|1762|895|E|Ein bezahlt Lämplein leuchtet besser als eine geborgte Lampe.
Laub 2|1806|917|N|Bleibt das Laub nahe beim Stamm liegen, so folgt ein fruchtbar Jahr.
Laub 3|1806|917|N|Das Laub verfault nicht heute, wenn's heute ins Wasser fällt.
Laub 9|1806|917|N|Je mehr Laub, desto weniger Früchte.
Laub 12|1806|917|N|Neues Laub treibt das alte fort.`
  };
  const slug = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LANGS = ['hu', 'ro', 'en', 'de'], list = {};
  for (const lang of LANGS) {
    const c = COLLECTIONS[lang];
    list[lang] = ROWS[lang].split('\n').map(row => {
      const [entry, page, leaf, tags, text, variant] = row.split('|');
      return { id: lang + '-' + slug(entry), lang, entry: lang === 'en' ? '' : entry.replace('~', ''), counted: entry.includes('~'), page: Number(page), leaf: Number(leaf),
        themes: tags.split('').map(k => THEMES[k]), text: text.split(' / '), variant: variant || '', src: 'https://archive.org/details/' + c.item + '/page/n' + leaf + '/mode/1up' };
    });
  }
  const byId = new Map(LANGS.flatMap(l => list[l]).map(x => [x.id, x]));
  // One proverb for each day needs 366 of them (29 February has its own). Until a language has that many this returns null: nothing is repeated to fill a year.
  // Days are counted as in a leap year, so that 1 March is the same proverb in every year.
  const FULL = 366;
  const forDay = (lang, month, day, rows) => {
    const own = rows || list[lang] || [], d = new Date(Date.UTC(2024, month - 1, day)); if (own.length < FULL || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
    return own[Math.round((d - Date.UTC(2024, 0, 1)) / 864e5)];
  };
  return { COLLECTIONS, THEMES: Object.values(THEMES), LANGS, FULL, list, get: id => byId.get(id) || null, count: () => byId.size, forDay };
});
