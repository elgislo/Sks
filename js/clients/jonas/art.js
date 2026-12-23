// ============================================================================
// SKJÓLSTÆÐINGUR: JÓNAS (34 ára, rafvirki)
// Teikning: spritesheet og varateikningar (andlit, viðtal, verkstæði) og Gylfi.
// Gögnin eru í data.js, sem hlaðast þarf á eftir þessari skrá.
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

// Jónas í Stiganum: 11 rammar 32×32 í einni röð (röðin er skýrð við rammi() í copm_stigi.js).
// Unnið úr "Asperite vinnumappa/Jonas sprite sheet.png".
const JONAS_STIGI_SHEET = (() => {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.src = 'assets/jonas_stigi.png';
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

// Nýi eflingartíminn: Jónas í fullri 128×128 upplausn (1:1 við Aseprite) við borðið.
// (cx, baseY) = miðja og neðri brún myndarinnar; borðið hylur neðsta hlutann.
// Skilar false ef myndin er ekki hlaðin, þá notar vélin andlitsmyndina.
function drawJonasEfFigure(c, cx, baseY, mood = 'thinking', blink = false) {
  return drawJonasSheet(c, mood, blink, Math.round(cx - 64), Math.round(baseY - 128), 128, 128, false);
}

function drawJonas(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d'), n = cv.width; c.clearRect(0, 0, n, cv.height);
  // Stærri strigi en 64: myndin 1:1, engum pixlum sleppt. Stærðin ræður hve mikið sést utan um andlitið
  if (n > 64 && JONAS_SHEET && JONAS_SHEET.complete && JONAS_SHEET.naturalWidth) {
    c.drawImage(JONAS_SHEET, getJonasSheetFrame(mood, blink, true) * 128 + 64 - (n >> 1), Math.min(10, 128 - n), n, n, 0, 0, n, n); return;
  }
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
      const dy = vnOpts && vnOpts.hofudY != null
        ? vnOpts.hofudY
        : vnOpts && vnOpts.overlayMode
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
