// ============================================================================
// NÝI EFLINGARTÍMINN — SAMSTARF: VOGASKÁLIN (js/engine/enablement_vogin.js)
// mechanic_plan.md 1.0b („Samstarf: vogaskál“) og frumgerd_adlaga.html.
// Skráir sig í EF_LEIKIR.collab (sjá efst í enablement.js). Staðan er í S.ef.vog.
//
//   - Bókstafleg vogaskál stendur á borðinu fyrir framan skjólstæðinginn: vinstri skál =
//     álag, hægri skál = áhugi. Hún hallast og sveiflast þegar raðað er á daginn. Nál og
//     grænt svæði sýna jafnvægið.
//   - Morgundagurinn: eitt fast verk (bara álag) og laus pláss (EF_VO_PLASS). Verkin liggja
//     sem skrefaspil á borðinu; hvert leggur kubb á báðar skálarnar (álag og áhugi sjást á
//     borðanum). Eitt verk er merkt ♥ (það sem skiptir hann mestu). Hvíld hefur neikvætt
//     álag og sést sem blaðra sem lyftir álagsskálinni.
//   - Ýta á verk setur það á daginn eða tekur það af. „Staðfesta“ opnast þegar plássin eru full.
//   - Árangur: 1 alltaf, +1 ef nálin er á græna svæðinu (munur mest EF_VO_JAFNVAEGI), +1 ef
//     ♥-verkið er með. Áhrif: executeAutoCollaborate (workshop.js) og á 3 stigum liggur
//     samkomulagið sem miði á spilaborðinu (S.enablementNextDay.contract).
// Verkin eru í js/clients/<nafn>/enablement.js (vogin); varatexti og viðmót í enablement_text.js.
// Sveiflan (rAF) er aðeins útlit og er ekki í S; hún er stöðvuð í stop() (efClearFlow).
// ============================================================================

// --- Stillingar (tölur sem notandinn stillir í prófun; EFLINGARTIMI_SMIDI.md kafli 7) ---
const EF_VO_PLASS = 3;           // laus pláss á morgun (persónan getur gefið sitt eigið í vogin.plass)
const EF_VO_JAFNVAEGI = 1;       // mesti munur á álagi og áhuga sem telst jafnvægi
const EF_VO_GRADUR = 4;          // halli vogarinnar (gráður) fyrir hverja einingu af mun
const EF_VO_MAX_HALLI = 12;      // mesti halli (gráður)
const EF_VO_SVEIFLA = 900;       // ms sem dempuð sveiflan tekur
const EF_VO_MAX_VERK = 6;        // mest 6 verk á borðinu (sími: 3 raðir af 2)
const EF_VO_SAMKOMULAG = 85;     // miðinn á spilaborðinu heldur ef álagið fer aldrei yfir þetta (%)
// Litir kubbanna
const EF_VO_LITIR = {
  alag: '#e05252', alagLjos: '#f08a7a', skylda: '#9a3b2e', skyldaLjos: '#c0614e',
  ahugi: '#ecc26c', ahugiLjos: '#fff0b8', hjarta: '#f07aa0', hjartaLjos: '#ffc2d6',
  hvild: '#8cc8e8', hvildLjos: '#d3ecf7',
  messing: '#c99438', messingLjos: '#ecc26c', messingDokk: '#7a5416', strengur: '#b8a490'
};

let efvoAngle = null;     // hallinn sem sést (gráður); sveiflast að markinu. Ekki í S.
let efvoRaf = null;
let efvoSafety = null;

function efvoUi() { return EF_TEXT.samstarfVogUi; }
function efvoS() { return (S && S.ef && S.ef.vog) || null; }
function efvoReduce() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}

// Texti persónunnar (vogin) eða almennur varatexti (EF_TEXT.vogin)
function efvoData() {
  const own = efClientText().vogin || {}, gen = EF_TEXT.vogin || {};
  const d = Object.assign({}, gen, own);
  d.verk = (Array.isArray(own.verk) && own.verk.length ? own.verk : (gen.verk || [])).slice(0, EF_VO_MAX_VERK);
  // ♥-verkið fer eftir stöðu leiksins (hjartaVerk): valið einu sinni í start() og geymt í S.ef.vog.hjarta.
  // Verk sem er sama COPM-markmið og ♥ (verk.copm) víkur fyrir næsta verki í listanum.
  if (own.hjartaVerk && Array.isArray(own.verk)) {
    const s = efvoS(), hid = (s && s.hjarta) || efvoPickHjarta(own.hjartaVerk), h = hid && own.hjartaVerk[hid];
    const rest = own.verk.filter(v => !v.hjarta && (!hid || v.copm !== hid));
    d.verk = (h ? [Object.assign({ id: 'hjarta' }, h, { hjarta: true })] : []).concat(rest).slice(0, EF_VO_MAX_VERK);
  }
  d.skylda = own.skylda === null ? null : (own.skylda || gen.skylda || null);
  d.plass = Math.max(1, Math.min(d.verk.length, (own.plass | 0) || EF_VO_PLASS));
  d.lok = Object.assign({}, gen.lok || {}, own.lok || {});
  return d;
}
// Röð ♥-verkanna: kjarnaverkefnið (ef opið og ekki búið), svo COPM-markmiðin, nýjasta fyrst.
// Aðeins þau sem persónan hefur texta fyrir (hjartaVerk).
function efvoHjartaRod(hv) {
  const rod = [], core = ACTIVE_CLIENT.coreProject && ACTIVE_CLIENT.coreProject.cardId;
  if (core && hv[core] && S.coreProjectUnlocked && !S.coreProjectDone) rod.push(core);
  (S.copmActiveGoals || []).slice().reverse().forEach(g => { if (g && hv[g.id] && !rod.includes(g.id)) rod.push(g.id); });
  return rod;
}
// Sama ♥ kemur ekki aftur fyrr en hin hafa komið (S.efVogNotad); þá byrjar röðin upp á nýtt.
function efvoPickHjarta(hv) {
  const rod = efvoHjartaRod(hv), notad = S.efVogNotad || [];
  if (!rod.length) { const first = (ACTIVE_CLIENT.copmPool || []).find(g => g.firstGoal && hv[g.id]); return first ? first.id : (Object.keys(hv)[0] || null); }
  return rod.find(id => !notad.includes(id)) || rod[0];
}
// Kallað í efvoApply: ♥ dagsins telst notað
function efvoMarkHjarta(hid) {
  const hv = (efClientText().vogin || {}).hjartaVerk;
  if (!hid || !hv) return;
  const notad = (S.efVogNotad || []).filter(id => id !== hid).concat(hid);
  const rod = efvoHjartaRod(hv);
  S.efVogNotad = rod.length && rod.every(id => notad.includes(id)) ? [] : notad;
}

function efvoVerk(id) { return efvoData().verk.find(v => v.id === id) || null; }
function efvoHjarta() { return efvoData().verk.find(v => v.hjarta) || null; }

function efvoSum(placed) {
  const d = efvoData();
  let L = d.skylda ? (d.skylda.alag | 0) : 0, I = d.skylda ? (d.skylda.ahugi | 0) : 0;
  (placed || (efvoS() || {}).placed || []).forEach(id => { const v = efvoVerk(id); if (v) { L += v.alag | 0; I += v.ahugi | 0; } });
  return { L, I };
}
function efvoBalanced(s) { return Math.abs(s.L - s.I) <= EF_VO_JAFNVAEGI; }
// jákvætt = áhuginn vegur þyngra (hægri skálin niður)
function efvoTarget(s) { return Math.max(-EF_VO_MAX_HALLI, Math.min(EF_VO_MAX_HALLI, (s.I - s.L) * EF_VO_GRADUR)); }
function efvoFull() { const s = efvoS(); return !!s && s.placed.length >= efvoData().plass; }
function efvoHeartIn() { const s = efvoS(), h = efvoHjarta(); return !!(s && h && s.placed.includes(h.id)); }
function efvoFmt(n) { return n > 0 ? `+${n}` : n < 0 ? `-${-n}` : '0'; }

// ---------------------------------------------------------------------------
// Sveiflan (dempuð, eins og í frumgerðinni). Aðeins útlit.
// ---------------------------------------------------------------------------
function efvoStop() {
  if (efvoRaf) { cancelAnimationFrame(efvoRaf); efvoRaf = null; }
  if (efvoSafety) { clearTimeout(efvoSafety); efvoSafety = null; }
  if (efvoS()) efvoAngle = efvoTarget(efvoSum());
}

function efvoSwing() {
  const to = efvoTarget(efvoSum());
  const from = efvoAngle == null ? to : efvoAngle;
  if (efvoRaf) { cancelAnimationFrame(efvoRaf); efvoRaf = null; }
  if (efvoSafety) { clearTimeout(efvoSafety); efvoSafety = null; }
  if (efvoReduce() || from === to) { efvoAngle = to; efs.dirty = true; return; }
  const t0 = performance.now();
  const step = now => {
    efvoRaf = null;
    if (!efIsActive() || S.ef.path !== 'collab' || S.ef.stage !== 'game') return;
    const t = Math.min(1, (now - t0) / EF_VO_SVEIFLA);
    const k = 1 - Math.exp(-5 * t) * Math.cos(9 * t);     // fer aðeins fram hjá og sest
    efvoAngle = from + (to - from) * k;
    efs.dirty = true;
    if (t < 1) efvoRaf = requestAnimationFrame(step);
    else efvoAngle = to;
  };
  efvoRaf = requestAnimationFrame(step);
  // Öryggisnet: ef vafrinn stöðvar rAF (falinn flipi) sest vogin samt á réttan stað
  efvoSafety = setTimeout(() => { efvoSafety = null; if (efvoRaf) { cancelAnimationFrame(efvoRaf); efvoRaf = null; } efvoAngle = to; efs.dirty = true; }, EF_VO_SVEIFLA + 200);
}

// ---------------------------------------------------------------------------
// Spilin á borðinu: verkin (skrefaspil). Álag og áhugi eru teiknuð á borðann (efvoTileOverlay).
// ---------------------------------------------------------------------------
function efvoCards() {
  const s = efvoS();
  if (!s) return [];
  const d = efvoData(), full = efvoFull();
  return d.verk.map((v, k) => {
    const on = s.placed.includes(v.id);
    return {
      id: 'v_' + v.id, key: 'collab', tile: true, up: true, slot: { kind: 'verk', k, n: d.verk.length },
      paper: on ? '#d6e9d1' : (v.hjarta ? '#f6dde3' : '#ece4cf'),
      title: efStrip(v.texti), bandText: '', band: '#cfc3a7',
      marks: v.hjarta ? ['heart'] : [],
      pick: on, cur: on, dim: !on && full
    };
  });
}

function efvoOnCard(i) {
  const s = efvoS(), c = S.ef.cards[i];
  if (!s || !c || !c.id.startsWith('v_')) return;
  const id = c.id.slice(2), v = efvoVerk(id), d = efvoData();
  if (!v) return;
  if (s.placed.includes(id)) {
    s.placed = s.placed.filter(x => x !== id);
    S.ef.say = efFill(v.tekid || (v.hjarta ? d.tekidHjarta : '') || efLine(d.tekid));
    S.ef.mood = v.hjarta ? 'anxious' : 'thinking';
  } else {
    if (s.placed.length >= d.plass) return;
    s.placed.push(id);
    S.ef.say = efFill(v.segir || efLine(d.sett));
    S.ef.mood = v.hjarta ? 'interested' : 'thinking';
  }
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  efRefreshUi();
  efBump(i, 4);
  efvoSwing();
  if (typeof pushHistory === 'function') pushHistory();
}

// „Næst: …“ (sama röð og collabHint í frumgerðinni)
function efvoHint() {
  const s = efvoS(), N = efvoUi().nast;
  if (!s) return ['', ''];
  const sum = efvoSum(), free = efvoData().plass - s.placed.length;
  if (free > 0) {
    if (sum.L > sum.I) return [N.alagThyngra, efFill(N.alagThyngraTexti, { n: free })];
    if (sum.I > sum.L) return [N.ahugiThyngri, efFill(N.ahugiThyngriTexti, { n: free })];
    return [N.jafnt, efFill(N.jafntTexti, { n: free })];
  }
  if (efvoBalanced(sum)) return [N.fulltOk, N.fulltOkTexti];
  return [N.fulltHallar, N.fulltHallarTexti];
}

// Forsýn: dagurinn á morgun (fasta verkið og plássin)
function efvoNote() {
  const s = efvoS(), ui = efvoUi();
  if (!s) return null;
  const d = efvoData(), parts = [];
  if (d.skylda) parts.push(efFill(ui.fast, { verk: efStrip(d.skylda.texti), alag: d.skylda.alag | 0 }));
  for (let k = 0; k < d.plass; k++) {
    const v = efvoVerk(s.placed[k]);
    parts.push(v ? `${v.hjarta ? '♥ ' : ''}${efStrip(v.texti)}` : ui.laust);
  }
  return { kicker: ui.dagurinn, text: parts.join(' · ') };
}

function efvoActions() {
  const s = efvoS(), ui = efvoUi();
  if (!s) return [];
  const d = efvoData(), full = efvoFull();
  return [{
    id: 'stadfesta', main: true, off: !full,
    label: full ? ui.stadfesta : efFill(ui.fylltu, { n: s.placed.length, m: d.plass }),
    sub: full ? ui.stadfestaSub : ui.fylltuSub
  }];
}

// ---------------------------------------------------------------------------
// Árangur, áhrif og lokin
// ---------------------------------------------------------------------------
function efvoScore() {
  const s = efvoS();
  if (!s) return 1;
  return 1 + (efvoBalanced(efvoSum()) ? 1 : 0) + (efvoHeartIn() ? 1 : 0);
}

function efvoApply(lvl) {
  const s = efvoS(), d = efvoData();
  if (s) efvoMarkHjarta(s.hjarta);
  executeAutoCollaborate(buildWsPathContext().nextCh, false, null, lvl);
  if (lvl < 3 || !s) return;
  // 3 stig: samkomulagið liggur sem miði á spilaborðinu á morgun (renderContractNote í table_v3.js)
  const terms = [];
  if (d.skylda) terms.push({ name: efStrip(d.skylda.texti), sacred: false });
  s.placed.forEach(id => { const v = efvoVerk(id); if (v) terms.push({ name: efStrip(v.texti), sacred: !!v.hjarta }); });
  // Samkomulagið styrkir ♥-markmiðið ef ♥ er COPM-markmið, annars fyrsta markmiðið
  const g0 = (S.copmActiveGoals || []).find(g => s.hjarta && g.id === s.hjarta) || (S.copmActiveGoals || [])[0];
  if (!S.enablementNextDay) S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
  S.enablementNextDay.contract = { terms, limit: EF_VO_SAMKOMULAG, goalId: g0 ? g0.id : null, day: S.day + 1 };
}

function efvoResult(lvl) {
  const s = efvoS(), ui = efvoUi(), d = efvoData();
  const sum = efvoSum(), okB = efvoBalanced(sum), okH = efvoHeartIn(), h = efvoHjarta();
  const hn = h ? efStrip(h.texti) : '';
  const checks = [
    { ok: true, text: ui.alltaf },
    { ok: okB, text: efFill(okB ? ui.jafnvaegiOk : ui.jafnvaegiNei, { L: sum.L, I: sum.I, j: EF_VO_JAFNVAEGI }) },
    { ok: okH, text: efFill(okH ? ui.hjartaOk : ui.hjartaNei, { verk: hn }) }
  ];
  const dagur = [];
  if (d.skylda) dagur.push(efStrip(d.skylda.texti));
  s.placed.forEach(id => { const v = efvoVerk(id); if (v) dagur.push(`${v.hjarta ? '♥ ' : ''}${efStrip(v.texti)}`); });
  const tomorrow = [efFill(ui.dagurinnLok, { verk: dagur.join(', ') }), ui.morgun1];
  if (lvl >= 2) tomorrow.push(ui.morgun2);
  if (lvl >= 3) tomorrow.push(ui.morgun3);
  const L = d.lok;
  const say = lvl >= 3 ? L[3] : (!okB && sum.L > sum.I) ? L.thungt : !okB ? L.lett : L.hjarta;
  return { checks, tomorrow, say: efFill(efLine(say), { verk: hn }) };
}

// SVINDL: besta útkoma (♥-verkið með og vogin í jafnvægi ef það er hægt; alltaf 3 stig)
function efvoCheatBest() {
  const s = efvoS();
  efvoStop();
  if (!s) { efFinish(3); return; }
  const d = efvoData(), h = efvoHjarta();
  const ids = d.verk.map(v => v.id), m = d.plass;
  let best = null;
  const walk = (start, pick) => {
    if (best) return;
    if (pick.length === m) {
      if ((!h || pick.includes(h.id)) && efvoBalanced(efvoSum(pick))) best = pick.slice();
      return;
    }
    for (let k = start; k < ids.length; k++) { pick.push(ids[k]); walk(k + 1, pick); pick.pop(); }
  };
  walk(0, []);
  s.placed = best || (h ? [h.id] : []).concat(ids.filter(x => !h || x !== h.id)).slice(0, m);
  efFinish(3);
}

// ---------------------------------------------------------------------------
// Teikning ofan á borðið (kallað úr efsDraw): vogin og borðarnir á verkunum
// ---------------------------------------------------------------------------
function efvoPx(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

// Lína úr pixlum (þykkt t), með útlínu ef ink er gefið
function efvoLine(ctx, x0, y0, x1, y1, t, col) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  ctx.fillStyle = col;
  const o = Math.floor(t / 2);
  for (let k = 0; k <= n; k++) {
    const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
    ctx.fillRect(x - o, y - o, t, t);
  }
}

// Efri brún efstu raðar verkanna (vogin má ekki hanga ofan í þau)
function efvoTilesTop() {
  let top = Infinity;
  (S.ef.cards || []).forEach((c, i) => {
    if (!c.slot || c.slot.kind !== 'verk') return;
    const pl = efsPlacement(i);
    top = Math.min(top, efsProj(pl.uc, pl.v1).y);
  });
  return top === Infinity ? efs.g.yn - 40 : top;
}

// Rúmfræði vogarinnar (pixlar senunnar). Reiknuð úr plássinu milli höku og verkanna.
function efvoGeo() {
  const g = efs.g, d = efvoData();
  const arm = g.phone ? 50 : 80, panW = g.phone ? 38 : 48, dishH = 7;
  const maxDy = Math.ceil(arm * Math.sin(EF_VO_MAX_HALLI * Math.PI / 180));
  const room = Math.floor(efvoTilesTop() - 4);
  let hang = g.phone ? 22 : 24;
  let pivotY = Math.min(Math.round(g.figBase - 50), room - dishH - hang - maxDy);
  const hi = Math.round(g.figBase - 58);                // ekki upp að munninum
  if (pivotY < hi) { hang = Math.max(14, hang - (hi - pivotY)); pivotY = Math.min(Math.round(g.figBase - 50), room - dishH - hang - maxDy); }
  // Ein eining af álagi/áhuga (2 px): kubbarnir mega ná upp fyrir krókinn, eins og í frumgerðinni
  const top = [...d.verk].map(v => Math.max(v.alag | 0, v.ahugi | 0)).sort((a, b) => b - a).slice(0, d.plass).reduce((a, b) => a + b, 0);
  const maxStack = (d.skylda ? Math.max(d.skylda.alag | 0, d.skylda.ahugi | 0) : 0) + top;
  const unit = maxStack > 20 ? 1 : 2;
  return { cx: Math.round(g.cx), pivotY, arm, panW, dishH, hang, unit, baseY: Math.round(g.yf + (g.phone ? 7 : 9)) };
}

// Skálin: diskur með heiti og tölu, kubbarnir staflaðir ofan á, strengir upp í krókinn
function efvoPan(ctx, G, hx, hy, label, blocks) {
  const L = EF_VO_LITIR, w = G.panW, dy = hy + G.hang, x0 = Math.round(hx - w / 2);
  // kubbarnir
  let top = dy;
  const bw = w - 12, bx = Math.round(hx - bw / 2);
  blocks.forEach(b => {
    const h = Math.max(2, b.v * G.unit);
    top -= h;
    efvoPx(ctx, bx, top, bw, h, EFS_INK);
    efvoPx(ctx, bx + 1, top + 1, bw - 2, h - 1, b.c);
    efvoPx(ctx, bx + 1, top + 1, bw - 2, 1, b.hi);
  });
  // strengirnir frá króknum niður á barminn
  efvoLine(ctx, hx, hy + 2, x0 + 1, dy, 1, L.strengur);
  efvoLine(ctx, hx, hy + 2, x0 + w - 2, dy, 1, L.strengur);
  // diskurinn
  const rows = [w, w, w - 2, w - 2, w - 2, w - 4, w - 8];
  rows.forEach((rw, r) => {
    const rx = Math.round(hx - rw / 2);
    efvoPx(ctx, rx - 1, dy + r, rw + 2, 1, EFS_INK);
  });
  efvoPx(ctx, Math.round(hx - (w - 8) / 2), dy + G.dishH, w - 8, 1, EFS_INK);
  rows.forEach((rw, r) => {
    const rx = Math.round(hx - rw / 2);
    efvoPx(ctx, rx, dy + r, rw, 1, r === 0 ? L.messingLjos : r >= 5 ? L.messingDokk : L.messing);
  });
  efsText(ctx, label, hx, dy + 1, '#1c1814', 1, 'center', w - 4);
  // krókurinn
  efvoPx(ctx, hx - 1, hy - 1, 3, 4, EFS_INK);
  efvoPx(ctx, hx, hy, 1, 2, L.messingLjos);
}

// Blaðra (hvíld) sem lyftir álagsskálinni
function efvoBalloon(ctx, hx, hy, n) {
  const L = EF_VO_LITIR, bx = hx, by = hy - 20;
  efvoLine(ctx, hx, hy - 1, bx, by + 7, 1, L.strengur);
  const rows = ['..#######..', '.#########.', '###########', '###########', '###########', '###########', '###########', '.#########.', '..#######..', '....###....'];
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') { efvoPx(ctx, bx - 5 + x - 1, by - 6 + y, 3, 1, EFS_INK); } });
  efvoPx(ctx, bx - 4, by - 7, 9, 1, EFS_INK); efvoPx(ctx, bx - 4, by + 4, 9, 1, EFS_INK);
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') efvoPx(ctx, bx - 5 + x, by - 6 + y, 1, 1, L.hvild); });
  efvoPx(ctx, bx - 3, by - 5, 2, 2, L.hvildLjos);
  efsText(ctx, `-${n}`, bx + 1, by - 3, '#1c1814', 1, 'center');
}

function efvoScale(ctx) {
  const s = efvoS(), d = efvoData(), L = EF_VO_LITIR, G = efvoGeo();
  const sum = efvoSum();
  const ang = (efvoAngle == null ? efvoTarget(sum) : efvoAngle) * Math.PI / 180;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const px = G.cx, py = G.pivotY;
  const lx = px - G.arm * ca, ly = py - G.arm * sa, rx = px + G.arm * ca, ry = py + G.arm * sa;
  // skuggi og stöpull á borðinu
  efvoPx(ctx, px - 16, G.baseY + 2, 34, 2, 'rgba(10,5,2,0.45)');
  efvoPx(ctx, px - 15, G.baseY - 3, 31, 5, EFS_INK);
  efvoPx(ctx, px - 14, G.baseY - 2, 29, 3, L.messingDokk);
  efvoPx(ctx, px - 14, G.baseY - 2, 29, 1, L.messing);
  // súlan
  efvoPx(ctx, px - 3, py, 7, G.baseY - py - 2, EFS_INK);
  efvoPx(ctx, px - 2, py, 5, G.baseY - py - 2, L.messingDokk);
  efvoPx(ctx, px - 1, py, 1, G.baseY - py - 2, L.messing);
  // skífan: grænt svæði og nál (rauð þegar vogin hallar)
  const R = 12, zone = EF_VO_JAFNVAEGI * EF_VO_GRADUR * Math.PI / 180 + 0.02;
  for (let y = 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) {
    const r = Math.sqrt(x * x + y * y);
    if (r > R + 1) continue;
    const a = Math.atan2(x, y);
    efvoPx(ctx, px + x, py + y, 1, 1, r > R ? EFS_INK : Math.abs(a) <= zone ? '#4fb06d' : '#2b2520');
  }
  const ok = efvoBalanced(sum);
  efvoLine(ctx, px, py, px - (R - 1) * sa, py + (R - 1) * ca, 1, ok ? '#b6f0c6' : '#ff8a7a');
  // skálarnar (hanga lóðrétt frá endunum)
  const lb = [], ib = [];
  let lift = 0;
  if (d.skylda && (d.skylda.alag | 0) > 0) lb.push({ v: d.skylda.alag | 0, c: L.skylda, hi: L.skyldaLjos });
  s.placed.forEach(id => {
    const v = efvoVerk(id);
    if (!v) return;
    if ((v.alag | 0) > 0) lb.push({ v: v.alag | 0, c: L.alag, hi: L.alagLjos }); else lift += -(v.alag | 0);
    if ((v.ahugi | 0) > 0) ib.push({ v: v.ahugi | 0, c: v.hjarta ? L.hjarta : L.ahugi, hi: v.hjarta ? L.hjartaLjos : L.ahugiLjos });
  });
  const ui = efvoUi();
  efvoPan(ctx, G, Math.round(lx), Math.round(ly), `${ui.alag} ${sum.L}`, lb);
  efvoPan(ctx, G, Math.round(rx), Math.round(ry), `${ui.ahugi} ${sum.I}`, ib);
  if (lift) efvoBalloon(ctx, Math.round(lx), Math.round(ly), lift);
  // armurinn og ásinn
  efvoLine(ctx, lx, ly, rx, ry, 5, EFS_INK);
  efvoLine(ctx, lx, ly, rx, ry, 3, L.messing);
  efvoLine(ctx, lx, ly - 1, rx, ry - 1, 1, L.messingLjos);
  efvoPx(ctx, px - 3, py - 3, 7, 7, EFS_INK);
  efvoPx(ctx, px - 2, py - 2, 5, 5, L.messingLjos);
  efvoPx(ctx, px - 1, py - 1, 2, 2, '#fff6d8');
}

// Álag og áhugi á borða hvers verks (óbjagað, eins og textinn): vinstri = álag, hægri = áhugi
function efvoTileOverlay(ctx) {
  const ui = efvoUi(), L = EF_VO_LITIR;
  (S.ef.cards || []).forEach((c, i) => {
    if (!c.id || !c.id.startsWith('v_')) return;
    const a = efsAnim(c, i);
    if (a.t < 1 || Math.abs(a.flip) <= 0.7) return;
    const v = efvoVerk(c.id.slice(2));
    if (!v) return;
    const pl = efsPlacement(i);
    const lift = Math.round(a.lift + (efs.hover === i ? 3 : 0) + (c.cur ? 3 : 0));
    const top = efsProj(pl.uc, pl.v1).y, bot = efsProj(pl.uc, pl.v0).y, h = bot - top;
    const bh = Math.max(9, Math.round(h * EFS_TILE_BAND));
    const vb = pl.v0 + pl.dv * ((bh / 2 + 2) / Math.max(1, h));
    const xa = Math.round(efsProj(pl.u0, vb).x) + 3, xb = Math.round(efsProj(pl.u1, vb).x) - 3;
    const yb = Math.round(bot - 2 - bh) - lift + 1, hb = bh - 2, mid = Math.round((xa + xb) / 2);
    ctx.globalAlpha = c.dim ? 0.55 : 1;
    const al = v.alag | 0;
    efvoPx(ctx, xa, yb, mid - xa, hb, al < 0 ? L.hvild : L.alag);
    efvoPx(ctx, mid, yb, xb - mid, hb, v.hjarta ? L.hjarta : L.ahugi);
    efvoPx(ctx, mid, yb, 1, hb, EFS_INK);
    const ty = yb + Math.round((hb - 5) / 2);
    efsText(ctx, `${ui.alag} ${efvoFmt(al)}`, Math.round((xa + mid) / 2), ty, al < 0 ? '#1c1814' : '#fff6d8', 1, 'center', mid - xa - 2);
    efsText(ctx, `${ui.ahugi} ${efvoFmt(v.ahugi | 0)}`, Math.round((mid + xb) / 2), ty, '#1c1814', 1, 'center', xb - mid - 2);
    ctx.globalAlpha = 1;
  });
}

function efvoDraw(ctx) {
  if (!efvoS() || !efs.g) return;
  ctx.imageSmoothingEnabled = false;
  efvoScale(ctx);
  efvoTileOverlay(ctx);
}

// ---------------------------------------------------------------------------
// Skráning í EF_LEIKIR
// ---------------------------------------------------------------------------
EF_LEIKIR.collab = {
  bubbleTop: true,      // talblaðran fer ofar svo hún skyggi ekki á vogina
  cup: false,           // glasið (Traust) víkur: vogin stendur þar sem það var

  titill() {
    const ui = efvoUi(), d = efvoData();
    const vars = { plass: d.plass, j: EF_VO_JAFNVAEGI, skylda: d.skylda ? efStrip(d.skylda.texti) : '' };
    const reglur = ui.reglur.filter((r, k) => k !== 0 || d.skylda).map(r => efFill(r, vars));
    if (!d.skylda) reglur.unshift(efFill(ui.reglaAnSkyldu, vars));
    return { markmid: efFill(ui.markmid), reglur };
  },

  start() {
    const hv = (efClientText().vogin || {}).hjartaVerk;
    S.ef.vog = { placed: [], hjarta: hv ? efvoPickHjarta(hv) : null };
    efvoAngle = efvoTarget(efvoSum());
    S.ef.say = efFill(efLine(efvoData().byrja));
    S.ef.mood = 'thinking';
  },

  cards: efvoCards,

  bar() {
    const s = efvoS(), ui = efvoUi(), d = efvoData();
    if (!s) return {};
    return {
      left: efFill(ui.plass, { n: s.placed.length, m: d.plass }), goal: efFill(ui.stika),
      task: d.skylda ? efFill(ui.verkid, { verk: efStrip(d.skylda.texti).toLocaleUpperCase('is'), m: d.plass }) : efFill(ui.verkidAn, { m: d.plass })
    };
  },

  hint: efvoHint,
  actions: efvoActions,
  action(id) { if (id === 'stadfesta' && efvoFull()) efFinish(efvoScore()); },
  onCard: efvoOnCard,
  note: efvoNote,
  score: efvoScore,
  apply: efvoApply,
  result: efvoResult,
  cheatBest: efvoCheatBest,

  stop: efvoStop,
  mount() { if (efvoAngle == null && efvoS()) efvoAngle = efvoTarget(efvoSum()); efs.dirty = true; },
  drawScene: efvoDraw
};
