// ============================================================================
// 6. GAME STATE, HISTORY ARROWS (TEMP REVIEW TOOL) & HIDDEN DECKBUILDER
// ============================================================================
let S = null;
let HIST = [];
let histIdx = -1;

function init() {
  HIST = []; histIdx = -1;
  S = {
    playerName: 'Iðjuþjálfi', day: 1, maxDays: ACTIVE_CLIENT.maxDays, maxRelapses: ACTIVE_CLIENT.maxRelapses, phase: 'title',
    refRejected: false,
    interviewSub: 'qa', askedIds: [], solvedIds: [], missedIds: [], clues: [], activeQId: null, activeReplyOrder: [0,1,2,3],
    dlgSpeaker: `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age})`, dlgSpeakerCls: '', dlgText: '', dlgFb: null, showGylfi: false,
    guessOcean: { O: null, C: null, E: null, A: null, N: null },
    oceanTrue: { ...ACTIVE_CLIENT.trueOcean },
    oceanRev: { O: false, C: false, E: false, A: false, N: false },
    guessRiasec: [],
    riasecRev: [], // Individual confirmed green RIASEC letters
    diagConfirmed: false, // Day 1 initial assessment confirmed
    fuDiagDoneDay: 0, // Tracks follow-up assessment update per day (separate from Day 1 initial!)
    deduceAttempted: false, // Highlights missing rows if user taps Staðfesta before finishing
    pendingCurses: [], // Curses earned in Day 1 interview before deck is built
    testedMismatches: [], // Card IDs already tested and discovered to clash with client!
    unlockedTools: (ACTIVE_CLIENT.copingTools || []).filter(t => t.starter).map(t => t.id), // Starts with 1 character-specific starter bjargráð!
    usedToolsToday: [],
    winStreak: 0, totalStars: 0, momentumNext: false, tv2: null,
    relapseScenarioIdx: 0, relapseOptOrder: [0,1,2], relapseRejectedIdxs: [], relapseFb: null, relapseDone: false, relapseRewardCardId: null,
    crisisUsed: false, crisisStep: 0, crisisOptOrder: [0,1,2], crisisSaved: false,
    tblBubble: null, // { text, calm } live chat bubble on Card Table
    lastDeckSwaps: [],
    fuScene: null, fuLineIdx: 0, fuChoiceDone: false, fuReactionText: '', fuSub: null,
    mood: 'tired', trust: 50, relapses: 0, copmInit: ACTIVE_CLIENT.copmInit, copmInitPerf: ACTIVE_CLIENT.copmInit, copmInitSat: ACTIVE_CLIENT.copmInit, copm: ACTIVE_CLIENT.copmInit,
    copmPerf: ACTIVE_CLIENT.copmInit, copmSat: ACTIVE_CLIENT.copmInit,
    copmActiveGoals: [], // Active chosen COPM Goal Cards [{ id, initP, initS, p, s, prevP, prevS, plays, flowPlays, stage, dayAdded }]
    copmMode: 'pick', copmPickSel: [], copmPickOrder: [], copmLastResult: null, copmJustEvolvedIds: [],
    copmPickDaysDone: [], copmReassessDaysDone: [], relapsesAtLastCopm: 0,
    coreProjectUnlocked: false, coreProjectSteps: 0, coreProjectDone: false, corePlaysCount: 0,
    mohost: { ...ACTIVE_CLIENT.mohostInit },
    traits: [
      { id:'ri', code:`RIASEC: ${ACTIVE_CLIENT.trueRiasec.join('/')}`, rule:`${ACTIVE_CLIENT.trueRiasec.join('/')} spil: +15`, kind:'riasec', help:'riasec', revealed:false, locked:false },
      { id:'c_high', code:'OCEAN C: HÁTT', rule:'Skipulag → ×1.5', kind:'ocean', help:'ocean', revealed:false, locked:false },
      { id:'e_low', code:'OCEAN E: LÁGT', rule:'Einvera: +10', kind:'ocean', help:'ocean', revealed:false, locked:false }
    ],
    coreUnlocked: false, // Unlocks Kjarnaiðjuspil AFTER winning Day 1!
    seenTut: [],
    deck: [],
    score: 0, target: 110, load: 20, turn: 1, maxTurns: 3, energy: 3, maxEnergy: 3,
    prepBuff: false, threatDefused: false, drawPile: [], hand: [], discard: [],
    selUid: null, busy: false, lastOutcome: 'none', hitZoneCount: 0, flowStreak: 0,
    rewChoices: [], rewIsCoreUnlock: false, wsMode: 'adapt', wsStep: 'pick_card', wsTargetUid: null, wsProposals: [], wsClientNote: '', wsDone: false,
    adaptLog: [], burnLog: [], endResult: null
  };
  render();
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
  if (!def) return ACTIVE_CLIENT.mismatchComplaints.riasec;
  if (def.group === 'ocean') return ACTIVE_CLIENT.mismatchComplaints[def.catKey] || ACTIVE_CLIENT.mismatchComplaints.riasec;
  return ACTIVE_CLIENT.mismatchComplaints.riasec;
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
  S.busy = false;
  SFX.tap();
  render(true);
  updateHistoryButtons();
}

// Hidden deckbuilder: builds initial deck from OCEAN + RIASEC, OR silently swaps cards on re-assessment!
function syncDeckFromDiagnosis() {
  const slots = [];
  ['O','C','E','A','N'].forEach(k => {
    const val = S.guessOcean[k] || 'Mið';
    slots.push({ slotKey: `ocean_${k}`, id: getStarterCardForOcean(k, val) });
  });
  const r0 = S.guessRiasec[0] || 'R';
  const r1 = S.guessRiasec[1] || 'I';
  slots.push({ slotKey: 'riasec_0', id: getStarterCardForRiasec(r0) });
  slots.push({ slotKey: 'riasec_1', id: getStarterCardForRiasec(r1) });

  const swaps = [];
  if (S.deck.length === 0) {
    slots.forEach((sl, idx) => {
      S.deck.push({ uid: `st_${sl.slotKey}_${idx}`, id: sl.id, adapted: false, slotKey: sl.slotKey });
    });
    S.deck.push({ uid: 'st_base_breather', id: 'gen_breather', adapted: false, slotKey: 'base_breather' });
    S.deck.push({ uid: 'cur_init_1', id: 'curse_clutter', adapted: false });
    S.deck.push({ uid: 'cur_init_2', id: 'curse_clutter', adapted: false });
    if (S.pendingCurses && S.pendingCurses.length) {
      S.pendingCurses.forEach((cid, i) => S.deck.push({ uid: `cur_pend_${i}_${Date.now()}`, id: cid, adapted: false }));
      S.pendingCurses = [];
    }
    if (S.coreProjectUnlocked && ACTIVE_CLIENT.coreProject && !S.deck.some(d => d.id === ACTIVE_CLIENT.coreProject.cardId)) {
      S.deck.push({ uid: `core_proj_${ACTIVE_CLIENT.coreProject.cardId}`, id: ACTIVE_CLIENT.coreProject.cardId, adapted: false });
    }
  } else {
    slots.forEach((sl) => {
      const existing = S.deck.find(d => d.slotKey === sl.slotKey);
      if (existing) {
        if (existing.id !== sl.id) {
          swaps.push(`${CARDS[existing.id].name} → ${CARDS[sl.id].name}`);
          existing.id = sl.id;
        }
      } else {
        S.deck.push({ uid: `st_${sl.slotKey}_${Date.now()}`, id: sl.id, adapted: false, slotKey: sl.slotKey });
        swaps.push(`+ ${CARDS[sl.id].name}`);
      }
    });
  }
  S.lastDeckSwaps = swaps;
  return swaps;
}

function beginCareer() {
  const raw = document.getElementById('ot-name-input').value.trim();
  S.playerName = raw || 'Iðjuþjálfi';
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
    rejEl.innerHTML = `<strong>📩 Yfirmaður á Færibandinu:</strong> „Heyrðu ${S.playerName}, biðlistinn hjá okkur er yfirfullur og enginn annar á vakt getur tekið þessa tilvísun í dag. Tilvísunin færist beint aftur í innhólfið þitt — vinsamlegast samþykktu hana og byrjaðu 1. viðtal.“ <span style="opacity:0.75;">(Seinna bætast fleiri skjólstæðingar við svo þú getur valið á milli þeirra!)</span>`;
  } else {
    rejEl.classList.add('hidden');
  }
}

let refStampBusy = false;
function acceptReferral() {
  if (refStampBusy) return;
  const stamp = document.getElementById('ref-stamp');
  SFX.slam();
  if (stamp) {
    refStampBusy = true;
    stamp.textContent = 'SAMÞYKKT';
    stamp.classList.remove('rej');
    stamp.classList.add('show');
    setTimeout(() => {
      refStampBusy = false;
      stamp.classList.remove('show');
      S.phase = 'init_dlg'; S.interviewSub = 'qa'; S.refRejected = false;
      S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} • ${ACTIVE_CLIENT.job.toUpperCase()})`;
      S.dlgSpeakerCls = ''; S.dlgFb = null;
      S.dlgText = typeof ACTIVE_CLIENT.openingGreeting === 'function'
        ? ACTIVE_CLIENT.openingGreeting(S.playerName)
        : `„Sæll ${S.playerName}… takk fyrir að taka á móti mér.“`;
      render();
    }, 420);
    return;
  }
  S.phase = 'init_dlg'; S.interviewSub = 'qa'; S.refRejected = false;
  S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} • ${ACTIVE_CLIENT.job.toUpperCase()})`;
  S.dlgSpeakerCls = ''; S.dlgFb = null;
  S.dlgText = typeof ACTIVE_CLIENT.openingGreeting === 'function'
    ? ACTIVE_CLIENT.openingGreeting(S.playerName)
    : `„Sæll ${S.playerName}… takk fyrir að taka á móti mér.“`;
  render();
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

const DOM_META = {
  vol: { icon:'🔥', short:'Vilji', full:'Vilji (Volition)', cls:'dom-vol' },
  pat: { icon:'🔄', short:'Mynstur', full:'Vanamynstur (Habituation)', cls:'dom-pat' },
  mot: { icon:'⚙️', short:'Geta', full:'Framkvæmdageta (Performance Capacity)', cls:'dom-mot' },
  env: { icon:'🏠', short:'Umhverfi', full:'Umhverfi (Environment)', cls:'dom-env' }
};
const ADAPT_META = {
  env: { stamp:'🛠️ UMHV.', name:'Breytt umhverfi', desc:'-12% álag & +auka Umhverfi' },
  time: { stamp:'⏱️ STIGBR.', name:'Stigbreyttur tími', desc:'-1⚡ orka & +4 stig' },
  soc: { stamp:'🤝 STUÐN.', name:'Félagslegur stuðn.', desc:'+12 aukastig' }
};
function restart() { SFX.tap(); init(); }
function riaf(v) { return v < 32 ? 'R' : v < 48 ? 'I' : v < 65 ? 'A' : 'F'; }
function mohoLevel(v) {
  if (v < 32) return { code:'R', label:'Skert', short:'Skert', desc:'Kemur verulega í veg fyrir þátttöku', col:'#fb7185' };
  if (v < 48) return { code:'I', label:'Hindrað', short:'Hindrað', desc:'Krefst mikillar fyrirhafnar', col:'#f59e0b' };
  if (v < 65) return { code:'A', label:'Stöðugt', short:'Stöðugt', desc:'Styður daglega þátttöku', col:'#a3e635' };
  return { code:'F', label:'Eflandi', short:'Eflandi', desc:'Styrkleiki (+12 stigabónus!)', col:'#4ade80' };
}
function mohostAvg() { const v = Object.values(S.mohost); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); }
function mohostGradCheck() {
  const letters = Object.values(S.mohost).map(v => riaf(Math.round(v)));
  const rCount = letters.filter(l => l === 'R').length;
  const iCount = letters.filter(l => l === 'I').length;
  const fCount = letters.filter(l => l === 'F').length;
  const ok = rCount === 0 && iCount === 0 && fCount >= 2;
  const label = ok ? '✅ Tilbúinn (≥2 Eflandi, allt Stöðugt+!)' : `Markmið: ${fCount}/2 Eflandi • ${rCount + iCount === 0 ? 'Allt Stöðugt+!' : `${rCount + iCount} í Skert/Hindrað`}`;
  return { ok, rCount, iCount, fCount, letters, label };
}
function goalStageFromP(p) { return p >= 7 ? 3 : p >= 4 ? 2 : 1; }
function getGoalDef(goalId) { return (ACTIVE_CLIENT.copmPool || []).find(g => g.id === goalId) || null; }
function getGoalState(goalId) { return (S && S.copmActiveGoals) ? (S.copmActiveGoals.find(g => g.id === goalId) || null) : null; }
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
function currentThreat() { const list = DAY_THREATS[S.day] || DAY_THREATS[1]; return list[Math.min(S.turn - 1, list.length - 1)]; }
function allDiagConfirmed() {
  return Object.values(S.oceanRev).every(Boolean) && ACTIVE_CLIENT.trueRiasec.every(r => S.riasecRev.includes(r));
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
  if ((S.phase === 'init_dlg' || S.phase === 'fu_dlg' || S.phase === 'crisis') && !document.body.classList.contains('in-deduce')) {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(blink);
  }
  if (S.phase === 'table') {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(blink);
  }
  if (S.phase === 'end') drawClientPortrait(document.getElementById('end-port'), S.endResult === 'graduated' ? 'interested' : 'tired', blink);
}, 180);
