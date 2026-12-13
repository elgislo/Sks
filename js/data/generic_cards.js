// ============================================================================
// 4. GENERIC CARD CATALOG (Reusable across ALL clients — future data/generic_cards.js)
//    6 RIASEC buckets (18 cards) + 15 OCEAN buckets (30 cards) + 3 Curses = 51 generic cards
// ============================================================================
const GENERIC_CARDS = {
  // --- RIASEC: R (Verklegt / Realistic) ---
  r_wood: {
    id:'r_wood', art:'wood', name:'Trésmíði', cost:1, base:15, load:20, tag:'R', shortStat:'★15 • Verklegt',
    desc:'Handavinna með verkfærum sem skilar áþreifanlegum árangri.', domain:'mot',
    group:'riasec', catKey:'R', catVal:'R', starter:true,
    metaWhy:'Klassísk R-iðja (Verklegt): vinna í höndunum með áþreifanleg efni og verkfæri. Virkar sterkt fyrir skjólstæðinga með R-áhugasvið en reynist þungt ef viðkomandi hefur engan áhuga á handavinnu.'
  },
  r_garden: {
    id:'r_garden', art:'garden', name:'Garðyrkja úti', cost:1, base:13, load:-10, tag:'R', shortStat:'★13 • -10% álag',
    desc:'Verkleg útivera í rólegu umhverfi — hreyfing sem léttir á spennu (-10%).', domain:'env', solo:true,
    group:'riasec', catKey:'R', catVal:'R', starter:false,
    metaWhy:'R-iðja (Verklegt) sem blandar saman líkamlegri vinnu, útiveru og ró. Gott dæmi um stigbreytta verklega iðju sem lækkar streitu og hentar þeim sem þurfa minna álag.'
  },
  r_bike: {
    id:'r_bike', art:'wood', name:'Hjólaviðgerð', cost:2, base:24, load:28, tag:'R', shortStat:'★24 • Ver óreiðu',
    desc:'Tæknileg viðgerð í höndunum sem ver gegn óreiðuógn.', domain:'mot', counters:'clutter',
    group:'riasec', catKey:'R', catVal:'R', starter:false,
    metaWhy:'R-iðja (Verklegt): vélræn viðgerð þar sem árangurinn sést strax. Hærra álag og orka en stór umbun fyrir R-skjólstæðinga.'
  },

  // --- RIASEC: I (Greinandi / Investigative) ---
  i_code: {
    id:'i_code', art:'code', name:'Forritun', cost:1, base:15, load:22, tag:'I', shortStat:'★15 • Rökvísi',
    desc:'Lausnaleit og kerfisbundin hugsun við tölvu í ró.', domain:'vol', solo:true,
    group:'riasec', catKey:'I', catVal:'I', starter:true,
    metaWhy:'Kjarna I-iðja (Greinandi): snýst um greiningu, rökvísi og að skilja hvernig kerfi virka. Krefst einbeitingar en kveikir sterkt á Vilja hjá I-einstaklingum.'
  },
  i_puzzle: {
    id:'i_puzzle', art:'blueprint', name:'Rökþraut & tafl', cost:1, base:12, load:14, tag:'I', shortStat:'★12 • +1 spil',
    desc:'Hugræn áskorun sem skýrir hugann og dregur +1 spil.', domain:'vol', draw:1,
    group:'riasec', catKey:'I', catVal:'I', starter:false,
    metaWhy:'I-iðja (Greinandi): kerfisbundin þrautalausn með litlu líkamlegu álagi. Hjálpar skjólstæðingi að sjá næstu skref (+1 spil).'
  },
  i_read: {
    id:'i_read', art:'book', name:'Fræðilestur', cost:1, base:13, load:-12, tag:'I', shortStat:'★13 • -12% álag',
    desc:'Kafa ofan í áhugavert viðfangsefni í ró og næði (-12% álag).', domain:'pat', solo:true,
    group:'riasec', catKey:'I', catVal:'I', starter:false,
    metaWhy:'I-iðja (Greinandi): forvitni og þekkingarleit í kyrrð. Kælir líkamlegt og andlegt álag hjá I-skjólstæðingi en reynist þungt ef enginn áhugi er til staðar.'
  },

  // --- RIASEC: A (Listrænt / Artistic) ---
  a_paint: {
    id:'a_paint', art:'paint', name:'Vatnslitun', cost:1, base:14, load:-12, tag:'A', shortStat:'★14 • -12% álag',
    desc:'Frjáls myndsköpun án strangs ramma — tjáning sem róar hugann (-12%).', domain:'vol',
    group:'riasec', catKey:'A', catVal:'A', starter:true,
    metaWhy:'Klassísk A-iðja (Listrænt): opin, skapandi tjáning sem róar skapandi fólk — en veldur óþægindum og álagi (+15% refsingu) hjá rökvísum skjólstæðingum án A-áhuga.'
  },
  a_photo: {
    id:'a_photo', art:'paint', name:'Ljósmyndun úti', cost:1, base:13, load:18, tag:'A', shortStat:'★13 • Auga/List',
    desc:'Fanga liti, birtu og stemningu í nánasta umhverfi.', domain:'env', solo:true,
    group:'riasec', catKey:'A', catVal:'A', starter:false,
    metaWhy:'A-iðja (Listrænt): sameinar sjónræna sköpun og hreyfingu úti. Skilar góðum tengslum við umhverfið.'
  },
  a_music: {
    id:'a_music', art:'music', name:'Tónlistarsköpun', cost:2, base:23, load:26, tag:'A', shortStat:'★23 • Flæði',
    desc:'Semja laglínur eða spila á hljóðfæri af tilfinningu.', domain:'vol',
    group:'riasec', catKey:'A', catVal:'A', starter:false,
    metaWhy:'A-iðja (Listrænt): djúp tilfinningaleg tjáning og listræn áskorun. Sterkur Viljahvati fyrir A-skjólstæðinga.'
  },

  // --- RIASEC: S (Félagslegt / Social) ---
  s_cafe: {
    id:'s_cafe', art:'coffee', name:'Kaffihúsaspjall', cost:1, base:14, load:18, tag:'S', shortStat:'★14 • Samskipti',
    desc:'Hitta fólk, spjalla og hlusta í lifandi umhverfi.', domain:'pat',
    group:'riasec', catKey:'S', catVal:'S', starter:true,
    metaWhy:'Kjarna S-iðja (Félagslegt): nærist á samskiptum og tengslum við fólk. Ef skjólstæðingur hefur ekki S-áhugasvið (eða er innhverfur) reynist þetta þreytandi og óþægilegt.'
  },
  s_volunteer: {
    id:'s_volunteer', art:'heart', name:'Sjálfboðastarf', cost:2, base:22, load:26, tag:'S', shortStat:'★22 • Aðstoð',
    desc:'Gefa af sér og hjálpa öðrum í samfélaginu.', domain:'vol',
    group:'riasec', catKey:'S', catVal:'S', starter:false,
    metaWhy:'S-iðja (Félagslegt): tilgangur í gegnum umhyggju, stuðning og félagslegt framlag. Öflugur Viljahvati fyrir S-fólk.'
  },
  s_groupfit: {
    id:'s_groupfit', art:'group', name:'Hópaleikfimi', cost:1, base:12, load:-16, tag:'S', shortStat:'★12 • -16% álag',
    desc:'Hreyfing í hópi með leiðbeinanda — kælir álag og ver gegn verkjum.', domain:'mot', counters:'pain',
    group:'riasec', catKey:'S', catVal:'S', starter:false,
    metaWhy:'S-iðja (Félagslegt): félagsleg hvatning í hreyfingu. Frábært fyrir félagslynda en getur valdið kvíða hjá einverufólki.'
  },

  // --- RIASEC: E (Frumkvæði / Enterprising) ---
  e_event: {
    id:'e_event', art:'event', name:'Skipuleggja viðburð', cost:2, base:22, load:26, tag:'E', shortStat:'★22 • ×1.5 næsta',
    desc:'Taka forystu, leiða hóp og koma hlutum í framkvæmd.', domain:'env', setsPrep:true,
    group:'riasec', catKey:'E', catVal:'E', starter:true,
    metaWhy:'Kjarna E-iðja (Frumkvæði): forysta, ábyrgð og að hrinda verkefnum í framkvæmd með öðrum. Kveikir á fólki með E-áhugasvið.'
  },
  e_pitch: {
    id:'e_pitch', art:'event', name:'Kynning & málflutn.', cost:1, base:16, load:24, tag:'E', shortStat:'★16 • Forysta',
    desc:'Kynna hugmyndir og sannfæra aðra með skýrum málflutningi.', domain:'vol',
    group:'riasec', catKey:'E', catVal:'E', starter:false,
    metaWhy:'E-iðja (Frumkvæði): metnaður, áhrif og sýnileiki. Hátt orku- og álagsstig en mikil umbun fyrir E-skjólstæðinga.'
  },
  e_sideproj: {
    id:'e_sideproj', art:'code', name:'Hliðarverkefni', cost:1, base:14, load:20, tag:'E', shortStat:'★14 • +1⚡',
    desc:'Setja sér skýrt markmið, byggja upp verkefni og skila +1⚡.', domain:'vol', energyGain:1,
    group:'riasec', catKey:'E', catVal:'E', starter:false,
    metaWhy:'E-iðja (Frumkvæði): frumkvöðlahugsun og drifkraftur sem skapar eigin skriðþunga (+1⚡).'
  },

  // --- RIASEC: C (Skipulag / Conventional) ---
  c_checklist: {
    id:'c_checklist', art:'checklist', name:'Gátlisti dagsins', cost:1, base:13, load:16, tag:'C', shortStat:'★13 • +1 spil',
    desc:'Skýr verklisti: dregur +1 spil, gefur ×1.5 og ver gegn óreiðu.', domain:'pat', draw:1, setsPrep:true, counters:'clutter',
    group:'riasec', catKey:'C', catVal:'C', starter:true,
    metaWhy:'Kjarna C-iðja (Skipulag): skráning, röð og skýr kerfi. Gefur öryggi og yfirsýn hjá fólki sem elskar reglu og mælanlegan árangur.'
  },
  c_ledger: {
    id:'c_ledger', art:'checklist', name:'Heimilisbókhald', cost:1, base:14, load:18, tag:'C', shortStat:'★14 • Yfirsýn',
    desc:'Fara yfir tölur, reikninga og halda fjármálum í röð.', domain:'pat', counters:'clutter',
    group:'riasec', catKey:'C', catVal:'C', starter:false,
    metaWhy:'C-iðja (Skipulag): nákvæmni, tölur og kerfisbundin skráning. Mjög róandi fyrir C-áhugasvið en leiðinlegt fyrir aðra.'
  },
  c_archive: {
    id:'c_archive', art:'tidy', name:'Flokka skjöl & skrár', cost:1, base:12, load:14, tag:'C', shortStat:'★12 • ×1.5 næsta',
    desc:'Koma möppum, pósti og skjölum í skýrt kerfi.', domain:'env', setsPrep:true, counters:'clutter',
    group:'riasec', catKey:'C', catVal:'C', starter:false,
    metaWhy:'C-iðja (Skipulag): skapar reglu í umhverfinu og undirbýr næstu verkefni (×1.5).'
  },

  // ==========================================================================
  // OCEAN: O (Víðsýni / Openness) — Lágt / Mið / Hátt
  // ==========================================================================
  ol_routine: {
    id:'ol_routine', art:'coffee', name:'Föst morgunrútína', cost:1, base:11, load:-10, tag:'O:Lágt', shortStat:'★11 • -10% & +1⚡',
    desc:'Sama trausta morgunrútínan á hverjum degi — róar (-10%) og gefur +1⚡.', domain:'pat', energyGain:1,
    group:'ocean', catKey:'O', catVal:'Lágt', starter:true,
    metaWhy:'OCEAN O: Lágt (Kunnuglegt & stöðugt): fólk með lága víðsýni nýtur sín best í föstum, kunnuglegum venjum sem veita öryggi og lækka spennu.'
  },
  ol_recipe: {
    id:'ol_recipe', art:'cook', name:'Þekkt uppskrift', cost:1, base:12, load:-12, tag:'O:Lágt', shortStat:'★12 • -12% álag',
    desc:'Elda gamlan uppáhaldsrétt eftir nákvæmri, þekktri uppskrift — róar (-12%).', domain:'pat',
    group:'ocean', catKey:'O', catVal:'Lágt', starter:false,
    metaWhy:'OCEAN O: Lágt: fyrirsjáanleg og örugg iðja sem krefst ekki tilraunastarfsemi og veitir hugarró.'
  },
  om_route: {
    id:'om_route', art:'walk', name:'Ný gönguleið', cost:1, base:12, load:16, tag:'O:Mið', shortStat:'★12 • +1⚡',
    desc:'Hæfileg tilbreyting í daglegum takti — gefur +1⚡ orku.', domain:'pat', energyGain:1,
    group:'ocean', catKey:'O', catVal:'Mið', starter:true,
    metaWhy:'OCEAN O: Mið (Hófleg víðsýni): vill traustan grunn en kann vel við hagnýta, smáa tilbreytingu sem meikar sens.'
  },
  om_setup: {
    id:'om_setup', art:'tidy', name:'Aðlaga vinnuaðstöðu', cost:1, base:13, load:14, tag:'O:Mið', shortStat:'★13 • Ver óreiðu',
    desc:'Prófa skynsamlega breytingu á uppröðun og verja gegn óreiðu.', domain:'env', counters:'clutter',
    group:'ocean', catKey:'O', catVal:'Mið', starter:false,
    metaWhy:'OCEAN O: Mið: hagnýt nýsköpun — ekki listræn tilraun, heldur rökrétt endurbót á daglegu umhverfi.'
  },
  oh_cook: {
    id:'oh_cook', art:'cook', name:'Tilraunaeldamennska', cost:1, base:15, load:22, tag:'O:Hátt', shortStat:'★15 • Nýjungar',
    desc:'Blanda saman nýjum hráefnum án uppskriftar — forvitni og frelsi.', domain:'vol',
    group:'ocean', catKey:'O', catVal:'Hátt', starter:true,
    metaWhy:'OCEAN O: Hátt (Mikil víðsýni): nærist á nýjungum, tilraunum og óvæntum hugmyndum. Óhentugt fyrir fólk sem vill fastan ramma.'
  },
  oh_sketch: {
    id:'oh_sketch', art:'paint', name:'Hugmyndavinna', cost:1, base:13, load:16, tag:'O:Hátt', shortStat:'★13 • +1 spil',
    desc:'Láta hugann reika, skissa hugmyndir og draga +1 spil.', domain:'vol', draw:1,
    group:'ocean', catKey:'O', catVal:'Hátt', starter:false,
    metaWhy:'OCEAN O: Hátt: frjálst hugmyndaflæði og skapandi forvitni sem opnar nýja möguleika (+1 spil).'
  },

  // ==========================================================================
  // OCEAN: C (Samviskusemi / Conscientiousness) — Lágt / Mið / Hátt
  // ==========================================================================
  cl_stroll: {
    id:'cl_stroll', art:'walk', name:'Spontan rölt án plans', cost:0, base:9, load:-16, tag:'C:Lágt', shortStat:'0⚡ • -16% álag',
    desc:'Ganga út án tímaplans eða gátlista — léttir á pressu.', domain:'pat',
    group:'ocean', catKey:'C', catVal:'Lágt', starter:true,
    metaWhy:'OCEAN C: Lágt (Frjálst flæði): fólk með lága samviskusemi kafnar í stífum gátlistum en blómstrar þegar það fær sveigjanlegt rými.'
  },
  cl_free: {
    id:'cl_free', art:'music', name:'Opið sköpunarhlé', cost:1, base:12, load:14, tag:'C:Lágt', shortStat:'★12 • +1⚡',
    desc:'Fylgja augnablikinu í 20 mínútur — endurnærir og gefur +1⚡.', domain:'vol', energyGain:1,
    group:'ocean', catKey:'C', catVal:'Lágt', starter:false,
    metaWhy:'OCEAN C: Lágt: sveigjanleg, óskipulögð iðja sem minnkar kvíða yfir „að standast strangar kröfur“.'
  },
  cm_plan: {
    id:'cm_plan', art:'checklist', name:'Létt dagskrá', cost:1, base:12, load:16, tag:'C:Mið', shortStat:'★12 • Ver óreiðu',
    desc:'Skrifa niður 2–3 aðalatriði dagsins — sveigjanlegur rammi.', domain:'pat', counters:'clutter',
    group:'ocean', catKey:'C', catVal:'Mið', starter:true,
    metaWhy:'OCEAN C: Mið: mátulegt skipulag án ofstjórnunar — heldur þræðinum án þess að verða stíft.'
  },
  cm_tidy: {
    id:'cm_tidy', art:'tidy', name:'Stutt tiltekt', cost:1, base:11, load:-10, tag:'C:Mið', shortStat:'★11 • -10% & ver',
    desc:'10 mínútna létt hreinsun á aðalsvæðinu — róar (-10%) og ver óreiðu.', domain:'env', counters:'clutter',
    group:'ocean', catKey:'C', catVal:'Mið', starter:false,
    metaWhy:'OCEAN C: Mið: raunsætt og létt markmið sem heldur heimilinu í horfinu og léttir á huganum.'
  },
  ch_tidy: {
    id:'ch_tidy', art:'tidy', name:'Skipulögð tiltekt', cost:1, base:13, load:20, tag:'C:Hátt', shortStat:'★13 • ×1.5 næsta',
    desc:'Hver hlutur á sínum stað! Ver gegn óreiðu og kveikir á ×1.5!', domain:'env', setsPrep:true, counters:'clutter',
    group:'ocean', catKey:'C', catVal:'Hátt', starter:true,
    metaWhy:'OCEAN C: Hátt (Röð & agi): óreiða lamar fólk með hátt C, en skýr tiltekt veitir strax stjórn og eykur afköst í næsta verki (×1.5).'
  },
  ch_schedule: {
    id:'ch_schedule', art:'checklist', name:'Tímasett verkáætlun', cost:1, base:14, load:18, tag:'C:Hátt', shortStat:'★14 • +1 & ×1.5',
    desc:'Skref-fyrir-skref áætlun: dregur +1 spil, gefur ×1.5 og ver óreiðu.', domain:'pat', draw:1, setsPrep:true, counters:'clutter',
    group:'ocean', catKey:'C', catVal:'Hátt', starter:false,
    metaWhy:'OCEAN C: Hátt: nákvæmni og fyrirhyggja eru ofurkraftur hárrar samviskusemi þegar vikan er skipulögð.'
  },

  // ==========================================================================
  // OCEAN: E (Úthverfa / Extraversion) — Lágt / Mið / Hátt
  // ==========================================================================
  el_swim: {
    id:'el_swim', art:'swim', name:'Sund í rólegheitum', cost:1, base:14, load:-14, tag:'E:Lágt', shortStat:'★14 • -14% & ver',
    desc:'Synda í ró á eigin hraða — kælir (-14%), ver gegn verkjum og kveikir á [E: Lágt]!', domain:'mot', solo:true, counters:'pain',
    group:'ocean', catKey:'E', catVal:'Lágt', starter:true,
    metaWhy:'OCEAN E: Lágt (Innhverfa): líkamleg endurheimt í eigin heimi án spjalls eða félagslegrar pressu. Kælir álag og hleður batteríin hjá innhverfu fólki.'
  },
  el_walk: {
    id:'el_walk', art:'walk', name:'Göngutúr einn', cost:1, base:14, load:20, tag:'E:Lágt', shortStat:'★14 • Einvera',
    desc:'Ganga einn úti í fersku lofti — kveikir á [E: Lágt]!', domain:'vol', solo:true,
    group:'ocean', catKey:'E', catVal:'Lágt', starter:false,
    metaWhy:'OCEAN E: Lágt: hljóðlát útivera einn gefur skýrleika og ró, ólíkt háværu hópastarfi.'
  },
  em_friend: {
    id:'em_friend', art:'walk', name:'Ganga með vini', cost:1, base:13, load:18, tag:'E:Mið', shortStat:'★13 • 1-á-1',
    desc:'Róleg ganga með einni traustri manneskju.', domain:'vol',
    group:'ocean', catKey:'E', catVal:'Mið', starter:true,
    metaWhy:'OCEAN E: Mið (Jafnvægi): nýtur félagsskapar í litlum skömmtum (einn á einn) án hávaða fjölmennis.'
  },
  em_coffee: {
    id:'em_coffee', art:'coffee', name:'Kaffi einn á einn', cost:1, base:11, load:-12, tag:'E:Mið', shortStat:'★11 • -12% & +1⚡',
    desc:'Stuttur, hlýr kaffibolli með einum kunningja — róar (-12%) og gefur +1⚡.', domain:'pat', energyGain:1,
    group:'ocean', catKey:'E', catVal:'Mið', starter:false,
    metaWhy:'OCEAN E: Mið: félagsleg tengsl í stuttum, viðráðanlegum ramma sem næra og róa án þess að tæma orkuna.'
  },
  eh_group: {
    id:'eh_group', art:'group', name:'Hópastarf í sal', cost:1, base:15, load:22, tag:'E:Hátt', shortStat:'★15 • Hópur',
    desc:'Lífleg hópavinna og samræður við marga í einu.', domain:'vol',
    group:'ocean', catKey:'E', catVal:'Hátt', starter:true,
    metaWhy:'OCEAN E: Hátt (Úthverfa): úthverft fólk fær orku af hópum og fjöri — en ef þú setur innhverfan skjólstæðing (eins og Jónas) í hópastarf verður hann örmagna!'
  },
  eh_gamenight: {
    id:'eh_gamenight', art:'group', name:'Spilakvöld með hópi', cost:1, base:14, load:18, tag:'E:Hátt', shortStat:'★14 • +1 spil',
    desc:'Fjölmennt spilakvöld og hlátur — dregur +1 spil.', domain:'pat', draw:1,
    group:'ocean', catKey:'E', catVal:'Hátt', starter:false,
    metaWhy:'OCEAN E: Hátt: félagsleg örvun og gleði í stórum hópi sem lyftir skapi úthverfra.'
  },

  // ==========================================================================
  // OCEAN: A (Samvinnuþýði / Agreeableness) — Lágt / Mið / Hátt
  // ==========================================================================
  al_solo: {
    id:'al_solo', art:'shield', name:'Einkaverkefni', cost:1, base:14, load:20, tag:'A:Lágt', shortStat:'★14 • Sjálfstætt',
    desc:'Gera hlutina algjörlega á eigin forsendum án málamiðlana.', domain:'vol', solo:true,
    group:'ocean', catKey:'A', catVal:'Lágt', starter:true,
    metaWhy:'OCEAN A: Lágt (Sjálfstæði & beinskeytni): fólk með lágt A vill ráða sér sjálft og forðast tilgerð eða hópþrýsting.'
  },
  al_bounds: {
    id:'al_bounds', art:'shield', name:'Setja skýr mörk', cost:1, base:12, load:-18, tag:'A:Lágt', shortStat:'★12 • -18% álag',
    desc:'Segja hreint og beint „nei“ við óraunhæfum kröfum.', domain:'env',
    group:'ocean', catKey:'A', catVal:'Lágt', starter:false,
    metaWhy:'OCEAN A: Lágt: styrkleiki þess að standa fast á sínu og vernda eigin tíma og orku.'
  },
  am_pacing: {
    id:'am_pacing', art:'pacing', name:'Stuttar lotur', cost:0, base:9, load:-20, tag:'A:Mið', shortStat:'0⚡ • -20% & ×1.5',
    desc:'Sanngjörn málamiðlun við sjálfan sig: kælir -20% og gefur ×1.5!', domain:'env', setsPrep:true, counters:'pain',
    group:'ocean', catKey:'A', catVal:'Mið', starter:true,
    metaWhy:'OCEAN A: Mið (Jafnvægi samvinnu & marka): getur unnið vel með iðjuþjálfa í samstarfi en stendur samt á sínum mörkum.'
  },
  am_check: {
    id:'am_check', art:'coffee', name:'Heiðarleg endurgjöf', cost:1, base:13, load:16, tag:'A:Mið', shortStat:'★13 • Jafnvægi',
    desc:'Ræða hreinskilnislega hvað virkar og hvað ekki.', domain:'pat',
    group:'ocean', catKey:'A', catVal:'Mið', starter:false,
    metaWhy:'OCEAN A: Mið: heilbrigð samvinna þar sem manneskjan er bæði tillitssöm og heiðarleg um eigin mörk.'
  },
  ah_help: {
    id:'ah_help', art:'heart', name:'Aðstoða félaga', cost:1, base:14, load:20, tag:'A:Hátt', shortStat:'★14 • Hlýja',
    desc:'Rétta öðrum hjálparhönd — hlýja og samkennd í verki.', domain:'vol',
    group:'ocean', catKey:'A', catVal:'Hátt', starter:true,
    metaWhy:'OCEAN A: Hátt (Hlýja & umhyggja): finnur mikinn tilgang í að styðja aðra, en þarf stundum hjálp við að gleyma ekki sjálfum sér.'
  },
  ah_bake: {
    id:'ah_bake', art:'cook', name:'Baka fyrir aðra', cost:1, base:13, load:18, tag:'A:Hátt', shortStat:'★13 • Umhyggja',
    desc:'Gleðja fjölskyldu eða nágranna með nýbökuðu.', domain:'pat',
    group:'ocean', catKey:'A', catVal:'Hátt', starter:false,
    metaWhy:'OCEAN A: Hátt: hlýleg dagleg iðja sem styrkir tengsl og samkennd.'
  },

  // ==========================================================================
  // OCEAN: N (Næmi / Neuroticism) — Lágt / Mið / Hátt
  // ==========================================================================
  nl_hiit: {
    id:'nl_hiit', art:'stretch', name:'Krefjandi þrekæfing', cost:1, base:17, load:26, tag:'N:Lágt', shortStat:'★17 • Sterkt þol',
    desc:'Kröftug áskorun sem reynir á þol án þess að valda kvíða.', domain:'mot',
    group:'ocean', catKey:'N', catVal:'Lágt', starter:true,
    metaWhy:'OCEAN N: Lágt (Tilfinningalegt jafnaðargeð): fólk með lágt N þolir háa spennu og beinar áskoranir án þess að kvíði yfirtaki.'
  },
  nl_improv: {
    id:'nl_improv', art:'event', name:'Óvænt áskorun', cost:1, base:15, load:22, tag:'N:Lágt', shortStat:'★15 • +1 spil',
    desc:'Taka óvænt verkefni með jafnaðargeði og draga +1 spil.', domain:'vol', draw:1,
    group:'ocean', catKey:'N', catVal:'Lágt', starter:false,
    metaWhy:'OCEAN N: Lágt: stöðugt taugakerfi sem bregst rólega við óvæntum breytingum.'
  },
  nm_stretch: {
    id:'nm_stretch', art:'stretch', name:'Teygjur & losun', cost:1, base:10, load:-24, tag:'N:Mið', shortStat:'★10 • Kælir -24%',
    desc:'Kælir álagið (-24%) og ver gegn 💥 verkja-/spennuógn!', domain:'mot', counters:'pain',
    group:'ocean', catKey:'N', catVal:'Mið', starter:true,
    metaWhy:'OCEAN N: Mið (Eðlileg streituviðbrögð): venjulega yfirvegaður en þarf líkamlega losun þegar álag og verkir safnast upp.'
  },
  nm_rest: {
    id:'nm_rest', art:'rest', name:'Markviss hvíld', cost:0, base:7, load:-30, tag:'N:Mið', shortStat:'0⚡ • Kælir -30%',
    desc:'Ókeypis endurheimt (0⚡) áður en álagið fer yfir strikið.', domain:'pat', solo:true,
    group:'ocean', catKey:'N', catVal:'Mið', starter:false,
    metaWhy:'OCEAN N: Mið: fyrirbyggjandi hvíld sem heldur taugakerfinu og líkamanum í Just-Right jafnvægi.'
  },
  nh_breath: {
    id:'nh_breath', art:'breath', name:'Öndunaræfing 4-7-8', cost:0, base:8, load:-32, tag:'N:Hátt', shortStat:'0⚡ • Kælir -32%',
    desc:'Róar taugakerfið strax (-32% álag) og ver gegn áfalli/verkjum.', domain:'pat', solo:true, counters:'pain',
    group:'ocean', catKey:'N', catVal:'Hátt', starter:true,
    metaWhy:'OCEAN N: Hátt (Mikið streitu- og kvíðanæmi): taugakerfið fer hratt í vörn, svo bein róunaraðferð (0⚡) er lykilverkfæri.'
  },
  nh_sensory: {
    id:'nh_sensory', art:'breath', name:'Skynróun í hljóði', cost:0, base:9, load:-28, tag:'N:Hátt', shortStat:'0⚡ • -28% álag',
    desc:'Minnka áreiti (ljós, hávaða) og ná jafnvægi í öruggu rými.', domain:'env', solo:true,
    group:'ocean', catKey:'N', catVal:'Hátt', starter:false,
    metaWhy:'OCEAN N: Hátt: skynræn umhverfisaðlögun sem dregur úr oförvun hjá streitunæmum skjólstæðingum.'
  },

  // --- UNIVERSAL BASE BREATHER CARD (ALWAYS IN EVERY STARTING DECK) ---
  gen_breather: {
    id:'gen_breather', art:'coffee', name:'Andrými / Kaffipása', cost:0, base:6, load:-18, tag:'GRUNN', shortStat:'0⚡ • -18% álag',
    desc:'Almenn hvíldarpása (0⚡) sem hentar öllum skjólstæðingum — kælir -18% álag.', domain:'pat',
    group:'base', catKey:'GRUNN', catVal:'Hvíld', starter:true,
    metaWhy:'Grunnbjargráð í daglegu lífi (MOHO Vanamynstur): allir skjólstæðingar byrja með einfalda 0⚡ hvíldarpásu í stokknum óháð OCEAN/RIASEC greiningu svo hægt sé að stýra álagi.'
  },

  // --- GENERIC OBSTACLE / CURSE CARDS ---
  curse_clutter: {
    id:'curse_clutter', art:'curse', name:'Óreiðukast', type:'curse', cost:1, base:0, load:0, tag:'HINDR', shortStat:'Stíflar hönd!',
    desc:'Óspilanleg hindrun í umhverfi! Brenndu hana með OSA í stokkavinnslunni.',
    group:'curse', catKey:'CURSE', catVal:'Hindrun',
    metaWhy:'Almenn umhverfishindrun (MOHO Umhverfi). Tekur pláss í hendi þar til iðjuþjálfi og skjólstæðingur forgangsraða henni burt með OSA-sjálfsmati.'
  },
  curse_doubt: {
    id:'curse_doubt', art:'curse', name:'„Get þetta ekki“', type:'curse', cost:1, base:0, load:0, tag:'ÁFALL', shortStat:'Úr bakslagi!',
    desc:'Brotin trú á eigin getu eftir 100% bakslag. Stíflar höndina!',
    group:'curse', catKey:'CURSE', catVal:'Áfall',
    metaWhy:'Klínísk afleiðing ofálags (Personal Causation brotnar). Bætist í stokkinn þegar farið er yfir 100% álagsmörk.'
  },
  curse_pressure: {
    id:'curse_pressure', art:'curse', name:'Ytri pressa', type:'curse', cost:1, base:0, load:0, tag:'PRESSA', shortStat:'Stíflar hönd!',
    desc:'Óraunhæfar kröfur úr umhverfi (vinnuveitandi / kerfi). Stíflar höndina!',
    group:'curse', catKey:'CURSE', catVal:'Pressa',
    metaWhy:'Félagsleg/kerfisbundin hindrun (MOHO Umhverfi). Sýnir hvernig utanaðkomandi pressa dregur úr svigrúmi skjólstæðingsins.'
  },
  curse_distrust: {
    id:'curse_distrust', art:'curse', name:'Vantraust', type:'curse', cost:1, base:0, load:0, tag:'TRAUST', shortStat:'Stíflar hönd!',
    desc:'Skjólstæðingur treystir þér ekki eftir harkalegt svar í viðtali. Stíflar höndina!',
    group:'curse', catKey:'CURSE', catVal:'Samskipti',
    metaWhy:'Brot í meðferðarsambandi (Therapeutic Relationship). Bætist í stokkinn þegar iðjuþjálfi velur augljóslega ófaglegt/harkalegt svar í viðtali — þarf að vinna burt með OSA.'
  }
};

