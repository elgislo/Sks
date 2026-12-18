# Leiðbeiningarskjal: Næsta spjall & Næsti skjólstæðingur (*Skref fyrir skref*)

> **Notkun:** Þegar þú byrjar nýtt spjall til að hanna nýjan skjólstæðing (Persónu #3, #4, #5...), bentu gervigreindinni á þetta skjal (ásamt `LEIDBEININGAR_NY_PERSONA_AI.md`, `js/clients/jonas.js` og `js/clients/sigrun.js`) eða afritaðu opnunarpromptið í kafla 1 hér að neðan.

---

## 1. Copy-Paste opnunarprompt fyrir næsta spjall

```text
Við ætlum að búa til nýjan skjólstæðing í Skref fyrir skref.
Lestu fyrst skref_fyrir_skref/LEIDBEININGAR_NAESTA_PERSONA.md og skref_fyrir_skref/LEIDBEININGAR_NY_PERSONA_AI.md (og hafðu jonas.js + sigrun.js til hliðsjónar).

Vinnureglur:
- Settu 10 skrefa vinnuplanið í sérstakt skjal/artifact (ekki of langt í spjallinu).
- Tökum EITT SKREF í einu — ekki fara í næsta skref fyrr en ég samþykki.
- Fylgdu öllum klínískum reglum (MOHO/MOHOST/CMOP-E/COPM), v3.7.1 kerfisreglum og samtalareglunni (spurningarmerki má aldrei ljóstra upp réttu svari).

Hér er grunnhugmyndin að nýja skjólstæðingnum:
- Nafn / aldur / starf: [...]
- Áskorun / af hverju á Færibandinu: [...]
- Persónuleiki & rödd: [...]
- Aukapersóna í símtölum (ef einhver): [...]
```

---

## 2. Núverandi skjólstæðingar (til að næsta persóna skeri sig 100% út!)

Hver persóna á að bjóða upp á **nýjan klínískan veruleika, nýja rödd og ólíka leikupplifun**:

| Skjólstæðingur | Aldur & staða | Kjarnaáskorun | MOHOST (byrjun) | Áhugamál & Félagslegt | Rödd & sérkenni | Falið kjarnaverkefni | Aukapersóna |
|---|---|---|---|---|---|---|---|
| **Jónas** (`jonas.js`) | 34 ára rafvirki | Axlarmeiðsli eftir fall + stolt / erfitt að stoppa | `mot: R, env: R`, `vol/pat/comm: I`, `proc: A` | `manual`, `adl` • **`solo`** | Fámáll, þrjóskur, jarðbundinn | Gamla útvarpið hans afa | Gylfi (yfirmaður) |
| **Sigrún** (`sigrun.js`) | 46 ára kennari & móðir | Djúpt þunglyndi, þvingandi hjálpsemi, ofhlýðni við yfirvald | `vol: R, pat: R`, `comm/env: I`, `proc/mot: A` | `cultural`, `physical` • **`solo`** | Hlý, skrafhreifin, býður karamellur (`overCompliant: true`) | Glæpasagan í skúffunni (ómeðvituð hefndarfantasía) | Gróa (gagnrýnin tengdamóðir) |

### Opið hönnunarrými fyrir Persónu #3, #4, #5:
- **Félagslegt umhverfi:** Báðir fyrstu skjólstæðingarnir eru **`solo`** → Persóna #3 mætti mjög gjarnan vera **`group`** (hleður í félagsskap og nýtir hópspilin!).
- **Ónotuð áhugamál:** **`social`** (Félagsleg afþreying) hefur enn ekki verið notað sem aðaláhugamál.
- **Ónotuð `R`-svið í MOHOST:** Enginn hefur enn byrjað með **`proc: R`** (t.d. ADHD, heilaþoka/heilaskaði, framkvæmdavandi) eða **`comm: R`** (t.d. félagskvíði, félagsleg einangrun, málstol/samskiptahindrun).
- **Aldurshópar & bakgrunnur:** Ungur fullorðinn / háskólanemi (20–25 ára), eldri borgari á eftirlaunum (65+), langvinnir verkir / vefjagigt, taugaþroskaröskun (ADHD / einhverfa) o.s.frv.

---

## 3. Sannaða 10 skrefa vinnuferlið (rétt röð!)

> **Lærdómur úr Sigrúnu:** Ákveddu **alltaf 7 dagsáskoranir ÁÐUR en þú hannar Bjargráð & Morgunpósta**, því morgunpóstarnir D2–D6 spretta beint upp úr áskorunum þeirra daga!

1. **Persóna, sálfræði, rödd, aukapersóna & MOHO/MOHOST tölur**
   - Negla nafn, aldur, starf, kveikju að Færibandinu, skýra og einstaka **rödd**, aukapersónu og `starterCurses` (2 úr `generic_cards.js`).
   - Stilla `mohostInit` & `trueMohost` (`R < 32`, `I 32–47`, `A 48–64`, `F >= 65` — miða við t.d. `2×R, 2–3×I, 1–2×A, 0×F` svo útskriftarskilyrðið `allt í A/F, >=2 F` sé raunveruleg áskorun!).
   - Velja `trueInterests` (nákvæmlega 2 af: `'manual'`, `'physical'`, `'social'`, `'adl'`, `'cultural'`), `trueSocialPref` (`'solo'` | `'group'`) og `initCausation` (`'low'` | `'steady'` | `'strong'`).
2. **Læknatilvísun (`referral`) & Falið Kjarnaverkefni (`coreProject`)**
   - Formlegt íslenskt læknabréf (`ICD-10`, lúmskar klínískar vísbendingar án þess að gefa allt upp; passa nafnaárekstra við aðra lækna/persónur!).
   - Ein skýr, táknræn kjarnaiðja (*Andleg vídd í CMOP-E*) með 4 þrepum (Skref 1–3 `+40/+36/+32%` → Trompspil `★52, +8%, +1 spil, +0.3×`).
3. **COPM-markmið (`copmPool` — 5 markmið & `copmDecline`)**
   - **Dagur 1 (`firstGoal: true`):** Alltaf sama fasta 1. markmiðið — verður að passa við *raunverulega upphafsgetu og tón* skjólstæðingsins á D1!
   - **Markmið #2 og #3:** Leikjavélin (`copm_core.js`) velur sjálfkrafa út frá **lægsta MOHOST-sviðinu** á þeim tímapunkti → láttu öll 5 markmiðin dekka **5 ólík MOHOST-svið** (sérstaklega veikustu sviðin!) og blöndu af *Sjálfsumönnun*, *Framleiðni* og *Tómstundum*.
   - Valfrjálst: Viltu gefa persónunni séreiginleika í COPM (eins og `overCompliant: true` hjá Sigrúnu)?
4. **Einstaklingsbundin spil (`coreCards` — 6 stk.) & Kvartanir (`mismatchComplaints`)**
   - 1 kjarnaverkefnisspil (`starterCore: true`), 2 fag-/aðlögunarspil (`starterCore: true`), 1 hástigsspil (`starterCore: false`) og 2 bjargráðaspil (`isCore: false, isCopingCard: true, load: -24..-26`).
   - Stutt, grípandi íslensk nöfn (passa vel á 5:7 spilin á borðinu) + 3 persónulegar kvartanir í rödd persónunnar.
5. **7 Dagsáskoranir (`dailyChallenges`), Málsvörn (`advocacyOpts`), Ógnir & Yfirmannspóstar**
   - HP-ferill: `240 → 310 → 330 → 420 → 490 → 540 → 650`.
   - Gild `ruleType` (ALDREI `max2`): `'none'`, `'needCalm'`, `'noRush'`, `'needPrep'`, `'halfCool'`, `'smallHand'`, `'escalate'`, `'strainUp'`.
   - 2 málsvörnartækifæri (`unlockDay: 2 → targetDay: 5` og `unlockDay: 3 → targetDay: 7`).
   - 3 dagsógnir á dag (`threats[1..7]`) og `memos: (name, S) => [...]` (fall sem skilar 7 strengjum).
6. **Bjargráð (`copingTools` — 6 stk.) & Morgunpóstar (`toolUnlockTalks` — 5×4 skref)**
   - 1 `starter: true` + **5 morgunpóstar** (`forDays: [2]`, `[3]`, `[4]`, `[5]`, `[6]`) — engar endurtekningar ef spilarinn klúðrar morgunpósti!
   - Hvert bjargráð sprettur úr áskorun síns dags **en þarf að vera alhliða** (virkar í mismunandi aðstæðum, ekki of staðbundið).
   - Skilgreina `activeDays: [...]` á hvert bjargráð svo þau birtist aðeins á viðeigandi dögum og borðið sýni **hámark 3 bjargráð í einu**.
   - Dekka allar 3 CMOP-E linsurnar (`'person'`, `'env'`, `'occ'`) og gild `effect` (`'zeroLoad'`, `'muteRule'`, `'doubleDmg'`, `'redraw'`, `'cool'`, `'extraPlay'`).
7. **1. Viðtal (`interviewQs` — 3 spurningar) & Eftirfylgni (`extraClueQs` — 8 spurningar)**
   - 3 spurningar dekka öll 6 MOHOST-sviðin (2 á spurningu) + vísbendingar um bæði `trueInterests` og `trueSocialPref`, `role`, `value` og `unlocksCoreProject: true`.
   - 4 markvissar eftirfylgnispurningar (`targets`: `pat+env`, `mot+proc`, `comm+vol`, `interests+social`) + 4 kjarnaverkefnisspurningar (`ex_core_d1..d4`, `unlockDay: 1..4`).
8. **Bakslagssamtöl (`relapseScenarios` — 2 stk.) & 3-skrefa Krísusamtal (`crisisTalk` / `getCrisisTalk`)**
   - Tengja `good`/`best` í báðum bakslagssamtölunum við raunveruleg `toolId` úr Skrefi 6 og `cardId` (bjargráðaspilin 2) úr Skrefi 4.
   - Bæta við `getCrisisTalk(S)` svo Skref 2 nefni ekki kjarnaverkefnið ef það var ólæst!
9. **7 Daga sögusenur (`getFollowUpScene`), Símtöl (`phoneChat`) & Lok (`epilogue` / `endBossMemo`)**
   - 5 dagsniðurstöður (`relapse`, `zone_win`, `win`, `engagement`, `safe_fail`) × 6 ólíkar kvöldopnanir (D1–D6).
   - 2 samliggjandi 5–6 lína símtöl með `phoneChat: true, phonePeer: 'NAFN', side: 'other'|'client', sender: 'NAFN', gylfi: true` (og `cls: 'gylfi'` þegar aukapersóna talar).
   - Kvíslun ef kjarnaverkefni er ólæst (`getFollowUpDayMap`, `getPhoneDays`, `resolveDailyChallenge`) + 3 útskriftarlok á D7 (`day7_grad`, `isGraduation: true`, `finishGrad: true`), `epilogue(S)` og `endBossMemo(S, res)`.
10. **Útlit, 16-bita Canvas Pixel-Art, Skráning & Lokaprófun**
    - Skrifa `draw<Nafn>`, `draw<Aukapersóna>`, `draw<Nafn>Vn`, `draw<Nafn>Workshop` beint í Canvas (engar `.png` tilvísanir fyrr en Aseprite er tilbúið).
    - Skrá `js/clients/<id>.js` í `index.html` (fyrir ofan `registry.js`) og bæta `CLIENT_<NAFN>` í `CLIENTS` í `js/clients/registry.js` — **Svindl-skiptahnappurinn (`renderCheatClientSwitcher`) birtir nýju persónuna sjálfkrafa!**
    - Keyra Node.js lokatékk + endurpakka `skref_fyrir_skref_stakt.html`.

---

## 4. Ófrávíkjanlegar gæðareglur (lærdómur úr smíði Sigrúnar)

1. **Aldrei `?`-vísbending í samtölum:** Spurningarmerki má aldrei ljóstra upp rétta svarinu! Láttu `wrong`, `closed` og `good` valkosti reglulega vera **lokaðar já/nei-spurningar, leiðandi spurningar eða gildruspurningar** sem leiða ekki neitt eða lækka traust — og láttu sum `best` svör vera skýra speglun/endurbeiningu.
2. **Innri hönnun ≠ leikjatextar:** Ef persónan er innblásin af MBTI-gerð (t.d. ISFJ/ENFP) eða kvikmyndapersónu (t.d. Mary Poppins / Mrs. Doubtfire) má **ALDREI** nefna þau nöfn í leikjatextum, endurgjöf eða vísbendingum.
3. **Skýr og eftirminnileg rödd:** Persónan þarf strax í fyrstu setningu að hljóma eins og allt önnur manneskja en Jónas og Sigrún (orðaval, taktur, húmor, varnarhættir).
4. **Engar fræðivillur:** Sjá 5 rauðu línurnar í `VERKEFNI.md` — ekkert OCEAN/RIASEC/PEO, ekkert enskt game-lingo (`XP`, `Evolution`, `Jackpot`), og rétt íslensk málnotkun með íslenskum gæsalöppum (`„...“`).
5. **Tæknileg staðfesting áður en lokað er:**
   - Allar tölur í `mohostInit` passa nákvæmlega við `trueMohost` (`R/I/A/F`).
   - Öll `art`, `domain`, `cmopLens`, `ruleType`, `effect` eru á gildum listum úr `LEIDBEININGAR_NY_PERSONA_AI.md`.
   - Öll `toolId`, `cardId` og `targetChallengeId` vísa í raunverulega lykla í skránni.
   - Allar 7 sögusenur (`getFollowUpScene`) og bæði `coreProjectUnlocked: true/false` greinarnar keyra villulaust.
   - Öll 4 Canvas-teikniföllin keyra villulaust fyrir öll `mood` og `blink` gildi.
   - `skref_fyrir_skref_stakt.html` endurpakkað eftir samsetningu.
