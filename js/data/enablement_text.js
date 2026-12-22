// ============================================================================
// NÝI EFLINGARTÍMINN — ALMENNUR TEXTI (js/data/enablement_text.js)
// Sjá mechanic_plan.md, kafla 2 og 5.
//
// - `hond` og `leidbein` eru reglur og viðmót (ekki persónutexti).
// - Allt annað er texti sem textaspjallið skrifar. Þangað til er bráðabirgðatexti
//   með merkinu úr kafla 2 fremst. Hann sést í leiknum, er talinn í SVINDL og
//   finnst með leitinni sem kafli 2 lýsir. Einn bráðabirgðatexti í hverri línu.
// - Persónutexti er í js/clients/<nafn>/enablement.js. Það sem hér er notað
//   aðeins ef persónan hefur ekki sinn eigin texta.
// - Engin HTML-merki: allt er sett inn með textContent.
// ============================================================================
const EF_TEXT = {
  // ==========================================================================
  // NÝI RAMMINN (mechanic_plan.md 1.0b, skref 6): Val → Titilspjald → Leikur → Lok.
  // Viðmótstexti. {nafn}, {hann}, {Hann}, {hannThf}, {honum}, {hans} = persónan (enablement.fornofn).
  // ==========================================================================
  // Leiðirnar á valskjánum (samþykktur texti notanda 2026-12-20, ekki breyta)
  leidirVal: {
    adapt: 'AÐLAGA: finna hvað tók á og laga það',
    coach: 'FRÆÐA & ÞJÁLFA: hjálpa {honum} yfir hindrunina',
    collab: 'SAMSTARF: ræða um raunhæfan dag',
    advocate: 'MÁLSVÖRN: undirbúa næsta símtal'
  },
  // Á borðanum neðst á spilunum á valskjánum
  leidirStutt: { adapt: 'AÐLAGA', coach: 'FRÆÐA', collab: 'SAMSTARF', advocate: 'MÁLSVÖRN' },

  // Valskjárinn. Vandamálin eru búin til úr degi persónunnar (efBuildProbs):
  // {spil} = spilið sem olli mestu álagi, {alag} = álag í %, {hindrun} = hindrunin, {n} = fjöldi
  val: {
    kicker: 'KVÖLD {dagur} · EFLINGARTÍMI',
    fyrirsogn: '{fjoldi} vandamál. Tími fyrir eitt.',
    fjoldi: ['Ekkert', 'Eitt', 'Tvö', 'Þrjú', 'Fjögur'],
    thidTakid: 'ÞIÐ TAKIÐ FYRIR',
    lokid: 'KVÖLDINU LOKIÐ',
    lokKicker: 'KVÖLDINU LOKIÐ · {leid}',
    byrja: 'Byrja',
    bidur: 'Ef það bíður: ',
    velja: 'Taka þetta fyrir',
    ekkiTilbuid: 'Þessi leikur er í smíðum og opnast síðar.',
    smella: 'Smelltu á spilið til að taka það fyrir.',
    // Spurningin á hnappnum: ein af þremur valin af handahófi hvert kvöld (S.ef.spyrjaNr).
    // spyrjaSub[i] á við spyrja[i]. Línur persónanna (`hlusta`) verða að passa við allar þrjár.
    spyrja: [
      'Spyrja: „Hvað viltu helst taka fyrir í kvöld?“',
      'Spyrja: „Hvað var erfiðast í dag?“',
      'Spyrja: „Hvað liggur þyngst á þér?“'
    ],
    spyrjaSub: [
      '{Hann} bendir á það sem {hann} vill taka fyrir.',
      '{Hann} bendir á það sem var erfiðast.',
      '{Hann} bendir á það sem liggur þyngst á {honum}.'
    ],
    spurt: 'Búið að spyrja.',
    nast: 'Næst:',
    nastMus: 'Færðu músina yfir spilin til að lesa vandamálin. Smelltu á það sem þið takið fyrir.',
    nastSnerting: 'Ýttu á spil til að lesa vandamálið. Þar velurðu það.',
    nastTitill: 'Lestu reglurnar og ýttu á „Byrja“.',
    aMorgun: 'Á MORGUN',
    beid: 'BEIÐ',
    adapt: {
      what: '{spil} tók á',
      why: '{spil} tók mikla orku í dag.',
      whyPeak: 'Álagið fór í {alag}% við {spil} í dag.',
      wait: 'Á morgun tekur {spil} jafn mikið á.'
    },
    coach: {
      what: '{hindrun}',
      why: 'Hindrunin situr í stokknum {hans}.',
      whySeen: 'Hindrunin stíflaði höndina í dag.',
      whySeenN: 'Hindrunin stíflaði höndina {n} sinnum í dag.',
      wait: 'Hindrunin situr áfram í stokknum og getur komið í höndina.'
    },
    collab: {
      what: 'Morgundagurinn',
      why: 'Ekkert ákveðið um hvað {hann} ætlar sér á morgun.',
      wait: 'Dagurinn byrjar án samkomulags.'
    },
    // Persónan getur gefið heiti og lýsingu í aefing[...] (heiti, lysing)
    advocate: {
      what: 'Símtalið',
      why: 'Símtal fyrr í vikunni fór ekki vel.',
      wait: 'Næsta símtal kemur án undirbúnings.'
    }
  },

  // Aðlaga (1.0b): viðmótstexti. {spil} = verkið, {skref} = heiti skrefs, {leid} = valin leið.
  adlagaUi: {
    markmid: 'Finndu hvaða hluti verksins „{spil}“ tók á, og veldu réttu leiðina til að aðlaga hann.',
    reglur: [
      'Þú hefur {q} spurningar.',
      'Þegar þú aðlagar skref lýkur kvöldinu.',
      'Árangur 1–3: 1 fæst alltaf, +1 fyrir rétta skrefið, +1 fyrir réttu leiðina.'
    ],
    stika: 'Markmið: finna skrefið sem tók á → velja réttu leiðina',
    spurningar: 'SPURNINGAR EFTIR:',
    verkid: 'VERKIÐ: {spil}, Í {n} SKREFUM',
    skref: 'SKREF {n}',
    ospurt: '? ÓSPURT',
    ilagi: 'Í LAGI',
    tokA: 'TÓK Á',
    verst: 'VERST?',
    valid: 'VALIÐ',
    spyrjaVerst: 'Spyrja {nafn}: „Hvað var verst?“',
    spyrjaVerstSub: 'Kostar 1 spurningu. {Hann} bendir á skrefið, en segir ekki af hverju.',
    spyrjaSkref: 'Spyrja: „Hvernig gekk þetta skref?“',
    spyrjaSkrefSub: 'Kostar 1 spurningu. {Hann} segir hvort það tók á og af hverju.',
    adlagaSkref: 'Aðlaga þetta skref →',
    adlagaSkrefSub: 'Þú velur leið. Kvöldinu lýkur þegar þú staðfestir.',
    buidSpyrja: 'Búið að spyrja.',
    engarSpurningar: 'Engar spurningar eftir.',
    tilBaka: '← Til baka',
    tilBakaSub: 'Velja annað skref.',
    stadfesta: 'Staðfesta og ljúka kvöldinu',
    stadfestaSub: 'Kvöldinu lýkur.',
    veljaLeidFyrst: 'Veldu fyrst leið á borðinu.',
    forsyn: 'EF ÞÚ VELUR ÞETTA: ',
    leidirKicker: 'LEIÐIRNAR ÞRJÁR: ',
    // Leiðirnar (CMOP-E: umhverfi, iðja, manneskja). stutt = efst á spilinu á borðinu.
    linsur: {
      env:    { heiti: 'Breyta umhverfinu', stutt: 'UMHVERFIÐ', sub: 'aðstæður, hæð, áhöld' },
      occ:    { heiti: 'Breyta verkinu',    stutt: 'VERKIÐ',    sub: 'skipta upp, einfalda' },
      person: { heiti: 'Kenna aðferð',      stutt: 'AÐFERÐ',    sub: 'líkamsbeiting, hvíld' }
    },
    nast: {
      nast: 'Næst:',
      byrja: 'Ýttu á skref til að spyrja um það, eða spyrðu {nafn} hvað var verst.',
      skrefValid: 'Spyrðu um skrefið eða aðlagaðu það.',
      veljaLeid: 'Veldu á borðinu hvernig þú aðlagar „{skref}“.',
      stadfesta: 'Lestu hvað gerist og staðfestu, eða veldu aðra leið.',
      fundid: 'Þú fannst það!',
      fundidTexti: 'Ýttu á „{skref}“ og veldu leið sem lagar það sem {hann} lýsti.',
      engar: 'Engar spurningar eftir.',
      engarTexti: 'Veldu skref og aðlagaðu það.'
    },
    alltaf: 'Þið tókuð vandamálið fyrir (alltaf 1)',
    rettSkref: 'Rétt skref: {skref}',
    rangtSkref: '(það var „{skref}“ sem tók á)',
    rettLeid: 'Rétt leið: {leid}',
    rangLeid: '({linsa} hefði hentað betur)',
    morgun1: '{spil} fær aðlögun: {adlogun}.',
    morgun2: 'Aukalega minna álag og meiri kraftur á spilinu.',
    morgun3: 'Merkið „{merki}“ sést þegar þú lyftir spilinu.'
  },

  // Aðlaga: almennar leiðir ef skrefið hefur ekki sínar eigin (undirskref[…].leidir)
  adlagaLeidir: {
    env: { n: '[VANTAR TEXTA] Breyta aðstæðunum', d: '[VANTAR TEXTA] Laga aðstöðuna og áhöldin svo skrefið reyni minna á.' },
    occ: { n: '[VANTAR TEXTA] Skipta skrefinu upp', d: '[VANTAR TEXTA] Brjóta skrefið í minni hluta með hléum á milli.' },
    person: { n: '[VANTAR TEXTA] Kenna aðferð', d: '[VANTAR TEXTA] Kenna líkamsbeitingu og að hvíla sig áður en þreytan kemur.' }
  },

  // Aðlaga: varatexti skjólstæðingsins. {skref} = heiti skrefs.
  adlaga: {
    byrja: '[VANTAR TEXTA] „Jæja. Hvar viltu byrja?“',
    verst: '[VANTAR TEXTA] „…{skref}. Það var verst.“',
    svarSart: '[VANTAR TEXTA] „Já… þarna tók það á.“',
    svarIlagi: '[VANTAR TEXTA] „Nei, þetta var allt í lagi.“',
    lok: {
      1: '[VANTAR TEXTA] „Ókei. Við prófum það.“',
      2: '[VANTAR TEXTA] „Þetta hjálpar eitthvað. Ég sé til á morgun.“',
      3: '[VANTAR TEXTA] „Af hverju datt mér þetta ekki í hug sjálfum?“'
    }
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.0b, skref 7): viðmótstexti.
  // {hindrun} = heiti hindrunarinnar, {nafnThgf} = nafnið í þágufalli (Jónasi), {n} = fjöldi.
  hugsanirUi: {
    markmid: 'Hindrunin {hindrun} sendir {nafnThgf} neikvæðar hugsanir. Stöðvaðu þær með staðreyndum áður en þær ná til {hans}.',
    reglur: [
      'Hugsanirnar falla úr skýinu niður að {nafnThgf}. Liturinn og táknið sýna hvers konar hugsun það er.',
      'Ýttu á staðreynd af sama lit á borðinu: hún sprengir þá hugsun sem er næst {honum}. Hver staðreynd þarf smá stund til að hlaðast aftur.',
      'Ef hugsun nær til {hans} missir {hann} kjark. {Hann} hefur {kjarkur}. „Anda djúpt“ hægir á öllu, einu sinni.',
      'Síðast kemur kjarnatrúin. Þá færðu nýja staðreynd.',
      'Árangur 1–3: 1 fæst alltaf (hindrunin fer), +1 ef kjarnatrúin er stöðvuð, +1 ef mest ein hugsun náði til {hans}.'
    ],
    stika: 'Markmið: stöðva hugsanirnar, og kjarnatrúna síðast',
    kjarkur: 'KJARKUR:',
    hindrunin: 'HINDRUNIN: {hindrun}',
    lykill: '{n}: {nafn}',           // efst á staðreyndaspili á PC (lyklaborð 1–4)
    tilbuid: 'TILBÚIÐ',
    stadreynd: 'STAÐREYND: ',
    stadreyndTom: 'Staðreyndin sem þú notar birtist hér.',
    kjarniNafn: 'KJARNATRÚ',
    hefja: 'Hefja',
    hefjaSub: 'Hugsanirnar byrja að falla.',
    anda: 'Anda djúpt',
    andaSub: 'Hægir á öllu í smá stund. Einu sinni.',
    andaBuid: 'Búið að anda.',
    nast: {
      tilbuinn: 'Tilbúinn?',
      tilbuinnTexti: 'Skoðaðu staðreyndirnar á borðinu og ýttu á „Hefja“.',
      kjarni: 'Kjarnatrúin kemur!',
      kjarniTexti: 'Notaðu nýju gulu staðreyndina.',
      yttu: 'Ýttu á staðreynd',
      yttuTexti: 'af sama lit og hugsunin sem er næst {nafnThgf}.',
      yttuTextiPc: 'af sama lit og hugsunin sem er næst {nafnThgf} (eða 1–4 á lyklaborðinu).',
      buid: 'Búið.',
      buidTexti: ''
    },
    alltaf: 'Hindrunin fer úr stokknum (alltaf 1)',
    kjarniOk: 'Kjarnatrúin var stöðvuð',
    kjarniNadi: 'Kjarnatrúin náði til {hans}',
    kjarniKom: 'Kjarkurinn þraut áður en kjarnatrúin kom',
    hreintEngin: 'Engin hugsun náði til {hans}',
    hreintEin: 'Aðeins 1 hugsun náði til {hans}',
    hreintNei: '{n} hugsanir náðu til {hans} (mest 1 fyrir stigið)',
    morgun1: '{hindrun} fer úr stokknum.',
    morgun2: 'Hvatning eykst (MOHOST).',
    morgun3: 'Í staðinn kemur jákvæða spilið „{spil}“.',
    stoppadar: 'Þú stöðvaðir {n} hugsanir.'
  },

  // Fræða & þjálfa: Hugsanirnar koma. Varatexti fyrir persónu sem á engan texta fyrir hindrunina
  // (persónan hefur sinn eigin í hugsanir[hindrun] eða hugsanir._almennt). Snið: kafli 5.
  hugsanir: {
    _almennt: {
      tegundir: [
        { takn: 'verkur', nafn: 'VERKUR', hugsanir: ['[VANTAR TEXTA] „Þetta á eftir að meiða.“', '[VANTAR TEXTA] „Líkaminn ræður ekki við þetta.“'], stadreynd: '[VANTAR TEXTA] Verkur er ekki alltaf merki um skaða.' },
        { takn: 'hradi', nafn: 'HRAÐI', hugsanir: ['[VANTAR TEXTA] „Ég er orðin(n) svo hæg(ur).“', '[VANTAR TEXTA] „Allt tekur of langan tíma.“'], stadreynd: '[VANTAR TEXTA] Hægari vinna er aðlögun, ekki mistök.' },
        { takn: 'tilgangur', nafn: 'TILGANGUR', hugsanir: ['[VANTAR TEXTA] „Til hvers að reyna?“', '[VANTAR TEXTA] „Þetta skiptir engu máli.“'], stadreynd: '[VANTAR TEXTA] Lítill hluti er líka árangur.' }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND', hugsun: '[VANTAR TEXTA] „Ef ég get þetta ekki lengur, hver er ég þá?“', stadreynd: '[VANTAR TEXTA] Hlutverk geta breyst án þess að hverfa.' },
      byrja: '[VANTAR TEXTA] „Það er alltaf eitthvað í hausnum á mér.“',
      nadi: '[VANTAR TEXTA] „…Æ. Þetta situr í mér.“',
      kjarniNadi: '[VANTAR TEXTA] „…Kannski er ég bara ekki neitt lengur.“',
      kjarniStodvud: '[VANTAR TEXTA] „…Já. Ég er enn ég sjálf(ur).“',
      stodvud: ['[VANTAR TEXTA] „Já… það er kannski rétt.“', '[VANTAR TEXTA] „Ókei. Það er satt.“', '[VANTAR TEXTA] „Hmm. Já.“'],
      ekki: '[VANTAR TEXTA] „Ha? Ég var ekki að hugsa um það.“',
      anda: '[VANTAR TEXTA] „…Inn. Og út.“',
      lok: {
        1: '[VANTAR TEXTA] „Hluti af þessu er farinn. En það er eitthvað þarna enn.“',
        2: '[VANTAR TEXTA] „Það var erfitt. En það stærsta er farið.“',
        3: '[VANTAR TEXTA] „Ég get tekið eitt skref.“'
      }
    }
  },

  // Samstarf: vogaskálin (1.0b, skref 8): viðmótstexti (frumgerd_adlaga.html).
  // {plass}/{m} = laus pláss, {n} = fjöldi, {j} = mesti munur, {skylda}/{verk} = heiti verks,
  // {L} = álag, {I} = áhugi.
  samstarfVogUi: {
    markmid: 'Ræðið um morgundaginn og setjið hann saman þannig að álag og áhugi vegi jafnt.',
    reglur: [
      'Á morgun eru {plass} laus pláss. „{skylda}“ er þegar á deginum og er bara álag.',
      'Hvert verk leggur álag á aðra skálina og áhuga á hina. Ýttu á verk til að setja það á daginn eða taka það af.',
      'Vogin þarf að enda á græna svæðinu: munurinn má mest vera {j}.',
      'Árangur 1–3: 1 fæst alltaf, +1 ef vogin er í jafnvægi, +1 ef það sem skiptir {hannThf} mestu (♥) er með.'
    ],
    reglaAnSkyldu: 'Á morgun eru {plass} laus pláss.',
    stika: 'Markmið: vogin á græna svæðinu, með það sem skiptir {hannThf} mestu (♥)',
    plass: 'PLÁSS Á MORGUN: {n} AF {m}',
    verkid: 'Á MORGUN: {verk} + {m} LAUS PLÁSS',
    verkidAn: 'Á MORGUN: {m} LAUS PLÁSS',
    alag: 'ÁLAG',
    ahugi: 'ÁHUGI',
    dagurinn: 'DAGURINN Á MORGUN: ',
    fast: '{verk} (fast, álag {alag})',
    laust: 'laust',
    stadfesta: 'Staðfesta daginn og ljúka kvöldinu',
    stadfestaSub: 'Kvöldinu lýkur.',
    fylltu: 'Fylltu daginn fyrst ({n}/{m})',
    fylltuSub: 'Ýttu á verk á borðinu til að setja það á daginn.',
    nast: {
      alagThyngra: 'Álagið vegur þyngra.',
      alagThyngraTexti: 'Veldu verk sem gefa áhuga, eða hvíld sem léttir. {n} pláss eftir.',
      ahugiThyngri: 'Áhuginn vegur þyngra.',
      ahugiThyngriTexti: 'Það er rúm fyrir meira álag. {n} pláss eftir.',
      jafnt: 'Í jafnvægi.',
      jafntTexti: 'En {n} pláss eru enn eftir.',
      fulltOk: 'Dagurinn er fullur og vogin í jafnvægi.',
      fulltOkTexti: 'Staðfestu, eða prófaðu að skipta út verki.',
      fulltHallar: 'Dagurinn er fullur, en vogin hallar.',
      fulltHallarTexti: 'Ýttu á verk til að taka það af og prófaðu annað.'
    },
    alltaf: 'Þið rædduð um morgundaginn (alltaf 1)',
    jafnvaegiOk: 'Í jafnvægi: álag {L}, áhugi {I}',
    jafnvaegiNei: 'Ekki í jafnvægi: álag {L}, áhugi {I} (munurinn má mest vera {j})',
    hjartaOk: '{verk} (♥) er með',
    hjartaNei: '{verk} (♥), það sem skiptir {hannThf} mestu, var ekki með',
    dagurinnLok: 'Dagurinn: {verk}.',
    morgun1: '+1 spil í fyrstu 2 lotunum og COPM-markmiðið í fyrstu hönd.',
    morgun2: 'Lægra upphafsálag.',
    morgun3: 'Samkomulagið ykkar liggur sem miði á spilaborðinu.'
  },

  // Samstarf: varatexti fyrir persónu sem á engin verk (vogin í persónutextanum). Snið: kafli 5.
  // alag/ahugi = heiltölur; hvíld hefur neikvætt álag. Nákvæmlega eitt verk hefur hjarta: true.
  vogin: {
    skylda: { texti: '[VANTAR TEXTA] Æfingarnar', alag: 3, ahugi: 0 },
    verk: [
      { id: 'hjarta', texti: '[VANTAR TEXTA] Það sem skiptir mestu', hjarta: true, alag: 5, ahugi: 4 },
      { id: 'lesa', texti: '[VANTAR TEXTA] Lesa eitthvað skemmtilegt', alag: 1, ahugi: 3 },
      { id: 'heimili', texti: '[VANTAR TEXTA] Verk á heimilinu', alag: 3, ahugi: 2 },
      { id: 'elda', texti: '[VANTAR TEXTA] Elda kvöldmat', alag: 2, ahugi: 1 },
      { id: 'ganga', texti: '[VANTAR TEXTA] Göngutúr', alag: 1, ahugi: 2 },
      { id: 'hvild', texti: '[VANTAR TEXTA] Hvíld eftir hádegi', alag: -2, ahugi: 0 }
    ],
    byrja: '[VANTAR TEXTA] „Ég er með nokkrar hugmyndir fyrir morgundaginn.“',
    sett: '[VANTAR TEXTA] „Já, það gæti gengið.“',
    tekid: '[VANTAR TEXTA] „Ókei, sleppum því.“',
    tekidHjarta: '[VANTAR TEXTA] „Ha? Á það að fara út?“',
    lok: {
      3: '[VANTAR TEXTA] „Þetta er dagur sem ég ræð við. Og hlakka til.“',
      thungt: '[VANTAR TEXTA] „Þetta verður stífur dagur. Við sjáum til.“',
      lett: '[VANTAR TEXTA] „Þetta er eiginlega of létt. Ég gæti gert meira.“',
      hjarta: '[VANTAR TEXTA] „Allt í lagi. En {verk} bíður enn.“'
    }
  },

  // Málsvörn: síminn á borðinu (1.0b, skref 9): viðmótstexti (frumgerd_adlaga.html).
  // {vid}/{VID} = viðmælandinn í þolfalli („símtalið við Gylfa“), {n} = fjöldi slæmra svara,
  // {m} = fjöldi alls, {d} = dagur (markdagurinn), {boost} = það sem Málsvörnin gefur (mohoBoost).
  malsvornSimiUi: {
    markmid: 'Þið spólið saman til baka í gegnum símtalið við {vid} og finnið hvar {nafn} gaf eftir. Þar sýnir þú {honum} hvernig {hann} hefði getað svarað.',
    reglur: [
      'Haltu inni ◀◀ til að spóla til baka. Því lengur sem þú heldur, því hraðar.',
      'Slepptu þegar slæmt svar er á skjánum. Það blikkar rautt. Ýttu á það.',
      'Batteríið í símanum er að klárast. Það tæmist meðan þú leitar, ekki meðan þið talið saman.',
      'Árangur 1–3 fer eftir því hve mörg af {n} slæmum svörum þið náið. Nýju svörin verða talpunktar {nafnEf} í næsta símtali.'
    ],
    stika: 'Markmið: finndu hvar {nafn} gaf eftir, áður en batteríið klárast',
    lagadStika: 'LAGAÐ',
    simtalid: 'SÍMTALIÐ VIÐ {VID}',
    tilbaka: '◀◀ Til baka',
    afram: '▶▶ Áfram',
    halda: 'Haltu inni. Því lengur, því hraðar.',
    haldaAfram: 'Halda áfram ▸',
    haldaAframSub: 'Leitin heldur áfram og batteríið tæmist aftur.',
    thu: 'ÞÚ',
    nyttSvar: 'nýtt svar',
    simtaliLokid: 'Símtali lokið · {lengd}',
    dautt: 'Batteríið kláraðist',
    nast: {
      nast: 'Næst:',
      nastTexti: 'Haltu inni ◀◀ og spólaðu til baka.',
      nastPc: 'Haltu inni ◀◀ (eða ← á lyklaborðinu) og spólaðu til baka.',
      spolar: 'Spólar…',
      spolarTexti: 'Slepptu þegar slæmt svar er á skjánum.',
      tharna: 'Þarna!',
      tharnaTexti: 'Ýttu á svarið sem blikkar rautt.',
      talid: 'Þið talið saman.',
      talidTexti: 'Batteríið bíður á meðan.',
      talidAfram: 'Lestu svarið á skjánum og ýttu svo á „Halda áfram“.',
      buid: 'Öll slæmu svörin eru löguð.',
      tomur: 'Batteríið kláraðist.'
    },
    alltaf: 'Þið fóruð yfir símtalið við {vid} (alltaf 1)',
    lagad: 'Slæm svör löguð: {n} af {m}',
    batteri: ' (batteríið kláraðist)',
    skrad: 'Málsvörnin er skráð: {boost}.',
    skradAn: 'Málsvörnin er skráð.',
    markdagur: 'Markdagurinn (Dagur {d}) verður mildari.',
    morgun2: '+{n} Samskipti aukalega.',
    talpunktar: 'Talpunktar {nafnEf} í næsta símtali:',
    talpunktarEngir: 'Engir talpunktar: ekkert slæmt svar var lagað.'
  },

  // Málsvörn: varatexti fyrir æfingu sem á ekkert símtal (simtalid í persónutextanum). Snið: kafli 5.
  // hver: 'hinn' (viðmælandinn) | 'hann' (persónan). Lína með `betra` er slæmt svar.
  simtalid: {
    hinn: '[VANTAR TEXTA] VIÐMÆLANDI',
    vid: '[VANTAR TEXTA] viðmælandann',
    lengd: '3:05',
    linur: [
      { hver: 'hinn', t: '[VANTAR TEXTA] „Hvernig gengur?“' },
      { hver: 'hann', t: '[VANTAR TEXTA] „Það gengur.“' },
      { hver: 'hinn', t: '[VANTAR TEXTA] „Kemurðu ekki á morgun?“' },
      {
        hver: 'hann',
        t: '[VANTAR TEXTA] „Jú… ætli það ekki.“',
        betra: '[VANTAR TEXTA] „Ekki á morgun. Ég er enn að ná mér.“',
        vidbragd: '[VANTAR TEXTA] „…Já. Það er satt.“'
      },
      { hver: 'hinn', t: '[VANTAR TEXTA] „Frábært. Heyrumst.“' }
    ],
    byrja: '[VANTAR TEXTA] „Ég vil helst ekki heyra þetta símtal aftur.“',
    vidbragd: '[VANTAR TEXTA] „…Já. Svona hefði ég getað sagt það.“',
    lok: {
      1: '[VANTAR TEXTA] „Ég veit ekki hvort ég ræð við þetta símtal.“',
      2: '[VANTAR TEXTA] „Nú veit ég betur hvað ég ætla að segja.“',
      3: '[VANTAR TEXTA] „Ég veit hvað ég ætla að segja. Ég hringi sjálf(ur).“'
    }
  },

  // ==========================================================================
  // GÖMLU LEIKIRNIR (skref 2–5): ekki lengur í flæðinu. Fer út með skrefum 7–9.
  // ==========================================================================
  // Nálgunarspilin (mechanic_plan.md 1.2)
  hond: {
    spyrja:   { icon: '❓', name: 'Spyrja',     note: 'Þú velur hvað kemur í ljós. Öruggt, en kostar umferð.' },
    hlusta:   { icon: '👂', name: 'Hlusta',     note: 'Skjólstæðingurinn velur sjálfur hvað hann sýnir. Einu sinni á kvöldi.' },
    leggja:   { icon: '🤲', name: 'Leggja til', note: 'Þú bregst við einhverju sem er komið í ljós.' },
    fullyrda: { icon: '❗', name: 'Fullyrða',   note: 'Þú bregst við einhverju sem þú veist ekki fyrir víst. Einu sinni á kvöldi.' }
  },

  // Línan fyrir ofan höndina. {nafn} = nafn skjólstæðings.
  leidbein: {
    upphitun: 'Atvik dagsins liggja á hvolfi. Veldu nálgunarspil úr hendinni.',
    spyrja: 'SPYRJA: veldu spil á hvolfi. Það snýst og ræður leiðinni.',
    hlusta: 'HLUSTA: ýttu aftur á Hlusta. Þá ræður {nafn} hvað kemur í ljós.',
    leggjaUpphitun: 'LEGGJA TIL: veldu Málsvörnina sem liggur til hliðar.',
    fullyrda: 'FULLYRÐA: veldu spil á hvolfi. Það ræður leiðinni án þess að þú sjáir það.',
    leikur: 'Veldu nálgunarspil og svo spilið á borðinu.',
    leikurHlusta: 'HLUSTA: ýttu aftur á Hlusta.',
    lagmark: 'LÁGMARK: leikurinn sjálfur kemur í skrefi {skref}. Spilaðu hvaða nálgunarspili sem er á spilið til að ljúka.',
    bida: '…',
    ekkiHer: 'Þetta spil virkar ekki þarna.',
    veljaFyrst: 'Veldu fyrst nálgunarspil úr hendinni.',
    notad: 'Þetta spil er búið að nota í kvöld.',
    hlustaEngin: 'Ekkert liggur á hvolfi lengur.',
    leggjaEkkert: 'Ekkert sem hægt er að bregðast við er komið í ljós.',
    fullyrdaLaest: 'Opnast frá Degi 3 ef Traust er 70% eða meira.',
    malsvornGra: 'Málsvörnin bíður betri tíma.',
    // Samstarf: Skiptimarkaðurinn (1.9)
    samstarfUmferd: 'UMFERÐ {n} AF 3: {nafn} leggur fram ósk. Veldu nálgunarspil.',
    samstarfFalin: 'UMFERÐ {n} AF 3: {nafn} sneri óskinni aftur á hvolf. Spyrja eða Hlusta snýr henni.',
    samstarfSpyrja: 'SPYRJA: ýttu aftur á Spyrja. {nafn} segir hvaða ósk er heilög. Óskin í þessari umferð stendur óbreytt.',
    samstarfHlusta: 'HLUSTA: ýttu aftur á Hlusta. {nafn} sýnir sína raunverulegu ósk. Hún stendur óbreytt.',
    samstarfLeggja: 'LEGGJA TIL: ýttu á óskina til að samþykkja hana, eða á áhyggjuspil til að lækka hana um þrep.',
    samstarfFullyrda: 'FULLYRÐA: veldu óskina sem þú heldur að sé heilög. Óskin í þessari umferð stendur óbreytt.',
    samstarfFalinLeggja: 'Óskin liggur á hvolfi. Spyrja eða Hlusta snýr henni fyrst.',
    samstarfVarlegt: 'Óskin er þegar á varlegasta þrepi.',
    samstarfVelja: 'SAMNINGUR: veldu 2 óskir ({n}/2) og skrifaðu undir.',
    samstarfMest2: 'Samningurinn hefur aðeins 2 skilmála. Ýttu á valda ósk til að taka hana út.',
    samstarfHond: 'Nú er samið: veldu 2 óskir á borðinu.',
    // Fræða & þjálfa: Hindrunin talar (1.8). {hugsun} = hugsun umferðarinnar.
    fraedaUmferd: 'UMFERÐ {n} AF 3: hindrunin segir {hugsun} Veldu nálgunarspil.',
    fraedaSpyrja: 'SPYRJA: ýttu aftur á Spyrja. {nafn} segir hvað býr að baki. Rétta staðreyndin verður merkt, en ekkert opnast núna.',
    fraedaHlusta: 'HLUSTA: ýttu aftur á Hlusta. {nafn} fær að tjá tilfinninguna og eitt hugrekkisspil opnast.',
    fraedaLeggja: 'LEGGJA TIL: veldu staðreyndina sem svarar hugsuninni. Lyftu spilunum til að lesa þau.',
    fraedaFullyrda: 'FULLYRÐA: ýttu aftur á Fullyrða („Þú getur þetta alveg“). Virkar ef Traust er 80% eða meira; annars lækkar það.',
    fraedaSpurt: 'Þú veist þegar hvað býr að baki. Rétta staðreyndin er merkt.',
    // Málsvörn: Æfingin (1.10). Farið yfir fyrra símtal og næsta samtal undirbúið.
    malsvornUmferd: 'UMFERÐ {n} AF 3: {nafn} kvíðir fyrir þessari setningu úr símtalinu. Veldu nálgunarspil; línan fer á talpunktaspjaldið.',
    malsvornFalinUmferd: 'UMFERÐ {n} AF 3: {nafn} sneri setningunni á hvolf. Spyrja eða Hlusta snýr henni aftur.',
    malsvornSpyrja: 'SPYRJA („Hvað myndir þú vilja segja?“): ýttu aftur á Spyrja. {nafn} skrifar línuna í eigin orðum: góð ef Traust er 80% eða meira eða eftir Hlusta, annars gölluð.',
    malsvornHlusta: 'HLUSTA: ýttu aftur á Hlusta. {nafn} fær að tjá kvíðann. Línan stendur auð, en Spyrja gefur gott svar það sem eftir er kvöldsins.',
    malsvornLeggja: 'LEGGJA TIL: veldu erfiðu setninguna. Þú gefur fyrirmynd að svari: góð lína, en í þínum orðum.',
    malsvornFullyrda: 'FULLYRÐA („Þú getur svarað þessu sjálfur“): ýttu aftur á Fullyrða. Ef Traust er 80% eða meira: góð lína í eigin orðum og auka stig. Annars gölluð lína og Traust lækkar.',
    malsvornFalin: 'Setningin liggur á hvolfi. Spyrja eða Hlusta snýr henni fyrst.'
  },

  // Fræða & þjálfa: Hindrunin talar (1.8): viðmótstexti
  fraedaUi: {
    hugsun: 'HUGSUN',
    molnud: 'Hugsunin molnaði.',
    stadreynd: 'STAÐREYND',
    stadreyndStutt: 'STAÐR.',
    hugrekki: 'HUGREKKI',
    laest: 'LÆST',
    thori: 'ÞORI!',
    laestLina: 'Læst: þorir ekki enn.',
    opid: 'Opið: þorir.',
    farid: 'Farið: gamla mynstrið tók það.',
    fjoldi: 'Hugrekki: {n} af 3'
  },

  // Málsvörn: Æfingin (1.10): viðmótstexti
  malsvornUi: {
    lina: 'LÍNA {n}',
    aud: 'AUÐ',
    audLina: 'Auð lína á talpunktaspjaldinu.',
    hans: 'EIGIN ORÐ',
    thin: 'ÞÍN ORÐ',
    gallad: 'GALLAÐ',
    kvidi: 'KVÍÐIR',
    kvidiLabel: 'ÚR SÍMTALINU',
    falin: 'Á HVOLFI',
    fjoldi: 'Góðar línur í eigin orðum: {n} af 3',
    talpunktar: 'Talpunktarnir heyrast í samtalinu síðar',
    upphitunLina: 'Símtalið situr enn eftir. Má fara yfir það og æfa næsta samtal.',
    upphitunStake: 'Undirbýr samtal sem skjólstæðingurinn á sjálfur eftir'
  },

  // Samstarf (1.9): viðmótstexti (ekki persónutexti)
  samstarfUi: {
    threp: {
      gentle:    { stutt: 'VARLEGT',  nafn: 'Varlegt skref' },
      balanced:  { stutt: 'PASSLEGT', nafn: 'Passlegt skref' },
      ambitious: { stutt: 'METNAÐUR', nafn: 'Metnaðarfullt stökk' }
    },
    // Hvaðan óskin kemur (frammistaðan á spilaborði dagsins). {alag} = álag í %.
    astaeda: {
      alag: 'Olli mesta álaginu í dag ({alag}%).',
      flaedi: 'Gekk vel í flæði í dag.',
      spilad: 'Spilað í dag.',
      ospilad: 'COPM-markmið sem komst ekki að í dag.',
      mismatch: 'Passaði illa í dag.',
      annad: 'Úr stokknum.'
    },
    ahyggjur: {
      alag: { title: 'Hátt álag', line: 'Álagið fór í {alag}% í dag.' },
      hindrun: { line: 'Hindrun liggur enn í stokknum.' },
      moho: { line: 'Veikasta MOHOST-sviðið í dag: {svid} ({kodi}).' }
    },
    heilog: 'Heilög ósk: gefur hana ekki eftir.',
    samningurHeiti: 'Samningur um morgundaginn',
    virt: 'Heilaga óskin virt',
    ekkiVirt: 'Heilaga óskin ekki með',
    raunhaef: 'Raunhæfur samningur',
    oraunhaef: 'Metnaðarfullt eftir þungan dag',
    rett: 'Fullyrða hitti',
    midi: 'Samningsmiðinn fylgir á spilaborðið á morgun.',
    laegra: '−{n}% upphafsálag á morgun'
  },

  // Heiti leiðanna (viðmót)
  leidir: {
    adapt: 'Aðlaga',
    coach: 'Fræða & þjálfa',
    collab: 'Samstarf',
    advocate: 'Málsvörn'
  },

  // Varatexti skjólstæðingsins (ef persónan hefur ekki sinn eigin)
  upphitun: {
    opnun: '[VANTAR TEXTA] „Dagurinn er búinn. Hvað eigum við að skoða saman?“',
    valid: '[VANTAR TEXTA] „Allt í lagi. Tökum það fyrir.“',
    spyrja: {
      adapt: '[VANTAR TEXTA] „Já… þetta verkefni tók á.“',
      coach: '[VANTAR TEXTA] „Þetta þvældist fyrir mér í allan dag.“',
      collab: '[VANTAR TEXTA] „Morgundagurinn, já. Hvernig á hann að vera?“'
    },
    fullyrda: '[VANTAR TEXTA] „…Allt í lagi. Tökum þetta þá.“'
  },
  hlusta: {
    adapt: '[VANTAR TEXTA] „Það sem sat mest í mér var þetta verkefni.“',
    coach: '[VANTAR TEXTA] „Það sem sat mest í mér var þessi hindrun.“',
    collab: '[VANTAR TEXTA] „Það sem sat mest í mér er morgundagurinn.“',
    advocate: '[VANTAR TEXTA] „Það sem sat mest í mér er símtalið.“'
  },
  // Samstarf (1.9). {osk} = heiti óskarinnar.
  samstarf: {
    osk: '[VANTAR TEXTA] „Á morgun langar mig: {osk}.“',
    heilagtLina: '[VANTAR TEXTA] „{osk}: það gef ég ekki eftir.“',
    raunveruleg: '[VANTAR TEXTA] „Það sem ég vil í alvöru er {osk}.“',
    samthykkt: '[VANTAR TEXTA] „Gott. Þá er það ákveðið.“',
    laekkad: '[VANTAR TEXTA] „…Allt í lagi. Aðeins minna þá.“',
    undirskrift: '[VANTAR TEXTA] „Hvaða tvö atriði eigum við að festa fyrir morgundaginn?“'
  },
  vidbrogd: {
    fullyrdaRett: ['[VANTAR TEXTA] „…Já. Hvernig vissirðu það?“'],
    fullyrdaRangt: ['[VANTAR TEXTA] „Nei. Það er ekki það.“']
  },
  // Aðlaga (1.0b): almenn skref eftir hlutverki spilsins (roleHint: work, prep, calm) þegar
  // persónan hefur ekki sín eigin. linsa: 'env' (umhverfi) | 'occ' (verkið) | 'person' (aðferð).
  // Ekkert er merkt `sart` hér, svo skrefið sem tók á ræðst af spilinu og deginum.
  // svarSart = svarið ef ÞETTA skref tók á: segir AF HVERJU, og það bendir á réttu leiðina
  // (1.0b: aldrei falið svar). svarIlagi (valfrjálst) = annars; varatexti er í adlaga.svarIlagi.
  // merki = það sem sést á spilinu eftir aðlögun á 3 stigum.
  undirskref: {
    work: [
      {
        texti: '[VANTAR TEXTA] Koma sér af stað',
        linsa: 'person',
        svarSart: '[VANTAR TEXTA] „Að koma mér af stað. Ég fór of geyst og kunni ekki að fara rólega af stað.“',
        merki: '[VANTAR TEXTA] Mjúk byrjun'
      },
      {
        texti: '[VANTAR TEXTA] Vinnuaðstaðan',
        linsa: 'env',
        svarSart: '[VANTAR TEXTA] „Aðstaðan. Ég þurfti að beygja mig og teygja allan tímann.“',
        merki: '[VANTAR TEXTA] Betri vinnuaðstaða'
      },
      {
        texti: '[VANTAR TEXTA] Sjálft verkið',
        linsa: 'occ',
        svarSart: '[VANTAR TEXTA] „Verkið sjálft. Það var of stórt í einu lagi.“',
        merki: '[VANTAR TEXTA] Verkinu skipt í hluta'
      },
      {
        texti: '[VANTAR TEXTA] Halda út til enda',
        linsa: 'person',
        svarSart: '[VANTAR TEXTA] „Að halda út. Ég tók engin hlé og keyrði mig út.“',
        merki: '[VANTAR TEXTA] Hlé á miðri leið'
      }
    ],
    prep: [
      {
        texti: '[VANTAR TEXTA] Finna til það sem þarf',
        linsa: 'env',
        svarSart: '[VANTAR TEXTA] „Að finna allt til. Dótið var út um allt og ég þurfti að leita.“',
        merki: '[VANTAR TEXTA] Allt á einum stað'
      },
      {
        texti: '[VANTAR TEXTA] Raða í rétta röð',
        linsa: 'occ',
        svarSart: '[VANTAR TEXTA] „Röðin. Það voru of mörg atriði í einu og allt fór í graut.“',
        merki: '[VANTAR TEXTA] Skrifaður gátlisti'
      },
      {
        texti: '[VANTAR TEXTA] Muna öll skrefin',
        linsa: 'person',
        svarSart: '[VANTAR TEXTA] „Að muna allt. Ég hafði enga aðferð til að halda utan um það.“',
        merki: '[VANTAR TEXTA] Minnismiði'
      },
      {
        texti: '[VANTAR TEXTA] Byrja á réttum tíma',
        linsa: 'occ',
        svarSart: '[VANTAR TEXTA] „Tíminn. Verkið var ekki sett á neinn ákveðinn tíma.“',
        merki: '[VANTAR TEXTA] Fastur upphafstími'
      }
    ],
    calm: [
      {
        texti: '[VANTAR TEXTA] Gefa sér leyfi',
        linsa: 'person',
        svarSart: '[VANTAR TEXTA] „Að leyfa mér að hvíla mig. Ég kann það bara ekki.“',
        merki: '[VANTAR TEXTA] Leyfi til að hvíla sig'
      },
      {
        texti: '[VANTAR TEXTA] Finna rólegan stað',
        linsa: 'env',
        svarSart: '[VANTAR TEXTA] „Staðurinn. Það var hvergi friður fyrir hávaða.“',
        merki: '[VANTAR TEXTA] Fastur rólegur staður'
      },
      {
        texti: '[VANTAR TEXTA] Stoppa í miðju verki',
        linsa: 'occ',
        svarSart: '[VANTAR TEXTA] „Að stoppa. Verkið hafði enga eðlilega pásu.“',
        merki: '[VANTAR TEXTA] Hlé sett inn í verkið'
      },
      {
        texti: '[VANTAR TEXTA] Snúa aftur til verka',
        linsa: 'occ',
        svarSart: '[VANTAR TEXTA] „Að byrja aftur. Það var ekkert skýrt næsta skref eftir hléð.“',
        merki: '[VANTAR TEXTA] Skýr endurkoma'
      }
    ]
  },

  // Fræða & þjálfa: Hindrunin talar (1.8). Lykill = hindrun (curse_doubt o.s.frv.);
  // _almennt er notað fyrir hindrun sem hvorki persónan né þessi skrá hefur texta fyrir.
  // Staðreyndirnar eiga að byggja á glossary.js (regla 12).
  fraeda: {
    molnar: '[VANTAR TEXTA] „…Já. Það er satt.“',
    rangt: '[VANTAR TEXTA] „Hm. Það breytir engu.“',
    strax: '[VANTAR TEXTA] „Allt í lagi. Ég geri það núna.“'
  },
  hindranir: {
    _almennt: {
      hugsanir: [
        {
          texti: '[VANTAR TEXTA] „Hvað ef þetta fer allt illa?“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 1',
          rangt: '[VANTAR TEXTA] Röng staðreynd 1'
        },
        {
          texti: '[VANTAR TEXTA] „Ég ræð ekki við þetta.“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 2',
          rangt: '[VANTAR TEXTA] Röng staðreynd 2'
        },
        {
          texti: '[VANTAR TEXTA] „Það er best að sleppa þessu.“',
          rett: '[VANTAR TEXTA] Rétt staðreynd 3',
          rangt: '[VANTAR TEXTA] Röng staðreynd 3'
        }
      ],
      hugrekki: [
        '[VANTAR TEXTA] Hugrekki 1',
        '[VANTAR TEXTA] Hugrekki 2',
        '[VANTAR TEXTA] Hugrekki 3'
      ],
      spyrja: '[VANTAR TEXTA] „Í alvöru? Ég óttast að bregðast.“',
      hlusta: '[VANTAR TEXTA] „Það er gott að fá að segja þetta upphátt.“'
    }
  },

  // Málsvörn: Æfingin (1.10). Setningarnar sjálfar eru í persónutextanum (aefing).
  malsvorn: {
    hlusta: '[VANTAR TEXTA] „Það er gott að fá að segja upphátt hvað ég kvíði fyrir.“',
    fyrirmynd: '[VANTAR TEXTA] „Já… svona gæti ég sagt það.“',
    lok: '[VANTAR TEXTA] „Nú veit ég betur hvað ég ætla að segja.“'
  },

  // Lok næsta dags þegar samningsmiðinn var á spilaborðinu (Samstarf, 3 stig)
  samningur: {
    virtur: '[VANTAR TEXTA] „Við stóðum við samninginn í dag.“',
    brotinn: '[VANTAR TEXTA] „Samningurinn hélt ekki alveg í dag.“'
  },
  mynstur: {
    tegund: 'felur',
    heiti: 'Gamla mynstrið',
    hnappur: 'Bíddu aðeins',
    gerist: ['[VANTAR TEXTA] „Æi, gleymdu þessu.“'],
    stoppad: ['[VANTAR TEXTA] „…Já. Allt í lagi.“']
  }
};
