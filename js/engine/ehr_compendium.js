// ============================================================================
// 13.7 SJÚKRASKRÁ / CLINICAL CHARACTER SHEET (RETRO COMPUTER MONITOR MODAL)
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
    { id:'mat', lbl:'📊 Mat (COPM & MOHO)' },
    { id:'profile', lbl:'🧠 Prófíll & Nótur' },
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
    const copmRows = goals.length
      ? goals.map((g, i) => {
          const def = getGoalDef(g.id);
          const dP = +(g.p - g.initP).toFixed(1), dS = +(g.s - g.initS).toFixed(1);
          const colP = dP >= 2 ? '#4ade80' : dP > 0 ? '#facc15' : '#94a3b8';
          const colS = dS >= 2 ? '#4ade80' : dS > 0 ? '#facc15' : '#94a3b8';
          return `<tr>
            <td>${i + 1}. ${def ? def.title : g.id}<br><span style="color:#5eead4; font-size:10.5px;">${def ? def.area : ''} • Stig ${['I','II','III'][Math.max(0, (g.stage || 1) - 1)]} (Spilað ${g.plays || 0}×)</span></td>
            <td>${g.initP} / ${g.initS}</td>
            <td><strong>${g.p} / ${g.s}</strong></td>
            <td><strong style="color:${colP};">${fmtD(dP)}</strong> / <strong style="color:${colS};">${fmtD(dS)}</strong></td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="4" style="color:#94a3b8; font-style:italic;">Engin COPM-markmið skráð ennþá (veljast eftir 1. viðtal).</td></tr>`;

    const mohostRows = ['vol','pat','mot','env'].map(k => {
      const dm = DOM_META[k], val = Math.round(S.mohost[k]), lv = mohoLevel(val);
      return `<tr>
        <td>${dm.icon} ${dm.full}</td>
        <td><strong style="color:${lv.col};">${lv.label}</strong> (${val}%)</td>
        <td>${lv.desc}</td>
      </tr>`;
    }).join('');

    body.innerHTML = `
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">📋 COPM – 1–10 SKRÁNING (FRAMKVÆMD / ÁNÆGJA)</div>
        <div style="font-size:11.5px; color:#94a3b8; margin-bottom:6px;">Framkvæmd: <strong>${(S.copmInitPerf ?? S.copmInit).toFixed(1)} → ${S.copmPerf.toFixed(1)}</strong> (<strong style="color:${gP >= 2 ? '#4ade80' : '#facc15'};">ΔF ${fmtD(gP)}</strong>) • Ánægja: <strong>${(S.copmInitSat ?? S.copmInit).toFixed(1)} → ${S.copmSat.toFixed(1)}</strong> (<strong style="color:${gS >= 2 ? '#4ade80' : '#facc15'};">ΔÁ ${fmtD(gS)}</strong>)</div>
        <table class="ehr-table">
          <thead><tr><th>Markmið (Iðja sem lokamarkmið)</th><th>Upphaf (F/Á)</th><th>Núna (F/Á)</th><th>Breyting (ΔF / ΔÁ)</th></tr></thead>
          <tbody>${copmRows}</tbody>
        </table>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">📊 MOHO STAÐA (4 GRUNNÞÆTTIR)</div>
        <table class="ehr-table">
          <thead><tr><th>Þáttur</th><th>Staða</th><th>Túlkun</th></tr></thead>
          <tbody>${mohostRows}</tbody>
        </table>
      </div>
      <div class="ehr-panel" style="border-left-color:#facc15;">
        <div class="px" style="font-size:12px; color:#facc15; margin-bottom:4px;">🎓 ÚTSKRIFTARSKILYRÐI FÆRIBANDSINS</div>
        <div class="ehr-check-grid">
          <div class="ehr-check ${mGrad.ok ? 'ok' : ''}">${mGrad.ok ? '✅' : '⏳'} MOHO: ${mGrad.label}</div>
          <div class="ehr-check ${cOk ? 'ok' : ''}">${cOk ? '✅' : '⏳'} COPM (≥+2.0): ΔF ${fmtD(gP)} / ΔÁ ${fmtD(gS)}</div>
          <div class="ehr-check ${S.trust >= 50 ? 'ok' : ''}">🤝 Traust: ${S.trust}% • Bakslög: ${S.relapses}/${S.maxRelapses}</div>
          <div class="ehr-check">⏳ Dagar eftir: ${S.maxDays - S.day + 1} af ${S.maxDays}</div>
        </div>
      </div>
    `;
  } else if (ehrTab === 'profile') {
    const oNames = { O:'Víðsýni (O)', C:'Samviskusemi (C)', E:'Úthverfa (E)', A:'Samvinnuþýði (A)', N:'Næmi (N)' };
    const oRows = ['O','C','E','A','N'].map(k => {
      const rev = S.oceanRev[k];
      return `<tr><td>${oNames[k]}</td><td>${rev ? `<strong style="color:#4ade80;">✓ ${S.oceanTrue[k]} (Staðfest)</strong>` : (S.guessOcean[k] ? `<span style="color:#facc15;">${S.guessOcean[k]} (óstaðfest)</span>` : '<span style="color:#94a3b8;">Ómetið</span>')}</td></tr>`;
    }).join('');
    const rTxt = S.riasecRev.length
      ? S.riasecRev.map(r => `<strong style="color:#4ade80;">✓ ${r}</strong>`).join(', ')
      : '<span style="color:#94a3b8;">Engin áhugasvið staðfest enn</span>';
    const cp = ACTIVE_CLIENT.coreProject;
    const cpTxt = !S.coreProjectUnlocked
      ? '<span style="color:#94a3b8;">🔒 Óuppgötvað (hlustaðu vandlega eftir sögu skjólstæðings í viðtölum!)</span>'
      : S.coreProjectDone
      ? `<strong style="color:#fde047;">🏆 KLÁRAÐ! ${cp.title} (3/3)</strong>`
      : `<strong style="color:#facc15;">✨ OPNAÐ: ${cp.title} — Skref ${S.coreProjectSteps}/${cp.maxSteps} (spilaðu í Flæði!)</strong>`;
    const cluesHtml = S.clues.length
      ? S.clues.map(c => `<div style="padding:5px 8px; margin-top:5px; background:#0c171c; border:1px solid #223944; border-radius:7px; font-size:12px;">${c}</div>`).join('')
      : '<div style="color:#94a3b8; font-size:12px;">Engar viðtalsathugasemdir skráðar enn.</div>';
    const adapts = (S.adaptLog && S.adaptLog.length) ? S.adaptLog.join(', ') : 'Engar';
    const tools = (S.unlockedTools && S.unlockedTools.length)
      ? S.unlockedTools.map(id => ACTIVE_CLIENT.copingTools.find(x => x.id === id)?.name).filter(Boolean).join(', ')
      : 'Engin';

    body.innerHTML = `
      <div class="ehr-panel" style="border-left-color:#facc15;">
        <div class="px" style="font-size:12px; color:#facc15; margin-bottom:5px;">📻 FALIÐ KJARNAVERKEFNI (CORE PROJECT)</div>
        <div>${cpTxt}</div>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">🧠 OCEAN &amp; RIASEC GREINING</div>
        <table class="ehr-table"><tbody>${oRows}<tr><td>RIASEC áhugasvið</td><td>${rTxt}</td></tr></tbody></table>
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">📝 VIÐTALSATHUGASEMDIR (${S.clues.length})</div>
        ${cluesHtml}
      </div>
      <div class="ehr-panel">
        <div class="px" style="font-size:12px; color:#5eead4; margin-bottom:4px;">🛠️ SKRÁÐAR ÍHLUTANIR &amp; BJARGRÁÐ</div>
        <div style="font-size:12.5px;">• <strong>Umhverfisaðlaganir:</strong> ${adapts}<br>• <strong>Bjargráð:</strong> ${tools}</div>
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
// 14. CARD COMPENDIUM / SPILASAFN BROWSER WITH META-INFO
// ============================================================================
let libTab = 'all';
let libSelectedId = 'r_wood';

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
  const allList = Object.values(CARDS);
  const counts = {
    all: allList.length,
    riasec: allList.filter(c => c.group === 'riasec').length,
    ocean: allList.filter(c => c.group === 'ocean').length,
    copm: allList.filter(c => c.group === 'copm').length,
    core: allList.filter(c => c.group === 'core').length,
    curse: allList.filter(c => c.group === 'curse').length
  };
  const tabs = [
    { id:'all', lbl:`Allt (${counts.all})` },
    { id:'riasec', lbl:`RIASEC (${counts.riasec})` },
    { id:'ocean', lbl:`OCEAN (${counts.ocean})` },
    { id:'copm', lbl:`COPM Markmið (${counts.copm})` },
    { id:'core', lbl:`Kjarnaverkefni & Bjargráð (${counts.core})` },
    { id:'curse', lbl:`Hindranir (${counts.curse})` }
  ];
  document.getElementById('lib-tabs').innerHTML = tabs.map(t =>
    `<button onclick="setLibTab('${t.id}')" class="lib-tab ${libTab===t.id ? 'active' : ''}">${t.lbl}</button>`
  ).join('');

  const listEl = document.getElementById('lib-list');
  listEl.innerHTML = '';

  const addSection = (title, sub, cards, groupByLevel = false) => {
    const box = document.createElement('div');
    box.className = 'lib-group';
    box.innerHTML = `<div class="lib-group-title px"><span>${title}</span><span style="font-size:11px; color:var(--muted);">${cards.length} spil</span></div>` +
      (sub ? `<div class="lib-group-sub">${sub}</div>` : '');
    if (groupByLevel) {
      ['Lágt','Mið','Hátt'].forEach(lvl => {
        const subCards = cards.filter(c => c.catVal === lvl);
        if (!subCards.length) return;
        const sh = document.createElement('div');
        sh.className = 'lib-subhead px';
        sh.textContent = `${lvl.toUpperCase()} (${subCards.length} spil • 1. spil er byrjunarspil í greiningu)`;
        box.appendChild(sh);
        const grid = document.createElement('div'); grid.className = 'lib-cards-grid';
        subCards.forEach(c => {
          const el = makeCardEl({ uid:`lib_${c.id}`, id:c.id, adapted:false }, () => selectLibCard(c.id), libSelectedId === c.id ? 'lib-sel' : '');
          grid.appendChild(el);
        });
        box.appendChild(grid);
      });
    } else {
      const grid = document.createElement('div'); grid.className = 'lib-cards-grid';
      cards.forEach(c => {
        const el = makeCardEl({ uid:`lib_${c.id}`, id:c.id, adapted:false }, () => selectLibCard(c.id), libSelectedId === c.id ? 'lib-sel' : '');
        grid.appendChild(el);
      });
      box.appendChild(grid);
    }
    listEl.appendChild(box);
  };

  if (libTab === 'all' || libTab === 'riasec') {
    const rMeta = [
      { k:'R', n:'RIASEC • R – Verklegt (Realistic)', s:'Vinna í höndunum, verkfæri, útivera og viðgerðir.' },
      { k:'I', n:'RIASEC • I – Greinandi (Investigative)', s:'Forritun, rökþrautir, bilanaleit og rannsóknir.' },
      { k:'A', n:'RIASEC • A – Listrænt (Artistic)', s:'Vatnslitun, ljósmyndun, tónlist og frjáls tjáning.' },
      { k:'S', n:'RIASEC • S – Félagslegt (Social)', s:'Samskipti, aðstoð, sjálfboðastarf og hópahreyfing.' },
      { k:'E', n:'RIASEC • E – Frumkvæði (Enterprising)', s:'Forysta, skipulagning viðburða og frumkvöðlaverkefni.' },
      { k:'C', n:'RIASEC • C – Skipulag (Conventional)', s:'Gátlistar, bókhald, flokkun og skýr kerfi.' }
    ];
    rMeta.forEach(rm => addSection(rm.n, rm.s, allList.filter(c => c.group === 'riasec' && c.catKey === rm.k)));
  }

  if (libTab === 'all' || libTab === 'ocean') {
    const oMeta = [
      { k:'O', n:'OCEAN • O – Víðsýni (Openness)', s:'Hversu vel manneskjan kann við föst mynstur (Lágt) vs. nýjungar og tilraunir (Hátt).' },
      { k:'C', n:'OCEAN • C – Samviskusemi (Conscientiousness)', s:'Frjálst flæði án plans (Lágt) vs. skipulag, agi og gátlistar (Hátt).' },
      { k:'E', n:'OCEAN • E – Úthverfa (Extraversion)', s:'Hleður orku í einveru (Lágt), einn á einn (Mið), eða í stórum hópum (Hátt).' },
      { k:'A', n:'OCEAN • A – Samvinnuþýði (Agreeableness)', s:'Sjálfstæði og bein mörk (Lágt), jafnvægi (Mið), eða umhyggja og aðstoð (Hátt).' },
      { k:'N', n:'OCEAN • N – Næmi (Neuroticism)', s:'Kaldur haus undir álagi (Lágt), eðlileg þörf á hvíld (Mið), eða taugakerfisróun (Hátt).' }
    ];
    oMeta.forEach(om => addSection(om.n, om.s, allList.filter(c => c.group === 'ocean' && c.catKey === om.k), true));
  }

  if (libTab === 'all') {
    const baseCards = allList.filter(c => c.group === 'base');
    if (baseCards.length) addSection('ALMENN GRUNNSPIL (ALLIR SKJÓLSTÆÐINGAR)', 'Fylgja öllum skjólstæðingum frá Degi 1 óháð OCEAN/RIASEC mati.', baseCards);
  }

  if (libTab === 'all' || libTab === 'copm') {
    addSection(`COPM MARKMIÐSSPIL (IÐJA SEM LOKAMARKMIÐ) • ${ACTIVE_CLIENT.name.toUpperCase()}`, `Veljast með skjólstæðingi á Degi 1, 3 og 5 og þróast (Stig I → II → III) út frá 1–10 COPM Framkvæmd!`, allList.filter(c => c.group === 'copm'));
  }

  if (libTab === 'all' || libTab === 'core') {
    addSection(`FALIÐ KJARNAVERKEFNI & BJARGRÁÐ • ${ACTIVE_CLIENT.name.toUpperCase()}`, `Gullspjaldið (Core Project) opnast með góðri hlustun í viðtali (þróast 1/3 → 3/3 í Flæði); bjargráðaspil opnast við bakslag / hátt traust.`, allList.filter(c => c.group === 'core'));
  }

  if (libTab === 'all' || libTab === 'curse') {
    addSection('ALMENNAR HINDRANIR (CURSES)', 'Stífla höndina þar til þeim er brennt með OSA í stokkavinnslunni.', allList.filter(c => c.group === 'curse'));
  }

  renderLibMeta();
}

function renderLibMeta() {
  const c = CARDS[libSelectedId] || Object.values(CARDS)[0];
  const metaEl = document.getElementById('lib-meta');
  const scopeBadge = (c.group === 'core' || c.group === 'copm')
    ? `<span class="lib-badge cli">👤 EINSTAKLINGSBUNDIÐ (${ACTIVE_CLIENT.name})</span>`
    : c.group === 'curse'
    ? `<span class="lib-badge cur">🚫 ALMENN HINDRUN</span>`
    : `<span class="lib-badge gen">🌐 ALMENNT SPIL (Endurnýtanlegt)</span>`;
  const roleTxt = c.group === 'copm'
    ? 'COPM Markmiðsspil — valið með skjólstæðingi á Degi 1, 3 eða 5; þróast (Stig I → II → III) við endurmat!'
    : c.group === 'core'
    ? (c.isCopingCard ? 'Einstaklingsbundið bjargráðaspil (opnast með bestu lausn eftir bakslag!)' : (ACTIVE_CLIENT.coreProject && c.id === ACTIVE_CLIENT.coreProject.cardId) ? 'Falið Kjarnaverkefni (Gullspjald!) — opnast með réttu svari í viðtali og þróast 1/3 → 3/3 í Flæði!' : 'Einstaklingsbundið sérspil')
    : c.group === 'base'
    ? 'Grunnspil — er alltaf í byrjunarstokk allra skjólstæðinga'
    : c.group === 'curse'
    ? 'Hindrunarspil (brennt með OSA)'
    : (c.starter ? 'Byrjunarspil í þessum flokki (kemur strax í stokk ef flokkur er valinn!)' : 'Framhaldsspil í þessum flokki (kemur í umbun eftir sigra)');
  const catLabel = c.group === 'ocean' ? `OCEAN • ${c.catKey}: ${c.catVal}`
    : c.group === 'riasec' ? `RIASEC • ${c.catKey}`
    : c.group === 'copm' ? `COPM • ${c.area}`
    : c.group === 'base' ? 'Grunnspil (Allir)'
    : c.group === 'core' ? (c.isCopingCard ? `Bjargráðaspil (${ACTIVE_CLIENT.name})` : `Kjarnaverkefni (${ACTIVE_CLIENT.name})`)
    : 'Hindrun';
  const domNames = { vol:'Vilji (Volition)', pat:'Vanamynstur (Habituation)', mot:'Framkvæmdageta (Performance Capacity)', env:'Umhverfi (Environment)' };
  const effects = [];
  if (c.setsPrep) effects.push('⚡ Kveikir á ×1.5 næsta spili (með C: Hátt)');
  if (c.counters === 'clutter') effects.push('🛡️ Ver gegn óreiðu-/pressuógn');
  if (c.counters === 'pain') effects.push('🛡️ Ver gegn verkja-/álagsógn');
  if (c.energyGain) effects.push(`⚡ Skilar +${c.energyGain} orku`);
  if (c.draw) effects.push(`🃏 Dregur +${c.draw} spil`);
  if (c.solo) effects.push('🤫 Einveruspil (kveikir á E: Lágt)');
  if (c.isCore) effects.push('★ Hækkar COPM þegar spilað');
  const inDeck = S && S.deck.some(d => d.id === c.id);

  metaEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
      ${scopeBadge}
      <span class="lib-badge">${catLabel}</span>
    </div>
    <div id="lib-meta-preview" style="display:flex; justify-content:center; margin:4px 0;"></div>
    <div class="px" style="font-size:15px; color:var(--accent); text-align:center;">${c.name}</div>
    <div style="font-size:12.5px; color:var(--muted); text-align:center;">${c.desc}</div>
    <div class="lib-meta-box" style="border-left-color:var(--accent);">
      <div class="px" style="font-size:11px; color:var(--accent); margin-bottom:5px;">📊 TÖLFRÆÐI &amp; ÁHRIF</div>
      <div>• <strong>Orka:</strong> ${c.type==='curse' ? 'Óspilanlegt' : `${c.cost}⚡`}</div>
      <div>• <strong>Álag:</strong> ${c.type==='curse' ? 'Stíflar hönd' : (c.load > 0 ? `+${c.load}%` : `${c.load}% (kæling)`)}</div>
      <div>• <strong>Grunnstig:</strong> ${c.type==='curse' ? '0' : `★${c.base}`}</div>
      ${c.domain ? `<div>• <strong>MOHO þáttur:</strong> ${domNames[c.domain]}</div>` : ''}
      <div>• <strong>Hlutverk í stokk:</strong> ${roleTxt}</div>
      ${effects.length ? `<div style="margin-top:5px;">${effects.map(e => `<div>${e}</div>`).join('')}</div>` : ''}
    </div>
    <div class="lib-meta-box">
      <div class="px" style="font-size:11px; color:#2dd4bf; margin-bottom:5px;">🧠 META: AF HVERJU Í ÞESSUM FLOKKI?</div>
      <div>${c.metaWhy || 'Almennt iðjuspil.'}</div>
    </div>
    ${inDeck ? `<div style="font-size:12px; color:#22c55e; font-weight:800; text-align:center;">✓ Þetta spil er í virka stokknum þínum núna!</div>` : ''}
  `;
  const pvWrap = document.getElementById('lib-meta-preview');
  const bigCard = makeCardEl({ uid:`meta_${c.id}`, id:c.id, adapted:false }, () => {});
  bigCard.style.marginLeft = '0';
  pvWrap.appendChild(bigCard);
}

