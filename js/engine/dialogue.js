// ============================================================================
// 9. MASTER RENDER & 10. VIÐTAL + MOHOST SKIMUN & MOHO ÁHUGALISTI
// ============================================================================
function render(skipHist = false) {
  if (typeof clearPhoneAutoTimer === 'function') clearPhoneAutoTimer();
  if (S.phase !== 'init_dlg' && S.phase !== 'fu_dlg' && S.phase !== 'crisis') TALBLODRUR.stoppa();
  if (S && S.phase !== 'end' && typeof stopPixelSunburst === 'function') {
    stopPixelSunburst(document.getElementById('end-sunburst'));
  }
  document.body.classList.remove('in-phone-chat');
  const efOn = S.phase === 'workshop' && !!(S.ef && S.ef.active);
  if (!efOn && typeof efStopTimers === 'function') efStopTimers();
  if (S.phase !== 'copm' && typeof STIGI !== 'undefined') STIGI.stoppa();
  ['scr-title', 'scr-referral', 'scr-email', 'scr-dlg', 'scr-tbl', 'scr-rew', 'scr-ef', 'scr-copm', 'scr-end'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
  document.body.classList.toggle('phase-table', S.phase === 'table');
  if (typeof closeNotesDrawer === 'function') closeNotesDrawer();
  const isPre = S.phase === 'title' || S.phase === 'referral';
  if (S.phase !== 'table') {
    document.body.removeAttribute('data-time');
    document.getElementById('danger-vignette')?.classList.remove('active');
    if (typeof closeSpotlightOutsideTable === 'function') closeSpotlightOutsideTable();
  }
  document.getElementById('deadline-pill').classList.toggle('hidden', isPre);
  document.getElementById('btn-ehr-top')?.classList.toggle('hidden', isPre);
  document.getElementById('btn-diff-top')?.classList.toggle('hidden', S.phase === 'title');
  if (typeof syncDifficultyUI === 'function') syncDifficultyUI();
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
    if (!skipHist) pushHistory();
    return;
  }

  const left = S.maxDays - S.day + 1;
  const dp = document.getElementById('deadline-pill');
  dp.textContent = `${left} D.`; dp.className = `deadline-pill px ${left <= 1 ? 'urgent' : ''}`;

  const memos = ACTIVE_CLIENT.memos(S.playerName, S);
  const curMemo = memos[Math.min(S.day - 1, memos.length - 1)];
  document.getElementById('boss-memo').textContent = curMemo;
  const mobMemo = document.getElementById('mob-memo-box');
  if (mobMemo) { mobMemo.textContent = curMemo; mobMemo.classList.remove('hidden'); }
  document.body.classList.remove('in-deduce');

  const labels = {
    init_dlg:`DAGUR ${S.day} • 1. VIÐTAL`,
    email:`DAGUR ${S.day} • MORGUNPÓSTUR`,
    copm:`DAGUR ${S.day} • COPM MAT`,
    table:`DAGUR ${S.day} • BORÐ`,
    reward:`DAGUR ${S.day} • UPPGJÖR`,
    fu_dlg:`DAGUR ${S.day} • KVÖLDSAMTAL`,
    workshop:`DAGUR ${S.day} • EFLING`,
    crisis:`🚨 KRÍSUSAMTAL`,
    end:`NIÐURSTAÐA`
  };
  document.getElementById('phase-lbl').textContent = labels[S.phase] || 'FÆRIBANDIÐ';

  if (S.phase === 'init_dlg' || S.phase === 'fu_dlg') { document.getElementById('scr-dlg').classList.remove('hidden'); renderDlg(skipHist); return; }
  else if (S.phase === 'email') { document.getElementById('scr-email').classList.remove('hidden'); renderMorningEmail(); if (!skipHist) maybeShowTutorial('email'); }
  else if (S.phase === 'copm') { document.getElementById('scr-copm').classList.remove('hidden'); renderCopmScreen(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); if (!skipHist && S.copmMode === 'reassess') maybeShowTutorial('copm'); }
  else if (S.phase === 'table') { document.getElementById('scr-tbl').classList.remove('hidden'); renderTable(); if (!skipHist) maybeShowTutorial('table'); }
  else if (S.phase === 'reward') { document.getElementById('scr-rew').classList.remove('hidden'); renderReward(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); if (!skipHist) maybeShowTutorial('reward'); }
  else if (S.phase === 'workshop' && efOn) { document.getElementById('scr-ef').classList.remove('hidden'); efRender(skipHist); if (!skipHist && S.ef.stage === 'val') maybeShowTutorial('workshop'); }
  else if (S.phase === 'crisis') { document.getElementById('scr-dlg').classList.remove('hidden'); renderCrisisScreen(); if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false); }
  else if (S.phase === 'end') { document.getElementById('scr-end').classList.remove('hidden'); renderEnd(); }
  if (!skipHist) pushHistory();
}

function renderTraits(cid, highlightIds = []) {
  const el = document.getElementById(cid);
  if (!el) return;
  el.innerHTML = S.traits.map(t => {
    if (!t.revealed) return `<div id="tr-${cid}-${t.id}" onclick="openHelp('${t.help}')" class="trait-card mystery" title="Smelltu fyrir útskýringu"><div class="t-code px">? ? ?</div><div class="t-rule">Greindu í viðtali</div></div>`;
    if (t.locked) return `<div id="tr-${cid}-${t.id}" onclick="openHelp('einkenniskort')" class="trait-card locked"><div class="t-code px">🔒 ${t.code}</div><div class="t-rule">Læst (traust!)</div></div>`;
    return `<div id="tr-${cid}-${t.id}" onclick="openHelp('${t.help}')" class="trait-card ${t.kind} ${highlightIds.includes(t.id) ? 'will-trigger' : ''}" title="Smelltu fyrir útskýringu"><div class="t-code px">${t.code}</div><div class="t-rule">${t.rule}</div></div>`;
  }).join('');
}

// ============================================================================
// 10. DIALOGUE & MOHOST + ÁHUGALISTI ASSESSMENT ENGINE
// ============================================================================
function renderDlg(skipHist = false) {
  renderTraits('dlg-traits');
  drawClientPortrait(document.getElementById('dlg-port-left'), S.mood, false);
  const ageLbl = `${ACTIVE_CLIENT.name.toUpperCase()} • ${ACTIVE_CLIENT.age} ÁRA`;
  const ageMob = document.getElementById('dlg-client-age-mob'); if (ageMob) ageMob.textContent = ageLbl;
  const agePc = document.getElementById('dlg-client-age-pc'); if (agePc) agePc.textContent = ageLbl;
  const pLeft = document.getElementById('dlg-pwrap-left'), pRight = document.getElementById('dlg-pwrap-right');
  pLeft.classList.remove('bounce', 'dim'); pRight.classList.remove('bounce', 'dim'); void pLeft.offsetWidth;

  if (S.showPeer) {
    pRight.classList.remove('hidden'); drawSecondaryPortrait(document.getElementById('dlg-port-right'));
    const pcHead = document.getElementById('dlg-phone-call-head');
    if (pcHead) pcHead.textContent = `📞 ${S.phonePeerName || 'SÍMTAL'}`;
    if (S.dlgSpeakerCls === 'peer') { pRight.classList.add('bounce'); pLeft.classList.add('dim'); }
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
    if (typeof renderPhoneChatIfActive === 'function') renderPhoneChatIfActive();
    if (S.interviewSub === 'reply_q' && activeQ) {
      const order = (S.activeReplyOrder && S.activeReplyOrder.length === activeQ.replies.length) ? S.activeReplyOrder : activeQ.replies.map((_, i) => i);
      chEl.innerHTML = `<div class="reply-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:12.5px; color:var(--accent); font-weight:800;">↳ Svara ${clientName('dat')} (veldu 1 af 4):</span>
          <button onclick="cheatPickBestReply()" class="dev-quick-btn" title="Prófunartakki: velur besta svarið">⚡ Rétt svar</button>
        </div>
        ${order.map(origIdx => `<button onclick="answerInterviewReply(${origIdx})" class="choice-btn reply-opt">${activeQ.replies[origIdx].label}</button>`).join('')}
      </div>`;
    } else if (S.interviewSub === 'deduce') {
      renderDeductionPanel(false);
      if (S.diagConfirmed) {
        chEl.innerHTML = `<button onclick="openCopmScreen('pick')" class="choice-btn gold px" style="font-size:14px; padding:12px;">🎯 ÁFRAM Í COPM MARKMIÐAVAL ▶</button>`;
      } else {
        chEl.innerHTML = `<button onclick="setInterviewSub('qa')" class="choice-btn">◀ Til baka í viðtalsspurningar</button>`;
      }
    } else {
      const askedCount = S.askedIds.length;
      const unaskedCount = INTERVIEW_QS.filter(q => !S.askedIds.includes(q.id)).length;
      let html = `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <span class="dlg-leid" style="font-size:12.5px; color:var(--muted);"><strong>Aðal-matsviðtal.</strong> Það sem þú lærir hér mun hjálpa þér að greina og meta þarfirnar ${efFornofn().hans}.</span>
        ${unaskedCount > 0 ? `<button onclick="cheatFinishInitInterview()" class="dev-quick-btn" title="Prófunartakki: svarar öllum spurningum rétt og fer á matsblaðið">⚡ Svara öllu rétt</button>` : ''}
      </div>`;
      html += INTERVIEW_QS.map(q => {
        const asked = S.askedIds.includes(q.id);
        const solved = S.solvedIds.includes(q.id);
        const cls = asked ? 'asked' : '';
        const pre = solved ? '✓ ' : asked ? '• ' : '💬 ';
        return `<button onclick="askInitQ('${q.id}')" class="choice-btn ${cls}" ${asked ? 'disabled' : ''}>${pre}${q.q}</button>`;
      }).join('');
      if (askedCount >= 2) {
        html += `<button onclick="setInterviewSub('deduce')" class="choice-btn gold">📋 SKRÁ MOHOST &amp; ÁHUGALISTA ▶</button>`;
      }
      chEl.innerHTML = html;
    }
    TALBLODRUR.render(skipHist);
    if (!skipHist) {
      pushHistory();
      if (S.interviewSub === 'deduce') maybeShowTutorial('deduce');
      else maybeShowTutorial('init_dlg');
    }
    return;
  }
  renderFollowUpScene(chEl);
  renderPhoneChatIfActive();
  TALBLODRUR.render(skipHist);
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

function syncRevealedTraitsFromDiag() {
  if (!S || !S.traits) return;
  const tInt = S.traits.find(t => t.id === 'interests');
  if (tInt && (ACTIVE_CLIENT.trueInterests || []).every(i => S.interestsRev.includes(i))) tInt.revealed = true;
  const tVal = S.traits.find(t => t.id === 'value');
  if (tVal && (S.valueRev || (S.mohostRev && S.mohostRev.vol && S.coreProjectUnlocked))) tVal.revealed = true;
  const tRol = S.traits.find(t => t.id === 'role');
  if (tRol && (S.roleRev || (S.mohostRev && S.mohostRev.pat && S.interestsRev.length >= 1))) tRol.revealed = true;
}

// Afhjúpar Gildi & Hlutverk (Vilji + Vanamynstur) þegar spilari hlustar vel í viðtali (bæði í Nýliða- og Iðjuþjálfaham!)
function applyInterviewProfileReveals(reveals) {
  if (!Array.isArray(reveals) || !reveals.length) return [];
  const notes = [];
  const mp = (ACTIVE_CLIENT && ACTIVE_CLIENT.mohoProfile) || {};
  reveals.forEach(item => {
    if (!item || !item.type) return;
    if (item.type === 'value' && !S.valueRev) {
      S.valueRev = true;
      notes.push(`Gildi: ${(mp.value && mp.value.short) || 'staðfest'}`);
    } else if (item.type === 'role' && !S.roleRev) {
      S.roleRev = true;
      notes.push(`Hlutverk: ${(mp.role && mp.role.short) || ACTIVE_CLIENT.job}`);
    }
  });
  if (notes.length) syncRevealedTraitsFromDiag();
  return notes;
}

// Gagnadrifin sjálfvirk skráning í Nýliðaham (fyllir AÐEINS MOHOST-sviðin 6; spilari velur Áhugamál & Félagslegt umhverfi sjálfur!)
function applyNoviceReveals(reveals) {
  if (!isNoviceMode() || !Array.isArray(reveals) || !reveals.length) return [];
  const addedLabels = [];
  reveals.forEach(item => {
    if (!item || item.type !== 'mohost') return;
    if (item.key && S.mohostTrue[item.key]) {
      const band = mohostBand(S.mohostTrue[item.key]);
      S.guessMohost[item.key] = band;
      if (!S.mohostRev[item.key]) {
        S.mohostRev[item.key] = true;
        const dm = DOM_META[item.key];
        addedLabels.push(`${dm ? dm.short : item.key} (${band === 'AF' ? 'A/F' : 'R/I'})`);
      }
    }
  });
  if (addedLabels.length) {
    syncRevealedTraitsFromDiag();
  }
  return addedLabels;
}

// 4-TIER ANSWER SYSTEM + Therapeutic Use of Self + 'Efi' hindrance on very_wrong!
function answerInterviewReply(idx) {
  const q = getActiveQ(); if (!q) return;
  const rep = q.replies[idx];
  recordUseOfSelf(rep.tier);
  const uosBonus = (rep.tier === 'best' && S.useOfSelf.collaborative >= 3) ? 1 : 0;
  S.trust = Math.max(5, Math.min(100, S.trust + rep.trust + uosBonus));
  S.mood = rep.mood; S.dlgText = rep.resp;

  const profileNotes = (rep.tier === 'best' || rep.tier === 'good') ? applyInterviewProfileReveals(rep.reveals) : [];
  const autoFilled = (rep.tier === 'best' || rep.tier === 'good') ? applyNoviceReveals(rep.reveals) : [];
  const allAuto = [...profileNotes, ...autoFilled];
  const autoNote = allAuto.length ? ` • 📋 Skráð: ${allAuto.join(', ')}` : '';

  if (rep.tier === 'best') {
    if (!S.solvedIds.includes(q.id)) {
      S.solvedIds.push(q.id);
      S.clues.push(q.clue);
    }
    S.missedIds = S.missedIds.filter(id => id !== q.id);
    const reqAllBest = !!(ACTIVE_CLIENT && ACTIVE_CLIENT.coreUnlockRequireAllInterviewBest && S.phase === 'interview');
    const triggeredCore = !S.coreProjectUnlocked && (
      reqAllBest
        ? (INTERVIEW_QS.length > 0 && INTERVIEW_QS.every(iq => S.solvedIds.includes(iq.id)))
        : !!q.unlocksCoreProject
    );
    S.dlgFb = { kind: 'pos', text: `${rep.fb}${uosBonus ? ' (+1 Hlustun)' : ''} • 📝 Athugasemd skráð!${autoNote}${triggeredCore ? ' • ✨ Andleg vídd / Kjarnaverkefni opnað!' : ''}` };
    SFX.trait(1);
    if (triggeredCore) unlockCoreProject(false);
  } else if (rep.tier === 'good') {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    S.dlgFb = { kind: 'pos', text: `${rep.fb}${autoNote}` };
    if (autoFilled.length) SFX.trait(0); else SFX.tap();
  } else if (rep.tier === 'very_wrong') {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    if (S.deck.length > 0) S.deck.push({ uid: `cur_efi_${Date.now()}`, id: 'curse_efi', adapted: false });
    else S.pendingCurses.push('curse_efi');
    S.dlgFb = { kind: 'neg', text: `${rep.fb} • ⚠️ Hindrunin „Efi“ bætist í stokkinn!` };
    SFX.crash();
  } else {
    if (!S.missedIds.includes(q.id) && !S.solvedIds.includes(q.id)) S.missedIds.push(q.id);
    S.dlgFb = { kind: 'neg', text: rep.fb };
    SFX.crash();
  }

  S.activeQId = null;
  if (S.phase === 'fu_dlg') S.fuSub = 'retry_list';
  else S.interviewSub = 'qa';
  if (typeof checkAutoTrustCoreUnlock === 'function') checkAutoTrustCoreUnlock();
  renderDlg();
}

function setInterviewSub(sub) { S.interviewSub = sub; S.dlgFb = null; S.deduceAttempted = false; SFX.tap(); renderDlg(); }

// Stuttar, bókarnákvæmar ?-útskýringar á MOHOST & Áhugalista matsblaðinu
const CLIPBOARD_HELP = {
  mohost: {
    tag: 'MOHO SKIMUNARTÆKI • 6 SVIÐ (FAIR)',
    title: 'MOHOST — Skimun á 6 sviðum (R/I vs. A/F)',
    text: 'MOHOST (Model of Human Occupation Screening Tool, Parkinson et al.) mælir allar 4 stoðir MOHO (Vilja, Vanamynstur, Framkvæmdagetu og Umhverfi) á FAIR-kvarða. Á matsblaðinu meturðu upphafsstöðu hvers sviðs:',
    bullets: [
      '<strong>R/I • Hamlar / Hindrar (Restricts / Inhibits):</strong> Kemur í veg fyrir eða krefst mikillar fyrirhafnar (veikari styrkur á spilum í þessu sviði).',
      '<strong>A/F • Leyfir / Auðveldar (Allows / Facilitates):</strong> Styður eða auðveldar daglega þátttöku (fullur eða aukinn styrkur á spilum!).'
    ],
    game: '<strong>Í leiknum:</strong> Rétt mat afhjúpar <strong>styrk allra spila</strong> í því MOHOST-sviði á borðinu. Ef svið er rangt metið eða ómetið birtist styrkurinn sem <strong>★?</strong>!'
  },
  interests: {
    tag: 'MOHO • MODIFIED INTEREST CHECKLIST',
    title: 'MOHO Áhugalisti (5 flokkar) & Félagslegt umhverfi',
    text: 'Modified Interest Checklist (Kielhofner & Neville) kortleggur dagleg áhugamál í 5 flokkum (hluti af Vilja í MOHO), ásamt því hvaða félagslega umhverfi styður skjólstæðinginn best.',
    bullets: Object.values(INTEREST_META).map(m => `<strong>${m.icon} ${m.name}:</strong> ${m.desc}`),
    game: '<strong>Í leiknum:</strong> Þeir 2 áhugaflokkar sem þú velur ákveða <strong>hvaða iðjuspil fara í stokkinn</strong> — veljirðu rangt áhugamál færðu samt þau spil, en skjólstæðingurinn sýnir minni áhuga á þeim!'
  }
};

function openClipboardHelp(key) {
  const g = CLIPBOARD_HELP[key];
  if (!g) { openHelp(key); return; }
  document.getElementById('help-menu-view')?.classList.add('hidden');
  document.getElementById('help-detail-view')?.classList.remove('hidden');
  document.getElementById('btn-help-back')?.classList.add('hidden');
  const closeBtn = document.getElementById('btn-help-close');
  if (closeBtn) closeBtn.textContent = 'Skil — loka';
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

// KLÍNÍSKT MATSBLAÐ: 6 SVIÐ MOHOST (R/I/A/F eða ?) + 5 MOHO ÁHUGAFLOKKAR + FÉLAGSÞÖRF
function renderDeductionNotesSheet() {
  const sheet = document.getElementById('deduce-notes-sheet');
  if (!sheet) return;
  const clues = S.clues || [];
  const ref = ACTIVE_CLIENT.referral || {};
  const cluesHtml = clues.length
    ? clues.map(c => `<div class="ded-note-item">${c}</div>`).join('')
    : `<div class="ded-note-empty">Engar staðfestar athugasemdir ennþá — spurðu opinna spurninga í viðtalinu til að safna vísbendingum!</div>`;
  const isMobile = document.body.classList.contains('mobile-mode');
  sheet.innerHTML = `
    <details class="ded-notes-details" ${isMobile ? '' : 'open'}>
      <summary class="ded-notes-head px">
        <span>📝 VÍSBENDINGAR &amp; ATHUGASEMDIR (${clues.length})</span>
        <span class="ded-notes-toggle">▾</span>
      </summary>
      <div class="ded-notes-body">
        <div class="ded-notes-sub mono">ÚR VIÐTALI VIÐ ${clientName('acc').toUpperCase()}:</div>
        <div class="ded-notes-list">${cluesHtml}</div>
        ${ref.jargon ? `
          <details class="ded-ref-sub">
            <summary class="mono">📄 Skoða læknatilvísun (${ref.icd || 'Tilvísun'})</summary>
            <div class="ded-ref-txt">${ref.jargon}</div>
          </details>
        ` : ''}
      </div>
    </details>
  `;
}

function renderDeductionPanel(isFollowUp = false) {
  renderDeductionNotesSheet();
  const el = document.getElementById('dlg-deduce'); el.classList.remove('hidden');
  const lockedForDay = isFollowUp ? (S.fuDiagDoneDay >= S.day || allDiagConfirmed()) : S.diagConfirmed;
  const filledM = MOHOST_KEYS.filter(k => !!S.guessMohost[k]).length;
  const revMCount = MOHOST_KEYS.filter(k => S.mohostRev[k]).length;
  const noviceBannerHtml = isNoviceMode()
    ? `<div class="novice-auto-banner">${revMCount >= 6
        ? '🌱 <strong>Nýliði:</strong> Öll 6 MOHOST-sviðin fylltust sjálfkrafa inn í grænu! Veldu nú sjálf(ur) <strong>2 áhugamál og félagslegt umhverfi</strong> hér neðst (þau ákveða spilastokkinn þinn!) og smelltu á „Staðfesta“.'
        : `🌱 <strong>Nýliði:</strong> Svör þín fylltu sjálfkrafa inn <strong>${revMCount}/6 MOHOST-svið</strong> í grænu. Veldu nú sjálf(ur) <strong>2 áhugamál og félagslegt umhverfi</strong> hér neðst (og þú mátt fylla inn það sem vantar í MOHOST eða ná því í kvöldsamtölum).`}</div>`
    : '';

  el.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:7px; border-bottom:3px solid var(--ink-black); padding-bottom:5px;">
      <div class="px" style="font-size:12px; color:var(--paper-ink);">${isFollowUp ? 'UPPFÆRA MOHOST & ÁHUGAMAT' : 'KLÍNÍSKT MATSBLAÐ • MOHOST'}</div>
      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
        ${!lockedForDay ? `<button onclick="cheatFillCorrectDiag(${isFollowUp})" class="dev-quick-btn" title="Prófunartakki: velur og staðfestir allt rétt strax">⚡ Velja allt rétt</button>` : ''}
        <span class="mono" style="background:var(--ink-black); color:var(--brass-hi); padding:1px 6px; font-size:9.5px;">MOHOST-6</span>
      </div>
    </div>
    ${noviceBannerHtml}

    <div class="clip-sec-head mono">
      <span>MOHOST • 6 SVIÐ (4 STOÐIR MOHO • ${filledM}/6)</span>
      <button onclick="openClipboardHelp('mohost')" class="q-help q-mini" title="Útskýring á MOHOST skimun">?</button>
    </div>
    <div style="font-size:10.5px; color:var(--paper-muted); margin-bottom:5px;">Rétt MOHOST-mat sýnir <strong>styrk spilanna</strong> á borðinu (rangt eða ómetið birtist sem <strong>★?</strong>).</div>

    <div>
      ${MOHOST_KEYS.map(k => {
        const dm = DOM_META[k];
        const rev = S.mohostRev[k], tv = S.mohostTrue[k], trueBand = mohostBand(tv);
        const gv = S.guessMohost[k] ? mohostBand(S.guessMohost[k]) : null;
        const dot = rev ? '<span class="ded-status-dot" style="color:var(--stamp-green);">✓</span>' : gv ? '<span class="ded-status-dot" style="color:var(--brass-lo);">✓</span>' : '<span class="ded-status-dot" style="color:var(--paper-muted);">?</span>';
        const bandOpts = [
          { val:'RI', lbl: (rev && trueBand === 'RI') ? `✓ R/I (${tv})` : 'R/I • Hamlar/Hindrar' },
          { val:'AF', lbl: (rev && trueBand === 'AF') ? `✓ A/F (${tv})` : 'A/F • Leyfir/Auðveldar' }
        ];
        return `<div class="deduce-row deduce-mohost-row">
          <span class="mono deduce-lbl">
            <span class="deduce-name">${dot}${dm.icon} ${dm.short}</span>
            <span class="deduce-pillar">(${dm.pillar})</span>
            <button type="button" onclick="openHelp('${k}')" class="q-help q-mini" title="${dm.full}">?</button>
          </span>
          <div class="deduce-btns">${bandOpts.map(o => {
            const isGreen = rev && o.val === trueBand;
            const isSel = !isGreen && gv === o.val;
            return `<button type="button" onclick="setMohostGuess('${k}','${o.val}')" class="dbtn ${isGreen ? 'ok' : isSel ? 'sel' : ''}" ${(rev || lockedForDay) ? 'disabled' : ''}>${o.lbl}</button>`;
          }).join('')}</div>
        </div>`;
      }).join('')}
    </div>

    <div class="clip-sec-head mono" style="margin-top:10px;">
      <span>MOHO ÁHUGALISTI (VILJI • ${S.guessInterests.length}/2) → ÁKVEÐUR SPILASTOKK</span>
      <button type="button" onclick="openClipboardHelp('interests')" class="q-help q-mini" title="Um MOHO Áhugalistann">?</button>
    </div>

    <div class="deduce-row deduce-interests-row" style="border-bottom:none; padding:4px 0 2px;">
      <div class="deduce-btns" style="display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:5px; width:100%;">
        ${Object.values(INTEREST_META).map(m => {
          const isGreen = S.interestsRev.includes(m.id);
          const isSel = !isGreen && S.guessInterests.includes(m.id);
          return `<button type="button" onclick="toggleInterestGuess('${m.id}')" class="dbtn ${isGreen ? 'ok' : isSel ? 'sel' : ''}" style="padding:6px 7px; text-align:left; font-size:11px;" ${(isGreen || lockedForDay) ? 'disabled' : ''}>${isGreen || isSel ? '✓ ' : ''}${m.icon} ${m.short}</button>`;
        }).join('')}
      </div>
    </div>

    <div class="deduce-row deduce-social-row" style="border-bottom:none; margin-top:4px;">
      <span class="mono deduce-lbl" style="font-size:11px;"><span>Félagslegt umhverfi:</span> <button type="button" onclick="openHelp('env')" class="q-help q-mini" title="Um Umhverfi í MOHO">?</button></span>
      <div class="deduce-btns">
        ${[{k:'solo', lbl:'👤 Einvera / rólegt'}, {k:'group', lbl:'👥 Hópur / félagsskapur'}].map(o => {
          const isGreen = S.socialPrefRev && ACTIVE_CLIENT.trueSocialPref === o.k;
          const isSel = !isGreen && S.guessSocialPref === o.k;
          return `<button type="button" onclick="setSocialPrefGuess('${o.k}')" class="dbtn ${isGreen ? 'ok' : isSel ? 'sel' : ''}" ${(S.socialPrefRev || lockedForDay) ? 'disabled' : ''}>${o.lbl}</button>`;
        }).join('')}
      </div>
    </div>

    ${!lockedForDay ? `<button onclick="confirmDiagnosis(${isFollowUp})" class="cta-brass" style="margin-top:10px;">✓ STAÐFESTA KLÍNÍSKT MAT</button>` : ''}
  `;
}

function setMohostGuess(k, v) {
  const isFu = S.phase === 'fu_dlg';
  if (S.mohostRev[k] || (!isFu && S.diagConfirmed) || (isFu && S.fuDiagDoneDay >= S.day)) return;
  S.guessMohost[k] = S.guessMohost[k] === v ? null : v;
  SFX.tap(); renderDeductionPanel(isFu);
}

function toggleInterestGuess(intKey) {
  const isFu = S.phase === 'fu_dlg';
  if (S.interestsRev.includes(intKey) || (!isFu && S.diagConfirmed) || (isFu && S.fuDiagDoneDay >= S.day)) return;
  const idx = S.guessInterests.indexOf(intKey);
  if (idx >= 0) S.guessInterests.splice(idx, 1);
  else if (S.guessInterests.length < 2) S.guessInterests.push(intKey);
  else {
    const unconfIdx = S.guessInterests.findIndex(k => !S.interestsRev.includes(k));
    if (unconfIdx >= 0) S.guessInterests.splice(unconfIdx, 1, intKey);
  }
  SFX.tap(); renderDeductionPanel(isFu);
}

function setSocialPrefGuess(val) {
  const isFu = S.phase === 'fu_dlg';
  if (S.socialPrefRev || (!isFu && S.diagConfirmed) || (isFu && S.fuDiagDoneDay >= S.day)) return;
  S.guessSocialPref = S.guessSocialPref === val ? null : val;
  SFX.tap(); renderDeductionPanel(isFu);
}

// DEV QUICK-FILL HELPERS
function cheatFinishInitInterview() {
  let trustGain = 0;
  let unlockedCore = false;
  INTERVIEW_QS.forEach(q => {
    if (!S.askedIds.includes(q.id)) S.askedIds.push(q.id);
    const best = (q.replies || []).find(r => r.tier === 'best');
    if (best && !S.solvedIds.includes(q.id)) {
      S.solvedIds.push(q.id);
      if (q.clue && !S.clues.includes(q.clue)) S.clues.push(q.clue);
      recordUseOfSelf('best');
      if (best.reveals) applyInterviewProfileReveals(best.reveals);
      if (isNoviceMode() && best.reveals) applyNoviceReveals(best.reveals);
      trustGain += (best.trust || 4);
      if (q.unlocksCoreProject && !S.coreProjectUnlocked) {
        unlockCoreProject(true);
        unlockedCore = true;
      }
    }
    S.missedIds = S.missedIds.filter(id => id !== q.id);
  });
  if (trustGain > 0) S.trust = Math.min(100, S.trust + trustGain);
  S.mood = 'interested';
  S.activeQId = null;
  S.interviewSub = 'deduce';
  S.dlgFb = { kind: 'pos', text: `⚡ Öllum viðtalsspurningum svarað rétt (+${trustGain}% Traust • ${S.clues.length} vísbendingar skráðar${unlockedCore ? ' • ✨ Kjarnaverkefni opnað!' : ''}).` };
  SFX.win();
  renderDlg();
}

function cheatPickBestReply() {
  const q = getActiveQ(); if (!q) return;
  const bestIdx = q.replies.findIndex(r => r.tier === 'best');
  if (bestIdx >= 0) answerInterviewReply(bestIdx);
}
function cheatSkipAndPickBestFu() {
  const sc = getFuScript(); if (!sc) return;
  S.fuLineIdx = Math.max(0, (sc.lines || []).length - 1);
  applyFollowUpLine();
  cheatPickBestFu();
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
  MOHOST_KEYS.forEach(k => { S.guessMohost[k] = mohostBand(S.mohostTrue[k]); });
  S.guessInterests = [...(ACTIVE_CLIENT.trueInterests || ['manual', 'adl'])];
  S.guessSocialPref = ACTIVE_CLIENT.trueSocialPref || 'solo';
  S.valueRev = true;
  S.roleRev = true;
  confirmDiagnosis(isFollowUp);
}

function confirmDiagnosis(isFollowUp) {
  let newHits = 0;
  MOHOST_KEYS.forEach(k => {
    if (!S.mohostRev[k] && S.guessMohost[k] && mohostBand(S.guessMohost[k]) === mohostBand(S.mohostTrue[k])) {
      S.mohostRev[k] = true; newHits++;
    }
  });
  (S.guessInterests || []).forEach(i => {
    if ((ACTIVE_CLIENT.trueInterests || []).includes(i) && !S.interestsRev.includes(i)) {
      S.interestsRev.push(i); newHits++;
    }
  });
  if (!S.socialPrefRev && S.guessSocialPref && S.guessSocialPref === ACTIVE_CLIENT.trueSocialPref) {
    S.socialPrefRev = true; newHits++;
  }

  // Afhjúpa Einkenniskort ef viðeigandi hluti var staðfestur
  syncRevealedTraitsFromDiag();

  syncDeckFromDiagnosis();
  S.diagConfirmed = true;
  if (isFollowUp) S.fuDiagDoneDay = S.day;

  // Öryggisnet: Ef spilarinn nær 100% réttu mati án þess að hafa enn opnað Kjarnaverkefnið
  // (sleppum ef skjólstæðingur notar sérreglu um 100% upphafsviðtal / 80% Traust!)
  const skipDiag100Core = !!(ACTIVE_CLIENT && ACTIVE_CLIENT.coreUnlockAutoAtTrust);
  const unlockedCoreVia100 = !skipDiag100Core && allDiagConfirmed() && !S.coreProjectUnlocked && !!ACTIVE_CLIENT.coreProject;
  if (unlockedCoreVia100) {
    unlockCoreProject(false, 'diag_100');
  }

  const totalGreen = MOHOST_KEYS.filter(k => S.mohostRev[k]).length + S.interestsRev.length + (S.socialPrefRev ? 1 : 0);
  const revMohostCount = MOHOST_KEYS.filter(k => S.mohostRev[k]).length;
  const noviceAutoBonus = (isNoviceMode() && !isFollowUp && revMohostCount > 0) ? Math.min(2, Math.floor(revMohostCount / 3)) : 0;
  const trustBonus = Math.min(8, newHits * 2 + noviceAutoBonus);
  if (trustBonus > 0) { S.trust = Math.min(100, S.trust + trustBonus); SFX.win(); }
  else SFX.tap();

  const swapNote = (isFollowUp && S.lastDeckSwaps && S.lastDeckSwaps.length)
    ? ` • Stokkur uppfærður (${S.lastDeckSwaps.join(', ')})`
    : '';
  const trustNote = trustBonus > 0 ? ` (+${trustBonus}% Traust)` : '';
  S.dlgFb = { kind: 'pos', text: `✓ MOHOST & Áhugamat skráð (${totalGreen}/9 atriði staðfest í grænu)${trustNote}${swapNote}.` };
  renderDlg();
}

// ============================================================================
// 11. FOLLOW-UP SCENES + SECOND-ROUND QUESTIONS + LINK TO EFLINGARTÍMI
// ============================================================================
function startFollowUpScene() {
  clearPhoneAutoTimer();
  S.phase = 'fu_dlg'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.fuReactionText = ''; S.fuSub = null; S.dlgFb = null; S.showPeer = false;
  const map = (typeof ACTIVE_CLIENT.getFollowUpDayMap === 'function')
    ? ACTIVE_CLIENT.getFollowUpDayMap(S)
    : (ACTIVE_CLIENT.followUpDayMap || {});
  S.fuScene = map[S.day] || map[7] || `day${S.day}`;
  const firstLn = getFuScript().lines[0];
  const pDays = (typeof ACTIVE_CLIENT.getPhoneDays === 'function')
    ? ACTIVE_CLIENT.getPhoneDays(S)
    : (ACTIVE_CLIENT.phoneDays || []);
  if (firstLn && firstLn.phoneChat && pDays.includes(S.day)) SFX.phone();
  applyFollowUpLine(); render();
}

// Opnar útskriftarsenuna (Dagur 7). Kallandinn sér um skilyrðin (MOHOST + COPM).
function startGradScene() {
  S.phase = 'fu_dlg'; S.fuScene = 'day7_grad'; S.fuLineIdx = 0; S.fuChoiceDone = false; S.fuReactionText = ''; S.fuSub = null; S.dlgFb = null; S.showPeer = false;
  applyFollowUpLine(); render();
}

function getFuScript() { return ACTIVE_CLIENT.getFollowUpScene(S); }

function applyFollowUpLine() {
  const sc = getFuScript(), ln = sc.lines[Math.min(S.fuLineIdx, sc.lines.length - 1)];
  S.dlgSpeaker = ln.sp; S.dlgSpeakerCls = ln.cls || ''; S.showPeer = !!ln.peer; S.mood = ln.mood || S.mood; S.dlgText = ln.text;
  S.phonePeerName = ln.phonePeer || S.phonePeerName || '';
}

// ============================================================================
// 11B. ALMENNUR SÍMTALS- / SPJALLÞRÁÐUR (virkar fyrir alla skjólstæðinga!)
//      Merktu línur í getFollowUpScene með:
//      { phoneChat: true, side: 'other' | 'client', sender: 'NAFN', phonePeer: 'NAFN', ... }
// ============================================================================
const PHONE_AUTO_POP_MS = 6000;
let phoneAutoTimer = null;
let lastPhoneRenderKey = '';
let phoneFeedBound = false;

function clearPhoneAutoTimer() {
  if (phoneAutoTimer) {
    clearTimeout(phoneAutoTimer);
    phoneAutoTimer = null;
  }
}

function escapePhoneHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripOuterQuotes(str) {
  return String(str || '').trim().replace(/^[„"']+|[“"']+$/g, '').trim();
}

function getActivePhoneChatBlock() {
  if (!S || S.phase !== 'fu_dlg' || S.fuChoiceDone || S.fuSub) return null;
  const sc = getFuScript();
  if (!sc || !Array.isArray(sc.lines)) return null;
  const idx = Math.min(S.fuLineIdx || 0, sc.lines.length - 1);
  const cur = sc.lines[idx];
  if (!cur || !cur.phoneChat) return null;
  let startIdx = idx;
  while (startIdx > 0 && sc.lines[startIdx - 1] && sc.lines[startIdx - 1].phoneChat) startIdx--;
  let endIdx = idx;
  while (endIdx < sc.lines.length - 1 && sc.lines[endIdx + 1] && sc.lines[endIdx + 1].phoneChat) endIdx++;
  const shown = sc.lines.slice(startIdx, idx + 1);
  const peerLine = sc.lines.slice(startIdx, endIdx + 1).find(l => l.phonePeer || l.side === 'other');
  const peerName = (cur.phonePeer || (peerLine && (peerLine.phonePeer || peerLine.sender)) || 'SÍMTAL').toUpperCase();
  return {
    startIdx,
    endIdx,
    idx,
    shown,
    total: endIdx - startIdx + 1,
    shownCount: idx - startIdx + 1,
    hasMorePhone: idx < endIdx,
    nextLine: sc.lines[idx + 1] || null,
    peerName
  };
}

function bindPhoneFeedTap() {
  if (phoneFeedBound) return;
  const feed = document.getElementById('phone-feed');
  if (!feed) return;
  phoneFeedBound = true;
  let downX = 0, downY = 0;
  feed.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
  feed.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 9) return;
    const block = getActivePhoneChatBlock();
    if (block && block.hasMorePhone) nextFuLine();
  });
}

function renderPhoneChatIfActive() {
  clearPhoneAutoTimer();
  const shell = document.getElementById('dlg-phone-chat');
  if (!shell) return false;
  const block = getActivePhoneChatBlock();
  if (!block) {
    document.body.classList.remove('in-phone-chat');
    shell.classList.add('hidden');
    lastPhoneRenderKey = '';
    return false;
  }

  document.body.classList.add('in-phone-chat');
  shell.classList.remove('hidden');
  bindPhoneFeedTap();

  const headName = document.getElementById('phone-head-name');
  if (headName) headName.textContent = `📞 ${block.peerName}`;
  const pcHead = document.getElementById('dlg-phone-call-head');
  if (pcHead) pcHead.textContent = `📞 ${block.peerName}`;
  const progEl = document.getElementById('phone-progress-lbl');
  if (progEl) progEl.textContent = `${block.shownCount}/${block.total}`;
  const headPort = document.getElementById('phone-head-port');
  if (headPort && typeof drawSecondaryPortrait === 'function') drawSecondaryPortrait(headPort);

  const renderKey = `${S.day}|${S.fuScene}|${block.idx}`;
  const isFreshStep = renderKey !== lastPhoneRenderKey;
  lastPhoneRenderKey = renderKey;

  const feed = document.getElementById('phone-feed');
  if (feed) {
    const bubblesHtml = block.shown.map((ln, i) => {
      const side = ln.side === 'client' ? 'client' : 'other';
      const sender = (ln.sender || (side === 'client' ? ACTIVE_CLIENT.name : block.peerName)).toUpperCase();
      const isNew = isFreshStep && i === block.shown.length - 1;
      return `<div class="pc-msg ${side}${isNew ? ' is-new' : ''}">
        <span class="pc-sender">📞 ${escapePhoneHtml(sender)}</span>
        <div class="pc-bubble">${escapePhoneHtml(stripOuterQuotes(ln.text))}</div>
      </div>`;
    }).join('');

    const typingHtml = block.hasMorePhone
      ? `<div class="pc-typing ${block.nextLine && block.nextLine.side === 'client' ? 'client' : 'other'}" title="Smelltu á svæðið til að sjá næstu línu strax">
          <span class="pc-typing-dots"><span></span><span></span><span></span></span>
          <span>Smelltu fyrir næstu línu</span>
        </div>`
      : '';

    feed.innerHTML = bubblesHtml + typingHtml;
    if (isFreshStep) {
      requestAnimationFrame(() => {
        feed.scrollTop = feed.scrollHeight;
      });
    }
  }

  const footer = document.getElementById('phone-footer');
  if (footer) {
    const hintTxt = block.hasMorePhone
      ? 'Poppar inn sjálfkrafa — smelltu á spjallið fyrir næstu línu'
      : 'Skrollaðu upp til að rifja upp — smelltu neðan til að ljúka';
    footer.innerHTML = `
      <div class="phone-footer-row">
        <span class="phone-tap-hint">${hintTxt}</span>
        <button onclick="cheatSkipAndPickBestFu()" class="dev-quick-btn" title="Prófunartakki: sleppir og velur besta svarið">⚡ Svara öllu rétt</button>
      </div>
      ${block.hasMorePhone ? '' : '<button onclick="nextFuLine()" class="choice-btn gold">LJÚKA SÍMTALI ▶</button>'}
    `;
  }

  if (block.hasMorePhone) {
    phoneAutoTimer = setTimeout(() => {
      const b = getActivePhoneChatBlock();
      if (b && b.hasMorePhone) nextFuLine();
    }, PHONE_AUTO_POP_MS);
  }
  return true;
}

function getMissingDiagTargets() {
  const missing = [];
  MOHOST_KEYS.forEach(k => {
    if (!S.mohostRev || !S.mohostRev[k]) missing.push(k);
  });
  const trueInts = ACTIVE_CLIENT.trueInterests || [];
  if (trueInts.some(i => !(S.interestsRev || []).includes(i))) {
    missing.push('interests');
  }
  if (!S.socialPrefRev) {
    missing.push('social');
  }
  return missing;
}

function getAvailableFollowUpQs() {
  // Ef allt á matsblaðinu er þegar staðfest rétt birtist framhaldsviðtal / MOHOST-uppfærsla EKKI!
  if (allDiagConfirmed()) return [];

  const missing = getMissingDiagTargets();
  const missingSet = new Set(missing);

  // 1. Allt að 2 nýjar markvissar eftirfylgnispurningar út frá því sem er óstaðfest / rangt
  const targetedExtras = EXTRA_CLUE_QS
    .filter(q => !q.isCoreUnlockQ && !S.askedIds.includes(q.id) && !S.solvedIds.includes(q.id))
    .map(q => {
      const targets = Array.isArray(q.targets) ? q.targets : [];
      const hits = targets.filter(t => missingSet.has(t)).length;
      return { q, hits };
    })
    .filter(item => item.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map(item => item.q);

  const picked = targetedExtras.slice(0, 2);

  // Varaleið ef spilari er þegar búinn með nýju markvissu spurningarnar en á enn ólokið úr 1. viðtali
  if (picked.length < 2) {
    const missedInitial = INTERVIEW_QS.filter(q =>
      !S.solvedIds.includes(q.id) &&
      !S.askedIds.includes(`fu_${S.day}_${q.id}`) &&
      !picked.some(p => p.id === q.id)
    );
    picked.push(...missedInitial.slice(0, 2 - picked.length));
  }

  // 2. Þriðja spurningin: tækifæri til að opna Kjarnaverkefnið á Dögum 1–4 ef ekki enn opið!
  if (!S.coreProjectUnlocked && ACTIVE_CLIENT.coreProject && S.day <= 4 && !ACTIVE_CLIENT.coreUnlockAutoAtTrust) {
    const corePool = EXTRA_CLUE_QS.filter(q =>
      q.isCoreUnlockQ &&
      (q.unlockDay || 1) <= S.day &&
      !S.askedIds.includes(q.id) &&
      !S.solvedIds.includes(q.id)
    );
    const exactCore = corePool.find(q => q.unlockDay === S.day) || corePool[0];
    if (exactCore) picked.push(exactCore);
  }

  return picked;
}

function renderFollowUpScene(chEl) {
  const sc = getFuScript();
  if (S.fuChoiceDone) {
    S.dlgSpeaker = `${ACTIVE_CLIENT.name.toUpperCase()} (${ACTIVE_CLIENT.age})`; S.dlgSpeakerCls = ''; S.showPeer = false;
    const availQs = getAvailableFollowUpQs();
    const canRediagnose = !allDiagConfirmed() && S.fuDiagDoneDay < S.day;
    const activeQ = getActiveQ();

    if (S.fuSub === 'retry_reply' && activeQ) {
      const order = (S.activeReplyOrder && S.activeReplyOrder.length === activeQ.replies.length) ? S.activeReplyOrder : activeQ.replies.map((_, i) => i);
      chEl.innerHTML = `<div class="reply-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:12.5px; color:var(--accent); font-weight:800;">↳ Svara ${clientName('dat')} (veldu 1 af 4):</span>
          <button onclick="cheatPickBestReply()" class="dev-quick-btn" title="Prófunartakki: velur besta svarið">⚡ Rétt svar</button>
        </div>
        ${order.map(origIdx => `<button onclick="answerInterviewReply(${origIdx})" class="choice-btn reply-opt">${activeQ.replies[origIdx].label}</button>`).join('')}
      </div>`;
      return;
    }
    if (S.fuSub === 'deduce') {
      renderDeductionPanel(true);
      chEl.innerHTML = S.lastOutcome === 'relapse'
        ? `<button onclick="startNextDay()" class="choice-btn gold px" style="padding:12px;">☀️ HEFJA DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶</button>`
        : `<button onclick="openWs('hub')" class="choice-btn gold px" style="padding:12px;">🩺 ÁFRAM Í EFLINGARTÍMA (CMOP-E) ▶</button>`;
      return;
    }
    if (S.fuSub === 'retry_list') {
      let html = `<div class="dlg-haus" style="font-size:12.5px; color:var(--muted);">Framhaldsviðtal — veldu spurningu og uppfærðu svo MOHOST &amp; Áhugamat:</div>`;
      html += availQs.slice(0, 3).map(q => `<button onclick="askFollowUpClueQ('${q.id}')" class="choice-btn">💬 ${q.q}</button>`).join('');
      if (canRediagnose) {
        html += `<button onclick="S.fuSub='deduce'; S.dlgFb=null; renderDlg();" class="choice-btn teal">📋 Uppfæra MOHOST &amp; Áhugalista ▶</button>`;
      }
      html += S.lastOutcome === 'relapse'
        ? `<button onclick="startNextDay()" class="choice-btn gold">☀️ LJÚKA DEGI &amp; HEFJA DAG ${S.day + 1} ▶</button>`
        : `<button onclick="openWs('hub')" class="choice-btn gold">🩺 ÁFRAM Í EFLINGARTÍMA (CMOP-E) ▶</button>`;
      chEl.innerHTML = html;
      return;
    }

    document.getElementById('dlg-text').textContent = S.fuReactionText;
    const isRelapse = S.lastOutcome === 'relapse';
    const canInterview = !allDiagConfirmed() && (availQs.length > 0 || canRediagnose);
    const nextCh = typeof getDailyChallenge === 'function' ? getDailyChallenge(Math.min(S.maxDays, S.day + 1)) : null;
    const previewLine = (nextCh && S.day < S.maxDays)
      ? `<div class="dlg-feedback pos dlg-leid" style="text-align:left; margin-bottom:6px;">📅 <strong>Viðvörun fyrir Dag ${S.day + 1}:</strong> ${nextCh.previewHint || nextCh.name}</div>`
      : '';

    if (isRelapse) {
      let html = `${previewLine}<div class="int-section-head dlg-haus" style="color:#fb7185;">⚠️ Vegna bakslags í dag er Eflingartími takmarkaður — hlustaðu og endurskoðaðu MOHOST/Áhugamat fyrir morgundaginn:</div>`;
      if (canInterview) {
        html += `<button onclick="S.fuSub='retry_list'; S.dlgFb=null; S.dlgText='„Okei… ef þú ætlar í alvörunni að hlusta núna, hvað viltu vita?“'; renderDlg();" class="choice-btn teal">
          💬 Kafa dýpra í samtal &amp; uppfæra MOHOST mat ▶
          <span class="choice-sub">Ræða nánar við ${clientName('acc')} og laga MOHOST &amp; Áhugalista fyrir morgundaginn.</span>
        </button>`;
      }
      html += `<button onclick="startNextDay()" class="choice-btn gold">☀️ HEFJA DAG ${S.day + 1} (${S.maxDays - S.day} d. eftir) ▶</button>`;
      chEl.innerHTML = html;
      return;
    }

    let html = `${previewLine}<div class="int-section-head dlg-haus">Tíminn á Færibandinu er naumur — veldu einn hlut til að vinna í fyrir morgundaginn:</div>`;
    if (canInterview) {
      html += `<button onclick="S.fuSub='retry_list'; S.dlgFb=null; S.dlgText='„Hvað viltu ræða nánar við mig í dag? Ég er alveg til í að svara.“'; renderDlg();" class="choice-btn teal">
        💬 Kafa dýpra í samtal &amp; uppfæra MOHOST/Áhugamat ▶
        <span class="choice-sub">Spyrja nýrrar spurningar eða uppfæra MOHOST &amp; Áhugalista áður en Eflingartími hefst.</span>
      </button>`;
    }
    html += `<button onclick="openWs('hub')" class="choice-btn gold">
      🩺 Fara í Eflingartíma (CMOP-E) ▶
      <span class="choice-sub">Sestu við borðið með ${clientName('dat')} og veljið saman hvað þið vinnið í fyrir morgundaginn!</span>
    </button>`;
    chEl.innerHTML = html;
    return;
  }
  if (S.fuLineIdx < sc.lines.length - 1) chEl.innerHTML = `<button onclick="cheatSkipAndPickBestFu()" class="dev-quick-btn" title="Prófunartakki: sleppir og velur besta svarið">⚡ Svara öllu rétt</button><button onclick="nextFuLine()" class="choice-btn gold dlg-afram">ÁFRAM (${S.fuLineIdx + 1}/${sc.lines.length}) ▶</button>`;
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
function nextFuLine() {
  clearPhoneAutoTimer();
  const sc = getFuScript();
  const prevLn = sc.lines[S.fuLineIdx];
  S.fuLineIdx = Math.min(sc.lines.length - 1, S.fuLineIdx + 1);
  const ln = sc.lines[S.fuLineIdx];
  if (ln && ln.phoneChat && (!prevLn || !prevLn.phoneChat)) SFX.phone();
  else if (ln && !ln.phoneChat && ln.cls === 'peer') SFX.phone();
  else SFX.tap();
  applyFollowUpLine();
  renderDlg();
}
function pickFuChoice(idx) {
  clearPhoneAutoTimer();
  const ch = getFuScript().choices[idx];
  if (ch.finishGrad) { S.phase = 'end'; S.endResult = 'graduated'; SFX.win(); render(); return; }
  const trustDelta = ch.trust || 0;
  if (trustDelta >= 6) recordUseOfSelf('best');
  else if (trustDelta > 0) recordUseOfSelf('good');
  else if (trustDelta <= -8) recordUseOfSelf('very_wrong');
  else if (trustDelta < 0) recordUseOfSelf('wrong');

  S.trust = Math.max(0, Math.min(100, S.trust + trustDelta));
  if (ch.vol) S.mohost.vol = Math.max(10, Math.min(100, S.mohost.vol + ch.vol));
  if (ch.env) S.mohost.env = Math.min(100, S.mohost.env + ch.env);
  if (ch.pat) S.mohost.pat = Math.min(100, S.mohost.pat + ch.pat);
  if (ch.mot) S.mohost.mot = Math.min(100, S.mohost.mot + ch.mot);
  if (ch.comm) S.mohost.comm = Math.min(100, S.mohost.comm + ch.comm);
  if (ch.proc) S.mohost.proc = Math.min(100, S.mohost.proc + ch.proc);
  if (ch.copm) {
    (S.copmActiveGoals || []).forEach(g => { g.s = Math.min(10, +(g.s + ch.copm).toFixed(1)); });
    syncCopmAvg();
  }
  if (ch.unlockTraits) S.traits.forEach(t => t.locked = false);
  if (ch.nextDayLoadDelta) S.nextDayLoadDelta = (S.nextDayLoadDelta || 0) + ch.nextDayLoadDelta;
  if (ch.addPressureCurse) S.deck.push({ uid:`press_${Date.now()}`, id:'curse_pressure', adapted:false });
  if (trustDelta <= -10) S.deck.push({ uid:`efi_${Date.now()}`, id:'curse_efi', adapted:false });
  S.mood = ch.mood || 'thinking'; S.fuReactionText = ch.resp; S.fuChoiceDone = true;
  S.dlgFb = trustDelta >= 0
    ? { kind:'pos', text:`✓ +${trustDelta}% Traust` }
    : { kind:'neg', text:`⚠️ ${trustDelta}% Traust!${trustDelta <= -10 ? ' • Hindrunin „Efi“ bætist í stokkinn!' : ''}` };
  if (trustDelta >= 0) SFX.trait(2); else SFX.crash();
  if (typeof checkAutoTrustCoreUnlock === 'function') checkAutoTrustCoreUnlock();
  renderDlg();
}
