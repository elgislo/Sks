// ============================================================================
// 13.4 EFLINGARTÍMINN — RÖKFRÆÐIN (atvik dagsins, mat skjólstæðings, áhrif)
// Nýi eflingartíminn (enablement*.js, mechanic_plan.md) notar þetta: openWs()
// opnar hann, og buildIncidentSlipsForToday, pickBest*, scoreWsPath og
// executeAuto* lifa áfram. Gamla útlitið (renderWorkshop, buildSlipElement,
// toggleWsHubProposal, submitWsHubProposals og val-spennan) er í
// _archive/workshop_gamla_utlitid.js.
// ============================================================================
// Inngangur að eflingartímanum (kallað úr dialogue.js og dev_tools.js). Opnar nýja eflingartímann.
function openWs(mode = 'hub') {
  S.wsResult = null;   // niðurstaða áhrifafallanna (executeAuto*); nýi eflingartíminn les hana
  efOpen();
}

function pickBestAdaptCardForClient() {
  const candidates = (S.deck || []).filter(d => CARDS[d.id] && CARDS[d.id].type !== 'curse' && !d.adapted);
  if (!candidates.length) return null;
  // Forgangsröð: 1) virkt COPM-markmiðsspil, 2) Kjarnaverkefni, 3) þyngsta Aðalverkið (mesta hjálpin!)
  const scoreCard = (inst) => {
    const def = CARDS[inst.id];
    const st = getCardStats(inst);
    const role = getCardRole(def, st);
    let sc = 0;
    if (def.isCopmGoal) sc += 40;
    if (ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId) sc += 32;
    if (role === 'work') sc += 20;
    if (st.load > 0) sc += st.load;
    sc += Math.round((st.base || 10) * 0.4);
    return sc;
  };
  return [...candidates].sort((a, b) => scoreCard(b) - scoreCard(a))[0];
}

function pickBestCurseToRemove() {
  const curses = (S.deck || []).filter(d => CARDS[d.id]?.type === 'curse');
  if (!curses.length) return null;
  const prio = { curse_doubt: 5, curse_efi: 4, curse_pushback: 4, curse_pressure: 3, curse_clutter: 1 };
  return [...curses].sort((a, b) => (prio[b.id] || 2) - (prio[a.id] || 2))[0];
}

function isAdvocacyForNextDay(adv, nextCh) {
  if (!adv) return false;
  if (adv.targetChallengeId && nextCh) return nextCh.id === adv.targetChallengeId;
  return adv.targetDay === S.day + 1;
}

// Svörin í advocacyOpts enda á skýringu í sviga, t.d. „(+6% Traust! …)“. Hún er tekin burt
// því nýi eflingartíminn gefur ekki Traust.
function stripRespNote(txt) {
  return String(txt || '').replace(/\s*\([^()]*\)\s*$/, '');
}

function pickBestUsableAdvocacy() {
  // Málsvörn býðst aðeins þegar æfing á við (efmAdvReady í enablement_malsvorn.js): símtalið
  // sem farið er yfir er búið og samtalið sem hún undirbýr er eftir. Valkostir án æfingar
  // (t.d. markdagur 7) bjóðast ekki (ákvörðun notanda 2026-12-20).
  const ready = a => typeof efmAdvReady !== 'function' || efmAdvReady(a);
  const availAdvs = (ACTIVE_CLIENT.advocacyOpts || []).filter(a => a.unlockDay <= S.day && !(S.advocacyDone || []).includes(a.id) && ready(a));
  if (!availAdvs.length) return { availAdvs, usable: null };
  const uos = getUseOfSelfSummary();
  const usableList = availAdvs.filter(a => S.trust >= (uos.bonusTrust ? Math.max(35, a.minTrust - 8) : a.minTrust));
  const nextCh = S.day < S.maxDays ? getDailyChallenge(S.day + 1) : null;
  const exactTomorrow = usableList.find(a => isAdvocacyForNextDay(a, nextCh));
  return { availAdvs, usable: exactTomorrow || usableList[0] || null };
}

function buildIncidentSlipsForToday() {
  const slips = [];
  const sum = S.lastDaySummary || {};
  const peak = sum.peakStrainEvent || null;
  const curseSeen = sum.curseSeenToday || null;

  // 1. Spil-miði (Aðlaga) — notar raunverulegt spil sem olli mestu álagi í dag (eða lykilspil ef ekkert)
  const peakInst = peak ? (S.deck || []).find(d => d.uid === peak.uid && !d.adapted && CARDS[d.id]?.type !== 'curse') : null;
  const adaptInst = peakInst || pickBestAdaptCardForClient();
  if (adaptInst && CARDS[adaptInst.id]) {
    const def = CARDS[adaptInst.id];
    const st = getCardStats(adaptInst);
    const hasPeak = !!peakInst && peak.strainAfter >= 50;
    slips.push({
      key: 'adapt',
      clock: hasPeak ? `KL. ${peak.clock}` : 'KL. 12:15',
      tag: hasPeak ? `${peak.strainAfter}% ÁLAG` : 'LYKILVERK',
      tagCls: (hasPeak && peak.strainAfter >= 80) ? 'hot' : 'amber',
      art: def.art,
      title: st.name,
      line: hasPeak
        ? `Álagið fór upp í ${peak.strainAfter}% við þetta verkefni í dag.`
        : 'Þetta verkefni tók mikla orku á vinnuborðinu í dag.',
      cmopLabel: 'AÐLAGA',
      stake: 'Lækkar álag / bætir spil varanlega',
      targetUid: adaptInst.uid
    });
  }

  // 2. Hindrunar-miði (Fræða & Þjálfa) — birtist AÐEINS ef hindrun er í stokknum!
  const seenCurseInst = curseSeen ? (S.deck || []).find(d => d.id === curseSeen.id && CARDS[d.id]?.type === 'curse') : null;
  const curseInst = seenCurseInst || pickBestCurseToRemove();
  if (curseInst && CARDS[curseInst.id]) {
    const cDef = CARDS[curseInst.id];
    const hitToday = !!seenCurseInst && curseSeen.count > 0;
    slips.push({
      key: 'coach',
      clock: hitToday ? `KL. ${curseSeen.clock}` : 'KL. 16:00',
      tag: 'HINDRUN',
      tagCls: 'rose',
      art: cDef.art || 'curse',
      title: cDef.name,
      line: hitToday
        ? (curseSeen.count >= 2 ? `Stíflaði höndina ${curseSeen.count} sinnum í dag.` : 'Stíflaði höndina í miðri lotu í dag.')
        : 'Sitja enn eftir í stokknum og trufla taktinn.',
      cmopLabel: 'FRÆÐA & ÞJÁLFA',
      stake: 'Eyðir hindrun varanlega úr stokk',
      targetUid: curseInst.uid
    });
  }

  // 3. Málsvörn (ef tiltæk & ókláruð) — annars Samstarf (alltaf 2–3 hreinir miðar, engir óvirkir kassar!)
  const { availAdvs, usable: usableAdv } = pickBestUsableAdvocacy();
  if (availAdvs.length > 0) {
    const adv = usableAdv || availAdvs[0];
    slips.push({
      key: 'advocate',
      clock: 'KL. 19:30',
      tag: 'PRESSA',
      tagCls: 'sky',
      art: null,
      dossierCode: 'MÁL',
      title: adv.title,
      line: usableAdv
        ? 'Ytri pressa og umhverfið í kring þrengja að — má taka upp með málsvörn.'
        : 'Ytri pressa liggur í loftinu (krefst meira Trausts áður en hann samþykkir).',
      cmopLabel: 'MÁLSVÖRN',
      stake: usableAdv ? 'Dregur úr ytri pressu + Traust' : 'Krefst meira Trausts',
      advId: adv.id
    });
  }

  // 4. Samstarf — alltaf til taks ef færri en 3 miðar (S1: Skýr morgunáætlun í 2 lotur!)
  if (slips.length < 3) slips.push(buildCollabSlipForToday());

  return slips.slice(0, 3);
}

// Samstarfs-miðinn (morgundagurinn). Alltaf til; nýi eflingartíminn notar hann alltaf.
function buildCollabSlipForToday() {
  const sum = S.lastDaySummary || {};
  return {
    key: 'collab',
    clock: 'KL. 20:30',
    tag: 'MORGUNÁÆTLUN',
    tagCls: 'green',
    art: null,
    dossierCode: 'PLAN',
    title: 'Takturinn & næsta skref',
    line: (sum.maxLoadToday >= 80)
      ? 'Dagurinn var þungur — skipuleggjum fyrstu 2 loturnar á morgun saman.'
      : 'Setjum skýra morgunáætlun saman fyrir fyrstu 2 loturnar á morgun.',
    cmopLabel: 'SAMSTARF',
    stake: '+1 spil í 2 lotur + markmiðsspil í 1. hönd'
  };
}

// Allt sem skjólstæðingurinn byggir mat sitt á (dagurinn, hindranir, Traust, morgundagurinn)
function buildWsPathContext() {
  const slips = buildIncidentSlipsForToday();
  const curses = (S.deck || []).filter(d => CARDS[d.id]?.type === 'curse');
  const { availAdvs, usable: usableAdv } = pickBestUsableAdvocacy();
  const adaptSlip = slips.find(s => s.key === 'adapt');
  const adaptCard = (adaptSlip && (S.deck || []).find(d => d.uid === adaptSlip.targetUid && !d.adapted)) || pickBestAdaptCardForClient();
  const coachSlip = slips.find(s => s.key === 'coach');
  const coachCurse = (coachSlip && (S.deck || []).find(d => d.uid === coachSlip.targetUid)) || pickBestCurseToRemove();
  const nextCh = S.day < S.maxDays ? getDailyChallenge(S.day + 1) : null;
  const sum = S.lastDaySummary || {};
  return {
    slips, curses, availAdvs, usableAdv, adaptCard, coachCurse, nextCh,
    peak: sum.peakStrainEvent || null,
    curseSeen: sum.curseSeenToday || null,
    maxLoad: sum.maxLoadToday || 0
  };
}

// Hve mikið leið (p) liggur á skjólstæðingnum í dag. Hærra = mikilvægara fyrir hann.
// Nýi eflingartíminn notar þetta þegar spilarinn spilar Hlusta (mechanic_plan.md 1.5).
function scoreWsPath(p, ctx) {
  const { curses, availAdvs, usableAdv, adaptCard, nextCh, peak, curseSeen, maxLoad } = ctx;
  let sc = 10;
  if (p === 'advocate') {
    if (!availAdvs.length) return -99;
    if (!usableAdv) return -10;
    sc += 16; // Málsvörn er sérstakt stórmál — fær sterkan forgang þegar traust nægir!
    if (nextCh && isAdvocacyForNextDay(usableAdv, nextCh)) sc += 10; // Pressa strax á morgun!
    if (S.trust >= usableAdv.minTrust + 12) sc += 5; // Sterkt traust -> tilbúinn að stíga fram
    if (S.day >= usableAdv.unlockDay + 1) sc += 3; // Búið að liggja í loftinu 1+ dag
  } else if (p === 'coach') {
    if (!curses.length) return -99;
    const hasHeavyCurse = curses.some(c => c.id === 'curse_efi' || c.id === 'curse_pushback' || c.id === 'curse_doubt');
    if (curseSeen && curseSeen.count >= 2) sc += 16;
    else if (curseSeen && curseSeen.count === 1) sc += 12;
    else sc += (curses.length >= 3 ? 13 : 9);
    if (hasHeavyCurse) sc += 2;
  } else if (p === 'adapt') {
    if (!adaptCard) return -99;
    sc += (maxLoad >= 85 ? 16 : maxLoad >= 65 ? 12 : 9);
    if (peak && peak.strainAfter >= 80) sc += 3;
  } else if (p === 'collab') {
    sc += 11;
    if (maxLoad >= 85) sc += 4;
    if (S.trust < 55) sc += 4;
  }
  return sc;
}

// 1. AÐLAGA (sjálfvirk framkvæmd + stimpill á atvikamiða + spila-popp!)
// Áhrifaföllin. `level` = árangursstig nýja eflingartímans (1–3); 1 stig = sama og gamli
// eflingartíminn. Þau gefa EKKI Traust (mechanic_plan.md 1.3).
// Aðlaga (Krufning, 1.7): opts.tool = aðlögunartólið sem var valið ('env' | 'occ' | 'person'),
// opts.note = merkið sem sést á spilinu (3 stig). 2 stig: aukalega −EF_ADAPT_BONUS% álag.
function defaultAdaptTool(inst, nextCh) {
  if (nextCh && nextCh.cmopLens && ADAPT_META[nextCh.cmopLens]) return nextCh.cmopLens;
  return getCardStats(inst).load >= 18 ? 'env' : 'occ';
}

function executeAutoAdapt(inst, nextCh, rejectedAdvForTrust = false, slip = null, level = 1, opts = {}) {
  const def = CARDS[inst.id];
  const beforeSt = getCardStats(inst);
  const stampKey = (opts.tool && ADAPT_META[opts.tool]) ? opts.tool : defaultAdaptTool(inst, nextCh);

  inst.adapted = true;
  inst.adaptType = stampKey;
  const bonus = level >= 2 ? (typeof EF_ADAPT_BONUS !== 'undefined' ? EF_ADAPT_BONUS : 3) : 0;
  if (bonus) inst.adaptBonus = bonus;
  if (level >= 3 && opts.note) inst.adaptNote = String(opts.note);
  const afterSt = getCardStats(inst);
  const meta = ADAPT_META[stampKey];

  const mohoDomain = stampKey === 'env' ? 'env' : stampKey === 'occ' ? 'proc' : 'mot';
  applyMohostGain(mohoDomain, 3);

  let evoNote = '';
  if (def.isCopmGoal) {
    const r = addGoalEvolutionXp(def.goalId, 1);
    evoNote = r.evolved ? ' • Markmiðsspil þróaðist!' : ' • +1 í framvindu markmiðs';
  }
  if (!S.adaptLog) S.adaptLog = [];
  S.adaptLog.push(`${afterSt.name} (${meta.stamp})`);

  const trustLead = rejectedAdvForTrust ? 'Ég treysti mér ekki í málsvörn ennþá — en þ' : 'Þ';
  const clientQuote = `„${trustLead}etta atvik með <strong>${afterSt.name}</strong> sat mest í mér í dag. Ef við aðlögum það með <strong>${meta.name}</strong> fer ég mun öruggari af stað næst.“`;
  const domName = DOM_META[mohoDomain]?.short || '';

  S.wsResult = {
    mode: 'adapt',
    tone: 'teal',
    stampText: '✓ AÐLAGAÐ',
    pathLabel: 'Aðlaga',
    slip: slip || { clock: 'KL. 12:15', tag: 'LYKILVERK', tagCls: 'amber', art: def.art, title: afterSt.name, line: meta.desc, cmopLabel: 'AÐLAGA' },
    title: `${afterSt.name} (${meta.name})`,
    changeDesc: `<strong>Hvað breyttist:</strong> ${afterSt.name} fékk aðlögun (${meta.desc})${bonus ? ` • aukalega −${bonus}% álag og +2 kraftur` : ''} • +3 ${domName}${evoNote}${inst.adaptNote && level >= 3 ? ` • Merki á spilinu: „${inst.adaptNote}“` : ''}.`,
    clientQuote,
    cardUid: inst.uid,
    oldBase: beforeSt.base,
    oldLoad: beforeSt.load,
    newBase: afterSt.base,
    newLoad: afterSt.load,
    strengthKnown: afterSt.strengthKnown,
    animPlayed: false
  };
  SFX.win();
}

// 2. MÁLSVÖRN. level 2+: aukalega +2 Samskipti; level 3 (talpunktarnir) í enablement_malsvorn.js.
function executeAutoAdvocacy(adv, nextCh, slip = null, level = 1) {
  if (!S.advocacyDone) S.advocacyDone = [];
  if (!S.advocacyDone.includes(adv.id)) S.advocacyDone.push(adv.id);
  const boostNotes = [];
  if (adv.mohoBoost) {
    Object.entries(adv.mohoBoost).forEach(([k, v]) => {
      applyMohostGain(k, v);
      if (DOM_META[k]) boostNotes.push(`+${v} ${DOM_META[k].short}`);
    });
  }
  // Æfingin (1.10), 2 stig: aukalega +2 Samskipti
  if (level >= 2) {
    const extra = typeof EF_ADV_COMM !== 'undefined' ? EF_ADV_COMM : 2;
    applyMohostGain('comm', extra);
    if (DOM_META.comm) boostNotes.push(`+${extra} ${DOM_META.comm.short} (æfingin)`);
  }
  if (!S.advocacyLog) S.advocacyLog = [];
  S.advocacyLog.push(adv.title);

  const clientQuote = stripRespNote(adv.acceptResp);
  S.wsResult = {
    mode: 'advocate',
    tone: 'sky',
    stampText: '✓ MÁLSVÖRN',
    pathLabel: 'Málsvörn',
    slip: slip || { clock: 'KL. 19:30', tag: 'PRESSA', tagCls: 'sky', dossierCode: 'MÁL', title: adv.title, line: adv.sub, cmopLabel: 'MÁLSVÖRN' },
    title: adv.title,
    advSub: adv.sub,
    advBoostLine: boostNotes.join(' • '),
    changeDesc: `<strong>Hvað breyttist:</strong> ${adv.title}${boostNotes.length ? ` • ${boostNotes.join(', ')}` : ''}.`,
    clientQuote,
    animPlayed: false
  };
  SFX.win();
}

// 3. FRÆÐA & ÞJÁLFA (losar hindrun + stimpill á atvikamiða!)
// Hindrunin talar (1.8): 2 stig = aukalega +2 Hvatning; 3 stig = hindrunin snýst við í
// jákvæða spilið sem `turnInto` í generic_cards.js vísar á.
function executeAutoCoaching(cInst, nextCh, rejectedAdvForTrust = false, slip = null, level = 1) {
  const cDef = CARDS[cInst.id];
  S.deck = S.deck.filter(d => d.uid !== cInst.uid);
  applyMohostGain('vol', level >= 2 ? 5 : 3);
  const turnDef = level >= 3 && cDef.turnInto ? CARDS[cDef.turnInto] : null;
  if (turnDef) S.deck.push({ uid: `turn_${cInst.uid}`, id: turnDef.id, adapted: false });
  if (!S.coachLog) S.coachLog = [];
  S.coachLog.push(cDef.name);

  const trustLead = rejectedAdvForTrust ? 'Ég treysti mér ekki í málsvörn ennþá — en þ' : 'Þ';
  const clientQuote = `„${trustLead}að léttir ótrúlega mikið að taka <strong>${cDef.name}</strong> fyrir — þegar við ræðum þetta hreint út stjórnar þetta mér ekki lengur.“`;

  S.wsResult = {
    mode: 'coach',
    tone: 'rose',
    stampText: '✓ UNNIÐ BURT',
    pathLabel: 'Fræða & Þjálfa',
    slip: slip || { clock: 'KL. 16:00', tag: 'HINDRUN', tagCls: 'rose', art: cDef.art || 'curse', title: cDef.name, line: 'Fjarlægt úr stokknum.', cmopLabel: 'FRÆÐA & ÞJÁLFA' },
    title: turnDef ? `Hindrunin snerist við: ${cDef.name} → ${turnDef.name}` : `Hindrun unnin burt: ${cDef.name}`,
    changeDesc: turnDef
      ? `<strong>Hvað breyttist:</strong> Hindrunarspilið <strong>${cDef.name}</strong> varð að <strong>${turnDef.name}</strong> í stokknum • +5 Hvatning.`
      : `<strong>Hvað breyttist:</strong> Hindrunarspilið <strong>${cDef.name}</strong> var fjarlægt úr stokknum • +${level >= 2 ? 5 : 3} Hvatning.`,
    clientQuote,
    removedCardId: cInst.id,
    animPlayed: false
  };
  SFX.win();
}

// 4. SAMSTARF — S1: SKÝR MORGUNÁÆTLUN (2 lotur með +1 auka spili + COPM markmið í 1. hönd!)
// level 2+: auk þess lægra upphafsálag á morgun. level 3 (samningsmiðinn) bætist við í enablement_games.js.
function executeAutoCollaborate(nextCh, rejectedAdvForTrust = false, slip = null, level = 1) {
  if (!S.enablementNextDay) S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
  S.enablementNextDay.bonusHandRounds = Math.max(S.enablementNextDay.bonusHandRounds || 0, 2);
  S.enablementNextDay.guaranteeCopmGoal = true;
  const loadCut = level >= 2 ? (typeof EF_COLLAB_LOAD_CUT !== 'undefined' ? EF_COLLAB_LOAD_CUT : 6) : 0;
  if (loadCut) S.enablementNextDay.loadReduction = Math.max(S.enablementNextDay.loadReduction || 0, loadCut);
  const g0 = (S.copmActiveGoals || [])[0];
  let evoNote = '';
  if (g0) {
    const r = addGoalEvolutionXp(g0.id, 1);
    evoNote = r.evolved ? ' • Markmiðsspil þróaðist!' : ' • +1 í framvindu markmiðs';
  }
  const goalName = (g0 && (CARDS[`goal_${g0.id}`]?.name || CARDS[g0.id]?.name || g0.name)) || 'COPM-markmiðsspilið';
  const trustLead = rejectedAdvForTrust ? 'Ég treysti mér ekki í málsvörn ennþá, svo ég vel frekar þetta: ' : '';
  const clientQuote = `„${trustLead}Það róar mig rosalega að setja niður skýra morgunáætlun saman — þá byrja ég næsta dag með yfirsýn og kem <strong>${goalName}</strong> strax í gang.“`;

  S.wsResult = {
    mode: 'collab',
    tone: 'green',
    stampText: '✓ MORGUNÁÆTLUN',
    pathLabel: 'Samstarf',
    slip: slip || { key: 'collab', clock: 'KL. 20:30', tag: 'MORGUNÁÆTLUN', tagCls: 'green', dossierCode: 'PLAN', title: 'Takturinn & næsta skref', line: 'Skýr morgunáætlun fyrir fyrstu 2 loturnar.', cmopLabel: 'SAMSTARF', stake: '+1 spil í 2 lotur + markmiðsspil í 1. hönd' },
    title: 'Skýr morgunáætlun (2 lotur)',
    goalName,
    changeDesc: `<strong>Hvað breyttist:</strong> Fyrstu <strong>2 loturnar</strong> á morgun fá <strong>+1 auka spil á hendi</strong> + <strong>${goalName}</strong> kemur örugglega í 1. hönd${evoNote}${loadCut ? ` • −${loadCut}% upphafsálag á morgun` : ''}.`,
    clientQuote,
    animPlayed: false
  };
  SFX.win();
}

function afterWorkshopDone() { startNextDay(); }

