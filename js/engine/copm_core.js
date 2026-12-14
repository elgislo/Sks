// ============================================================================
// 13.5 COPM MARKMIÐSSPIL (HLUSTUNARPRÓF → MIKILVÆGI 1–10 → SAMNINGAVIÐRÆÐUR
//      → FRAMKVÆMD & ÁNÆGJA 1–10 + SÝNILEG EVOLUTION-STIKA + IÐJUJAFNVÆGI)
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

function fmtCopmVal(v) {
  const r = Math.round((v || 0) * 10) / 10;
  return Number.isInteger(r) ? `${r}` : r.toFixed(1).replace('.', ',');
}

// Bætir Evolution-reynslu á Markmiðsspil (sýnileg stika á spilinu!) og þróar þegar stika fyllist
function addGoalEvolutionXp(goalId, xpGain) {
  const gSt = getGoalState(goalId);
  if (!gSt || xpGain <= 0) return { evolved: false, goal: gSt };
  gSt.xp = (gSt.xp || 0) + xpGain;
  let evolved = false;
  let newStage = gSt.stage || 1;
  while (newStage < 3) {
    const need = evoNeededForStage(newStage);
    if (gSt.xp >= need) {
      gSt.xp -= need;
      newStage++;
      evolved = true;
    } else break;
  }
  if (evolved) {
    gSt.stage = newStage;
    // Samræma COPM Framkvæmd við þróunina (Stig II >= 4, Stig III >= 7)
    const minP = newStage === 3 ? 7 : 4;
    if (gSt.p < minP) {
      gSt.prevP = gSt.p;
      gSt.p = minP;
    }
    syncCopmAvg();
  }
  return { evolved, newStage, goal: gSt };
}

function applyCopmReassessmentNumbers() {
  const mAvg = mohostAvg();
  const relapsesSince = Math.max(0, (S.relapses || 0) - (S.relapsesAtLastCopm || 0));
  const bal = getOccupationalBalanceInfo();
  const evolvedIds = [];

  (S.copmActiveGoals || []).forEach(g => {
    g.prevP = g.p;
    g.prevS = g.s;
    const deckInst = (S.deck || []).find(d => d.id === `goal_${g.id}`);
    const adaptedBonus = deckInst && deckInst.adapted ? 0.5 : 0;
    const playBoost = Math.min(4, Math.floor((g.plays || 0) * 0.7 + (g.flowPlays || 0) * 0.8));
    const mohostBoost = Math.max(0, Math.floor((mAvg - 34) / 14));
    const stageFloor = g.stage >= 3 ? 7 : g.stage >= 2 ? 4 : g.initP;
    const targetP = Math.max(g.p, stageFloor, Math.min(10, +(g.initP + playBoost + mohostBoost + adaptedBonus).toFixed(1)));
    const pGain = Math.max(0, targetP - g.p);
    g.p = targetP;

    const trustBonus = S.trust >= 70 ? 0.5 : S.trust < 40 ? -0.5 : 0;
    const coreBonus = S.coreProjectDone ? 0.5 : 0;
    const balBonus = bal.balanced ? 0.5 : 0;
    const relapseLag = relapsesSince > 0 ? Math.min(1.5, relapsesSince * 0.75) : 0;
    const rawS = g.s + Math.max(0, pGain * 0.8) + trustBonus + coreBonus + balBonus - relapseLag;
    g.s = Math.max(1, Math.min(10, Math.round(rawS * 2) / 2));

    const oldStage = g.stage || 1;
    const pStage = goalStageFromP(g.p);
    if (pStage > oldStage) {
      g.stage = pStage;
      g.xp = 0;
      evolvedIds.push(g.id);
    }
  });
  S.relapsesAtLastCopm = S.relapses || 0;
  syncCopmAvg();
  return evolvedIds;
}

function openCopmScreen(mode = 'pick') {
  S.phase = 'copm';
  S.copmMode = mode; // 'pick' | 'reassess'
  S.copmStep = 'pick'; // 'pick' (veldu 2 af 6) -> 'done' (hann velur 1 + spila-popp & breyting!)
  S.copmPickSel = [];
  S.copmLastResult = null;
  S.copmJustEvolvedIds = [];
  if (mode === 'pick') {
    const activeIds = new Set((S.copmActiveGoals || []).map(g => g.id));
    const pool = (ACTIVE_CLIENT.copmPool || []).filter(g => !activeIds.has(g.id));
    const goods = pool.filter(g => g.fit !== 'bad').sort(() => Math.random() - 0.5).slice(0, 3);
    const bads = pool.filter(g => g.fit === 'bad').sort(() => Math.random() - 0.5).slice(0, 3);
    S.copmPickOrder = [...goods, ...bads].sort(() => Math.random() - 0.5).map(g => g.id);
  } else if (mode === 'reassess') {
    S.copmJustEvolvedIds = applyCopmReassessmentNumbers();
    if (S.copmJustEvolvedIds.length) SFX.win(); else SFX.trait(2);
  }
  SFX.tap(); render();
}

function toggleCopmPick(goalId) {
  if (S.copmStep !== 'pick') return;
  const idx = S.copmPickSel.indexOf(goalId);
  if (idx >= 0) S.copmPickSel.splice(idx, 1);
  else if (S.copmPickSel.length < 2) S.copmPickSel.push(goalId);
  else S.copmPickSel.splice(0, 1, goalId);
  SFX.tap();
  renderCopmScreen();
}

// SKJÓLSTÆÐINGUR VELUR 1 AF 2 TILLÖGUM OG SEGIR AF HVERJU -> SPILIÐ POPPAR UPP + BREYTING FADE-IN!
function submitCopmTwoPicks() {
  if (!S.copmPickSel || S.copmPickSel.length < 2) return;
  const pickedDefs = S.copmPickSel.map(id => getGoalDef(id)).filter(Boolean);
  const goods = pickedDefs.filter(g => g.fit !== 'bad').sort((a, b) => (b.importance || 5) - (a.importance || 5));
  const bads = pickedDefs.filter(g => g.fit === 'bad');

  let chosen = goods[0] || pickedDefs[0];
  let trustDelta = 0, loadMod = 0, baseMod = 0, initSatMod = 0;
  let kind = 'pos', reaction = '', changeTitle = '', changeDesc = '';

  if (bads.length === 0) {
    // Báðar tillögur passa vel!
    chosen = goods[0];
    trustDelta = 5;
    loadMod = -4;
    baseMod = 3;
    recordUseOfSelf('best');
    S.mood = 'interested';
    reaction = `${chosen.reactPick || chosen.impQuote} „Mér finnst best að byrja á þessu (Mikilvægi ${chosen.importance || 8}/10).“`;
    changeTitle = '✨ SAMSTILLT MARKMIÐ';
    changeDesc = 'Báðar tillögur pössuðu við skjólstæðinginn — spilið fær <strong>+3 í kraft</strong> og <strong>−4% lægra álag</strong>!';
  } else if (bads.length === 1) {
    // Önnur góð, hin slæm — skjólstæðingur hafnar slæmu og velur góðu!
    chosen = goods[0];
    trustDelta = 0;
    recordUseOfSelf('good');
    S.mood = 'thinking';
    const rejBit = bads[0].reactReject ? `${bads[0].reactReject} ` : '';
    reaction = `${rejBit}„Ég vel frekar <strong>${chosen.title}</strong> — það passar miklu betur við mig.“`;
    changeTitle = '⚖️ SKJÓLSTÆÐINGUR VALDI BETRI LEIÐ';
    changeDesc = 'Önnur tillagan passaði vel — markmiðsspilið fer óbreytt í stokkinn.';
  } else {
    // Báðar slæmar — mótþrói & þyngra álag!
    chosen = pickedDefs[0];
    trustDelta = -8;
    loadMod = 6;
    initSatMod = -1;
    kind = 'neg';
    recordUseOfSelf('very_wrong');
    S.mood = 'gruff';
    S.deck.push({ uid: `cur_push_${Date.now()}`, id: 'curse_pushback', adapted: false });
    reaction = `${chosen.reactPick || chosen.reactReject || '„Ég skil ekki alveg þetta val… en ókei.“'}`;
    changeTitle = '⚠️ MÓTÞRÓI';
    changeDesc = 'Tillögurnar pössuðu illa — spilið byrjar <strong>+6% þyngra</strong> og hindrunin <strong>„Mótþrói“</strong> fer í stokkinn!';
  }

  S.trust = Math.max(5, Math.min(100, S.trust + trustDelta));
  const initS = Math.max(1, chosen.initS + initSatMod);
  const s0 = chosen.stages[0];
  const newGoalState = {
    id: chosen.id, importance: chosen.importance || 7,
    initP: chosen.initP, initS,
    p: chosen.initP, s: initS, prevP: chosen.initP, prevS: initS,
    plays: 0, flowPlays: 0, xp: 0, stage: 1,
    forced: bads.length === 2, loadMod, baseMod, dayAdded: S.day
  };
  S.copmActiveGoals.push(newGoalState);
  const cardId = `goal_${chosen.id}`;
  if (!S.deck.some(d => d.id === cardId)) {
    S.deck.push({ uid: `goal_${chosen.id}_${Date.now()}`, id: cardId, adapted: false, goalLoadMod: loadMod, goalBaseMod: baseMod });
  }
  if (!S.copmPickDaysDone.includes(S.day)) S.copmPickDaysDone.push(S.day);
  syncCopmAvg();

  S.copmLastResult = {
    chosenId: chosen.id, trustDelta, reaction, kind,
    changeTitle, changeDesc, loadMod, baseMod,
    oldBase: s0.base, oldLoad: s0.load,
    newBase: Math.max(4, s0.base + baseMod),
    newLoad: s0.load > 0 ? Math.max(2, s0.load + loadMod) : s0.load + loadMod,
    animPlayed: false
  };
  S.copmStep = 'done';
  if (kind === 'neg') SFX.crash(); else SFX.win();
  renderCopmScreen();
}

function cheatPickBestCopm() {
  const availIds = S.copmPickOrder || [];
  const goods = availIds.map(id => getGoalDef(id)).filter(g => g && g.fit !== 'bad');
  S.copmPickSel = goods.slice(0, 2).map(g => g.id);
  if (S.copmPickSel.length < 2) S.copmPickSel = availIds.slice(0, 2);
  submitCopmTwoPicks();
}

function renderCopmScreen() {
  const titleEl = document.getElementById('copm-scr-title');
  const subEl = document.getElementById('copm-scr-sub');
  const listEl = document.getElementById('copm-goals-list');
  const quizEl = document.getElementById('copm-quiz-box');
  const goBtn = document.getElementById('btn-copm-go');
  listEl.innerHTML = ''; quizEl.innerHTML = ''; quizEl.classList.add('hidden'); goBtn.classList.add('hidden');

  const bal = getOccupationalBalanceInfo();
  const balBadge = bal.count > 0
    ? `<div style="font-size:11.5px; margin-bottom:8px; padding:5px 8px; border-radius:8px; background:rgba(45,212,191,0.12); border:1px solid rgba(45,212,191,0.35);">
        ⚖️ <strong>Iðjujafnvægi (CMOP-E):</strong> ${bal.areas.join(' + ')} ${bal.balanced ? '— <strong style="color:#4ade80;">✓ Jafnvægi virkt (+0,5 Ánægja & −4% upphafsálag)!</strong>' : '(veldu fleiri svið á D3/D5 fyrir jafnvægisbónus!)'}
      </div>`
    : '';

  if (S.copmMode === 'reassess') {
    titleEl.textContent = `📈 COPM ENDURMAT (DAGUR ${S.day}) • 1–10 ÞRÓUN`;
    subEl.innerHTML = `${ACTIVE_CLIENT.name} endurmetur markmiðin sín á <strong>1–10 kvarða</strong> (Framkvæmd & Ánægja — kjarnamatstæki CMOP-E).`;

    const cardsWrap = document.createElement('div');
    cardsWrap.innerHTML = balBadge;
    (S.copmActiveGoals || []).forEach(gSt => {
      const gDef = getGoalDef(gSt.id); if (!gDef) return;
      const evolved = (S.copmJustEvolvedIds || []).includes(gSt.id);
      const stLbl = ['STIG I', 'STIG II', 'STIG III'][Math.max(0, (gSt.stage || 1) - 1)];
      const need = evoNeededForStage(gSt.stage || 1);
      const evoTxt = need > 0 ? ` • Framvinda: ${gSt.xp || 0}/${need}` : ' • ★ FULLÞRÓAÐ';
      const box = document.createElement('div');
      box.className = `copm-goal-card ${evolved ? 'evolved' : ''}`;
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <div style="font-weight:800; font-size:13px;">${gDef.title} <span style="opacity:0.75; font-size:11px;">(${gDef.area} • Mikilvægi ${gSt.importance || gDef.importance || 8}/10)</span></div>
          <span class="copm-stage-pill px ${gSt.stage >= 3 ? 's3' : ''}">${evolved ? `✨ ÞRÓAÐIST → ${stLbl}!` : `${stLbl}${evoTxt}`}</span>
        </div>
        <div class="copm-bar-row"><span>Framkvæmd</span>${renderCopmPips(gSt.p, gSt.prevP, 'p-on')}<strong>${fmtCopmVal(gSt.p)}/10</strong></div>
        <div class="copm-bar-row"><span>Ánægja</span>${renderCopmPips(gSt.s, gSt.prevS, 's-on')}<strong>${fmtCopmVal(gSt.s)}/10</strong></div>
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

  const goalNum = (S.copmActiveGoals || []).length + (S.copmStep === 'done' ? 0 : 1);
  titleEl.textContent = `🎯 COPM MARKMIÐ ${goalNum}/3 • ${ACTIVE_CLIENT.name.toUpperCase()}`;

  // NIÐURSTAÐA: SKJÓLSTÆÐINGUR VALDI 1 AF 2 -> SPILIÐ POPPAR UPP + FADE-IN BREYTING + TÖLUR BREYTAST!
  if (S.copmStep === 'done' && S.copmLastResult) {
    const res = S.copmLastResult;
    const gDef = getGoalDef(res.chosenId);
    const gSt = getGoalState(res.chosenId);
    const hasStatChange = (res.loadMod !== 0 || res.baseMod !== 0);
    const fmtL = (v) => (v > 0 ? `🔥+${v}%` : `❄️${v}%`);

    subEl.innerHTML = `${ACTIVE_CLIENT.name} valdi markmiðsspilið og skráði upphafsstöðuna á <strong>COPM 1–10 kvarða</strong>:`;
    listEl.innerHTML = `
      ${balBadge}
      <div class="dlg-feedback ${res.kind}" style="text-align:left; margin-bottom:10px;">
        <div><strong>${ACTIVE_CLIENT.name}:</strong> ${res.reaction}</div>
        <div style="font-size:11.5px; opacity:0.9; margin-top:4px;">🤝 Traust: ${S.trust}% • Mikilvægi: <strong>${gSt.importance}/10</strong> • Framkvæmd: <strong>${fmtCopmVal(gSt.p)}/10</strong> • Ánægja: <strong>${fmtCopmVal(gSt.s)}/10</strong></div>
      </div>
      <div id="copm-new-card-wrap" style="display:flex; justify-content:center; margin:12px 0 8px;"></div>
      <div id="copm-change-banner" class="card-change-banner ${res.kind === 'neg' ? 'neg' : 'pos'} ${res.animPlayed ? 'show' : ''}">
        <div class="px" style="font-size:12px; margin-bottom:3px;">${res.changeTitle}</div>
        <div style="font-size:12px; line-height:1.4;">${res.changeDesc}</div>
      </div>
    `;

    const cWrap = document.getElementById('copm-new-card-wrap');
    if (cWrap) {
      // Teikna fyrst upphafstölur ef animation á að keyra, annars lokaútgáfu!
      const showBefore = hasStatChange && !res.animPlayed;
      const cardInst = {
        uid: `new_g_${gDef.id}`, id: `goal_${gDef.id}`, adapted: false,
        goalLoadMod: showBefore ? 0 : res.loadMod,
        goalBaseMod: showBefore ? 0 : res.baseMod
      };
      const cardEl = makeCardEl(cardInst, () => {}, 'copm-card-pop');
      cWrap.appendChild(cardEl);

      if (!res.animPlayed) {
        res.animPlayed = true;
        setTimeout(() => {
          const ban = document.getElementById('copm-change-banner');
          if (ban) ban.classList.add('show');
        }, 420);

        if (hasStatChange) {
          setTimeout(() => {
            const loadEl = cardEl.querySelector('.vc-load');
            const statEl = cardEl.querySelector('.vc-stat');
            if (loadEl) {
              loadEl.textContent = fmtL(res.newLoad);
              loadEl.classList.toggle('cool', res.newLoad <= 0);
              loadEl.classList.add('stat-morph-flash');
            }
            if (statEl) {
              statEl.textContent = statEl.textContent.replace(/★\d+/, `★${res.newBase}`);
              statEl.classList.add('stat-morph-flash');
            }
            cardEl.classList.add('card-morph-glow');
            if (typeof FX !== 'undefined') {
              if (res.kind === 'neg') FX.burstEl(cardEl, '#fb7185', 22, 6.2, false);
              else FX.burstWithTrails(cardEl.getBoundingClientRect().left + 70, cardEl.getBoundingClientRect().top + 95, '#fde047', '#00f5d4', 28, 9.5);
            }
            if (typeof SFX !== 'undefined' && SFX.star) SFX.star(2);
          }, 860);
        }
      }
    }

    goBtn.classList.remove('hidden');
    goBtn.textContent = `▶ HEFJA DAG ${S.day} Á SPILABORÐINU`;
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    return;
  }

  // EITT SKREF: VELDU 2 MÖGULEIKA AF 6 -> SKJÓLSTÆÐINGUR VELUR 1 OG SEGIR AF HVERJU!
  subEl.innerHTML = `Veldu <strong>2 möguleika</strong> til að bjóða ${clientName('dat')} — hann velur sjálfur annan þeirra og útskýrir af hverju.`;
  const availIds = (S.copmPickOrder && S.copmPickOrder.length) ? S.copmPickOrder : (ACTIVE_CLIENT.copmPool || []).slice(0, 6).map(g => g.id);
  const headBar = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
    <span style="font-size:12px; color:var(--muted); font-weight:800;">Valdir möguleikar: <strong style="color:var(--accent);">${S.copmPickSel.length}/2</strong></span>
    <button onclick="cheatPickBestCopm()" class="dev-quick-btn" title="Prófunartakki: velur 2 bestu iðjurnar">⚡ Rétt svar</button>
  </div>`;
  const itemsHtml = availIds.map(id => {
    const g = getGoalDef(id); if (!g) return '';
    const picked = S.copmPickSel.includes(id);
    return `<button onclick="toggleCopmPick('${id}')" class="copm-pick-item ${picked ? 'picked' : ''}">
      <span>${picked ? '✓ ' : ''}${g.title}</span>
      <span class="copm-pick-domain">${g.area}</span>
    </button>`;
  }).join('');
  listEl.innerHTML = `${balBadge}${headBar}<div class="copm-pick-list">${itemsHtml}</div>
    <button onclick="submitCopmTwoPicks()" class="cta-brass" style="padding:11px;" ${S.copmPickSel.length < 2 ? 'disabled' : ''}>
      ${S.copmPickSel.length === 2 ? `💬 BJÓÐA ${clientName('dat').toUpperCase()} ÞESSA 2 MÖGULEIKA ▶` : `VELDU 2 MÖGULEIKA (${S.copmPickSel.length}/2)`}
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
// 13.6 KJARNAVERKEFNI (HIDDEN CORE PROJECT — ✨ ANDLEG VÍDD Í CMOP-E!)
// ============================================================================
function unlockCoreProject(silent = false) {
  const cp = ACTIVE_CLIENT.coreProject; if (!cp) return;
  S.coreProjectUnlocked = true;
  if (S.deck.length > 0 && !S.deck.some(d => d.id === cp.cardId)) {
    S.deck.push({ uid: `core_proj_${cp.cardId}`, id: cp.cardId, adapted: false });
  }
  if (!silent) showCoreProjectModal('unlock');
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
    tagEl.textContent = '✨ ANDLEG VÍDD / KJARNAVERKEFNI OPNAÐ! ✨';
    titleEl.textContent = cp.title;
    bodyEl.innerHTML = cp.unlockIntro;
  }
  const el = makeCardEl({ uid:`pop_cp_${cp.cardId}`, id:cp.cardId, adapted:false }, () => {});
  el.style.marginLeft = '0';
  cardWrap.appendChild(el);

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

// SJÁLFKRAFA ÞRÓUNAR-FÖGNUNARGLUGGI FYRIR COPM MARKMIÐSSPIL (EINS OG KJARNAVERKEFNI!)
function showGoalEvolutionModal(evo) {
  if (!evo) return;
  const gDef = getGoalDef(evo.goalId);
  const gSt = getGoalState(evo.goalId);
  if (!gDef || !gSt) return;
  const oldStage = gDef.stages[Math.max(0, (evo.fromStage || 1) - 1)] || gDef.stages[0];
  const newStage = gDef.stages[Math.max(0, (evo.toStage || 2) - 1)] || gDef.stages[gDef.stages.length - 1];
  const stageRoman = ['I', 'II', 'III'][Math.max(0, (evo.toStage || 2) - 1)];

  const tagEl = document.getElementById('core-pop-tag');
  const titleEl = document.getElementById('core-pop-title');
  const cardWrap = document.getElementById('core-pop-card');
  const bodyEl = document.getElementById('core-pop-body');
  const flashEl = document.getElementById('core-flash');
  if (!tagEl || !titleEl || !cardWrap || !bodyEl) return;

  cardWrap.innerHTML = '';
  tagEl.textContent = '✨ MARKMIÐSSPIL ÞRÓAÐIST SJÁLFKRAFA! ✨';
  titleEl.textContent = `${newStage.name.toUpperCase()} (STIG ${stageRoman})`;

  const fmtL = (v) => (v > 0 ? `+${v}%` : `${v}%`);
  const fmtBadgeL = (v) => (v > 0 ? `🔥+${v}%` : `❄️${v}%`);
  const extras = [];
  if (newStage.draw && !oldStage.draw) extras.push(`+${newStage.draw} spil`);
  if (newStage.comboBonus && newStage.comboBonus > (oldStage.comboBonus || 0)) extras.push(`+${newStage.comboBonus}× á blöndu`);

  bodyEl.className = 'core-cele-body evo-fade-block';
  bodyEl.innerHTML = `<strong>Þetta spil þróaðist út af því</strong> að ${ACTIVE_CLIENT.name} byggði upp raunverulega færni og öryggi í verkefninu „<em>${gDef.title}</em>“ í dag (COPM Framkvæmd: <strong>${fmtCopmVal(gSt.p)}/10</strong>).<br><br>
    <strong>Breyting á spilinu:</strong> Kraftur <strong>★${oldStage.base} → ★${newStage.base}</strong> • Álag <strong>${fmtL(oldStage.load)} → ${fmtL(newStage.load)}</strong>${extras.length ? ` • Nýr bónus: <strong>${extras.join(' &amp; ')}</strong>` : ''}!`;

  const el = makeCardEl({ uid:`pop_evo_${evo.goalId}`, id:`goal_${evo.goalId}`, adapted:false }, () => {}, 'copm-card-pop');
  el.style.marginLeft = '0';
  // Byrja á gömlu tölunum og breyta svo lifandi í nýju þegar breytingartextinn fade-ar inn!
  const rbnEl = el.querySelector('.vc-goal-ribbon');
  const nameEl = el.querySelector('.vc-name');
  const loadEl = el.querySelector('.vc-load');
  const statEl = el.querySelector('.vc-stat');
  if (rbnEl) rbnEl.textContent = `MARKMIÐ ${['I','II','III'][Math.max(0, (evo.fromStage || 1) - 1)]}`;
  if (nameEl) nameEl.textContent = oldStage.name;
  if (loadEl) { loadEl.textContent = fmtBadgeL(oldStage.load); loadEl.classList.toggle('cool', oldStage.load <= 0); }
  if (statEl) statEl.textContent = oldStage.shortStat;
  cardWrap.appendChild(el);

  if (flashEl) {
    flashEl.style.animation = 'none';
    void flashEl.offsetWidth;
    flashEl.style.animation = '';
  }
  document.getElementById('core-pop').classList.remove('hidden');

  setTimeout(() => { bodyEl.classList.add('show'); }, 450);
  setTimeout(() => {
    if (rbnEl) { rbnEl.textContent = `MARKMIÐ ${stageRoman}`; rbnEl.classList.add('stat-morph-flash'); }
    if (nameEl) { nameEl.textContent = newStage.name; nameEl.classList.add('stat-morph-flash'); }
    if (loadEl) { loadEl.textContent = fmtBadgeL(newStage.load); loadEl.classList.toggle('cool', newStage.load <= 0); loadEl.classList.add('stat-morph-flash'); }
    if (statEl) { statEl.textContent = newStage.shortStat; statEl.classList.add('stat-morph-flash'); }
    el.classList.add('card-morph-glow');
    if (typeof SFX !== 'undefined' && SFX.star) SFX.star(2);
  }, 900);

  if (typeof SFX !== 'undefined') {
    if (typeof SFX.levelUp === 'function') SFX.levelUp();
    else SFX.win();
  }
  if (typeof FX !== 'undefined') {
    if (typeof FX.megaFireworks === 'function') FX.megaFireworks(window.innerWidth * 0.5, window.innerHeight * 0.44);
    else FX.fireworks(window.innerWidth * 0.5, window.innerHeight * 0.44, '#fde047');
  }
}

function closeCorePop() {
  document.getElementById('core-pop').classList.add('hidden');
  SFX.tap();
  if (typeof S !== 'undefined' && S && S.pendingEvoModals && S.pendingEvoModals.length > 0) {
    const nextEvo = S.pendingEvoModals.shift();
    setTimeout(() => showGoalEvolutionModal(nextEvo), 160);
  }
}
