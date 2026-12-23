// ============================================================================
// 13. DAGSLOKA-UPPGJÖR (VAMPIRE SURVIVORS STIKUR + CMOP-E ÞÁTTTAKA VS. FRAMKVÆMD)
//     & EFLINGARTÍMI (CMOP-E ENABLEMENT — KEMUR Í STAÐ GAMLA VERKSTÆÐISINS!)
// ============================================================================

function buildClientNeedChestChoices() {
  const ownedIds = new Set((S.deck || []).map(d => d.id));
  const weakOrder = [...MOHOST_KEYS].sort((a, b) => (S.mohost[a] ?? 34) - (S.mohost[b] ?? 34));
  const trueInts = ACTIVE_CLIENT.trueInterests || ['manual', 'adl'];
  const trueSoc = ACTIVE_CLIENT.trueSocialPref || 'solo';
  // Öll almenn MOHO-iðjuspil sem passa félagslega umhverfi skjólstæðings
  const allOccupations = Object.values(GENERIC_CARDS).filter(c =>
    c.group === 'interest' && (!c.socialMode || c.socialMode === 'any' || c.socialMode === trueSoc)
  );
  const clientInterestsPool = allOccupations.filter(c => trueInts.includes(c.interestKey));
  const clientAndAdlPool = allOccupations.filter(c => trueInts.includes(c.interestKey) || c.interestKey === 'adl');

  const picks = [];
  const tryAdd = (pool) => {
    const unowned = pool.filter(c => !ownedIds.has(c.id) && !picks.includes(c.id));
    const fallback = pool.filter(c => !picks.includes(c.id));
    const list = unowned.length ? unowned : fallback;
    if (list.length) {
      const chosen = list[Math.floor(Math.random() * list.length)];
      picks.push(chosen.id);
      return true;
    }
    return false;
  };

  // 1. Raunveruleg MOHO-iðja fyrir veikasta MOHOST-sviðið
  const w0 = weakOrder[0];
  if (!tryAdd(clientAndAdlPool.filter(c => c.domain === w0))) {
    tryAdd(allOccupations.filter(c => c.domain === w0));
  }

  // 2. Annað veikasta MOHOST-sviðið (eða róandi iðja ef álag fór hátt í dag)
  const w1 = weakOrder[1];
  const highStrainToday = (S.tv2 && S.tv2.maxLoadToday >= 80);
  if (highStrainToday) {
    if (!tryAdd(clientAndAdlPool.filter(c => c.load < 0))) {
      tryAdd(allOccupations.filter(c => c.load < 0));
    }
  } else {
    if (!tryAdd(clientAndAdlPool.filter(c => c.domain === w1))) {
      tryAdd(allOccupations.filter(c => c.domain === w1));
    }
  }

  // 3. Iðja úr raunverulegu áhugamáli skjólstæðingsins
  if (!tryAdd(clientInterestsPool)) {
    const w2 = weakOrder[2];
    tryAdd(allOccupations.filter(c => c.domain === w2));
  }

  // Fylling ef enn vantar upp í 3
  for (const k of weakOrder) {
    if (picks.length >= 3) break;
    tryAdd(allOccupations.filter(c => c.domain === k));
  }
  for (const id of ['int_adl_rest', 'int_man_plan', 'int_phy_walk']) {
    if (picks.length < 3 && !picks.includes(id) && CARDS[id]) picks.push(id);
  }

  const weakNames = weakOrder.slice(0, 2).map(k => DOM_META[k].short);
  // Nýja borðið þarf nóg af Gera-spilum: eitt fylgir með ef þau eru undir 40% stokksins
  if (bord4Virkt()) {
    const gera = id => BORD4.gerd({ id }) === 'G', stokkur = S.deck.filter(d => CARDS[d.id] && CARDS[d.id].type !== 'curse');
    if (stokkur.filter(d => gera(d.id)).length < stokkur.length * .4 && !picks.slice(0, 3).some(gera)) {
      const ny = allOccupations.filter(c => gera(c.id) && !picks.includes(c.id) && !isCardMismatch(c, { fromChest: true }));
      const nytt = weakOrder.map(k => ny.find(c => c.domain === k)).find(Boolean);
      if (nytt) picks[2] = nytt.id;
    }
  }
  const needQuote = highStrainToday
    ? `„${bord4Virkt() ? 'Dagurinn tók á' : 'Álagið fór hátt í dag'} og mér finnst mig vanta betri tök á <strong>${weakNames[0]}</strong> og smá ró — þessar þrjár iðjur koma upp í hugann.“`
    : `„Mér líður eins og mig vanti mest æfingu í <strong>${weakNames[0]}</strong> og <strong>${weakNames[1]}</strong> — þessar þrjár iðjur koma upp í hugann.“`;

  return {
    choices: picks.slice(0, 3).map((id, i) => ({ uid:`r_${S.day}_${i}`, id, adapted:false, fromChest:true })),
    needQuote
  };
}

function findMorningEmailForDay(dayNum = S.day) {
  if (!S || dayNum < 2 || dayNum > S.maxDays) return null;
  if ((S.morningEmailDoneDays || []).includes(dayNum)) return null;
  const talks = ACTIVE_CLIENT.toolUnlockTalks || [];
  const unlocked = S.unlockedTools || [];
  const attempted = S.attemptedMorningEmailIds || [];
  const eligible = talks.filter(t =>
    t && t.toolId
    && !unlocked.includes(t.toolId)
    && !attempted.includes(t.toolId)
    && Array.isArray(t.steps) && t.steps.length > 0
  );
  if (!eligible.length) return null;
  if (typeof getDailyChallenge === 'function') {
    const ch = getDailyChallenge(dayNum);
    if (ch && !ch.isRelapseDay && ch.id) {
      const byChallenge = eligible.find(t => t.forChallengeId === ch.id);
      if (byChallenge) return byChallenge;
    }
  }
  return eligible.find(t => Array.isArray(t.forDays) && t.forDays.includes(dayNum)) || null;
}

function findToolUnlockTalkForTomorrow() {
  return null; // Bjargráðasamtal fært í Morgunpóst (CRT innhólf á D2–D7)!
}

// Spilin sem þjóta framhjá í snúningnum (dagslok.js)
function buildReelDecoyIds(winId, count) {
  const pool = Object.values(GENERIC_CARDS)
    .filter(c => c.group === 'interest' && CARDS[c.id])
    .map(c => c.id);
  const fallback = Object.keys(CARDS).filter(id => CARDS[id]?.type !== 'curse');
  const src = pool.length >= 4 ? pool : fallback;
  const out = [];
  let prev = winId;
  for (let i = 0; i < count; i++) {
    const cands = src.filter(id => id !== prev);
    const pick = cands.length ? cands[Math.floor(Math.random() * cands.length)] : src[0];
    out.push(pick);
    prev = pick;
  }
  return out;
}

function openReward() {
  S.phase = 'reward';
  S.rewIsCoreUnlock = false;
  S.rewBoxDone = false;
  S.rewMode = 'chest_closed'; // 'chest_closed' (bakhliðar) -> 'chest_open' (spilin þjóta, öll 3 komin í stokk) -> S.rewSpinDone
  S.rewChestClaimed = false;
  S.rewSpinDone = false;
  S.rewPickedCardNames = [];
  S.rewToolTalkId = null;
  S.rewToolStep = 0;
  S.rewToolOptOrder = [];
  S.rewToolFb = null;
  S.rewToolLastResp = '';
  S.rewToolLastDelta = 0;
  S.rewToolDone = false;
  S.rewToolUnlocked = false;

  const built = buildClientNeedChestChoices();
  S.rewChoices = built.choices;
  S.rewNeedQuote = built.needQuote;
  render();
}

function openRewardChest() {
  if (S.rewMode !== 'chest_closed') return;
  S.rewMode = 'chest_open';
  S.rewSpinDone = false;
  S.mood = 'interested';
  // ÖLL 3 spilin fara sjálfkrafa í stokkinn!
  if (!S.rewChestClaimed) {
    S.rewChestClaimed = true;
    S.rewPickedCardNames = [];
    (S.rewChoices || []).forEach((inst, i) => {
      if (CARDS[inst.id]) {
        S.deck.push({ uid:`dk_${Date.now()}_${i}`, id:inst.id, adapted:false, fromChest:true });
        S.rewPickedCardNames.push(CARDS[inst.id].name);
      }
    });
  }
  if (typeof SFX !== 'undefined') SFX.tap();
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function proceedAfterChest() {
  SFX.tap();
  goFollowUp();
}

