'use strict';
/* Nhân vật của người chơi. Gốc (0,0) ở chân, quay mặt sang phải, cao khoảng 140 đơn vị.
   muz: điểm bắn ra ; shot: kiểu đạn ; dur: thời gian đạn bay (giây) */
const HEROES = {
  wizard: { name: 'Phù thủy', desc: 'Phóng sao phép', muz: [70, -120], shot: 'star', dur: .13 },
  tank: { name: 'Xe tăng', desc: 'Nã đại bác', muz: [98, -65], shot: 'shell', dur: .13 },
  archer: { name: 'Cung thủ', desc: 'Bắn tên lửa', muz: [92, -62], shot: 'arrow', dur: .12 },
  striker: { name: 'Cầu thủ', desc: 'Sút bóng sấm sét', muz: [62, -16], shot: 'ball', dur: .17 },
  fighter: { name: 'Siêu võ sĩ', desc: 'Tung chưởng năng lượng', muz: [82, -62], shot: 'beam', dur: .22 },
  dragon: { name: 'Rồng con', desc: 'Khạc lửa', muz: [74, -84], shot: 'fire', dur: .26 },
};
const ROBE = { classic: ['#8f5bff', '#4a22c4', '#ffd23f'], halloween: ['#ff9a2e', '#5b21a8', '#b8ff4a'], noel: ['#ff4a58', '#a80f2e', '#ffffff'], tet: ['#ff5a3c', '#b00f1f', '#ffd23f'], ocean: ['#1fd0d0', '#0a5f96', '#ffe27a'] };
const SKIN = '#ffdfc2';
/* Khối có viền, bóng đổ phía sau lưng và viền sáng phía trước, giống tranh hoạt hình */
const SC = {};
function SH(g, d, fill, st = 3.5, k = 1) {
  P(g, d, fill, st); const p = PC[d], key = d + k, c = SC[key] || (SC[key] = [[7 * k, -5 * k], [-3.5 * k, 3 * k]].map(([x, y]) => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(p, new DOMMatrix([1, 0, 0, 1, x, y])); return q; }));
  g.save(); g.clip(p); g.fillStyle = '#2b1a5a38'; g.fill(c[0], 'evenodd'); g.fillStyle = '#ffffff50'; g.fill(c[1], 'evenodd'); g.restore();
}
// tay/chân: viền, màu, vệt sáng
const limb = (g, c, w, ...p) => { const go = (col, lw, dy = 0) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy)); g.stroke(); }; go(INK, w + 6.5); go(c, w); if (w > 8) go('#ffffff48', w * .22, -w * .22); };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.35, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// một mắt: tròng to, mi đậm, hai đốm sáng
function eye1(g, x, y, r, iris, bl) {
  if (bl) { g.strokeStyle = INK; g.lineWidth = r * .42; g.beginPath(); g.arc(x, y - r * .2, r * .85, .25, Math.PI - .25); g.stroke(); return; }
  oval(g, x, y, r * .86, r * 1.2, '#fff'); oval(g, x + r * .14, y + r * .12, r * .66, r * 1.02, iris); oval(g, x + r * .18, y + r * .16, r * .36, r * .62, INK); oval(g, x + r * .2, y + r * .72, r * .4, r * .26, '#ffffff70'); circ(g, x - r * .1, y - r * .36, r * .3, '#fff'); circ(g, x + r * .44, y + r * .42, r * .14, '#fff');
  g.strokeStyle = INK; g.lineWidth = r * .44; g.beginPath(); g.moveTo(x - r * .95, y - r * .45); g.quadraticCurveTo(x - r * .1, y - r * 1.65, x + r * .95, y - r * .6); g.stroke();
}
const brow = (g, x, y, w, tilt, c = INK) => { g.strokeStyle = c; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x - w, y - tilt); g.lineTo(x + w, y + tilt); g.stroke(); };
// đầu người góc 3/4 nhìn sang phải, tâm (0,0). m: 0 cười mỉm, 1 hét
function face(g, bl, iris, m, skin = SKIN) {
  SH(g, 'M-29 -6C-30 -36 31 -36 32 -6C33 12 20 27 6 27C-12 27 -28 14 -29 -6Z', skin); oval(g, -9, 13, 5.5, 3.4, '#ff8f8f8c'); oval(g, 27, 13, 4, 3.2, '#ff8f8f8c');
  eye1(g, -1, 2, 8, iris, bl); eye1(g, 21, 2, 7.4, iris, bl); g.strokeStyle = '#d99a78'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(13, 9); g.lineTo(15.5, 11); g.stroke();
  if (m > .25) { oval(g, 12, 18, 6, 5 + m * 1.5, INK); oval(g, 12, 18.5, 4, 3.4 + m * 1.2, '#b5163f'); oval(g, 12, 21, 3, 1.8, '#ff7f9a'); } else { g.fillStyle = '#7a1140'; g.beginPath(); g.moveTo(5, 15.5); g.quadraticCurveTo(12, 25, 19, 15); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
}
const at = (g, x, y, k, fn, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); fn(); g.restore(); };
const fist = (g, x, y, r = 7.5, c = SKIN) => { circ(g, x, y, r + 3.2, INK); circ(g, x, y, r, c); circ(g, x + r * .25, y - r * .3, r * .4, '#ffffff66'); };

const HDRAW = {
  wizard(g, t, k, bl, o) {
    const [a, b, tr] = ROBE[o.theme] || ROBE.classic, w = Math.sin(t * 3) * .05;
    at(g, -12, -74, 1, () => { SH(g, 'M8 -6C-24 10 -44 44 -58 72C-44 66 -40 76 -28 70C-18 78 -8 72 6 74Z', b); }, w); // áo choàng
    P(g, 'M-26 -104C-40 -84 -34 -66 -42 -52C-30 -52 -26 -56 -22 -60L-14 -58L-8 -96Z', '#e9ddff'); // tóc sau
    limb(g, '#3b2a6b', 11, [-12, -14], [-13, -5]); limb(g, '#3b2a6b', 11, [16, -14], [18, -5]); P(g, 'M-24 -9L-6 -9L1 0L-24 0Z', '#5a3a22', 3); P(g, 'M7 -9L24 -9L33 0L7 0Z', '#5a3a22', 3);
    SH(g, 'M-20 -72C-24 -46 -32 -26 -36 -10Q-18 -4 0 -9Q18 -4 36 -10C32 -28 28 -48 22 -72Z', vgrad(g, -72, -8, a, b)); g.save(); g.clip(PC['M-20 -72C-24 -46 -32 -26 -36 -10Q-18 -4 0 -9Q18 -4 36 -10C32 -28 28 -48 22 -72Z']); g.strokeStyle = tr; g.lineWidth = 7; g.beginPath(); g.moveTo(-40, -13); g.quadraticCurveTo(-18, -7, 0, -12); g.quadraticCurveTo(18, -7, 40, -13); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(5, -74); g.quadraticCurveTo(10, -40, 6, -6); g.stroke(); g.restore();
    P(g, 'M-26 -46Q2 -38 28 -46L29 -37Q2 -29 -28 -37Z', '#5a3a22', 2.5); P(g, 'M-2 -47L12 -47L12 -32L-2 -32Z', tr, 2.5); circ(g, 5, -39.5, 3.4, '#ff4f8b'); star(g, -18, -22, 6, tr); star(g, 22, -24, 5, tr);
    P(g, 'M-24 -76Q2 -56 28 -76L20 -62Q2 -50 -18 -62Z', tr, 3);
    at(g, 2, -94, 1, () => { face(g, bl, '#8f4dff', k); P(g, 'M-31 -2C-36 -30 -14 -38 6 -36C24 -38 36 -26 33 -4C28 -14 26 -20 18 -24C18 -16 14 -12 8 -10C10 -16 8 -20 4 -23C0 -12 -12 -10 -20 -8C-20 4 -22 12 -28 18C-32 12 -30 4 -31 -2Z', '#f4ecff', 3); brow(g, -1, -11.5, 6.5, 1.8, '#a58fd6'); brow(g, 21, -11.5, 6, -1.8, '#a58fd6'); });
    at(g, 2, -116, 1, () => { // mũ
      SH(g, 'M-28 2C-24 -22 -18 -42 -46 -58C-14 -70 22 -42 34 0C14 -8 -10 -8 -28 2Z', vgrad(g, -64, 2, a, b)); g.save(); g.clip(PC['M-28 2C-24 -22 -18 -42 -46 -58C-14 -70 22 -42 34 0C14 -8 -10 -8 -28 2Z']); g.strokeStyle = INK; g.lineWidth = 17; g.beginPath(); g.moveTo(-34, -2); g.quadraticCurveTo(2, -17, 40, -4); g.stroke(); g.strokeStyle = tr; g.lineWidth = 11; g.stroke(); g.restore();
      star(g, 0, -34, 9, tr, Math.sin(t * 2) * .2); star(g, 16, -24, 4.5, '#fff'); star(g, -16, -48, 4, '#fff'); SH(g, 'M-52 6C-34 -14 38 -18 60 4C42 12 24 5 4 6C-16 7 -36 14 -52 6Z', b); fist(g, -47, -58, 5, tr);
    }, w * .8);
    const sx = 56 + k * 10, tip = -120; g.save(); g.translate(sx, 0); g.rotate(.05 + k * .1); limb(g, '#a8683a', 6, [0, -1], [0, -98]); g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.arc(0, tip, 17, .5, Math.PI - .5); g.stroke(); g.strokeStyle = tr; g.lineWidth = 5; g.stroke(); glow(g, 0, tip, 24 + k * 22 + Math.sin(t * 5) * 2, '#7fe9ff'); SH(g, `M0 ${tip - 18}L11 ${tip - 2}L0 ${tip + 15}L-11 ${tip - 2}Z`, '#5fe6ff', 3, .6); poly(g, '#ffffffc0', [0, tip - 15], [-8, tip - 2], [0, tip]); for (let i = 0; i < 3; i++) { const q = t * 2.4 + i * 2.1; star(g, Math.cos(q) * 25, tip + Math.sin(q) * 21, 4, '#fff', q); } g.restore();
    const hx = sx + 4; limb(g, a, 14, [20, -60], [36, -50], [hx - 9, -55]); limb(g, tr, 15, [hx - 10, -55], [hx - 7, -56]); fist(g, hx + 1, -57);
  },
  tank(g, t, k, bl) {
    const j = Math.sin(t * 20) * .7; g.translate(-k * 7, 0);
    SH(g, 'M-60 -3Q-78 -20 -58 -38L58 -38Q78 -20 60 -3Z', '#4d476e'); g.strokeStyle = '#8f88bb'; g.lineWidth = 5; g.setLineDash([8, 7]); g.lineDashOffset = -t * 18; g.beginPath(); g.moveTo(-55, -35); g.lineTo(55, -35); g.moveTo(55, -6); g.lineTo(-55, -6); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 4; i++) { const x = -42 + i * 28; circ(g, x, -20, 14.5, INK); circ(g, x, -20, 11, '#d5d0ee'); circ(g, x, -20, 6, '#8f88bb'); for (let q = 0; q < 4; q++) circ(g, x + Math.cos(t * 3 + q * 1.57) * 8.2, -20 + Math.sin(t * 3 + q * 1.57) * 8.2, 1.5, INK); circ(g, x, -20, 2.5, INK); }
    g.translate(0, j); const c = k * 15; at(g, -c, 0, 1, () => { SH(g, 'M24 -76L78 -73L78 -57L24 -54Z', '#4fae58', 3.5, .7); SH(g, 'M74 -80Q94 -80 94 -65Q94 -50 74 -50Z', '#2f7d3f', 3.5, .7); oval(g, 90, -65, 3.5, 8, INK); });
    at(g, -8, -112, .62, () => { limb(g, '#6b7a3a', 26, [0, 30], [0, 44]); face(g, bl, '#8a5a2a', k); SH(g, 'M-34 -4C-38 -46 36 -46 36 -8L42 -4Q4 -16 -34 -4Z', '#7f9146'); P(g, 'M-24 -32Q4 -42 30 -32L30 -18Q4 -28 -24 -18Z', '#3b2a4a', 2.5); P(g, 'M-20 -30Q-6 -35 2 -34L2 -23Q-8 -23 -20 -20Z', '#8fe9ff', 2); P(g, 'M7 -34Q18 -34 27 -30L27 -20Q18 -23 7 -23Z', '#8fe9ff', 2); limb(g, '#3b2a4a', 4, [-28, -2], [-22, 16], [-6, 25]); });
    SH(g, 'M-64 -36L-54 -58Q0 -64 52 -58L68 -36Q0 -30 -64 -36Z', vgrad(g, -62, -32, '#8fe672', '#3c9e4c')); SH(g, 'M-42 -56C-44 -92 -24 -96 -4 -96C24 -96 40 -84 38 -56Q-2 -50 -42 -56Z', vgrad(g, -96, -52, '#b4f58a', '#4fb35a'));
    oval(g, -30, -46, 9, 4.5, '#2f8a42'); oval(g, 46, -46, 8, 4, '#2f8a42'); [-50, 58].forEach(x => circ(g, x, -42, 2, INK)); eye1(g, 0, -74, 9.5, '#ff7a1f', bl); eye1(g, 24, -74, 8.5, '#ff7a1f', bl); brow(g, -1, -90, 8, 2.5); brow(g, 25, -90, 7, -2.5); star(g, -26, -76, 11, INK); star(g, -26, -76, 7.5, '#ffd23f');
    if (k > .1) { g.fillStyle = '#7a1140'; g.beginPath(); g.ellipse(13, -60, 6, 4, 0, 0, TAU); g.fill(); } else { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(12, -66, 7, .4, 2.7); g.stroke(); }
    limb(g, '#d5d0ee', 2.5, [-38, -84], [-46, -134]); const f = Math.sin(t * 6) * 4; P(g, `M-46 -134L-76 ${Math.round(-126 + f)}L-44 -114Z`, '#ff3d4f', 3); if (k > .25) glow(g, 102, -65, 38 * k, '#ffb02e');
  },
  archer(g, t, k, bl) {
    const w = Math.sin(t * 3) * .05, sx = 48 - 21 * (1 - k); at(g, -8, -74, 1, () => SH(g, 'M6 -6C-18 6 -36 32 -48 62C-34 56 -28 64 -16 58L6 40Z', '#1b7a48'), w);
    limb(g, '#7a4a28', 11, [-9, -30], [-17, -8]); limb(g, '#7a4a28', 11, [12, -30], [22, -8]); SH(g, 'M-28 -14L-9 -14L0 0L-28 0Z', '#4d2c18', 3, .6); SH(g, 'M11 -14L30 -14L40 0L11 0Z', '#4d2c18', 3, .6);
    at(g, -26, -72, 1, () => { [-6, 0, 6].forEach((x, i) => { limb(g, '#e9b56a', 2.5, [x, 0], [x, -24]); P(g, `M${x - 4} -34L${x} -22L${x + 4} -34L${x} -30Z`, ['#ff4a5c', '#ffd23f', '#ff4a5c'][i], 2); }); SH(g, 'M-11 -18L11 -18L8 28L-8 28Z', '#b06a35', 3, .7); }, -.4);
    limb(g, '#46c274', 11, [16, -66], [48, -61]); limb(g, '#8a4b2a', 11, [52, -61], [60, -61.5]); // tay xa giữ cung
    SH(g, 'M-20 -76L20 -76L27 -26L14 -31L4 -23L-8 -31L-26 -25Z', vgrad(g, -76, -26, '#5fe08c', '#1f9450')); P(g, 'M-23 -49L24 -49L25 -40L-24 -40Z', '#7a4a28', 2.5); P(g, 'M-4 -51L9 -51L9 -38L-4 -38Z', '#ffd23f', 2.5); P(g, 'M-20 -77Q2 -58 22 -77L14 -64Q2 -56 -13 -64Z', '#1b7a48', 3);
    at(g, 2, -95, 1, () => {
      P(g, 'M-26 -16C-42 -6 -36 14 -42 26C-32 26 -26 22 -22 16Z', '#f2a52e'); SH(g, 'M-20 -2C-34 -10 -44 -16 -54 -14C-48 0 -36 10 -20 12Z', SKIN, 3, .6); face(g, bl, '#1fb866', k * .8);
      SH(g, 'M-31 4C-36 -30 -16 -36 4 -36C24 -36 36 -26 33 -6C30 -14 26 -18 20 -20C20 -14 16 -10 11 -9C12 -14 10 -18 7 -20C2 -10 -10 -8 -19 -7C-19 2 -21 10 -27 14Z', '#ffc545', 3, .7); brow(g, -1, -11, 7, 2.6, '#a8650c'); brow(g, 21, -11, 6, -2.6, '#a8650c');
      SH(g, 'M-40 -16C-32 -50 14 -56 34 -32L54 -18C24 -28 -8 -26 -40 -16Z', vgrad(g, -52, -16, '#3cc474', '#15804a')); P(g, 'M-24 -34C-40 -46 -52 -62 -68 -58C-62 -40 -46 -28 -28 -24Z', '#ff4a5c', 3); g.strokeStyle = '#ffffff90'; g.lineWidth = 2; g.beginPath(); g.moveTo(-28, -30); g.quadraticCurveTo(-46, -42, -60, -52); g.stroke();
    });
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(48, -114); g.lineTo(sx, -62); g.lineTo(48, -10); g.stroke();
    g.save(); g.translate(12, 0); const bow = () => { g.beginPath(); g.moveTo(32, -118); g.quadraticCurveTo(40, -118, 42, -108); g.bezierCurveTo(46, -92, 60, -82, 58, -62); g.bezierCurveTo(60, -42, 46, -32, 42, -16); g.quadraticCurveTo(40, -6, 32, -6); g.stroke(); }; g.strokeStyle = INK; g.lineWidth = 13; bow(); g.strokeStyle = '#c8702c'; g.lineWidth = 6.5; bow(); g.strokeStyle = '#ffffff50'; g.lineWidth = 2; bow(); limb(g, '#ffd23f', 6, [57.5, -70], [57.5, -54]); g.restore();
    if (k < .6) arrowAt(g, sx + 44, -62, 0, 1.05); fist(g, 69, -62, 6.5); limb(g, '#46c274', 11, [-14, -67], [-26, -50]); limb(g, '#46c274', 11, [-26, -50], [sx - 13, -59]); limb(g, '#8a4b2a', 10, [sx - 13, -59], [sx - 7, -61]); fist(g, sx, -62, 6.5);
  },
  striker(g, t, k, bl) {
    const q = k * 1.35, run = Math.sin(t * 5) * .06; const boot = () => SH(g, 'M-8 -8L7 -9Q12 0 24 2Q28 10 22 11L-8 11Z', '#ff3d4f', 3, .6);
    limb(g, SKIN, 11, [-18, -70], [-37, -60 + k * 6]); limb(g, SKIN, 11, [-37, -60 + k * 6], [-47, -44 - k * 24]); fist(g, -48, -42 - k * 26, 6.5);
    at(g, -11, -34, 1, () => { limb(g, SKIN, 12, [0, 0], [-6, 12]); limb(g, '#fff', 12, [-7, 14], [-8, 24]); at(g, -9, 23, 1, boot); }, run);
    at(g, 13, -36, 1, () => { limb(g, SKIN, 12, [0, 0], [4, 14]); limb(g, '#fff', 12, [4, 15], [5, 26]); g.strokeStyle = '#ff3d4f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-1, 16); g.lineTo(10, 15); g.stroke(); at(g, 5, 25, 1, boot); }, -.12 - q);
    SH(g, 'M-23 -48L24 -48L29 -27L6 -26L1 -34L-4 -26L-28 -28Z', '#ffffff', 3.5, .7); g.strokeStyle = '#ff3d4f'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, -46); g.lineTo(27, -29); g.stroke();
    SH(g, 'M-19 -78Q1 -72 21 -78L37 -62L26 -52L24 -56L25 -43Q0 -38 -23 -43L-22 -56L-26 -52L-36 -62Z', vgrad(g, -80, -42, '#ff5a50', '#d8142f')); star(g, 2, -59, 12, INK); star(g, 2, -59, 9, '#ffd23f'); P(g, 'M-10 -78Q2 -68 14 -78L10 -72Q2 -66 -6 -72Z', '#fff', 2);
    limb(g, SKIN, 11, [28, -58], [40, -48]); limb(g, SKIN, 11, [40, -48], [47, -58 + k * 14]); fist(g, 48, -60 + k * 14, 6.5);
    at(g, 2, -97, 1, () => {
      P(g, 'M-28 -20C-40 -8 -36 8 -32 16L-20 14L-18 -14Z', '#2a1712', 3); SH(g, 'M-22 -4C-34 -8 -36 10 -22 12Z', SKIN, 3, .5); face(g, bl, '#8a4b2a', k);
      SH(g, 'M-32 0C-42 -20 -34 -38 -22 -40C-22 -52 -6 -54 0 -46C8 -58 24 -52 24 -44C38 -46 42 -26 33 -10C30 -16 26 -20 20 -22L14 -13L6 -22L-3 -12L-10 -21L-20 -8Z', vgrad(g, -54, 0, '#6a4030', '#33190f'), 3.5, .8); P(g, 'M-33 -20Q2 -36 35 -22L34 -13Q2 -26 -32 -10Z', '#ffd23f', 2.5); P(g, `M-31 -16L-48 ${Math.round(-18 + run * 80)}L-44 -8L-52 ${Math.round(2 + run * 60)}L-31 -8Z`, '#ffd23f', 2.5); brow(g, -1, -11, 7, 2.6, '#33190f'); brow(g, 21, -11, 6, -2.6, '#33190f');
    });
    if (k < .5) ballAt(g, 62, -14 - Math.abs(Math.sin(t * 5)) * 4, 13, t * 2); else glow(g, 60, -18, 34 * k, '#ffe14a');
  },
  fighter(g, t, k, bl) { // võ sĩ tóc vàng nguyên bản, tung chưởng hai tay
    g.save(); g.globalAlpha *= .5; for (let i = 0; i < 9; i++) { const x = -52 + i * 13, h = 74 + Math.sin(t * 9 + i * 1.9) * 20 + (4 - Math.abs(i - 4)) * 20; g.fillStyle = i % 2 ? '#ffe95a' : '#8fe9ff'; g.beginPath(); g.moveTo(x - 14, 0); g.quadraticCurveTo(x - 4, -h * .5, x + Math.sin(t * 7 + i) * 6, -h); g.quadraticCurveTo(x + 4, -h * .5, x + 14, 0); g.fill(); } g.restore();
    const x = 44 + k * 14; const hand = (y, up) => { limb(g, '#ff3d4f', 13, [x - 13, y], [x - 6, y]); at(g, x, y, 1, () => { SH(g, up ? 'M-3 -7Q4 -16 11 -13L14 -3Q14 6 6 8L-3 7Z' : 'M-3 7Q4 16 11 13L14 3Q14 -6 6 -8L-3 -7Z', SKIN, 3, .5); g.strokeStyle = '#d99a78'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(6, -3); g.lineTo(13, -4); g.moveTo(6, 2); g.lineTo(13, 2); g.stroke(); }); };
    limb(g, SKIN, 12, [16, -70], [x - 14, -74]); hand(-74, true); // tay xa
    limb(g, '#3a63e8', 17, [-10, -34], [-30, -20]); limb(g, '#3a63e8', 16, [-30, -20], [-32, -10]); limb(g, '#3a63e8', 17, [11, -34], [30, -24]); limb(g, '#3a63e8', 16, [30, -24], [31, -10]); SH(g, 'M-44 -11L-22 -11L-14 0L-45 0Z', '#ff8a1f', 3, .5); SH(g, 'M20 -11L42 -11L52 0L20 0Z', '#ff8a1f', 3, .5);
    at(g, -20, -40, 1, () => { SH(g, 'M4 -5L-34 6L-26 13L-36 24L4 6Z', '#ff3d4f', 3, .5); }, Math.sin(t * 6) * .12);
    SH(g, 'M-23 -78Q2 -72 25 -78L30 -58L23 -30Q0 -24 -22 -30L-29 -58Z', vgrad(g, -80, -30, '#5a8cff', '#2347cf')); P(g, 'M-9 -77L4 -52L16 -77Q4 -73 -9 -77Z', SKIN, 2.5); g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.moveTo(-12, -77); g.lineTo(4, -48); g.lineTo(19, -77); g.stroke(); P(g, 'M-25 -45Q0 -39 26 -45L25 -34Q0 -28 -24 -34Z', '#ff3d4f', 3);
    at(g, 2, -96, 1, () => {
      SH(g, 'M-20 8L-44 14L-32 -2L-60 -8L-36 -20L-58 -40L-28 -36L-32 -66L-8 -44L8 -76L18 -44L44 -58L36 -32L56 -28L36 -10Z', vgrad(g, -72, 10, '#fff58a', '#ffae00')); SH(g, 'M-22 -2C-33 -6 -35 11 -22 13Z', SKIN, 3, .5); face(g, bl, '#16bdb0', k);
      P(g, 'M-31 -14Q2 -30 34 -16L34 -7Q2 -20 -30 -4Z', '#ff3d4f', 2.5); SH(g, 'M-33 -8C-36 -34 -10 -42 8 -40C26 -40 38 -28 35 -14L26 -22L24 -8L13 -24L6 -6L-3 -24L-12 -5L-18 -18L-26 8Z', vgrad(g, -42, 4, '#fff27a', '#ffc21f'), 3, .6); brow(g, -1, -9.5, 7.5, 3.2, '#b87400'); brow(g, 21, -9.5, 6.5, -3.2, '#b87400');
    });
    limb(g, SKIN, 12, [-15, -68], [4, -52]); limb(g, SKIN, 12, [4, -52], [x - 14, -51]); hand(-51, false); glow(g, x + 24, -62, 24 + k * 26 + Math.sin(t * 20) * 2, '#3fc8ff');
  },
  dragon(g, t, k, bl) {
    const f = Math.sin(t * 7) * .22, w = Math.sin(t * 3) * .1, wing = 'M4 6C-10 -30 -38 -56 -72 -58C-64 -48 -68 -38 -76 -32C-64 -28 -60 -20 -62 -10C-50 -14 -42 -8 -40 4C-30 -4 -16 2 -8 12Z';
    at(g, 2, -74, .8, () => P(g, wing, '#d9620e'), .35 - f); at(g, -16, -20, 1, () => { SH(g, 'M10 -14C-14 -8 -34 -8 -50 -26C-56 -34 -54 -44 -50 -50C-40 -36 -24 -30 10 -36Z', '#e8303a'); P(g, 'M-50 -46L-68 -48L-54 -72L-38 -52Z', '#ffd23f', 3); }, w);
    limb(g, '#e8303a', 17, [-13, -22], [-15, -9]); limb(g, '#e8303a', 17, [17, -22], [19, -9]); [[-26, 0], [8, 0]].forEach(([x]) => { SH(g, `M${x} -9Q${x + 12} -14 ${x + 24} -8Q${x + 32} -2 ${x + 28} 1L${x} 1Z`, '#e8303a', 3, .5); [14, 21, 28].forEach(d => P(g, `M${x + d - 4} 2L${x + d} -5L${x + d + 3} 2Z`, '#fff0c0', 1.6)); });
    SH(g, 'M-30 -36C-36 -64 -20 -88 6 -88C32 -88 38 -56 33 -32C28 -8 -24 -8 -30 -36Z', vgrad(g, -88, -8, '#ff7a55', '#d3223a')); P(g, 'M6 -74C24 -72 32 -50 28 -30C24 -14 0 -14 -2 -32C-4 -52 0 -72 6 -74Z', '#ffe7a8', 0); g.strokeStyle = '#eba650'; g.lineWidth = 2.6; [[-60, 2, 27], [-48, 0, 29], [-36, -1, 28], [-25, 3, 24]].forEach(([y, a, b]) => { g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + 4, b, y); g.stroke(); });
    at(g, -14, -76, 1, () => { SH(g, wing, '#ff9a2e'); g.strokeStyle = '#c9560a'; g.lineWidth = 3; [[-70, -56], [-72, -32], [-60, -12]].forEach(([x, y]) => { g.beginPath(); g.moveTo(-2, 2); g.quadraticCurveTo(x * .5, y * .8 - 6, x, y); g.stroke(); }); }, f - .08);
    at(g, 6, -98, 1, () => {
      const op = k * .42; if (k > .04) { g.save(); g.translate(2, 8); P(g, `M0 -4L52 -5L${Math.round(Math.cos(op) * 48)} ${Math.round(Math.sin(op) * 48)}L0 6Z`, '#5a0626', 3); g.restore(); } // khoang miệng
      at(g, 2, 8, 1, () => { SH(g, 'M-14 -8L46 -4Q53 5 42 11Q16 19 -12 11Z', '#e8485a', 3.5, .6); if (k > .04) { P(g, 'M8 -5L38 -3Q30 4 10 4Z', '#ff8fa0', 0); [30, 39].forEach(x => poly(g, '#fff', [x, -3], [x + 6, -3], [x + 3, -11])); } }, op); // hàm dưới duy nhất
      P(g, 'M12 -30C8 -46 -2 -56 -14 -60C-12 -46 -8 -36 -2 -28Z', '#e0a800'); [[-32, 6], [-36, -8]].forEach(([x, y]) => P(g, `M${x + 8} ${y - 8}L${x - 12} ${y - 2}L${x + 6} ${y + 9}Z`, '#ff9a2e', 2.5));
      [32, 48].forEach(x => P(g, `M${x} 3L${x + 4} 15L${x + 9} 3Z`, '#fff', 2));
      SH(g, 'M-34 -4C-36 -34 -4 -44 16 -34C26 -29 30 -21 42 -20C60 -18 68 -6 62 5Q38 8 13 6C8 14 -4 21 -14 19C-28 17 -33 9 -34 -4Z', vgrad(g, -40, 20, '#ff8a62', '#dc2a3c')); P(g, 'M-8 -30C-18 -44 -32 -50 -46 -50C-40 -36 -32 -26 -20 -20Z', '#ffd23f');
      oval(g, 53, -10, 2.8, 3.6, INK); oval(g, -6, 9, 6, 3.6, '#ffb09a'); eye1(g, 2, -11, 9.5, '#ffb400', bl); eye1(g, 25, -14, 8, '#ffb400', bl); brow(g, 1, -27, 8, 3); brow(g, 26, -28, 6.5, -3);
    }, -k * .14);
    limb(g, '#ff6a4a', 11, [18, -62], [30, -50 - k * 6]); limb(g, '#ff6a4a', 10, [30, -50 - k * 6], [42, -56 - k * 8]); fist(g, 44, -57 - k * 8, 6, '#ff6a4a'); if (k > .15) glow(g, 72, -84, 26 * k, '#ff9a2e');
  },
};
function arrowAt(g, x, y, a, k) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.lineCap = 'round'; limb(g, '#e9b56a', 4, [-34, 0], [12, 0]); P(g, 'M10 -8L30 0L10 8Z', '#dff4ff', 2.5); poly(g, '#ff4a5c', [-40, -8], [-26, 0], [-40, 8], [-34, 0]); g.restore(); }
function ballAt(g, x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); circ(g, 0, 0, r + 3, INK); circ(g, 0, 0, r, '#fff'); const pent = (cx, cy, s) => { g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + Math.cos(i * 1.257 - 1.57) * s, cy + Math.sin(i * 1.257 - 1.57) * s); g.fill(); }; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); pent(0, 0, r * .4); for (let i = 0; i < 5; i++) pent(Math.cos(i * 1.257 - 1.57) * r * .95, Math.sin(i * 1.257 - 1.57) * r * .95, r * .32); g.restore(); }

function drawHero(g, id, x, y, r, o) {
  oval(g, x, y, r * 1.05, r * .2, '#2b1a5a40'); g.save(); g.translate(x, y); g.scale(r / 50, r / 50 * (1 + Math.sin(o.t * 4) * .012)); g.lineCap = g.lineJoin = 'round';
  if (o.hurt > 0) { g.rotate(-.15); g.globalAlpha = .6 + .4 * Math.sin(o.t * 40); } HDRAW[id](g, o.t, Math.min(1, o.cast || 0), (o.t * .45 % 3) < .1, o); g.restore();
}
/* Vẽ đạn. f: {x,y,tx,ty,t,c,h,big} ; trả về true khi đạn đã xong */
function drawShot(g, f) {
  const h = HEROES[f.h], q = Math.min(1, f.t / h.dur), k = f.big ? 1.6 : 1, dx = f.tx - f.x, dy = f.ty - f.y, a = Math.atan2(dy, dx), at = u => [f.x + dx * u, f.y + dy * u], [x, y] = at(q); g.save(); g.lineCap = 'round';
  const trail = (c, w, l = .35) => { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(...at(Math.max(0, q - l))); g.lineTo(x, y); g.stroke(); };
  if (h.shot === 'star') { trail(f.c + '99', 9); for (let i = 1; i < 5; i++) { const [sx, sy] = at(Math.max(0, q - i * .09)); star(g, sx + Math.sin(i * 9) * 9, sy + Math.cos(i * 7) * 9, 6 * k, '#fff', f.t * 20 + i); } star(g, x, y, 19 * k, '#fff', f.t * 20); star(g, x, y, 13 * k, f.c, f.t * 20); }
  else if (h.shot === 'shell') { for (let i = 1; i < 6; i++) { const [sx, sy] = at(Math.max(0, q - i * .08)); circ(g, sx, sy, (5 + i * 2.2) * k, '#ffffff' + ['', 'cc', 'aa', '88', '66', '44'][i]); } g.translate(x, y); g.rotate(a); g.scale(k, k); P(g, 'M-14 -8L6 -8Q20 -6 22 0Q20 6 6 8L-14 8Z', '#ffc21f', 3); poly(g, '#ff5a2e', [-14, -7], [-32, 0], [-14, 7]); }
  else if (h.shot === 'arrow') { trail('#fff6b0aa', 6, .5); trail('#ff8a1faa', 3, .4); arrowAt(g, x, y, a, 1.05 * k); glow(g, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 16 * k, '#ff9a2e'); }
  else if (h.shot === 'ball') { const up = Math.sin(q * Math.PI) * 34; for (let i = 1; i < 6; i++) { const u = Math.max(0, q - i * .07), [sx, sy] = at(u); circ(g, sx, sy - Math.sin(u * Math.PI) * 34, (13 - i * 2) * k, '#ffe14a' + ['', 'cc', 'aa', '77', '55', '33'][i]); } ballAt(g, x, y - up, 13 * k, f.t * 26); }
  else if (h.shot === 'beam') { const w = (1 - Math.max(0, q - .5) * 2) * (1 + Math.sin(f.t * 90) * .12) * k, [ex, ey] = at(Math.min(1, q * 3.2)); for (const [c, lw] of [['#2f7bff66', 46], ['#3fc8ffcc', 28], ['#ffffff', 13]]) { g.strokeStyle = c; g.lineWidth = Math.max(.1, lw * w); g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(ex, ey); g.stroke(); } glow(g, ex, ey, 46 * w + 1, '#3fc8ff'); }
  else { for (let i = 0; i < 17; i++) { const u = i / 16; if (u > q * 2.4) break; const fade = 1 - Math.max(0, q - .45) / .55, [sx, sy] = at(u), z = (6 + u * 19) * fade * k, j = Math.sin(i * 5 + f.t * 60) * (3 + u * 9); circ(g, sx, sy + j, z, '#ff4a1fcc'); circ(g, sx, sy + j * .6, z * .66, '#ff9a1f'); circ(g, sx, sy + j * .3, z * .34, '#fff3a0'); } }
  g.restore(); return f.t > h.dur;
}
