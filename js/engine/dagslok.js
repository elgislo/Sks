// ============================================================================
// DAGSLOK: allt sem sést á #scr-rew (útlit í css/dagslok.css)
//
// Opin sjúkraskrá á borðinu, talblöðrur sitt hvoru megin við skjólstæðinginn og
// verðlaunaspilin þrjú. Hér er AÐEINS útlit: tölurnar koma úr S og S.lastDaySummary
// (buildDaySummary í cards_core.js) og takkarnir kalla á föllin í reward_chest.js
// og reward_screen.js, sem breyta stokknum, Trausti og bjargráðum.
//
// Útgáfur (S.lastOutcome): sigur ('win' | 'zone_win'), 'engagement', 'safe_fail', 'relapse'.
// Sigurinn hefur þrjú stig: S.rewMode 'chest_closed' (bakhliðar) → 'chest_open' (spilin
// þjóta) → S.rewSpinDone (spilin sýnd).
//
// DAGSLOK.render()      teiknar síðuna eftir S (kallað úr renderReward)
// DAGSLOK.mala(blikk)   teiknar aðeins senuna aftur (blikktifið, sjá redrawActiveScenes)
// DAGSLOK.stoppa()      hreinsar tímastilla þegar fasi breytist (kallað úr render())
// ============================================================================
const DAGSLOK = (() => {
  // Aðeins sjónrænt ástand; allt sem skiptir máli fyrir leikinn er í S
  let bls = 0, bokOpin = false, svorSyn = false, lykill = '';
  let simi = false, snyr = false, fagnar = false, snuRaf = 0, snu = null, timar = [];
  let sena = null, hlustar = false, maeld = '';

  const $ = id => document.getElementById(id);
  const an = t => TALBLODRUR.an(t);
  const hljod = (n, ...a) => { try { if (SFX[n]) SFX[n](...a); } catch (e) {} };
  const kyrrt = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Hvað á að sýna -------------------------------------------------------
  function stada() {
    const sum = S.lastDaySummary || null, tier = sum ? sum.tier : 1;
    const undir = tier >= 3 ? '🌟 Stórdagur: frábær árangur!' : tier === 2 ? 'Framkvæmd & framvinda dagsins' : 'Þátttaka & reynsla dagsins';
    if (S.lastOutcome === 'relapse') {
      const sc = getRelapseScenario();
      return { teg: 'bak', sum, sc, titill: bord4Virkt() ? 'Bakslag: of mikil þreyta' : '💥 Bakslag — ofálag (100%)', undir: '', skap: S.relapseFb ? S.mood : ((sc && sc.mood) || 'anxious'),
        spurt: !!sc && !S.relapseDone };
    }
    if (S.lastOutcome === 'engagement') return { teg: 'thatt', sum, titill: '✨ CMOP-E þátttaka (engagement)', undir, skap: 'thinking' };
    if (S.lastOutcome === 'safe_fail') return { teg: 'stodnun', sum, titill: '⏳ Of varlegt — stöðnun', undir, skap: 'tired' };
    const stig = S.rewMode === 'chest_closed' ? 'lokad' : (S.rewMode === 'chest_open' && !S.rewSpinDone) ? 'snyst' : 'opid';
    return { teg: 'sigur', stig, sum, titill: tier >= 3 ? '🌟 Stórsigur — flæðisbylting!' : '🏆 Dagsmarkmið náð (framkvæmd)!', undir, skap: 'interested' };
  }

  // Aukaspilið eftir sigur (S.momentumNext): 6 spil í stað 5, eða 5 í stað 4 á þreytudegi
  function aukaspil() {
    if (!S.momentumNext || S.day >= S.maxDays) return '';
    if (bord4Virkt()) return '<div class="dl-medbyr">Í fyrstu lotu næst telst Næstum sem PASSAR</div>';
    const n = getDailyChallenge(S.day + 1).ruleType === 'smallHand' ? 4 : 5;
    return `<div class="dl-medbyr">🃏 Næst færðu ${n + 1} spil á hendi í stað ${n}</div>`;
  }

  // Allt sem skjólstæðingurinn segir: { t: texti, m: merki, r: rautt merki }
  function tal(h) {
    const ut = { h: null, v: null, simi: [] };
    if (h.teg === 'bak') {
      if (!h.sc) return ut;
      const ein = { t: an(h.sc.monologue), m: `${ACTIVE_CLIENT.name} · ${h.sc.emotionTag.replace(/^[^\p{L}]+/u, '')}`, r: 1 };
      const svar = S.relapseFb ? { t: an(S.relapseFb.resp) } : null;
      ut.v = [ein]; ut.h = svar ? [svar] : null;
      const a = sidur(ein.t).map(t => ({ ...ein, t }));
      ut.simi = svar ? [...sidur(svar.t).map(t => ({ t })), ...a] : a;
      return ut;
    }
    const dagur = h.sum && h.sum.expQuote ? { t: an(h.sum.expQuote) } : null;
    const k = h.sum && h.sum.contract && h.sum.contract.quote ? h.sum.contract : null;
    const samn = k ? { t: escapePhoneHtml(an(k.quote)), m: k.honored ? 'Samkomulagið hélt' : 'Samkomulagið brast', r: !k.honored } : null;
    const thorf = h.teg === 'sigur' && h.stig === 'opid' && S.rewNeedQuote ? { t: an(S.rewNeedQuote) } : null;
    ut.h = [dagur, samn ? thorf : null].filter(Boolean);
    ut.v = [samn || thorf].filter(Boolean);
    ut.simi = [thorf, dagur, samn].filter(Boolean).flatMap(x => sidur(x.t).map(t => ({ ...x, t })));
    return ut;
  }
  // Skiptir löngu tali í blaðsíður (sími): heilar setningar saman, of löng setning klofin nálægt miðju
  function sidur(t, mest = 125) {
    const lengd = u => u.replace(/<[^>]+>/g, '').length;
    const klj = u => {
      if (lengd(u) <= mest) return [u];
      const m = u.length / 2, st = [...u.matchAll(/[,:–—] /g)].map(x => x.index + 1).filter(n => n > u.length * .25 && n < u.length * .75);
      const n = (st.length ? st : [...u.matchAll(/ /g)].map(x => x.index)).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0];
      return n ? [...klj(u.slice(0, n).trim()), ...klj(u.slice(n).trim())] : [u];
    };
    return t.split(/(?<=[.?!]) +(?=[^a-záðéíóúýþæö])/).flatMap(klj).reduce((ut, u) => {
      const n = ut.length - 1;
      if (n >= 0 && lengd(ut[n] + ' ' + u) <= mest) ut[n] += ' ' + u; else ut.push(u);
      return ut;
    }, []);
  }
  const merki = x => (x.m ? `<span class="dl-merki ${x.r ? 'r' : ''}">${x.m}</span>` : '');

  // --- Pixlateikning: opin sjúkraskrá og bakhlið spila ------------------------
  function teiknaBok(cv, w, h, einBlad) {
    cv.width = Math.round(w / 2); cv.height = Math.round(h / 2);
    const W = cv.width, H = cv.height, c = cv.getContext('2d'), m = einBlad ? W + 40 : W >> 1;
    const p = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x, y, a, b); };
    p(4, 5, W - 4, H - 5, 'rgba(18,8,3,.5)');                              // skuggi á borðinu
    p(1, 0, W - 5, H - 4, '#141210'); p(0, 1, W - 3, H - 6, '#141210');     // kápan
    p(1, 1, W - 5, H - 6, '#6e2f22'); p(1, 1, W - 5, 1, '#a0513a'); p(1, H - 6, W - 5, 1, '#451a12');
    [[1, 1], [W - 11, 1], [1, H - 12], [W - 11, H - 12]].forEach(([x, y]) => { p(x, y, 7, 7, '#c99438'); p(x, y, 7, 1, '#ffe08e'); p(x + 3, y + 3, 1, 1, '#5a3a10'); });
    (einBlad ? [[5, W - 9]] : [[5, m - 2], [m - 1, W - 9]]).forEach(([a, b], k) => {   // blöðin
      p(a, 4, b - a, H - 11, '#141210'); p(a + 1, 5, b - a - 2, H - 13, '#b9a578');
      p(a + (k ? 1 : 2), 5, b - a - 3, H - 14, '#efe5c9'); p(a + (k ? 1 : 2), 5, b - a - 3, 1, '#fffaf0');
    });
    if (einBlad) return;
    for (let y = 5; y < H - 9; y++) for (let d = 0; d < 12; d++) {          // kjölurinn: dithering inn að miðju
      if (1 - d / 12 > EFS_BAYER[(y & 3) * 4 + (d & 3)]) { p(m - 4 - d, y, 1, 1, d < 3 ? '#b9a578' : '#d8c9a2'); p(m + 1 + d, y, 1, 1, d < 3 ? '#b9a578' : '#d8c9a2'); }
    }
    p(m - 3, 3, 3, H - 9, '#2c130d');
    [0.22, 0.5, 0.78].forEach(t => { const y = Math.round(H * t); p(m - 6, y, 9, 3, '#141210'); p(m - 5, y + 1, 7, 1, '#d8d4c8'); });
  }
  function bakhlid() {
    const cv = spilabak(); cv.className = 'dl-bak';
    return cv;
  }

  // --- Senan: veggur, skjólstæðingur og sama borð og í eflingartímanum --------
  // Skjólstæðingurinn stendur 24 pixla niður fyrir borðbrúnina; munnurinn er í línu 64 af 128
  const P = () => (simi ? 2 : 3);
  const munnY = yf => yf - 40 * P() + 4;
  let andlit = null;
  // yfCss = fjærbrún borðsins í CSS-pixlum, cxCss = miðja skjólstæðings (null = miðjan)
  function teiknaSenu(h, hCss, yfCss, cxCss) {
    const p = P(), W = Math.ceil($('dl-sena').clientWidth / p), H = Math.ceil(hCss / p), yf = Math.round(yfCss / p);
    const fx = cxCss == null ? Math.round(W / 2) : Math.round(cxCss / p), k = [W, H, yf, fx, p].join();
    if (!sena || sena.k !== k) {
      const front = 5, yn = H - front, hf = simi ? W * .44 : 150, HW = simi ? W * .8 : Math.max(220, W * .56), Zf = HW / hf, F = (yn - yf) / (1 - 1 / Zf);
      const g = { phone: simi, cx: W / 2, yh: yn - F, yn, Zf, HW, F, yf, front };
      // efs er líka notað af eflingartímanum: fá veggmyndina lánaða og skila öllu eins og það var
      const adur = { W: efs.W, H: efs.H, g: efs.g, bg: efs.bg };
      Object.assign(efs, { W, H, g: { ...g, cx: fx } });
      efsBuildBg();
      const veggur = efs.bg;
      Object.assign(efs, adur);
      const t = simi ? 24 : 32, lh = Math.max(8, Math.round(yf * .1)) + 12;
      veggur.getContext('2d').drawImage(veggur, fx - 10 + t, 0, 21, lh, fx - 10, 0, 21, lh);   // enginn lampi: veggfjalirnar við hliðina afritaðar yfir hann
      sena = { k, W, H, yf, fx, veggur, bord: efsTeiknaBord(W, H, g) };
    }
    sena.skap = h.skap; sena.rautt = h.teg === 'bak' && !S.relapseDone;
    const cv = $('dl-cv'); cv.width = W; cv.height = H; cv.style.width = W * p + 'px'; cv.style.height = H * p + 'px';
    mala(false);
  }
  function mala(blikk) {
    const cv = $('dl-cv');
    if (!sena || !cv || !cv.width) return;
    const c = cv.getContext('2d'), { W, H, yf, fx, skap } = sena;
    c.imageSmoothingEnabled = false;
    c.drawImage(sena.veggur, 0, 0);
    if (sena.rautt) { c.fillStyle = 'rgba(70,8,20,.28)'; c.fillRect(0, 0, W, H); }
    if (!(typeof ACTIVE_CLIENT.drawEfFigure === 'function' && ACTIVE_CLIENT.drawEfFigure(c, fx, yf + 24, skap, blikk) !== false)) {
      if (!andlit) { andlit = document.createElement('canvas'); andlit.width = andlit.height = 64; }   // varaleið: andlitsmyndin í tvöfaldri stærð
      drawClientPortrait(andlit, skap, blikk);
      c.drawImage(andlit, fx - 64, yf - 104, 128, 128);
    }
    c.drawImage(sena.bord, 0, 0);
  }

  // --- Talblöðrurnar ----------------------------------------------------------
  // Bolur og stél eru ein pixlamynd; stélið er haft við munninn. mx, my = munnurinn í hnitum #dl-inni.
  const LITIR = { a: '#f5e8cc', b: '#c1a683', c: '#4e3028', d: '#e8d8b9', e: '#683d30', f: '#ab8160', g: '#2d181b', h: '#d2b594' };
  const BOLUR = ['....ccc....', '...eaaae...', '..eaabaae..', '.caababaae.', 'caabaaabaac', 'cabaaaaabac', 'caabaaabadc', '.caababadc.', '..eaabade..', '...eddde...', '....ccc....'];
  const STEL = ['bbdaaaaabb', 'dabaaaaabd', 'cccfaaaabc', '...gfaaabc', '....gfaahe', '.....cbahe', '......gfhc', '.......cec'];
  function bladra(bl, mx, my) {
    const k = +$('dl-sida').style.zoom || 1, u = Math.max(2, Math.round((simi ? 3 : 4) * k)) / k;   // hver pixill er heil tala á skjánum
    let x0 = bl.offsetLeft, y0 = bl.offsetTop;
    for (let p = bl.offsetParent; p && p.id !== 'dl-inni' && p.id !== 'dl-sena'; p = p.offsetParent) { x0 += p.offsetLeft; y0 += p.offsetTop; }
    const vinstri = x0 < mx, W = Math.round(bl.offsetWidth / u), H = Math.round(bl.offsetHeight / u), T = 5, cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = W + T; cv.height = H;                                      // teiknað með stélið til vinstri, speglað ef blaðran er hinum megin
    const p = (x, y, l) => { if (l && l !== '.') { c.fillStyle = LITIR[l]; c.fillRect(vinstri ? W + T - 1 - x : x, y, 1, 1); } };
    const sn = (i, n) => (i < 5 ? i : i >= n - 5 ? 11 - (n - i) : 5);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p(x + T, y, BOLUR[sn(y, H)][sn(x, W)]);
    // Stélið snýst 90°: röð j í kortinu verður dálkur út frá blöðrunni; oddurinn (dálkur 8) lendir á munninum
    const topp = Math.max(4, Math.min(H - 14, Math.round((my - y0) / u) - 8));
    for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) { const l = STEL[j][i]; if (l !== '.') p(T + 2 - j, topp + i, l); }
    cv.style.width = (W + T) * u + 'px'; cv.style.height = H * u + 'px'; cv.style.top = 0; cv.style[vinstri ? 'left' : 'right'] = 0;
    bl.append(cv);
  }

  // --- Sjúkraskráin -------------------------------------------------------------
  // Tákn með blekútlínu (9×9 kort, sami stíll og EFS_MARKS)
  const TAKN = {
    vol:  ['#f59e0b', '....#....|...##....|...###...|.#.####..|.#######.|####o####|###ooo###|.##ooo##.|..#####..'],
    pat:  ['#a855f7', '..####.#.|.#....##.|#....###.|#........|#.......#|........#|.###....#|.##....#.|.#.####..'],
    comm: ['#e0559a', '.#######.|#########|#########|##o#o#o##|#########|.#######.|..###....|..##.....|..#......'],
    proc: ['#1fa394', '...##....|...##....|#######..|#######..|#########|#########|#######..|###.###..|##...##..'],
    mot:  ['#10a070', '...###.....|...###.....|...........|...####....|.#######...|##.###.###.|#..###...#.|...####....|..##.##....|.##..##....|##...###...'],
    env:  ['#2f9fdc', '....#....|...###...|..#####..|.#######.|#########|.#######.|.###o###.|.##ooo##.|.##ooo##.'],
    traust: ['#d94a5c', '.........|.##...##.|####.####|#o#######|#########|.#######.|..#####..|...###...|....#....'],
    mark: ['#c0392b', '..#####..|.#ooooo#.|#o.###o.#|#o#ooo#o#|#o#o#o#o#|#o#ooo#o#|#oo###oo#|.#ooooo#.|..#####..']
  };
  const takn = k => `<canvas width="11" height="11" data-t="${k}" aria-hidden="true"></canvas>`;
  function teiknaTakn(rot) {
    rot.querySelectorAll('[data-t]').forEach(cv => {
      const c = cv.getContext('2d'), [litur, kort] = TAKN[cv.dataset.t], R = kort.split('|');
      cv.width = cv.height = R.length + 2;   // göngumaðurinn er 11×11, hin táknin 9×9
      const hver = fn => R.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== '.') fn(x + 1, y + 1, ch); }));
      c.fillStyle = '#33241a'; hver((x, y) => c.fillRect(x - 1, y, 3, 1)); hver((x, y) => c.fillRect(x, y - 1, 1, 3));
      hver((x, y, ch) => { c.fillStyle = ch === 'o' ? '#fff0c4' : litur; c.fillRect(x, y, 1, 1); });
    });
  }
  // Stikumörkin þar sem MOHOST-þrepið breytist (R|I|A|F)
  let afangar = null;
  const mork = () => {
    if (!afangar) { afangar = []; for (let i = 1; i < 100; i++) if (mohoLevel(i).code !== mohoLevel(i - 1).code) afangar.push(i); }
    return afangar.map(x => `<u style="left:${x}%"></u>`).join('');
  };
  const pro = n => Math.max(0, Math.min(100, Math.round(n)));
  const stika = (a, b, litur, merkt = '') => `<div class="dl-stika" style="--l:${litur}"><i style="width:${Math.min(a, b)}%"></i>${b < a ? `<i class="tap" style="left:${b}%;width:${a - b}%"></i>` : ''}${b > a ? `<i class="nytt" style="left:${a}%;width:${b - a}%"></i>` : ''}${merkt}</div>`;
  const ROM = ['I', 'II', 'III'];

  function mohostBls(h) {
    const sum = h.sum, bak = h.teg === 'bak';
    return MOHOST_KEYS.map(k => {
      const b = pro(!bak && sum && sum.mohoEndSnap[k] != null ? sum.mohoEndSnap[k] : (S.mohost[k] ?? 34));
      const a = bak || !sum || sum.mohoStartSnap[k] == null ? b : pro(sum.mohoStartSnap[k]);
      const lv = mohoLevel(b), stjarna = b > a && (lv.code !== mohoLevel(a).code || (sum.mohoLevelUps || []).some(l => l.k === k));
      const br = b < a ? `−${a - b} stig` : stjarna ? `★ ${lv.code}! (+${b - a})` : b > a ? `+${b - a} stig` : bak ? '' : 'Óbreytt';
      return `<div class="dl-lina ${b > a ? 'upp' : b < a ? 'nidur' : ''} ${stjarna ? 'stjarna' : ''}">${takn(k)}<span>${DOM_META[k].short}</span><span class="dl-stig">${lv.label.replace(' • ', ' · ')}</span><span class="dl-br">${br}</span>${stika(a, b, DOM_META[k].col, mork())}</div>`;
    }).join('');
  }
  function traustLina(fra) {
    const b = pro(S.trust), a = pro(fra), d = b - a;
    return `<div class="dl-lina ${d > 0 ? 'upp' : d < 0 ? 'nidur' : ''}" style="flex:0 0 40px">${takn('traust')}<span>Traust</span><span class="dl-stig">${b}%</span><span class="dl-br">${d > 0 ? `+${d}%` : d < 0 ? `−${-d}%` : 'Óbreytt'}</span>${stika(a, b, '#4ade80')}</div>`;
  }
  function markmidBls(h) {
    const evo = (h.sum && h.sum.evolutions) || [];
    const linur = (S.copmActiveGoals || []).map(g => {
      const def = getGoalDef(g.id), stig = g.stage || 1, thorf = evoNeededForStage(stig, g), nafn = def ? def.stages[stig - 1].name : g.id;
      const reitir = thorf > 0
        ? Array.from({ length: thorf }, (_, i) => `<i class="${i < (g.xp || 0) ? 'f' : ''}"></i>`).join('') + `<small>${g.xp || 0}/${thorf}</small>`
        : '<small class="dl-fullt">★ Fullþróað</small>';
      return `<div class="dl-mark">${takn('mark')}<span>${nafn} <small>Stig ${ROM[stig - 1]}</small></span><span class="dl-reitir">${reitir}</span></div>`;
    }).join('');
    const nofn = evo.map(e => { const d = getGoalDef(e.goalId); return `${d ? d.stages[e.toStage - 1].name : e.goalId} → STIG ${ROM[e.toStage - 1]}!`; });
    return (linur || '<p class="dl-tomt">Engin markmið eru virk enn.</p>')
      + (nofn.length ? `<div class="dl-bord">✨ Spilaþróun: ${nofn.join('<br>')}</div>` : '');
  }
  function skraBls() {
    const fra = S.tv2 && S.tv2.trustStartToday != null ? S.tv2.trustStartToday : S.trust;
    return `<div class="dl-opna b"><h2>📋 Klínísk skrá · dagur ${S.day}</h2>${traustLina(fra)}
      <div class="dl-skratexti"><div><p>${bord4Virkt() ? 'Dagurinn varð of þungur' : 'Álag fór yfir þolmörk'} <b>(−22% Traust)</b>.</p><p>Hindrunarspilið <b>„Get þetta ekki“</b> bættist í stokkinn.</p>${S.relapseToolId ? '<p class="dl-gott">Nýtt bjargráð verður tilbúið næst (1× á dag).</p>' : ''}</div></div>
      <div class="dl-samn">MOHOST: ${mohostGradCheck().label.replace(' • ', ' · ')}<br>Skráð af: ${escapePhoneHtml(S.playerName)}</div></div>`;
  }
  function bokHtml(h) {
    const bak = h.teg === 'bak', vinstri = `<canvas></canvas><div class="dl-opna a"><h2>MOHOST · ${bak ? 'staðan' : 'framvinda dagsins'}</h2>${mohostBls(h)}</div>`;
    if (bak) return vinstri + skraBls();
    const k = h.sum && h.sum.contract;
    return `${vinstri}<div class="dl-opna b"><h2>Traust og markmið</h2>${traustLina(S.trust - ((h.sum && h.sum.trustDelta) || 0))}${markmidBls(h)}${k && k.xp ? '<div class="dl-samn">📜 Samkomulag: +1 í framvindu markmiðs</div>' : ''}</div>`;
  }

  // --- Spilin þrjú: þjóta í gegnum gluggana og smella föst eitt í einu -----------
  const spil = (inst, kl) => { const e = makeCardEl(inst, () => {}); if (kl) e.classList.add(kl); return e; };
  const stakt = (id, kl) => spil({ uid: 'dl_' + id, id, adapted: false }, kl);
  function spilin(h) {
    const d = document.createElement('div'), valin = S.rewChoices || []; d.id = 'dl-spil';
    const titill = { lokad: `Verðlaun dagsins: ${valin.length} ný spil`, snyst: `Hvað vantar ${clientName('acc')} mest?`, opid: `Öll ${valin.length} spilin bættust í stokkinn!` }[h.stig];
    d.innerHTML = `<h2>${titill}</h2><div class="dl-rod"></div>${aukaspil()}`;
    valin.forEach((inst, i) => {
      const r = document.createElement('div'), l = document.createElement('div'); l.className = 'dl-lest';
      r.className = 'dl-rauf ' + (h.stig === 'lokad' ? 'bidur' : h.stig === 'snyst' ? 'snyst' : 'lent' + (fagnar ? ' fagnar' : ''));
      r.style.setProperty('--bid', i * .22 + 's'); r.style.setProperty('--bid2', i * .11 + 's');
      r.innerHTML = '<div class="dl-geislar"></div><div class="dl-glas"><div class="dl-rakir"></div></div>'; r.lastChild.prepend(l);
      if (h.stig === 'lokad') l.append(bakhlid(), bakhlid(), bakhlid());
      else {
        const onnur = buildReelDecoyIds(inst.id, h.stig === 'snyst' ? 14 + i * 6 : 2);
        l.append(stakt(onnur[0]), spil(inst, 'dl-vinn'), ...onnur.slice(1).map(id => stakt(id)));
        if (h.stig === 'snyst') l.append(bakhlid(), bakhlid());
        else if (CARDS[inst.id]) r.title = CARDS[inst.id].desc || '';
      }
      r.onclick = () => (S.rewMode === 'chest_closed' ? openRewardChest() : snyr && sleppa());
      d.querySelector('.dl-rod').append(r);
    });
    return d;
  }
  // Setur spil nr. n í hverri lest í miðjan gluggann
  function stilla(l, n) { const k = l.children[0], b = k.offsetHeight + 10; return l.parentElement.clientHeight / 2 - n * b - k.offsetHeight / 2; }
  function stillaAllar(snyst) { document.querySelectorAll('#dl-spil .dl-lest').forEach(l => { l.style.transform = `translateY(${stilla(l, snyst ? l.children.length - 2 : 1)}px)`; }); }

  function haettaSnuningi() { cancelAnimationFrame(snuRaf); snuRaf = 0; snu = null; snyr = false; }
  function sleppa() {
    haettaSnuningi();
    if (!S || S.phase !== 'reward' || S.rewMode !== 'chest_open' || S.rewSpinDone) return;
    S.rewSpinDone = true;
    fagnar = true; render(); fagnar = false;
    hljod(SFX.levelUp ? 'levelUp' : 'win');
    try { FX.cardFanFireworks([...document.querySelectorAll('#dl-spil .dl-rauf')]); } catch (e) {}
  }
  function snuast() {
    if (kyrrt()) { sleppa(); return; }
    const t0 = snu ? snu.t0 : performance.now();                            // skjástærð breytt í miðjum snúningi: halda áfram þar sem frá var horfið
    cancelAnimationFrame(snuRaf);
    // Síðasti glugginn fær lengri og hægari endasprett en hinir
    const L = [...document.querySelectorAll('#dl-spil .dl-lest')].map((l, i) => ({ l, i, r: l.closest('.dl-rauf'), rak: l.nextElementSibling, kort: l.children[0].offsetHeight + 10, fra: stilla(l, l.children.length - 2), til: stilla(l, 1), ms: [1300, 2050, 3300][i] || 3300, v: [3.2, 3.4, 4.4][i] || 4.4, sidast: 0, y: null, buid: false }));
    const min = snu = { t0 };
    let tikk = 0, tikkMs = 0, adur = performance.now(), lokid = 0;
    const skref = nu => {
      if (snu !== min) return;
      if (!S || S.phase !== 'reward' || S.rewMode !== 'chest_open' || S.rewSpinDone) { haettaSnuningi(); return; }
      const dt = Math.max(8, nu - adur); adur = nu;
      L.forEach(o => {
        if (o.buid) return;
        const u = Math.max(0, Math.min(1, (nu - t0) / o.ms)), yfir = 13, a = .9;
        // dregst örlítið upp, þýtur af stað, hægir á sér, fer aðeins fram yfir og smellur til baka
        const upp = u < .05 ? -16 * Math.sin(u / .05 * Math.PI) : 0;
        const y = u < a ? o.fra + (o.til + yfir - o.fra) * (1 - Math.pow(1 - Math.max(0, u - .03) / (a - .03), o.v)) + upp : o.til + yfir * Math.pow(1 - (u - a) / (1 - a), 2);
        const hradi = o.y == null ? 0 : Math.abs(y - o.y) / dt; o.y = y;                 // px á ms
        o.l.style.transform = `translateY(${y.toFixed(1)}px)`;
        const st = hradi > 2.2 ? 3 : hradi > 1.1 ? 2 : hradi > .45 ? 1 : 0, s = o.rak.style;
        o.l.style.filter = st ? `url(#dl-hr${st})` : '';
        s.opacity = Math.min(.8, Math.max(0, hradi - .5) * .5); s.backgroundPositionY = s.webkitMaskPositionY = s.maskPositionY = Math.round(y * 1.2) + 'px';
        const n = Math.floor((y - o.fra) / o.kort);
        if (n !== o.sidast) { o.sidast = n; if (nu - tikkMs > 46) { tikkMs = nu; hljod('slotTick', tikk++); } }
        if (u >= 1) {
          o.buid = true; o.l.style.filter = ''; s.opacity = 0; o.r.classList.remove('snyst', 'sidust'); o.r.classList.add('lent', 'nylent'); hljod('slotStop', o.i);
          try { FX.burstEl(o.r, o.i === 2 ? '#fde047' : '#ecc26c', o.i === 2 ? 34 : 20, 6, o.i === 2); } catch (e) {}
          if (o.i === 1 && L[2]) L[2].r.classList.add('sidust');
        }
      });
      if (L.every(o => o.buid)) { if (!lokid) lokid = nu; if (nu - lokid > 620) { sleppa(); return; } }
      snuRaf = requestAnimationFrame(skref);
    };
    snuRaf = requestAnimationFrame(skref);
  }

  // --- Síðan sjálf ----------------------------------------------------------------
  // Takkinn, miðinn og svörin: sama efni í PC (hægra megin á borðinu) og síma
  function bitar(h) {
    const sidasti = S.day >= S.maxDays, gull = (fall, texti) => `<button class="dl-gull" onclick="${fall}">${texti}</button>`;
    const kvold = sidasti ? 'Áfram ▶' : 'Áfram í kvöldsamtal ▶', seinna = sidasti ? 'Áfram ▶' : 'Áfram í seinna viðtal ▶';
    let takki = '', midi = '', hint = '', kl = '', svor = '';
    if (h.teg === 'sigur') {
      takki = h.stig === 'lokad' ? gull('openRewardChest()', `Sjá hvaða ${(S.rewChoices || []).length} spil ${clientName('dat')} finnst vanta<small>Þau fara beint í stokkinn</small>`)
        : h.stig === 'snyst' ? gull('DAGSLOK.sleppa()', '⏩ Sleppa') : gull('proceedAfterChest()', kvold);
    } else if (h.teg === 'thatt') {
      takki = gull('goFollowUp()', kvold);
      midi = 'Í CMOP-E nær virk þátttaka lengra en full framkvæmd: þú vinnur samt raunverulegan árangur á erfiðum degi!';
    } else if (h.teg === 'stodnun') {
      takki = gull('goFollowUp()', seinna); kl = 'neg';
      midi = bord4Virkt() ? `Áskorunin stóð af sér daginn og of fáar lotur pössuðu (≥2 PASSAR eða Næstum, eða ≥${S.day <= 2 ? 2 : 3} merkingarbær spil).<b>−4 Hvatning</b>`
        : `Náðir ekki 0 HP né þátttökuþröskuldi (≥2 Flæði í 50–99% eða ≥${S.day <= 2 ? 2 : 3} merkingarbær spil).<b>−4 Hvatning</b>`;
    } else if (!h.spurt) {
      takki = gull('goFollowUp()', seinna); kl = 'pos';
      if (S.relapseFb) hint = S.relapseFb.note;
    } else {
      const rod = (S.relapseOptOrder && S.relapseOptOrder.length === h.sc.options.length) ? S.relapseOptOrder : h.sc.options.map((_, i) => i);
      svor = `<div class="dl-spurn"><span>🩺 Hvernig bregst þú við bakslaginu? Stingdu upp á 1 lausn:</span><button onclick="cheatPickBestRelapse()" title="Prófunartakki">⚡ Rétt svar</button><button onclick="cheatPickRelapse(true)" class="dev-next-ok" title="Prófunartakki: velur fyrsta og réttasta svarið">Next ▶</button><button onclick="cheatPickRelapse(false)" class="dev-next-bad" title="Prófunartakki: velur fyrsta og rangasta svarið">Next ▶</button></div>
        <div class="dl-svor">${rod.map(i => { const nei = (S.relapseRejectedIdxs || []).includes(i); return `<button class="dl-svar ${nei ? 'nei' : ''}" ${nei ? 'disabled' : ''} onclick="pickRelapseOption(${i})"><span>${nei ? '✖ ' : ''}${an(h.sc.options[i].label)}</span></button>`; }).join('')}</div>
        ${S.relapseFb ? `<div class="dl-hint neg">${S.relapseFb.note}</div>` : `<div class="dl-hint">Hlustaðu vel á hvað ${ACTIVE_CLIENT.name} segir: besta tillagan opnar bæði 🧰 bjargráð og sérstakt bjargráðaspil!</div>`}`;
    }
    return { takki, midi, hint, kl, svor };
  }
  // Eftir rétt svar í bakslagi: nýja bjargráðaspilið, eða miði með bjargráðinu ef ekkert spil fylgdi
  const nyttSpil = () => (S.relapseDone && S.relapseRewardCardId && CARDS[S.relapseRewardCardId] ? stakt(S.relapseRewardCardId, 'eitt') : null);
  const bjargrad = () => (S.relapseDone && (ACTIVE_CLIENT.copingTools || []).find(t => t.id === S.relapseToolId)) || null;

  function render() {
    const r = $('scr-rew');
    if (!r || !$('dl-sida')) return;
    const ny = [S.clientId, S.day, S.lastOutcome, S.relapses, S.rewMode, S.rewSpinDone, S.relapseDone, (S.relapseRejectedIdxs || []).length].join();
    if (ny !== lykill) {                                                     // nýtt stig: byrja á fyrstu blaðsíðu talsins
      lykill = ny; bls = 0; bokOpin = false;
      svorSyn = S.lastOutcome === 'relapse' && !S.relapseDone && (S.relapseRejectedIdxs || []).length > 0;
    }
    syna();
    hlusta();
  }
  function syna() {
    const r = $('scr-rew');
    if (!r.clientHeight) return;
    maeld = r.clientWidth + 'x' + r.clientHeight;
    const h = stada(), sida = $('dl-sida'), inni = $('dl-inni'), fot = $('dl-fotur'), b = bitar(h);
    simi = r.clientWidth < 600 || r.clientHeight > r.clientWidth;
    snyr = h.teg === 'sigur' && h.stig === 'snyst';
    if (!snyr) haettaSnuningi();
    sida.classList.toggle('simi', simi); sida.classList.toggle('spenna', snyr);
    $('dl-haus').innerHTML = `<h1 style="${h.teg === 'bak' ? 'color:#ff8a94' : ''}">${h.titill}</h1><span class="dl-undir">${h.undir}</span><span class="dl-bil"></span><span class="dl-traust">Traust: ${S.trust}%</span><button onclick="openEhrModal()">Sjúkraskrá</button>`;
    if (simi) synaSima(h, inni, fot, b); else synaPc(h, inni, fot, b);
    vaxa(h);
    if (snyr) snuast();
  }
  // Fyrsta skiptið sem dagsyfirlitið sést: stikurnar vaxa með hljóði
  function vaxa(h) {
    const bok = $('dl-bok');
    if (!bok || !h.sum || h.sum.barsAnimated || h.teg === 'bak') return;
    h.sum.barsAnimated = true;
    if (kyrrt()) return;
    bok.classList.add('dl-vex');
    bok.querySelectorAll('.dl-stika i.nytt, .dl-stika i.tap').forEach((e, i) => {
      const ms = 150 + i * 120;
      e.style.setProperty('--bid', ms + 'ms');
      timar.push(setTimeout(() => hljod('xpTick', i), ms));
    });
  }

  // PC: alltaf sama uppsetning. Bókin er jafn stór og á sama stað í öllum útgáfum.
  function synaPc(h, inni, fot, b) {
    fot.innerHTML = ''; kvarda(1254, 720);
    const hs = $('dl-sena').clientHeight, yf = Math.round(hs * .4), plass = hs - yf, BW = 700, BH = 372, my = munnY(yf), T = tal(h);
    teiknaSenu(h, hs, yf, null);
    const bl = (hlid, x) => (x && x.length ? `<div class="dl-bl ${hlid} ${h.teg === 'bak' ? 'dl-bak-tal' : ''}">${x.map(l => `<p>${merki(l)}${l.t}</p>`).join('')}</div>` : '');
    const hatt = h.spurt && !S.relapseFb;                                     // ekkert svar enn: svörin fá alla hægri hliðina
    inni.innerHTML = `${bl('h', T.h)}${bl('v', T.v)}<div id="dl-bok" style="left:10px;top:${yf + (plass - BH) / 2 + 2}px;width:${BW}px;height:${BH}px">${bokHtml(h)}</div>
      <div id="dl-hlid" class="${hatt ? 'hatt' : ''}" style="${hatt ? `top:12px;height:${hs - 28}px` : `top:${yf + 6}px;height:${plass - 14}px`}">${b.svor}${b.midi ? `<div class="dl-midi">${b.midi}</div>` : ''}${b.hint ? `<div class="dl-hint ${b.kl}">${b.hint}</div>` : ''}${b.takki}</div>`;
    const hlid = $('dl-hlid'), kort = nyttSpil(), tol = bjargrad();
    if (h.teg === 'sigur') { hlid.prepend(spilin(h)); stillaAllar(snyr); }
    if (kort) hlid.prepend(kort);
    else if (tol) hlid.insertAdjacentHTML('afterbegin', `<div class="dl-midi"><h3>🧰 ${tol.name}</h3>${tol.desc}</div>`);
    if (h.teg === 'bak') inni.querySelector('.dl-skratexti').append(stakt('curse_doubt'));
    teiknaBok($('dl-bok').querySelector('canvas'), BW, BH); teiknaTakn(inni);
    inni.querySelectorAll('.dl-bl').forEach(e => { e.style.top = Math.max(8, my + 40 - e.offsetHeight) + 'px'; bladra(e, 620, my); });
  }

  // Sími og upprétt tafla: ein blaðra í einu (smellt til að fletta) og allt hitt á borðinu, sem fyllir skjáinn
  function synaSima(h, inni, fot, b) {
    const T = tal(h).simi, x = T.length ? T[bls % T.length] : null, svarar = h.spurt && svorSyn, synaSpil = h.teg === 'sigur' && h.stig !== 'lokad' && !bokOpin;
    fot.innerHTML = h.spurt ? (svarar ? '' : '<button class="dl-gull" onclick="DAGSLOK.svara(true)">🩺 Hvernig bregst þú við bakslaginu? ▶</button>')
      : `${b.midi || b.hint ? `<div class="dl-hint ${b.kl}">${(b.midi || b.hint).replace('<b>', ' ').replace('</b>', '')}</div>` : ''}${b.takki}`;
    inni.innerHTML = `<div id="dl-tala">${x ? `<div class="dl-bl" onclick="DAGSLOK.fletta()">${merki(x)}${x.t}${T.length > 1 ? `<span class="dl-flett">${bls % T.length + 1}/${T.length} <i>▼</i></span>` : ''}</div>` : ''}</div>
      <div id="dl-bordid">${svarar ? `<div id="dl-hlid">${b.svor}<button class="dl-bokmini" onclick="DAGSLOK.svara(false)">📖 Skoða sjúkraskrána</button></div>` : synaSpil ? '<div id="dl-hlid"></div>' : `<div id="dl-bok">${bokHtml(h)}</div>`}</div>`;
    const bord = $('dl-bordid');
    if (synaSpil) $('dl-hlid').append(spilin(h));
    if (h.teg === 'sigur' && h.stig === 'opid') (synaSpil ? $('dl-hlid') : bord).insertAdjacentHTML('beforeend', `<button class="dl-bokmini" style="${synaSpil ? '' : 'margin-top:8px'}" onclick="DAGSLOK.bokin()">${bokOpin ? '🃏 Sjá spilin aftur' : '📖 Skoða framvindu dagsins'}</button>`);
    if (h.teg === 'bak' && !svarar) inni.querySelector('.dl-skratexti').append(nyttSpil() || stakt('curse_doubt'));
    // Mæla lágmarkið, kvarða, og gefa svo tali og spilum afganginn af hæðinni
    const sida = $('dl-sida'), bl = inni.querySelector('.dl-bl');
    sida.style.zoom = 1; sida.style.width = '390px'; sida.style.height = '10px'; inni.style.setProperty('--th', '166px'); inni.style.setProperty('--rh', '190px');
    const tala = Math.max(166, bl ? bl.scrollHeight + 12 : 0);
    inni.style.setProperty('--th', tala + 'px');
    const thorf = $('dl-haus').offsetHeight + fot.offsetHeight + bord.offsetHeight + tala;
    kvarda(390, thorf);
    const afg = Math.max(0, sida.clientHeight - thorf);
    inni.style.setProperty('--th', tala + Math.min(44, Math.round(afg * .3)) + 'px');
    if (synaSpil) inni.style.setProperty('--rh', 190 + Math.min(150, Math.round(afg * .62)) + 'px');
    const yf = bord.offsetTop, my = munnY(yf);
    teiknaSenu(h, $('dl-sena').clientHeight, yf, 78);
    if (synaSpil) stillaAllar(snyr);
    const bok = $('dl-bok'); if (bok) teiknaBok(bok.querySelector('canvas'), bok.offsetWidth, bok.offsetHeight, true);
    teiknaTakn(inni);
    if (bl) { bl.style.marginTop = Math.max(0, Math.min(my + 36 - bl.offsetHeight, 60)) + 'px'; bladra(bl, 78, my); }
  }

  // Allt kvarðast saman ef skjárinn er minni en þarf (b × h); á stórum skjá stækkar allt saman. Aldrei skrun.
  function kvarda(b, h) {
    const r = $('scr-rew'), B = r.clientWidth, H = r.clientHeight, sida = $('dl-sida');
    const k = Math.min(!simi ? 1.25 : B < 600 ? 1.1 : 1.8, B / b, H / h);
    sida.style.zoom = k; sida.style.width = Math.floor(B / k) + 'px'; sida.style.height = Math.floor(H / k) + 'px';
  }

  // Skjástærð, skipt um ham (PC/TAFLA/SÍMI) og letur sem hleðst seint
  function hlusta() {
    if (hlustar) return;
    hlustar = true;
    const r = $('scr-rew'), virkt = () => S && S.phase === 'reward' && r.clientHeight;
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (virkt() && maeld !== r.clientWidth + 'x' + r.clientHeight) syna(); }).observe(r);
    document.fonts?.addEventListener?.('loadingdone', () => { if (virkt()) syna(); });
  }
  function stoppa() {
    haettaSnuningi();
    timar.forEach(clearTimeout); timar = [];
    lykill = '';
  }

  return {
    render, mala, stoppa, sleppa,
    fletta() { bls++; hljod('tap'); syna(); },
    svara(ja) { svorSyn = ja; hljod('tap'); syna(); },
    bokin() { bokOpin = !bokOpin; hljod('tap'); syna(); }
  };
})();
