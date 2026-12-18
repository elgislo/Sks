// 7. CHEAT / DEV JUMP TOOLS (UPPFÆRT FYRIR MOHOST 6 SVIÐ + MOHO ÁHUGALISTA + CMOP-E!)
function renderCheatClientSwitcher() {
  const bar = document.getElementById('ch-client-bar');
  if (!bar || typeof CLIENTS === 'undefined') return;
  bar.innerHTML = CLIENTS.map(c => {
    const isAct = ACTIVE_CLIENT && ACTIVE_CLIENT.id === c.id;
    const cls = isAct ? 'choice-btn gold' : 'choice-btn';
    const mark = isAct ? '✓ ' : '';
    return `<button onclick="cheatSwitchClient('${c.id}')" class="${cls}" style="padding:8px; font-size:12px; text-align:center;">${mark}👤 ${c.name} (${c.age})</button>`;
  }).join('');
}

function cheatSwitchClient(clientId) {
  const keepName = (S && S.playerName && S.playerName !== 'Iðjuþjálfi')
    ? S.playerName
    : (document.getElementById('ot-name-input')?.value.trim() || 'Iðjuþjálfi');
  setActiveClient(clientId);
  init();
  S.playerName = keepName;
  S.phase = 'referral';
  S.refRejected = false;
  closeCheatModal();
  SFX.slam();
  render();
}

function openCheatModal() {
  renderCheatClientSwitcher();
  document.getElementById('cheat-pop').classList.remove('hidden');
  SFX.tap();
}
function closeCheatModal() { document.getElementById('cheat-pop').classList.add('hidden'); SFX.tap(); }

function cheatStartDay1(allCorrect) {
  if (S.phase === 'title') S.playerName = document.getElementById('ot-name-input')?.value.trim() || 'Iðjuþjálfi';
  S.day = 1; S.coreUnlocked = false; S.deck = []; S.diagConfirmed = true; S.fuDiagDoneDay = 0;
  if (allCorrect) {
    MOHOST_KEYS.forEach(k => { S.guessMohost[k] = mohostBand(S.mohostTrue[k]); S.mohostRev[k] = true; });
    S.guessInterests = [...(ACTIVE_CLIENT.trueInterests || ['manual', 'adl'])];
    S.interestsRev = [...S.guessInterests];
    S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref || 'solo';
    S.socialPrefRev = true;
    S.valueRev = true;
    S.roleRev = true;
    S.traits.forEach(t => { t.revealed = true; t.locked = false; });
  } else {
    MOHOST_KEYS.forEach(k => { S.guessMohost[k] = mohostBand(S.mohostTrue[k]) === 'RI' ? 'AF' : 'RI'; S.mohostRev[k] = false; });
    S.guessInterests = ['cultural', 'social'];
    S.interestsRev = [];
    S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref === 'solo' ? 'group' : 'solo';
    S.socialPrefRev = false;
    S.valueRev = false;
    S.roleRev = false;
    S.traits.forEach(t => { t.revealed = false; t.locked = false; });
  }
  syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
  closeCheatModal(); SFX.slam(); startTable();
}

function ensureCopmGoalForCheat(count = 1) {
  while ((S.copmActiveGoals || []).length < count) {
    const g = typeof pickNextPersonalCopmGoal === 'function'
      ? pickNextPersonalCopmGoal()
      : (ACTIVE_CLIENT.copmPool || []).find(x => !S.copmActiveGoals.some(a => a.id === x.id));
    if (!g) break;
    const idx = S.copmActiveGoals.length;
    S.copmActiveGoals.push({
      id: g.id, importance: g.importance || 9,
      initP: g.initP, initS: g.initS, p: g.initP, s: g.initS, prevP: g.initP, prevS: g.initS,
      plays: 0, flowPlays: 0, xp: 0, stage: 1, forced: false, loadMod: 0,
      dayAdded: idx === 0 ? 1 : idx === 1 ? 3 : 5
    });
    const cid = `goal_${g.id}`;
    if (!S.deck.some(d => d.id === cid)) S.deck.push({ uid: `ch_${cid}`, id: cid, adapted: false });
  }
  syncCopmAvg();
}

function ensurePreparedForCheat() {
  if (S.phase === 'title') S.playerName = document.getElementById('ot-name-input')?.value.trim() || 'Iðjuþjálfi';
  MOHOST_KEYS.forEach(k => { S.guessMohost[k] = S.mohostTrue[k]; S.mohostRev[k] = true; });
  S.guessInterests = [...(ACTIVE_CLIENT.trueInterests || ['manual', 'adl'])];
  S.interestsRev = [...S.guessInterests];
  S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref || 'solo';
  S.socialPrefRev = true;
  S.valueRev = true;
  S.roleRev = true;
  S.traits.forEach(t => { t.revealed = true; });
  S.diagConfirmed = true;
  if (S.deck.length === 0) syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
}

function cheatBoostStats() {
  ensurePreparedForCheat();
  S.traits.forEach(t => t.locked = false);
  S.mohost = { vol: 70, pat: 68, comm: 56, proc: 72, mot: 56, env: 58 };
  ensureCopmGoalForCheat(2);
  S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 3); g.s = Math.min(10, g.initS + 3); g.stage = goalStageFromP(g.p); });
  syncCopmAvg();
  S.trust = 85;
  if (!S.coreProjectUnlocked) unlockCoreProject(true);
  closeCheatModal(); SFX.win(); render();
}

function cheatJumpDay(dayNum) {
  ensurePreparedForCheat();
  S.day = dayNum;
  ensureCopmGoalForCheat(dayNum >= 5 ? 3 : dayNum >= 3 ? 2 : 1);
  if (dayNum >= 2 && !S.coreProjectUnlocked) unlockCoreProject(true);
  closeCheatModal(); SFX.slam(); startTable();
}

function cheatFinishDay(outcome) {
  ensurePreparedForCheat();
  if (!S.tv2) startTable();
  S.busy = false;
  S.lastOutcome = outcome;
  if (outcome === 'zone_win') {
    S.tv2.hp = 0; S.tv2.flowPlaysToday = 2; S.tv2.meaningfulPlaysToday = 3;
    S.tv2.maxLoadToday = Math.max(S.tv2.maxLoadToday || 0, 74);
    S.momentumNext = true;
    S.copmActiveGoals.forEach(g => {
      g.plays += 2; g.flowPlays += 1;
      const prev = g.stage || 1;
      const r = addGoalEvolutionXp(g.id, 3);
      if (r.evolved) S.tv2.evolutionsToday.push({ goalId: g.id, fromStage: prev, toStage: r.newStage });
    });
    MOHOST_KEYS.forEach(k => {
      const r = applyMohostGain(k, 8);
      S.tv2.mohoGainedToday[k] += r.applied;
      if (r.leveledUp) S.tv2.mohoLevelUpsToday.push({ k, oldLv: r.oldLv, newLv: r.newLv });
    });
    S.trust = Math.min(100, S.trust + 7); S.mood = 'interested';
    buildDaySummary('zone_win', 3);
    closeCheatModal(); SFX.win(); openReward();
  } else if (outcome === 'relapse') {
    S.load = 100; S.relapses++; S.trust = Math.max(15, S.trust - 22); S.mood = 'anxious';
    if (typeof dropPersonalCausationOnRelapse === 'function') dropPersonalCausationOnRelapse();
    S.deck.push({ uid:`ch_tr_${Date.now()}`, id:'curse_doubt', adapted:false });
    const t = S.traits.find(x => !x.locked); if (t) t.locked = true;
    buildDaySummary('relapse', 0);
    closeCheatModal();
    if (typeof showRelapseCrashOverlay === 'function') {
      showRelapseCrashOverlay({
        clientName: ACTIVE_CLIENT.name, trustDelta: -22, lockedTrait: t ? t.code : null, relapseNum: S.relapses
      }).then(() => handleRelapseTransition());
    } else {
      SFX.crash(); handleRelapseTransition();
    }
  } else {
    // CMOP-E Þátttaka (Engagement) prófun!
    S.tv2.flowPlaysToday = 2; S.tv2.meaningfulPlaysToday = 2;
    S.lastOutcome = 'engagement';
    S.rewEngagementPicked = false;
    S.mood = 'thinking';
    MOHOST_KEYS.slice(0, 3).forEach(k => {
      const r = applyMohostGain(k, 6);
      S.tv2.mohoGainedToday[k] += r.applied;
    });
    buildDaySummary('engagement', 1);
    closeCheatModal(); SFX.tap(); S.phase = 'reward'; render();
  }
}

function cheatJumpScene(dayNum, outcome) {
  ensurePreparedForCheat();
  closeCheatModal();
  if (outcome === 'grad') {
    S.day = 7; S.mohost = { vol: 74, pat: 70, comm: 56, proc: 72, mot: 56, env: 60 };
    ensureCopmGoalForCheat(3);
    S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 4); g.s = Math.min(10, g.initS + 4); g.stage = goalStageFromP(g.p); });
    syncCopmAvg();
    S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.showGylfi = false; S.dlgFb = null; S.endAnimPlayed = false;
    applyFollowUpLine(); SFX.win(); render(); return;
  }
  if (outcome === 'drop') { S.day = 4; S.relapses = 3; S.trust = 10; S.phase = 'end'; S.endResult = 'dropout'; S.endAnimPlayed = false; render(); return; }
  S.day = dayNum; S.lastOutcome = outcome;
  if (outcome === 'relapse') { S.trust = Math.max(20, S.trust - 15); S.traits[0].locked = true; }
  startFollowUpScene();
}

function cheatJumpCopm(mode = 'pick') {
  ensurePreparedForCheat();
  closeCheatModal();
  if (mode === 'reassess') {
    S.day = 3;
    S.copmActiveGoals.forEach(g => { g.plays = Math.max(g.plays, 2); g.flowPlays = Math.max(g.flowPlays, 2); });
    S.mohost.vol = Math.max(S.mohost.vol, 52); S.mohost.env = Math.max(S.mohost.env, 52);
    openCopmScreen('reassess');
  } else {
    openCopmScreen('pick');
  }
}

function cheatUnlockCoreProject() {
  ensurePreparedForCheat();
  closeCheatModal();
  unlockCoreProject(false);
  render();
}

function cheatJumpCrisis() {
  ensurePreparedForCheat();
  S.relapses = 3; S.crisisUsed = false; S.trust = 28;
  closeCheatModal(); startCrisisTalk();
}
