// ============================================================================
// GUNNAR — TEXTI NÝJA EFLINGARTÍMANS (js/clients/gunnar/enablement.js)
// Hleðst á eftir gunnar/data.js. Snið: mechanic_plan.md, kafli 5.1.
// Inniheldur aðeins virku reitina: fornofn, hlusta, undirskref, hugsanir,
// vogin, aefing (simtalid) og samningur.
// ============================================================================
CLIENT_GUNNAR.enablement = {
  fornofn: { nf: 'hann', thf: 'hann', thgf: 'honum', ef: 'hans' },

  // Valskjárinn: passar við allar þrjár spurningarnar (EF_TEXT.val.spyrja)
  hlusta: {
    adapt: '„Þetta verk við borðið í dag. Hluturinn rann til eins og á svelli og það þarf að laga uppsetninguna.“',
    coach: '„Sama nöldrið í hausnum allan daginn. Ég þoli ekki þegar hausinn fer í þoku.“',
    collab: '„Morgundagurinn. Ég ætla ekki að sitja eins og letingi — en ég nenni ekki að sprengja vélina heldur.“',
    advocate: '„Símtalið við Stein. Ég hljómaði eins og einhver vælandi lærlingur og það gerist ekki aftur.“'
  },

  // Aðlaga (1.5): 4 skref á borðinu, nákvæmlega eitt er sart: true og segir AF HVERJU.
  undirskref: {
    // Trélíkan af línuskútu (kjarnaverkefnið): umhverfið var vandinn
    gunnar_model: [
      { texti: 'Mæla og merkja kjöl', linsa: 'occ',
        svar: '„Ekkert mál. Reglustikan og blýanturinn hlýða hægri hendinni alveg.“' },
      { texti: 'Velja réttan hefil', linsa: 'person',
        svar: '„Það var létt. Ég þekki enn mína hefla.“' },
      {
        texti: 'Spóna skrokkinn',
        linsa: 'env',
        sart: true,
        svar: '„Þetta. Skrokkurinn skautaði um slétta borðið um leið og ég lagði hefilinn á. Ég eyddi öllum kraftinum í að elta hann eins og auli.“',
        leidir: {
          env: { n: 'Snöggfest borðþvinga', d: 'Skrokkurinn situr pikkfastur í mjúkri þvingu á borðinu og hreyfist ekki um millimetra.' },
          occ: { n: 'Styttri spænir', d: 'Taka minna í einu með heflinum. Hjálpar aðeins, en skrokkurinn rennur samt til.' },
          person: { n: 'Halla líkamanum að', d: 'Kenna honum að styðja borðbrúnina með mjöðminni. Hjálpar aðeins, en skrokkurinn situr ekki fastur.' }
        },
        rettSkyring: 'skrokkurinn sat ekki fastur á borðinu: umhverfið var vandinn',
        merki: 'Borðþvinga',
        takk: '„Snöggfest þvinga… Auðvitað. Á sjónum er allt bundið niður áður en unnið er. Þarna hugsaðirðu.“'
      },
      { texti: 'Pússa og skoða línuna', linsa: 'occ',
        svar: '„Bara gaman. Geirþrúður á eftir að elska hvað skrokkurinn er sléttur.“' }
    ],

    // Flokka bolta og smáhluti (COPM-markmið gu_bolts): verkið var vandinn
    gu_bolts: [
      { texti: 'Setja bakkann á mottuna', linsa: 'env',
        svar: '„Ekkert vesen. Stammottan hélt bakkanum pikkföstum.“' },
      {
        texti: 'Flokka alla boltana í einu',
        linsa: 'occ',
        sart: true,
        svar: '„Þetta. Ég hellti úr öllum þremur kössunum á borðið í einu eins og bjáni. Eftir tuttugu mínútur var höndin búin og ég fór í flumbrugang.“',
        leidir: {
          occ: { n: 'Einn kassi í einu', d: 'Flokka eina stærð og einn bakka í senn með stuttri hvíld á milli. Höndin og hausinn halda nákvæmninni.' },
          env: { n: 'Stærri bakki', d: 'Breiðari bakki á borðinu. Hjálpar aðeins, en hrúgan er samt of mikil í einni lotu.' },
          person: { n: 'Önnur gripstilling', d: 'Æfa nýtt fingurgrip á skrúfunum. Hjálpar aðeins, en tuttugu mínútur í einu þreyta samt höndina.' }
        },
        rettSkyring: 'hann reyndi að flokka of mikið í einni lotu: verkinu þurfti að skipta niður',
        merki: 'Einn bakki í einu',
        takk: '„Einn kassi í einu og svo pása. Einfalt — eins og þetta á að vera.“'
      },
      { texti: 'Merkja hólfin', linsa: 'person',
        svar: '„Gekk fínt. Þá veit maður hvar allt er.“' },
      { texti: 'Ganga frá bakkanum', linsa: 'env',
        svar: '„Hægra megin á hillunni. Ekkert mál.“' }
    ],

    // Einhend matargerð (COPM-markmið gu_kitchen): umhverfið var vandinn
    gu_kitchen: [
      { texti: 'Taka hráefnin fram', linsa: 'occ',
        svar: '„Tók smá stund, en ekkert kjaftæði.“' },
      {
        texti: 'Skera grænmetið',
        linsa: 'env',
        sart: true,
        svar: '„Þetta. Skurðarbrettið skautaði um eldhúsbekkinn eins og bátur í brælu og gulrótin rúllaði undir ísskáp. Ég ætla ekki að láta Geirþrúði koma heim að því.“',
        leidir: {
          env: { n: 'Stammotta & festibretti', d: 'Stammotta undir skurðarbretti með pinnum heldur bæði brettinu og grænmetinu kyrru.' },
          occ: { n: 'Kaupa niðurskorið', d: 'Sleppa því að skera sjálfur. Hjálpar stundum, en leysir ekki vinnuna við bekkinn.' },
          person: { n: 'Skera hægar', d: 'Fara enn varlegar með hnífinn. Hjálpar aðeins, en brettið rennur samt til.' }
        },
        rettSkyring: 'brettið og hráefnið sátu ekki föst á bekknum: umhverfið var vandinn',
        merki: 'Festibretti',
        takk: '„Festibretti og stammotta. Nú fær Geirþrúður alvöru mat — án þess að gulrætur fljúgi um gólfið.“'
      },
      { texti: 'Hræra í pottinum', linsa: 'env',
        svar: '„Pottafestingin hélt — hann hreyfðist ekki um millimetra.“' },
      { texti: 'Bera matinn fram', linsa: 'occ',
        svar: '„Einn diskur á bakka. Bara eins og á veitingastað.“' }
    ]
  },

  // Fræða & þjálfa: Hugsanirnar koma (1.6) — fyrir allar 5 hindranirnar
  hugsanir: {
    // Óreiðukast (byrjunarhindrun). 3 stig → Skipulagt vinnusvæði
    curse_clutter: {
      tegundir: [
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Eitt horn á borðinu í einu sparar tíma alla vikuna.',
          hugsanir: ['„Það tekur heilan dag að koma röð á þetta drasl.“', '„Ég eyði meiri tíma í að leita að skrúfum en að vinna.“', '„Ég nenni þessu ekki í dag.“'] },
        { takn: 'hradi', nafn: 'FESTING', stadreynd: 'Ein góð festing kemur í stað annarrar handar við borðið.',
          hugsanir: ['„Allt rennur til á þessu helvítis borði.“', '„Ég þarf tvær hendur til að halda þessu kyrru.“', '„Þetta borð er bara ekki gert fyrir mig.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Skipulagt vinnurými er grunnur að öruggri einhendri vinnu.',
          hugsanir: ['„Til hvers að raða? Þetta fer strax í rugl.“', '„Þetta er bara kjaftæði með einni hendi.“', '„Ég fæ enga alvöru vinnu unna hér.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Alvöru vélvirki þarf ekki sérútbúið borð.“',
        stadreynd: 'Alvöru vélvirki lagar vinnubekkinn að verkinu.' },
      byrja: '„Borðið er eins og vélarrúm hjá byrjanda — allt laust og ekkert á sínum stað.“',
      nadi: '„…Andskotinn, þarna rann það aftur.“',
      kjarniNadi: '„…Kannski á ég bara ekki heima við vinnuborð lengur.“',
      kjarniStodvud: '„…Rétt. Góður vélvirki stillir bekkinn fyrst. Engir aular við mitt borð.“',
      stodvud: ['„Já… það er rétt.“', '„Ókei. Það stenst.“', '„Hmph. Sanngjarnt.“'],
      ekki: '„Ha? Nei, ég var ekki að spá í því.“',
      anda: '„…Inn. Og út. Kæluventillinn opinn.“',
      lok: {
        1: '„Helsta draslið er farið. En það er enn sitthvað laust.“',
        2: '„Hausinn er skýrari og borðið orðið mannsæmandi.“',
        3: '„Óreiðukast… nei. Nú liggur allt á sínum stað.“'
      }
    },

    // „Get þetta ekki“ (byrjunarhindrun og eftir bakslag). 3 stig → Ég get tekið eitt skref
    curse_doubt: {
      tegundir: [
        { takn: 'hradi', nafn: 'HRAÐI', stadreynd: 'Ný aðferð tekur tíma að venjast, en hraðinn vex með æfingu.',
          hugsanir: ['„Fjórar mínútur að ná einum bolta eins og einhver auli.“', '„Ég er orðinn fjórum sinnum hægari en áður.“', '„Hlutir sem tóku sekúndu taka nú hálftíma.“'] },
        { takn: 'tilgangur', nafn: 'TILGANGUR', stadreynd: 'Einhend lausn er ekki uppgjöf heldur verkleg aðlögun.',
          hugsanir: ['„Geirþrúður er fljótari að gera þetta sjálf.“', '„Ég er bara fyrir í eldhúsinu.“', '„Til hvers að reyna þegar allt rennur til?“'] },
        { takn: 'folk', nafn: 'VORKUNN', stadreynd: 'Hjálpartæki og festingar eru verkfæri, ekki merki um veikleika.',
          hugsanir: ['„Allir stara á vinstri ermina mína.“', '„Fólk vorkennir mér þegar ég bið um festingu.“', '„Ég ætla ekki að vera neinn sjúklingur.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ef ég get ekki séð um mitt og Geirþrúði, hvaða gagn er þá í mér?“',
        stadreynd: 'Vélvirkjahæfni og virði þitt sitja í útsjónarseminni, ekki í tveimur höndum.' },
      byrja: '„Einn laus bolti og mér líður eins og ég sé orðinn gagnslaus.“',
      nadi: '„…Æ. Þetta bítur í.“',
      kjarniNadi: '„…Kannski er vélvirkinn í mér bara búinn.“',
      kjarniStodvud: '„…Nei. Heilinn er enn á sínum stað — og ég stend enn með Geirþrúði.“',
      stodvud: ['„Já… það er rétt.“', '„Ókei. Það stenst.“', '„Hmph. Sanngjarnt.“'],
      ekki: '„Ha? Nei, ég var ekki að spá í því.“',
      anda: '„…Inn. Og út. Kæluventillinn opinn.“',
      lok: {
        1: '„Eitthvað af þokunni fór. En efinn er þarna enn.“',
        2: '„Það var erfitt. En mesta kjaftæðið í hausnum er farið.“',
        3: '„Get þetta ekki… kjaftæði. Ég tek eitt skref með réttri festingu.“'
      }
    },

    // Ytri pressa (eftir símtalið við Stein). 3 stig → Skýr mörk
    curse_pressure: {
      tegundir: [
        { takn: 'folk', nafn: 'ÁLIT', stadreynd: 'Steinn þekkir ekki einhendar lausnir fyrr en hann sér þær virka.',
          hugsanir: ['„Steinn heldur að ég sé bara tafir á gólfinu.“', '„Strákarnir á verkstæðinu halda að ég sé búinn.“', '„Hann heldur að ég sé að biðja um sérmeðferð.“'] },
        { takn: 'klukka', nafn: 'TÍMI', stadreynd: 'Góð uppsetning sparar tíma þegar til lengdar lætur.',
          hugsanir: ['„Ég verð að sanna mig strax í þessari viku.“', '„Ef ég tef bekkinn missi ég plássið.“', '„Ég þarf að skila sama hraða strax.“'] },
        { takn: 'hradi', nafn: 'FLÝTIR', stadreynd: 'Flýtir án undirbúnings eykur hættu á slysum og mistökum.',
          hugsanir: ['„Ég keyri bara harðar á einum strokki.“', '„Það er ekki tími fyrir hvíld á verkstæði.“', '„Ég bít bara á jaxlinn og harka þetta af mér.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég er bara vandamál sem verkstæðið þarf að leysa.“',
        stadreynd: 'Hagnýt aðlögun er lausn, ekki vandamál.' },
      byrja: '„Orðin hans Steins um tafir og vafstur sitja enn í mér.“',
      nadi: '„…Kannski hefur þessi þrjóski karl rétt fyrir sér.“',
      kjarniNadi: '„…Kannski er ég bara orðinn byrði á verkstæðinu.“',
      kjarniStodvud: '„…Nei. Ég mæti með lausn á borðið, ekki afsakanir.“',
      stodvud: ['„Já… það er rétt.“', '„Ókei. Það stenst.“', '„Hmph. Sanngjarnt.“'],
      ekki: '„Ha? Nei, ég var ekki að spá í því.“',
      anda: '„…Inn. Og út. Kæluventillinn opinn.“',
      lok: {
        1: '„Pressan er minni. En ég heyri enn í Steini.“',
        2: '„Efasemdir hans eru ekki staðreyndir. Ég sýni honum teikninguna.“',
        3: '„Ytri pressa… nei. Ég set skýr mörk og læt verkin tala.“'
      }
    },

    // Efi (iðjuþjálfinn hlustaði ekki eða talaði niður). 3 stig → Opið samtal
    curse_efi: {
      tegundir: [
        { takn: 'folk', nafn: 'TRAUST', stadreynd: 'Góð endurhæfing byggir á hreinskilni beggja vegna borðsins.',
          hugsanir: ['„Hér talar enginn hreint út.“', '„Bara vorkunn og bæklingafrasar.“', '„Sama kerfisbullið og alls staðar.“'] },
        { takn: 'tilgangur', nafn: 'GAGN', stadreynd: 'Þú mátt segja beint út þegar æfing eða ráð passar þér ekki.',
          hugsanir: ['„Þetta hjálpar mér ekkert heima hjá Geirþrúði.“', '„Ég gæti alveg eins verið úti í skúr.“', '„Tóm tímasóun.“'] },
        { takn: 'hradi', nafn: 'STJÓRN', stadreynd: 'Þú heldur sjálfur stjórninni á þínum vinnubrögðum.',
          hugsanir: ['„Hér ætlar einhver skrifstofumaður að stjórna mér.“', '„Þeir hlusta ekki á reynslu mína.“', '„Ég ræð engu hérna.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Það þýðir ekkert að tala við þetta fólk — ég fer bara heim.“',
        stadreynd: 'Að segja skýrt hvað vantar gefur samstarfinu stefnu.' },
      byrja: '„Ég er ekki alveg sannfærður um að þú sért að hlusta á mig.“',
      nadi: '„…Það er betra að gera þetta bara einn.“',
      kjarniNadi: '„…Ég á víst bara að pakka saman og fara heim.“',
      kjarniStodvud: '„…Ókei. Ég segi þér þá bara beint út þegar þú ert að bulla.“',
      stodvud: ['„Já… það er rétt.“', '„Ókei. Það stenst.“', '„Hmph. Sanngjarnt.“'],
      ekki: '„Ha? Nei, ég var ekki að spá í því.“',
      anda: '„…Inn. Og út. Kæluventillinn opinn.“',
      lok: {
        1: '„Efasemdirnar minnkuðu aðeins. En við verðum að tala hreint út.“',
        2: '„Gott að hreinsa loftið. Ekkert sykurhúðað bull.“',
        3: '„Opið samtal… Já. Þannig virka hlutirnir.“'
      }
    },

    // Mótþrói (markmiði þvingað upp á hann). 3 stig → Mitt eigið markmið
    curse_pushback: {
      tegundir: [
        { takn: 'tilgangur', nafn: 'MARKMIÐ', stadreynd: 'Markmið sem þú velur sjálfur skila langbestum árangri.',
          hugsanir: ['„Þetta markmið var ekki mitt val.“', '„Ég nenni ekki að elta einhvern annarra lista.“', '„Þetta skiptir engu máli fyrir mig.“'] },
        { takn: 'hradi', nafn: 'ÁLAG', stadreynd: 'Rétt áskorun er hvorki of létt né of brött.',
          hugsanir: ['„Þetta þrep er hreint rugl fyrir mig.“', '„Annaðhvort leikskóli eða beint í kaf.“', '„Hraðinn passar mér ekki.“'] },
        { takn: 'folk', nafn: 'STJÓRN', stadreynd: 'Þú ert skipstjórinn á eigin endurhæfingu.',
          hugsanir: ['„Ég læt engan stýra mér eins og lærlingi.“', '„Ég þekki mín verk best sjálfur.“', '„Hér á að hlýða, ekki hugsa.“'] }
      ],
      kjarni: { takn: 'sjalfsmynd', nafn: 'SJÁLFSMYND',
        hugsun: '„Ég stjórna engu hérna inni.“',
        stadreynd: 'Markmiðin eiga að byggja á því sem þú sjálfur vilt ná.' },
      byrja: '„Það er bara ein manneskja sem fær að segja mér fyrir verkum, og hún er gift mér.“',
      nadi: '„…Ég nenni ekki þessu plani.“',
      kjarniNadi: '„…Ég ræð greinilega engu hér.“',
      kjarniStodvud: '„…Ókei. Ég vel sjálfur næsta áfanga — þá stend ég við hann.“',
      stodvud: ['„Já… það er rétt.“', '„Ókei. Það stenst.“', '„Hmph. Sanngjarnt.“'],
      ekki: '„Ha? Nei, ég var ekki að spá í því.“',
      anda: '„…Inn. Og út. Kæluventillinn opinn.“',
      lok: {
        1: '„Spennan minnkaði aðeins. En markmiðið þarf að vera mitt.“',
        2: '„Næst setjum við kúrsinn saman á mínum forsendum.“',
        3: '„Mitt eigið markmið… Já. Nú stýri ég sjálfur.“'
      }
    }
  },

  // Samstarf: vogaskálin (1.7).
  // Tölur stilltar svo með hverju ♥ ganga nákvæmlega 3 af 10 samsetningum upp (munur mest 1, skylda talin með).
  vogin: {
    skylda: { texti: 'Morgunverkin heima', alag: 3, ahugi: 0 },
    hjartaVerk: {
      gunnar_model: { texti: 'Smíða línuskútuna', alag: 5, ahugi: 4,
        segir: '„Skútan handa Geirþrúði. Hún smíðast ekki sjálf.“',
        tekid: '„Ha? Á skútan hennar að safna ryki enn einn daginn?“' },
      gu_bolts: { texti: 'Flokka bolta í festubakka', alag: 5, ahugi: 4,
        segir: '„Alvöru flokkun. Þá þegir Steinn þegar hann sér það.“',
        tekid: '„Bakkar bíða þá bara. Eins og ég nenni því.“' },
      gu_tidy_bench: { texti: 'Skipuleggja vinnuborðið', alag: 4, ahugi: 3,
        segir: '„Hvert verkfæri hægra megin á sínum stað. Ekkert drasl.“',
        tekid: '„Borðið bíður þá bara í óreiðunni.“' },
      gu_kitchen: { texti: 'Elda kvöldmat fyrir Geirþrúði', alag: 3, ahugi: 2,
        segir: '„Heitur matur þegar hún kemur heim. Það gerir hana glaða.“',
        tekid: '„Hvað, á Geirþrúður að elda sjálf eftir langan vinnudag?!“' },
      gu_evening_pace: { texti: 'Kvöldstopp á réttum tíma', alag: 2, ahugi: 2,
        segir: '„Loka skúrnum fyrir mat og setjast hjá Geirþrúði. Fínt.“',
        tekid: '„Jæja, þá verður hún ekki glöð í kvöld.“' },
      gu_harbour_walk: { texti: 'Bryggjuganga við höfnina', alag: 2, ahugi: 2,
        segir: '„Sjávarloft og enginn blaðrandi bjáni í kring. Fínt.“',
        tekid: '„Jæja, ég fer þá ekkert niður á bryggju.“' }
    },
    verk: [
      { id: 'teikning', texti: 'Teikna vélabekk fyrir Stein', alag: 1, ahugi: 3,
        segir: '„Vélvirkjateikning. Hreinar línur, ekkert bull.“' },
      { id: 'bord', copm: 'gu_tidy_bench', texti: 'Skipuleggja vinnuborðið', alag: 3, ahugi: 2,
        segir: '„Verkfærin hægra megin. Það sparar skap.“' },
      { id: 'elda', copm: 'gu_kitchen', texti: 'Elda kvöldmat fyrir Geirþrúði', alag: 2, ahugi: 1,
        segir: '„Stammotta undir pottinn og góður matur handa henni.“' },
      { id: 'bryggja', copm: 'gu_harbour_walk', texti: 'Bryggjuganga við höfnina', alag: 1, ahugi: 2,
        segir: '„Smá sjávarloft í friði. Fínt.“' },
      { id: 'hvild', texti: 'Kvöldstopp & hvíld', alag: -2, ahugi: 0,
        segir: '„Hvíld? Hmph… ókei, ef Geirþrúður vill það.“' },
      // Varaverk: kemur aðeins inn ef eitt verkanna hér að ofan er ♥
      { id: 'skrufur', texti: 'Sækja þvingu í byggingavöruverslun', alag: 2, ahugi: 2,
        segir: '„Inn, borga, út. Ekkert hangsi.“' }
    ],
    byrja: '„Ókei, morgundagurinn. Ég ætla ekki að sitja eins og sófakartafla — setjum alvöru verk á borðið.“',
    tekid: '„Fínt. Það bíður þá til næsta dags.“',
    lok: {
      3: '„Þetta er dagur sem stendur á réttum kili. Og eitthvað sem skiptir máli.“',
      thungt: '„Ég klára þetta alveg. …Eða sprengi ketilinn og Geirþrúður verður brjáluð.“',
      lett: '„Hvað er þetta, frídagur? Ég gæti gert helmingi meira.“',
      hjarta: '„{verk} fór út af borðinu? …Jæja, þá verður ekkert úr því.“'
    }
  },

  // Málsvörn: síminn á borðinu (1.8). Farið yfir símtal Steins (day2_steinn);
  // talpunktarnir heyrast þegar Gunnar hringir sjálfur (day5_call_back).
  aefing: {
    adv_steinn: [
      {
        simtal: 'day2_steinn',
        fyrir: 'day5_call_back',
        heiti: 'Símtalið við Stein verkstjóra',
        lysing: 'Steinn hringdi á Degi 2 og efaðist um einhenda uppsetningu á vélabekknum. Gunnar gaf eftir og hljómaði eins og hann væri að biðjast afsökunar.',
        samthykkt: '„…Já, gerum það. Ég ætla ekki að hljóma eins og einhver vælandi lærlingur við Stein aftur.“',
        simtalid: {
          hinn: 'STEINN',
          vid: 'Stein',
          lengd: '2:04',
          linur: [
            { hver: 'hinn', t: '„Sæll Gunnar! Við erum að endurskipuleggja vélabekkinn og flokkunarverkefnin hérna á verkstæðinu. Ég vildi heyra hljóðið í þér — heldurðu í alvörunni að einhend uppsetning borgi sig?“' },
            {
              hver: 'hann',
              t: '„Sæll Steinn… ég er enn að venjast þessu og það tekur lengri tíma en áður.“',
              betra: '„Sæll Steinn. Já, hún borgar sig — rétt uppsetning skiptir meira máli en tvær hendur.“',
              vidbragd: '„…Hlustaðu á mig. Ég byrjaði strax að tala mig niður eins og einhver auli.“',
              seinna: 'Einhend uppsetning kostar engar tafir þegar borðið er rétt útbúið.'
            },
            { hver: 'hinn', t: '„Það er einmitt það sem ég óttast — við höfum ekki efni á að bekkurinn tefjist bara út af einhverju vafstri og sérlausnum.“' },
            {
              hver: 'hann',
              t: '„Já… iðjuþjálfinn minn segir að þvinga og bakki geti hjálpað, en ég veit ekki hvort þú nennir að breyta bekknum.“',
              betra: '„Þvinga og flokkunarbakki eru ekki vafstur — ég hanna uppsetninguna sjálfur svo hún skili fullum afköstum.“',
              vidbragd: '„…Ég faldi mig á bak við þig í stað þess að tala eins og vélvirki. Hræðilegt.“',
              seinna: 'Þetta er ekki sérlausn fyrir einn mann — ég teiknaði uppsetningu sem flýtir flokkun fyrir allt verkstæðið.'
            },
            { hver: 'hinn', t: '„Ég þarf bara að sjá hagnýta lausn sem virkar áður en ég fer að breyta verkstæðinu. Heyrumst síðar í vikunni.“' },
            {
              hver: 'hann',
              t: '„…Já. Bless.“',
              betra: '„Ég kem með teikninguna og prufuna sjálfur í næstu viku — þá sérðu hana í verki.“',
              vidbragd: '„Ég lagði bara á og lét hann eiga síðasta orðið. Aldrei aftur.“',
              seinna: 'Ég er búinn að prófa þetta í verki hér og get sýnt þér hana á bekknum á fimm mínútum.'
            }
          ],
          byrja: '„Ég er ekkert spenntur fyrir að heyra sjálfan mig hiksta eins og lærling. …En spilum þetta.“',
          lok: {
            1: '„Ég heyrði hvar ég klúðraði því. Ég þarf bara að festa þetta í hausnum.“',
            2: '„Nú er ég með svör sem halda vatni þegar ég hringi í hann.“',
            3: '„Ég hringi sjálfur í Stein með teikninguna. Engar afsakanir — bara staðreyndir.“'
          }
        }
      }
    ]
  },

  // Lok næsta dags þegar samkomulagsmiðinn var á spilaborðinu (Samstarf, 3 stig)
  samningur: {
    virtur: '„Samkomulagið hélt í dag. Enginn aulagangur — og Geirþrúður verður glöð.“',
    brotinn: '„Samkomulagið fór út um gluggann í dag. Þrjóskan tók stýrið eins og venjulega.“'
  }
};
