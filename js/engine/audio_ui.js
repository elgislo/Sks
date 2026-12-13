// 2. VIEW MODE (AUTO MOBILE / TABLET 3:4 / PC 16:9), ZERO-SPOILER DRAWER, THEMES, SFX
let viewMode = 'pc';
let manualModeOverride = false;
let isMobileView = false;
let mobCluesOpen = false;

function detectViewMode() {
  if (typeof window === 'undefined') return 'pc';
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w >= 960 || (w >= 820 && w > h)) return 'pc';
  if (w >= 600) return 'tablet';
  return 'mobile';
}

function applyViewMode(mode, shouldRedraw = true) {
  viewMode = mode;
  isMobileView = (mode === 'mobile');
  document.body.classList.toggle('mobile-mode', mode === 'mobile');
  document.body.classList.toggle('tablet-mode', mode === 'tablet');
  document.body.classList.toggle('pc-mode', mode === 'pc');

  const labels = {
    mobile: 'SÍMI',
    tablet: 'TAFLA',
    pc: 'PC'
  };
  const suffix = manualModeOverride ? ' ▸' : ' (AUTO) ▸';
  const btn = document.getElementById('btn-viewmode');
  if (btn) btn.textContent = labels[mode] + suffix;
  const btnMob = document.getElementById('btn-viewmode-mob');
  if (btnMob) btnMob.textContent = labels[mode] + ' ▸';

  if (shouldRedraw && typeof redrawActiveScenes === 'function') {
    redrawActiveScenes(false);
    requestAnimationFrame(() => redrawActiveScenes(false));
  }
}

function toggleMobileMode() {
  manualModeOverride = true;
  const order = ['mobile', 'tablet', 'pc'];
  const next = order[(order.indexOf(viewMode) + 1) % order.length];
  applyViewMode(next, true);
  closeMobMenu();
  SFX.tap();
}

let viewResizeTimer = null;
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    if (manualModeOverride) return;
    clearTimeout(viewResizeTimer);
    viewResizeTimer = setTimeout(() => {
      const detected = detectViewMode();
      if (detected !== viewMode) applyViewMode(detected, true);
    }, 100);
  });
  try {
    applyViewMode(detectViewMode(), false);
  } catch (e) {}
}

function toggleMobMenu() {
  document.getElementById('mob-menu')?.classList.toggle('hidden');
  SFX.tap();
}
function closeMobMenu() {
  document.getElementById('mob-menu')?.classList.add('hidden');
}
function toggleMobClues() {
  toggleNotesDrawer();
}
function toggleMobTblDetails() {
  document.getElementById('tbl-top-row')?.classList.toggle('mob-open');
  SFX.tap();
}

// ============================================================================
// ZERO-SPOILER DISCOVERY DRAWER (MAPPA / NÓTUR — SÝNIR AÐEINS ÞAÐ SEM ÞÚ VEIST!)
// ============================================================================
function renderDiscoveryDrawer() {
  const body = document.getElementById('notes-drawer-body');
  const title = document.getElementById('notes-drawer-title');
  if (!body || typeof S === 'undefined' || !S) return;

  if (title) {
    title.textContent = `MAPPA • ${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age} ÁRA) • DAGUR ${S.day}/${S.maxDays}`;
  }

  // 1. Hreint MOHO (4 grunnþættir)
  const mohoRows = ['vol', 'pat', 'mot', 'env'].map(k => {
    const dm = DOM_META[k];
    const val = Math.round(S.mohost[k]);
    const lv = mohoLevel(val);
    return `<div class="drawer-row mono">
      <span>${dm.icon} ${dm.short}</span>
      <strong style="color:${lv.col === '#fb7185' ? '#991b1b' : lv.col === '#f59e0b' ? '#92400e' : lv.col === '#a3e635' ? '#3f6212' : '#166534'};">${lv.label} (${val}%)</strong>
    </div>`;
  }).join('');

  // 2. AÐEINS staðfest OCEAN & RIASEC atriði (ENGIR SPOILERS!)
  const revOcean = ['O', 'C', 'E', 'A', 'N']
    .filter(k => S.oceanRev && S.oceanRev[k])
    .map(k => `${k}=${S.oceanTrue[k]}`);
  const revRiasec = (S.riasecRev || []).slice();

  const revealedTraitsHtml = (S.traits || []).map(t => {
    if (!t.revealed) return `<span class="drawer-chip muted">? ? ?</span>`;
    if (t.locked) return `<span class="drawer-chip locked">🔒 ${t.code}</span>`;
    return `<span class="drawer-chip ok">${t.code} (${t.rule})</span>`;
  }).join('');

  const oceanSummary = revOcean.length
    ? revOcean.join(' • ')
    : 'Ekkert staðfest enn (hlustaðu í viðtali & skráðu mat)';
  const riasecSummary = revRiasec.length
    ? revRiasec.join(' / ')
    : 'Óstaðfest (?)';

  // 3. Athugasemdir úr viðtölum (vísbendingar sem spilarinn hefur safnað)
  const cluesHtml = (S.clues && S.clues.length)
    ? S.clues.map(c => `<div class="drawer-clue">• ${c}</div>`).join('')
    : `<div class="drawer-empty">Engar viðtalsathugasemdir skráðar enn. Hlustaðu eftir smáatriðum í samtölunum!</div>`;

  body.innerHTML = `
    <div class="drawer-sec">
      <div class="drawer-sec-h mono">MOHO STAÐA (4 GRUNNÞÆTTIR)</div>
      ${mohoRows}
    </div>
    <div class="drawer-sec">
      <div class="drawer-sec-h mono">UPPGÖTVUÐ EINKENNI (AÐEINS STAÐFEST)</div>
      <div class="drawer-chips">${revealedTraitsHtml}</div>
      <div class="drawer-sub"><strong>OCEAN:</strong> ${oceanSummary}</div>
      <div class="drawer-sub"><strong>RIASEC:</strong> ${riasecSummary}</div>
    </div>
    <div class="drawer-sec">
      <div class="drawer-sec-h mono">📝 ATHUGASEMDIR ÚR VIÐTÖLUM (${S.clues ? S.clues.length : 0})</div>
      ${cluesHtml}
    </div>
  `;
}

function toggleNotesDrawer() {
  const el = document.getElementById('notes-drawer');
  if (!el) return;
  const opening = el.classList.contains('hidden');
  if (opening) {
    renderDiscoveryDrawer();
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
  SFX.tap();
}

function closeNotesDrawer() {
  document.getElementById('notes-drawer')?.classList.add('hidden');
}

function toggleThemeMenu() { document.getElementById('theme-menu')?.classList.toggle('hidden'); SFX.tap(); }
function setTheme(name) {
  document.body.setAttribute('data-theme', name);
  document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.t === name));
  document.getElementById('theme-menu')?.classList.add('hidden');
  try { localStorage.setItem('skref_theme', name); } catch (e) {}
  SFX.tap();
}
try { const saved = localStorage.getItem('skref_theme'); if (saved) setTheme(saved); } catch (e) {}

let muted = false, actx = null;
function tone(f, d = 0.08, t = 'triangle', v = 0.07, dl = 0) {
  if (muted) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = t; o.frequency.setValueAtTime(f, actx.currentTime + dl);
    g.gain.setValueAtTime(v, actx.currentTime + dl);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dl + d);
    o.connect(g); g.connect(actx.destination);
    o.start(actx.currentTime + dl); o.stop(actx.currentTime + dl + d);
  } catch (e) {}
}
const SFX = {
  tap: () => tone(520, 0.04, 'triangle', 0.05),
  slam: () => { tone(165, 0.09, 'sine', 0.11); tone(330, 0.06, 'triangle', 0.06, 0.03); },
  trait: (s) => tone([523, 659, 784, 988, 1175][s % 5], 0.12, 'triangle', 0.08),
  zone: () => { tone(659, 0.09, 'sine', 0.08); tone(988, 0.14, 'triangle', 0.08, 0.06); },
  crash: () => { tone(140, 0.2, 'sawtooth', 0.09); tone(95, 0.28, 'sawtooth', 0.09, 0.12); },
  burn: () => { tone(300, 0.08, 'sawtooth', 0.06); tone(500, 0.1, 'triangle', 0.07, 0.06); tone(760, 0.18, 'sine', 0.08, 0.13); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.08)),
  phone: () => { tone(620, 0.1, 'square', 0.05); tone(780, 0.1, 'square', 0.05, 0.12); tone(620, 0.1, 'square', 0.05, 0.24); }
};
function toggleMute() {
  muted = !muted;
  const b = document.getElementById('btn-mute');
  if (b) b.textContent = muted ? '🔇' : '🔊';
}
