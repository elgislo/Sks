# Skref fyrir skref — Verkefnisyfirlit & Þráðastjórnun

> **⚡ 30 sek. onboarding fyrir nýtt spjall:** Lestu þetta skjal fyrst. Snertu **aðeins** þær skrár sem tilheyra þínum þræði. Uppfærðu þína línu í **Þráðadagbókinni** neðst þegar þú klárar lotu (hámark 2–3 stuttar línur).

---

## 1. Hvað við erum að gera
**Skref fyrir skref** er íslenskur kennslu- og spilaleikur um iðjuþjálfun á fjársveltu endurhæfingarúrræði (*Færibandið*, 7 dagar per skjólstæðing).
- **Tvöfalt markmið:** Spilarar sem þekkja ekki iðjuþjálfun læra hana og hafa gaman af — **og** raunverulegir iðjuþjálfar skemmta sér án þess að pirrast á rangri framsetningu.
- **Kjarnaflæði:** `Tilvísun (læknabréf)` → `1. Viðtal (4-valkosta svör)` → `OCEAN & RIASEC mat (falinn deckbuilder)` → `COPM markmiðaval` → `Spilaborð (dagurinn)` → `Umbun / Bakslag` → `Seinna viðtal & Íhlutun (Aðlögun / OSA)` → `Útskrift eða Brottfall`.

## 2. Fagleg nákvæmni (Ófrávíkjanleg regla)
**Ef fræðin eru röng missir leikurinn tilgang sinn.** Öll hugtök þurfa að standast námsbókina (*Essential Concepts of Occupation for Occupational Therapy*, Christiansen & Haertl, 2023/2024 — PDF í aðalmöppu).
- **Kjarna-hönnunarregla:** Punkturinn er að vera **iðjuþjálfi** — spilaborðið er til að gera leikinn skemmtilegan, en það má **aldrei fórna iðjuþjálfuninni fyrir spilið**. Ef eitthvað er of þungt fyrir spilaborðið, færum við það í annan hluta klíníska ferlisins.
- **Aðallíkönin tvö saman (100% skv. bók, bls. 108–114):**
  1. **MOHO** (*Model of Human Occupation*, Kielhofner / Taylor, bls. 111–114): 4 grunnþættir (*Vilji, Vanamynstur, Framkvæmdageta, Umhverfi* → þrep í leik: *Skert / Hindrað / Stöðugt / Eflandi*). Kielhofner leggur sérstaka áherslu á að MOHO-tæki séu notuð **saman við tæki utan MOHO** eftir þörfum skjólstæðings (bls. 113). *(MOHOST — 6 svið / FAIR — var tekið út af borðinu til að forðast rangfærslu um 4 vs. 6 svið.)*
  2. **CMOP & CMOP-E** (*Canadian Model of Occupational Performance [and Engagement]*, Townsend & Polatajko, bls. 108–109): Manneskja (með **Andlega vídd / Spirituality** í miðjunni), Umhverfi (*efnislegt, félagslegt, stofnana-, menningarlegt*), Iðja (*Sjálfsumönnun, Framleiðni, Tómstundir*) + **Upplifunarþáttur iðju**, **Efling (*Enablement* & *Enablement Skills*, McColl et al., 2015)**, **Þátttaka (*Engagement*)** og **Meðferðarleg notkun á sjálfinu (*Therapeutic Use of Self*)**.
- **COPM er kjarnamatstæki CMOP / CMOP-E (bls. 108 & 123–124):** **COPM** (*Canadian Occupational Performance Measure*, Law et al., 1990/2014) tilheyrir **beint CMOP / CMOP-E** (ekki óskylt kerfi!). 1–10 kvarðinn mælir **Mikilvægi (1–10)** (forgangsröðun), **Framkvæmd (1–10)** og **Ánægju (1–10)** í 5 skrefum (*vandamálagreining → upphafsmat → íhlutun → endurmat → útreikningur breytinga*).
- **⚠️ VARÚÐ — 4 algengar fræðivillur sem MÁ EKKI gera aftur:**
  1. **EKKI nota PEO-líkanið** (bls. 107) — PEO og CMOP / CMOP-E eru aðskilin líkön; við notum eingöngu **MOHO + CMOP / CMOP-E (með COPM)**.
  2. **EKKI aðskilja COPM (1–10 kvarðann) frá CMOP-E** — COPM er kjarnamatstæki CMOP-E (bls. 108 & 123–124).
  3. **EKKI setja *Þátttöku (Engagement)* sem lægra þrep undir *Framkvæmd (Performance)*** — í CMOP-E nær *Þátttaka* **lengra en** árangursrík *Framkvæmd* (*„beyond successful performance… to include engagement, or the active involvement of the person“*, bls. 108).
  4. **OSA (MOHO-tæki, bls. 125) er EKKI „brenna hindrunarspil“:** Í námsbókinni er OSA 4-punkta sjálfsmat skjólstæðings á *færni* og *mikilvægi* til markmiðasetningar. Núverandi Verkstæði í `workshop_end.js` notar „OSA“ rangt til að brenna spil — það á að endurhanna sem **CMOP-E Eflingartíma** (og ekki fjarlægja virkan kóða fyrr en ný hönnun er tilbúin).
- **Skil milli iðju (skv. bók):** Almenn OCEAN/RIASEC spil = *Iðja sem leið*; COPM markmiðsspil = *Iðja sem lokamarkmið*; Gullspjald = falið *Kjarnaverkefni* (Brian Little, bls. 39).
- **Stuðningsverkfæri iðjuþjálfans í leiknum:** **OCEAN** (5 þættir) og **RIASEC** (2 óháð svið) — kynnt skýrt sem verkfæri þessa iðjuþjálfa ofan á MOHO.
- **Just-Right Challenge / Flow:** 50–99% álagssvæði á spilaborði = 2× MOHO bati (of rólegt = hægari bati, 100% = bakslag).

## 3. Hvar við erum núna

| Kerfi | Staða | Athugasemd |
|---|---|---|
| Möppuskipulag & pökkun | ✅ Komið | 18 litlar JS-skrár (þ.m.t. `js/art/scenes.js`) + `style.css` + `table_v2.css` + `pakka_prufu.ps1` |
| Hreint MOHO (4 þættir) | ✅ Komið | Breytt úr MOHOST → MOHO (`Skert/Hindrað/Stöðugt/Eflandi`) + MOHO Level-Up sprenging |
| 1. skjólstæðingur (Jónas) | 🟡 Grunnur kominn | 7 dagar, viðtöl, Gylfi, útvarp, bakslag, krísusamtal, 7 dagsáskoranir & byrjunarbjargráð (*Stillanlegt vinnuborð*) — þarf handrits- & bjargráðavinnu |
| COPM (1–10) & Sjúkraskrá | 🟡 Grunnur kominn | Listaval D1/D3/D5, þróun Stigs I→III, retro tölvuskjár — vantar **CMOP-E** tengingu |
| Spilaborð & spil | 🟡 v2.6 komið inn | `table_v2.js` + `fx.js` (Lifebar, 1–3 spila blöndur þ.m.t. *Rólegur undirb.*, flugeldarakettur frá spilum → Lifebar, `COMBO!` + stjörnu-flugeldar, skref-fyrir-skref taktur, hreint 4-svæða mobile borð með `🧰` takka & MOHO-skúffu) — þarf að workshoppa bjargráð, verðlaunakassa í samtölum & balance |
| Útlit & Forsíða | 🟢 16-bita pixel-art komið | Nýtt CRT/Papers-Please pixel-art útlit í `style.css`, `table_v2.css` & `js/art/scenes.js` (Mobile / Tablet / PC 16:9); lagað mobile-viðtal (talbox yfir Jónasi) & 4-svæða mobile-spilaborð |
| Fleiri persónur | ⚪ Óbyrjað | `_template.js` tilbúið; vantar 4+ nýja skjólstæðinga og val í innhólfi |
| Ensk þýðing | ⏸️ Á bið | Bíður þar til grunnleikur, spilaborð og handrit eru frosin |

## 4. Hvernig þetta var byggt & Arkitektúr
- **Tækni:** Hreint HTML / CSS / vanilla JS — **enginn server, ekkert npm/build**. Notar venjuleg `<script src="...">` tög svo hægt er að tvísmella beint á `index.html` yfir `file://`.
- **Deiling í síma:** Keyra `pakka_prufu.ps1` → býr til staka skrá `skref_fyrir_skref_stakt.html`.
- **Ný persóna:** Afrita `js/clients/_template.js` → fylla út → 1 lína í `index.html` og `js/clients/registry.js`.

| Skrá / Mappa | Hlutverk | Hver á að breyta? |
|---|---|---|
| `index.html` | HTML-grind + `<script>` röð | Aðalspjall (samþætting) |
| `css/style.css`, `css/table_v2.css` | Allt útlit, þemu, PC & mobile (`table_v2.css` fyrir nýja spilaborðið) | Útlitsþráður / Spilaþráður |
| `utlit_prufa_mobile.html` | Létt mobile-skel án leikjavélar (útlits-sandbox) | Útlitsþráður |
| `js/engine/table_v2.js`, `js/engine/fx.js` | **Nýja spilaborðið (Dagskeðjan)** + FX/Level-Up/talbox (samningur: `startTable()` inn → `openReward()` / `handleRelapseTransition()` út; gamla `table.js` enn til staðar sem öryggisnet) | Spilaþráður |
| `js/data/generic_cards.js` | Öll almenn OCEAN/RIASEC spil & hindranir (stand-alone!) | Spilaþráður |
| `js/art/card_icons.js`, `js/art/scenes.js` | 24×24 pixlamyndir á spilum + full-screen 16-bita pixlasenur (inngangur, CRT, viðtal, verkstæði, skrifstofa) | Spila- / Útlitsþráður |
| `js/clients/jonas.js`, `_template.js`, `registry.js` | Persónur (1 skrá per persónu — allt einangrað!) | Handrits- & Persónuþráður |
| `js/engine/dialogue.js` | Viðtöl, 4-valkosta svör, OCEAN/RIASEC mat | Handrits- / Aðalspjall |
| `js/engine/copm_core.js` | COPM markmiðaval, 1–10 þróun, Kjarnaverkefni | Fræða- / CMOP-E þráður |
| `js/data/glossary.js`, `tutorials.js` | `?`-orðalisti og síðu-fyrir-síðu Leiðsögn | Fræða- / CMOP-E þráður |
| `js/engine/state.js`, `workshop_end.js`, `ehr_compendium.js`, `audio_ui.js`, `dev_tools.js` | Staða `S`, MOHO/COPM föll, bakslag/OSA, Sjúkraskrá, svindl | Aðalspjall |

> **⚠️ Árekstraregla:** Aldrei láta tvo þræði breyta sömu skrá á sama tíma.

---

## 5. To-Do listi (Forgangsröðun)

- [x] **Spilaborð v2 grunnur (Komið):** Færði Dagskeðjuna (`table_v2.js` + `fx.js` + `table_v2.css`) yfir í aðalleikinn með raunverulegum spilabanka, 1–3 spila blöndum, Heildaráskorun/Lifebar, MOHO Level-Up og mobile mode.
- [x] **16-bita Pixel-Art Útlit & Mobile-hreinsun (Komið):** Nýtt Papers-Please / CRT pixel-art útlit (`scenes.js`, `style.css`, `table_v2.css`), lagfært mobile-viðtal (talbox yfir Jónasi), 4-svæða mobile-spilaborð með samanfellanlegri MOHO-skúffu og `COMBO!` flugeldaborða.
- [ ] **Spilaborð — Bjargráð, Verðlaunakassi & Balance (Forgangur 1):** Workshoppa persónubundin bjargráð, tengja verðlaunakassa-tilfinninguna inn í samtals-/umbunarflæðið, bæta við auka-effektum (m.a. tillögu notanda) og fínstilla 7-daga balance.
- [ ] **CMOP-E (Faglegt stórverkefni):** Rýna bókarhluta um CMOP-E (*Person / Environment / Occupation + Spirituality / Engagement*), hvernig það tengist COPM og MOHO án þess að ofhlaða spilarann, og uppfæra leik/skýringar.
- [ ] **Forsíða:** Hanna karakterríka forsíðu þegar grunnútlitið er klárt (t.d. útsýnisgluggi/stofa Færibandsins).
- [ ] **Handrit & samtöl:** Lagfæra málfar, dýpka samtöl milli daga, bæta 4-valkosta svörin svo þau séu náttúruleg og ekki of fyrirsjáanleg.
- [ ] **Nýjar persónur (markmið ~5 skjólstæðingar):** Skrifa 3–4 nýjar ólíkar persónur (t.d. kulnun, kvíði, heilaáverki, aldraður) með `_template.js` + leyfa val milli skjólstæðinga í tilvísunarinnhólfi.
- [ ] **Samþætting & gæðaprófun:** Tengja nýtt spilaborð + nýtt útlit saman, prófa bæði síma og tölvu, og halda `skref_fyrir_skref_stakt.html` uppfærðu.

---

## 6. Þráðadagbók (Stuttar stöðuuppfærslur — 1 dálkur per spjall)

> **Snið á færslu:** `[Dagsetning] Breytt: <skrár> • Gert: <1 setning> • Næst / Blokkað: <1 setning>`

### 🧵 Þráður 1 — Aðalspjall (Arkitektúr & Samþætting)
- **[2026-12-13]** Breytt: öll mappan `skref_fyrir_skref/` • Gert: Braut 5.300 lína einblöðung upp í 15 einingar, einangraði `jonas.js` + `_template.js`, breytti MOHOST → hreint MOHO (4 þættir: Skert/Hindrað/Stöðugt/Eflandi), smíðaði `utlit_prufa_mobile.html` og `pakka_prufu.ps1`. • Næst: Bíður eftir nýju spilaborði og nýju mobile-útliti til að samþætta og skala upp á PC.

### 🧵 Þráður 2 — Spilaborð & Spil (Mekaník, Balance, Fjölbreytni)
- *Áætlaðar skrár:* `js/engine/table_v2.js`, `js/engine/fx.js`, `css/table_v2.css`, `js/data/generic_cards.js`, `js/art/card_icons.js`
- **[2026-12-13]** Breytt: `js/engine/table_v2.js`, `js/engine/fx.js`, `css/table_v2.css`, `index.html`, `js/clients/jonas.js`, `js/engine/state.js`, `js/engine/dialogue.js`, `js/engine/audio_ui.js`, `js/data/tutorials.js` • Gert: Færði Dagskeðju-borðið (Lifebar, 1–3 spila blöndur, MOHO Level-Up, FX, RPG-talbox) yfir í aðalleikinn tengt við 51-spila bankann, bætti við 1 byrjunarbjargráði (*Stillanlegt vinnuborð*) og 7 dagsáskorunum fyrir Jónas, lagaði bakgrunn og skýra mobile-valmerkingu (`✓1–3` + spilalýsing), og pakkaði `skref_fyrir_skref_stakt.html`. • Næst: Workshoppa bjargráðin, samþætta verðlaunakassa í samtals-/umbunarflæðið og jafnvægisstilla 7 daga spilun.
- **[2026-12-13 v2.6]** Breytt: `js/engine/fx.js`, `js/engine/table_v2.js`, `css/table_v2.css`, `css/style.css`, `index.html`, `skref_fyrir_skref_stakt.html` • Gert: Bætti við flugeldarakettum (`FX.launchRocket`) frá hverju spili inn í Lifebarinn, *Rólegur undirb.* (`Undirb.+Ró ×1.2`), stórum `COMBO!` stjörnu-flugeldum og skýrum skref-fyrir-skref takti; hreinsaði mobile-spilaborð í 4 svæði (sameinað Áskorun+Álag, MOHO-skúffa, `🧰` Bjargráð-hnappur) og lagaði mobile-viðtal (talbox yfir Jónasi), án þess að snerta PC/Tablet. • Næst: Workshoppa bjargráðin, samþætta verðlaunakassa í samtals-/umbunarflæðið, stilla 7-daga balance og (ef óskað) tengja `skref_fyrir_skref/` við GitHub.

### 🧵 Þráður 3 — Útlit & Forsíða (Mobile-first UI/UX & Persónuleiki)
- *Áætlaðar skrár:* `css/style.css`, `css/table_v2.css`, `js/art/scenes.js`, `index.html`
- **[2026-12-13]** Breytt: `index.html`, `css/style.css`, `css/table_v2.css`, `js/art/scenes.js`, `js/clients/jonas.js`, `js/engine/fx.js`, `js/engine/table_v2.js`, `js/engine/audio_ui.js` • Gert: Smíðaði 16-bita pixel-art / Papers-Please heildarútlit (inngangur, CRT-tilvísun, VN-viðtal, lifandi verkstæðissena, 5:7 spilamotta á PC og Mobile/Tablet/PC hamir). • Næst: Fínpússun á útliti & fleiri áhrif/animeringar eftir prófun í síma.

### 🧵 Þráður 4 — Fræði & CMOP-E
- *Áætlaðar skrár:* `CMOP_E_HUGMYNDIR.md`, `js/data/glossary.js`, `js/data/tutorials.js`, `js/engine/copm_core.js` (+ námsbókar-PDF)
- **[2026-12-13 v3.0]** Breytt: `generic_cards.js`, `jonas.js`, `_template.js`, `registry.js`, `state.js`, `dialogue.js`, `copm_core.js`, `table_v2.js`, `table_v2.css`, `workshop_end.js`, `style.css`, `ehr_compendium.js`, `glossary.js`, `tutorials.js`, `dev_tools.js`, `audio_ui.js`, `fx.js`, `index.html`, `skref_fyrir_skref_stakt.html` • Gert: Tók út OCEAN/RIASEC, innleiddi 6-sviða MOHOST (FAIR, 1-þreps/dag þak) + 5-flokka MOHO Áhugalista, 2-skrefa COPM (hlustunarpróf, Mikilvægi 1–10, samningaviðræður þ.m.t. þvingun → *Mótþrói*, Iðjujafnvægi, sýnileg þróunarstika), CMOP-E linsu á Dagsáskorun/Bjargráð, dagsloka-uppgjör (Framkvæmd vs. Þátttaka), nýjan Eflingartíma (með morgundags-viðvörun & Aðlaga/Málsvörn/Fræða/Samstarf), `Efi` við viðtalsklúður og Therapeutic Use of Self. • Næst: Spilunarprófun notanda og fínstilling á jafnvægi/verðlaunum!
- **[2026-12-13 v3.1]** Breytt: `jonas.js`, `_template.js`, `copm_core.js`, `workshop_end.js`, `table_v2.js`, `dialogue.js`, `scenes.js`, `state.js`, `table_v2.css`, `style.css`, `tutorials.js`, `glossary.js`, `skref_fyrir_skref_stakt.html` • Gert: Kjarnaverkefnið (*Gamla útvarpið*) hækkað í `+40%` byrjunarálag sem þróast í trompspil (`★52, +8%, +1 spil, +0.3×`) og COPM-markmið með svipaðan en mildari boga; sjálfkrafa þróunar-fögnunargluggi (`showGoalEvolutionModal`) opnast fyrst í Dagslokum án enskuslettna (allar 6 MOHOST stikur sýnilegar); kista skjólstæðings gefur 3 spil út frá því sem hann skortir og ræsir svo 4-skrefa Bjargráða-samtal um morgundaginn (`wrong` / `closed` / `open` ×4 → opnar 1×/dag bjargráð); Eflingartími fékk upprunalegu Færibands-línuna og 2-tillagna val skjólstæðings; PC-útlit í Dagslokum/Eflingartíma sýnir skjólstæðing standandi vinstra megin og Bjargráða-spjald lagað á PC. • Næst: Spilunarprófun notanda á v3.1!

### 🧵 Þráður 5 — Handrit & Nýjar persónur
- *Áætlaðar skrár:* `js/clients/jonas.js`, `js/clients/<nyr>.js`, `js/clients/registry.js`, `js/engine/dialogue.js`
- **[Óbyrjað / skráðu uppfærslu hér]**
