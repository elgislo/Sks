// ============================================================================
// 6. GAME STATE, HISTORY ARROWS, MOHOST (6 SVIÐ) & MOHO ÁHUGALISTI DECKBUILDER
// ============================================================================
let S = null;
let HIST = [];
let histIdx = -1;

// Erfiðleikastig: 'novice' (Nýliði — sjálfvirk skráning í viðtölum) | 'ot' (Iðjuþjálfi — handvirkt mat)
let gameDifficulty = 'novice';
try {
  const savedDiff = localStorage.getItem('skref_diff');
  if (savedDiff === 'novice' || savedDiff === 'ot') gameDifficulty = savedDiff;
} catch (e) {}
// Hve erfiður leikurinn sjálfur er, óháð Nýliða/Iðjuþjálfa: létt er fyrir fólk sem er óvant tölvuleikjum.
// Tölurnar eru þar sem þær eru notaðar: TOL.lett (spilaborð), LETT (Stiginn), EF_HU_LETT (Hugsanirnar), EF_MV_LETT (Síminn)
let leikLett = false;
try { leikLett = localStorage.getItem('skref_lett') === '1'; } catch (e) {}
function erLett() { return S && typeof S.lett === 'boolean' ? S.lett : leikLett; }
// Hvort nýja spilaborðið (table_v4.js) er notað þegar næsti dagur byrjar. SVINDL → Spilaborð
let bord4Val = true;
try { bord4Val = localStorage.getItem('skref_bord') !== 'gamalt'; } catch (e) {}
function bord4Nytt() { return bord4Val; }
// Dagur sem er hafinn heldur sínu borði; annars ræður rofinn
function bord4Virkt() { return S && S.tv2 ? !!S.tv2.v4 : bord4Val; }
let diffModalForStart = false;
let diffPendingChoice = null, diffPendingLett = null;

function isNoviceMode() {
  return ((S && S.difficulty) || gameDifficulty) === 'novice';
}

function syncDifficultyUI() {
  const isOt = !isNoviceMode();
  const label = (isOt ? '🩺 IÐJUÞJÁLFI' : '🌱 NÝLIÐI') + (erLett() ? ' · LÉTT' : '');
  const topBtn = document.getElementById('btn-diff-top');
  if (topBtn) {
    topBtn.textContent = label;
    topBtn.classList.toggle('is-ot', isOt);
  }
  const mobBtn = document.getElementById('btn-diff-mob');
  if (mobBtn) {
    mobBtn.textContent = label;
    mobBtn.classList.toggle('is-ot', isOt);
  }
}

const DIFF_DESCRIPTIONS = {
  novice: '<strong>Nýliði:</strong> Leikurinn fyllir út MOHOST-sviðin fyrir þig þegar þú svarar vel í viðtölum. Þú velur {sjálfur|sjálf|sjálft} áhugamál og félagslegt umhverfi.',
  ot: '<strong>Iðjuþjálfi:</strong> Þú lest {sjálfur|sjálf|sjálft} í svör skjólstæðingsins og fyllir út allt matsblaðið.',
  lett: '<strong>Létt:</strong> Áskorun dagsins er auðveldari og smáleikirnir hægari. Reglurnar eru þær sömu.',
  venjulegt: '<strong>Venjulegt:</strong> Full áskorun og hraðari smáleikir. Þú vinnur ekki alla daga.'
};

kynja(DIFF_DESCRIPTIONS);

function openDifficultyModal(forStart = false) {
  diffModalForStart = !!forStart;
  diffPendingChoice = forStart ? null : (isNoviceMode() ? 'novice' : 'ot');
  diffPendingLett = forStart ? null : erLett();
  const titleEl = document.getElementById('diff-pop-title');
  const cancelBtn = document.getElementById('btn-diff-cancel');
  if (titleEl) titleEl.textContent = forStart ? 'Tvær spurningar áður en vaktin hefst' : 'Breyta erfiðleika';
  if (cancelBtn) cancelBtn.textContent = forStart ? 'Til baka' : 'Loka';
  renderDifficultyModalState();
  document.getElementById('diff-pop')?.classList.remove('hidden');
  if (typeof SFX !== 'undefined') SFX.tap();
}

function selectDifficultyOption(mode) {
  diffPendingChoice = mode === 'ot' ? 'ot' : 'novice';
  renderDifficultyModalState();
  if (typeof SFX !== 'undefined') SFX.tap();
}

function selectLettOption(lett) {
  diffPendingLett = !!lett;
  renderDifficultyModalState();
  if (typeof SFX !== 'undefined') SFX.tap();
}

function renderDifficultyModalState() {
  const bNov = document.getElementById('diff-opt-novice');
  const bOt = document.getElementById('diff-opt-ot');
  const descEl = document.getElementById('diff-desc-box');
  const confBtn = document.getElementById('btn-diff-confirm');
  if (bNov) bNov.classList.toggle('selected', diffPendingChoice === 'novice');
  if (bOt) bOt.classList.toggle('selected', diffPendingChoice === 'ot');
  document.getElementById('diff-opt-lett')?.classList.toggle('selected', diffPendingLett === true);
  document.getElementById('diff-opt-venjulegt')?.classList.toggle('selected', diffPendingLett === false);
  const lettVal = diffPendingLett === null ? null : diffPendingLett ? 'lett' : 'venjulegt', buid = !!(diffPendingChoice && lettVal);
  if (descEl) {
    descEl.innerHTML = [diffPendingChoice, lettVal].filter(Boolean).map(k => `<p>${DIFF_DESCRIPTIONS[k]}</p>`).join('')
      + `<p>${buid ? 'Þú getur breytt þessu hvenær sem er.' : 'Veldu eitt úr hvorri röð.'}</p>`;
  }
  if (confBtn) {
    confBtn.disabled = !buid;
    confBtn.textContent = !buid ? 'VELDU EITT ÚR HVORRI RÖÐ' : diffModalForStart ? '▶ BYRJA' : '✓ STAÐFESTA';
  }
}

function closeDifficultyModal() {
  document.getElementById('diff-pop')?.classList.add('hidden');
  if (typeof SFX !== 'undefined') SFX.tap();
}

function confirmDifficultySelection() {
  if (!diffPendingChoice || diffPendingLett === null) return;
  gameDifficulty = diffPendingChoice; leikLett = diffPendingLett;
  try { localStorage.setItem('skref_lett', leikLett ? '1' : '0'); } catch (e) {}
  try { localStorage.setItem('skref_diff', gameDifficulty); } catch (e) {}
  if (S) { S.difficulty = gameDifficulty; S.lett = leikLett; }
  syncDifficultyUI();
  document.getElementById('diff-pop')?.classList.add('hidden');
  if (diffModalForStart) {
    diffModalForStart = false;
    beginCareerAfterDifficulty();
  } else {
    if (typeof SFX !== 'undefined') SFX.trait(2);
    if (S && S.phase !== 'title') render(true);
  }
}

const DOM_META = {
  vol:  { icon:'🔥', short:'Hvatning',  pillar:'Vilji',          full:'Hvatning til iðju (Motivation)',             cls:'dom-vol',  col:'#f59e0b' },
  pat:  { icon:'🔄', short:'Mynstur',   pillar:'Vanamynstur',    full:'Iðjumynstur (Pattern of Occupation)',        cls:'dom-pat',  col:'#a855f7' },
  comm: { icon:'💬', short:'Samskipti', pillar:'Framkvæmdageta', full:'Samskiptafærni (Communication)',             cls:'dom-comm', col:'#f472b6' },
  proc: { icon:'🧩', short:'Úrvinnsla', pillar:'Framkvæmdageta', full:'Úrvinnslufærni (Process Skills)',            cls:'dom-proc', col:'#2dd4bf' },
  mot:  { icon:'🚶', short:'Hreyfing',  pillar:'Framkvæmdageta', full:'Hreyfifærni (Motor Skills)',                 cls:'dom-mot',  col:'#10b981' },
  env:  { icon:'🏠', short:'Umhverfi',  pillar:'Umhverfi',       full:'Umhverfi (Environment)',                     cls:'dom-env',  col:'#38bdf8' }
};

const ADAPT_META = {
  env:    { stamp:'🏠 UMHV.', name:'Umhverfisaðlögun',  cmopLens:'env',    desc:'−10% álag & +20% kraftur á 🏠 Umhverfis-degi' },
  occ:    { stamp:'🛠️ IÐJA',  name:'Stigbreytt iðja',   cmopLens:'occ',    desc:'+6 kraftur, −5% álag & +20% á 🛠️ Iðju-degi' },
  person: { stamp:'🧠 FÆRNI', name:'Færni- & orkuvernd',cmopLens:'person', desc:'−8% álag, +1 spil & +20% á 🧠 Manneskju-degi' }
};

function buildClientTraits() {
  const c = ACTIVE_CLIENT || {};
  const mp = c.mohoProfile || {};
  const ints = (c.trueInterests || ['manual', 'adl']).map(k => INTEREST_META[k]?.short || k).join('/');
  const valObj = mp.value || {
    code: 'GILDI: SJÁLFSTÆÐI',
    rule: 'Gildisspil: +5 & +1% Traust'
  };
  const roleObj = mp.role || {
    code: `HLUTVERK: ${(c.job || 'FAGMAÐUR').toUpperCase()}`,
    rule: 'Hlutverksspil: +5'
  };
  return [
    { id:'interests', code:`ÁHUGI: ${ints.toUpperCase()}`, rule:'Áhugaspil: +6', kind:'riasec', help:'interests', revealed:false, locked:false },
    { id:'value',     code:valObj.code,                    rule:valObj.rule,    kind:'ocean',  help:'moho',      revealed:false, locked:false },
    { id:'role',      code:roleObj.code,                   rule:roleObj.rule,   kind:'ocean',  help:'habits',    revealed:false, locked:false }
  ];
}

// Bónus MOHO-kortsins í orðum. Nýja borðið gefur XP (xpGildi í table_v4.js); t.rule lýsir gamla borðinu
function traitRegla(t) {
  if (!bord4Virkt()) return t.rule;
  return { interests: 'Áhugaspil: +1 XP', value: 'Gildisspil: +1 XP & +1% Traust', role: 'Hlutverksspil: +1 XP' }[t.id] || t.rule;
}

function init() {
  HIST = []; histIdx = -1;
  nyStada();
  render();
}

// Ný og óskrifuð staða fyrir ACTIVE_CLIENT
function nyStada() {
  const initM = { vol: 36, pat: 34, comm: 40, proc: 48, mot: 30, env: 30, ...(ACTIVE_CLIENT.mohostInit || {}) };
  const trueM = {};
  MOHOST_KEYS.forEach(k => {
    trueM[k] = (ACTIVE_CLIENT.trueMohost && ACTIVE_CLIENT.trueMohost[k]) || riaf(initM[k]);
  });

  S = {
    playerName: 'Iðjuþjálfi', difficulty: gameDifficulty, lett: leikLett, day: 1, maxDays: ACTIVE_CLIENT.maxDays, maxRelapses: ACTIVE_CLIENT.maxRelapses, phase: 'title',
    refRejected: false,
    interviewSub: 'qa', askedIds: [], solvedIds: [], missedIds: [], clues: [], activeQId: null, activeReplyOrder: [0,1,2,3],
    dlgSpeaker: `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age})`, dlgSpeakerCls: '', dlgText: '', dlgFb: null, showPeer: false,

    // 6-sviða MOHOST skimun + MOHO Áhugalisti (5 flokkar) + Félagsþörf
    mohost: { ...initM },
    mohostTrue: { ...trueM },
    guessMohost: { vol: null, pat: null, comm: null, proc: null, mot: null, env: null },
    mohostRev: { vol: false, pat: false, comm: false, proc: false, mot: false, env: false },
    mohostDayStartCode: { vol: riaf(initM.vol), pat: riaf(initM.pat), comm: riaf(initM.comm), proc: riaf(initM.proc), mot: riaf(initM.mot), env: riaf(initM.env) },

    guessInterests: [],
    interestsRev: [],
    guessSocialPref: null,
    socialPrefRev: false,
    valueRev: false,
    roleRev: false,

    // MOHO: Trú á eigin áhrifamátt (Personal Causation: 'low' | 'steady' | 'strong') & Venjur (Habits)
    personalCausation: (ACTIVE_CLIENT.mohoProfile && ACTIVE_CLIENT.mohoProfile.initCausation) || 'low',
    pcFlowProgress: 0,
    seenLowCausationTip: false,
    cardPlayCounts: {},

    diagConfirmed: false,
    fuDiagDoneDay: 0,
    deduceAttempted: false,
    pendingCurses: [],
    testedMismatches: [],
    unlockedTools: (ACTIVE_CLIENT.copingTools || []).filter(t => t.starter).map(t => t.id),
    toolUnlockedDay: {},
    usedToolsToday: [],
    winStreak: 0, totalStars: 0, momentumNext: false, tv2: null,
    enablementNextDay: { loadReduction: 0, firstHandBonus: 0 },
    advocacyDone: [],
    useOfSelf: { collaborative: 0, empathetic: 0, prescriptive: 0, directive: 0 },
    dayHistory: [],

    relapseScenarioIdx: 0, relapseOptOrder: [0,1,2], relapseRejectedIdxs: [], relapseFb: null, relapseDone: false, relapseRewardCardId: null, relapseToolId: null,
    firstRelapseChallengeDay: null,
    crisisUsed: false, crisisStep: 0, crisisOptOrder: [0,1,2], crisisSaved: false,
    tblBubble: null,
    lastDeckSwaps: [],
    fuScene: null, fuLineIdx: 0, fuChoiceDone: false, fuReactionText: '', fuSub: null,
    mood: 'tired', trust: 50, relapses: 0,
    copmInit: ACTIVE_CLIENT.copmInit, copmInitPerf: ACTIVE_CLIENT.copmInit, copmInitSat: ACTIVE_CLIENT.copmInit, copm: ACTIVE_CLIENT.copmInit,
    copmPerf: ACTIVE_CLIENT.copmInit, copmSat: ACTIVE_CLIENT.copmInit,
    copmActiveGoals: [], // [{ id, importance, initP, initS, p, s, prevP, prevS, plays, flowPlays, xp, stage, forced, dayAdded }]
    copmMode: 'pick', copmStep: 'stigi', copmPickSel: [], copmPickOrder: [], copmNegoTargetId: null, copmLastResult: null, copmJustEvolvedIds: [],
    copmPickDaysDone: [], copmReassessDaysDone: [], pendingCopmReassess: false, copmPendingGoalId: null, stigiBjargradKynnt: false, relapsesAtLastCopm: 0,
    morningEmailDoneDays: [], attemptedMorningEmailIds: [], emailTalkId: null, emailStep: 0, emailOptOrder: [], emailThread: [], emailFb: null, emailDone: false, emailUnlocked: false,
    coreProjectUnlocked: false, coreProjectSteps: 0, coreProjectDone: false, corePlaysCount: 0,
    traits: buildClientTraits(),
    coreUnlocked: false,
    seenTut: [],
    deck: [],
    score: 0, target: 240, load: 18, turn: 1, maxTurns: 4,
    drawPile: [], hand: [], discard: [],
    selUid: null, busy: false, lastOutcome: 'none', hitZoneCount: 0, flowStreak: 0,
    rewChoices: [], rewIsCoreUnlock: false, rewBoxDone: false, rewSpinDone: false,
    lastDaySummary: null,
    // Eflingartíminn: S.ef = staða kvöldsins (enablement.js), wsResult = niðurstaða áhrifafallanna
    // (executeAuto* í workshop.js), efTalpunktar = talpunktar Málsvarnar (3 stig) sem heyrast síðar,
    // efVogNotad = ♥-verk Samstarfs sem hafa komið (enablement_vogin.js)
    ef: null, wsResult: null, efTalpunktar: {}, efVogNotad: [],
    adaptLog: [], coachLog: [], advocacyLog: [], endResult: null,
    clientId: ACTIVE_CLIENT.id, vika: null          // vika: margir skjólstæðingar í einu, sjá vikan.js
  };
}

function getActiveQ() {
  if (!S || !S.activeQId) return null;
  return [...INTERVIEW_QS, ...EXTRA_CLUE_QS].find(q => q.id === S.activeQId) || null;
}
function shuffleReplyOrder(len = 4) {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function getComplaintForCard(def) {
  const mc = (ACTIVE_CLIENT && ACTIVE_CLIENT.mismatchComplaints) || {};
  const reason = getMismatchReason(def);
  if (reason && mc[reason]) return mc[reason];
  return mc.interest || '„Þetta passar illa við mig eins og staðan er núna.“';
}

function recordUseOfSelf(tier) {
  if (!S || !S.useOfSelf) return;
  if (tier === 'best') S.useOfSelf.collaborative++;
  else if (tier === 'good') S.useOfSelf.empathetic++;
  else if (tier === 'wrong') S.useOfSelf.prescriptive++;
  else if (tier === 'very_wrong' || tier === 'worst') S.useOfSelf.directive++;
}

function getUseOfSelfSummary() {
  const u = (S && S.useOfSelf) || { collaborative: 0, empathetic: 0, prescriptive: 0, directive: 0 };
  const good = u.collaborative + u.empathetic;
  const bad = u.prescriptive + u.directive;
  if (u.collaborative >= 3 && u.directive === 0) {
    return { style: 'Samstarfsmiðaður & hlustandi', col: '#4ade80', bonusTrust: true,
      note: 'Þú nýttir sjálfið á skjólstæðingsmiðaðan hátt — jafningjasamband, virk hlustun og virðing fyrir mörkum. Skjólstæðingur er opnari fyrir Málsvörn og Fræðslu.' };
  }
  if (u.directive >= 2) {
    return { style: 'Stjórnsamur / of hratt', col: '#fb7185', bonusTrust: false,
      note: 'Þú greipst oftar of fljótt til skipana eða ásakana. Í CMOP-E þarf hlýju og jafningjasamband (*Therapeutic Use of Self*) til að byggja traust.' };
  }
  if (good >= bad) {
    return { style: 'Hlýr & styðjandi', col: '#facc15', bonusTrust: false,
      note: 'Hlý og traustvekjandi nálgun. Opnari spurningar gefa skjólstæðingnum enn meira rými til að eiga eigin lausnir.' };
  }
  return { style: 'Í mótun', col: '#94a3b8', bonusTrust: false,
    note: 'Haltu áfram að hlusta á forsendum skjólstæðings áður en þú leggur til lausnir.' };
}

// Temporary Back / Forward review navigation
function pushHistory() {
  try {
    const snap = JSON.stringify(S);
    if (histIdx >= 0 && HIST[histIdx] === snap) { updateHistoryButtons(); return; }
    HIST = HIST.slice(0, histIdx + 1);
    HIST.push(snap);
    if (HIST.length > 60) HIST.shift();
    histIdx = HIST.length - 1;
    updateHistoryButtons();
  } catch (e) {}
}
function updateHistoryButtons() {
  const bBack = document.getElementById('btn-hist-back');
  const bFwd = document.getElementById('btn-hist-fwd');
  if (bBack) bBack.disabled = histIdx <= 0;
  if (bFwd) bFwd.disabled = histIdx < 0 || histIdx >= HIST.length - 1;
}
function navHistory(dir) {
  const next = histIdx + dir;
  if (next < 0 || next >= HIST.length) return;
  histIdx = next;
  S = JSON.parse(HIST[histIdx]);
  if (S.clientId && S.clientId !== ACTIVE_CLIENT.id) setActiveClient(S.clientId);
  S.busy = false;
  SFX.tap();
  render(true);
  updateHistoryButtons();
}

// ============================================================================
// DECKBUILDER: MOHO ÁHUGALISTI (6 IÐJUSPIL) + 2 GRUNNSPIL + HINDRANIR
// (Styrkur spilanna kemur úr MOHOST FAIR-stiginu, ekki úr aðskildum MOHOST-spilum!)
// ============================================================================
function syncDeckFromDiagnosis() {
  const slots = [];
  const soc = S.guessSocialPref || 'solo';
  const chosenInts = (S.guessInterests && S.guessInterests.length) ? [...S.guessInterests] : [];
  // Ef spilarinn skildi Áhugalista eftir auðan í byrjun, bætum við 1 hlutlausum daglegra-athafna flokki (ADL)
  const effectiveInts = chosenInts.length ? chosenInts : ['adl'];

  effectiveInts.slice(0, 2).forEach((intKey, iIdx) => {
    const ids = getStarterCardsForInterest(intKey, soc);
    ids.forEach((cid, cIdx) => {
      slots.push({ slotKey: `int_${iIdx}_${cIdx}`, id: cid });
    });
  });

  const swaps = [];
  if (S.deck.length === 0) {
    slots.forEach((sl, idx) => {
      S.deck.push({ uid: `st_${S.clientId}_${sl.slotKey}_${idx}`, id: sl.id, adapted: false, slotKey: sl.slotKey });
    });
    if (vikaVirk()) vikaSaekjaStokk(S.clientId);
    [['breather', 'gen_breather'], ['steps', 'gen_steps']].forEach(([k, id]) => { if (!S.deck.some(d => d.id === id)) S.deck.push({ uid: `st_base_${k}`, id, adapted: false, slotKey: `base_${k}` }); });
    const sc = ACTIVE_CLIENT.starterCurses || ['curse_clutter', 'curse_clutter'];
    sc.forEach((cid, i) => S.deck.push({ uid: `cur_init_${i}_${Date.now()}`, id: cid, adapted: false }));
    if (S.pendingCurses && S.pendingCurses.length) {
      S.pendingCurses.forEach((cid, i) => S.deck.push({ uid: `cur_pend_${i}_${Date.now()}`, id: cid, adapted: false }));
      S.pendingCurses = [];
    }
    if (S.coreProjectUnlocked && ACTIVE_CLIENT.coreProject && !S.deck.some(d => d.id === ACTIVE_CLIENT.coreProject.cardId)) {
      S.deck.push({ uid: `core_proj_${ACTIVE_CLIENT.coreProject.cardId}`, id: ACTIVE_CLIENT.coreProject.cardId, adapted: false });
    }
  } else {
    const newKeys = new Set(slots.map(s => s.slotKey));
    slots.forEach((sl) => {
      const existing = S.deck.find(d => d.slotKey === sl.slotKey);
      if (existing) {
        if (existing.id !== sl.id) {
          swaps.push(`${CARDS[existing.id]?.name || existing.id} → ${CARDS[sl.id]?.name || sl.id}`);
          existing.id = sl.id;
        }
      } else {
        S.deck.push({ uid: `st_${S.clientId}_${sl.slotKey}_${Date.now()}`, id: sl.id, adapted: false, slotKey: sl.slotKey });
        swaps.push(`+ ${CARDS[sl.id]?.name || sl.id}`);
      }
    });
    // Fjarlægja gömul interest-slot sem voru fjarlægð ef færri en 2 áhugamál valin
    S.deck = S.deck.filter(d => !d.slotKey || !d.slotKey.startsWith('int_') || newKeys.has(d.slotKey));
  }
  S.lastDeckSwaps = swaps;
  return swaps;
}

// Eina leiðin til að lesa nafnið úr titilskjánum: fjarlægir tákn sem HTML túlkar, því S.playerName fer í innerHTML.
function readPlayerName() {
  const raw = document.getElementById('ot-name-input')?.value || '';
  return raw.replace(/[<>&]/g, '').trim();
}

function beginCareer() {
  if (vantarKyn()) return;
  S.playerName = readPlayerName() || 'Iðjuþjálfi';
  openDifficultyModal(true);
}

function beginCareerAfterDifficulty() {
  S.playerName = readPlayerName() || S.playerName || 'Iðjuþjálfi';
  S.difficulty = gameDifficulty; S.lett = leikLett;
  hefjaViku();
  S.phase = 'referral'; S.refRejected = false;
  SFX.slam(); render();
}

function renderReferral() {
  if (typeof drawCrtClientPortrait === 'function') drawCrtClientPortrait(document.getElementById('ref-port'), 'tired', false);
  else drawClientPortrait(document.getElementById('ref-port'), 'tired', false);
  const stamp = document.getElementById('ref-stamp');
  if (stamp) stamp.classList.remove('show', 'rej');
  const r = ACTIVE_CLIENT.referral;
  document.getElementById('ref-name-tag').textContent = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} ára)`;
  document.getElementById('ref-job-tag').textContent = `${ACTIVE_CLIENT.job} • Úthlutaður tími: ${ACTIVE_CLIENT.maxDays} dagar`;
  document.getElementById('ref-meta').innerHTML = `
    <div><strong>TILVÍSANDI LÆKNIR</strong><br>${r.from}</div>
    <div><strong>GREINING / KÓÐI</strong><br>${r.icd}</div>
    <div><strong>BIÐLISTI</strong><br>${r.urgency}</div>
    <div><strong>TÍMARAMMI</strong><br>${r.duration}</div>
  `;
  document.getElementById('ref-jargon').textContent = r.jargon;
  const rejEl = document.getElementById('ref-reject-msg');
  if (S.refRejected) {
    rejEl.classList.remove('hidden');
    rejEl.innerHTML = `<strong>📩 Yfirmaður á Færibandinu:</strong> „Heyrðu ${S.playerName}, biðlistinn hjá okkur er yfirfullur og enginn annar á vakt getur tekið þessa tilvísun í dag. Tilvísunin færist beint aftur í innhólfið þitt — vinsamlegast samþykktu hana og byrjaðu 1. viðtal.“`;
  } else {
    rejEl.classList.add('hidden');
  }
}

let refStampBusy = false;
function acceptReferral() {
  if (refStampBusy) return;
  const stamp = document.getElementById('ref-stamp');
  SFX.slam();
  const goInit = () => {
    S.phase = 'init_dlg'; S.interviewSub = 'qa'; S.refRejected = false;
    S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} • ${ACTIVE_CLIENT.job.toUpperCase()})`;
    S.dlgSpeakerCls = ''; S.dlgFb = null;
    S.dlgText = typeof ACTIVE_CLIENT.openingGreeting === 'function'
      ? ACTIVE_CLIENT.openingGreeting(S.playerName)
      : kyn(`„{Sæll|Sæl|Sælt} ${S.playerName}… takk fyrir að taka á móti mér.“`);
    render();
  };
  if (stamp) {
    refStampBusy = true;
    stamp.textContent = 'SAMÞYKKT';
    stamp.classList.remove('rej');
    stamp.classList.add('show');
    setTimeout(() => { refStampBusy = false; stamp.classList.remove('show'); goInit(); }, 420);
    return;
  }
  goInit();
}

function rejectReferral() {
  if (refStampBusy) return;
  S.refRejected = true;
  SFX.crash();
  render();
  const stamp = document.getElementById('ref-stamp');
  if (stamp) {
    stamp.textContent = 'HAFNAÐ';
    stamp.classList.add('rej', 'show');
    setTimeout(() => stamp.classList.remove('show'), 700);
  }
}

function restart() { SFX.tap(); setActiveClient(VIKA_KOMA[0].id); init(); }

// FAIR kvarðinn úr MOHOST (Parkinson et al., 2006 — bók bls. 124–125)
function riaf(v) { return v < 32 ? 'R' : v < 48 ? 'I' : v < 65 ? 'A' : 'F'; }
function mohoLevel(v) {
  if (v < 32) return { code:'R', label:'R • Hamlar',    short:'R', desc:'Restricts — kemur verulega í veg fyrir daglega þátttöku', col:'#fb7185', mult:0.70 };
  if (v < 48) return { code:'I', label:'I • Hindrar',   short:'I', desc:'Inhibits — krefst mikillar fyrirhafnar í þátttöku',       col:'#f59e0b', mult:0.85 };
  if (v < 65) return { code:'A', label:'A • Leyfir',    short:'A', desc:'Allows — nægir til að leyfa daglega þátttöku',            col:'#a3e635', mult:1.00 };
  return           { code:'F', label:'F • Auðveldar', short:'F', desc:'Facilitates — styður virkt við og auðveldar þátttöku',    col:'#4ade80', mult:1.25 };
}

function getMohostStrengthMult(domainKey) {
  if (!domainKey || !S || !S.mohost || S.mohost[domainKey] === undefined) return 1.0;
  return mohoLevel(Math.round(S.mohost[domainKey])).mult;
}

// Sýnileiki styrks: Ef MOHOST-sviðið var metið rétt sérðu styrkinn; ef rangt/ómetið birtist ?
function isMohostDomainKnown(domainKey) {
  if (!domainKey) return true;
  if (!S || S.phase === 'title' || S.phase === 'referral') return true;
  return !!(S.mohostRev && S.mohostRev[domainKey]);
}

// MOHO: Venjur (Habits — Vanamynstur)
const HABIT_THRESHOLD = 3;
function getCardHabitCount(cardId) {
  return (S && S.cardPlayCounts && S.cardPlayCounts[cardId]) || 0;
}
function isCardHabit(cardId) {
  return getCardHabitCount(cardId) >= HABIT_THRESHOLD;
}

// MOHO: Trú á eigin áhrifamátt (Personal Causation — Vilji)
function getPersonalCausationMeta(level) {
  const lv = level || (S && S.personalCausation) || 'low';
  if (lv === 'strong') {
    return {
      id: 'strong', icon: '⭐', short: 'Sterk trú', label: 'Sterk trú á áhrifamætti', col: '#fde047',
      desc: 'Öflug trú á eigin getu — öll Aðalverk fá +15% aukakraft!'
    };
  }
  if (lv === 'steady') {
    return {
      id: 'steady', icon: '💪', short: 'Stöðug trú', label: 'Stöðug trú á áhrifamætti', col: '#86efac',
      desc: 'Treystir sér í öll verkefni sjálfur! Fleiri sigrar lyfta trúnni á Sterkt stig.'
    };
  }
  return {
    id: 'low', icon: '🌱', short: 'Lág trú', label: 'Lág trú á áhrifamætti', col: '#fbbf24',
    desc: 'Örugg skref fyrst: þung Aðalverk þarf að para við Undirbúning (🔧) eða Ró (🌿) þar til árangur í Flæði byggir upp trúna.'
  };
}

function advancePersonalCausation(progressGain = 0, dayWon = false) {
  if (!S) return { promoted: false };
  const prev = S.personalCausation || 'low';
  const gain = (progressGain || 0) + (dayWon ? 2 : 0);
  S.pcFlowProgress = (S.pcFlowProgress || 0) + gain;
  let next = prev;
  if (next === 'low' && (S.pcFlowProgress >= 3 || (dayWon && (S.winStreak || 0) >= 2))) {
    next = 'steady';
  }
  if (next === 'steady' && (S.pcFlowProgress >= 7 || (dayWon && (S.winStreak || 0) >= 3))) {
    next = 'strong';
  }
  S.personalCausation = next;
  return { promoted: next !== prev, from: prev, to: next };
}

function dropPersonalCausationOnRelapse() {
  if (!S) return;
  if (S.personalCausation === 'strong') {
    S.personalCausation = 'steady';
    S.pcFlowProgress = 3;
  } else {
    S.personalCausation = 'low';
    S.pcFlowProgress = 0;
  }
}

// Hámark 1 MOHOST þrepahækkun á dag á hvert svið (umfram-XP bíður á brúninni!)
function getDailyMohostCap(domainKey) {
  const startCode = (S && S.mohostDayStartCode && S.mohostDayStartCode[domainKey]) || riaf(S.mohost[domainKey] || 30);
  if (startCode === 'R') return 47; // Má fara R -> I, stoppar rétt undir A (48)
  if (startCode === 'I') return 64; // Má fara I -> A, stoppar rétt undir F (65)
  return 100;                       // A -> F (eða F -> 100)
}

function applyMohostGain(domainKey, amount) {
  if (!S || !S.mohost || S.mohost[domainKey] === undefined || amount <= 0) {
    return { applied: 0, leveledUp: false, capped: false };
  }
  const before = S.mohost[domainKey];
  const oldLv = mohoLevel(Math.round(before));
  const cap = getDailyMohostCap(domainKey);
  const rawAfter = Math.min(100, before + amount);
  const capped = rawAfter > cap;
  const after = Math.min(cap, rawAfter);
  S.mohost[domainKey] = after;
  const newLv = mohoLevel(Math.round(after));
  return { applied: Math.round(after - before), leveledUp: newLv.code !== oldLv.code, oldLv, newLv, capped };
}

function mohostAvg() {
  const vals = MOHOST_KEYS.map(k => S.mohost[k] ?? 34);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}
function mohostGradCheck() {
  const letters = MOHOST_KEYS.map(k => riaf(Math.round(S.mohost[k] ?? 34)));
  const rCount = letters.filter(l => l === 'R').length;
  const iCount = letters.filter(l => l === 'I').length;
  const fCount = letters.filter(l => l === 'F').length;
  const ok = rCount === 0 && iCount === 0 && fCount >= 2;
  const label = ok
    ? '✅ Tilbúinn (Allt A/F, ≥2 F!)'
    : `${fCount}/2 F • ${rCount + iCount === 0 ? 'Allt A/F!' : `${rCount + iCount} í R/I`}`;
  return { ok, rCount, iCount, fCount, letters, label };
}

// COPM 3-þrepa stigbreyting (sjálfgefin vélræn gildi — markmiðstextar & svör búa í skjólstæðingaskrám!)
const COPM_TIER_META = {
  gentle: {
    id: 'gentle', name: 'Varlegt skref', minTrust: 0,
    loadMod: -4, baseMod: 0, needS1: 2, needS2: 3, comboS2: 0.15, comboS3: 0.30,
    sub: ''
  },
  balanced: {
    id: 'balanced', name: 'Passlegt skref', minTrust: 50,
    loadMod: 0, baseMod: 2, needS1: 3, needS2: 4, comboS2: 0.25, comboS3: 0.50,
    sub: ''
  },
  ambitious: {
    id: 'ambitious', name: 'Metnaðarfullt stökk', minTrust: 65,
    loadMod: 4, baseMod: 5, needS1: 3, needS2: 5, comboS2: 0.35, comboS3: 0.70,
    sub: ''
  }
};

// Sækir þrepagögn úr skjólstæðingaskrá (base → ACTIVE_CLIENT.copmTiers → gDef.tiers)
function getCopmTierInfo(gDef, tierKey) {
  const base = COPM_TIER_META[tierKey] || COPM_TIER_META.balanced;
  const clientTier = (typeof ACTIVE_CLIENT !== 'undefined' && ACTIVE_CLIENT && ACTIVE_CLIENT.copmTiers && ACTIVE_CLIENT.copmTiers[tierKey]) || null;
  const goalTier = (gDef && gDef.tiers && gDef.tiers[tierKey]) || null;
  return {
    ...base,
    ...(clientTier || {}),
    ...(goalTier || {}),
    id: base.id,
    name: (goalTier && goalTier.name) || (clientTier && clientTier.name) || base.name,
    sub: (goalTier && goalTier.sub !== undefined)
      ? goalTier.sub
      : ((clientTier && clientTier.sub !== undefined) ? clientTier.sub : base.sub)
  };
}

function evoNeededForStage(stage, goalState = null) {
  if (bord4Virkt()) return (BORD4_TOLUR.kubbar[(goalState && goalState.tier) || 'balanced'] || BORD4_TOLUR.kubbar.balanced)[stage - 1] || 0;
  const gDef = goalState && goalState.id ? getGoalDef(goalState.id) : null;
  const tier = (goalState && goalState.tier) ? getCopmTierInfo(gDef, goalState.tier) : COPM_TIER_META.balanced;
  return stage === 1 ? tier.needS1 : stage === 2 ? tier.needS2 : 0;
}
function goalStageFromP(p) { return p >= 7 ? 3 : p >= 4 ? 2 : 1; }
function getGoalDef(goalId) { return (ACTIVE_CLIENT.copmPool || []).find(g => g.id === goalId) || null; }
function getGoalState(goalId) { return (S && S.copmActiveGoals) ? (S.copmActiveGoals.find(g => g.id === goalId) || null) : null; }

function getOccupationalBalanceInfo() {
  const goals = (S && S.copmActiveGoals) || [];
  const areas = new Set(goals.map(g => getGoalDef(g.id)?.area).filter(Boolean));
  const count = areas.size;
  return {
    areas: [...areas],
    count,
    balanced: goals.length >= 2 && count >= 2,
    fullBalance: count >= 3
  };
}

function syncCopmAvg() {
  if (!S) return;
  const list = S.copmActiveGoals || [];
  if (list.length > 0) {
    const initP = list.reduce((a, g) => a + g.initP, 0) / list.length;
    const initS = list.reduce((a, g) => a + g.initS, 0) / list.length;
    const avgP = list.reduce((a, g) => a + g.p, 0) / list.length;
    const avgS = list.reduce((a, g) => a + g.s, 0) / list.length;
    S.copmInitPerf = +initP.toFixed(1);
    S.copmInitSat = +initS.toFixed(1);
    S.copmInit = +(((initP + initS) / 2)).toFixed(1);
    S.copmPerf = +avgP.toFixed(1);
    S.copmSat = +avgS.toFixed(1);
    S.copm = +(((avgP + avgS) / 2)).toFixed(1);
  } else {
    S.copm = +(((S.copmPerf + S.copmSat) / 2)).toFixed(1);
  }
}
function copmGainPerf() { return +(S.copmPerf - (S.copmInitPerf ?? S.copmInit)).toFixed(1); }
function copmGainSat() { return +(S.copmSat - (S.copmInitSat ?? S.copmInit)).toFixed(1); }
function copmGain() { return Math.max(0, +(S.copm - S.copmInit).toFixed(1)); }
function copmGradOk() { return copmGainPerf() >= 2.0 && copmGainSat() >= 2.0; }

// Full útskrift: MOHOST, COPM og nógu margir unnir dagar. Vanti eitthvað fær vikan opinn endi, aldrei tap.
const UTSKRIFT_SIGRAR = 3;
function dagarUnnir() {
  return new Set((S.dayHistory || []).filter(h => h.outcome === 'zone_win' || h.outcome === 'win').map(h => h.day)).size;
}
function utskriftOk() { return mohostGradCheck().ok && copmGradOk() && dagarUnnir() >= UTSKRIFT_SIGRAR; }

function allDiagConfirmed() {
  const mOk = MOHOST_KEYS.every(k => S.mohostRev[k]);
  const iOk = (ACTIVE_CLIENT.trueInterests || []).every(i => S.interestsRev.includes(i));
  return mOk && iOk && !!S.socialPrefRev;
}

let blTick = 0;
setInterval(() => {
  blTick = (blTick + 1) % 22;
  if (!S) return;
  const blink = blTick === 0;
  if (S.phase === 'referral') {
    if (typeof drawCrtClientPortrait === 'function') drawCrtClientPortrait(document.getElementById('ref-port'), 'tired', blink);
    else drawClientPortrait(document.getElementById('ref-port'), 'tired', blink);
  }
  if (S.phase === 'email') {
    if (typeof drawCrtClientPortrait === 'function') drawCrtClientPortrait(document.getElementById('email-port'), S.mood || 'anxious', blink);
    else drawClientPortrait(document.getElementById('email-port'), S.mood || 'anxious', blink);
  }
  if ((S.phase === 'init_dlg' || S.phase === 'fu_dlg' || S.phase === 'crisis' || S.phase === 'copm') && !document.body.classList.contains('in-deduce')) {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(blink);
  }
  if (S.phase === 'reward' || (S.phase === 'workshop' && (document.body.classList.contains('pc-mode') || (S.ef && S.ef.active)))) {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(blink);
  }
  if (S.phase === 'table') {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(blink);
  }
  if (S.phase === 'end') drawClientPortrait(document.getElementById('end-port'), S.endResult === 'graduated' ? 'interested' : S.endResult === 'opinn' ? 'thinking' : 'tired', blink);
}, 180);
