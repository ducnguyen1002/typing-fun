'use strict';
/* Điều khiển màn hình, lõi game, bài học và bài đo tốc độ */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const icon = (n, c = '') => `<svg class="${c}"><use href="#i-${n}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nf = n => Math.round(n).toLocaleString(UI === 'en' ? 'en-US' : 'vi-VN');

/* ---------- Lưu tiến độ ---------- */
const SAVE = 'golano.v1';
const S = { diff: 0, lang: 'vi', ui: 'vi', dur: 60, stars: {}, lessons: {}, keys: {}, best: {}, endless: {}, open: false, theme: null, hero: 'wizard', music: true, sfx: true, kb: null };
try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch { /* bộ nhớ bị chặn: vẫn chơi được */ }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch { /* bỏ qua */ } };
if (!HEROES[S.hero]) S.hero = 'wizard';
if (S.theme && !THEMES[S.theme]) S.theme = null;
const themeId = () => S.theme || seasonTheme(), TH = () => THEMES[themeId()];
const bossOf = w => { const [kind, name, a, b] = TH().boss[w]; return { kind, name, c: [a, b], leaf: ({ halloween: '#ff8a1f', noel: '#1f9d62', tet: '#ff8fb5', ocean: '#ffb0d0' })[themeId()] || '#ff8fd0', theme: themeId() }; };
const lvName = l => l.boss ? bossOf(l.w).name : l.name;
const songFor = w => TH().song >= 0 ? TH().song : w > 2 ? 2 : w % 2;
const cleared = i => DIFFS.some(d => S.stars[d.id + i]);
const track = (ch, ok) => { const k = S.keys[ch] || (S.keys[ch] = { n: 0, e: 0 }); k.n++; if (!ok) k.e++; };
const weakKeys = src => Object.entries(src).filter(([c, k]) => c !== ' ' && k.e > 0).sort((a, b) => (b[1].e / (b[1].n + 3)) - (a[1].e / (a[1].n + 3))).slice(0, 6).map(x => x[0]);
const weakHtml = l => l.length ? `<p>${tr('Phím cần luyện thêm')}</p><div class="weak">${l.map(c => `<i style="--f:${FINGERS[FINGER_OF[CHAR[c].code]].color}">${esc(c)}</i>`).join('')}</div>` : '';

/* ---------- Bàn phím và bàn tay ---------- */
let sticky = {};
function Keyboard(el) {
  const map = {};
  el.innerHTML = KB_ROWS.map(r => `<div>${r.map(([c, w, l]) => `<button tabindex="-1" data-c="${c}" class="${l ? 'wide' : ''}${c === 'KeyF' || c === 'KeyJ' ? ' bump' : ''}" style="--w:${w};--f:${FINGERS[FINGER_OF[c]].color}">${esc(l || CODES[c][c.startsWith('Key') ? 1 : 0])}</button>`).join('')}</div>`).join('');
  el.querySelectorAll('button').forEach(b => map[b.dataset.c] = b);
  el.addEventListener('pointerdown', e => { // chạm để gõ (máy tính bảng)
    const c = e.target.dataset?.c; if (!c) return; e.preventDefault(); Snd.init();
    const m = /^(Shift|Control|Alt)/.exec(c); if (m) { sticky[m[1]] = !sticky[m[1]]; map[c].classList.toggle('down', sticky[m[1]]); return; }
    press({ code: c, ch: CODES[c]?.[sticky.Shift ? 1 : 0], ctrl: !!sticky.Control, alt: !!sticky.Alt }); sticky = {};
    el.querySelectorAll('.down').forEach(b => b.classList.remove('down'));
  });
  let lit = [];
  return {
    next(t) {
      lit.forEach(b => b.classList.remove('next')); lit = []; if (!t) return;
      const left = FINGER_OF[t.code] < 4, codes = [t.code];
      if (t.shift) codes.push(left ? 'ShiftRight' : 'ShiftLeft');
      if (t.mod === 'Ctrl') codes.push(left ? 'ControlRight' : 'ControlLeft'); if (t.mod === 'Alt') codes.push(left ? 'AltRight' : 'AltLeft');
      lit = codes.map(c => map[c]); lit.forEach(b => b.classList.add('next')); return codes;
    },
    only(set) { el.classList.toggle('focus', !!set); for (const c in map) map[c].classList.toggle('dim', !!set && !set.has(c)); },
    down(c, on) { map[c]?.classList.toggle('down', on); },
    bad(c) { const b = map[c]; if (b) { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 180); } },
  };
}
const KB = { game: Keyboard($('kbG')), lesson: Keyboard($('kbL')), test: Keyboard($('kbT')) };
(() => { // hai bàn tay nhìn từ trên xuống
  const f = [[26, 112, 22, 66], [58, 104, 54, 36], [92, 100, 92, 22], [126, 104, 132, 38], [146, 146, 192, 118]];
  const hand = r => `<g transform="${r ? 'translate(460 0) scale(-1 1)' : 'translate(10 0)'}">${f.map(([a, b, c, d], i) => `<g class="fg" data-f="${i === 4 ? (r ? 9 : 8) : r ? 7 - i : i}"><path d="M${a} ${b}L${c} ${d}" stroke="#2b1a5a" stroke-width="34" stroke-linecap="round"/><path d="M${a} ${b}L${c} ${d}" stroke="${FINGERS[i === 4 ? 8 : r ? 7 - i : i].color}" stroke-width="27" stroke-linecap="round"/><circle cx="${c}" cy="${d}" r="8" fill="#ffffffa6"/></g>`).join('')}<rect x="9" y="98" width="136" height="86" rx="36" fill="#ffd9b3" stroke="#2b1a5a" stroke-width="4"/></g>`;
  $('hands').innerHTML = `<svg viewBox="0 0 470 186" role="img" aria-label="Hai bàn tay, ngón cần dùng được nhấc lên">${hand(0)}${hand(1)}</svg>`;
})();
function fingersFor(codes = []) {
  const act = new Set(codes.map(c => FINGER_OF[c]));
  document.querySelectorAll('.fg').forEach(e => e.classList.toggle('act', act.has(+e.dataset.f)));
  return codes.map(c => FINGERS[FINGER_OF[c]].name);
}

/* Sự kiện thống kê gửi vào dataLayer của Google Tag Manager (không chứa dữ liệu cá nhân) */
const ev = (event, p = {}) => { try { (window.dataLayer = window.dataLayer || []).push({ event, ...p }); } catch { } };

/* ---------- Điều hướng ---------- */
let screen = 'home', scene = 0, G = null, L = null, T = null, modalKey = null;
const SCR = ['home', 'map', 'learn', 'lesson', 'test', 'game'];
function show(s) {
  ev('screen_view', { screen_name: s }); closeModal(); screen = s; document.body.dataset.s = s; SCR.forEach(x => $(x).hidden = x !== s);
  if (s !== 'game') { G = null; Snd.music(songFor(0), 112); setScene(0); }
  if (s !== 'lesson') L = null; if (s !== 'test') T = null;
  ({ home: renderHome, map: renderMap, learn: renderLessons, test: () => newTest() })[s]?.(); $(s).scrollTop = 0; layout();
}
function seg(el, items, cur, fn) {
  el.innerHTML = items.map(([v, l, c], i) => `<button role="radio" aria-checked="${v === cur}" data-i="${i}" style="${c ? `--c:${c};--t:#2b1a5a` : ''}">${l}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) { Snd.click(); fn(items[b.dataset.i][0]); b.blur(); } };
}
const langSeg = again => document.querySelectorAll('.langs').forEach(el => seg(el, [['vi', tr('Tiếng Việt không dấu')], ['en', tr('Tiếng Anh')]], S.lang, v => { S.lang = v; save(); again(); }));
const starsHtml = n => `<span class="stars" role="img" aria-label="${tt`${n} trên 3 sao`}">${[1, 2, 3].map(i => icon('star', i <= n ? 'on' : '')).join('')}</span>`;
function renderMap() {
  const d = DIFFS[S.diff]; renderThemes($('themeBar2'));
  seg($('diffs'), DIFFS.map((x, i) => [i, x.name, x.color]), S.diff, v => { S.diff = v; save(); renderMap(); });
  langSeg(renderMap); $('diffDesc').textContent = d.desc + ' ' + tr('Mỗi màn có 3 mạng.');
  $('worlds').innerHTML = TH().worlds.map(([name, color], wi) => `<section class="world" style="--c:${color}"><canvas width="320" height="200" data-w="${wi}"></canvas><h3>${name}</h3><p>${WORLD_KEYS[wi]}</p>${LEVELS.map((l, i) => {
    if (l.w !== wi) return ''; const open = S.open || i === 0 || cleared(i - 1) || cleared(i);
    return `<button class="lv${l.boss ? ' boss' : ''}" data-l="${i}" ${open ? '' : 'disabled'}><span class="${l.boss ? 'bs' : ''}">${l.boss ? icon('skull') : i + 1 + '. '}${lvName(l)}</span>${open ? starsHtml(S.stars[d.id + i] || 0) : icon('lock')}</button>`;
  }).join('')}</section>`).join('');
  document.querySelectorAll('.world canvas').forEach(c => { const g = c.getContext('2d'), w = +c.dataset.w; paintScene(g, 320, 200, w, themeId()); bossArt(g, bossOf(w), 218, 186, 58, 6, 1); });
  $('unlock').hidden = S.open;
}
// trùm kèm chi, dùng cho hình minh họa và màn chính
function bossArt(g, b, x, y, R, n, t) {
  for (let i = 0; i < n; i++) { const one = b.kind === 'hydra' || !!AIR[b.kind], s = one || i % 2 ? -1 : 1, q = Math.floor(i / 2) / Math.max(1, n / 2 - 1); g.save(); g.translate(x, y); g.scale(-s, 1); drawLimb(g, b.kind, -R * .5, -R * (.35 + q * .5), -R * (1.55 + (i % 3) * .2), -R * (.2 + (one ? i / n * 1.9 : q * 1.35)), R, { ...b, t, i }); g.restore(); }
  drawBoss(g, b.kind, x, y, R, { ...b, t });
}
const nextLevel = () => { const i = LEVELS.findIndex((_, i) => !S.stars[DIFFS[S.diff].id + i]); return i < 0 ? LEVELS.length - 1 : i; };
function renderHome() { const i = nextLevel(), l = LEVELS[i]; $('goSub').textContent = l.boss ? tt`Màn ${i + 1}, đánh trùm: ${lvName(l)} (${DIFFS[S.diff].name})` : tt`Màn ${i + 1}: ${lvName(l)} (${DIFFS[S.diff].name})`; renderThemes($('themeBar')); renderHeroes(); }
/* Chọn giao diện và nhân vật: hiện sẵn, bấm là đổi ngay */
const radios = (el, list, cur, fn) => {
  el.innerHTML = list.map(([id, label]) => `<button role="radio" data-id="${id}" aria-checked="${id === cur}" tabindex="${id === cur ? 0 : -1}" aria-label="${label}" title="${label}"><canvas width="200" height="130"></canvas><span>${label}</span></button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) fn(b.dataset.id); };
  el.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const i = list.findIndex(x => x[0] === document.activeElement.dataset.id); fn(list[(i + d + list.length) % list.length][0]); el.querySelector('[aria-checked=true]')?.focus(); };
};
function renderThemes(el) {
  const old = el.scrollLeft; radios(el, Object.entries(THEMES).map(([id, t]) => [id, t.name]), themeId(), id => { S.theme = id; save(); Snd.click(); setTheme(); });
  el.querySelectorAll('button').forEach(b => { const g = b.firstElementChild.getContext('2d'), t = THEMES[b.dataset.id]; paintScene(g, 200, 130, 0, b.dataset.id); drawMon(g, t.mons[0], 62, 116, 33, { t: 1.2 }); drawMon(g, t.mons[1], 142, 110, 31, { t: 2.2 }); }); el.scrollLeft = old;
}
function setTheme() { Snd.music(songFor(0), 112); screen === 'map' ? renderMap() : renderHome(); paintBg(); }
const HL = Object.keys(HEROES); let demo = null;
function renderHeroes() {
  $('heroName').querySelector('b').textContent = HEROES[S.hero].name; $('heroName').querySelector('span').textContent = HEROES[S.hero].desc;
  radios($('heroPicks'), HL.map(id => [id, HEROES[id].name]), S.hero, setHero);
  $('heroPicks').querySelectorAll('button').forEach(b => { const g = b.firstElementChild.getContext('2d'); g.canvas.width = 150; g.canvas.height = 150; drawHero(g, b.dataset.id, 70, 136, 37, { t: 1.1, cast: 0, icon: true }); });
}
function setHero(id) { S.hero = id; save(); renderHeroes(); demo = { t: 0 }; Snd.shot(HEROES[id].shot); }
const stepHero = d => setHero(HL[(HL.indexOf(S.hero) + d + HL.length) % HL.length]);
$('hPrev').onclick = () => stepHero(-1); $('hNext').onclick = () => stepHero(1);
$('worlds').onclick = e => { const b = e.target.closest('.lv'); if (b) startLevel(+b.dataset.l); };
$('unlock').onclick = () => { S.open = true; save(); Snd.ready(); renderMap(); };
$('goPlay').onclick = () => { Snd.click(); startLevel(nextLevel()); };
$('goMap').onclick = () => { Snd.click(); show('map'); };
$('goLearn').onclick = () => { Snd.click(); show('learn'); };
$('goTest').onclick = e => { e.target.blur(); Snd.click(); show('test'); };
$('goEndless').onclick = () => {
  Snd.click(); modal(`<h2 id="mTitle">${tr('Sinh tồn')}</h2><p>${tr('Quái ra mãi và nhanh dần, cứ hạ 20 con là gặp một con trùm. 3 mạng, bạn trụ được bao lâu?')}</p>${DIFFS.map(d => S.endless[d.id] ? '<p>' + tt`Kỷ lục ${d.name}: ${nf(S.endless[d.id])} điểm` + '</p>' : '').join('')}`,
    [...DIFFS.map((d, i) => [d.name, 'white', () => { S.diff = i; save(); startLevel(-1); }]), [tr('Đóng'), '', closeModal]]);
};
$('bBack').onclick = () => { Snd.click(); show(screen === 'lesson' ? 'learn' : 'home'); };
function audioBtns() { $('bMusic').classList.toggle('off', !S.music); $('bSfx').classList.toggle('off', !S.sfx); Snd.on.music = S.music; Snd.on.sfx = S.sfx; Snd.apply(); }
$('bMusic').onclick = e => { S.music = !S.music; save(); audioBtns(); e.currentTarget.blur(); };
$('bSfx').onclick = e => { S.sfx = !S.sfx; save(); audioBtns(); e.currentTarget.blur(); };
$('imeX').onclick = () => $('ime').hidden = true;
addEventListener('pointerdown', Snd.init, true);

function modal(html, btns, wait = 0) {
  const card = $('modal').firstElementChild; card.innerHTML = html + '<div class="row"></div>'; const row = card.lastElementChild;
  btns.forEach(([l, c, fn]) => { const b = document.createElement('button'); b.className = 'btn ' + c; b.textContent = l; b.onclick = () => { Snd.click(); fn(); }; row.append(b); });
  $('modal').hidden = false; modalKey = null;
  const me = {}; modalTok = me; setTimeout(() => { if (modalTok === me && !$('modal').hidden) { modalKey = btns[0][2]; row.firstElementChild.focus({ preventScroll: true }); } }, wait);
}
let modalTok = null;
function closeModal() { $('modal').hidden = true; modalKey = null; modalTok = null; }

/* ---------- Nhận phím ---------- */
addEventListener('keydown', e => {
  Snd.init();
  if (/^F\d+$/.test(e.key) || e.metaKey) return;
  if (!$('modal').hidden) { if (e.code === 'Escape' && G?.paused && modalKey) { e.preventDefault(); resume(); } else if (!modalKey) e.preventDefault(); return; }
  const active = screen === 'game' || screen === 'lesson' || screen === 'test';
  if (screen === 'home' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { e.preventDefault(); return stepHero(e.code === 'ArrowLeft' ? -1 : 1); }
  if (!active) { if (e.code === 'Escape' && screen !== 'home') show('home'); return; }
  if (/[^\x00-\x7f]/.test(e.key)) $('ime').hidden = false;
  // vẫn cho dùng Tab/Enter trên các nút khi chưa gõ
  if (screen === 'test' && (e.code === 'Tab' || (document.activeElement?.tagName === 'BUTTON' && /Enter|Space/.test(e.code)))) return;
  if (screen === 'lesson' && (e.code === 'Tab' || (document.activeElement?.tagName === 'BUTTON' && /Enter|Space/.test(e.code)))) return;
  e.preventDefault(); KB[screen].down(e.code, true); if (e.repeat && e.code !== 'Backspace') return;
  if (/^(Shift|Control|Alt|Caps|Meta)/.test(e.code)) return;
  let code = e.code; if (!CODES[code] && CHAR[e.key]) code = CHAR[e.key].code;
  press({ code, ch: CODES[code]?.[e.shiftKey ? 1 : 0], ctrl: e.ctrlKey, alt: e.altKey });
});
addEventListener('keyup', e => { if (e.code.startsWith('Alt')) e.preventDefault(); KB[screen]?.down(e.code, false); });
addEventListener('blur', () => { if (G && !G.over) pause(); });
function press(k) { if (!$('modal').hidden) return; if (screen === 'game') gameKey(k); else if (screen === 'lesson') lessonKey(k); else if (screen === 'test') testKey(k); }

/* ---------- Lõi game ---------- */
const cv = $('cv'), g = cv.getContext('2d'), bg = document.createElement('canvas');
let W = 0, H = 0, dpr = 1, clock = 0, area = { top: 80, bot: 500 };
function layout() {
  dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  area.top = 84; area.bot = H - ($('kbG').hidden || screen !== 'game' ? 24 : $('kbG').offsetHeight + 24); paintBg();
}
function paintBg() { bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d'); b.scale(dpr, dpr); paintScene(b, W, H, scene, themeId()); }
function setScene(w) { scene = w; }  // layout() vẽ lại nền ngay sau đó
addEventListener('resize', layout);
document.fonts?.ready.then(() => layout());

const heroX = () => Math.max(54, Math.min(130, W * .1));
const tileFont = (px, big) => `700 ${px}px "Baloo 2","Trebuchet MS",sans-serif`;

function startLevel(i) {
  const d = DIFFS[S.diff], endless = i < 0;
  const lv = endless ? { w: Math.random() * 5 | 0, name: tr('Sinh tồn'), kind: 'words', set: ALL } : LEVELS[i];
  ev('level_start', { level: endless ? 'endless' : i + 1, difficulty: d.id, boss: !!lv.boss }); show('game'); setScene(lv.w);
  G = {
    i, lv, d, endless, lives: 3, mons: [], fx: [], target: null, score: 0, combo: 0, maxCombo: 0, hits: 0, miss: 0, keys: {}, active: 0, kills: 0, charge: 0,
    left: endless ? Infinity : lv.boss ? Math.ceil(d.count * .5) : d.count, total: 0, bossDue: !!lv.boss, bossAt: 20, gap: 1.2, cast: 0, hurt: 0, shake: 0, over: false, paused: false, id: 0,
    cps: d.wpm * 5 / 60 * (endless ? .9 : 1 + i * .01),
  };
  G.total = G.left; $('kbG').hidden = !(S.kb ?? S.diff < 2); $('bKb').classList.toggle('off', $('kbG').hidden); layout();
  Snd.music(songFor(lv.w), d.bpm); hud(); G.paused = true;
  modal(`<h2 id="mTitle">${endless ? tr('Sinh tồn') : lv.boss ? tt`Trùm: ${lvName(lv)}` : tt`Màn ${i + 1}: ${lvName(lv)}`}</h2><p>${lv.tip || tr('Quái nhanh dần sau mỗi 10 con bị hạ.')}</p>${lv.boss ? '<p>' + tt`Hạ đám lính rồi phá hết ${d.limbs} ${LIMB[bossOf(lv.w).kind]} của trùm. Mỗi cái là một chuỗi phím phải gõ đúng thứ tự. Phá hết thì tung đòn kết liễu!` + '</p>' : '<p>' + tr('Gõ chữ trên đầu quái trước khi nó chạm vào bạn. Gõ sai làm mất chuỗi combo.') + '</p>'}<p>${tr('Đầy thanh bom thì bấm Enter để quét sạch quái. Backspace để đổi mục tiêu.')}</p>`,
    [[tr('Vào trận!'), 'pink', () => { closeModal(); G.paused = false; }], [tr('Quay lại'), 'white', () => show(endless ? 'home' : 'map')]], 150);
}
function pause() {
  if (!G || G.over || G.paused) return; G.paused = true;
  modal(`<h2 id="mTitle">${tr('Tạm dừng')}</h2><p>${tr('Thả lỏng vai, đặt lại ngón trỏ lên F và J.')}</p>`, [[tr('Chơi tiếp'), 'pink', resume], [tr('Chơi lại'), '', () => startLevel(G.i)], [tr('Rời trận'), 'white', () => show(G.endless ? 'home' : 'map')]], 100);
}
function resume() { closeModal(); if (G) G.paused = false; }
$('bPause').onclick = pause;
$('bKb').onclick = e => { S.kb = $('kbG').hidden; save(); $('kbG').hidden = !S.kb; e.currentTarget.classList.toggle('off', !S.kb); e.currentTarget.blur(); layout(); };
$('bomb').onclick = e => { e.currentTarget.blur(); bomb(); };

const remain = m => m.text.slice(m.pos).reduce((s, t) => s + tokWeight(t), 0) + (m.text.length < 3 ? .6 : 0);
function spawn(o = {}) {
  const lanes = Math.max(2, G.d.max), used = new Set(G.mons.map(m => m.lane)), prog = G.endless ? Math.min(1, G.kills / 40) : 1 - G.left / G.total;
  const free = Array.from({ length: lanes }, (_, i) => i).filter(i => !used.has(i)); if (!free.length && !o.mini) return false;
  const taken = new Set(G.mons.map(m => tokId(m.text[m.pos] || m.text[0])));
  let text; for (let k = 0; k < 40; k++) { const t = o.mini ? toks(pick([...(G.lv.set.match(/[a-z]/g))])) : makeText(G.lv, S.lang, prog, 4 + S.diff * 2 + (prog > .5 ? 1 : 0)); if (!taken.has(tokId(t[0]))) { text = t; break; } }
  if (!text) return false;
  const type = o.type || pick(TH().mons.slice(0, Math.min(6, 2 + (G.endless ? 4 : Math.ceil(G.i / 2))))), trait = MON[type].trait;
  const m = { id: G.id++, type, text, pos: 0, lane: o.lane ?? pick(free), x0: o.x0 ?? W + 50, p: 0, mini: o.mini, t: Math.random() * 9, hurt: 0, split: !o.mini && trait === 'split' && G.i !== 0 && Math.random() < .35, hide: trait === 'hide' && S.diff >= 2 && !o.mini };
  setLimit(m, trait === 'fast' && !o.mini ? .85 : 1); G.mons.push(m); return true;
}
const READ = .35; // giây để mắt tìm và đọc mỗi con quái
function setLimit(m, k = 1) { const ahead = G.mons.reduce((s, x) => s + (x === m ? 0 : remain(x)), 0); m.limit = G.d.react * (m.boss ? 1.6 : 1) + (remain(m) * k + ahead) / G.cps + READ * G.mons.length; }
/* Trùm: chặt hết các chi (mỗi chi một chuỗi phím), rồi kết liễu phần đầu */
function spawnBoss() {
  const w = G.lv.w, b = bossOf(w), n = G.d.limbs, lv = G.endless ? { w, kind: 'words', set: ALL } : G.lv;
  G.bossDue = false; G.target = null;
  G.boss = { ...b, lv, n, state: Array(n).fill('idle'), head: bossTexts(lv, S.lang, G.d.head), hp: n + G.d.head, max: n + G.d.head, phase: 'enter', wait: 1.6, t: 0, hurt: 0 };
  G.warn = 2.2; G.shake = .8; G.say = b.name + '!'; Snd.boss(); Snd.roar(); hud();
}
const bossR = () => Math.min(175, (area.bot - area.top) * .33, W * .17), bossX = () => W - bossR() * 1.25, bossY = () => area.bot - 8;
function limbRest(i) { const b = G.boss, R = bossR(), q = (i + .5) / b.n; return [bossX() - R * (1.45 + (i % 3) * .22), area.top + 58 + (bossY() - area.top - 70) * q]; }
function limbTip(m) { const [x, y] = limbRest(m.i), p = m.p, w = Math.sin(m.t * 3 + m.i) * 5; return [x + (heroX() + 58 - x) * p, y + (heroY() - 50 - y) * p ** 3 * .45 + w]; }
const limbRoot = i => { const R = bossR(); return [bossX() - R * .5, bossY() - R * (1.35 - 1.05 * (i + .5) / G.boss.n)]; };
function updateBoss(dt) {
  const b = G.boss; b.t += dt; b.hurt = Math.max(0, b.hurt - dt); if (b.wait > 0) { b.wait -= dt; return; }
  if (b.phase === 'enter') b.phase = 'limbs';
  if (b.phase === 'limbs') {
    const on = G.mons.filter(m => m.limb), idle = b.state.map((s, i) => s === 'idle' ? i : -1).filter(i => i >= 0);
    if (!on.length && !idle.length) { b.phase = 'head'; b.wait = 1; G.warn = 1.4; G.say = tr('Kết liễu nó!'); Snd.roar(); hud(); return; }
    if (idle.length && on.length < G.d.max) {
      const taken = new Set(on.map(m => tokId(m.text[m.pos] || m.text[0]))); let text; for (let k = 0; k < 40 && !text; k++) { const t = limbText(b.lv, S.lang, S.diff); if (!taken.has(tokId(t[0]))) text = t; }
      if (text) { const i = pick(idle); b.state[i] = 'on'; const m = { id: G.id++, limb: true, i, text, pos: 0, p: 0, t: Math.random() * 6, hurt: 0 }; setLimit(m); G.mons.push(m); b.wait = remain(m) / G.cps * .6 + READ; }
    }
  } else if (b.phase === 'head' && !G.mons.length) {
    const m = { id: G.id++, boss: true, texts: b.head, bi: 0, text: b.head[0], pos: 0, x0: bossX(), p: 0, t: 0, hurt: 0 }; setLimit(m); G.mons = [m]; G.target = m; b.rage = true;
  }
}
function chop(m) {
  const b = G.boss, [x, y] = limbTip(m), [ax, ay] = limbRoot(m.i); b.state[m.i] = 'dead'; b.hp--; b.hurt = .35; G.mons = G.mons.filter(q => q !== m); if (G.target === m) G.target = null;
  for (let k = 0; k < 4; k++) burst(x + (ax - x) * k / 3, y + (ay - y) * k / 3, b.c, 9); Snd.chop(); G.shake = .3; const pts = Math.round(200 * (1 + S.diff * .5)); G.score += pts; G.fx.push({ k: 'txt', s: tr('Phập!') + ' +' + pts, x, y: y - 40, t: 0, c: '#2b1a5a' });
}
const laneY = m => m.limb ? limbTip(m)[1] : m.boss ? bossY() : area.top + (area.bot - area.top) * (m.lane + 1) / Math.max(2, G.d.max) - 6;
const monR = m => { const h = (area.bot - area.top) / Math.max(2, G.d.max); return m.limb ? 16 : m.boss ? bossR() : Math.min(50, Math.max(19, h * .31)) * (m.mini ? .7 : 1); };
const monX = m => m.limb ? limbTip(m)[0] : m.x0 + (heroX() + 46 + (m.boss ? monR(m) * .7 : 0) - m.x0) * m.p;
const monCol = m => m.type ? MON[m.type].c : G.boss.c;

function gameKey(k) {
  if (!G || G.over || G.paused) return;
  if (k.code === 'Escape') return pause(); if (k.code === 'Enter') return bomb();
  if (k.code === 'Backspace') { if (G.target && !G.target.boss) { G.target.pos = 0; G.target = null; } return; }
  if (!k.ch || !G.mons.length) return;
  let m = G.target;
  if (!m) { m = G.mons.filter(x => matches(x.text[x.pos], k)).sort((a, b) => a.limit * (1 - a.p) - b.limit * (1 - b.p))[0]; if (m) G.target = m; }
  if (!m || !matches(m.text[m.pos], k)) return wrong(m, k);
  const t = m.text[m.pos]; stat(t.ch, true); m.pos++; G.hits++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.cast = 1;
  const mult = 1 + Math.min(4, G.combo / 15 | 0); G.score += Math.round(10 * tokWeight(t)) * mult;
  if (G.charge < 45 && ++G.charge === 45) Snd.ready();
  const [mx, my] = HEROES[S.hero].muz, hs = heroR() / 50; Snd.key(G.combo); Snd.shot(HEROES[S.hero].shot); G.fx.push({ k: 'bolt', h: S.hero, big: m.pos >= m.text.length, x: heroX() + mx * hs, y: heroY() + my * hs, m, tx: monX(m), ty: laneY(m) - (m.limb ? 0 : monR(m)), t: 0, c: FINGERS[FINGER_OF[t.code]].color }); m.hurt = .12;
  if (m.pos >= m.text.length) finish(m); hud();
}
function stat(ch, ok) { track(ch, ok); const s = G.keys[ch] || (G.keys[ch] = { n: 0, e: 0 }); s.n++; if (!ok) s.e++; }
function wrong(m, k) {
  G.miss++; G.combo = 0; G.charge = Math.max(0, G.charge - 4); Snd.wrong(); KB.game.bad(k.code); const v = m || G.mons.reduce((a, b) => a.p > b.p ? a : b);
  if (m) stat(m.text[m.pos].ch, false); v.p = Math.min(.99, v.p + G.d.pen * (v.boss ? .4 : 1)); v.bad = .25;
  if (G.d.reset && m && !m.boss) m.pos = 0;
  G.fx.push({ k: 'txt', s: tr('Trượt!'), x: monX(v), y: laneY(v) + 38, t: 0, c: '#e8225f' }); hud();
}
function burst(x, y, c, n = 18) { if (calm) n = 5; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(90, 380); G.fx.push({ k: 'bit', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 130, r: rnd(4, 11), c: pick([...c, '#ffd23f', '#fff']), t: 0, star: Math.random() < .4 }); } }
function kill(m) {
  const x = monX(m), y = laneY(m), r = monR(m); burst(x, y - r, monCol(m), m.boss ? 90 : 18); Snd.kill(G.combo / 8 | 0);
  G.mons = G.mons.filter(q => q !== m); if (G.target === m) G.target = null; G.kills++; const pts = Math.round((m.boss ? 1500 : 40 + m.text.length * 10) * (1 + S.diff * .5)); G.score += pts;
  G.fx.push({ k: 'txt', s: tr(pick(['Bùm!', 'Chíu!', 'Tuyệt!', 'Bụp!', 'Ngon!'])) + ' +' + pts, x, y: y - r * 2, t: 0, c: '#2b1a5a' });
  if (m.boss) { G.boss = null; G.shake = 1; Snd.bomb(); if (G.endless) { G.bossAt = G.kills + 20; G.lv.w = (G.lv.w + 1) % 5; setScene(G.lv.w); paintBg(); G.gap = 1.5; } }
  if (G.endless && G.kills >= G.bossAt && !G.boss) G.bossDue = true;
  if (G.endless && G.kills % 10 === 0) { G.cps *= 1.07; G.fx.push({ k: 'txt', s: tr('Nhanh hơn nữa!'), x: W / 2, y: area.top + 60, t: -.6, c: '#e8225f', big: 1 }); }
}
function hitBoss(m) {
  G.boss.hp--; G.boss.hurt = .4; if (++m.bi >= m.texts.length) return kill(m);
  burst(monX(m), laneY(m) - monR(m), monCol(m), 30); Snd.chop(); G.shake = .3; m.text = m.texts[m.bi]; m.pos = 0; m.p = 0; m.x0 = bossX(); m.hurt = .4; setLimit(m);
}
function finish(m) {
  if (m.limb) return chop(m); if (m.boss) return hitBoss(m); const x = monX(m); kill(m);
  if (m.split) for (let i = 0; i < 2; i++) spawn({ mini: true, type: m.type, x0: Math.min(W - 40, Math.max(x, W * .4) + 60 + i * 60), lane: (m.lane + i) % Math.max(2, G.d.max) });
}
function bomb() {
  if (!G || G.over || G.paused || G.charge < 45 || !G.mons.length) return; const cut = G.mons.filter(m => m.limb).slice(0, 2); G.charge = 0; G.shake = .4; Snd.bomb(); G.fx.push({ k: 'ring', x: heroX(), y: heroY() - 40, t: 0 });
  if (cut.length) cut.forEach(chop); else { const head = G.mons.find(m => m.boss); [...G.mons].forEach(m => m.boss ? hitBoss(m) : kill(m)); G.target = G.mons.includes(head) ? head : null; } hud();
}
function bite(m) {
  G.lives--; G.combo = 0; G.hurt = .9; G.shake = .5; Snd.hurt(); burst(heroX(), heroY() - 40, ['#ff3d77', '#ff9ec0'], 20);
  if (m.limb) { m.p = 0; m.pos = 0; if (G.target === m) G.target = null; setLimit(m); G.mons.forEach(q => q.p = Math.max(0, q.p - .2)); }
  else if (m.boss) { m.p = 0; m.pos = 0; m.x0 = bossX(); setLimit(m); }
  else { G.mons = G.mons.filter(q => q !== m); if (G.target === m) G.target = null; G.mons.forEach(q => q.p = Math.max(0, q.p - .2)); }
  hud(); if (G.lives <= 0) end(false);
}
const heroR = () => Math.min(58, (area.bot - area.top) * .15);
const heroY = () => area.top + (area.bot - area.top) * .72;
function hud() {
  if (!G) return; $('lives').innerHTML = [1, 2, 3].map(i => icon('heart', i <= G.lives ? '' : 'gone')).join(''); $('lives').setAttribute('aria-label', tt`Còn ${G.lives} mạng`);
  $('score').textContent = nf(G.score); const b = G.boss, p = $('prog'); p.classList.toggle('boss', !!b);
  const alive = G.mons.filter(m => !m.mini).length;
  p.firstElementChild.style.width = (b ? 100 * b.hp / b.max : G.endless ? 10 * (G.kills % 10) : 100 * (1 - (G.left + alive) / G.total)) + '%';
  p.lastElementChild.textContent = b ? b.phase === 'head' ? tt`${b.name}: kết liễu nó!` : tt`${b.name}: còn ${b.state.filter(x => x !== 'dead').length} ${LIMB[b.kind]}` : G.endless ? G.bossDue ? tt`Đã hạ ${G.kills} quái, trùm sắp tới!` : tt`Đã hạ ${G.kills} quái` : G.lv.boss ? tt`Còn ${G.left + alive} quái rồi tới trùm` : tt`Còn ${G.left + alive} quái`;
  $('bomb').querySelector('b').style.width = G.charge / 45 * 100 + '%'; $('bomb').classList.toggle('rdy', G.charge >= 45);
}
function nextKey() { // phím gợi ý: mục tiêu hiện tại, hoặc quái gần nhất
  const m = G.target || G.mons.filter(m => m.p > .02).sort((a, b) => a.limit * (1 - a.p) - b.limit * (1 - b.p))[0]; const t = m?.text[m.pos]; if (t !== G.lit) { G.lit = t; KB.game.next(t); }
}
function update(dt) {
  if (G.mons.length) G.active += dt; G.gap -= dt;
  if (G.boss) updateBoss(dt); else if (G.endless && G.bossDue) { if (!G.mons.length) spawnBoss(); } else if (G.left > 0) {
    const full = G.mons.length >= G.d.max;
    if (!full && (G.gap <= 0 || (!G.mons.length && G.gap > .35 && G.kills && (G.gap = .35, false)))) { if (spawn()) { G.left--; const m = G.mons[G.mons.length - 1]; G.gap = remain(m) / G.cps * .92 + (S.diff < 2 ? .5 : READ); hud(); } else G.gap = .2; }
  } else if (!G.mons.length) { if (G.bossDue) spawnBoss(); else return end(true); }
  for (const m of [...G.mons]) { m.t += dt; if (G.boss?.phase === 'enter') continue; m.hurt = Math.max(0, m.hurt - dt); m.bad = Math.max(0, (m.bad || 0) - dt); m.p += dt / m.limit; if (m.p >= 1) { bite(m); if (G.over) return; } }
  nextKey();
}
function end(win) {
  G.over = true; const q = G; KB.game.next(null); const acc = q.hits / Math.max(1, q.hits + q.miss), wpm = q.hits / 5 / Math.max(.05, q.active / 60);
  const st = win ? 1 + (q.lives >= 2) + (q.lives === 3 && acc >= .94) : 0, id = q.d.id; let rec = false;
  if (q.endless) { rec = q.score > (S.endless[id] || 0); if (rec) S.endless[id] = q.score; } else if (win) S.stars[id + q.i] = Math.max(st, S.stars[id + q.i] || 0);
  ev(q.endless ? 'endless_end' : win ? 'level_win' : 'level_lose', { level: q.endless ? 'endless' : q.i + 1, difficulty: id, score: q.score, wpm: Math.round(wpm), accuracy: Math.round(acc * 100), stars: st }); save(); win ? Snd.win() : Snd.lose();
  setTimeout(() => {
    if (G !== q) return; if (win) for (let i = 0; i < st; i++) setTimeout(() => G === q && Snd.star(i), 250 + i * 250);
    const title = q.endless ? (rec ? tr('Kỷ lục mới!') : tr('Hết mạng rồi!')) : win ? (q.lv.final ? tr('Bạn đã cứu cả thiên hà!') : tr(pick(['Sạch bóng quái!', 'Quá đỉnh!', 'Thắng rồi!']))) : tr('Quái thắng mất rồi!');
    const again = [tr('Chơi lại'), win ? 'white' : 'pink', () => startLevel(q.i)], back = [q.endless ? tr('Về nhà') : tr('Bản đồ'), 'white', () => show(q.endless ? 'home' : 'map')];
    modal(`<h2 id="mTitle">${title}</h2>${q.endless ? '' : starsHtml(st)}<div class="nums"><div><b>${nf(q.score)}</b>${tr('điểm')}</div><div><b>${nf(wpm)}</b>${tr('từ/phút')}</div><div><b>${nf(acc * 100)}%</b>${tr('chính xác')}</div><div><b>${q.maxCombo}</b>${tr('combo dài nhất')}</div></div>${win || q.endless ? '' : '<p>' + tr('Gõ chậm mà đúng sẽ nhanh hơn gõ vội mà sai. Thử lại nhé!') + '</p>'}${weakHtml(weakKeys(q.keys))}`,
      win && q.i < LEVELS.length - 1 && !q.endless ? [[tr('Màn tiếp'), 'pink', () => startLevel(q.i + 1)], again, back] : [again, back], 700);
    document.querySelectorAll('.card .stars svg').forEach((s, i) => s.style.animationDelay = .25 + i * .25 + 's');
  }, win ? 900 : 700);
}

/* ---------- Vẽ ---------- */
function drawLabel(m, x, y, px, hot) {
  g.font = tileFont(px); g.textBaseline = 'middle'; g.textAlign = 'center';
  const long = m.text.length > 14, pad = px * (long ? .16 : .34), h = px * 1.45;
  const ws = m.text.map(t => Math.max(px * (long ? .55 : .95), g.measureText(t.ch === ' ' ? 'n' : t.label).width + pad * 2)); const tot = ws.reduce((a, b) => a + b, 0) + 12;
  if (tot > W - 24 && px > 11) return drawLabel(m, x, y, px * Math.max(.5, (W - 30) / tot), hot);
  let cx = Math.max(12, Math.min(W - tot - 12, x - tot / 2)); const shk = m.bad ? Math.sin(clock * 80) * 6 : 0; cx += shk;
  rrect(g, cx, y - h / 2 + 5, tot, h, 12, INK); rrect(g, cx, y - h / 2, tot, h, 12, hot ? '#fff' : '#fffbe8'); if (hot) { g.lineWidth = 4; g.strokeStyle = m.bad ? '#ff1f4b' : INK; g.stroke(); }
  const hid = m.hide && m !== G.target && Math.sin(m.t * 2.2) > .35; let u = cx + 6;
  m.text.forEach((t, i) => {
    const w = ws[i], done = i < m.pos, cur = i === m.pos && hot; if (cur) rrect(g, u, y - h / 2 + 4, w, h - 8, 8, FINGERS[FINGER_OF[t.code]].color);
    g.fillStyle = done ? '#b9b0d2' : INK; if (t.ch === ' ') { g.strokeStyle = done ? '#b9b0d2' : '#7a6ca6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(u + w * .22, y + px * .12); g.lineTo(u + w * .22, y + px * .32); g.lineTo(u + w * .78, y + px * .32); g.lineTo(u + w * .78, y + px * .12); g.stroke(); }
    else g.fillText(hid ? '?' : t.label, u + w / 2, y + px * .09); u += w;
  });
}
function drawGame(dt) {
  G.hurt = Math.max(0, G.hurt - dt); G.cast = Math.max(0, G.cast - dt * 6);
  drawHero(g, S.hero, heroX(), heroY(), heroR(), { t: clock, cast: G.cast, hurt: G.hurt, theme: themeId() });
  if (G.boss) drawBossScene();
  const ms = [...G.mons].sort((a, b) => laneY(a) - laneY(b));
  for (const m of ms) if (m.type) drawMon(g, m.type, monX(m), laneY(m), monR(m), { t: m.t, hurt: m.hurt > 0 });
  for (const f of G.fx) if (f.k === 'bolt') { f.t += dt; f.dead = drawShot(g, f); }
  for (const m of ms.sort((a, b) => (a === G.target) - (b === G.target))) {
    const x = monX(m), r = monR(m), lh = (area.bot - area.top) / Math.max(2, G.d.max), px = m.boss ? Math.min(38, Math.max(20, W / 34)) : m.limb ? Math.max(17, Math.min(27, (area.bot - area.top) / G.boss.n * .36)) : Math.max(17, Math.min(30, lh * .23));
    const y = m.boss ? area.top + px * 1.1 : m.limb ? laneY(m) - px * 1.25 : laneY(m) - r * 2.15 - px * .55; drawLabel(m, m.boss ? W / 2 : x, y, px, m === G.target);
    const bw = m.boss ? Math.min(W * .6, 520) : m.limb ? 74 : r * 2, bx = m.boss ? W / 2 - bw / 2 : x - bw / 2, by = m.boss ? y + px * 1.15 : m.limb ? y + px * .82 : laneY(m) + 1, k = Math.max(0, 1 - m.p);
    rrect(g, bx - 2, by - 2, bw + 4, m.boss ? 16 : 11, 8, INK); rrect(g, bx, by, bw, m.boss ? 12 : 7, 6, '#fff'); if (k > .02) rrect(g, bx, by, bw * k, m.boss ? 12 : 7, 6, k > .5 ? '#3ddc84' : k > .25 ? '#ffb400' : '#ff1f4b');
  }
  for (const f of G.fx) {
    if (f.k === 'bolt') continue;
    f.t += dt;
    if (f.k === 'bit') { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; g.globalAlpha = Math.max(0, 1 - f.t / .8); f.star ? star(g, f.x, f.y, f.r * 1.3, f.c, f.t * 8) : circ(g, f.x, f.y, f.r, f.c); g.globalAlpha = 1; f.dead = f.t > .8; }
    else if (f.k === 'ring') { ['#ff5d8f', '#ffd60a', '#3ddc84', '#25cdf0', '#7c4dff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 16; g.globalAlpha = Math.max(0, 1 - f.t / .7); g.beginPath(); g.arc(f.x, f.y, Math.max(0, f.t * W * 1.7 - i * 17), 0, TAU); g.stroke(); }); g.globalAlpha = 1; f.dead = f.t > .7; }
    else { const px = f.big ? 46 : 24; g.font = `800 ${px}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.globalAlpha = Math.max(0, Math.min(1, 2 - f.t * 2)); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#fff'; const x = Math.max(80, Math.min(W - 80, f.x)), y = f.y - Math.max(0, f.t) * 50; g.strokeText(f.s, x, y); g.fillStyle = f.c; g.fillText(f.s, x, y); g.globalAlpha = 1; f.dead = f.t > 1; }
  }
  G.fx = G.fx.filter(f => !f.dead);
  if (G.combo >= 5) { const mult = 1 + Math.min(4, G.combo / 15 | 0); g.textAlign = 'left'; g.font = `800 ${28 + G.cast * 6}px "Baloo 2",sans-serif`; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = '#ffd23f'; const s = `Combo ${G.combo}` + (mult > 1 ? `  ×${mult}` : ''); g.strokeText(s, 20, area.top + 24); g.fillText(s, 20, area.top + 24); }
  if (G.warn > 0) { G.warn -= dt; g.textAlign = 'center'; g.font = `800 ${Math.min(76, W / 11)}px "Baloo 2",sans-serif`; g.globalAlpha = Math.min(1, G.warn); g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = '#ffd23f'; const y = area.top + (area.bot - area.top) * .45; g.strokeText(G.say, W / 2, y); g.fillText(G.say, W / 2, y); g.globalAlpha = 1; }
}
function drawBossScene() {
  const b = G.boss, R = bossR(), head = G.mons.find(m => m.boss), inn = b.phase === 'enter' ? Math.max(0, b.wait / 1.6) ** 2 : 0, x = head ? monX(head) : bossX() + inn * W * .4, y = bossY(), dx = x - bossX();
  const limb = (i, tx, ty, hurt) => { const [ax, ay] = limbRoot(i); drawLimb(g, b.kind, ax + dx, ay, tx, ty, R, { ...b, t: b.t, i, hurt }); };
  if (!head) b.state.forEach((s, i) => { if (s === 'idle') { const [rx, ry] = limbRest(i); limb(i, rx + dx + R * .5 + Math.sin(b.t * 2 + i) * 9, ry + Math.cos(b.t * 2.3 + i) * 9); } });
  drawBoss(g, b.kind, x, y, R, { ...b, t: b.t, hurt: b.hurt > 0 });
  b.state.forEach((s, i) => { if (s === 'dead') { const [ax, ay] = limbRoot(i); drawStump(g, ax + dx, ay, R, b.c, i); } });
  G.mons.filter(m => m.limb).sort((a, c) => (a === G.target) - (c === G.target)).forEach(m => limb(m.i, ...limbTip(m), m.hurt > 0));
}
function drawHome(dt) {
  const wide = W > 1060, y = wide ? H - 158 : H - 196, r = Math.min(66, Math.max(30, Math.min(W * .046, H * .075))), hx = wide ? 175 : W * .24, hr = wide ? r * 1.22 : r * 1.12;
  demo ||= { t: -1.2 }; demo.t += dt; if (demo.t > 2.6) demo.t = 0; const h = HEROES[S.hero], cast = demo.t < 0 ? 0 : Math.max(0, 1 - demo.t * 3.2), by = wide ? H * .93 : y;
  if (wide) bossArt(g, bossOf(0), W * .86, by + 4, Math.min(W * .1, H * .19), 8, clock);
  const n = wide ? 4 : 2, px = i => W * (wide ? .345 + i * .115 : .58 + i * .25) + Math.sin(clock * .8 + i * 2) * 8, hit = demo.t > h.dur && demo.t < h.dur + .3;
  TH().mons.slice(0, n).forEach((t, i) => drawMon(g, t, px(i), by + (i % 2 ? -r * .35 : r * .1), r * (i % 2 ? .85 : 1), { t: clock + i * 1.7, hurt: hit && i === 0 }));
  drawHero(g, S.hero, hx, y, hr, { t: clock, cast });
  if (demo.t >= 0 && demo.t <= h.dur) drawShot(g, { h: S.hero, x: hx + h.muz[0] * hr / 50, y: y + h.muz[1] * hr / 50, tx: px(0), ty: by - r, t: demo.t, c: '#ff5d8f', big: true });
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt; if (screen !== 'home' && screen !== 'game') return;
  if (G && !G.paused && !G.over) update(dt);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (G?.shake > 0) { G.shake -= dt; if (!calm) g.translate(rnd(-9, 9) * G.shake * 2, rnd(-9, 9) * G.shake * 2); }
  if (!['ocean', 'forest'].includes(themeId())) for (let i = 0; i < 4; i++) { const s = .7 + i % 3 * .3; cloud(g, ((i * .31 * W + clock * (calm ? 0 : 9 + i * 4)) % (W + 240)) - 160, H * (.07 + i % 3 * .085) + 20, s, scene > 2 || themeId() === 'halloween' ? '#ffffff70' : '#ffffffd9'); }
  ambient(g, W, H, calm ? 1 : clock, themeId());
  if (screen === 'home') drawHome(dt); else if (G) drawGame(dt);
}

/* ---------- Bài học đặt tay ---------- */
function renderLessons() {
  renderFingerPick(); const weak = weakKeys(S.keys), chips = l => `<span class="ks">${l.map(c => `<i style="--f:${FINGERS[FINGER_OF[CHAR[c].code]].color}">${esc(c)}</i>`).join('')}</span>`;
  $('lessons').innerHTML = LESSONS.map((l, i) => `<button class="les" data-i="${i}"><span>${i + 1}. ${l.name}</span>${chips([...l.set])}<small>${S.lessons[i] ? tt`Tốt nhất: ${S.lessons[i]}% chính xác` : tr('Chưa học')}</small></button>`).join('')
    + (weak.length >= 2 ? `<button class="les" data-i="-1"><span>${tr('Luyện phím hay sai của bạn')}</span>${chips(weak)}<small>${tr('Tự cập nhật theo các trận đã chơi')}</small></button>` : '');
}
/* Luyện theo ngón: chỉ gõ các phím do ngón đã chọn phụ trách */
const FP = new Set(), FP_PRE = [['Hai ngón trỏ', [3, 4]], ['Hai ngón giữa', [2, 5]], ['Áp út và út', [0, 1, 6, 7]], ['Tay trái', [0, 1, 2, 3]], ['Tay phải', [4, 5, 6, 7]]];
const fingerKeys = (fs, num) => Object.keys(CODES).filter(c => fs.has(FINGER_OF[c]) && (/^Key/.test(c) || ['Semicolon', 'Comma', 'Period', 'Slash'].includes(c) || (num && /^Digit/.test(c)))).map(c => CODES[c][0]);
let CUSTOM = null;
function renderFingerPick() {
  const keys = fingerKeys(FP, $('fpNum').checked), same = a => a.length === FP.size && a.every(f => FP.has(f));
  $('fpPre').innerHTML = FP_PRE.map(([n, a], i) => `<button class="btn white" data-p="${i}" aria-pressed="${same(a)}">${tr(n)}</button>`).join('');
  $('fpBtns').innerHTML = FINGERS.slice(0, 8).map((f, i) => `<button class="fb" data-f="${i}" style="--f:${f.color}" aria-pressed="${FP.has(i)}"><b>${esc(f.name)}</b><small>${fingerKeys(new Set([i]), $('fpNum').checked).map(c => c.toUpperCase()).join(' ')}</small></button>`).join('');
  $('fpKeys').innerHTML = keys.map(c => `<i style="--f:${FINGERS[FINGER_OF[CHAR[c].code]].color}">${esc(c)}</i>`).join(''); $('fpGo').disabled = keys.length < 2;
}
$('fp').onclick = e => {
  const f = e.target.closest('[data-f]'), p = e.target.closest('[data-p]'), go = e.target.closest('#fpGo');
  if (f) { Snd.click(); const i = +f.dataset.f; FP.has(i) ? FP.delete(i) : FP.add(i); renderFingerPick(); }
  else if (p) { Snd.click(); const a = FP_PRE[p.dataset.p][1]; const same = a.length === FP.size && a.every(x => FP.has(x)); FP.clear(); if (!same) a.forEach(x => FP.add(x)); renderFingerPick(); }
  else if (go && !go.disabled) {
    Snd.click(); const set = fingerKeys(FP, $('fpNum').checked).join(''), names = [...FP].map(i => FINGERS[i].name).join(', ');
    ev('finger_practice_start', { fingers: [...FP].sort().join('+'), keys: set.length }); CUSTOM = { name: tt`Luyện ngón: ${names}`, set, n: 36, text: tt`Chỉ các phím của ngón ${names}. Gõ chậm, nhìn màn hình, đừng nhìn tay.` }; startLesson(-2);
  }
};
$('fpNum').onchange = renderFingerPick;
$('lessons').onclick = e => { const b = e.target.closest('.les'); if (b) { Snd.click(); startLesson(+b.dataset.i); } };
function startLesson(i) {
  const l = i === -2 && CUSTOM ? CUSTOM : i < 0 ? { name: tr('Luyện phím hay sai'), set: weakKeys(S.keys).join(''), n: 30, text: tr('Gõ thật chậm và đúng ngón. Tốc độ sẽ tự đến sau.') } : LESSONS[i];
  ev('lesson_start', { lesson: i === -2 ? 'finger_custom' : i < 0 ? 'weak_keys' : i + 1 }); show('lesson'); const set = [...l.set]; let seq = '', prev = '';
  while (seq.length < l.n) { let c = seq.length < set.length ? set[seq.length] : pick(set); if (c === prev && Math.random() < .7) continue; if (l.space && seq.length % 6 === 5) c = ' '; seq += prev = c; }
  L = { i, l, seq: toks(seq), pos: 0, miss: 0, keys: {}, t0: 0 }; $('lsName').textContent = l.name; $('lsText').textContent = l.text;
  KB.lesson.only(new Set(set.map(c => CHAR[c].code).concat(l.space ? 'Space' : [], set.some(c => CHAR[c].shift) ? ['ShiftLeft', 'ShiftRight'] : []))); drawStrip();
  document.activeElement?.blur();
}
function drawStrip() {
  const n = innerWidth < 640 ? 2 : 6, a = L.pos - n; $('strip').innerHTML = Array.from({ length: n * 2 + 1 }, (_, i) => { const t = L.seq[a + i], c = a + i < L.pos ? 'done' : a + i === L.pos ? 'cur' : ''; return `<span class="${c}" style="${t ? '' : 'visibility:hidden'}">${t ? t.ch === ' ' ? `<small style="font-size:14px">${tr('cách')}</small>` : esc(t.ch) : ''}</span>`; }).join('');
  const names = fingersFor(KB.lesson.next(L.seq[L.pos])); $('lsHint').textContent = !names.length ? '' : names[1] ? tt`Dùng ngón ${names[0]}, giữ Shift bằng ngón ${names[1]} (${L.pos + 1}/${L.seq.length})` : tt`Dùng ngón ${names[0]} (${L.pos + 1}/${L.seq.length})`;
}
function lessonKey(k) {
  if (k.code === 'Escape') return show('learn'); if (!k.ch || !L || L.pos >= L.seq.length) return; const t = L.seq[L.pos]; L.t0 ||= performance.now();
  const s = L.keys[t.ch] || (L.keys[t.ch] = { n: 0, e: 0 }); s.n++;
  if (!matches(t, k)) { L.miss++; s.e++; track(t.ch, false); Snd.wrong(); KB.lesson.bad(k.code); const c = $('strip').querySelector('.cur'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); return; }
  track(t.ch, true); Snd.key(L.pos); L.pos++; drawStrip(); if (L.pos < L.seq.length) return;
  const q = L, acc = Math.round(100 * q.seq.length / (q.seq.length + q.miss)), wpm = (q.seq.length - 1) / 5 / ((performance.now() - q.t0) / 60000), ok = acc >= 90; ev('lesson_done', { lesson: q.i === -2 ? 'finger_custom' : q.i < 0 ? 'weak_keys' : q.i + 1, accuracy: acc, wpm: Math.round(wpm), passed: ok }); if (q.i >= 0) S.lessons[q.i] = Math.max(acc, S.lessons[q.i] || 0); save(); ok ? Snd.win() : Snd.ready();
  const next = q.i >= 0 && q.i < LESSONS.length - 1 ? [tr('Bài tiếp'), 'pink', () => startLesson(q.i + 1)] : [tr('Ra trận diệt quái'), 'pink', () => show('map')], again = [tr('Luyện lại'), '', () => startLesson(q.i)];
  modal(`<h2 id="mTitle">${ok ? tr('Ngón tay siêu dẻo!') : tr('Gần được rồi!')}</h2><div class="nums"><div><b>${acc}%</b>${tr('chính xác')}</div><div><b>${nf(wpm)}</b>${tr('từ/phút')}</div></div>${ok ? '' : '<p>' + tr('Cần 90% chính xác. Gõ chậm lại một chút nhé.') + '</p>'}${weakHtml(weakKeys(q.keys))}`, [...(ok ? [next, again] : [again, next]), [tr('Danh sách bài'), 'white', () => show('learn')]], 500);
}

/* ---------- Đo tốc độ ---------- */
function newTest() {
  seg($('durs'), [[30, tr('30 giây')], [60, tr('1 phút')], [120, tr('2 phút')]], S.dur, v => { S.dur = v; save(); newTest(); }); langSeg(newTest);
  const ws = []; const src = pool(S.lang, ALL).filter(w => w.length < 10); while (ws.length < S.dur * 4) { const w = pick(src); if (w !== ws[ws.length - 1]) ws.push(w); }
  const text = ws.join(' '); T = { text, pos: 0, st: [], hits: 0, miss: 0, t0: 0, keys: {}, log: [], dur: S.dur };
  $('wordsIn').innerHTML = ws.map(w => `<span class="w">${[...w].map(c => `<span>${c}</span>`).join('')}<span> </span></span>`).join(''); $('wordsIn').style.transform = '';
  T.el = $('wordsIn').querySelectorAll('.w>span'); T.el[0].className = 'cur'; $('tTime').textContent = S.dur; $('tWpm').textContent = 0; $('tAcc').textContent = '100%'; KB.test.next(tok(text[0]));
}
const tWpm = s => T.st.filter(Boolean).length / 5 / (s / 60);
function testKey(k) {
  if (!T || T.done) return; if (k.code === 'Escape') return T.t0 ? newTest() : show('home');
  if (k.code === 'Backspace') { if (T.pos) { T.el[T.pos].className = ''; T.pos--; T.st.pop(); T.el[T.pos].className = 'cur'; KB.test.next(tok(T.text[T.pos])); } return; }
  if (!k.ch || k.ctrl || k.alt) return; if (!T.t0) { T.t0 = performance.now(); const q = T; q.iv = setInterval(() => T === q && !q.done ? tickTest() : clearInterval(q.iv), 200); }
  const c = T.text[T.pos], ok = k.ch === c; track(c, ok); const s = T.keys[c] || (T.keys[c] = { n: 0, e: 0 }); s.n++; if (ok) { T.hits++; Snd.key(T.hits); } else { s.e++; T.miss++; Snd.wrong(); KB.test.bad(k.code); }
  T.el[T.pos].className = ok ? 'ok' : 'no'; T.st.push(ok); T.pos++; if (T.pos >= T.text.length) return endTest(); const e = T.el[T.pos]; e.className = 'cur'; KB.test.next(tok(T.text[T.pos]));
  const lh = parseFloat(getComputedStyle($('words')).lineHeight), line = Math.round((e.parentNode.offsetTop - T.el[0].parentNode.offsetTop) / lh); $('wordsIn').style.transform = `translateY(${-Math.max(0, line - 1) * lh}px)`;
}
function tickTest() {
  const s = (performance.now() - T.t0) / 1000; $('tTime').textContent = Math.max(0, Math.ceil(T.dur - s));
  if (s > 1.5) $('tWpm').textContent = nf(tWpm(s)); $('tAcc').textContent = nf(100 * T.hits / Math.max(1, T.hits + T.miss)) + '%';
  if (s > 2 && s - (T.log.at(-1)?.[0] || 0) >= T.dur / 30) T.log.push([s, tWpm(s)]); if (s >= T.dur) endTest();
}
function endTest() {
  const q = T; q.done = true; clearInterval(q.iv); const s = Math.min(q.dur, (performance.now() - q.t0) / 1000), wpm = Math.round(tWpm(s)), acc = q.hits / Math.max(1, q.hits + q.miss), key = S.lang + q.dur, old = S.best[key] || 0, rec = wpm > old; if (rec) S.best[key] = wpm; save(); Snd.win(); ev('speed_test_done', { duration: q.dur, lang: S.lang, wpm, accuracy: Math.round(acc * 100) });
  const rank = wpm < 15 ? tr('Rùa con tập gõ') : wpm < 30 ? tr('Thỏ chăm chỉ') : wpm < 45 ? tr('Cáo nhanh tay') : wpm < 65 ? tr('Báo săn bàn phím') : wpm < 90 ? tr('Rồng gõ lửa') : tr('Thần gõ phím'), df = wpm < 15 ? 0 : wpm < 26 ? 1 : wpm < 40 ? 2 : 3;
  const L0 = q.log, mx = Math.max(10, ...L0.map(p => p[1])) * 1.15, pt = L0.map(([x, y]) => [34 + x / q.dur * 460, 104 - y / mx * 92]);
  const chart = pt.length > 2 ? `<svg class="chart" viewBox="0 0 500 130" role="img" aria-label="${tr('Tốc độ theo thời gian')}"><path d="M34 104H494" stroke="#2b1a5a" stroke-width="2"/><path d="M${pt[0][0]} 104L${pt.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}L${pt.at(-1)[0]} 104Z" fill="#ffd6e3"/><path d="M${pt.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#e8225f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g font-size="15" fill="#2b1a5a"><text x="28" y="108" text-anchor="end">0</text><text x="28" y="20" text-anchor="end">${nf(mx * 84 / 92)}</text><text x="34" y="125">${tt`${0} giây`}</text><text x="494" y="125" text-anchor="end">${tt`${q.dur} giây`}</text></g></svg>` : '';
  modal(`<h2 id="mTitle">${rank}</h2><div class="nums"><div><b>${wpm}</b>${tr('từ/phút')}</div><div><b>${nf(acc * 100)}%</b>${tr('chính xác')}</div><div><b>${nf(wpm * 5)}</b>${tr('ký tự/phút')}</div></div><p>${rec ? tr('Kỷ lục mới của bạn!') : tt`Kỷ lục của bạn: ${old} từ/phút`}</p>${chart}${weakHtml(weakKeys(q.keys))}<p style="margin-top:10px">${tt`Độ khó hợp với bạn: ${DIFFS[df].name}`}</p>`,
    [[tt`Diệt quái ở mức ${DIFFS[df].name}`, 'pink', () => { S.diff = df; save(); show('map'); }], [tr('Đo lại'), '', () => { closeModal(); newTest(); }], [tr('Về nhà'), 'white', () => show('home')]], 1200);
}

function langBtn() { $('bLang').querySelectorAll('span').forEach(e => e.classList.toggle('on', e.dataset.l === UI)); }
$('bLang').onclick = e => { e.currentTarget.blur(); Snd.click(); S.ui = S.lang = UI === 'vi' ? 'en' : 'vi'; save(); setUI(S.ui); langBtn(); screen === 'lesson' && L ? startLesson(L.i) : show(screen); };
localizeStatic(); setUI(S.ui); langBtn(); audioBtns(); { const m = new URLSearchParams(location.search).get('m'); show(['learn', 'test', 'map'].includes(m) ? m : 'home'); } requestAnimationFrame(frame);
