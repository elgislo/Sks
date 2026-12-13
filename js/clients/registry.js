// ============================================================================
// SKJÓLSTÆÐINGASKRÁ (CLIENT REGISTRY)
// Skráir alla skjólstæðinga og býr til sameiginleg spil/hjálparföll fyrir vélina.
// Til að bæta við nýjum skjólstæðingi:
//   1. Afritaðu js/clients/_template.js -> js/clients/nyr_skjolstaedingur.js
//   2. Bættu við script-tögi fyrir js/clients/nyr_skjolstaedingur.js í index.html
//   3. Bættu nýju persónunni í CLIENTS listann hér fyrir neðan.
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
      art: g.art, name: s0.name, type: 'goal', cost: s0.cost, base: s0.base, load: s0.load,
      tag: g.tag, shortStat: s0.shortStat, desc: s0.desc, domain: g.domain,
      solo: !!s0.solo, counters: s0.counters || null, draw: s0.draw || 0, setsPrep: !!s0.setsPrep,
      group: 'copm', clientId: ACTIVE_CLIENT.id, catKey: 'COPM', catVal: g.area,
      metaWhy: `COPM Markmiðsspil (Iðja sem lokamarkmið — ${g.area}): „${g.title}“. Þróast (Stig I → II → III) þegar Framkvæmd (1–10) hækkar við endurmat!`
    };
  });

  CARDS = { ...GENERIC_CARDS, ...(ACTIVE_CLIENT.coreCards || {}), ...COPM_CARDS };
  DAY_THREATS = ACTIVE_CLIENT.threats || {};
  INTERVIEW_QS = ACTIVE_CLIENT.interviewQs || [];
  EXTRA_CLUE_QS = ACTIVE_CLIENT.extraClueQs || [];
}

// Íslenskar nafnbeygingar skjólstæðings ('nom' = Jónas, 'acc' = Jónas, 'dat' = Jónasi, 'gen' = Jónasar)
function clientName(caseKey = 'nom') {
  if (!ACTIVE_CLIENT) return 'Skjólstæðingur';
  return (ACTIVE_CLIENT.inflections && ACTIVE_CLIENT.inflections[caseKey]) || ACTIVE_CLIENT.name;
}

// Teiknar aðalmynd virks skjólstæðings (með einfaldri varamynd ef ný persóna hefur ekki teikningu enn)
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

// Teiknar aukapersónu í samtali (t.d. yfirmann, maka eða vin) ef skjólstæðingur skilgreinir hana
function drawSecondaryPortrait(cv) {
  if (!cv) return;
  if (ACTIVE_CLIENT && typeof ACTIVE_CLIENT.drawSecondaryPortrait === 'function') {
    ACTIVE_CLIENT.drawSecondaryPortrait(cv);
  }
}

// Helpers to look up generic cards by OCEAN/RIASEC category
function getStarterCardForOcean(k, v) {
  return Object.values(GENERIC_CARDS).find(c => c.group === 'ocean' && c.catKey === k && c.catVal === v && c.starter)?.id || 'nm_rest';
}
function getStarterCardForRiasec(letter) {
  return Object.values(GENERIC_CARDS).find(c => c.group === 'riasec' && c.catKey === letter && c.starter)?.id || 'r_wood';
}
function isCardMismatch(def) {
  if (!def) return false;
  if (def.group === 'ocean') return ACTIVE_CLIENT.trueOcean[def.catKey] !== def.catVal;
  if (def.group === 'riasec') return !ACTIVE_CLIENT.trueRiasec.includes(def.catKey);
  return false;
}

// Hleður sjálfgefnum fyrsta skjólstæðingi við ræsingu
setActiveClient(CLIENTS[0]);
