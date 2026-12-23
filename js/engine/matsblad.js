// ============================================================================
// KLÍNÍSKT MATSBLAÐ (#dlg-deduce): opna í dagbók skjólstæðingsins, sama bók og á spilaborðinu.
// Vinstri síða: það sem kom fram í viðtalinu og MOHOST-sviðin sex.
// Hægri síða: áhugalistinn, félagslegt umhverfi og staðfesting.
// Sími sýnir eina síðu í einu og sími á hlið eina opnu í einu, svo aldrei þarf að skruna.
// Svörin eru geymd í S og unnin í dialogue.js (setMohostGuess, toggleInterestGuess, setSocialPrefGuess, confirmDiagnosis).
// ============================================================================
const MATSBLAD = (() => {
  const A_SIDU = 3;                                                     // minnispunktar sem sjást í einu
  const MYND = { manual: 'tools', physical: 'walk', social: 'coffee', adl: 'cook', cultural: 'paint', solo: 'quiet_corner', group: 'group' };
  let opid = null, bls = 0, mida = 0, tilvisun = false, fu = false;
  const rot = () => document.getElementById('dlg-deduce');
  const hjalp = (kall, titill) => `<button type="button" class="mb-hjalp" onclick="${kall}" title="${titill}" aria-label="${titill}">?</button>`;
  const hrein = t => t.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '');

  function midiHtml() {
    const L = S.clues || [], ref = ACTIVE_CLIENT.referral || {}, n = Math.max(1, Math.ceil(L.length / A_SIDU)); mida = Math.min(mida, n - 1);
    const texti = tilvisun ? `<p>${ref.jargon}</p>`
      : L.length ? `<ul>${L.slice(mida * A_SIDU, (mida + 1) * A_SIDU).map(c => `<li>${hrein(c)}</li>`).join('')}</ul>`
      : '<p>Engar staðfestar athugasemdir ennþá. Spurðu opinna spurninga í viðtalinu til að safna vísbendingum.</p>';
    return `<div class="mb-haus"><h2>Matsblað ${clientName('gen')}</h2>${!tilvisun && n > 1 ? `<button type="button" onclick="MATSBLAD.fletta()">${mida + 1}/${n} ▸</button>` : ''}${ref.jargon ? `<button type="button" onclick="MATSBLAD.tilvisun()">${tilvisun ? 'Úr viðtalinu' : 'Læknatilvísun'}</button>` : ''}</div>
      <section class="mb-midi"><h3>${tilvisun ? 'Læknatilvísun' : `Úr viðtalinu (${L.length})`}</h3><div class="mb-texti">${tilvisun && ref.icd ? `<p><b>${ref.icd}</b></p>` : ''}${texti}</div></section>`;
  }
  function mohostHtml(laest) {
    const fyllt = MOHOST_KEYS.filter(k => S.guessMohost[k]).length;
    return `<section class="mb-mohost"><header><h3>MOHOST <small>${fyllt}/6</small>${hjalp("openClipboardHelp('mohost')", 'Um MOHOST')}</h3><span><b>R / I</b>Hamlar eða hindrar</span><span><b>A / F</b>Leyfir eða auðveldar</span></header>
      ${MOHOST_KEYS.map(k => {
        const dm = DOM_META[k], rev = S.mohostRev[k], satt = S.mohostTrue[k], rettur = mohostBand(satt), gisk = S.guessMohost[k] ? mohostBand(S.guessMohost[k]) : null;
        return `<div class="mb-svid">${BORD4.takn(k)}<div><b>${dm.short}</b><small>${dm.pillar}</small></div>${hjalp(`openHelp('${k}')`, dm.full)}${[['RI', 'R/I, hamlar eða hindrar'], ['AF', 'A/F, leyfir eða auðveldar']].map(([v, lysing]) => {
          const stadfest = rev && v === rettur, valid = !stadfest && gisk === v;
          return `<button type="button" class="mb-reitur ${stadfest ? 'rett' : valid ? 'valid' : ''}" aria-pressed="${stadfest || valid}" aria-label="${dm.short}: ${lysing}" onclick="setMohostGuess('${k}','${v}')" ${rev || laest ? 'disabled' : ''}><i>${stadfest ? satt : ''}</i></button>`;
        }).join('')}</div>`;
      }).join('')}</section>`;
  }
  const spjald = (id, heiti, titill, stadfest, valid, laest, kall) =>
    `<button type="button" class="mb-spjald ${stadfest ? 'rett' : valid ? 'valid' : ''}" aria-pressed="${stadfest || valid}" title="${titill}" onclick="${kall}" ${laest ? 'disabled' : ''}><canvas data-mynd="${MYND[id]}" width="24" height="24"></canvas><span>${heiti}</span></button>`;
  function ahugiHtml(laest) {
    const sv = MOHOST_KEYS.filter(k => S.mohostRev[k]).length;
    const nylidi = isNoviceMode() && !laest ? `<p class="mb-nylidi">${sv >= 6 ? 'MOHOST-sviðin fylltust sjálfkrafa út. Veldu nú <b>2 áhugamál</b> og <b>félagslegt umhverfi</b>.' : `Svörin þín fylltu út <b>${sv} af 6</b> MOHOST-sviðum. Restina má fylla út núna eða eftir kvöldsamtal. Veldu líka <b>2 áhugamál</b> og <b>félagslegt umhverfi</b>.`}</p>` : '';
    return `${nylidi}<section class="mb-ahugi"><header><h3>Áhugalisti <small>${S.guessInterests.length}/2</small>${hjalp("openClipboardHelp('interests')", 'Um MOHO Áhugalistann')}</h3><em>Ræður hvaða spil fara í stokkinn</em></header>
      <div class="mb-spjold">${Object.values(INTEREST_META).map(m => { const st = S.interestsRev.includes(m.id); return spjald(m.id, m.short, m.name, st, !st && S.guessInterests.includes(m.id), st || laest, `toggleInterestGuess('${m.id}')`); }).join('')}</div></section>`;
  }
  function umhverfiHtml(laest) {
    return `<section class="mb-umhverfi"><header><h3>Félagslegt umhverfi${hjalp("openHelp('env')", 'Um umhverfi í MOHO')}</h3><em>Hvar hleður ${clientName()} sig?</em></header>
      <div class="mb-spjold tvo">${[['solo', 'Einvera og ró'], ['group', 'Hópur og félagsskapur']].map(([k, t]) => { const st = S.socialPrefRev && ACTIVE_CLIENT.trueSocialPref === k; return spjald(k, t, t, st, !st && S.guessSocialPref === k, S.socialPrefRev || laest, `setSocialPrefGuess('${k}')`); }).join('')}</div></section>`;
  }
  function takkar(laest) {
    const bak = fu || S.diagConfirmed ? '' : `<button type="button" onclick="setInterviewSub('qa')">Til baka í viðtalið</button>`;
    const stadfesta = laest ? '' : `<button type="button" class="gull" onclick="confirmDiagnosis(${fu})">Staðfesta mat</button>`;
    const afram = !fu ? (S.diagConfirmed ? `<button type="button" class="gull" onclick="openCopmScreen('pick')">Áfram í markmiðin (COPM)</button>` : '')
      : S.lastOutcome === 'relapse' ? `<button type="button" class="${laest ? 'gull' : ''}" onclick="startNextDay()">${vikaVirk() ? 'Ljúka deginum' : `Hefja dag ${S.day + 1}`}</button>`
      : `<button type="button" class="${laest ? 'gull' : ''}" onclick="openWs('hub')">Áfram í eflingartíma</button>`;
    return { bak, stadfesta, afram };
  }

  function syna(isFollowUp = false) {
    const e = rot(), scr = document.getElementById('scr-dlg'), lykill = ACTIVE_CLIENT.id + S.phase + S.day; fu = isFollowUp;
    if (opid !== lykill || e.classList.contains('hidden')) { if (opid !== lykill) { bls = 0; mida = 0; } tilvisun = false; opid = lykill; }
    const laest = fu ? (S.fuDiagDoneDay >= S.day || allDiagConfirmed()) : S.diagConfirmed, t = takkar(laest), fb = S.dlgFb && laest ? S.dlgFb.text.replace(/^✓\s*/, '') : '';
    e.classList.remove('hidden');
    e.innerHTML = `<canvas id="mb-bok" aria-hidden="true"></canvas><div id="mb-inni">
      <div class="mb-sida" data-bls="0">
        <div class="mb-halft">${midiHtml()}</div><div class="mb-halft">${mohostHtml(laest)}</div>
        <footer class="mb-fletta">${t.bak}<button type="button" class="gull" onclick="MATSBLAD.sida(1)">Næsta síða</button></footer></div>
      <div class="mb-sida" data-bls="1">${laest ? '' : `<button type="button" class="mb-dev" onclick="cheatFillCorrectDiag(${fu})" title="Prófunartakki: velur og staðfestir allt rétt strax">Velja allt rétt</button>`}
        <div class="mb-halft">${ahugiHtml(laest)}</div><div class="mb-halft">${umhverfiHtml(laest)}${fb ? `<p class="mb-svar">${fb}</p>` : ''}</div>
        <footer><button type="button" class="mb-bak" onclick="MATSBLAD.sida(0)">Fyrri síða</button>${t.bak.replace('<button', '<button class="mb-adeins-pc"')}${t.stadfesta}${t.afram}</footer></div></div>`;
    BORD4.teiknaTakn(e);
    e.querySelectorAll('[data-mynd]').forEach(cv => cv.getContext('2d').drawImage(BORD4.teikning(cv.dataset.mynd), 0, 0));
    stilla(scr);
  }
  // Mælir skjáinn, velur snið (opin bók, ein síða, lág opna), teiknar bókina og minnkar textann á miðanum ef hann er langur
  function stilla(scr) {
    const e = rot(), rw = scr.clientWidth, rh = scr.clientHeight; if (!rw || !rh) return;
    const simi = rw < 760 && rh > rw * .9, ligg = !simi && Math.min(rw / 1240, rh / 640) < .66, topp = 44;
    const z = simi ? Math.min(rw / 390, (rh - topp) / 640) : ligg ? Math.min(rw / 860, (rh - topp) / 326) : Math.min(1.5, rw / 1240, (rh - topp) / 590), W = Math.ceil(rw / z), H = Math.ceil(rh / z), t = Math.ceil(topp / z);
    e.className = simi ? 'simi' : ligg ? 'ligg' : 'pc'; e.dataset.bls = bls; Object.assign(e.style, { zoom: z, width: W + 'px', height: H + 'px' });
    const b = simi ? H - 24 : ligg ? H - 20 : Math.min(H - 30, t + 640), a = t + 8, L = simi ? W - 18 : Math.min(ligg ? 440 : 590, (W >> 1) - 34);
    const cv = document.getElementById('mb-bok'); cv.width = Math.ceil(W / 2); cv.height = Math.ceil(H / 2); cv.style.width = cv.width * 2 + 'px'; cv.style.height = cv.height * 2 + 'px';
    cv.getContext('2d').drawImage(BORD4.bok(cv.width, cv.height, { m: simi ? 0 : W >> 2, a: a >> 1, b: b >> 1, L: L >> 1, ein: simi, lagt: ligg }), 0, 0);
    const inni = document.getElementById('mb-inni'), x = simi ? 0 : (W >> 1) - L; Object.assign(inni.style, { left: x + 'px', top: a + 'px', width: (simi ? L : L * 2) + 'px', height: b - a - 16 + 'px' });
    const m = e.querySelector('.mb-texti'); if (m && m.clientHeight) for (let n = 20; n > 11 && m.scrollHeight > m.clientHeight; n--) m.style.fontSize = n + 'px';
  }
  addEventListener('resize', () => requestAnimationFrame(() => { if (S && document.body.classList.contains('in-deduce')) syna(fu); }));
  if (document.fonts) document.fonts.load('20px "Jersey 15"').then(() => { if (S && document.body.classList.contains('in-deduce')) syna(fu); });   // miðinn er mældur með réttu letri
  const teikna = () => { SFX.tap(); syna(fu); };
  return { syna, sida(n) { bls = n; teikna(); }, fletta() { mida = (mida + 1) % Math.ceil(S.clues.length / A_SIDU); teikna(); }, tilvisun() { tilvisun = !tilvisun; teikna(); } };
})();
