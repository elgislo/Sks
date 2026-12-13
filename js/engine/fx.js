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
  SFX.voice = () => {};
})();

// --- FULL-SCREEN PIXEL PARTICLE, AFTERIMAGE & FLYING XP ORB ENGINE ---
const FX = (() => {
  let cv = null, ctx = null, parts = [], orbs = [], afterimages = [], running = false;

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

  function fireworks(cx, cy, color = '#facc15') {
    const palette = [color, '#fde047', '#48b8b0', '#4ade80', '#ffffff'];
    for (let b = 0; b < 5; b++) {
      setTimeout(() => {
        const ox = cx + (Math.random() - 0.5) * Math.min(340, window.innerWidth * 0.65);
        const oy = cy + (Math.random() - 0.5) * Math.min(200, window.innerHeight * 0.35);
        burst(ox, oy, palette[b % palette.length], 28, 7.6, true, 'lvl');
      }, b * 130);
    }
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
      const mx = (sx + tx) / 2 + (Math.random() - 0.5) * 140;
      const my = Math.min(sy, ty) - 55 - Math.random() * 75;
      orbs.push({
        sx, sy, mx, my, tx, ty,
        t: -i * 0.075,
        dur: 0.44 + Math.random() * 0.12,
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

    // 3. Pixel particles & cross-stars
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      const sz = Math.max(2, Math.round(p.size * p.life));
      if (p.star) {
        ctx.fillRect(Math.round(p.x - sz), Math.round(p.y - 1), sz * 2, 2);
        ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - sz), 2, sz * 2);
      } else {
        ctx.fillRect(Math.round(p.x - sz * 0.5), Math.round(p.y - sz * 0.5), sz, sz);
      }
    }
    ctx.globalAlpha = 1;

    if (parts.length > 0 || orbs.length > 0 || afterimages.length > 0) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  return { burst, burstEl, firework, spawnAfterimage, shatterElement, fireworks, spawnXpOrbs };
})();

// --- CLIENT TOAST (SLEPPT Á SPILABORÐI SKV. ÓSK NOTANDA — HALDIÐ SEM NO-OP SVO EKKERT BROTNI) ---
function showClientToast() {}
function hideClientToast() {
  document.getElementById('jonas-toast')?.classList.remove('show');
}
function replayLastClientThought() {}

// --- VAMPIRE SURVIVORS PIXEL MOHO LEVEL-UP OVERLAY (PROMISE-BASED QUEUE) ---
function showMohoLevelUpOverlay(domainKey, oldLv, newLv) {
  return new Promise(resolve => {
    const ov = document.getElementById('lvl-overlay');
    if (!ov) { resolve(); return; }
    const dm = (typeof DOM_META !== 'undefined' && DOM_META[domainKey]) || { icon: '★', short: domainKey, full: domainKey };
    const colMap = {
      vol: { col: '#fbbf24', soft: 'rgba(251,191,36,0.25)', glow: 'rgba(251,191,36,0.75)' },
      pat: { col: '#c084fc', soft: 'rgba(192,132,252,0.25)', glow: 'rgba(192,132,252,0.75)' },
      mot: { col: '#34d399', soft: 'rgba(52,211,153,0.25)', glow: 'rgba(52,211,153,0.75)' },
      env: { col: '#38bdf8', soft: 'rgba(56,189,248,0.25)', glow: 'rgba(56,189,248,0.75)' }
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
      ? `HÁMARKI NÁÐ — Eflandi þátttaka! Öll ${dm.short}-spil fá aukakraft.`
      : `${dm.full} komið í ${newLv.label}!`;

    const fl = document.getElementById('lvl-flash');
    if (fl) {
      fl.style.animation = 'none';
      void fl.offsetWidth;
      fl.style.animation = '';
    }

    ov.classList.remove('hidden');
    if (SFX && SFX.levelUp) SFX.levelUp();
    FX.firework(window.innerWidth * 0.5, window.innerHeight * 0.5, palette.col, 'lvl');

    let canClose = false;
    setTimeout(() => { canClose = true; }, 320);

    let closed = false;
    const finish = (e) => {
      if (e) e.stopPropagation();
      if (!canClose || closed) return;
      closed = true;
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
