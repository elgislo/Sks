// ============================================================================
// KYN SPILARANS (js/engine/kyn.js)
// Texti sem beygist eftir kyni þess sem spilar er skrifaður {karl|kona|kvár} í gögnunum,
// t.d. „{Sæll|Sæl|Sælt}“. Aldrei „Sæl(l)“. kynja() er keyrt einu sinni á gögnin og skiptir
// textanum út fyrir getter, svo rétta orðið kemur alltaf, líka ef kyni er breytt í miðjum leik.
// Valið er stilling (skref_kyn) og er gert á titilskjánum.
// ============================================================================
const KYN_RODIN = ['kk', 'kvk', 'hk'];
let leikKyn = null;
try { const k = localStorage.getItem('skref_kyn'); if (KYN_RODIN.includes(k)) leikKyn = k; } catch (e) {}

const KYN_MERKI = /\{([\p{L} ]+)\|([\p{L} ]+)\|([\p{L} ]+)\}/gu;
const erKynjad = t => t.search(KYN_MERKI) >= 0;
const kyn = t => t.replace(KYN_MERKI, (_, ...o) => o[Math.max(0, KYN_RODIN.indexOf(leikKyn))]);

function kynja(o, sed = new WeakSet()) {
  if (!o || typeof o !== 'object' || sed.has(o)) return o;
  const gerd = Object.getPrototypeOf(o);
  if (!Array.isArray(o) && gerd !== Object.prototype && gerd !== null) return o;   // myndir og DOM eru látin vera
  sed.add(o);
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') {
      if (erKynjad(v)) Object.defineProperty(o, k, { get: () => kyn(v), set: n => Object.defineProperty(o, k, { value: n, writable: true, enumerable: true, configurable: true }), enumerable: true, configurable: true });
    } else if (typeof v === 'function') {
      if (erKynjad(v.toString())) o[k] = function (...a) { const r = v.apply(this, a); return typeof r === 'string' ? kyn(r) : kynja(r); };
    } else kynja(v, sed);
  }
  return o;
}
[CLIENT_JONAS, CLIENT_ARNAR, CLIENT_SIGRUN, CLIENT_GUNNAR, TUTORIALS].forEach(o => kynja(o));

function veljaKyn(k) {
  leikKyn = k;
  try { localStorage.setItem('skref_kyn', k); } catch (e) {}
  syncKyn(); SFX.tap();
}
function syncKyn() {
  document.querySelectorAll('#title-kyn [data-kyn]').forEach(b => { b.classList.toggle('on', b.dataset.kyn === leikKyn); b.setAttribute('aria-pressed', b.dataset.kyn === leikKyn); });
}
// Leikurinn hefst ekki fyrr en kyn er valið. Skilar true ef það vantar og bendir þá á reitinn
function vantarKyn() {
  if (leikKyn) return false;
  const e = document.getElementById('title-kyn'); e.classList.remove('vantar'); void e.offsetWidth; e.classList.add('vantar');
  SFX.crash(); return true;
}
