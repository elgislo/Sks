// ============================================================================
// 3. PIXEL ART SPRITES (24×24 fallback icons + PNG card frames & artwork)
// ============================================================================
const CARD_ART_IMAGES = {
  coffee: 'assets/cards/coffee.png',
  meal: 'assets/cards/meal.png',
  rest: 'assets/cards/rest.png',
  event: 'assets/cards/event.png'
};

function getCardFrameSrc(def, st) {
  if (!def) return 'assets/frames/frame_env.png';
  if (def.type === 'curse') return 'assets/frames/frame_curse.png';
  if (def.isCopmGoal) return 'assets/frames/frame_copm.png';
  if (def.type === 'core') return 'assets/frames/frame_core.png';
  const role = typeof getCardRole === 'function'
    ? getCardRole(def, st)
    : (def.roleHint || ((st ? st.load : def.load) < 0 ? 'calm' : (st ? st.draw : def.draw) ? 'prep' : 'work'));
  if (role === 'prep') return 'assets/frames/frame_mot.png'; // Grænn — Undirbúningur / Skipulag
  if (role === 'calm') return 'assets/frames/frame_env.png'; // Blár — Ró / Hvíld
  return 'assets/frames/frame_vol.png';                      // Appelsínugulur — Aðalverk / Athöfn
}

function renderCardArtInto(container, art) {
  if (!container) return;
  const src = art && CARD_ART_IMAGES[art];
  if (src) {
    container.innerHTML = `<img src="${src}" alt="" draggable="false">`;
  } else {
    container.innerHTML = '<canvas width="24" height="24"></canvas>';
    drawArt(container.querySelector('canvas'), art);
  }
}

function drawArt(cv, art) {
  const c = cv.getContext('2d'); c.clearRect(0, 0, 24, 24);
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  if (art === 'radio') {
    p(0,0,24,24,'#1e192b'); p(3,8,18,12,'#2b1810'); p(4,9,16,10,'#a46434'); p(4,9,16,2,'#d49052');
    p(17,3,1,6,'#cbd5e1'); p(16,2,3,2,'#facc15'); p(6,11,7,6,'#3d2415');
    for (let y=12;y<=16;y+=2) p(7,y,5,1,'#e9a83a');
    p(14,11,5,3,'#10b981'); p(16,11,1,3,'#fb7185'); p(14,15,2,2,'#fef08a'); p(17,15,2,2,'#fef08a');
  } else if (art === 'tidy') {
    p(0,0,24,24,'#16242b'); p(3,5,18,2,'#b07d4f'); p(3,12,18,2,'#b07d4f');
    p(5,2,4,3,'#38bdf8'); p(11,2,3,3,'#f59e0b'); p(16,2,3,3,'#4ade80');
    p(5,8,5,4,'#ef4444'); p(12,9,6,3,'#facc15'); p(18,17,1,5,'#fef08a'); p(16,19,5,1,'#fef08a');
  } else if (art === 'coffee') {
    p(0,0,24,24,'#241b2e'); p(2,17,20,5,'#4a3222');
    p(6,10,10,9,'#f5f0e6'); p(16,12,3,5,'#f5f0e6'); p(16,13,2,3,'#241b2e');
    p(7,10,8,2,'#5c3317'); p(9,5,1,3,'#fde68a'); p(12,4,1,4,'#fde68a');
  } else if (art === 'stretch') {
    p(0,0,24,24,'#152925'); p(3,19,18,3,'#38bdf8'); p(10,6,4,4,'#f1c7a4'); p(9,10,6,6,'#d96b38');
    p(5,4,3,7,'#f1c7a4'); p(16,4,3,7,'#f1c7a4'); p(9,16,2,4,'#334155'); p(13,16,2,4,'#334155');
  } else if (art === 'walk') {
    p(0,0,24,24,'#192a3d'); p(17,3,4,4,'#fef08a'); p(0,15,24,9,'#22543d');
    p(9,15,6,9,'#c4a484'); p(4,7,5,8,'#16a34a'); p(6,14,1,3,'#78350f');
  } else if (art === 'rest') {
    p(0,0,24,24,'#141329'); p(14,4,6,6,'#fef08a'); p(16,3,5,5,'#141329');
    p(3,15,18,6,'#4c1d95'); p(4,14,5,3,'#e9d5ff'); p(9,15,11,5,'#7c3aed');
  } else if (art === 'blueprint') {
    p(0,0,24,24,'#132a4a'); p(3,4,18,16,'#1d4ed8'); p(6,8,12,1,'#93c5fd');
    p(6,8,1,8,'#93c5fd'); p(11,11,6,1,'#facc15'); p(14,9,3,5,'#facc15');
  } else if (art === 'pacing') {
    p(0,0,24,24,'#132826'); p(6,4,12,2,'#f59e0b'); p(6,18,12,2,'#f59e0b');
    p(7,6,10,4,'#5eead4'); p(11,11,2,2,'#fef08a'); p(8,14,8,4,'#facc15');
  } else if (art === 'checklist') {
    p(0,0,24,24,'#1e1b29'); p(5,3,14,18,'#f5f0e6'); p(9,2,6,3,'#d97706');
    p(7,7,2,2,'#16a34a'); p(11,7,6,2,'#475569'); p(7,11,2,2,'#16a34a'); p(11,11,6,2,'#475569');
  } else if (art === 'swim') {
    p(0,0,24,24,'#0c2a42'); p(0,11,24,13,'#0284c7'); p(2,13,6,2,'#7dd3fc'); p(12,16,8,2,'#7dd3fc');
    p(4,19,7,2,'#bae6fd'); p(10,6,5,5,'#f1c7a4'); p(10,5,5,2,'#f59e0b'); p(7,10,10,3,'#38bdf8');
  } else if (art === 'code') {
    p(0,0,24,24,'#0f172a'); p(3,4,18,13,'#334155'); p(4,5,16,11,'#091e1a');
    p(6,7,5,1,'#4ade80'); p(6,10,8,1,'#38bdf8'); p(6,13,6,1,'#facc15');
    p(10,17,4,2,'#64748b'); p(7,19,10,2,'#94a3b8');
  } else if (art === 'paint') {
    p(0,0,24,24,'#22192b'); p(4,6,14,13,'#e7c89c'); p(6,9,3,3,'#ef4444'); p(11,8,3,3,'#38bdf8');
    p(14,12,3,3,'#facc15'); p(7,14,3,3,'#22c55e'); p(17,4,2,10,'#92400e'); p(17,2,2,3,'#f43f5e');
  } else if (art === 'wood') {
    p(0,0,24,24,'#241914'); p(3,13,18,6,'#b45309'); p(3,13,18,2,'#d97706');
    p(11,4,2,10,'#94a3b8'); p(7,4,10,3,'#cbd5e1'); p(5,16,14,1,'#78350f');
  } else if (art === 'garden') {
    p(0,0,24,24,'#132a24'); p(2,17,20,7,'#5c3a21'); p(11,9,2,9,'#22c55e');
    p(7,10,4,3,'#4ade80'); p(13,8,4,3,'#4ade80'); p(9,4,6,5,'#facc15'); p(11,6,2,2,'#f97316');
  } else if (art === 'group') {
    p(0,0,24,24,'#1b2236'); p(4,7,4,4,'#f1c7a4'); p(3,12,6,8,'#38bdf8');
    p(10,5,4,4,'#f1c7a4'); p(9,10,6,10,'#f59e0b');
    p(16,7,4,4,'#f1c7a4'); p(15,12,6,8,'#22c55e');
  } else if (art === 'breath') {
    p(0,0,24,24,'#12242e'); p(6,6,12,12,'#0f766e'); p(8,8,8,8,'#2dd4bf');
    p(10,10,4,4,'#ccfbf1'); p(3,11,2,2,'#5eead4'); p(19,11,2,2,'#5eead4');
  } else if (art === 'music') {
    p(0,0,24,24,'#1f152e'); p(8,5,2,12,'#f472b6'); p(16,4,2,11,'#a78bfa');
    p(8,5,10,2,'#facc15'); p(5,15,5,4,'#f472b6'); p(13,13,5,4,'#a78bfa');
  } else if (art === 'book') {
    p(0,0,24,24,'#1c1b29'); p(4,5,16,14,'#0f766e'); p(5,6,7,12,'#fef3c7'); p(12,6,7,12,'#fde68a');
    p(11,6,2,12,'#92400e'); p(6,9,4,1,'#475569'); p(6,12,4,1,'#475569'); p(14,9,4,1,'#475569');
  } else if (art === 'event') {
    p(0,0,24,24,'#251b14'); p(4,5,16,15,'#f8fafc'); p(4,5,16,4,'#e11d48');
    p(7,3,2,3,'#94a3b8'); p(15,3,2,3,'#94a3b8'); p(10,11,4,4,'#f59e0b');
  } else if (art === 'cook') {
    p(0,0,24,24,'#261816'); p(5,11,14,8,'#64748b'); p(4,10,16,2,'#94a3b8');
    p(9,6,2,3,'#fef08a'); p(13,5,2,4,'#fdba74'); p(7,19,10,2,'#ef4444');
  } else if (art === 'heart') {
    p(0,0,24,24,'#241421'); p(5,7,6,5,'#fb7185'); p(13,7,6,5,'#fb7185');
    p(6,11,12,4,'#f43f5e'); p(8,15,8,3,'#e11d48'); p(10,18,4,2,'#be123c');
  } else if (art === 'shield') {
    p(0,0,24,24,'#152232'); p(6,4,12,10,'#38bdf8'); p(8,14,8,4,'#0284c7'); p(10,18,4,2,'#0369a1');
    p(11,6,2,10,'#fef08a'); p(8,9,8,2,'#fef08a');
  } else if (art === 'first_step') {
    p(0,0,24,24,'#241914'); p(3,17,7,4,'#92400e'); p(9,13,7,8,'#b45309'); p(15,9,6,12,'#d97706');
    p(7,12,3,4,'#fef08a'); p(8,9,2,3,'#22c55e'); p(10,9,2,2,'#4ade80');
  } else if (art === 'choice') {
    p(0,0,24,24,'#1b1929'); p(11,11,2,10,'#94a3b8');
    p(4,6,8,3,'#f59e0b'); p(3,7,2,1,'#fef08a');
    p(12,10,8,3,'#38bdf8'); p(19,11,2,1,'#bae6fd');
  } else if (art === 'ergo') {
    p(0,0,24,24,'#142622'); p(6,6,2,10,'#64748b'); p(6,14,7,2,'#64748b'); p(9,16,2,4,'#475569');
    p(10,5,3,3,'#f1c7a4'); p(9,9,3,5,'#38bdf8'); p(12,12,4,2,'#334155'); p(15,10,5,10,'#b45309');
  } else if (art === 'lifting') {
    p(0,0,24,24,'#18241d'); p(5,10,14,10,'#b45309'); p(6,11,12,8,'#d97706');
    p(9,11,6,3,'#fef3c7'); p(8,6,8,2,'#22c55e'); p(11,4,2,4,'#4ade80');
  } else if (art === 'meal') {
    p(0,0,24,24,'#1e1929'); p(6,7,12,12,'#f8fafc'); p(8,9,8,8,'#e2e8f0');
    p(3,8,1,10,'#94a3b8'); p(20,8,1,10,'#94a3b8'); p(10,11,4,4,'#f97316'); p(11,5,2,2,'#facc15');
  } else if (art === 'headphones') {
    p(0,0,24,24,'#132230'); p(6,6,12,2,'#94a3b8'); p(5,8,2,5,'#94a3b8'); p(17,8,2,5,'#94a3b8');
    p(4,12,4,6,'#38bdf8'); p(16,12,4,6,'#38bdf8'); p(10,14,4,2,'#5eead4');
  } else if (art === 'quiet_corner') {
    p(0,0,24,24,'#13202e'); p(4,13,8,7,'#0284c7'); p(5,10,6,3,'#38bdf8');
    p(16,5,1,14,'#94a3b8'); p(14,4,5,3,'#fef08a'); p(15,7,3,4,'#fde68a');
  } else if (art === 'tools') {
    p(0,0,24,24,'#17232b'); p(5,16,14,2,'#b07d4f');
    p(7,6,2,10,'#94a3b8'); p(5,5,6,3,'#cbd5e1');
    p(15,6,2,10,'#f59e0b'); p(14,4,4,3,'#94a3b8');
  } else if (art === 'camera') {
    p(0,0,24,24,'#16202e'); p(4,8,16,11,'#334155'); p(8,5,6,3,'#475569');
    p(9,10,6,6,'#0f172a'); p(10,11,4,4,'#38bdf8'); p(16,10,2,2,'#facc15');
  } else if (art === 'workflow') {
    p(0,0,24,24,'#11242b'); p(4,5,6,4,'#38bdf8'); p(10,7,4,1,'#facc15');
    p(14,5,6,4,'#2dd4bf'); p(16,9,1,4,'#facc15'); p(9,14,7,5,'#4ade80');
  } else {
    p(0,0,24,24,'#240b14'); p(4,10,9,9,'#9f1239'); p(11,6,9,9,'#e11d48');
    p(9,3,2,5,'#facc15'); p(10,8,2,4,'#facc15');
  }
}

// Bakhlið spilanna, sú sama alls staðar í leiknum (dagslok og Stiginn): 65×92 pixlar
function spilabak() {
  const cv = document.createElement('canvas'); cv.width = 65; cv.height = 92;
  const c = cv.getContext('2d'), p = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x, y, a, b); };
  p(2, 0, 61, 92, '#141210'); p(0, 2, 65, 88, '#141210'); p(2, 2, 61, 88, '#c99438'); p(2, 2, 61, 1, '#ffe08e'); p(4, 4, 57, 84, '#141210'); p(5, 5, 55, 82, '#16463c');
  for (let y = 5; y < 87; y++) for (let x = 5; x < 60; x++) { const a = (x + y) % 10, b = (x - y + 200) % 10; if (!a || !b) p(x, y, 1, 1, '#1f6354'); if (!a && !b) p(x, y, 1, 1, '#ecc26c'); }
  p(20, 32, 25, 28, '#141210'); p(21, 33, 23, 26, '#c99438'); p(22, 34, 21, 24, '#10342d');
  efsText(c, '?', 33, 39, '#ffe08e', 3, 'center');
  return cv;
}
