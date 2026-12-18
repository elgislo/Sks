# Regluskjal fyrir gervigreind: Búa til nýjan skjólstæðing í *Skref fyrir skref*

> **Notkun:** Sendu þetta skjal **ásamt** `js/clients/jonas.js` (sem tæknilegt og stílrænt fordæmi) inn í gervigreind, og fylltu út stutta lýsingu á nýja skjólstæðingnum neðst í skjalinu (eða í spjallinu).

---

## 1. Hlutverk þitt og markmið

Þú ert að búa til nýja, sjálfstæða **skjólstæðingsskrá** (`js/clients/<id>.js`) fyrir íslenska iðjuþjálfunarleikinn **Skref fyrir skref – Endurhæfingarúrræðið Færibandið**.

- Leikurinn byggir á fræðilíkönum í iðjuþjálfun: **MOHO** (Hvatning, Vanamynstur, Færni, Umhverfi), **MOHOST** (6 svið á FAIR-kvarða), **MOHO Áhugalista**, **CMOP-E** (Manneskja, Umhverfi, Iðja + Andleg vídd / kjarnamerking) og **COPM** (markmið og 1–10 sjálfsmat).
- Spilarinn er nýráðinn iðjuþjálfi á fjársveltu úrræði („Færibandið“) og fær **7 daga** með hverjum skjólstæðingi.
- Nota skal `jonas.js` sem **nákvæma fyrirmynd** að gagnastrúktúr, lengd, tóni og leikjafjöri — en **allt efni** (saga, einkenni, spil, markmið, bjargráð, ógnir, samtöl, bakslag og krísa) á að vera **100% nýtt og sniðið að nýja skjólstæðingnum**.

---

## 2. Afhendingarsnið

1. Skilaðu **einni heilli, keyranlegri JavaScript-skrá** (t.d. `sara.js`) án þess að stytta texta með `// ... fleiri svör` eða `// o.s.frv.`.
2. Efsta breytan skal heita `const CLIENT_<NAFN_Í_HÁSTÖFUM> = { ... };` (t.d. `const CLIENT_SARA = { ... };`).
3. **Ekki** afrita `JONAS_SHEET`, `JONAS_SMALL_SHEET`, `getJonasSheetFrame` eða `drawJonasSheet` (þar sem ný persóna er ekki enn komin með Aseprite `.png` sprite sheet).
   - Í staðinn skaltu skrifa **tímabundna 16-bita Canvas pixel-art teikningu** beint í kóða fyrir nýju persónuna — sjá reglur í **kafla 2B** hér að neðan!

---

## 2B. Tímabundin pixel-art mynd (Canvas-teikning án `.png`)

Þar til endanleg Aseprite-mynd verður teiknuð átt þú að skrifa einfaldar, snyrtilegar **Canvas `fillRect` pixel-art teikningar** efst í skránni (með sama stíl og varateikningarnar í `jonas.js`, línur 75–334 — engar myndaskrár, engin `new Image()`).

Búðu til þessi föll (skiptu `<Nafn>` út fyrir nafn persónunnar):

1. **`draw<Nafn>(cv, mood = 'tired', blink = false)`** → tengt í `drawPortrait`
   - Strigi: **64×64 pixlar** (`c.clearRect(0, 0, 64, 64)`).
   - Notað í CRT-tilvísun (breytist sjálfkrafa í fosfór-grænt!), morgunpósti, talgluggum og lokaskjá.
   - Verður að styðja `blink` (lokuð augu) og bregðast sjónrænt við `mood`:
     - `'tired'` / `'gruff'` / `'angry'` (þreytt/fúl augabrún, dökkir baugar eða munnvik niður)
     - `'anxious'` / `'stress'` / `'pain'` / `'fail'` (áhyggjusvipur + blár svitadropi)
     - `'interested'` / `'happy'` / `'flow'` (bros / opin augu)
     - `'thinking'` (önnur augabrún lyftist)
2. **`draw<Nafn>Vn(c, W, H, mood = 'tired', vm = 'mobile', blink = false, vnOpts = {})`** → tengt í `visuals.drawVnCharacter`
   - Teiknar persónuna frá mjöðm/bringum og upp í viðtalssenum og COPM.
   - Verður að höndla bæði lágan borða (`if (H <= 104)`) og fulla stærð (`pc = vm === 'pc'`, `tab = vm === 'tablet'`), nákvæmlega eins og Canvas-hlutinn í `drawJonasVn` í `jonas.js` (línur 139–272).
   - Passaðu að nota skýra dökka útlínu (`#171213`), 2–3 litatóna á húð, hár og fatnað, og sérkenni persónunnar (t.d. gleraugu, klútur, heyrnartól, hárgreiðsla, peysa/jakki) svo hún þekkist strax í sundur frá Jónasi!
3. **`draw<Nafn>Workshop(c, W, H, benchY, mood = 'thinking', vm = 'mobile', blink = false)`** → tengt í `visuals.drawWorkshopChar`
   - Teiknar persónuna hægra megin við vinnuborðið á spilaborðinu — fylgdu nákvæmlega staðsetningunni og skalanum í Canvas-hluta `drawJonasWorkshop` í `jonas.js` (línur 284–334) svo persónan standi rétt ofan við `benchY`.
4. **`draw<Aukapersóna>(cv)`** *(valfrjálst)* → tengt í `drawSecondaryPortrait` (eða `null` ef engin aukapersóna er í síma).
   - 64×64 pixlar, sama snið og `drawGylfi` í `jonas.js` (línur 99–111).

> **Tenging í `CLIENT_<NAFN>`:**
> ```js
> drawPortrait: drawSara,
> drawSecondaryPortrait: drawAukapersona, // eða null
> visuals: {
>   vnRoom: 'clinic',       // 'clinic' | 'sunset' | 'ot_office' | 'doorway'
>   copmRoom: 'sunset',
>   officeRoom: 'ot_office',
>   drawVnCharacter: drawSaraVn,
>   drawWorkshopChar: drawSaraWorkshop
> },
> ```

---

## 3. Strangir tæknilegir lyklar (EKKI búa til ný lykilorð!)

Leikjavélin byggir á föstum strengjum. Ef þú skrifar gildi utan þessara lista getur leikurinn bilað eða litið rangt út:

### A. MOHOST-svið (`domain` og `mohostInit` / `trueMohost`)
- Gild 6 svið: `'vol'` (Hvatning), `'pat'` (Iðjumynstur), `'comm'` (Samskiptafærni), `'proc'` (Úrvinnslufærni), `'mot'` (Hreyfifærni), `'env'` (Umhverfi).
- **FAIR-þrep** í `trueMohost` verða að passa **nákvæmlega** við tölurnar í `mohostInit`:
  - `'R'` (Hamlar): `< 32` (t.d. `20–30`)
  - `'I'` (Hindrar): `32–47`
  - `'A'` (Leyfir): `48–64`
  - `'F'` (Auðveldar): `>= 65`
- *Jafnvægisregla:* Skjólstæðingur ætti að byrja með blöndu af `'R'` og `'I'` og helst **1–2 styrkleika í `'A'`** (ekki allt í `'R'` og ekki allt í `'A'/'F'`).

### B. MOHO Áhugalisti & Félagslegt umhverfi
- `trueInterests`: **Nákvæmlega 2** gildi úr:
  `'manual'` (Handverk/viðgerðir), `'physical'` (Hreyfing/útivera), `'social'` (Félagslíf/samskipti), `'adl'` (Daglegt líf/heimili), `'cultural'` (List/menning/hugvinna).
- `trueSocialPref`: Annaðhvort `'solo'` eða `'group'`.

### C. CMOP-E linsur (`cmopLens`)
- Aðeins: `'person'` | `'env'` | `'occ'`.

### D. Daglegar áskoranir (`dailyChallenges` — 7 dagar, 1 til 7)
- Gild `ruleType` *(EKKI nota `max2` — leikmaður á alltaf að geta spilað 3-spila blöndu)*:
  - `'none'` (engin mínus-regla — best á Degi 1)
  - `'needCalm'` (blöndur án Ró-spils `🌿` fá `+strainExtra` álag, t.d. `10`–`14`)
  - `'noRush'` (2+ Aðalverk `⚡` í sömu blöndu kosta `+strainExtra` auka álag, t.d. `16`–`18`)
  - `'needPrep'` (Aðalverk gera 50% minni kraft & +10% álag án Undirbúnings `🔧`)
  - `'halfCool'` (Ró-spil kæla um helming & engin kæling milli lota — má einnig hafa `startLoadExtra`, t.d. `15`)
  - `'smallHand'` (4 spil á hendi í stað 5 — getur einnig haft `strainExtra`, t.d. `8`)
  - `'escalate'` (álag stigmagnast yfir 4 lotur dagsins — krefst `escalateSteps`, t.d. `[0, 6, 12, 18]`)
  - `'strainUp'` (flatt aukakostnaður á álagi — krefst `strainExtra`, t.d. `12`–`16`)
- Valkvæður reitur á hvaða degi sem er: `startLoadExtra` (t.d. `10`–`15`) hækkar upphafsálag dagsins (hreinsast ef Málsvörn mildar daginn).
- *Ath:* Leikjavélin sér sjálfkrafa um almenna áskorun **#12 (*Samanburður við „gamla sjálfið“*)** daginn eftir 1. bakslag!
- *HP-ferill (jafnvægi):* Haltu svipuðum stíganda og hjá Jónasi: Dagur 1 `~240`, D2 `~310`, D3 `~330`, D4 `~420`, D5 `~490`, D6 `~540`, D7 `~650`.

### E. Bjargráð (`copingTools` — 5 talsins)
- Gild `effect`:
  - `'zeroLoad'` (næsta blanda kostar 0% álag)
  - `'doubleDmg'` (1,5× kraftur á næstu blöndu)
  - `'muteRule'` (þaggar reglu dagsins)
  - `'redraw'` (ný spil á hendi)
  - `'cool'` (beinn álagsfrádráttur via `loadDelta`)
  - `'extraPlay'` (auka lota)
- **Mikilvægt:**
  - Nákvæmlega **1 bjargráð** skal hafa `starter: true`.
  - Hin **4 bjargráðin** skulu öll eiga samsvarandi samtal í `toolUnlockTalks` (með nákvæmlega sama `toolId`).
  - Passaðu að a.m.k. eitt bjargráð hafi hverja CMOP-E linsu (`'person'`, `'env'`, `'occ'`).

### F. Byrjunarhindranir (`starterCurses`)
- Gild ID úr `generic_cards.js`:
  `'curse_clutter'`, `'curse_doubt'`, `'curse_pressure'`, `'curse_efi'`, `'curse_pushback'`.
- Venjulega 2 stykki í `starterCurses`, t.d. `['curse_clutter', 'curse_doubt']`.

### G. Spilamyndir (`art`) — AÐEINS þessi gild heiti úr `card_icons.js`
`'radio'`, `'tidy'`, `'coffee'`, `'stretch'`, `'walk'`, `'rest'`, `'blueprint'`, `'pacing'`, `'checklist'`, `'swim'`, `'code'`, `'paint'`, `'wood'`, `'garden'`, `'group'`, `'breath'`, `'music'`, `'book'`, `'event'`, `'cook'`, `'heart'`, `'shield'`, `'first_step'`, `'choice'`, `'ergo'`, `'lifting'`, `'meal'`, `'headphones'`, `'quiet_corner'`, `'tools'`, `'camera'`, `'workflow'`, `'curse'`.

### H. Svipbrigði (`mood`)
- Gild gildi: `'tired'`, `'gruff'`, `'angry'`, `'anxious'`, `'stress'`, `'thinking'`, `'interested'`, `'happy'`, `'pain'`.

### I. Hlutverk spila (`roleHint`)
- Valfrjálst en mælt með: `'work'` (Aðalverk), `'prep'` (Undirbúningur), `'calm'` (Ró/kæling).

---

## 4. Kröfur um hvern einasta hluta hlutarins (`CLIENT_...`)

Fylgdu nákvæmlega uppbyggingu `CLIENT_JONAS` í `jonas.js`:

1. **Grunnupplýsingar:**
   - `id` (lágstafir, engir íslenskir stafir, t.d. `'sara'`), `name`, `inflections: { nom, acc, dat, gen }`, `age`, `job`, `maxDays: 7`, `maxRelapses: 3`, `copmInit: 2.5`.
   - `followUpDayMap`: lyklar `1` til `7`. **Dagur 7 VERÐUR að benda á `'day7_grad'`!**
   - `phoneDays`: fylki af dagatölum (t.d. `[2, 5]` eða `[]`) þar sem símtalshljóð hringir í sögusenu.
   - Föll sem taka `(playerName)`: `openingGreeting`, `crisisSavedLine`, `dropoutQuote`.
   - Valfrjáls (en mælt með!) lokaföll: `epilogue: (S) => '...'` (*„6 vikum síðar…“* eftir útskrift — bregst við `S.coreProjectDone` / `S.coreProjectUnlocked`) og `endBossMemo: (S, res) => '...'` (`res`: `'graduated' | 'dropout' | 'timeout'`).

2. **`coreProject` (Kjarnaverkefni / Gullspjald):**
   - `cardId`: VERÐUR að vera til sem lykill í `coreCards` (t.d. `'sara_garden'`).
   - `title`, `maxSteps: 3`, `unlockIntro` (HTML-strengur), `diag100UnlockIntro` (HTML-strengur þegar spilarinn fær 100% rétt mat), `completeTitle`, `completeStory`.
   - `steps`: **Nákvæmlega 4 hlutir** (Skref 1, Skref 2, Skref 3 og 4. hluturinn er fullkláraða trompspilið). Haltu svipuðum tölum (`base`, `load`, `cost`) og hjá Jónasi.

3. **`copmDecline` og `copmPool` (5 COPM-markmið):**
   - `copmDecline`: `{ balanced: '„...“', ambitious: '„...“' }` — svör skjólstæðingsins þegar Traust er of lágt til að samþykkja passlegt eða metnaðarfullt skref (einnig má hafa sérstakt `reactDecline` á stökum markmiðum).
   - 5 markmið í `copmPool` sem dekka blöndu af `'Sjálfsumönnun'`, `'Framleiðni'` og `'Tómstundir'`.
   - Hvert markmið skal hafa: `id` (einstakt, t.d. `'sara_cg_1'`), `area`, `art`, `domain`, `tag`, `fit` (`'great'` eða `'ok'`), `importance` (`7–10`), `initP` (`2–3`), `initS` (`2–3`), `title`, `clientIntro`, `tiers: { gentle: { name, sub }, balanced: { name, sub }, ambitious: { name, sub } }` (þrepatextarnir eiga ALLTAF að vera sérsniðnir að markmiðinu í skjólstæðingaskránni — t.d. `'Varlegt skref – ...'`, `'Passlegt skref – ...'`, `'Metnaðarfullt stökk – ...'`), `reactAccept: { gentle, balanced, ambitious }` og `stages` (**nákvæmlega 3 stig**: Stig I, II, III með `name`, `base`, `load`, `solo` (ef á við), `draw` (á Stigi II og III), `shortStat`, `desc`, `roleHint`).

4. **`mohoProfile`:**
   - `initCausation`: `'low'` | `'steady'` | `'strong'`.
   - Valfrjálst: `lowCausationQuote` (stutt tilvitnun þegar trú á eigin getu er lág).
   - `value`: `{ code, short, full, rule: 'Gildisspil: +5 & +1% Traust', matchGroups: ['copm', 'core'], matchInterests: [...] }`.
   - `role`: `{ code, short, full, rule: 'Hlutverksspil: +5', matchDomains: [...], matchInterests: [...] }`.
   - `envPhysical` og `envSocial`: stuttar klínískar lýsingar.

5. **`copingTools` (5) og `toolUnlockTalks` (4):**
   - Hvert samtal í `toolUnlockTalks` hefur `toolId` (verður að passa við `copingTools`), `forDays` (fylki af dögum `2..7`), `topic` og `steps` (**nákvæmlega 4 skref**).
   - Hvert skref hefur `mood`, `clientLine` og `opts` (**nákvæmlega 3 valkostir**):
     - einn með `kind: 'wrong'` (dómharður/þvingandi/rangur — lækkar traust og endar samtal)
     - einn með `kind: 'closed'` (hlýr en lokaður / gefur of snemma ráð — endar samtal)
     - einn með `kind: 'open'` (opin, skjólstæðingsmiðuð spurning sem færir samtal á næsta skref; á 4. skrefi stingur spilarinn upp á sjálfu bjargráðinu!).

6. **`advocacyOpts` (2 málsvörnartækifæri):**
   - T.d. 1 gagnvart vinnuveitanda/skóla/fjölskyldu (`unlockDay: 2, targetDay: 5`) og 1 gagnvart Færibandinu (`unlockDay: 3, targetDay: 7`).
   - Allir reitir eins og í `jonas.js`: `id`, `unlockDay`, `targetDay`, `icon`, `title`, `sub`, `consentAsk`, `acceptResp`, `rejectResp`, `minTrust`, `trustGain`, `mohoBoost`.

7. **`relapseScenarios` (2 bakslagssamtöl):**
   - Hvert með `emotionTag`, `mood`, `monologue` og `options` (3 valkostir: `tier: 'worst'`, `tier: 'good'`, `tier: 'best'`).
   - `good` og `best` skulu benda á gilt `toolId` úr `copingTools`.
   - `best` skal einnig benda á gilt `cardId` (einstaklingsbundið bjargráðaspil úr `coreCards` með `isCopingCard: true`).

8. **`mismatchComplaints`:**
   - `{ mohostHigh, social, interest }` — persónulegar kvartanir í rödd skjólstæðingsins.

9. **`crisisTalk` (3. bakslag — 3 skref):**
   - **Nákvæmlega 3 skref.** Hvert skref hefur `mood`, `text` og `opts` (**3 valkostir**: tveir með `ok: false` og nákvæmlega einn með `ok: true`).
   - *Engar augljósar klisjur:* Röngu svörin eiga að hljóma kurteis en brjóta gegn persónuleika, gildum eða mörkum skjólstæðingsins.

10. **`referral` (Læknatilvísun):**
    - `{ from, icd, urgency, duration: 'Úthlutaður meðferðartími: 7 dagar', jargon }`.
    - `jargon` á að hljóma eins og raunverulegt, formlegt íslenskt læknabréf á fagmáli.

11. **`coreCards` (6 einstaklingsbundin spil):**
    - Öll með einstökum lyklum (`<id>_...`) og `clientId: '<id>'`, `group: 'core'`.
    - 1 kjarnaverkefnisspil (sami lykill og `coreProject.cardId`, `isCore: true`, `starterCore: true`).
    - 2 önnur fag-/aðlögunarspil með `isCore: true`, `starterCore: true`.
    - 1 hástigsspil með `isCore: true`, `starterCore: false`.
    - 2 bjargráðaspil með `isCore: false`, `isCopingCard: true`, `starterCore: false`, neikvæðu `load` (t.d. `-24` til `-26`) — **lyklarnir verða að passa við `cardId` í `relapseScenarios`!**

12. **`threats` (Dagar 1–7) og `memos`:**
    - `threats`: hlutur með lyklum `1` til `7` (3 ógnir á dag eins og í `jonas.js`).
    - **ATH! `memos` VERÐUR að vera fall sem skilar 7-staka fylki (Array), EKKI hlut:**
      ```js
      memos: (name) => [
        `🏥 YFIRMAÐUR til ${name}: „...“`, // Dagur 1
        // ... samtals 7 strengir (Dagur 1 til Dagur 7)
      ],
      ```

13. **`interviewQs` (3 spurningar í 1. viðtali):**
    - Saman eiga spurningarnar 3 að dekka **öll 6 MOHOST-sviðin** (2 svið á spurningu, t.d. `pat+env`, `proc+mot`, `comm+vol`), auk þess að a.m.k. ein spurning hafi `unlocksCoreProject: true`, eitt `best`-svar opinberi `{ type: 'role' }` og eitt `best`-svar opinberi `{ type: 'value' }`.
    - Hver spurning skal hafa **nákvæmlega 4 svör** í `replies` (blandað í röð):
      - `tier: 'best'` (opinberar bæði MOHOST-sviðin í `reveals`)
      - tvö `tier: 'good'` (hvort um sig opinberar sitt MOHOST-sviðið)
      - `tier: 'very_wrong'` (lækkar traust um `-10` til `-12`, ekkert `reveals`)
    - **Mikilvægt:** Raunveruleg áhugamál (`trueInterests`) og félagsleg þörf (`trueSocialPref`) eiga að koma skýrt fram í textasvörum skjólstæðingsins sem vísbendingar svo spilarinn geti ályktað þau sjálfur!

14. **`extraClueQs` (8 eftirfylgnispurningar):**
    - **4 markvissar eftirfylgnispurningar** með `targets`:
      - `targets: ['pat', 'env']`
      - `targets: ['mot', 'proc']`
      - `targets: ['comm', 'vol']`
      - `targets: ['interests', 'social']`
      *(Hver með 4 svörum: `best`, 2× `good`, `very_wrong`.)*
    - **4 kjarnaverkefnisspurningar** (fyrir daga 1, 2, 3 og 4) með:
      `unlockDay: 1` (2, 3, 4), `isCoreUnlockQ: true`, `unlocksCoreProject: true`.
      *(Hver með 4 svörum: `best`, `good`, `wrong`, `very_wrong`; `best` gefur `reveals: [{ type: 'role' }, { type: 'value' }]`.)*

15. **`getFollowUpScene: (S) => { ... }` (Sögusenur eftir hvern dag 1–7):**
    - Verður að bregðast við `S.lastOutcome` (`'relapse'`, `'zone_win'`, `'safe_fail'`, annars `'win'`).
    - Verður að hafa grein fyrir hvert heiti í `followUpDayMap` (Dagar 1–6) **og lokagrein (fallback / `'day7_grad'`) með `isGraduation: true` og lokavali með `finishGrad: true, gold: true`**.
    - Nota `S.playerName` í samtölum.
    - Ef aukapersóna talar í síma (t.d. yfirmaður/maki/kennari): nota `gylfi: true, phoneChat: true, phonePeer: 'NAFN', side: 'other' | 'client', sender: 'NAFN'` (og `cls: 'gylfi'` þegar aukapersónan talar) á samliggjandi símtalslínum — þá opnast sjálfkrafa skrollanlegi símtals- og talbóluglugginn (dökkgrænn/silfraður pixel-snjallsími í síma, stór aukapersónumynd + talbólur á PC)! Skrifaðu raunverulegt 4–6 lína fram-og-tilbaka samtal.
    - Á venjulegum dögum: 4 valkostir í `choices` (blanda af góðum og slæmum valkostum með `trust`, valfrjálsu `vol`/`env`/`pat`/`mot`/`comm`/`proc`/`copm`, `unlockTraits: true`, `addPressureCurse: true`, `mood`, `resp`).

---

## 5. Ritháttur og klínísk gæði

- **Íslenska:** Náttúrulegt, lifandi og rétt íslenskt talmál með íslenskum gæsalöppum (`„...“`). Forðastu hráar enskuslettur og vélþýddan blæ.
- **Iðjuþjálfunarhugsun:**
  - *Besta svarið* er skjólstæðingsmiðað, forvitið, styður sjálfræði, virðir mörk og lítur á samspil manneskju, umhverfis og iðju.
  - *Röngu svörin* eru dæmigerð mistök í færibandskerfi: færibandspressa, dómharka, að ýta merkingu/áhugamálum til hliðar, þvinga félagsformi sem passar ekki, eða taka völdin af skjólstæðingnum.
- **Innra samræmi:** Allt á að haldast í hendur! Ef skjólstæðingurinn er með `trueSocialPref: 'group'` og `trueInterests: ['cultural', 'social']`, þá á **allt** (tilvísun, viðtal, COPM, bjargráð, bakslag, krísa og sögusenur) að endurspegla það.

---

## 6. Lokatékk fyrir gervigreindina (áður en þú skilar kóðanum)

Farðu yfir þetta áður en þú sendir svarið:
- [ ] Passa allar tölur í `mohostInit` við bókstafina (`R/I/A/F`) í `trueMohost`?
- [ ] Eru nákvæmlega 2 gild gildi í `trueInterests` og gilt `'solo'`/`'group'` í `trueSocialPref`?
- [ ] Passar `coreProject.cardId` nákvæmlega við lykil í `coreCards`?
- [ ] Passa öll 4 `toolId` í `toolUnlockTalks` og öll `toolId`/`cardId` í `relapseScenarios` við lykla í `copingTools` og `coreCards`?
- [ ] Er `memos` fall sem skilar 7-staka fylki?
- [ ] Eru öll `art`, `domain`, `cmopLens`, `ruleType` og `effect` á leyfilegum listum hér að ofan?
- [ ] Eru öll 7 `followUpDayMap`-heiti meðhöndluð í `getFollowUpScene(S)` og endar Dagur 7 á `day7_grad` með `finishGrad: true`?
- [ ] Eru tímabundnar Canvas pixel-art teikningar (`drawPortrait`, `drawVnCharacter`, `drawWorkshopChar` og valfrjálst `drawSecondaryPortrait`) til staðar án tilvísana í `.png` skrár?
- [ ] Eru engar ókláraðar athugasemdir (`// ...`) og engin málfræði- eða JSON/JS-syntax villa?

---

## 7. Lýsing á nýja skjólstæðingnum (notandi fyllir út hér)

- **Nafn & aldur:** *(t.d. Sara, 28 ára)*
- **Útlit fyrir tímabundna pixel-art mynd:** *(t.d. sítt dökkt hár í snúð, kringlótt gleraugu, sinnepsgul prjónapeysa)*
- **Starf / staða:** *(t.d. leikskólakennari í veikindaleyfi vegna kulnunar)*
- **Ástæða tilvísunar / áskorun:** *(stutt lýsing)*
- **Persónuleiki & styrkleikar:** *(t.d. félagslynd eða innhverf, gildi, hlutverk)*
- **Áhugamál (veldu 2 af: handverk, hreyfing, félagslíf, daglegt líf, list/menning):** *(t.d. list/menning + hreyfing)*
- **Falið kjarnaverkefni (andleg vídd / merking):** *(t.d. klára myndskreytta barnabók sem hún byrjaði á fyrir dóttur sína)*
- **Aukapersóna í sögusenum (valfrjálst):** *(t.d. maki, skólastjóri, móðir)*
