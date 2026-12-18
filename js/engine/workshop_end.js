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

function findMorningEmailForDay(dayNum = S.day) {
  if (!S || dayNum < 2 || dayNum > S.maxDays) return null;
  if ((S.morningEmailDoneDays || []).includes(dayNum)) return null;
  const talks = ACTIVE_CLIENT.toolUnlockTalks || [];
  const unlocked = S.unlockedTools || [];
  const attempted = S.attemptedMorningEmailIds || [];
  const eligible = talks.filter(t =>
    t && t.toolId
    && !unlocked.includes(t.toolId)
    && !attempted.includes(t.toolId)
    && Array.isArray(t.steps) && t.steps.length > 0
  );
  if (!eligible.length) return null;
  if (typeof getDailyChallenge === 'function') {
    const ch = getDailyChallenge(dayNum);
    if (ch && !ch.isRelapseDay && ch.id) {
      const byChallenge = eligible.find(t => t.forChallengeId === ch.id);
      if (byChallenge) return byChallenge;
    }
  }
  return eligible.find(t => Array.isArray(t.forDays) && t.forDays.includes(dayNum)) || null;
}

function findToolUnlockTalkForTomorrow() {
  return null; // Bjargráðasamtal fært í Morgunpóst (CRT innhólf á D2–D7)!
}

let rewSpinAnims = [];
let rewSpinTimers = [];
let rewSpinTickInterval = null;
let rewSpinRaf = null;

function clearRewardReelsTimers() {
  if (rewSpinRaf) {
    try { cancelAnimationFrame(rewSpinRaf); } catch (e) {}
    rewSpinRaf = null;
  }
  rewSpinAnims.forEach(a => { try { a.cancel(); } catch (e) {} });
  rewSpinAnims = [];
  rewSpinTimers.forEach(t => clearTimeout(t));
  rewSpinTimers = [];
  if (rewSpinTickInterval) {
    clearInterval(rewSpinTickInterval);
    rewSpinTickInterval = null;
  }
}

function buildReelDecoyIds(winId, count) {
  const pool = Object.values(GENERIC_CARDS)
    .filter(c => c.group === 'interest' && CARDS[c.id])
    .map(c => c.id);
  const fallback = Object.keys(CARDS).filter(id => CARDS[id]?.type !== 'curse');
  const src = pool.length >= 4 ? pool : fallback;
  const out = [];
  let prev = winId;
  for (let i = 0; i < count; i++) {
    const cands = src.filter(id => id !== prev);
    const pick = cands.length ? cands[Math.floor(Math.random() * cands.length)] : src[0];
    out.push(pick);
    prev = pick;
  }
  return out;
}

function finishRewardReelsReveal(skipped = false) {
  clearRewardReelsTimers();
  if (!S || S.phase !== 'reward' || S.rewMode !== 'chest_open') return;
  const alreadyDone = !!S.rewSpinDone;
  S.rewSpinDone = true;

  const wrap = document.getElementById('rew-slot-wrap');
  const skipHint = document.getElementById('rew-slot-skip');
  if (skipHint) skipHint.classList.add('hidden');
  if (wrap) {
    wrap.style.cursor = 'default';
    wrap.onclick = null;
    wrap.querySelectorAll('.slot-reel-window').forEach(w => {
      w.classList.remove('is-spinning');
      w.classList.add('is-landed');
      const st = w.querySelector('.slot-reel-strip');
      if (st) {
        st.style.transform = 'translateY(0px)';
        st.style.filter = '';
      }
      const sl = w.querySelector('.slot-speed-lines');
      if (sl) sl.style.opacity = '0';
    });
  }

  const head = document.getElementById('rew-pick-head');
  const toolsEl = document.getElementById('rew-tools');
  const descEl = document.getElementById('rew-desc');

  if (head) head.textContent = `🎡 ÖLL 3 SPILIN BÆTTUST Í STOKK ${clientName('gen').toUpperCase()}!`;
  if (toolsEl) {
    toolsEl.className = 'relapse-opts';
    toolsEl.classList.remove('hidden');
    toolsEl.innerHTML = `
      <div class="dlg-feedback pos" style="text-align:left; margin:0;"><strong>${ACTIVE_CLIENT.name}:</strong> ${S.rewNeedQuote || '„Mér finnst mig vanta þetta mest fyrir næstu daga.“'}</div>
      <button onclick="proceedAfterChest()" class="cta-brass" style="margin-top:4px;">▶ ÁFRAM Í KVÖLDSAMTAL</button>
    `;
  }
  if (descEl) {
    descEl.textContent = `✨ Öll 3 spilin fóru beint í stokkinn + Meðbyr (+1 spil á morgun) virkur!`;
  }

  if (!alreadyDone) {
    if (typeof SFX !== 'undefined') {
      if (SFX.levelUp) SFX.levelUp(); else SFX.win();
    }
    if (typeof FX !== 'undefined') {
      const winCards = Array.from(document.querySelectorAll('#rew-fan .slot-win-card'));
      if (winCards.length && typeof FX.cardFanFireworks === 'function') FX.cardFanFireworks(winCards);
      else FX.megaFireworks(window.innerWidth * 0.65, window.innerHeight * 0.42);
    }
  }
}

function skipRewardReelsSpin() {
  if (!S || S.rewSpinDone) return;
  if (typeof SFX !== 'undefined' && SFX.slotStop) SFX.slotStop(2);
  finishRewardReelsReveal(true);
}

function renderRewardReelsInto(fan, descEl, shouldSpin) {
  clearRewardReelsTimers();
  fan.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.id = 'rew-slot-wrap';
  wrap.className = 'slot-reels-wrap';
  if (shouldSpin) {
    wrap.title = 'Smelltu til að sleppa snúningi';
    wrap.onclick = () => skipRewardReelsSpin();
  }

  const row = document.createElement('div');
  row.className = 'slot-reels-row';

  const decoyCounts = [11, 16, 21];
  const durations = [1080, 1620, 2180];
  const stripsInfo = [];

  (S.rewChoices || []).forEach((inst, idx) => {
    const winEl = document.createElement('div');
    winEl.className = `slot-reel-window ${shouldSpin ? 'is-spinning' : 'is-landed'}`;

    const strip = document.createElement('div');
    strip.className = 'slot-reel-strip';

    const winItem = document.createElement('div');
    winItem.className = 'slot-reel-item';
    const winCard = makeCardEl(inst, () => {}, 'slot-win-card');
    winCard.onmouseenter = () => {
      if (S.rewSpinDone && descEl && CARDS[inst.id]) descEl.textContent = CARDS[inst.id].desc;
    };
    winItem.appendChild(winCard);
    strip.appendChild(winItem);

    const decoys = shouldSpin ? buildReelDecoyIds(inst.id, decoyCounts[idx] || 14) : [];
    decoys.forEach((did, di) => {
      const item = document.createElement('div');
      item.className = 'slot-reel-item';
      item.appendChild(makeCardEl({ uid: `dec_${idx}_${di}`, id: did, adapted: false }, () => {}));
      strip.appendChild(item);
    });

    winEl.appendChild(strip);
    const speedLines = document.createElement('div');
    speedLines.className = 'slot-speed-lines';
    speedLines.setAttribute('aria-hidden', 'true');
    speedLines.innerHTML = `
      <span class="sl-streak s1"></span>
      <span class="sl-streak s2"></span>
      <span class="sl-streak s3"></span>
      <span class="sl-streak s4"></span>
    `;
    winEl.appendChild(speedLines);
    row.appendChild(winEl);
    stripsInfo.push({
      winEl, strip, speedLines, winItem, winCard,
      decoyCount: decoys.length, duration: durations[idx] || 1500, idx,
      landed: false, prevY: 0, lastSlotIdx: -1, streakY: 0
    });
  });

  wrap.appendChild(row);

  if (shouldSpin) {
    const hint = document.createElement('div');
    hint.id = 'rew-slot-skip';
    hint.className = 'slot-skip-hint mono';
    hint.textContent = '⏩ Smelltu hvar sem er á hjólin til að sleppa snúningi';
    wrap.appendChild(hint);
  }

  fan.appendChild(wrap);

  if (!shouldSpin) return;

  // Samstilltur snúningur, hreyfióskýrleiki, fínar hliðarrákir og tick-hljóð úr sama ferli!
  rewSpinRaf = requestAnimationFrame(() => {
    if (!S || S.phase !== 'reward' || S.rewMode !== 'chest_open' || S.rewSpinDone) return;
    const t0 = performance.now();
    let lastTickMs = 0;
    let tickCount = 0;

    stripsInfo.forEach(info => {
      info.h = info.winItem.getBoundingClientRect().height || 184;
      info.startY = -(info.decoyCount * info.h);
      info.prevY = info.startY;
      info.lastSlotIdx = info.decoyCount;
      info.strip.style.transform = `translate3d(0, ${info.startY}px, 0)`;
    });

    // Vélræn hæging með örlitlu yfirskoti (overshoot) í síðustu 8% áður en spilið læsist
    const evalReelY = (u, startY) => {
      const overshoot = 11;
      if (u < 0.91) {
        const k = u / 0.91;
        const eased = 1 - Math.pow(1 - k, 3.35);
        return startY + (overshoot - startY) * eased;
      }
      const b = (u - 0.91) / 0.09;
      const settle = 1 - Math.pow(1 - b, 2);
      return overshoot * (1 - settle);
    };

    const step = (now) => {
      if (!S || S.phase !== 'reward' || S.rewMode !== 'chest_open' || S.rewSpinDone) return;
      let allDone = true;

      for (const info of stripsInfo) {
        if (info.landed) continue;
        const u = Math.min(1, (now - t0) / info.duration);
        const y = evalReelY(u, info.startY);
        const dy = Math.abs(y - info.prevY);
        info.prevY = y;

        // Hraði mældur sem hlutfall af spilahæð (0 = kyrr, 1+ = fullur hraði)
        const speedNorm = Math.min(1, dy / Math.max(26, info.h * 0.24));
        const blurPx = speedNorm > 0.12 ? (speedNorm * 2.1).toFixed(2) : '0';
        const scaleY = (1 + speedNorm * 0.055).toFixed(3);
        const scaleX = (1 - speedNorm * 0.018).toFixed(3);

        info.strip.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scaleY(${scaleY}) scaleX(${scaleX})`;
        info.strip.style.filter = blurPx !== '0' ? `blur(${blurPx}px) brightness(${(1 + speedNorm * 0.08).toFixed(2)})` : '';

        // Hreyfirákir færast NÁKVÆMLEGA á sama hraða og hjólið og dofna út um leið og hægir á!
        info.streakY = (info.streakY + dy * 1.1) % info.h;
        const lineOp = speedNorm > 0.14 ? Math.min(0.82, (speedNorm - 0.14) * 1.15) : 0;
        info.speedLines.style.opacity = lineOp.toFixed(2);
        info.speedLines.style.transform = `translate3d(0, ${(info.streakY - info.h * 0.5).toFixed(1)}px, 0)`;

        // Tick-hljóð í takti við spilin sem renna framhjá glugganum!
        const slotIdx = Math.max(0, Math.floor(Math.abs(y) / info.h));
        if (slotIdx !== info.lastSlotIdx) {
          info.lastSlotIdx = slotIdx;
          if (now - lastTickMs >= 46 && typeof SFX !== 'undefined' && SFX.slotTick) {
            SFX.slotTick(tickCount++);
            lastTickMs = now;
          }
        }

        if (u >= 1) {
          info.landed = true;
          info.winEl.classList.remove('is-spinning');
          info.winEl.classList.add('is-landed');
          info.strip.style.transform = 'translate3d(0, 0px, 0)';
          info.strip.style.filter = '';
          info.speedLines.style.opacity = '0';
          if (typeof SFX !== 'undefined' && SFX.slotStop) SFX.slotStop(info.idx);
          if (typeof FX !== 'undefined' && FX.burstEl) {
            FX.burstEl(info.winEl, info.idx === 2 ? '#fde047' : '#2dd4bf', 18, 5.5, info.idx === 2);
          }
        } else {
          allDone = false;
        }
      }

      if (allDone) {
        rewSpinRaf = null;
        const endT = setTimeout(() => finishRewardReelsReveal(false), 180);
        rewSpinTimers.push(endT);
      } else {
        rewSpinRaf = requestAnimationFrame(step);
      }
    };

    rewSpinRaf = requestAnimationFrame(step);
  });
}

function openReward() {
  clearRewardReelsTimers();
  S.phase = 'reward';
  S.rewIsCoreUnlock = false;
  S.rewBoxDone = false;
  S.rewMode = 'chest_closed'; // 'chest_closed' -> 'chest_open' (3 hjól snúast → öll 3 í stokk!) -> 'tool_talk' -> 'done'
  S.rewChestClaimed = false;
  S.rewSpinDone = false;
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
  S.rewSpinDone = false;
  S.mood = 'interested';
  // ÖLL 3 spilin fara sjálfkrafa í stokkinn!
  if (!S.rewChestClaimed) {
    S.rewChestClaimed = true;
    S.rewPickedCardNames = [];
    (S.rewChoices || []).forEach((inst, i) => {
      if (CARDS[inst.id]) {
        S.deck.push({ uid:`dk_${Date.now()}_${i}`, id:inst.id, adapted:false, fromChest:true });
        S.rewPickedCardNames.push(CARDS[inst.id].name);
      }
    });
    S.rewBoxNote = `🎡 Öll 3 spilin (${S.rewPickedCardNames.join(', ')}) bættust í stokkinn!`;
  }
  if (typeof SFX !== 'undefined') SFX.tap();
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function proceedAfterChest() {
  clearRewardReelsTimers();
  SFX.tap();
  goFollowUp();
}

// ============================================================================
// MORGUNPÓSTUR Í CRT-INNHÓLFI (OT-TERM 88) — OPNAR BJARGRÁÐ ÁÐUR EN DAGUR HEFST!
// ============================================================================
function startMorningEmail(talk) {
  if (!talk) { startTable(); return; }
  S.phase = 'email';
  S.emailTalkId = talk.toolId;
  S.emailStep = 0;
  S.emailOptOrder = shuffleReplyOrder(talk.steps[0].opts.length);
  S.emailThread = [{ who: 'client', text: talk.steps[0].clientLine }];
  S.emailFb = null;
  S.emailDone = false;
  S.emailUnlocked = false;
  S.mood = talk.steps[0].mood || 'anxious';
  if (typeof SFX !== 'undefined' && SFX.phone) SFX.phone();
  else if (typeof SFX !== 'undefined') SFX.tap();
  render();
}

function getActiveMorningEmail() {
  if (!S || !S.emailTalkId) return null;
  return (ACTIVE_CLIENT.toolUnlockTalks || []).find(t => t.toolId === S.emailTalkId) || null;
}

function answerMorningEmailStep(origIdx) {
  const talk = getActiveMorningEmail();
  if (!talk || S.emailDone) return;
  const stepObj = talk.steps[S.emailStep];
  if (!stepObj) return;
  const opt = stepObj.opts[origIdx];
  if (!opt) return;

  if (!S.emailThread) S.emailThread = [];
  S.emailThread.push({ who: 'ot', text: opt.label });

  if (opt.kind === 'wrong') {
    recordUseOfSelf('wrong');
    S.trust = Math.max(5, S.trust - 4);
    S.mood = 'gruff';
    S.emailDone = true;
    S.emailUnlocked = false;
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
    S.emailThread.push({ who: 'client', text: opt.resp });
    S.emailFb = {
      kind: 'neg',
      note: '⚠️ Rangt svar (−4% Traust) — póstsamskiptunum lauk án nýs bjargráðs í morgun.'
    };
    SFX.crash();
  } else if (opt.kind === 'closed') {
    recordUseOfSelf('good');
    S.trust = Math.min(100, S.trust + 2);
    S.mood = 'thinking';
    S.emailDone = true;
    S.emailUnlocked = false;
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
    S.emailThread.push({ who: 'client', text: opt.resp });
    S.emailFb = {
      kind: 'pos',
      note: '✓ +2% Traust — Hlýtt svar, en lokað svar endaði póstinn áður en þið funduð bjargráð fyrir daginn.'
    };
    SFX.tap();
  } else {
    recordUseOfSelf('best');
    if (S.emailStep < talk.steps.length - 1) {
      S.trust = Math.min(100, S.trust + 1);
      S.emailStep++;
      const nextStep = talk.steps[S.emailStep];
      S.emailOptOrder = shuffleReplyOrder(nextStep.opts.length);
      S.mood = nextStep.mood || 'thinking';
      S.emailThread.push({ who: 'client', text: `${opt.resp} ${nextStep.clientLine}` });
      S.emailFb = { kind: 'pos', note: '✓ +1% Traust — Góð opin spurning! Nýtt svar barst í innhólfið.' };
      SFX.trait(S.emailStep);
    } else {
      S.trust = Math.min(100, S.trust + 4);
      S.mood = 'interested';
      if (!S.unlockedTools) S.unlockedTools = [];
      if (!S.unlockedTools.includes(talk.toolId)) S.unlockedTools.push(talk.toolId);
      if (!S.toolUnlockedDay) S.toolUnlockedDay = {};
      S.toolUnlockedDay[talk.toolId] = S.day;
      if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
      if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
      const toolObj = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === talk.toolId);
      S.emailDone = true;
      S.emailUnlocked = true;
      S.emailThread.push({ who: 'client', text: opt.resp });
      S.emailFb = {
        kind: 'pos',
        note: `🧰 VARANLEGT BJARGRÁÐ OPNAÐ (+4% Traust): <strong>${toolObj ? toolObj.name : talk.toolId}</strong> — ${toolObj ? toolObj.desc : 'Tiltækt 1× á dag á spilaborðinu!'}`
      };
      if (typeof SFX !== 'undefined') {
        if (SFX.levelUp) SFX.levelUp(); else SFX.win();
      }
    }
  }
  renderMorningEmail();
}

function cheatPickOpenEmailStep() {
  const talk = getActiveMorningEmail();
  if (!talk || S.emailDone) return;
  const stepObj = talk.steps[S.emailStep];
  if (!stepObj) return;
  const idx = stepObj.opts.findIndex(o => o.kind === 'open');
  if (idx >= 0) answerMorningEmailStep(idx);
}

function cheatFinishEmailTalk() {
  const talk = getActiveMorningEmail();
  if (!talk) return;
  let guard = 0;
  while (!S.emailDone && guard < 6) {
    cheatPickOpenEmailStep();
    guard++;
  }
}

function finishMorningEmail() {
  if (!S.morningEmailDoneDays) S.morningEmailDoneDays = [];
  if (!S.morningEmailDoneDays.includes(S.day)) S.morningEmailDoneDays.push(S.day);
  if (S.emailTalkId) {
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(S.emailTalkId)) S.attemptedMorningEmailIds.push(S.emailTalkId);
  }
  SFX.slam();
  startTable();
}

function renderMorningEmail() {
  const talk = getActiveMorningEmail();
  if (!talk) { finishMorningEmail(); return; }
  const portCv = document.getElementById('email-port');
  if (typeof drawCrtClientPortrait === 'function') drawCrtClientPortrait(portCv, S.mood || 'anxious', false);
  else drawClientPortrait(portCv, S.mood || 'anxious', false);

  const osLeft = document.getElementById('email-os-left');
  if (osLeft) osLeft.textContent = `INNHÓLF • DAGUR ${S.day} · KL. 07:45`;
  const trEl = document.getElementById('email-trust-pill');
  if (trEl) trEl.textContent = `TRAUST: ${S.trust}%`;

  const clientSlug = (ACTIVE_CLIENT.id || 'skjolstaedingur').toLowerCase();
  const fromEl = document.getElementById('email-from');
  if (fromEl) fromEl.innerHTML = `<strong>FRÁ:</strong> ${ACTIVE_CLIENT.name} &lt;${clientSlug}@heimili.is&gt;`;
  const subjEl = document.getElementById('email-subj');
  if (subjEl) subjEl.innerHTML = `<strong>EFNI:</strong> ${talk.topic}`;

  const stepNum = Math.min((S.emailStep || 0) + 1, talk.steps.length);
  const stepEl = document.getElementById('email-step-lbl');
  if (stepEl) stepEl.textContent = S.emailDone ? (S.emailUnlocked ? '✓ BJARGRÁÐ OPNAÐ' : 'PÓSTI LOKIÐ') : `SKILABOÐ ${stepNum}/${talk.steps.length}`;

  const devEl = document.getElementById('email-dev-btns');
  if (devEl) {
    devEl.innerHTML = !S.emailDone
      ? `<button onclick="cheatPickOpenEmailStep()" class="dev-quick-btn" title="Prófunartakki: velur opna svarið">⚡ Rétt svar</button><button onclick="cheatFinishEmailTalk()" class="dev-quick-btn" title="Prófunartakki: opnar bjargráðið strax">⚡ Opna bjargráð</button>`
      : '';
  }

  const threadEl = document.getElementById('email-thread');
  if (threadEl) {
    const msgs = S.emailThread || [];
    const visible = msgs.slice(-3); // Sýna nýjustu skilaboðin skýrt í CRT-glugganum (virkar frábærlega í síma!)
    threadEl.innerHTML = visible.map((m, i) => {
      const isLatest = i === visible.length - 1;
      const cls = m.who === 'ot' ? 'email-msg ot' : 'email-msg client';
      const sender = m.who === 'ot' ? `${S.playerName.toUpperCase()} (ÞÚ)` : ACTIVE_CLIENT.name.toUpperCase();
      return `<div class="${cls} ${isLatest ? 'latest' : ''}">
        <div class="email-msg-who">&gt; ${sender}:</div>
        <div class="email-msg-txt">${m.text}${isLatest && !S.emailDone ? '<span class="crt-cursor"></span>' : ''}</div>
      </div>`;
    }).join('') + (S.emailFb ? `<div class="email-crt-fb ${S.emailFb.kind}">${S.emailFb.note}</div>` : '');
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  const optsEl = document.getElementById('email-opts');
  if (!optsEl) return;
  if (S.emailDone) {
    optsEl.innerHTML = `<button onclick="finishMorningEmail()" class="cta-brass" style="width:100%;">▶ HEFJA DAG ${S.day} Á SPILABORÐINU</button>`;
    return;
  }

  const stepObj = talk.steps[Math.min(S.emailStep || 0, talk.steps.length - 1)];
  const order = (S.emailOptOrder && S.emailOptOrder.length === stepObj.opts.length) ? S.emailOptOrder : stepObj.opts.map((_, i) => i);
  optsEl.innerHTML = `<div class="email-reply-lbl mono">SVARA PÓSTI ${clientName('gen').toUpperCase()}:</div>` +
    order.map(origIdx => `<button onclick="answerMorningEmailStep(${origIdx})" class="choice-btn email-reply-btn">${stepObj.opts[origIdx].label}</button>`).join('');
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

function getCrisisSteps() {
  return (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.getCrisisTalk === 'function')
    ? (ACTIVE_CLIENT.getCrisisTalk(S) || [])
    : ((ACTIVE_CLIENT && ACTIVE_CLIENT.crisisTalk) || []);
}

function renderCrisisScreen() {
  const steps = getCrisisSteps();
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
  const steps = getCrisisSteps();
  const stepObj = steps[S.crisisStep]; if (!stepObj) return;
  const okIdx = stepObj.opts.findIndex(o => o.ok);
  if (okIdx >= 0) answerCrisisStep(okIdx);
}

function answerCrisisStep(origIdx) {
  const steps = getCrisisSteps();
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
    applyCopmReassessmentNumbers();
    if (mohostGradCheck().ok && copmGradOk()) { startFollowUpScene(); return; }
    S.phase = 'end'; S.endResult = 'timeout'; render(); return;
  }
  startFollowUpScene();
}

// ============================================================================
// 13.4 NÝI EFLINGARTÍMINN (1 SKREF: ÞÚ VELUR 2 LEIÐIR → SKJÓLSTÆÐINGUR VELUR 1
//      OG POPPAR STRAX UPP HVAÐ BREYTTIST + TEXTA AF HVERJU!)
// ============================================================================
let wsEvalBusy = false;
let wsEvalTimers = [];
function clearWsEvalTimers() {
  wsEvalTimers.forEach(t => clearTimeout(t));
  wsEvalTimers = [];
  wsEvalBusy = false;
}

function openWs(mode = 'hub') {
  clearWsEvalTimers();
  S.phase = 'workshop';
  S.wsMode = 'hub';
  S.wsStep = 'hub';
  S.wsTargetUid = null;
  S.wsProposals = [];
  S.wsHubProposals = [];
  S.wsChoiceReason = '';
  S.wsClientNote = '';
  S.wsResult = null;
  S.wsDone = false;
  SFX.tap(); render();
}

function toggleWsHubProposal(pathKey) {
  if (S.wsDone || wsEvalBusy) return;
  if (!S.wsHubProposals) S.wsHubProposals = [];
  const idx = S.wsHubProposals.indexOf(pathKey);
  if (idx >= 0) S.wsHubProposals.splice(idx, 1);
  else if (S.wsHubProposals.length < 2) S.wsHubProposals.push(pathKey);
  else S.wsHubProposals.splice(0, 1, pathKey);
  SFX.tap(); renderWorkshop();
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

function pickBestUsableAdvocacy() {
  const availAdvs = (ACTIVE_CLIENT.advocacyOpts || []).filter(a => a.unlockDay <= S.day && !(S.advocacyDone || []).includes(a.id));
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
  if (slips.length < 3) {
    slips.push({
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
    });
  }

  return slips.slice(0, 3);
}

function getWsOpeningQuote() {
  const sum = S.lastDaySummary || {};
  if (sum.maxLoadToday >= 85) {
    return `„Úff… dagurinn tók verulega á mig. Hvað af þessu úr deginum eigum við að taka fyrir saman?“`;
  }
  if (sum.curseSeenToday && sum.curseSeenToday.count > 0) {
    return `„Það truflaði mig hvað ${sum.curseSeenToday.name.toLowerCase()} þvældist fyrir í dag. Hvað viltu skoða með mér?“`;
  }
  return `„Dagurinn er að baki — hvað af þessu úr deginum í dag eigum við að vinna í saman?“`;
}

function submitWsHubProposals() {
  const props = S.wsHubProposals || [];
  if (props.length < 1 || S.wsDone || wsEvalBusy) return;

  const slips = buildIncidentSlipsForToday();
  const curses = (S.deck || []).filter(d => CARDS[d.id]?.type === 'curse');
  const { availAdvs, usable: usableAdv } = pickBestUsableAdvocacy();
  const adaptSlip = slips.find(s => s.key === 'adapt');
  const adaptCard = (adaptSlip && (S.deck || []).find(d => d.uid === adaptSlip.targetUid && !d.adapted)) || pickBestAdaptCardForClient();
  const coachSlip = slips.find(s => s.key === 'coach');
  const coachCurse = (coachSlip && (S.deck || []).find(d => d.uid === coachSlip.targetUid)) || pickBestCurseToRemove();
  const nextCh = S.day < S.maxDays ? getDailyChallenge(S.day + 1) : null;

  // Skjólstæðingurinn metur báða atvikamiðana þína út frá deginum, hindrunum og Trausti!
  const sum = S.lastDaySummary || {};
  const peak = sum.peakStrainEvent || null;
  const curseSeen = sum.curseSeenToday || null;
  const maxLoad = sum.maxLoadToday || 0;

  const scorePath = (p) => {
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
  };

  const sorted = [...props].sort((a, b) => scorePath(b) - scorePath(a));
  let chosen = sorted[0];
  const other = sorted[1];
  const advTrustTooLow = (other === 'advocate' || chosen === 'advocate') && availAdvs.length > 0 && !usableAdv;

  if (chosen === 'advocate' && !usableAdv) chosen = (other && scorePath(other) > 0) ? other : 'collab';
  if (chosen === 'coach' && !curses.length) chosen = (other && scorePath(other) > 0) ? other : 'collab';
  if (chosen === 'adapt' && !adaptCard) chosen = (other && scorePath(other) > 0) ? other : 'collab';

  const chosenSlip = slips.find(s => s.key === chosen) || slips[0] || null;
  const commitChoice = () => {
    clearWsEvalTimers();
    S.mood = 'interested';
    S.wsMode = chosen;
    S.wsTargetUid = null;

    if (chosen === 'adapt' && adaptCard) {
      executeAutoAdapt(adaptCard, nextCh, advTrustTooLow, chosenSlip);
      return;
    }
    if (chosen === 'advocate' && usableAdv) {
      executeAutoAdvocacy(usableAdv, nextCh, chosenSlip);
      return;
    }
    if (chosen === 'coach' && coachCurse) {
      executeAutoCoaching(coachCurse, nextCh, advTrustTooLow, chosenSlip);
      return;
    }
    executeAutoCollaborate(nextCh, advTrustTooLow, chosenSlip);
  };

  // M1: Stutt, lifandi val-spenna (~0,95 sek) á milli miðanna tveggja ef þeir eru sýnilegir á skjánum!
  const propsEl = document.getElementById('ws-props');
  const slipEls = propsEl && typeof propsEl.querySelectorAll === 'function'
    ? Array.from(propsEl.querySelectorAll('.ws-slip[data-key]'))
    : [];

  if (slipEls.length < 2 || props.length < 2) {
    commitChoice();
    return;
  }

  wsEvalBusy = true;
  const subBtn = document.getElementById('btn-ws-submit');
  if (subBtn) {
    subBtn.disabled = true;
    subBtn.textContent = `⏳ ${ACTIVE_CLIENT.name} metur atvikin...`;
  }

  const pickedSet = new Set(props);
  const pickedEls = slipEls.filter(el => pickedSet.has(el.dataset.key));
  const winEl = pickedEls.find(el => el.dataset.key === chosen) || pickedEls[0];
  const loseEl = pickedEls.find(el => el !== winEl) || pickedEls[1];

  // 1. Óvalinn miði rennur snyrtilega út af borðinu
  slipEls.forEach(el => {
    el.disabled = true;
    if (!pickedSet.has(el.dataset.key)) el.classList.add('dismissed');
  });

  // 2. Fókus hoppar stuttlega á milli valinna miða tveggja (smá spenna!)
  const hops = [
    { at: 100, el: loseEl },
    { at: 280, el: winEl },
    { at: 460, el: loseEl },
    { at: 650, el: winEl }
  ];
  hops.forEach((h, idx) => {
    wsEvalTimers.push(setTimeout(() => {
      pickedEls.forEach(e => e.classList.remove('evaluating'));
      if (h.el) h.el.classList.add('evaluating');
      if (typeof SFX !== 'undefined' && SFX.slotTick) SFX.slotTick(idx);
    }, h.at));
  });

  // 3. Læsa á sigurmiðanum & ýta hinum niður
  wsEvalTimers.push(setTimeout(() => {
    pickedEls.forEach(e => e.classList.remove('evaluating'));
    if (loseEl) loseEl.classList.add('rejected');
    if (winEl) winEl.classList.add('winner-lock');
    if (typeof SFX !== 'undefined' && SFX.slotStop) SFX.slotStop(2);
  }, 790));

  // 4. Framkvæma valið og sýna M2 niðurstöðuna!
  wsEvalTimers.push(setTimeout(() => {
    commitChoice();
  }, 1020));
}

function submitWsProposals() {
  submitWsHubProposals();
}

// 1. AÐLAGA (sjálfvirk framkvæmd + stimpill á atvikamiða + spila-popp!)
function executeAutoAdapt(inst, nextCh, rejectedAdvForTrust = false, slip = null) {
  const def = CARDS[inst.id];
  const beforeSt = getCardStats(inst);
  const stampKey = (nextCh && nextCh.cmopLens && ADAPT_META[nextCh.cmopLens])
    ? nextCh.cmopLens
    : (beforeSt.load >= 18 ? 'env' : 'occ');

  inst.adapted = true;
  inst.adaptType = stampKey;
  const afterSt = getCardStats(inst);
  const meta = ADAPT_META[stampKey];

  S.trust = Math.min(100, S.trust + 3);
  const mohoDomain = stampKey === 'env' ? 'env' : stampKey === 'occ' ? 'proc' : 'mot';
  applyMohostGain(mohoDomain, 3);

  let evoNote = '';
  if (def.isCopmGoal) {
    const r = addGoalEvolutionXp(def.goalId, 1);
    evoNote = r.evolved ? ' • Markmiðsspil þróaðist!' : ' • +1 í framvindu markmiðs';
  }
  if (!S.adaptLog) S.adaptLog = [];
  S.adaptLog.push(`${afterSt.name} (${meta.stamp})`);

  const trustLead = rejectedAdvForTrust ? 'Ég treysti mér ekki í málsvörn ennþá — en ' : '';
  const clientQuote = `„${trustLead}þetta atvik með <strong>${afterSt.name}</strong> sat mest í mér í dag. Ef við aðlögum það með <strong>${meta.name}</strong> fer ég mun öruggari af stað næst.“`;
  const domName = DOM_META[mohoDomain]?.short || '';

  S.wsTargetUid = inst.uid;
  S.wsResult = {
    mode: 'adapt',
    tone: 'teal',
    stampText: '✓ AÐLAGAÐ',
    pathLabel: 'Aðlaga',
    slip: slip || { clock: 'KL. 12:15', tag: 'LYKILVERK', tagCls: 'amber', art: def.art, title: afterSt.name, line: meta.desc, cmopLabel: 'AÐLAGA' },
    title: `${afterSt.name} (${meta.name})`,
    changeDesc: `<strong>Hvað breyttist:</strong> ${afterSt.name} fékk aðlögun (${meta.desc}) • +3% Traust • +3 ${domName}${evoNote}.`,
    clientQuote,
    cardUid: inst.uid,
    oldBase: beforeSt.base,
    oldLoad: beforeSt.load,
    newBase: afterSt.base,
    newLoad: afterSt.load,
    strengthKnown: afterSt.strengthKnown,
    animPlayed: false
  };
  S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${clientQuote}`;
  S.wsDone = true;
  SFX.win();
  renderWorkshop();
}

// 2. MÁLSVÖRN (sjálfvirk framkvæmd + stimpill á atvikamiða!)
function executeAutoAdvocacy(adv, nextCh, slip = null) {
  if (!S.advocacyDone) S.advocacyDone = [];
  if (!S.advocacyDone.includes(adv.id)) S.advocacyDone.push(adv.id);
  const tGain = adv.trustGain || 5;
  S.trust = Math.min(100, S.trust + tGain);
  const boostNotes = [];
  if (adv.mohoBoost) {
    Object.entries(adv.mohoBoost).forEach(([k, v]) => {
      applyMohostGain(k, v);
      if (DOM_META[k]) boostNotes.push(`+${v} ${DOM_META[k].short}`);
    });
  }
  if (!S.advocacyLog) S.advocacyLog = [];
  S.advocacyLog.push(adv.title);

  const clientQuote = `${adv.acceptResp}`;
  S.wsResult = {
    mode: 'advocate',
    tone: 'sky',
    stampText: '✓ MÁLSVÖRN',
    pathLabel: 'Málsvörn',
    slip: slip || { clock: 'KL. 19:30', tag: 'PRESSA', tagCls: 'sky', dossierCode: 'MÁL', title: adv.title, line: adv.sub, cmopLabel: 'MÁLSVÖRN' },
    title: adv.title,
    advSub: adv.sub,
    advBoostLine: `+${tGain}% Traust${boostNotes.length ? ` • ${boostNotes.join(' • ')}` : ''}`,
    changeDesc: `<strong>Hvað breyttist:</strong> ${adv.sub} • +${tGain}% Traust${boostNotes.length ? ` • ${boostNotes.join(', ')}` : ''}.`,
    clientQuote,
    animPlayed: false
  };
  S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${clientQuote}`;
  S.wsDone = true;
  SFX.win();
  renderWorkshop();
}

// 3. FRÆÐA & ÞJÁLFA (losar hindrun + stimpill á atvikamiða!)
function executeAutoCoaching(cInst, nextCh, rejectedAdvForTrust = false, slip = null) {
  const cDef = CARDS[cInst.id];
  S.deck = S.deck.filter(d => d.uid !== cInst.uid);
  S.trust = Math.min(100, S.trust + 4);
  applyMohostGain('vol', 3);
  if (!S.coachLog) S.coachLog = [];
  S.coachLog.push(cDef.name);

  const trustLead = rejectedAdvForTrust ? 'Ég treysti mér ekki í málsvörn ennþá — en ' : '';
  const clientQuote = `„${trustLead}það léttir ótrúlega mikið að taka <strong>${cDef.name}</strong> fyrir — þegar við ræðum þetta hreint út stjórnar þetta mér ekki lengur.“`;

  S.wsResult = {
    mode: 'coach',
    tone: 'rose',
    stampText: '✓ UNNIÐ BURT',
    pathLabel: 'Fræða & Þjálfa',
    slip: slip || { clock: 'KL. 16:00', tag: 'HINDRUN', tagCls: 'rose', art: cDef.art || 'curse', title: cDef.name, line: 'Fjarlægt úr stokknum.', cmopLabel: 'FRÆÐA & ÞJÁLFA' },
    title: `Hindrun unnin burt: ${cDef.name}`,
    changeDesc: `<strong>Hvað breyttist:</strong> Hindrunarspilið <strong>${cDef.name}</strong> var fjarlægt úr stokknum • +4% Traust • +3 Hvatning.`,
    clientQuote,
    removedCardId: cInst.id,
    animPlayed: false
  };
  S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${clientQuote}`;
  S.wsDone = true;
  SFX.win();
  renderWorkshop();
}

// 4. SAMSTARF — S1: SKÝR MORGUNÁÆTLUN (2 lotur með +1 auka spili + COPM markmið í 1. hönd!)
function executeAutoCollaborate(nextCh, rejectedAdvForTrust = false, slip = null) {
  S.trust = Math.min(100, S.trust + 4);
  if (!S.enablementNextDay) S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
  S.enablementNextDay.bonusHandRounds = Math.max(S.enablementNextDay.bonusHandRounds || 0, 2);
  S.enablementNextDay.guaranteeCopmGoal = true;
  const g0 = (S.copmActiveGoals || [])[0];
  let evoNote = '';
  if (g0) {
    const r = addGoalEvolutionXp(g0.id, 1);
    evoNote = r.evolved ? ' • Markmiðsspil þróaðist!' : ' • +1 í framvindu markmiðs';
  }
  const goalName = (g0 && (CARDS[g0.id]?.name || g0.name)) || 'COPM-markmiðsspilið';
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
    changeDesc: `<strong>Hvað breyttist:</strong> Fyrstu <strong>2 loturnar</strong> á morgun fá <strong>+1 auka spil á hendi</strong> + <strong>${goalName}</strong> kemur örugglega í 1. hönd • +4% Traust${evoNote}.`,
    clientQuote,
    animPlayed: false
  };
  S.wsClientNote = `<strong>${ACTIVE_CLIENT.name}:</strong> ${clientQuote}`;
  S.wsDone = true;
  SFX.win();
  renderWorkshop();
}

function buildSlipElement(slip, isPicked, isResult = false, stampText = '', idx = 0) {
  const btn = document.createElement(isResult ? 'div' : 'button');
  if (!isResult) btn.type = 'button';
  const tilts = ['-0.9deg', '0.8deg', '-0.5deg'];
  btn.dataset.key = slip.key || '';
  btn.className = `ws-slip tone-${slip.key || 'adapt'} ${isPicked ? 'picked' : ''} ${isResult ? 'is-result' : ''}`;
  if (!isResult) {
    if (btn.style && typeof btn.style.setProperty === 'function') {
      btn.style.setProperty('--slip-tilt', tilts[idx % tilts.length]);
    }
    btn.onclick = () => toggleWsHubProposal(slip.key);
  }

  const thumbHtml = slip.art
    ? `<div class="ws-slip-thumb"><div class="ws-slip-art"></div></div>`
    : `<div class="ws-slip-thumb dossier mono">${slip.dossierCode || 'AT'}</div>`;

  btn.innerHTML = `
    <span class="ws-paperclip" aria-hidden="true"></span>
    ${!isResult && isPicked ? `<span class="ws-picked-pill mono">✓ VALIÐ</span>` : ''}
    <div class="ws-slip-top mono">
      <span class="ws-slip-clock">${slip.clock}</span>
      <span class="ws-slip-tag ${slip.tagCls || ''}">${slip.tag}</span>
    </div>
    <div class="ws-slip-body">
      ${thumbHtml}
      <div class="ws-slip-copy">
        <div class="ws-slip-title">${slip.title}</div>
        <div class="ws-slip-line">${slip.line}</div>
      </div>
    </div>
    <div class="ws-slip-foot mono">
      <span class="ws-slip-stake">${slip.stake || ''}</span>
      <span class="ws-slip-cmop">${slip.cmopLabel}</span>
    </div>
    ${isResult && stampText ? `<div class="ws-slip-stamp tone-${slip.key || 'adapt'} px">${stampText}</div>` : ''}
  `;

  if (slip.art) {
    const artTarget = btn.querySelector('.ws-slip-art');
    if (artTarget) {
      if (typeof renderCardArtInto === 'function') renderCardArtInto(artTarget, slip.art);
      else if (typeof drawArt === 'function') {
        artTarget.innerHTML = '<canvas width="24" height="24"></canvas>';
        drawArt(artTarget.querySelector('canvas'), slip.art);
      }
    }
  }
  return btn;
}

function renderWorkshop() {
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  const g = document.getElementById('ws-grid'), sub = document.getElementById('ws-sub');
  const cBox = document.getElementById('ws-client-box'), propsEl = document.getElementById('ws-props');
  const subBtn = document.getElementById('btn-ws-submit'), nextBtn = document.getElementById('btn-nextday');
  g.innerHTML = ''; propsEl.innerHTML = ''; propsEl.classList.add('hidden'); subBtn.classList.add('hidden');
  cBox.classList.add('hidden'); nextBtn.classList.add('hidden');
  nextBtn.onclick = afterWorkshopDone;

  const nextDayBtnText = S.pendingCopmReassess
    ? `📋 COPM ENDURMAT (DAGUR ${S.day + 1}) ▶`
    : `☀️ ÁFRAM Í DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶`;

  if (S.wsDone) {
    const res = S.wsResult;
    sub.innerHTML = `
      <div class="ws-client-header">
        <div class="ws-mini-port"><canvas id="ws-mini-port-cv" width="64" height="64"></canvas></div>
        <div class="ws-client-speech">${S.wsClientNote || ''}</div>
      </div>`;
    drawClientPortrait(document.getElementById('ws-mini-port-cv'), 'interested', false);

    if (res) {
      const stage = document.createElement('div');
      stage.className = `ws-result-stage ${!res.animPlayed ? 'slam-shake' : ''}`;

      if (res.slip) {
        stage.appendChild(buildSlipElement(res.slip, true, true, res.stampText || '✓ LOKIÐ'));
      }

      if (res.mode === 'adapt' && res.cardUid) {
        const updated = S.deck.find(d => d.uid === res.cardUid);
        if (updated) {
          const showBefore = !res.animPlayed;
          const cardEl = makeCardEl(updated, () => {}, `copm-card-pop ${showBefore ? 'ws-card-flip-in' : ''}`);
          const fmtL = (v) => (v > 0 ? `+${v}%` : `${v}%`);
          const loadEl = cardEl.querySelector('.vc-load');
          const statEl = cardEl.querySelector('.vc-stat');
          if (showBefore) {
            if (loadEl) {
              loadEl.textContent = fmtL(res.oldLoad);
              loadEl.classList.toggle('cool', res.oldLoad <= 0);
            }
            if (statEl && res.strengthKnown) {
              statEl.textContent = statEl.textContent.replace(/★\d+/, `★${res.oldBase}`);
            }
          }
          stage.appendChild(cardEl);

          if (!res.animPlayed) {
            res.animPlayed = true;
            setTimeout(() => {
              if (loadEl) {
                loadEl.textContent = fmtL(res.newLoad);
                loadEl.classList.toggle('cool', res.newLoad <= 0);
                loadEl.classList.add('stat-morph-flash');
              }
              if (statEl && res.strengthKnown) {
                statEl.textContent = statEl.textContent.replace(/★\d+/, `★${res.newBase}`);
                statEl.classList.add('stat-morph-flash');
              }
              cardEl.classList.add('card-morph-glow');
              if (typeof FX !== 'undefined' && FX.burstEl) FX.burstEl(cardEl, '#2dd4bf', 24, 6.2, true);
              if (typeof SFX !== 'undefined' && SFX.star) SFX.star(2);
            }, 460);
          }
        }
      } else if (res.mode === 'coach' && res.removedCardId && CARDS[res.removedCardId]) {
        const ripWrap = document.createElement('div');
        ripWrap.className = `ws-curse-rip-stage ${!res.animPlayed ? 'do-rip' : 'ripped'}`;
        const fakeInst = { uid: 'removed_fx', id: res.removedCardId, adapted: false };
        const leftHalf = document.createElement('div');
        leftHalf.className = 'ws-rip-half left';
        leftHalf.appendChild(makeCardEl(fakeInst, () => {}));
        const rightHalf = document.createElement('div');
        rightHalf.className = 'ws-rip-half right';
        rightHalf.appendChild(makeCardEl(fakeInst, () => {}));
        const tearFlash = document.createElement('div');
        tearFlash.className = 'ws-rip-stamp px';
        tearFlash.textContent = '✖ UNNIÐ BURT';
        ripWrap.appendChild(leftHalf);
        ripWrap.appendChild(rightHalf);
        ripWrap.appendChild(tearFlash);
        stage.appendChild(ripWrap);

        if (!res.animPlayed) {
          res.animPlayed = true;
          setTimeout(() => {
            if (typeof FX !== 'undefined' && FX.burstEl) FX.burstEl(ripWrap, '#fb7185', 26, 6.4, true);
            if (typeof SFX !== 'undefined') {
              if (SFX.shatter) SFX.shatter(); else SFX.win();
            }
          }, 340);
        }
      } else if (res.mode === 'advocate') {
        const sealCard = document.createElement('div');
        sealCard.className = 'ws-adv-seal-card';
        sealCard.innerHTML = `
          <div class="ws-wax-seal px">★<br>MÁL</div>
          <div class="ws-adv-seal-body">
            <div class="ws-adv-seal-kicker mono">MÁLSVÖRN VIRKJUÐ</div>
            <div class="ws-adv-seal-title">${res.title}</div>
            <div class="ws-adv-seal-boost mono">${res.advBoostLine || ''}</div>
          </div>
        `;
        stage.appendChild(sealCard);
        if (!res.animPlayed) {
          res.animPlayed = true;
          setTimeout(() => {
            if (typeof FX !== 'undefined' && FX.burstEl) FX.burstEl(sealCard, '#38bdf8', 22, 5.8, true);
          }, 300);
        }
      } else if (res.mode === 'collab') {
        const planCard = document.createElement('div');
        planCard.className = 'ws-collab-plan-card';
        planCard.innerHTML = `
          <div class="ws-collab-badge px">2 LOTUR</div>
          <div class="ws-collab-copy">
            <div class="ws-collab-title">Morgunáætlun á morgun</div>
            <div class="ws-collab-pills mono">
              <span>+1 SPIL Á HENDI (LOTUR 1–2)</span>
              <span>★ ${res.goalName || 'COPM-MARKMIÐ'} Í 1. HÖND</span>
            </div>
          </div>
        `;
        stage.appendChild(planCard);
        if (!res.animPlayed) {
          res.animPlayed = true;
          setTimeout(() => {
            if (typeof FX !== 'undefined' && FX.burstEl) FX.burstEl(planCard, '#4ade80', 22, 5.6, true);
          }, 300);
        }
      } else if (!res.animPlayed) {
        res.animPlayed = true;
        setTimeout(() => {
          if (typeof FX !== 'undefined' && FX.burstEl) FX.burstEl(stage, '#4ade80', 18, 5.2, false);
        }, 280);
      }

      const ban = document.createElement('div');
      ban.className = 'card-change-banner pos show';
      ban.innerHTML = `<div style="font-size:12px; line-height:1.42;">${res.changeDesc}</div>`;
      stage.appendChild(ban);
      g.appendChild(stage);
    }

    nextBtn.classList.remove('hidden');
    nextBtn.textContent = nextDayBtnText;
    return;
  }

  // X2: 2–3 ÁÞREIFANLEGIR ATVIKAMIÐAR ÚR DEGINUM Í DAG MEÐ BRÉFAKLEMMU (klemma fer af þegar þú velur!)
  const slips = buildIncidentSlipsForToday();
  const picked = S.wsHubProposals || [];
  const needCount = Math.min(2, slips.length);

  sub.innerHTML = `
    <div class="ws-client-header">
      <div class="ws-mini-port"><canvas id="ws-mini-port-cv" width="64" height="64"></canvas></div>
      <div class="ws-client-speech"><strong>${ACTIVE_CLIENT.name}:</strong> ${getWsOpeningQuote()}</div>
    </div>
    <div class="ws-subtle-note">Tíminn á Færibandinu er stuttur — taktu ${needCount} atvik úr bunkanum (${picked.length}/${needCount}).</div>
  `;
  drawClientPortrait(document.getElementById('ws-mini-port-cv'), S.mood || 'thinking', false);

  propsEl.className = 'ws-slips-stack';
  propsEl.classList.remove('hidden');
  slips.forEach((sl, idx) => {
    propsEl.appendChild(buildSlipElement(sl, picked.includes(sl.key), false, '', idx));
  });

  subBtn.classList.remove('hidden');
  subBtn.disabled = picked.length < needCount;
  subBtn.textContent = picked.length >= needCount
    ? `Ræða þessi ${needCount} atvik við ${clientName('acc')} ▶`
    : `Veldu ${needCount} atvik (${picked.length}/${needCount})`;
}

function afterWorkshopDone() { startNextDay(); }

let endDropCurtainTimer = null;

function dismissDropoutCurtain() {
  if (endDropCurtainTimer) { clearTimeout(endDropCurtainTimer); endDropCurtainTimer = null; }
  const card = document.getElementById('end-card');
  if (card) card.classList.remove('is-hidden-for-curtain');
  const stamp = document.getElementById('end-stamp');
  if (stamp) { stamp.style.animation = 'none'; void stamp.offsetWidth; stamp.style.animation = ''; }
  const cur = document.getElementById('end-drop-curtain');
  if (!cur || cur.classList.contains('hidden')) return;
  cur.classList.add('fading');
  setTimeout(() => { cur.classList.add('hidden'); cur.classList.remove('fading'); }, 300);
}

function renderEnd() {
  const scr = document.getElementById('scr-end');
  const sun = document.getElementById('end-sunburst');
  const cur = document.getElementById('end-drop-curtain');
  const stamp = document.getElementById('end-stamp');
  const portTag = document.getElementById('end-port-tag');
  const kicker = document.getElementById('end-kicker');
  const t = document.getElementById('end-title');
  const sub = document.getElementById('end-sub');
  const b = document.getElementById('end-body');
  const card = document.getElementById('end-card');

  if (endDropCurtainTimer) { clearTimeout(endDropCurtainTimer); endDropCurtainTimer = null; }
  if (cur) { cur.classList.add('hidden'); cur.classList.remove('fading'); }
  if (card) card.classList.remove('is-hidden-for-curtain');
  if (sun && typeof stopPixelSunburst === 'function') stopPixelSunburst(sun);

  const isGrad = S.endResult === 'graduated';
  const isDrop = S.endResult === 'dropout';
  const isGold = isGrad && !!S.coreProjectDone;

  // Ef Brottfall í fyrsta skipti: fela skýrsluna OG sýna tjaldið STRAX áður en nokkuð teiknast undir!
  const firstPlay = !S.endAnimPlayed;
  if (isDrop && firstPlay) {
    if (card) card.classList.add('is-hidden-for-curtain');
    if (cur) {
      const cSub = document.getElementById('end-drop-curtain-sub');
      if (cSub) cSub.textContent = `${ACTIVE_CLIENT.name} lokaði hurðinni á eftir sér á Degi ${S.day}. Stóllinn í viðtalsherberginu er tómur.`;
      cur.classList.remove('hidden', 'fading');
    }
  }

  if (scr) {
    scr.classList.remove('is-grad', 'is-gold', 'is-dropout', 'is-timeout');
    scr.classList.add(isGrad ? 'is-grad' : isDrop ? 'is-dropout' : 'is-timeout');
    if (isGold) scr.classList.add('is-gold');
  }
  if (sun) sun.classList.toggle('hidden', !isGrad);
  if (portTag) {
    portTag.classList.toggle('hidden', !isDrop);
    if (isDrop) portTag.textContent = 'BROTTFALL';
  }

  drawClientPortrait(document.getElementById('end-port'), isGrad ? 'interested' : isDrop ? 'anxious' : 'tired', false);

  // 1. MOHOST Fyrir -> Eftir kubbar
  const initM = (ACTIVE_CLIENT && ACTIVE_CLIENT.mohostInit) || { vol: 34, pat: 34, comm: 36, proc: 50, mot: 22, env: 24 };
  const mohoCellsHtml = MOHOST_KEYS.map(k => {
    const startCode = riaf(initM[k] ?? 34);
    const endVal = Math.round(S.mohost[k] ?? 34);
    const endLv = mohoLevel(endVal);
    const cls = endLv.code === 'F' ? 'great' : endLv.code === 'A' ? 'ok' : 'weak';
    const arrowCol = endLv.code === 'F' ? '#b45309' : endLv.code === 'A' ? '#15803d' : '#be123c';
    return `<div class="end-moho-cell ${cls}">
      <div class="end-moho-name">${DOM_META[k].icon} ${DOM_META[k].short}</div>
      <div class="end-moho-delta" style="color:${arrowCol};">${startCode} → ${endLv.code}</div>
    </div>`;
  }).join('');

  // 2. COPM 1-10 framfarastikur
  const pInit = S.copmInitPerf ?? S.copmInit ?? 2.5;
  const sInit = S.copmInitSat ?? S.copmInit ?? 2.5;
  const pNow = S.copmPerf ?? pInit;
  const sNow = S.copmSat ?? sInit;
  const pGain = copmGainPerf();
  const sGain = copmGainSat();
  const copmGoalsLine = (S.copmActiveGoals || []).length
    ? `<div class="end-chips" style="margin-top:8px;">${S.copmActiveGoals.map(g => {
        const gDef = getGoalDef(g.id);
        const stLbl = ['I', 'II', 'III'][Math.max(0, (g.stage || 1) - 1)];
        return `<span class="end-chip ${g.stage >= 3 ? 'gold' : 'teal'}">🎯 ${(gDef && gDef.title) || g.id} (Stig ${stLbl})</span>`;
      }).join('')}</div>`
    : '';

  const metricsHtml = `
    <div class="end-metrics-row">
      <div class="end-panel">
        <div class="end-panel-title mono">MOHOST (6 svið • Fyrir → Eftir)</div>
        <div class="end-moho-grid">${mohoCellsHtml}</div>
      </div>
      <div class="end-panel">
        <div class="end-panel-title mono">COPM (1–10 kvarði • Markmið ≥ +2,0)</div>
        <div class="end-copm-stack">
          <div>
            <div class="end-copm-row-head">
              <span>Framkvæmd</span>
              <span>${pInit.toFixed(1).replace('.', ',')} → <strong>${pNow.toFixed(1).replace('.', ',')}</strong> (${pGain >= 0 ? '+' : ''}${pGain.toFixed(1).replace('.', ',')})</span>
            </div>
            <div class="end-copm-track">
              <div class="end-copm-fill ${pGain < 2 ? 'low' : ''}" style="width:${Math.min(100, Math.round(pNow * 10))}%;"></div>
              <div class="end-copm-init-mark" style="left:${Math.min(98, Math.round(pInit * 10))}%;"></div>
            </div>
          </div>
          <div>
            <div class="end-copm-row-head">
              <span>Ánægja</span>
              <span>${sInit.toFixed(1).replace('.', ',')} → <strong>${sNow.toFixed(1).replace('.', ',')}</strong> (${sGain >= 0 ? '+' : ''}${sGain.toFixed(1).replace('.', ',')})</span>
            </div>
            <div class="end-copm-track">
              <div class="end-copm-fill sat ${sGain < 2 ? 'low' : ''}" style="width:${Math.min(100, Math.round(sNow * 10))}%;"></div>
              <div class="end-copm-init-mark" style="left:${Math.min(98, Math.round(sInit * 10))}%;"></div>
            </div>
          </div>
        </div>
        ${copmGoalsLine}
      </div>
    </div>`;

  // 3. 7-daga tímalína
  const histByDay = {};
  (S.dayHistory || []).forEach(h => { histByDay[h.day] = h; });
  const maxD = S.maxDays || 7;
  const timelineHtml = `
    <div class="end-panel">
      <div class="end-panel-title mono">Vikudagbók (${ACTIVE_CLIENT.name} • D1–D${maxD})</div>
      <div class="end-timeline">
        ${Array.from({ length: maxD }, (_, i) => {
          const d = i + 1;
          const h = histByDay[d];
          if (!h) return `<div class="end-day-pill todo">D${d}<br>—</div>`;
          if (h.outcome === 'relapse') return `<div class="end-day-pill rel">D${d}<br>💥 Baksl.</div>`;
          if (h.outcome === 'zone_win' || h.outcome === 'win') return `<div class="end-day-pill win">D${d}<br>🏆 Sigur</div>`;
          if (h.outcome === 'engagement') return `<div class="end-day-pill eng">D${d}<br>🌊 Þáttt.</div>`;
          return `<div class="end-day-pill flat">D${d}<br>⏸ Rólegt</div>`;
        }).join('')}
      </div>
    </div>`;

  // 4. Iðjuþjálfaskjöldur & verkfærakubbar
  const uos = getUseOfSelfSummary();
  const cpTitle = ACTIVE_CLIENT.coreProject ? ACTIVE_CLIENT.coreProject.title : 'Kjarnaverkefni';
  const cpChip = S.coreProjectDone
    ? `<span class="end-chip gold">🏆 ${cpTitle} (Lokið 3/3!)</span>`
    : S.coreProjectUnlocked
    ? `<span class="end-chip">✨ ${cpTitle} (${S.coreProjectSteps}/${ACTIVE_CLIENT.coreProject.maxSteps})</span>`
    : `<span class="end-chip">✨ Kjarnaverkefni: Óuppgötvað</span>`;
  const toolChips = (S.unlockedTools || [])
    .map(id => (ACTIVE_CLIENT.copingTools || []).find(x => x.id === id))
    .filter(Boolean)
    .map(tl => `<span class="end-chip teal">${tl.icon || '🧰'} ${tl.name}</span>`)
    .join('');
  const advChips = (S.advocacyLog || []).map(a => `<span class="end-chip gold">📢 ${a}</span>`).join('');
  const adaptChips = (S.adaptLog || []).slice(0, 4).map(a => `<span class="end-chip">🛠️ ${a}</span>`).join('');
  const coachChips = (S.coachLog || []).slice(0, 3).map(c => `<span class="end-chip">🧭 ${c}</span>`).join('');

  const otPanelHtml = `
    <div class="end-panel">
      <div class="end-panel-title mono">Meðferðarstíll &amp; Lykilverkfæri (CMOP-E)</div>
      <div style="font-size:12.5px; line-height:1.45;">
        <strong>Therapeutic Use of Self:</strong> <strong style="color:${uos.col};">${uos.style}</strong> — ${uos.note}
      </div>
      <div class="end-chips">${cpChip}${advChips}${toolChips}${adaptChips}${coachChips}</div>
    </div>`;

  const bossLine = (typeof ACTIVE_CLIENT.endBossMemo === 'function')
    ? ACTIVE_CLIENT.endBossMemo(S, S.endResult)
    : (isGrad
      ? `📩 YFIRMAÐUR: „Tölurnar komu vel út hjá ${clientName('dat')}, ${S.playerName}. Næsti skjólstæðingur er þegar mættur á biðstofuna.“`
      : isDrop
      ? `📩 YFIRMAÐUR: „${ACTIVE_CLIENT.name} færður af listanum án útskriftar. Næsta tilvísun bíður þegar í innhólfi þínu.“`
      : `📩 YFIRMAÐUR: „Sjö dagar eru liðnir, ${S.playerName}. Við höfum ekki svigrúm fyrir framlengingu — mál flutt af listanum.“`);

  S.endAnimPlayed = true;

  const bottomPairHtml = `<div class="end-bottom-row">${timelineHtml}${otPanelHtml}</div>`;

  if (isGrad) {
    if (sun && typeof startPixelSunburst === 'function') {
      startPixelSunburst(sun, isGold
        ? { color: '#eab308', color2: '#fef08a', starColor: '#fef9c3', rays: 16, alpha: 0.34, cyRatio: 0.42, intervalMs: 130, stepRad: 0.045 }
        : { color: '#34d399', color2: '#ecc26c', starColor: '#ecfdf5', rays: 14, alpha: 0.24, cyRatio: 0.42, intervalMs: 140, stepRad: 0.04 });
    }
    if (stamp) {
      stamp.className = `end-stamp px ${isGold ? 'gold' : 'grad'}`;
      stamp.textContent = isGold ? '★ GULL-ÚTSKRIFT ★' : '✓ ÚTSKRIFAÐUR';
    }
    if (kicker) kicker.textContent = `ÚTSKRIFTARSKÍRTEINI • DAGUR ${S.day}/${S.maxDays} • TRAUST ${S.trust}%`;
    if (t) {
      t.textContent = isGold
        ? `🏆 GULL-ÚTSKRIFT: ${ACTIVE_CLIENT.name.toUpperCase()}!`
        : `🎓 ÚTSKRIFT: ${ACTIVE_CLIENT.name.toUpperCase()} NÁÐI MARKMIÐUM!`;
      t.style.color = isGold ? '#92400e' : '#15803d';
    }
    if (sub) {
      sub.innerHTML = `<strong>Vel gert, ${S.playerName}!</strong> Öll 6 MOHOST-sviðin í <strong>A/F (≥2 F)</strong> og <strong>COPM +${copmGain()}</strong> á 1–10 kvarða!`;
    }
    const epTxt = (typeof ACTIVE_CLIENT.epilogue === 'function')
      ? ACTIVE_CLIENT.epilogue(S)
      : (isGold
        ? `${ACTIVE_CLIENT.name} hélt áfram á eigin forsendum eftir útskrift — með bæði nýjar venjur og sterka innri merkingu að leiðarljósi.`
        : `${ACTIVE_CLIENT.name} nýtir bjargráðin og aðlaganirnar í daglegu lífi og heldur góðu jafnvægi án ofálags.`);
    const epHtml = `
      <div class="end-epilogue-box ${isGold ? 'gold' : ''}">
        <div class="end-epilogue-lbl mono">✨ 6 VIKUM SÍÐAR…</div>
        <div class="end-epilogue-txt">${epTxt}</div>
      </div>`;
    b.innerHTML = `${epHtml}${metricsHtml}${bottomPairHtml}<div class="end-boss-memo">${bossLine}</div>`;

    if (firstPlay) {
      SFX.win();
      setTimeout(() => { if (SFX.slam) SFX.slam(); }, 220);
      if (typeof FX !== 'undefined' && typeof FX.burstEl === 'function') {
        const pw = document.getElementById('end-port-wrap');
        setTimeout(() => { if (pw) FX.burstEl(pw, isGold ? '#facc15' : '#4ade80', 34, 7.2, true); }, 180);
        setTimeout(() => { if (stamp) FX.burstEl(stamp, '#ecc26c', 28, 6.5, true); }, 380);
        if (isGold) {
          setTimeout(() => { if (card) FX.burstEl(card, '#38bdf8', 32, 6.8, true); }, 650);
        }
      }
    }
  } else if (isDrop) {
    if (stamp) {
      stamp.className = 'end-stamp px dropout';
      stamp.textContent = 'MÁLI LOKAÐ • BROTTFALL';
    }
    if (kicker) kicker.textContent = `BROTTFALLSSKÝRSLA • DAGUR ${S.day}/${S.maxDays} • TRAUST ${S.trust}%`;
    if (t) {
      t.textContent = `✖ ${ACTIVE_CLIENT.name.toUpperCase()} HÆTTI Í MEÐFERÐ`;
      t.style.color = '#9f1239';
    }
    const causeReason = S.trust <= 10
      ? `Traust hrundi niður í <strong>${S.trust}%</strong> — meðferðarsambandið rofnaði áður en við náðum að byggja öryggi.`
      : S.relapses >= S.maxRelapses
      ? `<strong>${S.relapses}× ofálag (100%)</strong> á sömu vikunni — mörkin voru ítrekað brotin og trú ${clientName('gen')} á eigin getu gaf sig.`
      : `Krísusamtalið við útidyrnar tókst ekki — ${ACTIVE_CLIENT.name} upplifði að ekki væri hlustað á þarfir sínar og mörk.`;
    const clinicalTip = S.trust <= 10
      ? 'Ábending: Forðastu dómhörð/stjórnsöm viðtalssvör og óhentug spil sem ganga þvert á áhugamál og félagsþörf skjólstæðings.'
      : 'Ábending: Stöðvaðu í Flæðissvæðinu (50–99%), nýttu Ró-spil (🌿) og Bjargráð til að forðast 100% bakslag, og hlustaðu djúpt í krísusamtalinu.';
    if (sub) sub.textContent = `${ACTIVE_CLIENT.name} gekk út af Færibandinu áður en vikunni lauk.`;

    const dq = typeof ACTIVE_CLIENT.dropoutQuote === 'function'
      ? ACTIVE_CLIENT.dropoutQuote(S.playerName)
      : `„Heyrðu ${S.playerName}… ég held þetta sé bara búið hjá mér.“`;

    b.innerHTML = `
      <div class="end-autopsy-box">
        <div class="end-autopsy-lbl mono">⚠️ KLÍNÍSK KRUFNING — HVAÐ GERÐIST?</div>
        <div class="end-autopsy-txt">${causeReason}<br><span style="color:#fecdd3; font-size:11.5px; display:inline-block; margin-top:3px;">${clinicalTip}</span></div>
      </div>
      <div class="end-quote-torn"><strong>Síðustu orð ${clientName('gen')}:</strong> ${dq}</div>
      ${metricsHtml}
      ${bottomPairHtml}
      <div class="end-boss-memo cold">${bossLine}</div>`;

    if (firstPlay) {
      SFX.crash();
      if (FX && FX.haptic) FX.haptic([60, 40, 110]);
      setTimeout(() => { if (SFX.slam) SFX.slam(); }, 340);
      endDropCurtainTimer = setTimeout(() => dismissDropoutCurtain(), 2200);
    }
  } else {
    if (stamp) {
      stamp.className = 'end-stamp px timeout';
      stamp.textContent = '⏳ TÍMI ÚTRUNNINN';
    }
    if (kicker) kicker.textContent = `LOKASKÝRSLA • DAGUR ${S.maxDays}/${S.maxDays} • TRAUST ${S.trust}%`;
    if (t) {
      t.textContent = `⏳ TÍMINN RANN ÚT Á FÆRIBANDINU`;
      t.style.color = '#b45309';
    }
    const mChk = mohostGradCheck();
    const missingParts = [];
    if (!mChk.ok) missingParts.push('MOHOST náði ekki öllum 6 sviðum í A/F (≥2 F)');
    if (!copmGradOk()) missingParts.push('COPM náði ekki +2,0 bætingu á bæði Framkvæmd og Ánægju');
    if (sub) {
      sub.innerHTML = `Sjö dagar liðu án útskriftar: <strong>${missingParts.join(' • ') || 'Útskriftarskilyrði ekki uppfyllt'}</strong>.`;
    }
    b.innerHTML = `
      <div class="end-epilogue-box">
        <div class="end-epilogue-lbl mono">📋 KLÍNÍSK HUGLEIÐING</div>
        <div class="end-epilogue-txt">Nýttu <strong>50–99% Flæðissvæðið</strong> fyrir 3× MOHOST-bata, þróaðu COPM-markmiðin upp í Stig II–III og nýttu CMOP-E Eflingartímann á hverju kvöldi til að ná útskrift fyrir lok Dags 7!</div>
      </div>
      ${metricsHtml}
      ${bottomPairHtml}
      <div class="end-boss-memo">${bossLine}</div>`;
    if (firstPlay) SFX.crash();
  }
}
