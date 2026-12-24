function initRelapseBreakdown() {
  const list = ACTIVE_CLIENT.relapseScenarios || [];
  S.relapseScenarioIdx = Math.min(Math.max(0, S.relapses - 1), Math.max(0, list.length - 1));
  S.relapseOptOrder = shuffleReplyOrder(3);
  S.relapseRejectedIdxs = [];
  S.relapseFb = null;
  S.relapseDone = false;
  S.relapseRewardCardId = null;
  S.relapseToolId = null;
}

function getRelapseScenario() {
  const list = ACTIVE_CLIENT.relapseScenarios || [];
  return list[Math.min(S.relapseScenarioIdx || 0, Math.max(0, list.length - 1))] || null;
}

function pickRelapseOption(origIdx) {
  const sc = getRelapseScenario();
  if (!sc || S.relapseDone || (S.relapseRejectedIdxs || []).includes(origIdx)) return;
  const opt = sc.options[origIdx];
  if (!opt) return;

  recordUseOfSelf(opt.tier);
  S.trust = Math.max(5, Math.min(100, S.trust + (opt.trustDelta || 0)));

  if (opt.tier === 'worst') {
    S.relapseRejectedIdxs.push(origIdx);
    S.mood = 'gruff';
    S.relapseFb = {
      kind: 'neg',
      resp: opt.resp,
      note: `⚠️ ${ACTIVE_CLIENT.name} hafnaði tillögunni (−${Math.abs(opt.trustDelta || 0)}% Traust). Prófaðu aðra nálgun sem passar betur við það sem ${ACTIVE_CLIENT.name} sagði!`
    };
    SFX.crash();
    if (S.trust <= 10) { S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
    renderReward();
    return;
  }

  if (!S.unlockedTools) S.unlockedTools = [];
  let grantedToolId = opt.toolId;
  if (grantedToolId && S.unlockedTools.includes(grantedToolId)) {
    const fallback = ACTIVE_CLIENT.copingTools.find(t => !S.unlockedTools.includes(t.id));
    if (fallback) grantedToolId = fallback.id;
  }
  const toolObj = ACTIVE_CLIENT.copingTools.find(t => t.id === grantedToolId);
  if (toolObj && !S.unlockedTools.includes(toolObj.id)) S.unlockedTools.push(toolObj.id);
  S.relapseToolId = toolObj ? toolObj.id : null;
  if (toolObj) { if (!S.toolUnlockedDay) S.toolUnlockedDay = {}; S.toolUnlockedDay[toolObj.id] = S.day + 1; }   // alltaf í boði daginn eftir, eins og samtalið lofar

  let grantedCard = null;
  if (opt.tier === 'best' && opt.cardId && CARDS[opt.cardId]) {
    grantedCard = CARDS[opt.cardId];
    S.deck.push({ uid: `cope_${opt.cardId}_${Date.now()}`, id: opt.cardId, adapted: false });
    S.relapseRewardCardId = opt.cardId;
  }

  S.mood = opt.tier === 'best' ? 'interested' : 'thinking';
  S.relapseDone = true;
  const bjarg = toolObj ? `opnaði 🧰 bjargráðið „${toolObj.name}“` : '';
  const rewardLine = grantedCard
    ? `✨ Besta lausn (+${opt.trustDelta}% Traust): ${bjarg ? bjarg + ' og ' : ''}bætti bjargráðaspilinu „${grantedCard.name}“ í stokkinn!`
    : `✓ Góð lausn (+${opt.trustDelta}% Traust)${bjarg ? ': ' + bjarg + ' á spilaborðið (1× á dag)' : ''}.`;
  S.relapseFb = { kind: 'pos', resp: opt.resp, note: rewardLine };
  SFX.win();
  renderReward();
}

function cheatPickBestRelapse() { cheatPickRelapse(true); }

function cheatPickRelapse(ok) {
  const sc = getRelapseScenario(); if (!sc || S.relapseDone) return;
  const rej = S.relapseRejectedIdxs || [];
  let idx = -1;
  if (ok) {
    idx = sc.options.findIndex((o, i) => !rej.includes(i) && o.tier === 'best');
    if (idx < 0) idx = sc.options.findIndex((o, i) => !rej.includes(i) && o.tier === 'good');
  } else {
    idx = sc.options.findIndex((o, i) => !rej.includes(i) && o.tier === 'worst');
    if (idx < 0) {
      let worst = Infinity;
      sc.options.forEach((o, i) => {
        if (!rej.includes(i) && (o.trustDelta || 0) < worst) { worst = o.trustDelta || 0; idx = i; }
      });
    }
  }
  if (idx >= 0) pickRelapseOption(idx);
}

function maybeTriggerAutoEvoModal(sum) {
  if (!sum || sum.evoModalShown || !sum.evolutions || !sum.evolutions.length) return;
  sum.evoModalShown = true;
  if (typeof showGoalEvolutionModal === 'function') {
    S.pendingEvoModals = sum.evolutions.slice(1);
    setTimeout(() => showGoalEvolutionModal(sum.evolutions[0]), 220);
  }
}

// Dagslokasíðan. Útlitið er allt í dagslok.js; spilaþróunarglugginn opnast sjálfkrafa ofan á henni.
function renderReward() {
  DAGSLOK.render();
  if (S.lastOutcome !== 'relapse') maybeTriggerAutoEvoModal(S.lastDaySummary);
}

function goFollowUp() {
  if (S.day >= S.maxDays) {
    ljukaViku(); return;
  }
  startFollowUpScene();
}

