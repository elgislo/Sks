// ============================================================================
// 1. CLEAR, TEXTBOOK-ACCURATE CLINICAL (?) GLOSSARY
//    Byggt á: Essential Concepts of Occupation for Occupational Therapy
//    (Christiansen & Haertl, bls. 108–114 & 123–125)
// ============================================================================
const GLOSSARY = {
  moho: {
    tag: 'KJARNALÍKAN Í IÐJUÞJÁLFUN • BLS. 111–114',
    title: 'MOHO – Líkan um iðju mannsins',
    text: 'MOHO (Model of Human Occupation, Kielhofner / Taylor) skoðar manneskjuna sem opið kerfi þar sem fjórir samtengdir þættir móta daglega iðjuþátttöku:',
    bullets: [
      '<strong>Vilji (Volition):</strong> Það sem hvetur manneskjuna til iðju og ræður vali hennar — samanstendur af áhuga, gildum og trú á eigin áhrifamætti (Personal Causation).',
      '<strong>Vanamynstur (Habituation):</strong> Hvernig daglegt líf skipuleggst í sjálfvirkar venjur, rútínur og innri félagsleg hlutverk (t.d. fagmaður, foreldri, vinur).',
      '<strong>Framkvæmdageta (Performance Capacity):</strong> Hlutlæg líkamleg og hugræn geta manneskjunnar ásamt huglægri upplifun hennar á eigin líkama og færni í verki.',
      '<strong>Umhverfi (Environment):</strong> Efnislegt og félagslegt umhverfi (rými, áhöld, fólk, stuðningur og kröfur) sem annaðhvort styður við eða hamlar iðjuþátttöku.'
    ],
    game: '<strong>Í leiknum:</strong><br>• <strong>Vilji:</strong> Áhugamál ráða hvaða iðjuspil fara í stokkinn, gildi styrkja merkingarbær spil, og trú á eigin áhrifamætti ræður hvort skjólstæðingur treystir sér í krefjandi verkefni einn og sér.<br>• <strong>Vanamynstur:</strong> Hlutverk styrkja tengd spil, og iðjur sem eru stundaðar reglulega verða að venjum sem krefjast minni orku.<br>• <strong>Framkvæmdageta:</strong> Mælist í færnisviðum MOHOST og ræður hversu öflug spilin eru í framkvæmd.<br>• <strong>Umhverfi:</strong> Birtist í félagslegu umhverfi á matsblaði, umhverfishindrunum, umhverfisaðlögun og málsvörn í Eflingartíma.'
  },
  mohost: {
    tag: 'MOHO SKIMUNARTÆKI • 6 SVIÐ (FAIR) • BLS. 124–125',
    title: 'MOHOST – Model of Human Occupation Screening Tool',
    text: 'MOHOST (Parkinson et al., 2006) er skimunartæki byggt á MOHO sem metur sex svið daglegs lífs á FAIR-kvarðanum til að kortleggja styrkleika og hindranir í þátttöku:',
    bullets: [
      '<strong>R (Restricts / Hamlar):</strong> Kemur verulega í veg fyrir iðjuþátttöku.',
      '<strong>I (Inhibits / Hindrar):</strong> Hindrar eða tefur þátttöku og krefst mikillar fyrirhafnar.',
      '<strong>A (Allows / Leyfir):</strong> Nægir til að leyfa daglega iðjuþátttöku.',
      '<strong>F (Facilitates / Auðveldar):</strong> Styður virkt við og auðveldar iðjuþátttöku.'
    ],
    game: '<strong>Í leiknum:</strong> MOHOST-staða hvers sviðs ræður styrk spilanna í því sviði og vex þegar þú þjálfar það upp. Rétt mat á matsblaði afhjúpar styrk spilanna á borðinu — annars birtist hann falinn sem spurningarmerki. Útskrift krefst þess að öll sex sviðin nái A eða F (þar af minnst tvö í F).'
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
    game: '<strong>Í leiknum:</strong> Skjólstæðingurinn segir þér hvað skiptir hann máli og þið byggið saman stiga að markmiðinu; hversu hátt hann kemst ræður stigbreytingunni (Varlegt / Passlegt / Metnaðarfullt), og Traust gefur honum meira þrek í klifrið. Markmiðsspilið þróast á Stig I → II → III (fær stærri blöndubónus á Stig II &amp; III) og kveikir á COPM-endurmati á Stig III!'
  },
  enablement: {
    tag: 'CMOP-E • EFLINGARFÆRNI • BLS. 108',
    title: 'Efling & Eflingarfærni (Enablement Skills)',
    text: 'Í CMOP-E (McColl et al., 2015) er kjarnahlutverk iðjuþjálfans að efla iðju með sérhæfðri færni:',
    bullets: [
      '<strong>🛠️ Aðlaga (Adapting):</strong> Breyta umhverfi, verkfærum eða kröfum iðju.',
      '<strong>📢 Málsvörn (Advocating):</strong> Styðja skjólstæðinginn í að tala máli sínu sjálfur, t.d. undirbúa með honum hvað hann vill segja við vinnuveitanda eða stofnun.',
      '<strong>🧭 Fræða &amp; Þjálfa (Educating / Coaching):</strong> Endurramma hindranir og kenna aðferðir.',
      '<strong>🤝 Samstarf (Collaborating):</strong> Jafningjasamband — ákvarðanir teknar með skjólstæðingi.'
    ],
    game: '<strong>Í leiknum:</strong> Á kvöldin liggja <strong>fjögur vandamál</strong> dagsins á borðinu, eitt fyrir hverja leið. Tíminn dugar fyrir <strong>eitt</strong>; hin bíða. Hver leið er sinn stutti leikur: <strong>Aðlaga</strong> (finna skrefið sem tók á og breyta umhverfinu, verkinu eða aðferðinni), <strong>Fræða &amp; þjálfa</strong> (stöðva neikvæðu hugsanirnar með staðreyndum), <strong>Samstarf</strong> (vega saman álag og áhuga morgundagsins) og <strong>Málsvörn</strong> (æfa símtalið sem skjólstæðingurinn tekur sjálfur). Árangur 1–3 ræður því hvað breytist á morgun.'
  },
  interests: {
    tag: 'MOHO MATSTÆKI • BLS. 105 & 131',
    title: 'MOHO Áhugalisti (Modified Interest Checklist)',
    text: 'Modified Interest Checklist (Kielhofner & Neville) kortleggur dagleg áhugamál í 5 klassískum flokkum: Handverk & smíði, Íþróttir & líkamleg virkni, Félagsleg afþreying, Daglegar athafnir (ADL) og Menning, listir & fræðsla.',
    game: '<strong>Í leiknum:</strong> Þeir áhugaflokkar sem þú velur á matsblaðinu ákveða <strong>hvaða raunverulegu iðjuspil fara í stokkinn</strong> — rétt áhugamál virka vel en röng áhugamál skila litlu og skjólstæðingurinn lætur vita!'
  },
  personalCausation: {
    tag: 'MOHO • VILJI (PERSONAL CAUSATION) • BLS. 111–112',
    title: 'Trú á eigin áhrifamátt (Personal Causation)',
    text: 'Trú á eigin áhrifamátt er einn þriggja þátta Vilja í MOHO og lýsir því hvernig manneskja metur eigin getu og stjórn á útkomu iðju:',
    bullets: [
      '<strong>Vitund um eigin getu (Sense of Capacity):</strong> Skilningur og mat manneskjunnar á líkamlegri, hugrænni og félagslegri getu sinni.',
      '<strong>Sjálfsmat á áhrifamætti (Self-Efficacy):</strong> Trú manneskjunnar á að hún geti náð árangri og haft áhrif á útkomuna ef hún reynir.'
    ],
    game: '<strong>Í leiknum:</strong> Þegar trú á eigin áhrifamætti er lág treystir skjólstæðingurinn sér ekki í þung aðalverk einn og sér heldur þarf stuðning með undirbúningi eða ró. Árangur í flæði byggir trúna upp svo öll verkefni opnast og styrkjast, en bakslag slær hana aftur niður.'
  },
  habits: {
    tag: 'MOHO • VANAMYNSTUR (HABITUATION) • BLS. 112',
    title: 'Venjur & Hlutverk (Habituation)',
    text: 'Vanamynstur er ein af fjórum stoðum MOHO og skiptist í venjur og innri hlutverk:',
    bullets: [
      '<strong>Venjur (Habits):</strong> Regluleg, hálfsjálfvirk hegðunarmynstur og rútínur sem spara orku og skipuleggja daginn.',
      '<strong>Innri hlutverk (Internalized Roles):</strong> Félagslegar stöður og sjálfsmynd (t.d. fagmaður, foreldri, vinur) sem fylgja ákveðnar væntingar og daglegar iðjur.'
    ],
    game: '<strong>Í leiknum:</strong> Þegar sama iðjuspilið er spilað reglulega festist það sem venja og veldur minna álagi. Uppgötvað hlutverk birtist sem MOHO-kort og styrkir tengd iðjuspil.'
  },
  vol:  { tag:'MOHOST 1/6', title:'🔥 Hvatning til iðju (Motivation)', text:'Vilji, áhugi, gildi og trú manneskjunnar á eigin áhrifamátt (Personal Causation).', game:'<strong>Í leiknum:</strong> Hækkar hratt í Flæði, við merkingarbær iðjuspil, Markmiðsspil og Kjarnaverkefni.' },
  pat:  { tag:'MOHOST 2/6', title:'🔄 Iðjumynstur (Pattern of Occupation)', text:'Daglegar venjur, rútína, hvíldartaktur og lífshlutverk sem halda deginum saman.', game:'<strong>Í leiknum:</strong> Daglegar athafnir, rútínu-, pásu- og jafnvægisspil lyfta Iðjumynstri.' },
  comm: { tag:'MOHOST 3/6', title:'💬 Samskiptafærni (Communication & Interaction)', text:'Hvernig manneskjan tjáir þarfir sínar, setur mörk, á samskipti og vinnur með öðrum.', game:'<strong>Í leiknum:</strong> Félagsleg iðjuspil, 1-á-1 spjall og Málsvörn efla Samskiptafærni.' },
  proc: { tag:'MOHOST 4/6', title:'🧩 Úrvinnslufærni (Process Skills)', text:'Einbeiting, skipulag, skrefaskipting, lausnaleit og að halda þræðinum í verkefnum.', game:'<strong>Í leiknum:</strong> Lestur, rökþrautir, skipulags- og greiningariðjur efla Úrvinnslufærni.' },
  mot:  { tag:'MOHOST 5/6', title:'💪 Hreyfifærni (Motor Skills)', text:'Líkamleg geta, liðleiki, styrkur, þrek og að framkvæma hreyfingar innan sársaukamarka.', game:'<strong>Í leiknum:</strong> Göngutúrar, teygjur, sund og handverk lyfta Hreyfifærni án ofálags.' },
  env:  { tag:'MOHOST 6/6', title:'🏠 Umhverfi (Environment)', text:'Efnislegt rými, verkfæri, félagslegur stuðningur, stofnanareglur og menningarleg viðmið.', game:'<strong>Í leiknum:</strong> Skipulag rýmis, umhverfisaðlaganir, bjargráð og Málsvörn lyfta Umhverfi.' },
  einkenniskort: {
    tag: 'MOHO-KORT • VILJI & VANAMYNSTUR',
    title: 'MOHO-kort (Áhugi · Gildi · Hlutverk)',
    text: 'Þrjú MOHO-kort sýna staðfest áhugamál (Vilji), kjarnagildi (Vilji) og lykilhlutverk (Vanamynstur) skjólstæðingsins þegar þú uppgötvar þau í viðtölum og á matsblaði.',
    game: '<strong>Í leiknum:</strong> Gefa skýran bónus (kraft og/eða Traust) á iðjuspil sem tengjast áhugamálum, gildum eða hlutverki skjólstæðings! Bakslag læsir einu korti þar til traustið batnar.'
  },
  jrc: {
    tag: 'LYKILHUGTAK Í IÐJUÞJÁLFUN • AYRES & CSIKSZENTMIHALYI',
    title: 'Just-Right Challenge (Passlega krefjandi áskorun)',
    text: 'Í iðjuþjálfun er kjarninn að stilla kröfur verkefnis rétt við getu manneskjunnar — ekki of létt (stöðnun) og ekki of þungt (ofálag og bakslag). Hugmyndin á rætur sínar í hugtakinu „Just-Right Challenge“ (A. Jean Ayres, 1972/1979) og flæðiskenningu Mihaly Csikszentmihalyi (1990) um jafnvægi milli færni og áskorunar (sjá einnig Christiansen & Haertl, 2023, um stigbreytingu iðju).',
    bullets: [
      '<strong>0–49% (Rólegt):</strong> Öruggt svæði, en hægari færniþróun.',
      '<strong>50–84% (Passlega krefjandi flæði):</strong> Gullni millivegurinn — færni, trú á eigin getu og markmið þróast þrefalt hraðar.',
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
    game: '<strong>Í leiknum:</strong> Þú opnar ný bjargráð með opnum svörum í Morgunpóstinum (tölvupósti frá skjólstæðingnum á morgnana, D2–D7).'
  },
  trust: {
    tag: 'CMOP-E • THERAPEUTIC USE OF SELF',
    title: 'Traust & Meðferðarleg notkun á sjálfinu',
    text: 'Í CMOP-E (bls. 108–109) er iðjuþjálfinn sjálfur lykilverkfæri meðferðarinnar — hlustun, hlýja, heiðarleiki og jafningjasamband byggja Traust.',
    game: '<strong>Í leiknum:</strong> Harkaleg svör lækka Traust og skapa hindrunina <strong>Efi</strong>. Góð hlustun auðveldar Málsvörn og opnar Andlega vídd / Kjarnaverkefnið!'
  }
};

const GLOSSARY_MENU_SECTIONS = [
  {
    title: 'KJARNALÍKÖN & MATSTÆKI',
    items: [
      { key: 'moho',       label: '📖 MOHO – Iðja mannsins' },
      { key: 'mohost',     label: '📊 MOHOST – 6 svið (FAIR)' },
      { key: 'interests',  label: '🎨 MOHO Áhugalisti' },
      { key: 'cmope',      label: '🧭 CMOP-E – Kanadíska líkanið' },
      { key: 'copm',       label: '🎯 COPM – Markmið (1–10)' },
      { key: 'enablement', label: '🛠️ Eflingarfærni (Enablement)' }
    ]
  },
  {
    title: 'Á SPILABORÐINU & Í VIÐTÖLUM',
    items: [
      { key: 'personalCausation', label: '🌱 Trú á áhrifamætti (MOHO)' },
      { key: 'habits',            label: '🔄 Venjur & Hlutverk (MOHO)' },
      { key: 'jrc',               label: '🔥 Just-Right Challenge' },
      { key: 'engagement',        label: '✨ Þátttaka (Engagement)' },
      { key: 'grading',           label: '⚖️ Stigbreyting & Dagskeðja' },
      { key: 'coping',            label: '🧰 Bjargráð (Coping)' },
      { key: 'trust',             label: '🤝 Traust & Use of Self' },
      { key: 'einkenniskort',     label: '🃏 MOHO-kort (Áhugi/Gildi/Hlutv.)' }
    ]
  }
];

const GLOSSARY_DOMAIN_ITEMS = [
  { key: 'vol',  label: '🔥 Hvatning' },
  { key: 'pat',  label: '🔄 Mynstur' },
  { key: 'comm', label: '💬 Samskipti' },
  { key: 'proc', label: '🧩 Úrvinnsla' },
  { key: 'mot',  label: '💪 Hreyfing' },
  { key: 'env',  label: '🏠 Umhverfi' }
];

let helpOpenedFromMenu = false;

function openGlossaryMenu() {
  helpOpenedFromMenu = true;
  document.getElementById('help-tag').textContent = '📚 FRÆÐAHORN IÐJUÞJÁLFUNAR';
  document.getElementById('help-title').textContent = 'Fræði & hugtök í leiknum';
  const menuEl = document.getElementById('help-menu-view');
  const detailEl = document.getElementById('help-detail-view');
  const backBtn = document.getElementById('btn-help-back');
  const closeBtn = document.getElementById('btn-help-close');
  if (detailEl) detailEl.classList.add('hidden');
  if (backBtn) backBtn.classList.add('hidden');
  if (closeBtn) closeBtn.textContent = 'Loka';
  if (menuEl) {
    const secHtml = GLOSSARY_MENU_SECTIONS.map(sec => `
      <div class="help-menu-sec">
        <div class="help-menu-sec-h px">${sec.title}</div>
        <div class="help-menu-grid">
          ${sec.items.map(it => `<button type="button" class="help-menu-item" onclick="openHelp('${it.key}', true)">${it.label}</button>`).join('')}
        </div>
      </div>
    `).join('');
    const domHtml = `
      <div class="help-menu-sec">
        <div class="help-menu-sec-h px">SEX SVIÐ MOHOST</div>
        <div class="help-menu-domains">
          ${GLOSSARY_DOMAIN_ITEMS.map(it => `<button type="button" class="help-menu-item" onclick="openHelp('${it.key}', true)">${it.label}</button>`).join('')}
        </div>
      </div>
    `;
    menuEl.innerHTML = `<p style="margin:0 0 10px; font-size:12.5px; color:var(--paper-muted); line-height:1.45;">Veldu efni til að lesa um tengingu leiksins við fræði iðjuþjálfunar:</p>${secHtml}${domHtml}`;
    menuEl.classList.remove('hidden');
  }
  document.getElementById('help-pop').classList.remove('hidden');
  if (typeof SFX !== 'undefined') SFX.tap();
}

function openHelp(key, fromMenu = false) {
  helpOpenedFromMenu = !!fromMenu;
  const g = GLOSSARY[key] || GLOSSARY.mohost;
  document.getElementById('help-menu-view')?.classList.add('hidden');
  document.getElementById('help-detail-view')?.classList.remove('hidden');
  document.getElementById('btn-help-back')?.classList.toggle('hidden', !fromMenu);
  const closeBtn = document.getElementById('btn-help-close');
  if (closeBtn) closeBtn.textContent = 'Skil — loka';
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
  if (typeof SFX !== 'undefined') SFX.tap();
}
function closeHelp() {
  helpOpenedFromMenu = false;
  document.getElementById('help-pop').classList.add('hidden');
  if (typeof SFX !== 'undefined') SFX.tap();
}
