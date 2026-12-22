// ============================================================================
// 13.7 SJÚKRASKRÁ / CLINICAL CHARACTER SHEET (MOHOST 6 SVIÐ + CMOP-E + COPM)
// ============================================================================
let ehrTab = 'mat';
function openEhrModal() {
  document.getElementById('ehr-pop').classList.remove('hidden');
  renderEhrModal();
  SFX.tap();
}
function closeEhrModal() {
  document.getElementById('ehr-pop').classList.add('hidden');
  SFX.tap();
}
function setEhrTab(t) { ehrTab = t; SFX.tap(); renderEhrModal(); }

function renderEhrModal() {
  if (!S) return;
  document.getElementById('ehr-header-txt').textContent = `🖥️ SJÚKRASKRÁ • ${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} ÁRA) • DAGUR ${S.day}/${S.maxDays}`;
  const tabs = [
    { id:'mat', lbl:'📊 Mat (COPM & MOHOST)' },
    { id:'profile', lbl:'🧭 MOHO & CMOP-E Prófíll' },
    { id:'ref', lbl:'📄 Tilvísun (Læknabréf)' }
  ];
  document.getElementById('ehr-tabs').innerHTML = tabs.map(t =>
    `<button onclick="setEhrTab('${t.id}')" class="ehr-tab px ${ehrTab === t.id ? 'active' : ''}">${t.lbl}</button>`
  ).join('');

  const body = document.getElementById('ehr-body');
  if (ehrTab === 'mat') {
    const mGrad = mohostGradCheck();
    const gP = copmGainPerf(), gS = copmGainSat(), cOk = copmGradOk();
    const fmtD = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}`;
    const goals = S.copmActiveGoals || [];
    const bal = getOccupationalBalanceInfo();
    const copmRows = goals.length
      ? goals.map((g, i) => {
          const def = getGoalDef(g.id);
          const dP = +(g.p - g.initP).toFixed(1), dS = +(g.s - g.initS).toFixed(1);
          const colP = dP >= 2 ? '#4ade80' : dP > 0 ? '#facc15' : '#94a3b8';
          const colS = dS >= 2 ? '#4ade80' : dS > 0 ? '#facc15' : '#94a3b8';
          const need = evoNeededForStage(g.stage || 1, g);
          return `<tr>
            <td>${i + 1}. ${def ? def.title : g.id}<br><span style="color:#5eead4; font-size:10.5px;">${def ? def.area : ''} • Mikilvægi ${g.importance || def?.importance || 8}/10 • Stig ${['I','II','III'][Math.max(0, (g.stage || 1) - 1)]}${need > 0 ? ` (Framvinda ${g.xp || 0}/${need})` : ' ★'}</span></td>
            <td>${fmtCopmVal(g.initP)} / ${fmtCopmVal(g.initS)}</td>
            <td><strong>${fmtCopmVal(g.p)} / ${fmtCopmVal(g.s)}</strong></td>
            <td><strong style="color:${colP};">${fmtD(dP)}</strong> / <strong style="color:${colS};">${fmtD(dS)}</strong></td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="4" style="color:#94a3b8; font-style:italic;">Engin COPM-markmið skráð ennþá (veljast eftir 1. viðtal).</td></tr>`;

    const mohostRows = MOHOST_KEYS.map(k => {
      const dm = DOM_META[k], val = Math.round(S.mohost[k] ?? 34), lv = mohoLevel(val);
      const isRev = !!(S.mohostRev && S.mohostRev[k]);
      const guess = S.guessMohost && S.guessMohost[k];
      if (!isRev) {
        return `<tr>
          <td>${dm.icon} ${dm.full}</td>
          <td>${guess ? `<span style="color:#facc15;">${fmtMohostGuess(guess)} (óstaðfest mat)</span>` : '<span style="color:#94a3b8;">? Ómetið</span>'}</td>
          <td style="color:#94a3b8; font-style:italic;">${guess ? 'Staðfestist við rétta greiningu í matsblaði.' : 'Skimaðu út frá tilvísun og viðtali.'}</td>
        </tr>`;
      }
      return `<tr>
        <td>${dm.icon} ${dm.full}</td>
        <td><strong style="color:${lv.col};">${lv.label}</strong> (${val}%)</td>
        <td>${lv.desc}</td>
      </tr>`;
    }).join('');
    const revCount = MOHOST_KEYS.filter(k => S.mohostRev && S.mohostRev[k]).length;
    const gradMohostLbl = revCount === MOHOST_KEYS.length
      ? mGrad.label
      : `Skimað ${revCount}/6 sviðum (ljúktu við mat!)`;

    body.innerHTML = `
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
          <span>📋 COPM – 1–10 SKRÁNING (KJARNAMATSTÆKI CMOP-E)</span>
          <button type="button" onclick="openHelp('copm')" class="q-help q-mini" title="Um COPM">?</button>
        </div>
        <div style="font-size:11.5px; color:#94a3b8; margin-bottom:6px;">
          Framkvæmd: <strong>${(S.copmInitPerf ?? S.copmInit).toFixed(1)} → ${S.copmPerf.toFixed(1)}</strong> (<strong style="color:${gP >= 2 ? '#4ade80' : '#facc15'};">ΔF ${fmtD(gP)}</strong>) •
          Ánægja: <strong>${(S.copmInitSat ?? S.copmInit).toFixed(1)} → ${S.copmSat.toFixed(1)}</strong> (<strong style="color:${gS >= 2 ? '#4ade80' : '#facc15'};">ΔÁ ${fmtD(gS)}</strong>) •
          ⚖️ Iðjujafnvægi: <strong>${bal.balanced ? 'Virkt (' + bal.areas.join(' + ') + ')' : (bal.areas.join(', ') || 'Engin')}</strong>
        </div>
        <table class="ehr-table">
          <thead><tr><th>Markmið (Iðja sem lokamarkmið)</th><th>Upphaf (F/Á)</th><th>Núna (F/Á)</th><th>Breyting (ΔF / ΔÁ)</th></tr></thead>
          <tbody>${copmRows}</tbody>
        </table>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
          <span>📊 MOHOST SKIMUN (6 SVIÐ • FAIR: R / I / A / F)</span>
          <button type="button" onclick="openHelp('mohost')" class="q-help q-mini" title="Um MOHOST">?</button>
        </div>
        <table class="ehr-table">
          <thead><tr><th>Svið</th><th>Staða</th><th>Túlkun</th></tr></thead>
          <tbody>${mohostRows}</tbody>
        </table>
      </div>
      <div class="ehr-panel" style="border-left-color:#facc15;">
        <div class="px" style="font-size:12px; color:#facc15; margin-bottom:4px;">🎓 ÚTSKRIFTARSKILYRÐI FÆRIBANDSINS</div>
        <div class="ehr-check-grid">
          <div class="ehr-check ${mGrad.ok && revCount === MOHOST_KEYS.length ? 'ok' : ''}">${mGrad.ok && revCount === MOHOST_KEYS.length ? '✅' : '⏳'} MOHOST: ${gradMohostLbl}</div>
          <div class="ehr-check ${cOk ? 'ok' : ''}">${cOk ? '✅' : '⏳'} COPM (≥+2.0): ΔF ${fmtD(gP)} / ΔÁ ${fmtD(gS)}</div>
          <div class="ehr-check ${S.trust >= 50 ? 'ok' : ''}">🤝 Traust: ${S.trust}% • Bakslög: ${S.relapses}/${S.maxRelapses}</div>
          <div class="ehr-check">⏳ Dagar eftir: ${S.maxDays - S.day + 1} af ${S.maxDays}</div>
        </div>
      </div>
    `;
  } else if (ehrTab === 'profile') {
    const mRows = MOHOST_KEYS.map(k => {
      const rev = S.mohostRev[k];
      return `<tr><td>${DOM_META[k].icon} ${DOM_META[k].short}</td><td>${rev ? `<strong style="color:#4ade80;">✓ ${S.mohostTrue[k]} (Staðfest)</strong>` : (S.guessMohost[k] ? `<span style="color:#facc15;">${fmtMohostGuess(S.guessMohost[k])} (óstaðfest)</span>` : '<span style="color:#94a3b8;">Ómetið (?)</span>')}</td></tr>`;
    }).join('');
    const intTxt = S.interestsRev.length
      ? S.interestsRev.map(i => `<strong style="color:#4ade80;">✓ ${INTEREST_META[i]?.icon || ''} ${INTEREST_META[i]?.name || i}</strong>`).join(', ')
      : '<span style="color:#94a3b8;">Engin áhugamál staðfest enn</span>';
    const socTxt = S.socialPrefRev
      ? `<strong style="color:#4ade80;">✓ ${ACTIVE_CLIENT.trueSocialPref === 'group' ? '👥 Hópur / félagsskapur' : '👤 Einvera / rólegt umhverfi'}</strong>`
      : (S.guessSocialPref ? `<span style="color:#facc15;">${S.guessSocialPref === 'group' ? 'Hópur' : 'Einvera'} (óstaðfest)</span>` : '<span style="color:#94a3b8;">Ómetið</span>');

    const mp = (ACTIVE_CLIENT && ACTIVE_CLIENT.mohoProfile) || {};
    const pcm = typeof getPersonalCausationMeta === 'function' ? getPersonalCausationMeta(S.personalCausation) : { icon:'🌱', label:'Lág trú', col:'#fbbf24', desc:'' };
    const valTxt = S.valueRev && mp.value
      ? `<strong style="color:#4ade80;">✓ ${mp.value.short}</strong> — ${mp.value.full}`
      : '<span style="color:#94a3b8;">Óuppgötvað (hlustaðu eftir gildum í viðtali)</span>';
    const roleTxt = S.roleRev && mp.role
      ? `<strong style="color:#4ade80;">✓ ${mp.role.short}</strong> — ${mp.role.full}`
      : '<span style="color:#94a3b8;">Óuppgötvað (hlustaðu eftir hlutverkum í viðtali)</span>';
    const habitNames = Object.entries(S.cardPlayCounts || {})
      .filter(([, cnt]) => cnt >= HABIT_THRESHOLD)
      .map(([cid]) => CARDS[cid]?.name || cid);
    const habitsTxt = habitNames.length
      ? `<strong style="color:#5eead4;">🔄 ${habitNames.join(', ')}</strong> (−5% álag)`
      : '<span style="color:#94a3b8;">Engin spil orðin að venju enn (spilaðu sama iðjuspili 3×)</span>';
    const capRows = ['comm', 'proc', 'mot'].map(k => {
      const dm = DOM_META[k];
      return S.mohostRev[k]
        ? `${dm.icon} ${dm.short}: <strong style="color:${mohoLevel(S.mohost[k]).col};">${mohoLevel(S.mohost[k]).code}</strong>`
        : `${dm.icon} ${dm.short}: <span style="color:#94a3b8;">?</span>`;
    }).join(' • ');
    const envPhysTxt = S.mohostRev.env && mp.envPhysical
      ? mp.envPhysical
      : '<span style="color:#94a3b8;">Skimaðu efnislegt umhverfi í viðtali og á matsblaði.</span>';
    const envSocTxt = S.socialPrefRev && mp.envSocial
      ? mp.envSocial
      : socTxt;

    const cp = ACTIVE_CLIENT.coreProject;
    const cpTxt = !S.coreProjectUnlocked
      ? '<span style="color:#94a3b8;">🔒 Óuppgötvað (hlustaðu vandlega eftir merkingu &amp; gildum í viðtölum!)</span>'
      : S.coreProjectDone
      ? `<strong style="color:#fde047;">🏆 KLÁRAÐ! ${cp.title} (3/3)</strong>`
      : `<strong style="color:#facc15;">✨ OPNAÐ: ${cp.title} — Skref ${S.coreProjectSteps}/${cp.maxSteps} (spilaðu í 50–99% Flæði!)</strong>`;

    const uos = getUseOfSelfSummary();
    const histTxt = (S.dayHistory && S.dayHistory.length)
      ? S.dayHistory.map(h => `D${h.day}: ${h.label}`).join(' • ')
      : 'Enginn dagur kláraður enn';
    const adapts = (S.adaptLog && S.adaptLog.length) ? S.adaptLog.join(', ') : 'Engar';
    const advs = (S.advocacyLog && S.advocacyLog.length) ? S.advocacyLog.join(', ') : 'Engin';
    const coaches = (S.coachLog && S.coachLog.length) ? S.coachLog.join(', ') : 'Engin';
    const tools = (S.unlockedTools && S.unlockedTools.length)
      ? S.unlockedTools.map(id => ACTIVE_CLIENT.copingTools.find(x => x.id === id)?.name).filter(Boolean).join(', ')
      : 'Engin';
    const cluesHtml = S.clues.length
      ? S.clues.map(c => `<div style="padding:5px 8px; margin-top:5px; background:#0c171c; border:1px solid #223944; border-radius:7px; font-size:12px;">${c}</div>`).join('')
      : '<div style="color:#94a3b8; font-size:12px;">Engar viðtalsathugasemdir skráðar enn.</div>';

    body.innerHTML = `
      <div class="ehr-panel" style="border-left-color:#38bdf8;">
        <div class="px" style="font-size:12px; color:#38bdf8; margin-bottom:5px; display:flex; align-items:center; gap:6px;">
          <span>📖 MOHO — LÍKAN UM IÐJU MANNSINS (4 STOÐIR)</span>
          <button type="button" onclick="openHelp('moho')" class="q-help q-mini" title="Um MOHO">?</button>
        </div>
        <table class="ehr-table"><tbody>
          <tr><td><strong>1. Vilji</strong> <button type="button" onclick="openHelp('vol')" class="q-help q-mini" title="Um Vilja">?</button><br><span style="font-size:10px; color:#94a3b8;">Volition</span></td><td>
            • <strong>Áhugamál</strong> <button type="button" onclick="openHelp('interests')" class="q-help q-mini" title="Um MOHO Áhugalista">?</button><strong>:</strong> ${intTxt}<br>
            • <strong>Gildi:</strong> ${valTxt}<br>
            • <strong>Trú á áhrifamætti</strong> <button type="button" onclick="openHelp('personalCausation')" class="q-help q-mini" title="Um Trú á eigin áhrifamátt">?</button><strong>:</strong> <strong style="color:${pcm.col};">${pcm.icon} ${pcm.label}</strong>
          </td></tr>
          <tr><td><strong>2. Vanamynstur</strong> <button type="button" onclick="openHelp('habits')" class="q-help q-mini" title="Um Venjur &amp; Hlutverk">?</button><br><span style="font-size:10px; color:#94a3b8;">Habituation</span></td><td>
            • <strong>Hlutverk:</strong> ${roleTxt}<br>
            • <strong>Venjur:</strong> ${habitsTxt}
          </td></tr>
          <tr><td><strong>3. Framkvæmdageta</strong> <button type="button" onclick="openHelp('mohost')" class="q-help q-mini" title="Um færnisvið í MOHOST">?</button><br><span style="font-size:10px; color:#94a3b8;">Performance Capacity</span></td><td>${capRows}</td></tr>
          <tr><td><strong>4. Umhverfi</strong> <button type="button" onclick="openHelp('env')" class="q-help q-mini" title="Um Umhverfi">?</button><br><span style="font-size:10px; color:#94a3b8;">Environment</span></td><td>
            • <strong>Efnislegt:</strong> ${envPhysTxt}<br>
            • <strong>Félagslegt:</strong> ${envSocTxt}
          </td></tr>
        </tbody></table>
      </div>
      <div class="ehr-panel" style="border-left-color:#facc15;">
        <div class="px" style="font-size:12px; color:#facc15; margin-bottom:5px; display:flex; align-items:center; gap:6px;">
          <span>✨ CMOP-E • ANDLEG VÍDD &amp; KJARNAVERKEFNI</span>
          <button type="button" onclick="openHelp('cmope')" class="q-help q-mini" title="Um CMOP-E">?</button>
        </div>
        <div>${cpTxt}</div>
        <div style="margin-top:6px; font-size:12px;"><strong>📈 Framkvæmd vs. Þátttaka í vikunni:</strong> ${histTxt}</div>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
          <span>🤝 THERAPEUTIC USE OF SELF (MEÐFERÐARLEG NOTKUN Á SJÁLFINU)</span>
          <button type="button" onclick="openHelp('trust')" class="q-help q-mini" title="Um Traust &amp; Use of Self">?</button>
        </div>
        <div style="font-size:12.5px;"><strong style="color:${uos.col};">${uos.style}</strong> — ${uos.note}</div>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">📋 SKRÁÐ MOHOST SKIMUN (6 SVIÐ)</div>
        <table class="ehr-table"><tbody>${mRows}</tbody></table>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">🛠️ EFLINGARAÐGERÐIR (CMOP-E) &amp; BJARGRÁÐ</div>
        <div style="font-size:12.5px;">• <strong>🛠️ Aðlaganir:</strong> ${adapts}<br>• <strong>📢 Málsvörn:</strong> ${advs}<br>• <strong>🧭 Fræðsla/Þjálfun:</strong> ${coaches}<br>• <strong>🧰 Bjargráð:</strong> ${tools}</div>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">📝 VIÐTALSATHUGASEMDIR (${S.clues.length})</div>
        ${cluesHtml}
      </div>
    `;
  } else {
    const r = ACTIVE_CLIENT.referral;
    body.innerHTML = `
      <div class="ehr-panel">
        <div class="ref-meta-row">
          <div><strong>Skjólstæðingur:</strong><br>${ACTIVE_CLIENT.name} (${ACTIVE_CLIENT.age} ára, ${ACTIVE_CLIENT.job})</div>
          <div><strong>Tilvísandi læknir:</strong><br>${r.from}</div>
          <div><strong>Greining / kóði:</strong><br>${r.icd}</div>
          <div><strong>Biðlisti &amp; tímarammi:</strong><br>${r.duration}</div>
        </div>
        <div class="px" style="font-size:11.5px; color:#5eead4; margin-bottom:6px;">KLÍNÍSK TILVÍSUN (LÆKNABRÉF):</div>
        <div class="ref-jargon">${r.jargon}</div>
      </div>
    `;
  }
}

// ============================================================================
// 14. SPILASAFN / CARD COMPENDIUM (MOHOST + MOHO ÁHUGALISTI + COPM + HINDRANIR)
// ============================================================================
let libTab = 'all';
let libSelectedId = 'int_man_bench';

function openLibrary() {
  document.getElementById('lib-pop').classList.remove('hidden');
  renderLibrary(); SFX.tap();
}
function closeLibrary() {
  document.getElementById('lib-pop').classList.add('hidden'); SFX.tap();
}
function setLibTab(t) { libTab = t; SFX.tap(); renderLibrary(); }
function selectLibCard(id) { libSelectedId = id; SFX.tap(); renderLibrary(); }

function renderLibrary() {
  const allList = Object.entries(CARDS).filter(([k]) => k !== 'curse_distrust').map(([, v]) => v);
  const counts = {
    all: allList.length,
    interest: allList.filter(c => c.group === 'interest').length,
    copm: allList.filter(c => c.group === 'copm').length,
    core: allList.filter(c => c.group === 'core').length,
    curse: allList.filter(c => c.group === 'curse').length
  };
  const tabs = [
    { id:'all', lbl:`Allt (${counts.all})` },
    { id:'interest', lbl:`MOHO Áhugalisti (${counts.interest})` },
    { id:'copm', lbl:`COPM Markmið (${counts.copm})` },
    { id:'core', lbl:`Kjarnaverkefni & Bjargráð (${counts.core})` },
    { id:'curse', lbl:`Hindranir (${counts.curse})` }
  ];
  document.getElementById('lib-tabs').innerHTML = tabs.map(t =>
    `<button onclick="setLibTab('${t.id}')" class="lib-tab ${libTab===t.id ? 'active' : ''}">${t.lbl}</button>`
  ).join('');

  const listEl = document.getElementById('lib-list');
  listEl.innerHTML = '';

  const addSection = (title, sub, cards) => {
    if (!cards.length) return;
    const box = document.createElement('div');
    box.className = 'lib-group';
    box.innerHTML = `<div class="lib-group-title px"><span>${title}</span><span style="font-size:11px; color:var(--muted);">${cards.length} spil</span></div>` +
      (sub ? `<div class="lib-group-sub">${sub}</div>` : '');
    const grid = document.createElement('div'); grid.className = 'lib-cards-grid';
    cards.forEach(c => {
      grid.appendChild(makeCardEl({ uid:`lib_${c.id}`, id:c.id, adapted:false }, () => selectLibCard(c.id), libSelectedId === c.id ? 'lib-sel' : '', { ignoreMohost: true }));
    });
    box.appendChild(grid);
    listEl.appendChild(box);
  };

  if (libTab === 'all' || libTab === 'interest') {
    Object.values(INTEREST_META).forEach(m => {
      addSection(`${m.icon} MOHO ÁHUGALISTI • ${m.name}`, `${m.desc} (Styrkur hvers spils breytist eftir MOHOST-sviðinu sínu.)`, allList.filter(c => c.group === 'interest' && c.interestKey === m.id));
    });
  }
  if (libTab === 'all') {
    addSection('ALMENN GRUNNSPIL', 'Fylgja öllum skjólstæðingum frá Degi 1.', allList.filter(c => c.group === 'base'));
  }
  if (libTab === 'all' || libTab === 'copm') {
    addSection(`COPM MARKMIÐSSPIL (CMOP-E) • ${ACTIVE_CLIENT.name.toUpperCase()}`, 'Iðja sem lokamarkmið — fyllir sýnilega framvindustiku (Stig I → II → III).', allList.filter(c => c.group === 'copm'));
  }
  if (libTab === 'all' || libTab === 'core') {
    addSection(`✨ ANDLEG VÍDD / KJARNAVERKEFNI & BJARGRÁÐ • ${ACTIVE_CLIENT.name.toUpperCase()}`, 'Kjarnaverkefnið opnast með góðri hlustun (eða 100% réttu mati); bjargráð opnast í Morgunpósti á dögum 2–7.', allList.filter(c => c.group === 'core'));
  }
  if (libTab === 'all' || libTab === 'curse') {
    addSection('HINDRANIR (CMOP-E RÆTUR)', 'Stífla höndina þar til þær eru endurrammaðar og losaðar með 🧭 Fræðslu & Þjálfun í Eflingartíma.', allList.filter(c => c.group === 'curse'));
    addSection('SNÚNAR HINDRANIR', 'Hindrun sem er unnin á 3 stigum í Fræða & þjálfa snýst við í jákvætt spil.', allList.filter(c => c.group === 'turned'));
  }

  renderLibMeta();
}

function renderLibMeta() {
  const c = CARDS[libSelectedId] || Object.values(CARDS)[0];
  const metaEl = document.getElementById('lib-meta');
  const scopeBadge = (c.group === 'core' || c.group === 'copm')
    ? `<span class="lib-badge cli">👤 EINSTAKLINGSBUNDIÐ (${ACTIVE_CLIENT.name})</span>`
    : c.group === 'curse'
    ? `<span class="lib-badge cur">🚫 HINDRUN</span>`
    : `<span class="lib-badge gen">🌐 ALMENNT SPIL (Allir skjólstæðingar)</span>`;
  const catLabel = c.group === 'interest' ? `MOHO Áhugi • ${INTEREST_META[c.interestKey]?.short || c.interestKey}`
    : c.group === 'copm' ? `COPM • ${c.area}`
    : c.group === 'base' ? 'Grunnspil'
    : c.group === 'core' ? (c.isCopingCard ? `Bjargráðaspil (${ACTIVE_CLIENT.name})` : `Kjarnaverkefni (${ACTIVE_CLIENT.name})`)
    : (c.curseRoot || 'Hindrun');
  const dm = c.domain && DOM_META[c.domain] ? DOM_META[c.domain] : null;
  const inDeck = S && S.deck.some(d => d.id === c.id);

  metaEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
      ${scopeBadge}<span class="lib-badge">${catLabel}</span>
    </div>
    <div id="lib-meta-preview" style="display:flex; justify-content:center; margin:4px 0;"></div>
    <div class="px" style="font-size:15px; color:var(--accent); text-align:center;">${c.name}</div>
    <div style="font-size:12.5px; color:var(--muted); text-align:center;">${c.desc}</div>
    <div class="lib-meta-box" style="border-left-color:var(--accent);">
      <div class="px" style="font-size:11px; color:var(--accent); margin-bottom:5px;">📊 TÖLFRÆÐI &amp; ÁHRIF</div>
      <div>• <strong>Álag:</strong> ${c.type==='curse' ? 'Stíflar hönd' : (c.load > 0 ? `+${c.load}%` : `${c.load}% (kæling)`)}</div>
      <div>• <strong>Grunnkraftur:</strong> ${c.type==='curse' ? '0' : `★${c.base}`}</div>
      ${dm ? `<div>• <strong>MOHOST svið:</strong> ${dm.icon} ${dm.full}</div>` : ''}
      ${c.draw ? `<div>• <strong>Bónus:</strong> 🃏 Dregur +${c.draw} spil á næstu hönd</div>` : ''}
    </div>
    <div class="lib-meta-box">
      <div class="px" style="font-size:11px; color:#2dd4bf; margin-bottom:5px;">🧠 FRÆÐILEG RÖK</div>
      <div>${c.metaWhy || 'Almennt iðjuspil.'}</div>
    </div>
    ${inDeck ? `<div style="font-size:12px; color:#22c55e; font-weight:800; text-align:center;">✓ Þetta spil er í virka stokknum þínum núna!</div>` : ''}
  `;
  const pvWrap = document.getElementById('lib-meta-preview');
  const bigCard = makeCardEl({ uid:`meta_${c.id}`, id:c.id, adapted:false }, () => {}, '', { ignoreMohost: true });
  bigCard.style.marginLeft = '0';
  pvWrap.appendChild(bigCard);
}
