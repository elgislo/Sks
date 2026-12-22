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
  // Bráðabirgða: aðeins `svar`; leiðirnar og lokalínan nota almennan texta úr enablement_text.js.
  undirskref: {
    arnar_ballet: [
      {
        texti: '[VANTAR TEXTA] Mæta í salinn',
        svar: '[VANTAR TEXTA] „Að mæta í salinn. Það var staðurinn sjálfur, hver gæti séð mig þar.“',
        linsa: 'env',
        sart: true,
        merki: '[VANTAR TEXTA] Merki: mæta í salinn'
      },
      {
        texti: '[VANTAR TEXTA] Standa við stöngina',
        svar: '[VANTAR TEXTA] „Það gekk alveg.“',
        linsa: 'person',
        merki: '[VANTAR TEXTA] Merki: standa við stöngina'
      },
      {
        texti: '[VANTAR TEXTA] Halda takti',
        svar: '[VANTAR TEXTA] „Takturinn var fínn.“',
        linsa: 'occ',
        merki: '[VANTAR TEXTA] Merki: halda takti'
      },
      {
        texti: '[VANTAR TEXTA] Mjúk lending',
        svar: '[VANTAR TEXTA] „Lendingin var allt í lagi.“',
        linsa: 'occ',
        merki: '[VANTAR TEXTA] Merki: mjúk lending'
      }
    ]
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.0b, skref 7). Snið eins og hjá Jónasi (sjá jonas/enablement.js
  // og kafla 5 í mechanic_plan.md). Bráðabirgða: stuttur texti sem textaspjallið skrifar upp á nýtt.
  hugsanir: {
    _almennt: {
      tegundir: [
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: '[VANTAR TEXTA] Hnéð er að gróa. Eymsli eru hluti af því.',
          hugsanir: ['[VANTAR TEXTA] „Hnéð fer aftur.“', '[VANTAR TEXTA] „Eitt rangt skref og allt er búið.“'] },
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: '[VANTAR TEXTA] Það sem liðið hugsar breytir ekki því sem þú getur.',
          hugsanir: ['[VANTAR TEXTA] „Strákarnir hlæja að mér.“', '[VANTAR TEXTA] „Allir halda að ég sé búinn.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: '[VANTAR TEXTA] Nýtt markmið er ekki ósigur.',
          hugsanir: ['[VANTAR TEXTA] „Til hvers ef ég spila aldrei aftur?“', '[VANTAR TEXTA] „Þetta er bara tímasóun.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '[VANTAR TEXTA] „Ef ég er ekki handboltamaður, hver er ég þá?“',
        stadreynd: '[VANTAR TEXTA] Íþróttamaðurinn í þér hverfur ekki þó að greinin breytist.' },
      byrja: '[VANTAR TEXTA] „Hausinn á mér hættir aldrei.“',
      nadi: '[VANTAR TEXTA] „…Já. Kannski.“',
      kjarniNadi: '[VANTAR TEXTA] „…Ég er ekki neitt án boltans.“',
      kjarniStodvud: '[VANTAR TEXTA] „…Ég er enn íþróttamaður. Bara öðruvísi.“',
      stodvud: ['[VANTAR TEXTA] „Ókei. Það er satt.“', '[VANTAR TEXTA] „Hmm. Já.“'],
      ekki: '[VANTAR TEXTA] „Ha? Það var ekki það.“',
      anda: '[VANTAR TEXTA] „…Inn. Og út.“',
      lok: {
        1: '[VANTAR TEXTA] „Eitthvað af þessu er farið.“',
        2: '[VANTAR TEXTA] „Það stærsta er farið. Það munar um það.“',
        3: '[VANTAR TEXTA] „Ég get tekið eitt skref í einu.“'
      }
    }
  },

  // Samstarf: vogaskálin (1.0b, skref 8). skylda = fasta verkið á morgun (bara álag; null ef
  // ekkert). verk = verkin sem hægt er að setja á daginn (mest 6): id = stutt lykill, texti = heiti á
  // spilinu, alag/ahugi = heiltölur (hvíld hefur neikvætt álag), hjarta: true = það sem skiptir
  // honum mestu (nákvæmlega eitt), segir = þegar það fer á daginn, tekid = þegar það er tekið af
  // (valfrjálst). plass = laus pláss (valfrjálst, annars 3). lok: 3 = árangur 3, thungt/lett = vogin
  // hallar, hjarta = í jafnvægi en ♥ vantar ({verk} = heiti ♥-verksins).
  // Tölurnar: með ♥-verkinu ganga aðeins um 3 af 10 samsetningum upp (sjá tölurnar hjá Jónasi).
  // Bráðabirgða: stuttur texti kóðaspjallsins (sömu tölur og hjá Jónasi). Textaspjallið skrifar.
  vogin: {
    skylda: { texti: '[VANTAR TEXTA] Æfingar hjá sjúkraþjálfara', alag: 3, ahugi: 0 },
    verk: [
      { id: 'ballett', texti: '[VANTAR TEXTA] Ballettími', hjarta: true, alag: 5, ahugi: 4,
        segir: '[VANTAR TEXTA] „Já! Loksins eitthvað sem ég hlakka til.“',
        tekid: '[VANTAR TEXTA] „Ha? Á ballettinn að fara út?“' },
      { id: 'leikur', texti: '[VANTAR TEXTA] Horfa á handboltaleik', alag: 1, ahugi: 3,
        segir: '[VANTAR TEXTA] „Gaman að sjá strákana.“' },
      { id: 'raekt', texti: '[VANTAR TEXTA] Lyftingar í ræktinni', alag: 3, ahugi: 2,
        segir: '[VANTAR TEXTA] „Ég get tekið vel á því.“' },
      { id: 'elda', texti: '[VANTAR TEXTA] Elda kvöldmat', alag: 2, ahugi: 1,
        segir: '[VANTAR TEXTA] „Ókei, eitthvað fljótlegt.“' },
      { id: 'ganga', texti: '[VANTAR TEXTA] Róleg ganga', alag: 1, ahugi: 2,
        segir: '[VANTAR TEXTA] „Róleg… ókei.“' },
      { id: 'hvild', texti: '[VANTAR TEXTA] Hvíld eftir hádegi', alag: -2, ahugi: 0,
        segir: '[VANTAR TEXTA] „Hvíld? Ég er ekki þreyttur.“' }
    ],
    byrja: '[VANTAR TEXTA] „Ég vil gera fullt á morgun.“',
    tekid: '[VANTAR TEXTA] „Ókei, sleppum því.“',
    lok: {
      3: '[VANTAR TEXTA] „Þetta er dagur sem ég ræð við. Og hlakka til.“',
      thungt: '[VANTAR TEXTA] „Ég keyri bara í gegnum það.“',
      lett: '[VANTAR TEXTA] „Þetta er alltof rólegt.“',
      hjarta: '[VANTAR TEXTA] „Allt í lagi. En ballettinn bíður.“'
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
    virtur: '[VANTAR TEXTA] „Við stóðum við samninginn í dag.“',
    brotinn: '[VANTAR TEXTA] „Samningurinn hélt ekki alveg í dag.“'
  }
};
