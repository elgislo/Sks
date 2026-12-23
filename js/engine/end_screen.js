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

// Lokaskjárinn skrunar aldrei: komist skýrslan ekki fyrir skiptist hún í fjóra flipa,
// og sé flipinn enn of hár minnkar efnið þangað til það passar.
let endResizeBound = false, endResizeT = null;
function endaFlipi(flipi) {
  const card = document.getElementById('end-card');
  if (!card) return;
  card.dataset.flip = flipi;
  document.querySelectorAll('#end-flipar button').forEach(e => e.setAttribute('aria-pressed', String(e.dataset.f === flipi)));
  const b = document.getElementById('end-body');
  b.style.zoom = '';
  if (!card.classList.contains('med-flipum')) return;
  for (let z = 0.96; z >= 0.6 && endaYfir() > 1; z -= 0.04) b.style.zoom = z.toFixed(2);
}
function endaYfir() {
  const card = document.getElementById('end-card'), rot = document.documentElement;
  return Math.max(card.scrollHeight - card.clientHeight, rot.scrollHeight - window.innerHeight);
}
function radaLokaskja() {
  if (!S || S.phase !== 'end') return;
  const card = document.getElementById('end-card');
  card.classList.remove('med-flipum');
  const b = document.getElementById('end-body');
  b.style.zoom = '';
  // Tölva: munar litlu? Þá minnkar skýrslan örlítið og sést öll í einu, án flipa
  if (!document.body.classList.contains('mobile-mode') && window.innerHeight > 480) {
    for (let z = 0.96; z >= 0.84 && endaYfir() > 1; z -= 0.04) b.style.zoom = z.toFixed(2);
    if (endaYfir() <= 1) return;
  }
  card.classList.toggle('med-flipum', endaYfir() > 1);
  endaFlipi(card.dataset.flip || 'endir');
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
    scr.classList.remove('is-grad', 'is-gold', 'is-dropout', 'is-opinn');
    scr.classList.add(isGrad ? 'is-grad' : isDrop ? 'is-dropout' : 'is-opinn');
    if (isGold) scr.classList.add('is-gold');
  }
  if (sun) sun.classList.toggle('hidden', !isGrad);
  if (portTag) {
    portTag.classList.toggle('hidden', !isDrop);
    if (isDrop) portTag.textContent = 'BROTTFALL';
  }

  drawClientPortrait(document.getElementById('end-port'), isGrad ? 'interested' : isDrop ? 'anxious' : 'thinking', false);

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
      : `📩 YFIRMAÐUR: „Sjö dagar eru liðnir, ${S.playerName}. Við höfum ekki svigrúm fyrir framlengingu — ég tek málið af listanum. Hvernig þetta fer kemur víst í ljós.“`);

  S.endAnimPlayed = true;
  const takki = document.getElementById('btn-end-restart');
  if (takki) takki.textContent = vikaVirk() ? 'ÁFRAM ▶' : '🔄 SPILA AFTUR';
  if (firstPlay && card) card.dataset.flip = 'endir';
  if (!endResizeBound) { endResizeBound = true; window.addEventListener('resize', () => { clearTimeout(endResizeT); endResizeT = setTimeout(radaLokaskja, 160); }); }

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
      ? `<strong>${S.relapses}× bakslag</strong> á sömu vikunni — mörkin voru ítrekað brotin og trú ${clientName('gen')} á eigin getu gaf sig.`
      : `Krísusamtalið við útidyrnar tókst ekki — ${ACTIVE_CLIENT.name} upplifði að ekki væri hlustað á þarfir sínar og mörk.`;
    const clinicalTip = S.trust <= 10
      ? 'Ábending: Forðastu dómhörð/stjórnsöm viðtalssvör og óhentug spil sem ganga þvert á áhugamál og félagsþörf skjólstæðings.'
      : 'Ábending: Undirbúðu þungu verkin og hvíldu á milli, nýttu bjargráðin áður en þreytan safnast upp og hlustaðu vel í krísusamtalinu.';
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
    // Opinn endi: vikan er búin en framhaldið óvíst. Ekki tap, svo hér er hvorki rautt né listi yfir það sem vantaði.
    if (stamp) {
      stamp.className = 'end-stamp px opinn';
      stamp.textContent = 'VIKUNNI LOKIÐ';
    }
    if (kicker) kicker.textContent = `VIKULOK • DAGUR ${S.maxDays}/${S.maxDays} • TRAUST ${S.trust}%`;
    if (t) {
      t.textContent = 'Framhaldið er óskrifað';
      t.style.color = '#2f5f73';
    }
    if (sub) sub.textContent = `Sjö dagarnir með ${clientName('dat')} eru liðnir. Enginn veit enn hvernig þetta fer.`;
    b.innerHTML = `
      <div class="end-epilogue-box opinn">
        <div class="end-epilogue-lbl mono">6 VIKUM SÍÐAR…</div>
        <div class="end-autt" role="img" aria-label="Auð síða í dagbókinni"></div>
      </div>
      ${metricsHtml}
      ${bottomPairHtml}
      <div class="end-boss-memo">${bossLine}</div>`;
    if (firstPlay && SFX.trait) SFX.trait(1);
  }
  radaLokaskja();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(radaLokaskja);
}
