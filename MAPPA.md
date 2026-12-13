# Skref fyrir skref — Möppuyfirlit (`MAPPA.md`)

> **Byrjaðu hér fyrir nýtt spjall:** Sjá [VERKEFNI.md](VERKEFNI.md) fyrir 30 sek. verkefnisyfirlit, To-Do lista og þráðadagbók.

Stutt yfirlit yfir allar skrár í leiknum svo bæði þú og hvaða gervigreindarspjall sem er viti strax hvar allt býr — án þess að lesa nema 1–2 skrár í einu.

## Hvernig á að opna og pakka
- **Spila í tölvu:** Tvísmelltu beint á `index.html` (notar venjuleg `<script src>`, enginn server þarf!).
- **Senda í síma / vinum:** Keyrðu `pakka_prufu.ps1` → býr til eina staka HTML-skrá `skref_fyrir_skref_stakt.html`.

## Skráaskipulag

| Skrá | Hlutverk |
|---|---|
| `index.html` | HTML-grindin (skjáir og gluggar) + `<script>` röðin |
| `css/style.css` | Allt útlit, litaþemu (`data-theme`) og mobile-mode |
| `js/data/glossary.js` | `?`-orðalistinn (`GLOSSARY`, `openHelp` — MOHO, COPM, OCEAN, RIASEC) |
| `js/data/tutorials.js` | Leiðsögnin (`TUTORIALS`, `SPOTLIGHT_STEPS`) |
| `js/data/generic_cards.js` | Öll almenn OCEAN/RIASEC spil (`GENERIC_CARDS` — sameiginleg fyrir alla) |
| `js/art/card_icons.js` | 24×24 pixlateikningar fyrir spil (`drawArt`) |
| `js/clients/_template.js` | Tómt sniðmát með skýringum fyrir nýjar persónur |
| `js/clients/jonas.js` | Allt einstakt fyrir Jónas (gögn, samtöl, COPM, pixlamyndir) |
| `js/clients/registry.js` | `CLIENTS`, `setActiveClient()`, `ACTIVE_CLIENT`, `CARDS`, `drawClientPortrait()`, `clientName()` |
| `js/engine/audio_ui.js` | `SFX`, þemu (`setTheme`), mobile-rofi (`toggleMobileMode`) |
| `js/engine/state.js` | Leikjastaða `S`, `init()`, `DOM_META`, `mohoLevel()`, MOHO/COPM hjálparföll, tilvísun |
| `js/engine/dev_tools.js` | Svindlgluggi og flýtihopp (`cheat*`) |
| `js/engine/dialogue.js` | Aðal-`render()`, Einkenniskort, 1. viðtal, OCEAN/RIASEC mat, seinna viðtal |
| `js/engine/table.js` | **SPILABORÐIÐ** (`getFlowInfo`, `previewCard`, `startTable`, `renderTable`, `playCard`, `endTurn`, `useCopingTool`) |
| `js/engine/workshop_end.js` | Sigur/bakslag (`renderReward`), 3. bakslags krísa, aðlögun/OSA (`renderWorkshop`), lokaskjár (`renderEnd`) |
| `js/engine/copm_core.js` | COPM listaval/endurmat/þróun (`openCopmScreen`) + Falið kjarnaverkefni (`unlockCoreProject`) |
| `js/engine/ehr_compendium.js` | 🖥️ Sjúkraskrá (`openEhrModal`) + 📚 Spilasafn (`openLibrary`) |
| `js/main.js` | Ræsir leikinn (`init()`) |

## Samningur við spilaborðið (`js/engine/table.js`)
Ef þú (eða annað spjall) vinnur í nýju spilaborði (t.d. `table_v2.js`):
- **Inn í spilaborðið:** Kallar á `startTable()` þegar dagur hefst (les `S.deck`, `S.mohost`, `S.trust`, `S.day`, `CARDS`, `DAY_THREATS`, `ACTIVE_CLIENT`).
- **Út úr spilaborðinu:** Þegar dagur klárast setur spilaborðið `S.lastOutcome` (`'zone_win' | 'win' | 'safe_fail' | 'relapse'`) og kallar á `openReward()` (við sigur/stöðnun) eða `handleRelapseTransition()` (við bakslag).
- **Til að prófa `table_v2.js`:** Skiptu bara um eina `<script src="js/engine/table.js">` línu í `index.html`!

## Hvernig á að bæta við nýjum skjólstæðingi
1. Afritaðu `js/clients/_template.js` í `js/clients/<nafn>.js` og fylltu út (þú eða gervigreind).
2. Bættu `<script src="js/clients/<nafn>.js"></script>` inn í `index.html` rétt fyrir ofan `registry.js`.
3. Bættu `CLIENT_<NAFN>` í `CLIENTS` listann í `js/clients/registry.js`.
