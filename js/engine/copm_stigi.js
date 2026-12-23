// ============================================================================
// STIGINN: COPM-MARKMIÐASETNING SEM SMÁLEIKUR (js/engine/copm_stigi.js)
// Spilarinn dregur stiga upp að markmiðinu, persónan klifrar hann og hæðin ræður
// þrepi markmiðsspilsins: Varlegt / Passlegt / Metnaðarfullt.
//
// copm_core.js kallar á STIGI.setja(markmið) úr renderCopmScreen() þegar
// S.copmStep === 'stigi'. Í lokin kallar Stiginn á finalizeCopmTierPick() og
// finishCopmScreen(). Staða leiksins sjálfs (G) er hér en EKKI í S: ef farið er
// fram/aftur í sögunni byrjar borðið upp á nýtt.
//
// Persónusértæk gögn: ACTIVE_CLIENT.stigi í js/clients/<nafn>/data.js.
//   stjorn: null (skipulag) | 'kassar' (ýta kössum burt) | 'stopp' (hitnar)
// Pixlaletur, litaspjald og dithering koma úr enablement_scene.js (efsText, EFS_*).
// Allt er inni í IIFE svo engin alþjóðleg nöfn rekist á.
// ============================================================================
const STIGI = (() => {
// Tölurnar sem ráða erfiðleikanum
const DAGAR = 6;                  // fjöldi stöpla í stiganum
const KOSTAR = [0, 16, 36, 64];   // þrek sem þrep upp um 1, 2 eða 3 kostar
const HVILD = 30;                 // þrek sem pallur gefur
const MAX_THREP = 3;              // hærra þrep en þetta er ómögulegt
const LEIDI = 3;                  // svona margir pallar í röð = leiði
// Sigrún: fjöldi kassa á hverjum stöpli eftir markmiði, þyngd hvers kassa á þrep, flugtími og viðvörunin á undan
const KASSAR = [[1, 1, 1, 1, 1, 0], [1, 1, 2, 1, 1, 0], [1, 2, 1, 2, 1, 0]], KASSI_THYNGD = 4, KASSI_FLUG = 1.5, KASSI_VIDVORUN = .55;
// Arnar: hve hratt hann hitnar (á sekúndu) og hvenær má stoppa hann
const HITNUN = [.8, .95, 1.1], HEITT = .5;
// „Létt“ (erLett() í state.js): kassar fljúga hægar, Arnar hitnar hægar og ein tilraun bætist við
const LETT = { flug: 1.6, hitnun: .65, tilraunir: 1 };
const SKY_KOSTAR = 2;             // þrep undir skýi kostar svona margfalt
const THREPHEITI = ['VARLEGT', 'PASSLEGT', 'METNAÐARFULLT'];
// Bjargráðin í Stiganum (gilda bara hér, tengjast ekki copingTools): k(ostnaður þreps) og h(víld) á stöplinum þar sem þau standa
const TAEKI = {
  handrid: { nafn: 'HANDRIÐ', k: .5, h: 1, hint: 'Handrið: eitt þrep verður helmingi léttara' },
  kaffi: { nafn: 'KAFFI', k: 1, h: 2, hint: 'Kaffi: tvöföld hvíld á púða' },
  vinur: { nafn: 'VINUR', k: 1, h: 2, hint: 'Vinur: tvöföld hvíld á púða' },
  skilti: { nafn: 'SKILTI', k: 1, h: 1, hint: '' }
};
const MARK = 5;                   // markmiðið er svona mörgum þrepum ofar en byrjunin
const DALKAR = DAGAR + 2;           // byrjunin og hillan bætast við
const THREP = [1, 3, 5];           // hæð sem gefur veikt, miðlungs og sterkt spil
const threpAf = u => u >= THREP[2] ? 2 : u >= THREP[1] ? 1 : u >= THREP[0] ? 0 : -1;
const THREPLYKLAR = ['gentle', 'balanced', 'ambitious'];
const SKY = [[4], [3], [3, 5]];     // stöplar með skýi eftir markmiði (persóna getur haft sín eigin)
const byrjunarThrek = t => Math.round(30 + t * 0.8);

// Kynningarkassarnir. {Nafn}/{Nafni}/{Nafns} = föllin úr inflections, {hann} o.fl. = fornofn; **feitletrað**.
// Setningin „Markmiðið er ekki …“ er persónubundin (stigi.ekkiMarkmid) og sleppt ef hana vantar.
const KASSAR_TEXTI = {
  copm: { titill: 'TÍMI TIL AÐ SETJA COPM-MARKMIÐ',
    a: ['Þú veist hvað er erfitt hjá {Nafni}. En hvað vill {hann} **geta gert**?', 'Í COPM ræður skjólstæðingurinn ferðinni. {Nafn} segir þér hvað skiptir {hannThf} mestu máli í daglegu lífi og þið setjið markmið út frá því.'],
    b: 'Þegar þið hafið unnið að markmiðinu metur {hann} hvernig gengur. Svo setjið þið nýtt.' },
  copmNaest: { titill: 'TÍMI TIL AÐ SETJA NÝTT COPM-MARKMIÐ', a: ['{Nafn} hefur náð góðum tökum á fyrra markmiðinu. Hvað skiptir {hannThf} mestu máli næst?'] },
  vill: '{Nafn} vill: ', markmid: 'Markmið {Nafns}: ',
  spil: '**Þú færð nýtt spil: {spil}**', spilSkyring: 'Hjálpaðu {Nafni} upp stigann. Því hærra sem {hann} kemst, því sterkara verður spilið.',
  bjargrad: 'Bjargráð',
  bjargradDraga: ['Dragðu bjargráðið í stigann. Það getur aðstoðað {Nafnþf} á leiðinni.', 'Dragðu eitt bjargráð í stigann. Það getur aðstoðað {Nafnþf} á leiðinni.'],
  bjargradSkyring: 'Bjargráð eru hagnýtar leiðir til að takast á við álag, þreytu og hindranir í daglegu lífi.',
  bjargradHvadan: ['Þetta fannstu með því að meta {Nafnþf} rétt. Það gildir bara í stiganum.', 'Þessi fannstu með því að meta {Nafnþf} rétt. Þau gilda bara í stiganum.']
};
function fylla(t) {
  const f = efFornofn();
  const m = { Nafn: clientName('nom'), 'Nafnþf': clientName('acc'), Nafni: clientName('dat'), Nafns: clientName('gen'), hann: f.hann, hannThf: f.hannThf, spil: gDef.stages[0].name };
  return t.replace(/\{([^}]+)\}/g, (x, k) => m[k] ?? x);
}

// Gögn persónunnar (ACTIVE_CLIENT.stigi) sameinuð sjálfgefnum gildum, svo ný persóna virki strax
const SJALFGEFID = {
  stjorn: null, kynning: '', ekkiMarkmid: '', vill: {},
  tilraunir: [2, 3, 3], sky: SKY, taeki: [{ id: 'handrid', krefst: 'mot' }, { id: 'kaffi', krefst: 'felag' }], hlutir: {}, intro: {}, kassar: [],
  ped: { har: '#5a4632', harL: '#7a6248', hud: '#e2c0a0', hudS: '#c49a78', bolur: '#48708a', bolurS: '#33536a', bux: '#34405c' },
  t: {
    fer: '„Prófum þetta.“', threk: '„Ég kemst ekki lengra í bili.“', hatt: '„Þetta er of hátt fyrir mig.“', leid: '„Ég stend bara í stað.“',
    vann: '„Ég komst alla leið!“', hluti: '„Hingað kemst ég. Það er góð byrjun.“', nei: '„Takk.“', hvild: '„Úff.“', snemma: '„Ha?“'
  }
};
// Fyrstu setningarnar úr inngangi markmiðsins, svo talblaðran haldist stutt
function stytta(t, max = 125) {
  const hreint = String(t || '').replace(/<[^>]+>/g, ' ').replace(/^„|“$/g, '').trim(), b = hreint.match(/[^.!?…]+[.!?…]+["“]?\s*/g) || [hreint];
  let ut = ''; for (const x of b) { if (ut && (ut + x).length > max) break; ut += x; }
  return '„' + ut.trim() + '“';
}
function personugogn(gDef) {
  const p = (ACTIVE_CLIENT && ACTIVE_CLIENT.stigi) || {}, s0 = gDef.stages[0];
  // Sama MOHOST-styrkskölun og í getCardStats, svo ★ í Stiganum sé talan sem sést á spilaborðinu.
  // Ef sviðið er ekki greint sýnir spilaborðið ★? og hér sést þá grunntalan.
  const styrkur = isMohostDomainKnown(gDef.domain) ? getMohostStrengthMult(gDef.domain) : 1;
  return {
    ...SJALFGEFID, ...p, t: { ...SJALFGEFID.t, ...(p.t || {}) }, ped: { ...SJALFGEFID.ped, ...(p.ped || {}) },
    nafn: ACTIVE_CLIENT.name, init: gDef.initP, art: gDef.art,
    hlutur: (p.hlutir || {})[gDef.id] || null, introTxt: (p.intro || {})[gDef.id] || stytta(gDef.clientIntro || gDef.impQuote), spil: s0.name.toLocaleUpperCase('is'),
    // Sömu tölur og finalizeCopmTierPick() setur á spilið
    tolur: THREPLYKLAR.map(k => { const t = getCopmTierInfo(gDef, k), lm = t.loadMod || 0; return [Math.max(4, Math.round(Math.max(4, s0.base + (t.baseMod || 0)) * styrkur)), s0.load > 0 ? Math.max(2, s0.load + lm) : s0.load + lm]; })
  };
}
// Lýsing þrepsins (tiers[…].name án „Varlegt skref –“): hvað markmiðið felur í sér á þessari hæð
function threpLysing(t) {
  const l = String(getCopmTierInfo(gDef, THREPLYKLAR[t]).name || '').split(' – ').slice(1).join(' – ').trim();
  return l && l[0].toLocaleUpperCase('is') + l.slice(1);
}
// Hvaða bjargráð spilarinn hefur unnið sér inn: það sem hann greindi rétt í viðtalinu
const vitum = k => !k || (k === 'felag' ? !!S.socialPrefRev : !!(S.mohostRev && S.mohostRev[k]));

// ============================================================================
// STAÐA
// ============================================================================
const $ = id => document.getElementById('stg-' + id);
let cv = null, ctx = null, KYRR = false;
let raf = null, ro = null, bundid = false, sRef = null, gDef = null;
let L = null;                      // útlit (hnit)
let G = null;                      // leikurinn
let traust = 50, markNr = 1;
let tweens = [], agnir = [], bg = null;
let sidast = 0, klukka = 0, skjalfti = 0;
const port = document.createElement('canvas'); port.width = port.height = 64;
const artCv = document.createElement('canvas'); artCv.width = artCv.height = 24;

function nyr() {
  tweens = []; agnir = [];
  const F = personugogn(gDef);
  G = {
    F, fasi: 'intro', h: Array(DAGAR + 1).fill(null), fall: Array(DAGAR + 1).fill(0), gamalt: null, flagg: null,
    blod: F.tilraunir[markNr - 1] + (erLett() ? LETT.tilraunir : 0), blodAlls: F.tilraunir[markNr - 1] + (erLett() ? LETT.tilraunir : 0), best: -1, bestH: null, hiti: 0, pasa: false, ofhitnadi: 0, sky: F.sky[markNr - 1], tk: [], tok: null, threk: byrjunarThrek(traust), skap: 'tired', byrdi: 0, kassar: [], stoppLas: 0,
    ped: { x: 0, y: 0, stell: 'kyrr', snu: 0, sk: 1, kret: 0 }, hlutY: -60, kveikt: false, valinn: 1, titrar: false, runa: (G ? G.runa + 1 : 1), leiftur: 0,
    spil: null, naest: 0, kubbar: [], stokkur: 0, pedFalid: false
  };
  G.h[0] = F.init;
  $('panel').classList.add('hidden');
  utlit(true); setjaPed(0);
  intro();
}

// ---- Hljóð: tone() í audio_ui.js (virðir hljóðrofann) ----
const tonn = (f, d, t, v, dl) => tone(f, d, t, v, dl);
const TONST = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1046];
const kubbHljod = l => { tonn(TONST[l] || 300, .09, 'square', .025); tonn(110, .05, 'sine', .09); };
const krass = () => { tonn(140, .2, 'sawtooth', .08); tonn(90, .3, 'sawtooth', .08, .1); };
const sigur = () => [523, 659, 784, 1046, 1318].forEach((f, i) => tonn(f, .16, 'triangle', .07, i * .08));

// ============================================================================
// ÚTLIT OG BAKGRUNNUR
// ============================================================================
function utlit(nytt) {
  const b0 = $('root').getBoundingClientRect(), w = b0.width, h = b0.height, simi = w < 900;
  if (!w || !h) return;
  const P = (simi ? w >= 560 && h >= 760 : h >= 600) ? 3 : 2;
  const W = Math.ceil(w / P), H = Math.ceil(h / P);
  if (!nytt && L && L.W === W && L.H === H) return;
  cv.width = W; cv.height = H; cv.style.width = W * P + 'px'; cv.style.height = H * P + 'px';
  const cw = simi ? Math.floor((W - 6) / DALKAR) : Math.min(36, Math.floor((W * .64) / DALKAR));
  const base = simi ? H - 82 : H - 58;                       // borðbrúnin
  const topp = simi ? 122 : 48;                              // hæst sem markmiðið má standa
  const lv = Math.max(8, Math.min(simi ? 22 : 18, Math.floor((base - topp) / (simi ? 9 : 10))));
  const x0 = simi ? Math.floor((W - cw * DALKAR) / 2) : W - cw * DALKAR - 12;
  L = { W, H, P, simi, cw, base, lv, x0 };
  bg = [teiknaBg(false), teiknaBg(true)];
  const b = $('bubble');
  if (simi) { b.style.cssText = `left:${76 * P}px; right:10px; top:${26 * P}px;`; }
  else { b.style.cssText = `left:${16 * P}px; ${P === 3 ? `bottom:${Math.round(h - (base - 113) * P + 12)}px` : `top:${22 * P}px`}; width:${Math.max(210, (x0 - 34) * P)}px; --tail-x:${Math.round((x0 * .5 - 16) * P - 25)}px;`; }
  b.classList.toggle('nidur', !simi);                        // PC: skjólstæðingurinn er undir blöðrunni
  if (G) setjaPed(G.ped.i || 0);
}
const kx = i => L.x0 + i * L.cw + L.cw / 2;
const ky = l => L.base - l * L.lv;

function teiknaBg(bjart) {
  const c = document.createElement('canvas'); c.width = L.W; c.height = L.H;
  const g = c.getContext('2d'), im = g.createImageData(L.W, L.H), d = im.data;
  const lx = L.simi ? L.W * .2 : L.x0 * .5, ly = L.simi ? 50 : 70;
  const mx = kx(DAGAR + 1), my = ky((G ? G.F.init : 3) + MARK) - 16;
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
    const bord = y >= L.base, pal = bord ? EFS_WOOD_RGB : EFS_WALL_RGB;
    let v = 1.05 - Math.hypot(x - lx, (y - ly) * 1.1) / (L.simi ? 230 : 330);
    v = Math.max(v, .62 - Math.hypot(x - mx, y - my) / 95);      // dauf birta svo markmiðið sjáist alltaf
    if (bjart) v = Math.max(v, 1.25 - Math.hypot(x - mx, y - my) / 170);
    v = Math.max(.12, Math.min(1, v));
    if (bord) { v = v * .55 + .22 + (efsHash(Math.floor(x / 23) + Math.floor((y - L.base) / 9) * 7, Math.floor((y - L.base) / 9)) - .5) * .14; if ((y - L.base) % 9 === 0) v -= .2; if (y < L.base + 2) v = .95; }
    let k = v * (pal.length - 1); const fl = Math.floor(k); k = fl + ((k - fl) > EFS_BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0);
    const col = pal[Math.max(0, Math.min(pal.length - 1, k))], o = (y * L.W + x) * 4;
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

// ============================================================================
// TEIKNING: kubbar, markmið og peð (allt skiptanlegt fyrir PNG)
// ============================================================================
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

function kubbur(x, y, w, h, i, l, topp, rautt) {
  const s = Math.floor(efsHash(i * 13, l * 7) * 3), c = [EFS_WOOD[4], EFS_WOOD[5], EFS_WOOD[6]][s];
  R(x, y, w, h, EFS_INK); R(x + 1, y + 1, w - 2, h - 2, rautt ? '#8a2f2a' : c);
  R(x + 1, y + 1, w - 2, 2, topp || (rautt ? '#c9574c' : EFS_WOOD[7])); R(x + 1, y + h - 3, w - 2, 2, rautt ? '#5e1d1a' : EFS_WOOD[3]);
  R(x + 4 + s * 3, y + Math.floor(h / 2), Math.max(3, w - 14), 1, EFS_WOOD[3]);
}
const taekiA = i => { const t = G.tk.find(t => t.col === i); return t ? TAEKI[t.id] : null; };
const kostnadur = (i, d) => Math.ceil(KOSTAR[d] * (G.sky.includes(i) ? SKY_KOSTAR : 1) * (taekiA(i)?.k ?? 1));
const hvildA = i => HVILD * (taekiA(i)?.h ?? 1);
// Spáir þrekinu eftir leiðinni: 0 grænt, 1 gult (lítið eftir), 2 rautt: kemst ekki hingað
function spa() {
  let th = byrjunarThrek(traust), nu = G.F.init, buid = false; const ut = [0];
  for (let i = 1; i <= DAGAR; i++) {
    const l = G.h[i]; if (l == null) { ut.push(0); continue; }
    const d = l - nu;
    if (d > MAX_THREP || (d > 0 && th < kostnadur(i, d))) buid = true;
    if (!buid) th = d > 0 ? th - kostnadur(i, d) : Math.min(100, th + (d ? 10 : hvildA(i)));
    ut.push(buid ? 2 : th < 35 ? 1 : 0); nu = l;
  }
  return ut;
}
const LITIR = ['#7fd18a', '#ecc26c', '#ff6b5e'];
const teiknaPuda = (m, y) => { R(m - 8, y - 4, 16, 5, EFS_INK); R(m - 7, y - 3, 14, 3, '#48b8b0'); R(m - 7, y - 3, 14, 1, '#8fe0d8'); };
function teiknaSulu(i, sp) {
  const l = G.h[i]; if (l == null) return;
  const x = L.x0 + i * L.cw, off = G.fall[i];
  const hr = (G.titrar && G.flagg && G.flagg.i === i) ? Math.round(Math.sin(klukka * 50)) : 0;
  for (let k = 1; k <= l; k++) kubbur(x + hr, ky(k) - off * (1 + k * .25), L.cw, L.lv, i, k, k === l && LITIR[sp[i]], sp[i] === 2);
  // Sléttur pallur fær púða: hér er hægt að hvíla sig
  if (i && l === G.h[i - 1] && !off) teiknaPuda(x + Math.floor(L.cw / 2), ky(l));
}
function teiknaHlut() {
  const x = Math.round(kx(DAGAR + 1)), y = Math.round(ky(G.F.init + MARK) + G.hlutY), w = L.cw;
  R(x - w / 2, y, w, 5, EFS_INK); R(x - w / 2 + 1, y + 1, w - 2, 3, EFS_WOOD[6]);
  R(x - w / 2 + 3, y + 5, 2, 6, EFS_INK); R(x + w / 2 - 5, y + 5, 2, 6, EFS_INK);
  hlutur(x, y, G.kveikt);
}
function hlutur(x, y, k) {
  if (!G.F.hlutur) {                                 // mynd markmiðsspilsins í ramma
    R(x - 14, y - 28, 28, 28, EFS_INK); R(x - 13, y - 27, 26, 26, k ? '#ecc26c' : '#6b5236');
    ctx.globalAlpha = k ? 1 : .55; ctx.drawImage(artCv, x - 12, y - 26, 24, 24); ctx.globalAlpha = 1;
  } else if (G.F.hlutur === 'ljos') {
    const on = k || (Math.sin(klukka * 9) > .82 && Math.sin(klukka * 2.3) > .3);
    const a = x + 5;                                 // hangir utar svo peðið komist fyrir hjá henni
    R(a, y - 60, 1, 22, EFS_INK); R(a - 3, y - 39, 7, 6, EFS_INK); R(a - 2, y - 38, 5, 4, '#94a3b8');
    R(a - 5, y - 34, 11, 11, EFS_INK); R(a - 3, y - 23, 7, 2, EFS_INK); R(a - 4, y - 33, 9, 9, on ? '#fff2a8' : '#8a8172'); R(a - 3, y - 24, 7, 2, on ? '#ecc26c' : '#6b6456'); R(a - 3, y - 32, 2, 4, on ? '#ffffff' : '#b5ab98');
  } else if (G.F.hlutur === 'stoll') {
    R(x - 8, y - 19, 16, 19, EFS_INK); R(x - 7, y - 18, 14, 10, '#b06a7c'); R(x - 7, y - 8, 14, 4, '#d58c9c'); R(x - 6, y - 4, 12, 2, '#7c4454');
    R(x - 9, y - 11, 4, 9, EFS_INK); R(x - 8, y - 10, 2, 7, '#b06a7c'); R(x + 5, y - 11, 4, 9, EFS_INK); R(x + 6, y - 10, 2, 7, '#b06a7c');
    R(x - 2, y - 13, 5, 5, EFS_INK); R(x - 1, y - 12, 3, 3, '#f8f3e4'); if (Math.sin(klukka * 4) > 0) { R(x, y - 16, 1, 2, '#e9dcc0'); }
  } else {
    R(x - 9, y - 13, 18, 4, EFS_INK); R(x - 8, y - 12, 16, 2, '#8fae5a'); R(x - 9, y - 7, 18, 4, EFS_INK); R(x - 8, y - 6, 16, 2, '#a9c96e');
    R(x - 7, y - 3, 2, 3, EFS_INK); R(x + 5, y - 3, 2, 3, EFS_INK); R(x - 7, y - 10, 2, 4, EFS_INK); R(x + 5, y - 10, 2, 4, EFS_INK);
  }
}

// Markmiðsspilið. (x, y) = miðja, s = stækkun, t = þrep (-1 = tómt)
const SB = 65, SH = 91;            // 5:7, sömu hlutföll og spilin á spilaborðinu
function stjarna(x, y, k, c) { ['..#..', '..#..', '#####', '.###.', '.#.#.'].forEach((l, j) => { for (let i = 0; i < 5; i++) if (l[i] === '#') R(x + i * k, y + j * k, k, k, c); }); }
let bak = null;
function teiknaSpil(x, y, s, opts = {}) {       // bakhliðin
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (opts.rot) ctx.rotate(opts.rot); ctx.scale(s, s); ctx.translate(-SB / 2, -SH / 2);
  ctx.drawImage(bak || (bak = spilabak()), 0, 0);
  ctx.restore();
}
// Myndaspilið: pixel art á eigin striga (#stg-mynd) með tvöfalt fínni pixlum en borðið (130 × 182).
// Ramminn og letrið nýta fínu pixlana; senan er sama pixlalist og á borðinu, stækkuð tvöfalt.
const MW = SB * 2, MH = SH * 2;
function teiknaMynd() {
  const e = $('mynd'), sp = G.spil; if (!e) return;
  if (!sp || G.kort) { e.classList.add('hidden'); return; }
  // Hver pixill spilsins fær heila tölu skjápixla, annars verða pixlarnir ójafnir
  const dpr = window.devicePixelRatio || 1, z = Math.max(1, Math.floor(SB * L.P * sp.s * dpr / MW + .25)) / dpr;
  if (e.width !== MW || e.height !== MH) { e.width = MW; e.height = MH; }
  Object.assign(e.style, { left: sp.x * L.P + 'px', top: sp.y * L.P + 'px', width: MW * z + 'px', height: MH * z + 'px', transform: `translate(-50%, -50%) scaleX(${sp.sx ?? 1})` });
  e.classList.remove('hidden');
  const bord = ctx; ctx = e.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, MW, MH);
  myndAHlid(sp.t);
  ctx = bord;
}
// Letur í fínum pixlum: stafirnir teiknaðir einu sinni og brúnirnar gerðar harðar
const letur = new Map();
function pixlaletur(t, staerd, litur) {
  const lykill = t + '|' + staerd + '|' + litur; let c = letur.get(lykill); if (c) return c;
  c = document.createElement('canvas'); const g = c.getContext('2d'), font = `800 ${staerd}px "JetBrains Mono", monospace`;
  g.font = font; c.width = Math.ceil(g.measureText(t).width) + 2; c.height = Math.ceil(staerd * 1.4);
  g.font = font; g.textBaseline = 'middle'; g.fillStyle = litur; g.fillText(t, 1, c.height / 2);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, n = parseInt(litur.slice(1), 16);
  for (let k = 0; k < d.length; k += 4) { const a = d[k + 3] > 110; d[k] = n >> 16; d[k + 1] = (n >> 8) & 255; d[k + 2] = n & 255; d[k + 3] = a ? 255 : 0; }
  g.putImageData(im, 0, 0);
  if (!document.fonts || document.fonts.check(font)) letur.set(lykill, c);   // geyma ekki varaletrið
  return c;
}
function skrift(t, x, y, staerd, litur) { const c = pixlaletur(t, staerd, litur); ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); }
// Rétthyrningur með stölluðum pixlahornum
function hornR(x, y, w, h, c, s = 3) { for (let k = 0; k < s; k++) R(x + s - k, y + k, w - 2 * (s - k), h - 2 * k, c); R(x, y + s, w, h - 2 * s, c); }
const STJARNA = ['........#........', '.......###.......', '.......###.......', '......#####......', '#################', '.###############.', '...###########...', '....#########....', '....#########....', '...###########...', '...#####.#####...', '..####.....####..', '..##.........##..'];
function myndAHlid(t) {
  const mx = MW / 2;
  if (t < 0) {
    ctx.globalAlpha = .85; hornR(0, 0, MW, MH, '#271a10', 4); ctx.globalAlpha = 1;
    for (let x = 8; x < MW - 12; x += 12) { R(x, 3, 7, 2, '#c9b48c'); R(x, MH - 5, 7, 2, '#c9b48c'); }
    for (let y = 8; y < MH - 12; y += 12) { R(3, y, 2, 7, '#c9b48c'); R(MW - 5, y, 2, 7, '#c9b48c'); }
    // Spilið sést dauft fyrir fram svo ljóst sé að klifrið gefur spil
    skrift('MARKMIÐSSPIL', mx, 18, 13, '#fff2a8');
    ctx.save(); ctx.scale(2, 2); ctx.beginPath(); ctx.rect(4.5, 15.5, SB - 9, 50); ctx.clip(); R(4, 15, SB - 8, 51, EFS_WALL[4]); R(4, 61, SB - 8, 5, EFS_WOOD[6]);
    if (G.F.hlutur === 'ljos') hlutur(SB / 2 - 4, 64, true); else hlutur(SB / 2, G.F.hlutur ? 62 : 56, true);
    ctx.restore(); R(9, 31, MW - 18, 100, 'rgba(39,26,16,.5)');
    STJARNA.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === '#') R(mx - 22 + x, 149 + y * 1.25, 1, 2, '#c9b48c'); });
    skrift('?', mx + 12, 158, 30, '#c9b48c'); return;
  }
  const [st, al] = G.F.tolur[t];
  const [gl, ljos, dokk] = [['#c9b48c', '#e9dcc0', '#8c7a5c'], ['#ecc26c', '#fff2a8', '#a8813f'], ['#fff2a8', '#fffbe0', '#c9a25a']][t];
  // Rammi: blekútlína, skyggður málmkantur og ljós pappír
  hornR(0, 0, MW, MH, EFS_INK, 4); hornR(2, 2, MW - 4, MH - 4, gl, 3);
  R(5, 2, MW - 10, 1, ljos); R(2, 5, 1, MH - 10, ljos); R(5, MH - 3, MW - 10, 1, dokk); R(MW - 3, 5, 1, MH - 10, dokk);
  R(5, 5, MW - 10, MH - 10, dokk); R(6, 6, MW - 12, MH - 12, '#f8f3e4');
  for (let y = 8; y < MH - 8; y += 4) for (let x = 8 + (y % 8) / 2; x < MW - 8; x += 4) R(x, y, 1, 1, '#eee6d0');
  [[3, 3], [MW - 6, 3], [3, MH - 6], [MW - 6, MH - 6]].forEach(([x, y]) => { R(x, y, 3, 3, EFS_INK); R(x, y, 2, 2, ljos); });
  // Þrepið
  hornR(8, 8, MW - 16, 19, EFS_INK, 2); R(10, 9, MW - 20, 1, '#42301d'); skrift(THREPHEITI[t], mx, 18, 14, gl);
  // Senan: sömu föll og á borðinu
  R(7, 29, MW - 14, 104, EFS_INK); R(8, 30, MW - 16, 102, dokk);
  ctx.save(); ctx.scale(2, 2);
  ctx.beginPath(); ctx.rect(4.5, 15.5, SB - 9, 50); ctx.clip(); R(4, 15, SB - 8, 51, t === 2 ? EFS_WALL[6] : EFS_WALL[4]); R(4, 61, SB - 8, 5, EFS_WOOD[6]);
  if (G.F.hlutur === 'ljos') hlutur(SB / 2 - 4, 64, true); else hlutur(SB / 2 + (G.pedFalid ? 12 : 0), G.F.hlutur ? 62 : 56, true);
  if (G.pedFalid) { const o = G.ped, th = G.threk, f = G.fasi, b = G.byrdi; G.threk = 100; G.byrdi = 0; G.fasi = 'spil'; G.ped = { x: SB / 2 - 12, y: 64, stell: 'gladur', snu: 0, sk: 1 }; teiknaPed(); G.ped = o; G.threk = th; G.fasi = f; G.byrdi = b; }
  ctx.restore();
  // Gólffjalir og skuggar í fínu pixlunum
  for (let x = 20; x < MW - 10; x += 22) R(x, 124, 1, 8, EFS_WOOD[4]);
  R(9, 31, MW - 18, 1, 'rgba(0,0,0,.45)'); R(9, 31, 1, 100, 'rgba(0,0,0,.3)'); R(9, 122, MW - 18, 1, 'rgba(255,240,200,.35)');
  // Styrkur og álag
  STJARNA.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === '#') R(13 + x, 149 + y * 1.25, 1, 2, EFS_INK); });
  skrift(String(st), 46, 158, 30, EFS_INK);
  const [a1, a2, a3] = al > 0 ? ['#e05252', '#ff8a7e', '#8a2f2a'] : ['#3f8fb0', '#7fc4dd', '#285d74'];
  hornR(70, 139, 50, 36, EFS_INK, 2); R(72, 141, 46, 32, a1); R(72, 141, 46, 2, a2); R(72, 171, 46, 2, a3);
  skrift((al > 0 ? '+' : '') + al + '%', 95, 151, 15, '#fff6d8'); skrift('ÁLAG', 95, 165, 11, '#fff6d8');
}

// Ljós við hverja hæð: kerti, lampi og svo markmiðið sjálft. Alltaf kviknar eitthvað.
function glod(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const v = (1 - Math.hypot(i, j) / r) * .8; if (v > EFS_BAYER[((y + j) & 3) * 4 + ((x + i) & 3)]) R(x + i, y + j, 1, 1, 'rgba(255,220,120,.32)'); } }
function teiknaHillur() {
  if (!G.spil) return;
  const x0 = L.x0 + L.cw * (DAGAR + 1), w = L.cw;
  THREP.forEach((u, t) => {
    const y = ky(G.F.init + u), on = Math.max(G.spil.t, G.best) >= t, c = on ? '#fff2a8' : '#c9a25a', a = x0 + (L.simi ? 6 : 9);
    if (t < 2) {
      if (on) glod(a, y - 8, 15);
      R(x0 + 1, y, w - 2, 4, EFS_INK); R(x0 + 2, y + 1, w - 4, 2, EFS_WOOD[6]);
      if (t === 0) { R(a - 2, y - 6, 5, 6, EFS_INK); R(a - 1, y - 5, 3, 5, '#f8f3e4'); if (on) { R(a, y - 9, 1, 3, '#ecc26c'); R(a, y - 8, 1, 1, '#fff'); } else R(a, y - 7, 1, 1, EFS_INK); }
      else { R(a - 3, y - 2, 7, 2, EFS_INK); R(a, y - 5, 1, 3, '#94a3b8'); R(a - 4, y - 11, 9, 6, EFS_INK); R(a - 3, y - 10, 7, 4, on ? '#fff2a8' : '#8a8172'); }
      stjarna(x0 + w - 13 - (L.simi ? 0 : 2), y + 6, 1, c); efsText(ctx, String(G.F.tolur[t][0]), x0 + w - 7 - (L.simi ? 0 : 2), y + 6, c, 1, 'left');
    } else { stjarna(x0 + w - 13 - (L.simi ? 0 : 2), y + 12, 1, c); efsText(ctx, String(G.F.tolur[t][0]), x0 + w - 7 - (L.simi ? 0 : 2), y + 12, c, 1, 'left'); }
  });
}
function teiknaSkymynd(x, y) {
  [[-12, 0, 24, 7], [-8, -5, 10, 7], [0, -7, 9, 9]].forEach(([a, b, w, h]) => R(x + a - 1, y + b - 1, w + 2, h + 2, EFS_INK));
  [[-12, 0, 24, 7], [-8, -5, 10, 7], [0, -7, 9, 9]].forEach(([a, b, w, h]) => R(x + a, y + b, w, h, '#64748b')); R(x - 7, y - 4, 7, 2, '#94a3b8'); R(x + 1, y - 6, 6, 2, '#94a3b8');
}
const skyY = i => (G.h[i] != null ? ky(G.h[i]) - (G.ped.i === i || G.fasi === 'klifra' ? 58 : 34) : ky(G.F.init + 1) - 34);
function teiknaSky() {
  if (!G.spil || G.fasi === 'lok') return;
  G.sky.forEach((i, n) => {
    const x = Math.round(kx(i) + Math.sin(klukka * .9 + n) * 1.5), y = Math.round(skyY(i)), botn = G.h[i] != null ? ky(G.h[i]) : L.base;
    const vidvorun = G.fasi === 'teikna' && G.h[i] != null && G.h[i] > G.h[i - 1];   // rigningin víkur fyrir rafhlöðunni
    for (let d = 0; d < 7 && !vidvorun; d++) { const yy = y + 8 + ((klukka * 60 + d * 23 + n * 11) % Math.max(6, botn - y - 12)); R(x - 9 + d * 3, yy, 1, 3, '#6d8fb0'); }
    teiknaSkymynd(x, y);
    efsText(ctx, '-2×', x, y, '#fff6d8', 1);
    // Þrep undir skýi: rafhlaða sem tæmist tvöfalt.
    if (G.h[i] == null) return;
    const t = ky(G.h[i]), mx = Math.round(kx(i));
    if (vidvorun) {
      const by = t - 13, tomt = klukka % 1.2 > .5;     // rafhlaða sem missir tvö hólf af fjórum
      R(mx - 10, by, 19, 10, EFS_INK); R(mx + 8, by + 2, 4, 6, EFS_INK); R(mx + 8, by + 3, 3, 4, '#f8f3e4'); R(mx - 9, by + 1, 17, 8, '#f8f3e4'); R(mx - 8, by + 2, 15, 6, EFS_INK);
      for (let k = 0; k < 4; k++) if (k < 2 || !tomt) R(mx - 8 + k * 4, by + 3, 3, 4, k < 2 ? '#7ccf86' : '#ff6b5e');
      efsText(ctx, '-2×', mx, t - 21, '#ff8a7e', 1);
    }
  });
}
function taekiMynd(id, x, y) {       // (x, y) = miðja neðri brúnar
  if (id === 'handrid') { R(x - 9, y - 13, 3, 13, EFS_INK); R(x + 6, y - 13, 3, 13, EFS_INK); R(x - 9, y - 14, 18, 4, EFS_INK); R(x - 8, y - 13, 16, 2, '#48b8b0'); R(x - 8, y - 11, 1, 10, '#8fe0d8'); R(x + 7, y - 11, 1, 10, '#8fe0d8'); }
  else if (id === 'kaffi') { R(x - 7, y - 11, 12, 11, EFS_INK); R(x - 6, y - 10, 10, 9, '#f8f3e4'); R(x - 5, y - 10, 8, 2, '#5c381e'); R(x + 4, y - 9, 5, 7, EFS_INK); R(x + 5, y - 7, 2, 3, '#f8f3e4'); const g = Math.floor(klukka * 5) % 3; R(x - 4, y - 14 - g, 1, 3, '#c9b48c'); R(x, y - 15 + g % 2, 1, 3, '#c9b48c'); }
  else if (id === 'vinur') { R(x - 4, y - 18, 9, 9, EFS_INK); R(x - 3, y - 17, 7, 7, '#e2b48f'); R(x - 3, y - 17, 7, 3, '#8a8a92'); R(x - 2, y - 13, 1, 2, EFS_INK); R(x + 1, y - 13, 1, 2, EFS_INK); R(x - 4, y - 10, 9, 7, EFS_INK); R(x - 3, y - 9, 7, 5, '#5f9a62'); R(x - 3, y - 3, 3, 3, EFS_INK); R(x + 1, y - 3, 3, 3, EFS_INK); }
  else { R(x - 1, y - 7, 3, 7, EFS_INK); R(x - 8, y - 18, 17, 12, EFS_INK); R(x - 7, y - 17, 15, 10, '#e05252'); R(x - 3, y - 15, 2, 6, '#fff6d8'); R(x + 2, y - 15, 2, 6, '#fff6d8'); }
}
const taekiHeima = n => ({ x: L.x0 + (L.simi ? 84 : 96) + n * (L.simi ? 50 : 60), y: L.base + (L.simi ? 24 : 22) });
function teiknaTaeki() {
  if (!G.spil || G.fasi === 'lok') return;
  G.tk.forEach((t, n) => {
    if (t.col) { if (G.h[t.col] != null) taekiMynd(t.id, Math.round(kx(t.col)) + (t.id === 'handrid' ? 0 : Math.floor(L.cw / 2) - 7), ky(G.h[t.col])); return; }
    if (G.fasi !== 'teikna') return;
    if (G.tok === t) { taekiMynd(t.id, Math.round(t.x), Math.round(t.y)); return; }
    const h = taekiHeima(n), notad = G.tk.some(q => q.col);
    ctx.globalAlpha = notad ? .35 : 1; taekiMynd(t.id, h.x, h.y + (notad || KYRR ? 0 : Math.round(Math.sin(klukka * 4 + n) * 1))); efsText(ctx, TAEKI[t.id].nafn, h.x, h.y + 3, '#f8f3e4', 1); ctx.globalAlpha = 1;
  });
}
const spilHeima = () => L.simi ? { x: 36, y: 140 } : { x: L.x0 + 36, y: 45 };
// Alvöru markmiðsspilið (#stg-spil) liggur ofan á striganum eftir að myndin hefur snúist við
const kortEl = () => $('spil');
function felaKort() { const e = kortEl(); if (e) { e.classList.add('hidden'); e.textContent = ''; } $('mynd')?.classList.add('hidden'); if (G) G.kort = null; }
function stadsetjaKort() {
  const e = kortEl(), sp = G.spil; if (!e || !G.kort) return;
  e.style.left = sp.x * L.P + 'px'; e.style.top = sp.y * L.P + 'px';
  const k = SB * L.P * sp.s / 180;       // 180px: breidd spilsins í #stg-spil (copm_stigi.css)
  e.style.transform = `translate(-50%, -50%) scale(${k * G.kort.sx}, ${k})`;
}

// Ef persónan á pixlamynd (stigi.mynd: 32×32 rammar í einni röð) kemur hún í stað kubbapeðsins.
// Rammar: 0 kyrr, 1 andvarp, 2–5 ganga, 6 hopp, 7 lending/hnébeygja, 8 situr, 9 sefur, 10 glaður
const hefurMynd = () => !!(G.F.mynd && G.F.mynd.complete && G.F.mynd.naturalWidth);
function rammi(s, sk) {
  if (s === 'ganga') return 2 + Math.floor(klukka * 8) % 4;
  if (s === 'hopp') return 6;
  if (s === 'gladur') return 10;
  if (s === 'sefur') return 9;
  if (s === 'situr' || s === 'dottinn') return 8;
  if (sk < .98) return 7;
  return !G.kveikt && !KYRR && klukka % 5 > 4.2 ? 1 : 0;
}

// Peðið, teiknað út frá stellingu. (x, y) = iljar. Kubbapeðið er 14 × 24 pixlar.
function teiknaPed() {
  const p = G.ped, F = G.F, c = F.ped, s = p.stell;
  const ganga = s === 'ganga' ? Math.sin(klukka * (F.stjorn === 'stopp' ? 26 : 15)) : 0;
  const treyta = Math.max(0, Math.min(1, 1 - G.threk / 45)), hr = (treyta > .45 && !KYRR && s !== 'dottinn') ? Math.round(Math.sin(klukka * 40) * .7) : 0;
  ctx.save(); ctx.translate(Math.round(p.x + hr), Math.round(p.y));
  if (p.snu) { ctx.translate(0, -10); ctx.rotate(p.snu); ctx.translate(0, 10); }
  const mynd = hefurMynd();
  if (!mynd || s === 'hopp') ctx.scale(1, p.sk);   // myndin á eigin lendingarramma í stað þess að kremjast
  const situr = s === 'situr', opp = s === 'hopp' || s === 'gladur', beygd = Math.round(treyta * 2), by = situr ? 4 : 0;
  const hy = mynd ? (situr || s === 'sefur' ? -23 : -30) : -25 + by + beygd, hx = !mynd && beygd ? 1 : 0;
  if (mynd) ctx.drawImage(G.F.mynd, rammi(s, p.sk) * 32, 0, 32, 32, -16, -32, 32, 32);
  else {
  // fætur
  const f1 = Math.round(ganga * 3), f2 = -f1;
  if (situr) { R(-4, -4, 9, 4, EFS_INK); R(-3, -3, 9, 2, c.bux); R(5, -4, 3, 4, EFS_INK); }
  else if (s === 'hopp') { R(-5, -7, 4, 5, EFS_INK); R(-4, -7, 2, 4, c.bux); R(1, -8, 5, 4, EFS_INK); R(1, -7, 4, 2, c.bux); }
  else { R(-4 + f1, -6, 4, 6, EFS_INK); R(-3 + f1, -6, 2, 4, c.bux); R(f2, -6, 4, 6, EFS_INK); R(1 + f2, -6, 2, 4, c.bux); }
  // búkur
  R(-5, -14 + by, 10, 9, EFS_INK); R(-4, -13 + by, 8, 7, c.bolur); R(-4, -13 + by, 2, 7, c.bolurS);
  if (c.snid === 'rond') { R(2, -13 + by, 1, 7, '#f8fafc'); R(3, -13 + by, 1, 7, '#dc2626'); }
  if (c.snid === 'skyrta') { R(-1, -13 + by, 3, 7, '#f5eedf'); }
  if (c.snid === 'hetta') { R(0, -13 + by, 1, 3, '#f7d6b5'); R(2, -13 + by, 1, 3, '#f7d6b5'); }
  // handleggir
  if (opp) { R(-8, -19, 3, 8, EFS_INK); R(-7, -18, 1, 6, c.bolur); R(5, -19, 3, 8, EFS_INK); R(6, -18, 1, 6, c.bolur); }
  else { R(-7, -13 + by - f2 * .4, 3, 7, EFS_INK); R(-6, -12 + by - f2 * .4, 1, 5, c.bolur); R(4, -13 + by - f1 * .4, 3, 7, EFS_INK); R(5, -12 + by - f1 * .4, 1, 5, c.bolur); }
  // höfuð
  R(-6 + hx, hy, 12, 12, EFS_INK); R(-5 + hx, hy + 1, 10, 10, c.hud); R(-5 + hx, hy + 9, 10, 2, c.hudS);
  R(-5 + hx, hy + 1, 10, 4, c.har); R(-3 + hx, hy + 1, 5, 1, c.harL); R(-5 + hx, hy + 4, 2, 3, c.har);
  if (c.hnutur) { R(-3 + hx, hy - 4, 7, 5, EFS_INK); R(-2 + hx, hy - 3, 5, 4, c.har); }
  if (c.broddar) { [-5, -1, 3].forEach((a, i) => { R(a + hx - 1, hy - 3 - (i === 1 ? 2 : 0), 4, 5, EFS_INK); R(a + hx, hy - 2 - (i === 1 ? 2 : 0), 2, 5, c.harL); }); }
  const blikk = Math.sin(klukka * 1.7) > .985 || s === 'sefur';
  R(0 + hx, hy + 6, 1, blikk ? 1 : 2, EFS_INK); R(3 + hx, hy + 6, 1, blikk ? 1 : 2, EFS_INK);
  const gladur = F.brosir || s === 'gladur' || G.kveikt;
  if (s === 'dottinn') R(0 + hx, hy + 9, 3, 2, EFS_INK);
  else if (gladur) { R(0 + hx, hy + 10, 4, 1, EFS_INK); R(-1 + hx, hy + 9, 1, 1, EFS_INK); R(4 + hx, hy + 9, 1, 1, EFS_INK); }
  else R(0 + hx, hy + 9, 3, 1, EFS_INK);
  }
  if (treyta > .3 && s !== 'dottinn') { const sv = (klukka * 14) % 9, ut = mynd ? 2 : 0; R(7 + ut, hy + 2 + sv, 1, 2, '#7dd3fc'); if (treyta > .6) R(-8 - ut, hy + ((sv + 4) % 9), 1, 2, '#7dd3fc'); }
  if (G.hiti > .2 && G.fasi === 'klifra') {          // Arnar roðnar og svo rýkur úr honum
    ctx.globalAlpha = Math.min(.75, G.hiti * .8); R(-5 + hx, hy + 5, 10, 6, '#e03a2f'); ctx.globalAlpha = 1;
    if (G.hiti >= HEITT) { for (let q = 0; q < 4; q++) { const m = (klukka * 26 + q * 5) % 18; R(-8 + q * 5 + Math.sin(m + q) * 2, hy - 6 - m, m > 9 ? 2 : 3, m > 9 ? 2 : 3, m > 9 ? '#c9b48c' : '#f8f3e4'); } if (Math.sin(klukka * 22) > -.2) { R(9, hy - 5, 3, 8, '#e05252'); R(9, hy + 5, 3, 3, '#e05252'); } }
  }
  // byrðar Sigrúnar
  for (let b = 0; b < G.byrdi; b++) { const yy = hy - 11 - b * 8 - (c.hnutur ? 2 : 0), xx = Math.round(Math.sin(klukka * 5 + b) * (b + 1) * .6) - 6; R(xx, yy, 13, 9, EFS_INK); R(xx + 1, yy + 1, 11, 7, '#c79a5b'); R(xx + 5, yy + 1, 3, 7, '#e8cf9a'); }
  ctx.restore();
  // Þrekið: sjö ljós yfir peðinu
  if (G.fasi === 'klifra' && G.synaThrek) {
    const yy = Math.round(p.y - (mynd ? 49 : 42) - G.byrdi * 8), xx = Math.round(p.x - 11), k = Math.max(0, G.threk) / 100, c = k < .2 ? '#e05252' : k < .42 ? '#ecc26c' : '#7fd18a';
    R(xx, yy, 21, 10, EFS_INK); R(xx + 21, yy + 3, 2, 4, EFS_INK); R(xx + 1, yy + 1, 19, 8, '#f8f3e4'); R(xx + 2, yy + 2, 17, 6, '#42301d'); R(xx + 2, yy + 2, Math.round(17 * k), 6, c);
  }
}
function teiknaFlagg() {
  const f = G.flagg; if (!f) return;
  const x = Math.round(kx(f.i)), y = ky(f.l);
  R(x, y - 20, 1, 20, EFS_INK); R(x + 1, y - 20, 10, 7, EFS_INK); R(x + 1, y - 19, 9, 5, '#e05252'); R(x + 4, y - 18, 1, 3, '#fff6d8');
}
// Kassarnir eru á eigin striga (#stg-yfir) svo þeir séu alltaf fyrir framan markmiðsspilið
const kassaBreidd = t => Math.max(24, efsPixWidth(t) + 8);
function teiknaKassa() {
  const e = $('yfir'); if (e.width !== L.W || e.height !== L.H) { e.width = L.W; e.height = L.H; }
  Object.assign(e.style, { width: L.W * L.P + 'px', height: L.H * L.P + 'px' });
  const bord = ctx; ctx = e.getContext('2d'); ctx.clearRect(0, 0, L.W, L.H);
  G.kassar.forEach(k => {
    const x = Math.round(k.x), y = Math.round(k.y), w = kassaBreidd(k.t);
    if (k.koma < 1) {                                // viðvörun: hér er kassi að koma
      const a = Math.round(w / 2 * (.7 + .3 * k.koma)), b = Math.round(9 * (.7 + .3 * k.koma)), l = Math.sin(klukka * 26) > 0 ? '#fff6d8' : '#e05252';
      R(x - a - 2, y - b - 2, a * 2 + 4, b * 2 + 4, l); R(x - a, y - b, a * 2, b * 2, EFS_INK); efsText(ctx, '!', x, y - 5, l, 2); return;
    }
    R(x - w / 2 - 2, y - 11, w + 4, 22, Math.sin(klukka * 18) > 0 ? '#fff6d8' : '#ecc26c');
    R(x - w / 2, y - 9, w, 18, EFS_INK); R(x - w / 2 + 1, y - 8, w - 2, 16, '#c79a5b'); R(x - w / 2 + 1, y - 8, w - 2, 3, '#e8cf9a');
    efsText(ctx, k.t, x, y - 1, EFS_INK);
  });
  agnir.filter(a => a.t).forEach(a => efsText(ctx, a.t, a.x, a.y, a.c, 2));   // orðin („+ÞREK“) líka fyrir framan
  ctx = bord;
}

// Sími: andlitið er á eigin striga (#stg-andlit) svo hver pixill úr myndinni fái heila tölu skjápixla
function teiknaAndlit(blikk) {
  const e = $('andlit'), css = 64 * L.P, px = css * (window.devicePixelRatio || 1), st = ACTIVE_CLIENT.andlitStaerd;
  const n = st ? Math.min(128, Math.floor(px / Math.max(1, Math.round(px / st)))) : 64;
  if (e.width !== n) e.width = e.height = n;
  Object.assign(e.style, { left: 8 * L.P + 'px', top: 28 * L.P + 'px', width: css + 'px', height: css + 'px' });
  e.classList.remove('hidden'); drawClientPortrait(e, G.skap, blikk);
}

function mynd() {
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (skjalfti > 0 && !KYRR) ctx.translate(Math.round(Math.sin(klukka * 70) * skjalfti), 0);
  ctx.drawImage(bg[G.kveikt ? 1 : 0], 0, 0);
  // Persónan sjálf fylgist með af hliðarlínunni
  const blikk = Math.sin(klukka * 1.3) > .97; 
  if (L.simi) {
    R(6, 26, 68, 68, EFS_INK); R(8, 28, 64, 64, EFS_WALL[4]); teiknaAndlit(blikk);
  } else {
    $('andlit').classList.add('hidden');
    const px = Math.round(L.x0 / 2 - 64), py = L.base - 128;
    if (!(typeof ACTIVE_CLIENT.drawEfFigure === 'function' && ACTIVE_CLIENT.drawEfFigure(ctx, px + 64, L.base, G.skap, blikk) !== false)) { drawClientPortrait(port, G.skap, blikk); ctx.drawImage(port, px, py, 128, 128); }
    ctx.drawImage(bg[G.kveikt ? 1 : 0], 0, L.base, L.x0, 6, 0, L.base, L.x0, 6);
  }
  // Þrjár hæðir á veggnum: hver gefur sterkara spil
  THREP.forEach((u, t) => {
    const y = ky(G.F.init + u), on = G.spil && G.spil.t >= t, c = on ? '#fff2a8' : '#a8813f';
    for (let x = L.x0 + L.cw; x < L.x0 + L.cw * (DAGAR + 1); x += 6) R(x, y, 3, 1, c);
    if (G.spil && G.fasi === 'teikna' && !G.h.some((h, i) => i > 2 && h >= G.F.init + u)) efsText(ctx, THREPHEITI[t], L.x0 + L.cw * (DAGAR + 1) - 3, y - 8, c, 1, 'right');
  });
  const sp = spa();
  for (let i = 0; i <= DAGAR; i++) teiknaSulu(i, sp);
  teiknaHillur(); teiknaHlut(); teiknaTaeki(); teiknaFlagg();
  if (!G.pedFalid) teiknaPed();
  teiknaSky();
  // Tilraunirnar: krítar á borðinu
  if (G.fasi === 'teikna' || G.fasi === 'klifra') for (let b = 0; b < G.blodAlls; b++) { const x = L.x0 + 8 + b * 13, y = L.base + 9, h = b < G.blod; if (h) { R(x, y, 10, 5, EFS_INK); R(x + 1, y + 1, 8, 3, '#f8f3e4'); } else { R(x + 2, y + 2, 2, 2, '#8c7a5c'); R(x + 6, y + 3, 1, 1, '#8c7a5c'); } }
  G.kubbar.forEach(k => kubbur(Math.round(k.x), Math.round(k.y), k.w, k.h, k.i, k.l, k.l % 2 ? '#ecc26c' : null));
  if (G.stokkur) for (let i = 0; i < 4; i++) { const a = [-1.5, -.75, .75, 1.5][i]; teiknaSpil(L.W / 2 + a * (L.simi ? 42 : 58), L.H * .5 + Math.abs(a) * 7 + (1 - G.stokkur) * 260, 1, { rot: a * .1 }); }
  teiknaMynd();
  stadsetjaKort();
  teiknaKassa();
  if (G.fasi === 'teikna' && markNr === 1 && !G.h.some((h, i) => i && h != null) && !G.dreg) synahond();
  if (G.kort) { const t = 'NÝTT SPIL Í STOKKINN', y = Math.round(L.H * .5 - SH * .575 - 24), w = efsPixWidth(t, 2) + 12; R(L.W / 2 - w / 2, y - 7, w, 22, EFS_INK); efsText(ctx, t, L.W / 2, y, '#fff2a8', 2); }
  if (G.leiftur > 0) { ctx.globalAlpha = Math.min(.45, G.leiftur * 1.5); R(-8, -8, L.W + 16, L.H + 16, '#cfe4ff'); ctx.globalAlpha = 1; }
  agnir.forEach(a => R(a.x, a.y, a.s, a.s, a.c));
}
// Hreyfimynd sem sýnir dráttinn (hverfur um leið og spilarinn snertir)
function synahond() {
  const t = (klukka % 3) / 3, n = DAGAR, u = Math.min(1, t * 1.25) * n;
  const l = [0]; for (let i = 1; i <= DAGAR; i++) l.push(Math.min(MARK, l[i - 1] + (G.sky.includes(i) ? 0 : 1)));   // púði undir skýinu
  for (let i = 1; i <= Math.min(n, Math.floor(u) + 1); i++) for (let x = 0; x < L.cw; x += 3) R(L.x0 + i * L.cw + x, ky(G.F.init + l[i]), 2, 2, '#f8f3e4');
  const i = Math.max(1, Math.min(n, Math.ceil(u))), x = Math.round(L.x0 + L.cw + u * L.cw), y = ky(G.F.init + l[i]);
  R(x - 1, y - 1, 4, 11, EFS_INK); R(x, y, 2, 9, '#fff6d8'); R(x - 3, y + 7, 11, 9, EFS_INK); R(x - 2, y + 8, 9, 7, '#fff6d8');
}

// ============================================================================
// LYKKJAN
// ============================================================================
function lykkja(n) {
  raf = null; if (!G) return;
  const dt = Math.min(.05, (n - sidast) / 1000 || 0); sidast = n; klukka += dt;
  skjalfti = Math.max(0, skjalfti - dt * 9); G.leiftur = Math.max(0, G.leiftur - dt);
  const kl = tweens; tweens = [];
  kl.forEach(t => { if (t.runa !== G.runa) return; t.t += dt; const k = Math.min(1, t.t / t.d); t.f && t.f(k); if (k < 1) tweens.push(t); else t.r(); });
  for (let i = 1; i <= DAGAR; i++) if (G.fall[i] > 0) { G.fall[i] = Math.max(0, G.fall[i] - dt * 260); if (!G.fall[i]) ryk(kx(i), ky(G.h[i] || 0), 2); }
  if (G.fasi === 'klifra' && G.F.stjorn === 'stopp' && G.hitnar) {
    const adur = G.hiti; G.hiti = Math.min(1, G.hiti + dt * HITNUN[markNr - 1] * (erLett() ? LETT.hitnun : 1));
    if (adur < HEITT && G.hiti >= HEITT) { tonn(880, .07, 'square', .04); tonn(1100, .07, 'square', .04, .08); }
  }
  $('act')?.classList.toggle('heitt', G.hiti >= HEITT);
  agnir = agnir.filter(a => { a.l -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += (a.g ?? 160) * dt; return a.l > 0; });
  mynd(); if (G) raf = requestAnimationFrame(lykkja);
}
const tw = (d, f) => new Promise(r => tweens.push({ t: 0, d, f, r, runa: G.runa }));
const bida = d => tw(d);
const ryk = (x, y, n = 5, c = '#c9b48c') => { for (let i = 0; i < n; i++) agnir.push({ x, y, vx: (Math.random() - .5) * 50, vy: -Math.random() * 30, l: .35, s: 1 + (i & 1), c, g: 60 }); };
const gos = (x, y, n = 40) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 90; agnir.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: .7 + Math.random() * .6, s: 2, c: ['#ecc26c', '#fff2a8', '#48b8b0', '#e05252'][i & 3] }); } };
const ord = (t, x, y, c = '#fff6d8') => agnir.push({ t, x: Math.max(30, Math.min(L.W - 30, x)), y, vx: 0, vy: -16, g: 0, l: 1, s: 0, c });

function segja(t) { const b = $('bubble'); b.textContent = TALBLODRUR.an(t); b.classList.remove('hidden', 'bump'); void b.offsetWidth; b.classList.add('bump'); }
function hint(t) { $('hint').textContent = t; $('hint').classList.toggle('hidden', !t); }
function hnappar(l) { const b = $('btns'); b.innerHTML = ''; l.forEach(([t, f, id, cl]) => { const e = document.createElement('button'); e.textContent = t; if (id) e.id = 'stg-' + id; if (cl) e.className = cl; e.onclick = f; b.appendChild(e); }); }
function setjaPed(i) { G.ped.i = i; G.ped.x = kx(i); G.ped.y = ky(G.h[i] ?? G.F.init); }

// ============================================================================
// GANGURINN
// ============================================================================
async function intro() {
  hint(''); hnappar([]); G.skap = 'tired'; $('bubble').classList.add('hidden');
  await bida(.4); await copmKassi();
  await tw(.35, k => { G.hlutY = -80 * (1 - k * k); }); G.hlutY = 0;
  skjalfti = 2; tonn(120, .15, 'sine', .14); ryk(kx(DAGAR + 1), ky(G.F.init + MARK), 10); G.skap = 'interested';
  await bida(.5);
  G.spil = { ...spilHeima(), s: .1, t: -1 }; await tw(.2, k => { G.spil.s = k; }); tonn(520, .06, 'triangle', .05);
  // Aðeins bjargráð sem spilarinn hefur opnað sjást
  if (markNr > 1) G.tk = G.F.taeki.filter(t => vitum(t.krefst)).map(t => ({ id: t.id, col: null, x: 0, y: 0 }));
  await bida(.3); await markmidsKassi();
  segja(G.F.introTxt); teiknaFasi();
}
// Texti með **feitletrun** án innerHTML
function malsgrein(t, cl) {
  const e = document.createElement('p'); if (cl) e.className = cl;
  fylla(t).split('**').forEach((b, i) => { if (!b) return; const n = document.createElement(i % 2 ? 'strong' : 'span'); n.textContent = b; e.appendChild(n); });
  return e;
}
// Lína með lítilli pixlamynd: 'pudi' | 'sky' | bjargráð | 'spil' (mynd markmiðsins)
function myndlina(mynd, ...efni) {
  const d = document.createElement('div'), c = document.createElement('canvas'), t = document.createElement('div'), bord = ctx;
  d.className = 'lina'; c.width = c.height = 28; ctx = c.getContext('2d');
  if (mynd === 'spil') { R(1, 1, 26, 26, EFS_INK); R(2, 2, 24, 24, '#ecc26c'); ctx.drawImage(artCv, 2, 2); }
  else if (mynd === 'pudi') { R(2, 18, 24, 9, EFS_INK); R(3, 19, 22, 7, EFS_WOOD[5]); teiknaPuda(14, 18); }
  else if (mynd === 'sky') { teiknaSkymynd(14, 12); [6, 12, 18].forEach((x, i) => R(x, 21 + (i & 1) * 2, 1, 3, '#6d8fb0')); }
  else taekiMynd(mynd, 13, 25);
  ctx = bord; t.append(...efni); d.append(c, t); return d;
}
// Sýnir kassa og bíður eftir hnappnum
function kassi(titill, efni, hnappur) {
  return new Promise(buid => {
    const p = $('panel'), h = document.createElement('h2'), b = document.createElement('button');
    h.textContent = titill; b.textContent = hnappur;
    b.onclick = () => { p.classList.add('hidden'); tonn(520, .05, 'triangle', .06); buid(); };
    p.replaceChildren(h, ...efni, b); p.classList.remove('hidden'); p.scrollTop = 0; b.focus({ preventScroll: true });
  });
}
// Kassi 1: hvað COPM-markmið er
function copmKassi() {
  // Löngu útskýringuna fær spilarinn einu sinni, hjá fyrsta skjólstæðingnum
  const stutt = markNr === 1 && vikaVirk() && S.vika.saga.length > 0, T0 = markNr === 1 ? KASSAR_TEXTI.copm : KASSAR_TEXTI.copmNaest, T = stutt ? { titill: T0.titill, a: [T0.a[0]] } : T0;
  const l = [...T.a, ...(markNr === 1 && G.F.ekkiMarkmid ? [G.F.ekkiMarkmid] : []), ...(T.b ? [T.b] : [])];
  return kassi(T.titill, l.map(t => malsgrein(t)), 'ÁFRAM ▶');
}
// Kassi 2: markmið skjólstæðingsins, spilið sem fæst og það sem er nýtt á borðinu
async function markmidsKassi() {
  const T = KASSAR_TEXTI, vill = G.F.vill[gDef.id], efni = [malsgrein(G.F.introTxt, 'tilvitnun'), myndlina('spil', malsgrein(T.spil), malsgrein(T.spilSkyring))];
  const nytt = t => { const e = document.createElement('h3'); e.textContent = t; efni.push(e); };
  const synaBjargrad = G.tk.length > 0 && !S.stigiBjargradKynnt;
  if (markNr === 1 && G.F.kynning.length) {
    nytt('Nýtt');
    if (Array.isArray(G.F.kynning)) G.F.kynning.forEach(([m, t]) => efni.push(myndlina(m, malsgrein(t)))); else efni.push(malsgrein(G.F.kynning));
  }
  if (synaBjargrad) {
    const n = G.tk.length > 1 ? 1 : 0;
    nytt('Nýtt: ' + T.bjargrad); efni.push(malsgrein(T.bjargradDraga[n]));
    G.tk.forEach(t => efni.push(myndlina(t.id, malsgrein(taekiHint(t.id).replace(/^([^:]+:)/, '**$1**')))));
    efni.push(malsgrein(T.bjargradSkyring + ' ' + T.bjargradHvadan[n], 'smatt'));
  }
  await kassi(fylla(vill ? T.vill : T.markmid).toLocaleUpperCase('is') + (vill || gDef.title), efni, 'BYRJA ▶');
  if (synaBjargrad) S.stigiBjargradKynnt = true;
}
const taekiHint = id => (id === 'skilti' ? G.F.skiltiHint : TAEKI[id].hint) || TAEKI[id].nafn;
// Reiturinn undir spilinu: hvað markmiðið felur í sér á þrepinu sem náðist
function lysing(t) {
  const e = $('lysing'), l = t == null ? '' : threpLysing(t); e.classList.toggle('hidden', !l); e.textContent = '';
  if (l) { const b = document.createElement('strong'); b.textContent = 'MARKMIÐIÐ: '; e.append(b, l); }
}
function teiknaFasi(skyring) {
  felaKort(); lysing(null); G.fasi = 'teikna'; G.threk = byrjunarThrek(traust); G.byrdi = 0; G.kassar = []; G.hiti = 0; G.titrar = false; G.synaThrek = false;
  Object.assign(G.ped, { stell: 'kyrr', snu: 0, sk: 1 }); setjaPed(0);
  if (G.spil) Object.assign(G.spil, spilHeima(), { s: 1, sx: 1, t: G.best });
  hint(skyring || 'Byggðu stiga upp á hilluna'); hnappar([]);
  if (G.h.some((h, i) => i && h != null)) takkar();
}
function setjaHaed(i, l) {
  l = Math.max(1, Math.min(G.F.init + MARK, l));
  if (G.h[i] === l) return;
  const ny = G.h[i] == null; G.h[i] = l; if (ny && !KYRR) G.fall[i] = 26;
  kubbHljod(l);
}
function takkar() { hnappar([['KLIFRA ▶', klifra], ['HREINSA', () => { G.h.fill(null, 1); G.tk.forEach(t => t.col = null); G.flagg = null; teiknaFasi(); }, null, 'dark'], ...(G.best >= 0 ? [['HALDA SPILINU', () => lok(), null, 'dark']] : [])]); }
function buinnAdTeikna() {
  // Fyllt er í göt vinstra megin. Hægra megin er stiginn einfaldlega búinn, nema hann nái hilluhæð.
  let sid = 0; for (let i = 1; i <= DAGAR; i++) if (G.h[i] != null) sid = i;
  if (G.h[sid] === G.F.init + MARK) sid = DAGAR;
  for (let i = 1; i <= sid; i++) if (G.h[i] == null) setjaHaed(i, G.h[i - 1]);
  G.flagg = null;
  const s = spa(); hint(s.includes(2) ? 'Rautt: of erfitt. Púði er hvíld.' : '');
  takkar();
}

async function klifra() {
  if (G.fasi !== 'teikna') return;
  const F = G.F, arnar = F.stjorn === 'stopp', kass = F.stjorn === 'kassar', hrGrunn = kass ? 1.35 : arnar ? 1.25 : 1; let hr = hrGrunn;
  G.fasi = 'klifra'; G.synaThrek = true; G.skap = arnar ? 'happy' : 'interested'; G.blod--; G.haest = 0; G.ofhitnadi = 0; G.hiti = 0; G.pasa = false; G.kassar = []; G.spil.t = -1;
  hnappar(arnar ? [['STOPP!', stopp, 'act']] : []); hint(arnar ? 'Ýttu á STOPP þegar rýkur!' : F.stjorn ? 'Ýttu kössunum burt!' : '');
  segja(F.t.fer); await bida(.6 * hr);
  G.hitnar = arnar;
  // Slétt framhald eftir síðasta þrepið telst ekki leiði: stiginn er bara búinn
  let sidasta = 0; for (let i = 1; i <= DAGAR; i++) if (G.h[i] > G.h[i - 1]) sidasta = i;
  let nu = F.init, flatt = 0, kassaNr = 0; const skiltiA = i => G.tk.some(t => t.id === 'skilti' && t.col === i);
  for (let i = 1; i <= DAGAR; i++) {
    const til = G.h[i], d = til - nu; if (til == null || (sidasta && i > sidasta && nu < F.init + MARK)) break;
    if (kass) for (let q = 0; q < KASSAR[markNr - 1][i - 1]; q++) sendaKassa(F.kassar[kassaNr % F.kassar.length], kassaNr++, q * .45);
    if (arnar) hr = hrGrunn - .35 * G.hiti;                 // heitari = hraðari
    if (d > MAX_THREP) return fellur('hatt', i, nu);
    if (d > 0) {
      flatt = 0;
      const kost = kostnadur(i, d) + G.byrdi * KASSI_THYNGD; 
      if (G.sky.includes(i)) {                       // slæmur dagur: elding, skjálfti og þyngra stökk
        G.leiftur = .3; skjalfti = 3; G.skap = 'anxious'; tonn(70, .5, 'sawtooth', .07); tonn(1900, .05, 'square', .03); ord('×2 ÞUNGT', L.simi ? Math.max(G.ped.x, Math.round(L.W * .74)) : G.ped.x, G.ped.y - 48, '#7dd3fc');
        const x0 = G.ped.x; await tw(.4, k => { G.ped.x = x0 + Math.sin(k * 40) * 1.6; G.ped.sk = 1 - .16 * k; }); G.ped.x = x0;
      }
      if (G.threk < kost) return fellur('threk', i, nu);
      // tilhlaup: því hærra þrep, því dýpri hnébeygja
      G.ped.stell = 'kyrr'; await tw((.1 + d * .07) * hr, k => { G.ped.sk = 1 - .07 * d * k; }); G.ped.sk = 1;
      await hoppa(i, til, (.3 + d * .07) * hr * (G.sky.includes(i) ? 1.6 : 1), 6 + d * 3);
      G.threk -= kost; ryk(G.ped.x, G.ped.y); tonn(TONST[til] || 500, .1, 'triangle', .06);
      await tw(.1, k => { G.ped.sk = 1 - .18 * (1 - k); }); G.ped.stell = 'kyrr';
    } else if (d < 0) { flatt = 0; await hoppa(i, til, .28 * hr, 5); G.threk = Math.min(100, G.threk + 10); ryk(G.ped.x, G.ped.y, 3); }
    else {
      flatt++;
      if (flatt >= LEIDI && nu < F.init + MARK) return fellur('leid', i, nu);
            const x0 = G.ped.x; G.ped.stell = 'ganga'; await tw(.45 * hr, k => { G.ped.x = x0 + (kx(i) - x0) * k; });
      G.ped.i = i; G.ped.stell = 'situr'; G.hiti = 0; G.hitnar = false; hvilist(hvildA(i)); await bida(kass ? .9 : .6); G.hitnar = arnar; G.ped.stell = 'kyrr';
    }
    if (skiltiA(i)) {
      if (arnar) G.pasa = true;
      else if (G.byrdi) { for (let b = 0; b < G.byrdi; b++) agnir.push({ x: G.ped.x, y: G.ped.y - 34 - b * 8, vx: 40 + b * 20, vy: -50, l: 1, s: 10, c: '#c79a5b' }); G.byrdi = 0; ord('FRIÐUR', G.ped.x, G.ped.y - 46, '#7fd18a'); tonn(660, .15, 'triangle', .08); await bida(.3); }
    }
    if (arnar && G.pasa) {
      G.pasa = false; G.hiti = 0; G.hitnar = false; G.ped.stell = 'situr'; await bida(.4); G.hitnar = true; G.ped.stell = 'kyrr';
    } else if (arnar && G.hiti >= 1) {
      // Fyrsta ofhitnun er viðvörun, sú næsta er fall
      if (G.ofhitnadi++) return fellur('heitt', Math.min(DAGAR, i + 1), til);
      G.hiti = 0; G.threk = Math.max(0, G.threk - 12); G.skap = 'pain'; segja(F.t.hvild); krass(); skjalfti = 3; ryk(G.ped.x, G.ped.y - 10, 12);
      const x0 = G.ped.x; G.hitnar = false; await tw(.45, k => { G.ped.x = x0 + Math.sin(k * 30) * 3 * (1 - k); }); G.hitnar = true;
    }
    nu = til; haekka(nu - F.init); G.skap = arnar ? (G.threk < 25 ? 'anxious' : 'happy') : F.stjorn ? 'happy' : (G.threk < 25 ? 'anxious' : 'interested');
  }
  G.kassar = []; G.hitnar = false; G.hiti = 0;
  nadi(nu - F.init);
}
// Spilið styrkist um leið og persónan nær nýrri hæð
function haekka(u) {
  G.haest = Math.max(G.haest, u); const t = threpAf(G.haest); if (!G.spil || t <= G.spil.t) return;
  G.spil.t = t; gos(G.spil.x, G.spil.y, 22); [659, 784, 1046].slice(0, t + 1).forEach((f, j) => tonn(f, .14, 'triangle', .08, j * .07));
  tw(.3, k => { G.spil.s = 1 + Math.sin(k * Math.PI) * .25; });
}
async function hoppa(i, til, t, arc) {
  const x0 = G.ped.x, y0 = G.ped.y, x1 = kx(i), y1 = ky(til); G.ped.stell = 'hopp';
  await tw(t, k => { G.ped.x = x0 + (x1 - x0) * k; G.ped.y = y0 + (y1 - y0) * Math.sin(k * Math.PI / 2) - Math.sin(k * Math.PI) * arc; });
  G.ped.x = x1; G.ped.y = y1; G.ped.i = i; G.ped.stell = 'kyrr';
}
const hvilist = (n = HVILD) => { G.threk = Math.min(100, G.threk + n); ord('+ÞREK', G.ped.x, G.ped.y - 46, '#7fd18a'); tonn(392, .15, 'sine', .06); tonn(523, .2, 'sine', .06, .1); };
// Kassi kemur úr einhverri átt og eltir hana. Ýtt á hann = hún segir nei.
async function sendaKassa(t, nr, tof) {
  if (tof) await bida(tof);
  if (G.fasi !== 'klifra') return;
  const min = L.simi ? 112 : 34, att = nr % 3, k = { t, burt: false, koma: 0 };
  let sx = att === 0 ? L.W - 24 : att === 1 ? Math.max(24, G.ped.x - 70) : Math.min(L.W - 24, G.ped.x + 45); const sy = Math.max(min, G.ped.y - (att === 0 ? 60 : 105));
  sx = Math.max(kassaBreidd(t) / 2 + 4, Math.min(L.W - kassaBreidd(t) / 2 - 4, sx));
  const sp = G.spil, hs = SB / 2 + kassaBreidd(t) / 2 + 4;                // kemur aldrei fram ofan á spilinu
  if (sp && Math.abs(sx - sp.x) < hs && Math.abs(sy - sp.y) < SH / 2 + 12) sx = Math.min(L.W - kassaBreidd(t) / 2 - 4, sp.x + hs);
  k.x = sx; k.y = sy; G.kassar.push(k); tonn(620 + att * 60, .07, 'square', .025);
  await tw(KASSI_VIDVORUN, q => { k.koma = q; }); if (k.burt || !G.kassar.includes(k)) return;
  tonn(420, .06, 'square', .03);
  await tw(KASSI_FLUG * (erLett() ? LETT.flug : 1), q => { if (k.burt) return; const e = q * q * .6 + q * .4; k.x = sx + (G.ped.x - sx) * e; k.y = sy + (G.ped.y - 34 - G.byrdi * 8 - sy) * e - Math.sin(q * Math.PI) * 8; });
  if (k.burt || !G.kassar.includes(k)) return;
  G.kassar = G.kassar.filter(a => a !== k);
  G.byrdi++; segja(G.F.t.hvild); skjalfti = 1.5; tonn(130, .15, 'sine', .12); ord('ÞYNGRA', G.ped.x, G.ped.y - 50, '#e05252');
}
function stopp() {
  if (G.fasi !== 'klifra' || G.F.stjorn !== 'stopp' || klukka < G.stoppLas || G.pasa || !G.hitnar) return;
  if (G.hiti >= HEITT) { G.pasa = true; G.hiti = 0; G.hitnar = false; segja(G.F.t.nei); ord('KÓLNAR', G.ped.x, G.ped.y - 46, '#7dd3fc'); tonn(1400, .16, 'square', .04); tonn(1500, .16, 'square', .04, .05); ryk(G.ped.x, G.ped.y - 24, 12, '#f8f3e4'); skjalfti = 1; }
  else { G.stoppLas = klukka + .4; segja(G.F.t.snemma); ord('OF SNEMMT', G.ped.x, G.ped.y - 46, '#c9b48c'); tonn(200, .08, 'sawtooth', .04); }
}
function kassaTapp(x, y) {
  const k = G.kassar.map(k => ({ k, d: Math.hypot(k.x - x, k.y - y) })).filter(a => a.d < 30).sort((a, b) => a.d - b.d)[0]?.k; if (!k) return false;
  k.burt = true; G.kassar = G.kassar.filter(a => a !== k); gos(k.x, k.y, 12); ord('NEI TAKK', k.x, k.y - 12, '#7fd18a'); segja(G.F.t.nei); tonn(660, .1, 'triangle', .08); tonn(880, .14, 'triangle', .08, .07); return true;
}

// Persónuleikinn sést í því HVERNIG þetta mistekst
async function fellur(hvad, i, nu) {
  const p = G.ped, st = G.F.stjorn, kassaLenti = G.byrdi > 0; hnappar([]); G.kassar = []; G.hitnar = false; G.hiti = 0;
  G.flagg = { i: hvad === 'leid' ? i : Math.max(0, i - 1), l: nu };
  if (hvad === 'leid') { p.stell = 'sefur'; G.skap = 'tired'; segja(G.F.t.leid); for (let z = 0; z < 3; z++) { ord('Z', p.x + 8, p.y - 34); await bida(.35); } }
  else if (!st) {                                   // Jónas: stoppar sjálfur og segir frá
    G.flagg.i = i; G.flagg.l = G.h[i]; G.titrar = true; p.stell = 'kyrr'; G.skap = 'pain'; segja(G.F.t[hvad]); tonn(180, .2, 'triangle', .08);
    const x = p.x; await tw(.7, k => { p.x = x + Math.sin(k * 25) * 2 * (1 - k); }); G.titrar = false; p.stell = 'situr'; await bida(.5);
  } else {                                          // Sigrún og Arnar: reyna samt
    G.flagg.i = i; G.flagg.l = G.h[i];
    const x0 = p.x, y0 = p.y, wx = L.x0 + i * L.cw - 5; p.stell = 'hopp';
    await tw(.28, k => { p.x = x0 + (wx - x0) * k; p.y = y0 - Math.sin(k * 1.9) * L.lv * 1.7; });
    krass(); skjalfti = 4; ryk(p.x, p.y - 8, 12); G.skap = st === 'stopp' ? 'pain' : 'anxious'; segja(G.F.t[hvad] || G.F.t.threk);
    for (let b = 0; b < G.byrdi; b++) agnir.push({ x: p.x, y: p.y - 34 - b * 8, vx: -40 - b * 25, vy: -60, l: 1.3, s: 10, c: '#c79a5b' });
    G.byrdi = 0; p.stell = 'dottinn'; const px = p.x, py = p.y;
    // rúllar aftur á byrjunarreitinn, þrep fyrir þrep
    for (let j = i - 1; j >= 0; j--) { const ax = p.x, ay = p.y, bx = kx(j), by = ky(G.h[j]); await tw(.17, k => { p.x = ax + (bx - ax) * k; p.y = ay + (by - ay) * k * k - Math.sin(k * 3.14) * 6; p.snu -= .16; }); tonn(110 + j * 14, .06, 'square', .04); ryk(p.x, p.y, 3); }
    p.snu = 0; p.stell = 'situr'; await bida(.4);
  }
  await bida(.6);
  const skyring = hvad === 'hatt' ? 'Þetta þrep er of hátt'
    : hvad === 'leid' ? 'Of flatt. Stiginn þarf að fara upp'
    : hvad === 'heitt' ? 'Ofhitnun! Ýttu á STOPP um leið og rýkur'
    : st === 'kassar' && kassaLenti ? 'Kassarnir þyngja hvert þrep. Ýttu þeim burt'
    : 'Þrekið kláraðist. Settu slétt þrep á undan, þá kemur púði';
  if (G.blod > 0) { G.skap = 'interested'; teiknaFasi(skyring); }
  else { G.skap = 'interested'; if (G.best < 0) G.best = 0; lok(); }
}

async function nadi(u) {
  hnappar([]); hint('');
  if (u < 1) return fellur('leid', G.ped.i, G.h[G.ped.i]);
  if (u >= MARK) {
    await hoppa(DAGAR + 1, G.F.init + MARK, .4, 9); G.ped.x = kx(DAGAR + 1) - (G.F.hlutur === 'ljos' ? 8 : 0);
    G.ped.stell = G.F.hlutur === 'ljos' ? 'gladur' : 'situr'; if (G.F.hlutur !== 'ljos') G.ped.y -= 6;
    G.threk = 70; G.kveikt = true; G.skap = 'happy'; sigur(); gos(kx(DAGAR + 1), ky(G.F.init + MARK) - 14, 70); skjalfti = 2; segja(G.F.t.vann); await bida(2.2);
  } else { G.ped.stell = 'gladur'; G.skap = 'happy'; sigur(); gos(G.ped.x, G.ped.y - 20, 24); segja(G.F.t.hluti); await bida(1.6); }
  // Besta tilraunin gildir alltaf
  if (threpAf(u) >= G.best) { G.best = threpAf(u); G.bestH = G.h.slice(); }
  lok();
}
// Kubbarnir renna saman í spilið, persónan stekkur inn og spilið kemur í hendurnar á þér
async function lok() {
  const hAdur = G.h.slice(), sp = G.spil; sp.t = G.best; G.fasi = 'lok'; $('panel').classList.add('hidden'); hint(''); hnappar([]); G.flagg = null; G.byrdi = 0; $('bubble').classList.add('hidden');
  const svar = gDef.reactAccept && gDef.reactAccept[THREPLYKLAR[G.best]];
  await tw(.3, k => { sp.y = spilHeima().y - Math.sin(k * 3.14) * 4; });
  const p = G.ped, x0 = p.x, y0 = p.y; p.stell = 'hopp'; tonn(700, .1, 'triangle', .06);
  await tw(.5, k => { p.x = x0 + (sp.x - x0) * k; p.y = y0 + (sp.y + 10 - y0) * k - Math.sin(k * Math.PI) * 26; p.sk = 1 - k * .4; });
  G.pedFalid = true; gos(sp.x, sp.y, 16);
  const allir = []; for (let i = DAGAR; i >= 1; i--) for (let l = G.h[i] || 0; l >= 1; l--) allir.push({ x: L.x0 + i * L.cw, y: ky(l), w: L.cw, h: L.lv, i, l });
  G.h.fill(null, 1); G.kubbar = allir; const byrj = allir.map(k => ({ ...k }));
  let taldir = 0; const T = .9;
  await tw(T, q => { allir.forEach((k, j) => { const a = Math.max(0, Math.min(1, (q - j / allir.length * .6) / .4)), e = a * a, b = byrj[j]; k.x = b.x + (sp.x - 4 - b.x) * e; k.y = b.y + (sp.y - b.y) * e; k.w = Math.max(6, b.w * (1 - e * .8)); k.h = Math.max(5, b.h * (1 - e * .7)); k.buid = a >= 1; });
    const n = allir.filter(k => k.buid).length; if (n > taldir) { taldir = n; tonn(300 + n * 28, .05, 'square', .025); sp.s = 1.06; } else sp.s = 1; G.kubbar = allir.filter(k => !k.buid); });
  G.kubbar = [];
  const fx = sp.x, fy = sp.y, S2 = Math.min(2, Math.floor(L.H * .72 / SH * L.P) / L.P);   // heilir skjápixlar, passar á skjáinn
  const ty = Math.min(L.H * (L.simi ? .56 : .47), L.H - 128 / L.P - SH * S2 / 2);   // rými fyrir #stg-lysing og hnappana
  await tw(.35, k => { const e = 1 - (1 - k) * (1 - k); sp.x = fx + (L.W / 2 - fx) * e; sp.y = fy + (ty - fy) * e; sp.s = 1 + (S2 - 1) * e; });
  sigur(); gos(sp.x, sp.y, 50); skjalfti = 2; if (svar) segja(svar); lysing(G.best);
  const l = [['SETJA Í STOKKINN ▶', stokka]];
  if (G.blod > 0 && G.best < 2) l.push(['REYNA AFTUR', () => { G.h = hAdur; G.pedFalid = false; sp.sx = 1; G.kveikt = false; teiknaFasi(); }, null, 'dark']);
  hnappar(l);
}
async function stokka() {
  const sp = G.spil; hnappar([]); lysing(null); const y0 = sp.y, s0 = sp.s;
  await tw(.35, k => { G.stokkur = k; sp.s = s0 + (1.15 - s0) * k; sp.y = y0 + (L.H * .5 - y0) * k; });
  tonn(90, .2, 'sine', .2); skjalfti = 3; await bida(.35);
  // Fyrir framan bakhliðarnar snýst myndin yfir í markmiðsspilið eins og það lítur út á borðinu
  const k = THREPLYKLAR[G.best], g = gDef;
  await tw(.16, q => { sp.sx = 1 - q; });
  kortEl().replaceChildren(buildGoalCardV3(g.id, k, getCopmTierInfo(g, k))); kortEl().classList.remove('hidden'); G.kort = { sx: 0 };
  tonn(700, .08, 'triangle', .07);
  await tw(.2, q => { G.kort.sx = q; });
  sigur(); gos(sp.x, sp.y, 40); await bida(2.2);
  stoppa();
  finalizeCopmTierPick(g, k, getCopmTierInfo(g, k));
  finishCopmScreen();
}

// ============================================================================
// STJÓRNUN: fingur/mús og lyklaborð
// ============================================================================
const punktur = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / L.P, y: (e.clientY - r.top) / L.P }; };
let sidi = null;
function draga(p) {
  const i = Math.floor((p.x - L.x0) / L.cw), l = Math.round((L.base - p.y) / L.lv);
  if (sidi && Math.abs(i - sidi.i) > 1) {           // hraður dráttur má ekki skilja eftir göt
    const s = Math.sign(i - sidi.i); for (let j = sidi.i + s; j !== i; j += s) if (j >= 1 && j <= DAGAR) setjaHaed(j, Math.round(sidi.l + (l - sidi.l) * (j - sidi.i) / (i - sidi.i)));
  }
  if (i >= 1 && i <= DAGAR) setjaHaed(i, l);
  if (spa().includes(2)) hint('Rautt: of erfitt. Púði er hvíld.'); else hint('');
  sidi = { i, l };
}
function nidur(e) {
  if (!G) return;
  const p = punktur(e);
  const nalaegt = G.fasi === 'teikna' && G.tk.find((t, n) => { const m = t.col ? { x: kx(t.col) + (t.id === 'handrid' ? 0 : L.cw / 2 - 7), y: ky(G.h[t.col] ?? 0) } : taekiHeima(n); return Math.abs(p.x - m.x) < (t.col ? 11 : 24) && p.y > m.y - 20 && p.y < m.y + (t.col ? 2 : 11); });
  if (nalaegt) { G.tk.forEach(t => t.col = null); G.tok = nalaegt; nalaegt.x = p.x; nalaegt.y = p.y; hint(taekiHint(nalaegt.id)); tonn(420, .06, 'triangle', .06); try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
  else if (G.fasi === 'teikna' && p.y > L.base + 4) return;
  else if (G.fasi === 'teikna') { G.dreg = true; G.lykill = false; sidi = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} draga(p); }
  else if (G.fasi === 'klifra') { if (!kassaTapp(p.x, p.y)) stopp(); }
}
function hreyfa(e) {
  if (!G) return; if (G.tok) { const p = punktur(e); G.tok.x = p.x; G.tok.y = p.y; return; } if (G.dreg && G.fasi === 'teikna') draga(punktur(e)); }
function sleppa() {
  if (!G) return;
  if (G.tok) { const t = G.tok, i = Math.floor((t.x - L.x0) / L.cw); G.tok = null; if (i >= 1 && i <= DAGAR && t.y < L.base && G.h[i] != null) { t.col = i; kubbHljod(3); ryk(kx(i), ky(G.h[i]), 6); } else if (t.y < L.base) hint('Byggðu stigann fyrst'); return; }
  if (!G.dreg) return; G.dreg = false; if (G.fasi === 'teikna' && G.h.some((h, i) => i && h != null)) buinnAdTeikna(); }
function lykill(e) {
  if (!G) return;
  if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter') && e.target.id !== 'stg-act') return;
  if (G.fasi === 'klifra' && e.code === 'Space') { e.preventDefault(); if (G.kassar[0]) kassaTapp(G.kassar[0].x, G.kassar[0].y); else stopp(); return; }
  if (G.fasi !== 'teikna' || !e.code.startsWith('Arrow')) return;
  e.preventDefault(); G.lykill = true;
  if (e.code === 'ArrowLeft') G.valinn = Math.max(1, G.valinn - 1); if (e.code === 'ArrowRight') G.valinn = Math.min(DAGAR, G.valinn + 1);
  const i = G.valinn, nuna = G.h[i] ?? G.h[i - 1] ?? G.F.init;
  if (e.code === 'ArrowUp') setjaHaed(i, nuna + 1); if (e.code === 'ArrowDown') setjaHaed(i, nuna - 1);
  if (G.h.some((h, j) => j && h != null)) buinnAdTeikna();
}

// ============================================================================
// TENGING VIÐ LEIKINN
// ============================================================================
function setja(def) {
  if (G && gDef === def && sRef === S) return;       // render() aftur á sama borð: ekki byrja upp á nýtt
  stoppa();
  cv = $('cv'); if (!cv || !def) return;
  ctx = cv.getContext('2d'); gDef = def; sRef = S;
  KYRR = matchMedia('(prefers-reduced-motion: reduce)').matches;
  traust = S.trust || 0; markNr = Math.min(3, (S.copmActiveGoals || []).length + 1);
  drawArt(artCv, def.art);
  if (!bundid) {                                     // strigi og hlustarar hans lifa allan leikinn
    bundid = true;
    cv.addEventListener('pointerdown', nidur); cv.addEventListener('pointermove', hreyfa);
    cv.addEventListener('pointerup', sleppa); cv.addEventListener('pointercancel', sleppa);
  }
  addEventListener('keydown', lykill);
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(() => { if (G) utlit(false); }); ro.observe($('root')); }
  nyr(); sidast = performance.now(); raf = requestAnimationFrame(lykkja);
}
function stoppa() {
  felaKort(); if ($('lysing')) lysing(null); $('panel')?.classList.add('hidden');
  if (raf) { cancelAnimationFrame(raf); raf = null; }
  if (ro) { ro.disconnect(); ro = null; }
  removeEventListener('keydown', lykill);
  tweens = []; agnir = []; G = null; sRef = null;
}
// SVINDL / prófunartakki: hæsta spilið strax
function klara() {
  if (!G || G.fasi === 'lok') return;
  G.runa++; tweens = []; G.kassar = []; G.hitnar = false; G.hiti = 0; $('panel').classList.add('hidden');
  if (!G.spil) G.spil = { ...spilHeima(), s: 1, t: 2 };
  G.hlutY = 0; G.best = 2; G.kveikt = true; G.spil.sx = 1; lok();
}
return { setja, stoppa, klara, stada: () => G };
})();
