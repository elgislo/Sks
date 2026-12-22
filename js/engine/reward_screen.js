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
    const need = evoNeededForStage(g.stage || 1, g);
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

  // Samningsmiðinn úr Samstarfi: skjólstæðingurinn segir hvort hann hélt (án refsingar)
  const contractHtml = (sum.contract && sum.contract.quote)
    ? `<div class="vs-exp-quote vs-contract-quote">📜 <strong>${sum.contract.honored ? 'Samkomulagið hélt' : 'Samkomulagið brast'}:</strong> ${escapePhoneHtml(sum.contract.quote)}${sum.contract.xp ? ' • +1 í framvindu markmiðs' : ''}</div>`
    : '';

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
      ${contractHtml}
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
    head.classList.remove('hidden');
    if (S.rewSpinDone) {
      head.textContent = `🎡 ÖLL 3 SPILIN BÆTTUST Í STOKK ${clientName('gen').toUpperCase()}!`;
      toolsEl.className = 'relapse-opts';
      toolsEl.classList.remove('hidden');
      toolsEl.innerHTML = `
        <div class="dlg-feedback pos" style="text-align:left; margin:0;"><strong>${ACTIVE_CLIENT.name}:</strong> ${S.rewNeedQuote || '„Mér finnst mig vanta þetta mest fyrir næstu daga.“'}</div>
        <button onclick="proceedAfterChest()" class="cta-brass" style="margin-top:4px;">▶ ÁFRAM Í KVÖLDSAMTAL</button>
      `;
      renderRewardReelsInto(fan, descEl, false);
      descEl.textContent = `✨ Öll 3 spilin fóru beint í stokkinn + Meðbyr (+1 spil á morgun) virkur!`;
    } else {
      head.textContent = `🎡 VERÐLAUNAHJÓL SNÚAST — 3 NÝ SPIL Á LEIÐINNI!`;
      toolsEl.classList.add('hidden');
      toolsEl.innerHTML = '';
      renderRewardReelsInto(fan, descEl, true);
      descEl.textContent = 'Hjólin velja 3 spil sjálfkrafa út frá því sem skjólstæðingnum vantar mest...';
    }
  } else if (S.rewMode === 'done') {
    clearRewardReelsTimers();
    head.classList.add('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `<div class="dlg-feedback pos" style="text-align:left;">${S.rewBoxNote || '✓ Umbun skráð!'} • ✨ Meðbyr (+1 spil á morgun) virkur!</div>`;
    skip.classList.remove('hidden');
    descEl.textContent = '';
  } else {
    // 'chest_closed' — 3 snúningshjól sem gefa ÖLL 3 spilin!
    clearRewardReelsTimers();
    head.textContent = `🎡 VERÐLAUN DAGSINS — 3 NÝ SPIL FYRIR ${clientName('acc').toUpperCase()}:`;
    head.classList.remove('hidden');
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `
      <button onclick="openRewardChest()" class="choice-btn gold vs-chest-btn">
        <span style="font-size:18px; display:inline-block; margin-right:6px;">🎡</span>
        <strong>SNÚA VERÐLAUNAHJÓLUM — FÁ 3 NÝ SPIL ÚT FRÁ ÞVÍ SEM ${clientName('dat').toUpperCase()} FINNST VANTA!</strong>
        <span class="choice-sub">3 hjól snúast og stoppa á 3 nýjum spilum sem fara beint í stokkinn!</span>
      </button>
    `;
    descEl.textContent = '✨ Meðbyr (+1 auka spil á hendi allan morgundaginn) er sjálfkrafa virkur!';
    if (firstAnim) animateVsBars(sum ? sum.tier : 2);
  }
}

function goFollowUp() {
  if (S.day >= S.maxDays) {
    applyFinalCopmReassessment();
    if (mohostGradCheck().ok && copmGradOk()) { startFollowUpScene(); return; }
    S.phase = 'end'; S.endResult = 'timeout'; render(); return;
  }
  startFollowUpScene();
}

