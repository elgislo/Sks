// ============================================================================
// LEIÐSÖGN spilaborðsins (dagbókin). tutorials.js kallar á hefja / naesta / loka.
// merkja = auðkenni á borðinu sem ramminn lýsir upp. Ramminn er sérlag, borðið sjálft hreyfist ekki
// ============================================================================
const LEID = (() => {
  const pr = n => Math.round(n * 100) + '%';
  const SKREF = [
    { merkja: ['askorun'], titill: 'Áskorun dagsins', texti: () => `Þetta er það sem ${clientName()} þarf að takast á við í dag. Þið hafið <b>${BORD4_TOLUR.lotur} lotur</b> til að vinna úr því, frá morgni til kvölds.<br><br>Undir nafninu stendur <b>regla dagsins</b>. Hún breytist á milli daga.`,
      ot: 'Í iðjuþjálfun er skoðað hvernig manneskjan, umhverfið og iðjan spila saman þegar eitthvað hindrar daglegt líf (CMOP-E).' },
    { merkja: ['hond', 'reitir'], titill: 'Kassarnir þrír', texti: () => 'Í hverri lotu velur þú eitt spil í hvern kassa:<br><b class="g">Gera</b> er iðjan sjálf. Talan sýnir hve <b>krefjandi</b> hún er.<br><b class="p">Undirbúa</b> og <b class="h">Hvílast</b> gefa <b>stuðning</b> til að ráða við hana.<br><br>Ýttu á spil til að velja það og aftur til að hætta við.',
      ot: 'Krefjandi iðja kallar á góðan undirbúning og hvíld. Undirbúningur gerir verkið viðráðanlegra og hvíld gefur orku til að halda áfram.' },
    { merkja: ['lotan'], titill: 'Flow', texti: () => `<b>Flow</b>, eða flæði, er þegar maður gleymir sér í því sem maður er að gera. Tíminn hverfur og iðjan verður ánægjuleg í sjálfri sér.<br><br>${clientName()} á mesta möguleika á því þegar <b>stuðningurinn er jafn mikill og iðjan er krefjandi</b>. Sé hún of létt leiðist manni, sé hún of erfið verður hún yfirþyrmandi.`,
      ot: 'Sálfræðingurinn Mihaly Csikszentmihalyi setti fram hugmyndina um flow og gerði hana þekkta með samnefndri bók árið 1990.' },
    { merkja: ['mark'], titill: 'Þreyta', texti: () => `Ef lotan verður <b class="r">Of þung</b> bætist við þreyta. Við <b>${BORD4_TOLUR.bakslag} þreytumerki</b> verður <b class="r">bakslag</b> og dagurinn endar strax.<br><br>Það er betra að fara aðeins of létt en of þungt.`,
      ot: 'Bakslag er eðlilegur hluti af bata. Það segir þér að kröfurnar voru of miklar þann daginn.' },
    { merkja: ['moho'], titill: 'MOHOST-sviðin', texti: () => `Hér sérðu hvernig ${clientName('dat')} gengur að taka þátt í daglegu lífi. Hvert spil sem þú notar styrkir <b>eitt svið</b>, það sem stendur á spilinu.<br><br>Sviðin hækka <b>R → I → A → F</b>. Til að útskrifast þurfa öll sex að ná <b>A eða F</b>, og minnst tvö <b>F</b>.`,
      ot: 'MOHOST metur þátttöku: F styður hana, A leyfir hana, I hamlar henni og R kemur í veg fyrir hana.' },
    { merkja: ['★'], titill: '★-spilin', texti: () => `Spil með <b>★</b> eru markmiðin og kjarnaverkefnið, það sem skiptir ${clientName('acc')} mestu máli. Þau gefa <b>alltaf fullt XP</b> og styrkjast þegar þú spilar þau.<br><br>Þau geta verið þung. Safnaðu góðum stuðningi áður en þú notar þau.`,
      ot: 'Í COPM velur skjólstæðingurinn sjálfur markmiðin sín. Iðja sem hefur merkingu skilar mestu.' },
    { merkja: ['bjarg', 'spila'], titill: 'Bjargráð', texti: () => `Taskan geymir <b>bjargráðin</b> sem ${clientName()} hefur lært. Þú sérð aðeins þau sem eiga við daginn, mest þrjú. Hvert má nota <b>einu sinni á dag</b>.<br><br>Þegar öll þrjú spilin eru komin á sinn stað ýtir þú á <b>Spila</b>.`,
      ot: 'Bjargráð eru aðferðir sem skjólstæðingurinn getur notað sjálfur þegar álag eða þreyta eykst.' }
  ];
  const el = (id, merki = 'div') => { let e = document.getElementById(id); if (!e) { e = document.createElement(merki); e.id = id; document.body.append(e); } return e; };
  // Einn kassi á hvert auðkenni. '★' = ★-spilin á hendi (öll höndin ef ekkert þeirra er þar)
  const daldi = els => {
    const R = els.map(e => e.getBoundingClientRect()).filter(r => r.width > 2 && r.height > 2); if (!R.length) return null;
    const p = 6, x = Math.max(4, Math.min(...R.map(r => r.left)) - p), y = Math.max(4, Math.min(...R.map(r => r.top)) - p);
    return { x, y, b: Math.min(innerWidth - 4, Math.max(...R.map(r => r.right)) + p) - x, h: Math.min(innerHeight - 4, Math.max(...R.map(r => r.bottom)) + p) - y };
  };
  const kassi = m => {
    if (m === 'lotan') return daldi(['reitir', 'bru'].map(i => document.getElementById('b4-' + i)).flatMap(e => [e, ...e.children]));
    const e = document.getElementById('b4-' + (m === '★' ? 'hond' : m)); if (!e) return null;
    if (m === '★') { const st = [...e.querySelectorAll('.sp')].filter(x => (S.hand.find(h => h.uid === x.dataset.u) || {}).id && (c => c.type === 'core' || c.isCopmGoal)(CARDS[S.hand.find(h => h.uid === x.dataset.u).id])); return daldi(st.length ? st : [...e.querySelectorAll('.sp')]); }
    if (m === 'hond') return daldi([...e.querySelectorAll('.sp')]);
    if (m === 'askorun') {      // óvætturinn er teiknaður á striga, svo kassinn er mældur út frá heitinu og tölunni
      const a = e.querySelector('h2').getBoundingClientRect(), s = document.getElementById('b4-sida'), k = document.getElementById('b4-inni').getBoundingClientRect(), z = k.width / document.getElementById('b4-inni').offsetWidth, d = daldi([e, ...e.querySelectorAll('.ov-lag *, h2, .regla')]);
      if (s.classList.contains('simi')) return d; const l = s.classList.contains('ligg'), x = a.left - (l ? 30 : 140) * z, y = Math.max(4, d.y), ne = a.top + (l ? 82 : 152) * z;
      return { x, y, b: Math.max(d.x + d.b, k.left + (l ? 836 : 816) * z) - x, h: ne - y };
    }
    return daldi(e.children.length && m !== 'bjarg' && m !== 'spila' ? [e, ...e.children] : [e]);
  };
  function stadsetja() {
    const lag = el('leid-rammi'), kort = document.getElementById('spot-card'), K = SKREF[spotIdx].merkja.map(kassi).filter(Boolean); lag.textContent = ''; if (!K.length) return;
    const skuggi = document.createElement('i'), W = innerWidth, V = innerHeight; lag.append(skuggi);
    skuggi.style.clipPath = `path(evenodd, "M0 0H${W}V${V}H0Z${K.map(k => `M${k.x} ${k.y}h${k.b}v${k.h}h${-k.b}Z`).join('')}")`;
    for (const k of K) { const r = document.createElement('b'); Object.assign(r.style, { left: k.x + 'px', top: k.y + 'px', width: k.b + 'px', height: k.h + 'px' }); lag.append(r); }
    const k = K.reduce((a, c) => { const x = Math.min(a.x, c.x), y = Math.min(a.y, c.y); return { x, y, b: Math.max(a.x + a.b, c.x + c.b) - x, h: Math.max(a.y + a.h, c.y + c.h) - y }; });
    // Spjaldið fer þangað sem það hylur minnst af því sem er verið að sýna
    const B = kort.offsetWidth, H = kort.offsetHeight, m = 10, X = [innerWidth / 2 - B / 2, m, innerWidth - B - m], Y = [k.y + k.h + m, k.y - H - m, m, innerHeight - H - m, innerHeight / 2 - H / 2];
    let best = null;
    for (const [i, y0] of Y.entries()) for (const [j, x0] of [k.x + k.b / 2 - B / 2, ...X, k.x + k.b + m, k.x - B - m].entries()) {
      const x = Math.max(m, Math.min(innerWidth - B - m, x0)), y = Math.max(m, Math.min(innerHeight - H - m, y0));
      const sk = K.reduce((a, c) => a + Math.max(0, Math.min(x + B, c.x + c.b) - Math.max(x, c.x)) * Math.max(0, Math.min(y + H, c.y + c.h) - Math.max(y, c.y)), 0) + i * 3 + j; if (!best || sk < best[0]) best = [sk, x, y];
    }
    Object.assign(kort.style, { left: best[1] + 'px', top: best[2] + 'px' });
  }
  function syna() {
    const kort = document.getElementById('spot-card'), hula = document.getElementById('spot-dim'), ja = spotIdx >= 0 && spotIdx < SKREF.length;
    document.body.classList.toggle('leid', ja); hula.classList.toggle('hidden', !ja); kort.classList.toggle('hidden', !ja); el('leid-rammi').hidden = !ja; if (!ja) { kort.style.left = kort.style.top = ''; return; }
    const s = SKREF[spotIdx]; document.getElementById('spot-step-lbl').textContent = `${s.titill} · ${spotIdx + 1}/${SKREF.length}`;
    document.getElementById('spot-text').innerHTML = s.texti(); document.getElementById('spot-ot').textContent = s.ot; document.getElementById('spot-ot-box').classList.remove('hidden');
    let bak = document.getElementById('spot-bak'); if (!bak) { bak = document.createElement('button'); bak.id = 'spot-bak'; bak.textContent = 'Til baka'; bak.onclick = () => { if (spotIdx > 0) { spotIdx--; SFX.tap(); syna(); } }; document.getElementById('btn-spot-skip').before(bak); }
    bak.hidden = !spotIdx;
    document.getElementById('spot-next-btn').textContent = spotIdx === SKREF.length - 1 ? 'Byrja' : 'Næsta'; stadsetja();
  }
  addEventListener('resize', () => { if (spotIdx >= 0 && opin()) requestAnimationFrame(() => { if (opin()) stadsetja(); }); });
  const opin = () => document.body.classList.contains('leid');
  return {
    opin,
    hefja() { if (!S || S.phase !== 'table' || S.busy) return; spotIdx = 0; syna(); },
    naesta() { spotIdx++; SFX.tap(); if (spotIdx >= SKREF.length) this.loka(true); else syna(); },
    loka(hljodlaust) { spotIdx = -1; syna(); if (!hljodlaust) SFX.tap(); }
  };
})();
