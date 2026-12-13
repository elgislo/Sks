// ============================================================================
// 13.5 COPM MARKMIÐSSPIL (LISTAVAL Á DEGI 1/3/5 + 1–10 LEVEL-UP & CARD EVOLUTION)
// ============================================================================
function renderCopmPips(val, prevVal, cls) {
  const cur = Math.round(val);
  const old = Math.round(prevVal ?? val);
  let html = '<div class="copm-pips">';
  for (let i = 1; i <= 10; i++) {
    const isOn = i <= cur;
    const isNew = isOn && i > old;
    html += `<div class="copm-pip ${isOn ? cls : ''} ${isNew ? 'pip-gain' : ''}"></div>`;
  }
  return html + '</div>';
}

function applyCopmReassessmentNumbers() {
  const mAvg = mohostAvg();
  const relapsesSince = Math.max(0, (S.relapses || 0) - (S.relapsesAtLastCopm || 0));
  const evolvedIds = [];
  (S.copmActiveGoals || []).forEach(g => {
    g.prevP = g.p;
    g.prevS = g.s;
    const deckInst = (S.deck || []).find(d => d.id === `goal_${g.id}`);
    const adaptedBonus = deckInst && deckInst.adapted ? 1 : 0;
    const playBoost = Math.min(4, Math.floor((g.plays || 0) * 0.8 + (g.flowPlays || 0) * 0.9));
    const mohostBoost = Math.max(0, Math.floor((mAvg - 30) / 14));
    const targetP = Math.max(g.p, Math.min(10, g.initP + playBoost + mohostBoost + adaptedBonus));
    const pGain = Math.max(0, targetP - g.p);
    g.p = targetP;

    // Satisfaction reflects Trust, Flow, Core Project completion — and lags behind if relapses happened!
    const trustBonus = S.trust >= 70 ? 1 : S.trust < 40 ? -1 : 0;
    const coreBonus = S.coreProjectDone ? 1 : 0;
    const relapseLag = relapsesSince > 0 ? Math.min(2, relapsesSince) : 0;
    const rawS = g.s + Math.max(0, pGain) + trustBonus + coreBonus - relapseLag;
    g.s = Math.max(1, Math.min(10, Math.round(rawS)));

    const oldStage = g.stage || goalStageFromP(g.prevP);
    const newStage = goalStageFromP(g.p);
    g.stage = newStage;
    if (newStage > oldStage) evolvedIds.push(g.id);
  });
  S.relapsesAtLastCopm = S.relapses || 0;
  syncCopmAvg();
  return evolvedIds;
}

function openCopmScreen(mode = 'pick') {
  S.phase = 'copm';
  S.copmMode = mode; // 'pick' | 'reassess'
  S.copmPickSel = [];
  S.copmLastResult = null;
  S.copmJustEvolvedIds = [];
  if (mode === 'pick') {
    const activeIds = new Set((S.copmActiveGoals || []).map(g => g.id));
    const avail = (ACTIVE_CLIENT.copmPool || []).filter(g => !activeIds.has(g.id)).map(g => g.id);
    S.copmPickOrder = avail.sort(() => Math.random() - 0.5);
  } else if (mode === 'reassess') {
    S.copmJustEvolvedIds = applyCopmReassessmentNumbers();
    if (S.copmJustEvolvedIds.length) SFX.win(); else SFX.trait(2);
  }
  SFX.tap(); render();
}

function toggleCopmPick(goalId) {
  if (S.copmLastResult) return;
  const idx = S.copmPickSel.indexOf(goalId);
  if (idx >= 0) S.copmPickSel.splice(idx, 1);
  else if (S.copmPickSel.length < 3) S.copmPickSel.push(goalId);
  SFX.tap();
  renderCopmScreen();
}

function submitCopmProposals() {
  if (!S.copmPickSel || S.copmPickSel.length < 2) return;
  const pickedDefs = S.copmPickSel.map(id => getGoalDef(id)).filter(Boolean);
  const bads = pickedDefs.filter(g => g.fit === 'bad');
  const greats = pickedDefs.filter(g => g.fit === 'great');
  const oks = pickedDefs.filter(g => g.fit === 'ok');

  // Client chooses the best option from what the OT proposed, AND reacts emotionally!
  let chosen = greats[0] || oks[0] || bads[0];
  let trustDelta = 0;
  let mood = 'thinking';
  let reaction = '';
  let kind = 'pos';

  if (bads.length > 0 && greats.length === 0 && oks.length === 0) {
    trustDelta = -10; mood = 'gruff'; kind = 'neg';
    reaction = `${bads[0].reactReject || ''} ${chosen.reactPick}`;
  } else if (bads.length > 0) {
    trustDelta = -6; mood = 'gruff'; kind = 'neg';
    reaction = `${bads[0].reactReject} — En ef ég á að velja af þessu, þá tek ég frekar: „${chosen.title}“.`;
  } else if (greats.length > 0) {
    trustDelta = 5; mood = 'interested'; kind = 'pos';
    reaction = chosen.reactPick;
  } else {
    trustDelta = 0; mood = 'thinking'; kind = 'pos';
    reaction = chosen.reactPick;
  }

  S.trust = Math.max(5, Math.min(100, S.trust + trustDelta));
  S.mood = mood;

  const newGoalState = {
    id: chosen.id, initP: chosen.initP, initS: chosen.initS,
    p: chosen.initP, s: chosen.initS, prevP: chosen.initP, prevS: chosen.initS,
    plays: 0, flowPlays: 0, stage: goalStageFromP(chosen.initP), dayAdded: S.day
  };
  S.copmActiveGoals.push(newGoalState);
  const cardId = `goal_${chosen.id}`;
  if (!S.deck.some(d => d.id === cardId)) {
    S.deck.push({ uid: `goal_${chosen.id}_${Date.now()}`, id: cardId, adapted: false });
  }
  if (!S.copmPickDaysDone.includes(S.day)) S.copmPickDaysDone.push(S.day);
  syncCopmAvg();

  S.copmLastResult = { chosenId: chosen.id, trustDelta, reaction, kind };
  if (trustDelta > 0) SFX.win();
  else if (trustDelta < 0) SFX.crash();
  else SFX.tap();
  renderCopmScreen();
}

function cheatPickBestCopm() {
  const activeIds = new Set((S.copmActiveGoals || []).map(g => g.id));
  const greats = (ACTIVE_CLIENT.copmPool || []).filter(g => g.fit === 'great' && !activeIds.has(g.id));
  const oks = (ACTIVE_CLIENT.copmPool || []).filter(g => g.fit === 'ok' && !activeIds.has(g.id));
  const picks = [...greats, ...oks].slice(0, 2).map(g => g.id);
  S.copmPickSel = picks;
  submitCopmProposals();
}

function renderCopmScreen() {
  const titleEl = document.getElementById('copm-scr-title');
  const subEl = document.getElementById('copm-scr-sub');
  const listEl = document.getElementById('copm-goals-list');
  const quizEl = document.getElementById('copm-quiz-box');
  const goBtn = document.getElementById('btn-copm-go');
  listEl.innerHTML = ''; quizEl.innerHTML = ''; quizEl.classList.add('hidden'); goBtn.classList.add('hidden');

  if (S.copmMode === 'reassess') {
    titleEl.textContent = `📈 COPM ENDURMAT (DAGUR ${S.day}) • 1–10 ÞRÓUN`;
    subEl.innerHTML = `${ACTIVE_CLIENT.name} metur sjálfur hvernig markmiðin hans ganga núna á <strong>1–10 kvarða</strong>. Þegar <strong>Framkvæmd</strong> nær <strong>4</strong> eða <strong>7</strong> þróast Markmiðsspilið upp um stig!`;

    const cardsWrap = document.createElement('div');
    (S.copmActiveGoals || []).forEach(gSt => {
      const gDef = getGoalDef(gSt.id); if (!gDef) return;
      const evolved = (S.copmJustEvolvedIds || []).includes(gSt.id);
      const stLbl = ['STIG I', 'STIG II', 'STIG III'][Math.max(0, (gSt.stage || 1) - 1)];
      const box = document.createElement('div');
      box.className = `copm-goal-card ${evolved ? 'evolved' : ''}`;
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <div style="font-weight:800; font-size:13.5px;">${gDef.title}</div>
          <span class="copm-stage-pill px ${gSt.stage >= 3 ? 's3' : ''}">${evolved ? `✨ ÞRÓAÐIST → ${stLbl}!` : stLbl}</span>
        </div>
        <div class="copm-bar-row"><span>Framkvæmd</span>${renderCopmPips(gSt.p, gSt.prevP, 'p-on')}<strong>${gSt.p}/10</strong></div>
        <div class="copm-bar-row"><span>Ánægja</span>${renderCopmPips(gSt.s, gSt.prevS, 's-on')}<strong>${gSt.s}/10</strong></div>
      `;
      if (evolved) {
        const previewRow = document.createElement('div');
        previewRow.style.cssText = 'display:flex; justify-content:center; margin-top:10px;';
        previewRow.appendChild(makeCardEl({ uid:`ev_${gSt.id}`, id:`goal_${gSt.id}`, adapted:false }, () => {}));
        box.appendChild(previewRow);
      }
      cardsWrap.appendChild(box);
    });
    listEl.appendChild(cardsWrap);

    const canPickMore = (S.copmActiveGoals || []).length < 3 && (S.day === 3 || S.day === 5) && !S.copmPickDaysDone.includes(S.day);
    goBtn.classList.remove('hidden');
    goBtn.textContent = canPickMore
      ? `🎯 BÆTA VIÐ ${(S.copmActiveGoals || []).length + 1}. MARKMIÐSSPILINU ▶`
      : `▶ HALDA ÁFRAM Á DAG ${S.day}`;
    return;
  }

  // PICK MODE: Mobile-friendly list of 6-8 items, ZERO numbers/hints upfront!
  const goalNum = (S.copmActiveGoals || []).length + (S.copmLastResult ? 0 : 1);
  titleEl.textContent = `🎯 COPM MARKMIÐ ${goalNum}/3 • ${ACTIVE_CLIENT.name.toUpperCase()}`;

  if (S.copmLastResult) {
    const res = S.copmLastResult;
    const gDef = getGoalDef(res.chosenId);
    const gSt = getGoalState(res.chosenId);
    subEl.innerHTML = `${ACTIVE_CLIENT.name} valdi markmið sitt og mat upphafsstöðuna á <strong>1–10 kvarða</strong>. Nýtt Markmiðsspil er komið í stokkinn!`;
    const trustTxt = res.trustDelta > 0 ? `+${res.trustDelta}% Traust!` : res.trustDelta < 0 ? `${res.trustDelta}% Traust!` : 'Hlutlaus viðbrögð';
    listEl.innerHTML = `
      <div class="dlg-feedback ${res.kind}" style="text-align:left; margin-bottom:10px;">
        <div style="margin-bottom:4px;"><strong>${ACTIVE_CLIENT.name}:</strong> ${res.reaction}</div>
        <div style="font-size:12px; opacity:0.9;">🤝 ${trustTxt} (Traust: ${S.trust}%)</div>
      </div>
      <div class="copm-goal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <div style="font-weight:800; font-size:13.5px;">${gDef.title}</div>
          <span class="copm-stage-pill px">${['STIG I', 'STIG II', 'STIG III'][Math.max(0, (gSt.stage || 1) - 1)]}</span>
        </div>
        <div class="copm-bar-row"><span>Framkvæmd</span>${renderCopmPips(gSt.p, gSt.p, 'p-on')}<strong>${gSt.p}/10</strong></div>
        <div class="copm-bar-row"><span>Ánægja</span>${renderCopmPips(gSt.s, gSt.s, 's-on')}<strong>${gSt.s}/10</strong></div>
      </div>
      <div id="copm-new-card-wrap" style="display:flex; justify-content:center; margin:10px 0 4px;"></div>
    `;
    const cWrap = document.getElementById('copm-new-card-wrap');
    if (cWrap) cWrap.appendChild(makeCardEl({ uid:`new_g_${gDef.id}`, id:`goal_${gDef.id}`, adapted:false }, () => {}));
    goBtn.classList.remove('hidden');
    goBtn.textContent = `▶ HEFJA DAG ${S.day} Á SPILABORÐINU`;
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    return;
  }

  subEl.innerHTML = `Veldu <strong>2–3 tillögur</strong> af listanum til að leggja fyrir ${ACTIVE_CLIENT.name} út frá því sem hann sagði í viðtalinu — <em>hann velur sjálfur eitt Markmiðsspil!</em>`;
  const availIds = (S.copmPickOrder && S.copmPickOrder.length) ? S.copmPickOrder : (ACTIVE_CLIENT.copmPool || []).map(g => g.id);
  const headBar = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
    <span style="font-size:12px; color:var(--muted); font-weight:800;">Valdar tillögur: <strong style="color:var(--accent);">${S.copmPickSel.length}/3</strong> (lágmark 2)</span>
    <button onclick="cheatPickBestCopm()" class="dev-quick-btn" title="Prófunartakki: velur bestu tillögurnar">⚡ Rétt svar</button>
  </div>`;
  const itemsHtml = availIds.map(id => {
    const g = getGoalDef(id); if (!g) return '';
    const picked = S.copmPickSel.includes(id);
    return `<button onclick="toggleCopmPick('${id}')" class="copm-pick-item ${picked ? 'picked' : ''}">
      <span>${picked ? '✓ ' : ''}${g.title}</span>
      <span class="copm-pick-domain">${g.area}</span>
    </button>`;
  }).join('');
  listEl.innerHTML = `${headBar}<div class="copm-pick-list">${itemsHtml}</div>
    <button onclick="submitCopmProposals()" class="cta-brass" style="padding:11px;" ${S.copmPickSel.length < 2 ? 'disabled' : ''}>
      ${S.copmPickSel.length >= 2 ? `💬 LEGGA ${S.copmPickSel.length} TILLÖGUR FYRIR ${ACTIVE_CLIENT.name.toUpperCase()} ▶` : `VELDU 2–3 TILLÖGUR (${S.copmPickSel.length}/2)`}
    </button>`;
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function finishCopmScreen() {
  if (S.copmMode === 'reassess') {
    if (!S.copmReassessDaysDone.includes(S.day)) S.copmReassessDaysDone.push(S.day);
    const canPickMore = (S.copmActiveGoals || []).length < 3 && (S.day === 3 || S.day === 5) && !S.copmPickDaysDone.includes(S.day);
    if (canPickMore) { openCopmScreen('pick'); return; }
    SFX.slam(); startTable(); return;
  }
  SFX.slam(); startTable();
}

function startNextDay() {
  if (S.day >= S.maxDays) {
    applyCopmReassessmentNumbers();
    if (mohostGradCheck().ok && copmGradOk()) {
      S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.showGylfi = false; S.dlgFb = null;
      applyFollowUpLine(); render(); return;
    }
    S.phase = 'end'; S.endResult = 'timeout'; render(); return;
  }
  S.day++;
  if ((S.day === 3 || S.day === 5) && !S.copmReassessDaysDone.includes(S.day) && (S.copmActiveGoals || []).length > 0) {
    openCopmScreen('reassess'); return;
  }
  SFX.slam(); startTable();
}

// ============================================================================
// 13.6 KJARNAVERKEFNI (HIDDEN CORE PROJECT — GOLDEN HERO CARD!)
// ============================================================================
function unlockCoreProject(silent = false) {
  const cp = ACTIVE_CLIENT.coreProject; if (!cp) return;
  S.coreProjectUnlocked = true;
  if (S.deck.length > 0 && !S.deck.some(d => d.id === cp.cardId)) {
    S.deck.push({ uid: `core_proj_${cp.cardId}`, id: cp.cardId, adapted: false });
  }
  if (!silent) {
    showCoreProjectModal('unlock');
  }
}

function showCoreProjectModal(mode) {
  const cp = ACTIVE_CLIENT.coreProject; if (!cp) return;
  const tagEl = document.getElementById('core-pop-tag');
  const titleEl = document.getElementById('core-pop-title');
  const cardWrap = document.getElementById('core-pop-card');
  const bodyEl = document.getElementById('core-pop-body');
  const flashEl = document.getElementById('core-flash');
  cardWrap.innerHTML = '';
  if (mode === 'complete') {
    tagEl.textContent = '★ BÓNUSSAGA KLÁRUÐ! ★';
    titleEl.textContent = cp.completeTitle;
    bodyEl.innerHTML = cp.completeStory;
  } else {
    tagEl.textContent = '★ KJARNAVERKEFNI OPNAÐ! ★';
    titleEl.textContent = cp.title;
    bodyEl.innerHTML = cp.unlockIntro;
  }
  const el = makeCardEl({ uid:`pop_cp_${cp.cardId}`, id:cp.cardId, adapted:false }, () => {});
  el.style.marginLeft = '0';
  cardWrap.appendChild(el);

  // Endurræsa hvíta skjá-blikkið + Level-Up hljóð & gullnar pixel-flugeldasprengingar!
  if (flashEl) {
    flashEl.style.animation = 'none';
    void flashEl.offsetWidth;
    flashEl.style.animation = '';
  }
  document.getElementById('core-pop').classList.remove('hidden');

  if (typeof SFX !== 'undefined') {
    if (typeof SFX.levelUp === 'function') SFX.levelUp();
    else SFX.win();
  }
  if (typeof FX !== 'undefined') {
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.48;
    FX.burst(cx, cy, '#fde047', 48, 9.5);
    setTimeout(() => FX.burst(cx - 120, cy - 55, '#ecc26c', 30, 8), 130);
    setTimeout(() => FX.burst(cx + 120, cy - 55, '#48b8b0', 30, 8), 250);
    if (typeof FX.fireworks === 'function') FX.fireworks(cx, cy, '#fde047');
  }
}

function closeCorePop() {
  document.getElementById('core-pop').classList.add('hidden');
  SFX.tap();
}

