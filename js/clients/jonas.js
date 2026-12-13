// ============================================================================
// SKJÓLSTÆÐINGUR: JÓNAS (34 ára, rafvirki)
// Allt einstakt fyrir Jónas á einum stað: pixlamyndir, tilvísun, samtöl,
// COPM-markmið, kjarnaverkefni, dagsógnir, bakslags- & krísusenur.
// ============================================================================

function drawJonas(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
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
function drawJonasVn(c, W, H, mood = 'tired', vm = 'mobile', blink = false) {
  const pc = vm === 'pc', tab = vm === 'tablet';
  const isCompactBanner = H <= 140;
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

// Jónas við vinnuborðið á spilaborðinu (1:1 ferningapixlar, passar á alla skjái!)
function drawJonasWorkshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false) {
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
  phoneDays: [2, 5],
  openingGreeting: (playerName) => `„Sæll ${playerName}… Ég hef alltaf verið vanur að vinna á fullu og gera hlutina sjálfur, en eftir fallið úr stiganum er allt einhvern veginn þungt. Yfirmaðurinn þinn sagði að þú hefðir bara sjö daga fyrir mig…“`,
  crisisSavedLine: (playerName) => `„…Allt í lagi ${playerName}. Ég hengi úlpuna upp aftur. Einn séns enn — en ef öxlin springur í fjórða skiptið þá fer ég og kem ekki aftur.“`,
  dropoutQuote: (playerName) => `„Heyrðu ${playerName}… ég held þetta sé bara búið hjá mér. Mér líður eins og ég sé bara byrði og ekkert gangi upp.“`,
  // Hidden personal Core Project ("Kjarnaverkefni" — Brian Little, Personal Projects Analysis, bók bls. 39!)
  // Unlocked by choosing the 'best' reply to a key story question (Day 1 or later days!)
  coreProject: {
    cardId: 'jonas_radio',
    title: 'Gamla útvarpið hans afa',
    maxSteps: 3,
    unlockIntro: 'Þú hlustaðir raunverulega á sögu Jónasar um afa hans. <strong>Gamla útvarpið</strong> bætist í stokkinn sem einstaklingsbundið <strong>gullspjald</strong>!<br><br>Spilaðu því <strong>3 sinnum í Just-Right Flæði (55–85%)</strong> yfir vikuna til að klára verkefnið og opna bónussögu hans.',
    steps: [
      { name:'★ Útvarpið: Opna skel', cost:1, base:22, load:24, shortStat:'★22 • 1/3', desc:'Skref 1/3: Opna bakhliðina og greina bilunina (spilaðu í Flæði til að færa áfram!).', bubble:'„Loksins opnaði ég bakhliðina — bilunin er bara í spennugjafanum. Þetta er hægt!“' },
      { name:'★ Útvarpið: Lóða rás', cost:2, base:30, load:28, shortStat:'★30 • 2/3', desc:'Skref 2/3: Skipta um íhluti og lóða tengingu með pásum — eflir Vilja & Traust!', bubble:'„Lóðunin tókst án þess að öxlin spryngi! Ljósið í tíðniskífunni blikkaði til mín.“' },
      { name:'★ Útvarpið: Kveikja!', cost:2, base:38, load:30, shortStat:'★38 • 3/3!', desc:'Skref 3/3: Stilla bylgjulengdina og kveikja á gamla útvarpinu hans afa!', bubble:'„ÞAÐ VIRKAR! Heyrirðu þetta?! Gamla útvarpið hans afa spilar loksins aftur!“' },
      { name:'★ Útvarpið (Lagað!)', cost:1, base:34, load:14, shortStat:'★34 • ✨ LOKIÐ', desc:'Bónussaga kláruð! Útvarpið spilar rólega við vinnuborðið og fyllir daginn af tilgangi.', bubble:'„Alltaf jafn notalegt að hafa útvarpið hans afa malandi í bakgrunninum.“' }
    ],
    completeTitle: '📻 KJARNAVERKEFNI LOKIÐ: GAMLA ÚTVARPIÐ!',
    completeStory: 'Jónas stillir skífuna hægt — fyrst heyrist suð, svo tær tónlist úr gamla hátalaranum. Hann starir á útvarpið í þögn, brosir breitt og lítur upp á þig:<br><br><em>„Afi sagði alltaf að maður þyrfti ekki að vera sterkastur í heimi til að laga hluti — bara þolinmóður. Takk fyrir að leyfa mér að sanna fyrir sjálfum mér að ég get þetta enn.“</em><br><br><strong>🏆 Bónus:</strong> +12% Traust • +10 MOHO Vilji • +1,5 COPM Ánægja á öllum markmiðum!'
  },
  // COPM Goal Card Pool (8 concrete Icelandic daily occupations across Sjálfsumönnun / Framleiðni / Tómstundir)
  // No numbers or hints on the pick screen — Jónas reacts emotionally to your 2–3 proposals!
  copmPool: [
    {
      id: 'cg_bench', area: 'Framleiðni', art: 'tidy', domain: 'env', tag: 'C/R', fit: 'great', initP: 2, initS: 2,
      title: 'Raða verkfærum á vinnuborðið í axlarhæð',
      reactPick: '„JÁ! Að koma verkfærunum niður af efstu hillunni og fá skýra röð á borðið myndi breyta öllu fyrir mig. Byrjum á þessu!“',
      stages: [
        { name:'Verkfæraborð', cost:1, base:18, load:16, counters:'clutter', shortStat:'★18 • Ver óreiðu', desc:'COPM-markmið (Stig I): Koma skýrri röð á borðið í axlarhæð — ver gegn óreiðu!' },
        { name:'Verkfæraborð +', cost:1, base:24, load:12, counters:'clutter', draw:1, shortStat:'★24 • +1 spil', desc:'COPM-markmið (Stig II): Betra skipulag við borðið — dregur +1 spil og ver óreiðu!' },
        { name:'Meistaraborð', cost:1, base:30, load:8, counters:'clutter', draw:2, setsPrep:true, shortStat:'★30 • +2 & ×1.5', desc:'COPM-markmið (Stig III): Vinnuborðið vinnur 100% með þér — +2 spil, ver óreiðu og ×1.5 næsta!' }
      ]
    },
    {
      id: 'cg_blueprint', area: 'Framleiðni', art: 'blueprint', domain: 'vol', tag: 'R/I', fit: 'great', initP: 3, initS: 2,
      title: 'Rýna í raflagnateikningar við borð í stuttum lotum',
      reactPick: '„Nákvæmlega þetta! Að nota hausinn í raflagnirnar án þess að rífa í öxlina lætur mér líða eins og rafvirkja aftur.“',
      stages: [
        { name:'Raflagnir við borð', cost:1, base:20, load:22, solo:true, shortStat:'★20 • R/I', desc:'COPM-markmið (Stig I): Létt fagleg greining við borðið — kveikir á [R/I] og [E:Lágt]!' },
        { name:'Raflagnir +', cost:1, base:27, load:18, solo:true, shortStat:'★27 • R/I', desc:'COPM-markmið (Stig II): Öruggari faglegur taktur við teikningarnar — sterk [R/I] stig!' },
        { name:'Raflagnameistari', cost:1, base:35, load:14, solo:true, shortStat:'★35 • R/I!', desc:'COPM-markmið (Stig III): Full sjálfstrausts-greining í ró — risastig með litlu álagi!' }
      ]
    },
    {
      id: 'cg_morning', area: 'Sjálfsumönnun', art: 'pacing', domain: 'pat', tag: 'Venja', fit: 'great', initP: 3, initS: 3,
      title: 'Halda fastri morgunrútínu og klæða sig verkjalaust',
      reactPick: '„Já, takk — ef morgunninn byrjar ekki í verkjum og rugli þá er allt annað auðveldara restina af deginum.“',
      stages: [
        { name:'Morguntaktur', cost:1, base:14, load:-10, solo:true, shortStat:'★14 • -10% álag', desc:'COPM-markmið (Stig I): Afmörkuð morgunrútína án flýtis — kælir -10% og eflir Mynstur.' },
        { name:'Morguntaktur +', cost:1, base:20, load:-16, solo:true, counters:'pain', shortStat:'★20 • -16% & ver', desc:'COPM-markmið (Stig II): Sterk morgunrútína — kælir -16% og ver gegn verkjakasti!' },
        { name:'Góður morgunn', cost:0, base:26, load:-20, solo:true, counters:'pain', shortStat:'0⚡ • -20% & ver', desc:'COPM-markmið (Stig III): Sjálfvirk morgunvenja (0⚡!) — kælir -20% og ver verkjakast!' }
      ]
    },
    {
      id: 'cg_cook', area: 'Sjálfsumönnun', art: 'cook', domain: 'mot', tag: 'Daglegt', fit: 'ok', initP: 3, initS: 3,
      title: 'Elda einfaldan kvöldmat án þess að ofreyna öxlina',
      reactPick: '„Jájá, ókei — það væri alveg ágætt að geta eldað venjulegan mat án þess að pottarnir stingi í öxlina.“',
      stages: [
        { name:'Létt eldamennska', cost:1, base:16, load:16, solo:true, shortStat:'★16 • Hreyf', desc:'COPM-markmið (Stig I): Einföld máltíð í borðhæð — þjálfar Hreyfifærni jafnt og þétt.' },
        { name:'Kvöldmatur +', cost:1, base:22, load:12, solo:true, shortStat:'★22 • Hreyf', desc:'COPM-markmið (Stig II): Öruggari handtök í eldhúsinu með léttu álagi.' },
        { name:'Meistarakokkur', cost:1, base:28, load:8, solo:true, counters:'pain', shortStat:'★28 • Ver verk', desc:'COPM-markmið (Stig III): Verkjalaus eldamennska sem ver gegn verkjakasti!' }
      ]
    },
    {
      id: 'cg_walk', area: 'Tómstundir', art: 'walk', domain: 'mot', tag: 'Útivera', fit: 'ok', initP: 3, initS: 3,
      title: 'Fara einn í reglulegan kvöldgöngutúr í rólegheitum',
      reactPick: '„Jájá, ókei — ég hef alveg gott af því að labba einn út í loftið þegar hausinn verður þungur.“',
      stages: [
        { name:'Kvöldganga', cost:1, base:14, load:-12, solo:true, shortStat:'★14 • -12% álag', desc:'COPM-markmið (Stig I): Rólegur göngutúr einn — kælir -12% og hleður [E:Lágt].' },
        { name:'Kvöldganga +', cost:1, base:20, load:-16, solo:true, shortStat:'★20 • -16% álag', desc:'COPM-markmið (Stig II): Regluleg kvöldganga sem róar kerfið um -16%.' },
        { name:'Ferskur taktur', cost:0, base:25, load:-20, solo:true, shortStat:'0⚡ • -20% álag', desc:'COPM-markmið (Stig III): Frí 0⚡ hreinsun sem kælir -20% og gefur góð stig!' }
      ]
    },
    {
      id: 'cg_coffee_grp', area: 'Tómstundir', art: 'coffee', domain: 'vol', tag: 'Hópur', fit: 'bad', initP: 2, initS: 2,
      title: 'Fara í morgunkaffi í stórum hópi á kaffihúsi',
      reactReject: '„Stór hópur á kaffihúsi?! Hlustaðirðu ekkert á mig? Ég verð alveg úrvinda í svoleiðis hávaða.“',
      reactPick: '„Úff… ef ég verð að velja eitthvað af þessu þá fer ég í kaffið, en ég lofa þér að ég hata þetta.“',
      stages: [
        { name:'Hópkaffi', cost:1, base:12, load:24, shortStat:'★12 • +24% álag', desc:'COPM-markmið (Stig I): Óhentugt markmið í margmenni — þreytir Jónas hratt.' },
        { name:'Hópkaffi +', cost:1, base:17, load:20, shortStat:'★17 • +20% álag', desc:'COPM-markmið (Stig II): Jónas þraukar stutt spjall í kaffihúsinu.' },
        { name:'Kaffihúsafundur', cost:1, base:22, load:16, shortStat:'★22 • +16% álag', desc:'COPM-markmið (Stig III): Ræður við stutta kaffistund á sínum forsendum.' }
      ]
    },
    {
      id: 'cg_paint', area: 'Tómstundir', art: 'paint', domain: 'vol', tag: 'List', fit: 'bad', initP: 2, initS: 2,
      title: 'Frjáls hópmálun án nokkurra reglna eða skipulags',
      reactReject: '„Frjáls hópmálun án reglna? Ertu að grínast í mér? Ég er rafvirki, ekki listmálari í hópastarfi!“',
      reactPick: '„Jæja… ég tek þá málunina fyrst ekkert annað er í boði, en þetta meikar núll sens fyrir mig.“',
      stages: [
        { name:'Hópmálun', cost:1, base:12, load:24, shortStat:'★12 • +24% álag', desc:'COPM-markmið (Stig I): Óskipulagt hópastarf sem passar illa við Jónas.' },
        { name:'Hópmálun +', cost:1, base:17, load:20, shortStat:'★17 • +20% álag', desc:'COPM-markmið (Stig II): Gerir sitt besta í frjálsri málun.' },
        { name:'Skapandi hópstund', cost:1, base:22, load:16, shortStat:'★22 • +16% álag', desc:'COPM-markmið (Stig III): Hefur vanist því að prófa óvenjulegt skapandi starf.' }
      ]
    },
    {
      id: 'cg_ladder', area: 'Framleiðni', art: 'wood', domain: 'mot', tag: 'Þungt', fit: 'bad', initP: 1, initS: 1,
      title: 'Bera þunga verkfærakassa upp stiga strax í vikunni',
      reactReject: '„Bera þunga kassa upp stiga?! Það var bókstaflega hvernig ég eyðilagði öxlina! Nei takk.“',
      reactPick: '„Þetta er algjört brjálæði fyrir öxlina… en ókei, þú ræður víst hérna.“',
      stages: [
        { name:'Þungar lyftur', cost:2, base:16, load:34, shortStat:'★16 • +34% álag', desc:'COPM-markmið (Stig I): Allt of þung byrjun fyrir meidda öxl — mjög hátt álag!' },
        { name:'Stigavinna +', cost:2, base:22, load:28, shortStat:'★22 • +28% álag', desc:'COPM-markmið (Stig II): Varleg þyngdarþjálfun en reynir enn mikið á öxlina.' },
        { name:'Verkfærakassi', cost:2, base:28, load:22, shortStat:'★28 • +22% álag', desc:'COPM-markmið (Stig III): Loksins orðinn öruggari með þyngri kassa.' }
      ]
    }
  ],
  mohostInit: { vol: 34, pat: 34, mot: 30, env: 30 },
  trueOcean: { O: 'Mið', C: 'Hátt', E: 'Lágt', A: 'Mið', N: 'Mið' },
  trueRiasec: ['R', 'I'],
  // Client-specific Coping Tools (Verkfæri / Bjargráð)
  // starter: true = byrjar með frá Degi 1! Hin opnast í bakslagssamtölum (workshoppum betur síðar).
  copingTools: [
    { id:'tool_desk', icon:'🛠️', art:'tidy', name:'Stillanlegt vinnuborð', starter:true, effect:'zeroLoad', loadDelta:0, defuse:null,
      desc:'Borðið í axlarhæð: næsta blanda kostar 0% álag (1× á dag)!',
      quote:'„Miklu betra þegar borðið er í réttri hæð — þá þarf ég ekki að toga upp öxlina í þessari lotu.“' },
    { id:'tool_headphones', icon:'🎧', art:'breath', name:'Hljóðeinangrandi heyrnartól', effect:'muteRule', loadDelta:-15, defuse:null,
      desc:'Loka úti hávaða: þaggar niður reglu áskorunar í 1 leik OG -15% álag (1× á dag)!',
      quote:'„Ahh… miklu betra. Bara þögn í fimm mínútur og ég næ tökum á mér aftur.“' },
    { id:'tool_coldair', icon:'🚶', art:'walk', name:'Fara út í kalt loft', effect:'redraw', loadDelta:-20, defuse:null,
      desc:'5 mínútur í fersku lofti: ný spil á hendi OG -20% álag (1× á dag)!',
      quote:'„Þurfti einmitt að labba aðeins út — hausinn hreinsast strax í kuldanum.“' },
    { id:'tool_icepack', icon:'🧊', art:'stretch', name:'Kælipoki á hægri öxl', effect:'cool', loadDelta:-25, defuse:'pain',
      desc:'Líkamleg losun við borðið: -25% álag OG ver öxlina (1× á dag)!',
      quote:'„Þessi kæling slær strax á stinginn í öxlinni.“' }
  ],
  // 7-day Daily Challenges ("Heildaráskorun" með Lifebar + mínus-reglu fyrir nýja spilaborðið)
  dailyChallenges: [
    { id:'j_d1', day:1, name:'Fyrsti dagurinn við borðið', art:'tidy', hp:135, ruleType:'none',
      rule:'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
      intro:'„Byrjum rólega við borðið í dag og sjáum hvað öxlin þolir.“' },
    { id:'j_d2', day:2, name:'Barnaafmælisdagur', art:'event', hp:165, ruleType:'strainUp',
      rule:'Hávaði & margmenni: +8% auka álag á hvern leik!',
      intro:'„Hávaði og margmenni allan daginn… ég finn spennuna strax í öxlinni.“' },
    { id:'j_d3', day:3, name:'Óreiða & þröngur vinnutími', art:'wood', hp:185, ruleType:'max2',
      rule:'Erilsamur dagur: hámark 2 spil í hverri blöndu!',
      intro:'„Allt á hvolfi í bílskúrnum — ég næ ekki að taka nema lítið í einu í dag.“' },
    { id:'j_d4', day:4, name:'Slæmur verkjadagur í öxl', art:'stretch', hp:205, ruleType:'needPrep',
      rule:'Stíf öxl: Aðalverk gera 50% minni skaða án Undirbúnings (🔧)!',
      intro:'„Öxlin er stíf í morgun — ég þarf að hita upp og skipuleggja áður en ég fer í verkið.“' },
    { id:'j_d5', day:5, name:'Pressudagur frá Gylfa', art:'blueprint', hp:225, ruleType:'halfCool',
      rule:'Ytri pressa: Ró-spil (🌿) kæla bara um helming í dag!',
      intro:'„Gylfi hringdi aftur… hugurinn nær varla að slaka á milli verkefna í dag.“' },
    { id:'j_d6', day:6, name:'Svefnlaus nótt', art:'rest', hp:245, ruleType:'smallHand',
      rule:'Þreyta: bara 4 spil á hendi í stað 5 (5 með Meðbyr)!',
      intro:'„Svaf varla dúr í nótt — ég sé færri leiðir en venjulega í dag.“' },
    { id:'j_d7', day:7, name:'Lokapróf: Fullur vinnudagur', art:'radio', hp:270, ruleType:'strainUp',
      rule:'Útskriftarálag: +8% auka álag á hvern leik — sýndu allt sem þið lærðuð!',
      intro:'„Síðasti dagurinn á Færibandinu. Nú sýnum við hvað við höfum byggt upp!“' }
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
  // In-character complaints when given an ill-fitting OCEAN/RIASEC activity (never spoils the letter!)
  mismatchComplaints: {
    E: '„Úff… allt of margt fólk og hávaði í kringum þetta — ég er alveg að tæmast…“',
    C: '„Það er ekkert skipulag eða rammi á þessu — ég veit ekkert hvert við erum að fara.“',
    O: '„Þetta er svolítið of mikið flipp / ókunnugt fyrir mig… ég næ engum takti í þessu.“',
    A: '„Mér líður óþægilega með þessa nálgun — ég vil gera hlutina á mínum forsendum.“',
    N: '„Þetta keyrir streituna og taugarnar alveg upp úr öllu valdi hjá mér…“',
    riasec: '„Þetta höfðar alls ekki til mín — mér finnst ég bara vera að sóa tímanum í þetta.“'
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
  referral: {
    from: 'Dr. Sigrún K., bæklunarlæknir (Heilsugæsla höfuðborgarsvæðis)',
    icd: 'ICD-10: M75.1 / S46.0',
    urgency: 'Forgangur: Venjulegur (Biðlisti Færibandsins: 14 vikur)',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: '34 ára kk., rafvirki, f.h. áverka á rotator cuff (m. supraspinatus) hæ. axlar (dx.) s/p fall af stiga fyrir 4 mán. Áframhaldandi skerðing á virkri hreyfigetu (AROM abduction/flexion < 95°) og hreyfiverkur (VAS 6/10 við lyftingar yfir axlarhæð). Ekki vinnufær í fyrra starfi. Lýsir skertri virkni í ADL/IADL, óreglu á dægursveiflu og merki um minnkandi iðjuþátttöku. Óskað er eftir iðjuþjálfunarmati (MOHO/COPM), umhverfisaðlögun og stigbreyttri starfsendurhæfingu.'
  },
  // Client-specific core occupations (unlocked AFTER winning Day 1!)
  coreCards: {
    jonas_radio: {
      id:'jonas_radio', art:'radio', name:'★ Laga útvarpið', type:'core', cost:2, base:28, load:38, tag:'R/I', shortStat:'★28 • COPM!',
      desc:'Einstaklingsbundin kjarnaiðja Jónasar! Risa stig + COPM — EN +38% álag!', domain:'vol', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin kjarnaiðja Jónasar (COPM & Hlutverkalisti). Gamla útvarpið frá afa hans tengir saman sjálfsmynd hans sem rafvirki (R/I) og djúpan tilgang (Vilji). Opnast eftir 1. sigur!'
    },
    jonas_blueprint: {
      id:'jonas_blueprint', art:'blueprint', name:'★ Raflagnateikn.', type:'core', cost:1, base:22, load:26, tag:'R/I', shortStat:'★22 • COPM!',
      desc:'Fagleg kjarnaiðja Jónasar (1⚡) sem lyftir COPM og kveikir á [R/I]!', domain:'vol', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin kjarnaiðja Jónasar: léttari fagleið aftur inn í rafvirkjahlutverkið án þess að lyfta þungu yfir öxl.'
    },
    jonas_toolboard: {
      id:'jonas_toolboard', art:'tidy', name:'★ Verkfæratafla', type:'core', cost:1, base:18, load:14, tag:'C/R', shortStat:'★18 • +2 spil',
      desc:'Verkfæri Jónasar í axlarhæð! Dregur +2 spil, ver óreiðu & gefur ×1.5!', domain:'env', draw:2, setsPrep:true, counters:'clutter', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:true,
      metaWhy:'Einstaklingsbundin umhverfisaðlögun & kjarnaiðja Jónasar: færir þung verkfæri niður af efstu hillu yfir á borð — lækkar hindrun í MOHO Umhverfi.'
    },
    jonas_solder: {
      id:'jonas_solder', art:'radio', name:'★ Lóða tíðniskífu', type:'core', cost:2, base:34, load:34, tag:'R/I', shortStat:'★34 • COPM!',
      desc:'Lokafínvinna við útvarpið hans afa! Risa framfarir í COPM og Vilja.', domain:'mot', isCore:true,
      group:'core', clientId:'jonas', catKey:'KJARNAIÐJA', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið hámark Jónasar (Dagar 2–7 umbun): krefst fínhreyfinga og þolinmæði en kveikir ljósið í útvarpinu og staðfestir endurheimt hlutverks.'
    },
    jonas_reset: {
      id:'jonas_reset', art:'breath', name:'🎧 Verkferlapása', type:'core', cost:0, base:10, load:-26, tag:'Bjargráð', shortStat:'0⚡ • -26% & ver',
      desc:'5 mín. „öryggisrofi“ í þögn (0⚡): kælir -26% álag og ver gegn verkjakasti!', domain:'pat', solo:true, counters:'pain', isCore:false, isCopingCard:true,
      group:'core', clientId:'jonas', catKey:'BJARGRÁÐ', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið bjargráðaspil Jónasar: þegar pása er rammað inn sem faglegt „verkferli“ í þögn (C:Hátt + E:Lágt) upplifir hann hana sem styrk í stað uppgjafar.'
    },
    jonas_coldwalk: {
      id:'jonas_coldwalk', art:'walk', name:'🚶 Kalt loft (5 mín)', type:'core', cost:0, base:9, load:-24, tag:'Bjargráð', shortStat:'0⚡ • -24% álag',
      desc:'2-skrefa miði + 5 mín. einn í köldu lofti (0⚡): kælir -24% án þess að týna takti!', domain:'mot', solo:true, isCore:false, isCopingCard:true,
      group:'core', clientId:'jonas', catKey:'BJARGRÁÐ', catVal:'Jónas', starterCore:false,
      metaWhy:'Einstaklingsbundið bjargráðaspil Jónasar: sameinar skýran ramma (C:Hátt) og rólega einveru úti (E:Lágt) til að brjóta fullkomnunaráráttu undir álagi.'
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
  memos: (name) => [
    `🏥 YFIRMAÐUR til ${name}: „Velkomin(n) á Færibandið! Þú færð 7 daga með Jónas (útskrift: MOHO allt Stöðugt+ með ≥2 Eflandi og COPM +2.0).“`,
    `🏥 YFIRMAÐUR til ${name}: „Við sinnum álagi á við tíu úrræði — haltu taktinum uppi!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3: Biðlistinn lengist — vertu viss um að Jónas sé að skila tölum.“`,
    `🏥 YFIRMAÐUR til ${name}: „Miðvikuúttekt! Hálfnaður með vikuna — ertu viss um að þetta útvarpsvesen sé að borga sig?“`,
    `🏥 YFIRMAÐUR til ${name}: „Bara 3 dagar eftir á Jónasi. Næsti skjólstæðingur er þegar bókaður!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 af 7! Ef tölurnar ná ekki 68% á morgun færist hann af listanum óútskrifaður.“`,
    `🚨 YFIRMAÐUR til ${name}: „SÍÐASTI DAGUR JÓNASAR (7/7)! Í dag ræðst hvort hann útskrifast eða fer heim óbreyttur!“`
  ],
  interviewQs: [
    {
      id: 'q_day',
      q: '„Hvernig hefur venjulegur dagur litið út hjá þér undanfarið?“',
      a: '„Satt best að segja bara mjög ruglingslegur. Ég vakna seint, vinnuborðið er á kafi í drasli og ekkert er á sínum stað. Ég vil helst hafa skýra röð og reglu á hlutunum — get alveg prófað nýjar lausnir ef þær meika sens, en óreiðan stoppar mig alveg.“',
      clue: '📐 Þarf skýra röð og skipulag — er samt opinn í hófi fyrir nýjum lausnum ef þær meika sens.',
      mood: 'thinking',
      replies: [
        { tier:'wrong', label: '„Eigum við ekki bara að búa til strangt mínútuplan fyrir allan daginn strax?“', trust: -3, mood: 'gruff', resp: '„Bíddu aðeins… ég er ekki einu sinni búinn að segja þér hvað ég ræð við. Ekki láta mig fá enn eitt stressið.“', fb: '⚠️ -3% Traust — Of fljótfær lausn áður en þú hlustar til enda.' },
        { tier:'good', label: '„Það hljómar eins og þú saknir þess að hafa skýran ramma og röð og reglu í kringum þig.“', trust: 2, mood: 'interested', resp: '„Já, það er alveg rétt hjá þér. Það fer illa í mig þegar allt er á rúi og stúi.“', fb: '✓ +2% Traust — Hlý speglun, en kallaði ekki fram nánari upplýsingar.' },
        { tier:'very_wrong', label: '„Þú verður náttúrulega að drífa þig á fætur og taka til ef þetta á að breytast.“', trust: -11, mood: 'anxious', resp: '„Heldurðu að ég hafi ekki reynt?! Það stingur í öxlina í hvert skipti sem ég lyfti kassa — ég þarf ekki skammir.“', fb: '⚠️ -11% Traust — Ásökunartónn særir og skapar vantraust í meðferðarsambandinu.' },
        { tier:'best', label: '„Það er eðlilegt að dagurinn fari úr skorðum eftir slys — hvað truflar þig helst heima og hvernig viltu helst skipuleggja þig?“', trust: 4, mood: 'interested', resp: '„Aðallega draslið á borðinu og að verkfærin eru of hátt uppi. Ég vil hafa skýra röð á hlutunum — prófa alveg nýjar lausnir ef þær meika sens.“', fb: '✓ +4% Traust — Frábær opin spurning sem dýpkaði skilninginn!' }
      ]
    },
    {
      id: 'q_goodday',
      unlocksCoreProject: true,
      q: '„Hvað gerirðu helst þegar þú átt góðan dag eða hefur tíma fyrir þig?“',
      a: '„Mér hefur alltaf þótt best að sitja í rólegheitum og rýna í hvernig hlutir virka — gera við gamalt útvarp frá afa eða teikna upp rafrásir. Ætli þér þyki það ekki bara kjánalegt, fullorðinn karl að hugsa um gamalt útvarp?“',
      clue: '🔧 Elskar að laga raftæki í höndunum, skilja hvernig hlutir virka og teikna rafrásir.',
      mood: 'interested',
      replies: [
        { tier:'very_wrong', label: '„Útvarpið getur beðið — við þurfum fyrst að laga öxlina áður en þú ferð í áhugamál.“', trust: -11, mood: 'gruff', resp: '„Já einmitt… alveg eins og læknirinn sagði. Bara teygjur og enginn tilgangur.“', fb: '⚠️ -11% Traust — Að ýta áhugamálum til hliðar brýtur niður Vilja og skapar vantraust.' },
        { tier:'good', label: '„Alls ekki — það sem skiptir þig máli er mjög mikilvægt og alls ekki kjánalegt.“', trust: 2, mood: 'interested', resp: '„Takk fyrir að segja það. Mér létti alveg við að heyra það.“', fb: '✓ +2% Traust — Góð viðurkenning, en spurði ekki áfram um áhugann.' },
        { tier:'wrong', label: '„Hefurðu prófað að ganga í einhvern félagsskap eða hóp með fólki sem lagar tæki?“', trust: -3, mood: 'thinking', resp: '„Nei guð, ég fæ bara kvíða af svoleiðis hópum… mér líður langbest einum við borðið.“', fb: '⚠️ -3% Traust — Óumbeðin tillaga sem passaði ekki við persónuleika hans.' },
        { tier:'best', label: '„Alls ekki — hvað er það við útvarpið og rafrásirnar sem dregur þig helst að því, og hvernig þolir öxlin borðvinnuna?“', trust: 4, mood: 'interested', resp: '„Að skilja nákvæmlega hvernig hlutir virka og laga þá með eigin höndum. Ef ég þarf ekki að lyfta hendinni hátt get ég alveg unnið í stuttum lotum.“', fb: '✓ +4% Traust — Sterk skjólstæðingsmiðuð dýpkun!' }
      ]
    },
    {
      id: 'q_people',
      q: '„Hvernig er að vera í kringum annað fólk þessa dagana?“',
      a: '„Ég hef svo sem aldrei verið mikið fyrir kaffistofuspjall eða stóra hópa — ég verð alveg úrvinda í margmenni og vinn best einn. Ég vil alveg gera vel við mitt fólk, en ég læt ekki vaða yfir mig ef einhver ýtir of hart.“',
      clue: '🤫 Hleður í einveru (þreytist í margmenni) • Traustur og tillitssamur í hófi, en stendur fastur á sínu.',
      mood: 'gruff',
      replies: [
        { tier:'very_wrong', label: '„Það er samt óhollt að vera of mikið einn — flestir hér fara í hópastarf á morgnana.“', trust: -11, mood: 'gruff', resp: '„Ef þú sendir mig í einhvern hring til að tala um tilfinningar þá kem ég ekki á morgun.“', fb: '⚠️ -11% Traust — Þvinguð færibandanálgun skapar vantraust.' },
        { tier:'wrong', label: '„Kannski er það bara þreyta — þegar þú jafnar þig ferðu örugglega aftur út meðal fólks.“', trust: -4, mood: 'thinking', resp: '„Nei, ég hef bara alltaf verið svona, líka áður en ég datt.“', fb: '⚠️ -4% Traust — Gerði lítið úr eðlislægum persónueiginleika hans.' },
        { tier:'good', label: '„Þú færð greinilega orku úr ró og einveru — ég skil það mjög vel.“', trust: 2, mood: 'interested', resp: '„Takk fyrir að skilja það. Það er ekki oft sem fólk hlustar á það.“', fb: '✓ +2% Traust — Góð speglun, en kallaði ekki fram skýrari mynd af umhverfi og samskiptum.' },
        { tier:'best', label: '„Hvernig félagslegt umhverfi hentar þér þá best í daglegu lífi, og hvernig viltu helst að samskiptin gangi fyrir sig?“', trust: 4, mood: 'interested', resp: '„Heima við borðið eða einn í göngutúr / sundi. Í samstarfi vil ég sanngirni og heiðarleika — ég er tillitssamur en stend fastur á mínum mörkum.“', fb: '✓ +4% Traust — Skýr og virðingarfull könnun!' }
      ]
    },
    {
      id: 'q_hardest',
      q: '„Hvað reynist þér erfiðast þessa dagana — bæði líkamlega og andlega?“',
      a: '„Ég er venjulega nokkuð yfirvegaður og læt ekki allt slá mig út af laginu, en þegar öxlin stingur dag eftir dag fer kvíðinn að læðast inn. Verst er þessi tilfinning að vera bara orðinn byrði og að félagarnir á verkstæðinu haldi ég sé bara heima að slæpast.“',
      clue: '⚖️ Almennt yfirvegaður en fær áhyggjur undir langvarandi álagi — upplifir sig sem byrði.',
      mood: 'anxious',
      replies: [
        { tier:'good', label: '„Það er þungt að upplifa sig sem byrði þegar maður er vanur að redda öllu sjálfur.“', trust: 2, mood: 'thinking', resp: '„Já… það er nákvæmlega sú tilfinning sem nagar mig mest.“', fb: '✓ +2% Traust — Hlý samkennd, en fór ekki dýpra í álagsþolið.' },
        { tier:'wrong', label: '„Þú mátt ekki láta það á þig fá hvað fólk hugsar — gleymdu bara vinnunni í bili.“', trust: -3, mood: 'gruff', resp: '„Auðvelt að segja þegar það er ekki þín vinna og sjálfsmynd í húfi.“', fb: '⚠️ -3% Traust — Yfirborðskennd hughreysting sem lokaði á tilfinninguna.' },
        { tier:'very_wrong', label: '„Við höfum bara 7 daga á Færibandinu, svo við höfum ekki tíma til að velta okkur upp úr þessu.“', trust: -12, mood: 'anxious', resp: '„Sjö dagar… já, ég vissi að ég væri bara númer á færibandi hérna.“', fb: '⚠️ -12% Traust — Færibandspressa brýtur niður traust.' },
        { tier:'best', label: '„Takk fyrir hreinskilnina — hvernig tekst þú venjulega á við streitu og hverju viltu helst ná tökum á fyrst?“', trust: 4, mood: 'interested', resp: '„Venjulega held ég ró minni vel, en stanslausir verkir brjóta mann niður. Ég vil fyrst bara komast í ró við borðið án þess að öxlin springi.“', fb: '✓ +4% Traust — Fagleg, skjólstæðingsmiðuð dýpkun!' }
      ]
    }
  ],
  // NEW FOLLOW-UP QUESTIONS UNLOCKED ON DAYS 1–5 (strict 4-tier format!)
  extraClueQs: [
    {
      id: 'ex_day1', unlockDay: 1,
      q: '„Hvernig bregstu venjulega við nýjum aðferðum eða breytingum í vinnu?“',
      a: '„Ég er ekkert fyrir að breyta hlutum bara breytingarinnar vegna — en ef þú sýnir mér betri verkfæri eða snjallari aðferð sem sparar öxlina, þá prófa ég hana alveg.“',
      clue: '💡 Athugasemd (Dagur 1): Hvorki íhaldssamur í öfgar né tilraunaglaður — metur hagnýtar breytingar í hófi.',
      mood: 'thinking',
      replies: [
        { tier:'good', label: '„Það hljómar mjög skynsamlega — þú vilt sjá raunverulegan tilgang áður en þú breytir.“', trust: 3, mood: 'thinking', resp: '„Já, nákvæmlega. Það þarf að meika sens.“', fb: '✓ +3% Traust — Góð speglun.' },
        { tier:'wrong', label: '„Þá ættirðu kannski bara að sleppa öllum breytingum og halda þig við gamla stílinn.“', trust: -3, mood: 'gruff', resp: '„Nei, gamli stíllinn er einmitt það sem reynir of mikið á öxlina.“', fb: '⚠️ -3% Traust — Túlkaði hann of þröngt.' },
        { tier:'best', label: '„Hvaða hagnýtu breytingar værir þú mest til í að prófa á næstunni ef þær létta á öxlinni?“', trust: 6, mood: 'interested', resp: '„Bara nýja uppröðun við borðið eða nýja gönguleið — eitthvað jarðbundið, ekki eitthvað listrænt flipp.“', fb: '✓ +6% Traust — Skýr dýpkun í samtalinu!' },
        { tier:'very_wrong', label: '„Þú ert nú alltof þrjóskur — hér prófa allir alls konar nýjar og skrítnar æfingar hvort sem þeim líkar það eða ekki.“', trust: -10, mood: 'gruff', resp: '„Ef þú neyðir mig í eitthvað bull þá er ég farinn héðan.“', fb: '⚠️ -10% Traust — Þvingun skapar vantraust.' }
      ]
    },
    {
      id: 'ex_day2', unlockDay: 2,
      q: '„Hvernig gengur þér yfirleitt að vinna með öðrum þegar skoðanir rekast á?“',
      a: '„Ég er enginn rifrildisseggur og reyni að vera sanngjarn við alla. En ég læt heldur ekki troða á mér — ef einhver er ósanngjarn þá segi ég það bara hreint út.“',
      clue: '🤝 Athugasemd (Dagur 2): Sanngjarn og tillitssamur í samstarfi, en stendur fastur á mörkum sínum.',
      mood: 'thinking',
      replies: [
        { tier:'good', label: '„Það er gott að þú reynir að vera sanngjarn og heiðarlegur við fólk.“', trust: 3, mood: 'interested', resp: '„Já, ég reyni það alltaf.“', fb: '✓ +3% Traust — Hlý athugasemd.' },
        { tier:'wrong', label: '„Kannski væri samt auðveldara fyrir þig að láta bara Gylfa ráða til að halda friðinn.“', trust: -4, mood: 'gruff', resp: '„Halda friðinn með því að skemma öxlina? Nei takk.“', fb: '⚠️ -4% Traust — Grafið undan mörkum hans.' },
        { tier:'best', label: '„Hvernig viltu þá helst að við tveir vinnum saman þegar þú ert ósammála einhverju sem ég legg til?“', trust: 6, mood: 'interested', resp: '„Bara á jafningjagrundvelli — ég vil alveg vinna með þér og hlusta, en ég segi strax ef eitthvað er ósanngjarnt.“', fb: '✓ +6% Traust — Styrkir samstarf og skýrir samskiptastíl!' },
        { tier:'very_wrong', label: '„Ertu viss um að vandamálið sé ekki bara að þú sért of þrjóskur og erfiður í samstarfi?“', trust: -11, mood: 'anxious', resp: '„Erfiður?! Af því ég vil ekki láta vaða yfir mig?“', fb: '⚠️ -11% Traust — Dómharka brýtur niður traust.' }
      ]
    },
    {
      id: 'ex_day3', unlockDay: 3, unlocksCoreProject: true,
      q: '„Hvað fær þig helst til að gleyma stað og stund — hvað kveikir á forvitninni?“',
      a: '„Þegar tæki bilar og enginn veit af hverju. Að taka það í sundur, mæla strauminn, finna rót vandans og laga það með eigin höndum — það slær ekkert því út.“',
      clue: '🔍 Athugasemd (Dagur 3): Sterkustu áhugasviðin eru skýr: verkleg handavinna með tækjum og rökleg bilanaleit.',
      mood: 'interested',
      replies: [
        { tier:'good', label: '„Það sést alveg á þér hvað augun lifna við þegar þú talar um þetta.“', trust: 3, mood: 'interested', resp: '„Já, þetta hefur alltaf verið mitt.“', fb: '✓ +3% Traust — Góð speglun.' },
        { tier:'wrong', label: '„Hefurðu einhvern tímann hugsað um að gerast sölumaður eða verkstjóri í staðinn?“', trust: -4, mood: 'gruff', resp: '„Nei guð, að selja fólki dót eða stjórna fundum er martröð fyrir mig.“', fb: '⚠️ -4% Traust — Passaði illa við áhugasvið hans.' },
        { tier:'best', label: '„Er það bæði þetta verklega í höndunum og röklega rannsóknarvinnan sem kveikir neistann — og hvernig getum við nýtt það í vikunni?“', trust: 7, mood: 'interested', resp: '„Já nákvæmlega! Bæði hausinn og hendurnar saman — greina vandann og laga hann.“', fb: '✓ +7% Traust — Frábær tenging á áhugamálum og endurhæfingu!' },
        { tier:'very_wrong', label: '„Þetta er fínt áhugamál en hér höfum við engan tíma í svona dund — bara almenna líkamsþjálfun.“', trust: -11, mood: 'gruff', resp: '„Þetta er ekki eitthvað „dund“, þetta er starfið mitt og hver ég er.“', fb: '⚠️ -11% Traust — Gerði lítið úr sjálfsmynd hans.' }
      ]
    },
    {
      id: 'ex_day4', unlockDay: 4,
      q: '„Hvernig líður þér þegar mikið gengur á eða álagið eykst snögglega?“',
      a: '„Ég fer ekki strax í kerfi eins og sumir — ég næ yfirleitt að anda rólega og halda haus. En ef streitan og verkirnir standa yfir í marga daga í röð þá fer ég að finna fyrir þungri vanlíðan.“',
      clue: '🧘 Athugasemd (Dagur 4): Hvorki kvíðasjúkur við minnsta áreiti né ónæmur fyrir streitu — eðlileg miðlungs næmni fyrir langvarandi álagi.',
      mood: 'thinking',
      replies: [
        { tier:'good', label: '„Það er gott að þú þekkir þessi merki sjálfur.“', trust: 3, mood: 'thinking', resp: '„Já, maður lærir það með tímanum.“', fb: '✓ +3% Traust — Stutt staðfesting.' },
        { tier:'wrong', label: '„Þú ert örugglega með mikla kvíðaröskun sem þarf algjöra kyrrð allan daginn.“', trust: -4, mood: 'gruff', resp: '„Ég er ekki kvíðasjúklingur, ég er bara þreyttur á verkjum.“', fb: '⚠️ -4% Traust — Ótímabær merkimiði.' },
        { tier:'best', label: '„Hvað hjálpar þér venjulega best að losa spennuna áður en langvarandi álag fer að taka yfir?“', trust: 6, mood: 'interested', resp: '„Ég er almennt rólegur, en eftir nokkra harða daga þarf ég bara góða teygju og markvissa hvíld í tæka tíð.“', fb: '✓ +6% Traust — Afar gagnleg klínísk könnun!' },
        { tier:'very_wrong', label: '„Ef þú ræður svona vel við skammtímaálag þá getum við bara sleppt hvíldinni og keyrt harðar.“', trust: -10, mood: 'anxious', resp: '„Hlustaðirðu ekkert á mig?! Langvarandi álag er einmitt það sem brýtur mig niður.“', fb: '⚠️ -10% Traust — Hunsaði skýr mörk skjólstæðings.' }
      ]
    },
    {
      id: 'ex_day5', unlockDay: 5,
      q: '„Hvað skiptir mestu máli til að þú haldir góðum takti þegar þú ert kominn aftur út í lífið?“',
      a: '„Skýr röð á verkfærum, fastir gátlistar og að ég fái að vinna í rólegu rými án stöðugs hávaða. Þegar umhverfið er skipulagt og rólegt get ég skilað toppvinnu.“',
      clue: '✅ Athugasemd (Dagur 5): Mjög há þörf fyrir skipulag/reglu og skýr þörf fyrir ró og einveru til að hlaða.',
      mood: 'interested',
      replies: [
        { tier:'good', label: '„Það hljómar eins og þú hafir mjög skýra sýn á hvað virkar fyrir þig.“', trust: 3, mood: 'interested', resp: '„Já, þetta skýrist alltaf betur.“', fb: '✓ +3% Traust — Hlý staðfesting.' },
        { tier:'wrong', label: '„Gleymdu gátlistunum bara um helgar og taktu því rólega.“', trust: -3, mood: 'thinking', resp: '„Mér líður einmitt betur um helgar þegar borðið er hreint og skipulagt.“', fb: '⚠️ -3% Traust — Vanmat þörfina fyrir reglu.' },
        { tier:'best', label: '„Hvernig getum við fest þetta skipulag og rólega vinnuumhverfi í sessi svo það haldist þegar þú ferð aftur á verkstæðið?“', trust: 7, mood: 'interested', resp: '„Skýr verkfæraröð, daglegur gátlisti og rólegt vinnusvæði fjarri mesta erlinum — þá næ ég mínum besta takti.“', fb: '✓ +7% Traust — Frábær framtíðarmiðuð spurning!' },
        { tier:'very_wrong', label: '„Þú venst hávaðanum og óreiðunni á verkstæðinu fljótt aftur ef þú hættir að væla yfir því.“', trust: -11, mood: 'gruff', resp: '„Væla?! Ég hef unnið í 10 ár og ég veit alveg hvað ég þarf til að gera góða vinnu.“', fb: '⚠️ -11% Traust — Óvirðing skapar vantraust.' }
      ]
    }
  ],
  getFollowUpScene: (S) => {
    const outcomeIntro = S.lastOutcome === 'relapse'
      ? `„Þú ýttir mér allt of langt í dag, ${S.playerName}! Öxlin logar og ég lá bara uppi í rúmi. Þú ert ekkert skárri en yfirmaðurinn á Færibandinu!“`
      : S.lastOutcome === 'zone_win'
      ? `„Vá ${S.playerName}… ég fann alveg fyrir áskoruninni í dag en ég SPRAKK EKKI! Í fyrsta skipti síðan ég datt fannst mér ég vera rafvirki aftur.“`
      : S.lastOutcome === 'safe_fail'
      ? `„Þetta var alveg þægilegt í dag, ${S.playerName}… en mér líður samt eins og ekkert hafi gerst. Klukkan hérna á Færibandinu tifar.“`
      : `„Þetta gekk bara vonum framar í dag, ${S.playerName}! Það munar öllu þegar maður finnur rétta taktinn.“`;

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
          { label: '„Að þiggja aðlögun er ekki veikleiki — það er verkfæri til að ná sjálfstæðinu aftur.“', trust: 8, vol: 5, mood: 'interested', resp: '„Verkfæri… já, ég skil það tungumál. Ókei, förum yfir næstu skref fyrir morgundaginn.“' },
          { label: '„Allir lenda í áföllum — við þurfum bara að halda áfram á fullu svo tíminn renni ekki út.“', trust: -10, vol: -4, mood: 'gruff', resp: '„Já já… höldum bara færibandinu gangandi.“' },
          { label: '„Það er sárt að geta ekki verið sami stoð og stytta og áður. Hverju vilt þú breyta fyrst heima?“', trust: 7, env: 5, mood: 'interested', resp: '„Þessi óreiða og þunga vinnan á borðinu. Eigum við að skoða hvað við getum lagað fyrir morgundaginn?“' }
        ]
      };
    }
    if (S.fuScene === 'day2_gylfi') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'📞 GYLFI (YFIRMAÐUR Á VERKSTÆÐI)', cls:'gylfi', gylfi:true, mood:'anxious', text: '„Blessaður Jónas! Heyrðu, það er allt á hvolfi hérna á verkstæðinu. Ertu ekki búinn að hvíla þig nóg? Þú verður bara að mæta og vinna þetta af þér!“' },
          { sp:'JÓNAS (Í SÍMANN)', cls:'', gylfi:true, mood:'anxious', text: '„Uhh… Gylfi, öxlin er enn stíf og iðjuþjálfinn segir að ég megi ekki lyfta þungu strax…“' },
          { sp:'📞 GYLFI (YFIRMAÐUR)', cls:'gylfi', gylfi:true, mood:'anxious', text: '„Ja, alvöru rafvirkjar láta ekki smá skrámur stoppa sig! Láttu mig vita áður en vikan er úti hvort þú ætlir að vera með okkur eða ekki.“' },
          { sp:'JÓNAS (LEGGUR Á, STARIR Á ÞIG)', cls:'', gylfi:false, mood:'anxious', text: `„Sástu þetta, ${S.playerName}?! Hann heldur ég sé bara latur. Kannski á ég bara að mæta á morgun og þrauka í gegnum verkina áður en ég missi vinnuna?“` }
        ],
        choices: [
          { label: '„Kannski er bara best að þú mætir í einn dag og sýnir viljann, annars verður hann bara erfiðari.“', trust: -10, vol: -4, addPressureCurse: true, mood: 'anxious', resp: '„Já… kannski hef ég ekkert val. Ég kvíði samt svakalega fyrir því.“' },
          { label: '„Að harka yfir sársaukamörk tefur batann. Æfum saman hvernig þú setur Gylfa skýr mörk á þínum forsendum.“', trust: 10, vol: 6, unlockTraits: true, mood: 'thinking', resp: '„Já… ef ég sprengi öxlina núna þá kemst ég aldrei aftur í rafmagnið. Ég svara honum rólega þegar ég er tilbúinn.“' },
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
          { label: '„Nákvæmlega! Þegar umhverfið vinnur með þér spararðu orku fyrir það sem skiptir þig máli.“', trust: 8, env: 6, unlockTraits: true, mood: 'interested', resp: '„Þetta meikar fáránlega mikið sens. Skoðum hvernig við aðlögum morgundaginn enn betur!“' },
          { label: '„Þú hefðir líka átt að henda öllu gamla draslinu í leiðinni svo borðið sé alveg tómt.“', trust: -3, mood: 'thinking', resp: '„Henda verkfærunum mínum?! Nei takk, ég vil ráða því sjálfur hvað fer og hvað verður.“' },
          { label: '„Frábært framtak hjá þér — eigum við líka að festa kvöldhvíldina svo venjan haldist alla vikuna?“', trust: 7, pat: 6, unlockTraits: true, mood: 'interested', resp: '„Rétt hjá þér. Ég set símann frá mér fyrr í kvöld.“' }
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
          { label: '„Þetta er ástæðan fyrir því að við byrjuðum á útvarpinu en ekki bara teygjum — þetta skiptir þig raunverulegu máli.“', trust: 10, vol: 7, copm: 0.3, unlockTraits: true, mood: 'interested', resp: '„Takk fyrir að berjast fyrir þessu við yfirmanninn á Færibandinu. Skoðum næsta skref!“' },
          { label: '„Stórt augnablik — höldum áfram í stuttum lotum svo öxlin þoli lóðunina á morgun.“', trust: 8, mot: 5, unlockTraits: true, mood: 'interested', resp: '„Sammála. Ég ætla ekki að klúðra þessu með flumbrugangi núna.“' },
          { label: '„Gaman að heyra, en gleymum ekki að miðvikuúttektin snýst líka um MOHO-tölurnar.“', trust: -8, mood: 'gruff', resp: '„Já einmitt… tölurnar. Stundum finnst mér þessi stofa bara hugsa um Excel-skjöl.“' }
        ]
      };
    }
    if (S.fuScene === 'day5_call_back') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: '„Heyrðu… ég ákvað að hringja sjálfur í Gylfa áðan áður en hann næði að stressa mig aftur. Má ég segja þér hvað hann sagði?“' },
          { sp:'📞 GYLFI (Í ENDURLITI)', cls:'gylfi', gylfi:true, mood:'thinking', text: '„Hvað segirðu Jónas — viltu byrja 50% í teikningum og léttri borðvinnu næstu viku, engar stigaferðir í mánuð? Hljómar betur en að missa þig alveg. Sjáumst á mánudaginn, félagi.“' },
          { sp:'JÓNAS (BROSIR)', cls:'', gylfi:false, mood:'interested', text: `„Ég titraði smá í röddinni, ${S.playerName}, en ég stóð með sjálfum mér! Og hann virti það!“` }
        ],
        choices: [
          { label: '„Þú hefðir nú átt að ræða þetta við mig fyrst áður en þú hringdir í hann.“', trust: -7, mood: 'gruff', resp: '„Ég er fullorðinn maður — ég hélt markmiðið væri að ég yrði sjálfstæður?“' },
          { label: '„Þú tókst stjórnina sjálfur — það er mesti sigurinn í allri endurhæfingunni!“', trust: 10, vol: 7, copm: 0.3, unlockTraits: true, mood: 'interested', resp: '„Nú er bara að klára síðustu tvo dagana af krafti!“' },
          { label: '„Geggjað — nú skulum við líka æfa hvernig þú heldur þessum mörkum þegar þú mætir á verkstæðið.“', trust: 9, pat: 6, unlockTraits: true, mood: 'interested', resp: '„Rétt — ég læt hann ekki plata mig upp í stiga fyrsta daginn!“' },
          { label: '„Fínt, þá ættirðu kannski að geta farið í 100% starf eftir tvær vikur!“', trust: -4, mood: 'anxious', resp: '„Rólegur… byrjum bara á 50% og sjáum hvernig öxlin þolir það.“' }
        ]
      };
    }
    if (S.fuScene === 'day6_prep') {
      return {
        lines: [
          { sp:'JÓNAS (34)', cls:'', mood: S.lastOutcome==='relapse'?'anxious':'interested', text: outcomeIntro },
          { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Á morgun er Dagur 7 — síðasti dagurinn minn hér á Færibandinu, ${S.playerName}. Ég trúi varla hversu langt við erum komin síðan á mánudaginn.“` },
          { sp:'JÓNAS (34)', cls:'', mood:'thinking', text: '„Í kvöld ætla ég að klára síðasta lóðpunktinn á útvarpinu. Ef þú mættir velja eitt atriði til að fínstilla fyrir lokadaginn á morgun — hvað myndirðu leggja til?“' }
        ],
        choices: [
          { label: '„Látum þig meta hvað skiptir mestu (OSA) — stillum upp áætlun fyrir lokadaginn á þínum forsendum!“', trust: 10, vol: 6, unlockTraits: true, mood: 'interested', resp: '„Takk fyrir allt þessa viku. Sjáumst á lokadeginum á morgun!“' },
          { label: '„Verndum bara góðu rútínuna þína í kvöld svo þú mætir úthvíldur á lokadaginn.“', trust: 8, pat: 5, unlockTraits: true, mood: 'interested', resp: '„Gott ráð — ég lóða stutt og hvíli svo öxlina.“' },
          { label: '„Passaðu bara að ná útskriftarviðmiðunum á morgun svo yfirmaðurinn minn verði sáttur.“', trust: -7, mood: 'gruff', resp: '„Jæja… ég ætla samt fyrst og fremst að gera þetta fyrir sjálfan mig.“' },
          { label: '„Ég skal bara ákveða breytinguna fyrir þig svo þú þurfir ekki að hugsa um það.“', trust: -4, mood: 'thinking', resp: '„Nei, ég vil helst taka þátt í ákvörðuninni — ég þarf jú að lifa með þessu eftir morgundaginn.“' }
        ]
      };
    }
    return {
      isGraduation: true,
      lines: [
        { sp:'JÓNAS (34 • MEÐ GAMLA ÚTVARPIÐ)', cls:'', mood:'interested', text: `„Heyrðu ${S.playerName}… ég kom með eitt með mér á skrifstofuna til þín í dag.“` },
        { sp:'📻 GAMLA ÚTVARPIÐ Á BORÐINU', cls:'', mood:'interested', text: '(Jónas setur gamla viðarútvarpið frá afa sínum á borðið og snýr kopartakkanum. Suðið hverfur og hlý, skýr tónlist fyllir litlu iðjuþjálfastofuna.)' },
        { sp:'JÓNAS (34)', cls:'', mood:'interested', text: `„Þegar ég labbaði hingað inn á Færibandið fyrir viku hélt ég að lífið mitt sem rafvirki væri búið. Þú sást manneskjuna, ekki bara öxlina. Takk fyrir mig, ${S.playerName}.“` }
      ],
      choices: [
        { label: '🎓 „Til hamingju með útskriftina, Jónas — þú byggðir þetta upp sjálfur!“ ▶', finishGrad: true, gold: true }
      ]
    };
  }
};
