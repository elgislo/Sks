// ============================================================================
// 15. LEIÐSÖGN (CONCISE PAGE-BY-PAGE TUTORIAL MODE)
// ============================================================================
let tutorialOn = true;
try { const st = localStorage.getItem('skref_tut'); if (st !== null) tutorialOn = st === '1'; } catch (e) {}

const TUTORIALS = {
  title: {
    title: 'Velkomin(n) á Færibandið!',
    doText: 'Skrifaðu nafnið þitt og stimplaðu þig inn á vakt. Þú færð 7 daga með skjólstæðingi til að ná útskrift (MOHO: allir 4 þættir í Stöðugt+ með minnst 2 í Eflandi, og COPM +2.0 á 1–10 kvarða).',
    otText: 'Leikurinn sýnir raunverulegt flæði í iðjuþjálfun: tilvísun → viðtal → mat → daglegt líf → endurgjöf og aðlögun.'
  },
  referral: {
    title: 'Innhólf tilvísana (Læknabréf)',
    doText: 'Lestu stutta læknatilvísun og smelltu á Samþykkja til að hefja fyrsta viðtal við skjólstæðinginn.',
    otText: 'Læknar lýsa oft líkamsáverkum í fagtungumáli — iðjuþjálfi horfir lengra og skoðar manneskjuna og daglegt líf hennar.'
  },
  init_dlg: {
    title: '1. Viðtal — Hlustun & traust',
    doText: 'Spyrðu spurninga og veldu 1 af 4 svörum. Besta, opna spurningin skilar athugasemd á skjánum — harkalegt svar lækkar Traust og býr til hindrunina Vantraust.',
    otText: 'Skjólstæðingur opnar sig ekki nema hann finni virðingu. Góðar opnar spurningar afhjúpa hvað raunverulega skiptir máli.'
  },
  deduce: {
    title: 'Klínískt mat: OCEAN & RIASEC',
    doText: 'Veldu öll 5 OCEAN-gildin og 2 RIASEC-áhugasvið út frá athugasemdunum. Það sem þú velur ræður hvaða spil fara í stokkinn þinn! Rétt svör verða græn — óstaðfest má laga eftir næsta dag.',
    otText: 'Persónuleiki (OCEAN) og áhugasvið (RIASEC) ráða hvaða daglegu verkefni henta — rangt mat setur óhentug spil í daginn sem valda óþarfa álagi og lækka Traust.'
  },
  table: {
    title: 'Spilaborð — Dagskeðjan',
    doText: 'Veldu 1–3 spil af hendi til að búa til blöndu (🔧 Undirb. + ⚡ Aðalverk + 🌿 Ró = 🔥 Dagskeðja ×1.8!) og tæma þrek áskorunar dagsins á 4 leikjum. Haltu álagi á 50–99% fyrir 2× MOHO bata — en FARÐU EKKI Í 100%!',
    otText: 'Þetta tengir saman jafnvægi daglegra iðja, Just-Right Challenge (Flow) og notkun bjargráða við erfiðar aðstæður.'
  },
  copm: {
    title: 'COPM Markmiðsspil (1–10)',
    doText: 'Veldu 2–3 tillögur af listanum út frá viðtalinu (engar vísbendingar!). Skjólstæðingurinn velur 1 Markmiðsspil í stokkinn — og á Degi 3 & 5 sérðu 1–10 stikurnar tikka upp og þróa spilið (Stig I → II → III). Fulla 1–10 töflu má alltaf skoða í 🖥️ Sjúkraskrá!',
    otText: 'Í COPM ræður skjólstæðingurinn hvaða daglegu verkefni (Iðja sem lokamarkmið) skipta hann mestu máli, og metur Framkvæmd & Ánægju frá 1 til 10.'
  },
  reward: {
    title: 'Niðurstaða dagsins (Sigur vs. Bakslag)',
    doText: 'Við sigur velurðu 1 nýtt spil í stokkinn. Ef þú sprengir í 100% tjáir skjólstæðingurinn veikleika sinn og þú stingur upp á 1 af 3 leiðum: góð lausn opnar 🧰 bjargráð, besta lausnin opnar bæði 🧰 bjargráð OG einstaklingsbundið bjargráðaspil!',
    otText: 'Áfall reynir á traust — en ef iðjuþjálfinn hlustar á rót vandans og rammar bjargráðið inn á forsendum skjólstæðingsins verður áfallið að raunverulegum vendipunkti.'
  },
  fu_dlg: {
    title: 'Seinna viðtal & forgangsröðun',
    doText: 'Taktu mikilvæga samræðu um daginn og veldu svo EINN hlut til að vinna í fyrir morgundaginn — þú hefur ekki tíma fyrir allt í einu.',
    otText: 'Á fjársveltu úrræði eins og Færibandinu þarf iðjuþjálfinn að forgangsraða skýrt með skjólstæðingnum milli daga.'
  },
  workshop: {
    title: 'Íhlutun & meðferðaráætlun',
    doText: 'Smelltu á 1 spil til að aðlaga það varanlega (ódýrara, léttara og sterkara) EÐA fjarlægðu 1 rauða hindrun varanlega úr deginum.',
    otText: 'Umhverfisaðlögun breytir aðstæðum svo verkefnið gangi upp; OSA hjálpar skjólstæðingi að losna við það sem hindrar hann mest.'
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
  { sel: '.tv2-moho-panel', pos: 'bottom', text: '<strong>1. HVAÐ ERTU AÐ HÆKKA TIL ÚTSKRIFTAR?</strong> Þú hefur 7 daga til að koma öllum 4 <strong>MOHO</strong>-þáttunum (🔥 Vilji, 🔄 Mynstur, ⚙️ Geta, 🏠 Umhverfi) upp í <strong>Stöðugt eða Eflandi</strong> (minnst 2 Eflandi) + ná +2,0 í COPM. <strong>Litur spilsins sýnir hvaða þátt það eflir!</strong>' },
  { sel: '#tv2-boss-card', pos: 'bottom', text: '<strong>2. HEILDARÁSKORUN DAGSINS (LIFEBAR):</strong> Þú færð <strong>4 leiki</strong> yfir daginn (🌅 Morgunn → 🌙 Kvöld) til að tæma þrek áskorunarinnar niður í <strong>0</strong>. Fylgstu með <strong>reglu dagsins</strong> hér — bjargráð geta brotið hana niður!' },
  { sel: '#tv2-flow-card', pos: 'bottom', text: '<strong>3. FLÆÐI &amp; ÁLAG (50–99% = 2× MOHO!):</strong> Spil með <strong>+%</strong> hækka álag og <strong>-%</strong> kæla. Ef blanda lendir í <strong>50–99% Flæði</strong> færðu <strong>tvöfaldan MOHO-bata</strong> — en <strong>100% = 💥 Bakslag</strong>!' },
  { sel: '#tv2-hand', pos: 'top', text: '<strong>4. 1–3 SPILA BLÖNDUR (DAGSKEÐJA!):</strong> Veldu 1–3 spil í einu: <strong>🔧 Undirb. + ⚡ Aðalverk + 🌿 Ró = 🔥 DAGSKEÐJA (×1.8)!</strong> Spil sem fullkomna blöndu <strong>glóa blátt</strong> á hendi. Ef spil passar skjólstæðingi illa kvartar hann!' },
  { sel: '#tv2-tools', pos: 'top', text: '<strong>5. BJARGRÁÐ &amp; 🖥️ SJÚKRASKRÁ:</strong> Hver skjólstæðingur byrjar með <strong>1 sérstakt bjargráð</strong> (og fleiri opnast í samtölum / eftir bakslag) sem má nota 1× á dag. Smelltu á <strong>🖥️ Sjúkraskrá</strong> efst til að sjá COPM (1–10) hvenær sem er!' }
];
let spotIdx = -1;
function clearSpotlightHighlight() {
  document.body.classList.remove('spot-active');
  document.querySelectorAll('.spot-highlight').forEach(el => el.classList.remove('spot-highlight'));
}
function startTableSpotlight() {
  spotIdx = 0;
  renderSpotlightStep();
}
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
  if (card) {
    card.classList.remove('hidden');
    card.classList.toggle('top-pos', st.pos === 'top');
  }
  document.getElementById('spot-step-lbl').textContent = `🧭 LEIÐSÖGN • SKREF ${spotIdx + 1}/${SPOTLIGHT_STEPS.length}`;
  document.getElementById('spot-text').innerHTML = st.text;
  document.getElementById('spot-next-btn').textContent = spotIdx >= SPOTLIGHT_STEPS.length - 1 ? '✓ Byrja að spila!' : 'Næsta ▶';
}
function nextSpotlightStep() {
  spotIdx++;
  SFX.tap();
  if (spotIdx >= SPOTLIGHT_STEPS.length) closeSpotlight();
  else renderSpotlightStep();
}
function closeSpotlight() {
  spotIdx = -1;
  clearSpotlightHighlight();
  document.getElementById('spot-dim')?.classList.add('hidden');
  document.getElementById('spot-card')?.classList.add('hidden');
  SFX.tap();
}
function disableSpotlightTutorial() {
  closeSpotlight();
  disableTutorial();
}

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
function openTutorialForCurrentPage() {
  showTutorial(getCurrentTutorialKey());
  SFX.tap();
}
function closeTutorial() {
  document.getElementById('tut-pop').classList.add('hidden'); SFX.tap();
}
function disableTutorial() {
  tutorialOn = false;
  try { localStorage.setItem('skref_tut', '0'); } catch (e) {}
  syncTutorialUI();
  document.getElementById('tut-pop').classList.add('hidden'); SFX.tap();
}
function enableTutorial() {
  tutorialOn = true;
  try { localStorage.setItem('skref_tut', '1'); } catch (e) {}
  syncTutorialUI();
  document.getElementById('tut-pop').classList.add('hidden'); SFX.tap();
}

