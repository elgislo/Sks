// ============================================================================
// SPILABORÐIÐ (CARD TABLE — FLÆÐI, LOTUR, FORSKOÐUN & SPILA SPIL)
// Einangrað svo auðvelt sé að breyta eða prófa nýtt spilaborð (t.d. table_v2.js)
// ============================================================================

function getFlowInfo(streak) {
  if (streak >= 4) return { mult: 3.5, lbl: '🌟 ×3.5 MEISTARAFLÆÐI!', tier: 3 };
  if (streak === 3) return { mult: 3.0, lbl: '⚡🔥 ×3.0 OFURFLÆÐI!', tier: 3 };
  if (streak === 2) return { mult: 2.5, lbl: '🔥🔥 ×2.5 DJÚPT FLÆÐI!', tier: 2 };
  return { mult: 2.0, lbl: '🔥 ×2.0 FLÆÐI!', tier: 1 };
}

// 8. PREVIEW CALCULATOR (hides mismatch until tested once; strong mismatch penalty when known or played!)
function previewCard(inst) {
  const def = CARDS[inst.id];
  const st = getCardStats(inst);
  const mismatch = isCardMismatch(def);
  const mismatchKnown = mismatch && (S.testedMismatches || []).includes(inst.id);
  const cost = st.cost;
  let loadDelta = st.load;
  if (def.isCore && S.midweekCoreBonus && loadDelta > 0) loadDelta = Math.max(4, loadDelta - 6);
  if (mismatchKnown) loadDelta += 15;
  const nextLoad = Math.max(0, S.load + loadDelta);
  const willRelapse = nextLoad >= 100;
  const inZone = !willRelapse && nextLoad >= 55 && nextLoad <= 85;
  let base = st.base, mult = 1.0;
  if (mismatchKnown) base = Math.max(3, Math.round(base * 0.45));
  const triggers = [];
  const tRi = S.traits.find(j => j.id === 'ri');
  const matchesRI = (def.group === 'riasec' && ACTIVE_CLIENT.trueRiasec.includes(def.catKey)) || ((def.isCore || def.isCopmGoal) && (def.tag.includes('R') || def.tag.includes('I')));
  if (tRi.revealed && !tRi.locked && matchesRI) { base += 15; triggers.push({ id:'ri', label:'+15 R/I' }); }
  const tE = S.traits.find(j => j.id === 'e_low');
  if (tE.revealed && !tE.locked && st.solo && !mismatch) { base += 10; triggers.push({ id:'e_low', label:'+10 E:Lágt' }); }
  const tC = S.traits.find(j => j.id === 'c_high');
  if (S.prepBuff && !st.setsPrep && tC.revealed && !tC.locked) { mult = +(mult * 1.5).toFixed(1); triggers.push({ id:'c_high', label:'×1.5 Skipulag' }); }
  let nextFlowInfo = null;
  if (inZone && !mismatchKnown) {
    nextFlowInfo = getFlowInfo((S.flowStreak || 0) + 1);
    mult = +(mult * nextFlowInfo.mult).toFixed(1);
    triggers.push({ id:'zone', label: nextFlowInfo.lbl });
  }
  if (st.adaptType && S.oceanRev.O) { base += 4; triggers.push({ id:'o_mid', label:'+4 O:Mið (Aðl.)' }); }
  if (def.domain && riaf(S.mohost[def.domain]) === 'F' && !mismatchKnown) { base += 12; triggers.push({ id:'mohost', label:'+12 MOHO Eflandi' }); }
  const thr = currentThreat();
  const defusesThreat = !S.threatDefused && st.counters === thr.id;
  return { cost, loadDelta, nextLoad, willRelapse, inZone, nextFlowInfo, base, mult, total: willRelapse ? 0 : Math.round(base * mult), triggers, defusesThreat, mismatch, mismatchKnown, domain: def.domain || null, st };
}


// ============================================================================
// 12. CARD TABLE
// ============================================================================
function startTable() {
  if (S.deck.length === 0) syncDeckFromDiagnosis();
  S.phase = 'table'; S.score = 0;
  const targets = [105, 125, 140, 155, 170, 185, 200];
  S.target = targets[Math.min(S.day - 1, targets.length - 1)];
  S.load = 20; S.turn = 1; S.energy = S.maxEnergy; S.prepBuff = false; S.threatDefused = false;
  S.hitZoneCount = 0; S.flowStreak = 0; S.selUid = null; S.busy = false;
  S.usedToolsToday = []; S.tblBubble = null; S.lastPlayReceipt = '';
  S.drawPile = [...S.deck].sort(() => Math.random() - 0.5); S.discard = []; S.hand = [];
  drawCards(4);
  document.getElementById('eq-b').textContent = '0'; document.getElementById('eq-m').textContent = '1.0'; document.getElementById('eq-t').textContent = '0';
  document.getElementById('eq-cap').textContent = 'Smelltu á spil til að sjá strax á mælinum hvað það gerir!';
  render();
}
function drawCards(n) {
  let cursesInHand = S.hand.filter(h => CARDS[h.id].type === 'curse').length;
  for (let i = 0; i < n; i++) {
    if (S.hand.length >= 5) break;
    if (S.drawPile.length === 0) {
      if (S.discard.length === 0) break;
      S.drawPile = [...S.discard].sort(() => Math.random() - 0.5); S.discard = [];
    }
    let card = S.drawPile.pop();
    if (CARDS[card.id].type === 'curse' && cursesInHand >= 1) {
      const nonCurseIdx = S.drawPile.findIndex(x => CARDS[x.id].type !== 'curse');
      if (nonCurseIdx >= 0) {
        S.drawPile.unshift(card);
        card = S.drawPile.splice(nonCurseIdx + 1, 1)[0];
      }
    }
    if (CARDS[card.id].type === 'curse') cursesInHand++;
    S.hand.push(card);
  }
}

function getCardStats(inst) {
  const def = CARDS[inst.id];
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

  if (at === 'time') { cost = Math.max(0, cost - 1); base += 4; }
  else if (at === 'env') { if (load > 0) load = Math.max(4, load - 12); else load -= 4; base += 6; }
  else if (at === 'soc') { base += 12; if (ACTIVE_CLIENT.trueOcean.E === 'Lágt') load += 6; }
  return { name, cost, load, base, shortStat, desc, counters, draw, setsPrep, solo, adaptType: at, stage, coreStep };
}

function makeCardEl(inst, onClick, extraCls = '') {
  const def = CARDS[inst.id], st = getCardStats(inst);
  const loadTxt = def.type === 'curse' ? 'HINDR' : st.load > 0 ? `🔥+${st.load}%` : `❄️${st.load}%`;
  const statTxt = def.type === 'curse' ? def.shortStat : (st.adaptType ? `★${st.base} ${ADAPT_META[st.adaptType].stamp}` : st.shortStat);
  const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
  const domCls = (def.type !== 'curse' && dom) ? dom.cls : '';
  const domRow = (def.type !== 'curse' && dom)
    ? `<div class="vc-dom-row"><span class="vc-dom-pill ${dom.cls}">${dom.icon} ${dom.short}</span><span class="vc-tag-mini">${def.tag}</span></div>`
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
  d.innerHTML = `${goalRibbon}<div class="vc-cost px">${def.type === 'curse' ? '✖' : st.cost}</div><div class="vc-load px ${st.load <= 0 ? 'cool' : ''}">${loadTxt}</div>${adaptBadge}<div class="vc-art"><canvas width="24" height="24"></canvas></div><div class="vc-name">${st.name}</div>${domRow}<div class="vc-stat">${statTxt}</div>`;
  drawArt(d.querySelector('canvas'), def.art); d.onclick = onClick; return d;
}

function renderTable() {
  const sel = S.hand.find(h => h.uid === S.selUid);
  const pv = sel && CARDS[sel.id].type !== 'curse' ? previewCard(sel) : null;
  renderTraits('tbl-traits', pv ? pv.triggers.map(t => t.id) : []);
  drawClientPortrait(document.getElementById('tbl-port'), S.mood, false);

  const mGrad = mohostGradCheck();
  document.getElementById('mohost-avg-lbl').textContent = mGrad.label;
  document.getElementById('mohost-avg-lbl').style.color = mGrad.ok ? '#22c55e' : 'var(--accent)';
  const boostDom = (pv && !pv.mismatchKnown && !pv.willRelapse) ? pv.domain : null;
  document.getElementById('riaf-strip').innerHTML = ['vol','pat','mot','env'].map(k => {
    const dm = DOM_META[k], val = Math.round(S.mohost[k]), lv = mohoLevel(val);
    const isBoost = boostDom === k;
    return `<div id="riaf-pill-${k}" onclick="openHelp('${k}')" class="riaf-pill ${dm.cls} riaf-${lv.code} ${isBoost ? 'will-boost' : ''}" title="${dm.full}: ${lv.label} (${val}%) — smelltu fyrir skýringu"><span>${dm.icon} ${dm.short}${isBoost ? ' ↑' : ''}</span><strong class="px" style="font-size:10.5px;">${lv.short}</strong></div>`;
  }).join('');

  const inZone = S.load >= 55 && S.load <= 85, danger = S.load > 85;
  document.getElementById('jrc-box').className = `jrc-box ${inZone ? 'in-zone' : danger ? 'danger' : ''}`;
  const fill = document.getElementById('jrc-fill'); fill.style.width = `${Math.min(100, S.load)}%`; fill.style.background = danger ? '#e11d48' : inZone ? '#22c55e' : '#38bdf8';

  const pvEl = document.getElementById('jrc-preview'), st = document.getElementById('jrc-status');
  if (pv && !S.busy) {
    const start = Math.min(S.load, Math.min(100, pv.nextLoad)), end = Math.max(S.load, Math.min(100, pv.nextLoad));
    pvEl.style.left = `${start}%`; pvEl.style.width = `${Math.max(2, end - start)}%`;
    pvEl.style.background = pv.willRelapse ? '#fb7185' : pv.inZone ? '#4ade80' : pv.loadDelta < 0 ? '#5eead4' : '#facc15';
    pvEl.classList.remove('hidden');
    st.textContent = `${S.load}% → ${pv.nextLoad}% ${pv.willRelapse ? '💥 BAKSLAG!' : pv.inZone ? '🔥 ×2 ZONE!' : ''}`;
    st.style.color = pv.willRelapse ? '#fb7185' : pv.inZone ? '#22c55e' : 'var(--accent)';
  } else {
    pvEl.classList.add('hidden');
    st.textContent = danger ? `${S.load}% ⚠️ HÆTTA!` : inZone ? `${S.load}% 🔥 ×2.0 FLÆÐI!` : `${S.load}% (Of rólegt)`;
    st.style.color = danger ? '#fb7185' : inZone ? '#22c55e' : 'var(--muted)';
  }

  document.getElementById('goal-txt').textContent = `${S.score} / ${S.target}`;
  const ttEl = document.getElementById('tbl-trust');
  if (ttEl) { ttEl.textContent = `🤝 ${S.trust}%`; ttEl.style.color = S.trust < 35 ? '#fb7185' : S.trust < 55 ? '#f59e0b' : '#10b981'; }
  document.getElementById('goal-fill').style.width = `${Math.min(100, Math.round((S.score / S.target) * 100))}%`;
  const bubEl = document.getElementById('tbl-bubble');
  if (bubEl) {
    if (S.tblBubble) {
      bubEl.className = `tbl-bubble ${S.tblBubble.calm ? 'calm' : ''}`;
      bubEl.innerHTML = `<strong>${ACTIVE_CLIENT.name}:</strong> ${S.tblBubble.text}`;
    } else bubEl.className = 'tbl-bubble hidden';
  }
  const toolsBar = document.getElementById('tools-bar');
  if (toolsBar) {
    const ownedTools = (S.unlockedTools || []).map(id => ACTIVE_CLIENT.copingTools.find(t => t.id === id)).filter(Boolean);
    if (ownedTools.length) {
      toolsBar.classList.remove('hidden');
      toolsBar.innerHTML = `<span class="px" style="font-size:11px; color:#2dd4bf;">🧰 BJARGRÁÐ ${ACTIVE_CLIENT.name.toUpperCase()} (0⚡ • 1× Á DAG):</span>` +
        ownedTools.map(t => {
          const used = (S.usedToolsToday || []).includes(t.id);
          return `<button onclick="useCopingTool('${t.id}')" class="tool-btn" ${used || S.busy ? 'disabled' : ''} title="${t.desc}">${t.icon} ${t.name} (${t.loadDelta}%${t.defuse ? ' + 🛡️' : ''})${used ? ' ✓' : ''}</button>`;
        }).join('');
    } else toolsBar.classList.add('hidden');
  }
  const thr = currentThreat();
  const tb = document.getElementById('threat-banner');
  tb.className = `threat-banner ${S.threatDefused ? 'neutralized' : (pv && pv.defusesThreat ? 'will-defuse' : '')}`;
  tb.innerHTML = `<span style="font-size:19px;">${S.threatDefused ? '✅' : thr.icon}</span><div><div style="font-weight:800;">${S.threatDefused ? `${thr.title} (Varið!)` : thr.title}</div><div style="font-size:11.5px; opacity:0.9;">${S.threatDefused ? 'Enginn skaði í lok lotu!' : thr.desc}</div></div>`;

  // Live equation preview & Flow Streak glow!
  const eqSt = document.getElementById('eq-stage');
  const eqTag = document.getElementById('eq-streak-tag');
  if (!S.busy) {
    if (pv) {
      document.getElementById('eq-b').textContent = pv.base;
      document.getElementById('eq-m').textContent = pv.mult.toFixed(1);
      document.getElementById('eq-t').textContent = pv.willRelapse ? '💥' : pv.total;
      if (eqSt) eqSt.className = `eq-stage ${pv.nextFlowInfo ? `flow-${pv.nextFlowInfo.tier}` : ''}`;
    } else {
      const fTier = S.flowStreak >= 3 ? 3 : S.flowStreak === 2 ? 2 : S.flowStreak === 1 ? 1 : 0;
      if (eqSt) eqSt.className = `eq-stage ${fTier ? `flow-${fTier}` : ''}`;
    }
    if (eqTag) {
      if (S.flowStreak > 0) {
        eqTag.textContent = `🔥 Flæðisröð ×${S.flowStreak}`;
        eqTag.classList.remove('hidden');
      } else eqTag.classList.add('hidden');
    }
  }

  let orbs = ''; for (let i = 0; i < S.maxEnergy; i++) orbs += `<div class="orb ${i >= S.energy ? 'spent' : ''}">⚡</div>`;
  document.getElementById('orbs').innerHTML = orbs;
  document.getElementById('turn-txt').textContent = `Lota ${S.turn}/${S.maxTurns}${S.prepBuff ? ' • ×1.5!' : ''}`;
  const restBtn = document.getElementById('btn-rest');
  if (restBtn) restBtn.disabled = S.busy || S.energy < 1 || S.load <= 0;
  document.getElementById('btn-turn').textContent = S.turn >= S.maxTurns ? 'LJÚKA DEGI ▶' : 'NÆSTA LOTA ▶';
  document.getElementById('btn-turn').disabled = S.busy;

  const hf = document.getElementById('hand-fan'); hf.innerHTML = '';
  const n = S.hand.length;
  S.hand.forEach((inst, i) => {
    const def = CARDS[inst.id], cost = getCardStats(inst).cost;
    const isSel = S.selUid === inst.uid, bad = def.type === 'curse' || cost > S.energy;
    const el = makeCardEl(inst, () => tapCard(inst.uid), `${isSel ? 'selected' : ''} ${bad ? 'unplayable' : ''}`);
    const off = i - (n - 1) / 2;
    el.style.transform = `translateY(${off * off * 3}px) rotate(${off * 4.8}deg)`;
    el.style.zIndex = isSel ? 30 : i + 1;
    hf.appendChild(el);
  });

  const dTitle = document.getElementById('dock-title'), dPills = document.getElementById('dock-pills'), dDesc = document.getElementById('dock-desc'), pb = document.getElementById('btn-play');
  pb.className = 'play-btn px';
  if (!sel) {
    dTitle.textContent = S.load < 55 ? '🎯 Ýttu álagi upp í 55–85% (×2.0 FLÆÐI)!' : inZone ? '🔥 Í ×2.0 FLÆÐI! Spilaðu sterku spili eða kældu!' : '⚠️ HÆTTA (>85%): Kældu með Teygju / Hvíld!';
    dPills.innerHTML = '';
    dDesc.innerHTML = S.lastPlayReceipt
      ? `<strong style="color:#5eead4;">${S.lastPlayReceipt}</strong>`
      : 'Smelltu einu sinni á spil til að sjá nákvæmlega hvað hækkar (Dagsmarkmið, MOHO, Álag & varnir) áður en þú spilar.';
    pb.disabled = true; pb.textContent = 'SPILA ▶';
  } else if (CARDS[sel.id].type === 'curse') {
    dTitle.textContent = `🚫 ${CARDS[sel.id].name}`; dPills.innerHTML = `<span class="ppill bad">Óspilanleg hindrun (brenndu með OSA)</span>`;
    dDesc.textContent = CARDS[sel.id].desc; pb.disabled = true; pb.textContent = 'HINDRUN';
  } else {
    const def = CARDS[sel.id], st = pv.st || getCardStats(sel);
    dTitle.textContent = `EF ÞÚ SPILAR: ${st.name} (${pv.cost}⚡)`;
    const pills = [];
    if (!pv.willRelapse) pills.push(`<span class="ppill gold">★ Dagsmarkmið +${pv.total} (${S.score + pv.total}/${S.target})</span>`);
    pills.push(`<span class="ppill ${pv.willRelapse ? 'bad' : pv.inZone ? 'good' : ''}">Álag: ${S.load}% → ${pv.nextLoad}%${pv.willRelapse ? ' 💥' : pv.inZone ? ' 🔥×2!' : ''}</span>`);
    if (pv.domain && DOM_META[pv.domain] && !pv.mismatchKnown && !pv.willRelapse) {
      const domGain = (pv.inZone ? 6 : 4) + (st.adaptType === 'env' && pv.domain === 'env' ? 3 : 0);
      const oldLv = mohoLevel(Math.round(S.mohost[pv.domain]));
      const newLv = mohoLevel(Math.round(Math.min(100, S.mohost[pv.domain] + domGain)));
      const lvlTxt = newLv.code !== oldLv.code ? ` ⬆ ${oldLv.short}→${newLv.short}!` : '';
      pills.push(`<span class="ppill good">${DOM_META[pv.domain].icon} MOHO ${DOM_META[pv.domain].short} +${domGain}${lvlTxt}</span>`);
    }
    if (def.isCopmGoal && !pv.willRelapse) pills.push(`<span class="ppill good">🎯 Æfir COPM Markmið (Stig ${['I','II','III'][Math.max(0, (st.stage || 1) - 1)]})</span>`);
    if (ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId) {
      pills.push(`<span class="ppill gold">${S.coreProjectDone ? '★ Kjarnaverkefni lokið!' : pv.inZone ? `📻 Útvarpið → ${S.coreProjectSteps + 1}/${ACTIVE_CLIENT.coreProject.maxSteps}!` : `📻 Þarf 55–85% Flæði fyrir skref ${S.coreProjectSteps + 1}/3`}</span>`);
    }
    if (pv.mismatchKnown) pills.push(`<span class="ppill bad">⚠️ Passar illa (-6% Traust, +15% álag!)</span>`);
    pv.triggers.forEach(t => { if (t.id !== 'zone') pills.push(`<span class="ppill gold">${t.label}</span>`); });
    if (pv.defusesThreat) pills.push(`<span class="ppill good">🛡️ Ver gegn árás í lok lotu!</span>`);
    if (st.setsPrep) pills.push(`<span class="ppill gold">⚡ Næsta spil fær ×1.5</span>`);
    if (st.draw) pills.push(`<span class="ppill good">🃏 Dregur +${st.draw} spil</span>`);
    dPills.innerHTML = pills.join(''); dDesc.textContent = st.desc;
    const ok = pv.cost <= S.energy && !S.busy; pb.disabled = !ok;
    if (!ok) pb.textContent = 'VANTAR ⚡';
    else if (pv.willRelapse) { pb.classList.add('danger-go'); pb.textContent = '💥 SPRENGIR!'; }
    else pb.textContent = `SPILA (+${pv.total}) ▶`;
  }
}

function tapCard(uid) {
  if (S.busy) return;
  const inst = S.hand.find(h => h.uid === uid); if (!inst) return;
  const def = CARDS[inst.id], cost = getCardStats(inst).cost;
  const pv = def.type !== 'curse' ? previewCard(inst) : null;
  if (S.selUid === uid && def.type !== 'curse' && cost <= S.energy && !pv.willRelapse) { playSelected(); return; }
  S.selUid = S.selUid === uid ? null : uid; SFX.tap(); renderTable();
}

function popTrait(id, txt, cls = '', step = 0) {
  const el = document.getElementById(`tr-tbl-traits-${id}`); if (!el) return;
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  const fl = document.createElement('div'); fl.className = `t-float ${cls}`; fl.textContent = txt; el.appendChild(fl);
  SFX.trait(step); setTimeout(() => fl.remove(), 860);
}
function bump(id, val, mega = false) { const el = document.getElementById(id); if (!el) return; el.textContent = val; el.classList.remove('bump', 'mega'); void el.offsetWidth; el.classList.add(mega ? 'mega' : 'bump'); setTimeout(() => el.classList.remove('bump', 'mega'), 260); }
function popMohost(domainKey, label = '', isLevelUp = false) {
  const el = document.getElementById(`riaf-pill-${domainKey}`); if (!el) return;
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  if (label) {
    const fl = document.createElement('div');
    fl.className = `riaf-float px ${isLevelUp ? 'lvl' : ''}`;
    fl.textContent = label;
    el.appendChild(fl);
    setTimeout(() => fl.remove(), 1080);
  }
  setTimeout(() => el.classList.remove('pop'), 520);
}

function takeQuickRest() {
  if (S.busy || S.energy < 1 || S.load <= 0) return;
  S.energy -= 1;
  S.load = Math.max(0, S.load - 20);
  S.mood = 'thinking';
  S.tblBubble = { text: '„Gott að staldra aðeins við og ná andanum áður en ég held áfram.“', calm: true };
  document.getElementById('eq-cap').innerHTML = `<strong style="color:#2dd4bf;">😮‍💨 Stutt pása (1⚡): -20% álag!</strong>`;
  SFX.zone(); renderTable();
}

function useCopingTool(toolId) {
  if (S.busy) return;
  const tool = ACTIVE_CLIENT.copingTools.find(t => t.id === toolId);
  if (!tool || (S.usedToolsToday || []).includes(toolId)) return;
  S.usedToolsToday.push(toolId);
  S.load = Math.max(0, S.load + tool.loadDelta);
  if (tool.defuse && currentThreat().id === tool.defuse) S.threatDefused = true;
  S.mood = 'thinking';
  S.tblBubble = { text: tool.quote, calm: true };
  document.getElementById('eq-cap').innerHTML = `<strong style="color:#2dd4bf;">${tool.icon} ${tool.name}: ${tool.loadDelta}% álag!</strong>`;
  SFX.zone(); renderTable();
}

async function playSelected() {
  if (S.busy || !S.selUid) return;
  const idx = S.hand.findIndex(h => h.uid === S.selUid); if (idx < 0) return;
  const inst = S.hand[idx], def = CARDS[inst.id], st = getCardStats(inst), cost = st.cost;
  if (def.type === 'curse' || cost > S.energy) return;

  const mismatch = isCardMismatch(def);
  S.busy = true; const wait = ms => new Promise(r => setTimeout(r, ms));
  const el = document.querySelector(`.vcard[data-uid="${inst.uid}"]`); if (el) el.classList.add('flying');
  SFX.slam(); S.energy -= cost; await wait(250);
  S.hand.splice(idx, 1); S.discard.push(inst); S.selUid = null;
  let loadAdd = st.load;
  if (def.isCore && S.midweekCoreBonus && loadAdd > 0) loadAdd = Math.max(4, loadAdd - 6);
  if (mismatch) {
    loadAdd += 15;
    if (!S.testedMismatches.includes(inst.id)) S.testedMismatches.push(inst.id);
    S.trust = Math.max(0, S.trust - 6);
    S.mohost.vol = Math.max(10, S.mohost.vol - 2);
    S.tblBubble = { text: getComplaintForCard(def), calm: false };
    SFX.crash();
  } else {
    S.tblBubble = null;
  }
  S.load = Math.max(0, S.load + loadAdd);

  if (S.load >= 100) {
    S.load = 100; S.flowStreak = 0; S.relapses++; S.trust = Math.max(0, S.trust - 22); S.mood = 'anxious'; S.lastOutcome = 'relapse';
    S.deck.push({ uid:`trauma_${Date.now()}`, id:'curse_doubt', adapted:false });
    const tr = S.traits.find(j => !j.locked); if (tr) tr.locked = true;
    SFX.crash();
    const felt = document.getElementById('scr-tbl'); felt.classList.add('shake', 'relapse-flash');
    document.getElementById('eq-cap').innerHTML = `<strong style="color:#fb7185;">💥 100% OFÁLAG — BAKSLAG (-22% Traust)!</strong>`;
    renderTable(); await wait(1050);
    felt.classList.remove('shake', 'relapse-flash'); S.busy = false;
    handleRelapseTransition(); return;
  }

  const thr = currentThreat();
  if (st.counters === thr.id && !S.threatDefused) { S.threatDefused = true; SFX.zone(); }

  let base = st.base, mult = 1.0, step = 0;
  if (mismatch) base = Math.max(3, Math.round(base * 0.45));
  bump('eq-b', base); bump('eq-m', mult.toFixed(1));
  document.getElementById('eq-cap').innerHTML = mismatch
    ? `<strong style="color:#fb7185;">⚠️ ${st.name} hentaði ${ACTIVE_CLIENT.name} illa (+15% álag, -6% Traust)!</strong>`
    : `${st.name} spilað út!`;
  renderTable(); await wait(210);

  const tRi = S.traits.find(j => j.id === 'ri');
  const matchesRI = (def.group === 'riasec' && ACTIVE_CLIENT.trueRiasec.includes(def.catKey)) || ((def.isCore || def.isCopmGoal) && (def.tag.includes('R') || def.tag.includes('I')));
  if (tRi.revealed && !tRi.locked && matchesRI) { base += 15; popTrait('ri', '+15 R/I!', '', step++); bump('eq-b', base); await wait(260); }
  const tE = S.traits.find(j => j.id === 'e_low');
  if (tE.revealed && !tE.locked && st.solo && !mismatch) { base += 10; popTrait('e_low', '+10 E:LÁGT!', 'zone', step++); bump('eq-b', base); await wait(260); }
  const tC = S.traits.find(j => j.id === 'c_high');
  if (S.prepBuff && !st.setsPrep && tC.revealed && !tC.locked) { mult = +(mult * 1.5).toFixed(1); S.prepBuff = false; popTrait('c_high', '×1.5 FLÆÐI!', 'mult', step++); bump('eq-m', mult.toFixed(1), true); await wait(280); }
  if (st.setsPrep && tC.revealed && !tC.locked) { S.prepBuff = true; popTrait('c_high', 'NÆSTA ×1.5!', 'mult', step++); await wait(220); }

  const eqSt = document.getElementById('eq-stage');
  if (S.load >= 55 && S.load <= 85 && !mismatch) {
    S.flowStreak = (S.flowStreak || 0) + 1;
    const fInfo = getFlowInfo(S.flowStreak);
    mult = +(mult * fInfo.mult).toFixed(1);
    S.hitZoneCount++;
    if (eqSt) eqSt.className = `eq-stage flow-${fInfo.tier}`;
    SFX.zone();
    if (S.flowStreak >= 2) tone(523 + S.flowStreak * 130, 0.16, 'triangle', 0.09, 0.08);
    bump('eq-m', mult.toFixed(1), S.flowStreak >= 2);
    document.getElementById('eq-cap').innerHTML = `<strong style="color:${S.flowStreak >= 3 ? '#fb7185' : S.flowStreak === 2 ? '#f59e0b' : '#22c55e'};">${fInfo.lbl}</strong>`;
    await wait(320);
  } else {
    S.flowStreak = 0;
    if (eqSt) eqSt.className = 'eq-stage';
  }
  if (st.adaptType && S.oceanRev.O) { base += 4; bump('eq-b', base); await wait(150); }
  if (def.domain && riaf(S.mohost[def.domain]) === 'F' && !mismatch) { base += 12; bump('eq-b', base); await wait(180); }

  const tot = Math.round(base * mult); bump('eq-t', `+${tot}`, mult >= 2.5); S.score += tot;
  const felt = document.getElementById('scr-tbl'); felt.classList.remove('shake'); void felt.offsetWidth; felt.classList.add('shake');
  SFX.trait(Math.min(4, S.flowStreak + 2));

  const receiptParts = [`★ +${tot} í Dagsmarkmið`];
  if (def.domain && !mismatch) {
    const domGain = (S.load >= 55 && S.load <= 85 ? 6 : 4) + (st.adaptType === 'env' && def.domain === 'env' ? 3 : 0);
    const oldLv = mohoLevel(Math.round(S.mohost[def.domain]));
    S.mohost[def.domain] = Math.min(100, S.mohost[def.domain] + domGain);
    const newLv = mohoLevel(Math.round(S.mohost[def.domain]));
    const lvlUp = newLv.code !== oldLv.code;
    if (st.adaptType === 'env' && def.domain !== 'env') S.mohost.env = Math.min(100, S.mohost.env + 3);
    popMohost(def.domain, lvlUp ? `⬆ ${newLv.short}!` : `+${domGain}`, lvlUp);
    receiptParts.push(`${DOM_META[def.domain].icon} ${DOM_META[def.domain].short} +${domGain}${lvlUp ? ` (⬆ ${oldLv.short}→${newLv.short}!)` : ''}`);
  }
  if (st.counters === thr.id && S.threatDefused) receiptParts.push('🛡️ Varið gegn árás');
  if (def.isCopmGoal) receiptParts.push('🎯 COPM æft');
  S.lastPlayReceipt = `✓ ${st.name}: ${receiptParts.join(' • ')}`;
  document.getElementById('eq-cap').innerHTML = `<strong style="color:#5eead4;">${S.lastPlayReceipt}</strong>`;
  const wasInFlow = S.load >= 55 && S.load <= 85 && !mismatch;
  if (def.isCopmGoal) {
    const gSt = getGoalState(def.goalId);
    if (gSt) {
      gSt.plays = (gSt.plays || 0) + 1;
      if (wasInFlow) gSt.flowPlays = (gSt.flowPlays || 0) + 1;
    }
  }
  if (ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId) {
    S.corePlaysCount = (S.corePlaysCount || 0) + 1;
    const cp = ACTIVE_CLIENT.coreProject;
    if (!S.coreProjectDone) {
      if (wasInFlow) {
        const prevStep = S.coreProjectSteps || 0;
        S.coreProjectSteps = Math.min(cp.maxSteps, prevStep + 1);
        const stepObj = cp.steps[prevStep];
        if (stepObj && stepObj.bubble) S.tblBubble = { text: stepObj.bubble, calm: true };
        S.trust = Math.min(100, S.trust + 4);
        if (S.coreProjectSteps >= cp.maxSteps) {
          S.coreProjectDone = true;
          S.trust = Math.min(100, S.trust + 12);
          S.mohost.vol = Math.min(100, S.mohost.vol + 10);
          (S.copmActiveGoals || []).forEach(g => { g.s = Math.min(10, Math.round(g.s + 1.5)); });
          syncCopmAvg();
          SFX.win();
          showCoreProjectModal('complete');
        }
      } else {
        S.tblBubble = { text: '„Gaman að skoða útvarpið — en ég þarf rétta taktinn (55–85% Flæði) til að komast á næsta skref.“', calm: true };
      }
    } else {
      const doneObj = cp.steps[cp.steps.length - 1];
      if (doneObj && doneObj.bubble) S.tblBubble = { text: doneObj.bubble, calm: true };
    }
  }
  if (def.energyGain) S.energy = Math.min(S.maxEnergy + 1, S.energy + def.energyGain);
  if (st.draw) drawCards(st.draw);
  S.mood = S.load > 85 ? 'anxious' : mismatch ? 'gruff' : 'interested';
  renderTable(); await wait(340); S.busy = false;
  if (S.trust <= 10) { S.phase = 'end'; S.endResult = 'dropout'; render(); return; }

  if (S.score >= S.target) {
    S.lastOutcome = S.hitZoneCount > 0 ? 'zone_win' : 'win';
    S.trust = Math.min(100, S.trust + (S.hitZoneCount > 0 ? 7 : 4));
    Object.keys(S.mohost).forEach(k => S.mohost[k] = Math.min(100, S.mohost[k] + 3));
    SFX.win(); await wait(340);
    if (S.day >= S.maxDays && mohostGradCheck().ok) {
      applyCopmReassessmentNumbers();
      if (copmGradOk()) {
        S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.showGylfi = false; S.dlgFb = null;
        applyFollowUpLine(); render(); return;
      }
    }
    openReward();
  } else renderTable();
}

async function nextTurn() {
  if (S.busy) return;
  const thr = currentThreat();
  if (!S.threatDefused && thr.dmgLoad > 0) {
    const dmg = S.oceanRev.N ? Math.max(10, thr.dmgLoad - 4) : thr.dmgLoad;
    S.busy = true; S.load += dmg; SFX.crash();
    const felt = document.getElementById('scr-tbl'); felt.classList.add('shake');
    document.getElementById('eq-cap').innerHTML = `<strong style="color:#fb7185;">${thr.icon} ${thr.title} (+${dmg}% álag${S.oceanRev.N ? ' • N:Mið mildaði' : ''}!)</strong>`;
    renderTable(); await new Promise(r => setTimeout(r, 680));
    felt.classList.remove('shake'); S.busy = false;
    if (S.load >= 100) {
      S.load = 100; S.flowStreak = 0; S.relapses++; S.trust = Math.max(0, S.trust - 22); S.mood = 'anxious'; S.lastOutcome = 'relapse';
      S.deck.push({ uid:`trauma_${Date.now()}`, id:'curse_doubt', adapted:false });
      const tr = S.traits.find(j => !j.locked); if (tr) tr.locked = true;
      handleRelapseTransition(); return;
    }
  }
  if (S.turn >= S.maxTurns) {
    S.lastOutcome = S.score >= S.target ? 'win' : 'safe_fail';
    if (S.lastOutcome === 'safe_fail') { S.mood = 'tired'; S.mohost.vol = Math.max(15, S.mohost.vol - 4); }
    S.phase = 'reward'; render(); return;
  }
  S.discard.push(...S.hand); S.hand = []; S.selUid = null;
  S.turn++; S.energy = S.maxEnergy; S.threatDefused = false;
  if (S.load > 0) {
    S.load = Math.max(0, S.load - 12);
    document.getElementById('eq-cap').innerHTML = `<strong style="color:#2dd4bf;">☀️ Stutt andrými milli dagshluta (-12% álag)</strong>`;
  }
  drawCards(4); SFX.tap(); renderTable();
}

