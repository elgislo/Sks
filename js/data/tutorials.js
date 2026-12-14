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
  { sel: '.tv2-moho-panel', pos: 'bottom', text: '<strong>1. MOHOST (6 SVIÐ • FAIR):</strong> Komdu öllum 6 sviðum upp í <strong>A eða F</strong> (≥2 F) + náðu COPM +2,0. Hvert svið getur hækkað um hámark <strong>1 þrep á dag</strong>!' },
  { sel: '#tv2-boss-card', pos: 'bottom', text: '<strong>2. ÁSKORUN DAGSINS &amp; CMOP-E LINSAN:</strong> Sjáðu merkið efst (🧠 Manneskja / 🏠 Umhverfi / 🛠️ Iðja). Bjargráð og aðlöguð spil með sama merki gefa <strong>CMOP-E samsvörunarbónus</strong>!' },
  { sel: '#tv2-flow-card', pos: 'bottom', text: '<strong>3. FLÆÐI (50–99%) &amp; ÞÁTTTAKA:</strong> 50–99% gefur <strong>2× MOHOST</strong> og <strong>tvöfalda framvindu</strong> á Markmiðsspil. Ef þú fellir ekki daginn en nærð Flæði/Merkingu án 100% bakslags færðu samt <strong>CMOP-E Þátttöku-verðlaun</strong>!' },
  { sel: '#tv2-hand', pos: 'top', text: '<strong>4. BLÖNDUR &amp; ÞRÓUNARSTIKA:</strong> Veldu 1–3 spil (🔧 Undirb. + ⚡ Aðalverk + 🌿 Ró = 🔥 Dagskeðja ×1.8!). Markmiðsspil sýna græna/gullna <strong>þróunarstiku</strong> sem þróar þau sjálfkrafa upp í Stig II &amp; III!' },
  { sel: '#tv2-tools', pos: 'top', text: '<strong>5. BJARGRÁÐ &amp; 🖥️ SJÚKRASKRÁ:</strong> Bjargráð sem glóa gullið passa við CMOP-E linsu dagsins! Smelltu á <strong>🖥️ Sjúkraskrá</strong> til að sjá MOHOST, COPM og CMOP-E yfirlit hvenær sem er.' }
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
  const target = document.querySelector(st.sel);
  if (target) {
    target.classList.add('spot-highlight');
    if (target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  if (dim) dim.classList.remove('hidden');
  if (card) { card.classList.remove('hidden'); card.classList.toggle('top-pos', st.pos === 'top'); }
  document.getElementById('spot-step-lbl').textContent = `🧭 LEIÐSÖGN • SKREF ${spotIdx + 1}/${SPOTLIGHT_STEPS.length}`;
  document.getElementById('spot-text').innerHTML = st.text;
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
