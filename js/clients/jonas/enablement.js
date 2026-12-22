// ============================================================================
// JÓNAS — TEXTI NÝJA EFLINGARTÍMANS (js/clients/jonas/enablement.js)
// Hleðst á eftir jonas/data.js. Snið: mechanic_plan.md, kafli 5.
// Textaspjallið skrifar textann. Línur með merkinu úr kafla 2 eru bráðabirgðatexti.
// Nýi ramminn (skref 6) notar `fornofn`, `hlusta` (valskjárinn: „Hvað situr mest í þér?“) og
// `undirskref` (Aðlaga). `mynstur`, `samstarf`, `vidbrogd`, `samningur`, `hindranir` og `aefing`
// tilheyra gömlu leikjunum og verða endurskoðuð í skrefum 7–9.
// ============================================================================
CLIENT_JONAS.enablement = {
  // Fornöfn (eflingartíminn setur þau inn í texta): nf = hann/hún, thf = hann/hana, thgf = honum/henni,
  // ef = hans/hennar
  fornofn: { nf: 'hann', thf: 'hann', thgf: 'honum', ef: 'hans' },

  // Gamla mynstrið (1.6): Jónas felur. Hann snýr spili sem var komið upp aftur á hvolf.
  mynstur: {
    tegund: 'felur',
    heiti: 'Stoltið',
    hnappur: 'Bíddu, segðu mér meira',
    gerist: [
      '[VANTAR TEXTA] „Þetta er ekkert mál.“',
      '[VANTAR TEXTA] „Ég redda þessu, þetta er ekkert.“'
    ],
    stoppad: [
      '[VANTAR TEXTA] „…Ókei. Það var kannski meira en ég vildi viðurkenna.“',
      '[VANTAR TEXTA] „…Já. Allt í lagi. Það tók á.“'
    ]
  },

  // Valskjárinn: það sem Jónas segir þegar hann bendir á það sem situr mest í honum
  hlusta: {
    adapt: '„Þetta verk í dag. Það stakk í öxlina og ég vil vita af hverju.“',
    coach: '„Það er alltaf eitthvað sem stendur í vegi fyrir mér. Sama hvað ég reyni.“',
    collab: '„Ég er með langan to-do lista á morgun og ætla ekki að stytta hann.“',
    advocate: '„Símtalið við Gylfa. Ég er búinn að hugsa um það í allan dag.“'
  },

  // Samstarf (1.9): fyrir hvert COPM-markmið (eða spil). heilagt = óskin sem Jónas gefur ekki eftir.
  // Bráðabirgða: fyrsta COPM-markmiðið er heilagt. Textaspjallið ákveður og skrifar línurnar.
  // {osk} = heiti óskarinnar.
  samstarf: {
    cg_repairs: {
      heilagt: true,
      heilagtLina: '[VANTAR TEXTA] „Viðgerðirnar heima gef ég ekki eftir.“',
      raunveruleg: '[VANTAR TEXTA] „Í alvöru? Ég vil bara geta lagað hlutina heima sjálfur.“'
    }
  },

  // Aðlaga (1.0b, frumgerd_adlaga.html). Skref fyrir lykilspil (útvarpið og Heimilisviðgerð); önnur spil nota
  // almenn skref úr enablement_text.js. linsa = rétta leiðin fyrir skrefið: 'env' (breyta
  // umhverfinu) | 'occ' (breyta verkinu) | 'person' (kenna aðferð). sart: true = skrefið sem tók á.
  // svar = það sem hann segir þegar spurt er um skrefið; ef það tók á segir það AF HVERJU, og
  // útskýringin bendir á réttu leiðina (aldrei falið svar). leidir = lýsing hverrar leiðar fyrir
  // ÞETTA skref (n = heiti, d = hvað gerist; forsýnin sýnir það). rettSkyring = hvers vegna rétta
  // leiðin var rétt (lokaskjárinn, ef röng leið var valin). merki = sést á spilinu eftir 3 stig.
  // takk = það sem hann segir á 3 stigum.
  undirskref: {
    // Útvarpið hans afa (kjarnaverkefnið): umhverfið var vandinn
    jonas_radio: [
      { texti: 'Opna bakhliðina', linsa: 'occ',
        svar: '„Skrúfurnar voru stífar, en það var ekkert mál.“' },
      { texti: 'Finna bilunina', linsa: 'person',
        svar: '„Það tók langan tíma að finna hana. En það var hausinn sem þreyttist, ekki öxlin.“' },
      {
        texti: 'Lóða tenginguna',
        linsa: 'env',
        sart: true,
        svar: '„Þetta. Ég þurfti að halda lóðboltanum uppi og teygja mig langt inn í kassann. Þá stakk í öxlina.“',
        leidir: {
          env: { n: 'Útvarpið á hallandi stand', d: 'Útvarpið hallar að honum í olnbogahæð, svo hann þarf ekki að teygja sig inn í kassann.' },
          occ: { n: 'Lóða í styttri lotum', d: 'Ein tenging í einu og svo hlé. Hjálpar aðeins, en hann teygir sig enn.' },
          person: { n: 'Styðja olnbogann', d: 'Kenna honum að hvíla olnbogann á borðinu. Hjálpar aðeins, en kassinn er jafn djúpur.' }
        },
        rettSkyring: 'hann þurfti að teygja sig: umhverfið var vandinn',
        merki: 'Hallandi standur',
        takk: '„Hallandi standur… Af hverju datt mér þetta ekki í hug sjálfum?“'
      },
      { texti: 'Kveikja og prófa', linsa: 'occ',
        svar: '„Það var bara gaman. Ljósið í tíðniskífunni kviknaði!“' }
    ],
    // Heimilisviðgerð (COPM-markmiðið cg_repairs): að festa hillu. Verkið var vandinn
    cg_repairs: [
      { texti: 'Mæla og merkja fyrir götunum', linsa: 'occ',
        svar: '„Ekkert mál. Ég hef gert þetta hundrað sinnum.“' },
      {
        texti: 'Bora götin',
        linsa: 'occ',
        sart: true,
        svar: '„Þetta. Ég boraði öll sex götin í einum rykk. Eftir fjórða gatið var öxlin búin.“',
        leidir: {
          occ: { n: 'Bora í lotum', d: 'Tvö göt í einu og svo hlé. Öxlin fær hvíld áður en hún þreytist.' },
          env: { n: 'Léttari borvél', d: 'Minni vél sem er léttari í hendi. Hjálpar aðeins, en hann borar samt öll götin í einu.' },
          person: { n: 'Halda með báðum höndum', d: 'Kenna honum að styðja borvélina með vinstri hendi. Hjálpar aðeins, en sex göt í röð eru samt of mikið.' }
        },
        rettSkyring: 'hann boraði of mörg göt í einu: verkinu þurfti að skipta niður',
        merki: 'Borað í lotum',
        takk: '„Tvö göt og pása. Afi hefði sagt það sama: þolinmæði.“'
      },
      { texti: 'Skrúfa festingarnar í', linsa: 'env',
        svar: '„Skrúfvélin sá um það. Ekkert mál.“' },
      { texti: 'Leggja hilluna á', linsa: 'env',
        svar: '„Ég hafði hilluna í axlarhæð. Það gekk fínt.“' }
    ]
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.6). Lykill = hindrunarspil. Jónas getur fengið Óreiðukast,
  // Ytri pressu og „Get þetta ekki“; aðrar hindranir nota almenna textann (EF_TEXT.hugsanir).
  // tegundir = 1–3 tegundir hugsana (hver fær lit og braut eftir röð): takn = 'verkur' | 'hradi' |
  // 'tilgangur' | 'folk' | 'klukka' | 'sjalfsmynd', nafn = stutt heiti á spilinu, hugsanir = það sem
  // hindrunin sendir, stadreynd = staðreyndin sem stöðvar þær (regla 12). kjarni = kjarnatrúin.
  hugsanir: {
    // Óreiðukast (byrjunarhindrun). 3 stig → Skipulagt vinnusvæði
    curse_clutter: {
      tegundir: [
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Eitt horn í einu dugar.',
          hugsanir: ['„Það tekur heilan dag bara að taka til.“', '„Ég kemst aldrei í gegnum þetta allt.“', '„Ég eyði meiri tíma í að leita en að vinna.“'] },
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: 'Það sem er mest notað fer í axlarhæð.',
          hugsanir: ['„Ég þarf að teygja mig upp í hilluna.“', '„Kassinn er of þungur til að færa.“', '„Ég þarf að beygja mig eftir hverju einasta tóli.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Skipulag verður að venju með endurtekningu.',
          hugsanir: ['„Til hvers? Þetta fer aftur í drasl.“', '„Það sér þetta hvort sem er enginn.“', '„Ég tek til á morgun.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég var alltaf sá sem hafði allt á hreinu.“',
        stadreynd: 'Að aðlaga umhverfið er fagmennska, ekki uppgjöf.' },
      byrja: '„Skúrinn… ég veit ekki einu sinni hvar ég á að byrja.“',
      nadi: '„…Æ. Þetta er bara of mikið.“',
      kjarniNadi: '„…Kannski er ég bara orðinn einn af þeim sem láta allt drabbast niður.“',
      kjarniStodvud: '„…Já. Ég lagaði borðið, ekki sjálfan mig. Það er allt í lagi.“',
      stodvud: ['„Já… það er kannski rétt.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Eitthvað af þessu er farið. En það er enn drasl þarna.“',
        2: '„Það var erfitt. En stærsta hrúgan er farin.“',
        3: '„Óreiða… nei. Ég veit hvar allt á að vera.“'
      }
    },
    // Ytri pressa (eftir símtalið við Gylfa). 3 stig → Skýr mörk
    curse_pressure: {
      tegundir: [
        { takn: 'folk', nafn: 'FÓLK', stadreynd: 'Álit annarra ræður ekki hraða batans.',
          hugsanir: ['„Gylfi heldur að ég sé latur.“', '„Hann heldur að ég sé að slæpast.“', '„Allir halda að ég sé að gera mér þetta upp.“'] },
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Stigvaxandi endurkoma er líka endurkoma.',
          hugsanir: ['„Ég verð að svara fyrir vikulok.“', '„Ef ég mæti ekki á mánudaginn missi ég vinnuna.“', '„Það er enginn tími til að bíða.“'] },
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: 'Að harka yfir sársaukamörk tefur batann.',
          hugsanir: ['„Ég þrauka bara í gegnum verkina.“', '„Smá verkur drepur engan.“', '„Ég bít bara á jaxlinn.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Alvöru rafvirkjar láta ekki smá skrámur stoppa sig.“',
        stadreynd: 'Alvöru fagmaður fylgir öryggisreglum.' },
      byrja: '„Ég bíð bara eftir að síminn hringi aftur.“',
      nadi: '„…Hann hefur kannski rétt fyrir sér.“',
      kjarniNadi: '„…Kannski er ég bara ekki alvöru rafvirki lengur.“',
      kjarniStodvud: '„…Alvöru rafvirki fylgir reglunum. Það veit Gylfi líka.“',
      stodvud: ['„Já… það er kannski rétt.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Pressan er minni. En hún er þarna enn.“',
        2: '„Ég heyri enn í Gylfa. En hann ræður ekki ferðinni.“',
        3: '„Ytri pressa… nei. Ég set mörkin.“'
      }
    },
    // „Get þetta ekki“ (eftir bakslag). 3 stig → Ég get tekið eitt skref
    curse_doubt: {
      tegundir: [
        { takn: 'verkur', nafn: 'VERKUR', stadreynd: 'Verkur er ekki alltaf merki um skaða.',
          hugsanir: ['„Öxlin gæti gefið sig hvenær sem er.“', '„Hvað ef ég ofreyni mig?“', '„Ég finn til bara við tilhugsunina.“', '„Það á eftir að stinga aftur.“'] },
        { takn: 'hradi', nafn: 'HRAÐI', stadreynd: 'Hægari vinna er aðlögun, ekki mistök.',
          hugsanir: ['„Ég er orðinn svo hægur.“', '„Ég næ aldrei upp fyrri hraða.“', '„Allt tekur tvöfalt lengri tíma.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Lítill hluti er líka árangur.',
          hugsanir: ['„Af hverju að byrja ef ég klára aldrei?“', '„Þetta skiptir hvort sem er engu máli.“', '„Til hvers að reyna?“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ef ég get ekki unnið eins og áður, hver er ég þá?“',
        stadreynd: 'Hlutverk geta breyst án þess að hverfa.' },
      byrja: '„Ég veit ekki af hverju ég er að reyna þetta.“',
      nadi: '„…Æ. Þetta situr í mér.“',
      kjarniNadi: '„…Kannski er ég bara ekki neitt lengur.“',
      kjarniStodvud: '„…Já. Ég er enn rafvirki. Bara að vinna öðruvísi.“',
      stodvud: ['„Já… það er kannski rétt.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Hluti af þessu er farinn. En það er eitthvað þarna enn.“',
        2: '„Það var erfitt. En það stærsta er farið.“',
        3: '„Get þetta ekki… nei. Ég get tekið eitt skref.“'
      }
    }
  },

  // Samstarf: vogaskálin (1.7). skylda = fasta verkið á morgun (bara álag). hjartaVerk = ♥-verkið,
  // lyklað eftir kjarnaverkefni (spil) eða COPM-markmiði: leikurinn velur kjarnaverkefnið ef það er
  // opið og ekki búið, annars nýjasta COPM-markmiðið, og sama ♥ kemur ekki aftur fyrr en hin hafa
  // komið (enablement_vogin.js). verk = hin verkin; copm = verkið er sama COPM-markmið og víkur ef það
  // er ♥ (þá kemur næsta verk í listanum inn). alag/ahugi: hvert ♥ er stillt svo 3 af 10 samsetningum
  // með því gangi upp (munur mest 1). lok.hjarta = í jafnvægi en ♥ vantar.
  vogin: {
    skylda: { texti: 'Æfingar fyrir öxlina', alag: 3, ahugi: 0 },
    hjartaVerk: {
      jonas_radio: { texti: 'Laga útvarpið', alag: 5, ahugi: 4,
        segir: '„Já. Það er það sem ég vil.“',
        tekid: '„Ha? Á útvarpið að bíða enn einn daginn?“' },
      cg_repairs: { texti: 'Heimilisviðgerð', alag: 5, ahugi: 4,
        segir: '„Loksins. Það er búið að bíða allt of lengi.“',
        tekid: '„Ha? Á viðgerðin að bíða enn einn daginn?“' },
      cg_bench: { texti: 'Vinnuborðið í skúrnum', alag: 4, ahugi: 3,
        segir: '„Já. Allt á sinn stað, í axlarhæð.“',
        tekid: '„Borðið bíður þá bara… Aftur.“' },
      cg_morning: { texti: 'Morgunrútína', alag: 2, ahugi: 2,
        segir: '„Góður morgunn gerir allan daginn betri.“',
        tekid: '„Jæja, ókei. Ég geri þá bara eitthvað um morguninn.“' },
      cg_cook: { texti: 'Elda kvöldmat', alag: 3, ahugi: 2,
        segir: '„Alvöru kvöldmatur. Ekki bara Dominos.“',
        tekid: '„Dominos þá. Aftur.“' },
      cg_walk: { texti: 'Kvöldganga', alag: 2, ahugi: 2,
        segir: '„Smá loft. Það hreinsar hausinn.“',
        tekid: '„Ég fer þá ekkert út á morgun.“' },
      cg_boundaries: { texti: 'Hitta vin í kaffi', alag: 3, ahugi: 3,
        segir: '„Það er langt síðan ég hitti einhvern.“',
        tekid: '„Ókei. Það bíður þá bara.“' }
    },
    verk: [
      { id: 'nagranni', texti: 'Kíkja á rafmagnið hjá nágrannanum', alag: 1, ahugi: 3,
        segir: '„Það er gott að vera til gagns aftur.“' },
      { id: 'skur', copm: 'cg_bench', texti: 'Vinnuborðið í skúrnum', alag: 3, ahugi: 2,
        segir: '„Það þarf að gerast einhvern tímann.“' },
      { id: 'elda', copm: 'cg_cook', texti: 'Elda kvöldmat', alag: 2, ahugi: 1,
        segir: '„Ókei. Eitthvað einfalt.“' },
      { id: 'ganga', copm: 'cg_walk', texti: 'Kvöldganga', alag: 1, ahugi: 2,
        segir: '„Smá loft. Fínt.“' },
      { id: 'hvild', texti: 'Hvíld eftir hádegi', alag: -2, ahugi: 0,
        segir: '„Hvíld? Ég er ekki gamall maður.“' },
      // Varaverk: kemur aðeins inn ef eitt verkanna hér að ofan er ♥
      { id: 'versla', texti: 'Versla í matinn', alag: 2, ahugi: 2,
        segir: '„Ísskápurinn er alltaf tómur hvort sem er.“' }
    ],
    byrja: '„Ég er með langan to-do lista fyrir morgundaginn. Og ég ætla að koma þessu öllu fyrir.“',
    tekid: '„Fínt. Það fer þá á listann fyrir hinn daginn.“',
    lok: {
      3: '„Ókei. Þetta er dagur sem ég ræð við. Og hlakka til.“',
      thungt: '„Ég ræð alveg við þetta. …Held ég.“',
      lett: '„Þetta er ekki dagur, þetta er frí. Ég gæti gert meira.“',
      hjarta: '„Þannig ekkert sem skiptir mig máli? …Allt í lagi.“'
    }
  },

  // GAMALT (skref 4, ekki lengur í flæðinu). Fræða & þjálfa: Hindrunin talar (1.8).
  // rett = staðreyndin sem svarar hugsuninni (byggð á glossary.js), rangt = hin.
  hindranir: {
    curse_clutter: {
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
    adv_gylfi: [
      {
        // Farið yfir fyrsta símtal Gylfa (Dagur 2); talpunktarnir heyrast þegar Jónas hringir sjálfur (day5_call_back)
        simtal: 'day2_gylfi',
        fyrir: 'day5_call_back',
        // heiti og lysing = vandamálið á valskjá eflingartímans (1.0b)
        heiti: 'Símtalið við Gylfa',
        lysing: 'Gylfi hringdi á Degi 2 og vill fá Jónas aftur á gólfið. Jónas gaf eftir í símtalinu.',
        samthykkt: '„…Já. Ég vil ekki að hann tali mig niður aftur.“',

        // Málsvörn: síminn á borðinu (1.8). Línur Gylfa og fyrstu tvö svör Jónasar eru orðrétt úr
        // day2_gylfi í data.js; „…Já. Heyrumst.“ er viðbót (í senunni leggur hann bara á).
        // seinna = talpunkturinn í day5_call_back, á eftir „ert þú þá loksins tilbúinn …?“ og á
        // undan „Nei, ekki 100% …“. Án gæsalappa, eins og aðrar línur símtalsins þar.
        simtalid: {
          hinn: 'GYLFI',
          vid: 'Gylfa',
          lengd: '1:48',
          linur: [
            { hver: 'hinn', t: '„Blessaður Jónas! Heyrðu, það er allt á hvolfi hérna á verkstæðinu — tvö stór verkefni og okkur vantar mann á gólfið.“' },
            {
              hver: 'hann',
              t: '„Sæll Gylfi… ég er nú bara rétt nýbyrjaður í endurhæfingunni hérna á Færibandinu. Öxlin er enn mjög stíf.“',
              betra: '„Sæll Gylfi. Ég er í endurhæfingu og hún gengur vel. Ég mæti þegar öxlin er tilbúin.“',
              vidbragd: '„…Ég byrjaði á því að biðjast afsökunar. Á því að vera meiddur.“',
              seinna: 'Endurhæfingin gengur vel, Gylfi. En ég mæti á mínum hraða.'
            },
            { hver: 'hinn', t: '„Ertu ekki búinn að hvíla þig í fjóra mánuði? Maður getur ekki setið á bekknum endalaust.“' },
            {
              hver: 'hann',
              t: '„Iðjuþjálfinn minn segir að ég megi ekki lyfta þungu yfir axlarhæð strax — annars fari allt til baka.“',
              betra: '„Ég lyfti ekki þungu yfir axlarhæð strax. Það er mín ákvörðun, annars fer allt til baka.“',
              vidbragd: '„…Ég notaði þig sem skjöld. En það var ég sem vildi segja þetta.“',
              seinna: 'Ég hef ekki verið að hvíla mig. Ég lyfti ekki yfir axlarhæð strax, og það er mín ákvörðun.'
            },
            { hver: 'hinn', t: '„Ja, alvöru rafvirkjar láta ekki smá skrámur stoppa sig! Ég þarf samt að vita fyrir vikulok hvort þú ætlir að vera með okkur eða ekki.“' },
            {
              hver: 'hann',
              t: '„…Já. Heyrumst.“',
              betra: '„Alvöru rafvirkjar fylgja öryggisreglum. Ég læt þig vita fyrir vikulok hvað ég get.“',
              vidbragd: '„Ég lagði bara á. Og hann hélt að hann hefði unnið.“',
              seinna: 'Og alvöru rafvirkjar fylgja öryggisreglum.'
            }
          ],
          byrja: '„Ég vil helst ekki heyra þetta símtal aftur. …En allt í lagi.“',
          lok: {
            1: '„Ég heyrði þetta. Ég veit bara ekki hvort ég næ að segja það sjálfur.“',
            2: '„Ég er betur undirbúinn en síðast.“',
            3: '„Ég hringi sjálfur í hann. Ég veit hvað ég ætla að segja.“'
          }
        },
        setningar: [
          {
            kvidi: '[VANTAR TEXTA] „Gylfi á eftir að segja: Okkur vantar mann á gólfið.“',
            eiginGott: '[VANTAR TEXTA] Góð lína 1 í orðum Jónasar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 1: Jónas gerir lítið úr því',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 1 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 1 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Gylfi á eftir að segja: Ertu ekki búinn að hvíla þig í fjóra mánuði?“',
            eiginGott: '[VANTAR TEXTA] Góð lína 2 í orðum Jónasar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 2: Jónas gerir lítið úr því',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 2 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 2 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Gylfi á eftir að segja: Alvöru rafvirkjar láta ekki smá skrámur stoppa sig!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 3 í orðum Jónasar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 3: Jónas gerir lítið úr því',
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

  // Lok næsta dags þegar samkomulagsmiðinn var á spilaborðinu (Samstarf, 3 stig)
  samningur: {
    virtur: '„Heyrðu, planið bara heppnaðist. Ekki hélt ég að ég myndi segja það.“',
    brotinn: '„Planið heppnaðist ekki alveg í dag. Ég tók of mikið að mér… Aftur.“'
  }
};
