// ============================================================================
// 13. REWARD (1ST WIN UNLOCKS KJARNAIÐJUSPIL!), WORKSHOP & END
// ============================================================================
function openReward() {
  S.phase = 'reward';
  S.rewIsCoreUnlock = false;
  const ownedIds = new Set(S.deck.map(d => d.id));
  const chosenGenPool = Object.values(GENERIC_CARDS).filter(c => {
    if (c.starter || c.group === 'curse') return false;
    if (c.group === 'ocean') return S.guessOcean[c.catKey] === c.catVal;
    if (c.group === 'riasec') return S.guessRiasec.includes(c.catKey);
    return false;
  }).map(c => c.id);
  const picks = [];
  const shuffledGen = chosenGenPool.sort(() => Math.random() - 0.5);
  for (const id of shuffledGen) { if (picks.length < 3 && !picks.includes(id) && !ownedIds.has(id)) picks.push(id); }
  for (const id of shuffledGen) { if (picks.length < 3 && !picks.includes(id)) picks.push(id); }
  for (const id of ['nm_rest', 'r_garden', 'i_puzzle']) { if (picks.length < 3 && !picks.includes(id)) picks.push(id); }
  S.rewChoices = picks.map((id, i) => ({ uid:`r_${S.day}_${i}`, id, adapted:false }));
  render();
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
    fbEl.textContent = `✓ ÞÚ SANNFÆRÐIR ${clientName('acc').toUpperCase()}! Eitt allra síðasta tækifæri veitt (næsta bakslag = óafturkræft brottfall).`;
    fbEl.className = 'dlg-feedback pos';
    chEl.innerHTML = `<button onclick="goFollowUp()" class="choice-btn gold px">▶ HALDA ÁFRAM Í SEINNA VIÐTAL</button>`;
    return;
  }

  if (!stepObj) { S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
  drawClientPortrait(document.getElementById('dlg-port-left'), stepObj.mood, false);
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  document.getElementById('dlg-text').textContent = stepObj.text;
  const order = (S.crisisOptOrder && S.crisisOptOrder.length === stepObj.opts.length) ? S.crisisOptOrder : [0,1,2];
  chEl.innerHTML = order.map(origIdx => `<button onclick="answerCrisisStep(${origIdx})" class="choice-btn">💬 ${stepObj.opts[origIdx].label}</button>`).join('');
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
    S.maxRelapses = 4; // One absolute final lifeline!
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

  // Accepted ('good' = coping tool stat-boost only; 'best' = coping tool + coping card in deck!)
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
    ? `✨ BESTA LAUSN (+${opt.trustDelta}% Traust): Opnaði 🧰 bjargráðið „${toolObj ? toolObj.name : ''}“ OG bætti nýja bjargráðaspilinu „${grantedCard.name}“ í stokkinn!`
    : `✓ GÓÐ LAUSN (+${opt.trustDelta}% Traust): Opnaði 🧰 bjargráðið „${toolObj ? toolObj.name : ''}“ á spilaborðið (0⚡, 1× á dag).`;
  S.relapseFb = { kind: 'pos', resp: opt.resp, note: rewardLine };
  SFX.win();
  renderReward();
}

function cheatPickBestRelapse() {
  const sc = getRelapseScenario(); if (!sc) return;
  const bestIdx = sc.options.findIndex(o => o.tier === 'best');
  if (bestIdx >= 0) pickRelapseOption(bestIdx);
}

function renderReward() {
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  const title = document.getElementById('rew-title'), log = document.getElementById('rew-log'), fan = document.getElementById('rew-fan');
  const head = document.getElementById('rew-pick-head'), skip = document.getElementById('btn-skip-rew'), toolsEl = document.getElementById('rew-tools');
  fan.innerHTML = ''; toolsEl.innerHTML = ''; toolsEl.classList.add('hidden');
  toolsEl.className = 'tool-pick-grid hidden';
  const avg = mohostAvg(), cg = copmGain(), mGrad = mohostGradCheck();
  if (S.lastOutcome === 'relapse') {
    title.textContent = '💥 BAKSLAG — OFÁLAG (100%)'; title.style.color = '#fb7185';
    log.innerHTML = `<strong>📋 Klínísk skrá (${S.playerName}, Dagur ${S.day}):</strong> Álag fór yfir þolmörk (-22% Traust). Neikvæða spilið <em>„Get þetta ekki“</em> bættist í stokkinn og aðlögun/OSA lokast í dag.<br>Traust: <strong>${S.trust}%</strong> • MOHO: <strong>${mGrad.label}</strong>`;
    const sc = getRelapseScenario();
    if (sc) {
      head.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; text-align:left;">
        <span>🩺 HVERNIG BREGST ÞÚ VIÐ BAKSLAGINU? (STINGDU UPP Á 1 LAUSN):</span>
        ${!S.relapseDone ? `<button onclick="cheatPickBestRelapse()" class="dev-quick-btn" title="Prófunartakki: velur bestu bjargráðstillöguna">⚡ Rétt svar</button>` : ''}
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
        ${fbHtml}
        ${optsHtml}
      `;
      drawClientPortrait(document.getElementById('relapse-port-cv'), S.relapseDone ? S.mood : sc.mood, false);

      if (S.relapseDone) {
        skip.classList.remove('hidden');
        if (S.relapseRewardCardId && CARDS[S.relapseRewardCardId]) {
          const rewardCardEl = makeCardEl({ uid:`rew_cope_${S.relapseRewardCardId}`, id:S.relapseRewardCardId, adapted:false }, () => {});
          fan.appendChild(rewardCardEl);
          document.getElementById('rew-desc').textContent = `✨ Nýja bjargráðaspilið „${CARDS[S.relapseRewardCardId].name}“ var bætt í stokk ${ACTIVE_CLIENT.name} + 🧰 bjargráð á spilaborð!`;
        } else {
          document.getElementById('rew-desc').textContent = `🧰 Bjargráðið verður tilbúið á spilaborðinu á næsta degi (0⚡, 1× á dag).`;
        }
      } else {
        skip.classList.add('hidden');
        document.getElementById('rew-desc').textContent = `Hlustaðu vel á hvað ${ACTIVE_CLIENT.name} segir um veikleika sinn — besta tillagan opnar bæði 🧰 bjargráð OG sérstakt bjargráðaspil!`;
      }
    } else {
      head.classList.add('hidden'); skip.classList.remove('hidden'); document.getElementById('rew-desc').textContent = '';
    }
    return;
  }
  if (S.lastOutcome === 'safe_fail') {
    title.textContent = '⏳ OF VARLEGT — STÖÐNUN'; title.style.color = '#f59e0b';
    log.innerHTML = `<strong>📋 Klínísk skrá (${S.playerName}, Dagur ${S.day}):</strong> Náði ekki markmiðinu (${S.score}/${S.target}). Þorðu inn á 55–85% svæðið!<br>MOHO: <strong>${mGrad.label}</strong> • COPM bati: <strong>+${cg}</strong>/+2.0`;
    head.classList.add('hidden'); skip.classList.remove('hidden'); document.getElementById('rew-desc').textContent = ''; return;
  }
  title.textContent = S.rewIsCoreUnlock ? '🎭 KJARNAIÐJUR OPNAÐAR!' : (S.lastOutcome === 'zone_win' ? '🔥 JUST-RIGHT BYLTING!' : '✨ DAGSMARKMIÐ NÁÐ!');
  title.style.color = 'var(--accent)';
  log.innerHTML = `<strong>📋 Klínísk skrá (${S.playerName}, Dagur ${S.day}):</strong> ${S.rewIsCoreUnlock ? `Fyrsti sigurinn kominn! ${ACTIVE_CLIENT.name} treystir þér nú fyrir einstaklingsbundnum <strong>kjarnaiðjum sínum</strong> (Hlutverkalisti &amp; COPM)!` : (S.hitZoneCount > 0 ? `${ACTIVE_CLIENT.name} náði <em>Just-Right Challenge</em> flæði og efldi <em>Personal Causation</em>!` : 'Stöðugar framfarir.')}<br>MOHO: <strong>${mGrad.label}</strong> • COPM bati: <strong>+${cg}</strong>/+2.0`;
  head.textContent = S.rewIsCoreUnlock ? `🎭 VELDU FYRSTU EINSTAKLINGSBUNDNU KJARNAIÐJU ${clientName('gen').toUpperCase()}:` : `VELDU 1 NÝTT SPIL Í STOKK ${clientName('gen').toUpperCase()}:`;
  head.classList.remove('hidden'); skip.classList.add('hidden');
  S.rewChoices.forEach(inst => {
    const el = makeCardEl(inst, () => {
      S.deck.push({ uid:`dk_${Date.now()}`, id:inst.id, adapted:false });
      if (S.rewIsCoreUnlock) S.mohost.vol = Math.min(100, S.mohost.vol + 5);
      SFX.win(); goFollowUp();
    });
    el.onmouseenter = () => { document.getElementById('rew-desc').textContent = CARDS[inst.id].desc; };
    fan.appendChild(el);
  });
  document.getElementById('rew-desc').textContent = `Smelltu á 1 spil til að bæta í stokk ${clientName('gen')}!`;
}

function pickCopingTool(toolId) {
  if (!S.unlockedTools) S.unlockedTools = [];
  if (!S.unlockedTools.includes(toolId)) S.unlockedTools.push(toolId);
  SFX.win(); goFollowUp();
}

function goFollowUp() {
  if (S.day >= S.maxDays) {
    if (mohostGradCheck().ok && copmGain() >= 2.0) { startFollowUpScene(); return; }
    S.phase = 'end'; S.endResult = 'timeout'; render(); return;
  }
  startFollowUpScene();
}
function grantPreventativeCoping() {
  const sc = ACTIVE_CLIENT.relapseScenarios.find(s => {
    const b = s.options.find(o => o.tier === 'best');
    return b && b.cardId && !S.deck.some(d => d.id === b.cardId);
  });
  if (!sc) { afterWorkshopDone(); return; }
  const b = sc.options.find(o => o.tier === 'best');
  if (!S.unlockedTools) S.unlockedTools = [];
  if (b.toolId && !S.unlockedTools.includes(b.toolId)) S.unlockedTools.push(b.toolId);
  if (b.cardId && CARDS[b.cardId]) S.deck.push({ uid:`prev_${b.cardId}_${Date.now()}`, id:b.cardId, adapted:false });
  const toolObj = ACTIVE_CLIENT.copingTools.find(t => t.id === b.toolId);
  S.wsMode = 'prev'; S.wsDone = true;
  S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${b.resp}<br><br>✨ <strong>Fyrirbyggjandi bjargráð virkjað!</strong> Opnaði 🧰 <em>${toolObj ? toolObj.name : ''}</em> á spilaborð OG bætti <em>${CARDS[b.cardId].name}</em> í stokkinn!`;
  S.phase = 'workshop'; SFX.win(); render();
}

function openWs(mode) {
  S.phase = 'workshop'; S.wsMode = mode; S.wsStep = 'pick_card'; S.wsTargetUid = null; S.wsProposals = []; S.wsClientNote = ''; S.wsDone = false;
  SFX.tap(); render();
}
function setWsMode(mode) { if (S.wsDone) return; S.wsMode = mode; S.wsStep = 'pick_card'; S.wsTargetUid = null; S.wsProposals = []; SFX.tap(); renderWorkshop(); }

function toggleWsProposal(val) {
  const idx = S.wsProposals.indexOf(val);
  if (idx >= 0) S.wsProposals.splice(idx, 1);
  else if (S.wsProposals.length < 2) S.wsProposals.push(val);
  else S.wsProposals.splice(0, 1, val);
  SFX.tap(); renderWorkshop();
}

function submitWsProposals() {
  if (S.wsProposals.length !== 2) return;
  if (S.wsMode === 'adapt') {
    const inst = S.deck.find(d => d.uid === S.wsTargetUid); if (!inst) return;
    const def = CARDS[inst.id];
    const [p1, p2] = S.wsProposals;
    let chosen = p1;
    let note = '';
    if (p1 === 'soc' || p2 === 'soc') {
      chosen = p1 === 'soc' ? p2 : p1;
      note = `<strong>${ACTIVE_CLIENT.name}:</strong> „Nei takk, ég vil alls ekki hafa annað fólk yfir mér við þetta — ég vel miklu frekar <strong>${ADAPT_META[chosen].name}</strong>!“`;
    } else {
      chosen = (def.load >= 20 && S.wsProposals.includes('env')) ? 'env' : (S.wsProposals.includes('time') ? 'time' : p1);
      S.trust = Math.min(100, S.trust + 3);
      note = chosen === 'env'
        ? `<strong>${ACTIVE_CLIENT.name}:</strong> „Góðar tillögur báðar! Ég vel <strong>${ADAPT_META.env.name}</strong> — þá hlífi ég öxlinni og borðið vinnur með mér.“ (+3% Traust)`
        : `<strong>${ACTIVE_CLIENT.name}:</strong> „Góðar tillögur báðar! Ég vel <strong>${ADAPT_META.time.name}</strong> — miklu léttara að koma mér af stað í styttri skömmtum.“ (+3% Traust)`;
    }
    inst.adapted = true;
    inst.adaptType = chosen;
    if (chosen === 'env') S.mohost.env = Math.min(100, S.mohost.env + 7);
    else if (chosen === 'time') S.mohost.pat = Math.min(100, S.mohost.pat + 6);
    else S.mohost.vol = Math.min(100, S.mohost.vol + 5);
    if (!S.adaptLog) S.adaptLog = [];
    S.adaptLog.push(`${def.name} (${ADAPT_META[chosen].stamp})`);
    S.wsClientNote = `${note}<br><br>✓ Spilið <strong>${def.name}</strong> fékk merkinguna <strong>${ADAPT_META[chosen].stamp}</strong> (${ADAPT_META[chosen].desc})!`;
    S.wsDone = true; SFX.win(); renderWorkshop();
    return;
  }
  if (S.wsMode === 'burn') {
    const curses = S.deck.filter(d => CARDS[d.id].type === 'curse');
    if (curses.length >= 2) {
      const c1 = S.deck.find(d => d.uid === S.wsProposals[0]);
      const c2 = S.deck.find(d => d.uid === S.wsProposals[1]);
      if (!c1 || !c2) return;
      const scoreCurse = (c) => {
        if (c.id === 'curse_doubt' && S.mohost.vol < 50) return 5;
        if (c.id === 'curse_clutter' && S.mohost.env < 50) return 4;
        if (c.id === 'curse_distrust') return 3;
        return 2;
      };
      const picked = scoreCurse(c2) > scoreCurse(c1) ? c2 : c1;
      const pickedName = CARDS[picked.id].name;
      S.deck = S.deck.filter(d => d.uid !== picked.uid);
      S.trust = Math.min(100, S.trust + 3);
      if (!S.burnLog) S.burnLog = [];
      S.burnLog.push(pickedName);
      S.wsClientNote = `<strong>${ACTIVE_CLIENT.name} (OSA-val):</strong> „Ef ég má ráða hvoru við ryðjum fyrst úr vegi, þá hamlar <strong>${pickedName}</strong> mér langmest akkúrat núna. Losum okkur við það fyrst!“ (+3% Traust)<br><br>🔥 Hindrunin <strong>${pickedName}</strong> var fjarlægð varanlega!`;
      S.wsDone = true; SFX.burn(); renderWorkshop();
    } else if (curses.length === 1) {
      const only = curses[0], onlyName = CARDS[only.id].name;
      const chosenWay = S.wsProposals.includes('grp') ? S.wsProposals.find(x => x !== 'grp') : S.wsProposals[0];
      const wayNames = { list:'Skýr gátlisti', step:'10 mín. afmarkað skref', grp:'Stuðningshópur' };
      S.deck = S.deck.filter(d => d.uid !== only.uid);
      S.trust = Math.min(100, S.trust + (S.wsProposals.includes('grp') ? 1 : 3));
      if (!S.burnLog) S.burnLog = [];
      S.burnLog.push(`${onlyName} (${wayNames[chosenWay]})`);
      S.wsClientNote = `<strong>${ACTIVE_CLIENT.name} (OSA-val):</strong> „Ég kýs frekar <strong>${wayNames[chosenWay]}</strong> til að losa um <strong>${onlyName}</strong> — það passar mér miklu betur.“<br><br>🔥 Hindrunin <strong>${onlyName}</strong> var fjarlægð varanlega!`;
      S.wsDone = true; SFX.burn(); renderWorkshop();
    }
  }
}

function renderWorkshop() {
  const g = document.getElementById('ws-grid'), sub = document.getElementById('ws-sub');
  const cBox = document.getElementById('ws-client-box'), propsEl = document.getElementById('ws-props');
  const subBtn = document.getElementById('btn-ws-submit'), nextBtn = document.getElementById('btn-nextday');
  g.innerHTML = ''; propsEl.innerHTML = ''; propsEl.classList.add('hidden'); subBtn.classList.add('hidden');
  cBox.classList.add('hidden'); nextBtn.classList.add('hidden');
  nextBtn.onclick = afterWorkshopDone;

  if (S.wsDone) {
    sub.innerHTML = `<strong style="color:#22c55e;">✓ Sameiginleg ákvörðun tekin fyrir morgundaginn!</strong>`;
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

  if (S.wsMode === 'adapt') {
    const list = S.deck.filter(d => CARDS[d.id].type !== 'curse' && !d.adapted);
    if (S.wsStep === 'pick_card') {
      sub.innerHTML = '🛠️ <strong>Umhverfisaðlögun (Skref 1/2):</strong> Veldu eitt verkefni sem þú vilt leggja fram tillögur um við Jónas:';
      list.forEach(inst => {
        const el = makeCardEl(inst, () => { S.wsTargetUid = inst.uid; S.wsStep = 'pick_proposals'; S.wsProposals = []; SFX.tap(); renderWorkshop(); });
        g.appendChild(el);
      });
    } else {
      const target = S.deck.find(d => d.uid === S.wsTargetUid);
      if (target) g.appendChild(makeCardEl(target, () => { S.wsStep = 'pick_card'; S.wsProposals = []; SFX.tap(); renderWorkshop(); }));
      sub.innerHTML = `🛠️ <strong>Skref 2/2:</strong> Veldu <strong>2 faglegar aðlögunartillögur</strong> til að bjóða ${ACTIVE_CLIENT.name} — <em>hann velur sjálfur á milli þeirra!</em> (${S.wsProposals.length}/2)`;
      propsEl.classList.remove('hidden');
      const adaptOpts = [
        { k:'env', title:'🛠️ Breyta umhverfi', sub:'Lækka borð / verkfæri í axlarhæð → -12% álag & +Umhverfi' },
        { k:'time', title:'⏱️ Stigbreyta tíma', sub:'Skipta í styttri, afmarkaðar lotur → -1⚡ orka & +4 stig' },
        { k:'soc', title:'🤝 Félagslegur stuðningur', sub:'Vinna verkefnið með félaga / í hópi → +12 stig (meira áreiti)' }
      ];
      propsEl.innerHTML = adaptOpts.map(o => `
        <button onclick="toggleWsProposal('${o.k}')" class="ws-prop-card ${S.wsProposals.includes(o.k) ? 'picked' : ''}">
          <div class="px" style="font-size:12.5px; color:var(--accent); margin-bottom:4px;">${S.wsProposals.includes(o.k) ? '✓ ' : ''}${o.title}</div>
          <div style="font-size:12px; color:var(--muted); line-height:1.38;">${o.sub}</div>
        </button>
      `).join('');
      subBtn.classList.remove('hidden');
      subBtn.disabled = S.wsProposals.length !== 2;
      subBtn.textContent = S.wsProposals.length === 2 ? `💬 Leggja 2 tillögur fyrir ${ACTIVE_CLIENT.name} ▶` : `Veldu 2 tillögur (${S.wsProposals.length}/2)`;
    }
    return;
  }

  const curses = S.deck.filter(d => CARDS[d.id].type === 'curse');
  if (curses.length >= 2) {
    sub.innerHTML = `🧭 <strong>OSA – Forgangsröðun:</strong> Veldu <strong>2 hindranir</strong> til að leggja fyrir ${ACTIVE_CLIENT.name} — <em>hann velur sjálfur hvorri hann ryður fyrst úr vegi!</em> (${S.wsProposals.length}/2)`;
    curses.forEach(inst => {
      const picked = S.wsProposals.includes(inst.uid);
      const el = makeCardEl(inst, () => toggleWsProposal(inst.uid), picked ? 'ws-picked' : '');
      g.appendChild(el);
    });
    subBtn.classList.remove('hidden');
    subBtn.disabled = S.wsProposals.length !== 2;
    subBtn.textContent = S.wsProposals.length === 2 ? `💬 Spyrja ${ACTIVE_CLIENT.name} hvorri hann ryður fyrst ▶` : `Veldu 2 hindranir (${S.wsProposals.length}/2)`;
  } else if (curses.length === 1) {
    const only = curses[0];
    g.appendChild(makeCardEl(only, () => {}));
    sub.innerHTML = `🧭 <strong>OSA:</strong> Veldu <strong>2 leiðir</strong> til að vinna á <em>${CARDS[only.id].name}</em> — ${ACTIVE_CLIENT.name} velur leiðina sem hentar honum! (${S.wsProposals.length}/2)`;
    propsEl.classList.remove('hidden');
    const ways = [
      { k:'list', title:'📋 Skýr gátlisti', sub:'Brjóta hindrunina niður í skýr, mælanleg skref.' },
      { k:'step', title:'⏱️ 10 mín. afmarkað skref', sub:'Taka bara einn lítinn bita í einu án pressu.' },
      { k:'grp', title:'👥 Stuðningshópur', sub:'Ræða hindrunina í hópi með öðrum skjólstæðingum.' }
    ];
    propsEl.innerHTML = ways.map(w => `
      <button onclick="toggleWsProposal('${w.k}')" class="ws-prop-card ${S.wsProposals.includes(w.k) ? 'picked' : ''}">
        <div class="px" style="font-size:12.5px; color:var(--accent); margin-bottom:4px;">${S.wsProposals.includes(w.k) ? '✓ ' : ''}${w.title}</div>
        <div style="font-size:12px; color:var(--muted); line-height:1.38;">${w.sub}</div>
      </button>
    `).join('');
    subBtn.classList.remove('hidden');
    subBtn.disabled = S.wsProposals.length !== 2;
    subBtn.textContent = S.wsProposals.length === 2 ? `💬 Leggja 2 leiðir fyrir ${ACTIVE_CLIENT.name} ▶` : `Veldu 2 leiðir (${S.wsProposals.length}/2)`;
  } else {
    sub.innerHTML = '✨ Engar hindranir eftir — skiptu yfir í Umhverfisaðlögun!';
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = '🔧 Fara í Umhverfisaðlögun ▶';
    nextBtn.onclick = () => openWs('adapt');
  }
}

function afterWorkshopDone() {
  startNextDay();
}


function renderEnd() {
  const t = document.getElementById('end-title'), b = document.getElementById('end-body');
  drawClientPortrait(document.getElementById('end-port'), S.endResult === 'graduated' ? 'interested' : 'tired', false);
  const mSum = Object.keys(DOM_META).map(k => `${DOM_META[k].icon} ${DOM_META[k].short}: <strong>${mohoLevel(Math.round(S.mohost[k])).label}</strong>`).join(' • ');
  const adapts = (S.adaptLog && S.adaptLog.length) ? S.adaptLog.join(', ') : 'Engar';
  const burns = (S.burnLog && S.burnLog.length) ? S.burnLog.join(', ') : 'Engar';
  const tools = (S.unlockedTools && S.unlockedTools.length)
    ? S.unlockedTools.map(id => ACTIVE_CLIENT.copingTools.find(x => x.id === id)?.name).filter(Boolean).join(', ')
    : 'Engin';
  const cpTitle = ACTIVE_CLIENT.coreProject ? ACTIVE_CLIENT.coreProject.title : 'Kjarnaverkefni';
  const cpSum = S.coreProjectDone ? `🏆 Klárað (${cpTitle}!)` : S.coreProjectUnlocked ? `Opnað (${S.coreProjectSteps}/${ACTIVE_CLIENT.coreProject.maxSteps})` : 'Óuppgötvað';
  const summaryHtml = `<div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--border); font-size:13px;">
    <strong>📊 Samantekt meðferðar (${ACTIVE_CLIENT.name}):</strong><br>
    • <strong>MOHO:</strong> ${mSum}<br>
    • <strong>COPM (1–10):</strong> Framkvæmd <strong>${S.copmPerf.toFixed(1)}</strong> (${copmGainPerf() >= 0 ? '+' : ''}${copmGainPerf()}) • Ánægja <strong>${S.copmSat.toFixed(1)}</strong> (${copmGainSat() >= 0 ? '+' : ''}${copmGainSat()}) (Markmið: ≥ +2.0 á báðum)<br>
    • <strong>Kjarnaverkefni (Bónussaga):</strong> ${cpSum}<br>
    • <strong>Umhverfisaðlaganir:</strong> ${adapts}<br>
    • <strong>Hindranir unnar burt (OSA):</strong> ${burns}<br>
    • <strong>Bjargráð virkjuð:</strong> ${tools}
  </div>`;
  if (S.endResult === 'graduated') {
    SFX.win(); t.textContent = `🎓 ÚTSKRIFT: ${ACTIVE_CLIENT.name.toUpperCase()} NÁÐI MARKMIÐUM!`; t.style.color = '#22c55e';
    b.innerHTML = `<strong>Vel gert, ${S.playerName}!</strong><br><br>${ACTIVE_CLIENT.name} útskrifaðist á Degi ${S.day}/${S.maxDays} með alla 4 MOHO-þætti komna í <strong>Stöðugt/Eflandi (≥2 Eflandi)</strong> og <strong>COPM +${copmGain()}</strong> á 1–10 kvarða!<br><br>🏥 <strong>Uppgjör Færibandsins:</strong> Þú sannaðir fyrir yfirmanninum að manneskjuleg MOHO-iðjuþjálfun virkar betur en færiband!${summaryHtml}`;
  } else if (S.endResult === 'dropout') {
    SFX.crash(); t.textContent = `✖ BROTTFALL — ${ACTIVE_CLIENT.name.toUpperCase()} HÆTTI`; t.style.color = '#fb7185';
    const dq = typeof ACTIVE_CLIENT.dropoutQuote === 'function'
      ? ACTIVE_CLIENT.dropoutQuote(S.playerName)
      : `„Heyrðu ${S.playerName}… ég held þetta sé bara búið hjá mér.“`;
    b.innerHTML = `<em>${dq}</em><br><br><strong>Klínísk hugleiðing:</strong> Þegar álag fer ítrekað yfir þolmörk eða traust rofnar brotnar <em>Personal Causation</em>. Hægari stigbreyting, aðlögun og virk hlustun skipta sköpum.${summaryHtml}`;
  } else {
    SFX.crash(); t.textContent = '⏳ TÍMINN RANN ÚT (FÆRIBANDIÐ)'; t.style.color = '#f59e0b';
    b.innerHTML = `${S.maxDays} dagar á Færibandinu liðu án þess að bæði <strong>MOHO (allt Stöðugt+, ≥2 Eflandi)</strong> og <strong>COPM (+2.0)</strong> næðust.<br><br><strong>Klínísk hugleiðing:</strong> Nýttu litakóðuðu spilin til að lyfta öllum 4 MOHO-þáttunum jafnt og haltu Flæðis-röðinni í 55–85% svæðinu!${summaryHtml}`;
  }
}

