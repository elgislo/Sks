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
    game: '<strong>Í leiknum:</strong><br>• <strong>Vilji:</strong> Áhugamál ráða hvaða iðjuspil fara í stokkinn, gildi styrkja merkingarbær spil, og trú á eigin áhrifamætti ræður því hve mikið næst út úr lotu sem passar ekki alveg.<br>• <strong>Vanamynstur:</strong> Hlutverk styrkja tengd spil, og iðjur sem eru stundaðar reglulega verða að venjum sem ganga betur.<br>• <strong>Framkvæmdageta:</strong> Birtist í færnisviðunum þremur í MOHOST: Samskiptum, Úrvinnslu og Hreyfingu.<br>• <strong>Umhverfi:</strong> Birtist í félagslegu umhverfi á matsblaði, umhverfishindrunum, umhverfisaðlögun og málsvörn í Eflingartíma.'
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
    game: '<strong>Í leiknum:</strong> Hvert spil á eitt svið og styrkir það þegar þú notar spilið. Sviðin hækka R → I → A → F og þú sérð stöðuna í dagbókinni á spilaborðinu. Fyrir fulla útskrift þurfa öll sex að ná A eða F, og minnst tvö F. Auk þess þurfa COPM-markmiðin að hækka um 2 stig og þú þarft að vinna minnst 3 daga af 7.'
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
    game: '<strong>Í leiknum:</strong> Skjólstæðingurinn segir þér hvað skiptir hann máli og þið byggið saman stiga að markmiðinu; hversu hátt hann kemst ræður stigbreytingunni (Varlegt / Passlegt / Metnaðarfullt), og Traust gefur honum meira þrek í klifrið. Markmiðsspilið (★) þróast á Stig I → II → III, styrkist á hverju stigi og kveikir á COPM-endurmati á Stigi III.'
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
    game: '<strong>Í leiknum:</strong> Lotur sem <strong>passa</strong> og góðir dagar byggja trúna upp, en bakslag slær hana niður. Því sterkari sem trúin er, því meira fær skjólstæðingurinn út úr lotu sem passar <strong>næstum</strong>.'
  },
  habits: {
    tag: 'MOHO • VANAMYNSTUR (HABITUATION) • BLS. 112',
    title: 'Venjur & Hlutverk (Habituation)',
    text: 'Vanamynstur er ein af fjórum stoðum MOHO og skiptist í venjur og innri hlutverk:',
    bullets: [
      '<strong>Venjur (Habits):</strong> Regluleg, hálfsjálfvirk hegðunarmynstur og rútínur sem spara orku og skipuleggja daginn.',
      '<strong>Innri hlutverk (Internalized Roles):</strong> Félagslegar stöður og sjálfsmynd (t.d. fagmaður, foreldri, vinur) sem fylgja ákveðnar væntingar og daglegar iðjur.'
    ],
    game: '<strong>Í leiknum:</strong> Þegar sama spilið er notað þrisvar verður það að venju. Þá gefur undirbúningur og hvíld meiri stuðning og krefjandi iðja verður léttari. Uppgötvað hlutverk birtist sem MOHO-kort og styrkir tengd iðjuspil.'
  },
  vol:  { tag:'MOHOST 1/6', title:'🔥 Hvatning til iðju (Motivation)', text:'Vilji, áhugi, gildi og trú manneskjunnar á eigin áhrifamátt (Personal Causation).', game:'<strong>Í leiknum:</strong> Hækkar með spilum sem snúast um áhuga og merkingu, og þegar Kjarnaverkefninu er lokið.' },
  pat:  { tag:'MOHOST 2/6', title:'🔄 Iðjumynstur (Pattern of Occupation)', text:'Daglegar venjur, rútína, hvíldartaktur og lífshlutverk sem halda deginum saman.', game:'<strong>Í leiknum:</strong> Daglegar athafnir, rútínu-, pásu- og jafnvægisspil lyfta Iðjumynstri.' },
  comm: { tag:'MOHOST 3/6', title:'💬 Samskiptafærni (Communication & Interaction)', text:'Hvernig manneskjan tjáir þarfir sínar, setur mörk, á samskipti og vinnur með öðrum.', game:'<strong>Í leiknum:</strong> Félagsleg iðjuspil, 1-á-1 spjall og Málsvörn efla Samskiptafærni.' },
  proc: { tag:'MOHOST 4/6', title:'🧩 Úrvinnslufærni (Process Skills)', text:'Einbeiting, skipulag, skrefaskipting, lausnaleit og að halda þræðinum í verkefnum.', game:'<strong>Í leiknum:</strong> Lestur, rökþrautir, skipulags- og greiningariðjur efla Úrvinnslufærni.' },
  mot:  { tag:'MOHOST 5/6', title:'🚶 Hreyfifærni (Motor Skills)', text:'Líkamleg geta, liðleiki, styrkur, þrek og að framkvæma hreyfingar innan sársaukamarka.', game:'<strong>Í leiknum:</strong> Göngutúrar, teygjur, sund og handverk lyfta Hreyfifærni án ofálags.' },
  env:  { tag:'MOHOST 6/6', title:'🏠 Umhverfi (Environment)', text:'Efnislegt rými, verkfæri, félagslegur stuðningur, stofnanareglur og menningarleg viðmið.', game:'<strong>Í leiknum:</strong> Skipulag rýmis, umhverfisaðlaganir, bjargráð og Málsvörn lyfta Umhverfi.' },
  einkenniskort: {
    tag: 'MOHO-KORT • VILJI & VANAMYNSTUR',
    title: 'MOHO-kort (Áhugi · Gildi · Hlutverk)',
    text: 'Þrjú MOHO-kort sýna staðfest áhugamál (Vilji), kjarnagildi (Vilji) og lykilhlutverk (Vanamynstur) skjólstæðingsins þegar þú uppgötvar þau í viðtölum og á matsblaði.',
    game: '<strong>Í leiknum:</strong> Gefa skýran bónus (XP og stundum Traust) á iðjuspil sem tengjast áhugamálum, gildum eða hlutverki skjólstæðings! Bakslag læsir einu korti þar til traustið batnar.'
  },
  jrc: {
    tag: 'LYKILHUGTAK • CSIKSZENTMIHALYI (1990)',
    title: 'Flow (flæði)',
    text: 'Flow er þegar maður gleymir sér í því sem maður er að gera. Tíminn hverfur og iðjan verður ánægjuleg í sjálfri sér. Sálfræðingurinn Mihaly Csikszentmihalyi setti hugmyndina fram og gerði hana þekkta með samnefndri bók árið 1990.',
    bullets: [
      '<strong>Of létt:</strong> Iðjan reynir lítið á og leiðinn getur tekið við.',
      '<strong>Flow:</strong> Iðjan er krefjandi, en geta og stuðningur duga til að ráða við hana.',
      '<strong>Of þungt:</strong> Iðjan verður yfirþyrmandi. Þreyta safnast upp og hætta er á bakslagi.'
    ],
    game: '<strong>Í leiknum:</strong> Stuðningurinn úr <strong>Undirbúa</strong> og <strong>Hvílast</strong> á að vera jafn mikill og iðjan í <strong>Gera</strong> er krefjandi. Þá <strong>passar</strong> lotan. Ef hún er of þung bætist við þreyta, og tvö þreytumerki sama dag verða bakslag.'
  },
  engagement: {
    tag: 'CMOP-E • TOWNSEND & POLATAJKO (2007) • BLS. 108',
    title: 'Þátttaka (Occupational Engagement)',
    text: 'Í CMOP-E nær þátttaka lengra en framkvæmd (Townsend & Polatajko, 2007; Christiansen & Haertl, 2023, bls. 108). Það skiptir máli að taka þátt í iðju sem hefur merkingu, líka þegar ekki tekst að klára allt.',
    bullets: [
      '<strong>Framkvæmd:</strong> Að geta gert iðjuna.',
      '<strong>Þátttaka:</strong> Að vera með í iðjunni, finna að hún skiptir máli og læra af henni.'
    ],
    game: '<strong>Í leiknum:</strong> Þótt áskorun dagsins klárist ekki getur dagurinn samt endað með <strong>Þátttöku</strong>. Til þess þurfa tvær lotur að <strong>passa</strong> eða passa <strong>næstum</strong>, eða nóg af merkingarbærri iðju að vera á borðinu (2 á degi 1–2, annars 3): ★-spil, aðlöguð spil eða bjargráð. Bakslag kemur í veg fyrir það.'
  },
  grading: {
    tag: 'IÐJUÞJÁLFUN • STIGBREYTING & JAFNVÆGI • BLS. 49–55',
    title: 'Undirbúningur, iðja og hvíld (Grading & Pacing)',
    text: 'Iðjuþjálfar nota stigbreytingu (grading) og orkustjórnun (pacing) til að gera daginn viðráðanlegan: undirbúa rými og líkama, takast á við iðjuna og hvílast áður en orkan þrýtur (Christiansen & Haertl, 2023, bls. 49–55).',
    bullets: [
      '<strong>Undirbúa:</strong> Skipuleggja, taka til og skipta verkinu í skref svo það verði viðráðanlegra.',
      '<strong>Gera:</strong> Iðjan sjálf. Hún má vera krefjandi ef stuðningurinn er nægur.',
      '<strong>Hvílast:</strong> Hvíld er hluti af deginum og gefur orku til að halda áfram.'
    ],
    game: '<strong>Í leiknum:</strong> Í hverri lotu velur þú eitt spil í hvern kassa: Undirbúa, Gera og Hvílast. Því meira krefjandi sem iðjan er, því meiri undirbúning og hvíld þarf hún.'
  },
  coping: {
    tag: 'CMOP-E • EFLING & SJÁLFSTJÓRN • MCCOLL ET AL. (2015)',
    title: 'Bjargráð (Coping & Self-Management)',
    text: 'Bjargráð eru hagnýtar aðferðir sem skjólstæðingurinn tileinkar sér til að takast á við áreiti, þreytu eða hindranir í daglegu lífi (Townsend & Polatajko, 2007; McColl et al., 2015).',
    bullets: [
      'Hvert bjargráð má nota <strong>einu sinni á dag</strong> á spilaborðinu.',
      'Aðeins þau bjargráð sem <strong>eiga við áskorun dagsins</strong> eru í töskunni, mest þrjú í einu.',
      'Ef bjargráð passar við <strong>CMOP-E áherslu dagsins</strong> (Manneskja / Umhverfi / Iðja) gildir regla dagsins ekki í þeirri lotu.'
    ],
    game: '<strong>Í leiknum:</strong> Þú opnar ný bjargráð með opnum svörum í Morgunpóstinum (tölvupósti frá skjólstæðingnum á morgnana), og stundum í samtali eftir bakslag.'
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
      { key: 'jrc',               label: '🔥 Flow (flæði)' },
      { key: 'engagement',        label: '✨ Þátttaka (Engagement)' },
      { key: 'grading',           label: '⚖️ Undirbúningur & hvíld' },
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
  { key: 'mot',  label: '🚶 Hreyfing' },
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
  // Langur texti á litlum skjá er minnkaður aðeins svo minna þurfi að skruna
  const sida = document.getElementById('help-detail-view'), kort = sida.closest('.pop-card');
  sida.style.zoom = 1;
  for (let z = .96; kort && kort.scrollHeight > kort.clientHeight + 1 && z > .8; z -= .04) sida.style.zoom = z;
  if (typeof SFX !== 'undefined') SFX.tap();
}
function closeHelp() {
  helpOpenedFromMenu = false;
  document.getElementById('help-pop').classList.add('hidden');
  if (typeof SFX !== 'undefined') SFX.tap();
}
