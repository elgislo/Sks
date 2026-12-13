# Skref fyrir skref — Verkefnisyfirlit & Þráðastjórnun

> **⚡ 30 sek. onboarding fyrir nýtt spjall:** Lestu þetta skjal fyrst. Snertu **aðeins** þær skrár sem tilheyra þínum þræði. Uppfærðu þína línu í **Þráðadagbókinni** neðst þegar þú klárar lotu (hámark 2–3 stuttar línur).

---

## 1. Hvað við erum að gera
**Skref fyrir skref** er íslenskur kennslu- og spilaleikur um iðjuþjálfun á fjársveltu endurhæfingarúrræði (*Færibandið*, 7 dagar per skjólstæðing).
- **Tvöfalt markmið:** Spilarar sem þekkja ekki iðjuþjálfun læra hana og hafa gaman af — **og** raunverulegir iðjuþjálfar skemmta sér án þess að pirrast á rangri framsetningu.
- **Kjarnaflæði:** `Tilvísun (læknabréf)` → `1. Viðtal (4-valkosta svör)` → `OCEAN & RIASEC mat (falinn deckbuilder)` → `COPM markmiðaval` → `Spilaborð (dagurinn)` → `Umbun / Bakslag` → `Seinna viðtal & Íhlutun (Aðlögun / OSA)` → `Útskrift eða Brottfall`.

## 2. Fagleg nákvæmni (Ófrávíkjanleg regla)
**Ef fræðin eru röng missir leikurinn tilgang sinn.** Öll hugtök þurfa að standast námsbókina (*Essential Concepts of Occupation for Occupational Therapy*, Christiansen & Haertl, 2024 — PDF í aðalmöppu).
- **Grunnrammi:** **MOHO** (4 grunnþættir: *Vilji, Vanamynstur, Framkvæmdageta, Umhverfi* → þrep: *Skert / Hindrað / Stöðugt / Eflandi*). *(MOHOST var tekið út til að forðast rangfærslu um 4 vs. 6 svið.)*
- **Markmið & sjálfsmat:** **COPM** (1–10 Framkvæmd & Ánægja; `+2,0` klínískur bati; skjólstæðingur velur úr tillögum iðjuþjálfa) og **OSA** (forgangsröðun/hindranir).
- **Skil milli iðju (skv. bók):** Almenn OCEAN/RIASEC spil = *Iðja sem leið*; COPM markmiðsspil = *Iðja sem lokamarkmið*; Gullspjald = falið *Kjarnaverkefni* (Brian Little, bls. 39).
- **Stuðningsverkfæri iðjuþjálfans í leiknum:** **OCEAN** (5 þættir) og **RIASEC** (2 óháð svið) — kynnt skýrt sem verkfæri þessa iðjuþjálfa ofan á MOHO.
- **Just-Right Challenge / Flow:** 50–99% álagssvæði á spilaborði = 2× MOHO bati (of rólegt = hægari bati, 100% = bakslag).

## 3. Hvar við erum núna

| Kerfi | Staða | Athugasemd |
|---|---|---|
| Möppuskipulag & pökkun | ✅ Komið | 17 litlar JS-skrár + `style.css` + `table_v2.css` + `pakka_prufu.ps1` |
| Hreint MOHO (4 þættir) | ✅ Komið | Breytt úr MOHOST → MOHO (`Skert/Hindrað/Stöðugt/Eflandi`) + MOHO Level-Up sprenging |
| 1. skjólstæðingur (Jónas) | 🟡 Grunnur kominn | 7 dagar, viðtöl, Gylfi, útvarp, bakslag, krísusamtal, 7 dagsáskoranir & byrjunarbjargráð (*Stillanlegt vinnuborð*) — þarf handrits- & bjargráðavinnu |
| COPM (1–10) & Sjúkraskrá | 🟡 Grunnur kominn | Listaval D1/D3/D5, þróun Stigs I→III, retro tölvuskjár — vantar **CMOP-E** tengingu |
| Spilaborð & spil | 🟡 v2 komið inn | `table_v2.js` + `fx.js` (Heildaráskorun + Lifebar, 1–3 spila blöndur, FX, RPG-talbox, mobile mode) tengt við 51-spila bankann — þarf að workshoppa bjargráð, verðlaunakassa í samtölum & balance |
| Útlit & Forsíða | 🔴 Þarf endurhönnun | Vantar persónuleika — mobile-skel komin í `utlit_prufa_mobile.html` |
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
| `js/art/card_icons.js` | 24×24 pixlamyndir á spilum | Spila- / Útlitsþráður |
| `js/clients/jonas.js`, `_template.js`, `registry.js` | Persónur (1 skrá per persónu — allt einangrað!) | Handrits- & Persónuþráður |
| `js/engine/dialogue.js` | Viðtöl, 4-valkosta svör, OCEAN/RIASEC mat | Handrits- / Aðalspjall |
| `js/engine/copm_core.js` | COPM markmiðaval, 1–10 þróun, Kjarnaverkefni | Fræða- / CMOP-E þráður |
| `js/data/glossary.js`, `tutorials.js` | `?`-orðalisti og síðu-fyrir-síðu Leiðsögn | Fræða- / CMOP-E þráður |
| `js/engine/state.js`, `workshop_end.js`, `ehr_compendium.js`, `audio_ui.js`, `dev_tools.js` | Staða `S`, MOHO/COPM föll, bakslag/OSA, Sjúkraskrá, svindl | Aðalspjall |

> **⚠️ Árekstraregla:** Aldrei láta tvo þræði breyta sömu skrá á sama tíma.

---

## 5. To-Do listi (Forgangsröðun)

- [x] **Spilaborð v2 grunnur (Komið):** Færði Dagskeðjuna (`table_v2.js` + `fx.js` + `table_v2.css`) yfir í aðalleikinn með raunverulegum spilabanka, 1–3 spila blöndum, Heildaráskorun/Lifebar, MOHO Level-Up og mobile mode.
- [ ] **Spilaborð — Bjargráð, Verðlaunakassi & Balance (Forgangur 1):** Workshoppa persónubundin bjargráð, tengja verðlaunakassa-tilfinninguna inn í samtals-/umbunarflæðið, auka fjölbreytni og fínstilla 7-daga balance.
- [ ] **Útlit leiksins (Forgangur 1):** Gefa leiknum sterkan persónuleika í `utlit_prufa_mobile.html` (mobile-first) → færa svo yfir í `css/style.css` og skala upp á PC.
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

### 🧵 Þráður 3 — Útlit & Forsíða (Mobile-first UI/UX & Persónuleiki)
- *Áætlaðar skrár:* `utlit_prufa_mobile.html` (seinna samþætt í `css/style.css` & `index.html`)
- **[Óbyrjað / skráðu uppfærslu hér]**

### 🧵 Þráður 4 — Fræði & CMOP-E
- *Áætlaðar skrár:* `js/data/glossary.js`, `js/data/tutorials.js`, `js/engine/copm_core.js` (+ námsbókar-PDF)
- **[Óbyrjað / skráðu uppfærslu hér]**

### 🧵 Þráður 5 — Handrit & Nýjar persónur
- *Áætlaðar skrár:* `js/clients/jonas.js`, `js/clients/<nyr>.js`, `js/clients/registry.js`, `js/engine/dialogue.js`
- **[Óbyrjað / skráðu uppfærslu hér]**
