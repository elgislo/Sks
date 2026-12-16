# Skref fyrir skref — Möppuyfirlit (`MAPPA.md`)

> **Byrjaðu hér fyrir nýtt spjall:** Sjá [VERKEFNI.md](VERKEFNI.md) fyrir 30 sek. verkefnisyfirlit, fræðireglur, To-Do lista og þráðadagbók.
> **Fyrir nýja spilaborðið (`nýttSpilaborð.html`):** Sjá [SPILABORD_TENGING.md](SPILABORD_TENGING.md).

Stutt yfirlit yfir allar skrár í leiknum svo bæði þú og hvaða gervigreindarspjall sem er viti strax hvar allt býr — án þess að lesa nema 1–2 skrár í einu.

## Hvernig á að opna og pakka
- **Spila í tölvu:** Tvísmelltu beint á `index.html` (notar venjuleg `<script src>`, enginn server þarf!).
- **Senda í síma / setja á GitHub Pages:** Keyrðu `pakka_prufu.ps1` → býr til eina staka HTML-skrá `skref_fyrir_skref_stakt.html` (öll CSS + JS inni í einni skrá — gott að endurnefna hana í `index.html` á GitHub ef þú vilt aldrei lenda í cache-misræmi).
  - *Ath:* Ef þú notar margar skrár á GitHub Pages þarf alltaf að hlaða upp bæði `css/` og `js/` ásamt `index.html` (sem er með `?v=3.1.2` cache-busting).

## Skráaskipulag

| Skrá | Hlutverk |
|---|---|
| `index.html` | HTML-grind allra skjáa (`scr-title`, `scr-referral`, `scr-dlg`, `scr-tbl`, `scr-rew`, `scr-ws`, `scr-copm`, `scr-end`) + `<script>` röð með `?v=` |
| `css/style.css` | Allt útlit utan spilaborðs (16-bita pixel-art, CRT, VN-viðtal, Minnisblað + Clipboard, Dagslok/Eflingartími PC 2-dálka hamur, kista, modals) |
| `css/table_v2.css` | Allt útlit núverandi spilaborðs (`#scr-tbl`), 5:7 spilakort á PC, Bjargráð, MOHOST-stikur, `COMBO!` og Level-Up overlay |
| `assets/jonas_sheet.png` | Aseprite spritesheet fyrir Jónas (tengt í `jonas.js`) |
| `js/data/glossary.js` | `?`-orðalistinn (`GLOSSARY`, `openHelp` — MOHOST, CMOP-E, COPM, Just-Right, Therapeutic Use of Self) |
| `js/data/tutorials.js` | Síðu-fyrir-síðu Leiðsögn (`TUTORIALS`) og 5-skrefa Spotlight á spilaborði (`SPOTLIGHT_STEPS`) |
| `js/data/generic_cards.js` | 24 MOHOST-spil (6 svið × 4), 15 MOHO Áhugalista-spil (5 flokkar × 3), grunnspil (`gen_breather`) og 5 hindrunarspil (`curse_*`) |
| `js/art/card_icons.js` | 32 pixlateikningar fyrir spil (`drawArt`) — sjá nákvæma töflu í `../spilakerfi_og_myndir.md` |
| `js/art/scenes.js` | 16-bita bakgrunnar og senur (`drawEntranceScene`, `drawCrtClientPortrait`, `drawVnScene`, `drawOfficeBanner`, `drawWorkshopStage`, `redrawActiveScenes`) |
| `js/clients/_template.js` | Tómt sniðmát með skýringum fyrir nýja skjólstæðinga (MOHOST, COPM, `toolUnlockTalks`, `advocacyOpts`, `dailyChallenges`) |
| `js/clients/jonas.js` | Allt einstakt fyrir Jónas (spritesheet + fallback teikning, tilvísun, viðtöl, COPM-pool, *Gamla útvarpið*, 7 dagsáskoranir, Bjargráð + 4-skrefa samtöl, Málsvörn, bakslag, krísa) |
| `js/clients/registry.js` | `CLIENTS`, `setActiveClient()`, `ACTIVE_CLIENT`, `CARDS`, `mohostBand()`, `fmtMohostGuess()`, `getStarterCardForMohost()`, `getStarterCardForInterest()`, `getMismatchReason()`, `drawClientPortrait()`, `clientName()` |
| `js/engine/audio_ui.js` | `SFX` (WebAudio hljóð), þemu (`setTheme`), Mobile/Tablet/PC rofi (`toggleMobileMode`), Zero-spoiler Mappa skúffa (`renderDiscoveryDrawer`) |
| `js/engine/state.js` | Leikjastaða `S`, `init()`, `DOM_META` (6 MOHOST), `ADAPT_META`, `CMOP_LENS_META`, `INTEREST_META`, `riaf()`, `mohoLevel()`, 1-þreps/dag þak (`getDailyMohostCap`, `applyMohostGain`), `syncDeckFromDiagnosis()`, `recordUseOfSelf()`, `getOccupationalBalanceInfo()`, blikk-timer |
| `js/engine/dev_tools.js` | Svindlgluggi og flýtihopp (`cheatStartDay1`, `cheatFinishDay`, `cheatJumpDay`, `cheatJumpScene`, `cheatBoostStats`) |
| `js/engine/dialogue.js` | Aðal-`render()`, 1. viðtal + `⚡ Svara öllu rétt`, klínískt matsblað (MOHOST `R/I` vs `A/F` + Áhugalisti + Minnisblað), kvöldsamtöl |
| `js/engine/fx.js` | Full-screen agna- og flugeldavél (`FX.launchRocket`, `FX.cardFanFireworks`, `FX.megaFireworks`, `FX.spawnXpOrbs`, `FX.comboBanner`, `FX.shatterElement`, `FX.shatterFall`), `showMohoLevelUpOverlay()`, `showRelapseCrashOverlay()` |
| `js/engine/table_v2.js` | **VIRKA SPILABORÐIÐ** (`startTable`, `renderTable`, `evaluateSelection`, `playComboV2`, `useToolV2`, `buildDaySummary`) + sameiginleg spilaföll (`getCardStats`, `getCardRole`, `ROLE_META`, `makeCardEl`, `getDailyChallenge`) |
| `js/engine/workshop_end.js` | Dagslok (`openReward`, `renderReward`, `openRewardChest`, 4-skrefa `answerToolUnlockStep`, `pickEngagementReward`, bakslag & 3. bakslags krísa), Eflingartími (`openWs`, `submitWsHubProposals`, `executeAdvocacy`, `executeCoachingReframe`, `executeCollaborate`), lokaskjár (`renderEnd`) |
| `js/engine/copm_core.js` | COPM 2-tillagna val (`openCopmScreen`, `submitCopmTwoPicks`) + lifandi tölubreyting, COPM endurmat (`applyCopmReassessmentNumbers`), `addGoalEvolutionXp()`, `showGoalEvolutionModal()`, `showCoreProjectModal()` |
| `js/engine/ehr_compendium.js` | 🖥️ Sjúkraskrá (`openEhrModal` — zero-spoiler MOHOST + COPM 1–10 + *Use of Self*) + 📚 Spilasafn (`openLibrary`) |
| `js/main.js` | Ræsir leikinn (`init()`) |
| `js/engine/table.js` | *(Gamalt v1 öryggisafrit — EKKI hlaðið í `index.html`)* |

## Samningur við spilaborðið (fyrir `nýttSpilaborð.html` → v3)
Sjá ítarlega greiningu og fulla tengitöflu í [SPILABORD_TENGING.md](SPILABORD_TENGING.md). Í stuttu máli:
- **Inn í spilaborðið:** `startTable()` byrjar daginn (les `S.deck`, `S.mohost`, `S.trust`, `S.day`, `S.traits`, `S.unlockedTools`, `S.advocacyDone`, `S.enablementNextDay`, `S.momentumNext`, `CARDS`, `ACTIVE_CLIENT`).
- **Út úr spilaborðinu:**
  - Sigur (`hp <= 0`) → `buildDaySummary()` → `openReward()` (eða Dagur 7 útskrift `S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; render();`).
  - Bakslag (`load >= 100`) → `showRelapseCrashOverlay()` → `handleRelapseTransition()`.
  - Lotur búnar án 0 HP → `S.lastOutcome = 'engagement' | 'safe_fail'` → `buildDaySummary()` → `S.phase = 'reward'; render();`.
- **Sameiginleg föll sem AÐRAR skrár treysta á:** `getCardStats`, `getCardRole`, `ROLE_META`, `makeCardEl`, `getDailyChallenge`, `DEFAULT_DAILY_CHALLENGES`, `buildDaySummary` — þau búa í dag í `table_v2.js` og þarf annaðhvort að varðveita í nýja borðinu eða kljúfa í sér `cards_core.js` áður en skipt er um spilaborð!

## Hvernig á að bæta við nýjum skjólstæðingi
1. Afritaðu `js/clients/_template.js` í `js/clients/<nafn>.js` og fylltu út.
2. Bættu `<script src="js/clients/<nafn>.js?v=3.1.2"></script>` inn í `index.html` rétt fyrir ofan `registry.js`.
3. Bættu `CLIENT_<NAFN>` í `CLIENTS` listann í `js/clients/registry.js`.
