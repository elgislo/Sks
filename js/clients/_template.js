// ============================================================================
// SNIÐMÁT FYRIR NÝJAN SKJÓLSTÆÐING (_template.js)
// ============================================================================
// NOTKUN (þú eða gervigreind):
//   1. Afritaðu þessa skrá í t.d. js/clients/sara/data.js
//      og settu teikniföllin í js/clients/sara/art.js. Texti eflingartímans fer í
//      js/clients/sara/enablement.js (snið í kafla 11 neðst í þessari skrá).
//   2. Breyttu CLIENT_NAFN í t.d. CLIENT_SARA og fylltu út alla reiti hér að neðan.
//   3. Bættu við þremur script-tögum í index.html fyrir ofan registry.js, í þessari röð:
//      sara/art.js, sara/data.js, sara/enablement.js (með ?v=).
//   4. Bættu CLIENT_SARA í CLIENTS-listann í js/clients/registry.js.
//   5. Settu hana á dagatalið: { id: 'sara', dagur: 4 } í VIKA_KOMA í js/engine/vikan.js
//      (dagur = dagurinn sem hún kemur fyrst). Án þess birtist hún aðeins í gegnum SVINDL.
//   6. Bættu CLIENT_SARA í listann með CLIENT_JONAS í js/engine/kyn.js svo {karl|kona|kvár} virki.
//
// TEXTI: allt á íslensku. Orð sem beygist eftir kyni ÞESS SEM SPILAR er skrifað {karl|kona|kvár},
// t.d. {Sæll|Sæl|Sælt}; aldrei „Sæl(l)“. Skjólstæðingarnir skiptast á dögum, svo dagurinn á eftir er
// ekki „á morgun“ heldur „næst“. Bráðabirgðatexti er merktur eins og í `stigi` hér neðar.
//
// GILDAR TEIKNINGAR FYRIR `art` (úr js/art/card_icons.js):
//   radio, tidy, coffee, stretch, walk, rest, blueprint, pacing, checklist, tools,
//   swim, code, paint, wood, garden, group, breath, music, book, event, cook, meal,
//   heart, shield, first_step, choice, ergo, lifting, headphones, quiet_corner,
//   camera, workflow
//
// GILD MOHOST-SVIÐ FYRIR `domain` (6 svið):
//   'vol' (Hvatning), 'pat' (Iðjumynstur), 'comm' (Samskiptafærni),
//   'proc' (Úrvinnslufærni), 'mot' (Hreyfifærni), 'env' (Umhverfi)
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
  drawEfFigure: null,                   // valfrjálst: (ctx, cx, baseY, mood, blink) => true; stór mynd við borð nýja eflingartímans (annars 64×64 andlitsmyndin ×2)
  drawSecondaryPortrait: null,          // Valfrjáls aukapersóna í samtölum (t.d. maki/yfirmaður)

  // Valfrjálst: Stærri pixel-art viðtalssena & herbergisval (ef sleppt birtist 64×64 myndin snyrtilega í ramma)
  visuals: {
    vnRoom: 'clinic',                   // Herbergi í viðtölum: 'clinic' | 'sunset' | 'ot_office' | 'doorway'
    copmRoom: 'sunset',                 // Herbergi í COPM endurmati
    officeRoom: 'ot_office',            // Bakgrunnur í skrifstofu iðjuþjálfans
    drawVnCharacter: null,              // (ctx, W, H, mood, viewMode, blink) => { ... }
    tal: null,                          // Talblöðrur í viðtali: { hvirfill, munnur, haka, kinn, bord } (sjá talblodrur.js). null = gamla útlitið
    drawWorkshopChar: null              // (ctx, W, H, benchY, mood, viewMode, blink) => { ... }
  },

  // Hvaða sena úr getFollowUpScene(S) keyrir eftir hvern dag:
  followUpDayMap: {
    1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5', 6: 'day6', 7: 'day7_grad'
  },
  // getFollowUpDayMap: (S) => ({ ... }), // Valfrjálst: kemur í stað followUpDayMap ef röðin fer eftir stöðunni (t.d. S.coreProjectUnlocked)
  phoneDays: [],                        // Dagar sem byrja með símhringingarhljóði (t.d. [2, 5])
  // getPhoneDays: (S) => [2, 5],       // Valfrjálst: kemur í stað phoneDays
  // resolveDailyChallenge: (dayNum, S, list) => null, // Valfrjálst: önnur áskorun en dagurinn segir til um (null = venjuleg röð)

  openingGreeting: (playerName) =>
    `„{Sæll|Sæl|Sælt} ${playerName}… [fyrsta setning skjólstæðings þegar tilvísun er samþykkt].“`,
  crisisSavedLine: (playerName) =>
    `„…Allt í lagi ${playerName}. Ég gef þessu einn allra síðasta séns.“`,
  dropoutQuote: (playerName) =>
    `„Heyrðu ${playerName}… ég held þetta sé bara búið hjá mér.“`,
  // Valfrjálst: línur á lokaskjánum. res = 'graduated' | 'opinn' | 'dropout'
  // epilogue: (S) => '...',
  // endBossMemo: (S, res) => '📩 YFIRMAÐUR: „...“',

  // --------------------------------------------------------------------------
  // 1. FALIÐ KJARNAVERKEFNI (Core Project — Brian Little, gullspjald)
  // Opnast ef spilarinn velur 'best' svar í spurningu merktri unlocksCoreProject: true
  // ATH: base, load, draw, comboBonus og shortStat (hér, í markmiðum og í coreCards) eru tölur GAMLA
  // borðsins (á rofa í SVINDL). Dagbókin notar tala og XP úr js/data/table_v4_tolur.js og `bord4` neðar.
  // --------------------------------------------------------------------------
  coreProject: {
    cardId: 'nafn_core_project',        // Verður að vera til í coreCards hér neðar (með isCoreProject: true)
    title: 'Heiti kjarnaverkefnis',
    maxSteps: 3,
    unlockIntro: 'Stuttur texti sem birtist þegar gullspjaldið opnast.',
    steps: [
      { name:'★ Skref 1', cost:2, base:26, load:40, roleHint:'work', shortStat:'★26 • 1/3', desc:'Skref 1/3 (+40% álag í upphafi — krefst fórnar til að byggja upp trompspil!).', bubble:'„...“' },
      { name:'★ Skref 2', cost:2, base:36, load:36, roleHint:'work', shortStat:'★36 • 2/3', desc:'Skref 2/3 í Flæði.', bubble:'„...“' },
      { name:'★ Skref 3', cost:2, base:46, load:32, roleHint:'work', shortStat:'★46 • 3/3!', desc:'Skref 3/3 í Flæði!', bubble:'„...“' },
      { name:'★ Lokið (Tromp!)', cost:1, base:52, load:8, draw:1, comboBonus:0.3, roleHint:'work', shortStat:'★52 • TROMP!', desc:'Bónussaga kláruð — öflugasta trompspil stokksins!', bubble:'„...“' }
    ],
    completeTitle: '✨ KJARNAVERKEFNI LOKIÐ!',
    completeStory: 'Stutt bónussaga sem birtist þegar öll 3 skrefin klárast.'
  },

  // --------------------------------------------------------------------------
  // 2. COPM MARKMIÐSSPIL (hluti af CMOP-E: 5 persónulegar iðjur + 3 þrep á hvert markmið)
  // fit: 'great' | 'ok' • importance: 7–10 • area: 'Sjálfsumönnun' | 'Framleiðni' | 'Tómstundir'
  // --------------------------------------------------------------------------
  // Stiginn (js/engine/copm_stigi.js): COPM-markmiðasetningin sem smáleikur. Allt er valfrjálst;
  // án þessa er notað einfalt sjálfgildi (SJALFGEFID í copm_stigi.js).
  stigi: {
    stjorn: null,                      // null = aðeins skipulag | 'kassar' = ýta álagi burt | 'stopp' = hitnar, þarf að stoppa
    // brosir: true,                   // peðið brosir alltaf (felur líðan sína)
    tilraunir: [2, 3, 3],              // tilraunir í markmiði 1, 2 og 3
    sky: [[4], [3], [3, 5]],           // stöplar (1–6) með skýi í markmiði 1, 2 og 3
    // Kassi 1 (hvað COPM er) er almennur í copm_stigi.js; aðeins þessi setning er persónubundin (sleppt ef hana vantar):
    ekkiMarkmid: '[VANTAR TEXTA] Markmiðið er ekki **„líkamsþáttur“**, heldur iðjan sem hann/hún vill geta gert.',
    vill: {},                          // { <markmiðs-id>: 'Sinna …' } á eftir „<Nafn> vill:“ í kassa 2, annars „Markmið <nafns>: title“
    // Það sem er nýtt í markmiði 1: strengur, eða [['pudi' | 'sky', 'texti'], …] með myndum. Púðar og ský eru aðeins útskýrð hjá Jónasi.
    kynning: '[VANTAR TEXTA] Ein til tvær mjög stuttar setningar um sérkenni persónunnar í Stiganum.',
    // kassar: ['VINNAN', 'HEIMILIÐ'], // aðeins stjorn 'kassar': orð á kössunum (stutt)
    // Bjargráð í Stiganum í markmiði 2 og 3 (óopnuð sjást ekki): 'handrid' | 'kaffi' | 'vinur' | 'skilti' (skilti aðeins með 'kassar'/'stopp', þá þarf skiltiHint).
    // krefst = MOHOST-svið sem þarf að vera greint rétt (vol/pat/comm/proc/mot/env) eða 'felag' (félagsþörf).
    taeki: [{ id: 'handrid', krefst: 'mot' }, { id: 'kaffi', krefst: 'felag' }],
    hlutir: {},                        // { <markmiðs-id>: 'ljos' | 'stoll' | 'bekkur' }, annars mynd spilsins í ramma
    intro: {},                         // { <markmiðs-id>: '„Stutt setning“' }, annars fyrstu setningar clientIntro
    // mynd: <NAFN>_STIGI_SHEET,       // Image úr art.js: 11 rammar 32×32 í röð (kyrr, andvarp, ganga×4, hopp, lending, situr, sefur, glaður). Kemur í stað ped.
    // snid: 'hetta' | 'skyrta' | 'rond', hnutur: true, broddar: true
    ped: { har: '#5a4632', harL: '#7a6248', hud: '#e2c0a0', hudS: '#c49a78', bolur: '#48708a', bolurS: '#33536a', bux: '#34405c' },
    t: {
      fer: '„[VANTAR TEXTA] Leggur af stað“', threk: '„[VANTAR TEXTA] Þrekið búið“', hatt: '„[VANTAR TEXTA] Þrepið of hátt“',
      leid: '„[VANTAR TEXTA] Of flatt, leiðist“', vann: '„[VANTAR TEXTA] Komst á toppinn“', hluti: '„[VANTAR TEXTA] Komst hluta leiðar“'
      // 'kassar': nei (kassa ýtt burt), hvild (kassi lenti) • 'stopp': nei (stoppaði), hvild (ofhitnaði), snemma (ýtt of snemma)
    }
  },
  copmPool: [
    {
      id: 'cg_1', firstGoal: true, area: 'Framleiðni', art: 'checklist', domain: 'proc', tag: '📖 Greining', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Dæmi um persónulegt COPM markmið',
      clientIntro: '„Hér segir skjólstæðingurinn hvað skiptir mestu máli í daglegu lífi.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – stutt lýsing á varlegu þrepi',
          sub: 'Örugg byrjun: kemst hraðar upp í Stig III (endurmat).'   // sub sést ekki síðan Stiginn kom
        },
        balanced: {
          name: 'Passlegt skref – stutt lýsing á passlegu þrepi',
          sub: 'Jafnvægi í áskorun: aðeins meira XP.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – stutt lýsing á metnaðarfullu þrepi',
          sub: 'Krefjandi markmið: mest XP, en þarf að spila oftar til að þróast.'
        }
      },
      reactAccept: {
        gentle: '„Já, gott að byrja smátt — ég treysti mér alveg í þetta.“',
        balanced: '„Góð áætlun — þetta er á réttum hraða fyrir mig.“',
        ambitious: '„Ég treysti þér í þetta — látum slag standa!“'
      },
      stages: [
        { name:'Markmið I',   base:18, load:12, shortStat:'★18 • Stig I', desc:'COPM-markmið (Stig I): Fyrstu skrefin.', roleHint:'prep' },
        { name:'Markmið II',  base:24, load:8,  draw:1, shortStat:'★24 • +1 & blanda', desc:'COPM-markmið (Stig II): Dregur +1 spil og styrkir blöndu!', roleHint:'prep' },
        { name:'Markmið III', base:32, load:4,  draw:1, shortStat:'★32 • Stór blanda!', desc:'COPM-markmið (Stig III): Öflugur blöndubónus & lágt álag!', roleHint:'prep' }
      ]
    }
    // Bættu við fleiri persónulegum markmiðum (samtals ~5 sem dekka Sjálfsumönnun, Framleiðni og Tómstundir)
  ],

  // --------------------------------------------------------------------------
  // 3. KLÍNÍSKUR PRÓFÍLL (6 svið MOHOST [FAIR: R/I/A/F] + MOHO Áhugalisti [2 af 5] + MOHO prófíll)
  // R (Hamlar) < 32 | I (Hindrar) 32–47 | A (Leyfir) 48–64 | F (Auðveldar) >= 65
  // Áhugaflokkar: 'manual' | 'physical' | 'social' | 'adl' | 'cultural'
  // --------------------------------------------------------------------------
  mohostInit: { vol: 38, pat: 34, comm: 40, proc: 46, mot: 30, env: 30 },
  trueMohost: { vol: 'I', pat: 'I', comm: 'I', proc: 'I', mot: 'R', env: 'R' },
  trueInterests: ['manual', 'adl'],
  trueSocialPref: 'solo', // Félagslegt umhverfi: 'solo' | 'group'
  mohoProfile: {
    initCausation: 'low', // 'low' | 'steady' | 'strong'
    value: {
      code: 'GILDI: SJÁLFSTÆÐI',
      short: 'Sjálfstæði',
      full: 'Hvað skiptir skjólstæðinginn mestu máli í lífinu.',
      rule: 'Gildisspil: +5 & +1% Traust',   // gamla borðið; dagbókin sýnir sinn eigin texta (traitRegla í state.js)
      matchGroups: ['copm', 'core'],
      matchInterests: ['adl']
    },
    role: {
      code: 'HLUTVERK: FAGMAÐUR',
      short: 'Lykilhlutverk',
      full: 'Innra hlutverk skjólstæðingsins (Vanamynstur).',
      rule: 'Hlutverksspil: +5',
      matchDomains: ['proc'],
      matchInterests: ['manual']
    },
    envPhysical: 'Lýsing á efnislegu umhverfi (rými, áhöld, hindranir).',
    envSocial: 'Lýsing á félagslegu umhverfi (stuðningur, einvera/hópur, kröfur).'
  },
  starterCurses: ['curse_clutter', 'curse_clutter'],

  // --------------------------------------------------------------------------
  // 4. BJARGRÁÐ (með CMOP-E linsu: 'person' | 'env' | 'occ'), MÁLSVÖRN & BAKSLAG
  // --------------------------------------------------------------------------
  // 6 bjargráð, eitt með hvert `effect`; eitt er starter: true, hin opnast í morgunpóstum:
  //   'zeroLoad' (lotan getur ekki orðið Of þung) | 'doubleDmg' (lotan hefur fjórðungi meiri áhrif) | 'muteRule' (regla
  //   dagsins fellur niður) | 'cool' (eitt þreytumerki burt) | 'extraPlay' (stutt aukalota) | 'redraw' (ný spil á hendi)
  // desc á að lýsa sömu áhrifum og BJARGRAD í js/engine/table_v4.js. Hvaða daga þau bjóðast ræðst af bord4.bjargrad;
  // loadDelta og activeDays eru aðeins fyrir gamla borðið.
  copingTools: [
    { id: 'cope_1', icon: '🌬️', art: 'breath', name: 'Öndunarpása', cmopLens: 'person', starter: true, effect: 'cool', loadDelta: -22, activeDays: [1, 3, 4, 7], desc: '🧠 Manneskja • Tekur burt eitt þreytumerki. Sé ekkert komið ver það gegn því næsta.', quote: '„Þetta hjálpaði strax.“' }
  ],
  // 4-skrefa Morgunpóstar (dagar 2–6): 5 póstar, einn á dag (3 svör: wrong / closed / open!). Þeir berast að
  // morgni sama dags og tala um áskorun dagsins. forChallengeId ræður; forDays er varaleið ef röðin breytist.
  toolUnlockTalks: [
    {
      toolId: 'cope_2',
      forDays: [2],
      forChallengeId: 'c_d2',
      topic: 'Áskorun dagsins',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Í dag bíður mín erfið áskorun…“',
          opts: [
            { kind:'wrong', label:'Rangt svar (lækkar traust & endar samtal).', resp:'„Nei takk…“' },
            { kind:'closed', label:'Tæknilega rétt, gefur traust en lokað svar (endar samtal!).', resp:'„Takk, við sjáum til hvernig þetta fer.“' },
            { kind:'open', label:'Opið könnandi svar (heldur samtalinu áfram í skref 2/4!).', resp:'„Satt best að segja…“' }
          ]
        }
        // Bættu við skrefum 2, 3 og 4 (4. 'open' svarið stingur upp á bjargráðinu og opnar það varanlega!)
      ]
    }
  ],
  // Skjólstæðingurinn talar sjálfur fyrir sig; iðjuþjálfinn undirbýr hann (aefing í enablement.js, annars býðst hún ekki).
  // targetChallengeId = áskorunin sem mildast (15% minna líf og reglan aðeins í fyrstu tveimur lotunum)
  advocacyOpts: [
    { id:'adv_1', unlockDay:2, targetDay:5, targetChallengeId:'c_d5', icon:'📢', title:'Málsvörn í umhverfi', sub:'Lýsing á málsvörn...', consentAsk:'„Viltu undirbúa samtalið við ... með mér?“', acceptResp:'„Já, takk.“', rejectResp:'„Ekki enn.“', minTrust:50, trustGain:6, mohoBoost:{ comm:3, env:3 } }
  ],
  // Nýja spilaborðið (js/engine/table_v4.js): eigin spil [reitur, tala] og markmið (reitur). P = Undirbúa, G = Gera, H = Hvílast.
  // Talan er stuðningur á P og H en þyngd á G. Spil sem vantar hér fá sjálfgefna tölu úr js/data/table_v4_tolur.js.
  bord4: {
    lif: [50, 52, 68, 68, 70, 74, 74],             // líf áskorunar á degi 1–7
    bjargrad: {},                                  // í hvaða áskorunum hvert bjargráð á við, t.d. { cope_1: [1, 3, 4] }
    spil: {},                                      // t.d. { nafn_spil: ['G', 8], nafn_hvild: ['H', 5] }
    markmid: {},                                   // t.d. { markmid_1: 'G', markmid_2: 'H' }
    erfidur: { svid: 'mot', plus: 3 }              // reglan needPrep (dagur 4): Gera-spil í sviðinu eru þyngri; { lotur: 2, plus: 2 } = öll, fyrstu loturnar
    // tal: { passar: ['...'], naestum: ['...'], lett: ['...'], thungt: ['...'] }   // valfrjálst: línur eftir lotu
  },
  // 7 áskoranir. id verður að enda á _d1 … _d7 (bord4.bjargrad les númerið). ruleType: 'none' | 'needCalm' | 'noRush' |
  // 'smallHand' | 'needPrep' | 'halfCool' | 'strainUp' | 'escalate'. Dagbókin skrifar regluna sjálf (reglaTexti í
  // table_v4.js) og notar bord4.lif; hp, rule og tölur í sviga aftast í previewHint eru fyrir gamla borðið.
  dailyChallenges: [
    { id:'c_d1', day:1, name:'Fyrsti dagur', art:'tidy', hp:240, ruleType:'none', cmopLens:'occ', previewHint:'🛠️ Iðjuáskorun...', rule:'Engin mínus-regla.', intro:'„...“' }
  ],
  relapseScenarios: [
    {
      emotionTag: 'BUGUÐ / PIRRAÐUR',
      mood: 'anxious',
      monologue: '„Hér segir skjólstæðingurinn frá veikleika sínum eftir bakslag.“',
      options: [
        { tier: 'worst', label: 'Of harkaleg eða rangt rammað tillaga.', resp: '„Nei, þetta hjálpar mér ekki.“', trustDelta: -6 },
        { tier: 'good',  toolId: 'cope_1', label: 'Góð tillaga (opnar bjargráð).', resp: '„Ókei, prófum það.“', trustDelta: 3 },
        { tier: 'best',  toolId: 'cope_1', cardId: 'nafn_cope_card', label: 'Besta tillagan (opnar bjargráð + spil!).', resp: '„Já! Þetta meikar algjörlega sense.“', trustDelta: 5 }
      ]
    }
  ],
  mismatchComplaints: {
    mohostHigh: '„Úff… þetta er of þungt fyrir mig eins og staðan er núna!“',
    social: '„Félagslega umhverfið í þessu hentar mér ekki.“',
    interest: '„Þetta vekur engan áhuga hjá mér.“'
  },

  // --------------------------------------------------------------------------
  // 5. 3. BAKSLAG: KRÍSUSAMTAL (3 skref, engar vísbendingar — 1 rétt af 3 í hverju)
  // --------------------------------------------------------------------------
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„Ég er að hætta. Ég sé engan tilgang í þessu lengur.“',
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
  // 8. SKILABOÐ YFIRMANNS (borðinn efst): fall sem skilar lista með 7 línum, einni á dag
  // --------------------------------------------------------------------------
  memos: (name, S) => [
    `🏥 YFIRMAÐUR til ${name}: „{Velkominn|Velkomin|Velkomið} á Færibandið! Þú færð 7 daga með nýjum skjólstæðingi.“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 2 …“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3 …“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 4 …“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 5 …“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 …“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 7, lokadagur …“`
  ],

  // --------------------------------------------------------------------------
  // 9. FYRSTA VIÐTAL (3 spurningar = 2 MOHOST-svið á spurningu; 4 svör á spurningu:
  //    1 best [bæði MOHOST], 2 good [sitt hvort MOHOST], 1 very_wrong [ekkert + Efi])
  //    • Áhugamál og Félagslegt umhverfi koma fram sem context clues í svörunum
  //      og spilarinn velur þau ALLTAF sjálfur á matsblaðinu (í báðum erfiðleikastigum!).
  //    • `reveals` stýrir:
  //      { type: 'mohost', key: 'vol'|'pat'|'comm'|'proc'|'mot'|'env' }  (sjálfvirkt í Nýliða)
  //      { type: 'value' } | { type: 'role' }                            (MOHO-kort í báðum hömum)
  // --------------------------------------------------------------------------
  interviewQs: [
    {
      id: 'q1', q: 'Spurning í 1. viðtali?', mood: 'thinking',
      unlocksCoreProject: true,         // Valfrjálst: 'best' svar opnar kjarnaverkefnið!
      a: '„Svar skjólstæðingsins við spurningunni.“',
      clue: '📝 Vísbending sem birtist í athugasemdum ef spilarinn velur besta svarið.',
      replies: [
        { tier: 'very_wrong', label: '„Mjög rangt svar (lækkar traust mikið + bætir við Efa).“', trust: -11, mood: 'gruff', resp: '„Hvað meinarðu eiginlega?!“', fb: '⚠️ -11% Traust.' },
        { tier: 'good',       label: '„Gott svar A (nær fyrri hlutanum).“', trust: 2, mood: 'interested', resp: '„Já, það passar við þann hluta.“', fb: '✓ +2% Traust.', reveals: [{ type: 'mohost', key: 'pat' }] },
        { tier: 'good',       label: '„Gott svar B (nær seinni hlutanum).“', trust: 2, mood: 'interested', resp: '„Já, nákvæmlega þannig er umhverfið.“', fb: '✓ +2% Traust.', reveals: [{ type: 'mohost', key: 'env' }] },
        { tier: 'best',       label: '„Besta, opna spurningin (nær báðum hlutum + gefur vísbendingu!).“', trust: 4, mood: 'interested', resp: '„Já! Loksins einhver sem spyr almennilega.“', fb: '✓ +4% Traust.', reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }] }
      ]
    }
  ],

  // Markvissar eftirfylgnispurningar (birtast AÐEINS ef eitthvað á matsblaði er óstaðfest/rangt)
  // • `targets`: hvaða atriði spurningin hjálpar við ('vol','pat','comm','proc','mot','env','interests','social')
  // • `isCoreUnlockQ: true` + `unlockDay: 1..4` + `unlocksCoreProject: true` fyrir 3. spurningu (Kjarnaverkefni)
  extraClueQs: [
    {
      id: 'ex_ref_pat_env', targets: ['pat', 'env'],
      q: '„Hvað í taktinum eða umhverfinu reyndist erfiðast í dag?“', mood: 'thinking',
      a: '„Svar skjólstæðings um það sem var erfitt.“',
      clue: '📝 Eftirfylgni: Vísbending um Mynstur & Umhverfi.',
      replies: [
        { tier: 'very_wrong', label: '„Mjög rangt.“', trust: -10, mood: 'gruff', resp: '„...“', fb: '⚠️ -10% Traust.' },
        { tier: 'good',       label: '„Gott A.“', trust: 2, mood: 'thinking', resp: '„...“', fb: '✓ +2% Traust.', reveals: [{ type: 'mohost', key: 'pat' }] },
        { tier: 'good',       label: '„Gott B.“', trust: 2, mood: 'thinking', resp: '„...“', fb: '✓ +2% Traust.', reveals: [{ type: 'mohost', key: 'env' }] },
        { tier: 'best',       label: '„Best!“', trust: 5, mood: 'interested', resp: '„...“', fb: '✓ +5% Traust.', reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }] }
      ]
    },
    {
      id: 'ex_core_d2', unlockDay: 2, isCoreUnlockQ: true, unlocksCoreProject: true,
      q: '„Er eitthvað eitt persónulegt verkefni sem þig langar enn að klára?“', mood: 'thinking',
      a: '„Svar skjólstæðings um kjarnaverkefnið.“',
      clue: '✨ Kjarnaverkefni skjólstæðings.',
      replies: [
        { tier: 'very_wrong', label: '„Mjög rangt.“', trust: -11, mood: 'gruff', resp: '„...“', fb: '⚠️ -11% Traust.' },
        { tier: 'wrong',      label: '„Rangt.“', trust: -4, mood: 'gruff', resp: '„...“', fb: '⚠️ -4% Traust.' },
        { tier: 'good',       label: '„Gott.“', trust: 2, mood: 'thinking', resp: '„...“', fb: '✓ +2% Traust.' },
        { tier: 'best',       label: '„Best (opnar Kjarnaverkefni)!“', trust: 6, mood: 'interested', resp: '„...“', fb: '✓ +6% Traust.' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 10. SÖGUSENUR MILLI DAGA (eftir spilaborð á hverjum degi)
  // --------------------------------------------------------------------------
  // Opinn endir (dagur 7 búinn en útskriftarskilyrðin ekki): [það sem gekk, það sem er óvíst] fyrir hvert svið.
  // opinnEndirVal() í dialogue.js velur línurnar. Vanti opinnEndir fer leikurinn beint á lokaskjáinn.
  opinnEndirLinur: {
    vol:  ['Mig langar aftur að gera hluti.', 'ég veit ekki hvort ég trúi þessu alveg.'],
    pat:  ['Dagarnir eru komnir með takt.', 'ég veit ekki hvort rútínan heldur.'],
    comm: ['Ég bað um hjálp.', 'ég á enn eftir að segja hvernig þetta er.'],
    proc: ['Ég kann að skipta verkunum niður.', 'hausinn fer enn á flug.'],
    mot:  ['Ég finn hvenær líkaminn er búinn að fá nóg.', 'líkaminn er ekki orðinn góður.'],
    env:  ['Heimilið virkar betur fyrir mig.', 'ég veit ekki hvernig tekið verður á móti mér.']
  },
  opinnEndir(S) {
    const { gott, ovist } = opinnEndirVal(S);
    return {
      isGraduation: true,
      lines: [{ sp: `${this.name.toUpperCase()} (${this.age})`, cls: '', mood: 'thinking', text: `„${gott} En ${ovist}“` }],
      choices: [{ label: `„Þú þarft ekki að vita það í dag. Gangi þér vel, ${this.name}.“ ▶`, finishGrad: true, gold: true }]
    };
  },
  getFollowUpScene(S) {
    // S.fuScene kemur úr followUpDayMap[S.day]; S.lastOutcome er 'zone_win' | 'win' | 'engagement' | 'safe_fail' | 'relapse'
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

// ============================================================================
// 11. NÝI EFLINGARTÍMINN (sérstök skrá: js/clients/<nafn>/enablement.js)
// ============================================================================
// Hleðst á EFTIR data.js í index.html og bætir við CLIENT_NAFN.enablement.
// Fullt snið er í kafla 5 í mechanic_plan.md og reglur kvöldsins í kafla 1.3–1.8:
// fjögur vandamál, tími fyrir eitt, einn leikur á hverja leið.
// Þarf: fornofn, hlusta, undirskref, hugsanir, vogin, aefing (simtalid) og samningur (malsvorn er valfrjálst).
// GAMALT, slepptu því í nýrri persónu: mynstur, vidbrogd, samstarf, hindranir og aefing.setningar
// (geymt hjá þeim sem fyrir eru þar til tiltektin í skrefi 10).
//
// CLIENT_NAFN.enablement = {
//   fornofn: { nf: 'hann', thf: 'hann', thgf: 'honum', ef: 'hans' },   // {hann} {Hann} {hannThf} {honum} {hans} í almennum texta (hún/hana/henni/hennar)
//   mynstur: {
//     tegund: 'felur',                 // 'gripur' (grípur fram í) | 'felur' (felur aftur) | 'vikur' (víkur fyrir öðrum)
//     heiti: 'Stoltið',                // heiti mynstursins (sést yfir viðbragðshnappnum)
//     hnappur: 'Bíddu, segðu mér meira', // texti á snögga viðbragðshnappnum
//     gerist: ['„…“'],                 // þegar mynstrið gerist
//     stoppad: ['„…“']                 // þegar spilarinn stoppar það
//   },
//   // Spyrja á valskjánum: hann bendir á vandamálið sem situr mest í honum
//   hlusta: { adapt: '„…“', coach: '„…“', collab: '„…“', advocate: '„…“' },
//   // Samstarf (Skiptimarkaðurinn): lykill = COPM-markmið (id) eða spil. heilagt: true merkir
//   // óskina sem hann gefur ekki eftir (annars er fyrsta COPM-óskin heilög). {osk} = heiti óskarinnar.
//   samstarf: { '<goal id>': { heilagt: true, heilagtLina: '„…“', raunveruleg: '„…“' } },
//   vidbrogd: { fullyrdaRett: ['„…“'], fullyrdaRangt: ['„…“'], leggjaTil: ['„…“'] },
//   samningur: { virtur: '„…“', brotinn: '„…“' },   // lok næsta dags þegar samkomulagsmiðinn (Samstarf, 3 stig) var á borðinu
//   // Aðlaga (1.5): verkið brotið í skref (lykill = spil eða COPM-markmið). Önnur spil nota
//   // almenn skref eftir hlutverki (EF_TEXT.undirskref). Alltaf 4 skref á borðinu (3 spurningar).
//   // Nákvæmlega eitt skref er `sart: true` (það sem tók á). Aldrei falið svar: `svar` á sára
//   // skrefinu segir AF HVERJU það tók á, svo hægt sé að álykta réttu linsuna.
//   undirskref: { '<card id>': [{
//     texti: '…',                       // heiti skrefsins (á spilinu)
//     linsa: 'env' | 'occ' | 'person',  // rétta leiðin: umhverfi / verkið / aðferð
//     sart: true,                       // aðeins á einu skrefi
//     svar: '„…“',                      // þegar spurt er um skrefið
//     leidir: { env: { n: '…', d: '…' }, occ: { n, d }, person: { n, d } },  // n = heiti, d = forsýn
//     rettSkyring: '…',                 // lokaskjárinn ef röng leið var valin (sára skrefið)
//     merki: '…',                       // merkið á spilinu eftir 3 stig (sára skrefið)
//     takk: '„…“'                       // lokalína á 3 stigum (sára skrefið)
//   }] },
//   // Fræða & þjálfa (Hugsanirnar koma, 1.6). Lykill = hindrun (curse_doubt …); _almennt
//   // gildir fyrir aðrar hindranir. 1–3 tegundir hugsana (litur og braut eftir röð). takn =
//   // 'verkur' | 'hradi' | 'tilgangur' | 'folk' | 'klukka' | 'sjalfsmynd'. Staðreyndirnar eiga að
//   // vera fræðilega réttar (regla 12). bylgja (valfrjálst) = eigin röð, sjá EF_HU_BYLGJA.
//   hugsanir: { _almennt: {
//     tegundir: [{ takn: 'verkur', nafn: 'VERKUR', hugsanir: ['„…“', '„…“'], stadreynd: '…' }],   // 3 tegundir
//     kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND', hugsun: '„…“', stadreynd: '…' },
//     byrja: '„…“', nadi: '„…“', kjarniNadi: '„…“', kjarniStodvud: '„…“',
//     stodvud: ['„…“'], ekki: '„…“', anda: '„…“', lok: { 1: '„…“', 2: '„…“', 3: '„…“' }
//   } },
//   // Samstarf (vogaskálin, 1.7). skylda = fasta verkið (bara álag; null ef ekkert). verk = mest 6
//   // verk; alag/ahugi = heiltölur (hvíld hefur neikvætt álag); nákvæmlega eitt hefur hjarta: true (það
//   // sem skiptir hann mestu). Stillið tölurnar svo aðeins um 3 af 10 samsetningum með ♥ gangi upp.
//   vogin: {
//     skylda: { texti: '…', alag: 3, ahugi: 0 },
//     verk: [{ id: 'radio', texti: '…', hjarta: true, alag: 5, ahugi: 4, segir: '„…“', tekid: '„…“' }],   // 6 verk
//     byrja: '„…“', tekid: '„…“',
//     lok: { 3: '„…“', thungt: '„…“', lett: '„…“', hjarta: '„… {verk} …“' }   // {verk} = ♥-verkið
//   },
//   // GAMALT (skref 4, utan flæðisins): Hindrunin talar.
//   hindranir: { curse_doubt: { hugsanir: [{ texti: '„…“', rett: '…', rangt: '…' }],   // 3 hugsanir
//                               hugrekki: ['…', '…', '…'], spyrja: '„…“', hlusta: '„…“' } }
//   // Málsvörn (síminn á borðinu, 1.8): farið yfir fyrra símtal og næsta samtal undirbúið. Hann
//   // talar sjálfur fyrir sig; iðjuþjálfinn hefur ALDREI samband við þriðja aðilann. Lykill = id í
//   // advocacyOpts. Málsvörn án æfingar býðst ekki í eflingartímanum. simtal/fyrir = senur úr
//   // getFollowUpDayMap; málsvörnin býðst frá degi `simtal` og þar til `fyrir` gerist. skilyrdi
//   // (valfrjálst) = gildi í S. Talpunktarnir (nýju svörin) eru sóttir í senunni `fyrir` með
//   // efTalpunktar('<sena>') í data.js.
//   // simtalid = símtalið á skjánum: hinn = nafn viðmælandans, vid = þolfall („símtalið við Gylfa“),
//   // linur: hver = 'hinn' | 'hann'; lína með `betra` er slæmt svar (betra = svar iðjuþjálfans og
//   // talpunktur, vidbragd = viðbrögð hans, seinna = valfrjáls önnur orð í símtalinu síðar).
//   // Fjöldi slæmra svara má vera ólíkur. ahrif (valfrjálst) = lína um áhrifin á lokaskjánum.
//   aefing: { '<adv id>': [{ simtal: 'day2_…', fyrir: 'day5_call_back', samthykkt: '„…“',
//             heiti: '…', lysing: '…',   // vandamálið á valskjánum (spilið og lyfta spilið)
//             simtalid: { hinn: 'GYLFI', vid: 'Gylfa', lengd: '4:12',
//               linur: [{ hver: 'hinn', t: '„…“' }, { hver: 'hann', t: '„…“', betra: '„…“', vidbragd: '„…“' }],
//               byrja: '„…“', lok: { 1: '„…“', 2: '„…“', 3: '„…“' }, ahrif: '…' },
//             setningar: [ … ] }] },   // GAMALT (Æfingin, skref 5): utan flæðisins
//   malsvorn: { hlusta: '„…“', fyrirmynd: '„…“', lok: '„…“' },   // valfrjálst (annars almennur texti)
//   // minni: sjá mechanic_plan.md (ekki útfært)
// };
