// ============================================================================
// NÝJA SPILABORÐIÐ (#scr-tbl4): eitt spil í hvern reit, Undirbúa · Gera · Hvílast.
// Stuðningur (P + H) = þyngd (G) → PASSAR. Tölurnar eru í js/data/table_v4_tolur.js,
// útlitið í css/table_v4.css + css/dagbok.css, stika áskorunarinnar í ovaettur.js og samningurinn við leikinn í SPILABORD_TENGING.md.
//
// Sjálfgefna borðið. Gamla borðið er enn á rofa: bord4Nytt() í state.js (SVINDL → Spilaborð). Skráin tekur við
// startTable, renderTable, getTableClientMood og buildGoalCardV3 af table_v3.js og sendir
// köllin áfram þangað þegar rofinn er af. Borð sem er hafið þekkist á S.tv2.v4.
//
// BORD4.stoppa()   hreinsar tímastilla og stöðvar lotu í miðri hreyfingu (kallað úr render())
// BORD4.spjald()   spilið utan borðsins (dagslok, spilasafn, gluggar). makeCardEl notar það
// BORD4.nota(id)   notar bjargráð, BORD4.panell(ja) opnar og lokar bjargráðaglugganum
// ============================================================================
const BORD4 = (() => {
const TOL = BORD4_TOLUR;
const KASSAR = { P: ['Undirbúa', 'stuðningur'], G: ['Gera', 'þyngd'], H: ['Hvílast', 'stuðningur'] };
const TIMAR = ['Morgunn', 'Hádegi', 'Síðdegi', 'Kvöld'], TIMAR_S = ['08:30', '12:15', '16:00', '20:30'];
const TAL = {
  passar: ['Svona á þetta að vera.', 'Ég gleymdi alveg að horfa á klukkuna.', 'Þetta gæti ég gert aftur á morgun.'],
  naestum: ['Þetta slapp alveg.', 'Nokkuð gott. Ekki langt frá.', 'Já, þetta var fínt.'],
  lett: ['Þetta var nú varla neitt.', 'Ég ræð við meira en þetta.', 'Rólegt. Kannski aðeins of rólegt.'],
  thungt: ['Þetta var of mikið fyrir mig.'],
  sigur: 'Góður dagur. Ég átti ekki von á því.', tap: 'Við komumst ekki alla leið í dag. Það kemur dagur eftir þennan.', bakslag: 'Nú get ég ekki meir. Ég verð að hætta.'
};
// Það sem hvert bjargráð gerir. Sami texti er í desc í js/clients/<nafn>/data.js
const BJARGRAD = { zeroLoad: 'Gildir um lotuna sem þú ert að leggja í núna: hún getur ekki orðið Of þung. Vanti stuðning telst hún Næstum og þreytan kemur ekki.', doubleDmg: 'Gildir um lotuna sem þú ert að leggja í núna: hún hefur fjórðungi meiri áhrif á áskorunina.', muteRule: 'Regla dagsins gildir ekki meira í dag.', cool: 'Tekur burt eitt þreytumerki. Sé ekkert komið ver það gegn því næsta.', extraPlay: 'Stutt aukalota í lok dags. Hún tekur fjórðung af venjulegu lífi en gefur fullt XP.', redraw: 'Ný spil á hendi.' };

// Aðeins sjónrænt ástand; allt sem skiptir máli fyrir leikinn er í S
const $ = id => document.getElementById('b4-' + id), rot = () => document.getElementById('scr-tbl4'), q1 = v => rot().querySelector(v), an = t => TALBLODRUR.an(t);
const rolegt = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MORK = []; for (let i = 1; i < 100; i++) if (mohoLevel(i).code !== mohoLevel(i - 1).code) MORK.push(i);
let simi = false, ligg = false, faerni = 0, hratt = false, opinn = false, brunYf = 0, maeld = '', klukka = 0, hlustar = false, nytt = new Set(), stTimi = 0;

// ============================================================================
// REGLUR
// ============================================================================
const mork01 = n => Math.max(0, Math.min(100, Math.round(n)));
const erKjarni = s => !!(ACTIVE_CLIENT.coreProject && s.id === ACTIVE_CLIENT.coreProject.cardId);
const stjarna = s => CARDS[s.id].type === 'core' || !!CARDS[s.id].isCopmGoal;
const REITUR = {}; for (const g of 'PGH') for (const id in TOL.spil[g]) REITUR[id] = g;
// Reiturinn sem spilið á heima á: P, G, H eða X (hindrun, ekki hægt að spila)
function gerd(s) {
  const d = CARDS[s.id], b = ACTIVE_CLIENT.bord4 || {};
  if (d.type === 'curse') return 'X';
  if (erKjarni(s)) return 'G';
  if (d.isCopmGoal && b.markmid && b.markmid[d.goalId]) return b.markmid[d.goalId];
  if (b.spil && b.spil[s.id]) return b.spil[s.id][0];
  return REITUR[s.id] || { prep: 'P', calm: 'H' }[getCardRole(d, getCardStats(s))] || 'G';
}
const markStada = s => getGoalState(CARDS[s.id].goalId);
const markThrep = s => Math.max(0, ((markStada(s) || {}).stage || 1) - 1);
const kjarnaThrep = () => S.coreProjectDone ? 3 : Math.min(2, S.coreProjectSteps || 0);
// Talan á spilinu án sérreglu dagsins og aðlögunar
function grunntala(s) {
  const g = gerd(s), b = (ACTIVE_CLIENT.bord4 || {}).spil || {};
  if (g === 'X') return 0;
  if (erKjarni(s)) return TOL.kjarni.tala[kjarnaThrep()];
  if (CARDS[s.id].isCopmGoal) return TOL.markmid[g].tala[markThrep(s)];
  return b[s.id] ? b[s.id][1] : TOL.spil[g][s.id] || TOL.annars[g];
}
const adlogun = s => s.adaptType || (s.adapted ? 'env' : null);
function grunnur(s) {      // með aðlögun og venju: þetta er talan sem spilið ber með sér
  const g = gerd(s), a = TOL.adlogun, venja = isCardHabit(s.id) && g !== 'X' ? 1 : 0, verk = adlogun(s) === 'occ';
  if (g === 'X') return 0;
  return g === 'G' ? Math.max(1, grunntala(s) - (verk ? a.verkLettara : 0) - venja) : grunntala(s) + (verk ? a.verkStudningur : 0) + venja;
}
function reglaVirk() {
  const tv = S.tv2, ch = tv.challenge;
  return ch.ruleType !== 'none' && !tv.ruleMuted && !tv.ruleMutedAllDay && !(ch.advocacySoftened && ch.ruleType !== 'escalate' && tv.playIdx >= 2);
}
const erfidur = () => (ACTIVE_CLIENT.bord4 || {}).erfidur || { svid: 'mot', plus: 3 };
function gildi(s) {
  const n = grunnur(s), g = gerd(s), tv = S && S.tv2;
  if (g === 'X' || !tv || !tv.v4 || S.phase !== 'table' || !reglaVirk()) return n;
  const ch = tv.challenge, r = ch.ruleType, l = tv.playIdx;
  if (g === 'H') return r === 'needCalm' ? Math.max(1, n - 1) : n;
  if (g === 'P') return r === 'noRush' ? Math.max(1, n - 1) : n;
  let plus = 0;
  if (r === 'needPrep') { const e = erfidur(); if ((!e.svid || CARDS[s.id].domain === e.svid) && (!e.lotur || l < e.lotur)) plus = e.plus; }
  else if (r === 'halfCool' || r === 'strainUp') plus = 1;
  else if (r === 'escalate') plus = (ch.advocacySoftened ? [0, 0, 0, 1] : [0, 0, 1, 2])[Math.min(3, l)];
  return Math.max(n, Math.min(stjarna(s) ? TOL.mestaThyngd : HEPPNI.thak, n + plus));
}
function reglaTexti(ch = S.tv2.challenge) {
  const e = erfidur(), stutt = ch.advocacySoftened && ch.ruleType !== 'escalate' ? ', aðeins í fyrstu tveimur lotunum' : '';
  return ({
    needCalm: 'Hvílast gefur 1 minna', noRush: 'Undirbúa gefur 1 minna', smallHand: '6 spil á hendi í stað 7',
    needPrep: e.svid ? `Gera-spil í ${{ mot: 'Hreyfingu' }[e.svid] || DOM_META[e.svid].short} eru ${e.plus} þyngri` : `Gera-spil eru ${e.plus} þyngri${stutt ? '' : ' í fyrstu tveimur lotunum'}`,
    halfCool: 'Gera-spil eru 1 þyngri', strainUp: 'Gera-spil eru 1 þyngri', escalate: 'Gera-spil þyngjast eftir því sem líður á'
  }[ch.ruleType] || 'Engin sérregla í dag') + stutt + '.';
}
// XP spilsins áður en útkoma lotunnar er reiknuð
function xpGildi(s) {
  const d = CARDS[s.id], a = TOL.adlogun, tv = S.tv2, ch = tv.challenge, at = adlogun(s), mp = ACTIVE_CLIENT.mohoProfile || {};
  let n = erKjarni(s) ? TOL.kjarni.xp[kjarnaThrep()]
    : d.isCopmGoal ? TOL.markmid[gerd(s)].xp[markThrep(s)] + (TOL.threpXp[(markStada(s) || {}).tier] || 0)
    : grunntala(s) + (d.group === 'turned' ? TOL.snuidXp : 0);
  if (at === 'person') n += a.adferdXp;
  if (s.adaptBonus) n += a.stig2Xp;
  if (at && ADAPT_META[at] && ch.cmopLens && ADAPT_META[at].cmopLens === ch.cmopLens) n = Math.round(n * a.linsa);
  const synt = id => { const t = S.traits.find(x => x.id === id); return t && t.revealed && !t.locked; };
  const passar = c => c && ((c.matchGroups || []).includes(d.group) || (c.matchInterests || []).includes(d.interestKey) || (c.matchDomains || []).includes(d.domain));
  if (synt('interests') && d.group === 'interest' && (ACTIVE_CLIENT.trueInterests || []).includes(d.interestKey)) n++;
  if (gildisspil(s)) n++;
  if (synt('role') && passar(mp.role)) n++;
  return n;
  function gildisspil() { return synt('value') && passar(mp.value); }
}
function gildisspil(s) {
  const d = CARDS[s.id], t = S.traits.find(x => x.id === 'value'), c = (ACTIVE_CLIENT.mohoProfile || {}).value;
  return !!(t && t.revealed && !t.locked && c && ((c.matchGroups || []).includes(d.group) || (c.matchInterests || []).includes(d.interestKey) || (c.matchDomains || []).includes(d.domain)));
}
const valin = g => { const u = S.tv2.val[g]; return u ? S.hand.find(h => h.uid === u) || null : null; };
const naestumPassar = spil => S.tv2.collabHandRoundsLeft > 0 || (S.tv2.momentumActive && S.tv2.playIdx === 0) || spil.some(s => adlogun(s) === 'env');
// Allt um lotuna eins og hún stendur. satt = óhentug spil reiknuð þótt spilarinn viti ekki af þeim
function meta(satt) {
  const P = valin('P'), G = valin('G'), H = valin('H'), tv = S.tv2, spil = [P, G, H].filter(Boolean);
  const p = P ? gildi(P) : 0, h = H ? gildi(H) : 0, w = G ? gildi(G) : 0, allt = spil.length === 3, d = p + h - w;
  let ut = !allt ? null : d === 0 ? 'passar' : Math.abs(d) === 1 ? 'naestum' : d > 0 ? 'lett' : 'thungt';
  if (ut === 'thungt' && tv.zeroLoadNext) ut = 'naestum';
  if (ut === 'naestum' && Math.abs(d) === 1 && naestumPassar(spil)) ut = 'passar';
  const hl = ut === 'naestum' ? TOL.hlutfall.naestum[S.personalCausation] || .8 : TOL.hlutfall[ut] || 1;
  const jafnv = getOccupationalBalanceInfo().balanced ? 1 : 0;
  const xp = spil.map(s => {
    const ohent = isCardMismatch(CARDS[s.id], s) && (satt || (S.testedMismatches || []).includes(s.id));
    return { s, svid: CARDS[s.id].domain, ohent, n: Math.max(1, Math.round(xpGildi(s) * (stjarna(s) ? 1 : hl) * (ohent ? .5 : 1))) + (s === G ? jafnv : 0) };
  });
  const alls = xp.reduce((a, x) => a + x.n, 0), varid = ut === 'thungt' && (spil.some(s => s.adaptNote) || tv.vorn > 0);
  return { p, h, w, d, allt, ut, hl, xp, alls, hogg: Math.round(alls * (tv.doubleDmgNext ? BJ4.kraftur : 1) * (tv.playIdx >= TOL.lotur ? BJ4.auka : 1)), varid };
}
const mohostStig = n => Math.max(1, Math.round(n * TOL.mohost));
const heiti = s => (erKjarni(s) ? ACTIVE_CLIENT.coreProject.steps[kjarnaThrep()].name : CARDS[s.id].isCopmGoal ? getGoalDef(CARDS[s.id].goalId).stages[markThrep(s)].name : CARDS[s.id].name)
  .replace('★ ', '').replace(/ \((Tromp|Trompspil)!\)/, '').replace(/ \+$/, '');
// Það sem sést á ★-spilinu: [kubbar, fylltir, stjörnur, blikkar næsti, fullklárað]
function kubbar(s, naest) {
  if (erKjarni(s)) { const b = !!S.coreProjectDone, n = ACTIVE_CLIENT.coreProject.maxSteps; return [n, b ? n : S.coreProjectSteps || 0, b ? 1 : 0, naest && !b, b]; }
  if (!CARDS[s.id].isCopmGoal) return null;
  const st = markStada(s) || { stage: 1, xp: 0 }, thorf = evoNeededForStage(st.stage || 1, st), b = !thorf;
  return [b ? 1 : thorf, b ? 1 : Math.min(thorf - 1, st.xp || 0), markThrep(s), naest && !b, b];
}

// --- Höndin -----------------------------------------------------------------
function stokka(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Minnst 2 af hverri gerð (mest 3 í dálki) og ein hindrun í mesta lagi, svo fyllt upp af handahófi
// ----------------------------------------------------------------------------
// HEPPNIN: vegið teningakast fyrir hverja hönd. Flokkar: 0 góð (Passar til), 1 knöpp (Næstum best), 2 vond, 3 þung (ekkert nema Of þungt)
// tv.h er heppni dagsins: óheppni og góð spilamennska hækka hana, góðar hendur og slæm spilamennska lækka hana. Spilarinn sér hana aldrei
// ----------------------------------------------------------------------------
const HEPPNI = TOL.heppni, BJ4 = TOL.bjargrad;
const kl4 = (x, [a, b]) => Math.max(a, Math.min(b, x));
function flokkur() {
  const L = g => S.hand.filter(s => gerd(s) === g).map(gildi); let b = 9, th = true;
  for (const p of L('P')) for (const h of L('H')) for (const w of L('G')) { const d = p + h - w; b = Math.min(b, Math.abs(d)); if (d >= -1) th = false; }
  return b < 2 ? b : th ? 3 : 2;
}
function kast(vondDeilt = 1) {
  const h = (S.tv2.h || 0) + HEPPNI.dagur[Math.min(S.day, 7) - 1], g = kl4(HEPPNI.god + h, HEPPNI.gmork), v = kl4(HEPPNI.vond - h * .6, HEPPNI.vmork) * vondDeilt, r = Math.random() * 100;
  return r < g ? 0 : r >= 100 - v ? (Math.random() < HEPPNI.thung ? 3 : 2) : 1;
}
// Dregur þangað til höndin er í þeim flokki sem teningurinn valdi (eða eins nálægt og stokkurinn leyfir). versta: aldrei verri hönd en þetta
function gefa(vondDeilt = 1, versta = 3) {
  const tv = S.tv2, mark = Math.min(versta, kast(vondDeilt)), a = [S.hand, S.drawPile, S.discard, nytt, tv.curseSeenToday]; let best = null;
  for (let i = 0; i < 120; i++) {
    S.hand = [...a[0]]; S.drawPile = stokka(a[1]); S.discard = [...a[2]]; nytt = new Set(a[3]); tv.curseSeenToday = a[4] ? { ...a[4] } : null; draga();
    const f = flokkur(), m = Math.abs(f - mark) + (f > versta ? 9 : 0); if (!best || m < best[0]) best = [m, S.hand, S.drawPile, S.discard, nytt, tv.curseSeenToday]; if (!m) break;
  }
  [, S.hand, S.drawPile, S.discard, nytt, tv.curseSeenToday] = best; tv.flokkur = flokkur();
}
// Hve vel var spilað úr hendinni: 1 = besti kosturinn, óháð því hvort hún var góð eða vond
function metaLotu() {
  const tv = S.tv2, v0 = tv.val, L = g => S.hand.filter(s => gerd(s) === g), virdi = m => Math.max(.5, m.hogg - (m.ut === 'thungt' && !m.varid ? 8 : 0)); let best = 0;
  const mitt = virdi(meta()); for (const p of L('P')) for (const g of L('G')) for (const h of L('H')) { tv.val = { P: p.uid, G: g.uid, H: h.uid }; best = Math.max(best, virdi(meta())); } tv.val = v0;
  const q = mitt / Math.max(.5, best); tv.h = (tv.h || 0) + HEPPNI.eftir[tv.flokkur ?? 0] + (q >= .85 ? HEPPNI.vel : q < .6 ? HEPPNI.illa : 0); return q;
}
function draga() {
  const tv = S.tv2, telja = g => S.hand.filter(s => gerd(s) === g).length;
  const taka = f => {
    let i = S.drawPile.findIndex(f);
    if (i < 0) { S.drawPile = stokka([...S.drawPile, ...S.discard]); S.discard = []; i = S.drawPile.findIndex(f); }
    if (i < 0) return false;
    const s = S.drawPile.splice(i, 1)[0]; S.hand.push(s); nytt.add(s.uid);
    if (gerd(s) === 'X') {
      if (!tv.curseSeenToday) tv.curseSeenToday = { id: s.id, uid: s.uid, name: CARDS[s.id].name, art: CARDS[s.id].art, clock: klukkan(), count: 1 }; else tv.curseSeenToday.count++;
    }
    return true;
  };
  const mest = tv.challenge.ruleType === 'smallHand' && reglaVirk() ? TOL.hond - 1 : TOL.hond;
  for (const g of 'PGH') while (telja(g) < TOL.minnst && taka(s => gerd(s) === g));
  while (S.hand.length < mest && taka(s => { const g = gerd(s); return g === 'X' ? !telja('X') && telja('G') < 3 : telja(g) + (g === 'G' ? telja('X') : 0) < 3; }));
}
const klukkan = () => DAY_PARTS_V2[Math.min(S.tv2.playIdx, 3)].clock;

// ============================================================================
// DAGURINN HEFST
// ============================================================================
function hefja() {
  if (!S.deck.length) syncDeckFromDiagnosis();
  for (const id in GENERIC_CARDS) if (GENERIC_CARDS[id].bord4 && !S.deck.some(d => d.id === id)) S.deck.push({ uid: 'st_' + id, id, adapted: false });
  ensureStarterToolsUnlocked();
  S.phase = 'table';
  const ch = getDailyChallenge(S.day), en = S.enablementNextDay || {}, lif = Math.round(((ACTIVE_CLIENT.bord4 || {}).lif || TOL.lif)[Math.min(S.day, 7) - 1] * (ch.advocacySoftened ? TOL.malsvorn : 1) * (erLett() ? TOL.lett : 1));
  // Það sem lækkaði upphafsálag á gamla borðinu ver hér gegn fyrsta þreytumerkinu
  const vorn = (en.loadReduction || 0) > 0 || (S.nextDayLoadDelta || 0) < 0 ? 1 : 0;
  S.nextDayLoadDelta = 0;
  S.enablementNextDay = { loadReduction: 0, firstHandBonus: 0, bonusHandRounds: 0, guaranteeCopmGoal: false };
  S.mohostDayStartCode = {}; const mohoStartSnap = {}, mohoGainedToday = {};
  MOHOST_KEYS.forEach(k => { S.mohostDayStartCode[k] = riaf(Math.round(S.mohost[k] ?? 34)); mohoStartSnap[k] = S.mohost[k] ?? 34; mohoGainedToday[k] = 0; });
  Object.assign(S, { target: lif, score: 0, load: 0, turn: 1, hitZoneCount: 0, flowStreak: 0, busy: false, mood: 'thinking', usedToolsToday: [], tblBubble: null });
  S.tv2 = {
    v4: true, challenge: { ...ch }, hp: lif, maxHp: lif, playsLeft: TOL.lotur, maxPlays: TOL.lotur, playIdx: 0,
    val: { P: null, G: null, H: null }, threyta: 0, vorn, saga: [], rod: 0, tal: an(ch.intro || ''),
    ruleMuted: false, ruleMutedAllDay: false, zeroLoadNext: false, doubleDmgNext: false, momentumActive: !!S.momentumNext, collabHandRoundsLeft: en.bonusHandRounds || 0,
    // Dagslokin, verðlaunin og eflingartíminn lesa þetta. maxLoadToday: 50 = engin lota Of þung, 90 = einhver Of þung
    maxLoadToday: 50, peakStrainEvent: null, peakMunur: -99, curseSeenToday: null, flowPlaysToday: 0, meaningfulPlaysToday: 0, mismatchCountToday: 0,
    mohoStartSnap, mohoGainedToday, mohoLevelUpsToday: [], evolutionsToday: [], trustStartToday: S.trust, playLog: [], contract: en.contract || null
  };
  S.momentumNext = false;
  S.drawPile = stokka(vikaDagsstokkur()); S.discard = []; S.hand = []; nytt.clear();
  if (en.guaranteeCopmGoal) { const i = S.drawPile.findIndex(c => CARDS[c.id]?.isCopmGoal); if (i >= 0) { nytt.add(S.drawPile[i].uid); S.hand.push(S.drawPile.splice(i, 1)[0]); } }
  gefa();
  faerni++; opinn = false; sena = null;
  render();
}

const TAKN = {
  vol:  ['#f59e0b', '....#....|...##....|...###...|.#.####..|.#######.|####o####|###ooo###|.##ooo##.|..#####..'],
  pat:  ['#a855f7', '..####.#.|.#....##.|#....###.|#........|#.......#|........#|.###....#|.##....#.|.#.####..'],
  comm: ['#e0559a', '.#######.|#########|#########|##o#o#o##|#########|.#######.|..###....|..##.....|..#......'],
  proc: ['#1fa394', '...##....|...##....|#######..|#######..|#########|#########|#######..|###.###..|##...##..'],
  mot:  ['#10a070', '...###.....|...###.....|...........|...####....|.#######...|##.###.###.|#..###...#.|...####....|..##.##....|.##..##....|##...###...'],
  env:  ['#2f9fdc', '....#....|...###...|..#####..|.#######.|#########|.#######.|.###o###.|.##ooo##.|.##ooo##.']
};
const takn = k => `<canvas width="11" height="11" data-t="${k}"></canvas>`;
function teiknaTakn(rot) {
  rot.querySelectorAll('[data-t]').forEach(cv => {
    const c = cv.getContext('2d'), [litur, kort] = TAKN[cv.dataset.t], R = kort.split('|');
    cv.width = cv.height = R.length + 2;   // göngumaðurinn er 11×11, hin táknin 9×9
    const hver = fn => R.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== '.') fn(x + 1, y + 1, ch); }));
    c.fillStyle = '#33241a'; hver((x, y) => c.fillRect(x - 1, y, 3, 1)); hver((x, y) => c.fillRect(x, y - 1, 1, 3));
    hver((x, y, ch) => { c.fillStyle = ch === 'o' ? '#fff0c4' : litur; c.fillRect(x, y, 1, 1); });
  });
}
const BL_LITIR = { a: '#f5e8cc', b: '#c1a683', c: '#4e3028', d: '#e8d8b9', e: '#683d30', f: '#ab8160', g: '#2d181b', h: '#d2b594' };
const BL_BOLUR = ['....ccc....', '...eaaae...', '..eaabaae..', '.caababaae.', 'caabaaabaac', 'cabaaaaabac', 'caabaaabadc', '.caababadc.', '..eaabade..', '...eddde...', '....ccc....'];
const BL_STEL = ['bbdaaaaabb', 'dabaaaaabd', 'cccfaaaabc', '...gfaaabc', '....gfaahe', '.....cbahe', '......gfhc', '.......cec'];
// Talblaðran í pixlum með stél að Jónasi (sama kort og í leiknum)
function bladra(bl, mx, my) {
  const k = +$('sida').style.zoom || 1, u = Math.max(2, Math.round(3 * k)) / k;
  let x0 = bl.offsetLeft, y0 = bl.offsetTop; for (let p = bl.offsetParent; p && p.id !== 'b4-inni'; p = p.offsetParent) { x0 += p.offsetLeft; y0 += p.offsetTop; }
  const W = Math.round(bl.offsetWidth / u), H = Math.round(bl.offsetHeight / u), T = 5, cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = W + T; cv.height = H;
  const p = (x, y, l) => { if (l && l !== '.') { c.fillStyle = BL_LITIR[l]; c.fillRect(x0 < mx ? W + T - 1 - x : x, y, 1, 1); } };
  const sn = (i, n) => i < 5 ? i : i >= n - 5 ? 11 - (n - i) : 5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p(x + T, y, BL_BOLUR[sn(y, H)][sn(x, W)]);
  const topp = Math.max(4, Math.min(H - 14, Math.round((my - y0) / u) - 8));
  for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) { const l = BL_STEL[j][i]; if (l !== '.') p(T + 2 - j, topp + i, l); }
  Object.assign(cv.style, { width: (W + T) * u + 'px', height: H * u + 'px', top: 0, [x0 < mx ? 'left' : 'right']: 0 });
  bl.querySelectorAll(':scope > canvas').forEach(x => x.remove()); bl.append(cv);
}

// ============================================================================
// Yfirborðin, teiknuð í pixlum (1 pixill = 2 CSS-pixlar, sama og senan)
// ============================================================================
const RAMP = { N: ['#3a1f0a', '#6b4014', '#a86c1e', '#dca035', '#f8cf5a', '#fff6b8'] };
const INK = '#150b10', BLEK = '#2c1b16';
// Mildir litir spilanna: [dökkur, aðal, ljós]
const LJOS = { P: ['#5c7f5d', '#6f9570', '#8fb189'], G: ['#a3663f', '#bd7f52', '#d6a075'], H: ['#567791', '#6b8fab', '#8eaec5'], X: ['#5d4043', '#754f51', '#8c6664'] };
// Neðri hluti spilsins: [flötur, ljós brún að ofan, skuggi að neðan]. SAMÞYKKT ÚTLIT: enginn rammi og engin áferð; ekki breyta óbeðið
const GRUNNUR = { P: ['#c5d3bf', '#dbe5d6', '#a2b49b'], G: ['#dcbfa0', '#edd7c0', '#bc9b79'], H: ['#bfcfdb', '#d8e3eb', '#9bb0c0'], X: ['#b5a3a2', '#cabbb9', '#927e7e'] };
function malari(c) {
  const p = (x, y, w, h, l) => { c.fillStyle = l; c.fillRect(x, y, w, h); };
  const inn = (i, r) => i < r ? r - Math.floor(Math.sqrt(r * r - (r - i - .5) ** 2)) : 0;
  const rk = (x, y, w, h, r, l) => { for (let j = 0; j < h; j++) { const n = inn(Math.min(j, h - 1 - j), r); p(x + n, y + j, w - 2 * n, 1, l); } };
  // Litaskali með Bayer-dither. fn(u, v) gefur birtu 0–1
  const di = (x, y, w, h, r, L, fn) => { for (let j = 0; j < h; j++) { const n = inn(Math.min(j, h - 1 - j), r); for (let i = n; i < w - n; i++) p(x + i, y + j, 1, 1, L[Math.max(0, Math.min(L.length - 1, Math.floor(fn(i / w, j / h) * (L.length - 1) + EFS_BAYER[((y + j) & 3) * 4 + ((x + i) & 3)])))]); } };
  return { p, rk, di };
}
const TEIKN = {}, FLOT = {}, MYNDIR = {};
// Teikning spilsins án dökka ferningsins á bak við: bakgrunnsliturinn er hreinsaður inn frá köntunum
function teikning(art) {
  if (TEIKN[art]) return TEIKN[art];
  const cv = document.createElement('canvas'); cv.width = cv.height = 24; drawArt(cv, art);
  const c = cv.getContext('2d'), m = c.getImageData(0, 0, 24, 24), d = m.data, bg = [0, 1, 2].map(q => [0, 23, 552, 575, 12].map(i => d[i * 4 + q]).sort((a, b) => a - b)[2]), eins = i => [0, 1, 2].every(q => Math.abs(d[i * 4 + q] - bg[q]) <= 4),   // vafrar eins og Brave rugla litunum örlítið
     st = [], sed = new Set();
  for (let i = 0; i < 24; i++) st.push(i, 552 + i, i * 24, i * 24 + 23);
  while (st.length) { const i = st.pop(); if (i < 0 || i > 575 || sed.has(i) || !eins(i)) continue; sed.add(i); d[i * 4 + 3] = 0; if (i % 24) st.push(i - 1); if (i % 24 < 23) st.push(i + 1); st.push(i - 24, i + 24); }
  c.putImageData(m, 0, 0); return TEIKN[art] = cv;
}
function gluggi(c, x, y, w, h, R, art) {
  const { p } = malari(c), m = MYNDIR[art]; p(x, y, w, h, R[0]); c.imageSmoothingEnabled = false;
  if (m) { if (m.complete && m.naturalWidth) { if (m.naturalWidth !== w * 2) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; } const s = Math.max(w / m.naturalWidth, h / m.naturalHeight), a = w / s, b = h / s; c.drawImage(m, (m.naturalWidth - a) / 2, (m.naturalHeight - b) / 2, a, b, x, y, w, h); } }
  else {
    p(x, y, w, h, R[1]);
    const t = teikning(art), l = Math.min(w, h), n = l >= 46 ? 48 : l >= 34 ? 36 : 24, tx = x + Math.round((w - n) / 2), ty = y + Math.round((h - n) / 2);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.save(); c.globalAlpha = .22; c.filter = 'brightness(0)'; c.drawImage(t, tx + 2, ty + 2, n, n); c.restore(); c.drawImage(t, tx, ty, n, n); c.restore();
  }
}
// Framvindan á ★-spili: gullkubbar og ein stjarna fyrir hvert þrep sem er búið
function framKubbar(c, x, y, w, f) {
  const { p } = malari(c), [n, er, stj, naest, buid] = f.fr, b = (w - 1) / n; p(x, y, w, 5, BLEK);
  for (let i = 0; i < n; i++) { const a = x + 1 + Math.round(i * b), v = x + Math.round((i + 1) * b) - a, L = i < er ? ['#ffd95e', '#fff6c8', '#c98a24'] : i === er && naest ? ['#a8813a', '#d8b56a', '#6d4f22'] : ['#4a3a30', '#584538', '#3a2c26']; p(a, y + 1, v, 3, L[0]); p(a, y + 1, v, 1, L[1]); p(a, y + 3, v, 1, L[2]); }
}
function framStjornur(c, x, y, n) {
  const { p } = malari(c), K = ['...#...', '..###..', '#######', '.#####.', '.##.##.']; 
  for (let k = 0; k < n; k++) { const hver = fn => K.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '#') fn(x - k * 9 + i, y + j); })); hver((a, b) => { p(a - 1, b, 3, 1, BLEK); p(a, b - 1, 1, 3, BLEK); }); hver((a, b) => p(a, b, 1, 1, b === y ? '#fff6c8' : '#ffd95e')); }
}
const GERDIR = {
  // STÆRÐIR (í pixlum, sýnt í 2×): spilið 52×76, myndin 46×38 á (3,3) (skráin sjálf má vera 92×76), talan þekur 15×15 í efra vinstra horni myndarinnar.
  // Sama mynd er notuð óskorin og í 1:1 alls staðar (hönd, borð og sími).
  spil(c, w, h, f) {
    const { p, rk } = malari(c), R = LJOS[f.g], gh = f.mynd ? h - 6 : h - 38;
    rk(0, 0, w, h, 4, BLEK); const G = GRUNNUR[f.g]; rk(1, 1, w - 2, h - 2, 3, G[0]); p(4, 1, w - 8, 1, G[1]); p(4, h - 2, w - 8, 1, G[2]);
    gluggi(c, 3, 3, w - 6, gh, R, f.art);
    if (f.fr) { framKubbar(c, 3, f.mynd ? h - 8 : gh + 1, w - 6, f); framStjornur(c, w - 12, 5, f.fr[2]); }
  },
  raema(c, w, h, f) {
    const { p, rk } = malari(c), R = LJOS[f.g]; rk(0, 0, w, h, 4, BLEK); const G = GRUNNUR[f.g]; rk(1, 1, w - 2, h - 2, 3, G[0]); p(4, 1, w - 8, 1, G[1]); p(4, h - 2, w - 8, 1, G[2]);
    rk(1, 1, 15, h - 2, 3, R[1]); p(8, 1, 8, h - 2, R[1]); p(16, 1, 1, h - 2, BLEK);
    if (f.fr) framKubbar(c, 17, h - 7, w - 20, f);
  },
  hnappur(c, w, h, f) { const { rk } = malari(c); rk(0, 0, w, h, 2, BLEK); rk(0, 0, w - 1, h - 1, 2, LJOS[f.g][1]); },
  hola(c, w, h, f) { const { p, rk } = malari(c); { const l = f.bord ? 'rgba(160,190,175,.28)' : '#a8946b'; rk(0, 0, w, h, 4, f.bord ? 'rgba(4,14,12,.25)' : 'rgba(120,95,55,.12)'); for (let x = 5; x < w - 6; x += 6) { p(x, 0, 3, 1, l); p(x, h - 1, 3, 1, l); } for (let y = 5; y < h - 6; y += 6) { p(0, y, 1, 3, l); p(w - 1, y, 1, 3, l); } return; } rk(0, 0, w, h, 4, 'rgba(14,7,8,.28)'); for (let x = 5; x < w - 6; x += 6) { p(x, 0, 3, 1, 'rgba(240,220,180,.3)'); p(x, h - 1, 3, 1, 'rgba(240,220,180,.3)'); } for (let y = 5; y < h - 6; y += 6) { p(0, y, 1, 3, 'rgba(240,220,180,.3)'); p(w - 1, y, 1, 3, 'rgba(240,220,180,.3)'); } },


  andlit(c, w, h, f) {
    c.imageSmoothingEnabled = false; const m = MYNDIR[f.art]; if (m) { if (m.complete && m.naturalWidth) c.drawImage(m, (m.naturalWidth - m.naturalHeight) / 2, 0, m.naturalHeight, m.naturalHeight, 0, 0, w, h); } else c.drawImage(teikning(f.art), 0, 0, w, h);
    const s = w / 36, S = [[[20, 0], [17, 6], [22, 11], [16, 17], [20, 22]], [[36, 13], [28, 16], [25, 22], [16, 17], [8, 21], [0, 19]], [[20, 22], [14, 27], [17, 36], [25, 22], [31, 29], [36, 31]]];
    for (let k = 0; k < f.brot; k++) for (let i = 1; i < S[k].length; i++) { const [a, b] = S[k][i - 1], [x, y] = S[k][i], n = 24; for (let j = 0; j <= n; j++) { const q = Math.round((a + (x - a) * j / n) * s), z = Math.round((b + (y - b) * j / n) * s), st = f.brot > k + 1 ? 3 : 2; c.clearRect(q, z, st, st); } }
  },
  bref(c, w, h, f) {      // pappír með klemmu og línum
    const { p, rk, di } = malari(c), t = f.klemma ? 4 : 0; rk(3, t + 3, w - 3, h - t - 3, 2, 'rgba(10,4,6,.45)'); rk(0, t, w - 3, h - t - 3, 2, INK);
    di(1, t + 1, w - 5, h - t - 5, 1, ['#d9c08e', '#e8d3a6', '#f3e4c0', '#f9f0d6'], (u, v) => 1.05 - Math.max(Math.abs(u - .5) * 1.5 - .3, v * .8 - .25, 0));
    for (let y = t + 9; y < h - 8; y += 8) p(4, y, w - 11, 1, 'rgba(160,120,70,.14)');
    if (f.klemma) { const m = (w >> 1) - 15; rk(m, 0, 28, 9, 2, INK); di(m + 1, 1, 26, 7, 1, RAMP.N.slice(1), (u, v) => .95 - v * .8); rk(m + 11, 2, 6, 4, 1, INK); }
  },
  taska: teiknaTosku,
  gull(c, w, h, f) { const { p, rk } = malari(c), K = f.dautt ? ['#3a2c26', '#4d3d34', '#5c4a3f'] : ['#8f6a34', '#d8b56a', '#ecd294']; rk(0, 0, w, h, 4, BLEK); rk(1, 4, w - 2, h - 5, 3, K[0]); rk(1, 1, w - 2, h - 5, 3, K[1]); p(4, 1, w - 8, 1, K[2]); }
};
function flot(e, gerd, f = {}) { e.classList.add('f'); e._f = [gerd, f]; return e; }
function klaeda(rot) {
  const strigi = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  rot.querySelectorAll('.f').forEach(e => {
    const w = Math.round(e.offsetWidth / 2), h = Math.round(e.offsetHeight / 2), [g, f] = e._f; if (!w || !h) return;
    const l = [g, w, h, JSON.stringify(f)].join();
    if (!FLOT[l]) { FLOT[l] = strigi(w * 2, h * 2); const c = FLOT[l].getContext('2d'); c.scale(2, 2); GERDIR[g](c, w, h, f); }   // full upplausn, svo myndir á spilum haldist skarpar
    const cv = strigi(w * 2, h * 2); cv.className = 'fl'; cv.getContext('2d').drawImage(FLOT[l], 0, 0); cv.style.width = w * 2 + 'px'; cv.style.height = h * 2 + 'px';
    const g0 = e.querySelector(':scope > .fl'); if (g0) g0.remove(); e.prepend(cv);
  });
}
// Tákn fyrir tíma dags (sama snið og TAKN)
Object.assign(TAKN, {
  t0: ['#ff9d3c', '.........|....#....|.#.....#.|...###...|..#####..|.##ooo##.|#########|.........|.#######.'],
  t1: ['#ffd23c', '....#....|.#.....#.|...###...|..#ooo#..|#.#ooo#.#|..#ooo#..|...###...|.#.....#.|....#....'],
  t2: ['#f06a3c', '.........|...###...|..#####..|.##ooo##.|.#ooooo#.|#########|.........|..#####..|...###...'],
  t3: ['#9fb4ff', '...####..|..##.....|.##....o.|.##......|.##...o..|.##......|..##...#.|...#####.|.........']
});
// Tákn fyrir Traust og aðlögun spils: hús (umhverfi), skiptilykill (iðja), manneskja (færni)
Object.assign(TAKN, {
  traust: ['#d94a5c', '.........|.##...##.|####.####|#o#######|#########|.#######.|..#####..|...###...|....#....'],
  a0: ['#7fd3ff', '....#....|...###...|..#####..|.#######.|#########|.#######.|.###o###.|.##ooo##.|.##ooo##.'],
  a1: ['#ffc86b', '..##.....|...##....|#..##....|####.....|.######..|....####.|.....####|......##.|.........'],
  a2: ['#b9f08a', '...###...|...###...|...###...|....#....|.#######.|#.#####.#|..#####..|..##.##..|..##.##..']
});

// ============================================================================
// Agnir, hringir, geislar og blossar á einum pixlastriga ofan á öllu
// ============================================================================
const fx = { a: [], hopp: 0, gangur: false, sidast: 0 };
const midja = e => { const r = e.getBoundingClientRect(), s = $('sida').getBoundingClientRect(), k = +$('sida').style.zoom || 1; return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k, w: r.width / k, h: r.height / k }; };
function agnir(x, y, n, o = {}) {
  if (rolegt) return; const { litir = ['#fff6c8', '#ffd54a', '#ee983e'], hradi = 160, upp = 60, dy = 420, lif = .7, st = 2, bx = 0, by = 0, stefna = null, dreif = Math.PI * 2 } = o;
  for (let i = 0; i < n; i++) { const h = stefna == null ? Math.random() * Math.PI * 2 : stefna + (Math.random() - .5) * dreif, v = hradi * (.35 + Math.random() * .75); fx.a.push({ g: 'ogn', x: (x + (Math.random() - .5) * bx) / 2, y: (y + (Math.random() - .5) * by) / 2, vx: Math.cos(h) * v / 2, vy: Math.sin(h) * v / 2 - upp / 2, dy: dy / 2, t: 0, lif: lif * (.6 + Math.random() * .6), st: Math.ceil(st * (.5 + Math.random())), l: litir[Math.floor(Math.random() * litir.length)] }); }
  keyra();
}
function hringur(x, y, l, r = 300, lif = .4, th = 5) { if (rolegt) return; fx.a.push({ g: 'hringur', x: x / 2, y: y / 2, r: r / 2, t: 0, lif, l, th }); keyra(); }
function geislar(x, y, l, lif = 1.2, r = 700) { if (rolegt) return; fx.a.unshift({ g: 'geislar', x: x / 2, y: y / 2, t: 0, lif, l, r: r / 2 }); keyra(); }
function blossi(l, a = .7, lif = .22) { if (rolegt) return; fx.a.push({ g: 'blossi', t: 0, lif, l, a }); keyra(); }
function keyra() { if (!fx.gangur) { fx.gangur = true; fx.sidast = performance.now(); requestAnimationFrame(fxLykkja); } }
function fxLykkja(nu) {
  const cv = $('fx'), c = cv.getContext('2d'), dt = Math.min(.05, Math.max(0, nu - fx.sidast) / 1000); fx.sidast = nu; c.clearRect(0, 0, cv.width, cv.height);
  fx.a = fx.a.filter(a => (a.t += dt) < a.lif);
  for (const a of fx.a) {
    const u = a.t / a.lif; c.fillStyle = a.l;
    if (a.g === 'ogn') { a.vy += a.dy * dt; a.x += a.vx * dt; a.y += a.vy * dt; const s = u > .7 ? Math.max(1, a.st - 1) : a.st; c.fillRect(Math.round(a.x), Math.round(a.y), s, s); }
    else if (a.g === 'hringur') { const e = 1 - (1 - u) ** 3, r = a.r * e, th = Math.max(1, Math.round(a.th * (1 - u))), n = Math.ceil(r * 5); for (let i = 0; i < n; i++) { const h = i / n * Math.PI * 2; if (u > .5 && (i >> 1) % 2) continue; c.fillRect(Math.round(a.x + Math.cos(h) * r), Math.round(a.y + Math.sin(h) * r * .8), th, th); } }
    else if (a.g === 'geislar') { c.globalAlpha = Math.min(1, a.t * 8) * (u > .7 ? (1 - u) / .3 : 1) * .34; const s = Math.floor(a.t * 14) / 14 * .5, r = a.r; for (let i = 0; i < 12; i++) { const h = s + i * Math.PI / 6; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + Math.cos(h) * r, a.y + Math.sin(h) * r); c.lineTo(a.x + Math.cos(h + .24) * r, a.y + Math.sin(h + .24) * r); c.fill(); } c.globalAlpha = 1; }
    else { c.globalAlpha = a.a * Math.ceil((1 - u) * 5) / 5; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; }
  }
  if (fx.hopp > 0) { fx.hopp = Math.max(0, fx.hopp - dt); mala(); }
  if (fx.a.length || fx.hopp > 0) requestAnimationFrame(fxLykkja); else { fx.gangur = false; c.clearRect(0, 0, cv.width, cv.height); }
}
function hrista(px, ms = 260) {
  if (rolegt) return; const n = Math.round(ms / 28), k = [{ transform: 'none' }];
  for (let i = 0; i < n; i++) { const a = px * (1 - i / n); k.push({ transform: `translate(${(i % 2 ? 1 : -1) * a * (.6 + Math.random() * .4)}px, ${(Math.random() - .5) * a * 1.6}px)` }); }
  k.push({ transform: 'none' }); $('hreyf').animate(k, { duration: ms, easing: 'steps(1)' }); try { if (navigator.vibrate) navigator.vibrate(Math.min(60, px * 4)); } catch (e) {}
}
const hoppa = (e, st = 1.25, ms = 220, y = -10) => { if (!rolegt && e) e.animate([{ scale: '1', translate: '0 0' }, { scale: String(st), translate: `0 ${y}px`, offset: .3 }, { scale: '.96', translate: '0 2px', offset: .7 }, { scale: '1', translate: '0 0' }], { duration: ms, easing: 'ease-out' }); };

// ============================================================================
// Hljóð: högg, suð og nótur með dálitlu bergmáli
// ============================================================================
const hl = { c: null };
function hljodkerfi() {
  if (muted || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return null;
  try {
    if (!hl.c) {
      const c = hl.c = new (window.AudioContext || window.webkitAudioContext)(), th = c.createDynamicsCompressor(); hl.ut = c.createGain(); hl.ut.gain.value = .55; hl.ut.connect(th); th.connect(c.destination);
      const d = c.createDelay(), f = c.createGain(), s = c.createBiquadFilter(); hl.berg = c.createGain(); hl.berg.gain.value = .3; d.delayTime.value = .13; f.gain.value = .38; s.type = 'lowpass'; s.frequency.value = 2600; hl.berg.connect(d); d.connect(s); s.connect(f); f.connect(d); s.connect(hl.ut);
      const b = hl.sud = c.createBuffer(1, c.sampleRate, c.sampleRate), g = b.getChannelData(0); for (let i = 0; i < g.length; i++) g[i] = Math.random() * 2 - 1;
    }
    if (hl.c.state === 'suspended') hl.c.resume(); return hl.c;
  } catch (e) { return null; }
}
function nota(f, { t = 'triangle', d = .16, v = .2, b = 0, til = null, berg = true } = {}) {
  const c = hljodkerfi(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + b; o.type = t; o.frequency.setValueAtTime(f, n); if (til) o.frequency.exponentialRampToValueAtTime(til, n + d);
  g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g); g.connect(hl.ut); if (berg) g.connect(hl.berg); o.start(n); o.stop(n + d + .02);
}
function sud(d = .1, v = .2, f = 1800, { b = 0, til = null, t = 'bandpass' } = {}) {
  const c = hljodkerfi(); if (!c) return; const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(), n = c.currentTime + b; s.buffer = hl.sud; q.type = t; q.frequency.setValueAtTime(f, n); if (til) q.frequency.exponentialRampToValueAtTime(til, n + d); q.Q.value = .8;
  g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); s.connect(q); q.connect(g); g.connect(hl.ut); s.start(n, Math.random() * .5, d + .02);
}
const SKALI = [0, 2, 4, 7, 9], hz = n => 261.63 * Math.pow(2, (SKALI[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);   // fimmtónaskali, hljómar alltaf saman
const HLJ = {
  taka: () => { sud(.05, .12, 3200); nota(420, { d: .06, v: .08, til: 620 }); },
  lenda: () => { nota(150, { t: 'sine', d: .13, v: .5, til: 55, berg: false }); sud(.06, .3, 900); },
  skila: () => { sud(.09, .12, 2600, { til: 900 }); nota(360, { d: .08, v: .08, til: 220 }); },
  spil: i => { sud(.045, .16, 2400 + i * 180); },
  tilbuid: () => { [5, 7, 9].forEach((n, i) => nota(hz(n), { b: i * .05, v: .13, d: .3 })); },
  nei: () => { nota(140, { t: 'square', d: .09, v: .1, til: 100 }); nota(120, { t: 'square', d: .1, v: .1, b: .09, til: 80 }); },
  steinn: n => { nota(hz(n), { v: .2, d: .15 }); nota(hz(n) * 2, { t: 'square', v: .025, d: .07 }); sud(.025, .14, 4200); },
  sog: () => sud(.5, .14, 300, { til: 4200 }),
  bumm: st => { nota(170, { t: 'sine', d: .5, v: .95, til: 34, berg: false }); sud(.32, .5, 2600, { til: 200, t: 'lowpass' }); [0, 2, 4, 5, 7, 10].forEach((n, i) => { nota(hz(n + st), { b: .03 + i * .045, v: .2, d: .55 }); nota(hz(n + st + 5), { b: .03 + i * .045, t: 'square', v: .022, d: .3 }); }); },
  naestum: () => { nota(150, { t: 'sine', d: .3, v: .6, til: 48, berg: false }); [0, 2, 4, 7].forEach((n, i) => nota(hz(n), { b: i * .06, v: .18, d: .4 })); },
  lett: () => { nota(420, { d: .5, v: .2, til: 130 }); sud(.4, .1, 1800, { til: 300 }); },
  brot: () => { nota(120, { t: 'sine', d: .6, v: .95, til: 28, berg: false }); sud(.5, .55, 1200, { til: 120, t: 'lowpass' }); nota(196, { t: 'sawtooth', d: .4, v: .13, til: 92 }); nota(185, { t: 'sawtooth', d: .4, v: .13, til: 87 }); },
  flug: () => sud(.3, .14, 700, { til: 3400 }),
  stig: n => { nota(hz(n), { v: .17, d: .11 }); nota(hz(n) * 2, { t: 'square', v: .018, d: .06 }); },
  mol: (j, n) => { sud(.05, .3, 1500 + j * 130); nota(180 + j * 8, { t: 'sine', d: .07, v: .38, til: 80, berg: false }); nota(hz(Math.min(15, 3 + Math.round(j * 12 / Math.max(8, n)))), { v: .13, d: .1 }); },
  hogg: a => { nota(200, { t: 'sine', d: .34, v: .95, til: 38, berg: false }); sud(.2, .3 + a * .3, 3000, { til: 400 }); nota(90, { t: 'square', d: .12, v: .12, til: 45, berg: false }); },
  threp: () => { [0, 4, 7, 10, 12, 14].forEach((n, i) => { nota(hz(n), { b: i * .075, v: .22, d: .5 }); nota(hz(n) * 1.5, { b: i * .075, v: .07, d: .4 }); }); sud(.7, .08, 5000, { b: .3, til: 9000 }); },
  sigur: () => { [0, 2, 4, 5, 4, 5, 7, 10].forEach((n, i) => { nota(hz(n), { b: i * .1, v: .24, d: i === 7 ? 1 : .28 }); nota(hz(n - 5), { b: i * .1, t: 'square', v: .04, d: .2 }); }); nota(65, { t: 'sine', b: .7, d: .8, v: .7, berg: false }); }
};

// ============================================================================
// Senan: veggurinn, skjólstæðingurinn og borðið úr eflingartímanum
// ============================================================================
let sena = null;
const BIRTA = ['rgba(255,190,110,.04)', 'rgba(0,0,0,0)', 'rgba(255,96,40,.09)', 'rgba(30,40,130,.17)'];   // litur ljóssins eftir tíma dags
// Bráðabirgða: bakgrunnur persónunnar (teiknaður í Aseprite) kemur í stað veggjarins og gluggans
const virkt = () => !!(S && S.phase === 'table' && S.tv2 && S.tv2.v4);
const timi = () => Math.min(3, S.tv2.playIdx);
// Dagbókin á grænum dúk. r = { m: kjölur, a: efri brún, b: neðri brún, L: breidd síðu, ein: aðeins hægri síðan sést } í pixlum senunnar
function teiknaBokina(W, H, r) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), { p, rk } = malari(c), { m, a, b, L, ein, lagt = ligg } = r;
  p(0, 0, W, H, '#16302a'); for (let y = 3; y < H; y += 6) for (let x = (y / 6 & 1) ? 1 : 4; x < W; x += 6) p(x, y, 1, 1, '#1c3a33');
  // Opin, þykk bók. Kjölurinn er teiknaður pixil fyrir pixil í KJOLUR (d = 0 er fellingin, spegluð til vinstri; síðasti stafurinn endurtekst út síðuna).
  // Efri bitinn festist við efri brún síðunnar, neðri bitinn við þá neðri og miðjan endurtekst á milli, svo hann skalast án þess að bjagast.
  const NB = 8, B = b, LIT = { f: '#a08560', o: '#2a1012', k: '#4a171d', w: '#6a2429', r: '#943a36', l: '#b04a42', t: '#7a6240', s: '#a88a5e', F: '#bda677', T: '#d6c08f', S: '#d8c495', R: '#e9d9b1', Q: '#f1e4c4', P: '#f7ecd4', '.': '#16302a' };
  const KJOLUR = {
    uppi: ['..............oo', '............oowl', 'oooooooooooowwwr', 'llllllllllwwwwt', 'wwwwwwwwwwwwttSSRRRRQQP', 'wwwwwwwwwtttSRQQQQPQP', 'wwwwwwtttSRQRQQQQQQPQP', 'wwwwttSRRQRQQQQQQQPQP', 'wwttSRRRQRQQQQQQQQQPQP', 'wtSSRRRRRQRQQQQQQQPQP', 'tSSRRRRRQRQQQQQQQQQPQP'],   // kjölurinn er 28 px breiður (d < 14) bæði uppi og niðri
    midja: ['fSSRRRRRRQRQQQQQQQPQP', 'fSSRRRRRQRQQQQQQQQQPQP'],
    nidri: ['fSSRRRRRRQRQQQQQQQQQQQQQF', 'fSSSRRRRQRQQQQQQQQsssssssT', 'fSSSRRRRRQRQQsssssTTTTTTTs', 'fSSSRRRRSssssTTTTTFssssssT', 'fSSSRSssTTTTTsssssTTTTTTTs', 'fSSSssTTTssssTTTTTsssssssT', 'tttsTTsssTTTTsssssTTTTTTTs', 'tttttssTTsssTTTTTTF', 'kkkkttttssTTTTTw', 'kkkkkkwtttTTtttwwwwwwwwr', 'kkkkkkkkkttkwwwr', 'wwwwwwwkkkkkwrrrrl', 'wwwwwwwwwwwwrrrw', 'wwwwwwwwwwllw', 'rrrrrrllllrrwwo', 'wwwwwwwwwwwwoo ', 'oooooooooooo '] };
  const HORN = [5, 3, 2, 1, 1], t0 = Math.max(0, a - 4), b0 = B + 7, x0 = ein ? -12 : m - L - 11, bk = m + L + 11 - x0;
  const kassi = (x, y, w, h, r, l) => { for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j), i = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - .5) ** 2)) : 0; p(x + i, y + j, w - i * 2, 1, l); } };   // rúnnuð horn
  kassi(x0 + 4, t0 + 6, bk, b0 - t0, 7, '#0c1d19');
  kassi(x0, t0, bk, b0 - t0, 7, LIT.o); kassi(x0 + 1, t0 + 1, bk - 2, b0 - t0 - 2, 6, LIT.w); kassi(x0 + 1, t0 + 1, bk - 2, b0 - t0 - 4, 6, LIT.l); kassi(x0 + 2, t0 + 2, bk - 3, b0 - t0 - 6, 6, LIT.r);
  for (let i = 0; i < 46; i++) { const q = x0 + 9 + (i * i * 7 + i * 31) % (bk - 18), w = 1 + i % 4; p(q, i % 2 ? b0 - 5 : t0 + 1, w, 1, i % 2 ? LIT.l : '#c8655a'); }                 // slit á brúnunum
  const KANT = [LIT.F, LIT.T, LIT.s, LIT.T, LIT.s, LIT.T, LIT.s, LIT.F];
  for (const s of ein ? [1] : [-1, 1]) {
    const X = d => s > 0 ? m + d : m - 1 - d, E = k => L + Math.ceil(k * 6 / NB), horn = (d, k) => HORN[E(k) - 1 - d] || 0, ofan = d => d < L ? 0 : 2 + Math.round((d - L) * 1.4);
    for (let d = 0; d < E(NB); d++) p(X(d), a + ofan(d), 1, B + 1 - horn(d, NB) - a - ofan(d), LIT.w);                            // skuggi bunkans á kápuna
    for (let k = NB; k > 0; k--) {                                                    // blaðkantarnir
      for (let d = 0; d < E(k); d++) p(X(d), a + ofan(d), 1, B - NB + k - horn(d, k) - a - ofan(d), KANT[k - 1]);
      if (k === 4 && s < 0) {                                                         // merkisborðinn stingst út á milli blaða á vinstri síðunni
        const q = X(Math.round(L * .75)), y = B - 4, e = lagt ? 9 : 17; p(q - 1, y, 9, e, '#12303a'); p(q, y, 7, e, '#2f7286'); p(q, y, 2, e, '#4f97a8'); p(q, y + e, 2, 3, '#4f97a8'); p(q + 5, y + e, 2, 3, '#2f7286'); p(q + 2, y + e, 1, 1, '#2f7286'); p(q + 4, y + e, 1, 1, '#2f7286'); p(q - 1, y + e, 1, 3, '#12303a'); p(q + 7, y + e, 1, 3, '#12303a');
      }
    }
    const brot = lagt || s < 0 ? 0 : 9, N = B - NB;                                            // uppbrett horn, aðeins á hægri síðunni
    for (let d = 0; d < L; d++) {
      const h = brot ? Math.max(0, horn(d, 0) ? 1 : 0, brot - (L - 1 - d)) : horn(d, 0), n = N - h;
      p(X(d), a, 1, n - a, LIT.P); if (brot && h) p(X(d), n, 1, h, '#d9c79a');         // blaðið undir sést við brotið
      p(X(d), a - 1, 1, 1, LIT.t); if (d === L - 1) p(X(d), a, 1, n - a, '#fffaea');
      if (d > 24 && d < L - 4) for (let j = 27; j < N - a - 5; j += 11) p(X(d), a + j, 1, 1, '#eee0c0');
    }
    if (brot) for (let i = 0; i < brot; i++) { const d = L - brot + i, y = N - i - 1; p(X(d), y - (brot - i) + 1, 1, brot - i, '#fffaea'); p(X(d), y + 1, 1, 1, '#a89162'); p(X(d), N - brot, 1, 1, '#cfbc8e'); if (!i) p(X(d), N - brot, 1, brot, '#cfbc8e'); }
    if (!ein) {
      const rod = (l, y, D) => { for (let d = 0; d < D; d++) { const z = l[Math.min(d, l.length - 1)]; if (z !== ' ') p(X(d), y, 1, 1, LIT[s < 0 && !d && z === 'f' ? 'S' : z]); } };
      for (let y = a; y < N; y++) rod(KJOLUR.midja[y & 1], y, 24);
      KJOLUR.uppi.forEach((l, i) => rod(l, a - 4 + i, 34)); KJOLUR.nidri.forEach((l, i) => rod(l, N + i, 34));
    }
  }
  if (!ein) for (let i = 0, y0 = a + 8, bil = (B - NB + 5 - y0 - 20) / 6; i < 5; i++) {   // bindingin: fimm lítil spor með jöfnu bili
    const y = y0 + Math.round(bil * (i + 1)) + i * 4; p(m - 1, y, 2, 3, LIT.R); p(m - 1, y + 3, 2, 1, LIT.s);
  }
  return cv;
}
// Herbergið: upprunalega senan af gamla borðinu, þar sem sést í allt rýmið
function malaRymi() {
  const cv = $('rymi'); if (!cv) return;
  const [w, h] = simi ? [Math.max(230, $("talbil").clientWidth - 8), 138] : ligg ? [226, 122] : [408, 160];
  if (!cv._t) { cv._t = 1; cv.getBoundingClientRect = () => ({ width: w, height: h }); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  drawWorkshopStage(cv, timi(), getTableClientMood(), blTick === 0);
}
// Bjargráðataskan
function teiknaTosku(c, w, h, f) {
  const { p, rk } = malari(c), K = f.dautt ? ['#2b4a44', '#38605a', '#4a746d', '#6e8078'] : ['#a3542a', '#cf7434', '#eb9a55', '#ffd36b'], litil = h < 30, W = litil ? 20 : 46, H = litil ? 14 : 24, x = litil ? 3 : (w - W) >> 1, y = litil ? 6 : 10;
  const hx = x + (W >> 1), hb = litil ? 4 : 9; rk(hx - hb, y - (litil ? 4 : 8), hb * 2, 12, 3, '#1b0f0c'); rk(hx - hb + 1, y - (litil ? 3 : 7), hb * 2 - 2, 12, 2, K[0]); rk(hx - hb + (litil ? 2 : 4), y - (litil ? 2 : 4), hb * 2 - (litil ? 4 : 8), 9, 1, '#16302a');
  rk(x + 2, y + 3, W, H, 3, 'rgba(4,12,10,.5)'); rk(x, y, W, H, 3, '#1b0f0c'); rk(x + 1, y + 1, W - 2, H - 2, 2, K[1]); p(x + 3, y + 1, W - 6, 1, K[2]); const l = y + Math.round(H * .42); p(x + 1, l, W - 2, 1, '#1b0f0c'); p(x + 1, l + 1, W - 2, 1, K[2]); p(x + 2, y + H - 4, W - 4, 2, K[0]);
  if (litil) { p(hx - 2, l - 1, 4, 4, '#1b0f0c'); p(hx - 1, l, 2, 2, K[3]); return; }
  for (const q of [x + 8, x + W - 13]) { p(q, l - 3, 5, 7, '#1b0f0c'); p(q + 1, l - 2, 3, 5, K[3]); p(q + 1, l - 2, 3, 1, '#fff1c0'); }
  ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') p(hx - 3 + i, l + 3 + j, 1, 1, '#fff3da'); }));
}
let talSidast = '', talTimi = 0;
function byggjaSenu(yfCss, cxCss) {
  const W = Math.ceil($('sida').clientWidth / 2), H = Math.ceil($('sida').clientHeight / 2), e = parseFloat($('sida').style.getPropertyValue('--e')) || 0, x0 = Math.round($('inni').offsetLeft / 2);
  for (const id of ['cv', 'fx']) { const cv = $(id); cv.width = W; cv.height = H; cv.style.width = W * 2 + 'px'; cv.style.height = H * 2 + 'px'; }
  const r = simi ? { m: 0, a: ($('haus').offsetTop - 9) >> 1, b: ($('bru').offsetTop + $('bru').offsetHeight + 5) >> 1, L: W - 12, ein: true } : ligg ? { m: x0 + 242, a: 3, b: 131, L: 236 } : { m: x0 + 320, a: Math.round((198 + e * .3) / 2), b: Math.round((504 + e * .72) / 2), L: 296 };
  sena = { c: $('cv').getContext('2d'), bord: teiknaBokina(W, H, r), yf: Math.round(yfCss / 2) }; mala();
}
function mala() {
  if (!sena || !virkt()) return;
  const c = sena.c; c.drawImage(sena.bord, 0, 0); c.fillStyle = BIRTA[timi()]; c.fillRect(0, 0, c.canvas.width, c.canvas.height);          // birta dagsins yfir bókina og dúkinn
  malaRymi();
}

// ============================================================================
// Skjárinn
// ============================================================================
const el = (merki, kl, html) => { const e = document.createElement(merki); if (kl) e.className = kl; if (html != null) e.innerHTML = html; return e; };
const ADL_TAKN = { env: 'a0', occ: 'a1', person: 'a2' };
const ohentugt = s => isCardMismatch(CARDS[s.id], s) && ((S && S.testedMismatches) || []).includes(s.id);
const svidHtml = s => gerd(s) === 'X' ? 'Hverfur við PASSAR' : ohentugt(s) ? '<em>Óhentugt</em>' : takn(CARDS[s.id].domain) + DOM_META[CARDS[s.id].domain].short;
const lengd = n => /[^\s-]{13,}/.test(n) ? ' class="mjott"' : n.length > 23 ? ' class="langt"' : '';
const spilNafn = s => (stjarna(s) ? '★ ' : '') + heiti(s);
function spilEl(s, smellt, ihond, stor) {
  const d = CARDS[s.id], g = gerd(s), n = g === 'X' ? '✕' : gildi(s), br = g !== 'X' && n !== grunnur(s) ? ' br' : '', e = el('button', 'sp ' + g), nafn = spilNafn(s), fr = kubbar(s, S.tv2.val[g] === s.uid && !S.busy), at = adlogun(s);
  e.dataset.u = s.uid; e.title = d.desc || '';
  e.setAttribute('aria-label', `${nafn}, ${g === 'X' ? 'hindrun' : KASSAR[g].join(' ') + ' ' + n + ', ' + DOM_META[d.domain].short}${at ? ', ' + ADAPT_META[at].name : ''}${ohentugt(s) ? ', óhentugt' : ''}${fr ? fr[4] ? ', fullklárað' : `, framvinda ${fr[1]} af ${fr[0]}` : ''}`);
  const tala = `<b class="tala${br}">${n}</b>`, l = lengd(nafn);
  e.innerHTML = `${tala}${at ? `<span class="adl">${takn(ADL_TAKN[at])}</span>` : ''}<div class="txt"><span${l}>${nafn}</span><span class="sv">${svidHtml(s)}</span></div><div class="ro">${tala}<span${l}>${nafn}</span>${g !== 'X' ? takn(at ? ADL_TAKN[at] : d.domain) : ''}</div>`;
  if (ohentugt(s)) e.classList.add('oh');
  flot(e, simi && ihond ? 'raema' : 'spil', { g, art: d.art, gull: stjarna(s), mynd: (simi || ligg) && !ihond && !stor, fr });
  if (fr) e.classList.add('fr');
  if (!(simi && ihond)) flot(e.querySelector('.tala'), 'hnappur', { g });
  e.onclick = () => smellt(e); e.disabled = S.busy; return e;
}
// Spilið utan borðsins: sama teikning og letur, en kvarðast með stærð .vcard-kassans
function spjald(s, smellt, kl = '') {
  hladaMyndir();
  const d = CARDS[s.id], g = gerd(s), fr = S ? kubbar(s) : null, e = el('div', `vcard b4k ${g} ${kl}`), nafn = spilNafn(s), at = adlogun(s), cv = document.createElement('canvas');
  e.dataset.uid = s.uid; cv.width = 208; cv.height = 304;
  e.innerHTML = `<b class="b4k-tala">${g === 'X' ? '✕' : grunnur(s)}</b>${at ? `<i>${takn(ADL_TAKN[at])}</i>` : ''}<div class="b4k-txt${fr ? ' fr' : ''}"><span${lengd(nafn)}>${nafn}</span><span class="sv">${svidHtml(s)}</span></div>`;
  e.prepend(cv); teiknaTakn(e);
  const teikna = () => { const c = cv.getContext('2d'); c.setTransform(4, 0, 0, 4, 0, 0); c.clearRect(0, 0, 52, 76); GERDIR.spil(c, 52, 76, { g, art: d.art, gull: stjarna(s), fr }); c.save(); c.translate(3, 3); GERDIR.hnappur(c, 15, 15, { g }); c.restore(); };
  teikna(); const m = MYNDIR[d.art]; if (m && !m.complete) m.addEventListener('load', teikna, { once: true });
  e.onclick = smellt; return e;
}
function mohoHtml(m) {
  const auki = {}; m.xp.forEach(x => auki[x.svid] = (auki[x.svid] || 0) + mohostStig(x.n));
  return '<h2>MOHOST</h2>' + MOHOST_KEYS.map(k => {
    const a = mork01(S.mohost[k]), b = S.busy ? a : mork01(Math.min(Math.max(a, getDailyMohostCap(k)), a + (auki[k] || 0))), st = mohoLevel(a).code;
    return `<div class="svid" data-k="${k}" style="--l:${DOM_META[k].col}">${takn(k)}<span>${DOM_META[k].short}</span><span class="v ${b > a ? 'p' : ''}">${b > a ? '+' + (b - a) : a}</span><span class="st ${st}">${st}</span><div class="stika"><i style="width:${a}%"></i>${b > a ? `<i class="ny" style="left:${a}%;width:${b - a}%"></i>` : ''}${MORK.map(x => `<u style="left:${x}%"></u>`).join('')}</div></div>`;
  }).join('');
}
function markHtml(m) {
  const tv = S.tv2, kl = i => i < tv.threyta ? 'a' : i > tv.threyta ? '' : !S.busy && m.ut === 'thungt' && !m.varid ? 'h' : tv.vorn > 0 || tv.zeroLoadNext ? 'v' : '';
  return `<div class="l"><span>Þreyta ${clientName('gen')}</span><small>${tv.zeroLoadNext ? 'þessi lota er varin' : tv.vorn > 0 ? 'varið einu sinni' : TOL.bakslag + ' = bakslag'}</small></div><div class="merkin">${Array.from({ length: TOL.bakslag }, (_, i) => `<b class="${kl(i)}"></b>`).join('')}</div>`;
}
const prosent = n => Math.round(n * 100) + '% XP';
// Það sem er virkt í þessari lotu (bjargráð, samstarf, meðbyr)
function virkni() {
  const tv = S.tv2, ut = [];
  if (tv.zeroLoadNext) ut.push('getur ekki orðið Of þung');
  if (tv.doubleDmgNext) ut.push('hefur fjórðungi meiri áhrif'); if (tv.playIdx >= TOL.lotur) ut.push('er stutt aukalota');
  if (naestumPassar([])) ut.push('Næstum telst PASSAR');
  return ut.length ? 'Þessi lota: ' + ut.join(' og ') : '';
}
function bruTexti(m) {
  const flokkur = { passar: 'gott', naestum: 'naer', lett: 'lett', thungt: 'thungt' }[m.ut] || '', v = virkni();
  const t = m.ut === 'passar' ? m.d ? ['Næstum telst PASSAR', 'Fullt XP'] : [`${m.p} + ${m.h} = ${m.w}`, 'Passar! Fullt XP']
    : m.ut === 'naestum' && m.d < -1 ? [`Vantar ${-m.d}, en bjargráðið ver lotuna`, `Næstum: ${prosent(m.hl)}`]
    : m.ut === 'naestum' ? [m.d > 0 ? '1 of mikið' : `Vantar ${-m.d}`, `Næstum: ${prosent(m.hl)}`]
    : m.ut === 'lett' ? [`${m.d} of mikið`, `Of létt: ${prosent(m.hl)}`]
    : m.ut === 'thungt' ? [`Vantar ${-m.d}`, `Of þungt: ${prosent(m.hl)}, ${m.varid ? 'þreytan varin' : '+1 þreyta'}`]
    : m.w && (m.p || m.h) ? [`Vantar ${Math.max(0, m.w - m.p - m.h)} til að passa`, simi ? '' : v]
    : m.w ? [v || `Þyngdin er ${m.w}. Finndu stuðning sem er jafn mikill.`, '']
    : m.p || m.h ? [`Stuðningur: ${m.p + m.h}`, v && !simi ? v : 'Veldu athöfn']
    : [v || (simi || ligg ? 'Eitt spil í hvern kassa. Stuðningur = þyngd.' : 'Veldu eitt spil í hvern kassa. Stuðningurinn á að vera jafn þyngdinni.'), ''];
  return `<div id="b4-brutxt" class="${flokkur}"><span>${t[0]}</span><span>${t[1]}</span></div>`;
}
function bruHtml(m) {
  const n = m.w || 12, bitar = Array.from({ length: n }, (_, i) => { const a = i < m.p, b = i >= n - m.h; return `<b style="--i:${i}" class="${a && b ? 'pp' : a ? 'p' : b ? 'h' : m.allt ? 'gat' : ''}"></b>`; }).join('');
  return `<div class="bitar ${m.ut === 'passar' ? 'passar' : ''}">${bitar}</div>${bruTexti(m)}`;
}

// --- Bjargráð og samkomulag ---------------------------------------------------
const bjargrad = () => getTableToolsForToday(S.tv2.challenge).visible;
const lausBjargrad = () => bjargrad().filter(t => !(S.usedToolsToday || []).includes(t.id));
const samkomulag = () => { const k = S.tv2.contract; return k && (k.terms || []).length ? k : null; };
function panelHtml() {
  const ch = S.tv2.challenge, k = samkomulag(), laus = lausBjargrad();
  const rod = t => {
    const buid = !laus.includes(t), passar = !buid && t.effect !== 'muteRule' && ch.ruleType !== 'none' && t.cmopLens && t.cmopLens === ch.cmopLens;
    return `<button class="bjarg" data-id="${t.id}" ${buid ? 'disabled' : ''}><span class="andlit"></span><b>${t.name}</b><small>${BJARGRAD[t.effect] || ''}${passar ? ' <em>Regla dagsins gildir ekki í þessari lotu.</em>' : ''}</small><i>${buid ? '✓ NOTAÐ' : '1× Á DAG'}</i></button>`;
  };
  const heilt = k && (S.tv2.maxLoadToday || 0) <= k.limit;
  const samn = k ? `<h2>Samkomulag</h2><p>${k.terms.map(t => (t.sacred ? '♥ ' : '• ') + t.name).join('<br>')}</p><p class="${heilt ? 'heilt' : 'rofid'}">${heilt ? 'Engin lota Of þung ✓' : '✗ Ein lota varð Of þung'}</p>` : '';
  return `<h2>Bjargráð</h2>${bjargrad().map(rod).join('') || '<p>Engin bjargráð í dag.</p>'}${samn}<button class="loka gull">Loka</button>`;
}
function panell(ja) {
  if (!virkt() || S.busy) return;
  opinn = ja; HLJ[ja ? 'taka' : 'skila'](); syna();
}
function notaBjargrad(id) {
  if (!virkt() || S.busy) return;
  const tv = S.tv2, t = lausBjargrad().find(x => x.id === id); if (!t) return;
  S.usedToolsToday.push(id); tv.meaningfulPlaysToday++;
  if (t.effect === 'zeroLoad') tv.zeroLoadNext = true;
  else if (t.effect === 'doubleDmg') tv.doubleDmgNext = true;
  else if (t.effect === 'muteRule') tv.ruleMutedAllDay = true;
  else if (t.effect === 'extraPlay') { tv.playsLeft++; tv.maxPlays++; }
  else if (t.effect === 'redraw') { const f = flokkur(); S.discard.push(...S.hand); S.hand = []; tv.val = { P: null, G: null, H: null }; gefa(HEPPNI.nySpil, f); }
  else if (tv.threyta > 0) tv.threyta--;
  else tv.vorn = Math.max(1, tv.vorn);
  if (t.cmopLens && t.cmopLens === tv.challenge.cmopLens) tv.ruleMuted = true;
  S.mood = 'thinking'; opinn = false; if (t.quote) tv.tal = an(t.quote);
  if (SFX.tool) SFX.tool();
  syna(); const b = midja($('bjarg')); agnir(b.x, b.y, 24, { litir: LITIR.H, hradi: 200, lif: .6 }); hoppa($({ cool: 'mark', muteRule: 'askorun' }[t.effect] || 'bjarg'), 1.12, 260, -6);
}

// Mælir rammann (ekki gluggann): sími ef hann er mjór, sími á hlið ef hann er lágur og breiður
function kvarda() {
  const R = rot(), rw = R.clientWidth, rh = R.clientHeight, pc = Math.min(rw / 1280, rh / 690); maeld = rw + 'x' + rh;
  simi = rw < 760 && rh > rw * .9; ligg = !simi && pc < .7;
  const k0 = Math.min(ligg ? 1.3 : 1.6, ligg ? Math.min(rw / 970, rh / 410) : simi ? Math.min(rw / 390, rh / 772) : pc);
  // Heilir pixlar: kvarðinn fer niður í næstu hálfu stærð ef það munar litlu, svo spil og letur verði jöfn
  const dpr = devicePixelRatio || 1, heil = Math.floor(k0 * 2 * dpr + .001) / 2 / dpr, k = !ligg && heil >= k0 * .85 ? heil : k0;
  const s = $('sida'), H = Math.ceil(rh / k);
  s.style.zoom = k; s.style.width = Math.ceil(rw / k) + 'px'; s.style.height = H + 'px'; s.className = 'bok ' + (simi ? 'simi' : ligg ? 'ligg' : 'pc');
  s.style.setProperty('--e', (simi || ligg ? 0 : Math.min(130, Math.max(0, H - 690))) + 'px');
}
function syna(allt) {
  if (allt) kvarda();
  const tv = S.tv2, m = meta(), inni = $('inni'), ch = tv.challenge, t0 = timi(); inni.textContent = ''; inni.className = '';
  const baeta = (id, kl, html, merki = 'div') => { const e = el(merki, kl, html); e.id = 'b4-' + id; inni.append(e); return e; };
  const haus = baeta('haus', '', `<h1>Dagbók ${clientName('gen')}</h1><div class="flipar" aria-label="Dagur ${S.day} af ${S.maxDays}">${Array.from({ length: S.maxDays }, (_, i) => `<b class="${i + 1 < S.day ? 'buid' : i + 1 === S.day ? 'nu' : ''}">${i + 1}</b>`).join('')}</div><button class="traust" aria-label="Traust ${mork01(S.trust)}%">${takn('traust')}${simi || ligg ? '' : 'Traust '}${mork01(S.trust)}%</button><div class="timar">${TIMAR.map((t, i) => `<span class="${i < t0 ? 'buid' : i === t0 ? 'nu' : ''}">${takn('t' + i)}${tv.saga[i] ? `<em class="${tv.saga[i]}">${{ passar: 'Passaði', naestum: 'Næstum', lett: 'Of létt', thungt: 'Of þungt' }[tv.saga[i]]}</em>` : simi || ligg ? TIMAR_S[i] : t + ' ' + TIMAR_S[i]}</span>`).join('')}</div>`, 'header');
  haus.querySelector('.traust').onclick = () => openHelp('trust');
  const as = baeta('askorun', ch.name.length > 24 ? 'langt' : '', `<strong>Áskorun dagsins</strong><h2></h2><span class="regla ${ch.ruleType !== 'none' && !reglaVirk() ? 'af' : ''}">${reglaTexti()}</span><div id="b4-lif"></div>`);
  as.querySelector('h2').textContent = ch.name;
  const tb = baeta('talbil', '', ''), bl = el('div', 'bl'); bl.textContent = tv.tal; bl.hidden = !tv.tal; { const ry = el('canvas'); ry.id = 'b4-rymi'; const nu = performance.now(); if (tv.tal !== talSidast) { talSidast = tv.tal; talTimi = nu; } bl.style.setProperty('--bid', Math.max(0, 7000 - nu + talTimi) + 'ms'); ry.onclick = bl.onclick = () => { talTimi = performance.now() - talTimi < 7000 ? -1e6 : performance.now(); if (!S.busy) syna(); }; (simi ? tb : inni).append(ry, bl); }
  baeta('moho', '', mohoHtml(m)); baeta('mark', 'kassi', markHtml(m));
  const r = baeta('reitir', 'dalkar', ''); r.style.zIndex = 3;
  for (const g of 'PGH') {
    const s = valin(g), e = el('div', 'reitur ' + g, `<span class="heiti">${KASSAR[g][0]}</span>`);
    if (s) e.append(spilEl(s, () => velja(s)), el('div', 'n', `${gildi(s)}<small>${KASSAR[g][1]}</small>`)); else e.append(flot(el('div', 'hola'), 'hola', { g }), el('div', 'n tom', simi ? 'Veldu spil' : KASSAR[g][1]));
    r.append(e);
  }
  baeta('bru', '', bruHtml(m));
  const h = baeta('hond', 'dalkar', '');
  for (const g of 'PGH') {
    const d = el('div', 'dalkur'), sp = S.hand.filter(s => gerd(s) === g || (g === 'G' && gerd(s) === 'X')).sort((a, b) => (gerd(a) === 'X') - (gerd(b) === 'X') || gildi(a) - gildi(b));
    if (sp.length > 2) d.classList.add('thrju');
    sp.forEach(s => d.append(tv.val[g] === s.uid ? flot(el('div', 'pl'), 'hola', { g, bord: 1 }) : spilEl(s, e => velja(s, e), true))); h.append(d);
  }
  const hnappur = (id, kl, html, dautt, fall) => { const b = flot(baeta(id, 'gull ' + kl, html, 'button'), id === 'bjarg' ? 'taska' : 'gull', { dautt }); b.disabled = dautt; b.onclick = fall; };
  hnappur('spila', m.ut === 'passar' ? 'passar' : m.allt ? 'til' : '', `Spila<small>${m.allt ? `+${m.alls} XP` : 'eitt í hvern kassa'}</small>`, !m.allt || S.busy, spila);
  const n = lausBjargrad().length, k = samkomulag();
  hnappur('bjarg', '', `Bjargráð<small>${n ? n + (n > 1 ? ' ónotuð' : ' ónotað') : 'engin eftir'}${k && !simi && !ligg ? ' · samkomulag' : ''}</small>`, S.busy || (!bjargrad().length && !k), () => panell(!opinn));
  if (opinn && !S.busy) {
    const p = baeta('hula', '', '') && baeta('spjald', '', panelHtml()), loka = p.querySelector('.loka'); $('hula').onclick = loka.onclick = () => panell(false); flot(loka, 'gull');
    p.querySelectorAll('.bjarg').forEach(b => { flot(b.querySelector('.andlit'), 'andlit', { art: bjargrad().find(x => x.id === b.dataset.id).art, brot: 0 }); b.onclick = () => notaBjargrad(b.dataset.id); });
  }
  teiknaTakn(inni); klaeda(inni);
  const yf = simi ? tb.offsetTop + tb.offsetHeight - 4 : ligg ? 100 : 205 + parseFloat($('sida').style.getPropertyValue('--e')) * .5, cx = simi ? 62 : inni.offsetLeft + (ligg ? 545 : 766);
  if (allt || !sena || Math.abs(sena.yf - Math.round(yf / 2)) > 1) byggjaSenu(yf, cx); else mala();
  brunYf = yf; talblada(); tengjaOvaett(m);
  const min = faerni;
  if (!rolegt) S.hand.filter(s => nytt.has(s.uid)).forEach((s, i) => {
    const e = [...h.querySelectorAll('.sp')].find(x => x.dataset.u === s.uid); if (!e) return;
    e.animate([{ translate: '220px 420px', rotate: '40deg', opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '0 -12px', rotate: '-3deg', offset: .8 }, { translate: '0 0', rotate: '0deg' }], { duration: 300, delay: 60 + i * 75, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
    setTimeout(() => { if (min === faerni) HLJ.spil(i); }, 240 + i * 75);
  });
  nytt.clear();
}
// Óvætturinn: stikan fyllir #b4-lif, skýið situr vinstra megin við hana. Tegundin ræðst af reglu dagsins
const OV_TEG = { none: 'd1', needCalm: 'd2', noRush: 'd3', needPrep: 'd4', halfCool: 'd5', smallHand: 'd6', escalate: 'd7' };
function tengjaOvaett(m) {
  const tv = S.tv2, li = $('lif'), as = $('askorun'), inni = $('inni'), K = simi || ligg ? 1 : 2, W = Math.ceil($('sida').clientWidth / K), H = Math.ceil($('sida').clientHeight / K);
  const x = (inni.offsetLeft + as.offsetLeft + li.offsetLeft) / K, y = (inni.offsetTop + as.offsetTop + li.offsetTop) / K, nedst = simi ? as.offsetTop + as.offsetHeight + 4 : $('haus').offsetTop + 198 + (parseFloat($('sida').style.getPropertyValue('--e')) || 0) * .3 - 8;
  OVAETTUR.tengja({ W, H, K, bx: Math.round(x) + 6, by: Math.round(y) + 6, BR: Math.round(li.offsetWidth / K) - 12, HA: Math.round(li.offsetHeight / K) - 12, M: ligg ? .72 : simi ? 1.05 : 1.12, regn: !ligg, svaedi: ligg ? [0, 0, W, H] : [0, 0, W, Math.round(nedst / K)], hradi: () => hratt ? 3 : 1 },
    { hreyf: $('hreyf'), l: [ACTIVE_CLIENT.name, S.day, tv.maxHp].join(), tegund: OV_TEG[tv.challenge.ruleType] || 'd1', hp: tv.hp, max: tv.maxHp, spa: 0, intro: !tv.playIdx && !tv.saga.length });
}
function talblada(texti) {
  const bl = q1('.bl'); if (!bl) return; if (texti) { S.tv2.tal = texti; bl.textContent = texti; bl.hidden = false; }
  if (bl.hidden) return;
  if (texti) { talSidast = texti; talTimi = performance.now(); bl.style.setProperty('--bid', '7000ms'); bl.style.animation = 'none'; void bl.offsetWidth; bl.style.animation = ''; }
  bl.style.marginTop = ''; const e = parseFloat($('sida').style.getPropertyValue('--e')) || 0;
  if (!simi && !ligg) bl.style.top = Math.max(18, 88 + e * .1 - bl.offsetHeight / 2) + 'px'; else if (simi) bl.style.top = Math.max(3, 54 - bl.offsetHeight / 2) + 'px'; else bl.style.top = Math.max(8, 70 - bl.offsetHeight / 2) + 'px';
  bladra(bl, ligg ? 0 : 9999, simi ? $('talbil').offsetTop + 60 : ligg ? 88 : 98 + e * .1); if (texti) hoppa(bl, 1.06, 200, -4);
}

// ============================================================================
// Spilun
// ============================================================================
const LITIR = { P: ['#b6f0a0', '#58a364', '#fff'], G: ['#ffd98c', '#ee983e', '#fff'], H: ['#c2edff', '#62a9da', '#fff'], gull: ['#fff', '#ffe27a', '#f2b63c', '#ee983e'], raud: ['#ff8a7a', '#d8343c', '#7d1626', '#ffe9a8'] };
const spilFinna = s => [...rot().querySelectorAll('.sp')].find(e => e.dataset.u === s.uid);
function velja(s, e) {
  if (S.busy) return;
  const g = gerd(s), val = S.tv2.val;
  if (g === 'X') { HLJ.nei(); if (e) { e.classList.remove('neitar'); void e.offsetWidth; e.classList.add('neitar'); } return; }
  const inn = val[g] !== s.uid, a = midja(spilFinna(s)), min = faerni;
  val[g] = inn ? s.uid : null; syna(); HLJ[inn ? 'taka' : 'skila']();
  const n = spilFinna(s), b = midja(n), ut = meta().ut;
  if (!rolegt) n.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: String(a.w / b.w), rotate: '-6deg' }, { translate: '0 -14px', scale: '1.2', rotate: '3deg', offset: .75 }, { translate: '0 0', scale: '1', rotate: '0deg' }], { duration: inn ? 190 : 150, easing: 'ease-in' });
  if (inn) setTimeout(() => {
    if (min !== faerni || !virkt() || S.busy || S.tv2.val[g] !== s.uid) return;
    HLJ.lenda(); hrista(3, 110); agnir(b.x, b.y + b.h / 2, 14, { litir: LITIR[g], stefna: -Math.PI / 2, dreif: 2.6, hradi: 150, upp: 0, bx: b.w, lif: .4 }); hoppa(q1(`.reitur.${g} .tala`), 1.35, 220, -4);
    if (ut === 'passar') { const br = midja($('bru')); HLJ.tilbuid(); agnir(br.x, br.y - 14, 26, { litir: LITIR.gull, bx: br.w * .9, hradi: 60, upp: 130, lif: .6 }); }
  }, rolegt ? 0 : 175);
}
const bida = ms => new Promise(f => setTimeout(f, hratt || rolegt ? Math.min(ms, 40) : ms));
const lesa = async (ms, haett) => { for (let i = 0; i < ms && !haett(); i += 100) await new Promise(f => setTimeout(f, 100)); };    // lestími: smellur flýtir honum ekki
const setja = (kl, html) => { const e = el('div', kl, html); $('inni').append(e); return e; };
const ord = (t, l1, l2, kl = '') => { const e = setja('ord ' + kl, [...t].map((s, i) => `<span style="--i:${i}">${s}</span>`).join('')); e.style.setProperty('--o1', l1); e.style.setProperty('--o2', l2); return e; };
const linur = k => ((ACTIVE_CLIENT.bord4 || {}).tal || {})[k] || TAL[k];
const verkjaskap = () => typeof ACTIVE_CLIENT.drawEfFigure === 'function' ? 'pain' : 'anxious';
const skraMoho = (k, n) => { const r = applyMohostGain(k, n), tv = S.tv2; if (r.applied > 0) tv.mohoGainedToday[k] = (tv.mohoGainedToday[k] || 0) + r.applied; if (r.leveledUp) tv.mohoLevelUpsToday.push({ k, oldLv: r.oldLv, newLv: r.newLv }); return r; };

async function spila() {
  if (!virkt() || S.busy) return;
  const m = meta(true), tv = S.tv2, s0 = S; if (!m.allt) return;
  const min = ++faerni, haett = () => min !== faerni || S !== s0 || S.phase !== 'table';   // skjáskipti, saga eða svindl í miðri hreyfingu
  metaLotu(); S.busy = true; hratt = false; opinn = false; syna();
  // 1. Spennan: ljósin dofna og steinarnir raðast á brúna frá báðum endum, hraðar og hærra
  $('inni').classList.add('spenna'); const bitar = q1('.bitar'), bit = [...bitar.children]; bitar.classList.remove('passar'); bit.forEach(b => b.className = ''); $('brutxt').innerHTML = '&nbsp;';
  HLJ.sog(); await bida(260); if (haett()) return;
  const rod = []; for (let a = 0, b = 0; a < m.p || b < m.h;) { if (a < m.p) rod.push(['P', a++]); if (b < m.h) rod.push(['H', m.w - 1 - b++]); }
  const eftir = { P: m.p, H: m.h }, tolur = Object.fromEntries(['P', 'H'].map(g => [g, [...q1(`.reitur.${g} .tala`).childNodes].find(x => x.nodeType === 3)]));
  for (let j = 0; j < rod.length; j++) {
    const [g, i] = rod[j], b = bit[Math.max(0, Math.min(bit.length - 1, i))]; b.className = b.className ? 'pp' : g.toLowerCase(); tolur[g].data = --eftir[g];
    HLJ.steinn(j); hoppa(b, 1.5, 170, -8); const p = midja(b); agnir(p.x, p.y, 5, { litir: LITIR[g], hradi: 110, lif: .35 }); await bida(Math.max(42, 105 - j * 7)); if (haett()) return;
  }
  await bida(m.ut === 'passar' ? 190 : 330); if (haett()) return;                      // andartaks þögn
  // 2. Höggið
  $('inni').classList.remove('spenna'); tolur.P.data = m.p; tolur.H.data = m.h; $('brutxt').outerHTML = bruTexti(m);
  const L = linur(m.ut), lina = L[(tv.playIdx + tv.saga.filter(u => u === 'passar').length) % L.length];
  tv.saga.push(m.ut); S.mood = m.ut === 'lett' ? 'tired' : m.ut === 'thungt' ? verkjaskap() : 'interested'; mala();
  skraLotu(m); talblada(lina);
  const br = midja($('bru')); let texti, undir;
  if (m.ut === 'passar') {
    tv.rod++; const st = Math.min(3, tv.rod - 1), mid = midja($('reitir'));
    bit.forEach(b => { b.className = 'gull2'; const p = midja(b); agnir(p.x, p.y, 5 + st * 2, { litir: LITIR.gull, stefna: -Math.PI / 2, dreif: 1.4, hradi: 420 + st * 60, dy: 700, lif: .9, st: 3 }); });
    HLJ.bumm(st); blossi('#fff6c8', .85); geislar(mid.x, mid.y, st > 1 ? '#ffb43c' : '#ffe27a', .95); hringur(br.x, br.y, '#fff', simi ? 260 : 620, .45, 7); hringur(br.x, br.y, '#ffd54a', simi ? 200 : 430, .6, 4); hrista(10 + st * 4, 380); fx.hopp = .55; keyra();
    agnir(mid.x, mid.y, 60 + st * 35, { litir: st ? [...LITIR.gull, ...LITIR.P, ...LITIR.H, '#f472b6'] : LITIR.gull, hradi: 520, upp: 120, dy: 620, lif: 1, st: 4 });
    rot().querySelectorAll('.reitur .sp').forEach(e => hoppa(e, 1.2, 300, -16)); texti = ord('PASSAR!', '#ffe27a', '#c9641c'); if (tv.rod > 1) { undir = setja('undirord', `${tv.rod} í röð!`); hoppa(undir, 1.6, 300); }
  } else if (m.ut === 'naestum') {                                                       // einn frá: gott, bara ekki fullkomið
    tv.rod = 0; HLJ.naestum(); hrista(5, 200); hringur(br.x, br.y, '#f3d989', simi ? 170 : 330, .45, 4); fx.hopp = .28; keyra(); bit.forEach(b => { const p = midja(b); agnir(p.x, p.y, 4, { litir: LITIR.gull, stefna: -Math.PI / 2, dreif: 1.2, hradi: 260, dy: 560, lif: .7, st: 3 }); }); texti = ord('Næstum!', '#f3e3a8', '#8f7a3a', 'minna'); if (m.d < -1) { undir = setja('undirord', 'Bjargráðið varði lotuna'); hoppa(undir, 1.4, 300); }
  } else if (m.ut === 'lett') {
    tv.rod = 0; HLJ.lett(); hrista(4, 200); bit.filter(b => b.className === 'pp').forEach(b => { const p = midja(b); agnir(p.x, p.y, 16, { litir: LITIR.G, stefna: -Math.PI / 2, dreif: 1.2, hradi: 260, lif: .8, st: 3 }); }); texti = ord('Of létt', '#ffd9a0', '#8f5a2a', 'minna');
  } else {
    tv.rod = 0; HLJ.brot(); blossi('#d8343c', .55, .35); hrista(17, 560); fx.hopp = 0;
    bit.forEach((b, i) => setTimeout(() => { if (haett()) return; const p = midja(b), l = b.className === 'p' ? LITIR.P : b.className === 'h' ? LITIR.H : LITIR.raud; agnir(p.x, p.y, 10, { litir: l, hradi: 90, upp: 40, dy: 900, lif: .8, st: 4, bx: p.w }); b.className = ''; }, Math.abs(i - m.p) * 35)); texti = ord('Of þungt', '#ff9a86', '#6e1f2a', 'minna');
  }
  await bida(m.ut === 'passar' ? 880 : m.ut === 'naestum' ? 620 : 820); if (haett()) return;
  if (m.ut === 'thungt') {
    const b = $('mark').querySelectorAll('.merkin b')[tv.threyta], p = midja(b); hoppa(b, 1.7, 260);
    if (m.varid) { if (!m.xp.some(x => x.s.adaptNote)) tv.vorn--; b.className = 'v'; HLJ.tilbuid(); agnir(p.x, p.y, 18, { litir: LITIR.H, hradi: 170, lif: .5 }); hringur(p.x, p.y, '#62a9da', 90); }
    else { tv.threyta++; b.className = 'a'; HLJ.hogg(.4); hrista(6, 180); agnir(p.x, p.y, 18, { litir: LITIR.raud, hradi: 170, lif: .5 }); hringur(p.x, p.y, '#d8343c', 90); }
    await bida(420); if (haett()) return;
  }
  texti.animate([{ opacity: 1 }, { opacity: 0, scale: '1.3' }], { duration: 160, fill: 'forwards' }); if (undir) undir.remove(); setTimeout(() => texti.remove(), 170);
  const ohent = m.xp.filter(x => x.ohent);
  if (ohent.length) {                                                                    // óhentugt spil: skjólstæðingurinn segir af hverju
    S.mood = 'gruff'; mala(); HLJ.nei(); talblada(an(getComplaintForCard(CARDS[ohent[0].s.id])));
    ohent.forEach(x => { const e = spilFinna(x.s); if (e) { e.classList.add('oh', 'neitar'); e.querySelector('.sv').innerHTML = '<em>Óhentugt</em>'; } });
    await lesa(1500, haett); if (haett()) return;
  }
  // 3. Talningin: tákn hvers spils flýgur í sína MOHOST-stiku og summan vex
  const heild = setja('heild', '+0'), teljari = { n: 0 };
  for (let i = 0; i < m.xp.length; i++) { await fylla(m.xp[i], i, haett, heild, teljari); if (haett()) return; }
  let kjarnaLokid = false;
  for (const x of m.xp) if (kubbar(x.s)) { if (await framvinda(x.s, m.ut, haett)) kjarnaLokid = true; if (haett()) return; }
  await bida(160); if (haett()) return;
  // 4. Summan lendir á áskoruninni og hvert XP sprengir einn kubb af lífinu, hraðar og hraðar
  const a = midja(heild), b = midja($('lif'));
  if (m.hogg !== m.alls) { heild.textContent = '−' + m.hogg; hoppa(heild, 1.5, 260); HLJ.stig(14); await bida(260); if (haett()) return; }
  HLJ.flug(); if (!rolegt && !hratt) { heild.animate([{ translate: '0 0', scale: '1' }, { translate: '10px 30px', scale: '1.35', offset: .3 }, { translate: `${b.x - a.x}px ${b.y - a.y}px`, scale: '.85' }], { duration: 360, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }); await bida(350); if (haett()) return; }
  tv.hp = Math.max(0, tv.hp - m.hogg); S.score += m.hogg;
  const dautt = tv.hp === 0, afl = Math.min(1, m.hogg / 26); heild.remove(); hrista(3 + afl * 9, 160 + afl * 260);
  if (dautt) setTimeout(() => { if (!haett()) { fx.hopp = 1; keyra(); } }, 2600);
  await OVAETTUR.hogg(m.hogg); if (haett()) return; await bida(dautt ? 700 : 260); if (haett()) return;
  // 5. Spilin fara í kast og næsta lota tekur við
  if (!rolegt) rot().querySelectorAll('.reitur .sp').forEach((e, i) => e.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -90px', rotate: '12deg', opacity: 0 }], { duration: 150, delay: i * 40, fill: 'forwards' })); HLJ.skila(); await bida(230); if (haett()) return;
  const fer = s => m.xp.some(x => x.s.uid === s.uid) || (m.ut === 'passar' && gerd(s) === 'X');
  S.discard.push(...S.hand.filter(fer)); S.hand = S.hand.filter(s => !fer(s));
  Object.assign(tv, { val: { P: null, G: null, H: null }, playIdx: tv.playIdx + 1, playsLeft: tv.playsLeft - 1, ruleMuted: false, zeroLoadNext: false, doubleDmgNext: false, collabHandRoundsLeft: Math.max(0, tv.collabHandRoundsLeft - 1) });
  await lotulok(dautt, kjarnaLokid, haett);
}

// Það sem dagslokin, verðlaunin og eflingartíminn lesa um lotuna
function skraLotu(m) {
  const tv = S.tv2, gott = m.ut === 'passar' || m.ut === 'naestum', G = valin('G');
  if (gott) { tv.flowPlaysToday++; S.hitZoneCount++; }
  if (m.ut === 'passar') { S.flowStreak++; advancePersonalCausation(1, false); } else S.flowStreak = 0;
  if (m.ut === 'thungt') tv.maxLoadToday = 90;
  if (-m.d > tv.peakMunur && !adlogun(G)) { tv.peakMunur = -m.d; tv.peakStrainEvent = { uid: G.uid, id: G.id, name: heiti(G), art: CARDS[G.id].art, cardLoad: m.w, strainAfter: 40, clock: klukkan() }; }
  if (m.xp.some(x => !x.ohent && gildisspil(x.s))) S.trust = Math.min(100, S.trust + 1);
  m.xp.forEach(({ s, ohent }) => {
    const d = CARDS[s.id]; tv.playLog.push({ id: s.id, inFlow: gott, load: s === G ? m.w : 0, mismatch: ohent });
    if (ohent) { if (!S.testedMismatches.includes(s.id)) S.testedMismatches.push(s.id); S.trust = Math.max(0, S.trust - 5); S.mohost.vol = Math.max(10, S.mohost.vol - 2); tv.mismatchCountToday++; }
    else if (d.isCopmGoal || d.isCopingCard || adlogun(s) || erKjarni(s)) tv.meaningfulPlaysToday++;
  });
}

// Dagurinn búinn eða næsta lota. Sama útkoma og á gamla borðinu (sjá playComboV3 í table_v3.js)
async function lotulok(dautt, kjarnaLokid, haett) {
  const tv = S.tv2;
  const kvedja = async (k, skap, ms) => { tv.tal = TAL[k]; S.mood = skap; syna(); await lesa(ms, haett); if (haett()) return false; S.busy = false; if (kjarnaLokid) showCoreProjectModal('complete'); return true; };
  if (S.trust <= 10) { S.busy = false; S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
  if (dautt) {
    if (!await kvedja('sigur', 'interested', 1700)) return;
    const flaedi = tv.flowPlaysToday > 0, stjornur = 1 + (tv.saga.includes('passar') ? 1 : 0) + (tv.saga.includes('thungt') ? 0 : 1);
    S.winStreak = (S.winStreak || 0) + 1; advancePersonalCausation(0, true); S.totalStars = (S.totalStars || 0) + stjornur; S.momentumNext = true;
    S.lastOutcome = flaedi ? 'zone_win' : 'win'; S.trust = Math.min(100, S.trust + (flaedi ? 7 : 4));
    skraMoho([...MOHOST_KEYS].sort((a, b) => (S.mohost[a] ?? 34) - (S.mohost[b] ?? 34))[0], 2);
    (S.copmActiveGoals || []).forEach(g => { g.prevP = g.p; g.prevS = g.s; g.p = Math.min(10, +(g.p + .5).toFixed(1)); if (flaedi) g.s = Math.min(10, +(g.s + .5).toFixed(1)); });
    syncCopmAvg(); buildDaySummary(S.lastOutcome, stjornur);
    if (S.day >= S.maxDays && mohostGradCheck().ok) { applyFinalCopmReassessment(); if (utskriftOk()) { ljukaViku(); return; } }
    openReward(); return;
  }
  if (tv.threyta >= TOL.bakslag) {
    HLJ.brot(); if (!await kvedja('bakslag', verkjaskap(), 1700)) return;
    Object.assign(S, { load: 100, flowStreak: 0, winStreak: 0, momentumNext: false, relapses: S.relapses + 1, trust: Math.max(0, S.trust - 22), mood: 'anxious', lastOutcome: 'relapse' });
    if (S.relapses === 1 && !S.firstRelapseChallengeDay && S.day < S.maxDays) S.firstRelapseChallengeDay = S.day + 1;
    dropPersonalCausationOnRelapse(); S.deck.push({ uid: `trauma_${Date.now()}`, id: 'curse_doubt', adapted: false });
    const tr = S.traits.find(j => !j.locked); if (tr) tr.locked = true;
    buildDaySummary('relapse', 0); S.busy = true;
    await showRelapseCrashOverlay({ clientName: ACTIVE_CLIENT.name, trustDelta: -22, lockedTrait: tr ? tr.code : null, relapseNum: S.relapses });
    if (haett()) return; S.busy = false; handleRelapseTransition(); return;
  }
  if (tv.playsLeft <= 0) {
    HLJ.lett(); if (!await kvedja('tap', 'tired', 1900)) return;
    const thatt = tv.flowPlaysToday >= 2 || tv.meaningfulPlaysToday >= (S.day <= 2 ? 2 : 3);
    Object.assign(S, { winStreak: 0, momentumNext: false, lastOutcome: thatt ? 'engagement' : 'safe_fail', mood: thatt ? 'thinking' : 'tired' });
    if (thatt) advancePersonalCausation(1, false); else S.mohost.vol = Math.max(15, S.mohost.vol - 4);
    buildDaySummary(S.lastOutcome, thatt ? 1 : 0); S.phase = 'reward'; render(); return;
  }
  S.busy = false; if (S.mood !== 'gruff') S.mood = tv.threyta ? 'anxious' : 'thinking';
  gefa(); syna(); if (kjarnaLokid) showCoreProjectModal('complete');
}

async function fylla(x, i, haett, heild, teljari) {
  const lina = q1(`.svid[data-k="${x.svid}"]`), stk = lina.querySelector('.stika'), kort = spilFinna(x.s), O = midja($('inni')), x0 = O.x - O.w / 2, a = mork01(S.mohost[x.svid]), lit = DOM_META[x.svid].col;
  const r = skraMoho(x.svid, mohostStig(x.n)), b = mork01(S.mohost[x.svid]), f = midja(kort), s = midja(stk), tx = s.x - s.w / 2 + s.w * a / 100, ty = s.y;
  hoppa(kort, 1.25, 260, -14); HLJ.flug();
  if (!rolegt && !hratt) {
    const t = setja('flug', takn(x.svid)); teiknaTakn(t); Object.assign(t.firstChild.style, { width: '55px', height: '55px' }); Object.assign(t.style, { left: f.x - x0 + 'px', top: f.y + 'px' });
    const dx = tx - f.x, dy = ty - f.y;
    t.animate([{ translate: '0 0', scale: '.6', rotate: '0deg' }, { translate: '0 -46px', scale: '1.7', rotate: '-12deg', offset: .35, easing: 'ease-in' }, { translate: `${dx * .5}px ${dy * .5 - 90}px`, scale: '1.35', rotate: '150deg', offset: .7 }, { translate: `${dx}px ${dy}px`, scale: '.8', rotate: '360deg' }], { duration: 460, fill: 'forwards' });
    for (let j = 0; j < 12; j++) { await bida(37); if (haett()) return; if (j > 3 && t.isConnected) { const p = midja(t); agnir(p.x, p.y, 3, { litir: [lit, '#fff'], hradi: 40, upp: 0, dy: 80, lif: .4 }); } }
    t.remove();
  }
  lina.classList.add('fyllist'); HLJ.lenda(); hrista(4, 120); hringur(tx, ty, lit, 80, .3, 3); agnir(tx, ty, 20, { litir: [lit, '#fff', '#fff6c8'], hradi: 200, lif: .5, st: 3 });
  const i1 = stk.querySelector('i'), v = lina.querySelector('.v');
  for (let j = 1; j <= x.n; j++) {
    const n = Math.round(a + (b - a) * j / x.n); i1.style.width = n + '%'; v.textContent = n; heild.textContent = '+' + (++teljari.n); HLJ.stig(Math.min(16, 2 + i * 3 + j)); hoppa(heild, 1.18, 90, -3);
    agnir(s.x - s.w / 2 + s.w * n / 100, ty, 2, { litir: [lit, '#fff'], hradi: 90, lif: .35 }); await bida(42); if (haett()) return;
  }
  if (!x.ohent) {                                                                       // venja: í þriðja skiptið verður spilið auðveldara
    if (!S.cardPlayCounts) S.cardPlayCounts = {};
    if ((S.cardPlayCounts[x.s.id] = (S.cardPlayCounts[x.s.id] || 0) + 1) === HABIT_THRESHOLD) {
      const e = setja('svif', 'Ný venja'); Object.assign(e.style, { left: f.x - x0 + 'px', top: f.y - f.h / 2 + 'px', transform: 'translate(-50%, -100%)' }); HLJ.tilbuid();
      e.animate([{ scale: '1.6', opacity: 1 }, { scale: '1', offset: .2 }, { translate: '0 0', opacity: 1, offset: .75 }, { translate: '0 -30px', opacity: 0 }], { duration: 1100, fill: 'forwards' }); setTimeout(() => e.remove(), 1120);
    }
  }
  await bida(110); if (haett()) return; lina.classList.remove('fyllist');
  if (r.leveledUp) {                                                                    // þrep upp: allt stoppar á meðan
    const til = r.newLv.code, st = lina.querySelector('.st'), hula = setja('', ''); hula.id = 'b4-hula'; const e = setja('', `${takn(x.svid)}<span>${DOM_META[x.svid].short}</span><b>${r.oldLv.code} → ${til}</b><small>Þrep upp!</small>`); e.id = 'b4-threp'; teiknaTakn(e);
    const p = midja(e.firstChild); HLJ.threp(); blossi('#fff', .6, .2); geislar(p.x, p.y + 60, lit, 1.5); hringur(p.x, p.y, '#fff', 420, .5, 6); hrista(8, 260); agnir(p.x, p.y, 80, { litir: [lit, '#fff', '#ffe27a'], hradi: 480, dy: 500, lif: 1.1, st: 4 }); hoppa(e.querySelector('b'), 1.5, 420);
    st.textContent = til; st.className = 'st ' + til; lina.classList.add('threp'); await bida(1300); if (haett()) return; e.remove(); hula.remove(); const q = midja(st); agnir(q.x, q.y, 24, { litir: [lit, '#fff'], hradi: 180, lif: .5 }); await bida(140); if (haett()) return; lina.classList.remove('threp');
  }
}

// Kubbur fyllist á ★-spilinu. Séu þeir allir fullir snýst spilið við og kemur léttara og sterkara til baka.
// Skilar true ef kjarnaiðjunni lauk í þessari lotu
async function framvinda(s, ut, haett) {
  const verk = erKjarni(s), tv = S.tv2, gs = verk ? null : markStada(s), g = gerd(s), kort = spilFinna(s), fr = kubbar(s), adur = { w: grunnur(s), xp: xpGildi(s) }, gamalt = spilEl(s, () => {}, false, true), cp = ACTIVE_CLIENT.coreProject;
  const skref = verk ? cp.steps[S.coreProjectDone ? cp.steps.length - 1 : S.coreProjectSteps || 0] : null, segja = () => { if (skref && skref.bubble && ut !== 'thungt') { talblada(an(skref.bubble)); S.mood = 'interested'; } };
  let upp = false;
  if (verk) {
    S.corePlaysCount = (S.corePlaysCount || 0) + 1;
    if (!S.coreProjectDone) {
      upp = true; S.coreProjectSteps = Math.min(cp.maxSteps, (S.coreProjectSteps || 0) + 1); S.trust = Math.min(100, S.trust + 4);
      if (S.coreProjectSteps >= cp.maxSteps) { S.coreProjectDone = true; S.trust = Math.min(100, S.trust + 12); skraMoho('vol', 10); (S.copmActiveGoals || []).forEach(x => { x.s = Math.min(10, +(x.s + 1.5).toFixed(1)); }); syncCopmAvg(); }
    }
  } else if (gs) {
    const fra = gs.stage || 1; gs.plays = (gs.plays || 0) + 1; if (ut === 'passar' || ut === 'naestum') gs.flowPlays = (gs.flowPlays || 0) + 1;
    const r = addGoalEvolutionXp(CARDS[s.id].goalId, 1); if (r.evolved) { upp = true; tv.evolutionsToday.push({ goalId: CARDS[s.id].goalId, fromStage: fra, toStage: r.newStage }); }
  }
  if (fr[4]) { segja(); return false; }
  const k = midja(kort), x = k.x - k.w / 2 + k.w * (.06 + .88 * (fr[1] + .5) / fr[0]), y = k.y + k.h * (simi || ligg ? .45 : .04);
  fr[1]++; flot(kort, 'spil', { ...kort._f[1], fr }); flot(gamalt, 'spil', { ...gamalt._f[1], fr }); klaeda(kort.parentNode);
  hoppa(kort, 1.3, 320, -14); HLJ.steinn(9); nota(hz(12), { b: .07, v: .2, d: .5 }); hrista(4, 130); hringur(x, y, '#ffe27a', 90, .4, 4); agnir(x, y, 34, { litir: LITIR.gull, hradi: 260, upp: 90, dy: 560, lif: .8, st: 3 });
  await bida(upp ? 430 : 520); if (haett() || !upp) return false;
  const buid = kubbar(s)[4], hula = setja('', ''), e = setja(''); hula.id = 'b4-hula'; e.id = 'b4-threp'; e.className = 'spilupp';
  const titill = verk ? buid ? 'Kjarnaiðju lokið!' : `Skref ${S.coreProjectSteps} af ${cp.maxSteps} búið` : `Markmið á stig ${['I', 'II', 'III'][markThrep(s)]}`;
  const snu = el('div', 'snu'); snu.append(gamalt); e.append(snu); teiknaTakn(e); klaeda(e); HLJ.sog();
  if (!rolegt) snu.animate([{ scale: '.6', rotate: '-8deg' }, { scale: '1', rotate: '0deg', offset: .55 }, { scale: '1.06', offset: .7 }, { scale: '0 1.1' }], { duration: 560, easing: 'ease-in', fill: 'forwards' });
  await bida(550); if (haett()) return false;
  const ny = spilEl(s, () => {}, false, true); snu.replaceChildren(ny); teiknaTakn(e); klaeda(e); snu.getAnimations().forEach(a => a.cancel());
  if (!rolegt) snu.animate([{ scale: '0 1.15' }, { scale: '1.18', offset: .5 }, { scale: '1' }], { duration: 300, easing: 'ease-out' });
  e.append(el('b', '', titill), el('small', '', `${g === 'G' ? 'Þyngd' : 'Stuðningur'} ${adur.w} → ${grunnur(s)}<i></i>XP ${adur.xp} → ${xpGildi(s)}`));
  const p = midja(snu); HLJ.threp(); if (buid) HLJ.sigur(); blossi('#fff6c8', buid ? .9 : .6, .25); geislar(p.x, p.y, '#ffe27a', buid ? 2.2 : 1.5); hringur(p.x, p.y, '#fff', 420, .5, 6); hrista(buid ? 14 : 8, 300); agnir(p.x, p.y, buid ? 170 : 80, { litir: buid ? [...LITIR.gull, ...LITIR.P, ...LITIR.H] : LITIR.gull, hradi: 520, dy: 500, lif: 1.2, st: 4 }); hoppa(e.querySelector('b'), 1.4, 420);
  await bida(buid ? 2300 : 1600); if (haett()) return false; e.remove(); hula.remove(); segja();
  const n2 = spilEl(s, () => {}), hv = kort.parentNode; kort.replaceWith(n2); teiknaTakn(hv); klaeda(hv); hoppa(n2, 1.2, 240); await bida(260);
  return verk && buid;
}

// ============================================================================
// SAMNINGURINN VIÐ LEIKINN
// ============================================================================
let hefurMyndir = false, sidasta = null;
function hladaMyndir() {
  if (hefurMyndir) return; hefurMyndir = true;
  const teikna = () => { if (virkt() && !S.busy) syna(); };
  for (const k in CARD_ART_IMAGES) { const m = new Image(); m.onload = () => { for (const l in FLOT) delete FLOT[l]; clearTimeout(stTimi); stTimi = setTimeout(teikna, 60); }; m.src = CARD_ART_IMAGES[k]; MYNDIR[k] = m; }
}
function birta() {
  hladaMyndir();
  if (S !== sidasta) { sidasta = S; faerni++; S.busy = false; opinn = false; sena = null; }        // ný staða (saga, svindl, ný persóna)
  if (S.busy) return;
  if (!hlustar) {
    hlustar = true; let ro = 0;
    const endur = () => { if (!virkt() || maeld === rot().clientWidth + 'x' + rot().clientHeight) return; if (S.busy) ro = setTimeout(endur, 400); else syna(true); };
    new ResizeObserver(() => { clearTimeout(ro); ro = setTimeout(endur, 80); }).observe(rot());
    $('sida').addEventListener('pointerdown', () => { if (S && S.busy) hratt = true; });            // smellur flýtir hreyfingunni
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && opinn) panell(false); });
    if (document.fonts) document.fonts.load("20px 'Jersey 15'").then(() => { if (virkt() && !S.busy) syna(true); }).catch(() => {});
  }
  if (!klukka) klukka = setInterval(mala, 140);
  syna(true);
}
function stoppa() {
  if (!klukka) return;
  clearInterval(klukka); klukka = 0; clearTimeout(stTimi); faerni++; opinn = false; fx.a = []; sena = null; $('inni').textContent = '';
  if (S && S.busy) S.busy = false;
}
// Markmiðsspil sem er ekki enn komið í stokkinn (Stiginn): bætt tímabundið við stöðuna svo tala og kubbar reiknist rétt
function markmidsSpil(goalId, tier) {
  S.copmActiveGoals.push({ id: goalId, tier, stage: 1, xp: 0 });
  try { return spjald({ uid: 'stg_forsyn', id: `goal_${goalId}` }, null); } finally { S.copmActiveGoals.pop(); }
}

const gamla = { hefja: window.startTable, teikna: window.renderTable, skap: window.getTableClientMood, markmid: window.buildGoalCardV3, bjargrad: window.getTableToolsForToday };
const mitt = () => !!(S && S.tv2 && S.tv2.v4);
window.startTable = () => {
  if (bord4Nytt()) { hefja(); return; }
  S.deck = S.deck.filter(d => !(CARDS[d.id] && CARDS[d.id].bord4));      // svissað til baka í miðjum leik
  gamla.hefja();
};
window.renderTable = () => { if (mitt()) birta(); else gamla.teikna(); };
window.getTableClientMood = () => mitt() ? S.mood || 'thinking' : gamla.skap();
// Bjargráð dagsins: bundin við áskorunina (bord4.bjargrad = númer áskorana), mest þrjú
window.getTableToolsForToday = ch => {
  if (!bord4Virkt()) return gamla.bjargrad(ch);
  const kort = (ACTIVE_CLIENT.bord4 || {}).bjargrad || {}, nr = c => +((/_d(\d)$/.exec((c && c.id) || '') || [])[1] || 0);
  const n = nr(ch) || nr((ACTIVE_CLIENT.resolveDailyChallenge && ACTIVE_CLIENT.resolveDailyChallenge(S.day, S, ACTIVE_CLIENT.dailyChallenges)) || ACTIVE_CLIENT.dailyChallenges.find(d => d.day === S.day));   // daginn eftir bakslag: það sem átti við daginn
  const eign = (S.unlockedTools || []).map(id => ACTIVE_CLIENT.copingTools.find(t => t.id === id)).filter(Boolean);
  const nytt = t => (S.toolUnlockedDay && S.toolUnlockedDay[t.id] === S.day) || (S.emailUnlocked && S.emailTalkId === t.id && (S.morningEmailDoneDays || []).includes(S.day));
  const syn = eign.filter(t => nytt(t) || (kort[t.id] || []).includes(n)).sort((a, b) => !!nytt(b) - !!nytt(a));
  return { visible: syn.slice(0, 3), totalOwned: eign.length };
};
window.buildGoalCardV3 = (id, k, tier) => bord4Virkt() ? markmidsSpil(id, k) : gamla.markmid(id, k, tier);

return { bok: teiknaBokina, takn, teiknaTakn, teikning, stoppa, spjald, panell, nota: notaBjargrad, meta, velja, spila, gerd, tala: grunnur, xp: xpGildi, reglaTexti };
})();
