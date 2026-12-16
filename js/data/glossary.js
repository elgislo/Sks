// ============================================================================
// 1. CLEAR, TEXTBOOK-ACCURATE CLINICAL (?) GLOSSARY
//    Byggt á: Essential Concepts of Occupation for Occupational Therapy
//    (Christiansen & Haertl, bls. 108–114 & 123–125)
// ============================================================================
const GLOSSARY = {
  moho: {
    tag: 'KJARNALÍKAN Í IÐJUÞJÁLFUN • BLS. 111–114',
    title: 'MOHO – Líkan um iðju mannsins',
    text: 'MOHO (Model of Human Occupation, Kielhofner / Taylor) skoðar manneskjuna sem opið kerfi þar sem 4 þættir móta daglega iðjuþátttöku: Vilji (Volition), Vanamynstur (Habituation), Framkvæmdageta (Performance Capacity) og Umhverfi (Environment).',
    bullets: [
      'Kielhofner lagði sérstaka áherslu á að MOHO sé notað <strong>saman við tæki utan MOHO</strong> (t.d. CMOP-E / COPM) eftir þörfum skjólstæðings (bls. 113).'
    ],
    game: '<strong>Í leiknum:</strong> Við notum <strong>MOHOST</strong> (6-sviða skimunartækið ofan á MOHO) og <strong>MOHO Áhugalistann</strong> til að meta stöðu og fylgjast með bata.'
  },
  mohost: {
    tag: 'MOHO SKIMUNARTÆKI • 6 SVIÐ (FAIR) • BLS. 124–125',
    title: 'MOHOST – Model of Human Occupation Screening Tool',
    text: 'MOHOST (Parkinson et al., 2006) skimar 6 svið út frá tilvísun, viðtali og áhorfi á FAIR-kvarðanum til að kortleggja styrkleika, hindranir og réttlæta þjónustu:',
    bullets: [
      '<strong>R (Restricts / Hamlar):</strong> Kemur verulega í veg fyrir þátttöku.',
      '<strong>I (Inhibits / Hindrar):</strong> Krefst mikillar fyrirhafnar.',
      '<strong>A (Allows / Leyfir):</strong> Styður daglega þátttöku.',
      '<strong>F (Facilitates / Auðveldar):</strong> Styrkleiki (+6 stigabónus á borðinu!).'
    ],
    game: '<strong>Í leiknum (Útskrift):</strong> Öll 6 MOHOST-sviðin þurfa að ná <strong>A eða F</strong> með minnst <strong>2 í F</strong>! Hvert svið getur hækkað um hámark <strong>1 þrep á dag</strong> (Skref fyrir skref!).'
  },
  cmope: {
    tag: 'KJARNALÍKAN • CMOP-E • BLS. 108–109',
    title: 'CMOP-E – Kanadíska líkanið um iðjuframkvæmd og þátttöku',
    text: 'CMOP-E (Townsend & Polatajko, 2007) setur ✨ Andlega vídd (Spirituality) í kjarna Manneskjunnar, skoðar 4 lög Umhverfis (efnislegt, félagslegt, stofnana- og menningarlegt) og Iðju (Sjálfsumönnun, Framleiðni, Tómstundir).',
    bullets: [
      '<strong>Þátttaka (Engagement) nær lengra en Framkvæmd (Performance):</strong> Virk, merkingarbær þátttaka skiptir máli jafnvel þegar full framkvæmd næst ekki (bls. 108).',
      '<strong>Efling (Enablement) &amp; Therapeutic Use of Self:</strong> Iðjuþjálfinn beitir hlustun, aðlögun, málsvörn, fræðslu og samstarfi til að efla iðju.',
      '<strong>COPM</strong> er kjarnamatstækið í CMOP-E!'
    ],
    game: '<strong>Í leiknum:</strong> Hver dagsáskorun og bjargráð hefur CMOP-E áherslu (🧠 Manneskja / 🏠 Umhverfi / 🛠️ Iðja), dagslok meta bæði Framkvæmd og Þátttöku, og í Eflingartíma beitirðu eflingarfærni!'
  },
  copm: {
    tag: 'KJARNAMATSTÆKI CMOP-E • 1–10 • BLS. 108 & 123–124',
    title: 'COPM – Canadian Occupational Performance Measure',
    text: 'COPM (Law et al., 1990/2014) er kjarnamatstæki CMOP-E. Í hálfstaðlaðu viðtali forgangsraðar skjólstæðingur daglegum iðjum (Sjálfsumönnun, Framleiðni, Tómstundir) með því að meta Mikilvægi (1–10), og metur síðan Framkvæmd (1–10) og Ánægju (1–10).',
    bullets: [
      '<strong>5 skref COPM:</strong> Vandamálagreining → Upphafsmat → Íhlutun → Endurmat → Útreikningur breytinga.',
      '<strong>+2,0 stiga bati</strong> á Framkvæmd og Ánægju telst klínískt marktækur árangur.'
    ],
    game: '<strong>Í leiknum:</strong> COPM Markmiðsspilin eru með sýnilega <strong>þróunarstiku</strong> sem þróar þau sjálfkrafa (Stig I → II → III) og byggja ⚖️ Iðjujafnvægi þvert á sviðin þrjú!'
  },
  enablement: {
    tag: 'CMOP-E • EFLINGARFÆRNI • BLS. 108',
    title: 'Efling & Eflingarfærni (Enablement Skills)',
    text: 'Í CMOP-E (McColl et al., 2015) er kjarnahlutverk iðjuþjálfans að efla iðju með sérhæfðri færni:',
    bullets: [
      '<strong>🛠️ Aðlaga (Adapting):</strong> Breyta umhverfi, verkfærum eða kröfum iðju.',
      '<strong>📢 Málsvörn (Advocating):</strong> Tala máli skjólstæðings gagnvart vinnuveitanda eða stofnun.',
      '<strong>🧭 Fræða &amp; Þjálfa (Educating / Coaching):</strong> Endurramma hindranir og kenna aðferðir.',
      '<strong>🤝 Samstarf (Collaborating):</strong> Jafningjasamband — ákvarðanir teknar með skjólstæðingi.'
    ],
    game: '<strong>Í leiknum:</strong> Í Eflingartímanum sérðu viðvörun um morgundaginn, stingur upp á 2 eflingarleiðum og skjólstæðingurinn velur 1!'
  },
  interests: {
    tag: 'MOHO MATSTÆKI • BLS. 105 & 131',
    title: 'MOHO Áhugalisti (Interest Checklist)',
    text: 'Modified Interest Checklist (Kielhofner & Neville) kortleggur hversdagsleg áhugamál í 5 flokkum (Handverk, Hreyfing & útivera, Félagslegt, Listir & menning, Róleg hugðarefni) auk félagsþarfar.',
    game: '<strong>Í leiknum:</strong> Rétt greining á 2 áhugamálum + Einveru/Hópi setur rétt áhugaspil í stokkinn — rangt mat veldur kvörtunum og auka álagi!'
  },
  vol:  { tag:'MOHOST 1/6', title:'🔥 Hvatning til iðju (Motivation)', text:'Vilji, áhugi, gildi og trú manneskjunnar á eigin áhrifamátt (Personal Causation).', game:'<strong>Í leiknum:</strong> Hækkar hratt í Flæði (50–99%), við Markmiðsspil og Kjarnaverkefni.' },
  pat:  { tag:'MOHOST 2/6', title:'🔄 Iðjumynstur (Pattern of Occupation)', text:'Daglegar venjur, rútína, hvíldartaktur og lífshlutverk sem halda deginum saman.', game:'<strong>Í leiknum:</strong> Rútínu-, pásu- og jafnvægisspil lyfta Mynstri.' },
  comm: { tag:'MOHOST 3/6', title:'💬 Samskiptafærni (Communication & Interaction)', text:'Hvernig manneskjan tjáir þarfir sínar, setur mörk, á samskipti og vinnur með öðrum.', game:'<strong>Í leiknum:</strong> Samskiptaspil, 1-á-1 spjall og Málsvörn efla Samskiptafærni.' },
  proc: { tag:'MOHOST 4/6', title:'🧩 Úrvinnslufærni (Process Skills)', text:'Einbeiting, skipulag, skrefaskipting, lausnaleit og að halda þræðinum í verkefnum.', game:'<strong>Í leiknum:</strong> Skipulags-, greiningar- og verkferlaspil efla Úrvinnslufærni.' },
  mot:  { tag:'MOHOST 5/6', title:'💪 Hreyfifærni (Motor Skills)', text:'Líkamleg geta, liðleiki, styrkur, þrek og að framkvæma hreyfingar innan sársaukamarka.', game:'<strong>Í leiknum:</strong> Mjúk liðkun, vistvæn beiting og hreyfispil lyfta Hreyfifærni án ofálags.' },
  env:  { tag:'MOHOST 6/6', title:'🏠 Umhverfi (Environment)', text:'Efnislegt rými, verkfæri, félagslegur stuðningur, stofnanareglur og menningarleg viðmið.', game:'<strong>Í leiknum:</strong> Umhverfisaðlaganir, bjargráð og Málsvörn lyfta Umhverfi.' },
  einkenniskort: {
    tag: 'LEIKJAKERFI • STYRKLEIKAR',
    title: 'Staðfest einkenni (MOHOST & Áhugi)',
    text: 'Þrjú kort efst sýna staðfest áhugamál, helsta MOHOST-styrkleika og félagsþörf skjólstæðingsins þegar þú greinir þau rétt.',
    game: '<strong>Í leiknum:</strong> Gefa aukakraft á spil sem passa! Bakslag læsir einu korti þar til þú lagar traustið.'
  },
  jrc: {
    tag: 'LYKILHUGTAK Í IÐJUÞJÁLFUN • AYRES & CSIKSZENTMIHALYI',
    title: 'Just-Right Challenge (Passlega krefjandi áskorun)',
    text: 'Í iðjuþjálfun er kjarninn að stilla kröfur verkefnis rétt við getu manneskjunnar — ekki of létt (stöðnun) og ekki of þungt (ofálag og bakslag). Hugmyndin á rætur sínar í hugtakinu „Just-Right Challenge“ (A. Jean Ayres, 1972/1979) og flæðiskenningu Mihaly Csikszentmihalyi (1990) um jafnvægi milli færni og áskorunar (sjá einnig Christiansen & Haertl, 2023, um stigbreytingu iðju).',
    bullets: [
      '<strong>0–49% (Rólegt):</strong> Öruggt svæði, en hægari færniþróun.',
      '<strong>50–84% (Passlega krefjandi flæði):</strong> Gullni millivegurinn — færni, trú á eigin getu og markmið þróast tvöfalt hraðar.',
      '<strong>85–99% (Hættusvæði):</strong> Enn í miklum vexti, en við mörk ofálags.',
      '<strong>100% (Bakslag):</strong> Ofálag — dagurinn rofnar, traust minnkar og efi bætist við.'
    ],
    game: '<strong>Í leiknum:</strong> Púslaðu saman léttari og krefjandi verkefnum til að halda skjólstæðingnum á gullna milliveginum (50–99%) án þess að fara yfir mörkin.'
  },
  engagement: {
    tag: 'CMOP-E • TOWNSEND & POLATAJKO (2007) • BLS. 108',
    title: 'Þátttaka — Hvað þýðir „Flæði 0/2 · Merking 0/2“?',
    text: 'Í CMOP-E nær þátttaka (Occupational Engagement) lengra en full framkvæmd (Townsend & Polatajko, 2007; Christiansen & Haertl, 2023, bls. 108). Þó hindrun dagsins falli ekki alveg í 0 tryggir þú samt dýrmæta Þátttöku án bakslags með því að fylla ANNAN HVORN teljarann hér efst:',
    bullets: [
      '<strong>Flæði (0/2):</strong> Hversu margar lotur dagsins náðu inn í <strong>Just-Right Flæði (50–99% álag)</strong>. Að ná 2 lotum í flæði tryggir Þátttöku!',
      '<strong>Merking (0/2 á degi 1–2, 0/3 á degi 3–7):</strong> Hversu mörg <strong>merkingarbær spil</strong> þú hefur spilað í dag — þ.e. <strong>COPM-markmiðsspil</strong>, <strong>Kjarnaverkefni</strong>, <strong>aðlöguð spil</strong> úr Eflingartíma, eða notuð <strong>Bjargráð</strong>.'
    ],
    game: '<strong>Í leiknum:</strong> Um leið og annar hvor teljarinn fyllist (án 100% bakslags) birtist <strong>✓ Þátttaka tryggð</strong> — þá færðu CMOP-E Þátttöku-uppgjör í stað stöðnunar þó dagurinn klárist ekki.'
  },
  grading: {
    tag: 'IÐJUÞJÁLFUN • STIGBREYTING & JAFNVÆGI • BLS. 49–55',
    title: 'Samsetning dagsins (Activity Grading & Pacing)',
    text: 'Iðjuþjálfar nota stigbreytingu (grading) og orkustjórnun (pacing) til að brjóta daginn upp í viðráðanleg skref — undirbúa rými og líkama, takast á við aðalverkefnið og tryggja hvíld áður en orkan þrýtur (Christiansen & Haertl, 2023, bls. 49–55).',
    bullets: [
      '<strong>Undirbúningur + Aðalverk + Ró (Dagskeðja):</strong> Sterkasta samsetningin — skilar mestum árangri og dregur úr álagi.',
      '<strong>Undirbúningur + Aðalverk / Aðalverk + Ró:</strong> Stöðugar blöndur sem auka árangur og milda álag.',
      '<strong>Tvö Aðalverk saman (Áhlaup):</strong> Skilar miklu afli en eykur álag hratt — gættu að mörkunum!'
    ],
    game: '<strong>Í leiknum:</strong> Með því að raða 2–3 spilum sem styðja hvert annað í raufarnar færðu sterkari framvindu og betri stjórn á álaginu.'
  },
  coping: {
    tag: 'CMOP-E • EFLING & SJÁLFSTJÓRN • MCCOLL ET AL. (2015)',
    title: 'Bjargráð (Coping & Self-Management)',
    text: 'Bjargráð eru hagnýtar aðferðir sem skjólstæðingurinn tileinkar sér til að takast á við áreiti, þreytu eða hindranir í daglegu lífi (Townsend & Polatajko, 2007; McColl et al., 2015).',
    bullets: [
      'Hvert bjargráð má nota <strong>einu sinni á dag</strong> á spilaborðinu.',
      'Ef bjargráð passar við <strong>CMOP-E áherslu dagsins</strong> (Manneskja / Umhverfi / Iðja) mildar það eða þaggar hindrun dagsins.'
    ],
    game: '<strong>Í leiknum:</strong> Þú opnar ný bjargráð í samtölum við skjólstæðinginn í dagslok.'
  },
  trust: {
    tag: 'CMOP-E • THERAPEUTIC USE OF SELF',
    title: 'Traust & Meðferðarleg notkun á sjálfinu',
    text: 'Í CMOP-E (bls. 108–109) er iðjuþjálfinn sjálfur lykilverkfæri meðferðarinnar — hlustun, hlýja, heiðarleiki og jafningjasamband byggja Traust.',
    game: '<strong>Í leiknum:</strong> Harkaleg svör lækka Traust og skapa hindrunina <strong>Efi</strong>. Góð hlustun auðveldar Málsvörn og opnar Andlega vídd / Kjarnaverkefnið!'
  }
};

function openHelp(key) {
  const g = GLOSSARY[key] || GLOSSARY.mohost;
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
function closeHelp() {
  document.getElementById('help-pop').classList.add('hidden');
  SFX.tap();
}
