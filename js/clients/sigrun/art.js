// ============================================================================
// SKJÓLSTÆÐINGUR: SIGRÚN (46 ára, grunnskólakennari og móðir)
// Teikning: 16-bita Canvas pixlamyndir af Sigrúnu (andlit, viðtal, verkstæði) og Gróu.
// Gögnin eru í data.js, sem hlaðast þarf á eftir þessari skrá.
// ============================================================================

function drawSigrun(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#191314';
  const sk = '#f4cfb3', sh = '#d7a889', hi = '#fbe3cf';
  const hair = '#6b4228', hairHi = '#8a5837', hairSh = '#4a2b18';
  const card = '#7c243a', cardSh = '#591628', cardHi = '#9b324c';
  const blouse = '#f5eedf', scarf = '#d98a5f', scarfDot = '#f6d27a';

  // Laus hárhnútur / snúður efst & bak við höfuð
  p(22, 4, 20, 10, out); p(24, 6, 16, 7, hair); p(26, 7, 10, 3, hairHi);
  // Búkur & vínrauð prjónakofta yfir ljósri blússu
  p(10, 41, 44, 23, out); p(12, 43, 40, 21, card);
  p(12, 49, 6, 15, cardSh); p(46, 49, 6, 15, cardSh);
  p(18, 44, 4, 18, cardHi);
  p(22, 42, 20, 22, out); p(24, 43, 16, 21, blouse);
  // Lítill hlýr klútur í hálsmáli
  p(24, 42, 16, 6, out); p(25, 43, 14, 4, scarf);
  p(27, 44, 2, 2, scarfDot); p(34, 44, 2, 2, scarfDot);
  p(29, 47, 6, 5, scarf);
  // Koftuhnappar
  p(22, 50, 2, 2, '#d8b46c'); p(22, 56, 2, 2, '#d8b46c');
  // Háls
  p(26, 35, 12, 9, out); p(28, 35, 8, 8, sh);
  // Andlit & hár á hliðum
  p(16, 13, 32, 25, out);
  p(18, 15, 28, 21, hairSh);
  p(20, 15, 24, 21, sk);
  p(20, 15, 4, 21, hi);
  p(20, 32, 24, 4, sh);
  // Hár yfir enni & lokkar
  p(16, 9, 32, 11, out); p(18, 11, 28, 8, hair);
  p(20, 11, 20, 3, hairHi);
  p(18, 17, 4, 15, hair); p(42, 17, 4, 15, hair);
  p(22, 17, 5, 3, hair); p(37, 17, 5, 3, hair);
  // Kinnroði (hlýr svipur)
  p(21, 29, 3, 2, '#e8a598'); p(40, 29, 3, 2, '#e8a598');

  // Augu (engin gleraugu!)
  if (blink) {
    p(23, 25, 6, 2, out); p(35, 25, 6, 2, out);
  } else {
    p(23, 23, 6, 4, '#f8fafc'); p(35, 23, 6, 4, '#f8fafc');
    p(25, 24, 3, 3, '#2d4a3e'); p(37, 24, 3, 3, '#2d4a3e');
    p(25, 24, 1, 1, '#ffffff'); p(37, 24, 1, 1, '#ffffff');
    if (mood === 'tired' || mood === 'gruff' || mood === 'angry') {
      p(23, 23, 6, 2, sh); p(35, 23, 6, 2, sh);
      p(23, 28, 6, 1, '#a97e68'); p(35, 28, 6, 1, '#a97e68');
    }
  }

  // Augabrúnir & svipbrigði
  if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    p(22, 21, 6, 1, out); p(26, 20, 3, 1, out);
    p(36, 21, 6, 1, out); p(35, 20, 3, 1, out);
    p(46, 18, 2, 4, '#38bdf8');
  } else if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(22, 20, 7, 1, out); p(35, 20, 7, 1, out);
  } else if (mood === 'thinking') {
    p(22, 21, 7, 1, out); p(35, 19, 7, 1, out);
  } else {
    p(22, 21, 7, 1, out); p(35, 21, 7, 1, out);
  }

  // Nef & munnur
  p(31, 26, 2, 3, sh);
  if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(27, 32, 10, 2, out); p(26, 31, 2, 1, out); p(36, 31, 2, 1, out);
    p(28, 33, 8, 1, '#fff');
  } else if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    p(29, 33, 6, 2, out); p(28, 34, 1, 1, out); p(35, 34, 1, 1, out);
  } else if (mood === 'gruff' || mood === 'angry') {
    p(28, 33, 8, 2, out); p(27, 34, 2, 1, out); p(35, 34, 2, 1, out);
  } else {
    // Kurteist, svolítið þreytt hálfbros
    p(28, 33, 8, 1, out); p(27, 32, 2, 1, out); p(35, 32, 2, 1, out);
  }
}

// Aukapersóna: Gróa tengdamóðir (64×64 símtalsportrett — silfurgrátt permanent, engin gleraugu, strangur svipur, perlufesti!)
function drawGroa(cv) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#191314', sk = '#ebd0b8', sh = '#caa587';
  const hair = '#aeb8c4', hairHi = '#d8e0e8', hairSh = '#7c8794';
  const top = '#4c2c57', topSh = '#341c3d';

  // Búkur, dökkfjólublá peysa & perlufesti
  p(9, 42, 46, 22, out); p(11, 44, 42, 20, top);
  p(11, 48, 6, 16, topSh); p(47, 48, 6, 16, topSh);
  p(25, 35, 14, 10, out); p(27, 35, 10, 9, sh);
  // Perlufesti
  for (let x = 23; x <= 39; x += 4) p(x, 45 + (x === 31 ? 2 : (x === 27 || x === 35 ? 1 : 0)), 3, 3, '#f8fafc');
  // Andlit
  p(18, 14, 28, 24, out); p(20, 16, 24, 20, sk); p(20, 32, 24, 4, sh);
  // Stutt krullað silfurgrátt permanent
  p(14, 7, 36, 15, out); p(16, 9, 32, 12, hair);
  p(18, 9, 24, 4, hairHi);
  p(14, 15, 6, 13, out); p(16, 16, 4, 11, hairSh);
  p(44, 15, 6, 13, out); p(44, 16, 4, 11, hairSh);
  p(20, 14, 6, 3, hairHi); p(32, 13, 8, 3, hairHi);
  // Skarpar, gagnrýnar augabrúnir (engin gleraugu!)
  p(21, 21, 9, 2, out); p(28, 22, 3, 1, out);
  p(34, 21, 9, 2, out); p(33, 22, 3, 1, out);
  // Hvöss augu
  p(23, 24, 5, 3, '#fff'); p(25, 25, 2, 2, out);
  p(36, 24, 5, 3, '#fff'); p(37, 25, 2, 2, out);
  // Hrukkulína & herptur munnur
  p(31, 27, 2, 3, sh);
  p(27, 33, 10, 2, out); p(26, 34, 2, 1, out); p(36, 34, 2, 1, out);
  // Sími við eyra
  p(11, 24, 6, 14, out); p(12, 25, 4, 12, '#334155'); p(13, 26, 2, 4, '#38bdf8');
}

// Stór pixel-art Sigrún (frá mjöðm og upp) fyrir full-screen viðtal & COPM
function drawSigrunVn(c, W, H, mood = 'tired', vm = 'mobile', blink = false, vnOpts = {}) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const isCompactBanner = H <= 104;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  const out = '#171213';
  const sk = '#f4cfb3', skSh = '#d7a889', skHi = '#fbe3cf';
  const hair = '#6b4228', hairHi = '#8a5837', hairSh = '#4a2b18';
  const card = '#7c243a', cardSh = '#591628', cardHi = '#9b324c';
  const blouse = '#f5eedf', scarf = '#d98a5f', scarfDot = '#f6d27a';

  if (isCompactBanner) {
    const ox = Math.round(W * 0.5) - 36;
    const oy = H - 96;
    p(ox + 26, oy + 2, 22, 10, out); p(ox + 28, oy + 4, 18, 7, hair);
    p(ox + 10, oy + 46, 54, 60, out); p(ox + 12, oy + 48, 50, 58, card);
    p(ox + 12, oy + 54, 7, 50, cardSh); p(ox + 55, oy + 54, 7, 50, cardSh);
    p(ox + 25, oy + 46, 24, 58, out); p(ox + 27, oy + 48, 20, 56, blouse);
    p(ox + 26, oy + 46, 22, 8, scarf); p(ox + 33, oy + 53, 8, 7, scarf);
    p(ox + 30, oy + 38, 14, 10, out); p(ox + 32, oy + 38, 10, 9, skSh);
    p(ox + 19, oy + 12, 36, 28, out); p(ox + 21, oy + 14, 32, 24, hairSh);
    p(ox + 23, oy + 14, 28, 24, sk); p(ox + 23, oy + 33, 28, 5, skSh);
    p(ox + 19, oy + 6, 36, 13, out); p(ox + 21, oy + 8, 32, 10, hair);
    p(ox + 23, oy + 9, 24, 4, hairHi);
    if (blink) { p(ox + 27, oy + 25, 7, 2, out); p(ox + 40, oy + 25, 7, 2, out); }
    else {
      p(ox + 27, oy + 23, 7, 4, '#f8fafc'); p(ox + 40, oy + 23, 7, 4, '#f8fafc');
      p(ox + 29, oy + 24, 3, 3, '#2d4a3e'); p(ox + 42, oy + 24, 3, 3, '#2d4a3e');
    }
    p(ox + 26, oy + 20, 8, 2, out); p(ox + 40, oy + 20, 8, 2, out);
    p(ox + 31, oy + 34, 12, 2, out);
    if (mood === 'anxious' || mood === 'stress' || mood === 'fail') {
      p(ox + 49, oy + 16, 3, 5, '#7dd3fc');
    }
    return;
  }

  const dx = pc ? 26 : (tab ? 42 : 0);
  const dy = pc ? -6 : (tab ? 26 : 0);
  const j = (x, y, w, h, col) => p(x + dx, y + dy, w, h, col);

  // Hárhnútur / snúður efst
  j(82, 14, 52, 24, out);
  j(86, 18, 44, 18, hair);
  j(92, 20, 28, 6, hairHi);

  // Búkur & vínrauð prjónakofta
  j(38, 138, 140, 240, out);
  j(42, 142, 132, 236, card);
  j(42, 142, 16, 236, cardHi);
  j(158, 142, 16, 236, cardSh);
  // Handleggjalínur & stór skóla-/handtöskureim yfir öxl
  j(66, 186, 4, 190, out);
  j(146, 186, 4, 190, out);
  j(132, 144, 12, 120, '#3b2416');
  j(135, 144, 5, 120, '#5a3a22');

  // Ljós blússa & koftubrún með gullhnöppum
  j(82, 140, 52, 238, out);
  j(86, 144, 44, 234, blouse);
  j(80, 166, 6, 6, '#d8b46c');
  j(80, 194, 6, 6, '#d8b46c');
  j(80, 222, 6, 6, '#d8b46c');

  // Hlýr klútur í hálsi
  j(82, 134, 52, 24, out);
  j(86, 138, 44, 16, scarf);
  j(92, 142, 5, 5, scarfDot); j(114, 144, 5, 5, scarfDot);
  j(96, 152, 24, 16, scarf); j(104, 156, 4, 4, scarfDot);

  // Háls
  j(92, 114, 32, 24, out);
  j(96, 116, 24, 20, skSh);
  j(96, 122, 24, 8, sk);

  // Hár aftan við andlit & eyru
  j(62, 54, 92, 72, out);
  j(66, 58, 84, 64, hairSh);

  // Andlit
  j(74, 46, 68, 74, out);
  j(78, 50, 60, 66, sk);
  j(78, 50, 12, 66, skHi);
  j(78, 104, 60, 12, skSh);

  // Hár & mýkt yfir enni
  j(68, 32, 80, 28, out);
  j(72, 36, 72, 20, hair);
  j(78, 38, 56, 7, hairHi);
  j(72, 52, 12, 20, hair);
  j(132, 52, 12, 20, hair);

  // Kinnroði
  j(82, 92, 10, 5, '#e8a598');
  j(124, 92, 10, 5, '#e8a598');

  // Augu (engin gleraugu!)
  if (blink) {
    j(86, 78, 16, 4, out);
    j(114, 78, 16, 4, out);
  } else {
    j(86, 74, 16, 10, '#f8fafc');
    j(114, 74, 16, 10, '#f8fafc');
    j(92, 76, 7, 8, '#2d4a3e');
    j(120, 76, 7, 8, '#2d4a3e');
    j(93, 77, 2, 2, '#ffffff');
    j(121, 77, 2, 2, '#ffffff');
    if (mood === 'tired' || mood === 'gruff' || mood === 'angry') {
      j(86, 74, 16, 3, skSh);
      j(114, 74, 16, 3, skSh);
      j(87, 86, 14, 2, '#b08468');
      j(115, 86, 14, 2, '#b08468');
    }
  }

  // Nef
  j(105, 84, 6, 9, skSh);
  j(104, 92, 8, 2, out);

  // Svipbrigði
  if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    j(84, 67, 16, 3, out); j(96, 65, 6, 3, out);
    j(116, 67, 16, 3, out); j(114, 65, 6, 3, out);
    j(98, 104, 20, 4, out);
    j(96, 107, 4, 3, out); j(116, 107, 4, 3, out);
    j(134, 60, 5, 9, '#7dd3fc');
    j(135, 62, 2, 4, '#e0f2fe');
  } else if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    j(84, 64, 18, 3, out); j(114, 64, 18, 3, out);
    j(96, 103, 24, 4, out);
    j(92, 99, 4, 4, out); j(120, 99, 4, 4, out);
    j(100, 103, 16, 3, '#fffdf8');
  } else if (mood === 'thinking') {
    j(84, 68, 18, 3, out); j(114, 64, 18, 3, out);
    j(98, 104, 20, 3, out);
  } else if (mood === 'gruff' || mood === 'angry') {
    j(84, 68, 18, 3, out); j(114, 68, 18, 3, out);
    j(98, 105, 20, 3, out);
    j(95, 107, 3, 2, out); j(118, 107, 3, 2, out);
  } else {
    // Þreytt en heldur kurteisu hálfbrosi uppi
    j(84, 67, 18, 3, out); j(114, 67, 18, 3, out);
    j(97, 104, 22, 3, out);
    j(94, 102, 4, 2, out); j(118, 102, 4, 2, out);
  }
}

// Sigrún við vinnuborðið á spilaborðinu
function drawSigrunWorkshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false) {
  const sc = benchY < 50 ? 0.68 : benchY < 75 ? 0.85 : 1.05;
  const ox = Math.round(W - 64 * sc - 8);
  const oy = Math.round(benchY - 56 * sc);
  const p = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(ox + x * sc), Math.round(oy + y * sc), Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)));
  };
  const out = '#141210', sk = '#f4cfb3', sh = '#d7a889';
  const hair = '#6b4228', hairHi = '#8a5837', card = '#7c243a', cardSh = '#591628';

  // Snúður
  p(24, 0, 20, 7, out); p(26, 2, 16, 5, hair);
  // Búkur & vínrauð kofta + ljós blússa + klútur
  p(10, 40, 48, 36, out);
  p(12, 42, 44, 34, card);
  p(12, 46, 6, 30, cardSh); p(50, 46, 6, 30, cardSh);
  p(24, 40, 20, 30, out); p(26, 42, 16, 28, '#f5eedf');
  p(25, 40, 18, 6, '#d98a5f');
  // Háls & andlit
  p(27, 32, 14, 10, out); p(29, 32, 10, 9, sh);
  p(18, 10, 32, 25, out); p(20, 12, 28, 21, hair);
  p(22, 12, 24, 21, sk); p(22, 29, 24, 4, sh);
  p(18, 5, 32, 11, out); p(20, 7, 28, 8, hair); p(23, 8, 20, 3, hairHi);

  if (blink) {
    p(25, 22, 6, 2, out); p(37, 22, 6, 2, out);
  } else {
    p(25, 20, 6, 4, '#f8fafc'); p(37, 20, 6, 4, '#f8fafc');
    p(27, 21, 3, 3, '#2d4a3e'); p(39, 21, 3, 3, '#2d4a3e');
  }

  if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(24, 17, 7, 2, out); p(37, 17, 7, 2, out);
    p(29, 30, 10, 2, out); p(27, 28, 2, 2, out); p(39, 28, 2, 2, out);
    p(12, 8, 3, 3, '#ecc26c'); p(54, 12, 3, 3, '#ecc26c');
  } else if (mood === 'anxious' || mood === 'stress' || mood === 'fail') {
    p(24, 18, 7, 2, out); p(37, 18, 7, 2, out);
    p(30, 30, 8, 2, '#7f1d1d');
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
