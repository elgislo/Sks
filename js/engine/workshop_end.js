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
  const needQuote = highStrainToday
    ? `„Álagið fór hátt í dag og mér finnst mig vanta betri tök á <strong>${weakNames[0]}</strong> og smá ró — þessar þrjár iðjur koma upp í hugann.“`
    : `„Mér líður eins og mig vanti mest æfingu í <strong>${weakNames[0]}</strong> og <strong>${weakNames[1]}</strong> — þessar þrjár iðjur koma upp í hugann.“`;

  return {
    choices: picks.slice(0, 3).map((id, i) => ({ uid:`r_${S.day}_${i}`, id, adapted:false, fromChest:true })),
    needQuote
  };
}

function findToolUnlockTalkForTomorrow() {
  if (S.day >= S.maxDays) return null;
  const talks = ACTIVE_CLIENT.toolUnlockTalks || [];
  const locked = talks.filter(t => !(S.unlockedTools || []).includes(t.toolId) && (t.steps && t.steps.length > 0));
  if (!locked.length) return null;
  const nextDay = S.day + 1;
  const exact = locked.find(t => Array.isArray(t.forDays) && t.forDays.includes(nextDay));
  return exact || locked[0];
}

function openReward() {
  S.phase = 'reward';
  S.rewIsCoreUnlock = false;
  S.rewBoxDone = false;
  S.rewMode = 'chest_closed'; // 'chest_closed' -> 'chest_open' (öll 3 í stokk!) -> 'tool_talk' -> 'done'
  S.rewChestClaimed = false;
  S.rewEngagementPicked = false;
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
  S.mood = 'interested';
  // ÖLL 3 spilin úr kistunni fara beint í stokkinn!
  if (!S.rewChestClaimed) {
    S.rewChestClaimed = true;
    S.rewPickedCardNames = [];
    (S.rewChoices || []).forEach((inst, i) => {
      if (CARDS[inst.id]) {
        S.deck.push({ uid:`dk_${Date.now()}_${i}`, id:inst.id, adapted:false, fromChest:true });
        S.rewPickedCardNames.push(CARDS[inst.id].name);
      }
    });
    S.rewBoxNote = `🎁 Öll 3 spilin (${S.rewPickedCardNames.join(', ')}) bættust í stokkinn!`;
  }
  if (typeof SFX !== 'undefined') {
    if (SFX.levelUp) SFX.levelUp(); else SFX.win();
  }
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  if (typeof FX !== 'undefined') {
    const cards = Array.from(document.querySelectorAll('#rew-fan .vcard'));
    if (typeof FX.cardFanFireworks === 'function') FX.cardFanFireworks(cards);
    else FX.megaFireworks(window.innerWidth * 0.65, window.innerHeight * 0.42);
  }
}

function proceedAfterChest() {
  SFX.tap();
  startToolUnlockTalk();
}

function startToolUnlockTalk() {
  const talk = findToolUnlockTalkForTomorrow();
  if (!talk) {
    S.rewMode = 'done';
    renderReward();
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    return;
  }
  S.rewMode = 'tool_talk';
  S.rewToolTalkId = talk.toolId;
  S.rewToolStep = 0;
  S.rewToolOptOrder = shuffleReplyOrder(talk.steps[0].opts.length);
  S.rewToolFb = null;
  S.rewToolLastResp = '';
  S.rewToolLastDelta = 0;
  S.rewToolDone = false;
  S.rewToolUnlocked = false;
  S.mood = talk.steps[0].mood || 'anxious';
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function getActiveToolTalk() {
  if (!S.rewToolTalkId) return null;
  return (ACTIVE_CLIENT.toolUnlockTalks || []).find(t => t.toolId === S.rewToolTalkId) || null;
}

function answerToolUnlockStep(origIdx) {
  const talk = getActiveToolTalk();
  if (!talk || S.rewToolDone) return;
  const stepObj = talk.steps[S.rewToolStep];
  if (!stepObj) return;
  const opt = stepObj.opts[origIdx];
  if (!opt) return;

  if (opt.kind === 'wrong') {
    recordUseOfSelf('wrong');
    S.trust = Math.max(5, S.trust - 4);
    S.mood = 'gruff';
    S.rewToolDone = true;
    S.rewToolUnlocked = false;
    S.rewToolFb = {
      kind: 'neg',
      resp: opt.resp,
      note: '⚠️ Rangt svar (−4% Traust) — samtalið lauk án nýs bjargráðs í kvöld.'
    };
    SFX.crash();
  } else if (opt.kind === 'closed') {
    recordUseOfSelf('good');
    S.trust = Math.min(100, S.trust + 2);
    S.mood = 'thinking';
    S.rewToolDone = true;
    S.rewToolUnlocked = false;
    S.rewToolFb = {
      kind: 'pos',
      resp: opt.resp,
      note: '✓ +2% Traust — Tæknilega rétt svar, en lokað svar endaði samtalið áður en þið funduð bjargráð.'
    };
    SFX.tap();
  } else {
    // 'open' — rétt opið svar sem heldur samtalinu áfram (4. skref opnar varanlegt bjargráð!)
    recordUseOfSelf('best');
    if (S.rewToolStep < talk.steps.length - 1) {
      S.trust = Math.min(100, S.trust + 1);
      S.rewToolStep++;
      S.rewToolOptOrder = shuffleReplyOrder(talk.steps[S.rewToolStep].opts.length);
      S.mood = talk.steps[S.rewToolStep].mood || 'thinking';
      S.rewToolLastResp = opt.resp || '';
      S.rewToolLastDelta = 1;
      S.rewToolFb = null;
      SFX.trait(S.rewToolStep);
    } else {
      S.trust = Math.min(100, S.trust + 4);
      S.mood = 'interested';
      if (!S.unlockedTools) S.unlockedTools = [];
      if (!S.unlockedTools.includes(talk.toolId)) S.unlockedTools.push(talk.toolId);
      const toolObj = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === talk.toolId);
      S.rewToolDone = true;
      S.rewToolUnlocked = true;
      S.rewToolFb = {
        kind: 'pos',
        resp: opt.resp,
        note: `🧰 VARANLEGT BJARGRÁÐ OPNAÐ (+4% Traust): <strong>${toolObj ? `${toolObj.icon} ${toolObj.name}` : talk.toolId}</strong> — ${toolObj ? toolObj.desc : 'Tiltækt 1× á dag á spilaborðinu!'}`
      };
      if (typeof SFX !== 'undefined') {
        if (SFX.levelUp) SFX.levelUp(); else SFX.win();
      }
    }
  }
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function cheatPickOpenToolStep() {
  const talk = getActiveToolTalk();
  if (!talk || S.rewToolDone) return;
  const stepObj = talk.steps[S.rewToolStep];
  if (!stepObj) return;
  const idx = stepObj.opts.findIndex(o => o.kind === 'open');
  if (idx >= 0) answerToolUnlockStep(idx);
}

function cheatFinishToolTalk() {
  const talk = getActiveToolTalk();
  if (!talk) return;
  let guard = 0;
  while (!S.rewToolDone && guard < 6) {
    cheatPickOpenToolStep();
    guard++;
  }
}

function handleRelapseTransition() {
  if (!S.crisisUsed && S.relapses >= 3 && S.trust > 10) {
    startCrisisTalk(); return;
  }
  if (S.relapses >= S.maxRelapses || S.trust <= 10) {
    S.phase = 'end'; S.endResult = 'dropout'; render(); return;
  }
  initRelapseBreakdown();
  S.phase = 'reward'; render();
}

function startCrisisTalk() {
  S.phase = 'crisis';
  S.crisisStep = 0;
  S.crisisSaved = false;
  S.crisisOptOrder = shuffleReplyOrder(3);
  S.dlgFb = null; S.showGylfi = false;
  SFX.crash(); render();
}

function renderCrisisScreen() {
  const steps = ACTIVE_CLIENT.crisisTalk || [];
  const stepObj = steps[S.crisisStep];
  renderTraits('dlg-traits');
  document.getElementById('dlg-clues').classList.add('hidden');
  document.getElementById('dlg-deduce').classList.add('hidden');
  document.getElementById('dlg-pwrap-right').classList.add('hidden');
  document.getElementById('dlg-trust').textContent = `🤝 Traust: ${S.trust}%`;
  const mobTrust = document.getElementById('dlg-trust-mob');
  if (mobTrust) mobTrust.textContent = `🤝 Traust: ${S.trust}%`;
  const sp = document.getElementById('dlg-speaker');
  sp.textContent = `🚨 ${ACTIVE_CLIENT.name.toUpperCase()} — VIÐ ÚTIDYRNAR (${S.crisisStep + 1}/${steps.length})`;
  sp.className = 'speaker-pill px gylfi';

  const fbEl = document.getElementById('dlg-fb');
  fbEl.textContent = '⚠️ 3. BAKSLAG — SÍÐASTA TÆKIFÆRI! Engar vísbendingar. Þú verður að sýna að þú þekkir skjólstæðinginn raunverulega.';
  fbEl.className = 'dlg-feedback neg';

  const chEl = document.getElementById('dlg-choices');
  if (S.crisisSaved) {
    drawClientPortrait(document.getElementById('dlg-port-left'), 'thinking', false);
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    document.getElementById('dlg-text').textContent = typeof ACTIVE_CLIENT.crisisSavedLine === 'function'
      ? ACTIVE_CLIENT.crisisSavedLine(S.playerName)
      : `„…Allt í lagi ${S.playerName}. Einn séns enn — en næsta bakslag er það síðasta.“`;
    fbEl.textContent = `✓ ÞÚ SANNFÆRÐIR ${clientName('acc').toUpperCase()}! Eitt allra síðasta tækifæri veitt (næsta bakslag = brottfall).`;
    fbEl.className = 'dlg-feedback pos';
    chEl.innerHTML = `<button onclick="goFollowUp()" class="choice-btn gold px">▶ HALDA ÁFRAM Í KVÖLDSAMTAL</button>`;
    return;
  }

  if (!stepObj) { S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
  drawClientPortrait(document.getElementById('dlg-port-left'), stepObj.mood, false);
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  document.getElementById('dlg-text').textContent = stepObj.text;
  const order = (S.crisisOptOrder && S.crisisOptOrder.length === stepObj.opts.length) ? S.crisisOptOrder : [0,1,2];
  chEl.innerHTML = `<button onclick="cheatPickCrisisAnswer()" class="dev-quick-btn" title="Prófunartakki: velur rétta svarið">⚡ Rétt svar</button>` +
    order.map(origIdx => `<button onclick="answerCrisisStep(${origIdx})" class="choice-btn">💬 ${stepObj.opts[origIdx].label}</button>`).join('');
}

function cheatPickCrisisAnswer() {
  const steps = ACTIVE_CLIENT.crisisTalk || [];
  const stepObj = steps[S.crisisStep]; if (!stepObj) return;
  const okIdx = stepObj.opts.findIndex(o => o.ok);
  if (okIdx >= 0) answerCrisisStep(okIdx);
}

function answerCrisisStep(origIdx) {
  const steps = ACTIVE_CLIENT.crisisTalk || [];
  const stepObj = steps[S.crisisStep]; if (!stepObj) return;
  const opt = stepObj.opts[origIdx]; if (!opt) return;
  if (!opt.ok) {
    S.crisisUsed = true;
    S.phase = 'end'; S.endResult = 'dropout'; SFX.crash(); render(); return;
  }
  S.crisisStep++;
  if (S.crisisStep >= steps.length) {
    S.crisisUsed = true;
    S.crisisSaved = true;
    S.maxRelapses = 4;
    S.trust = Math.max(32, S.trust + 8);
    SFX.win();
  } else {
    S.crisisOptOrder = shuffleReplyOrder(3);
    SFX.trait(2);
  }
  renderCrisisScreen();
}

function initRelapseBreakdown() {
  const list = ACTIVE_CLIENT.relapseScenarios || [];
  S.relapseScenarioIdx = Math.min(Math.max(0, S.relapses - 1), Math.max(0, list.length - 1));
  S.relapseOptOrder = shuffleReplyOrder(3);
  S.relapseRejectedIdxs = [];
  S.relapseFb = null;
  S.relapseDone = false;
  S.relapseRewardCardId = null;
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
      note: `⚠️ ${ACTIVE_CLIENT.name} hafnaði tillögunni (${opt.trustDelta}% Traust) — prófaðu aðra nálgun sem passar betur við það sem hann sagði!`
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

  let grantedCard = null;
  if (opt.tier === 'best' && opt.cardId && CARDS[opt.cardId]) {
    grantedCard = CARDS[opt.cardId];
    S.deck.push({ uid: `cope_${opt.cardId}_${Date.now()}`, id: opt.cardId, adapted: false });
    S.relapseRewardCardId = opt.cardId;
  }

  S.mood = opt.tier === 'best' ? 'interested' : 'thinking';
  S.relapseDone = true;
  const rewardLine = grantedCard
    ? `✨ BESTA LAUSN (+${opt.trustDelta}% Traust): Opnaði 🧰 bjargráðið „${toolObj ? toolObj.name : ''}“ OG bætti bjargráðaspilinu „${grantedCard.name}“ í stokkinn!`
    : `✓ GÓÐ LAUSN (+${opt.trustDelta}% Traust): Opnaði 🧰 bjargráðið „${toolObj ? toolObj.name : ''}“ á spilaborðið (1× á dag).`;
  S.relapseFb = { kind: 'pos', resp: opt.resp, note: rewardLine };
  SFX.win();
  renderReward();
}

function cheatPickBestRelapse() {
  const sc = getRelapseScenario(); if (!sc) return;
  const bestIdx = sc.options.findIndex(o => o.tier === 'best');
  if (bestIdx >= 0) pickRelapseOption(bestIdx);
}

// ============================================================================
// SJÓNRÆN STIKU-SPÓLA Í DAGSLOKUM (HREIN ÍSLENSKA — ALLAR STIKUR SÝNILEGAR!)
// ============================================================================
function buildVsBarsHtml(sum, staticMode = false) {
  if (!sum) return '';
  const tierCls = sum.tier >= 3 ? 'vs-tier-3' : sum.tier === 2 ? 'vs-tier-2' : 'vs-tier-1';
  const tierBadge = sum.tier >= 3
    ? '🌟 STÓRDAGUR — FRÁBÆR ÁRANGUR! 🌟'
    : sum.tier === 2
    ? '🏆 FRAMKVÆMD & FRAMVINDA DAGSINS'
    : '✨ ÞÁTTTAKA & REYNSLA DAGSINS';

  const bars = [];
  MOHOST_KEYS.forEach(k => {
    const gain = sum.mohoGained[k] || 0;
    const endVal = Math.round(sum.mohoEndSnap[k] ?? S.mohost[k] ?? 34);
    const startVal = Math.round(sum.mohoStartSnap[k] ?? endVal);
    const lv = mohoLevel(endVal);
    const didLvl = (sum.mohoLevelUps || []).some(l => l.k === k);
    bars.push({
      icon: DOM_META[k].icon,
      label: `${DOM_META[k].short} (${lv.label})`,
      fromPct: staticMode ? Math.min(100, endVal) : Math.min(100, startVal),
      toPct: Math.min(100, endVal),
      deltaTxt: didLvl ? `★ ${lv.code}! (+${gain})` : gain > 0 ? `+${gain} stig` : 'Óbreytt',
      col: DOM_META[k].col,
      muted: gain <= 0 && !didLvl,
      big: didLvl
    });
  });

  // Traust-stika
  bars.push({
    icon: '🤝',
    label: `Traust (${S.trust}%)`,
    fromPct: staticMode ? Math.min(100, S.trust) : Math.max(0, Math.min(100, S.trust - (sum.trustDelta || 0))),
    toPct: Math.min(100, S.trust),
    deltaTxt: sum.trustDelta > 0 ? `+${sum.trustDelta}%` : sum.trustDelta < 0 ? `${sum.trustDelta}%` : 'Óbreytt',
    col: '#4ade80',
    muted: (sum.trustDelta || 0) === 0,
    big: sum.trustDelta >= 7
  });

  // Virk Markmiðsspil (sýnileg þróunarstika — án enskuslettna!)
  (S.copmActiveGoals || []).forEach(g => {
    const def = getGoalDef(g.id);
    const need = evoNeededForStage(g.stage || 1);
    const didEvo = (sum.evolutions || []).some(e => e.goalId === g.id);
    const pct = need > 0 ? Math.min(100, Math.round(((g.xp || 0) / need) * 100)) : 100;
    bars.push({
      icon: '🎯',
      label: `${def ? def.stages[(g.stage || 1) - 1].name : g.id} (Stig ${['I','II','III'][(g.stage || 1) - 1]})`,
      fromPct: staticMode ? (didEvo ? 100 : pct) : (didEvo ? 0 : Math.max(0, pct - 30)),
      toPct: didEvo ? 100 : pct,
      deltaTxt: didEvo ? '✨ Þróaðist!' : (need > 0 ? `Framvinda ${g.xp || 0}/${need}` : '★ Fullþróað'),
      col: didEvo ? '#facc15' : '#2dd4bf',
      muted: !didEvo && (g.xp || 0) === 0 && need > 0,
      big: didEvo
    });
  });

  const barsHtml = bars.map((b, idx) => `
    <div class="vs-bar-row ${b.big ? 'vs-big' : ''} ${staticMode ? 'vs-static' : ''}" style="animation-delay:${staticMode ? 0 : idx * 100}ms;">
      <div class="vs-bar-head">
        <span>${b.icon} <strong>${b.label}</strong></span>
        <span class="px vs-delta" style="color:${b.big ? '#fde047' : b.muted ? '#94a3b8' : b.col};">${b.deltaTxt}</span>
      </div>
      <div class="vs-track">
        <div class="vs-fill" data-to="${b.toPct}" style="width:${b.fromPct}%; background:${b.col}; opacity:${b.muted ? '0.68' : '1'};"></div>
      </div>
    </div>
  `).join('');

  const evoHtml = (sum.evolutions && sum.evolutions.length)
    ? `<div class="vs-evo-banner px">✨ SPILAÞRÓUN Í DAG: ${sum.evolutions.map(e => {
        const d = getGoalDef(e.goalId);
        return `${d ? d.stages[e.toStage - 1].name : e.goalId} → STIG ${['I','II','III'][e.toStage - 1]}!`;
      }).join(' • ')} ✨</div>`
    : '';

  return `
    <div class="vs-chest-panel ${tierCls}">
      <div class="vs-tier-head px">${tierBadge}</div>
      <div class="vs-exp-quote"><strong>${ACTIVE_CLIENT.name}:</strong> ${sum.expQuote}</div>
      ${evoHtml}
      <div class="vs-bars-list">${barsHtml}</div>
    </div>
  `;
}

function animateVsBars(tier = 1) {
  const fills = document.querySelectorAll('#rew-log .vs-fill');
  fills.forEach((el, idx) => {
    const to = el.getAttribute('data-to') || '50';
    setTimeout(() => {
      el.style.width = `${to}%`;
      if (typeof SFX !== 'undefined' && SFX.xpTick) SFX.xpTick(idx);
    }, 150 + idx * 120);
  });
}

function maybeTriggerAutoEvoModal(sum) {
  if (!sum || sum.evoModalShown || !sum.evolutions || !sum.evolutions.length) return;
  sum.evoModalShown = true;
  if (typeof showGoalEvolutionModal === 'function') {
    S.pendingEvoModals = sum.evolutions.slice(1);
    setTimeout(() => showGoalEvolutionModal(sum.evolutions[0]), 220);
  }
}

// CMOP-E ÞÁTTTAKA (ENGAGEMENT) VALKOSTIR ÞEGAR DAGUR KLÁRAST ÁN BAKSLAGS & ÁN 0 HP
function pickEngagementReward(kind) {
  if (S.rewEngagementPicked) return;
  S.rewEngagementPicked = true;
  if (kind === 'meaning') {
    S.trust = Math.min(100, S.trust + 2);
    (S.copmActiveGoals || []).forEach(g => {
      g.prevS = g.s;
      g.s = Math.min(10, +(g.s + 0.5).toFixed(1));
    });
    syncCopmAvg();
    S.rewEngagementNote = `✨ <strong>Merking umfram árangur (CMOP-E):</strong> Verndaði Hvatningu &amp; Traust (+2%) og hækkaði <strong>COPM Ánægju um +0,5</strong>!`;
  } else {
    S.enablementNextDay = { loadReduction: 10, firstHandBonus: 1 };
    S.rewEngagementNote = `🔧 <strong>Lærdómur fyrir morgundaginn (Enablement):</strong> Morgundagurinn byrjar með <strong>−10% lægra upphafsálagi</strong> og <strong>+1 auka spili í fyrsta leik</strong>!`;
  }
  SFX.win();
  renderReward();
}

function renderReward() {
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  const title = document.getElementById('rew-title'), log = document.getElementById('rew-log'), fan = document.getElementById('rew-fan');
  const head = document.getElementById('rew-pick-head'), skip = document.getElementById('btn-skip-rew'), toolsEl = document.getElementById('rew-tools');
  const descEl = document.getElementById('rew-desc');
  const trustP = document.getElementById('rew-trust-plaque');
  if (trustP) { trustP.textContent = `Traust: ${S.trust}%`; trustP.classList.remove('hidden'); }
  log.classList.remove('hidden');
  fan.innerHTML = ''; toolsEl.innerHTML = ''; toolsEl.classList.add('hidden');
  toolsEl.className = 'tool-pick-grid hidden';
  skip.classList.add('hidden');

  const mGrad = mohostGradCheck();
  const sum = S.lastDaySummary;

  // 1. BAKSLAG (100% OFÁLAG)
  if (S.lastOutcome === 'relapse') {
    title.textContent = '💥 BAKSLAG — OFÁLAG (100%)'; title.style.color = '#fb7185';
    log.innerHTML = `<strong>📋 Klínísk skrá (${S.playerName}, Dagur ${S.day}):</strong> Álag fór yfir þolmörk (-22% Traust). Hindrunarspilið <em>„Get þetta ekki“</em> bættist í stokkinn.<br>Traust: <strong>${S.trust}%</strong> • MOHOST: <strong>${mGrad.label}</strong>`;
    const sc = getRelapseScenario();
    if (sc) {
      head.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; text-align:left;">
        <span>🩺 HVERNIG BREGST ÞÚ VIÐ BAKSLAGINU? (STINGDU UPP Á 1 LAUSN):</span>
        ${!S.relapseDone ? `<button onclick="cheatPickBestRelapse()" class="dev-quick-btn" title="Prófunartakki">⚡ Rétt svar</button>` : ''}
      </div>`;
      head.classList.remove('hidden');
      toolsEl.className = 'relapse-opts';
      toolsEl.classList.remove('hidden');

      const order = (S.relapseOptOrder && S.relapseOptOrder.length === sc.options.length) ? S.relapseOptOrder : sc.options.map((_, i) => i);
      const fbHtml = S.relapseFb ? `
        <div class="dlg-feedback ${S.relapseFb.kind}" style="text-align:left; margin-top:2px;">
          <div style="margin-bottom:4px;"><strong>${ACTIVE_CLIENT.name}:</strong> ${S.relapseFb.resp}</div>
          <div style="font-size:12px; opacity:0.95;">${S.relapseFb.note}</div>
        </div>` : '';

      const optsHtml = !S.relapseDone ? order.map(origIdx => {
        const opt = sc.options[origIdx];
        const rej = (S.relapseRejectedIdxs || []).includes(origIdx);
        return `<button onclick="pickRelapseOption(${origIdx})" class="choice-btn ${rej ? 'relapse-opt-rejected' : ''}" ${rej ? 'disabled' : ''}>${rej ? '✖ Hafnað: ' : '💬 '}${opt.label}</button>`;
      }).join('') : '';

      toolsEl.innerHTML = `
        <div class="relapse-scene-box">
          <div class="relapse-port"><canvas id="relapse-port-cv" width="64" height="64" style="width:100%; height:100%;"></canvas></div>
          <div>
            <div class="px" style="font-size:11.5px; color:#fb7185; margin-bottom:5px;">${ACTIVE_CLIENT.name.toUpperCase()} • ${sc.emotionTag}</div>
            <div style="font-size:13.5px; line-height:1.48;">${sc.monologue}</div>
          </div>
        </div>
        ${fbHtml}${optsHtml}
      `;
      drawClientPortrait(document.getElementById('relapse-port-cv'), S.relapseDone ? S.mood : sc.mood, false);

      if (S.relapseDone) {
        skip.classList.remove('hidden');
        if (S.relapseRewardCardId && CARDS[S.relapseRewardCardId]) {
          fan.appendChild(makeCardEl({ uid:`rew_cope_${S.relapseRewardCardId}`, id:S.relapseRewardCardId, adapted:false }, () => {}));
          descEl.textContent = `✨ Nýja bjargráðaspilið „${CARDS[S.relapseRewardCardId].name}“ var bætt í stokkinn + 🧰 bjargráð á spilaborð!`;
        } else {
          descEl.textContent = `🧰 Bjargráðið verður tilbúið á spilaborðinu á næsta degi (1× á dag).`;
        }
      } else {
        descEl.textContent = `Hlustaðu vel á hvað ${ACTIVE_CLIENT.name} segir — besta tillagan opnar bæði 🧰 bjargráð OG sérstakt bjargráðaspil!`;
      }
    } else {
      head.classList.add('hidden'); skip.classList.remove('hidden'); descEl.textContent = '';
    }
    return;
  }

  // 2. CMOP-E ÞÁTTTAKA (ENGAGEMENT — EKKI 0 HP, EN GOTT FLÆÐI / MERKING ÁN BAKSLAGS!)
  if (S.lastOutcome === 'engagement') {
    const firstAnim = sum && !sum.barsAnimated;
    if (sum) sum.barsAnimated = true;
    title.textContent = '✨ CMOP-E ÞÁTTTAKA (ENGAGEMENT)'; title.style.color = '#2dd4bf';
    log.innerHTML = buildVsBarsHtml(sum, !firstAnim);
    maybeTriggerAutoEvoModal(sum);
    if (!S.rewEngagementPicked) {
      head.textContent = 'VELDU 1 ÞÁTTTÖKU-VERÐLAUN (CMOP-E):';
      head.classList.remove('hidden');
      toolsEl.className = 'relapse-opts';
      toolsEl.classList.remove('hidden');
      toolsEl.innerHTML = `
        <button onclick="pickEngagementReward('meaning')" class="choice-btn teal">
          ✨ Merking umfram árangur (Andleg vídd / Engagement)
          <span class="choice-sub">„Dagurinn gaf samt tilgang og góða upplifun.“ → Verndar Hvatningu &amp; Traust (+2%) + <strong>+0,5 COPM Ánægja</strong>!</span>
        </button>
        <button onclick="pickEngagementReward('enable')" class="choice-btn gold">
          🔧 Lærdómur fyrir morgundaginn (Enablement)
          <span class="choice-sub">„Nú vitum við betur hvað virkar.“ → Morgundagurinn byrjar með <strong>−10% lægra álagi</strong> og <strong>+1 spili í fyrsta leik</strong>!</span>
        </button>
      `;
      descEl.textContent = 'Í CMOP-E nær virk þátttaka lengra en full framkvæmd — þú vinnur samt raunverulegan árangur á erfiðum degi!';
    } else {
      head.classList.add('hidden');
      toolsEl.className = 'relapse-opts';
      toolsEl.classList.remove('hidden');
      toolsEl.innerHTML = `<div class="dlg-feedback pos" style="text-align:left;">${S.rewEngagementNote || ''}</div>`;
      skip.classList.remove('hidden');
      descEl.textContent = '';
    }
    if (firstAnim) animateVsBars(sum ? sum.tier : 1);
    return;
  }

  // 3. STÖÐNUN (SAFE FAIL ÁN ÞÁTTTÖKU)
  if (S.lastOutcome === 'safe_fail') {
    const firstAnim = sum && !sum.barsAnimated;
    if (sum) sum.barsAnimated = true;
    title.textContent = '⏳ OF VARLEGT — STÖÐNUN'; title.style.color = '#f59e0b';
    log.innerHTML = `${buildVsBarsHtml(sum, !firstAnim)}<div style="margin-top:6px; font-size:12px;">Náðir ekki 0 HP né Þátttöku-þröskuldi (≥2 Flæði í 50–99% eða ≥${S.day <= 2 ? 2 : 3} merkingarbær spil). −4 Hvatning.</div>`;
    maybeTriggerAutoEvoModal(sum);
    head.classList.add('hidden');
    skip.classList.remove('hidden');
    descEl.textContent = '';
    if (firstAnim) animateVsBars(1);
    return;
  }

  // 4. SIGUR (SJÁLFKRAFA ÞRÓUNARGLUGGI → STIKUR → KISTA SKJÓLSTÆÐINGS → 4-SKREFA BJARGRÁÐASAMTAL!)
  const firstAnim = sum && !sum.barsAnimated;
  if (sum) sum.barsAnimated = true;
  title.textContent = sum && sum.tier >= 3 ? '🌟 STÓRSIGUR — FLÆÐISBYLTING!' : '🏆 DAGSMARKMIÐ NÁÐ (FRAMKVÆMD)!';
  title.style.color = 'var(--accent)';
  maybeTriggerAutoEvoModal(sum);

  if (S.rewMode === 'tool_talk') {
    // 4-skrefa Bjargráða-samtal um morgundaginn — EITT hreint talbox, enginn óþarfa haus!
    const talk = getActiveToolTalk();
    log.classList.add('hidden');
    if (!talk) {
      S.rewMode = 'done';
      renderReward();
      return;
    }
    const stepObj = talk.steps[Math.min(S.rewToolStep, talk.steps.length - 1)];
    const stepNum = Math.min(S.rewToolStep + 1, talk.steps.length);
    head.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; text-align:left;">
      <span>💬 SAMTAL UM MORGUNDAGINN (${stepNum}/${talk.steps.length}) • ${talk.topic.toUpperCase()}</span>
      ${!S.rewToolDone ? `<div style="display:flex; gap:5px; flex-wrap:wrap;"><button onclick="cheatPickOpenToolStep()" class="dev-quick-btn" title="Prófunartakki: velur opna svarið">⚡ Rétt svar</button><button onclick="cheatFinishToolTalk()" class="dev-quick-btn" title="Prófunartakki: svarar öllum 4 skrefunum rétt">⚡ Svara öllu rétt</button></div>` : ''}
    </div>`;
    head.classList.remove('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');

    if (S.rewToolDone && S.rewToolFb) {
      toolsEl.innerHTML = `
        <div class="dlg-feedback ${S.rewToolFb.kind}" style="text-align:left; margin:0;">
          <div style="margin-bottom:5px;"><strong>${ACTIVE_CLIENT.name}:</strong> ${S.rewToolFb.resp}</div>
          <div style="font-size:12px; opacity:0.95;">${S.rewToolFb.note}</div>
        </div>`;
      skip.classList.remove('hidden');
      descEl.textContent = S.rewToolUnlocked
        ? '🧰 Nýtt varanlegt bjargráð er komið á spilaborðið (tiltækt 1× á dag)!'
        : 'Þú getur haldið áfram í kvöldsamtalið og Eflingartímann fyrir morgundaginn.';
      return;
    }

    const order = (S.rewToolOptOrder && S.rewToolOptOrder.length === stepObj.opts.length) ? S.rewToolOptOrder : stepObj.opts.map((_, i) => i);
    const optsHtml = order.map(origIdx => {
      const opt = stepObj.opts[origIdx];
      return `<button onclick="answerToolUnlockStep(${origIdx})" class="choice-btn">💬 ${opt.label}</button>`;
    }).join('');

    const deltaPill = S.rewToolLastDelta > 0
      ? `<span class="px" style="color:var(--stamp-green); font-size:10px;">✓ +${S.rewToolLastDelta}% Traust</span>`
      : '';
    const speechBody = S.rewToolLastResp
      ? `<div style="font-size:13px; line-height:1.48; margin-bottom:6px;">${S.rewToolLastResp}</div><div style="font-size:13px; line-height:1.48;">${stepObj.clientLine}</div>`
      : `<div style="font-size:13px; line-height:1.48;">${stepObj.clientLine}</div>`;

    toolsEl.innerHTML = `
      <div class="tool-talk-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px;">
          <span class="px" style="font-size:10.5px; color:var(--teal);">🗣️ ${ACTIVE_CLIENT.name.toUpperCase()} — SKREF ${stepNum} AF ${talk.steps.length}</span>
          ${deltaPill}
        </div>
        ${speechBody}
      </div>
      ${optsHtml}`;
    descEl.textContent = 'Veldu rétt opið svar 4 sinnum í röð til að opna nýtt varanlegt bjargráð fyrir morgundaginn!';
    return;
  }

  log.innerHTML = buildVsBarsHtml(sum, !firstAnim);

  if (S.rewMode === 'chest_open') {
    const hasTalk = !!findToolUnlockTalkForTomorrow();
    head.textContent = `🎁 ÖLL 3 SPILIN BÆTTUST Í STOKK ${clientName('gen').toUpperCase()}!`;
    head.classList.remove('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `
      <div class="dlg-feedback pos" style="text-align:left; margin:0;"><strong>${ACTIVE_CLIENT.name}:</strong> ${S.rewNeedQuote || '„Mér finnst mig vanta þetta mest fyrir næstu daga.“'}</div>
      <button onclick="proceedAfterChest()" class="cta-brass" style="margin-top:4px;">${hasTalk ? '💬 ÁFRAM Í SAMTAL UM MORGUNDAGINN ▶' : '▶ ÁFRAM Í KVÖLDSAMTAL'}</button>
    `;
    S.rewChoices.forEach((inst, idx) => {
      const el = makeCardEl(inst, () => {}, 'vs-chest-card');
      el.style.animationDelay = `${idx * 140}ms`;
      el.onmouseenter = () => { descEl.textContent = CARDS[inst.id].desc; };
      fan.appendChild(el);
    });
    descEl.textContent = `✨ Öll 3 spilin fóru beint í stokkinn + Meðbyr (+1 spil á morgun) virkur!`;
  } else if (S.rewMode === 'done') {
    head.classList.add('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `<div class="dlg-feedback pos" style="text-align:left;">${S.rewBoxNote || '✓ Umbun skráð!'} • ✨ Meðbyr (+1 spil á morgun) virkur!</div>`;
    skip.classList.remove('hidden');
    descEl.textContent = '';
  } else {
    // 'chest_closed' — Vampire Survivors fjársjóðskista (gefur ÖLL 3 spilin!)
    head.textContent = `🎁 VERÐLAUN DAGSINS — KISTA ${clientName('gen').toUpperCase()}:`;
    head.classList.remove('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `
      <button onclick="openRewardChest()" class="choice-btn gold vs-chest-btn">
        <span style="font-size:18px; display:inline-block; margin-right:6px;">🎁</span>
        <strong>OPNA KISTU — FÁ 3 NÝ SPIL ÚT FRÁ ÞVÍ SEM ${clientName('dat').toUpperCase()} FINNST VANTA!</strong>
        <span class="choice-sub">Öll 3 spilin fara beint í stokkinn → síðan spjallið þið um morgundaginn til að opna bjargráð!</span>
      </button>
    `;
    descEl.textContent = '✨ Meðbyr (+1 auka spil á hendi allan morgundaginn) er sjálfkrafa virkur!';
    if (firstAnim) animateVsBars(sum ? sum.tier : 2);
  }
}

function goFollowUp() {
  if (S.day >= S.maxDays) {
    applyCopmReassessmentNumbers();
    if (mohostGradCheck().ok && copmGradOk()) { startFollowUpScene(); return; }
    S.phase = 'end'; S.endResult = 'timeout'; render(); return;
  }
  startFollowUpScene();
}

// ============================================================================
// 13.4 NÝI EFLINGARTÍMINN (SKJÓLSTÆÐINGSMIÐAÐ CMOP-E VAL — ÞÚ LEGGUR TIL 2, HANN VELUR 1!)
// ============================================================================
function openWs(mode = 'hub') {
  S.phase = 'workshop';
  S.wsMode = mode; // 'hub' | 'adapt' | 'advocate' | 'coach' | 'collab'
  S.wsStep = mode === 'hub' ? 'hub' : 'pick';
  S.wsTargetUid = null;
  S.wsProposals = [];
  S.wsHubProposals = [];
  S.wsChoiceReason = '';
  S.wsClientNote = '';
  S.wsDone = false;
  SFX.tap(); render();
}

function toggleWsHubProposal(pathKey) {
  if (!S.wsHubProposals) S.wsHubProposals = [];
  const idx = S.wsHubProposals.indexOf(pathKey);
  if (idx >= 0) S.wsHubProposals.splice(idx, 1);
  else if (S.wsHubProposals.length < 2) S.wsHubProposals.push(pathKey);
  else S.wsHubProposals.splice(0, 1, pathKey);
  SFX.tap(); renderWorkshop();
}

function submitWsHubProposals() {
  const props = S.wsHubProposals || [];
  if (props.length < 1) return;

  const curses = S.deck.filter(d => CARDS[d.id]?.type === 'curse');
  const availAdvs = (ACTIVE_CLIENT.advocacyOpts || []).filter(a => a.unlockDay <= S.day && !(S.advocacyDone || []).includes(a.id));
  const nextCh = S.day < S.maxDays ? getDailyChallenge(S.day + 1) : null;
  const uos = getUseOfSelfSummary();

  // Skjólstæðingurinn metur báðar tillögur þínar út frá morgundeginum, hindrunum og Trausti!
  const scorePath = (p) => {
    let sc = 10;
    if (p === 'coach') {
      const hasEfiOrPush = curses.some(c => c.id === 'curse_efi' || c.id === 'curse_pushback');
      sc += curses.length >= 2 ? 14 : curses.length === 1 ? 8 : -99;
      if (hasEfiOrPush) sc += 6;
    } else if (p === 'advocate') {
      const usableAdv = availAdvs.find(a => S.trust >= (uos.bonusTrust ? Math.max(35, a.minTrust - 8) : a.minTrust));
      if (!availAdvs.length) sc = -99;
      else if (!usableAdv) sc = -10; // Treystir ekki ennþá fyrir málsvörn!
      else sc += (nextCh && availAdvs.some(a => a.targetDay === S.day + 1)) ? 18 : 13;
    } else if (p === 'adapt') {
      sc += (nextCh && nextCh.ruleType !== 'none') ? 13 : 9;
    } else if (p === 'collab') {
      sc += S.trust >= 65 ? 11 : 10;
    }
    return sc;
  };

  const sorted = [...props].sort((a, b) => scorePath(b) - scorePath(a));
  const chosen = sorted[0];
  const other = sorted[1];

  const pathNames = {
    adapt: '🛠️ Aðlaga spil',
    advocate: '📢 Málsvörn',
    coach: '🧭 Fræða & Þjálfa',
    collab: '🤝 Samstarf'
  };

  let reason = '';
  if (chosen === 'coach') {
    reason = `„Ég vel frekar <strong>Fræða &amp; Þjálfa</strong> af þessum tveimur — hindranirnar í hausnum og í stokknum þvælast of mikið fyrir mér ef við vinnum þær ekki burt.“`;
    S.trust = Math.min(100, S.trust + 2);
  } else if (chosen === 'advocate') {
    reason = `„Af þessum tveimur skiptir <strong>Málsvörn</strong> mig mestu máli núna — að þú standir með mér gagnvart umhverfinu léttir risastórum steini af mér.“`;
    S.trust = Math.min(100, S.trust + 2);
  } else if (chosen === 'adapt') {
    reason = other === 'advocate' && scorePath('advocate') < 0
      ? `„Ég er ekki alveg tilbúinn í málsvörn ennþá — en mér líst vel á að <strong>Aðlaga spil</strong> saman fyrir áskorun morgundagsins!“`
      : `„Mér líst best á að <strong>Aðlaga</strong> eitt af spilunum okkar saman — það undirbýr mig beint fyrir morgundaginn.“`;
    S.trust = Math.min(100, S.trust + 2);
  } else {
    reason = other === 'advocate' && scorePath('advocate') < 0
      ? `„Ég treysti mér ekki í málsvörn ennþá, svo ég vel <strong>Samstarf</strong> — förum yfir morgundaginn saman í ró.“`
      : `„Ég vel <strong>Samstarf</strong> af þessum tveimur — mér þykir gott að undirbúa morgundaginn saman á jafningjagrundvelli.“`;
  }

  S.mood = 'interested';
  S.wsChoiceReason = `<strong>${ACTIVE_CLIENT.name} (valdi ${pathNames[chosen]}):</strong> ${reason}`;
  S.wsMode = chosen;
  S.wsStep = 'pick';
  S.wsTargetUid = null;
  S.wsProposals = [];

  if (chosen === 'collab') {
    executeCollaborate();
    return;
  }
  SFX.trait(2);
  renderWorkshop();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function toggleWsProposal(val) {
  const idx = S.wsProposals.indexOf(val);
  if (idx >= 0) S.wsProposals.splice(idx, 1);
  else if (S.wsProposals.length < 2) S.wsProposals.push(val);
  else S.wsProposals.splice(0, 1, val);
  SFX.tap(); renderWorkshop();
}

// 1. 🛠️ AÐLAGA (CMOP-E Adapting: Umhverfi / Iðja / Manneskja)
function submitWsProposals() {
  if (S.wsMode === 'hub') {
    submitWsHubProposals();
    return;
  }
  if (S.wsMode === 'adapt') {
    if (S.wsProposals.length !== 2) return;
    const inst = S.deck.find(d => d.uid === S.wsTargetUid); if (!inst) return;
    const def = CARDS[inst.id];
    const nextCh = getDailyChallenge(Math.min(S.maxDays, S.day + 1));
    let chosen = S.wsProposals[0];
    if (nextCh && nextCh.cmopLens && S.wsProposals.includes(nextCh.cmopLens)) {
      chosen = nextCh.cmopLens;
    } else if (def.load >= 18 && S.wsProposals.includes('env')) {
      chosen = 'env';
    }
    inst.adapted = true;
    inst.adaptType = chosen;
    S.trust = Math.min(100, S.trust + 3);
    if (chosen === 'env') applyMohostGain('env', 3);
    else if (chosen === 'occ') applyMohostGain('proc', 3);
    else applyMohostGain('mot', 3);

    if (def.isCopmGoal) addGoalEvolutionXp(def.goalId, 1);
    if (!S.adaptLog) S.adaptLog = [];
    S.adaptLog.push(`${def.name} (${ADAPT_META[chosen].stamp})`);
    S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> „Góðar tillögur báðar! Ég vel <strong>${ADAPT_META[chosen].name}</strong> — þá hentar þetta mér miklu betur á morgun.“ (+3% Traust)<br><br>✓ Spilið <strong>${def.name}</strong> fékk CMOP-E merkinguna <strong>${ADAPT_META[chosen].stamp}</strong> (${ADAPT_META[chosen].desc})!`;
    S.wsDone = true; SFX.win(); renderWorkshop();
    return;
  }
}

// 2. 📢 MÁLSVÖRN (CMOP-E Advocating — Stofnana- & félagslegt umhverfi!)
function executeAdvocacy(advId) {
  const adv = (ACTIVE_CLIENT.advocacyOpts || []).find(a => a.id === advId);
  if (!adv) return;
  const uos = getUseOfSelfSummary();
  const effectiveMin = uos.bonusTrust ? Math.max(35, adv.minTrust - 8) : adv.minTrust;
  if (S.trust < effectiveMin) {
    S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${adv.rejectResp}<br><br><span style="color:#fb7185;">⚠️ Krefst a.m.k. ${effectiveMin}% Trausts (þú ert í ${S.trust}%). Veldu aðra eflingarleið í kvöld!</span>`;
    S.wsMode = 'hub';
    S.wsHubProposals = [];
    SFX.crash(); renderWorkshop();
    return;
  }
  if (!S.advocacyDone) S.advocacyDone = [];
  if (!S.advocacyDone.includes(adv.id)) S.advocacyDone.push(adv.id);
  S.trust = Math.min(100, S.trust + (adv.trustGain || 5));
  if (adv.mohoBoost) {
    Object.entries(adv.mohoBoost).forEach(([k, v]) => applyMohostGain(k, v));
  }
  if (!S.advocacyLog) S.advocacyLog = [];
  S.advocacyLog.push(adv.title);
  S.wsClientNote = `<strong>${S.playerName}:</strong> ${adv.consentAsk}<br><br><strong>${ACTIVE_CLIENT.name}:</strong> ${adv.acceptResp}`;
  S.wsDone = true; SFX.win(); renderWorkshop();
}

// 3. 🧭 FRÆÐA & ÞJÁLFA (CMOP-E Educating / Coaching — losar hindrunarspil með samtali!)
function executeCoachingReframe(curseUid, style) {
  const cInst = S.deck.find(d => d.uid === curseUid);
  if (!cInst) return;
  const cDef = CARDS[cInst.id];
  S.deck = S.deck.filter(d => d.uid !== curseUid);
  const trustGain = style === 'reframe' ? 4 : 2;
  S.trust = Math.min(100, S.trust + trustGain);
  applyMohostGain('vol', 3);
  if (!S.coachLog) S.coachLog = [];
  S.coachLog.push(`${cDef.name} (${style === 'reframe' ? 'Endurrammun' : 'Skref-fyrir-skref'})`);
  S.wsClientNote = style === 'reframe'
    ? `<strong>${ACTIVE_CLIENT.name} (Fræðsla &amp; Þjálfun):</strong> „Þegar þú setur þetta svona fram — að pása og mörk séu hluti af faglegu ferli — þá sé ég þetta allt öðrum augum.“ (+${trustGain}% Traust)<br><br>✓ Hindrunin <strong>${cDef.name}</strong> (${cDef.curseRoot || ''}) var unnin burt úr stokknum!`
    : `<strong>${ACTIVE_CLIENT.name} (Þjálfun):</strong> „Góð hugmynd að brjóta þetta niður í eitt lítið skref — þetta þvælist ekki lengur fyrir mér á morgun.“ (+${trustGain}% Traust)<br><br>✓ Hindrunin <strong>${cDef.name}</strong> var unnin burt úr stokknum!`;
  S.wsDone = true; SFX.win(); renderWorkshop();
}

// 4. 🤝 SAMSTARF (CMOP-E Collaborating — sameiginlegur undirbúningur)
function executeCollaborate() {
  S.trust = Math.min(100, S.trust + 4);
  if (!S.enablementNextDay) S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0 };
  S.enablementNextDay.loadReduction = Math.max(S.enablementNextDay.loadReduction || 0, 8);
  const g0 = (S.copmActiveGoals || [])[0];
  let evoNote = '';
  if (g0) {
    const r = addGoalEvolutionXp(g0.id, 1);
    evoNote = r.evolved ? ' • ✨ Markmiðsspil þróaðist!' : ' • +1 í framvindu markmiðs';
  }
  const lead = S.wsChoiceReason ? `${S.wsChoiceReason}<br><br>` : '';
  S.wsClientNote = `${lead}<strong>${ACTIVE_CLIENT.name} (Samstarf):</strong> „Gott að fara yfir áætlunina saman í ró — ég mæti miklu rólegri til leiks á morgun.“ (+4% Traust • −8% upphafsálag á morgun${evoNote}!)`;
  S.wsDone = true; SFX.win(); renderWorkshop();
}

function renderWorkshop() {
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  const g = document.getElementById('ws-grid'), sub = document.getElementById('ws-sub');
  const cBox = document.getElementById('ws-client-box'), propsEl = document.getElementById('ws-props');
  const subBtn = document.getElementById('btn-ws-submit'), nextBtn = document.getElementById('btn-nextday');
  g.innerHTML = ''; propsEl.innerHTML = ''; propsEl.classList.add('hidden'); subBtn.classList.add('hidden');
  cBox.classList.add('hidden'); nextBtn.classList.add('hidden');
  nextBtn.onclick = afterWorkshopDone;

  const nextCh = S.day < S.maxDays ? getDailyChallenge(S.day + 1) : null;
  const nextLens = nextCh && nextCh.cmopLens ? CMOP_LENS_META[nextCh.cmopLens] : null;
  const previewBanner = nextCh
    ? `<div class="ws-tomorrow-box">
        <div class="px" style="font-size:10.5px; color:var(--brass-hi); margin-bottom:3px;">📅 VIÐVÖRUN — Á MORGUN (DAGUR ${S.day + 1}) ${nextLens ? `• ${nextLens.icon} ${nextLens.name.toUpperCase()}` : ''}</div>
        <div style="font-size:12.5px;"><strong>${nextCh.name}:</strong> ${nextCh.previewHint || nextCh.rule}</div>
      </div>`
    : '';

  if (S.wsDone) {
    sub.innerHTML = `${previewBanner}<strong style="color:#22c55e;">✓ Sameiginleg eflingarákvörðun tekin fyrir morgundaginn!</strong>`;
    if (S.wsClientNote) { cBox.innerHTML = S.wsClientNote; cBox.classList.remove('hidden'); }
    if (S.wsMode === 'adapt' && S.wsTargetUid) {
      const updated = S.deck.find(d => d.uid === S.wsTargetUid);
      if (updated) g.appendChild(makeCardEl(updated, () => {}));
    }
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = ((S.day === 2 && !S.copmReassessDaysDone.includes(3)) || (S.day === 4 && !S.copmReassessDaysDone.includes(5)))
      ? `📋 COPM ENDURMAT & NÝTT MARKMIÐ (DAGUR ${S.day + 1}) ▶`
      : `☀️ HEFJA DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶`;
    return;
  }

  // HUB: UPPRUNALEGA FÆRIBANDSLÍNAN + ÞÚ LEGGUR TIL 2 LEIÐIR → SKJÓLSTÆÐINGUR VELUR 1!
  if (S.wsMode === 'hub') {
    const curses = S.deck.filter(d => CARDS[d.id]?.type === 'curse');
    const availAdvs = (ACTIVE_CLIENT.advocacyOpts || []).filter(a => a.unlockDay <= S.day && !(S.advocacyDone || []).includes(a.id));
    const hasAdaptable = S.deck.some(d => CARDS[d.id]?.type !== 'curse' && !d.adapted);
    const picked = S.wsHubProposals || [];
    const availCount = (hasAdaptable ? 1 : 0) + (availAdvs.length ? 1 : 0) + (curses.length ? 1 : 0) + 1;
    const needCount = Math.min(2, availCount);

    sub.innerHTML = `${previewBanner}
      <div class="ws-faeriband-line"><strong>„Tíminn á Færibandinu er naumur — veldu einn hlut til að vinna í fyrir morgundaginn:“</strong></div>
      <div style="margin-top:4px;">Stingdu upp á <strong>${needCount} eflingarleiðum</strong> (${picked.length}/${needCount}) og leyfðu <strong>${clientName('dat')} að velja</strong> hvor hentar betur!</div>`;
    if (S.wsClientNote) { cBox.innerHTML = S.wsClientNote; cBox.classList.remove('hidden'); }
    propsEl.classList.remove('hidden');
    propsEl.innerHTML = `
      <button onclick="toggleWsHubProposal('adapt')" class="ws-prop-card ${picked.includes('adapt') ? 'picked' : ''}" ${hasAdaptable ? '' : 'disabled'}>
        <div class="px" style="font-size:12px; color:var(--accent); margin-bottom:4px;">${picked.includes('adapt') ? '✓ ' : ''}🛠️ AÐLAGA (Efnislegt umhverfi / Iðja / Færni)</div>
        <div style="font-size:11.5px; color:var(--muted);">Aðlaga 1 spil með CMOP-E stimpli (🏠 Umhverfi / 🛠️ Iðja / 🧠 Færni) fyrir morgundaginn.</div>
      </button>
      <button onclick="toggleWsHubProposal('advocate')" class="ws-prop-card ${picked.includes('advocate') ? 'picked' : ''}" ${availAdvs.length ? '' : 'disabled'}>
        <div class="px" style="font-size:12px; color:#38bdf8; margin-bottom:4px;">${picked.includes('advocate') ? '✓ ' : ''}📢 MÁLSVÖRN (Félags- &amp; stofnanaumhverfi) ${availAdvs.length ? `(${availAdvs.length})` : ''}</div>
        <div style="font-size:11.5px; color:var(--muted);">${availAdvs.length ? 'Tala máli skjólstæðings við vinnuveitanda / Færibandið — mýkir erfiða framtíðardaga!' : 'Engin ný málsvörn tiltæk í dag (opnast á D2–D3).'}</div>
      </button>
      <button onclick="toggleWsHubProposal('coach')" class="ws-prop-card ${picked.includes('coach') ? 'picked' : ''}" ${curses.length ? '' : 'disabled'}>
        <div class="px" style="font-size:12px; color:#fb7185; margin-bottom:4px;">${picked.includes('coach') ? '✓ ' : ''}🧭 FRÆÐA &amp; ÞJÁLFA (Menningarlegt umhverfi &amp; Vilji · ${curses.length})</div>
        <div style="font-size:11.5px; color:var(--muted);">${curses.length ? 'Endurramma og losa 1 hindrunarspil (Óreiða / Efi / Mótþrói / Bakslag) með samtali.' : 'Engar virkar hindranir í stokknum!'}</div>
      </button>
      <button onclick="toggleWsHubProposal('collab')" class="ws-prop-card ${picked.includes('collab') ? 'picked' : ''}">
        <div class="px" style="font-size:12px; color:#4ade80; margin-bottom:4px;">${picked.includes('collab') ? '✓ ' : ''}🤝 SAMSTARF (Vilji &amp; Vanamynstur)</div>
        <div style="font-size:11.5px; color:var(--muted);">Undirbúa morgundaginn saman í ró (+4% Traust, −8% upphafsálag &amp; framvinda í markmiði).</div>
      </button>
    `;
    subBtn.classList.remove('hidden');
    subBtn.disabled = picked.length < needCount;
    subBtn.textContent = picked.length >= needCount
      ? `💬 Leggja tillögurnar fyrir ${ACTIVE_CLIENT.name} (hann velur 1) ▶`
      : `Veldu ${needCount} tillögur fyrir ${clientName('acc')} (${picked.length}/${needCount})`;
    return;
  }

  if (S.wsChoiceReason) { cBox.innerHTML = S.wsChoiceReason; cBox.classList.remove('hidden'); }

  // 1. 🛠️ AÐLAGA
  if (S.wsMode === 'adapt') {
    const list = S.deck.filter(d => CARDS[d.id]?.type !== 'curse' && !d.adapted);
    if (S.wsStep === 'pick') {
      sub.innerHTML = `${previewBanner}🛠️ <strong>Aðlaga (Skref 1/2):</strong> Veldu eitt spil til að aðlaga með ${clientName('dat')}:`;
      list.forEach(inst => {
        g.appendChild(makeCardEl(inst, () => { S.wsTargetUid = inst.uid; S.wsStep = 'pick_proposals'; S.wsProposals = []; SFX.tap(); renderWorkshop(); }));
      });
    } else {
      const target = S.deck.find(d => d.uid === S.wsTargetUid);
      if (target) g.appendChild(makeCardEl(target, () => { S.wsStep = 'pick'; S.wsProposals = []; SFX.tap(); renderWorkshop(); }));
      sub.innerHTML = `${previewBanner}🛠️ <strong>Skref 2/2:</strong> Veldu <strong>2 CMOP-E aðlögunartillögur</strong> til að bjóða ${clientName('dat')} (${S.wsProposals.length}/2):`;
      propsEl.classList.remove('hidden');
      const opts = [
        { k:'env', title:'🏠 Umhverfisaðlögun', sub: ADAPT_META.env.desc },
        { k:'occ', title:'🛠️ Stigbreytt iðja', sub: ADAPT_META.occ.desc },
        { k:'person', title:'🧠 Færni- & orkuvernd', sub: ADAPT_META.person.desc }
      ];
      propsEl.innerHTML = opts.map(o => `
        <button onclick="toggleWsProposal('${o.k}')" class="ws-prop-card ${S.wsProposals.includes(o.k) ? 'picked' : ''}">
          <div class="px" style="font-size:12px; color:var(--accent); margin-bottom:4px;">${S.wsProposals.includes(o.k) ? '✓ ' : ''}${o.title}</div>
          <div style="font-size:11.5px; color:var(--muted);">${o.sub}</div>
        </button>
      `).join('');
      subBtn.classList.remove('hidden');
      subBtn.disabled = S.wsProposals.length !== 2;
      subBtn.textContent = S.wsProposals.length === 2 ? `💬 Leggja 2 tillögur fyrir ${ACTIVE_CLIENT.name} ▶` : `Veldu 2 tillögur (${S.wsProposals.length}/2)`;
    }
    return;
  }

  // 2. 📢 MÁLSVÖRN
  if (S.wsMode === 'advocate') {
    const availAdvs = (ACTIVE_CLIENT.advocacyOpts || []).filter(a => a.unlockDay <= S.day && !(S.advocacyDone || []).includes(a.id));
    sub.innerHTML = `${previewBanner}📢 <strong>Málsvörn (CMOP-E Advocating):</strong> Talaðu máli skjólstæðings í félags- og stofnanaumhverfi (með samþykki hans!):`;
    propsEl.classList.remove('hidden');
    propsEl.innerHTML = availAdvs.map(a => `
      <button onclick="executeAdvocacy('${a.id}')" class="ws-prop-card">
        <div class="px" style="font-size:12px; color:#38bdf8; margin-bottom:4px;">${a.icon} ${a.title}</div>
        <div style="font-size:11.5px; color:var(--muted);">${a.sub}</div>
      </button>
    `).join('');
    return;
  }

  // 3. 🧭 FRÆÐA & ÞJÁLFA (ENDURRAMMA & LOSA HINDRUNARSPIL!)
  if (S.wsMode === 'coach') {
    const curses = S.deck.filter(d => CARDS[d.id]?.type === 'curse');
    if (!S.wsTargetUid) {
      sub.innerHTML = `${previewBanner}🧭 <strong>Fræða &amp; Þjálfa (Skref 1/2):</strong> Veldu 1 hindrunarspil til að vinna með í samtali:`;
      curses.forEach(inst => {
        g.appendChild(makeCardEl(inst, () => { S.wsTargetUid = inst.uid; SFX.tap(); renderWorkshop(); }));
      });
    } else {
      const target = S.deck.find(d => d.uid === S.wsTargetUid);
      if (target) g.appendChild(makeCardEl(target, () => { S.wsTargetUid = null; SFX.tap(); renderWorkshop(); }));
      const def = target ? CARDS[target.id] : null;
      sub.innerHTML = `${previewBanner}🧭 <strong>Skref 2/2:</strong> Hvernig vinnurðu með <strong>${def?.name || 'hindrunina'}</strong> (${def?.curseRoot || ''})?`;
      propsEl.classList.remove('hidden');
      propsEl.innerHTML = `
        <button onclick="executeCoachingReframe('${S.wsTargetUid}', 'reframe')" class="ws-prop-card">
          <div class="px" style="font-size:12px; color:#4ade80; margin-bottom:4px;">💡 Endurramma viðhorfið (Fræðsla)</div>
          <div style="font-size:11.5px; color:var(--muted);">Sýna að mörk, pásuferli og stuðningur eru styrkur — ekki uppgjöf (+4% Traust &amp; losar hindrun!).</div>
        </button>
        <button onclick="executeCoachingReframe('${S.wsTargetUid}', 'step')" class="ws-prop-card">
          <div class="px" style="font-size:12px; color:#facc15; margin-bottom:4px;">📋 Brjóta niður í lítið skref (Þjálfun)</div>
          <div style="font-size:11.5px; color:var(--muted);">Gera einfalda 2-skrefa áætlun til að létta byrðinni (+2% Traust &amp; losar hindrun!).</div>
        </button>
      `;
    }
  }
}

function afterWorkshopDone() { startNextDay(); }

function renderEnd() {
  const t = document.getElementById('end-title'), b = document.getElementById('end-body');
  drawClientPortrait(document.getElementById('end-port'), S.endResult === 'graduated' ? 'interested' : 'tired', false);
  const mSum = MOHOST_KEYS.map(k => `${DOM_META[k].icon} ${DOM_META[k].short}: <strong>${mohoLevel(Math.round(S.mohost[k])).short}</strong>`).join(' • ');
  const adapts = (S.adaptLog && S.adaptLog.length) ? S.adaptLog.join(', ') : 'Engar';
  const coaches = (S.coachLog && S.coachLog.length) ? S.coachLog.join(', ') : 'Engar';
  const advs = (S.advocacyLog && S.advocacyLog.length) ? S.advocacyLog.join(', ') : 'Engar';
  const tools = (S.unlockedTools && S.unlockedTools.length)
    ? S.unlockedTools.map(id => ACTIVE_CLIENT.copingTools.find(x => x.id === id)?.name).filter(Boolean).join(', ')
    : 'Engin';
  const cpTitle = ACTIVE_CLIENT.coreProject ? ACTIVE_CLIENT.coreProject.title : 'Kjarnaverkefni';
  const cpSum = S.coreProjectDone ? `🏆 Klárað (${cpTitle}!)` : S.coreProjectUnlocked ? `Opnað (${S.coreProjectSteps}/${ACTIVE_CLIENT.coreProject.maxSteps})` : 'Óuppgötvað';
  const uos = getUseOfSelfSummary();
  const summaryHtml = `<div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--border); font-size:13px; text-align:left;">
    <strong>📊 Samantekt meðferðar (${ACTIVE_CLIENT.name}):</strong><br>
    • <strong>MOHOST (6 svið):</strong> ${mSum}<br>
    • <strong>COPM (1–10):</strong> Framkvæmd <strong>${S.copmPerf.toFixed(1)}</strong> (${copmGainPerf() >= 0 ? '+' : ''}${copmGainPerf()}) • Ánægja <strong>${S.copmSat.toFixed(1)}</strong> (${copmGainSat() >= 0 ? '+' : ''}${copmGainSat()}) (Markmið: ≥ +2.0 á báðum)<br>
    • <strong>Therapeutic Use of Self:</strong> <strong style="color:${uos.col};">${uos.style}</strong> — ${uos.note}<br>
    • <strong>✨ Andleg vídd / Kjarnaverkefni:</strong> ${cpSum}<br>
    • <strong>🛠️ Aðlaganir:</strong> ${adapts} • <strong>📢 Málsvörn:</strong> ${advs}<br>
    • <strong>🧭 Fræðsla/Þjálfun:</strong> ${coaches} • <strong>🧰 Bjargráð:</strong> ${tools}
  </div>`;

  if (S.endResult === 'graduated') {
    SFX.win(); t.textContent = `🎓 ÚTSKRIFT: ${ACTIVE_CLIENT.name.toUpperCase()} NÁÐI MARKMIÐUM!`; t.style.color = '#22c55e';
    b.innerHTML = `<strong>Vel gert, ${S.playerName}!</strong><br><br>${ACTIVE_CLIENT.name} útskrifaðist á Degi ${S.day}/${S.maxDays} með öll 6 MOHOST-sviðin í <strong>A/F (≥2 F)</strong> og <strong>COPM +${copmGain()}</strong> á 1–10 kvarða!<br><br>🏥 <strong>Uppgjör Færibandsins:</strong> Þú sannaðir að manneskjuleg MOHO + CMOP-E iðjuþjálfun skilar raunverulegum bata!${summaryHtml}`;
  } else if (S.endResult === 'dropout') {
    SFX.crash(); t.textContent = `✖ BROTTFALL — ${ACTIVE_CLIENT.name.toUpperCase()} HÆTTI`; t.style.color = '#fb7185';
    const dq = typeof ACTIVE_CLIENT.dropoutQuote === 'function'
      ? ACTIVE_CLIENT.dropoutQuote(S.playerName)
      : `„Heyrðu ${S.playerName}… ég held þetta sé bara búið hjá mér.“`;
    b.innerHTML = `<em>${dq}</em><br><br><strong>Klínísk hugleiðing:</strong> Þegar álag fer ítrekað yfir þolmörk eða traust rofnar brotnar trú skjólstæðings á eigin getu. Virk hlustun, aðlögun og hófleg stigbreyting skipta sköpum.${summaryHtml}`;
  } else {
    SFX.crash(); t.textContent = '⏳ TÍMINN RANN ÚT (FÆRIBANDIÐ)'; t.style.color = '#f59e0b';
    b.innerHTML = `${S.maxDays} dagar á Færibandinu liðu án þess að bæði <strong>MOHOST (allt A/F, ≥2 F)</strong> og <strong>COPM (+2.0)</strong> næðust.<br><br><strong>Klínísk hugleiðing:</strong> Nýttu 50–99% Flæðissvæðið fyrir 3× MOHOST-bata, CMOP-E eflingu og Þátttöku-verðlaunin á erfiðum dögum!${summaryHtml}`;
  }
}
