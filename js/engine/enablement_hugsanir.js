// ============================================================================
// NÝI EFLINGARTÍMINN — FRÆÐA & ÞJÁLFA: HUGSANIRNAR KOMA (js/engine/enablement_hugsanir.js)
// mechanic_plan.md 1.0b („Fræða & þjálfa: Hugsanirnar koma“) og frumgerd_adlaga.html.
// Skráir sig í EF_LEIKIR.coach (sjá efst í enablement.js). Staðan er í S.ef.coach.
//
//   - Óveðursský (hindrunin, með heiti hennar) hangir yfir höfði skjólstæðingsins og
//     sendir hugsanir niður þrjár brautir að honum. Hver hugsun hefur tegund (litur +
//     tákn) og textinn birtist í talblöðrunni þegar hún kemur.
//   - Staðreyndaspilin liggja á borðinu (eitt af hverri tegund, ótakmörkuð notkun).
//     Ýtt á spil sprengir þá hugsun af sömu tegund sem er næst honum; svo hleðst það
//     aftur (EF_HU_KAELING). „Anda djúpt“ hægir á öllu, einu sinni. PC: 1–4.
//   - Kjarkur 3: hugsun sem nær til hans kostar 1. Síðast kemur kjarnatrúin (stór og
//     gul); þá kemur ný staðreynd á borðið.
//   - Föst röð (EF_HU_BYLGJA), hraðinn eykst. Minni hreyfing hægir á öllu.
//   - Árangur: 1 alltaf (hindrunin fer), +1 kjarnatrúin stöðvuð, +1 mest ein hugsun náði
//     til hans. Áhrif: executeAutoCoaching (workshop.js).
// Hugsanirnar, staðreyndirnar og kjarnatrúin eru í js/clients/<nafn>/enablement.js
// (hugsanir[hindrun] eða hugsanir._almennt); varatexti og viðmót í enablement_text.js.
// Rauntímalykkjan (rAF) og lyklahlustarinn eru stöðvuð í stop() (kallað úr efClearFlow)
// og ræst aftur í mount() (efRender). Brotin/agnir eru aðeins útlit og eru ekki í S.
// ============================================================================

// --- Stillingar (tölur sem notandinn stillir í prófun; EFLINGARTIMI_SMIDI.md kafli 7) ---
const EF_HU_KJARKUR = 3;        // hugsanir sem mega ná til hans
const EF_HU_KAELING = 1.4;      // sek sem staðreynd er að hlaðast aftur
const EF_HU_ANDA = 3.5;         // sek sem „Anda djúpt“ hægir á
const EF_HU_ANDA_HRADI = 0.35;  // hraðinn á meðan andað er
const EF_HU_MINNI = 0.6;        // minni hreyfing (prefers-reduced-motion): allt hægar
const EF_HU_LETT = 0.65;         // „Létt“ (erLett() í state.js): allt hægar
const EF_HU_BRAUT_PX = 108;     // lengd brautar í frumgerðinni; hraðinn í bylgjunni er px/sek á henni
const EF_HU_BIL = 50;           // bil milli brauta á borðinu (pixlar senunnar)
// Föst röð (sanngjörn og eins í hvert sinn): [sek, braut 0–2, tegund (0–2 eða 'K' = kjarnatrúin), hraði].
// 16 hugsanir á um 17 sek, hraðinn eykst 26 → 40 px/sek (fyrri hraði, 13 → 20, þótti „mjög hægur“).
// Persóna getur gefið sína eigin röð í hugsanir[…].bylgja.
const EF_HU_BYLGJA = [
  [0.8, 1, 0, 26], [2.4, 0, 1, 27], [3.8, 2, 2, 28],
  [5.0, 1, 1, 29], [6.0, 0, 0, 30], [7.0, 2, 0, 31],
  [8.2, 1, 2, 32], [9.0, 0, 1, 33], [9.8, 2, 2, 34],
  [11.0, 1, 0, 35], [11.6, 0, 2, 36], [12.2, 2, 1, 37],
  [13.4, 0, 0, 38], [14.0, 1, 0, 38], [14.6, 2, 1, 40],
  [16.5, 1, 'K', 18]
];
// Litir tegundanna eftir röð (0–2) og kjarnatrúarinnar (K)
const EF_HU_LITIR = [
  { litur: '#c8553f', ljos: '#e98a6f', dokk: '#7a2a1c', pappir: '#f2d6cb' },
  { litur: '#4d7fc4', ljos: '#86aee6', dokk: '#24406e', pappir: '#d3dff0' },
  { litur: '#4f9e4f', ljos: '#86c986', dokk: '#24552a', pappir: '#d6e9d1' }
];
const EF_HU_KLITUR = { litur: '#d4a53a', ljos: '#f0cf7a', dokk: '#7a5a12', pappir: '#f3e4b4' };
// Tákn tegundanna (5×5), valin í persónutextanum með `takn`
const EF_HU_TAKN = {
  verkur:     ['..#..', '.##..', '#####', '..##.', '..#..'],   // elding
  hradi:      ['#####', '.###.', '..#..', '.###.', '#####'],   // stundaglas
  tilgangur:  ['.###.', '#...#', '#...#', '#...#', '.###.'],   // hringur
  sjalfsmynd: ['..#..', '.###.', '..#..', '.#.#.', '#...#'],   // manneskja
  folk:       ['.....', '.###.', '#.#.#', '.###.', '.....'],   // auga (álit annarra)
  klukka:     ['.###.', '#.#.#', '#.###', '#...#', '.###.']    // klukka
};

let efhuRaf = null;      // rAF-auðkenni lykkjunnar
let efhuLast = 0;
let efhuFx = [];         // útlit: skot, brot, blikk (ekki í S)
let efhuKeyOn = false;

function efhuUi() { return EF_TEXT.hugsanirUi; }
function efhuS() { return (S && S.ef && S.ef.coach) || null; }
function efhuReduce() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}

// Texti persónunnar fyrir hindrunina (hugsanir[hindrun] → hugsanir._almennt → almennur varatexti)
function efhuData() {
  const s = efhuS(), own = efClientText().hugsanir || {}, gen = EF_TEXT.hugsanir || {};
  const cid = s && s.cid;
  const pick = (cid && own[cid]) || own._almennt || (cid && gen[cid]) || gen._almennt || {};
  const d = Object.assign({}, gen._almennt, pick);
  d.tegundir = (Array.isArray(d.tegundir) && d.tegundir.length ? d.tegundir : gen._almennt.tegundir).slice(0, 3);
  d.bylgja = Array.isArray(d.bylgja) && d.bylgja.length ? d.bylgja : EF_HU_BYLGJA;
  return d;
}

// Lykill tegundar: '0'–'2' eða 'K'
function efhuTeg(key) {
  const d = efhuData();
  if (key === 'K') return Object.assign({ takn: 'sjalfsmynd', nafn: efhuUi().kjarniNafn }, d.kjarni || {});
  return d.tegundir[+key] || d.tegundir[0];
}
function efhuCol(key) { return key === 'K' ? EF_HU_KLITUR : EF_HU_LITIR[+key % EF_HU_LITIR.length]; }

function efhuSay(text, mood) {
  S.ef.say = text || '';
  if (mood) S.ef.mood = mood;
  const b = document.getElementById('ef-bubble');
  if (b) b.textContent = TALBLODRUR.an(S.ef.say);
  efsPlaceBubble();
  efs.dirty = true;
}

// ---------------------------------------------------------------------------
// Rúmfræði (reiknuð úr senunni í hvert sinn; staðan sjálf er óháð upplausn)
// ---------------------------------------------------------------------------
function efhuGeo() {
  const g = efs.g;
  const cloudTop = Math.max(2, Math.round(g.figBase - 128));
  const y0 = cloudTop + 20, y1 = Math.round(g.yf - 8);
  return { cloudTop, y0, y1, laneX: l => Math.round(g.cx + (l - 1) * EF_HU_BIL) };
}
function efhuItemPos(it, G) { return { x: G.laneX(it.lane), y: G.y0 + Math.min(1, it.p) * (G.y1 - G.y0) }; }

// ---------------------------------------------------------------------------
// Spilin á borðinu: staðreyndirnar (og kjarnastaðreyndin þegar kjarnatrúin kemur)
// ---------------------------------------------------------------------------
function efhuFactCard(key, slot) {
  const s = efhuS(), ui = efhuUi(), t = efhuTeg(key), col = efhuCol(key);
  const phone = !!(efs.g && efs.g.phone);
  const cool = (s.kael[key] || 0) > 0;
  const live = s.running && !cool;
  const n = key === 'K' ? 4 : +key + 1;
  return {
    id: 'f' + key, key: 'coach', tile: true, up: true, slot,
    paper: col.pappir,
    kicker: phone ? efStrip(t.nafn) : efFill(ui.lykill, { n, nafn: efStrip(t.nafn) }), kickerInk: col.dokk,
    title: phone ? '' : efStrip(t.stadreynd),
    bandText: cool ? '' : ui.tilbuid, band: cool ? '#5c5244' : col.litur, bandInk: '#fff6d8',
    dim: cool || s.done, ring: live ? col.ljos : null
  };
}

function efhuCards() {
  const s = efhuS();
  if (!s) return [];
  const n = efhuData().tegundir.length;
  const out = [];
  for (let k = 0; k < n; k++) out.push(efhuFactCard(String(k), { kind: 'fact', k, n }));
  if (s.core) out.push(efhuFactCard('K', { kind: 'core' }));
  return out;
}

// ---------------------------------------------------------------------------
// Lykkjan
// ---------------------------------------------------------------------------
function efhuRun() {
  if (efhuRaf) return;
  efhuLast = performance.now();
  const step = now => {
    efhuRaf = null;
    const s = efhuS();
    if (!s || !efIsActive() || S.ef.stage !== 'game' || S.ef.path !== 'coach') return;
    const dt = Math.min(0.05, Math.max(0, (now - efhuLast) / 1000));
    efhuLast = now;
    efhuTick(dt);
    efs.dirty = true;
    if (s.running || efhuFx.length) efhuRaf = requestAnimationFrame(step);
  };
  efhuRaf = requestAnimationFrame(step);
}

function efhuStop() {
  if (efhuRaf) { cancelAnimationFrame(efhuRaf); efhuRaf = null; }
  if (efhuKeyOn) { document.removeEventListener('keydown', efhuOnKey); efhuKeyOn = false; }
}

function efhuTick(dt) {
  const s = efhuS();
  efhuFx.forEach(f => { f.age += dt; });
  efhuFx = efhuFx.filter(f => f.age < 0.8);
  if (!s.running) return;
  const d = efhuData(), wave = d.bylgja, n = d.tegundir.length;
  const k = (s.anda ? EF_HU_ANDA_HRADI : 1) * Math.min(efhuReduce() ? EF_HU_MINNI : 1, erLett() ? EF_HU_LETT : 1);
  let ui = false, cards = false;
  s.t += dt * k;
  if (s.anda && (s.andaT -= dt) <= 0) { s.anda = false; ui = true; }
  Object.keys(s.kael).forEach(key => {
    const before = s.kael[key];
    s.kael[key] = Math.max(0, before - dt);
    if (before > 0 && s.kael[key] === 0) cards = true;
  });
  // Nýjar hugsanir
  while (s.next < wave.length && wave[s.next][0] <= s.t) {
    const [, lane, teg, v] = wave[s.next++];
    const key = teg === 'K' ? 'K' : String((+teg || 0) % n);
    const t = efhuTeg(key);
    const pool = key === 'K' ? [t.hugsun] : (t.hugsanir || []);
    const txt = pool.length ? pool[(s.next * 7) % pool.length] : '';
    s.items.push({ id: ++s.nid, key, lane: Math.max(0, Math.min(2, lane | 0)), p: 0, v: v / EF_HU_BRAUT_PX, txt });
    efhuFx.push({ kind: 'cloud', age: 0 });
    efhuSay(txt, 'anxious');
    if (key === 'K') {
      s.core = 'koma'; s.last = 'K';
      ui = true;
      S.ef.cards = efStageCards();
      efDealIn(['fK']);
    }
  }
  // Hreyfing og það sem nær til hans
  s.items.forEach(it => { it.p += it.v * dt * k; });
  const reached = s.items.filter(it => it.p >= 1);
  if (reached.length) {
    reached.forEach(it => {
      s.kjarkur = Math.max(0, s.kjarkur - 1); s.hit++;
      if (it.key === 'K') s.core = 'nadi';
      efhuFx.push({ kind: 'reach', age: 0 });
      efhuSay(efLine(it.key === 'K' ? d.kjarniNadi : d.nadi), 'pain');
    });
    s.items = s.items.filter(it => it.p < 1);
    if (!efhuReduce()) efFigShake();
    ui = true;
  }
  if (s.kjarkur <= 0 || (s.next >= wave.length && !s.items.length)) {
    s.running = false; s.done = true; s.anda = false;
    ui = true;
    efLater(900, () => efFinish(efhuScore()));
  }
  if (ui) efRefreshUi();
  else if (cards) { S.ef.cards = efStageCards(); efs.dirty = true; }
}

// Staðreynd: sprengir þá hugsun af sömu tegund sem er næst honum
function efhuFire(key) {
  const s = efhuS(), d = efhuData();
  if (!s || !s.running || (s.kael[key] || 0) > 0) return;
  if (key === 'K' && !s.core) return;
  const target = s.items.filter(it => it.key === key).sort((a, b) => b.p - a.p)[0];
  s.kael[key] = EF_HU_KAELING;
  s.last = key;
  if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
  if (!target) { efhuSay(efLine(d.ekki), 'thinking'); efRefreshUi(); return; }
  s.items = s.items.filter(it => it !== target);
  s.stopped++;
  const G = efhuGeo(), pos = efhuItemPos(target, G), col = efhuCol(key);
  efhuFx.push({ kind: 'shot', age: 0, key, x: pos.x, y: pos.y, from: 'f' + key });
  for (let i = 0; i < 12; i++) {
    efhuFx.push({ kind: 'bit', age: 0, x: pos.x - 9 + (i % 6) * 3, y: pos.y - 4 + Math.floor(i / 6) * 6,
      vx: (i % 6 - 2.5) * 18, vy: -40 - (i % 3) * 20, s: 2 + (i % 2), col: i % 3 ? col.litur : col.ljos });
  }
  if (key === 'K') { s.core = 'stodvud'; efhuSay(efLine(d.kjarniStodvud), 'interested'); }
  else {
    const st = Array.isArray(d.stodvud) ? d.stodvud : [d.stodvud];
    efhuSay(st[s.stopped % st.length] || '', 'thinking');
  }
  efRefreshUi();
}

function efhuOnKey(e) {
  if (!efIsActive() || S.ef.stage !== 'game' || S.ef.path !== 'coach' || e.repeat) return;
  const s = efhuS();
  if (!s || !s.running) return;
  const n = efhuData().tegundir.length;
  const k = parseInt(e.key, 10);
  if (k >= 1 && k <= n) { e.preventDefault(); efhuFire(String(k - 1)); }
  else if (k === 4 && s.core) { e.preventDefault(); efhuFire('K'); }
}

// ---------------------------------------------------------------------------
// Teikning ofan á borðið (kallað úr efsDraw)
// ---------------------------------------------------------------------------
function efhuGlyph(ctx, key, x, y, sc, col) {
  const rows = EF_HU_TAKN[efhuTeg(key).takn] || EF_HU_TAKN.sjalfsmynd;
  ctx.fillStyle = col;
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') ctx.fillRect(x + i * sc, y + j * sc, sc, sc); });
}

function efhuCloud(ctx, G, flash) {
  const g = efs.g, s = efhuS(), x0 = Math.round(g.cx - 65), y0 = G.cloudTop;
  const blobs = [[8, 6, 114, 10], [2, 9, 126, 8], [16, 2, 34, 6], [56, 0, 38, 7], [96, 3, 24, 6]];
  ctx.fillStyle = EFS_INK; blobs.forEach(([a, b, w, h]) => ctx.fillRect(x0 + a - 1, y0 + b - 1, w + 2, h + 2));
  ctx.fillStyle = flash ? '#6e6474' : '#4a4148'; blobs.forEach(([a, b, w, h]) => ctx.fillRect(x0 + a, y0 + b, w, h));
  ctx.fillStyle = flash ? '#8a8090' : '#5d5460'; ctx.fillRect(x0 + 18, y0 + 2, 30, 2); ctx.fillRect(x0 + 58, y0, 34, 2); ctx.fillRect(x0 + 10, y0 + 6, 20, 1);
  ctx.fillStyle = '#3a3238'; for (let i = 4; i < 126; i += 3) ctx.fillRect(x0 + i, y0 + 16, 2, 1);
  if (flash) { ctx.fillStyle = '#fff6d8'; ctx.fillRect(x0 + 40, y0 + 17, 1, 3); ctx.fillRect(x0 + 41, y0 + 19, 1, 2); }
  // heiti hindrunarinnar á skýinu
  efsText(ctx, efStrip(s.name), g.cx, y0 + 9, '#d9cfe0', 1, 'center', 118);
}

function efhuThought(ctx, it, G) {
  const big = it.key === 'K', w = big ? 36 : 26, h = big ? 22 : 16, c = efhuCol(it.key);
  const pos = efhuItemPos(it, G);
  const bx = Math.round(pos.x - w / 2), by = Math.round(pos.y - h / 2), cx = Math.round(pos.x);
  ctx.fillStyle = EFS_INK; ctx.fillRect(bx - 1, by, w + 2, h); ctx.fillRect(bx, by - 1, w, h + 2);
  ctx.fillStyle = c.litur; ctx.fillRect(bx, by, w, h);
  ctx.fillStyle = c.ljos; ctx.fillRect(bx + 1, by, w - 2, 2);
  ctx.fillStyle = c.dokk; ctx.fillRect(bx + 1, by + h - 2, w - 2, 2);
  // hali sem vísar niður að honum
  ctx.fillStyle = EFS_INK; ctx.fillRect(cx - 2, by + h, 5, 3);
  ctx.fillStyle = c.litur; ctx.fillRect(cx - 1, by + h, 3, 2);
  efhuGlyph(ctx, it.key, cx - 5, by + Math.round((h - 10) / 2), 2, '#fff6d8');
}

// Tákn og hleðslumælir á staðreyndaspilunum (óbjagað, eins og textinn)
function efhuTileOverlay(ctx) {
  const s = efhuS(), g = efs.g;
  (S.ef.cards || []).forEach((c, i) => {
    if (!c.id || c.id[0] !== 'f') return;
    const a = efsAnim(c, i);
    if (a.t < 1) return;
    const key = c.id.slice(1), col = efhuCol(key), pl = efsPlacement(i);
    const top = efsProj(pl.uc, pl.v1).y, bot = efsProj(pl.uc, pl.v0).y, h = bot - top;
    const mid = efsProj(pl.uc, pl.vc);
    ctx.globalAlpha = c.dim ? 0.55 : 1;
    if (g.phone) {
      // stórt tákn í miðjunni (textinn sjálfur er í forsýninni)
      const bh = Math.max(9, Math.round(h * EFS_TILE_BAND));
      const cy = Math.round((top + 10 + bot - bh - 3) / 2);
      ctx.fillStyle = EFS_INK; ctx.fillRect(Math.round(mid.x) - 8, cy - 8, 17, 17);
      ctx.fillStyle = col.litur; ctx.fillRect(Math.round(mid.x) - 7, cy - 7, 15, 15);
      efhuGlyph(ctx, key, Math.round(mid.x) - 5, cy - 5, 2, '#fff6d8');
    } else {
      // við hliðina á merkinu efst (sem er miðjað), svo það lendi ekki ofan á tölunni
      const kw = efsPixWidth(c.kicker || '');
      const lx = Math.max(Math.round(efsProj(pl.u0, pl.v1).x) + 3, Math.round(mid.x - kw / 2) - 11), ly = Math.round(top) + 2;
      ctx.fillStyle = EFS_INK; ctx.fillRect(lx - 1, ly - 1, 9, 9);
      ctx.fillStyle = col.litur; ctx.fillRect(lx, ly, 7, 7);
      efhuGlyph(ctx, key, lx + 1, ly + 1, 1, '#fff6d8');
    }
    ctx.globalAlpha = 1;
    // hleðslumælir í borðanum meðan staðreyndin hleðst
    const cd = s.kael[key] || 0;
    if (cd > 0 && !s.done) {
      const bh = Math.max(9, Math.round(h * EFS_TILE_BAND));
      const yb = Math.round(bot - 2 - bh / 2) - 1;
      const vb = pl.v0 + pl.dv * ((bh / 2 + 2) / Math.max(1, h));
      const xa = Math.round(efsProj(pl.u0, vb).x) + 7, xb = Math.round(efsProj(pl.u1, vb).x) - 7;
      ctx.fillStyle = EFS_INK; ctx.fillRect(xa - 1, yb - 1, xb - xa + 2, 5);
      ctx.fillStyle = '#2b2520'; ctx.fillRect(xa, yb, xb - xa, 3);
      ctx.fillStyle = col.ljos; ctx.fillRect(xa, yb, Math.round((xb - xa) * (1 - cd / EF_HU_KAELING)), 3);
    }
  });
}

function efhuDraw(ctx) {
  const s = efhuS();
  if (!s || !efs.g) return;
  const g = efs.g, G = efhuGeo();
  ctx.imageSmoothingEnabled = false;
  // brautirnar (daufar)
  ctx.fillStyle = 'rgba(236,194,108,0.16)';
  for (let l = 0; l < 3; l++) { const x = G.laneX(l); for (let y = G.y0; y < G.y1; y += 4) ctx.fillRect(x, y, 1, 2); }
  // roði yfir veggnum þegar hugsun nær til hans (dithering, dofnar á 0,5 sek)
  const reach = efhuFx.filter(f => f.kind === 'reach').reduce((m, f) => Math.max(m, 1 - f.age / 0.5), 0);
  if (reach > 0) {
    ctx.fillStyle = '#e8553f';
    const lim = reach * 0.5, yb = Math.round(g.yf);
    for (let y = 0; y < yb; y++) for (let x = (y & 1); x < efs.W; x += 2) if (EFS_BAYER[(y & 3) * 4 + (x & 3)] < lim) ctx.fillRect(x, y, 1, 1);
  }
  efhuCloud(ctx, G, efhuFx.some(f => f.kind === 'cloud' && f.age < 0.15));
  s.items.forEach(it => efhuThought(ctx, it, G));
  efhuTileOverlay(ctx);
  // skot og brot
  efhuFx.forEach(f => {
    if (f.kind === 'shot') {
      const i = (S.ef.cards || []).findIndex(c => c.id === f.from);
      if (i < 0) return;
      const pl = efsPlacement(i), src = efsProj(pl.uc, pl.v1), p = Math.min(1, f.age / 0.12);
      if (f.age > 0.3) return;
      ctx.fillStyle = efhuCol(f.key).ljos;
      const n = Math.max(2, Math.round((src.y - f.y) / 3));
      for (let k = 0; k <= n * p; k++) {
        const t = k / n;
        ctx.fillRect(Math.round(src.x + (f.x - src.x) * t), Math.round(src.y + (f.y - src.y) * t), 2, 2);
      }
    } else if (f.kind === 'bit') {
      ctx.globalAlpha = Math.max(0, 1 - f.age * 2);
      ctx.fillStyle = f.col;
      ctx.fillRect(Math.round(f.x + f.vx * f.age), Math.round(f.y + f.vy * f.age + 90 * f.age * f.age), f.s, f.s);
      ctx.globalAlpha = 1;
    }
  });
  if (s.anda) { ctx.fillStyle = 'rgba(140,200,232,0.12)'; ctx.fillRect(0, 0, efs.W, efs.H); }
}

// ---------------------------------------------------------------------------
// Árangur, áhrif og lokin
// ---------------------------------------------------------------------------
function efhuScore() {
  const s = efhuS();
  if (!s) return 1;
  return 1 + (s.core === 'stodvud' ? 1 : 0) + (s.hit <= 1 && s.kjarkur > 0 ? 1 : 0);
}

function efhuInst() {
  const s = efhuS();
  return (S.deck || []).find(d => d.uid === s.uid) || (S.deck || []).find(d => CARDS[d.id] && CARDS[d.id].type === 'curse') || null;
}

EF_LEIKIR.coach = {
  bubbleTop: true,

  titill() {
    const ui = efhuUi(), p = efProb('coach');
    const inst = p ? (S.deck || []).find(d => d.uid === p.targetUid) : null;
    const hindrun = inst && CARDS[inst.id] ? CARDS[inst.id].name : (p ? p.what : '');
    return { markmid: efFill(ui.markmid, { hindrun }), reglur: ui.reglur.map(r => efFill(r, { kjarkur: EF_HU_KJARKUR })) };
  },

  start() {
    const p = efProb('coach') || {};
    const inst = (S.deck || []).find(d => d.uid === p.targetUid) || (S.deck || []).find(d => CARDS[d.id] && CARDS[d.id].type === 'curse');
    const def = inst ? CARDS[inst.id] : null;
    S.ef.coach = {
      cid: inst ? inst.id : null, uid: inst ? inst.uid : null, name: def ? def.name : (p.what || ''),
      t: 0, next: 0, nid: 0, items: [],
      kjarkur: EF_HU_KJARKUR, hit: 0, stopped: 0,
      core: null,            // null | 'koma' | 'nadi' | 'stodvud'
      kael: {},              // { lykill: sek eftir af hleðslu }
      anda: false, andaT: 0, andaUsed: false,
      running: false, done: false,
      last: null             // síðasta staðreynd (sést í forsýninni)
    };
    efhuFx = [];
    S.ef.say = efLine(efhuData().byrja);
    S.ef.mood = 'anxious';
  },

  cards: efhuCards,

  bar() {
    const s = efhuS(), ui = efhuUi();
    if (!s) return {};
    return { left: ui.kjarkur, dots: { n: s.kjarkur, max: EF_HU_KJARKUR }, goal: ui.stika,
      task: efFill(ui.hindrunin, { hindrun: efStrip(s.name).toLocaleUpperCase('is') }) };
  },

  hint() {
    const s = efhuS(), N = efhuUi().nast;
    if (!s) return ['', ''];
    if (s.done) return [N.buid, N.buidTexti];
    if (!s.running) return [N.tilbuinn, N.tilbuinnTexti];
    if (s.core === 'koma') return [N.kjarni, N.kjarniTexti];
    return [N.yttu, efFill(efHasHover() ? N.yttuTextiPc : N.yttuTexti)];
  },

  actions() {
    const s = efhuS(), ui = efhuUi();
    if (!s || s.done) return [];
    if (!s.running) return [{ id: 'hefja', label: ui.hefja, sub: ui.hefjaSub, main: true }];
    return [{ id: 'anda', label: ui.anda, sub: s.andaUsed ? ui.andaBuid : ui.andaSub, off: s.andaUsed || s.anda }];
  },

  action(id) {
    const s = efhuS();
    if (!s) return;
    if (id === 'hefja' && !s.running && !s.done) {
      s.running = true;
      efRefreshUi();
      this.mount();
      return;
    }
    if (id === 'anda' && s.running && !s.andaUsed) {
      s.anda = true; s.andaUsed = true; s.andaT = EF_HU_ANDA;
      efhuSay(efLine(efhuData().anda), 'thinking');
      efRefreshUi();
    }
  },

  onCard(i) {
    const c = S.ef.cards[i];
    if (c && c.id && c.id[0] === 'f') efhuFire(c.id.slice(1));
  },

  // Forsýn: staðreyndirnar áður en byrjað er (í síma sjást þær ekki á spilunum), svo sú síðasta
  note() {
    const s = efhuS(), ui = efhuUi();
    if (!s || s.done) return null;
    if (!s.running) {
      const d = efhuData();
      return { kicker: '', text: d.tegundir.map(t => `${efStrip(t.nafn)}: ${efStrip(t.stadreynd)}`).join(' · ') };
    }
    if (s.last == null) return { kicker: ui.stadreynd, text: ui.stadreyndTom };
    return { kicker: ui.stadreynd, text: efStrip(efhuTeg(s.last).stadreynd) };
  },

  score: efhuScore,

  apply(lvl) {
    const inst = efhuInst();
    if (!inst) { executeAutoCollaborate(buildWsPathContext().nextCh, false, null, 1); return; }
    executeAutoCoaching(inst, buildWsPathContext().nextCh, false, null, lvl);
  },

  result(lvl) {
    const s = efhuS(), ui = efhuUi(), d = efhuData();
    const core = s.core === 'stodvud', clean = s.hit <= 1 && s.kjarkur > 0;
    const checks = [
      { ok: true, text: ui.alltaf },
      { ok: core, text: efFill(core ? ui.kjarniOk : (s.kjarkur <= 0 && s.core !== 'nadi') ? ui.kjarniKom : ui.kjarniNadi) },
      { ok: clean, text: efFill(clean ? (s.hit === 0 ? ui.hreintEngin : ui.hreintEin) : ui.hreintNei, { n: s.hit }) }
    ];
    const def = s.cid ? CARDS[s.cid] : null;
    const turn = def && def.turnInto ? CARDS[def.turnInto] : null;
    const tomorrow = [efFill(ui.morgun1, { hindrun: efStrip(s.name) })];
    if (lvl >= 2) tomorrow.push(ui.morgun2);
    if (lvl >= 3 && turn) tomorrow.push(efFill(ui.morgun3, { spil: turn.name }));
    tomorrow.push(efFill(ui.stoppadar, { n: s.stopped }));
    return { checks, tomorrow, say: efLine((d.lok || {})[lvl]) };
  },

  cheatBest() {
    const s = efhuS();
    efhuStop();
    if (!s) { efFinish(1); return; }
    s.core = 'stodvud'; s.hit = 0; s.kjarkur = EF_HU_KJARKUR; s.items = [];
    s.stopped = efhuData().bylgja.length;
    s.running = false; s.done = true;
    efFinish(3);
  },

  // Rauntímaleikur: lykkjan stöðvuð í efClearFlow og ræst aftur eftir endurteikningu
  stop: efhuStop,
  mount() {
    const s = efhuS();
    if (!s) return;
    if (!efhuKeyOn) { document.addEventListener('keydown', efhuOnKey); efhuKeyOn = true; }
    if (s.running) efhuRun();
    else if (s.done) efLater(400, () => efFinish(efhuScore()));
  },
  drawScene: efhuDraw
};
