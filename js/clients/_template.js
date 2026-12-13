// ============================================================================
// SNIÐMÁT FYRIR NÝJAN SKJÓLSTÆÐING (_template.js)
// ============================================================================
// NOTKUN (þú eða gervigreind):
//   1. Afritaðu þessa skrá í t.d. js/clients/sara.js
//   2. Breyttu CLIENT_NAFN í t.d. CLIENT_SARA og fylltu út alla reiti hér að neðan.
//   3. Bættu við script-tögi fyrir js/clients/sara.js í index.html (fyrir ofan registry.js).
//   4. Bættu CLIENT_SARA í CLIENTS-listann í js/clients/registry.js.
//
// GILDAR TEIKNINGAR FYRIR `art` (úr js/art/card_icons.js):
//   radio, tidy, coffee, stretch, walk, rest, blueprint, pacing, checklist,
//   swim, code, paint, wood, garden, group, breath, music, book, event, cook,
//   heart, shield, curse
//
// GILD MOHO-SVIÐ FYRIR `domain`:
//   'vol' (Vilji), 'pat' (Vanamynstur), 'mot' (Framkvæmdageta), 'env' (Umhverfi)
// ============================================================================

const CLIENT_NAFN = {
  id: 'nafn_id',                        // Stutt auðkenni (lágstafir, engir íslenskir stafir)
  name: 'Nafn',                         // Nefnifall (t.d. 'Sara')
  inflections: {                        // Íslenskar beygingar notaðar í viðmóti
    nom: 'Nafn',                        // Hér er ... (Sara)
    acc: 'Nafn',                        // Ræða við ... (Söru)
    dat: 'Nafni',                       // Svara ... (Söru)
    gen: 'Nafns'                        // Stokk ... (Söru)
  },
  age: 30,
  job: 'Starfsheiti',
  maxDays: 7,                           // Normið er 7 dagar (má breyta per skjólstæðing)
  maxRelapses: 3,                       // 3. bakslag ræsir krísusamtalið (crisisTalk)
  copmInit: 2.5,                        // Upphafsmeðaltal ef ekkert markmið er enn valið

  // Valfrjálst: 64×64 pixlateikning. Ef sleppt (null) notar leikurinn einfalda varamynd.
  // mood getur verið: 'tired', 'gruff', 'anxious', 'thinking', 'interested'
  drawPortrait: null,                   // (cv, mood, blink) => { ... }
  drawSecondaryPortrait: null,          // Valfrjáls aukapersóna í samtölum (t.d. maki/yfirmaður)

  // Valfrjálst: Stærri pixel-art viðtalssena & herbergisval (ef sleppt birtist 64×64 myndin snyrtilega í ramma)
  visuals: {
    vnRoom: 'clinic',                   // Herbergi í viðtölum: 'clinic' | 'sunset' | 'ot_office' | 'doorway'
    copmRoom: 'sunset',                 // Herbergi í COPM endurmati
    officeRoom: 'ot_office',            // Bakgrunnur í skrifstofu iðjuþjálfans
    drawVnCharacter: null,              // (ctx, W, H, mood, viewMode, blink) => { ... }
    drawWorkshopChar: null              // (ctx, W, H, benchY, mood, viewMode, blink) => { ... }
  },

  // Hvaða sena úr getFollowUpScene(S) keyrir eftir hvern dag:
  followUpDayMap: {
    1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5', 6: 'day6', 7: 'day7_grad'
  },
  phoneDays: [],                        // Dagar sem byrja með símhringingarhljóði (t.d. [2, 5])

  openingGreeting: (playerName) =>
    `„Sæll ${playerName}… [fyrsta setning skjólstæðings þegar tilvísun er samþykkt].“`,
  crisisSavedLine: (playerName) =>
    `„…Allt í lagi ${playerName}. Ég gef þessu einn allra síðasta séns.“`,
  dropoutQuote: (playerName) =>
    `„Heyrðu ${playerName}… ég held þetta sé bara búið hjá mér.“`,

  // --------------------------------------------------------------------------
  // 1. FALIÐ KJARNAVERKEFNI (Core Project — Brian Little, gullspjald)
  // Opnast ef spilarinn velur 'best' svar í spurningu merktri unlocksCoreProject: true
  // --------------------------------------------------------------------------
  coreProject: {
    cardId: 'nafn_core_project',        // Verður að vera til í coreCards hér neðar (með isCoreProject: true)
    title: 'Heiti kjarnaverkefnis',
    maxSteps: 3,
    unlockIntro: 'Stuttur texti sem birtist þegar gullspjaldið opnast.',
    steps: [
      { name:'★ Skref 1', cost:1, base:22, load:24, shortStat:'★22 • 1/3', desc:'Skref 1/3 í Flæði.', bubble:'„...“' },
      { name:'★ Skref 2', cost:2, base:30, load:28, shortStat:'★30 • 2/3', desc:'Skref 2/3 í Flæði.', bubble:'„...“' },
      { name:'★ Skref 3', cost:2, base:38, load:30, shortStat:'★38 • 3/3!', desc:'Skref 3/3 í Flæði!', bubble:'„...“' },
      { name:'★ Lokið!',  cost:1, base:34, load:14, shortStat:'★34 • ✨ LOKIÐ', desc:'Bónussaga kláruð!', bubble:'„...“' }
    ],
    completeTitle: '✨ KJARNAVERKEFNI LOKIÐ!',
    completeStory: 'Stutt bónussaga sem birtist þegar öll 3 skrefin klárast.'
  },

  // --------------------------------------------------------------------------
  // 2. COPM MARKMIÐSSPIL (8 tillögur — spilarinn velur 2–3, skjólstæðingur velur 1)
  // fit: 'great' (+Traust), 'ok' (hlutlaust), 'bad' (-Traust)
  // area: 'Sjálfsumönnun' | 'Framleiðni' | 'Tómstundir'
  // --------------------------------------------------------------------------
  copmPool: [
    {
      id: 'cg_1', area: 'Framleiðni', art: 'checklist', domain: 'pat', tag: 'C/R', fit: 'great', initP: 2, initS: 2,
      title: 'Dæmi um gott COPM markmið',
      reactPick: '„Já! Þetta skiptir mig raunverulega máli.“',
      stages: [
        { name:'Markmið I',   cost:1, base:18, load:16, shortStat:'★18', desc:'Stig I.' },
        { name:'Markmið II',  cost:1, base:24, load:12, draw:1, shortStat:'★24 • +1 spil', desc:'Stig II.' },
        { name:'Markmið III', cost:1, base:30, load:8,  draw:2, setsPrep:true, shortStat:'★30 • +2 & ×1.5', desc:'Stig III.' }
      ]
    }
    // Bættu við 7 tillögum í viðbót (alls 8: t.d. 3 'great', 3 'ok', 2 'bad' með reactReject)
  ],

  // --------------------------------------------------------------------------
  // 3. KLÍNÍSKUR PRÓFÍLL (MOHO upphafsstaða, satt OCEAN og RIASEC)
  // Skert < 32 | Hindrað: 32–47 | Stöðugt: 48–64 | Eflandi >= 65
  // --------------------------------------------------------------------------
  mohostInit: { vol: 38, pat: 34, mot: 45, env: 30 },
  trueOcean: { O: 'Mið', C: 'Hátt', E: 'Lágt', A: 'Mið', N: 'Mið' }, // Gildi: 'Lágt' | 'Mið' | 'Hátt'
  trueRiasec: ['R', 'I'],               // Veldu nákvæmlega 2 bókstafi úr ['R','I','A','S','E','C']

  // --------------------------------------------------------------------------
  // 4. BJARGRÁÐ & BAKSLAGS-ATBURÐIR (opnast við bakslag eða hátt traust ≥75%)
  // --------------------------------------------------------------------------
  copingTools: [
    { id: 'cope_1', icon: '🌬️', name: 'Öndunarpása', cool: 22, trust: 0, desc: '-22% álag (0⚡, 1× á dag).' }
  ],
  relapseScenarios: [
    {
      emotionTag: 'BUGUÐ / PIRRAÐUR',
      mood: 'anxious',
      monologue: '„Hér segir skjólstæðingurinn frá veikleika sínum eftir bakslag.“',
      options: [
        { tier: 'worst', label: 'Of harkaleg eða rangt rammað tillaga.', react: '„Nei, þetta hjálpar mér ekki.“' },
        { tier: 'good',  toolId: 'cope_1', label: 'Góð tillaga (opnar bjargráð).', react: '„Ókei, prófum það.“' },
        { tier: 'best',  toolId: 'cope_1', cardId: 'nafn_cope_card', label: 'Besta tillagan (opnar bjargráð + spil!).', react: '„Já! Þetta meikar algjörlega sense.“' }
      ]
    }
  ],
  mismatchComplaints: {
    O: '„Þetta hentar mér ekki...“',
    C: '„Þetta vinnulag fer í taugarnar á mér...“',
    E: '„Of mikið / of lítið af fólki fyrir mig...“',
    A: '„Þetta er ekki minn stíll...“',
    N: '„Þetta skapar óþarfa stress...“',
    riasec: '„Þetta vekur engan áhuga hjá mér.“'
  },

  // --------------------------------------------------------------------------
  // 5. 3. BAKSLAG: KRÍSUSAMTAL (3 skref, engar vísbendingar — 1 rétt af 3 í hverju)
  // --------------------------------------------------------------------------
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„Ég er hætt(ur). Ég sé engan tilgang í þessu lengur.“',
      opts: [
        { ok: false, label: 'Rangt svar 1 (of almennt / klisja).' },
        { ok: false, label: 'Rangt svar 2 (fer gegn persónuleika skjólstæðings).' },
        { ok: true,  label: 'Rétt svar sem sýnir djúpan skilning á skjólstæðingnum.' }
      ]
    }
    // Bættu við skrefi 2 og 3
  ],

  // --------------------------------------------------------------------------
  // 6. LÆKNATILVÍSUN (birtist á tölvuskjá áður en 1. viðtal hefst)
  // --------------------------------------------------------------------------
  referral: {
    from: 'Dr. ... (Heilsugæsla)',
    icd: 'ICD-10: ...',
    urgency: 'Forgangur: Venjulegur',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: 'Læknabréf á fagtungumáli...'
  },

  // --------------------------------------------------------------------------
  // 7. EINSTAKLINGSBUNDIN SPIL (kjarnaverkefni + bjargráðaspil + sértæk spil)
  // --------------------------------------------------------------------------
  coreCards: {
    nafn_core_project: {
      id: 'nafn_core_project', isCoreProject: true, art: 'heart', name: '★ Kjarnaverkefni',
      type: 'core', cost: 1, base: 22, load: 24, tag: 'R/I', shortStat: '★22 • 1/3',
      desc: 'Gullspjald kjarnaverkefnis.', domain: 'vol', solo: true,
      group: 'core', clientId: 'nafn_id', catKey: 'CORE', catVal: 'Nafn',
      metaWhy: 'Falið kjarnaverkefni skjólstæðings.'
    },
    nafn_cope_card: {
      id: 'nafn_cope_card', art: 'breath', name: 'Bjargráðaspil',
      type: 'core', cost: 0, base: 8, load: -20, tag: 'C', shortStat: '0⚡ • -20% álag',
      desc: '0⚡ einstaklingsbundið bjargráðaspil.', domain: 'pat', solo: true, copingCard: true,
      group: 'core', clientId: 'nafn_id', catKey: 'CORE', catVal: 'Nafn',
      metaWhy: 'Opnast við besta svar í bakslags-samtali eða við hátt traust.'
    }
  },

  // --------------------------------------------------------------------------
  // 8. DAGSÓGNIR (1–3 ógnir á dag fyrir daga 1–7)
  // type: 'clutter' | 'pain' | 'none'
  // --------------------------------------------------------------------------
  threats: {
    1: [
      { icon:'📦', name:'Dæmi um ógn', desc:'Í lok lotu: +20% álag nema þú spilir ákveðinni tegund spils!', type:'clutter' },
      { icon:'⚡', name:'Álagstoppur', desc:'Í lok lotu: +20% álag nema þú spilir kælispili!', type:'pain' },
      { icon:'🏁', name:'Lokalota', desc:'Engin aukaógn — lokaðu deginum í Flæði!', type:'none' }
    ]
    // Dagar 2..7
  },

  // Skilaboð yfirmanns á hverjum degi (fyrir banner efst)
  memos: {
    1: (p) => `Velkomin(n) á Færibandið, ${p}! Þú færð 7 daga með nýjum skjólstæðingi.`,
    2: () => 'Dagur 2 — fylgstu með álaginu!',
    3: () => 'Dagur 3 — COPM endurmat í lok dags.',
    4: () => 'Dagur 4 — hálfnað með vikuna.',
    5: () => 'Dagur 5 — annað COPM endurmat.',
    6: () => 'Dagur 6 — síðasti undirbúningur fyrir lokadag.',
    7: () => 'Dagur 7 — LOKADAGUR!'
  },

  // --------------------------------------------------------------------------
  // 9. FYRSTA VIÐTAL (4–5 spurningar, hver með 4 svörum: very_wrong, wrong, ok, best)
  // --------------------------------------------------------------------------
  interviewQs: [
    {
      id: 'q1', q: 'Spurning í 1. viðtali?', mood: 'thinking',
      unlocksCoreProject: true,         // Valfrjálst: 'best' svar opnar kjarnaverkefnið!
      a: '„Svar skjólstæðingsins við spurningunni.“',
      clue: '📝 Vísbending sem birtist í athugasemdum ef spilarinn velur besta svarið.',
      replies: [
        { tier: 'very_wrong', label: '„Mjög rangt svar (lækkar traust mikið + bætir við Vantrausti).“', react: '„Hvað meinarðu eiginlega?!“' },
        { tier: 'wrong',      label: '„Rangt svar (lækkar traust lítið).“', react: '„Nei, þú ert ekki alveg að skilja mig.“' },
        { tier: 'ok',         label: '„Ágætt svar (hækkar traust lítið, engin vísbending).“', react: '„Já, svona nokkurn veginn.“' },
        { tier: 'best',       label: '„Besta, opna spurningin (hækkar traust mikið + gefur vísbendingu!).“', react: '„Já! Loksins einhver sem spyr almennilega.“' }
      ]
    }
  ],

  // Aukaspurningar sem opnast í seinni viðtölum á ákveðnum dögum
  extraClueQs: [
    {
      id: 'xq1', unlockDay: 2, q: 'Framhaldsspurning á Degi 2?', mood: 'thinking',
      a: '„Svar skjólstæðings.“',
      clue: '📝 Aukavísbending fyrir OCEAN/RIASEC.',
      replies: [
        { tier: 'very_wrong', label: '„Mjög rangt.“', react: '„...“' },
        { tier: 'wrong',      label: '„Rangt.“', react: '„...“' },
        { tier: 'ok',         label: '„Ágætt.“', react: '„...“' },
        { tier: 'best',       label: '„Best!“', react: '„...“' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 10. SÖGUSENUR MILLI DAGA (eftir spilaborð á hverjum degi)
  // --------------------------------------------------------------------------
  getFollowUpScene(S) {
    // S.fuScene kemur úr followUpDayMap[S.day]; S.lastOutcome er 'zone_win' | 'win' | 'safe_fail' | 'relapse'
    if (S.fuScene === 'day7_grad') {
      return {
        isGraduation: true,
        lines: [
          { sp: `${this.name.toUpperCase()} (${this.age})`, cls: '', mood: 'interested', text: `„Takk fyrir alla hjálpina, ${S.playerName}!“` }
        ],
        choices: [
          { label: `🎓 „Til hamingju með útskriftina, ${this.name}!“ ▶`, finishGrad: true, gold: true }
        ]
      };
    }
    return {
      lines: [
        { sp: `${this.name.toUpperCase()} (${this.age})`, cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: '„Við tölum betur saman eftir daginn í dag.“' }
      ],
      choices: [
        { label: '„Segðu mér hvernig dagurinn gekk.“', trust: 4, vol: 4, mood: 'interested', resp: '„Takk fyrir að spyrja.“' }
      ]
    };
  }
};
