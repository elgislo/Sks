// ============================================================================
// SKJÓLSTÆÐINGUR: ARNAR (24 ára, fyrrverandi handboltamaður í endurhæfingu)
// Teikning: 16-bita Canvas pixlamyndir af Arnari (andlit, viðtal, verkstæði) og Bergi þjálfara.
// Gögnin eru í data.js, sem hlaðast þarf á eftir þessari skrá.
// ============================================================================

function drawArnar(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#151822';
  const sk = '#f1c49d', sh = '#d29b72', hi = '#fad8ba';
  const hair = '#e6b422', hairHi = '#fde68a', hairSh = '#b48212';
  const suit = '#1e3a6e', suitSh = '#13264a', suitHi = '#2e5499';
  const stripeW = '#f8fafc', stripeR = '#dc2626', zip = '#cbd5e1';
  const isPep = (mood === 'happy' || mood === 'flow');
  const isDoom = (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail' || mood === 'gruff' || mood === 'angry');

  // Bakgrunns-anime-orkugeislar þegar hann er í ofurpeppi ('happy' / 'flow')!
  if (isPep) {
    p(2, 2, 12, 2, '#facc15'); p(4, 5, 8, 2, '#fde047');
    p(50, 2, 12, 2, '#facc15'); p(52, 5, 8, 2, '#fde047');
    p(1, 22, 9, 2, '#fde047'); p(54, 22, 9, 2, '#fde047');
    p(3, 32, 7, 2, '#f59e0b'); p(54, 32, 7, 2, '#f59e0b');
  } else if (isDoom) {
    // Dramatískt dökkblátt anime-skuggahorn bak við höfuð
    p(4, 2, 56, 38, 'rgba(15, 23, 42, 0.28)');
  }

  // Búkur & dökkblár Henson jogging-galli (með hvítum & rauðum röndum + rennilás)
  p(9, 41, 46, 23, out);
  p(11, 43, 42, 21, suit);
  p(11, 45, 7, 19, suitSh); p(46, 45, 7, 19, suitSh);
  // Ermarandir (hvít/rauð/hvít Henson-rönd báðum megin)
  p(12, 44, 2, 20, stripeW); p(14, 44, 2, 20, stripeR); p(16, 44, 2, 20, stripeW);
  p(46, 44, 2, 20, stripeW); p(48, 44, 2, 20, stripeR); p(50, 44, 2, 20, stripeW);
  // Bringuljósmyndun & hár kragi + silfurrennilás í miðju
  p(21, 44, 5, 19, suitHi); p(38, 44, 5, 19, suitHi);
  p(24, 40, 16, 6, out); p(26, 41, 12, 4, suitHi);
  p(30, 43, 4, 21, out); p(31, 43, 2, 21, zip);
  p(30, 46, 4, 2, '#f8fafc');
  // Háls
  p(26, 34, 12, 9, out); p(28, 34, 8, 8, sh);
  // Andlit (íþróttaleg kjálkalína)
  p(18, 15, 28, 22, out);
  p(20, 17, 24, 18, sk);
  p(20, 17, 4, 18, hi);
  p(20, 32, 24, 3, sh);
  // Eyru
  p(16, 22, 3, 6, out); p(17, 23, 2, 4, sk);
  p(45, 22, 3, 6, out); p(45, 23, 2, 4, sk);

  // Anime-doom skuggalínur efst yfir enni og augum þegar hann hrynur í núll!
  if (isDoom) {
    p(20, 17, 24, 8, 'rgba(30, 41, 59, 0.34)');
    for (let sx = 21; sx <= 42; sx += 3) p(sx, 17, 1, 9, '#334155');
  }

  // Anime-ljóst hár sem stendur hátt upp í odda!
  p(14, 10, 36, 11, out);
  p(18, 4, 8, 8, out); p(27, 2, 10, 10, out); p(38, 5, 8, 8, out);
  p(12, 13, 6, 6, out); p(46, 13, 6, 6, out);
  p(16, 11, 32, 8, hair);
  p(20, 6, 6, 7, hair); p(29, 4, 7, 9, hair); p(39, 7, 6, 6, hair);
  p(14, 14, 5, 4, hairSh); p(45, 14, 5, 4, hairSh);
  p(21, 6, 4, 3, hairHi); p(30, 5, 5, 3, hairHi); p(40, 8, 3, 2, hairHi);
  // Toppur yfir enni (oddar)
  p(20, 17, 5, 4, hair); p(27, 17, 6, 3, hairHi); p(36, 17, 6, 4, hair);

  // Augu (björt blá anime-augu; glampastjörnur í peppi, tómur doom-svipur í hruni!)
  if (blink) {
    p(23, 25, 6, 2, out); p(35, 25, 6, 2, out);
  } else {
    p(23, 22, 6, 5, '#f8fafc'); p(35, 22, 6, 5, '#f8fafc');
    p(25, 23, 3, 4, isDoom ? '#334155' : '#1d4ed8');
    p(37, 23, 3, 4, isDoom ? '#334155' : '#1d4ed8');
    p(26, 24, 2, 2, '#0f172a'); p(38, 24, 2, 2, '#0f172a');
    if (!isDoom) {
      p(25, 23, 1, 1, '#ffffff'); p(37, 23, 1, 1, '#ffffff');
      if (isPep) { p(27, 25, 1, 1, '#fde047'); p(39, 25, 1, 1, '#fde047'); }
    }
    if (mood === 'tired') {
      p(23, 22, 6, 2, sh); p(35, 22, 6, 2, sh);
    }
  }

  // Augabrúnir & svipbrigði (Arnar verður aldrei reiður — 1000% pepp eða skuggahorn!)
  if (isPep || mood === 'interested') {
    p(22, 19, 7, 2, hairSh); p(35, 19, 7, 2, hairSh);
    // Risastórt glampandi bros
    p(25, 29, 14, 4, out); p(24, 28, 2, 2, out); p(38, 28, 2, 2, out);
    p(26, 30, 12, 2, '#ffffff');
    if (isPep) {
      // Stjörnuglampar báðum megin!
      p(6, 10, 7, 1, '#fde047'); p(9, 7, 1, 7, '#fde047'); p(9, 10, 1, 1, '#ffffff');
      p(51, 12, 7, 1, '#fde047'); p(54, 9, 1, 7, '#fde047'); p(54, 12, 1, 1, '#ffffff');
    }
  } else if (isDoom) {
    p(22, 20, 6, 1, hairSh); p(26, 19, 3, 1, hairSh);
    p(36, 20, 6, 1, hairSh); p(35, 19, 3, 1, hairSh);
    p(27, 31, 10, 2, out); p(26, 32, 2, 2, out); p(36, 32, 2, 2, out);
    p(47, 17, 3, 6, '#38bdf8'); p(48, 18, 1, 3, '#e0f2fe');
  } else if (mood === 'thinking') {
    p(22, 20, 7, 2, hairSh); p(35, 18, 7, 2, hairSh);
    p(28, 31, 8, 2, out);
  } else {
    p(22, 20, 7, 2, hairSh); p(35, 20, 7, 2, hairSh);
    p(27, 31, 10, 2, out); p(26, 30, 2, 1, out); p(36, 30, 2, 1, out);
  }
  // Nef
  p(31, 26, 2, 3, sh);
}

// Aukapersóna: Bergur þjálfari (64×64 símtalsportrett — sköllóttur, bumba, yfirvaraskegg,
// flauta um hálsinn & ALVEG EINS dökkblár Henson jogging-galli og Arnar!)
function drawBergurThjalfari(cv) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#151822', sk = '#ecc7a8', sh = '#c99773', hi = '#fae0c8';
  const grey = '#94a3b8', greyDk = '#64748b';
  const suit = '#1e3a6e', suitSh = '#13264a', suitHi = '#2e5499';
  const stripeW = '#f8fafc', stripeR = '#dc2626', zip = '#cbd5e1';

  // Breiður búkur & bumba í ALVEG EINS Henson jogging-galla!
  p(6, 40, 52, 24, out);
  p(8, 42, 48, 22, suit);
  p(8, 45, 7, 19, suitSh); p(49, 45, 7, 19, suitSh);
  // Eins hvít/rauð/hvít Henson-ermarönd báðum megin
  p(9, 43, 2, 21, stripeW); p(11, 43, 2, 21, stripeR); p(13, 43, 2, 21, stripeW);
  p(49, 43, 2, 21, stripeW); p(51, 43, 2, 21, stripeR); p(53, 43, 2, 21, stripeW);
  // Bumbuljósmyndun & rennilás
  p(20, 48, 24, 14, suitHi);
  p(30, 41, 4, 23, out); p(31, 41, 2, 23, zip);
  // Rauð flautusnúra & silfurflauta um hálsinn!
  p(25, 41, 2, 9, stripeR); p(37, 41, 2, 9, stripeR);
  p(27, 49, 10, 2, stripeR);
  p(29, 51, 7, 4, out); p(30, 52, 5, 2, '#e2e8f0'); p(33, 51, 2, 2, '#94a3b8');

  // Háls (stuttur og þykkur)
  p(24, 34, 16, 9, out); p(26, 34, 12, 8, sh);

  // Sköllótt höfuð & gljái efst á kollinum
  p(17, 10, 30, 27, out);
  p(19, 12, 26, 23, sk);
  p(19, 31, 26, 4, sh);
  p(23, 13, 10, 3, hi); p(25, 14, 5, 2, '#fff7ed');
  // Grátt hár á hliðum við gagnaugu
  p(17, 18, 4, 9, out); p(18, 19, 3, 7, grey);
  p(43, 18, 4, 9, out); p(43, 19, 3, 7, grey);

  // Þykkar ákveðnar augabrúnir & hvöss augu
  p(21, 20, 9, 2, greyDk); p(34, 20, 9, 2, greyDk);
  p(23, 23, 5, 3, '#fff'); p(25, 24, 2, 2, out);
  p(36, 23, 5, 3, '#fff'); p(37, 24, 2, 2, out);
  // Nef & þétt grátt yfirvaraskegg
  p(30, 25, 4, 4, sh);
  p(24, 29, 16, 4, out); p(25, 30, 14, 2, grey); p(27, 30, 10, 1, '#cbd5e1');
  p(28, 33, 8, 2, out);

  // Sími við eyra
  p(10, 23, 6, 14, out); p(11, 24, 4, 12, '#334155'); p(12, 25, 2, 4, '#38bdf8');
}

// Stór pixel-art Arnar (frá mjöðm og upp) fyrir full-screen viðtal & COPM
function drawArnarVn(c, W, H, mood = 'tired', vm = 'mobile', blink = false, vnOpts = {}) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const isCompactBanner = H <= 104;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  const out = '#141722';
  const sk = '#f1c49d', skSh = '#d29b72', skHi = '#fad8ba';
  const hair = '#e6b422', hairHi = '#fde68a', hairSh = '#b48212';
  const suit = '#1e3a6e', suitSh = '#13264a', suitHi = '#2e5499';
  const stripeW = '#f8fafc', stripeR = '#dc2626', zip = '#cbd5e1';
  const isPep = (mood === 'happy' || mood === 'flow');
  const isDoom = (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail' || mood === 'gruff' || mood === 'angry');

  if (isCompactBanner) {
    const ox = Math.round(W * 0.5) - 36;
    const oy = H - 96;
    if (isPep) {
      p(ox - 12, oy + 14, 16, 3, '#facc15'); p(ox + 68, oy + 14, 16, 3, '#facc15');
      p(ox - 6, oy + 26, 12, 2, '#fde047'); p(ox + 66, oy + 26, 12, 2, '#fde047');
    }
    p(ox + 8, oy + 46, 56, 58, out); p(ox + 10, oy + 48, 52, 56, suit);
    p(ox + 12, oy + 48, 2, 54, stripeW); p(ox + 14, oy + 48, 2, 54, stripeR); p(ox + 16, oy + 48, 2, 54, stripeW);
    p(ox + 54, oy + 48, 2, 54, stripeW); p(ox + 56, oy + 48, 2, 54, stripeR); p(ox + 58, oy + 48, 2, 54, stripeW);
    p(ox + 34, oy + 46, 4, 58, out); p(ox + 35, oy + 48, 2, 56, zip);
    p(ox + 29, oy + 37, 14, 11, out); p(ox + 31, oy + 37, 10, 9, skSh);
    p(ox + 20, oy + 14, 32, 26, out); p(ox + 22, oy + 16, 28, 22, sk); p(ox + 22, oy + 34, 28, 4, skSh);
    if (isDoom) {
      p(ox + 22, oy + 16, 28, 9, 'rgba(30, 41, 59, 0.35)');
      for (let sx = 24; sx <= 48; sx += 4) p(ox + sx, oy + 16, 1, 10, '#334155');
    }
    p(ox + 16, oy + 8, 40, 12, out);
    p(ox + 21, oy + 3, 9, 8, out); p(ox + 32, oy + 1, 10, 9, out); p(ox + 43, oy + 4, 9, 8, out);
    p(ox + 18, oy + 10, 36, 9, hair);
    p(ox + 23, oy + 5, 6, 7, hair); p(ox + 34, oy + 3, 7, 8, hair); p(ox + 45, oy + 6, 6, 6, hair);
    p(ox + 25, oy + 6, 4, 3, hairHi); p(ox + 35, oy + 4, 5, 3, hairHi);
    if (blink) { p(ox + 26, oy + 25, 7, 2, out); p(ox + 39, oy + 25, 7, 2, out); }
    else {
      p(ox + 26, oy + 23, 7, 5, '#f8fafc'); p(ox + 39, oy + 23, 7, 5, '#f8fafc');
      p(ox + 28, oy + 24, 3, 4, isDoom ? '#334155' : '#1d4ed8');
      p(ox + 41, oy + 24, 3, 4, isDoom ? '#334155' : '#1d4ed8');
    }
    p(ox + 25, oy + 20, 8, 2, hairSh); p(ox + 39, oy + 20, 8, 2, hairSh);
    p(ox + 30, oy + 33, 12, 2, out);
    if (isPep) {
      p(ox + 31, oy + 33, 10, 2, '#fff');
      p(ox + 6, oy + 10, 7, 1, '#fde047'); p(ox + 9, oy + 7, 1, 7, '#fde047');
    } else if (isDoom) {
      p(ox + 50, oy + 16, 3, 6, '#7dd3fc');
    }
    return;
  }

  const dx = pc ? 26 : (tab ? 42 : 0);
  const dy = pc ? -6 : (tab ? 26 : 0);
  const j = (x, y, w, h, col) => p(x + dx, y + dy, w, h, col);

  // Anime-orkugeislar á bak við Arnar þegar hann er í 1000% peppi!
  if (isPep) {
    j(14, 40, 34, 4, '#facc15'); j(168, 40, 34, 4, '#facc15');
    j(22, 62, 28, 3, '#fde047'); j(166, 62, 28, 3, '#fde047');
    j(12, 96, 30, 4, '#f59e0b'); j(174, 96, 30, 4, '#f59e0b');
    j(32, 16, 20, 3, '#fde047'); j(164, 16, 20, 3, '#fde047');
  } else if (isDoom) {
    // Dramatískar lóðréttar doom-línur í bakgrunni efst!
    for (let bx = 26; bx <= 188; bx += 14) j(bx, 10, 3, 68, 'rgba(30, 41, 59, 0.34)');
  }

  // Breiðar íþróttaaxlir & dökkblár Henson jogging-galli
  j(30, 136, 156, 242, out);
  j(34, 140, 148, 238, suit);
  j(34, 140, 18, 238, suitSh);
  j(164, 140, 18, 238, suitSh);
  j(68, 144, 24, 230, suitHi);
  j(124, 144, 24, 230, suitHi);
  // Klassískar Henson-ermarandir (hvít/rauð/hvít)
  j(36, 144, 5, 232, stripeW); j(41, 144, 6, 232, stripeR); j(47, 144, 5, 232, stripeW);
  j(164, 144, 5, 232, stripeW); j(169, 144, 6, 232, stripeR); j(175, 144, 5, 232, stripeW);
  // Handleggjalínur & íþróttatöskureim
  j(62, 186, 4, 190, out);
  j(150, 186, 4, 190, out);
  j(132, 142, 14, 150, '#1e293b');
  j(136, 142, 6, 150, '#475569');
  // Hár kragi með hvítri brún & silfurrennilás niður miðjuna
  j(80, 130, 56, 22, out);
  j(84, 134, 48, 16, suitHi);
  j(84, 134, 48, 3, stripeW);
  j(103, 144, 10, 234, out);
  j(106, 144, 4, 234, zip);
  j(104, 154, 8, 5, '#f8fafc');
  // Lítill hvítur/rauður liðskjöldur á brjóstkassa
  j(126, 168, 16, 16, out); j(128, 170, 12, 12, stripeW); j(130, 172, 8, 8, stripeR); j(132, 174, 4, 4, suit);

  // Háls
  j(90, 112, 36, 24, out);
  j(94, 114, 28, 20, skSh);
  j(94, 120, 28, 8, sk);

  // Eyru
  j(64, 72, 10, 22, out); j(67, 76, 6, 14, sk);
  j(142, 72, 10, 22, out); j(143, 76, 6, 14, sk);

  // Andlit
  j(72, 46, 72, 74, out);
  j(76, 50, 64, 66, sk);
  j(76, 50, 12, 66, skHi);
  j(76, 104, 64, 12, skSh);

  // Klassískar blágráar anime-skuggalínur efst á andliti þegar hann hrynur í núll!
  if (isDoom) {
    j(76, 50, 64, 26, 'rgba(30, 41, 59, 0.34)');
    for (let sx = 80; sx <= 136; sx += 7) j(sx, 50, 2, 28, '#334155');
  }

  // Anime-ljóst hár upp í loftið (stórir oddar!)
  j(62, 30, 92, 30, out);
  j(70, 10, 24, 26, out); j(96, 2, 28, 32, out); j(124, 12, 24, 24, out);
  j(52, 38, 18, 22, out); j(146, 38, 18, 22, out);
  j(66, 34, 84, 22, hair);
  j(74, 14, 18, 24, hair); j(100, 6, 20, 30, hair); j(128, 16, 16, 22, hair);
  j(56, 42, 14, 16, hairSh); j(146, 42, 14, 16, hairSh);
  j(78, 16, 10, 8, hairHi); j(104, 10, 12, 10, hairHi); j(130, 18, 10, 7, hairHi);
  // Hártoppar yfir enni
  j(76, 52, 14, 12, hair); j(96, 52, 18, 10, hairHi); j(122, 52, 16, 12, hair);

  // Björt blá anime-augu
  if (blink) {
    j(84, 78, 18, 4, out);
    j(114, 78, 18, 4, out);
  } else {
    j(84, 72, 18, 12, '#f8fafc');
    j(114, 72, 18, 12, '#f8fafc');
    j(89, 74, 9, 10, isDoom ? '#334155' : '#1d4ed8');
    j(118, 74, 9, 10, isDoom ? '#334155' : '#1d4ed8');
    j(91, 77, 5, 5, '#0f172a');
    j(120, 77, 5, 5, '#0f172a');
    if (!isDoom) {
      j(90, 75, 3, 3, '#ffffff');
      j(119, 75, 3, 3, '#ffffff');
      if (isPep) { j(94, 80, 3, 3, '#fde047'); j(123, 80, 3, 3, '#fde047'); }
    }
    if (mood === 'tired') {
      j(84, 72, 18, 3, skSh);
      j(114, 72, 18, 3, skSh);
    }
  }

  // Nef
  j(105, 84, 6, 9, skSh);
  j(104, 92, 8, 2, out);

  // Svipbrigði ('happy' = 1000% anime-pepp; doom = dramatískt skuggahorn!)
  if (isPep || mood === 'interested') {
    j(82, 64, 20, 4, hairSh); j(114, 64, 20, 4, hairSh);
    j(90, 99, 36, 9, out);
    j(86, 95, 5, 6, out); j(125, 95, 5, 6, out);
    j(93, 101, 30, 5, '#ffffff');
    if (isPep) {
      j(34, 24, 18, 4, '#fde047'); j(41, 17, 4, 18, '#fde047'); j(41, 24, 4, 4, '#ffffff');
      j(160, 28, 16, 4, '#fde047'); j(166, 22, 4, 16, '#fde047'); j(166, 28, 4, 4, '#ffffff');
    }
  } else if (isDoom) {
    j(82, 67, 16, 3, hairSh); j(94, 64, 7, 3, hairSh);
    j(118, 67, 16, 3, hairSh); j(115, 64, 7, 3, hairSh);
    j(94, 103, 28, 4, out);
    j(90, 106, 5, 4, out); j(121, 106, 5, 4, out);
    j(138, 56, 6, 13, '#38bdf8');
    j(139, 58, 2, 5, '#e0f2fe');
  } else if (mood === 'thinking') {
    j(82, 67, 20, 4, hairSh); j(114, 63, 20, 4, hairSh);
    j(97, 104, 22, 3, out);
  } else {
    j(82, 66, 20, 4, hairSh); j(114, 66, 20, 4, hairSh);
    j(96, 103, 24, 4, out);
    j(93, 101, 4, 2, out); j(119, 101, 4, 2, out);
  }
}

// Arnar við vinnuborðið á spilaborðinu
function drawArnarWorkshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false) {
  const sc = benchY < 50 ? 0.68 : benchY < 75 ? 0.85 : 1.05;
  const ox = Math.round(W - 64 * sc - 8);
  const oy = Math.round(benchY - 56 * sc);
  const p = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(ox + x * sc), Math.round(oy + y * sc), Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)));
  };
  const out = '#141722', sk = '#f1c49d', sh = '#d29b72';
  const hair = '#e6b422', hairHi = '#fde68a', hairSh = '#b48212';
  const suit = '#1e3a6e', suitSh = '#13264a';
  const isPep = (mood === 'happy' || mood === 'flow');
  const isDoom = (mood === 'anxious' || mood === 'stress' || mood === 'fail' || mood === 'gruff');

  // Orkugeislar í peppi
  if (isPep) {
    p(3, 12, 9, 2, '#facc15'); p(56, 12, 9, 2, '#facc15');
    p(5, 22, 7, 2, '#fde047'); p(56, 22, 7, 2, '#fde047');
  }

  // Búkur í dökkbláum Henson-galla m/ hvítum & rauðum ermaröndum + rennilás
  p(9, 40, 50, 36, out);
  p(11, 42, 46, 34, suit);
  p(11, 46, 6, 30, suitSh); p(51, 46, 6, 30, suitSh);
  p(12, 43, 2, 32, '#f8fafc'); p(14, 43, 2, 32, '#dc2626');
  p(52, 43, 2, 32, '#dc2626'); p(54, 43, 2, 32, '#f8fafc');
  p(32, 40, 4, 34, out); p(33, 42, 2, 32, '#cbd5e1');

  // Háls & andlit
  p(27, 32, 14, 10, out); p(29, 32, 10, 9, sh);
  p(19, 12, 30, 23, out); p(21, 14, 26, 19, sk); p(21, 29, 26, 4, sh);

  if (isDoom) {
    p(21, 14, 26, 8, 'rgba(30, 41, 59, 0.35)');
    for (let sx = 23; sx <= 44; sx += 4) p(sx, 14, 1, 9, '#334155');
  }

  // Spiky ljóst anime-hár
  p(15, 7, 38, 10, out);
  p(20, 2, 8, 7, out); p(30, 0, 9, 8, out); p(40, 3, 8, 7, out);
  p(17, 9, 34, 7, hair);
  p(22, 4, 5, 6, hair); p(32, 2, 6, 7, hair); p(42, 5, 5, 5, hair);
  p(23, 5, 3, 2, hairHi); p(33, 3, 4, 2, hairHi);

  if (blink) {
    p(25, 22, 6, 2, out); p(37, 22, 6, 2, out);
  } else {
    p(25, 20, 6, 4, '#f8fafc'); p(37, 20, 6, 4, '#f8fafc');
    p(27, 21, 3, 3, isDoom ? '#334155' : '#1d4ed8');
    p(39, 21, 3, 3, isDoom ? '#334155' : '#1d4ed8');
  }

  if (isPep || mood === 'interested') {
    p(24, 17, 7, 2, hairSh); p(37, 17, 7, 2, hairSh);
    p(27, 29, 14, 3, out); p(28, 29, 12, 2, '#fff');
    p(8, 6, 7, 1, '#fde047'); p(11, 3, 1, 7, '#fde047');
    p(52, 9, 7, 1, '#fde047'); p(55, 6, 1, 7, '#fde047');
  } else if (isDoom) {
    p(24, 18, 7, 2, hairSh); p(37, 18, 7, 2, hairSh);
    p(29, 30, 10, 2, '#7f1d1d');
    p(46, 14, 3, 6, '#38bdf8'); p(16, 14, 3, 6, '#38bdf8');
  } else if (mood === 'tired') {
    p(24, 18, 7, 2, hairSh); p(37, 18, 7, 2, hairSh);
    p(30, 30, 8, 2, out);
  } else {
    p(24, 18, 7, 2, hairSh); p(37, 18, 7, 2, hairSh);
    p(29, 30, 10, 2, out);
  }
}
