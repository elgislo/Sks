// ============================================================================
// SKJÓLSTÆÐINGUR: JÓNAS (34 ára, rafvirki)
// Allt einstakt fyrir Jónas á einum stað: pixlamyndir, tilvísun, samtöl,
// COPM-markmið, kjarnaverkefni, dagsógnir, bakslags- & krísusenur.
// ============================================================================

const JONAS_SHEET = (() => {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.onload = () => {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  };
  img.src = 'assets/jonas_sheet.png';
  return img;
})();

const JONAS_SMALL_SHEET = (() => {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.onload = () => {
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  };
  img.src = 'assets/jonas_small.png';
  return img;
})();

function getJonasSheetFrame(mood = 'tired', blink = false, isPortrait = false) {
  const tick = typeof blTick === 'number' ? blTick : 0;
  // 0-indexed frames (user 1-indexed):
  // 1-2 (0,1): leiður/þreyttur (blikkar)
  // 3-5 (2,3,4): kvíðinn (horfir til hliðar)
  // 6-8 (5,6,7): reiður (rautt reiðis myndtákn)
  // 9-10 (8,9): glaður (blikkar)
  // 11 (10): verkjaður close-up portrait
  // 12-14 (11,12,13): verkjaður (hausinn skelfur smá)
  if (mood === 'pain') {
    if (isPortrait) return 10;
    const seq = [11, 12, 13, 12];
    return seq[tick % seq.length];
  }
  if (mood === 'gruff' || mood === 'angry') {
    const seq = [5, 6, 7, 6];
    return seq[tick % seq.length];
  }
  if (mood === 'anxious' || mood === 'stress' || mood === 'fail') {
    const seq = [2, 2, 2, 2, 2, 3, 4, 4, 3, 2];
    return seq[tick % seq.length];
  }
  if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    return blink ? 9 : 8;
  }
  return blink ? 1 : 0;
}

function drawJonasSheet(c, mood, blink, dx, dy, dw, dh, isPortrait = false, sheetOverride = null) {
  const sheet = (sheetOverride && sheetOverride.complete && sheetOverride.naturalWidth) ? sheetOverride : JONAS_SHEET;
  if (!sheet || !sheet.complete || !sheet.naturalWidth) return false;
  const frame = getJonasSheetFrame(mood, blink, isPortrait);
  const fw = 128, fh = 128;
  const sx = frame * fw + (isPortrait ? 20 : 0);
  const sy = isPortrait ? 10 : 0;
  const sw = isPortrait ? 88 : fw;
  const sh = isPortrait ? 88 : fh;
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(sheet, sx, sy, sw, sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  c.restore();
  return true;
}

function drawJonas(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  if (drawJonasSheet(c, mood, blink, 0, 0, 64, 64, true)) return;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#191314', sk = '#f0c6a2', sh = '#cf9e7b', hd = '#de6d43', hsh = '#b04a27';
  p(10,41,44,23,out); p(12,43,40,21,hd); p(12,49,6,15,hsh); p(46,49,6,15,hsh);
  p(16,48,2,16,out); p(46,48,2,16,out); p(21,41,22,13,out); p(23,42,18,11,'#262b38');
  p(23,48,2,13,out); p(39,48,2,13,out); p(24,49,1,10,'#f7d6b5'); p(40,49,1,10,'#f7d6b5');
  p(25,35,14,9,out); p(27,35,10,8,sh); p(18,13,28,25,out); p(20,15,24,21,sk);
  p(17,22,3,7,out); p(18,23,2,5,sh); p(44,22,3,7,out); p(44,23,2,5,sh); p(20,32,24,4,sh);
  p(17,7,30,13,out); p(19,9,26,10,'#5a3a1e'); p(21,10,22,4,'#754e2b');
  for (let x=20;x<=42;x+=4) p(x,17,2,3,out);
  if (blink) { p(23,25,7,2,out); p(34,25,7,2,out); }
  else {
    p(23,23,7,4,'#f8fafc'); p(34,23,7,4,'#f8fafc'); p(25,24,3,3,out); p(36,24,3,3,out);
    if (mood === 'tired' || mood === 'gruff') { p(23,23,7,2,sh); p(34,23,7,2,sh); p(23,28,6,1,'#9e745c'); p(35,28,6,1,'#9e745c'); }
  }
  if (mood === 'anxious') { p(22,21,7,1,out); p(35,21,7,1,out); p(46,17,2,4,'#38bdf8'); }
  else if (mood === 'interested') { p(22,20,8,2,out); p(34,20,8,2,out); }
  else if (mood === 'thinking') { p(22,21,8,2,out); p(34,19,8,2,out); }
  else { p(22,21,8,2,out); p(34,21,8,2,out); }
  p(31,26,2,4,sh); p(30,29,4,1,out);
  if (mood === 'interested') { p(26,33,12,2,out); p(27,34,10,1,'#fff'); }
  else if (mood === 'anxious') { p(28,33,8,2,out); }
  else { p(28,33,8,2,out); p(27,34,2,1,out); p(35,34,2,1,out); }
}

function drawGylfi(cv) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#191314', sk = '#e5b794', sh = '#c4916e';
  p(9,41,46,23,out); p(11,43,42,21,'#3a607a'); p(22,42,20,10,'#213647');
  p(25,35,14,9,out); p(27,35,10,8,sh); p(18,13,28,25,out); p(20,15,24,21,sk); p(20,32,24,4,sh);
  p(18,8,28,10,out); p(20,10,24,7,'#64748b'); p(22,10,14,3,'#94a3b8');
  p(22,21,9,2,out); p(28,22,2,1,out); p(33,21,9,2,out); p(34,22,2,1,out);
  p(24,24,5,3,'#fff'); p(26,25,2,2,out); p(35,24,5,3,'#fff'); p(36,25,2,2,out);
  p(25,30,14,3,'#475569'); p(28,34,8,2,out);
  p(12,24,6,14,out); p(13,25,4,12,'#334155'); p(14,26,2,4,'#38bdf8');
}

// Stór pixel-art Jónas (frá mjöðm og upp) fyrir full-screen viðtal & COPM
function drawJonasVn(c, W, H, mood = 'tired', vm = 'mobile', blink = false, vnOpts = {}) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const isCompactBanner = H <= 104;
  if (JONAS_SHEET && JONAS_SHEET.complete && JONAS_SHEET.naturalWidth) {
    if (isCompactBanner) {
      const sz = 128;
      drawJonasSheet(c, mood, blink, Math.round((W - sz) * 0.5), Math.max(-10, H - sz + 14), sz, sz, false);
    } else if (pc) {
      // Hreinn heiltöluskali (2x = 256 ef pláss er, annars 1x = 128) — miðjaður í vinstri helming!
      const sz = H >= 210 ? 256 : 128;
      const minDx = -Math.round(sz * 0.14);
      const dx = Math.max(minDx, Math.round(W * 0.22 - sz * 0.5));
      const dy = H - sz;
      drawJonasSheet(c, mood, blink, dx, dy, sz, sz, false);
    } else {
      // Sími / spjaldtölva: nákvæm 1:1 stærð (128×128 á 2× striga = 2× hreinir pixlar!)
      const sz = 128;
      const dx = Math.round((W - sz) * 0.5);
      const dy = vnOpts && vnOpts.overlayMode
        ? Math.max(4, Math.round(H * 0.37) - sz)
        : Math.max(-8, H - sz);
      drawJonasSheet(c, mood, blink, dx, dy, sz, sz, false);
    }
    return;
  }
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  if (isCompactBanner) {
    // Nettari útgáfa þegar teiknað í lágan borða (t.d. bakslags-haus)
    const ox = Math.round(W * 0.5) - 36;
    const oy = H - 96;
    const out = '#171213', sk = '#f0c6a2', sh = '#cf9e7b', hd = '#de6d43', hsh = '#b04a27';
    p(ox + 10, oy + 46, 54, 60, out); p(ox + 12, oy + 48, 50, 58, hd);
    p(ox + 12, oy + 54, 7, 50, hsh); p(ox + 55, oy + 54, 7, 50, hsh);
    p(ox + 25, oy + 46, 24, 16, out); p(ox + 27, oy + 47, 20, 14, '#262b38');
    p(ox + 30, oy + 38, 14, 10, out); p(ox + 32, oy + 38, 10, 9, sh);
    p(ox + 21, oy + 12, 32, 28, out); p(ox + 23, oy + 14, 28, 24, sk);
    p(ox + 23, oy + 33, 28, 5, sh); p(ox + 20, oy + 5, 34, 14, out);
    p(ox + 22, oy + 7, 30, 11, '#5a3a1e'); p(ox + 24, oy + 8, 26, 4, '#754e2b');
    if (blink) { p(ox + 27, oy + 25, 7, 2, out); p(ox + 40, oy + 25, 7, 2, out); }
    else {
      p(ox + 27, oy + 23, 7, 4, '#f8fafc'); p(ox + 40, oy + 23, 7, 4, '#f8fafc');
      p(ox + 29, oy + 24, 3, 3, out); p(ox + 42, oy + 24, 3, 3, out);
    }
    p(ox + 26, oy + 20, 8, 2, out); p(ox + 40, oy + 20, 8, 2, out);
    p(ox + 31, oy + 34, 12, 2, out);
    if (mood === 'anxious' || mood === 'gruff' || mood === 'stress') {
      p(ox + 48, oy + 16, 3, 5, '#7dd3fc');
    }
    return;
  }

  // Mobile: miðjaður (0,0), Tablet: miðjaður á 300x400 (42,26), PC: vinstra megin (26,-6)
  const dx = pc ? 26 : (tab ? 42 : 0);
  const dy = pc ? -6 : (tab ? 26 : 0);
  const j = (x, y, w, h, col) => p(x + dx, y + dy, w, h, col);

  const out = '#171213';
  const sk = '#f0c6a2', skSh = '#cf9e7b', skHi = '#f9dec4';
  const hair = '#5a3a1e', hairHi = '#7a522e', hairSh = '#3b2411';
  const hd = '#de6d43', hdSh = '#b04a27', hdHi = '#f0875d';
  const vest = '#27303d', vestSh = '#1a212b', shirt = '#d6cfc2';

  // Búkur & axlir (alla leið niður í botn)
  j(36, 138, 144, 240, out);
  j(40, 142, 136, 236, hd);
  j(40, 142, 16, 236, hdHi);
  j(158, 142, 18, 236, hdSh);

  // Handleggjalínur
  j(66, 186, 4, 190, out);
  j(146, 186, 4, 190, out);

  // Dökkt rafvirkjavesti
  j(68, 140, 80, 238, out);
  j(72, 144, 72, 234, vest);
  j(72, 144, 12, 234, vestSh);
  j(132, 144, 12, 234, vestSh);
  j(106, 168, 4, 210, '#141820');
  j(78, 204, 22, 26, vestSh); j(78, 204, 22, 3, '#475569');
  j(116, 204, 22, 26, vestSh); j(116, 204, 22, 3, '#475569');
  j(83, 196, 3, 10, '#f59e0b');
  j(88, 136, 40, 32, out);
  j(92, 140, 32, 24, shirt);

  // Spelkureim á hægri öxl
  j(132, 144, 10, 44, '#475569');
  j(135, 144, 4, 44, '#64748b');

  // Háls
  j(90, 114, 36, 28, out);
  j(94, 116, 28, 24, skSh);
  j(94, 124, 28, 8, sk);

  // Eyru
  j(64, 74, 10, 22, out); j(67, 78, 7, 14, skSh);
  j(142, 74, 10, 22, out); j(142, 78, 7, 14, skSh);

  // Andlit
  j(72, 46, 72, 74, out);
  j(76, 50, 64, 66, sk);
  j(76, 50, 12, 66, skHi);
  j(76, 104, 64, 12, skSh);

  // Hár
  j(68, 32, 80, 30, out);
  j(72, 36, 72, 22, hair);
  j(76, 38, 60, 8, hairHi);
  j(72, 52, 10, 14, hairSh);
  j(134, 52, 10, 14, hairSh);

  // Augu (með blikki & þreytubaugum ef þreyttur/fúll)
  if (blink) {
    j(86, 78, 16, 4, out);
    j(114, 78, 16, 4, out);
  } else {
    j(86, 74, 16, 10, '#f8fafc');
    j(114, 74, 16, 10, '#f8fafc');
    j(92, 76, 7, 8, out);
    j(120, 76, 7, 8, out);
    j(93, 77, 2, 2, '#ffffff');
    j(121, 77, 2, 2, '#ffffff');
    if (mood === 'tired' || mood === 'gruff') {
      j(86, 74, 16, 3, skSh);
      j(114, 74, 16, 3, skSh);
      j(87, 86, 14, 2, '#b08468');
      j(115, 86, 14, 2, '#b08468');
    }
  }

  // Nef
  j(105, 84, 6, 10, skSh);
  j(104, 92, 8, 3, out);

  // Svipbrigði eftir raunverulegri leikjastöðu
  if (mood === 'anxious' || mood === 'gruff' || mood === 'stress') {
    j(84, 67, 18, 4, out); j(114, 67, 18, 4, out);
    j(98, 69, 6, 3, out);  j(112, 69, 6, 3, out);
    j(96, 104, 24, 4, out);
    j(94, 107, 4, 4, out); j(118, 107, 4, 4, out);
    if (mood === 'anxious' || mood === 'stress') {
      j(134, 60, 5, 9, '#7dd3fc');
      j(135, 62, 2, 4, '#e0f2fe');
    }
  } else if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    j(84, 65, 18, 4, out); j(114, 65, 18, 4, out);
    j(96, 104, 24, 4, out);
    j(92, 100, 4, 4, out); j(120, 100, 4, 4, out);
    j(100, 104, 16, 3, '#fffdf8');
  } else if (mood === 'thinking') {
    j(84, 68, 18, 4, out); j(114, 64, 18, 4, out);
    j(98, 104, 20, 4, out);
  } else {
    // tired / neutral
    j(84, 68, 18, 4, out); j(114, 68, 18, 4, out);
    j(98, 104, 20, 4, out);
    j(95, 106, 3, 2, out); j(118, 106, 3, 2, out);
  }
}

// Jónas við vinnuborðið á spilaborðinu — 100% HREINN 1:1 (128×128) PIXLASKALI (engin kramin augabrún!)
function drawJonasWorkshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false) {
  if (JONAS_SHEET && JONAS_SHEET.complete && JONAS_SHEET.naturalWidth) {
    // Heiltölustærð 128×128 (1:1 við Aseprite!) — aldrei brotin tala!
    const sz = 128;
    const ox = Math.round(W - sz - Math.max(4, Math.round(W * 0.03)));
    const oy = Math.round(benchY - sz + 22);
    drawJonasSheet(c, mood, blink, ox, oy, sz, sz, false);
    return;
  }
  const sc = benchY < 50 ? 0.68 : benchY < 75 ? 0.85 : 1.05;
  const ox = Math.round(W - 64 * sc - 8);
  const oy = Math.round(benchY - 56 * sc);
  const p = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(ox + x * sc), Math.round(oy + y * sc), Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)));
  };
  const out = '#141210', sk = '#f0c6a2', sh = '#cf9e7b', hd = '#de6d43', hsh = '#b04a27';

  p(10, 40, 48, 36, out);
  p(12, 42, 44, 34, hd);
  p(12, 46, 6, 30, hsh);
  p(50, 46, 6, 30, hsh);
  p(22, 40, 24, 28, out);
  p(24, 42, 20, 26, '#262b38');
  p(27, 32, 14, 10, out);
  p(29, 32, 10, 9, sh);
  p(19, 10, 30, 25, out);
  p(21, 12, 26, 21, sk);
  p(21, 29, 26, 4, sh);
  p(18, 4, 32, 12, out);
  p(20, 6, 28, 9, '#5a3a1e');
  p(22, 7, 24, 3, '#754e2b');

  if (blink) {
    p(25, 22, 6, 2, out);
    p(37, 22, 6, 2, out);
  } else {
    p(25, 20, 6, 4, '#f8fafc');
    p(37, 20, 6, 4, '#f8fafc');
    p(27, 21, 3, 3, out);
    p(39, 21, 3, 3, out);
  }

  if (mood === 'interested' || mood === 'happy') {
    p(24, 17, 7, 2, out); p(37, 17, 7, 2, out);
    p(29, 30, 10, 2, out); p(27, 28, 2, 2, out); p(39, 28, 2, 2, out);
    p(12, 8, 3, 3, '#ecc26c'); p(54, 12, 3, 3, '#ecc26c');
  } else if (mood === 'anxious' || mood === 'fail') {
    p(24, 17, 7, 2, out); p(37, 17, 7, 2, out);
    p(29, 29, 10, 3, '#7f1d1d');
    p(45, 14, 3, 5, '#7dd3fc'); p(16, 14, 3, 5, '#7dd3fc');
  } else if (mood === 'tired' || mood === 'gruff') {
    p(24, 18, 7, 2, out); p(37, 18, 7, 2, out);
    p(30, 30, 8, 2, out);
    p(45, 15, 3, 5, '#7dd3fc');
  } else {
    p(24, 18, 7, 2, out); p(37, 18, 7, 2, out);
    p(29, 30, 10, 2, out);
  }
}

// ============================================================================
// 5. CLIENT MODULE: JÓNAS (Isolated — future clients/jonas.js)
//    Everything unique to Jónas: bio, true OCEAN/RIASEC, unique Kjarnaiðjuspil,
//    interview Qs, follow-up clue Qs, threats, memos, and 7-day story scenes!
// ============================================================================
const CLIENT_JONAS = {
  id: 'jonas',
  name: 'Jónas',
  inflections: { nom: 'Jónas', acc: 'Jónas', dat: 'Jónasi', gen: 'Jónasar' },
  age: 34,
  job: 'Rafvirki',
  maxDays: 7,
  maxRelapses: 3,
  copmInit: 2.5,
  drawPortrait: drawJonas,
  drawSecondaryPortrait: drawGylfi,
  visuals: {
    vnRoom: 'clinic',
    copmRoom: 'sunset',
    officeRoom: 'ot_office',
    drawVnCharacter: drawJonasVn,
    drawWorkshopChar: drawJonasWorkshop
  },
  followUpDayMap: { 1: 'day1_pride', 2: 'day2_gylfi', 3: 'day3_bench', 4: 'day4_radio', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' },
  getFollowUpDayMap: (S) => (S && S.coreProjectUnlocked)
    ? { 1: 'day1_pride', 2: 'day2_gylfi', 3: 'day3_bench', 4: 'day4_radio', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' }
    : { 1: 'day1_pride', 2: 'day2_gylfi', 3: 'day3_bench', 4: 'day4_help', 5: 'day5_steady', 6: 'day5_call_back', 7: 'day7_grad' },
  phoneDays: [2, 5],
  getPhoneDays: (S) => (S && S.coreProjectUnlocked) ? [2, 5] : [2, 6],
  resolveDailyChallenge: (dayNum, S, list) => {
    if (!S || S.coreProjectUnlocked) return null;
    if (dayNum === 5) {
      const d6 = list.find(c => c.id === 'j_d6' || c.day === 6);
      return d6 ? { ...d6, day: 5, hp: 490 } : null;
    }
    if (dayNum === 6) {
      const d5 = list.find(c => c.id === 'j_d5' || c.day === 5);
      return d5 ? { ...d5, day: 6, hp: 540 } : null;
    }
    return null;
  },
  openingGreeting: (playerName) => `„Sæll ${playerName}… Ég hef alltaf verið vanur að vinna á fullu og gera hlutina sjálfur, en eftir fallið úr stiganum er allt einhvern veginn þungt. Yfirmaðurinn þinn sagði að þú hefðir bara sjö daga fyrir mig…“`,
  crisisSavedLine: (playerName) => `„…Allt í lagi ${playerName}. Ég hengi úlpuna upp aftur. Einn séns enn — en ef öxlin springur í fjórða skiptið þá fer ég og kem ekki aftur.“`,
  dropoutQuote: (playerName) => `„Heyrðu ${playerName}… ég held þetta sé bara búið hjá mér. Mér líður eins og ég sé bara byrði og ekkert gangi upp.“`,
  epilogue: (S) => S.coreProjectDone
    ? 'Jónas vinnur nú 75% við raflagnateikningar og létta borðvinnu hjá Gylfa — án nokkurs bakslags. Verkfærin hans eru öll í axlarhæð og gamla viðarútvarpið hans afa malar á hillunni í bílskúrnum alla laugardagsmorgna.'
    : S.coreProjectUnlocked
    ? 'Jónas er kominn af stað hjá Gylfa í 50% teikningum og borðvinnu, virðir mörk axlarinnar og heldur fastri morgunrútínu. Heima við vinnuborðið er hann langt kominn með að klára gamla útvarpið hans afa.'
    : 'Jónas er kominn af stað hjá Gylfa í 50% teikningum og borðvinnu, heldur fastri morgunrútínu og kann loksins að stoppa áður en öxlin gefur sig — hann hefur ekki sprungið einu sinni frá útskrift.',
  endBossMemo: (S, res) => {
    if (res === 'graduated') {
      return S.coreProjectDone
        ? `📩 YFIRMAÐUR: „Tölurnar komu frábærlega út, ${S.playerName}. Ég skil reyndar enn ekki hvað þetta gamla útvarp hafði með endurhæfingu að gera — en næsti skjólstæðingur er þegar mættur á biðstofuna.“`
        : `📩 YFIRMAÐUR: „Góðar tölur hjá Jónasi, ${S.playerName} — útskrifaður á réttum tíma. Næsta tilvísun er þegar komin í innhólfið þitt.“`;
    }
    if (res === 'dropout') {
      return `📩 YFIRMAÐUR: „Jónas færður af listanum án útskriftar (${S.day}. dagur). Biðlistinn bíður ekki, ${S.playerName} — næsta tilvísun er tilbúin.“`;
    }
    return `📩 YFIRMAÐUR: „Sjö dagar eru liðnir hjá Jónasi, ${S.playerName}. Kerfið leyfir ekki framlengingu — mál fært af listanum óútskrifað.“`;
  },
  // Hidden personal Core Project ("Kjarnaverkefni" — Brian Little, Personal Projects Analysis, bók bls. 39!)
  // Unlocked by choosing the 'best' reply to a key story question (Day 1 or later days!)
  coreProject: {
    cardId: 'jonas_radio',
    title: 'Gamla útvarpið hans afa',
    maxSteps: 3,
    unlockIntro: 'Þú hlustaðir raunverulega á sögu Jónasar um afa hans. <strong>Gamla útvarpið</strong> bætist í stokkinn sem einstaklingsbundið <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)!<br><br>Það reynir mjög mikið á í upphafi (<strong>+40% álag!</strong>), en ef þú spilar því <strong>3 sinnum í Flæði (50–99%)</strong> verður það öflugasta trompspil stokksins.',
    diag100UnlockIntro: '<em>„Heyrðu… mér líður í alvörunni eins og þú skiljir mig og sjáir hvað skiptir mig máli — ekki bara verkinn í öxlinni. Kannski… kannski þori ég loksins að draga fram gamla útvarpið hans afa og reyna að laga það með þér.“</em><br><br>Þú náðir <strong>100% réttu mati</strong> á MOHOST &amp; Áhugalista — <strong>Gamla útvarpið</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)! Spilaðu því <strong>3 sinnum í Flæði (50–99%)</strong> til að gera það að öflugasta trompspili stokksins.',
    steps: [
      { name:'★ Útvarpið: Opna skel', cost:2, base:26, load:40, roleHint:'work', shortStat:'★26 • 1/3', desc:'Skref 1/3: Þungt fyrsta skref (+40% álag!) — opna bakhliðina og greina bilunina í Flæði!', bubble:'„Loksins opnaði ég bakhliðina — þetta reyndi rosalega á en bilunin er bara í spennugjafanum!“' },
      { name:'★ Útvarpið: Lóða rás', cost:2, base:36, load:36, roleHint:'work', shortStat:'★36 • 2/3', desc:'Skref 2/3: Skipta um íhluti og lóða tengingu (+36% álag) — krefst góðs undirbúnings!', bubble:'„Lóðunin tókst án þess að öxlin spryngi! Ljósið í tíðniskífunni blikkaði til mín.“' },
      { name:'★ Útvarpið: Kveikja!', cost:2, base:46, load:32, roleHint:'work', shortStat:'★46 • 3/3!', desc:'Skref 3/3: Stilla bylgjulengdina og kveikja á gamla útvarpinu hans afa!', bubble:'„ÞAÐ VIRKAR! Heyrirðu þetta?! Gamla útvarpið hans afa spilar loksins aftur!“' },
      { name:'★ Útvarpið (Trompspil!)', cost:1, base:52, load:8, draw:1, comboBonus:0.3, roleHint:'work', shortStat:'★52 • TROMP!', desc:'Bónussaga kláruð! Öflugasta trompspil stokksins: ★52, aðeins +8% álag, +1 spil & +0.3× á blöndu!', bubble:'„Alltaf jafn notalegt að hafa útvarpið hans afa malandi í bakgrunninum.“' }
    ],
    completeTitle: '📻 KJARNAVERKEFNI LOKIÐ: GAMLA ÚTVARPIÐ!',
    completeStory: 'Jónas stillir skífuna hægt — fyrst heyrist suð, svo tær tónlist úr gamla hátalaranum. Hann starir á útvarpið í þögn, brosir breitt og lítur upp á þig:<br><br><em>„Afi sagði alltaf að maður þyrfti ekki að vera sterkastur í heimi til að laga hluti — bara þolinmóður. Takk fyrir að leyfa mér að sanna fyrir sjálfum mér að ég get þetta enn.“</em><br><br><strong>🏆 Bónus:</strong> Útvarpið verður <strong>trompspil</strong> (★52, +8% álag, +1 spil &amp; +0.3×) • +12% Traust • +10 Hvatning • +1,5 COPM Ánægja!'
  },
  // Persónubundin COPM-markmið Jónasar (1 spil í senn; Stig 1 enginn blöndubónus → Stig 2/3 stærri bónus → Stig 3 triggerar endurmat!)
  copmDecline: {
    balanced: '„Mér finnst þetta enn of stórt skref fyrir mig eins og staðan er núna — eigum við ekki að byrja varlegar?“',
    ambitious: '„Nei, ég treysti mér alls ekki í svona metnaðarfullt stökk ennþá — við þurfum meira traust og öryggi áður en ég fer svona hratt. Veljum frekar minna skref.“'
  },
  copmPool: [
    {
      id: 'cg_repairs', firstGoal: true, area: 'Framleiðni', art: 'tools', domain: 'proc', tag: '🔧 Viðgerðir', fit: 'great', importance: 9, initP: 3, initS: 2,
      title: 'Heimilisviðgerðir',
      clientIntro: '„Það sem situr mest í mér er að geta ekki einu sinni sinnt venjulegum heimilisviðgerðum lengur — skipt um rofa, fest hillu eða lagað hluti sem bila heima. Það skiptir mig öllu að ná tökum á því aftur.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – litlar prófanir',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – reglulegar lagfæringar',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – stærri verk og festingar',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Já… að byrja á litlum smáviðgerðum án pressu hljómar skynsamlega. Ég treysti mér alveg í það.“',
        balanced: '„Góð áætlun — stuttar og skýrar viðgerðarlotur eru nákvæmlega á þeim hraða sem ég þarf núna.“',
        ambitious: '„Ókei — ég treysti þér í þetta! Látum slag standa og tökum alvöru heimilisviðgerðir föstum tökum.“'
      },
      stages: [
        { name:'Heimilisviðgerð', base:18, load:12, solo:true, shortStat:'★18 • Stig I', desc:'COPM-markmið (Stig I): Fyrstu skrefin í heimilisviðgerðum — fellur mjúklega inn í blöndur.', roleHint:'prep' },
        { name:'Heimilisviðgerð +', base:24, load:8, solo:true, draw:1, shortStat:'★24 • +1 & blanda', desc:'COPM-markmið (Stig II): Öruggari handtök í viðgerðum — dregur +1 spil og styrkir alla blönduna!', roleHint:'prep' },
        { name:'Húsbóndahöndin', base:32, load:4, solo:true, draw:1, shortStat:'★32 • Stór blanda!', desc:'COPM-markmið (Stig III): Full tök á heimilisviðgerðum — öflugur blöndubónus & lágt álag!', roleHint:'prep' }
      ]
    },
    {
      id: 'cg_bench', area: 'Framleiðni', art: 'tidy', domain: 'env', tag: '🔧 Vinnuborð', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Skipuleggja vinnuborðið í axlarhæð',
      clientIntro: '„Ég verð pirraður í hvert skipti sem ég fer inn í skúr og næ ekki í verkfærin án þess að öxlin stingi. Mig langar að koma vinnuborðinu í almennilegt horf svo það vinni með mér.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – eitt horn í einu',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – helstu verkfæri í axlarhæð',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – allt vinnuborðið í gegn',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Tökum bara eitt horn á borðinu í einu — það er alveg viðráðanlegt.“',
        balanced: '„Flott — færum helstu verkfærin niður í axlarhæð í skýrum skrefum.“',
        ambitious: '„Já! Tökum allt vinnuborðið í gegn svo það verði eins og nýtt!“'
      },
      stages: [
        { name:'Verkfæraborð', base:18, load:12, shortStat:'★18 • Stig I', desc:'COPM-markmið (Stig I): Koma helstu verkfærum á réttan stað — styður blöndur.', roleHint:'prep' },
        { name:'Verkfæraborð +', base:24, load:8, draw:1, shortStat:'★24 • +1 & blanda', desc:'COPM-markmið (Stig II): Betra skipulag við borðið — dregur +1 spil og eflir blönduna!', roleHint:'prep' },
        { name:'Meistaraborð', base:32, load:4, draw:1, shortStat:'★32 • Stór blanda!', desc:'COPM-markmið (Stig III): Borðið vinnur 100% með þér — öflugur blöndubónus & lágt álag!', roleHint:'prep' }
      ]
    },
    {
      id: 'cg_morning', area: 'Sjálfsumönnun', art: 'pacing', domain: 'pat', tag: '🔄 Rútína', fit: 'great', importance: 8, initP: 3, initS: 3,
      title: 'Morgunrútína án verkja',
      clientIntro: '„Ef morgunninn byrjar í rugli og verkjum fer allur dagurinn í vaskinn. Mig langar bara að komast í fasta, rólega morgunrútínu og geta klætt mig og byrjað daginn almennilega.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – eitt lítið morgunskref',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – skýr morguntaktur',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst morgunrútína alla vikuna',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Gott að byrja smátt — bara eitt lítið atriði í röð á morgnana.“',
        balanced: '„Já, takk — skýr morguntaktur á mínum hraða myndi breyta miklu fyrir allan daginn.“',
        ambitious: '„Ég er til — festum alvöru morgunrútínu strax og látum hana halda alla vikuna!“'
      },
      stages: [
        { name:'Morguntaktur', base:15, load:-10, solo:true, shortStat:'★15 • -10% álag', desc:'COPM-markmið (Stig I): Fyrstu skrefin í morgunrútínu — róar álag og styður blöndur.', roleHint:'calm' },
        { name:'Morguntaktur +', base:20, load:-16, solo:true, draw:1, shortStat:'★20 • -16% & blanda', desc:'COPM-markmið (Stig II): Morgunvenjan komin á skrið — kælir vel, dregur +1 spil og styrkir blöndu!', roleHint:'calm' },
        { name:'Góður morgunn', base:26, load:-22, solo:true, draw:1, shortStat:'★26 • -22% & blanda!', desc:'COPM-markmið (Stig III): Sjálfvirk, nærandi morgunvenja með öflugum blöndubónus!', roleHint:'calm' }
      ]
    },
    {
      id: 'cg_cook', area: 'Sjálfsumönnun', art: 'cook', domain: 'mot', tag: '💪 Eldamennska', fit: 'ok', importance: 7, initP: 3, initS: 3,
      title: 'Elda einfaldan kvöldmat án verkja',
      clientIntro: '„Ég er orðinn þreyttur á tilbúnum mat. Mig langar bara að geta eldað venjulegan, góðan kvöldmat heima án þess að pottarnir rífi í öxlina.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – ofureinfaldir réttir',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – létt eldamennska með pásum',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – reglulegur kvöldmatur heima',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Byrjum bara á ofureinföldum réttum án þungra potta — það hljómar vel.“',
        balanced: '„Ókei — einfaldur kvöldmatur með léttum áhöldum og pásum passar mér vel.“',
        ambitious: '„Geggjað — komum mér aftur í eldhúsið fyrir alvöru!“'
      },
      stages: [
        { name:'Létt eldamennska', base:18, load:14, solo:true, shortStat:'★18 • Stig I', desc:'COPM-markmið (Stig I): Einföld eldamennska í ró sem passar vel í blöndur.', roleHint:'work' },
        { name:'Kvöldmatur +', base:24, load:10, solo:true, draw:1, shortStat:'★24 • +1 & blanda', desc:'COPM-markmið (Stig II): Öruggari handtök í eldhúsinu — dregur +1 spil og eflir blöndu!', roleHint:'work' },
        { name:'Meistarakokkur', base:32, load:6, solo:true, draw:1, shortStat:'★32 • Stór blanda!', desc:'COPM-markmið (Stig III): Verkjalaus eldamennska með öflugum blöndubónus!', roleHint:'work' }
      ]
    },
    {
      id: 'cg_walk', area: 'Tómstundir', art: 'walk', domain: 'vol', tag: '🔥 Útivera', fit: 'ok', importance: 7, initP: 3, initS: 3,
      title: 'Kvöldganga einn í ró',
      clientIntro: '„Mér finnst ég vera orðinn innilokaður heima. Það hreinsar hausinn ótrúlega mikið að komast bara einn út í ferskt loft á kvöldin á mínum eigin hraða.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – stuttur 5 mín. hringur',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – regluleg kvöldganga í ró',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst dagleg útivera',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Fimm mínútna stuttur hringur einn úti í loftinu — það get ég alveg gert.“',
        balanced: '„Já, regluleg kvöldganga í rólegheitum hljómar akkúrat eins og það sem ég þarf.“',
        ambitious: '„Látum það standa — gerum kvöldgönguna að föstum punkti sem hreinsar hausinn almennilega!“'
      },
      stages: [
        { name:'Kvöldganga', base:15, load:-10, solo:true, shortStat:'★15 • -10% álag', desc:'COPM-markmið (Stig I): Stutt útivera í ró sem kælir álag og fellur vel að blöndum.', roleHint:'calm' },
        { name:'Kvöldganga +', base:20, load:-16, solo:true, draw:1, shortStat:'★20 • -16% & blanda', desc:'COPM-markmið (Stig II): Regluleg kvöldganga — dregur +1 spil og eflir blönduna!', roleHint:'calm' },
        { name:'Ferskur taktur', base:26, load:-22, solo:true, draw:1, shortStat:'★26 • -22% & blanda!', desc:'COPM-markmið (Stig III): Nærandi dagleg útivera með öflugum blöndubónus!', roleHint:'calm' }
      ]
    },
    {
      id: 'cg_boundaries', area: 'Tómstundir', art: 'coffee', domain: 'comm', tag: '💬 Samskipti', fit: 'ok', importance: 7, initP: 3, initS: 3,
      title: 'Halda sambandi og setja skýr mörk (1 á 1)',
      clientIntro: '„Ég vil alls ekki stóra hópa, en eftir slysið hef ég verið að hunsa símtöl og draga mig í skel gagnvart fólkinu mínu og vinnunni. Mig langar að geta átt stutt spjall einn á einn og sagt hreint út hvar mörkin mín liggja.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – stutt skilaboð eða 5 mín. símtal',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – svara símtölum á mínum forsendum',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – kaffibolli 1 á 1 & skýr mörk',
          sub: 'Krefjandi markmið — þarf gott Traust til samþykkis, en skilar öflugasta blöndubónusnum á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Stutt skilaboð eða fimm mínútna símtal án pressu — já, ég get alveg byrjað þar.“',
        balanced: '„Flott — að svara og segja skýrt frá mörkum mínum mun létta ótrúlega á mér.“',
        ambitious: '„Ég er til — tökum þetta föstum tökum og hittum góðan vin í ró einn á einn!“'
      },
      stages: [
        { name:'Skýr mörk', base:17, load:10, solo:true, shortStat:'★17 • Stig I', desc:'COPM-markmið (Stig I): Fyrstu skrefin í skýrum samskiptum 1 á 1 — fellur mjúklega inn í blöndur.', roleHint:'prep' },
        { name:'Skýr mörk +', base:23, load:6, solo:true, draw:1, shortStat:'★23 • +1 & blanda', desc:'COPM-markmið (Stig II): Öruggari í samskiptum og mörkum — dregur +1 spil og styrkir blöndu!', roleHint:'prep' },
        { name:'Beint í mark', base:30, load:2, solo:true, draw:1, shortStat:'★30 • Stór blanda!', desc:'COPM-markmið (Stig III): Fullt öryggi í mörkum & samskiptum — öflugur blöndubónus & lágt álag!', roleHint:'prep' }
      ]
    }
  ],
  // 6 MOHOST svið (FAIR: R < 32, I 32–47, A 48–64, F >= 65) + MOHO Áhugalisti (2 af 5) + MOHO prófíll (4 stoðir)
  mohostInit: { vol: 34, pat: 34, comm: 36, proc: 50, mot: 22, env: 24 },
  trueMohost: { vol: 'I', pat: 'I', comm: 'I', proc: 'A', mot: 'R', env: 'R' },
  trueInterests: ['manual', 'adl'],
  trueSocialPref: 'solo',
  mohoProfile: {
    initCausation: 'low',
    value: {
      code: 'GILDI: SJÁLFSTÆÐI',
      short: 'Sjálfstæði & gagnsemi',
      full: 'Að vera sjálfbjarga, standa við sitt og geta hjálpað öðrum.',
      rule: 'Gildisspil: +5 & +1% Traust',
      matchGroups: ['copm', 'core'],
      matchInterests: ['adl']
    },
    role: {
      code: 'HLUTVERK: RAFVIRKI',
      short: 'Rafvirki / lagar hlutina',
      full: 'Innra hlutverk sem fagmaður sem skilur tæki, greinir bilanir og lagar hluti.',
      rule: 'Hlutverksspil: +5',
      matchDomains: ['proc'],
      matchInterests: ['manual']
    },
    envPhysical: 'Óreiða á vinnuborði og verkfæri of hátt uppi (hreyfiverkur yfir axlarhæð).',
    envSocial: 'Hleður best í ró og einveru; mikið áreiti í fjölmenni og pressa frá vinnuveitanda.'
  },
  starterCurses: ['curse_clutter', 'curse_clutter'],
  // Client-specific Coping Tools (Bjargráð) — hvert með CMOP-E linsu ('person' | 'env' | 'occ') & activeDays!
  copingTools: [
    { id:'tool_desk', icon:'🛠️', art:'tidy', name:'Stillanlegt vinnuborð', cmopLens:'env', starter:true, effect:'zeroLoad', loadDelta:0, activeDays:[1, 3, 4, 7],
      desc:'🏠 Umhverfi • Borðið í axlarhæð: næsta blanda kostar 0% álag (1× á dag)!',
      quote:'„Miklu betra þegar borðið er í réttri hæð — þá þarf ég ekki að toga upp öxlina í þessari lotu.“' },
    { id:'tool_pacing', icon:'⏱️', art:'pacing', name:'10 mín. verkferlalotur', cmopLens:'occ', effect:'doubleDmg', loadDelta:-8, activeDays:[3, 4, 6, 7],
      desc:'🛠️ Iðja • Skiptir verki í skýrar 10 mín. lotur: 1,5× kraftur á næstu blöndu & -8% álag!',
      quote:'„Að skipta verkinu niður í 10 mínútna lotur gerir allt viðráðanlegt — ég held fókusnum.“' },
    { id:'tool_headphones', icon:'🎧', art:'headphones', name:'Hljóðeinangrandi heyrnartól', cmopLens:'env', effect:'muteRule', loadDelta:-15, activeDays:[2, 3, 5],
      desc:'🏠 Umhverfi • Loka úti hávaða: þaggar reglu dagsins & -15% álag (allan daginn á 🏠 degi)!',
      quote:'„Ahh… miklu betra. Bara þögn í fimm mínútur og ég næ tökum á mér aftur.“' },
    { id:'tool_icepack', icon:'🧊', art:'stretch', name:'Kælipoki á hægri öxl', cmopLens:'person', effect:'cool', loadDelta:-25, activeDays:[4, 5, 7],
      desc:'🧠 Manneskja • Líkamleg losun við borðið: -25% álag (þaggar reglu á 🧠 degi)!',
      quote:'„Þessi kæling slær strax á stinginn í öxlinni.“' },
    { id:'tool_priority', icon:'📋', art:'checklist', name:'Skrifleg forgangsröðun', cmopLens:'occ', effect:'extraPlay', loadDelta:-8, activeDays:[5, 6, 7],
      desc:'🛠️ Iðja • Skrifar niður 3 forgangsatriði fyrir vaktina: +1 auka lota í dag & -8% álag (þaggar reglu á 🛠️ degi)!',
      quote:'„Að festa bara þrjú forgangsatriði á blað tekur pressuna af — allt í einu er nógur tími í daginn.“' },
    { id:'tool_coldair', icon:'🚶', art:'walk', name:'Fara út í kalt loft', cmopLens:'person', effect:'redraw', loadDelta:-20, activeDays:[2, 5, 6, 7],
      desc:'🧠 Manneskja • 5 mín. í fersku lofti: ný spil á hendi OG -20% álag (1× á dag)!',
      quote:'„Þurfti einmitt að labba aðeins út — hausinn hreinsast strax í kuldanum.“' }
  ],
  // 4-skrefa Morgunpóstar (D2–D6) — 1 einstakur morgunpóstur á hvern dag (3 svör: wrong / closed / open!)
  // Aðeins 4 'open' svör í röð opna varanlegt 1×-á-dag Bjargráð!
  toolUnlockTalks: [
    {
      toolId: 'tool_headphones',
      forDays: [2],
      forChallengeId: 'j_d2',
      topic: 'Barnaafmælið & hávaðinn í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… ég vildi bara senda þér stuttan póst áður en dagurinn byrjar. Í dag er þetta barnaafmæli í fjölskyldunni og ég finn kvíðann strax. Fullt hús, krakkar hlaupandi og læti allan tímann.“',
          opts: [
            { kind:'wrong', label:'„Hringdu bara og segðust vera veikur — það er engin ástæða til að fara í þetta afmæli.“', resp:'„Ég get ekki bara skrópað í afmæli bróðursonar míns eins og einhver einbúi. Gleymdu því að ég hafi skrifað.“' },
            { kind:'closed', label:'„Það er mjög eðlilegt að kvíða fyrir miklum hávaða þegar maður er þreyttur — þú kemst alveg í gegnum þetta.“', resp:'„Já… takk fyrir svarið. Ég reyni bara að sjá hvernig þetta fer í dag.“' },
            { kind:'open', label:'„Hvað er það nákvæmlega sem gerist hjá þér þegar hávaðinn og margmennið byrjar að hlaðast upp?“', resp:'„Það er ekki einn stór hvellur — heldur þessi stöðugi kliður úr öllum áttum. Ég missi þráðinn í samtölum og þá spennist upp öll hægri öxlin.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Þegar þessi kliður stendur yfir í korter þá finnst mér eins og hausinn sé að sjóða yfir og ég verð pirraður við alla í kringum mig.“',
          opts: [
            { kind:'wrong', label:'„Þú þarft bara að venja þig á hávaðann aftur — settu þig mitt í hópinn og reyndu að spjalla við sem flesta.“', resp:'„Að kasta mér beint í mesta hávaðann?! Þú ert greinilega ekkert að fatta hvernig þetta virkar hjá mér.“' },
            { kind:'closed', label:'„Já, stanslaust áreiti tæmir orkuna ótrúlega hratt þegar öxlin er líka aum.“', resp:'„Nákvæmlega. Takk fyrir svarið — ég reyni bara mitt besta í dag.“' },
            { kind:'open', label:'„Tekurðu eftir einhverju merki rétt áður en spennan nær hámarki — og hvað stoppar þig venjulega í að taka þér hlé?“', resp:'„Ég finn fyrst suð í eyrunum og þyngsli í hálsinum. En mér finnst svo dónalegt að labba bara út úr stofunni eins og ég vilji ekki vera þarna.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég gæti bara skrúfað niður kliðinn í nokkrar mínútur án þess að þurfa að yfirgefa allt og alla, þá myndi ég endast helmingi lengur.“',
          opts: [
            { kind:'wrong', label:'„Biðjum bara alla í afmælinu um að hafa algjöra þögn á meðan þú ert þarna.“', resp:'„Já, einmitt — biðja tíu sex ára krakka um þögn í afmæli. Mjög raunhæft.“' },
            { kind:'closed', label:'„Það er frábært að þú finnir þessi viðvörunarmerki sjálfur — það er hálfur sigurinn.“', resp:'„Takk fyrir það. Ég reyni bara að passa mig í dag.“' },
            { kind:'open', label:'„Hvar í húsinu verður kliðurinn mestur, og hvað þyrfti að breytast í umhverfinu svo þú gætir haldið áfram að vera með fjölskyldunni?“', resp:'„Mestur er kliðurinn við borðið í stofunni — ef ég bara næði að dempa versta hávaðann í eyrunum í smá stund gæti ég alveg setið kyrr og verið með.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Ég hef bara alltaf bitið á jaxlinn og þraukað þangað til ég spring. Hvað myndi í raun virka án þess að vekja of mikla athygli?“',
          opts: [
            { kind:'wrong', label:'„Settu bara tónlist í botn í hátalara svo þú heyrir ekki í krökkunum.“', resp:'„Það myndi bara bæta við enn meiri hávaða. Nei takk.“' },
            { kind:'closed', label:'„Prófaðu bara að sitja nálægt dyrunum og anda rólega.“', resp:'„Já, ég reyni það líklega. Takk fyrir morgunpóstinn.“' },
            { kind:'open', label:'„Hefurðu prófað hljóðeinangrandi heyrnartól eða eyrnatappa til að minnka kliðinn þegar áreitið hækkar?“', resp:'„…Heyrnartól eða eyrnatappa! Af hverju datt mér það aldrei í hug? Ég er með góð heyrnartól heima úr vinnunni — ég tek þau með mér núna!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_pacing',
      forDays: [3],
      forChallengeId: 'j_d3',
      topic: 'Eftirmálar símtals Gylfa & óreiðan í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn — eftir símtalið frá Gylfa í gærkvöldi líður mér eins og ég verði að sanna mig strax. Bara að horfa á óreiðuna og allt dótið sem bíður mín við borðið í morgun lætur mig frjósa.“',
          opts: [
            { kind:'wrong', label:'„Hentu bara öllu af borðinu í ruslapoka núna strax svo það sé horfið.“', resp:'„Henda verkfærunum mínum?! Nei takk, við ræðum þetta ekki meir.“' },
            { kind:'closed', label:'„Óreiða er alltaf þreytandi — þú mjakar þessu smátt og smátt í dag.“', resp:'„Já, ætli það ekki. Ég sé bara til hvernig gengur í dag.“' },
            { kind:'open', label:'„Hvað fer í gegnum hugann hjá þér á því augnabliki sem þú horfir á allan bunkann við borðið?“', resp:'„Mér finnst ég verða að klára ALLT í einni lotu — annars sé ekkert gagn í að byrja. Svo keyri ég of hart og öxlin gefur sig.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ég missi alveg tímaskynið þegar ég byrja á verki og fatta ekki fyrr en of seint að ég er búinn að standa of lengi.“',
          opts: [
            { kind:'wrong', label:'„Þá ættirðu bara að hætta að spá í skipulagi og gera eitthvað allt annað.“', resp:'„Að sleppa öllu skipulagi gerir mig bara enn stressaðri. Nei takk.“' },
            { kind:'closed', label:'„Það er algengt að gleyma sér í vinnu — reyndu bara að muna eftir pásum.“', resp:'„Já, ég skal reyna að muna það. Sjáumst á morgun.“' },
            { kind:'open', label:'„Hversu langan tíma nærðu venjulega að vinna vel við borðið áður en öxlin byrjar að senda fyrstu viðvörunina?“', resp:'„Svona tíu mínútur… ef ég næ tíu góðum mínútum og stoppa þá er öxlin alveg fín. En um leið og ég reyni að teygja það í hálftíma fer allt í skrúfuna.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Vandamálið er bara að mér líður eins og ég sé latur ef ég stoppa eftir tíu mínútur — jafnvel þótt ég viti að það borgar sig.“',
          opts: [
            { kind:'wrong', label:'„Ég skal bara búa til strangt tímataflublað fyrir þig og skipa þér hvenær þú mátt vinna.“', resp:'„Ég er ekki barn sem þarf yfirsetu. Látum þetta bara eiga sig.“' },
            { kind:'closed', label:'„Þú ert alls ekki latur — tíu mínútur eru mjög góður árangur!“', resp:'„Takk fyrir að segja það. Ég reyni mitt besta á morgun.“' },
            { kind:'open', label:'„Hvernig skiptir þú venjulega flóknum raflagnaverkum niður í vinnunni svo ekkert fari yfir strikið?“', resp:'„Í rafmagnsvinnu vinnur maður í skýrum, mældum áföngum — maður stoppar reglulega til að mæla og meta stöðuna í stað þess að keyra blint áfram.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Mér finnst góð pæling að gera þetta að alvöru verkferli — hvernig myndum við stilla því upp í dag?“',
          opts: [
            { kind:'wrong', label:'„Biddu Gylfa um að hringja í þig á klukkutíma fresti til að fylgjast með.“', resp:'„Guð nei — það myndi bara gera mig brjálaðan úr stressi!“' },
            { kind:'closed', label:'„Þú ert kominn með mjög góða tilfinningu fyrir þínum mörkum — gangi þér vel í dag.“', resp:'„Takk fyrir svarið — ég læt vaða.“' },
            { kind:'open', label:'„Hefurðu prófað að setja skeiðklukku á fastar 10 mínútna verkferlalotur — eitt lítið skref í lotu og svo skyldupása?“', resp:'„10 mínútna verkferlalotur með skeiðklukku! Það talar mitt tungumál — skýr rammi, enginn flumbrugangur. Ég prófa þetta strax í dag!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_icepack',
      forDays: [4],
      forChallengeId: 'j_d4',
      topic: 'Slæmur verkjadagur í öxlinni í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… ég vaknaði alveg stífur í morgun og finn strax á veðrinu að dagurinn í dag verður slæmur verkjadagur í hægri öxlinni.“',
          opts: [
            { kind:'wrong', label:'„Stundum verður maður bara að harka verkinn af sér til að koma liðnum í gang.“', resp:'„Það var nákvæmlega þannig sem ég endaði í bakslagi! Gleymdu þessu.“' },
            { kind:'closed', label:'„Æ, leiðinlegt að heyra — taktu bara verkjatöflu núna og vonum það besta.“', resp:'„Já… ætli ég geri það ekki bara. Takk samt.“' },
            { kind:'open', label:'„Hvernig byrjar verkurinn venjulega að láta á sér kræla þegar þú reynir að vinna á svona stífum dögum?“', resp:'„Fyrst kemur skarpur stingur efst í öxlina og svo hitnar hún öll upp og fer að slá ef ég held áfram.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Um leið og hitinn og stingurinn byrja þá spenni ég upp allan hálsinn líka, og þá er dagurinn eiginlega búinn.“',
          opts: [
            { kind:'wrong', label:'„Þá ættirðu bara að liggja alveg kyrr í sófanum allan morgundaginn.“', resp:'„Ef ég ligg bara kyrr allan daginn verð ég bæði stífari og alveg kolvitlaus í hausnum.“' },
            { kind:'closed', label:'„Þessi spennuhringur í hálsi og öxl er mjög óþægilegur — gott að þú þekkir hann.“', resp:'„Já, ég þekki hann allt of vel. Við sjáum hvernig morgundagurinn verður.“' },
            { kind:'open', label:'„Hvað gerirðu venjulega á sekúndunni sem þú finnur þennan hita og sting byrja við borðið?“', resp:'„Satt best að segja… ekki neitt. Ég reyni bara að klára skrúfuna og þykist ekki finna fyrir því af því ég nenni ekki að labba frá borðinu.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég gæti slegið fljótt á hitann og stinginn beint við vinnuborðið á þremur mínútum myndi ég ekki þurfa að hætta við allt.“',
          opts: [
            { kind:'wrong', label:'„Prófaðu bara að lyfta þungu lóði til að teygja vel á liðnum þegar hann stingur.“', resp:'„Þungt lóð ofan á bólginn sinaskeiðaverk?! Nei takk!“' },
            { kind:'closed', label:'„Stuttar pásur við borðið eru alltaf skynsamlegar þegar öxlin mótmælir.“', resp:'„Já, ég reyni að muna eftir því. Sjáumst á morgun.“' },
            { kind:'open', label:'„Hefurðu tekið eftir hvort eitthvað beint á svæðið — hiti, kuldi eða létt stuðningur — slær fljótast á þennan sting hjá þér?“', resp:'„Kuldinn hefur reyndar alltaf slegið best á bólguna, ég gleymi bara alltaf að sækja neitt í frystinn fyrr en allt er orðið of seint.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Það er bara þetta að hafa lausnina við höndina áður en öxlin læsist alveg. Hvernig myndum við græja það?“',
          opts: [
            { kind:'wrong', label:'„Fylltu bara vaskinn af ísvatni og dýfðu hendinni í tíu mínútur á klukkutíma fresti.“', resp:'„Það er svolítið yfirgengilegt við rafmagnsborðið… nei takk.“' },
            { kind:'closed', label:'„Gott að vita að kuldi virkar vel — þú getur prófað það einhvern tímann.“', resp:'„Já, ég man það næst. Góða nótt.“' },
            { kind:'open', label:'„Hefurðu prófað að hafa tilbúinn kælipoka í kælitösku beint við vinnuborðið til að kæla öxlina í 3 mínútur um leið og stingurinn kemur?“', resp:'„Kælipoki beint við vinnuborðið! Þá þarf ég ekki einu sinni að yfirgefa verkefnið — ég slæ bara strax á bólguna og held ró minni. Frábær hugmynd!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_priority',
      forDays: [5],
      forChallengeId: 'j_d5',
      topic: 'Pressan frá Gylfa & tímaskortur í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… Gylfi sendi mér aftur skilaboð í gærkvöldi og spurði hvenær ég verði tilbúinn í fulla vakt. Nú situr pressan í mér frá morgni og mér finnst dagurinn bara of stuttur fyrir allt sem ég þarf að sanna.“',
          opts: [
            { kind:'wrong', label:'„Slökktu bara á símanum í heila viku og láttu Gylfa alveg eiga sig.“', resp:'„Ég get ekki bara horfið frá vinnuveitandanum mínum eins og ábyrgðarlaus krakki. Gleymdu þessu.“' },
            { kind:'closed', label:'„Ytri pressa er alltaf erfið — reyndu bara að láta þetta ekki slá þig út af laginu í dag.“', resp:'„Já… auðveldara sagt en gert. Ég sé bara til hvernig dagurinn fer.“' },
            { kind:'open', label:'„Hvað breytist hjá þér við vinnuborðið þegar þessi pressa frá Gylfa situr svona í bakgrunninum?“', resp:'„Ég fer strax að reyna að troða öllu inn í einn dag. Ég hoppa á milli verkefna, missi yfirsýnina og finnst ég alltaf vera að verða of seinn.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Þegar ég hoppa svona á milli þá líður hálfur dagurinn í stressi og samt finnst mér ég ekki hafa náð neinu almennilega í gegn.“',
          opts: [
            { kind:'wrong', label:'„Þá ættirðu bara að sleppa öllum krefjandi verkefnum í dag og gera ekkert.“', resp:'„Ef ég geri ekkert í dag líður mér bara eins og Gylfi hafi haft rétt fyrir sér. Nei takk.“' },
            { kind:'closed', label:'„Já, fjölverkavinna undir streitu tæmir orkuna ótrúlega hratt.“', resp:'„Nákvæmlega. Takk fyrir svarið — ég reyni bara að halda haus í dag.“' },
            { kind:'open', label:'„Þegar þú lentir í erilsömum dögum og þröngum skilafrestum sem rafvirki — hvað hélt þér best á beinu brautinni án þess að týna tímanum?“', resp:'„Á verkstað skrifaði ég alltaf niður þrjú helstu verkin á pappírssnepil áður en ég opnaði verkfæratöskuna. Þá vissi ég nákvæmlega hvað skipti máli og lét hitt bíða.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Það er skrítið… í vinnunni notaði ég þessa aðferð á hverjum einasta degi, en hér heima hef ég látið allt fljóta í hausnum á mér í einni klessu.“',
          opts: [
            { kind:'wrong', label:'„Búðu til ítarlegt Excel-skjal með tuttugu liðum fyrir hverja klukkustund í dag.“', resp:'„Tuttugu liðir í Excel?! Það myndi bara tvöfalda stressið. Nei takk.“' },
            { kind:'closed', label:'„Það er frábært að þú eigir þennan styrkleika úr starfinu þínu!“', resp:'„Takk fyrir það. Ég reyni bara að muna eftir þessu einhvern tímann.“' },
            { kind:'open', label:'„Hvað myndi breytast fyrir þig í dag ef þú færðir þessa sömu reglu inn á borðið áður en pressan tekur yfir?“', resp:'„Ég myndi spara mér allt þetta óþarfa stress og hringsól — það myndi bókstaflega finnast mér eins og ég fengi aukatíma í daginn.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Bara skýr fókus og engin tímasóun í ótta. Hvernig myndum við festa þetta í sessi fyrir vaktina í dag?“',
          opts: [
            { kind:'wrong', label:'„Sendu Gylfa bara dagskrána þína á klukkutíma fresti svo hann sjái að þú sért duglegur.“', resp:'„Guð nei — ég ætla ekki að búa mér til enn meira eftirlit!“' },
            { kind:'closed', label:'„Góð áætlun — gangi þér vel með pressuna í dag.“', resp:'„Takk fyrir spjallið — sjáum hvernig þetta gengur.“' },
            { kind:'open', label:'„Hefurðu prófað að byrja daginn á skriflegri forgangsröðun með aðeins 3 atriðum á blaði — svo þú nýtir orkuna betur og búir til rými fyrir auka lotu yfir daginn?“', resp:'„Skrifleg forgangsröðun — bara þrjú skýr atriði á blaði! Það slær strax á pressuna frá Gylfa og gefur mér rými fyrir auka lotu í dag. Ég skrifa miðann strax!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_coldair',
      forDays: [6],
      forChallengeId: 'j_d6',
      topic: 'Svefnlaus nótt & hugarþoka í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Sæll í morgun… ég svaf varla neitt í nótt og hausinn er farinn að snúast í hringi fyrir daginn í dag — pressan situr í mér og allt er þokukennt.“',
          opts: [
            { kind:'wrong', label:'„Hættu bara að hugsa um morgundaginn og farðu snemma að sofa — þetta er bara í hausnum á þér.“', resp:'„Já, eins og það sé bara einn takki til að slökkva á hausnum. Gleymdu þessu.“' },
            { kind:'closed', label:'„Það er mjög skiljanlegt að þú sért þreyttur undir allri þessari pressu — þetta gengur yfir.“', resp:'„Takk fyrir skilninginn. Vonandi næ ég smá svefni í nótt.“' },
            { kind:'open', label:'„Hvernig lýsir þessi þoka sér hjá þér þegar þú stendur við borðið á svona þreyttum degi?“', resp:'„Það er eins og veggirnir færist nær, ég sé ekki hvaða skref á að koma næst og allt sem ég tek mér fyrir hendur virðist of flókið.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Þegar ég festist í þessari þoku inni í herberginu þá fer ég bara að glápa á borðið og verð enn pirraðri út í sjálfan mig.“',
          opts: [
            { kind:'wrong', label:'„Farðu bara inn í kaffistofuna í stóran hóp til að dreifa huganum.“', resp:'„Í stóran hóp þegar hausinn er í þoku?! Það myndi alveg ganga frá mér.“' },
            { kind:'closed', label:'„Já, það er mjög erfitt að hugsa skýrt þegar þreytan nær yfirhöndinni.“', resp:'„Alveg satt. Við sjáum bara hvernig ég verð á morgun.“' },
            { kind:'open', label:'„Er einhver staður eða skynjun sem nær venjulega fljótast að brjóta þessa innilokunarkennd og hreinsa hausinn hjá þér?“', resp:'„Satt best að segja bara þegar ég stíg út fyrir dyrnar í ferskt, kalt loft einn í smá stund. Það er eins og einhver ýti á endurræsingartakka.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Kuldinn úti virkar alltaf, en í miðjum verkefnum gleymi ég því bara og hangsa inni við borðið þangað til ég gefst upp.“',
          opts: [
            { kind:'wrong', label:'„Bíddu bara með að fara út þangað til vinnudagurinn er alveg búinn svo þú truflir ekki taktinn.“', resp:'„En þá er dagurinn þegar búinn að fara í vaskinn. Nei takk.“' },
            { kind:'closed', label:'„Ferskt loft er alltaf frábært fyrir sál og líkama!“', resp:'„Já, það er það svo sannarlega. Sjáumst á morgun.“' },
            { kind:'open', label:'„Hvenær yfir daginn kemur þessi þoka helst yfir þig, og er stutt fyrir þig að stíga út fyrir dyrnar þar sem þú vinnur?“', resp:'„Mest eftir hádegi þegar ég er búinn að standa lengi við borðið — og útidyrnar eru bókstaflega þrjú skref frá vinnuborðinu.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Já — ekki flótti, heldur bara skýr endurræsing til að ná fókusnum aftur.“',
          opts: [
            { kind:'wrong', label:'„Drekktu frekar þrjá sterka kaffibolla í röð til að keyra þig í gegnum þokuna.“', resp:'„Þrír kaffibollar ofan á kvíða og svefnleysi? Þá fer hjartað á hundrað.“' },
            { kind:'closed', label:'„Það er mjög heilbrigt viðhorf sem þú tekur með þér inn í morgundaginn.“', resp:'„Takk fyrir það — góða nótt.“' },
            { kind:'open', label:'„Hefurðu prófað að nota 5 mínútur einn úti í köldu lofti sem fastan endurræsingarrofa — svo þú fáir alveg fersk augu á verkefnin?“', resp:'„5 mínútur í köldu lofti sem endurræsingarrofi! Þá er þetta hluti af áætluninni — ég stíg út, hreinsa hausinn og byrja á hreinu borði. Takk!“' }
          ]
        }
      ]
    }
  ],
  // CMOP-E Málsvörn (Advocacy — félagslegt & stofnanaumhverfi, í nýja Eflingartímanum!)
  advocacyOpts: [
    { id:'adv_gylfi', unlockDay:2, targetDay:5, targetChallengeId:'j_d5', icon:'📞', title:'Málsvörn við Gylfa (Vinnuveitandi)',
      sub:'Sendir Gylfa faglega stöðuskýrslu um stigbreytta endurkomu (með samþykki Jónasar) — mýkir Pressudag frá Gylfa og hækkar Traust!',
      consentAsk:'„Jónas, má ég senda Gylfa stutta faglega skýrslu um að þú getir byrjað í léttum teikningum án stigaferða — svo hann slaki á pressunni?“',
      acceptResp:'„…Já, gerðu það. Það munar miklu að þú standir með mér gagnvart honum.“ (+6% Traust! Pressudagur frá Gylfa verður mun léttari!)',
      rejectResp:'„Nei takk — ég treysti þér ekki nógu vel ennþá til að hringja í yfirmanninn minn. Við þurfum að tala betur saman fyrst.“ (Krefst hærra Trausts eða betri hlustunar!)',
      minTrust: 48, trustGain: 6, mohoBoost: { comm: 3, env: 3 } },
    { id:'adv_boss', unlockDay:3, targetDay:7, targetChallengeId:'j_d7', icon:'🏥', title:'Málsvörn gagnvart Færibandinu (Stofnun)',
      sub:'Verð merkingu endurhæfingarinnar gagnvart yfirmanni Færibandsins — lækkar útskriftarálag og HP á Lokadegi (Dagur 7)!',
      consentAsk:'„Ég ætla að rökstyðja fyrir yfirmanninum af hverju raunveruleg iðjuþjálfun skilar betri langtímaárangri en færibandspressa.“',
      acceptResp:'„Takk fyrir að berjast fyrir því að ég sé meðhöndlaður sem manneskja en ekki númer.“ (+5% Traust! Lokapróf Dags 7 verður sanngjarnara!)',
      rejectResp:'„Yfirmaðurinn hlustar ekki á rök þegar traustið í meðferðinni er lágt — styrktu sambandið fyrst!“',
      minTrust: 52, trustGain: 5, mohoBoost: { vol: 3, env: 4 } }
  ],
  // 7-day Daily Challenges ("Heildaráskorun" með Lifebar + CMOP-E linsu + viðvörun kvöldið áður!)
  dailyChallenges: [
    { id:'j_d1', day:1, name:'Fyrsti dagurinn við borðið', art:'tidy', hp:240, ruleType:'none', cmopLens:'occ',
      previewHint:'🛠️ Iðjuáskorun: Fyrsti dagurinn við vinnuborðið (engin mínus-regla).',
      rule:'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
      intro:'„Byrjum rólega við borðið í dag og sjáum hvað öxlin þolir.“' },
    { id:'j_d2', day:2, name:'Barnaafmælisdagur', art:'event', hp:310, ruleType:'needCalm', strainExtra:14, cmopLens:'env',
      previewHint:'🏠 Umhverfisáskorun á morgun: Barnaafmæli (stöðugur kliður = +14% álag á blöndur án Ró-spils 🌿).',
      rule:'Stöðugur kliður: +14% álag á blöndur sem innihalda ekki Ró-spil (🌿)!',
      intro:'„Hávaði og margmenni allan daginn… ég þarf að muna að taka mér smá andrými inn á milli.“' },
    { id:'j_d3', day:3, name:'Eftirmálar símtalsins: Tímapressa & óreiða', art:'wood', hp:330, ruleType:'noRush', strainExtra:18, cmopLens:'env',
      previewHint:'🏠 Umhverfisáskorun á morgun: Eftir símtal Gylfa (flumbrugangur = 2+ Aðalverk ⚡ saman kosta +18% auka álag!).',
      rule:'Flumbrugangur eftir símtal Gylfa: 2+ Aðalverk (⚡) í sömu blöndu kosta +18% auka álag!',
      intro:'„Símtalið frá Gylfa situr í mér og borðið er í óreiðu — ef ég reyni að redda öllu í einu spring ég!“' },
    { id:'j_d4', day:4, name:'Slæmur verkjadagur í öxl', art:'stretch', hp:420, ruleType:'needPrep', cmopLens:'person',
      previewHint:'🧠 Manneskjuáskorun á morgun: Slæmur verkjadagur í öxl (Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings!).',
      rule:'Stíf öxl: Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings (🔧)!',
      intro:'„Öxlin er stíf í morgun — ég þarf að hita upp og skipuleggja áður en ég fer í verkið.“' },
    { id:'j_d5', day:5, name:'Pressudagur frá Gylfa', art:'blueprint', hp:490, ruleType:'halfCool', startLoadExtra:15, cmopLens:'env',
      previewHint:'🏠 Félags-/Stofnanaumhverfi á morgun: Pressudagur frá Gylfa (+15% upphafsálag, Ró kælir helming & engin kæling milli lota — Málsvörn hjálpar!).',
      rule:'Ytri pressa: +15% upphafsálag, Ró (🌿) kælir helming & engin kæling milli lota!',
      intro:'„Gylfi hringdi aftur… spennan situr í mér frá morgni og hugurinn nær varla að slaka á milli verkefna.“' },
    { id:'j_d6', day:6, name:'Svefnlaus nótt', art:'rest', hp:540, ruleType:'smallHand', strainExtra:8, cmopLens:'person',
      previewHint:'🧠 Manneskjuáskorun á morgun: Svefnlaus nótt & þreyta (bara 4 spil á hendi & +8% auka álag á leik!).',
      rule:'Þreyta: bara 4 spil á hendi (5 með Meðbyr) & +8% auka álag á leik!',
      intro:'„Svaf varla dúr í nótt — ég sé færri leiðir en venjulega í dag.“' },
    { id:'j_d7', day:7, name:'Lokapróf: Fullur vinnudagur', art:'radio', hp:650, ruleType:'escalate', escalateSteps:[0, 6, 12, 18], cmopLens:'occ',
      previewHint:'🛠️ Iðjuáskorun á morgun: Lokapróf — fullur vinnudagur (álag stigmagnast yfir vaktina: +0% → +6% → +12% → +18%).',
      rule:'Langur vinnudagur: +0% → +6% → +12% → +18% álag yfir vaktina!',
      intro:'„Síðasti dagurinn á Færibandinu — vaktin þyngist eftir því sem líður á daginn. Nú sýnum við hvað við byggðum upp!“' }
  ],
  // Personality-driven Relapse Breakdown Scenarios (stærsti veikleiki + 3 non-obvious OT options!)
  relapseScenarios: [
    {
      emotionTag: '😤 PIRRAÐUR & BUGAÐUR',
      mood: 'anxious',
      monologue: '„Andskotinn… öxlin gjörsamlega gaf sig og hausinn er í graut. Veistu hvað mitt versta vandamál er? Ég KANN ekki að stoppa í miðju verki. Þegar það byrjar að stinga og suða í kringum mig þá bít ég bara á jaxlinn og keyri áfram — því ef ég labba frá ókláruðu borði finnst mér ég vera aumingi sem gafst upp.“',
      options: [
        {
          tier: 'worst',
          label: '„Hvernig væri að þú farir inn í setustofuna í stutta stund og spjallir við aðra skjólstæðinga um verkina þegar þetta gerist, svo þú berir þetta ekki einn?“',
          resp: '„Nei takk — það myndi bara gera illt verra. Þegar ég er við það að springa er það síðasta sem ég þoli að sitja í margmenni og ræða tilfinningar mínar. Hlustaðirðu ekkert á mig?“',
          trustDelta: -6
        },
        {
          tier: 'good',
          label: '„Við skulum hafa kælipoka tilbúinn við vinnuborðið svo þú getir kælt öxlina í 3–4 mínútur án þess að þurfa að yfirgefa verkefnið.“',
          resp: '„Hmm… já, það er reyndar skynsamlegt. Ef kælipokinn er bara þarna við borðið þá næ ég að slá á stinginn án þess að labba burt.“',
          trustDelta: 3,
          toolId: 'tool_icepack',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Lítum ekki á pásu sem uppgjöf heldur fastan hluta af verkferlinu: þegar álagið nær striki seturðu upp hljóðeinangrandi heyrnartól í nákvæmlega 5 mínútur áður en þú heldur áfram — alveg eins og öryggisrofi í rafmagni.“',
          resp: '„…Öryggisrofi í verkferlinu. Okei, þú náðir mér þarna. Það er ekki að gefast upp — það er bara að fylgja reglunum svo öxlin brenni ekki yfir. Ég prófa þetta!“',
          trustDelta: 5,
          toolId: 'tool_headphones',
          cardId: 'jonas_reset'
        }
      ]
    },
    {
      emotionTag: '😠 REIÐUR & SVEKKTUR',
      mood: 'gruff',
      monologue: '„Þetta gerðist aftur! Ég sá alveg að þetta var að fara úr böndunum, en þegar eitt skref klikkar þá frysti ég og verð svo pirraður út í sjálfan mig að ég reyni bara enn harðar til að redda öllu í einu. Svo springur allt í loft upp.“',
      options: [
        {
          tier: 'worst',
          label: '„Prófum að sleppa öllum áætlunum og skrefum þegar spennan rís — gerðu bara það sem þér dettur í hug hverju sinni án þess að hugsa um árangurinn.“',
          resp: '„Að henda öllu skipulagi út um gluggann gerir mig bara enn stressaðri! Ég þarf skýran ramma, ekki meira rugl.“',
          trustDelta: -6
        },
        {
          tier: 'good',
          label: '„Þegar þú finnur þessa spennu byggjast upp, stoppaðu hendurnar í tvær mínútur við borðið og settu kælingu á öxlina til að brjóta vítahringinn áður en þú heldur áfram.“',
          resp: '„Já… það er líklega betra en að hamast áfram þangað til öxlin gefur sig. Ég get alveg reynt það.“',
          trustDelta: 3,
          toolId: 'tool_icepack',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Setjum skýra 2-skrefa reglu þegar þú frystir: skrifaðu niður næsta skref á miða á borðinu, gakktu svo beint út í kalt loft einn í 5 mínútur og komdu aftur að nákvæmlega því skrefi.“',
          resp: '„Að festa næsta skref á miða áður en ég labba út í kuldann… þá týni ég ekki þræðinum og hausinn nær að kólna. Þetta meikar algjörlega sens.“',
          trustDelta: 5,
          toolId: 'tool_coldair',
          cardId: 'jonas_coldwalk'
        }
      ]
    }
  ],
  // In-character complaints when given an ill-fitting MOHOST tier / Interest / Social mode card!
  mismatchComplaints: {
    mohostHigh: '„Úff… þetta er allt of þungt fyrir mig eins og staðan er núna — þetta fer beint í ofálag!“',
    social: '„Úff… allt of margt fólk og hávaði í kringum þetta — ég er alveg að tæmast…“',
    interest: '„Þetta höfðar alls ekki til mín — mér finnst ég bara vera að sóa tímanum í þetta.“'
  },
  // 3rd-Relapse High-Stakes Crisis Talk ("Ekki labba út!" — zero hints, must truly know Jónas!)
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„Þetta er komið gott. Þrisvar sinnum er öxlin búin að gefa sig í þessari viku. Ég er kominn í úlpuna — ég ætla ekki að sitja hérna lengur og láta eins og ég verði einhvern tímann gamli Jónas aftur.“',
      opts: [
        { ok:false, label:'„Ekki gefast upp núna Jónas — ég veit þú hefur viljann í þetta, og ef þú kemur í stuðningshópinn á morgun sérðu að þú ert ekki einn í þessu.“' },
        { ok:false, label:'„Taktu þér bara frí frá öllum reglum, borðinu og gátlistum næstu dagana — við getum bara spjallað og tekið hlutina eins og þeir koma.“' },
        { ok:true,  label:'„Ég ætla ekki að selja þér neitt glansmyndabull — þessi vika fór yfir strikið og það var mín sök að stilla álaginu ekki betur. Gefðu mér fimm mínútur á jafningjagrundvelli áður en þú lokar dyrunum.“' }
      ]
    },
    {
      mood: 'anxious',
      text: '(Jónas nemur staðar með höndina á hurðarhúninum.) „Fimm mínútur. En segðu mér hreint út — af hverju ætti ég að vera hérna þegar Gylfi heldur hvort sem er að ég sé bara heima að slæpast og ég get ekki einu sinni lyft eigin verkfærakassa?“',
      opts: [
        { ok:false, label:'„Gleymdu því sem Gylfi hugsar — þú átt miklu betra skilið en það verkstæði og getur alveg fundið þér eitthvað nýtt og léttara starf.“' },
        { ok:false, label:'„Af því við þurfum fyrst að ná öxlinni 100% heilli með teygjum — þegar hún er orðin eins og áður geturðu snúið aftur í allt.“' },
        { ok:true,  label:'„Af því rafvirki er ekki bara maður sem ber þunga kassa upp stiga — það er maður sem skilur rafrásir, finnur bilanir og lagar þær með hausnum og höndunum. Útvarpið frá afa þínum er ekki dund, það er sönnunin.“' }
      ]
    },
    {
      mood: 'thinking',
      text: '(Jónas rennir niður úlpunni hægt og horfir beint í augun á þér.) „…Ókei. Segjum að ég mæti á morgun. Hvernig veit ég að ég springi ekki í fjórða skiptið?“',
      opts: [
        { ok:false, label:'„Ég lofa þér að við tökum enga áhættu á morgun — bara alveg létt og þægileg verkefni svo ekkert geti farið úrskeiðis.“' },
        { ok:false, label:'„Ég set upp nákvæma tímaáætlun fyrir þig í kvöld og ákveð hvert skref á morgun svo þú þurfir ekkert að pæla í því sjálfur.“' },
        { ok:true,  label:'„Við setjum fastan öryggisrofa inn í verkferlið saman — þú stjórnar taktinum í ró við borðið, og þegar þú segir stopp þá er það ekki uppgjöf heldur regla sem við báðir virðum.“' }
      ]
    }
  ],
  getCrisisTalk: (S) => {
    const hasRadio = !!(S && S.coreProjectUnlocked);
    return CLIENT_JONAS.crisisTalk.map((st, idx) => {
      if (idx !== 1 || hasRadio) return st;
      return {
        ...st,
        opts: st.opts.map(o => o.ok
          ? { ...o, label: '„Af því rafvirki er ekki bara maður sem ber þunga kassa upp stiga — það er maður sem skilur rafrásir, finnur bilanir og lagar þær með hausnum og höndunum. Það er enginn búinn að taka þá þekkingu frá þér.“' }
          : o
        )
      };
    });
  },
  referral: {
    from: 'Dr. Katrín J., bæklunarlæknir (Heilsugæsla höfuðborgarsvæðis)',
    icd: 'ICD-10: M75.1 / S46.0',
    urgency: 'Forgangur: Venjulegur (Biðlisti Færibandsins: 14 vikur)',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: '34 ára kk., rafvirki, f.h. áverka á rotator cuff (m. supraspinatus) hæ. axlar (dx.) s/p fall af stiga fyrir 4 mán. Áframhaldandi skerðing á virkri hreyfigetu (AROM abduction/flexion < 95°) og hreyfiverkur (VAS 6/10 við lyftingar yfir axlarhæð). Ekki vinnufær í fyrra starfi. Lýsir skertri virkni í ADL/IADL, óreglu á dægursveiflu og merki um minnkandi iðjuþátttöku. Óskað er eftir iðjuþjálfunarmati (MOHO/COPM), umhverfisaðlögun og stigbreyttri starfsendurhæfingu.'
  },
  // Client-specific core occupations (unlocked AFTER winning Day 1!)
  coreCards: {
    jonas_radio: {
      id:'jonas_radio', art:'radio', name:'★ Laga útvarpið', type:'core', cost:2, base:26, load:40, roleHint:'work', tag:'✨ Kjarna', shortStat:'★26 • 1/3',
      desc:'Einstaklingsbundin kjarnaiðja Jónasar! +40% álag í upphafi — verður öflugasta trompspil stokksins!', domain:'vol', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin kjarnaiðja Jónasar (Andleg vídd í CMOP-E & Hlutverk). Gamla útvarpið frá afa hans krefst mikils átaks í upphafi (+40% álag) en þróast í trompspil stokksins þegar verkefnið klárast!'
    },
    jonas_blueprint: {
      id:'jonas_blueprint', art:'blueprint', name:'★ Raflagnateikn.', type:'core', cost:1, base:22, load:26, tag:'Faglegt', shortStat:'★22 • Úrvinnsla',
      desc:'Fagleg kjarnaiðja Jónasar: rýna í raflagnateikningar við borð án þess að ofreyna öxlina!', domain:'proc', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin kjarnaiðja Jónasar: léttari fagleið aftur inn í rafvirkjahlutverkið án þess að lyfta þungu yfir öxl.'
    },
    jonas_toolboard: {
      id:'jonas_toolboard', art:'tidy', name:'★ Verkfæratafla', type:'core', cost:1, base:18, load:14, tag:'Umhverfi', shortStat:'★18 • +1 spil',
      desc:'Verkfæri Jónasar í axlarhæð! Undirbýr borðið og dregur auka spil í næstu hönd.', domain:'env', draw:1, roleHint:'prep', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin umhverfisaðlögun & kjarnaiðja Jónasar: færir þung verkfæri niður af efstu hillu yfir á borð — lækkar hindrun í MOHOST Umhverfi.'
    },
    jonas_solder: {
      id:'jonas_solder', art:'radio', name:'★ Lóða tíðniskífu', type:'core', cost:2, base:34, load:34, tag:'Handverk', shortStat:'★34 • Hreyfing',
      desc:'Lokafínvinna við útvarpið hans afa! Stórar framfarir í Hreyfifærni og trú á eigin getu.', domain:'mot', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið hámark Jónasar: krefst fínhreyfinga og þolinmæði en kveikir ljósið í útvarpinu og staðfestir endurheimt hlutverks.'
    },
    jonas_reset: {
      id:'jonas_reset', art:'headphones', name:'🎧 Verkferlapása', type:'core', base:10, load:-26, tag:'Bjargráð', shortStat:'★10 • -26% álag',
      desc:'5 mín. „öryggisrofi“ í þögn: kælir -26% álag og heldur takti!', domain:'pat', solo:true, isCore:false, isCopingCard:true,
      group:'core', clientId:'jonas', catKey:'BJARGRÁÐ', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið bjargráðaspil Jónasar: þegar pása er rammað inn sem faglegt „verkferli“ í þögn upplifir hann hana sem styrk í stað uppgjafar.'
    },
    jonas_coldwalk: {
      id:'jonas_coldwalk', art:'walk', name:'🚶 Kalt loft (5 mín)', type:'core', base:9, load:-24, tag:'Bjargráð', shortStat:'★9 • -24% álag',
      desc:'2-skrefa miði + 5 mín. einn í köldu lofti: kælir -24% án þess að týna takti!', domain:'mot', solo:true, isCore:false, isCopingCard:true,
      group:'core', clientId:'jonas', catKey:'BJARGRÁÐ', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið bjargráðaspil Jónasar: sameinar skýra verkferla og rólega einveru úti til að brjóta fullkomnunaráráttu undir álagi.'
    }
  },
  threats: {
    1: [
      { id:'clutter', icon:'📦', title:'Óreiða á vinnuborðinu!', desc:'Í lok lotu: +20% álag nema þú spilir skipulags-/tiltektarspil!', dmgLoad:20 },
      { id:'pain', icon:'💥', title:'Verkjakast í hægri öxl!', desc:'Í lok lotu: +24% álag nema þú spilir Teygju / Stuttar lotur / Sund!', dmgLoad:24 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 1!', desc:'Náðu Dagsmarkmiðinu til að opna fyrstu kjarnaiðju Jónasar!', dmgLoad:0 }
    ],
    2: [
      { id:'clutter', icon:'📞', title:'Gylfi sendir óþolinmóð skilaboð!', desc:'Í lok lotu: +24% álag nema þú haldir skipulagi (Tiltekt / Gátlisti)!', dmgLoad:24 },
      { id:'pain', icon:'💥', title:'Axlarstífleiki eftir hádegi!', desc:'Í lok lotu: +26% álag nema þú spilir Teygju / Stuttar lotur / Sund!', dmgLoad:26 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 2!', desc:'Kláraðu daginn áður en Gylfi hringir!', dmgLoad:0 }
    ],
    3: [
      { id:'clutter', icon:'📦', title:'Verkfærakassar uppi á efstu hillu!', desc:'Í lok lotu: +26% álag nema þú skipuleggir borðið!', dmgLoad:26 },
      { id:'pain', icon:'💥', title:'Þreyta í öxl eftir svefnlausa nótt!', desc:'Í lok lotu: +28% álag nema þú verjir öxlina!', dmgLoad:28 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 3!', desc:'Byggðu upp venjurnar fyrir miðvikuna!', dmgLoad:0 }
    ],
    4: [
      { id:'clutter', icon:'🏥', title:'Miðvikuúttekt á Færibandinu!', desc:'Í lok lotu: +28% álag nema þú haldir skýru skipulagi!', dmgLoad:28 },
      { id:'pain', icon:'💥', title:'Stingur í öxl við lóðun!', desc:'Í lok lotu: +30% álag nema þú verjir öxlina!', dmgLoad:30 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 4!', desc:'Hálfnaður með vikuna — komdu þér í flæði!', dmgLoad:0 }
    ],
    5: [
      { id:'clutter', icon:'📞', title:'Kvíði yfir að hringja í Gylfa!', desc:'Í lok lotu: +28% álag nema þú notir skipulag / Gátlista!', dmgLoad:28 },
      { id:'pain', icon:'💥', title:'Vöðvaspenna í hálsi og öxl!', desc:'Í lok lotu: +30% álag nema þú teygir eða notar stuttar lotur!', dmgLoad:30 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 5!', desc:'Stór áfangi í sjálfstæði á morgun!', dmgLoad:0 }
    ],
    6: [
      { id:'clutter', icon:'📻', title:'Flókin rafrás í gamla útvarpinu!', desc:'Í lok lotu: +30% álag nema þú skipuleggir borðið!', dmgLoad:30 },
      { id:'pain', icon:'💥', title:'Lokaálag á hægri öxl!', desc:'Í lok lotu: +32% álag nema þú verjir öxlina!', dmgLoad:32 },
      { id:'final', icon:'⏳', title:'Lokahönd Dags 6!', desc:'Undirbúðu stokkinn fyrir útskriftardaginn á morgun!', dmgLoad:0 }
    ],
    7: [
      { id:'clutter', icon:'🏥', title:'Lokaúttekt Færibandsins!', desc:'Í lok lotu: +32% álag nema þú sýnir skýrt skipulag!', dmgLoad:32 },
      { id:'pain', icon:'🔥', title:'Lokapróf við vinnuborðið!', desc:'Í lok lotu: +34% álag nema þú verjir öxlina!', dmgLoad:34 },
      { id:'final', icon:'🎓', title:'ÚTSKRIFTARHÖND (DAGUR 7)!', desc:'Síðasta lota Jónasar á Færibandinu — allt undir!', dmgLoad:0 }
    ]
  },
  memos: (name, S) => [
    `🏥 YFIRMAÐUR til ${name}: „Velkomin(n) á Færibandið! Þú færð 7 daga með Jónas (útskrift: MOHOST allt í A/F með ≥2 F og COPM +2.0).“`,
    `🏥 YFIRMAÐUR til ${name}: „Við sinnum álagi á við tíu úrræði — haltu taktinum uppi!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3: Biðlistinn lengist — vertu viss um að Jónas sé að skila tölum.“`,
    (S && S.coreProjectUnlocked)
      ? `🏥 YFIRMAÐUR til ${name}: „Miðvikuúttekt! Hálfnaður með vikuna — ertu viss um að þetta útvarpsvesen sé að borga sig?“`
      : `🏥 YFIRMAÐUR til ${name}: „Miðvikuúttekt! Hálfnaður með vikuna — vertu viss um að framfarirnar skili sér í tölunum.“`,
    `🏥 YFIRMAÐUR til ${name}: „Bara 3 dagar eftir á Jónasi. Næsti skjólstæðingur er þegar bókaður!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 af 7! Ef MOHOST nær ekki A/F (≥2 F) og COPM +2,0 á morgun færist hann af listanum óútskrifaður.“`,
    `🚨 YFIRMAÐUR til ${name}: „SÍÐASTI DAGUR JÓNASAR (7/7)! Í dag ræðst hvort hann útskrifast eða fer heim óbreyttur!“`
  ],
  interviewQs: [
    {
      id: 'q_day',
      q: '„Hvernig hefur venjulegur dagur litið út hjá þér heima undanfarið?“',
      a: '„Satt best að segja bara mjög ruglingslegur. Ég vakna seint, dagurinn rennur út í sandinn og ég sakna þess að halda heimilinu í föstu horfi — elda venjulegan mat og hafa röð og reglu í daglegum störfum. En vinnuborðið er á kafi í drasli og verkfærin of hátt uppi, svo óreiðan stoppar mig alveg.“',
      clue: '📐 Dagleg rútína (Mynstur) og heimilisumhverfi (óreiða/verkfæri of hátt) hindra hann — metur daglegar athafnir (ADL) og röð heima mikils.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Það hljómar eins og þú saknir þess að hafa skýran ramma og fasta rútínu yfir daginn.“',
          trust: 2, mood: 'interested',
          resp: '„Já, það er alveg rétt hjá þér. Þegar morgunninn fer í rugl og engin festa er á deginum finnst mér allt renna út í sandinn.“',
          fb: '✓ +2% Traust — Góð speglun á rútínunni, en kallaði ekki fram mynd af umhverfinu heima.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'good',
          label: '„Það hlýtur að vera pirrandi þegar vinnuborðið og verkfærin þvælast svona fyrir þér heima.“',
          trust: 2, mood: 'interested',
          resp: '„Nákvæmlega — draslið á borðinu og verkfærin uppi á efstu hillu stoppa mig áður en ég næ einu sinni að byrja.“',
          fb: '✓ +2% Traust — Góð speglun á umhverfinu, en fór ekki dýpra í daglega rútínu.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú verður náttúrulega að drífa þig á fætur og taka til ef þetta á að breytast.“',
          trust: -11, mood: 'anxious',
          resp: '„Heldurðu að ég hafi ekki reynt?! Það stingur í öxlina í hvert skipti sem ég lyfti kassa — ég þarf ekki skammir.“',
          fb: '⚠️ -11% Traust — Ásökunartónn særir og skapar efa í meðferðarsambandinu.'
        },
        {
          tier: 'best',
          label: '„Það er eðlilegt að dagurinn fari úr skorðum eftir slys — hvað truflar þig helst heima og hvernig viltu helst skipuleggja daglegu störfin?“',
          trust: 4, mood: 'interested',
          resp: '„Aðallega draslið á borðinu og að verkfærin eru of hátt uppi. Ég vil hafa skýra röð á heimilinu, elda sjálfur og halda fastri rútínu — prófa alveg nýjar lausnir ef þær meika sens.“',
          fb: '✓ +4% Traust — Frábær opin spurning sem dýpkaði skilninginn á bæði mynstri og umhverfi!',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'q_goodday',
      unlocksCoreProject: true,
      q: '„Hvað gerirðu helst þegar þú átt góðan dag — og hvernig þolir líkaminn það?“',
      a: '„Mér hefur alltaf þótt best að smíða, laga hluti í höndunum og rýna í hvernig hlutir virka — gera við gamalt útvarp frá afa eða teikna upp rafrásir. Hausinn er alveg skýr í bilanaleit, en um leið og ég lyfti hægri hendinni kemur skarpur stingur í öxlina. Ætli þér þyki það ekki bara kjánalegt, fullorðinn karl að hugsa um gamalt útvarp?“',
      clue: '🔧 Elskar handverk og viðgerðir (laga útvarp, teikna rafrásir) — skýr styrkleiki í úrvinnslu en axlarverkir hamla hreyfingu.',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Útvarpið getur beðið — við þurfum fyrst að laga öxlina áður en þú ferð í áhugamál.“',
          trust: -11, mood: 'gruff',
          resp: '„Já einmitt… alveg eins og læknirinn sagði. Bara teygjur og enginn tilgangur.“',
          fb: '⚠️ -11% Traust — Að ýta áhugamálum til hliðar brýtur niður Hvatningu og skapar efa.'
        },
        {
          tier: 'good',
          label: '„Alls ekki kjánalegt — þú virðist hafa frábært auga fyrir því að greina bilanir og teikna rafrásir. Er einbeitingin alveg skýr?“',
          trust: 2, mood: 'interested',
          resp: '„Já, hausinn er í toppstandi sem betur fer — ég sé strax hvernig rásirnar liggja og nýt þess að leysa flóknar bilanir við handavinnuna.“',
          fb: '✓ +2% Traust — Góð spurning sem staðfesti styrkleika í úrvinnslu, en kannaði ekki hreyfigetuna í öxlinni nánar.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'good',
          label: '„Hvernig hamlar öxlin þér helst í hreyfingum þegar þú reynir að vinna við borðið og við hvað kemur stingurinn?“',
          trust: 2, mood: 'thinking',
          resp: '„Um leið og ég lyfti hægri hendinni upp í axlarhæð eða tek á þungum verkfærum kemur skarpur stingur sem stoppar mig alveg.“',
          fb: '✓ +2% Traust — Skýr spurning um hreyfifærni og öxlina, en fór ekki dýpra í styrkleikann í greiningu og áhugamálinu.',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'best',
          label: '„Alls ekki — hvað er það við útvarpið og rafrásirnar sem dregur þig helst að því, og hvernig þolir öxlin borðvinnuna?“',
          trust: 4, mood: 'interested',
          resp: '„Að skilja nákvæmlega hvernig hlutir virka og laga þá með eigin höndum — hausinn er alveg skýr í bilanaleit. En öxlin þolir bara stuttar lotur og engar lyftingar yfir axlarhæð.“',
          fb: '✓ +4% Traust — Sterk skjólstæðingsmiðuð dýpkun á bæði úrvinnslustyrk, hreyfihindrun og rafvirkjahlutverkinu!',
          reveals: [{ type: 'mohost', key: 'proc' }, { type: 'mohost', key: 'mot' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'q_people',
      q: '„Hvernig er að vera í kringum fólk þessa dagana — og hvernig líður þér sjálfum með stöðuna?“',
      a: '„Ég hef svo sem aldrei verið mikið fyrir kaffistofuspjall eða stóra hópa — ég verð alveg úrvinda í margmenni og hleð langbest einn í rólegheitum. En eftir slysið hef ég átt erfitt með að svara símtölum frá vinnunni og setja mörk. Verst er samt tilfinningin að vera orðinn byrði og missa sjálfstæðið — að félagarnir haldi ég sé bara heima að slæpast.“',
      clue: '🤫 Hleður í einveru (þreytist í margmenni) • Á erfitt með samskipti/mörk við vinnuna og tilfinningin að vera byrði grefur undan hvatningu.',
      mood: 'anxious',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Það er samt óhollt að vera of mikið einn — við höfum bara 7 daga hérna, svo flestir fara beint í hópastarf.“',
          trust: -12, mood: 'gruff',
          resp: '„Sjö dagar og hópastarf?! Ef þú sendir mig í einhvern hring eins og númer á færibandi þá kem ég ekki á morgun.“',
          fb: '⚠️ -12% Traust — Færibandspressa og þvingað hópastarf brjóta niður traust.'
        },
        {
          tier: 'good',
          label: '„Það getur verið mjög þungt að þurfa að útskýra sig í símanum og setja skýr mörk gagnvart vinnunni.“',
          trust: 2, mood: 'thinking',
          resp: '„Já… ég læt símann bara hringja út þegar Gylfi hringir af því ég veit ekki hvernig ég á að segja nei án þess að hljóma eins og aumingi.“',
          fb: '✓ +2% Traust — Góð speglun á samskiptahindruninni, en fór ekki dýpra í hvatninguna og sjálfstraustið.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Það er þungt að upplifa sig sem byrði þegar maður er vanur að vera sjálfbjarga og redda öllu sjálfur.“',
          trust: 2, mood: 'thinking',
          resp: '„Já… það er nákvæmlega sú tilfinning sem dregur úr mér allan kraft og trú á sjálfan mig þessa dagana.“',
          fb: '✓ +2% Traust — Hlý samkennd með hvatningu og líðan, en kannaði ekki samskiptin við vinnuna nánar.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Takk fyrir hreinskilnina — hvernig viltu helst að samskiptin við vinnuna gangi fyrir sig, og hverju viltu ná tökum á fyrst til að finna þig aftur?“',
          trust: 4, mood: 'interested',
          resp: '„Ég vil helst vinna í ró og einveru, en þarf að læra að svara Gylfa og setja skýr mörk. Og ég vil fyrst komast aftur að borðinu sjálfur svo mér líði ekki eins og byrði.“',
          fb: '✓ +4% Traust — Fagleg, skjólstæðingsmiðuð dýpkun á bæði samskiptum, hvatningu og gildum!',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        }
      ]
    }
  ],
  // MARKVISSAR EFTIRFYLGNISPURNINGAR (birtast AÐEINS ef eitthvað er óstaðfest/rangt á matsblaði!)
  //   • Spurningar um hvað var erfitt í verkefnunum (ekki endurtekning á 1. viðtali!)
  //   • 2 nýjar markvissar spurningar birtast út frá því sem er óstaðfest/rangt (`targets`)
  //   • 3. spurningin (`isCoreUnlockQ: true`) gefur tækifæri á að opna Kjarnaverkefnið á D1–D4
  extraClueQs: [
    {
      id: 'ex_ref_pat_env',
      targets: ['pat', 'env'],
      q: '„Þegar þú lítur til baka yfir daginn — hvar brotnaði takturinn eða hvað í kringum vinnuborðið flæktist mest fyrir þér?“',
      a: '„Það var strax í byrjun dags. Þegar ég finn ekki verkfærin á vísum stað og þarf að teygja mig upp í hillur dettur allur taktur úr mér — og þá endar dagurinn í sama óskipulaginu og venjulega.“',
      clue: '📐 Eftirfylgni: Óreglulegur dagstaktur (Mynstur) og óaðlagað rými/verkfæri of hátt (Umhverfi) hindra hann strax í upphafi dags.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Það heyrist að skýr röð á verkfærunum við borðið skipti miklu máli til að þú getir byrjað.“',
          trust: 2, mood: 'interested',
          resp: '„Já, nákvæmlega — ef borðið er í óreiðu og allt of hátt uppi þá kemst ég ekki einu sinni af stað.“',
          fb: '✓ +2% Traust — Skýrði hindrunina í Umhverfi, en kannaði ekki rútínuna nánar.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'good',
          label: '„Það er eðlilegt að dagurinn renni út í sandinn þegar fyrsti klukkutíminn fer úr skorðum.“',
          trust: 2, mood: 'thinking',
          resp: '„Já, ég næ einhvern veginn ekki að halda föstu mynstri þegar morgunninn fer í rugl.“',
          fb: '✓ +2% Traust — Góð speglun á Iðjumynstri, en fór ekki inn í umhverfið.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'best',
          label: '„Hvað þyrfti að vera tilbúið á borðinu strax að morgni svo þú haldir jöfnum takti í gegnum daginn?“',
          trust: 5, mood: 'interested',
          resp: '„Verkfærin í axlarhæð, autt borð og skýr röð á deginum — umhverfið og daglega rútínan eru bæði að hamla mér eins og staðan er núna.“',
          fb: '✓ +5% Traust — Frábær framhaldsspurning sem skýrði bæði Mynstur og Umhverfi!',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú getur ekki kennt borðinu um allt — stundum þarf maður bara að bíta á jaxlinn og byrja.“',
          trust: -10, mood: 'gruff',
          resp: '„Takk fyrir ekkert… ég var einmitt að segja þér hvar þetta stoppaði mig.“',
          fb: '⚠️ -10% Traust — Gagnrýni lokar samtalinu.'
        }
      ]
    },
    {
      id: 'ex_ref_mot_proc',
      targets: ['mot', 'proc'],
      q: '„Hvaða verkefni í dag reyndi mest á öxlina — og hvenær fannstu að hugurinn var sterkastur í verkinu?“',
      a: '„Um leið og ég þarf að lyfta hægri hendinni eða beita afli kemur stingurinn strax og stoppar mig. En um leið og ég sit í ró við teikningar eða bilanaleit er hausinn alveg skýr og ég finn strax lausnina.“',
      clue: '🔧 Eftirfylgni: Hreyfifærni (axlarverkur við lyftingar) hamlar verulega, en Úrvinnslufærni (greining & skipulag) er skýr styrkleiki.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Þá vitum við að það eru einmitt hreyfingarnar yfir axlarhæð sem stoppa þig mest í verkinu.“',
          trust: 2, mood: 'thinking',
          resp: '„Já, öxlin leyfir einfaldlega ekki þungt álag eða lyftingar núna.“',
          fb: '✓ +2% Traust — Staðfesti hindrunina í Hreyfifærni.',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'good',
          label: '„Það er mikill styrkur að þú heldur fullri einbeitingu og sérð lausnirnar jafn skýrt og áður.“',
          trust: 2, mood: 'interested',
          resp: '„Já, hausinn klikkar sem betur fer ekki í bilanaleitinni — það er bara skrokkurinn sem tefur.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Úrvinnslufærni.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'best',
          label: '„Hvernig getum við nýtt þennan skýra styrk í greiningu og bilanaleit án þess að kalla fram stinginn í öxlinni?“',
          trust: 5, mood: 'interested',
          resp: '„Með því að byrja á því sem krefst útsjónarsemi og léttra handtaka við borðið — hausinn ræður alveg við það, þótt öxlin þoli ekki átök ennþá.“',
          fb: '✓ +5% Traust — Skýrði bæði Hreyfihindrunina, Úrvinnslustyrkinn og hlutverkið!',
          reveals: [{ type: 'mohost', key: 'mot' }, { type: 'mohost', key: 'proc' }, { type: 'role' }]
        },
        {
          tier: 'very_wrong',
          label: '„Við verðum bara að láta þig lyfta oftar svo öxlin venjist álaginu aftur.“',
          trust: -10, mood: 'anxious',
          resp: '„Lyfta oftar þegar öxlin stingur?! Hlustaðirðu ekkert á hvað gerðist í dag?“',
          fb: '⚠️ -10% Traust — Hunsaði sársaukamörk skjólstæðings.'
        }
      ]
    },
    {
      id: 'ex_ref_comm_vol',
      targets: ['comm', 'vol'],
      q: '„Hvað tók mesta orkuna af þér í samskiptum í dag — og hvar fannstu mestu efasemdirnar gagnvart sjálfum þér?“',
      a: '„Mér finnst óþægilegt að þurfa að útskýra fyrir fólki af hverju ég þarf pásu — ég læsi mig bara í staðinn fyrir að segja hvað ég þarf. Og þegar hlutirnir ganga hægt fer ég strax að efast um hvort ég hafi þetta yfirhöfuð í mér.“',
      clue: '💬 Eftirfylgni: Bæði Samskipti (erfitt að setja mörk/biðja um aðlögun) og Hvatning (efasemdir um eigið gagn/sjálfstæði) hindra hann enn.',
      mood: 'anxious',
      replies: [
        {
          tier: 'good',
          label: '„Það krefst mikillar orku að þurfa alltaf að réttlæta mörkin sín gagnvart öðrum.“',
          trust: 2, mood: 'thinking',
          resp: '„Já, ég á bara mjög erfitt með að orða það og enda á að loka á samskiptin.“',
          fb: '✓ +2% Traust — Skýrði samskiptahindrunina.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Það dregur fljótt úr kraftinum þegar maður finnur fyrir þessum efasemdum um eigin getu.“',
          trust: 2, mood: 'thinking',
          resp: '„Nákvæmlega — ég vil vera sjálfbjarga og það brýtur niður hvatninguna þegar allt gengur hægt.“',
          fb: '✓ +2% Traust — Skýrði hvatningarhindrunina.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Hvernig getum við gert það auðveldara fyrir þig að segja hreint út hvenær þú þarft hlé — svo þú finnir að þú haldir samt sjálfstæðinu?“',
          trust: 5, mood: 'interested',
          resp: '„Ef ég fæ skýrt orðalag til að setja mörk án þess að hljóma eins og aumingi, þá fer bæði spennan í samskiptunum og þessi stöðugi efi í hausnum að minnka.“',
          fb: '✓ +5% Traust — Frábær dýpkun á bæði Samskiptum, Hvatningu og gildinu um sjálfstæði!',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú ert nú of viðkvæmur fyrir því hvað fólk heldur — bara hertu þig upp í samskiptunum.“',
          trust: -11, mood: 'gruff',
          resp: '„Viðkvæmur?! Gaman að vita hvernig þú sérð mig.“',
          fb: '⚠️ -11% Traust — Dómharka skemmir traust og hvatningu.'
        }
      ]
    },
    {
      id: 'ex_ref_int_soc',
      targets: ['interests', 'social'],
      q: '„Þegar þú berð saman það sem var erfitt og það sem gekk vel síðustu daga — hvaða verkefni gáfu þér neista og hvenær tæmdist þú mest í kringum fólk?“',
      a: '„Ég fann alveg að allt sem tengist handverki, verkfærum og að halda daglegu heimilislífi í röð gefur mér ró og tilgang. Hins vegar tæmist ég um leið og það er margmenni, hópastarf eða hávaði — ég næ bara að hlaða mig einn í kyrrð.“',
      clue: '⭐ Eftirfylgni (Áhugamál & Félagslegt umhverfi): Sækir orku í Handverk og Daglegt líf (ADL) — hleður eingöngu í einveru og ró, ekki í hópi.',
      mood: 'interested',
      replies: [
        {
          tier: 'good',
          label: '„Það er greinilegt að handavinna og skýr dagleg verk heima henta þér miklu betur en listir eða hópaleikir.“',
          trust: 2, mood: 'interested',
          resp: '„Já, alveg klárlega — gefðu mér verkfæri og rútínu heima frekar en eitthvað spjall í hópi.“',
          fb: '✓ +2% Traust — Skýrði áhugasviðin vel (Handverk & Daglegt líf).'
        },
        {
          tier: 'good',
          label: '„Þá skulum við passa vel upp á að þú fáir næði og einveru í stað þess að keyra þig í fjölmenni.“',
          trust: 2, mood: 'interested',
          resp: '„Takk — þögn og einvera er það eina sem hleður batteríin hjá mér.“',
          fb: '✓ +2% Traust — Skýrði félagslega umhverfið (Einvera).'
        },
        {
          tier: 'best',
          label: '„Ef við byggjum dagana þína fyrst og fremst á handverki og daglegum heimilismálum í rólegu rými einn — myndirðu finna betri takt?“',
          trust: 5, mood: 'interested',
          resp: '„Algjörlega! Handverk, dagleg regla heima og friður til að vinna einn — þá erum við loksins á sömu blaðsíðu.“',
          fb: '✓ +5% Traust — Staðfesti bæði raunveruleg áhugamál (Handverk + Daglegt líf) og einveru!'
        },
        {
          tier: 'very_wrong',
          label: '„Þú ættir samt að prófa fleiri hópaverkefni og listræna tíma til að víkka sjóndeildarhringinn.“',
          trust: -10, mood: 'gruff',
          resp: '„Hópaverkefni og list?! Hlustaðirðu á eitt einasta orð sem ég sagði?“',
          fb: '⚠️ -10% Traust — Fór þvert gegn áhugamálum og þörf fyrir einveru.'
        }
      ]
    },

    // --- 3. SPURNINGIN: TÆKIFÆRI TIL AÐ OPNA KJARNAVERKEFNIÐ (D1–D4; ef ekki opnað eftir D4 missir maður af því!) ---
    {
      id: 'ex_core_d1',
      unlockDay: 1,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Áður en við ljúkum í kvöld — er eitthvað eitt gamalt verkefni heima sem þig langar enn að klára þótt þú hafir ekki þorað að snerta það?“',
      a: '„…Það er eitt. Gamalt útvarp sem afi minn átti og gaf mér. Það liggur bara uppi á skáp af því mér fannst kjánalegt að vera að pæla í því þegar ég get ekki einu sinni mætt í vinnuna.“',
      clue: '📻 Kjarnaverkefni: Gamla útvarpið hans afa skiptir Jónas djúpu tilfinningalegu máli — tengist bæði hlutverki hans og gildum.',
      mood: 'thinking',
      replies: [
        { tier: 'good', label: '„Það hljómar eins og fallegur hlutur með mikla sögu.“', trust: 2, mood: 'thinking', resp: '„Já, það er það… við geymum það samt kannski bara þar til síðar.“', fb: '✓ +2% Traust — Hlýtt svar, en opnaði ekki leið til að vinna í útvarpinu.' },
        { tier: 'wrong', label: '„Það er líklega best að bíða með svoleiðis þangað til þú ert kominn í fulla vinnu.“', trust: -4, mood: 'gruff', resp: '„Já, einmitt það sem ég hélt.“', fb: '⚠️ -4% Traust — Ýtti merkingu hans til hliðar.' },
        { tier: 'best', label: '„Það er alls ekki kjánalegt — viltu segja mér hvað það myndi þýða fyrir þig að koma því aftur í gang, og eigum við að taka það inn í endurhæfinguna?“', trust: 6, mood: 'interested', resp: '„…Í alvöru? Afi kenndi mér allt um rafrásir á þessu útvarpi. Ef ég gæti lagað það aftur fyndist mér ég loksins vera ég sjálfur!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Jónasar!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Við höfum bara sjö daga hérna, svo við verðum að einbeita okkur að vinnuhæfni en ekki gömlu dóti.“', trust: -11, mood: 'gruff', resp: '„Gamalt dót?! Gleymdu því að ég hafi minnst á þetta.“', fb: '⚠️ -11% Traust — Gerði lítið úr dýpstu merkingu hans.' }
      ]
    },
    {
      id: 'ex_core_d2',
      unlockDay: 2,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Þú talaðir um að missa tengslin við hver þú ert — er eitthvað eitt persónulegt verkefni heima sem kveikir enn neista hjá þér?“',
      a: '„Ég hef stundum horft á gamla útvarpið hans afa inni í geymslu. Afi kenndi mér að lóða þegar ég var strákur. En ég hef ekki haft kjark til að opna það síðan ég datt.“',
      clue: '📻 Kjarnaverkefni: Gamla útvarpið hans afa er lykillinn að vilja og sjálfsmynd Jónasar.',
      mood: 'thinking',
      replies: [
        { tier: 'good', label: '„Það er skiljanlegt að maður haldi aftur af sér þegar maður óttast að bregðast.“', trust: 2, mood: 'thinking', resp: '„Já, það er einmitt þannig.“', fb: '✓ +2% Traust — Góð samkennd, en bauð ekki upp á að taka útvarpið með.' },
        { tier: 'wrong', label: '„Kannski er einfaldara að láta einhvern annan rafvirkja líta á það fyrir þig.“', trust: -4, mood: 'gruff', resp: '„Nei — enginn annar á að snerta þetta útvarp.“', fb: '⚠️ -4% Traust — Missti af persónulegu gildi verkefnisins.' },
        { tier: 'best', label: '„Hvað ef við gerum útvarpið hans afa að litlu sameiginlegu skref-fyrir-skref verkefni hérna, á þínum hraða?“', trust: 6, mood: 'interested', resp: '„…Þú meinar það? Í smáum skrefum við borðið? Það væri fyrsta verkefnið í marga mánuði sem mig hlakkar í alvörunni til að byrja á!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Jónasar!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Það þýðir ekkert að hanga í fortíðinni — horfum frekar á vinnuna hjá Gylfa.“', trust: -11, mood: 'gruff', resp: '„Þú skilur greinilega ekkert um hvað þetta snýst.“', fb: '⚠️ -11% Traust — Braut niður traust og merkingu.' }
      ]
    },
    {
      id: 'ex_core_d3',
      unlockDay: 3,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Þegar öxlin leyfir ekki þungu verkin ennþá — hvaða eina hlut myndi skipta þig mestu máli að laga bara fyrir sjálfan þig?“',
      a: '„Gamla lampaútvarpið hans afa. Það er búið að þegja í tvö ár. Ef ég gæti bara opnað skelina, fundið bilunina og heyrt það spila aftur… þá vissi ég að ég væri ekki búinn að missa handlagni mína.“',
      clue: '📻 Kjarnaverkefni: Að laga útvarpið hans afa myndi endurheimta trú Jónasar á rafvirkjahlutverkinu.',
      mood: 'interested',
      replies: [
        { tier: 'good', label: '„Það heyrist greinilega hvað það myndi sanna mikið fyrir þér.“', trust: 2, mood: 'thinking', resp: '„Já… ég veit bara ekki hvort ég næ því í þessari viku.“', fb: '✓ +2% Traust — Góð speglun, en festi ekki verkefnið í áætluninni.' },
        { tier: 'wrong', label: '„Geymum það bara sem verðlaun eftir að þú útskrifast héðan.“', trust: -3, mood: 'thinking', resp: '„Jæja… þá liggur það bara áfram uppi í skáp.“', fb: '⚠️ -3% Traust — Missti af sterku hvatningartækifæri.' },
        { tier: 'best', label: '„Tökum það bara inn núna! Byrjum á fyrsta litla skrefinu þegar þú ert í góðu flæði við borðið — hvað segirðu um það?“', trust: 6, mood: 'interested', resp: '„…JÁ! Ég sæki útvarpið strax í kvöld! Nú er komin alvöru ástæða til að mæta á morgun.“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Jónasar!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Lampaútvarp er allt of flókið þegar þú ert enn svona óöruggur.“', trust: -11, mood: 'anxious', resp: '„Óöruggur?! Ég hef lagað svona rásir síðan ég var unglingur!“', fb: '⚠️ -11% Traust — Vanmat getu hans og særði sjálfsmyndina.' }
      ]
    },
    {
      id: 'ex_core_d4',
      unlockDay: 4,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Nú er vikan hálfnuð — er til eitthvað eitt persónulegt verkefni sem þú hefur ekki enn treyst þér til að nefna, sem myndi gefa vikunni raunverulegan tilgang?“',
      a: '„…Satt best að segja, já. Gamla útvarpið hans afa. Ég hef varla þorað að tala um það af ótta við að þú segðir að það væri tímasóun — en það er það eina sem mig langar í alvörunni að laga með eigin höndum.“',
      clue: '📻 Síðasti séns á Kjarnaverkefni: Gamla útvarpið hans afa (Andleg vídd / kjarnamerking).',
      mood: 'anxious',
      replies: [
        { tier: 'good', label: '„Takk fyrir að segja mér frá því — það hljómar mjög dýrmætt.“', trust: 2, mood: 'thinking', resp: '„Takk… en ætli tíminn sé ekki bara of knappur núna.“', fb: '✓ +2% Traust — Hlýtt svar, en opnaði ekki verkefnið í tæka tíð.' },
        { tier: 'wrong', label: '„Það er líklega of seint í vikunni til að bæta við nýju verkefni núna.“', trust: -4, mood: 'gruff', resp: '„Já, einmitt… ég hefði ekki átt að minnast á það.“', fb: '⚠️ -4% Traust — Lokaði á síðasta tækifærið.' },
        { tier: 'best', label: '„Það er aldrei tímasóun þegar eitthvað skiptir þig svona miklu máli — tökum útvarpið hans afa með inn í seinni hluta vikunnar!“', trust: 7, mood: 'interested', resp: '„…Takk fyrir að segja það! Ég næ í það í kvöld — við komum þessu gamla útvarpi aftur í gang!“', fb: '✓ +7% Traust — Þú opnaðir Kjarnaverkefni Jónasar á lokametrunum!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Við þurfum bara að skila tölum til yfirmannsins núna, ekki persónulegum hobbíum.“', trust: -12, mood: 'gruff', resp: '„Færibandið í hnotskurn… gleymdu þessu.“', fb: '⚠️ -12% Traust — Færibandspressa kæfði neistann.' }
      ]
    }
  ],
  getFollowUpScene: (S) => {
    const p = S.playerName;
    const dIdx = Math.max(0, Math.min(5, (S.day || 1) - 1));
    const introsByOutcome = {
      relapse: [
        `„Þú ýttir mér allt of langt í dag, ${p}! Öxlin logar og ég lá bara uppi í rúmi. Þú ert ekkert skárri en yfirmaðurinn á Færibandinu!“`,
        `„Andskotinn, ${p}… öxlin gaf sig aftur í dag og hausinn er í graut. Við verðum að stilla álagið betur!“`,
        `„Úff ${p}… þetta fór yfir strikið í dag. Öxlin slær enn og mér líður eins og við séum komin aftur á byrjunarreit.“`,
        `„Þetta var of mikið í dag, ${p} — ég fann stinginn koma en náði ekki að stöðva mig í tæka tíð.“`,
        `„Ofálag aftur, ${p}… ég veit alveg að við reyndum okkar besta, en öxlin þoldi þetta bara ekki.“`,
        `„Ekki svona seint í vikunni, ${p}… öxlin sprakk í dag og ég kvíði hreinlega fyrir lokadeginum á morgun.“`
      ],
      zone_win: [
        `„Vá ${p}… ég fann alveg fyrir áskoruninni í dag en ég SPRAKK EKKI! Í fyrsta skipti síðan ég datt fannst mér ég vera rafvirki aftur.“`,
        `„Þetta var helvíti gott flæði í dag, ${p} — ég fann áreitið en hélt haus og kláraði verkið!“`,
        `„Mér líður eins og ég sé loksins farinn að ná tökum á taktinum, ${p} — góð áskorun án þess að öxlin springi.“`,
        `„Þótt dagurinn hafi reynt vel á þá fann ég alvöru kraft í dag, ${p}. Þetta er greinilega farið að skila sér.“`,
        `„Við vorum í alvöru gír í dag, ${p}! Ég þori loksins að treysta því að ég ráði við vinnudaginn.“`,
        `„Einn besti dagur vikunnar, ${p} — gott flæði og öxlin stóðst álagið!“`
      ],
      win: [
        `„Þetta gekk bara vonum framar í dag, ${p}! Það munar öllu þegar maður finnur rétta taktinn.“`,
        `„Við kláruðum daginn í ró og reglu, ${p} — öxlin þoldi þetta bara vel.“`,
        `„Stöðugur og góður dagur, ${p}. Ég finn að þetta mjakast allt í rétta átt.“`,
        `„Góð vakt í dag, ${p} — við héldum okkur innan marka og komumst alla leið.“`,
        `„Ég er sáttur við daginn, ${p} — ég hélt mínu striki án þess að keyra mig í kaf.“`,
        `„Fínn og öruggur dagur, ${p} — gott veganesti fyrir lokadaginn á morgun.“`
      ],
      engagement: [
        `„Ég náði ekki að klára allt í dag, ${p} — en ég sprakk ekki og það var samt gefandi að taka þátt.“`,
        `„Við tæmdum ekki allan listann í dag, ${p}, en ég fann samt raunverulegan tilgang í verkinu.“`,
        `„Stundum er nóg að mæta, virða mörkin og klára án bakslags — mér líður vel með daginn, ${p}.“`,
        `„Þetta var erfiður dagur, ${p}, en ég hélt ró minni og lærði mikið af því að stýra hraðanum.“`,
        `„Þótt dagurinn hafi ekki klárast 100% þá er ég stoltur af því að hafa hlustað á líkamann, ${p}.“`,
        `„Enginn sigur á blaði í dag, ${p}, en engin sprenging heldur — og ég fann samt gott flæði.“`
      ],
      safe_fail: [
        `„Þetta var alveg þægilegt í dag, ${p}… en mér líður samt eins og ekkert hafi gerst. Klukkan hérna á Færibandinu tifar.“`,
        `„Við fórum rosalega varlega í dag, ${p} — ég er ekki þreyttur, en mér finnst við ekki hafa færst mikið fram.“`,
        `„Svolítið flatur dagur, ${p}… við þurfum að þora aðeins meira ef þetta á að skila árangri.“`,
        `„Öruggur dagur svosem, ${p}, en mig vantaði neistann og alvöru áskorun í dag.“`,
        `„Við lékum mjög varlega í dag, ${p} — ég veit ekki hvort þetta dugar þegar vikan klárast.“`,
        `„Þetta var kannski aðeins of létt í dag, ${p} — á morgun þurfum við að setja meiri kraft í þetta.“`
      ]
    };
    const pool = introsByOutcome[S.lastOutcome] || introsByOutcome.win;
    const outcomeIntro = pool[dIdx] || pool[0];

    if (S.fuScene === 'day1_pride') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'thinking', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'anxious', text: '„Má ég segja þér eitt? Það er ekki bara öxlin. Ég hef alltaf verið sá sem lagar hluti fyrir alla aðra — nú get ég ekki einu sinni lyft verkfærakassanum mínum sjálfur. Mér líður eins og ég sé byrði.“' }
        ],
        choices: S.lastOutcome === 'relapse' ? [
          { label: '„Ég skal bara létta öll verkefnin á morgun svo þú þurfir ekki að reyna eins mikið.“', trust: -3, mood: 'thinking', resp: '„Ég vil heldur ekki sitja bara með hendur í skauti — ég vil bara að þú hlustir á mig!“' },
          { label: '„Þú hefur rétt fyrir þér — ég hlustaði ekki nógu vel og keyrði of hratt í dag. Við virðum mörkin þín og förum betur yfir þetta saman.“', trust: 5, unlockTraits: true, mood: 'thinking', resp: `„Ókei ${S.playerName}… ég treysti þér ekki alveg strax, en við skulum setjast niður og tala betur saman áður en morgundagurinn byrjar.“` },
          { label: '„Við höfum bara viku á Færibandinu — stundum verður maður bara að bíta á jaxlinn.“', trust: -12, mood: 'gruff', resp: '„Einmitt… ég sé að þú hlustar ekkert á mig. Ef öxlin springur aftur labba ég út.“' },
          { label: '„Það er skiljanlegt að þú sért pirraður eftir þennan dag — hvað í verkefnunum fór yfir strikið hjá þér?“', trust: 4, unlockTraits: true, mood: 'thinking', resp: '„Þú lætur mig gera hluti sem passa illa við mig og of mikið í einu. Við þurfum að tala betur saman áður en lengra er haldið.“' }
        ] : [
          { label: '„Þú mátt ekki hugsa svona neikvætt — þetta lagast allt fljótlega.“', trust: -3, mood: 'gruff', resp: '„Auðvelt að segja… það breytir ekki hvernig mér líður þegar ég get ekki lyft eigin verkfærum.“' },
          { label: '„Að þiggja aðlögun er ekki veikleiki — það er verkfæri til að ná sjálfstæðinu aftur.“', trust: 8, vol: 3, mood: 'interested', resp: '„Verkfæri… já, ég skil það tungumál. Ókei, förum yfir næstu skref fyrir morgundaginn.“' },
          { label: '„Allir lenda í áföllum — við þurfum bara að halda áfram á fullu svo tíminn renni ekki út.“', trust: -10, vol: -4, mood: 'gruff', resp: '„Já já… höldum bara færibandinu gangandi.“' },
          { label: '„Það er sárt að geta ekki verið sami stoð og stytta og áður. Hverju vilt þú breyta fyrst heima?“', trust: 7, env: 3, mood: 'interested', resp: '„Þessi óreiða og þunga vinnan á borðinu. Eigum við að skoða hvað við getum lagað fyrir morgundaginn?“' }
        ]
      };
    }
    if (S.fuScene === 'day2_gylfi') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'📞 GYLFI', cls:'gylfi', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'other', sender:'GYLFI', mood:'anxious',
            text: 'Blessaður Jónas! Heyrðu, það er allt á hvolfi hérna á verkstæðinu — tvö stór verkefni og okkur vantar mann á gólfið.' },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'anxious',
            text: 'Sæll Gylfi… ég er nú bara rétt nýbyrjaður í endurhæfingunni hérna á Færibandinu. Öxlin er enn mjög stíf.' },
          { sp:'📞 GYLFI', cls:'gylfi', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'other', sender:'GYLFI', mood:'anxious',
            text: 'Ertu ekki búinn að hvíla þig í fjóra mánuði? Maður getur ekki setið á bekknum endalaust.' },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'anxious',
            text: 'Iðjuþjálfinn minn segir að ég megi ekki lyfta þungu yfir axlarhæð strax — annars fari allt til baka.' },
          { sp:'📞 GYLFI', cls:'gylfi', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'other', sender:'GYLFI', mood:'anxious',
            text: 'Ja, alvöru rafvirkjar láta ekki smá skrámur stoppa sig! Ég þarf samt að vita fyrir vikulok hvort þú ætlir að vera með okkur eða ekki.' },
          { sp:'JÓNAS (LEGGUR Á)', cls:'', gylfi:false, mood:'anxious', text: `„…Hann heldur að ég sé bara latur, ${p}. Kannski á ég bara að mæta á morgun og þrauka í gegnum verkina áður en ég missi vinnuna?“` }
        ],
        choices: [
          { label: '„Kannski er bara best að þú mætir í einn dag og sýnir viljann, annars verður hann bara erfiðari.“', trust: -10, vol: -4, addPressureCurse: true, mood: 'anxious', resp: '„Já… kannski hef ég ekkert val. Ég kvíði samt svakalega fyrir því.“' },
          { label: '„Að harka yfir sársaukamörk tefur batann. Æfum saman hvernig þú setur Gylfa skýr mörk á þínum forsendum.“', trust: 10, vol: 4, unlockTraits: true, mood: 'thinking', resp: '„Já… ef ég sprengi öxlina núna þá kemst ég aldrei aftur í rafmagnið. Ég svara honum rólega þegar ég er tilbúinn.“' },
          { label: '„Hættu bara hjá honum — þú átt miklu betri yfirmann skilið en þetta.“', trust: -6, mood: 'gruff', resp: '„Það er ekkert svona einfalt. Ég hef unnið þarna í átta ár og þarf að borga reikninga.“' },
          { label: '„Hvernig væri að bjóða honum að skoða léttar teikningar heima fyrst — án þess að lyfta neinu?“', trust: 6, copm: 0.4, addPressureCurse: true, unlockTraits: true, mood: 'interested', resp: '„Sniðugt! Þá sér hann að ég er ekki að slæpast — þó ég finni alveg smá pressu við það.“' }
        ]
      };
    }
    if (S.fuScene === 'day3_bench') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: '„Ég gerði eitt skrítið í gærkvöldi — ég færði skrúfjárnin og mælitækin niður af efstu hillunni yfir á mitt vinnuborð. Bara það að þurfa ekki að lyfta hendinni upp yfir öxlina breytti öllu.“' },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: '„Þetta er kannski það sem þið kallið umhverfisaðlögun? Í stað þess að kenna sjálfum mér um, þá lagaði ég borðið!“' }
        ],
        choices: [
          { label: '„Já, gott mál, en við verðum að auka hraðann ef við ætlum að klára fyrir sunnudag.“', trust: -9, mood: 'gruff', resp: '„Jæja… ég var rétt að ná andanum og strax byrjar pressan aftur.“' },
          { label: '„Nákvæmlega! Þegar umhverfið vinnur með þér spararðu orku fyrir það sem skiptir þig máli.“', trust: 8, env: 4, unlockTraits: true, mood: 'interested', resp: '„Þetta meikar fáránlega mikið sens. Skoðum hvernig við aðlögum morgundaginn enn betur!“' },
          { label: '„Þú hefðir líka átt að henda öllu gamla draslinu í leiðinni svo borðið sé alveg tómt.“', trust: -3, mood: 'thinking', resp: '„Henda verkfærunum mínum?! Nei takk, ég vil ráða því sjálfur hvað fer og hvað verður.“' },
          { label: '„Frábært framtak hjá þér — eigum við líka að festa kvöldhvíldina svo venjan haldist alla vikuna?“', trust: 7, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Rétt hjá þér. Ég set símann frá mér fyrr í kvöld.“' }
        ]
      };
    }
    if (S.fuScene === 'day4_help') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'thinking', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'anxious', text: '„Ég lenti í einu óþægilegu í gærkvöldi — þungur pappakassi stíflaði geymsluna heima og ég gat ekki lyft honum einn án þess að rífa í öxlina. Ég neyddist til að banka hjá nágrannanum og biðja hann um hjálp.“' },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: '„Hann tók því bara vel, en mér fannst samt óþolandi að standa þar og horfa á annan lyfta fyrir mig. Hvernig venst maður því að biðja um aðstoð án þess að líða eins og aumingja?“' }
        ],
        choices: [
          { label: '„Þú hefðir bara átt að láta kassann vera — það er betra að gera ekkert en að biðja aðra.“', trust: -6, mood: 'gruff', resp: '„Já, láta bara draslið hlaðast upp þangað til ég kemst ekki inn í geymslu? Mjög hjálplegt.“' },
          { label: '„Að biðja um aðstoð við þungu lyftinguna svo þú getir sjálfur sinnt verkinu er snjöll orkuvernd — ekki uppgjöf.“', trust: 9, comm: 3, vol: 2, unlockTraits: true, mood: 'interested', resp: '„Að fá aðstoð við eina þunga skrefið til að geta klárað restina sjálfur… já, þannig séð er ég samt við stjórnvölinn.“' },
          { label: '„Á vinnustað vinna menn saman í teymi — af hverju ættu aðrar reglur að gilda heima hjá þér?“', trust: 7, comm: 3, unlockTraits: true, mood: 'interested', resp: '„Satt best að segja hef ég aldrei hugsað um þetta þannig. Ég hef oft hjálpað nágrönnum með rafmagnið án þess að hugsa mig tvisvar um.“' },
          { label: '„Þú ert nú bara of þrjóskur — þú verður að sætta þig við að þú getir ekki allt lengur.“', trust: -10, mood: 'gruff', resp: '„Þrjóskur?! Það er ekki eins og ég hafi beðið um að detta úr þessum stiga.“' }
        ]
      };
    }
    if (S.fuScene === 'day5_steady') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'thinking', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: `„Bara tveir dagar eftir á Færibandinu, ${S.playerName} — og á morgun þarf ég loksins að takast á við pressuna frá Gylfa fyrir alvöru.“` },
          { sp:'JÓNAS (34)', cls:'', mood:'anxious', text: '„Ég finn að rútínan og verkfæraborðið eru farin að virka miklu betur heima, en ég er enn smá stressaður fyrir því að svara Gylfa á morgun. Hverju eigum við að halda fast í?“' }
        ],
        choices: [
          { label: '„Höldum fast í mörkin þín og skýra áætlun — þú veist núna nákvæmlega hvað öxlin þolir við borðið.“', trust: 9, comm: 3, pat: 2, unlockTraits: true, mood: 'interested', resp: '„Já — ég er ekki að mæta tómhentur lengur. Ég veit hvað ég get og hvar mörkin liggja.“' },
          { label: '„Sparaðu orkuna í kvöld og verndaðu svefninn svo þú mætir skýr í slaginn við Gylfa á morgun.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: '„Skynsamlegt. Ég fer snemma að sofa í kvöld og klára þetta skýr í hausnum á morgun.“' },
          { label: '„Ef þú kvíðir svona mikið skaltu bara fresta því að tala við hann fram yfir helgi.“', trust: -5, mood: 'thinking', resp: '„Að fresta því lengur gerir kvíðann bara verri — ég þarf að klára þetta.“' },
          { label: '„Ekki hugsa of mikið — mættu bara og lofaðu honum fullri vinnu svo hann slaki á.“', trust: -11, mood: 'gruff', resp: '„Lofa fullri vinnu og sprengja öxlina aftur?! Nei takk!“' }
        ]
      };
    }
    if (S.fuScene === 'day4_radio') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'thinking', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: `„Veistu af hverju þetta gamla útvarp skiptir mig svona miklu máli, ${S.playerName}? Afi minn kenndi mér að lóða þegar ég var tíu ára. Hann gaf mér þetta útvarp áður en hann dó.“` },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: '„Í dag kveikti ég stutt á því — bara suð ennþá, en ljósið í tíðniskífunni kviknaði! Í fyrsta skipti í marga mánuði langar mig að vakna á morgun.“' }
        ],
        choices: [
          { label: '„Það er frábært! Reyndu þá bara að klára allt útvarpið í kvöld á meðan þú ert í gírnum.“', trust: -5, mood: 'anxious', resp: '„Bíddu… ef ég reyni að klára það allt í einu í kvöld þá sprengi ég öxlina aftur.“' },
          { label: '„Þetta er ástæðan fyrir því að við byrjuðum á útvarpinu en ekki bara teygjum — þetta skiptir þig raunverulegu máli.“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: '„Takk fyrir að berjast fyrir þessu við yfirmanninn á Færibandinu. Skoðum næsta skref!“' },
          { label: '„Stórt augnablik — höldum áfram í stuttum lotum svo öxlin þoli lóðunina á morgun.“', trust: 8, mot: 3, unlockTraits: true, mood: 'interested', resp: '„Sammála. Ég ætla ekki að klúðra þessu með flumbrugangi núna.“' },
          { label: '„Gaman að heyra, en gleymum ekki að miðvikuúttektin snýst líka um MOHO-tölurnar.“', trust: -8, mood: 'gruff', resp: '„Já einmitt… tölurnar. Stundum finnst mér þessi stofa bara hugsa um Excel-skjöl.“' }
        ]
      };
    }
    if (S.fuScene === 'day5_call_back') {
      const advDone = (S.advocacyDone || []).includes('adv_gylfi');
      const gylfiAcceptLine = advDone
        ? '…Hmm. Ég las reyndar skýrsluna frá iðjuþjálfanum þínum líka — þetta meikar sens. 50% í teikningum og borðvinnu, engir stigar í mánuð? Miklu betra en að missa þig alveg. Sjáumst á mánudaginn, félagi.'
        : '…Hmm. 50% í teikningum og borðvinnu, engir stigar í mánuð? Heyrðu — það hljómar satt best að segja miklu betur en að missa þig alveg. Sjáumst á mánudaginn, félagi.';
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: '„Heyrðu… ég ákvað að hringja sjálfur í Gylfa áðan áður en hann næði að stressa mig aftur. Svona fór símtalið:“' },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'thinking',
            text: 'Sæll Gylfi. Ég vildi hringja í þig sjálfur áður en vikan klárast svo við séum með allt á hreinu.' },
          { sp:'📞 GYLFI', cls:'gylfi', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'other', sender:'GYLFI', mood:'thinking',
            text: 'Jæja — ert þú þá loksins tilbúinn að mæta í fulla vinnu á mánudaginn?' },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'thinking',
            text: 'Nei, ekki 100% og engar stigaferðir fyrsta mánuðinn. Öxlin þolir það ekki ennþá og ég ætla ekki að sprengja hana aftur.' },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'interested',
            text: 'En ég get byrjað 50% næstu viku í raflagnateikningum, bilanaleit og léttri borðvinnu í axlarhæð. Ég þekki kerfin okkar betur en flestir.' },
          { sp:'📞 GYLFI', cls:'gylfi', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'other', sender:'GYLFI', mood:'interested',
            text: gylfiAcceptLine },
          { sp:'JÓNAS', cls:'', gylfi:true, phoneChat:true, phonePeer:'GYLFI', side:'client', sender:'JÓNAS', mood:'interested',
            text: 'Flott. Sjáumst klukkan níu á mánudaginn, Gylfi.' },
          { sp:'JÓNAS (BROSIR)', cls:'', gylfi:false, mood:'interested', text: `„Ég titraði smá í röddinni, ${p}, en ég stóð með sjálfum mér! Og hann virti það!“` }
        ],
        choices: [
          { label: '„Þú hefðir nú átt að ræða þetta við mig fyrst áður en þú hringdir í hann.“', trust: -7, mood: 'gruff', resp: '„Ég er fullorðinn maður — ég hélt markmiðið væri að ég yrði sjálfstæður?“' },
          { label: '„Þú tókst stjórnina sjálfur — það er mesti sigurinn í allri endurhæfingunni!“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: S.day >= 6 ? '„Nú er bara lokadagurinn á morgun — klárum þetta af krafti!“' : '„Nú er bara að klára síðustu tvo dagana af krafti!“' },
          { label: '„Geggjað — nú skulum við líka æfa hvernig þú heldur þessum mörkum þegar þú mætir á verkstæðið.“', trust: 9, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Rétt — ég læt hann ekki plata mig upp í stiga fyrsta daginn!“' },
          { label: '„Fínt, þá ættirðu kannski að geta farið í 100% starf eftir tvær vikur!“', trust: -4, mood: 'anxious', resp: '„Rólegur… byrjum bara á 50% og sjáum hvernig öxlin þolir það.“' }
        ]
      };
    }
    if (S.fuScene === 'day6_prep') {
      const radioLine = S.coreProjectDone
        ? '„Útvarpið hans afa spilar loksins aftur heima — ég á varla orð. Ef þú mættir velja eitt atriði til að fínstilla fyrir lokadaginn á morgun — hvað myndirðu leggja til?“'
        : S.coreProjectUnlocked
        ? '„Í kvöld ætla ég að vinna áfram í gamla útvarpinu í stuttri lotu. Ef þú mættir velja eitt atriði til að fínstilla fyrir lokadaginn á morgun — hvað myndirðu leggja til?“'
        : '„Í kvöld ætla ég að ganga frá verkfæraborðinu og fara yfir teikningarnar fyrir mánudaginn. Ef þú mættir velja eitt atriði til að fínstilla fyrir lokadaginn á morgun — hvað myndirðu leggja til?“';
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Á morgun er Dagur 7 — síðasti dagurinn minn hér á Færibandinu, ${S.playerName}. Ég trúi varla hversu langt við erum komin síðan á mánudaginn.“` },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: radioLine }
        ],
        choices: [
          { label: '„Látum þig meta hvað skiptir mestu (OSA) — stillum upp áætlun fyrir lokadaginn á þínum forsendum!“', trust: 10, vol: 4, unlockTraits: true, mood: 'interested', resp: '„Takk fyrir allt þessa viku. Sjáumst á lokadeginum á morgun!“' },
          { label: '„Verndum bara góðu rútínuna þína í kvöld svo þú mætir úthvíldur á lokadaginn.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: S.coreProjectUnlocked && !S.coreProjectDone ? '„Gott ráð — ég lóða stutt og hvíli svo öxlina.“' : '„Gott ráð — ég tek því rólega í kvöld og hvíli öxlina.“' },
          { label: '„Passaðu bara að ná útskriftarviðmiðunum á morgun svo yfirmaðurinn minn verði sáttur.“', trust: -7, mood: 'gruff', resp: '„Jæja… ég ætla samt fyrst og fremst að gera þetta fyrir sjálfan mig.“' },
          { label: '„Ég skal bara ákveða breytinguna fyrir þig svo þú þurfir ekki að hugsa um það.“', trust: -4, mood: 'thinking', resp: '„Nei, ég vil helst taka þátt í ákvörðuninni — ég þarf jú að lifa með þessu eftir morgundaginn.“' }
        ]
      };
    }
    if (S.coreProjectDone) {
      return {
        isGraduation: true,
        lines: [
          { sp:'JÓNAS (34 • MEÐ GAMLA ÚTVARPIÐ)', cls:'', mood:'interested', text: `„Heyrðu ${S.playerName}… ég kom með eitt með mér á skrifstofuna til þín í dag.“` },
          { sp:'📻 GAMLA ÚTVARPIÐ Á BORÐINU', cls:'', mood:'interested', text: '(Jónas setur gamla viðarútvarpið frá afa sínum á borðið og snýr kopartakkanum. Suðið hverfur og hlý, skýr tónlist fyllir litlu iðjuþjálfastofuna.)' },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Þegar ég labbaði hingað inn á Færibandið fyrir viku hélt ég að lífið mitt sem rafvirki væri búið. Þú sást manneskjuna, ekki bara öxlina. Takk fyrir mig, ${S.playerName}.“` }
        ],
        choices: [
          { label: '🏆 „Til hamingju með gull-útskriftina, Jónas — þú byggðir þetta upp sjálfur!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    if (S.coreProjectUnlocked) {
      return {
        isGraduation: true,
        lines: [
          { sp:'JÓNAS (34 • ÚTSKRIFTARDAGUR)', cls:'', mood:'interested', text: `„Heyrðu ${S.playerName}… ég náði ekki alveg að klára gamla útvarpið hans afa áður en vikan rann út, en ég er kominn vel af stað heima við vinnuborðið.“` },
          { sp:'📋 ÁÆTLUN & NÝR NEISTI', cls:'', mood:'interested', text: '(Jónas leggur teiknimöppu fyrir 50% endurkomu hjá Gylfa á borðið og brosir rólega.)' },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Þú hjálpaðir mér að finna aftur ástæðuna til að mæta að borðinu — og að þora að stoppa áður en öxlin springur. Takk fyrir vikuna, ${S.playerName}.“` }
        ],
        choices: [
          { label: '🎓 „Til hamingju með útskriftina, Jónas — þú byggðir þetta upp sjálfur!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    return {
      isGraduation: true,
      lines: [
        { sp:'JÓNAS (34 • ÚTSKRIFTARDAGUR)', cls:'', mood:'interested', text: `„Heyrðu ${S.playerName}… ég vildi bara þakka þér almennilega áður en ég geng út af Færibandinu.“` },
        { sp:'📋 ENDURKOMUÁÆTLUN Á BORÐINU', cls:'', mood:'interested', text: '(Jónas leggur snyrtilega raflagnateiknimöppu og 50% vinnuáætlun fyrir verkstæðið hjá Gylfa á skrifborðið.)' },
        { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Öxlin þolir borðvinnuna, ég er með skýrt plan á mánudaginn og ég kann loksins að setja mörk og stoppa áður en ég spring. Takk fyrir faglega aðstoð, ${S.playerName}.“` }
      ],
      choices: [
        { label: '🎓 „Til hamingju með útskriftina, Jónas — gangi þér vel á mánudaginn!“ ▶', finishGrad: true, gold: true }
      ]
    };
  }
};
