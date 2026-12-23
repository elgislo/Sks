// ============================================================================
// VIKAN: margir skjólstæðingar í einu, einn á dag.
//
// S er alltaf staða manneskju dagsins, svo spilaborðið, samtölin og smáleikirnir vita ekki af hinum.
// S.vika geymir það sem nær yfir alla og fylgir með þegar skipt er um manneskju:
//   dagur     dagurinn í leiknum (dagur manneskjunnar sjálfrar er S.day)
//   saga      [{ dagur, id, sinn, ut }] dagar sem eru búnir
//   geymd     { id: S hinna, án þess sem er sameiginlegt }
//   lokid     { id: { ut, dagar, sigrar } } þau sem eru útskrifuð eða hætt
//   stokkur   [{ uid, id, fra, slotKey?, fromChest? }] almennu spilin sem allir nota
//   buin      true þegar enginn er eftir
// S.vika er null þegar SVINDL spilar eina persónu; þá er allt eins og áður.
// ============================================================================
const VIKA_KOMA = [{ id: 'jonas', dagur: 1 }, { id: 'arnar', dagur: 2 }, { id: 'sigrun', dagur: 3 }];
const VIKA_SAMEIGINLEGT = ['vika', 'playerName', 'difficulty', 'lett', 'seenTut', 'seenLowCausationTip', 'stigiBjargradKynnt'];
const VIKA_LYKILL = 'skref_vistun', VIKA_UTGAFA = 1;

const vikaVirk = () => !!(S && S.vika);
const vikaClient = id => CLIENTS.find(c => c.id === id);

function hefjaViku() {
  S.vika = { dagur: 1, saga: [], geymd: {}, lokid: {}, stokkur: [], buin: false };
}

// ============================================================================
// STOKKURINN: almennu spilin eru sameiginleg. Markmið, ★-spil, bjargráðaspil, hindranir, aðlögun og venjur
// fylgja manneskjunni
// ============================================================================
const vikaEigid = d => { const c = CARDS[d.id]; return !c || c.type === 'curse' || c.type === 'core' || !!c.isCopmGoal || c.group === 'turned'; };

// Skilar stokki manneskjunnar án sameiginlegu spilanna og uppfærir þau í leiðinni
function vikaGeymaStokk(id) {
  const eigin = [], adlogun = {}, v = S.vika;
  for (const d of S.deck) {
    if (vikaEigid(d)) { eigin.push(d); continue; }
    const { uid, id: spil, fra, slotKey, fromChest, ...annad } = d, minn = !fra || fra === id;
    if (annad.adapted) adlogun[uid] = annad;
    let sam = v.stokkur.find(x => x.uid === uid);
    if (!sam) v.stokkur.push(sam = { uid, fra: fra || id });
    if (minn) { sam.id = spil; if (slotKey) sam.slotKey = slotKey; if (fromChest) sam.fromChest = true; }
  }
  // Spil sem manneskjan átti sjálf en eru farin úr stokknum (t.d. leiðrétt áhugamál)
  const uids = new Set(S.deck.map(d => d.uid));
  v.stokkur = v.stokkur.filter(x => x.fra !== id || uids.has(x.uid));
  return { eigin, adlogun };
}
// Bætir sameiginlegu spilunum við. Sama spilið kemur ekki tvisvar þótt tveir eigi það
function vikaSaekjaStokk(id, adlogun = {}) {
  const komin = new Set(S.deck.map(d => d.uid)), nofn = new Set(S.deck.map(d => d.id));
  for (const x of [...S.vika.stokkur].sort((a, b) => (b.fra === id) - (a.fra === id))) {
    if (komin.has(x.uid)) continue;
    const minn = x.fra === id;
    if (!minn && nofn.has(x.id)) continue;
    S.deck.push({ uid: x.uid, id: x.id, adapted: false, fra: x.fra, ...(minn && x.slotKey ? { slotKey: x.slotKey } : {}), ...(minn && x.fromChest ? { fromChest: true } : {}), ...(adlogun[x.uid] || {}) });
    nofn.add(x.id);
  }
}

// Spil dagsins: allt sem manneskjan á sjálf og úrval af sameiginlegu spilunum. Spil sem komu með öðrum og
// henta ekki þessari manneskju sitja hjá. Annars týnast ★-spilin
// í stokki sem þrír fylla á. Úrvalið er álíka stórt og stokkurinn væri með eina manneskju
function vikaDagsstokkur() {
  if (!vikaVirk()) return [...S.deck];
  const eigin = S.deck.filter(vikaEigid), sam = S.deck.filter(d => !vikaEigid(d)).sort(() => Math.random() - .5);
  const passa = sam.filter(d => !(d.fra && d.fra !== S.clientId && isCardMismatch(CARDS[d.id], d)));
  const n = 12 + 2 * S.day, val = passa.slice(0, n);
  // Alltaf nóg í hvern reit
  for (const g of 'PGH') for (const d of passa) if (val.filter(x => BORD4.gerd(x) === g).length < 3 && !val.includes(d) && BORD4.gerd(d) === g) val.push(d);
  return [...eigin, ...val];
}

// ============================================================================
// DAGASKIPTIN
// ============================================================================
// Hver er á dagskrá á hverjum degi héðan í frá: sá sem er að koma nýr, annars sá sem hefur beðið lengst
function vikaDagskra() {
  const v = S.vika, buid = {}, sidast = {}, ut = [];
  v.saga.forEach(d => { buid[d.id] = (buid[d.id] || 0) + 1; sidast[d.id] = d.dagur; });
  const eftir = id => (v.lokid[id] ? 0 : vikaClient(id).maxDays - (buid[id] || 0));
  for (let dagur = v.saga.length + 1; dagur < 200; dagur++) {
    const lif = VIKA_KOMA.filter(k => eftir(k.id) > 0); if (!lif.length) break;
    const mega = lif.filter(k => k.dagur <= dagur);
    const naest = (mega.length ? mega : [lif.slice().sort((a, b) => a.dagur - b.dagur)[0]])
      .sort((a, b) => (sidast[a.id] || 0) - (sidast[b.id] || 0) || a.dagur - b.dagur)[0];
    buid[naest.id] = (buid[naest.id] || 0) + 1; sidast[naest.id] = dagur;
    ut.push({ dagur, id: naest.id, sinn: buid[naest.id] });
  }
  return ut;
}

// Dagur manneskjunnar er búinn: hún er geymd og sú næsta sótt. Dagatalið birtist á milli
function vikaDagurBuinn(ut) {
  const v = S.vika, id = S.clientId;
  if (v.buin) return;
  v.saga.push({ dagur: v.dagur, id, sinn: S.day, ut: S.endResult || S.lastOutcome });
  if (ut === 'lok') v.lokid[id] = { ut: S.endResult, dagar: S.day, sigrar: dagarUnnir() };
  const naest = vikaDagskra()[0];
  if (!naest) { v.buin = true; S.phase = 'dagatal'; vikaEyda(); render(); return; }
  v.dagur = naest.dagur;
  if (naest.id !== id) vikaSkipta(naest.id);
  S.phase = 'dagatal';
  vikaVista(); render();
}

function vikaSkipta(id) {
  const v = S.vika, fra = S.clientId, sam = {}; VIKA_SAMEIGINLEGT.forEach(k => sam[k] = S[k]);
  const st = vikaGeymaStokk(fra);
  if (v.lokid[fra]) delete v.geymd[fra];
  else {
    const g = { ...S, deck: st.eigin, vikaAdlogun: st.adlogun, drawPile: [], hand: [], discard: [] };
    VIKA_SAMEIGINLEGT.forEach(k => delete g[k]);
    v.geymd[fra] = JSON.parse(JSON.stringify(g));
  }
  setActiveClient(id);
  const g = v.geymd[id];
  if (g) { delete v.geymd[id]; const { vikaAdlogun, ...rest } = g; S = { ...rest, ...sam }; vikaSaekjaStokk(id, vikaAdlogun); }
  else { nyStada(); Object.assign(S, sam); }        // stokkurinn bætist við þegar matsblaðið er búið (syncDeckFromDiagnosis)
}

// „Hefja daginn“ á dagatalinu
function vikaHefjaDag() {
  if (S.phase !== 'dagatal' || S.vika.buin) return;
  const nyr = !S.vika.saga.some(d => d.id === S.clientId);
  if (nyr) { S.phase = 'referral'; S.refRejected = false; SFX.slam(); render(); return; }
  naestiDagurManneskju();
}

// Takkinn á lokaskjánum: áfram í næstu manneskju, eða byrja upp á nýtt ef enginn er eftir
function eftirLokaskja() { if (vikaVirk() && !S.vika.buin) { SFX.tap(); vikaDagurBuinn('lok'); } else restart(); }

// ============================================================================
// VISTUN: í lok hvers dags. „Halda áfram“ á titilskjánum opnar dagatalið
// ============================================================================
function vikaVista() { try { localStorage.setItem(VIKA_LYKILL, JSON.stringify({ utgafa: VIKA_UTGAFA, S })); } catch (e) {} }
function vikaEyda() { try { localStorage.removeItem(VIKA_LYKILL); } catch (e) {} }
function vikaLesa() {
  try {
    const g = JSON.parse(localStorage.getItem(VIKA_LYKILL) || 'null');
    return g && g.utgafa === VIKA_UTGAFA && g.S && g.S.vika && vikaClient(g.S.clientId) ? g.S : null;
  } catch (e) { return null; }
}
function haldaAfram() {
  const g = vikaLesa(); if (!g || vantarKyn()) return;
  setActiveClient(g.clientId); S = g; HIST = []; histIdx = -1; S.busy = false; gameDifficulty = S.difficulty || gameDifficulty; leikLett = erLett();
  SFX.slam(); render();
}
function syncHaldaAfram() {
  const b = document.getElementById('btn-halda-afram'); if (!b) return;
  const g = vikaLesa(); b.classList.toggle('hidden', !g);
  if (g) b.textContent = `▶ HALDA ÁFRAM · DAGUR ${g.vika.dagur}`;
  document.getElementById('btn-byrja').textContent = g ? 'BYRJA UPP Á NÝTT' : '▶ STIMPLA SIG INN Á VAKT';
}

// ============================================================================
// DAGATALIÐ (#scr-dagatal)
// ============================================================================
const VIKA_UT = { zone_win: ['sigur', 'Unninn'], win: ['sigur', 'Unninn'], relapse: ['bak', 'Bakslag'], engagement: ['thatt', 'Þátttaka'], dropout: ['bak', 'Hætti'], graduated: ['sigur', 'Útskrift'], opinn: ['thatt', 'Lokið'] };
function renderDagatal() {
  const v = S.vika, rot = document.getElementById('scr-dagatal'), dagskra = v.buin ? [] : vikaDagskra(), thekkt = new Set([...v.saga.map(d => d.id)]);
  const reitir = [...v.saga.map(d => ({ ...d, buid: true })), ...dagskra], idag = dagskra[0], nafn = id => vikaClient(id).name;
  const reitur = d => {
    const nu = d === idag, leynd = !d.buid && !thekkt.has(d.id), u = VIKA_UT[d.ut] || ['ro', 'Rólegur dagur'];
    return `<div class="dt-dagur ${d.buid ? 'buid ' + u[0] : ''} ${nu ? 'nu' : ''}" ${nu ? 'aria-current="date"' : ''}><b>${d.dagur}</b>${leynd ? '<i class="dt-ny">?</i>' : `<canvas width="64" height="64" data-c="${d.id}"></canvas>`}<span>${leynd ? (d.sinn === 1 ? 'Nýtt' : '') : nafn(d.id)}</span><small>${d.buid ? u[1] : leynd ? '' : `${d.sinn} af ${vikaClient(d.id).maxDays}`}</small></div>`;
  };
  const nyr = idag && !thekkt.has(idag.id);
  const nedst = v.buin
    ? `<div class="dt-idag lok">${VIKA_KOMA.map(k => { const l = v.lokid[k.id]; return l ? `<div><canvas width="64" height="64" data-c="${k.id}"></canvas><p><b>${nafn(k.id)}</b><br>${{ graduated: 'Útskrift', opinn: 'Framhaldið er óskrifað', dropout: 'Hætti í meðferð' }[l.ut] || ''}<br><small>${l.sigrar} af ${l.dagar} dögum unnir</small></p></div>` : ''; }).join('')}<button class="cta-brass" onclick="restart()">SPILA AFTUR</button></div>`
    : `<div class="dt-idag">${nyr ? '<i class="dt-ny">?</i>' : `<canvas width="64" height="64" data-c="${idag.id}"></canvas>`}<p><b>${nyr ? 'Ný tilvísun' : nafn(idag.id)}</b><br>${nyr ? 'Þú hittir nýja manneskju í dag.' : `Dagur ${idag.sinn} af ${vikaClient(idag.id).maxDays} hjá ${clientName('dat')}`}</p><button class="cta-brass" onclick="vikaHefjaDag()">${nyr ? 'OPNA TILVÍSUN ▶' : 'HEFJA DAGINN ▶'}</button></div>`;
  rot.innerHTML = `<div class="dt-blad"><h1>${v.buin ? 'Vaktinni er lokið' : `Dagur ${v.dagur}`}</h1><div class="dt-net">${reitir.map(reitur).join('')}</div>${nedst}</div>`;
  rot.querySelectorAll('canvas').forEach(cv => { const c = vikaClient(cv.dataset.c); cv.width = cv.height = c.andlitStaerd || 64; c.drawPortrait(cv, 'thinking', false); });
}
