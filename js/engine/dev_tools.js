// 7. CHEAT / DEV JUMP TOOLS
function openCheatModal() { document.getElementById('cheat-pop').classList.remove('hidden'); SFX.tap(); }
function closeCheatModal() { document.getElementById('cheat-pop').classList.add('hidden'); SFX.tap(); }
function cheatStartDay1(allCorrect) {
  if (S.phase === 'title') S.playerName = document.getElementById('ot-name-input')?.value.trim() || 'Iðjuþjálfi';
  S.day = 1; S.coreUnlocked = false; S.deck = []; S.diagConfirmed = true; S.fuDiagDoneDay = 0;
  if (allCorrect) {
    ['O','C','E','A','N'].forEach(k => { S.guessOcean[k] = S.oceanTrue[k]; S.oceanRev[k] = true; });
    S.guessRiasec = [...ACTIVE_CLIENT.trueRiasec];
    S.riasecRev = [...ACTIVE_CLIENT.trueRiasec];
    S.traits.forEach(t => { t.revealed = true; t.locked = false; });
  } else {
    S.guessOcean = { O:'Hátt', C:'Lágt', E:'Hátt', A:'Hátt', N:'Lágt' };
    ['O','C','E','A','N'].forEach(k => { S.oceanRev[k] = false; });
    S.guessRiasec = ['A', 'S'];
    S.riasecRev = [];
    S.traits.forEach(t => { t.revealed = false; t.locked = false; });
  }
  syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
  closeCheatModal(); SFX.slam(); startTable();
}
function ensureCopmGoalForCheat(count = 1) {
  const pool = (ACTIVE_CLIENT.copmPool || []).filter(g => g.fit === 'great');
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const g = pool[i];
    if (!S.copmActiveGoals.some(x => x.id === g.id)) {
      S.copmActiveGoals.push({ id: g.id, initP: g.initP, initS: g.initS, p: g.initP, s: g.initS, prevP: g.initP, prevS: g.initS, plays: 0, flowPlays: 0, stage: goalStageFromP(g.initP), dayAdded: i === 0 ? 1 : i === 1 ? 3 : 5 });
      const cid = `goal_${g.id}`;
      if (!S.deck.some(d => d.id === cid)) S.deck.push({ uid: `ch_${cid}`, id: cid, adapted: false });
    }
  }
  syncCopmAvg();
}
function ensurePreparedForCheat() {
  if (S.phase === 'title') S.playerName = document.getElementById('ot-name-input')?.value.trim() || 'Iðjuþjálfi';
  ['O','C','E','A','N'].forEach(k => { S.guessOcean[k] = S.oceanTrue[k]; S.oceanRev[k] = true; });
  S.guessRiasec = [...ACTIVE_CLIENT.trueRiasec];
  S.riasecRev = [...ACTIVE_CLIENT.trueRiasec];
  S.traits.forEach(t => { t.revealed = true; });
  S.diagConfirmed = true;
  if (S.deck.length === 0) syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
}
function cheatBoostStats() {
  ensurePreparedForCheat();
  S.traits.forEach(t => t.locked = false);
  S.mohost = { vol: 72, pat: 70, mot: 56, env: 58 };
  ensureCopmGoalForCheat(2);
  S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 3); g.s = Math.min(10, g.initS + 3); g.stage = goalStageFromP(g.p); });
  syncCopmAvg();
  S.trust = 85; S.energy = S.maxEnergy;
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
  S.lastOutcome = outcome;
  if (outcome === 'zone_win') {
    S.score = S.target; S.hitZoneCount = 2;
    S.copmActiveGoals.forEach(g => { g.plays += 2; g.flowPlays += 1; });
    Object.keys(S.mohost).forEach(k => S.mohost[k] = Math.min(100, S.mohost[k] + 7));
    S.trust = Math.min(100, S.trust + 7); S.mood = 'interested';
    closeCheatModal(); SFX.win(); openReward();
  } else if (outcome === 'relapse') {
    S.load = 100; S.relapses++; S.trust = Math.max(15, S.trust - 22); S.mood = 'anxious';
    S.deck.push({ uid:`ch_tr_${Date.now()}`, id:'curse_doubt', adapted:false });
    const t = S.traits.find(x => !x.locked); if (t) t.locked = true;
    closeCheatModal(); SFX.crash(); handleRelapseTransition();
  } else {
    S.score = Math.round(S.target * 0.6); S.mood = 'tired'; S.mohost.vol = Math.max(15, S.mohost.vol - 4);
    closeCheatModal(); SFX.tap(); S.phase = 'reward'; render();
  }
}
function cheatJumpScene(dayNum, outcome) {
  ensurePreparedForCheat();
  closeCheatModal();
  if (outcome === 'grad') {
    S.day = 7; S.mohost = { vol: 74, pat: 72, mot: 58, env: 60 };
    ensureCopmGoalForCheat(3);
    S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 4); g.s = Math.min(10, g.initS + 4); g.stage = goalStageFromP(g.p); });
    syncCopmAvg();
    S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.showGylfi = false; S.dlgFb = null;
    applyFollowUpLine(); SFX.win(); render(); return;
  }
  if (outcome === 'drop') { S.day = 4; S.relapses = 3; S.trust = 10; S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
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
