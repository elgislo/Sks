// ============================================================================
// SIGRÚN — GÖGN (CLIENT_SIGRUN). Teiknun er í art.js, sem hlaðast þarf á undan.
// ============================================================================

// ============================================================================
// SKJÓLSTÆÐINGUR: SIGRÚN
// ============================================================================
const CLIENT_SIGRUN = {
  id: 'sigrun',
  name: 'Sigrún',
  inflections: { nom: 'Sigrún', acc: 'Sigrúnu', dat: 'Sigrúnu', gen: 'Sigrúnar' },
  age: 46,
  job: 'Grunnskólakennari og móðir',
  maxDays: 7,
  maxRelapses: 3,
  copmInit: 2.5,

  // Séreiginleiki Sigrúnar (hún segir aldrei nei) er nú spilaður í Stiganum: stigi.stjorn = 'kassar'.
  // Næstu þrjú gildi eru ekki notuð síðan Stiginn kom; þau eru geymd vegna textans.
  overCompliant: true,
  overCompliantLoad: { balanced: 8, ambitious: 15 },
  copmOverCompliant: {
    balanced: '„Ertu alveg viss, {elsku vinur|elsku vinkona|elskan mín}? …Já, auðvitað — þú ert nú sérfræðingurinn hérna! Ég skal bara herða mig upp og reyna mitt allra besta fyrir þig.“',
    ambitious: '„Ó, jæja… mér líst nú satt best að segja ekkert of vel á þetta stökk, en ef þú segir að ég eigi að gera það þá segi ég auðvitað já!“'
  },

  drawPortrait: drawSigrun,
  drawSecondaryPortrait: drawGroa,
  visuals: {
    vnRoom: 'clinic',
    copmRoom: 'sunset',
    officeRoom: 'ot_office',
    drawVnCharacter: drawSigrunVn,
    tal: { hvirfill: 14, munnur: 104, haka: 122, kinn: 156, bord: 184, midja: 108, pcX: 26, pcY: -6 },   // talblöðrur, sjá js/engine/talblodrur.js
    drawWorkshopChar: drawSigrunWorkshop
  },

  followUpDayMap: { 1: 'day1_guilt', 2: 'day2_groa', 3: 'day3_quiet', 4: 'day4_book', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' },
  getFollowUpDayMap: (S) => (S && S.coreProjectUnlocked)
    ? { 1: 'day1_guilt', 2: 'day2_groa', 3: 'day3_quiet', 4: 'day4_book', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' }
    : { 1: 'day1_guilt', 2: 'day2_groa', 3: 'day3_quiet', 4: 'day4_help', 5: 'day5_steady', 6: 'day5_call_back', 7: 'day7_grad' },
  phoneDays: [2, 5],
  getPhoneDays: (S) => (S && S.coreProjectUnlocked) ? [2, 5] : [2, 6],
  resolveDailyChallenge: (dayNum, S, list) => {
    if (!S || S.coreProjectUnlocked) return null;
    if (dayNum === 5) {
      const d6 = list.find(c => c.id === 's_d6' || c.day === 6);
      return d6 ? { ...d6, day: 5, hp: 490 } : null;
    }
    if (dayNum === 6) {
      const d5 = list.find(c => c.id === 's_d5' || c.day === 5);
      return d5 ? { ...d5, day: 6, hp: 540 } : null;
    }
    return null;
  },

  openingGreeting: (playerName) =>
    `„Nei sko, {sæll|sæl|sælt} elsku ${playerName}! Mikið rosalega er nú gott að sjá þig — ertu alveg viss um að þér sé ekki kalt hérna á stofunni? Þú lítur nú út fyrir að vera {búinn|búin|búið} að hlaupa í allan morgun, hjartað mitt! Ég er með aukapenna, plástra og rjómakaramellur í töskunni ef þig vantar. En annars — ég hef bara allt í ljómandi fínu lagi, Dr. Björn bað mig bara um að kíkja hingað til þín.“`,
  crisisSavedLine: (playerName) =>
    `„…Allt í lagi, elsku ${playerName}. Ég set töskuna niður á gólfið og sest aftur. Einn séns enn — en ef ég fer aftur að brosa og segja ‚ekkert mál‘ þegar ég er alveg tóm, þá lofarðu mér að stoppa mig.“`,
  dropoutQuote: (playerName) =>
    `„Æi, elsku ${playerName}… þú ert nú með svo mikið á þinni könnu hérna á Færibandinu. Ég vil bara ekki vera að taka pláss frá fólki sem þarf meira á þér að halda.“`,

  epilogue: (S) => S.coreProjectDone
    ? 'Sigrún er komin aftur í 50% kennslu án aukanefndastarfa, hittir gömlu vinkonurnar í padel á fimmtudögum og Gróa hringir nú á undan sér áður en hún kemur í heimsókn. Heima við skrifborðið er glæpasagan komin í þriðja kafla — þar sem frek eldri frænka fær heldur óvænta rjómakaramellu í kaffiboði — og Sigrún fullyrðir enn í fullri einlægni við manninn sinn að persónurnar séu „algjörlega skáldaðar“.'
    : S.coreProjectUnlocked
    ? 'Sigrún er byrjuð í 50% kennslu á eigin forsendum, heldur fastri hvíldarstund á bak við lokaða hurð og hittir vinkonurnar reglulega í padel. Handritið er komið upp úr skúffunni á borðið heima — hún skrifar einn og einn kafla þegar enginn er að biðja hana um neitt.'
    : 'Sigrún er komin af stað í 50% kennslu með skýr vinnulok klukkan fjögur, verndar hvíldina sína án afsökunar og lætur engan lengur ganga yfir mörkin sín. Hún hefur ekki setið föst í bílnum í heimkeyrslunni einu sinni frá útskrift.',

  endBossMemo: (S, res) => {
    if (res === 'graduated') {
      return S.coreProjectDone
        ? `📩 YFIRMAÐUR: „Tölurnar hjá Sigrúnu komu frábærlega út, ${S.playerName}. Ég skil reyndar alls ekki hvað einhver morðgáta um heimatilbúnar karamellur hafði með starfsendurhæfingu að gera — en næsti skjólstæðingur er þegar mættur á biðstofuna.“`
        : `📩 YFIRMAÐUR: „Góðar útskriftartölur hjá Sigrúnu, ${S.playerName} — útskrifuð á réttum tíma. Næsta tilvísun er þegar komin í innhólfið þitt.“`;
    }
    if (res === 'dropout') {
      return `📩 YFIRMAÐUR: „Sigrún færð af listanum án útskriftar (${S.day}. dagur). Biðlistinn bíður ekki, ${S.playerName} — næsta tilvísun er tilbúin.“`;
    }
    return `📩 YFIRMAÐUR: „Sjö dagar eru liðnir hjá Sigrúnu, ${S.playerName}. Kerfið leyfir ekki framlengingu — ég tek málið af listanum. Hvernig þetta fer kemur víst í ljós.“`;
  },

  // --------------------------------------------------------------------------
  // 1. FALIÐ KJARNAVERKEFNI (Andleg vídd í CMOP-E — Gullspjald!)
  // --------------------------------------------------------------------------
  coreProject: {
    cardId: 'sigrun_book',
    title: 'Handritið í skúffunni (Glæpasagan)',
    maxSteps: 3,
    unlockIntro: 'Þú sást í gegnum elskulega umönnunarbrosið hennar Sigrúnar og gafst henni leyfi til að eiga sína eigin rödd. <strong>Handritið í skúffunni</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)!<br><br>Það kostar hana mikið hugrekki í upphafi og er þyngsta spilið í stokknum. Í hvert sinn sem þú <strong>spilar því</strong> tekur verkefnið eitt skref. Eftir <strong>3 skref</strong> er það orðið eitt sterkasta spilið þitt.',
    diag100UnlockIntro: '<em>„Nei sko, hjartað mitt… það þýðir bara ekkert að bjóða þér karamellur og skipta um umræðuefni! Mér líður í fyrsta sinn eins og einhver sjái mig almennilega. Kannski… kannski þori ég loksins að draga gömlu stílabókina upp úr skúffunni.“</em><br><br>Þú náðir <strong>100% réttu mati</strong> á MOHOST &amp; Áhugalista — <strong>Handritið í skúffunni</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)! Spilaðu því <strong>3 sinnum</strong> og það verður eitt sterkasta spilið þitt.',
    steps: [
      {
        name: '★ Handritið: Opna skúffu', cost: 2, base: 26, load: 40, roleHint: 'work', shortStat: '★26 • 1/3',
        desc: 'Skref 1/3: Þungt fyrsta skref — draga stílabókina fram og skrifa 10 mínútur bara fyrir sjálfa sig!',
        bubble: '„Ég opnaði loksins gömlu stílabókina! Það kostaði mig alvöru hnút í magann — en um leið og penninn fór af stað gleymdi ég öllu!“'
      },
      {
        name: '★ Handritið: Fyrsti kafli', cost: 2, base: 36, load: 36, roleHint: 'work', shortStat: '★36 • 2/3',
        desc: 'Skref 2/3: Skrifa kaffiboðssenuna — krefst góðs undirbúnings!',
        bubble: '„Aðalpersónan mín býður freku eldri frænkunni ósköp sérstaka heimatilbúna karamellu — bara klassísk lítil gáta, {elsku vinur|elsku vinkona|elskan mín}!“'
      },
      {
        name: '★ Handritið: Eigin rödd', cost: 2, base: 46, load: 32, roleHint: 'work', shortStat: '★46 • 3/3!',
        desc: 'Skref 3/3: Leyfa sögunni að vera beitt og heiðarleg án þess að stroka hana út af samviskubiti!',
        bubble: '„Ég strokaði ekki út eina einustu línu! Það er alveg ótrúlegt hvað manni léttir við að skrifa svona skáldskap!“'
      },
      {
        name: '★ Glæpasagan (Trompspil!)', cost: 1, base: 52, load: 8, draw: 1, comboBonus: 0.3, roleHint: 'work', shortStat: '★52 • TROMP!',
        desc: 'Kjarnaverkefni klárað! Létt og gefandi iðja sem er komin til að vera.',
        bubble: '„Nú er stílabókin ofan í töskunni hjá mér — rétt við hliðina á karamellunum. Bara handa mér!“'
      }
    ],
    completeTitle: '📖 KJARNAVERKEFNI LOKIÐ: HANDRITIÐ Í SKÚFFUNNI!',
    completeStory: 'Sigrún leggur handskrifaða stílabók á borðið með ekta, afslöppuðu brosi — hún réttir ekki til blýantana þína og spyr ekki hvort þér sé kalt:<br><br><em>„Veistu, {elsku vinur|elsku vinkona|elskan mín}… ég hélt alltaf að góður kennari og góð mamma mætti ekki einu sinni hugsa svona villtar sögur, hvað þá skrifa þær. Aðalpersónan mín er reyndar farin að plana annan kafla um frekan foreldrafund — en það er auðvitað bara skáldskapur! Takk fyrir að leyfa mér að finna röddina mína aftur.“</em><br><br><strong>🏆 Bónus:</strong> Glæpasagan verður <strong>trompspil</strong> (★52, +8% álag, +1 spil &amp; +0.3×) • +12% Traust • +10 Hvatning • +1,5 COPM Ánægja!'
  },

  // --------------------------------------------------------------------------
  // 2. COPM MARKMIÐ (Dagur 1 alltaf sg_rest; #2 og #3 út frá lægsta MOHOST!)
  // --------------------------------------------------------------------------
  // Stiginn (js/engine/copm_stigi.js): COPM-markmiðasetningin sem smáleikur. Snið í _template.js.
  stigi: {
    stjorn: 'kassar', brosir: true, tilraunir: [3, 3, 3], sky: [[4], [5], [2, 5]],
    kynning: 'Sigrún segir aldrei nei. Ýttu kössunum burt fyrir hana.',
    kassar: ['GRÓA', 'SKÓLINN', 'KÖKUR', 'ÞVOTTUR', 'SKUTL', 'FUNDUR', 'GJAFIR'],
    taeki: [{ id: 'skilti', krefst: 'comm' }, { id: 'kaffi', krefst: 'felag' }], skiltiHint: 'Skilti: hér leggur hún alla kassana frá sér',
    hlutir: { sg_rest: 'stoll' },
    intro: { sg_rest: '„Mig langar bara að geta setið ein í tíu mínútur án þess að skammast mín.“' },
    ped: { har: '#6b4228', harL: '#8a5837', hud: '#f4cfb3', hudS: '#d7a889', bolur: '#7c243a', bolurS: '#591628', bux: '#4a4038', snid: 'skyrta', hnutur: true },
    t: {
      fer: '„Já já, elskan, þetta er ekkert mál!“', hvild: '„Æ, ég gríp þetta bara líka.“', nei: '„Nei takk. Ekki núna.“',
      threk: '„Allt í góðu! Ég þarf bara … aðeins …“',
      hatt: '„Já já, ég redda mér …“',
      leid: '„Er ég fyrir? Ég get alveg farið, elskan.“',
      vann: '„Sástu þetta? Ég fór alla leið. Og ég sagði nei!“',
      hluti: '„Hér er bara notalegt. Hér ætla ég að vera.“'
    }
  },
  // Ekki notað síðan Stiginn kom (dagur 1 verður smáleikur); textinn er geymdur.
  copmDecline: {
    balanced: '„Æi, hjartað mitt… ég held ég treysti mér nú ekki alveg í svona stórt skref strax.“',
    ambitious: '„Nei, {elsku vinur|elsku vinkona|elskan mín}, ég verð eiginlega að biðja um að byrja aðeins smærra ennþá.“'
  },
  copmPool: [
    {
      id: 'sg_rest', firstGoal: true, area: 'Sjálfsumönnun', art: 'rest', domain: 'pat', tag: '🔄 Hvíld', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Hvíldarstund ein í næði (án samviskubits)',
      clientIntro: '„Æi, {elsku vinur|elsku vinkona|elskan mín}, þetta hljómar nú eiginlega kjánalega — en ef ég sest niður ein í fimm mínútur fæ ég strax hnút í magann yfir öllu sem ég ætti að vera að gera fyrir aðra. Mig langar bara að geta átt rólega stund ein í þögn án þess að skammast mín.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – 10 mín. kaffibolli í þögn á morgnana',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – 20 mín. dagleg hvíld á bak við lokaðar dyr',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst morgun- og kvöldhvíld sem heimilið virðir',
          sub: 'Krefjandi markmið — ef Traust er of lágt samþykkir Sigrún af hlýðni, en við gott Traust skilar það öflugasta blöndubónusnum!'
        }
      },
      reactAccept: {
        gentle: '„Tíu mínútur áður en hinir vakna… já, elsku hjartað mitt, það held ég að ég þori alveg að prófa!“',
        balanced: '„Tuttugu mínútur á bak við lokaða hurð… úff, það kitlar smá í magann, en það er akkúrat það sem ég þarf.“',
        ambitious: '„Ókei — ég treysti þér alveg í þetta! Við festum alvöru hvíldarrútínu sem allir heima læra að virða.“'
      },
      stages: [
        { name: 'Lokuð hurð', base: 15, load: -10, solo: true, shortStat: '★15 • -10% álag', desc: 'COPM-markmið (Stig I): Fyrstu 10 mínúturnar ein í þögn.', roleHint: 'calm' },
        { name: 'Hvíld í næði +', base: 20, load: -16, solo: true, draw: 1, shortStat: '★20 • -16% & blanda', desc: 'COPM-markmið (Stig II): Öruggari hvíld án sektarkenndar.', roleHint: 'calm' },
        { name: 'Friðhelg stund', base: 26, load: -22, solo: true, draw: 1, shortStat: '★26 • -22% & blanda!', desc: 'COPM-markmið (Stig III): Sjálfvirk, samviskulaus hvíldarvenja.', roleHint: 'calm' }
      ]
    },
    {
      id: 'sg_padel', area: 'Tómstundir', art: 'group', domain: 'vol', tag: '🎾 Vinkonur', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Padel með stelpunum (endurheimta vinkonur)',
      clientIntro: '„Veistu… ég er búin að missa allt samband við gömlu vinkonurnar mínar síðustu tvö ár af því allt fór í skólann og heimilið. Þær spila stundum padel saman — og ég sakna þess svo mikið að hlæja með einhverjum þar sem ég þarf ekki að sjá um neinn!“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – senda vinkonunum stutt skilaboð',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – mæta í einn stuttan padel-tíma með stelpunum',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst vikuleg padel-stund og spjall á eftir',
          sub: 'Krefjandi markmið — ef Traust er of lágt samþykkir Sigrún af hlýðni, en við gott Traust skilar það öflugasta blöndubónusnum!'
        }
      },
      reactAccept: {
        gentle: '„Bara eitt lítið skilaboð í spjallgrúppuna? Já, {elsku vinur|elsku vinkona|elskan mín}, ég get alveg látið verða af því!“',
        balanced: '„Einn stuttur padel-tími… vá, ég fæ alveg fiðring í magann bara við að hugsa um það!“',
        ambitious: '„Nú jæja, látum slag standa — ég fer aftur á völlinn með stelpunum í hverri viku!“'
      },
      stages: [
        { name: 'Vinkonuskilaboð', base: 18, load: 14, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Fyrsta skrefið í að endurheimta gömlu vinkonurnar.', roleHint: 'work' },
        { name: 'Padel-tími +', base: 24, load: 10, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Hlæja á vellinum á jafningjagrundvelli.', roleHint: 'work' },
        { name: 'Padel m/ stelpunum!', base: 32, load: 6, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Endurheimt vinátta og lífsgleði.', roleHint: 'work' }
      ]
    },
    {
      id: 'sg_boundaries', area: 'Framleiðni', art: 'shield', domain: 'comm', tag: '🛡️ Mörk', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Setja mörk & skipta heimilisverkum',
      clientIntro: '„Ég sé alveg að ég segi alltaf já áður en fólk nær að klára setninguna — heima, í skólanum og við tengdamömmu. Svo stend ég uppi með öll verkin ein og spring. Mig langar að læra að deila ábyrgðinni og segja kurteist nei.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – deila einu daglegu heimilisverki með fjölskyldunni',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – skýr verkaskipting heima & 24 tíma svarfrestur',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – skýr mörk gagnvart bæði heimili og tengdamömmu',
          sub: 'Krefjandi markmið — ef Traust er of lágt samþykkir Sigrún af hlýðni, en við gott Traust skilar það öflugasta blöndubónusnum!'
        }
      },
      reactAccept: {
        gentle: '„Bara eitt verkefni sem unglingarnir og maðurinn minn sjá alveg um… já, það er gott fyrsta skref!“',
        balanced: '„Verkaskipting og svarfrestur — það gefur mér loksins svigrúm til að anda áður en ég segi já.“',
        ambitious: '„Húff… að standa á mínu við bæði heimilið og Gróu! En ég treysti þér — förum í þetta!“'
      },
      stages: [
        { name: 'Verkaskipting', base: 18, load: 12, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Færa eitt daglegt heimilisverk yfir á aðra.', roleHint: 'prep' },
        { name: 'Skýr mörk +', base: 24, load: 8, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Kurteist „nei“ án langra afsakana.', roleHint: 'prep' },
        { name: 'Jafningjamörk', base: 32, load: 4, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Traust mörk heima og í samskiptum.', roleHint: 'prep' }
      ]
    },
    {
      id: 'sg_corner', area: 'Framleiðni', art: 'quiet_corner', domain: 'env', tag: '🏡 Rými', fit: 'ok', importance: 8, initP: 2, initS: 3,
      title: 'Eigið kyrrðar- og skrifhorn heima',
      clientIntro: '„Sófinn heima er alltaf undirlagður af skólatöskum og eldhúsborðið af verkefnum annarra. Ég á bókstaflega engan einasta stól eða borðhorn heima hjá mér sem er bara mitt.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – ryðja einn hægindastól og lítið hliðarborð',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – afmarka eigið kyrrðarhorn með bókum og lampa',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – fullbúið friðhelgt skrif- og lestrarhorn',
          sub: 'Krefjandi markmið — ef Traust er of lágt samþykkir Sigrún af hlýðni, en við gott Traust skilar það öflugasta blöndubónusnum!'
        }
      },
      reactAccept: {
        gentle: '„Bara einn stóll og lítið borð sem enginn má henda íþróttatöskum á… mikið hljómar það vel!“',
        balanced: '„Lítill lampi, bók og minn eigin reitur — já, hjartað mitt, ég sé þetta alveg fyrir mér!“',
        ambitious: '„Fullbúið skrifhorn bara fyrir mig! Það er löngu kominn tími til!“'
      },
      stages: [
        { name: 'Eigið borðhorn', base: 18, load: 12, solo: true, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Ryðja eitt horn heima fyrir sjálfa sig.', roleHint: 'prep' },
        { name: 'Kyrrðarhorn +', base: 24, load: 8, solo: true, draw: 1, shortStat: '★24 • +1 & blanda', desc: 'COPM-markmið (Stig II): Persónulegt rými sem kveikir sköpun.', roleHint: 'prep' },
        { name: 'Skrifhornið mitt', base: 32, load: 4, solo: true, draw: 1, shortStat: '★32 • Stór blanda!', desc: 'COPM-markmið (Stig III): Friðhelgt eigið rými heima.', roleHint: 'prep' }
      ]
    },
    {
      id: 'sg_walk', area: 'Tómstundir', art: 'walk', domain: 'mot', tag: '🚶 Útivera', fit: 'ok', importance: 7, initP: 3, initS: 3,
      title: 'Erindalaus göngutúr ein í ró',
      clientIntro: '„Ég er alltaf á hlaupum út um allt — en alltaf bara til að sækja eitthvað í búðina, skutla unglingunum eða sinna erindum fyrir aðra. Mig langar að ganga bara út í loftið ein án þess að vera á leiðinni í nokkra búð.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – 10 mínútna hringur ein án innkaupalista',
          sub: 'Örugg byrjun — lægra álag og kemst hraðar upp í Stig III (endurmat). Hóflegur blöndubónus á Stig II–III.'
        },
        balanced: {
          name: 'Passlegt skref – regluleg erindalaus ganga í þögn',
          sub: 'Jafnvægi í áskorun — sterkur blöndubónus á Stig II (+0,25×) og Stig III (+0,5×).'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst dagleg útivera með símann heima',
          sub: 'Krefjandi markmið — ef Traust er of lágt samþykkir Sigrún af hlýðni, en við gott Traust skilar það öflugasta blöndubónusnum!'
        }
      },
      reactAccept: {
        gentle: '„Tíu mínútur án þess að koma við í Krónunni… haha, það verður nú aldeilis nýbreytni!“',
        balanced: '„Regluleg ganga bara til að anda að mér loftinu — já, það hreinsar hugann strax.“',
        ambitious: '„Skilja símann eftir heima og ganga á hverjum degi! Ég er til!“'
      },
      stages: [
        { name: 'Erindalaus ganga', base: 15, load: -10, solo: true, shortStat: '★15 • -10% álag', desc: 'COPM-markmið (Stig I): Stutt útivera ein í ró.', roleHint: 'calm' },
        { name: 'Ganga í þögn +', base: 20, load: -16, solo: true, draw: 1, shortStat: '★20 • -16% & blanda', desc: 'COPM-markmið (Stig II): Regluleg ganga án erinda.', roleHint: 'calm' },
        { name: 'Frjáls göngutúr', base: 26, load: -22, solo: true, draw: 1, shortStat: '★26 • -22% & blanda!', desc: 'COPM-markmið (Stig III): Endurnærandi dagleg útivera.', roleHint: 'calm' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 3. KLÍNÍSKUR PRÓFÍLL (6 svið MOHOST [FAIR: 2×R, 2×I, 2×A, 0×F] + MOHO)
  // --------------------------------------------------------------------------
  mohostInit: { vol: 22, pat: 26, comm: 38, proc: 52, mot: 48, env: 34 },
  trueMohost: { vol: 'R', pat: 'R', comm: 'I', proc: 'A', mot: 'A', env: 'I' },
  trueInterests: ['cultural', 'physical'],
  trueSocialPref: 'solo',
  mohoProfile: {
    initCausation: 'low',
    lowCausationQuote: '„Ég skal auðvitað redda öllu fyrir alla aðra, {elsku vinur|elsku vinkona|elskan mín} — mér finnst bara eins og ég þurfi leyfi til að sitja kyrr í tíu mínútur sjálf.“',
    value: {
      code: 'GILDI: HLÝJA & EIGIÐ VIRÐI',
      short: 'Umhyggja & eigið virði',
      full: 'Að geta sinnt öðrum af hlýju án þess að þurfa að fórna sjálfri sér til að eiga rétt á að taka pláss.',
      rule: 'Gildisspil: +5 & +1% Traust',
      matchGroups: ['copm', 'core'],
      matchInterests: ['cultural']
    },
    role: {
      code: 'HLUTVERK: KENNARI & MÓÐIR',
      short: 'Kennari, móðir & bjargvættur',
      full: 'Innra hlutverk sem hlýr kennari og móðir sem hefur allt á hreinu fyrir aðra, en er að læra að eiga líka eigin þarfir.',
      rule: 'Hlutverksspil: +5',
      matchDomains: ['proc'],
      matchInterests: ['physical']
    },
    envPhysical: 'Heimili undirlagt af verkefnum annarra án nokkurs friðhelgs rýmis; bíllinn í heimkeyrslunni varð síðasta athvarfið.',
    envSocial: 'Innhverf og þarf þögn til að hlaða sig, en ofurgagnrýnin tengdamóðir (Gróa) og væntingar annarra ganga yfir mörkin hennar.'
  },
  starterCurses: ['curse_doubt', 'curse_pressure'],

  // --------------------------------------------------------------------------
  // 4. BJARGRÁÐ (6 stk., samhengissía m/ activeDays → hámark 3 virk per dag!)
  //    & 5 MORGUNPÓSTAR (D2–D6, engar endurtekningar, blönduð `?` í svörum!)
  // --------------------------------------------------------------------------
  copingTools: [
    {
      id: 'tool_timer', icon: '⏱️', art: 'pacing', name: '10 mín. tímarammi', cmopLens: 'occ', starter: true,
      effect: 'zeroLoad', loadDelta: 0, activeDays: [1, 2, 3, 4],
      desc: '🛠️ Iðja • Kennaratímamælirinn fyrir þig sjálfa. Gildir um lotuna sem þú ert að leggja í núna: hún getur ekki orðið Of þung. Vanti stuðning telst hún Næstum og þreytan kemur ekki.',
      quote: '„Nú jæja — næstu tíu mínútur á klukkunni tilheyra mér og engum öðrum.“'
    },
    {
      id: 'tool_quiet_break', icon: '🚪', art: 'quiet_corner', name: '5 mín. áreitishlé í næði', cmopLens: 'env',
      effect: 'muteRule', loadDelta: -15, activeDays: [2, 5, 7],
      desc: '🏠 Umhverfi • Stíga afsíðis í 5 mín. án útskýringa: Regla dagsins gildir ekki meira í dag.',
      quote: '„Ahh… bara fimm mínútur í þögn án þess að nokkur kalli á mig. Ég næ strax andanum.“'
    },
    {
      id: 'tool_pause_reply', icon: '💬', art: 'shield', name: '24 tíma svarfrestur', cmopLens: 'occ',
      effect: 'doubleDmg', loadDelta: -8, activeDays: [3, 5, 7],
      desc: '🛠️ Iðja • „Ég athuga dagskrána og læt vita“. Gildir um lotuna sem þú ert að leggja í núna: hún hefur fjórðungi meiri áhrif á áskorunina.',
      quote: '„Ég sagði ekki já á staðnum! Bara það að kaupa mér sólarhring breytir öllu.“'
    },
    {
      id: 'tool_transition_breath', icon: '🌬️', art: 'breath', name: '5 mín. skiptihlé & öndun', cmopLens: 'person',
      effect: 'redraw', loadDelta: -20, activeDays: [4, 6],
      desc: '🧠 Manneskja • 5 mín. jarðtenging áður en gengið er inn í næsta hlutverk: Ný spil á hendi.',
      quote: '„Fimm rólegir andardrættir áður en ég opna dyrnar — hugurinn hreinsast strax.“'
    },
    {
      id: 'tool_guiltfree_rest', icon: '☕', art: 'coffee', name: 'Hvíldarpása án afsökunar', cmopLens: 'person',
      effect: 'cool', loadDelta: -25, activeDays: [5, 6],
      desc: '🧠 Manneskja • Róar taugakerfið og sektarkenndina: Tekur burt eitt þreytumerki. Sé ekkert komið ver það gegn því næsta.',
      quote: '„Ég má alveg sitja kyrr í fimm mínútur án þess að biðja nokkurn afsökunar.“'
    },
    {
      id: 'tool_brain_dump', icon: '📝', art: 'book', name: 'Tæma hugann á blað', cmopLens: 'occ',
      effect: 'extraPlay', loadDelta: 0, activeDays: [6, 7],
      desc: '🛠️ Iðja • Skrifa hringhugsanir og áhyggjur á blað og loka bókinni: Stutt aukalota í lok dags. Hún tekur fjórðung af venjulegu lífi en gefur fullt XP.',
      quote: '„Um leið og allt fór niður á blaðið hætti hausinn að snúast í hringi — ég fékk alveg auka orku!“'
    }
  ],

  toolUnlockTalks: [
    {
      toolId: 'tool_quiet_break',
      forDays: [2],
      forChallengeId: 's_d2',
      topic: 'Kaffiboðið hjá tengdamömmu í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn, {elsku vinur|elsku vinkona|elskan mín}! Vonandi svafstu nú vel — þú ert alltaf svo {duglegur|dugleg|duglegt} hérna. Ég vildi bara skrifa stuttan póst af því í dag er kaffiboð hjá Gróu tengdamömmu og ég finn strax kvíðahnút. Full stofa af fólki, endalausar athugasemdir og allir ætlast til að ég helli upp á og haldi uppi fjörinu.“',
          opts: [
            { kind: 'wrong', label: '„Satt best að segja svaf ég frekar illa líka — geturðu ekki bara hringt þig inn veika og sleppt boðinu?“', resp: '„Æi aumingja þú að sofa illa! En nei, ég get ekki skrópað hjá Gróu — þá fæ ég aldrei frið. Gleymdu því að ég hafi skrifað.“' },
            { kind: 'closed', label: '„Æi, svona boð geta verið mjög lýjandi — viltu ekki bara reyna að sitja stutt og fara snemma heim?“', resp: '„Já, ætli ég reyni það ekki bara, hjartað mitt. Takk fyrir svarið!“' },
            { kind: 'open', label: '„Takk fyrir póstinn — en höldum fókusnum á þér í dag. Hvað gerist venjulega hjá þér þegar áreitið og athugasemdirnar í svona boði byrja að hlaðast upp?“', resp: '„Ég brosi bara enn breiðar, tek að mér að ganga frá bollunum og fer að spyrja alla hvernig þeir hafi það — á meðan brjóstið herpist saman og ég verð gjörsamlega tóm að innan.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Um leið og ég stend í korter í þvögunni í eldhúsinu finnst mér eins og loftið klárist í herberginu og mig langar helst að hverfa.“',
          opts: [
            { kind: 'wrong', label: '„Hefurðu ekki bara prófað að segja Gróu beint framan í hana að hætta þessum athugasemdum?“', resp: '„Segja það beint framan í hana í miðju boði?! Þú þekkir greinilega ekki Gróu… látum þetta bara eiga sig.“' },
            { kind: 'closed', label: '„Það er mjög algengt að verða yfirkeyrð í fjölmenni þegar orkan er lítil — þú kemst í gegnum þetta.“', resp: '„Já, auðvitað geri ég það. Takk fyrir huggunina!“' },
            { kind: 'open', label: '„Hvað er það sem stoppar þig á því augnabliki í að stíga aðeins út úr herberginu og ná andanum?“', resp: '„Mér finnst það svo ókurteist — eins og allir taki eftir því og Gróa fari strax að spyrja hvort eitthvað sé að mér. Svo ég stend bara kyrr þangað til ég er búin á því.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég fengi bara fimm mínútur ein í þögn án þess að þurfa að útskýra mig fyrir neinum, þá myndi ég þola allt boðið miklu betur.“',
          opts: [
            { kind: 'wrong', label: '„Ertu ekki viss um að það sé bara best að láta manninn þinn sjá um að svara fyrir þig allan tímann?“', resp: '„Nei, ég vil ekki búa til neitt vesen á milli hans og mömmu hans. Gleymum þessu bara.“' },
            { kind: 'closed', label: '„Fimm mínútur geta skipt sköpum — gott að þú vitir hvað þú þarft.“', resp: '„Já, takk {elsku vinur|elsku vinkona|elskan mín}. Sjáumst á eftir!“' },
            { kind: 'open', label: '„Hvað þyrftirðu að hafa tilbúið fyrirfram svo þú getir stigið í 5 mínútna þögn — hvort sem er í boði, heima eða í skólanum — án þess að réttlæta þig?“', resp: '„Kannski bara að ákveða það áður en ég mæti að ég megi fara afsíðis — á baðið, út á svalir eða í tómt herbergi — í fimm mínútur án þess að spyrja um leyfi.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Að líta ekki á það sem flótta heldur bara stutt hlé… en hvað ef mér líður samt eins og ég sé að bregðast gestgjafanum?“',
          opts: [
            { kind: 'wrong', label: '„Þá skaltu bara sitja kyrr í stofunni og taka tvær rjómakaramellur til að dreifa huganum.“', resp: '„Haha, karamellurnar laga nú ekki allt! En takk samt.“' },
            { kind: 'closed', label: '„Þú ert alls ekki að bregðast neinum — reyndu bara að muna það í dag.“', resp: '„Takk fyrir það, {elsku vinur|elsku vinkona|elskan mín}. Ég reyni mitt besta!“' },
            { kind: 'open', label: '„Eigum við að prófa ‚5 mínútna áreitishlé í næði‘ sem skýra reglu í dag: þegar þú finnur þrengslin stígurðu afsíðis í 5 mínútur og kemur svo til baka með nýjan kraft?“', resp: '„…Fimm mínútna áreitishlé í næði! Það virkar ekki bara hjá Gróu — ég gæti notað þetta í frímínútum í skólanum og heima líka! Takk, hjartað mitt!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_pause_reply',
      forDays: [3],
      forChallengeId: 's_d3',
      topic: 'Eftirmálar símtals Gróu & „ég skal redda þessu“',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„{Sæll|Sæl|Sælt} í morgun, elsku hjartað mitt! Ertu {búinn|búin|búið} að fá þér morgunkaffið? Ég vaknaði klukkan sex í dag með samviskubit eftir símtalið frá Gróu um daginn. Ég er þegar búin að lofa að keyra hana í búðina, baka fyrir skólaforeldrafélagið og þrífa geymsluna — allt í dag!“',
          opts: [
            { kind: 'wrong', label: '„Já takk, kaffið var gott! En af hverju sagðirðu bara já við öllu þessu þegar þú ert í veikindaleyfi?“', resp: '„Fyrirgefðu… ég veit alveg að þetta var heimskulegt hjá mér. Ég ætla ekki að tefja þig meir.“' },
            { kind: 'closed', label: '„Þetta er allt of mikið á einum degi — geturðu ekki bara hringt strax og afbókað allt saman?“', resp: '„Ég þori ekki að hringja og svíkja loforðin mín núna… en takk fyrir svarið.“' },
            { kind: 'open', label: '„Ég sé um mitt kaffi — en segðu mér hvað gerist innra með þér á nákvæmlega þeirri sekúndu sem einhver biður þig um greiða.“', resp: '„Orðið ‚já, ekkert mál!‘ er bókstaflega komið út úr munninum áður en heilinn nær að hugsa hvort ég hafi orku! Eins og sjálfvirkur takki.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Svo sit ég eftir tíu mínútum seinna með hnút í maganum og skil ekkert af hverju ég lofaði þessu.“',
          opts: [
            { kind: 'wrong', label: '„Þú verður bara að venja þig á að segja alltaf strax nei við öllu sem fólk biður um.“', resp: '„Segja strax nei við öllu?! Þá fengi ég alveg hjartaáfall af sektarkennd. Nei takk.“' },
            { kind: 'closed', label: '„Þessi sjálfvirki ‚já‘-takki er mjög algengur hjá fólki sem er vant að hjálpa öllum.“', resp: '„Já, hann er greinilega fastur í mér. Sjáumst í tímanum.“' },
            { kind: 'open', label: '„Hvað er það sem gerir það svona erfitt að stoppa í þrjár sekúndur áður en þú svarar?“', resp: '„Þögnin! Mér líður eins og ef ég svara ekki strax þá haldi fólk að ég sé dónaleg eða löt — eins og Gróa sagði í gær.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég þyrfti ekki að segja nei á staðnum, heldur hefði bara einhverja kurteisa setningu til að fresta svarinu… þá næði ég að hugsa málið í ró!“',
          opts: [
            { kind: 'wrong', label: '„Viltu ekki bara biðja mig um að skrifa svörin fyrir þig í hvert sinn sem einhver sendir þér skilaboð?“', resp: '„Nei, {elsku vinur|elsku vinkona|elskan mín}, ég get ekki verið að leggja svoleiðis á þig — þú ert með alveg nóg á þinni könnu!“' },
            { kind: 'closed', label: '„Kurteis biðsetning er mjög góð hugmynd — það ættirðu að prófa!“', resp: '„Já, ég reyni að muna eftir því einhvern tímann. Takk!“' },
            { kind: 'open', label: '„Hvernig myndi kurteis setning hljóma í þinni eigin rödd — eitthvað sem kaupir þér tíma án þess að lofa neinu á staðnum?“', resp: '„Eitthvað eins og: ‚Takk fyrir að spyrja, ég athuga dagskrána mína og læt þig vita á morgun‘! Það hljómar alls ekki dónalegt.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„‚Ég athuga og læt þig vita‘… vá, bara að skrifa það í póstinum létti þyngslunum af brjóstinu á mér!“',
          opts: [
            { kind: 'wrong', label: '„Flott — en mundu samt að svara Gróu innan klukkutíma svo hún verði ekki pirruð.“', resp: '„Innan klukkutíma? Þá er ég komin aftur í sama stressið. Nei takk.“' },
            { kind: 'closed', label: '„Frábær setning — gangi þér vel að nota hana í dag.“', resp: '„Takk fyrir póstinn, {elsku vinur|elsku vinkona|elskan mín}.“' },
            { kind: 'open', label: '„Gerum þetta að föstu verkfæri frá og með deginum í dag: 24 tíma svarfrestur á allar nýjar beiðnir — ertu til í að prófa það?“', resp: '„24 tíma svarfrestur! Ég þarf aldrei að segja já á staðnum aftur — hvorki við Gróu, skólann né nokkurn annan. Þetta er algjör gullmoli!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_transition_breath',
      forDays: [4],
      forChallengeId: 's_d4',
      topic: 'Þungur morgunn & tilfinningin úr bílnum',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn… fyrirgefðu hvað ég er sein að senda póst. Í morgun lagðist þunglyndið yfir mig eins og blautt teppi — þegar ég settist inn í bílinn fékk ég nákvæmlega sömu tilfinningu og daginn sem ég gat ekki stigið út í heimkeyrslunni. Ég er bara alveg dofin.“',
          opts: [
            { kind: 'wrong', label: '„Stundum verður maður bara að rífa sig upp og þvinga sig út úr bílnum, er það ekki?“', resp: '„Ég reyndi það í sex vikur og hrundi… fyrirgefðu að ég hafi truflað þig með þessu.“' },
            { kind: 'closed', label: '„Þungir morgnar í þunglyndi eru ótrúlega erfiðir — þetta léttist örugglega þegar líður á daginn.“', resp: '„Já, vonandi… takk fyrir svarið, {elsku vinur|elsku vinkona|elskan mín}.“' },
            { kind: 'open', label: '„Takk fyrir að segja mér hreint út hvernig morgunninn er. Hvað gerist í líkamanum og huganum á sekúndunni sem þú átt að skipta úr einu hlutverki yfir í annað?“', resp: '„Það er eins og allar kröfur dagsins — kennarinn, mamman, heimilið — komi allar í einu eins og flóðbylgja. Og þá bara slokknar á mér og ég frýs.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Bara að taka í hurðarhúninn — á bílnum, á kennarastofunni eða heima — verður eins og að lyfta þungu fargi.“',
          opts: [
            { kind: 'wrong', label: '„Ertu nokkuð að taka bílinn of mikið? Væri ekki betra að þú tækir bara strætó í dag?“', resp: '„Strætó fullur af fólki þegar mér líður svona? Það myndi alveg ganga frá mér.“' },
            { kind: 'closed', label: '„Umskipti milli staða eru oft erfiðust þegar orkan er í lágmarki.“', resp: '„Nákvæmlega. Ég reyni bara að harka þetta af mér í dag.“' },
            { kind: 'open', label: '„Þegar þú finnur þessa frystingu koma yfir þig í umskiptum — hvað hefur einhvern tímann náð að vekja líkamann varlega aftur án pressu?“', resp: '„Þegar ég hætti að berjast við það í smá stund, læt axlirnar síga, anda hægt frá mér og finn fæturna á gólfinu. Þá minnkar flóðbylgjan.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Vandamálið er bara að um leið og ég stoppa í bílnum eða í forstofunni fæ ég sektarkennd og held ég sé að ‚bila aftur‘.“',
          opts: [
            { kind: 'wrong', label: '„Þú þarft bara að hætta að hugsa um daginn sem þú festist í bílnum — gleymdu því bara!“', resp: '„Ef ég gæti bara ýtt á takka og gleymt því þá hefði ég gert það fyrir löngu.“' },
            { kind: 'closed', label: '„Þú ert alls ekki að bila — þetta er bara líkaminn að biðja um ró.“', resp: '„Takk fyrir að segja það, hjartað mitt. Sjáumst á eftir.“' },
            { kind: 'open', label: '„Hvað myndi breytast ef þessar 5 mínútur áður en þú gengur inn væru ekki ‚frysting‘, heldur viljandi skiptihlé sem þú ákvaðst sjálf að taka?“', resp: '„…Að velja sjálf að stoppa í fimm mínútur og anda áður en ég opna hurðina! Þá er það ekki bilun — heldur skiptistöð!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Fimm mínútur í bílnum, á bekk eða í forstofu áður en næsta hlutverk byrjar… það virkar í raun hvar sem er!“',
          opts: [
            { kind: 'wrong', label: '„Haltu þig samt við að gera þetta bara í bílnum, annars gæti það virkað skrítið á aðra.“', resp: '„Já einmitt… ég má auðvitað ekki líta skrítið út. Gleymum þessu.“' },
            { kind: 'closed', label: '„Þetta er mjög falleg hugsun sem gott er að hafa bak við eyrað.“', resp: '„Takk fyrir það, {elsku vinur|elsku vinkona|elskan mín}.“' },
            { kind: 'open', label: '„Prófum ‚5 mínútna skiptihlé & öndun‘ sem fast bjargráð þegar þunglyndisþokan skellur á — fimm rólegir andardrættir til að skipta um gír á eigin forsendum?“', resp: '„5 mínútna skiptihlé & öndun! Mér líður eins og ég hafi tekið bílinn í heimkeyrslunni til baka — nú er hann ekki lengur óvinur, heldur skiptistöð! Takk!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_guiltfree_rest',
      forDays: [5],
      forChallengeId: 's_d5',
      topic: 'Pressa að heiman & sektarkennd yfir hvíld',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„{Sæll|Sæl|Sælt}, {elsku vinur|elsku vinkona|elskan mín}! Vona að þú sért {búinn|búin|búið} að borða almennilegan morgunmat! Hér heima er allt á suðupunkti fyrir helgina og Gróa er farin að senda skilaboð aftur. Ég settist niður með kaffibolla í fimm mínútur en stökk strax upp af því mér leið eins og ég væri að svíkja alla.“',
          opts: [
            { kind: 'wrong', label: '„Já, ég fékk mér hafragraut — en geturðu ekki bara klárað húsverkin fyrst svo þú fáir frið?“', resp: '„Já, þú hefur örugglega rétt fyrir þér, hjartað mitt — ég dríf mig bara í ryksuguna!“' },
            { kind: 'closed', label: '„Þú ert í veikindaleyfi og mátt alveg drekka kaffið þitt í friði — reyndu að slaka á.“', resp: '„Auðveldara sagt en gert, en takk fyrir hlýju orðin!“' },
            { kind: 'open', label: '„Morgunmaturinn minn er í góðu lagi — en hvaða rödd var það nákvæmlega í hausnum á þér sem lét þig stökkva upp frá kaffibollanum?“', resp: '„Hún hljómar skelfilega líkt blöndu af Gróu og sjálfri mér: ‚Þú mátt ekki hvíla þig fyrr en allir aðrir eru sáttir og allt er fullkomið.‘“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Og auðvitað verður aldrei allt fullkomið — svo hvíldarstundin kemur bara aldrei.“',
          opts: [
            { kind: 'wrong', label: '„Hefurðu ekki bara prófað að hunsa þessa rödd og horfa á sjónvarpið í staðinn?“', resp: '„Ef ég sit bara fyrir framan sjónvarpið verður kvíðinn enn háværari. Nei takk.“' },
            { kind: 'closed', label: '„Fullkomnunarárátta stelur allri hvíld — gott að þú sjáir þetta sjálf.“', resp: '„Já, það er alveg rétt. Sjáumst á eftir!“' },
            { kind: 'open', label: '„Ef góð vinkona þín væri í sömu stöðu og þú í morgun — hvað myndirðu segja við hana á meðan kaffibollinn hennar er enn heitur?“', resp: '„Ég myndi setjast niður með henni, rétta henni rjómakaramellu og segja: ‚Þú þarft ekki að vinna þér inn hvíld, hjartað mitt — hún er eldsneyti, ekki verðlaun!‘“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„…Vá. Ég heyri alveg hversu fáránlegt það er að ég segi þetta hiklaust við alla aðra en get ekki leyft sjálfri mér það.“',
          opts: [
            { kind: 'wrong', label: '„Þá skipa ég þér hér með sem iðjuþjálfi að sitja kyrr í hálftíma á hverjum morgni!“', resp: '„Já… auðvitað, ef þú skipar það. Þá reyni ég það eins og heimavinnu.“' },
            { kind: 'closed', label: '„Það er stórt skref að tala við sig eins og góða vinkonu.“', resp: '„Já, ég reyni að muna það næst. Takk!“' },
            { kind: 'open', label: '„Hvernig getum við gert stutta hvíldarpásu á miðjum pressudegi að venjulegu eldsneyti — án þess að þú þurfir að biðja neinn afsökunar á henni?“', resp: '„Að taka hana áður en ég tæmist alveg — bara fimm mínútur með heitum bolla og engum síma, og segja við sjálfa mig: ‚Ég er að hlaða, ekki að svíkjast um.‘“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Að hlaða áður en ég spring — án þess að útskýra mig eða biðjast afsökunar… það hljómar næstum því bannað, en ótrúlega gott!“',
          opts: [
            { kind: 'wrong', label: '„Bara passaðu samt að allir í húsinu viti að þú sért að hvíla þig samkvæmt læknisráði svo enginn fari í fýlu.“', resp: '„Já, einmitt — þá þarf ég aftur að réttlæta mig fyrir öllum. Nei takk.“' },
            { kind: 'closed', label: '„Frábært markmið fyrir daginn í dag — njóttu bollans!“', resp: '„Takk fyrir póstinn, {elsku vinur|elsku vinkona|elskan mín}.“' },
            { kind: 'open', label: '„Tökum ‚Hvíldarpásu án afsökunar‘ inn sem bjargráð í dag — stutt endurhleðsla sem dregur beint úr álagi og samviskubiti?“', resp: '„Hvíldarpása án afsökunar! Nú sit ég með kaffibollann minn í fimm mínútur áður en ég mæti — og ég ætla ekki einu sinni að ryksuga fyrst!“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_brain_dump',
      forDays: [6],
      forChallengeId: 's_d6',
      topic: 'Svefnlaus nótt & hringhugsanir í hausnum',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn, {elsku vinur|elsku vinkona|elskan mín}… ég svaf varla dúr í nótt. Hausinn fór í endalausa hringi — ‚var ég of hörð við Gróu?‘, ‚hvað ef krakkarnir þurfa eitthvað?‘, ‚hvernig fer lokadagurinn?‘. Nú er hausinn eins og þvottavél á þeytivindu.“',
          opts: [
            { kind: 'wrong', label: '„Ertu ekki búin að prófa að telja kindur eða leggja þig bara aftur núna strax?“', resp: '„Ef það dygði að telja kindur hefði ég sofið í alla nótt. Gleymdu þessu bara.“' },
            { kind: 'closed', label: '„Svefnleysi eftir erfiða viku er alveg skiljanlegt — þú nærð þér á strik.“', resp: '„Vonandi… takk fyrir hlýtt svar, hjartað mitt.“' },
            { kind: 'open', label: '„Þeytivinda í hausnum er algjör orkuþjófur — hvað gerist hjá þér þegar allar þessar áhyggjur sitja inni í höfðinu án þess að komast út?“', resp: '„Sömu fimm setningarnar spilast aftur og aftur eins og biluð plata — og ég þori ekki að sleppa þeim af ótta við að gleyma einhverju mikilvægu.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ég er alltaf að reyna að geyma lista allra annarra í hausnum á mér — allan sólarhringinn!“',
          opts: [
            { kind: 'wrong', label: '„Viltu ekki bara sleppa öllu skipulagi og láta allt reka á reiðanum um helgina?“', resp: '„Að sleppa öllu skipulagi myndi gera kvíðann tvöfalt verri! Nei takk.“' },
            { kind: 'closed', label: '„Hausinn er ekki gerður til að geyma alla gátlista heimsins í einu.“', resp: '„Nei, það er alveg satt. Sjáumst á eftir!“' },
            { kind: 'open', label: '„Þegar þú hefur þurft að fá yfirsýn í kennslunni — hvað hefur hjálpað þér best að taka hluti út úr minninu svo hugurinn róist?“', resp: '„Að skrifa allt hratt niður á blað! Um leið og ég sé hlutina svarta á hvítu á pappír hættir hausinn að öskra á mig — og ég sé oft hvað er í raun bara smámál.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Mér hefur bara aldrei dottið í hug að gera það sama með eigin áhyggjur og samviskubit — ekki bara kennsluáætlanir!“',
          opts: [
            { kind: 'wrong', label: '„Þú ættir þá kannski að sýna Gróu listann svo hún sjái hvað hún veldur þér miklu stressi?“', resp: '„Sýna Gróu áhyggjulistann minn?! Nei takk, það væri olía á eld!“' },
            { kind: 'closed', label: '„Að skrifa niður hugsanir er frábær leið til að róa hugann.“', resp: '„Já, ég held það líka. Takk fyrir svarið!“' },
            { kind: 'open', label: '„Hvað heldurðu að gerist ef þú tekur þrjár mínútur, tæmir allt sem snýst í hausnum niður á blað og lokar svo bókinni — án þess að laga neitt strax?“', resp: '„Þá þarf hausinn ekki að halda utan um þetta lengur! Og ég get meira að segja nýtt skrifgleðina til að losa þrýstinginn og fá ferska orku yfir daginn!“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Skrifa allt út úr hausnum, loka bókinni og halda áfram… mikið léttir manni bara við tilhugsunina!“',
          opts: [
            { kind: 'wrong', label: '„Bara passaðu að skrifa þetta snyrtilega í töflu svo þú getir farið yfir það í kvöld.“', resp: '„Í töflu?! Þá er þetta orðin önnur skylda! Nei takk.“' },
            { kind: 'closed', label: '„Góð lausn — vonandi sefurðu betur í nótt!“', resp: '„Takk fyrir póstinn, {elsku vinur|elsku vinkona|elskan mín}.“' },
            { kind: 'open', label: '„Setjum ‚Tæma hugann á blað‘ inn sem nýtt bjargráð í dag — gefur þér auka rými og kraft til að ná auka lotu þegar þreytan sækir að?“', resp: '„Tæma hugann á blað! Ég er komin með penna og blað strax — nú hættir þvottavélin í hausnum loksins að snúast. Takk, hjartað mitt!“' }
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
      id: 'adv_family', unlockDay: 2, targetDay: 5, targetChallengeId: 's_d5', icon: '🏡',
      title: 'Málsvörn: símtalið við Gróu',
      sub: 'Farið yfir símtalið við Gróu svo Sigrún geti sjálf sagt henni hvað hún getur. Mýkir Pressudag frá Gróu.',
      consentAsk: '„Sigrún, viltu fara yfir símtalið við Gróu með mér, svo þú vitir hvað þú vilt segja næst?“',
      acceptResp: '„…Já, {elsku vinur|elsku vinkona|elskan mín}. Ég vil ekki biðjast afsökunar aftur.“',
      rejectResp: '„Æi, hjartað mitt… ég get ekki hugsað um Gróu í kvöld.“',
      minTrust: 48, trustGain: 6, mohoBoost: { comm: 3, env: 3 }
    },
    {
      id: 'adv_school', unlockDay: 3, targetDay: 7, targetChallengeId: 's_d7', icon: '🏫',
      title: 'Aðlögunaráætlun til skólastjóra & Færibandsins',
      sub: 'Sendir skriflega iðjuþjálfunarskýrslu um stigvaxandi 50% endurkomu án aukanefnda — lækkar álag og HP á Lokadegi (Dagur 7)!',
      consentAsk: '„Ég vil skrifa skýra aðlögunaráætlun til skólastjóra og rökstyðja við yfirmann Færibandsins að þú byrjir í 50% kennslu með bókaðri hádegishvíld — líst þér á það?“',
      acceptResp: '„Vá… að einhver standi með mér gagnvart kerfinu án þess að ég þurfi að biðjast afsökunar! Já, takk!“ (+5% Traust! Lokapróf Dags 7 verður sanngjarnara!)',
      rejectResp: '„Yfirmaðurinn hlustar ekki á aðlögunarbeiðni þegar traustið í meðferðinni er lágt — styrktu sambandið fyrst!“',
      minTrust: 52, trustGain: 5, mohoBoost: { vol: 3, env: 4 }
    }
  ],

  // --------------------------------------------------------------------------
  // 6. 7 DAGLEGAR ÁSKORANIR (HP 240→650, gild ruleType án max2)
  // --------------------------------------------------------------------------
  // Nýja spilaborðið (js/engine/table_v4.js): eigin spil og markmið, [reitur, tala] eða reitur. Sjá js/data/table_v4_tolur.js
  bord4: {
    lif: [50, 50, 71, 65, 65, 70, 68],          // líf áskorunar á degi 1–7, stillt í hermi
    bjargrad: { tool_timer: [1, 2, 3, 4], tool_quiet_break: [2, 5, 7], tool_pause_reply: [3, 5, 7], tool_transition_breath: [4, 6], tool_guiltfree_rest: [5, 6], tool_brain_dump: [6, 7] },   // í hvaða áskorunum hvert bjargráð á við
    spil: { sigrun_work_end: ['G', 8], sigrun_silent_phone: ['P', 5], sigrun_say_no: ['G', 10], sigrun_pause_phrase: ['H', 6], sigrun_locked_door: ['H', 5] },
    markmid: { sg_rest: 'H', sg_padel: 'G', sg_boundaries: 'P', sg_corner: 'P', sg_walk: 'H' },
    erfidur: { lotur: 2, plus: 2 }                 // dagur 4: Gera-spil eru þyngri í fyrstu lotunum
  },
  dailyChallenges: [
    {
      id: 's_d1', day: 1, name: 'Fyrsti dagurinn: Bara fyrir mig', art: 'coffee', hp: 240, ruleType: 'none', cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun: Fyrsti dagurinn (engin mínus-regla — prófaðu að gefa Sigrúnu rými).',
      rule: 'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
      intro: '„Nú jæja, {elsku vinur|elsku vinkona|elskan mín} — byrjum bara rólega. Það er nú svolítið skrítið að vera að hugsa bara um mig!“'
    },
    {
      id: 's_d2', day: 2, name: 'Kaffiboð hjá tengdamömmu (Gróu)', art: 'event', hp: 310, ruleType: 'needCalm', strainExtra: 14, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun á morgun: Kaffiboð hjá Gróu (lúmskar athugasemdir = +14% álag á blöndur án Ró-spils 🌿).',
      rule: 'Stöðug gagnrýni í boðinu: +14% álag á blöndur sem innihalda ekki Ró-spil (🌿)!',
      intro: '„Kaffiboð hjá Gróu í dag… ég brosi bara og helli upp á, en ég þarf að muna að anda inn á milli.“'
    },
    {
      id: 's_d3', day: 3, name: 'Eftirmálar símtalsins: „Ég skal redda þessu!“', art: 'checklist', hp: 330, ruleType: 'noRush', strainExtra: 18, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun á morgun: Eftir símtal Gróu (ofvirk reddingaþörf = 2+ Aðalverk ⚡ saman kosta +18% auka álag!).',
      rule: 'Ofvirk reddingaþörf eftir símtal Gróu: 2+ Aðalverk (⚡) í sömu blöndu kosta +18% auka álag!',
      intro: '„Orðin hennar Gróu sitja enn í mér… ef ég reyni að redda öllu fyrir alla í einu þá spring ég!“'
    },
    {
      id: 's_d4', day: 4, name: 'Þungur þunglyndismorgunn', art: 'breath', hp: 420, ruleType: 'needPrep', cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun á morgun: Þungur þunglyndismorgunn (Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings 🔧!).',
      rule: 'Þyngsli & doði: Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings (🔧)!',
      intro: '„Morgunninn er eins og þungt teppi — ég þarf rólegan undirbúning til að koma mér af stað án þess að frjósa.“'
    },
    {
      id: 's_d5', day: 5, name: 'Pressudagur frá Gróu & heimilinu', art: 'shield', hp: 490, ruleType: 'halfCool', startLoadExtra: 15, cmopLens: 'env',
      previewHint: '🏠 Félagsumhverfi á morgun: Pressudagur frá Gróu (+15% upphafsálag, Ró kælir helming & engin kæling milli lota — Málsvörn hjálpar!).',
      rule: 'Ytri pressa: +15% upphafsálag, Ró (🌿) kælir helming & engin kæling milli lota!',
      intro: '„Skilaboðin frá Gróu byrjuðu klukkan átta… spennan situr í mér frá morgni og hugurinn nær varla að slaka á.“'
    },
    {
      id: 's_d6', day: 6, name: 'Svefnlaus nótt & samviskubit', art: 'rest', hp: 540, ruleType: 'smallHand', strainExtra: 8, cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun á morgun: Svefnlaus nótt & samviskubit (bara 4 spil á hendi & +8% auka álag á leik!).',
      rule: 'Þreyta & hringhugsanir: bara 4 spil á hendi (5 eftir sigurdag) & +8% auka álag á leik!',
      intro: '„Svaf varla neitt í nótt — hausinn fór í hringi yfir öllu. Ég sé færri leiðir en venjulega í dag.“'
    },
    {
      id: 's_d7', day: 7, name: 'Lokapróf: Venjulegur dagur á eigin forsendum', art: 'book', hp: 650, ruleType: 'escalate', escalateSteps: [0, 6, 12, 18], cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun á morgun: Lokapróf — venjulegur dagur á eigin forsendum (álag stigmagnast: +0% → +6% → +12% → +18%).',
      rule: 'Fullur dagur á eigin forsendum: +0% → +6% → +12% → +18% álag yfir loturnar!',
      intro: '„Síðasti dagurinn á Færibandinu, {elsku vinur|elsku vinkona|elskan mín}! Kröfurnar hlaðast upp yfir daginn — nú sýnum við að ég held mínum mörkum!“'
    }
  ],

  // --------------------------------------------------------------------------
  // 7. BAKSLAGSSAMTÖL (2 stk., tengd raunverulegum copingTools & coreCards!)
  // --------------------------------------------------------------------------
  relapseScenarios: [
    {
      emotionTag: '😣 SPRUNGIN GRÍMA & SAMVISKUBIT',
      mood: 'anxious',
      monologue: '„Æi… fyrirgefðu mér, {elsku vinur|elsku vinkona|elskan mín}! Ég reyndi svo rosalega að brosa og gera allt rétt fyrir þig — en mér líður eins og ég geti ekki haldið andlitinu uppi eina sekúndu lengur. Ég kann bara ekki að segja nei! Ertu nokkuð {orðinn|orðin|orðið} alveg {þreyttur|þreytt|þreytt} á mér?“',
      options: [
        {
          tier: 'worst',
          label: '„Satt best að segja er ég {orðinn|orðin|orðið} ansi {lúinn|lúin|lúið} í dag — heldurðu samt ekki að það sé best að halda áfram svo takturinn detti ekki niður?“',
          resp: '„Ó, fyrirgefðu! Ég vissi að ég væri að þreyta þig, hjartað mitt… ég skal bara þegja og reyna harðar næst.“',
          trustDelta: -8
        },
        {
          tier: 'good',
          label: '„Þú ert alls ekki að þreyta mig, Sigrún. Tökum bara stutta hvíldarpásu án afsökunar áður en við förum lengra.“',
          resp: '„Takk… ég reyni að anda rólega og ekki biðjast afsökunar á öllu.“',
          trustDelta: 3,
          toolId: 'tool_guiltfree_rest',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Þú þarft hvorki að hlýða mér né redda mér hérna — við brjótum ósjálfráða ‚já‘-ið saman með skýrri setningu: ‚Ég athuga dagskrána og læt þig vita‘.“',
          resp: '„…Að mega kaupa mér sólarhring í stað þess að segja já á staðnum? Það léttir bókstaflega af mér þungu fargi. Ég skal æfa þetta!“',
          trustDelta: 6,
          toolId: 'tool_pause_reply',
          cardId: 'sigrun_pause_phrase'
        }
      ]
    },
    {
      emotionTag: '😶 TÓMLEIKI & FÖST Í BÍLNUM AFTUR',
      mood: 'anxious',
      monologue: '„Ég sat aftur í þögn í bílnum í heimkeyrslunni í hálftíma áðan… og skammaðist mín svo hræðilega. Veistu af hverju ég sprakk? Ég sagði já við öllu sem þú lagðir til af því ég vildi vera þæg og hlýðin — en það er bara ekkert eftir inni í mér.“',
      options: [
        {
          tier: 'worst',
          label: '„Heldurðu ekki að það myndi rífa þig upp úr þessum tómleika að mæta í stóran stuðningshóp hérna svo þú sitjir ekki ein?“',
          resp: '„Í stóran hóp þegar ég á ekkert eftir?! Ég myndi bara brosa og gefa öllum karamellur þangað til ég liði út af… hlustaðirðu ekkert á mig?“',
          trustDelta: -8
        },
        {
          tier: 'good',
          label: '„Við fórum of hratt í dag — notum 5 mínútna skiptihlé og öndun áður en þú gengur inn í næsta verkefni.“',
          resp: '„Já… fimm mínútur til að anda áður en ég tek í hurðarhúninn hjálpa mér að frjósa ekki.“',
          trustDelta: 3,
          toolId: 'tool_transition_breath',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Þetta var mín ábyrgð — ég stillti álaginu of hátt vitandi að þú átt erfitt með að segja nei. Búum til friðhelga 10 mínútna reglu á bak við lokaða hurð þar sem enginn má krefja þig um neitt.“',
          resp: '„…Þú kennir mér ekki einu sinni um. Tíu mínútur á bak við lokaða hurð þar sem enginn má banka… já, hjartað mitt, það held ég að bjargi mér.“',
          trustDelta: 6,
          toolId: 'tool_quiet_break',
          cardId: 'sigrun_locked_door'
        }
      ]
    }
  ],

  mismatchComplaints: {
    mohostHigh: '„Ég skal auðvitað reyna ef þú vilt, {elsku vinur|elsku vinkona|elskan mín}… úff, ég finn bara alveg hnút í maganum, þetta er of þungt fyrir mig eins og er.“',
    social: '„Æi, fyrirgefðu — ég brosi alveg í svona margmenni, en ég er gjörsamlega að tæmast og þarf svo mikið á þögn að halda…“',
    interest: '„Ég skal alveg gera þetta ef þú heldur að það hjálpi — en satt best að segja finn ég eiginlega ekkert við þetta.“'
  },

  // --------------------------------------------------------------------------
  // 8. 3. BAKSLAG: KRÍSUSAMTAL (3 skref + getCrisisTalk kvíslun)
  // --------------------------------------------------------------------------
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„Þetta er komið gott, {elsku vinur|elsku vinkona|elskan mín}. Þrisvar sinnum í þessari viku hef ég brosað, sagt ‚ekkert mál‘ og samt hrunið. Ég er bara að taka dýrmætan tíma frá þér sem átt miklu meira en nóg að gera.“',
      opts: [
        { ok: false, label: '„Satt að segja er alveg brjálað að gera hjá mér, en ef þú bítur bara á jaxlinn næst þá náum við þessu, er það ekki?“' },
        { ok: false, label: '„Komdu bara í hópastarfið og hjálpaðu mér að halda stemningunni góðri á stofunni — þá líður þér strax betur.“' },
        { ok: true,  label: '„Stopp aðeins, Sigrún — ekki hugsa um minn tíma núna. Ég stillti álaginu of hátt og það var mitt verk, ekki þitt. Gefðu mér fimm mínútur á jafningjagrundvelli þar sem þú þarft ekki að redda neinum.“' }
      ]
    },
    {
      mood: 'anxious',
      text: '(Sigrún nemur staðar við útidyrnar með töskuna kreppta að sér — allt hlýja skrafið er horfið.) „Fimm mínútur… en ég veit ekki einu sinni hver ég er ef ég er ekki að hjálpa öðrum. Hvernig á ég að mæta hingað þegar ég á ekkert sem er mitt?“',
      opts: [
        { ok: false, label: '„Við getum bara spjallað um hvernig mér {sjálfum|sjálfri|sjálfu} líður þegar ég er {þreyttur|þreytt|þreytt} — þá sérðu að við erum alveg eins.“' },
        { ok: false, label: '„Þú þarft bara að hætta að vera svona góð við alla og láta Gróu og fjölskylduna sjá um sig sjálf.“' },
        { ok: true,  label: '„Þú ert ekki tóm að innan — glæpasagan í skúffunni er sönnun þess að þarna inni býr kona með skarpa rödd, húmor og eigið líf. Við erum ekki að eyða umhyggjunni þinni, við erum að gefa Sigrúnu pláss við hliðina á henni.“' }
      ]
    },
    {
      mood: 'thinking',
      text: '(Sigrún lætur töskuna síga hægt og andar frá sér.) „…Ókei. En hvernig veit ég að ég segi ekki bara aftur ‚já og amen‘ næst þangað til ég hryn í fjórða skiptið?“',
      opts: [
        { ok: false, label: '„Engar áhyggjur, ég ákveð bara hvert einasta skref fyrir þig í næsta tíma svo þú þurfir ekki að hafa áhyggjur af neinu.“' },
        { ok: false, label: '„Ef þú spyrð mig bara hvernig ég hef það þá spjöllum við létt um daginn og veginn svo þér líði þægilegar.“' },
        { ok: true,  label: '„Við gerum skýran samning saman: um leið og þú ferð að bjóða mér karamellur til að forðast umræðuna eða segir ósjálfrátt já, þá stoppum við — og þú ræður hraðanum.“' }
      ]
    }
  ],
  getCrisisTalk: (S) => {
    const hasBook = !!(S && S.coreProjectUnlocked);
    return CLIENT_SIGRUN.crisisTalk.map((st, idx) => {
      if (idx !== 1 || hasBook) return st;
      return {
        ...st,
        opts: st.opts.map(o => o.ok
          ? { ...o, label: '„Þú ert ekki bara kennari, móðir og tengdadóttir — þarna inni er manneskja sem hefur gleymt hvað henni þykir skemmtilegt af því hún fékk aldrei þögn. Við þurfum ekki að finna allt strax, bara byrja á litlum skrefum sem eru þín.“' }
          : o
        )
      };
    });
  },

  // --------------------------------------------------------------------------
  // 9. LÆKNATILVÍSUN (CRT skjábréf áður en 1. viðtal hefst)
  // --------------------------------------------------------------------------
  referral: {
    from: 'Dr. Björn H., heimilislæknir (Heilsugæsla höfuðborgarsvæðis)',
    icd: 'ICD-10: F32.1 / Z73.0',
    urgency: 'Forgangur: Venjulegur (Biðlisti Færibandsins: 11 vikur)',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: '46 ára kvk., grunnskólakennari, í veikindaleyfi sl. 6 vikur í kjölfar bráðs örmögnunarkasts (sat ófær um að stíga út úr bíl í heimkeyrslu). Lýsir viðvarandi depurð, áhugaleysi (anhedonia), svefntruflunum og sterkri skyldutilfinningu gagnvart öðrum á kostnað eigin þarfa. Engin merki um stoðkerfismein; hugræn skipulagsgeta á yfirborði óskert, en dregið sig verulega úr félagslegum tengslum og tómstundum. Mætir samviskusamlega samkvæmt tilmælum læknis. Óskað er eftir iðjuþjálfunarmati (MOHO/COPM), endurheimt iðjujafnvægis og stuðningi við mörk í daglegu lífi.'
  },

  // --------------------------------------------------------------------------
  // 10. EINSTAKLINGSBUNDIN SPIL (6 stk.: kjarnaverkefni + 3 core + 2 bjargráð)
  // --------------------------------------------------------------------------
  coreCards: {
    sigrun_book: {
      id: 'sigrun_book', art: 'book', name: '★ Handritið í skúffunni', type: 'core', cost: 2, base: 26, load: 40, roleHint: 'work', tag: '✨ Kjarna', shortStat: '★26 • 1/3',
      desc: 'Einstaklingsbundin kjarnaiðja Sigrúnar! Þung í byrjun en léttist með hverju skrefi.', domain: 'vol', isCore: true,
      group: 'core', clientId: 'sigrun', catKey: 'KJARNAIÐJA', catVal: 'Sigrún', starterCore: true,
      metaWhy: 'Einstaklingsbundin kjarnaiðja Sigrúnar (Andleg vídd í CMOP-E): glæpasagan í skúffunni gefur henni skapandi rödd og frelsi án skyldu.'
    },
    sigrun_work_end: {
      id: 'sigrun_work_end', art: 'checklist', name: '★ Vinnulok kl. 16', type: 'core', cost: 1, base: 22, load: 26, roleHint: 'work', tag: 'Faglegt', shortStat: '★22 • Úrvinnsla',
      desc: 'Nýtir skipulagsstyrk Sigrúnar til að setja skýr skil milli kennslu og frítíma!', domain: 'proc', isCore: true,
      group: 'core', clientId: 'sigrun', catKey: 'KJARNAIÐJA', catVal: 'Sigrún', starterCore: true,
      metaWhy: 'Einstaklingsbundin fag- og tímastjórnun Sigrúnar: notar styrkleika hennar í Úrvinnslufærni til að verja eigin tíma í stað þess að bera vinnuna heim.'
    },
    sigrun_silent_phone: {
      id: 'sigrun_silent_phone', art: 'quiet_corner', name: '★ Síminn á þögult', type: 'core', cost: 1, base: 18, load: 14, draw: 1, roleHint: 'prep', tag: 'Umhverfi', shortStat: '★18 • +1 spil',
      desc: 'Lokar fyrir stanslausar kröfur og boð — býr til andrými.', domain: 'env', isCore: true,
      group: 'core', clientId: 'sigrun', catKey: 'KJARNAIÐJA', catVal: 'Sigrún', starterCore: true,
      metaWhy: 'Einstaklingsbundin umhverfisaðlögun Sigrúnar: dregur úr stöðugu áreiti úr félagslegu umhverfi (símtölum og kröfum) og eflir MOHOST Umhverfi.'
    },
    sigrun_say_no: {
      id: 'sigrun_say_no', art: 'shield', name: '★ Segja „nei, ekki í dag“', type: 'core', cost: 2, base: 34, load: 34, roleHint: 'work', tag: 'Mörk', shortStat: '★34 • Samskipti',
      desc: 'Stóra mörkaprófið! Reynir mikið á en skilar risastórum framförum í Samskiptafærni og sjálfsvirðingu.', domain: 'comm', isCore: true,
      group: 'core', clientId: 'sigrun', catKey: 'KJARNAIÐJA', catVal: 'Sigrún', starterCore: false,
      metaWhy: 'Einstaklingsbundið hámark Sigrúnar: brýtur hlýðnimynstrið og styrkir Samskiptafærni (að tjá eigin mörk án afsökunar).'
    },
    sigrun_pause_phrase: {
      id: 'sigrun_pause_phrase', art: 'shield', name: '🛡️ „Ég læt þig vita“', type: 'core', base: 10, load: -26, roleHint: 'calm', tag: 'Bjargráð', shortStat: '★10 • -26% álag',
      desc: '24 tíma svarfrestur sem brýtur sjálfvirka „já“-ið.', domain: 'comm', solo: true, isCore: false, isCopingCard: true,
      group: 'core', clientId: 'sigrun', catKey: 'BJARGRÁÐ', catVal: 'Sigrún', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Sigrúnar: kaupir henni svigrúm til að meta eigin orku áður en hún skuldbindur sig.'
    },
    sigrun_locked_door: {
      id: 'sigrun_locked_door', art: 'coffee', name: '☕ 10 mín. lokuð hurð', type: 'core', base: 9, load: -24, roleHint: 'calm', tag: 'Bjargráð', shortStat: '★9 • -24% álag',
      desc: 'Loka hurðinni í þögn án þess að nokkur megi banka.', domain: 'pat', solo: true, isCore: false, isCopingCard: true,
      group: 'core', clientId: 'sigrun', catKey: 'BJARGRÁÐ', catVal: 'Sigrún', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Sigrúnar: gefur innhverfri konu löngu tímabært skynjunarhlé í einveru.'
    }
  },

  // --------------------------------------------------------------------------
  // 11. DAGSÓGNIR (Dagar 1–7) & MINNISBLÖÐ YFIRMANNS (7-staka fylki)
  // --------------------------------------------------------------------------
  threats: {
    1: [
      { id: 'clutter', icon: '🎒', title: 'Allir vilja fá lánað úr töskunni!', desc: 'Í lok lotu: +20% álag nema þú haldir þínum eigin ramma!', dmgLoad: 20 },
      { id: 'pain', icon: '😶', title: 'Þunglyndisþoka & doði!', desc: 'Í lok lotu: +24% álag nema þú spilir kæli- eða hvíldarspili!', dmgLoad: 24 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 1!', desc: 'Náðu Dagsmarkmiðinu til að opna fyrstu kjarnaiðju Sigrúnar!', dmgLoad: 0 }
    ],
    2: [
      { id: 'clutter', icon: '📞', title: 'Lúmsk athugasemd frá Gróu!', desc: 'Í lok lotu: +24% álag nema þú verjir umhverfið / skipulagið!', dmgLoad: 24 },
      { id: 'pain', icon: '💔', title: 'Kvíðahnútur í kaffiboðinu!', desc: 'Í lok lotu: +26% álag nema þú spilir Ró-spili!', dmgLoad: 26 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 2!', desc: 'Kláraðu daginn áður en Gróa hringir!', dmgLoad: 0 }
    ],
    3: [
      { id: 'clutter', icon: '📋', title: 'Fjall af lofuðum greiðum!', desc: 'Í lok lotu: +26% álag nema þú setjir skýran ramma!', dmgLoad: 26 },
      { id: 'pain', icon: '😣', title: 'Samviskubit yfir veikindaleyfinu!', desc: 'Í lok lotu: +28% álag nema þú spilir kælispili!', dmgLoad: 28 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 3!', desc: 'Byggðu upp hvíldarvenjuna fyrir miðvikuna!', dmgLoad: 0 }
    ],
    4: [
      { id: 'clutter', icon: '🏥', title: 'Miðvikuúttekt á Færibandinu!', desc: 'Í lok lotu: +28% álag nema þú haldir skýru skipulagi!', dmgLoad: 28 },
      { id: 'pain', icon: '🌧️', title: 'Þyngsli í bílnum í heimkeyrslunni!', desc: 'Í lok lotu: +30% álag nema þú spilir Ró- eða undirbúningsspili!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 4!', desc: 'Hálfnuð með vikuna — finndu flæðið!', dmgLoad: 0 }
    ],
    5: [
      { id: 'clutter', icon: '📞', title: 'Stanslaus skilaboð frá Gróu!', desc: 'Í lok lotu: +28% álag nema þú setjir mörk / símann á þögult!', dmgLoad: 28 },
      { id: 'pain', icon: '💓', title: 'Hjartsláttur yfir að segja nei!', desc: 'Í lok lotu: +30% álag nema þú róir taugakerfið!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 5!', desc: 'Stór áfangi í sjálfstæði næst þegar þið hittist!', dmgLoad: 0 }
    ],
    6: [
      { id: 'clutter', icon: '🌀', title: 'Þvottavél af áhyggjum í hausnum!', desc: 'Í lok lotu: +30% álag nema þú komir skipulagi á hugann!', dmgLoad: 30 },
      { id: 'pain', icon: '😴', title: 'Örmögnun eftir svefnlausa nótt!', desc: 'Í lok lotu: +32% álag nema þú verjir hvíldina!', dmgLoad: 32 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 6!', desc: 'Undirbúðu stokkinn fyrir lokadaginn!', dmgLoad: 0 }
    ],
    7: [
      { id: 'clutter', icon: '🏥', title: 'Lokaúttekt Færibandsins!', desc: 'Í lok lotu: +32% álag nema þú sýnir skýrt skipulag og mörk!', dmgLoad: 32 },
      { id: 'pain', icon: '🔥', title: 'Lokapróf: Allir kalla í einu!', desc: 'Í lok lotu: +34% álag nema þú haldir ró og eigin mörkum!', dmgLoad: 34 },
      { id: 'final', icon: '🎓', title: 'ÚTSKRIFTARHÖND (DAGUR 7)!', desc: 'Síðasta lota Sigrúnar á Færibandinu — allt undir!', dmgLoad: 0 }
    ]
  },
  memos: (name, S) => [
    `🏥 YFIRMAÐUR til ${name}: „Ný tilvísun: Sigrún (46). Hún er afar kurteis og þæg — láttu hana bara skila MOHOST A/F (≥2 F), COPM +2,0 og 3 unnum dögum innan 7 daga.“`,
    `🏥 YFIRMAÐUR til ${name}: „Biðlistinn stækkar — passaðu að Sigrún fari ekki að spjalla tímann í burtu við þig!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3: Hún virkar alveg frábær á ganginum — af hverju eru MOHOST-tölurnar hennar ekki komnar hærra?“`,
    (S && S.coreProjectUnlocked)
      ? `🏥 YFIRMAÐUR til ${name}: „Miðvikuúttekt! Heyrði ég rétt að hún sé að skrifa einhverja glæpasögu í meðferðinni?! Vertu viss um að tölurnar skili sér!“`
      : `🏥 YFIRMAÐUR til ${name}: „Miðvikuúttekt! Hálfnuð með vikuna — vertu viss um að framfarirnar skili sér í skýrsluna.“`,
    `🏥 YFIRMAÐUR til ${name}: „Bara 3 dagar eftir á Sigrúnu. Næsti skjólstæðingur er þegar bókaður á mánudaginn!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 af 7! Til útskriftar þarf MOHOST A/F (≥2 F), COPM +2,0 og minnst 3 unna daga. Annars veit enginn hvernig þetta fer.“`,
    `🚨 YFIRMAÐUR til ${name}: „SÍÐASTI DAGUR SIGRÚNAR (7/7)! Í dag ræðst hvort hún útskrifast eða fer heim með framhaldið óskrifað!“`
  ],

  // --------------------------------------------------------------------------
  // 12. FYRSTA VIÐTAL (3 spurningar = 6 MOHOST-svið; blönduð `?` í svörum!)
  // --------------------------------------------------------------------------
  interviewQs: [
    {
      id: 'q_day',
      q: '„Hvernig hefur venjulegur dagur litið út hjá þér heima undanfarið?“',
      a: '„Æi, alveg eins og gengur, elsku hjartað mitt — en bíddu, ertu ekki svöng/svangur? Ég er með kex og rjómakaramellur í töskunni! Hjá mér byrja ég hálf sjö á að sjá um alla hina, svo hringir Gróa tengdamamma til að athuga hvort heimilið sé ekki örugglega hreint — og einn daginn lagði ég bara bílnum í heimkeyrslunni og gat ekki stigið út. Ég á bókstaflega engan reit eða hvíldartíma fyrir sjálfa mig.“',
      clue: '🏡 Hún reynir að færa athyglina á þig með karamellum, en það lekur í gegn: algjört hvíldarleysi og biluð rútína (Mynstur: R) + ofurgagnrýnin tengdamóðir og ekkert eigið rými heima (Umhverfi: I).',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Ooh, rjómakaramella hljómar dásamlega! Áttu eina aukalega — ég hef varla náð að borða síðan í morgun?“',
          trust: -12, mood: 'interested',
          resp: '„Ó nei, {elsku vinur|elsku vinkona|elskan mín}! Fáðu þér endilega tvær og sestu almennilega — ég skal passa upp á að þú hafir það gott hérna!“',
          fb: '⚠️ -12% Traust — Þú féllst í umönnunargildruna og fórst að þiggja þjónustu hennar! Sigrún hvarf aftur á bak við hlýja brosið.'
        },
        {
          tier: 'good',
          label: '„Takk fyrir hugulsemina, ég er í fínu lagi — en finnst þér að þú hafir yfirhöfuð nokkra rútínu fyrir eigin hvíld í dag?“',
          trust: 2, mood: 'thinking',
          resp: '„Nei… satt best að segja fer mín eigin hvíld alltaf aftast í röðina og svefninn er kominn í algjört rugl.“',
          fb: '✓ +2% Traust — Góð endurbeining á Iðjumynstrið, en fór ekki dýpra í heimilisumhverfið og tengdamömmuna.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'good',
          label: '„Ég spjara mig vel, takk! Það hljómar eins og kröfurnar heima og athugasemdir Gróu gefi þér ekkert rými til að anda.“',
          trust: 2, mood: 'thinking',
          resp: '„Já, heimilið er fullt af góðu fólki en það er ekkert horn fyrir mig — og Gróa lætur strax heyra í sér ef eitthvað stendur út af borðinu.“',
          fb: '✓ +2% Traust — Góð endurbeining á Umhverfið, en kannaði ekki brotnu hvíldarrútínuna.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'best',
          label: '„Það er óskaplega hlýtt af þér að bjóða karamellur, en þessi stund hér tilheyrir þér. Við skulum skoða bæði hvar daglega hvíldin þín hvarf og hvað í umhverfinu heima ýtir henni út.“',
          trust: 4, mood: 'interested',
          resp: '„…Nú jæja, þú lætur mig ekki komast upp með þetta! Satt best að segja hef ég enga hvíldarrútínu lengur, og heima er alltaf einhver krafa — eða símtal frá Gróu — sem tekur allt plássið.“',
          fb: '✓ +4% Traust — Hlý og skýr endurbeining! Dýpkaði skilning á bæði Mynstri (R) og Umhverfi (I).',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'q_goodday',
      unlocksCoreProject: true,
      q: '„Hvað hefur þér þótt skemmtilegt að gera í frítíma — og hvernig er líkaminn og skipulagið að halda sér?“',
      a: '„Áhugamál? Haha, {elsku vinur|elsku vinkona|elskan mín}, hver hefur tíma fyrir svoleiðis — hvað gerir ÞÚ {sjálfur|sjálf|sjálft} þegar þú ert ekki í vinnunni? Ég get svo sem skipulagt heila skólaferð með lokuð augun og skrokkurinn er óskaddaður, þó allt sé þungt í þunglyndinu. Í gamla daga elskaði ég reyndar bækur, að skrifa og að fara út að ganga eða í padel með vinkonunum — en ég á ekki einu sinni áhugamál lengur.“',
      clue: '📖 0 virk áhugamál í dag, en 2 gleymd úr fortíðinni: List/menning (bækur & skrif) og Hreyfing (göngur & padel). Úrvinnsla (A) og Hreyfing (A) eru óskertir styrkleikar þó þunglyndið þyngi orkuna.',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Ég fer stundum í bíó og á kaffihús þegar ég næ því — hefurðu ekki prófað að drífa þig bara á námskeið til að finna þér nýtt hobbí?“',
          trust: -12, mood: 'happy',
          resp: '„Ó, hvaða mynd sástu síðast, hjartað mitt?! Segðu mér allt — þú átt svo innilega skilið að fara oftar í bíó!“',
          fb: '⚠️ -12% Traust — Þú fórst að tala um {sjálfan|sjálfa|sjálft} þig og gafst yfirborðskennt ráð! Sigrún slapp alveg við að tala um sig.'
        },
        {
          tier: 'good',
          label: '„Ég geymi mín áhugamál fyrir kaffistofuna — er það rétt skilið að yfirsýnin og skipulagsgetan þín séu ennþá sterk þegar þú tekur þér eitthvað fyrir hendur?“',
          trust: 2, mood: 'interested',
          resp: '„Já, skipulagið klikkar nú sjaldnast hjá mér — það er bara eins og ég noti það eingöngu fyrir aðra.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Úrvinnslufærni (A), en kannaði ekki hreyfigetuna.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'good',
          label: '„Höldum okkur við þig, Sigrún — líkamlega ertu semsagt ómeidd og getur alveg hreyft þig þegar þyngslin leyfa?“',
          trust: 2, mood: 'interested',
          resp: '„Já, skrokkurinn er heill sem betur fer — ég sakna bara orkunnar til að ganga úti eða spila padel eins og áður.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Hreyfifærni (A).',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'best',
          label: '„Minn frítími bíður betri tíma — en augun þín lifnuðu við í eina sekúndu þegar þú nefndir bækur, skrif og göngur. Þú ert bæði líkamlega fær og skipulögð; hvað var það sem þú skrifaðir hér áður fyrr?“',
          trust: 4, mood: 'interested',
          resp: '„…Úff, þú tekur nú eftir öllu, {elsku vinur|elsku vinkona|elskan mín}! Líkamlega og í skipulagi ræð ég alveg við mitt — og satt best að segja liggur gamalt handrit neðst í skúffu heima. Bara kjánaleg glæpasaga um miðaldra konu sem missir þolinmæðina… alls ekkert merkilegt!“',
          fb: '✓ +4% Traust — Frábær endurbeining! Staðfesti Úrvinnslu (A), Hreyfifærni (A), hlutverk — og opnaði Kjarnaverkefnið!',
          reveals: [{ type: 'mohost', key: 'proc' }, { type: 'mohost', key: 'mot' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'q_people',
      q: '„Hvernig líður þér í kringum fólk þessa dagana — og hvernig er að vera komin hingað á Færibandið?“',
      a: '„Satt best að segja vildi ég ekkert vera að ónáða þig hérna, en Dr. Björn sagði mér að mæta og maður hlýðir auðvitað lækninum! Sýndu mér annars möppuna þína ef þú þarft aðstoð við að raða henni. Mér líður best einni í þögn þegar ég fæ loksins frið — ég tæmist alveg í margmenni. En ég kann bara ekki að segja nei þegar fólk labbar yfir mig, og inni í mér er allt einhvern veginn tómt.“',
      clue: '🤫 Innhverf (hleður í einveru / solo — tæmist í margmenni). Hlýðir yfirvaldi sama hvað og fólk labbar yfir hana (Samskipti: I), auk djúps tómleika og skylduþvingunar (Hvatning: R).',
      mood: 'anxious',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Ertu ekki viss um að þér myndi bara líða betur ef ég set þig beint í stóran stuðningshóp hérna — og svo máttu alveg rétta mér þessar möppur?“',
          trust: -12, mood: 'happy',
          resp: '„Já auðvitað, {elsku vinur|elsku vinkona|elskan mín} — ég skal strax flokka möppurnar fyrir þig og mæta í hópinn ef þú segir það!“',
          fb: '⚠️ -12% Traust — Þú þvingaðir hópastarfi sem yfirvald og lést hana þjónusta þig! Hún hlýddi á yfirborðinu en traustið hrundi.'
        },
        {
          tier: 'good',
          label: '„Ég sé {sjálfur|sjálf|sjálft} um möppurnar mínar — finnst þér að fólk gangi oft yfir mörkin þín af því þú átt erfitt með að segja nei?“',
          trust: 2, mood: 'thinking',
          resp: '„Já… ég brosi bara og samþykki allt, jafnvel þegar mig langar að öskra.“',
          fb: '✓ +2% Traust — Staðfesti hindrunina í Samskiptafærni (I), en fór ekki dýpra í tómleikann og hvatninguna.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Takk fyrir boðið, en pappírarnir eru mitt verk. Þessi tómleiki og tilfinning að þú verðir alltaf að hjálpa hlýtur að draga úr þér allan vilja.“',
          trust: 2, mood: 'thinking',
          resp: '„Nákvæmlega… ég veit ekki lengur hvað mig sjálfa langar í, ég geri bara það sem mér finnst ég verða að gera.“',
          fb: '✓ +2% Traust — Staðfesti djúpa hindrun í Hvatningu (R), en kannaði ekki mörkin í samskiptum.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Möppurnar mínar bíða — og þú þarft ekki að hlýða mér hérna eins og yfirvaldi. Við ætlum að vinna á jafningjagrundvelli við að læra að segja nei og finna hvað nærir Sigrúnu sjálfa í þögn og ró.“',
          trust: 4, mood: 'interested',
          resp: '„…Á jafningjagrundvelli? Ég held það hafi enginn boðið mér það í mörg ár, hjartað mitt. Það er skrítin en hlý tilfinning.“',
          fb: '✓ +4% Traust — Frábær nálgun! Staðfesti Samskipti (I), Hvatningu (R) og kjarnagildið hennar.',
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
      q: '„Þegar þú lítur yfir daginn í gær — hvar hvarf hvíldin þín og hvað heima togaði strax í þig?“',
      a: '„Æi, ég vil nú ekki vera að þreyta þig, hjartað mitt — viltu nokkuð eina rjómakaramellu á meðan við spjöllum? Heima var allt á hvolfi eftir unglingana, Gróa sendi tvö skilaboð um hvenær ég ætlaði að taka til, og kvöldvenjan mín gufaði bara upp.“',
      clue: '📐 Eftirfylgni: Algjört hvíldarleysi/brotin rútína (Mynstur: R) og gagnrýni/óreiða heima án eigin rýmis (Umhverfi: I).',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Já takk, ein karamella væri frábær — er Gróa alltaf svona afskiptasöm við þig?“',
          trust: -11, mood: 'interested',
          resp: '„Gjörðu svo vel, fáðu þér endilega tvær! En við skulum nú ekki tala illa um Gróu, hún meinar vel…“',
          fb: '⚠️ -11% Traust — Þú tókst karamelluna og misstir fókusinn á iðjumynstrið.'
        },
        {
          tier: 'good',
          label: '„Ég þarf enga karamellu, takk — það heyrist að skilaboðin og áreitið heima komi í veg fyrir að þú fáir frið.“',
          trust: 2, mood: 'thinking',
          resp: '„Já, umhverfið heima gefur mér bókstaflega ekkert næði.“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Umhverfi (I).',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'good',
          label: '„Takk, ég geymi sætindin — en dettur kvöldhvíldin þín alltaf strax út þegar eitthvað bíður óklárað?“',
          trust: 2, mood: 'thinking',
          resp: '„Alltaf! Mín eigin rútína er það fyrsta sem ég fórna.“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Mynstri (R).',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'best',
          label: '„Karamellurnar geymum við í töskunni þinni — tökum heldur fyrir hvað þarf að breytast í rýminu heima og kvöldvenjunni svo þú megir setjast niður áður en allt er fullkomið.“',
          trust: 5, mood: 'interested',
          resp: '„Lokuð hurð í tíu mínútur og að láta símann eiga sig á kvöldin — þá næ ég kannski loksins að byggja upp bæði venju og rými.“',
          fb: '✓ +5% Traust — Skýrði bæði Mynstur (R) og Umhverfi (I) með hlýrri endurbeiningu.',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'ex_ref_mot_proc',
      targets: ['mot', 'proc'],
      q: '„Hvernig reyndist líkamlega þolið og yfirsýnin í verkefnum dagsins?“',
      a: '„Skrokkurinn þolir nú alveg sitt og skipulagið klikkar ekki þegar ég byrja — en bíddu, situr þú ekki allt of mikið við þessa tölvu, {elsku vinur|elsku vinkona|elskan mín}? Axlirnar á þér eru alveg upp við eyru!“',
      clue: '🔧 Eftirfylgni: Hreyfifærni (A) og Úrvinnslufærni (A) eru óskertir styrkleikar, þó hún feli þunglyndisþreytuna á bak við umhyggju fyrir öxlunum á þér.',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Jú, satt að segja er ég með svo mikla vöðvabólgu í dag — kanntu einhverjar góðar teygjur?“',
          trust: -11, mood: 'happy',
          resp: '„Ó, elsku hjartað mitt, réttu nú úr bakinu og ég skal sýna þér þrjár æfingar strax!“',
          fb: '⚠️ -11% Traust — Þú fórst að ræða eigin vöðvabólgu í stað þess að meta Sigrúnu!'
        },
        {
          tier: 'good',
          label: '„Axlirnar mínar eru í fínu lagi — en þú finnur semsagt engin líkamleg meiðsli sem stoppa þig í hreyfingu?“',
          trust: 2, mood: 'interested',
          resp: '„Nei, líkaminn er alveg heill — ég nota hann bara of sjaldan fyrir mig sjálfa.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Hreyfifærni (A).',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'good',
          label: '„Ég teygi á eftir, takk! Það er greinilegt að yfirsýnin og skipulagsgetan þín eru mikill styrkleiki.“',
          trust: 2, mood: 'interested',
          resp: '„Já, skipulagið bregst mér sjaldan — ef ég bara mundi eftir að setja sjálfa mig á listann.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Úrvinnslufærni (A).',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'best',
          label: '„Ég passa mínar eigin axlir, elsku Sigrún — við nýtum þína sterku skipulags- og hreyfigetu loksins til að byggja inn skref bara fyrir þig.“',
          trust: 5, mood: 'interested',
          resp: '„Haha, þú gefur ekkert eftir! Já — að skipuleggja göngur og skrif fyrir mig sjálfa hljómar eins og alvöru byrjun.“',
          fb: '✓ +5% Traust — Staðfesti Hreyfifærni (A), Úrvinnslu (A) og hlutverk hennar.',
          reveals: [{ type: 'mohost', key: 'mot' }, { type: 'mohost', key: 'proc' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'ex_ref_comm_vol',
      targets: ['comm', 'vol'],
      q: '„Hvernig gekk þér þegar einhver bað þig um greiða í dag — og hvað fannstu fyrir innra með þér?“',
      a: '„Ég brosti bara og sagði já, {elsku vinur|elsku vinkona|elskan mín}… ég get bara ekki sagt nei, fólk labbar yfir mig og inni í mér er allt flatt og þungt. Vona að ég sé nú ekki að vera til mikillar byrði fyrir þig hérna?“',
      clue: '💬 Eftirfylgni: Fólk labbar yfir hana og hún getur ekki tjáð eigin mörk (Samskipti: I), auk djúps tómleika og skylduþvingunar (Hvatning: R).',
      mood: 'anxious',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Það getur alveg verið lýjandi hérna á Færibandinu — viltu ekki bara að við styttum tímann aðeins í dag?“',
          trust: -12, mood: 'anxious',
          resp: '„Ég vissi það! Ég skal bara flýta mér út svo þú fáir smá frið, hjartað mitt!“',
          fb: '⚠️ -12% Traust — Þú staðfestir ótta hennar um að hún væri byrði!'
        },
        {
          tier: 'good',
          label: '„Þú ert alls ekki byrði — en er það ennþá jafn erfitt að segja nei við fólk án þess að finnast þú vera dónaleg?“',
          trust: 2, mood: 'thinking',
          resp: '„Já, ég frýs bara og segi já áður en ég veit af.“',
          fb: '✓ +2% Traust — Staðfesti hindrun í Samskiptafærni (I).',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Þú ert hér á fullum rétti. Þessi flatneskja og tómleiki sýnir hvað skyldutilfinningin er búin að tæma hvatninguna þína.“',
          trust: 2, mood: 'thinking',
          resp: '„Já… ég geri allt af því mér finnst ég verða, ekki af því mig langi.“',
          fb: '✓ +2% Traust — Staðfesti djúpa hindrun í Hvatningu (R).',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Þetta er mitt starf og þú ert ekki byrði — við æfum litla, kurteisa mörkasetningu saman svo þú þurfir ekki lengur að fórna þér til að eiga rétt á að vera til.“',
          trust: 5, mood: 'interested',
          resp: '„…Að þurfa ekki að fórna mér til að eiga rétt á plássi. Það er erfitt að trúa því ennþá, en mig langar að læra það.“',
          fb: '✓ +5% Traust — Dýpkaði skilning á Samskiptum (I), Hvatningu (R) og kjarnagildinu.',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        }
      ]
    },
    {
      id: 'ex_ref_int_soc',
      targets: ['interests', 'social'],
      q: '„Ef enginn væri að biðja þig um neitt í tvær klukkustundir — hvað úr gamla lífinu þínu myndi draga þig að sér, og vildirðu vera ein eða í hópi?“',
      a: '„Ég man nú varla lengur hvað mér þótti gaman — en áður en allt fór í skyldur elskaði ég bækur, skrif og góðar göngur eða padel. Og satt best að segja… ég myndi loka hurðinni og vera ALVEG EIN í þögn! Ég tæmist svo hratt í fjölmenni. En hvað finnst þér skemmtilegast að gera?“',
      clue: '⭐ Eftirfylgni: Gleymd áhugamál eru List/menning (cultural) og Hreyfing (physical) — og hún hleður eingöngu í einveru og þögn (solo)!',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Ég elska að fara á tónleika með stórum vinahópi — ættirðu ekki að prófa að fara í stóran leshring með fullt af fólki?“',
          trust: -11, mood: 'happy',
          resp: '„Oh, tónleikar eru svo skemmtilegir fyrir þig! En ég fengi nú alveg ofbirtu í stórum hóp…“',
          fb: '⚠️ -11% Traust — Þú fórst að tala um {sjálfan|sjálfa|sjálft} þig og stakkst upp á fjölmenni gegn einveruþörf hennar.'
        },
        {
          tier: 'good',
          label: '„Höldum fókusnum á þér — bækur/skrif (Menning) og göngur/padel (Hreyfing) eru greinilega gleymdu áhugamálin þín.“',
          trust: 2, mood: 'interested',
          resp: '„Já, það er skrítið hvað það kveikir smá neista bara að nefna það.“',
          fb: '✓ +2% Traust — Staðfesti gleymdu áhugamálin (cultural & physical).'
        },
        {
          tier: 'good',
          label: '„Mín mál skipta engu hér — þú þarft semsagt fyrst og fremst einveru og þögn til að hlaða batteríin.“',
          trust: 2, mood: 'interested',
          resp: '„Já! Algjörlega — þögn og einvera er það eina sem fyllir á tankinn.“',
          fb: '✓ +2% Traust — Staðfesti félagslega umhverfið (solo).'
        },
        {
          tier: 'best',
          label: '„Ég læt ekki gabba mig í að tala um sjálfan mig! Fyrir þig er þetta skýrt: Menning (bækur/skrif), Hreyfing og hrein einvera í þögn til að hlaða sig.“',
          trust: 5, mood: 'interested',
          resp: '„Haha, þú ert algjörlega óstöðvandi! Já — nákvæmlega þessi samsetning.“',
          fb: '✓ +5% Traust — Staðfesti bæði gleymd áhugamál (cultural + physical) og einveru (solo)!'
        }
      ]
    },
    // --- 4 KJARNAVERKEFNISSPURNINGAR (D1–D4: ef bókin opnaðist ekki í 1. viðtali!) ---
    {
      id: 'ex_core_d1',
      unlockDay: 1,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Áður en við ljúkum í dag — er eitthvað eitt lítið verkefni heima sem er eingöngu fyrir þig og enginn annar veit af?“',
      a: '„…Æi, {elsku vinur|elsku vinkona|elskan mín}, ekkert merkilegt! Bara plástrar og karamellur í töskunni. Ja… nema kannski gamla stílabókin neðst í náttborðsskúffunni. Bara kjánaleg saga sem ég byrjaði á fyrir mörgum árum — um miðaldra konu sem fær nóg.“',
      clue: '📖 Kjarnaverkefni: Handritið í skúffunni — leynileg glæpasaga sem Sigrún þorir varla að nefna!',
      mood: 'thinking',
      replies: [
        { tier: 'very_wrong', label: '„Ooh, ertu enn með karamellu? Eigum við ekki bara að geyma svona stílabækur þar til þú ert komin aftur í fulla vinnu?“', trust: -12, mood: 'happy', resp: '„Gjörðu svo vel, fáðu þér endilega karamellu! Já, bókin má alveg liggja áfram í skúffunni.“', fb: '⚠️ -12% Traust — Þú tókst karamelluna og ýttir dýpstu rödd hennar ofan í skúffuna!' },
        { tier: 'good', label: '„Það er alls ekki kjánalegt að eiga stílabók í skúffunni.“', trust: 2, mood: 'thinking', resp: '„Takk, hjartað mitt — ég læt hana samt líklega bara bíða.“', fb: '✓ +2% Traust — Hlýtt svar, en bauð ekki upp á að taka handritið inn í vikuna.' },
        { tier: 'wrong', label: '„Heldurðu ekki að það sé best að bíða með skrif þangað til heimilið og svefninn eru komin í fullkomið lag?“', trust: -4, mood: 'gruff', resp: '„Já, einmitt það sem ég hélt sjálf…“', fb: '⚠️ -4% Traust — Ýtti eigin merkingu hennar enn lengra burt.' },
        { tier: 'best', label: '„Geymum karamellurnar — þessi stílabók hljómar frábærlega! Eigum við að draga handritið upp úr skúffunni og gefa sögunni þinni pláss í vikunni?“', trust: 6, mood: 'interested', resp: '„…Í alvöru, {elsku vinur|elsku vinkona|elskan mín}? Hún er reyndar svolítið myrk glæpasaga um konu sem losar sig við frekt fólk — en bara skáldskapur auðvitað! Mikið væri gaman að opna hana aftur!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Sigrúnar!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d2',
      unlockDay: 2,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Þú talaðir um að sakna þess að skrifa — hvaða saga er það sem hefur legið lengst í kollinum á þér?“',
      a: '„Haha, æi {góði|góða|elskan}, þú myndir nú halda að ég væri biluð! Ég byrjaði einu sinni á morðgátu um 46 ára konu sem missir þolinmæðina við fólkið í kringum sig. Alveg klassísk lítil glæpasaga, alls ekki byggt á neinum í alvörunni — en kennarar eiga nú ekki að skrifa svoleiðis.“',
      clue: '📖 Kjarnaverkefni: Sigrún er algjörlega ómeðvituð um að morðgátan sé hennar eigin útrás og rödd!',
      mood: 'interested',
      replies: [
        { tier: 'very_wrong', label: '„Morðgáta?! Ertu viss um að það sé hollt fyrir þig að skrifa um svona myrka hluti þegar þú ert þunglynd?“', trust: -11, mood: 'anxious', resp: '„Ó, fyrirgefðu! Ég vissi að ég hefði ekki átt að minnast á þetta — ég hendi henni bara.“', fb: '⚠️ -11% Traust — Dómharka kæfði einu skapandi röddina hennar!' },
        { tier: 'good', label: '„Það hljómar eins og skemmtilega óvænt hugmynd að sögu.“', trust: 2, mood: 'thinking', resp: '„Takk… en ætli hún liggi ekki bara áfram ofan í skúffunni.“', fb: '✓ +2% Traust — Hlýtt, en opnaði ekki verkefnið.' },
        { tier: 'wrong', label: '„Væri ekki skynsamlegra að byrja frekar á ljúfri barnabók fyrst þú ert grunnskólakennari?“', trust: -4, mood: 'gruff', resp: '„Jú, auðvitað… ég er nú vön að gera það sem ætlast er til af mér.“', fb: '⚠️ -4% Traust — Þrýsti henni aftur inn í kennarahlutverkið.' },
        { tier: 'best', label: '„Þetta hljómar eins og algjör snilld — kennarar mega alveg skrifa glæpasögur bara sér til skemmtunar! Tökum handritið upp úr skúffunni sem skref-fyrir-skref verkefni í vikunni.“', trust: 6, mood: 'interested', resp: '„…Þú meinar það?! Engar barnabækur, bara mín eigin morðgáta? Vá, {elsku vinur|elsku vinkona|elskan mín} — ég sæki stílabókina strax í kvöld!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Sigrúnar!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d3',
      unlockDay: 3,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Ef þú mættir búa til eitthvað í þessari viku sem þjónar engum nema þér sjálfri — hvað kæmi fyrst upp í hugann?“',
      a: '„…Gamla glæpasagan mín í skúffunni! Fyrsti kaflinn gerist reyndar í kaffiboði þar sem svolítið frek eldri kona athugar rykið á gluggakistunum og fær ósköp sérstaka heimatilbúna karamellu… en það er nú bara tilviljun, hjartað mitt, hún er algjörlega skálduð persóna!“',
      clue: '📖 Kjarnaverkefni: Glæpasagan um „skálduðu“ eldri konuna og heimatilbúnu karamelluna — skýr skapandi útrás!',
      mood: 'interested',
      replies: [
        { tier: 'very_wrong', label: '„Bíddu — ertu að skrifa um að eitra fyrir tengdamömmu þinni?! Þetta verðum við að ræða strax við lækni!“', trust: -12, mood: 'anxious', resp: '„Hvað?! Nei, {elsku vinur|elsku vinkona|elskan mín}, alls ekki! Ég sagði að hún væri skálduð! Gleymdu öllu sem ég sagði!“', fb: '⚠️ -12% Traust — Ofviðbrögð og skömm lokuðu alveg á hana.' },
        { tier: 'good', label: '„Það er greinilegt að þú hefur virkilega gott hugmyndaflug og húmor.“', trust: 2, mood: 'thinking', resp: '„Haha, takk — en ég hef nú varla tíma til að skrifa í þessari viku.“', fb: '✓ +2% Traust — Hlýtt, en festi ekki verkefnið.' },
        { tier: 'wrong', label: '„Geymum hana bara sem verðlaun þegar þú ert búin að útskrifast héðan, er það ekki?“', trust: -3, mood: 'thinking', resp: '„Jæja… þá sefur hún bara áfram í skúffunni.“', fb: '⚠️ -3% Traust — Missti af sterku hvatningartækifæri.' },
        { tier: 'best', label: '„Ég elska þessa hugmynd — og skáldskapur á að fá að vera óheftur og skemmtilegur! Tökum fyrstu línurnar í handritinu inn í vikuna núna.“', trust: 6, mood: 'interested', resp: '„…Ó, mikið léttir mér! Það er í fyrsta sinn í mörg ár sem mig hlakkar í alvörunni til að setjast við skrifborðið!“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Sigrúnar!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    },
    {
      id: 'ex_core_d4',
      unlockDay: 4,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Nú er vikan hálfnuð — er til einhver ein gömul hugmynd eða draumur sem þú hefur falið af ótta við hvað öðrum myndi finnast?“',
      a: '„…Satt best að segja, já. Gamla glæpasagan mín í náttborðsskúffunni. Um miðaldra konu sem byrjar óvart að losa sig við alla sem vaða yfir hana. Ég hef aldrei þorað að segja neinum frá henni af því mér finnst það svo óviðeigandi fyrir kennara — en það er það eina sem mig langar í alvörunni að skrifa.“',
      clue: '📖 Síðasti séns á Kjarnaverkefni: Handritið í skúffunni (Andleg vídd / skapandi rödd Sigrúnar).',
      mood: 'anxious',
      replies: [
        { tier: 'very_wrong', label: '„Við höfum bara þrjá daga eftir til að skila tölum til yfirmannsins — getur bókin ekki beðið?“', trust: -12, mood: 'gruff', resp: '„Jú auðvitað, fyrirgefðu að ég hafi nefnt þetta… ég fylgi bara planinu.“', fb: '⚠️ -12% Traust — Færibandspressa kæfði neistann.' },
        { tier: 'good', label: '„Takk fyrir að treysta mér fyrir þessu — þetta hljómar mjög skemmtilegt.“', trust: 2, mood: 'thinking', resp: '„Takk, hjartað mitt… en ætli tíminn sé ekki bara orðinn of stuttur núna.“', fb: '✓ +2% Traust — Hlýtt, en opnaði ekki verkefnið í tæka tíð.' },
        { tier: 'wrong', label: '„Er ekki orðið aðeins of seint í vikunni til að bæta við stóru verkefni núna?“', trust: -4, mood: 'gruff', resp: '„Já, einmitt… ég hefði ekki átt að minnast á hana.“', fb: '⚠️ -4% Traust — Lokaði á síðasta tækifærið.' },
        { tier: 'best', label: '„Það er aldrei of seint fyrir það sem kveikir í þér — tökum handritið í skúffunni inn í seinni hluta vikunnar og leyfum sögunni þinni að lifna við!“', trust: 7, mood: 'interested', resp: '„…Takk, {elsku vinur|elsku vinkona|elskan mín}! Ég næ í stílabókina í kvöld — nú er loksins komið eitthvað í vikuna sem er bara fyrir mig!“', fb: '✓ +7% Traust — Þú opnaðir Kjarnaverkefni Sigrúnar á lokametrunum!', reveals: [{ type: 'role' }, { type: 'value' }] }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 14. 7 DAGA SÖGUSENUR (getFollowUpScene — 5×6 kvöldopnanir, 2 símtöl Gróu,
  //     kvíslun ef bók ólæst, 3 útskriftarlok á Degi 7!)
  // --------------------------------------------------------------------------
  // Opinn endi (Dagur 7), sama snið og hjá Jónasi: [gekk vel, óvíst] á hverju MOHOST-sviði
  opinnEndirLinur: {
    vol:  ['Mig langaði í eitthvað, bara fyrir mig.', 'ég veit ekki alveg hvað ég vil þegar enginn þarf neitt frá mér.'],
    pat:  ['Ég hvíldi mig án þess að biðjast afsökunar.', 'ég veit ekki hvort hvíldin lifir af fyrstu vinnuvikuna.'],
    comm: ['Ég sagði nei og heimurinn stóð það af sér.', 'ég segi enn já áður en ég er búin að hugsa.'],
    proc: ['Ég þarf ekki að muna allt fyrir alla.', 'listinn í hausnum er enn ansi langur.'],
    mot:  ['Ég fór út að ganga og naut þess.', 'ég er enn þreytt í öllum skrokknum.'],
    env:  ['Ég á loksins horn heima sem er bara mitt.', 'ég sit enn stundum aðeins of lengi í bílnum.']
  },
  opinnEndir: (S) => {
    const { gott, ovist } = opinnEndirVal(S);
    return {
      isGraduation: true,
      lines: [
        { sp: 'SIGRÚN (46 • LOKADAGUR)', cls: '', mood: 'thinking', text: `„Jæja, elsku ${S.playerName}. Ég ætlaði að koma með þetta allt klárt handa þér í dag.“` },
        { sp: '📋 KENNSLUÁÆTLUNIN Í TÖSKUNNI', cls: '', mood: 'thinking', text: '(Sigrún er með kennsluáætlunina í töskunni en tekur hana ekki upp.)' },
        { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: `„${gott} En ${ovist}“` },
        { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: '„Kannski þarf ég ekki að vera með allt klárt. Það er skrýtið að segja það upphátt.“' }
      ],
      choices: [{ label: '„Það er alveg nóg í dag. Farðu vel með þig, Sigrún.“ ▶', finishGrad: true, gold: true }]
    };
  },
  getFollowUpScene: (S) => {
    const p = S.playerName;
    const dIdx = Math.max(0, Math.min(5, (S.day || 1) - 1));
    const introsByOutcome = {
      relapse: [
        `„Fyrirgefðu mér, elsku ${p}… ég reyndi svo rosalega að hlýða öllu sem við lögðum upp en ég bara sprakk. Ég er greinilega ekki nógu dugleg í þessu!“`,
        `„Æi, ${p}… ég brosti í gegnum kaffiboðið en svo hrundi ég alveg um leið og ég kom heim. Þetta var allt of mikið í dag.“`,
        `„Úff ${p}… ég reyndi aftur að redda öllu í einu og nú er ég alveg tóm. Mér líður eins og ég sé að bregðast þér.“`,
        `„Þunglyndið tók alveg yfir í dag, ${p} — ég fann þyngslin koma en sagði samt bara já við öllu þangað til ég sprakk.“`,
        `„Ofálag aftur, elsku ${p}… pressan að heiman og kröfurnar urðu of þungar í dag.“`,
        `„Ekki svona rétt fyrir lokadaginn, ${p}… ég er alveg örmagna og kvíði hreinlega fyrir morgundeginum.“`
      ],
      zone_win: [
        `„Vá, elsku ${p}… ég fann alveg fyrir áskoruninni í dag, en ég hrundi EKKI! Í fyrsta sinn í marga mánuði var eins og ég ætti smá kraft eftir fyrir sjálfa mig.“`,
        `„Ég komst í gegnum kaffiboðið án þess að tæma mig alveg, ${p}! Það munaði öllu að passa álagið.“`,
        `„Mér líður eins og ég sé loksins að ná tökum á því að redda ekki öllu fyrir alla í einu, ${p} — gott flæði án þess að springa!“`,
        `„Þótt morgunninn hafi verið þungur þá fann ég alvöru lífskraft í dag, ${p}. Þetta er farið að skila sér!“`,
        `„Við vorum í alvöru gír í dag, ${p}! Ég þori loksins að trúa því að ég geti haldið mínum mörkum.“`,
        `„Einn besti dagur vikunnar, elsku ${p} — þrátt fyrir svefnleysið hélt ég ró minni og náði flæði!“`
      ],
      win: [
        `„Þetta gekk bara vonum framar í dag, elsku ${p}! Það er svo gott þegar dagurinn rennur rólega.“`,
        `„Við kláruðum daginn í fínni ró, ${p} — ég hélt haus þrátt fyrir áreitið.“`,
        `„Stöðugur og góður dagur, ${p}. Mér finnst þyngslin vera pínulítið léttari í kvöld.“`,
        `„Góð vakt í dag, ${p} — við héldum okkur innan marka og ég komst alla leið.“`,
        `„Ég er sátt við daginn, ${p} — ég hélt mínu striki án þess að fórna allri orkunni minni.“`,
        `„Fínn og öruggur dagur, elsku ${p} — gott veganesti fyrir lokadaginn.“`
      ],
      engagement: [
        `„Ég náði ekki að klára allt af listanum í dag, ${p} — en ég sprakk ekki og mér fannst gott að taka þátt á mínum hraða.“`,
        `„Við tæmdum ekki allt í dag, ${p}, en ég lærði samt heilmikið af því að stoppa í tæka tíð.“`,
        `„Stundum er nóg að mæta, virða mörkin og klára án bakslags — mér líður vel með daginn, ${p}.“`,
        `„Þetta var þungur dagur, ${p}, en ég hélt ró minni og neyddi mig ekki yfir strikið.“`,
        `„Þótt dagurinn hafi ekki klárast 100% þá er ég stolt af því að hafa hlustað á sjálfa mig, ${p}.“`,
        `„Enginn stórsigur á blaði í dag, ${p}, en ekkert hrun heldur — og það skiptir mig miklu máli.“`
      ],
      safe_fail: [
        `„Þetta var nú alveg þægilegt í dag, elsku ${p}… en mér finnst samt lítið hafa breyst, og vikan líður svo hratt.“`,
        `„Við fórum mjög varlega í dag, ${p} — ég er ekki búin á því, en mér finnst við ekki hafa hreyfst mikið fram.“`,
        `„Svolítið flatur dagur, ${p}… ætli við þurfum ekki að þora aðeins meira næst?“`,
        `„Öruggur dagur svosem, ${p}, en mig vantaði neistann til að brjóta þunglyndisþokuna.“`,
        `„Við lékum mjög varlega í dag, ${p} — ég veit ekki hvort þetta dugar þegar vikan klárast.“`,
        `„Þetta var kannski aðeins of létt í dag, ${p} — næst þurfum við að setja meiri kraft í lokadaginn.“`
      ]
    };
    const pool = introsByOutcome[S.lastOutcome] || introsByOutcome.win;
    const outcomeIntro = pool[dIdx] || pool[0];

    if (S.fuScene === 'day1_guilt') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'anxious', text: '„Má ég segja þér eitt sem ég hef eiginlega ekki sagt neinum? Daginn sem ég lagði bílnum í heimkeyrslunni og komst ekki út… ég var ekki einu sinni að gráta. Ég sat bara og starði á stýrið af því mér fannst ég ekki eiga eina einustu mínútu eftir sem tilheyrði mér.“' }
        ],
        choices: S.lastOutcome === 'relapse' ? [
          { label: '„Ég skal bara létta allt næst — viltu ekki bara sitja og spjalla rólega í staðinn?“', trust: -3, mood: 'thinking', resp: '„Æi, ég vil heldur ekki sóa tímanum þínum — ég vil bara að þú hjálpir mér án þess að ég springi!“' },
          { label: '„Þetta var ekki þér að kenna, Sigrún — ég hlóð of miklu á þig vitandi að þú segir alltaf já. Við stillum hraðann betur saman næst.“', trust: 5, unlockTraits: true, mood: 'thinking', resp: `„…Takk fyrir að segja það, ${S.playerName}. Ég skal reyna að vera hreinskilnari áður en ég spring.“` },
          { label: '„Við höfum bara sjö daga hérna — geturðu ekki bara reynt að herða þig aðeins upp næst?“', trust: -12, mood: 'gruff', resp: '„Já… auðvitað. Ég skal bara brosa og reyna harðar, eins og venjulega.“' },
          { label: '„Takk fyrir að deila þessu. Hvað í deginum fór fyrst yfir strikið þótt þú hafir reynt að fela það?“', trust: 4, unlockTraits: true, mood: 'thinking', resp: '„Þegar of mikið hlóðst upp í einu og mér fannst ég þurfa að standa mig fyrir þig. Tölum betur saman áður en morgundagurinn byrjar.“' }
        ] : [
          { label: '„Þú mátt ekki láta svona neikvæðar hugsanir ná yfirhöndinni — verðurðu ekki bara að horfa á björtu hliðarnar?“', trust: -3, mood: 'gruff', resp: '„Jú auðvitað, hjartað mitt… ég á víst ekki að vera að kvarta svona.“' },
          { label: '„Þegar maður gefur öllum öðrum 100% af sér á hverjum degi er ekkert skrítið að tankurinn tæmist. Hvíldin þín er ekki sjálfselska.“', trust: 8, vol: 3, mood: 'interested', resp: '„…Að heyra þetta upphátt án þess að fá skammir er alveg nýtt fyrir mér. Skoðum næsta skref fyrir morgundaginn.“' },
          { label: '„Allir kennarar eru þreyttir stundum — við höldum bara áfram á fullu svo tíminn hér renni ekki út.“', trust: -10, vol: -4, mood: 'gruff', resp: '„Já já, auðvitað — ég skal ekki tefja neitt frekar.“' },
          { label: '„Takk fyrir hreinskilnina, Sigrún. Hvað í heimilisdeginum þínum væri gott að taka fyrst til baka bara fyrir þig?“', trust: 7, env: 3, mood: 'interested', resp: '„Bara tíu mínútur á morgnana án síma og án krafna. Eigum við að skoða hvernig við verjum morgundaginn?“' }
        ]
      };
    }

    if (S.fuScene === 'day2_groa') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: '📞 GRÓA', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'other', sender: 'GRÓA', mood: 'anxious',
            text: 'Sæl Sigrún mín. Mér fannst þú nú svolítið þreytuleg í kaffiboðinu áðan — og ég tók alveg eftir að kakan var keypt úr bakaríi.' },
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'anxious',
            text: 'Já sæl Gróa… ég keypti hana af því ég er í veikindaleyfi og er að reyna að spara orkuna.' },
          { sp: '📞 GRÓA', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'other', sender: 'GRÓA', mood: 'anxious',
            text: 'Veikindaleyfi! Þegar ég var á þínum aldri ól ég upp fjögur börn, vann fulla vinnu og hélt heimilinu eins og blómi — aldrei tók ég einn einasta veikindadag!' },
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'anxious',
            text: 'Já… ég veit það, Gróa. Fyrirgefðu, ég ætlaði ekki að valda vonbrigðum.' },
          { sp: '📞 GRÓA', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'other', sender: 'GRÓA', mood: 'anxious',
            text: 'Þetta er nú bara spurning um vilja og dugnað, elskan mín. Annars þarf ég far í búðina á morgun klukkan tvö — þú ert nú hvort sem er bara heima.' },
          { sp: 'SIGRÚN (LEGGUR Á)', cls: '', peer: false, mood: 'anxious', text: `„…Heyrðirðu þetta, ${p}? Hún hefur kannski rétt fyrir sér — allir aðrir virðast geta þetta án þess að brotna. Ætti ég ekki bara að keyra hana í búðina á morgun og sýna henni að ég sé ekki löt?“` }
        ],
        choices: [
          { label: '„Kannski er einfaldast að keyra hana bara í þetta eina skipti svo hún hætti að tuða, er það ekki?“', trust: -10, vol: -4, addPressureCurse: true, mood: 'anxious', resp: '„Já… ætli það sé ekki minnst vesen. Ég kvíði bara svo svakalega fyrir morgundeginum.“' },
          { label: '„Samanburður Gróu er ósanngjarn — þunglyndi er ekki leti. Við æfum saman kurteisa leið til að svara henni án þess að þú hlaupir strax af stað.“', trust: 10, vol: 4, unlockTraits: true, mood: 'thinking', resp: '„…Þunglyndi er ekki leti. Ég þarf svo mikið að heyra það. Ókei — ég hleyp ekki strax í búðina á morgun.“' },
          { label: '„Þú átt bara að hætta að svara henni og skera á öll samskipti við hana!“', trust: -6, mood: 'gruff', resp: '„Hún er mamma mannsins míns og amma barnanna minna — það er ekkert svona einfalt!“' },
          { label: '„Þú gætir boðið henni stuttan 20 mínútna skrepp með skýrum tímamörkum — ef þú heldur að þú þolir það.“', trust: 6, copm: 0.4, addPressureCurse: true, unlockTraits: true, mood: 'interested', resp: '„Skýr tímamörk hljóma aðeins viðráðanlegri — þó ég finni alveg pressuna í maganum.“' }
        ]
      };
    }

    if (S.fuScene === 'day3_quiet') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: '„Ég gerði eitt pínulítið — en stórt fyrir mig — eftir daginn í dag. Ég keyrði Gróu ekki allan hringinn, og þegar ég kom heim lokaði ég dyrum að svefnherberginu og sat bara ein í tíu mínútur með kaffibolla.“' },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: '„Fyrstu þrjár mínúturnar skalf ég af samviskubiti og heyrði röddina hennar í hausnum — en á sjöundu mínútu slöknuðu axlirnar og það kom… léttir. Er það eðlilegt?“' }
        ],
        choices: [
          { label: '„Gott mál, en við verðum samt að auka hraðann ef þú ætlar að ná öllum markmiðunum fyrir sunnudag.“', trust: -9, mood: 'gruff', resp: '„Já… auðvitað. Ég var rétt að ná andanum og strax er pressan mætt aftur.“' },
          { label: '„Algjörlega eðlilegt — samviskubitið er bara gömul venja að mótmæla, en léttirinn á sjöundu mínútu sýnir hvað þú þurftir á þessu að halda.“', trust: 8, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Gömul venja að mótmæla… mikið er gott að horfa á það þannig! Skoðum hvernig við höldum þessu áfram!“' },
          { label: '„Af hverju lokaðirðu ekki bara hurðinni í heilan klukkutíma fyrst þú varst komin af stað?“', trust: -3, mood: 'thinking', resp: '„Heilan klukkutíma?! Tíu mínútur voru alveg nóg stökk fyrir mig í dag.“' },
          { label: '„Stórt skref, Sigrún — eigum við að halda símanum á þögult í kvöld líka svo friðurinn haldist?“', trust: 7, env: 4, unlockTraits: true, mood: 'interested', resp: '„Já! Ég set símann fram í eldhús í kvöld og læt engan ná í mig.“' }
        ]
      };
    }

    if (S.fuScene === 'day4_help') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'anxious', text: '„Ég gerði svolítið mjög óþægilegt í gærkvöldi — ég bað manninn minn og unglingana að sjá alveg um kvöldmatinn og fráganginn í eldhúsinu. Ég stóð frammi á gangi og mig klæjaði í fingurna að hlaupa inn og laga sósuna!“' },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: '„Þau kláruðu þetta bara vel — en mér fannst svo skrítið að vera ekki sú sem reddaði öllu. Hvernig venst maður því að standa til hliðar án þess að finnast maður vera óþörf?“' }
        ],
        choices: [
          { label: '„Ef þér leið svona illa við það — af hverju eldaðirðu ekki bara sjálf á meðan þau lögðu á borð?“', trust: -6, mood: 'gruff', resp: '„Þá væri ég komin beint aftur í að bera allt eldhúsið ein… það var nú ekki planið.“' },
          { label: '„Með því að gefa þeim pláss til að taka ábyrgð ert þú ekki óþörf — þú ert að kenna heimilinu að standa með þér sem jafningja.“', trust: 9, comm: 3, vol: 2, unlockTraits: true, mood: 'interested', resp: '„…Að gefa þeim pláss til að standa með mér. Þannig hef ég aldrei hugsað um það!“' },
          { label: '„Í skólastofunni læturðu nemendurna líka leysa verkefnin sjálfa til að þeir vaxi — sömu lögmál gilda heima.“', trust: 7, comm: 3, unlockTraits: true, mood: 'interested', resp: '„Haha, þú náðir kennaranum í mér þarna! Alveg satt — ég myndi aldrei leysa öll dæmin fyrir nemendurna!“' },
          { label: '„Þú ert nú bara of stjórnsöm heima — þú verður að sætta þig við að þú getir ekki gert allt.“', trust: -10, mood: 'gruff', resp: '„Stjórnsöm?! Mér fannst ég bara vera að reyna að hjálpa öllum…“' }
        ]
      };
    }

    if (S.fuScene === 'day5_steady') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: `„Bara tveir dagar eftir á Færibandinu, elsku ${S.playerName} — og næst ætla ég loksins að svara Gróu á mínum eigin forsendum.“` },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'anxious', text: '„Ég finn að hvíldarstundin og síminn á þögult eru farin að virka heima, en hjartað slær samt hratt við tilhugsunina um símtalið við Gróu. Hverju eigum við að halda fast í?“' }
        ],
        choices: [
          { label: '„Höldum fast í stutta, kurteisa setningu án afsakana — þú þarft ekki að réttlæta mörkin þín.“', trust: 9, comm: 3, pat: 2, unlockTraits: true, mood: 'interested', resp: '„Já — stutt, hlýtt og skýrt nei, engin löng skýring. Ég æfi hana í kvöld!“' },
          { label: '„Verndaðu svefninn og friðinn í kvöld svo þú mætir skýr í slaginn næst.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: '„Skynsamlegt. Ég set símann á þögult snemma í kvöld og sef vel.“' },
          { label: '„Viltu ekki bara fresta því að tala við hana fram yfir helgi fyrst þú kvíðir svona mikið?“', trust: -5, mood: 'thinking', resp: '„Ef ég fresta því lengur heldur kvíðinn bara áfram að vaxa — ég þarf að klára þetta.“' },
          { label: '„Ekki hugsa of mikið — keyrðu hana bara í þetta eina sinn svo það verði friður um helgina.“', trust: -11, mood: 'gruff', resp: '„Keyra hana og gefa öll mörkin eftir?! Nei takk, nú er nóg komið!“' }
        ]
      };
    }

    if (S.fuScene === 'day4_book') {
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: `„Heyrðu, elsku ${S.playerName} — þú trúir því ekki, ég skrifaði næstum heilan kafla í stílabókina í gærkvöldi! Og mér leið eins og þyngslunum hefði lyft af brjóstinu á mér!“` },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: '„Aðalpersónan mín — ósköp hljóðlát 46 ára kona — býður freku eldri frænkunni sem athugar alltaf rykið á gluggakistunum upp á alveg sérstaka heimatilbúna rjómakaramellu í kaffiboði. Bara svona klassísk lítil gáta, alls ekki byggt á neinum! En ég hló svo mikið við skrifborðið að maðurinn minn kom inn að athuga hvað væri í gangi!“' }
        ],
        choices: [
          { label: '„Frábært! Reyndu þá bara að vaka í kvöld og klára alla bókina á meðan þú ert í svona góðu stuði!“', trust: -5, mood: 'anxious', resp: '„Bíddu… ef ég vaki í alla nótt og keyri mig út þá fer svefninn aftur í klessu!“' },
          { label: '„Þetta er nákvæmlega ástæðan fyrir því að við opnuðum skúffuna — í fyrsta sinn í marga mánuði ertu að skemmta þér bara fyrir sjálfa þig.“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: '„Haha, og enginn einasti sem þarf að græða á þessu nema ég! Skoðum næsta skref fyrir morgundaginn!“' },
          { label: '„Stórkostlegt — höldum skrifunum í stuttum, nærandi lotum svo þú njótir þeirra áfram án pressu.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: '„Sammála, {elsku vinur|elsku vinkona|elskan mín} — tuttugu mínútur í senn og engin skylda!“' },
          { label: '„Gaman að heyra, en gleymum ekki að miðvikuúttektin snýst líka um að hækka MOHO-tölurnar — ertu viss um að sagan hjálpi því?“', trust: -8, mood: 'gruff', resp: '„Já einmitt… tölurnar. Stundum finnst mér Færibandið bara horfa á reitina á blaðinu.“' }
        ]
      };
    }

    if (S.fuScene === 'day5_call_back') {
      const advDone = (S.advocacyDone || []).includes('adv_family');
      // Talpunktar úr Málsvörn (eflingartíminn: nýju svörin úr símanum) sem hann æfði sjálfur
      const talpunktar = (typeof efTalpunktar === 'function' ? efTalpunktar('day5_call_back') : [])
        .map(text => ({ sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'interested', text }));
      const groaAcceptLine = advDone
        ? '…Hmph. Jæja, þá fæ ég mér bara leigubíl í búðina. Hringdu þegar þú ert tilbúin.'
        : '…Nú jæja! Þú ræður því auðvitað sjálf, Sigrún mín. Ég redda mér þá bara sjálf í þetta sinn — við heyrumst seinna.';
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: '„Heyrðu… ég ákvað að hringja sjálf í Gróu áðan í stað þess að bíða kvíðin eftir næstu skilaboðum. Svona fór símtalið:“' },
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'thinking',
            text: 'Sæl Gróa. Ég vildi bara hringja og láta þig vita að ég kemst ekki í búðarferðina og aukaerindin um helgina.' },
          { sp: '📞 GRÓA', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'other', sender: 'GRÓA', mood: 'thinking',
            text: 'Nú? Ertu ennþá að hanga heima í þessu veikindaleyfi? Það tekur þig nú bara hálftíma að skutla mér!' },
          ...talpunktar,
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'thinking',
            text: 'Ég er í raunverulegri endurhæfingu, Gróa, og ég ætla að vernda orkuna mína og hvíldina um helgina.' },
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'interested',
            text: 'Mér þykir vænt um þig og við fáum okkur kaffi í næstu viku — en ég segi nei í dag.' },
          { sp: '📞 GRÓA', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'other', sender: 'GRÓA', mood: 'interested',
            text: groaAcceptLine },
          { sp: 'SIGRÚN', cls: '', peer: true, phoneChat: true, phonePeer: 'GRÓA', side: 'client', sender: 'SIGRÚN', mood: 'interested',
            text: 'Flott, Gróa. Góða helgi.' },
          { sp: 'SIGRÚN (BROSIR TITRANDI)', cls: '', peer: false, mood: 'interested', text: `„Hjartað á mér slær eins og tromma, ${p} — ég baðst ekki einu sinni afsökunar! Og himinninn hrundi ekki!“` }
        ],
        choices: [
          { label: '„Þú hefðir nú átt að bera orðalagið undir mig fyrst áður en þú hringdir í hana.“', trust: -7, mood: 'gruff', resp: '„Ég er 46 ára kona — hélt ég að markmiðið væri að ég þyrfti ekki lengur leyfi frá öllum?“' },
          { label: '„Þú tókst stjórnina sjálf og stóðst með þér af hlýju og festu — það er mesti sigur vikunnar!“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: S.day >= 6 ? '„Nú er bara lokadagurinn eftir — klárum þetta af krafti!“' : '„Nú klárum við síðustu tvo dagana af krafti!“' },
          { label: '„Frábært — nú æfum við líka hvernig þú heldur ró þinni ef samviskubitið bankar upp á í kvöld.“', trust: 9, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Já! Ég læt samviskubitið ekki plata mig í að hringja aftur og bakka út úr þessu!“' },
          { label: '„Æðislegt — þá ættirðu að geta farið beint í 100% kennslu á mánudaginn, er það ekki?“', trust: -4, mood: 'anxious', resp: '„{Rólegur|Róleg|Rólegt}, {elsku vinur|elsku vinkona|elskan mín}… byrjum nú bara á 50% og sjáum hvernig orkan heldur sér!“' }
        ]
      };
    }

    if (S.fuScene === 'day6_prep') {
      const bookLine = S.coreProjectDone
        ? '„Handritið er komið á fullt skrið heima — og ég sendi meira að segja vinkonunum skilaboð um padel! Hvað finnst þér að við ættum að fínstilla fyrir lokadaginn?“'
        : S.coreProjectUnlocked
        ? '„Í kvöld ætla ég að skrifa í tuttugu mínútur í glæpasögunni í kyrrðinni heima. Hvað finnst þér að við ættum að fínstilla fyrir lokadaginn?“'
        : '„Í kvöld ætla ég að setja símann á þögult, hvíla mig í friði og fara yfir áætlunina fyrir næstu viku. Hvað finnst þér að við ættum að fínstilla fyrir lokadaginn?“';
      return {
        lines: [
          { sp: 'SIGRÚN (46)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: `„Næst er Dagur 7 — síðasti dagurinn minn á Færibandinu, elsku ${S.playerName}. Ég trúi varla hversu öðruvísi mér líður en á mánudaginn.“` },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'thinking', text: bookLine }
        ],
        choices: [
          { label: '„Þú ræður ferðinni — metum saman hvað skiptir þig mestu máli að taka með þér inn í lokadaginn á þínum forsendum!“', trust: 10, vol: 4, unlockTraits: true, mood: 'interested', resp: '„Takk fyrir allt þessa viku, hjartað mitt. Sjáumst á lokadeginum!“' },
          { label: '„Verndum hvíldarstundina og svefninn í kvöld svo þú mætir úthvíld og skýr næst.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: S.coreProjectUnlocked && !S.coreProjectDone ? '„Gott ráð — ég skrifa stutt og fer svo snemma að sofa.“' : '„Gott ráð — ég tek því rólega í kvöld og nýt kyrrðarinnar.“' },
          { label: '„Passaðu bara að ná útskriftarviðmiðunum á lokadeginum svo yfirmaðurinn minn verði sáttur.“', trust: -7, mood: 'gruff', resp: '„Jæja… ég ætla samt í fyrsta sinn að gera þetta fyrir sjálfa mig, ekki yfirmanninn.“' },
          { label: '„Ég skal bara ákveða áætlunina fyrir þig í kvöld svo þú þurfir ekkert að hugsa um hana.“', trust: -4, mood: 'thinking', resp: '„Nei, ég vil taka þátt í ákvörðuninni sjálf — ég er búin að læra að það er mitt líf!“' }
        ]
      };
    }

    // --- DAGUR 7: 3 ÚTSKRIFTARLOK (day7_grad) ---
    if (S.coreProjectDone) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'SIGRÚN (46 • MEÐ HANDRITIÐ)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt}, elsku ${S.playerName}… ég kom með smá sýnishorn með mér á skrifstofuna í dag — og nei, í þetta sinn ætla ég EKKI að spyrja hvort þér sé kalt eða hvort þú sért {búinn|búin|búið} að borða!“` },
          { sp: '📖 GLÆPASAGAN Á BORÐINU', cls: '', mood: 'interested', text: '(Sigrún leggur snyrtilega útprentaðan kafla á borðið — og brosir ekta, afslöppuðu brosi á meðan axlirnar hvíla niðri.)' },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: `„Ég er komin með 50% kennsluáætlun, padel-spaðann í skottinu og kafla tvö í kollinum — um frekan foreldrafund, alveg skáldaðan auðvitað! Þegar ég mætti hingað hélt ég að ég mætti bara vera til fyrir aðra. Þú leyfðir mér ekki að fela mig á bak við karamellurnar. Takk fyrir mig, ${S.playerName}.“` }
        ],
        choices: [
          { label: '🏆 „Til hamingju með gull-útskriftina, Sigrún — þú fannst þína eigin rödd!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    if (S.coreProjectUnlocked) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'SIGRÚN (46 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt}, elsku ${S.playerName}… ég náði ekki alveg að klára alla kaflana í glæpasögunni áður en vikan rann út, en stílabókin liggur opin á skrifborðinu mínu heima!“` },
          { sp: '📋 ENDURKOMUÁÆTLUN & NÝR NEISTI', cls: '', mood: 'interested', text: '(Sigrún leggur 50% kennsluáætlun með vinnulokum kl. 16 á borðið og brosir rólega.)' },
          { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: `„Ég kann loksins að setja mörk, ég hvíli mig án afsökunar og ég er farin að hitta vinkonurnar aftur. Takk fyrir vikuna, ${S.playerName}.“` }
        ],
        choices: [
          { label: '🎓 „Til hamingju með útskriftina, Sigrún — þú byggðir þetta upp sjálf!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    return {
      isGraduation: true,
      lines: [
        { sp: 'SIGRÚN (46 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt}, elsku ${S.playerName}… mig langaði að þakka þér almennilega áður en ég geng út af Færibandinu.“` },
        { sp: '📋 ENDURKOMUÁÆTLUN Á BORÐINU', cls: '', mood: 'interested', text: '(Sigrún leggur snyrtilega 50% kennsluáætlun með skýrum vinnulokum og hvíldarrútínu á skrifborðið.)' },
        { sp: 'SIGRÚN (46)', cls: '', mood: 'interested', text: `„Í fyrsta sinn í áraraðir kann ég að segja nei án þess að brotna, ég á minn eigin frið heima og ég þarf ekki lengur að flýja inn í bílinn til að anda. Takk fyrir faglega og hlýja aðstoð, ${S.playerName}.“` }
      ],
      choices: [
        { label: '🎓 „Til hamingju með útskriftina, Sigrún — gangi þér vel á þínum forsendum!“ ▶', finishGrad: true, gold: true }
      ]
    };
  }
};
