'use strict';
/* Âm thanh tổng hợp hoàn toàn bằng WebAudio, không cần file */
const Snd = (() => {
  let ac, master, mus, fx, noiseBuf, timer, step = 0, next = 0, bpm = 112, song = 0;
  const on = { music: true, sfx: true };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); fx = ac.createGain(); mus.connect(master); fx.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    apply(); next = ac.currentTime + .1; timer = setInterval(tick, 40);
  }
  function apply() { if (ac) { mus.gain.value = on.music ? .32 : 0; fx.gain.value = on.sfx ? .75 : 0; } }
  function tone(f, t, len, { type = 'triangle', vol = .3, to, out = fx } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function noise(t, len, vol, freq, out = fx, type = 'highpass') {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
  }
  // Mỗi bài: hợp âm gốc theo ô nhịp + giai điệu 32 bước (null = nghỉ)
  const _ = null, SONGS = [
    { bass: [48, 53, 55, 48], mel: [72, _, 76, _, 79, _, 76, 77, 81, _, 79, _, 77, _, 76, _, 74, _, 77, _, 79, 81, 83, _, 84, _, 79, _, 76, 74, 72, _] },
    { bass: [45, 53, 48, 55], mel: [69, 72, 76, _, 81, _, 76, _, 77, _, 76, 74, 72, _, 74, _, 76, _, 79, 76, 84, _, 79, _, 83, 81, 79, _, 74, _, 71, _] },
    { bass: [40, 48, 45, 47], mel: [76, _, 76, 79, 83, _, 79, _, 84, 83, 79, _, 76, _, 74, 76, 81, _, 81, 79, 76, _, 72, _, 75, _, 78, _, 83, 81, 78, 75] },
    { bass: [45, 45, 41, 40], mel: [69, _, 72, _, 76, _, 75, _, 76, _, 72, _, 69, _, 68, _, 65, _, 69, _, 72, _, 71, 69, 68, _, 71, _, 76, _, 75, 76] }, // Halloween
    { bass: [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48], mel: [76, _, 76, _, 76, _, _, _, 76, _, 76, _, 76, _, _, _, 76, _, 79, _, 72, _, _, 74, 76, _, _, _, _, _, _, _, 77, _, 77, _, 77, _, _, 77, 77, _, 76, _, 76, _, 76, 76, 76, _, 74, _, 74, _, 76, _, 74, _, _, _, 79, _, _, _, 76, _, 76, _, 76, _, _, _, 76, _, 76, _, 76, _, _, _, 76, _, 79, _, 72, _, _, 74, 76, _, _, _, _, _, _, _, 77, _, 77, _, 77, _, _, 77, 77, _, 76, _, 76, _, 76, 76, 79, _, 79, _, 77, _, 74, _, 72, _, _, _, _, _, _, _] }, // Jingle Bells (phạm vi công cộng)
    { bass: [48, 45, 53, 55], mel: [79, 81, 84, _, 81, 79, 76, _, 72, 74, 76, _, 79, _, 76, _, 81, _, 84, 86, 84, 81, 79, _, 74, 76, 79, 76, 74, _, 79, _] }, // Tết, ngũ cung
    { bass: [53, 50, 46, 48], mel: [81, _, _, 84, _, _, 77, _, 81, _, _, 77, _, _, 74, _, 82, _, _, 81, _, 77, 74, _, 79, _, _, 76, _, 79, 84, _] }, // Đại dương
    { bass: [38, 38, 46, 45], mel: [62, _, 65, _, 69, _, _, 68, 69, _, 65, _, 62, _, _, _, 70, _, 69, _, 65, _, 62, _, 61, _, 64, _, 69, _, 67, 64] }, // Rừng sâu
    { bass: [45, 45, 53, 55], mel: [69, 69, 69, _, 72, _, 69, _, 76, _, 74, 72, 71, _, 69, _, 77, _, 77, 76, 74, _, 72, _, 74, 74, 76, _, 71, _, 68, _] }, // Hành khúc
  ];
  function tick() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    const len = 60 / bpm / 2;
    while (next < ac.currentTime + .15) {
      if (on.music) {
        const s = SONGS[song], i = step % s.mel.length, b = s.bass[(i >> 3) % s.bass.length], m = s.mel[i];
        if (i % 2 === 0) tone(hz(b - (i % 4 ? 0 : 12)), next, len * 1.5, { type: 'square', vol: .16, out: mus });
        else [12, 16, 19].forEach(k => tone(hz(b + (k === 16 && [38, 45, 40, 47, 50].includes(b) ? 15 : k)), next, .09, { vol: .11, out: mus }));
        if (m) { tone(hz(m), next, len * 1.7, { type: 'triangle', vol: .4, out: mus }); tone(hz(m + 12), next, len * .7, { type: 'sine', vol: .1, out: mus }); }
        if (i % 4 === 0) tone(150, next, .13, { type: 'sine', vol: .6, to: 45, out: mus });
        if (i % 4 === 2) noise(next, .1, .2, 1800, mus);
        noise(next, .03, .08, 7000, mus);
      }
      next += len; step++;
    }
  }
  const PENTA = [0, 2, 4, 7, 9];
  const play = fn => (...a) => { if (ac && on.sfx) fn(ac.currentTime, ...a); };
  return {
    init, on, apply,
    music(i, b) { if (song !== i) step = 0; song = i; bpm = b; },
    key: play((t, n = 0) => { const k = n % 15; tone(hz(72 + PENTA[k % 5] + 12 * (k / 5 | 0)), t, .12, { vol: .28 }); noise(t, .02, .1, 4000); }),
    shot: play((t, k) => ({
      star: () => tone(1500, t, .1, { type: 'sine', vol: .1, to: 2600 }),
      shell: () => { tone(150, t, .16, { type: 'sine', vol: .5, to: 45 }); noise(t, .09, .22, 600, fx, 'lowpass'); },
      arrow: () => { tone(520, t, .07, { vol: .2, to: 180 }); noise(t + .02, .09, .13, 3500); },
      ball: () => { tone(210, t, .1, { type: 'sine', vol: .5, to: 80 }); noise(t, .03, .2, 1500); },
      beam: () => { tone(260, t, .22, { type: 'sawtooth', vol: .13, to: 900 }); tone(130, t, .22, { type: 'square', vol: .08, to: 420 }); },
      fire: () => noise(t, .24, .3, 900, fx, 'lowpass'),
    })[k]()),
    wrong: play(t => { tone(210, t, .2, { type: 'sawtooth', vol: .2, to: 90 }); tone(150, t + .05, .2, { type: 'square', vol: .12, to: 70 }); }),
    kill: play((t, c = 0) => { tone(300, t, .13, { type: 'sine', vol: .5, to: 1300 }); noise(t, .16, .22, 900); [0, 4, 7].forEach((k, i) => tone(hz(76 + k + Math.min(c, 8)), t + .06 + i * .05, .14, { type: 'square', vol: .1 })); }),
    hurt: play(t => { tone(500, t, .5, { type: 'sawtooth', vol: .25, to: 70 }); noise(t, .3, .35, 500, fx, 'lowpass'); [64, 60, 55].forEach((m, i) => tone(hz(m), t + .15 + i * .12, .2, { type: 'square', vol: .14 })); }),
    bomb: play(t => { tone(180, t, .8, { type: 'sine', vol: .8, to: 30 }); noise(t, .5, .5, 700, fx, 'lowpass'); for (let i = 0; i < 12; i++) tone(hz(72 + PENTA[i % 5] + 12 * (i / 5 | 0)), t + i * .035, .2, { vol: .2 }); }),
    ready: play(t => [79, 84, 88].forEach((m, i) => tone(hz(m), t + i * .07, .25, { vol: .25 }))),
    click: play(t => tone(620, t, .07, { type: 'square', vol: .12, to: 900 })),
    boss: play(t => [40, 40, 41, 40].forEach((m, i) => tone(hz(m), t + i * .22, .25, { type: 'sawtooth', vol: .28 }))),
    chop: play(t => { noise(t, .12, .4, 2500); tone(700, t, .3, { type: 'sawtooth', vol: .3, to: 60 }); [76, 79, 83, 88].forEach((m, i) => tone(hz(m), t + .08 + i * .05, .16, { type: 'square', vol: .12 })); }),
    roar: play(t => { tone(130, t, 1, { type: 'sawtooth', vol: .5, to: 38 }); tone(97, t, 1, { type: 'square', vol: .25, to: 30 }); noise(t, .9, .5, 420, fx, 'lowpass'); }),
    win: play(t => [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => { tone(hz(m), t + i * .11, .3, { type: 'square', vol: .16 }); tone(hz(m - 12), t + i * .11, .3, { vol: .22 }); })),
    lose: play(t => [67, 66, 65, 64].forEach((m, i) => tone(hz(m), t + i * .24, i === 3 ? .8 : .24, { type: 'triangle', vol: .32, to: i === 3 ? hz(58) : undefined }))),
    star: play((t, i) => tone(hz(84 + i * 4), t, .35, { vol: .4 })),
  };
})();
