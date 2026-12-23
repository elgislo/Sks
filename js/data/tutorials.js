// ============================================================================
// 15. LEIÐSÖGN (CONCISE PAGE-BY-PAGE TUTORIAL MODE — MOHOST + CMOP-E + COPM)
// ============================================================================
let tutorialOn = true;
try { const st = localStorage.getItem('skref_tut'); if (st !== null) tutorialOn = st === '1'; } catch (e) {}

const TUTORIALS = {
  title: {
    title: '{Velkominn|Velkomin|Velkomið} á Færibandið!',
    doText: 'Skrifaðu nafnið þitt og stimplaðu þig inn á vakt. Þú færð 7 daga með hverjum skjólstæðingi til að hjálpa honum að útskrifast.<br><br>Til að ná fullri útskrift þarftu þrennt: (1) koma öllum 6 MOHOST-sviðunum (R → I → A → F) upp í A eða F — með minnst 2 í F, (2) hækka markmiðin hans (COPM) um +2,0 stig og (3) vinna minnst 3 daga af 7. Náist það ekki er framhaldið óvíst.',
    doTextNovice: 'Skrifaðu nafnið þitt og stimplaðu þig inn á vakt! Þú hefur <strong>7 daga</strong> með hverjum skjólstæðingi til að hjálpa honum aftur af stað í daglegu lífi.<br><br>Til að hann útskrifist þarftu að lyfta öllum <strong>6 MOHOST-sviðunum</strong> hans (R → I → A → F — eins og levelin í leiknum).<br><br>Öll 6 þurfa að komast upp í <strong>A eða F</strong>, með <strong>minnst 2 í F</strong>, <strong>markmiðin</strong> hans þurfa að hækka um <strong>+2 stig</strong> og þú þarft að vinna <strong>minnst 3 daga</strong>. Náist það ekki er framhaldið óvíst.',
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
    doTextNovice: 'Spurðu allra <strong>3 spurninganna</strong> og hlustaðu vel. Hvernig þú svarar hefur bein áhrif á <strong>traustið</strong> og <strong>frammistöðu</strong> skjólstæðingsins.<br><br>Í Nýliðaham fyllast <strong>6 MOHOST-sviðin</strong> sjálfkrafa inn þegar vel gengur — en taktu eftir vísbendingum um <strong>áhugamál</strong> og <strong>félagslegt umhverfi</strong> til að velja {sjálfur|sjálf|sjálft} á næsta skrefi.',
    otText: 'Í CMOP-E er meðferðarleg notkun á sjálfinu (hlustun og jafningjasamband) lykillinn að því að skjólstæðingur opni sig um vilja, hlutverk og merkingu.'
  },
  deduce: {
    title: 'Matsblað — MOHOST & MOHO Áhugalisti',
    doText: 'Hér skráir þú það sem þú heyrðir í viðtalinu: (1) stöðuna á 6 MOHOST-sviðum, (2) 2 áhugamál á MOHO Áhugalistanum og (3) félagslegt umhverfi (einvera eða hópur). Áhugamálin og umhverfið ráða því hvaða spil fara í stokkinn. Spil sem hentar ekki gefur bara hálft XP. Þú mátt skilja óviss atriði eftir auð og uppfæra seinna!',
    doTextNovice: 'Nú skráum við stöðu skjólstæðingsins og hvað skiptir hann máli.<br><br><strong>6 MOHOST-sviðin</strong> efst komu sjálfkrafa úr viðtalinu. Þú hækkar þau á spilaborðinu (R → I → A → F).<br><br>Veldu nú <strong>2 áhugamál</strong> og hvort hann hleður betur í <strong>einveru eða hópi</strong>. Það ræður því hvaða spil fara í stokkinn, og spil sem hentar honum ekki gefur bara hálft XP.',
    otText: 'MOHO Áhugalistinn sýnir hvaða iðja skiptir skjólstæðinginn máli. MOHOST gefur yfirsýn yfir það sem styður eða hindrar þátttöku hans.'
  },
  copm: {
    title: 'Markmið skjólstæðings (COPM)',
    doText: 'Þú byggir stiga upp að markmiðinu og skjólstæðingurinn klifrar hann. Þrep kostar þrek, púði gefur hvíld og undir skýi kostar þrep tvöfalt. Traust gefur meira þrek. Hæðin ræður þrepinu — Varlegt, Passlegt eða Metnaðarfullt — og besta tilraunin gildir. Þegar markmiðsspilið nær Stig III færðu COPM-endurmat á 1–10 kvarða.',
    doTextNovice: 'Byggðu stiga að markmiðinu. <strong>Púðar</strong> gefa hvíld og undir <strong>skýi</strong> er slæmur dagur.<br><br>Því hærra sem þið komist, því sterkara <strong>markmiðsspil</strong> færðu — og þegar það nær <strong>Stig III</strong> metur skjólstæðingurinn sig aftur (COPM-endurmat).',
    otText: 'COPM er kjarnamatstæki CMOP-E: skjólstæðingurinn á markmiðið og iðjuþjálfinn vinnur með stigbreytingu og endurmat (1–10 Framkvæmd & Ánægja).'
  },
  table: {
    title: 'Spilaborð — Dagskeðjan',
    doText: 'Raðaðu 1–3 iðjuspilum í blöndur á 4 lotum, haltu álaginu á flæðissvæðinu (50–99%) fyrir hraðari bata í MOHOST og markmiðsspilum, fylgstu með Trú á eigin áhrifamætti, myndaðu Venjur og nýttu Bjargráðin þín!',
    otText: 'Það er engin ein rétt leið — og stundum klárast dagurinn ekki að fullu, heldur næst dýrmæt Þátttaka (CMOP-E Engagement) án bakslags.'
  },
  reward: {
    title: 'Dagsloka-uppgjör',
    doText: 'Hér sérðu hvað MOHOST-sviðin og markmiðin hækkuðu í dag. Ef þú vannst daginn færðu 3 ný spil í stokkinn, og í fyrstu lotu næst þegar þið hittist telst <strong>Næstum</strong> sem <strong>Passar</strong>. Svo tekur kvöldið við.',
    otText: 'Í CMOP-E nær virk Þátttaka lengra en full Framkvæmd — góð upplifun og lærdómur á erfiðum degi er raunverulegur árangur.'
  },
  email: {
    title: 'Morgunpóstur — Bjargráð fyrir daginn',
    doText: 'Skjólstæðingurinn sendir þér stuttan póst um það sem hann kvíðir fyrir í dag. Með opnum spurningum hjálpar þú honum að finna sitt eigið <strong>bjargráð</strong>. Það fer í töskuna á spilaborðinu. Þar birtist það í dag og aðra daga þegar það á við, og má nota einu sinni á dag.',
    otText: 'Í raunverulegri iðjuþjálfun eiga skjólstæðingar oft stutt samskipti áður en erfiður dagur hefst — opnar spurningar hjálpa þeim að finna eigin lausnir.'
  },
  fu_dlg: {
    title: 'Kvöldsamtal & næsti dagur',
    doText: 'Stutt kvöldspjall við skjólstæðinginn! Ef eitthvað er enn óstaðfest á matsblaðinu birtast nýjar spurningar svo þú getir kafað dýpra og uppfært matið. Ef allt er rétt ferðu beint áfram í Eflingartíma.',
    doTextNovice: 'Stutt kvöldspjall um hvernig dagurinn leið!<br><br>Ef eitthvað vantar enn á matsblaðið geturðu kafað dýpra og uppfært það hér — annars ferðu beint í <strong>Eflingartíma</strong> til að undirbúa morgundaginn.',
    otText: 'Endurspeglun milli daga gerir iðjuþjálfanum kleift að læra af reynslu dagsins og stilla mat og íhlutun af.'
  },
  workshop: {
    title: 'Eflingartími — Kvöld við borðið',
    doText: 'Á kvöldin sest þú við borð á móti skjólstæðingnum. Á borðinu liggja <strong>fjögur vandamál</strong> dagsins, eitt fyrir hverja leið eflingar: <strong>Aðlaga</strong>, <strong>Fræða &amp; þjálfa</strong>, <strong>Samstarf</strong> og <strong>Málsvörn</strong>. Tíminn dugar fyrir <strong>eitt</strong>. Hin bíða og það sést næst þegar þið hittist.<br><br>Lestu spilin og veldu það sem skiptir mestu máli núna, eða ýttu á <strong>Spyrja</strong> og leyfðu honum að benda. Hver leið er stuttur leikur með sínum reglum og endar á <strong>árangri 1–3</strong>. Árangurinn ræður því hvað breytist næst.',
    doTextNovice: 'Á kvöldin sest þú við borð á móti skjólstæðingnum og þið vinnið úr deginum.<br><br>1. Á borðinu eru <strong>fjögur vandamál</strong>. Tíminn dugar fyrir <strong>eitt</strong>.<br>2. Færðu músina yfir spil (eða ýttu á það í síma) til að lesa það. Ýttu svo á <strong>Taka þetta fyrir</strong>.<br>3. Ef þú ert ekki viss geturðu ýtt á <strong>Spyrja</strong>. Þá bendir skjólstæðingurinn á það sem honum finnst mikilvægast.<br>4. Hver leið er stuttur leikur. Línan <strong>Næst:</strong> neðst segir alltaf hvað þú gerir næst. Þú færð <strong>árangur 1–3</strong> og sérð hvað breytist næst.',
    otText: 'Í CMOP-E er efling kjarninn í iðjuþjálfun og felur í sér m.a. að aðlaga, fræða og þjálfa, vinna í samstarfi og málsvörn. Skjólstæðingurinn á lokaorðið: hann veit best hvað var erfiðast, og góð efling byrjar á því að spyrja hann.'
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
    textPc: '<strong>1. MOHOST &amp; MOHO-kort:</strong> Hér eru 6 svið MOHOST (<strong>R → I → A → F</strong>) — þau ráða <strong>styrk allra spila</strong> í hverju sviði (ómetið svið sýnir <strong>★?</strong> á spilunum).<br><br>Til útskriftar þurfa öll 6 að komast í <strong>A eða F</strong>, með <strong>minnst 2 í F</strong> (hámark 1 þrep á dag). Fyrir neðan sjást <strong>MOHO-kortin</strong> (Áhugi · Gildi · Hlutverk) sem styrkja tengd spil.',
    textMob: '<strong>1. MOHOST &amp; MOHO-kort:</strong> Smelltu á sexhyrninginn í horninu til að sjá 6 svið MOHOST (<strong>R → I → A → F</strong>) og MOHO-kortin (Áhugi · Gildi · Hlutverk).<br><br>MOHOST ræður <strong>styrk spilanna</strong> (ómetið svið sýnir <strong>★?</strong>) og öll 6 þurfa að ná <strong>A eða F</strong>, með <strong>minnst 2 í F</strong>.',
    novicePc: '<strong>1. MOHOST — Levelin í leiknum:</strong> Hér eru 6 þrep skjólstæðingsins (<strong>R → I → A → F</strong>) sem stýra <strong>styrk spilanna</strong> þinna.<br><br>Til útskriftar þurfa öll 6 að komast í <strong>A eða F</strong>, með <strong>minnst 2 í F</strong> (hámark 1 þrep á dag). Fyrir neðan eru bónuskort sem styrkja tengd spil.',
    noviceMob: '<strong>1. MOHOST — Levelin í leiknum:</strong> Smelltu hér til að sjá 6 þrep skjólstæðingsins (<strong>R → I → A → F</strong>) sem stýra <strong>styrk spilanna</strong>, ásamt bónuskortunum hans.<br><br>Öll 6 þurfa að ná <strong>A eða F</strong>, með <strong>minnst 2 í F</strong>, til að útskrifast!',
    otText: 'Í iðjuþjálfun mælir MOHOST hvernig vilji, venjur, færni og umhverfi styðja daglega þátttöku — bati gerist skref fyrir skref.'
  },
  {
    sel: '#t3-head-panel', pos: 'bottom',
    text: '<strong>2. Áskorun dagsins:</strong> Hver dagur hefur <strong>hindrun</strong> sem þú yfirstígur með spilunum á <strong>4 lotum</strong>.<br><br>Efst sérðu hvaða þáttur reynir mest á í dag (<strong>Manneskja</strong>, <strong>Umhverfi</strong> eða <strong>Iðja</strong>) — bjargráð og aðlaganir sem passa við hann hjálpa mikið!',
    otText: 'Í CMOP-E skoðar iðjuþjálfinn hvernig manneskjan, umhverfið og iðjan sjálf spila saman þegar hindranir koma upp í daglegu lífi.'
  },
  {
    sel: '#t3-pc-wrap', pos: 'bottom',
    text: '<strong>3. Trú á eigin áhrifamátt:</strong> Þegar trúin er <strong>Lág</strong> treystir skjólstæðingurinn sér ekki í þung <strong>Aðalverk</strong> einn og sér — paraðu þau við <strong>Undirbúning</strong> eða <strong>Ró</strong>.<br><br>Árangur í Flæði lyftir trúnni (<strong>Stöðug → Sterk trú</strong>), en bakslag slær hana aftur niður.',
    otText: 'Í MOHO kallast þetta trú á eigin áhrifamátt (Personal Causation) — jákvæð reynsla af viðráðanlegum verkefnum byggir upp sjálfstraust.'
  },
  {
    sel: '#t3-thermo', pos: 'bottom',
    text: '<strong>4. Álagsmælirinn (Gullna svæðið):</strong> Reyndu að lenda á <strong>50–99%</strong>! Þar vaxa MOHOST-þrepin og markmiðin <strong>þrefalt hraðar (3×)</strong>.<br><br>En passaðu að fara <strong>ekki í 100%</strong> — þá verður ofálag og bakslag!',
    otText: 'Þetta byggir á hugmyndinni um flow (Csikszentmihalyi): iðja sem er hæfilega krefjandi skilar mestu.'
  },
  {
    sel: '#t3-hand', pos: 'top',
    textPc: '<strong>5. Spil, Blöndur &amp; Venjur:</strong> Smelltu á (eða dragðu) 1–3 spil í raufarnar — sterkasta blandan er <strong>Undirbúningur + Aðalverk + Ró</strong> (Dagskeðja).<br><br>Spil sem þú stundar reglulega verður að <strong>🔄 Venju</strong> og veldur minna álagi! Ef spil sýnir <strong>★?</strong> vantar rétt MOHOST-mat í kvöldsamtali.',
    textMob: '<strong>5. Spil, Blöndur &amp; Venjur:</strong> Smelltu á spil til að skoða það (eða dragðu beint í rauf). Sterkasta blandan er <strong>Undirbúningur + Aðalverk + Ró</strong>.<br><br>Iðja sem þú spilar reglulega verður að <strong>🔄 Venju</strong> með minna álagi — og <strong>★?</strong> þýðir að enn á eftir að meta það MOHOST-svið rétt.',
    otText: 'Iðjuþjálfar nota stigbreytingu og orkustjórnun til að byggja upp góðan takt yfir daginn — endurtekin iðja verður smám saman að sjálfvirkri venju.'
  },
  {
    sel: '#t3-tools-btn, #t3-pc-tools', pos: 'top',
    text: '<strong>6. Bjargráð, Sjúkraskrá &amp; Fræði:</strong> Bjargráð má nota <strong>1× á dag</strong> — þau sem glóa gullið passa beint við áskorun dagsins.<br><br>Efst í stikunni finnurðu líka <strong>Sjúkraskrá</strong> (fullur MOHO-prófíll, MOHOST &amp; COPM) og <strong>Fræði</strong> (útskýringar á öllum hugtökum).',
    noviceText: '<strong>6. Bjargráð:</strong> Hér eru <strong>Bjargráðin</strong> þín — þau má nota <strong>1× á dag</strong>, og þau sem glóa gullið passa beint við áskorun dagsins!<br><br><em>(Sjúkraskrá og Fræði eru alltaf aðgengileg efst í stikunni.)</em>',
    otText: 'Bjargráð eru hagnýtar aðferðir sem styrkja sjálfstjórn skjólstæðingsins þegar áreiti eða þreyta eykst.'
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
  const novice = typeof isNoviceMode === 'function' && isNoviceMode();
  document.getElementById('spot-step-lbl').textContent = `🧭 LEIÐSÖGN • SKREF ${spotIdx + 1}/${SPOTLIGHT_STEPS.length}`;
  const mainTxt = (novice ? ((isPc ? st.novicePc : st.noviceMob) || st.noviceText) : null)
    || (isPc ? st.textPc : st.textMob)
    || st.text
    || '';
  document.getElementById('spot-text').innerHTML = mainTxt;
  const otBox = document.getElementById('spot-ot-box');
  const otEl = document.getElementById('spot-ot');
  if (otBox && otEl) {
    if (st.otText) {
      otEl.textContent = st.otText;
      otBox.classList.remove('hidden');
    } else {
      otBox.classList.add('hidden');
    }
  }
  document.getElementById('spot-next-btn').textContent = spotIdx >= SPOTLIGHT_STEPS.length - 1 ? '✓ Byrja að spila!' : 'Næsta ▶';
}
function nextSpotlightStep() {
  if (LEID.opin()) { LEID.naesta(); return; }
  spotIdx++; SFX.tap();
  if (spotIdx >= SPOTLIGHT_STEPS.length) closeSpotlight();
  else renderSpotlightStep();
}
function closeSpotlight(silent) {
  if (LEID.opin()) { LEID.loka(silent); return; }
  spotIdx = -1; clearSpotlightHighlight();
  document.getElementById('spot-dim')?.classList.add('hidden');
  document.getElementById('spot-card')?.classList.add('hidden');
  if (!silent) SFX.tap();
}
// Kynningin á spilaborðinu á aðeins heima þar. render() kallar á þetta við
// hver skjáskipti svo hún sitji ekki eftir yfir næsta skjá (t.d. kvöldinu).
function closeSpotlightOutsideTable() {
  if (S && S.phase === 'table') return;
  const dim = document.getElementById('spot-dim');
  if (spotIdx < 0 && (!dim || dim.classList.contains('hidden'))) return;
  closeSpotlight(true);
}
function disableSpotlightTutorial() { closeSpotlight(); disableTutorial(); }
function showTutorial(key) {
  if (key === 'table' && bord4Virkt()) { LEID.hefja(); return; }   // dagbókin á sína eigin leiðsögn
  if (key === 'table') { startTableSpotlight(); return; }
  const t = TUTORIALS[key] || TUTORIALS.title;
  const novice = typeof isNoviceMode === 'function' && isNoviceMode();
  document.getElementById('tut-title').textContent = t.title;
  document.getElementById('tut-do').innerHTML = (novice && t.doTextNovice) ? t.doTextNovice : t.doText;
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
  if (key === 'table' && bord4Virkt()) { setTimeout(() => { if (tutorialOn) showTutorial(key); }, 900); return; }   // áskorunin fær að birtast fyrst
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
