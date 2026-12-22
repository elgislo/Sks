// ============================================================================
// NÝI EFLINGARTÍMINN — PIXEL-SENAN (js/engine/enablement_scene.js)
// Bakgrunnur, skjólstæðingurinn, borðið, spilin og bollinn eru teiknuð á EINN
// <canvas> í lágri upplausn (efs.W × efs.H) og stækkuð með heiltölu (efs.P)
// og `image-rendering: pixelated`. Þannig er allt í sömu pixlastærð.
//
// Fjarvídd: eins punkts fjarvídd með myndavél í augnhæð spilarans.
//   Borðið er planið y = 0. Hnit á borðinu: u ∈ [-1, 1] (þvert), v ∈ [0, 1]
//   (0 = nær brún, 1 = fjær brún). Z = 1 + v·(Zf − 1).
//   x = cx + u·HW / Z,   y = yh + F / Z   (F = yn − yh, yh = sjóndeildarhringur)
// Spilin eru „vörpuð“ línu fyrir línu (scanline) svo þau liggi flöt á borðinu.
//
// Hreyfistaða (gefa, snúa, hopp …) er í `efs` (ekki í S), í efs.anim eftir
// auðkenni spilsins (card.id). Lykkjan teiknar aðeins þegar `efs.dirty` er satt
// og er stöðvuð í efsStop().
//
// Skrefaspil (card.slot, skref 6): breið spil sem liggja flöt á borðinu með
// heitinu í pixlaletri (Aðlaga: verkið og skrefin, linsurnar). Staðsetningin
// ræðst af efs.g (sími/PC) og er reiknuð hér, ekki geymd í S.
// ============================================================================

const efs = {
  cv: null, ctx: null, P: 2, W: 0, H: 0, g: null,
  bg: null, tbl: null, faces: {}, imgs: {},
  anim: {},                        // { [card.id]: { t: gefið 0–1, flip: breidd 0–1, lift: px, view: hlið sem sést meðan snúið er } }
  targets: [],                     // vísar spila sem valið nálgunarspil má fara á
  fig: { dx: 0, dy: 0, rot: 0 },
  cupDy: 0, hover: -1, blink: false, dirty: true,
  loop: null, ro: null, fontsHooked: false
};

const EFS_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => n / 16);
const EFS_WALL = ['#0e0906', '#150e09', '#1d130c', '#271a10', '#332215', '#42301d', '#56402a'];
const EFS_WOOD = ['#24140a', '#341e10', '#472b17', '#5c381e', '#734727', '#8c5a33', '#a8703f', '#c48a52'];
const EFS_INK = '#141210';

function efsHex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
const EFS_WALL_RGB = EFS_WALL.map(efsHex);
const EFS_WOOD_RGB = EFS_WOOD.map(efsHex);
function efsHash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------------------
// Rúmfræði
// ---------------------------------------------------------------------------
function efsLayout() {
  const wrap = document.getElementById('ef-stage');
  const cv = document.getElementById('ef-scene');
  if (!wrap || !cv) return false;
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const phone = r.width < 560;
  const P = (!phone && r.height >= 560) ? 3 : 2;   // stærri pixlar á PC: Jónas 128 px → 384 px
  const W = Math.floor(r.width / P), H = Math.floor(r.height / P);
  if (efs.cv === cv && efs.W === W && efs.H === H && efs.P === P && efs.g) return true;
  efs.cv = cv; efs.ctx = cv.getContext('2d');
  efs.P = P; efs.W = W; efs.H = H;
  cv.width = W; cv.height = H;
  cv.style.width = (W * P) + 'px'; cv.style.height = (H * P) + 'px';

  // Myndavélin horfir niður á borðið: fjærbrúnin er um miðjan skjá og
  // hvarfpunkturinn (yh) lendir ofan við myndina. F og yh reiknast út frá því.
  const front = phone ? 8 : 12;
  const yn = H - front;
  const yf = Math.round(H * (phone ? 0.5 : (P === 3 ? 0.56 : 0.47)));
  // Fjærbrúnin er höfð í réttu hlutfalli við skjólstæðinginn (128 px mynd, ~100 px axlir)
  // svo hann líti ekki út eins og barn við risaborð. Fjarvíddin (Zf) ræðst af því.
  const hf = phone ? 66 : 84;                       // hálf breidd fjærbrúnar (pixlar)
  const HW = phone ? W * 0.6 : Math.min(W * 0.42, hf * 2.3);
  const Zf = Math.max(1.4, HW / hf);
  const F = (yn - yf) / (1 - 1 / Zf);
  const yh = yn - F;
  efs.g = { phone, cx: W / 2, yh, yn, Zf, HW, F, yf, front, figBase: yf + (phone ? 26 : 30) };
  efs.bg = null; efs.tbl = null; efs.faces = {};
  efs.dirty = true;
  efsPlaceBubble();
  return true;
}

function efsProj(u, v) {
  const g = efs.g, Z = 1 + v * (g.Zf - 1);
  return { x: g.cx + u * g.HW / Z, y: g.yh + g.F / Z, Z };
}
function efsUnproj(x, y) {
  const g = efs.g;
  if (y <= g.yh) return null;
  const Z = g.F / (y - g.yh);
  return { u: (x - g.cx) * Z / g.HW, v: (Z - 1) / (g.Zf - 1), Z };
}

// Raðir leikjanna (spil með `row`): 'far' = hjá skjólstæðingnum, 'near' = hjá spilaranum.
// su = bil milli miðja, shift = hliðrun til hægri (glasið stendur vinstra megin).
const EFS_ROWS = {
  pc:    { far: { wu: 0.4, su: 0.44, vc: 0.64, shift: 0.1, dvMax: 0.5 }, near: { wu: 0.24, su: 0.3, vc: 0.18, shift: 0.1, dvMax: 0.3 } },
  phone: { far: { wu: 0.42, su: 0.46, vc: 0.66, shift: 0.14, dvMax: 0.5 }, near: { wu: 0.32, su: 0.36, vc: 0.19, shift: 0.08, dvMax: 0.34 } }
};

// Föst sæti leikjanna (card.slot = { kind, k, n }). tile = skrefaspil (breitt, með texta).
// PC: ein röð. Sími: tvö í röð, tvær raðir. Verkið sjálft (task) liggur hjá skjólstæðingnum.
const EFS_SLOTS = {
  pc: {
    task:  () => ({ uc: 0, vc: 0.8, wu: 0.2 }),
    step:  (k, n) => { const wu = Math.min(0.46, 1.84 / Math.max(1, n) - 0.03); return { uc: (k - (n - 1) / 2) * (wu + 0.03), vc: 0.36, wu, tile: true }; },
    focus: () => ({ uc: -0.69, vc: 0.36, wu: 0.43, tile: true }),
    lens:  k => ({ uc: -0.15 + k * 0.45, vc: 0.36, wu: 0.42, tile: true }),
    // Fræða & þjálfa: staðreyndirnar í röð nær spilaranum, kjarnastaðreyndin fyrir miðju fjær
    fact:  (k, n) => ({ uc: (k - (n - 1) / 2) * 0.64, vc: 0.18, wu: 0.6, tile: true }),
    core:  () => ({ uc: 0, vc: 0.66, wu: 0.9, tile: true }),
    // Samstarf: verkin í röðum við nærbrúnina (3 í röð), vogin stendur fyrir aftan þau
    verk:  (k, n) => efsGridSlot(k, n, 3, 104, 36, 6, efs.g.figBase - 14)
  },
  phone: {
    task:  () => ({ uc: 0, vc: 0.84, wu: 0.26 }),
    step:  (k, n) => {
      const row = Math.floor(k / 2), inRow = Math.min(2, n - row * 2);
      return { uc: ((k % 2) - (inRow - 1) / 2) * 0.92, vc: row ? 0.2 : 0.52, wu: 0.86, tile: true };
    },
    focus: () => ({ uc: 0, vc: 0.52, wu: 1.1, tile: true }),
    lens:  k => ({ uc: (k - 1) * 0.59, vc: 0.2, wu: 0.56, tile: true }),
    fact:  (k, n) => ({ uc: (k - (n - 1) / 2) * 0.57, vc: 0.2, wu: 0.53, tile: true }),
    core:  () => ({ uc: 0, vc: 0.55, wu: 1.0, tile: true }),
    verk:  (k, n) => efsGridSlot(k, n, 2, 88, 30, 3, efs.g.figBase - 10)
  }
};

// Spil í reitum (mest maxW × maxH pixlar, bil gap) milli nærbrúnarinnar og minTop (þar fyrir
// ofan stendur t.d. vogin). Spilin minnka ef borðið er lítið (stórir pixlar eða lítill sími).
// Skilar u/v-miðju og breidd fyrir efsSlotPlacement.
function efsGridSlot(k, n, cols, maxW, maxH, gap, minTop) {
  const g = efs.g, rows = Math.ceil(n / cols), r = Math.floor(k / cols), c = k % cols;
  const inRow = Math.min(cols, n - r * cols);
  const yBot = g.yn - 4, yTop = Math.max(g.yf + 4, minTop || 0);
  const hpx = Math.max(24, Math.min(maxH, Math.floor((yBot - yTop - (rows - 1) * gap) / rows)));
  // breiddin miðast við öftustu röðina (þar er borðið mjóst), svo allar raðir séu eins
  const zFar = g.F / Math.max(1, yBot - hpx / 2 - (rows - 1) * (hpx + gap) - g.yh);
  const wpx = Math.min(maxW, Math.floor((2 * g.HW / zFar - 8 - (cols - 1) * gap) / cols));
  const rr = rows - 1 - r;                         // 0 = næst spilaranum
  const yc = yBot - hpx / 2 - rr * (hpx + gap);
  const Z = g.F / Math.max(1, yc - g.yh);
  const xc = (c - (inRow - 1) / 2) * (wpx + gap);
  return { uc: xc * Z / g.HW, vc: (Z - 1) / (g.Zf - 1), wu: wpx * Z / g.HW, tile: true, h: hpx };
}
const EFS_TILE_H = { pc: 44, phone: 42 };   // lágmarkshæð skrefaspils á skjá (pixlar), svo textinn rúmist
const EFS_TILE_BAND = 0.22;   // hlutfall litaða bandsins neðst á skrefaspili
const EFS_TILE_LINES = 2;     // mest tvær línur af titli (sú síðasta styttist með „…“ ef þarf)

function efsSlotPlacement(slot) {
  const g = efs.g, key = g.phone ? 'phone' : 'pc';
  const f = EFS_SLOTS[key][slot.kind] || EFS_SLOTS[key].step;
  const s = f(slot.k || 0, slot.n || 1);
  let dv;
  if (s.tile) {
    // dýpt svo spilið verði EFS_TILE_H pixlar á hæð á skjánum (dy/dv = F·(Zf−1)/Z²)
    const Z = 1 + s.vc * (g.Zf - 1);
    dv = (s.h || EFS_TILE_H[key]) * Z * Z / (g.F * (g.Zf - 1));
  } else {
    dv = Math.min(1.4 * s.wu * g.HW / (g.F * (g.Zf - 1)), 0.5);
  }
  return { uc: s.uc, vc: s.vc, wu: s.wu, dv, tile: !!s.tile, u0: s.uc - s.wu / 2, u1: s.uc + s.wu / 2, v0: s.vc - dv / 2, v1: s.vc + dv / 2 };
}

// Staðsetning spila á borðinu (u/v-miðja, breidd wu, dýpt dv með réttu 5:7 hlutfalli)
function efsPlacement(i) {
  const g = efs.g, cards = (S.ef && S.ef.cards) || [];
  const c = cards[i];
  if (c.slot) return efsSlotPlacement(c.slot);
  if (c.row) {
    const R = EFS_ROWS[g.phone ? 'phone' : 'pc'][c.row] || EFS_ROWS.pc.far;
    const same = cards.map((x, k) => k).filter(k => cards[k].row === c.row);
    const k = same.indexOf(i), m = same.length;
    const sk = m >= 4 ? 0.8 : 1;                 // 4 spil í röð (Krufning frá Degi 3): aðeins minni
    const wu = R.wu * sk, uc = (k - (m - 1) / 2) * R.su * sk + R.shift, vc = R.vc;
    const dv = Math.min(1.4 * wu * g.HW / (g.F * (g.Zf - 1)), R.dvMax);
    return { uc, vc, wu, dv, u0: uc - wu / 2, u1: uc + wu / 2, v0: vc - dv / 2, v1: vc + dv / 2 };
  }
  const wu = c.side ? (g.phone ? 0.34 : 0.3) : (g.phone ? 0.44 : 0.38);
  // dýpt í v-einingum svo spilið sé 1:1.4 í heiminum (sjá skýringu efst)
  let dv = 1.4 * wu * g.HW / (g.F * (g.Zf - 1));
  let uc, vc;
  if (c.side) {
    uc = g.phone ? 0.6 : 0.76;
    vc = g.phone ? 0.16 : 0.36;
  } else {
    const row = cards.map((x, k) => k).filter(k => !cards[k].side);
    const k = row.indexOf(i), m = row.length;
    const su = g.phone ? 0.48 : 0.44;
    // á PC færist röðin aðeins til vinstri þegar spil liggur til hliðar, svo þau skarist ekki
    const shift = (!g.phone && cards.some(x => x.side)) ? -0.12 : 0;
    uc = (k - (m - 1) / 2) * su + shift;
    vc = g.phone ? (cards.some(x => x.side) ? 0.56 : 0.48) : 0.45;
  }
  dv = Math.min(dv, 0.7);
  return { uc, vc, wu, dv, u0: uc - wu / 2, u1: uc + wu / 2, v0: vc - dv / 2, v1: vc + dv / 2 };
}

// ---------------------------------------------------------------------------
// Bakgrunnur (veggur + lampi) — teiknaður einu sinni á hverja stærð
// ---------------------------------------------------------------------------
function efsBuildBg() {
  const { W, H, g } = efs;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x2 = c.getContext('2d');
  const img = x2.createImageData(W, H), d = img.data;
  const lampX = g.cx, lampY = Math.max(8, Math.round(g.yf * 0.1));
  const board = g.phone ? 12 : 16;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - lampX) / (W * 0.62), dy = (y - lampY) / (H * 0.95);
      let b = 1.05 - Math.sqrt(dx * dx + dy * dy) * 1.25;       // lampaljós
      b += 0.18 * Math.max(0, 1 - Math.abs(x - g.cx) / (W * 0.18)) * Math.max(0, 1 - Math.abs(y - (g.yf - 60)) / (H * 0.3)); // bjarmi bak við skjólstæðing
      const bx = x % board;
      if (bx === 0) b -= 0.22;                                 // fjalaskil
      else if (bx === 1) b += 0.06;
      b += (efsHash(Math.floor(x / board), Math.floor(y / 5)) - 0.5) * 0.06;  // viðaráferð
      const rail = Math.round(g.yf * 0.62);
      if (y === rail) b -= 0.25; else if (y === rail + 1) b += 0.12;           // brík á veggnum
      const lv = Math.max(0, Math.min(EFS_WALL.length - 1, Math.floor(b * (EFS_WALL.length - 1) + EFS_BAYER[(y & 3) * 4 + (x & 3)])));
      const col = EFS_WALL_RGB[lv], o = (y * W + x) * 4;
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
  }
  x2.putImageData(img, 0, 0);
  // Hangandi lampi
  const p = (x, y, w, h, col) => { x2.fillStyle = col; x2.fillRect(Math.round(x), Math.round(y), w, h); };
  const lx = Math.round(lampX);
  p(lx, 0, 1, lampY, '#0a0705');
  p(lx - 7, lampY, 15, 2, EFS_INK);
  p(lx - 9, lampY + 2, 19, 5, '#8a5f1e'); p(lx - 8, lampY + 2, 17, 1, '#c99438'); p(lx - 9, lampY + 6, 19, 1, EFS_INK);
  p(lx - 4, lampY + 7, 9, 2, '#ffe9b0'); p(lx - 2, lampY + 9, 5, 1, '#fff6d8');
  efs.bg = c;
}

// ---------------------------------------------------------------------------
// Borðið (plankar sem stefna að hvarfpunkti, ljóspollur, dithering)
// ---------------------------------------------------------------------------
// Skilar nýjum striga. Talblöðrusamtölin (drawVnBord í scenes.js) nota sama borð.
// g: { phone, cx, yh, yn, yf, Zf, HW, F, front } — sjá efsLayout().
function efsTeiknaBord(W, H, g) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x2 = c.getContext('2d');
  const img = x2.createImageData(W, H), d = img.data;
  const plankU = g.phone ? 0.25 : 0.18;
  const put = (x, y, col) => { const o = (y * W + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; };
  const ink = efsHex(EFS_INK);
  for (let y = g.yf; y <= g.yn; y++) {
    const Z = g.F / (y + 0.5 - g.yh), v = (Z - 1) / (g.Zf - 1);
    const px1u = Z / g.HW;                       // eitt pixel í u-einingum á þessari línu
    const xl = Math.ceil(g.cx - g.HW / Z), xr = Math.floor(g.cx + g.HW / Z);
    for (let x = Math.max(0, xl); x <= Math.min(W - 1, xr); x++) {
      const u = (x + 0.5 - g.cx) * Z / g.HW;
      if (x === xl || x === xr || y === g.yf) { put(x, y, ink); continue; }
      const pf = (u + 1) / plankU, plank = Math.floor(pf), fu = (pf - plank) * plankU;
      // lýsing: lampapollur í miðju borði, dekkra út í kanta og fjær
      const du = u * 0.85, dvv = (v - 0.48) * 1.5;
      let b = 0.92 - Math.sqrt(du * du + dvv * dvv) * 0.62 - v * 0.12;
      if (fu < px1u) b -= 0.3;                                  // plankaskil
      else if (fu < px1u * 2) b += 0.05;
      const gr = Math.sin(v * 38 + plank * 2.3 + Math.sin(u * 9 + plank) * 1.6);
      b += gr > 0.86 ? -0.1 : (gr < -0.9 ? 0.06 : 0);          // æðar í viðnum
      b += (efsHash(plank, 77) - 0.5) * 0.1;                     // hver planki með sinn lit
      if (y === g.yf + 1) b += 0.12;                             // fjærbrún grípur ljós
      if (y >= g.yn - 1) b += 0.22;                              // nærbrún
      const lv = Math.max(0, Math.min(EFS_WOOD.length - 1, Math.floor(b * (EFS_WOOD.length - 1) + EFS_BAYER[(y & 3) * 4 + (x & 3)])));
      put(x, y, EFS_WOOD_RGB[lv]);
    }
  }
  // Framhlið borðsins (þykktin, næst spilaranum)
  for (let y = g.yn + 1; y < H; y++) {
    const t = (y - g.yn) / g.front;
    const xl = Math.ceil(g.cx - g.HW), xr = Math.floor(g.cx + g.HW);
    for (let x = Math.max(0, xl); x <= Math.min(W - 1, xr); x++) {
      if (y === g.yn + 1) { put(x, y, ink); continue; }
      const b = 0.42 - t * 0.35 + ((x % 23 === 0) ? -0.15 : 0);
      const lv = Math.max(0, Math.min(EFS_WOOD.length - 1, Math.floor(b * 5 + EFS_BAYER[(y & 3) * 4 + (x & 3)])));
      put(x, y, EFS_WOOD_RGB[lv]);
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}

// ---------------------------------------------------------------------------
// Pixlaletur (bitmap, 5 px hátt, hástafir + íslenskir stafir). Hvert tákn er
// línur af '#'/'.'. Kommur yfir stöfum eru teiknaðar í 2 px bili ofan við.
// ---------------------------------------------------------------------------
const EFS_GLYPHS = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.',
  E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#',
  I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.',
  P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|#.#|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.',
  T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.', W: '#...#|#...#|#.#.#|##.##|#...#',
  X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###',
  'Ð': '.##.|.#.#|####|.#.#|.##.', 'Þ': '#..|##.|#.#|##.|#..', 'Æ': '.###|#.#.|####|#.#.|#.##',
  0: '###|#.#|#.#|#.#|###', 1: '.#.|##.|.#.|.#.|###', 2: '##.|..#|.#.|#..|###', 3: '##.|..#|.#.|..#|##.',
  4: '#.#|#.#|###|..#|..#', 5: '###|#..|##.|..#|##.', 6: '.##|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.',
  8: '###|#.#|###|#.#|###', 9: '###|#.#|###|..#|##.',
  '.': '.|.|.|.|#', ',': '.|.|.|#|#', ':': '.|#|.|#|.', '%': '#.#|..#|.#.|#..|#.#', '-': '..|..|##|..|..',
  '/': '..#|..#|.#.|#..|#..', '&': '.#.|#.#|.#.|#.#|.##', '?': '##.|..#|.#.|...|.#.', '!': '#|#|#|.|#',
  '(': '.#|#.|#.|#.|.#', ')': '#.|.#|.#|.#|#.', '+': '...|.#.|###|.#.|...', '•': '..|..|##|..|..',
  "'": '#|#|.|.|.', '"': '#.#|#.#|...|...|...', '×': '...|#.#|.#.|#.#|...'
};
const EFS_ACCENT = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ý': 'Y', 'Ö': 'O' };
const EFS_ALIAS = { '„': '"', '“': '"', '”': '"', '‚': "'", '‘': "'", '’': "'", '–': '-', '—': '-', '·': '•' };
const efsGlyphCache = {};
function efsGlyphRows(ch) {
  if (efsGlyphCache[ch]) return efsGlyphCache[ch];
  const g = EFS_GLYPHS[ch];
  const rows = g ? g.split('|') : null;
  efsGlyphCache[ch] = rows;
  return rows;
}
function efsPixChars(text) {
  // Bráðabirgðamerkið (kafli 2) passar ekki á lítið spil; það sést þegar spilinu er lyft
  let s = String(text || '');
  if (typeof EF_TODO !== 'undefined') s = s.split(EF_TODO).join('').trim();
  return s.replace(/…/g, '...').toLocaleUpperCase('is').split('').map(ch => EFS_ALIAS[ch] || ch);
}
function efsPixCharW(ch) {
  if (ch === ' ') return 2;
  const base = EFS_ACCENT[ch] || ch, rows = efsGlyphRows(base);
  return rows ? rows[0].length : 3;
}
function efsPixWidth(text, scale = 1) {
  const cs = efsPixChars(text);
  if (!cs.length) return 0;
  return (cs.reduce((w, ch) => w + efsPixCharW(ch) + 1, 0) - 1) * scale;
}
// Teiknar texta; y = efri brún stafanna (kommur fara 2 px ofar). Skilar breidd.
function efsText(ctx, text, x, y, col, scale = 1, align = 'center', maxW = 9999) {
  let s = String(text || '');
  if (!s) return 0;
  while (s.length > 1 && efsPixWidth(s, scale) > maxW) s = s.slice(0, -2).trimEnd() + '…';
  const w = efsPixWidth(s, scale);
  let cx = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  const cy = Math.round(y);
  ctx.fillStyle = col;
  efsPixChars(s).forEach(ch => {
    if (ch === ' ') { cx += 3 * scale; return; }
    const base = EFS_ACCENT[ch] || ch, rows = efsGlyphRows(base);
    const gw = rows ? rows[0].length : 3;
    if (rows) rows.forEach((r, ry) => { for (let rx = 0; rx < r.length; rx++) if (r[rx] === '#') ctx.fillRect(cx + rx * scale, cy + ry * scale, scale, scale); });
    else ctx.fillRect(cx, cy + 4 * scale, gw * scale, scale);   // óþekkt tákn
    if (ch === 'Ö') { ctx.fillRect(cx, cy - 2 * scale, scale, scale); ctx.fillRect(cx + (gw - 1) * scale, cy - 2 * scale, scale, scale); }
    else if (EFS_ACCENT[ch]) { const ax = cx + Math.floor(gw / 2) * scale; ctx.fillRect(ax + scale, cy - 2 * scale, scale, scale); ctx.fillRect(ax, cy - scale, scale, scale); }
    cx += (gw + 1) * scale;
  });
  return w;
}
// Skiptir í mest 2 línur
function efsWrap(text, maxW, scale = 1) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [''];
  words.forEach(wd => {
    const cur = lines[lines.length - 1];
    const tryS = cur ? cur + ' ' + wd : wd;
    if (efsPixWidth(tryS, scale) <= maxW || !cur) lines[lines.length - 1] = tryS;
    else lines.push(wd);
  });
  return lines.slice(0, 2);
}

// ---------------------------------------------------------------------------
// Litlar pixlamyndir (þegar spilið hefur enga mynd)
// ---------------------------------------------------------------------------
function efsGlyph(ctx, key, x, y) {
  const p = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); };
  if (key === 'adapt') {          // skiptilykill
    p(3, 2, 5, 5, '#94a3b8'); p(5, 2, 2, 2, '#f8f3e4'); p(6, 6, 3, 3, '#64748b'); p(8, 8, 3, 3, '#64748b'); p(10, 10, 3, 3, '#475569'); p(3, 2, 1, 5, EFS_INK);
  } else if (key === 'coach') {   // múrveggur
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) p(1 + k * 5 + (r % 2 ? 2 : 0), 2 + r * 3, 4, 2, r % 2 ? '#b52b2b' : '#e05252');
  } else if (key === 'concern') { // viðvörunarþríhyrningur (áhyggjuspil)
    for (let r = 0; r < 12; r++) p(8 - Math.floor(r / 2), 2 + r, 1 + 2 * Math.floor(r / 2), 1, '#e05252');
    p(7, 5, 2, 5, '#fff6d8'); p(7, 11, 2, 2, '#fff6d8');
  } else if (key === 'tal') {     // talpunktaspjald með línum (Málsvörn)
    p(3, 1, 10, 14, '#f8f3e4'); p(3, 1, 10, 1, EFS_INK);
    for (let r = 0; r < 4; r++) p(5, 4 + r * 3, r === 3 ? 4 : 6, 1, '#7a6a52');
  } else if (key === 'kvidi') {   // talblaðra (erfið setning úr símtalinu)
    p(2, 3, 12, 7, '#f8f3e4'); p(3, 2, 10, 1, '#f8f3e4'); p(3, 10, 10, 1, '#f8f3e4'); p(4, 11, 2, 2, '#f8f3e4'); p(3, 13, 1, 1, '#f8f3e4');
    p(5, 5, 1, 3, '#e05252'); p(7, 5, 1, 3, '#e05252'); p(10, 5, 1, 3, '#e05252');
  } else if (key === 'collab') {  // dagatal
    p(2, 3, 12, 10, '#f8f3e4'); p(2, 3, 12, 3, '#267340'); p(4, 1, 1, 3, EFS_INK); p(11, 1, 1, 3, EFS_INK);
    p(4, 8, 2, 2, '#4fb06d'); p(7, 8, 2, 2, '#cfc3a7'); p(10, 8, 2, 2, '#cfc3a7');
  } else if (key === 'kvold') {   // máni (kvöldið)
    p(5, 2, 5, 1, '#ecc26c'); p(3, 3, 4, 1, '#ecc26c'); p(2, 4, 4, 2, '#ecc26c'); p(1, 6, 4, 4, '#ecc26c');
    p(2, 10, 4, 2, '#ecc26c'); p(3, 12, 4, 1, '#ecc26c'); p(5, 13, 6, 1, '#ecc26c'); p(10, 12, 3, 1, '#c99438');
    p(2, 6, 1, 4, '#fff6d8'); p(12, 3, 1, 1, '#fff6d8'); p(14, 6, 1, 1, '#fff6d8');
  } else {                        // gjallarhorn (málsvörn)
    p(2, 6, 3, 4, '#c99438'); p(5, 4, 3, 8, '#ecc26c'); p(8, 2, 3, 12, '#ecc26c'); p(11, 1, 2, 14, '#7a5416'); p(3, 10, 2, 3, '#7a5416');
  }
}

function efsArtImage(art) {
  const src = art && typeof CARD_ART_IMAGES !== 'undefined' ? CARD_ART_IMAGES[art] : null;
  if (!src) return null;
  if (!efs.imgs[src]) {
    const im = new Image();
    im.onload = () => { efs.faces = {}; efs.dirty = true; };
    im.src = src;
    efs.imgs[src] = im;
  }
  const im = efs.imgs[src];
  return (im.complete && im.naturalWidth) ? im : null;
}

// ---------------------------------------------------------------------------
// Spilaflötur (teiknaður uppréttur, svo varpaður á borðið)
// ---------------------------------------------------------------------------
function efsFace(card, FW, FH) {
  const key = `${card.key}|${card.tile ? 't' : ''}|${card.up ? 1 : 0}|${card.grey ? 1 : 0}|${card.art}|${card.band || ''}|${card.paper || ''}|${FW}x${FH}`;
  if (efs.faces[key]) return efs.faces[key];
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const x = c.getContext('2d');
  const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (card.tile) {
    // Skrefaspil: pappír með borða neðst (textinn er teiknaður óbjagaður ofan á, sjá efsTileLabels)
    p(0, 0, FW, FH, EFS_INK);
    p(1, 1, FW - 2, FH - 2, card.paper || '#ece4cf');
    p(1, 1, FW - 2, 1, '#fffaf0');
    const bh = Math.max(9, Math.round(FH * EFS_TILE_BAND));
    p(2, FH - bh - 2, FW - 4, bh, EFS_INK);
    p(3, FH - bh - 1, FW - 6, bh - 2, card.band || '#cfc3a7');
    p(1, FH - 2, FW - 2, 1, '#cfc3a7');
  } else if (!card.up) {
    p(0, 0, FW, FH, EFS_INK);
    p(1, 1, FW - 2, FH - 2, '#1f4a46');
    for (let yy = 2; yy < FH - 2; yy++) for (let xx = 2; xx < FW - 2; xx++) {
      if (((xx + yy) % 6 === 0) || ((xx - yy + 600) % 6 === 0)) p(xx, yy, 1, 1, '#2b5f59');
    }
    p(2, 2, FW - 4, 1, '#3d7a73');
    x.strokeStyle = '#c99438'; x.lineWidth = 1; x.strokeRect(3.5, 3.5, FW - 7, FH - 7);
    const mx = Math.floor(FW / 2), my = Math.floor(FH * 0.42);
    for (let k = 0; k < 6; k++) { p(mx - k, my - 5 + k, k * 2 + 1, 1, '#ecc26c'); p(mx - k, my + 6 - k, k * 2 + 1, 1, '#ecc26c'); }
    p(mx, my - 5, 1, 12, '#fff6d8');
  } else {
    const adv = card.key === 'advocate';
    p(0, 0, FW, FH, EFS_INK);
    p(1, 1, FW - 2, FH - 2, card.paper || (adv ? '#dbe5ef' : '#ece4cf'));
    p(1, 1, FW - 2, 1, '#fffaf0');
    p(1, FH - 2, FW - 2, 1, adv ? '#a9bccf' : '#cfc3a7');
    // mynd
    const ib = Math.min(24, FW - 12), ix = Math.round((FW - ib) / 2), iy = 5;
    p(ix - 1, iy - 1, ib + 2, ib + 2, EFS_INK);
    p(ix, iy, ib, ib, '#2b2520');
    const im = efsArtImage(card.art);
    x.imageSmoothingEnabled = false;
    if (im) x.drawImage(im, ix, iy, ib, ib);
    else if (card.art && typeof drawArt === 'function') {
      const t = document.createElement('canvas'); t.width = 24; t.height = 24; drawArt(t, card.art); x.drawImage(t, ix, iy, ib, ib);
    } else efsGlyph(x, card.key, ix + Math.round((ib - 16) / 2), iy + Math.round((ib - 16) / 2));
    // borði fyrir merkið neðst (textinn er teiknaður óbjagaður ofan á, sjá efsCardLabels)
    const ty = FH - 13;
    p(3, ty, FW - 6, 10, EFS_INK);
    p(4, ty + 1, FW - 8, 8, card.band || (card.key === 'coach' ? '#e05252' : '#ecc26c'));
  }
  if (card.grey) {                // Málsvörn sem var hafnað: grátt og dauft
    x.globalCompositeOperation = 'saturation';
    p(0, 0, FW, FH, '#808080');
    x.globalCompositeOperation = 'source-over';
    p(1, 1, FW - 2, FH - 2, 'rgba(30,26,22,0.45)');
  }
  efs.faces[key] = c;
  return c;
}

// Varpa uppréttum fleti á borðið, línu fyrir línu
function efsDrawQuad(face, pl, lift, widthK, alpha) {
  const { ctx, g } = efs;
  const top = efsProj(0, pl.v1).y, bot = efsProj(0, pl.v0).y;
  const FH = face.height, FW = face.width;
  ctx.globalAlpha = alpha;
  for (let y = Math.floor(top); y < Math.ceil(bot); y++) {
    const Z = g.F / (y + 0.5 - g.yh), v = (Z - 1) / (g.Zf - 1);
    const t = (v - pl.v0) / (pl.v1 - pl.v0);
    if (t < 0 || t > 1) continue;
    const sr = Math.min(FH - 1, Math.max(0, Math.floor((1 - t) * FH)));
    const hw = (pl.u1 - pl.u0) / 2 * widthK;
    const xa = Math.round(g.cx + (pl.uc - hw) * g.HW / Z), xb = Math.round(g.cx + (pl.uc + hw) * g.HW / Z);
    if (xb - xa < 1) continue;
    ctx.drawImage(face, 0, sr, FW, 1, xa, y - lift, xb - xa, 1);
  }
  ctx.globalAlpha = 1;
}
function efsShadowQuad(pl, off) {
  const { ctx, g } = efs;
  const top = efsProj(0, pl.v1).y, bot = efsProj(0, pl.v0).y;
  ctx.fillStyle = 'rgba(10,5,2,0.45)';
  for (let y = Math.floor(top); y < Math.ceil(bot); y++) {
    const Z = g.F / (y + 0.5 - g.yh);
    const xa = Math.round(g.cx + pl.u0 * g.HW / Z), xb = Math.round(g.cx + pl.u1 * g.HW / Z);
    ctx.fillRect(xa + off, y + off, xb - xa, 1);
  }
}

// Texti spilsins teiknaður ÓBJAGAÐUR ofan á varpaða spilið (annars verður hann ólæsilegur)
// Texti með dökkri útlínu, lóðrétt miðjaður um y
function efsTextO(ctx, text, x, y, col, scale, maxW) {
  const ty = Math.round(y - 5 * scale / 2);
  [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]].forEach(([ox, oy]) => efsText(ctx, text, x + ox, ty + oy, EFS_INK, scale, 'center', maxW));
  efsText(ctx, text, x, ty, col, scale, 'center', maxW);
}
function efsCardLabels(card, pl, lift, FH) {
  const { ctx, g } = efs;
  const mid = efsProj(pl.uc, pl.vc);
  const wpx = pl.wu * g.HW / mid.Z;
  if (!card.up) {
    const cp = efsProj(pl.uc, pl.v0 + pl.dv * 0.2);
    efsTextO(ctx, card.clock, cp.x, cp.y - lift, '#ecc26c', 1, wpx + 8);
    return;
  }
  const tp = efsProj(pl.uc, pl.v0 + pl.dv * (8 / FH)), tagY = tp.y - lift;
  // Of þröngt (sími): aðeins heitið, á borðanum. Allt sést þegar spilinu er lyft.
  if (wpx < 56) { efsText(ctx, card.bandText || card.title, tp.x, Math.round(tagY - 2), '#1c1814', 1, 'center', wpx - 6); return; }
  // Heiti undir myndinni (mest 2 línur), merkið á borðanum neðst
  const nameV = pl.v1 - pl.dv * ((5 + 24 + 4) / FH + 0.1);
  const lines = efsWrap(card.title, wpx - 4);
  const np = efsProj(pl.uc, nameV);
  const lh = 8, ny = np.y - lift - (lines.length - 1) * lh / 2;
  lines.forEach((ln, k) => efsText(ctx, ln, np.x, Math.round(ny + k * lh - 2), '#1c1814', 1, 'center', wpx - 2));
  efsText(ctx, card.tag, tp.x, Math.round(tagY - 2), '#1c1814', 1, 'center', wpx - 8);
}

// Skrefaspil: lítið merki efst (t.d. SKREF 2), heitið í mest 2 línum og borðatexti neðst
function efsTileLabels(card, pl, lift) {
  const { ctx, g } = efs;
  const mid = efsProj(pl.uc, pl.vc);
  const wpx = pl.wu * g.HW / mid.Z;
  const top = efsProj(pl.uc, pl.v1).y - lift, bot = efsProj(pl.uc, pl.v0).y - lift;
  const h = bot - top, bh = Math.max(9, Math.round(h * EFS_TILE_BAND));
  if (card.kicker) efsText(ctx, card.kicker, mid.x, Math.round(top + 3), card.kickerInk || '#7a5416', 1, 'center', wpx - 6);
  const areaTop = top + (card.kicker ? 10 : 4), areaBot = bot - bh - 3;
  // lítið spil (t.d. stórir pixlar): aðeins ein lína, sem styttist með „…“
  const maxLines = Math.max(1, Math.min(EFS_TILE_LINES, Math.floor((areaBot - areaTop + 3) / 8)));
  let lines = efsWrap(card.title, wpx - 6);
  if (lines.length > maxLines) lines = lines.slice(0, maxLines - 1).concat([lines.slice(maxLines - 1).join(' ')]);
  const ny = Math.round((areaTop + areaBot) / 2 - (lines.length * 8 - 3) / 2);
  lines.forEach((ln, k) => efsText(ctx, ln, mid.x, ny + k * 8, '#1c1814', 1, 'center', wpx - 4));
  if (card.bandText) efsText(ctx, card.bandText, mid.x, Math.round(bot - 2 - bh / 2 - 2.5), card.bandInk || '#1c1814', 1, 'center', wpx - 8);
}

// Merki leikjanna, teiknuð óbjöguð við efri horn spilsins (eins og textinn):
// hjarta = heilög ósk (hægri), hak = samþykkt, ör = lækkuð um þrep (vinstri)
const EFS_MARKS = {
  heart: { col: '#e05252', hi: '#ffb4b4', rows: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'] },
  check: { col: '#4fb06d', hi: '#b6f0c6', rows: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'] },
  down:  { col: '#ecc26c', hi: '#fff6d8', rows: ['..###..', '..###..', '#######', '.#####.', '..###..', '...#...'] }
};
function efsDrawMarks(card, pl, lift) {
  const marks = card.marks || [];
  if (!marks.length || !card.up) return;
  const { ctx } = efs;
  marks.forEach(m => {
    const mk = EFS_MARKS[m];
    if (!mk) return;
    const right = m === 'heart';
    const p = efsProj(right ? pl.u1 : pl.u0, pl.v1);
    // á skrefaspilum situr merkið inni í horninu (þar er pláss); annars yfir horninu
    const x0 = Math.round(p.x) + (card.tile ? (right ? -10 : 3) : (right ? -5 : -2)), y0 = Math.round(p.y - lift) + (card.tile ? 3 : -3);
    ctx.fillStyle = EFS_INK;
    mk.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') ctx.fillRect(x0 + x - 1, y0 + y - 1, 3, 3); });
    ctx.fillStyle = mk.col;
    mk.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') ctx.fillRect(x0 + x, y0 + y, 1, 1); });
    ctx.fillStyle = mk.hi;
    ctx.fillRect(x0 + (m === 'check' ? 6 : 1), y0 + (m === 'check' ? 0 : 1), 1, 1);
  });
}

// Útlínur spils (hvar músin er, eða skotmark valins nálgunarspils)
function efsOutline(pl, lift, col = '#ecc26c') {
  const { ctx } = efs;
  const a = efsProj(pl.u0, pl.v1), b = efsProj(pl.u1, pl.v1), c = efsProj(pl.u1, pl.v0), d = efsProj(pl.u0, pl.v0);
  ctx.strokeStyle = col; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(a.x) - 0.5, Math.round(a.y - lift) - 1.5);
  ctx.lineTo(Math.round(b.x) + 0.5, Math.round(b.y - lift) - 1.5);
  ctx.lineTo(Math.round(c.x) + 0.5, Math.round(c.y - lift) + 0.5);
  ctx.lineTo(Math.round(d.x) - 0.5, Math.round(d.y - lift) + 0.5);
  ctx.closePath(); ctx.stroke();
}

// ---------------------------------------------------------------------------
// Skjólstæðingurinn (sest við fjærri endann; borðið hylur neðri hlutann)
// ---------------------------------------------------------------------------
let efsPortCv = null;
function efsDrawFigure() {
  const { ctx, g } = efs, f = efs.fig;
  const mood = (S.ef && S.ef.mood) || 'thinking';
  const x = Math.round(g.cx + f.dx), base = Math.round(g.figBase + f.dy);
  ctx.save();
  if (f.rot) { ctx.translate(x, base); ctx.rotate(f.rot); ctx.translate(-x, -base); }
  ctx.imageSmoothingEnabled = false;
  let drawn = false;
  if (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.drawEfFigure === 'function') {
    drawn = ACTIVE_CLIENT.drawEfFigure(ctx, x, base, mood, efs.blink) !== false;
  }
  if (!drawn) {
    // Varaleið: 64×64 andlitsmyndin í tvöfaldri stærð (heiltala, engin móða)
    if (!efsPortCv) { efsPortCv = document.createElement('canvas'); efsPortCv.width = 64; efsPortCv.height = 64; }
    drawClientPortrait(efsPortCv, mood, efs.blink);
    ctx.drawImage(efsPortCv, x - 64, base - 128, 128, 128);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Bolli = Traust (vökvinn sýnir hve mikið)
// ---------------------------------------------------------------------------
function efsCupPos() {
  // Glasið stendur á borðinu hjá skjólstæðingnum (vinstra megin við hann).
  // Þegar spil liggja í röðum (leikirnir) fer það utar svo það lendi ekki undir þeim.
  const rows = S.ef && (S.ef.cards || []).some(c => c.row || c.slot);
  return efsProj(rows ? (efs.g.phone ? -0.94 : -0.84) : (efs.g.phone ? -0.62 : -0.56), 0.78);
}
function efsDrawCup() {
  const { ctx } = efs;
  const pos = efsCupPos();
  const gw = 20, gh = 26;
  const x = Math.round(pos.x) - gw, y = Math.round(pos.y) - gh + Math.round(efs.cupDy);
  const p = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); };
  const tr = Math.max(0, Math.min(100, Math.round(S.trust || 0)));
  // skuggi
  p(-2, gh - 1, gw + 26, 3, 'rgba(10,5,2,0.45)');
  // glerglas: sést í gegn hve mikið er í því (= Traust)
  p(0, 0, gw, gh, EFS_INK);
  p(1, 0, gw - 2, gh - 1, '#3a3a3a');
  p(2, 1, gw - 4, gh - 3, '#5d5a52');                          // tómt gler
  const inner = gh - 4, lvl = Math.round(inner * tr / 100);
  if (lvl > 0) {
    p(2, gh - 2 - lvl, gw - 4, lvl, '#6b3f1d');                // kaffið
    p(2, gh - 2 - lvl, gw - 4, 1, '#c8955a');                  // froða/yfirborð
    p(3, gh - 1 - lvl, 2, Math.max(0, lvl - 2), '#8a5530');
  }
  p(2, 1, 2, gh - 4, 'rgba(255,255,255,0.35)');                // glampi á glerinu
  p(gw - 4, 3, 1, gh - 8, 'rgba(255,255,255,0.18)');
  p(0, 0, gw, 1, '#b8b2a2');                                   // barmurinn
  // merkimiði sem hallar upp að glasinu: TRAUST + prósenta
  const lx = gw + 2, ly = gh - 17, lw = 29, lh = 16;
  p(lx, ly, lw, lh, EFS_INK);
  p(lx + 1, ly + 1, lw - 2, lh - 2, '#ece4cf');
  p(lx + 1, ly + 1, lw - 2, 1, '#fffaf0');
  efsText(ctx, 'TRAUST', x + lx + lw / 2, y + ly + 3, '#7a5416', 1, 'center');
  efsText(ctx, `${tr}%`, x + lx + lw / 2, y + ly + 9, '#1c1814', 1, 'center');
}

// ---------------------------------------------------------------------------
// Teikna allt
// ---------------------------------------------------------------------------
function efsDraw() {
  if (!efs.g || !S || !S.ef) return;
  const { ctx, W, H } = efs;
  if (!efs.bg) efsBuildBg();
  if (!efs.tbl) efs.tbl = efsTeiknaBord(efs.W, efs.H, efs.g);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(efs.bg, 0, 0);
  const marks = [];
  efsDrawFigure();
  ctx.drawImage(efs.tbl, 0, 0);
  // Leikur getur látið glasið víkja (Samstarf: vogin stendur þar)
  const lk0 = S.ef.stage === 'game' && typeof efLeikur === 'function' ? efLeikur() : null;
  if (!(lk0 && lk0.cup === false)) efsDrawCup();
  (S.ef.cards || []).forEach((card, i) => {
    const a = efsAnim(card, i);
    if (a.t <= 0) return;
    const pl0 = efsPlacement(i);
    // gefa: rennur frá skjólstæðingnum (fjær, miðja) á sinn stað
    const uc = pl0.uc * a.t, vc = 1.08 + (pl0.vc - 1.08) * a.t;
    const pl = Object.assign({}, pl0, { uc, vc, u0: uc - pl0.wu / 2, u1: uc + pl0.wu / 2, v0: vc - pl0.dv / 2, v1: vc + pl0.dv / 2 });
    const FW = Math.max(18, Math.round(pl0.wu * efs.g.HW / efsProj(pl0.uc, pl0.vc).Z));
    const FH = pl0.tile ? Math.max(10, Math.round(efsProj(pl0.uc, pl0.v0).y - efsProj(pl0.uc, pl0.v1).y)) : Math.round(FW * 1.4);
    const shown = a.view === undefined ? card : Object.assign({}, card, { up: a.view });
    const face = efsFace(shown, FW, FH);
    const hov = efs.hover === i && a.t >= 1 && !card.grey;
    const tgt = a.t >= 1 && (efs.targets || []).includes(i);
    const lift = Math.round(a.lift + (hov ? 3 : 0) + (tgt ? 1 : 0) + (card.cur ? 3 : 0) + Math.sin(a.t * Math.PI) * 10);
    const alpha = Math.min(1, a.t * 2.5) * (card.dim ? 0.45 : 1);
    efsShadowQuad(pl, lift > 0 ? 2 : 1);
    efsDrawQuad(face, pl, lift, Math.abs(a.flip), alpha);
    if (a.t >= 1 && Math.abs(a.flip) > 0.7) {
      ctx.globalAlpha = card.dim ? 0.55 : 1;
      if (pl0.tile) efsTileLabels(shown, pl, lift);
      else efsCardLabels(shown, pl, lift, face.height);
      ctx.globalAlpha = 1;
      // merkin teiknast á eftir öllum spilunum, svo næsta spil hylji þau ekki
      if ((shown.marks || []).length) marks.push({ shown, pl, lift, alpha: card.dim ? 0.55 : 1 });
    }
    if (card.ring) efsOutline(pl, lift, card.ring);          // leikurinn ræður litnum (t.d. tilbúin staðreynd)
    else if (card.pick) efsOutline(pl, lift, '#7ee787');     // valið (skref, linsa)
    else if (card.hot) efsOutline(pl, lift, '#ecc26c');      // skjólstæðingurinn benti á þetta
    else if (tgt) efsOutline(pl, lift, hov ? '#fff6d8' : '#5eead4');
    else if (hov) efsOutline(pl, lift, '#fff6d8');
  });
  marks.forEach(m => { ctx.globalAlpha = m.alpha; efsDrawMarks(m.shown, m.pl, m.lift); ctx.globalAlpha = 1; });
  // Leikurinn teiknar ofan á (t.d. skýið og hugsanirnar í Fræða & þjálfa)
  const lk = S.ef.stage === 'game' && typeof efLeikur === 'function' ? efLeikur() : null;
  if (lk && lk.drawScene) { ctx.save(); lk.drawScene(ctx); ctx.restore(); }
}

// Hreyfistaða spils eftir auðkenni (card.id), annars eftir sæti
function efsAnim(card, i) {
  const k = (card && card.id) || ('i' + i);
  return efs.anim[k] || (efs.anim[k] = { t: 1, flip: 1, lift: 0 });
}

// Smellir/mús: hvaða spil (vísir) er undir punkti (skjáhnit)
function efsHit(clientX, clientY) {
  if (!efs.cv || !efs.g || !S.ef) return -1;
  const r = efs.cv.getBoundingClientRect();
  const x = (clientX - r.left) / efs.P, y = (clientY - r.top) / efs.P;
  const cards = S.ef.cards || [];
  for (let i = cards.length - 1; i >= 0; i--) {
    const a = efsAnim(cards[i], i);
    if (a.t < 1) continue;
    const pl = efsPlacement(i);
    for (const dy of [0, 3]) {           // líka ef spilið er lyft
      const q = efsUnproj(x, y + dy);
      if (q && q.u >= pl.u0 && q.u <= pl.u1 && q.v >= pl.v0 && q.v <= pl.v1) return i;
    }
  }
  return -1;
}

// Skjárétthyrningur spils (fyrir lyftingu úr borðinu)
function efsCardRect(i) {
  if (!efs.cv || !efs.g) return null;
  const pl = efsPlacement(i), r = efs.cv.getBoundingClientRect(), P = efs.P;
  const a = efsProj(pl.u0, pl.v0), b = efsProj(pl.u1, pl.v0), c = efsProj(pl.u0, pl.v1);
  const left = r.left + a.x * P, right = r.left + b.x * P, top = r.top + c.y * P, bottom = r.top + a.y * P;
  return { left, top, width: right - left, height: bottom - top, right, bottom };
}

// Talblaðran fylgir skjólstæðingnum
function efsPlaceBubble() {
  const b = document.getElementById('ef-bubble');
  if (!b || !efs.g || !efs.cv) return;
  const g = efs.g, P = efs.P;
  const wrap = document.getElementById('ef-stage').getBoundingClientRect();
  const r = efs.cv.getBoundingClientRect();
  const offX = r.left - wrap.left, offY = r.top - wrap.top;
  // Blaðran situr við höfuðið og stélið vísar á munninn (um 78 px ofan við neðri brún myndarinnar)
  const mouthY = offY + (g.figBase - 78) * P;
  // Leikur með eitthvað framan við eða yfir höfðinu (skýið í Fræða & þjálfa, vogin í
  // Samstarfi): blaðran efst í síma og fjær höfðinu á PC
  const lk = S.ef && S.ef.stage === 'game' && typeof efLeikur === 'function' ? efLeikur() : null;
  const top = !!(lk && lk.bubbleTop);
  b.classList.remove('smatt', 'nafn');
  const ofan = g.phone || wrap.width < 900;           // of mjótt til að hafa blöðruna við hliðina á höfðinu
  b.classList.toggle('tail-down', ofan);
  if (ofan) {
    // Sími og tafla: yfir alla breiddina (mest 560 px) fyrir ofan höfuðið, stélið niður að hvirflinum (eins og í viðtalinu)
    const EFS_STEL = 15, hvirfill = offY + (g.figBase - 113) * P;
    const v = Math.max(8, Math.round((wrap.width - 560) / 2));
    b.style.left = b.style.right = v + 'px'; b.style.bottom = '';
    if (g.phone && lk && lk.nafnIBlodru) { b.classList.add('nafn'); b.dataset.nafn = ACTIVE_CLIENT.name + ': '; }
    // Ekki pláss ofan við höfuðið (lítill sími) eða skýið (Fræða & þjálfa): minni blaðra án stéls svo andlitið sjáist
    const mork = hvirfill + 12 - (S.ef && S.ef.stage === 'game' && S.ef.path === 'coach' ? 30 * P / 2 : 0);
    if (b.classList.contains('nafn') ? efs.H * P < 420 : 4 + b.offsetHeight + EFS_STEL > mork) b.classList.add('smatt');
    b.style.top = (top || b.classList.contains('smatt') ? 4 : Math.round(hvirfill - EFS_STEL - b.offsetHeight + 6)) + 'px';
    b.style.setProperty('--tail-x', Math.max(14, Math.round(offX + g.cx * P - v - 25)) + 'px');   // oddurinn á miðju höfðinu
  } else {
    b.style.removeProperty('--tail-x');
    b.style.right = ''; b.style.bottom = '';
    b.style.left = Math.round(offX + (g.cx + (top ? 84 : 42)) * P) + 'px';
    b.style.top = Math.round(mouthY - 26) + 'px';
  }
}

// ---------------------------------------------------------------------------
// Lykkja og stærðarbreytingar (hreinsað í efsStop)
// ---------------------------------------------------------------------------
function efsStart() {
  if (!efs.fontsHooked && document.fonts && document.fonts.ready) {
    efs.fontsHooked = true;
    document.fonts.ready.then(() => { efs.faces = {}; efs.dirty = true; });
  }
  efsLayout();
  if (!efs.ro && typeof ResizeObserver === 'function') {
    efs.ro = new ResizeObserver(() => { if (efsLayout()) efs.dirty = true; });
    efs.ro.observe(document.getElementById('ef-stage'));
  }
  if (!efs.loop) {
    const step = () => {
      efs.loop = requestAnimationFrame(step);
      if (efs.dirty) { efs.dirty = false; efsDraw(); }
    };
    efs.loop = requestAnimationFrame(step);
  }
  efs.dirty = true;
}

function efsStop() {
  if (efs.loop) { cancelAnimationFrame(efs.loop); efs.loop = null; }
  if (efs.ro) { efs.ro.disconnect(); efs.ro = null; }
  efs.hover = -1;
  efs.targets = [];
  efs.fig = { dx: 0, dy: 0, rot: 0 };
  efs.cupDy = 0;
}
