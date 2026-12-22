// ============================================================================
// NÝI EFLINGARTÍMINN — AÐLAGA (js/engine/enablement_adlaga.js)
// mechanic_plan.md 1.0b („Aðlaga, útgáfa frumgerðar v1“) og frumgerd_adlaga.html.
// Skráir sig í EF_LEIKIR.adapt (sjá efst í enablement.js). Staðan er í S.ef.adapt.
//
//   - Verkið = spilið sem olli mestu álagi í dag, brotið í skref með heitin sýnileg
//     (alltaf 4, en aðeins 3 spurningar). Eitt skrefanna tók á (sökudólgurinn); það er
//     það eina sem er falið.
//   - 3 spurningar. Ýta á skref → „Spyrja: Hvernig gekk þetta skref?“ (svarið segir
//     hvort það tók á og AF HVERJU, sem bendir á réttu leiðina). „Spyrja: Hvað var
//     verst?“ (einu sinni): hann bendir á sökudólginn en segir ekki af hverju.
//   - „Aðlaga þetta skref“ → velja eina af þremur leiðum (umhverfi, verk, aðferð).
//     Forsýnin sýnir hvað verður gert. Staðfesting lýkur kvöldinu.
//   - Árangur: 1 alltaf, +1 rétt skref, +1 rétt leið fyrir það skref.
//   - Áhrif: executeAutoAdapt (workshop.js): adaptType = leiðin, 2 stig adaptBonus,
//     3 stig adaptNote (merkið sést á spilinu).
// Allur texti persónunnar er í js/clients/<nafn>/enablement.js (undirskref) og
// almennur texti í js/data/enablement_text.js (adlagaUi, adlaga, undirskref).
// ============================================================================

const EF_ADAPT_LENSES = ['env', 'occ', 'person'];
const EF_ADAPT_BAND = { env: '#7ec8e3', occ: '#ecc26c', person: '#f0a3c8' };
const EF_ADAPT_STEPS = 4;       // skrefin á borðinu (alltaf 4, einu fleiri en spurningarnar)
const EF_ADAPT_QUESTIONS = 3;   // spurningar á kvöldi
const EF_ADAPT_BONUS = 3;       // 2 stig: aukalega −3% álag og +2 kraftur á spilinu (getCardStats)

function efadUi() { return EF_TEXT.adlagaUi; }

function efadHash(str) {
  let h = 0;
  String(str).split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) | 0; });
  return Math.abs(h);
}

// ---------------------------------------------------------------------------
// Skrefin: persónutexti (undirskref[spil] eða undirskref[markmið]), annars
// almenn skref eftir hlutverki spilsins (enablement_text.js)
// ---------------------------------------------------------------------------
function efadSource(inst) {
  const def = CARDS[inst.id] || {};
  const own = efClientText().undirskref || {};
  const mine = own[inst.id] || (def.goalId && own[def.goalId]) || null;
  if (Array.isArray(mine) && mine.length) return mine;
  const role = getCardRole(def, getCardStats(inst));
  return EF_TEXT.undirskref[role] || EF_TEXT.undirskref.work;
}

function efadBuildSteps(inst) {
  const n = EF_ADAPT_STEPS;
  const src = efadSource(inst);
  const pick = src.slice(0, n);
  let ci = src.findIndex(s => s.sart);
  if (ci >= 0) {
    if (ci >= n) pick[n - 1] = src[ci];   // sökudólgurinn úr persónutextanum er alltaf með
    ci = pick.indexOf(src[ci]);
  } else {
    ci = efadHash(`${inst.uid}|${S.day}`) % pick.length;
  }
  while (pick.length < n && src.length) pick.push(src[pick.length % src.length]);
  const G = EF_TEXT.adlaga;
  return pick.map((s, k) => {
    const sart = k === ci;
    return {
      texti: s.texti || '',
      linsa: EF_ADAPT_LENSES.includes(s.linsa) ? s.linsa : 'occ',
      sart,
      svar: sart ? (s.svarSart || s.svar || G.svarSart) : (s.svarIlagi || s.svar || G.svarIlagi),
      leidir: s.leidir || null,
      rettSkyring: s.rettSkyring || '',
      merki: s.merki || '',
      takk: s.takk || ''
    };
  });
}

// Lýsing leiðar fyrir skref: { n, d } úr persónutextanum, annars almenn
function efadLeid(st, lens) {
  const own = st && st.leidir && st.leidir[lens];
  const gen = EF_TEXT.adlagaLeidir[lens] || {};
  return { n: (own && own.n) || gen.n || '', d: (own && own.d) || gen.d || '' };
}

function efadCulprit() { const ad = S.ef.adapt; return ad ? ad.steps.findIndex(s => s.sart) : -1; }

// ---------------------------------------------------------------------------
// Spilin á borðinu (reiknuð úr stöðunni í hvert sinn)
// ---------------------------------------------------------------------------
function efadStatus(k) {
  const ad = S.ef.adapt, ui = efadUi(), a = ad.asked[k];
  if (a === 'bad') return { text: ui.tokA, band: '#e05252', ink: '#fff6d8' };
  if (a === 'pointed') return { text: ui.verst, band: '#e8894a', ink: '#1c1814' };
  if (a === 'ok') return { text: ui.ilagi, band: '#7ec8a0', ink: '#1c1814' };
  return { text: ui.ospurt, band: '#cfc3a7', ink: '#5c5244' };
}

function efadStepCard(k, slot) {
  const ad = S.ef.adapt, st = ad.steps[k], s = efadStatus(k), ui = efadUi();
  return {
    id: 's' + k, key: 'adapt', tile: true, up: true, slot,
    kicker: efFill(ui.skref, { n: k + 1 }), title: efStrip(st.texti),
    bandText: s.text, band: s.band, bandInk: s.ink,
    pick: ad.sel === k, cur: ad.sel === k
  };
}

function efadCards() {
  const ad = S.ef.adapt;
  if (!ad) return [];
  const out = [{ id: 'task', key: 'adapt', up: true, art: ad.art, title: '', tag: '', bandText: ' ', slot: { kind: 'task' } }];
  if (ad.mode === 'tool' && ad.sel != null) {
    out.push(efadStepCard(ad.sel, { kind: 'focus' }));
    const ui = efadUi(), st = ad.steps[ad.sel];
    EF_ADAPT_LENSES.forEach((lens, k) => {
      out.push({
        id: 'l_' + lens, key: 'tool', tile: true, up: true, slot: { kind: 'lens', k },
        kicker: ui.linsur[lens].stutt, kickerInk: '#1c1814', title: efStrip(efadLeid(st, lens).n),
        bandText: ad.tool === lens ? ui.valid : '', band: EF_ADAPT_BAND[lens],
        pick: ad.tool === lens, cur: ad.tool === lens
      });
    });
    return out;
  }
  ad.steps.forEach((s, k) => out.push(efadStepCard(k, { kind: 'step', k, n: ad.steps.length })));
  return out;
}

// ---------------------------------------------------------------------------
// Inntak
// ---------------------------------------------------------------------------
function efadOnCard(i) {
  const ad = S.ef.adapt, c = S.ef.cards[i];
  if (!ad || !c) return;
  if (ad.mode === 'tool') {
    if (c.id.startsWith('l_')) {
      ad.tool = c.id.slice(2);
      if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
      efRefreshUi();
      efBump(i, 4);
    }
    return;
  }
  if (c.id[0] !== 's') return;
  const k = +c.id.slice(1);
  ad.sel = ad.sel === k ? null : k;
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  efRefreshUi();
  if (ad.sel === k) efBump(i, 4);
}

function efadAction(id) {
  const ef = S.ef, ad = ef.adapt, G = EF_TEXT.adlaga;
  if (!ad) return;
  if (id === 'verst') {
    if (ad.listened || ad.q <= 0) return;
    ad.q--; ad.listened = true;
    const ci = efadCulprit();
    if (!ad.asked[ci]) ad.asked[ci] = 'pointed';
    ef.say = efFill(efLine(G.verst), { skref: efStrip(ad.steps[ci].texti) });
    ef.mood = 'pain';
    efRefreshUi();
    efFigHop(4);
    if (typeof pushHistory === 'function') pushHistory();
    return;
  }
  if (id === 'spyrja') {
    const k = ad.sel;
    if (k == null || ad.q <= 0 || ad.asked[k] === 'ok' || ad.asked[k] === 'bad') return;
    const st = ad.steps[k];
    ad.q--;
    ad.asked[k] = st.sart ? 'bad' : 'ok';
    ef.say = st.svar;
    ef.mood = st.sart ? 'pain' : 'thinking';
    efRefreshUi();
    if (typeof pushHistory === 'function') pushHistory();
    return;
  }
  if (id === 'adlaga') {
    if (ad.sel == null) return;
    ad.mode = 'tool'; ad.tool = null;
    efRefreshUi();
    efDealIn(EF_ADAPT_LENSES.map(l => 'l_' + l));
    return;
  }
  if (id === 'tilbaka') {
    ad.mode = null; ad.tool = null;
    efRefreshUi();
    return;
  }
  if (id === 'stadfesta') {
    if (ad.mode !== 'tool' || !ad.tool || ad.sel == null) return;
    ad.placed = { idx: ad.sel, lens: ad.tool };
    efFinish(efadScore());
  }
}

function efadActions() {
  const ad = S.ef.adapt, ui = efadUi();
  if (!ad) return [];
  if (ad.mode === 'tool') {
    return [
      { id: 'tilbaka', label: ui.tilBaka, sub: ui.tilBakaSub },
      { id: 'stadfesta', label: ui.stadfesta, sub: ad.tool ? ui.stadfestaSub : ui.veljaLeidFyrst, off: !ad.tool, main: true }
    ];
  }
  if (ad.sel == null) {
    return [{ id: 'verst', label: efFill(ui.spyrjaVerst), sub: ad.listened ? ui.buidSpyrja : ad.q <= 0 ? ui.engarSpurningar : efFill(ui.spyrjaVerstSub), off: ad.listened || ad.q <= 0 }];
  }
  const known = ad.asked[ad.sel] === 'ok' || ad.asked[ad.sel] === 'bad';
  return [
    { id: 'spyrja', label: ui.spyrjaSkref, sub: known ? ui.buidSpyrja : ad.q <= 0 ? ui.engarSpurningar : efFill(ui.spyrjaSkrefSub), off: known || ad.q <= 0 },
    { id: 'adlaga', label: ui.adlagaSkref, sub: ui.adlagaSkrefSub, main: true }
  ];
}

// „Næst: …“ (sama röð og nextHint í frumgerðinni)
function efadHint() {
  const ad = S.ef.adapt, N = efadUi().nast;
  if (!ad) return ['', ''];
  const nm = k => efStrip(ad.steps[k].texti);
  if (ad.mode === 'tool' && ad.tool) return [N.nast, N.stadfesta];
  if (ad.mode === 'tool') return [N.nast, efFill(N.veljaLeid, { skref: nm(ad.sel) })];
  if (ad.sel != null) return [N.nast, N.skrefValid];
  const found = ad.steps.findIndex((s, k) => s.sart && ad.asked[k] === 'bad');
  if (found >= 0) return [N.fundid, efFill(N.fundidTexti, { skref: nm(found) })];
  if (ad.q <= 0) return [N.engar, N.engarTexti];
  return [N.nast, efFill(N.byrja)];
}

// Forsýn: hvað gerist ef þessi leið er valin (eða yfirlit leiðanna þriggja)
function efadNote() {
  const ad = S.ef.adapt, ui = efadUi();
  if (!ad || ad.mode !== 'tool') return null;
  if (ad.tool) {
    const l = efadLeid(ad.steps[ad.sel], ad.tool);
    return { kicker: ui.forsyn, text: `${efStrip(l.n)}. ${l.d}` };
  }
  return { kicker: ui.leidirKicker, text: EF_ADAPT_LENSES.map(l => `${ui.linsur[l].heiti} (${ui.linsur[l].sub})`).join(' · ') };
}

// ---------------------------------------------------------------------------
// Árangur, áhrif og lokin
// ---------------------------------------------------------------------------
function efadScore() {
  const ad = S.ef.adapt, p = ad && ad.placed;
  if (!p) return 1;
  const st = ad.steps[p.idx] || {};
  return 1 + (st.sart ? 1 : 0) + (st.sart && p.lens === st.linsa ? 1 : 0);
}

function efadInst() {
  const ad = S.ef.adapt;
  return (S.deck || []).find(d => d.uid === ad.uid && !d.adapted) || buildWsPathContext().adaptCard;
}

function efadApply(lvl) {
  const ad = S.ef.adapt, ctx = buildWsPathContext();
  const inst = efadInst();
  if (!inst) { executeAutoCollaborate(ctx.nextCh, false, null, 1); return; }
  const p = ad.placed || { idx: efadCulprit(), lens: defaultAdaptTool(inst, ctx.nextCh) };
  const st = ad.steps[p.idx];
  const note = (lvl >= 3 && st) ? efStrip(st.merki || `${efadLeid(st, p.lens).n}`) : '';
  executeAutoAdapt(inst, ctx.nextCh, false, null, lvl, { tool: p.lens, note });
}

function efadResult(lvl) {
  const ad = S.ef.adapt, ui = efadUi(), G = EF_TEXT.adlaga;
  const p = ad.placed || { idx: -1, lens: null };
  const st = ad.steps[p.idx] || null, ci = efadCulprit(), cul = ad.steps[ci];
  const stepOk = !!(st && st.sart), lensOk = stepOk && p.lens === st.linsa;
  const leid = st ? efStrip(efadLeid(st, p.lens).n) : '';
  const checks = [
    { ok: true, text: ui.alltaf },
    { ok: stepOk, text: efFill(ui.rettSkref, { skref: st ? efStrip(st.texti) : '' }) + (stepOk ? '' : ' ' + efFill(ui.rangtSkref, { skref: efStrip(cul.texti) })) },
    { ok: lensOk, text: efFill(ui.rettLeid, { leid }) + (lensOk || !stepOk ? '' : ' ' + (cul.rettSkyring ? `(${efStrip(cul.rettSkyring)})` : efFill(ui.rangLeid, { linsa: ui.linsur[cul.linsa].heiti }))) }
  ];
  const meta = ADAPT_META[p.lens] || {};
  const tomorrow = [efFill(ui.morgun1, { spil: ad.name, adlogun: meta.name || '' })];
  if (lvl >= 2) tomorrow.push(ui.morgun2);
  const inst = (S.deck || []).find(d => d.uid === ad.uid);
  if (lvl >= 3 && inst && inst.adaptNote) tomorrow.push(efFill(ui.morgun3, { merki: inst.adaptNote }));
  const say = lvl >= 3 ? (cul.takk || efLine(G.lok[3])) : efLine(G.lok[lvl]);
  return { checks, tomorrow, say };
}

// ---------------------------------------------------------------------------
// Skráning í EF_LEIKIR
// ---------------------------------------------------------------------------
EF_LEIKIR.adapt = {
  titill() {
    const ui = efadUi(), p = efProb('adapt');
    const inst = p ? (S.deck || []).find(d => d.uid === p.targetUid) : null;
    const name = inst ? getCardStats(inst).name : (p ? p.what : '');
    return { markmid: efFill(ui.markmid, { spil: name }), reglur: ui.reglur.map(r => efFill(r, { q: EF_ADAPT_QUESTIONS })) };
  },

  start() {
    const ef = S.ef, p = efProb('adapt') || {};
    const ctx = buildWsPathContext();
    const inst = (S.deck || []).find(d => d.uid === p.targetUid && !d.adapted) || ctx.adaptCard;
    ef.adapt = {
      uid: inst ? inst.uid : null,
      name: inst ? getCardStats(inst).name : (p.what || ''),
      art: inst && CARDS[inst.id] ? CARDS[inst.id].art : (p.art || null),
      steps: inst ? efadBuildSteps(inst) : [],
      asked: {},            // { vísir: 'ok' | 'bad' | 'pointed' }
      q: EF_ADAPT_QUESTIONS,
      listened: false,      // „Hvað var verst?“ notað
      sel: null,            // valið skref
      mode: null,           // null | 'tool' (velja leið)
      tool: null,           // valin leið í forsýn
      placed: null          // { idx, lens } þegar staðfest
    };
    ef.say = efLine(EF_TEXT.adlaga.byrja);
    ef.mood = 'thinking';
  },

  cards: efadCards,

  bar() {
    const ad = S.ef.adapt, ui = efadUi();
    if (!ad) return {};
    return {
      left: ui.spurningar, dots: { n: ad.q, max: EF_ADAPT_QUESTIONS }, goal: ui.stika,
      task: efFill(ui.verkid, { spil: ad.name.toLocaleUpperCase('is'), n: ad.steps.length })
    };
  },

  hint: efadHint,
  actions: efadActions,
  action: efadAction,
  onCard: efadOnCard,
  note: efadNote,
  score: efadScore,
  apply: efadApply,
  result: efadResult,

  cheatBest() {
    const ad = S.ef.adapt;
    const ci = efadCulprit();
    if (!ad || ci < 0) { efFinish(1); return; }
    ad.asked[ci] = 'bad';
    ad.sel = ci; ad.mode = 'tool'; ad.tool = ad.steps[ci].linsa;
    ad.placed = { idx: ci, lens: ad.tool };
    efFinish(3);
  }
};
