'use strict';
/* Giao diện: mỗi giao diện có cảnh, 6 loại quái, 5 trùm và nhạc riêng */
// trait: split (vỡ làm hai) | fast (lao nhanh) | hide (giấu chữ ở độ khó cao) ; fly: bay
const MON = {
  slime: { c: ['#a6f04a', '#189a4c'], trait: 'split' }, eye: { c: ['#ff7ab8', '#c4125f'] }, spike: { c: ['#ffa347', '#d63a12'] },
  bat: { c: ['#a45cff', '#4c1fb0'], fly: 1, trait: 'fast' }, ghost: { c: ['#eaf6ff', '#7fb2ec'], fly: 1, trait: 'hide' }, jelly: { c: ['#3fe8e4', '#0b72b8'], fly: 1 },
  pumpkin: { c: ['#ffa02e', '#dd4a08'], trait: 'split' }, spider: { c: ['#7d5bd0', '#2d1766'], trait: 'fast' }, skull: { c: ['#fffbe9', '#cfc3a2'] }, mummy: { c: ['#f6ecd0', '#c9b27c'] }, wraith: { c: ['#7a4be0', '#26104f'], fly: 1, trait: 'hide' },
  snowman: { c: ['#ffffff', '#b4d8f6'], trait: 'split' }, ginger: { c: ['#d98a45', '#8f4a1b'], trait: 'fast' }, gift: { c: ['#ff4a5c', '#b30f31'] }, yeti: { c: ['#e8f8ff', '#79b6e8'] }, icicle: { c: ['#c4f6ff', '#2f9be6'], fly: 1, trait: 'hide' }, krampus: { c: ['#8a3b2c', '#451410'] },
  cracker: { c: ['#ff4634', '#b80d1c'], trait: 'fast' }, lantern: { c: ['#ff5a3c', '#c00f22'], fly: 1, trait: 'hide' }, chung: { c: ['#5fc552', '#1d7a37'], trait: 'split' }, tiger: { c: ['#ffb02e', '#e8720c'] }, jiang: { c: ['#4d62c9', '#1c2a78'] }, snake: { c: ['#3ed67a', '#0a7d52'] },
  crab: { c: ['#ff6a4a', '#c21f1f'] }, piranha: { c: ['#ff5a6e', '#2c5fb8'], fly: 1, trait: 'fast' }, shark: { c: ['#7aa7c9', '#33597f'], fly: 1, trait: 'fast' }, angler: { c: ['#5a5fc0', '#23205e'], fly: 1, trait: 'hide' }, puffer: { c: ['#ffd84a', '#d98a08'], trait: 'split' },
  shroom: { c: ['#ff5f6e', '#b81440'], trait: 'split' }, wolf: { c: ['#8d97b8', '#3d4468'], trait: 'fast' }, flytrap: { c: ['#8fe04a', '#2c8a3a'] }, stump: { c: ['#b57a4a', '#6a3d22'] }, owl: { c: ['#b58a5e', '#5f3f2c'], fly: 1, trait: 'hide' },
  grenade: { c: ['#8fae4a', '#3f5a22'], trait: 'split' }, drone: { c: ['#9fb0c8', '#46566f'], fly: 1, trait: 'hide' }, mine: { c: ['#8a90a6', '#343a52'] }, robot: { c: ['#ffb63a', '#c46a10'] }, missile: { c: ['#ff5f4a', '#a81a22'], fly: 1, trait: 'fast' }, turret: { c: ['#6fb0a0', '#2a5f5a'] },
};
const LIMB = { kraken: 'xúc tu', hydra: 'đầu rồng', spider: 'chân', tree: 'cành', heli: 'tên lửa', jet: 'tên lửa', sea: 'tên lửa', stealth: 'tên lửa', bomber: 'tên lửa' };
const THEMES = {
  classic: {
    name: 'Phiêu lưu', song: -1, mons: ['slime', 'spike', 'bat', 'eye', 'ghost', 'jelly'],
    worlds: [['Đồng cỏ Phím Mốc', '#3ccf6e'], ['Rừng Kẹo Ngọt', '#ff7fb6'], ['Vịnh Bong Bóng', '#2cc3e8'], ['Lâu đài Dung Nham', '#ff8a45'], ['Thiên hà Tổ Hợp', '#ab8cff']],
    boss: [['kraken', 'Bạch Tuộc Khổng Lồ', '#ff6b8f', '#b3134f'], ['tree', 'Cây Kẹo Ăn Thịt', '#ff8fd0', '#a3308a'], ['spider', 'Nhện Biển Khổng Lồ', '#ff9a4a', '#b8370f'], ['hydra', 'Rồng Dung Nham', '#ff6a3a', '#9c1420'], ['kraken', 'Kraken Thiên Hà', '#a66bff', '#4318a8']],
  },
  forest: {
    name: 'Rừng sâu', song: 7, mons: ['shroom', 'spider', 'wolf', 'flytrap', 'owl', 'stump'],
    worlds: [['Bìa Rừng Rậm', '#7fd35a'], ['Thung Lũng Nấm', '#ff9ab0'], ['Đầm Lầy Đom Đóm', '#5fd6b0'], ['Hang Mạng Nhện', '#b9a2f5'], ['Tim Rừng Cổ Đại', '#ffb35c']],
    boss: [['spider', 'Nhện Khổng Lồ', '#7d8f4a', '#2f3d1c'], ['spider', 'Nhện Nấm Độc', '#f0607a', '#7a1238'], ['spider', 'Nhện Đầm Lầy', '#35c49a', '#0d5548'], ['spider', 'Nhện Dệt Bóng Tối', '#8a63e0', '#2c1466'], ['spider', 'Chúa Tể Nhện Rừng Sâu', '#ff8a3a', '#6a1a10']],
  },
  war: {
    name: 'Chiến tranh', song: 8, mons: ['grenade', 'robot', 'missile', 'mine', 'drone', 'turret'],
    worlds: [['Thao Trường', '#a9c85a'], ['Phố Đổ Nát', '#ffb06a'], ['Bãi Đổ Bộ', '#6fc6e0'], ['Pháo Đài Thép', '#b3b9d6'], ['Bầu Trời Rực Lửa', '#ff8a70']],
    boss: [['heli', 'Trực Thăng Chiến Đấu', '#9ab84a', '#3f5522'], ['jet', 'Tiêm Kích Phản Lực', '#ff8a5a', '#a8262e'], ['sea', 'Thủy Phi Cơ Săn Mồi', '#5fc4dc', '#1c5a86'], ['stealth', 'Máy Bay Tàng Hình', '#7a74a8', '#272344'], ['bomber', 'Máy Bay Ném Bom Hạng Nặng', '#a3b0c9', '#3b4763']],
  },
  halloween: {
    name: 'Halloween', song: 3, mons: ['pumpkin', 'bat', 'spider', 'skull', 'wraith', 'mummy'],
    worlds: [['Ruộng Bí Ma', '#ff9a3c'], ['Nghĩa Địa Sương Mù', '#7fd6b0'], ['Lâu Đài Dơi', '#b58cff'], ['Đầm Lầy Phù Thủy', '#a8dd4f'], ['Đêm Trăng Máu', '#ff7f7f']],
    boss: [['tree', 'Cây Ma Gào Thét', '#8a5a9e', '#3a1c52'], ['spider', 'Nhện Độc Khổng Lồ', '#6fcf5a', '#17612f'], ['kraken', 'Bạch Tuộc Bóng Đêm', '#9b5cff', '#3a1290'], ['hydra', 'Rồng Xương Nhiều Đầu', '#d9e27a', '#6a7a1c'], ['spider', 'Nữ Hoàng Nhện', '#ff5a5a', '#7a0d24']],
  },
  noel: {
    name: 'Noel', song: 4, mons: ['snowman', 'ginger', 'gift', 'yeti', 'icicle', 'krampus'],
    worlds: [['Làng Tuyết', '#8fd8ff'], ['Rừng Thông', '#5fd08a'], ['Xưởng Quà Ma', '#ff8080'], ['Hang Băng', '#9db8ff'], ['Đêm Cực Quang', '#6fe0c8']],
    boss: [['tree', 'Cây Thông Nổi Loạn', '#3fc06a', '#0d5c38'], ['kraken', 'Bạch Tuộc Băng Giá', '#7ad8ff', '#1f6cc0'], ['spider', 'Nhện Kẹo Gậy', '#ff5f6d', '#a3132f'], ['hydra', 'Rồng Tuyết Nhiều Đầu', '#bfe9ff', '#3f86d0'], ['tree', 'Thông Quỷ Vương', '#4a9e8f', '#123c4a']],
  },
  tet: {
    name: 'Tết Âm lịch', song: 5, mons: ['cracker', 'chung', 'lantern', 'tiger', 'jiang', 'snake'],
    worlds: [['Phố Hoa Đào', '#ff8fab'], ['Vườn Mai Vàng', '#ffd24a'], ['Hội Đèn Lồng', '#ff8f5a'], ['Cổng Chùa Cổ', '#7fd39a'], ['Đêm Giao Thừa', '#ff7a7a']],
    boss: [['hydra', 'Rồng Lửa Nhiều Đầu', '#ff5a3c', '#a80f1c'], ['tree', 'Cây Đào Thành Tinh', '#b06a4a', '#5a2a22'], ['spider', 'Nhện Pháo Đỏ', '#ff4a4a', '#8f0f1f'], ['kraken', 'Bạch Tuộc Thần Tài', '#ffc53a', '#c9670a'], ['hydra', 'Niên Thú Nhiều Đầu', '#ffb52e', '#b3260f']],
  },
  ocean: {
    name: 'Đại dương', song: 6, mons: ['crab', 'piranha', 'puffer', 'shark', 'angler', 'jelly'],
    worlds: [['Rạn San Hô', '#4fd8e8'], ['Rừng Tảo Bẹ', '#5fd6a0'], ['Xác Tàu Đắm', '#7fb8ff'], ['Hẻm Núi Lửa Ngầm', '#ff9f7a'], ['Vực Thẳm Tối', '#a59bff']],
    boss: [['kraken', 'Bạch Tuộc Siêu To', '#ff7a5c', '#b3202f'], ['tree', 'San Hô Ăn Thịt', '#ff7fb0', '#a81f6a'], ['spider', 'Cua Nhện Vực Sâu', '#ff8f3a', '#a83a0a'], ['hydra', 'Thủy Quái Nhiều Đầu', '#3fd0a8', '#0a6a68'], ['kraken', 'Kraken Chúa Tể', '#7a6bff', '#241a8a']],
  },
};
function seasonTheme(d = new Date()) {
  const m = d.getMonth() + 1, k = m * 100 + d.getDate();
  return k >= 1010 && k <= 1105 ? 'halloween' : k >= 1125 || k <= 105 ? 'noel' : k >= 115 && k <= 228 ? 'tet' : 'classic';
}
