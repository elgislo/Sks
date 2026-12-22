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

