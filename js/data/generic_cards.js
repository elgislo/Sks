// ============================================================================
// 4. ALMENNUR SPILABANKI (100% MOHO ÁHUGALISTI & IÐJUSPIL — ÓHÁÐUR SKJÓLSTÆÐINGI)
//    • 5 raunverulegir flokkar MOHO Áhugalista (Modified Interest Checklist):
//      manual (Handverk), physical (Íþróttir/hreyfing), social (Félagsleg afþreying),
//      adl (Daglegar athafnir), cultural (Menning, listir & fræðsla).
//    • Hvert spil er raunveruleg iðja úr MOHO sem flokkast í viðeigandi MOHOST-svið
//      (vol, pat, comm, proc, mot, env) — styrkur þess ræðst af MOHOST (R/I/A/F)!
//    • Almenn grunniðjuspil + 5 hindrunarspil (með skýrum MOHO / CMOP-E rótum).
// ============================================================================

const MOHOST_KEYS = ['vol', 'pat', 'comm', 'proc', 'mot', 'env'];

const INTEREST_META = {
  manual:   { id:'manual',   icon:'🔧', name:'Handverk & smíði',           short:'Handverk',  desc:'Smíði, viðgerðir, verkfæri og áþreifanleg handavinna.' },
  physical: { id:'physical', icon:'🏃', name:'Íþróttir & líkamleg virkni', short:'Hreyfing',  desc:'Göngutúrar, sund, teygjur, útivist og líkamleg þjálfun.' },
  social:   { id:'social',   icon:'🤝', name:'Félagsleg afþreying',        short:'Félagslegt',desc:'Kaffihús, spilakvöld, spjall við vini og félagsstarf.' },
  adl:      { id:'adl',      icon:'🏠', name:'Daglegar athafnir (ADL)',    short:'Daglegt líf',desc:'Eldamennska, morgunrútína, heimili, garðyrkja og skipulag.' },
  cultural: { id:'cultural', icon:'🎨', name:'Menning, listir & fræðsla',  short:'Menning',   desc:'Vatnslitamálun, tónlist, lestur, greining og fræðsla.' }
};

const CMOP_LENS_META = {
  person: { id:'person', icon:'🧠', name:'Manneskja', desc:'Líkamlegt, hugrænt eða tilfinningalegt álag' },
  env:    { id:'env',    icon:'🏠', name:'Umhverfi',  desc:'Efnislegt, félagslegt, stofnana- eða menningarlegt umhverfi' },
  occ:    { id:'occ',    icon:'🛠️', name:'Iðja',      desc:'Kröfur sjálfs verkefnisins og framkvæmdar' }
};

const GENERIC_CARDS = {
  // ==========================================================================
  // A) 5 FLOKKAR MOHO ÁHUGALISTA (Modified Interest Checklist)
  //    30 raunveruleg iðjuspil (6 á flokk: 3 byrjunarspil + 3 kistu-/framhaldsspil)
  //    Hvert spil flokkast náttúrulega í viðeigandi MOHOST-svið (`domain`)!
  // ==========================================================================

  // --- 1. manual: Handverk & smíði ---
  int_man_bench: {
    id:'int_man_bench', art:'wood', name:'Smíði & viðgerð við borð', base:20, load:18, tag:'🔧 Handverk', shortStat:'★20 • Hreyfing',
    desc:'Áþreifanleg handavinna og viðgerðir við vinnuborðið.',
    domain:'mot', group:'interest', interestKey:'manual', socialMode:'solo', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Handverk): Áþreifanleg smíði og viðgerð — reynir á fínhreyfingar og Hreyfifærni.'
  },
  int_man_tools: {
    id:'int_man_tools', art:'tools', name:'Yfirfara tæki & áhöld', base:15, load:10, tag:'🔧 Handverk', shortStat:'★15 • +1 spil',
    desc:'Skoða, þrífa og stilla verkfæri í seilingarfjarlægð (+1 spil næst).',
    domain:'env', group:'interest', interestKey:'manual', socialMode:'any', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Handverk): Undirbúningur áhölda og rýmis — eflir efnislegt Umhverfi.'
  },
  int_man_craft: {
    id:'int_man_craft', art:'first_step', name:'Smáviðgerð í rólegheitum', base:13, load:-12, tag:'🔧 Handverk', shortStat:'★13 • -12% álag',
    desc:'Eitt lítið handtökaverk án pressu — róar álag (-12%) og nærir áhuga.',
    domain:'vol', group:'interest', interestKey:'manual', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Handverk): Viðráðanleg handavinna í ró — styrkir Hvatningu og ánægju.'
  },
  int_man_plan: {
    id:'int_man_plan', art:'workflow', name:'Teikna & mæla verkefni', base:17, load:10, tag:'🔧 Handverk', shortStat:'★17 • +1 spil',
    desc:'Skipuleggja mál og skref áður en skorið er til (+1 spil næst).',
    domain:'proc', group:'interest', interestKey:'manual', socialMode:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Handverk): Rökrétt áætlunargerð í verki — eflir Úrvinnslufærni.'
  },
  int_man_group: {
    id:'int_man_group', art:'wood', name:'Smíðahópur á verkstæði', base:20, load:18, tag:'🔧 Handverk', shortStat:'★20 • Hópur',
    desc:'Laga hluti og smíða saman með öðrum í lifandi félagsskap.',
    domain:'comm', group:'interest', interestKey:'manual', socialMode:'group', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Handverk • Félagslegt umhverfi): Sameinar handavinnu og samstarf í hópi.'
  },
  int_man_restore: {
    id:'int_man_restore', art:'heart', name:'Gera upp gamlan mun', base:22, load:18, tag:'🔧 Handverk', shortStat:'★22 • Merking',
    desc:'Gefa gömlum hlut nýtt líf með þolinmæði — sterkur innri drifkraftur.',
    domain:'vol', group:'interest', interestKey:'manual', socialMode:'solo', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Handverk): Merkingarbær handavinna sem nærir Vilja og gildi.'
  },

  // --- 2. physical: Íþróttir & líkamleg virkni ---
  int_phy_walk: {
    id:'int_phy_walk', art:'walk', name:'Göngutúr í fersku lofti', base:14, load:-16, tag:'🏃 Hreyfing', shortStat:'★14 • -16% álag',
    desc:'Róleg útivera á eigin hraða — hreinsar hugann og kælir álag (-16%).',
    domain:'mot', group:'interest', interestKey:'physical', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing): Endurnærandi útihreyfing sem styrkir Hreyfifærni.'
  },
  int_phy_stretch: {
    id:'int_phy_stretch', art:'stretch', name:'Liðkun & teygjur', base:14, load:6, tag:'🏃 Hreyfing', shortStat:'★14 • +1 spil',
    desc:'Varleg upphitun innan sársaukamarka — undirbýr líkamann (+1 spil).',
    domain:'mot', group:'interest', interestKey:'physical', socialMode:'any', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing): Stigbreytt líkamleg liðkun — undirbýr Hreyfifærni.'
  },
  int_phy_swim: {
    id:'int_phy_swim', art:'swim', name:'Sund & hreyfing í vatni', base:19, load:14, tag:'🏃 Hreyfing', shortStat:'★19 • Hreyfing',
    desc:'Flot og jöfn hreyfing í vatni sem styrkir líkamann á mjúkan hátt.',
    domain:'mot', group:'interest', interestKey:'physical', socialMode:'any', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing): Vatnsþjálfun dregur úr álagi á liði og eflir Hreyfifærni.'
  },
  int_phy_group: {
    id:'int_phy_group', art:'group', name:'Göngu- eða hópaleikfimi', base:20, load:16, tag:'🏃 Hreyfing', shortStat:'★20 • Hópur',
    desc:'Hreyfing í hvetjandi hópi — eflir bæði þrek og félagsleg tengsl.',
    domain:'comm', group:'interest', interestKey:'physical', socialMode:'group', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing • Hópur): Félagsleg hvatning í hreyfingu.'
  },
  int_phy_hike: {
    id:'int_phy_hike', art:'walk', name:'Útivist & gönguleið', base:21, load:18, tag:'🏃 Hreyfing', shortStat:'★21 • Útivist',
    desc:'Lengri ganga í náttúrunni — eflir þrek og gleði af útiveru.',
    domain:'vol', group:'interest', interestKey:'physical', socialMode:'any', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing): Náttúruupplifun og markmiðsdriven útivera nærir Vilja.'
  },
  int_phy_ergo: {
    id:'int_phy_ergo', art:'ergo', name:'Regluleg hreyfirútína', base:15, load:-14, tag:'🏃 Hreyfing', shortStat:'★15 • -14% álag',
    desc:'Stutt, föst hreyfistund yfir daginn — festir hreyfingu í venju (-14%).',
    domain:'pat', group:'interest', interestKey:'physical', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Íþróttir & hreyfing): Föst dagleg hreyfivenja styrkir Iðjumynstur.'
  },

  // --- 3. social: Félagsleg afþreying ---
  int_soc_coffee: {
    id:'int_soc_coffee', art:'coffee', name:'Kaffibolli með 1 vini', base:15, load:-12, tag:'🤝 Félagslegt', shortStat:'★15 • -12% 1-á-1',
    desc:'Hlý stund einn á einn í rólegu rými — nærir tengsl án oförvunar (-12%).',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying): Einn-á-einn samvera í rólegu félagslegu umhverfi eflir Samskipti.'
  },
  int_soc_games: {
    id:'int_soc_games', art:'group', name:'Spilakvöld í félagsskap', base:20, load:18, tag:'🤝 Félagslegt', shortStat:'★20 • Hópur',
    desc:'Borðspil og samvera í góðum hópi — lifandi samskipti og gleði.',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying • Hópur): Öflug félagsleg þátttaka — en krefjandi ef manneskja kýs einveru.'
  },
  int_soc_call: {
    id:'int_soc_call', art:'shield', name:'Stutt símtal / skilaboð', base:14, load:8, tag:'🤝 Félagslegt', shortStat:'★14 • +1 spil',
    desc:'Halda tengslum með stuttu símtali eða skilaboðum á eigin forsendum (+1 spil).',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'any', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying): Skýr og viðráðanleg samskipti með mörkum.'
  },
  int_soc_club: {
    id:'int_soc_club', art:'heart', name:'Sjálfboðastarf & félagslíf', base:21, load:18, tag:'🤝 Félagslegt', shortStat:'★21 • Hópur',
    desc:'Taka virkan þátt í samfélaginu og leggja öðrum lið.',
    domain:'vol', group:'interest', interestKey:'social', socialMode:'group', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying): Félagslegt framlag styrkir gildi og Vilja.'
  },
  int_soc_event: {
    id:'int_soc_event', art:'event', name:'Fara á viðburð saman', base:19, load:16, tag:'🤝 Félagslegt', shortStat:'★19 • Hópur',
    desc:'Sækja tónleika, sýningu eða samkomu í góðum félagsskap.',
    domain:'env', group:'interest', interestKey:'social', socialMode:'group', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying): Að nýta félagslegt og menningarlegt umhverfi.'
  },
  int_soc_support: {
    id:'int_soc_support', art:'heart', name:'Spjall & stuðningur', base:14, load:-16, tag:'🤝 Félagslegt', shortStat:'★14 • -16% álag',
    desc:'Deila hugsunum með traustri manneskju og létta af sér (-16%).',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Félagsleg afþreying): Gagnkvæmur stuðningur léttir álag og eflir Samskipti.'
  },

  // --- 4. adl: Daglegar athafnir (Activities of Daily Living) ---
  int_adl_morning: {
    id:'int_adl_morning', art:'pacing', name:'Morgunrútína í ró', base:13, load:-14, tag:'🏠 Daglegt líf', shortStat:'★13 • -14% álag',
    desc:'Fyrirsjáanleg byrjun dags í ró — kemur takti á daginn (-14% álag).',
    domain:'pat', group:'interest', interestKey:'adl', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Dagleg morgunvenja myndar traust akkeri í Iðjumynstri.'
  },
  int_adl_tidy: {
    id:'int_adl_tidy', art:'tidy', name:'Koma röð á rými', base:16, load:10, tag:'🏠 Daglegt líf', shortStat:'★16 • +1 spil',
    desc:'Taka til á einu afmörkuðu svæði svo umhverfið vinni með þér (+1 spil).',
    domain:'env', group:'interest', interestKey:'adl', socialMode:'any', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Að skipuleggja eigið rými eflir efnislegt Umhverfi.'
  },
  int_adl_cook: {
    id:'int_adl_cook', art:'cook', name:'Elda einfaldan mat', base:19, load:14, tag:'🏠 Daglegt líf', shortStat:'★19 • Mynstur',
    desc:'Matreiða góða, einfalda máltíð heima — nærir líkama og rútínu.',
    domain:'pat', group:'interest', interestKey:'adl', socialMode:'any', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Matargerð tengir saman sjálfsumönnun og Iðjumynstur.'
  },
  int_adl_garden: {
    id:'int_adl_garden', art:'garden', name:'Garðyrkja & umhirða úti', base:16, load:-14, tag:'🏠 Daglegt líf', shortStat:'★16 • -14% álag',
    desc:'Létt umhirða í garði og fersku lofti — nærandi fyrir hug og líkama (-14%).',
    domain:'env', group:'interest', interestKey:'adl', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Garðyrkja tengir náttúrulegt umhverfi og mjúka hreyfingu.'
  },
  int_adl_plan: {
    id:'int_adl_plan', art:'checklist', name:'Skipuleggja innkaup & dag', base:16, load:8, tag:'🏠 Daglegt líf', shortStat:'★16 • +1 spil',
    desc:'Skrifa niður skýran innkaupa- og verklista (+1 spil næst).',
    domain:'proc', group:'interest', interestKey:'adl', socialMode:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Skipulagning heimilis reynir á og þjálfar Úrvinnslufærni.'
  },
  int_adl_rest: {
    id:'int_adl_rest', art:'rest', name:'Markviss hvíldarpása', base:11, load:-24, tag:'🏠 Daglegt líf', shortStat:'★11 • -24% álag',
    desc:'Innbyggð hvíld í daglegri rútínu — kælir álagið áður en þreytan tekur yfir (-24%).',
    domain:'pat', group:'interest', interestKey:'adl', socialMode:'solo', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Daglegar athafnir / ADL): Að festa hvíld í venjuna verndar orku og Iðjumynstur.'
  },

  // --- 5. cultural: Menning, listir & fræðsla ---
  int_cul_paint: {
    id:'int_cul_paint', art:'paint', name:'Vatnslitamálun í ró', base:15, load:-12, tag:'🎨 Menning', shortStat:'★15 • -12% álag',
    desc:'Skapandi málun í kyrrð — léttir spennu (-12%) og nærir listræna tjáningu.',
    domain:'vol', group:'interest', interestKey:'cultural', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla): Myndlist nærir sköpunargleði og Vilja (ekki hreyfifærni!).'
  },
  int_cul_analyze: {
    id:'int_cul_analyze', art:'blueprint', name:'Rökþraut & greining', base:17, load:12, tag:'🎨 Menning', shortStat:'★17 • +1 spil',
    desc:'Kafa í þraut, kort eða tæknigreiningu í næði (+1 spil næst).',
    domain:'proc', group:'interest', interestKey:'cultural', socialMode:'solo', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla): Hugræn greining og nám eflir Úrvinnslufærni.'
  },
  int_cul_read: {
    id:'int_cul_read', art:'book', name:'Lestur & fræðsla', base:18, load:14, tag:'🎨 Menning', shortStat:'★18 • Úrvinnsla',
    desc:'Lesa áhugaverða bók eða sækja sér nýja þekkingu í ró.',
    domain:'proc', group:'interest', interestKey:'cultural', socialMode:'solo', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla): Lestur og símenntun efla einbeitingu og Úrvinnslufærni.'
  },
  int_cul_music: {
    id:'int_cul_music', art:'music', name:'Tónlist & hlustun', base:13, load:-18, tag:'🎨 Menning', shortStat:'★13 • -18% álag',
    desc:'Hlusta á eða spila tónlist sem róar taugakerfið (-18% álag).',
    domain:'vol', group:'interest', interestKey:'cultural', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla): Tónlist tengist tilfinningum, merkingu og Vilja.'
  },
  int_cul_photo: {
    id:'int_cul_photo', art:'camera', name:'Ljósmyndun á rölti', base:16, load:10, tag:'🎨 Menning', shortStat:'★16 • +1 spil',
    desc:'Fanga birtu og smáatriði í nærumhverfinu (+1 spil næst).',
    domain:'env', group:'interest', interestKey:'cultural', socialMode:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla): Skapandi athygli á umhverfinu eflir tengingu við Umhverfi.'
  },
  int_cul_group: {
    id:'int_cul_group', art:'music', name:'Leshópur eða tónlistarhópur', base:20, load:18, tag:'🎨 Menning', shortStat:'★20 • Hópur',
    desc:'Deila bókum, tónlist eða list með öðrum í lifandi hópi.',
    domain:'comm', group:'interest', interestKey:'cultural', socialMode:'group', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti (Menning, listir & fræðsla • Hópur): Menningarstarf í hópi eflir Samskipti.'
  },

  // ==========================================================================
  // B) ALMENN GRUNNSPIL (FYLGJA ÖLLUM SKJÓLSTÆÐINGUM — HVAÐA ÁHUGI SEM ER)
  // ==========================================================================
  gen_breather: {
    id:'gen_breather', art:'coffee', name:'Andrými / Kaffipása', base:10, load:-18, tag:'GRUNN', shortStat:'★10 • -18% álag',
    desc:'Einföld hvíldarpása sem hentar öllum — kælir álag um -18%.',
    domain:'pat', group:'base', starter:true, roleHint:'calm',
    metaWhy:'Grunnbjargráð í daglegu lífi: allir skjólstæðingar byrja með einfalda hvíldarpásu til að stýra álagi.'
  },
  gen_steps: {
    id:'gen_steps', art:'checklist', name:'Eitt skref í einu', base:12, load:6, tag:'GRUNN', shortStat:'★12 • +1 spil',
    desc:'Brjóta verkefnið í viðráðanleg skref — léttur undirbúningur (+1 spil næst).',
    domain:'proc', group:'base', draw:1, starter:true, roleHint:'prep',
    metaWhy:'Stigbreyting dagsins: allir skjólstæðingar hafa aðgang að einföldum undirbúningi til að taka örugg skref.'
  },

  // ==========================================================================
  // C) HINDRANIR (CURSES — MEÐ SKÝRUM MOHO / CMOP-E RÓTUM!)
  // ==========================================================================
  curse_clutter: {
    id:'curse_clutter', art:'curse', turnInto:'turn_clutter', name:'Óreiðukast', type:'curse', base:0, load:0, tag:'🏠 UMHV', shortStat:'Efnisleg hindrun!',
    desc:'Óspilanleg hindrun í efnislegu umhverfi — vinnst burt í Eflingartíma (🧭 Fræða & Þjálfa).',
    group:'curse', curseRoot:'🏠 Efnislegt umhverfi',
    metaWhy:'MOHO / CMOP-E Efnislegt umhverfi: Óreiða og illa skipulagt rými tekur pláss í huganum og hendi skjólstæðings.'
  },
  curse_doubt: {
    id:'curse_doubt', art:'curse', turnInto:'turn_doubt', name:'„Get þetta ekki“', type:'curse', base:0, load:0, tag:'🏛️ MENN', shortStat:'Bakslag / skömm!',
    desc:'Menningarleg byrði og skert trú á eigin áhrifamætti eftir bakslag (*„aumingi ef ég stoppa“*). Stíflar höndina!',
    group:'curse', curseRoot:'🏛️ Menningarlegt umhverfi & Trú á áhrifamætti',
    metaWhy:'CMOP-E Menningarlegt umhverfi & brotin trú á eigin áhrifamætti (MOHO Personal Causation) eftir 100% ofálag.'
  },
  curse_pressure: {
    id:'curse_pressure', art:'curse', turnInto:'turn_pressure', name:'Ytri pressa', type:'curse', base:0, load:0, tag:'🏢 KERFI', shortStat:'Kerfis-/vinnupressa!',
    desc:'Óraunhæfar kröfur frá vinnuveitanda eða stofnun. Stíflar höndina!',
    group:'curse', curseRoot:'🏢 Félagslegt / Stofnanaumhverfi',
    metaWhy:'CMOP-E Félagslegt og stofnanaumhverfi: Utanaðkomandi pressa þrengir að svigrúmi skjólstæðings.'
  },
  curse_efi: {
    id:'curse_efi', art:'curse', turnInto:'turn_efi', name:'Efi', type:'curse', base:0, load:0, tag:'💬 EFI', shortStat:'Efast um ráð þín!',
    desc:'Skjólstæðingur efast um það sem iðjuþjálfinn sagði eða gerði. Stíflar höndina!',
    group:'curse', curseRoot:'💬 Meðferðarsamband (Therapeutic Use of Self)',
    metaWhy:'Þegar iðjuþjálfi hlustar ekki eða bregst harkalega við vaknar efi í meðferðarsambandinu — þarf að vinna úr í samtali.'
  },
  curse_pushback: {
    id:'curse_pushback', art:'curse', turnInto:'turn_pushback', name:'Mótþrói', type:'curse', base:0, load:0, tag:'⚖️ VAL', shortStat:'Þvingað markmið!',
    desc:'Skjólstæðingur upplifir að markmiði hafi verið þvingað upp á hann án samráðs. Stíflar höndina!',
    group:'curse', curseRoot:'⚖️ Brot á skjólstæðingsmiðaðri nálgun (COPM)',
    metaWhy:'Í CMOP-E og COPM þarf skjólstæðingur að eiga markmiðið sitt — ef iðjuþjálfi tekur völdin skapast mótþrói.'
  },

  // ==========================================================================
  // D) SNÚNAR HINDRANIR (nýi eflingartíminn, Fræða & þjálfa á 3 stigum)
  //    Hindrunin snýst við í lítið jákvætt spil: eitt fyrir hverja tegund (turnInto hér að ofan).
  // ==========================================================================
  turn_clutter: {
    id:'turn_clutter', art:'tidy', name:'Skipulagt vinnusvæði', base:12, load:4, tag:'🏠 UMHV', shortStat:'★12 • +1 spil',
    desc:'Hlutirnir eiga sinn stað og rýmið styður verkið (+1 spil næst). Var áður Óreiðukast.',
    domain:'env', group:'turned', draw:1, roleHint:'prep',
    metaWhy:'CMOP-E Efnislegt umhverfi: þegar rýmið er skipulagt styður það iðjuna í stað þess að hindra hana.'
  },
  turn_doubt: {
    id:'turn_doubt', art:'first_step', name:'Ég get tekið eitt skref', base:14, load:6, tag:'🔥 VILJI', shortStat:'★14 • Hvatning',
    desc:'Reynslan af því að takast á við efann: eitt viðráðanlegt skref í einu. Var áður „Get þetta ekki“.',
    domain:'vol', group:'turned', roleHint:'work',
    metaWhy:'MOHO Trú á eigin áhrifamátt (Personal Causation): reynsla af því að ráða við verkefni styrkir trúna á eigin getu.'
  },
  turn_pressure: {
    id:'turn_pressure', art:'shield', name:'Skýr mörk', base:12, load:-10, tag:'🏢 KERFI', shortStat:'★12 • -10% álag',
    desc:'Segja hvað er raunhæft og standa með því (-10% álag). Var áður Ytri pressa.',
    domain:'comm', group:'turned', roleHint:'calm',
    metaWhy:'CMOP-E Félagslegt og stofnanaumhverfi: skýr mörk gagnvart kröfum skapa svigrúm til iðju.'
  },
  turn_efi: {
    id:'turn_efi', art:'heart', name:'Opið samtal', base:12, load:-8, tag:'💬 SAMTAL', shortStat:'★12 • -8% álag',
    desc:'Efinn var ræddur hreint út og samvinnan styrktist (-8% álag). Var áður Efi.',
    domain:'comm', group:'turned', roleHint:'calm',
    metaWhy:'Meðferðarsamband (Therapeutic Use of Self): þegar efi er ræddur opinskátt verður samvinnan traustari.'
  },
  turn_pushback: {
    id:'turn_pushback', art:'choice', name:'Mitt eigið markmið', base:14, load:6, tag:'⚖️ VAL', shortStat:'★14 • Hvatning',
    desc:'Skjólstæðingurinn á markmiðið sjálfur; það var ekki þvingað upp á hann. Var áður Mótþrói.',
    domain:'vol', group:'turned', roleHint:'work',
    metaWhy:'COPM og skjólstæðingsmiðuð nálgun: markmið sem skjólstæðingurinn á sjálfur eflir Vilja og þátttöku.'
  }
};
// Samhæfi ef eldri tilvísun notar curse_distrust
GENERIC_CARDS.curse_distrust = GENERIC_CARDS.curse_efi;
