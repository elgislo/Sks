// ============================================================================
// 15. LEIÐSÖGN (CONCISE PAGE-BY-PAGE TUTORIAL MODE — MOHOST + CMOP-E + COPM)
// ============================================================================
let tutorialOn = true;
try { const st = localStorage.getItem('skref_tut'); if (st !== null) tutorialOn = st === '1'; } catch (e) {}

const TUTORIALS = {
  title: {
    title: 'Velkomin(n) á Færibandið!',
    doText: 'Skrifaðu nafnið þitt og stimplaðu þig inn á vakt. Þú færð 7 daga með skjólstæðingi til að ná útskrift (MOHOST: öll 6 svið í A/F með ≥2 í F, og COPM +2,0 á 1–10 kvarða).',
    otText: 'Leikurinn byggir á raunverulegri blöndu iðjuþjálfunar: MOHO / MOHOST + CMOP-E (með COPM).'
  },
  referral: {
    title: 'Innhólf tilvísana (Læknabréf)',
    doText: 'Lestu læknatilvísunina vel (hún gefur fyrstu MOHOST-vísbendingarnar!) og samþykktu til að hefja 1. viðtal.',
    otText: 'Læknabréf lýsa oft líkamlegum áverkum — iðjuþjálfinn horfir á alla manneskjuna, umhverfið og daglega iðju.'
  },
  init_dlg: {
    title: '1. Viðtal — Hlustun & Therapeutic Use of Self',
    doText: 'Þetta er aðal-matsviðtalið fyrir allt. Besta opna svarið skráir mikilvæga athugasemd; harkalegt svar lækkar Traust og býr til hindrunina „Efi“ í stokknum!',
    otText: 'Í CMOP-E er meðferðarleg notkun á sjálfinu (hlustun og jafningjasamband) lykillinn að því að skjólstæðingur opni sig um það sem skiptir máli.'
  },
  deduce: {
    title: 'MOHOST Skimun (6 svið) & MOHO Áhugalisti',
    doText: 'Metið 6 MOHOST-svið á FAIR-kvarða (R/I = létt spil, A/F = öflugt spil) + 2 áhugamál og Einveru/Hóp. Þú mátt skilja óviss svið eftir óákveðin og uppfæra seinna!',
    otText: 'MOHOST (Parkinson et al.) og Áhugalistinn (Kielhofner) sýna hvar styrkleikar og hindranir liggja — of þungt spil á R/I sviði veldur ofálagi!'
  },
  copm: {
    title: 'COPM — Markmiðaval skjólstæðings (1–10)',
    doText: 'Veldu 2 möguleika af listanum til að bjóða skjólstæðingnum — hann velur sjálfur annan þeirra, útskýrir af hverju og markmiðsspilið fer í stokkinn.',
    otText: 'COPM er kjarnamatstæki CMOP-E: skjólstæðingurinn forgangsraðar (Mikilvægi 1–10) og metur Framkvæmd & Ánægju (1–10).'
  },
  table: {
    title: 'Spilaborð — Dagskeðjan',
    doText: 'Spilaðu 1–3 spila blöndum á 4 lotum, haltu álagi á 50–99% fyrir 2× MOHOST-bata & tvöfalda þróun á markmiðsspilum, og nýttu CMOP-E linsu dagsins með Bjargráðum!',
    otText: 'Það er engin ein rétt leið — og stundum vinnur maður ekki lifebar-ið, heldur nær dýrmætri Þátttöku (CMOP-E Engagement) án bakslags.'
  },
  reward: {
    title: 'Dagsloka-uppgjör (Framkvæmd vs. Þátttaka)',
    doText: 'Markmiðsspil þróast sjálfkrafa og fagna í uppgjöri! Við sigur opnarðu kistu sem bætir 3 spilum í stokkinn út frá því sem skjólstæðingnum finnst vanta og spjallar svo í 4 skrefum um morgundaginn til að opna nýtt bjargráð!',
    otText: 'Í CMOP-E nær virk Þátttaka lengra en full Framkvæmd — góð upplifun og lærdómur á erfiðum degi er raunverulegur árangur.'
  },
  fu_dlg: {
    title: 'Kvöldsamtal & endurskoðun',
    doText: 'Taktu kvöldsamtal dagsins, skoðaðu viðvörunina um morgundaginn, uppfærðu MOHOST/Áhugamat ef þarf og haltu áfram í Eflingartíma!',
    otText: 'Endurspeglun milli daga gerir iðjuþjálfanum kleift að læra af reynslu dagsins og stilla íhlutunina.'
  },
  workshop: {
    title: 'Eflingartími (CMOP-E Enablement)',
    doText: 'Tíminn á Færibandinu er naumur — skoðaðu viðvörunina um morgundaginn, stingdu upp á 2 eflingarleiðum (Aðlaga • Málsvörn • Fræða & Þjálfa • Samstarf) og leyfðu skjólstæðingnum að velja!',
    otText: 'Eflingarfærni iðjuþjálfans (Adapting, Advocating, Educating, Coaching, Collaborating) er hjartað í CMOP-E.'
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
    textPc: '<strong>1. MOHOST – Staða skjólstæðingsins:</strong> Hér fylgistu með sex lykilsviðum í daglegu lífi skjólstæðingsins. Markmiðið er að styðja hann þannig að þættir sem hindra verði að styrkleikum. Bati gerist skref fyrir skref — hvert svið tekur mesta lagi eitt þrep á dag.',
    textMob: '<strong>1. MOHOST – Staða skjólstæðingsins:</strong> Smelltu á sexhyrninginn í horninu til að sjá sex lykilsvið daglegs lífs og skráð einkenni. Markmiðið er að styðja skjólstæðinginn svo þættir sem hindra verði að styrkleikum — skref fyrir skref.'
  },
  {
    sel: '#t3-head-panel', pos: 'bottom',
    text: '<strong>2. Áskorun dagsins og sjónarhorn CMOP-E:</strong> Hver dagur reynir á ólíka þætti — manneskjuna, umhverfið eða iðjuna sjálfa. Sjáðu merkimiðann efst: bjargráð og aðlaganir sem taka mið af sama þætti auðvelda daginn verulega.'
  },
  {
    sel: '#t3-thermo', pos: 'bottom',
    text: '<strong>3. Passlega krefjandi áskorun (Just-Right) og Þátttaka:</strong> Of lítið álag skilar litlum framfarum, en of mikið veldur ofálagi og bakslagi. Á gullna milliveginum eflast færni og trú á eigin getu mun hraðar — og jafnvel þó ekki klárist allt verkefni dagsins skilar merkingarbær þátttaka án bakslags raunverulegum árangri.'
  },
  {
    sel: '#t3-hand', pos: 'top',
    textPc: '<strong>4. Að púsla saman deginum:</strong> Farðu með músina yfir spil til að lesa það og smelltu (eða dragðu) til að raða því á dagskrána. Þegar þú setur saman <strong>undirbúning, aðalverk og hvíld</strong> styðja þau hvert við annað — verkið gengur betur og álagið verður léttara.',
    textMob: '<strong>4. Að púsla saman deginum:</strong> Smelltu á spil til að skoða það og fletta á milli með örvunum — eða dragðu það beint í rauf. Þegar þú setur saman <strong>undirbúning, aðalverk og hvíld</strong> styðja þau hvert við annað svo verkið gangi betur með minna álagi.'
  },
  {
    sel: '#t3-tools-btn, #t3-pc-tools', pos: 'top',
    text: '<strong>5. Bjargráð og Sjúkraskrá:</strong> Hér eru bjargráðin sem skjólstæðingurinn á tiltæk yfir daginn — þau sem glóa gullið passa sérstaklega vel við áskorun dagsins. Þú getur alltaf opnað <strong>Sjúkraskrána</strong> efst til að rifja upp viðtöl, markmið og framvindu.'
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
  document.getElementById('tut-title').textContent = t.title;
  document.getElementById('tut-do').textContent = t.doText;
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
