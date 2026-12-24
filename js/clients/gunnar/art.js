// ============================================================================
// GUNNAR — TEIKNING (js/clients/gunnar/art.js)
// Hleðst á undan gunnar/data.js.
// 16-bita Canvas pixel-art fyrir Gunnar (41 árs, sjómaður og vélvirki,
// aflimun vinstri framhandleggs við olnboga) og Stein verkstjóra.
// ============================================================================

function drawGunnar(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#171213', sk = '#eab996', sh = '#c99370', sw = '#2c4c63', swh = '#1d3547';

  // Bolur & vinnupeysa (vinstri ermi snyrtilega uppbrett/stutt við olnboga)
  p(9, 41, 46, 23, out);
  p(11, 43, 42, 21, sw);
  p(11, 49, 7, 15, swh);
  p(46, 49, 7, 15, swh);
  p(24, 41, 16, 12, out);
  p(26, 42, 12, 10, '#dce3e8');
  // Vinstri ermi styttri + framhandleggur/stumpur
  p(10, 44, 9, 10, out);
  p(11, 45, 7, 8, swh);
  p(11, 53, 6, 5, sk);

  // Háls
  p(25, 35, 14, 9, out);
  p(27, 35, 10, 8, sh);

  // Höfuð & þétt skegg
  p(18, 12, 28, 26, out);
  p(20, 14, 24, 22, sk);
  p(17, 22, 3, 7, out); p(18, 23, 2, 5, sh);
  p(44, 22, 3, 7, out); p(44, 23, 2, 5, sh);
  // Stutt hár
  p(18, 7, 28, 11, out);
  p(20, 9, 24, 8, '#4a3525');
  p(22, 10, 18, 3, '#6b4e38');
  // Skegg í kringum höku & munn
  p(21, 29, 22, 8, out);
  p(22, 30, 20, 6, '#4a3525');
  p(26, 30, 12, 3, sh);

  // Augu & blikk
  if (blink) {
    p(23, 23, 7, 2, out);
    p(34, 23, 7, 2, out);
  } else {
    p(23, 21, 7, 4, '#f8fafc');
    p(34, 21, 7, 4, '#f8fafc');
    p(25, 22, 3, 3, out);
    p(36, 22, 3, 3, out);
    if (mood === 'tired' || mood === 'gruff' || mood === 'angry') {
      p(23, 21, 7, 2, sh);
      p(34, 21, 7, 2, sh);
      p(23, 26, 6, 1, '#9e7258');
      p(35, 26, 6, 1, '#9e7258');
    }
  }

  // Augabrúnir & svipbrigði
  if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    p(22, 19, 8, 2, out); p(34, 19, 8, 2, out);
    p(46, 16, 2, 5, '#38bdf8');
  } else if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(22, 18, 8, 2, out); p(34, 18, 8, 2, out);
  } else if (mood === 'thinking') {
    p(22, 19, 8, 2, out); p(34, 17, 8, 2, out);
  } else {
    p(22, 19, 8, 2, out); p(34, 19, 8, 2, out);
  }

  // Nef & munnur (lína 32 af 64 = lína 64 af 128 í dagslokum)
  p(31, 24, 2, 4, sh);
  if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(28, 32, 8, 2, '#f8fafc');
  } else {
    p(28, 32, 8, 2, out);
  }
}

function drawSteinn(cv) {
  if (!cv) return;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const out = '#171213', sk = '#edc2a1', sh = '#cfa07e';
  p(9, 41, 46, 23, out); p(11, 43, 42, 21, '#3b495e');
  p(24, 41, 16, 12, out); p(26, 42, 12, 10, '#e2e8f0');
  p(25, 35, 14, 9, out); p(27, 35, 10, 8, sh);
  p(18, 13, 28, 25, out); p(20, 15, 24, 21, sk); p(20, 32, 24, 4, sh);
  p(18, 7, 28, 10, out); p(20, 9, 24, 7, '#6b7280'); p(22, 10, 16, 3, '#9ca3af');
  p(23, 22, 6, 4, '#fff'); p(25, 23, 2, 2, out);
  p(35, 22, 6, 4, '#fff'); p(37, 23, 2, 2, out);
  p(22, 19, 8, 2, out); p(34, 19, 8, 2, out);
  p(28, 32, 8, 2, out);
}

function drawGunnarVn(c, W, H, mood = 'tired', vm = 'mobile', blink = false, vnOpts = {}) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const isCompactBanner = H <= 104;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  const out = '#171213';
  const sk = '#eab996', skSh = '#c99370', skHi = '#f7d6bc';
  const hair = '#4a3525', hairHi = '#6b4e38', hairSh = '#2e2015';
  const sw = '#2c4c63', swHi = '#3d6887', swSh = '#1b3142';
  const shirt = '#dce3e8';

  if (isCompactBanner) {
    const ox = Math.round(W * 0.5) - 36;
    const oy = H - 96;
    p(ox + 10, oy + 46, 54, 60, out);
    p(ox + 12, oy + 48, 50, 58, sw);
    p(ox + 12, oy + 54, 7, 50, swSh);
    p(ox + 55, oy + 54, 7, 50, swSh);
    p(ox + 28, oy + 46, 18, 15, out);
    p(ox + 30, oy + 47, 14, 13, shirt);
    p(ox + 30, oy + 38, 14, 10, out);
    p(ox + 32, oy + 38, 10, 9, skSh);
    p(ox + 21, oy + 12, 32, 28, out);
    p(ox + 23, oy + 14, 28, 24, sk);
    p(ox + 23, oy + 31, 28, 7, hair);
    p(ox + 20, oy + 5, 34, 13, out);
    p(ox + 22, oy + 7, 30, 9, hair);
    if (blink) {
      p(ox + 27, oy + 23, 7, 2, out);
      p(ox + 40, oy + 23, 7, 2, out);
    } else {
      p(ox + 27, oy + 21, 7, 4, '#f8fafc');
      p(ox + 40, oy + 21, 7, 4, '#f8fafc');
      p(ox + 29, oy + 22, 3, 3, out);
      p(ox + 42, oy + 22, 3, 3, out);
    }
    p(ox + 26, oy + 18, 8, 2, out);
    p(ox + 40, oy + 18, 8, 2, out);
    p(ox + 32, oy + 33, 10, 2, out);
    if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
      p(ox + 49, oy + 15, 3, 6, '#7dd3fc');
    }
    return;
  }

  const dx = pc ? 26 : (tab ? 42 : 0);
  const dy = pc ? -6 : (tab ? 26 : 0);
  const s = (x, y, w, h, col) => p(x + dx, y + dy, w, h, col);

  // Búkur & axlir
  s(34, 138, 148, 240, out);
  s(38, 142, 140, 236, sw);
  s(38, 142, 16, 236, swHi);
  s(160, 142, 18, 236, swSh);

  // Hægri handleggur (sterkur, með ermi niður)
  s(150, 186, 6, 192, out);
  // Vinstri handleggur: uppbrett ermi & aflimun við olnboga
  s(56, 174, 16, 28, out);
  s(59, 177, 10, 22, swSh);
  s(60, 199, 8, 14, out);
  s(61, 200, 6, 11, skSh);

  // Miðja & skyrta
  s(90, 138, 36, 30, out);
  s(94, 142, 28, 24, shirt);
  s(106, 168, 4, 210, swSh);

  // Háls
  s(90, 114, 36, 28, out);
  s(94, 116, 28, 24, skSh);
  s(94, 124, 28, 8, sk);

  // Eyru
  s(64, 74, 10, 22, out); s(67, 78, 7, 14, skSh);
  s(142, 74, 10, 22, out); s(142, 78, 7, 14, skSh);

  // Andlit & skegg
  s(72, 46, 72, 74, out);
  s(76, 50, 64, 66, sk);
  s(76, 50, 12, 66, skHi);
  s(76, 94, 64, 22, hair);
  s(82, 94, 52, 10, hairHi);
  s(78, 108, 60, 8, hairSh);

  // Hár
  s(68, 32, 80, 28, out);
  s(72, 36, 72, 20, hair);
  s(76, 38, 60, 7, hairHi);
  s(72, 50, 10, 12, hairSh);
  s(134, 50, 10, 12, hairSh);

  // Augu
  if (blink) {
    s(86, 76, 16, 4, out);
    s(114, 76, 16, 4, out);
  } else {
    s(86, 72, 16, 10, '#f8fafc');
    s(114, 72, 16, 10, '#f8fafc');
    s(92, 74, 7, 8, out);
    s(120, 74, 7, 8, out);
    s(93, 75, 2, 2, '#ffffff');
    s(121, 75, 2, 2, '#ffffff');
    if (mood === 'tired' || mood === 'gruff' || mood === 'angry') {
      s(86, 72, 16, 3, skSh);
      s(114, 72, 16, 3, skSh);
      s(87, 84, 14, 2, '#9e7258');
      s(115, 84, 14, 2, '#9e7258');
    }
  }

  // Nef
  s(105, 82, 6, 10, skSh);
  s(104, 90, 8, 3, out);

  // Svipbrigði
  if (mood === 'anxious' || mood === 'gruff' || mood === 'angry' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    s(84, 65, 18, 4, out); s(114, 65, 18, 4, out);
    s(98, 67, 6, 3, out); s(112, 67, 6, 3, out);
    s(98, 103, 20, 4, out);
    if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
      s(134, 58, 5, 9, '#7dd3fc');
      s(135, 60, 2, 4, '#e0f2fe');
    }
  } else if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    s(84, 63, 18, 4, out); s(114, 63, 18, 4, out);
    s(98, 102, 20, 4, '#f8fafc');
    s(96, 101, 2, 2, out); s(118, 101, 2, 2, out);
  } else if (mood === 'thinking') {
    s(84, 66, 18, 4, out); s(114, 62, 18, 4, out);
    s(99, 103, 18, 3, out);
  } else {
    s(84, 66, 18, 4, out); s(114, 66, 18, 4, out);
    s(99, 103, 18, 3, out);
  }
}

function drawGunnarWorkshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false) {
  const sc = benchY < 50 ? 0.68 : benchY < 75 ? 0.85 : 1.05;
  const ox = Math.round(W - 64 * sc - 8);
  const oy = Math.round(benchY - 56 * sc);
  const p = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(ox + x * sc), Math.round(oy + y * sc), Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)));
  };
  const out = '#141210', sk = '#eab996', sh = '#c99370', sw = '#2c4c63', swh = '#1b3142', hair = '#4a3525';

  p(10, 40, 48, 36, out);
  p(12, 42, 44, 34, sw);
  p(12, 46, 7, 30, swh);
  p(49, 46, 7, 30, swh);
  p(25, 40, 18, 28, out);
  p(27, 42, 14, 26, '#dce3e8');
  p(27, 32, 14, 10, out);
  p(29, 32, 10, 9, sh);
  p(19, 10, 30, 25, out);
  p(21, 12, 26, 21, sk);
  p(21, 27, 26, 6, hair);
  p(18, 4, 32, 11, out);
  p(20, 6, 28, 8, hair);

  if (blink) {
    p(25, 21, 6, 2, out);
    p(37, 21, 6, 2, out);
  } else {
    p(25, 19, 6, 4, '#f8fafc');
    p(37, 19, 6, 4, '#f8fafc');
    p(27, 20, 3, 3, out);
    p(39, 20, 3, 3, out);
  }

  if (mood === 'interested' || mood === 'happy' || mood === 'flow') {
    p(24, 16, 7, 2, out); p(37, 16, 7, 2, out);
    p(29, 29, 10, 2, '#f8fafc');
    p(12, 8, 3, 3, '#ecc26c'); p(54, 12, 3, 3, '#ecc26c');
  } else if (mood === 'anxious' || mood === 'stress' || mood === 'pain' || mood === 'fail') {
    p(24, 16, 7, 2, out); p(37, 16, 7, 2, out);
    p(30, 29, 8, 2, out);
    p(45, 14, 3, 5, '#7dd3fc');
  } else if (mood === 'tired' || mood === 'gruff' || mood === 'angry') {
    p(24, 17, 7, 2, out); p(37, 17, 7, 2, out);
    p(30, 30, 8, 2, out);
  } else {
    p(24, 17, 7, 2, out); p(37, 17, 7, 2, out);
    p(30, 29, 8, 2, out);
  }
}
