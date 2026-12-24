function handleRelapseTransition() {
  if (!S.crisisUsed && S.relapses >= 3 && S.trust > 10) {
    startCrisisTalk(); return;
  }
  if (S.relapses >= S.maxRelapses || S.trust <= 10) {
    S.phase = 'end'; S.endResult = 'dropout'; render(); return;
  }
  initRelapseBreakdown();
  S.phase = 'reward'; render();
}

function startCrisisTalk() {
  S.phase = 'crisis';
  S.crisisStep = 0;
  S.crisisSaved = false;
  S.crisisOptOrder = shuffleReplyOrder(3);
  S.dlgFb = null; S.showPeer = false;
  SFX.crash(); render();
}

function getCrisisSteps() {
  return (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.getCrisisTalk === 'function')
    ? (ACTIVE_CLIENT.getCrisisTalk(S) || [])
    : ((ACTIVE_CLIENT && ACTIVE_CLIENT.crisisTalk) || []);
}

function renderCrisisScreen() {
  const steps = getCrisisSteps();
  const stepObj = steps[S.crisisStep];
  renderTraits('dlg-traits');
  document.getElementById('dlg-clues').classList.add('hidden');
  document.getElementById('dlg-deduce').classList.add('hidden');
  document.getElementById('dlg-pwrap-right').classList.add('hidden');
  document.getElementById('dlg-trust').textContent = `🤝 Traust: ${S.trust}%`;
  const mobTrust = document.getElementById('dlg-trust-mob');
  if (mobTrust) mobTrust.textContent = `🤝 Traust: ${S.trust}%`;
  const sp = document.getElementById('dlg-speaker');
  sp.textContent = `🚨 ${ACTIVE_CLIENT.name.toUpperCase()} — VIÐ ÚTIDYRNAR (${S.crisisStep + 1}/${steps.length})`;
  sp.className = 'speaker-pill px peer';

  const fbEl = document.getElementById('dlg-fb');
  fbEl.textContent = `⚠️ 3. BAKSLAG — SÍÐASTA TÆKIFÆRI! Sýndu að þú þekkir skjólstæðinginn. Eitt rangt svar og ${ACTIVE_CLIENT.name} fer.`;
  fbEl.className = 'dlg-feedback neg';

  const chEl = document.getElementById('dlg-choices');
  if (S.crisisSaved) {
    drawClientPortrait(document.getElementById('dlg-port-left'), 'thinking', false);
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    document.getElementById('dlg-text').textContent = typeof ACTIVE_CLIENT.crisisSavedLine === 'function'
      ? ACTIVE_CLIENT.crisisSavedLine(S.playerName)
      : `„…Allt í lagi ${S.playerName}. Einn séns enn — en næsta bakslag er það síðasta.“`;
    fbEl.textContent = `✓ ÞÚ SANNFÆRÐIR ${clientName('acc').toUpperCase()}! Eitt allra síðasta tækifæri veitt (næsta bakslag = brottfall).`;
    fbEl.className = 'dlg-feedback pos';
    chEl.innerHTML = `<button onclick="goFollowUp()" class="choice-btn gold px">▶ HALDA ÁFRAM Í KVÖLDSAMTAL</button>`;
    TALBLODRUR.render();
    return;
  }

  if (!stepObj) { S.phase = 'end'; S.endResult = 'dropout'; render(); return; }
  drawClientPortrait(document.getElementById('dlg-port-left'), stepObj.mood, false);
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  document.getElementById('dlg-text').textContent = stepObj.text;
  const order = (S.crisisOptOrder && S.crisisOptOrder.length === stepObj.opts.length) ? S.crisisOptOrder : [0,1,2];
  chEl.innerHTML = `<button onclick="cheatPickCrisisAnswer()" class="dev-quick-btn" title="Prófunartakki: velur rétta svarið">⚡ Rétt svar</button><button onclick="cheatCrisisNext(true)" class="dev-quick-btn dev-next-ok" title="Prófunartakki: velur fyrsta og réttasta svarið">Next ▶</button><button onclick="cheatCrisisNext(false)" class="dev-quick-btn dev-next-bad" title="Prófunartakki: velur fyrsta og rangasta svarið">Next ▶</button>` +
    order.map(origIdx => `<button onclick="answerCrisisStep(${origIdx})" class="choice-btn">💬 ${stepObj.opts[origIdx].label}</button>`).join('');
  TALBLODRUR.render();
}

function cheatPickCrisisAnswer() { cheatCrisisNext(true); }

function cheatCrisisNext(ok) {
  if (typeof TALBLODRUR !== 'undefined' && TALBLODRUR.fletti && TALBLODRUR.fletti()) return;
  const steps = getCrisisSteps();
  const stepObj = steps[S.crisisStep]; if (!stepObj) return;
  const idx = stepObj.opts.findIndex(o => ok ? !!o.ok : !o.ok);
  if (idx >= 0) answerCrisisStep(idx);
}

function answerCrisisStep(origIdx) {
  const steps = getCrisisSteps();
  const stepObj = steps[S.crisisStep]; if (!stepObj) return;
  const opt = stepObj.opts[origIdx]; if (!opt) return;
  if (!opt.ok) {
    S.crisisUsed = true;
    S.phase = 'end'; S.endResult = 'dropout'; SFX.crash(); render(); return;
  }
  S.crisisStep++;
  if (S.crisisStep >= steps.length) {
    S.crisisUsed = true;
    S.crisisSaved = true;
    S.maxRelapses = 4;
    S.trust = Math.max(32, S.trust + 8);
    SFX.win();
  } else {
    S.crisisOptOrder = shuffleReplyOrder(3);
    SFX.trait(2);
  }
  renderCrisisScreen();
}

