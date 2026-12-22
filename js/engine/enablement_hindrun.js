// ============================================================================
// NÝI EFLINGARTÍMINN — FRÆÐA & ÞJÁLFA: „HINDRUNIN TALAR“ (js/engine/enablement_hindrun.js)
// mechanic_plan.md 1.8. Skráir sig í EF_GAMES.coach (sjá efst í enablement.js).
// Staðan er í S.ef.coach og spilin í S.ef.cards (venjulegir JSON-hlutir):
//   [0..2] hugrekkisspil skjólstæðingsins (röð 'far'), læst á hvolfi („ÞORI EKKI“)
//   [3] staðreynd · [4] hugsun hindrunarinnar · [5] staðreynd (röð 'near')
//
//   - Alltaf 3 umferðir. Í hverri leggur hindrunin fram eina hugsun og undir henni
//     liggja 2 staðreyndaspil; annað passar.
//   - Leggja til á rétta staðreynd: hugsunin molnar og eitt hugrekkisspil opnast.
//     Hlusta: eitt opnast örugglega. Spyrja: rétta staðreyndin er merkt í öllum
//     umferðum sem eftir eru (ekkert opnast). Fullyrða: opnast ef Traust ≥ 80%,
//     annars lækkar Traust.
//   - Árangur: 0–1 opin = 1 stig, 2 = 2 stig, 3 = 3 stig.
//   - Mynstrið kemur þegar fyrsta hugrekkisspilið opnast.
// ============================================================================

const EF_COACH_STRONG = 80;   // Fullyrða virkar frá þessu Trausti

function efkUi() { return EF_TEXT.fraedaUi; }

// Texti hindrunarinnar: persónutexti (hindranir[id]), annars almennur (EF_TEXT.hindranir)
function efkData(cid) {
  const own = (efClientText().hindranir || {})[cid] || {};
  const gen = EF_TEXT.hindranir[cid] || EF_TEXT.hindranir._almennt;
  const pickArr = (a, b) => (Array.isArray(a) && a.length ? a : b);
  const hugsanir = pickArr(own.hugsanir, gen.hugsanir || EF_TEXT.hindranir._almennt.hugsanir);
  const hugrekki = pickArr(own.hugrekki, gen.hugrekki || EF_TEXT.hindranir._almennt.hugrekki);
  return {
    hugsanir: [0, 1, 2].map(k => hugsanir[k % hugsanir.length]),
    hugrekki: [0, 1, 2].map(k => hugrekki[k % hugrekki.length]),
    spyrja: own.spyrja || gen.spyrja || EF_TEXT.hindranir._almennt.spyrja,
    hlusta: own.hlusta || gen.hlusta || EF_TEXT.hindranir._almennt.hlusta
  };
}

function efkCourage() { return S.ef.cards.filter(c => c.role === 'courage'); }
function efkOpenCount() { return efkCourage().filter(c => c.state === 'open').length; }
function efkThoughtText() { const t = S.ef.cards[4]; return t ? t.texti : ''; }

function efkFact(text, right) {
  const ui = efkUi();
  return {
    role: 'fact', key: 'fact', row: 'near', up: true, side: false, grey: false,
    texti: text, right: !!right, art: 'book', band: '#5eead4',
    title: text, tag: ui.stadreynd, bandText: ui.stadreyndStutt, label: ui.stadreynd, line: text, clock: ''
  };
}

function efkThought(text, curseName) {
  const ui = efkUi();
  return {
    role: 'thought', key: 'thought', row: 'near', up: true, side: false, grey: false,
    texti: text, art: 'curse', band: '#e05252', paper: '#e9dfd0',
    title: text, tag: ui.hugsun, bandText: ui.hugsun, label: (curseName || '').toLocaleUpperCase('is'), line: text, clock: ''
  };
}

// Staðreyndir og hugsun umferðarinnar (rétta staðreyndin lendir ýmist vinstra eða hægra megin)
function efkSetRound(r) {
  const ef = S.ef, co = ef.coach, th = co.data.hugsanir[r];
  const rightLeft = efaHash(`${co.cid}|${S.day}|${r}`) % 2 === 0;
  ef.cards[3] = efkFact(rightLeft ? th.rett : th.rangt, rightLeft);
  ef.cards[4] = efkThought(th.texti, co.name);
  ef.cards[5] = efkFact(rightLeft ? th.rangt : th.rett, !rightLeft);
  ef.say = th.texti;
  ef.mood = 'anxious';
}

// ---------------------------------------------------------------------------
// Útlit spilanna reiknað úr stöðunni (kallað í efRefreshUi)
// ---------------------------------------------------------------------------
function efkDress() {
  const co = S.ef.coach, ui = efkUi();
  if (!co) return;
  S.ef.cards.forEach(c => {
    if (c.role === 'courage') {
      c.grey = c.state === 'lost';
      c.line = c.state === 'open' ? ui.opid : c.state === 'lost' ? ui.farid : ui.laestLina;
      c.marks = c.state === 'open' ? ['check'] : [];
      c.bandText = c.state === 'open' ? ui.thori : ui.hugrekki;
    } else if (c.role === 'fact') {
      c.marks = (co.marked && c.right) ? ['check'] : [];
    } else if (c.role === 'thought') {
      c.line = c.grey ? `${c.texti} ${ui.molnud}` : c.texti;
    }
  });
}

// ---------------------------------------------------------------------------
// Umferðir
// ---------------------------------------------------------------------------
// Eitt hugrekkisspil opnast (það fyrsta sem er læst). Skilar Promise.
function efkOpenOne(hop = 0) {
  const ef = S.ef, co = ef.coach;
  const k = ef.cards.findIndex(c => c.role === 'courage' && c.state === 'locked');
  if (k < 0) return Promise.resolve();
  const c = ef.cards[k];
  c.state = 'open';
  co.last = k;
  if (typeof SFX !== 'undefined' && SFX.star) SFX.star(1);
  return efFlipAnim(k, true).then(() => (hop ? efcBump(k, hop) : null));
}

function efkPlay(id, i) {
  const ef = S.ef, co = ef.coach;
  if (!co || co.round >= 3) { efRefreshUi(); return; }
  efBusy = true;
  if (id === 'spyrja') {
    // Hann segir hvað býr að baki: rétta staðreyndin er merkt héðan í frá
    co.marked = true;
    ef.say = co.data.spyrja;
    ef.mood = 'thinking';
    efRefreshUi();
    const ri = ef.cards.findIndex(c => c.role === 'fact' && c.right);
    efcBump(ri, 6).then(() => { if (efIsActive()) efkEndRound(); });
    return;
  }
  if (id === 'hlusta') {
    ef.say = co.data.hlusta;
    ef.mood = 'interested';
    efFigHop(5);
    efRefreshUi();
    efkOpenOne().then(() => { if (efIsActive()) efkEndRound(); });
    return;
  }
  if (id === 'fullyrda') {
    // „Þú getur þetta alveg.“
    if (S.trust >= EF_COACH_STRONG) {
      ef.say = efLine(EF_TEXT.fraeda.strax);
      ef.mood = 'interested';
      efFigHop(7);
      efRefreshUi();
      efkOpenOne(10).then(() => { if (efIsActive()) efkEndRound(); });
    } else {
      efaTrustDrop();
      ef.say = efcReact('fullyrdaRangt');
      ef.mood = 'gruff';
      efRefreshUi();
      efcBump(4, 4).then(() => { if (efIsActive()) efkEndRound(); });
    }
    return;
  }
  // Leggja til: staðreynd á hugsunina
  const f = ef.cards[i];
  if (!f || f.role !== 'fact') { efBusy = false; efRefreshUi(); return; }
  if (f.right) {
    ef.cards[4].grey = true;   // hugsunin molnar
    ef.say = efLine(EF_TEXT.fraeda.molnar);
    ef.mood = 'interested';
    efRefreshUi();
    efcBump(i, 8)
      .then(() => efFigTween(260, t => { efs.fig.dx = Math.round(Math.sin(t * Math.PI * 6) * 2 * (1 - t)); }))
      .then(() => efkOpenOne())
      .then(() => { if (efIsActive()) efkEndRound(); });
  } else {
    ef.say = efLine(EF_TEXT.fraeda.rangt);
    ef.mood = 'thinking';
    efRefreshUi();
    efcBump(i, 3).then(() => efcBump(4, 5)).then(() => { if (efIsActive()) efkEndRound(); });
  }
}

function efkEndRound() {
  const co = S.ef.coach;
  co.round++;
  efBusy = true;
  efRefreshUi();
  efLater(800, () => {
    if (!efIsActive() || S.ef.coach !== co) return;
    if (efPatternReady()) efRunPattern(); else efkNext();
  });
}

// Næsta hugsun, eða lok eftir 3 umferðir
function efkNext() {
  if (!efIsActive() || S.ef.stage !== 'game') return;
  const ef = S.ef, co = ef.coach;
  if (co.round >= 3) {
    efBusy = true;
    efRefreshUi();
    efLater(500, () => { if (efIsActive() && S.ef.stage === 'game') efFinish(efkScore()); });
    return;
  }
  efkSetRound(co.round);
  // Nýju spilin renna fram frá skjólstæðingnum
  const outs = [3, 4, 5].map((k, n) => {
    const a = efs.cards[k] || (efs.cards[k] = { t: 1, flip: 1, lift: 0 });
    a.t = 0; delete a.view; a.flip = 1; a.lift = 0;
    return ANIM.tween(380, t => { a.t = t; efs.dirty = true; }, { delay: n * 110, ease: 'out' });
  });
  efRefreshUi();
  Promise.all(outs).then(() => {
    if (!efIsActive() || S.ef.coach !== co) return;
    efBusy = false;
    efRefreshUi();
    if (typeof pushHistory === 'function') pushHistory();
  });
}

function efkScore() {
  const n = efkOpenCount();
  return n >= 3 ? 3 : n === 2 ? 2 : 1;
}

// ---------------------------------------------------------------------------
// Áhrif: gamla áhrifafallið með árangursstigi (2: +2 Hvatning, 3: hindrunin snýst við)
// ---------------------------------------------------------------------------
function efkApply(lvl) {
  const co = S.ef.coach, ctx = buildWsPathContext();
  const inst = (S.deck || []).find(d => d.uid === co.uid) || ctx.coachCurse;
  if (!inst) { executeAutoCollaborate(ctx.nextCh, false, null, 1); return; }
  executeAutoCoaching(inst, ctx.nextCh, false, null, lvl);
  if (S.wsResult) {
    S.wsResult.changeDesc = `${S.wsResult.changeDesc || ''} ${efcFill(efkUi().fjoldi, { n: efkOpenCount() })}.`;
  }
}

// ---------------------------------------------------------------------------
// Skráning í EF_GAMES
// ---------------------------------------------------------------------------
EF_GAMES.coach = {
  start() {
    const ef = S.ef, c0 = ef.cards[0] || {}, ui = efkUi();
    const ctx = buildWsPathContext();
    const inst = (S.deck || []).find(d => d.uid === c0.targetUid) || ctx.coachCurse;
    const cid = inst ? inst.id : 'curse_doubt';
    const data = efkData(cid);
    ef.coach = {
      round: 0, cid, uid: inst ? inst.uid : null,
      name: (CARDS[cid] && CARDS[cid].name) || c0.title || '',
      data, marked: false, last: -1
    };
    ef.cards = data.hugrekki.map(h => ({
      role: 'courage', key: 'courage', row: 'far', up: false, side: false, grey: false,
      state: 'locked', art: 'first_step', band: '#7ec8a0',
      title: h, tag: ui.hugrekki, bandText: ui.hugrekki, label: ui.hugrekki, line: ui.laestLina, clock: ui.laest
    }));
    ef.cards.length = 6;
    efkSetRound(0);
    ef.pathIdx = 0;
  },

  dress: efkDress,

  needsTarget(id) { return id === 'leggja'; },

  isTarget(id, i) {
    const co = S.ef.coach, c = S.ef.cards[i];
    if (!co || co.round >= 3 || !c) return false;
    return id === 'leggja' && c.role === 'fact';
  },

  handState(id) {
    const co = S.ef.coach;
    if (!co) return null;
    if (id === 'spyrja' && co.marked) return { ok: false, why: efHintText('fraedaSpurt') };
    return null;
  },

  play: efkPlay,

  hint() {
    const ef = S.ef, co = ef.coach;
    if (!co) return '';
    const m = { spyrja: 'fraedaSpyrja', hlusta: 'fraedaHlusta', leggja: 'fraedaLeggja', fullyrda: 'fraedaFullyrda' };
    if (ef.sel) return efHintText(m[ef.sel]);
    return efHintText('fraedaUmferd', { n: Math.min(3, co.round + 1), hugsun: efkThoughtText() });
  },

  // Mynstrið kemur þegar fyrsta hugrekkisspilið opnast (1.8)
  patternReady() {
    const co = S.ef.coach;
    return !!co && efkOpenCount() > 0;
  },

  onPattern(tegund) {
    const ef = S.ef, co = ef.coach;
    let k = co.last;
    if (!ef.cards[k] || ef.cards[k].state !== 'open') k = ef.cards.findIndex(c => c.role === 'courage' && c.state === 'open');
    if (k < 0) return Promise.resolve();
    const c = ef.cards[k], a = efs.cards[k];
    if (tegund === 'felur') {
      // Hann leggur það aftur niður
      c.state = 'locked';
      return ANIM.wait(250).then(() => efFlipAnim(k, false));
    }
    c.state = 'lost';
    if (tegund === 'gripur') {
      // Hann spilar því of snemma: það þýtur til hans og er farið
      efFigHop(7);
      efRefreshUi();
      return ANIM.tween(320, t => { a.t = 1 - 0.4 * t; a.lift = Math.round(Math.sin(Math.PI * t) * 12); efs.dirty = true; }, { ease: 'out' })
        .then(() => ANIM.tween(260, t => { a.t = 0.6 + 0.4 * t; a.lift = 0; efs.dirty = true; }, { ease: 'inout' }))
        .then(() => ANIM.shake(document.getElementById('ef-scene'), 1));
    }
    // vikur: hún gefur það frá sér (ýtir því frá sér og hikar)
    efRefreshUi();
    return ANIM.tween(420, t => { a.t = 1 - 0.5 * t; efs.dirty = true; }, { ease: 'inout' })
      .then(() => ANIM.wait(500))
      .then(() => ANIM.tween(380, t => { a.t = 0.5 + 0.5 * t; efs.dirty = true; }, { ease: 'out' }));
  },

  afterPattern() { efkNext(); },

  apply: efkApply,

  cheatBest() {
    const ef = S.ef;
    efClearFlow();
    if (!ef.pattern) ef.pattern = S.trust >= 80 ? 'ekkert' : 'stoppad';
    efkCourage().forEach(c => { c.state = 'open'; c.up = true; });
    ef.cards[4].grey = true;
    efFinish(3);
  }
};
