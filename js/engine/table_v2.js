// ============================================================================
// SPILABORÐIÐ v2 — DAGSKEÐJAN (Heildaráskorun, Lifebar, 1–3 spila blöndur,
// Bjargráð, MOHO Level-Up & fullt FX — tengt beint við raunverulegan spilabanka!)
// ============================================================================

const ROLE_META = {
  prep: { icon: '🔧', short: 'Undirb.', cls: 'role-prep' },
  work: { icon: '⚡', short: 'Aðalverk', cls: 'role-work' },
  calm: { icon: '🌿', short: 'Ró', cls: 'role-calm' },
  junk: { icon: '🚫', short: 'Hindrun', cls: 'role-junk' }
};

const DAY_PARTS_V2 = [
  { icon: '', name: 'MORGUNN', clock: '08:30' },
  { icon: '', name: 'HÁDEGI', clock: '12:15' },
  { icon: '', name: 'SEINNIP.', clock: '16:00' },
  { icon: '', name: 'KVÖLD', clock: '20:30' }
];

function toggleToolsDrawerV2() {
  const dock = document.getElementById('tv2-tools-dock');
  const btn = document.getElementById('tv2-tools-expand');
  if (!dock || !btn) return;
  const open = dock.classList.toggle('expanded');
  btn.textContent = open ? '▼ LOKA' : '▲ LÝSINGAR';
  SFX.tap();
}

function spawnMohoXpPop(domKey, amount) {
  const box = document.getElementById(`tv2-moho-${domKey}`);
  if (!box || amount <= 0) return;
  const el = document.createElement('div');
  el.className = 'm-xp-pop px';
  el.textContent = `+${amount}`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 740);
}

const DEFAULT_DAILY_CHALLENGES = [
  { id: 'def_d1', day: 1, name: 'Fyrsti dagurinn við borðið', art: 'tidy', hp: 135, ruleType: 'none',
    rule: 'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
    intro: '„Tökum fyrsta daginn skref fyrir skref og sjáum hvað virkar.“' },
  { id: 'def_d2', day: 2, name: 'Erilsamur dagur', art: 'event', hp: 165, ruleType: 'strainUp',
    rule: 'Auka áreiti: +8% auka álag á hvern leik!',
    intro: '„Það er mikil traffík og hávaði í kringum mig í dag.“' },
  { id: 'def_d3', day: 3, name: 'Þröngur tímarammi', art: 'checklist', hp: 185, ruleType: 'max2',
    rule: 'Hámark 2 spil í hverri blöndu í dag!',
    intro: '„Ég næ bara að einbeita mér að litlu í einu í dag.“' },
  { id: 'def_d4', day: 4, name: 'Stífur verkjadagur', art: 'stretch', hp: 205, ruleType: 'needPrep',
    rule: 'Aðalverk gera 50% minni skaða án Undirbúnings (🔧)!',
    intro: '„Líkaminn er stífur í morgun — undirbúningur skiptir öllu í dag.“' },
  { id: 'def_d5', day: 5, name: 'Ytri pressa', art: 'blueprint', hp: 225, ruleType: 'halfCool',
    rule: 'Ró-spil (🌿) kæla bara um helming í dag!',
    intro: '„Hausinn nær varla að slaka á milli verkefna í dag.“' },
  { id: 'def_d6', day: 6, name: 'Svefnlaus nótt', art: 'rest', hp: 245, ruleType: 'smallHand',
    rule: 'Bara 4 spil á hendi í stað 5!',
    intro: '„Þreytan situr í mér eftir slæma nótt.“' },
  { id: 'def_d7', day: 7, name: 'Lokadagur vikunnar', art: 'radio', hp: 270, ruleType: 'strainUp',
    rule: 'Fullt útskriftarálag: +8% auka álag á hvern leik!',
    intro: '„Síðasti dagurinn — sýnum hvað við höfum byggt upp!“' }
];

// ============================================================================
// SHARED CARD HELPERS (Used by Spilasafn, COPM, Reward & Workshop too!)
// ============================================================================
function getCardStats(inst) {
  const def = CARDS[inst.id];
  if (!def) return { name: '?', cost: 1, load: 0, base: 10, shortStat: '', desc: '', counters: null, draw: 0, setsPrep: false, solo: false, adaptType: null, stage: 0, coreStep: 0 };
  const at = inst.adaptType || (inst.adapted ? 'env' : null);
  let name = def.name, cost = def.cost, load = def.load, base = def.base;
  let shortStat = def.shortStat, desc = def.desc;
  let counters = def.counters || null, draw = def.draw || 0, setsPrep = !!def.setsPrep, solo = !!def.solo;
  let stage = 0, coreStep = 0;

  if (def.isCopmGoal) {
    const gDef = getGoalDef(def.goalId);
    const gSt = getGoalState(def.goalId);
    stage = gSt ? (gSt.stage || goalStageFromP(gSt.p)) : 1;
    const sObj = (gDef && gDef.stages[Math.min(stage - 1, gDef.stages.length - 1)]) || null;
    if (sObj) {
      name = sObj.name; cost = sObj.cost; load = sObj.load; base = sObj.base;
      shortStat = sObj.shortStat; desc = sObj.desc;
      counters = sObj.counters || null; draw = sObj.draw || 0; setsPrep = !!sObj.setsPrep; solo = !!sObj.solo;
    }
  } else if (ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId) {
    coreStep = S ? Math.min(S.coreProjectSteps || 0, ACTIVE_CLIENT.coreProject.steps.length - 1) : 0;
    const stObj = ACTIVE_CLIENT.coreProject.steps[coreStep];
    if (stObj) {
      name = stObj.name; cost = stObj.cost; load = stObj.load; base = stObj.base;
      shortStat = stObj.shortStat; desc = stObj.desc;
    }
  }

  if (at === 'time') { cost = Math.max(0, cost - 1); base += 5; }
  else if (at === 'env') { if (load > 0) load = Math.max(4, load - 12); else load -= 4; base += 6; }
  else if (at === 'soc') { base += 12; if (ACTIVE_CLIENT.trueOcean.E === 'Lágt') load += 6; }
  return { name, cost, load, base, shortStat, desc, counters, draw, setsPrep, solo, adaptType: at, stage, coreStep };
}

function getCardRole(def, st) {
  if (!def) return 'work';
  if (def.type === 'curse') return 'junk';
  const load = st ? st.load : def.load;
  if (load < 0) return 'calm';
  const setsPrep = st ? st.setsPrep : def.setsPrep;
  const draw = st ? st.draw : def.draw;
  const counters = st ? st.counters : def.counters;
  if (setsPrep || draw || def.energyGain || counters === 'clutter') return 'prep';
  return 'work';
}

function makeCardEl(inst, onClick, extraCls = '') {
  const def = CARDS[inst.id], st = getCardStats(inst);
  const role = getCardRole(def, st);
  const rm = ROLE_META[role];
  const loadTxt = def.type === 'curse' ? 'HINDR' : st.load > 0 ? `🔥+${st.load}%` : `❄️${st.load}%`;
  const statTxt = def.type === 'curse' ? def.shortStat : (st.adaptType ? `★${st.base} ${ADAPT_META[st.adaptType].stamp}` : st.shortStat);
  const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
  const domCls = (def.type !== 'curse' && dom) ? dom.cls : '';
  const domRow = (def.type !== 'curse' && dom)
    ? `<div class="vc-dom-row"><span class="vc-dom-pill ${dom.cls}">${dom.icon} ${dom.short}</span><span class="vc-tag-mini">${rm.icon} ${rm.short}</span></div>`
    : '';
  const adaptBadge = st.adaptType ? `<div class="vc-adapt-stamp px">${ADAPT_META[st.adaptType].stamp}</div>` : '';
  const isHeroCore = ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId;
  const goalRibbon = def.isCopmGoal
    ? `<div class="vc-goal-ribbon px">MARKMIÐ • ${['I','II','III'][Math.max(0, (st.stage || 1) - 1)]}</div>`
    : isHeroCore
    ? `<div class="vc-core-ribbon px">${S && S.coreProjectDone ? '★ LOKIÐ' : `★ ${(S && S.coreProjectSteps) || 0}/${ACTIVE_CLIENT.coreProject.maxSteps}`}</div>`
    : '';
  const goalStageCls = def.isCopmGoal ? `goal-s${st.stage || 1}` : '';
  const d = document.createElement('div');
  d.className = `vcard ${domCls} ${def.type === 'core' ? 'core' : ''} ${goalStageCls} ${def.type === 'curse' ? 'curse' : ''} ${st.adaptType ? 'adapted' : ''} ${extraCls}`;
  d.dataset.uid = inst.uid;
  d.innerHTML = `${goalRibbon}<div class="vc-cost px">${def.type === 'curse' ? '✖' : rm.icon}</div><div class="vc-load px ${st.load <= 0 ? 'cool' : ''}">${loadTxt}</div>${adaptBadge}<div class="vc-art"><canvas width="24" height="24"></canvas></div><div class="vc-name">${st.name}</div>${domRow}<div class="vc-stat">${statTxt}</div>`;
  drawArt(d.querySelector('canvas'), def.art);
  d.onclick = onClick;
  return d;
}

// ============================================================================
// CHALLENGE & HAND HELPERS
// ============================================================================
function getDailyChallenge(dayNum) {
  const list = (ACTIVE_CLIENT && ACTIVE_CLIENT.dailyChallenges && ACTIVE_CLIENT.dailyChallenges.length)
    ? ACTIVE_CLIENT.dailyChallenges
    : DEFAULT_DAILY_CHALLENGES;
  return list.find(c => c.day === dayNum) || list[Math.min(dayNum - 1, list.length - 1)] || DEFAULT_DAILY_CHALLENGES[0];
}

function getTargetHandSize() {
  const tv = S.tv2;
  if (!tv) return 5;
  const base = (tv.challenge.ruleType === 'smallHand' && !tv.ruleMuted) ? 4 : 5;
  return base + (tv.momentumActive ? 1 : 0) + (tv.bonusDrawNext || 0);
}

function drawHandV2(count) {
  const maxH = Math.min(6, Math.max(4, count));
  let cursesInHand = S.hand.filter(h => CARDS[h.id]?.type === 'curse').length;
  while (S.hand.length < maxH) {
    if (S.drawPile.length === 0) {
      if (S.discard.length === 0) break;
      S.drawPile = [...S.discard].sort(() => Math.random() - 0.5);
      S.discard = [];
    }
    let card = S.drawPile.pop();
    if (!card) break;
    if (CARDS[card.id]?.type === 'curse' && cursesInHand >= 1) {
      const nonCurseIdx = S.drawPile.findIndex(x => CARDS[x.id]?.type !== 'curse');
      if (nonCurseIdx >= 0) {
        S.drawPile.unshift(card);
        card = S.drawPile.splice(nonCurseIdx + 1, 1)[0];
      }
    }
    if (CARDS[card.id]?.type === 'curse') cursesInHand++;
    S.hand.push(card);
  }
}

function ensureStarterToolsUnlocked() {
  if (!S.unlockedTools) S.unlockedTools = [];
  (ACTIVE_CLIENT.copingTools || []).forEach(t => {
    if (t.starter && !S.unlockedTools.includes(t.id)) S.unlockedTools.unshift(t.id);
  });
}

// ============================================================================
// START TABLE (CONTRACT ENTRY POINT FROM MAPPA.MD)
// ============================================================================
function startTable() {
  if (S.deck.length === 0) syncDeckFromDiagnosis();
  ensureStarterToolsUnlocked();
  S.phase = 'table';
  const ch = getDailyChallenge(S.day);
  S.target = ch.hp;
  S.score = 0;
  S.load = 18;
  S.turn = 1;
  S.hitZoneCount = 0;
  S.flowStreak = 0;
  S.busy = false;
  S.usedToolsToday = [];
  S.tblBubble = null;

  S.tv2 = {
    challenge: { ...ch },
    hp: ch.hp,
    maxHp: ch.hp,
    trailHp: ch.hp,
    playsLeft: 4,
    maxPlays: 4,
    playIdx: 0,
    partResults: ['cur', 'todo', 'todo', 'todo'],
    selected: [],
    ruleMuted: false,
    zeroLoadNext: false,
    doubleDmgNext: false,
    momentumActive: !!S.momentumNext,
    bonusDrawNext: 0,
    maxLoadToday: 18,
    flowPlaysToday: 0,
    shattered: false,
    lastComboNote: ''
  };
  S.momentumNext = false;

  S.drawPile = [...S.deck].sort(() => Math.random() - 0.5);
  S.discard = [];
  S.hand = [];
  drawHandV2(getTargetHandSize());

  document.body.setAttribute('data-time', '0');
  render();
  if (typeof showClientToast === 'function' && ch.intro) {
    setTimeout(() => {
      if (S.phase === 'table') showClientToast(ch.intro, 'neutral', 4200);
    }, 260);
  }
}

// ============================================================================
// COMBO, SYNERGY & PREVIEW CALCULATOR
// ============================================================================
function getMaxPickCount() {
  const tv = S.tv2;
  if (!tv) return 3;
  return (tv.challenge.ruleType === 'max2' && !tv.ruleMuted) ? 2 : 3;
}

function getSynergyRoles() {
  const tv = S.tv2;
  if (!tv || tv.selected.length === 0 || tv.selected.length >= getMaxPickCount()) return [];
  const roles = tv.selected.map(uid => {
    const inst = S.hand.find(h => h.uid === uid);
    return inst ? getCardRole(CARDS[inst.id], getCardStats(inst)) : null;
  }).filter(Boolean);
  const hasP = roles.includes('prep'), hasW = roles.includes('work'), hasC = roles.includes('calm');
  const want = [];
  if (roles.length === 2 && hasP && hasW && !hasC) return ['calm'];
  if (roles.length === 2 && hasP && hasC && !hasW) return ['work'];
  if (roles.length === 2 && hasW && hasC && !hasP) return ['prep'];
  if (roles.length === 1) {
    if (hasP) want.push('work', 'calm');
    else if (hasW) want.push('prep', 'calm');
    else if (hasC) want.push('work', 'prep');
  }
  return want;
}

function evaluateSelection(uids, revealUnknownMismatch = false) {
  const tv = S.tv2;
  const insts = uids.map(uid => S.hand.find(h => h.uid === uid)).filter(Boolean);
  if (insts.length === 0) return null;

  const ch = tv.challenge;
  const ruleOn = !tv.ruleMuted;
  const roles = insts.map(inst => getCardRole(CARDS[inst.id], getCardStats(inst)));
  const countP = roles.filter(r => r === 'prep').length;
  const countW = roles.filter(r => r === 'work').length;
  const countC = roles.filter(r => r === 'calm').length;

  let comboName = 'Stakt spil';
  let mult = 1.0;
  let comboStrain = 0;

  if (countP >= 1 && countW >= 1 && countC >= 1) {
    comboName = '🔥 DAGSKEÐJA!';
    mult = 1.8;
    comboStrain = -6;
  } else if (countW >= 2) {
    comboName = '⚡ ÁHLAUP';
    mult = 1.7;
    comboStrain = 10;
  } else if (countP >= 1 && countW >= 1) {
    comboName = '🔧 UNDIRBÚIÐ VERK';
    mult = 1.4;
    comboStrain = -4;
  } else if (countW >= 1 && countC >= 1) {
    comboName = '🌿 Í JAFNVÆGI';
    mult = 1.3;
    comboStrain = -4;
  } else if (countC >= 2) {
    comboName = '🌿 DJÚP HVÍLD';
    mult = 1.1;
    comboStrain = -10;
  } else if (countP >= 2) {
    comboName = '🔧 SKIPULAGSBLANDA';
    mult = 1.3;
    comboStrain = -2;
  }

  const triggers = [];
  const tRi = S.traits.find(j => j.id === 'ri');
  const tE = S.traits.find(j => j.id === 'e_low');
  const tC = S.traits.find(j => j.id === 'c_high');

  if (tC && tC.revealed && !tC.locked && countP >= 1 && insts.length >= 2) {
    mult = +(mult + 0.2).toFixed(1);
    triggers.push('c_high');
  }
  if (tv.doubleDmgNext) {
    mult = +(mult * 2.0).toFixed(1);
  }

  let totalRaw = 0;
  let totalStrainDelta = comboStrain;
  let hasKnownMismatch = false;
  let needPrepPenalty = false;
  const perCard = [];

  insts.forEach((inst, i) => {
    const def = CARDS[inst.id];
    const st = getCardStats(inst);
    const role = roles[i];
    const mismatch = isCardMismatch(def);
    const applyMismatch = mismatch && (revealUnknownMismatch || (S.testedMismatches || []).includes(inst.id));
    if (applyMismatch) hasKnownMismatch = true;

    let dmg = st.base;
    let load = st.load;
    if (def.isCore && S.midweekCoreBonus && load > 0) load = Math.max(4, load - 6);

    if (applyMismatch) {
      dmg = Math.max(3, Math.round(dmg * 0.45));
      load += 12;
    } else {
      const matchesRI = (def.group === 'riasec' && ACTIVE_CLIENT.trueRiasec.includes(def.catKey))
        || ((def.isCore || def.isCopmGoal) && (def.tag.includes('R') || def.tag.includes('I')));
      if (tRi && tRi.revealed && !tRi.locked && matchesRI) {
        dmg += 8;
        if (!triggers.includes('ri')) triggers.push('ri');
      }
      if (tE && tE.revealed && !tE.locked && st.solo) {
        dmg += 6;
        if (!triggers.includes('e_low')) triggers.push('e_low');
      }
      if (st.adaptType && S.oceanRev.O) dmg += 4;
      if (def.domain && riaf(S.mohost[def.domain]) === 'F') dmg += 6;
    }

    if (ruleOn && ch.ruleType === 'needPrep' && role === 'work' && countP === 0) {
      dmg = Math.max(4, Math.round(dmg * 0.5));
      needPrepPenalty = true;
    }
    if (ruleOn && ch.ruleType === 'halfCool' && load < 0) {
      load = Math.round(load * 0.5);
    }

    totalRaw += dmg;
    totalStrainDelta += load;
    perCard.push({ inst, def, st, role, rawDmg: dmg, cardDmg: Math.round(dmg * mult), load, mismatch, applyMismatch });
  });

  if (ruleOn && ch.ruleType === 'strainUp') {
    const extra = S.oceanRev.N ? 5 : 8;
    totalStrainDelta += extra;
  }
  if (tv.zeroLoadNext && totalStrainDelta > 0) {
    totalStrainDelta = 0;
  }

  const totalDmg = Math.round(totalRaw * mult);
  const nextLoad = Math.max(0, S.load + totalStrainDelta);
  const willBust = nextLoad >= 100;
  const inFlow = !willBust && nextLoad >= 50;

  const mohoGains = { vol: 0, pat: 0, mot: 0, env: 0 };
  const streakBonus = Math.min(2, S.winStreak || 0);
  if (!willBust) {
    perCard.forEach(c => {
      if (c.def.domain && !c.applyMismatch) {
        const baseGain = inFlow ? 6 : 3;
        mohoGains[c.def.domain] += baseGain + streakBonus;
        if (c.st.adaptType === 'env') mohoGains.env += 2;
      }
    });
  }

  return {
    insts, perCard, roles, comboName, mult, totalRaw,
    totalDmg: willBust ? 0 : totalDmg,
    totalStrainDelta, nextLoad, willBust, inFlow,
    mohoGains, triggers, hasKnownMismatch, needPrepPenalty
  };
}

// ============================================================================
// MOHO BAR PROGRESS HELPER (Maps 0-100 to Skert/Hindrað/Stöðugt/Eflandi!)
// ============================================================================
function getMohoBarInfo(val, gain = 0) {
  const v = Math.max(0, Math.min(100, Math.round(val)));
  const lv = mohoLevel(v);
  const nextLv = mohoLevel(Math.min(100, v + gain));
  const willLevelUp = gain > 0 && nextLv.code !== lv.code;

  // Segment boundaries: R: 0..32, I: 32..48, A: 48..65, F: 65..100
  let lo = 0, hi = 32;
  if (v >= 65) { lo = 65; hi = 100; }
  else if (v >= 48) { lo = 48; hi = 65; }
  else if (v >= 32) { lo = 32; hi = 48; }

  const span = hi - lo;
  const pct = Math.min(100, Math.max(0, Math.round(((v - lo) / span) * 100)));
  const projPct = gain > 0 ? Math.min(100 - pct, Math.max(4, Math.round((gain / span) * 100))) : 0;
  return { v, lv, nextLv, willLevelUp, pct, projPct };
}

// ============================================================================
// RENDER TABLE v2
// ============================================================================
function renderTable() {
  if (!S || !S.tv2) return;
  const tv = S.tv2;
  const ch = tv.challenge;
  const pv = tv.selected.length > 0 ? evaluateSelection(tv.selected, false) : null;
  const synRoles = getSynergyRoles();

  // Daylight, Living Workshop Stage & Danger Vignette
  const partIdx = Math.min(3, tv.playIdx);
  document.body.setAttribute('data-time', String(partIdx));
  const vig = document.getElementById('danger-vignette');
  if (vig) vig.classList.toggle('active', S.load >= 85 && S.load < 100);

  const pMood = S.load >= 85 ? 'anxious' : S.load >= 50 ? 'interested' : (S.mood || 'thinking');
  const wsCv = document.getElementById('workshop-cv');
  if (wsCv && typeof drawWorkshopStage === 'function') drawWorkshopStage(wsCv, partIdx, pMood, false);
  const tbEl = document.getElementById('tv2-time-badge');
  if (tbEl) tbEl.textContent = `${DAY_PARTS_V2[partIdx].name} • ${DAY_PARTS_V2[partIdx].clock}`;

  const trustEl = document.getElementById('tv2-trust');
  if (trustEl) {
    trustEl.textContent = `TRAUST ${S.trust}%`;
    trustEl.style.color = S.trust < 35 ? '#fb7185' : S.trust < 55 ? '#fbbf24' : '#86efac';
  }
  const streakEl = document.getElementById('tv2-streak');
  if (streakEl) {
    streakEl.textContent = `${S.winStreak || 0} Í RÖÐ`;
    streakEl.classList.toggle('hidden', !(S.winStreak > 0));
  }
  const starEl = document.getElementById('tv2-stars');
  if (starEl) starEl.textContent = `★ ${S.totalStars || 0}`;

  const momEl = document.getElementById('tv2-momentum');
  if (momEl) momEl.classList.toggle('hidden', !tv.momentumActive);

  // Einkenniskort compact strip
  const trEl = document.getElementById('tv2-traits-bar');
  if (trEl) {
    const hi = pv ? pv.triggers : [];
    trEl.innerHTML = S.traits.map(t => {
      if (!t.revealed) return `<button onclick="openHelp('${t.help}')" class="tv2-trait mystery"><span>? ? ?</span><small>Greindu</small></button>`;
      if (t.locked) return `<button onclick="openHelp('einkenniskort')" class="tv2-trait locked"><span>🔒 ${t.code}</span><small>Læst</small></button>`;
      return `<button onclick="openHelp('${t.help}')" class="tv2-trait ${t.kind} ${hi.includes(t.id) ? 'hi' : ''}"><span>${t.code}</span><small>${t.rule}</small></button>`;
    }).join('');
  }

  // MOHO 4-Pillar XP Bars (Skert -> Hindrað -> Stöðugt -> Eflandi)
  const mGrad = mohostGradCheck();
  const mGoalEl = document.getElementById('tv2-moho-goal');
  if (mGoalEl) {
    mGoalEl.innerHTML = `<span>📊 MOHO — 4 grunnþættir <button onclick="openHelp('moho')" class="q-help">?</button></span><span class="goal-pill px ${mGrad.ok ? 'done' : ''}">${mGrad.label}</span>`;
  }
  const mRow = document.getElementById('tv2-moho-row');
  if (mRow) {
    const colBar = { vol: '#f59e0b', pat: '#a855f7', mot: '#10b981', env: '#38bdf8' };
    mRow.innerHTML = ['vol', 'pat', 'mot', 'env'].map(k => {
      const dm = DOM_META[k];
      const gain = pv ? pv.mohoGains[k] : 0;
      const info = getMohoBarInfo(S.mohost[k], gain);
      const metGoal = info.lv.code === 'F';
      return `<div id="tv2-moho-${k}" onclick="openHelp('${k}')" class="m-box ${gain > 0 ? 'will-up' : ''} ${info.willLevelUp ? 'will-lvl' : metGoal ? 'goal-met' : ''}" title="${dm.full}: ${info.lv.label} (${info.v}%) — smelltu fyrir skýringu">
        <div class="m-top">
          <div class="m-name-grp"><span style="color:${colBar[k]};">${dm.short}</span></div>
          <div class="m-val-grp">
            ${gain > 0 ? `<span class="m-gain-preview px">${info.willLevelUp ? 'LVL!' : `+${gain}`}</span>` : ''}
            <span class="m-ltr m-${info.lv.code} px">${info.lv.short}</span>
          </div>
        </div>
        <div class="m-bar">
          <div class="m-fill" style="width:${info.pct}%; background-color:${colBar[k]};"></div>
          ${info.projPct > 0 ? `<div class="m-fill-proj" style="width:${info.projPct}%;"></div>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  // Board Flow / Danger Aura
  const boardEl = document.getElementById('tv2-board');
  if (boardEl) {
    boardEl.classList.toggle('flow-aura', S.load >= 50 && S.load < 85);
    boardEl.classList.toggle('danger-aura', S.load >= 85);
  }

  // 4-Part Day Stepper
  const stepsEl = document.getElementById('tv2-day-steps');
  if (stepsEl) {
    stepsEl.innerHTML = DAY_PARTS_V2.map((dp, i) => {
      const st = tv.partResults[i] || 'todo';
      const mark = st === 'won' ? '✓' : st === 'lost' ? '✖' : st === 'cur' ? '●' : '';
      return `<div class="dstep ${st}"><span>${dp.icon} ${dp.name}</span><span class="px">${mark}</span></div>`;
    }).join('');
  }

  // Boss Challenge Card + Lifebar
  const bossCard = document.getElementById('tv2-boss-card');
  if (bossCard) {
    bossCard.classList.toggle('rule-muted', tv.ruleMuted);
    bossCard.classList.toggle('shattered', tv.shattered);
  }
  const bossCv = document.getElementById('tv2-boss-cv');
  if (bossCv) drawArt(bossCv, ch.art || 'event');
  const bossTitle = document.getElementById('tv2-boss-title');
  if (bossTitle) bossTitle.textContent = ch.name;
  const bossRule = document.getElementById('tv2-boss-rule');
  if (bossRule) {
    bossRule.textContent = tv.ruleMuted
      ? `🔇 Regla þögguð í þennan leik! (${ch.rule})`
      : `${ch.ruleType === 'none' ? '✨' : '⚠️'} ${ch.rule}`;
  }
  const playsPill = document.getElementById('tv2-plays-pill');
  if (playsPill) playsPill.textContent = `⚡ ${tv.playsLeft}/${tv.maxPlays} leikir`;

  const hpPct = Math.max(0, Math.round((tv.hp / tv.maxHp) * 100));
  const trailPct = Math.max(hpPct, Math.round((tv.trailHp / tv.maxHp) * 100));
  const dmgPreviewPct = (pv && !pv.willBust && tv.hp > 0) ? Math.min(hpPct, Math.round((pv.totalDmg / tv.maxHp) * 100)) : 0;
  const hpTxt = document.getElementById('tv2-hp-txt');
  if (hpTxt) {
    hpTxt.textContent = pv && !pv.willBust
      ? `${tv.hp} → ${Math.max(0, tv.hp - pv.totalDmg)} / ${tv.maxHp}`
      : `${tv.hp} / ${tv.maxHp}`;
  }
  const hpFill = document.getElementById('tv2-hp-fill');
  if (hpFill) hpFill.style.width = `${hpPct}%`;
  const hpTrail = document.getElementById('tv2-hp-trail');
  if (hpTrail) hpTrail.style.width = `${trailPct}%`;
  const hpPrev = document.getElementById('tv2-hp-prev');
  if (hpPrev) {
    hpPrev.style.width = `${dmgPreviewPct}%`;
    hpPrev.style.left = `${Math.max(0, hpPct - dmgPreviewPct)}%`;
  }

  // Flow / Strain Gauge Card
  const flowCard = document.getElementById('tv2-flow-card');
  const shownLoad = pv ? pv.nextLoad : S.load;
  const willBust = pv ? pv.willBust : S.load >= 100;
  const inFlow = !willBust && shownLoad >= 50;
  if (flowCard) {
    flowCard.classList.toggle('in-flow', inFlow && shownLoad < 85);
    flowCard.classList.toggle('will-bust', willBust || shownLoad >= 85);
  }
  const flowTag = document.getElementById('tv2-flow-tag');
  if (flowTag) {
    if (willBust) { flowTag.className = 'flow-tag ft-bust px'; flowTag.textContent = '💥 100% BAKSLAG!'; }
    else if (shownLoad >= 85) { flowTag.className = 'flow-tag ft-bust px'; flowTag.textContent = `⚠️ ${shownLoad}% HÆTTA (2× XP)`; }
    else if (inFlow) { flowTag.className = 'flow-tag ft-flow px'; flowTag.textContent = `🔥 ${shownLoad}% FLÆÐI (2× XP!)`; }
    else { flowTag.className = 'flow-tag ft-safe px'; flowTag.textContent = `${shownLoad}% Rólegt`; }
  }
  const flowFill = document.getElementById('tv2-flow-fill');
  if (flowFill) {
    flowFill.style.width = `${Math.min(100, shownLoad)}%`;
    flowFill.style.background = willBust
      ? 'repeating-linear-gradient(90deg, #dc2626 0 6px, #991b1b 6px 8px)'
      : shownLoad >= 85
      ? 'repeating-linear-gradient(90deg, #ea580c 0 6px, #9a3412 6px 8px)'
      : inFlow
      ? 'repeating-linear-gradient(90deg, #ecc26c 0 6px, #c99438 6px 8px)'
      : 'repeating-linear-gradient(90deg, #22c55e 0 6px, #15803d 6px 8px)';
  }
  const flowDelta = document.getElementById('tv2-flow-delta');
  if (flowDelta) {
    if (pv) {
      const sign = pv.totalStrainDelta >= 0 ? '+' : '';
      flowDelta.textContent = `Álag: ${S.load}% → ${pv.nextLoad}% (${sign}${pv.totalStrainDelta}%)${tv.zeroLoadNext ? ' • 🛠️ 0% áhrif!' : ''}`;
    } else {
      flowDelta.textContent = tv.zeroLoadNext
        ? '🛠️ Stillanlegt borð virkt: næsta blanda kostar 0% álag!'
        : '50–99% = 2× MOHO bati • 100% = 💥 Bakslag!';
    }
  }

  // Combo Preview & Play Button Bar
  const midInfo = document.getElementById('tv2-mid-info');
  const runBtn = document.getElementById('tv2-run-btn');
  const clrBtn = document.getElementById('tv2-clear-btn');
  if (pv) {
    const warns = [];
    if (pv.willBust) warns.push('<span style="color:#fb7185; font-weight:900;">💥 SPRENGIR Í 100%! Kældu eða veldu annað!</span>');
    if (pv.hasKnownMismatch) warns.push('<span style="color:#fb7185; font-weight:800;">⚠️ Óhentugt spil (-5% Traust, +12% álag)</span>');
    if (pv.needPrepPenalty) warns.push('<span style="color:#fbbf24; font-weight:800;">⚠️ Vantar 🔧 Undirbúning (50% minni kraftur!)</span>');
    if (pv.inFlow && !pv.willBust) warns.push('<span style="color:#fde047; font-weight:900;">🔥 2× MOHO FLÆÐI!</span>');

    const pickedNames = pv.perCard.map((c, idx) => `<span class="mob-sel-chip">${idx + 1}. ${c.st.name}</span>`).join(' + ');
    const lastCard = pv.perCard[pv.perCard.length - 1];
    const lastDesc = lastCard ? lastCard.st.desc : '';
    midInfo.innerHTML = `<div class="mob-sel-names">${pickedNames}</div><div class="mob-sel-desc">${lastDesc}</div><span class="combo-badge px">${pv.comboName} ×${pv.mult.toFixed(1)}</span><strong>−${pv.totalDmg} HP</strong>${warns.length ? ' • ' + warns.join(' • ') : ''}`;
    runBtn.disabled = S.busy;
    runBtn.className = `run-btn px ${pv.willBust ? 'danger' : ''}`;
    runBtn.textContent = pv.willBust ? '💥 SPILA (SPRENGIR!)' : `▶ SPILA (−${pv.totalDmg} HP)`;
    if (clrBtn) clrBtn.disabled = S.busy;
  } else {
    const maxP = getMaxPickCount();
    midInfo.innerHTML = tv.lastComboNote
      ? `<span style="color:#5eead4; font-weight:800;">${tv.lastComboNote}</span>`
      : `Veldu <strong>1–${maxP} spil</strong> neðan: <span style="color:#93c5fd;">🔧 Undirb.</span> + <span style="color:#fde047;">⚡ Aðalverk</span> + <span style="color:#6ee7b7;">🌿 Ró</span> = <strong>🔥 Dagskeðja ×1.8!</strong>`;
    runBtn.disabled = true;
    runBtn.className = 'run-btn px';
    runBtn.textContent = '▶ VELDU SPIL';
    if (clrBtn) clrBtn.disabled = true;
  }

  // Hand Cards
  const handTitle = document.getElementById('tv2-hand-title');
  if (handTitle) {
    handTitle.innerHTML = `<span>🃏 HÖNDIN ÞÍN (${S.hand.length} spil • valin ${tv.selected.length}/${getMaxPickCount()})</span><span style="opacity:0.8; font-weight:700;">Stokkur: ${S.drawPile.length}</span>`;
  }
  const handEl = document.getElementById('tv2-hand');
  if (handEl) {
    handEl.className = `hand-row ${S.hand.length >= 6 ? 'cols-6' : ''} ${tv.selected.length > 0 ? 'has-sel' : ''}`;
    handEl.innerHTML = '';
    S.hand.forEach(inst => {
      const def = CARDS[inst.id];
      const st = getCardStats(inst);
      const role = getCardRole(def, st);
      const rm = ROLE_META[role];
      const selIdx = tv.selected.indexOf(inst.uid);
      const isSel = selIdx >= 0;
      const isSyn = !isSel && synRoles.includes(role);
      const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
      const isHeroCore = ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId;
      const mismatchKnown = isCardMismatch(def) && (S.testedMismatches || []).includes(inst.id);

      const card = document.createElement('div');
      const domCls = def.type === 'curse' ? 'junk-card' : isHeroCore ? 'gold-card' : (dom ? dom.cls : '');
      card.className = `hcard ${domCls} ${isSel ? 'sel' : ''} ${isSyn ? 'synergy-hint' : ''} ${def.isCopmGoal ? 'copm-card' : ''}`;
      card.dataset.uid = inst.uid;

      const loadBadge = def.type === 'curse'
        ? '<span class="hc-badge" style="background:#9f1239;">HINDR</span>'
        : `<span class="hc-badge ${st.load <= 0 ? 'cool' : ''}">${st.load > 0 ? `+${st.load}%` : `${st.load}%`}</span>`;

      const topTag = def.isCopmGoal
        ? `<div class="hc-ribbon copm px">🎯 MARKMIÐ ${['I','II','III'][Math.max(0, (st.stage || 1) - 1)]}</div>`
        : isHeroCore
        ? `<div class="hc-ribbon core px">★ ${S.coreProjectDone ? 'LOKIÐ' : `${S.coreProjectSteps || 0}/${ACTIVE_CLIENT.coreProject.maxSteps}`}</div>`
        : '';

      const selBadge = isSel ? `<div class="hc-sel-num px">✓ ${selIdx + 1}</div>` : '';

      const footLeft = def.type === 'curse'
        ? 'Stíflar hönd'
        : `${dom ? dom.icon : ''} ★${st.base}${mismatchKnown ? ' ⚠️' : ''}`;
      const footRight = def.type === 'curse'
        ? 'OSA'
        : (st.adaptType ? ADAPT_META[st.adaptType].stamp : def.tag);

      card.innerHTML = `${topTag}${selBadge}
        <div class="hc-top">
          <span class="hc-badge ${rm.cls}">${rm.icon} ${rm.short}</span>
          ${loadBadge}
        </div>
        <div class="hc-art"><canvas width="24" height="24"></canvas></div>
        <div class="hc-name">${st.name}</div>
        <div class="hc-pc-desc">${st.desc || ''}</div>
        <div class="hc-stats"><span>${footLeft}</span><span style="opacity:0.78;">${footRight}</span></div>`;
      drawArt(card.querySelector('canvas'), def.art);
      card.onclick = () => toggleCardV2(inst.uid);
      handEl.appendChild(card);
    });
  }

  // Bjargráð (Coping Tools — starts with 1 character-specific tool, unlocks more via relapse/story!)
  const ownedTools = (S.unlockedTools || [])
    .map(id => (ACTIVE_CLIENT.copingTools || []).find(t => t.id === id))
    .filter(Boolean);
  const toolsTitle = document.getElementById('tv2-tools-title');
  if (toolsTitle) {
    toolsTitle.innerHTML = `<span>BJARGRÁÐ ${clientName('gen').toUpperCase()} (${ownedTools.length} tiltæk)</span><span style="opacity:0.72; font-weight:700;">Fleiri opnast í samtölum</span>`;
  }
  const toolsEl = document.getElementById('tv2-tools');
  if (toolsEl) {
    toolsEl.className = `tools-row ${ownedTools.length === 1 ? 'cols-1' : ownedTools.length === 2 ? 'cols-2' : ownedTools.length >= 4 ? 'cols-4' : ''}`;
    toolsEl.innerHTML = '';
    ownedTools.forEach(t => {
      const used = (S.usedToolsToday || []).includes(t.id);
      const el = document.createElement('div');
      el.className = `hcard tool-card ${used ? 'used' : ''}`;
      el.dataset.toolId = t.id;
      el.innerHTML = `
        <div class="tl-left">
          <div class="tl-icon-box">${t.icon}</div>
          <div class="tl-text">
            <div class="hc-name">${t.name}</div>
            <div class="hc-eff">${t.desc}</div>
          </div>
        </div>
        <span class="tl-tag px">${used ? '✓ NOTAÐ' : '1× Á DAG'}</span>`;
      el.onclick = () => useToolV2(t.id);
      toolsEl.appendChild(el);
    });
  }
}

// ============================================================================
// INTERACTIONS: SELECT CARDS, CLEAR, USE BJARGRÁÐ, PLAY COMBO
// ============================================================================
function toggleCardV2(uid) {
  if (S.busy || !S.tv2) return;
  const inst = S.hand.find(h => h.uid === uid);
  if (!inst) return;
  const def = CARDS[inst.id];
  if (def.type === 'curse') {
    SFX.crash();
    showClientToast(`„${def.name} er að þvælast fyrir mér — við þurfum að vinna hana burt með OSA í íhlutuninni.“`, 'tired', 3600);
    return;
  }
  const sel = S.tv2.selected;
  const idx = sel.indexOf(uid);
  if (idx >= 0) {
    sel.splice(idx, 1);
    SFX.tap();
  } else {
    if (sel.length >= getMaxPickCount()) {
      SFX.crash();
      return;
    }
    sel.push(uid);
    SFX.tap();
  }
  renderTable();
}

function clearSelectionV2() {
  if (S.busy || !S.tv2) return;
  S.tv2.selected = [];
  SFX.tap();
  renderTable();
}

function useToolV2(toolId) {
  if (S.busy || !S.tv2) return;
  const tv = S.tv2;
  if ((S.usedToolsToday || []).includes(toolId)) return;
  const tool = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === toolId);
  if (!tool) return;

  S.usedToolsToday.push(toolId);
  const el = document.querySelector(`.tool-card[data-tool-id="${toolId}"]`);
  if (el && typeof FX !== 'undefined') FX.burstEl(el, '#2dd4bf', 20, 5.2);
  if (SFX.tool) SFX.tool(); else SFX.zone();

  if (tool.loadDelta) S.load = Math.max(0, S.load + tool.loadDelta);
  if (tool.effect === 'zeroLoad') {
    tv.zeroLoadNext = true;
    tv.lastComboNote = `🛠️ ${tool.name} virkt: næsta blanda kostar 0% álag!`;
  } else if (tool.effect === 'muteRule') {
    tv.ruleMuted = true;
    tv.lastComboNote = `🎧 ${tool.name}: áskorunarregla þögguð í þennan leik (${tool.loadDelta}% álag)!`;
  } else if (tool.effect === 'redraw') {
    S.discard.push(...S.hand);
    S.hand = [];
    tv.selected = [];
    drawHandV2(getTargetHandSize());
    tv.lastComboNote = `🚶 ${tool.name}: ný spil á hendi og ${tool.loadDelta}% álag!`;
  } else if (tool.effect === 'doubleDmg') {
    tv.doubleDmgNext = true;
    tv.lastComboNote = `⏱️ ${tool.name}: 2× kraftur á næstu blöndu!`;
  } else if (tool.effect === 'extraPlay') {
    tv.playsLeft++;
    tv.maxPlays++;
    tv.lastComboNote = `📝 ${tool.name}: +1 auka leikur í dag!`;
  } else {
    tv.lastComboNote = `${tool.icon} ${tool.name}: ${tool.loadDelta}% álag!`;
  }

  S.mood = 'thinking';
  if (tool.quote && typeof showClientToast === 'function') showClientToast(tool.quote, 'happy', 3800);
  renderTable();
}

function spawnBossDmgPopup(text, isCrit = false) {
  const boss = document.getElementById('tv2-boss-card');
  if (!boss) return;
  const pop = document.createElement('div');
  pop.className = `dmg-pop px ${isCrit ? 'mega' : ''}`;
  pop.textContent = text;
  boss.appendChild(pop);
  setTimeout(() => pop.remove(), 960);
}

async function playComboV2() {
  if (S.busy || !S.tv2 || S.tv2.selected.length === 0) return;
  const tv = S.tv2;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ev = evaluateSelection(tv.selected, true);
  if (!ev) return;

  S.busy = true;

  // 1. Check Relapse (100% strain bust)
  if (ev.willBust) {
    S.load = 100;
    S.flowStreak = 0;
    S.winStreak = 0;
    S.momentumNext = false;
    S.relapses++;
    S.trust = Math.max(0, S.trust - 22);
    S.mood = 'anxious';
    S.lastOutcome = 'relapse';
    S.deck.push({ uid: `trauma_${Date.now()}`, id: 'curse_doubt', adapted: false });
    const tr = S.traits.find(j => !j.locked);
    if (tr) tr.locked = true;
    tv.partResults[tv.playIdx] = 'lost';

    SFX.crash();
    const board = document.getElementById('tv2-board');
    if (board) board.classList.add('shake');
    showClientToast('„Aaaargh… of mikið! Öxlin gaf sig alveg og ég næ ekki andanum…“', 'fail', 4500);
    renderTable();
    await wait(950);
    if (board) board.classList.remove('shake');
    S.busy = false;
    handleRelapseTransition();
    return;
  }

  // 2. Step-by-step live card tally animation!
  const bossCard = document.getElementById('tv2-boss-card');
  const playedEls = [];
  for (let i = 0; i < ev.perCard.length; i++) {
    const c = ev.perCard[i];
    const el = document.querySelector(`#tv2-hand .hcard[data-uid="${c.inst.uid}"]`);
    if (el) {
      el.classList.add('tally-pop');
      playedEls.push({ el, card: c });
      FX.burstEl(el, c.applyMismatch ? '#fb7185' : '#fde047', 12, 4.5);
    }
    if (SFX.playCard) SFX.playCard(i); else SFX.tap();
    spawnBossDmgPopup(c.applyMismatch ? `⚠️ −${c.cardDmg}` : `−${c.cardDmg}`, c.applyMismatch);
    await wait(210);
  }

  // 3. Combo strike on Boss Lifebar!
  tv.trailHp = tv.hp;
  tv.hp = Math.max(0, tv.hp - ev.totalDmg);
  S.score += ev.totalDmg;
  S.load = ev.nextLoad;
  tv.maxLoadToday = Math.max(tv.maxLoadToday, S.load);
  if (ev.inFlow) {
    S.hitZoneCount = (S.hitZoneCount || 0) + 1;
    S.flowStreak = (S.flowStreak || 0) + 1;
    tv.flowPlaysToday++;
  } else {
    S.flowStreak = 0;
  }

  if (bossCard) {
    bossCard.classList.remove('hit-flash');
    void bossCard.offsetWidth;
    bossCard.classList.add('hit-flash');
    const br = bossCard.getBoundingClientRect();
    if (typeof FX.firework === 'function') {
      FX.firework(br.left + br.width * 0.5, br.top + br.height * 0.5, ev.inFlow ? '#ecc26c' : '#e05252', 'hit');
    } else {
      FX.burstEl(bossCard, ev.inFlow ? '#facc15' : '#fb7185', ev.totalDmg >= 55 ? 28 : 16, 6.2);
    }
  }
  if (SFX.comboHit) SFX.comboHit(ev.mult); else SFX.slam();
  spawnBossDmgPopup(`${ev.comboName} −${ev.totalDmg}!`, ev.mult >= 1.7);

  if (ev.totalDmg >= 55) {
    const board = document.getElementById('tv2-board');
    if (board) { board.classList.add('shake'); setTimeout(() => board.classList.remove('shake'), 340); }
  }

  // Reset single-turn tool flags
  tv.ruleMuted = false;
  tv.zeroLoadNext = false;
  tv.doubleDmgNext = false;

  // 4. Process Mismatch complaints, COPM Goals, Core Project & Draw perks
  let mismatchCard = null;
  let coreCompletedNow = false;
  let bonusDraw = 0;

  ev.perCard.forEach(c => {
    if (c.mismatch) {
      if (!S.testedMismatches.includes(c.def.id)) S.testedMismatches.push(c.def.id);
      S.trust = Math.max(0, S.trust - 5);
      S.mohost.vol = Math.max(10, S.mohost.vol - 2);
      mismatchCard = c.def;
    }
    if (c.st.draw) bonusDraw += c.st.draw;
    if (c.def.isCopmGoal && !c.mismatch) {
      const gSt = getGoalState(c.def.goalId);
      if (gSt) {
        gSt.plays = (gSt.plays || 0) + 1;
        if (ev.inFlow) gSt.flowPlays = (gSt.flowPlays || 0) + 1;
      }
    }
    if (ACTIVE_CLIENT.coreProject && c.def.id === ACTIVE_CLIENT.coreProject.cardId) {
      S.corePlaysCount = (S.corePlaysCount || 0) + 1;
      const cp = ACTIVE_CLIENT.coreProject;
      if (!S.coreProjectDone) {
        if (ev.inFlow) {
          const prevStep = S.coreProjectSteps || 0;
          S.coreProjectSteps = Math.min(cp.maxSteps, prevStep + 1);
          const stepObj = cp.steps[prevStep];
          if (stepObj && stepObj.bubble) showClientToast(stepObj.bubble, 'happy', 4800);
          S.trust = Math.min(100, S.trust + 4);
          if (S.coreProjectSteps >= cp.maxSteps) {
            S.coreProjectDone = true;
            S.trust = Math.min(100, S.trust + 12);
            S.mohost.vol = Math.min(100, S.mohost.vol + 10);
            (S.copmActiveGoals || []).forEach(g => { g.s = Math.min(10, Math.round(g.s + 1.5)); });
            syncCopmAvg();
            coreCompletedNow = true;
          }
        } else {
          showClientToast('„Gaman að skoða útvarpið — en ég þarf Flæði (50–99%) til að komast á næsta skref.“', 'neutral', 4000);
        }
      }
    }
  });

  if (mismatchCard) {
    SFX.crash();
    showClientToast(getComplaintForCard(mismatchCard), 'tired', 4400);
  } else if (ev.inFlow && !coreCompletedNow && tv.hp > 0) {
    const flowLines = [
      '„Þetta er akkúrat rétti takturinn — ég finn hvernig þetta gengur!“',
      '„Nú er ég kominn í gott flæði við borðið.“',
      '„Svona á þetta að vera — krefjandi en samt alveg í mínum höndum!“'
    ];
    if (ev.mult >= 1.7) showClientToast(flowLines[tv.playIdx % flowLines.length], 'happy', 3400);
  }

  // 5. Apply MOHO gains + Flying XP Orbs + Check Level-Ups!
  const colBar = { vol: '#fbbf24', pat: '#c084fc', mot: '#34d399', env: '#38bdf8' };
  const levelUps = [];
  ['vol', 'pat', 'mot', 'env'].forEach(k => {
    const gain = ev.mohoGains[k];
    if (gain > 0) {
      const oldLv = mohoLevel(Math.round(S.mohost[k]));
      S.mohost[k] = Math.min(100, S.mohost[k] + gain);
      const newLv = mohoLevel(Math.round(S.mohost[k]));
      if (newLv.code !== oldLv.code) levelUps.push({ k, oldLv, newLv });
      const targetBox = document.getElementById(`tv2-moho-${k}`);
      if (bossCard && targetBox) {
        FX.spawnXpOrbs(bossCard, targetBox, colBar[k], ev.inFlow ? 6 : 4, () => spawnMohoXpPop(k, gain));
      }
    }
  });

  // Update play history & discard played cards
  tv.partResults[tv.playIdx] = 'won';
  tv.playsLeft--;
  tv.playIdx++;
  if (tv.playIdx < tv.partResults.length && tv.hp > 0) tv.partResults[tv.playIdx] = 'cur';

  const playedSet = new Set(tv.selected);
  S.hand.forEach(h => { if (playedSet.has(h.uid)) S.discard.push(h); });
  S.hand = S.hand.filter(h => !playedSet.has(h.uid));
  tv.selected = [];
  tv.bonusDrawNext = Math.min(1, bonusDraw);
  tv.lastComboNote = mismatchCard
    ? `⚠️ Óhentugt spil: ${getComplaintForCard(mismatchCard)}`
    : `✓ ${ev.comboName} (−${ev.totalDmg} HP)${ev.inFlow ? ' • 2× MOHO Flæði!' : ''}`;
  S.mood = S.load >= 85 ? 'anxious' : mismatchCard ? 'gruff' : 'interested';

  renderTable();
  await wait(480);

  // Show any MOHO Level-Up overlays sequentially!
  for (const lu of levelUps) {
    await showMohoLevelUpOverlay(lu.k, lu.oldLv, lu.newLv);
  }
  if (coreCompletedNow) {
    showCoreProjectModal('complete');
  }

  if (S.trust <= 10) {
    S.busy = false;
    S.phase = 'end'; S.endResult = 'dropout'; render(); return;
  }

  // 6. Victory Check (Boss HP === 0)
  if (tv.hp <= 0) {
    tv.shattered = true;
    renderTable();
    if (bossCard) FX.shatterElement(bossCard, '#fb7185');
    if (SFX.shatter) SFX.shatter(); else SFX.win();
    await wait(620);

    const stars = 1 + (tv.flowPlaysToday >= 1 ? 1 : 0) + ((tv.playsLeft >= 1 || tv.maxLoadToday < 85) ? 1 : 0);
    S.winStreak = (S.winStreak || 0) + 1;
    S.totalStars = (S.totalStars || 0) + stars;
    S.momentumNext = true;
    S.lastOutcome = tv.flowPlaysToday > 0 ? 'zone_win' : 'win';
    S.trust = Math.min(100, S.trust + (tv.flowPlaysToday > 0 ? 7 : 4));
    Object.keys(S.mohost).forEach(k => S.mohost[k] = Math.min(100, S.mohost[k] + 2));

    S.busy = false;
    openTableWinModal(stars);
    return;
  }

  // 7. Out of Plays Check (Safe Fail -> Reward/Dialogue screen)
  if (tv.playsLeft <= 0) {
    S.winStreak = 0;
    S.momentumNext = false;
    S.lastOutcome = 'safe_fail';
    S.mood = 'tired';
    S.mohost.vol = Math.max(15, S.mohost.vol - 4);
    showClientToast('„Dagurinn kláraðist áður en við náðum markmiðinu… skoðum hvað við breytum á morgun.“', 'tired', 4000);
    await wait(700);
    S.busy = false;
    S.phase = 'reward';
    render();
    return;
  }

  // 8. Next part of the day: gentle cooldown (-8%) and refill hand
  if (S.load > 0) S.load = Math.max(0, S.load - 8);
  drawHandV2(getTargetHandSize());
  tv.bonusDrawNext = 0;
  S.busy = false;
  renderTable();
}

// ============================================================================
// VICTORY 3-STAR CELEBRATION MODAL -> CONTINUES TO ORIGINAL REWARD & DIALOGUE!
// ============================================================================
function openTableWinModal(stars) {
  const pop = document.getElementById('tv2-win-pop');
  if (!pop) { finishTableVictory(); return; }
  const tv = S.tv2;
  document.getElementById('tv2-win-title').textContent = `🏆 DAGUR ${S.day} SIGRAÐUR!`;
  document.getElementById('tv2-win-sub').textContent = `Þið sigruðuð áskorunina „${tv.challenge.name}“!`;

  const starRow = document.getElementById('tv2-win-stars');
  starRow.innerHTML = [1, 2, 3].map(i => `<span class="star-item ${i <= stars ? 'lit' : ''}">⭐</span>`).join('');
  for (let i = 0; i < stars; i++) {
    setTimeout(() => { if (SFX.star) SFX.star(i); }, i * 160);
  }

  const mGrad = mohostGradCheck();
  document.getElementById('tv2-win-log').innerHTML = `
    <div><strong>🔥 Sigurkeðja:</strong> ${S.winStreak} í röð (✨ <strong>Meðbyr:</strong> +1 auka spil á hendi á morgun!)</div>
    <div><strong>🤝 Traust:</strong> ${S.trust}% • <strong>Flæðisleikir í dag:</strong> ${tv.flowPlaysToday}</div>
    <div><strong>📊 MOHO staða:</strong> ${mGrad.label}</div>
  `;
  pop.classList.remove('hidden');
  FX.fireworks(window.innerWidth / 2, window.innerHeight * 0.35, '#facc15');
}

function finishTableVictory() {
  document.getElementById('tv2-win-pop')?.classList.add('hidden');
  hideClientToast();
  if (S.day >= S.maxDays && mohostGradCheck().ok) {
    applyCopmReassessmentNumbers();
    if (copmGradOk()) {
      S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.showGylfi = false; S.dlgFb = null;
      applyFollowUpLine(); render(); return;
    }
  }
  openReward();
}
