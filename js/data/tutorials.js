// ============================================================================
// 15. LEIÐSÖGN (CONCISE PAGE-BY-PAGE TUTORIAL MODE — MOHOST + CMOP-E + COPM)
// ============================================================================
let tutorialOn = true;
try { const st = localStorage.getItem('skref_tut'); if (st !== null) tutorialOn = st === '1'; } catch (e) {}

const TUTORIALS = {
  title: {
    title: 'Velkomin(n) á Færibandið!',
    doText: 'Skrifaðu nafnið þitt og stimplaðu þig inn á vakt. Þú færð 7 daga til að hjálpa skjólstæðingnum að útskrifast. Til að ná útskrift þarftu tvennt: (1) koma öllum 6 MOHOST-sviðunum (R → I → A → F) upp í A eða F — með minnst 2 í F — og (2) hækka markmiðin hans (COPM) um +2,0 stig.',
    otText: 'Leikurinn byggir á raunverulegri blöndu iðjuþjálfunar: MOHO / MOHOST + CMOP-E (með COPM).'
  },
  referral: {
    title: 'Innhólf tilvísana (Læknabréf)',
    doText: 'Hér færðu læknabréf um skjólstæðinginn. Þú þarft alls ekki að skilja öll læknaorðin — lestu það bara yfir í rólegheitum og smelltu á „Samþykkja tilvísun“ til að kynnast honum í fyrsta viðtalinu!',
    otText: 'Læknabréf lýsa oft líkamlegum áverkum — iðjuþjálfinn horfir á alla manneskjuna, umhverfið og daglega iðju.'
  },
  init_dlg: {
    title: '1. Viðtal — Hlustun & Traust',
    doText: 'Spurðu skjólstæðinginn 3 spurninga og veldu svör sem sýna að þú hlustir vel. Opin svör gefa vísbendingar fyrir matsblaðið og geta afhjúpað gildi, hlutverk og kjarnaverkefni — harkaleg svör lækka Traust og setja hindrunarspilið „Efi“ í stokkinn þinn.',
    doTextNovice: 'Spurðu skjólstæðinginn 3 spurninga og hlustaðu vel! Góð svör hækka Traust, afhjúpa gildi/hlutverk og fylla 6 MOHOST-sviðin sjálfkrafa inn (besta opna svarið skráir bæði svið spurningarinnar). Taktu líka eftir vísbendingum um áhugamál og félagslegt umhverfi — þú velur þau sjálf(ur) á matsblaðinu!',
    otText: 'Í CMOP-E er meðferðarleg notkun á sjálfinu (hlustun og jafningjasamband) lykillinn að því að skjólstæðingur opni sig um vilja, hlutverk og merkingu.'
  },
  deduce: {
    title: 'Matsblað — MOHOST & MOHO Áhugalisti',
    doText: 'Hér skráirðu hvað þú heyrðir í viðtalinu: (1) stöðu 6 MOHOST-sviða (rétt mat sýnir styrk spilanna á borðinu, annars birtist ★?), (2) 2 áhugamál á MOHO Áhugalistanum (ákveða hvaða iðjuspil fara í stokkinn), og (3) félagslegt umhverfi (einvera vs. hópur). Þú mátt skilja óviss atriði eftir auð og uppfæra seinna!',
    doTextNovice: 'Í Nýliðaham fyllast 6 MOHOST-sviðin sjálfkrafa inn í grænu úr svörum þínum (svo þú sjáir styrk spilanna á borðinu í stað ★?). Veldu nú sjálf(ur) 2 áhugamál og félagslegt umhverfi hér neðst út frá því sem þú heyrðir — þau ákveða hvaða iðjuspil fara í stokkinn þinn!',
    otText: 'MOHO Áhugalistinn (Kielhofner) ákveður hvaða iðjur skipta skjólstæðinginn máli, en MOHOST (Parkinson et al.) mælir allar fjórar stoðir MOHO og ræður styrk spilanna.'
  },
  copm: {
    title: 'Markmiðaval skjólstæðings (COPM)',
    doText: 'Veldu 2 hugmyndir að markmiðum sem passa við skjólstæðinginn — hann velur sjálfur annað þeirra. Markmiðið verður að öflugu spili í stokknum þínum sem þróast (Stig I → II → III) þegar þú spilar því!',
    otText: 'COPM er kjarnamatstæki CMOP-E: skjólstæðingurinn forgangsraðar (Mikilvægi 1–10) og metur Framkvæmd & Ánægju (1–10).'
  },
  table: {
    title: 'Spilaborð — Dagskeðjan',
    doText: 'Raðaðu 1–3 iðjuspilum í blöndur á 4 lotum, haltu álaginu á flæðissvæðinu (50–99%) fyrir hraðari bata í MOHOST og markmiðsspilum, fylgstu með Trú á eigin áhrifamætti, myndaðu Venjur og nýttu Bjargráðin þín!',
    otText: 'Það er engin ein rétt leið — og stundum klárast dagurinn ekki að fullu, heldur næst dýrmæt Þátttaka (CMOP-E Engagement) án bakslags.'
  },
  reward: {
    title: 'Dagsloka-uppgjör',
    doText: 'Hér sérðu hversu mikið MOHOST-sviðin og markmiðsspilin hækkuðu í dag! Ef þú vannst daginn opnarðu kistu með 3 nýjum iðjuspilum úr MOHO í stokkinn — og getur svo spjallað í 4 skrefum um morgundaginn til að opna nýtt bjargráð.',
    otText: 'Í CMOP-E nær virk Þátttaka lengra en full Framkvæmd — góð upplifun og lærdómur á erfiðum degi er raunverulegur árangur.'
  },
  fu_dlg: {
    title: 'Kvöldsamtal & næsti dagur',
    doText: 'Stutt kvöldspjall við skjólstæðinginn! Hér sérðu viðvörun um hvað bíður á morgun, getur kafað dýpra og uppfært matsblaðið (t.d. ef spil sýndu ★? eða höfðuðu illa til hans), og haldið svo áfram í Eflingartíma.',
    otText: 'Endurspeglun milli daga gerir iðjuþjálfanum kleift að læra af reynslu dagsins og stilla mat og íhlutun af.'
  },
  workshop: {
    title: 'Eflingartími — Undirbúningur fyrir morgundaginn',
    doText: 'Kíktu á viðvörunina um morgundaginn og stingdu upp á 2 leiðum til að undirbúa daginn — t.d. aðlaga spil, beita málsvörn í umhverfinu, losa hindrunarspil úr stokknum eða undirbúa í samstarfi. Skjólstæðingurinn velur sjálfur hvor hentar betur!',
    otText: 'Eflingarfærni iðjuþjálfans (Aðlaga, Málsvörn, Fræða & Þjálfa, Samstarf) tengir saman manninn, umhverfið og iðjuna í CMOP-E.'
  }
};

function syncTutorialUI() {
  const pill = document.getElementById('title-tut-pill');
  if (pill) {
    pill.textContent = tutorialOn ? 'KVEIKT' : 'SLÖKKT';
    pill.className = `tut-pill px ${tutorialOn ? 'on' : ''}`;
  }
  const topBtn = document.getElementById('btn-tut-top');
  if (topBtn) topBtn.style.opacity = tutorialOn ? '1' : '0.72';
}
function toggleTutorialSetting() {
  tutorialOn = !tutorialOn;
  try { localStorage.setItem('skref_tut', tutorialOn ? '1' : '0'); } catch (e) {}
  syncTutorialUI(); SFX.tap();
}
function getCurrentTutorialKey() {
  if (!S) return 'title';
  if ((S.phase === 'init_dlg' && S.interviewSub === 'deduce') || (S.phase === 'fu_dlg' && S.fuSub === 'deduce')) return 'deduce';
  return TUTORIALS[S.phase] ? S.phase : 'title';
}
const SPOTLIGHT_STEPS = [
  {
    sel: '#t3-hex-btn, .t3-pc-moho', pos: 'bottom',
    textPc: '<strong>1. MOHOST &amp; MOHO-kort:</strong> Hér eru 6 svið MOHOST (<strong>R → I → A → F</strong>) — þau ráða <strong>styrk allra spila</strong> í hverju sviði (ómetið svið sýnir <strong>★?</strong> á spilunum). Til útskriftar þurfa öll 6 að komast í <strong>A eða F (≥2 í F)</strong>, hámark 1 þrep á dag. Fyrir neðan sjást <strong>MOHO-kortin</strong> (Áhugi · Gildi · Hlutverk) sem styrkja tengd spil!',
    textMob: '<strong>1. MOHOST &amp; MOHO-kort:</strong> Smelltu á sexhyrninginn í horninu til að sjá 6 svið MOHOST (<strong>R → I → A → F</strong>) og MOHO-kortin (Áhugi · Gildi · Hlutverk). MOHOST ræður <strong>styrk spilanna</strong> (ómetið svið sýnir <strong>★?</strong>) og öll 6 þurfa að ná <strong>A eða F (≥2 í F)</strong>!'
  },
  {
    sel: '#t3-head-panel', pos: 'bottom',
    text: '<strong>2. Áskorun dagsins:</strong> Hver dagur hefur lífsstiku sem þú vinnur niður á 4 lotum og CMOP-E áherslu efst (Manneskja, Umhverfi eða Iðja). Bjargráð og aðlaganir með sama merki auðvelda daginn mikið!'
  },
  {
    sel: '#t3-pc-wrap', pos: 'bottom',
    text: '<strong>3. Trú á eigin áhrifamátt (MOHO):</strong> Þegar trúin er <strong>Lág</strong> treystir skjólstæðingurinn sér ekki í þung Aðalverk einn og sér — paraðu þau við <strong>Undirbúning (🔧)</strong> eða <strong>Ró (🌿)</strong>! Árangur í Flæði lyftir trúnni (<strong>Stöðug → Sterk trú</strong>), en bakslag slær hana aftur niður.'
  },
  {
    sel: '#t3-thermo', pos: 'bottom',
    text: '<strong>4. Álagsmælirinn (Flæði):</strong> Haltu álaginu á <strong>50–99%</strong> — gullna flæðissvæðinu sem þrefaldar MOHOST-bata, tvöfaldar framvindu í markmiðsspilum og byggir upp Trú á eigin áhrifamátt! Passaðu samt <strong>100%</strong> (ofálag og bakslag). Ef stikan klárast ekki alveg án bakslags geturðu samt náð dýrmætri <strong>Þátttöku</strong>!'
  },
  {
    sel: '#t3-hand', pos: 'top',
    textPc: '<strong>5. Spil, Blöndur &amp; Venjur:</strong> Smelltu á (eða dragðu) 1–3 spil í raufarnar — sterkasta blandan er <strong>Undirbúningur + Aðalverk + Ró</strong> (Dagskeðja). Spil sem þú stundar reglulega verður að <strong>🔄 Venju</strong> og veldur minna álagi! Ef spil sýnir <strong>★?</strong> vantar rétt MOHOST-mat í kvöldsamtali.',
    textMob: '<strong>5. Spil, Blöndur &amp; Venjur:</strong> Smelltu á spil til að skoða það (eða dragðu beint í rauf). Sterkasta blandan er <strong>Undirbúningur + Aðalverk + Ró</strong>. Iðja sem þú spilar reglulega verður að <strong>🔄 Venju</strong> með minna álagi — og <strong>★?</strong> þýðir að enn á eftir að meta það MOHOST-svið rétt.'
  },
  {
    sel: '#t3-tools-btn, #t3-pc-tools', pos: 'top',
    text: '<strong>6. Bjargráð, Sjúkraskrá &amp; Fræði:</strong> Bjargráð má nota <strong>1× á dag</strong> — þau sem glóa gullið passa beint við áskorun dagsins. Efst í stikunni finnurðu líka <strong>Sjúkraskrá</strong> (fullur MOHO-prófíll, MOHOST &amp; COPM) og <strong>Fræði</strong> (útskýringar á öllum hugtökum).'
  }
];
let spotIdx = -1;
function clearSpotlightHighlight() {
  document.body.classList.remove('spot-active');
  document.querySelectorAll('.spot-highlight').forEach(el => el.classList.remove('spot-highlight'));
}
function startTableSpotlight() { spotIdx = 0; renderSpotlightStep(); }
function renderSpotlightStep() {
  clearSpotlightHighlight();
  const dim = document.getElementById('spot-dim'), card = document.getElementById('spot-card');
  if (spotIdx < 0 || spotIdx >= SPOTLIGHT_STEPS.length) {
    if (dim) dim.classList.add('hidden');
    if (card) card.classList.add('hidden');
    return;
  }
  document.body.classList.add('spot-active');
  const st = SPOTLIGHT_STEPS[spotIdx];
  const matches = Array.from(document.querySelectorAll(st.sel));
  const target = matches.find(el => el.offsetParent !== null) || matches[0] || null;
  if (target) {
    target.classList.add('spot-highlight');
    if (target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  if (dim) dim.classList.remove('hidden');
  if (card) { card.classList.remove('hidden'); card.classList.toggle('top-pos', st.pos === 'top'); }
  const isPc = document.body.classList.contains('pc-mode');
  document.getElementById('spot-step-lbl').textContent = `🧭 LEIÐSÖGN • SKREF ${spotIdx + 1}/${SPOTLIGHT_STEPS.length}`;
  document.getElementById('spot-text').innerHTML = (isPc ? st.textPc : st.textMob) || st.text || '';
  document.getElementById('spot-next-btn').textContent = spotIdx >= SPOTLIGHT_STEPS.length - 1 ? '✓ Byrja að spila!' : 'Næsta ▶';
}
function nextSpotlightStep() {
  spotIdx++; SFX.tap();
  if (spotIdx >= SPOTLIGHT_STEPS.length) closeSpotlight();
  else renderSpotlightStep();
}
function closeSpotlight() {
  spotIdx = -1; clearSpotlightHighlight();
  document.getElementById('spot-dim')?.classList.add('hidden');
  document.getElementById('spot-card')?.classList.add('hidden');
  SFX.tap();
}
function disableSpotlightTutorial() { closeSpotlight(); disableTutorial(); }
function showTutorial(key) {
  if (key === 'table') { startTableSpotlight(); return; }
  const t = TUTORIALS[key] || TUTORIALS.title;
  const novice = typeof isNoviceMode === 'function' && isNoviceMode();
  document.getElementById('tut-title').textContent = t.title;
  document.getElementById('tut-do').textContent = (novice && t.doTextNovice) ? t.doTextNovice : t.doText;
  document.getElementById('tut-ot').textContent = t.otText;
  const offBtn = document.getElementById('tut-off-btn');
  if (offBtn) {
    offBtn.textContent = tutorialOn ? '✖ Slökkva á Leiðsögn' : '🧭 Kveikja á Leiðsögn';
    offBtn.onclick = tutorialOn ? disableTutorial : enableTutorial;
  }
  document.getElementById('tut-pop').classList.remove('hidden');
}
function maybeShowTutorial(key) {
  if (!tutorialOn || !S) return;
  if (!S.seenTut) S.seenTut = [];
  if (S.seenTut.includes(key)) return;
  S.seenTut.push(key);
  showTutorial(key);
}
function openTutorialForCurrentPage() { showTutorial(getCurrentTutorialKey()); SFX.tap(); }
function closeTutorial() { document.getElementById('tut-pop').classList.add('hidden'); SFX.tap(); }
function disableTutorial() {
  tutorialOn = false; try { localStorage.setItem('skref_tut', '0'); } catch (e) {}
  syncTutorialUI(); document.getElementById('tut-pop').classList.add('hidden'); SFX.tap();
}
function enableTutorial() {
  tutorialOn = true; try { localStorage.setItem('skref_tut', '1'); } catch (e) {}
  syncTutorialUI(); document.getElementById('tut-pop').classList.add('hidden'); SFX.tap();
}
