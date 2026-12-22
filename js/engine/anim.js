// ============================================================================
// HREYFIMYNDASAFN (js/engine/anim.js)
// Lítið, sameiginlegt safn fyrir nýja eflingartímann (sjá mechanic_plan.md 1.12).
// - Hreyfir AÐEINS `transform` og `opacity` (Web Animations API).
// - Virðir `prefers-reduced-motion`: þá hoppa hlutir beint á lokastað.
// - Öll föll skila Promise sem leysist þegar hreyfingunni lýkur (eða strax).
// - ANIM.cancelAll() stöðvar allt sem safnið hefur sett af stað (kallað þegar fasi breytist).
// Gömlu hreyfimyndirnar (table_v3.css, dayend.css, fx.js …) eru EKKI færðar hingað enn.
// ============================================================================
const ANIM = (() => {
  const running = new Set();   // Animation-hlutir í gangi (aldrei í S!)
  const timers = new Set();    // setTimeout-auðkenni (t.d. frysting)
  let frozen = false;

  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const EASE_SNAP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  function wait(ms) {
    return new Promise(res => {
      const t = setTimeout(() => { timers.delete(t); res(); }, ms);
      timers.add(t);
    });
  }

  // Grunnfall: keyrir keyframes á el og skilar Promise. Í minni hreyfingu: ekkert, leysist strax.
  function play(el, frames, opts = {}) {
    if (!el || typeof el.animate !== 'function' || reduced()) return Promise.resolve();
    const a = el.animate(frames, Object.assign({ duration: 220, easing: EASE_OUT }, opts));
    running.add(a);
    if (frozen) a.pause();
    const done = () => running.delete(a);
    return a.finished.then(done, done);
  }

  function centerOf(target) {
    if (!target) return null;
    if (typeof target.x === 'number' && typeof target.y === 'number' && !target.getBoundingClientRect) return target;
    const r = target.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // GEFA: spil rennur frá `from` (element eða {x,y}) á sinn stað.
  function deal(el, from, opts = {}) {
    const a = centerOf(from), b = centerOf(el);
    if (!a || !b) return Promise.resolve();
    const dx = a.x - b.x, dy = a.y - b.y;
    const rot = opts.rot != null ? opts.rot : (Math.random() * 16 - 8);
    return play(el, [
      { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.6)`, opacity: 0 },
      { transform: `translate(${dx * 0.15}px, ${dy * 0.15}px) rotate(${rot * 0.2}deg) scale(1.04)`, opacity: 1, offset: 0.8 },
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 }
    ], { duration: opts.duration || 380, delay: opts.delay || 0, easing: EASE_OUT, fill: 'backwards' });
  }

  // SNÚA: fyrri helmingur að 90°, `onMid()` skiptir um hlið, svo til baka.
  async function flip(el, onMid, opts = {}) {
    const d = opts.duration || 320;
    if (reduced() || !el) { if (onMid) onMid(); return; }
    await play(el, [
      { transform: 'rotateY(0deg) scale(1)' },
      { transform: 'rotateY(90deg) scale(1.06)' }
    ], { duration: d / 2, easing: 'ease-in' });
    if (onMid) onMid();
    await play(el, [
      { transform: 'rotateY(-90deg) scale(1.06)' },
      { transform: 'rotateY(0deg) scale(1)' }
    ], { duration: d / 2, easing: EASE_OUT });
  }

  // FÆRA (FLIP): kallaðu á `measure()` ÁÐUR en DOM breytist, svo `move(el, gamlaRect)` á eftir.
  function measure(el) { return el ? el.getBoundingClientRect() : null; }
  function move(el, oldRect, opts = {}) {
    if (!el || !oldRect) return Promise.resolve();
    const n = el.getBoundingClientRect();
    if (!n.width) return Promise.resolve();
    const dx = (oldRect.left + oldRect.width / 2) - (n.left + n.width / 2);
    const dy = (oldRect.top + oldRect.height / 2) - (n.top + n.height / 2);
    const sx = oldRect.width / n.width, sy = oldRect.height / n.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.02) return Promise.resolve();
    return play(el, [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transform: 'translate(0, 0) scale(1, 1)' }
    ], { duration: opts.duration || 300, easing: EASE_OUT });
  }

  // SMELLA Í HÓLF: lítið högg þegar spil lendir.
  function snap(el) {
    return play(el, [
      { transform: 'scale(1.14)' },
      { transform: 'scale(0.95)', offset: 0.55 },
      { transform: 'scale(1)' }
    ], { duration: 240, easing: EASE_SNAP });
  }

  // LYFTA: el (stóra spilið) vex úr `fromRect` (litla spilið á borðinu) upp að spilaranum.
  function lift(el, fromRect) {
    if (!el) return Promise.resolve();
    if (!fromRect) return play(el, [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 160 });
    const n = el.getBoundingClientRect();
    if (!n.width) return Promise.resolve();
    const dx = (fromRect.left + fromRect.width / 2) - (n.left + n.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (n.top + n.height / 2);
    const s = fromRect.width / n.width;
    return play(el, [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.6 },
      { transform: 'translate(0, -6px) scale(1.02)', opacity: 1, offset: 0.75 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ], { duration: 260, easing: EASE_OUT });
  }
  // LEGGJA NIÐUR: öfugt við lift.
  function drop(el, toRect) {
    if (!el) return Promise.resolve();
    if (!toRect) return play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    const n = el.getBoundingClientRect();
    if (!n.width) return Promise.resolve();
    const dx = (toRect.left + toRect.width / 2) - (n.left + n.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (n.top + n.height / 2);
    const s = toRect.width / n.width;
    return play(el, [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.4 }
    ], { duration: 180, easing: 'ease-in', fill: 'forwards' });
  }

  // HRISTA: styrkur 1 (lítið) til 3 (mikið).
  function shake(el, strength = 1) {
    const p = 2 + strength * 2;
    return play(el, [
      { transform: 'translate(0, 0)' },
      { transform: `translate(${-p}px, ${p * 0.4}px) rotate(-1deg)` },
      { transform: `translate(${p}px, ${-p * 0.4}px) rotate(1deg)` },
      { transform: `translate(${-p * 0.6}px, 0) rotate(-0.5deg)` },
      { transform: `translate(${p * 0.3}px, 0)` },
      { transform: 'translate(0, 0)' }
    ], { duration: 260 + strength * 60, easing: 'linear' });
  }

  // SKOPPA (tala eða mynd): stutt hopp upp.
  function bump(el, height = 6) {
    return play(el, [
      { transform: 'translateY(0) scale(1)' },
      { transform: `translateY(${-height}px) scale(1.12)`, offset: 0.4 },
      { transform: 'translateY(0) scale(0.97)', offset: 0.75 },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: 300, easing: EASE_OUT });
  }

  // HALLA (skjólstæðingur hallar höfðinu): átt -1 eða 1.
  function tilt(el, dir = 1) {
    return play(el, [
      { transform: 'rotate(0deg)' },
      { transform: `rotate(${dir * 6}deg) translateY(-2px)`, offset: 0.35 },
      { transform: `rotate(${dir * 6}deg) translateY(-2px)`, offset: 0.7 },
      { transform: 'rotate(0deg)' }
    ], { duration: 700, easing: 'ease-in-out' });
  }

  // FRYSTA: örstutt stopp á öllu sem safnið keyrir (finnst eins og högg).
  function hitstop(ms = 70) {
    if (reduced() || frozen) return Promise.resolve();
    frozen = true;
    running.forEach(a => { try { a.pause(); } catch (e) {} });
    return wait(ms).then(() => {
      frozen = false;
      running.forEach(a => { try { a.play(); } catch (e) {} });
    });
  }

  // TWEEN fyrir <canvas>-teikningu: kallar á onUpdate(t) með t frá 0 til 1 (eftir easing).
  // Virðir frystingu og minni hreyfingu (þá kemur strax onUpdate(1)).
  const raf = new Set();
  const EASES = {
    linear: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    inout: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };
  function tween(ms, onUpdate, opts = {}) {
    const ease = EASES[opts.ease || 'out'] || EASES.out;
    if (reduced() || ms <= 0) { onUpdate(1); return Promise.resolve(); }
    const delay = opts.delay || 0;
    return new Promise(res => {
      let start = null, pausedAt = null;
      const step = (now) => {
        raf.delete(id);
        if (frozen) { if (pausedAt == null) pausedAt = now; }
        else if (pausedAt != null) { if (start != null) start += now - pausedAt; pausedAt = null; }
        if (start == null) start = now + delay;
        const t = Math.max(0, Math.min(1, (now - start) / ms));
        if (!frozen && now >= start) onUpdate(ease(t));
        if (t >= 1 && !frozen) { res(); return; }
        id = requestAnimationFrame(step); raf.add(id);
      };
      let id = requestAnimationFrame(step); raf.add(id);
    });
  }

  // Hreinsar allt (kallað þegar fasi breytist eða borðið lokast).
  function cancelAll() {
    raf.forEach(id => cancelAnimationFrame(id));
    raf.clear();
    timers.forEach(t => clearTimeout(t));
    timers.clear();
    running.forEach(a => { try { a.cancel(); } catch (e) {} });
    running.clear();
    frozen = false;
  }

  return { reduced, wait, play, tween, deal, flip, measure, move, snap, lift, drop, shake, bump, tilt, hitstop, cancelAll };
})();
