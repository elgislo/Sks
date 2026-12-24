// ============================================================================
// NÝI EFLINGARTÍMINN — RAMMI KVÖLDSINS (js/engine/enablement.js)
// mechanic_plan.md 1.0 og 1.0b. Kvöldið er í fjórum aðgreindum hlutum svo
// spilarinn viti alltaf hvar hann er:
//   S.ef.stage: 'val' (vandamál dagsins) → 'titill' (titilspjald)
//               → 'game' (leikurinn) → 'done' (lok: árangur, á morgun, beið)
// Föst stika efst (#ef-bar), pixel-borðið (enablement_scene.js), leiðbeiningar-
// lína (#ef-hint, „Næst: …“), forsýn (#ef-note) og aðgerðir neðst (#ef-acts).
// Titilspjaldið og lokin eru í #ef-panel. Allt DOM er sett með textContent (regla 8).
//
// Leikirnir skrá sig í EF_LEIKIR[leið] (sjá neðar). Leið sem á engan leik enn sést á
// valskjánum en er grá og verður ekki valin (ákvörðun notanda, skref 6).
// Staðan býr í S.ef (venjulegur JSON-hlutur). Fasinn heitir áfram 'workshop';
// render() í dialogue.js sýnir #scr-ef þegar S.ef.active er satt.
// Tímastillar og hlustarar eru hreinsaðir í efClearFlow() og efStopTimers()
// (regla 11). Saga/undo: pushHistory() á föstum punktum; efRender() byggir allt
// upp aftur úr S.
// ============================================================================

// Merkið fyrir bráðabirgðatexta (mechanic_plan.md, kafli 2). Skipt í tvennt svo
// leitin í kafla 2 finni aðeins textann sjálfan, ekki þessa línu.
const EF_TODO = '[VANTAR' + ' TEXTA]';

// Gamla skráningin (skref 2–5). Gömlu leikirnir í enablement_games.js,
// enablement_hindrun.js og enablement_malsvorn.js skrá sig enn hér, en þeir eru ekki
// lengur í flæðinu. Nýju leikirnir koma í þeirra stað í skrefum 7–9 (EF_LEIKIR).
const EF_GAMES = {};

// Nýju leikirnir (1.0b) skrá sig hér:
//   EF_LEIKIR[leið] = {
//     titill() → { markmid, reglur: [..] }          titilspjaldið
//     start()                                         býr til stöðu leiksins í S.ef
//     cards() → [spil]                                spilin á borðinu (card.id, card.slot …)
//     bar() → { left, dots: { n, max }, goal, task }  fasta stikan
//     hint() → [feitletrað, texti]                    „Næst: …“
//     actions() → [{ id, label, sub, off, main, cls }] hnapparnir neðst (cls: aukaklasi, t.d. 'ef-hold')
//     action(id), onCard(i)                           inntak
//     note() → { kicker, text, cls } | null           forsýn (cls 'thu': talblaðra iðjuþjálfans)
//     score() → 1–3, apply(stig), result(stig) → { checks: [{ ok, text }], tomorrow: [..], say }
//     cheatBest()                                     SVINDL: besta útkoma
//   Valfrjálst fyrir rauntímaleiki (Fræða & þjálfa, Málsvörn):
//     stop()                                          stöðvar lykkjuna (efClearFlow, alltaf kallað)
//     mount()                                         heldur áfram eftir endurteikningu (efRender)
//     drawScene(ctx)                                  teiknar ofan á borðið (enablement_scene.js)
//     bubbleTop                                       talblaðran efst á sviðinu í síma (fyrir skýið/vogina)
//     cup: false                                      glasið (Traust) víkur í leiknum (Samstarf: vogin, Málsvörn: síminn)
//   }
const EF_LEIKIR = {};
const EF_PATHS = ['adapt', 'coach', 'collab', 'advocate'];
const EF_PATH_BAND = { adapt: '#7ec8e3', coach: '#e05252', collab: '#7ec8a0', advocate: '#c4b5fd' };

let efPendingDeal = false;   // gefa spilin með hreyfingu við næstu teikningu
let efHoverT = null;         // seinkun á lyftingu við yfirsvif (mús)
let efLiftIdx = null;        // hvaða spil er lyft ('t0' …) — ekki í S
let efLiftPinned = false;    // lyft með smelli (situr, með hnappi) eða aðeins yfirsvif
let efKeyBound = false;
let efBusy = false;          // hreyfing eða bið í gangi: inntak læst
let efTimers = [];           // setTimeout-auðkenni flæðisins

// ---------------------------------------------------------------------------
// Hjálparföll
// ---------------------------------------------------------------------------
function efLater(ms, fn) {
  const t = setTimeout(() => { efTimers = efTimers.filter(x => x !== t); fn(); }, ms);
  efTimers.push(t);
  return t;
}

// Stöðvar flæðið (biðtíma, hreyfingar) en ekki teiknilykkjuna.
function efClearFlow() {
  // Allir leikir stöðvaðir (ekki aðeins sá valdi): saga/undo getur skipt um leið í miðjum leik
  Object.values(EF_LEIKIR).forEach(g => { if (g && g.stop) g.stop(); });
  efTimers.forEach(t => clearTimeout(t));
  efTimers = [];
  efBusy = false;
  if (typeof ANIM !== 'undefined') ANIM.cancelAll();
  if (typeof efs !== 'undefined') {
    efs.fig = { dx: 0, dy: 0, rot: 0 };
    efs.cupDy = 0;
    Object.values(efs.anim || {}).forEach(a => { delete a.view; a.flip = 1; a.lift = 0; a.t = 1; });
  }
}

function efClientText() { return (ACTIVE_CLIENT && ACTIVE_CLIENT.enablement) || {}; }

// Ein lína úr streng eða lista (fer eftir degi svo sama kvöld gefi sömu línu)
function efLine(v) {
  if (Array.isArray(v)) return v.length ? v[(Math.max(1, S.day || 1) - 1) % v.length] : '';
  return v || '';
}

// Bráðabirgðamerkið tekið af stuttum heitum (það sést áfram í talblöðrum og lengri texta)
function efStrip(s) { return String(s || '').split(EF_TODO).join('').trim(); }

// Fornöfn persónunnar (enablement.fornofn): nf = hann/hún, thf = hann/hana, thgf = honum/henni,
// ef = hans/hennar
function efFornofn() {
  const f = efClientText().fornofn || {};
  return { hann: f.nf || 'hann', hannThf: f.thf || f.nf || 'hann', honum: f.thgf || 'honum', hans: f.ef || 'hans' };
}

// Fyllir inn {lykla}: {nafn}, {nafnThgf}, {nafnEf}, {hann}, {Hann}, {hannThf} (þolfall: hann/hana),
// {honum}, {hans} og það sem vars gefur
function efFill(s, vars = {}) {
  const f = efFornofn();
  const cap = t => t ? t.charAt(0).toLocaleUpperCase('is') + t.slice(1) : t;
  const inf = (ACTIVE_CLIENT && ACTIVE_CLIENT.inflections) || {};
  const nafn = ACTIVE_CLIENT ? ACTIVE_CLIENT.name : '';
  const all = Object.assign({ nafn, nafnThgf: inf.dat || nafn, nafnEf: inf.gen || nafn, hann: f.hann, Hann: cap(f.hann), hannThf: f.hannThf, honum: f.honum, hans: f.hans }, vars);
  return String(s || '').replace(/\{(\w+)\}/g, (m, k) => (k in all ? String(all[k]) : m));
}

// HTML úr gömlu áhrifaföllunum → hreinn texti (DOMParser keyrir engan kóða)
function efPlain(html) {
  try { return (new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent || '').trim(); }
  catch (e) { return String(html || '').replace(/<[^>]*>/g, ''); }
}

function efEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}

function efIsActive() { return !!(S && S.phase === 'workshop' && S.ef && S.ef.active); }

// Leikurinn sem var valinn (eða null)
function efLeikur() { return (S && S.ef && S.ef.path && EF_LEIKIR[S.ef.path]) || null; }

function efHasHover() {
  try { return !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch (e) { return false; }
}

// Talning bráðabirgðatexta fyrir SVINDL (mechanic_plan.md, kafli 2)
function efCountTodo() {
  const walk = v => typeof v === 'string' ? (v.includes(EF_TODO) ? 1 : 0)
    : (v && typeof v === 'object') ? Object.values(v).reduce((n, x) => n + walk(x), 0) : 0;
  const by = [];
  (typeof CLIENTS !== 'undefined' ? CLIENTS : []).forEach(c => by.push({ name: c.name, n: walk(c.enablement) }));
  by.push({ name: 'almennt', n: walk(typeof EF_TEXT !== 'undefined' ? EF_TEXT : null) });
  return { total: by.reduce((a, b) => a + b.n, 0), by };
}

// Pixel-tákn leiðar (efsGlyph) á litlum striga, stækkað með heiltölu í CSS
function efIcon(key, cls = 'ef-icon') {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16; c.className = cls;
  try { efsGlyph(c.getContext('2d'), key, 0, 0); } catch (e) {}
  return c;
}

// ---------------------------------------------------------------------------
// Vandamál dagsins (valskjárinn). Búin til úr degi persónunnar (1.0b, liður 1).
// ---------------------------------------------------------------------------
function efBuildProbs() {
  let slips = [];
  try { slips = buildIncidentSlipsForToday(); } catch (e) { slips = []; }
  const T = EF_TEXT.val, sum = S.lastDaySummary || {}, out = [];
  const a = slips.find(s => s.key === 'adapt');
  if (a) {
    const pk = sum.peakStrainEvent;
    const hot = !!(pk && pk.uid === a.targetUid && pk.strainAfter >= 50);
    const v = { spil: a.title, alag: hot ? pk.strainAfter : '' };
    out.push({ key: 'adapt', what: efFill(T.adapt.what, v), why: efFill(hot ? T.adapt.whyPeak : T.adapt.why, v),
      wait: efFill(T.adapt.wait, v), tag: a.tag, art: a.art || null, targetUid: a.targetUid });
  }
  const c = slips.find(s => s.key === 'coach');
  if (c) {
    const seen = sum.curseSeenToday;
    const inst = (S.deck || []).find(d => d.uid === c.targetUid);
    const n = (seen && inst && seen.id === inst.id) ? (seen.count || 0) : 0;
    const v = { hindrun: c.title, n };
    out.push({ key: 'coach', what: efFill(T.coach.what, v), why: efFill(n >= 2 ? T.coach.whySeenN : n === 1 ? T.coach.whySeen : T.coach.why, v),
      wait: efFill(T.coach.wait, v), tag: c.tag, art: c.art || null, targetUid: c.targetUid });
  }
  out.push({ key: 'collab', what: efFill(T.collab.what), why: efFill(T.collab.why), wait: efFill(T.collab.wait), tag: 'MORGUNDAGURINN', art: null });
  const adv = slips.find(s => s.key === 'advocate');
  if (adv) {
    const prep = typeof efmPrep === 'function' ? efmPrep(adv.advId) : null;
    out.push({ key: 'advocate', what: efFill((prep && prep.heiti) || T.advocate.what), why: efFill((prep && prep.lysing) || T.advocate.why),
      wait: efFill(T.advocate.wait), tag: 'SÍMTAL', art: null, advId: adv.advId });
  }
  out.forEach(p => { p.ready = !!EF_LEIKIR[p.key]; });
  return out;
}

function efProb(key) { return ((S.ef && S.ef.probs) || []).find(p => p.key === key) || null; }

function efProbCard(p, i) {
  return {
    id: 'p_' + p.key, key: p.key, up: true, side: false, grey: !p.ready, hot: S.ef.pointed === p.key,
    art: p.art, title: efStrip(p.what), tag: EF_TEXT.leidirStutt[p.key], bandText: EF_TEXT.leidirStutt[p.key],
    band: EF_PATH_BAND[p.key], clock: ''
  };
}

// ---------------------------------------------------------------------------
// Opna
// ---------------------------------------------------------------------------
function efOpen() {
  efStopTimers();
  S.phase = 'workshop';
  S.ef = {
    active: true,
    stage: 'val',
    path: null,          // 'adapt' | 'coach' | 'collab' | 'advocate'
    probs: efBuildProbs(),
    pointed: null,       // vandamálið sem skjólstæðingurinn benti á (spurningarhnappurinn)
    spyrjaNr: Math.floor(Math.random() * 3),   // hvaða spurning er á hnappnum í kvöld (EF_TEXT.val.spyrja)
    cards: [],
    score: 0,
    result: null,
    trustStart: S.trust,
    mood: 'thinking',
    say: efLine(EF_TEXT.upphitun.opnun)
  };
  efPendingDeal = true;
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  render();
}

// Kallað úr render() þegar nýi eflingartíminn er ekki á skjánum (regla 11).
function efStopTimers() {
  efClearFlow();
  if (efHoverT) { clearTimeout(efHoverT); efHoverT = null; }
  if (efKeyBound) { document.removeEventListener('keydown', efOnKey); efKeyBound = false; }
  efLiftIdx = null; efLiftPinned = false;
  if (typeof efsStop === 'function') efsStop();
  const lay = document.getElementById('ef-lift');
  if (lay) { lay.classList.add('hidden'); lay.replaceChildren(); }
}

function efOnKey(e) {
  if (!efIsActive()) return;
  if (e.key === 'Escape' && efLiftIdx !== null) efDropLift();
}

// Skipt um hluta kvöldsins (val → titill → game → done)
function efGo(stage, push = true) {
  const ef = S.ef;
  ef.stage = stage;
  efPendingDeal = true;
  efRender();
  if (push && typeof pushHistory === 'function') pushHistory();
}

// ---------------------------------------------------------------------------
// Teikning
// ---------------------------------------------------------------------------
function efStageCards() {
  const ef = S.ef, g = efLeikur();
  if (ef.stage === 'val') return ef.probs.map((p, i) => efProbCard(p, i));
  if (ef.stage === 'titill') { const p = efProb(ef.path); return p ? [efProbCard(p, 0)] : []; }
  return (g && g.cards) ? g.cards() : [];
}

function efRender(skipHist = false) {
  const root = document.getElementById('scr-ef');
  if (!root || !S.ef) return;
  efClearFlow();
  efDropLiftNow();
  const ef = S.ef;
  // Staða úr eldri útgáfu (upphitun skrefa 2–5) eða leið án leiks: byrja á valskjánum
  if (!['val', 'titill', 'game', 'done'].includes(ef.stage) || (ef.stage !== 'val' && !efLeikur())) {
    ef.stage = 'val'; ef.path = null;
    if (!Array.isArray(ef.probs)) ef.probs = efBuildProbs();
  }
  efsStart();
  efBindInteractions();
  efRefreshUi();
  const deal = efPendingDeal && !skipHist;
  efPendingDeal = false;
  if (deal) efDealIn();
  const g = efLeikur();
  if (ef.stage === 'game' && g && g.mount) g.mount();
}

// Uppfærir allt DOM og spilin á borðinu út frá S.ef. Snertir ekki hreyfingar.
function efRefreshUi() {
  const ef = S.ef;
  const root = document.getElementById('scr-ef');
  if (!ef || !root) return;
  ef.cards = efStageCards();
  root.dataset.stage = ef.stage;
  const bubble = document.getElementById('ef-bubble');
  if (bubble) bubble.textContent = TALBLODRUR.an(ef.say);
  if (typeof efsPlaceBubble === 'function') efsPlaceBubble();
  efRenderBar();
  efRenderHint();
  efRenderNote();
  efRenderActs();
  efRenderPanel();
  efs.targets = [];
  efs.dirty = true;
}

// Föst stika efst: hvar þú ert, hvað er eftir og markmiðið
function efRenderBar() {
  const box = document.getElementById('ef-bar');
  if (!box) return;
  const ef = S.ef, g = efLeikur(), T = EF_TEXT.val;
  const row = efEl('div', 'ef-bar-row');
  let goal = '', task = '';
  if (ef.stage === 'val') {
    row.append(efIcon('kvold'), efEl('span', 'ef-bar-name', efFill(T.kicker, { dagur: S.day })));
    goal = efFill(T.fyrirsogn, { fjoldi: T.fjoldi[Math.min(4, ef.probs.length)] || String(ef.probs.length) });
  } else {
    row.append(efIcon(ef.path), efEl('span', 'ef-bar-name', EF_TEXT.leidir[ef.path].toLocaleUpperCase('is')));
    const b = (g && g.bar) ? g.bar() : {};
    if (ef.stage === 'done') row.appendChild(efEl('span', 'ef-bar-left', T.lokid));
    else if (ef.stage === 'game' && b.left) {
      const left = efEl('span', 'ef-bar-left', b.left + ' ');
      if (b.dots) {
        const dots = efEl('span', 'ef-dots');
        for (let k = 0; k < b.dots.max; k++) dots.appendChild(efEl('span', k < b.dots.n ? 'on' : ''));
        left.appendChild(dots);
      }
      row.appendChild(left);
    }
    goal = ef.stage === 'titill' ? T.thidTakid : (b.goal || '');
    task = ef.stage === 'game' ? (b.task || '') : '';
  }
  box.replaceChildren(row);
  if (task) box.appendChild(efEl('div', 'ef-bar-task', task));
  if (goal) box.appendChild(efEl('div', 'ef-bar-goal', goal));
}

// Leiðbeiningarlínan: „Næst: …“
function efRenderHint(override) {
  const el = document.getElementById('ef-hint');
  if (!el) return;
  const ef = S.ef, g = efLeikur();
  let h = override || null;
  if (!h) {
    if (ef.stage === 'val') h = [EF_TEXT.val.nast, efHasHover() ? EF_TEXT.val.nastMus : EF_TEXT.val.nastSnerting];
    else if (ef.stage === 'titill') h = [EF_TEXT.val.nast, EF_TEXT.val.nastTitill];
    else if (ef.stage === 'game' && g && g.hint) h = g.hint();
    else h = ['', ''];
  }
  el.replaceChildren();
  if (h[0]) el.appendChild(efEl('b', null, h[0] + ' '));
  if (h[1]) el.appendChild(document.createTextNode(h[1]));
  el.classList.toggle('ef-gone', ef.stage === 'done');
}

// Forsýn (t.d. „Ef þú velur þetta: …“ í Aðlaga)
function efRenderNote() {
  const el = document.getElementById('ef-note');
  if (!el) return;
  const g = efLeikur();
  const n = (S.ef.stage === 'game' && g && g.note) ? g.note() : null;
  el.className = 'ef-note' + (n && n.cls ? ' ' + n.cls : '');   // cls: t.d. 'thu' = talblaðra iðjuþjálfans (Málsvörn)
  if (!n) { el.classList.add('hidden'); el.replaceChildren(); return; }
  el.replaceChildren();
  if (n.kicker) el.appendChild(efEl('b', null, n.kicker));
  el.appendChild(document.createTextNode(n.text || ''));
  el.classList.remove('hidden');
}

function efBtn(a) {
  const b = efEl('button', 'ef-btn' + (a.main ? ' main' : '') + (a.cls ? ' ' + a.cls : '') + (/„/.test(a.label) ? ' tal' : ''));   // tal: iðjuþjálfinn segir þetta upphátt
  b.type = 'button';
  b.dataset.efact = a.id;
  b.disabled = !!a.off;
  b.appendChild(efEl('span', 'ef-btn-label', a.label));
  if (a.sub) b.appendChild(efEl('span', 'ef-btn-sub', a.sub));
  return b;
}

// Aðgerðirnar neðst, í venjulegum setningum sem segja hvað þær kosta
function efRenderActs() {
  const box = document.getElementById('ef-acts');
  if (!box) return;
  const ef = S.ef, g = efLeikur(), T = EF_TEXT.val;
  let acts = [];
  if (ef.stage === 'val') {
    const pick = v => Array.isArray(v) ? v[(ef.spyrjaNr || 0) % v.length] : v;
    acts = [{ id: 'f:spyrja', label: pick(T.spyrja), sub: ef.pointed ? T.spurt : efFill(pick(T.spyrjaSub)), off: !!ef.pointed }];
  }
  else if (ef.stage === 'game' && g && g.actions) acts = g.actions().map(a => Object.assign({}, a, { id: 'g:' + a.id }));
  box.replaceChildren(...acts.map(efBtn));
  box.classList.toggle('ef-gone', !acts.length);
  box.dataset.n = String(acts.length);
}

// Titilspjaldið og lokin
function efPassaSpjald() {
  const box = document.getElementById('ef-panel');
  if (box && !box.classList.contains('hidden')) passaISkja(box);
}
function efRenderPanel() {
  efTeiknaSpjald(); efPassaSpjald();
}
function efTeiknaSpjald() {
  const box = document.getElementById('ef-panel');
  if (!box) return;
  const ef = S.ef, g = efLeikur(), T = EF_TEXT.val;
  if (ef.stage === 'titill' && g) {
    const t = g.titill();
    const head = efEl('div', 'ef-pan-head');
    head.append(efIcon(ef.path, 'ef-icon big'), efEl('span', 'ef-pan-title', EF_TEXT.leidir[ef.path].toLocaleUpperCase('is')));
    const ul = efEl('ul', 'ef-pan-rules');
    (t.reglur || []).forEach(r => ul.appendChild(efEl('li', null, r)));
    const btn = efBtn({ id: 'f:byrja', label: T.byrja, main: true });
    box.replaceChildren(efEl('div', 'ef-pan-kicker', T.thidTakid), head, efEl('div', 'ef-pan-goal', t.markmid), ul, btn);
    box.className = 'ef-panel title';
    return;
  }
  if (ef.stage === 'done' && ef.result) {
    const r = ef.result;
    const pips = efEl('div', 'ef-res-pips');
    for (let k = 1; k <= 3; k++) pips.appendChild(efEl('span', `ef-pip${k <= ef.score ? ' on' : ''}`));
    const checks = efEl('div', 'ef-res-checks');
    (r.checks || []).forEach(c => {
      const row = efEl('div', 'ef-res-check ' + (c.ok ? 'y' : 'n'));
      row.append(efEl('span', 'ef-res-mark', c.ok ? '✓' : '✗'), efEl('span', null, c.text));
      checks.appendChild(row);
    });
    const tom = efEl('div', 'ef-res-box');
    tom.appendChild(efEl('div', 'ef-res-lbl', T.aMorgun));
    (r.tomorrow || []).forEach(x => tom.appendChild(efEl('div', 'ef-res-line', x)));
    const stig = efEl('div', 'ef-res-stig');
    stig.append(efEl('div', 'ef-res-score', `Árangur: ${ef.score} af 3`), pips);
    // Tveir dálkar á breiðum skjá: hvernig gekk | hvað tekur við
    const gekk = efEl('div', 'ef-res-dalkur'), naest = efEl('div', 'ef-res-dalkur');
    gekk.append(efEl('div', 'ef-pan-kicker', efFill(T.lokKicker, { leid: EF_TEXT.leidir[r.path].toLocaleUpperCase('is') })), stig, checks);
    // Talblaðran er falin á bak við spjaldið (CSS), svo lokalína skjólstæðingsins fer hingað
    if (ef.say) gekk.append(efEl('div', 'ef-res-say', efFill('{nafn}: ') + ef.say));
    naest.append(tom);
    if ((r.waited || []).length) {
      const wb = efEl('div', 'ef-res-box waited');
      wb.appendChild(efEl('div', 'ef-res-lbl', T.beid));
      r.waited.forEach(x => wb.appendChild(efEl('div', 'ef-res-line', x)));
      naest.append(wb);
    }
    const next = efEl('button', 'cta-brass ef-res-next', S.pendingCopmReassess && !vikaVirk()
      ? `📋 COPM ENDURMAT (DAGUR ${S.day + 1}) ▶`
      : vikaVirk() ? '🌙 LJÚKA DEGINUM ▶' : `☀️ ÁFRAM Í DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶`);
    next.type = 'button';
    next.dataset.efact = 'f:next';
    box.replaceChildren(gekk, naest, next);
    box.className = 'ef-panel result';
    return;
  }
  box.className = 'ef-panel hidden';
  box.replaceChildren();
}

// Kallað úr redrawActiveScenes (blikk-tifið í state.js)
function efDrawClient(blink = false) {
  if (!S || !S.ef || typeof efs === 'undefined') return;
  if (efs.blink !== !!blink || (S.ef.mood === 'anxious' || S.ef.mood === 'gruff' || S.ef.mood === 'pain')) efs.dirty = true;
  efs.blink = !!blink;
}

// Spilin renna frá skjólstæðingnum á borðið (ids: aðeins þessi spil; annars öll)
function efDealIn(ids) {
  const cards = (S.ef.cards || []).filter(c => !ids || ids.includes(c.id));
  cards.forEach((c, k) => {
    const a = efsAnim(c, S.ef.cards.indexOf(c));
    a.t = 0;
    ANIM.tween(420, t => { a.t = t; efs.dirty = true; }, { delay: 120 + k * 110, ease: 'out' });
  });
  efs.dirty = true;
  const panel = document.getElementById('ef-panel');
  if (panel && !panel.classList.contains('hidden')) ANIM.lift(panel, null);
}

// ---------------------------------------------------------------------------
// Inntak: smellir (aðgerðir, borðið) og mús yfir spilum (lyfta á valskjánum)
// ---------------------------------------------------------------------------
function efBindInteractions() {
  const root = document.getElementById('scr-ef');
  if (!root.dataset.efBound) {
    root.dataset.efBound = '1';   // einu sinni; hlustararnir gera ekkert utan eflingartímans
    root.addEventListener('click', efOnClick);
    const cv = document.getElementById('ef-scene');
    cv.addEventListener('pointermove', efOnSceneMove);
    cv.addEventListener('pointerleave', efOnSceneLeave);
  }
  if (!efKeyBound) { document.addEventListener('keydown', efOnKey); efKeyBound = true; }
}

function efOnClick(e) {
  if (!efIsActive()) return;
  const act = e.target.closest('[data-efact]');
  if (act) { if (!act.disabled) efAction(act.dataset.efact); return; }
  if (e.target.closest('#ef-lift')) { efDropLift(); return; }
  if (e.target.id === 'ef-scene') efOnScene(e);
}

function efAction(a) {
  const ef = S.ef;
  if (a === 'f:next' && ef.stage === 'done') { efStopTimers(); afterWorkshopDone(); return; }
  if (efBusy) return;
  if (a === 'f:spyrja' && ef.stage === 'val') { efPoint(); return; }
  if (a.startsWith('f:velja:') && ef.stage === 'val') { efChoose(a.slice(8)); return; }
  if (a === 'f:byrja' && ef.stage === 'titill') { efStartGame(); return; }
  if (a.startsWith('g:') && ef.stage === 'game') {
    const g = efLeikur();
    if (g && g.action) { if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap(); g.action(a.slice(2)); }
  }
}

function efOnScene(e) {
  if (efBusy) return;
  const i = efsHit(e.clientX, e.clientY);
  const ef = S.ef;
  if (ef.stage === 'val') {
    if (i < 0) { if (efLiftPinned) efDropLift(); return; }
    efShowLift('t' + i, true);       // fest: með hnappnum „Taka þetta fyrir“
    return;
  }
  if (ef.stage === 'game' && i >= 0) {
    const g = efLeikur();
    if (g && g.onCard) g.onCard(i);
  }
}

// Valskjárinn: skjólstæðingurinn bendir á eitt vandamál þegar spurt er (scoreWsPath)
function efPoint() {
  const ef = S.ef;
  if (ef.pointed) return;
  const ctx = buildWsPathContext();
  let best = null, bs = -Infinity;
  ef.probs.forEach(p => { const sc = scoreWsPath(p.key, ctx); if (sc > bs) { bs = sc; best = p.key; } });
  if (!best) return;
  ef.pointed = best;
  const own = efClientText().hlusta || {};
  ef.say = efLine(own[best] || EF_TEXT.hlusta[best]);
  ef.mood = 'interested';
  efDropLiftNow();
  efRefreshUi();
  efFigHop(5);
  if (typeof pushHistory === 'function') pushHistory();
}

function efChoose(key) {
  const p = efProb(key);
  if (!p || !p.ready || !EF_LEIKIR[key]) return;
  efDropLiftNow();
  S.ef.path = key;
  S.ef.say = efLine(EF_TEXT.upphitun.valid);
  S.ef.mood = 'thinking';
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  efGo('titill');
}

function efStartGame() {
  const g = efLeikur();
  if (!g) return;
  g.start();
  efGo('game');
}

// ---------------------------------------------------------------------------
// Lok kvöldsins: árangursstig → áhrif (án Trausts) → lokaskjár
// ---------------------------------------------------------------------------
function efFinish(score) {
  if (!efIsActive() || S.ef.stage !== 'game') return;
  const ef = S.ef, g = efLeikur();
  efClearFlow();
  const lvl = Math.max(1, Math.min(3, Math.round(score || 1)));
  g.apply(lvl);
  // Öryggisnet: eflingartíminn gefur aldrei Traust (mechanic_plan.md 1.3)
  if (S.trust > ef.trustStart) S.trust = ef.trustStart;
  const r = g.result(lvl) || {};
  ef.score = lvl;
  ef.result = {
    path: ef.path,
    checks: r.checks || [],
    tomorrow: r.tomorrow || [],
    waited: ef.probs.filter(p => p.key !== ef.path).map(p => `${efStrip(p.what)}: ${p.wait}`)
  };
  ef.say = r.say || efPlain((S.wsResult || {}).clientQuote);
  ef.mood = 'interested';
  if (typeof SFX !== 'undefined' && SFX.star) SFX.star(lvl);
  efGo('done');
  efFigHop(6);
}

// SVINDL: „Klára umferð með bestu útkomu“
function efCheatBest() {
  if (!efIsActive()) return false;
  const ef = S.ef;
  if (ef.stage === 'done') return true;
  if (ef.stage === 'val') {
    const p = ef.probs.find(x => x.ready && EF_LEIKIR[x.key]);
    if (!p) return true;
    ef.path = p.key;
  }
  const g = efLeikur();
  if (!g) return true;
  if (ef.stage !== 'game') { g.start(); ef.stage = 'game'; }
  efClearFlow();
  g.cheatBest();
  return true;
}

// ---------------------------------------------------------------------------
// Hreyfingar skjólstæðings (canvas)
// ---------------------------------------------------------------------------
function efFigTween(ms, fn) {
  return ANIM.tween(ms, t => { fn(t); efs.dirty = true; }, { ease: 'linear' })
    .then(() => { efs.fig = { dx: 0, dy: 0, rot: 0 }; efs.dirty = true; });
}
function efFigHop(h = 6) { return efFigTween(360, t => { efs.fig.dy = -Math.round(Math.sin(Math.PI * t) * h); }); }
function efFigShake() { return efFigTween(380, t => { efs.fig.dx = Math.round(Math.sin(t * Math.PI * 8) * 3 * (1 - t)); }); }

// Lítið hopp á spili (t.d. þegar það er valið)
function efBump(i, h = 5) {
  const c = S.ef.cards[i];
  if (!c) return Promise.resolve();
  const a = efsAnim(c, i);
  return ANIM.tween(260, t => { a.lift = Math.round(Math.sin(Math.PI * t) * h); efs.dirty = true; }, { ease: 'linear' })
    .then(() => { a.lift = 0; efs.dirty = true; });
}

// ---------------------------------------------------------------------------
// Lyfta spili á valskjánum (mús yfir = lesa, smellur/ýta = festa með hnappi)
// ---------------------------------------------------------------------------
function efHoverLift(key) {
  if (efHoverT) clearTimeout(efHoverT);
  efHoverT = setTimeout(() => { efHoverT = null; if (!efLiftPinned && efIsActive() && S.ef.stage === 'val') efShowLift(key, false); }, 180);
}

function efOnSceneMove(e) {
  if (!efIsActive()) return;
  const i = efsHit(e.clientX, e.clientY);
  if (i !== efs.hover) {
    efs.hover = i; efs.dirty = true;
    e.target.style.cursor = i >= 0 ? 'pointer' : '';
    if (e.pointerType !== 'mouse' || efLiftPinned || S.ef.stage !== 'val') return;
    if (efHoverT) { clearTimeout(efHoverT); efHoverT = null; }
    if (efLiftIdx !== null) efDropLiftNow();
    if (i >= 0) efHoverLift('t' + i);
  }
}
function efOnSceneLeave() {
  if (!efIsActive()) return;
  efs.hover = -1; efs.dirty = true;
  if (efHoverT) { clearTimeout(efHoverT); efHoverT = null; }
  if (!efLiftPinned && efLiftIdx !== null) efDropLiftNow();
}

function efShowLift(key, pinned) {
  const lay = document.getElementById('ef-lift');
  const ef = S.ef;
  if (!lay || ef.stage !== 'val') return;
  const i = +key.slice(1), p = ef.probs[i];
  if (!p) return;
  const T = EF_TEXT.val;
  efLiftIdx = key; efLiftPinned = !!pinned;
  const big = efEl('div', 'ef-big' + (p.ready ? '' : ' grey') + (ef.pointed === p.key ? ' hot' : ''));
  big.appendChild(efEl('div', 'ef-big-kicker', p.tag || ''));
  const ic = efEl('div', 'ef-card-icon');
  if (p.art && typeof renderCardArtInto === 'function') renderCardArtInto(ic, p.art);
  else ic.appendChild(efIcon(p.key, 'ef-icon fill'));
  big.appendChild(ic);
  big.appendChild(efEl('div', 'ef-big-title', p.what));
  big.appendChild(efEl('div', 'ef-big-body', p.why));
  const path = efEl('div', 'ef-big-path', efFill(EF_TEXT.leidirVal[p.key]));
  path.style.setProperty('--band', EF_PATH_BAND[p.key]);
  big.appendChild(path);
  const wait = efEl('div', 'ef-big-wait');
  wait.append(efEl('b', null, T.bidur), document.createTextNode(p.wait));
  big.appendChild(wait);
  if (pinned) {
    if (p.ready) big.appendChild(efBtn({ id: 'f:velja:' + p.key, label: T.velja, main: true }));
    else big.appendChild(efEl('div', 'ef-big-foot', T.ekkiTilbuid));
  } else {
    big.appendChild(efEl('div', 'ef-big-foot', p.ready ? T.smella : T.ekkiTilbuid));
  }
  lay.replaceChildren(big);
  lay.classList.toggle('pinned', !!pinned);
  lay.classList.remove('hidden');
  ANIM.lift(big, efsCardRect(i));
  if (pinned && typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
}

function efDropLift() {
  const lay = document.getElementById('ef-lift');
  const key = efLiftIdx;
  efLiftIdx = null; efLiftPinned = false;
  if (!lay || lay.classList.contains('hidden')) return;
  const big = lay.querySelector('.ef-big');
  ANIM.drop(big, key ? efsCardRect(+key.slice(1)) : null).then(() => {
    if (efLiftIdx === null) { lay.classList.add('hidden'); lay.replaceChildren(); }
  });
}

function efDropLiftNow() {
  efLiftIdx = null; efLiftPinned = false;
  const lay = document.getElementById('ef-lift');
  if (lay) { lay.classList.add('hidden'); lay.replaceChildren(); }
}
