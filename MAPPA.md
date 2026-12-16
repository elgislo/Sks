# Skref fyrir skref — Möppuyfirlit (`MAPPA.md`)

> **Byrjaðu hér fyrir nýtt spjall:** Sjá [VERKEFNI.md](VERKEFNI.md) fyrir 30 sek. verkefnisyfirlit, fræðireglur, To-Do lista og þráðadagbók.
> **Fyrir Spilaborð v3 (`table_v3.js`) & kerfisreglur:** Sjá [SPILABORD_TENGING.md](SPILABORD_TENGING.md).

Stutt yfirlit yfir allar skrár í leiknum svo bæði þú og hvaða gervigreindarspjall sem er viti strax hvar allt býr — án þess að lesa nema 1–2 skrár í einu.

## Hvernig á að opna og pakka
- **Spila í tölvu:** Tvísmelltu beint á `index.html` (notar venjuleg `<script src>`, enginn server þarf!).
- **Senda í síma / setja á GitHub Pages:** Keyrðu `pakka_prufu.ps1` → býr til eina staka HTML-skrá `skref_fyrir_skref_stakt.html` (öll CSS + JS + `assets/cardtest.png` & `assets/jonas_sheet.png` innbyggð sem base64 — gott að endurnefna hana í `index.html` á GitHub ef þú vilt aldrei lenda í cache-misræmi).
  - *Ath:* Ef þú notar margar skrár á GitHub Pages þarf alltaf að hlaða upp `css/`, `js/`, `assets/` ásamt `index.html` (sem er með `?v=3.2.4` cache-busting).

## Skráaskipulag

| Skrá | Hlutverk |
|---|---|
| `index.html` | HTML-grind allra skjáa (`scr-title`, `scr-referral`, `scr-dlg`, `scr-tbl`, `scr-rew`, `scr-ws`, `scr-copm`, `scr-end`) + `<script>` röð með `?v=` |
| `css/style.css` | Allt útlit utan spilaborðs (16-bita pixel-art, CRT, VN-viðtal, Minnisblað + Clipboard, Dagslok/Eflingartími PC 2-dálka hamur, kista, modals, 100dvh PC-skölun & full-screen mobile) |
| `css/table_v3.css` | **VIRKA SPILABORÐSÚTLITIÐ** (`#scr-tbl` v3 — mobile-first + fljótandi PC 2-dálka borð, `cardtest.png` 5:7 kort, MOHOST-sexhyrningur, lóðréttur Just-Right mælir, 30% pixel-art corruption lifebar, ýkt combo-sprenging) |
| `assets/jonas_sheet.png` | Aseprite spritesheet fyrir Jónas (14 rammar × `128×128`, teiknað í hreinu `1:1`/`2:1` heiltöluhlutfalli í viðtali & verkstæði) |
| `assets/cardtest.png` | Aseprite spilagrunnur (`250×350`, `5:7`) notaður sem bráðabirgðamynd á öllum spilakortum í Spilaborði v3 |
| `js/data/glossary.js` | `?`-orðalistinn (`GLOSSARY`, `openHelp` — MOHOST, CMOP-E, COPM, Just-Right m/ heimildum [Ayres, Csikszentmihalyi, Christiansen & Haertl], Þátttaka, Stigbreyting/Blöndur, Bjargráð, Therapeutic Use of Self) |
| `js/data/tutorials.js` | Síðu-fyrir-síðu Leiðsögn (`TUTORIALS`) og 5-skrefa Spotlight á spilaborði (`SPOTLIGHT_STEPS` — skrifuð í röddu iðjuþjálfa, sérstakir textar fyrir PC og síma) |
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
| `js/engine/cards_core.js` | **Sameiginlegur spilakjarni** (`ROLE_META`, `DAY_PARTS_V2`, `DEFAULT_DAILY_CHALLENGES`, `getCardStats`, `getCardRole`, `makeCardEl`, `getDailyChallenge`, `getMohoBarInfo`, `buildDaySummary`, `ensureStarterToolsUnlocked`) |
| `js/engine/table_v3.js` | **VIRKA SPILABORÐIÐ v3** (`startTable`, `renderTable`, `getTableClientMood`, `playComboV3`, `useToolV3`, Fisher-Yates stokkun, MOHOST-sexhyrningur, 30% pixel-art corruption lifebar, 3 raufar m/ drag/FLIP, mobile `◀ ▶` spilagluggi, PC 1-smellur & hover-stækkun, ýkt combo-sprenging) |
| `js/engine/workshop_end.js` | Dagslok (`openReward`, `renderReward`, `openRewardChest`, 4-skrefa `answerToolUnlockStep`, `pickEngagementReward`, bakslag & 3. bakslags krísa), Eflingartími (`openWs`, `submitWsHubProposals`, `executeAdvocacy`, `executeCoachingReframe`, `executeCollaborate`), lokaskjár (`renderEnd`) |
| `js/engine/copm_core.js` | COPM 2-tillagna val (`openCopmScreen`, `submitCopmTwoPicks`) + lifandi tölubreyting, COPM endurmat (`applyCopmReassessmentNumbers`), `addGoalEvolutionXp()`, `showGoalEvolutionModal()`, `showCoreProjectModal()` |
| `js/engine/ehr_compendium.js` | 🖥️ Sjúkraskrá (`openEhrModal` — zero-spoiler MOHOST + COPM 1–10 + *Use of Self*) + 📚 Spilasafn (`openLibrary`) |
| `js/main.js` | Ræsir leikinn (`init()`) |
| `js/engine/table_v2.js`, `css/table_v2.css`, `js/engine/table.js` | *(Eldri v1/v2 öryggisafrit — EKKI hlaðin í `index.html`)* |

## Samningur við spilaborðið (`table_v3.js` + `cards_core.js`)
Sjá ítarlega lýsingu í [SPILABORD_TENGING.md](SPILABORD_TENGING.md). Í stuttu máli:
- **Inn í spilaborðið:** `startTable()` byrjar daginn (les `S.deck`, `S.mohost`, `S.trust`, `S.day`, `S.traits`, `S.unlockedTools`, `S.advocacyDone`, `S.enablementNextDay`, `S.momentumNext`, `CARDS`, `ACTIVE_CLIENT`).
- **Út úr spilaborðinu:**
  - Sigur (`hp <= 0`) → `buildDaySummary()` → `openReward()` (eða Dagur 7 útskrift `S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; render();`).
  - Bakslag (`load >= 100`) → `showRelapseCrashOverlay()` → `handleRelapseTransition()`.
  - Lotur búnar án 0 HP → `S.lastOutcome = 'engagement' | 'safe_fail'` → `buildDaySummary()` → `S.phase = 'reward'; render();`.
- **Sameiginleg föll sem AÐRAR skrár treysta á** búa nú í `js/engine/cards_core.js`.

## Hvernig á að bæta við nýjum skjólstæðingi
1. Afritaðu `js/clients/_template.js` í `js/clients/<nafn>.js` og fylltu út.
2. Bættu `<script src="js/clients/<nafn>.js?v=3.2.4"></script>` inn í `index.html` rétt fyrir ofan `registry.js`.
3. Bættu `CLIENT_<NAFN>` í `CLIENTS` listann í `js/clients/registry.js`.
