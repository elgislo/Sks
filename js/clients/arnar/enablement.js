// ============================================================================
// ARNAR — TEXTI NÝJA EFLINGARTÍMANS (js/clients/arnar/enablement.js)
// Hleðst á eftir arnar/data.js. Snið: mechanic_plan.md, kafli 5.
// Textaspjallið skrifar textann. Línur með merkinu úr kafla 2 eru bráðabirgðatexti.
// Skref 2 notar `mynstur` og `hlusta`, skref 3 `samstarf`, `vidbrogd` og `samningur`.
// Skref 4 notar `undirskref` og `hindranir`, skref 5 `aefing` (Málsvörn).
// ============================================================================
CLIENT_ARNAR.enablement = {
  // Fornöfn (eflingartíminn setur þau inn í texta): nf = hann/hún, thf = hann/hana, thgf = honum/henni,
  // ef = hans/hennar
  fornofn: { nf: 'hann', thf: 'hann', thgf: 'honum', ef: 'hans' },

  // Gamla mynstrið (1.6): Arnar grípur. Hann framkvæmir aðgerð sjálfur án þess að spyrja.
  mynstur: {
    tegund: 'gripur',
    heiti: '[VANTAR TEXTA] Heiti mynstursins',
    hnappur: 'Bíddu aðeins, hægjum á',
    gerist: [
      '[VANTAR TEXTA] „Komdu, ég tek þetta bara!“',
      '[VANTAR TEXTA] „Ekkert hik, keyrum á þetta!“'
    ],
    stoppad: [
      '[VANTAR TEXTA] „…Já, já. Ég veit. Hægt.“',
      '[VANTAR TEXTA] „…Okei. Skoðum þetta fyrst.“'
    ]
  },

  // Valskjárinn: það sem Arnar segir þegar hann bendir á vandamál (passar við allar þrjár spurningarnar)
  hlusta: {
    adapt: '„Þetta var ekkert mál, sko! Ennn ég held að eitthvað hafi rifnað í hnénu…“',
    coach: '„Ég veit að ég á að róa mig! AF HVERJU GET ÉG EKKI RÓAÐ MIG?“',
    collab: '„Á morgun. Ég á bara tvo gíra! Á MILLJÓN eða sófinn. Mig vantar eitthvað þar á milli.“',
    advocate: '„Bergur… Hvað er að mér? ÉG Á VÖLLINN! En þegar að ég tala við Berg… Hvað get ég gert?!“'
  },

  // Samstarf (1.9): fyrir hvert COPM-markmið (eða spil). heilagt = óskin sem Arnar gefur ekki eftir.
  // Bráðabirgða: fyrsta COPM-markmiðið er heilagt. Textaspjallið ákveður og skrifar línurnar.
  // {osk} = heiti óskarinnar.
  samstarf: {
    ar_walk: {
      heilagt: true,
      heilagtLina: '[VANTAR TEXTA] „Gangan er mín. Hana tek ég ekki af borðinu.“',
      raunveruleg: '[VANTAR TEXTA] „Ég vil bara finna að ég sé á leiðinni til baka.“'
    }
  },

  // Aðlaga (1.0b). Snið: sjá jonas/enablement.js (linsa, sart, svar, leidir, rettSkyring, merki, takk).
  // Ballettinn hefur aðeins `svar` og `merki`; leiðirnar og lokalínan nota almennan texta úr enablement_text.js.
  undirskref: {
    // Stýrður göngutúr (COPM-markmiðið ar_walk). Verkið var vandinn
    ar_walk: [
      { texti: 'Reima skóna', linsa: 'person',
        svar: '„Ekkert mál. Ég reimaði þá eins og fyrir úrslitaleik.“' },
      { texti: 'Leggja af stað', linsa: 'env',
        svar: '„Fínt. Fyrstu mínúturnar voru alveg rólegar.“' },
      {
        texti: 'Ganga í 15 mínútur',
        linsa: 'occ',
        sart: true,
        svar: '„Þetta! Fimmtán mínútur í einu er of langt fyrir mig. Eftir fimm mínútur gleymi ég mér og er kominn á FULLT. Hnéð var orðið heitt áður en ég fattaði það.“',
        leidir: {
          occ: { n: 'Þrjár stuttar lotur', d: 'Gangan verður þrisvar fimm mínútur með stoppi á milli. Hann gleymir sér ekki á fimm mínútum.' },
          env: { n: 'Slétt leið', d: 'Hann gengur slétta leið án brekku. Hjálpar aðeins, en hann gleymir sér jafnt eftir fimm mínútur.' },
          person: { n: 'Muna að hægja á', d: 'Kenna honum að minna sig á að hægja á. Hjálpar aðeins, en eftir fimm mínútur er hann búinn að gleyma því.' }
        },
        rettSkyring: 'fimmtán mínútur í einu voru of langar fyrir hann: verkið var vandinn',
        merki: 'Þrjár stuttar lotur',
        takk: '„Fimm mínútur… stopp… fimm mínútur. Það er eins og leikhlé! ÞAÐ get ég!“'
      },
      { texti: 'Koma heim og kæla hnéð', linsa: 'person',
        svar: '„Ég setti ís á hnéð. Það hjálpaði.“' }
    ],
    arnar_ballet: [
      {
        texti: 'Mæta í salinn',
        svar: '„Að mæta í salinn! Gluggar út um allt og hver sem er gat séð mig. Ég FRAUS, sko!“',
        linsa: 'env',
        sart: true,
        merki: 'Tími þegar salurinn er rólegur'
      },
      {
        texti: 'Standa við stöngina',
        svar: '„Stöngin? Ekkert mál! Ég hélt í hana eins og bikarinn!“',
        linsa: 'person',
        merki: 'Góður stuðningur'
      },
      {
        texti: 'Halda takti',
        svar: '„TAKTURINN VAR GEGGJAÐUR! Einn, tveir, þrír… og ég fór ekki einu sinni of hratt!“',
        linsa: 'occ',
        merki: 'Hægari taktur'
      },
      {
        texti: 'Mjúk lending',
        svar: '„Lendingin var mjúk eins og smjör! Hnéð sagði ekki orð.“',
        linsa: 'occ',
        merki: 'Mjúkar lendingar'
      }
    ]
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.0b, skref 7). Snið eins og hjá Jónasi (sjá jonas/enablement.js
  // og kafla 5 í mechanic_plan.md). Bráðabirgða: stuttur texti sem textaspjallið skrifar upp á nýtt.
  hugsanir: {
    // „Get þetta ekki“ (eftir bakslag). 3 stig → Ég get tekið eitt skref
    curse_doubt: {
      tegundir: [
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: 'Bakslag er algengt í endurhæfingu og þýðir ekki að allt sé ónýtt.',
          hugsanir: ['„Hvað ef hnéð gefur sig aftur?“', '„Eitt rangt skref og allt er búið.“', '„Ég eyðilagði allt í dag.“'] },
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: 'Álit annarra ræður ekki hvað þú getur.',
          hugsanir: ['„Strákarnir hlæja að mér.“', '„Allir halda að ég sé búinn.“', '„Ég er bara meiddi gaurinn núna.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Hægari leið er líka leið áfram.',
          hugsanir: ['„Til hvers ef ég spila aldrei aftur?“', '„Þetta er bara tímasóun.“', '„Ég byrja alltaf aftur á núlli.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ef ég er ekki handboltamaður, hver er ég þá?“',
        stadreynd: 'Þú ert meira en ein íþrótt.' },
      byrja: '„Ég er að reyna að slaka á! EN HAUSINN Á MÉR ER Í FRAMLENGINGU!“',
      nadi: '„…Æ. Þessi sat.“',
      kjarniNadi: '„…Án boltans er ég bara… ekkert.“',
      kjarniStodvud: '„…Ég er enn Arnar. Líka utan vallar.“',
      stodvud: ['„Ókei… það er reyndar rétt.“', '„Já! VEL VARIÐ!“'],
      ekki: '„Ha? Nei, það var ekki það sem ég var að hugsa!“',
      anda: '„…Inn. Og út. …Má ég fara hraðar? Nei. Ókei.“',
      lok: {
        1: '„Eitthvað af þessu er farið. En það er enn hávaði þarna inni.“',
        2: '„Púff. Þetta var ERFITT! En það versta er farið.“',
        3: '„Get þetta ekki?… Nei. Ég get tekið EITT skref. Rólega.“'
      }
    },
    // Ytri pressa (byrjunarhindrun og eftir fyrsta símtalið við Berg). 3 stig → Skýr mörk
    curse_pressure: {
      tegundir: [
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: 'Bergur getur verið stoltur af þér þótt þú spilir ekki strax.',
          hugsanir: ['„Bergur verður svo svekktur.“', '„Strákarnir eru búnir að mála borða.“', '„Kapteinninn á að vera á vellinum.“'] },
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Endurhæfing eftir krossbandsslit tekur oft marga mánuði, og það er eðlilegt.',
          hugsanir: ['„Ég er búinn að vera allt of lengi frá.“', '„Tímabilið klárast án mín.“', '„Ég ætti að vera kominn lengra.“'] },
        { takn: 'tilgangur', nafn: 'SKYLDA', stadreynd: 'Það er hægt að segja nei við Berg og þykja samt vænt um hann.',
          hugsanir: ['„Ég get ekki sagt nei við Berg.“', '„Hann hefur staðið með mér síðan ég var sextán.“', '„Ef ég mæti ekki er ég að bregðast liðinu.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Alvöru kapteinn harkar af sér.“',
        stadreynd: 'Að hlusta á líkamann er hluti af því að vera góður íþróttamaður.' },
      byrja: '„Ég heyri í Bergi… ‚ÚR STÁLI, ARNAR!‘ Hann er í hausnum á mér!“',
      nadi: '„…Æ. Kannski á ég bara að harka þetta af mér.“',
      kjarniNadi: '„…Kapteinn á kantinum er enginn kapteinn.“',
      kjarniStodvud: '„…Ég er ekki úr stáli. Og það er allt í lagi.“',
      stodvud: ['„Ókei… það er reyndar rétt.“', '„Já! VEL VARIÐ!“'],
      ekki: '„Ha? Nei, það var ekki það sem ég var að hugsa!“',
      anda: '„…Inn. Og út. …Má ég fara hraðar? Nei. Ókei.“',
      lok: {
        1: '„Pressan er minni. En ég heyri enn í Bergi.“',
        2: '„Bergur má vera spenntur. Hann ræður ekki hnénu á mér.“',
        3: '„Ytri pressa… nei. SKÝR MÖRK! Það er nýja leikkerfið mitt.“'
      }
    },
    // Efi (iðjuþjálfinn missti Traust). 3 stig → Opið samtal
    curse_efi: {
      tegundir: [
        { takn: 'folk', nafn: 'FÓLK', stadreynd: 'Það má segja iðjuþjálfanum þegar eitthvað er ekki rétt.',
          hugsanir: ['„Þú hlustar ekki frekar en hinir.“', '„Ég átti ekki að segja þér neitt.“', '„Næst segi ég bara ‚ekkert mál‘.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Endurhæfing gengur best þegar þú segir hvað virkar og hvað ekki.',
          hugsanir: ['„Gerir þetta eitthvað fyrir hnéð?“', '„Ég ætti frekar að vera í ræktinni.“', '„Þetta er ekki alvöru æfing.“'] },
        { takn: 'hradi', nafn: 'HRAÐI', stadreynd: 'Það má biðja um aðra leið ef þessi hentar ekki.',
          hugsanir: ['„Þetta er allt of hægt fyrir mig.“', '„Ég nenni ekki þessu dúlli.“', '„Ég er handboltamaður, ekki sjúklingur.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég brosi bara og segi ÆÐISLEGT. Það er auðveldast.“',
        stadreynd: 'Hreinskilið svar hjálpar meira en peppað já.' },
      byrja: '„HAHA, ekkert mál, sko! …Eða. Eitthvað sat í mér í dag.“',
      nadi: '„…Gleymdu þessu. ALLT Í FÍNU!“',
      kjarniNadi: '„…ÆÐISLEGT. Allt æðislegt. Eins og alltaf.“',
      kjarniStodvud: '„…Ókei. Mér fannst þetta ekki geggjað í dag. Þarna. Ég sagði það.“',
      stodvud: ['„Ókei… það er reyndar rétt.“', '„Já! VEL VARIÐ!“'],
      ekki: '„Ha? Nei, það var ekki það sem ég var að hugsa!“',
      anda: '„…Inn. Og út. …Má ég fara hraðar? Nei. Ókei.“',
      lok: {
        1: '„Ég er aðeins rólegri. En ég er ekki alveg sannfærður.“',
        2: '„Það var gott að segja þetta upphátt. Án peppsins.“',
        3: '„Opið samtal! Ekkert pepp, bara sannleikurinn. Það er líka liðsvinna.“'
      }
    },
    // Aðrar hindranir (t.d. Óreiðukast) fá þennan texta
    _almennt: {
      tegundir: [
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: 'Eymsli þýða ekki alltaf að eitthvað sé að rifna.',
          hugsanir: ['„Hvað ef hnéð gefur sig aftur?“', '„Eitt rangt skref og allt er búið.“'] },
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: 'Álit annarra ræður ekki hvað þú getur.',
          hugsanir: ['„Strákarnir hlæja að mér.“', '„Allir halda að ég sé búinn.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Hægari leið er líka leið áfram.',
          hugsanir: ['„Til hvers ef ég spila aldrei aftur?“', '„Þetta er bara tímasóun.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ef ég er ekki handboltamaður, hver er ég þá?“',
        stadreynd: 'Þú ert meira en ein íþrótt.' },
      byrja: '„Ég er að reyna að slaka á! EN HAUSINN Á MÉR ER Í FRAMLENGINGU!“',
      nadi: '„…Æ. Þessi sat.“',
      kjarniNadi: '„…Án boltans er ég bara… ekkert.“',
      kjarniStodvud: '„…Ég er enn Arnar. Líka utan vallar.“',
      stodvud: ['„Ókei… það er reyndar rétt.“', '„Já! VEL VARIÐ!“'],
      ekki: '„Ha? Nei, það var ekki það sem ég var að hugsa!“',
      anda: '„…Inn. Og út. …Má ég fara hraðar? Nei. Ókei.“',
      lok: {
        1: '„Eitthvað af þessu er farið. En það er enn hávaði þarna inni.“',
        2: '„Púff. Þetta var ERFITT! En það versta er farið.“',
        3: '„Heyrirðu þetta? Þögn. Í HAUSNUM Á MÉR!“'
      }
    }
  },

  // Samstarf: vogaskálin (1.0b, skref 8). skylda = fasta verkið á morgun (bara álag; null ef
  // ekkert). verk = verkin sem hægt er að setja á daginn (mest 6): id = stutt lykill, texti = heiti á
  // spilinu, alag/ahugi = heiltölur (hvíld hefur neikvætt álag), hjarta: true = það sem skiptir
  // honum mestu (nákvæmlega eitt), segir = þegar það fer á daginn, tekid = þegar það er tekið af
  // (valfrjálst). plass = laus pláss (valfrjálst, annars 3). lok: 3 = árangur 3, thungt/lett = vogin
  // hallar, hjarta = í jafnvægi en ♥ vantar ({verk} = heiti ♥-verksins).
  // Tölurnar: með hverju ♥ ganga nákvæmlega 3 af 10 samsetningum upp (skylda talin með).
  vogin: {
    skylda: { texti: 'Æfingar fyrir hnéð', alag: 3, ahugi: 0 },
    // ♥-verkið eftir stöðu leiksins (kjarnaverkefnið eða COPM-markmið). Með hverju ♥ ganga 3 af 10 upp.
    hjartaVerk: {
      arnar_ballet: { texti: 'Ballettími', alag: 5, ahugi: 4,
        segir: '„JÁ!!“',
        tekid: '„Ha? Á BALLETTINN að fara á bekkinn?!“' },
      ar_walk: { texti: 'Göngutúr með stoppi', alag: 2, ahugi: 3,
        segir: '„Fimm mínútur, stopp, fimm mínútur. LEIKHLÉ!“',
        tekid: '„Ég fer bara út að hlaupa í staðinn… djók! …Hálfdjók.“' },
      ar_knee: { texti: 'Mjúk liðkun fyrir hnéð', alag: 2, ahugi: 1,
        segir: '„Mjúk liðkun. Ekkert 1000%. Ég lofa.“',
        tekid: '„Hnéð lifir það alveg af. …Er það ekki?“' },
      ar_sleep: { texti: 'Í rúmið fyrir miðnætti', alag: -1, ahugi: 2,
        segir: '„Síminn fer fram klukkan ellefu. ÚFF.“',
        tekid: '„Ég sef bara um helgina!“' },
      ar_hall: { texti: 'Mæta á æfingu sem liðsfélagi', alag: 1, ahugi: 4,
        segir: '„Á kantinum með skeiðklukku! Ég verð BESTI tímavörðurinn!“',
        tekid: '„Ókei… strákarnir sakna mín samt örugglega.“' },
      ar_bounds: { texti: 'Segja hreint út þegar ég er búinn', alag: 3, ahugi: 2,
        segir: '„Ég segi það bara hreint út. …Ókei, ég æfi mig fyrst.“',
        tekid: '„Það getur beðið. Allir eru svo spenntir núna.“' }
    },
    verk: [
      { id: 'leikur', texti: 'Horfa á handboltaleik', alag: 1, ahugi: 3,
        segir: '„Ég lofa að sitja kyrr! …Ég lofa að reyna.“' },
      { id: 'raekt', texti: 'Lyftingar í ræktinni', alag: 3, ahugi: 1,
        segir: '„Bara efri hlutinn! Hnéð fær að horfa á.“' },
      { id: 'ganga', copm: 'ar_walk', texti: 'Róleg ganga', alag: 2, ahugi: 2,
        segir: '„Róleg. Ganga. Ókei… ég get það.“' },
      { id: 'kikja', copm: 'ar_hall', texti: 'Kíkja á æfingu hjá strákunum', alag: 1, ahugi: 3,
        segir: '„Bara að kíkja! Ég sest á bekkinn og held kjafti. …Næstum.“' },
      { id: 'hvild', texti: 'Hvíld eftir hádegi', alag: -2, ahugi: 0,
        segir: '„Hvíld?! …Ókei. Leikhlé.“' },
      // Varaverk: kemur aðeins inn ef eitt verkanna hér að ofan víkur fyrir ♥
      { id: 'elda', texti: 'Elda kvöldmat', alag: 2, ahugi: 2,
        segir: '„Pasta. ALVÖRU KEPPNISMATUR!“' }
    ],
    byrja: '„Á morgun ætla ég að gera ALLT! Er það ekki planið?“',
    tekid: '„Ókei, út af með það!“',
    lok: {
      3: '„Hvorki á milljón né í sófanum. Þetta er gírinn sem mig vantaði!“',
      thungt: '„EKKERT MÁL! Ég keyri þetta bara í gegn! …Er það ekki?“',
      lett: '„Er þetta allt? Ég verð búinn með þetta fyrir hádegi!“',
      hjarta: '„Ókei. En {verk} situr þá á bekknum…“'
    }
  },


  // GAMALT (skref 4, ekki lengur í flæðinu). Fræða & þjálfa: Hindrunin talar (1.8). Fyrir hverja hindrun sem getur birst (Ytri pressa hér).
  // rett = staðreyndin sem svarar hugsuninni (byggð á glossary.js), rangt = hin.
  hindranir: {
    curse_pressure: {
      hugsanir: [
        {
          texti: '[VANTAR TEXTA] „Hugsun 1“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 1',
          rangt: '[VANTAR TEXTA] Röng staðreynd 1'
        },
        {
          texti: '[VANTAR TEXTA] „Hugsun 2“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 2',
          rangt: '[VANTAR TEXTA] Röng staðreynd 2'
        },
        {
          texti: '[VANTAR TEXTA] „Hugsun 3“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 3',
          rangt: '[VANTAR TEXTA] Röng staðreynd 3'
        }
      ],
      hugrekki: [
        '[VANTAR TEXTA] Hugrekki 1',
        '[VANTAR TEXTA] Hugrekki 2',
        '[VANTAR TEXTA] Hugrekki 3'
      ],
      spyrja: '[VANTAR TEXTA] „Það sem ég óttast í raun er …“',
      hlusta: '[VANTAR TEXTA] „…“'
    }
  },

  // Málsvörn: Æfingin (1.10). Farið er yfir fyrra símtal og næsta samtal undirbúið; hann talar
  // sjálfur fyrir sig og þriðji aðilinn er aldrei við borðið. Hvert atriði: simtal = senan sem farið
  // er yfir, fyrir = senan þar sem talpunktarnir heyrast (3 stig), skilyrdi = gildi í S (valfrjálst).
  // Málsvörnin býðst aðeins á milli þessara sena. kvidi = erfið setning úr símtalinu (bráðabirgða:
  // orðrétt úr símtalinu), eiginGott = hans orð, gott svar, eiginGallad = hans orð, gallað á hans hátt,
  // fyrirmynd = þín orð, seinna = línan sem hann segir í samtalinu síðar. samthykkt = svar hans þegar
  // hann samþykkir að taka málsvörnina (í stað acceptResp í data.js).
  aefing: {
    adv_bergur: [
      {
        // Farið yfir fyrsta símtal Bergs (Dagur 2); talpunktarnir heyrast í símtali 2 (day5_call_back)
        simtal: 'day2_bergur',
        fyrir: 'day5_call_back',
        // heiti og lysing = vandamálið á valskjá eflingartímans (1.0b)
        heiti: 'Símtalið við Berg',
        lysing: 'Bergur hringdi á Degi 2, svo glaður að fá Arnar aftur. Arnar lofaði að taka alvöru lotu.',
        samthykkt: '„…Ókei. Förum yfir þetta! Ég vil geta talað við Berg án þess að bogna!“',

        // Málsvörn: síminn á borðinu (1.8). Línurnar eru orðréttar úr day2_bergur í data.js.
        // seinna = talpunkturinn í day5_call_back (þegar það tekst), á eftir „HA?! En strákarnir …“ og
        // á undan „Bergur… Ég er ekki úr stáli …“. Án gæsalappa, eins og aðrar línur símtalsins þar.
        simtalid: {
          hinn: 'BERGUR',
          vid: 'Berg',
          lengd: '2:31',
          linur: [
            { hver: 'hinn', t: '„ARNAR MINN!! Ég sá þig á kantinum í dag og hjartað á mér tók KIPP! Kapteinninn minn er kominn aftur í húsið!!“' },
            {
              hver: 'hann',
              t: '„HAHAHA BLESSAÐUR BERGUR BERGUR!… Ég er samt bara á kantinum ennþá, sko… Krossbandið…“',
              betra: '„Sæll Bergur! Já, ég er á kantinum og verð þar í smá tíma. Krossbandið þarf tíma.“',
              vidbragd: '„Ég sagði ‚krossbandið…‘ og lét hann klára setninguna fyrir mig.“',
              seinna: 'Ég veit að þú vilt fá mig aftur, Bergur. Ég vil það líka. Þess vegna fer ég hægt.'
            },
            { hver: 'hinn', t: '„KROSSBANDIÐ, JÁ!! Ég reif liðþófa í Seoul ’88 og spilaði úrslitaleikinn með TEIP OG BROS! Þú ert sterkari en ég var! Strákarnir sakna þín! Komdu á morgun og taktu eina alvöru lotu með okkur! Ég skal standa við hliðina á þér allan tímann!“' },
            {
              hver: 'hann',
              t: '„…Já… ÓKEI! Ég tek eina lotu á morgun, Bergur!“',
              betra: '„Ég kem á morgun, Bergur, en ég spila ekki. Ég get tekið klukkuna og peppað strákana.“',
              vidbragd: '„Hann ætlaði að standa við hliðina á mér. En það er mitt hné sem tekur lotuna, ekki hans.“',
              seinna: 'Ég lofaði þér lotu síðast, og ég hefði ekki átt að gera það.'
            },
            { hver: 'hinn', t: '„ÞETTA ER STRÁKURINN MINN!! Ég er svo stoltur af þér, Arnar. Sjáumst á morgun!!“' }
          ],
          byrja: '„Ugh… ókei, spólum. Ég veit alveg hvar ég klikkaði.“',
          lok: {
            1: '„Ég veit ekki hvort ég næ að segja þetta við hann.“',
            2: '„Ég er betur undirbúinn en síðast. Ég finn það.“',
            3: '„Ég hringi sjálfur í Berg. Og ég veit nákvæmlega hvað ég segi.“'
          },
          ahrif: 'Í næsta símtali setur Arnar Bergi mörk.'
        },
        setningar: [
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Í Seoul ’88 mættum við sko ekki bara til að horfa á æfingu!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 1 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 1: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 1 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 1 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Strákarnir spyrja hvenær kapteinninn mæti almennilega aftur.“',
            eiginGott: '[VANTAR TEXTA] Góð lína 2 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 2: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 2 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 2 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Þú tekur alvöru lotu á morgun, er það ekki?“',
            eiginGott: '[VANTAR TEXTA] Góð lína 3 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 3: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 3 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 3 í símtalinu síðar'
          }
        ]
      },
      {
        // Ef símtal 2 misheppnaðist (S.bergurHeld === false): farið yfir það; talpunktarnir heyrast í símtali 3 (day6_prep)
        simtal: 'day5_call_back',
        fyrir: 'day6_prep',
        skilyrdi: { bergurHeld: false },
        heiti: 'Símtalið við Berg',
        lysing: 'Arnar hringdi sjálfur í Berg á Degi 5 en kom orðunum ekki út. Hann sagði „kannski“ og „ég skal sjá til“.',
        samthykkt: '„Ég klúðraði þessu. …Ókei, förum yfir það. Ég vil ekki segja ‚kannski‘ aftur.“',

        // Málsvörn: síminn á borðinu (1.8). Línurnar eru orðréttar úr misheppnaða day5_call_back í data.js.
        // seinna = talpunkturinn í day6_prep, á eftir „ARNAR!!! LOKADAGURINN Á MORGUN!!! …“ og á undan
        // „Bergur… bíddu. Ég get ekki spilað á mánudaginn …“. Án gæsalappa.
        simtalid: {
          hinn: 'BERGUR',
          vid: 'Berg',
          lengd: '0:47',
          linur: [
            {
              hver: 'hann',
              t: '„Sæll Bergur… ég ætlaði bara að segja að ég kem kannski ekki á fulla æfingu um helgina.“',
              betra: '„Sæll Bergur. Ég kem ekki á fulla æfingu um helgina. Hnéð er ekki tilbúið.“',
              vidbragd: '„‚Kannski.‘ Ég opnaði dyrnar fyrir hann sjálfur.“',
              seinna: 'Ekkert ‚kannski‘ í þetta sinn, Bergur.'
            },
            { hver: 'hinn', t: '„KANNSKI?! Arnar minn, ég er búinn að segja strákunum að kapteinninn mæti! Þeir ætla að hengja upp borða!! Ég trúi á þig, strákur!“' },
            {
              hver: 'hann',
              t: '„…Já, ég skil. Ég skal sjá til.“',
              betra: '„Það er geggjað að þeir vilji fá mig, Bergur. Ég kem og hvet þá, en ég spila ekki.“',
              vidbragd: '„Þeir ætla að hengja upp borða… og ég sagði ‚ég skal sjá til‘. Það þýðir já.“',
              seinna: 'Ég elska að þú trúir á mig. En þú verður líka að trúa mér þegar ég segi að hnéð sé ekki tilbúið.'
            }
          ],
          byrja: '„Fjörutíu og sjö sekúndur. Svo lengi var ég að bogna.“',
          lok: {
            1: '„Ég veit ekki hvort ég þori að tala við hann aftur.“',
            2: '„Næst segi ég ekki ‚kannski‘.“',
            3: '„Næst þegar hann hringir segi ég það skýrt. Ekkert ‚kannski‘.“'
          },
          ahrif: 'Þegar Bergur hringir næst stendur Arnar fastur á sínu.'
        },
        setningar: [
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Kannski?!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 1 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 1: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 1 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 1 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Strákarnir þurfa á þér að halda, Arnar!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 2 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 2: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 2 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 2 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Bergur á eftir að segja: Í Seoul ’88 sagði enginn „kannski“!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 3 í orðum Arnars',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 3: Arnar of harður',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 3 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 3 í símtalinu síðar'
          }
        ]
      }
    ]
  },

  // Almenn viðbrögð við borðið (Samstarf notar fullyrdaRett, fullyrdaRangt og leggjaTil)
  vidbrogd: {
    fullyrdaRett: ['[VANTAR TEXTA] „…Já. Hvernig vissirðu það?“'],
    fullyrdaRangt: ['[VANTAR TEXTA] „Nei. Það er ekki það.“'],
    leggjaTil: ['[VANTAR TEXTA] „…Allt í lagi. Aðeins minna þá.“']
  },

  // Lok næsta dags þegar samningsmiðinn var á spilaborðinu (Samstarf, 3 stig)
  samningur: {
    virtur: '„Við héldum samkomulagið í dag! Ekki á milljón, ekki í sófanum. Á MILLI!“',
    brotinn: '„Ókei… ég fór aðeins yfir. Á 1000%. Eins og alltaf. Fyrirgefðu.“'
  }
};
