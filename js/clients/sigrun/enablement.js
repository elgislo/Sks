// ============================================================================
// SIGRÚN — TEXTI NÝJA EFLINGARTÍMANS (js/clients/sigrun/enablement.js)
// Hleðst á eftir sigrun/data.js. Snið: mechanic_plan.md, kafli 5.
// Textaspjallið skrifar textann. Línur með merkinu úr kafla 2 eru bráðabirgðatexti.
// Skref 2 notar `mynstur` og `hlusta`, skref 3 `samstarf`, `vidbrogd` og `samningur`.
// Skref 4 notar `undirskref` og `hindranir`, skref 5 `aefing` (Málsvörn).
// ============================================================================
CLIENT_SIGRUN.enablement = {
  // Fornöfn (eflingartíminn setur þau inn í texta): nf = hann/hún, thf = hann/hana, thgf = honum/henni,
  // ef = hans/hennar
  fornofn: { nf: 'hún', thf: 'hana', thgf: 'henni', ef: 'hennar' },

  // Gamla mynstrið (1.6): Sigrún víkur. Hún tekur sitt eigið spil af borðinu og setur aðra framar.
  mynstur: {
    tegund: 'vikur',
    heiti: '[VANTAR TEXTA] Heiti mynstursins',
    hnappur: 'Hvað vilt þú?',
    gerist: [
      '[VANTAR TEXTA] „Æi, þetta skiptir ekki máli. Hugsum frekar um hina.“',
      '[VANTAR TEXTA] „Ég get alveg beðið með þetta.“'
    ],
    stoppad: [
      '[VANTAR TEXTA] „…Ég? Ég veit það ekki. Kannski þetta.“',
      '[VANTAR TEXTA] „…Allt í lagi. Þetta skiptir mig máli.“'
    ]
  },

  // Valskjárinn: það sem Sigrún segir þegar hún bendir á vandamál (passar við allar þrjár spurningarnar)
  hlusta: {
    adapt: '„Þetta í dag… það tók meira á en ég vil viðurkenna. Fyrirgefðu, það er kjánalegt.“',
    coach: '„Æi… þessi tilfinning að ég sé bara löt. Hún fer ekki.“',
    collab: '„Morgundagurinn. Ég veit að ég á eftir að segja já við öllu… það er bara það sem ég geri.“',
    advocate: '„Gróa… Ég baðst afsökunar á því að vera veik og hef ekki hætt að hugsa um það.“'
  },

  // Samstarf (1.9): fyrir hvert COPM-markmið (eða spil). heilagt = óskin sem Sigrún gefur ekki eftir.
  // Bráðabirgða: fyrsta COPM-markmiðið er heilagt. Textaspjallið ákveður og skrifar línurnar.
  // {osk} = heiti óskarinnar.
  samstarf: {
    sg_rest: {
      heilagt: true,
      heilagtLina: '[VANTAR TEXTA] „Hvíldarstundin mín… hana vil ég halda.“',
      raunveruleg: '[VANTAR TEXTA] „Ég vil eina stund sem er bara fyrir mig.“'
    }
  },

  // Aðlaga (1.5). Snið: sjá jonas/enablement.js (linsa, sart, svar, leidir, rettSkyring, merki, takk).
  undirskref: {
    // Hvíldarstund ein í næði (COPM-markmiðið sg_rest). Umhverfið var vandinn
    sg_rest: [
      { texti: 'Hella upp á kaffi', linsa: 'occ',
        svar: '„Ekkert mál. Ég helli upp á kaffi fyrir alla, oft á dag.“' },
      { texti: 'Loka hurðinni', linsa: 'env',
        svar: '„Það var skrítið. En ég gerði það.“' },
      {
        texti: 'Sitja í þögn',
        linsa: 'env',
        sart: true,
        svar: '„Þetta. Síminn pípti og unglingarnir bönkuðu. Ég stóð upp í hvert skipti.“',
        leidir: {
          env: { n: 'Síminn fram og miði á hurðina', d: 'Síminn fer fram í eldhús og miði fer á hurðina: „Í hvíld í 20 mínútur.“ Enginn truflar.' },
          occ: { n: 'Styttri hvíld', d: 'Hvíldin verður fimm mínútur. Hjálpar aðeins.' },
          person: { n: 'Leyfa því að bíða', d: 'Kenna henni að anda og leyfa símanum að pípa. Hjálpar aðeins, en truflanirnar halda áfram.' }
        },
        rettSkyring: 'truflanirnar komu utan frá: umhverfið var vandinn',
        merki: 'Miði á hurðinni',
        takk: '„Miði á hurðina… Unglingarnir verða hissa. En þau lifa það af.“'
      },
      { texti: 'Fara aftur fram', linsa: 'occ',
        svar: '„Það var allt í lagi. Ég var meira að segja aðeins rólegri.“' }
    ],
    // Handritið í skúffunni (kjarnaverkefnið). Verkið var vandinn
    sigrun_book: [
      { texti: 'Sækja stílabókina', linsa: 'env',
        svar: '„Það var ekkert mál. Hún var þar sem ég skildi við hana.“' },
      { texti: 'Finna stund', linsa: 'occ',
        svar: '„Ég skrifaði á meðan hinir horfðu á sjónvarpið. Það gekk.“' },
      {
        texti: 'Byrja að skrifa',
        linsa: 'occ',
        sart: true,
        svar: '„Þetta. Ég ætlaði að skrifa heilan kafla í einu kvöldi. Það var allt of mikið, ég komst ekki einu sinni af stað.“',
        leidir: {
          occ: { n: 'Minna í einu', d: 'Bara ein lítil sena í tíu mínútur, ekki heill kafli. Nógu lítið til að byrja.' },
          env: { n: 'Rólegur staður', d: 'Hún skrifar þar sem enginn truflar. Hjálpar aðeins, en kaflinn er jafn langur.' },
          person: { n: 'Hvetja sig áfram', d: 'Kenna henni að segja við sjálfa sig „ég get þetta“. Hjálpar aðeins, en kaflinn er jafn langur.' }
        },
        rettSkyring: 'hún ætlaði sér of mikið í einu: verkið var vandinn',
        merki: 'Ein sena í einu',
        takk: '„Bara ein sena… Það get ég alveg, {elsku vinur|elsku vinkona|elskan mín}.“'
      },
      { texti: 'Skrifa áfram', linsa: 'person',
        svar: '„Þegar ég var byrjuð gleymdi ég öllu. Það var yndislegt.“' }
    ]
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.6). Lykill = hindrunarspilið. Snið eins og hjá Jónasi.
  hugsanir: {
    // Ytri pressa (byrjunarhindrun og eftir símtalið við Gróu). 3 stig → Skýr mörk
    curse_pressure: {
      tegundir: [
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: 'Það sem Gróa gerði á sínum tíma segir ekkert um þína heilsu núna.',
          hugsanir: ['„Gróa heldur að ég sé löt.“', '„Hún tók alveg eftir að kakan var keypt.“', '„Allir hinir ráða við þetta.“'] },
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Bati eftir örmögnun tekur oft langan tíma, og það er eðlilegt.',
          hugsanir: ['„Ég ætti að vera komin aftur í vinnuna.“', '„Sex vikur í veikindaleyfi er allt of langt.“', '„Ég þarf að skutla henni klukkan tvö.“'] },
        { takn: 'tilgangur', nafn: 'SKYLDA', stadreynd: 'Það er hægt að segja nei og þykja samt vænt um fólk.',
          hugsanir: ['„Ég get ekki sagt nei við hana.“', '„Hún er nú amma barnanna minna.“', '„Ef ég segi nei verður allt vitlaust.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Þetta er nú bara spurning um vilja og dugnað.“',
        stadreynd: 'Þunglyndi er veikindi, ekki viljaleysi.' },
      byrja: '„Ég heyri hana enn… ‚Þú ert nú hvort sem er bara heima.‘“',
      nadi: '„…Æi. Kannski er ég bara að gera of mikið úr þessu.“',
      kjarniNadi: '„…Kannski er ég bara ekki nógu dugleg.“',
      kjarniStodvud: '„…Ég er veik. Ekki löt. Það er munur á því.“',
      stodvud: ['„Já… það er kannski rétt, {elsku vinur|elsku vinkona|elskan mín}.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Nei, ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Pressan er minni. En ég heyri enn í henni.“',
        2: '„Gróa má hafa sína skoðun. Hún ræður ekki deginum mínum.“',
        3: '„Ytri pressa… nei. Ég set skýr mörk.“'
      }
    },
    // „Get þetta ekki“ (byrjunarhindrun og eftir bakslag). 3 stig → Ég get tekið eitt skref
    curse_doubt: {
      tegundir: [
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Lítið skref er líka árangur.',
          hugsanir: ['„Til hvers? Ég klúðra þessu hvort sem er.“', '„Ég er búin að bregðast öllum.“', '„Það tekur því ekki að byrja.“'] },
        { takn: 'hradi', nafn: 'ORKA', stadreynd: 'Orkan kemur oft eftir að maður byrjar, ekki á undan.',
          hugsanir: ['„Ég hef enga orku í þetta.“', '„Ég er alltaf svo þreytt.“', '„Ég komst ekki einu sinni út úr bílnum.“'] },
        { takn: 'folk', nafn: 'FÓLK', stadreynd: 'Að þiggja hjálp er ekki það sama og að vera byrði.',
          hugsanir: ['„Hinir kennararnir ráða við þetta.“', '„Allir sjá að ég er að gefast upp.“', '„Ég er bara byrði á öllum.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ef ég er ekki til staðar fyrir alla, hvers virði er ég þá?“',
        stadreynd: 'Virði þitt felst ekki bara í því sem þú gerir fyrir aðra.' },
      byrja: '„Ég get þetta ekki, {elsku vinur|elsku vinkona|elskan mín}. Ég veit það bara.“',
      nadi: '„…Fyrirgefðu. Þetta tók í.“',
      kjarniNadi: '„…Kannski er ég einskis virði ef ég hjálpa engum.“',
      kjarniStodvud: '„…Ég má líka vera til fyrir sjálfa mig.“',
      stodvud: ['„Já… það er kannski rétt, {elsku vinur|elsku vinkona|elskan mín}.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Nei, ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Eitthvað af þessu er farið. En ekki allt.“',
        2: '„Það var erfitt. En það stærsta er farið.“',
        3: '„Get þetta ekki… nei. Ég get tekið eitt skref. Bara eitt.“'
      }
    },
    // Efi (iðjuþjálfinn hlustaði ekki eða brást harkalega við). 3 stig → Opið samtal
    curse_efi: {
      tegundir: [
        { takn: 'folk', nafn: 'FÓLK', stadreynd: 'Það má segja iðjuþjálfanum þegar eitthvað er ekki rétt.',
          hugsanir: ['„Kannski var ég bara að tala of mikið.“', '„Ég hefði ekki átt að segja þetta.“', '„Ég vil ekki vera erfið.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Endurhæfing gengur best þegar þú segir hvað virkar og hvað ekki.',
          hugsanir: ['„Hjálpar þetta mér í alvöru?“', '„Kannski er þetta bara tímasóun.“', '„Ég ætti frekar að vera heima að gera gagn.“'] },
        { takn: 'hradi', nafn: 'HRAÐI', stadreynd: 'Það má biðja um að fara hægar.',
          hugsanir: ['„Þetta gengur allt of hratt.“', '„Ég næ ekki að fylgja með.“', '„Ég þori ekki að biðja um að fara hægar.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég segi bara já. Það er auðveldast.“',
        stadreynd: 'Hreinskilið svar hjálpar meira en kurteist já.' },
      byrja: '„Æi… ég vil ekki vera vanþakklát. En eitthvað sat í mér.“',
      nadi: '„…Ég segi bara ekki neitt.“',
      kjarniNadi: '„…Já, já. Ég geri bara eins og mér er sagt.“',
      kjarniStodvud: '„…Ókei. Mér fannst þetta ekki rétt áðan. Þarna, ég sagði það.“',
      stodvud: ['„Já… það er kannski rétt, {elsku vinur|elsku vinkona|elskan mín}.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Nei, ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Ég er aðeins rólegri. En ég er ekki alveg viss enn.“',
        2: '„Það var gott að segja þetta upphátt.“',
        3: '„Opið samtal… Ég má segja þér hvað mér finnst. Er það ekki?“'
      }
    },
    // Mótþrói (markmiði þvingað upp á hana). 3 stig → Mitt eigið markmið
    curse_pushback: {
      tegundir: [
        { takn: 'tilgangur', nafn: 'MARKMIÐ', stadreynd: 'Markmið sem þú velur sjálf eru líklegri til að endast.',
          hugsanir: ['„Þetta er ekki það sem ég vildi.“', '„Ég sagði já áður en ég hugsaði.“', '„Þetta er ekki mitt markmið.“'] },
        { takn: 'hradi', nafn: 'ÁLAG', stadreynd: 'Rétt áskorun er hvorki of létt né of þung.',
          hugsanir: ['„Þetta er of stórt stökk fyrir mig.“', '„Ég ræð ekki við þetta strax.“', '„Ég fæ hnút í magann bara við tilhugsunina.“'] },
        { takn: 'folk', nafn: 'FÓLK', stadreynd: 'Þú ert sérfræðingurinn í þínu eigin lífi.',
          hugsanir: ['„Ég vil ekki valda vonbrigðum.“', '„Sérfræðingurinn veit betur en ég.“', '„Ef ég segi nei er ég bara erfið.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég á ekki að hafa skoðun á þessu.“',
        stadreynd: 'Markmiðin eiga að byggja á því sem skiptir þig máli.' },
      byrja: '„Ég sagði já. Auðvitað sagði ég já…“',
      nadi: '„…Æi. Ég geri þetta bara, það er minnst vesen.“',
      kjarniNadi: '„…Ég hef víst aldrei fengið að ráða neinu.“',
      kjarniStodvud: '„…Ég má velja. Þetta er mitt líf.“',
      stodvud: ['„Já… það er kannski rétt, {elsku vinur|elsku vinkona|elskan mín}.“', '„Ókei. Það er satt.“', '„Hmm. Já.“'],
      ekki: '„Ha? Nei, ég var ekki að hugsa um það.“',
      anda: '„…Inn. Og út.“',
      lok: {
        1: '„Mér líður aðeins betur. En þetta er samt ekki alveg mitt.“',
        2: '„Næst segi ég hvað ég vil. Áður en ég segi já.“',
        3: '„Mitt eigið markmið… Já. Ég vel það sjálf.“'
      }
    }
  },

  // Samstarf: vogaskálin (1.7). skylda = fasta verkið á morgun (bara álag). hjartaVerk = ♥-verkið,
  // lyklað eftir kjarnaverkefni (spil) eða COPM-markmiði (sjá jonas/enablement.js og enablement_vogin.js).
  // verk = hin verkin; copm = víkur ef það markmið er ♥ (þá kemur varaverkið, síðast, inn).
  // Tölurnar: með hverju ♥ ganga nákvæmlega 3 af 10 samsetningum upp (munur mest 1, skylda talin með).
  vogin: {
    skylda: { texti: 'Morgunverkin á heimilinu', alag: 3, ahugi: 0 },
    hjartaVerk: {
      sigrun_book: { texti: 'Skrifa í handritið', alag: 5, ahugi: 4,
        segir: '„Handritið… já. Bara fyrir mig.“',
        tekid: '„Æi… það getur beðið. Það getur alltaf beðið.“' },
      sg_rest: { texti: 'Hvíld á bak við lokaðar dyr', alag: -2, ahugi: 3,
        segir: '„Tuttugu mínútur. Bara ég og kaffibollinn.“',
        tekid: '„Já, já. Ég hvíli mig bara seinna.“' },
      sg_padel: { texti: 'Padel með stelpunum', alag: 3, ahugi: 3,
        segir: '„Stelpurnar! Ég hef saknað þeirra svo.“',
        tekid: '„Ókei. Ég sendi þeim bara skilaboð og afboða.“' },
      sg_boundaries: { texti: 'Biðja hin um að sjá um uppvaskið', alag: 3, ahugi: 2,
        segir: '„Úff… ókei. Þau geta það alveg.“',
        tekid: '„Ég geri það bara sjálf. Það er fljótlegra.“' },
      sg_corner: { texti: 'Útbúa horn bara fyrir mig', alag: 4, ahugi: 3,
        segir: '„Einn stóll og lampi. Bara minn.“',
        tekid: '„Sófinn dugar alveg, {elsku vinur|elsku vinkona|elskan mín}.“' },
      sg_walk: { texti: 'Göngutúr ein, ekkert erindi', alag: 2, ahugi: 2,
        segir: '„Bara út. Ekki í búðina, bara út.“',
        tekid: '„Ég fer þá bara út ef ég þarf að sækja eitthvað.“' }
    },
    verk: [
      { id: 'lesa', texti: 'Lesa glæpasögu', alag: 1, ahugi: 3,
        segir: '„Ég á eina hálflesna á náttborðinu.“' },
      { id: 'hvild', copm: 'sg_rest', texti: 'Hvíld á bak við lokaðar dyr', alag: -2, ahugi: 0,
        segir: '„Má ég það? …Ókei.“' },
      { id: 'ganga', copm: 'sg_walk', texti: 'Göngutúr', alag: 1, ahugi: 1,
        segir: '„Smá loft gæti hjálpað.“' },
      { id: 'padel', copm: 'sg_padel', texti: 'Padel með stelpunum', alag: 2, ahugi: 4,
        segir: '„Ef þær vilja mig enn með…“' },
      { id: 'elda', texti: 'Elda kvöldmat fyrir alla', alag: 1, ahugi: 0,
        segir: '„Einhver þarf að gera það.“' },
      // Varaverk: kemur aðeins inn ef eitt verkanna hér að ofan er ♥
      { id: 'thvottur', texti: 'Þvo þvottinn', alag: 2, ahugi: 0,
        segir: '„Karfan fyllist hvort sem er.“' }
    ],
    byrja: '„Ókei, morgundagurinn. Ég skal bara finna pláss fyrir allt, {elsku vinur|elsku vinkona|elskan mín}.“',
    tekid: '„Allt í lagi, sleppum því. Ég geri það kannski seinna.“',
    lok: {
      3: '„Þetta er dagur sem ég ræð við. Og eitthvað fyrir mig líka.“',
      thungt: '„Þetta reddast alveg. …Er það ekki?“',
      lett: '„Þetta er eiginlega of lítið. Ég fæ bara samviskubit.“',
      hjarta: '„{verk}… nei, það bíður bara. Ég er vön því að vera síðust á listanum.“'
    }
  },

  // GAMALT (skref 4, ekki lengur í flæðinu). Fræða & þjálfa: Hindrunin talar (1.8). Fyrir hverja hindrun sem getur birst („Get þetta ekki“ hér).
  // rett = staðreyndin sem svarar hugsuninni (byggð á glossary.js), rangt = hin.
  hindranir: {
    curse_doubt: {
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
    adv_family: [
      {
        // Farið yfir fyrsta símtal Gróu (Dagur 2); talpunktarnir heyrast þegar Sigrún hringir sjálf (day5_call_back)
        simtal: 'day2_groa',
        fyrir: 'day5_call_back',
        // heiti og lysing = vandamálið á valskjá eflingartímans (1.0b)
        heiti: 'Símtalið við Gróu',
        lysing: 'Gróa hringdi á Degi 2, gerði lítið úr veikindaleyfinu og bað um far. Sigrún gaf eftir í símtalinu.',
        samthykkt: '„…Já, {elsku vinur|elsku vinkona|elskan mín}. Ég vil ekki biðjast afsökunar aftur.“',

        // Málsvörn: síminn á borðinu (1.8). Línur Gróu og fyrstu tvö svör Sigrúnar eru orðrétt úr
        // day2_groa í data.js; „Já… Auðvitað, Gróa… Bless.“ er viðbót (í senunni leggur hún bara á).
        // seinna = talpunkturinn í day5_call_back, á eftir „Nú? Ertu ennþá að hanga heima …?“ og á
        // undan „Ég er í raunverulegri endurhæfingu …“. Án gæsalappa, eins og aðrar línur símtalsins þar.
        simtalid: {
          hinn: 'GRÓA',
          vid: 'Gróu',
          lengd: '1:52',
          linur: [
            { hver: 'hinn', t: '„Sæl Sigrún mín. Mér fannst þú nú svolítið þreytuleg í kaffiboðinu áðan — og ég tók alveg eftir að kakan var keypt úr bakaríi.“' },
            {
              hver: 'hann',
              t: '„Já sæl Gróa… ég keypti hana af því ég er í veikindaleyfi og er að reyna að spara orkuna.“',
              betra: '„Sæl Gróa. Já, kakan var úr bakaríi. Ég nota orkuna mína í annað núna.“',
              vidbragd: '„…Ég fór strax að útskýra kökuna. Eins og ég hefði gert eitthvað af mér.“',
              seinna: 'Ég þarf ekki að útskýra allt sem ég geri, Gróa.'
            },
            { hver: 'hinn', t: '„Veikindaleyfi! Þegar ég var á þínum aldri ól ég upp fjögur börn, vann fulla vinnu og hélt heimilinu eins og blómi — aldrei tók ég einn einasta veikindadag!“' },
            {
              hver: 'hann',
              t: '„Já… ég veit það, Gróa. Fyrirgefðu, ég ætlaði ekki að valda vonbrigðum.“',
              betra: '„Þú gerðir það sem þú gast, Gróa. Núna geri ég það sem ég get, og það er að ná mér.“',
              vidbragd: '„Ég sagði fyrirgefðu… eins og ég hefði brotið eitthvað.“',
              seinna: 'Við erum ólíkar, Gróa, og ég ætla ekki að biðjast afsökunar á því.'
            },
            { hver: 'hinn', t: '„Þetta er nú bara spurning um vilja og dugnað, elskan mín. Annars þarf ég far í búðina á morgun klukkan tvö — þú ert nú hvort sem er bara heima.“' },
            {
              hver: 'hann',
              t: '„Já… Auðvitað, Gróa… Bless.“',
              betra: '„Ég er heima af því að ég er að ná mér. Ég kemst ekki á morgun.“',
              vidbragd: '„Ég sagði ekki nei. Og hún gengur út frá því að ég komi.“',
              seinna: 'Ég er heima af því að ég er að ná mér. Það er ekki það sama og að vera laus.'
            }
          ],
          byrja: '„Æi, þarf ég að heyra þetta aftur? …Allt í lagi, ljúfurinn.“',
          lok: {
            1: '„Ég heyrði þetta alveg. Ég veit bara ekki hvort ég þori að segja það við hana.“',
            2: '„Ég er betur undirbúin en síðast. Ég finn það.“',
            3: '„Ég hringi sjálf í hana. Og ég ætla ekki að biðjast afsökunar.“'
          }
        },
        setningar: [
          {
            kvidi: '[VANTAR TEXTA] „Gróa á eftir að segja: Aldrei tók ég einn einasta veikindadag!“',
            eiginGott: '[VANTAR TEXTA] Góð lína 1 í orðum Sigrúnar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 1: Sigrún biðst afsökunar',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 1 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 1 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Gróa á eftir að segja: Þetta er nú bara spurning um vilja og dugnað.“',
            eiginGott: '[VANTAR TEXTA] Góð lína 2 í orðum Sigrúnar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 2: Sigrún biðst afsökunar',
            fyrirmynd: '[VANTAR TEXTA] Fyrirmynd 2 í þínum orðum',
            seinna: '[VANTAR TEXTA] Lína 2 í símtalinu síðar'
          },
          {
            kvidi: '[VANTAR TEXTA] „Gróa á eftir að segja: Þú ert nú hvort sem er bara heima.“',
            eiginGott: '[VANTAR TEXTA] Góð lína 3 í orðum Sigrúnar',
            eiginGallad: '[VANTAR TEXTA] Gölluð lína 3: Sigrún biðst afsökunar',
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
    virtur: '„Við héldum samkomulagið í dag. Ég trúi því varla sjálf.“',
    brotinn: '„Æi… Ég sagði já við einu of mörgu í dag. Fyrirgefðu.“'
  }
};
