'use strict';
/* Vẽ cảnh, nhân vật và quái bằng canvas */
const INK = '#2b1a5a', TAU = Math.PI * 2;
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const rrect = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } };
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const vgrad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };

const SCENES = [
  { sky: ['#2fb4ff', '#a8ecff', '#fff6c9'], far: '#8fe3b0', mid: '#58d182', ground: ['#7be35c', '#2fae55'], path: '#ffe08a', edge: '#e9b94f', sun: '#fff3a0' },
  { sky: ['#ff8ccb', '#ffc6e0', '#fff1c4'], far: '#f7a6e0', mid: '#e274c8', ground: ['#ffb3d6', '#f2719f'], path: '#fff2dc', edge: '#ffc48a', sun: '#ffffff' },
  { sky: ['#19c3f5', '#8df0ff', '#fffbd1'], far: '#4bdcd8', mid: '#13a9d6', ground: ['#ffe9a3', '#f7c463'], path: '#fff6d8', edge: '#e5aa4a', sun: '#ffe45c' },
  { sky: ['#6b2fa8', '#ff5f6d', '#ffd166'], far: '#a5418f', mid: '#7a2c78', ground: ['#c5538a', '#73276b'], path: '#ffb35c', edge: '#ef6a2d', sun: '#fff0a8' },
  { sky: ['#3a1c9c', '#8f4be8', '#ff9ad5'], far: '#7a4fe0', mid: '#5b33c4', ground: ['#a07bff', '#5f3ad1'], path: '#d9c9ff', edge: '#9a78f0', sun: '#ffe07a' },
];
function hills(g, W, y, amp, len, c, seed, H) {
  g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, y - amp * (Math.sin(x / len + seed) * .6 + Math.sin(x / len * 2.1 + seed * 3) * .4));
  g.lineTo(W + 10, H); g.fill();
}
function paintScene(g, W, H, w) {
  const s = SCENES[w], hz = H * .36, u = Math.min(1.4, Math.max(.7, W / 1100));
  let seed = 7 + w; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R();
  g.fillStyle = vgrad(g, 0, hz * 1.25, ...s.sky); g.fillRect(0, 0, W, H);
  if (w === 4) for (let i = 0; i < 90; i++) circ(g, R() * W, R() * hz, R() * 1.8 + .6, '#ffffffcc');
  // mặt trời
  const sx = W * .78, sy = hz * .5;
  [2.1, 1.55].forEach((k, i) => circ(g, sx, sy, 48 * u * k, i ? '#ffffff40' : '#ffffff26')); circ(g, sx, sy, 48 * u, s.sun);
  if (w === 4) { circ(g, W * .2, hz * .45, 36 * u, '#ff9f5a'); g.save(); g.beginPath(); g.arc(W * .2, hz * .45, 36 * u, 0, TAU); g.clip(); oval(g, W * .2 + 14, hz * .45 + 14, 36 * u, 34 * u, '#e8663f80'); g.restore(); g.strokeStyle = '#ffe07a'; g.lineWidth = 6 * u; g.beginPath(); g.ellipse(W * .2, hz * .45, 60 * u, 13 * u, -.3, -.25, Math.PI + .25); g.stroke(); }
  hills(g, W, hz - 10, 34 * u, 150 * u, s.far, 1 + w, H);
  if (w === 3) { // núi lửa + lâu đài
    const x = W * .5, b = hz + 20; poly(g, '#5a2468', [x - 210 * u, b], [x - 50 * u, hz - 150 * u], [x + 50 * u, hz - 150 * u], [x + 210 * u, b]);
    poly(g, '#ff7a2f', [x - 50 * u, hz - 150 * u], [x + 50 * u, hz - 150 * u], [x + 40 * u, hz - 90 * u], [x + 18 * u, hz - 115 * u], [x - 4 * u, hz - 60 * u], [x - 24 * u, hz - 110 * u]);
    const cx = W * .22, c = '#43195c';[[-70, 90], [-20, 130], [34, 100]].forEach(([dx, h]) => { rrect(g, cx + dx * u, hz - h * u, 40 * u, h * u + 30, 3, c); poly(g, '#ff5f6d', [cx + (dx - 6) * u, hz - h * u], [cx + (dx + 20) * u, hz - (h + 42) * u], [cx + (dx + 46) * u, hz - h * u]); rrect(g, cx + (dx + 14) * u, hz - (h - 22) * u, 12 * u, 20 * u, 6 * u, '#ffd166'); });
  }
  if (w === 2) { g.fillStyle = vgrad(g, hz - 26, hz + 30, '#0f9ed0', '#5fe6ea'); g.fillRect(0, hz - 26, W, 70); g.strokeStyle = '#ffffff99'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = R() * W, y = hz - 20 + R() * 36; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + R() * 34, y); g.stroke(); } }
  else hills(g, W, hz + 18, 22 * u, 95 * u, s.mid, 4 + w, H);
  // mặt đất
  g.fillStyle = vgrad(g, hz + 20, H, ...s.ground); g.beginPath(); g.moveTo(0, hz + 34); g.quadraticCurveTo(W * .5, hz + 8, W, hz + 34); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  // cây dọc chân trời
  for (let i = 0; i < 9; i++) {
    const x = (i + .2 + R() * .6) * W / 9, y = hz + 32 + R() * 12, k = (.8 + R() * .5) * u; g.save(); g.translate(x, y); g.scale(k, k); oval(g, 0, 0, 26, 6, '#2b1a5a26');
    if (w === 0) { rrect(g, -5, -34, 10, 35, 4, '#a5683a'); circ(g, 0, -56, 28, '#1f9d57'); circ(g, -8, -62, 21, '#37c46c');[[-12, -52], [9, -64], [6, -44]].forEach(([a, b]) => circ(g, a, b, 4, '#ff5d6c')); }
    else if (w === 1) { rrect(g, -4, -54, 8, 55, 4, '#fff'); circ(g, 0, -68, 25, i % 2 ? '#ff4f8b' : '#36cfe0'); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 11; a += .3) g.lineTo(Math.cos(a) * a * 2, -68 + Math.sin(a) * a * 2); g.stroke(); }
    else if (w === 2) { g.strokeStyle = '#b87a42'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -40, 16, -70); g.stroke(); for (let a = 0; a < 6; a++) oval(g, 16 + Math.cos(a * 1.05) * 20, -72 + Math.sin(a * 1.05) * 11, 23, 7, a % 2 ? '#21b36b' : '#46d488', a * 1.05); }
    else if (w === 3) { poly(g, '#4b1d5e', [-22, 0], [-8, -44], [4, -20], [12, -60], [24, 0]); poly(g, '#ff8a3d', [-10, 0], [-6, -26], [0, 0]); }
    else { poly(g, i % 2 ? '#6ff0ff' : '#ff8ee0', [-14, 0], [-10, -44], [2, -62], [14, -40], [16, 0]); poly(g, '#ffffff80', [-14, 0], [-10, -44], [2, -62], [-2, 0]); }
    g.restore();
  }
  // đường đi
  g.fillStyle = s.edge; g.beginPath(); g.moveTo(0, H * .52); g.bezierCurveTo(W * .3, H * .47, W * .6, H * .52, W, H * .46); g.lineTo(W, H * .97); g.bezierCurveTo(W * .6, H, W * .3, H * .93, 0, H); g.fill();
  g.fillStyle = s.path; g.beginPath(); g.moveTo(0, H * .535); g.bezierCurveTo(W * .3, H * .485, W * .6, H * .535, W, H * .475); g.lineTo(W, H * .955); g.bezierCurveTo(W * .6, H * .985, W * .3, H * .915, 0, H * .985); g.fill();
  for (let i = 0; i < 60; i++) oval(g, R() * W, H * (.56 + R() * .36), 5 + R() * 13, 2 + R() * 4, s.edge + '66');
  for (let i = 0; i < 26; i++) { const x = R() * W, y = hz + 50 + R() * (H * .47 - hz - 40), c = pick2(R, ['#fff', '#ffd23f', '#ff5d8f']); for (let a = 0; a < 5; a++) circ(g, x + Math.cos(a * 1.257) * 4, y + Math.sin(a * 1.257) * 4, 3, c); circ(g, x, y, 2.6, '#ff9f1c'); }
}
const pick2 = (R, a) => a[R() * a.length | 0];
function cloud(g, x, y, k, c = '#ffffffd9') { g.fillStyle = c; g.beginPath(); [[0, 0, 26], [28, -12, 32], [60, -2, 27], [84, 6, 17]].forEach(([a, b, r]) => { g.moveTo(x + a * k + r * k, y + b * k); g.arc(x + a * k, y + b * k, r * k, 0, TAU); }); g.rect(x, y + 4 * k, 84 * k, 19 * k); g.fill(); }

function eyes(g, dx, y, r, mad, blink, look = -.3) {
  for (const s of [-1, 1]) {
    const x = s * dx;
    if (blink) { g.strokeStyle = INK; g.lineWidth = r * .35; g.beginPath(); g.arc(x, y, r * .7, .2, Math.PI - .2); g.stroke(); continue; }
    circ(g, x, y, r, '#fff'); circ(g, x + look * r, y + r * .1, r * .56, INK); circ(g, x + look * r - r * .16, y - r * .16, r * .2, '#fff');
    if (mad) { g.strokeStyle = INK; g.lineWidth = r * .42; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * r * 1.05, y - r * .75); g.lineTo(x + s * r, y - r * 1.45); g.stroke(); }
  }
}
function mouth(g, y, w, open, teeth = true) {
  g.fillStyle = '#7a1140'; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + w * (.5 + open * 1.5), w, y); g.quadraticCurveTo(0, y + w * .25, -w, y); g.fill();
  if (teeth) { poly(g, '#fff', [-w * .6, y + w * .08], [-w * .25, y + w * .13], [-w * .42, y + w * .5]); poly(g, '#fff', [w * .6, y + w * .08], [w * .25, y + w * .13], [w * .42, y + w * .5]); }
}
const MON_COL = { slime: ['#8bf05f', '#23b85a'], bat: ['#c38bff', '#7440dd'], ghost: ['#ffffff', '#a9d8ff'], cactus: ['#ffb45e', '#ee5a24'], eye: ['#ff8fc4', '#e2347f'], jelly: ['#6ff2ee', '#1597cf'] };
const TYPES = Object.keys(MON_COL);
/* Quái đứng tại (0,0) = chân, bán kính r. o: {t, hurt, boss, hue} */
function drawMon(g, type, x, y, r, o) {
  const t = o.t, sq = Math.sin(t * 6) * .06, bl = (t * .7 % 3) < .12, open = .5 + .5 * Math.sin(t * 5);
  const fly = type === 'bat' || type === 'ghost' || type === 'jelly' ? r * .35 + Math.sin(t * 4) * r * .14 : Math.abs(Math.sin(t * 6)) * r * .12;
  oval(g, x, y, r * (.95 - fly / r * .3), r * .2, '#2b1a5a33');
  g.save(); g.translate(x, y - fly); g.scale(r / 50 * (1 + sq), r / 50 * (1 - sq)); if (o.flip) g.scale(-1, 1);
  if (o.hurt) g.translate(Math.sin(t * 70) * 5, 0);
  const [a, b] = o.hurt ? ['#fff', '#ffd0dc'] : MON_COL[type]; const G = vgrad(g, -95, 0, a, b); g.lineCap = g.lineJoin = 'round';
  const shine = (x, y, a, b) => oval(g, x, y, a, b, '#ffffff8c', -.5);
  if (type === 'slime') {
    g.fillStyle = G; g.beginPath(); g.moveTo(-50, -6); g.bezierCurveTo(-56, -60, -24, -86, 0, -86); g.bezierCurveTo(24, -86, 56, -60, 50, -6); g.bezierCurveTo(44, 5, 30, -4, 20, 2); g.bezierCurveTo(8, 8, -6, -3, -18, 2); g.bezierCurveTo(-30, 7, -46, 5, -50, -6); g.fill();
    shine(-24, -64, 11, 6); circ(g, 28, -28, 5, '#ffffff55'); circ(g, 34, -44, 3, '#ffffff55'); eyes(g, 17, -48, 12, true, bl); mouth(g, -29, 18, open);
  } else if (type === 'bat') {
    const f = Math.sin(t * 16) * 22; for (const s of [-1, 1]) { g.fillStyle = b; g.beginPath(); g.moveTo(s * 22, -50); g.quadraticCurveTo(s * 52, -92 - f, s * 84, -62 - f); g.quadraticCurveTo(s * 70, -52, s * 66, -34 - f * .4); g.quadraticCurveTo(s * 54, -44, s * 46, -26); g.quadraticCurveTo(s * 34, -36, s * 20, -28); g.fill(); poly(g, a, [s * 10, -70], [s * 27, -98], [s * 32, -60]); }
    circ(g, 0, -44, 34, G); shine(-14, -64, 9, 5); eyes(g, 13, -50, 11, true, bl); mouth(g, -34, 15, open);
  } else if (type === 'ghost') {
    g.fillStyle = G; g.beginPath(); g.moveTo(-40, -4); g.bezierCurveTo(-46, -100, 46, -100, 40, -4); for (let i = 0; i < 4; i++) g.quadraticCurveTo(30 - i * 20, (i % 2 ? 6 : -20) + Math.sin(t * 6 + i) * 3, 20 - i * 20, -4); g.fill();
    oval(g, -25, -38, 7, 4, '#ff9ec7'); oval(g, 25, -38, 7, 4, '#ff9ec7'); eyes(g, 15, -52, 11, false, bl); oval(g, -2, -29, 7, 5 + open * 6, '#7a1140'); oval(g, -2, -24 + open * 2, 4, 3, '#ff6f9f');
  } else if (type === 'cactus') {
    for (let i = 0; i < 11; i++) { const q = Math.PI + i / 10 * Math.PI, w = .13; poly(g, b, [Math.cos(q - w) * 42, -42 + Math.sin(q - w) * 42], [Math.cos(q) * 64, -42 + Math.sin(q) * 60], [Math.cos(q + w) * 42, -42 + Math.sin(q + w) * 42]); }
    for (const s of [-1, 1]) oval(g, s * 18, -2, 13, 7, b); circ(g, 0, -42, 43, G); shine(-20, -66, 11, 6); eyes(g, 16, -48, 11, true, bl); mouth(g, -30, 21, open); oval(g, -30, -34, 6, 4, '#ff6b6b80'); oval(g, 30, -34, 6, 4, '#ff6b6b80');
  } else if (type === 'eye') {
    for (const s of [-1, 1]) { g.strokeStyle = b; g.lineWidth = 9; g.beginPath(); g.moveTo(s * 14, -14); g.lineTo(s * 17, -1 + Math.sin(t * 12) * s * 3); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(s * 20, -78); g.quadraticCurveTo(s * 36, -88, s * 34, -102); g.stroke(); }
    circ(g, 0, -48, 41, G); shine(-22, -74, 9, 5);
    if (bl) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(-3, -58, 18, .2, 2.9); g.stroke(); } else { circ(g, -3, -54, 23, '#fff'); circ(g, -10, -53, 13, '#25b6e8'); circ(g, -11, -53, 7.5, INK); circ(g, -14, -58, 3.5, '#fff'); } mouth(g, -26, 17, open);
  } else {
    for (let i = -2; i < 3; i++) { g.strokeStyle = i % 2 ? a : b; g.lineWidth = 8; g.beginPath(); g.moveTo(i * 14, -34); g.quadraticCurveTo(i * 14 + Math.sin(t * 6 + i) * 9, -16, i * 14 + Math.sin(t * 6 + i + 1) * 7, 2); g.stroke(); }
    g.fillStyle = G; g.beginPath(); g.moveTo(-44, -32); g.bezierCurveTo(-46, -100, 46, -100, 44, -32); g.quadraticCurveTo(0, -18, -44, -32); g.fill(); shine(-22, -70, 10, 6); eyes(g, 15, -50, 10, true, bl); mouth(g, -36, 12, open * .6);
  }
  if (o.boss) { const y = type === 'bat' ? -76 : -84; g.fillStyle = vgrad(g, y - 32, y, '#fff3a0', '#ffb400'); g.beginPath(); g.moveTo(-26, y + 4); [[-30, -26], [-13, -12], [0, -34], [13, -12], [30, -26], [26, 4]].forEach(p => g.lineTo(p[0], y + p[1])); g.closePath(); g.fill(); circ(g, 0, y - 6, 5, '#ff3d77'); circ(g, -15, y - 3, 3.5, '#25cdf0'); circ(g, 15, y - 3, 3.5, '#25cdf0'); }
  g.restore();
}
/* Anh hùng Phím Bé: phím bấm có mặt, áo choàng và đũa phép */
function drawHero(g, x, y, r, o) {
  const t = o.t, bob = Math.sin(t * 5) * 3, cast = o.cast || 0;
  oval(g, x, y, r * .95, r * .2, '#2b1a5a33');
  g.save(); g.translate(x, y); g.scale(r / 50, r / 50); if (o.hurt) { g.rotate(-.18); g.globalAlpha = .55 + .45 * Math.sin(t * 40); } g.lineCap = 'round';
  g.fillStyle = '#ff3d77'; g.beginPath(); g.moveTo(-16, -74 + bob); g.quadraticCurveTo(-62, -50, -72 + Math.sin(t * 6) * 6, -8); g.quadraticCurveTo(-42, -16, -14, -14); g.fill();
  g.strokeStyle = INK; g.lineWidth = 9;[-15, 15].forEach(k => { g.beginPath(); g.moveTo(k, -20); g.lineTo(k, -4); g.stroke(); oval(g, k + 4, -3, 11, 6, '#ff3d77'); });
  g.translate(0, bob); rrect(g, -40, -86, 80, 74, 16, '#e39a00'); g.fillStyle = vgrad(g, -92, -24, '#fff08a', '#ffc21f'); rrect(g, -40, -94, 80, 70, 16); g.fill(); rrect(g, -31, -89, 62, 55, 12, '#fff7c2');
  eyes(g, 14, -64, 10, false, (t * .6 % 3) < .12, .3); oval(g, -24, -51, 6, 4, '#ff9d9d'); oval(g, 26, -51, 6, 4, '#ff9d9d');
  g.fillStyle = '#7a1140'; g.beginPath(); g.arc(3, -53, 8, 0, Math.PI); g.fill();
  poly(g, '#7c4dff', [-34, -90], [36, -90], [-6, -146]); oval(g, 1, -90, 48, 9, '#5b2ee0'); star(g, -2, -110, 9, '#ffd23f');
  g.save(); g.translate(40, -48); g.rotate(-.5 + cast * .9); g.strokeStyle = '#ffc21f'; g.lineWidth = 10; g.beginPath(); g.moveTo(-6, 4); g.lineTo(10, 2); g.stroke(); g.strokeStyle = '#8a4b2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 8); g.lineTo(24, -28); g.stroke(); star(g, 26, -36, 15 + cast * 8, '#fff'); star(g, 26, -36, 11 + cast * 6, '#ff4f8b'); g.restore();
  g.restore();
}
function star(g, x, y, r, c, rot = 0) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); }
