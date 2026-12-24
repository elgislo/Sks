// ============================================================================
// 13.5 COPM MARKMIÐSSPIL (val á markmiði → Stiginn í copm_stigi.js → þrep á spilið → endurmat 1–10)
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

// Bætir Evolution-reynslu á Markmiðsspil og þróar þegar stika fyllist (Stig III triggerar COPM Endurmat!)
// Talan og XP-ið á markmiðsspili á nýja borðinu, eftir stigi (1–3) og þrepi (gentle/balanced/ambitious)
function bord4MarkmidTolur(goalId, stig, tier) {
  const g = BORD4.gerd({ id: `goal_${goalId}` }), m = BORD4_TOLUR.markmid[g];
  return { ord: g === 'G' ? 'þyngd' : 'stuðningur', tala: m.tala[stig - 1], xp: m.xp[stig - 1] + (BORD4_TOLUR.threpXp[tier] || 0) };
}
function addGoalEvolutionXp(goalId, xpGain) {
  const gSt = getGoalState(goalId);
  if (!gSt || xpGain <= 0) return { evolved: false, goal: gSt };
  gSt.xp = (gSt.xp || 0) + xpGain;
  let evolved = false;
  let newStage = gSt.stage || 1;
  while (newStage < 3) {
    const need = evoNeededForStage(newStage, gSt);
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
    if (newStage >= 3) {
      S.pendingCopmReassess = true;
    }
    if (typeof advancePersonalCausation === 'function') advancePersonalCausation(1, false);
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

// Lokaendurmat síðasta dags keyrir aðeins einu sinni, því bónusar ánægju leggjast við í hverju kalli.
// Merkið býr í S.tv2 og núllstillist því við nýtt spilaborð.
function applyFinalCopmReassessment() {
  if (S.tv2 && S.tv2.finalCopmDone) return;
  applyCopmReassessmentNumbers();
  if (S.tv2) S.tv2.finalCopmDone = true;
}

// Lok vikunnar: lokaendurmat og svo lokasamtalið, annaðhvort full útskrift eða opinn endi
function ljukaViku() {
  applyFinalCopmReassessment();
  S.opinnEndir = !utskriftOk();
  startGradScene();
}

function pickNextPersonalCopmGoal() {
  const active = S.copmActiveGoals || [];
  const activeIds = new Set(active.map(g => g.id));
  const usedAreas = new Set(active.map(g => getGoalDef(g.id)?.area).filter(Boolean));
  const avail = (ACTIVE_CLIENT.copmPool || []).filter(g => !activeIds.has(g.id) && g.fit !== 'bad');
  if (!avail.length) return null;

  // Dagur 1 (1. markmið): alltaf sama fasta upphafsmarkmiðið (firstGoal: true eða efst í copmPool)
  if (active.length === 0) {
    return avail.find(g => g.firstGoal) || avail[0];
  }

  // Markmið #2 og #3: velja sjálfkrafa út frá lægsta MOHOST-sviðinu á þessum tímapunkti,
  // með forgangi á laust markmið í nýju COPM-sviði ef jafnt er!
  const moho = (S && (S.mohost || S.moho)) || {};
  const domainScore = (g) => {
    const val = g.domain !== undefined ? moho[g.domain] : undefined;
    return typeof val === 'number' ? val : 999;
  };

  let best = avail[0];
  let bestScore = domainScore(best);
  let bestIsNewArea = !usedAreas.has(best.area);

  for (let i = 1; i < avail.length; i++) {
    const g = avail[i];
    const sc = domainScore(g);
    const isNewArea = !usedAreas.has(g.area);
    if (sc < bestScore || (sc === bestScore && isNewArea && !bestIsNewArea)) {
      best = g;
      bestScore = sc;
      bestIsNewArea = isNewArea;
    }
  }
  return best;
}

function openCopmScreen(mode = 'pick') {
  S.phase = 'copm';
  S.copmMode = mode; // 'pick' | 'reassess'
  S.copmStep = 'stigi'; // 'stigi' (smáleikurinn í copm_stigi.js ræður þrepinu) -> 'done'
  S.copmPickSel = [];
  S.copmLastResult = null;
  S.copmJustEvolvedIds = [];
  if (mode === 'pick') {
    const nextGoal = pickNextPersonalCopmGoal();
    S.copmPendingGoalId = nextGoal ? nextGoal.id : null;
    if (!nextGoal) { continueToMorningOrTable(); return; }
  } else if (mode === 'reassess') {
    S.pendingCopmReassess = false;
    S.copmJustEvolvedIds = applyCopmReassessmentNumbers();
    if (S.copmJustEvolvedIds.length) SFX.win(); else SFX.trait(2);
  }
  SFX.tap(); render();
}

// Setur valið þrep á markmiðsspilið og spilið í stokkinn. Kallað úr Stiganum (copm_stigi.js).
function finalizeCopmTierPick(gDef, tierKey, tier) {
  const s0 = gDef.stages[0];
  const effectiveLoadMod = tier.loadMod || 0;
  const newGoalState = {
    id: gDef.id,
    tier: tierKey,
    importance: gDef.importance || 8,
    initP: gDef.initP, initS: gDef.initS,
    p: gDef.initP, s: gDef.initS, prevP: gDef.initP, prevS: gDef.initS,
    plays: 0, flowPlays: 0, xp: 0, stage: 1,
    forced: false, loadMod: effectiveLoadMod, baseMod: tier.baseMod, dayAdded: S.day
  };
  S.copmActiveGoals.push(newGoalState);
  const cardId = `goal_${gDef.id}`;
  if (!S.deck.some(d => d.id === cardId)) {
    S.deck.push({ uid: `goal_${gDef.id}_${Date.now()}`, id: cardId, adapted: false, goalLoadMod: effectiveLoadMod, goalBaseMod: tier.baseMod });
  }
  if (!S.copmPickDaysDone.includes(S.day)) S.copmPickDaysDone.push(S.day);
  syncCopmAvg();

  S.mood = tierKey === 'gentle' ? 'interested' : 'happy';
  const react = (gDef.reactAccept && gDef.reactAccept[tierKey])
    || `„Já, þetta skref passar vel fyrir mig — förum í þetta saman.“`;
  const b4Txt = stig => { const n = bord4MarkmidTolur(gDef.id, stig, tierKey); return `${n.ord} ${n.tala}, ${n.xp} XP`; };
  const comboTxt = bord4Virkt() ? `Stig II: ${b4Txt(2)} • Stig III: ${b4Txt(3)} (og COPM-endurmat!)`
    : `Stig II: +${tier.comboS2.toFixed(2).replace(/0$/, '').replace('.', ',')}× • Stig III: +${tier.comboS3.toFixed(2).replace(/0$/, '').replace('.', ',')}× á blöndur (og triggerar COPM-endurmat!)`;
  S.copmLastResult = {
    chosenId: gDef.id,
    tierKey,
    tierName: tier.name,
    reaction: react,
    kind: 'pos',
    changeTitle: `✓ ${tier.name.toUpperCase()} SAMÞYKKT`,
    changeDesc: `Spilið byrjar á Stig I og eflist í gegnum spilun: <strong>${comboTxt}</strong>`,
    loadMod: effectiveLoadMod,
    baseMod: tier.baseMod,
    oldBase: s0.base, oldLoad: s0.load,
    newBase: Math.max(4, s0.base + tier.baseMod),
    newLoad: s0.load > 0 ? Math.max(2, s0.load + effectiveLoadMod) : s0.load + effectiveLoadMod,
    animPlayed: false
  };
  S.copmStep = 'done';
  if (typeof checkAutoTrustCoreUnlock === 'function') checkAutoTrustCoreUnlock();
}

function passaCopm() {
  const kort = document.querySelector('#scr-copm .copm-overlay-card');
  if (kort && kort.offsetParent) passaISkja(kort, kort.parentElement);
}
function renderCopmScreen() {
  teiknaCopm(); passaCopm();
}
function teiknaCopm() {
  // Stiginn tekur allan skjáinn á meðan markmiðið er sett; annars er pappírskortið sýnt
  const iStiga = S.copmMode === 'pick' && S.copmStep === 'stigi';
  document.getElementById('scr-copm').classList.toggle('stigi-on', iStiga);
  if (iStiga) {
    const gPending = getGoalDef(S.copmPendingGoalId);
    if (gPending) { STIGI.setja(gPending); return; }
    continueToMorningOrTable(); return;
  }
  STIGI.stoppa();
  const titleEl = document.getElementById('copm-scr-title');
  const subEl = document.getElementById('copm-scr-sub');
  const listEl = document.getElementById('copm-goals-list');
  const quizEl = document.getElementById('copm-quiz-box');
  const goBtn = document.getElementById('btn-copm-go');
  listEl.innerHTML = ''; quizEl.innerHTML = ''; quizEl.classList.add('hidden'); goBtn.classList.add('hidden');

  const bal = getOccupationalBalanceInfo();
  const balBadge = bal.count > 0
    ? `<div style="font-size:11.5px; margin-bottom:8px; padding:5px 8px; border-radius:8px; background:rgba(45,212,191,0.12); border:1px solid rgba(45,212,191,0.35);">
        ⚖️ <strong>Iðjujafnvægi (CMOP-E):</strong> ${bal.areas.join(' + ')} ${bal.balanced ? '— <strong style="color:#4ade80;">✓ Jafnvægi virkt (+0,5 Ánægja & ' + (bord4Virkt() ? '+1 XP á Gera-spil' : '−4% upphafsálag') + ')!</strong>' : '(veldu fleiri svið á D3/D5 fyrir jafnvægisbónus!)'}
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
      const need = evoNeededForStage(gSt.stage || 1, gSt);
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
        previewRow.className = 'copm-nyspil';
        previewRow.appendChild(makeCardEl({ uid:`ev_${gSt.id}`, id:`goal_${gSt.id}`, adapted:false }, () => {}));
        box.appendChild(previewRow);
      }
      cardsWrap.appendChild(box);
    });
    listEl.appendChild(cardsWrap);

    const canPickMore = (S.copmActiveGoals || []).length < 3 && !!pickNextPersonalCopmGoal();
    goBtn.classList.remove('hidden');
    goBtn.textContent = canPickMore
      ? `🎯 SETJA NÆSTA MARKMIÐ (${(S.copmActiveGoals || []).length + 1}/3) ▶`
      : `▶ HALDA ÁFRAM Á DAG ${S.day}`;
    return;
  }

  const goalNum = (S.copmActiveGoals || []).length + (S.copmStep === 'done' ? 0 : 1);
  titleEl.textContent = `🎯 COPM MARKMIÐ ${goalNum}/3 • ${ACTIVE_CLIENT.name.toUpperCase()}`;

  // NIÐURSTAÐA: SKJÓLSTÆÐINGUR SAMÞYKKTI ÞREPIÐ -> SPILIÐ POPPAR UPP!
  if (S.copmStep === 'done' && S.copmLastResult) {
    const res = S.copmLastResult;
    const gDef = getGoalDef(res.chosenId);
    const hasStatChange = (res.loadMod !== 0 || res.baseMod !== 0);
    const fmtL = (v) => (v > 0 ? `+${v}%` : `${v}%`);

    subEl.innerHTML = `${ACTIVE_CLIENT.name} samþykkti <strong>${res.tierName}</strong> fyrir markmiðið „<em>${gDef.title}</em>“:`;
    listEl.innerHTML = `
      ${balBadge}
      <div class="dlg-feedback pos" style="text-align:left; margin-bottom:10px;">
        <div><strong>${ACTIVE_CLIENT.name}:</strong> ${res.reaction}</div>
        <div style="font-size:11px; opacity:0.88; margin-top:4px;">📋 Nákvæmt COPM-upphafsmat (1–10) hefur verið skráð í <strong>Sjúkraskrá</strong>.</div>
      </div>
      <div id="copm-new-card-wrap" style="display:flex; justify-content:center; margin:12px 0 8px;"></div>
      <div id="copm-change-banner" class="card-change-banner pos ${res.animPlayed ? 'show' : ''}">
        <div class="px" style="font-size:12px; margin-bottom:3px;">${res.changeTitle}</div>
        <div style="font-size:12px; line-height:1.4;">${res.changeDesc}</div>
      </div>
    `;

    const cWrap = document.getElementById('copm-new-card-wrap');
    if (cWrap) {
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
        }, 380);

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
              FX.burstWithTrails(cardEl.getBoundingClientRect().left + 70, cardEl.getBoundingClientRect().top + 95, '#fde047', '#00f5d4', 24, 9);
            }
            if (typeof SFX !== 'undefined' && SFX.star) SFX.star(2);
          }, 760);
        }
      }
    }

    goBtn.classList.remove('hidden');
    goBtn.textContent = S.day > 1 && typeof findMorningEmailForDay === 'function' && findMorningEmailForDay(S.day)
      ? `▶ OPNA MORGUNPÓST (DAGUR ${S.day})`
      : `▶ HEFJA DAG ${S.day} Á SPILABORÐINU`;
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    return;
  }

  continueToMorningOrTable();
}

function continueToMorningOrTable() {
  if (S.day >= 2 && typeof findMorningEmailForDay === 'function') {
    const emailTalk = findMorningEmailForDay(S.day);
    if (emailTalk && typeof startMorningEmail === 'function') {
      startMorningEmail(emailTalk);
      return;
    }
  }
  SFX.slam();
  startTable();
}

function finishCopmScreen() {
  if (S.copmMode === 'reassess') {
    if (!S.copmReassessDaysDone.includes(S.day)) S.copmReassessDaysDone.push(S.day);
    const canPickMore = (S.copmActiveGoals || []).length < 3 && !!pickNextPersonalCopmGoal();
    if (canPickMore) { openCopmScreen('pick'); return; }
    continueToMorningOrTable();
    return;
  }
  continueToMorningOrTable();
}

// Dagur manneskjunnar er búinn. Séu fleiri skjólstæðingar kemur dagatalið næst (vikan.js)
function startNextDay() {
  if (S.day >= S.maxDays) {
    ljukaViku(); return;
  }
  if (vikaVirk()) { vikaDagurBuinn(); return; }
  naestiDagurManneskju();
}

function naestiDagurManneskju() {
  S.day++;
  if (typeof checkAutoTrustCoreUnlock === 'function') checkAutoTrustCoreUnlock();
  // Stig III (Max Level) á COPM-markmiðsspili triggerar COPM Endurmat!
  if (S.pendingCopmReassess && (S.copmActiveGoals || []).length > 0) {
    openCopmScreen('reassess');
    return;
  }
  continueToMorningOrTable();
}

// ============================================================================
// 13.6 KJARNAVERKEFNI (HIDDEN CORE PROJECT — ✨ ANDLEG VÍDD Í CMOP-E!)
// ============================================================================
function checkAutoTrustCoreUnlock() {
  if (!S || S.coreProjectUnlocked || !ACTIVE_CLIENT || !ACTIVE_CLIENT.coreProject) return false;
  const thr = ACTIVE_CLIENT.coreUnlockAutoAtTrust;
  if (!thr || S.phase === 'interview') return false;
  if ((S.trust || 0) >= thr) {
    unlockCoreProject(false, 'trust_80');
    return true;
  }
  return false;
}

function unlockCoreProject(silent = false, reason = 'interview') {
  const cp = ACTIVE_CLIENT.coreProject; if (!cp) return;
  S.coreProjectUnlocked = true;
  if (S.deck.length > 0 && !S.deck.some(d => d.id === cp.cardId)) {
    S.deck.push({ uid: `core_proj_${cp.cardId}`, id: cp.cardId, adapted: false });
  }
  if (typeof syncRevealedTraitsFromDiag === 'function') syncRevealedTraitsFromDiag();
  if (!silent) showCoreProjectModal('unlock', reason);
}

function showCoreProjectModal(mode, reason = 'interview') {
  const cp = ACTIVE_CLIENT.coreProject; if (!cp) return;
  const tagEl = document.getElementById('core-pop-tag');
  const titleEl = document.getElementById('core-pop-title');
  const cardWrap = document.getElementById('core-pop-card');
  const bodyEl = document.getElementById('core-pop-body');
  const flashEl = document.getElementById('core-flash');
  cardWrap.innerHTML = '';
  bodyEl.className = 'core-cele-body';
  if (mode === 'complete') {
    tagEl.textContent = '★ BÓNUSSAGA KLÁRUÐ! ★';
    titleEl.textContent = cp.completeTitle;
    bodyEl.innerHTML = bord4Virkt() ? cp.completeStory.replace(/\(★52[^)]*\)/, `(þyngd ${BORD4_TOLUR.kjarni.tala[3]}, ${BORD4_TOLUR.kjarni.xp[3]} XP)`) : cp.completeStory;
  } else if (reason === 'trust_80') {
    tagEl.textContent = '✨ TRAUST NÁÐI 80% — KJARNAVERKEFNI OPNAÐ! ✨';
    titleEl.textContent = cp.title;
    bodyEl.innerHTML = cp.trust80UnlockIntro || cp.unlockIntro;
  } else if (reason === 'diag_100') {
    tagEl.textContent = '✨ FULLUR SKILNINGUR — KJARNAVERKEFNI OPNAÐ! ✨';
    titleEl.textContent = cp.title;
    bodyEl.innerHTML = cp.diag100UnlockIntro
      || `<em>„Mér líður loksins eins og þú skiljir mig í alvörunni og hlustir á hvað skiptir mig máli. Kannski er kominn tími til að við prófum þetta verkefni saman.“</em><br><br>${cp.unlockIntro}`;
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
  const fmtBadgeL = (v) => (v > 0 ? `+${v}%` : `${v}%`);
  const tierMeta = (gSt && gSt.tier) ? getCopmTierInfo(gDef, gSt.tier) : COPM_TIER_META.balanced;
  const toCombo = (evo.toStage === 3) ? tierMeta.comboS3 : (evo.toStage === 2) ? tierMeta.comboS2 : 0;
  const extras = [];
  if (newStage.draw && !oldStage.draw) extras.push(`+${newStage.draw} spil`);
  if (toCombo > 0) extras.push(`+${toCombo.toFixed(2).replace(/0$/, '').replace('.', ',')}× á blöndu`);
  let breyting;
  if (bord4Virkt()) {
    const fra = bord4MarkmidTolur(evo.goalId, evo.fromStage || 1, gSt.tier), til = bord4MarkmidTolur(evo.goalId, evo.toStage || 2, gSt.tier);
    breyting = `${fra.ord[0].toUpperCase()}${fra.ord.slice(1)} <strong>${fra.tala} → ${til.tala}</strong> • XP <strong>${fra.xp} → ${til.xp}</strong>`;
  } else {
    breyting = `Kraftur <strong>★${oldStage.base} → ★${newStage.base}</strong> • Álag <strong>${fmtL(oldStage.load)} → ${fmtL(newStage.load)}</strong>${extras.length ? ` • Nýr bónus: <strong>${extras.join(' &amp; ')}</strong>` : ''}`;
  }
  const reassessNote = evo.toStage >= 3 ? `<br><br>📋 <strong>Max stig náð!</strong> COPM-endurmat opnast næst þegar þið hittist.` : '';

  bodyEl.className = 'core-cele-body evo-fade-block';
  bodyEl.innerHTML = `<strong>Þetta spil þróaðist út af því</strong> að ${ACTIVE_CLIENT.name} byggði upp raunverulega færni og öryggi í verkefninu „<em>${gDef.title}</em>“ í dag (COPM Framkvæmd: <strong>${fmtCopmVal(gSt.p)}/10</strong>).<br><br>
    <strong>Breyting á spilinu:</strong> ${breyting}!${reassessNote}`;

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
