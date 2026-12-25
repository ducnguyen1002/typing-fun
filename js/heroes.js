'use strict';
/* Nhân vật của người chơi. Gốc (0,0) ở chân, quay mặt sang phải, cao khoảng 140 đơn vị.
   muz: điểm bắn ra ; shot: kiểu đạn ; dur: thời gian đạn bay (giây) */
const HEROES = {
  wizard: { name: 'Phù thủy', desc: 'Phóng sao phép', muz: [72, -114], shot: 'star', dur: .13 },
  tank: { name: 'Xe tăng', desc: 'Nã đại bác', muz: [92, -66], shot: 'shell', dur: .13 },
  archer: { name: 'Cung thủ', desc: 'Bắn tên lửa', muz: [50, -66], shot: 'arrow', dur: .12 },
  striker: { name: 'Cầu thủ', desc: 'Sút bóng sấm sét', muz: [44, -16], shot: 'ball', dur: .17 },
  fighter: { name: 'Siêu võ sĩ', desc: 'Tung chưởng năng lượng', muz: [78, -62], shot: 'beam', dur: .22 },
  dragon: { name: 'Rồng con', desc: 'Khạc lửa', muz: [72, -86], shot: 'fire', dur: .26 },
};
const ROBE = { classic: ['#7c4dff', '#4420b8', '#ffd23f'], halloween: ['#ff8a1f', '#5b21a8', '#b8ff4a'], noel: ['#f0384a', '#a00f2a', '#ffffff'], tet: ['#ff4a35', '#b00f1f', '#ffd23f'], ocean: ['#19c0c8', '#0a5f96', '#ffe27a'] };
// mắt nhân vật: to, sáng, lông mày quyết tâm
function heyes(g, x, y, dx, r, blink, iris = '#3a6bff', brow = INK) {
  for (const s of [-1, 1]) {
    const a = x + s * dx; if (blink) { g.strokeStyle = INK; g.lineWidth = r * .4; g.beginPath(); g.arc(a, y - r * .2, r * .8, .3, Math.PI - .3); g.stroke(); continue; }
    oval(g, a, y, r * .92, r * 1.2, INK); oval(g, a, y + r * .08, r * .72, r * .98, '#fff'); oval(g, a + r * .18, y + r * .14, r * .52, r * .8, iris); oval(g, a + r * .22, y + r * .2, r * .28, r * .5, INK); circ(g, a + r * .02, y - r * .3, r * .24, '#fff');
    g.strokeStyle = brow; g.lineWidth = r * .5; g.beginPath(); g.moveTo(a - r * 1.05, y - r * (s < 0 ? 1.9 : 1.35)); g.lineTo(a + r * 1.05, y - r * (s < 0 ? 1.35 : 1.9)); g.stroke();
  }
}
const limb = (g, c, w, ...p) => { for (const [col, lw] of [[INK, w + 6], [c, w]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } };
const smile = (g, x, y, w) => { g.fillStyle = '#7a1140'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * 1.7, x + w, y); g.closePath(); g.fill(); oval(g, x, y + w * .62, w * .45, w * .22, '#ff6f8f'); };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.35, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

const HDRAW = {
  wizard(g, t, k, bl, o) {
    const [a, b, tr] = ROBE[o.theme] || ROBE.classic, w = Math.sin(t * 4) * 5;
    P(g, `M-16 -78C-44 -60 -62 -30 ${Math.round(-70 + w)} -4Q-46 -14 -20 0Z`, b);
    limb(g, '#8a4b2a', 6, [54 + k * 12, 0], [64 + k * 12, -100]); // gậy phép
    P(g, 'M-24 -74C-34 -40 -40 -16 -42 0Q-20 7 0 1Q20 7 40 0C36 -20 32 -44 22 -74Z', vgrad(g, -80, 0, a, b)); poly(g, tr, [-42, -8], [-40, -1], [-20, 5], [0, -1], [20, 5], [39, -1], [37, -8], [19, -3], [0, -9], [-20, -3]);
    P(g, 'M-26 -40L28 -40L30 -31L-28 -31Z', tr, 2); rrect(g, -7, -43, 15, 15, 4, INK); rrect(g, -4, -40, 9, 9, 2, '#fff'); star(g, -20, -18, 6, tr); star(g, 22, -20, 5, tr);
    P(g, 'M-28 -88C-28 -116 32 -116 32 -88C32 -66 -28 -66 -28 -88Z', '#ffdcb8'); circ(g, -18, -80, 5, '#ff9d8f'); circ(g, 25, -80, 5, '#ff9d8f');
    P(g, `M-29 -86C-32 -58 -14 -50 ${Math.round(4 + w)} -28C14 -46 34 -60 33 -86C26 -76 16 -80 3 -78C-10 -80 -22 -76 -29 -86Z`, '#ffffff'); smile(g, 4, -74, 6); P(g, 'M2 -80Q-14 -88 -22 -74Q-8 -72 2 -76Q14 -72 26 -74Q18 -88 2 -80Z', '#f1ecff', 2);
    heyes(g, 4, -90, 12, 7, bl, '#7c4dff', '#cfc6ea');
    g.save(); g.translate(0, -17); P(g, `M-32 -102C-22 -132 -20 -156 ${Math.round(-34 - w)} -178C0 -176 26 -140 38 -104Z`, vgrad(g, -180, -100, a, b)); P(g, 'M-33 -112Q4 -98 39 -113L41 -103Q4 -88 -35 -102Z', tr, 2); P(g, 'M-54 -98Q2 -120 56 -100Q32 -84 2 -87Q-28 -84 -54 -98Z', b); star(g, -4, -134, 11, tr, Math.sin(t) * .3); star(g, 14, -122, 5, '#fff'); circ(g, -36 - w, -178, 6, INK); circ(g, -36 - w, -178, 4, tr); g.restore();
    limb(g, a, 15, [18, -64], [38, -52], [57 + k * 12, -58]); circ(g, 59 + k * 12, -58, 9, INK); circ(g, 59 + k * 12, -58, 6, '#ffdcb8');
    const x = 65 + k * 12, y = -114; glow(g, x, y, 26 + k * 18 + Math.sin(t * 5) * 3, tr === '#ffffff' ? '#8fe9ff' : '#ffb3f5'); P(g, `M${Math.round(x)} -132L${Math.round(x + 13)} -114L${Math.round(x)} -96L${Math.round(x - 13)} -114Z`, '#6ff0ff', 3); poly(g, '#ffffffc0', [x, -130], [x - 10, -114], [x, -112]);
    for (let i = 0; i < 3; i++) { const q = t * 2.4 + i * 2.1; star(g, x + Math.cos(q) * 25, y + Math.sin(q) * 19, 4.5, '#fff', q); }
  },
  tank(g, t, k, bl) {
    const j = Math.sin(t * 22) * .8; g.translate(-k * 6, 0);
    P(g, 'M-58 -4Q-74 -20 -56 -36L56 -36Q74 -20 58 -4Z', '#4a4468'); for (let i = 0; i < 5; i++) { circ(g, -44 + i * 22, -19, 11, INK); circ(g, -44 + i * 22, -19, 8, '#b9b4d6'); circ(g, -44 + i * 22, -19, 3, INK); } g.strokeStyle = '#ffffff40'; g.lineWidth = 3; g.setLineDash([7, 6]); g.lineDashOffset = -t * 20; g.beginPath(); g.moveTo(-54, -34); g.lineTo(54, -34); g.stroke(); g.setLineDash([]);
    g.translate(0, j); limb(g, '#3f8f4a', 15, [26, -66], [82 - k * 14, -66]); P(g, `M${Math.round(76 - k * 14)} -78L${Math.round(92 - k * 14)} -78L${Math.round(92 - k * 14)} -54L${Math.round(76 - k * 14)} -54Z`, '#2c6b38', 3);
    P(g, 'M-62 -36L-52 -58L50 -58L66 -36Z', vgrad(g, -60, -34, '#7fdc6a', '#349a4a')); P(g, 'M-38 -58Q-36 -92 -4 -92Q32 -92 36 -58Z', vgrad(g, -92, -58, '#a2ee7c', '#46ad54')); oval(g, -34, -46, 9, 5, '#2c7d3e'); oval(g, 26, -48, 11, 5, '#2c7d3e');
    heyes(g, 8, -73, 13, 8, bl, '#ff7a1f'); star(g, -26, -72, 8, '#ffd23f'); // tay lái
    P(g, 'M-26 -92L-22 -100L14 -100L18 -92Z', '#2c6b38', 3); circ(g, -4, -112, 17, INK); circ(g, -4, -112, 14, '#ffdcb8'); P(g, 'M-21 -112Q-22 -132 -4 -132Q14 -132 13 -112L18 -110L-22 -110Z', '#6b7a3a', 3); rrect(g, -14, -121, 26, 9, 4, '#8fe9ff'); smile(g, 0, -106, 5);
    limb(g, '#c9c4e6', 2, [-30, -88], [-40, -128]); poly(g, '#ff3d4f', [-40, -128], [-66 + Math.sin(t * 6) * 4, -120], [-38, -112]); if (k > .3) glow(g, 100, -66, 34 * k, '#ffb02e');
  },
  archer(g, t, k, bl) {
    const w = Math.sin(t * 4) * 4, pull = 1 - k; P(g, `M-14 -78Q-46 -50 ${Math.round(-54 + w)} -12Q-32 -20 -12 -14Z`, '#1f7a46');
    limb(g, '#5a3a22', 10, [-10, -30], [-16, -4]); limb(g, '#5a3a22', 10, [12, -30], [20, -4]); oval(g, -12, -4, 12, 6, INK); oval(g, 25, -4, 12, 6, INK);
    g.save(); g.translate(-20, -70); g.rotate(-.35); P(g, 'M-8 -22L8 -22L6 24L-6 24Z', '#9a5a2e', 3); [-5, 0, 5].forEach(x => { poly(g, '#ff5d6c', [x - 3, -22], [x, -38], [x + 3, -22]); }); g.restore();
    P(g, 'M-20 -76L20 -76L26 -26L10 -32L0 -24L-10 -32L-26 -26Z', vgrad(g, -76, -26, '#4fd07a', '#1d8a4c')); P(g, 'M-23 -48L24 -48L25 -40L-24 -40Z', '#8a4b2a', 2); rrect(g, -4, -50, 11, 11, 2, '#ffd23f');
    P(g, 'M-26 -96C-26 -122 30 -122 30 -96C30 -72 -26 -72 -26 -96Z', '#ffdcb8'); P(g, 'M-24 -94L-46 -104L-26 -84Z', '#ffdcb8', 3); P(g, 'M-28 -88C-38 -130 28 -134 32 -104Q16 -112 8 -106Q-10 -112 -16 -98Q-20 -92 -20 -84Z', '#ffb93a'); heyes(g, 8, -92, 12, 7, bl, '#1fae5a', '#c9780f'); smile(g, 9, -81, 5);
    P(g, 'M-38 -106Q-10 -148 50 -112Q16 -114 -38 -106Z', '#249a55'); P(g, 'M-22 -124Q-44 -146 -58 -140Q-46 -128 -26 -114Z', '#ff4a5c', 2.5);
    const bx = 38, sx = bx + 3 - 26 * pull; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 2, -106); g.lineTo(sx, -66); g.lineTo(bx + 2, -26); g.stroke();
    for (const [c, lw] of [[INK, 12], ['#c9702e', 6]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(bx, -108); g.bezierCurveTo(bx + 8, -98, bx + 24, -84, bx + 22, -66); g.bezierCurveTo(bx + 24, -48, bx + 8, -34, bx, -24); g.stroke(); } limb(g, '#ffd23f', 4, [bx + 21, -72], [bx + 21, -60]);
    limb(g, '#ffdcb8', 9, [14, -68], [bx + 16, -66]); if (pull > .3) arrowAt(g, bx + 14, -66, 0, 1); limb(g, '#39b566', 10, [-14, -70], [-20 * pull, -58], [sx, -66]); circ(g, sx, -66, 7, INK); circ(g, sx, -66, 4.5, '#ffdcb8');
  },
  striker(g, t, k, bl) {
    const q = k * 1.5; limb(g, '#ffdcb8', 11, [-12, -34], [-18, -12]); limb(g, '#fff', 10, [-17, -20], [-19, -8]); P(g, 'M-30 -9L-14 -11L0 -2L-30 0Z', '#ff3d4f', 3);
    limb(g, '#ffdcb8', 10, [-20, -70], [-38, -56], [-44, -38 - k * 16]); limb(g, '#ffdcb8', 10, [18, -70], [34, -58], [30, -40]);
    P(g, 'M-24 -46L24 -46L28 -26L4 -26L0 -32L-4 -26L-28 -26Z', '#ffffff'); P(g, 'M-20 -80L20 -80L32 -64L22 -56L22 -42L-22 -42L-22 -56L-32 -64Z', vgrad(g, -80, -42, '#ff4a4a', '#d0122f')); star(g, 0, -61, 13, '#ffd23f');
    g.save(); g.translate(13, -32); g.rotate(-.1 - q); limb(g, '#ffdcb8', 12, [0, 0], [4, 14]); limb(g, '#fff', 11, [4, 12], [6, 22]); P(g, 'M-2 20L12 18L28 26L26 32L-2 32Z', '#ff3d4f', 3); g.restore();
    P(g, 'M-27 -102C-27 -128 31 -128 31 -102C31 -78 -27 -78 -27 -102Z', '#ffdcb8'); circ(g, -14, -91, 5, '#ff9d8f'); circ(g, 27, -91, 4, '#ff9d8f'); heyes(g, 8, -99, 12, 7.5, bl, '#8a4b2a'); smile(g, 9, -87, 6);
    P(g, 'M-30 -98C-38 -128 -22 -140 -6 -138Q4 -150 22 -142Q40 -138 34 -112Q24 -122 12 -118Q-6 -124 -16 -112Q-22 -106 -22 -96Z', '#3a2418'); P(g, 'M-29 -112Q4 -126 34 -112L34 -105Q4 -119 -29 -104Z', '#ffd23f', 2);
    if (k < .5) ballAt(g, 58, -14 - Math.abs(Math.sin(t * 5)) * 6, 13, t * 3); else glow(g, 44, -16, 30 * k, '#ffe14a');
  },
  fighter(g, t, k, bl) { // võ sĩ tóc nhọn nguyên bản, tung chưởng hai tay
    const c = .4 + k * .6; g.save(); g.globalAlpha *= .55; for (let i = 0; i < 9; i++) { const x = -48 + i * 12, h = 70 + Math.sin(t * 9 + i * 1.9) * 24 + (4 - Math.abs(i - 4)) * 22; poly(g, i % 2 ? '#ffe95a' : '#8fe9ff', [x - 11, 0], [x + Math.sin(t * 7 + i) * 5, -h], [x + 11, 0]); } g.restore();
    limb(g, '#2f56d8', 15, [-10, -34], [-28, -16], [-30, -6]); limb(g, '#2f56d8', 15, [10, -34], [28, -20], [30, -6]); P(g, 'M-44 -8L-18 -8L-18 1L-46 1Z', INK, 2); P(g, 'M18 -8L38 -8L46 1L18 1Z', INK, 2);
    const x = 40 + k * 16, hand = (y, sx, ...arm) => { limb(g, '#ffdcb8', 10, ...arm, [x, y]); limb(g, '#ff3d4f', 11, [x - 11, y], [x - 5, y]); P(g, `M${Math.round(x)} ${y - 8}L${Math.round(x + 9)} ${y - 12}L${Math.round(x + 13)} ${y}L${Math.round(x + 9)} ${y + 10}L${Math.round(x)} ${y + 7}Z`, '#ffdcb8', 3); };
    hand(-74, 0, [16, -72], [28, -74]);
    P(g, 'M-24 -80L24 -80L28 -56L22 -30L-22 -30L-28 -56Z', vgrad(g, -80, -30, '#3f7bff', '#1f3fb8')); poly(g, '#ffd23f', [-10, -80], [0, -58], [10, -80]); P(g, 'M-24 -44L24 -44L24 -35L-24 -35Z', '#ff3d4f', 2); const w = Math.round(Math.sin(t * 8) * 6); P(g, `M-22 -40L${-46 + w} -30L${-42 + w} -22L-20 -34Z`, '#ff3d4f', 2.5);
    P(g, 'M-26 -98C-26 -122 30 -122 30 -98C30 -74 -26 -74 -26 -98Z', '#ffdcb8'); heyes(g, 8, -96, 12, 7.5, bl, '#12b8b0', '#d08a00'); if (k > .25) oval(g, 10, -82, 6, 5, '#7a1140'); else { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(4, -82); g.lineTo(16, -84); g.stroke(); }
    P(g, 'M-28 -92L-52 -92L-36 -106L-62 -120L-34 -122L-48 -150L-18 -136L-10 -168L8 -138L32 -160L30 -132L54 -132L36 -112L32 -100L22 -114L12 -104L2 -116L-10 -104L-18 -110L-20 -92Z', vgrad(g, -168, -92, '#fff27a', '#ffb300')); P(g, 'M-28 -108Q4 -120 33 -108L33 -102Q4 -113 -28 -100Z', '#ff3d4f', 2);
    hand(-50, 0, [-16, -70], [2, -50]); glow(g, x + 26, -62, 20 + c * 22 + Math.sin(t * 20) * 3, '#3fc8ff');
  },
  dragon(g, t, k, bl) {
    const f = Math.sin(t * 9) * .3, w = Math.round(Math.sin(t * 4) * 6); g.save(); g.translate(-14, -72); g.rotate(-.25 + f); P(g, 'M0 0Q-30 -54 -72 -50Q-62 -34 -70 -18Q-54 -24 -48 -4Q-34 -14 -26 8Q-12 0 0 12Z', '#ff8a1f'); g.restore();
    P(g, `M-20 -22C-50 -24 ${-76 + w} -8 ${-80 + w} -26L${-94 + w} -24L${-84 + w} -46L${-66 + w} -28L${-71 + w} -25C-60 -20 -40 -30 -18 -40Z`, '#e8303a'); limb(g, '#e8303a', 16, [-14, -20], [-16, -6]); limb(g, '#e8303a', 16, [16, -20], [20, -6]); [-22, -14, 14, 22, 29].forEach(x => circ(g, x, 0, 3.5, '#fff0c0'));
    P(g, 'M-28 -34C-34 -62 -18 -84 6 -84C30 -84 36 -50 30 -26C24 -4 -22 -4 -28 -34Z', vgrad(g, -84, -4, '#ff6a4a', '#d01f34')); P(g, 'M2 -70C20 -70 28 -46 24 -26C20 -12 0 -12 -2 -28C-4 -46 -6 -62 2 -70Z', '#ffe39a', 0); g.strokeStyle = '#e8a24a'; g.lineWidth = 2.5; [-56, -44, -32].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(24, y); g.stroke(); });
    limb(g, '#ff5a44', 10, [18, -56], [36, -48 - k * 6]); [[-26, -70], [-32, -52], [-32, -34]].forEach(([x, y]) => P(g, `M${x + 4} ${y - 8}L${x - 14} ${y - 6}L${x + 2} ${y + 8}Z`, '#ffd23f', 2.5));
    g.save(); g.translate(8, -96); g.rotate(-k * .12); P(g, 'M-22 -18Q-46 -24 -56 -46Q-30 -46 -10 -28Z', '#ffd23f'); P(g, 'M-6 -26Q-24 -40 -28 -62Q-4 -56 10 -30Z', '#ffd23f'); if (k > .15) { P(g, 'M0 14L54 ' + Math.round(14 + k * 14) + 'Q40 34 4 28Z', '#b8142c', 3); }
    P(g, 'M-34 0C-38 -36 14 -46 26 -22Q60 -22 64 -2Q64 14 40 14L-4 22C-24 24 -32 14 -34 0Z', vgrad(g, -40, 20, '#ff7a55', '#dc2638')); circ(g, 54, -10, 3.5, INK); [18, 32, 46].forEach(x => poly(g, '#fff', [x, 12], [x + 9, 11], [x + 5, 21])); heyes(g, 8, -14, 13, 9, bl, '#ffb400'); circ(g, -14, 4, 5, '#ffb09a'); g.restore(); if (k > .2) glow(g, 74, -80, 28 * k, '#ff9a2e');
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
