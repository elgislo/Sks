// ============================================================================
// ARNAR — GÖGN (CLIENT_ARNAR). Teiknun er í art.js, sem hlaðast þarf á undan.
// ============================================================================

// ============================================================================
// SKJÓLSTÆÐINGUR: ARNAR
// ============================================================================
const CLIENT_ARNAR = {
  id: 'arnar',
  name: 'Arnar',
  inflections: { nom: 'Arnar', acc: 'Arnar', dat: 'Arnari', gen: 'Arnars' },
  age: 24,
  job: 'Fyrrverandi handboltamaður í endurhæfingu',
  maxDays: 7,
  maxRelapses: 3,
  copmInit: 2.5,

  // Séreiginleikar Arnars (fara út fyrir hefðbundinn staðal!):
  // 1) overconfident: fær +10% aukaálag á Aðalverk (⚡) án 🔧/🌿 þegar trú á eigin áhrifamátt er 'strong'!
  // 2) stigi.stjorn = 'stopp': hann hitnar í Stiganum og spilarinn þarf að stoppa hann (COPM markmiðasetning).
  // 3) coreUnlockRequireAllInterviewBest + coreUnlockAutoAtTrust: 80: Ballettinn opnast
  //    strax við 100% í 1. viðtali, annars sjálfkrafa með játningu um leið og Traust nær 80%!
  overconfident: true,
  coreUnlockRequireAllInterviewBest: true,
  coreUnlockAutoAtTrust: 80,

  drawPortrait: drawArnar,
  drawSecondaryPortrait: drawBergurThjalfari,
  visuals: {
    vnRoom: 'clinic',
    copmRoom: 'sunset',
    officeRoom: 'ot_office',
    drawVnCharacter: drawArnarVn,
    tal: { hvirfill: 2, munnur: 104, haka: 122, kinn: 154, bord: 184, midja: 108, pcX: 26, pcY: -6 },   // talblöðrur, sjá js/engine/talblodrur.js
    drawWorkshopChar: drawArnarWorkshop
  },

  followUpDayMap: { 1: 'day1_pace', 2: 'day2_bergur', 3: 'day3_logbook', 4: 'day4_ballet', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' },
  getFollowUpDayMap: (S) => (S && S.coreProjectUnlocked)
    ? { 1: 'day1_pace', 2: 'day2_bergur', 3: 'day3_logbook', 4: 'day4_ballet', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' }
    : { 1: 'day1_pace', 2: 'day2_bergur', 3: 'day3_logbook', 4: 'day4_help', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' },
  phoneDays: [2, 5, 6],
  getPhoneDays: (S) => (S && S.bergurHeld) ? [2, 5] : [2, 5, 6],
  openingGreeting: (playerName) =>
    `„BOOOOM! GLÆSILEGT AÐ SJÁ ÞIG, ${playerName}!! 1000% ORKA — VIÐ ERUM AÐ FARA AÐ KLÁRA ÞESSA SJÖ DAGA Í FYRRI HÁLFLEIK OG SETJA ÍSLANDSMET Í ENDURHÆFINGU!! …Ókei, hægra hnéð er reyndar pínu stífara en steinsteypa eftir krossbandið, en Dr. Einar sendi mig bara í smá tæknilegt eftirlit — LÁTUM FLAUTUNA GJALLA!!“`,
  crisisSavedLine: (playerName) =>
    `„…Ókei ${playerName}. Ég stend upp úr skuggahorninu, renni Henson-jakkanum aftur upp og sest niður. BÍDDU — ÞÚ MEINAR AÐ VIÐ EIGUM ENNÞÁ SEINNI HÁLFLEIK?! …nei, fyrirgefðu, rólegur Arnar. Ég er skíthræddur um að klúðra þessu aftur, en ókei — einn séns enn.“`,
  dropoutQuote: (playerName) =>
    `„…Það er búið, ${playerName}. Ferillinn, krossbandið, sagan — allt búið. Hendið bara Henson-gallanum mínum í næsta gám. Ég er bara byrði á liðinu og fer heim.“`,

  epilogue: (S) => S.coreProjectDone
    ? 'Arnar er kominn í hlutastarf, peppar handboltastrákana á kantinum á nákvæmlega 70% hávaðastyrk án þess að sprengja hægra hnéð — og steig á svið í sinni fyrstu ballettsýningu sem „100% MJÚKUR SVANUR“. Honum er alveg sama þótt allt Ísland viti það, og á aftasta bekk í salnum sat Bergur þjálfari í nákvæmlega eins Henson-jogginggalla, krosslagði hendur… og öskraði samt „BETRA EN Í SEOUL ’88!!“ þegar tjaldið féll.'
    : S.coreProjectUnlocked
    ? 'Arnar mætir reglulega í balletttímana með skóna efst í íþróttatöskunni, hrópar enn „70% YFIRVEGUN!!“ þegar hann tekur sér vatnspásu með liðinu og hefur ekki fengið eitt einasta ofálagsbakslag síðan hann útskrifaðist.'
    : 'Arnar heldur enn sömu óstöðvandi gleðinni og hlýjunni, en er hættur að fara úr 1000% beint niður í skuggahornið — hann tekur sín leikhlé í tæka tíð, sefur fyrir miðnætti og hlær bara þegar Bergur byrjar á Seoul ’88. Hægra hnéð styrkist viku frá viku.',

  endBossMemo: (S, res) => {
    if (res === 'graduated') {
      return S.coreProjectDone
        ? `📩 YFIRMAÐUR: „Tölurnar hjá Arnari slógu öll met, ${S.playerName}! Ég skil reyndar alls ekki hvers vegna 24 ára handboltamaður hrópaði ‚ÉG ER MJÚKUR SVANUR!‘ frammi á gangi með hvíta ballettskó í hendinni — en skýrslan er græn og næsti skjólstæðingur er þegar mættur á biðstofuna.“`
        : `📩 YFIRMAÐUR: „Góðar útskriftartölur hjá Arnari, ${S.playerName} — útskrifaður á réttum tíma án þess að brjóta eitt einasta hné eða tæki á stofunni. Næsta tilvísun er þegar komin í innhólfið þitt.“`;
    }
    if (res === 'dropout') {
      return `📩 YFIRMAÐUR: „Arnar færður af listanum án útskriftar (${S.day}. dagur) eftir að hann skildi Henson-jakkann næstum eftir í ruslatunnunni. Biðlistinn bíður ekki, ${S.playerName} — næsta tilvísun er tilbúin.“`;
    }
    return `📩 YFIRMAÐUR: „Sjö dagar eru liðnir hjá Arnari, ${S.playerName}. Kerfið leyfir ekki framlengingu — ég tek málið af listanum. Hvernig þetta fer kemur víst í ljós.“`;
  },

  // --------------------------------------------------------------------------
  // 1. FALIÐ KJARNAVERKEFNI (Andleg vídd í CMOP-E — Gullspjald!)
  // --------------------------------------------------------------------------
  coreProject: {
    cardId: 'arnar_ballet',
    title: 'Ballettinn í laumi',
    maxSteps: 3,
    unlockIntro: '<em>„…Ókei, fyrst þú sást í gegnum ALLA leikfléttuna mína — lofaðu mér að hlæja ekki! Æfingin sem sjúkraþjálfarinn sendi mig í var <strong>BALLETT</strong>!! Ég fór bara einu sinni fyrir hnéð… en guð minn góður, tónlistin, jafnvægið, mjúku lendingarnar og hópurinn án öskra — ég ELSKAÐI ÞAÐ! Ballettskórnir eru ennþá faldir undir blautu handboltaskónum mínum svo Bergur sjái þá aldrei!“</em><br><br>Þú náðir <strong>100% réttu í upphafsviðtalinu</strong> og gafst Arnari öruggt rými! <strong>Ballettinn í laumi</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)!<br><br>Það kostar hann mikið hugrekki í upphafi og er þyngsta spilið í stokknum. Í hvert sinn sem þú <strong>spilar því</strong> tekur verkefnið eitt skref. Eftir <strong>3 skref</strong> er það orðið eitt sterkasta spilið þitt.',
    diag100UnlockIntro: '<em>„VÁ!! ÞÚ SÉRST BEINT Í GEGNUM 1000%-PEPPIÐ MITT!! Ókei, þá segi ég þér það bara hreint út: sjúkraþjálfarinn sendi mig einu sinni í <strong>BALLETT</strong> fyrir hnéð — og það var fáránlega, stórkostlega skemmtilegt! Ég bara þorði aldrei aftur!“</em><br><br>Þú náðir <strong>100% réttu mati</strong> á MOHOST &amp; Áhugalista — <strong>Ballettinn í laumi</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)! Spilaðu því <strong>3 sinnum</strong> og það verður eitt sterkasta spilið þitt.',
    trust80UnlockIntro: '<em>„Heyrðu, ég verð bara að játa eitt sem ég þorði alls ekki að segja fyrsta daginn… Sjúkraþjálfarinn sendi mig einu sinni í <strong>BALLETT</strong> fyrir hnéð — og satt best að segja hef ég fengið brjálaðan, einlægan áhuga á honum! Tónlistin, jafnvægið og hópurinn án öskra kveiktu eitthvað risastórt í mér… og nú treysti ég þér loksins til að segja það upphátt!“</em><br><br>Traustið náði <strong>80%</strong> og Arnar opnaði sig um leyndarmálið! <strong>Ballettinn í laumi</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)! Spilaðu því <strong>3 sinnum</strong> og það verður eitt sterkasta spilið þitt.',
    steps: [
      {
        name: '★ Ballett: Fyrsti tíminn við stöng', cost: 2, base: 26, load: 40, roleHint: 'work', shortStat: '★26 • 1/3',
        desc: 'Skref 1/3: Þungt fyrsta skref — mæta aftur í salinn, draga skóna upp úr töskunni og standa við stöngina!',
        bubble: '„ÉG MÆTTI AFTUR!! Fyrstu þrjár mínúturnar var ég jafnrauður og Henson-röndin mín — svo byrjaði píanóið og ÉG FANN TAKTINN!!“'
      },
      {
        name: '★ Ballett: Halda takti & mjúk lending', cost: 2, base: 36, load: 36, roleHint: 'work', shortStat: '★36 • 2/3',
        desc: 'Skref 2/3: Æfa mjúkar lendingar og jafnvægi — krefst góðs undirbúnings!',
        bubble: '„ÉG SKAL VERA MÝKSTI OG TIGNARLEGASTI SVANUR Í ÍSLENSKRI SÖGU!! …ókei, kennarinn sagði mér að lækka róminn og anda. 70% mjúkur svanur!“'
      },
      {
        name: '★ Ballett: Eigin dans í salnum', cost: 2, base: 46, load: 32, roleHint: 'work', shortStat: '★46 • 3/3!',
        desc: 'Skref 3/3: Dansa með hópnum af fullri gleði án þess að fela skóna lengur!',
        bubble: '„Ég faldi skóna ekki einu sinni í búningsklefanum!! Hreyfing, tónlist og hópur án öskra — þetta er 100% ÉG!“'
      },
      {
        name: '★ Ballett: Fyrsta sýningin (Tromp!)', cost: 1, base: 52, load: 8, draw: 1, comboBonus: 0.3, roleHint: 'work', shortStat: '★52 • TROMP!',
        desc: 'Kjarnaverkefni klárað! Létt og gefandi iðja sem er komin til að vera.',
        bubble: '„STÓRSÝNING Í LÁGSTEMMDUM TAKTI!! Ballettskórnir standa efst í töskunni — bara fyrir mig!“'
      }
    ],
    completeTitle: '🩰 KJARNAVERKEFNI LOKIÐ: BALLETTINN Í LAUMI!',
    completeStory: 'Arnar leggur hvíta ballettskó hátíðlega á skrifborðið eins og bikar úr meistaradeildinni — og brosir svo hlýju, rólegu brosi:<br><br><em>„Veistu… ég hélt að handboltamaður mætti aldrei viðurkenna að hann elskaði ballett. Ég reyndi meira að segja fyrst að gera plié á 1000% orku þar til kennarinn bað mig um að anda! En þarna fann ég loksins jafnvægi, takt og hóp þar sem hægra hnéð blómstrar í stað þess að brotna. Ég er mjúkur svanur — og mér er ALVEG SAMA hver veit það!! Takk fyrir að leyfa mér að vera ég sjálfur!“</em><br><br><strong>🏆 Bónus:</strong> Ballettinn verður <strong>trompspil</strong> (★52, +8% álag, +1 spil &amp; +0,3×) • +12% Traust • +10 Hvatning • +1,5 COPM Ánægja!'
  },

  // --------------------------------------------------------------------------
  // 2. COPM MARKMIÐ (Dagur 1 alltaf ar_walk; #2 og #3 út frá lægsta MOHOST!)
  // --------------------------------------------------------------------------
  // Stiginn (js/engine/copm_stigi.js): COPM-markmiðasetningin sem smáleikur. Snið í _template.js.
  // Þrepin nota sjálfgefnu tölurnar (COPM_TIER_META): hæðin sem þið náið saman ræður styrknum.
  stigi: {
    stjorn: 'stopp', tilraunir: [3, 3, 3], sky: [[3], [5], [3, 6]],
    kynning: 'Arnar hitnar þegar hann hleypur. Ýttu á STOPP þegar rýkur úr honum.',
    taeki: [{ id: 'skilti', krefst: 'proc' }, { id: 'vinur', krefst: 'felag' }], skiltiHint: 'Skilti: hér stoppar hann sjálfur',
    hlutir: { ar_walk: 'bekkur' },
    intro: { ar_walk: '„Ég vil geta labbað eins og venjuleg manneskja og STOPPAÐ í tæka tíð!“', ar_sleep: '„Ef ég klikka á EINU litlu skrefi þá ligg ég vakandi til þrjú um nóttina!“' },
    ped: { har: '#e6b422', harL: '#fde68a', hud: '#f1c49d', hudS: '#d29b72', bolur: '#1e3a6e', bolurS: '#13264a', bux: '#1e3a6e', snid: 'rond', broddar: true },
    t: {
      fer: '„AF STAÐ!! ÞETTA VERÐUR MET!!“', hvild: '„Úps. ALLT Í LAGI!! ÁFRAM!!“', snemma: '„HA?! Ég er RÉTT AÐ BYRJA!!“', nei: '„Ókei … anda. Þetta er reyndar gott.“',
      threk: '„HNÉÐ!! Hnéð sagði upp störfum!!“',
      hatt: '„ÉG NÆ ÞESSU ALVEG — ái.“',
      leid: '„ÞETTA ER BIÐSTOFA!! ÉG ÞARF AÐ HREYFA MIG!!“',
      vann: '„Alla leið — og ég STOPPAÐI á leiðinni. SJÁLFVILJUGUR!!“',
      hluti: '„Og hér … stoppa ég. Sástu þetta?!“'
    }
  },
  // Ekki notað síðan Stiginn kom (dagur 1 verður smáleikur); textinn er geymdur.
  copmDecline: {
    gentle: '„BÍDDU — TÍU MÍNÚTUR?! Ég er 24 ára íþróttamaður í Henson-galla, ekki uppstoppaður páfagaukur!! Gefðu mér ALVÖRU áskorun!!“',
    balanced: '„Úff… bíddu aðeins, hnéð sendi mér bara rafstraum við tilhugsunina. Stillum hraðann betur fyrst.“',
    ambitious: '„Ókei, ég elska metnaðinn — EN hnéð öskraði bókstaflega NEI! Byrjum aðeins rólegar.“'
  },
  copmPool: [
    {
      id: 'ar_walk', firstGoal: true, area: 'Tómstundir', art: 'walk', domain: 'proc', tag: '⏱️ Hraði', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Stýrður 15 mín. göngutúr (með stoppi)',
      clientIntro: '„Þetta hljómar kannski hlægilega auðvelt fyrir mann sem tók 400 metra spretti í morgunmat — EN um leið og ég fer út í 15 mínútna göngutúr þá hugsa ég ‚ÉG SKAL GANGA HRAÐAR EN ALLIR Í HVERFINU!‘ og enda á að skokka og sprengja hnéð! Mig langar að geta labbað eins og venjuleg manneskja og STOPPAÐ í tæka tíð!“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – 10 mín. róleg ganga með skýru stoppi',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – 15 mín. ganga með tímamæli og stöðutékki í miðjunni',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – 25 mín. ganga á jöfnum takti',
          sub: 'Krefjandi markmið — meira álag, en öflugasti blöndubónusinn á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Tíu mínútur með skýru stoppi?! Ókei… ég skal labba svo rólega og agað að það verður kennt í íþróttafræði!!“',
        balanced: '„KORTÉR MEÐ KLUKKU OG STÖÐUTÉKKI!! Þetta verður stjórnlausast… nei, STÝRÐASTI göngutúr í íslenskri sögu!!“',
        ambitious: '„NÚ ERUM VIÐ AÐ TALA SAMAN!! Tuttugu og fimm mínútur á fullkomnum jöfnum takti — LÁTUM VAÐA!!“'
      },
      stages: [
        { name: 'Stutt ganga', base: 15, load: -10, shortStat: '★15 • -10% álag', desc: 'COPM-markmið (Stig I): Stýrð ganga með skýru stoppi sem þjálfar bremsuna.', roleHint: 'calm' },
        { name: 'Jafn gangur +', base: 20, load: -16, draw: 1, shortStat: '★20 • -16% & blanda', desc: 'COPM-markmið (Stig II): Halda takti án ofkeyrslu.', roleHint: 'calm' },
        { name: 'Stýrður taktur', base: 26, load: -22, draw: 1, shortStat: '★26 • -22% & blanda!', desc: 'COPM-markmið (Stig III): Sjálfvirk hraðastjórnun.', roleHint: 'calm' }
      ]
    },
    {
      id: 'ar_knee', area: 'Sjálfsumönnun', art: 'stretch', domain: 'mot', tag: '🦵 Hné', fit: 'great', importance: 10, initP: 2, initS: 2,
      title: 'Létt liðkun og hreyfing í hægra hné',
      clientIntro: '„Hægra hnéð er eins og ryðguð járnhurð á morgnana og þegar ég sný mér hratt finnst mér krossbandið ætla að senda uppsagnarbréf! Ég vil byggja upp stöðuga, örugga liðkun á hverjum degi án þess að það bólgni aftur.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – 5 mín. mjúk morgunliðkun á hægra hné',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – 12 mín. dagleg liðkun og jafnvægisæfingar',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – löng morgun- og kvöldliðkun',
          sub: 'Krefjandi markmið — meira álag, en öflugasti blöndubónusinn á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„FIMM MÍNÚTUR Á MORGNANA?! Ókei — þetta verða bestu, mýkstu fimm mínútur í íslenskri liðkunarsögu!!“',
        balanced: '„TÓLF MÍNÚTUR AF JAFNVÆGI OG LIÐKUN!! Krossbandið mitt á ekki eftir að þekkja sjálft sig!!“',
        ambitious: '„MORGUN- OG KVÖLDLIÐKUN!! Engin miskunn — eða jú, mjúk miskunn, en MEISTARA-LIÐKUN!!“'
      },
      stages: [
        { name: 'Mjúk liðkun', base: 18, load: 12, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Mjúkur undirbúningur fyrir hægra hné.', roleHint: 'prep' },
        { name: 'Stöðugt hné +', base: 24, load: 8, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Öruggari liðkun og jafnvægi.', roleHint: 'prep' },
        { name: 'Örugg hreyfing', base: 32, load: 4, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Traust hreyfifærni í hægra hné.', roleHint: 'prep' }
      ]
    },
    {
      id: 'ar_sleep', area: 'Sjálfsumönnun', art: 'rest', domain: 'pat', tag: '🌙 Svefn', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Jöfn dagskrá og svefn fyrir miðnætti',
      clientIntro: '„Ef ég klikka á EINU litlu skrefi yfir daginn þá ligg ég vakandi til þrjú um nóttina, glápi í loftið eins og aðalhetja í sorgarmynd og enda svo eins og uppvakningur daginn eftir! Ég þarf alvöru svefn- og hvíldarrútínu!“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – leggja símann frá sér 30 mín. fyrir svefn',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – fastur háttatími fyrir miðnætti og jöfn morgunrútína',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst dagskrá allan sólarhringinn',
          sub: 'Krefjandi markmið — meira álag, en öflugasti blöndubónusinn á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„SÍMINN Í HINN ENDA HERBERGISINS!! Ég skal hvíla mig af svo miklum aga að svefnrannsóknarstofan hringir í mig!!“',
        balanced: '„SOFNAÐUR FYRIR MIÐNÆTTI!! Þá vakna ég eins og endurhlaðin eldflaug á morgnana!!“',
        ambitious: '„HEILDSTÆÐ VIKUÁÆTLUN!! ÉG ÆTLA AÐ SOFA SVO FAST Í NÓTT AÐ ÞAÐ VERÐUR SÝNT Í ENDURSÝNINGU!!“'
      },
      stages: [
        { name: 'Kvöldró', base: 18, load: 14, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Byggja upp rólega kvöldvenju án síma.', roleHint: 'work' },
        { name: 'Jafn svefn +', base: 24, load: 10, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Stöðugur svefn og jafnari orka.', roleHint: 'work' },
        { name: 'Stöðug rútína', base: 32, load: 6, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Traust daglegt iðjumynstur.', roleHint: 'work' }
      ]
    },
    {
      id: 'ar_hall', area: 'Framleiðni', art: 'group', domain: 'env', tag: '🏟️ Liðið', fit: 'great', importance: 9, initP: 2, initS: 3,
      title: 'Mæta í íþróttahúsið sem liðsfélagi (án þess að spila)',
      clientIntro: '„Ég sakna strákanna og lyktarinnar af harpixinu í salnum svo rosalega að mér verkjar í hjartað — EN um leið og bolti rúllar til mín þá tekur ofurhetjuheili númer tvö yfir og ég reyni að stökkva inn á línuna! Mig langar að vera með hópnum án þess að sprengja mig!“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – kíkja í 15 mín. kaffispjall við strákana eftir æfingu',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – mæta á æfingu á kantinum með skeiðklukku og hvatningu',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – heil æfingavika á kantinum',
          sub: 'Krefjandi markmið — meira álag, en öflugasti blöndubónusinn á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„Kortér í kaffispjall eftir æfingu — enginn bolti í augsýn, 100% öruggt! Ég skal standa mig eins og meistari í kaffispjalli!!“',
        balanced: '„SKEIÐKLUKKAN Á KANTINUM!! Ég verð BESTI og HÁVÆRASTI tímavörður í sögu íslensks handbolta — á mínum forsendum!!“',
        ambitious: '„FAST HLUTVERK TVISVAR Í VIKU!! Strákarnir fá kapteininn sinn aftur og krossbandið fær VIP-sæti á bekknum!!“'
      },
      stages: [
        { name: 'Á kantinum', base: 18, load: 14, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Vera í félagsskap liðsins án þess að sprengja hnéð.', roleHint: 'work' },
        { name: 'Liðsfélagi +', base: 24, load: 10, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Hlutverk með skeiðklukku á kantinum.', roleHint: 'work' },
        { name: 'Hjarta liðsins', base: 32, load: 6, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Sterkur félagi í góðu umhverfi.', roleHint: 'work' }
      ]
    },
    {
      id: 'ar_bounds', area: 'Framleiðni', art: 'shield', domain: 'comm', tag: '🛡️ Mörk', fit: 'ok', importance: 8, initP: 3, initS: 3,
      title: 'Setja skýr mörk við þjálfara og liðið',
      clientIntro: '„Ég get talað í þrjá tíma stanslaust við hvern sem er — EN um leið og Bergur byrjar á ‚Í Seoul ’88…‘ þá frýs ég eins og dádýr í bílljósum og segi bara ‚JÁ ÞJÁLFARI, 100%!‘. Ég vil geta sagt ‚stopp, ég er kominn á mörkin‘ án þess að bráðna!“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – æfa eina stutta setningu þegar þreytan kemur',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – segja hreint út við liðsfélaga þegar hnéð þarf pásu',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – fundur með Bergi og öllu liðinu',
          sub: 'Krefjandi markmið — meira álag, en öflugasti blöndubónusinn á Stig II (+0,35×) & III (+0,7×)!'
        }
      },
      reactAccept: {
        gentle: '„EIN STUTT, SKÝR SETNING!! Ég æfi hana fyrir framan spegilinn í kvöld eins og úrslitaræðu!!“',
        balanced: '„SEGJA STRÁKUNUM SATT ÞEGAR ÉG ÞARF PÁSU!! Úff… pulsur í maganum, en ÞETTA ER LEIKURINN!!“',
        ambitious: '„SKÝR MÖRK VIÐ SJÁLFAN BERG OG SEOUL ’88!! NÚ TÖKUM VIÐ STJÓRNINA!!“'
      },
      stages: [
        { name: 'Skýr setning', base: 18, load: 12, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Fyrsta æfingin í að tjá þreytu hreint út.', roleHint: 'prep' },
        { name: 'Tala hreint út +', base: 24, load: 8, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Setja skýr mörk í salnum.', roleHint: 'prep' },
        { name: 'Mörk kapteins', base: 32, load: 4, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Traust leiðtogamörk gagnvart liði og þjálfara.', roleHint: 'prep' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 3. KLÍNÍSKUR PRÓFÍLL (6 svið MOHOST [FAIR: 2×R, 2×I, 2×A, 0×F] + MOHO)
  // --------------------------------------------------------------------------
  mohostInit: { vol: 54, pat: 36, comm: 58, proc: 28, mot: 29, env: 42 },
  trueMohost: { vol: 'A', pat: 'I', comm: 'A', proc: 'R', mot: 'R', env: 'I' },
  trueInterests: ['physical', 'social'],
  trueSocialPref: 'group',
  mohoProfile: {
    initCausation: 'strong',
    lowCausationQuote: '„ÉG ER EKKI Í NEINUM VAFA!! …Ókei, kannski smá skuggahorn þegar hnéð gefur sig enn einu sinni — EN SEINNI HÁLFLEIKUR ER EFTIR!!“',
    value: {
      code: 'GILDI: LIÐSHEILD & EIGIN TAKTUR',
      short: 'Liðsheild & heilbrigð hreyfing',
      full: 'Að tilheyra góðum hóp og njóta hreyfingar af gleði án þess að þurfa að leika ósigrandi ofurhetju.',
      rule: 'Gildisspil: +5 & +1% Traust',
      matchGroups: ['copm', 'core'],
      matchInterests: ['social']
    },
    role: {
      code: 'HLUTVERK: LIÐSFÉLAGI & ÍÞRÓTTAMAÐUR',
      short: 'Liðsfélagi, kapteinn & íþróttamaður',
      full: 'Innra hlutverk sem drífandi liðsfélagi sem er að læra að leiða af yfirvegun og virða mörk hnésins.',
      rule: 'Hlutverksspil: +5',
      matchDomains: ['comm', 'mot'],
      matchInterests: ['physical']
    },
    envPhysical: 'Íþróttahúsið, harðir salir og æfingagólf sem ýta undir snöggar vendingar og ofkeyrslu á hægra hné.',
    envSocial: 'Úthverfur og nærist í hópi (group), en liðspressan og „Seoul ’88“-sögur Bergs þjálfara fá hann til að fela þreytu og fara yfir mörkin.'
  },
  starterCurses: ['curse_pressure', 'curse_efi'],

  // --------------------------------------------------------------------------
  // 4. BJARGRÁÐ (6 stk., samhengissía m/ activeDays → hámark 3 virk per dag!)
  //    & 5 MORGUNPÓSTAR (D2–D6, engar endurtekningar, blönduð `?` í svörum!)
  // --------------------------------------------------------------------------
  copingTools: [
    {
      id: 'tool_short_pause', icon: '⏱️', art: 'pacing', name: 'Stutt pása', cmopLens: 'occ', starter: true,
      effect: 'zeroLoad', loadDelta: 0, activeDays: [1, 2, 3],
      desc: '🛠️ Iðja • Stutt 2 mín. leikhlé áður en hraðinn tekur völdin. Gildir um lotuna sem þú ert að leggja í núna: hún getur ekki orðið Of þung. Vanti stuðning telst hún Næstum og þreytan kemur ekki.',
      quote: '„LEIKHLÉ!! Tvær mínútur á klukkunni — ÉG ræð hraðanum, ekki adrenalínið!! …ókei, anda rólega.“'
    },
    {
      id: 'tool_quiet_corner', icon: '🏟️', art: 'quiet_corner', name: 'Rólegt horn', cmopLens: 'env',
      effect: 'muteRule', loadDelta: -15, activeDays: [2, 4, 7],
      desc: '🏠 Umhverfi • Stíga afsíðis úr látunum í 5 mín.: Regla dagsins gildir ekki meira í dag.',
      quote: '„Út á gang í fimm mínútur — engin flauta, ekkert ‚’88‘, bara hreint loft og 100% haus!“'
    },
    {
      id: 'tool_cool_stretch', icon: '🧊', art: 'stretch', name: 'Kæling & teygja', cmopLens: 'person',
      effect: 'cool', loadDelta: -25, activeDays: [3, 5],
      desc: '🧠 Manneskja • Kæla hnéð og létt teygja áður en stífleikinn tekur yfir: Tekur burt eitt þreytumerki. Sé ekkert komið ver það gegn því næsta.',
      quote: '„KLAKAPOKINN Á HNÉÐ!! ÞJÓNUSTUHLÉ EINS OG Á FORMÚLU-1 BÍL — HITINN HVERFUR STRAX!!“'
    },
    {
      id: 'tool_prep_up', icon: '🔧', art: 'ergo', name: 'Undirbúa sig', cmopLens: 'person',
      effect: 'doubleDmg', loadDelta: -8, activeDays: [4, 5, 6],
      desc: '🧠 Manneskja • Stutt liðkunar- og stöðutékk áður en lagt er af stað. Gildir um lotuna sem þú ert að leggja í núna: hún hefur fjórðungi meiri áhrif á áskorunina.',
      quote: '„FYRST LIÐKUN OG STÖÐUTÉKK, SVO VINNA!! Besti undirbúningur í íslenskri sögu!!“'
    },
    {
      id: 'tool_short_walk', icon: '🚶', art: 'walk', name: 'Stutt ganga', cmopLens: 'person',
      effect: 'redraw', loadDelta: -20, activeDays: [5, 6, 7],
      desc: '🧠 Manneskja • 5 mín. ganga út í ferskt loft til að rjúfa ofpepp eða hrun: Ný spil á hendi.',
      quote: '„ÚT Í ÍSLENSKA ROKIÐ Í FIMM MÍNÚTUR!! Hausinn endurræsist og ég fæ splunkunýja yfirsýn!!“'
    },
    {
      id: 'tool_extra_break', icon: '☕', art: 'rest', name: 'Auka leikhlé', cmopLens: 'occ',
      effect: 'extraPlay', loadDelta: 0, activeDays: [6, 7],
      desc: '🛠️ Iðja • Skýrt hvíldarhlé mitt í erfiðum degi sem skilar ferskum krafti: Stutt aukalota í lok dags. Hún tekur fjórðung af venjulegu lífi en gefur fullt XP.',
      quote: '„AUKA LEIKHLÉ KAPTEINSINS!! Ekki uppgjöf — heldur snilldar-leikstjórn til að klára allar 60 mínúturnar!!“'
    }
  ],

  toolUnlockTalks: [
    {
      toolId: 'tool_quiet_corner',
      forDays: [2],
      forChallengeId: 'a_d2',
      topic: 'Opin æfing og lætin í íþróttahúsinu',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„GÓÐAN DAGINN!! Heyrðu, í dag er opin æfing í íþróttahúsinu og hjartað á mér er þegar komið á 140 við morgunkornið!! Ég elska strákana — EN um leið og flautan gellur og Bergur öskrar ‚KEYRUM ÞETTA EINS OG Í SEOUL!!‘ þá slokknar á heilanum á mér og ég rýk beint út í vitleysu!“',
          opts: [
            { kind: 'wrong', label: '„Ef lætin í salnum fara svona illa í þig, ættirðu þá ekki bara að sleppa því að mæta í dag og vera heima?“', resp: '„SLEPPA ÞVÍ AÐ MÆTA?! Þá sit ég bara einn heima í myrkrinu eins og draugur! Gleymdu því að ég hafi skrifað.“' },
            { kind: 'closed', label: '„Það er mjög skiljanlegt að þú finnir fyrir spennu — reyndu bara að halda ró þinni á kantinum í dag.“', resp: '„Já já, ég reyni að standa bara kyrr eins og stytta. Sjáumst á eftir!“' },
            { kind: 'open', label: '„Hvað gerist nákvæmlega hjá þér í líkamanum á fyrstu mínútunum þegar hávaðinn og flautan byrja í salnum?“', resp: '„Það er eins og einhver ýti á eldflaugahnapp í brjóstinu á mér!! Ég gleymi að hnéð sé til, byrja að hrópa á alla og áður en ég veit af er ég farinn að hoppa eins og kengúra!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Allur salurinn dregur mig með sér eins og hvirfilbylur — um leið og einhver kallar ‚ARNAR!‘ þá tekur gamla kappið öll völdin!!“',
          opts: [
            { kind: 'wrong', label: '„Heldurðu ekki að þú ættir bara að segja Bergi beint fyrir framan alla að hætta að öskra á þig?“', resp: '„Fyrir framan allt liðið?! Hann myndi bara blása flautunni beint í andlitið á mér og halda 40 mínútna fyrirlestur um ’88! Nei takk.“' },
            { kind: 'closed', label: '„Ertu þá búinn að ákveða hvar þú ætlar að standa í salnum svo þú verðir ekki fyrir neinum?“', resp: '„Ja, ég stend bara við vatnsbrúsana eins og venjulega. Takk fyrir svarið.“' },
            { kind: 'open', label: '„Segðu mér aðeins hvað hindrar þig í að stíga út úr mesta kliðnum á því augnabliki áður en kappið tekur völdin.“', resp: '„…Ef ég labba út úr salnum þá finnst mér eins og allir sjái að ég sé brotinn. Eins og ég sé búinn að vera. Svo ég stend bara kyrr í látunum þangað til ég sprengi mig.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Samt veit ég 100% að ef ég fengi bara fimm mínútur einhvers staðar þar sem enginn er að flauta eða öskra ‚’88‘, þá næði ég hausnum aftur niður úr heiðhvolfinu!“',
          opts: [
            { kind: 'wrong', label: '„Þú getur bara sett á þig heyrnartól á miðjum vellinum og látið eins og þú heyrir ekki í neinum.“', resp: '„Með stór heyrnartól á miðri handboltaæfingu?! Þá halda strákarnir að ég sé orðinn snarruglaður! Nei takk.“' },
            { kind: 'closed', label: '„Er ekki einhver gangur eða lítil stofa rétt við salinn sem þú gætir skotist inn á?“', resp: '„Jú jú, kaffikrókurinn frammi er alltaf tómur. Sjáumst!“' },
            { kind: 'open', label: '„Hvernig gætirðu gert svona fimm mínútna hlé á rólegum stað að eðlilegum hluta af æfingunni — hvort sem er í salnum eða annars staðar þegar lætin hlaðast upp?“', resp: '„BÍDDU!! Ef ég ákveð bara fyrirfram að fara út á gang í fimm mínútur í hálfleik til að endurstilla taktinn, þá er ég ekki að flýja — þá er ég að taka FAGLEGT LEIKHLÉ!!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„FIMM MÍNÚTUR Í RÓLEGUM KRÓK SEM LEIKTAKTÍK!! Vá, það breytir bókstaflega öllu í hausnum á mér!!“',
          opts: [
            { kind: 'wrong', label: '„Bara passaðu þá að biðja Berg fyrst um leyfi áður en þú labbar fram, er það ekki?“', resp: '„Biðja Berg um leyfi?! Þá kemst ég ekki út fyrr en árið 2030! Nei takk.“' },
            { kind: 'closed', label: '„Flott hugmynd — vonandi gengur opna æfingin vel hjá þér í dag.“', resp: '„Takk fyrir póstinn, sjáumst á eftir!“' },
            { kind: 'open', label: '„Setjum ‚Rólegt horn‘ inn sem fast bjargráð í dag — fimm mínútur afsíðis án útskýringa þegar umhverfispressan rýkur upp.“', resp: '„RÓLEGT HORN!! GEÐVEIKT!! Ég á mér þegar VIP-bekk frammi á gangi — nú tökum við þessa æfingu á hausnum en ekki bara adrenalíninu!!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_cool_stretch',
      forDays: [3],
      forChallengeId: 'a_d3',
      topic: 'Eftirmálar símtalsins og heitt hné',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„…{Sæll|Sæl|Sælt}. Ég sit á eldhúsgólfinu í skuggahorninu. Ég vaknaði klukkan sex eftir símtalið við Berg um daginn, öskraði ‚ÉG SKAL SÝNA HONUM!!‘ og tók tuttugu hnébeygjur í stofunni — og nú er hægra hnéð jafnheitt og ofn og ég eyðilagði allt. Ferillinn er búinn.“',
          opts: [
            { kind: 'wrong', label: '„Var ekki óþarfi að fara í hnébeygjur einn heima þegar þú veist vel að þú mátt ekki ofkeyra þig?“', resp: '„…Já takk fyrir að staðfesta það. Hendið bara Henson-gallanum mínum út á svalir. Gleymum þessu.“' },
            { kind: 'closed', label: '„Ætlarðu ekki bara að hvíla hnéð algjörlega í dag fyrst það er orðið svona þungt?“', resp: '„Jæja… ég ligg þá bara hreyfingarlaus á gólfinu næstu daga. Takk.“' },
            { kind: 'open', label: '„Hvað fór í gegnum hausinn á þér í morgun áður en þú fórst í hnébeygjurnar — og hvað er hnéð að segja þér núna?“', resp: '„Röddin hans Bergs um Seoul ’88 bergmálaði í hausnum á mér eins og gjallarhorn og ég vildi sanna að ég væri enn ósigrandi… en hnéð er bara strax orðið stíft, heitt og hundfúlt út í mig!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Um leið og ég finn hitann í hnénu þá fæ ég algjört panik — annaðhvort langar mig að hrista hann af mér með 30 beygjum í viðbót eða leggjast í gólfið og gefast upp á lífinu!“',
          opts: [
            { kind: 'wrong', label: '„Ertu ekki viss um að hitinn hverfi bara ef þú hitar betur upp á hlaupabrettinu?“', resp: '„HLAUPABRETTI Á HEITT KROSSBANDSHNÉ?! Ég prófaði það síðast og lá í þrjár vikur með poka af frosnum baunum! Nei takk!“' },
            { kind: 'closed', label: '„Svona sveiflur eru mjög algengar eftir meiðsli — það kemst jafnvægi á þetta með tímanum.“', resp: '„Vonandi… ég skríð bara til þín á eftir.“' },
            { kind: 'open', label: '„Þegar hnéð gefur frá sér svona fyrsta viðvörunarmerki, hvað hefur raunverulega náð að slá á hitann og spennuna án þess að þú dettir í sófann?“', resp: '„Að skella klakapoka beint á hnéð í nokkrar mínútur og taka hægar, mjúkar teygjur — það virkar bókstaflega ALLTAF! En ég gleymi því alltaf af því hausinn öskrar að ég eigi að halda áfram!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Kæling og róleg teygja bjarga hnénu í hvert einasta skipti — en gamla íþróttaröddin í hausnum kallar það aumingjaskap!“',
          opts: [
            { kind: 'wrong', label: '„Heldurðu ekki að þú verðir bara að venjast því að þú sért einfaldlega meiddur íþróttamaður núna?“', resp: '„…Takk kærlega, það slökkti alveg á mér. Látum þetta bara vera.“' },
            { kind: 'closed', label: '„Sástu ekki atvinnumennina líka kæla hné og teygja á milli leikja?“', resp: '„Jú jú, auðvitað gera þeir það. Takk fyrir póstinn!“' },
            { kind: 'open', label: '„Ef við horfum á kælingu og rólega teygju eins og faglegt viðhald á líkamanum í miðjum degi — ekki refsing eftir hrun — segðu mér hvernig þú gætir notað þetta.“', resp: '„BÍDDU AÐEINS!! ÞAÐ ER EINS OG ÞJÓNUSTUHLÉ Á FORMÚLU-1 KEPPNISBÍL!! Enginn kallar Verstappen aumingja fyrir að skipta um dekk — ég kæli og teygi STRAX þegar hitinn kemur!!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„ÞJÓNUSTUHLÉ Á KEPPNISBÍL FYRIR HNÉÐ!! NÚ ER ÉG KOMINN UPP ÚR SKUGGAHORNINU — RÉTTU MÉR KLAKAPOKANN!!“',
          opts: [
            { kind: 'wrong', label: '„Gættu bara að því að kæla ekki of mikið svo þú missir ekki allan taktinn í æfingunni.“', resp: '„Jæja, þá veit ég ekkert hvenær ég má nota hann — sleppum því bara.“' },
            { kind: 'closed', label: '„Ætlarðu þá að ná í klakapoka áður en þú kemur hingað í dag?“', resp: '„Já, ég gríp frosnu baunirnar með mér. Sjáumst!“' },
            { kind: 'open', label: '„Tökum ‚Kælingu & teygju‘ inn sem nýtt bjargráð í dag — slær strax á álag og hita í hnénu áður en stífleikinn tekur yfir.“', resp: '„KÆLING & TEYGJA!! Pokinn er kominn á hnéð, hitinn er farinn og við eigum ALLAN SEINNI HÁLFLEIK EFTIR!! …ókei, rólegur Arnar. Sjáumst!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_prep_up',
      forDays: [4],
      forChallengeId: 'a_d4',
      topic: 'Stífur í hné í morgun',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… ég vaknaði eins og 900 ára ryðgað vélmenni í morgun. Hægra hnéð brakaði þegar ég fór fram úr og fyrsta hugsunin mín var: ‚ÞAÐ ER BÚIÐ. KROSSBANDIÐ ER SLITIÐ AFTUR. ÉG VERÐ AÐ FLYTJA Í BÚSTAÐ OG RÆKTA KARTÖFLUR.‘“',
          opts: [
            { kind: 'wrong', label: '„Heldurðu ekki að þú ættir bara að láta lækninn mynda hnéð aftur strax í morgun til öryggis?“', resp: '„MYNDA ÞAÐ AFTUR?! Ó nei, ég vissi það, ég er ónýtur!! Gleymdu þessu, ég hringi í sjúkrabíl!“' },
            { kind: 'closed', label: '„Morgunstífleiki eftir krossbandaaðgerð er alveg eðlilegur — þetta lagast þegar líður á daginn.“', resp: '„Já, ætli það ekki. Ég haltra bara til þín á eftir.“' },
            { kind: 'open', label: '„Hvað gerirðu venjulega fyrstu korterið á morgnana þegar hnéð vaknar svona stíft — ferðu strax á fullt eða skoðarðu stöðuna fyrst?“', resp: '„Ég sprett venjulega beint fram úr eins og slökkviliðsmaður þegar bjallan hringir, finn að hnéð er frosið og reyni að keyra í gegnum það — og þá fer allt í baklás!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Áður fyrr hljóp ég bara beint inn á gólf án upphitunar — ég hef aldrei nennt rólegri morgunliðkun einn í stofunni!“',
          opts: [
            { kind: 'wrong', label: '„Ertu ekki búinn að fá æfingablað frá sjúkraþjálfaranum sem þú átt að fylgja í einu og öllu?“', resp: '„Jú jú, blaðið er á ísskápnum — ég nenni bara ekki að fá fyrirlestur um ísskápinn minn í morgunsárið.“' },
            { kind: 'closed', label: '„Finnst þér hnéð losna aðeins upp þegar þú ert búinn að ganga um íbúðina í fimm mínútur?“', resp: '„Já, það er reyndar alltaf miklu mýkra eftir tíu mínútur. Takk fyrir svarið!“' },
            { kind: 'open', label: '„Lýstu muninum á því hvernig hnéð bregst við restina af deginum þegar þú gefur því fimm mínútna mjúkan undirbúning fyrst á móti því að rjúka kalt af stað.“', resp: '„Þegar ég gef því fimm mínútur af hægri liðkun og spyr hvar ég er staddur, þá líður mér eins og einhver hafi smurt alla vélina!! Stífleikinn hverfur og ég er TÍU SINNUM öruggari í hverju skrefi!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Vá… þessar fimm mínútur á undan ráða bókstaflega hvort dagurinn verði snilld eða algjört klúður!! Þetta er eins og að kveikja á ljósunum í höllinni áður en leikurinn hefst!“',
          opts: [
            { kind: 'wrong', label: '„Þá er best að þú vaknir bara klukkutíma fyrr á hverjum morgni og takir langa morgunrútínu.“', resp: '„Klukkutíma fyrr?! Þá sef ég ekkert og hryn aftur — nei takk!“' },
            { kind: 'closed', label: '„Geturðu ekki bara haft stutt teygjuband við rúmið til að minna þig á þetta?“', resp: '„Jú, það er ágæt hugmynd. Sjáumst á eftir!“' },
            { kind: 'open', label: '„Hvað þyrfti að vera í stuttum, skýrum undirbúningi sem þú getur notað bæði heima á morgnana og fyrir hverja krefjandi lotu hérna?“', resp: '„Þrjú atriði eins og flugtaksgátlisti: tveggja mínútna liðkun, þrír djúpir andardrættir og að spyrja sjálfan mig hreint út: ‚Er ég á 60% eða 80% í dag?‘ Áður en ég hleyp af stað!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„FLUGTAKSGÁTLISTI FYRIR HNÉÐ!! Mjúk liðkun, öndun og stöðutékk — ÞETTA VERÐUR BESTI UNDIRBÚNINGUR Í SÖGU FÆRIBANDSINS!!“',
          opts: [
            { kind: 'wrong', label: '„Bara passaðu að nota þetta ekki sem afsökun til að fresta erfiðu verkefnunum, er það ekki?“', resp: '„Afsökun?! Nú fór allur vindurinn úr mér — sleppum þessu bara.“' },
            { kind: 'closed', label: '„Frábært plan fyrir morguninn — góða skemmtun í liðkuninni.“', resp: '„Takk fyrir póstinn, sjáumst bráðum!“' },
            { kind: 'open', label: '„Festum ‚Undirbúa sig‘ inn sem nýtt bjargráð í dag — stutt liðkun og stöðutékk sem eflir næsta verk og léttir álagið.“', resp: '„UNDIRBÚA SIG!! Ég er þegar búinn með tvær mínútur á stofugólfinu — hnéð er mýkra en smjör og við erum KLÁRIR Í DAGINN!!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_short_walk',
      forDays: [5],
      forChallengeId: 'a_d5',
      topic: 'Skilaboð frá Bergi í morgunsárið',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Heyrðu… ég fékk SMS frá Bergi klukkan átta í morgun: ‚Strákarnir eru farnir að spyrja hvort þú ætlir að vera á heilsuhæli til fertugs — í Seoul ’88 mættum við með brotinn þumal!‘ Ég fór úr 1000% bræði út í sjálfan mig niður í algjört tóm á fjórum sekúndum. Ég sit bara frosinn við eldhúsborðið.“',
          opts: [
            { kind: 'wrong', label: '„Ættirðu ekki bara að senda Bergi langt og hreinskilið svar strax núna svo hann viti hvernig þér líður?“', resp: '„Ef ég svara honum akkúrat núna þá sendi ég 400 orð í hástöfum og sé eftir öllu á eftir! Nei takk.“' },
            { kind: 'closed', label: '„Viltu ekki bara slökkva á símanum í dag svo þú þurfir ekki að sjá fleiri skilaboð frá honum?“', resp: '„Jú jú, ég set hann bara í skúffu. Takk fyrir svarið.“' },
            { kind: 'open', label: '„Þegar svona skilaboð lenda í morgunsárið og spennan fer beint í rjáfur — hvað gerist inni í hausnum á þér ef þú situr bara kyrr með símann í hendinni?“', resp: '„Það byrjar risa-spírall! Fyrst ætla ég að hlaupa beint í salinn og sprengja hnéð til að sanna mig, og þremur sekúndum seinna finnst mér ég vera ömurlegasta byrði á jörðinni!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ég er búinn að lesa þetta ‚Seoul ’88‘ SMS tólf sinnum í röð og horfa bara á kaffibollann kólna!“',
          opts: [
            { kind: 'wrong', label: '„Slepptu því bara að hugsa um Berg — einbeittu þér að því að klára daginn hjá okkur.“', resp: '„Auðvelt fyrir þig að segja þegar Bergur er ekki að senda þér SMS um brotna þumla! Gleymdu þessu.“' },
            { kind: 'closed', label: '„Ertu búinn að fá þér morgunmat og kaffi eða ertu bara búinn að stara á símann?“', resp: '„Bara stara á símann… ég fæ mér ristabrauð áður en ég kem. Sjáumst.“' },
            { kind: 'open', label: '„Hvað þarf til að rjúfa svona spíral í hausnum þegar þú ert fastur í honum — ekki með því að hunsa tilfinninguna, heldur breyta um umhverfi í smá stund?“', resp: '„Að henda símanum á eldhúsborðið, rífa upp útidyrnar og labba út í íslenska rokið!! Um leið og kalt loft slær í andlitið og fæturnir hreyfast þá hættir hausinn að snúast eins og þeytivinda!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Í alvöru — fimm mínútna rölt úti án síma virkar eins og að slökkva og kveikja aftur á leikjatölvu þegar hún frýs!!“',
          opts: [
            { kind: 'wrong', label: '„Þú ættir þá kannski að taka hálftíma hraðgöngu núna strax til að brenna burt öllu stressinu?“', resp: '„Hálftíma hraðganga klukkan hálf níu á morgunstíft hné?! Þá mæti ég haltur á hækjum! Nei takk.“' },
            { kind: 'closed', label: '„Er ekki kalt og gott loft úti hjá þér í morgun?“', resp: '„Jú, algjör íslensk súrefnissprengja úti. Takk fyrir spjallið!“' },
            { kind: 'open', label: '„Þegar hausinn er kominn í ofpepp eða sjálfshrun yfir deginum — segðu mér hvað stutt, róleg fimm mínútna ganga án síma gefur þér þegar þú kemur aftur inn.“', resp: '„Þá er eins og ég fái splunkuný spil á hendina!! Allt stressið blæs burt, ég hætti að ætla að hlaupa í salinn í bræði og sé næsta skref kristaltært!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„FIMM MÍNÚTUR ÚT Í ROKIÐ TIL AÐ ENDURRÆSA HAUSINN!! Engin keppni, enginn sími — bara hreint súrefni og ný yfirsýn!!“',
          opts: [
            { kind: 'wrong', label: '„Bara ekki gleyma að taka símann með ef Bergur skyldi senda eitthvað mikilvægt, er það ekki?“', resp: '„Ef ég tek símann með þá les ég bara ‚Seoul ’88‘ aftur úti á stétt! Gleymum þessu.“' },
            { kind: 'closed', label: '„Mjög skynsamlegt — vonandi hjálpar þetta þér að ná ró fyrir daginn.“', resp: '„Takk fyrir póstinn, sjáumst á eftir!“' },
            { kind: 'open', label: '„Tökum ‚Stutta göngu‘ inn sem nýtt bjargráð í dag — fimm mínútur í ferskt loft sem lækkar álag og gefur ferska yfirsýn þegar hugurinn festist.“', resp: '„STUTT GANGA!! Síminn verður eftir á borðinu, ég tek einn rólegan hring um húsið á 60% hraða og mæti með HREINAN HAUS!!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_extra_break',
      forDays: [6],
      forChallengeId: 'a_d6',
      topic: 'Svefnlaus nótt fyrir lokasprettinn',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… ég svaf fjóra tíma í nótt. Hausinn sýndi mér bara endursýningu í hægri mynd af öllum mistökunum mínum og lokaprófinu! Nú er rafhlaðan í 12% og ég er hræddur um að ég springi rétt áður en flautan gellur í lok leiks!“',
          opts: [
            { kind: 'wrong', label: '„Ertu búinn að prófa að drekka tvo sterka kaffibolla og drífa þig bara í gang?“', resp: '„Tvo kaffibolla ofan á fjögurra tíma svefn?! Þá fæ ég skjálfta í hnéð og hleyp beint á vegg á fyrstu lotu! Nei takk.“' },
            { kind: 'closed', label: '„Svefnleysi rétt fyrir lokadag er mjög algengt — þú nærð þér alveg á strik fyrir lokadaginn.“', resp: '„Vonandi… ég dregst bara inn á eftir.“' },
            { kind: 'open', label: '„Þegar þreytan situr svona þungt í þér strax um morguninn, hvað óttastu helst að gerist þegar þú reynir að komast í gegnum daginn?“', resp: '„Að ég sjái engar lausnir, neyði mig samt áfram af gömlu ofurhetjuþrjóskunni og lendi aftur í skuggahorninu rétt fyrir lokadaginn!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Á góðum degi sé ég fjórar leiðir, en í dag finnst mér ég varla hafa bensín í tvær — og ef ég stoppa í miðjum degi finnst mér eins og ég sé að gefa eftir í úrslitaleik!“',
          opts: [
            { kind: 'wrong', label: '„Heldurðu ekki að það sé best að sleppa bara deginum í dag og geyma alla orkuna fyrir lokaprófið?“', resp: '„Sleppa heilum degi rétt fyrir lokadag?! Þá mæti ég stífur og með brjálað samviskubit! Nei takk.“' },
            { kind: 'closed', label: '„Manstu ekki hvað þú sagðir um að leikhlé í handbolta væru hluti af leiknum?“', resp: '„Jú jú, auðvitað man ég það. Takk fyrir áminninguna.“' },
            { kind: 'open', label: '„Skoðum þetta eins og langan leik á erfiðum degi: lýstu muninum á því að keyra út orkuna á tuttugu mínútum á móti því að setja inn eitt auka leikhlé mitt í deginum.“', resp: '„Á EM tekur þjálfarinn ALLTAF auka leikhlé þegar liðið er þreytt svo við höldum út allar 60 mínúturnar!! Það er ekki uppgjöf — það er SNILLDAR-LEIKSTJÓRN til að vinna lokamínúturnar!!“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„AUKA LEIKHLÉ TIL AÐ KLÁRA ALLAR 60 MÍNÚTURNAR!! Þannig safnar hausinn kröftum í stað þess að tæmast í fyrri hálfleik!!“',
          opts: [
            { kind: 'wrong', label: '„Passaðu bara að sofna ekki í leikhléinu ef þú ert svona þreyttur í dag.“', resp: '„Haha, rosalega fyndið… ég þarf leikplan, ekki uppistand.“' },
            { kind: 'closed', label: '„Viltu ekki bara taka þér stutta hvíld áður en við byrjum seinni hluta dagsins?“', resp: '„Jú, ég geri það sennilega. Sjáumst!“' },
            { kind: 'open', label: '„Ef þú gefur þér leyfi til að taka eitt skýrt auka leikhlé í dag þegar þreytan bítur — hvernig hjálpar það þér bæði í dag og inn í lokaprófið?“', resp: '„Þá þarf ég ekki að panika þótt rafhlaðan sé lág í morgun — ég fæ auka lotu á rólegum, öruggum takti og geng beinn í baki inn í lokadaginn!!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„EITT SKÝRT AUKA LEIKHLÉ ÞEGAR ÞREYTAN BÍTUR — ÞAÐ ER 100% KAPTEINSSTJÓRN!! …nei, 70% yfirveguð kapteinsstjórn!!“',
          opts: [
            { kind: 'wrong', label: '„Eigum við þá bara að nota það til að bæta við þyngri æfingum í leiðinni?“', resp: '„Nei takk! Við höldum rétta hraðanum — engin þyngdarvitleysa lengur!“' },
            { kind: 'closed', label: '„Geggjað viðhorf — taktu því rólega í morgun og sjáumst svo.“', resp: '„Takk fyrir póstinn, sjáumst bráðum!“' },
            { kind: 'open', label: '„Bætum ‚Auka leikhléi‘ inn sem lokabjargráðinu þínu í dag — gefur þér andrými og kraft til að ná auka lotu þegar dagurinn er þungur.“', resp: '„AUKA LEIKHLÉ!! Nú er rafhlaðan strax komin upp í 65% — við tökum daginn af yfirvegun og krafti!!“' }
          ]
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 5. MÁLSVÖRN (CMOP-E Advocacy — 2 tækifæri)
  // --------------------------------------------------------------------------
  advocacyOpts: [
    {
      id: 'adv_bergur', unlockDay: 2, targetDay: 5, targetChallengeId: 'a_d5', icon: '🏟️',
      title: 'Málsvörn: símtalið við Berg',
      sub: 'Farið yfir símtalið við Berg svo Arnar geti sjálfur sagt honum hvar mörkin liggja. Mýkir Pressudag frá Bergi.',
      consentAsk: '„Arnar, viltu fara yfir símtalið við Berg með mér, svo þú vitir hvað þú vilt segja næst?“',
      acceptResp: '„…Ókei. Förum yfir þetta! Ég vil geta talað við Berg án þess að bogna!“',
      rejectResp: '„Ekki í kvöld, sko. Ég get ekki hugsað um Berg núna.“',
      minTrust: 48, trustGain: 6, mohoBoost: { comm: 3, env: 3 }
    },
    {
      id: 'adv_faeriband', unlockDay: 3, targetDay: 7, targetChallengeId: 'a_d7', icon: '🏥',
      title: 'Stigvaxandi endurkomuáætlun til Færibandsins',
      sub: 'Sendir skriflega iðjuþjálfunarskýrslu um álagsstýringu og skýr leikhlé — lækkar álag og HP á Lokaprófi (Dagur 7)!',
      consentAsk: '„Ég vil senda yfirmanni Færibandsins rökstudda áætlun um stigvaxandi endurkomu með skýrum leikhléum fyrir hnéð — líst þér á það?“',
      acceptResp: '„GEÐVEIKT!! Að kerfið sjái loksins að leikhlé séu SNILLD en ekki leti — JÁ TAKK!!“ (+5% Traust! Lokapróf Dags 7 verður sanngjarnara!)',
      rejectResp: '„Yfirmaðurinn hlustar ekki á aðlögunarbeiðni þegar traustið í meðferðinni er lágt — styrktu sambandið fyrst!“',
      minTrust: 52, trustGain: 5, mohoBoost: { proc: 3, env: 4 }
    }
  ],

  // --------------------------------------------------------------------------
  // 6. 7 DAGLEGAR ÁSKORANIR (HP 240→650, gild ruleType án max2)
  // --------------------------------------------------------------------------
  // Nýja spilaborðið (js/engine/table_v4.js): eigin spil og markmið, [reitur, tala] eða reitur. Sjá js/data/table_v4_tolur.js
  bord4: {
    lif: [54, 56, 69, 71, 69, 73, 77],          // líf áskorunar á degi 1–7, stillt í hermi
    bjargrad: { tool_short_pause: [1, 2, 3, 4, 5, 6, 7], tool_quiet_corner: [2, 5], tool_cool_stretch: [3, 4], tool_prep_up: [4], tool_short_walk: [5, 6, 7], tool_extra_break: [6, 7] },   // í hvaða áskorunum hvert bjargráð á við
    spil: { arnar_check: ['G', 8], arnar_warmup: ['P', 5], arnar_captain_break: ['G', 10], arnar_cold_break: ['H', 6], arnar_fresh_air: ['H', 5] },
    markmid: { ar_walk: 'H', ar_knee: 'P', ar_sleep: 'G', ar_hall: 'G', ar_bounds: 'P' },
    erfidur: { svid: 'mot', plus: 3 }              // dagur 4: Gera-spil í þessu sviði eru þyngri
  },
  dailyChallenges: [
    {
      id: 'a_d1', day: 1, name: 'Fyrsti dagurinn — engin keppni', art: 'pacing', hp: 240, ruleType: 'none', cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun: Fyrsti dagurinn (engin mínus-regla — æfðu jafnan takt án þess að sprengja hnéð).',
      rule: 'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
      intro: '„1000% ORKA — nei bíddu, þú sagðir ‚engin keppni‘! Ókei, 70% YFIRVEGUÐ MEISTARAORKA!! LÁTUM FLAUTUNA GJALLA!!“'
    },
    {
      id: 'a_d2', day: 2, name: 'Opin æfing í íþróttahúsinu', art: 'group', hp: 310, ruleType: 'needCalm', strainExtra: 14, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun á morgun: Opin æfing í salnum (læti og kapp = +14% álag á blöndur án Ró-spils 🌿).',
      rule: 'Hávaði & liðspressa í salnum: +14% álag á blöndur sem innihalda ekki Ró-spil (🌿)!',
      intro: '„OPIN ÆFING Í SALNUM!! Strákarnir eru mættir, Bergur er með flautuna — ég verð að anda eins og munkur svo ég hlaupi ekki inn á línuna!!“'
    },
    {
      id: 'a_d3', day: 3, name: 'Eftirmálar símtalsins: „Allt í 100%!“', art: 'checklist', hp: 330, ruleType: 'noRush', strainExtra: 18, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun á morgun: Eftirmálar símtals Bergs (ofkeyrsla = 2+ Aðalverk ⚡ saman kosta +18% auka álag!).',
      rule: 'Ofmetnaður eftir símtal Bergs: 2+ Aðalverk (⚡) í sömu blöndu kosta +18% auka álag!',
      intro: '„‚SEOUL ’88!!‘ hljómar ennþá eins og lúðrasveit í hausnum á mér — ef ég tek tvö stór verk í einu þá springur krossbandið út um gluggann!!“'
    },
    {
      id: 'a_d4', day: 4, name: 'Stífur í hné í morgun', art: 'stretch', hp: 420, ruleType: 'needPrep', cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun á morgun: Stífur í hægra hné (Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings 🔧!).',
      rule: 'Kalt og stíft hné: Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings (🔧)!',
      intro: '„Hægra hnéð er eins og ryðgaður frystikistulás í morgun — FYRST undirbúningur og smurning, SVO vinna!!“'
    },
    {
      id: 'a_d5', day: 5, name: '„Þú ert að bregðast liðinu“ (Bergur)', art: 'shield', hp: 490, ruleType: 'halfCool', startLoadExtra: 15, cmopLens: 'env',
      previewHint: '🏠 Félagsumhverfi á morgun: Pressudagur frá Bergi (+15% upphafsálag, Ró kælir helming & engin kæling milli lota — Málsvörn hjálpar!).',
      rule: 'Þjálfarapressa: +15% upphafsálag, Ró (🌿) kælir helming & engin kæling milli lota!',
      intro: '„Skilaboðin frá Bergi um brotna þumla í Seoul komu klukkan átta… púlsinn er strax á 130, nú reynir á bremsuna!!“'
    },
    {
      id: 'a_d6', day: 6, name: 'Svefnlaus nótt & „gömlu mistökin“', art: 'rest', hp: 540, ruleType: 'smallHand', strainExtra: 8, cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun á morgun: Svefnlaus nótt (bara 4 spil á hendi & +8% auka álag á leik!).',
      rule: 'Þreyta & ofhugsun: bara 4 spil á hendi (5 eftir sigurdag) & +8% auka álag á leik!',
      intro: '„Fjórir tímar í svefn og rafhlaðan rauð… en við tökum þetta á hreinni leikstjórn, engin panik!!“'
    },
    {
      id: 'a_d7', day: 7, name: 'Lokapróf: Fullur dagur á eigin hraða', art: 'walk', hp: 650, ruleType: 'escalate', escalateSteps: [0, 6, 12, 18], cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun á morgun: Lokapróf — fullur dagur á eigin hraða (álag stigmagnast: +0% → +6% → +12% → +18%).',
      rule: 'Fullur dagur á eigin forsendum: +0% → +6% → +12% → +18% álag yfir loturnar!',
      intro: '„ÚRSLITADAGURINN Á FÆRIBANDINU!! Álagið stigmagnast með hverri lotu — NÚ SÝNUM VIÐ 70% YFIRVEGUN OG 100% HJARTA!!“'
    }
  ],

  // --------------------------------------------------------------------------
  // 7. BAKSLAGSSAMTÖL (2 stk., tengd raunverulegum copingTools & coreCards!)
  // --------------------------------------------------------------------------
  relapseScenarios: [
    {
      emotionTag: '💥 ALGJÖRT HRUN (ÚR 1000% BEINT Í SKUGGAHORNIÐ)',
      mood: 'anxious',
      monologue: '„…ÞAÐ ER BÚIÐ. ÉG EYÐILAGÐI ALLT!! Í morgun var ég 1000% viss um að ég gæti keyrt þetta í gegn eins og súperhetja — og svo kom EINN kippur í hægra hnéð og nú er ferillinn búinn, lífið búið… hendið bara Henson-gallanum mínum í næsta gám, ég er rúst fyrir allt liðið!!“',
      options: [
        {
          tier: 'worst',
          label: '„Þú verður bara að harka þetta af þér og bæta við fleiri æfingum til að sýna bæði þér og Bergi að þú ræður við þetta.“',
          resp: '„Já… ég reyndi akkúrat það og endaði á gólfinu í skuggahorninu. Hlustaðirðu bókstaflega ekkert?“',
          trustDelta: -8
        },
        {
          tier: 'good',
          label: '„Tökum kælingu og létta teygju strax um leið og spennan í hnénu byrjar að byggjast upp.“',
          resp: '„…Ókei, já. Klakapokinn bregst mér aldrei. Kælum þetta niður.“',
          trustDelta: 3,
          toolId: 'tool_cool_stretch',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Tökum ‚kalt leikhlé‘: 5 mínútur í rólegu horni þegar pressan rýkur upp.“',
          resp: '„BÍDDU — ÞÚ MEINAR AÐ FERILLINN SÉ EKKI BÚINN?! KALT LEIKHLÉ Í RÓLEGU HORNI?! RÉTTU MÉR KLAKAPOKANN, VIÐ EIGUM ENNÞÁ SEINNI HÁLFLEIK!! …ókei, rólegur Arnar. Já, þetta er snilld!“',
          trustDelta: 6,
          toolId: 'tool_quiet_corner',
          cardId: 'arnar_cold_break'
        }
      ]
    },
    {
      emotionTag: '😭 DRAMATÍSKT SJÁLFSHRUN EFTIR EITT MISTAK',
      mood: 'gruff',
      monologue: '„Þetta var 1000% FULLKOMIÐ í tuttugu sekúndur og svo fór EITT skref úrskeiðis!! EITT!! Það er búið með mig — ég á ekki einu sinni skilið að ganga í Henson-galla lengur, ég er bara þung byrði á öllum í húsinu…“',
      options: [
        {
          tier: 'worst',
          label: '„Sleppum öllu plani og takti í bili — gerðu bara það sem þér dettur í hug næst þegar þú mætir í salinn.“',
          resp: '„Án plans rýk ég beint á vegg á fimmtu sekúndu!! Nei takk.“',
          trustDelta: -8
        },
        {
          tier: 'good',
          label: '„Stoppum í smá stund og kælum hnéð vandlega áður en við höldum áfram með daginn.“',
          resp: '„Já… það slær allavega á mesta eldinn í bæði hnénu og hausnum.“',
          trustDelta: 3,
          toolId: 'tool_cool_stretch',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Stutt ganga út í ferskt loft til að rjúfa hrunið og eitt skref í einu.“',
          resp: '„ÚT Í FERSKT LOFT OG EITT SKREF Í EINU — ÉG RÍS AFTUR UPP ÚR ÖSKUNNI!! …ókei, fyrirgefðu, smá ofpepp. En já, þetta bjargar hausnum á mér!“',
          trustDelta: 6,
          toolId: 'tool_short_walk',
          cardId: 'arnar_fresh_air'
        }
      ]
    }
  ],

  mismatchComplaints: {
    mohostHigh: '„EKKERT MÁL, 1000% ORK— …ÚFF, NEI, HNÉÐ OG HAUSINN ÖSKRUÐU BÆÐI STOPP!! Of þungt akkúrat núna!“',
    social: '„Úff… einn í grafarþögn?! Ég visna alveg niður án fólks — mig vantar hópinn og lífið!“',
    interest: '„Ég skal reyna eins og meistari — en satt best að segja kveikir þetta nákvæmlega 0% í mér; mig vantar hreyfingu og félagsskap!“'
  },

  // --------------------------------------------------------------------------
  // 8. 3. BAKSLAG: KRÍSUSAMTAL (3 skref + getCrisisTalk kvíslun)
  // --------------------------------------------------------------------------
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„…Þetta er búið. Þrisvar sinnum á sömu vikunni hrundi ég úr 1000% beint á gólfið. Flautan er búin að gjalla, leikurinn er tapaður og ég er bara byrði á liðinu. Hendið Henson-gallanum mínum í gám — ég fer heim.“',
      opts: [
        { ok: false, label: '„Ekki gefast upp svona auðveldlega Arnar — þú þarft bara að harka þetta af þér næst og sýna hvað þú getur!“' },
        { ok: true,  label: '„Þú þarft ekki að vera ósigrandi — álagið var of hátt og það var mitt að laga. Gefðu mér fimm mínútur.“' },
        { ok: false, label: '„Hendum allri álagsstýringu út úr glugganum og tökum bara létt spjall í kaffinu næst.“' }
      ]
    },
    {
      mood: 'anxious',
      text: '(Arnar nemur staðar við hurðina með íþróttatöskuna í hendinni — allt hávaðasama peppið er horfið.) „Fimm mínútur. En segðu mér hreint út — af hverju ætti ég að mæta þegar ég brotna í þúsund mola við fyrsta mistak?“',
      opts: [
        { ok: false, label: '„Gleymdu íþróttunum í bili og finndu þér eitthvað allt annað að gera heima í rólegheitum.“' },
        { ok: false, label: '„Bíðum bara rólegir þangað til hægra hnéð er orðið 100% eins og það var fyrir meiðslin.“' },
        { ok: true,  label: '„Af því þú átt þína gleði í bæði ballettinum og hópnum — mistök þýða bara að við stillum næsta leikhlé.“' }
      ]
    },
    {
      mood: 'thinking',
      text: '(Hann lætur íþróttatöskuna síga niður á gólfið.) „…Ókei. Segjum að það sé seinni hálfleikur næst. Hvernig veit ég að ég fer ekki beint aftur í skuggahornið við fyrsta mistak?“',
      opts: [
        { ok: true,  label: '„Þú þarft ekki að vera einn í þessu — um leið og þú finnur spennuna koma tökum við pásu og breytum planinu strax.“' },
        { ok: false, label: '„Ég lofa þér því að næsti dagur verður bara léttur og þægilegur svo þú þurfir ekkert að stressa þig.“' },
        { ok: false, label: '„Ég tek bara við stjórninni og ákveð hvert einasta skref fyrir þig svo þú þurfir ekki að spá í því.“' }
      ]
    }
  ],
  getCrisisTalk: (S) => {
    const hasBallet = !!(S && S.coreProjectUnlocked);
    return CLIENT_ARNAR.crisisTalk.map((st, idx) => {
      if (idx !== 1 || hasBallet) return st;
      return {
        ...st,
        opts: st.opts.map(o => o.ok
          ? { ...o, label: '„Af því viljinn þinn og liðsheildin eru raunveruleg — mistök þýða bara að við stillum næsta leikhlé.“' }
          : o
        )
      };
    });
  },

  // --------------------------------------------------------------------------
  // 9. LÆKNATILVÍSUN (CRT skjábréf áður en 1. viðtal hefst)
  // --------------------------------------------------------------------------
  referral: {
    from: 'Dr. Einar P., íþrótta- og bæklunarlæknir (Íþróttamiðstöð / Heilsugæsla)',
    icd: 'ICD-10: S83.5',
    urgency: 'Forgangur: Venjulegur (Biðlisti Færibandsins: 14 vikur)',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: '24 ára kk., fyrrverandi deildarleikmaður í handbolta, s/p rof á fremra krossbandi (ACL) í hægra hné fyrir 6 mánuðum. Endurtekin ofálagsbakslög vegna óstýrðrar álagsaukningar („allt eða ekkert“ mynstur), skorts á sjálfsstjórn við hreyfingu og bráðs tilfinningalegs hruns við mistök. Sterkur vilji og góð félagsleg færni, en á erfitt með að setja mörk gagnvart þjálfara og liðsfélögum. Óskað er eftir iðjuþjálfunarmati (MOHO/COPM), álagsstýringu og endurbyggingu jafnvægis í daglegu lífi.'
  },

  // --------------------------------------------------------------------------
  // 10. EINSTAKLINGSBUNDIN SPIL (6 stk.: kjarnaverkefni + 3 core + 2 bjargráð)
  // --------------------------------------------------------------------------
  coreCards: {
    arnar_ballet: {
      id: 'arnar_ballet', art: 'music', name: '★ Ballett: Fyrsti tíminn við stöng', type: 'core', cost: 2, base: 26, load: 40, roleHint: 'work', tag: '✨ Kjarna', shortStat: '★26 • 1/3',
      desc: 'Einstaklingsbundin kjarnaiðja Arnars! Þung í byrjun en léttist með hverju skrefi.', domain: 'vol', isCore: true,
      group: 'core', clientId: 'arnar', catKey: 'KJARNAIÐJA', catVal: 'Arnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin kjarnaiðja Arnars (Andleg vídd í CMOP-E): ballettinn gefur honum jafnvægi, tónlist og hópgleði án högga og ofkeyrslu.'
    },
    arnar_check: {
      id: 'arnar_check', art: 'checklist', name: '★ Stöðutékk & hraðamæling', type: 'core', cost: 1, base: 22, load: 26, roleHint: 'work', tag: 'Úrvinnsla', shortStat: '★22 • Úrvinnsla',
      desc: 'Þjálfar bremsuna í hausnum: metur stöðu hnésins í rauntíma áður en kappið tekur yfir!', domain: 'proc', isCore: true,
      group: 'core', clientId: 'arnar', catKey: 'KJARNAIÐJA', catVal: 'Arnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin álagsstýring Arnars: byggir beint upp veikasta sviðið (MOHOST Úrvinnsla: R) með því að bremsa áður en ofálag verður.'
    },
    arnar_warmup: {
      id: 'arnar_warmup', art: 'group', name: '★ Hópupphitun á eigin forsendum', type: 'core', cost: 1, base: 18, load: 14, draw: 1, roleHint: 'prep', tag: 'Umhverfi', shortStat: '★18 • +1 spil',
      desc: 'Mæta í salinn með hópnum án þess að elta hraða annarra.', domain: 'env', isCore: true,
      group: 'core', clientId: 'arnar', catKey: 'KJARNAIÐJA', catVal: 'Arnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin umhverfisaðlögun Arnars: gerir honum kleift að njóta félagsskapar í íþróttahúsinu án þess að láta liðspressuna taka völdin.'
    },
    arnar_captain_break: {
      id: 'arnar_captain_break', art: 'shield', name: '★ Leikhlé kapteins', type: 'core', cost: 2, base: 34, load: 34, roleHint: 'work', tag: 'Mörk', shortStat: '★34 • Samskipti',
      desc: 'Stóra mörkaprófið! Að biðja hreint út um pásu fyrir framan liðið og Berg skilar risastórum framförum.', domain: 'comm', isCore: true,
      group: 'core', clientId: 'arnar', catKey: 'KJARNAIÐJA', catVal: 'Arnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið hámark Arnars: nýtir leiðtogahlutverkið og Samskiptafærnina til að setja heilbrigð mörk án þess að leika ósigrandi hetju.'
    },
    arnar_cold_break: {
      id: 'arnar_cold_break', art: 'stretch', name: '🧊 Kalt leikhlé', type: 'core', base: 10, load: -26, roleHint: 'calm', tag: 'Bjargráð', shortStat: '★10 • -26% álag',
      desc: '5 mínútur í rólegu horni með kælingu á hægra hné þegar pressan rýkur upp.', domain: 'mot', isCore: false, isCopingCard: true,
      group: 'core', clientId: 'arnar', catKey: 'BJARGRÁÐ', catVal: 'Arnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Arnars: stöðvar ofálagsbakslag strax áður en hægra hnéð bólgnar.'
    },
    arnar_fresh_air: {
      id: 'arnar_fresh_air', art: 'walk', name: '🚶 Út í ferskt loft', type: 'core', base: 9, load: -24, roleHint: 'calm', tag: 'Bjargráð', shortStat: '★9 • -24% álag',
      desc: 'Stutt ganga út undir bert loft án síma til að rjúfa sjálfshrun eftir mistök.', domain: 'pat', isCore: false, isCopingCard: true,
      group: 'core', clientId: 'arnar', catKey: 'BJARGRÁÐ', catVal: 'Arnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Arnars: rýfur spíralinn úr 1000% í núll og endurstillir daglega rútínu.'
    }
  },

  // --------------------------------------------------------------------------
  // 11. DAGSÓGNIR (Dagar 1–7) & MINNISBLÖÐ YFIRMANNS (7-staka fylki)
  // --------------------------------------------------------------------------
  threats: {
    1: [
      { id: 'clutter', icon: '📣', title: '„1000% ORKA!“ ofpepp!', desc: 'Í lok lotu: +20% álag nema þú haldir þínum eigin hraða!', dmgLoad: 20 },
      { id: 'pain', icon: '🦵', title: 'Þrumukippur í hægra hné!', desc: 'Í lok lotu: +24% álag nema þú spilir kæli- eða hvíldarspili!', dmgLoad: 24 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 1!', desc: 'Náðu Dagsmarkmiðinu til að opna fyrstu kjarnaiðju Arnars!', dmgLoad: 0 }
    ],
    2: [
      { id: 'clutter', icon: '🏟️', title: 'Flautan gellur í salnum!', desc: 'Í lok lotu: +24% álag nema þú verjir umhverfið / mörkin!', dmgLoad: 24 },
      { id: 'pain', icon: '🔥', title: 'Hitastig rýkur upp í hnénu!', desc: 'Í lok lotu: +26% álag nema þú spilir Ró-spili!', dmgLoad: 26 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 2!', desc: 'Kláraðu daginn áður en Bergur hringir!', dmgLoad: 0 }
    ],
    3: [
      { id: 'clutter', icon: '📞', title: '„Í SEOUL ’88…“ bergmálar!', desc: 'Í lok lotu: +26% álag nema þú haldir þínu skipulagi!', dmgLoad: 26 },
      { id: 'pain', icon: '💥', title: 'Ofhröð vending á æfingu!', desc: 'Í lok lotu: +28% álag nema þú spilir kælispili!', dmgLoad: 28 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 3!', desc: 'Byggðu upp bremsuna fyrir miðvikuna!', dmgLoad: 0 }
    ],
    4: [
      { id: 'clutter', icon: '🏥', title: 'Áfangaúttekt á Færibandinu!', desc: 'Í lok lotu: +28% álag nema þú haldir skýru skipulagi!', dmgLoad: 28 },
      { id: 'pain', icon: '🧊', title: 'Ryðgaður stífleiki í krossbandi!', desc: 'Í lok lotu: +30% álag nema þú spilir Ró- eða undirbúningsspili!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 4!', desc: 'Hálfnaður með vikuna — finndu flæðið!', dmgLoad: 0 }
    ],
    5: [
      { id: 'clutter', icon: '📱', title: '„Seoul ’88“ SMS frá Bergi!', desc: 'Í lok lotu: +28% álag nema þú setjir mörk og haldir ró!', dmgLoad: 28 },
      { id: 'pain', icon: '😰', title: 'Hrun beint í skuggahornið!', desc: 'Í lok lotu: +30% álag nema þú róir hugann!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 5!', desc: 'Stór áfangi í sjálfstjórn næst þegar þið hittist!', dmgLoad: 0 }
    ],
    6: [
      { id: 'clutter', icon: '🌀', title: 'Svefnleysi & endursýning mistaka!', desc: 'Í lok lotu: +30% álag nema þú náir skýrum takti!', dmgLoad: 30 },
      { id: 'pain', icon: '😴', title: 'Rafhlaðan í 12% fyrir lokadag!', desc: 'Í lok lotu: +32% álag nema þú verjir hvíldina!', dmgLoad: 32 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 6!', desc: 'Undirbúðu stokkinn fyrir lokadaginn!', dmgLoad: 0 }
    ],
    7: [
      { id: 'clutter', icon: '🏥', title: 'Lokaúttekt Færibandsins!', desc: 'Í lok lotu: +32% álag nema þú sýnir skýra álagsstýringu!', dmgLoad: 32 },
      { id: 'pain', icon: '🔥', title: 'Úrslitapróf: Allt á fullu í einu!', desc: 'Í lok lotu: +34% álag nema þú haldir eigin hraða!', dmgLoad: 34 },
      { id: 'final', icon: '🎓', title: 'ÚTSKRIFTARHÖND (DAGUR 7)!', desc: 'Síðasta lota Arnars á Færibandinu — allt undir!', dmgLoad: 0 }
    ]
  },
  memos: (name, S) => [
    `🏥 YFIRMAÐUR til ${name}: „Ný tilvísun: Arnar (24), handboltamaður með krossbandaslit. Hann hrópaði ‚1000% ORKA!‘ á móttökuna þegar hann skráði sig inn — skilaðu MOHOST A/F (≥2 F), COPM +2,0 og 3 unnum dögum innan 7 daga.“`,
    `🏥 YFIRMAÐUR til ${name}: „Biðlistinn stækkar — passaðu að Arnar sprengi ekki krossbandið á biðstofunni áður en tölurnar ná upp!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3: Hann peppaði þrjá aðra skjólstæðinga á ganginum eins og fyrir bikarúrslit — en af hverju er Úrvinnslufærnin samt ennþá rauð í skýrslunni?“`,
    (S && S.coreProjectUnlocked)
      ? `🏥 YFIRMAÐUR til ${name}: „Áfangaúttekt! Heyrði ég rétt að handboltamaðurinn sé farinn að æfa ballett og kalla sig ‚mjúkan svan‘ í meðferðinni?! Vertu viss um að tölurnar skili sér!“`
      : `🏥 YFIRMAÐUR til ${name}: „Áfangaúttekt! Hálfnaður með dagana sjö — vertu viss um að framfarirnar skili sér í skýrsluna.“`,
    `🏥 YFIRMAÐUR til ${name}: „Bara 3 dagar eftir á Arnari. Næsti skjólstæðingur er þegar bókaður!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 af 7! Til útskriftar þarf MOHOST A/F (≥2 F), COPM +2,0 og minnst 3 unna daga. Annars veit enginn hvernig þetta fer.“`,
    `🚨 YFIRMAÐUR til ${name}: „SÍÐASTI DAGUR ARNARS (7/7)! Í dag ræðst hvort hann útskrifast eða fer heim með framhaldið óskrifað!“`
  ],

  // --------------------------------------------------------------------------
  // 12. FYRSTA VIÐTAL (3 spurningar = 6 MOHOST-svið; 100% best opnar Ballett!)
  // --------------------------------------------------------------------------
  interviewQs: [
    {
      id: 'q_day',
      q: '„Hvernig hefur venjulegur dagur litið út hjá þér undanfarið?“',
      a: '„BARAAAA STÓRKOSTLEGUR!! Ég vakna á 110%, reima á mig skóna og mæti í salinn eins og fyrir EM-úrslitaleik!! …Eða ókei, daginn eftir er ég reyndar gjörsamlega dauður í sófanum til sjö um kvöldið eins og útbrunnin síld — EN um leið og Bergur þjálfari öskrar ‚ARNAR!‘ þá stekk ég strax upp í 1000% aftur!!“',
      clue: '📐 Sveiflur milli ofkeyrslu og algjörs orkuleysis í sófanum (Iðjumynstur: I) + liðspressa og kröfur frá Bergi í salnum ýta honum yfir mörkin (Umhverfi: I).',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Ég held að það væri skynsamlegast að þú hættir alveg að mæta í íþróttahúsið þar til hnéð er orðið 100% og fylgir bara plani einn heima.“',
          trust: -12, mood: 'gruff',
          resp: '„HÆTTA AÐ MÆTA?! Sitja einn heima eins og pottaplanta?! Þú skilur greinilega NÁKVÆMLEGA EKKERT hvernig lið virkar!!“',
          fb: '⚠️ -12% Traust — Að slíta hann frá hópnum lokaði strax á samtalið; hann þarf jafnvægi, ekki einangrun.'
        },
        {
          tier: 'good',
          label: '„Þú ferð semsagt úr fullri keyrslu beint í sófann — hvernig líta svefninn og hvíldardagarnir út hjá þér?“',
          trust: 2, mood: 'thinking',
          resp: '„Svefninn er algjör rússíbanareið! Ef ég klikka á einni æfingu vaki ég til fjögur í skuggahorninu og reyni svo að bæta það upp með tvöfaldri ofurlotu næsta dag!“',
          fb: '✓ +2% Traust — Staðfesti sveiflur í Iðjumynstri (I), en kannaði ekki umhverfispressuna í salnum.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'good',
          label: '„Hvaða áhrif hefur Bergur og stemningin í salnum á þig þegar þú ætlar að fara rólega?“',
          trust: 2, mood: 'thinking',
          resp: '„Strákarnir eru bestir í heimi — EN um leið og Bergur blæs í flautuna og byrjar á ‚Í Seoul ’88…‘ þá finnst mér ég ekki mega taka einn einasta vatnssopa!“',
          fb: '✓ +2% Traust — Staðfesti áhrif félagsumhverfis (I), en skoðaði ekki óreglulegu hvíldarrútínuna.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'best',
          label: '„Skoðum bæði þessar sveiflur í rútínunni þinni og hvað í salnum fær þig til að fara yfir mörkin.“',
          trust: 4, mood: 'interested',
          resp: '„…Já, vá, þú hittir beint í mark. Ég á bókstaflega enga millistillingu — bara 1000% sprengju eða algjört hrun í sófanum! Og þegar Bergur byrjar á ‚Á Ólympíuleikunum ’88…‘ þá gleymi ég alveg að bremsa!“',
          fb: '✓ +4% Traust — Skýr og dómhörkulaus nálgun! Staðfesti bæði Iðjumynstur (I) og Umhverfi (I).',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'q_goodday',
      q: '„Hvernig bregst hægra hnéð við hreyfingu núna — og hvernig finnurðu hvenær þú ert kominn nálægt mörkunum?“',
      a: '„HNÉÐ ER Á METLEIÐ TIL BATA!! Ég elska að hreyfa mig í góðum hóp, svitna og vera í stuði!! …Okei, reyndar gefur hægra hnéð stundum eftir ef ég sný mér of hratt og verður eins og brennandi steinn þegar ég keyri of lengi — EN ég er 100% með þetta!“',
      clue: '🔧 Hægra hné (krossband) þolir ekki snöggar vendingar eða óstýrt álag (Hreyfifærni: R) og hann á erfitt með að meta mörk og bremsa í rauntíma (Úrvinnsla: R). Áhugamál: Hreyfing og Félagsstarf.',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Þú ert nú reyndur íþróttamaður og þekkir þetta — áttu ekki bara að harka smá stífleika í hnénu af þér á æfingum?“',
          trust: -12, mood: 'gruff',
          resp: '„HARKA AF MÉR?! Ég prófaði einmitt ‚Seoul ’88-aðferðina‘ síðast og lá í þrjár vikur með poka af frosnum baunum!! Hljómarðu alveg eins og Bergur?!“',
          fb: '⚠️ -12% Traust — Að ýta undir „harka af sér“-hugsunina ýtir beint undir krossbandabakslag!'
        },
        {
          tier: 'good',
          label: '„Þegar þú ert á fullu í æfingu, hvernig meturðu hvenær þú átt að stoppa áður en hnéð stífnar?“',
          trust: 2, mood: 'thinking',
          resp: '„Satt best að segja… þá fatta ég það yfirleitt um það bil tíu mínútum EFTIR að það er orðið of seint! Heilinn minn hefur bara einn gír: ÁFRAM!“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Úrvinnslufærni (R), en kannaði ekki hreyfigetu hnésins.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'good',
          label: '„Hvaða hreyfingar eru erfiðastar fyrir hægra hnéð þitt akkúrat núna á þessu stigi?“',
          trust: 2, mood: 'thinking',
          resp: '„Allar snöggar vendingar og harðar lendingar — krossbandið öskrar strax og gefur eftir eins og laus gír!“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Hreyfifærni (R), en fór ekki dýpra í ákvarðanatökuna.',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'best',
          label: '„Skoðum bæði hvernig hnéð bregst við og hvenær þú tekur leikhlé áður en það stífnar.“',
          trust: 4, mood: 'interested',
          resp: '„…Já, vá. Hnéð þolir alls ekki snöggar vendingar ennþá — og ég er eins og sportbíll með 500 hestöfl og ENGAR BREMSUR þegar ég kemst á flug!“',
          fb: '✓ +4% Traust — Frábær yfirsýn! Staðfesti bæði Úrvinnslufærni (R), Hreyfifærni (R) og íþróttahlutverkið.',
          reveals: [{ type: 'mohost', key: 'proc' }, { type: 'mohost', key: 'mot' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'q_people',
      unlocksCoreProject: true,
      q: '„Hvernig líður þér í kringum liðið núna þegar þú getur ekki spilað á fullu — og hvað gefur þér mesta löngun til að hreyfa þig?“',
      a: '„STRÁKARNIR ERU MITT ALLT!! Ég elska að peppa liðið og halda uppi stemningunni á 1000%!! …En ef ég á að vera alveg hreinskilinn… þá þori ég bókstaflega ekki að segja þeim þegar ég er búinn á því. Ef ég er ekki sá háværi og ósigrandi, hver er ég þá eiginlega í hópnum?“',
      clue: '💬 Hlýr, opinn og nærist í hópi (group; Samskipti: A, Hvatning: A), en á erfitt með að sýna veikleika gagnvart liðinu og felur eitthvað sem hann nýtur utan handboltans.',
      mood: 'anxious',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Þú vilt væntanlega ekki að Bergur og strákarnir í liðinu haldi að þú sért orðinn linur og þolir ekkert lengur?“',
          trust: -12, mood: 'gruff',
          resp: '„…Einmitt. Ég vissi það. Gleymum þessu bara — ég brosi bara og segist vera á 100% eins og venjulega.“',
          fb: '⚠️ -12% Traust — Þú spilaðir inn á skömmina og lokaðir alveg á hreinskilnina!'
        },
        {
          tier: 'good',
          label: '„Hvað heldurðu að gerist ef þú segir strákunum hreint út að þú þurfir pásu?“',
          trust: 2, mood: 'thinking',
          resp: '„Ég brosi bara ennþá breiðar og tala ennþá hærra svo enginn sjái hvað ég er skíthræddur um að missa sætið mitt í hópnum!“',
          fb: '✓ +2% Traust — Staðfesti styrkleika og hindrun í Samskiptum (A), en kannaði ekki hvatninguna.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Hvað kveikir samt mesta drifkraftinn í þér þessa dagana þegar þú ert utan vallar?“',
          trust: 2, mood: 'interested',
          resp: '„Að hreyfa mig í góðum hóp og finna eldinn í líkamanum — ég þrái það bara án þess að brjóta mig niður í þúsund mola!“',
          fb: '✓ +2% Traust — Staðfesti mikla Hvatningu (A), en fór ekki dýpra í mörkin gagnvart hópnum.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Hérna þarftu ekki að leika hetju — hvað gefur þér ánægju þegar enginn er að dæma?“',
          trust: 4, mood: 'interested',
          resp: '(Þagnar skyndilega í þrjár sekúndur, roðnar alveg niður í Henson-kragann og lítur undan.) „…Ókei, fyrst þú hlustar svona vel — sjúkraþjálfarinn sendi mig í eina nýja æfingu utan handboltans um daginn fyrir hnéð. Ég fór bara einu sinni… og mér fannst það FÁRÁNLEGA skemmtilegt, en ég hef ekki þorað að segja neinum sál frá því!“',
          fb: '✓ +4% Traust — Öruggt rými! Staðfesti Samskipti (A), Hvatningu (A) og kjarnagildið hans.',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 13. EFTIRFYLGNISPURNINGAR (4 markvissar + 4 kjarnaverkefnisspurningar D1–D4)
  // --------------------------------------------------------------------------
  extraClueQs: [
    {
      id: 'ex_ref_pat_env',
      targets: ['pat', 'env'],
      q: '„Þegar æfingadagurinn fer úr böndunum, hvernig spila skipulagið heima og salurinn saman?“',
      a: '„Heima er bókstaflega ENGIN rútína — annaðhvort ligg ég flatur eins og teppi í sófanum eða tek tvöfalda ofuræfingu klukkan ellefu að kvöldi! Og um leið og Bergur blæs í flautuna í salnum kveikir umhverfið strax á 1000%-ofmetnaðinum!!“',
      clue: '📐 Eftirfylgni: Óregluleg svefn- og hvíldarrútína heima (Iðjumynstur: I) + hávært salarumhverfi og kröfur Bergs (Umhverfi: I).',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Væri ekki best að banna þér að koma nálægt íþróttahúsinu alla vikuna?“',
          trust: -11, mood: 'gruff',
          resp: '„BANNA MÉR ÍÞRÓTTAHÚSIÐ?! Hópurinn er bókstaflega súrefnið mitt!!“',
          fb: '⚠️ -11% Traust — Að banna honum íþróttahúsið ræðst beint á helstu orkugjöf hans.'
        },
        {
          tier: 'good',
          label: '„Dettur hvíldarrútínan þín alltaf strax út daginn eftir stóra æfingu?“',
          trust: 2, mood: 'thinking',
          resp: '„ALLTAF! Annaðhvort heimsmets-keyrsla eða beint í sófann í skuggahorninu!“',
          fb: '✓ +2% Traust — Staðfesti sveiflur í Iðjumynstri (I).',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'good',
          label: '„Eru það helst kröfurnar frá Bergi í salnum sem ýta þér yfir strikið?“',
          trust: 2, mood: 'thinking',
          resp: '„Já! Hávaðinn, flautan og ‚Seoul ’88‘-sögurnar hans gefa mér bókstaflega ekkert rými til að bremsa!“',
          fb: '✓ +2% Traust — Staðfesti umhverfishindrun í salnum (I).',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'best',
          label: '„Skoðum bæði hvernig við festum jafna hvíldarrútínu heima og hvernig þú heldur þínum mörkum inni í íþróttahúsinu.“',
          trust: 5, mood: 'interested',
          resp: '„JÁ!! Ef ég næ tökum á bæði hvíldinni heima og látunum í salnum þá hætti ég loksins að sprengja mig í loft upp!!“',
          fb: '✓ +5% Traust — Skýrði bæði Iðjumynstur (I) og Umhverfi (I) í samhengi.',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'ex_ref_mot_proc',
      targets: ['mot', 'proc'],
      q: '„Hvað gerist nákvæmlega á sekúndunum áður en hægra hnéð fer að kvarta?“',
      a: '„Hnéð verður þungt og stíft við snögga hreyfingu — EN í staðinn fyrir að stoppa öskrar hausinn á mér ‚BARA EINA LOTU Í VIÐBÓT, HETJA!!‘ og svo tveimur sekúndum seinna ligg ég í gólfinu!!“',
      clue: '🔧 Eftirfylgni: Krossbandið í hægra hné þolir ekki óstýrt álag (Hreyfifærni: R) og hvatvísi við álag kemur í veg fyrir að hann bremsi (Úrvinnsla: R).',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Kannski er hnéð bara ekki nógu sterkt fyrir neina hreyfingu lengur?“',
          trust: -11, mood: 'gruff',
          resp: '„HVAÐ ÁTTU VIÐ?! Ég er 24 ára — ég ætla ALDREI að gefast upp á hnénu!!“',
          fb: '⚠️ -11% Traust — Neikvæð fullyrðing um hnéð kveikti strax vörn og vonleysi.'
        },
        {
          tier: 'good',
          label: '„Hversu mikið þolir hægra hnéð í samfelldri hreyfingu í dag?“',
          trust: 2, mood: 'thinking',
          resp: '„Ef ég fer rólega þolir það stuttan sprett — en við minnstu ofkeyrslu bólgnar það eins og handbolti!“',
          fb: '✓ +2% Traust — Staðfesti takmörkun í Hreyfifærni (R).',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'good',
          label: '„Hvernig bregstu við í hausnum þegar eitt skref í æfingunni klikkar?“',
          trust: 2, mood: 'thinking',
          resp: '„Ég fæ algjört panik og reyni að bæta það upp með þreföldum hraða — eða dett beint niður í núll!“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Úrvinnslufærni (R).',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'best',
          label: '„Þarna liggja bæði mörkin í hægra hnénu og hvatvísin í ákvörðunum — lærum að lesa í merki hnésins áður en þú eykur hraðann.“',
          trust: 5, mood: 'interested',
          resp: '„NÁKVÆMLEGA!! Við þurfum að styrkja bæði krossbandið OG setja ABS-bremsur í hausinn á mér!!“',
          fb: '✓ +5% Traust — Staðfesti Hreyfifærni (R), Úrvinnslu (R) og íþróttahlutverkið.',
          reveals: [{ type: 'mohost', key: 'mot' }, { type: 'mohost', key: 'proc' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'ex_ref_comm_vol',
      targets: ['comm', 'vol'],
      q: '„Þú peppar alla í liðinu — en hvað gerist þegar þú þarft sjálfur að biðja um pásu?“',
      a: '„Ég er með 1000% orku fyrir alla hina og viljinn minn gæti knúið virkjun — EN um leið og ég þarf að segja ‚ég þarf hvíld‘, þá frýs tungan á mér og ég brosi bara eins og auglýsing fyrir tannkrem!“',
      clue: '💬 Eftirfylgni: Mikill vilji (Hvatning: A) og hlý, opin samskipti (Samskipti: A), en á erfitt með að biðja um hvíld af ótta við að missa hlutverkið.',
      mood: 'anxious',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Kannski ættirðu bara að halda þig til hlés á æfingum og hætta þessum látum í kringum strákana?“',
          trust: -11, mood: 'gruff',
          resp: '„HALDA MÉR TIL HLÉS?! Að peppa strákana er bókstaflega hjartslátturinn minn!!“',
          fb: '⚠️ -11% Traust — Að slá niður hlýjuna og leiðtogahæfileikana braut traustið strax.'
        },
        {
          tier: 'good',
          label: '„Finnst þér þú missa hlutverkið þitt í hópnum ef þú talar hreint út um þreytuna?“',
          trust: 2, mood: 'thinking',
          resp: '„Já… ég er skíthræddur um að strákarnir hætti að líta á mig sem kapteininn sinn.“',
          fb: '✓ +2% Traust — Staðfesti mörkabremsuna í Samskiptum (A).',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Hvað kveikir samt þennan mikla drifkraft í þér á hverjum morgni?“',
          trust: 2, mood: 'interested',
          resp: '„Að tilheyra hópnum og finna taktinn í líkamanum — ekkert í heiminum jafnast á við það!!“',
          fb: '✓ +2% Traust — Staðfesti mikla Hvatningu (A).',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Sterk samskipti eru líka að þora að segja frá mörkum sínum — þá helst þessi mikli drifkraftur þinn heill alla vikuna.“',
          trust: 5, mood: 'interested',
          resp: '„…Vá. Það er kannski meira hugrekki í að segja ‚ég þarf pásu‘ en að þykjast vera stálmaður!“',
          fb: '✓ +5% Traust — Dýpkaði skilning á Samskiptum (A), Hvatningu (A) og kjarnagildinu.',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        }
      ]
    },
    {
      id: 'ex_ref_int_soc',
      targets: ['interests', 'social'],
      q: '„Ef við tökum stigatöfluna og skammirnar út úr myndinni, hvað kveikir mest í þér?“',
      a: '„HREYFING MEÐ GÓÐU FÓLKI!! Ég dey bókstaflega úr leiðindum ef ég á að sitja einn heima við tölvu eða bók — ég vil vera í góðum hóp og hreyfa skrokkinn, bara án þess að einhver öskri ‚SEOUL ’88!‘ í eyrað á mér!!“',
      clue: '⭐ Eftirfylgni: Áhugamál eru Hreyfing (physical) og Félagsstarf (social) — og hann nærist eingöngu í góðum hópi (group)!',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Væri ekki skynsamlegast að þú fyndir þér eitthvað rólegt heima við — eins og krossgátur eða lestur — á meðan hnéð jafnar sig?“',
          trust: -11, mood: 'gruff',
          resp: '„SITJA EINN HEIMA MEÐ KROSSGÁTUR?! Þá færi ég bókstaflega á vegg á þriðja degi!!“',
          fb: '⚠️ -11% Traust — Stakkst upp á kyrrsetu í einveru gegn bæði áhugamálum og hópaþörf hans.'
        },
        {
          tier: 'good',
          label: '„Hvort sækistu frekar í líkamlega hreyfingu eða rólegt föndur heima?“',
          trust: 2, mood: 'interested',
          resp: '„1000% HREYFINGU!! Ég fæ maura í fæturna ef ég fæ ekki að hreyfa mig með öðrum!“',
          fb: '✓ +2% Traust — Staðfesti áhugamálin (physical & social).'
        },
        {
          tier: 'good',
          label: '„Hvernig gengur þér að æfa einn á móti því að vera í hóp?“',
          trust: 2, mood: 'interested',
          resp: '„Einn dett ég beint í þungar hugsanir í skuggahorninu — í góðum hóp lifna ég alveg við!“',
          fb: '✓ +2% Traust — Staðfesti félagsþörfina (group).'
        },
        {
          tier: 'best',
          label: '„Þú nærist á líkamlegri hreyfingu í góðum hóp — við þurfum bara að finna hópstarf sem krefst ekki ofkeyrslu.“',
          trust: 5, mood: 'happy',
          resp: '„BINGO!! Hreyfing og hópur án pressu — ÞAÐ ER 100% ARNAR!!“',
          fb: '✓ +5% Traust — Staðfesti bæði áhugamál (physical + social) og hópaþörf (group)!'
        }
      ]
    },
    // --- 4 KJARNAVERKEFNISSPURNINGAR (D1–D4) ---
    {
      id: 'ex_core_d1',
      unlockDay: 1,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Hvað hefurðu prófað í endurhæfingunni utan handboltahallarinnar undanfarna mánuði?“',
      a: '„Mest lyftingasalinn og hjólið… nema sjúkraþjálfarinn sendi mig reyndar í EITT um daginn sem ég prófaði einu sinni — EN VIÐ TÖLUM EKKI UM ÞAÐ, næsta mál!!“',
      clue: '🩰 Kjarnaverkefni: Arnar prófaði nýja æfingu utan handboltans sem kveikti í honum en skammast sín fyrir að nefna hana!',
      mood: 'thinking',
      replies: [
        { tier: 'very_wrong', label: '„Af hverju ertu svona leyndardómsfullur yfir því?“', trust: -12, mood: 'gruff', resp: '„Ég er ekkert leyndardómsfullur!! Förum bara í næsta mál!!“', fb: '⚠️ -12% Traust — Gagnrýnin tónn fékk hann strax til að loka á sig.' },
        { tier: 'wrong', label: '„Var það bara venjuleg teygjuæfing?“', trust: -4, mood: 'thinking', resp: '„Já já, skiptir engu máli!“', fb: '⚠️ -4% Traust — Lokuð ágiskun gerði honum auðvelt að sópa þessu undir teppið.' },
        { tier: 'good', label: '„Fannst þér það hjálpa hnénu eitthvað?“', trust: 2, mood: 'thinking', resp: '„Já, ótrúlega mikið — en mér finnst bara allt of vandræðalegt að segja það upphátt!“', fb: '✓ +2% Traust — Hlý spurning, en opnaði ekki enn á leyndarmálið.' },
        { tier: 'best', label: '„Þú þarft ekkert að fela það hérna hjá mér — segðu mér hvernig það var sem sjúkraþjálfarinn lét þig prófa.“', trust: 6, mood: 'happy', resp: '(Roðnar eins og tómatur) „…BALLETT!! Sjúkraþjálfarinn sendi mig í einn ballett-tíma!! Ég fór bara einu sinni… og guð minn góður, mér fannst það GEÐVEIKT, en ég hef ekki þorað aftur!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Arnars (Ballettinn í laumi)!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d2',
      unlockDay: 2,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Sjúkraþjálfarinn þinn nefndi í bréfinu að þú hefðir prófað nýja æfingu utan handboltans — hvernig gekk hún?“',
      a: '„…Ég fór bara í þennan eina tíma. Satt best að segja sprakk hausinn á mér yfir hvað mér fannst það gaman — en ég hljóp út eftir tímann og fór aldrei aftur!“',
      clue: '🩰 Kjarnaverkefni: Æfingin utan handboltans gaf honum óvænta gleði — hann óttast bara viðbrögð hópsins.',
      mood: 'thinking',
      replies: [
        { tier: 'very_wrong', label: '„Var þetta bara eitthvað sem þú gafst upp á strax?“', trust: -11, mood: 'gruff', resp: '„…Takk fyrir þetta. Þess vegna segi ég engum neitt!“', fb: '⚠️ -11% Traust — Dómharka kæfði einu skapandi gleðina hans.' },
        { tier: 'wrong', label: '„Var þetta of erfitt fyrir hnéð?“', trust: -4, mood: 'thinking', resp: '„Nei, alls ekki — það var bara ekki málið.“', fb: '⚠️ -4% Traust — Fór á villigötur og náði ekki kjarna óttans.' },
        { tier: 'good', label: '„Hvernig brást hnéð við þeirri æfingu?“', trust: 2, mood: 'interested', resp: '„Miklu betur en í handboltanum — eins og hnéð mitt væri í skýjunum! En ég sagði engum frá því.“', fb: '✓ +2% Traust — Góð hlustun, en bauð honum ekki inn í að taka verkefnið upp aftur.' },
        { tier: 'best', label: '„Ef þér fannst það svona gaman, af hverju fórstu ekki aftur — hvað var þetta eiginlega?“', trust: 6, mood: 'happy', resp: '„…Ókei, já. Það var BALLETT!! Ég fór einu sinni og skemmti mér konunglega — ég er bara skíthræddur við að Bergur fái hjartaáfall!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Arnars (Ballettinn í laumi)!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d3',
      unlockDay: 3,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Þú talaðir um að þig langaði í hreyfingu í góðum hóp án þess að Bergur öskraði á þig — er eitthvað sem þig hefur langað að prófa aftur?“',
      a: '„Kannski… það er eitt sem ég prófaði einu sinni í gegnum sjúkraþjálfarann. Ég fór aldrei aftur þótt ég hafi sjaldan haft jafn brjálæðislega gaman á æfingu!“',
      clue: '🩰 Kjarnaverkefni: Hreyfing í góðum hóp án öskra og pressu — Arnar þráir að þora aftur í ballettinn.',
      mood: 'interested',
      replies: [
        { tier: 'very_wrong', label: '„Ef þú þorir ekki, er þá ekki bara betra að gleyma þessu?“', trust: -12, mood: 'anxious', resp: '„Jú… ætli það sé ekki bara best.“', fb: '⚠️ -12% Traust — Ýtti neistanum aftur ofan í skúffu.' },
        { tier: 'wrong', label: '„Var leiðbeinandinn of strangur við þig?“', trust: -3, mood: 'thinking', resp: '„Nei, alls ekki — vandamálið er allt í hausnum á mér.“', fb: '⚠️ -3% Traust — Missti af raunverulegu hindruninni (skömm gagnvart liðinu).' },
        { tier: 'good', label: '„Hvað var það við þann tíma sem sat mest í þér?“', trust: 2, mood: 'interested', resp: '„Að enginn var að öskra ‚’88!‘ og allir voru bara að njóta tónlistarinnar og taktsins!“', fb: '✓ +2% Traust — Hlýtt, en festi ekki verkefnið í vikunni.' },
        { tier: 'best', label: '„Það þarf meira hugrekki til að mæta í eitthvað sem maður nýtur þrátt fyrir óttann við álit annarra — segðu mér hvað þetta var.“', trust: 6, mood: 'happy', resp: '„…BALLETT!! Sjúkraþjálfarinn sendi mig einu sinni, og ég ELSKAÐI ÞAÐ — eigum við að finna leið til að ég þori aftur?!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Arnars (Ballettinn í laumi)!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d4',
      unlockDay: 4,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Vikan er komin vel á veg — ef enginn væri að dæma þig, hvaða hreyfingu myndirðu vilja taka upp aftur í dag?“',
      a: '„…Ég hugsa eiginlega á hverjum degi um þennan eina tíma sem sjúkraþjálfarinn sendi mig í. Ég fór bara einu sinni og hef ekki þorað aftur, af því Bergur myndi aldrei skilja það.“',
      clue: '🩰 Síðasti séns á Kjarnaverkefni: Ballettinn í laumi (Andleg vídd — tónlist, jafnvægi og hópur án högga).',
      mood: 'anxious',
      replies: [
        { tier: 'very_wrong', label: '„Þetta er síðasti séns — ætlarðu að segja mér hvað þetta er eða ekki?“', trust: -12, mood: 'gruff', resp: '„…Nei. Gleymum þessu bara.“', fb: '⚠️ -12% Traust — Pressa og þvingun lokuðu dyrum fyrir fullt og allt.' },
        { tier: 'wrong', label: '„Viltu ekki bara reyna að komast aftur á handboltavöllinn strax?“', trust: -4, mood: 'gruff', resp: '„Þú hlustar ekki — ég er að reyna að segja þér að það er ekki allt!“', fb: '⚠️ -4% Traust — Hunsaði það sem kveikir raunverulega í honum.' },
        { tier: 'good', label: '„Hefurðu fundið eitthvað í vikunni sem líkist þeirri tilfinningu?“', trust: 2, mood: 'thinking', resp: '„Bara þegar ég fæ að hreyfa mig í takti án keppni.“', fb: '✓ +2% Traust — Hlýtt, en opnaði ekki verkefnið í tæka tíð.' },
        { tier: 'best', label: '„Þú þarft ekki að vera gamli hetju-Arnar til að eiga rétt á því sem kveikir í þér — hvað var þetta sem sjúkraþjálfarinn sendi þig í?“', trust: 7, mood: 'happy', resp: '„…Allt í lagi! Það var BALLETT!! Ég fór bara einu sinni af því sjúkraþjálfarinn sendi mig, en það var svo fáránlega gaman — NÚ ÞORI ÉG AFTUR!!“', fb: '✓ +7% Traust — Þú opnaðir Kjarnaverkefni Arnars (Ballettinn í laumi)!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 14. 7 DAGA SÖGUSENUR (getFollowUpScene — 5×6 kvöldopnanir, allt að 3 símtöl Bergs
  //     [D2, D5 & D6 kvöld], þróunarbogi D1–D3 → D4–D7, 3 útskriftarlok D7!)
  // --------------------------------------------------------------------------
  // Opinn endi (Dagur 7), sama snið og hjá Jónasi: [gekk vel, óvíst] á hverju MOHOST-sviði
  opinnEndirLinur: {
    vol:  ['Ég veit hvað mér finnst gaman, líka utan vallar.', 'ég veit ekki alveg hver ég er ef ég er ekki í liðinu.'],
    pat:  ['Ég er farinn að sofna fyrir miðnætti!!', 'ein slæm nótt og þá er allt komið í rugl.'],
    comm: ['Ég bað um pásu fyrir framan allt liðið!!', 'ég á enn erfitt með að segja nei við Berg.'],
    proc: ['Bremsan í hausnum virkar!!', 'ég finn enn ekki alltaf hvenær ég á að stoppa.'],
    mot:  ['Hnéð hélt alla vikuna!!', 'ég treysti hnénu ekki alveg enn þá.'],
    env:  ['Ég gat verið í húsinu án þess að spila.', 'um leið og flautan gellur langar mig bara inn á.']
  },
  opinnEndir: (S) => {
    const { gott, ovist } = opinnEndirVal(S);
    return {
      isGraduation: true,
      lines: [
        { sp: 'ARNAR (24 • LOKADAGUR)', cls: '', mood: 'happy', text: `„{SÆLL|SÆL|SÆLT}, ${S.playerName}!! Lokadagur!! … Ég hélt að ég yrði orðinn 100% núna.“` },
        { sp: '🦵 HÆGRA HNÉÐ', cls: '', mood: 'thinking', text: '(Arnar sest og réttir varlega úr hægra hnénu.)' },
        { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: `„${gott} En ${ovist}“` },
        { sp: 'ARNAR (24)', cls: '', mood: 'interested', text: '„Ég veit ekki hvenær ég spila aftur. Vanalega myndi ég bara öskra eitthvað núna. En það er allt í lagi að vita það ekki.“' }
      ],
      choices: [{ label: '„Þú ræður hraðanum. Gangi þér vel, Arnar.“ ▶', finishGrad: true, gold: true }]
    };
  },
  getFollowUpScene: (S) => {
    const p = S.playerName;
    const dIdx = Math.max(0, Math.min(5, (S.day || 1) - 1));
    const introsByOutcome = {
      relapse: [
        `„…Það er búið, ${p}. Ég keyrði á 1000% eins og vitleysingur, hnéð gaf sig og ég á heima í skuggahorninu til jólanna.“`,
        `„Úff ${p}… ég reyndi að leika stálmann í salnum en svo sprakk ég eins og blaðra um leið og ég gekk út!!“`,
        `„Ég ætlaði að halda taktinum, ${p} — og fór beint í ‚Seoul ’88‘-hamganginn! Hendið bara Henson-gallanum mínum í gám!“`,
        `„Hnéð gaf sig aftur, ${p}… ég veit alveg að ég fór yfir strikið en bremsan mín gleymdist heima!“`,
        `„Pressan frá Bergi og mitt eigið kapp slógu mig út í dag, ${p} — þegar eitt klikkaði hrundi ég beint í núll!“`,
        `„NEI, EKKI RÉTT FYRIR ÚRSLITADAGINN, ${p}!! Rafhlaðan mín er í núlli og ég kvíði hreinlega fyrir morgundeginum!“`
      ],
      zone_win: [
        `„BOOOOM, ${p}!! ÉG FANN FYRIR HNÉNU — OG ÉG STOPPAÐI ÁÐUR EN ÉG SPRAKK!! ER ÞETTA ÍSLANDSMET Í SJÁLFSSTJÓRN?!“`,
        `„VIÐ KOMUMST Í GEGNUM OPNU ÆFINGUNA ÁN ÞESS AÐ SPRENGJA MIG, ${p}!! Ég trúi varla eigin augum!!“`,
        `„ÉG HÉLT FULLKOMNUM TAKTI ÁN ÞESS AÐ RJÚKA ÚT Í ÖFGAR, ${p}!! …70% yfirvegun er bókstaflega OFURKRAFTUR!!“`,
        `„Þrátt fyrir ryðgað morgunhné náðum við ALVÖRU FLÆÐI í dag, ${p}!! Þetta kerfi er SNILLD!!“`,
        `„VIÐ VORUM Í MEISTARAGÍR Í DAG, ${p}!! Ég þori loksins að trúa því að ég ráði við mín eigin mörk!“`,
        `„EINN BESTI DAGUR VIKUNNAR, ${p}!! Þrátt fyrir fjögurra tíma svefn hélt ég ró minni og kláraði eins og sannur kapteinn!!“`
      ],
      win: [
        `„GLÆSILEGUR FYRSTI DAGUR, ${p}!! Við kláruðum hann á 70% — og hnéð er ennþá í einu lagi!!“`,
        `„VIÐ SIGRUÐUM LÆTIN Í SALNUM, ${p}!! Ég hélt haus og skemmti mér án þess að sprengja mig!“`,
        `„Stöðugur meistaradagur, ${p}!! Hnéð er svalt og rólegt í fyrsta sinn í margar vikur!“`,
        `„GÓÐ LOTA Í DAG, ${p}!! Við héldum okkur innan marka og ég þurfti ekki einu sinni að leggjast í skuggahornið!“`,
        `„Ég er stórkostlega sáttur við daginn, ${p} — ég hélt mínu striki án þess að missa mig!“`,
        `„Öruggur og snilldarlegur dagur, ${p} — 100% veganesti fyrir úrslitadaginn! …ókei, 70% yfirvegað veganesti!“`
      ],
      engagement: [
        `„Við tæmdum ekki listann í dag, ${p} — EN ÉG SPRAKK EKKI!! Það er eiginlega bikarmeistaratitill út af fyrir sig!!“`,
        `„Við kláruðum ekki allt í salnum, ${p}, en ég stoppaði áður en hnéð bólgnaði — og það er risasigur!“`,
        `„Stundum er mesti styrkurinn að mæta og virða mörkin — mér líður ótrúlega vel með daginn, ${p}!“`,
        `„Þetta var þungur dagur, ${p}, en ég hélt ró minni og neyddi mig ekki yfir strikið!“`,
        `„Þótt dagurinn hafi ekki klárast 100% þá er ég stoltur af því að hafa hlustað á hnéð í dag, ${p}!“`,
        `„Enginn stórsigur á blaði í dag, ${p}, en EKKERT HRUN HELDUR — og það skiptir mig öllu máli!“`
      ],
      safe_fail: [
        `„Þetta var nú alveg notalegt í dag, ${p}… en ég er varla kominn í svita! Ætli við þorum ekki aðeins meira næst?“`,
        `„Við fórum mjög varlega í dag, ${p} — hnéð er fínt, en klukkan tifar hratt á Færibandinu!“`,
        `„Svolítið flatur dagur, ${p}… ég sakna smá neista! Spýtum aðeins betur í lófana næst!“`,
        `„Öruggur dagur svosem, ${p}, en mig vantaði alvöru gír til að finna flæðið!“`,
        `„Við lékum mjög varlega í dag, ${p} — ég veit ekki hvort þetta dugi fyrir úrslitadaginn!“`,
        `„Þetta var aðeins of rólegt í dag, ${p} — næst þurfum við alvöru blöndu af krafti og ró!“`
      ]
    };
    const pool = introsByOutcome[S.lastOutcome] || introsByOutcome.win;
    const outcomeIntro = pool[dIdx] || pool[0];

    if (S.fuScene === 'day1_pace') {
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: '„Veistu hvað er erfiðast? Þegar strákarnir öskra ‚1000% ORKA, ARNAR!!‘ þá fer einhver lúður í gang í hausnum á mér og mér finnst ég VERÐA að stökkva hæst allra — jafnvel þegar hægra hnéð er bókstaflega að veifa hvítu flaggi!“' }
        ],
        choices: S.lastOutcome === 'relapse' ? [
          { label: '„Þetta gerðist af því þú fórst of hratt af stað — ættirðu ekki bara að hvíla hnéð alveg í næsta tíma?“', trust: -4, mood: 'thinking', resp: '„HVÍLA ALVEG?! Þá ligg ég bara í sófanum eins og kartöflupoki og fæ brjálað samviskubit!“' },
          { label: '„Þetta var ekki uppgjöf, Arnar — við stilltum hraðanum of hátt í dag og stillum betri bremsu saman næst.“', trust: 6, proc: 2, unlockTraits: true, mood: 'thinking', resp: `„…Bíddu, við eigum ennþá seinni hálfleik, ${p}? Ókei — ég skal reyna að hlusta fyrr áður en ég spring.“` },
          { label: '„Við höfum bara sjö daga hérna — geturðu ekki bara harkað af þér og haldið taktinum næst?“', trust: -11, mood: 'gruff', resp: '„Já já… ég reyni þá bara enn harðar næst, sama hvað krossbandið öskrar.“' },
          { label: '„Á hvaða sekúndu í dag fannstu fyrst að ofmetnaðurinn væri farinn að taka völdin yfir hnénu?“', trust: 5, pat: 2, unlockTraits: true, mood: 'thinking', resp: '„Sekúnduna sem ég hugsaði ‚BARA EINA LOTU Í VIÐBÓT, MEISTARI!‘. Tölum um það í fyrramálið!“' }
        ] : [
          { label: '„Þú verður bara að bíta á jaxlinn fyrstu dagana svo strákarnir sjái að þú sért ennþá klár í slaginn.“', trust: -10, pat: -3, mood: 'gruff', resp: '„Já… ætli það sé ekki bara það sem allir búast við af mér.“' },
          { label: '„Við skulum bara sleppa öllum þungum æfingum næstu daga og taka því alveg rólega uppi í sófa.“', trust: -4, mood: 'thinking', resp: '„UPPI Í SÓFA?! Þá verð ég bara stífari og þunglyndari!“' },
          { label: '„Styrkurinn þinn felst ekki í því að fela verkinn — við ætlum að æfa þig í að stoppa áður en hnéð gefur sig.“', trust: 7, proc: 3, unlockTraits: true, mood: 'happy', resp: '„…AÐ STOPPA ÁÐUR EN ÉG SPRING SÉ STYRKUR?! Vá — prófum þetta leikplan næst!!“' },
          { label: '„Hvað í deginum í dag fékk þig fyrst til að vilja keyra of hratt þótt hnéð væri þreytt?“', trust: 5, pat: 3, unlockTraits: true, mood: 'thinking', resp: '„Þegar ég sá aðra á fullu og vildi alls ekki vera sá sem dregst aftur úr!“' }
        ]
      };
    }

    if (S.fuScene === 'day2_bergur') {
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'anxious',
            text: 'ARNAR MINN!! Ég sá þig á kantinum í dag og hjartað á mér tók KIPP! Kapteinninn minn er kominn aftur í húsið!!' },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'anxious',
            text: 'HAHAHA BLESSAÐUR BERGUR BERGUR!… Ég er samt bara á kantinum ennþá, sko… Krossbandið…' },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'anxious',
            text: 'KROSSBANDIÐ, JÁ!! Ég reif liðþófa í Seoul ’88 og spilaði úrslitaleikinn með TEIP OG BROS! Þú ert sterkari en ég var! Strákarnir sakna þín! Komdu á morgun og taktu eina alvöru lotu með okkur! Ég skal standa við hliðina á þér allan tímann!' },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'anxious',
            text: '…Já… ÓKEI! Ég tek eina lotu á morgun, Bergur!' },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'anxious',
            text: 'ÞETTA ER STRÁKURINN MINN!! Ég er svo stoltur af þér, Arnar. Sjáumst á morgun!!' },
          { sp: 'ARNAR (LEGGUR Á)', cls: '', peer: false, mood: 'anxious', text: `„…Heyrðirðu þetta, ${p}? Hann var svo glaður. Hann hefur staðið með mér síðan ég var sextán… hvernig á ég að segja nei við hann?“` }
        ],
        choices: [
          { label: '„Kannski væri einfaldast að taka eina stutta en harða lotu á morgun svo Bergur sjái að þú sért kominn aftur?“', trust: -10, proc: -4, addPressureCurse: true, mood: 'anxious', resp: '„Já… ætli það sé ekki minnst vesen. Hnéð mitt fór samt strax í skuggahornið.“' },
          { label: '„Þú ættir bara að hætta að svara símanum þegar Bergur hringir og loka alveg á hann.“', trust: -5, mood: 'gruff', resp: '„Hann er þjálfarinn minn síðan ég var sextán ára — og við eigum bókstaflega eins Henson-galla! Það er ekkert svona einfalt!“' },
          { label: '„’88 var fyrir næstum fjörutíu árum, Arnar — þú verður að verja krossbandið þitt á þínum forsendum.“', trust: 9, proc: 4, unlockTraits: true, mood: 'happy', resp: '„HAHA, SATT!! Seoul ’88 er ekki mitt krossband!! Ókei — ég keyri EKKI út af brúninni fyrir hann á morgun!!“' },
          { label: '„Við gætum skoðað hvernig þú mætir í salinn á morgun með skýr tímamörk þótt þú finnir enn fyrir pressunni.“', trust: 5, copm: 0.4, addPressureCurse: true, unlockTraits: true, mood: 'thinking', resp: '„Skýr tímamörk hljóma þúsund sinnum betur en að vaða bara blint áfram!“' }
        ]
      };
    }

    if (S.fuScene === 'day3_logbook') {
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: '„Ég fann alveg rafstrauminn í hnénu í dag eftir Seoul-ræðu Bergs um daginn — mig langaði svo brjálæðislega að taka einn sprett fyrir framan hann, EN ÉG STOPPAÐI SAMT!! Er það ekki galið hvað maður getur orðið stressaður yfir því að gera MINNA?“' }
        ],
        choices: [
          { label: '„Gott mál, en við verðum samt að bæta við meira álagi næst ef þú ætlar að ná öllum markmiðunum fyrir lokadaginn.“', trust: -9, mood: 'gruff', resp: '„Já… einmitt. Rétt að ná andanum og strax komin pressa aftur.“' },
          { label: '„Alls ekki skrítið — þú ert vanur að mæla þig á fullum hraða, en það þarf meiri aga til að stoppa í tæka tíð.“', trust: 8, pat: 4, unlockTraits: true, mood: 'happy', resp: '„MEIRI AGA TIL AÐ STOPPA!! BÍDDU — ÞÁ ER BREMSAN MÍN BÓKSTAFLEGA STERKASTA VOPNIÐ MITT!! …ókei, rólegur Arnar, en VÁ!!“' },
          { label: '„Af hverju fórstu ekki bara heim í miðri æfingu fyrst Bergur var svona erfiður við þig?“', trust: -4, mood: 'thinking', resp: '„Ég vil ekki flýja út — ég vil bara geta verið með strákunum án þess að sprengja mig!“' },
          { label: '„Eigum við að halda símanum á þögult í kvöld svo þú fáir alvöru svefn og hvíld fyrir morgundaginn?“', trust: 7, env: 4, unlockTraits: true, mood: 'interested', resp: '„JÁ!! Síminn fer á þögult klukkan tíu og ég ætla að SOFA EINS OG HEIMSMEISTARI Í NÓTT!!“' }
        ]
      };
    }

    if (S.fuScene === 'day4_ballet') {
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'happy', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'happy', text: `„HEYRÐU ${p}!! ÞÚ TRÚIR ÞVÍ EKKI — ÉG FÓR AFTUR Í BALLETTINN Í GÆRKVÖLDI!! Ég faldi skóna ekki einu sinni lengst niðri í töskunni! Fyrst ætlaði ég að taka plié á 1000% krafti þar til kennarinn hló og bað mig um að anda — og þá fattaði ég það!!“` },
          { sp: 'ARNAR (24)', cls: '', mood: 'interested', text: '„ÉG ER MJÚKUR SVANUR!! 100% MJÚKUR SVANUR!! …ókei, 70% mjúkur svanur. Enginn að öskra ‚Seoul ’88!‘, bara tónlist, jafnvægi og mjúkar lendingar með frábærum hóp — og hægra hnéð var algjörlega STÖÐUGT allan tímann!!“' }
        ],
        choices: [
          { label: '„Frábært! Passaðu bara að enginn úr handboltaliðinu sjái þig koma út úr salnum svo það verði ekkert vesen.“', trust: -9, mood: 'gruff', resp: '„…Já, einmitt. Þannig að ég á bara að halda áfram að læðast út um bakdyrnar eins og glæpamaður.“' },
          { label: '„Gaman að heyra — en ertu viss um að ballettinn tefji þig ekki frá því að komast aftur á handboltavöllinn?“', trust: -5, mood: 'thinking', resp: '„Handboltinn er ekki það eina í heiminum — hnéð mitt hefur aldrei liðið jafn vel og í gær!“' },
          { label: '„Þarna sérðu hvað gerist þegar þú hreyfir þig í góðum hóp af gleði en ekki ótta við að klikka.“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'happy', resp: '„NÁKVÆMLEGA!! Ég var í alvöru flæði án þess að þurfa að sanna eitt einasta mark fyrir neinum!!“' },
          { label: '„Hvernig leið þér í taktinum í salnum miðað við hraðann og hávaðann í íþróttahúsinu?“', trust: 8, proc: 3, unlockTraits: true, mood: 'interested', resp: '„Þarna hafði ég tíma til að hlusta á hnéð í hverju skrefi í stað þess að vaða bara áfram á 1000%!“' }
        ]
      };
    }

    if (S.fuScene === 'day4_help') {
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'anxious', text: `„Ég prófaði svolítið stórskrýtið á æfingu í gærkvöldi, ${p} — í stað þess að troða mér inn á völlinn bað ég strákana um að fá að stýra skeiðklukkunni, telja lotur og vera yfirpeppari á kantinum!“` },
          { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: '„Fyrstu mínútuna leið mér eins og óþörfum skrautmun með klukku — en strákarnir ELSKUÐU ÞAÐ og ég skemmti mér svo vel að ég gleymdi alveg að hlaupa inn á völlinn! Hvernig venst maður því að leiða hópinn án þess að sprengja sig sjálfur?“' }
        ],
        choices: [
          { label: '„Ef þér fannst þú vera óþarfur — hefðirðu ekki bara átt að spila seinni hálfleikinn með þeim?“', trust: -6, mood: 'gruff', resp: '„Þá hefði hnéð bólgnað eins og blöðru-fíll strax og ég væri úti næstu þrjá daga… ekki planið!“' },
          { label: '„Þú færðir leiðtogahlutverkið þitt yfir í skýran ramma — þú ert ennþá hjartað í hópnum án þess að fórna hnénu.“', trust: 9, comm: 3, vol: 2, unlockTraits: true, mood: 'happy', resp: '„HJARTAÐ Í HÓPNUM MEÐ SKEIÐKLUKKUNA!! Haha, vá — þannig hef ég aldrei horft á það!!“' },
          { label: '„Þú ert líka að æfa þig í því erfiðasta: að vera í félagsskapnum þínum og virða mörkin samtímis.“', trust: 7, env: 3, unlockTraits: true, mood: 'interested', resp: '„Algjörlega — ég fékk 100% liðsgleði og kom samt HEILL HEIM!!“' },
          { label: '„Þú ert bara allt of þrjóskur í þessu hlutverki — þú verður að sætta þig við að vera ekki leikmaður lengur.“', trust: -10, mood: 'gruff', resp: '„EKKI LEIKMAÐUR LENGUR?! Ég er 24 ára — ég er ekki að fara að leggja skóna á hilluna!!“' }
        ]
      };
    }

    if (S.fuScene === 'day5_call_back') {
      const advDone = (S.advocacyDone || []).includes('adv_bergur');
      // Talpunktar úr Málsvörn (eflingartíminn: nýju svörin úr símanum) sem hann æfði sjálfur
      const talpunktar = (typeof efTalpunktar === 'function' ? efTalpunktar('day5_call_back') : [])
        .map(text => ({ sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'interested', text }));
      // Útkoman er fest í upphafi senunnar svo svörin á eftir breyti henni ekki
      if (S.fuLineIdx === 0 || S.bergurHeld === undefined) S.bergurHeld = advDone || (S.trust || 0) >= 80;
      const bergurReplyLine = advDone
        ? '…Arnar minn. AF HVERJU SAGÐIRÐU EKKERT, AULINN ÞINN?!? Ég var svo spenntur að fá þig aftur að ég bara hugsaði ekki! Fyrirgefðu! Taktu þann tíma sem þú þarft!'
        : '…Nú?… Ok… Allt í lagi! Þú ert kannski orðinn vanur sófanum? Ekkert mál! Við vinnum þig bara upp rólega!';
      const call = { peer: true, phoneChat: true, phonePeer: 'BERGUR' };
      const me = { sp: 'ARNAR', cls: '', side: 'client', sender: 'ARNAR', ...call };
      const bergur = { sp: '📞 BERGUR', cls: 'peer', side: 'other', sender: 'BERGUR', ...call };

      // Arnar nær ekki að setja mörk: Bergur hringir aftur á Degi 6
      if (!S.bergurHeld) {
        return {
          lines: [
            { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
            { sp: 'ARNAR (24)', cls: '', mood: 'anxious', text: `„Heyrðu ${p}… ég hringdi sjálfur í Berg áðan og ætlaði að segja honum hvar mörkin liggja. Svona fór það:“` },
            { ...me, mood: 'thinking', text: 'Sæll Bergur… ég ætlaði bara að segja að ég kem kannski ekki á fulla æfingu um helgina.' },
            { ...bergur, mood: 'anxious', text: 'KANNSKI?! Arnar minn, ég er búinn að segja strákunum að kapteinninn mæti! Þeir ætla að hengja upp borða!! Ég trúi á þig, strákur!' },
            { ...me, mood: 'anxious', text: '…Já, ég skil. Ég skal sjá til.' },
            { sp: 'ARNAR (LEGGUR Á)', cls: '', peer: false, mood: 'anxious', text: `„Ég kom þessu ekki út úr mér, ${p}. Hann var svo spenntur.“` }
          ],
          choices: [
            { label: '„Þetta var nú ekki flókið — af hverju sagðirðu ekki bara nei við hann?“', trust: -7, mood: 'gruff', resp: '„Ekki flókið?! Prófaðu að segja nei við mann sem var í Seoul ’88!“' },
            { label: '„Þú tókst upp símann og byrjaðir setninguna — það er æfing, ekki tap. Hvaða orð vantaði?“', trust: 10, vol: 4, comm: 3, unlockTraits: true, mood: 'interested', resp: `„‚Nei‘, ${p}. Það vantaði ‚nei‘!! Ég ætla að æfa það áður en síminn hringir næst.“` },
            { label: '„Það er skiljanlegt að gefa eftir undir svona pressu. Kælum hnéð og förum yfir þetta í rólegheitum.“', trust: 9, pat: 4, unlockTraits: true, mood: 'thinking', resp: '„Já… ís á hnéð og djúpur andardráttur. Svo reyni ég aftur.“' },
            { label: '„Skelltu þér þá bara á æfinguna um helgina svo Bergur verði sáttur.“', trust: -10, mood: 'anxious', resp: '„Og sprengja krossbandið aftur?! Nei, það má bara ekki gerast!“' }
          ]
        };
      }

      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: `„Heyrðu ${p}… ég ákvað að bíða ekki lengur skjálfandi eftir næsta SMS-i — ég HRINGDI SJÁLFUR Í BERG ÁÐAN!! Svona fór leikurinn:“` },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'thinking',
            text: 'Sæll Bergur. Ég vildi bara láta þig vita að ég kem ekki á fulla æfingu um helgina.' },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'thinking',
            text: 'HA?! En strákarnir, Arnar! Ég sagði þeim að kapteinninn mætti! Þú ert ekkert brothættur, þú ert úr STÁLI, alveg eins og ég í Seoul ’88!!' },
          ...talpunktar,
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'thinking',
            text: 'Bergur… Ég er ekki úr stáli… Krossbandið mitt er í maski. Ef ég hægi ekki á mér er ég fucked.' },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'interested',
            text: 'Ég vil samt hitta strákana á morgun. En ég verð að fá tíma til að jafna mig.' },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'interested',
            text: bergurReplyLine },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'interested',
            text: 'Takk, Bergur. Sjáumst í næstu viku!' },
          { sp: 'ARNAR (BROSIR RÓLEGA)', cls: '', peer: false, mood: 'happy', text: `„BOOOOM!! HJARTAÐ Á MÉR SLÓ Á 190, ${p} — EN ÉG DATT EKKI Í OFKEYRSLU, ÉG FÓR EKKI Í SKUGGAHORNIÐ OG BERGUR LIFÐI ÞAÐ ALVEG AF!! …ókei, anda rólega, 70% fagn!“` }
        ],
        choices: [
          { label: '„Þú hefðir nú átt að bera orðalagið undir mig fyrst áður en þú hringdir sjálfur í þjálfarann þinn.“', trust: -7, mood: 'gruff', resp: '„Ég er 24 ára maður — hélt ég að markmiðið væri að ég tæki sjálfur stjórnina á mínu lífi?“' },
          { label: '„Þú hringdir sjálfur, hélst ró þinni og varðir krossbandið án þess að missa virðinguna fyrir liðinu — stærsti sigur vikunnar!“', trust: 10, vol: 4, comm: 3, copm: 0.3, unlockTraits: true, mood: 'happy', resp: '„NÚ KLÁRUM VIÐ SÍÐUSTU TVO DAGANA Á 70% YFIRVEGUN OG 100% HJARTA!!“' },
          { label: '„Glæsilegt — nú pössum við líka að þú haldir þér niðri á jörðinni í kvöld svo spennan fari ekki í svefninn.“', trust: 9, pat: 4, unlockTraits: true, mood: 'interested', resp: '„JÁ!! Ekkert ofpepp í kvöld — bara mjúkar teygjur, gott spjall og snemma í háttinn!“' },
          { label: '„Æðislegt — þá ættirðu að geta skellt þér beint í fullan keppnisleik í næstu viku, er það ekki?“', trust: -4, mood: 'anxious', resp: `„HÆGAN, HÆGAN ${p}!! Við vorum bókstaflega rétt að setja bremsur á þennan bíl!!“` }
        ]
      };
    }

    if (S.fuScene === 'day6_prep') {
      const advDone = (S.advocacyDone || []).includes('adv_bergur');
      if (S.fuLineIdx === 0 || S.bergurFirm === undefined) S.bergurFirm = advDone || (S.trust || 0) >= 80;
      const held = S.bergurHeld !== undefined ? S.bergurHeld : (advDone || (S.trust || 0) >= 80);
      const standingFirm = held || S.bergurFirm;
      // Talpunktar úr Málsvörn (eflingartíminn: nýju svörin úr símanum) sem hann æfði sjálfur
      const talpunktar = (typeof efTalpunktar === 'function' ? efTalpunktar('day6_prep') : [])
        .map(text => ({ sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: 'interested', text }));
      const d7Bonus = standingFirm ? -15 : 0;
      const balletLine = S.coreProjectDone
        ? '„Ballettinn er kominn á fastan stað í dagskránni — ég er orðinn 70% mjúkur svanur og faldi skóna ekki einu sinni í morgun!! Og áðan hringdi Bergur í þriðja sinn rétt fyrir úrslitadaginn:“'
        : S.coreProjectUnlocked
        ? '„Í kvöld ætla ég að taka rólega liðkun og halda taktinum úr balletttímanum. En áðan hringdi Bergur einu sinni enn rétt fyrir úrslitadaginn:“'
        : '„Næst er lokadagurinn á Færibandinu — og áðan hringdi Bergur rétt áður en ég lagði símann frá mér:“';
      // Arnar setti mörk í símtali 2: ekkert símtal, en bónusinn á Degi 7 heldur sér
      if (held) {
        const quietLine = S.coreProjectDone
          ? '„Ballettinn er kominn á fastan stað í dagskránni — ég er orðinn 70% mjúkur svanur og faldi skóna ekki einu sinni í morgun!! Og næst er lokadagurinn!“'
          : S.coreProjectUnlocked
          ? '„Í kvöld ætla ég að taka rólega liðkun og halda taktinum úr balletttímanum. Næst er lokadagurinn!“'
          : '„Næst er lokadagurinn á Færibandinu — og ég ætla snemma í háttinn.“';
        return {
          lines: [
            { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
            { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: quietLine },
            { sp: 'ARNAR (24)', cls: '', mood: 'happy', text: `„Og Bergur? Ekkert símtal í kvöld, ${p}!! Ég held hann hafi bara heyrt í mér. Mér létti svo mikið að hnéð er alveg slakt! (-15% upphafsálag á Degi 7!)“` }
          ],
          choices: [
            { label: '„Þú stýrir taktinum — ákveðum saman hvaða leikhlé og mörk skipta þig mestu máli að taka með inn í lokadaginn!“', trust: 10, proc: 4, nextDayLoadDelta: d7Bonus, unlockTraits: true, mood: 'happy', resp: `„Takk fyrir ALLA vikuna, ${p}!! Sjáumst á lokadeginum — 70% YFIRVEGUN, 100% HJARTA!!“` },
            { label: '„Verndum svefninn og kælum hnéð vel í kvöld svo þú mætir úthvíldur og skýr í lokaprófið.“', trust: 8, pat: 3, mot: 2, nextDayLoadDelta: d7Bonus, unlockTraits: true, mood: 'interested', resp: '„Gott plan! Létt teygja, kalt leikhlé og heimsmet í rólegum svefni í nótt!“' },
            { label: '„Passaðu bara að ná útskriftarviðmiðunum á lokadeginum svo yfirmaðurinn minn fái góðar tölur í skýrsluna.“', trust: -7, nextDayLoadDelta: d7Bonus, mood: 'gruff', resp: '„Jæja… ég ætla samt í fyrsta sinn að gera þetta fyrir mig og hnéð mitt, ekki einhverja skýrslu.“' },
            { label: '„Ég skal bara skrifa nákvæma mínútuáætlun fyrir þig í kvöld svo þú þurfir ekkert að hugsa um neitt.“', trust: -4, nextDayLoadDelta: d7Bonus, mood: 'thinking', resp: '„Nei, ég vil eiga planið sjálfur — það er einmitt það sem ég er búinn að læra hérna!“' }
          ]
        };
      }
      return {
        lines: [
          { sp: 'ARNAR (24)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'ARNAR (24)', cls: '', mood: 'thinking', text: balletLine },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: 'thinking',
            text: 'ARNAR!!! LOKADAGURINN Á MORGUN!!! Strákarnir eru búnir að mála borða: „KAPTEINNINN ER KOMINN HEIM“! Þú mætir á mánudaginn og spilar fyrri hálfleik, ég er búinn að lofa þeim því!!' },
          ...(standingFirm ? talpunktar : []),
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: standingFirm ? 'interested' : 'anxious',
            text: standingFirm
              ? 'Bergur… bíddu. Ég get ekki spilað á mánudaginn. Krossbandið er ekki tilbúið. Ég sagði „kannski“ síðast af því að ég þorði ekki að valda þér vonbrigðum.'
              : '…Já… HAHA, ókei! Ég reyni, Bergur.' },
          { sp: '📞 BERGUR', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'other', sender: 'BERGUR', mood: standingFirm ? 'interested' : 'anxious',
            text: standingFirm
              ? '……HA?!? AF HVERJU SAGÐIR ÞÚ MÉR ÞETTA EKKI STRAX?!? Þú mætir bara og stendur við hliðina á MÉR á kantinum! Borðinn fer upp samt!!'
              : 'ÞAÐ ER MINN MAÐUR!! Ég verð þarna með þér allan tímann!' },
          { sp: 'ARNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'BERGUR', side: 'client', sender: 'ARNAR', mood: standingFirm ? 'happy' : 'thinking',
            text: standingFirm ? 'HAHA! KLÁRLEGA! Takk, Bergur. Góða nótt.' : '…Já. Góða nótt, Bergur.' },
          { sp: standingFirm ? 'ARNAR (LEGGUR Á • RÓLEGUR)' : 'ARNAR (LEGGUR Á • SPENNTUR)', cls: '', peer: false, mood: standingFirm ? 'happy' : 'anxious',
            text: standingFirm
              ? `„VÁ ${p}!! ÉG STÓÐ UPP FYRIR MÉR, HLÓ MEÐ HONUM — OG HANN HLUSTAÐI!! Mér létti svo mikið að hnéð er alveg slakt fyrir lokaprófið!“`
              : `„Úff ${p}… ég hikaði aðeins þarna. Hjartað fór aftur á 160, en ég ætla samt ekki aftur í skuggahornið — við höldum mínu plani næst!“` }
        ],
        choices: [
          { label: '„Þú stýrir taktinum — ákveðum saman hvaða leikhlé og mörk skipta þig mestu máli að taka með inn í lokadaginn!“', trust: 10, proc: 4, nextDayLoadDelta: d7Bonus, unlockTraits: true, mood: 'happy', resp: `„Takk fyrir ALLA vikuna, ${p}!! Sjáumst á lokadeginum — 70% YFIRVEGUN, 100% HJARTA!!“` },
          { label: '„Verndum svefninn og kælum hnéð vel í kvöld svo þú mætir úthvíldur og skýr í lokaprófið.“', trust: 8, pat: 3, mot: 2, nextDayLoadDelta: d7Bonus, unlockTraits: true, mood: 'interested', resp: '„Gott plan! Létt teygja, kalt leikhlé og heimsmet í rólegum svefni í nótt!“' },
          { label: '„Passaðu bara að ná útskriftarviðmiðunum á lokadeginum svo yfirmaðurinn minn fái góðar tölur í skýrsluna.“', trust: -7, nextDayLoadDelta: d7Bonus, mood: 'gruff', resp: '„Jæja… ég ætla samt í fyrsta sinn að gera þetta fyrir mig og hnéð mitt, ekki einhverja skýrslu.“' },
          { label: '„Ég skal bara skrifa nákvæma mínútuáætlun fyrir þig í kvöld svo þú þurfir ekkert að hugsa um neitt.“', trust: -4, nextDayLoadDelta: d7Bonus, mood: 'thinking', resp: '„Nei, ég vil eiga planið sjálfur — það er einmitt það sem ég er búinn að læra hérna!“' }
        ]
      };
    }

    // --- DAGUR 7: 3 ÚTSKRIFTARLOK (day7_grad) ---
    if (S.coreProjectDone) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'ARNAR (24 • MEÐ BALLETTSKÓNA)', cls: '', mood: 'happy', text: `„{SÆLL|SÆL|SÆLT} ${p}!! Ég kom með smá sýnishorn með mér á útskriftardaginn — og í þetta sinn eru þeir EKKI faldir neðst undir blautu handboltaskónum!!“` },
          { sp: '🩰 BALLETTSKÓRNIR Á BORÐINU', cls: '', mood: 'interested', text: '(Arnar dregur hvíta ballettskó hátíðlega upp úr Henson-töskunni eins og meistarabikar og leggur þá á borðið með breiðu, afslöppuðu brosi.)' },
          { sp: 'ARNAR (24)', cls: '', mood: 'happy', text: `„Veistu hvað? Mér er ORÐIÐ ALVEG SAMA þótt allt Ísland viti það!! Ég fór í ballett fyrir hnéð, hélt áfram af því ég elska tónlistina, jafnvægið og hópinn — ég er 100% MJÚKUR SVANUR í Henson-galla og ég þarf aldrei aftur í skuggahornið! Takk fyrir mig, ${p}!!“` }
        ],
        choices: [
          { label: '🏆 „Til hamingju með gull-útskriftina, Arnar — þú fannst þinn eigin takt!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    if (S.coreProjectUnlocked) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'ARNAR (24 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'happy', text: `„{Sæll|Sæl|Sælt}, ${p}!! Ég náði ekki alveg á stóra sviðið áður en vikan rann út — EN ballettskórnir eru komnir efst í íþróttatöskuna mína og ég mæti aftur í tíma á þriðjudaginn!!“` },
          { sp: '📋 LEIKPLAN & NÝR TAKTUR', cls: '', mood: 'interested', text: '(Arnar leggur skýra álags- og leikhléaáætlun á borðið og glottir hlýlega.)' },
          { sp: 'ARNAR (24)', cls: '', mood: 'happy', text: `„Hnéð er stöðugt, bremsan í hausnum virkar og ég skammast mín ekki lengur fyrir það sem gefur mér gleði! Takk fyrir bestu viku ársins, ${p}!!“` }
        ],
        choices: [
          { label: '🎓 „Til hamingju með útskriftina, Arnar — þú tókst stjórn á taktinum!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    return {
      isGraduation: true,
      lines: [
        { sp: 'ARNAR (24 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt}, ${p}!! Mig langaði að þakka þér almennilega áður en ég geng út af Færibandinu í dag!“` },
        { sp: '📋 ÁLAGSÁÆTLUN Á BORÐINU', cls: '', mood: 'interested', text: '(Arnar leggur skýrt vikuskipulag með jöfnum æfingum, svefntíma og föstum leikhléum á skrifborðið.)' },
        { sp: 'ARNAR (24)', cls: '', mood: 'happy', text: `„Ég er hættur að rjúka úr 1000% beint niður í skuggahornið í hvert sinn sem einhver öskrar ‚Seoul ’88!‘. Ég er ennþá hjartað í hópnum, hnéð þolir daginn og ÉG ræð hraðanum sjálfur! Takk fyrir frábæra hjálp, ${p}!!“` }
      ],
      choices: [
        { label: '🎓 „Til hamingju með útskriftina, Arnar — haltu þínum eigin hraða!“ ▶', finishGrad: true, gold: true }
      ]
    };
  }
};
