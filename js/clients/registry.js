// ============================================================================
// SKJÓLSTÆÐINGASKRÁ (CLIENT REGISTRY — 100% ÓHÁÐ EINSTAKRI PERSÓNU)
// ============================================================================

const CLIENTS = [
  CLIENT_JONAS
];

let ACTIVE_CLIENT = null;
let COPM_CARDS = {};
let CARDS = {};
let DAY_THREATS = {};
let INTERVIEW_QS = [];
let EXTRA_CLUE_QS = [];

function setActiveClient(clientOrId) {
  const found = typeof clientOrId === 'string'
    ? CLIENTS.find(c => c.id === clientOrId)
    : clientOrId;
  ACTIVE_CLIENT = found || CLIENTS[0];

  COPM_CARDS = {};
  (ACTIVE_CLIENT.copmPool || []).forEach(g => {
    const s0 = g.stages[0];
    COPM_CARDS[`goal_${g.id}`] = {
      id: `goal_${g.id}`, goalId: g.id, isCopmGoal: true, area: g.area,
      art: g.art, name: s0.name, type: 'goal', base: s0.base, load: s0.load,
      tag: g.tag, shortStat: s0.shortStat, desc: s0.desc, domain: g.domain,
      solo: !!s0.solo, draw: s0.draw || 0, roleHint: s0.roleHint || null,
      group: 'copm', clientId: ACTIVE_CLIENT.id, catKey: 'COPM', catVal: g.area,
      metaWhy: `COPM Markmiðsspil (Iðja sem lokamarkmið — ${g.area}): „${g.title}“. Fær reynslu í spilun og þróast (Stig I → II → III)!`
    };
  });

  CARDS = { ...GENERIC_CARDS, ...(ACTIVE_CLIENT.coreCards || {}), ...COPM_CARDS };
  DAY_THREATS = ACTIVE_CLIENT.threats || {};
  INTERVIEW_QS = ACTIVE_CLIENT.interviewQs || [];
  EXTRA_CLUE_QS = ACTIVE_CLIENT.extraClueQs || [];
}

function clientName(caseKey = 'nom') {
  if (!ACTIVE_CLIENT) return 'Skjólstæðingur';
  return (ACTIVE_CLIENT.inflections && ACTIVE_CLIENT.inflections[caseKey]) || ACTIVE_CLIENT.name;
}

function drawClientPortrait(cv, mood = 'tired', blink = false) {
  if (!cv) return;
  if (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.drawPortrait === 'function') {
    ACTIVE_CLIENT.drawPortrait(cv, mood, blink);
    return;
  }
  const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  p(12, 42, 40, 22, '#334155'); p(20, 14, 24, 24, '#e2c0a0'); p(18, 10, 28, 8, '#475569');
  if (blink) { p(24, 25, 5, 2, '#111'); p(35, 25, 5, 2, '#111'); }
  else { p(25, 24, 3, 3, '#111'); p(36, 24, 3, 3, '#111'); }
  p(28, 33, 8, 2, '#111');
}

function drawSecondaryPortrait(cv) {
  if (!cv) return;
  if (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.drawSecondaryPortrait === 'function') {
    ACTIVE_CLIENT.drawSecondaryPortrait(cv);
  }
}

// ============================================================================
// MOHOST + MOHO ÁHUGALISTI SPILAÚTHLUTUN & MISMATCH (100% ALMENNT!)
// ============================================================================
function mohostBand(code) {
  return (code === 'A' || code === 'F' || code === 'AF') ? 'AF' : 'RI';
}

function fmtMohostGuess(code) {
  if (code === 'AF') return 'A/F • Styður';
  if (code === 'RI') return 'R/I • Hindrar';
  return code || '?';
}

function getStarterCardForMohost(domainKey, fairGuess) {
  // Ef R/I (eða ómetið = varfærið létt) -> létt 'low' byrjunarspil; ef A/F -> öflugt 'high' spil!
  const tier = (fairGuess === 'A' || fairGuess === 'F' || fairGuess === 'AF') ? 'high' : 'low';
  const found = Object.values(GENERIC_CARDS).find(c =>
    c.group === 'mohost' && c.mohostDomain === domainKey && c.mohostTier === tier && c.starter
  );
  return found ? found.id : 'gen_breather';
}

function getStarterCardForInterest(interestKey, socialPref) {
  const mode = socialPref === 'group' ? 'group' : 'solo';
  const exact = Object.values(GENERIC_CARDS).find(c =>
    c.group === 'interest' && c.interestKey === interestKey && c.socialMode === mode && c.starter
  );
  if (exact) return exact.id;
  const any = Object.values(GENERIC_CARDS).find(c => c.group === 'interest' && c.interestKey === interestKey && c.starter);
  return any ? any.id : 'int_man_solo';
}

function getMismatchReason(def) {
  if (!def || !ACTIVE_CLIENT) return null;
  // 1. MOHOST þyngd: Ef öflugt ('high') MOHOST-spil er notað á sviði sem er í raun R/I hjá skjólstæðingi -> of þungt!
  if (def.group === 'mohost' && def.mohostTier === 'high') {
    const curCode = (typeof S !== 'undefined' && S && S.mohost && S.mohost[def.mohostDomain] !== undefined)
      ? riaf(Math.round(S.mohost[def.mohostDomain]))
      : (ACTIVE_CLIENT.trueMohost ? ACTIVE_CLIENT.trueMohost[def.mohostDomain] : 'A');
    if (curCode === 'R' || curCode === 'I') return 'mohostHigh';
  }
  // 2. MOHO Áhugalisti: Ef áhugaspil passar ekki við áhugasvið skjólstæðings
  if (def.group === 'interest') {
    const trueInts = ACTIVE_CLIENT.trueInterests || [];
    if (trueInts.length && !trueInts.includes(def.interestKey)) return 'interest';
    if (def.socialMode && def.socialMode !== 'any' && ACTIVE_CLIENT.trueSocialPref && def.socialMode !== ACTIVE_CLIENT.trueSocialPref) {
      return 'social';
    }
  }
  // 3. Félagsþörf á öðrum spilum
  if (def.socialMode === 'group' && ACTIVE_CLIENT.trueSocialPref === 'solo') return 'social';
  return null;
}

function isCardMismatch(def) {
  return !!getMismatchReason(def);
}

// Hleður sjálfgefnum fyrsta skjólstæðingi við ræsingu
setActiveClient(CLIENTS[0]);
