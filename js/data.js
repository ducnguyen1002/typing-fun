'use strict';
/* Dữ liệu game: bàn phím, ngón tay, từ vựng, màn chơi, bài học */

// code vật lý -> [thường, shift]. Dựa vào code nên không phụ thuộc CapsLock.
const CODES = {};
'abcdefghijklmnopqrstuvwxyz'.split('').forEach(c => CODES['Key' + c.toUpperCase()] = [c, c.toUpperCase()]);
'1234567890'.split('').forEach((c, i) => CODES['Digit' + c] = [c, '!@#$%^&*()'[i]]);
Object.assign(CODES, {
  Backquote: ['`', '~'], Minus: ['-', '_'], Equal: ['=', '+'], BracketLeft: ['[', '{'], BracketRight: [']', '}'],
  Backslash: ['\\', '|'], Semicolon: [';', ':'], Quote: ["'", '"'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '],
});
const CHAR = {};
for (const c in CODES) CODES[c].forEach((ch, i) => { if (!CHAR[ch]) CHAR[ch] = { code: c, shift: i === 1 }; });
CHAR[' '] = { code: 'Space', shift: false };

const FINGERS = [
  { name: 'út trái', color: '#ff5d8f' }, { name: 'áp út trái', color: '#ff9f1c' }, { name: 'giữa trái', color: '#ffd60a' }, { name: 'trỏ trái', color: '#3ddc84' },
  { name: 'trỏ phải', color: '#25cdf0' }, { name: 'giữa phải', color: '#6fa0ff' }, { name: 'áp út phải', color: '#b184ff' }, { name: 'út phải', color: '#f27be4' },
  { name: 'cái', color: '#ffe9c9' },
];
const FINGER_OF = {};
[
  ['Backquote Digit1 Tab KeyQ CapsLock KeyA ShiftLeft KeyZ ControlLeft', 0],
  ['Digit2 KeyW KeyS KeyX', 1], ['Digit3 KeyE KeyD KeyC', 2],
  ['Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB', 3],
  ['Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM', 4],
  ['Digit8 KeyI KeyK Comma', 5], ['Digit9 KeyO KeyL Period', 6],
  ['Digit0 Minus Equal Backspace KeyP BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight ControlRight', 7],
  ['Space AltLeft AltRight', 8],
].forEach(([s, f]) => s.split(' ').forEach(c => FINGER_OF[c] = f));

const KB_ROWS = [
  [['Backquote', 1], ...'1234567890'.split('').map(d => ['Digit' + d, 1]), ['Minus', 1], ['Equal', 1], ['Backspace', 2, 'Xóa']],
  [['Tab', 1.5, 'Tab'], ...'QWERTYUIOP'.split('').map(d => ['Key' + d, 1]), ['BracketLeft', 1], ['BracketRight', 1], ['Backslash', 1.5]],
  [['CapsLock', 1.75, 'Caps'], ...'ASDFGHJKL'.split('').map(d => ['Key' + d, 1]), ['Semicolon', 1], ['Quote', 1], ['Enter', 2.25, 'Enter']],
  [['ShiftLeft', 2.25, 'Shift'], ...'ZXCVBNM'.split('').map(d => ['Key' + d, 1]), ['Comma', 1], ['Period', 1], ['Slash', 1], ['ShiftRight', 2.75, 'Shift']],
  [['ControlLeft', 1.6, 'Ctrl'], ['AltLeft', 1.5, 'Alt'], ['Space', 8.8, 'Space'], ['AltRight', 1.5, 'Alt'], ['ControlRight', 1.6, 'Ctrl']],
];

/* Token = một lần gõ. mod: 'Ctrl' | 'Alt' | 'Shift' cho tổ hợp phím */
const tok = ch => ({ ch, code: CHAR[ch].code, shift: CHAR[ch].shift, label: ch });
const combo = (mod, letter) => ({ mod, ch: mod === 'Shift' ? letter : letter.toLowerCase(), code: 'Key' + letter, shift: mod === 'Shift', label: mod + ' + ' + letter });
const toks = s => [...s].map(tok);
const tokId = t => (t.mod && t.mod !== 'Shift' ? t.mod + '+' : '') + t.ch;
const tokWeight = t => t.mod ? 2.4 : t.shift ? 1.9 : /[a-z ]/.test(t.ch) ? 1 : 1.6;
const matches = (t, k) => t.mod && t.mod !== 'Shift'
  ? k.code === t.code && (t.mod === 'Ctrl' ? k.ctrl && !k.alt : k.alt && !k.ctrl)
  : !k.ctrl && !k.alt && k.ch === t.ch;

const WORDS = {
  en: `ask sad dad fad lad gas has had ash all fall hall half flask flash glass salad shall dash lash gash sash glad flag flags alas saga gala lads halls falls
 red use dress sugar rider juice kids side ride rule sure fire life like lake real read desk seal idea hide field shield killer little girl air fruit surf guide
 tree quit wet yes type top pop power tower water party pretty happy story queen quest target tiger poet police paper purple yellow reply street treasure hero dragon
 van bat man ban moon vibe never number bubble banana monkey melon lemon robot magic mango venom bomb blue brave marble meteor night monster hammer mountain
 zoo box fox zebra pizza lazy crazy crab candy cactus comic ocean circus castle cookie wizard frozen mix six exit extra zigzag jazz fizz puzzle chicken dance
 rocket planet galaxy comet star laser pilot orbit alien shadow thunder lightning storm wind snow ice winter summer spring rainbow cloud sunny
 jump run fast quick speed slow stop go play win lose game level boss sword arrow armor potion spell ghost zombie vampire goblin slime
 apple orange grape cherry bread butter cheese honey cake cream pancake noodle rice soup salt pepper chocolate
 cat dog bird fish frog duck pig cow horse sheep rabbit mouse lion bear wolf snake whale shark dolphin turtle penguin panda
 house door window table chair music guitar piano drum dream sleep smile laugh funny silly giant tiny huge brilliant adventure keyboard finger champion victory`.split(/\s+/),
  vi: `da ga ha la sa gas dag lah haha hala khaki
 ghe ke le de re khi gia hai lai lua lui sau hau dau reu rau due khu khue hieu dieu lieu riu hue sai
 toi tot tay tho pho quy qua que quat to tre truoc tuoi trau troi trai gio sao dao keo keo leo gau ruou hoa quai oai thoi sot
 ban me banh mi bun bo cha nem canh com chanh xoai cam chuoi mang buoi mit dua dieu mua nang bien nui song suoi rung mam non
 cho meo heo vit chim ca tom cua oc ech ran khi voi ho bao nai tho rua sua muc ngua de trau
 xanh vang trang den nau tim hong bac cay xe dap may bay tau thuyen duong pho lang cho truong lop sach vo but
 nhanh cham manh yeu vui buon cuoi khoc hat mua choi chay nhay bay boi leo nam ngoi dung danh thang thua
 quai vat ma sieu nhan kiem khien phep thuat lua bang set gio dat nuoc anh hung rong phuong hoang ky lan
 nghieng nguoi thuong nguyen khoang chuyen truyen tranh ngoan ngoeo khuya bup be banh chung banh xeo pha lau
 mua dong mua xuan mua he mua thu buoi sang buoi toi hom nay ngay mai ban phim ngon tay luyen tap tien bo vo dich`.split(/\s+/),
};
const SENTENCES = {
  en: ['Slimes hate fast typists!', 'My cat ate the keyboard.', 'Zap! Boom! Pow! You win?', 'Dragons love spicy noodles.', 'Never tickle a grumpy ghost.', 'Quick, type before it bites!', "It's raining tiny robots.", 'Ten fingers, one big hero!', 'Who put jam on my sword?', 'The fox jumps over 9 lazy bats.', 'Keep calm, press F and J.', 'Pizza gives +10 power.'],
  vi: ['Quai vat so nguoi go nhanh!', 'Con meo ngoi len ban phim.', 'Bum! Chiu! Ban thang roi?', 'Rong lua thich an bun bo.', 'Dung cu let con ma do nhe.', 'Go mau, no sap can roi!', 'Troi dang mua keo, co vui?', '10 ngon tay, 1 anh hung!', 'Ai boi mut len kiem cua toi?', 'Slime xanh nuot 9 cai banh.', 'Binh tinh, dat tay vao F va J.', 'An pho xong tang 10 suc manh.'],
};

const HOME = 'asdfghjkl', TOP = HOME + 'qwertyuiop', ALL = TOP + 'zxcvbnm';
const WORLD_KEYS = ['Hàng phím giữa', 'Hàng phím trên', 'Hàng phím dưới', 'Shift và phím số', 'Ctrl, Alt và câu dài'];
// kind: keys (1 phím) | mash (2–3 phím) | words | caps | nums | mixed | combo | punct ; boss: màn đánh trùm (tên trùm nằm trong themes.js)
const LEVELS = [
  { w: 0, name: 'Bốn phím đầu tiên', kind: 'keys', set: 'fjdk', tip: 'Ngón trỏ ở F và J, ngón giữa ở D và K.' },
  { w: 0, name: 'Trọn hàng giữa', kind: 'mash', set: HOME + ';', tip: 'Gõ xong đưa ngón về lại A S D F và J K L ;' },
  { w: 0, kind: 'words', set: HOME, boss: true, tip: 'Giữ nhịp đều, đừng cố gõ quá nhanh.' },
  { w: 1, name: 'Với lên E R U I', kind: 'mash', set: HOME + 'erui', focus: 'erui', tip: 'Ngón giữa với lên E và I, ngón trỏ lên R và U.' },
  { w: 1, name: 'Hàng trên đầy đủ', kind: 'words', set: TOP, focus: 'qwtyop', tip: 'Q W dùng ngón út và áp út trái, O P dùng áp út và út phải.' },
  { w: 1, kind: 'words', set: TOP, boss: true, tip: 'Giữ cổ tay nổi, chỉ ngón tay di chuyển.' },
  { w: 2, name: 'Lặn xuống V B N M', kind: 'mash', set: HOME + 'vbnm', focus: 'vbnm', tip: 'V B dùng trỏ trái, N M dùng trỏ phải.' },
  { w: 2, name: 'Cả bảng chữ cái', kind: 'words', set: ALL, focus: 'zxcvbnm', tip: 'Z X C dùng út, áp út và giữa trái.' },
  { w: 2, kind: 'words', set: ALL, boss: true, tip: 'Nhìn trước phím kế tiếp trong lúc gõ phím hiện tại.' },
  { w: 3, name: 'Chữ hoa nổi lửa', kind: 'caps', set: ALL, tip: 'Chữ bên trái thì giữ Shift phải, và ngược lại.' },
  { w: 3, name: 'Mưa số', kind: 'nums', set: ALL, tip: '4 5 dùng trỏ trái, 6 7 dùng trỏ phải.' },
  { w: 3, kind: 'mixed', set: ALL, boss: true, tip: 'Chữ hoa và số trộn lẫn. Đừng vội mà sai!' },
  { w: 4, name: 'Tổ hợp bí ẩn', kind: 'combo', set: ALL, tip: 'Giữ Ctrl, Alt hoặc Shift trước, rồi mới bấm chữ.' },
  { w: 4, name: 'Mưa sao dấu câu', kind: 'punct', set: ALL, tip: 'Dấu hỏi và chấm than cần thêm Shift.' },
  { w: 4, kind: 'mixed', set: ALL, boss: true, final: true, tip: 'Trận cuối: gõ nguyên cả câu!' },
];
// Tránh Ctrl+N/T/W (trình duyệt giữ), Ctrl+Shift và Alt+Z (phím tắt bộ gõ tiếng Việt)
const COMBOS = [...'ASDFGKLBCVX'].map(l => combo('Ctrl', l)).concat([...'JKLSGQ'].map(l => combo('Alt', l)), [...'QWERTYUIOPHM'].map(l => combo('Shift', l)));

const DIFFS = [
  { id: 'de', name: 'Dễ', wpm: 10, react: 3, count: 10, max: 2, limbs: 4, head: 2, pen: 0, bpm: 112, color: '#3ccf6e', desc: 'Khoảng 10 từ/phút. Gõ sai chỉ mất combo.' },
  { id: 'vua', name: 'Vừa', wpm: 18, react: 2.4, count: 15, max: 3, limbs: 5, head: 2, pen: .05, bpm: 124, color: '#1fb6ff', desc: 'Khoảng 18 từ/phút. Gõ sai, quái nhích tới.' },
  { id: 'kho', name: 'Khó', wpm: 29, react: 1.9, count: 20, max: 4, limbs: 6, head: 3, pen: .07, bpm: 138, color: '#ff8a1f', desc: 'Khoảng 29 từ/phút. Ma biết giấu chữ, gõ sai quái lao tới.' },
  { id: 'sieu', name: 'Siêu khó', wpm: 42, react: 1.5, count: 24, max: 4, limbs: 8, head: 3, pen: .05, reset: true, bpm: 154, color: '#ff3d77', desc: 'Khoảng 42 từ/phút. Gõ sai một phím là gõ lại cả từ.' },
];

const LESSONS = [
  { name: 'Đặt tay lên F và J', set: 'fj', n: 24, text: 'Sờ hai gờ nổi trên phím F và J: đó là nhà của hai ngón trỏ. Hai ngón cái nghỉ trên phím cách.', space: true },
  { name: 'Tay trái: A S D F', set: 'asdf', n: 28, text: 'Út ở A, áp út ở S, giữa ở D, trỏ ở F. Mắt nhìn màn hình, đừng nhìn tay.' },
  { name: 'Tay phải: J K L ;', set: 'jkl;', n: 28, text: 'Trỏ ở J, giữa ở K, áp út ở L, út ở dấu chấm phẩy.' },
  { name: 'Trọn hàng giữa, thêm G H', set: 'asdfghjkl;', n: 32, text: 'Trỏ trái nhích sang G, trỏ phải nhích sang H, bấm xong về lại F và J.' },
  { name: 'Hàng trên bên trái', set: 'qwertf', n: 30, text: 'Mỗi ngón trượt chéo lên một phím: A lên Q, S lên W, D lên E, F lên R và T.' },
  { name: 'Hàng trên bên phải', set: 'yuiopj', n: 30, text: 'J lên U và Y, K lên I, L lên O, dấu chấm phẩy lên P.' },
  { name: 'Hàng dưới bên trái', set: 'zxcvbf', n: 30, text: 'Co ngón xuống: A xuống Z, S xuống X, D xuống C, F xuống V và B.' },
  { name: 'Hàng dưới bên phải', set: 'nm,./j', n: 30, text: 'J xuống M và N, K xuống dấu phẩy, L xuống dấu chấm, út xuống gạch chéo.' },
  { name: 'Shift và chữ hoa', set: 'ASDFJKLQWEUIO', n: 24, text: 'Chữ bên trái thì út phải giữ Shift phải. Chữ bên phải thì út trái giữ Shift trái.' },
  { name: 'Hàng số', set: '1234567890', n: 32, text: 'Từ hàng giữa với lên hai hàng: 1 út, 2 áp út, 3 giữa, 4 5 trỏ trái, 6 7 trỏ phải, 8 giữa, 9 áp út, 0 út.' },
];

const pick = a => a[Math.random() * a.length | 0];
const rnd = (a, b) => a + Math.random() * (b - a);
function pool(lang, set, focus) {
  const ok = w => w.length > 1 && [...w].every(c => set.includes(c)) && (!focus || [...w].some(c => focus.includes(c)));
  const list = [...new Set(WORDS[lang])].filter(ok);
  return list.length >= 12 ? list : [...new Set(list.concat(WORDS.en.filter(ok)))];
}
/* Sinh nội dung gõ cho quái. prog: 0..1 tiến độ trong màn */
function makeText(lv, lang, prog, maxLen) {
  const one = () => pick([...lv.set]);
  const word = () => {
    let l = pool(lang, lv.set, lv.focus && Math.random() < .7 ? lv.focus : '').filter(w => w.length <= maxLen);
    return pick(l.length ? l : WORDS.en.filter(w => w.length <= 5));
  };
  const cap = w => w[0].toUpperCase() + w.slice(1);
  const num = () => String(rnd(prog < .4 ? 1 : 10, prog < .4 ? 99 : 9999) | 0);
  switch (lv.kind) {
    case 'keys': return toks(prog < .55 ? one() : one() + one());
    case 'mash': {
      const f = lv.focus, n = prog < .3 ? 2 : 3;
      if (prog > .5 && Math.random() < .5) return toks(word());
      return toks(Array.from({ length: n }, () => f && Math.random() < .55 ? pick([...f]) : one()).join(''));
    }
    case 'caps': return toks(Math.random() < .2 ? word().slice(0, 4).toUpperCase() : cap(word()));
    case 'nums': return toks(Math.random() < .7 ? num() : word().slice(0, 4) + (rnd(1, 99) | 0));
    case 'mixed': return toks(pick([word, () => cap(word()), num])());
    case 'combo': return Math.random() < .75 ? [pick(COMBOS)] : [pick(COMBOS), pick(COMBOS)];
    case 'punct': return toks(pick([() => word() + pick([...'!?.,']), () => cap(word()) + '!', () => word().slice(0, 4) + '-' + word().slice(0, 4), () => "'" + word().slice(0, 5) + "'"])());
    default: return toks(word());
  }
}
function bossTexts(lv, lang, n) {
  if (lv.final) return [...SENTENCES[lang]].sort(() => Math.random() - .5).slice(0, n).map(toks);
  return Array.from({ length: n }, (_, i) => {
    const ws = Array.from({ length: i < 2 ? 2 : 3 }, () => makeText({ ...lv, focus: '' }, lang, 1, 7).map(t => t.ch).join(''));
    return toks(ws.join(' '));
  });
}
/* Chuỗi phím cho một chi của trùm: gõ đúng thứ tự mới chặt được */
function limbText(lv, lang, diff) {
  if (Math.random() < .35) { const t = makeText({ ...lv, focus: '', kind: lv.kind === 'keys' ? 'mash' : lv.kind }, lang, 1, 5 + diff); if (t.length > 2) return t; }
  const n = 3 + (diff > 0) + (diff > 2), out = []; let prev = '';
  while (out.length < n) { const c = pick([...lv.set]); if (c === prev) continue; prev = c; out.push(tok(c)); }
  if (lv.final && Math.random() < .5) out[out.length - 1] = pick(COMBOS);
  else if (lv.w > 2 && Math.random() < .5) out[1] = tok(out[1].ch.toUpperCase());
  return out;
}
