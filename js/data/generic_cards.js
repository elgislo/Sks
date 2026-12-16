// ============================================================================
// 4. ALMENNUR SPILABANKI (100% MOHO / MOHOST + ÁHUGALISTI — ÓHÁÐUR SKJÓLSTÆÐINGI)
//    • 6 MOHOST-svið (vol, pat, comm, proc, mot, env): hvert með léttu ('low' fyrir R/I)
//      og öflugu ('high' fyrir A/F) byrjunarspili + framhaldsspilum.
//    • 5 MOHO Áhugalista-flokkar (manual, physical, social, creative, quiet)
//      með félagsþörf ('solo' / 'group' / 'any').
//    • Almennt grunnspil + 5 hindrunarspil (með skýrum CMOP-E rótum).
// ============================================================================

const MOHOST_KEYS = ['vol', 'pat', 'comm', 'proc', 'mot', 'env'];

const INTEREST_META = {
  manual:   { id:'manual',   icon:'🔧', name:'Handverk & smíði',           short:'Handverk',  desc:'Viðgerðir, verkfæri og áþreifanleg handavinna.' },
  physical: { id:'physical', icon:'🏃', name:'Hreyfing & útivera',         short:'Hreyfing',  desc:'Göngutúrar, sund, garðyrkja og líkamleg virkni.' },
  social:   { id:'social',   icon:'🤝', name:'Félagsleg virkni',           short:'Félagslegt',desc:'Samvera, spjall, hópar og aðstoð við aðra.' },
  creative: { id:'creative', icon:'🎨', name:'Listir, tónlist & menning',  short:'Sköpun',    desc:'Teikning, tónlist, ljósmyndun og listræn tjáning.' },
  quiet:    { id:'quiet',    icon:'📖', name:'Róleg hugðarefni & þrautir', short:'Rólegt',    desc:'Lestur, rökþrautir, greining og skýr kerfi í ró.' }
};

const CMOP_LENS_META = {
  person: { id:'person', icon:'🧠', name:'Manneskja', desc:'Líkamlegt, hugrænt eða tilfinningalegt álag' },
  env:    { id:'env',    icon:'🏠', name:'Umhverfi',  desc:'Efnislegt, félagslegt, stofnana- eða menningarlegt umhverfi' },
  occ:    { id:'occ',    icon:'🛠️', name:'Iðja',      desc:'Kröfur sjálfs verkefnisins og framkvæmdar' }
};

const GENERIC_CARDS = {
  // ==========================================================================
  // A) 6 MOHOST-SVIÐ (12 byrjunarspil: 1 létt ['low' fyrir R/I] + 1 öflugt ['high' fyrir A/F] á svið
  //    + 12 framhaldsspil í umbun = 24 MOHOST spil)
  // ==========================================================================

  // --- 1. VOL: Hvatning til iðju (Motivation) ---
  mh_vol_low: {
    id:'mh_vol_low', art:'first_step', name:'Lítið öruggt skref', base:11, load:-8, tag:'Hvatn • R/I', shortStat:'★11 • -8% álag',
    desc:'Byrja smátt án pressu — byggir upp trú á eigin getu og róar álag (-8%).',
    domain:'vol', group:'mohost', mohostDomain:'vol', mohostTier:'low', starter:true, roleHint:'calm',
    metaWhy:'MOHOST Hvatning (R/I): Þegar hvatning eða trú á eigin getu er skert þarf lítið, viðráðanlegt skref sem skilar öruggum árangri án ofálags.'
  },
  mh_vol_high: {
    id:'mh_vol_high', art:'event', name:'Metnaðarfullt takmark', base:20, load:22, tag:'Hvatn • A/F', shortStat:'★20 • Hvatning',
    desc:'Krefjandi verkefni sem nýtir sterkan innri drifkraft og hvatningu.',
    domain:'vol', group:'mohost', mohostDomain:'vol', mohostTier:'high', starter:true, roleHint:'work',
    metaWhy:'MOHOST Hvatning (A/F): Nýtir sterka innri hvatningu — en ef hvatning er í raun skert (R/I) veldur þetta ofálagi og kvíða.'
  },
  mh_vol_rew1: {
    id:'mh_vol_rew1', art:'choice', name:'Velja eigin nálgun', base:16, load:14, tag:'Hvatn', shortStat:'★16 • +1 spil',
    desc:'Skjólstæðingur stýrir eigin ákvörðun og dregur +1 auka spil næst.',
    domain:'vol', group:'mohost', mohostDomain:'vol', mohostTier:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Vilji (Personal Causation): Að eiga raunverulegt val í daglegu lífi styrkir sjálfstraust og gefur fleiri leiðir (+1 spil).'
  },
  mh_vol_rew2: {
    id:'mh_vol_rew2', art:'heart', name:'Gildismiðuð iðja', base:21, load:18, tag:'Hvatn', shortStat:'★21 • Gildi',
    desc:'Verkefni sem endurspeglar persónuleg gildi — öflugur drifkraftur.',
    domain:'vol', group:'mohost', mohostDomain:'vol', mohostTier:'any', starter:false, roleHint:'work',
    metaWhy:'MOHO Vilji: Iðja sem tengist djúpum gildum skjólstæðingsins skilar mikilli framkvæmd.'
  },

  // --- 2. PAT: Iðjumynstur (Pattern of Occupation) ---
  mh_pat_low: {
    id:'mh_pat_low', art:'pacing', name:'Einfaldur morgunrammi', base:10, load:-14, tag:'Mynst • R/I', shortStat:'★10 • -14% álag',
    desc:'Stuttur, fyrirsjáanlegur rammi sem róar daginn (-14% álag) og kemur takti á.',
    domain:'pat', group:'mohost', mohostDomain:'pat', mohostTier:'low', starter:true, roleHint:'calm',
    metaWhy:'MOHOST Mynstur (R/I): Þegar daglegt mynstur hefur riðlast þarf einfalda, róandi festu án strangs mínútuplans.'
  },
  mh_pat_high: {
    id:'mh_pat_high', art:'checklist', name:'Skipulögð dagskrá', base:17, load:16, tag:'Mynst • A/F', shortStat:'★17 • +1 spil',
    desc:'Skýr verkáætlun dagsins sem heldur þræðinum og dregur +1 spil næst.',
    domain:'pat', group:'mohost', mohostDomain:'pat', mohostTier:'high', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHOST Mynstur (A/F): Sterkar venjur gera manneskjunni kleift að stýra flóknari dagskrá — en reynist of þungt ef mynstur er skert (R/I).'
  },
  mh_pat_rew1: {
    id:'mh_pat_rew1', art:'rest', name:'Markviss hvíldarpása', base:9, load:-26, tag:'Mynst', shortStat:'★9 • -26% álag',
    desc:'Fyrirbyggjandi hvíld innbyggð í venjuna — kælir álag verulega (-26%).',
    domain:'pat', group:'mohost', mohostDomain:'pat', mohostTier:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Vanamynstur: Að festa hvíld sem eðlilegan hluta af daglegri rútínu kemur í veg fyrir bakslög.'
  },
  mh_pat_rew2: {
    id:'mh_pat_rew2', art:'meal', name:'Regluleg máltíð', base:15, load:10, tag:'Mynst', shortStat:'★15 • Rútína',
    desc:'Föst máltíð og einföld sjálfsumönnun sem styrkir daglegt jafnvægi.',
    domain:'pat', group:'mohost', mohostDomain:'pat', mohostTier:'any', starter:false, roleHint:'prep',
    metaWhy:'MOHO Vanamynstur: Reglulegar grunnvenjur skapa akkeri yfir daginn.'
  },

  // --- 3. COMM: Samskiptafærni (Communication & Interaction) ---
  mh_comm_low: {
    id:'mh_comm_low', art:'shield', name:'Stutt skilaboð / mörk', base:11, load:-10, tag:'Samsk • R/I', shortStat:'★11 • -10% álag',
    desc:'Skýr og stutt samskipti án fjölmennis — léttir pressu (-10% álag).',
    domain:'comm', group:'mohost', mohostDomain:'comm', mohostTier:'low', starter:true, socialMode:'solo', roleHint:'calm',
    metaWhy:'MOHOST Samskipti (R/I): Þegar félagsleg samskipti krefjast mikillar orku er best að byrja í stuttum, öruggum ramma með skýrum mörkum.'
  },
  mh_comm_high: {
    id:'mh_comm_high', art:'group', name:'Virkt samstarf', base:19, load:20, tag:'Samsk • A/F', shortStat:'★19 • Samvinna',
    desc:'Opið samtal, samvinna og gagnkvæmur stuðningur við annað fólk.',
    domain:'comm', group:'mohost', mohostDomain:'comm', mohostTier:'high', starter:true, roleHint:'work',
    metaWhy:'MOHOST Samskipti (A/F): Nýtir örugga samskiptafærni í samstarfi — en veldur álagi ef samskipti eru skert (R/I).'
  },
  mh_comm_rew1: {
    id:'mh_comm_rew1', art:'coffee', name:'Heiðarlegt 1-á-1 spjall', base:15, load:10, tag:'Samsk', shortStat:'★15 • 1-á-1',
    desc:'Rólegt samtal við eina trausta manneskju án hávaða eða pressu.',
    domain:'comm', group:'mohost', mohostDomain:'comm', mohostTier:'any', starter:false, roleHint:'prep',
    metaWhy:'MOHOST Samskipti: Einn-á-einn samtal er örugg brú á milli einveru og stærri félagslegs umhverfis.'
  },
  mh_comm_rew2: {
    id:'mh_comm_rew2', art:'heart', name:'Biðja um stuðning', base:14, load:-16, tag:'Samsk', shortStat:'★14 • -16% álag',
    desc:'Deila byrðinni skýrt með öðrum og létta á álagi (-16%).',
    domain:'comm', group:'mohost', mohostDomain:'comm', mohostTier:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHOST Samskipti: Að geta tjáð þarfir sínar og þegið stuðning er lykilfærni í endurhæfingu.'
  },

  // --- 4. PROC: Úrvinnslufærni (Process Skills) ---
  mh_proc_low: {
    id:'mh_proc_low', art:'checklist', name:'Eitt skref í einu', base:12, load:6, tag:'Úrv • R/I', shortStat:'★12 • +1 spil',
    desc:'Brjóta verkefnið niður í 2 einföld skref — létt á huga og dregur +1 spil.',
    domain:'proc', group:'mohost', mohostDomain:'proc', mohostTier:'low', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHOST Úrvinnsla (R/I): Þegar einbeiting eða skipulag er skert dregur einföld skrefaskipting verulega úr hugrænu álagi.'
  },
  mh_proc_high: {
    id:'mh_proc_high', art:'blueprint', name:'Kerfisbundin lausnaleit', base:20, load:18, tag:'Úrv • A/F', shortStat:'★20 • Greining',
    desc:'Flókin skipulagning, vandamálalausn og rökrétt greining í verki.',
    domain:'proc', group:'mohost', mohostDomain:'proc', mohostTier:'high', starter:true, roleHint:'work',
    metaWhy:'MOHOST Úrvinnsla (A/F): Sterkur hugrænn styrkleiki! Ef úrvinnsla er hins vegar skert (R/I, t.d. í kulnun) veldur þetta ofþreytu.'
  },
  mh_proc_rew1: {
    id:'mh_proc_rew1', art:'workflow', name:'Skýr verkferill', base:16, load:10, tag:'Úrv', shortStat:'★16 • +1 spil',
    desc:'Setja upp traustan verkferil sem sparar hugræna orku og dregur +1 spil.',
    domain:'proc', group:'mohost', mohostDomain:'proc', mohostTier:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHOST Úrvinnsla: Skýr verkferill minnkar ákvarðanaþreytu og styður flæði.'
  },
  mh_proc_rew2: {
    id:'mh_proc_rew2', art:'breath', name:'Hugræn núllstilling', base:9, load:-22, tag:'Úrv', shortStat:'★9 • -22% álag',
    desc:'Hreinsa hugann í 5 mínútur og endurheimta skýrleika (-22% álag).',
    domain:'proc', group:'mohost', mohostDomain:'proc', mohostTier:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHOST Úrvinnsla: Stutt hugræn pása endurheimtir einbeitingu áður en mistök safnast upp.'
  },

  // --- 5. MOT: Hreyfifærni (Motor Skills) ---
  mh_mot_low: {
    id:'mh_mot_low', art:'stretch', name:'Mjúk liðkun & teygja', base:10, load:-18, tag:'Hreyf • R/I', shortStat:'★10 • -18% álag',
    desc:'Varleg hreyfing innan sársaukamarka — losar spennu (-18% álag).',
    domain:'mot', group:'mohost', mohostDomain:'mot', mohostTier:'low', starter:true, roleHint:'calm',
    metaWhy:'MOHOST Hreyfing (R/I): Þegar líkamleg færni eða verkir hamla er varleg, verkjalaus liðkun lykillinn að bata.'
  },
  mh_mot_high: {
    id:'mh_mot_high', art:'lifting', name:'Kröftug líkamleg vinna', base:22, load:26, tag:'Hreyf • A/F', shortStat:'★22 • Þrek',
    desc:'Líkamlega krefjandi athöfn sem reynir á styrk, úthald og samhæfingu.',
    domain:'mot', group:'mohost', mohostDomain:'mot', mohostTier:'high', starter:true, roleHint:'work',
    metaWhy:'MOHOST Hreyfing (A/F): Mikill kraftur ef líkamleg geta er góð (A/F) — en veldur verkjum og ofálagi ef hreyfifærni er skert (R/I)!'
  },
  mh_mot_rew1: {
    id:'mh_mot_rew1', art:'ergo', name:'Vistvæn líkamsbeiting', base:15, load:8, tag:'Hreyf', shortStat:'★15 • Undirb.',
    desc:'Undirbúa líkamann og vinna í þægilegri líkamsstöðu með litlu álagi.',
    domain:'mot', group:'mohost', mohostDomain:'mot', mohostTier:'any', starter:false, roleHint:'prep',
    metaWhy:'MOHOST Hreyfing: Vistvæn líkamsbeiting verndar liði og gerir manneskju kleift að framkvæma meira án verkja.'
  },
  mh_mot_rew2: {
    id:'mh_mot_rew2', art:'swim', name:'Mjúk hreyfing í vatni', base:13, load:-20, tag:'Hreyf', shortStat:'★13 • -20% álag',
    desc:'Flot og mjúk hreyfing sem léttir á liðum og kælir álagið (-20%).',
    domain:'mot', group:'mohost', mohostDomain:'mot', mohostTier:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHOST Hreyfing: Vatnsþjálfun dregur úr þyngdarálagi og styrkir hreyfifærni örugglega.'
  },

  // --- 6. ENV: Umhverfi (Environment) ---
  mh_env_low: {
    id:'mh_env_low', art:'quiet_corner', name:'Skapa rólegt horn', base:11, load:-14, tag:'Umhv • R/I', shortStat:'★11 • -14% álag',
    desc:'Minnka áreiti og koma einu litlu svæði í gott horf (-14% álag).',
    domain:'env', group:'mohost', mohostDomain:'env', mohostTier:'low', starter:true, roleHint:'calm',
    metaWhy:'MOHOST Umhverfi (R/I): Þegar umhverfið er hindrandi (óreiða, hávaði) þarf fyrst að búa til lítið, öruggt skjól.'
  },
  mh_env_high: {
    id:'mh_env_high', art:'tidy', name:'Full skipulagning rýmis', base:18, load:16, tag:'Umhv • A/F', shortStat:'★18 • +1 spil',
    desc:'Stilla vinnurými og verkfæri af nákvæmni — opnar rými og dregur +1 spil.',
    domain:'env', group:'mohost', mohostDomain:'env', mohostTier:'high', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHOST Umhverfi (A/F): Virkar frábærlega þegar umhverfið er þegar styðjandi — en of þungt ef rýmið er í algerri óreiðu (R/I).'
  },
  mh_env_rew1: {
    id:'mh_env_rew1', art:'headphones', name:'Skynróun & þögn', base:10, load:-24, tag:'Umhv', shortStat:'★10 • -24% álag',
    desc:'Loka úti hávaða og sterku ljósi — kælir álag strax (-24%).',
    domain:'env', group:'mohost', mohostDomain:'env', mohostTier:'any', starter:false, roleHint:'calm',
    metaWhy:'CMOP-E / MOHOST Umhverfi: Skynræn aðlögun á efnislegu umhverfi verndar orku skjólstæðingsins.'
  },
  mh_env_rew2: {
    id:'mh_env_rew2', art:'tools', name:'Aðgengileg verkfæri', base:17, load:12, tag:'Umhv', shortStat:'★17 • Aðlögun',
    desc:'Færa helstu áhöld í seilingarfjarlægð svo umhverfið vinni með þér.',
    domain:'env', group:'mohost', mohostDomain:'env', mohostTier:'any', starter:false, roleHint:'prep',
    metaWhy:'Umhverfisaðlögun minnkar líkamlegt og hugrænt álag án þess að draga úr gæðum iðjunnar.'
  },

  // ==========================================================================
  // B) 5 MOHO ÁHUGALISTA-FLOKKAR (Modified Interest Checklist — Kielhofner & Neville)
  //    Hver flokkur á 1 einveruspil ('solo') + 1 hópspil ('group') + 1 almennt ('any') = 15 spil
  // ==========================================================================

  // --- 1. manual: Handverk & smíði ---
  int_man_solo: {
    id:'int_man_solo', art:'wood', name:'Smíði & viðgerð í ró', base:19, load:18, tag:'🔧 Handverk', shortStat:'★19 • Einvera',
    desc:'Áþreifanleg handavinna og viðgerðir einn við vinnuborðið.',
    domain:'mot', group:'interest', interestKey:'manual', socialMode:'solo', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Handverk & smíði (Einvera): Nærir skapandi handavinnu í friði og ró.'
  },
  int_man_group: {
    id:'int_man_group', art:'wood', name:'Smíðahópur á verkstæði', base:20, load:20, tag:'🔧 Handverk', shortStat:'★20 • Hópur',
    desc:'Laga hluti og smíða saman með öðrum í lifandi félagsskap.',
    domain:'comm', group:'interest', interestKey:'manual', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Handverk & smíði (Hópur): Sameinar handavinnu og félagslegt umhverfi.'
  },
  int_man_extra: {
    id:'int_man_extra', art:'tools', name:'Yfirfara tæki & áhöld', base:15, load:10, tag:'🔧 Handverk', shortStat:'★15 • +1 spil',
    desc:'Skoða, þrífa og stilla verkfæri — skýr undirbúningur (+1 spil).',
    domain:'env', group:'interest', interestKey:'manual', socialMode:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti — Handverk: Létt, merkingarbær undirbúningsiðja sem tengist áhugasviðinu.'
  },

  // --- 2. physical: Hreyfing & útivera ---
  int_phy_solo: {
    id:'int_phy_solo', art:'walk', name:'Göngutúr einn úti', base:14, load:-16, tag:'🏃 Útivera', shortStat:'★14 • -16% Einvera',
    desc:'Róleg útivera í fersku lofti á eigin hraða — kælir álag (-16%).',
    domain:'mot', group:'interest', interestKey:'physical', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti — Hreyfing & útivera (Einvera): Endurnærandi útihreyfing án félagslegrar pressu.'
  },
  int_phy_group: {
    id:'int_phy_group', art:'group', name:'Göngu- eða hópaleikfimi', base:18, load:14, tag:'🏃 Hreyfing', shortStat:'★18 • Hópur',
    desc:'Hreyfing í hvetjandi hópi — eflir bæði þrek og félagsleg tengsl.',
    domain:'mot', group:'interest', interestKey:'physical', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Hreyfing & útivera (Hópur): Félagsleg hvatning í hreyfingu — en þreytir fólk sem kýs einveru.'
  },
  int_phy_extra: {
    id:'int_phy_extra', art:'garden', name:'Garðyrkja & útivera', base:15, load:-12, tag:'🏃 Útivera', shortStat:'★15 • -12% álag',
    desc:'Létt vinna í garði og fersku lofti — tengir hreyfingu við ró (-12%).',
    domain:'env', group:'interest', interestKey:'physical', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti — Hreyfing & útivera: Mjúk, skynræn hreyfing í náttúrulegu umhverfi.'
  },

  // --- 3. social: Félagsleg virkni ---
  int_soc_solo: {
    id:'int_soc_solo', art:'coffee', name:'Kaffibolli með 1 vini', base:15, load:-10, tag:'🤝 Félagslegt', shortStat:'★15 • -10% 1-á-1',
    desc:'Hlý stund einn á einn í rólegu rými — nærir tengsl án oförvunar.',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti — Félagsleg virkni (Lítill hópur/ró): Tengsl við náinn vin án hávaða fjölmennis.'
  },
  int_soc_group: {
    id:'int_soc_group', art:'heart', name:'Sjálfboðastarf & hópur', base:20, load:18, tag:'🤝 Félagslegt', shortStat:'★20 • Hópur',
    desc:'Vera innan um fólk, aðstoða og taka virkan þátt í samfélaginu.',
    domain:'comm', group:'interest', interestKey:'social', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Félagsleg virkni (Hópur): Sterkur Viljahvati fyrir félagslynda — en þungt fyrir fólk sem hleður í einveru.'
  },
  int_soc_extra: {
    id:'int_soc_extra', art:'cook', name:'Elda fyrir fjölskyldu', base:17, load:14, tag:'🤝 Félagslegt', shortStat:'★17 • Umhyggja',
    desc:'Gera vel við sitt nánasta fólk með heimalöguðum mat.',
    domain:'vol', group:'interest', interestKey:'social', socialMode:'any', starter:false, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Félagsleg virkni: Umhyggjuhlutverk sem eflir merkingu og sjálfsmynd.'
  },

  // --- 4. creative: Listir, tónlist & menning ---
  int_cre_solo: {
    id:'int_cre_solo', art:'paint', name:'Teikning / sköpun í ró', base:16, load:-12, tag:'🎨 Sköpun', shortStat:'★16 • -12% Einvera',
    desc:'Frjáls myndsköpun eða tónlist í kyrrð — léttir spennu (-12%).',
    domain:'vol', group:'interest', interestKey:'creative', socialMode:'solo', starter:true, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti — Listir & menning (Einvera): Skapandi tjáning sem róar hugann hjá skapandi fólki.'
  },
  int_cre_group: {
    id:'int_cre_group', art:'music', name:'Tónlistar- eða listahópur', base:20, load:18, tag:'🎨 Sköpun', shortStat:'★20 • Hópur',
    desc:'Skapa og spila saman með öðrum í lifandi menningarstarfi.',
    domain:'vol', group:'interest', interestKey:'creative', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Listir & menning (Hópur): Sameinar sköpunargleði og félagslega upplifun.'
  },
  int_cre_extra: {
    id:'int_cre_extra', art:'camera', name:'Ljósmyndun á rölti', base:16, load:12, tag:'🎨 Sköpun', shortStat:'★16 • +1 spil',
    desc:'Fanga birtu og smáatriði í umhverfinu — víkkar sjóndeildarhringinn (+1 spil).',
    domain:'env', group:'interest', interestKey:'creative', socialMode:'any', draw:1, starter:false, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti — Listir & menning: Sameinar forvitni, útiveru og sköpun.'
  },

  // --- 5. quiet: Róleg hugðarefni, lestur & þrautir ---
  int_qui_solo: {
    id:'int_qui_solo', art:'blueprint', name:'Rökþraut & greining í ró', base:18, load:14, tag:'📖 Rólegt', shortStat:'★18 • +1 spil',
    desc:'Kafa í flókið kerfi, teikningar eða þraut í næði (+1 spil næst).',
    domain:'proc', group:'interest', interestKey:'quiet', socialMode:'solo', draw:1, starter:true, roleHint:'prep',
    metaWhy:'MOHO Áhugalisti — Róleg hugðarefni (Einvera): Skýr hugræn áskorun í kyrrð sem nærir einbeitingu.'
  },
  int_qui_group: {
    id:'int_qui_group', art:'group', name:'Spilakvöld / leshópur', base:18, load:16, tag:'📖 Rólegt', shortStat:'★18 • Hópur',
    desc:'Borðspil, tafl eða leshringur í skemmtilegum hópi.',
    domain:'comm', group:'interest', interestKey:'quiet', socialMode:'group', starter:true, roleHint:'work',
    metaWhy:'MOHO Áhugalisti — Róleg hugðarefni (Hópur): Skemmtileg hugarleikfimi í félagsskap.'
  },
  int_qui_extra: {
    id:'int_qui_extra', art:'book', name:'Lestur & fræðsla í næði', base:13, load:-16, tag:'📖 Rólegt', shortStat:'★13 • -16% álag',
    desc:'Lesa áhugavert efni í kyrrð — kælir álag og hreinsar hugann (-16%).',
    domain:'proc', group:'interest', interestKey:'quiet', socialMode:'any', starter:false, roleHint:'calm',
    metaWhy:'MOHO Áhugalisti — Róleg hugðarefni: Kyrrlát, nærandi iðja sem hleður hugann.'
  },

  // ==========================================================================
  // C) ALMENNT GRUNNSPIL (FYLGIR ÖLLUM SKJÓLSTÆÐINGUM)
  // ==========================================================================
  gen_breather: {
    id:'gen_breather', art:'coffee', name:'Andrými / Kaffipása', base:8, load:-18, tag:'GRUNN', shortStat:'★8 • -18% álag',
    desc:'Einföld hvíldarpása sem hentar öllum — kælir álag um -18%.',
    domain:'pat', group:'base', starter:true, roleHint:'calm',
    metaWhy:'Grunnbjargráð í daglegu lífi: allir skjólstæðingar byrja með einfalda hvíldarpásu til að stýra álagi.'
  },

  // ==========================================================================
  // D) HINDRANIR (CURSES — MEÐ SKÝRUM CMOP-E RÓTUM!)
  // ==========================================================================
  curse_clutter: {
    id:'curse_clutter', art:'curse', name:'Óreiðukast', type:'curse', base:0, load:0, tag:'🏠 UMHV', shortStat:'Efnisleg hindrun!',
    desc:'Óspilanleg hindrun í efnislegu umhverfi — vinnst burt í Eflingartíma (🧭 Fræða & Þjálfa).',
    group:'curse', curseRoot:'🏠 Efnislegt umhverfi',
    metaWhy:'CMOP-E Efnislegt umhverfi: Óreiða og illa skipulagt rými tekur pláss í huganum og hendi skjólstæðings.'
  },
  curse_doubt: {
    id:'curse_doubt', art:'curse', name:'„Get þetta ekki“', type:'curse', base:0, load:0, tag:'🏛️ MENN', shortStat:'Bakslag / skömm!',
    desc:'Menningarleg og tilfinningaleg byrði eftir bakslag (*„aumingi ef ég stoppa“*). Stíflar höndina!',
    group:'curse', curseRoot:'🏛️ Menningarlegt & tilfinningalegt',
    metaWhy:'CMOP-E Menningarlegt umhverfi & brotin trú á eigin getu (MOHO Personal Causation) eftir 100% ofálag.'
  },
  curse_pressure: {
    id:'curse_pressure', art:'curse', name:'Ytri pressa', type:'curse', base:0, load:0, tag:'🏢 KERFI', shortStat:'Kerfis-/vinnupressa!',
    desc:'Óraunhæfar kröfur frá vinnuveitanda eða stofnun. Stíflar höndina!',
    group:'curse', curseRoot:'🏢 Félagslegt / Stofnanaumhverfi',
    metaWhy:'CMOP-E Félagslegt og stofnanaumhverfi: Utanaðkomandi pressa þrengir að svigrúmi skjólstæðings.'
  },
  curse_efi: {
    id:'curse_efi', art:'curse', name:'Efi', type:'curse', base:0, load:0, tag:'💬 EFI', shortStat:'Efast um ráð þín!',
    desc:'Skjólstæðingur efast um það sem iðjuþjálfinn sagði eða gerði. Stíflar höndina!',
    group:'curse', curseRoot:'💬 Meðferðarsamband (Therapeutic Use of Self)',
    metaWhy:'Þegar iðjuþjálfi hlustar ekki eða bregst harkalega við vaknar efi í meðferðarsambandinu — þarf að vinna úr í samtali.'
  },
  curse_pushback: {
    id:'curse_pushback', art:'curse', name:'Mótþrói', type:'curse', base:0, load:0, tag:'⚖️ VAL', shortStat:'Þvingað markmið!',
    desc:'Skjólstæðingur upplifir að markmiði hafi verið þvingað upp á hann án samráðs. Stíflar höndina!',
    group:'curse', curseRoot:'⚖️ Brot á skjólstæðingsmiðaðri nálgun (COPM)',
    metaWhy:'Í CMOP-E og COPM þarf skjólstæðingur að eiga markmiðið sitt — ef iðjuþjálfi tekur völdin skapast mótþrói.'
  }
};
// Samhæfi ef eldri tilvísun notar curse_distrust
GENERIC_CARDS.curse_distrust = GENERIC_CARDS.curse_efi;
