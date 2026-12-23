// ============================================================================
// NÝI EFLINGARTÍMINN — MÁLSVÖRN: SÍMINN Á BORÐINU (js/engine/enablement_simi.js)
// mechanic_plan.md 1.0b („Málsvörn: Síminn á borðinu“) og frumgerd_adlaga.html.
// Skráir sig í EF_LEIKIR.advocate (sjá efst í enablement.js). Staðan er í S.ef.simi.
//
//   - Sími stendur á pixel-borðinu og sýnir fyrra símtalið (t.d. Gylfa á Degi 2) sem
//     spjallbólur. Aldrei fleiri en 3 á skjánum; í byrjun sjást síðustu skilaboðin.
//   - Haldið inni ◀◀ spólar til baka, ▶▶ áfram, hraðar því lengur sem haldið er.
//     VCR-áhrif: OSD-texti, skannlínur, truflunarband, hristingur og litaskil.
//     PC: ← / → haldið inni, Enter.
//   - Slæmu svörin (þar sem skjólstæðingurinn gaf eftir) blikka rauð þegar spólun
//     stoppar. Ýtt á eitt: iðjuþjálfinn segir hvernig hefði mátt svara (talblaðran „ÞÚ“,
//     án vals), skjólstæðingurinn bregst við og svarið er tekið upp á nýtt á skjánum.
//   - Batteríið er tímamælirinn: það tæmist meðan leitað er, ekki meðan þið talið saman.
//   - Árangur: max(1, round(3 × lagað / fjöldi)). Áhrif: executeAutoAdvocacy (workshop.js)
//     og nýju svörin verða talpunktar í næsta símtali (S.efTalpunktar, efTalpunktar()).
// Símtalið er í js/clients/<nafn>/enablement.js (aefing[advId][…].simtalid); varatexti og
// viðmót í enablement_text.js. Síminn er teiknaður á strigann (drawScene) og skjárinn er
// DOM ofan á honum (#ef-simi), svo textinn sé læsilegur. Lykkjan (setTimeout, svo hún gangi
// líka headless) og hlustararnir eru stöðvuð í stop() (efClearFlow) og ræst í mount().
// Spólunin sjálf (stefna, hröðun) er inntak og ekki í S.
// ============================================================================

// --- Stillingar (tölur sem notandinn stillir í prófun; EFLINGARTIMI_SMIDI.md kafli 7) ---
const EF_MV_BATTERI = 30;       // sekúndur af leit (notandinn tvöfaldaði 15 sek 2026-12-21)
const EF_MV_LETT = 0.6;         // „Létt“ (erLett() í state.js): batteríið tæmist svona hratt
const EF_MV_HRADI0 = 2.5;       // skilaboð á sek þegar byrjað er að halda inni
const EF_MV_HRADI1 = 12;        // skilaboð á sek þegar haldið hefur verið í EF_MV_HRODUN sek
const EF_MV_HRODUN = 1.4;       // sek þar til fullum hraða er náð (×2 → ×4 → ×8 á OSD)
const EF_MV_SYNILEG = 3;        // mest 3 talblöðrur á skjánum
const EF_MV_SVAR_MS = 1100;     // ms frá því iðjuþjálfinn talar þar til skjólstæðingurinn svarar (200 í minni hreyfingu)
const EF_MV_TIK = 33;           // ms milli skrefa lykkjunnar

let efmvTimer = null;           // setTimeout-auðkenni lykkjunnar
let efmvLast = 0;
let efmvOn = false;             // hlustararnir skráðir
let efmvGeoKey = '';            // síðasta staðsetning skjásins (DOM) svo hún sé aðeins sett ef hún breytist
// Inntak meðan haldið er inni (ekki í S): stefna, hve lengi, hröðun og brot af skrefi
const efmvIn = { dir: 0, held: 0, acc: 0, step: 0, rec: null, blink: 0 };

function efmvUi() { return EF_TEXT.malsvornSimiUi; }
function efmvS() { return (S && S.ef && S.ef.simi) || null; }
function efmvReduce() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}
function efmvLive() { return efIsActive() && S.ef.stage === 'game' && S.ef.path === 'advocate' && !!efmvS(); }

// Æfingin (aefing[advId] í persónutextanum) og símtalið hennar, eða almennur varatexti
function efmvPrep() {
  const s = efmvS();
  return (s && typeof efmPrep === 'function' ? efmPrep(s.advId) : null) || {};
}
function efmvData() {
  const s = efmvS(), gen = EF_TEXT.simtalid || {};
  const own = (s && s.simtalid) || efmvPrep().simtalid || {};
  const d = Object.assign({}, gen, own);
  d.linur = (Array.isArray(own.linur) && own.linur.length ? own.linur : (gen.linur || [])).slice();
  d.lok = Object.assign({}, gen.lok || {}, own.lok || {});
  return d;
}
// Skilaboðin á skjánum: línur símtalsins + „Símtali lokið“ í lokin
function efmvMsgs() {
  const d = efmvData();
  return d.linur.concat([{ hver: 'lok', t: efFill(efmvUi().simtaliLokid, { lengd: d.lengd || '' }) }]);
}
function efmvBad() { return efmvMsgs().map((m, i) => (m.betra ? i : -1)).filter(i => i >= 0); }
function efmvMinPos() { return Math.min(EF_MV_SYNILEG - 1, efmvMsgs().length - 1); }
function efmvVisible() {
  const s = efmvS();
  const out = [];
  for (let i = s.pos - (EF_MV_SYNILEG - 1); i <= s.pos; i++) if (i >= 0) out.push(i);
  return out;
}
function efmvIsBad(i) { const s = efmvS(), m = efmvMsgs()[i]; return !!(m && m.betra && !s.lagad.includes(i)); }
function efmvAdv() { const s = efmvS(); return s ? (ACTIVE_CLIENT.advocacyOpts || []).find(a => a.id === s.advId) || null : null; }
// {vid} = viðmælandinn í þolfalli („símtalið við Gylfa“)
function efmvVars() { const d = efmvData(); return { vid: d.vid || d.hinn || '', VID: String(d.vid || d.hinn || '').toLocaleUpperCase('is') }; }

// ---------------------------------------------------------------------------
// Rúmfræði símans (pixlar senunnar). Hann er alltaf í laginu eins og sími (EF_MV_HLUTFALL),
// aldrei klemmdur í kassa. PC: stendur vinstra megin við skjólstæðinginn; sími: fyrir miðju og má
// skyggja á skjólstæðinginn (nafnið er þá í talblöðrunni). Skjárinn (DOM) liggur ofan á.
// ---------------------------------------------------------------------------
const EF_MV_HLUTFALL = 1.85;     // hæð / breidd
function efmvGeo() {
  const g = efs.g, P = efs.P;
  const yb = Math.round(g.yn - (g.phone ? 5 : 4));
  // nærbrún borðsins þar sem síminn stendur: hann má ekki standa út fyrir hana
  const half = Math.floor(g.HW / efsProj(0, Math.max(0, efsUnproj(g.cx, yb).v)).Z) - 6;
  const litill = efs.H * P < 420;                            // lítill sími: talblaðran er líka minni
  const topLim = !g.phone ? 6 : litill ? 26 : 37;            // sími: rétt neðan við talblöðruna
  const ph = Math.max(80, Math.min(yb - topLim, Math.round(600 / P)));
  // á allra minnstu skjám er hann aðeins breiðari svo textinn rúmist
  const pw = 2 * Math.floor(Math.min(2 * half, Math.max(ph / EF_MV_HLUTFALL, Math.min(ph / 1.5, 186 / P))) / 2);
  // PC: vinstra megin við skjólstæðinginn, en alltaf á borðinu (má skyggja á öxlina)
  const cx = g.phone ? Math.round(g.cx) : Math.max(Math.round(g.cx - half + pw / 2), Math.round(g.cx - 60 - pw / 2));
  const x0 = cx - pw / 2, y0 = yb - ph;
  const sx = x0 + 5, sy = y0 + 10, sw = pw - 10, sh = ph - 10 - 13;
  return { x0, y0, pw, ph, yb, cx, sx, sy, sw, sh, bar: 10 };
}

// ---------------------------------------------------------------------------
// Teikning símans á strigann (kallað úr efsDraw). Sami dökkgræni sími með silfurbrún og í
// símtölunum á kvöldin (.phone-device í phone_chat.css).
// ---------------------------------------------------------------------------
function efmvDraw(ctx) {
  const s = efmvS();
  if (!s || !efs.g) return;
  const G = efmvGeo(), { x0, y0, pw, ph, sx, sy, sw, sh } = G;
  const p = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); };
  ctx.imageSmoothingEnabled = false;
  // skuggi á borðinu og lítill viðarstandur sem síminn hallar í
  p(x0 + 4, G.yb - 2, pw + 4, 5, 'rgba(10,5,2,0.45)');
  const stw = Math.round(pw * 0.56), stx = G.cx - Math.floor(stw / 2);
  p(stx - 1, G.yb - 5, stw + 2, 8, EFS_INK);
  p(stx, G.yb - 4, stw, 6, EFS_WOOD[3]);
  p(stx, G.yb - 4, stw, 1, EFS_WOOD[6]);
  p(stx, G.yb + 1, stw, 1, EFS_WOOD[1]);
  // skelin: blek, silfurbrún og dökkgrænn búkur með köflóttri áferð (hornpixlum sleppt)
  const svart = '#0a120f';
  p(x0 + 1, y0, pw - 2, ph, svart); p(x0, y0 + 1, pw, ph - 2, svart);
  p(x0 + 2, y0 + 1, pw - 4, ph - 2, '#c6d3dc'); p(x0 + 1, y0 + 2, pw - 2, ph - 4, '#c6d3dc');
  p(x0 + 2, y0 + 1, pw - 4, 1, '#eef4f8');
  p(x0 + pw - 3, y0 + 2, 2, ph - 4, '#8b9eab'); p(x0 + 2, y0 + ph - 3, pw - 4, 2, '#7c909e');
  p(x0 + 3, y0 + 3, pw - 6, ph - 6, '#143327');
  ctx.fillStyle = '#1c4636';
  for (let y = y0 + 3; y < y0 + ph - 3; y++) for (let x = x0 + 3 + (y & 1); x < x0 + pw - 3; x += 2) ctx.fillRect(x, y, 1, 1);
  p(x0 + 3, y0 + 3, pw - 6, 1, '#265946');
  p(G.cx - 11, y0 + 5, 22, 3, svart);                          // hátalari
  for (let x = G.cx - 10; x < G.cx + 10; x += 2) p(x, y0 + 6, 1, 1, '#dce5ec');
  p(x0 + pw - 10, y0 + 5, 4, 3, '#cbd5e1'); p(x0 + pw - 9, y0 + 6, 2, 1, '#60a5fa');   // myndavél
  p(sx - 1, sy - 1, sw + 2, sh + 2, svart);
  p(sx, sy, sw, sh, '#0f1f1a');                                // skjárinn
  p(sx, sy, sw, 9, '#16382b'); p(sx, sy + 9, sw, 1, svart);
  const hy = y0 + ph - 10;                                     // takkarnir neðst: valmynd, heim, til baka
  p(G.cx - 11, hy, 22, 6, svart); p(G.cx - 10, hy + 1, 20, 4, '#dce5ec'); p(G.cx - 9, hy + 2, 18, 2, '#143327');
  const hx = Math.round(pw * 0.3);
  [0, 2, 4].forEach(d => p(G.cx - hx - 2, hy + d + 1, 5, 1, '#8fb2a5'));
  p(G.cx + hx - 2, hy + 2, 5, 1, '#8fb2a5'); p(G.cx + hx - 1, hy + 1, 1, 3, '#8fb2a5'); p(G.cx + hx + 2, hy + 3, 1, 2, '#8fb2a5'); p(G.cx + hx, hy + 5, 3, 1, '#8fb2a5');
  // Stöðustika: klukka, viðmælandinn og batteríið (tímamælirinn)
  const ink = '#e2eef5';
  if (s.mode !== 'tomur') {
    efsText(ctx, '19:30', sx + 3, sy + 2, ink, 1, 'left');
    efsText(ctx, efStrip(efmvData().hinn || ''), G.cx, sy + 2, '#a9c9bd', 1, 'center', sw - 58);
  }
  const f = Math.max(0, s.bat / EF_MV_BATTERI);
  const col = f > 0.5 ? '#4fb06d' : f > 0.25 ? '#ecc26c' : '#e05252';
  const show = !(f <= 0.25 && f > 0 && Math.floor(performance.now() / 250) % 2);
  const bx = sx + sw - 17, by = sy + 2;
  p(bx, by, 13, 5, ink); p(bx + 1, by + 1, 11, 3, '#0f1f1a'); p(bx + 13, by + 1, 1, 3, ink);
  if (show && f > 0) p(bx + 1, by + 1, Math.max(1, Math.ceil(11 * f)), 3, col);
  efmvPlace(G);
}

// Skjárinn (DOM) settur ofan á skjá símans; aðeins þegar staðsetningin breytist
function efmvPlace(G) {
  const scr = document.getElementById('ef-simi');
  const wrapEl = document.getElementById('ef-stage');
  if (!scr || !wrapEl || !efs.cv) return;
  const wrap = wrapEl.getBoundingClientRect(), r = efs.cv.getBoundingClientRect(), P = efs.P;
  const left = Math.round(r.left - wrap.left + G.sx * P), top = Math.round(r.top - wrap.top + (G.sy + G.bar) * P);
  const w = G.sw * P, h = (G.sh - G.bar) * P;
  const key = `${left}|${top}|${w}|${h}|${P}`;
  if (key === efmvGeoKey && !scr.classList.contains('hidden')) return;
  efmvGeoKey = key;
  Object.assign(scr.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' });
  scr.style.setProperty('--efp', P + 'px');
  scr.classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// Skjárinn: skilaboðin, OSD og VCR-áhrifin (DOM, allt með textContent)
// ---------------------------------------------------------------------------
function efmvRenderScreen() {
  const scr = document.getElementById('ef-simi'), s = efmvS();
  if (!scr || !s) return;
  const ui = efmvUi(), d = efmvData(), msgs = efmvMsgs();
  const hann = (ACTIVE_CLIENT && ACTIVE_CLIENT.name ? ACTIVE_CLIENT.name : '').toLocaleUpperCase('is');
  const hinn = efStrip(d.hinn || '').toLocaleUpperCase('is');
  const kids = [efEl('div', 'ef-simi-osd'), efEl('div', 'ef-simi-band')];
  const list = efEl('div', 'ef-simi-msgs');
  efmvVisible().forEach(i => {
    const m = msgs[i], fixed = s.lagad.includes(i), bad = efmvIsBad(i) && efmvIn.dir === 0;
    const kind = m.hver === 'hinn' ? 'g' : m.hver === 'lok' ? 'x' : 'j';
    const b = efEl('div', 'ef-simi-msg ' + kind + (bad ? ' slaemt' + (s.mode === 'leit' ? ' virkt' : '') : '')
      + (fixed ? ' lagad' : '') + (efmvIn.rec === i ? ' rec' : ''));
    if (kind !== 'x') {
      const who = efEl('span', 'ef-simi-who', kind === 'g' ? hinn : hann);
      if (fixed) who.textContent += ' · ' + ui.nyttSvar;
      b.appendChild(who);
    }
    b.appendChild(document.createTextNode(efStrip(fixed ? m.betra : m.t)));
    if (bad && s.mode === 'leit') { b.dataset.efact = 'g:laga:' + i; b.setAttribute('role', 'button'); }
    list.appendChild(b);
  });
  kids.push(list, efEl('div', 'ef-simi-scan'), efEl('div', 'ef-simi-dead', ui.dautt));
  scr.replaceChildren(...kids);
  scr.classList.toggle('spolar', efmvIn.dir !== 0);
  scr.classList.toggle('tomur', s.mode === 'tomur');
  scr.style.setProperty('--efb', String(0.55 + 0.45 * Math.max(0, s.bat / EF_MV_BATTERI)));
  efmvRenderOsd();
}

function efmvRenderOsd() {
  const osd = document.querySelector('#ef-simi .ef-simi-osd'), s = efmvS();
  if (!osd || !s) return;
  const x = efmvIn.acc > 0.66 ? 8 : efmvIn.acc > 0.33 ? 4 : 2;
  osd.className = 'ef-simi-osd';
  if (s.mode === 'segja') { osd.textContent = '● REC'; osd.classList.add('rec', 'blikk'); }
  else if (s.mode === 'buid' || s.mode === 'tomur') osd.textContent = '■ STOP';
  else if (efmvIn.dir < 0) osd.textContent = '◀◀ ×' + x;
  else if (efmvIn.dir > 0) osd.textContent = '▶▶ ×' + x;
  else { osd.textContent = '▮▮'; osd.classList.add('blikk'); }
}

// Skjárinn, stikan, „Næst:“ og hnapparnir (ekki meðan haldið er inni: þá er hnappurinn
// sem haldið er á látinn vera, sjá efmvPress)
function efmvAll() {
  if (!efmvLive()) return;
  efRefreshUi();
  efmvRenderScreen();
  efs.dirty = true;
}

// ---------------------------------------------------------------------------
// Spólun (haldið inni) og lykkjan
// ---------------------------------------------------------------------------
function efmvPress(dir, btn) {
  const s = efmvS();
  if (!efmvLive() || s.mode !== 'leit') return;
  efmvIn.dir = dir; efmvIn.held = 0; efmvIn.acc = 0; efmvIn.step = 0;
  document.querySelectorAll('#ef-acts .ef-hold').forEach(b => b.classList.toggle('ahald', b === btn));
  efmvRenderScreen();
  efRenderHint();
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
}

function efmvRelease() {
  if (!efmvIn.dir) return;
  efmvIn.dir = 0; efmvIn.acc = 0; efmvIn.held = 0; efmvIn.step = 0;
  document.querySelectorAll('#ef-acts .ef-hold').forEach(b => b.classList.remove('ahald'));
  const scr = document.getElementById('ef-simi');
  if (scr) scr.style.transform = '';
  if (efmvLive()) { efmvRenderScreen(); efRenderHint(); }
}

function efmvTick() {
  efmvTimer = null;
  if (!efmvLive()) return;
  const s = efmvS();
  const now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - efmvLast) / 1000));
  efmvLast = now;
  if (s.mode === 'leit') {
    s.bat = Math.max(0, s.bat - dt * (erLett() ? EF_MV_LETT : 1));
    const scr = document.getElementById('ef-simi');
    if (efmvIn.dir !== 0) {
      efmvIn.held += dt;
      efmvIn.acc = Math.min(1, efmvIn.held / EF_MV_HRODUN);
      efmvIn.step += dt * (EF_MV_HRADI0 + efmvIn.acc * (EF_MV_HRADI1 - EF_MV_HRADI0));
      let moved = false;
      const last = efmvMsgs().length - 1, min = efmvMinPos();
      while (efmvIn.step >= 1) {
        efmvIn.step -= 1;
        const np = Math.max(min, Math.min(last, s.pos + efmvIn.dir));
        if (np !== s.pos) { s.pos = np; moved = true; }
      }
      if (moved) efmvRenderScreen(); else efmvRenderOsd();
      if (scr && !efmvReduce()) {                         // truflunarband og hristingur
        const band = scr.querySelector('.ef-simi-band');
        if (band) band.style.top = ((now / 6) % 110 - 10) + '%';
        scr.style.transform = `translateX(${Math.round((Math.random() - 0.5) * 3)}px)`;
      }
    }
    if (s.bat <= 0) {
      s.mode = 'tomur';
      efmvRelease();
      efmvAll();
      efLater(1600, () => { if (efmvLive()) efFinish(efmvScore()); });
    }
  }
  // batteríið blikkar og skjárinn dofnar
  if (now - efmvIn.blink > 120) {
    efmvIn.blink = now;
    efs.dirty = true;
    const scr = document.getElementById('ef-simi');
    if (scr) scr.style.setProperty('--efb', String(0.55 + 0.45 * Math.max(0, s.bat / EF_MV_BATTERI)));
  }
  efmvTimer = setTimeout(efmvTick, EF_MV_TIK);
}

// ---------------------------------------------------------------------------
// Slæmt svar staðfest → iðjuþjálfinn talar → skjólstæðingurinn bregst við → nýtt svar
// ---------------------------------------------------------------------------
function efmvConfirm(i) {
  const s = efmvS();
  if (!efmvLive() || s.mode !== 'leit' || efmvIn.dir !== 0 || !efmvIsBad(i) || !efmvVisible().includes(i)) return;
  s.mode = 'segja';
  s.say = { i, jo: false };
  efmvAll();
  efmvReveal(efmvReduce() ? 200 : EF_MV_SVAR_MS);
}

function efmvReveal(ms) {
  const s = efmvS();
  efLater(ms, () => {
    if (!efmvLive() || s.mode !== 'segja' || !s.say || s.say.jo) return;
    const m = efmvMsgs()[s.say.i] || {};
    if (!s.lagad.includes(s.say.i)) s.lagad.push(s.say.i);
    s.say.jo = true;
    S.ef.say = efFill(m.vidbragd || efLine(efmvData().vidbragd) || '');
    S.ef.mood = 'interested';
    efmvIn.rec = s.say.i;
    efmvAll();
    efFigHop(4);
    if (typeof SFX !== 'undefined' && SFX.star) SFX.star(1);
    efLater(500, () => { efmvIn.rec = null; });
  });
}

function efmvResume() {
  const s = efmvS();
  if (!efmvLive() || s.mode !== 'segja' || !s.say || !s.say.jo) return;
  s.say = null;
  if (s.lagad.length >= efmvBad().length) {
    s.mode = 'buid';
    efmvAll();
    efLater(1200, () => { if (efmvLive()) efFinish(efmvScore()); });
    return;
  }
  s.mode = 'leit';
  efmvAll();
}

// Lyklaborð: ← / → haldið inni, Enter staðfestir nýjasta slæma svarið á skjánum (eða heldur áfram)
function efmvOnKeyDown(e) {
  if (!efmvLive()) return;
  const s = efmvS();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (e.repeat || s.mode !== 'leit') return;
    efmvPress(e.key === 'ArrowLeft' ? -1 : 1, document.querySelector(`#ef-acts [data-efact="g:${e.key === 'ArrowLeft' ? 'tilbaka' : 'afram'}"]`));
  } else if (e.key === 'Enter' && !e.repeat) {
    if (e.target && e.target.closest && e.target.closest('button')) return;   // hnappurinn sjálfur sér um það
    e.preventDefault();
    if (s.mode === 'segja') { efmvResume(); return; }
    const v = efmvVisible().filter(efmvIsBad);
    if (efmvIn.dir === 0 && v.length) efmvConfirm(v[v.length - 1]);
  }
}
function efmvOnKeyUp(e) {
  if ((e.key === 'ArrowLeft' && efmvIn.dir < 0) || (e.key === 'ArrowRight' && efmvIn.dir > 0)) efmvRelease();
}
// Haldtakkarnir (◀◀ / ▶▶) eru venjulegir pixel-hnappar rammans; ýtt er niður á þá hér
function efmvOnDown(e) {
  const b = e.target.closest && e.target.closest('#ef-acts .ef-hold');
  if (!b || b.disabled || !efmvLive()) return;
  e.preventDefault();
  try { b.setPointerCapture(e.pointerId); } catch (err) {}
  efmvPress(b.dataset.efact === 'g:tilbaka' ? -1 : 1, b);
}
function efmvOnUp() { efmvRelease(); }
function efmvOnMenu(e) { if (e.target.closest && e.target.closest('#ef-acts .ef-hold')) e.preventDefault(); }

function efmvStop() {
  if (efmvTimer) { clearTimeout(efmvTimer); efmvTimer = null; }
  if (efmvOn) {
    const acts = document.getElementById('ef-acts');
    if (acts) { acts.removeEventListener('pointerdown', efmvOnDown); acts.removeEventListener('contextmenu', efmvOnMenu); }
    window.removeEventListener('pointerup', efmvOnUp);
    window.removeEventListener('pointercancel', efmvOnUp);
    window.removeEventListener('blur', efmvOnUp);
    document.removeEventListener('keydown', efmvOnKeyDown);
    document.removeEventListener('keyup', efmvOnKeyUp);
    efmvOn = false;
  }
  efmvIn.dir = 0; efmvIn.acc = 0; efmvIn.held = 0; efmvIn.step = 0; efmvIn.rec = null;
  efmvGeoKey = '';
  const scr = document.getElementById('ef-simi');
  if (scr) { scr.classList.add('hidden'); scr.replaceChildren(); scr.style.transform = ''; }
}

// ---------------------------------------------------------------------------
// Árangur, áhrif og lokin
// ---------------------------------------------------------------------------
function efmvScore() {
  const s = efmvS(), tot = efmvBad().length;
  if (!s || !tot) return 1;
  return Math.max(1, Math.min(3, Math.round(3 * s.lagad.length / tot)));
}

// Talpunktarnir: nýju svörin sem náðust, í röð símtalsins (seinna = önnur orð í símtalinu síðar)
function efmvTalpunktar() {
  const s = efmvS(), msgs = efmvMsgs();
  return efmvBad().filter(i => s.lagad.includes(i)).map(i => msgs[i].seinna || msgs[i].betra);
}

function efmvApply(lvl) {
  const s = efmvS(), adv = efmvAdv(), ctx = buildWsPathContext();
  if (!adv) { executeAutoCollaborate(ctx.nextCh, false, null, 1); return; }
  executeAutoAdvocacy(adv, ctx.nextCh, null, lvl);
  const linur = efmvTalpunktar();
  if (linur.length && s.fyrir) {
    if (!S.efTalpunktar) S.efTalpunktar = {};
    S.efTalpunktar[s.advId] = { fyrir: s.fyrir, linur };
  }
  if (S.wsResult) S.wsResult.clientQuote = efFill(efLine(efmvData().lok[lvl]));
}

function efmvResult(lvl) {
  const s = efmvS(), ui = efmvUi(), adv = efmvAdv(), d = efmvData(), v = efmvVars();
  const n = s.lagad.length, m = efmvBad().length;
  const checks = [
    { ok: true, text: efFill(ui.alltaf, v) },
    { ok: n >= m, text: efFill(ui.lagad, { n, m }) + (s.mode === 'tomur' ? ui.batteri : '') }
  ];
  const tomorrow = [];
  const boost = adv && adv.mohoBoost ? Object.entries(adv.mohoBoost).map(([k, x]) => `+${x} ${(DOM_META[k] || {}).short || k}`).join(', ') : '';
  tomorrow.push(efFill(boost ? ui.skrad : ui.skradAn, { boost }));
  if (adv && adv.targetDay) tomorrow.push(efFill(ui.markdagur, { d: adv.targetDay }));
  if (lvl >= 2) tomorrow.push(efFill(ui.morgun2, { n: typeof EF_ADV_COMM !== 'undefined' ? EF_ADV_COMM : 2 }));
  const talp = efmvTalpunktar();
  // (dagurinn er ekki nefndur: hann getur færst síðar í vikunni, t.d. getFollowUpDayMap hjá Jónasi)
  if (talp.length) {
    tomorrow.push(efFill(ui.talpunktar));
    talp.forEach(t => tomorrow.push('• ' + efStrip(t)));
  } else tomorrow.push(ui.talpunktarEngir);
  if (d.ahrif) tomorrow.push(efFill(d.ahrif));
  return { checks, tomorrow, say: efFill(efLine(d.lok[lvl])) };
}

// ---------------------------------------------------------------------------
// Skráning í EF_LEIKIR
// ---------------------------------------------------------------------------
EF_LEIKIR.advocate = {
  bubbleTop: true,      // talblaðran fer efst í síma (síminn stendur fyrir framan hann)
  nafnIBlodru: true,    // sími: síminn skyggir á skjólstæðinginn, svo nafnið er í blöðrunni í stað stélsins
  cup: false,           // glasið (Traust) víkur: síminn stendur þar

  titill() {
    const ui = efmvUi(), v = efmvVars();
    return { markmid: efFill(ui.markmid, v), reglur: ui.reglur.map(r => efFill(r, Object.assign({ n: efmvBad().length }, v))) };
  },

  start() {
    const p = efProb('advocate') || {};
    const prep = (typeof efmPrep === 'function' ? efmPrep(p.advId) : null) || {};
    S.ef.simi = {
      advId: p.advId || null, fyrir: prep.fyrir || null,
      simtalid: prep.simtalid || null,
      pos: 0, bat: EF_MV_BATTERI, lagad: [],
      mode: 'leit',          // 'leit' | 'segja' | 'buid' | 'tomur'
      say: null              // { i, jo } meðan þið talið saman
    };
    S.ef.simi.pos = efmvMsgs().length - 1;   // í byrjun sjást síðustu skilaboðin
    efmvIn.dir = 0; efmvIn.rec = null;
    S.ef.say = efFill(efLine(efmvData().byrja));
    S.ef.mood = 'anxious';
  },

  cards() { return []; },

  bar() {
    const s = efmvS(), ui = efmvUi();
    if (!s) return {};
    return { left: ui.lagadStika, dots: { n: s.lagad.length, max: efmvBad().length }, goal: efFill(ui.stika),
      task: efFill(ui.simtalid, efmvVars()) };
  },

  hint() {
    const s = efmvS(), N = efmvUi().nast;
    if (!s) return ['', ''];
    if (s.mode === 'segja') return s.say && s.say.jo ? [N.talid, N.talidAfram] : [N.talid, N.talidTexti];
    if (s.mode === 'buid') return [N.buid, ''];
    if (s.mode === 'tomur') return [N.tomur, ''];
    if (efmvIn.dir !== 0) return [N.spolar, N.spolarTexti];
    if (efmvVisible().some(efmvIsBad)) return [N.tharna, N.tharnaTexti];
    return [N.nast, efHasHover() ? N.nastPc : N.nastTexti];
  },

  actions() {
    const s = efmvS(), ui = efmvUi();
    if (!s) return [];
    if (s.mode === 'leit') {
      return [{ id: 'tilbaka', label: ui.tilbaka, sub: ui.halda, cls: 'ef-hold' + (efmvIn.dir < 0 ? ' ahald' : '') },
        { id: 'afram', label: ui.afram, sub: ui.halda, cls: 'ef-hold' + (efmvIn.dir > 0 ? ' ahald' : '') }];
    }
    if (s.mode === 'segja' && s.say && s.say.jo) return [{ id: 'halda', label: ui.haldaAfram, sub: ui.haldaAframSub, main: true }];
    return [];
  },

  // Smellir: slæmt svar á skjánum (data-efact „g:laga:N“) eða „Halda áfram“. Haldtakkarnir
  // spóla aðeins meðan haldið er inni (efmvOnDown), svo smellur á þá gerir ekkert.
  action(id) {
    if (id === 'halda') { efmvResume(); return; }
    if (id.startsWith('laga:')) efmvConfirm(+id.slice(5));
  },

  // ÞÚ: talblaða iðjuþjálfans, yfir hnapparöðinni. Hverfur þegar „Halda áfram“ birtist (þá er
  // nýja svarið komið á skjá símans).
  note() {
    const s = efmvS();
    if (!s || s.mode !== 'segja' || !s.say || s.say.jo) return null;
    const m = efmvMsgs()[s.say.i] || {};
    return { kicker: efmvUi().thu, text: m.betra || '', cls: 'thu' };
  },

  score: efmvScore,
  apply: efmvApply,
  result: efmvResult,

  cheatBest() {
    const s = efmvS();
    efmvStop();
    if (!s) { efFinish(1); return; }
    s.lagad = efmvBad();
    s.say = null; s.mode = 'buid';
    efFinish(3);
  },

  stop: efmvStop,
  mount() {
    const s = efmvS();
    if (!s) return;
    if (!efmvOn) {
      const acts = document.getElementById('ef-acts');
      if (acts) { acts.addEventListener('pointerdown', efmvOnDown); acts.addEventListener('contextmenu', efmvOnMenu); }
      window.addEventListener('pointerup', efmvOnUp);
      window.addEventListener('pointercancel', efmvOnUp);
      window.addEventListener('blur', efmvOnUp);
      document.addEventListener('keydown', efmvOnKeyDown);
      document.addEventListener('keyup', efmvOnKeyUp);
      efmvOn = true;
    }
    efmvGeoKey = '';
    efmvRenderScreen();
    efs.dirty = true;
    // Biðtímar sem efClearFlow hreinsaði (t.d. render() í miðju samtali) eru settir aftur
    if (s.mode === 'segja' && s.say && !s.say.jo) efmvReveal(300);
    else if (s.mode === 'buid' || s.mode === 'tomur') efLater(700, () => { if (efmvLive()) efFinish(efmvScore()); });
    if (!efmvTimer) { efmvLast = performance.now(); efmvTimer = setTimeout(efmvTick, EF_MV_TIK); }
  },
  drawScene: efmvDraw
};
