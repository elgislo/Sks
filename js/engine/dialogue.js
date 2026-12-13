// 9. MASTER RENDER
function render(skipHist = false) {
  ['scr-title', 'scr-referral', 'scr-dlg', 'scr-tbl', 'scr-rew', 'scr-ws', 'scr-copm', 'scr-end'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
  document.body.classList.toggle('phase-table', S.phase === 'table');
  if (typeof closeNotesDrawer === 'function') closeNotesDrawer();
  const isPre = S.phase === 'title' || S.phase === 'referral';
  if (S.phase !== 'table') {
    document.body.removeAttribute('data-time');
    document.getElementById('danger-vignette')?.classList.remove('active');
    if (typeof hideClientToast === 'function') hideClientToast();
  }
  document.getElementById('deadline-pill').classList.toggle('hidden', isPre);
  document.getElementById('btn-ehr-top')?.classList.toggle('hidden', isPre);
  document.getElementById('boss-memo').classList.toggle('hidden', isPre || S.phase === 'end');

  if (S.phase === 'title') {
    document.getElementById('phase-lbl').textContent = 'FÆRIBANDIÐ';
    document.getElementById('scr-title').classList.remove('hidden');
    syncTutorialUI();
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
    if (!skipHist) pushHistory();
    return;
  }
  if (S.phase === 'referral') {
    document.getElementById('phase-lbl').textContent = 'INNHÓLF • TILVÍSUN';
    document.getElementById('scr-referral').classList.remove('hidden');
    renderReferral();
    if (!skipHist) { pushHistory(); maybeShowTutorial('referral'); }
    return;
  }

  const left = S.maxDays - S.day + 1;
  const dp = document.getElementById('deadline-pill');
  dp.textContent = `${left} D.`; dp.className = `deadline-pill px ${left <= 1 ? 'urgent' : ''}`;

  const memos = ACTIVE_CLIENT.memos(S.playerName);
  const curMemo = memos[Math.min(S.day - 1, memos.length - 1)];
  document.getElementById('boss-memo').textContent = curMemo;
  const mobMemo = document.getElementById('mob-memo-box');
  if (mobMemo) { mobMemo.textContent = curMemo; mobMemo.classList.remove('hidden'); }
  document.body.classList.remove('in-deduce');

  const labels = { init_dlg:`DAGUR ${S.day} • 1. VIÐTAL`, copm:`DAGUR ${S.day} • COPM MAT`, table:`DAGUR ${S.day} • 2. SPILABORÐ`, reward:`DAGUR ${S.day} • 3. UMBUN`, fu_dlg:`DAGUR ${S.day} • 4. VIÐTAL`, workshop:`DAGUR ${S.day} • 5. ÍHLUTUN`, crisis:`🚨 KRÍSUSAMTAL`, end:`NIÐURSTAÐA` };
  document.getElementById('phase-lbl').textContent = labels[S.phase] || 'FÆRIBANDIÐ';

  if (S.phase === 'init_dlg' || S.phase === 'fu_dlg') { document.getElementById('scr-dlg').classList.remove('hidden'); renderDlg(skipHist); return; }
  else if (S.phase === 'copm') { document.getElementById('scr-copm').classList.remove('hidden'); renderCopmScreen(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); if (!skipHist) maybeShowTutorial('copm'); }
  else if (S.phase === 'table') { document.getElementById('scr-tbl').classList.remove('hidden'); renderTable(); if (!skipHist) maybeShowTutorial('table'); }
  else if (S.phase === 'reward') { document.getElementById('scr-rew').classList.remove('hidden'); renderReward(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); if (!skipHist) maybeShowTutorial('reward'); }
  else if (S.phase === 'workshop') { document.getElementById('scr-ws').classList.remove('hidden'); renderWorkshop(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); if (!skipHist) maybeShowTutorial('workshop'); }
  else if (S.phase === 'crisis') { document.getElementById('scr-dlg').classList.remove('hidden'); renderCrisisScreen(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); }
  else if (S.phase === 'end') { document.getElementById('scr-end').classList.remove('hidden'); renderEnd(); }
  if (!skipHist) pushHistory();
}

function renderTraits(cid, highlightIds = []) {
  document.getElementById(cid).innerHTML = S.traits.map(t => {
    if (!t.revealed) return `<div id="tr-${cid}-${t.id}" onclick="openHelp('${t.help}')" class="trait-card mystery" title="Smelltu fyrir útskýringu"><div class="t-code px">? ? ?</div><div class="t-rule">Greindu í viðtali</div></div>`;
    if (t.locked) return `<div id="tr-${cid}-${t.id}" onclick="openHelp('einkenniskort')" class="trait-card locked"><div class="t-code px">🔒 ${t.code}</div><div class="t-rule">Læst (traust!)</div></div>`;
    return `<div id="tr-${cid}-${t.id}" onclick="openHelp('${t.help}')" class="trait-card ${t.kind} ${highlightIds.includes(t.id) ? 'will-trigger' : ''}" title="Smelltu fyrir útskýringu"><div class="t-code px">${t.code}</div><div class="t-rule">${t.rule}</div></div>`;
  }).join('');
  const o5Id = cid === 'dlg-traits' ? 'dlg-ocean5' : 'tbl-ocean5';
  const o5El = document.getElementById(o5Id);
  if (o5El) {
    const tips = {
      O: 'O (Víðsýni): Mið → +4 aukastig á aðlöguð spil þegar staðfest',
      C: 'C (Samviskusemi): Hátt → Skipulag gefur ×1.5 á næsta spil!',
      E: 'E (Úthverfa): Lágt → Einveruspil gefa +10!',
      A: 'A (Samvinnuþýði): Mið → +1 auka Traust í góðum samtölum',
      N: 'N (Næmi): Mið → -4% vægari ógnaráhrif í lok lotu'
    };
    o5El.innerHTML = ['O','C','E','A','N'].map(k => {
      const rev = S.oceanRev[k];
      const shown = rev ? S.oceanTrue[k] : (S.guessOcean[k] ? `${S.guessOcean[k]}?` : '?');
      const isActiveCard = (k === 'C' || k === 'E') && rev;
      return `<div onclick="openHelp('ocean')" class="o5-pill ${rev ? 'rev' : ''} ${isActiveCard ? 'hi' : ''}" title="${rev ? tips[k] : `OCEAN ${k}: Óstaðfest (þitt val: ${S.guessOcean[k] || 'ekkert'})`}">${k}: ${shown}</div>`;
    }).join('');
  }
}

// 10. DIALOGUE & HIDDEN-DECKBUILDER ASSESSMENT ENGINE
function renderDlg(skipHist = false) {
  renderTraits('dlg-traits');
  drawClientPortrait(document.getElementById('dlg-port-left'), S.mood, false);
  const ageLbl = `${ACTIVE_CLIENT.name.toUpperCase()} • ${ACTIVE_CLIENT.age} ÁRA`;
  const ageMob = document.getElementById('dlg-client-age-mob'); if (ageMob) ageMob.textContent = ageLbl;
  const agePc = document.getElementById('dlg-client-age-pc'); if (agePc) agePc.textContent = ageLbl;
  const pLeft = document.getElementById('dlg-pwrap-left'), pRight = document.getElementById('dlg-pwrap-right');
  pLeft.classList.remove('bounce', 'dim'); pRight.classList.remove('bounce', 'dim'); void pLeft.offsetWidth;

  if (S.showGylfi) {
    pRight.classList.remove('hidden'); drawSecondaryPortrait(document.getElementById('dlg-port-right'));
    if (S.dlgSpeakerCls === 'gylfi') { pRight.classList.add('bounce'); pLeft.classList.add('dim'); }
    else { pLeft.classList.add('bounce'); pRight.classList.add('dim'); }
  } else { pRight.classList.add('hidden'); pLeft.classList.add('bounce'); }

  const sp = document.getElementById('dlg-speaker');
  sp.textContent = S.dlgSpeaker; sp.className = `speaker-pill px ${S.dlgSpeakerCls}`;
  document.getElementById('dlg-trust').textContent = `Traust: ${S.trust}%`;
  const mobTrust = document.getElementById('dlg-trust-mob');
  if (mobTrust) mobTrust.textContent = `Traust: ${S.trust}%`;
  document.getElementById('dlg-text').textContent = S.dlgText;

  const fbEl = document.getElementById('dlg-fb');
  if (S.dlgFb) { fbEl.textContent = S.dlgFb.text; fbEl.className = `dlg-feedback ${S.dlgFb.kind}`; }
  else fbEl.classList.add('hidden');

  const cluesEl = document.getElementById('dlg-clues'), dedEl = document.getElementById('dlg-deduce'), chEl = document.getElementById('dlg-choices');
  dedEl.classList.add('hidden');
  const inDeduce = (S.phase === 'init_dlg' && S.interviewSub === 'deduce') || (S.phase === 'fu_dlg' && S.fuSub === 'deduce');
  document.body.classList.toggle('in-deduce', inDeduce);
  if (!inDeduce && typeof redrawActiveScenes === 'function') redrawActiveScenes(false);

  const mobClueBtn = document.getElementById('btn-mob-clues');
  if (S.clues.length) {
    cluesEl.classList.remove('hidden');
    cluesEl.innerHTML = `<div class="px" style="font-size:10px; color:var(--teal); margin-bottom:4px;">ATHUGASEMDIR ÚR VIÐTÖLUM (${S.clues.length}):</div>` +
      S.clues.map(c => `<div class="clue-item">${c}</div>`).join('');
    if (mobClueBtn) { mobClueBtn.classList.remove('hidden'); mobClueBtn.textContent = `SJÚKRASKRÁ (${S.clues.length})`; }
  } else {
    cluesEl.classList.add('hidden');
    if (mobClueBtn) { mobClueBtn.classList.remove('hidden'); mobClueBtn.textContent = 'SJÚKRASKRÁ'; }
  }

  const activeQ = getActiveQ();

  if (S.phase === 'init_dlg') {
    if (S.interviewSub === 'reply_q' && activeQ) {
      const order = (S.activeReplyOrder && S.activeReplyOrder.length === activeQ.replies.length) ? S.activeReplyOrder : activeQ.replies.map((_, i) => i);
      chEl.innerHTML = `<div class="reply-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:12.5px; color:var(--accent); font-weight:800;">↳ Svara ${clientName('dat')} (sama umræða — veldu 1 af 4):</span>
          <button onclick="cheatPickBestReply()" class="dev-quick-btn" title="Prófunartakki: velur réttasta svarið">⚡ Rétt svar</button>
        </div>
        ${order.map(origIdx => `<button onclick="answerInterviewReply(${origIdx})" class="choice-btn reply-opt">${activeQ.replies[origIdx].label}</button>`).join('')}
      </div>`;
    } else if (S.interviewSub === 'deduce') {
      renderDeductionPanel(false);
      if (S.diagConfirmed) {
        chEl.innerHTML = `<button onclick="openCopmScreen('pick')" class="choice-btn gold px" style="font-size:14px; padding:12px;">🎯 VELJA 1. COPM-MARKMIÐ &amp; HEFJA DAG 1 ▶</button>`;
      } else {
        chEl.innerHTML = `<button onclick="setInterviewSub('qa')" class="choice-btn">◀ Til baka í viðtalsspurningar</button>`;
      }
    } else {
      const askedCount = S.askedIds.length;
      let html = `<div style="font-size:12.5px; color:var(--muted);">Veldu spurningar í fyrsta viðtali til að kynnast ${clientName('dat')}:</div>`;
      html += INTERVIEW_QS.map(q => {
        const asked = S.askedIds.includes(q.id);
        const solved = S.solvedIds.includes(q.id);
        const cls = asked ? 'asked' : '';
        const pre = solved ? '✓ ' : asked ? '• ' : '💬 ';
        return `<button onclick="askInitQ('${q.id}')" class="choice-btn ${cls}" ${asked ? 'disabled' : ''}>${pre}${q.q}</button>`;
      }).join('');
      if (askedCount >= 2) {
        html += `<button onclick="setInterviewSub('deduce')" class="choice-btn gold">📋 SKRÁ OCEAN &amp; RIASEC MAT ▶</button>`;
      }
      chEl.innerHTML = html;
    }
    if (!skipHist) {
      pushHistory();
      if (S.interviewSub === 'deduce') maybeShowTutorial('deduce');
      else maybeShowTutorial('init_dlg');
    }
    return;
  }
  renderFollowUpScene(chEl);
  if (!skipHist) {
    pushHistory();
    if (S.fuSub === 'deduce') maybeShowTutorial('deduce');
    else maybeShowTutorial('fu_dlg');
  }
}

function askInitQ(qid) {
  const q = INTERVIEW_QS.find(x => x.id === qid); if (!q) return;
  if (S.askedIds.includes(qid)) return;
  S.mood = q.mood; S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age})`; S.dlgSpeakerCls = '';
  S.dlgText = q.a; S.dlgFb = null;
  S.askedIds.push(qid);
  S.activeQId = q.id;
  S.activeReplyOrder = shuffleReplyOrder(q.replies.length);
  S.interviewSub = 'reply_q';
  SFX.tap();
  renderDlg();
}

// 4-TIER ANSWER SYSTEM: very_wrong (-big trust + Vantraust curse), wrong (-small trust), good (+small trust, NO clue), best (+big trust + CLUE!)
function answerInterviewReply(idx) {
  const q = getActiveQ(); if (!q) return;
  const rep = q.replies[idx];
  const aBonus = (S.oceanRev.A && rep.trust > 0) ? 1 : 0;
  S.trust = Math.max(5, Math.min(100, S.trust + rep.trust + aBonus));
  S.mood = rep.mood; S.dlgText = rep.resp;

  if (rep.tier === 'best') {
    if (!S.solvedIds.includes(q.id)) {
      S.solvedIds.push(q.id);
      S.clues.push(q.clue);
    }
    S.missedIds = S.missedIds.filter(id => id !== q.id);
    const triggeredCore = q.unlocksCoreProject && !S.coreProjectUnlocked;
    S.dlgFb = { kind: 'pos', text: `${rep.fb}${aBonus ? ' (+1 A:Mið)' : ''} • 📝 Athugasemd skráð!${triggeredCore ? ' • ✨ Kjarnaverkefni opnað!' : ''}` };
    SFX.trait(1);
    if (triggeredCore) {
      unlockCoreProject(false);
    }
  } else if (rep.tier === 'good') {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    S.dlgFb = { kind: 'pos', text: `${rep.fb}${aBonus ? ' (+1 A:Mið)' : ''}` };
    SFX.tap();
  } else if (rep.tier === 'very_wrong') {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    if (S.deck.length > 0) S.deck.push({ uid: `cur_dis_${Date.now()}`, id: 'curse_distrust', adapted: false });
    else S.pendingCurses.push('curse_distrust');
    S.dlgFb = { kind: 'neg', text: `${rep.fb} • ⚠️ Vantraust myndaðist í meðferðarsambandinu!` };
    SFX.crash();
  } else {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    S.dlgFb = { kind: 'neg', text: rep.fb };
    SFX.crash();
  }

  S.activeQId = null;
  if (S.phase === 'fu_dlg') S.fuSub = 'retry_list';
  else S.interviewSub = 'qa';
  renderDlg();
}

function setInterviewSub(sub) { S.interviewSub = sub; S.dlgFb = null; S.deduceAttempted = false; SFX.tap(); renderDlg(); }

function getMissingDiagnosisItems() {
  const missingOcean = ['O','C','E','A','N'].filter(k => !S.guessOcean[k]);
  const missingRiasec = Math.max(0, 2 - (S.guessRiasec ? S.guessRiasec.length : 0));
  return { missingOcean, missingRiasec, ok: missingOcean.length === 0 && missingRiasec === 0 };
}

// Stuttar, markvissar útskýringar fyrir ?-takka á klíníska matsblaðinu (OCEAN & RIASEC)
const CLIPBOARD_HELP = {
  ocean: {
    tag: 'STUÐNINGSTÆKI • PERSÓNULEIKI',
    title: 'OCEAN — Hvað er það og af hverju?',
    text: 'OCEAN (Big Five) lýsir 5 grunneiginleikum persónuleika. Iðjuþjálfinn notar það sem stuðningsverkfæri ofan á MOHO til að meta hvers konar skipulag, félagsskap og álag hentar skjólstæðingnum best.',
    bullets: [],
    game: '<strong>Á matsblaðinu:</strong> Smelltu á <strong>?</strong> við hvern einasta staf (O, C, E, A, N) til að sjá hvað hann þýðir. Valið þitt ræður hvaða verkefni passa í dagskrá skjólstæðingsins.'
  },
  riasec: {
    tag: 'STUÐNINGSTÆKI • ÁHUGASVIÐ',
    title: 'RIASEC — Hvað er það og af hverju?',
    text: 'RIASEC (Holland-áhugasvið) flokkar hvers konar viðfangsefni kveikja áhuga og innri drifkraft hjá fólki (t.d. verklegt, greinandi, listrænt eða félagslegt).',
    bullets: [
      '<strong>R – Verklegt:</strong> Handavinna, verkfæri, viðgerðir, útivera.',
      '<strong>I – Greinandi:</strong> Rannsaka, skilja hvernig hlutir virka, þrautir.',
      '<strong>A – Listrænt:</strong> Sköpun, tónlist, teikning, hönnun.',
      '<strong>S – Félagslegt:</strong> Hjálpa, kenna, vinna með fólki.',
      '<strong>E – Frumkvæði:</strong> Stjórna, leiða, sannfæra.',
      '<strong>C – Skipulag:</strong> Kerfi, gátlistar, nákvæm skráning.'
    ],
    game: '<strong>Af hverju hér?</strong> Þegar verkefni hitta á 2 helstu áhugasvið skjólstæðingsins vex vilji og árangur miklu hraðar!'
  },
  O: {
    tag: 'OCEAN • O',
    title: 'O – Víðsýni (Openness)',
    text: 'Mælir hversu opin manneskjan er fyrir nýjum hugmyndum, skapandi tilraunum og breytingum á venjum.',
    bullets: [
      '<strong>Lágt:</strong> Kýs kunnuglegt, hagnýtt og beint að efninu.',
      '<strong>Mið:</strong> Tekur nýjungum ef þær eru hagnýtar og skýrar.',
      '<strong>Hátt:</strong> Forvitin, hugmyndarík og elskar að prófa nýjar leiðir.'
    ],
    game: '<strong>Vísbending í viðtali:</strong> Hlustaðu eftir hvort skjólstæðingur vilji prófa nýtt eða halda sig við traustar, kunnuglegar lausnir.'
  },
  C: {
    tag: 'OCEAN • C',
    title: 'C – Samviskusemi (Conscientiousness)',
    text: 'Mælir þörf fyrir skipulag, röð og reglu, nákvæmni og að klára verkefni samviskusamlega.',
    bullets: [
      '<strong>Lágt:</strong> Kýs frelsi og sveigjanleika fremur en stífa ramma.',
      '<strong>Mið:</strong> Jafnvægi milli skipulags og sveigjanleika.',
      '<strong>Hátt:</strong> Elskar skýra röð, gátlista og verður stopp í óreiðu.'
    ],
    game: '<strong>Vísbending í viðtali:</strong> Nefnir manneskjan óreiðu, gátlista, nákvæmni eða að allt þurfi að vera á sínum stað?'
  },
  E: {
    tag: 'OCEAN • E',
    title: 'E – Úthverfa (Extraversion)',
    text: 'Mælir hvort manneskjan fær orku í félagsskap og fjöri eða þarf ró og einveru til að hlaða batteríin.',
    bullets: [
      '<strong>Lágt (Innhverf):</strong> Hleður í einveru og ró — þreytist hratt í margmenni og hávaða.',
      '<strong>Mið:</strong> Nýtur hóflegrar samveru en þarf hvíld inn á milli.',
      '<strong>Hátt (Úthverf):</strong> Fær orku af fólki, hópverkefnum og spjalli.'
    ],
    game: '<strong>Vísbending í viðtali:</strong> Hvernig talar skjólstæðingur um hópa, kaffihús, rólegheit eða að vinna einn?'
  },
  A: {
    tag: 'OCEAN • A',
    title: 'A – Samvinnuþýði (Agreeableness)',
    text: 'Mælir hlýju, traust, tillitssemi og hversu auðveldlega manneskjan mætir öðrum á miðri leið.',
    bullets: [
      '<strong>Lágt:</strong> Beinskeytt, efasemdargjörn og ver sín mörk fast.',
      '<strong>Mið:</strong> Sanngjörn og samvinnufús ef hún finnur virðingu.',
      '<strong>Hátt:</strong> Mjög tillitssöm, forðast árekstra og vill þóknast öðrum.'
    ],
    game: '<strong>Vísbending í viðtali:</strong> Hvernig bregst hún við kröfum frá öðrum og samstarfi við þig?'
  },
  N: {
    tag: 'OCEAN • N',
    title: 'N – Næmi (Neuroticism)',
    text: 'Mælir hversu næm manneskjan er fyrir streitu, kvíða, áhyggjum og ytri pressu.',
    bullets: [
      '<strong>Lágt:</strong> Mjög róleg undir álagi og lætur lítið slá sig út af laginu.',
      '<strong>Mið:</strong> Finna fyrir streitu undir raunverulegri pressu en ná jafnvægi.',
      '<strong>Hátt:</strong> Mikill kvíði, ofhugsun og áhyggjur þegar eitthvað fer úrskeiðis.'
    ],
    game: '<strong>Vísbending í viðtali:</strong> Hvernig lýsir hún svefni, áhyggjum, skömm eða streitu?'
  }
};

function openClipboardHelp(key) {
  const g = CLIPBOARD_HELP[key];
  if (!g) { openHelp(key); return; }
  document.getElementById('help-tag').textContent = g.tag;
  document.getElementById('help-title').textContent = g.title;
  document.getElementById('help-text').textContent = g.text;
  const bEl = document.getElementById('help-bullets');
  if (g.bullets && g.bullets.length) {
    bEl.innerHTML = g.bullets.map(b => `<li>${b}</li>`).join('');
    bEl.classList.remove('hidden');
  } else {
    bEl.classList.add('hidden');
  }
  document.getElementById('help-game').innerHTML = g.game;
  document.getElementById('help-pop').classList.remove('hidden');
  SFX.tap();
}

// HIDDEN DECKBUILDER: Looks purely like a clinical OCEAN & RIASEC assessment (vertical A4 Clipboard!)
function renderDeductionPanel(isFollowUp = false) {
  const el = document.getElementById('dlg-deduce'); el.classList.remove('hidden');
  const lockedForDay = isFollowUp ? (S.fuDiagDoneDay >= S.day || allDiagConfirmed()) : S.diagConfirmed;
  const oceanDefs = [
    { k:'O', n:'Víðsýni', full:'Víðsýni' },
    { k:'C', n:'Samviskusemi', full:'Samviskusemi' },
    { k:'E', n:'Úthverfa', full:'Úthverfa' },
    { k:'A', n:'Samvinnuþýði', full:'Samvinnuþýði' },
    { k:'N', n:'Næmi', full:'Næmi' }
  ];
  const riasecList = [
    { k:'R', n:'R Verklegt' }, { k:'I', n:'I Greinandi' }, { k:'A', n:'A Listrænt' },
    { k:'S', n:'S Félagslegt' }, { k:'E', n:'E Frumkvæði' }, { k:'C', n:'C Skipulag' }
  ];
  const miss = getMissingDiagnosisItems();
  const missingParts = [];
  if (miss.missingOcean.length) missingParts.push(`OCEAN: ${miss.missingOcean.join(', ')}`);
  if (miss.missingRiasec > 0) missingParts.push(`${miss.missingRiasec} RIASEC (${S.guessRiasec.length}/2 valin)`);
  const btnText = miss.ok ? '✓ STAÐFESTA MAT' : `✓ STAÐFESTA MAT (vantar: ${missingParts.join(' & ')})`;

  el.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:7px; border-bottom:3px solid var(--ink-black); padding-bottom:5px;">
      <div class="px" style="font-size:12px; color:var(--paper-ink);">${isFollowUp ? 'UPPFÆRA KLÍNÍSKT MAT' : 'KLÍNÍSKT MATSBLAÐ'}</div>
      <div style="display:flex; gap:5px; align-items:center;">
        ${!lockedForDay ? `<button onclick="cheatFillCorrectDiag(${isFollowUp})" class="dev-quick-btn" title="Prófunartakki: velur öll réttu svörin">Rétt mat</button>` : ''}
        <span class="mono" style="background:var(--ink-black); color:var(--brass-hi); padding:1px 6px; font-size:9.5px;">OT-04</span>
      </div>
    </div>

    <div class="clip-sec-head mono">
      <span>OCEAN • PERSÓNULEIKAPROFÍLL (5)</span>
      <button onclick="openClipboardHelp('ocean')" class="q-help q-mini" title="Hvað er OCEAN og af hverju?">?</button>
    </div>

    <div>
      ${oceanDefs.map(o => {
        const rev = S.oceanRev[o.k], tv = S.oceanTrue[o.k], gv = S.guessOcean[o.k];
        const isMiss = !lockedForDay && S.deduceAttempted && !gv;
        const dot = rev ? '<span class="ded-status-dot" style="color:var(--stamp-green);">✓</span>' : gv ? '<span class="ded-status-dot" style="color:var(--brass-lo);">✓</span>' : `<span class="ded-status-dot" style="color:${isMiss ? 'var(--stamp-red)' : 'var(--paper-muted)'};">•</span>`;
        return `<div class="deduce-row ${isMiss ? 'missing' : ''}">
          <span class="mono" style="font-weight:700; display:inline-flex; align-items:center; gap:3px;">
            ${dot}<strong>${o.k}</strong> ${o.full}
            <button onclick="openClipboardHelp('${o.k}')" class="q-help q-mini" title="Útskýring á ${o.k} (${o.full})">?</button>
          </span>
          <div class="deduce-btns">${['Lágt','Mið','Hátt'].map(v => {
            const isGreen = rev && v === tv;
            const isSel = !isGreen && gv === v;
            return `<button onclick="setDed('${o.k}','${v}')" class="dbtn ${isGreen ? 'ok' : isSel ? 'sel' : ''}" ${(rev || lockedForDay) ? 'disabled' : ''}>${v}</button>`;
          }).join('')}</div>
        </div>`;
      }).join('')}
    </div>

    <div class="clip-sec-head mono" style="margin-top:11px;">
      <span>${S.guessRiasec.length === 2 ? '✓ ' : ''}RIASEC • ÁHUGASVIÐ (${S.guessRiasec.length}/2)</span>
      <button onclick="openClipboardHelp('riasec')" class="q-help q-mini" title="Hvað er RIASEC og af hverju?">?</button>
    </div>

    <div class="deduce-row ${(!lockedForDay && S.deduceAttempted && miss.missingRiasec > 0) ? 'missing' : ''}" style="border-bottom:none; padding:4px 0 2px;">
      <div class="deduce-btns" style="display:grid; grid-template-columns: repeat(2, 1fr); gap:6px; width:100%;">
        ${riasecList.map(r => {
          const isGreen = S.riasecRev.includes(r.k);
          const isSel = !isGreen && S.guessRiasec.includes(r.k);
          return `<button onclick="toggleRiasec('${r.k}')" class="dbtn ${isGreen ? 'ok' : isSel ? 'sel' : ''}" style="padding:7px 7px; text-align:left;" ${(isGreen || lockedForDay) ? 'disabled' : ''}>${isGreen || isSel ? '✓ ' : ''}${r.n}</button>`;
        }).join('')}
      </div>
    </div>

    ${(!lockedForDay && S.deduceAttempted && !miss.ok) ? `<div class="ded-err-box">Vantar að velja: <strong>${missingParts.join(' og ')}</strong>.</div>` : ''}
    ${!lockedForDay ? `<button onclick="confirmDiagnosis(${isFollowUp})" class="cta-brass ${miss.ok ? '' : 'incomplete'}" style="margin-top:11px;">${btnText}</button>` : ''}
  `;
}

function setDed(k, v) {
  const isFu = S.phase === 'fu_dlg';
  if (S.oceanRev[k] || (!isFu && S.diagConfirmed) || (isFu && S.fuDiagDoneDay >= S.day)) return;
  S.guessOcean[k] = v; SFX.tap(); renderDeductionPanel(isFu);
}

// DEV QUICK-FILL HELPERS (For fast review/testing!)
function cheatPickBestReply() {
  const q = getActiveQ(); if (!q) return;
  const bestIdx = q.replies.findIndex(r => r.tier === 'best');
  if (bestIdx >= 0) answerInterviewReply(bestIdx);
}
function cheatPickBestFu() {
  const sc = getFuScript(); if (!sc || !sc.choices) return;
  let bestIdx = 0, bestVal = -999;
  sc.choices.forEach((c, i) => {
    const score = (c.trust || 0) + (c.vol || 0) + (c.env || 0) + (c.pat || 0) + (c.finishGrad ? 100 : 0);
    if (score > bestVal) { bestVal = score; bestIdx = i; }
  });
  pickFuChoice(bestIdx);
}
function cheatFillCorrectDiag(isFollowUp) {
  ['O','C','E','A','N'].forEach(k => { S.guessOcean[k] = S.oceanTrue[k]; });
  S.guessRiasec = [...ACTIVE_CLIENT.trueRiasec];
  confirmDiagnosis(isFollowUp);
}
function openCluesPopup() {
  if (!S.clues.length) return;
  document.getElementById('help-tag').textContent = 'ATHUGASEMDIR ÚR VIÐTÖLUM';
  document.getElementById('help-title').textContent = `📝 Vísbendingar um ${ACTIVE_CLIENT.name} (${S.clues.length})`;
  document.getElementById('help-text').textContent = 'Notaðu þessar athugasemdir til að meta OCEAN og RIASEC:';
  const bEl = document.getElementById('help-bullets');
  bEl.innerHTML = S.clues.map(c => `<li>${c}</li>`).join('');
  bEl.classList.remove('hidden');
  document.getElementById('help-game').innerHTML = 'Smelltu á <strong>Skil — loka</strong> til að halda áfram í matinu.';
  document.getElementById('help-pop').classList.remove('hidden');
  SFX.tap();
}

function toggleRiasec(letter) {
  const isFu = S.phase === 'fu_dlg';
  if (S.riasecRev.includes(letter) || (!isFu && S.diagConfirmed) || (isFu && S.fuDiagDoneDay >= S.day)) return;
  const idx = S.guessRiasec.indexOf(letter);
  if (idx >= 0) {
    S.guessRiasec.splice(idx, 1);
  } else if (S.guessRiasec.length < 2) {
    S.guessRiasec.push(letter);
  } else {
    const unconfIdx = S.guessRiasec.findIndex(l => !S.riasecRev.includes(l));
    if (unconfIdx >= 0) S.guessRiasec.splice(unconfIdx, 1, letter);
  }
  SFX.tap(); renderDeductionPanel(isFu);
}

function confirmDiagnosis(isFollowUp) {
  const miss = getMissingDiagnosisItems();
  if (!miss.ok) {
    S.deduceAttempted = true;
    const parts = [];
    if (miss.missingOcean.length) parts.push(`OCEAN: ${miss.missingOcean.join(', ')}`);
    if (miss.missingRiasec > 0) parts.push(`${miss.missingRiasec} RIASEC (${S.guessRiasec.length}/2)`);
    S.dlgFb = { kind:'neg', text:`⚠️ Vantar að velja: ${parts.join(' og ')}.` };
    SFX.crash();
    renderDlg(true);
    const firstMiss = document.querySelector('#dlg-deduce .deduce-row.missing');
    if (firstMiss && firstMiss.scrollIntoView) firstMiss.scrollIntoView({ behavior:'smooth', block:'center' });
    return;
  }
  S.deduceAttempted = false;

  let newHits = 0;
  ['O','C','E','A','N'].forEach(k => {
    if (!S.oceanRev[k] && S.guessOcean[k] === S.oceanTrue[k]) {
      S.oceanRev[k] = true; newHits++;
      if (k === 'C') S.traits.find(j => j.id === 'c_high').revealed = true;
      if (k === 'E') S.traits.find(j => j.id === 'e_low').revealed = true;
    }
  });
  S.guessRiasec.forEach(l => {
    if (ACTIVE_CLIENT.trueRiasec.includes(l) && !S.riasecRev.includes(l)) {
      S.riasecRev.push(l); newHits++;
    }
  });
  if (ACTIVE_CLIENT.trueRiasec.every(r => S.riasecRev.includes(r))) {
    S.traits.find(j => j.id === 'ri').revealed = true;
  }

  syncDeckFromDiagnosis(); // Silently updates deck behind the scenes!
  S.diagConfirmed = true;
  if (isFollowUp) S.fuDiagDoneDay = S.day;

  const totalGreen = Object.values(S.oceanRev).filter(Boolean).length + S.riasecRev.length;
  if (newHits > 0) { S.trust = Math.min(100, S.trust + newHits * 2); SFX.win(); }
  else SFX.tap();

  S.dlgFb = { kind: 'pos', text: `✓ Mat skráð (${totalGreen}/7 atriði staðfest í grænu).` };
  renderDlg();
}

// ============================================================================
// 11. FOLLOW-UP SCENES + SECOND-ROUND QUESTIONS + OT INTERVENTION CHOICES
// ============================================================================
function startFollowUpScene() {
  S.phase = 'fu_dlg'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.fuReactionText = ''; S.fuSub = null; S.dlgFb = null; S.showGylfi = false;
  const map = ACTIVE_CLIENT.followUpDayMap || {};
  S.fuScene = map[S.day] || map[7] || `day${S.day}`;
  if ((ACTIVE_CLIENT.phoneDays || []).includes(S.day)) SFX.phone();
  applyFollowUpLine(); render();
}

function getFuScript() { return ACTIVE_CLIENT.getFollowUpScene(S); }

function applyFollowUpLine() {
  const sc = getFuScript(), ln = sc.lines[Math.min(S.fuLineIdx, sc.lines.length - 1)];
  S.dlgSpeaker = ln.sp; S.dlgSpeakerCls = ln.cls || ''; S.showGylfi = !!ln.gylfi; S.mood = ln.mood || S.mood; S.dlgText = ln.text;
}

function getAvailableFollowUpQs() {
  const freshExtras = EXTRA_CLUE_QS.filter(q => q.unlockDay <= S.day && !S.askedIds.includes(q.id));
  const missedInitial = INTERVIEW_QS.filter(q => !S.solvedIds.includes(q.id) && !S.askedIds.includes(`fu_${S.day}_${q.id}`));
  return [...freshExtras, ...missedInitial];
}

function renderFollowUpScene(chEl) {
  const sc = getFuScript();
  if (S.fuChoiceDone) {
    S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age})`; S.dlgSpeakerCls = ''; S.showGylfi = false;
    const availQs = getAvailableFollowUpQs();
    const canRediagnose = !allDiagConfirmed() && S.fuDiagDoneDay < S.day;
    const activeQ = getActiveQ();

    if (S.fuSub === 'retry_reply' && activeQ) {
      const order = (S.activeReplyOrder && S.activeReplyOrder.length === activeQ.replies.length) ? S.activeReplyOrder : activeQ.replies.map((_, i) => i);
      chEl.innerHTML = `<div class="reply-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:12.5px; color:var(--accent); font-weight:800;">↳ Svara ${clientName('dat')} (sama umræða — veldu 1 af 4):</span>
          <button onclick="cheatPickBestReply()" class="dev-quick-btn" title="Prófunartakki: velur réttasta svarið">⚡ Rétt svar</button>
        </div>
        ${order.map(origIdx => `<button onclick="answerInterviewReply(${origIdx})" class="choice-btn reply-opt">${activeQ.replies[origIdx].label}</button>`).join('')}
      </div>`;
      return;
    }
    if (S.fuSub === 'deduce') {
      renderDeductionPanel(true);
      chEl.innerHTML = `<button onclick="startNextDay()" class="choice-btn gold px" style="padding:12px;">☀️ HEFJA DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶</button>`;
      return;
    }
    if (S.fuSub === 'retry_list') {
      let html = `<div style="font-size:12.5px; color:var(--muted);">Framhaldsviðtal — veldu spurningu og endurskoðaðu svo klínískt mat þitt:</div>`;
      html += availQs.slice(0, 3).map(q => `<button onclick="askFollowUpClueQ('${q.id}')" class="choice-btn">💬 ${q.q}</button>`).join('');
      if (canRediagnose) {
        html += `<button onclick="S.fuSub='deduce'; S.dlgFb=null; renderDlg();" class="choice-btn teal">📋 Endurskoða OCEAN &amp; RIASEC mat ▶</button>`;
      }
      html += `<button onclick="startNextDay()" class="choice-btn gold">☀️ LJÚKA DEGI &amp; HEFJA DAG ${S.day + 1} ▶</button>`;
      chEl.innerHTML = html;
      return;
    }

    document.getElementById('dlg-text').textContent = S.fuReactionText;
    const isRelapse = S.lastOutcome === 'relapse';
    const hasCurses = S.deck.some(d => CARDS[d.id].type === 'curse');
    const canInterview = availQs.length > 0 || canRediagnose;
    if (isRelapse) {
      let html = `<div class="int-section-head" style="color:#fb7185;">⚠️ Vegna bakslags í dag lokast aðlögun og OSA — þú þarft að hlusta aftur og endurskoða matið:</div>`;
      if (canInterview) {
        html += `<button onclick="S.fuSub='retry_list'; S.dlgFb=null; S.dlgText='„Okei… ef þú ætlar í alvörunni að hlusta núna, hvað viltu vita?“'; renderDlg();" class="choice-btn teal">
          💬 Kafa dýpra í samtal &amp; endurskoða mat ▶
          <span class="choice-sub">Ræða nánar við ${clientName('acc')} og laga persónuleika- og áhugasviðsmat fyrir morgundaginn.</span>
        </button>`;
      } else {
        html += `<button onclick="startNextDay()" class="choice-btn gold">☀️ HEFJA DAG ${S.day + 1} (Allt mat þegar staðfest) ▶</button>`;
      }
      html += `
        <button class="choice-btn" disabled>🔒 Aðlaga aðstæður &amp; vinnulag (Lokað eftir bakslag)</button>
        <button class="choice-btn" disabled>🔒 Forgangsraða &amp; ryðja hindrun úr vegi (Lokað eftir bakslag)</button>
      `;
      chEl.innerHTML = html;
      return;
    }
    const hasPreventative = S.trust >= 75 && ACTIVE_CLIENT.relapseScenarios.some(sc => {
      const bestOpt = sc.options.find(o => o.tier === 'best');
      return bestOpt && bestOpt.cardId && !S.deck.some(d => d.id === bestOpt.cardId);
    });
    let html = `<div class="int-section-head">Tíminn á Færibandinu er naumur — veldu einn hlut til að vinna í fyrir morgundaginn:</div>`;
    if (hasPreventative) {
      html += `<button onclick="grantPreventativeCoping()" class="choice-btn teal">
        🧰 Semja um fyrirbyggjandi bjargráð (Hátt Traust ≥ 75%!) ▶
        <span class="choice-sub">${ACTIVE_CLIENT.name} treystir þér — setjið upp persónulegt bjargráð &amp; 0⚡ bjargráðaspil án þess að bíða eftir bakslagi!</span>
      </button>`;
    }
    if (canInterview) {
      html += `<button onclick="S.fuSub='retry_list'; S.dlgFb=null; S.dlgText='„Hvað viltu ræða nánar við mig í dag? Ég er alveg til í að svara.“'; renderDlg();" class="choice-btn teal">
        💬 Kafa dýpra í samtal &amp; endurskoða mat ▶
        <span class="choice-sub">Ræða nánar um daglegt líf og endurmeta persónuleika og áhugasvið ${clientName('gen')}.</span>
      </button>`;
    }
    html += `
      <button onclick="openWs('adapt')" class="choice-btn gold">
        🔧 Aðlaga aðstæður &amp; vinnulag (Umhverfisaðlögun) ▶
        <span class="choice-sub">Breyta umhverfi eða stigbreyta verkefni svo morgundagurinn reyni minna á.</span>
      </button>
      <button onclick="openWs('burn')" class="choice-btn crimson" ${hasCurses ? '' : 'disabled'}>
        🧭 Forgangsraða &amp; ryðja hindrun úr vegi (OSA) ▶
        <span class="choice-sub">${hasCurses ? `Fara yfir með ${clientName('dat')} hvað stendur helst í vegi fyrir honum/henni og losa um það.` : 'Engar virkar hindranir skráðar í augnablikinu.'}</span>
      </button>
    `;
    chEl.innerHTML = html;
    return;
  }
  if (S.fuLineIdx < sc.lines.length - 1) chEl.innerHTML = `<button onclick="nextFuLine()" class="choice-btn gold">ÁFRAM (${S.fuLineIdx + 1}/${sc.lines.length}) ▶</button>`;
  else chEl.innerHTML = (sc.choices.length > 1 ? `<button onclick="cheatPickBestFu()" class="dev-quick-btn" title="Prófunartakki: velur besta svarið">⚡ Rétt svar</button>` : '') +
    sc.choices.map((ch, idx) => `<button onclick="pickFuChoice(${idx})" class="choice-btn ${ch.gold ? 'gold' : ''}">${ch.label}</button>`).join('');
}

function askFollowUpClueQ(qid) {
  const q = [...EXTRA_CLUE_QS, ...INTERVIEW_QS].find(x => x.id === qid); if (!q) return;
  if (!S.askedIds.includes(qid)) S.askedIds.push(qid);
  else S.askedIds.push(`fu_${S.day}_${qid}`);
  S.mood = q.mood; S.dlgText = q.a; S.dlgFb = null;
  S.activeQId = q.id; S.activeReplyOrder = shuffleReplyOrder(q.replies.length); S.fuSub = 'retry_reply';
  SFX.tap(); renderDlg();
}
function nextFuLine() { S.fuLineIdx++; const ln = getFuScript().lines[S.fuLineIdx]; if (ln.cls === 'gylfi') SFX.phone(); else SFX.tap(); applyFollowUpLine(); renderDlg(); }
function pickFuChoice(idx) {
  const ch = getFuScript().choices[idx];
  if (ch.finishGrad) { S.phase = 'end'; S.endResult = 'graduated'; SFX.win(); render(); return; }
  const aBonus = (S.oceanRev.A && (ch.trust || 0) > 0) ? 1 : 0;
  const trustDelta = (ch.trust || 0) + aBonus;
  S.trust = Math.max(0, Math.min(100, S.trust + trustDelta));
  if (ch.vol) S.mohost.vol = Math.max(10, Math.min(100, S.mohost.vol + ch.vol));
  if (ch.env) S.mohost.env = Math.min(100, S.mohost.env + ch.env);
  if (ch.pat) S.mohost.pat = Math.min(100, S.mohost.pat + ch.pat);
  if (ch.mot) S.mohost.mot = Math.min(100, S.mohost.mot + ch.mot);
  if (ch.copm) S.copm = +(S.copm + ch.copm).toFixed(1);
  if (ch.unlockTraits) S.traits.forEach(t => t.locked = false);
  if (ch.addPressureCurse) S.deck.push({ uid:`press_${Date.now()}`, id:'curse_pressure', adapted:false });
  S.mood = ch.mood || 'thinking'; S.fuReactionText = ch.resp; S.fuChoiceDone = true;
  S.dlgFb = (ch.trust || 0) >= 0 ? { kind:'pos', text:`✓ +${trustDelta}% Traust${aBonus ? ' (þ.m.t. +1 A:Mið)' : ''}` } : { kind:'neg', text:`⚠️ ${ch.trust}% Traust!` };
  if ((ch.trust || 0) >= 0) SFX.trait(2); else SFX.crash();
  renderDlg();
}

