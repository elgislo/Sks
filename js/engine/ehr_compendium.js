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
          <div class="ehr-check ${dagarUnnir() >= UTSKRIFT_SIGRAR ? 'ok' : ''}">${dagarUnnir() >= UTSKRIFT_SIGRAR ? '✅' : '⏳'} Unnir dagar: ${dagarUnnir()} af minnst ${UTSKRIFT_SIGRAR}</div>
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
      ? `<strong style="color:#5eead4;">🔄 ${habitNames.join(', ')}</strong>${bord4Virkt() ? ' (betri tala á spilinu)' : ' (−5% álag)'}`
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
      : `<strong style="color:#facc15;">✨ OPNAÐ: ${cp.title} — Skref ${S.coreProjectSteps}/${cp.maxSteps} (${bord4Virkt() ? 'eitt skref í hvert sinn sem þú spilar það' : 'spilaðu í 50–99% Flæði!'})</strong>`;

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
// 14. SPILASAFN: öll spilin eftir hlutverki á borðinu (Undirbúa · Gera · Hvílast · Hindranir)
// ============================================================================
const LIB_FLIPAR = [
  { id: 'P', nafn: 'Undirbúa', lysing: 'Gefa stuðning svo erfiðara verk gangi upp.' },
  { id: 'G', nafn: 'Gera', lysing: 'Iðjan sjálf. Talan er hve þung hún er.' },
  { id: 'H', nafn: 'Hvílast', lysing: 'Gefa stuðning með hvíld og ró.' },
  { id: 'X', nafn: 'Hindranir', lysing: 'Taka pláss á hendinni þar til lota passar.' }
];
let libTab = 'P';
let libSelectedId = null;
let libSida = 0;

function openLibrary() {
  document.getElementById('lib-pop').classList.remove('hidden');
  renderLibrary(); SFX.tap();
}
function closeLibrary() {
  document.getElementById('lib-pop').classList.add('hidden'); SFX.tap();
}
function setLibTab(t) { libTab = t; libSelectedId = null; libSida = 0; SFX.tap(); renderLibrary(); }
function selectLibCard(id) { libSelectedId = id; SFX.tap(); renderLibrary(); }
function flettaLib(n) { libSida += n; SFX.tap(); renderLibrary(); }
window.addEventListener('resize', () => {
  const p = document.getElementById('lib-pop');
  if (p && !p.classList.contains('hidden')) renderLibrary();
});

const libStjarna = c => c.type === 'core' || !!c.isCopmGoal;
// Spilin á einum flipa: ★-spil og persónubundin spil fyrst, svo eftir tölu
function libSpil(flipi) {
  const tala = c => (flipi === 'X' ? 0 : BORD4.tala({ uid: 'lib', id: c.id }));
  return Object.entries(CARDS)
    .filter(([k, c]) => k !== 'curse_distrust' && (!c.bord4 || bord4Virkt()) && BORD4.gerd({ uid: 'lib', id: c.id }) === flipi)
    .map(([, c]) => c)
    .sort((a, b) => libStjarna(b) - libStjarna(a) || tala(a) - tala(b));
}

// Stærsta spilastærð þar sem allt kemst á eina síðu; annars minnsta stærð og blaðsíður (ekkert skrun)
function libReikna(n, b, h, minnst) {
  const BIL = 9, HLUTFALL = 152 / 104;
  const rymi = w => [Math.max(1, Math.floor((b + BIL) / (w + BIL))), Math.max(1, Math.floor((h + BIL) / (w * HLUTFALL + BIL)))];
  for (let w = 132; w > minnst; w -= 2) { const [d, r] = rymi(w); if (d * r >= n) return { w, a: d * r }; }
  const w = Math.min(minnst, Math.floor(h / HLUTFALL)), [d, r] = rymi(w);
  return { w, a: d * r };
}

function renderLibrary() {
  document.getElementById('lib-tabs').innerHTML = LIB_FLIPAR.map(t =>
    `<button onclick="setLibTab('${t.id}')" class="lib-tab ${t.id} ${libTab === t.id ? 'active' : ''}">${t.nafn} <small>${libSpil(t.id).length}</small></button>`
  ).join('');
  document.getElementById('lib-sub').textContent = LIB_FLIPAR.find(t => t.id === libTab).lysing;

  const spil = libSpil(libTab), listEl = document.getElementById('lib-list');
  if (!spil.some(c => c.id === libSelectedId)) libSelectedId = spil[0].id;
  renderLibMeta();

  const simi = document.body.classList.contains('mobile-mode') || window.innerHeight < 500;
  const m = libReikna(spil.length, listEl.clientWidth, listEl.clientHeight, simi ? 76 : 90);
  const sidur = Math.ceil(spil.length / m.a);
  libSida = Math.max(0, Math.min(sidur - 1, libSida));
  listEl.style.setProperty('--w', m.w + 'px');
  listEl.replaceChildren(...spil.slice(libSida * m.a, (libSida + 1) * m.a).map(c =>
    makeCardEl({ uid: `lib_${c.id}`, id: c.id, adapted: false }, () => selectLibCard(c.id), libSelectedId === c.id ? 'lib-sel' : '', { ignoreMohost: true })));

  const bl = document.getElementById('lib-blad');
  bl.innerHTML = `<button class="mini-btn" onclick="flettaLib(-1)" aria-label="Fyrri síða" ${libSida ? '' : 'disabled'}>‹</button><span>${libSida + 1} / ${sidur}</span><button class="mini-btn" onclick="flettaLib(1)" aria-label="Næsta síða" ${libSida < sidur - 1 ? '' : 'disabled'}>›</button>`;
  bl.classList.toggle('ein', sidur < 2);
}

// Hvað spilið gerir á borðinu
function libTolur(c) {
  if (c.type === 'curse') return ['Ekki hægt að spila', 'Hverfur í dag þegar lota passar', 'Fræða & þjálfa á kvöldin getur losað hana'];
  const dm = c.domain && DOM_META[c.domain], ut = [];
  if (bord4Virkt()) ut.push(`${libTab === 'G' ? 'Þyngd' : 'Stuðningur'} ${BORD4.tala({ uid: 'lib', id: c.id })}`);
  else ut.push(`Álag ${c.load > 0 ? '+' : ''}${c.load}%`, `Kraftur ★${c.base}`);
  if (dm) ut.push(`${dm.icon} ${dm.short}`);
  return ut;
}

function renderLibMeta() {
  const c = CARDS[libSelectedId], metaEl = document.getElementById('lib-meta');
  const tegund = c.type === 'curse' ? (c.curseRoot || 'Hindrun')
    : c.isCopmGoal ? `Markmið ${clientName('gen')}`
    : c.isCopingCard ? `Bjargráð ${clientName('gen')}`
    : c.group === 'core' ? `★ Spil ${clientName('gen')}`
    : c.group === 'turned' ? 'Var hindrun' : 'Almennt spil';
  const iStokk = S && S.deck.some(d => d.id === c.id);
  metaEl.innerHTML = `
    <div class="lib-synis"></div>
    <div class="lib-nafn px">${c.name}</div>
    <div class="lib-merki"><span>${tegund}</span>${iStokk ? '<span class="i">✓ Í stokknum</span>' : ''}</div>
    <p>${c.desc}</p>
    <div class="lib-tolur">${libTolur(c).map(t => `<span>${t}</span>`).join('')}</div>
    <p class="lib-rok"><b>Fræðin</b> ${c.metaWhy || ''}</p>`;
  const stort = makeCardEl({ uid: `meta_${c.id}`, id: c.id, adapted: false }, () => {}, '', { ignoreMohost: true });
  metaEl.firstElementChild.appendChild(stort);
  // Langur texti minnkar frekar en að skruna
  for (let z = 1; z >= .7; z -= .05) { metaEl.style.setProperty('--z', z); if (metaEl.scrollHeight <= metaEl.clientHeight + 1) break; }
}
