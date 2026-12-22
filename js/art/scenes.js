// ============================================================================
// PIXEL-ART SENU- OG BAKGRUNNSVÉL (js/art/scenes.js)
// Endurnýtanlegar pixlasenur fyrir alla skjólstæðinga — ekkert harðkóðað!
// Hver skjólstæðingur getur skilgreint eigin herbergi og teikningu í visuals.
// ============================================================================

function getSceneViewMode() {
  if (typeof viewMode === 'string') return viewMode;
  if (document.body.classList.contains('pc-mode')) return 'pc';
  if (document.body.classList.contains('tablet-mode')) return 'tablet';
  return 'mobile';
}

// Normalizes real game moods ('tired','gruff','anxious','thinking','interested')
// and prototype moods ('happy','flow','stress','neutral') into visual cues.
function normalizeVisualMood(mood) {
  if (mood === 'interested' || mood === 'happy' || mood === 'flow') return 'happy';
  if (mood === 'anxious' || mood === 'stress' || mood === 'gruff' || mood === 'fail') return 'stress';
  if (mood === 'tired') return 'tired';
  return 'neutral';
}

// ----------------------------------------------------------------------------
// 0. FORSÍÐA: INNGANGURINN AÐ FÆRIBANDINU
// ----------------------------------------------------------------------------
function drawEntranceScene(cv) {
  if (!cv) return;
  const vm = getSceneViewMode();
  const pc = vm === 'pc', tab = vm === 'tablet';
  const rect = cv.getBoundingClientRect();
  const hasRect = rect.width > 40 && rect.height > 40;
  let W, H;
  if (pc && hasRect) {
    const pxScale = Math.max(2, Math.min(Math.floor(rect.width / 205), Math.floor(rect.height / 195)));
    W = Math.max(205, Math.round(rect.width / pxScale));
    H = Math.max(195, Math.round(rect.height / pxScale));
  } else {
    W = pc ? 250 : (tab ? 260 : 215);
    H = pc ? 290 : (tab ? 125 : 130);
  }
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  c.clearRect(0, 0, W, H);

  const floorY = pc ? Math.round(H * 0.78) : 96;
  const ox = pc ? Math.max(4, Math.round((W - 215) / 2)) : (tab ? 22 : 0);
  const oy = pc ? Math.max(20, floorY - 124) : 0;

  // Veggur & gólf
  p(0, 0, W, H, '#1b2029');
  for (let y = 18; y < floorY; y += 18) p(0, y, W, 1, 'rgba(0,0,0,0.16)');
  p(0, floorY, W, H - floorY, '#12151c');
  p(0, floorY - 2, W, 2, '#090b0f');

  // Flúorljós efst
  const lx = ox + 72, ly = pc ? Math.max(22, oy - 34) : 10;
  p(lx - 4, ly - 2, 78, 9, '#0c0e13');
  p(lx, ly, 70, 5, '#d9f99d');
  p(ox + 52, ly + 5, 110, floorY - (ly + 5), 'rgba(217, 249, 157, 0.055)');

  // Hurð inn í deildina
  p(ox + 75, oy + 26, 65, 98, '#0c0e13');
  p(ox + 79, oy + 30, 57, 94, '#4a3728');
  p(ox + 85, oy + 36, 45, 38, '#243442');
  p(ox + 87, oy + 38, 41, 34, '#3b5466');
  // Skilti á glugga hurðar
  p(ox + 91, oy + 49, 33, 7, '#ece4cf');
  p(ox + 95, oy + 51, 25, 3, '#b52b2b');
  // Hurðarhúnn (messing)
  p(ox + 127, oy + 82, 6, 3, '#ecc26c');

  // Stimpilklukka hægra megin
  p(ox + 158, oy + 48, 28, 36, '#0c0e13');
  p(ox + 160, oy + 50, 24, 32, '#5c6670');
  p(ox + 164, oy + 54, 16, 11, '#132620');
  p(ox + 166, oy + 57, 12, 4, '#4ade80');
  p(ox + 165, oy + 71, 14, 4, '#0c0e13');

  // Gluggi með regndropum vinstra megin
  p(ox + 16, oy + 32, 44, 48, '#0c0e13');
  p(ox + 18, oy + 34, 40, 44, '#223347');
  p(ox + 37, oy + 34, 2, 44, '#0c0e13');
  p(ox + 18, oy + 55, 40, 2, '#0c0e13');
  for (let i = 0; i < 14; i++) {
    p(ox + 22 + (i * 11) % 32, oy + 38 + (i * 9) % 34, 1, 6, '#7dd3fc');
  }
}

// ----------------------------------------------------------------------------
// 1. TILVÍSUN: FOSFÓR-GRÆNT CRT PORTRETT (VIRKAR FYRIR ALLA SKJÓLSTÆÐINGA!)
// ----------------------------------------------------------------------------
function drawCrtClientPortrait(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  if (ACTIVE_CLIENT && ACTIVE_CLIENT.visuals && typeof ACTIVE_CLIENT.visuals.drawCrtPortrait === 'function') {
    ACTIVE_CLIENT.visuals.drawCrtPortrait(cv, mood, blink);
    return;
  }
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);

  // Teikna venjulegt 64x64 portrett í offscreen canvas og breyta í fosfór-grænt CRT
  const off = document.createElement('canvas');
  off.width = 64; off.height = 64;
  drawClientPortrait(off, mood, blink);
  const octx = off.getContext('2d');
  c.fillStyle = '#04120f';
  c.fillRect(0, 0, cv.width, cv.height);
  try {
    const img = octx.getImageData(0, 0, 64, 64);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      if (lum < 0.18) { d[i] = 4; d[i + 1] = 18; d[i + 2] = 15; }
      else if (lum < 0.36) { d[i] = 13; d[i + 1] = 79; d[i + 2] = 68; }
      else if (lum < 0.58) { d[i] = 15; d[i + 1] = 118; d[i + 2] = 110; }
      else if (lum < 0.78) { d[i] = 20; d[i + 1] = 184; d[i + 2] = 166; }
      else { d[i] = 94; d[i + 1] = 234; d[i + 2] = 212; }
    }
    octx.putImageData(img, 0, 0);
    c.drawImage(off, 0, 0, cv.width, cv.height);
  } catch (e) {
    // Fallback ef browser blokkar getImageData á file:// (tainted canvas)
    c.drawImage(off, 0, 0, cv.width, cv.height);
    c.save();
    c.globalCompositeOperation = 'color';
    c.fillStyle = '#14b8a6';
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
  }
}

// ----------------------------------------------------------------------------
// 2. ENDURNÝTANLEG HERBERGI FYRIR VIÐTAL, COPM, KRÍSU & SKRIFSTOFU IÐJUÞJÁLFA
// ----------------------------------------------------------------------------
function drawRoomBackdrop(c, W, H, roomType, mood, vm) {
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const pc = vm === 'pc', tab = vm === 'tablet';
  const wallMid = pc ? Math.round(H * 0.58) : (tab ? Math.round(H * 0.49) : Math.round(H * 0.49));

  if (roomType === 'sunset') {
    // Kvöldroði í viðtalsherberginu (COPM Endurmat / Útskrift)
    p(0, 0, W, H, '#32262f');
    p(0, wallMid, W, H - wallMid, '#241b22');
    p(0, wallMid - 3, W, 3, '#171116');
    const gx = pc ? Math.max(16, Math.round(W * 0.04)) : (tab ? 20 : 14);
    const gy = pc ? Math.max(24, Math.round(H * 0.11)) : 34;
    const gw = pc ? Math.round(Math.min(148, Math.max(112, W * 0.26))) : (tab ? 116 : 96);
    const gh = pc ? Math.round(Math.min(126, Math.max(94, wallMid - gy - 12))) : 108;
    const bandH = Math.floor((gh - 8) / 3);
    p(gx, gy, gw, gh, '#140f13');
    p(gx + 4, gy + 4, gw - 8, bandH, '#4d3354');
    p(gx + 4, gy + 4 + bandH, gw - 8, bandH, '#a84b4b');
    p(gx + 4, gy + 4 + bandH * 2, gw - 8, gh - 8 - bandH * 2, '#e08e45');
    p(gx + Math.floor(gw / 2) - 16, gy + gh - 44, 32, 32, '#fde047');
    p(gx + Math.floor(gw / 2) - 2, gy + 4, 3, gh - 8, '#140f13');
    p(gx + 4, gy + Math.floor(gh * 0.5), gw - 8, 3, '#140f13');
    p(0, 0, W, H, 'rgba(253, 186, 116, 0.07)');
    return;
  }

  if (roomType === 'doorway') {
    // Útidyr / gangur Færibandsins (3. bakslags krísusamtal)
    p(0, 0, W, H, '#241d21');
    p(0, wallMid, W, H - wallMid, '#191418');
    p(0, wallMid - 3, W, 3, '#0e0b0d');
    const dx = pc ? Math.max(18, Math.round(W * 0.05)) : 16;
    const dy = pc ? Math.max(28, Math.round(H * 0.12)) : 28;
    const dh = pc ? Math.max(120, Math.round(H * 0.50)) : 132;
    p(dx, dy, 76, dh, '#0c0a0d');
    p(dx + 4, dy + 4, 68, dh - 8, '#3d2c22');
    p(dx + 10, dy + 12, 56, 48, '#1c2633');
    p(dx + 12, dy + 14, 52, 44, '#293a4d');
    // Rauður útgangs-merki efst
    p(dx + 18, Math.max(10, dy - 16), 40, 11, '#0c0a0d');
    p(dx + 20, Math.max(12, dy - 14), 36, 7, '#991b1b');
    p(dx + 26, Math.max(14, dy - 12), 24, 3, '#fecaca');
    p(0, 0, W, H, 'rgba(225, 29, 72, 0.09)');
    return;
  }

  if (roomType === 'ot_office') {
    // Skrifstofa iðjuþjálfans (Íhlutun / OSA / Umbun)
    const floorY = Math.round(H * 0.78);
    p(0, 0, W, floorY, '#232826');
    for (let y = 16; y < floorY; y += 16) p(0, y, W, 1, 'rgba(0,0,0,0.14)');
    p(0, floorY, W, H - floorY, '#36271c');
    p(0, floorY - 3, W, 3, '#141210');

    // Gluggi vinstra megin
    p(12, 12, 54, 48, '#141210');
    p(15, 15, 48, 42, '#435b6b');
    for (let y = 18; y < 56; y += 7) p(15, y, 48, 2, '#2d3f4a');

    // Korktafla ef skrifstofan er breið (PC)
    if (W >= 360) {
      const cx = Math.round(W * 0.19);
      p(cx, 16, 48, 34, '#141210');
      p(cx + 2, 18, 44, 30, '#8f613b');
      p(cx + 6, 22, 14, 10, '#ece4cf');
      p(cx + 24, 24, 16, 12, '#fef08a');
      p(cx + 10, 35, 18, 9, '#ccfbf1');
    }

    // Bókahilla / hjálpartækjaskápur í miðju
    const sx = Math.round(W * 0.48 - 44);
    p(sx, 10, 88, floorY - 12, '#141210');
    p(sx + 3, 13, 82, floorY - 18, '#4a3524');
    p(sx + 6, 30, 76, 3, '#261a11');
    p(sx + 6, 52, 76, 3, '#261a11');
    // Möppur & námsbækur á hillum
    p(sx + 9, 17, 8, 13, '#c99438'); p(sx + 19, 19, 7, 11, '#267340');
    p(sx + 28, 16, 9, 14, '#2b739e'); p(sx + 39, 18, 7, 12, '#b52b2b');
    p(sx + 54, 20, 22, 10, '#1b6b66'); // Hjálpartækjakassi
    // Mappa & verkfæri á neðri hillu
    p(sx + 10, 36, 18, 16, '#d9c598');
    p(sx + 34, 38, 14, 14, '#7848a8');
    p(sx + 54, 35, 24, 17, '#ece4cf');

    // Klukka & veggspjald hægra megin við hillu ef breitt (PC)
    if (W >= 440) {
      const kx = Math.round(W * 0.68);
      p(kx, 18, 22, 22, '#141210');
      p(kx + 2, 20, 18, 18, '#ece4cf');
      p(kx + 10, 23, 2, 7, '#141210');
      p(kx + 10, 29, 6, 2, '#b52b2b');
    }

    // Pappírstætari hægra megin (fyrir OSA / hindranir)
    const tx = W - 62, ty = floorY - 46;
    p(tx, ty, 44, 44, '#141210');
    p(tx + 3, ty + 3, 38, 38, '#475569');
    p(tx + 8, ty + 7, 28, 5, '#0f172a');
    p(tx + 12, ty + 16, 20, 18, '#334155');
    // Skrifborðslampi
    p(W - 96, floorY - 28, 4, 26, '#141210');
    p(W - 104, floorY - 34, 18, 8, '#c99438');
    p(W - 101, floorY - 26, 12, 3, '#fef08a');
    p(W - 118, floorY - 23, 46, 23, 'rgba(254, 240, 138, 0.08)');
    return;
  }

  // Sjálfgefið: Viðtalsherbergið á degi ('clinic')
  p(0, 0, W, H, '#383e36');
  p(0, wallMid, W, H - wallMid, '#2a2e28');
  p(0, wallMid - 3, W, 3, '#1b1e1a');
  // Gluggi með rimlagardínum vinstra megin
  const winX = pc ? Math.max(12, Math.round(W * 0.028)) : 12;
  const winW = pc ? Math.round(Math.min(114, Math.max(88, W * 0.21))) : (tab ? 84 : Math.min(68, Math.round(W * 0.36)));
  const winY = pc ? Math.max(24, Math.round(H * 0.12)) : Math.min(36, Math.max(10, Math.round(H * 0.14)));
  const winH = pc ? Math.round(Math.min(116, Math.max(82, wallMid - winY - 12))) : Math.min(96, Math.max(52, H - winY - 18));
  p(winX, winY, winW, winH, '#181b18');
  p(winX + 4, winY + 4, winW - 8, winH - 8, '#536875');
  for (let y = winY + 8; y < winY + winH - 6; y += 7) p(winX + 4, y, winW - 8, 3, '#36454f');
  // Klínískt veggspjald hægra megin við glugga
  const postW = pc ? Math.round(Math.min(54, Math.max(46, W * 0.095))) : 48;
  const postH = pc ? Math.round(postW * 1.28) : 62;
  const px = pc ? Math.min(Math.round(W * 0.36), W - postW - 16) : (tab ? Math.min(232, W - 60) : Math.max(108, W - 56));
  const py = pc ? winY + 6 : Math.min(44, winY + 6);
  p(px, py, postW, postH, '#1a1815');
  p(px + 3, py + 3, postW - 6, postH - 6, '#c7bc9f');
  p(px + 7, py + 8, postW - 14, 7, '#a63434');
  p(px + 7, py + 21, Math.round((postW - 14) * 0.82), 3, '#4a443b');
  p(px + 7, py + 29, Math.round((postW - 14) * 0.94), 3, '#4a443b');
  p(px + 7, py + 37, Math.round((postW - 14) * 0.65), 3, '#4a443b');

  const nm = normalizeVisualMood(mood);
  if (nm === 'stress') p(0, 0, W, H, 'rgba(239, 68, 68, 0.08)');
  else if (nm === 'happy') p(0, 0, W, H, 'rgba(134, 239, 172, 0.06)');
  else p(0, 0, W, H, 'rgba(253, 224, 71, 0.04)');
}

// Fallback character renderer if a future client only has a 64x64 drawPortrait
function drawGenericVnFallback(c, W, H, mood, vm, blink) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const off = document.createElement('canvas');
  off.width = 64; off.height = 64;
  drawClientPortrait(off, mood, blink);
  const size = pc ? 168 : (tab ? 176 : 148);
  const x = pc ? 52 : Math.round((W - size) / 2);
  const y = pc ? 42 : (tab ? 64 : 44);
  c.fillStyle = '#141210';
  c.fillRect(x - 4, y - 4, size + 8, size + 8);
  c.fillStyle = '#252924';
  c.fillRect(x, y, size, size);
  c.drawImage(off, x, y, size, size);
}

// ----------------------------------------------------------------------------
// 3. AÐAL VIÐTALS- & COPM-SENUTEIKNARI (SKJÓLSTÆÐINGUR + HERBERGI)
// ----------------------------------------------------------------------------
function drawVnScene(cv, opts = {}) {
  if (!cv) return;
  const vm = getSceneViewMode();
  const pc = vm === 'pc', tab = vm === 'tablet';
  // Reikna innri striga út frá raunverulegri CSS stærð með heiltöluskala svo pixlar teygist ALDREI og hlutföll haldist rétt á PC!
  const rect = cv.getBoundingClientRect();
  const hasRect = rect.width > 40 && rect.height > 40;
  let pxScale;
  if (!hasRect) {
    pxScale = 2;
  } else if (pc) {
    const byH = Math.floor(rect.height / 245);
    const byW = Math.floor(rect.width / 360);
    pxScale = Math.max(2, Math.min(byH, byW));
  } else {
    pxScale = rect.height < 160 ? 1 : 2;
  }
  const W = opts.width || (hasRect ? Math.max(140, Math.round(rect.width / pxScale)) : (pc ? 480 : (tab ? 300 : 190)));
  const H = opts.height || (hasRect ? Math.max(96, Math.round(rect.height / pxScale)) : (pc ? 290 : (tab ? 400 : 170)));
  // opts.figura (talblöðrur í síma): persóna sem er teiknuð í kóða fær hálfa pixlastærð. Striginn er
  // þá í fullri upplausn og herbergið teiknað með 2× kvarða, svo allir pixlar haldist hreinir.
  const fin = opts.figura ? pxScale : 1;
  if (cv.width !== W * fin) cv.width = W * fin;
  if (cv.height !== H * fin) cv.height = H * fin;

  const c = cv.getContext('2d');
  c.setTransform(fin, 0, 0, fin, 0, 0);
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);

  const mood = opts.mood || (typeof S !== 'undefined' && S ? S.mood : 'tired');
  const blink = !!opts.blink;
  const vis = (typeof ACTIVE_CLIENT !== 'undefined' && ACTIVE_CLIENT && ACTIVE_CLIENT.visuals) || {};
  const roomType = opts.room || vis.vnRoom || 'clinic';

  drawRoomBackdrop(c, W, H, roomType, mood, vm);

  if (opts.hideClient) return;

  const vnOpts = { overlayMode: cv.id === 'vn-copm-canvas' || !!opts.overlayMode, hofudY: opts.hofudY };
  if (opts.figura && typeof vis.drawVnCharacter === 'function') {
    c.setTransform(1, 0, 0, 1, Math.round(W * fin / 2) - opts.figura.midja, opts.figura.y);
    vis.drawVnCharacter(c, 216, H * fin, mood, 'mobile', blink, vnOpts);
    c.setTransform(fin, 0, 0, fin, 0, 0);
  } else if (typeof vis.drawVnCharacter === 'function') {
    vis.drawVnCharacter(c, W, H, mood, vm, blink, vnOpts);
  } else {
    drawGenericVnFallback(c, W, H, mood, vm, blink);
  }
  if (opts.bordY != null) drawVnBord(c, W, H, opts.bordY);
  if (opts.bordSkuggi) {             // krísusamtal: dimmara borð í takt við ganginn
    c.fillStyle = 'rgba(30, 8, 20, 0.32)'; c.fillRect(0, opts.bordY, W, H);
  }
}

// Viðarborð fyrir framan skjólstæðinginn (talblöðrur í síma): svörin liggja ofan á því.
// Sama borð og í eflingartímanum (efsTeiknaBord). Það er dýrt að teikna og senan er teiknuð
// aftur í hverju blikki, svo síðasta borðið er geymt.
let vnBord = { lykill: '', strigi: null };
function drawVnBord(c, W, H, y) {
  const lykill = W + 'x' + H + ':' + y;
  if (vnBord.lykill !== lykill) {
    const front = 8, yn = H - front;
    const hf = Math.round(Math.min(W * 0.42, 112)), HW = W * 0.8, Zf = HW / hf;   // hálf breidd fjær- og nærbrúnar
    const F = (yn - y) / (1 - 1 / Zf);
    vnBord = { lykill, strigi: efsTeiknaBord(W, H, { phone: true, cx: W / 2, yh: yn - F, yn, yf: y, Zf, HW, F, front }) };
  }
  c.drawImage(vnBord.strigi, 0, 0);
}

// Skrifstofuborðs-banner fyrir Umbun og Íhlutun (OSA) — 1:1 ferningapixlar!
function drawOfficeBanner(cv, roomType = 'ot_office') {
  if (!cv) return;
  const vm = getSceneViewMode();
  const pc = vm === 'pc', tab = vm === 'tablet';
  const rect = cv.getBoundingClientRect();
  const cssW = rect.width > 40 ? rect.width : (pc ? 1100 : tab ? 680 : 390);
  const cssH = rect.height > 30 ? rect.height : (pc ? 132 : tab ? 120 : 86);
  const H = pc ? 88 : (tab ? 88 : 78);
  const W = Math.max(220, Math.round(H * (cssW / cssH)));
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);
  drawRoomBackdrop(c, W, H, roomType, 'neutral', vm);
}

// ----------------------------------------------------------------------------
// 4. LIFANDI VINNUSENA Á SPILABORÐI (1:1 FERNINGSPIXLAR Á ÖLLUM SKJÁSTÆRÐUM!)
// ----------------------------------------------------------------------------
function drawWorkshopStage(cv, timeIdx = 0, mood = 'thinking', blink = false) {
  if (!cv) return;
  const vm = getSceneViewMode();
  const pc = vm === 'pc', tab = vm === 'tablet';

  // Reikna innri pixlastærð með HEILTÖLUSKALA (1x) svo 128×128 persóna teiknist 1:1 án nokkurrar bjögunar!
  const rect = cv.getBoundingClientRect();
  const cssW = rect.width > 40 ? rect.width : (pc ? 420 : tab ? 520 : 320);
  const cssH = rect.height > 30 ? rect.height : (pc ? 190 : tab ? 175 : 152);
  const pxScale = Math.max(1, Math.floor(cssH / 145));
  const W = Math.max(220, Math.round(cssW / pxScale));
  const H = Math.max(138, Math.round(cssH / pxScale));
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;

  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  c.clearRect(0, 0, W, H);

  const t = Math.max(0, Math.min(3, timeIdx || 0));
  const skyCols = [
    { top: '#4a6b82', bot: '#e09f5a', sun: '#fde68a', wall: '#28332e', wallLo: '#212b26', tint: 'rgba(253, 210, 130, 0.06)' },
    { top: '#2b6cb0', bot: '#7dd3fc', sun: '#fef9c3', wall: '#2b3833', wallLo: '#232e2a', tint: 'rgba(255, 255, 255, 0.03)' },
    { top: '#59334d', bot: '#d97736', sun: '#fbbf24', wall: '#2b2526', wallLo: '#221d1e', tint: 'rgba(234, 88, 12, 0.09)' },
    { top: '#111827', bot: '#1e293b', sun: '#e2e8f0', wall: '#1b2026', wallLo: '#15191e', tint: 'rgba(30, 58, 138, 0.14)' }
  ][t];

  // Veggur (efri/neðri veggskipting) + hlýtt viðarvinnuborð neðst
  const benchH = Math.max(20, Math.round(H * 0.2));
  const benchY = H - benchH;
  const dadoY = Math.round(benchY * 0.68);
  p(0, 0, W, dadoY, skyCols.wall);
  p(0, dadoY, W, benchY - dadoY, skyCols.wallLo);
  p(0, dadoY - 2, W, 3, 'rgba(0,0,0,0.28)');

  // Nú er engin textastika ofan á striganum -> gluggi & verkfæratafla nýta rýmið snyrtilega!
  const topSafe = Math.max(12, Math.round(H * 0.1));
  const availH = Math.max(40, benchY - topSafe - 10);

  // Gluggi vinstra megin sem sýnir tíma dags (Morgunn -> Kvöld)
  const gw = Math.min(Math.round(W * 0.25), Math.round(availH * 1.15));
  const gh = Math.min(availH - 4, Math.round(gw * 0.82));
  const gx = 12;
  const gy = topSafe + Math.max(0, Math.round((availH - gh) * 0.35));
  p(gx, gy, gw, gh, '#12100e');
  p(gx + 3, gy + 3, gw - 6, Math.floor((gh - 6) / 2), skyCols.top);
  p(gx + 3, gy + 3 + Math.floor((gh - 6) / 2), gw - 6, Math.ceil((gh - 6) / 2), skyCols.bot);
  const sunSz = Math.max(7, Math.round(gh * 0.2));
  const sunX = gx + 7 + Math.round(((gw - 16 - sunSz) * t) / 3);
  const sunY = gy + 6 + (t === 1 ? 2 : t === 0 ? 6 : t === 2 ? Math.round(gh * 0.28) : 4);
  p(sunX, sunY, sunSz, sunSz, skyCols.sun);
  p(gx + Math.floor(gw / 2) - 1, gy + 3, 3, gh - 6, '#12100e');
  p(gx + 3, gy + Math.floor(gh / 2) - 1, gw - 6, 3, '#12100e');
  // Gluggakista
  p(gx - 3, gy + gh, gw + 6, 4, '#4a3728');
  p(gx - 3, gy + gh + 4, gw + 6, 2, '#12100e');

  // Verkfæraspjald & gamla útvarpið í miðju (skilur pláss fyrir 128px Jónas hægra megin!)
  const rightSafe = W - 126;
  const px = gx + gw + 12;
  const pw = Math.min(Math.round(W * 0.28), Math.max(0, rightSafe - px - 8));
  const ph = Math.min(availH - 6, Math.round(pw * 0.72));
  const py = gy + 2;
  if (pw >= 44 && ph >= 32) {
    p(px, py, pw, ph, '#12100e');
    p(px + 3, py + 3, pw - 6, ph - 6, '#453526');
    const toolH = Math.max(14, ph - 14);
    p(px + 10, py + 8, 4, toolH, '#9ca3af');
    p(px + 6, py + 7, 12, 6, '#6b7280');
    if (pw > 56) {
      p(px + 25, py + 8, 5, Math.round(toolH * 0.44), '#d97706');
      p(px + 26, py + 8 + Math.round(toolH * 0.44), 2, Math.round(toolH * 0.5), '#e5e7eb');
    }
    if (ph >= 42 && pw >= 74) {
      const rx = px + pw - 34, ry = py + ph - 22;
      p(rx, ry, 28, 16, '#12100e');
      p(rx + 2, ry + 2, 24, 12, '#a46434');
      p(rx + 5, ry + 4, 8, 7, '#3d2415');
      p(rx + 16, ry + 4, 7, 4, '#4ade80');
    }
  }

  // Kvöldlampi ef kvöld er komið
  if (t === 3) {
    const lx = Math.round(W * 0.56);
    p(lx, 0, 2, topSafe - 4, '#12100e');
    p(lx - 7, topSafe - 4, 16, 5, '#c99438');
    p(lx - 5, topSafe + 1, 12, 2, '#fef08a');
    p(lx - 26, topSafe + 3, 54, benchY - (topSafe + 3), 'rgba(254, 240, 138, 0.08)');
  }

  // Virkur skjólstæðingur hægra megin við borðið (1:1 ferningapixlar!)
  const vis = (typeof ACTIVE_CLIENT !== 'undefined' && ACTIVE_CLIENT && ACTIVE_CLIENT.visuals) || {};
  if (typeof vis.drawWorkshopChar === 'function') {
    vis.drawWorkshopChar(c, W, H, benchY, mood, vm, blink);
  } else {
    const off = document.createElement('canvas');
    off.width = 64; off.height = 64;
    if (typeof drawClientPortrait === 'function') drawClientPortrait(off, mood, blink);
    const sz = Math.min(Math.round(H * 0.72), 64);
    c.drawImage(off, W - sz - 10, benchY - sz + 3, sz, sz);
  }

  // Hlýtt viðarvinnuborð fremst (yfir neðsta hluta persónu svo hún standi við borðið!)
  p(0, benchY - 2, W, 2, '#12100e');
  p(0, benchY, W, 3, '#6e4e34');
  p(0, benchY + 3, W, benchH - 3, '#473120');
  for (let x = 14; x < W; x += 28) p(x, benchY + 3, 1, benchH - 3, '#3b2819');

  // Litlir smáhlutir á borðinu (kaffibolli & blýantur / teikning)
  if (benchH >= 14) {
    // Teikning / minnisblað vinstra megin á borðinu
    p(14, benchY + 4, 22, Math.min(10, benchH - 6), '#141210');
    p(15, benchY + 5, 20, Math.min(8, benchH - 8), '#ece4cf');
    p(17, benchY + 7, 12, 1, '#2b739e');
    // Kaffibolli
    p(44, benchY - 5, 8, 8, '#141210');
    p(45, benchY - 4, 6, 6, '#ece4cf');
    p(52, benchY - 3, 2, 4, '#ece4cf');
    p(46, benchY - 8, 1, 2, 'rgba(255,255,255,0.4)');
    p(49, benchY - 9, 1, 3, 'rgba(255,255,255,0.35)');
  }

  // Lýsingar-tint yfir senuna
  p(0, 0, W, H, skyCols.tint);
}

// Endurteiknar virka pixel-senu (kallað við skjástærðarbreytingu & render)
function redrawActiveScenes(blink = false) {
  if (typeof S === 'undefined' || !S) return;
  if (S.phase === 'title') {
    drawEntranceScene(document.getElementById('title-canvas'));
  } else if (S.phase === 'referral') {
    drawCrtClientPortrait(document.getElementById('ref-port'), 'tired', blink);
  } else if (S.phase === 'init_dlg' || S.phase === 'fu_dlg') {
    const isGrad = S.phase === 'fu_dlg' && S.fuScene === 'day7_grad';
    const vis = (ACTIVE_CLIENT && ACTIVE_CLIENT.visuals) || {};
    drawVnScene(document.getElementById('vn-dlg-canvas'), {
      room: isGrad ? (vis.copmRoom || 'sunset') : (vis.vnRoom || 'clinic'),
      mood: S.mood,
      blink,
      ...(typeof TALBLODRUR !== 'undefined' ? TALBLODRUR.senuOpts() : {})
    });
  } else if (S.phase === 'crisis') {
    drawVnScene(document.getElementById('vn-dlg-canvas'), {
      room: 'doorway',
      mood: S.crisisSaved ? 'thinking' : ((getCrisisSteps()[S.crisisStep] || {}).mood || 'anxious'),
      blink,
      ...(typeof TALBLODRUR !== 'undefined' ? TALBLODRUR.senuOpts() : {})
    });
  } else if (S.phase === 'table') {
    const tv = S.tv2;
    const tIdx = tv ? Math.min(3, tv.playIdx) : 0;
    const pMood = typeof getTableClientMood === 'function'
      ? getTableClientMood()
      : (S.mood === 'gruff' || S.mood === 'angry'
        ? 'gruff'
        : S.load >= 85
        ? (S.day === 4 ? 'pain' : 'anxious')
        : S.day === 4 && S.load >= 50
        ? 'pain'
        : S.load >= 50
        ? 'interested'
        : 'tired');
    drawWorkshopStage(document.getElementById('workshop-cv'), tIdx, pMood, blink);
  } else if (S.phase === 'copm') {
    const vis = (ACTIVE_CLIENT && ACTIVE_CLIENT.visuals) || {};
    drawVnScene(document.getElementById('vn-copm-canvas'), {
      room: S.copmMode === 'reassess' ? (vis.copmRoom || 'sunset') : (vis.vnRoom || 'clinic'),
      mood: S.copmMode === 'reassess' ? 'interested' : (S.mood || 'thinking'),
      blink
    });
  } else if (S.phase === 'reward') {
    const cv = document.getElementById('rew-canvas');
    const vis = (ACTIVE_CLIENT && ACTIVE_CLIENT.visuals) || {};
    if (S.lastOutcome === 'relapse') {
      const sc = typeof getRelapseScenario === 'function' ? getRelapseScenario() : null;
      drawVnScene(cv, {
        room: vis.vnRoom || 'clinic',
        mood: S.relapseDone ? S.mood : ((sc && sc.mood) || 'anxious'),
        blink
      });
    } else if (getSceneViewMode() === 'pc') {
      const rewMood = S.rewMode === 'tool_talk'
        ? (S.mood || 'thinking')
        : S.lastOutcome === 'safe_fail'
        ? 'tired'
        : 'interested';
      drawVnScene(cv, {
        room: vis.copmRoom || 'sunset',
        mood: rewMood,
        blink
      });
    } else {
      drawOfficeBanner(cv, 'ot_office');
    }
  } else if (S.phase === 'workshop' && S.ef && S.ef.active) {
    if (typeof efDrawClient === 'function') efDrawClient(blink);
  }
}
