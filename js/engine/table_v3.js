// ============================================================================
// SPILABORÐIÐ v3 — MOBILE-FIRST VERKSTÆÐI MEÐ MOHOST-SEXHYRNINGI,
// LÓÐRÉTTUM HITAMÆLI, DRAG-AND-DROP, TAP-TO-FOCUS & FLIP (js/engine/table_v3.js)
// ============================================================================
(() => {
  const SEG_COUNT = 16;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const cardEls = new Map(); // uid -> HTMLElement
  let focusUid = null;
  let focusOpenedAt = 0;
  let dragState = null;
  let longPressTimer = null;
  let hotSparkTimer = null;
  let corruptTimer = null;
  let corruptBurst = 0;
  let corruptTick = 0;
  let listenersBound = false;
  let lastSceneKey = '';

  const byId = id => document.getElementById(id);

  // ==========================================================================
  // HAND / SLOT / SELECTION HELPERS
  // ==========================================================================
  function getMaxPickCount() {
    const tv = S && S.tv2;
    if (!tv) return 3;
    return (tv.challenge.ruleType === 'max2' && !tv.ruleMuted && !tv.ruleMutedAllDay) ? 2 : 3;
  }

  function getTargetHandSize() {
    const tv = S && S.tv2;
    if (!tv) return 5;
    const ruleActive = tv.challenge.ruleType === 'smallHand' && !tv.ruleMuted && !tv.ruleMutedAllDay;
    const base = ruleActive ? 4 : 5;
    const collabBonus = (tv.collabHandRoundsLeft || 0) > 0 ? 1 : 0;
    return base + (tv.momentumActive ? 1 : 0) + (tv.bonusDrawNext || 0) + collabBonus;
  }

  function getSelectedUids() {
    const tv = S && S.tv2;
    if (!tv || !tv.slots) return [];
    return tv.slots.filter(Boolean);
  }

  function syncSelectedFromSlots() {
    if (!S || !S.tv2) return;
    S.tv2.selected = getSelectedUids();
  }

  function findInst(uid) {
    return (S && S.hand || []).find(h => h.uid === uid) || null;
  }

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function drawHandV3(count) {
    const maxH = Math.min(7, Math.max(4, count));
    let cursesInHand = S.hand.filter(h => CARDS[h.id]?.type === 'curse').length;
    while (S.hand.length < maxH) {
      if (S.drawPile.length === 0) {
        if (S.discard.length === 0) break;
        S.drawPile = shuffleArray(S.discard);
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
      if (CARDS[card.id]?.type === 'curse') {
        cursesInHand++;
        if (S && S.tv2) {
          const clk = (DAY_PARTS_V2[Math.min(S.tv2.playIdx || 0, DAY_PARTS_V2.length - 1)] || DAY_PARTS_V2[0]).clock;
          if (!S.tv2.curseSeenToday) {
            S.tv2.curseSeenToday = { id: card.id, uid: card.uid, name: CARDS[card.id].name, art: CARDS[card.id].art, clock: clk, count: 1 };
          } else {
            S.tv2.curseSeenToday.count++;
          }
        }
      }
      S.hand.push(card);
    }
  }

  function getSynergyRoles() {
    const sel = getSelectedUids();
    if (!sel.length || sel.length >= getMaxPickCount()) return [];
    const roles = sel.map(uid => {
      const inst = findInst(uid);
      return inst ? getCardRole(CARDS[inst.id], getCardStats(inst)) : null;
    }).filter(Boolean);
    const hasP = roles.includes('prep'), hasW = roles.includes('work'), hasC = roles.includes('calm');
    if (roles.length === 2 && hasP && hasW && !hasC) return ['calm'];
    if (roles.length === 2 && hasP && hasC && !hasW) return ['work'];
    if (roles.length === 2 && hasW && hasC && !hasP) return ['prep'];
    if (roles.length === 1) {
      if (hasP) return ['work', 'calm'];
      if (hasW) return ['prep', 'calm'];
      if (hasC) return ['work', 'prep'];
    }
    return [];
  }

  function evaluateSelection(uids, revealUnknownMismatch = false) {
    const tv = S.tv2;
    const insts = uids.map(uid => findInst(uid)).filter(Boolean);
    if (insts.length === 0) return null;

    const ch = tv.challenge;
    const ruleOn = !tv.ruleMuted && !tv.ruleMutedAllDay;
    const roles = insts.map(inst => getCardRole(CARDS[inst.id], getCardStats(inst)));
    const countP = roles.filter(r => r === 'prep').length;
    const countW = roles.filter(r => r === 'work').length;
    const countC = roles.filter(r => r === 'calm').length;

    let comboName = 'Stakt spil';
    let mult = 1.0;
    let comboStrain = 0;

    if (countP >= 1 && countW >= 1 && countC >= 1) {
      comboName = 'DAGSKEÐJA!'; mult = 1.8; comboStrain = -6;
    } else if (countW >= 2) {
      comboName = 'ÁHLAUP'; mult = 1.7; comboStrain = 10;
    } else if (countP >= 1 && countW >= 1) {
      comboName = 'UNDIRBÚIÐ VERK'; mult = 1.4; comboStrain = -4;
    } else if (countW >= 1 && countC >= 1) {
      comboName = 'Í JAFNVÆGI'; mult = 1.3; comboStrain = -4;
    } else if (countP >= 1 && countC >= 1) {
      comboName = 'RÓLEGUR UNDIRB.'; mult = 1.2; comboStrain = -6;
    } else if (countC >= 2) {
      comboName = 'DJÚP HVÍLD'; mult = 1.1; comboStrain = -10;
    } else if (countP >= 2) {
      comboName = 'SKIPULAGSBLANDA'; mult = 1.3; comboStrain = -2;
    }

    const triggers = [];
    const tInt = S.traits.find(j => j.id === 'interests');
    const tVal = S.traits.find(j => j.id === 'value');
    const tRol = S.traits.find(j => j.id === 'role');
    const mp = (ACTIVE_CLIENT && ACTIVE_CLIENT.mohoProfile) || {};
    const valCfg = mp.value || {};
    const rolCfg = mp.role || {};
    const matchesCfg = (cfg, def) => {
      if (!cfg || !def) return false;
      if (Array.isArray(cfg.matchGroups) && cfg.matchGroups.includes(def.group)) return true;
      if (Array.isArray(cfg.matchInterests) && def.interestKey && cfg.matchInterests.includes(def.interestKey)) return true;
      if (Array.isArray(cfg.matchDomains) && def.domain && cfg.matchDomains.includes(def.domain)) return true;
      return false;
    };

    // MOHO Trú á eigin áhrifamátt (Personal Causation — Leið A: „Örugg skref fyrst“)
    const pcLevel = (S && S.personalCausation) || 'low';
    const hasHeavyWork = insts.some((inst, i) => roles[i] === 'work' && getCardStats(inst).load >= 14);
    const causationBlocked = (pcLevel === 'low') && (hasHeavyWork || countW >= 2) && countP === 0 && countC === 0;

    insts.forEach(inst => {
      const st = getCardStats(inst);
      if (st.comboBonus) mult = +(mult + st.comboBonus).toFixed(1);
    });
    if (tv.doubleDmgNext) mult = +(mult * 1.5).toFixed(1);

    let totalRaw = 0;
    let totalStrainDelta = comboStrain;
    let hasKnownMismatch = false;
    let hasUnknownStrength = false;
    let needPrepPenalty = false;
    let needCalmPenalty = 0;
    let noRushPenalty = 0;
    let escalateExtra = 0;
    let cmopMatchCount = 0;
    let valueTrustGain = 0;
    let pcStrongBonus = false;
    const perCard = [];

    insts.forEach((inst, i) => {
      const def = CARDS[inst.id];
      const st = getCardStats(inst);
      const role = roles[i];
      if (!st.strengthKnown) hasUnknownStrength = true;
      const mismatch = isCardMismatch(def, inst);
      const applyMismatch = mismatch && (revealUnknownMismatch || (S.testedMismatches || []).includes(inst.id));
      if (applyMismatch) hasKnownMismatch = true;

      let dmg = st.base;
      let load = st.load;

      if (applyMismatch) {
        dmg = Math.max(3, Math.round(dmg * 0.45));
        load += 12;
      } else {
        if (tInt && tInt.revealed && !tInt.locked && def.group === 'interest' && (ACTIVE_CLIENT.trueInterests || []).includes(def.interestKey)) {
          dmg += 6; if (!triggers.includes('interests')) triggers.push('interests');
        }
        if (tVal && tVal.revealed && !tVal.locked && matchesCfg(valCfg, def)) {
          dmg += 5; valueTrustGain = 1;
          if (!triggers.includes('value')) triggers.push('value');
        }
        if (tRol && tRol.revealed && !tRol.locked && matchesCfg(rolCfg, def)) {
          dmg += 5; if (!triggers.includes('role')) triggers.push('role');
        }
        if (pcLevel === 'strong' && role === 'work') {
          dmg = Math.round(dmg * 1.15);
          pcStrongBonus = true;
        }
        if (st.adaptType && ADAPT_META[st.adaptType] && ch.cmopLens && ADAPT_META[st.adaptType].cmopLens === ch.cmopLens) {
          dmg = Math.round(dmg * 1.2);
          cmopMatchCount++;
        }
      }

      if (ruleOn && ch.ruleType === 'needPrep' && role === 'work' && countP === 0) {
        dmg = Math.max(4, Math.round(dmg * 0.5));
        load += 10;
        needPrepPenalty = true;
      }
      if (ruleOn && ch.ruleType === 'halfCool' && load < 0) {
        load = Math.round(load * (ch.ruleSoftened ? 0.75 : 0.5));
      }

      totalRaw += dmg;
      totalStrainDelta += load;
      perCard.push({ inst, def, st, role, rawDmg: dmg, cardDmg: Math.round(dmg * mult), load, mismatch, applyMismatch });
    });

    if (ruleOn && ch.ruleType === 'strainUp') {
      const extra = ch.strainExtra || 14;
      totalStrainDelta += ch.ruleSoftened ? Math.round(extra / 2) : extra;
    }
    if (ruleOn && ch.ruleType === 'needCalm' && countC === 0) {
      const extra = ch.strainExtra || 14;
      needCalmPenalty = ch.ruleSoftened ? Math.round(extra / 2) : extra;
      totalStrainDelta += needCalmPenalty;
    }
    if (ruleOn && ch.ruleType === 'noRush' && countW >= 2) {
      const extra = ch.strainExtra || 18;
      noRushPenalty = ch.ruleSoftened ? Math.round(extra / 2) : extra;
      totalStrainDelta += noRushPenalty;
    }
    if (ruleOn && ch.ruleType === 'escalate') {
      const steps = Array.isArray(ch.escalateSteps) && ch.escalateSteps.length ? ch.escalateSteps : [0, 6, 12, 18];
      const rawStep = steps[Math.min(tv.playIdx || 0, steps.length - 1)] || 0;
      escalateExtra = ch.ruleSoftened ? Math.round(rawStep / 2) : rawStep;
      totalStrainDelta += escalateExtra;
    }
    if (ruleOn && ch.ruleType === 'smallHand') {
      totalStrainDelta += ch.strainExtra || 8;
    }
    const overconfidentExtra = (ACTIVE_CLIENT && ACTIVE_CLIENT.overconfident && pcLevel === 'strong' && countW > 0 && countP === 0 && countC === 0) ? 10 : 0;
    if (overconfidentExtra) totalStrainDelta += overconfidentExtra;
    if (tv.zeroLoadNext && totalStrainDelta > 0) totalStrainDelta = 0;

    const totalDmg = Math.round(totalRaw * mult);
    const nextLoad = Math.max(0, S.load + totalStrainDelta);
    const willBust = nextLoad >= 100;
    const inFlow = !willBust && nextLoad >= 50;

    const mohoGains = { vol: 0, pat: 0, comm: 0, proc: 0, mot: 0, env: 0 };
    if (!willBust) {
      perCard.forEach(c => {
        if (c.def.domain && mohoGains[c.def.domain] !== undefined && !c.applyMismatch) {
          const baseGain = inFlow ? 3 : 1;
          mohoGains[c.def.domain] += baseGain;
          if (c.st.adaptType === 'env') mohoGains.env += 1;
        }
      });
    }

    return {
      insts, perCard, roles, comboName, mult, comboStrain, totalRaw,
      totalDmg: willBust ? 0 : totalDmg,
      totalStrainDelta, nextLoad, willBust, inFlow,
      mohoGains, triggers, hasKnownMismatch, hasUnknownStrength, causationBlocked,
      valueTrustGain, pcStrongBonus, needPrepPenalty, needCalmPenalty, noRushPenalty, escalateExtra, cmopMatchCount
    };
  }

  // ==========================================================================
  // FLIP ANIMATION & SPARKS
  // ==========================================================================
  function snapCards() {
    const m = {};
    document.querySelectorAll('#scr-tbl .t3-card[data-uid]').forEach(el => {
      m[el.dataset.uid] = el.getBoundingClientRect();
    });
    return m;
  }

  function flipCards(oldRects) {
    if (!oldRects) return;
    document.querySelectorAll('#scr-tbl .t3-card[data-uid]').forEach(el => {
      const o = oldRects[el.dataset.uid];
      if (!o || !o.width) return;
      const n = el.getBoundingClientRect();
      if (!n.width) return;
      const dx = (o.left + o.width / 2) - (n.left + n.width / 2);
      const dy = (o.top + o.height / 2) - (n.top + n.height / 2);
      const sx = o.width / n.width;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.03) return;
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${sx})` },
          { transform: 'translate(0, 0) scale(1)' }
        ],
        { duration: 155, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    });
  }

  function spawnLocalSparks(container, count = 10, hot = false) {
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = `t3-spark ${hot ? 'hot' : ''}`;
      const a = Math.random() * Math.PI * 2;
      const r = 14 + Math.random() * 24;
      p.style.left = (15 + Math.random() * 70) + '%';
      p.style.top = (hot ? 12 : 50) + '%';
      p.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
      p.style.setProperty('--dy', (Math.sin(a) * r - 10).toFixed(1) + 'px');
      container.appendChild(p);
      setTimeout(() => p.remove(), 480);
    }
  }

  function drawHpCorruption() {
    const cv = byId('t3-hp-corrupt');
    if (!cv || !S || S.phase !== 'table' || !S.tv2) {
      if (corruptTimer) { clearInterval(corruptTimer); corruptTimer = null; }
      return;
    }
    const tv = S.tv2;
    const W = cv.width, H = cv.height;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, W, H);
    if (tv.hp <= 0) return;

    corruptTick++;
    const pct = Math.max(0, Math.min(1, tv.hp / tv.maxHp));
    const fillX = Math.max(2, Math.round(W * pct));
    const isCorrupted = pct <= 0.30;
    const bursting = corruptBurst > 0;
    if (bursting) corruptBurst--;

    // Corruption birtist AÐEINS þegar hindrunarstikan er komin niður í <= 30% (þegar hindrunin er við að brotna!)
    if (!isCorrupted) return;

    // 1. Skríðandi pixla-corruption blettir & glitslínur innan hindrunarstikunnar
    const count = bursting ? 26 : 18;
    for (let i = 0; i < count; i++) {
      const seed = (corruptTick * 17 + i * 53) % 997;
      const x = seed % Math.max(1, fillX - 1);
      const y = (seed * 7 + i * 3) % H;
      const w = (seed % 5 === 0) ? (bursting ? 6 : 4) : (seed % 3 === 0 ? 2 : 1);
      const h = (seed % 7 === 0) ? 2 : 1;
      const cols = bursting
        ? ['#0b050d', '#f43f5e', '#fdf2f8', '#c026d3', '#ecc26c']
        : ['#0c050f', '#240718', '#be185d', '#f43f5e', '#4c0519'];
      c.fillStyle = cols[seed % cols.length];
      c.fillRect(x, y, Math.min(w, fillX - x), h);
    }

    // 2. Brotnandi, ójöfn pixla-brún á hægri kanti hindrunarinnar (tærð brún!)
    for (let y = 0; y < H; y++) {
      const jag = ((corruptTick + y * 5) % 4) - 1;
      if (jag > 0 && fillX - jag > 0) {
        c.fillStyle = '#100b0e';
        c.fillRect(fillX - jag, y, jag, 1);
      } else if (jag < 0 && fillX + 1 < W) {
        c.fillStyle = (y + corruptTick) % 2 === 0 ? '#f43f5e' : '#831843';
        c.fillRect(fillX, y, 1, 1);
      }
    }

    // 3. Við högg: lausir corrupted pixlar tvístrast út til hægri á tæmda hlutanum!
    if (bursting) {
      for (let i = 0; i < 14; i++) {
        const dx = 2 + ((corruptTick * 9 + i * 11) % 22);
        const y = (i * 3 + corruptTick) % H;
        if (fillX + dx < W) {
          c.fillStyle = i % 3 === 0 ? '#fffbeb' : (i % 2 === 0 ? '#f43f5e' : '#a21caf');
          c.fillRect(fillX + dx, y, i % 4 === 0 ? 2 : 1, 1);
        }
      }
    }
  }

  function ensureCorruptLoop() {
    if (!corruptTimer) {
      corruptTimer = setInterval(drawHpCorruption, 95);
    }
    drawHpCorruption();
  }

  function setHotSparks(on) {
    if (on && !hotSparkTimer) {
      hotSparkTimer = setInterval(() => {
        if (!S || S.phase !== 'table') { setHotSparks(false); return; }
        spawnLocalSparks(byId('t3-thermo'), 2, true);
      }, 280);
    } else if (!on && hotSparkTimer) {
      clearInterval(hotSparkTimer);
      hotSparkTimer = null;
    }
  }

  let boomClearTimer = null;

  // ==========================================================================
  // ÝKT STIGAPRENGJA / COMBO-SPREKKING (Í MIÐJU Á SPILABORÐINU Á PC!)
  // ==========================================================================
  function triggerBoom(totalDmg, comboName, mult, inFlow = false) {
    const wrap = byId('t3-boom');
    const num = byId('t3-boom-num');
    const multEl = byId('t3-boom-mult');
    const st = byId('t3-boom-stamp');
    const sub = byId('t3-boom-sub');
    const board = byId('t3-board');
    if (!wrap || !num || !st) return;

    clearTimeout(boomClearTimer);
    const isMega = mult >= 1.7 || (mult >= 1.3 && inFlow) || totalDmg >= 60;
    const isCombo = mult > 1.0;

    wrap.className = 't3-boom';
    void wrap.offsetWidth;
    wrap.classList.add('active');
    if (isMega) wrap.classList.add('mega');
    else if (isCombo) wrap.classList.add('combo');

    num.textContent = '';
    if (multEl) { multEl.textContent = ''; multEl.classList.remove('hit'); }
    st.textContent = '';
    st.classList.remove('hit');
    if (sub) sub.textContent = '';

    const steps = isMega ? 8 : 6;
    for (let i = 1; i <= steps; i++) {
      setTimeout(() => {
        num.textContent = `−${Math.round((totalDmg * i) / steps)}${isMega && i === steps ? '!' : ''}`;
        num.classList.remove('tick');
        void num.offsetWidth;
        num.classList.add('tick');
      }, i * 20);
    }

    setTimeout(() => {
      st.textContent = comboName;
      st.classList.remove('hit');
      void st.offsetWidth;
      st.classList.add('hit');

      if (multEl && isCombo) {
        multEl.textContent = `×${mult.toFixed(1)}`;
        multEl.classList.remove('hit');
        void multEl.offsetWidth;
        multEl.classList.add('hit');
      }
      if (sub && inFlow) {
        sub.textContent = '★ 3× MOHOST FLÆÐI! ★';
      }

      // Flugeldar & kraftmikið skjáhristing beint á bak við combo-sprengjuna!
      if (isCombo && typeof FX !== 'undefined' && typeof FX.firework === 'function') {
        const wr = wrap.getBoundingClientRect();
        const cx = wr.left + wr.width * 0.5;
        const cy = wr.top + wr.height * 0.5;
        FX.firework(cx, cy, isMega ? '#fde047' : '#ecc26c', isMega ? 'mega' : 'hit');
        if (isMega) {
          setTimeout(() => FX.firework(cx - 56, cy - 18, '#5eead4', 'hit'), 90);
          setTimeout(() => FX.firework(cx + 56, cy - 18, '#f43f5e', 'hit'), 160);
        }
      }
      if (board && (isCombo || totalDmg >= 40)) {
        const cls = isMega ? 'mega-shake' : 'shake';
        board.classList.remove('shake', 'mega-shake');
        void board.offsetWidth;
        board.classList.add(cls);
      }
    }, steps * 20 + 25);

    boomClearTimer = setTimeout(() => {
      wrap.className = 't3-boom';
      num.textContent = '';
      if (multEl) multEl.textContent = '';
      st.textContent = '';
      if (sub) sub.textContent = '';
    }, isMega ? 1320 : (isCombo ? 1120 : 880));
  }

  // ==========================================================================
  // MOHOST SEXHYRNINGUR SVG RENDERER (LÍTILL + STÓR LÆSILEGUR!)
  // ==========================================================================
  function buildHexSvg(svgEl, pv, withLabels) {
    if (!svgEl || !S) return;
    const cx = withLabels ? 170 : 50;
    const cy = withLabels ? 120 : 50;
    const R = withLabels ? 82 : 44;
    const keys = MOHOST_KEYS; // ['vol','pat','comm','proc','mot','env']

    // Kortleggja 0..100 á radíus svo R/I/A/F þrepin sjáist vel á sexhyrningnum
    const valToFrac = v => Math.max(0.2, Math.min(1, 0.18 + (Math.max(0, Math.min(100, v)) / 100) * 0.82));
    const aRing = valToFrac(48); // A-þrep (útskriftarhringur)
    const fRing = valToFrac(65); // F-þrep (gullhringur)

    const pt = (idx, frac) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
      return [cx + Math.cos(ang) * R * frac, cy + Math.sin(ang) * R * frac];
    };
    const polyStr = fracs => fracs.map((f, i) => pt(i, f).map(n => n.toFixed(1)).join(',')).join(' ');

    const curFracs = keys.map(k => valToFrac(S.mohost[k] ?? 34));
    const projFracs = keys.map(k => {
      const gain = pv ? (pv.mohoGains[k] || 0) : 0;
      const cap = getDailyMohostCap(k);
      const after = Math.min(cap, Math.min(100, (S.mohost[k] ?? 34) + gain));
      return valToFrac(after);
    });
    const hasProj = !!pv && keys.some(k => (pv.mohoGains[k] || 0) > 0);

    let html = '';
    // Bakgrunnshringir (ytri 100%, F-þrep, A-þrep)
    html += `<polygon points="${polyStr([1,1,1,1,1,1])}" fill="#1b1714" stroke="#52463a" stroke-width="${withLabels ? 1.8 : 1.4}"/>`;
    html += `<polygon points="${polyStr([fRing,fRing,fRing,fRing,fRing,fRing])}" fill="none" stroke="rgba(236,194,108,0.55)" stroke-width="${withLabels ? 1.3 : 1}" stroke-dasharray="3 2"/>`;
    html += `<polygon points="${polyStr([aRing,aRing,aRing,aRing,aRing,aRing])}" fill="none" stroke="rgba(79,176,109,0.65)" stroke-width="${withLabels ? 1.3 : 1}" stroke-dasharray="2 2"/>`;

    // Geislar út í 6 horn
    keys.forEach((k, i) => {
      const [x, y] = pt(i, 1);
      const gain = pv ? (pv.mohoGains[k] || 0) : 0;
      html += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${gain > 0 ? DOM_META[k].col : '#382f27'}" stroke-width="${gain > 0 ? 2.2 : 1.1}"/>`;
    });

    // Forskoðunar-polygon ef spil eru í raufum
    if (hasProj) {
      html += `<polygon points="${polyStr(projFracs)}" fill="rgba(236,194,108,0.3)" stroke="#ecc26c" stroke-width="${withLabels ? 2.4 : 1.8}"/>`;
    }

    // Núverandi MOHOST-polygon
    html += `<polygon points="${polyStr(curFracs)}" fill="rgba(72,184,176,0.36)" stroke="#48b8b0" stroke-width="${withLabels ? 2.4 : 1.7}"/>`;

    // 6 lituðu hornpunktarnir (og stór, skýr íslensk heiti á stóra sexhyrningnum!)
    keys.forEach((k, i) => {
      const dm = DOM_META[k];
      const gain = pv ? (pv.mohoGains[k] || 0) : 0;
      const info = getMohoBarInfo(k, S.mohost[k] ?? 34, gain);
      const [vx, vy] = pt(i, hasProj && gain > 0 ? projFracs[i] : curFracs[i]);
      const dotR = withLabels ? (gain > 0 ? 6 : 4.8) : (gain > 0 ? 4.4 : 3.2);
      html += `<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${dotR}" fill="${dm.col}" stroke="#141210" stroke-width="1.5"/>`;

      if (withLabels) {
        const [lx, ly] = pt(i, 1.17);
        const anchor = i === 0 || i === 3 ? 'middle' : (i === 1 || i === 2 ? 'start' : 'end');
        const dx = i === 1 || i === 2 ? 6 : (i === 4 || i === 5 ? -6 : 0);
        const dy = i === 0 ? -6 : (i === 3 ? 14 : 4);
        const known = isMohostDomainKnown(k);
        const ltrCol = !known ? '#fbbf24' : info.lv.code === 'F' ? '#ecc26c' : info.lv.code === 'A' ? '#86efac' : '#f0e8d8';
        const suffix = !known
          ? (info.effGain > 0 ? `? +${info.effGain}` : '?')
          : (info.effGain > 0 ? (info.willLevelUp ? `→${info.nextLv.code}!` : `+${info.effGain}`) : info.lv.code);
        html += `<text x="${(lx + dx).toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}" fill="${dm.col}" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="800">${dm.short} <tspan fill="${ltrCol}">${suffix}</tspan></text>`;
      }
    });

    svgEl.innerHTML = html;
  }

  function renderMohoListAndTraits(listEl, traitsEl, gradEl, pv) {
    const mGrad = mohostGradCheck();
    if (gradEl) {
      gradEl.className = `t3-grad-line px ${mGrad.ok ? 'ok' : ''}`;
      gradEl.textContent = mGrad.ok
        ? `✓ ÚTSKRIFTARMARKMIÐI NÁÐ (${mGrad.label})`
        : `Útskrift: öll 6 í A/F (≥2 F) • Staða: ${mGrad.label}`;
    }
    if (listEl) {
      listEl.innerHTML = MOHOST_KEYS.map(k => {
        const dm = DOM_META[k];
        const gain = pv ? (pv.mohoGains[k] || 0) : 0;
        const info = getMohoBarInfo(k, S.mohost[k] ?? 34, gain);
        const known = isMohostDomainKnown(k);
        const metGoal = known && info.lv.code === 'F';
        const tag = !known
          ? `<span class="t3-mr-ltr px" title="Ómetið MOHOST-svið — styrkur spilanna er falinn (?)">${info.effGain > 0 ? `?+${info.effGain}` : '?'}</span>`
          : info.atDailyCap
          ? `<span class="t3-mr-ltr px">MAX</span>`
          : info.effGain > 0
          ? `<span class="t3-mr-ltr m-F px">${info.willLevelUp ? `→${info.nextLv.code}!` : `+${info.effGain}`}</span>`
          : `<span class="t3-mr-ltr m-${info.lv.code} px">${info.lv.code}</span>`;
        return `<button type="button" id="t3-moho-${k}" onclick="openHelp('${k}')" class="t3-moho-row ${info.effGain > 0 ? 'will-up' : ''} ${metGoal ? 'goal-met' : ''}" style="--dom-col:${dm.col};">
          <div class="t3-mr-top"><strong style="color:${dm.col};">${dm.short}</strong>${tag}</div>
          <div class="t3-mr-bar">
            <div class="t3-mr-fill" style="width:${known ? info.pct : 16}%;"></div>
            ${info.projPct > 0 ? `<div class="t3-mr-proj" style="left:${known ? info.pct : 16}%; width:${info.projPct}%;"></div>` : ''}
          </div>
        </button>`;
      }).join('');
    }
    if (traitsEl) {
      const hi = pv ? pv.triggers : [];
      traitsEl.innerHTML = S.traits.map(t => {
        if (!t.revealed) return `<button type="button" onclick="openHelp('${t.help}')" class="t3-trait mystery"><strong>? ? ?</strong><small>Greindu</small></button>`;
        if (t.locked) return `<button type="button" onclick="openHelp('einkenniskort')" class="t3-trait locked"><strong>🔒 ${t.code}</strong><small>Læst</small></button>`;
        return `<button type="button" onclick="openHelp('${t.help}')" class="t3-trait ${hi.includes(t.id) ? 'hi' : ''}"><strong>${t.code}</strong><small>${t.rule}</small></button>`;
      }).join('');
    }
  }

  // ==========================================================================
  // CARD ELEMENT BUILDER (CACHED DOM — ENGIN innerHTML ENDURSMÍÐI VIÐ SMELL!)
  // ==========================================================================
  function getOrBuildCardEl(inst, synRoles, ch, needSupportGlow = false) {
    const def = CARDS[inst.id];
    const st = getCardStats(inst);
    const role = getCardRole(def, st);
    const rm = ROLE_META[role];
    const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
    const isHeroCore = ACTIVE_CLIENT.coreProject && def.id === ACTIVE_CLIENT.coreProject.cardId;
    const mismatchKnown = isCardMismatch(def, inst) && (S.testedMismatches || []).includes(inst.id);
    const cmopAdaptMatch = !!(st.adaptType && ADAPT_META[st.adaptType] && ch.cmopLens && ADAPT_META[st.adaptType].cmopLens === ch.cmopLens);
    const isSlotted = ((S.tv2 && S.tv2.slots) || []).includes(inst.uid);   // S.tv2 er ekki til áður en borðið opnast
    const isSyn = !isSlotted && synRoles.includes(role);
    const isSupportGlow = needSupportGlow && !isSlotted && (role === 'prep' || role === 'calm');

    const gSt = def.isCopmGoal ? getGoalState(def.goalId) : null;
    const evoNeed = gSt ? evoNeededForStage(gSt.stage || 1) : 0;
    const evoXp = gSt ? (gSt.xp || 0) : 0;
    const coreSteps = isHeroCore ? (S.coreProjectSteps || 0) : 0;
    const frameSrc = typeof getCardFrameSrc === 'function' ? getCardFrameSrc(def, st) : 'assets/frames/frame_env.png';
    const sig = `${frameSrc}|${def.art || ''}|${st.name}|${st.desc}|${st.base}|${st.strengthKnown ? 1 : 0}|${st.isHabit ? 1 : 0}|${st.load}|${st.stage}|${evoXp}|${coreSteps}|${S.coreProjectDone ? 1 : 0}|${st.adaptType || ''}|${mismatchKnown ? 1 : 0}`;

    let el = cardEls.get(inst.uid);
    if (!el) {
      el = document.createElement('div');
      el.dataset.uid = inst.uid;
      cardEls.set(inst.uid, el);
    }

    const domCls = def.type === 'curse' ? 'junk-card' : def.type === 'core' ? 'gold-card' : (dom ? dom.cls : '');
    const nextCls = `t3-card ${domCls} ${rm.cls} ${def.isCopmGoal ? 'copm-card' : ''} ${isSyn ? 'synergy-hint' : ''} ${isSupportGlow ? 'support-needed-glow' : ''} ${cmopAdaptMatch ? 'cmop-match-glow' : ''}`;
    if (el.className !== nextCls) el.className = nextCls;

    if (el._sig !== sig) {
      el._sig = sig;
      const evoPct = (gSt && evoNeed > 0) ? Math.min(100, Math.round((evoXp / evoNeed) * 100)) : 100;

      const ribbon = def.isCopmGoal
        ? `<div class="t3-c-ribbon px">MARKMIÐ ${['I','II','III'][Math.max(0, (st.stage || 1) - 1)]}${evoNeed > 0 ? ` · ${evoXp}/${evoNeed}` : ' ★'}</div>`
        : isHeroCore
        ? `<div class="t3-c-ribbon core px">${S.coreProjectDone ? '★ LOKIÐ' : `★ ${coreSteps}/${ACTIVE_CLIENT.coreProject.maxSteps}`}</div>`
        : (st.adaptType && ADAPT_META[st.adaptType])
        ? `<div class="t3-c-ribbon px">${ADAPT_META[st.adaptType].stamp}${st.isHabit ? ' 🔄' : ''}</div>`
        : st.isHabit
        ? `<div class="t3-c-ribbon habit px">🔄 VENJA</div>`
        : '';

      const loadHtml = def.type === 'curse'
        ? `<span class="t3-c-load junk px">HINDR</span>`
        : `<span class="t3-c-load ${st.load <= 0 ? 'cool' : ''} px">${st.load > 0 ? `+${st.load}%` : `${st.load}%`}</span>`;

      const domLabel = def.type === 'curse'
        ? (def.curseRoot || 'Hindrun')
        : (dom ? dom.short : 'Iðja');

      const powLabel = def.type === 'curse'
        ? '—'
        : st.strengthKnown
        ? `★${st.base}${mismatchKnown ? '!' : ''}`
        : `★?${mismatchKnown ? '!' : ''}`;

      const descText = st.desc || def.shortStat || '';

      const evoHtml = def.isCopmGoal
        ? `<div class="t3-c-evo"><div class="t3-c-evo-fill" style="width:${evoPct}%;"></div></div>`
        : '';

      const domFooterHtml = def.type === 'curse'
        ? ''
        : `<div class="t3-c-foot"><span class="t3-c-dom" style="--dom-col:${dom ? dom.col : '#ece4cf'};">${dom ? dom.short : 'Iðja'}</span></div>`;

      el.innerHTML = `
        <div class="t3-card-art"></div>
        <img class="t3-card-img" src="${frameSrc}" alt="" draggable="false">
        ${ribbon}
        <span class="t3-c-role ${rm.cls} px">${rm.icon}</span>
        ${loadHtml}
        ${def.type === 'curse' ? '' : `<span class="t3-c-pow ${st.strengthKnown ? '' : 'unknown'} px" title="${st.strengthKnown ? 'Styrkur úr MOHOST' : 'Ómetið MOHOST-svið: mettu rétt á matsblaði til að sjá styrk'}">${powLabel}</span>`}
        <div class="t3-c-box">
          <div class="t3-c-name">${st.name}</div>
          <div class="t3-c-desc">${descText}</div>
          ${domFooterHtml}
          ${evoHtml}
        </div>`;
      if (typeof renderCardArtInto === 'function') {
        renderCardArtInto(el.querySelector('.t3-card-art'), def.art);
      }
    }

    return el;
  }

  // ==========================================================================
  // RENDER FOCUS OVERLAY
  // ==========================================================================
  function renderFocusOverlay(ch) {
    const ov = byId('t3-focus');
    const cardWrap = byId('t3-focus-card-wrap');
    const infoEl = byId('t3-focus-info');
    if (!ov || !cardWrap || !infoEl) return;

    if (!focusUid) {
      ov.classList.remove('open');
      return;
    }
    const inst = findInst(focusUid);
    if (!inst) {
      focusUid = null;
      ov.classList.remove('open');
      return;
    }

    const def = CARDS[inst.id];
    const st = getCardStats(inst);
    const role = getCardRole(def, st);
    const rm = ROLE_META[role];
    const dom = def.domain && DOM_META[def.domain] ? DOM_META[def.domain] : null;
    const isCurse = def.type === 'curse';
    const maxP = getMaxPickCount();
    const openSlot = (S.tv2.slots || []).findIndex((u, i) => i < maxP && !u);
    const mismatchKnown = isCardMismatch(def, inst) && (S.testedMismatches || []).includes(inst.id);

    const cardEl = getOrBuildCardEl(inst, [], ch);
    if (cardEl.parentElement !== cardWrap) cardWrap.appendChild(cardEl);

    // Örvar & teljari til að fletta milli allra spila í hendinni (sérstaklega á síma!)
    const slottedSet = new Set(getSelectedUids());
    const browseList = S.hand.filter(h => !slottedSet.has(h.uid) || h.uid === focusUid);
    const curIdx = browseList.findIndex(h => h.uid === focusUid);
    const cntEl = byId('t3-focus-counter');
    if (cntEl) cntEl.textContent = browseList.length > 1 ? `SPIL ${curIdx + 1} / ${browseList.length}` : 'SPIL';
    const prevBtn = byId('t3-focus-prev');
    const nextBtn = byId('t3-focus-next');
    if (prevBtn) prevBtn.disabled = browseList.length <= 1;
    if (nextBtn) nextBtn.disabled = browseList.length <= 1;

    const tags = [];
    if (dom) {
      const lv = mohoLevel(S.mohost[def.domain] ?? 34);
      const domStat = st.strengthKnown ? lv.label : '? (ómetið)';
      tags.push(`<span class="t3-fi-tag" style="border-color:${dom.col}; color:${dom.col};">MOHOST: ${dom.short} (${domStat})</span>`);
    }
    tags.push(`<span class="t3-fi-tag">${rm.icon} ${rm.short}</span>`);
    if (!isCurse) {
      tags.push(`<span class="t3-fi-tag">Kraftur ${st.strengthKnown ? `★${st.base}` : `★? <button type="button" onclick="openHelp('mohost')" class="q-help q-mini" title="Af hverju er styrkur falinn?">?</button>`}</span>`);
      tags.push(`<span class="t3-fi-tag">Álag ${st.load > 0 ? `+${st.load}%` : `${st.load}%`}</span>`);
      if (st.isHabit) tags.push(`<span class="t3-fi-tag" style="border-color:#5eead4; color:#0f766e;">🔄 Venja <button type="button" onclick="openHelp('habits')" class="q-help q-mini" title="Um Venjur í MOHO">?</button></span>`);
      else if (st.habitCount > 0) tags.push(`<span class="t3-fi-tag">Venja ${st.habitCount}/${HABIT_THRESHOLD} <button type="button" onclick="openHelp('habits')" class="q-help q-mini" title="Um Venjur í MOHO">?</button></span>`);
    }
    if (st.draw) tags.push(`<span class="t3-fi-tag">+${st.draw} spil næst</span>`);
    if (st.adaptType && ADAPT_META[st.adaptType]) tags.push(`<span class="t3-fi-tag">${ADAPT_META[st.adaptType].name}</span>`);
    // Merki aðlögunar úr Krufningu (eflingartíminn, 3 stig)
    const adaptNoteHtml = st.adaptNote
      ? `<div class="t3-fi-adapt-note" style="font-size:11px; color:#0f766e; font-weight:700;">🔧 ${escapePhoneHtml(st.adaptNote)}</div>`
      : '';

    let extraNote = '';
    if (isCurse) {
      extraNote = '<div style="font-size:11px; color:#991b1b; font-weight:700;">Hindrunarspil má ekki setja í rauf — unnið burt með Fræðslu &amp; Þjálfun í Eflingartíma.</div>';
    } else if (mismatchKnown) {
      extraNote = '<div style="font-size:11px; color:#991b1b; font-weight:700;">⚠️ Passar illa við skjólstæðing (minni kraftur, +12% álag, −5% Traust).</div>';
    } else if (!st.strengthKnown) {
      extraNote = '<div style="font-size:11px; color:#92400e; font-weight:700;">? Styrkur falinn: mettu þetta MOHOST-svið rétt á matsblaði til að sjá styrk spilsins.</div>';
    }

    const actionHtml = isCurse
      ? `<button type="button" class="t3-fi-btn secondary px" onclick="closeFocusV3()">Loka</button>`
      : openSlot >= 0
      ? `<button type="button" class="t3-fi-btn primary px" onclick="slotFocusedCardV3()">▶ SETJA Í RAUF</button><button type="button" class="t3-fi-btn secondary px" onclick="closeFocusV3()">Loka</button>`
      : `<button type="button" class="t3-fi-btn secondary px" onclick="closeFocusV3()">Raufar fullar (hámark ${maxP})</button>`;

    infoEl.innerHTML = `
      <div class="t3-fi-tags px">${tags.join('')}</div>
      ${adaptNoteHtml}
      <div class="t3-fi-desc">${st.desc || def.shortStat || ''}</div>
      ${extraNote}
      <div class="t3-fi-actions">${actionHtml}</div>`;

    ov.classList.add('open');
  }

  // ==========================================================================
  // RENDER TOOLS (SAMHENGISSÍA MEÐ activeDays & HÁMARK 3 Á SPILABORÐI!)
  // ==========================================================================
  function getTableToolsForToday(ch) {
    const dayNum = S ? S.day : 1;
    const unlockedIds = (S && S.unlockedTools) || [];
    const ownedAll = unlockedIds
      .map(id => (ACTIVE_CLIENT.copingTools || []).find(t => t.id === id))
      .filter(Boolean);

    const isUnlockedToday = (t) => {
      if (!S || !t) return false;
      if (S.toolUnlockedDay && S.toolUnlockedDay[t.id] === dayNum) return true;
      if (S.emailUnlocked && S.emailTalkId === t.id && (S.morningEmailDoneDays || []).includes(dayNum)) return true;
      return false;
    };

    const contextual = ownedAll.filter(t => {
      if (isUnlockedToday(t)) return true;
      if (Array.isArray(t.activeDays) && t.activeDays.length > 0) {
        return t.activeDays.includes(dayNum);
      }
      return true;
    });

    const lensId = ch && ch.cmopLens;
    contextual.sort((a, b) => {
      // 1. Alltaf forgangsraða nýopnuðu bjargráði dagsins
      const aNew = isUnlockedToday(a) ? 1 : 0;
      const bNew = isUnlockedToday(b) ? 1 : 0;
      if (aNew !== bNew) return bNew - aNew;

      // 2. Bjargráð sem passa við CMOP-E linsu dagsins
      const aMatch = (lensId && a.cmopLens === lensId) ? 1 : 0;
      const bMatch = (lensId && b.cmopLens === lensId) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;

      // 3. Nýrri opnuð bjargráð ofar ef fleiri en 3 eiga við sama dag
      return unlockedIds.indexOf(b.id) - unlockedIds.indexOf(a.id);
    });

    return {
      visible: contextual.slice(0, 3),
      totalOwned: ownedAll.length
    };
  }

  function renderTools(ch) {
    const { visible: owned, totalOwned } = getTableToolsForToday(ch);
    const usedList = S.usedToolsToday || [];
    const avail = owned.filter(t => !usedList.includes(t.id));
    const hasMatch = avail.some(t => t.cmopLens && ch.cmopLens && t.cmopLens === ch.cmopLens);

    const btn = byId('t3-tools-btn');
    if (btn) {
      btn.classList.toggle('has-match', hasMatch);
      btn.disabled = owned.length === 0;
      btn.innerHTML = `<span>🧰</span><small class="px">${avail.length}/${owned.length}</small>`;
    }

    const lens = ch.cmopLens && CMOP_LENS_META[ch.cmopLens] ? CMOP_LENS_META[ch.cmopLens] : null;
    const titleTxt = `BJARGRÁÐ ${clientName('gen').toUpperCase()} (${avail.length} tiltæk í dag)`;
    const hintTxt = lens ? `Passar við ${lens.name} = þaggar reglu!` : '';

    const pcHead = byId('t3-pc-tools-head');
    if (pcHead) pcHead.innerHTML = `<span>${titleTxt} <button type="button" onclick="openHelp('coping')" class="q-help q-mini" title="Um Bjargráð">?</button></span><span style="color:var(--muted);">${hintTxt}</span>`;

    const emptyMsg = totalOwned > 0
      ? 'Engin bjargráð eiga við aðstæður dagsins.'
      : 'Engin bjargráð tiltæk enn.';

    const cardsHtml = owned.length
      ? owned.map(t => {
          const used = usedList.includes(t.id);
          const match = !used && t.cmopLens && ch.cmopLens && t.cmopLens === ch.cmopLens;
          return `<button type="button" class="t3-tool-card ${used ? 'used' : ''} ${match ? 'match' : ''}" data-tool-id="${t.id}" ${used ? 'disabled' : ''} onclick="useToolV3('${t.id}')">
            <div class="t3-tl-left">
              <div class="t3-tl-ico">${t.icon}</div>
              <div>
                <div class="t3-tl-name">${t.name}</div>
                <div class="t3-tl-desc">${t.desc}</div>
              </div>
            </div>
            <span class="t3-tl-tag px">${used ? '✓ NOTAÐ' : match ? 'PASSAR!' : '1× Á DAG'}</span>
          </button>`;
        }).join('')
      : `<div style="font-size:11px; color:var(--muted);">${emptyMsg}</div>`;

    const modList = byId('t3-tools-modal-list');
    if (modList) modList.innerHTML = cardsHtml;
    const pcList = byId('t3-pc-tools-list');
    if (pcList) pcList.innerHTML = cardsHtml;
  }

  // ==========================================================================
  // FIRST-ENCOUNTER TIP: LOW PERSONAL CAUSATION (SÝNT 1× Í LEIK)
  // ==========================================================================
  function maybeShowLowCausationTip() {
    if (!S || S.seenLowCausationTip || S.busy) return;
    const spotOpen = byId('spot-card') && !byId('spot-card').classList.contains('hidden');
    const tutOpen = byId('tut-pop') && !byId('tut-pop').classList.contains('hidden');
    const helpOpen = byId('help-pop') && !byId('help-pop').classList.contains('hidden');
    if (spotOpen || tutOpen || helpOpen) return;

    S.seenLowCausationTip = true;
    const pop = byId('help-pop');
    if (!pop) return;
    byId('help-menu-view')?.classList.add('hidden');
    byId('help-detail-view')?.classList.remove('hidden');
    byId('btn-help-back')?.classList.add('hidden');
    const closeBtn = byId('btn-help-close');
    if (closeBtn) closeBtn.textContent = 'Skil — bæti við stuðningi';
    const tagEl = byId('help-tag');
    if (tagEl) tagEl.textContent = '🌱 MOHO • TRÚ Á EIGIN ÁHRIFAMÁTT';
    const titleEl = byId('help-title');
    if (titleEl) titleEl.textContent = `Af hverju treystir ${ACTIVE_CLIENT.name} sér ekki strax í þetta?`;
    const txtEl = byId('help-text');
    if (txtEl) {
      txtEl.textContent = `Þegar trú á eigin áhrifamætti (Personal Causation) er lág treystir ${ACTIVE_CLIENT.name} sér ekki til að takast á við þungt Aðalverk (⚡) eitt og sér — jafnvel þótt iðjan sé áhugaverð.`;
    }
    const bEl = byId('help-bullets');
    if (bEl) {
      bEl.innerHTML = [
        '<li><strong>Bættu við stuðningi núna:</strong> Settu <strong>Undirbúning (🔧)</strong> eða <strong>Ró (🌿)</strong> í auðu raufina við hliðina á Aðalverkinu (glóandi spil á hendi).</li>',
        '<li><strong>Byggðu upp trúna:</strong> Spilaðu 3 lotur í <strong>Flæði</strong> (50–84% álag) til að lyfta trúnni í <em>Stöðuga</em> — þá opnast öll Aðalverk ein og sér.</li>',
        '<li><strong>Forðastu bakslag:</strong> Ef álag springur í 100% fellur trúin aftur niður um eitt þrep.</li>'
      ].join('');
      bEl.classList.remove('hidden');
    }
    const gameEl = byId('help-game');
    if (gameEl) {
      gameEl.innerHTML = `<strong>💡 Ábending:</strong> Þú getur alltaf smellt á <strong>🌱 Lág trú</strong> efst á borðinu eða <strong>?</strong> takkann til að rifja upp fræðina.`;
    }
    pop.classList.remove('hidden');
    if (typeof SFX !== 'undefined') SFX.tap();
  }

  // ==========================================================================
  // MASTER RENDER TABLE v3
  // ==========================================================================
  // Samkomulagsmiðinn (Samstarf, 3 stig): festur í horni borðsins. Allt með textContent.
  // Verkin úr vogaskálinni hafa ekkert þrep (t.tier); þá sést aðeins heitið.
  function renderContractNote(tv) {
    const el = byId('t3-contract');
    if (!el) return;
    const c = tv.contract;
    if (!c || !Array.isArray(c.terms) || !c.terms.length) { el.classList.add('hidden'); el.replaceChildren(); return; }
    const broken = (tv.maxLoadToday || 0) > c.limit;
    const mk = (cls, txt) => { const d = document.createElement('div'); d.className = cls; d.textContent = txt; return d; };
    const tiers = (typeof EF_TEXT !== 'undefined' && EF_TEXT.samstarfUi) ? EF_TEXT.samstarfUi.threp : {};
    el.replaceChildren(
      mk('t3-contract-head', '📜 SAMKOMULAG'),
      ...c.terms.map(t => {
        const tier = (tiers[t.tier] && tiers[t.tier].nafn) || t.tierName || '';
        return mk('t3-contract-term', `${t.sacred ? '♥ ' : '• '}${t.name}${tier ? ` (${tier})` : ''}`);
      }),
      mk(`t3-contract-foot${broken ? ' broken' : ''}`, broken ? `✗ Álagið fór yfir ${c.limit}%` : `Álag undir ${c.limit}% ✓`)
    );
    el.classList.toggle('broken', broken);
    el.classList.remove('hidden');
  }

  function renderTableV3(oldRects = null) {
    if (!S || !S.tv2 || S.tv2.v4) return;   // v4: nýja borðið, table_v4.js
    bindInteractions();

    const tv = S.tv2;
    const ch = tv.challenge;
    if (!tv.slots) tv.slots = [null, null, null];

    // Ef max2 regla virkjuðist, fjarlægja 3. raufina ef hún var full
    const maxP = getMaxPickCount();
    if (maxP < 3 && tv.slots[2]) tv.slots[2] = null;
    syncSelectedFromSlots();

    // Hreinsa út DOM-vísanir fyrir spil sem eru ekki lengur á hendi
    const handUids = new Set(S.hand.map(h => h.uid));
    for (const [uid, el] of cardEls.entries()) {
      if (!handUids.has(uid)) {
        el.remove();
        cardEls.delete(uid);
      }
    }

    const selUids = getSelectedUids();
    const pv = selUids.length > 0 ? evaluateSelection(selUids, false) : null;
    const needSupport = !!(pv && pv.causationBlocked);
    const synRoles = needSupport ? ['prep', 'calm'] : getSynergyRoles();
    const partIdx = Math.min(3, tv.playIdx);

    document.body.setAttribute('data-time', String(partIdx));
    renderContractNote(tv);
    const vig = byId('danger-vignette');
    if (vig) vig.classList.toggle('active', S.load >= 85 && S.load < 100);

    // 1. Efra spjald: Titill, CMOP-E linsa, Dagsregla, Lotur, Lífsorka
    const headPanel = byId('t3-head-panel');
    if (headPanel) headPanel.classList.toggle('rule-muted', !!(tv.ruleMuted || tv.ruleMutedAllDay));

    const titleEl = byId('t3-title');
    if (titleEl) titleEl.textContent = ch.name;

    const lensEl = byId('t3-lens-pill');
    const lens = ch.cmopLens && CMOP_LENS_META[ch.cmopLens] ? CMOP_LENS_META[ch.cmopLens] : null;
    if (lensEl && lens) {
      lensEl.className = `t3-lens-pill cmop-${lens.id} px`;
      lensEl.textContent = lens.name.toUpperCase();
      lensEl.title = `CMOP-E áhersla dagsins: ${lens.name} (${lens.desc})`;
    }

    const ruleEl = byId('t3-rule');
    if (ruleEl) {
      const muted = tv.ruleMuted || tv.ruleMutedAllDay;
      ruleEl.className = `t3-rule ${muted ? 'muted' : ch.ruleType === 'none' ? 'no-rule' : ''}`;
      let liveRuleTxt = ch.rule;
      if (ch.ruleType === 'escalate') {
        const steps = Array.isArray(ch.escalateSteps) && ch.escalateSteps.length ? ch.escalateSteps : [0, 6, 12, 18];
        const rawStep = steps[Math.min(tv.playIdx || 0, steps.length - 1)] || 0;
        const curStep = ch.ruleSoftened ? Math.round(rawStep / 2) : rawStep;
        liveRuleTxt = `${ch.rule} (Þessi lota: +${curStep}%)`;
      }
      ruleEl.textContent = tv.ruleMutedAllDay
        ? 'CMOP-E samsvörun: Dagsregla þögguð ALLAN DAGINN!'
        : tv.ruleMuted
        ? `Dagsregla þögguð í þennan leik! (${liveRuleTxt})`
        : liveRuleTxt;
    }

    const loturEl = byId('t3-lotur');
    if (loturEl) {
      let blocks = '';
      for (let i = 0; i < tv.maxPlays; i++) {
        const isAvail = i < tv.playsLeft;
        blocks += `<i class="${isAvail ? '' : 'used'}"></i>`;
      }
      const momHtml = tv.momentumActive ? `<span class="t3-mom-tag px">+1 SPIL</span>` : '';
      loturEl.innerHTML = `${blocks}<span class="t3-lotur-txt px">Lotur ${tv.playsLeft}/${tv.maxPlays}</span>${momHtml}`;
    }

    const hpAfter = pv && !pv.willBust ? Math.max(0, tv.hp - pv.totalDmg) : tv.hp;
    const hideDmgPv = !!(pv && pv.hasUnknownStrength);
    const hpTxt = byId('t3-hp-txt');
    if (hpTxt) {
      hpTxt.innerHTML = pv && !pv.willBust
        ? `${tv.hp} / ${tv.maxHp} <span class="t3-cost">→ ${hideDmgPv ? '?' : hpAfter}</span>`
        : `${tv.hp} / ${tv.maxHp}`;
    }

    const hpBar = byId('t3-hp-bar');
    const hpFill = byId('t3-hp-fill');
    const hpTrail = byId('t3-hp-trail');
    const hpGhost = byId('t3-hp-ghost');
    const hpPct = Math.max(0, Math.min(100, (tv.hp / tv.maxHp) * 100));
    const afterPct = Math.max(0, Math.min(100, (hpAfter / tv.maxHp) * 100));
    const ghostW = pv && !pv.willBust && !hideDmgPv && pv.totalDmg > 0 ? Math.max(0, hpPct - afterPct) : 0;
    if (hpFill) hpFill.style.width = `${hpPct.toFixed(1)}%`;
    if (hpTrail) hpTrail.style.width = `${hpPct.toFixed(1)}%`;
    if (hpGhost) {
      hpGhost.style.left = `${afterPct.toFixed(1)}%`;
      hpGhost.style.width = `${ghostW.toFixed(1)}%`;
    }
    if (hpBar) hpBar.classList.toggle('critical', tv.hp > 0 && hpPct <= 28);
    ensureCorruptLoop();

    // 2. MOHOST Sexhyrningur (mini á síma + stór í glugga + alltaf opinn á PC!)
    const mGrad = mohostGradCheck();
    const hexBtn = byId('t3-hex-btn');
    const gainAny = !!pv && MOHOST_KEYS.some(k => (pv.mohoGains[k] || 0) > 0);
    if (hexBtn) {
      hexBtn.classList.toggle('has-gain', gainAny);
      hexBtn.classList.toggle('grad-ok', mGrad.ok);
    }
    buildHexSvg(byId('t3-hex-mini'), pv, false);
    const aOrF = MOHOST_KEYS.length - mGrad.rCount - mGrad.iCount;
    const hexCap = byId('t3-hex-cap');
    if (hexCap) hexCap.textContent = mGrad.ok ? '★ TILB.' : `${aOrF}/6 A+`;
    const trDot = byId('t3-hex-trait-dot');
    if (trDot) trDot.classList.toggle('hidden', !(pv && pv.triggers.length > 0));

    // Uppfæra stóra sexhyrninginn (í modal & á PC)
    buildHexSvg(byId('t3-hex-modal-svg'), pv, true);
    renderMohoListAndTraits(byId('t3-moho-modal-list'), byId('t3-traits-modal'), byId('t3-grad-modal'), pv);
    buildHexSvg(byId('t3-hex-pc-svg'), pv, true);
    renderMohoListAndTraits(byId('t3-moho-pc-list'), byId('t3-traits-pc'), byId('t3-grad-pc'), pv);

    // 3. Verkstæðissena (#workshop-cv) — rétt svipbrigði fyrir hvert ástand!
    // 1–2: default/þreyttur (<50%), 3–5: kvíðinn (85–99%), 6–8: reiður (óhentugt spil), 9–10: glaður/sáttur (50–84% Flæði), 12–14: verkjaður (Dagur 4)
    const pMood = window.getTableClientMood();
    const wsCv = byId('workshop-cv');
    const sceneKey = `${partIdx}|${pMood}|${document.body.className.includes('pc-mode') ? 'p' : 'm'}|${S.day}`;
    if (wsCv && typeof drawWorkshopStage === 'function' && (sceneKey !== lastSceneKey || !oldRects)) {
      lastSceneKey = sceneKey;
      drawWorkshopStage(wsCv, partIdx, pMood, false);
    }
    const pcBubble = byId('t3-pc-bubble');
    if (pcBubble) {
      if (needSupport || S.tblBubble) {
        const quote = !needSupport ? S.tblBubble : (ACTIVE_CLIENT.mohoProfile && ACTIVE_CLIENT.mohoProfile.lowCausationQuote)
          || '„Ég treysti mér ekki beint í þetta einn og sér — getum við byrjað með smá undirbúningi eða ró fyrst?“';
        pcBubble.textContent = TALBLODRUR.an(quote);
        pcBubble.classList.remove('hidden');
        fitPcBubble(pcBubble);
      } else {
        pcBubble.classList.add('hidden');
      }
    }
    const timeEl = byId('t3-time');
    if (timeEl) timeEl.textContent = `${DAY_PARTS_V2[partIdx].name} · ${DAY_PARTS_V2[partIdx].clock}`;

    const trustEl = byId('t3-trust');
    if (trustEl) {
      trustEl.textContent = `Traust ${S.trust}%`;
      trustEl.style.color = S.trust < 35 ? '#fca5a5' : S.trust < 55 ? '#fde68a' : '#86efac';
    }
    const pcEl = byId('t3-pc');
    const pcWrap = byId('t3-pc-wrap');
    if (pcEl && typeof getPersonalCausationMeta === 'function') {
      const pcm = getPersonalCausationMeta(S.personalCausation);
      pcEl.textContent = `${pcm.icon} ${pcm.short}`;
      pcEl.style.color = pcm.col;
      if (pcWrap) {
        pcWrap.title = `${pcm.label}: ${pcm.desc}`;
        pcWrap.classList.toggle('pc-low', pcm.id === 'low');
        pcWrap.classList.toggle('pc-strong', pcm.id === 'strong');
      }
    }
    const engEl = byId('t3-engage');
    const engWrap = byId('t3-engage-wrap');
    if (engEl) {
      const engNeed = S.day <= 2 ? 2 : 3;
      const engReady = tv.flowPlaysToday >= 2 || tv.meaningfulPlaysToday >= engNeed;
      if (engWrap) engWrap.classList.toggle('eng-ok', engReady);
      engEl.textContent = engReady
        ? '✓ Þátttaka tryggð'
        : `Flæði ${tv.flowPlaysToday}/2 · Merking ${tv.meaningfulPlaysToday}/${engNeed}`;
    }

    // 4. Lóðréttur pixel-hitamælir (0-49% Ró, 50-84% Flæði 2x, 85-99% Hætta, 100% Bakslag)
    const curLoad = Math.max(0, Math.min(100, S.load));
    const shownLoad = pv ? Math.max(0, Math.min(100, pv.nextLoad)) : curLoad;
    const willBust = pv ? pv.willBust : curLoad >= 100;
    const zone = willBust ? 'bust' : shownLoad >= 85 ? 'danger' : shownLoad >= 50 ? 'flow' : 'calm';

    const thermo = byId('t3-thermo');
    if (thermo) thermo.dataset.zone = zone;
    const thFill = byId('t3-th-fill');
    if (thFill) thFill.style.height = `${curLoad}%`;
    const thGhost = byId('t3-th-ghost');
    if (thGhost) {
      if (pv && shownLoad !== curLoad) {
        const lo = Math.min(curLoad, shownLoad);
        const hi = Math.max(curLoad, shownLoad);
        thGhost.style.bottom = `${lo}%`;
        thGhost.style.height = `${Math.max(2, hi - lo)}%`;
        thGhost.className = `t3-th-ghost ${willBust ? 'bust' : shownLoad > curLoad ? 'up' : 'down'}`;
      } else {
        thGhost.className = 't3-th-ghost';
        thGhost.style.height = '0%';
      }
    }
    const thNeedle = byId('t3-th-needle');
    if (thNeedle) thNeedle.style.bottom = `${shownLoad}%`;
    const thBulb = byId('t3-th-bulb');
    if (thBulb) {
      thBulb.textContent = willBust ? '100%!' : `${shownLoad}%`;
    }
    const thLbl = byId('t3-th-lbl');
    if (thLbl) {
      thLbl.textContent = willBust ? 'BAKSL.' : shownLoad >= 85 ? 'HÆTTA' : shownLoad >= 50 ? 'FLÆÐI' : 'ÁLAG';
    }
    setHotSparks(shownLoad >= 85);

    const boardEl = byId('t3-board');
    if (boardEl) {
      boardEl.classList.toggle('flow-aura', !willBust && shownLoad >= 50 && shownLoad < 85);
      boardEl.classList.toggle('danger-aura', willBust || shownLoad >= 85);
    }

    // 5. Blönduforskoðun (sýnir skýrt BÓNUS fyrir blöndur!) + MOHOST-pillur
    const promptEl = byId('t3-prompt');
    const mohoLiveEl = byId('t3-moho-live');
    if (promptEl) {
      if (pv && pv.causationBlocked) {
        promptEl.innerHTML = `<span class="t3-pc-warn-tag px">🌱 LÁG TRÚ Á ÁHRIFAMÆTTI</span><button type="button" onclick="openHelp('personalCausation')" class="q-help q-mini" title="Hvað þýðir Trú á eigin áhrifamátt?">?</button> <span>${ACTIVE_CLIENT.name} treystir sér ekki í þungt Aðalverk eitt og sér — bættu við <strong>Undirbúningi (🔧)</strong> eða <strong>Ró (🌿)</strong>! <span style="opacity:0.85;">(Trú ${Math.min(3, S.pcFlowProgress || 0)}/3 — byggist upp með Flæði, sigri eða Þátttöku)</span></span>`;
      } else if (pv) {
        const notes = [];
        if (pv.willBust) notes.push(`<span class="t3-warn">SPRENGIR Í 100%!</span>`);
        if (pv.hasUnknownStrength) notes.push(`<span class="t3-warn">Ómetið MOHOST (?)</span>`);
        if (pv.hasKnownMismatch) notes.push(`<span class="t3-warn">Óhentugt spil</span>`);
        if (pv.needPrepPenalty) notes.push(`<span class="t3-warn">Vantar Undirb. (50% &amp; +10% álag)</span>`);
        if (pv.needCalmPenalty > 0) notes.push(`<span class="t3-warn">Vantar 🌿 Ró (+${pv.needCalmPenalty}% álag)</span>`);
        if (pv.noRushPenalty > 0) notes.push(`<span class="t3-warn">Flumbrugangur: 2+ ⚡ (+${pv.noRushPenalty}% álag)</span>`);
        if (pv.escalateExtra > 0) notes.push(`<span class="t3-warn">Vaktarálag (+${pv.escalateExtra}%)</span>`);
        if (pv.pcStrongBonus) notes.push(`<span class="t3-good">⭐ Sterk trú +15%</span>`);
        if (pv.cmopMatchCount > 0) notes.push(`<span class="t3-good">CMOP-E +20%</span>`);
        if (pv.inFlow && !pv.willBust) notes.push(`<span class="t3-good">Flæði 3× MOHOST!</span>`);

        const loadArrow = `${curLoad}%→${pv.nextLoad}%`;
        const dmgDisp = pv.hasUnknownStrength ? '?' : pv.totalDmg;
        let bonusTxt = '';
        if (pv.mult > 1.0) {
          const strainBonus = pv.comboStrain < 0 ? ` · ${pv.comboStrain}% álagsbónus` : pv.comboStrain > 0 ? ` · +${pv.comboStrain}% áhlaup` : '';
          bonusTxt = ` <span class="t3-good">(${pv.mult.toFixed(1)}× kraftur${strainBonus})</span>`;
        } else if (selUids.length === 1 && maxP > 1 && !pv.willBust) {
          bonusTxt = ` <span style="color:var(--muted);">· Bættu við spili f. ×1.2–×1.8 blöndu!</span>`;
        }
        promptEl.innerHTML = `<span class="t3-combo-tag px">${pv.comboName} ×${pv.mult.toFixed(1)}</span><strong>−${dmgDisp}</strong> · ${loadArrow}${bonusTxt}${notes.join('')}`;
      } else {
        promptEl.innerHTML = tv.lastComboNote
          ? `<span style="color:#99f6e4; font-weight:700;">${tv.lastComboNote}</span>`
          : tv.zeroLoadNext
          ? `<span style="color:var(--brass-hi); font-weight:700;">Bjargráð virkt: næsta blanda kostar 0% álag!</span>`
          : `Blandaðu <strong>2–${maxP} spilum</strong> f. <strong>×1.2–×1.8 kraft &amp; kælingu</strong> (Undirb. + Aðalverk + Ró = <strong>×1.8</strong>)`;
      }
    }

    if (mohoLiveEl) {
      if (pv && !pv.willBust && !pv.causationBlocked) {
        const chips = [];
        MOHOST_KEYS.forEach(k => {
          const g = pv.mohoGains[k] || 0;
          if (g <= 0) return;
          const dm = DOM_META[k];
          const info = getMohoBarInfo(k, S.mohost[k] ?? 34, g);
          const txt = info.atDailyCap
            ? `${dm.short}: MAX í dag`
            : info.willLevelUp
            ? `${dm.short}: ${info.lv.code}→${info.nextLv.code}! (+${info.effGain})`
            : `${dm.short}: ${info.lv.code} (+${info.effGain})`;
          chips.push(`<span class="t3-ml-chip ${info.willLevelUp ? 'lvl-up' : ''} px" style="--chip-col:${dm.col};">${txt}</span>`);
        });
        mohoLiveEl.innerHTML = chips.join('');
      } else {
        mohoLiveEl.innerHTML = '';
      }
    }

    // 6. Raufar & Stýrihnappar
    let firstOpenSlot = -1;
    for (let i = 0; i < maxP; i++) {
      if (!tv.slots[i]) { firstOpenSlot = i; break; }
    }
    for (let i = 0; i < 3; i++) {
      const slotEl = byId(`t3-s${i}`);
      if (!slotEl) continue;
      const isLocked = i >= maxP;
      const uid = tv.slots[i];
      slotEl.classList.toggle('locked', isLocked);
      slotEl.classList.toggle('filled', !isLocked && !!uid);
      slotEl.classList.toggle('need-support', needSupport && !isLocked && i === firstOpenSlot);
      if (uid && !isLocked) {
        const inst = findInst(uid);
        if (inst && focusUid !== uid) {
          slotEl.appendChild(getOrBuildCardEl(inst, synRoles, ch, false));
        }
      }
    }

    const undoBtn = byId('t3-undo');
    if (undoBtn) undoBtn.disabled = S.busy || selUids.length === 0;

    const playBtn = byId('t3-play');
    const playMob = byId('t3-play-mob');
    if (!pv) {
      if (playBtn) {
        playBtn.disabled = true;
        playBtn.className = 't3-play-btn px';
        playBtn.textContent = 'VELDU SPIL Í RAUF';
      }
      if (playMob) {
        playMob.disabled = true;
        playMob.className = 't3-play-mob px';
        playMob.textContent = '▶';
      }
    } else if (pv.causationBlocked) {
      if (playBtn) {
        playBtn.disabled = S.busy;
        playBtn.className = 't3-play-btn px pc-locked';
        playBtn.textContent = '🌱 LÁG TRÚ — BÆTTU VIÐ 🔧 EÐA 🌿 (SMELLTU F. SKÝRINGU)';
      }
      if (playMob) {
        playMob.disabled = S.busy;
        playMob.className = 't3-play-mob px pc-locked';
        playMob.textContent = '🌱';
      }
    } else {
      const isCombo = !pv.willBust && pv.mult > 1.0;
      const cls = pv.willBust ? 'danger' : isCombo ? 'combo-ready' : 'ready';
      const dmgDisp = pv.hasUnknownStrength ? '?' : pv.totalDmg;
      if (playBtn) {
        playBtn.disabled = S.busy;
        playBtn.className = `t3-play-btn px ${cls}`;
        playBtn.textContent = pv.willBust
          ? '💥 SPRENGIR Í 100%!'
          : isCombo
          ? `▶ SPILA BLÖNDU (−${dmgDisp})`
          : `▶ SPILA (−${dmgDisp})`;
      }
      if (playMob) {
        playMob.disabled = S.busy;
        playMob.className = `t3-play-mob px ${cls}`;
        playMob.textContent = pv.willBust ? '💥' : '▶';
      }
    }

    // 7. Spilahönd (heldur nákvæmri röð án DOM-klessu!)
    const handEl = byId('t3-hand');
    const slottedSet = new Set(selUids);
    const handVisible = S.hand.filter(h => !slottedSet.has(h.uid) && h.uid !== focusUid);
    const handHead = byId('t3-hand-head');
    if (handHead) {
      handHead.innerHTML = `<span>HÖND (${handVisible.length} · í rauf ${selUids.length}/${maxP})</span><span>Stokkur: ${S.drawPile.length}</span>`;
    }
    if (handEl) {
      handVisible.forEach((inst, idx) => {
        const cardEl = getOrBuildCardEl(inst, synRoles, ch, needSupport);
        if (handEl.children[idx] !== cardEl) {
          handEl.insertBefore(cardEl, handEl.children[idx] || null);
        }
      });
    }

    // 8. Focus overlay & Bjargráð
    renderFocusOverlay(ch);
    renderTools(ch);

    if (oldRects) flipCards(oldRects);
    if (needSupport && !S.seenLowCausationTip && !S.busy) {
      maybeShowLowCausationTip();
    }
  }

  // ==========================================================================
  // INTERACTIONS: TAP, FOCUS, SLOT, DRAG-AND-DROP, UNDO
  // ==========================================================================
  // Bíður í ms eða þar til smellt er á skjáinn
  function waitForRead(ms) {
    return new Promise(resolve => {
      const done = () => {
        clearTimeout(timi);
        document.removeEventListener('pointerdown', done);
        resolve();
      };
      const timi = setTimeout(done, ms);
      document.addEventListener('pointerdown', done);
    });
  }

  // Velur stærsta letrið sem kemst fyrir í senunni. Letrið hleðst fyrst þegar það sést,
  // svo mælt er aftur þegar það er komið.
  function fitPcBubble(b) {
    const plass = b.parentElement.clientHeight - 4;
    b.classList.remove('midl', 'smatt');
    for (const k of ['midl', 'smatt']) {
      if (b.offsetHeight <= plass) break;
      b.classList.remove('midl');
      b.classList.add(k);
    }
    if (document.fonts && document.fonts.status === 'loading') {
      document.fonts.ready.then(() => { if (b.offsetHeight) fitPcBubble(b); });
    }
  }

  function nopeCard(uid) {
    const el = cardEls.get(uid);
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    setTimeout(() => el.classList.remove('nope'), 420);
  }

  function putInSlot(uid, targetSlotIdx = -1) {
    if (S.busy || !S.tv2) return false;
    const inst = findInst(uid);
    if (!inst) return false;
    const def = CARDS[inst.id];
    if (def.type === 'curse') {
      SFX.crash();
      nopeCard(uid);
      S.tv2.lastComboNote = `Hindrun (${def.name}) má ekki setja í rauf — unnin burt í Eflingartíma.`;
      renderTableV3();
      return false;
    }
    const maxP = getMaxPickCount();
    const slots = S.tv2.slots;
    const idx = targetSlotIdx >= 0 && targetSlotIdx < maxP && !slots[targetSlotIdx]
      ? targetSlotIdx
      : slots.findIndex((u, i) => i < maxP && !u);
    if (idx < 0) {
      SFX.crash();
      nopeCard(uid);
      return false;
    }
    slots[idx] = uid;
    if (focusUid === uid) focusUid = null;
    SFX.tap();
    if (typeof FX !== 'undefined' && FX.haptic) FX.haptic(12);
    return true;
  }

  function openFocus(uid) {
    if (S.busy || !S.tv2) return;
    const old = snapCards();
    focusUid = uid;
    focusOpenedAt = performance.now();
    SFX.tap();
    renderTableV3(old);
  }

  function handleTap(uid) {
    if (S.busy || !S.tv2) return;
    const old = snapCards();
    const slots = S.tv2.slots;
    const slotIdx = slots.indexOf(uid);

    if (slotIdx >= 0) {
      // Smellt á spil í rauf -> strax aftur í hönd!
      slots[slotIdx] = null;
      SFX.tap();
      if (typeof FX !== 'undefined' && FX.haptic) FX.haptic(8);
      renderTableV3(old);
      return;
    }

    if (focusUid === uid) {
      if (putInSlot(uid)) renderTableV3(old);
      return;
    }

    // Á PC: 1 smellur = BEINT Í RAUF! Á Síma/Töflu: 1 smellur opnar spilagluggann (með ◀ ▶ örvum); drag setur beint í rauf!
    if (document.body.classList.contains('pc-mode')) {
      if (putInSlot(uid)) renderTableV3(old);
    } else {
      openFocus(uid);
    }
  }

  function clearSlotHover() {
    for (let i = 0; i < 3; i++) byId(`t3-s${i}`)?.classList.remove('drag-over');
  }

  function findDropSlot(clientX, clientY) {
    const maxP = getMaxPickCount();
    for (let i = 0; i < maxP; i++) {
      if (S.tv2.slots[i]) continue;
      const el = byId(`t3-s${i}`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX > r.left - 14 && clientX < r.right + 14 && clientY > r.top - 14 && clientY < r.bottom + 14) {
        return i;
      }
    }
    return -1;
  }

  function bindInteractions() {
    if (listenersBound) return;
    listenersBound = true;

    document.addEventListener('pointerdown', e => {
      if (!S || S.phase !== 'table' || S.busy || e.button === 2) return;
      const card = e.target.closest('#scr-tbl .t3-card[data-uid], #t3-focus .t3-card[data-uid]');
      if (!card) return;
      const uid = card.dataset.uid;
      const inSlot = !!card.closest('.t3-slot');
      const inFocus = !!card.closest('#t3-focus');
      dragState = { card, uid, x: e.clientX, y: e.clientY, moved: false, inSlot, inFocus };
    });

    document.addEventListener('pointermove', e => {
      if (!dragState || dragState.inSlot || dragState.inFocus) return;
      const dx = e.clientX - dragState.x;
      const dy = e.clientY - dragState.y;
      if (!dragState.moved) {
        if (e.pointerType === 'touch' && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          dragState = null;
          return;
        }
        const thresh = e.pointerType === 'touch' ? (dy < -10) : (Math.hypot(dx, dy) >= 9);
        if (!thresh) return;
        dragState.moved = true;
        if (e.pointerId != null && dragState.card.setPointerCapture) {
          try { dragState.card.setPointerCapture(e.pointerId); } catch (_) {}
        }
        const rect = dragState.card.getBoundingClientRect();
        const s = dragState.card.style;
        s.position = 'fixed';
        s.zIndex = '115';
        s.transition = 'none';
        s.margin = '0';
        s.width = rect.width + 'px';
        s.height = rect.height + 'px';
        s.pointerEvents = 'none';
      }
      dragState.card.style.left = (e.clientX - dragState.card.offsetWidth / 2) + 'px';
      dragState.card.style.top = (e.clientY - dragState.card.offsetHeight / 2) + 'px';
      clearSlotHover();
      const target = findDropSlot(e.clientX, e.clientY);
      if (target >= 0) byId(`t3-s${target}`)?.classList.add('drag-over');
    });

    function endDrag(e, cancel) {
      if (!dragState) return;
      const { card, uid, moved } = dragState;
      dragState = null;
      clearSlotHover();
      if (!moved) {
        if (!cancel) handleTap(uid);
        return;
      }
      const old = snapCards();
      const target = cancel ? -1 : findDropSlot(e.clientX, e.clientY);
      card.removeAttribute('style');
      if (target >= 0) {
        putInSlot(uid, target);
      }
      renderTableV3(old);
    }

    document.addEventListener('pointerup', e => endDrag(e, false));
    document.addEventListener('pointercancel', e => endDrag(e, true));

    // Hægri-smellur á spil -> opna stækkað spil (#t3-focus) ef vill
    document.addEventListener('contextmenu', e => {
      if (!S || S.phase !== 'table' || S.busy) return;
      const card = e.target.closest('#scr-tbl .t3-card[data-uid]');
      if (!card) return;
      e.preventDefault();
      openFocus(card.dataset.uid);
    });

    // Endurteikna verkstæðissenu ef PC glugga er breytt í stærð
    let resizeTid = null;
    window.addEventListener('resize', () => {
      if (!S || S.phase !== 'table') return;
      clearTimeout(resizeTid);
      resizeTid = setTimeout(() => {
        lastSceneKey = '';
        renderTableV3();
      }, 90);
    });

    // Flýtilyklar: Space/Enter spila, Backspace/Z tæma, örvar í spilaglugga, Esc loka
    document.addEventListener('keydown', e => {
      if (!S || S.phase !== 'table' || (S.tv2 && S.tv2.v4)) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') {
        if (focusUid) window.closeFocusV3();
        byId('t3-moho-modal')?.classList.add('hidden');
        byId('t3-tools-modal')?.classList.add('hidden');
        return;
      }
      if (focusUid) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); window.stepFocusV3(-1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); window.stepFocusV3(1); }
        return;
      }
      if (S.busy) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (getSelectedUids().length > 0) {
          e.preventDefault();
          playComboV3();
        }
      } else if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') {
        if (getSelectedUids().length > 0) {
          e.preventDefault();
          window.undoSlotsV3();
        }
      }
    });
  }

  function spawnHpDamagePop(hpBar, text, pctPos, isBig = false) {
    if (!hpBar) return;
    const pop = document.createElement('span');
    pop.className = `t3-hp-pop px ${isBig ? 'big' : ''}`;
    pop.textContent = text;
    pop.style.left = `${Math.max(14, Math.min(86, pctPos))}%`;
    hpBar.appendChild(pop);
    setTimeout(() => pop.remove(), 840);
  }

  // ==========================================================================
  // PLAY COMBO & USE COPING TOOL
  // ==========================================================================
  async function playComboV3() {
    if (S.busy || !S.tv2) return;
    const selUids = getSelectedUids();
    if (!selUids.length) return;
    const tv = S.tv2;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const ev = evaluateSelection(selUids, true);
    if (!ev || ev.causationBlocked) {
      if (ev && ev.causationBlocked) {
        if (typeof SFX !== 'undefined') SFX.tap();
        if (typeof openHelp === 'function') openHelp('personalCausation');
      }
      return;
    }

    S.busy = true;
    S.tblBubble = null;
    focusUid = null;

    // 1. Bakslag (100% ofálag)
    if (ev.willBust) {
      S.load = 100;
      S.flowStreak = 0;
      S.winStreak = 0;
      S.momentumNext = false;
      S.relapses++;
      if (S.relapses === 1 && !S.firstRelapseChallengeDay && S.day < S.maxDays) {
        S.firstRelapseChallengeDay = S.day + 1;
      }
      S.trust = Math.max(0, S.trust - 22);
      S.mood = 'anxious';
      S.lastOutcome = 'relapse';
      if (typeof dropPersonalCausationOnRelapse === 'function') dropPersonalCausationOnRelapse();
      S.deck.push({ uid: `trauma_${Date.now()}`, id: 'curse_doubt', adapted: false });
      const tr = S.traits.find(j => !j.locked);
      if (tr) tr.locked = true;
      tv.partResults[tv.playIdx] = 'lost';
      buildDaySummary('relapse', 0);

      SFX.crash();
      const board = byId('t3-board');
      if (board) board.classList.add('shake');
      renderTableV3();
      await wait(850);
      if (board) board.classList.remove('shake');
      S.busy = false;
      setHotSparks(false);
      if (typeof showRelapseCrashOverlay === 'function') {
        await showRelapseCrashOverlay({
          clientName: ACTIVE_CLIENT.name,
          trustDelta: -22,
          lockedTrait: tr ? tr.code : null,
          relapseNum: S.relapses
        });
      }
      handleRelapseTransition();
      return;
    }

    // 2. Samhliða hröð rakettuskothríð (60ms á milli — öll lenda á ~0.48 sek!)
    const headPanel = byId('t3-head-panel');
    const hpBarEl = byId('t3-hp-bar');
    const hpFillEl = byId('t3-hp-fill');
    const hpGhostEl = byId('t3-hp-ghost');
    const roleColors = { prep: '#38bdf8', work: '#ecc26c', calm: '#48b8b0', junk: '#e05252' };
    if (hpGhostEl) hpGhostEl.style.width = '0%';

    let visualHp = tv.hp;
    const rocketPromises = ev.perCard.map((c, i) => new Promise(resolve => {
      setTimeout(() => {
        const el = cardEls.get(c.inst.uid);
        const rCol = c.applyMismatch ? '#e05252' : (roleColors[c.role] || '#ecc26c');
        if (el) el.classList.add('out');
        if (SFX.playCard) SFX.playCard(i); else SFX.tap();

        const curveDir = i % 2 === 0 ? -1 : 1;
        const onImpact = () => {
          visualHp = Math.max(0, visualHp - Math.round(c.rawDmg));
          const pct = Math.max(0, (visualHp / tv.maxHp) * 100);
          if (hpFillEl) hpFillEl.style.width = `${pct.toFixed(1)}%`;
          if (hpBarEl) {
            corruptBurst = 4;
            drawHpCorruption();
            hpBarEl.classList.remove('hit-impact');
            void hpBarEl.offsetWidth;
            hpBarEl.classList.add('hit-impact');
            spawnLocalSparks(hpBarEl, 8, false);
          }
          if (headPanel) {
            headPanel.classList.remove('hit-flash');
            void headPanel.offsetWidth;
            headPanel.classList.add('hit-flash');
          }
          if (SFX.comboHit) SFX.comboHit(1.0 + i * 0.25);
          if (FX.haptic) FX.haptic(12);
          resolve();
        };

        if (el && hpBarEl && typeof FX !== 'undefined' && typeof FX.launchRocket === 'function') {
          FX.launchRocket(el, hpBarEl, rCol, curveDir, onImpact);
        } else {
          setTimeout(onImpact, 140);
        }
      }, i * 60);
    }));

    await Promise.all(rocketPromises);

    // 3. Stigaprengja + Skaði & Álag (með seinkaðri slóð & fljótandi skaðatölu á lífsorkustikunni!)
    tv.hp = Math.max(0, tv.hp - ev.totalDmg);
    const finalPct = Math.max(0, (tv.hp / tv.maxHp) * 100);
    if (hpFillEl) hpFillEl.style.width = `${finalPct.toFixed(1)}%`;
    if (hpBarEl) {
      spawnHpDamagePop(hpBarEl, `−${ev.totalDmg}${ev.mult > 1 ? '!' : ''}`, finalPct, ev.mult >= 1.4 || ev.inFlow);
      spawnLocalSparks(hpBarEl, ev.mult > 1 ? 14 : 8, false);
    }
    S.score += ev.totalDmg;
    S.load = ev.nextLoad;
    tv.maxLoadToday = Math.max(tv.maxLoadToday, S.load);
    // Skrá raunverulegt álagsaugnablik dagsins fyrir X2 Atvikamiða í Eflingartíma!
    {
      const clk = (DAY_PARTS_V2[Math.min(tv.playIdx || 0, DAY_PARTS_V2.length - 1)] || DAY_PARTS_V2[0]).clock;
      const cand = ev.perCard
        .filter(c => c.def && c.def.type !== 'curse' && !c.inst.adapted)
        .sort((a, b) => (b.load || 0) - (a.load || 0))[0];
      if (cand && (!tv.peakStrainEvent || S.load >= tv.peakStrainEvent.strainAfter)) {
        tv.peakStrainEvent = {
          uid: cand.inst.uid,
          id: cand.def.id,
          name: cand.st.name || cand.def.name,
          art: cand.def.art,
          cardLoad: cand.load,
          strainAfter: Math.round(S.load),
          clock: clk
        };
      }
    }
    let pcPromoNote = '';
    if (ev.inFlow) {
      S.hitZoneCount = (S.hitZoneCount || 0) + 1;
      S.flowStreak = (S.flowStreak || 0) + 1;
      tv.flowPlaysToday++;
      if (typeof advancePersonalCausation === 'function') {
        const pcRes = advancePersonalCausation(1, false);
        if (pcRes.promoted) {
          const pcm = getPersonalCausationMeta(pcRes.to);
          pcPromoNote = ` · ${pcm.icon} ${pcm.label}!`;
        }
      }
    } else {
      S.flowStreak = 0;
    }
    if (ev.valueTrustGain > 0) {
      S.trust = Math.min(100, S.trust + ev.valueTrustGain);
    }

    if (SFX.comboHit) SFX.comboHit(ev.mult); else SFX.slam();
    triggerBoom(ev.totalDmg, ev.comboName, ev.mult, ev.inFlow);
    if (headPanel && typeof FX !== 'undefined' && typeof FX.firework === 'function') {
      const br = headPanel.getBoundingClientRect();
      FX.firework(br.left + br.width * 0.45, br.top + br.height * 0.7, ev.inFlow ? '#ecc26c' : '#e05252', 'hit');
    }

    // Núllstilla eins-leiks bjargráð (geyma hvort regla var þögguð í þessa lotu fyrir lokakælingu)
    const wasRuleMuted = !!tv.ruleMuted;
    tv.ruleMuted = false;
    tv.zeroLoadNext = false;
    tv.doubleDmgNext = false;

    // 4. Mismatch, MOHO Venjur, COPM þróun, Kjarnaverkefni & Merkingarbær spil
    let mismatchCard = null;
    let coreCompletedNow = false;
    let bonusDraw = 0;
    const newHabits = [];
    if (!S.cardPlayCounts) S.cardPlayCounts = {};

    ev.perCard.forEach(c => {
      // Spilaskrá dagsins: óskirnar í Samstarfi (eflingartímanum) byggjast á henni
      if (c.def && c.def.type !== 'curse') {
        if (!tv.playLog) tv.playLog = [];
        tv.playLog.push({ id: c.def.id, inFlow: !!ev.inFlow, load: c.load || 0, mismatch: !!c.mismatch });
      }
      if (c.mismatch) {
        if (!S.testedMismatches.includes(c.def.id)) S.testedMismatches.push(c.def.id);
        S.trust = Math.max(0, S.trust - 5);
        S.mohost.vol = Math.max(10, S.mohost.vol - 2);
        tv.mismatchCountToday++;
        mismatchCard = c.def;
      } else {
        if (c.def.type !== 'curse') {
          const prevCnt = S.cardPlayCounts[c.def.id] || 0;
          S.cardPlayCounts[c.def.id] = prevCnt + 1;
          if (prevCnt < HABIT_THRESHOLD && S.cardPlayCounts[c.def.id] >= HABIT_THRESHOLD) {
            newHabits.push(c.st.name);
          }
        }
        const isMeaningful = c.def.isCopmGoal || c.def.isCopingCard || !!c.st.adaptType
          || (ACTIVE_CLIENT.coreProject && c.def.id === ACTIVE_CLIENT.coreProject.cardId);
        if (isMeaningful) tv.meaningfulPlaysToday++;
      }

      if (c.st.draw) bonusDraw += c.st.draw;

      if (c.def.isCopmGoal && !c.mismatch) {
        const gSt = getGoalState(c.def.goalId);
        if (gSt) {
          gSt.plays = (gSt.plays || 0) + 1;
          if (ev.inFlow) gSt.flowPlays = (gSt.flowPlays || 0) + 1;
          const prevStage = gSt.stage || 1;
          const evoRes = addGoalEvolutionXp(c.def.goalId, ev.inFlow ? 2 : 1);
          if (evoRes.evolved) {
            tv.evolutionsToday.push({ goalId: c.def.goalId, fromStage: prevStage, toStage: evoRes.newStage });
          }
        }
      }

      if (ACTIVE_CLIENT.coreProject && c.def.id === ACTIVE_CLIENT.coreProject.cardId) {
        S.corePlaysCount = (S.corePlaysCount || 0) + 1;
        const cp = ACTIVE_CLIENT.coreProject;
        // Línan við ★-spilið (steps[n].bubble) segir að skrefið hafi tekist: aðeins í Flæði eða sem trompspil
        if (!c.mismatch && (S.coreProjectDone || ev.inFlow)) {
          const skref = cp.steps[S.coreProjectDone ? cp.steps.length - 1 : (S.coreProjectSteps || 0)];
          S.tblBubble = (skref && skref.bubble) || null;
        }
        if (!S.coreProjectDone && ev.inFlow) {
          const prevStep = S.coreProjectSteps || 0;
          S.coreProjectSteps = Math.min(cp.maxSteps, prevStep + 1);
          S.trust = Math.min(100, S.trust + 4);
          if (S.coreProjectSteps >= cp.maxSteps) {
            S.coreProjectDone = true;
            S.trust = Math.min(100, S.trust + 12);
            applyMohostGain('vol', 10);
            (S.copmActiveGoals || []).forEach(g => { g.s = Math.min(10, +(g.s + 1.5).toFixed(1)); });
            syncCopmAvg();
            coreCompletedNow = true;
          }
        }
      }
    });

    if (mismatchCard) SFX.crash();

    // 5. MOHOST-hækkun (1-þreps/dag hámark) + Orbs inn í sexhyrninginn!
    const levelUps = [];
    const hexTarget = document.body.classList.contains('pc-mode')
      ? byId('t3-hex-pc-svg')
      : byId('t3-hex-btn');

    MOHOST_KEYS.forEach(k => {
      const gain = ev.mohoGains[k] || 0;
      if (gain > 0) {
        const dm = DOM_META[k];
        const res = applyMohostGain(k, gain);
        if (res.applied > 0) tv.mohoGainedToday[k] = (tv.mohoGainedToday[k] || 0) + res.applied;
        if (res.leveledUp) {
          levelUps.push({ k, oldLv: res.oldLv, newLv: res.newLv });
          tv.mohoLevelUpsToday.push({ k, oldLv: res.oldLv, newLv: res.newLv });
        }
        if (headPanel && hexTarget && typeof FX !== 'undefined' && typeof FX.spawnXpOrbs === 'function' && (res.applied > 0 || res.capped)) {
          FX.spawnXpOrbs(headPanel, hexTarget, dm.col, ev.inFlow ? 5 : 3, () => {
            if (typeof FX.burstEl === 'function') FX.burstEl(hexTarget, dm.col, 10, 5, true, 'xp');
          });
        }
      }
    });

    // Fjarlægja spiluð spil úr raufum & hendi
    tv.partResults[tv.playIdx] = 'won';
    tv.playsLeft--;
    tv.playIdx++;
    if (tv.playIdx < tv.partResults.length && tv.hp > 0) tv.partResults[tv.playIdx] = 'cur';

    const playedSet = new Set(selUids);
    S.hand.forEach(h => {
      if (playedSet.has(h.uid)) {
        S.discard.push(h);
        const el = cardEls.get(h.uid);
        if (el) { el.classList.remove('out'); el.remove(); cardEls.delete(h.uid); }
      }
    });
    S.hand = S.hand.filter(h => !playedSet.has(h.uid));
    tv.slots = [null, null, null];
    tv.selected = [];
    tv.bonusDrawNext = Math.min(1, bonusDraw);
    const habitNote = newHabits.length ? ` · 🔄 Ný venja: ${newHabits.join(', ')} (−5% álag)!` : '';
    tv.lastComboNote = mismatchCard
      ? `Óhentugt spil: ${getComplaintForCard(mismatchCard)}`
      : `${ev.comboName} (−${ev.totalDmg})${ev.inFlow ? ' · 3× MOHOST Flæði!' : ''}${pcPromoNote}${habitNote}`;
    S.mood = S.load >= 85 ? 'anxious' : mismatchCard ? 'gruff' : 'interested';

    const needsPause = levelUps.length > 0 || coreCompletedNow || tv.hp <= 0 || tv.playsLeft <= 0 || S.trust <= 10;
    if (needsPause && S.tblBubble) {
      // Næsti skjár eða gluggi myndi fela blöðruna: gefa tíma til að lesa (smellur heldur áfram)
      renderTableV3();
      await waitForRead(Math.max(3000, S.tblBubble.length * 45));
    } else if (needsPause) {
      renderTableV3();
      await wait(levelUps.length > 0 ? 420 : 220);
    }

    for (const lu of levelUps) {
      await showMohoLevelUpOverlay(lu.k, lu.oldLv, lu.newLv);
    }
    if (coreCompletedNow) showCoreProjectModal('complete');

    if (S.trust <= 10) {
      S.busy = false;
      setHotSparks(false);
      S.phase = 'end'; S.endResult = 'dropout'; render(); return;
    }

    // 6. Sigur (0 HP)
    if (tv.hp <= 0) {
      tv.shattered = true;
      renderTableV3();
      if (headPanel && typeof FX !== 'undefined' && typeof FX.shatterElement === 'function') {
        FX.shatterElement(headPanel, '#e05252');
      }
      if (SFX.shatter) SFX.shatter(); else SFX.win();
      await wait(850);

      const stars = 1 + (tv.flowPlaysToday >= 1 ? 1 : 0) + ((tv.playsLeft >= 1 || tv.maxLoadToday < 85) ? 1 : 0);
      S.winStreak = (S.winStreak || 0) + 1;
      if (typeof advancePersonalCausation === 'function') advancePersonalCausation(0, true);
      S.totalStars = (S.totalStars || 0) + stars;
      S.momentumNext = true;
      S.lastOutcome = tv.flowPlaysToday > 0 ? 'zone_win' : 'win';
      S.trust = Math.min(100, S.trust + (tv.flowPlaysToday > 0 ? 7 : 4));
      const weakestDom = [...MOHOST_KEYS].sort((a, b) => (S.mohost[a] ?? 34) - (S.mohost[b] ?? 34))[0];
      if (weakestDom) {
        const r = applyMohostGain(weakestDom, 2);
        if (r.applied > 0) tv.mohoGainedToday[weakestDom] += r.applied;
        if (r.leveledUp) tv.mohoLevelUpsToday.push({ k: weakestDom, oldLv: r.oldLv, newLv: r.newLv });
      }
      (S.copmActiveGoals || []).forEach(g => {
        g.prevP = g.p; g.prevS = g.s;
        g.p = Math.min(10, +(g.p + 0.5).toFixed(1));
        if (tv.flowPlaysToday > 0) g.s = Math.min(10, +(g.s + 0.5).toFixed(1));
      });
      syncCopmAvg();

      buildDaySummary(S.lastOutcome, stars);
      S.busy = false;
      setHotSparks(false);
      if (S.day >= S.maxDays && mohostGradCheck().ok) {
        applyFinalCopmReassessment();
        if (utskriftOk()) { ljukaViku(); return; }
      }
      openReward();
      return;
    }

    // 7. Lotur búnar -> CMOP-E Þátttaka eða Stöðnun
    if (tv.playsLeft <= 0) {
      S.winStreak = 0;
      S.momentumNext = false;
      const engNeed = S.day <= 2 ? 2 : 3;
      const engMet = tv.flowPlaysToday >= 2 || tv.meaningfulPlaysToday >= engNeed;
      S.lastOutcome = engMet ? 'engagement' : 'safe_fail';
      S.mood = engMet ? 'thinking' : 'tired';
      if (engMet && typeof advancePersonalCausation === 'function') advancePersonalCausation(1, false);
      if (!engMet) S.mohost.vol = Math.max(15, S.mohost.vol - 4);
      buildDaySummary(S.lastOutcome, engMet ? 1 : 0);
      await wait(550);
      S.busy = false;
      setHotSparks(false);
      S.phase = 'reward';
      render();
      return;
    }

    // 8. Næsta lota: −8% kæling (0% á halfCool-degi nema mildað/þaggað) og fylla hönd
    const old = snapCards();
    const halfCoolActive = !wasRuleMuted && !tv.ruleMutedAllDay && tv.challenge.ruleType === 'halfCool';
    const turnCool = halfCoolActive ? (tv.challenge.ruleSoftened ? 4 : 0) : 8;
    if (S.load > 0 && turnCool > 0) S.load = Math.max(0, S.load - turnCool);
    drawHandV3(getTargetHandSize());
    if ((tv.collabHandRoundsLeft || 0) > 0) tv.collabHandRoundsLeft--;
    tv.bonusDrawNext = 0;
    S.busy = false;
    renderTableV3(old);
  }

  function useToolV3(toolId) {
    if (S.busy || !S.tv2) return;
    const tv = S.tv2;
    if ((S.usedToolsToday || []).includes(toolId)) return;
    const tool = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === toolId);
    if (!tool) return;

    S.usedToolsToday.push(toolId);
    tv.meaningfulPlaysToday++;
    const isLensMatch = tool.cmopLens && tv.challenge.cmopLens && tool.cmopLens === tv.challenge.cmopLens;
    const btn = document.querySelector(`.t3-tool-card[data-tool-id="${toolId}"]`);
    if (btn && typeof FX !== 'undefined' && typeof FX.burstEl === 'function') {
      FX.burstEl(btn, isLensMatch ? '#ecc26c' : '#48b8b0', 20, 5.2);
    }
    if (SFX.tool) SFX.tool(); else SFX.zone();

    if (tool.loadDelta) S.load = Math.max(0, S.load + tool.loadDelta);
    let matchNote = '';
    if (isLensMatch) {
      if (tool.effect === 'muteRule') {
        tv.ruleMutedAllDay = true;
        matchNote = ' · CMOP-E samsvörun: Regla þögguð ALLAN DAGINN!';
      } else {
        tv.ruleMuted = true;
        matchNote = ' · CMOP-E samsvörun: Regla þögguð í þennan leik!';
      }
    }

    if (tool.effect === 'zeroLoad') {
      tv.zeroLoadNext = true;
      tv.lastComboNote = `${tool.name} virkt: næsta blanda kostar 0% álag!${matchNote}`;
    } else if (tool.effect === 'muteRule') {
      tv.ruleMuted = true;
      tv.lastComboNote = `${tool.name}: regla þögguð (${tool.loadDelta}% álag)!${matchNote}`;
    } else if (tool.effect === 'redraw') {
      S.hand.forEach(h => {
        const el = cardEls.get(h.uid);
        if (el) { el.remove(); cardEls.delete(h.uid); }
      });
      S.discard.push(...S.hand);
      S.hand = [];
      tv.slots = [null, null, null];
      tv.selected = [];
      focusUid = null;
      drawHandV3(getTargetHandSize());
      tv.lastComboNote = `${tool.name}: ný spil á hendi & ${tool.loadDelta}% álag!${matchNote}`;
    } else if (tool.effect === 'doubleDmg') {
      tv.doubleDmgNext = true;
      tv.lastComboNote = `${tool.name}: 1,5× kraftur á næstu blöndu!${matchNote}`;
    } else if (tool.effect === 'extraPlay') {
      tv.playsLeft++;
      tv.maxPlays++;
      if (Array.isArray(tv.partResults)) tv.partResults.push('todo');
      const ldTxt = tool.loadDelta ? ` & ${tool.loadDelta}% álag` : '';
      tv.lastComboNote = `${tool.name}: +1 auka lota í dag${ldTxt}!${matchNote}`;
    } else {
      tv.lastComboNote = `${tool.name}: ${tool.loadDelta}% álag!${matchNote}`;
    }

    S.mood = 'thinking';
    byId('t3-tools-modal')?.classList.add('hidden');
    renderTableV3();
  }

  // ==========================================================================
  // PUBLIC CONTRACT ENTRY POINTS (window.*)
  // ==========================================================================
  window.startTable = function startTable() {
    if (S.deck.length === 0) syncDeckFromDiagnosis();
    ensureStarterToolsUnlocked();
    S.phase = 'table';
    focusUid = null;
    lastSceneKey = '';
    cardEls.forEach(el => el.remove());
    cardEls.clear();

    const ch = getDailyChallenge(S.day);
    S.target = ch.hp;
    S.score = 0;

    const bal = getOccupationalBalanceInfo();
    const en = S.enablementNextDay || { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
    const startExtra = (!ch.ruleSoftened && ch.startLoadExtra) ? ch.startLoadExtra : 0;
    const extraDayDelta = S.nextDayLoadDelta || 0;
    S.nextDayLoadDelta = 0;
    S.load = Math.max(0, Math.min(85, 18 + startExtra + extraDayDelta - (bal.balanced ? 4 : 0) - (en.loadReduction || 0)));
    const firstBonusDraw = en.firstHandBonus || 0;
    const collabRounds = en.bonusHandRounds || 0;
    const guaranteeCopm = !!en.guaranteeCopmGoal;
    const contract = en.contract || null;   // samningsmiðinn úr Samstarfi (3 stig)
    S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };

    S.mohostDayStartCode = {};
    const mohoStartSnap = {};
    const mohoGainedToday = {};
    MOHOST_KEYS.forEach(k => {
      S.mohostDayStartCode[k] = riaf(Math.round(S.mohost[k] ?? 34));
      mohoStartSnap[k] = S.mohost[k] ?? 34;
      mohoGainedToday[k] = 0;
    });

    S.turn = 1;
    S.hitZoneCount = 0;
    S.flowStreak = 0;
    S.busy = false;
    S.mood = 'tired';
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
      slots: [null, null, null],
      selected: [],
      ruleMuted: false,
      ruleMutedAllDay: false,
      zeroLoadNext: false,
      doubleDmgNext: false,
      momentumActive: !!S.momentumNext,
      bonusDrawNext: firstBonusDraw,
      collabHandRoundsLeft: collabRounds,
      maxLoadToday: S.load,
      peakStrainEvent: null,
      curseSeenToday: null,
      flowPlaysToday: 0,
      meaningfulPlaysToday: 0,
      mismatchCountToday: 0,
      mohoStartSnap,
      mohoGainedToday,
      mohoLevelUpsToday: [],
      evolutionsToday: [],
      trustStartToday: S.trust,
      shattered: false,
      lastComboNote: '',
      playLog: [],
      contract
    };
    S.momentumNext = false;

    S.drawPile = shuffleArray(S.deck);
    S.discard = [];
    S.hand = [];
    if (guaranteeCopm) {
      const gIdx = S.drawPile.findIndex(c => CARDS[c.id]?.isCopmGoal);
      if (gIdx >= 0) S.hand.push(S.drawPile.splice(gIdx, 1)[0]);
    }
    drawHandV3(getTargetHandSize());
    if ((S.tv2.collabHandRoundsLeft || 0) > 0) {
      S.tv2.collabHandRoundsLeft--;
      S.tv2.lastComboNote = `🤝 Morgunáætlun virk: +1 auka spil á hendi í fyrstu 2 lotunum${guaranteeCopm ? ' + COPM-markmiðsspil í 1. hönd!' : '!'}`;
    }
    S.tv2.bonusDrawNext = 0;

    document.body.setAttribute('data-time', '0');
    render();
  };

  window.getTableClientMood = function getTableClientMood() {
    if (!S) return 'tired';
    const isPainDay = !!(S.tv2 && S.tv2.challenge && S.tv2.challenge.ruleType === 'needPrep');
    if (S.mood === 'gruff' || S.mood === 'angry') return 'gruff';          // 6–8: reiður (óhentugt spil)
    if (S.load >= 85) return isPainDay ? 'pain' : 'anxious';               // 3–5: kvíðinn (12–14: verkjaður á verkjadegi)
    if (isPainDay && S.load >= 50) return 'pain';                          // 12–14: verkjaður á verkjadegi
    if (S.load >= 50) return 'interested';                                 // 9–10: glaður/sáttur (Flæði!)
    return 'tired';                                                        // 1–2: default / leiður / þreyttur
  };

  // Markmiðsspil sem er ekki enn komið í stokkinn: Stiginn sýnir það eins og það mun líta út á borðinu.
  // Markmiðinu er bætt tímabundið við stöðuna svo borði, ★ og álag reiknist rétt, og svo tekið strax út aftur.
  window.buildGoalCardV3 = function buildGoalCardV3(goalId, tierKey, tier) {
    const uid = 'stg_forsyn', loadMod = tier.loadMod || 0, baseMod = tier.baseMod || 0;
    S.copmActiveGoals.push({ id: goalId, tier: tierKey, stage: 1, xp: 0, loadMod, baseMod });
    try { return getOrBuildCardEl({ uid, id: `goal_${goalId}`, adapted: false, goalLoadMod: loadMod, goalBaseMod: baseMod }, [], {}); }
    finally { S.copmActiveGoals.pop(); cardEls.delete(uid); }
  };

  window.renderTable = function renderTable() {
    renderTableV3();
  };

  window.playComboV3 = playComboV3;
  window.useToolV3 = useToolV3;
  window.getTableToolsForToday = getTableToolsForToday;

  window.undoSlotsV3 = function undoSlotsV3() {
    if (S.busy || !S.tv2) return;
    const old = snapCards();
    S.tv2.slots = [null, null, null];
    S.tv2.selected = [];
    SFX.tap();
    renderTableV3(old);
  };

  window.closeFocusV3 = function closeFocusV3(fromBackdrop = false) {
    if (!focusUid) return;
    if (fromBackdrop && performance.now() - focusOpenedAt < 260) return;
    const old = snapCards();
    focusUid = null;
    SFX.tap();
    renderTableV3(old);
  };

  window.slotFocusedCardV3 = function slotFocusedCardV3() {
    if (!focusUid) return;
    const old = snapCards();
    if (putInSlot(focusUid)) renderTableV3(old);
  };

  window.stepFocusV3 = function stepFocusV3(dir) {
    if (!focusUid || !S || !S.tv2) return;
    const slottedSet = new Set(getSelectedUids());
    const browseList = S.hand.filter(h => !slottedSet.has(h.uid) || h.uid === focusUid);
    if (browseList.length <= 1) return;
    const idx = browseList.findIndex(h => h.uid === focusUid);
    const nextIdx = (idx + dir + browseList.length) % browseList.length;
    focusUid = browseList[nextIdx].uid;
    SFX.tap();
    renderTableV3();
  };

  window.openMohoModalV3 = function openMohoModalV3() {
    byId('t3-moho-modal')?.classList.remove('hidden');
    renderTableV3();
    SFX.tap();
  };
  window.closeMohoModalV3 = function closeMohoModalV3() {
    byId('t3-moho-modal')?.classList.add('hidden');
    SFX.tap();
  };

  window.openToolsModalV3 = function openToolsModalV3() {
    byId('t3-tools-modal')?.classList.remove('hidden');
    renderTableV3();
    SFX.tap();
  };
  window.closeToolsModalV3 = function closeToolsModalV3() {
    byId('t3-tools-modal')?.classList.add('hidden');
    SFX.tap();
  };

  window.finishTableVictory = function finishTableVictory() {
    byId('tv2-win-pop')?.classList.add('hidden');
    openReward();
  };
})();
