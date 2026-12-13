// ============================================================================
// 1. CLEAR, BEGINNER-FRIENDLY CLINICAL (?) GLOSSARY
// ============================================================================
const GLOSSARY = {
  moho: {
    tag: 'KJARNALÍKAN Í IÐJUÞJÁLFUN',
    title: 'MOHO – Líkan um iðju mannsins',
    text: 'MOHO (Model of Human Occupation) er þekktasta fræðilíkanið í iðjuþjálfun. Það segir að manneskja sé ekki bara „bilaður líkamshluti“ — til að hjálpa fólki aftur út í daglegt líf þarf að skoða fjóra hluti saman:',
    bullets: [
      '<strong>🔥 Vilji (Volition):</strong> Hvað gefur manneskjunni tilgang og trúir hún að hún geti það?',
      '<strong>🔄 Vanamynstur (Habituation):</strong> Venjur og hlutverk (t.d. rafvirki, foreldri, vinur).',
      '<strong>⚙️ Framkvæmdageta (Performance Capacity):</strong> Líkamleg, hugræn/úrvinnslu- og samskiptageta.',
      '<strong>🏠 Umhverfi (Environment):</strong> Húsnæði, verkfæri, fólk og kröfur í kringum hana.'
    ],
    game: '<strong>Í leiknum (Útskrift):</strong> Hver MOHO-þáttur fer úr <strong>Skert → Hindrað → Stöðugt → Eflandi (+12 bónus!)</strong>. Til útskriftar þurfa allir 4 þættir að vera komnir í <strong>Stöðugt+</strong> með minnst <strong>2 í Eflandi</strong>! <em>(Í klínískri vinnu er til 6-sviða skimunartæki ofan á MOHO sem heitir MOHOST.)</em>'
  },
  mohost: {
    tag: 'KJARNALÍKAN • 4 GRUNNÞÆTTIR MOHO',
    title: 'MOHO – Staða iðjuþátttöku',
    text: 'Í MOHO skoðar iðjuþjálfinn hvernig fjórir grunnþættir (Vilji, Vanamynstur, Framkvæmdageta og Umhverfi) annaðhvort hindra eða efla daglegt líf skjólstæðingsins:',
    bullets: [
      '<strong>Skert:</strong> Þátturinn kemur verulega í veg fyrir daglega þátttöku.',
      '<strong>Hindrað:</strong> Manneskjan getur reynt en þarf mikla fyrirhöfn.',
      '<strong>Stöðugt:</strong> Styður dagleg verkefni án stöðugs bakslags.',
      '<strong>Eflandi:</strong> Styrkleiki! Styður virkilega við góðan dag (+12 stigabónus!).'
    ],
    game: '<strong>Í leiknum (Útskrift):</strong> Allir 4 MOHO-þættir þurfa að ná <strong>Stöðugt eða Eflandi</strong> og <strong>minnst 2 þættir þurfa að vera Eflandi</strong>! Litur hvers spils sýnir hvaða þátt það þjálfar: 🔥 Vilji (gulur), 🔄 Mynstur (fjólublár), ⚙️ Geta (grænn), 🏠 Umhverfi (blár).'
  },
  copm: {
    tag: 'MATSTÆKI • IÐJA SEM LOKAMARKMIÐ (1–10)',
    title: 'COPM – Forgangsmarkmið skjólstæðings',
    text: 'COPM (Canadian Occupational Performance Measure) er viðtalstæki þar sem skjólstæðingurinn forgangsraðar daglegum verkefnum (Sjálfsumönnun, Framleiðni, Tómstundir) og metur stöðuna frá 1 til 10 í bæði Framkvæmd og Ánægju.',
    bullets: [
      '<strong>Iðja sem leið vs. lokamarkmið:</strong> Almenn OCEAN/RIASEC spil eru leiðin til að byggja upp getu — COPM Markmiðsspilin eru sjálf lífsverkefnin sem skjólstæðingurinn vill ná aftur!',
      'Klínískt telst <strong>+2,0 stiga bati</strong> á 1–10 kvarðanum vera marktækur og raunverulegur árangur.'
    ],
    game: '<strong>Í leiknum:</strong> Þú velur 1 Markmiðsspil með skjólstæðingi á Degi 1 og bætir næstu markmiðum við á Degi 3 og 5. Við endurmat keyrir 1–10 kvarðinn <strong>þróun spilsins (Stig I → II → III)</strong> — og fulla 1–10 töflu má alltaf skoða í <strong>🖥️ Sjúkraskrá</strong>!'
  },
  vol: {
    tag: 'MOHO • VILJI & SJÁLFSTRAUST',
    title: 'Vilji & Trú á eigin áhrifamátt (Personal Causation)',
    text: 'Vilji snýst um innri drifkraft: hvað finnst manneskjunni skemmtilegt, hvað metur hún mikils, og trúir hún sjálf að hún geti ráðið við hlutina? Eftir slys eða kulnun brotnar þessi trú oft niður.',
    game: '<strong>Í leiknum:</strong> Hækkar hraðast þegar þú spilar Markmiðsspilum og falda Kjarnaverkefninu (gullspjaldinu) í græna Just-Right svæðinu (55–85%). Bakslag og ófagleg svör brjóta Viljann niður.'
  },
  pat: {
    tag: 'MOHO • VANAMYNSTUR',
    title: 'Mynstur – Daglegar venjur & hlutverk',
    text: 'Fólk treystir á fastar venjur (t.d. morgunrútínu, hvíld, vinnutakt) til að spara orku og halda skipulagi á deginum. Þegar lífið fer úr skorðum tapast þessar venjur oft fyrst.',
    game: '<strong>Í leiknum:</strong> Rútínu-, gátlista- og hvíldarspil lyfta Vanamynstri. Þegar Vanamynstur nær Eflandi gefa rútínuspil +12 bónus!'
  },
  mot: {
    tag: 'MOHO • FRAMKVÆMDAGETA',
    title: 'Framkvæmdageta (Performance Capacity)',
    text: 'Líkamleg, hugræn/úrvinnslu- og samskiptageta — auk þess hvernig manneskjan sjálf upplifir líkama sinn, verki, þrek og einbeitingu í daglegu lífi.',
    game: '<strong>Í leiknum:</strong> Hreyfi-, æfinga- og færnispil (t.d. teygjur, sund, göngutúrar) lyfta Framkvæmdagetu og hjálpa skjólstæðingi að þola daglegt álag án bakslags.'
  },
  env: {
    tag: 'MOHO • UMHVERFI',
    title: 'Umhverfi & Stuðningur',
    text: 'Umhverfið getur annaðhvort gert hlutina ómögulega (t.d. drasl, of háar hillur, hávaði, óþolinmóður yfirmaður) eða auðveldað þá mikið (t.d. skipulagt borð, hjálpartæki, ró).',
    game: '<strong>Í leiknum:</strong> Tiltekt og ✨ Umhverfisaðlaganir hækka Umhverfi upp í Stöðugt og Eflandi og gera spilin ódýrari og öruggari.'
  },
  ocean: {
    tag: 'STUÐNINGSLÍKAN • PERSÓNULEIKI (BIG FIVE)',
    title: 'OCEAN – 5 grunneiginleikar persónuleika',
    text: 'MOHO er grunnramminn í iðjuþjálfun — iðjuþjálfinn í þessum leik notar líka OCEAN (Big Five úr sálfræði) sem stuðningsverkfæri ofan á hann til að skilja hvernig skjólstæðingur bregst við skipulagi, félagsskap og álagi:',
    bullets: [
      '<strong>O (Openness / Víðsýni):</strong> Opið fyrir nýjum hugmyndum vs. vill halda í kunnuglegt.',
      '<strong>C (Conscientiousness / Samviskusemi):</strong> Hátt C elskar röð, skipulag og gátlista.',
      '<strong>E (Extraversion / Úthverfa):</strong> Lágt E hleður í einveru og þreytist í margmenni.',
      '<strong>A (Agreeableness / Samvinnuþýði):</strong> Hlýja, tillitssemi og löngun til að þóknast.',
      '<strong>N (Neuroticism / Næmi):</strong> Hátt N er næmara fyrir kvíða, streitu og gagnrýni.'
    ],
    game: '<strong>Í leiknum:</strong> Þú greinir <strong>alla 5 OCEAN-þættina</strong> (O, C, E, A, N) í viðtalinu. Valið þitt ræður hvaða spil fara í stokkinn — og staðfest öfgagildi (C: Hátt, E: Lágt) verða að sterkum <strong>Einkenniskortum</strong>.'
  },
  riasec: {
    tag: 'STUÐNINGSLÍKAN • ÁHUGASVIÐ (HOLLAND)',
    title: 'RIASEC – Hvers konar verkefni kveikja á fólki?',
    text: 'Iðjuþjálfinn í þessum leik notar einnig RIASEC (Holland-áhugasviðslíkanið) sem stuðningsverkfæri ofan á MOHO til að finna verkefni sem vekja raunverulegan áhuga:',
    bullets: [
      '<strong>R – Verklegt (Realistic):</strong> Vinna í höndunum, tæki, viðgerðir, útivera.',
      '<strong>I – Greinandi (Investigative):</strong> Skilja hvernig hlutir virka, rannsaka, leysa þrautir.',
      '<strong>A – Listrænt (Artistic):</strong> Sköpun, tónlist, teikning, hönnun.',
      '<strong>S – Félagslegt (Social):</strong> Hjálpa, kenna, hlúa að öðrum.',
      '<strong>E – Frumkvæði (Enterprising):</strong> Stjórna, leiða, sannfæra.',
      '<strong>C – Skipulag (Conventional):</strong> Gátlistar, kerfi, skráning.'
    ],
    game: '<strong>Í leiknum:</strong> Rétt RIASEC-greining (R/I hjá Jónasi) gefur +15 bónus á öll spil sem passa við áhugasvið hans!'
  },
  einkenniskort: {
    tag: 'LEIKJAKERFI • PERSÓNUSNIÐ',
    title: 'Einkenniskort (OCEAN & RIASEC)',
    text: 'Þessi þrjú kort efst á skjánum eru persónueinkenni og áhugasvið skjólstæðingsins. Þau byrja lokuð („? ? ?“) og opnast þegar þú hlustar á manneskjuna og greinir hana rétt í viðtalinu.',
    game: '<strong>Í leiknum:</strong> Þegar þú pikkar á spil glóa þau Einkenniskort sem munu kveikja á sér. Ef þú veldur 100% bakslagi læsist eitt kort þar til þú lagar traustið í viðtali.'
  },
  jrc: {
    tag: 'LYKILHUGTAK Í IÐJUÞJÁLFUN',
    title: 'Just-Right Challenge (Passlega krefjandi áskorun)',
    text: 'Til að manneskja nái bata og öðlist sjálfstraust má verkefni hvorki vera of létt (þá staðnar hún og missir áhugann) né of erfitt (þá fær hún verki, kvíða eða bakslag). Galdur iðjuþjálfunar er að finna gullna milliveginn.',
    bullets: [
      '<strong>0–54% (Of rólegt):</strong> Öruggt en of lítill árangur til að ná útskrift á réttum tíma.',
      '<strong>55–85% (🔥 Just-Right Flæði):</strong> Passleg áskorun — <strong>×2.0 á öll stig!</strong>',
      '<strong>100% (💥 Bakslag):</strong> Ofálag! Dagurinn brotnar, traust fellur og áfallsspil fer í stokkinn.'
    ],
    game: '<strong>Í leiknum:</strong> Notaðu hlý spil (🔥+álag) til að komast inn í 55–85% og köld spil (❄️-álag) til að halda Jónasi öruggum á línunni!'
  },
  dagsmarkmid: {
    tag: 'FRAMVINDA DAGSINS',
    title: 'Dagsmarkmið & Færibandaklukka',
    text: 'Sýnir hversu mikilli raunverulegri iðjuþátttöku og árangri þið þurfið að ná þennan dag áður en 3 lotur klárast.',
    game: '<strong>Í leiknum:</strong> Ef þú nærð markmiðinu færðu að velja 1 nýtt spil í stokkinn og hækkar COPM &amp; MOHO. Venjulegur skjólstæðingur fær <strong>7 daga</strong> á Færibandinu (sumir styttra eða lengra) til að ná útskrift.'
  },
  role: {
    tag: 'MATSTÆKI • MOHO',
    title: 'Hlutverkalistinn (Role Checklist)',
    text: 'Tæki í MOHO sem skoðar hvaða lífshlutverk (t.d. fagmaður, vinur, tónlistarmaður) voru mikilvæg í fortíðinni og hver þeirra manneskjan vill endurheimta í framtíðinni.',
    game: '<strong>Í leiknum:</strong> Í lok 1. viðtals veljið þið saman hlutverk til að endurheimta — það opnar fyrsta gullna ★ kjarnaiðjuspilið inn í stokkinn!'
  },
  osa: {
    tag: 'SJÁLFSMAT • MOHO',
    title: 'OSA (Occupational Self Assessment)',
    text: 'Sjálfsmat þar sem skjólstæðingurinn metur sjálfur hvað reynist honum erfiðast í daglegu lífi og hverju hann vill helst breyta fyrst.',
    game: '<strong>Í leiknum:</strong> Eftir seinna viðtal geturðu notað OSA til að 🔥 brenna 1 hindrunarspil (t.d. Óreiðukast eða Áfallsspil) varanlega út úr stokknum!'
  },
  adapt: {
    tag: 'IÐJUÞJÁLFUN • AÐLÖGUN & STIGBREYTING',
    title: 'Umhverfisaðlögun & Stigbreyting',
    text: 'Í stað þess að láta manneskju hætta við eitthvað sem hún elskar breytir iðjuþjálfinn aðstæðunum (t.d. lækkar vinnuborð, raðar verkfærum í axlarhæð eða skiptir verkinu í styttri lotur).',
    game: '<strong>Í leiknum:</strong> Aðlagað spil fær ljósbláan gljáa, kostar -1⚡ minna, veldur -10% minna álagi og gefur +8 aukastig varanlega!'
  },
  trust: {
    tag: 'MEÐFERÐARSAMBAND',
    title: 'Traust (Therapeutic Relationship)',
    text: 'Grunnur allrar iðjuþjálfunar. Skjólstæðingur opnar sig ekki um það sem raunverulega skiptir máli ef hann upplifir dómhörku, flýti eða að hann sé bara númer á færibandi.',
    game: '<strong>Í leiknum:</strong> Ófagleg svör og bakslög lækka Traust. Ef Traust fellur mjög lágt (eða eftir 3 bakslög) hættir skjólstæðingur í meðferð (Brottfall).'
  }
};

function openHelp(key) {
  const g = GLOSSARY[key]; if (!g) return;
  document.getElementById('help-tag').textContent = g.tag;
  document.getElementById('help-title').textContent = g.title;
  document.getElementById('help-text').textContent = g.text;
  const bEl = document.getElementById('help-bullets');
  if (g.bullets && g.bullets.length) {
    bEl.innerHTML = g.bullets.map(b => `<li>${b}</li>`).join('');
    bEl.classList.remove('hidden');
  } else {
    bEl.classList.add('hidden');
  }
  document.getElementById('help-game').innerHTML = g.game;
  document.getElementById('help-pop').classList.remove('hidden');
  SFX.tap();
}
function closeHelp() { document.getElementById('help-pop').classList.add('hidden'); SFX.tap(); }

