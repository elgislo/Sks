// ============================================================================
// ÁSKORUN DAGSINS (OVAETTUR): óveðursskýið og stikan á spilaborðinu, teiknað á einn striga í heilum pixlum.
// table_v4.js kallar á tengja() í hvert sinn sem borðið teiknar sig og hogg(n) þegar lota lendir.
// Tegund skýsins (d1–d7) ræðst af reglu dagsins (OV_TEG í table_v4.js).
// ============================================================================
const OVAETTUR = (() => {
  const SVART = '#120c10'; let MAX = 53, HA = 26, M = 1, G = null, lykill = null, forsyn = 0;
  let BR = 300, cv, c, K = 2, W = 0, H = 0, bx = 0, by = 0, raf = 0, sidast = 0, s = null, takn = 'd4', undir, rolegt = matchMedia('(prefers-reduced-motion: reduce)').matches, tala, sumE, bordi, bendill = null;
  const laus = () => { s.upptekin = false; if (s.lokid) { s.lokid(); s.lokid = null; } }, sl = (a, b) => a + Math.random() * (b - a), kl = q => q < 0 ? 0 : q > 1 ? 1 : q;
  const fast = (i, k = 1) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
  const lx = n => Math.round(BR * n / MAX), p = (a, b, w, h, l) => { c.fillStyle = l; c.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  const hljod = (f, d, t, v, dl) => { if (typeof tone === 'function') tone(f, d, t, v, dl); };
  const skifa = (p, cx, cy, r, l) => {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); p(cx - w, cy + j, w * 2 + 1, 1, l); }
  };

  // ==========================================================================
  // ÓVÆTTURINN: sama skýið, sjö veður (eitt á hverja tegund áskorunar). A = litur augna og eldinga
  // ==========================================================================
  const ELD = ['...####', '..####.', '..###..', '.######', '...###.', '..###..', '..##...', '.##....', '.#.....'];
  const mynstur = (p, a, b, r, l, z = 1) => r.forEach((s, j) => [...s].forEach((k, i) => { if (k === '#') p(a + i * z, b + j * z, z, z, l); }));
  const dropar = (p, t, n, hr, w, h, l) => { for (let i = 0; i < n; i++) { const y = (t * hr + i * 7.3) % 20; p(-20 + i * 40 / n - y * .3, 18 + y, w, h, l); } };
  const TEG = {
    d1: ['Fyrsti dagur', '#ffe27a', (p, t) => dropar(p, t, 4, 14, 2, 4, '#a9c4c0')],
    d2: ['Hávaði', '#ffb04a', (p, t) => { const f = Math.floor(t * 6) % 3; for (const [y, b, i] of [[22, 30, 0], [27, 38, 1], [32, 22, 2]]) { const q = -22 + ((f + i) % 3) * 3; p(q, y, b, 2, '#d9e4d2'); p(q + b, y - 2, 2, 3, '#d9e4d2'); } }],
    d3: ['Tímapressa', '#7fe6dc', (p, t) => dropar(p, t, 11, 60, 2, 5, '#8fb4b4')],
    d4: ['Verkir', '#ffcf4a', null, ['#ffc93c', 1.5, 1.3]],
    d5: ['Pressa', '#e9f4ee', (p, t) => dropar(p, t, 7, 40, 3, 3, '#e6eee6')],
    d6: ['Svefnlaus', '#c9a8ff', (p, t) => { for (const [a, b, i] of [[-16, 23, 0], [0, 29, 2], [15, 22, 4]]) { const g = Math.sin(t * 3 + i) > -.2 ? 2 : 1; p(a - g, b, g * 2 + 1, 1, '#fbf6e6'); p(a, b - g, 1, g * 2 + 1, '#fbf6e6'); } }],
    d7: ['Lokapróf', '#ff5a3c', (p, t) => { dropar(p, t, 5, 44, 2, 4, '#8fb4b4'); }, ['#ff8a3c', .8, 1]]
  };
  // o = { st: stærð, opid: augun 0–1, ogn: 1 = ógnvekjandi … 0 = aumkunarvert, gin: aukaop í öskri, hvitt, sx, sy: hvert augun horfa }
  // Lífið ræður ogn: hornin skreppa saman, glottið verður að skeifu, augun stækka og fyllast af tárum og skýið fölnar og minnkar.
  function ovaetturinn(p, id, t, o) {
    const [, A0, vedur] = TEG[id], st = o.st, u = o.ogn, B = [[-17, 5, 11], [18, 6, 10], [-8, -6, 14], [8, -4, 13], [0, 7, 14]].map(([a, b, r], i) => [a * st + Math.sin(t * 1.7 + i * 1.9) * 1.1, b * st + Math.sin(t * 2.1 + i) * .9, r * st + Math.sin(t * 1.3 + i * 2) * .6]);
    const [d, m, l, g] = o.hvitt ? Array(4).fill('#fffaea') : u > .72 ? ['#1c1420', '#362638', '#523a4c', '#80606a'] : u > .45 ? ['#172329', '#2d4047', '#475f64', '#7d9492'] : u > .22 ? ['#33454a', '#56696e', '#7a8f8f', '#aebdb5'] : ['#66787b', '#94a5a2', '#b9c6bf', '#e3e9df'];
    if (vedur && G.regn && !o.hvitt && u > .4) vedur(p, t);
    if (!o.hvitt) for (let i = 0; i < 7; i++) { const a = (-18 + i * 6) * st, h = (4 + (i % 2) * 4 + Math.sin(t * 4 + i * 2) * 1.5 + 3) * st * (.3 + u * .8); for (let j = 0; j < h; j++) { const w = (1 - j / h) * 5 * st; p(a - w / 2, 15 * st + j, Math.max(1, w), 1, d); } }          // tætlur að neðan
    for (const [a, b, r] of B) skifa(p, a, b + 2, r, d); for (const [a, b, r] of B) skifa(p, a, b, r - 1, m); for (const [a, b, r] of B.slice(0, 4)) skifa(p, a - 2 * st, b - 3 * st, r - 5 * st, l); p(-13 * st, -16 * st, 8 * st, 2, g); p(-16 * st, -13 * st, 3 * st, 2, g); p(8 * st, -13 * st, 5 * st, 1, g);
    if (o.hvitt) return;
    const hl = 13 * st * kl((u - .3) / .6); for (const s of [-1, 1]) for (let j = 0; j < hl; j++) { const w = (1 - j / hl) * 6 * st; p(s * (13 + j * .55 / st) * st - w / 2, -13 * st - j, Math.max(1, w), 1, j > hl * .55 ? '#d9c9b0' : l); }                                                        // hornin
    const n = Math.round((10 - (1 - u) * 1.5) * st), hae = (6.5 + (1 - u) * 4) * st * o.opid, halli = kl(u * 1.25) * 2 - 1, A = u > .35 ? A0 : '#f4f6ec', midja = (-2.5 + (1 - u) * 1.5) * st;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {                          // augun: grimmar rifur sem verða kringlótt og döpur
      const x = s * (3 * st + i), q = (i + .5) / n, h = hae * Math.sqrt(Math.sin(q * Math.PI)) * (u > .5 ? .85 : 1), y = midja + (.5 - q) * 6 * halli * st - (u > .5 ? 0 : h * .15); p(x, y - (u > .3 ? 1.6 * st : 1), 1, h + (u > .3 ? 3 : 2) * st, SVART); if (h < 1.2) continue; p(x, y, 1, h, A); if (u > .35 && q > .25 && q < .7 && h > 3) p(x, y + 1, 1, Math.max(1, h - 2.5), '#fffdf0');
    }
    if (o.opid > .5) for (const s of [-1, 1]) { const b = Math.round((u > .5 ? 2 : u > .3 ? 3 : 4) * Math.max(.8, st)), h = Math.max(2, Math.min(b + (u > .5 ? 1 : 0), hae - 1)), x = s * (3 * st + n / 2) - b / 2 + o.sx * 1.6 * st, y = midja + hae * .3 - (u > .5 ? 0 : 1) + o.sy * 1.2 * st; p(x, y, b, h, SVART); if (u < .5) p(x, y, Math.max(1, b >> 1), Math.max(1, b >> 1), '#ffffff'); }
    if (u > .5 || o.gin) {                                                          // glottið
      const w = Math.round((8 + u * 5) * st), op = (1.5 + 6 * Math.max(0, u - .5) * 2 + o.gin * 5) * st; for (let i = -w; i <= w; i++) { const q = 1 - (i / w) ** 2, y = (8.5 - Math.abs(i / w) * 3) * st, h = op * q, tn = Math.abs(((i + 42) % 6) - 3); p(i, y - 1, 1, h + 2, SVART); if (h > 2) { p(i, y + h * .45, 1, h * .5, A); p(i, y, 1, Math.min(h, tn * 1.1 * st), '#e8e0d0'); const nd = Math.min(h * .6, (3 - tn) * st); if (nd > 0) p(i, y + h - nd, 1, nd, '#e8e0d0'); } }
    } else { const w = Math.round((u > .3 ? 7 : 5) * st), sk = u > .3 ? 0 : 1, tr = u < .3 ? Math.round(Math.sin(t * 26) * .7) : 0; for (let i = -w; i <= w; i++) p(i + tr, (9.5 + (sk ? (i / w) ** 2 * 3 : (Math.abs(i) % 4 < 2 ? 1 : 0))) * st, 1, 2, SVART); }                                           // samanbitnar varir, svo skeifa
    if (u < .34) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const y = (t * 15 + k * 9 + (s > 0 ? 4 : 0)) % 18; p(s * (3 * st + n * .6) - 1, midja + hae + y, 2, 3, y < 3 ? '#d9f2f4' : '#7fc6d8'); }                                                                                   // tárin
  }
  const AU = 112, auka = document.createElement('canvas'); auka.width = auka.height = AU;
  function utlina(teikna) {                                                         // teiknar í aukastriga og dregur dökka útlínu utan um allt
    const k = auka.getContext('2d', { willReadFrequently: true }), q = (a, b, w, h, l) => { k.fillStyle = l; k.fillRect(Math.round(a) + 56, Math.round(b) + 50, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
    k.clearRect(0, 0, AU, AU); teikna(q); const m = k.getImageData(0, 0, AU, AU), d = m.data, N = AU * AU, er = new Uint8Array(N); for (let i = 0; i < N; i++) er[i] = d[i * 4 + 3] > 100 ? 1 : 0;
    for (let i = 0; i < N; i++) if (!er[i]) { const a = i % AU; if ((a && er[i - 1]) || (a < AU - 1 && er[i + 1]) || er[i - AU] || er[i + AU]) { d[i * 4] = 18; d[i * 4 + 1] = 12; d[i * 4 + 2] = 16; d[i * 4 + 3] = 255; } }
    k.putImageData(m, 0, 0); return auka;
  }
  const solin = (p, r, t) => { for (let i = 0; i < 10; i++) { const h = i * Math.PI / 5 + Math.floor(t * 2) * Math.PI / 10, L = r + 5 + (i % 2) * 2; p(Math.cos(h) * L - 2, Math.sin(h) * L - 2, 4, 4, '#e8963c'); } skifa(p, 0, 0, r, '#ffd36b'); skifa(p, -1, -1, r - 3, '#fff3cf'); };

  // ==========================================================================
  // Dagurinn á bak við óveðrið
  // ==========================================================================
  function dagur(t) {
    p(bx, by, BR, HA, '#efb06c'); p(bx, by + 11, BR, HA, '#f6c988'); p(bx, by + 20, BR, HA, '#fbe2ae'); const sx = bx + BR - 58, sy = by + 17;
    for (let i = 0; i < 14; i++) { const h = i * Math.PI / 7 + t * .22; for (let r = 15; r < 200; r += 2) if (Math.abs(Math.sin(h) * r) < 28) { const g = Math.max(2, r * .1); p(sx + Math.cos(h) * r - g / 2, sy + Math.sin(h) * r - g / 2, g, g, r < 90 ? '#fbd694' : '#f6c988'); } }
    skifa(p, sx, sy, 12 + Math.round(Math.sin(t * 2)), '#ffe9a8'); skifa(p, sx, sy, 9, '#fffaea');
    for (let i = 0; i < 4; i++) { const q = bx + ((t * (4 + i * 2) + i * 95) % (BR + 50)) - 25; for (const [u, v, r] of [[0, 1, 2], [5, 0, 4], [11, 1, 3]]) skifa(p, q + u, by + 6 + (i % 2) * 4 + v, r, '#fffaea'); }
    for (let i = 0; i < BR; i++) {
      const h1 = Math.round(12 + Math.sin(i / 27) * 3 + Math.sin(i / 11)), h2 = Math.round(7 + Math.sin(i / 34 + 2) * 2); p(bx + i, by + HA - h1, 1, h1, '#a9b27a'); p(bx + i, by + HA - h1, 1, 1, '#c9cf97'); p(bx + i, by + HA - h2, 1, h2, '#6f8c5a'); p(bx + i, by + HA - h2, 1, 1, '#94ad6c');
      if ([23, 34, 88, 131, 139, 196, 262, 271].includes(i)) { const g = 3 + i % 2; p(bx + i, by + HA - h1 - 4, 2, 5, '#6b4a30'); skifa(p, bx + i, by + HA - h1 - 6, g, '#55733f'); skifa(p, bx + i - 1, by + HA - h1 - 7, g - 2, '#7d9a55'); }
      if (fast(i, 6) > .9) { const sv = Math.round(Math.sin(t * 2 + i) * .8); p(bx + i, by + HA - h2 + 3, 1, 3, '#48663b'); p(bx + i + sv - 1, by + HA - h2 + 1, 3, 2, ['#fbf6e6', '#ffd36b', '#d8574f'][i % 3]); }
    }
  }
  // Óveðrið sem fyllir stikuna: sjóðandi, blóðrauð ský. x = hvert það nær. Jaðarinn er sjálf skýin, ekki svartur kantur
  function ovedrid(x, t, A) {
    if (x <= 0) return; const u = s.ogn, hr = .5 + u * 1.4, LAG = [[.22, 10, 15, '#4a1324', 5], [.5, 10, 17, '#74192c', -8], [.8, 10, 16, '#a52a35', 12]], jadar = x < BR, xi = jadar ? Math.max(0, x - 9) : BR;
    c.save(); c.beginPath(); c.rect(bx, by, BR, HA); c.clip();
    if (jadar) { const J = [[.06, 7, 0], [.3, 8, 0], [.52, 8, 1], [.74, 7, 2], [1, 8, 2]].map(([y, r, k], i) => [bx + x - r + Math.sin(t * 2.4 * hr + i * 2.1) * 1.6, by + HA * y, Math.min(r, x), k]); for (const [a, b, r] of J) skifa(p, a + 1, b, r, '#ff8f6a'); for (const [a, b, r, k] of J) skifa(p, a, b, r, LAG[k][3]); }
    c.beginPath(); c.rect(bx, by, xi, HA); c.clip(); p(bx, by, BR, HA, '#2a0c18');
    LAG.forEach(([y, r, bil, l, v], k) => { const n = Math.ceil(BR / bil) + 3; for (let i = 0; i < n; i++) { const q = ((i * bil + t * v * hr) % (n * bil) + n * bil) % (n * bil) - bil, r1 = r + Math.sin(t * 2.2 * hr + i * 1.7 + k) * 2, y1 = by + HA * y + 4 + Math.sin(t * 1.6 * hr + i * 2.3) * 2; if (k === 2) { skifa(p, bx + q, y1 - 1, r1, '#d9483f'); skifa(p, bx + q, y1 + 1, r1, l); } else skifa(p, bx + q, y1, r1, l); } });
    p(bx, by, BR, 2, '#3a0f1e'); p(bx, by + HA - 3, BR, 3, '#7a1f2e');
    for (const e of s.eldingar) { let q = e.x; for (let i = 0; i < HA / 3; i++) { const n = q + (fast(i, Math.floor(e.x)) - .5) * 11; for (let k = 0; k < 3; k++) p(q + (n - q) * k / 3 - 1, by + i * 3 + k, 3, 1, k ? A : '#fffdf0'); q = n; } }
    c.restore();
  }
  // Járnramminn með þyrnum. Þeir skreppa saman eftir því sem skýið veikist
  function ramminn(A, t) {
    const th = 2 + Math.round(s.ogn * (HA > 22 ? 6 : 3)), J = ['#20262a', '#434d50', '#76827f'], tind = (x, y, u, v, L) => { for (let i = 0; i < L; i++) { const w = Math.max(1, Math.round((1 - i / L) * 7)); for (const [g, l] of [[2, SVART], [0, J[1]]]) p(x + u * i - (v ? (w + g) / 2 : 0), y + v * i - (u ? (w + g) / 2 : 0), v ? w + g : 1, u ? w + g : 1, l); p(x + u * i - (v ? w / 2 : 0), y + v * i - (u ? w / 2 : 0), 1, 1, J[2]); } p(x + u * L - (v ? 1 : 0), y + v * L - (u ? 1 : 0), v ? 2 : 1, u ? 2 : 1, SVART); };
    for (const q of [.2, .4, .6, .8]) { tind(bx + BR * q, by - 5, 0, -1, th); tind(bx + BR * q, by + HA + 4, 0, 1, th); } tind(bx + BR + 5, by + HA / 2, 1, 0, th + 6); for (const y of [by - 4, by + HA + 3]) tind(bx + BR + 1, y, 0, y < by ? -1 : 1, th + 4);
    p(bx - 6, by - 6, BR + 12, HA + 12, SVART); p(bx - 5, by - 5, BR + 10, HA + 10, J[1]); p(bx - 5, by - 5, BR + 10, 1, J[2]); p(bx - 5, by + HA + 3, BR + 10, 2, J[0]); p(bx - 2, by - 2, BR + 4, HA + 4, J[0]); p(bx - 1, by - 1, BR + 2, HA + 2, SVART);
    for (let i = 0; i < 11; i++) { const x = bx + 14 + i * (BR - 28) / 10; for (const y of [by - 4, by + HA + 2]) { p(x, y, 2, 2, J[0]); p(x, y, 1, 1, J[2]); } }
    const g = Math.sin(t * 4) > 0 && !s.sigur; for (const y of [by - 5, by + HA - 2]) { p(bx + BR - 2, y, 7, 7, SVART); p(bx + BR - 1, y + 1, 5, 5, s.sigur ? '#ffd36b' : g ? A : '#8e2233'); p(bx + BR - 1, y + 1, 2, 2, '#fffaea'); }
  }

  // ==========================================================================
  // Fuglinn: kemur þegar fer að létta til og sest þar sem sólin skín
  // ==========================================================================
  function fugl(f, t) {
    const x = Math.round(f.x), y = Math.round(f.y), v = f.flug ? Math.floor(t * 14 + f.x) % 2 : 2, q = (a, b, w, h, l) => p(x + (f.h > 0 ? a : 8 - a - w), y + b, w, h, l), hr = !f.flug && Math.sin(t * 2.3 + 1) > .8 ? 1 : 0;
    q(1, 1 + hr, 7, 6 - hr, SVART); q(0, 3, 3, 2, SVART); q(5, -1 + hr, 5, 5, SVART); q(2, 2 + hr, 5, 4 - hr, '#d8574f'); q(6, hr, 3, 3, '#d8574f'); q(3, 5, 4, 1, '#fbe2ae'); q(7, 1 + hr, 1, 1, '#fffaea'); q(10, 1 + hr, 2, 1, '#ffd36b');
    if (v === 0) { q(2, -3, 4, 5, SVART); q(3, -2, 2, 4, '#a63f3f'); } else if (v === 1) { q(2, 4, 4, 5, SVART); q(3, 4, 2, 4, '#a63f3f'); } else { q(2, 3 + hr, 3, 2, '#a63f3f'); q(3, 7, 1, 1, '#ffd36b'); q(5, 7, 1, 1, '#ffd36b'); }
  }
  const saeti = () => ({ x: bx + (lx(s.hp) + BR) / 2 - 4, y: by - 13 });

  // ==========================================================================
  // Atburðir. s.rod er listi { t, f } sem rammi() keyrir þegar tíminn kemur
  // ==========================================================================
  const eftir = (t, f) => s.rod.push({ t: s.nu + t, f }), agnir = (n, f) => { for (let i = 0; i < n; i++) s.agnir.push({ t: 0, lif: sl(.4, .9), g: 300, st: 2, ...f(i) }); };
  const drunur = (v = 1) => { hljod(52, .7, 'sawtooth', .09 * v); hljod(41, .9, 'sine', .2 * v, .05); hljod(66, .5, 'sawtooth', .06 * v, .18); };
  function koma() {                                                                 // innkoman
    s.upptekin = true; s.hp = 0; s.fyll = s.vofa = 0; s.augu = 0; tala.textContent = 0; drunur(.8);
    for (let i = 1; i <= MAX; i++) eftir(.25 + i * .017, () => { s.hp = s.fyll = s.vofa = i; tala.textContent = i; if (i % 4 === 0) hljod(60 + i * 2, .06, 'sawtooth', .04); s.titr = Math.max(s.titr, 1.4); });
    eftir(1.35, () => { s.augu = 1; s.oskur = 1.1; s.titr = 10; [180, 140, 110].forEach((f, i) => hljod(f, .5, 'sawtooth', .06, i * .09)); s.leiftur = .1; s.eldingar.push({ x: bx + BR * .3, t: .25 }, { x: bx + BR * .72, t: .3 }); drunur(); hljod(740, .3, 'square', .02); }); eftir(2.3, () => { laus(); });
  }
  // Skurðirnir: fjöldi, stærð og þykkt ráðast af skaðanum; átt, sveigja og staður eru aldrei eins tvisvar í röð
  function himinelding() {
    const [, , , e] = TEG[takn], nedst = G.svaedi[3], x0 = s.ax + sl(-34, 14) * (K === 1 ? .8 : 1), x1 = s.ax - sl(33, 44) * (K === 1 ? .85 : 1), P = [], stig = K === 1 ? 7 : 8, n = Math.ceil(nedst / stig), G2 = [];
    for (let i = 0; i <= n; i++) P.push([x0 + (x1 - x0) * Math.min(1, i / n * 1.7) + (i && i < n ? (i % 2 ? 1 : -1) * sl(2, 5) : 0), i * stig]);
    for (const k of [2, 4, 7]) if (P[k]) { let [x, y] = P[k]; const h = k % 4 ? 1 : -1, g = [[x, y]]; for (let i = 0; i < 3; i++) { x += h * sl(3, 7); y += sl(3, 7); g.push([x, y]); } G2.push(g); }
    s.himinn.push({ P, G2, t: 0, l: e[0] }); s.himinT = e[1] + Math.random() * e[2]; s.leiftur = .05; const q = P[n]; hljod(1400, .04, 'sawtooth', .012); hljod(58, .5, 'sawtooth', .035, .08);
    agnir(rolegt ? 0 : 7, () => ({ x: q[0], y: nedst, vx: sl(-70, 70), vy: sl(-110, -30), lif: sl(.2, .45), l: Math.random() < .5 ? '#fffdf0' : e[0] }));
  }
  function malaHiminn(d) {
    if (TEG[takn][3] && G.regn && s.augu && !s.deyr && !s.sigur && s.ogn > .3 && (s.himinT -= d) <= 0) himinelding();
    const strik = (P, b, l) => { for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], [u, v] = P[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)))); for (let k = 0; k < n; k++) p(x + (u - x) * k / n - b / 2, y + (v - y) * k / n, b, 1, l); } };
    s.himinn = s.himinn.filter(e => { e.t += d; if (e.t > .42) return false; if (e.t > .12 && e.t < .18) return true; const br = e.t < .3, A = K === 1 ? [4, 2] : [5, 3]; if (br) for (const g of e.G2) strik(g, 2, e.l); strik(e.P, br ? A[0] : 3, e.l); if (br) strik(e.P, A[1], '#fffdf0'); return true; });
  }
  function skurdir(n) {
    const fj = n < 6 ? 1 : n < 11 ? 1 + (Math.random() < .4) : n < 19 ? 2 + (Math.random() < .5) : 3 + Math.floor(sl(0, 3)), L = 18 + n * 1.7, b = 2.5 + n * .32, S = [];
    for (let i = 0; i < fj; i++) {
      let h, i2 = 0; do h = sl(0, Math.PI * 2); while (i2++ < 20 && Math.abs(Math.sin(h - s.sidastaHorn)) < .5); s.sidastaHorn = h; const sidast = i === fj - 1, z = fj === 1 ? 1 : sidast ? 1.25 : sl(.55, .85);
      S.push({ h, L: L * z, b: b * z, kr: Math.random() < .45 ? sl(.25, .6) * (Math.random() < .5 ? -1 : 1) : sl(-.08, .08), dx: sidast ? 0 : sl(-1, 1), dy: sidast ? 0 : sl(-7, 7), t: 0, bid: i ? S[i - 1].bid + (n < 19 ? .13 : sidast ? .2 : .085) : 0 });
    }
    return S;
  }
  function hogg(n) {
    if (!s || s.hp <= 0 || n <= 0) return; if (s.upptekin) { s.rod = []; s.hp = s.fyll = s.vofa = s.rett; s.augu = 1; s.innkomin = true; } forsyn = 0; undir.textContent = '';
    const a = s.hp, b = Math.max(0, a - n), nn = a - b, daudi = !b, cx = bx + (lx(a) + lx(b)) / 2, br = Math.max(26, lx(nn)), S = skurdir(nn), afl = kl(nn / 26), tSid = S[S.length - 1].bid; s.upptekin = true; s.sar = cx;
    S.forEach((k, i) => eftir(k.bid, () => {                                        // leiftrið sker
      const sidast = i === S.length - 1; k.x = cx + k.dx * br * .3; k.y = by + HA / 2 + k.dy; s.skurdir.push(k); s.titr = (2 + afl * 9) * (sidast ? 1 : .55); s.kippur = Math.max(.45, afl + .3); s.hvitt = .05 + afl * .05; s.stopp = sidast ? .02 + afl * .06 : .015;
      agnir(5 + Math.round(afl * 14), () => ({ x: k.x + sl(-9, 9), y: k.y + sl(-9, 9), vx: Math.cos(k.h) * sl(20, 190) + sl(-50, 50), vy: Math.sin(k.h) * sl(20, 190) + sl(-90, 30), st: Math.random() < .3 ? 3 : 2, l: ['#fffaea', '#ffd36b', '#d9483f'][Math.floor(sl(0, 3))] }));
      const f = sl(.85, 1.2); hljod(1500 * f, .05, 'sawtooth', .025); hljod(620 * f, .09, 'triangle', .05, .02); hljod((sidast ? 78 : 105) * f, .1 + afl * .15, 'sine', .12 + afl * .12); if (sidast) s.fyll = b;                  // óveðrið hörfar strax, sárið glóir eftir
    }));
    const t1 = tSid + .1 + afl * .24, gapa = daudi ? .05 : .055 - afl * .029; eftir(t1, () => { s.sumT = 1; s.sum = 0; });
    for (let i = 1; i <= nn; i++) eftir(t1 + i * gapa, () => {                      // sárið brennur upp og talan telur
      s.hp = s.vofa = a - i; s.sum = i; s.sumHopp = 1; tala.textContent = s.hp; sumE.textContent = '−' + i; const st = Math.floor(i / 5); hljod(262 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12 + st / 2.4 % 2), .07, 'triangle', .055);
      agnir(3, () => ({ x: bx + lx(s.hp), y: by + sl(0, HA), vx: sl(-10, 60), vy: sl(-90, -30), g: -30, l: ['#ffd36b', '#ff9f4a', '#fffaea'][Math.floor(sl(0, 3))] })); if (i % 5 === 0) { s.titr = Math.max(s.titr, 2.5 + st); s.kippur = Math.max(s.kippur, .4); }
    });
    const t2 = t1 + nn * gapa + (.15 + afl * .23); eftir(t2, () => { s.sumT = 2; s.sumB = s.nu; });
    eftir(t2 + .16, () => { s.sumT = 0; s.talaHopp = 1; s.titr = Math.max(s.titr, (2 + afl * 9) * .5); hljod(196, .12, 'triangle', .11); hljod(98, .16, 'sine', .14); if (daudi) fall(); else if (b <= Math.ceil(MAX / 2) && !s.kiknad) kikna(); else laus(); });
  }
  function kikna() {                                                                // hálfnað: glottið hverfur og fuglinn þorir að koma
    s.kiknad = true; s.titr = 5; s.kippur = 1; [392, 349, 294, 233].forEach((f, i) => hljod(f, .16, 'triangle', .06, i * .1));
    eftir(.5, () => { laus(); if (!s.fugl) { const q = saeti(); s.fugl = { x: W + 10, y: q.y - 45, h: -1, flug: 1, til: 1 }; } });
  }
  function fall() {
    s.deyr = s.nu; if (s.fugl) s.fugl.til = 0; for (let i = 0; i < 9; i++) eftir(i * .11, () => { s.titr = 1 + i * .3; hljod(520 - i * 34 + (i % 2) * 40, .09, 'triangle', .05); });
    eftir(1.25, () => {
      s.deyr = 0; s.sigur = s.nu; s.leiftur = .1; s.titr = 12; const x = s.ax, y = s.ay; s.hringar.push({ x, y, t: 0, st: 1.5 }, { x, y, t: -.12, st: 1 }); bordi.hidden = false; hljod(48, .7, 'sine', .25);
      agnir(rolegt ? 0 : 50, i => { const h = sl(0, 6.28), v = sl(60, 330); return { x, y, vx: Math.cos(h) * v, vy: Math.sin(h) * v, g: 60, st: i % 3 ? 3 : 5, l: ['#2d4047', '#475f64', '#fffaea', '#ffd36b'][i % 4] }; });
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { hljod(f, .3, 'triangle', .08, .1 + i * .075); hljod(f / 2, .3, 'sine', .05, .1 + i * .075); });
      for (let k = 0; k < 3; k++) eftir(.15 + k * .28, () => agnir(40, i => ({ x: bx + sl(0, BR), y: by, vx: sl(-110, 110), vy: sl(-260, -110), g: 190, lif: sl(1.2, 2.2), st: i % 3 ? 2 : 3, svif: 1, l: ['#ffd36b', '#fffaea', '#d8574f', '#94ad6c', '#6fb0b8'][i % 5] })));
      for (let i = 0; i < 5; i++) s.fuglar.push({ x: -20 - i * 17 - (i % 2) * 6, y: by - 30 - (i % 3) * 9, h: 1, flug: 1, vx: 95 + i * 4 }); eftir(.8, () => { laus(); if (!s.fugl) s.fugl = { x: W + 10, y: by - 60, h: -1, flug: 1, til: 1 }; else s.fugl.til = 1; });
    });
  }

  // ==========================================================================
  // Ramminn
  // ==========================================================================
  // Borðið segir hvar stikan er: g = { W, H, K, bx, by, BR, HA, M, svaedi: [x, y, w, h] } í teiknipixlum
  function maela() {
    if (W !== G.W || H !== G.H || K !== G.K) { ({ W, H, K } = G); cv.width = W; cv.height = H; cv.style.width = W * K + 'px'; cv.style.height = H * K + 'px'; }
    ({ bx, by, BR, HA, M } = G); if (s && s.fugl && !s.fugl.flug) Object.assign(s.fugl, saeti());
    tala.style.left = (bx + BR + 4) * K + 'px'; tala.style.top = (by - 8) * K + 'px'; if (K > 1) { undir.style.left = tala.style.left; undir.style.top = tala.style.top; } Object.assign(bordi.style, { left: (bx - 6) * K + 'px', width: (BR + 12) * K + 'px', top: (by - 9) * K + 'px' });
  }
  function rammi(nu) {
    if (!cv.isConnected || !G || !document.getElementById('b4-lif')) { raf = 0; return; }
    let d = Math.min(.04, Math.max(0, (nu - sidast) / 1000) || 0); sidast = nu; maela(); d *= G.hradi(); if (rolegt) s.titr = 0; const dr = d; if (s.stopp > 0) { s.stopp -= d; d = 0; } s.nu += d; const t = s.nu, A = TEG[takn][1];
    for (const e of s.rod.filter(e => e.t <= t).sort((a, b) => a.t - b.t)) { s.rod.splice(s.rod.indexOf(e), 1); e.f(); }
    for (const [k, v] of [['titr', .004], ['kippur', .003], ['sumHopp', .0004], ['talaHopp', .002]]) s[k] *= Math.pow(v, d); s.hvitt = Math.max(0, s.hvitt - d); s.leiftur = Math.max(0, s.leiftur - d); s.oskur = Math.max(0, s.oskur - d);
    s.ogn += ((s.deyr || s.sigur ? 0 : s.fyll / MAX) - s.ogn) * Math.min(1, d * 5); s.opid += ((s.kippur > .35 && !s.oskur ? .15 : s.augu) - s.opid) * Math.min(1, d * 16);
    s.eldingar = s.eldingar.filter(e => (e.t -= d) > 0); if (s.augu && !s.sigur && Math.random() < d * (.15 + s.ogn * 1.2)) s.eldingar.push({ x: bx + sl(6, Math.max(8, lx(s.fyll) - 6)), t: .12 });
    const hr = m => Math.round(sl(-1, 1) * m), lifir = !s.sigur; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); c.beginPath(); c.rect(...G.svaedi); c.clip();
    if (s.leiftur > .03) { c.globalAlpha = .22; p(0, 0, W, H, '#fffaea'); c.globalAlpha = 1; }
    if (G.regn && s.augu && s.ogn > .2) for (let i = 0; i < s.ogn * 56; i++) { const y = (t * (250 + i % 5 * 30) + i * 71) % (H + 30) - 15; p((i * 47.3 + 30) % (W + 60) - y * .22, y, 1, 8, i % 3 ? '#20453f' : '#2f5c55'); }                                                      // regnið utan um allt
    s.ax = bx - 26 * M; s.ay = by + HA / 2 - (HA > 22 ? 6 : 4) * M; if (s.sigur && G.regn) { const R = Math.min((t - s.sigur) * 900, W + H); for (let i = 0; i < 16; i++) { const h = i * Math.PI / 8 + t * .2; c.fillStyle = i % 2 ? '#1c4237' : '#24523f'; c.beginPath(); c.moveTo(s.ax, s.ay); c.lineTo(s.ax + Math.cos(h) * R, s.ay + Math.sin(h) * R); c.lineTo(s.ax + Math.cos(h + .2) * R, s.ay + Math.sin(h + .2) * R); c.fill(); } }

    malaHiminn(d); c.restore(); c.save(); c.translate(hr(s.titr), hr(s.titr * .7));
    ramminn(A, t); c.save(); c.beginPath(); c.rect(bx, by, BR, HA); c.clip(); if (s.innkomin) dagur(t); else p(bx, by, BR, HA, '#0d0a10');
    const xf = lx(s.fyll), xv = lx(s.vofa); if (xv > xf) { const hv = s.skurdir.length; p(bx + xf - 9, by, xv - xf + 9, HA, hv ? '#fffaea' : '#ffc45a'); if (!hv) { p(bx + xf - 9, by, xv - xf + 9, 3, '#fff0bd'); p(bx + xf - 9, by + HA - 5, xv - xf + 9, 5, '#e8813a'); for (let j = 0; j < HA; j++) p(bx + xv - 2 + Math.sin(j / 2 + t * 30) * 2, by + j, 3, 1, '#fffaea'); } } ovedrid(xf, t, A);
    if (forsyn && s.hp > 0 && !s.upptekin) { const x0 = lx(Math.max(0, s.hp - forsyn)), x1 = lx(s.hp), l = Math.sin(t * 7) > 0 ? '#ffd36b' : '#fffaea'; for (let x = x0; x < x1; x += 2) for (let y = (x >> 1) % 2; y < HA; y += 2) p(bx + x, by + y, 1, 1, 'rgba(20,8,14,.55)'); p(bx + x0, by, 2, HA, l); p(bx + x0, by, x1 - x0, 1, l); p(bx + x0, by + HA - 1, x1 - x0, 1, l); }
    c.restore(); for (let i = 1; i < 4; i++) { p(bx + BR * i / 4, by, 1, 5, SVART); p(bx + BR * i / 4, by + HA - 5, 1, 5, SVART); }
    if (!s.innkomin && s.augu) s.innkomin = true;

    // fuglar
    if (s.fugl) { const f = s.fugl, q = saeti(); if (f.til) { const dx = q.x - f.x, dy = q.y - f.y, L = Math.hypot(dx, dy); if (L < 3) Object.assign(f, q, { flug: 0 }); else { f.flug = 1; f.h = dx > 0 ? 1 : -1; f.x += dx / L * 90 * d; f.y += dy / L * 90 * d + Math.sin(t * 9) * .3; } if (s.titr > 4 && !f.flug) { f.flug = 1; f.y -= 16; } } else { f.flug = 1; f.x += 120 * d; f.y -= 70 * d; f.h = 1; if (f.y < -40) f.y = -40; } fugl(f, t); }
    s.fuglar = s.fuglar.filter(f => { f.x += f.vx * d; fugl({ ...f, y: f.y + Math.sin(t * 5 + f.x / 20) * 3 }, t); return f.x < W + 20; });

    // óvætturinn (eða sólin þegar hann er fallinn)
    const bn = bendill ? [bendill[0] / K - s.ax, bendill[1] / K - s.ay] : [Math.sin(t * .7) * 80, 10], bl = Math.hypot(...bn) || 1, blikk = Math.sin(t * .9) > .985 ? .1 : 1, dq = s.deyr ? kl((t - s.deyr) / 1.25) : 0;
    const st = M * (.7 + s.ogn * .42 + Math.sin(s.oskur * 2.8) * .25 - s.kippur * .14) * (dq > .75 ? Math.max(.15, 1 - (dq - .75) * 3.6) : 1);
    c.drawImage(s.sigur ? utlina(q => solin(q, 17 * M + Math.min(0, Math.round((t - s.sigur - .3) * 40)), t)) : utlina(q => ovaetturinn(q, takn, t, { st, opid: kl(s.opid * blikk) + 0, ogn: s.ogn, gin: Math.sin(s.oskur * 2.8), hvitt: s.hvitt > .02, sx: bn[0] / bl, sy: bn[1] / bl })), Math.round(s.ax - 56 - s.kippur * 5 + hr(s.deyr ? 2 : s.ogn < .3 ? .8 : 0)), Math.round(s.ay - 50 + (lifir ? Math.sin(t * 1.6) * 1.5 : 0)));

    // leiftur, hringar, agnir
    s.skurdir = s.skurdir.filter(k => {                                             // oddurinn þýtur eftir ferlinum og halinn eltir
      k.t += dr; const lif = .17 + k.L * .0018, q = k.t / lif; if (q >= 1) return false; const cs = Math.cos(k.h), sn = Math.sin(k.h), fr = Math.min(1, q * 4), aft = kl((q - .45) / .55), n = Math.ceil(k.L * 2);
      for (const [g, l] of [[3, SVART], [0, '#ffd36b'], [-2.5, '#ffffff']]) for (let i = 0; i <= n; i++) { const e = i / n; if (e > fr || e < aft) continue; const j = e * 2 - 1, w = k.b * Math.sin(Math.pow(e, .8) * Math.PI) * (1 - q * .5) + g; if (w <= (g > 0 ? g + .4 : 0)) continue; const u = j * k.L, v = k.kr * k.L * (1 - j * j); p(k.x + cs * u - sn * v - w / 2, k.y + sn * u + cs * v - w / 2, w, w, l); }
      return true;
    });
    s.hringar = s.hringar.filter(g => { g.t += d; if (g.t < 0) return true; const R = g.t * 420, b = 7 * g.st - g.t * 13; if (b < 1) return false; for (let i = 0, n = Math.ceil(R * 4) + 8; i < n; i++) { const h = i / n * Math.PI * 2; p(g.x + Math.cos(h) * R - b / 2, g.y + Math.sin(h) * R - b / 2, b, b, b > 4 ? '#fffaea' : '#ffd98a'); } return true; });
    s.agnir = s.agnir.filter(q => { q.t += d; q.vy += q.g * d; if (q.svif) { q.vy = Math.min(q.vy, 42); q.vx *= Math.pow(.3, d); } q.x += q.vx * d + (q.svif ? Math.sin(t * 7 + q.y / 9) * .4 : 0); q.y += q.vy * d; if (q.t < q.lif * .75 || Math.sin(t * 60) > 0) p(q.x, q.y, q.st, q.st, q.l); return q.t < q.lif; });

    c.restore();
    // tölurnar
    if (s.sumT) { const n = s.sum, fs = K * (n < 5 ? 26 : n < 13 ? 34 : n < 21 ? 42 : 50) / (K === 1 ? 1.1 : 1.7), q = s.sumT === 2 ? kl((t - s.sumB) / .16) : 0, X = s.sar + (bx + BR - 12 - s.sar) * q * q, Y = Math.max(16, by - 18) + (q ? 14 * q * q - Math.sin(q * Math.PI) * 14 : 0); sumE.hidden = n < 1; Object.assign(sumE.style, { fontSize: fs + 'px', left: X * K + 'px', top: Y * K + 'px', color: n < 5 ? '#fff3cf' : n < 13 ? '#ffd36b' : n < 21 ? '#ff9f4a' : '#ff6a4a', transform: `translate(-50%,-50%) rotate(${s.sumHopp > .3 ? (n % 2 ? 5 : -5) : 0}deg) scale(${(1 + s.sumHopp * .4) * (1 - q * .5)})` }); } else sumE.hidden = true;
    tala.style.transform = `translate(-100%,-100%) scale(${1 + s.talaHopp * .8})`; tala.style.color = s.talaHopp > .4 ? '#ffffff' : s.sigur ? '#ffd36b' : '#ff7a5c';
    raf = requestAnimationFrame(rammi);
  }

  function fylla(hp, intro) {
    s = { rett: hp, himinn: [], himinT: .8, nu: s ? s.nu : 0, hp, fyll: hp, vofa: hp, rod: [], skurdir: [], hringar: [], eldingar: [], agnir: [], fuglar: [], fugl: null, titr: 0, kippur: 0, hvitt: 0, leiftur: 0, stopp: 0, oskur: 0, ogn: hp / MAX, kiknad: hp <= Math.ceil(MAX / 2), sidastaHorn: 0, augu: 1, opid: 1, sumT: 0, sum: 0, sumHopp: 0, talaHopp: 0, deyr: 0, sigur: 0, innkomin: true, upptekin: false };
    bordi.hidden = sumE.hidden = true; tala.textContent = hp; if (!hp) { s.sigur = s.nu || .01; bordi.hidden = false; } else if (intro && !rolegt) { s.opid = 0; s.innkomin = false; koma(); }
    if (hp && s.kiknad) s.fugl = { ...saeti(), h: -1, flug: 0, til: 1 };
  }
  // Kallað í hvert sinn sem borðið teiknar sig. l = lykill dagsins; nýr lykill með intro lætur óvættinn birtast með látum
  function tengja(g, { hreyf, l, tegund, hp, max, spa, intro }) {
    if (!cv) {
      const ny = (m, kl) => { const e = document.createElement(m); e.className = kl; return e; };
      cv = ny('canvas', 'ov-cv'); c = cv.getContext('2d'); undir = ny('small', 'ov-undir'); tala = ny('strong', 'ov-tala'); sumE = ny('b', 'ov-sum'); bordi = ny('div', 'ov-bordi');
      'Dagurinn er unninn!'.split('').forEach((k, i) => { const e = ny('span', ''); e.textContent = k === ' ' ? '\u00a0' : k; e.style.animationDelay = i * 35 + 'ms'; bordi.append(e); });
    }
    if (cv.parentNode !== hreyf) { hreyf.querySelector('#b4-inni').before(cv); const lag = document.createElement('div'); lag.className = 'ov-lag'; lag.append(undir, tala, sumE, bordi); hreyf.querySelector('#b4-inni').after(lag); hreyf.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); bendill = [(e.clientX - r.left) / r.width * W * K, (e.clientY - r.top) / r.height * H * K]; }); hreyf.addEventListener('pointerleave', () => { bendill = null; }); }
    G = g; takn = tegund; MAX = max; cv.parentNode.classList.toggle('ov-tolva', g.K === 2); maela();
    if (lykill !== l || !s || (!s.upptekin && s.hp !== hp)) { if (s && s.lokid) s.lokid(); const nytt = lykill !== l; lykill = l; fylla(hp, nytt && intro); }
    forsyn = spa; if (K === 1) { const e = Math.max(0, hp - spa), h = lx(e) < 60; undir.classList.toggle('haegri', h); undir.style.left = bx + lx(e) + (h ? 5 : -3) + 'px'; undir.style.top = by + HA / 2 + 'px'; } undir.classList.toggle('thrir', hp > 99); undir.textContent = hp > 0 && spa ? '→ ' + Math.max(0, hp - spa) : ''; bordi.classList.toggle('kyrr', !!s.sigur);
    if (!raf) { sidast = performance.now(); raf = requestAnimationFrame(rammi); }
  }
  // Loforð sem lýkur þegar höggið (og fallið) er búið
  return { tengja, hogg: n => new Promise(f => { hogg(n); if (s && s.upptekin) s.lokid = f; else f(); }), get s() { return s; } };
})();
