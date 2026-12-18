// ============================================================================
// SKJÓLSTÆÐINGASKRÁ (CLIENT REGISTRY — 100% ÓHÁÐ EINSTAKRI PERSÓNU)
// ============================================================================

const CLIENTS = [
  CLIENT_JONAS,
  CLIENT_SIGRUN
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
// MOHO ÁHUGALISTI SPILAÚTHLUTUN & MOHOST SÝNILEIKI / MISMATCH (100% ALMENNT!)
// ============================================================================
function mohostBand(code) {
  return (code === 'A' || code === 'F' || code === 'AF') ? 'AF' : 'RI';
}

function fmtMohostGuess(code) {
  if (code === 'AF') return 'A/F • Leyfir / Auðveldar';
  if (code === 'RI') return 'R/I • Hamlar / Hindrar';
  return code || '?';
}

// Skilar allt að 3 byrjunarspilum úr völdum flokki MOHO Áhugalista (með tilliti til félagslegs umhverfis)
function getStarterCardsForInterest(interestKey, socialEnv) {
  const mode = socialEnv === 'group' ? 'group' : 'solo';
  const all = Object.values(GENERIC_CARDS).filter(c => c.group === 'interest' && c.interestKey === interestKey);
  const starters = all.filter(c => c.starter);
  // Ef skjólstæðingur er metinn í hópnum og til er hópspil í flokknum, skiptum einu solo-verki út fyrir hópspil
  if (mode === 'group') {
    const grpCard = all.find(c => !c.starter && c.socialMode === 'group');
    const soloIdx = starters.findIndex(c => c.socialMode === 'solo' && c.roleHint === 'work');
    if (grpCard && soloIdx >= 0) {
      const list = [...starters];
      list.splice(soloIdx, 1, grpCard);
      return list.map(c => c.id);
    }
  }
  return starters.slice(0, 3).map(c => c.id);
}

// Samhæfi ef eldri tilvísun kallar á stakt áhugaspil
function getStarterCardForInterest(interestKey, socialEnv) {
  const list = getStarterCardsForInterest(interestKey, socialEnv);
  return list[0] || 'int_man_bench';
}

function getMismatchReason(def, inst = null) {
  if (!def || !ACTIVE_CLIENT) return null;
  if (def.type === 'curse' || def.group === 'base' || def.group === 'copm' || def.group === 'core') return null;

  // 1. MOHO Áhugalisti: Ef áhugaspil úr völdum flokki passar ekki við raunveruleg áhugamál skjólstæðings
  //    (Spil sem skjólstæðingur sjálfur lagði til úr dagsloka-kistu valda ekki áhuga-árekstri!)
  if (def.group === 'interest' && !(inst && inst.fromChest)) {
    const trueInts = ACTIVE_CLIENT.trueInterests || [];
    if (trueInts.length && !trueInts.includes(def.interestKey)) return 'interest';
  }
  // 2. Félagslegt umhverfi (MOHO Umhverfi): t.d. hópspil fyrir skjólstæðing sem hleður í einveru
  if (def.socialMode && def.socialMode !== 'any' && ACTIVE_CLIENT.trueSocialPref && def.socialMode !== ACTIVE_CLIENT.trueSocialPref) {
    return 'social';
  }
  return null;
}

function isCardMismatch(def, inst = null) {
  return !!getMismatchReason(def, inst);
}

// Hleður sjálfgefnum fyrsta skjólstæðingi við ræsingu
setActiveClient(CLIENTS[0]);
