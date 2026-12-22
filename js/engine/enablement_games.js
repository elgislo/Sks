// ============================================================================
// NÝI EFLINGARTÍMINN — LEIKIRNIR (js/engine/enablement_games.js)
// Hver leikur skráir sig í EF_GAMES[leið] (sjá efst í enablement.js).
// Spilin sjálf eru í S.ef.cards (með aukareitum) og leikstaðan í S.ef.<leið>,
// allt venjulegir JSON-hlutir (saga/undo). Hreyfingar eru aðeins útlit:
// staðan í S breytist alltaf strax, svo efRender() geti byggt allt upp aftur.
//
// SKREF 3: Samstarf — „Skiptimarkaðurinn“ (mechanic_plan.md 1.9)
//   - 3 óskir (S.ef.cards[0..2], röð 'far') byggðar á spilaborði dagsins.
//   - 1–3 áhyggjuspil (S.ef.cards[3..], röð 'near'): hátt álag, hindrun, veikasta MOHOST-svið.
//   - 3 umferðir, ein ósk í hverri. Hvert nálgunarspil kostar umferðina.
//     Leggja til á óskina = samþykkja; á áhyggjuspil = lækka um þrep (heilaga óskin neitar
//     að fara neðar en hún var lögð fram).
//     Spyrja, Hlusta og Fullyrða gefa upplýsingar; óskin stendur þá óbreytt.
//   - Svo velur spilarinn 2 óskir í samninginn og skrifar undir.
//   - Árangur: 1 + heilaga óskin með + raunhæfur samningur + Fullyrða hitti (mest 3).
// ============================================================================

const EF_TIERS = ['gentle', 'balanced', 'ambitious'];
const EF_COLLAB_HEAVY = 80;       // álag dagsins ≥ þessu: metnaðarfullt þrep er ekki raunhæft
const EF_CONTRACT_LIMIT = 85;     // samningsmiðinn er virtur ef álagið fer aldrei yfir þetta
const EF_COLLAB_LOAD_CUT = 6;     // 2 stig: lægra upphafsálag á morgun (%)
const EF_FULLYRDA_COST = 5;       // Traust sem tapast þegar Fullyrða er rangt
const EF_TIER_BAND = { gentle: '#7ec8a0', balanced: '#ecc26c', ambitious: '#e0884f' };

// ---------------------------------------------------------------------------
// Samstarf: hjálparföll
// ---------------------------------------------------------------------------
function efcFill(s, vars) {
  let t = String(s || '');
  Object.entries(vars || {}).forEach(([k, v]) => { t = t.split(`{${k}}`).join(v); });
  return t;
}

function efcUi() { return EF_TEXT.samstarfUi; }
function efcWishes() { return S.ef.cards.filter(c => c.role === 'wish'); }
function efcSacredIdx() { return S.ef.cards.findIndex(c => c.role === 'wish' && c.sacred); }
function efcCur() { const col = S.ef.collab; return (col && col.phase === 'umferd') ? S.ef.cards[col.round] : null; }

// Persónutexti fyrir ósk (samstarf[goalId] eða samstarf[cardId]), annars almennur
function efcWishText(kind, w) {
  const ct = efClientText(), own = (ct.samstarf && w && (ct.samstarf[w.goalId] || ct.samstarf[w.cardId])) || {};
  return efcFill(own[kind] || EF_TEXT.samstarf[kind], { osk: w ? w.name : '' });
}
function efcReact(kind) {
  const ct = efClientText();
  return efLine((ct.vidbrogd && ct.vidbrogd[kind]) || EF_TEXT.vidbrogd[kind]);
}

function efcTierName(w, tier = w.tier) {
  const gDef = w.goalId ? getGoalDef(w.goalId) : null;
  return (gDef && gDef.tiers && gDef.tiers[tier] && gDef.tiers[tier].name) || efcUi().threp[tier].nafn;
}

// ---------------------------------------------------------------------------
// Samstarf: óskirnar byggjast á spilaborði dagsins (ákvörðun notanda 2026-12-20)
// ---------------------------------------------------------------------------
function efcMakeWish(cardId, why, extra = {}) {
  const def = CARDS[cardId] || {};
  const goalId = def.isCopmGoal ? def.goalId : null;
  const gDef = goalId ? getGoalDef(goalId) : null;
  const tier = why === 'alag' || why === 'flaedi' ? 'ambitious' : why === 'mismatch' ? 'gentle' : 'balanced';
  return {
    role: 'wish', key: 'collab', row: 'far', up: false, side: false, grey: false,
    cardId, goalId,
    name: (gDef && gDef.title) || def.name || cardId,
    art: (gDef && gDef.art) || def.art || null,
    why, whyLoad: extra.load || 0,
    tier, tier0: tier,
    sacred: false, known: false, falid: false,
    state: 'open',              // 'open' | 'accepted' | 'lowered' | 'stood' (stóð óbreytt) | 'refused'
    pick: false
  };
}

function efcBuildWishes() {
  const sum = S.lastDaySummary || {};
  const plays = sum.plays || [];
  const agg = {};
  plays.forEach(p => {
    if (!p || !p.id || !CARDS[p.id] || CARDS[p.id].type === 'curse') return;
    const a = agg[p.id] || (agg[p.id] = { id: p.id, n: 0, flow: 0, mismatch: 0, load: 0 });
    a.n++; if (p.inFlow) a.flow++; if (p.mismatch) a.mismatch++;
    a.load = Math.max(a.load, p.load || 0);
  });
  const list = [];
  const has = id => list.some(w => w.cardId === id);
  const add = (id, why, extra) => { if (list.length < 3 && id && CARDS[id] && !has(id)) list.push(efcMakeWish(id, why, extra)); };
  const playedWhy = a => a.mismatch && !a.flow ? 'mismatch' : a.flow ? 'flaedi' : 'spilad';

  // 1. Spilið sem olli mestu álagi: hann vill halda áfram með það
  const peak = sum.peakStrainEvent;
  if (peak && peak.id && agg[peak.id]) add(peak.id, 'alag', { load: peak.strainAfter });
  // 2. Fyrsta COPM-markmiðið (spilað eða ekki)
  const goals = (S.copmActiveGoals || []).map(g => `goal_${g.id}`).filter(id => CARDS[id]);
  if (goals[0]) add(goals[0], agg[goals[0]] ? playedWhy(agg[goals[0]]) : 'ospilad');
  // 3. Spil sem gengu best (flæði fyrst, svo oftast spiluð)
  Object.values(agg).sort((a, b) => (b.flow - a.flow) || (b.n - a.n) || (b.load - a.load))
    .forEach(a => add(a.id, playedWhy(a)));
  // 4. Önnur markmið, svo varaleið: stokkurinn
  goals.forEach(id => add(id, agg[id] ? playedWhy(agg[id]) : 'ospilad'));
  (S.deck || []).filter(d => CARDS[d.id] && CARDS[d.id].type !== 'curse').forEach(d => add(d.id, 'annad'));
  while (list.length < 3) list.push(efcMakeWish('__', 'annad'));   // ætti aldrei að gerast

  // Heilaga óskin: merkt í persónutextanum, annars fyrsta COPM-óskin, annars sú fyrsta.
  // Hún er í mesta lagi Passlegt skref (hann gefur hana ekki eftir, svo hún verður að vera raunhæf).
  const own = efClientText().samstarf || {};
  let si = list.findIndex(w => (own[w.goalId] || own[w.cardId] || {}).heilagt === true);
  if (si < 0) si = list.findIndex(w => w.goalId);
  if (si < 0) si = 0;
  list[si].sacred = true;
  if (list[si].tier === 'ambitious') { list[si].tier = 'balanced'; list[si].tier0 = 'balanced'; }
  return list;
}

function efcBuildConcerns() {
  const sum = S.lastDaySummary || {}, ui = efcUi();
  const out = [];
  const mk = (cid, title, tag, line, art) => ({
    role: 'concern', key: 'concern', row: 'near', up: true, side: false, grey: false,
    cid, title, tag, line, art: art || null, label: 'ÁHYGGJUR', used: false,
    band: '#e05252', paper: '#e9dfd0'
  });
  const maxLoad = Math.round(sum.maxLoadToday || 0);
  if (maxLoad >= EF_COLLAB_HEAVY) out.push(mk('alag', ui.ahyggjur.alag.title, `${maxLoad}%`, efcFill(ui.ahyggjur.alag.line, { alag: maxLoad })));
  const curse = (sum.curseSeenToday && (S.deck || []).find(d => d.uid === sum.curseSeenToday.uid))
    || (S.deck || []).find(d => CARDS[d.id] && CARDS[d.id].type === 'curse');
  if (curse) out.push(mk('hindrun', CARDS[curse.id].name, 'HINDRUN', ui.ahyggjur.hindrun.line, CARDS[curse.id].art || 'curse'));
  const k = [...MOHOST_KEYS].sort((a, b) => (S.mohost[a] ?? 34) - (S.mohost[b] ?? 34))[0];
  if (k) {
    const v = Math.round(S.mohost[k] ?? 34), code = riaf(v);
    out.push(mk('moho', DOM_META[k].short, `MOHOST ${code}`, efcFill(ui.ahyggjur.moho.line, { svid: DOM_META[k].short, kodi: code })));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Samstarf: útlit spilanna reiknað úr stöðunni (kallað í efRefreshUi)
// ---------------------------------------------------------------------------
function efcDress() {
  const col = S.ef.collab, ui = efcUi();
  if (!col) return;
  const sign = col.phase === 'samningur';
  S.ef.cards.forEach((c, i) => {
    if (c.role === 'wish') {
      // Þegar ekkert er á hreyfingu: núverandi ósk liggur upp (nema hann hafi falið hana), og allar í samningnum
      if (!efBusy && ((sign) || (i === col.round && !c.falid))) c.up = true;
      if (sign) c.falid = false;
      const why = efcFill(ui.astaeda[c.why] || ui.astaeda.annad, { alag: c.whyLoad });
      c.title = c.name;
      c.tag = ui.threp[c.tier].stutt;
      c.bandText = c.tag;          // á þröngu spili sést þrepið á borðanum (heitið sést þegar því er lyft)
      c.band = EF_TIER_BAND[c.tier];
      c.clock = `ÓSK ${i + 1}`;
      c.label = 'ÓSK';
      c.line = `${efcTierName(c)}. ${why}`;
      c.stake = (c.sacred && c.known) ? ui.heilog : '';
      c.marks = [];
      if (c.sacred && c.known) c.marks.push('heart');
      if (c.state === 'accepted') c.marks.push('check');
      else if (c.state === 'lowered') c.marks.push('down');
      c.cur = !sign && i === col.round;
    } else if (c.role === 'concern') {
      c.grey = !!c.used;
    }
  });
}

// ---------------------------------------------------------------------------
// Samstarf: umferðir
// ---------------------------------------------------------------------------
function efcSwap(a, b) {
  const cs = S.ef.cards;
  [cs[a], cs[b]] = [cs[b], cs[a]];
  [efs.cards[a], efs.cards[b]] = [efs.cards[b], efs.cards[a]];
  efs.dirty = true;
}

// Bump á spili (stutt lyfting) — aðeins útlit
function efcBump(i, h = 6) {
  const a = efs.cards[i];
  if (!a) return Promise.resolve();
  return ANIM.tween(300, t => { a.lift = Math.round(Math.sin(Math.PI * t) * h); efs.dirty = true; }, { ease: 'linear' })
    .then(() => { a.lift = 0; efs.dirty = true; });
}

// Umferð lokið: næsta ósk kemur upp, eða samningurinn hefst eftir þá þriðju
function efcEndRound(wait = 900) {
  const col = S.ef.collab;
  const cur = S.ef.cards[col.round];
  if (cur && cur.state === 'open') cur.state = 'stood';
  col.round++;
  efBusy = true;
  efRefreshUi();
  efLater(wait, () => {
    if (!efIsActive() || S.ef.collab !== col) return;
    if (col.round < 3) {
      const nx = S.ef.cards[col.round];
      S.ef.say = efcWishText('osk', nx);
      S.ef.mood = 'thinking';
      efRefreshUi();
      (nx.up ? efcBump(col.round, 5) : efFlipAnim(col.round, true)).then(() => {
        if (!efIsActive() || S.ef.collab !== col) return;
        efBusy = false;
        efRefreshUi();
        if (typeof pushHistory === 'function') pushHistory();
        efMaybePattern(500);
      });
      return;
    }
    col.phase = 'samningur';
    S.ef.say = efLine(efClientText().samstarfUndirskrift || EF_TEXT.samstarf.undirskrift);
    S.ef.mood = 'interested';
    const flips = S.ef.cards.map((c, i) => (c.role === 'wish' && !c.up) ? efFlipAnim(i, true) : null).filter(Boolean);
    S.ef.cards.forEach(c => { if (c.role === 'wish') c.falid = false; });
    efRefreshUi();
    Promise.all(flips).then(() => {
      if (!efIsActive() || S.ef.collab !== col) return;
      efBusy = false;
      efRefreshUi();
      if (typeof pushHistory === 'function') pushHistory();
    });
  });
}

function efcPlay(id, i) {
  const ef = S.ef, col = ef.collab, r = col.round, cur = ef.cards[r];
  if (!cur || col.phase !== 'umferd') { efRefreshUi(); return; }
  const si = efcSacredIdx();
  if (id === 'spyrja') {
    // Hann segir hvaða ósk er heilög. Ef hann faldi óskina snýst hún líka upp.
    const sw = ef.cards[si];
    sw.known = true;
    ef.say = efcWishText('heilagtLina', sw);
    ef.mood = 'thinking';
    const p = (!cur.up) ? efFlipAnim(r, true) : efcBump(si, 6);
    cur.falid = false;
    efBusy = true;
    efRefreshUi();
    p.then(() => { if (efIsActive()) efcEndRound(); });
    return;
  }
  if (id === 'hlusta') {
    // Hann sýnir sína raunverulegu ósk: heilaga óskin kemur fram núna (ef hún er ekki liðin)
    efBusy = true;
    let p;
    if (si > r) {
      efcSwap(si, r);
      const now = ef.cards[r], back = ef.cards[si];
      back.up = false; back.falid = false;
      now.falid = false;
      p = now.up ? efcBump(r, 8) : efFlipAnim(r, true);
    } else {
      cur.falid = false;
      p = cur.up ? efcBump(si, 8) : efFlipAnim(r, true);
    }
    const sw = ef.cards[efcSacredIdx()];
    sw.known = true;
    ef.say = efcWishText('raunveruleg', sw);
    ef.mood = 'interested';
    efFigHop(5);
    efRefreshUi();
    p.then(() => { if (efIsActive()) efcEndRound(); });
    return;
  }
  if (id === 'fullyrda') {
    // Gisk á heilögu óskina án þess að spyrja
    const t = ef.cards[i];
    efBusy = true;
    if (t && t.sacred) {
      t.known = true;
      col.bonus = 1;
      ef.say = efcReact('fullyrdaRett');
      ef.mood = 'interested';
      efFigHop(6);
      if (typeof SFX !== 'undefined' && SFX.star) SFX.star(2);
    } else {
      S.trust = Math.max(0, (S.trust || 0) - EF_FULLYRDA_COST);
      ef.say = efcReact('fullyrdaRangt');
      ef.mood = 'gruff';
      efFigShake();
      ANIM.tween(320, k => { efs.cupDy = Math.round(Math.sin(k * Math.PI * 6) * 2 * (1 - k)); efs.dirty = true; }, { ease: 'linear' })
        .then(() => { efs.cupDy = 0; efs.dirty = true; });
      if (typeof SFX !== 'undefined' && SFX.crash) SFX.crash();
    }
    efRefreshUi();
    efcBump(i, 6).then(() => { if (efIsActive()) efcEndRound(); });
    return;
  }
  // Leggja til
  const t = ef.cards[i];
  if (!t) { efRefreshUi(); return; }
  if (t.role === 'wish') {
    cur.state = 'accepted';
    const gDef = cur.goalId ? getGoalDef(cur.goalId) : null;
    ef.say = (gDef && gDef.reactAccept && gDef.reactAccept[cur.tier]) || EF_TEXT.samstarf.samthykkt;
    ef.mood = 'interested';
    efBusy = true;
    efRefreshUi();
    if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
    efcBump(r, 7).then(() => { if (efIsActive()) efcEndRound(); });
    return;
  }
  // Áhyggjuspil á óskina. Heilaga óskin fer ekki neðar en hann lagði hana fram
  // (en ef hann greip hana og hækkaði sjálfur, má lækka hana aftur).
  if (cur.sacred && EF_TIERS.indexOf(cur.tier) <= EF_TIERS.indexOf(cur.tier0)) {
    cur.known = true;
    cur.state = 'refused';
    ef.say = efcWishText('heilagtLina', cur);
    ef.mood = 'gruff';
    efBusy = true;
    efFigShake();
    efRefreshUi();
    efcBump(i, 4).then(() => { if (efIsActive()) efcEndRound(); });
    return;
  }
  const k = EF_TIERS.indexOf(cur.tier);
  if (k <= 0) { efRefreshUi(); efSetHint(efHintText('samstarfVarlegt'), true); return; }
  cur.tier = EF_TIERS[k - 1];
  cur.state = 'lowered';
  t.used = true;
  const ownV = efClientText().vidbrogd;
  ef.say = (ownV && ownV.leggjaTil) ? efLine(ownV.leggjaTil) : EF_TEXT.samstarf.laekkad;
  ef.mood = 'thinking';
  efBusy = true;
  efRefreshUi();
  // Áhyggjuspilið rennur að óskinni og til baka, óskin hoppar niður
  const a = efs.cards[i];
  ANIM.tween(260, k2 => { a.lift = Math.round(Math.sin(Math.PI * k2) * 10); efs.dirty = true; }, { ease: 'linear' })
    .then(() => { a.lift = 0; return efcBump(r, -4); })
    .then(() => { if (efIsActive()) efcEndRound(); });
}

// ---------------------------------------------------------------------------
// Samstarf: samningurinn
// ---------------------------------------------------------------------------
function efcPicks() { return S.ef.cards.filter(c => c.role === 'wish' && c.pick); }

function efcScore() {
  const col = S.ef.collab, picks = efcPicks();
  const heavy = ((S.lastDaySummary || {}).maxLoadToday || 0) >= EF_COLLAB_HEAVY;
  const sacredIn = picks.some(w => w.sacred);
  const realistic = !heavy || !picks.some(w => w.tier === 'ambitious');
  const bonus = col.bonus ? 1 : 0;
  return { sacredIn, realistic, bonus, score: Math.min(3, 1 + (sacredIn ? 1 : 0) + (realistic ? 1 : 0) + bonus) };
}

function efcSign() {
  const col = S.ef.collab;
  const picks = efcPicks();
  if (col.phase !== 'samningur' || picks.length !== 2) return;
  const sc = efcScore();
  const goalPick = picks.find(w => w.goalId && getGoalState(w.goalId));
  const g0 = (S.copmActiveGoals || [])[0];
  col.contract = {
    terms: picks.map(w => ({ name: w.name, tier: w.tier, tierName: efcTierName(w), sacred: !!w.sacred })),
    limit: EF_CONTRACT_LIMIT,
    goalId: goalPick ? goalPick.goalId : (g0 ? g0.id : null),
    day: S.day + 1
  };
  col.parts = sc;
  if (typeof SFX !== 'undefined' && SFX.stamp) SFX.stamp(); else if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  efFinish(sc.score);
}

// Gömlu áhrifin eru komin (executeAutoCollaborate); hér bætist samningurinn við
function efcApplyExtra(lvl) {
  const col = S.ef.collab, ui = efcUi();
  if (!col || !col.contract || !S.wsResult) return;
  const terms = col.contract.terms.map(t => `${t.name} (${ui.threp[t.tier].nafn})`).join(' + ');
  const p = col.parts || {};
  const parts = [
    p.sacredIn ? `✓ ${ui.virt}` : `✗ ${ui.ekkiVirt}`,
    p.realistic ? `✓ ${ui.raunhaef}` : `✗ ${ui.oraunhaef}`
  ];
  if (p.bonus) parts.push(`✓ ${ui.rett}`);
  S.wsResult.title = `${ui.samningurHeiti}: ${terms}`;
  let extra = ` ${parts.join(' · ')}.`;
  if (lvl >= 3) {
    if (!S.enablementNextDay) S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
    S.enablementNextDay.contract = JSON.parse(JSON.stringify(col.contract));
    extra += ` ${ui.midi}`;
  }
  S.wsResult.changeDesc = `${S.wsResult.changeDesc || ''}${extra}`;
}

// Kallað úr buildDaySummary (cards_core.js) í lok dagsins sem samningurinn gilti
function efContractQuote(honored) {
  const ct = efClientText(), own = ct.samningur || {};
  return honored ? (own.virtur || EF_TEXT.samningur.virtur) : (own.brotinn || EF_TEXT.samningur.brotinn);
}

// ---------------------------------------------------------------------------
// Samstarf: skráning í EF_GAMES
// ---------------------------------------------------------------------------
EF_GAMES.collab = {
  start() {
    const ef = S.ef;
    const wishes = efcBuildWishes();
    wishes[0].up = true;
    ef.cards = wishes.concat(efcBuildConcerns());
    ef.pathIdx = 0;
    ef.collab = { phase: 'umferd', round: 0, bonus: 0, contract: null, parts: null };
    ef.say = efcWishText('osk', wishes[0]);
    ef.mood = 'thinking';
  },

  dress: efcDress,

  needsTarget(id) { return id === 'leggja' || id === 'fullyrda'; },

  isTarget(id, i) {
    const col = S.ef.collab, c = S.ef.cards[i];
    if (!col || col.phase !== 'umferd' || !c) return false;
    if (id === 'leggja') {
      if (c.role === 'wish') return i === col.round && c.up && !c.falid;
      return c.role === 'concern' && !c.used && !!efcCur() && efcCur().up && !efcCur().falid;
    }
    if (id === 'fullyrda') return c.role === 'wish' && !efcWishes().some(w => w.sacred && w.known);
    return false;
  },

  handState(id) {
    const col = S.ef.collab;
    if (!col) return null;
    if (col.phase === 'samningur') return { ok: false, why: efHintText('samstarfHond') };
    const cur = efcCur();
    if (id === 'leggja' && cur && (!cur.up || cur.falid)) return { ok: false, why: efHintText('samstarfFalinLeggja') };
    if (id === 'fullyrda' && efcWishes().some(w => w.sacred && w.known)) return { ok: false, why: efHintText('notad') };
    return null;
  },

  play: efcPlay,

  onCard(i) {
    const col = S.ef.collab, c = S.ef.cards[i];
    if (!col || col.phase !== 'samningur' || !c || c.role !== 'wish' || efBusy) return false;
    if (!c.pick && efcPicks().length >= 2) { efSetHint(efHintText('samstarfMest2'), true); return true; }
    c.pick = !c.pick;
    if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
    efRefreshUi();
    efcBump(i, c.pick ? 5 : 2);
    return true;
  },

  actions() {
    const col = S.ef.collab;
    if (!col || col.phase !== 'samningur') return [];
    const n = efcPicks().length;
    return [{ id: 'sign', label: `✍ SKRIFA UNDIR (${n}/2)`, off: n !== 2 }];
  },

  action(id) { if (id === 'sign') efcSign(); },

  applyExtra: efcApplyExtra,

  hint() {
    const ef = S.ef, col = ef.collab;
    if (!col) return '';
    if (col.phase === 'samningur') return efHintText('samstarfVelja', { n: efcPicks().length });
    const m = { spyrja: 'samstarfSpyrja', hlusta: 'samstarfHlusta', leggja: 'samstarfLeggja', fullyrda: 'samstarfFullyrda' };
    if (ef.sel) return efHintText(m[ef.sel]);
    const cur = efcCur();
    return efHintText(cur && (cur.falid || !cur.up) ? 'samstarfFalin' : 'samstarfUmferd', { n: col.round + 1 });
  },

  // Mynstrið kemur þegar önnur óskin er lögð fram (1.9)
  patternReady() {
    const col = S.ef.collab;
    return !!col && col.phase === 'umferd' && col.round >= 1;
  },

  onPattern(tegund) {
    const ef = S.ef, col = ef.collab, r = col.round, cur = ef.cards[r];
    if (!cur) return Promise.resolve();
    if (tegund === 'gripur') {
      // Hann leggur fram metnaðarfyllstu útgáfuna sjálfur
      cur.tier = 'ambitious';
      cur.state = 'open';
      efFigHop(7);
      efRefreshUi();
      return efcBump(r, 10).then(() => ANIM.shake(document.getElementById('ef-scene'), 1));
    }
    if (tegund === 'felur') {
      // Hann snýr óskinni aftur á hvolf: „Þetta er ekkert mál“
      cur.falid = true;
      return ANIM.wait(250).then(() => efFlipAnim(r, false));
    }
    // vikur: hún tekur sína ósk af borðinu og setur aðra framar
    if (r + 1 >= 3) return Promise.resolve();
    return efFlipAnim(r, false).then(() => {
      efcSwap(r, r + 1);
      ef.cards[r + 1].up = false;
      return efFlipAnim(r, true);
    });
  },

  cheatBest() {
    const ef = S.ef, col = ef.collab;
    efClearFlow();
    if (!ef.pattern) ef.pattern = S.trust >= 80 ? 'ekkert' : 'stoppad';
    const heavy = ((S.lastDaySummary || {}).maxLoadToday || 0) >= EF_COLLAB_HEAVY;
    const ws = efcWishes();
    ws.forEach(w => { w.up = true; w.falid = false; w.pick = false; });
    const sw = ws.find(w => w.sacred);
    sw.known = true;
    const others = ws.filter(w => !w.sacred).sort((a, b) => (a.tier === 'ambitious') - (b.tier === 'ambitious'));
    const other = others[0];
    if (heavy && other.tier === 'ambitious') { other.tier = 'balanced'; other.state = 'lowered'; }
    sw.pick = true; other.pick = true;
    col.round = 3;
    col.phase = 'samningur';
    efcSign();
  }
};
