// ============================================================================
// NÝJA SPILABORÐIÐ: TÖLUR (allt sem þarf til að stilla það). Sjá spilabord_tafla.html í rót.
//
// Hver gerð spils á einn reit á borðinu: P = Undirbúa, G = Gera, H = Hvílast.
// Talan á P og H er stuðningur, talan á G er þyngd. Stuðningur = þyngd → PASSAR.
// Sama tala er XP spilsins. Persónubundnar tölur eru í `bord4` í js/clients/<nafn>/data.js.
// ============================================================================
const BORD4_TOLUR = {
  spil: {
    P: { gen_steps: 2, ny_comm: 3, int_man_tools: 3, int_phy_stretch: 3, int_soc_call: 3, int_adl_tidy: 4, int_adl_plan: 4, int_cul_photo: 4, int_man_plan: 5, int_cul_analyze: 5, turn_clutter: 5 },
    G: { ny_pat: 4, ny_proc: 5, ny_env: 5, ny_vol: 6, int_phy_swim: 6, int_adl_cook: 6, int_cul_read: 6, int_man_group: 7, int_phy_group: 7, int_soc_games: 7, int_soc_event: 7, int_cul_group: 7, int_man_bench: 8, int_soc_club: 8, int_man_restore: 9, int_phy_hike: 9, turn_doubt: 5, turn_pushback: 5 },
    H: { gen_breather: 2, ny_mot: 3, int_man_craft: 3, int_soc_coffee: 3, int_cul_paint: 3, int_phy_walk: 4, int_phy_ergo: 4, int_soc_support: 4, int_adl_morning: 4, int_adl_garden: 5, int_cul_music: 5, int_adl_rest: 6, turn_pressure: 5, turn_efi: 5 }
  },
  annars: { P: 4, G: 7, H: 4 },                    // spil sem á enga tölu hér fyrir ofan
  // ★-spilin: tala og XP á hverju þrepi
  kjarni: { tala: [11, 10, 9, 6], xp: [11, 13, 15, 17] },
  markmid: { P: { tala: [4, 5, 6], xp: [5, 8, 11] }, G: { tala: [7, 6, 5], xp: [7, 10, 13] }, H: { tala: [4, 5, 6], xp: [5, 8, 11] } },
  kubbar: { gentle: [2, 2], balanced: [2, 3], ambitious: [3, 3] },   // hve oft þarf að spila markmiðið til að komast á stig II og III
  threpXp: { gentle: 0, balanced: 1, ambitious: 3 },
  snuidXp: 3,                                      // spil sem voru hindrun

  hond: 7, minnst: 2, lotur: 4, bakslag: 2, mestaThyngd: 11,
  lif: [44, 48, 50, 53, 55, 55, 62],               // líf áskorunar á degi 1–7 ef persónan á ekki eigin tölur (bord4.lif)
  malsvorn: .85,
  lett: .75,                                       // „Létt“: áskorunin byrjar með svona stóran hluta af lífinu
  // Heppnin í hverri hönd (líkur í prósentum, sjá kast() í table_v4.js) og styrkur bjargráðanna:
  // kraftur = margfaldari á næstu lotu, auka = hve mikið aukalotan telur
  heppni: { god: 34, vond: 45, gmork: [22, 78], vmork: [12, 58], dagur: [12, 6, 4, 0, 0, -4, -8], thung: .75, eftir: [-4, 4, 12, 15], vel: 6, illa: -8, thak: 8, nySpil: .3 },
  bjargrad: { kraftur: 1.25, auka: .25 },
  hlutfall: { lett: .4, thungt: .4, naestum: { low: .7, steady: .8, strong: .9 } },   // Næstum ræðst af trú á eigin áhrifamátt
  mohost: 2 / 3,                                   // hluti XP sem fer í MOHOST-sviðið; áskorunin missir allt XP-ið

  // Aðlögun úr eflingartímanum
  adlogun: { verkLettara: 2, verkStudningur: 1, adferdXp: 3, stig2Xp: 2, linsa: 1.2 }
};

// Sex byrjunarspil, eitt á hvert MOHOST-svið. Fara í stokkinn þegar nýja borðið opnast
// (base og load eru aðeins fyrir gamla borðið). group 'base': geta ekki verið óhentug.
Object.assign(GENERIC_CARDS, Object.fromEntries([
  ['ny_vol', 'Gera eitt sem skiptir máli', 'heart', 'vol', 'work', 16, 14,
    'Velja eitt sem skiptir raunverulega máli í dag og gera það.',
    'MOHO Vilji: iðja sem hefur merkingu fyrir manneskjuna sjálfa nærir áhuga og trú á eigin getu.'],
  ['ny_pat', 'Borða á réttum tíma', 'meal', 'pat', 'work', 13, 10,
    'Setjast niður og borða á föstum tíma.',
    'MOHO Vani: fastar máltíðir gefa deginum takt og styrkja Iðjumynstur.'],
  ['ny_comm', 'Biðja um aðstoð', 'group', 'comm', 'prep', 12, 8,
    'Segja hvað vantar og þiggja hjálp við það.',
    'MOHO Samskiptafærni: að biðja um aðstoð er færni sem gerir erfiðari iðju mögulega.'],
  ['ny_proc', 'Klára eitt smáverk', 'checklist', 'proc', 'work', 15, 12,
    'Byrja á litlu verki og ljúka því alveg.',
    'MOHO Verkferlafærni: að byrja, halda sig við og ljúka verki þjálfar Úrvinnslufærni.'],
  ['ny_mot', 'Rétta úr sér og teygja', 'stretch', 'mot', 'calm', 11, -12,
    'Standa upp, rétta úr sér og teygja rólega.',
    'MOHO Hreyfifærni: stutt hlé með mjúkri hreyfingu losar um stífleika og verndar líkamann.'],
  ['ny_env', 'Ganga frá einum fleti', 'tidy', 'env', 'work', 15, 12,
    'Hreinsa eitt borð eða einn bekk svo hægt sé að nota hann.',
    'CMOP-E Efnislegt umhverfi: rými sem er tilbúið til notkunar auðveldar næstu iðju.']
].map(([id, name, art, domain, roleHint, base, load, desc, metaWhy]) => [id, { id, name, art, domain, roleHint, base, load, bord4: true, group: 'base', tag: 'GRUNN', shortStat: `★${base}`, desc, metaWhy }])));
