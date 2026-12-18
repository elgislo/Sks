# Spilaborðið v3 — Fullt kerfisyfirlit & Samþætting (`SPILABORD_TENGING.md`)

> **✅ STAÐA (v3.6.2 — UPPFÆRT):** Spilaborð v3 ([js/engine/cards_core.js](js/engine/cards_core.js) + [js/engine/table_v3.js](js/engine/table_v3.js) + [css/table_v3.css](css/table_v3.css)) er tengt við **MOHO / MOHOST + CMOP-E v3.6.2** (MOHOST styrkskölun + `★?`, MOHO-kort *Áhugi/Gildi/Hlutverk*, `🔄 Venjur`, uppfærð *Trú á eigin áhrifamætti*, nýjar dagsreglur `needCalm`/`noRush`/`escalate` + #12 bakslagsdagur og 16-bita pixel-art MOHOST Level-Up sunburst). Sjá einnig [KERFISYFIRLIT_SPIL_OG_MOHO.md](KERFISYFIRLIT_SPIL_OG_MOHO.md) fyrir hreint balance-yfirlit.

---

## 1. Hvernig spilaborðið virkar í raun (Allar reglur & mekaník í v3.6.2)

### 1.1 Upphaf dags (`startTable()`)
Þegar spilari fer af COPM/Eflingartíma inn á spilaborðið keyrir `startTable()`:
1. **Stokkur tryggður:** Ef `S.deck.length === 0` kallar á `syncDeckFromDiagnosis()`. Tryggir byrjunarbjargráð (`ensureStarterToolsUnlocked()`).
2. **Dagsáskorun sótt (`getDailyChallenge(S.day)`):**
   - Sækir `ACTIVE_CLIENT.dailyChallenges` fyrir dag 1–7 (`hp`: 130 → 255, `ruleType`, `cmopLens`: `'person' | 'env' | 'occ'`, `rule`, `intro`).
   - **Málsvörn (`S.advocacyDone`):** Ef málsvörn var framkvæmd fyrir þennan dag (t.d. Gylfi fyrir D5, Færibandið fyrir D7) lækkar `hp` um **15%** (`×0.85`) og reglan mildast (`ch.ruleSoftened = true`).
3. **Upphafsálag (`S.load`):**
   - Grunnur = **`18%`**
   - **Iðjujafnvægi (`getOccupationalBalanceInfo().balanced`):** **`−4%`** (ef ≥2 COPM-markmið úr ólíkum iðjuflokkum).
   - **Enablement lærdómur / Samstarf (`S.enablementNextDay.loadReduction`):** **`−8%` til `−10%`**.
   - **Upphafs-auka-spil (`S.enablementNextDay.firstHandBonus`):** `+1` spil í 1. hönd (ef valið í Þátttöku).
4. **1-þreps/dag MOHOST þak fryst:** `S.mohostDayStartCode[k] = riaf(S.mohost[k])` fyrir öll 6 svið (`vol, pat, comm, proc, mot, env`). Á einum degi má hvert svið hækka um **hámark 1 FAIR-þrep** (`R → I` stoppar við 47, `I → A` stoppar við 64, `A → F` allt að 100).
5. **4 lotur á dag (`tv.playsLeft = 4`, `tv.maxPlays = 4`):**
   - Tímar dagsins (`DAY_PARTS_V2`): `0: MORGUNN · 08:30`, `1: HÁDEGI · 12:15`, `2: SEINNIP. · 16:00`, `3: KVÖLD · 20:30`.
6. **Dráttur á hönd (`drawHandV2(getTargetHandSize())`):**
   - Venjuleg handstærð: **5 spil** (`4` ef `smallHand` regla er virk á D6), **`+1`** ef `S.momentumNext` (Meðbyr frá sigri í gær), **`+1`** ef `bonusDrawNext` (frá spili með `draw: 1` eða Enablement). Hámark **6 spil**, lágmark **4**.
   - Reikniritið reynir að hafa **hámark 1 hindrunarspil (`type: 'curse'`)** á hendi í einu.

---

### 1.2 Hlutverk spila, blöndur & skaðaútreikningur (`evaluateSelection(uids)`)
Hvert spil á hendi hefur:
- **Grunntölur** úr `getCardStats(inst)`:
  - Tekur mið af COPM-þróunarstigi (`Stig I/II/III`) + `goalLoadMod` + `goalBaseMod` (frá 2-tillagna COPM-vali!),
  - Tekur mið af Kjarnaverkefnisskrefi (`S.coreProjectSteps` 0..3 — hjá Jónasi byrjar útvarpið í **`+40%` álagi / `★26`** og verður á skrefi 3 **trompspil `★52 / +8% / +1 spil / +0.3×`**!),
  - Tekur mið af CMOP-E aðlögunarstimpli úr Eflingartíma (`env`: `−10%` álag / `+4` kraftur; `occ`: `+6` kraftur / `−5%` álag; `person`: `−8%` álag / `+1` spil),
  - **MOHOST styrkskölun (`getMohostStrengthMult`):** Margfaldar grunnstyrk eftir raunverulegri FAIR-stöðu viðkomandi sviðs: **`R` `×0.70` • `I` `×0.85` • `A` `×1.00` • `F` `×1.25`**. Ef sviðið er ómetið/rangt metið (`!S.mohostRev[domain]`) birtist styrkurinn sem **`★?`** (og forskoðun sýnir **`−?`**).
  - **MOHO Venjur (`isCardHabit`):** Spil sem spilað er **3 sinnum** fær **`🔄 VENJA`** og **`−5%` minna álag** (`−3%` betri kæling á Ró-spilum).
- **Hlutverk (`getCardRole(def, st)`):**
  - `🔧 prep` (Undirbúningur): `roleHint === 'prep'` eða `draw > 0`
  - `⚡ work` (Aðalverk): jákvætt álag (sjálfgefið)
  - `🌿 calm` (Ró): `roleHint === 'calm'` eða `load < 0`
  - `🚫 junk` (Hindrun): `type === 'curse'` — **má EKKI spila / setja í rauf!**

**Blöndureglur (1–3 spil í einni lotu — engin `max2` regla lengur, alltaf fullt 3-spila flæði!):**

| Samsetning í raufum | Heiti blöndu | Margfaldari | Blöndu-álag |
| :--- | :--- | :---: | :---: |
| `🔧 Undirb.` + `⚡ Aðalverk` + `🌿 Ró` | **🔥 DAGSKEÐJA!** | **×1.8** | **−6%** |
| `⚡ Aðalverk` + `⚡ Aðalverk` | **⚡ ÁHLAUP** | **×1.7** | **+10%** |
| `🔧 Undirb.` + `⚡ Aðalverk` | **🔧 UNDIRBÚIÐ VERK** | **×1.4** | **−4%** |
| `⚡ Aðalverk` + `🌿 Ró` | **🌿 Í JAFNVÆGI** | **×1.3** | **−4%** |
| `🔧 Undirb.` + `🔧 Undirb.` | **🔧 SKIPULAGSBLANDA** | **×1.3** | **−2%** |
| `🔧 Undirb.` + `🌿 Ró` | **🔧 RÓLEGUR UNDIRB.** | **×1.2** | **−6%** |
| `🌿 Ró` + `🌿 Ró` | **🌿 DJÚP HVÍLD** | **×1.1** | **−10%** |
| Stakt spil | Stakt spil | ×1.0 | 0% |

**Aukabónusar & refsingar ofan á hvert spil:**
- **COPM Stig II–III / Kjarnatromp (`st.comboBonus`):** Bætir við margfaldarann (t.d. `+0,25×`–`+0,7×` á COPM Stig II–III eftir þrepi, `+0,3×` á loknu Kjarnaverkefni).
- **Bjargráðið `doubleDmg` (10 mín. lotur):** Margfaldar kraft næstu blöndu um **`1,5×`**.
- **Staðfest MOHO-kort (`S.traits`, ó-læst):**
  - **Áhugi** (`interests`): **`+6`** á spil úr sönnum áhugaflokki skjólstæðings.
  - **Gildi** (`value`): **`+5`** & **`+1%` Traust** á spil sem tengjast gildi skjólstæðings (`mohoProfile.value`).
  - **Hlutverk** (`role`): **`+5`** á spil sem tengjast hlutverki skjólstæðings (`mohoProfile.role`).
- **MOHO Trú á eigin áhrifamætti (`S.personalCausation`):**
  - **Framvinda (`S.pcFlowProgress`):** `+1` á Flæðilotu, `+2` fyrir 0 HP sigur, `+1` fyrir CMOP-E Þátttöku-dag, `+1` fyrir COPM-þróun.
  - `low` (byrjun / eftir bakslag úr `steady`): Þung Aðalverk (`role === 'work' && load >= 14`) eða 2 Aðalverk saman eru læst nema pöruð við Undirbúning (`🔧`) eða Ró (`🌿`).
  - `steady` (`3` framvinduskref eða 2 sigrar í röð): Öll spil og blöndur opin.
  - `strong` (`7` framvinduskref eða 3 sigrar í röð): **`+15%`** aukakraftur á öll Aðalverk! (Fellur niður í `steady` við bakslag, ekki `low`.)
- **CMOP-E aðlögunar-samsvörun:** **`+20%`** kraftur ef `st.adaptType` passar við `ch.cmopLens` dagsins!
- **Mismatch (`isCardMismatch(def, inst)`):** Ef áhugaspil úr byrjunarstokk passar ekki við `trueInterests` (spil úr kistu `fromChest: true` sleppa) eða rangt félagslegt umhverfi (`group` vs. `solo`): **`×0.45` kraftur**, **`+12%` álag**, **`−5%` Traust**, **`−2` Hvatning** (merkist með `!` eftir 1. prófun).
- **Reglur dagsáskorunar (`ch.ruleType`, nema þaggað með Bjargráði):**
  - `needCalm` (D2 Barnaafmæli, #12 Gamla sjálfið): **`+14%`** (`+10%` á #12) auka álag ef blanda inniheldur **ekki** `🌿 Ró`.
  - `noRush` (D3 Eftirmálar símtals Gylfa): **2+ `⚡ Aðalverk`** í sömu blöndu kosta **`+18%`** auka álag (3-spila Dagskeðja sleppur!).
  - `needPrep` (D4 Slæmur verkjadagur): `⚡ Aðalverk` gera **50% minni kraft & `+10%` álag** ef ekkert `🔧 Undirb.` er í blöndunni.
  - `halfCool` (D5/D6 Pressudagur frá Gylfa): `startLoadExtra: +15%` upphafsálag, `🌿 Ró`-spil kæla um **helming** & engin kæling milli lota (`75%` / `−4%` & ekkert auka upphafsálag ef mildað með Málsvörn!).
  - `smallHand` (D6/D5 Svefnlaus nótt): **4 spil á hendi** (5 með Meðbyr) & `+8%` auka álag á leik.
  - `escalate` (D7 Lokapróf): Stigmögnun yfir vaktina **`+0% → +6% → +12% → +18%`** (helmingast í `+0/+3/+6/+9%` ef mildað með Málsvörn!).
  - **#12 (*Samanburður við „gamla sjálfið“*):** `RELAPSE_DAY_CHALLENGE` kemur **ALLTAF daginn eftir 1. bakslag** (`+10%` upphafsálag & `needCalm +10%`).

---

### 1.3 Álagsmælirinn (Just-Right Challenge / Flow) — MIKILVÆG MÖRK!
- **`0–49%` (Rólegt):** Öruggt, en hægari bati (`+1` MOHOST á spilað svið, `+1` þróun á COPM-markmiðsspil, Kjarnaverkefni færist **ekki** áfram).
- **`50–84%` (🔥 Just-Right Flæði):** **`3×` MOHOST-bati** (`+3` á spilað svið), **`+2` þróun** á COPM-markmiðsspil, færir **Kjarnaverkefnið áfram (+1 skref)**, byggir **Trú á eigin áhrifamætti (`+1`)**, og telur inn í *CMOP-E Þátttöku* (`flowPlaysToday++`)!
- **`85–99%` (⚠️ Hættusvæði — enn í Flæði!):** Sama **`3×` MOHOST** og Flæði, en rauður jaðar / hristingur varar við að næsta plús-spil geti sprengt í 100%!
- **`100%+` (💥 BAKSLAG!):** Lotan stöðvast strax! **`S.relapses++`** (á 1. bakslagi bókar leikurinn **#12 *Gamla sjálfið*** á morgundaginn!), **`−22%` Traust**, **Trú á eigin áhrifamætti fellur um eitt þrep** (`strong → steady`, `steady → low`), hindrunin **`curse_doubt` („Get þetta ekki“)** fer í stokkinn, 1 MOHO-kort læsist, `showRelapseCrashOverlay()` keyrir → `handleRelapseTransition()`.
- **Kæling milli lota:** Í lok hverrar venjulegrar lotu lækkar álag sjálfkrafa um **`−8%`** (`0%` á `halfCool`-degi nema mildað/þaggað).

---

### 1.4 Bjargráð (Coping Tools — 1× á dag)
Skjólstæðingur byrjar með 1 bjargráð (`starter: true`) og getur opnað fleiri í 4-skrefa **Morgunpósti (CRT-innhólf á D2–D7)** eða bakslags-samtali.
- Hvert bjargráð í `S.unlockedTools` má nota **1× á dag** (`S.usedToolsToday`). Notkun bætir líka `+1` í `meaningfulPlaysToday` (CMOP-E Þátttaka).
- **CMOP-E linsu-samsvörun (`t.cmopLens === ch.cmopLens`):**
  - Glóir gullið (`✨ PASSAR!`) á borðinu!
  - Þaggar reglu dagsins í þennan leik (`tv.ruleMuted = true`) — og ef `effect === 'muteRule'` þaggar hún regluna **ALLAN DAGINN** (`tv.ruleMutedAllDay = true`)!
- **Áhrif (`tool.effect`):** `zeroLoad` (næsta blanda kostar 0% álag), `doubleDmg` (2× kraftur á næstu blöndu), `muteRule` (þaggar reglu + kælir), `redraw` (ný spil á hendi + kælir), `cool` (kælir álag), `extraPlay` (+1 lota í dag).

---

### 1.5 Útgangar úr spilaborðinu (4 leiðir út í Dagslok)
1. **💥 Bakslag (`nextLoad >= 100`):** `buildDaySummary('relapse', 0)` → `showRelapseCrashOverlay()` → `handleRelapseTransition()`.
2. **🏆 Sigur (`tv.hp <= 0`):** Shatter FX → `S.winStreak++`, `S.momentumNext = true`, `+7%` Traust (ef Flæði) / `+4%`, `+2` á öll 6 MOHOST-svið, `+0.5` COPM Framkvæmd (+`0.5` Ánægja ef Flæði), `buildDaySummary(outcome, stars)` → ef Dagur 7 og útskriftarskilyrði uppfyllt fer beint í `fu_dlg: 'day7_grad'`, annars **`openReward()`**.
3. **✨ CMOP-E Þátttaka (`playsLeft === 0` án bakslags og `flowPlaysToday >= 2 || meaningfulPlaysToday >= (day <= 2 ? 2 : 3)`):** `S.lastOutcome = 'engagement'` → `buildDaySummary('engagement', 1)` → `S.phase = 'reward'; render();`.
4. **⏳ Stöðnun (`playsLeft === 0` og ekki Þátttaka):** `S.lastOutcome = 'safe_fail'`, `−4` Hvatning → `buildDaySummary('safe_fail', 0)` → `S.phase = 'reward'; render();`.

---

## 2. Greining á `../nýttSpilaborð.html` — Hvað er komið vs. Hvað vantar!

### ✅ Það sem er sterkt í `nýttSpilaborð.html` (HALDA ÞESSU!)
- **Skýr, hrein 5-svæða mobile-uppsetning** (`bar` → `panel` → `scene` → `board` → `hand`) sem andar vel á síma!
- **3 áþreifanlegar raufar (`#s0`, `#s1`, `#s2`)** með **pointer drag-and-drop** úr hendi í rauf, **tap-to-focus** (stækkar spil í miðju → smella aftur til að setja í rauf), og mjúkri **FLIP-animeringu** (`snap()` / `flip()`) þegar spil fljúga milli handar, focus og raufa!
- **Álagsmælir ofan á neðri hluta umhverfissenunnar** með nál (`#needle`) og skýrum pixel-litaflokkum.
- **Hlutaskiptur pixel-lifebar (`#segs`)** og sjónrænar lotukubbar (`.lotur i`).

### ❌ 14 atriði sem VANTAR (eða þarf að laga) í `nýttSpilaborð.html` áður en hún fer í aðalleikinn

| # | Svæði | Hvað vantar / þarf að laga | Mikilvægi |
| :-: | :--- | :--- | :---: |
| **1** | **Nafnaárekstrar (Global scope)** | Skelin skilgreinir global `CARDS`, `S`, `render()` og `$` — þetta **yfirskrifar aðalleikinn**! Verður að færa í eigið scope/einingu (t.d. `table_v3.js`) sem les raunverulegt `S`, `S.tv2`, `CARDS`, `ACTIVE_CLIENT`. | 🔴 Bráðnauðsynlegt |
| **2** | **Sameiginleg föll (`cards_core.js`)** | `workshop_end.js`, `copm_core.js`, `ehr_compendium.js`, `dev_tools.js` kalla beint á `getCardStats`, `getCardRole`, `ROLE_META`, `makeCardEl`, `getDailyChallenge`, `DEFAULT_DAILY_CHALLENGES` og `buildDaySummary` sem búa í dag í `table_v2.js`. **Kljúfa þau í `js/engine/cards_core.js`** (eða halda þeim óbreyttum í nýja borðinu)! | 🔴 Bráðnauðsynlegt |
| **3** | **Álagsmælir (`#gauge`) rangt kvarðaður + vantar forskoðun** | Skelin notar `<35 / 35–65 / >65` og harðkóðar `18 + 20*n`. Þarf raunveruleg mörk leiksins: **`0–49%` Rólegt \| `50–84%` 🔥 Flæði (2× MOHOST) \| `85–99%` ⚠️ Hætta \| `100%` 💥 Bakslag**, **drauganál / forskoðun** á `ev.nextLoad` (áður en ýtt er á `Spila`), og rauða `💥 SPRENGIR!` viðvörun ef `ev.willBust`. | 🔴 Bráðnauðsynlegt |
| **4** | **Bjargráð (`S.unlockedTools`) vantar alveg** | Enginn takki, skúffa né svæði er í skelinni fyrir 1×-á-dag Bjargráð (`useToolV2(id)`). Þarf t.d. `🧰` takka við hliðina á `↩` (eða neðst/í skúffu) með `✨ PASSAR!` ljóma þegar `cmopLens` passar, og sýnileg spjöld á PC! | 🔴 Bráðnauðsynlegt |
| **5** | **6 MOHOST-stikur (FAIR) + Einkenniskort (`S.traits`) vantar** | Engin leið er í skelinni til að sjá 6 MOHOST-sviðin (með `MAX` merki fyrir 1-þreps/dag þakið og forskoðun `+6` þegar spil eru í raufum) né 3 staðfestu Einkenniskortin. Þarf a.m.k. samanfellanlegan topp-flipa / skúffu á síma (og opið spjald á PC). | 🔴 Bráðnauðsynlegt |
| **6** | **Spilakortin (`.card`) vantar gögn & myndir** | Kortin sýna bara texta og litaðan flöt. Vantar: `<canvas>` með `drawArt(cv, def.art)` (32 myndir), rammaliti eftir `domain` (`vol/pat/comm/proc/mot/env/core/copm/curse`), hlutverkstákn (`🔧/⚡/🌿/✖`), afl (`★base`), álag (`+X%`/`-X%`), **þróunarstiku** á COPM-spilum (`Stig I–III`), skrefamerki á Kjarnaverkefni (`1/3`), CMOP-E aðlögunarstimpil (`🏠/🛠️/🧠`) og `⚠️` mismatch-viðvörun. | 🔴 Bráðnauðsynlegt |
| **7** | **Focus-glugginn (`.focus`)** | Þegar spil stækkar í miðju ætti það að sýna fulla lýsingu (`st.desc`), MOHOST-svið, hlutverk og skýra leiðbeiningu (*„Smelltu aftur til að setja í rauf“* — eða ef hindrun: *„Hindrunarspil — unnið burt í Eflingartíma“*). | 🟠 Mikilvægt |
| **8** | **Raufar (`.slots`) vs. `S.hand` staða & `max2` + hindranir** | Skelin fjarlægir spil úr `hand` þegar þau fara í `slots`. `evaluateSelection()` í `table_v2.js` leitar bara í `S.hand` — þarf annaðhvort að leita í `[...S.hand, ...slotCards]` eða geyma `tv.selected` og rendera í raufar. Einnig þarf: **(a)** banna hindranir (`type === 'curse'`) í raufum (`nope()`), **(b)** læsa `#s2` þegar `max2` regla (D3) er virk! | 🔴 Bráðnauðsynlegt |
| **9** | **Combo-forskoðun & viðvaranir (`#prompt`)** | Í stað „2 valið“ þarf `#prompt` að sýna raunverulegt `ev.comboName`, `×mult`, `−${ev.totalDmg} HP` og viðvaranir (`⚠️ Vantar Undirb.`, `⚠️ Óhentugt spil`, `✨ CMOP-E +20%`, `💥 SPRENGIR!`) — og `#play` hnappinn breytast í `🔥 SPILA (−64)` eða rauðan `💥 SPRENGIR!`. | 🔴 Bráðnauðsynlegt |
| **10** | **Lifebar (`#segs`) breytilegt HP + skaðaforskoðun** | Skelin harðkóðar 13 kubba og `−10*n`. Þarf að reikna kubba út frá `tv.maxHp` (130–255), sýna **forskoðun á skaða (`ev.totalDmg`)** í ljósari/blikkandi lit á stikunni áður en spilað er, og tengja `tv.hp === 0` shatter + sigur! | 🟠 Mikilvægt |
| **11** | **Dagsáskorunar-regla & CMOP-E linsa (`.pill`)** | `.pill` („Iðja“) á að sýna `CMOP_LENS_META[ch.cmopLens]` (litakóðað), sýna reglutexta dagsins (`ch.rule` — eða `🔇 Þaggað!`), og opna `openHelp('cmope')` við smell! | 🟠 Mikilvægt |
| **12** | **Umhverfissenan (`.scene`) + spritesheet + aukamerki** | Setja `<canvas id="workshop-cv">` inn í `.scene` svo `drawWorkshopStage()` + `assets/jonas_sheet.png` birtist lifandi og uppfærist með tíma dags (`08:30 → 20:30`) og geðslagi! Bæta við merkjum fyrir **Meðbyr (+1)**, **Þátttöku-stöðu** (`Flæði 1/2 • Merking 2/3`) og **Stokk** (`S.drawPile.length`). | 🟠 Mikilvægt |
| **13** | **FX & hljóð (`fx.js` & `SFX`)** | Tengja `FX.launchRocket` (frá hverri rauf upp í `#segs`!), `FX.comboBanner`, `FX.spawnXpOrbs` (inn í MOHOST-stikur), `FX.shatterElement`, `showMohoLevelUpOverlay()`, `showRelapseCrashOverlay()`, `showCoreProjectModal('complete')` og öll `SFX.*` hljóð. | 🟠 Mikilvægt |
| **14** | **PC & Tablet skalun (`body.pc-mode` / `body.tablet-mode`)** | Skelin er `max-width: 430px` (aðeins sími). Á PC (`body.pc-mode`) þarf 2-dálka borð (Vinstri: Umhverfissena + Áskorun + Álag + MOHOST/Einkenni; Hægri: 3 stórar raufar + 5:7 spilahönd + Bjargráð) og virkja topbarinn úr `index.html` án þess að tvítelja hann (`.bar` í skelinni vs. `<header class="topbar">` í `index.html`!). | 🟡 Nauðsynlegt f. PC |

---

## 3. Tengitafla — Hvað í `nýttSpilaborð.html` tengist í hvað í leiknum?

| Hluti í `nýttSpilaborð.html` | Tengist í leikjavél (`skref_fyrir_skref/js/`) | Skrá |
| :--- | :--- | :--- |
| `<div id="app">` | Fer inn í `<section id="scr-tbl">` í `index.html` (ath: sameina `.bar` og `<header class="topbar">` svo ekki séu tvær efstu stikur!) | `index.html` |
| `Dagur 1` / `7 d.` | `S.day` og `S.maxDays - S.day + 1` | `state.js` |
| `✚` / `?` / `≡` hnappar | `openEhrModal()` / `openTutorialForCurrentPage()` / `toggleMobMenu()` | `ehr_compendium.js`, `tutorials.js`, `audio_ui.js` |
| `<h1>Fyrsti dagurinn...</h1>` | `S.tv2.challenge.name` (úr `getDailyChallenge(S.day)`) | `table_v2.js`, `jonas.js` |
| `.pill` (`Iðja`) | `CMOP_LENS_META[S.tv2.challenge.cmopLens]` + `onclick="openHelp('cmope')"` + sýna `S.tv2.challenge.rule` | `state.js`, `glossary.js` |
| `.lotur` (4 kubbar) | `S.tv2.playsLeft` af `S.tv2.maxPlays` | `table_v2.js` |
| `#lifeTxt` & `#segs` | `S.tv2.hp` / `S.tv2.maxHp` + forskoðun `ev.totalDmg` | `table_v2.js` |
| `.scene` | `<canvas id="workshop-cv">` → `drawWorkshopStage(cv, tv.playIdx, pMood, blink)` | `scenes.js`, `jonas.js` |
| `.time` / `.trust` | `DAY_PARTS_V2[tv.playIdx]` / `S.trust` (+ `S.tv2.momentumActive` merki) | `table_v2.js`, `state.js` |
| `#gauge`, `#needle`, `#loadTxt` | `S.load` (núverandi) + `ev.nextLoad` (forskoðun!), svæði: `<50` low, `50–84` ok (2× MOHOST), `85–99` high, `≥100` bust! | `state.js`, `table_v2.js` |
| `#prompt` | `ev.comboName`, `ev.mult`, `ev.totalDmg`, viðvaranir (`needPrep`, `mismatch`, `willBust`, `cmopMatchCount`) | `table_v2.js` |
| `#s0`, `#s1`, `#s2` (raufar) | Valin spil (`tv.selected` eða `tv.slots`), hámark `getMaxPickCount()` (`2` ef `max2` regla → `#s2` læst!), hafna `curse` | `table_v2.js` |
| `#undo` (`↩`) | Tæmir raufar aftur í hönd + `SFX.tap()` + `renderTable()` | `table_v2.js` |
| `#play` (`Spila`) | Keyrir `playComboV2()` (rakettur → skaði → MOHOST + 1-þreps þak → COPM/Core þróun → Level-Up → Sigur/Bakslag/Þátttaka/Næsta lota) | `table_v2.js`, `fx.js`, `copm_core.js` |
| `#hand` (spilahönd) | `S.hand` dregin úr `S.deck` (`drawHandV2(getTargetHandSize())`), hvert spil notar `CARDS[inst.id]` + `getCardStats(inst)` + `drawArt()` | `table_v2.js`, `registry.js`, `card_icons.js` |
| `#focus` (stækkað spil) | Sýnir stækkað spil með `st.desc`, MOHOST-sviði, hlutverki og tap-to-slot (eða hindrunarskýringu) | `table_v2.js` |
| **NÝTT:** Bjargráð (`🧰`) | `S.unlockedTools` → `ACTIVE_CLIENT.copingTools` → `useToolV2(t.id)` + `✨ PASSAR!` ef `t.cmopLens === ch.cmopLens` | `table_v2.js`, `jonas.js` |
| **NÝTT:** MOHOST & Einkenni | `MOHOST_KEYS` (`S.mohost`, `getMohoBarInfo`, `applyMohostGain`) + `S.traits` (glóandi á `ev.triggers`) | `state.js`, `table_v2.js` |
| **Útgangar úr degi** | Sigur → `openReward()` (eða D7 `fu_dlg: day7_grad`); Bakslag → `showRelapseCrashOverlay()` → `handleRelapseTransition()`; Lotur búnar → `S.phase='reward'; render();` | `workshop_end.js`, `fx.js`, `dialogue.js` |

---

## 4. Hvað var innleitt í Spilaborði v3 (v3.2.4)

1. **Sameiginlegur spilakjarni (`js/engine/cards_core.js`):** Kljúfaði `ROLE_META`, `DAY_PARTS_V2`, `DEFAULT_DAILY_CHALLENGES`, `getCardStats`, `getCardRole`, `makeCardEl`, `getDailyChallenge`, `getMohoBarInfo`, `buildDaySummary` og `ensureStarterToolsUnlocked` frá spilaborðinu svo aðrir skjáir brotni aldrei.
2. **Spilaborð v3 (`js/engine/table_v3.js` + `css/table_v3.css` + `#scr-tbl`):**
   - **Standard `topbar`** (`DAGUR X • BORÐ` + `7 D.`) + litabreytur leiksins úr `css/style.css`.
   - **MOHOST-sexhyrningur (6 svið, án emoja):** Lítill smellanlegur sexhyrningur í horninu á síma (opnar stóran læsilegan sexhyrning + 6 stikur + 3 Einkenniskort) og alltaf opinn stór sexhyrningur + 3×2 stikur á PC.
   - **Verkstæðissena (`#workshop-cv`) & hreinn 1:1 Jónas (`128×128`):** Stöðustika (`MORGUNN · 08:30`, `Traust 50% ?`, `Flæði 0/2 · Merking 0/2 ?`) situr fyrir ofan strigann svo andlit skjólstæðings hylst aldrei; `getTableClientMood()` tengir rétt svipbrigði (1–2 default/þreyttur, 3–5 kvíðinn, 6–8 reiður, 9–10 glaður í Flæði, 12–14 verkjaður á D4).
   - **Lóðréttur Just-Right álagsmælir við hliðina á senunni:** Raunveruleg mörk (`0–49%` Ró, `50–84%` Flæði `2×`, `85–99%` Hætta m/ neistum, `100%` Bakslag), blikkandi forskoðun og `?` hnappur utan á efra hægra horni.
   - **Hindranar lífsorkustika (`#t3-hp-bar`):** Seinkuð gullin skaðaslóð, röndótt blikkandi forskoðun, fljótandi skaðatölur (`−54!`), og **16-bita pixel-art corruption** sem kveiknar við `≤ 30%` HP!
   - **3 raufar, drag-and-drop, FLIP & spilakort (`assets/cardtest.png`, `5:7`):** Miðjuð spilanöfn, há-contrast hlutverkstákn (`⚡`, `🌿`, `🔧`, `✖`), MOHOST-flokkur neðst á venjulegum spilum (sleppt á hindranaspilum), Fisher-Yates stokkun, samhliða 60ms rakettuskothríð og ýkt combo-sprenging (`#t3-boom`) í miðjunni á spilaborðinu á PC!
   - **Sími vs. PC stýringar:** Á síma opnar smellur stóran spilaglugga með `◀ ▶` örvum (drag kastar beint í rauf), og `▶` situr beint fyrir ofan `↩` (án texta) við hlið raufanna. Á PC setur 1 smellur beint í rauf og hover stækkar spilið og sýnir lýsingartextann beint á því!
   - **Klínísk fræði (`?`-hnappar & leiðsögn):** `?`-hnappar við alla lykilþætti með heimildum í `glossary.js` (*Ayres*, *Csikszentmihalyi*, *Townsend & Polatajko*, *Christiansen & Haertl*, *McColl et al.*), og 5-skrefa Spotlight-leiðsögn í `tutorials.js` skrifuð í röddu iðjuþjálfa með sérstökum texta fyrir PC og síma.
   - **Heildarskjáskölun (PC & Sími):** `body.pc-mode` læst í `100dvh` á öllum skjáum (0px síðuskroll, stærri spil/raufar/sexhyrningur á stórum skjám, 2-dálka MOHOST-stikur í Dagslokum, lagað Viðtal), og `body.mobile-mode` nýtir 100% hæð & breidd símans án 820px klippingar.
