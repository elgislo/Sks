// ============================================================================
// PIXEL-ART FX, AGNIR, AFTERIMAGES, ORB-SLÓÐIR & LEVEL-UP (js/engine/fx.js)
// Samræmt nýju pixel-áhrifunum úr útlit spil.html!
// ============================================================================

(function extendTableSfx() {
  if (typeof SFX === 'undefined' || typeof tone !== 'function') return;
  SFX.playCard = (i = 0) => {
    const base = 440 + i * 115;
    tone(base, 0.09, 'triangle', 0.09);
    tone(base * 1.5, 0.08, 'sine', 0.05, 0.03);
  };
  SFX.comboHit = (mult = 1.0) => {
    tone(135, 0.14, 'sawtooth', 0.1);
    tone(380 + Math.min(2.5, mult) * 95, 0.12, 'triangle', 0.11, 0.02);
    tone(620 + Math.min(2.5, mult) * 115, 0.16, 'sine', 0.08, 0.06);
  };
  SFX.shatter = () => {
    [220, 330, 440, 587, 784, 1046, 1318, 1568].forEach((n, i) => {
      tone(n, 0.22, i % 2 ? 'triangle' : 'square', 0.085, i * 0.04);
    });
    tone(110, 0.42, 'sawtooth', 0.1, 0);
  };
  SFX.xpTick = (i = 0) => tone(660 + (i % 6) * 55, 0.05, 'sine', 0.045);
  SFX.levelUp = () => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
    notes.forEach((f, i) => {
      tone(f, 0.25, i % 2 ? 'square' : 'triangle', 0.085, i * 0.055);
      tone(f * 0.5, 0.26, 'sawtooth', 0.055, i * 0.055);
    });
    [1046.5, 1318.5, 1567.98, 2093.0].forEach(f => tone(f, 0.6, 'triangle', 0.08, 0.45));
  };
  SFX.tool = () => { tone(620, 0.08, 'triangle', 0.08); tone(920, 0.13, 'sine', 0.07, 0.05); };
  SFX.star = (i = 0) => tone([659, 880, 1175][i % 3], 0.14, 'triangle', 0.08);
  SFX.slotTick = (pitchStep = 0) => {
    tone(290 + (pitchStep % 5) * 28, 0.032, 'square', 0.032);
  };
  SFX.slotStop = (reelIdx = 0) => {
    const notes = [440, 587.33, 783.99];
    const f = notes[reelIdx % notes.length];
    tone(140, 0.09, 'sawtooth', 0.075);
    tone(f, 0.14, 'triangle', 0.09, 0.02);
    tone(f * 1.5, 0.16, 'sine', 0.06, 0.055);
  };
  SFX.voice = () => {};
})();

// --- FULL-SCREEN PIXEL PARTICLE, AFTERIMAGE & FLYING XP ORB ENGINE ---
const FX = (() => {
  let cv = null, ctx = null, parts = [], orbs = [], rockets = [], afterimages = [], running = false;

  function ensureCanvas() {
    if (!cv) {
      cv = document.getElementById('fx-cv');
      if (!cv) return false;
      ctx = cv.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    return true;
  }

  function resize() {
    if (!cv) return;
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
  }

  function startLoop() {
    if (running || !ensureCanvas()) return;
    running = true;
    requestAnimationFrame(tick);
  }

  function spawnAfterimage(x, y, w, h, color = '#ecc26c') {
    if (!ensureCanvas()) return;
    afterimages.push({ x, y, w, h, col: color, life: 0.75, decay: 0.055 });
    startLoop();
  }

  function burst(x, y, color = '#facc15', count = 22, speed = 6.5, big = false, kind = 'generic') {
    if (!ensureCanvas()) return;
    const palette = kind === 'xp'
      ? [color, '#f8f3e4', color]
      : kind === 'hit'
      ? [color, '#ecc26c', '#e05252']
      : [color, '#ecc26c', '#f8f3e4', color];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.9) * speed;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (big ? 2.4 : 1.2),
        g: kind === 'xp' ? 0.08 : 0.16,
        size: big ? (5 + Math.random() * 5) : (3 + Math.random() * 4),
        col: palette[i % palette.length],
        life: 1,
        decay: big ? (0.014 + Math.random() * 0.012) : (0.022 + Math.random() * 0.018),
        star: big && i % 3 === 0
      });
    }
    startLoop();
  }

  function burstEl(el, color = '#facc15', count = 20, speed = 5.8, big = false, kind = 'generic') {
    if (!el) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, color, count, speed, big, kind);
  }

  // Þungt brotagler / fallandi pixlakubbar fyrir 100% ofálag (ENGIR fagnaðar-flugeldar!)
  function shatterFall(x, y, count = 36, spreadW = 140) {
    if (!ensureCanvas()) return;
    const cols = ['#dc2626', '#991b1b', '#450a0a', '#3f3f46', '#18181b', '#7f1d1d', '#fca5a5'];
    for (let i = 0; i < count; i++) {
      const ox = (Math.random() - 0.5) * spreadW;
      const oy = (Math.random() - 0.5) * 44;
      const isSpark = i % 9 === 0;
      parts.push({
        x: x + ox,
        y: y + oy,
        vx: (ox / Math.max(24, spreadW)) * (3.2 + Math.random() * 4.5) + (Math.random() - 0.5) * 3.8,
        vy: isSpark ? (-2.2 - Math.random() * 2.2) : (-1.6 + Math.random() * 3.4),
        g: isSpark ? 0.28 : (0.42 + Math.random() * 0.22),
        size: isSpark ? 4 : (5 + Math.random() * 7),
        rw: isSpark ? 4 : (4 + Math.round(Math.random() * 8)),
        rh: isSpark ? 4 : (4 + Math.round(Math.random() * 7)),
        shard: !isSpark,
        col: isSpark ? '#fca5a5' : cols[i % (cols.length - 1)],
        life: 1,
        decay: 0.012 + Math.random() * 0.011,
        star: false
      });
    }
    startLoop();
  }

  function shatterFallEl(el, count = 26) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    shatterFall(r.left + r.width / 2, r.top + r.height / 2, count, Math.max(40, r.width * 0.9));
  }

  function firework(x, y, primaryCol = '#ecc26c', kind = 'burst') {
    if (!ensureCanvas()) return;
    if (kind === 'xp') {
      burst(x, y, primaryCol, 12, 5, false, 'xp');
      return;
    }
    if (kind === 'hit') {
      spawnAfterimage(x - 42, y - 16, 84, 32, '#e05252');
      burst(x, y, primaryCol, 32, 8.6, false, 'hit');
      return;
    }
    if (kind === 'shatter') {
      spawnAfterimage(x - 62, y - 24, 124, 48, '#ecc26c');
      burst(x, y, primaryCol, 64, 12, true, 'shatter');
      setTimeout(() => burst(x, y, '#48b8b0', 40, 9.2, true, 'shatter'), 110);
      return;
    }
    spawnAfterimage(x - 68, y - 28, 136, 56, primaryCol);
    burst(x, y, primaryCol, 76, 12.8, true, 'lvl');
    setTimeout(() => burst(x - 110, y - 55, '#fde047', 38, 9.8, true, 'lvl'), 120);
    setTimeout(() => burst(x + 110, y - 55, primaryCol, 38, 9.8, true, 'lvl'), 220);
  }

  function shatterElement(el, color = '#fb7185') {
    if (!el || !ensureCanvas()) return;
    const r = el.getBoundingClientRect();
    spawnAfterimage(r.left, r.top, r.width, r.height, '#ecc26c');
    const cols = ['#fb7185', '#fde047', '#ffffff', color, '#48b8b0'];
    for (let i = 0; i < 52; i++) {
      const sx = r.left + Math.random() * r.width;
      const sy = r.top + Math.random() * r.height;
      const a = Math.atan2(sy - (r.top + r.height / 2), sx - (r.left + r.width / 2)) + (Math.random() - 0.5) * 0.7;
      const sp = 3 + Math.random() * 7.5;
      parts.push({
        x: sx, y: sy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.4,
        g: 0.18,
        size: 4 + Math.random() * 6,
        col: cols[i % cols.length],
        life: 1,
        decay: 0.014 + Math.random() * 0.012,
        star: i % 3 === 0
      });
    }
    setTimeout(() => firework(r.left + r.width * 0.5, r.top + r.height * 0.5, '#ecc26c', 'shatter'), 80);
    startLoop();
  }

  const VIVID_COLS = ['#fde047', '#ff2e63', '#00f5d4', '#38bdf8', '#c084fc', '#4ade80', '#ff7b00', '#f472b6'];

  function burstWithTrails(x, y, col1, col2, count = 42, speed = 12.5) {
    if (!ensureCanvas()) return;
    spawnAfterimage(x - 54, y - 54, 108, 108, col1);
    for (let i = 0; i < count; i++) {
      const ring = i < Math.floor(count * 0.65) ? 1 : 0.56;
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const sp = (0.72 + Math.random() * 0.52) * speed * ring;
      const col = i % 5 === 0 ? '#ffffff' : (ring === 1 ? col1 : col2);
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.2,
        g: 0.12,
        drag: 0.968,
        size: ring === 1 ? (6 + Math.random() * 5) : (5 + Math.random() * 4),
        col,
        life: 1,
        decay: 0.011 + Math.random() * 0.008,
        star: i % 3 === 0,
        trail: [],
        maxTrail: ring === 1 ? 12 : 9,
        crackle: ring === 1 && i % 4 === 0
      });
    }
    startLoop();
  }

  function launchFireworkShell(sx, sy, tx, ty, col1, col2, dur = 0.44, mxOff = 0, myOff = -45) {
    if (!ensureCanvas()) return;
    const mx = (sx + tx) * 0.5 + mxOff;
    const my = Math.min(sy, ty) + myOff;
    rockets.push({
      sx, sy, mx, my, tx, ty,
      t: 0,
      dur,
      col: col1,
      trailMax: 18,
      trail: [],
      done: () => {
        burstWithTrails(tx, ty, col1, col2, 48, 13.5);
        if (typeof SFX !== 'undefined' && SFX.star) SFX.star(Math.floor(Math.random() * 3));
      }
    });
    startLoop();
  }

  // Flugeldar sem skjóta upp Í BLÆVÆNG beint undan spilunum 3 sem voru opnuð!
  function cardFanFireworks(cardEls) {
    if (!ensureCanvas()) return;
    const W = window.innerWidth, H = window.innerHeight;
    const rects = (cardEls || []).map(el => el.getBoundingClientRect()).filter(r => r.width > 10);
    if (!rects.length) {
      megaFireworks(W * 0.68, H * 0.36);
      return;
    }
    const rL = rects[0];
    const rM = rects[Math.min(1, rects.length - 1)];
    const rR = rects[rects.length - 1];

    const cLx = rL.left + rL.width * 0.5, cLy = rL.top + rL.height * 0.52;
    const cMx = rM.left + rM.width * 0.5, cMy = rM.top + rM.height * 0.48;
    const cRx = rR.left + rR.width * 0.5, cRy = rR.top + rR.height * 0.52;

    const clampX = (x) => Math.max(55, Math.min(W - 55, x));
    const clampY = (y) => Math.max(70, Math.min(H - 90, y));

    const shells = [
      // 1. Vinstra spilið -> sveigja út til vinstri (lágt)
      { sx: rL.left + 8, sy: cLy + 12, tx: clampX(rL.left - Math.min(165, W * 0.14)), ty: clampY(rL.top + 28), c1: '#ff2e63', c2: '#fde047', dl: 40, dur: 0.42, mxOff: -25, myOff: -35 },
      // 2. Vinstra spilið -> hátt upp og til vinstri í fallegum boga
      { sx: cLx, sy: rL.top + 10, tx: clampX(rL.left - Math.min(105, W * 0.08)), ty: clampY(rL.top - Math.min(265, H * 0.32)), c1: '#fde047', c2: '#ff7b00', dl: 90, dur: 0.52, mxOff: -30, myOff: -55 },
      // 3. Miðjuspilið -> beint upp í loftið yfir stiku-gluggann!
      { sx: cMx, sy: rM.top + 8, tx: clampX(cMx - 12), ty: clampY(rM.top - Math.min(315, H * 0.38)), c1: '#00f5d4', c2: '#38bdf8', dl: 140, dur: 0.54, mxOff: 12, myOff: -40 },
      // 4. Hægra spilið -> hátt upp og örlítið til hægri
      { sx: cRx, sy: rR.top + 10, tx: clampX(cRx + Math.min(48, W * 0.04)), ty: clampY(rR.top - Math.min(275, H * 0.33)), c1: '#c084fc', c2: '#f472b6', dl: 190, dur: 0.52, mxOff: -16, myOff: -55 },
      // 5. Hægra spilið -> sveigja út til hægri (lágt)
      { sx: rR.right - 8, sy: cRy + 8, tx: clampX(rR.right + Math.min(145, W * 0.12)), ty: clampY(rR.top + 22), c1: '#4ade80', c2: '#fde047', dl: 230, dur: 0.42, mxOff: 25, myOff: -45 }
    ];

    shells.forEach(s => {
      setTimeout(() => {
        launchFireworkShell(s.sx, s.sy, s.tx, s.ty, s.c1, s.c2, s.dur, s.mxOff, s.myOff);
      }, s.dl);
    });
  }

  function megaFireworks(cx, cy) {
    if (!ensureCanvas()) return;
    const W = window.innerWidth, H = window.innerHeight;
    const baseX = cx || W * 0.5;
    const baseY = cy || H * 0.36;
    const targets = [
      { x: baseX - Math.min(260, W * 0.26), y: Math.max(85, baseY - 50), c1: '#ff2e63', c2: '#fde047', dl: 0 },
      { x: baseX + Math.min(260, W * 0.26), y: Math.max(85, baseY - 35), c1: '#00f5d4', c2: '#38bdf8', dl: 90 },
      { x: baseX,                           y: Math.max(75, baseY - 85), c1: '#fde047', c2: '#ff7b00', dl: 190 },
      { x: baseX - Math.min(165, W * 0.17), y: Math.max(100, baseY + 25), c1: '#c084fc', c2: '#f472b6', dl: 320 },
      { x: baseX + Math.min(175, W * 0.18), y: Math.max(100, baseY + 20), c1: '#4ade80', c2: '#fde047', dl: 430 },
      { x: baseX - Math.min(310, W * 0.32), y: Math.max(95, baseY - 10), c1: '#38bdf8', c2: '#c084fc', dl: 560 },
      { x: baseX + Math.min(310, W * 0.32), y: Math.max(95, baseY - 15), c1: '#ff7b00', c2: '#ff2e63', dl: 650 }
    ];
    targets.forEach((t, i) => {
      setTimeout(() => {
        const sx = t.x + (Math.random() - 0.5) * 140;
        const sy = H + 12;
        launchFireworkShell(sx, sy, t.x, t.y, t.c1, t.c2, 0.36 + (i % 3) * 0.05);
      }, t.dl);
    });
  }

  function fireworks(cx, cy, color = '#facc15') {
    const palette = [color, ...VIVID_COLS];
    for (let b = 0; b < 5; b++) {
      setTimeout(() => {
        const ox = cx + (Math.random() - 0.5) * Math.min(380, window.innerWidth * 0.68);
        const oy = Math.max(75, cy + (Math.random() - 0.5) * Math.min(220, window.innerHeight * 0.38));
        const c1 = palette[b % palette.length];
        const c2 = palette[(b + 3) % palette.length];
        launchFireworkShell(ox + (Math.random() - 0.5) * 90, window.innerHeight + 10, ox, oy, c1, c2, 0.36);
      }, b * 140);
    }
  }

  function launchRocket(fromEl, toEl, color = '#fde047', curveDir = 1, onImpact = null) {
    if (!fromEl || !toEl || !ensureCanvas()) {
      if (onImpact) onImpact();
      return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    const sx = r1.left + r1.width * 0.5;
    const sy = r1.top + r1.height * 0.35;
    const tx = r2.left + r2.width * (0.3 + Math.random() * 0.4);
    const ty = r2.top + r2.height * 0.68;
    const mx = (sx + tx) * 0.5 + curveDir * (55 + Math.random() * 55);
    const my = Math.min(sy, ty) + (sy - ty) * 0.35 - 35;

    burst(sx, sy, color, 12, 4.6, false, 'xp');
    rockets.push({
      sx, sy, mx, my, tx, ty,
      t: 0,
      dur: 0.42,
      col: color,
      trail: [],
      done: () => {
        spawnAfterimage(tx - 38, ty - 16, 76, 32, color);
        burst(tx, ty, color, 34, 8.8, true, 'lvl');
        burst(tx, ty, '#ffffff', 12, 5.2, true, 'xp');
        if (onImpact) onImpact();
      }
    });
    startLoop();
  }

  function spawnXpOrbs(fromEl, toEl, color = '#facc15', count = 5, onArrive = null) {
    if (!fromEl || !toEl || !ensureCanvas()) {
      if (onArrive) onArrive();
      return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    const sx = r1.left + r1.width / 2;
    const sy = r1.top + r1.height / 2;
    const tx = r2.left + r2.width / 2;
    const ty = r2.top + r2.height / 2;
    let arrived = 0;

    for (let i = 0; i < count; i++) {
      const mx = (sx + tx) / 2 + (Math.random() - 0.5) * 160;
      const my = Math.min(sy, ty) - 70 - Math.random() * 85;
      orbs.push({
        sx, sy, mx, my, tx, ty,
        t: -i * 0.11,
        dur: 0.62 + Math.random() * 0.16,
        col: color,
        trail: [],
        done: () => {
          arrived++;
          firework(tx, ty, color, 'xp');
          if (arrived === 1) {
            toEl.classList.remove('xp-hit');
            void toEl.offsetWidth;
            toEl.classList.add('xp-hit');
            if (SFX.xpTick) SFX.xpTick(i);
          }
          if (arrived === count && onArrive) onArrive();
        }
      });
    }
    startLoop();
  }

  function tick() {
    if (!ctx || !cv) { running = false; return; }
    ctx.clearRect(0, 0, cv.width, cv.height);

    // 1. Pixel afterimages
    for (let i = afterimages.length - 1; i >= 0; i--) {
      const a = afterimages[i];
      a.life -= a.decay;
      if (a.life <= 0) { afterimages.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, a.life * 0.55);
      ctx.strokeStyle = a.col;
      ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(a.x), Math.round(a.y), Math.round(a.w), Math.round(a.h));
      ctx.fillStyle = a.col;
      ctx.globalAlpha = Math.max(0, a.life * 0.14);
      ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(a.w), Math.round(a.h));
      ctx.restore();
    }

    // 2. Pixel XP orbs with stepped trail
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.t += 0.016 / o.dur;
      if (o.t < 0) continue;
      if (o.t >= 1) {
        const cb = o.done;
        orbs.splice(i, 1);
        if (cb) cb();
        continue;
      }
      const u = 1 - o.t;
      const x = u * u * o.sx + 2 * u * o.t * o.mx + o.t * o.t * o.tx;
      const y = u * u * o.sy + 2 * u * o.t * o.my + o.t * o.t * o.ty;

      o.trail.push({ x, y });
      if (o.trail.length > 4) o.trail.shift();
      o.trail.forEach((pt, idx) => {
        ctx.globalAlpha = (idx + 1) * 0.18;
        ctx.fillStyle = o.col;
        const ts = 3 + idx;
        ctx.fillRect(Math.round(pt.x - ts * 0.5), Math.round(pt.y - ts * 0.5), ts, ts);
      });
      ctx.globalAlpha = 1;

      const rx = Math.round(x), ry = Math.round(y);
      ctx.fillStyle = '#141210';
      ctx.fillRect(rx - 5, ry - 3, 10, 6);
      ctx.fillRect(rx - 3, ry - 5, 6, 10);
      ctx.fillStyle = o.col;
      ctx.fillRect(rx - 4, ry - 2, 8, 4);
      ctx.fillRect(rx - 2, ry - 4, 4, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - 1, ry - 1, 2, 2);
    }

    // 2.5 Flying firework rockets from played cards straight into Boss Lifebar!
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += 0.016 / r.dur;
      if (r.t >= 1) {
        const cb = r.done;
        rockets.splice(i, 1);
        if (cb) cb();
        continue;
      }
      const ease = r.t * r.t * (3 - 2 * r.t);
      const u = 1 - ease;
      const x = u * u * r.sx + 2 * u * ease * r.mx + ease * ease * r.tx;
      const y = u * u * r.sy + 2 * u * ease * r.my + ease * ease * r.ty;

      r.trail.push({ x, y });
      const tMax = r.trailMax || 10;
      if (r.trail.length > tMax) r.trail.shift();

      // Shed glittering sparks behind the rocket every frame
      parts.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 0.6 + Math.random() * 1.4,
        g: 0.08,
        size: 3 + Math.random() * 3.5,
        col: Math.random() > 0.45 ? r.col : '#ffffff',
        life: 0.85,
        decay: 0.045,
        star: Math.random() > 0.65
      });

      r.trail.forEach((pt, idx) => {
        const frac = (idx + 1) / r.trail.length;
        ctx.globalAlpha = frac * 0.85;
        ctx.fillStyle = idx > r.trail.length - 4 ? '#ffffff' : r.col;
        const ts = Math.max(3, Math.round(9 * frac));
        ctx.fillRect(Math.round(pt.x - ts * 0.5), Math.round(pt.y - ts * 0.5), ts, ts);
      });
      ctx.globalAlpha = 1;

      const rx = Math.round(x), ry = Math.round(y);
      ctx.fillStyle = '#141210';
      ctx.fillRect(rx - 7, ry - 7, 14, 14);
      ctx.fillStyle = r.col;
      ctx.fillRect(rx - 5, ry - 5, 10, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - 2, ry - 2, 4, 4);
    }

    // 3. Pixel particles, long comet trails, secondary crackle & cross-stars
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.maxTrail) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.vx *= (p.drag || 0.985);
      if (p.drag) p.vy *= (p.drag + 0.015);
      p.life -= p.decay;
      if (p.crackle && !p.crackled && p.life < 0.34) {
        p.crackled = true;
        for (let k = 0; k < 5; k++) {
          const ca = Math.random() * Math.PI * 2;
          const csp = 2.2 + Math.random() * 3.4;
          parts.push({
            x: p.x, y: p.y,
            vx: Math.cos(ca) * csp, vy: Math.sin(ca) * csp,
            g: 0.08, size: 3.5, col: k % 2 === 0 ? '#ffffff' : p.col,
            life: 0.65, decay: 0.032, star: true
          });
        }
      }
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.trail && p.trail.length > 1) {
        for (let ti = 0; ti < p.trail.length; ti++) {
          const frac = (ti + 1) / p.trail.length;
          const tsz = Math.max(2, Math.round(p.size * frac * 0.85 * Math.min(1, p.life + 0.25)));
          ctx.globalAlpha = Math.max(0, frac * p.life * 0.78);
          ctx.fillStyle = ti === p.trail.length - 1 ? '#ffffff' : p.col;
          ctx.fillRect(Math.round(p.trail[ti].x - tsz * 0.5), Math.round(p.trail[ti].y - tsz * 0.5), tsz, tsz);
        }
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      const sz = Math.max(2, Math.round(p.size * Math.min(1, p.life + 0.18)));
      if (p.star) {
        ctx.fillRect(Math.round(p.x - sz), Math.round(p.y - 1.5), sz * 2, 3);
        ctx.fillRect(Math.round(p.x - 1.5), Math.round(p.y - sz), 3, sz * 2);
      } else if (p.shard) {
        const w = Math.max(2, Math.round(p.rw * (0.45 + 0.55 * p.life)));
        const h = Math.max(2, Math.round(p.rh * (0.45 + 0.55 * p.life)));
        ctx.fillStyle = '#0c0a09';
        ctx.fillRect(Math.round(p.x - w * 0.5) - 1, Math.round(p.y - h * 0.5) - 1, w + 2, h + 2);
        ctx.fillStyle = p.col;
        ctx.fillRect(Math.round(p.x - w * 0.5), Math.round(p.y - h * 0.5), w, h);
      } else {
        ctx.fillRect(Math.round(p.x - sz * 0.5), Math.round(p.y - sz * 0.5), sz, sz);
      }
    }
    ctx.globalAlpha = 1;

    if (parts.length > 0 || orbs.length > 0 || rockets.length > 0 || afterimages.length > 0) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function haptic(pattern = 12) {
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern); } catch (e) {}
  }

  let _comboTimer = null;
  function comboBanner(name, mult, dmg, isFlow = false) {
    const el = document.getElementById('tv2-combo-banner');
    if (!el) return;
    const isMega = mult >= 1.7 || isFlow;
    el.className = `combo-slam px ${isMega ? 'mega' : ''}`;
    el.innerHTML = `<div class="cs-kicker">${isFlow ? '★ 3× MOHO FLÆÐI ★' : '★ COMBO! ★'}</div><div class="cs-title">${name} ×${mult.toFixed(1)}</div><div class="cs-sub">−${dmg} HP</div>`;
    el.classList.remove('hidden');
    void el.offsetWidth;
    el.classList.add('show');

    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.34;
    const spread = Math.min(135, window.innerWidth * 0.3);
    burst(cx, cy, '#fde047', 44, 10.5, true, 'lvl');
    setTimeout(() => burst(cx - spread, cy - 30, isMega ? '#48b8b0' : '#f97316', 38, 9.4, true, 'lvl'), 150);
    setTimeout(() => burst(cx + spread, cy - 24, '#fb7185', 38, 9.4, true, 'lvl'), 310);
    if (isMega) {
      setTimeout(() => burst(cx, cy - 60, '#ffffff', 42, 11, true, 'lvl'), 470);
    }
    haptic(isMega ? [18, 26, 42] : [14, 20]);

    clearTimeout(_comboTimer);
    _comboTimer = setTimeout(() => {
      el.classList.remove('show');
      el.classList.add('hidden');
    }, 1680);
  }

  return { burst, burstEl, shatterFall, shatterFallEl, firework, spawnAfterimage, shatterElement, fireworks, megaFireworks, cardFanFireworks, launchFireworkShell, burstWithTrails, spawnXpOrbs, launchRocket, comboBanner, haptic };
})();

// --- VAMPIRE SURVIVORS PIXEL MOHO LEVEL-UP OVERLAY (PROMISE-BASED QUEUE) ---
// --- 16-BITA PIXEL-ART SUNBURST BAKGRUNNUR (fyrir MOHOST Level-Up & Útskrift — fyllir 100% af öllum skjám!) ---
const pixelSunburstTimers = new WeakMap();

function parseHexToRgb(hex) {
  const h = String(hex || '#facc15').replace('#', '');
  const full = h.length === 3 ? h.split('').map(ch => ch + ch).join('') : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [250, 204, 21];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawPixelSunburstFrame(cv, angle, opts = {}) {
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const dispW = Math.max(240, rect.width || window.innerWidth);
  const dispH = Math.max(180, rect.height || window.innerHeight);
  const pxScale = dispW <= 520 ? 4 : 6;
  const W = Math.max(80, Math.round(dispW / pxScale));
  const H = Math.max(60, Math.round(dispH / pxScale));
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;

  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const img = c.createImageData(W, H);
  const data = img.data;

  const rays = opts.rays || 14;
  const period = (Math.PI * 2) / rays;
  const [r, g, b] = parseHexToRgb(opts.color || '#ecc26c');
  const [r2, g2, b2] = parseHexToRgb(opts.color2 || opts.color || '#facc15');
  const alphaMain = Math.round((opts.alpha ?? 0.34) * 255);
  const alphaDither = Math.round(alphaMain * 0.48);
  const cx = W * 0.5;
  const cy = H * (opts.cyRatio ?? 0.44);
  const maxDist = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) || 1;

  for (let y = 0; y < H; y++) {
    const dy = y - cy;
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + angle;
      const norm = (((ang % period) + period) % period) / period;
      const idx = (row + x) * 4;
      const checker = ((x + y) & 1) === 0;
      const dRatio = dist / maxDist;

      // Skörp 16-bita geislaskipting m/ dither-brúnum — engin mýkt!
      if (norm < 0.44) {
        const useAlt = norm > 0.14 && norm < 0.30 && dRatio < 0.62;
        const a = dRatio > 0.82 ? (checker ? alphaDither : 0) : alphaMain;
        data[idx]     = useAlt ? r2 : r;
        data[idx + 1] = useAlt ? g2 : g;
        data[idx + 2] = useAlt ? b2 : b;
        data[idx + 3] = a;
      } else if (norm < 0.49 && checker && dRatio < 0.85) {
        data[idx]     = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = alphaDither;
      }
    }
  }
  c.putImageData(img, 0, 0);

  // Nokkrar litlar 16-bita kross-stjörnur sem blikka í þrepum
  const tick = Math.floor(angle * 16);
  const starCount = opts.stars || 14;
  c.fillStyle = opts.starColor || '#fef9c3';
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(((i * 73 + 19) % 97) / 97 * (W - 6)) + 3;
    const sy = Math.floor(((i * 41 + 11) % 89) / 89 * (H - 6)) + 3;
    const phase = (tick + i * 3) % 8;
    if (phase === 0 || phase === 1) {
      c.fillRect(sx, sy, 1, 1);
      c.fillRect(sx - 1, sy, 1, 1);
      c.fillRect(sx + 1, sy, 1, 1);
      c.fillRect(sx, sy - 1, 1, 1);
      c.fillRect(sx, sy + 1, 1, 1);
    } else if (phase === 2 || phase === 5) {
      c.fillRect(sx, sy, 1, 1);
    }
  }
}

function startPixelSunburst(cv, opts = {}) {
  if (!cv) return;
  stopPixelSunburst(cv);
  let angle = 0;
  const stepRad = opts.stepRad || 0.055;
  const fpsMs = opts.intervalMs || 125;
  drawPixelSunburstFrame(cv, angle, opts);
  const id = setInterval(() => {
    if (!cv.isConnected || cv.classList.contains('hidden') || (cv.parentElement && cv.parentElement.classList.contains('hidden'))) {
      stopPixelSunburst(cv);
      return;
    }
    angle = (angle + stepRad) % (Math.PI * 2);
    drawPixelSunburstFrame(cv, angle, opts);
  }, fpsMs);
  pixelSunburstTimers.set(cv, id);
}

function stopPixelSunburst(cv) {
  if (!cv) return;
  const id = pixelSunburstTimers.get(cv);
  if (id) {
    clearInterval(id);
    pixelSunburstTimers.delete(cv);
  }
}

function showMohoLevelUpOverlay(domainKey, oldLv, newLv) {
  return new Promise(resolve => {
    const ov = document.getElementById('lvl-overlay');
    if (!ov) { resolve(); return; }
    const dm = (typeof DOM_META !== 'undefined' && DOM_META[domainKey]) || { icon: '★', short: domainKey, full: domainKey };
    const colMap = {
      vol:  { col: '#f59e0b', hi: '#fde68a', soft: 'rgba(245,158,11,0.25)',  glow: 'rgba(245,158,11,0.75)' },
      pat:  { col: '#a855f7', hi: '#e9d5ff', soft: 'rgba(168,85,247,0.25)',  glow: 'rgba(168,85,247,0.75)' },
      comm: { col: '#f472b6', hi: '#fbcfe8', soft: 'rgba(244,114,182,0.25)', glow: 'rgba(244,114,182,0.75)' },
      proc: { col: '#2dd4bf', hi: '#99f6e4', soft: 'rgba(45,212,191,0.25)',  glow: 'rgba(45,212,191,0.75)' },
      mot:  { col: '#10b981', hi: '#a7f3d0', soft: 'rgba(16,185,129,0.25)',  glow: 'rgba(16,185,129,0.75)' },
      env:  { col: '#38bdf8', hi: '#bae6fd', soft: 'rgba(56,189,248,0.25)',  glow: 'rgba(56,189,248,0.75)' }
    };
    const palette = colMap[domainKey] || colMap.vol;
    ov.style.setProperty('--lvl-col', palette.col);
    ov.style.setProperty('--lvl-col-soft', palette.soft);
    ov.style.setProperty('--lvl-col-glow', palette.glow);

    document.getElementById('lvl-domain').textContent = `${dm.short.toUpperCase()}`;
    document.getElementById('lvl-domain').style.color = palette.col;
    document.getElementById('lvl-old').textContent = oldLv.label;
    document.getElementById('lvl-new').textContent = newLv.label;
    document.getElementById('lvl-sub').textContent = newLv.code === 'F'
      ? `HÁMARKI NÁÐ (F • Auðveldar)! Öll ${dm.short}-spil fá +6 aukakraft.`
      : `${dm.full} komið í ${newLv.label}!`;

    const fl = document.getElementById('lvl-flash');
    if (fl) {
      fl.style.animation = 'none';
      void fl.offsetWidth;
      fl.style.animation = '';
    }

    ov.classList.remove('hidden');
    const lvlSun = document.getElementById('lvl-sunburst');
    if (lvlSun) startPixelSunburst(lvlSun, { color: palette.col, color2: palette.hi, starColor: palette.hi, rays: 14, alpha: 0.36, cyRatio: 0.5, intervalMs: 110, stepRad: 0.065 });
    if (SFX && SFX.levelUp) SFX.levelUp();
    FX.firework(window.innerWidth * 0.5, window.innerHeight * 0.5, palette.col, 'lvl');

    let canClose = false;
    setTimeout(() => { canClose = true; }, 320);

    let closed = false;
    const finish = (e) => {
      if (e) e.stopPropagation();
      if (!canClose || closed) return;
      closed = true;
      if (lvlSun) stopPixelSunburst(lvlSun);
      ov.classList.add('hidden');
      ov.onclick = null;
      const btn = document.getElementById('lvl-close-btn');
      if (btn) btn.onclick = null;
      if (SFX && SFX.tap) SFX.tap();
      resolve();
    };
    ov.onclick = finish;
    const btn = document.getElementById('lvl-close-btn');
    if (btn) btn.onclick = finish;
  });
}

// --- 16-BITA SPRUNGINN SKJÁR + CRT GLITCH BAKGRUNNUR FYRIR BAKSLAG ---
function drawRelapseCrackBackdrop(cv, stage = 3, withGlitch = false) {
  if (!cv) return;
  const pxScale = window.innerWidth <= 500 ? 2.5 : 3;
  const W = Math.max(140, Math.round(window.innerWidth / pxScale));
  const H = Math.max(100, Math.round(window.innerHeight / pxScale));
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;

  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);

  // Skarpur Bresenham pixel-línuteiknari (engin óskýr línuteikning!)
  const pixLine = (x0, y0, x1, y1, col, thick = 1) => {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    c.fillStyle = col;
    while (true) {
      c.fillRect(x0, y0, thick, thick);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };

  const cx = Math.round(W * 0.5);
  const cy = Math.round(H * 0.48);
  const maxR = Math.hypot(W, H) * 0.58;

  // 9 skarpar, óreglulegar sprungugeislar út frá miðjuhöggi (fastir vinklar svo það flökti ekki illa)
  const rayDefs = [
    { ang: -2.85, zig: [0.06, -0.09, 0.08, -0.05, 0.04], len: 1.02 },
    { ang: -2.18, zig: [-0.07, 0.11, -0.06, 0.09, -0.04], len: 0.96 },
    { ang: -1.42, zig: [0.08, -0.07, 0.05, -0.09, 0.06], len: 0.92 },
    { ang: -0.68, zig: [-0.09, 0.07, -0.08, 0.05, -0.06], len: 1.05 },
    { ang: -0.14, zig: [0.05, -0.11, 0.09, -0.06, 0.05], len: 1.0 },
    { ang:  0.46, zig: [-0.06, 0.09, -0.07, 0.08, -0.04], len: 1.04 },
    { ang:  1.18, zig: [0.09, -0.06, 0.08, -0.07, 0.05], len: 0.94 },
    { ang:  1.92, zig: [-0.08, 0.08, -0.09, 0.06, -0.05], len: 0.98 },
    { ang:  2.58, zig: [0.07, -0.08, 0.06, -0.07, 0.04], len: 1.01 }
  ];

  const reachFrac = stage <= 1 ? 0.34 : stage === 2 ? 0.68 : 1.0;
  const ringPts = [[], [], []];

  rayDefs.forEach((ray, rIdx) => {
    let px = cx, py = cy;
    const steps = 5;
    for (let s = 0; s < steps; s++) {
      const f = ((s + 1) / steps) * ray.len * reachFrac;
      const dist = f * maxR;
      const a = ray.ang + ray.zig[s];
      const nx = cx + Math.cos(a) * dist;
      const ny = cy + Math.sin(a) * dist;

      // Dökk skuggabrún undir sprungunni
      pixLine(px + 1, py + 1, nx + 1, ny + 1, '#090506', s < 2 ? 2 : 1);
      // Sjálf sprungan: skær rauð við miðju, dimmrauð/kaldgrá út á brúnir
      const col = s === 0 ? '#fca5a5' : s === 1 ? '#dc2626' : s === 2 ? '#7f1d1d' : '#4a1d24';
      pixLine(px, py, nx, ny, col, s === 0 ? 2 : 1);

      // Geyma punkta fyrir köngulóarvefs-þversprungur
      if (s === 0) ringPts[0].push({ x: nx, y: ny });
      if (s === 1) ringPts[1].push({ x: nx, y: ny });
      if (s === 2) ringPts[2].push({ x: nx, y: ny });

      // Lítil hliðarsprunga (fork) á skrefi 2 og 3
      if (stage >= 2 && (s === 1 || (stage >= 3 && s === 2 && rIdx % 2 === 0))) {
        const forkAng = a + (rIdx % 2 === 0 ? 0.42 : -0.44);
        const forkLen = maxR * (s === 1 ? 0.14 : 0.12);
        const fx = nx + Math.cos(forkAng) * forkLen;
        const fy = ny + Math.sin(forkAng) * forkLen;
        pixLine(nx + 1, ny + 1, fx + 1, fy + 1, '#090506', 1);
        pixLine(nx, ny, fx, fy, s === 1 ? '#991b1b' : '#3f1d22', 1);
      }

      px = nx; py = ny;
    }
  });

  // Þversprungur (spiderweb rings) milli geisla á stigi 2 & 3
  const ringsToDraw = stage >= 3 ? [0, 1, 2] : stage === 2 ? [0, 1] : [];
  ringsToDraw.forEach(ri => {
    const pts = ringPts[ri];
    for (let i = 0; i < pts.length; i++) {
      if (ri === 2 && i % 2 === 1) continue;
      const a = pts[i], b = pts[(i + 1) % pts.length];
      pixLine(a.x + 1, a.y + 1, b.x + 1, b.y + 1, '#090506', 1);
      pixLine(a.x, a.y, b.x, b.y, ri === 0 ? '#b91c1c' : ri === 1 ? '#6b161d' : '#38151a', 1);
    }
  });

  // Láréttar CRT glitch-rifur fyrstu millisekúndurnar við árekstur!
  if (withGlitch) {
    const bars = stage === 1 ? 9 : 6;
    for (let i = 0; i < bars; i++) {
      const gy = Math.floor(((i + 0.5) / bars) * H + (Math.random() - 0.5) * 18);
      const gh = 1 + Math.floor(Math.random() * 3);
      const gx = Math.floor(Math.random() * W * 0.35);
      const gw = Math.floor(W * (0.35 + Math.random() * 0.55));
      c.fillStyle = i % 3 === 0 ? 'rgba(239, 68, 68, 0.42)' : i % 3 === 1 ? 'rgba(255, 241, 242, 0.24)' : 'rgba(10, 4, 6, 0.65)';
      c.fillRect(gx, gy, gw, gh);
    }
  }
}

// --- 100% OFÁLAG / BAKSLAG CRASH OVERLAY (STRAUMROF + SPRUNGINN SKJÁR + GLITCH) ---
function showRelapseCrashOverlay(opts = {}) {
  return new Promise(resolve => {
    const ov = document.getElementById('relapse-overlay');
    if (!ov) { resolve(); return; }

    const cName = opts.clientName || (typeof ACTIVE_CLIENT !== 'undefined' && ACTIVE_CLIENT ? ACTIVE_CLIENT.name : 'Skjólstæðingur');
    const cAcc = typeof clientName === 'function' ? clientName('acc') : cName;
    const trustDelta = typeof opts.trustDelta === 'number' ? opts.trustDelta : -22;
    const lockedTrait = opts.lockedTrait || null;
    const relapseNum = opts.relapseNum || (typeof S !== 'undefined' && S ? S.relapses : 1);

    const titleEl = document.getElementById('rel-title');
    const subEl = document.getElementById('rel-sub');
    const effEl = document.getElementById('rel-effects');
    const btnEl = document.getElementById('rel-close-btn');
    const bgCv = document.getElementById('rel-bg-cv');
    const bannerEl = document.getElementById('rel-banner');

    if (titleEl) titleEl.textContent = relapseNum >= 3 ? 'ALVARLEGT BAKSLAG!' : bord4Virkt() ? 'DAGURINN VARÐ OF ÞUNGUR' : 'OF MIKIÐ ÁLAG (100%)!';
    const kick = ov.querySelector('.rel-kicker'); if (kick) kick.textContent = bord4Virkt() ? '⚠ BAKSLAG: OF MIKIL ÞREYTA ⚠' : '⚠ 100% OFÁLAG — BAKSLAG ⚠';
    if (subEl) subEl.textContent = bord4Virkt() ? `Tvær lotur urðu of þungar. ${cName} getur ekki meira í dag.` : `Álagið fór yfir þolmörk — ${cName} bugaðist í miðri lotu og spilaborðið stöðvast.`;
    if (effEl) {
      const pills = [
        `<span class="rel-pill bad">${trustDelta}% TRAUST</span>`,
        `<span class="rel-pill bad">+ „Get þetta ekki“ í stokk</span>`,
        lockedTrait ? `<span class="rel-pill warn">🔒 ${lockedTrait} læst</span>` : '',
        `<span class="rel-pill mute">Eflingartími lokast í dag</span>`
      ].filter(Boolean);
      effEl.innerHTML = pills.join('');
    }
    if (btnEl) btnEl.textContent = `▶ RÆÐA VIÐ ${cAcc.toUpperCase()}`;

    const fl = document.getElementById('rel-flash');
    if (fl) {
      fl.style.animation = 'none';
      void fl.offsetWidth;
      fl.style.animation = '';
    }
    if (bannerEl) {
      bannerEl.style.animation = 'none';
      void bannerEl.offsetWidth;
      bannerEl.style.animation = '';
    }

    ov.classList.remove('hidden');
    if (SFX && SFX.crash) SFX.crash();
    if (FX && FX.haptic) FX.haptic([45, 25, 80]);

    // 3-skrefa pixla-sprungustækkun + 2-3 stutt CRT glitch-hökt sem kyrrast svo í þungu myrkri!
    const timers = [];
    drawRelapseCrackBackdrop(bgCv, 1, true);
    timers.push(setTimeout(() => drawRelapseCrackBackdrop(bgCv, 2, true), 75));
    timers.push(setTimeout(() => drawRelapseCrackBackdrop(bgCv, 3, true), 165));
    timers.push(setTimeout(() => drawRelapseCrackBackdrop(bgCv, 3, false), 300));

    // Þungt brotagler / pixlakubbar sem hrynja NIÐUR í stað flugelda!
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.44;
    FX.shatterFall(cx, cy, 42, Math.min(340, window.innerWidth * 0.72));
    timers.push(setTimeout(() => FX.shatterFall(cx, cy - 20, 26, Math.min(420, window.innerWidth * 0.85)), 120));

    const onResize = () => drawRelapseCrackBackdrop(bgCv, 3, false);
    window.addEventListener('resize', onResize);

    let canClose = false;
    timers.push(setTimeout(() => { canClose = true; }, 420));

    let closed = false;
    const finish = (e) => {
      if (e) e.stopPropagation();
      if (!canClose || closed) return;
      closed = true;
      timers.forEach(t => clearTimeout(t));
      window.removeEventListener('resize', onResize);
      ov.classList.add('hidden');
      ov.onclick = null;
      if (btnEl) btnEl.onclick = null;
      if (SFX && SFX.tap) SFX.tap();
      resolve();
    };
    ov.onclick = finish;
    if (btnEl) btnEl.onclick = finish;
  });
}
