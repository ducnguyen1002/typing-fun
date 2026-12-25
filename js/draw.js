'use strict';
/* Vẽ cảnh, nhân vật và quái bằng canvas */
const INK = '#2b1a5a', TAU = Math.PI * 2;
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const rrect = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } };
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const vgrad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };

const A = { // cảnh gốc cho 5 thế giới của giao diện Phiêu lưu
  classic: [
    { sky: ['#2fb4ff', '#a8ecff', '#fff6c9'], far: '#8fe3b0', mid: '#58d182', ground: ['#7be35c', '#2fae55'], path: '#ffe08a', edge: '#e9b94f', sun: '#fff3a0', tree: 'apple' },
    { sky: ['#ff8ccb', '#ffc6e0', '#fff1c4'], far: '#f7a6e0', mid: '#e274c8', ground: ['#ffb3d6', '#f2719f'], path: '#fff2dc', edge: '#ffc48a', sun: '#ffffff', tree: 'lolly' },
    { sky: ['#19c3f5', '#8df0ff', '#fffbd1'], far: '#4bdcd8', mid: '#13a9d6', ground: ['#ffe9a3', '#f7c463'], path: '#fff6d8', edge: '#e5aa4a', sun: '#ffe45c', tree: 'palm', mark: 'sea' },
    { sky: ['#6b2fa8', '#ff5f6d', '#ffd166'], far: '#a5418f', mid: '#7a2c78', ground: ['#c5538a', '#73276b'], path: '#ffb35c', edge: '#ef6a2d', sun: '#fff0a8', tree: 'rock', mark: 'volcano' },
    { sky: ['#3a1c9c', '#8f4be8', '#ff9ad5'], far: '#7a4fe0', mid: '#5b33c4', ground: ['#a07bff', '#5f3ad1'], path: '#d9c9ff', edge: '#9a78f0', sun: '#ffe07a', tree: 'crystal', mark: 'planet', stars: 1 },
  ],
  halloween: [['#5a1fa8', '#e0508a', '#ffb347'], ['#1d5a7a', '#4fb59a', '#d8f0a0'], ['#2a1a80', '#8a45d8', '#ff8fc0'], ['#2c6a3a', '#9acb3f', '#f3ef8a'], ['#6a0f3a', '#e0343f', '#ffa85c']]
    .map((sky, i) => ({ sky, far: '#5b3a94', mid: '#43246f', ground: ['#7a4aa0', '#3b1d63'], path: ['#f2a65a', '#c9d39a', '#c9a6f0', '#cfd46a', '#f58a6a'][i], edge: ['#c96a2a', '#7f9a6a', '#8f62c9', '#8a9a30', '#b83a3a'][i], sun: i === 4 ? '#ff6b5a' : '#fff0b0', tree: 'dead', mark: 'haunted', stars: 1, flora: ['#ff9a2e', '#b8ff6a'] })),
  noel: [['#2f8fff', '#9fdcff', '#fff0f5'], ['#1f7fc0', '#8fe6e0', '#f5fff0'], ['#6a4fd8', '#ff9fc0', '#fff0c8'], ['#2a5fd8', '#8fc8ff', '#eaf8ff'], ['#12225f', '#1fa08f', '#b8ffd0']]
    .map((sky, i) => ({ sky, far: '#c5e6fb', mid: '#a6d3f3', ground: ['#ffffff', '#bfe0f7'], path: '#f4fbff', edge: '#a9d2ee', sun: '#fffbe0', tree: 'pine', mark: 'cabin', stars: i > 3, aurora: i === 4, flora: ['#ff4a5c', '#ffffff'] })),
  tet: [['#ff9fb5', '#ffd3c9', '#fff6dc'], ['#4fb8ff', '#ffe9a8', '#fff6d0'], ['#c93a5a', '#ff9a5a', '#ffe08a'], ['#3fae9f', '#c9efb0', '#fff3c0'], ['#3a1060', '#c9264f', '#ff9f4a']]
    .map((sky, i) => ({ sky, far: '#f2a08f', mid: '#dd7466', ground: ['#8fd86a', '#3f9e4f'], path: '#ffdf9a', edge: '#e2a03f', sun: i === 4 ? '#ffe9a0' : '#fff6c0', tree: i === 1 ? 'mai' : 'dao', mark: 'gate', stars: i === 4, fire: i === 4 || i === 2, flora: ['#ffd23f', '#ff5d6c'] })),
  ocean: [['#0fb5e8', '#4fe0ea', '#c9fff0'], ['#0a8f8a', '#3fd0a0', '#c9ffcf'], ['#1a5fc0', '#4fa8ea', '#bfeaff'], ['#5a2a8a', '#e0607a', '#ffc38a'], ['#130f4f', '#2f3fb0', '#6fa8ff']]
    .map((sky, i) => ({ sky, far: ['#2fb5cf', '#23a383', '#3a85cf', '#8a3f8a', '#2c3aa0'][i], mid: ['#1b93b8', '#157f6a', '#2766ad', '#6a2a72', '#1f2880'][i], ground: ['#ffe0a0', '#dba75a'], path: ['#fff0c4', '#f0f2b8', '#dcecf5', '#ffd2a8', '#b9c2ff'][i], edge: ['#e3b566', '#b8bd62', '#93b4cf', '#e08a5a', '#7480d8'][i], sun: '#ffffff', tree: 'coral', mark: 'wreck', under: 1, flora: ['#ff7fb0', '#fff'] })),
};
function hills(g, W, y, amp, len, c, seed, H) {
  g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, y - amp * (Math.sin(x / len + seed) * .6 + Math.sin(x / len * 2.1 + seed * 3) * .4));
  g.lineTo(W + 10, H); g.fill();
}
function paintScene(g, W, H, w, theme = 'classic') {
  const s = A[theme][w], hz = H * .36, u = Math.min(1.4, Math.max(.7, W / 1100));
  let seed = 7 + w; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R();
  g.fillStyle = vgrad(g, 0, hz * 1.25, ...s.sky); g.fillRect(0, 0, W, H);
  if (s.stars) for (let i = 0; i < 90; i++) circ(g, R() * W, R() * hz, R() * 1.8 + .6, '#ffffffcc');
  // mặt trời
  const sx = W * .78, sy = hz * .5;
  if (s.aurora) ['#6fffc0', '#8fd0ff', '#d79bff'].forEach((c, i) => { g.strokeStyle = c + '66'; g.lineWidth = 34 * u; g.beginPath(); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, hz * (.25 + i * .15) + Math.sin(x / 130 + i) * 24 * u); g.stroke(); });
  if (s.under) { for (let i = 0; i < 6; i++) poly(g, '#ffffff22', [W * (.2 + i * .13), 0], [W * (.26 + i * .13), 0], [W * (.1 + i * .16), H * .6], [W * (-.02 + i * .16), H * .6]); } else {
  [2.1, 1.55].forEach((k, i) => circ(g, sx, sy, 48 * u * k, i ? '#ffffff40' : '#ffffff26')); circ(g, sx, sy, 48 * u, s.sun); }
  if (s.fire) [[.2, .4, '#ffd23f'], [.42, .25, '#7ff0ff'], [.62, .5, '#ff9ad5']].forEach(([a, b, c]) => { for (let i = 0; i < 14; i++) { const q = i / 14 * TAU; g.strokeStyle = c; g.lineWidth = 4 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * a + Math.cos(q) * 16 * u, hz * b + Math.sin(q) * 16 * u); g.lineTo(W * a + Math.cos(q) * 40 * u, hz * b + Math.sin(q) * 40 * u); g.stroke(); circ(g, W * a + Math.cos(q) * 52 * u, hz * b + Math.sin(q) * 52 * u, 3.5 * u, '#fff'); } });
  if (s.mark === 'planet') { circ(g, W * .2, hz * .45, 36 * u, '#ff9f5a'); g.save(); g.beginPath(); g.arc(W * .2, hz * .45, 36 * u, 0, TAU); g.clip(); oval(g, W * .2 + 14, hz * .45 + 14, 36 * u, 34 * u, '#e8663f80'); g.restore(); g.strokeStyle = '#ffe07a'; g.lineWidth = 6 * u; g.beginPath(); g.ellipse(W * .2, hz * .45, 60 * u, 13 * u, -.3, -.25, Math.PI + .25); g.stroke(); }
  hills(g, W, hz - 10, 34 * u, 150 * u, s.far, 1 + w, H);
  landmark(g, s.mark, W, hz, u);
  if (s.mark === 'volcano') { // núi lửa + lâu đài
    const x = W * .5, b = hz + 20; poly(g, '#5a2468', [x - 210 * u, b], [x - 50 * u, hz - 150 * u], [x + 50 * u, hz - 150 * u], [x + 210 * u, b]);
    poly(g, '#ff7a2f', [x - 50 * u, hz - 150 * u], [x + 50 * u, hz - 150 * u], [x + 40 * u, hz - 90 * u], [x + 18 * u, hz - 115 * u], [x - 4 * u, hz - 60 * u], [x - 24 * u, hz - 110 * u]);
    const cx = W * .22, c = '#43195c';[[-70, 90], [-20, 130], [34, 100]].forEach(([dx, h]) => { rrect(g, cx + dx * u, hz - h * u, 40 * u, h * u + 30, 3, c); poly(g, '#ff5f6d', [cx + (dx - 6) * u, hz - h * u], [cx + (dx + 20) * u, hz - (h + 42) * u], [cx + (dx + 46) * u, hz - h * u]); rrect(g, cx + (dx + 14) * u, hz - (h - 22) * u, 12 * u, 20 * u, 6 * u, '#ffd166'); });
  }
  if (s.mark === 'sea') { g.fillStyle = vgrad(g, hz - 26, hz + 30, '#0f9ed0', '#5fe6ea'); g.fillRect(0, hz - 26, W, 70); g.strokeStyle = '#ffffff99'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = R() * W, y = hz - 20 + R() * 36; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + R() * 34, y); g.stroke(); } }
  else hills(g, W, hz + 18, 22 * u, 95 * u, s.mid, 4 + w, H);
  // mặt đất
  g.fillStyle = vgrad(g, hz + 20, H, ...s.ground); g.beginPath(); g.moveTo(0, hz + 34); g.quadraticCurveTo(W * .5, hz + 8, W, hz + 34); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  // cây dọc chân trời
  for (let i = 0; i < 9; i++) {
    const x = (i + .2 + R() * .6) * W / 9, y = hz + 32 + R() * 12, k = (.8 + R() * .5) * u; g.save(); g.translate(x, y); g.scale(k, k); oval(g, 0, 0, 26, 6, '#2b1a5a26');
    if (s.tree === 'apple') { rrect(g, -5, -34, 10, 35, 4, '#a5683a'); circ(g, 0, -56, 28, '#1f9d57'); circ(g, -8, -62, 21, '#37c46c');[[-12, -52], [9, -64], [6, -44]].forEach(([a, b]) => circ(g, a, b, 4, '#ff5d6c')); }
    else if (s.tree === 'lolly') { rrect(g, -4, -54, 8, 55, 4, '#fff'); circ(g, 0, -68, 25, i % 2 ? '#ff4f8b' : '#36cfe0'); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 11; a += .3) g.lineTo(Math.cos(a) * a * 2, -68 + Math.sin(a) * a * 2); g.stroke(); }
    else if (s.tree === 'palm') { g.strokeStyle = '#b87a42'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -40, 16, -70); g.stroke(); for (let a = 0; a < 6; a++) oval(g, 16 + Math.cos(a * 1.05) * 20, -72 + Math.sin(a * 1.05) * 11, 23, 7, a % 2 ? '#21b36b' : '#46d488', a * 1.05); }
    else if (s.tree === 'rock') { poly(g, '#4b1d5e', [-22, 0], [-8, -44], [4, -20], [12, -60], [24, 0]); poly(g, '#ff8a3d', [-10, 0], [-6, -26], [0, 0]); }
    else if (s.tree !== 'crystal') tree(g, s.tree, i, w);
    else { poly(g, i % 2 ? '#6ff0ff' : '#ff8ee0', [-14, 0], [-10, -44], [2, -62], [14, -40], [16, 0]); poly(g, '#ffffff80', [-14, 0], [-10, -44], [2, -62], [-2, 0]); }
    g.restore();
  }
  // đường đi
  g.fillStyle = s.edge; g.beginPath(); g.moveTo(0, H * .52); g.bezierCurveTo(W * .3, H * .47, W * .6, H * .52, W, H * .46); g.lineTo(W, H * .97); g.bezierCurveTo(W * .6, H, W * .3, H * .93, 0, H); g.fill();
  g.fillStyle = s.path; g.beginPath(); g.moveTo(0, H * .535); g.bezierCurveTo(W * .3, H * .485, W * .6, H * .535, W, H * .475); g.lineTo(W, H * .955); g.bezierCurveTo(W * .6, H * .985, W * .3, H * .915, 0, H * .985); g.fill();
  for (let i = 0; i < 60; i++) oval(g, R() * W, H * (.56 + R() * .36), 5 + R() * 13, 2 + R() * 4, s.edge + '66');
  for (let i = 0; i < 26; i++) { const x = R() * W, y = hz + 50 + R() * (H * .47 - hz - 40), c = pick2(R, s.flora || ['#fff', '#ffd23f', '#ff5d8f']); for (let a = 0; a < 5; a++) circ(g, x + Math.cos(a * 1.257) * 4, y + Math.sin(a * 1.257) * 4, 3, c); circ(g, x, y, 2.6, '#ff9f1c'); }
}
const pick2 = (R, a) => a[R() * a.length | 0];
function cloud(g, x, y, k, c = '#ffffffd9') { g.fillStyle = c; g.beginPath(); [[0, 0, 26], [28, -12, 32], [60, -2, 27], [84, 6, 17]].forEach(([a, b, r]) => { g.moveTo(x + a * k + r * k, y + b * k); g.arc(x + a * k, y + b * k, r * k, 0, TAU); }); g.rect(x, y + 4 * k, 84 * k, 19 * k); g.fill(); }


function landmark(g, k, W, hz, u) {
  g.save(); g.translate(W * .46, hz + 26); g.scale(u, u);
  if (k === 'haunted') { const c = '#2b1452'; [[-150, 60, 130], [-60, 110, 190], [70, 64, 150]].forEach(([x, w, h]) => { rrect(g, x, -h, w, h + 10, 2, c); poly(g, '#1c0b3a', [x - 14, -h], [x + w / 2, -h - 74], [x + w + 14, -h]); }); [[-128, -96], [-36, -150], [16, -150], [-10, -92], [94, -112]].forEach(([x, y]) => { rrect(g, x, y, 18, 28, 9, '#ffd23f'); g.fillStyle = c; g.fillRect(x + 8, y, 3, 28); }); rrect(g, -26, -46, 42, 56, 20, '#ff8a1f'); }
  if (k === 'cabin') [[-250, 1], [-40, 1.25], [190, .95]].forEach(([x, z], i) => { g.save(); g.translate(x, 0); g.scale(z, z); rrect(g, -52, -64, 104, 74, 4, ['#c9543f', '#a8603a', '#4a8fc0'][i]); poly(g, '#7a2f2a', [-70, -58], [0, -122], [70, -58]); poly(g, '#fff', [-72, -56], [0, -126], [72, -56], [52, -66], [30, -84], [8, -86], [-20, -94], [-40, -72]); rrect(g, 28, -122, 16, 34, 2, '#7a2f2a'); rrect(g, 24, -126, 24, 10, 5, '#fff'); rrect(g, -38, -42, 28, 26, 4, '#ffe27a'); rrect(g, 10, -46, 26, 56, 5, '#5a2a1a'); g.restore(); });
  if (k === 'gate') { const c = '#c8202f'; [[-150, 26], [-60, 26], [40, 26], [128, 26]].forEach(([x, w]) => rrect(g, x, -120, w, 130, 3, c)); rrect(g, -168, -128, 338, 26, 4, '#8f1220'); [[0, 1], [-62, .72]].forEach(([y, z]) => { g.fillStyle = '#1f8a5a'; g.beginPath(); g.moveTo(-215 * z, y - 128); g.quadraticCurveTo(-150 * z, y - 142, -120 * z, y - 176); g.lineTo(120 * z, y - 176); g.quadraticCurveTo(150 * z, y - 142, 215 * z, y - 128); g.quadraticCurveTo(226 * z, y - 140, 222 * z, y - 152); g.quadraticCurveTo(0, y - 122, -222 * z, y - 152); g.fill(); }); rrect(g, -44, -104, 90, 30, 4, '#ffd23f'); [-104, 96].forEach(x => { oval(g, x, -76, 17, 20, '#ff4a2e'); rrect(g, x - 9, -98, 18, 5, 2, '#ffd23f'); rrect(g, x - 9, -58, 18, 5, 2, '#ffd23f'); }); }
  if (k === 'wreck') { g.rotate(-.14); g.fillStyle = '#6a4632'; g.beginPath(); g.moveTo(-190, -86); g.quadraticCurveTo(0, -46, 170, -98); g.lineTo(130, 30); g.lineTo(-130, 30); g.fill(); g.strokeStyle = '#4a2c20'; g.lineWidth = 5; [-50, -20, 8].forEach(y => { g.beginPath(); g.moveTo(-160, y); g.quadraticCurveTo(0, y + 26, 144, y - 8); g.stroke(); }); [-90, -30, 40].forEach(x => circ(g, x, -30, 12, '#1c2c5a')); g.lineWidth = 12; [[-70, 170], [50, 200]].forEach(([x, h]) => { g.beginPath(); g.moveTo(x, -66); g.lineTo(x + 8, -h); g.stroke(); poly(g, '#e9dcc0cc', [x + 12, -h + 10], [x + 86, -h + 46], [x + 50, -h + 54], [x + 74, -h + 84], [x + 10, -h + 74]); }); }
  g.restore();
}
function tree(g, k, i, w) {
  const line = (c, lw, ...p) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  if (k === 'dead') { if (i % 3 === 1) { rrect(g, -20, -46, 40, 50, 18, '#9a8fc0'); rrect(g, -20, -46, 14, 50, 12, '#b8aede'); line('#5b4a8a', 4, [0, -36], [0, -14]); line('#5b4a8a', 4, [-8, -28], [8, -28]); } else { const c = '#24103f'; line(c, 11, [0, 0], [3, -34], [-3, -60]); line(c, 6, [2, -34], [24, -56], [22, -76]); line(c, 5, [24, -56], [40, -60]); line(c, 6, [-1, -50], [-22, -66], [-26, -86]); line(c, 4, [-22, -66], [-38, -66]); line(c, 5, [-3, -60], [6, -88]); } }
  else if (k === 'pine') { rrect(g, -5, -16, 10, 18, 2, '#7a4a2a'); [[0, 34, 34], [-22, 28, 32], [-44, 21, 32]].forEach(([y, w, h]) => { poly(g, '#1f9d62', [-w, y - 12], [0, y - 12 - h], [w, y - 12]); poly(g, '#fff', [-w * .45, y - 12 - h * .55], [0, y - 12 - h], [w * .45, y - 12 - h * .55], [w * .2, y - 12 - h * .42], [0, y - 12 - h * .58], [-w * .22, y - 12 - h * .4]); }); [[-16, -18], [10, -20], [-8, -40], [12, -44], [0, -62]].forEach(([x, y], j) => circ(g, x, y, 4, ['#ff4a5c', '#ffd23f', '#5ee0ff'][(i + j) % 3])); if (i % 2) star(g, 0, -90, 10, '#ffd23f'); }
  else if (k === 'dao' || k === 'mai') { line('#7a4630', 9, [0, 0], [-4, -28], [4, -52]); line('#7a4630', 5, [-3, -28], [-24, -50]); line('#7a4630', 5, [2, -42], [24, -62]); const c = k === 'mai' ? ['#ffd23f', '#ffb400'] : ['#ff9fc0', '#ff5d8f']; [[-28, -56, 15], [-10, -72, 18], [12, -76, 17], [28, -64, 14], [2, -56, 13]].forEach(([x, y, r], j) => circ(g, x, y, r, c[j % 2])); for (let j = 0; j < 9; j++) circ(g, -30 + j * 7.5, -58 - (j * 37 % 26), 2.6, '#fff'); if (i % 2) { line('#a01020', 2, [24, -56], [24, -44]); oval(g, 24, -36, 8, 9, '#e8182f'); } }
  else if (k === 'coral') { const c = ['#ff6f9f', '#ff9a3c', '#b478ff', '#3fe0b0'][(i + w) % 4]; if (i % 2) { [-16, 0, 15].forEach((x, j) => { g.strokeStyle = j % 2 ? '#1fae7a' : '#35d08f'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x - 16, -30, x + 18, -54, x + (j - 1) * 8, -92 + j * 10); g.stroke(); }); } else { line(c, 13, [0, 0], [0, -46]); line(c, 10, [0, -18], [-22, -34], [-24, -62]); line(c, 10, [0, -26], [22, -42], [22, -70]); line(c, 9, [0, -44], [-6, -76]); [[-24, -62], [22, -70], [-6, -76]].forEach(([x, y]) => circ(g, x, y, 3, '#ffffffb0')); } }
}
/* Hạt bay theo giao diện: tuyết, cánh hoa, lá/dơi, bong bóng */
function ambient(g, W, H, t, theme) {
  if (theme === 'classic') return; const n = Math.min(46, W / 28 | 0);
  for (let i = 0; i < n; i++) {
    const a = i * 137.5 % 100 / 100, s = 3 + i % 4 * 1.4, v = 26 + i % 5 * 12; let x = (a * W * 1.3 + Math.sin(t * .8 + i) * 26 + W) % W, y = (i * 91.7 + t * v) % (H + 30) - 15;
    if (theme === 'noel') circ(g, x, y, s, '#ffffffe6');
    else if (theme === 'tet') oval(g, x, y, s * 1.5, s * .9, i % 3 ? '#ff8fb5' : '#ffd23f', t * 1.5 + i);
    else if (theme === 'ocean') { y = H - y; g.strokeStyle = '#ffffffb0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s * 1.4, 0, TAU); g.stroke(); circ(g, x - s * .5, y - s * .5, s * .4, '#fff'); }
    else if (i < 9) { x = (a * W + t * v * 1.6) % (W + 80) - 40; y = H * (.06 + i % 5 * .06) + Math.sin(t * 2 + i) * 14; const f = Math.sin(t * 14 + i) * 8; poly(g, '#1f0d3d', [x, y + 5], [x - 9, y - 4], [x - 24, y - 5 - f], [x - 15, y + 6], [x, y + 9], [x + 15, y + 6], [x + 24, y - 5 - f], [x + 9, y - 4]); }
    else if (i < 22) oval(g, x, y, s * 1.7, s * .8, i % 2 ? '#ff8a1f' : '#ffc23f', t * 2 + i);
  }
}

/* ---------- Quái ---------- */
const PC = {};
function P(g, d, fill, st = 3.5) { const p = PC[d] || (PC[d] = new Path2D(d)); if (st) { g.strokeStyle = INK; g.lineWidth = st * 2; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
// mắt dữ: xếch, tròng rực màu, con ngươi dọc
function feyes(g, dx, y, r, iris = '#ffe600', blink) {
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * dx, y); g.scale(s * r / 10, r / 10);
    if (blink) { P(g, 'M-9 2L11 -7L10 -3L-8 5Z', INK, 1.2); g.restore(); continue; }
    P(g, 'M-11 1Q0 -3 13 -11Q14 2 6 8Q-4 11 -11 1Z', iris, 1.8); circ(g, 1 - s * 1.5, 1, 5, '#ff3b1f'); oval(g, 1 - s * 1.5, 1, 1.8, 5.5, '#1a0730'); circ(g, 4 - s * 1.5, -3, 1.6, '#fff');
    P(g, 'M-13 0Q0 -6 15 -15L16 -9Q2 -1 -12 4Z', INK, 0); g.restore();
  }
}
// miệng răng nhọn lởm chởm
function maw(g, y, w, h, open, n = 5, fang = 0) {
  const d = h * (.62 + .38 * open); g.save(); g.beginPath(); g.moveTo(-w, y - h * .28); g.quadraticCurveTo(0, y + h * .12, w, y - h * .28); g.quadraticCurveTo(w * .7, y + d, 0, y + d); g.quadraticCurveTo(-w * .7, y + d, -w, y - h * .28); g.closePath();
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillStyle = '#5a0626'; g.fill(); g.clip(); oval(g, 0, y + d, w * .5, d * .42, '#ff3f6f');
  const q = 2 * w / n; for (let i = 0; i < n; i++) { const x = -w + i * q, m = x + q / 2, top = y - h * .28 + (1 - (m / w) ** 2) * h * .2 - 3, big = i === 0 || i === n - 1 ? 1.25 : 1; poly(g, '#fff', [x, top - 5], [x + q, top - 5], [m, top + h * .42 * big]); poly(g, '#ffeccb', [x + q * .1, y + d + 4], [x + q * .9, y + d + 4], [m, y + d - h * .3 * (1 - (m / w) ** 2 * .3)]); }
  g.restore(); if (fang) for (const s of [-1, 1]) { g.save(); g.scale(s, 1); poly(g, '#fff', [w * .5, y - h * .1], [w * .82, y - h * .18], [w * .7, y + h * .75]); g.restore(); }
}
const horns = (g, y, c = '#ffe9b8', k = 1) => { for (const s of [-1, 1]) { g.save(); g.translate(s * 22, y); g.scale(s * k, k); P(g, 'M-8 4Q-2 -14 20 -30Q18 -6 8 10Z', c, 2.5); g.restore(); } };
const claws = (g, x, y, c) => { for (const s of [-1, 1]) { g.save(); g.translate(s * x, y); g.scale(s, 1); P(g, 'M-8 -8Q8 -16 14 0L16 12L9 5L6 14L1 5L-4 12L-7 3Z', c, 2.5); g.restore(); } };
function star(g, x, y, r, c, rot = 0) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); }

const DRAW = {
  slime(g, G, b, t, o, bl) { horns(g, -78, '#e8ffb0'); P(g, 'M-50 -4C-60 -62 -26 -88 0 -88C26 -88 60 -62 50 -4C44 7 32 -5 21 3C8 10 -6 -4 -18 3C-31 9 -46 7 -50 -4Z', G); oval(g, -26, -68, 11, 5, '#ffffff90', -.5); g.strokeStyle = '#e8ffb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -30); g.lineTo(26, -20); g.moveTo(40, -40); g.lineTo(33, -30); g.stroke(); feyes(g, 19, -55, 13, '#fff04a', bl); maw(g, -28, 30, 26, o, 6); },
  eye(g, G, b, t, o, bl) { for (let i = -2; i < 3; i++) { g.save(); g.translate(i * 15, -84 + Math.abs(i) * 7); g.rotate(i * .35 + Math.sin(t * 5 + i) * .12); P(g, 'M-5 4L0 -24L5 4Z', '#ffd23f', 2.5); g.restore(); } claws(g, 46, -34, b); P(g, 'M-44 -46C-44 -100 44 -100 44 -46C44 6 -44 6 -44 -46Z', G); circ(g, 0, -56, 25, INK); circ(g, 0, -56, 22, '#fff7d0'); g.strokeStyle = '#e8225f'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const q = i * .8; g.beginPath(); g.moveTo(Math.cos(q) * 21, -56 + Math.sin(q) * 21); g.lineTo(Math.cos(q + .2) * 14, -56 + Math.sin(q + .2) * 14); g.stroke(); } if (!bl) { circ(g, -5, -55, 12, '#ff7a00'); oval(g, -5, -55, 3.6, 11, '#1a0730'); circ(g, -1, -61, 3, '#fff'); } P(g, 'M-31 -70Q0 -62 31 -74L30 -92Q0 -100 -30 -90Z', b, 2); maw(g, -22, 26, 20, o, 6); },
  spike(g, G, b, t, o, bl) { for (let i = 0; i < 15; i++) { const q = i / 15 * TAU + Math.sin(t * 3) * .05, w = .17; poly(g, INK, [Math.cos(q - w) * 42, -44 + Math.sin(q - w) * 42], [Math.cos(q) * 70, -44 + Math.sin(q) * 64], [Math.cos(q + w) * 42, -44 + Math.sin(q + w) * 42]); poly(g, i % 2 ? '#ffe27a' : b, [Math.cos(q - w) * 40, -44 + Math.sin(q - w) * 40], [Math.cos(q) * 62, -44 + Math.sin(q) * 57], [Math.cos(q + w) * 40, -44 + Math.sin(q + w) * 40]); } P(g, 'M-42 -44A42 42 0 1 1 42 -44A42 42 0 1 1 -42 -44Z', G); feyes(g, 18, -56, 13, '#fff', bl); maw(g, -30, 30, 28, o, 6); },
  wings(g, c, t, y = -50) { const f = Math.sin(t * 15) * .3; for (const s of [-1, 1]) { g.save(); g.translate(s * 22, y); g.scale(s, 1); g.rotate(-f); P(g, 'M0 -6Q24 -46 70 -36Q56 -24 58 -4Q46 -14 38 4Q28 -8 18 12Q10 4 0 14Z', c); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 0); g.lineTo(56, -8); g.moveTo(4, 0); g.lineTo(37, 1); g.stroke(); g.restore(); } },
  bat(g, G, b, t, o, bl) { DRAW.wings(g, b, t); P(g, 'M-26 -62L-32 -104L-8 -78L8 -78L32 -104L26 -62C46 -40 30 -8 0 -8C-30 -8 -46 -40 -26 -62Z', G); feyes(g, 15, -54, 12, '#ff5a3c', bl); maw(g, -32, 20, 20, o, 4, 1); },
  ghost(g, G, b, t, o, bl) { const w = Math.sin(t * 5) * 4; claws(g, 48, -46, b); g.beginPath(); g.moveTo(-42, 0); g.bezierCurveTo(-50, -108, 50, -108, 42, 0); [[30, -20], [20, 6 + w], [9, -18], [-2, 8 - w], [-13, -18], [-24, 6 + w], [-33, -16]].forEach(p => g.lineTo(...p)); g.closePath(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = G; g.fill(); feyes(g, 17, -58, 13, '#ff4a6a', bl); maw(g, -34, 24, 30, o, 5); },
  jelly(g, G, b, t, o, bl) { for (let i = -2; i < 3; i++) for (const [c, w] of [[INK, 13], [i % 2 ? '#ffe14a' : b, 7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(i * 16, -32); g.bezierCurveTo(i * 16 + Math.sin(t * 6 + i) * 14, -16, i * 16 - 10, -6, i * 18 + Math.sin(t * 5 + i) * 10, 10); g.stroke(); } P(g, 'M-50 -30C-54 -108 54 -108 50 -30L36 -38L24 -26L12 -36L0 -24L-12 -36L-24 -26L-36 -38Z', G); oval(g, -24, -78, 10, 5, '#ffffff90', -.5); feyes(g, 19, -62, 12, '#ffe600', bl); maw(g, -42, 20, 14, o, 5); },
  pumpkin(g, G, b, t, o, bl) { g.strokeStyle = INK; g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 44, -40); g.quadraticCurveTo(s * 66, -56 + Math.sin(t * 6) * 8, s * 70, -26); g.stroke(); } g.strokeStyle = '#3f9a3a'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 44, -40); g.quadraticCurveTo(s * 66, -56 + Math.sin(t * 6) * 8, s * 70, -26); g.stroke(); } P(g, 'M-6 -82Q-4 -104 14 -108L18 -100Q8 -96 9 -80Z', '#3f9a3a'); P(g, 'M0 -84C24 -94 58 -80 56 -42C55 -4 26 2 0 -2C-26 2 -55 -4 -56 -42C-58 -80 -24 -94 0 -84Z', G); g.strokeStyle = b; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 16, -80); g.quadraticCurveTo(s * 40, -42, s * 18, -6); g.stroke(); } P(g, 'M-40 -66L-10 -50L-32 -40Z', '#fff04a', 3); P(g, 'M40 -66L10 -50L32 -40Z', '#fff04a', 3); circ(g, -26, -50, 4, '#ff3b1f'); circ(g, 24, -50, 4, '#ff3b1f'); P(g, 'M-42 -32L-28 -26L-20 -34L-10 -24L0 -32L10 -24L20 -34L28 -26L42 -32Q34 -4 12 -8L6 -16L-2 -6L-12 -14L-18 -7Q-36 -8 -42 -32Z', '#fff04a', 3); },
  spider(g, G, b, t, o, bl) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = Math.sin(t * 12 + i * 1.7 + s) * 6; for (const [c, w] of [[INK, 11], [b, 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s * 20, -34); g.lineTo(s * (46 + i * 5), -76 + i * 17 + k); g.lineTo(s * (62 + i * 3), -20 + i * 6 + k * .4); g.stroke(); } } P(g, 'M-36 -58A36 34 0 1 1 36 -58A36 34 0 1 1 -36 -58Z', G); P(g, 'M-7 -90L7 -90L2 -82L7 -74L-7 -74L-2 -82Z', '#ff3b4a', 0); P(g, 'M-30 -32A30 26 0 1 1 30 -32A30 26 0 1 1 -30 -32Z', G); feyes(g, 13, -42, 10, '#ff4a4a', bl); circ(g, -6, -56, 3.5, '#ff4a4a'); circ(g, 6, -56, 3.5, '#ff4a4a'); maw(g, -23, 18, 16, o, 4, 1); },
  skull(g, G, b, t, o, bl) { const j = o * 7; const q = Math.round(j); P(g, `M-24 ${q - 26}L24 ${q - 26}L20 ${q - 2}L-20 ${q - 2}Z`, b); horns(g, -82, '#d9483a'); P(g, 'M-46 -56C-48 -108 48 -108 46 -56C46 -44 34 -40 30 -22L-30 -22C-34 -40 -46 -44 -46 -56Z', G); P(g, 'M-36 -66L-8 -52L-14 -36L-30 -38Z', '#1a0730', 0); P(g, 'M36 -66L8 -52L14 -36L30 -38Z', '#1a0730', 0); if (!bl) { circ(g, -21, -50, 7, '#ff4a1f'); circ(g, 19, -50, 7, '#ff4a1f'); circ(g, -21, -50, 3, '#ffe600'); circ(g, 19, -50, 3, '#ffe600'); } P(g, 'M0 -40L-6 -28L6 -28Z', '#1a0730', 0); for (let i = 0; i < 6; i++) { poly(g, '#fff', [-24 + i * 8, -23], [-16 + i * 8, -23], [-20 + i * 8, -11]); } P(g, 'M10 -98L16 -84L10 -78L20 -68', null, 1.2); },
  mummy(g, G, b, t, o, bl) { for (const s of [-1, 1]) { g.save(); g.translate(s * 34, -44); g.rotate(-s * .1 + Math.sin(t * 4) * .12); P(g, s < 0 ? 'M4 -8L-34 -14L-36 2L4 8Z' : 'M-4 -8L22 6L16 18L-4 8Z', G); g.restore(); } P(g, 'M-34 0L-38 -70C-36 -106 36 -106 38 -70L34 0L10 0L6 -12L-6 -12L-10 0Z', G); g.strokeStyle = '#8f7a4a'; g.lineWidth = 3; [[-90, -82], [-76, -84], [-32, -40], [-22, -16], [-10, -14]].forEach(([p, q]) => { g.beginPath(); g.moveTo(-36, p); g.lineTo(36, q); g.stroke(); }); P(g, 'M-34 -72L36 -66L34 -46L-32 -50Z', '#2a1050', 0); feyes(g, 15, -58, 10, '#7dff4a', bl); maw(g, -34, 20, 14, o, 5); P(g, 'M36 -30L56 -22L46 -14L60 -4L34 -16Z', G, 2.5); },
  wraith(g, G, b, t, o, bl) { const w = Math.sin(t * 5) * 5; P(g, 'M52 -112Q92 -108 96 -74Q74 -92 50 -96Z', '#d7e6f5'); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(52, -112); g.lineTo(46, 2); g.stroke(); g.strokeStyle = '#a5683a'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(-44, 2 + w); g.bezierCurveTo(-52, -60, -36, -108, 6, -116); g.bezierCurveTo(44, -100, 50, -50, 44, 0 - w); [[28, -14], [16, 6 + w], [2, -14], [-14, 8 - w], [-28, -12]].forEach(p => g.lineTo(...p)); g.closePath(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = G; g.fill(); oval(g, -2, -66, 27, 31, '#12052b'); feyes(g, 12, -70, 11, '#6dff5a', bl); maw(g, -50, 16, 14, o, 5); circ(g, 46, -48, 9, INK); circ(g, 46, -48, 6, '#efe6cc'); },
  snowman(g, G, b, t, o, bl) { for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 36, -34); g.lineTo(s * 62, -58 + Math.sin(t * 6) * 7); g.lineTo(s * 74, -56); g.moveTo(s * 62, -58 + Math.sin(t * 6) * 7); g.lineTo(s * 66, -74); g.stroke(); } P(g, 'M-44 -26A44 28 0 1 1 44 -26A44 28 0 1 1 -44 -26Z', G); P(g, 'M-36 -66A36 33 0 1 1 36 -66A36 33 0 1 1 -36 -66Z', G); P(g, 'M-34 -92L34 -96L33 -90L22 -90L18 -122L-20 -118L-20 -90L-34 -86Z', '#33235f'); poly(g, '#ff3d4f', [-20, -98], [20, -101], [21, -94], [-20, -91]); feyes(g, 15, -74, 11, '#5ee9ff', bl); maw(g, -55, 24, 20, o, 6); P(g, 'M-2 -68L-34 -58L0 -60Z', '#ff8a1f', 2.2); circ(g, 0, -24, 5, INK); circ(g, 0, -10, 5, INK); },
  ginger(g, G, b, t, o, bl) { const k = Math.sin(t * 10) * 5; P(g, `M-24 -34L-56 -${48 + Math.round(k)}L-58 -30L-26 -18L-28 0L-6 0L0 -12L6 0L28 0L26 -18L58 -30L56 -48L24 -34Z`, G); P(g, 'M-38 -66A38 36 0 1 1 38 -66A38 36 0 1 1 -38 -66Z', G); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(-26 + i * 6.5, -92 + (i % 2) * 6 + Math.abs(i - 4) * 2); g.stroke(); P(g, 'M22 -104L40 -92L30 -78L24 -86L14 -88Z', SKYCUT, 0); feyes(g, 16, -70, 11, '#ff4a4a', bl); maw(g, -50, 22, 18, o, 5); circ(g, 0, -28, 4, '#ff3d4f'); circ(g, 0, -16, 4, '#3ddc84'); P(g, 'M-58 -52L-66 -84L-50 -56Z', '#fff', 2.5); },
  gift(g, G, b, t, o, bl) { const l = 6 + o * 13; P(g, 'M-44 -42L44 -42L38 0L-38 0Z', G); poly(g, '#ffd23f', [-9, -42], [9, -42], [8, 0], [-8, 0]); P(g, `M-44 -42L44 -42L42 -${Math.round(44 + l)}L-42 -${Math.round(44 + l)}Z`, '#4d0420', 0); for (let i = 0; i < 7; i++) { const x = -42 + i * 12; poly(g, '#fff', [x, -40], [x + 12, -40], [x + 6, -56]); poly(g, '#fff', [x, -44 - l], [x + 12, -44 - l], [x + 6, -32 - l]); } g.save(); g.translate(0, -44 - l); g.rotate(-.08 * o); P(g, 'M-50 0L50 0L50 -30L-50 -30Z', G); poly(g, '#ffd23f', [-9, 0], [9, 0], [9, -30], [-9, -30]); P(g, 'M0 -30Q-34 -62 -36 -38Q-34 -26 0 -30Q34 -26 36 -38Q34 -62 0 -30Z', '#ffd23f'); feyes(g, 25, -14, 11, '#fff', bl); g.restore(); },
  yeti(g, G, b, t, o, bl) { claws(g, 52, -28, G); horns(g, -88, '#4a5f9a', 1.1); P(g, 'M-50 0L-54 -30L-48 -34L-54 -58L-42 -62L-40 -86L-26 -84L-16 -102L0 -92L16 -102L26 -84L40 -86L42 -62L54 -58L48 -34L54 -30L50 0L34 -6L24 2L8 -5L-8 2L-24 -5L-36 2Z', G); P(g, 'M-32 -64C-32 -86 32 -86 32 -64C34 -34 -34 -34 -32 -64Z', '#6fa8e0', 2); feyes(g, 15, -66, 12, '#ffe600', bl); maw(g, -44, 26, 26, o, 6, 1); },
  icicle(g, G, b, t, o, bl) { [[-52, -40, -.3], [52, -44, .3]].forEach(([x, y, a], i) => { g.save(); g.translate(x, y + Math.sin(t * 5 + i * 2) * 6); g.rotate(a); P(g, 'M-8 -14L6 -16L10 2L0 24L-9 4Z', G, 2.5); g.restore(); }); P(g, 'M-34 -62L-40 -96L-20 -82L-6 -116L8 -84L30 -104L36 -60L26 -24L8 6L-6 -12L-14 2L-28 -26Z', G); poly(g, '#ffffff90', [-34, -62], [-20, -82], [-8, -60], [-26, -30]); feyes(g, 15, -62, 12, '#ff5a8a', bl); maw(g, -40, 20, 22, o, 5); },
  krampus(g, G, b, t, o, bl) { claws(g, 48, -34, G); horns(g, -80, '#f2dfb0', 1.7); P(g, 'M-40 0L-46 -40C-52 -100 52 -100 46 -40L40 0L18 -4L8 4L-8 -4L-20 4Z', G); P(g, 'M-28 -28L-16 -8L-8 -22L0 2L8 -22L16 -8L28 -28Z', '#e9e0d0', 2); feyes(g, 17, -62, 13, '#ffe600', bl); maw(g, -40, 26, 22, o, 6, 1); P(g, `M-4 -26Q-10 ${Math.round(Math.sin(t * 6) * 4)} -18 2Q0 4 6 -24Z`, '#ff2f5f', 2); },
  cracker(g, G, b, t, o, bl) { g.strokeStyle = '#8a5a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -96); g.quadraticCurveTo(6, -114, 20, -114); g.stroke(); star(g, 22, -114, 12 + Math.sin(t * 30) * 4, '#ffd23f', t * 9); star(g, 22, -114, 7, '#fff', -t * 9); g.lineCap = 'round'; for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(s * 14, -8); g.lineTo(s * 18, 2 + Math.sin(t * 14) * s * 4); g.moveTo(s * 32, -40); g.lineTo(s * 52, -52 + Math.sin(t * 9) * 7); g.stroke(); } P(g, 'M-32 -92Q0 -104 32 -92L32 -8Q0 4 -32 -8Z', G); P(g, 'M-32 -92Q0 -82 32 -92L32 -80Q0 -70 -32 -80Z', '#ffd23f', 2); P(g, 'M-32 -20Q0 -10 32 -20L32 -8Q0 4 -32 -8Z', '#ffd23f', 2); feyes(g, 15, -58, 12, '#fff04a', bl); maw(g, -36, 24, 20, o, 5); },
  lantern(g, G, b, t, o, bl) { g.strokeStyle = '#ffd23f'; g.lineWidth = 4; [-8, 0, 8].forEach((x, i) => { g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x + Math.sin(t * 6 + i) * 8, 0, x + Math.sin(t * 6 + i + 1) * 9, 14); g.stroke(); }); circ(g, 0, -54, 60, '#ffd23f33'); P(g, 'M-20 -14L-52 -54L-20 -94L20 -94L52 -54L20 -14Z', G); g.strokeStyle = '#ffb03a'; g.lineWidth = 2.5; [-20, 20].forEach(x => { g.beginPath(); g.moveTo(x * .8, -92); g.quadraticCurveTo(x * 1.9, -54, x * .8, -16); g.stroke(); }); P(g, 'M-22 -102L22 -102L22 -92L-22 -92Z', '#ffd23f', 2.5); P(g, 'M-22 -16L22 -16L22 -6L-22 -6Z', '#ffd23f', 2.5); feyes(g, 17, -62, 13, '#fff7a0', bl); maw(g, -40, 26, 22, o, 6); },
  chung(g, G, b, t, o, bl) { claws(g, 54, -30, b); P(g, 'M-48 -88L46 -92L50 -2L-46 0Z', G); g.strokeStyle = '#a8e88a'; g.lineWidth = 2; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 14, -88); g.lineTo(i * 14 + 4, -4); g.stroke(); } g.strokeStyle = '#ffe9b0'; g.lineWidth = 6; [[-20, -89, -18, -2], [20, -90, 22, -2], [-47, -78, 47, -80], [-46, -12, 49, -14]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }); feyes(g, 19, -58, 14, '#ffe600', bl); maw(g, -34, 32, 28, o, 7); },
  tiger(g, G, b, t, o, bl) { claws(g, 48, -14, G); P(g, 'M-46 -62L-46 -100L-22 -88Q0 -94 22 -88L46 -100L46 -62C56 -20 30 0 0 0C-30 0 -56 -20 -46 -62Z', G); g.fillStyle = INK; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); poly(g, INK, [48, -56], [30, -50], [49, -46]); poly(g, INK, [50, -38], [32, -34], [49, -28]); poly(g, INK, [24, -88], [16, -74], [14, -89]); g.restore(); } poly(g, INK, [-5, -91], [0, -72], [5, -91]); P(g, 'M-30 -24C-30 -46 30 -46 30 -24C30 -2 -30 -2 -30 -24Z', '#fff4dc', 0); feyes(g, 19, -58, 14, '#8dff4a', bl); P(g, 'M-8 -44L8 -44L0 -34Z', '#ff4f6f', 2); maw(g, -26, 26, 24, o, 5, 1); },
  jiang(g, G, b, t, o, bl) { for (const s of [-1, 1]) { P(g, `M${s * 26} -44L${s * 26 - 44} -${46 + s * 6}L${s * 26 - 46} -${30 + s * 6}L${s * 26} -26Z`, G); poly(g, '#8fd0a0', [s * 26 - 44, -44 - s * 6], [s * 26 - 62, -42 - s * 6], [s * 26 - 46, -32 - s * 6]); } P(g, 'M-30 0L-34 -48L34 -48L32 0L6 0L0 -8L-6 0Z', G); P(g, 'M-30 -66C-30 -36 30 -36 30 -66L28 -84L-28 -84Z', '#a5e0b0'); P(g, 'M-42 -82Q0 -92 42 -82L38 -94Q30 -118 0 -120Q-30 -118 -38 -94Z', b); circ(g, 0, -120, 7, '#ff3b2f'); feyes(g, 14, -68, 11, '#ff3b2f', bl); maw(g, -53, 17, 14, o, 4, 1); P(g, 'M-2 -92L16 -90L14 -58L-1 -60Z', '#ffe14a', 2); g.strokeStyle = '#d81f2f'; g.lineWidth = 3; g.beginPath(); g.moveTo(7, -86); g.lineTo(6, -66); g.moveTo(2, -80); g.lineTo(12, -78); g.moveTo(2, -72); g.lineTo(11, -71); g.stroke(); },
  snake(g, G, b, t, o, bl) { P(g, 'M-46 0C-60 -20 -20 -30 10 -26C50 -24 62 -4 44 0Z', G); P(g, 'M-34 -18C-44 -36 0 -40 24 -34C44 -28 40 -14 26 -16Z', G); P(g, 'M-16 -28C-34 -50 -52 -62 -44 -92C-34 -118 34 -118 44 -92C52 -62 30 -50 16 -28Z', G); P(g, 'M-14 -30C-20 -50 -26 -58 -24 -66L24 -66C26 -58 18 -48 14 -30Z', '#fff0a8', 0); feyes(g, 17, -84, 12, '#ffe600', bl); maw(g, -62, 20, 22, o, 3, 1); g.strokeStyle = '#ff2f5f'; g.lineWidth = 4; g.beginPath(); const q = Math.sin(t * 12) * 4; g.moveTo(-2, -48); g.lineTo(-8, -30 + q); g.lineTo(-16, -22 + q); g.moveTo(-8, -30 + q); g.lineTo(-2, -20 + q); g.stroke(); },
  crab(g, G, b, t, o, bl) { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (let i = 0; i < 3; i++) { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(30, -24); g.lineTo(54, -28 + i * 9 + Math.sin(t * 12 + i) * 4); g.lineTo(60 + i * 2, -6 + i * 3); g.stroke(); g.strokeStyle = b; g.lineWidth = 4; g.stroke(); } g.translate(46, -60 + Math.sin(t * 5) * 4); g.rotate(-.1 - o * .15); P(g, 'M-14 14C-10 -10 -8 -34 14 -42C6 -28 10 -20 16 -18C22 -24 24 -32 20 -42C44 -28 34 4 6 12Z', G); g.restore(); } P(g, 'M-48 -34C-46 -74 46 -74 48 -34C46 0 -46 0 -48 -34Z', G); [-26, -9, 9, 26].forEach(x => poly(g, '#ffd9a0', [x - 6, -60], [x, -74], [x + 6, -60])); feyes(g, 18, -46, 13, '#ffe600', bl); maw(g, -23, 28, 20, o, 7); },
  puffer(g, G, b, t, o, bl) { DRAW.spike(g, G, b, t, o, bl); },
  piranha(g, G, b, t, o, bl) { P(g, 'M34 -48L72 -80L62 -46L74 -14L34 -40Z', b); P(g, 'M-10 -84L6 -110L30 -78Z', b); P(g, 'M-46 -46C-44 -94 36 -96 44 -46C38 2 -40 4 -46 -46Z', G); P(g, 'M8 -40L34 -28L10 -22Z', b, 2.5); g.save(); g.translate(-8, 0); feyes(g, 16, -64, 11, '#ffe600', bl); maw(g, -36, 32, 34, o, 6); g.restore(); },
  shark(g, G, b, t, o, bl) { g.save(); g.translate(0, 4); P(g, 'M44 -46L86 -84L76 -44L90 -10L44 -34Z', b); P(g, 'M-4 -78L22 -116L34 -72Z', b); P(g, 'M-62 -58C-40 -92 40 -92 58 -42C36 -4 -30 -2 -50 -26Z', G); P(g, 'M-48 -26C-20 -14 30 -14 54 -42C36 -4 -30 -2 -48 -26Z', '#f2f8ff', 0); P(g, 'M6 -22L34 4L36 -22Z', b, 2.5); g.strokeStyle = INK; g.lineWidth = 2.5; [22, 29, 36].forEach(x => { g.beginPath(); g.moveTo(x, -58); g.quadraticCurveTo(x - 5, -48, x, -38); g.stroke(); }); g.save(); g.translate(-16, 0); feyes(g, 14, -62, 10, '#fff', bl); maw(g, -36, 30, 30, o, 7); g.restore(); g.restore(); },
  angler(g, G, b, t, o, bl) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(6, -86); g.quadraticCurveTo(-10, -128, -48, -108 + Math.sin(t * 4) * 5); g.stroke(); g.strokeStyle = b; g.lineWidth = 3; g.stroke(); circ(g, -48, -104 + Math.sin(t * 4) * 5, 17, '#fff58a66'); circ(g, -48, -104 + Math.sin(t * 4) * 5, 9, '#fff58a'); P(g, 'M36 -46L74 -72L66 -44L76 -18L36 -34Z', b); P(g, 'M-50 -44C-46 -98 38 -98 46 -44C40 6 -42 6 -50 -44Z', G); feyes(g, 18, -66, 11, '#6dffea', bl); maw(g, -40, 40, 42, o, 7); },
};
const SKYCUT = '#7a3c14';
function monBody(g, type, x, y, r, o) {
  const m = MON[type], t = o.t, sq = Math.sin(t * 6) * .05, bl = (t * .5 % 3) < .09, open = .5 + .5 * Math.sin(t * 5);
  const fly = m.fly ? r * .3 + Math.sin(t * 4) * r * .12 : Math.abs(Math.sin(t * 6)) * r * .1;
  oval(g, x, y, r * (.95 - fly / r * .3), r * .2, '#2b1a5a40');
  g.save(); g.translate(x, y - fly); g.scale(r / 50 * (1 + sq), r / 50 * (1 - sq)); if (o.hurt) g.translate(Math.sin(t * 70) * 5, 0); g.lineCap = g.lineJoin = 'round';
  const [a, b] = o.hurt ? ['#fff', '#ffb0c4'] : m.c; DRAW[type](g, vgrad(g, -100, 0, a, b), b, t, open, bl); g.restore();
}
const drawMon = monBody;

/* ---------- Trùm khổng lồ ---------- */
// thân trùm, gốc ở chân (x,y), cao khoảng 2R
function drawBoss(g, kind, x, y, R, o) {
  const t = o.t, open = o.rage ? .5 + .5 * Math.sin(t * 14) : .5 + .5 * Math.sin(t * 3), bl = (t * .4 % 3) < .08, [a, b] = o.hurt ? ['#fff', '#ffb0c4'] : o.c;
  oval(g, x, y, R * 1.15, R * .2, '#2b1a5a40'); g.save(); g.translate(x, y); g.scale(R / 100, R / 100 * (1 + Math.sin(t * 2.5) * .02)); if (o.hurt) g.translate(Math.sin(t * 70) * 7, 0); g.lineCap = g.lineJoin = 'round';
  const G = vgrad(g, -210, 0, a, b); let hat = -205, hx = 0;
  if (kind === 'kraken') {
    P(g, 'M-78 -10C-128 -90 -104 -214 0 -216C104 -214 128 -90 78 -10Q40 14 0 0Q-40 14 -78 -10Z', G, 5); [[-60, -150, 15], [58, -168, 18], [76, -120, 11], [-34, -188, 11], [30, -196, 8]].forEach(([x, y, r]) => oval(g, x, y, r, r * .75, b + 'a0')); oval(g, -52, -178, 17, 8, '#ffffff80', -.7);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(34, -146); g.lineTo(66, -92); g.moveTo(38, -124); g.lineTo(56, -132); g.moveTo(48, -106); g.lineTo(66, -114); g.stroke(); feyes(g, 40, -108, 30, '#ffe600', bl); maw(g, -48, 58, 52, open, 9, 1);
  } else if (kind === 'hydra') {
    for (const s of [-1, 1]) { g.save(); g.translate(s * 50, -110); g.scale(s, 1); g.rotate(Math.sin(t * 3) * .1); P(g, 'M0 0Q50 -90 120 -84Q98 -52 104 -20Q80 -34 66 -4Q50 -22 34 8Q20 0 4 24Z', b, 5); g.restore(); }
    P(g, 'M-72 0C-110 -70 -74 -130 -44 -140L44 -140C74 -130 110 -70 72 0Q0 18 -72 0Z', G, 5); [0, 1, 2, 3].forEach(i => rrect(g, -34 + i * 3, -30 - i * 20, 68 - i * 6, 15, 7, '#ffe9a8')); horns(g, -204, '#fff0c0', 2); P(g, 'M-66 -120C-78 -190 -46 -222 0 -222C46 -222 78 -190 66 -120C50 -88 -50 -88 -66 -120Z', G, 5); [-24, 0, 24].forEach(x => P(g, `M${x - 9} -214L${x} -244L${x + 9} -214Z`, '#ffd23f', 3)); feyes(g, 32, -168, 23, '#ffe600', bl); maw(g, -120, 50, 44, open, 8, 1); hat = -222;
  } else if (kind === 'spider') {
    P(g, 'M-40 -120C-40 -230 150 -230 140 -110C134 -20 -30 -20 -40 -120Z', G, 5); P(g, 'M50 -196L78 -196L68 -166L84 -130L62 -140L40 -130L58 -166Z', '#ffe14a', 0); P(g, 'M-92 -70C-92 -140 40 -140 40 -70C40 -4 -92 -4 -92 -70Z', G, 5); g.save(); g.translate(-26, 0); feyes(g, 26, -84, 20, '#ffe600', bl); [[-14, -118, 7], [14, -118, 7], [-38, -112, 5], [38, -112, 5]].forEach(([x, y, r]) => { circ(g, x, y, r + 3, INK); circ(g, x, y, r, '#ff4a3a'); }); maw(g, -44, 40, 38, open, 7, 1); g.restore(); hat = -124; hx = -26;
  } else {
    [[-64, -196, 46], [0, -232, 58], [62, -200, 48]].forEach(([x, y, r]) => { circ(g, x, y, r + 5, INK); }); [[-64, -196, 46], [0, -232, 58], [62, -200, 48]].forEach(([x, y, r], i) => circ(g, x, y, r, i % 2 ? a : o.leaf)); P(g, 'M-92 4Q-58 -20 -62 -90Q-64 -150 -78 -196L-30 -172L-8 -206L14 -174L74 -200Q56 -140 60 -88Q62 -20 94 4L52 -8L30 12L4 -8L-24 12L-48 -8Z', G, 5); g.strokeStyle = b; g.lineWidth = 5; [[-46, -30, -40, -8], [44, -40, 48, -12], [-34, -160, -40, -142], [38, -164, 40, -146]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }); feyes(g, 30, -112, 25, '#ffe600', bl); maw(g, -58, 42, 52, open, 7, 1); hat = -270;
  }
  g.translate(hx, hat);
  if (o.theme === 'noel') { P(g, 'M-46 8Q-30 -56 30 -62Q66 -56 72 -14Q50 -34 38 -28L46 8Z', '#e8182f', 4); rrect(g, -56, 0, 112, 22, 11, INK); rrect(g, -52, 3, 104, 16, 8, '#fff'); circ(g, 72, -10, 15, INK); circ(g, 72, -10, 11, '#fff'); }
  else if (o.theme === 'halloween') { P(g, 'M-34 6L10 -84L30 -76L36 6Z', '#5b2ee0', 4); poly(g, '#ff8a1f', [-30, -4], [35, -4], [36, 8], [-34, 8]); P(g, 'M-76 10Q0 -8 76 10Q0 26 -76 10Z', '#3f1cb0', 4); }
  else { P(g, 'M-50 14L-58 -46L-28 -16L0 -62L28 -16L58 -46L50 14Z', '#ffc21f', 4); circ(g, 0, -4, 8, '#ff2f5f'); circ(g, -30, 0, 6, '#25cdf0'); circ(g, 30, 0, 6, '#25cdf0'); }
  g.restore();
}
// một chi của trùm, từ thân (ax,ay) tới đầu chi (tx,ty)
function drawLimb(g, kind, ax, ay, tx, ty, R, o) {
  const t = o.t, i = o.i, wv = Math.sin(t * 2.4 + i * 1.3) * R * .12, [a, b] = o.hurt ? ['#ffffff', '#ffb0c4'] : o.c, n = 26, pts = [];
  const leg = kind === 'spider', c1 = leg ? [ax - R * .5, Math.min(ay, ty) - R * .75] : [ax - R * .75, ay + (ty - ay) * .1 + wv], c2 = leg ? [tx + R * .25, Math.min(ay, ty) - R * .45] : [tx + R * .8, ty - wv * 1.6 + (i % 2 ? 1 : -1) * R * .28];
  for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u, f = j => v ** 3 * [ax, ay][j] + 3 * v * v * u * c1[j] + 3 * v * u * u * c2[j] + u ** 3 * [tx, ty][j]; pts.push([f(0), f(1)]); }
  const w = u => R * (kind === 'hydra' ? .13 - u * .02 : leg ? .085 - u * .035 : kind === 'tree' ? .13 - u * .085 : .19 - u * .135);
  g.lineCap = g.lineJoin = 'round';
  for (const [c, ex] of [[INK, R * .035], [b, 0], [a, -R * .035]]) { g.strokeStyle = c; for (let k = 1; k <= n; k++) { const lw = 2 * (w(k / n) + ex); if (lw < 1) continue; g.lineWidth = lw; g.beginPath(); g.moveTo(...pts[k - 1]); g.lineTo(...pts[k]); g.stroke(); } }
  if (kind === 'kraken') for (let k = 5; k < n; k += 2) { const r = w(k / n) * .42; circ(g, pts[k][0], pts[k][1] + w(k / n) * .55, r, '#fff0d8'); circ(g, pts[k][0], pts[k][1] + w(k / n) * .55, r * .45, b); }
  if (leg) for (let k = 5; k < n; k += 5) circ(g, ...pts[k], w(k / n) * .8, '#ffe14a');
  if (kind === 'tree') for (let k = 7; k < n; k += 4) { circ(g, pts[k][0], pts[k][1] + R * .08, R * .06, INK); circ(g, pts[k][0], pts[k][1] + R * .08, R * .045, [o.leaf, '#ff4a5c', '#ffd23f'][(k + i) % 3]); }
  g.save(); g.translate(tx, ty); g.scale(R / 100, R / 100);
  if (kind === 'hydra') { const op = .5 + .5 * Math.sin(t * 5 + i); P(g, 'M26 -20L52 -44L34 -10Z', '#fff0c0', 3); P(g, `M20 8L-34 ${Math.round(10 + op * 14)}L-44 ${Math.round(18 + op * 14)}Q-10 34 26 20Z`, b, 4); P(g, 'M30 -20C10 -36 -20 -26 -48 -10L-54 4Q-20 10 28 14Z', a, 4); [-46, -34, -22, -10].forEach(x => poly(g, '#fff', [x, 3], [x + 10, 5], [x + 4, 18])); P(g, 'M-14 -16L10 -26L6 -12Z', '#ffe600', 2.5); oval(g, 0, -17, 2, 5, '#1a0730'); }
  else if (kind === 'kraken') P(g, 'M14 -8L-20 -14L-8 -2L-26 6L-4 6L-2 16L14 8Z', b, 3); else P(g, 'M12 -7L-24 -18L-8 -3L-32 4L-6 6L-14 22L12 9Z', leg ? '#fff0c0' : b, 3);
  g.restore();
}
function drawStump(g, ax, ay, R, c, i) { const x = ax - R * .2, y = ay; circ(g, x, y, R * .17, INK); circ(g, x, y, R * .13, c[1]); circ(g, x - R * .03, y, R * .075, '#ffd9e2'); star(g, x - R * .14, y - R * .05 + Math.sin(clock * 5 + i) * 3, R * .06, '#ffd23f', clock * 2); }

function eyes(g, dx, y, r, mad, blink, look = -.3) { // mắt hiền, dành cho anh hùng
  for (const s of [-1, 1]) { const x = s * dx; if (blink) { g.strokeStyle = INK; g.lineWidth = r * .35; g.beginPath(); g.arc(x, y, r * .7, .2, Math.PI - .2); g.stroke(); continue; } circ(g, x, y, r, '#fff'); circ(g, x + look * r, y + r * .1, r * .56, INK); circ(g, x + look * r - r * .16, y - r * .16, r * .2, '#fff'); }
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
  if (o.theme === 'noel') { P(g, 'M-38 -90Q-30 -140 10 -142Q44 -138 52 -112Q34 -122 26 -116L38 -90Z', '#e8182f', 0); rrect(g, -46, -98, 92, 16, 8, '#fff'); circ(g, 52, -110, 10, '#fff'); }
  else if (o.theme === 'tet') { P(g, 'M-62 -86Q0 -108 62 -86L4 -132Z', '#f0cf86', 0); g.strokeStyle = '#c99a45'; g.lineWidth = 2.5; [-34, 0, 34].forEach(k => { g.beginPath(); g.moveTo(4, -130); g.lineTo(k, -95); g.stroke(); }); }
  else if (o.theme === 'ocean') { rrect(g, -40, -84, 80, 40, 16, '#ff8a1f'); rrect(g, -33, -78, 66, 28, 11, '#c9f7ff'); eyes(g, 14, -64, 9, false, false, .3); g.strokeStyle = '#ff8a1f'; g.lineWidth = 7; g.beginPath(); g.moveTo(-40, -56); g.lineTo(-50, -62); g.lineTo(-50, -122); g.stroke(); }
  else { poly(g, '#7c4dff', [-34, -90], [36, -90], [-6, -146]); oval(g, 1, -90, 48, 9, '#5b2ee0'); star(g, -2, -110, 9, '#ffd23f'); }
  g.save(); g.translate(40, -48); g.rotate(-.5 + cast * .9); g.strokeStyle = '#ffc21f'; g.lineWidth = 10; g.beginPath(); g.moveTo(-6, 4); g.lineTo(10, 2); g.stroke(); g.strokeStyle = '#8a4b2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 8); g.lineTo(24, -28); g.stroke(); star(g, 26, -36, 15 + cast * 8, '#fff'); star(g, 26, -36, 11 + cast * 6, '#ff4f8b'); g.restore();
  g.restore();
}
