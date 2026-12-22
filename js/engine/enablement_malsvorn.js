// ============================================================================
// NÝI EFLINGARTÍMINN — MÁLSVÖRN: „ÆFINGIN“ (js/engine/enablement_malsvorn.js)
// mechanic_plan.md 1.10. Skráir sig í EF_GAMES.advocate (sjá efst í enablement.js).
//
// Málsvörn hér = að kenna og leiðbeina. Farið er yfir fyrra símtal (t.d. Gylfa á
// Degi 2) og skjólstæðingurinn undirbýr samtal sem hann á SJÁLFUR eftir að eiga.
// Þriðji aðilinn er aldrei við borðið og iðjuþjálfinn hefur ekki samband við hann.
//
// Gögnin eru í persónutextanum: aefing[advId] = [ { simtal, fyrir, skilyrdi?, setningar } ].
//   simtal = senan sem farið er yfir, fyrir = senan þar sem talpunktarnir heyrast.
//   Málsvörnin býðst aðeins á milli þeirra (og ef skilyrdi passar við S). Valkostir
//   án æfingar (t.d. markdagur 7) bjóðast ekki í eflingartímanum (ákvörðun notanda).
//
// Staðan er í S.ef.adv og spilin í S.ef.cards (venjulegir JSON-hlutir):
//   [0..2] línur talpunktaspjaldsins (röð 'far') · [3] erfiða setningin (röð 'near')
//   - 3 umferðir. Spyrja: hann skrifar línuna í eigin orðum (góð ef Traust ≥ 80% eða
//     ef Hlusta hefur róað hann, annars gölluð á hans hátt). Leggja til (á setninguna):
//     fyrirmynd, góð en í þínum orðum. Hlusta: róar kvíðann (línan stendur auð en
//     Spyrja gefur gott svar það sem eftir er kvöldsins). Fullyrða: góð lína + auka
//     stig ef Traust ≥ 80%, annars gölluð og Traust lækkar.
//   - Árangur: góðar línur í hans orðum 0–1 = 1, 2 = 2, 3 = 3 (+1 ef Fullyrða hitti).
//   - Mynstrið kemur í annarri umferð.
// ============================================================================

const EF_ADV_STRONG = 80;   // Spyrja og Fullyrða gefa gott svar frá þessu Trausti
const EF_ADV_COMM = 2;      // 2 stig: aukalega +2 Samskipti

function efmUi() { return EF_TEXT.malsvornUi; }

// Dagurinn sem sena birtist á (getFollowUpDayMap persónunnar), eða null
function efmSceneDay(scene) {
  const map = (typeof ACTIVE_CLIENT.getFollowUpDayMap === 'function')
    ? ACTIVE_CLIENT.getFollowUpDayMap(S) : (ACTIVE_CLIENT.followUpDayMap || {});
  const d = Object.keys(map).find(k => map[k] === scene);
  return d ? +d : null;
}

// Æfingin sem á við í kvöld: símtalið er búið og samtalið sem hún undirbýr er eftir
function efmPrep(advId) {
  const list = (efClientText().aefing || {})[advId];
  if (!Array.isArray(list)) return null;
  return list.find(p => {
    const a = efmSceneDay(p.simtal), b = efmSceneDay(p.fyrir);
    if (a == null || b == null || S.day < a || S.day >= b) return false;
    return Object.entries(p.skilyrdi || {}).every(([k, v]) => S[k] === v);
  }) || null;
}

// Kallað úr pickBestUsableAdvocacy (workshop.js): býðst Málsvörnin í kvöld?
function efmAdvReady(adv) { return !!(adv && efmPrep(adv.id)); }

// Talpunktar sem eiga að heyrast í senunni (3 stig). Kallað úr data.js persónanna.
function efTalpunktar(scene) {
  const t = (S && S.efTalpunktar) || {};
  return Object.values(t).filter(x => x && x.fyrir === scene).flatMap(x => x.linur || []);
}

function efmText(kind) {
  const own = (efClientText().malsvorn || {})[kind];
  return efLine(own || EF_TEXT.malsvorn[kind]);
}

function efmSentence(r) { const a = S.ef.adv; return (a && a.setningar[r]) || {}; }
function efmLines() { return S.ef.cards.filter(c => c.role === 'line'); }
function efmGoodOwn() { return efmLines().filter(c => c.state === 'own').length; }

function efmLineCard(n) {
  const ui = efmUi();
  return {
    role: 'line', key: 'tal', row: 'far', up: true, side: false, grey: false,
    state: 'empty', texti: '', art: null, band: '#cfc3a7',
    title: ui.aud, tag: efcFill(ui.lina, { n }), bandText: ui.aud, label: efcFill(ui.lina, { n }), line: ui.audLina, clock: ''
  };
}

function efmKvidiCard(text) {
  const ui = efmUi();
  return {
    role: 'kvidi', key: 'kvidi', row: 'near', up: true, side: false, grey: false,
    texti: text, art: null, band: '#e05252', paper: '#e9dfd0',
    title: text, tag: ui.kvidi, bandText: ui.kvidi, label: ui.kvidiLabel, line: text, clock: ui.falin
  };
}

function efmSetRound(r) {
  const ef = S.ef, s = efmSentence(r);
  ef.cards[3] = efmKvidiCard(s.kvidi || '');
  ef.say = s.kvidi || '';
  ef.mood = 'anxious';
}

// ---------------------------------------------------------------------------
// Útlit spilanna reiknað úr stöðunni (kallað í efRefreshUi)
// ---------------------------------------------------------------------------
const EFM_BAND = { empty: '#cfc3a7', own: '#7ec8a0', model: '#5eead4', flawed: '#ecc26c' };
function efmDress() {
  const ui = efmUi();
  S.ef.cards.forEach(c => {
    if (c.role !== 'line') return;
    const lbl = { empty: ui.aud, own: ui.hans, model: ui.thin, flawed: ui.gallad }[c.state] || ui.aud;
    c.band = EFM_BAND[c.state] || EFM_BAND.empty;
    c.bandText = lbl;
    c.title = c.state === 'empty' ? ui.aud : c.texti;
    c.line = c.state === 'empty' ? ui.audLina : `${c.texti} (${lbl})`;
    c.marks = c.state === 'own' ? ['check'] : [];
  });
}

// ---------------------------------------------------------------------------
// Umferðir
// ---------------------------------------------------------------------------
// Línan skrifuð á talpunktaspjaldið. state: 'own' | 'model' | 'flawed'
function efmWrite(k, state) {
  const c = S.ef.cards[k], s = efmSentence(k);
  if (!c) return Promise.resolve();
  c.state = state;
  c.texti = state === 'own' ? (s.eiginGott || '') : state === 'model' ? (s.fyrirmynd || '') : (s.eiginGallad || '');
  return efcBump(k, state === 'flawed' ? 3 : 7);
}

function efmPlay(id, i) {
  const ef = S.ef, a = ef.adv;
  if (!a || a.round >= 3) { efRefreshUi(); return; }
  const r = a.round;
  // Saga/undo eftir að gamla mynstrið skrifaði línu umferðarinnar: umferðin er þegar búin
  if (ef.cards[r] && ef.cards[r].state !== 'empty') { efmEndRound(); return; }
  efBusy = true;
  // Setning á hvolfi (gamla mynstrið hjá Jónasi): Spyrja og Hlusta snúa henni aftur
  const flip = () => (ef.cards[3] && !ef.cards[3].up ? efFlipAnim(3, true) : Promise.resolve());
  if (id === 'hlusta') {
    // Hann fær að tjá kvíðann; línan stendur auð en hann er rólegri það sem eftir er
    a.calm = true;
    ef.say = efmText('hlusta');
    ef.mood = 'interested';
    efFigHop(5);
    efRefreshUi();
    flip().then(() => efcBump(3, 5)).then(() => { if (efIsActive()) efmEndRound(); });
    return;
  }
  if (id === 'spyrja') {
    // „Hvað myndir þú vilja segja?“
    const good = S.trust >= EF_ADV_STRONG || a.calm;
    ef.mood = good ? 'interested' : 'thinking';
    flip().then(() => {
      if (!efIsActive()) return;
      efmWrite(r, good ? 'own' : 'flawed');
      ef.say = ef.cards[r].texti;
      efRefreshUi();
      return ANIM.wait(500);
    }).then(() => { if (efIsActive()) efmEndRound(); });
    return;
  }
  if (id === 'fullyrda') {
    // „Þú getur svarað þessu sjálfur.“
    const ok = S.trust >= EF_ADV_STRONG;
    if (ok) { a.bonus = 1; ef.mood = 'interested'; efFigHop(7); }
    else { efaTrustDrop(); ef.mood = 'gruff'; }
    efmWrite(r, ok ? 'own' : 'flawed').then(() => { if (efIsActive()) efmEndRound(); });
    ef.say = `${efcReact(ok ? 'fullyrdaRett' : 'fullyrdaRangt')} ${ef.cards[r].texti}`.trim();
    efRefreshUi();
    return;
  }
  // Leggja til á setninguna: þú gefur fyrirmynd að svari
  if (!ef.cards[i] || ef.cards[i].role !== 'kvidi' || !ef.cards[i].up) { efBusy = false; efRefreshUi(); return; }
  ef.mood = 'thinking';
  efmWrite(r, 'model').then(() => { if (efIsActive()) efmEndRound(); });
  ef.say = efmText('fyrirmynd');
  efRefreshUi();
}

function efmEndRound() {
  const a = S.ef.adv;
  a.round++;
  efBusy = true;
  efRefreshUi();
  efLater(700, () => { if (efIsActive() && S.ef.adv === a) efmNext(); });
}

// Næsta erfiða setning, eða lok eftir 3 umferðir
function efmNext() {
  if (!efIsActive() || S.ef.stage !== 'game') return;
  const ef = S.ef, a = ef.adv;
  if (a.round >= 3) {
    efBusy = true;
    efRefreshUi();
    efLater(500, () => { if (efIsActive() && S.ef.stage === 'game') efFinish(efmScore()); });
    return;
  }
  efmSetRound(a.round);
  const s = efs.cards[3] || (efs.cards[3] = { t: 1, flip: 1, lift: 0 });
  s.t = 0; delete s.view; s.flip = 1; s.lift = 0;
  efRefreshUi();
  ANIM.tween(380, t => { s.t = t; efs.dirty = true; }, { ease: 'out' }).then(() => {
    if (!efIsActive() || S.ef.adv !== a) return;
    efBusy = false;
    efRefreshUi();
    if (typeof pushHistory === 'function') pushHistory();
    efMaybePattern(350);   // mynstrið í annarri umferð
  });
}

function efmScore() {
  const n = efmGoodOwn(), a = S.ef.adv;
  const base = n >= 3 ? 3 : n === 2 ? 2 : 1;
  return Math.min(3, base + ((a && a.bonus) ? 1 : 0));
}

// ---------------------------------------------------------------------------
// Áhrif: gamla áhrifafallið (2 stig: +2 Samskipti þar) og talpunktarnir (3 stig)
// ---------------------------------------------------------------------------
function efmApply(lvl) {
  const a = S.ef.adv, ctx = buildWsPathContext();
  const adv = (ACTIVE_CLIENT.advocacyOpts || []).find(x => x.id === a.advId);
  if (!adv) { executeAutoCollaborate(ctx.nextCh, false, null, 1); return; }
  executeAutoAdvocacy(adv, ctx.nextCh, null, lvl);
  const ui = efmUi();
  if (lvl >= 3) {
    if (!S.efTalpunktar) S.efTalpunktar = {};
    const linur = efmLines().map((c, k) => (a.setningar[k] && (a.setningar[k].seinna || a.setningar[k].eiginGott)) || c.texti);
    S.efTalpunktar[a.advId] = { fyrir: a.fyrir, linur };
  }
  if (S.wsResult) {
    S.wsResult.clientQuote = efmText('lok');
    S.wsResult.changeDesc = `${S.wsResult.changeDesc || ''} ${efcFill(ui.fjoldi, { n: efmGoodOwn() })}${lvl >= 3 ? ` • ${ui.talpunktar}` : ''}.`;
  }
}

// ---------------------------------------------------------------------------
// Skráning í EF_GAMES
// ---------------------------------------------------------------------------
EF_GAMES.advocate = {
  start() {
    const ef = S.ef, c0 = ef.cards[0] || {};
    const prep = efmPrep(c0.advId) || {};
    const set = Array.isArray(prep.setningar) ? prep.setningar : [];
    ef.adv = {
      advId: c0.advId, fyrir: prep.fyrir || null, round: 0, calm: false, bonus: 0,
      setningar: [0, 1, 2].map(k => set.length ? set[k % set.length] : {})
    };
    ef.cards = [1, 2, 3].map(n => efmLineCard(n));
    ef.cards.length = 4;
    efmSetRound(0);
    ef.pathIdx = 0;
  },

  dress: efmDress,

  needsTarget(id) { return id === 'leggja'; },

  isTarget(id, i) {
    const a = S.ef.adv, c = S.ef.cards[i];
    if (!a || a.round >= 3 || !c) return false;
    return id === 'leggja' && c.role === 'kvidi' && c.up;
  },

  handState(id) {
    const a = S.ef.adv, k = S.ef.cards[3];
    if (!a) return null;
    if (id === 'leggja' && k && !k.up) return { ok: false, why: efHintText('malsvornFalin') };
    return null;
  },

  play: efmPlay,

  hint() {
    const ef = S.ef, a = ef.adv;
    if (!a) return '';
    const m = { spyrja: 'malsvornSpyrja', hlusta: 'malsvornHlusta', leggja: 'malsvornLeggja', fullyrda: 'malsvornFullyrda' };
    if (ef.sel) return efHintText(m[ef.sel]);
    if (ef.cards[3] && !ef.cards[3].up) return efHintText('malsvornFalinUmferd', { n: Math.min(3, a.round + 1) });
    return efHintText('malsvornUmferd', { n: Math.min(3, a.round + 1) });
  },

  // Mynstrið kemur í annarri umferð (1.10), þegar erfiða setningin er komin á borðið
  patternReady() {
    const a = S.ef.adv;
    return !!a && a.round === 1 && S.ef.cards[1] && S.ef.cards[1].state === 'empty';
  },

  onPattern(tegund) {
    const ef = S.ef, a = ef.adv;
    if (tegund === 'gripur') {
      // Hann svarar sjálfur á undan þér, of harkalega: línan er gölluð og umferðin búin
      a.grabbed = true;
      efFigHop(7);
      return ANIM.wait(200).then(() => efmWrite(1, 'flawed'))
        .then(() => ANIM.shake(document.getElementById('ef-scene'), 1));
    }
    if (tegund === 'felur') {
      // Hann gerir lítið úr setningunni og snýr henni á hvolf
      return ANIM.wait(250).then(() => efFlipAnim(3, false));
    }
    // vikur: hún biðst afsökunar á fyrstu línunni og skrifar hana upp á nýtt (gölluð)
    return ANIM.wait(250).then(() => efmWrite(0, 'flawed'));
  },

  afterPattern() {
    const a = S.ef.adv;
    if (a && a.grabbed && a.round === 1) { a.grabbed = false; efmEndRound(); return; }
    efBusy = false;
    efRefreshUi();
  },

  apply: efmApply,

  cheatBest() {
    const ef = S.ef, a = ef.adv;
    efClearFlow();
    if (!ef.pattern) ef.pattern = S.trust >= 80 ? 'ekkert' : 'stoppad';
    ef.cards[3].up = true;
    [0, 1, 2].forEach(k => {
      const c = ef.cards[k], s = efmSentence(k);
      c.state = 'own'; c.texti = s.eiginGott || '';
    });
    a.round = 3;
    efFinish(3);
  }
};
