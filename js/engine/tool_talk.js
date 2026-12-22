function getActiveToolTalk() {
  if (!S.rewToolTalkId) return null;
  return (ACTIVE_CLIENT.toolUnlockTalks || []).find(t => t.toolId === S.rewToolTalkId) || null;
}

function answerToolUnlockStep(origIdx) {
  const talk = getActiveToolTalk();
  if (!talk || S.rewToolDone) return;
  const stepObj = talk.steps[S.rewToolStep];
  if (!stepObj) return;
  const opt = stepObj.opts[origIdx];
  if (!opt) return;

  if (opt.kind === 'wrong') {
    recordUseOfSelf('wrong');
    S.trust = Math.max(5, S.trust - 4);
    S.mood = 'gruff';
    S.rewToolDone = true;
    S.rewToolUnlocked = false;
    S.rewToolFb = {
      kind: 'neg',
      resp: opt.resp,
      note: '⚠️ Rangt svar (−4% Traust) — samtalið lauk án nýs bjargráðs í kvöld.'
    };
    SFX.crash();
  } else if (opt.kind === 'closed') {
    recordUseOfSelf('good');
    S.trust = Math.min(100, S.trust + 2);
    S.mood = 'thinking';
    S.rewToolDone = true;
    S.rewToolUnlocked = false;
    S.rewToolFb = {
      kind: 'pos',
      resp: opt.resp,
      note: '✓ +2% Traust — Tæknilega rétt svar, en lokað svar endaði samtalið áður en þið funduð bjargráð.'
    };
    SFX.tap();
  } else {
    // 'open' — rétt opið svar sem heldur samtalinu áfram (4. skref opnar varanlegt bjargráð!)
    recordUseOfSelf('best');
    if (S.rewToolStep < talk.steps.length - 1) {
      S.trust = Math.min(100, S.trust + 1);
      S.rewToolStep++;
      S.rewToolOptOrder = shuffleReplyOrder(talk.steps[S.rewToolStep].opts.length);
      S.mood = talk.steps[S.rewToolStep].mood || 'thinking';
      S.rewToolLastResp = opt.resp || '';
      S.rewToolLastDelta = 1;
      S.rewToolFb = null;
      SFX.trait(S.rewToolStep);
    } else {
      S.trust = Math.min(100, S.trust + 4);
      S.mood = 'interested';
      if (!S.unlockedTools) S.unlockedTools = [];
      if (!S.unlockedTools.includes(talk.toolId)) S.unlockedTools.push(talk.toolId);
      const toolObj = (ACTIVE_CLIENT.copingTools || []).find(t => t.id === talk.toolId);
      S.rewToolDone = true;
      S.rewToolUnlocked = true;
      S.rewToolFb = {
        kind: 'pos',
        resp: opt.resp,
        note: `🧰 VARANLEGT BJARGRÁÐ OPNAÐ (+4% Traust): <strong>${toolObj ? `${toolObj.icon} ${toolObj.name}` : talk.toolId}</strong> — ${toolObj ? toolObj.desc : 'Tiltækt 1× á dag á spilaborðinu!'}`
      };
      if (typeof SFX !== 'undefined') {
        if (SFX.levelUp) SFX.levelUp(); else SFX.win();
      }
    }
  }
  renderReward();
  if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
}

function cheatPickOpenToolStep() {
  const talk = getActiveToolTalk();
  if (!talk || S.rewToolDone) return;
  const stepObj = talk.steps[S.rewToolStep];
  if (!stepObj) return;
  const idx = stepObj.opts.findIndex(o => o.kind === 'open');
  if (idx >= 0) answerToolUnlockStep(idx);
}

function cheatFinishToolTalk() {
  const talk = getActiveToolTalk();
  if (!talk) return;
  let guard = 0;
  while (!S.rewToolDone && guard < 6) {
    cheatPickOpenToolStep();
    guard++;
  }
}

