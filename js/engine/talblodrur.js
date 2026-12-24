// ============================================================================
// TALBLÖÐRUR: samtal með pixel-blöðrum á #scr-dlg (útlit í css/talblodrur.css)
//
// Leggst OFAN Á venjulega viðtalið: renderDlg() fyllir #dlg-choices eins og áður
// og hér eru sömu hnappar sýndir í svarblöðru iðjuþjálfans. Smellur á svar kallar
// á upprunalega hnappinn, svo leikreglur, saga og SVINDL breytast ekki.
//
// Virkt þegar skjólstæðingurinn hefur visuals.tal, mælt í hnitum teikningarinnar:
//   hvirfill = efsti pixill höfuðsins, munnur = hæð munnsins, haka = rétt neðan við
//   hökuna, kinn = hægri brún höfuðsins, bord = hvar borðbrúnin sker líkamann (sími)
//   A) 128×128 myndaskrá (Jónas):   { hvirfill, munnur, haka, kinn, bord }
//   B) teiknað í kóða (Sigrún, Arnar): sama og { midja, pcX, pcY } að auki, þ.e. miðja
//      höfuðsins og hliðrunin (dx, dy) sem teiknifallið notar sjálft á PC
//
// TALBLODRUR.render(strax)  teiknar samtalið (strax: enginn innsláttur, t.d. fram/aftur)
// TALBLODRUR.stoppa()       hreinsar tímastilli og felur blöðrurnar
// TALBLODRUR.an(texti)      tekur ytri gæsalappir af línu (eflingartíminn og Stiginn)
// TALBLODRUR.senuOpts()     { hofudY eða figura, bordY } fyrir drawVnScene (sími og tafla)
// ============================================================================
const TALBLODRUR = (() => {
  // Pixlakort klippt úr „Asperite vinnumappa/talblöðrur.png“ og færð á 1:1 net.
  // bolur er 11×11: 5 px horn, 1 px miðja sem teygist, 5 px horn. Efstu „skorun“ raðir
  // stélsins leggjast yfir neðri ramma bolsins.
  const KORT = {
    krem: {
      litir: { a: '#f5e8cc', b: '#c1a683', c: '#4e3028', d: '#e8d8b9', e: '#683d30', f: '#ab8160', g: '#2d181b', h: '#d2b594' },
      bolur: ['....ccc....', '...eaaae...', '..eaabaae..', '.caababaae.', 'caabaaabaac', 'cabaaaaabac', 'caabaaabadc', '.caababadc.', '..eaabade..', '...eddde...', '....ccc....'],
      stel: ['bbdaaaaabb', 'dabaaaaabd', 'cccfaaaabc', '...gfaaabc', '....gfaahe', '.....cbahe', '......gfhc', '.......cec'],
      skorun: 3
    },
    bla: {
      litir: { a: '#d2ebf8', b: '#f1f9fe', c: '#9ec4e0', d: '#3c597a', e: '#2b476a', f: '#bbd9ed' },
      bolur: ['..ddddddd..', '.efbbbbbfd.', 'dcbaaaaabad', 'dbaaaaaaabd', 'daaaaaaaaad', 'daaaaaaaaad', 'daaaaaaaaad', 'daaaaaaaaad', 'dcaaaaaaacd', '.dcccccccd.', '..ddddddd..'],
      stel: ['ccaaaaac', 'ddaaaacd', '.daaafe.', '.daaad..', '.daad...', '.dad....', '.dd.....'],
      skorun: 2
    }
  };
  // Jersey 20 er skarpast í nákvæmlega 20 px. Í litlum símum fækkar línum blöðrunnar fyrst (hún skiptist á fleiri
  // síður) og letrið minnkar aðeins ef það dugar ekki. Skjárinn á aldrei að skruna
  const PC = { u: 4, letur: 'Jersey 15', rod: [[99, 26], [99, 24], [99, 22], [99, 20], [99, 18]], stafir: 330 };
  const SIMI = { u: 3, letur: 'Jersey 20', rod: [[4, 20], [3, 20], [2, 20], [2, 18], [2, 16]], stafir: 165 };
  const HRADI = 45;            // stafir á sekúndu
  const HUD = 46;              // hæð nafns og Trausts efst
  const KRISA_LYFT = 14;       // krísusamtal í síma: skjólstæðingurinn stendur, svo meira sést af bolnum yfir borðinu
  const NEDST = 24;            // bil undir svörunum (stélið og prófunartakkarnir)

  let virkt = false, timi = 0, hlutir = null, sidastiTexti = null, hlustar = false;

  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const px = n => Math.round(n) + 'px';
  const skjar = () => document.getElementById('scr-dlg');
  const kyrrt = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tal = () => (typeof ACTIVE_CLIENT !== 'undefined' && ACTIVE_CLIENT && ACTIVE_CLIENT.visuals && ACTIVE_CLIENT.visuals.tal) || null;
  const krisa = () => S.phase === 'crisis';
  // 1. viðtal, kvöldsamtöl og krísusamtal. Matsblaðið og símtölin (símaskelin) hafa sitt eigið útlit.
  const aVid = () => {
    if (!S || !tal() || S.showPeer) return false;
    if (S.phase === 'init_dlg') return S.interviewSub !== 'deduce';
    return krisa() || S.phase === 'fu_dlg' && S.fuSub !== 'deduce' && !getActivePhoneChatBlock();
  };
  // Textinn sem gamla talboxið sýnir (eftir val á kvöldin er það S.fuReactionText, ekki S.dlgText)
  const talTexti = () => document.getElementById('dlg-text').textContent;

  // --- Pixlamyndir -----------------------------------------------------------
  const spegla = r => r.map(l => [...l].reverse().join(''));
  const snuaTilVinstri = r => [...r[0]].map((_, y) => [...r].reverse().map(l => l[y]).join(''));
  const geymsla = {};
  function mynd(lykill, radir, litir, u) {
    const k = lykill + u;
    if (geymsla[k]) return geymsla[k];
    const c = document.createElement('canvas');
    c.width = radir[0].length * u; c.height = radir.length * u;
    const x = c.getContext('2d');
    radir.forEach((l, j) => [...l].forEach((s, i) => { if (s !== '.') { x.fillStyle = litir[s]; x.fillRect(i * u, j * u, u, u); } }));
    return (geymsla[k] = { url: c.toDataURL(), w: c.width, h: c.height });
  }
  function stelMynd(m) {
    const i = el('img', 'tal-stel');
    i.alt = ''; i.src = m.url; i.width = m.w; i.height = m.h;
    return i;
  }

  // --- Texti -----------------------------------------------------------------
  const hreinsa = t => String(t || '').replace(/[\p{Extended_Pictographic}\uFE0F▶◀✓•]\s*/gu, m => (m[0] === '•' ? '• ' : '')).replace(/^[\s•]+/, '').replace(/\s+/g, ' ').replace(/ ([).,!?])/g, '$1').trim();
  const anGaesalappa = t => String(t || '').trim().replace(/^„|“$/g, '');
  // „(Jónas nemur staðar.) „Fimm mínútur…““: sviðslýsingin fremst er ekki tal og fær eigin síðu
  function sundur(t) {
    const m = String(t || '').trim().match(/^\(([^()]+)\)\s*(„[\s\S]+)$/);
    return m ? { lysing: m[1], tal: anGaesalappa(m[2]) } : { lysing: '', tal: anGaesalappa(t) };
  }
  // Skiptir löngum texta á setningaskilum
  function skipta(t, max) {
    const brot = t.match(/[.!?…]*[^.!?…]+(?:[.!?…]+[“"‘’']*\s*|$)/g) || [t], setn = [], ut = [''];
    // „Dr. Einar“, „t.d.“, „2.0“ og framhald með litlum staf eru ekki setningaskil
    brot.forEach(b => {
      if (setn.length && (/^[\s“‘’',—-]*\p{Ll}/u.test(b) || /(^|[\s(.])(Dr|kl|nr|\p{L}|\d+)\.\s*$/u.test(setn[setn.length - 1]))) setn[setn.length - 1] += b;
      else setn.push(b);
    });
    // Setning sem er ein og sér of löng skiptist við þankastrik, kommu eða í versta falli bil
    for (let i = 0; i < setn.length; i++) {
      if (setn[i].trim().length <= max) continue;
      const hluti = setn[i].slice(0, max), m = hluti.match(/^.*(?:\s—|,)\s/s) || hluti.match(/^.*\s/s);
      if (m) setn.splice(i, 1, m[0], setn[i].slice(m[0].length));
    }
    setn.forEach(s => {
      if (ut[ut.length - 1] && (ut[ut.length - 1] + s).trim().length > max) ut.push('');
      ut[ut.length - 1] += s;
    });
    return ut.map(s => s.trim()).filter(Boolean);
  }

  // --- Staðsetning höfuðsins ---------------------------------------------------
  const erPc = () => getSceneViewMode() === 'pc';
  // Hvirfillinn í síma: eins ofarlega og hægt er með plássi fyrir fjögurra línu blöðru
  // (á háum skjám færist hann aðeins niður svo borðið verði ekki autt)
  const hvirfillSimi = () => 2 * Math.ceil((HUD + hlutir.linur * 20 + 10 * SIMI.u + 5 * SIMI.u - 4
    + Math.max(leidHaed(), (skjar().clientHeight - 700) * 0.45)) / 2);
  const leidHaed = () => (hlutir && hlutir.leid && !hlutir.leidNidri ? hlutir.leid.offsetHeight + 6 : 0);
  const teiknadur = t => t.midja != null;
  const maeli = t => (teiknadur(t) ? 1 : 2);      // CSS px á hverja einingu teikningarinnar í síma
  function senuOpts() {
    if (!virkt || erPc()) return {};
    const t = tal(), stendur = krisa() ? KRISA_LYFT : 0;
    if (teiknadur(t)) {
      const y = hvirfillSimi() - t.hvirfill;
      return { figura: { midja: t.midja, y }, bordY: Math.round((y + t.bord) / 2) + stendur, bordSkuggi: krisa() };
    }
    const hofudY = hvirfillSimi() / 2 - t.hvirfill;
    return { hofudY, bordY: hofudY + t.bord + stendur, bordSkuggi: krisa() };
  }

  function stoppa() {
    clearInterval(timi); timi = 0;
    virkt = false; hlutir = null; sidastiTexti = null;
    const s = skjar();
    if (s) s.classList.remove('tal-on', 'tal-krisa');
    document.getElementById('tal-lag')?.replaceChildren();
  }

  function render(strax) {
    if (!aVid()) { const t = sidastiTexti; stoppa(); sidastiTexti = t; return; }   // matsblaðið: textinn á ekki að skrifast aftur út
    clearInterval(timi); timi = 0;
    const s = skjar(), lag = document.getElementById('tal-lag');
    if (!lag) return;
    virkt = true;
    s.classList.add('tal-on');
    s.classList.toggle('tal-krisa', krisa());
    s.scrollTop = 0;
    lag.replaceChildren();

    const bladra = el('div', 'tal-bladra'), p = el('p'), sed = el('span'), osed = el('span', 'tal-osed');
    p.setAttribute('aria-hidden', 'true'); p.append(sed, osed);
    const afram = el('button', 'tal-afram'); afram.type = 'button'; afram.setAttribute('aria-label', 'Áfram');
    bladra.append(p, afram);
    const lesid = el('div', 'tal-hljodlaust', talTexti()); lesid.setAttribute('role', 'status');

    // Svörin: sömu hnappar og renderDlg() setti í #dlg-choices
    const svor = el('div', 'tal-svor bida'), inni = el('div', 'tal-svor-inni');
    svor.append(inni);
    lag.append(lesid, bladra);
    // Aðeins „Áfram“ í boði: þá tekur ▼ í talblöðrunni við og engin svarblaðra birtist
    const framhald = document.querySelector('#dlg-choices .dlg-afram');
    if (!framhald) lag.append(svor);
    const haus = document.querySelector('#dlg-choices .dlg-haus');
    if (haus) inni.append(el('p', 'tal-haus', hreinsa(haus.textContent)));
    let devRad = null;
    document.querySelectorAll('#dlg-choices button').forEach(upp => {
      if (upp === framhald) return;
      const dev = upp.classList.contains('dev-quick-btn'), undir = upp.querySelector('.choice-sub');
      const adal = undir ? upp.textContent.replace(undir.textContent, '') : upp.textContent;
      const extraCls = dev
        ? (upp.classList.contains('dev-next-ok') ? ' dev-next-ok' : upp.classList.contains('dev-next-bad') ? ' dev-next-bad' : '')
        : '';
      const b = el('button', dev ? `dev-quick-btn tal-dev${extraCls}` : (upp.classList.contains('gold') ? 'tal-gull' : ''), dev ? upp.textContent : anGaesalappa(hreinsa(adal)));
      if (undir) b.append(el('span', 'tal-undir', hreinsa(undir.textContent)));
      b.type = 'button';
      b.disabled = upp.disabled;
      if (upp.title) b.title = upp.title;
      b.onclick = () => upp.click();
      if (dev) {
        if (!devRad) { devRad = el('div', 'tal-dev-rad'); lag.append(devRad); }
        devRad.append(b);
      } else {
        inni.append(b);
      }
    });

    let fb = null;
    if (S.dlgFb) {
      fb = el('div', 'tal-endurgjof' + (S.dlgFb.kind === 'neg' ? ' neg' : ''), hreinsa(S.dlgFb.text));
      lag.append(fb);
    }

    // Krísusamtal: þrjú rétt svör í röð. Teljarinn situr þar sem endurgjöfin er annars.
    if (krisa()) {
      const alls = getCrisisSteps().length;
      fb = el('div', 'tal-endurgjof tal-teljari');
      fb.setAttribute('role', 'img');
      fb.setAttribute('aria-label', `Rétt svör: ${S.crisisStep} af ${alls}`);
      for (let i = 0; i < alls; i++) fb.append(el('i', i < S.crisisStep ? 'buid' : (i === S.crisisStep ? 'nuna' : '')));
      fb.append(el('span', '', `${Math.min(S.crisisStep + 1, alls)}/${alls}`));
      lag.append(fb);
    }

    // Leiðbeiningarnar úr #dlg-choices í boxi efst; smellur lokar þeim þar til texti þeirra breytist (S svo sagan muni það)
    let leid = null;
    // (krísusamtal: viðvörunin sem er annars í #dlg-fb)
    const leidTexti = document.querySelector(krisa() ? '#dlg-fb' : '#dlg-choices .dlg-leid');
    const leidStrengur = leidTexti ? hreinsa(leidTexti.textContent).replace(/:$/, '.') : '';
    if (leidStrengur && S.talLeidLokad !== leidStrengur) {
      leid = el('button', 'tal-leid' + (krisa() ? (S.crisisSaved ? ' pos' : ' neg') : ''), leidStrengur);
      leid.type = 'button'; leid.title = 'Loka leiðbeiningum';
      leid.onclick = () => {
        S.talLeidLokad = leidStrengur;
        leid.remove();
        if (hlutir) { hlutir.leid = null; radaUpp(); }
        SFX.tap();
      };
      lag.append(leid);
    }

    const sami = talTexti() === sidastiTexti;
    sidastiTexti = talTexti();
    hlutir = { lag, bladra, p, sed, osed, afram, svor, inni, framhald, fb, leid, nr: 0, n: 0, sidur: [''], lysingar: 0, linur: 4, leidNidri: false, stel: null, svorStel: null, buid: !!strax || sami || kyrrt() };
    bladra.onclick = smellur;
    radaUpp();
    if (hlutir.buid) { hlutir.nr = hlutir.sidur.length - 1; klara(); }
    else skrifa();
    hlustaEinuSinni();
  }

  // --- Innsláttur ------------------------------------------------------------
  function syna() {
    const h = hlutir, t = h.sidur[h.nr] || '';
    h.bladra.classList.toggle('tal-lysing', h.nr < h.lysingar);
    h.sed.textContent = t.slice(0, h.n); h.osed.textContent = t.slice(h.n);
  }
  function klara() {
    clearInterval(timi); timi = 0;
    const h = hlutir;
    h.n = (h.sidur[h.nr] || '').length; syna();
    const sidast = h.nr >= h.sidur.length - 1;
    h.buid = sidast;
    h.afram.hidden = sidast && !h.framhald;
    h.svor.classList.toggle('bida', !sidast || (h.leidNidri && !!h.leid));
    stadsetja();
  }
  function skrifa() {
    clearInterval(timi);
    const h = hlutir;
    h.n = 0; h.afram.hidden = true; syna(); stadsetja();
    const t0 = performance.now();
    timi = setInterval(() => {
      if (hlutir !== h) return;
      h.n = Math.floor((performance.now() - t0) / 1000 * HRADI);
      if (h.n >= h.sidur[h.nr].length) klara(); else syna();
    }, 33);
  }
  function smellur() {
    const h = hlutir;
    if (!h) return;
    if (h.n < h.sidur[h.nr].length) klara();
    else if (h.nr < h.sidur.length - 1) { h.nr++; if (kyrrt()) klara(); else skrifa(); }
    else if (h.framhald) h.framhald.click();
  }

  // --- Uppröðun --------------------------------------------------------------
  // Velur letur og blaðsíðuskiptingu fyrir skjáinn og staðsetur svo allt
  function radaUpp() {
    const h = hlutir, s = skjar();
    if (!h || !s || !s.clientHeight) return;
    const pc = erPc(), F = pc ? PC : SIMI, u = F.u;
    const st = (k, v) => h.lag.style.setProperty(k, v);
    st('--tal-u', u); st('--tal-sneid', 5 * u); st('--tal-letur', `'${F.letur}'`);
    st('--tal-krem', `url(${mynd('krem', KORT.krem.bolur, KORT.krem.litir, u).url})`);
    st('--tal-bla', `url(${mynd('bla', KORT.bla.bolur, KORT.bla.litir, u).url})`);
    h.stel?.remove(); h.svorStel?.remove();
    h.kStel = pc ? mynd('kremV', snuaTilVinstri(spegla(KORT.krem.stel)), KORT.krem.litir, u) : mynd('kremN', KORT.krem.stel, KORT.krem.litir, u);
    h.bStel = mynd('blaH', spegla(KORT.bla.stel), KORT.bla.litir, u);
    h.bladra.append(h.stel = stelMynd(h.kStel));
    h.svor.append(h.svorStel = stelMynd(h.bStel));
    h.svorStel.style.right = px(4 * u);
    h.svorStel.style.bottom = px(-5 * u - (h.bStel.h - KORT.bla.skorun * u));

    const { lysing, tal: texti } = sundur(talTexti()), vorBuin = h.buid;
    // Sími: rúmist leiðbeiningarboxið ekki fyrir ofan fer það neðst, þar sem svörin koma þegar því er lokað
    const rod = !pc && h.leid ? [F.rod[0], 'nidur', ...F.rod] : F.rod;
    h.leidNidri = false;
    for (const val of rod) {
      if (val === 'nidur') { h.leidNidri = true; continue; }
      const [linur, staerd] = val;
      h.linur = linur;
      st('--tal-staerd', staerd + 'px');
      breiddir();
      let max = F.stafir;
      const ofHa = t => { h.sed.textContent = t; h.osed.textContent = ''; return h.p.offsetHeight > linur * staerd + 2; };
      do {
        const l = lysing ? skipta(lysing, max) : [];
        h.lysingar = l.length; h.sidur = [...l, ...skipta(texti, max)]; max -= 10;
        if (!h.sidur.length) h.sidur = [''];
      } while (max > 30 && h.sidur.some(ofHa));
      // Hæsta síðan ræður því hvort allt kemst fyrir
      const lengst = h.sidur.reduce((a, b) => (b.length > a.length ? b : a), '');
      h.sed.textContent = lengst; h.osed.textContent = '';
      if (thorf() <= s.clientHeight) break;
    }
    h.nr = vorBuin ? h.sidur.length - 1 : Math.min(h.nr, h.sidur.length - 1);
    // Síðan var fullskrifuð: hún á að vera það áfram þótt skiptingin breytist með skjánum
    if (vorBuin || (!timi && h.n > 0)) { klara(); return; }
    h.n = Math.min(h.n, h.sidur[h.nr].length);
    syna(); stadsetja();
  }

  // Kinn, munnur og hvirfill á PC (CSS px), reiknað eins og í drawVnCharacter
  function hofudPc() {
    const s = skjar(), t = tal(), B = s.clientWidth, H = s.clientHeight;
    const k = Math.max(2, Math.min(Math.floor(H / 245), Math.floor(B / 360)));
    if (teiknadur(t)) return { kinn: (t.kinn + t.pcX) * k, munnur: (t.munnur + t.pcY) * k, hvirfill: (t.hvirfill + t.pcY) * k };
    // 128 px mynd, miðja í 22% af breidd
    const W = Math.round(B / k), sz = Math.round(H / k) >= 210 ? 256 : 128, m = sz / 128 * k;
    const x = Math.max(-Math.round(sz * 0.14), Math.round(W * 0.22 - sz / 2)) * k;
    return { kinn: x + t.kinn * m, munnur: H - (128 - t.munnur) * m, hvirfill: H - (128 - t.hvirfill) * m };
  }
  function breiddir() {
    const h = hlutir, B = skjar().clientWidth;
    if (erPc()) {
      h.vinstri = hofudPc().kinn + h.kStel.w - KORT.krem.skorun * PC.u;
      h.breidd = Math.min(B - h.vinstri - 22, 820);
      h.svorVinstri = B - 22 - h.breidd;
    } else {
      h.breidd = Math.min(B - 16, 560);
      h.vinstri = h.svorVinstri = Math.round((B - h.breidd) / 2);
    }
    h.bladra.style.left = px(h.vinstri); h.bladra.style.width = px(h.breidd);
    h.svor.style.left = px(h.svorVinstri); h.svor.style.width = px(h.breidd);
    h.efst = HUD;
    if (h.leid) {
      const pc = erPc();
      h.leid.style.width = px(pc ? h.vinstri - 26 : h.breidd);
      h.leid.style.left = px(pc ? 10 : h.vinstri);
      // PC: fyrir ofan höfuðið ef þar er pláss, annars fyrir ofan talblöðruna
      if (pc && hofudPc().hvirfill < HUD + h.leid.offsetHeight + 4) {
        h.leid.style.left = px(h.vinstri);
        h.leid.style.width = px(Math.min(h.breidd, 620));
        h.efst = HUD + h.leid.offsetHeight + 8;
      }
    }
    if (h.fb) { h.fb.style.left = px((erPc() ? h.vinstri : h.svorVinstri) + 8); h.fb.style.maxWidth = px(h.breidd - 16); }
  }
  const fbHaed = () => (hlutir.fb ? hlutir.fb.offsetHeight + 8 : 0);
  // Minnsta hæð sem rúmar allt án þess að neitt skarist
  function thorf() {
    const h = hlutir;
    const efst = erPc() ? h.efst + h.bladra.offsetHeight + 14 : hvirfillSimi() + maeli(tal()) * (tal().haka - tal().hvirfill);
    return efst + fbHaed() + h.svor.offsetHeight + NEDST;
  }
  function stadsetja() {
    const h = hlutir, s = skjar();
    if (!h || !s.clientHeight) return;
    const pc = erPc(), u = pc ? PC.u : SIMI.u;
    breiddir();
    // Varaleið ef ekkert í rod dugar: senan lengist, svo ekkert svar týnist
    const H = Math.max(s.clientHeight, thorf());
    h.lag.style.height = px(H);
    s.style.setProperty('--tal-h', px(H));
    const svorTop = H - NEDST - h.svor.offsetHeight, bh = h.bladra.offsetHeight;
    h.svor.style.top = px(svorTop);
    if (h.leid) h.leid.style.top = h.leidNidri ? px(H - NEDST - h.leid.offsetHeight) : '';
    if (pc) {
      const munnur = hofudPc().munnur;
      const top = Math.max(h.efst, Math.min(munnur - bh * 0.6, svorTop - 14 - fbHaed() - bh));
      h.bladra.style.top = px(top);
      if (h.fb) h.fb.style.top = px(top + bh + 8);
      const y = Math.max(5 * u, Math.min(bh - 6 * u - h.kStel.h, munnur - top - h.kStel.h / 2));
      h.stel.style.left = px(-5 * u - (h.kStel.w - KORT.krem.skorun * u));
      h.stel.style.top = px(y - 5 * u);
    } else {
      const nidur = h.kStel.h - KORT.krem.skorun * u;
      h.bladra.style.top = px(hvirfillSimi() + 4 - nidur - bh);
      h.stel.style.left = px(h.breidd / 2 - 5 * u - h.kStel.w + 10);
      h.stel.style.bottom = px(-5 * u - nidur);
      if (h.fb) h.fb.style.top = px(svorTop - h.fb.offsetHeight - 8);
    }
    if (typeof redrawActiveScenes === 'function') redrawActiveScenes(false);
  }

  // Skjástærð, skipt um ham (PC/TAFLA/SÍMI) og letur sem hleðst seint
  function hlustaEinuSinni() {
    if (hlustar) return;
    hlustar = true;
    const aftur = () => { if (virkt && hlutir) radaUpp(); };
    if (typeof ResizeObserver === 'function') new ResizeObserver(aftur).observe(skjar());
    document.fonts?.addEventListener?.('loadingdone', aftur);
    if (typeof MutationObserver === 'function') {
      let hamur = getSceneViewMode();
      new MutationObserver(() => { const nu = getSceneViewMode(); if (nu !== hamur) { hamur = nu; aftur(); } })
        .observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }

  // Sömu blöðrur í CSS annars staðar (eflingartíminn, Stiginn): --bl-krem, --bl-bla og stélin í 3 px pixlum
  [['krem', 'krem', KORT.krem.bolur, 'krem'], ['bla', 'bla', KORT.bla.bolur, 'bla'],
    ['stel-n', 'kremN', KORT.krem.stel, 'krem'], ['stel-v', 'kremV', snuaTilVinstri(spegla(KORT.krem.stel)), 'krem']]
    .forEach(([nafn, lykill, radir, k]) => document.documentElement.style.setProperty('--bl-' + nafn, `url(${mynd(lykill, radir, KORT[k].litir, 3).url})`));
  // Gæsalappir utan um alla línuna eru óþarfar í talblöðru
  const an = t => String(t || '').trim().replace(/^„([^„“]*)“$/, '$1');

  // Flettir yfir á næstu síðu í fjölsíðna talblöðru (fyrir græna/rauða Next-takkann)
  function fletti() {
    const h = hlutir;
    if (!virkt || !h || h.nr >= h.sidur.length - 1) return false;
    if (h.n < h.sidur[h.nr].length) klara();
    else { h.nr++; klara(); }
    return true;
  }

  return { render, stoppa, senuOpts, an, fletti };
})();
