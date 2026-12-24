// 7. CHEAT / DEV JUMP TOOLS (UPPFÆRT FYRIR MOHOST 6 SVIÐ + MOHO ÁHUGALISTA + CMOP-E!)
function renderCheatClientSwitcher() {
  const bar = document.getElementById('ch-client-bar');
  if (!bar || typeof CLIENTS === 'undefined') return;
  if (bar.style) bar.style.gridTemplateColumns = `repeat(${CLIENTS.length === 4 ? 2 : Math.min(3, CLIENTS.length)}, 1fr)`;
  bar.innerHTML = CLIENTS.map(c => {
    const isAct = ACTIVE_CLIENT && ACTIVE_CLIENT.id === c.id;
    const cls = isAct ? 'choice-btn gold' : 'choice-btn';
    const mark = isAct ? '✓ ' : '';
    return `<button onclick="cheatSwitchClient('${c.id}')" class="${cls}" style="padding:8px 6px; font-size:12px; text-align:center;">${mark}👤 ${c.name} (${c.age})</button>`;
  }).join('');

  // Uppfæra senulýsingar í svindlglugga út frá virkum skjólstæðingi
  const cid = ACTIVE_CLIENT ? ACTIVE_CLIENT.id : 'jonas';
  const lblMap = cid === 'arnar' ? {
    'ch-s1w': '💬 D1: Hraði/Ofpepp (Vel)', 'ch-s1r': '💬 D1: Hraði/Ofpepp (Illa)',
    'ch-s2w': '📞 D2: Bergur hringir (Vel)', 'ch-s2r': '📞 D2: Bergur hringir (Illa)',
    'ch-s3w': '📐 D3: Dagbók & bremsa (Vel)', 'ch-s3r': '📐 D3: Dagbók & bremsa (Illa)',
    'ch-s4w': '🩰 D4: Ballettinn (Vel)', 'ch-s4r': '🩰 D4: Ballettinn (Illa)',
    'ch-s5w': '📞 D5: Svara Bergi (Vel)', 'ch-s5r': '📞 D5: Svara Bergi (Illa)',
    'ch-s6w': '📞 D6: Bergur #3 (Vel)', 'ch-s6r': '📞 D6: Bergur #3 (Illa)',
    'ch-core': '🩰 Opna Ballettinn'
  } : cid === 'sigrun' ? {
    'ch-s1w': '💬 D1: Sektarkennd (Vel)', 'ch-s1r': '💬 D1: Sektarkennd (Illa)',
    'ch-s2w': '📞 D2: Gróa hringir (Vel)', 'ch-s2r': '📞 D2: Gróa hringir (Illa)',
    'ch-s3w': '☕ D3: Lokuð hurð (Vel)', 'ch-s3r': '☕ D3: Lokuð hurð (Illa)',
    'ch-s4w': '📖 D4: Glæpasagan (Vel)', 'ch-s4r': '📖 D4: Glæpasagan (Illa)',
    'ch-s5w': '📞 D5: Svara Gróu (Vel)', 'ch-s5r': '📞 D5: Svara Gróu (Illa)',
    'ch-s6w': '🧭 D6: Fyrir lokadag (Vel)', 'ch-s6r': '🧭 D6: Fyrir lokadag (Illa)',
    'ch-core': '📖 Opna Glæpasöguna'
  } : cid === 'gunnar' ? {
    'ch-s1w': '💬 D1: Geirþrúður (Vel)', 'ch-s1r': '💬 D1: Geirþrúður (Illa)',
    'ch-s2w': '📞 D2: Steinn hringir (Vel)', 'ch-s2r': '📞 D2: Steinn hringir (Illa)',
    'ch-s3w': '🍳 D3: Eldhúsið (Vel)', 'ch-s3r': '🍳 D3: Eldhúsið (Illa)',
    'ch-s4w': '⚓ D4: Línuskútan (Vel)', 'ch-s4r': '⚓ D4: Línuskútan (Illa)',
    'ch-s5w': '📞 D5: Svara Steini (Vel)', 'ch-s5r': '📞 D5: Svara Steini (Illa)',
    'ch-s6w': '🧭 D6: Fyrir lokadag (Vel)', 'ch-s6r': '🧭 D6: Fyrir lokadag (Illa)',
    'ch-core': '⚓ Opna Línuskútuna'
  } : {
    'ch-s1w': '💬 D1: Skömm/Vilji (Vel)', 'ch-s1r': '💬 D1: Skömm/Vilji (Illa)',
    'ch-s2w': '📞 D2: Gylfi hringir (Vel)', 'ch-s2r': '📞 D2: Gylfi hringir (Illa)',
    'ch-s3w': '📐 D3: Heimili & borð (Vel)', 'ch-s3r': '📐 D3: Heimili & borð (Illa)',
    'ch-s4w': '📻 D4: Útvarp afa (Vel)', 'ch-s4r': '📻 D4: Útvarp afa (Illa)',
    'ch-s5w': '📞 D5: Svara Gylfa (Vel)', 'ch-s5r': '📞 D5: Svara Gylfa (Illa)',
    'ch-s6w': '🧭 D6: Fyrir lokadag (Vel)', 'ch-s6r': '🧭 D6: Fyrir lokadag (Illa)',
    'ch-core': '📻 Opna Útvarp afa'
  };
  Object.entries(lblMap).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });

  // Talning bráðabirgðatexta nýja eflingartímans (mechanic_plan.md, kafli 2)
  const todoEl = document.getElementById('ch-ef-todo');
  if (todoEl && typeof efCountTodo === 'function') {
    const c = efCountTodo();
    todoEl.textContent = `Bráðabirgðatextar: ${c.total} eftir (${c.by.map(b => `${b.name} ${b.n}`).join(', ')})`;
  }
}

function cheatSwitchClient(clientId) {
  const keepName = (S && S.playerName && S.playerName !== 'Iðjuþjálfi')
    ? S.playerName
    : (readPlayerName() || 'Iðjuþjálfi');
  setActiveClient(clientId);
  init();                                  // ein persóna í einu: S.vika er null
  S.playerName = keepName;
  S.phase = 'referral';
  S.refRejected = false;
  closeCheatModal();
  SFX.slam();
  render();
}

// Lýkur degi manneskjunnar strax og opnar dagatalið. Virkar líka beint af titilskjánum
function cheatNaestaManneskja() {
  closeCheatModal();
  if (S.phase === 'end') { eftirLokaskja(); return; }
  if (!vikaVirk()) hefjaViku();
  if (S.phase === 'dagatal') { vikaHefjaDag(); return; }
  ensurePreparedForCheat();
  S.busy = false; S.lastOutcome = 'zone_win';
  if (!S.dayHistory.some(h => h.day === S.day)) S.dayHistory.push({ day: S.day, outcome: 'zone_win' });
  startNextDay();
}

// Svissar á milli gamla og nýja spilaborðsins. Sé dagur í gangi á borðinu byrjar hann aftur
function cheatSvissaBordi() {
  bord4Val = !bord4Val;
  try { localStorage.setItem('skref_bord', bord4Val ? 'nytt' : 'gamalt'); } catch (e) {}
  syncBordTakki();
  if (S && S.phase === 'table') { S.busy = false; closeCheatModal(); startTable(); } else SFX.tap();
}
function syncBordTakki() {
  const b = document.getElementById('ch-bord');
  if (b) b.textContent = bord4Nytt() ? 'Spilaborð: NÝTT (smelltu fyrir gamla)' : 'Spilaborð: GAMALT (smelltu fyrir nýja)';
}

// ⚡ í efstu stikunni: hver smellur klárar skjáinn sem er opinn með bestu útkomu, svo hægt sé að þjóta í gegnum
// leikinn. Birtist þegar Dev er opnað; hægt að slökkva á honum efst í valmyndinni
let eldurSyn = true;
try { eldurSyn = localStorage.getItem('skref_eldur') !== '0'; } catch (e) {}
function syncEldur() {
  document.getElementById('btn-eldur')?.classList.toggle('hidden', !eldurSyn);
  const b = document.getElementById('ch-eldur'); if (b) b.textContent = eldurSyn ? '⚡ Hraðtakki efst á skjánum: KVEIKT' : '⚡ Hraðtakki efst á skjánum: SLÖKKT';
}
function cheatSvissaEldi() {
  eldurSyn = !eldurSyn;
  try { localStorage.setItem('skref_eldur', eldurSyn ? '1' : '0'); } catch (e) {}
  syncEldur(); SFX.tap();
}
function cheatAfram() {
  document.querySelectorAll('.pop-backdrop:not(.hidden)').forEach(e => e.classList.add('hidden'));
  const f = S.phase;
  if (f === 'title') { if (!leikKyn) veljaKyn('kk'); beginCareerAfterDifficulty(); }
  else if (f === 'referral') acceptReferral();
  else if (f === 'init_dlg') {
    if (S.diagConfirmed) openCopmScreen('pick');
    else if (S.interviewSub === 'deduce') cheatFillCorrectDiag(false);
    else cheatFinishInitInterview();
  } else if (f === 'copm') {
    const g = S.copmMode === 'pick' && pickNextPersonalCopmGoal();
    if (g) finalizeCopmTierPick(g, 'ambitious', getCopmTierInfo(g, 'ambitious'));
    finishCopmScreen();
  } else if (f === 'email') { cheatFinishEmailTalk(); finishMorningEmail(); }
  else if (f === 'table') cheatFinishDay('zone_win');
  else if (f === 'reward') {
    if (S.lastOutcome === 'relapse' && !S.relapseDone) cheatPickBestRelapse();
    else { if (S.rewMode === 'chest_closed') openRewardChest(); if (S.phase === 'reward') goFollowUp(); }
  } else if (f === 'fu_dlg') {
    if (!S.fuChoiceDone) cheatSkipAndPickBestFu();
    else if (S.lastOutcome === 'relapse') startNextDay();
    else openWs('hub');
  } else if (f === 'workshop') { if (S.ef && S.ef.stage !== 'done') efCheatBest(); else afterWorkshopDone(); }
  else if (f === 'crisis') cheatPickCrisisAnswer();
  else if (f === 'dagatal') { if (!S.vika.buin) vikaHefjaDag(); }
  else if (f === 'end') eftirLokaskja();
}
syncEldur();

// Dev-takkinn í efstu stikunni. Allir prófunartakkar eru faldir (body.dev-laest í base.css) þar til lykilorðið er
// slegið inn. Þetta er ekki öryggislæsing, aðeins til að fólk rekist ekki á svindlið
const DEV_LYKILORD = '123';
let devOpid = false;
try { devOpid = localStorage.getItem('skref_dev') === '1'; } catch (e) {}
function syncDev() {
  document.body.classList.toggle('dev-laest', !devOpid);
  document.getElementById('btn-dev')?.classList.toggle('cheat-btn', devOpid);
}
function setjaDev(opid) {
  devOpid = opid;
  try { localStorage.setItem('skref_dev', opid ? '1' : '0'); } catch (e) {}
  syncDev();
}
function opnaDev() {
  closeMobMenu();
  if (devOpid) { openCheatModal(); return; }
  document.getElementById('dev-villa').textContent = '';
  const inn = document.getElementById('dev-lykill');
  inn.value = '';
  document.getElementById('dev-las').classList.remove('hidden');
  inn.focus(); SFX.tap();
}
function lokaDevLas() {
  document.getElementById('dev-lykill').blur();
  document.getElementById('dev-las').classList.add('hidden'); SFX.tap();
}
function stadfestaDev() {
  const inn = document.getElementById('dev-lykill');
  if (inn.value.trim() !== DEV_LYKILORD) {
    document.getElementById('dev-villa').textContent = 'Rangt lykilorð';
    inn.select(); return;
  }
  setjaDev(true); lokaDevLas(); openCheatModal();
}
function laesaDev() { setjaDev(false); closeCheatModal(); }
syncDev();

function openCheatModal() {
  syncBordTakki(); syncEldur();
  renderCheatClientSwitcher();
  document.getElementById('cheat-pop').classList.remove('hidden');
  SFX.tap();
}
function closeCheatModal() { document.getElementById('cheat-pop').classList.add('hidden'); SFX.tap(); }

// Eftir lokaskjá þarf að núlla bakslög og traust, annars getur næsta hopp endað strax í brottfalli
function cheatReviveRun() {
  if (S.phase !== 'end') return;
  S.relapses = 0;
  S.maxRelapses = ACTIVE_CLIENT.maxRelapses;
  S.crisisUsed = false;
  S.crisisSaved = false;
  S.trust = Math.max(S.trust, 50);
  S.endResult = null;
}

function cheatStartDay1(allCorrect) {
  cheatReviveRun();
  if (S.phase === 'title') S.playerName = readPlayerName() || 'Iðjuþjálfi';
  S.day = 1; S.coreUnlocked = false; S.deck = []; S.diagConfirmed = true; S.fuDiagDoneDay = 0;
  if (allCorrect) {
    MOHOST_KEYS.forEach(k => { S.guessMohost[k] = mohostBand(S.mohostTrue[k]); S.mohostRev[k] = true; });
    S.guessInterests = [...(ACTIVE_CLIENT.trueInterests || ['manual', 'adl'])];
    S.interestsRev = [...S.guessInterests];
    S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref || 'solo';
    S.socialPrefRev = true;
    S.valueRev = true;
    S.roleRev = true;
    S.traits.forEach(t => { t.revealed = true; t.locked = false; });
  } else {
    MOHOST_KEYS.forEach(k => { S.guessMohost[k] = mohostBand(S.mohostTrue[k]) === 'RI' ? 'AF' : 'RI'; S.mohostRev[k] = false; });
    S.guessInterests = ['cultural', 'social'];
    S.interestsRev = [];
    S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref === 'solo' ? 'group' : 'solo';
    S.socialPrefRev = false;
    S.valueRev = false;
    S.roleRev = false;
    S.traits.forEach(t => { t.revealed = false; t.locked = false; });
  }
  syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
  closeCheatModal(); SFX.slam(); startTable();
}

function ensureCopmGoalForCheat(count = 1) {
  while ((S.copmActiveGoals || []).length < count) {
    const g = typeof pickNextPersonalCopmGoal === 'function'
      ? pickNextPersonalCopmGoal()
      : (ACTIVE_CLIENT.copmPool || []).find(x => !S.copmActiveGoals.some(a => a.id === x.id));
    if (!g) break;
    const idx = S.copmActiveGoals.length;
    S.copmActiveGoals.push({
      id: g.id, importance: g.importance || 9,
      initP: g.initP, initS: g.initS, p: g.initP, s: g.initS, prevP: g.initP, prevS: g.initS,
      plays: 0, flowPlays: 0, xp: 0, stage: 1, forced: false, loadMod: 0,
      dayAdded: idx === 0 ? 1 : idx === 1 ? 3 : 5
    });
    const cid = `goal_${g.id}`;
    if (!S.deck.some(d => d.id === cid)) S.deck.push({ uid: `ch_${cid}`, id: cid, adapted: false });
  }
  syncCopmAvg();
}

function ensurePreparedForCheat() {
  cheatReviveRun();
  if (S.phase === 'title') S.playerName = readPlayerName() || 'Iðjuþjálfi';
  MOHOST_KEYS.forEach(k => { S.guessMohost[k] = S.mohostTrue[k]; S.mohostRev[k] = true; });
  S.guessInterests = [...(ACTIVE_CLIENT.trueInterests || ['manual', 'adl'])];
  S.interestsRev = [...S.guessInterests];
  S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref || 'solo';
  S.socialPrefRev = true;
  S.valueRev = true;
  S.roleRev = true;
  S.traits.forEach(t => { t.revealed = true; });
  S.diagConfirmed = true;
  if (S.deck.length === 0) syncDeckFromDiagnosis();
  ensureCopmGoalForCheat(1);
}

function cheatBoostStats() {
  ensurePreparedForCheat();
  S.traits.forEach(t => t.locked = false);
  S.mohost = { vol: 70, pat: 68, comm: 56, proc: 72, mot: 56, env: 58 };
  ensureCopmGoalForCheat(2);
  S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 3); g.s = Math.min(10, g.initS + 3); g.stage = goalStageFromP(g.p); });
  syncCopmAvg();
  S.trust = 85;
  if (!S.coreProjectUnlocked) unlockCoreProject(true);
  closeCheatModal(); SFX.win(); render();
}

function cheatJumpDay(dayNum) {
  ensurePreparedForCheat();
  S.day = dayNum;
  ensureCopmGoalForCheat(dayNum >= 5 ? 3 : dayNum >= 3 ? 2 : 1);
  if (dayNum >= 2 && !S.coreProjectUnlocked) unlockCoreProject(true);
  closeCheatModal(); SFX.slam(); startTable();
}

function cheatFinishDay(outcome) {
  ensurePreparedForCheat();
  if (!S.tv2) startTable();
  S.busy = false;
  S.lastOutcome = outcome;
  if (outcome === 'zone_win') {
    S.tv2.hp = 0; S.tv2.flowPlaysToday = 2; S.tv2.meaningfulPlaysToday = 3;
    S.tv2.maxLoadToday = Math.max(S.tv2.maxLoadToday || 0, 74);
    S.momentumNext = true;
    S.copmActiveGoals.forEach(g => {
      g.plays += 2; g.flowPlays += 1;
      const prev = g.stage || 1;
      const r = addGoalEvolutionXp(g.id, 3);
      if (r.evolved) S.tv2.evolutionsToday.push({ goalId: g.id, fromStage: prev, toStage: r.newStage });
    });
    MOHOST_KEYS.forEach(k => {
      const r = applyMohostGain(k, 8);
      S.tv2.mohoGainedToday[k] += r.applied;
      if (r.leveledUp) S.tv2.mohoLevelUpsToday.push({ k, oldLv: r.oldLv, newLv: r.newLv });
    });
    S.trust = Math.min(100, S.trust + 7); S.mood = 'interested';
    buildDaySummary('zone_win', 3);
    closeCheatModal(); SFX.win(); openReward();
  } else if (outcome === 'relapse') {
    S.load = 100; S.relapses++; if (S.relapses === 1 && bord4Virkt() && !S.firstRelapseChallengeDay && S.day < S.maxDays) S.firstRelapseChallengeDay = S.day + 1; S.trust = Math.max(15, S.trust - 22); S.mood = 'anxious';
    if (typeof dropPersonalCausationOnRelapse === 'function') dropPersonalCausationOnRelapse();
    S.deck.push({ uid:`ch_tr_${Date.now()}`, id:'curse_doubt', adapted:false });
    const t = S.traits.find(x => !x.locked); if (t) t.locked = true;
    buildDaySummary('relapse', 0);
    closeCheatModal();
    if (typeof showRelapseCrashOverlay === 'function') {
      showRelapseCrashOverlay({
        clientName: ACTIVE_CLIENT.name, trustDelta: -22, lockedTrait: t ? t.code : null, relapseNum: S.relapses
      }).then(() => handleRelapseTransition());
    } else {
      SFX.crash(); handleRelapseTransition();
    }
  } else if (outcome === 'safe_fail') {
    S.tv2.flowPlaysToday = 0; S.tv2.meaningfulPlaysToday = 1;
    S.mood = 'tired';
    buildDaySummary('safe_fail', 0);
    closeCheatModal(); SFX.tap(); S.phase = 'reward'; render();
  } else {
    // CMOP-E Þátttaka (Engagement) prófun!
    S.tv2.flowPlaysToday = 2; S.tv2.meaningfulPlaysToday = 2;
    S.lastOutcome = 'engagement';
    S.mood = 'thinking';
    MOHOST_KEYS.slice(0, 3).forEach(k => {
      const r = applyMohostGain(k, 6);
      S.tv2.mohoGainedToday[k] += r.applied;
    });
    buildDaySummary('engagement', 1);
    closeCheatModal(); SFX.tap(); S.phase = 'reward'; render();
  }
}

// Tölur sem uppfylla útskriftarskilyrðin (MOHOST A/F og COPM +2)
function cheatSetGradStats() {
  S.mohost = { vol: 74, pat: 70, comm: 56, proc: 72, mot: 56, env: 60 };
  ensureCopmGoalForCheat(3);
  S.copmActiveGoals.forEach(g => { g.p = Math.min(10, g.initP + 4); g.s = Math.min(10, g.initS + 4); g.stage = goalStageFromP(g.p); });
  syncCopmAvg();
}

function cheatJumpEmail() {
  ensurePreparedForCheat();
  const talks = ACTIVE_CLIENT.toolUnlockTalks || [];
  if (!talks.length) return;
  closeCheatModal();
  S.day = S.day >= 2 ? S.day : 2;
  S.morningEmailDoneDays = (S.morningEmailDoneDays || []).filter(d => d !== S.day);
  let talk = findMorningEmailForDay(S.day) || talks.find(t => (t.forDays || []).includes(S.day));
  if (!talk) { S.day = 2; talk = talks.find(t => (t.forDays || []).includes(2)) || talks[0]; }
  // Leyfa að prófa sama póstinn aftur
  S.unlockedTools = (S.unlockedTools || []).filter(id => id !== talk.toolId);
  S.attemptedMorningEmailIds = (S.attemptedMorningEmailIds || []).filter(id => id !== talk.toolId);
  startMorningEmail(talk);
}

function cheatJumpReels() {
  ensurePreparedForCheat();
  closeCheatModal();
  if (!S.tv2) startTable();
  S.busy = false;
  S.lastOutcome = 'zone_win';
  S.tv2.hp = 0;
  S.tv2.evolutionsToday = []; // annars opnast þróunarglugginn ofan á hjólunum
  buildDaySummary('zone_win', 3);
  openReward();
  openRewardChest();
}

// Opnar eflingartímann (nýja, frá skrefi 2 í mechanic_plan.md). dayNum: hoppa fyrst á þann dag ef hann er seinna.
function cheatJumpWorkshop(dayNum) {
  ensurePreparedForCheat();
  closeCheatModal();
  if (dayNum && S.day < dayNum) {
    S.day = dayNum;
    ensureCopmGoalForCheat(dayNum >= 5 ? 3 : dayNum >= 3 ? 2 : 1);
    if (!S.coreProjectUnlocked) unlockCoreProject(true);
    startTable();
  }
  if (!S.tv2) startTable();
  if (!S.lastDaySummary || S.lastDaySummary.day !== S.day) {
    S.tv2.maxLoadToday = Math.max(S.tv2.maxLoadToday || 0, 74);
    buildDaySummary('engagement', 1);
  }
  openWs();
}

// Býr til spilaskrá dagsins (eins og spilaborðið skráir hana) svo óskirnar í Samstarfi
// byggist á „frammistöðu“: eitt spil í flæði, eitt sem olli miklu álagi (84%), eitt venjulegt.
function cheatFakeDayPlays() {
  const tv = S.tv2;
  const pool = (S.deck || []).filter(d => CARDS[d.id] && CARDS[d.id].type !== 'curse' && !CARDS[d.id].isCopmGoal);
  const [a, b, c] = [pool[0], pool[1] || pool[0], pool[2] || pool[0]];
  if (!a) return;
  tv.playLog = [
    { id: a.id, inFlow: true, load: 10, mismatch: false },
    { id: a.id, inFlow: true, load: 8, mismatch: false },
    { id: b.id, inFlow: false, load: 22, mismatch: false },
    { id: c.id, inFlow: false, load: 12, mismatch: false }
  ];
  tv.maxLoadToday = 84;
  tv.peakStrainEvent = { uid: b.uid, id: b.id, name: CARDS[b.id].name, art: CARDS[b.id].art, cardLoad: 22, strainAfter: 84, clock: 'KL. 14:00' };
}

// Hoppar beint í leik nýja eflingartímans (1.0b). dayNum: hoppa fyrst á þann dag.
// Aðeins leiðir sem eiga leik (EF_LEIKIR) opnast.
function cheatJumpEfGame(path, dayNum) {
  ensurePreparedForCheat();
  if (dayNum && S.day < dayNum) {
    S.day = dayNum;
    ensureCopmGoalForCheat(dayNum >= 5 ? 3 : dayNum >= 3 ? 2 : 1);
    if (!S.coreProjectUnlocked) unlockCoreProject(true);
    startTable();
  }
  if (!S.tv2) startTable();
  // Samstarf og Aðlaga: spilaskrá dagsins (spilið sem olli mestu álagi og frammistaðan)
  if (path === 'collab' || path === 'adapt') { cheatFakeDayPlays(); cheatAdaptPeakOnOwnTask(); buildDaySummary('engagement', 1); }
  // Málsvörn: æfingin þarf að eiga við (fyrsta símtalið búið, það næsta eftir) og hún má
  // ekki vera búin
  if (path === 'advocate') cheatPrepAdvocacy();
  // Fræða & þjálfa þarf hindrun í stokknum
  if (path === 'coach' && !(S.deck || []).some(d => CARDS[d.id] && CARDS[d.id].type === 'curse')) {
    const cid = (ACTIVE_CLIENT.starterCurses || [])[0] || 'curse_doubt';
    S.deck.push({ uid: `ch_curse_${Date.now()}`, id: cid, adapted: false });
  }
  cheatJumpWorkshop();
  if (!S.ef || !S.ef.active || !EF_LEIKIR[path] || !efProb(path)) return;
  efClearFlow();
  S.ef.path = path;
  EF_LEIKIR[path].start();
  efGo('game');
}

// Aðlaga: spilið sem olli mestu álagi verður verkefni sem persónan á eigin skref fyrir
// (undirskref í enablement.js, t.d. útvarpið hjá Jónasi), ef það er í stokknum.
function cheatAdaptPeakOnOwnTask() {
  unlockCoreProject(true);          // bætir kjarnaspilinu í stokkinn ef það vantar (óhætt að kalla oftar)
  const own = efClientText().undirskref || {};
  const inst = (S.deck || []).find(d => own[d.id] && !d.adapted);
  if (!inst || !S.tv2) return;
  const pk = S.tv2.peakStrainEvent || {};
  S.tv2.peakStrainEvent = Object.assign({}, pk, { uid: inst.uid, id: inst.id, name: CARDS[inst.id].name, art: CARDS[inst.id].art, strainAfter: pk.strainAfter || 84, clock: pk.clock || 'KL. 14:00' });
}

// Málsvörnin sem á við í kvöld (fyrsta æfingin hjá persónunni) gerð tiltæk
function cheatPrepAdvocacy() {
  const adv = (ACTIVE_CLIENT.advocacyOpts || []).find(a => efmAdvReady(a) || (efClientText().aefing || {})[a.id]);
  if (!adv) return null;
  S.advocacyDone = (S.advocacyDone || []).filter(id => id !== adv.id);
  if (S.efTalpunktar) delete S.efTalpunktar[adv.id];
  if (S.day < adv.unlockDay) S.day = adv.unlockDay;
  // Dagurinn utan glugga æfingarinnar (t.d. símtalið á Degi 5 búið): fyrsti dagur fyrstu æfingarinnar
  const first = ((efClientText().aefing || {})[adv.id] || [])[0];
  if (!efmPrep(adv.id) && first && efmSceneDay(first.simtal)) S.day = Math.max(adv.unlockDay, efmSceneDay(first.simtal));
  // (Traust bíður: nýi eflingartíminn hafnar ekki Málsvörn, svo Traust er ekki stillt hér.
  // efAdvMinTrust var fjarlægt í skrefi 6 og kallið hér gerði hoppið óvirkt.)
  return adv;
}

// Málsvörn á 3 stigum (öll slæmu svörin löguð) og hopp beint í samtalið þar sem talpunktarnir
// heyrast (t.d. símtal á Degi 5). Línurnar eru nýju svörin úr símtalinu (simtalid, seinna/betra).
function cheatEfTalpunktar() {
  ensurePreparedForCheat();
  closeCheatModal();
  if (S.day < 2) S.day = 2;
  const adv = cheatPrepAdvocacy();
  const prep = adv && efmPrep(adv.id);
  if (!prep) { render(); return; }
  if (!S.advocacyDone.includes(adv.id)) S.advocacyDone.push(adv.id);
  S.efTalpunktar = S.efTalpunktar || {};
  const linur = ((prep.simtalid && prep.simtalid.linur) || []).filter(x => x.betra).map(x => x.seinna || x.betra);
  S.efTalpunktar[adv.id] = { fyrir: prep.fyrir, linur };
  cheatJumpScene(efmSceneDay(prep.fyrir), 'zone_win');
}

// Traust stillt beint (til að prófa gamla mynstrið: undir 60, 60–79, 80+)
function cheatSetTrust(v) {
  S.trust = v;
  if (S.ef && S.ef.active && S.ef.trustStart != null) S.ef.trustStart = v;
  closeCheatModal();
  render();
}

// „Klára umferð með bestu útkomu“ í nýja eflingartímanum
function cheatEfBest() {
  closeCheatModal();
  if (typeof efCheatBest === 'function' && efCheatBest()) return;
  cheatJumpWorkshop();
}

function cheatJumpEnd(kind) {
  ensurePreparedForCheat();
  closeCheatModal();
  S.day = S.maxDays;
  S.coreProjectDone = kind === 'gold';
  S.opinnEndir = kind === 'opinn';
  S.endAnimPlayed = false;
  if (kind === 'opinn') {
    S.mohost = { vol: 40, pat: 38, comm: 40, proc: 50, mot: 34, env: 30 };
    ensureCopmGoalForCheat(1);
    S.copmActiveGoals.forEach(g => { g.p = g.initP; g.s = g.initS; g.stage = 1; });
    syncCopmAvg();
    startGradScene(); return;
  } else {
    S.endResult = 'graduated';
    cheatSetGradStats();
  }
  S.phase = 'end'; S.endAnimPlayed = false;
  render();
}

function cheatJumpScene(dayNum, outcome) {
  ensurePreparedForCheat();
  closeCheatModal();
  if (outcome === 'grad') {
    S.day = 7;
    cheatSetGradStats();
    S.opinnEndir = false;
    S.endAnimPlayed = false;
    SFX.win(); startGradScene(); return;
  }
  if (outcome === 'drop') { S.day = 4; S.relapses = 3; S.trust = 10; S.phase = 'end'; S.endResult = 'dropout'; S.endAnimPlayed = false; render(); return; }
  S.day = dayNum; S.lastOutcome = outcome;
  if (outcome === 'relapse') { S.trust = Math.max(20, S.trust - 15); S.traits[0].locked = true; }
  startFollowUpScene();
}

function cheatJumpCopm(mode = 'pick') {
  ensurePreparedForCheat();
  closeCheatModal();
  if (mode === 'reassess') {
    S.day = 3;
    S.copmActiveGoals.forEach(g => { g.plays = Math.max(g.plays, 2); g.flowPlays = Math.max(g.flowPlays, 2); });
    S.mohost.vol = Math.max(S.mohost.vol, 52); S.mohost.env = Math.max(S.mohost.env, 52);
    openCopmScreen('reassess');
  } else {
    openCopmScreen('pick');
  }
}

function cheatUnlockCoreProject() {
  ensurePreparedForCheat();
  closeCheatModal();
  unlockCoreProject(false);
  render();
}

function cheatJumpCrisis() {
  ensurePreparedForCheat();
  S.relapses = 3; S.crisisUsed = false; S.trust = 28;
  closeCheatModal(); startCrisisTalk();
}
