// ============================================================================
// SAMEIGINLEGUR SPILAKJARNI (js/engine/cards_core.js)
// Notað af Spilaborði v3, Spilasafni, COPM, Dagslokum, Eflingartíma & Svindli
// ============================================================================

const ROLE_META = {
  prep: { icon: '🔧', short: 'Undirb.', cls: 'role-prep' },
  work: { icon: '⚡', short: 'Aðalverk', cls: 'role-work' },
  calm: { icon: '🌿', short: 'Ró', cls: 'role-calm' },
  junk: { icon: '✖', short: 'Hindrun', cls: 'role-junk' }
};

const DAY_PARTS_V2 = [
  { icon: '', name: 'MORGUNN', clock: '08:30' },
  { icon: '', name: 'HÁDEGI', clock: '12:15' },
  { icon: '', name: 'SEINNIP.', clock: '16:00' },
  { icon: '', name: 'KVÖLD', clock: '20:30' }
];

const DEFAULT_DAILY_CHALLENGES = [
  { id: 'def_d1', day: 1, name: 'Fyrsti dagurinn við borðið', art: 'tidy', hp: 240, ruleType: 'none', cmopLens: 'occ',
    previewHint: 'Iðjuáskorun: Fyrsti dagurinn (engin mínus-regla).',
    rule: 'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
    intro: '„Tökum fyrsta daginn skref fyrir skref og sjáum hvað virkar.“' },
  { id: 'def_d2', day: 2, name: 'Erilsamur dagur', art: 'event', hp: 310, ruleType: 'needCalm', strainExtra: 14, cmopLens: 'env',
    previewHint: 'Umhverfisáskorun: Mikið áreiti (+14% álag á blöndur án Ró-spils 🌿).',
    rule: 'Stöðugt áreiti: +14% álag ef blanda inniheldur ekki Ró-spil (🌿)!',
    intro: '„Það er mikil traffík og hávaði í kringum mig í dag.“' },
  { id: 'def_d3', day: 3, name: 'Tímapressa & óreiða', art: 'checklist', hp: 330, ruleType: 'noRush', strainExtra: 18, cmopLens: 'env',
    previewHint: 'Umhverfisáskorun: Tímapressa & óreiða (2+ Aðalverk í sömu lotu kosta +18% auka álag).',
    rule: 'Flumbrugangur: 2+ Aðalverk (⚡) í sömu blöndu kosta +18% auka álag!',
    intro: '„Ég má ekki flýta mér of mikið og grípa í allt í einu í dag.“' },
  { id: 'def_d4', day: 4, name: 'Stífur verkjadagur', art: 'stretch', hp: 420, ruleType: 'needPrep', cmopLens: 'person',
    previewHint: 'Manneskjuáskorun: Verkjadagur (Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings).',
    rule: 'Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings!',
    intro: '„Líkaminn er stífur í morgun — undirbúningur skiptir öllu í dag.“' },
  { id: 'def_d5', day: 5, name: 'Ytri pressa', art: 'blueprint', hp: 490, ruleType: 'halfCool', startLoadExtra: 15, cmopLens: 'env',
    previewHint: 'Stofnana-/Félagsumhverfi: Ytri pressa (+15% upphafsálag, Ró-spil kæla helming & engin kæling milli lota).',
    rule: '+15% upphafsálag, Ró-spil (🌿) kæla helming & engin kæling milli lota!',
    intro: '„Hausinn nær varla að slaka á milli verkefna í dag.“' },
  { id: 'def_d6', day: 6, name: 'Svefnlaus nótt', art: 'rest', hp: 540, ruleType: 'smallHand', strainExtra: 8, cmopLens: 'person',
    previewHint: 'Manneskjuáskorun: Svefnlaus nótt (bara 4 spil á hendi & +8% auka álag á leik).',
    rule: 'Bara 4 spil á hendi í stað 5 & +8% auka álag á leik!',
    intro: '„Þreytan situr í mér eftir slæma nótt.“' },
  { id: 'def_d7', day: 7, name: 'Lokadagur vikunnar', art: 'radio', hp: 650, ruleType: 'escalate', escalateSteps: [0, 6, 12, 18], cmopLens: 'occ',
    previewHint: 'Iðjuáskorun: Lokadagur vikunnar (stigmögnun yfir daginn: +0% → +6% → +12% → +18%).',
    rule: 'Langur dagur (stigmögnun): +0% → +6% → +12% → +18% álag yfir vaktina!',
    intro: '„Síðasti dagurinn — sýnum hvað við höfum byggt upp!“' }
];

// Almenn áskorun #12: Kemur ALLTAF daginn eftir 1. bakslag (ýtir venjulegri/söguáskorun til hliðar!)
const RELAPSE_DAY_CHALLENGE = {
  id: 'gen_12_old_self',
  bankNo: 12,
  name: 'Samanburður við „gamla sjálfið“',
  art: 'curse',
  ruleType: 'needCalm',
  strainExtra: 10,
  startLoadExtra: 10,
  cmopLens: 'person',
  isRelapseDay: true,
  previewHint: '🧠 Manneskjuáskorun á morgun (eftir bakslag): Samanburður við „gamla sjálfið“ (+10% upphafsálag & +10% álag án Ró-spils 🌿).',
  rule: 'Eftir bakslag: +10% upphafsálag & +10% álag á blöndur án Ró-spils (🌿)!',
  intro: '„Eftir gærdaginn get ég ekki hætt að bera mig saman við gamla sjálfið… ég þarf að sýna mér mildi í dag.“'
};

function getCardStats(inst, opts = {}) {
  const def = CARDS[inst.id];
  if (!def) return { name: '?', load: 0, base: 10, rawBase: 10, shortStat: '', desc: '', draw: 0, solo: false, adaptType: null, adaptNote: '', stage: 0, coreStep: 0, comboBonus: 0, roleHint: null, strengthKnown: true, isHabit: false, habitCount: 0 };
  const at = inst.adaptType || (inst.adapted ? 'env' : null);
  let name = def.name, load = def.load, base = def.base;
  let shortStat = def.shortStat, desc = def.desc;
  let draw = def.draw || 0, solo = !!def.solo, comboBonus = def.comboBonus || 0, roleHint = def.roleHint || null;
  let stage = 0, coreStep = 0;

  if (def.isCopmGoal) {
    const gDef = getGoalDef(def.goalId);
    const gSt = getGoalState(def.goalId);
    stage = gSt ? (gSt.stage || 1) : 1;
    const tierMeta = (gSt && gSt.tier && typeof getCopmTierInfo === 'function')
      ? getCopmTierInfo(gDef, gSt.tier)
      : ((gSt && gSt.tier && typeof COPM_TIER_META !== 'undefined' && COPM_TIER_META[gSt.tier]) || (typeof COPM_TIER_META !== 'undefined' ? COPM_TIER_META.balanced : null));
    const sObj = (gDef && gDef.stages[Math.min(stage - 1, gDef.stages.length - 1)]) || null;
    if (sObj) {
      name = sObj.name; load = sObj.load; base = sObj.base;
      shortStat = sObj.shortStat; desc = sObj.desc;
      draw = sObj.draw || 0; solo = !!sObj.solo;
      // Stig 1 = enginn blöndubónus; Stig 2 & 3 = stærri blöndubónus eftir þrepi!
      comboBonus = stage === 1 ? 0 : stage === 2 ? (tierMeta ? tierMeta.comboS2 : 0.25) : (tierMeta ? tierMeta.comboS3 : 0.5);
      if (sObj.roleHint) roleHint = sObj.roleHint;
    }
    const mod = inst.goalLoadMod ?? (gSt ? gSt.loadMod : 0) ?? 0;
    if (mod) load = load > 0 ? Math.max(2, load + mod) : load + mod;
    const bMod = inst.goalBaseMod ?? (gSt ? gSt.baseMod : 0) ?? 0;
    if (bMod) {
      base = Math.max(4, base + bMod);
      shortStat = shortStat.replace(/★\d+/, `★${base}`);
    }
  } else if (ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId) {
    coreStep = S ? Math.min(S.coreProjectSteps || 0, ACTIVE_CLIENT.coreProject.steps.length - 1) : 0;
    const stObj = ACTIVE_CLIENT.coreProject.steps[coreStep];
    if (stObj) {
      name = stObj.name; load = stObj.load; base = stObj.base;
      shortStat = stObj.shortStat; desc = stObj.desc;
      if (stObj.draw) draw = stObj.draw;
      if (stObj.comboBonus) comboBonus = stObj.comboBonus;
      if (stObj.roleHint) roleHint = stObj.roleHint;
    }
  }

  // CMOP-E Aðlögunarstimplar (frá Eflingartíma)
  if (at === 'env') { load = load > 0 ? Math.max(2, load - 10) : load - 4; base += 4; }
  else if (at === 'occ') { base += 6; load = load > 0 ? Math.max(2, load - 5) : load - 2; }
  else if (at === 'person') { load = load > 0 ? Math.max(2, load - 8) : load - 4; draw = Math.max(draw, 1); }
  // Krufning (nýi eflingartíminn, 2+ stig): aðlögunin er sterkari (−álag og +2 kraftur)
  if (at && inst.adaptBonus) {
    if (load > 0) load = Math.max(2, load - inst.adaptBonus);
    base += 2;
  }
  // Krufning (3 stig): merki sem lýsir aðlöguninni; sést þegar spilinu er lyft (table_v3.js)
  const adaptNote = at && inst.adaptNote ? String(inst.adaptNote) : '';

  const rawBase = base;
  // MOHOST styrkskölun (R=0.70, I=0.85, A=1.00, F=1.25) — raunverulegt MOHOST-stig stýrir styrk spilanna!
  if (!opts.ignoreMohost && def.type !== 'curse' && def.domain && typeof getMohostStrengthMult === 'function') {
    base = Math.max(4, Math.round(base * getMohostStrengthMult(def.domain)));
  }

  // MOHO Venjur (Habituation): iðjuspil sem spilað er 3+ sinnum verður venja (−5% álag / −3% betri kæling!)
  const habitCount = (!opts.ignoreMohost && def.type !== 'curse' && typeof getCardHabitCount === 'function') ? getCardHabitCount(def.id) : 0;
  const isHabit = (!opts.ignoreMohost && def.type !== 'curse' && typeof isCardHabit === 'function') ? isCardHabit(def.id) : false;
  if (isHabit) {
    load = load > 0 ? Math.max(0, load - 5) : load - 3;
  }

  const strengthKnown = (opts.ignoreMohost || def.type === 'curse' || typeof isMohostDomainKnown !== 'function')
    ? true
    : isMohostDomainKnown(def.domain);

  return { name, load, base, rawBase, shortStat, desc, draw, solo, adaptType: at, adaptNote, stage, coreStep, comboBonus, roleHint, strengthKnown, isHabit, habitCount };
}

function getCardRole(def, st) {
  if (!def) return 'work';
  if (def.type === 'curse') return 'junk';
  if (st && st.roleHint) return st.roleHint;
  if (def.roleHint) return def.roleHint;
  const load = st ? st.load : def.load;
  if (load < 0) return 'calm';
  const draw = st ? st.draw : def.draw;
  if (draw) return 'prep';
  return 'work';
}

function makeCardEl(inst, onClick, extraCls = '', opts = {}) {
  if (bord4Virkt()) return BORD4.spjald(inst, onClick, extraCls);   // nýja borðið: Undirbúa · Gera · Hvílast
  const def = CARDS[inst.id], st = getCardStats(inst, opts);
  const role = getCardRole(def, st);
  const rm = ROLE_META[role];
  const loadTxt = def.type === 'curse' ? 'HINDR' : st.load > 0 ? `+${st.load}%` : `${st.load}%`;
  const powTxt = st.strengthKnown ? `★${st.base}` : '★?';
  const statTxt = def.type === 'curse'
    ? def.shortStat
    : (st.adaptType && ADAPT_META[st.adaptType]
      ? `${powTxt} ${ADAPT_META[st.adaptType].stamp}`
      : `${powTxt}${st.comboBonus ? ` · +${st.comboBonus.toFixed(2).replace(/0$/, '').replace('.', ',')}×` : st.isHabit ? ' · 🔄 VENJA' : st.draw ? ' · +1 spil' : ''}`);
  const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
  const domCls = (def.type !== 'curse' && dom) ? dom.cls : '';
  const domRow = (def.type !== 'curse' && dom)
    ? `<div class="vc-dom-row"><span class="vc-dom-pill ${dom.cls}">${dom.short}</span><span class="vc-tag-mini">${rm.short}</span></div>`
    : '';
  const adaptBadge = (st.adaptType && ADAPT_META[st.adaptType])
    ? `<div class="vc-adapt-stamp px">${ADAPT_META[st.adaptType].stamp}</div>`
    : st.isHabit
    ? `<div class="vc-adapt-stamp px">🔄 VENJA</div>`
    : '';
  const isHeroCore = ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId;
  const gSt = def.isCopmGoal ? getGoalState(def.goalId) : null;
  const need = gSt ? evoNeededForStage(gSt.stage || 1, gSt) : 0;
  const goalRibbon = def.isCopmGoal
    ? `<div class="vc-goal-ribbon px">MARKMIÐ ${['I','II','III'][Math.max(0, (st.stage || 1) - 1)]}${need > 0 ? ` • ${gSt?.xp || 0}/${need}` : ' ★'}</div>`
    : isHeroCore
    ? `<div class="vc-core-ribbon px">${S && S.coreProjectDone ? '★ LOKIÐ' : `★ ${(S && S.coreProjectSteps) || 0}/${ACTIVE_CLIENT.coreProject.maxSteps}`}</div>`
    : '';
  const goalStageCls = def.isCopmGoal ? `goal-s${st.stage || 1}` : '';
  const frameSrc = typeof getCardFrameSrc === 'function' ? getCardFrameSrc(def, st) : 'assets/frames/frame_env.png';
  const d = document.createElement('div');
  d.className = `vcard ${domCls} ${def.type === 'core' ? 'core' : ''} ${goalStageCls} ${def.type === 'curse' ? 'curse' : ''} ${st.adaptType ? 'adapted' : ''} ${extraCls}`;
  d.dataset.uid = inst.uid;
  d.innerHTML = `<div class="vc-art-layer"></div><img class="vc-frame-img" src="${frameSrc}" alt="" draggable="false">${goalRibbon}<div class="vc-cost px">${def.type === 'curse' ? '✖' : rm.icon}</div><div class="vc-load px ${st.load <= 0 ? 'cool' : ''}">${loadTxt}</div>${adaptBadge}<div class="vc-box"><div class="vc-name">${st.name}</div>${domRow}<div class="vc-stat">${statTxt}</div></div>`;
  if (typeof renderCardArtInto === 'function') {
    renderCardArtInto(d.querySelector('.vc-art-layer'), def.art);
  } else {
    d.querySelector('.vc-art-layer').innerHTML = '<canvas width="24" height="24"></canvas>';
    drawArt(d.querySelector('.vc-art-layer canvas'), def.art);
  }
  d.onclick = onClick;
  return d;
}

function getDailyChallenge(dayNum) {
  const list = (ACTIVE_CLIENT && ACTIVE_CLIENT.dailyChallenges && ACTIVE_CLIENT.dailyChallenges.length)
    ? ACTIVE_CLIENT.dailyChallenges
    : DEFAULT_DAILY_CHALLENGES;
  const resolved = (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.resolveDailyChallenge === 'function')
    ? ACTIVE_CLIENT.resolveDailyChallenge(dayNum, S, list)
    : null;
  const base = resolved || list.find(c => c.day === dayNum) || list[Math.min(dayNum - 1, list.length - 1)] || DEFAULT_DAILY_CHALLENGES[0];
  const isRelapseOverride = !!(S && S.firstRelapseChallengeDay && S.firstRelapseChallengeDay === dayNum);
  const ch = isRelapseOverride
    ? { ...RELAPSE_DAY_CHALLENGE, day: dayNum, hp: base.hp }
    : { ...base, day: dayNum };
  const advs = (ACTIVE_CLIENT && ACTIVE_CLIENT.advocacyOpts) || [];
  const matchedAdv = advs.find(a =>
    (a.targetChallengeId ? a.targetChallengeId === ch.id : a.targetDay === dayNum)
    && S && (S.advocacyDone || []).includes(a.id)
  );
  if (matchedAdv && !isRelapseOverride) {
    ch.hp = Math.max(100, Math.round(ch.hp * 0.85));
    ch.advocacySoftened = matchedAdv.title;
    if (ch.ruleType === 'halfCool' || ch.ruleType === 'strainUp' || ch.ruleType === 'escalate' || ch.ruleType === 'needCalm' || ch.ruleType === 'noRush') {
      ch.ruleSoftened = true;
      if (ch.ruleType === 'halfCool') {
        ch.rule = 'Málsvörn virk! Ekkert auka upphafsálag, Ró kælir 75% & −4% kæling milli lota.';
      } else if (ch.ruleType === 'escalate') {
        ch.rule = 'Málsvörn virk! Léttari stigmögnun yfir vaktina (+0% → +3% → +6% → +9%).';
      } else {
        ch.rule = `Málsvörn virk! Álag/pressa mildað í dag (${ch.rule})`;
      }
    }
  }
  return ch;
}

function ensureStarterToolsUnlocked() {
  if (!S.unlockedTools) S.unlockedTools = [];
  (ACTIVE_CLIENT.copingTools || []).forEach(t => {
    if (t.starter && !S.unlockedTools.includes(t.id)) S.unlockedTools.unshift(t.id);
  });
}

function getMohoBarInfo(domainKey, val, gain = 0) {
  const v = Math.max(0, Math.min(100, Math.round(val)));
  const cap = getDailyMohostCap(domainKey);
  const effectiveAfter = Math.min(cap, Math.min(100, v + gain));
  const effGain = Math.max(0, effectiveAfter - v);
  const lv = mohoLevel(v);
  const nextLv = mohoLevel(effectiveAfter);
  const willLevelUp = effGain > 0 && nextLv.code !== lv.code;
  const atDailyCap = v >= cap && cap < 100;

  let lo = 0, hi = 32;
  if (v >= 65) { lo = 65; hi = 100; }
  else if (v >= 48) { lo = 48; hi = 65; }
  else if (v >= 32) { lo = 32; hi = 48; }

  const span = hi - lo;
  const pct = Math.min(100, Math.max(0, Math.round(((v - lo) / span) * 100)));
  const projPct = effGain > 0 ? Math.min(100 - pct, Math.max(4, Math.round((effGain / span) * 100))) : 0;
  return { v, lv, nextLv, willLevelUp, pct, projPct, atDailyCap, effGain };
}

function buildDaySummary(outcome, stars = 0) {
  const tv = S.tv2;
  const engNeed = S.day <= 2 ? 2 : 3;
  const engagementMet = tv.flowPlaysToday >= 2 || tv.meaningfulPlaysToday >= engNeed;
  let tier = 1;
  if (outcome === 'zone_win' || outcome === 'win') {
    tier = (tv.evolutionsToday.length > 0 || tv.mohoLevelUpsToday.length >= 2 || stars >= 3) ? 3 : 2;
  } else if (outcome === 'engagement') {
    tier = tv.evolutionsToday.length > 0 ? 2 : 1;
  }

  let expQuote = '';
  if (outcome === 'zone_win' && tv.mismatchCountToday === 0) {
    expQuote = '„Mér leið loksins aftur eins og mér sjálfum í dag — þetta gaf raunverulegan tilgang.“';
  } else if (outcome === 'win' || outcome === 'zone_win') {
    expQuote = tv.mismatchCountToday > 0
      ? '„Við kláruðum daginn svosem, en sumt passaði illa — þetta var svolítið strit.“'
      : '„Stöðugur og góður dagur. Ég fann að þetta er allt að mjakast í rétta átt.“';
  } else if (outcome === 'engagement') {
    expQuote = '„Ég náði ekki að klára allt í dag — en ég sprakk ekki og það var samt gott og gefandi að taka þátt.“';
  } else {
    expQuote = '„Dagurinn var öruggur en svolítið flatur — ég fann ekki alveg taktinn í dag.“';
  }

  // Samningsmiðinn úr Samstarfi (eflingartímanum): metinn einu sinni í lok dagsins
  let contract = null;
  if (tv.contract && Array.isArray(tv.contract.terms)) {
    if (tv.contract.honored === undefined) {
      tv.contract.honored = (tv.maxLoadToday || 0) <= tv.contract.limit;
      if (tv.contract.honored && tv.contract.goalId) {
        const before = (getGoalState(tv.contract.goalId) || {}).stage || 1;
        const r = addGoalEvolutionXp(tv.contract.goalId, 1);
        if (r.evolved) tv.evolutionsToday.push({ goalId: tv.contract.goalId, fromStage: before, toStage: r.newStage });
      }
    }
    contract = {
      honored: tv.contract.honored,
      xp: !!(tv.contract.honored && tv.contract.goalId && getGoalState(tv.contract.goalId)),
      quote: typeof efContractQuote === 'function' ? efContractQuote(tv.contract.honored) : ''
    };
  }

  const summary = {
    day: S.day,
    challengeName: tv.challenge.name,
    outcome,
    tier,
    stars,
    engagementMet,
    flowPlays: tv.flowPlaysToday,
    meaningfulPlays: tv.meaningfulPlaysToday,
    hpLeft: tv.hp,
    maxHp: tv.maxHp,
    mohoStartSnap: { ...tv.mohoStartSnap },
    mohoEndSnap: { ...S.mohost },
    mohoGained: { ...tv.mohoGainedToday },
    mohoLevelUps: [...tv.mohoLevelUpsToday],
    evolutions: [...tv.evolutionsToday],
    evoModalShown: !!tv.v4,   // nýja borðið fagnar þróuninni sjálft, um leið og hún verður
    maxLoadToday: tv.maxLoadToday || 0,
    peakStrainEvent: tv.peakStrainEvent || null,
    curseSeenToday: tv.curseSeenToday || null,
    trustDelta: S.trust - (tv.trustStartToday ?? S.trust),
    plays: (tv.playLog || []).slice(),
    contract,
    expQuote
  };
  S.lastDaySummary = summary;
  if (!S.dayHistory) S.dayHistory = [];
  S.dayHistory.push({
    day: S.day, outcome,
    label: outcome === 'relapse' ? 'Bakslag' : (outcome === 'zone_win' || outcome === 'win') ? 'Framkvæmd' : outcome === 'engagement' ? 'Þátttaka' : 'Stöðnun',
    flowPlays: tv.flowPlaysToday, meaningfulPlays: tv.meaningfulPlaysToday
  });
  return summary;
}
