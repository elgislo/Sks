// ============================================================================
// MORGUNPÓSTUR Í CRT-INNHÓLFI (OT-TERM 88) — OPNAR BJARGRÁÐ ÁÐUR EN DAGUR HEFST!
// ============================================================================
function startMorningEmail(talk) {
  if (!talk) { startTable(); return; }
  S.phase = 'email';
  S.emailTalkId = talk.toolId;
  S.emailStep = 0;
  S.emailOptOrder = shuffleReplyOrder(talk.steps[0].opts.length);
  S.emailThread = [{ who: 'client', text: talk.steps[0].clientLine }];
  S.emailFb = null;
  S.emailDone = false;
  S.emailUnlocked = false;
  S.mood = talk.steps[0].mood || 'anxious';
  if (typeof SFX !== 'undefined' && SFX.phone) SFX.phone();
  else if (typeof SFX !== 'undefined') SFX.tap();
  render();
}

function getActiveMorningEmail() {
  if (!S || !S.emailTalkId) return null;
  return (ACTIVE_CLIENT.toolUnlockTalks || []).find(t => t.toolId === S.emailTalkId) || null;
}

function answerMorningEmailStep(origIdx) {
  const talk = getActiveMorningEmail();
  if (!talk || S.emailDone) return;
  const stepObj = talk.steps[S.emailStep];
  if (!stepObj) return;
  const opt = stepObj.opts[origIdx];
  if (!opt) return;

  if (!S.emailThread) S.emailThread = [];
  S.emailThread.push({ who: 'ot', text: opt.label });

  if (opt.kind === 'wrong') {
    recordUseOfSelf('wrong');
    S.trust = Math.max(5, S.trust - 4);
    S.mood = 'gruff';
    S.emailDone = true;
    S.emailUnlocked = false;
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
    S.emailThread.push({ who: 'client', text: opt.resp });
    S.emailFb = {
      kind: 'neg',
      note: '⚠️ Rangt svar (−4% Traust) — póstsamskiptunum lauk án nýs bjargráðs í morgun.'
    };
    SFX.crash();
  } else if (opt.kind === 'closed') {
    recordUseOfSelf('good');
    S.trust = Math.min(100, S.trust + 2);
    S.mood = 'thinking';
    S.emailDone = true;
    S.emailUnlocked = false;
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
    S.emailThread.push({ who: 'client', text: opt.resp });
    S.emailFb = {
      kind: 'pos',
      note: '✓ +2% Traust — Hlýtt svar, en lokað svar endaði póstinn áður en þið funduð bjargráð fyrir daginn.'
    };
    SFX.tap();
  } else {
    recordUseOfSelf('best');
    if (S.emailStep < talk.steps.length - 1) {
      S.trust = Math.min(100, S.trust + 1);
      S.emailStep++;
      const nextStep = talk.steps[S.emailStep];
      S.emailOptOrder = shuffleReplyOrder(nextStep.opts.length);
      S.mood = nextStep.mood || 'thinking';
      S.emailThread.push({ who: 'client', text: `${opt.resp} ${nextStep.clientLine}` });
      S.emailFb = { kind: 'pos', note: '✓ +1% Traust — Góð opin spurning! Nýtt svar barst í innhólfið.' };
      SFX.trait(S.emailStep);
    } else {
      S.trust = Math.min(100, S.trust + 4);
      S.mood = 'interested';
      if (!S.unlockedTools) S.unlockedTools = [];
      if (!S.unlockedTools.includes(talk.toolId)) S.unlockedTools.push(talk.toolId);
      if (!S.toolUnlockedDay) S.toolUnlockedDay = {};
      S.toolUnlockedDay[talk.toolId] = S.day;
      if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
      if (!S.attemptedMorningEmailIds.includes(talk.toolId)) S.attemptedMorningEmailIds.push(talk.toolId);
      const toolObj = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === talk.toolId);
      S.emailDone = true;
      S.emailUnlocked = true;
      S.emailThread.push({ who: 'client', text: opt.resp });
      S.emailFb = {
        kind: 'pos',
        note: `🧰 NÝTT BJARGRÁÐ (+4% Traust): <strong>${toolObj ? toolObj.name : talk.toolId}</strong> — ${toolObj ? toolObj.desc : ''} Það birtist á borðinu í dag og aðra daga þegar það á við.`
      };
      if (typeof SFX !== 'undefined') {
        if (SFX.levelUp) SFX.levelUp(); else SFX.win();
      }
    }
  }
  renderMorningEmail();
}

function cheatPickOpenEmailStep() { cheatEmailNext(true); }

function cheatEmailNext(ok) {
  const talk = getActiveMorningEmail();
  if (!talk || S.emailDone) return;
  const stepObj = talk.steps[S.emailStep];
  if (!stepObj) return;
  let idx = ok
    ? stepObj.opts.findIndex(o => o.kind === 'open')
    : stepObj.opts.findIndex(o => o.kind === 'wrong');
  if (idx < 0 && !ok) idx = stepObj.opts.findIndex(o => o.kind === 'closed');
  if (idx < 0) idx = 0;
  answerMorningEmailStep(idx);
}

function cheatFinishEmailTalk() {
  const talk = getActiveMorningEmail();
  if (!talk) return;
  let guard = 0;
  while (!S.emailDone && guard < 6) {
    cheatPickOpenEmailStep();
    guard++;
  }
}

function finishMorningEmail() {
  if (!S.morningEmailDoneDays) S.morningEmailDoneDays = [];
  if (!S.morningEmailDoneDays.includes(S.day)) S.morningEmailDoneDays.push(S.day);
  if (S.emailTalkId) {
    if (!S.attemptedMorningEmailIds) S.attemptedMorningEmailIds = [];
    if (!S.attemptedMorningEmailIds.includes(S.emailTalkId)) S.attemptedMorningEmailIds.push(S.emailTalkId);
  }
  SFX.slam();
  startTable();
}

function renderMorningEmail() {
  const talk = getActiveMorningEmail();
  if (!talk) { finishMorningEmail(); return; }
  const portCv = document.getElementById('email-port');
  if (typeof drawCrtClientPortrait === 'function') drawCrtClientPortrait(portCv, S.mood || 'anxious', false);
  else drawClientPortrait(portCv, S.mood || 'anxious', false);

  const osLeft = document.getElementById('email-os-left');
  if (osLeft) osLeft.textContent = `INNHÓLF • DAGUR ${S.day} · KL. 07:45`;
  const trEl = document.getElementById('email-trust-pill');
  if (trEl) trEl.textContent = `TRAUST: ${S.trust}%`;

  const clientSlug = (ACTIVE_CLIENT.id || 'skjolstaedingur').toLowerCase();
  const fromEl = document.getElementById('email-from');
  if (fromEl) fromEl.innerHTML = `<strong>FRÁ:</strong> ${ACTIVE_CLIENT.name} &lt;${clientSlug}@heimili.is&gt;`;
  const subjEl = document.getElementById('email-subj');
  if (subjEl) subjEl.innerHTML = `<strong>EFNI:</strong> ${talk.topic}`;

  const stepNum = Math.min((S.emailStep || 0) + 1, talk.steps.length);
  const stepEl = document.getElementById('email-step-lbl');
  if (stepEl) stepEl.textContent = S.emailDone ? (S.emailUnlocked ? '✓ BJARGRÁÐ OPNAÐ' : 'PÓSTI LOKIÐ') : `SKILABOÐ ${stepNum}/${talk.steps.length}`;

  const devEl = document.getElementById('email-dev-btns');
  if (devEl) {
    devEl.innerHTML = !S.emailDone
      ? `<button onclick="cheatPickOpenEmailStep()" class="dev-quick-btn" title="Prófunartakki: velur opna svarið">⚡ Rétt svar</button><button onclick="cheatFinishEmailTalk()" class="dev-quick-btn" title="Prófunartakki: opnar bjargráðið strax">⚡ Opna bjargráð</button><button onclick="cheatEmailNext(true)" class="dev-quick-btn dev-next-ok" title="Prófunartakki: velur fyrsta og réttasta svarið">Next ▶</button><button onclick="cheatEmailNext(false)" class="dev-quick-btn dev-next-bad" title="Prófunartakki: velur fyrsta og rangasta svarið">Next ▶</button>`
      : '';
  }

  const threadEl = document.getElementById('email-thread');
  if (threadEl) {
    const msgs = S.emailThread || [];
    const visible = msgs.slice(-3); // Sýna nýjustu skilaboðin skýrt í CRT-glugganum (virkar frábærlega í síma!)
    threadEl.innerHTML = visible.map((m, i) => {
      const isLatest = i === visible.length - 1;
      const cls = m.who === 'ot' ? 'email-msg ot' : 'email-msg client';
      const sender = m.who === 'ot' ? `${S.playerName.toUpperCase()} (ÞÚ)` : ACTIVE_CLIENT.name.toUpperCase();
      return `<div class="${cls} ${isLatest ? 'latest' : ''}">
        <div class="email-msg-who">&gt; ${sender}:</div>
        <div class="email-msg-txt">${m.text}${isLatest && !S.emailDone ? '<span class="crt-cursor"></span>' : ''}</div>
      </div>`;
    }).join('') + (S.emailFb ? `<div class="email-crt-fb ${S.emailFb.kind}">${S.emailFb.note}</div>` : '');
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  const optsEl = document.getElementById('email-opts');
  if (!optsEl) return;
  if (S.emailDone) {
    optsEl.innerHTML = `<button onclick="finishMorningEmail()" class="cta-brass" style="width:100%;">▶ HEFJA DAG ${S.day} Á SPILABORÐINU</button>`;
    return;
  }

  const stepObj = talk.steps[Math.min(S.emailStep || 0, talk.steps.length - 1)];
  const order = (S.emailOptOrder && S.emailOptOrder.length === stepObj.opts.length) ? S.emailOptOrder : stepObj.opts.map((_, i) => i);
  optsEl.innerHTML = `<div class="email-reply-lbl mono">SVARA PÓSTI ${clientName('gen').toUpperCase()}:</div>` +
    order.map(origIdx => `<button onclick="answerMorningEmailStep(${origIdx})" class="choice-btn email-reply-btn">${stepObj.opts[origIdx].label}</button>`).join('');
}

