// ============================================================================
// GUNNAR — GÖGN (CLIENT_GUNNAR). Teiknun er í art.js, sem hlaðast þarf á undan.
// 41 árs sjómaður og vélvirki (aflimun vinstri framhandleggs við olnboga).
// Hreinskilinn, hrjúfur og þolir illa vitleysu og vorkunn — en bráðnar alveg
// fyrir eiginkonunni Geirþrúði og gerir hvað sem er fyrir hana.
// ============================================================================

const CLIENT_GUNNAR = {
  id: 'gunnar',
  name: 'Gunnar',
  inflections: { nom: 'Gunnar', acc: 'Gunnar', dat: 'Gunnari', gen: 'Gunnars' },
  age: 41,
  job: 'Sjómaður og vélvirki',
  maxDays: 7,
  maxRelapses: 3,
  copmInit: 2.5,

  drawPortrait: drawGunnar,
  drawSecondaryPortrait: drawSteinn,
  visuals: {
    vnRoom: 'clinic',
    copmRoom: 'sunset',
    officeRoom: 'ot_office',
    drawVnCharacter: drawGunnarVn,
    tal: { hvirfill: 32, munnur: 104, haka: 122, kinn: 152, bord: 184, midja: 108, pcX: 26, pcY: -6 },
    drawWorkshopChar: drawGunnarWorkshop
  },

  followUpDayMap: {
    1: 'day1_geirthrudur',
    2: 'day2_steinn',
    3: 'day3_mat_dinner',
    4: 'day4_model',
    5: 'day5_call_back',
    6: 'day6_prep',
    7: 'day7_grad'
  },
  getFollowUpDayMap: (S) => (S && S.coreProjectUnlocked)
    ? { 1: 'day1_geirthrudur', 2: 'day2_steinn', 3: 'day3_mat_dinner', 4: 'day4_model', 5: 'day5_call_back', 6: 'day6_prep', 7: 'day7_grad' }
    : { 1: 'day1_geirthrudur', 2: 'day2_steinn', 3: 'day3_mat_dinner', 4: 'day4_workshop_rhythm', 5: 'day5_steady', 6: 'day5_call_back', 7: 'day7_grad' },
  phoneDays: [2, 5],
  getPhoneDays: (S) => (S && S.coreProjectUnlocked) ? [2, 5] : [2, 6],
  resolveDailyChallenge: (dayNum, S, list) => {
    if (!S || S.coreProjectUnlocked) return null;
    if (dayNum === 5) {
      const d6 = list.find(c => c.id === 'g_d6' || c.day === 6);
      return d6 ? { ...d6, day: 5, hp: 490 } : null;
    }
    if (dayNum === 6) {
      const d5 = list.find(c => c.id === 'g_d5' || c.day === 5);
      return d5 ? { ...d5, day: 6, hp: 540 } : null;
    }
    return null;
  },

  openingGreeting: (playerName) =>
    `„{Sæll|Sæl|Sælt} ${playerName}. Höfum eitt alveg á hreinu strax: ég vil ekki vera hérna og ég nenni ekki neinu tilfinningakjaftæði. Eina ástæðan fyrir því að ég sit á þessum stól er að Geirþrúður, konan mín, bað mig um það — og ef hún biður mig um eitthvað þá geri ég það. Vinstri höndin er farin. Svo annaðhvort festum við hlutina við borðið eða við erum bæði að sóa tímanum.“`,
  crisisSavedLine: (playerName) =>
    `„…Jæja, allt í lagi, ${playerName}. Ég sest aftur. Einn séns enn — og það er eins gott fyrir þig að við hættum þessari vitleysu, því ég ætla ekki að koma heim til Geirþrúðar og segja henni að ég hafi gefist upp.“`,
  dropoutQuote: (playerName) =>
    `„Þetta er komið gott, ${playerName}. Ég ætla ekki að sitja hér og láta eins og einhver auli þegar ég get leyst þetta sjálfur í bílskúrnum. Segðu yfirmanninum þínum að ég fór.“`,

  epilogue: (S) => S.coreProjectDone
    ? 'Gunnar er kominn aftur á verkstæðið hjá Steini með sérsmíðaða þvingu og flokkunarbakka á vélabekknum — og þegar einn lærlingurinn spurði hvort það væri erfitt með einni hendi fékk hann svo skarpt augnaráð að hann lagaði bakkann sinn sjálfur. Heima stendur línuskútan beint á millimetra uppi í stofuhillunni hjá Geirþrúði, og Gunnar eldar handa henni þrisvar í viku án þess að einn einasti pottur skauti af bekknum.'
    : S.coreProjectUnlocked
    ? 'Gunnar er kominn aftur í hlutastarf á verkstæðinu, búinn að festa borðið eftir sínu höfði og hættir nú á réttum tíma á kvöldin þegar Geirþrúður kallar í kvöldmat. Línuskútan situr föst í þvingu úti í skúr — hann smíðar hana rólega fyrir hilluna hennar og neitar að flýta sér eins og auli.'
    : 'Gunnar er kominn af stað hjá Steini með aðlagaðan vinnubekk, eldar á stammottunni heima fyrir Geirþrúði og lokar bílskúrnum fyrir kvöldmat. Geirþrúður segir að hann nöldri jafnmikið og áður, en nú skauti hvorki pottar né skrúfur út um allt gólf.',

  endBossMemo: (S, res) => {
    if (res === 'graduated') {
      return S.coreProjectDone
        ? `📩 YFIRMAÐUR: „Tölurnar hjá Gunnari komu afburða vel út, ${S.playerName}. Hann sagði mér reyndar á ganginum að eyðublöðin okkar væru ‚tóm vitleysa‘ og ég skil ekkert hvað trébátur hafði með endurhæfingu að gera — en næsta tilvísun bíður þegar í innhólfinu.“`
        : `📩 YFIRMAÐUR: „Góðar útskriftartölur hjá Gunnari, ${S.playerName} — útskrifaður innan sjö daga, þótt hann hafi varla nennt að kveðja mig á ganginum. Næsti skjólstæðingur er kominn á listann.“`;
    }
    if (res === 'dropout') {
      return `📩 YFIRMAÐUR: „Gunnar færður af listanum án útskriftar (${S.day}. dagur). Biðlistinn bíður ekki, ${S.playerName} — næsta tilvísun er tilbúin.“`;
    }
    return `📩 YFIRMAÐUR: „Sjö dagar eru liðnir hjá Gunnari, ${S.playerName}. Kerfið leyfir ekki framlengingu — málið fer af listanum. Hvernig þetta fer kemur víst í ljós.“`;
  },

  // --------------------------------------------------------------------------
  // 1. FALIÐ KJARNAVERKEFNI (Andleg vídd í CMOP-E — Gullspjald!)
  // --------------------------------------------------------------------------
  coreProject: {
    cardId: 'gunnar_model',
    title: 'Trélíkan af gamalli línuskútu',
    maxSteps: 3,
    unlockIntro: 'Þú talaðir hreint út án vorkunnar og mættir vélvirkjastoltinu á hans forsendum. <strong>Trélíkan af gamalli línuskútu</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)!<br><br>Það reynir mikið á í upphafi og er þyngsta spilið í stokknum. Í hvert sinn sem þú <strong>spilar því</strong> tekur verkefnið eitt skref. Eftir <strong>3 skref</strong> er það orðið eitt sterkasta spilið þitt.',
    diag100UnlockIntro: '<em>„Heyrðu… þú ert ekki alveg eins {vitlaus|vitlaus|vitlaust} og ég óttaðist. Í fyrsta skipti síðan í slysinu kemur einhver fram við mig eins og mann en ekki eitthvert vorkunnartilfelli. Geirþrúður á skilið að fá þessa skútu beina og fína upp í hillu — og ég ætla að klára hana.“</em><br><br>Þú náðir <strong>100% réttu mati</strong> á MOHOST &amp; Áhugalista — <strong>Trélíkanið</strong> bætist í stokkinn sem <strong>gullspjald</strong> (✨ Andleg vídd í CMOP-E)! Spilaðu því <strong>3 sinnum</strong> og það verður eitt sterkasta spilið þitt.',
    steps: [
      {
        name: '★ Skútan: Festa kjöl', cost: 2, base: 26, load: 40, roleHint: 'work', shortStat: '★26 • 1/3',
        desc: 'Skref 1/3: Þungt fyrsta skref — festa kjöl í þvingu með einni hendi.',
        bubble: '„Kjölurinn situr pikkfastur. Svona á þetta að vera — ekki eitthvert bölvað skaut á borðinu.“'
      },
      {
        name: '★ Skútan: Spóna skrokk', cost: 2, base: 36, load: 36, roleHint: 'work', shortStat: '★36 • 2/3',
        desc: 'Skref 2/3: Móta byrðing í rólegum einhendum lotum — krefst góðs undirbúnings.',
        bubble: '„Skrokkurinn er sléttur og jafn. Þegar maður gerir hlutina rétt þarf ekkert kjaftæði.“'
      },
      {
        name: '★ Skútan: Reisa mastur', cost: 2, base: 46, load: 32, roleHint: 'work', shortStat: '★46 • 3/3!',
        desc: 'Skref 3/3: Stilla rétt og reisa mastrið á línuskútuna!',
        bubble: '„Mastrið stendur þráðbeint. Geirþrúður á eftir að brosa út að eyrum þegar hún sér þessa.“'
      },
      {
        name: '★ Skútan (Trompspil!)', cost: 1, base: 52, load: 8, draw: 1, comboBonus: 0.3, roleHint: 'work', shortStat: '★52 • TROMP!',
        desc: 'Kjarnaverkefni klárað! Létt og gefandi iðja sem er komin til að vera.',
        bubble: '„Ekki eitt skakkt naglagat. Geirþrúður segir alltaf að ég eigi að vera stoltur af þessu — og hún hefur víst rétt fyrir sér.“'
      }
    ],
    completeTitle: '⚓ KJARNAVERKEFNI LOKIÐ: TRÉLÍKAN AF LÍNUSKÚTU!',
    completeStory: 'Gunnar skoðar línuskútuna með þurru, ströngu augnaráði eins og maður sem leitar að galla — en finnur engan. Hann ræskir sig, setur hægri höndina á borðið og það lekur út smá hlýtt bros:<br><br><em>„Jæja. Þetta er bara helvíti vel smíðað. Geirþrúður er búin að taka frá besta staðinn í stofuhillunni fyrir hana — og guð hjálpi þeim sem snertir hana með skítugum puttum. Takk fyrir að tala við mig af viti.“</em><br><br><strong>🏆 Bónus:</strong> Skútan verður <strong>trompspil</strong> • +12% Traust • +10 Hvatning • +1,5 COPM Ánægja!'
  },

  // --------------------------------------------------------------------------
  // 2. COPM MARKMIÐ & STIGINN (5 persónuleg markmið)
  // --------------------------------------------------------------------------
  stigi: {
    stjorn: null,
    tilraunir: [2, 3, 3],
    sky: [[4], [3], [3, 5]],
    ekkiMarkmid: 'Markmiðið er ekki **„önnur hönd“**, heldur iðjan sem hann vill geta sinnt með einni hendi.',
    vill: {
      gu_bolts: 'Flokka bolta og smáhluti með festingu',
      gu_kitchen: 'Elda einfaldan kvöldmat fyrir Geirþrúði',
      gu_evening_pace: 'Hætta á réttum tíma í kvöldrútínu',
      gu_tidy_bench: 'Skipuleggja vinnuborðið fyrir eina hönd',
      gu_harbour_walk: 'Ganga rólega niður að höfninni einn'
    },
    kynning: 'Gunnar þolir hvorki flumbrugang né leti — stilltu þrepin af skynsemi.',
    taeki: [{ id: 'handrid', krefst: 'mot' }, { id: 'kaffi', krefst: 'felag' }],
    hlutir: { gu_harbour_walk: 'bekkur' },
    intro: {
      gu_bolts: '„Einn laus bolti á sléttu borði gerir mig klikkaðan. Með almennilegum festubakka er þetta ekkert mál.“',
      gu_kitchen: '„Ég vil geta eldað handa Geirþrúði án þess að potturinn skauti út um allt eldhús eins og auli á skautum.“',
      gu_evening_pace: '„Geirþrúður verður leið þegar ég hangi úti í skúr fram á kvöld og kem inn fúll. Ég þarf skýrt stopp.“',
      gu_tidy_bench: '„Drasl á vinnuborði er merki um bjána. Ég vil hafa verkfærin á réttum stað fyrir eina hönd.“',
      gu_harbour_walk: '„Stundum þarf maður bara að ganga niður að höfninni einn — langt í burtu frá fólki sem starir.“'
    },
    ped: { har: '#4a3525', harL: '#6b4e38', hud: '#eab996', hudS: '#c99370', bolur: '#2c4c63', bolurS: '#1d3547', bux: '#2b3442' },
    t: {
      fer: '„Jæja, klárum þetta.“',
      threk: '„Of bratt! Hver hannaði þennan stiga?!“',
      hatt: '„Þetta er tómt rugl — allt of hátt.“',
      leid: '„Hvað er þetta, leikskóli? Hærra!“',
      vann: '„Svona á að gera þetta. Ekkert væl.“',
      hluti: '„Þetta heldur. Ekki hreyfa við því.“'
    }
  },
  copmPool: [
    {
      id: 'gu_bolts', firstGoal: true, area: 'Framleiðni', art: 'tools', domain: 'proc', tag: '🔧 Einhend flokkun', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Flokka bolta og smáhluti með festingu',
      clientIntro: '„Veistu hvað fær mig til að vilja sparka í vinnuborðið? Að elta einn helvítis bolta í fjórar mínútur með einni hendi. Með almennilegum bakka og festingu er þetta ekkert mál.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – flokka einn smáhlutabakka í einu á stammottu',
          sub: 'Örugg byrjun — kemst hraðar upp í Stig III.'
        },
        balanced: {
          name: 'Passlegt skref – flokka og raða vélahlutum í merkta festubakka',
          sub: 'Jafnvægi í áskorun — meira XP á hverju þrepi.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – setja upp heilt einhent flokkunarborð',
          sub: 'Krefjandi markmið — mest XP en krefst fleiri skrefa.'
        }
      },
      reactAccept: {
        gentle: '„Einn bakki í einu. Enginn bolti sleppur á gólfið. Fínt.“',
        balanced: '„Rétt festing og skýr röð. Þannig vinna menn sem kunna til verka.“',
        ambitious: '„Loksins einhver sem hugsar stórt. Setjum upp alvöru borð og klárum þetta.“'
      },
      stages: [
        { name: 'Festubakki', base: 18, load: 12, solo: true, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Fyrstu skrefin í einhendri flokkun með vinnufestingu.', roleHint: 'prep' },
        { name: 'Festubakki +', base: 24, load: 8, solo: true, draw: 1, shortStat: '★24 • Stig II', desc: 'COPM-markmið (Stig II): Öruggari einhend flokkun í skýrri röð.', roleHint: 'prep' },
        { name: 'Verkstæðisregla', base: 32, load: 4, solo: true, draw: 1, shortStat: '★32 • Stig III', desc: 'COPM-markmið (Stig III): Full tök á einhendri flokkun á verkstæði.', roleHint: 'prep' }
      ]
    },
    {
      id: 'gu_kitchen', area: 'Sjálfsumönnun', art: 'cook', domain: 'mot', tag: '🍳 Einhend matargerð', fit: 'great', importance: 9, initP: 2, initS: 2,
      title: 'Elda einfaldan mat með einni hendi',
      clientIntro: '„Geirþrúður vinnur allan daginn og á ekki að þurfa að koma heim og sjá manninn sinn glíma við pott sem skautar um allan bekkinn. Stammotta og rétt uppsetning — og hún fær almennilegan mat.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – undirbúa einfaldan rétt á stammottu og festibretti',
          sub: 'Örugg byrjun — kemst hraðar upp í Stig III.'
        },
        balanced: {
          name: 'Passlegt skref – elda heitan kvöldmat einhent með stöðugum áhöldum',
          sub: 'Jafnvægi í áskorun — meira XP á hverju þrepi.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – sjá um kvöldmatinn fyrir þau bæði þrisvar í viku',
          sub: 'Krefjandi markmið — mest XP en krefst fleiri skrefa.'
        }
      },
      reactAccept: {
        gentle: '„Einfaldur réttur á stammottu. Engin geimvísindi — bara að potturinn haldist kyrr.“',
        balanced: '„Stammotta, festing og heitur matur handa Geirþrúði. Það er plan sem ég stend við.“',
        ambitious: '„Þrisvar í viku — og Geirþrúður þarf ekki að lyfta fingri í eldhúsinu. Gerum það.“'
      },
      stages: [
        { name: 'Stamm & pottur', base: 18, load: 12, solo: true, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Einhend matargerð með stöðugri undirstöðu.', roleHint: 'work' },
        { name: 'Stamm & pottur +', base: 24, load: 8, solo: true, draw: 1, shortStat: '★24 • Stig II', desc: 'COPM-markmið (Stig II): Öruggari einhend eldamennska í rólegum takti.', roleHint: 'work' },
        { name: 'Sjálfbjarga í eldhúsi', base: 32, load: 4, solo: true, draw: 1, shortStat: '★32 • Stig III', desc: 'COPM-markmið (Stig III): Sjálfstæð eldamennska án flumbrugangs.', roleHint: 'work' }
      ]
    },
    {
      id: 'gu_evening_pace', area: 'Sjálfsumönnun', art: 'pacing', domain: 'pat', tag: '⚓ Kvöldtaktur', fit: 'great', importance: 8, initP: 3, initS: 2,
      title: 'Hætta á réttum tíma í kvöldrútínu',
      clientIntro: '„Þegar hlutirnir taka lengri tíma en áður verð ég þrjóskur eins og naut og hangi í skúrnum langt fram á kvöld. Geirþrúður á skilið að ég komi inn í mannsæmandi skapi — ég þarf skýrt kvöldstopp.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – leggja verkfæri frá sér hálftíma fyrr á kvöldin',
          sub: 'Örugg byrjun — kemst hraðar upp í Stig III.'
        },
        balanced: {
          name: 'Passlegt skref – skýr kvöldtaktur og föst vinnulok fyrir kvöldmat',
          sub: 'Jafnvægi í áskorun — meira XP á hverju þrepi.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – föst kvöldrútína sem heldur orkujafnvægi alla vikuna',
          sub: 'Krefjandi markmið — mest XP en krefst fleiri skrefa.'
        }
      },
      reactAccept: {
        gentle: '„Hálftíma fyrr inn til konunnar. Það þarf enga doktorsgráðu til að sjá að það er skynsamlegt.“',
        balanced: '„Fastur kvöldtaktur. Slekk ljósið í skúrnum og sest í sófann hjá Geirþrúði. Fínt.“',
        ambitious: '„Föst regla á hverju kvöldi. Ef það gerir hana glaða þá stend ég við það.“'
      },
      stages: [
        { name: 'Kvöldstopp', base: 15, load: -10, solo: true, shortStat: '★15 • Stig I', desc: 'COPM-markmið (Stig I): Róandi kvöldrútína sem slær á spennu.', roleHint: 'calm' },
        { name: 'Kvöldstopp +', base: 20, load: -16, solo: true, draw: 1, shortStat: '★20 • Stig II', desc: 'COPM-markmið (Stig II): Fastari kvöldtaktur sem sparar orku.', roleHint: 'calm' },
        { name: 'Jafnvægi á kvöldin', base: 26, load: -22, solo: true, draw: 1, shortStat: '★26 • Stig III', desc: 'COPM-markmið (Stig III): Sjálfvirk endurnæring í lok dags.', roleHint: 'calm' }
      ]
    },
    {
      id: 'gu_tidy_bench', area: 'Framleiðni', art: 'tidy', domain: 'env', tag: '🛠️ Vinnuborð', fit: 'ok', importance: 8, initP: 3, initS: 3,
      title: 'Skipuleggja vinnuborð fyrir eina hönd',
      clientIntro: '„Þegar verkfærin liggja eins og eftir fellibyl á borðinu þá getur enginn unnið — allra síst með eina hönd. Eitt skipulagt borð slær út tíu hvatningarræður.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – ryðja einu horni borðsins og festa þvinguna',
          sub: 'Örugg byrjun — kemst hraðar upp í Stig III.'
        },
        balanced: {
          name: 'Passlegt skref – raða helstu verkfærum hægra megin við borðið',
          sub: 'Jafnvægi í áskorun — meira XP á hverju þrepi.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – fullaðlagað einhent vinnuborð með föstum sætum',
          sub: 'Krefjandi markmið — mest XP en krefst fleiri skrefa.'
        }
      },
      reactAccept: {
        gentle: '„Eitt horn og þvingan föst. Byrjum þar.“',
        balanced: '„Allt hægra megin á sínum stað. Engin leit, ekkert bölv.“',
        ambitious: '„Gerum þetta borð svo gott að jafnvel Steinn þegi þegar hann sér það.“'
      },
      stages: [
        { name: 'Hreint borð', base: 18, load: 12, shortStat: '★18 • Stig I', desc: 'COPM-markmið (Stig I): Ryður borðið og kemur festingum fyrir.', roleHint: 'prep' },
        { name: 'Hreint borð +', base: 24, load: 8, draw: 1, shortStat: '★24 • Stig II', desc: 'COPM-markmið (Stig II): Betra flæði og verkfæri innan seilingar.', roleHint: 'prep' },
        { name: 'Fullkomið borð', base: 32, load: 4, draw: 1, shortStat: '★32 • Stig III', desc: 'COPM-markmið (Stig III): Einhent vinnuborð þar sem allt er á sínum stað.', roleHint: 'prep' }
      ]
    },
    {
      id: 'gu_harbour_walk', area: 'Tómstundir', art: 'walk', domain: 'mot', tag: '⚓ Bryggjuganga', fit: 'ok', importance: 7, initP: 3, initS: 3,
      title: 'Róleg ganga við höfnina einn',
      clientIntro: '„Veistu hvað er betra en að sitja í biðstofu með fólki sem starir á vinstri ermina mína? Að ganga niður á bryggju einn, finna sjávarlyktina og fá frið.“',
      tiers: {
        gentle: {
          name: 'Varlegt skref – 10 mínútna ganga út á bryggju og til baka',
          sub: 'Örugg byrjun — kemst hraðar upp í Stig III.'
        },
        balanced: {
          name: 'Passlegt skref – 20 mínútna bryggjuganga einn þrisvar í viku',
          sub: 'Jafnvægi í áskorun — meira XP á hverju þrepi.'
        },
        ambitious: {
          name: 'Metnaðarfullt stökk – dagleg höfnarganga sem föst endurnæring',
          sub: 'Krefjandi markmið — mest XP en krefst fleiri skrefa.'
        }
      },
      reactAccept: {
        gentle: '„Tíu mínútur út á bryggju og enginn talar við mig. Hljómar eins og paradís.“',
        balanced: '„Þrisvar í viku við sjóinn. Það kemur hausnum í lag á núlleinni.“',
        ambitious: '„Á hverjum degi. Svo kem ég heim í betra skapi fyrir Geirþrúði.“'
      },
      stages: [
        { name: 'Bryggjuganga', base: 15, load: -10, solo: true, shortStat: '★15 • Stig I', desc: 'COPM-markmið (Stig I): Róleg útivera við höfnina í einrúmi.', roleHint: 'calm' },
        { name: 'Bryggjuganga +', base: 20, load: -16, solo: true, draw: 1, shortStat: '★20 • Stig II', desc: 'COPM-markmið (Stig II): Regluleg bryggjuganga sem hreinsar hugann.', roleHint: 'calm' },
        { name: 'Sjávarloft', base: 26, load: -22, solo: true, draw: 1, shortStat: '★26 • Stig III', desc: 'COPM-markmið (Stig III): Föst, nærandi útivera við sjóinn.', roleHint: 'calm' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 3. KLÍNÍSKUR PRÓFÍLL (6 svið MOHOST [FAIR: 2×R, 2×I, 2×A, 0×F] + MOHO)
  // --------------------------------------------------------------------------
  mohostInit: { vol: 35, pat: 34, comm: 50, proc: 48, mot: 24, env: 30 },
  trueMohost: { vol: 'I', pat: 'I', comm: 'A', proc: 'A', mot: 'R', env: 'R' },
  trueInterests: ['manual', 'adl'],
  trueSocialPref: 'solo',

  mohoProfile: {
    initCausation: 'low',
    lowCausationQuote: '„Það er ekkert að viljanum — ég verð bara brjálaður þegar einfalt handtak tekur fjórum sinnum lengri tíma en áður.“',
    value: {
      code: 'GILDI: SJÁLFSTÆÐI',
      short: 'Sjálfstæði & verklegt stolt',
      full: 'Að bjarga sér sjálfur, standa við sitt og geta séð vel um heimilið og Geirþrúði.',
      rule: 'Gildisspil: +5 & +1% Traust',
      matchGroups: ['copm', 'core'],
      matchInterests: ['adl']
    },
    role: {
      code: 'HLUTVERK: VÉLVIRKI',
      short: 'Sjómaður, vélvirki & eiginmaður',
      full: 'Innra hlutverk sem hrjúfur, útsjónarsamur vélvirki og eiginmaður sem gerir allt fyrir konuna sína.',
      rule: 'Hlutverksspil: +5',
      matchDomains: ['proc'],
      matchInterests: ['manual']
    },
    envPhysical: 'Óaðlagað heimili og vinnuborð án festinga eða stammottu; allir hlutir renna til þegar unnið er með einni hendi.',
    envSocial: 'Hleður best í ró og einveru; Geirþrúður er allt fyrir hann, en hann þolir hvorki vorkunn, hópavæl né aulagang.'
  },

  starterCurses: ['curse_clutter', 'curse_doubt'],

  // --------------------------------------------------------------------------
  // 4. BJARGRÁÐ (6 stk., eitt af hverju effect) & 5 MORGUNPÓSTAR (D2–D6)
  // --------------------------------------------------------------------------
  copingTools: [
    {
      id: 'tool_clamp', icon: '🗜️', art: 'tools', name: 'Vinnuþvinga & stammotta', cmopLens: 'env', starter: true,
      effect: 'zeroLoad', loadDelta: 0, activeDays: [1, 2, 3, 4],
      desc: '🏠 Umhverfi • Festir hlutinn við borðið. Gildir um lotuna sem þú ert að leggja í núna: hún getur ekki orðið Of þung. Vanti stuðning telst hún Næstum og þreytan kemur ekki.',
      quote: '„Pikkfast í þvingunni. Nú þarf enginn að elta neitt um gólfið eins og auli.“'
    },
    {
      id: 'tool_quiet_room', icon: '⚓', art: 'quiet_corner', name: 'Rólegt horn utan áreitis', cmopLens: 'env',
      effect: 'muteRule', loadDelta: -15, activeDays: [2, 5, 7],
      desc: '🏠 Umhverfi • Stígur út úr hávaða og pressu í nokkrar mínútur: Regla dagsins gildir ekki meira í dag.',
      quote: '„Fimm mínútur í friði frá bullinu hérna inni — og allt kemst aftur í lag.“'
    },
    {
      id: 'tool_sequence', icon: '⏱️', art: 'pacing', name: 'Einhend röð & hvíld', cmopLens: 'occ',
      effect: 'doubleDmg', loadDelta: -8, activeDays: [3, 5, 7],
      desc: '🛠️ Iðja • Skiptir verki í rólegar einhendar lotur. Gildir um lotuna sem þú ert að leggja í núna: hún hefur fjórðungi meiri áhrif á áskorunina.',
      quote: '„Fyrst festa, svo mæla, svo vinna. Enginn flumbrugangur — bara alvöru vinnubrögð.“'
    },
    {
      id: 'tool_breath_reset', icon: '🫁', art: 'breath', name: 'Slaka á kæluventil', cmopLens: 'person',
      effect: 'cool', loadDelta: -25, activeDays: [4, 6],
      desc: '🧠 Manneskja • Róleg öndun þegar flumbrugangurinn rýkur upp: Tekur burt eitt þreytumerki. Sé ekkert komið ver það gegn því næsta.',
      quote: '„Opna kæluventilinn áður en ég missi skapið og skemmi eitthvað. Skynsamlegt.“'
    },
    {
      id: 'tool_sea_air', icon: '🚶', art: 'walk', name: 'Ferskt loft við höfnina', cmopLens: 'person',
      effect: 'redraw', loadDelta: -20, activeDays: [5, 6],
      desc: '🧠 Manneskja • Stutt ganga í fersku sjávarlofti til að rjúfa hugsanahringinn: Ný spil á hendi.',
      quote: '„Út í ferskt loft og burt frá fólki í fimm mínútur. Hausinn hreinsast strax.“'
    },
    {
      id: 'tool_bench_plan', icon: '📐', art: 'blueprint', name: 'Verkstæðisblað & forgangsröð', cmopLens: 'occ',
      effect: 'extraPlay', loadDelta: 0, activeDays: [6, 7],
      desc: '🛠️ Iðja • Rissa niður þrjú skref áður en lokasprettur hefst: Stutt aukalota í lok dags. Hún tekur fjórðung af venjulegu lífi en gefur fullt XP.',
      quote: '„Þrjár línur á blað, ekkert kjaftæði. Þá á ég alltaf eftir í eina hreina lokahönd.“'
    }
  ],

  toolUnlockTalks: [
    {
      toolId: 'tool_quiet_room',
      forDays: [2],
      forChallengeId: 'g_d2',
      topic: 'Hávaði, þrengsli & ytri pressa í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn. Það er eins og helmingurinn af bænum sé troðinn inn í sama herbergið í dag. Allir mala í einu og rekast utan í borðið mitt — ég er einni mínútu frá því að reka alla út.“',
          opts: [
            { kind: 'wrong', label: '„Segðu bara öllum að þeir séu óþolandi og vertu ekkert að tala við nokkurn mann í dag.“', resp: '„Ég þarf ekki þig til að kenna mér að vera dónalegur — ég vil vinna mitt verk, ekki stofna til slagsmála. Gleymdu þessu.“' },
            { kind: 'closed', label: '„Það er mjög skiljanlegt að þú verðir þreyttur þegar allir eru í kringum þig — þú klárar þetta ágætlega.“', resp: '„Já já, flott ræða. Ég sé bara til.“' },
            { kind: 'open', label: '„Hvað er það við umhverfið þegar pressan og áreitið aukast sem gerir þér erfiðast að halda ró?“', resp: '„Þegar fólk treðst ofan í mig missi ég plássið við borðið. Með eina hönd þarf ég olnbogarými — annars fer allt í flumbrugang og ég verð fúll.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég gæti bara fært mig í rólegt horn í fimm mínútur þegar þetta kjaftæði keyrir upp þá myndi ég ekki sprengja taugarnar.“',
          opts: [
            { kind: 'wrong', label: '„Þú þarft bara að standa beint í miðjum hópnum og sýna að þú ræður við þetta.“', resp: '„Standa í miðri þvögu bara til að sanna eitthvað? Þvílík vitleysa. Þú ert ekkert að hlusta.“' },
            { kind: 'closed', label: '„Já, rólegt umhverfi hjálpar alltaf þegar maður er undir álagi.“', resp: '„Nú er það? Segðu mér meira sem ég veit nú þegar.“' },
            { kind: 'open', label: '„Hvaða merki finnurðu fyrst þegar þú ert að missa þetta rými og ró, og hvernig getum við gert hléið eðlilegt?“', resp: '„Ég byrja að grípa of hart í verkfærin og bölva í hljóði. Ef ég tek bara stutt stopp í rólegu horni áður en ég spring þá lagast það strax.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Mér finnst bara asnalegt að labba út úr herberginu eins og einhver vælukjói — en ef það er hluti af vinnulaginu þá er það annað mál.“',
          opts: [
            { kind: 'wrong', label: '„Ég skal láta yfirmanninn banna öllum að nálgast þig í dag.“', resp: '„Svo allir glápi á mig eins og einhvern skrítinn furðufugl? Nei takk.“' },
            { kind: 'closed', label: '„Það er mjög gott að þú þekkir viðvörunarmerkin þín svona vel.“', resp: '„Já… takk fyrir stimpilinn. Ég redda mér.“' },
            { kind: 'open', label: '„Hvernig getum við sett upp rólegt horn sem fastan hluta af vinnutaktinum þegar áreitið verður of mikið?“', resp: '„Við ákveðum það bara fyrirfram. Þegar hávaðinn verður of mikill stíg ég til hliðar í fimm mínútur — ekkert drama, bara vinnuregla.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Já. Fimm mínútur í friði og enginn gerir mál úr því. Það er vit í þessu.“',
          opts: [
            { kind: 'wrong', label: '„Settu frekar útvarp í botn til að yfirgnæfa alla í kringum þig.“', resp: '„Meiri hávaði til að laga hávaða? Ertu alveg frá þér?“' },
            { kind: 'closed', label: '„Reyndu bara að anda rólega næst þegar þú finnur fyrir pressu.“', resp: '„Já já, ég skal anda. Takk.“' },
            { kind: 'open', label: '„Gerum rólegt horn utan áreitis að föstu bjargráði í dag — stutt stopp í kyrrð þegar áreitið rýkur upp?“', resp: '„Rólegt horn þegar bullið keyrir upp. Samþykkt. Ég nota það í dag.“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_sequence',
      forDays: [3],
      forChallengeId: 'g_d3',
      topic: 'Einhend framkvæmd & flumbrugangur í dag',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn. Í dag bíður verkefni sem tekur á þolinmæðina. Um leið og einhenda handtakið tefst finn ég að ég fer að keyra á tvöföldum snúningi á einum strokki — eins og hálfviti.“',
          opts: [
            { kind: 'wrong', label: '„Drífðu þig bara í gegnum þetta og reyndu að klára á tvöföldum hraða.“', resp: '„Keyra á tvöföldum hraða með eina hönd? Þannig missa menn hina höndina líka. Gleymdu þessu.“' },
            { kind: 'closed', label: '„Einhend vinna tekur oft lengri tíma — þú kemst alveg í gegnum þetta.“', resp: '„Já, takk fyrir fréttirnar. Við sjáum til.“' },
            { kind: 'open', label: '„Hvað gerist venjulega á augnablikinu þegar einhenda aðgerðin gengur hægar en þú vilt?“', resp: '„Ég verð fúll út í sjálfan mig, fer að rembast með hægri hendinni og reyni að gera þrjú skref í einu — og þá fer allt til fjandans.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Þegar ég vinn eins og vélvirki — fyrst festa, svo mæla, svo vinna — þá gengur það fínt. Það er þegar ég gleymi því og flýti mér sem ég geri mig að aula.“',
          opts: [
            { kind: 'wrong', label: '„Þá ættirðu bara að hætta að skipta í skref og vinna bara á tilfinningunni.“', resp: '„Vinna á tilfinningunni? Ég er að skrúfa saman vélar, ekki mála vatnsliti. Nei takk.“' },
            { kind: 'closed', label: '„Já, það er mjög góð tilfinning þegar hlutirnir ganga upp.“', resp: '„Alveg rétt. Ég skal reyna að muna það.“' },
            { kind: 'open', label: '„Hvernig getum við gert þessa skýru röð og stuttu hvíld að föstu vinnulagi í dag?“', resp: '„Klára eitt skref í röð, leggja frá sér tólið í mínútu og fara svo í næsta. Þannig held ég nákvæmninni og skapinu.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ég gleymi bara hvíldinni á milli af því ég vil bara drífa af og koma heim til Geirþrúðar.“',
          opts: [
            { kind: 'wrong', label: '„Ég skal bara skrifa nákvæma skipun fyrir hvert einasta handtak og stjórna því.“', resp: '„Ég er 41 árs vélvirki, ekki lærlingur á fyrsta degi. Ekki stjórna mér.“' },
            { kind: 'closed', label: '„Það er gott að þú áttar þig á því — gangi þér vel í dag.“', resp: '„Jæja, takk fyrir það.“' },
            { kind: 'open', label: '„Hvernig líður þér með að nota fasta einhenda röð og stutta hvíld sem markvissa aðferð til að skila meiri krafti án ofálags?“', resp: '„Það er ekki leti að taka mínútu á milli ef verkið verður betra fyrir vikið — og ég kem þá ekki heim öskureiður.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Já. Skýr röð og stutt hvíld er bara gott vélvirkjalag. Við gerum það svona.“',
          opts: [
            { kind: 'wrong', label: '„Sleppum hvíldinni og bætum bara við fleiri verkefnum í einu.“', resp: '„Þú heyrðir ekki orð af því sem ég sagði. Nei takk.“' },
            { kind: 'closed', label: '„Frábært að þú sérð gildið í því — prófaðu það í dag.“', resp: '„Já, ég geri það.“' },
            { kind: 'open', label: '„Setjum Einhenda röð & hvíld inn sem bjargráð í dag — róleg röð sem eykur áhrif lotunnar?“', resp: '„Einhend röð og hvíld. Skýrt og lógískt. Ég nota það í dag.“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_breath_reset',
      forDays: [4],
      forChallengeId: 'g_d4',
      topic: 'Gremja & þrýstingur þegar hlutir dragast á langinn',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„Góðan daginn. Í dag er einn af þeim dögum þar sem einfalt verk dregst á langinn og þrýstingurinn í hausnum á mér hækkar eins og á gömlum gufukatli sem á eftir að springa.“',
          opts: [
            { kind: 'wrong', label: '„Þú þarft bara að harka þetta af þér og keyra hraðar í gegnum pirringinn.“', resp: '„Keyra harðar þegar ketillinn er rauðglóandi? Þvílíkur aulaskapur. Gleymdu þessu.“' },
            { kind: 'closed', label: '„Það er leiðinlegt að þetta gangi hægt — vonandi skánar það í dag.“', resp: '„Von lagar ekki gufuketil. En takk samt.“' },
            { kind: 'open', label: '„Hvað finnurðu fyrst þegar þrýstingurinn og gremjan byrja að hlaðast upp við borðið?“', resp: '„Ég bít saman tönnunum, hætti að anda og reyni að þvinga skrúfuna á sinn stað með offorsi. Þá veit ég að ég er sekundu frá því að skemma hlutinn.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ef ég sleppi verkfærinu í smá stund og hleypi þrýstingnum út þá kemur skynsemin aftur.“',
          opts: [
            { kind: 'wrong', label: '„Leggstu bara niður allan daginn og snertu ekki verkfæri.“', resp: '„Leggjast niður? Ég er ekki dauður ennþá.“' },
            { kind: 'closed', label: '„Já, það er gott að stoppa stundum þegar hlutirnir dragast á langinn.“', resp: '„Já já. Við sjáum hvernig gengur.“' },
            { kind: 'open', label: '„Hvað hjálpar þér fljótast að hleypa þessum þrýstingi út áður en hann fer út í flumbrugang?“', resp: '„Leggja skiptilykilinn niður, anda djúpt þrisvar og láta þrýstinginn falla — nákvæmlega eins og að opna kæluventil á vél. Engin jóga-vitleysa, bara eðlisfræði.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Vandamálið er bara að ég er svo þrjóskur að ég bíð oft þar til mælirinn er löngu kominn í rautt.“',
          opts: [
            { kind: 'wrong', label: '„Bíddu bara þangað til vinnudeginum er alveg lokið áður en þú slakar á.“', resp: '„Þá er búið að sprengja vélina klukkan ellefu. Nei takk.“' },
            { kind: 'closed', label: '„Gott að þú þekkir þetta merki — mundu eftir því næst.“', resp: '„Ég reyni. Takk.“' },
            { kind: 'open', label: '„Hvernig getum við gert þennan kæluventil að föstu, snöggu stoppi um leið og þú finnur þrýstinginn?“', resp: '„Um leið og ég finn að ég er byrjaður að bölva í huganum — opna kæluventilinn strax. Eina mínútu og svo aftur að verki.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Jæja. Að opna kæluventilinn á réttum tíma er bara venjulegt vélaviðhald.“',
          opts: [
            { kind: 'wrong', label: '„Farðu bara að rífast við verkfærin — það léttir víst stundum.“', resp: '„Geirþrúður bannaði mér að öskra á skiptilykla fyrir löngu síðan.“' },
            { kind: 'closed', label: '„Það er góð niðurstaða — gangi þér vel í dag.“', resp: '„Takk fyrir.“' },
            { kind: 'open', label: '„Setjum Slaka á kæluventil inn sem bjargráð í dag — róleg öndun sem slær á þreytuna áður en dagurinn fer yfir strikið?“', resp: '„Slaka á kæluventil. Hreint og beint. Ég nota það í dag.“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_sea_air',
      forDays: [5],
      forChallengeId: 'g_d5',
      topic: 'Efasemdir frá verkstæðinu & þörf fyrir ferskt loft',
      steps: [
        {
          mood: 'anxious',
          clientLine: '„{Sæll|Sæl|Sælt} í morgun. Símtalið við Stein situr enn í mér. Svaf illa og núna þegar hlutirnir ganga hægt fer hausinn í einhverja þétta sjóþoku og ég er bara pirraður út í allt.“',
          opts: [
            { kind: 'wrong', label: '„Þú mátt ekki efast — bara hugsa jákvætt og halda áfram án þess að stoppa.“', resp: '„‚Hugsa jákvætt‘? Komdu ekki með svona póstkortakjaftæði hingað inn. Gleymdu þessu.“' },
            { kind: 'closed', label: '„Það er eðlilegt að efast þegar pressa kemur frá vinnunni — þetta gengur yfir.“', resp: '„Já… vonandi. Sjáum til.“' },
            { kind: 'open', label: '„Hvað gerist í hugsunum þínum þegar þreytan og efasemdirnar koma upp í miðjum verkefnum?“', resp: '„Ég festist í sama nöldrinu í hausnum — að ég sé orðinn of hægur og Steinn hafi kannski rétt fyrir sér. Þá þarf ég að komast út úr húsinu.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Það eina sem rýfur svona þoku hjá mér er að labba út í kalt sjávarloft einn í fimm mínútur. Enginn spyr hvernig mér líði.“',
          opts: [
            { kind: 'wrong', label: '„Farðu frekar inn í háværan sal fullan af fólki svo þú hugsir ekki.“', resp: '„Inn í fullan sal af blaðrandi fólki þegar ég er þreyttur? Þá kem ég ekki út í góðu skapi.“' },
            { kind: 'closed', label: '„Ferskt loft er alltaf gott fyrir líkama og sál.“', resp: '„Já, takk fyrir viskuna.“' },
            { kind: 'open', label: '„Hvernig getum við notað stutta göngu í fersku lofti til að endurnýja fókus og sjá fleiri kosti þegar þreytan sækir að?“', resp: '„Ef ég fer bara fimm mínútur út fyrir dyr þegar hausinn festist þá kem ég inn aftur með nýja sýn og sé strax hvað er skynsamlegt að gera næst.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Þá stjórna ég deginum sjálfur í stað þess að láta þreytuna og efasemdirnar hans Steins stjórna mér.“',
          opts: [
            { kind: 'wrong', label: '„Ég skal bara taka allar ákvarðanir fyrir þig í dag svo þú sleppir við að velja.“', resp: '„Það er bara ein manneskja sem má taka ákvarðanir fyrir mig, og hún heitir Geirþrúður — ekki þú.“' },
            { kind: 'closed', label: '„Mjög góður punktur — þú þekkir þig best.“', resp: '„Jæja, gott að við erum sammála.“' },
            { kind: 'open', label: '„Hvernig líst þér á að nota Ferskt loft við höfnina sem bjargráð til að hreinsa hugann og fá nýja kosti?“', resp: '„Út í kalt loft, hreinsa ruglið úr hausnum og halda áfram. Það er alvöru lausn.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Einfalt og kostar ekki krónu. Það passar mér.“',
          opts: [
            { kind: 'wrong', label: '„Drekktu frekar fullt af sykruðum orkudrykkjum til að þvinga fram orku.“', resp: '„Sykurvatn? Ég drekk svart kaffi, ekki einhverja unglingablandu.“' },
            { kind: 'closed', label: '„Frábært — gangi þér vel með það í dag.“', resp: '„Takk fyrir.“' },
            { kind: 'open', label: '„Gerum Ferskt loft við höfnina að bjargráði í dag — stutt endurræsing sem gefur þér nýja sýn?“', resp: '„Ferskt loft og skýrari haus. Gerum það.“' }
          ]
        }
      ]
    },
    {
      toolId: 'tool_bench_plan',
      forDays: [6],
      forChallengeId: 'g_d6',
      topic: 'Lítil hvíld & þörf fyrir skýra forgangsröð á blaði',
      steps: [
        {
          mood: 'tired',
          clientLine: '„{Sæll|Sæl|Sælt} í morgun. Svaf lítið í nótt og þegar ég er svona þreyttur verður allt að einni stórri hrúgu. Hausinn á mér er ekki að geyma neitt í dag.“',
          opts: [
            { kind: 'wrong', label: '„Þá skaltu bara skera niður öll verkefnin í dag og sitja auðum höndum.“', resp: '„Sitja og horfa á vegginn þegar bara tveir dagar eru eftir? Nei takk.“' },
            { kind: 'closed', label: '„Það er skiljanlegt eftir lélegan svefn — taktu þessu bara rólega í dag.“', resp: '„Já já, ég skal reyna.“' },
            { kind: 'open', label: '„Hvað gerist í hausnum þegar þú stendur við borðið þreyttur og allt virðist vera í einni hrúgu?“', resp: '„Ég reyni að muna öll skrefin í einu eins og einhver þrjóskur bjáni — og svo tæmist ég áður en ég næ að klára.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Á sjónum krotaði ég alltaf bilanaleitina á blað í vélarrúminu. Ef eitthvað er á blaði þá þarf hausinn ekki að burðast með það.“',
          opts: [
            { kind: 'wrong', label: '„Þú þarft engin blöð lengur, þú átt bara að muna þetta.“', resp: '„Ertu ekki að hlusta? Ég var bókstaflega að segja þér að hausinn geymir þetta ekki í dag.“' },
            { kind: 'closed', label: '„Það er góð venja úr vélarrúminu.“', resp: '„Já, hún hefur bjargað mörgum túrnum.“' },
            { kind: 'open', label: '„Hvernig myndi það breyta deginum ef við færðum þetta sama vélarrúmsblað yfir á verkefnin hér?“', resp: '„Ef ég rissa niður þrjú skref þá spara ég hausinn — og á þá alveg til í eina hreina lokahönd áður en dagurinn er búinn.“' }
          ]
        },
        {
          mood: 'thinking',
          clientLine: '„Ég nenni samt ekki að skrifa einhverjar skáldsögur — ég er ekki ritari.“',
          opts: [
            { kind: 'wrong', label: '„Skrifaðu þá tveggja blaðsíðna skýrslu um hvert verkefni svo allt sé fullkomið.“', resp: '„Tvær blaðsíður? Þá geturðu alveg eins étið blýantinn. Gleymdu þessu.“' },
            { kind: 'closed', label: '„Þetta tekur bara eina mínútu — það borgar sig alveg.“', resp: '„Sjáum til.“' },
            { kind: 'open', label: '„Hversu stutt og einfalt þyrfti blaðið að vera til að þú myndir í alvöru nota það í lok dags?“', resp: '„Þrjár stuttar línur með blýanti. Hvað er fest, hvað er næst, og eitt lokaatriði. Búið.“' }
          ]
        },
        {
          mood: 'interested',
          clientLine: '„Þrjár línur á vinnublað. Þannig virkaði vélarrúmið og þannig virkar þetta hér.“',
          opts: [
            { kind: 'wrong', label: '„Láttu Geirþrúði frekar skrifa blaðið fyrir þig á kvöldin.“', resp: '„Geirþrúður sér um nóg eins og er — ég ætla ekki að velta mínu vinnuborði yfir á hana.“' },
            { kind: 'closed', label: '„Flott, notaðu þrjár línur í dag.“', resp: '„Já, ég geri það.“' },
            { kind: 'open', label: '„Setjum Verkstæðisblað & forgangsröð inn sem bjargráð í dag — svo þú getir tekið eina hreina aukalotu í lok dags?“', resp: '„Verkstæðisblað og ein hrein lokahönd. Þarna ert þú að nota hausinn. Ég tek það.“' }
          ]
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 5. MÁLSVÖRN (CMOP-E Advocacy — 2 tækifæri; skjólstæðingur talar sjálfur)
  // --------------------------------------------------------------------------
  advocacyOpts: [
    {
      id: 'adv_steinn', unlockDay: 2, targetDay: 5, targetChallengeId: 'g_d5', icon: '⚓',
      title: 'Málsvörn: símtalið við Stein verkstjóra',
      sub: 'Farið yfir símtalið við Stein svo Gunnar geti sjálfur kynnt einhendu uppsetninguna á sínum forsendum. Mýkir Endurskipulagningu hjá Steini.',
      consentAsk: '„Gunnar, viltu fara yfir símtalið við Stein með mér, svo þú getir sýnt honum lausnina á þínum forsendum næst?“',
      acceptResp: '„…Já, gerum það. Ég hljómaði eins og einhver afsökunarskjóða í símanum og það gerist ekki aftur.“',
      rejectResp: '„Ekki í kvöld — við skulum fyrst sjá hvort ég treysti þér almennilega.“',
      minTrust: 48, trustGain: 6, mohoBoost: { comm: 3, env: 3 }
    },
    {
      id: 'adv_boss', unlockDay: 3, targetDay: 7, targetChallengeId: 'g_d7', icon: '🏥',
      title: 'Málsvörn gagnvart Færibandinu (Stofnun)',
      sub: 'Ver vandaða, sjálfstæða endurhæfingu gagnvart yfirmanni Færibandsins — mildar Lokaprófið á Degi 7.',
      consentAsk: '„Ég ætla að rökstyðja fyrir yfirmanninum að virðuleg endurhæfing á réttum hraða skilar raunverulegri sjálfbjargargetu, ekki bara skyndilausn.“',
      acceptResp: '„Gott hjá þér. Einhver þarf að segja þessum skrifstofumönnum hvernig raunveruleg vinna gengur fyrir sig.“ (+5% Traust! Lokadagurinn verður sanngjarnari!)',
      rejectResp: '„Yfirmaðurinn hlustar ekki á rök þegar traustið í samstarfinu okkar er ekki nógu sterkt ennþá.“',
      minTrust: 52, trustGain: 5, mohoBoost: { vol: 3, env: 4 }
    }
  ],

  // --------------------------------------------------------------------------
  // 6. NÝJA SPILABORÐIÐ (`bord4`) & 7 DAGLEGAR ÁSKORANIR
  // --------------------------------------------------------------------------
  bord4: {
    lif: [52, 54, 71, 68, 70, 74, 76],
    bjargrad: {
      tool_clamp: [1, 2, 3, 4],
      tool_quiet_room: [2, 5, 7],
      tool_sequence: [3, 5, 7],
      tool_breath_reset: [4, 6],
      tool_sea_air: [5, 6],
      tool_bench_plan: [6, 7]
    },
    spil: {
      gunnar_jigs: ['P', 5],
      gunnar_mealprep: ['G', 8],
      gunnar_hull: ['G', 10],
      gunnar_clamp_flow: ['H', 6],
      gunnar_sea_reset: ['H', 5]
    },
    markmid: {
      gu_bolts: 'P',
      gu_kitchen: 'G',
      gu_evening_pace: 'H',
      gu_tidy_bench: 'P',
      gu_harbour_walk: 'H'
    },
    erfidur: { svid: 'mot', plus: 3 },
    tal: {
      passar: ['Pikkfast í þvingunni. Svona á þetta að vera.', 'Ekkert væl, bara alvöru vinnubrögð.', 'Ekkert rann á gólf. Geirþrúður væri stolt.', 'Þetta var bara helvíti hrein lota.'],
      thungt: ['Þetta fór í hreinan aulaskap.', 'Of mikið í einu — hver lagði þetta til?!', 'Ketillinn fór á rautt. Stopp.']
    }
  },
  dailyChallenges: [
    {
      id: 'g_d1', day: 1, name: 'Fyrsta lotan við borðið', art: 'tools', hp: 240, ruleType: 'none', cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun: Fyrsti dagurinn við vinnuborðið (engin sérregla).',
      rule: 'Engin mínus-regla í dag — prófaðu blöndur og náðu Flæði (50–99%)!',
      intro: '„Jæja. Stöndum upp frá þessu tali og sjáum hvað festist á borðinu.“'
    },
    {
      id: 'g_d2', day: 2, name: 'Áreiti & vinnuhraði', art: 'event', hp: 310, ruleType: 'needCalm', strainExtra: 14, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun næst: Mikið áreiti og þrengsli í rýminu.',
      rule: 'Þröngt & hávært umhverfi: +14% álag á blöndur sem innihalda ekki Ró-spil (🌿)!',
      intro: '„Það er eins og helmingurinn af bænum sé hérna inni að blaðra — ég þarf ró til að vinna.“'
    },
    {
      id: 'g_d3', day: 3, name: 'Óaðlagað borð & flumbrugangur', art: 'tidy', hp: 330, ruleType: 'noRush', strainExtra: 18, cmopLens: 'env',
      previewHint: '🏠 Umhverfisáskorun næst: Óaðlagað borð þar sem flýtir fer fljótt í flækju.',
      rule: 'Flumbrugangur á óaðlöguðu borði: 2+ Aðalverk (⚡) í sömu blöndu kosta +18% auka álag!',
      intro: '„Borðið lítur út eins og verkstæði hjá byrjanda — ef ég flýti mér fer allt í klessu í dag.“'
    },
    {
      id: 'g_d4', day: 4, name: 'Einhend þolinmæði & undirbúningur', art: 'pacing', hp: 420, ruleType: 'needPrep', cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun næst: Óþolinmæði í einhendri framkvæmd — undirbúningur skiptir öllu.',
      rule: 'Óþolinmæði: Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings (🔧)!',
      intro: '„Einföld verk dragast á langinn í dag — eins gott að undirbúa borðið fyrst áður en ég missi skapið.“'
    },
    {
      id: 'g_d5', day: 5, name: 'Endurskipulagning hjá Steini', art: 'blueprint', hp: 490, ruleType: 'halfCool', startLoadExtra: 15, cmopLens: 'env',
      previewHint: '🏠 Félags-/Stofnanaumhverfi næst: Efasemdir frá verkstæðinu — Málsvörn hjálpar!',
      rule: 'Ytri efasemdir: +15% upphafsálag, Ró-spil (🌿) kæla um helming & engin kæling milli lota!',
      intro: '„Steinn heldur að einhend uppsetning sé bara vesen — þetta situr eins og steinn í maganum í dag.“'
    },
    {
      id: 'g_d6', day: 6, name: 'Lítil hvíld & efasemdir', art: 'rest', hp: 540, ruleType: 'smallHand', strainExtra: 8, cmopLens: 'person',
      previewHint: '🧠 Manneskjuáskorun næst: Þreyta og efasemdir eftir lélegan svefn.',
      rule: 'Þreyta: bara 4 spil á hendi (5 eftir sigurdag) & +8% auka álag á leik!',
      intro: '„Svaf illa í nótt og hausinn er fullur af þoku — færri möguleikar sýnast í fljótu bragði í dag.“'
    },
    {
      id: 'g_d7', day: 7, name: 'Lokapróf: Fullt verkefni', art: 'tools', hp: 650, ruleType: 'escalate', escalateSteps: [0, 6, 12, 18], cmopLens: 'occ',
      previewHint: '🛠️ Iðjuáskorun næst: Lokapróf — krefjandi iðjudagur þar sem þyngdin eykst jafnt og þétt.',
      rule: 'Fullt iðjuálag: +0% → +6% → +12% → +18% álag yfir loturnar — sýndu sjálfstæði og vinnubrögð!',
      intro: '„Síðasti dagurinn á Færibandinu. Klárum þetta almennilega og förum svo heim til Geirþrúðar!“'
    }
  ],

  // --------------------------------------------------------------------------
  // 7. BAKSLAGSSAMTÖL & MISRÆMI
  // --------------------------------------------------------------------------
  relapseScenarios: [
    {
      emotionTag: '😤 FÚLL & SPRENGDUR',
      mood: 'anxious',
      monologue: '„Jæja… boltinn rann af borðinu, ég elti hann um gólfið eins og hálfviti og skapið fór í botn. Þetta borð var augljóslega hannað af einhverjum skrifstofubjána. Og nei, ég ætla EKKI í neinn stuðningshóp að ræða tilfinningar mínar.“',
      options: [
        {
          tier: 'worst',
          label: '„Farðu inn í setustofuna í hóp og deildu gremjunni með hinum svo þú finnir að þú ert ekki einn í þessu.“',
          resp: '„Í hóp að ræða gremjuna mína?! Þú ert bókstaflega að biðja um að ég labbi út um þessar dyr. Hlustaðirðu ekki á neitt?!“',
          trustDelta: -6
        },
        {
          tier: 'good',
          label: '„Tökum þrjár rólegar andanir og sleppum verkfærinu í mínútu til að opna kæluventilinn áður en þrýstingurinn fer út í flumbrugang.“',
          resp: '„Hmph… já, það er líklega gáfulegra en að beygla skiptilykilinn. Ég get vel reynt það.“',
          trustDelta: 3,
          toolId: 'tool_breath_reset',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Lítum ekki á hjálpartæki og rólega röð sem uppgjöf heldur sem vinnubrögð: festum hlutinn vel í þvingu, vinnum í rólegri röð og förum í rólegt horn í nokkrar mínútur þegar áreitið rýkur upp.“',
          resp: '„…Loksins eitthvað sem meikar sens. Festa hlutinn og stíga í rólegt horn þegar bullið hækkar. Það geri ég.“',
          trustDelta: 5,
          toolId: 'tool_quiet_room',
          cardId: 'gunnar_clamp_flow'
        }
      ]
    },
    {
      emotionTag: '😠 STOLTUR & SVEKKTUR',
      mood: 'gruff',
      monologue: '„Þetta fór nákvæmlega eins og dæluventill á of miklum þrýstingi. Ég reyndi að klára of hratt með einni hendi, klúðraði því og nú er ég bara bálreiður út í sjálfan mig. Ef Geirþrúður hefði séð þetta hefði hún bara hrist hausinn og fært mér kaffi.“',
      options: [
        {
          tier: 'worst',
          label: '„Sleppum allri skipulagningu og gátlistum — gerðu bara það sem þér dettur í hug á staðnum.“',
          resp: '„Bara ‚gera það sem mér dettur í hug‘? Þannig lenda bjána-vélvirkjar í slysum. Nei takk.“',
          trustDelta: -6
        },
        {
          tier: 'good',
          label: '„Stoppum í tvær mínútur og opnum kæluventilinn um leið og þú finnur þennan hraða og pirring byggjast upp.“',
          resp: '„Já… betra að hleypa þrýstingnum út áður en ég spring. Ég skal reyna það.“',
          trustDelta: 3,
          toolId: 'tool_breath_reset',
          cardId: null
        },
        {
          tier: 'best',
          label: '„Setjum skýra vinnureglu: þegar efasemdir og hraði læðast inn, farðu í 5 mínútna göngu í fersku lofti til að rjúfa spennuna og komdu svo aftur í rólega, skipulagða röð.“',
          resp: '„Fimm mínútur út í kalt loft til að kæla hausinn og svo róleg röð aftur… já, Geirþrúður myndi segja að það sé vit í þér. Ég geri þetta.“',
          trustDelta: 5,
          toolId: 'tool_sea_air',
          cardId: 'gunnar_sea_reset'
        }
      ]
    }
  ],

  mismatchComplaints: {
    mohostHigh: '„Þetta er tómt rugl — allt of mikið í einu eins og ástandið er núna.“',
    social: '„Allt of mikið blaður og hópastemning — ég vinn best einn í friði.“',
    interest: '„Hvaða kjaftæði er þetta? Komdu með eitthvað sem hefur raunverulegt gagn.“'
  },

  // --------------------------------------------------------------------------
  // 8. 3. BAKSLAG: KRÍSUSAMTAL (3 skref + getCrisisTalk kvíslun)
  // --------------------------------------------------------------------------
  crisisTalk: [
    {
      mood: 'gruff',
      text: '„Þetta er búið. Þrisvar sinnum í þessari viku hefur allt farið í klessu. Ég ætla ekki að sitja hér eins og einhver auli og bíða eftir kraftaverki — ég fer heim.“',
      opts: [
        { ok: false, label: '„Ekki gefast upp Gunnar — komdu í stuðningshópinn næst og talaðu opinskátt um tilfinningarnar með hinum.“' },
        { ok: false, label: '„Hendum öllum vinnureglum og gátlistum út og tökum bara spjalltíma án þess að vinna í neinu.“' },
        { ok: true, label: '„Ég ætla hvorki að vorkenna þér né selja þér neitt kjaftæði — ég stillti álaginu of hátt í vikunni og það var mitt klúður. Gefðu mér fimm mínútur áður en þú ferð heim til Geirþrúðar.“' }
      ]
    },
    {
      mood: 'anxious',
      text: '(Gunnar nemur staðar í dyrunum og strýkur sér um ennið.) „Fimm mínútur. En segðu mér eitt hreint út — til hvers í fjandanum á ég að vera hérna ef ég get ekki einu sinni skilað almennilegu verki fyrir mig og Geirþrúði?“',
      opts: [
        { ok: false, label: '„Gleymdu vélvirkjahlutverkinu — þú getur bara farið í eitthvað allt annað og léttara sem krefst einskis átaks.“' },
        { ok: false, label: '„Við þurfum bara að bíða þangað til líkaminn er nákvæmlega eins og fyrir slysið — þá verður allt auðvelt.“' },
        { ok: true, label: '„Að vera vélvirki snýst ekki um tvær hendur — það snýst um útsjónarsemi, nákvæmni og að laga borðið að verkinu. Línuskútan fyrir Geirþrúði er sönnun þess að þú kannt þetta enn.“' }
      ]
    },
    {
      mood: 'thinking',
      text: '(Gunnar horfir stíft á þig í þrjár sekúndur og andar svo djúpt frá sér.) „…Ókei. Segjum að ég mæti næst. Hvernig veit ég að við lendum ekki í sama aulaganginum aftur?“',
      opts: [
        { ok: false, label: '„Ég lofa að engin áskorun verður erfið næst — bara mjög létt og áreynslulaus dundverkefni.“' },
        { ok: false, label: '„Ég ákveð nákvæmlega hvert handtak og hverja pásu fyrir þig svo þú þurfir ekkert að velja sjálfur.“' },
        { ok: true, label: '„Við byggjum á réttum festingum, skýrri röð og tímanlegri hvíld — þú heldur stjórninni á þínum vinnubrögðum og við stillum álagið saman án nokkurs bulls.“' }
      ]
    }
  ],
  getCrisisTalk: (S) => {
    const hasModel = !!(S && S.coreProjectUnlocked);
    return CLIENT_GUNNAR.crisisTalk.map((st, idx) => {
      if (idx !== 1 || hasModel) return st;
      return {
        ...st,
        opts: st.opts.map(o => o.ok
          ? { ...o, label: '„Að vera vélvirki snýst ekki um tvær hendur — það snýst um útsjónarsemi, nákvæmni og að laga borðið og eldhúsið að verkinu. Þú kannt það enn.“' }
          : o
        )
      };
    });
  },

  // --------------------------------------------------------------------------
  // 9. LÆKNATILVÍSUN
  // --------------------------------------------------------------------------
  referral: {
    from: 'Dr. Magnús H., sérfræðingur í endurhæfingar- og slysalækningum',
    icd: 'ICD-10: S58.1',
    urgency: 'Forgangur: Venjulegur (Biðlisti Færibandsins: 14 vikur)',
    duration: 'Úthlutaður meðferðartími: 7 dagar',
    jargon: '41 árs kk., sjómaður og vélvirki, s/p vinnuslys fyrir 5 mán. með aflimun vinstri framhandleggs/handar (distalt v. olnboga). Skert framkvæmdargeta í einhendum BADL/IADL-verkefnum (matargerð, verkfæranotkun) á óaðlöguðu heimili og vinnurými, auk gremju og óþolinmæði þegar verk dragast á langinn. Óskað er eftir iðjuþjálfunarmati (MOHO/COPM), umhverfis- og hjálpartækjaaðlögun (þvingur, stammotta, festingar) og sjálfstæðiseflandi endurhæfingu.'
  },

  // --------------------------------------------------------------------------
  // 10. EINSTAKLINGSBUNDIN SPIL (6 stk.)
  // --------------------------------------------------------------------------
  coreCards: {
    gunnar_model: {
      id: 'gunnar_model', art: 'tools', name: '★ Smíða línuskútu', type: 'core', cost: 2, base: 26, load: 40,
      roleHint: 'work', tag: '✨ Kjarna', shortStat: '★26 • 1/3',
      desc: 'Einstaklingsbundin kjarnaiðja Gunnars! Þung í byrjun en léttist með hverju skrefi.',
      domain: 'vol', isCore: true, group: 'core', clientId: 'gunnar', catKey: 'KJARNAIÐJA', catVal: 'Gunnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin kjarnaiðja Gunnars (Andleg vídd í CMOP-E & Hlutverk): líkan af línuskútu fyrir hilluna hennar Geirþrúðar sannar að vélvirkjanákvæmnin heldur enn.'
    },
    gunnar_jigs: {
      id: 'gunnar_jigs', art: 'tidy', name: '★ Einhendar festingar', type: 'core', cost: 1, base: 18, load: 14,
      tag: 'Umhverfi', shortStat: '★18 • +1 spil', desc: 'Setur upp þvingu og stammottu við borðið svo hlutirnir haldist kjurrir.',
      domain: 'env', draw: 1, roleHint: 'prep', isCore: true, group: 'core', clientId: 'gunnar', catKey: 'KJARNAIÐJA', catVal: 'Gunnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin umhverfisaðlögun Gunnars: dregur úr hindrunum í MOHOST Umhverfi með því að festa hluti örugglega fyrir einhenda vinnu.'
    },
    gunnar_mealprep: {
      id: 'gunnar_mealprep', art: 'cook', name: '★ Einhend matargerð', type: 'core', cost: 1, base: 22, load: 24,
      tag: 'Sjálfstæði', shortStat: '★22 • Hreyfing', desc: 'Sjálfbjarga matargerð með einni hendi og réttri uppsetningu í eldhúsinu.',
      domain: 'mot', roleHint: 'work', isCore: true, group: 'core', clientId: 'gunnar', catKey: 'KJARNAIÐJA', catVal: 'Gunnar', starterCore: true,
      metaWhy: 'Einstaklingsbundin dagleg iðja Gunnars sem styrkir sjálfstrú og færni í daglegu lífi — og gleður Geirþrúði heima.'
    },
    gunnar_hull: {
      id: 'gunnar_hull', art: 'tools', name: '★ Spóna byrðing', type: 'core', cost: 2, base: 34, load: 32,
      tag: 'Handverk', shortStat: '★34 • Úrvinnsla', desc: 'Nákvæm handavinna á skútuskrokknum í rólegum, skipulögðum lotum.',
      domain: 'proc', roleHint: 'work', isCore: true, group: 'core', clientId: 'gunnar', catKey: 'KJARNAIÐJA', catVal: 'Gunnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið hámark Gunnars: krefst nákvæmrar röðunar og þolinmæði við smíðina og staðfestir vélvirkjahæfni hans.'
    },
    gunnar_clamp_flow: {
      id: 'gunnar_clamp_flow', art: 'quiet_corner', name: '⚓ Róleg vinnuregla', type: 'core', base: 10, load: -26,
      tag: 'Bjargráð', shortStat: '★10 • -26% álag', desc: 'Rétt festing og stutt stopp í rólegu horni þegar áreiti hækkar.',
      domain: 'pat', solo: true, roleHint: 'calm', isCore: false, isCopingCard: true, group: 'core', clientId: 'gunnar', catKey: 'BJARGRÁÐ', catVal: 'Gunnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Gunnars: rammað inn sem markviss vinnuregla í stað flumbrugangs eða hópþrýstings.'
    },
    gunnar_sea_reset: {
      id: 'gunnar_sea_reset', art: 'walk', name: '🚶 Bryggjuloft (5 mín)', type: 'core', base: 9, load: -24,
      tag: 'Bjargráð', shortStat: '★9 • -24% álag', desc: 'Fimm mínútur í fersku sjávarlofti til að rjúfa spennu og endurheimta fókus.',
      domain: 'vol', solo: true, roleHint: 'calm', isCore: false, isCopingCard: true, group: 'core', clientId: 'gunnar', catKey: 'BJARGRÁÐ', catVal: 'Gunnar', starterCore: false,
      metaWhy: 'Einstaklingsbundið bjargráðaspil Gunnars: hjálpar til við að rjúfa gremju og efasemdir undir álagi og endurheimta skýran fókus.'
    }
  },

  // --------------------------------------------------------------------------
  // 11. DAGSÓGNIR (gamla borðið) & MINNISBLÖÐ YFIRMANNS
  // --------------------------------------------------------------------------
  threats: {
    1: [
      { id: 'clutter', icon: '🗜️', title: 'Ófestir hlutir renna á borðinu!', desc: 'Í lok lotu: +20% álag nema þú spilir skipulags-/aðlögunarspil!', dmgLoad: 20 },
      { id: 'pace', icon: '💥', title: 'Flumbrugangur í einhendri vinnu!', desc: 'Í lok lotu: +24% álag nema þú spilir Ró / Stuttar lotur / Öndun!', dmgLoad: 24 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 1!', desc: 'Náðu Dagsmarkmiðinu til að opna fyrstu kjarnaiðju Gunnars!', dmgLoad: 0 }
    ],
    2: [
      { id: 'clutter', icon: '⚓', title: 'Steinn efast um einhenda uppsetningu!', desc: 'Í lok lotu: +24% álag nema þú haldir skipulagi (Tiltekt / Gátlisti)!', dmgLoad: 24 },
      { id: 'pace', icon: '💥', title: 'Óþolinmæði þegar hlutir tefjast!', desc: 'Í lok lotu: +26% álag nema þú spilir Ró / Stuttar lotur / Öndun!', dmgLoad: 26 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 2!', desc: 'Kláraðu daginn áður en símtalið frá verkstæðinu kemur!', dmgLoad: 0 }
    ],
    3: [
      { id: 'clutter', icon: '🛠️', title: 'Verkfæri liggja í óskipulögðum hrúgum!', desc: 'Í lok lotu: +26% álag nema þú skipuleggir vinnurýmið!', dmgLoad: 26 },
      { id: 'pace', icon: '💥', title: 'Potturinn skautar um borðið!', desc: 'Í lok lotu: +28% álag nema þú notir stammottu / rólega lotu!', dmgLoad: 28 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 3!', desc: 'Byggðu upp örugga vinnurútínu fyrir áfangaúttektina!', dmgLoad: 0 }
    ],
    4: [
      { id: 'clutter', icon: '🏥', title: 'Áfangaúttekt á Færibandinu!', desc: 'Í lok lotu: +28% álag nema þú haldir skýru skipulagi!', dmgLoad: 28 },
      { id: 'pace', icon: '💥', title: 'Þrýstingurinn hækkar í miðju verki!', desc: 'Í lok lotu: +30% álag nema þú opnir kæluventilinn!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 4!', desc: 'Hálfnaður með vikuna — haltu góðu flæði!', dmgLoad: 0 }
    ],
    5: [
      { id: 'clutter', icon: '⚓', title: 'Endurskipulagning hjá Steini!', desc: 'Í lok lotu: +28% álag nema þú notir skipulag / Gátlista!', dmgLoad: 28 },
      { id: 'pace', icon: '💥', title: 'Gremja yfir vafstri með eina hendi!', desc: 'Í lok lotu: +30% álag nema þú spilir Ró / Stuttar lotur!', dmgLoad: 30 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 5!', desc: 'Stórt skref í sjálfstæði og tæknilegri lausn!', dmgLoad: 0 }
    ],
    6: [
      { id: 'clutter', icon: '⛵', title: 'Fínvinna á línuskútunni krefst róar!', desc: 'Í lok lotu: +30% álag nema þú skipuleggir borðið!', dmgLoad: 30 },
      { id: 'pace', icon: '💥', title: 'Lokaálag í einhendri smíði!', desc: 'Í lok lotu: +32% álag nema þú haldir taktinum!', dmgLoad: 32 },
      { id: 'final', icon: '⏳', title: 'Lokahönd Dags 6!', desc: 'Undirbúðu stokkinn fyrir lokadaginn!', dmgLoad: 0 }
    ],
    7: [
      { id: 'clutter', icon: '🏥', title: 'Lokaúttekt Færibandsins!', desc: 'Í lok lotu: +32% álag nema þú sýnir skýrt skipulag!', dmgLoad: 32 },
      { id: 'pace', icon: '🔥', title: 'Lokapróf í einhendri vinnu!', desc: 'Í lok lotu: +34% álag nema þú haldir ró og festingum!', dmgLoad: 34 },
      { id: 'final', icon: '🎓', title: 'ÚTSKRIFTARHÖND (DAGUR 7)!', desc: 'Síðasta lota Gunnars á Færibandinu — allt undir!', dmgLoad: 0 }
    ]
  },

  memos: (name, S) => [
    `🏥 YFIRMAÐUR til ${name}: „{Velkominn|Velkomin|Velkomið} á Færibandið! Ný tilvísun: Gunnar (41). Hann hreytti í móttökuritarann á leiðinni inn — en útskrift er MOHOST allt í A/F (≥2 F), COPM +2,0 og 3 unnir dagar af 7.“`,
    `🏥 YFIRMAÐUR til ${name}: „Við sinnum álagi á við tíu úrræði — haltu taktinum uppi með Gunnari!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 3: Biðlistinn lengist — vertu viss um að Gunnar sé að skila tölum.“`,
    (S && S.coreProjectUnlocked)
      ? `🏥 YFIRMAÐUR til ${name}: „Áfangaúttekt! Hálfnaður með vikuna — ertu viss um að þetta trébátamódel borgi sig í skýrslunni?“`
      : `🏥 YFIRMAÐUR til ${name}: „Áfangaúttekt! Hálfnaður með dagana sjö — vertu viss um að framfarirnar skili sér í skýrsluna.“`,
    `🏥 YFIRMAÐUR til ${name}: „Bara 3 dagar eftir á Gunnari. Næsti skjólstæðingur er þegar bókaður!“`,
    `🏥 YFIRMAÐUR til ${name}: „Dagur 6 af 7! Til útskriftar þarf MOHOST A/F (≥2 F), COPM +2,0 og minnst 3 unna daga. Annars fer hann heim með framhaldið óskrifað.“`,
    `🚨 YFIRMAÐUR til ${name}: „SÍÐASTI DAGUR GUNNARS (7/7)! Í dag ræðst hvort hann útskrifast eða fer heim með framhaldið óskrifað!“`
  ],

  // --------------------------------------------------------------------------
  // 12. FYRSTA VIÐTAL (3 spurningar = 6 MOHOST-svið)
  // --------------------------------------------------------------------------
  interviewQs: [
    {
      id: 'q_day',
      q: '„Hvernig hefur venjulegur dagur litið út hjá þér heima undanfarið?“',
      a: '„Eins og slæmur brandari. Ég er vanur fastri rútínu og að sjá um eldhúsið og heimilisverkin — Geirþrúður vinnur eins og hestur og á ekki að þurfa að þjóna mér eins og einhverjum krakka. En á þessu slétta borði heima þar sem ekkert er fest skautar allt út á gólf, ég verð fúll og allur dagurinn fer í vaskinn.“',
      clue: '⚓ Óregluleg rútína (Mynstur) og óaðlagað umhverfi (vantar festingar/skipulag fyrir eina hönd) hindra hann — metur sjálfbjarga dagleg verk (ADL) og röð.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Það heyrist að þú saknir þess að hafa fasta rútínu í gegnum daginn.“',
          trust: 2, mood: 'interested',
          resp: '„Já, takk fyrir að fatta það. Óskipulagðir dagar eru fyrir letingja.“',
          fb: '✓ +2% Traust — Góð speglun á Iðjumynstri, en kannaði ekki umhverfið nánar.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'good',
          label: '„Það hlýtur að vera þreytandi þegar umhverfið við borðið hjálpar ekki til við einhenda vinnu.“',
          trust: 2, mood: 'interested',
          resp: '„Ekki bara þreytandi — það er bókstaflega heimskulegt að elta potta um eldhúsið þegar hægt er að festa þá.“',
          fb: '✓ +2% Traust — Góð speglun á Umhverfi, en fór ekki dýpra í rútínuna.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú verður bara að sætta þig við að einhendur maður getur ekki gert þetta sjálfur.“',
          trust: -12, mood: 'angry',
          resp: '„Hlustaðu nú á mig — þú segir mér ekki hvað ég get og hvað ekki. Ég er hérna fyrir Geirþrúði, ekki til að hlusta á einhvern bjána afskrifa mig.“',
          fb: '⚠️ -12% Traust — Að draga í efa getu hans með vorkunn eða afskriftum brýtur niður traust.'
        },
        {
          tier: 'best',
          label: '„Það er eðlilegt að dagurinn riðlist þegar umhverfið er ekki lagað að þér — hvað í umhverfinu truflar þig mest og hvernig viltu byggja upp daglega rútínu?“',
          trust: 4, mood: 'interested',
          resp: '„Loksins spurning með viti. Ófestir hlutir og óreiða — það er vandinn. Ég vil fasta rútínu svo ég geti eldað handa Geirþrúði og haldið heimilinu í standi sjálfur.“',
          fb: '✓ +4% Traust — Skýr og virðuleg spurning sem dýpkaði bæði Mynstur og Umhverfi!',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        }
      ]
    },
    {
      id: 'q_goodday',
      unlocksCoreProject: true,
      q: '„Hvað gefur þér mesta ánægju í vinnu eða frítíma — og hvernig gengur að framkvæma það núna?“',
      a: '„Að vinna alvöru verk með höndunum — laga vélar, smíða og sjá hlutina smella saman. Það er ekkert að kollinum á mér í bilanaleit, en vinstri höndin er farin og um leið og ég get ekki haldið á móti rennur allt til. Það gerir mig vitlausan.“',
      clue: '🔧 Sterkur í tæknilegri úrvinnslu og handverki/vélavinnu, en hreyfifærni (einhend framkvæmd) hamlar verulega.',
      mood: 'interested',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Föndur og módel eru nú bara tómstundadund — við ættum frekar að einbeita okkur að öðru.“',
          trust: -11, mood: 'gruff',
          resp: '„‚Dund‘?! Ef þú kallar alvöru handverk dund þá er skórinn minn alveg við það að kynnast þessum stól. Gleymdu þessu.“',
          fb: '⚠️ -11% Traust — Að gera lítið úr verklegu handverki hans særir og dregur úr hvatningu.'
        },
        {
          tier: 'good',
          label: '„Þú virðist hafa mjög skýra hugsun þegar kemur að því að greina verkefni og finna hagnýtar lausnir.“',
          trust: 2, mood: 'interested',
          resp: '„Auðvitað er kollurinn í lagi — það var höndin sem fór, ekki heilinn. Það er bara einhenda útfærslan sem er strögl.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Úrvinnslufærni.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'good',
          label: '„Hvernig kemur skortur á vinstri hendi helst fram þegar þú reynir að vinna við borðið?“',
          trust: 2, mood: 'thinking',
          resp: '„Um leið og ég þarf að halda hlut kyrrum og vinna á honum í einu þá skýst hann út á gólf.“',
          fb: '✓ +2% Traust — Skýrði hindrunina í Hreyfifærni.',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'best',
          label: '„Hvað er það við verklega smíði og tæknilega lausnaleit sem heldur áhuganum vakandi, og hvernig getum við fest hlutina svo þú vinnir örugglega með einni hendi?“',
          trust: 4, mood: 'interested',
          resp: '„Að leysa vandamál með eigin haus og sjá vélina ganga. Hausinn virkar 100%. Komdu með alvöru þvingur, stammottu og skynsamlegan takt — þá skal ég sýna þér vinnubrögð.“',
          fb: '✓ +4% Traust — Frábær dýpkun á Úrvinnslu, Hreyfifærni og vélvirkjahlutverkinu!',
          reveals: [{ type: 'mohost', key: 'proc' }, { type: 'mohost', key: 'mot' }, { type: 'role' }]
        }
      ]
    },
    {
      id: 'q_people',
      q: '„Hvernig líður þér í samskiptum við fólk núna — og hvað skiptir þig mestu máli að ná tökum á?“',
      a: '„Ég á ekki í neinum vandræðum með að segja fólki nákvæmlega hvað mér finnst — stundum of skýrt, segir Geirþrúður. En ég þoli ekki vorkunn og ég vil ekki sitja í neinum hóp að hlusta á fólk væla. Ég vinn best einn í friði, og það eina sem skiptir mig máli er að bjarga mér sjálfur og vera ekki byrði á konunni minni.“',
      clue: '⚓ Skýr í samskiptum (A) en þreytist í hóp/pressu og hleður í einveru; hvatning/sjálfstrú (I) er áskorun og sjálfstæði er kjarnagildi hans.',
      mood: 'thinking',
      replies: [
        {
          tier: 'very_wrong',
          label: '„Þú þarft bara að fara í hópastarf með hinum svo þú finnir félagslegan stuðning.“',
          trust: -11, mood: 'gruff',
          resp: '„Ég var bókstaflega að segja þér að ég þoli ekki hópavæl. Ertu með bómull í eyrunum?“',
          fb: '⚠️ -11% Traust — Þvingað hópastarf passar illa við persónuleika hans og dregur úr trausti.'
        },
        {
          tier: 'good',
          label: '„Þú virðist alveg geta sagt þína meiningu skýrt þegar þú ert ekki undir óþarfa pressu.“',
          trust: 2, mood: 'interested',
          resp: '„Já — og líka undir pressu, ef því er að skipta. Ég nenni bara ekki leikhúsum.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Samskiptafærni.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Það er skiljanlegt að það taki á hvatninguna þegar maður er vanur að vera sjálfbjarga og finnur að getan er skertari.“',
          trust: 2, mood: 'thinking',
          resp: '„Já… það stingur í stoltið þegar maður getur ekki gert einföldustu hluti fyrir konuna sína.“',
          fb: '✓ +2% Traust — Skýrði hvatninguna og sjálfstrúna.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Takk fyrir að segja það hreint út — hvernig viljum við byggja upp vinnuna svo þú haldir sjálfstæðinu og vinnur í ró á eigin forsendum?“',
          trust: 4, mood: 'interested',
          resp: '„Gefðu mér vinnufrið einum, alvöru festingar og verkefni sem gagnast heima og í bílskúrnum. Ekkert kjaftæði — þá eigum við eftir að ná vel saman.“',
          fb: '✓ +4% Traust — Skýr og virðuleg dýpkun á Samskiptum, Hvatningu og gildinu um sjálfstæði!',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        }
      ]
    }
  ],

  extraClueQs: [
    {
      id: 'ex_ref_pat_env',
      targets: ['pat', 'env'],
      q: '„Þegar þú lítur til baka yfir daginn — hvar raskaðist takturinn eða hvað í umhverfinu þvældist mest fyrir þér?“',
      a: '„Þegar ekkert var fest og borðið var í óreiðu. Um leið og einn hlutur rennur til og rútínan fer út um þúfur þá verð ég fúll og takturinn er farinn.“',
      clue: '📐 Eftirfylgni: Óreglulegt iðjumynstur (Mynstur) og óaðlagað umhverfi (vantar festingar/skipulag) hamla honum enn.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Það heyrist að aðlagað umhverfi við borðið skiptir miklu máli þegar unnið er með eina hönd.“',
          trust: 2, mood: 'interested',
          resp: '„Já — annaðhvort er hluturinn festur eða hann flýgur.“',
          fb: '✓ +2% Traust — Staðfesti hindrunina í Umhverfi.',
          reveals: [{ type: 'mohost', key: 'env' }]
        },
        {
          tier: 'good',
          label: '„Það er eðlilegt að dagurinn riðlist þegar rútínan er ekki nógu föst.“',
          trust: 2, mood: 'thinking',
          resp: '„Án fastrar rútínu er maður bara að hanga eins og auli.“',
          fb: '✓ +2% Traust — Staðfesti hindrunina í Iðjumynstri.',
          reveals: [{ type: 'mohost', key: 'pat' }]
        },
        {
          tier: 'best',
          label: '„Hvað þarf að vera á sínum stað í umhverfinu og rútínunni svo þú haldir jöfnum takti yfir daginn?“',
          trust: 5, mood: 'interested',
          resp: '„Alvöru festingar, allt hægra megin á borðinu og fastur dagstaktur. Svo einfalt er það.“',
          fb: '✓ +5% Traust — Skýrði bæði Mynstur og Umhverfi!',
          reveals: [{ type: 'mohost', key: 'pat' }, { type: 'mohost', key: 'env' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú ættir bara að hætta að kvarta yfir borðinu og drífa þig áfram.“',
          trust: -10, mood: 'gruff',
          resp: '„Ég er ekki að kvarta — ég er að benda á gallaðan búnað. Prófaðu {sjálfur|sjálf|sjálft} að skrúfa með einni hendi á sleipu borði.“',
          fb: '⚠️ -10% Traust — Dómharka og hrár tónn rýra traust.'
        }
      ]
    },
    {
      id: 'ex_ref_mot_proc',
      targets: ['mot', 'proc'],
      q: '„Hvað í verkefninu í dag reyndi mest á einhenda framkvæmd — og hvar fannstu styrkinn í hugsuninni?“',
      a: '„Að halda hlut kyrrum og vinna á honum í einu — það er stóra hindrunin með einni hendi. En hausinn á mér er alveg jafn skarpur í að finna tæknilegu lausnina og hann var á sjónum.“',
      clue: '🔧 Eftirfylgni: Hreyfifærni (einhend framkvæmd) hamlar verulega en Úrvinnslufærni er skýr styrkur.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Það er greinilegt að einhend framkvæmd er stærsta líkamlega hindrunin núna.“',
          trust: 2, mood: 'thinking',
          resp: '„Já — það kemur varla á óvart.“',
          fb: '✓ +2% Traust — Staðfesti hindrunina í Hreyfifærni.',
          reveals: [{ type: 'mohost', key: 'mot' }]
        },
        {
          tier: 'good',
          label: '„Þú hefur greinilega skýra yfirsýn og greiningargetu í verkefninu.“',
          trust: 2, mood: 'interested',
          resp: '„Já, kollurinn er enn í fínu lagi. Það er framkvæmdin sem þarf verkfæri.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Úrvinnslufærni.',
          reveals: [{ type: 'mohost', key: 'proc' }]
        },
        {
          tier: 'best',
          label: '„Hvernig nýtum við skýra greiningargetu þína til að skipuleggja vinnuna svo einhenda framkvæmdin gangi snurðulaust?“',
          trust: 5, mood: 'interested',
          resp: '„Hugsa röðina fyrst, festa hlutinn almennilega og láta verkfærið vinna vinnuna. Svona hugsar vélvirki.“',
          fb: '✓ +5% Traust — Skýrði Hreyfifærni, Úrvinnslu og vélvirkjahlutverkið!',
          reveals: [{ type: 'mohost', key: 'mot' }, { type: 'mohost', key: 'proc' }, { type: 'role' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú verður bara að reyna að vinna nákvæmlega jafn hratt og með tvær hendur strax í dag.“',
          trust: -10, mood: 'anxious',
          resp: '„Já, frábært ráð — og næst get ég kannski flogið líka? Þvílík vitleysa.“',
          fb: '⚠️ -10% Traust — Hunsaði líkamlega stöðu og álagsþol.'
        }
      ]
    },
    {
      id: 'ex_ref_comm_vol',
      targets: ['comm', 'vol'],
      q: '„Hvernig upplifðirðu samskiptin í dag og hvað hafði mest áhrif á hvatninguna þína?“',
      a: '„Ég segi hlutina hreint út, það er ekkert vandamál hjá mér. Það sem dregur úr mér er bara þegar ég finn að hlutirnir taka lengri tíma og ég get ekki bjargað mér sjálfur eins og maður.“',
      clue: '⚓ Eftirfylgni: Samskiptafærni er skýr styrkur (A) en Hvatning/sjálfstrú (I) er áskorun og sjálfstæði er kjarnagildi hans.',
      mood: 'thinking',
      replies: [
        {
          tier: 'good',
          label: '„Þú átt auðvelt með að tjá þig skýrt og hreinskilnislega.“',
          trust: 2, mood: 'interested',
          resp: '„Já, ég sykurhúða ekki neitt — nema kannski þegar Geirþrúður spyr hvort nýja peysan hennar sé flott.“',
          fb: '✓ +2% Traust — Staðfesti styrkleika í Samskiptafærni.',
          reveals: [{ type: 'mohost', key: 'comm' }]
        },
        {
          tier: 'good',
          label: '„Það er skiljanlegt að hvatningin sveiflist þegar sjálfbjargargetan er á prufu.“',
          trust: 2, mood: 'thinking',
          resp: '„Já… það er sjálfstæðið sem skiptir mestu.“',
          fb: '✓ +2% Traust — Staðfesti áskorunina í Hvatningu.',
          reveals: [{ type: 'mohost', key: 'vol' }]
        },
        {
          tier: 'best',
          label: '„Hvað hjálpar þér að halda hvatningunni uppi á dögum þar sem framvindan er hægari en þú vilt?“',
          trust: 5, mood: 'interested',
          resp: '„Að sjá raunverulegan árangur sem skilar sér heima fyrir mig og Geirþrúði — ekki einhverjar línur á eyðublaði.“',
          fb: '✓ +5% Traust — Skýrði Samskipti, Hvatningu og gildið um sjálfstæði!',
          reveals: [{ type: 'mohost', key: 'comm' }, { type: 'mohost', key: 'vol' }, { type: 'value' }]
        },
        {
          tier: 'very_wrong',
          label: '„Þú þarft bara að læra að tala miklu minna og hlýða betur.“',
          trust: -11, mood: 'angry',
          resp: '„‚Hlýða betur‘?! Þú skalt passa þig hvernig þú talar við fullorðinn mann.“',
          fb: '⚠️ -11% Traust — Yfirlæti og niðurlæging skemma traust.'
        }
      ]
    },
    {
      id: 'ex_ref_int_soc',
      targets: ['interests', 'social'],
      q: '„Hvaða verkefni kveikja helst áhuga hjá þér og hvernig vinnurðu best — einn eða í hópi?“',
      a: '„Verkfæri, handverk og að halda heimilinu og eldhúsinu í horfi fyrir Geirþrúði. Og ég vinn best einn í þögn — hópar og blaður tæma úr mér alla þolinmæði.“',
      clue: '⭐ Eftirfylgni (Áhugamál & Félagslegt umhverfi): Handverk og Daglegt líf (ADL); hleður best í einveru.',
      mood: 'interested',
      replies: [
        {
          tier: 'good',
          label: '„Handverk og hagnýt dagleg heimilisverk virðast passa mjög vel við þig.“',
          trust: 2, mood: 'interested',
          resp: '„Já. Alvöru verk, ekkert bull.“',
          fb: '✓ +2% Traust — Staðfesti áhugamál (Handverk & Daglegt líf).'
        },
        {
          tier: 'good',
          label: '„Þá höldum við fókus á rólega vinnu einn án þess að þvinga þig í hóp.“',
          trust: 2, mood: 'interested',
          resp: '„Takk fyrir það. Það sparar okkur báðum leiðindi.“',
          fb: '✓ +2% Traust — Staðfesti félagslega stillingu (Einvera).'
        },
        {
          tier: 'best',
          label: '„Ef við byggjum vinnuna á handverki og daglegum heimilisverkum í rólegu rými einn — myndirðu finna betri takt?“',
          trust: 5, mood: 'interested',
          resp: '„Nákvæmlega. Handverk, heimilið í lagi og friður til að vinna einn. Þá erum við að tala sama tungumál.“',
          fb: '✓ +5% Traust — Staðfesti bæði áhugamál og einveru!'
        },
        {
          tier: 'very_wrong',
          label: '„Við ættum að setja þig í hópaleiki og dans til að brjóta þetta upp.“',
          trust: -10, mood: 'gruff',
          resp: '„Hópaleiki og dans? Ertu {búinn|búin|búið} að missa vitið?! Eina konan sem fær mig út á dansgólf er Geirþrúður — og það kostaði hana þrjá mánuði af nöldri.“',
          fb: '⚠️ -10% Traust — Fór þvert gegn áhugamálum og persónuleika.'
        }
      ]
    },
    {
      id: 'ex_core_d1',
      unlockDay: 1,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Áður en við ljúkum í dag — er eitthvað eitt verklegt verkefni sem þig langar að klára fyrir sjálfan þig með réttri aðlögun?“',
      a: '„…Það er trélíkan af gamalli línuskútu úti í skúr sem ég byrjaði að smíða handa Geirþrúði fyrir stofuhilluna. Eftir slysið gat ég ekki haldið skrokknum kyrrum — og ef þú hlærð að trébátamódeli þá er þetta samtal búið.“',
      clue: '⚓ Kjarnaverkefni: Trélíkan af gamalli línuskútu fyrir Geirþrúði — tengist hlutverki vélvirkjans og sjálfstæði.',
      mood: 'thinking',
      replies: [
        { tier: 'good', label: '„Það hljómar eins og vandað og skemmtilegt verkefni.“', trust: 2, mood: 'thinking', resp: '„Já, en það safnar bara ryki eins og staðan er.“', fb: '✓ +2% Traust — Hlýtt svar, en opnaði ekki verkefnið.' },
        { tier: 'wrong', label: '„Það er líklega best að geyma það þangað til þú ert kominn í fulla vinnu aftur.“', trust: -4, mood: 'gruff', resp: '„Einmitt það sem ég hélt.“', fb: '⚠️ -4% Traust — Ýtti merkingu hans til hliðar.' },
        { tier: 'best', label: '„Með góðri festingu við borðið er það alls ekki ómögulegt — viltu taka skútuna með inn í endurhæfinguna í skýrum skrefum?“', trust: 6, mood: 'interested', resp: '„…Þú meinar það? Ef við festum kjöl og skrokk almennilega þá gæti ég loksins klárað hana handa Geirþrúði. Já — komum henni á borðið.“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Gunnars!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Við höfum bara sjö daga hérna, svo svona módel er bara tímasóun.“', trust: -11, mood: 'gruff', resp: '„Tímasóun? Gleymdu því að ég hafi opnað munninn.“', fb: '⚠️ -11% Traust — Gerði lítið úr merkingu hans.' }
      ]
    },
    {
      id: 'ex_core_d2',
      unlockDay: 2,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Þegar þú vilt sanna fyrir sjálfum þér að getan er enn til staðar — er eitthvað eitt verkefni sem kveikir neista hjá þér?“',
      a: '„Línuskútulíkanið handa Geirþrúði. Hún dýrkar svona gamlar skútur og ég lofaði henni einni í hilluna fyrir afmælið — en eftir slysið hef ég ekki þorað að snerta hana.“',
      clue: '⚓ Kjarnaverkefni: Línuskútulíkanið snertir sjálfsmynd, handverk og loforðið við Geirþrúði.',
      mood: 'thinking',
      replies: [
        { tier: 'good', label: '„Það er skiljanlegt að maður haldi aftur af sér þegar maður óttast að eitt skref klikki.“', trust: 2, mood: 'thinking', resp: '„Já. Ég ætla ekki að gefa konunni minni neitt hálfklárað drasl.“', fb: '✓ +2% Traust — Góð samkennd, en bauð ekki upp á að taka verkefnið inn.' },
        { tier: 'wrong', label: '„Kannski væri einfaldara að fá einhvern annan til að smíða það fyrir þig.“', trust: -4, mood: 'gruff', resp: '„Láta annan mann smíða gjöfina handa konunni minni?! Ertu alveg frá þér?“', fb: '⚠️ -4% Traust — Missti af gildi sjálfstæðis.' },
        { tier: 'best', label: '„Hvað ef við setjum upp góða vinnufestingu og tökum línuskútuna í rólegum skrefum hérna á þínum forsendum?“', trust: 6, mood: 'interested', resp: '„…Þarna kom alvöru hugmynd. Ef ég klára skútuna fyrir Geirþrúði með einni hendi þá hefur þessi vika borgað sig tífalt.“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Gunnars!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Það þýðir ekkert að standa í svona — einbeittu þér bara að því sem verkstjórinn vill.“', trust: -11, mood: 'gruff', resp: '„Steinn er ekki giftur mér, Geirþrúður er það. Þú skilur ekki neitt.“', fb: '⚠️ -11% Traust — Braut niður traust og merkingu.' }
      ]
    },
    {
      id: 'ex_core_d3',
      unlockDay: 3,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Á meðan þú ert að venjast einhendri vinnu — hvaða eitt verkefni myndi skipta mestu að klára fyrir sjálfan þig?“',
      a: '„Línuskútuna úti í skúr. Geirþrúður sagði ekkert þegar ég hætti við hana, en hún heldur ennþá plássinu í hillunni auðu. Ef ég get fest skrokkinn þá klára ég hana.“',
      clue: '⚓ Kjarnaverkefni: Að klára línuskútuna styrkir sjálfstrú, vélvirkjahlutverk og loforðið við Geirþrúði.',
      mood: 'interested',
      replies: [
        { tier: 'good', label: '„Það heyrist greinilega hvað það myndi skipta þig miklu máli.“', trust: 2, mood: 'thinking', resp: '„Já… ég veit bara ekki hvort tíminn dugar.“', fb: '✓ +2% Traust — Góð speglun, en festi ekki verkefnið.' },
        { tier: 'wrong', label: '„Geymum það bara sem verðlaun eftir að þú ert útskrifaður héðan.“', trust: -3, mood: 'thinking', resp: '„Jæja… þá heldur hillan bara áfram að vera tóm.“', fb: '⚠️ -3% Traust — Missti af hvatningartækifæri.' },
        { tier: 'best', label: '„Tökum það bara inn núna! Byrjum á fyrsta rólega skrefinu við borðið þegar þú ert í góðu flæði — hvað segirðu?“', trust: 6, mood: 'interested', resp: '„…JÁ! Ég sæki skútuna — nú er loksins komið verkefni sem Geirþrúður á eftir að elska.“', fb: '✓ +6% Traust — Þú opnaðir Kjarnaverkefni Gunnars!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Þetta er allt of flókið fyrir einn mann með eina hönd.“', trust: -11, mood: 'angry', resp: '„Of flókið?! Ég hef gert við aðalvél í brælu — segðu mér ekki að ég ráði ekki við trébát.“', fb: '⚠️ -11% Traust — Vanmat getu hans og særði sjálfsmyndina.' }
      ]
    },
    {
      id: 'ex_core_d4',
      unlockDay: 4,
      isCoreUnlockQ: true,
      unlocksCoreProject: true,
      q: '„Nú er vikan hálfnuð — er eitthvað eitt persónulegt verkefni sem þú hefur ekki nefnt enn, sem myndi gefa vikunni skýran tilgang?“',
      a: '„…Ókei. Línuskútulíkanið handa Geirþrúði. Ég nefndi það ekki fyrr af því ég vildi ekki láta það hljóma væmið — en mig dauðlangar að sjá svipinn á henni þegar hún stendur fullkláruð í hillunni.“',
      clue: '⚓ Síðasti séns á Kjarnaverkefni: Línuskútulíkanið (Andleg vídd / kjarnamerking).',
      mood: 'anxious',
      replies: [
        { tier: 'good', label: '„Takk fyrir að segja mér frá því — það hljómar mjög dýrmætt.“', trust: 2, mood: 'thinking', resp: '„Ekki segja ‚dýrmætt‘, það hljómar eins og bæklingur. En tíminn er knappur.“', fb: '✓ +2% Traust — Hlýtt svar, en opnaði ekki verkefnið.' },
        { tier: 'wrong', label: '„Það er líklega of seint í vikunni til að bæta því við núna.“', trust: -4, mood: 'gruff', resp: '„Já, einmitt… ég hefði átt að halda kjafti.“', fb: '⚠️ -4% Traust — Lokaði á síðasta tækifærið.' },
        { tier: 'best', label: '„Það er aldrei of seint þegar það skiptir þig máli — tökum línuskútuna inn í seinni hluta vikunnar með réttri uppsetningu!“', trust: 7, mood: 'interested', resp: '„…Takk. Ég kem með hana næst — og við klárum þessa skútu fyrir Geirþrúði.“', fb: '✓ +7% Traust — Þú opnaðir Kjarnaverkefni Gunnars á lokametrunum!', reveals: [{ type: 'role' }, { type: 'value' }] },
        { tier: 'very_wrong', label: '„Við þurfum bara að skila tölum til yfirmannsins núna, ekki persónulegum verkefnum.“', trust: -12, mood: 'gruff', resp: '„Færibandið í hnotskurn. Hrein vitleysa.“', fb: '⚠️ -12% Traust — Færibandspressa kæfði neistann.' }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 13. OPINN ENDIR & SÖGUSENUR MILLI DAGA (Dagar 1–7)
  // --------------------------------------------------------------------------
  opinnEndirLinur: {
    vol:  ['Ég fann aftur viljann til að gera hlutina almennilega.', 'ég veit ekki hvort hann endist þegar á reynir heima.'],
    pat:  ['Dagarnir fengu fastari takt og Geirþrúður er ánægðari.', 'ég veit ekki hvort kvöldstoppið heldur þegar þrjóskan vaknar.'],
    comm: ['Ég sagði Steini hreint út hvernig bekkurinn á að vera.', 'ég á enn eftir að láta verkin tala á verkstæðinu.'],
    proc: ['Ég kann að skipta einhendum verkum niður í stað þess að rembast eins og auli.', 'þrjóskan nær mér enn stundum.'],
    mot:  ['Hægri höndin ræður við helvíti mikið þegar hluturinn situr fastur.', 'einhenda vinnan tekur enn sinn toll.'],
    env:  ['Þvingan og stammottan breyttu borðinu mínu.', 'ég veit ekki hvort verkstæðið breytist jafn hratt og ég vil.']
  },
  opinnEndir: (S) => {
    const { gott, ovist } = opinnEndirVal(S);
    return {
      isGraduation: true,
      lines: [
        { sp: 'GUNNAR (41 • LOKADAGUR)', cls: '', mood: 'thinking', text: `„Jæja, ${S.playerName}. Þessir sjö dagar eru búnir og ég ætla ekki að gráta yfir því.“` },
        { sp: '🗜️ VINNUÞVINGAN Á BORÐINU', cls: '', mood: 'thinking', text: '(Gunnar klappar á vinnuþvinguna á borðinu með þurru, rólegu augnaráði eins og maður sem metur veðrið fyrir brottför.)' },
        { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: `„${gott} En ${ovist}“` },
        { sp: 'GUNNAR (41)', cls: '', mood: 'interested', text: '„Ég skal allavega viðurkenna eitt: þú varst ekki alveg jafnmikil tímasóun og ég hélt. Og Geirþrúður verður ánægð að sjá að ég hélt út alla vikuna.“' }
      ],
      choices: [{ label: '„Kúrsinn er þinn, Gunnar. Gangi þér vel áfram.“ ▶', finishGrad: true, gold: true }]
    };
  },

  getFollowUpScene: (S) => {
    const p = S.playerName;
    const dIdx = Math.max(0, Math.min(5, (S.day || 1) - 1));
    const introsByOutcome = {
      relapse: [
        `„Þetta var algjör steypa í dag, ${p}. Hlutirnir runnu til, ég fór í flumbrugang og ég er skapillur.“`,
        `„Allt of mikið blaður og þrengsli í dag, ${p} — ég missti róina við borðið.“`,
        `„Óskipulagða borðið og þrjóskan mín fóru saman í klessu í dag, ${p}. Algjör aulaskapur.“`,
        `„Ég rembdist of lengi án undirbúnings og sprengdi kæluventilinn, ${p}.“`,
        `„Pressan frá Steini sat í mér allan daginn og allt fór yfir strikið, ${p}.“`,
        `„Andskotinn, ekki svona skell rétt fyrir lokadaginn, ${p} — þreytan tók völdin.“`
      ],
      zone_win: [
        `„Jæja, ${p}. Þetta var bara helvíti gott. Ég kem heim í góðu skapi og Geirþrúður fær frið fyrir nöldri í kvöld.“`,
        `„Við héldum kúrs þrátt fyrir hávaðann, ${p}. Svona á að vinna.“`,
        `„Hreint, skýrt og ekkert rugl í dag, ${p}. Þetta gekk eins og smurð vél.“`,
        `„Með réttum undirbúningi rann þetta í gegn, ${p}. Þú kannt greinilega eitthvað fyrir þér.“`,
        `„Létum efasemdirnar hans Steins ekki slá okkur út af laginu, ${p}. Traust vakt.“`,
        `„Þrátt fyrir lítinn svefn hélt ég taktinum allan daginn, ${p}. Nú klárum við þetta.“`
      ],
      win: [
        `„Þetta gekk bara ágætlega í dag, ${p}. Þegar maður festir hlutina fyrst þá sparast bæði tími og skap.“`,
        `„Róleg og skýr vakt í dag, ${p} — engin vitleysa.“`,
        `„Þetta gekk í réttri röð í dag, ${p}. Ekkert flýti, ekkert vesen.“`,
        `„Þegar borðið er rétt stillt þá virkar þetta, ${p}. Einfalt mál.“`,
        `„Við kláruðum daginn af festu, ${p}. Ég get ekki kvartað — þó ég reyni.“`,
        `„Traustur dagur, ${p}. Nú er bara lokahöndin eftir.“`
      ],
      engagement: [
        `„Við kláruðum ekki allt sem lá fyrir í dag, ${p}, en ekkert fór í klessu og ég sprengdi ekki vélina.“`,
        `„Þungt rými í dag, ${p}, en ég stoppaði í tíma áður en ég fór í flumbrugang.“`,
        `„Ekki 100% afköst á blaði, ${p} — en hrein vinnubrögð án bakslags.“`,
        `„Hlutirnir gengu hægar í dag, ${p}, en ég lét skapið ekki hlaupa með mig.“`,
        `„Erfiður dagur, ${p}, en ég stóð hann af mér.“`,
        `„Lítil orka eftir svefnleysið, ${p}, en ég kláraði á mínum hraða án aulagangs.“`
      ],
      safe_fail: [
        `„Þetta var nú í rólegra lagi í dag, ${p}… við erum ekki hér til að drekka kaffi og horfa á klukkuna.“`,
        `„Við fórum mjög varlega í dag, ${p} — ég veit ekki hvort þetta hreyfir nálinni mikið.“`,
        `„Dálítið flatt, ${p}. Við megum taka meira á því næst.“`,
        `„Enginn skellur í dag, ${p}, en heldur lítil vinna unnin.“`,
        `„Of varlegt, ${p} — við þurfum meiri kraft ef þetta á að skila sér.“`,
        `„Aðeins of létt rétt fyrir lokadaginn, ${p}. Setjum meiri þunga í næsta dag.“`
      ]
    };
    const pool = introsByOutcome[S.lastOutcome] || introsByOutcome.win;
    const outcomeIntro = pool[dIdx] || pool[0];

    if (S.fuScene === 'day1_geirthrudur') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: '„Ég skal segja þér það eins og er: ég vildi ekki sjá þennan stað. En Geirþrúður horfði á mig yfir morgunkaffinu, lagði höndina á mína og sagði: ‚Gunnar, gerðu þetta fyrir mig.‘“' },
          { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: '(Hann ræskir sig og allur hörkusvipurinn hverfur í eina sekúndu.) „Þegar hún segir þetta svona þá er leiknum lokið. Ég myndi ganga berfættur yfir hraun fyrir hana — þannig að ég sit víst hér. En ef þú segir henni að ég hafi sagt þetta þá verður allt brjálað.“' }
        ],
        choices: S.lastOutcome === 'relapse' ? [
          { label: '„Ég skal bara létta allt næst svo þú þurfir ekkert að taka á.“', trust: -3, mood: 'thinking', resp: '„Ég er ekki kominn hingað í sumarfrí — ég vil alvöru vinnu á skynsamlegu álagi.“' },
          { label: '„Þú hefur rétt fyrir þér — við fórum of hratt yfir í dag. Við virðum mörkin og stillum uppsetninguna betur næst.“', trust: 5, unlockTraits: true, mood: 'thinking', resp: `„Gott að þú viðurkennir það, ${p}. Stillum þetta betur næst.“` },
          { label: '„Við höfum bara sjö daga hérna — stundum verður maður bara að bíta á jaxlinn.“', trust: -12, mood: 'gruff', resp: '„Bíta á jaxlinn án festinga? Þannig brjóta aular allt sem þeir snerta.“' },
          { label: '„Það er skiljanlegt að þú sért svekktur eftir þennan dag — hvað í uppsetningunni brást helst?“', trust: 4, unlockTraits: true, mood: 'thinking', resp: '„Of þung byrjun og ekkert fest. Við lögum það næst.“' }
        ] : [
          { label: '„Þú þarft ekkert að hafa áhyggjur — þetta verður allt eins og áður fljótlega.“', trust: -3, mood: 'gruff', resp: '„Hættu þessum tómum loforðum. Höndin vex ekki aftur — gefðu mér lausnir sem virka núna.“' },
          { label: '„Góð aðlögun og festingar eru ekki uppgjöf — þau eru vélvirkjavit sem heldur sjálfstæðinu.“', trust: 8, vol: 3, mood: 'interested', resp: '„Loksins einhver með hausinn skrúfaðan rétt á. Förum yfir næsta skref.“' },
          { label: '„Við verðum bara að keyra hraðar áfram til að ná markmiðunum á tíma.“', trust: -10, vol: -4, mood: 'gruff', resp: '„Flýtir með eina hönd er bara ávísun á slys.“' },
          { label: '„Það heyrist hvað Geirþrúður skiptir þig miklu máli. Hvað viltu laga fyrst við vinnuaðstöðuna?“', trust: 7, env: 3, mood: 'happy', resp: '„Hún er allt fyrir mig. Lögum festingarnar fyrst svo ég geti eldað handa henni án þess að eldhúsið fari á hvolf.“' }
        ]
      };
    }

    if (S.fuScene === 'day2_steinn') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: '📞 STEINN (VERKSTJÓRI)', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'other', sender: 'STEINN', mood: 'thinking',
            text: 'Sæll Gunnar! Við erum að endurskipuleggja vélabekkinn og flokkunarverkefnin hérna á verkstæðinu. Ég vildi heyra hljóðið í þér — heldurðu í alvörunni að einhend uppsetning borgi sig?' },
          { sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'thinking',
            text: 'Sæll Steinn… ég er enn að venjast þessu og það tekur lengri tíma en áður.' },
          { sp: '📞 STEINN (VERKSTJÓRI)', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'other', sender: 'STEINN', mood: 'thinking',
            text: 'Það er einmitt það sem ég óttast — við höfum ekki efni á að bekkurinn tefjist bara út af einhverju vafstri og sérlausnum.' },
          { sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'anxious',
            text: 'Já… iðjuþjálfinn minn segir að þvinga og bakki geti hjálpað, en ég veit ekki hvort þú nennir að breyta bekknum.' },
          { sp: '📞 STEINN (VERKSTJÓRI)', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'other', sender: 'STEINN', mood: 'thinking',
            text: 'Ég þarf bara að sjá hagnýta lausn sem virkar áður en ég fer að breyta verkstæðinu. Heyrumst síðar í vikunni.' },
          { sp: 'GUNNAR (LEGGUR Á)', cls: '', peer: false, mood: 'gruff', text: `„Heyrðirðu hvernig ég hljómaði, ${p}?! Eins og einhver vælandi lærlingur að biðjast afsökunar! Steinn er góður karl en hann er þrjóskur eins og asni þegar hann sér ekki teikningu.“` }
        ],
        choices: [
          { label: '„Kannski hefur hann rétt fyrir sér — verkstæði er erfitt fyrir einhenda vinnu.“', trust: -10, vol: -4, addPressureCurse: true, mood: 'anxious', resp: '„Jæja… þá ertu jafn {vitlaus|vitlaus|vitlaust} og hann.“' },
          { label: '„Sýndu honum staðreyndir en ekki afsakanir: við æfum einhenda uppsetningu sem sannar sig í verki.“', trust: 10, vol: 4, unlockTraits: true, mood: 'interested', resp: '„Nákvæmlega! Þegar ég legg teikningu og prufu á borðið hjá Steini þá þegir hann strax.“' },
          { label: '„Segðu honum bara að hann sé ósanngjarn og láttu hann eiga sig.“', trust: -6, mood: 'gruff', resp: '„Rífast við verkstjórann yfir síma? Það gera bara aular.“' },
          { label: '„Byrjum á því að æfa flokkunina í rólegheitum hér svo lausnin sé pottþétt áður en þú hringir aftur.“', trust: 6, copm: 0.4, addPressureCurse: true, unlockTraits: true, mood: 'interested', resp: '„Skynsamlegt — þótt ég þoli illa þegar menn efast um mig.“' }
        ]
      };
    }

    if (S.fuScene === 'day3_mat_dinner') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: '„Ég prófaði stammottuna og festinguna heima um daginn og eldaði fisk handa Geirþrúði. Potturinn hreyfðist ekki um millimetra. Þegar hún kom heim úr vinnunni og fann matarlyktina kyssti hún mig á kinnina og brosti eins og sól.“' },
          { sp: 'GUNNAR (41)', cls: '', mood: 'interested', text: '(Hann ræskir sig strax og reynir að setja upp harðan svip.) „Þannig að… já. Þessi motta er ekki algjört drasl. Það er bara verkfræði.“' }
        ],
        choices: [
          { label: '„Gott mál, en við verðum að auka hraðann ef við ætlum að klára á tíma.“', trust: -9, mood: 'gruff', resp: '„Ég var rétt búinn að gleðja konuna mína og strax kemur þú með skeiðklukkuna.“' },
          { label: '„Nákvæmlega! Þegar umhverfið er vel aðlagað spararðu kraft fyrir það sem skiptir máli.“', trust: 8, env: 4, unlockTraits: true, mood: 'interested', resp: '„Rétt. Þú lætur borðið vinna fyrir þig í stað þess að berjast við það eins og bjáni.“' },
          { label: '„Þú ættir bara að sleppa því að elda heima og kaupa tilbúinn mat.“', trust: -3, mood: 'thinking', resp: '„Gefa Geirþrúði einhvern örbylgjumat í plastbakka?! Ekki á meðan ég anda.“' },
          { label: '„Frábært hjá þér — festum líka rólega kvöldrútínu svo þú haldir jöfnum takti.“', trust: 7, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Góð hugmynd — þá næ ég líka að sitja með henni í stofunni á kvöldin.“' }
        ]
      };
    }

    if (S.fuScene === 'day4_workshop_rhythm') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: '„Ég fór út í bílskúr um daginn og raðaði öllum verkfærunum hægra megin við borðið. Geirþrúður kíkti inn með kaffibolla og sagði að skúrinn hefði aldrei verið svona snyrtilegur síðan við keyptum húsið.“' },
          { sp: 'GUNNAR (41)', cls: '', mood: 'interested', text: '„Ég er ekki eins hraður og áður — en í fyrsta sinn í marga mánuði leið mér ekki eins og gesti á mínu eigin verkstæði.“' }
        ],
        choices: [
          { label: '„Gott mál — þá geturðu örugglega unnið helmingi lengur næst.“', trust: -6, mood: 'gruff', resp: '„Ofkeyra mig strax aftur? Ég hélt að þú værir {klárari|klárari|klárara} en það.“' },
          { label: '„Þú endurheimtir stjórnina á þínu eigin rými — það skiptir miklu meira en hraði.“', trust: 9, env: 3, vol: 2, unlockTraits: true, mood: 'interested', resp: '„Alveg rétt. Rétt borð og skýr röð vinna flýtinn í hvert skipti.“' },
          { label: '„Þetta er góð æfing fyrir símtalið við Stein — þú veist núna nákvæmlega hvað virkar.“', trust: 8, comm: 3, unlockTraits: true, mood: 'interested', resp: '„Já. Nú hef ég eitthvað alvöru á borðinu þegar ég hringi í hann.“' },
          { label: '„Gleymum samt ekki að kerfið horfir líka á tölurnar.“', trust: -9, mood: 'gruff', resp: '„Kerfið getur átt sínar tölur. Ég vinn fyrir mitt fólk, ekki eyðublöð.“' }
        ]
      };
    }

    if (S.fuScene === 'day5_steady') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: `„Tveir dagar eftir á Færibandinu, ${p} — og næst hringi ég sjálfur í Stein og legg einhendu uppsetninguna á borðið hjá honum.“` },
          { sp: 'GUNNAR (41)', cls: '', mood: 'anxious', text: '„Ég ætla ekki að hljóma eins og einhver aumingi að biðja um greiða. Hverju á ég að halda fast í í símtalinu?“' }
        ],
        choices: [
          { label: '„Haltu þig við staðreyndirnar og lausnina — engar afsakanir, bara verkleg vinnubrögð.“', trust: 9, comm: 3, pat: 2, unlockTraits: true, mood: 'interested', resp: '„Rétt. Teikning, þvinga og bakki — ekkert kjaftæði.“' },
          { label: '„Verndaðu hvíldina í kvöld svo hausinn sé skýr í símtalinu næst.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: '„Skynsamlegt. Ég loka skúrnum snemma og borða með Geirþrúði í kvöld.“' },
          { label: '„Viltu ekki bara bíða með að tala við hann þangað til þú ert búinn hér?“', trust: -5, mood: 'thinking', resp: '„Fresta málunum? Það gera bara gungur.“' },
          { label: '„Segðu honum bara að þú komir í fulla vinnu strax svo þú haldir starfinu.“', trust: -11, mood: 'gruff', resp: '„Ljúga að verkstjóranum og slasa mig aftur? Geirþrúður myndi drepa mig.“' }
        ]
      };
    }

    if (S.fuScene === 'day4_model') {
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'thinking', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: `„Veistu af hverju þessi línuskúta skiptir mig svona miklu máli, ${p}? Geirþrúður elskar gamlar skútur — faðir hennar var á einni slíkri. Ég lofaði henni þessu líkani fyrir slysið, og þegar ég sé skrokkinn mjakast áfram í þvingunni finn ég að ég get enn staðið við orð mín.“` },
          { sp: 'GUNNAR (41)', cls: '', mood: 'interested', text: '„Ég þarf enga vorkunn. Ég þarf bara að geta staðið við það sem ég lofa konunni minni.“' }
        ],
        choices: [
          { label: '„Þá ættirðu bara að sitja og klára alla skútuna í einni lotu í kvöld!“', trust: -5, mood: 'anxious', resp: '„Ef ég sit fram á nótt og flýti mér þá skemmi ég skrokkinn — og Geirþrúður verður fúl yfir svefnleysinu.“' },
          { label: '„Þetta er kjarninn í því sem við erum að gera — að virða verkleg gildi þín og byggja upp örugga getu.“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: '„…Takk fyrir að skilja það án þess að gera neitt væl úr því.“' },
          { label: '„Höldum áfram í skýrum og rólegum lotum svo nákvæmnin haldist alla leið.“', trust: 8, mot: 3, unlockTraits: true, mood: 'interested', resp: '„Sammála. Vönduð vinna skilar bestu skútunni.“' },
          { label: '„Gaman að heyra, en gleymum ekki að kerfið horfir líka á tölurnar.“', trust: -8, mood: 'gruff', resp: '„Skítt með kerfið og tölurnar. Það er skrifstofubull.“' }
        ]
      };
    }

    if (S.fuScene === 'day5_call_back') {
      const advDone = (S.advocacyDone || []).includes('adv_steinn');
      const talpunktar = (typeof efTalpunktar === 'function' ? efTalpunktar('day5_call_back') : [])
        .map(text => ({ sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'interested', text }));
      const steinnReply = advDone
        ? 'Heyrðu Gunnar… þú ert enn mesti naglinn á þessu verkstæði. Þetta með þvinguna og bakkann er hrein snilld — við setjum þetta upp á bekknum áður en þú kemur.'
        : 'Nú… jæja, þetta hljómar nú öllu betur en ég hélt. Komdu með teikninguna í næstu viku og við prófum þetta á bekknum.';
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: '„Geirþrúður klappaði mér á öxlina í morgun og sagði: ‚Hringdu bara í þennan þrjóska karl, Gunnar.‘ Svo ég tók teikninguna og hringdi sjálfur í Stein. Svona fór það:“' },
          { sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'thinking',
            text: 'Sæll Steinn. Hættum að giska — ég er með teikninguna af vélabekknum fyrir framan mig og ætla að segja þér hvernig þetta virkar.' },
          { sp: '📞 STEINN (VERKSTJÓRI)', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'other', sender: 'STEINN', mood: 'thinking',
            text: 'Sæll Gunnar — ertu kominn með eitthvað sem kostar ekki bara tafir á gólfinu?' },
          ...talpunktar,
          { sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'interested',
            text: 'Ein snöggfest vinnuþvinga og þrír flokkunarbakkar kosta minna en eitt skiptilyklasett og spara tíma fyrir alla á bekknum.' },
          { sp: '📞 STEINN (VERKSTJÓRI)', cls: 'peer', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'other', sender: 'STEINN', mood: 'interested',
            text: steinnReply },
          { sp: 'GUNNAR', cls: '', peer: true, phoneChat: true, phonePeer: 'STEINN', side: 'client', sender: 'GUNNAR', mood: 'happy',
            text: 'Flott, Steinn. Ég sendi þér málin í kvöld.' },
          { sp: 'GUNNAR (BROSIR RÓLEGA)', cls: '', peer: false, mood: 'happy', text: `„Engar ræður, bara staðreyndir á borðinu, ${p}. Og Steinn gat ekki sagt múkk.“` }
        ],
        choices: [
          { label: '„Þú hefðir átt að spyrja mig fyrst áður en þú ræddir við hann.“', trust: -7, mood: 'gruff', resp: '„Spyrja þig um leyfi til að hringja í verkstjórann minn?! Haltu þér á mottunni.“' },
          { label: '„Þú leystir þetta á þínum eigin fagaðferðum — frábær sigur!“', trust: 10, vol: 4, copm: 0.3, unlockTraits: true, mood: 'interested', resp: S.day >= 6 ? '„Nú er bara lokadagurinn eftir — klárum þetta almennilega.“' : '„Nú klárum við síðustu tvo dagana af festu.“' },
          { label: '„Frábært — höldum þessum skýru vinnureglum áfram þegar þú snýrð aftur í verkin.“', trust: 9, pat: 4, unlockTraits: true, mood: 'interested', resp: '„Já. Ekkert bull, bara góð vinnubrögð.“' },
          { label: '„Þá hlýturðu að geta farið í fullt álag strax í næstu viku!“', trust: -4, mood: 'anxious', resp: '„{Rólegur|Róleg|Rólegt} á bensíngjöfinni — byggjum upp taktinn rétt svo ég sprengi ekki vélina.“' }
        ]
      };
    }

    if (S.fuScene === 'day6_prep') {
      const modelLine = S.coreProjectDone
        ? '„Línuskútan er tilbúin handa Geirþrúði og bekkurinn hans Steins er kominn á teikningu. Hvað á að passa fyrir lokadaginn?“'
        : S.coreProjectUnlocked
        ? '„Í kvöld tek ég eina rólega lotu á línuskútunni og kem svo inn til Geirþrúðar á réttum tíma. Hvað myndirðu leggja áherslu á fyrir lokadaginn?“'
        : '„Hvað myndirðu leggja áherslu á fyrir lokadaginn svo við klárum þetta með sóma?“';
      return {
        lines: [
          { sp: 'GUNNAR (41)', cls: '', mood: S.lastOutcome === 'relapse' ? 'anxious' : 'interested', text: outcomeIntro },
          { sp: 'GUNNAR (41)', cls: '', mood: 'interested', text: `„Næst er síðasti dagurinn minn hér á Færibandinu, ${p}. Ég bjóst við viku af kjaftæði — en satt best að segja hefur þetta gert helvíti mikið gagn.“` },
          { sp: 'GUNNAR (41)', cls: '', mood: 'thinking', text: modelLine }
        ],
        choices: [
          { label: '„Látum þig meta hvað skiptir mestu máli fyrir þig og stillum upp áætlun á þínum forsendum!“', trust: 10, vol: 4, unlockTraits: true, mood: 'interested', resp: '„Gott mál. Sjáumst á lokadeginum — og þakka þér fyrir að tala við mig eins og mann.“' },
          { label: '„Verndum bara góða rútínu og hvíld í kvöld svo þú mætir vel undirbúinn næst.“', trust: 8, pat: 3, unlockTraits: true, mood: 'interested', resp: '„Skynsamlegt. Rólegt kvöld með Geirþrúði og skýr byrjun á lokadeginum.“' },
          { label: '„Passaðu bara að ná útskriftarviðmiðunum næst svo yfirmaðurinn verði sáttur.“', trust: -7, mood: 'gruff', resp: '„Mér gæti ekki verið meira sama um yfirmanninn þinn. Ég geri þetta fyrir mig og konuna mína.“' },
          { label: '„Ég skal bara ákveða allt fyrir þig svo þú þurfir ekkert að velta því fyrir þér.“', trust: -4, mood: 'thinking', resp: '„Nei takk — ég er alveg fær um að taka mínar eigin ákvarðanir.“' }
        ]
      };
    }

    // --- DAGUR 7: 3 ÚTSKRIFTARLOK (day7_grad) ---
    if (S.coreProjectDone) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'GUNNAR (41 • MEÐ LÍNUSKÚTUNA)', cls: '', mood: 'interested', text: `„Heyrðu ${p}… ég kom við hérna með línuskútuna áður en ég fer með hana heim til Geirþrúðar.“` },
          { sp: '⚓ TRÉLÍKAN AF LÍNUSKÚTU Á BORÐINU', cls: '', mood: 'interested', text: '(Gunnar setur trélíkanið varlega á borðið. Skrokkurinn er sléttur, mastrið þráðbeint og ekki einn einasti galli sjáanlegur.)' },
          { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: `„Ég skal viðurkenna eitt, ${p} — og ekki láta það stíga þér til höfuðs: þú ert ekki alveg eins mikill auli og ég hélt fyrsta daginn. Þú vorkenndir mér aldrei og kenndir mér að festa borðið. Geirþrúður grét næstum af gleði þegar hún sá skútuna í morgun. Takk fyrir mig.“` }
        ],
        choices: [
          { label: '🏆 „Til hamingju með gull-útskriftina, Gunnar — skilaðu kveðju til Geirþrúðar!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    if (S.coreProjectUnlocked) {
      return {
        isGraduation: true,
        lines: [
          { sp: 'GUNNAR (41 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt} ${p}… línuskútan er ekki alveg klár enn, en kjölurinn situr fastur í þvingunni og Geirþrúður er búin að ryðja plássi í hillunni.“` },
          { sp: '📐 TEIKNING AF EINHENDUM VÉLABEKK', cls: '', mood: 'interested', text: '(Gunnar leggur hreina teikningu af vinnubekknum með þvingu og flokkunarbökkum á borðið og kinkar kolli.)' },
          { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: `„Ég elda handa konunni minni án þess að allt fljúgi, Steinn er með á nótunum og ég þarf ekki að láta eins og aumingi. Þú skilaðir góðri vinnu, ${p}. Takk fyrir mig.“` }
        ],
        choices: [
          { label: '🎓 „Til hamingju með útskriftina, Gunnar — þú byggðir þetta upp sjálfur!“ ▶', finishGrad: true, gold: true }
        ]
      };
    }
    return {
      isGraduation: true,
      lines: [
        { sp: 'GUNNAR (41 • ÚTSKRIFTARDAGUR)', cls: '', mood: 'interested', text: `„{Sæll|Sæl|Sælt} ${p}… ég vildi bara þakka þér almennilega áður en ég slepp út af þessu Færibandi.“` },
        { sp: '📐 ÁÆTLUN FYRIR VÉLABEKK & HEIMILI', cls: '', mood: 'interested', text: '(Gunnar leggur teikningu af einhendum vinnubekk og kvöldtaktinum á borðið.)' },
        { sp: 'GUNNAR (41)', cls: '', mood: 'happy', text: `„Þú talaðir við mig eins og mann, ekki eins og bilaða vél. Pottarnir haldast kjurrir, Steinn hlustaði og — ekki segja henni það — en Geirþrúður hafði alveg rétt fyrir sér þegar hún sendi mig hingað. Takk, ${p}.“` }
      ],
      choices: [
        { label: '🎓 „Til hamingju með útskriftina, Gunnar — gangi þér vel á þínum forsendum!“ ▶', finishGrad: true, gold: true }
      ]
    };
  }
};
