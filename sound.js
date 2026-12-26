// Music and small sounds, played by a few oscillators. Each creature has a tune: numbers are steps of its scale, '-' holds, '.' rests
const SCALE = { minor: [0, 2, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], dor: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], sand: [0, 1, 4, 5, 7, 8, 10], five: [0, 3, 5, 7, 10] };
const TUNE = {
  gaol: { bpm: 60, sc: 'minor', root: 45, w: 'triangle', tail: 1.8, mel: '0 - - . 2 - 1 - 0 - - . -1 - - . 0 - - . 3 - 2 - 1 - 0 -1 0 - - .', bass: '0 - . . 0 - . . -2 - . . -2 - . . -3 - . . -3 - . . 4 - . . 0 - . .' },
  up: { bpm: 84, sc: 'major', root: 72, w: 'sine', tail: 2.8, mel: '0 2 4 7 - 4 - . 5 4 2 4 - - - . 3 5 7 9 - 7 - 5 4 - 2 - 0 - - .', bass: '0 - 4 - 2 - 4 - 3 - 5 - 0 - 4 - 3 - 5 - 1 - 3 - 4 - 4 - 0 - 0 -' },
  mid: { bpm: 100, sc: 'major', root: 65, w: 'triangle', tail: .5, mel: '4 . 4 5 4 . 2 . 0 . 2 . 4 - - . 5 . 5 6 5 . 3 . 1 . 3 . 2 - - .', bass: '0 . 4 . 2 . 4 . 0 . 4 . 2 . 4 . 1 . 5 . 3 . 5 . 4 . 1 . 0 . 4 .' },
  down: { bpm: 116, sc: 'harm', root: 50, w: 'square', tail: .4, mel: '0 0 . 3 2 . 1 0 4 . 3 . 2 - . . 0 0 . 3 4 . 5 4 6 . 4 . 7 - . .', bass: '0 . 0 . 0 . 4 . 0 . 0 . 0 . 4 . 3 . 3 . 3 . 0 . 4 . 4 . 0 . 0 .' },
  vampire: { bpm: 96, sc: 'harm', root: 57, w: 'triangle', tail: 1.6, mel: '4 - 2 0 1 - 2 - 0 - . 4 5 - 4 - 7 - 6 4 5 - 4 2 1 - 2 1 0 - - .', bass: '0 . 2 4 0 . 2 4 5 . 7 9 4 . 6 8 0 . 2 4 5 . 7 9 4 . 6 8 0 . 0 .' },
  werewolf: { bpm: 124, sc: 'five', root: 52, w: 'sawtooth', tail: .5, mel: '0 0 2 . 3 2 0 . 0 0 2 3 5 - 3 . 5 5 3 . 2 3 0 . 2 0 -1 0 0 - . .', bass: '0 . . 0 . . 0 . 0 . . 0 . . 0 . 2 . . 2 . . 2 . -1 . . -1 0 . 0 .' },
  witch: { bpm: 112, sc: 'dor', root: 60, w: 'square', tail: .7, mel: '4 . 3 . 2 3 4 . 6 . 5 . 4 - . . 4 . 3 . 2 1 0 . 1 2 1 -1 0 - . .', bass: '0 . 4 . 0 . 4 . 3 . 7 . 3 . 7 . 0 . 4 . 0 . 4 . -1 . 3 . 0 . 0 .' },
  ghost: { bpm: 66, sc: 'minor', root: 64, w: 'sine', tail: 3, mel: '4 - - - 2 - - - 3 - - 1 0 - - - 2 - - - 4 - 6 - 5 - - 4 4 - - .', bass: '0 - - - . . . . -2 - - - . . . . -4 - - - . . . . -3 - - - . . . .' },
  fae: { bpm: 132, sc: 'lyd', root: 65, w: 'triangle', tail: .8, mel: '0 2 4 7 6 4 2 4 1 3 5 8 7 5 3 5 0 2 4 7 9 7 6 4 5 4 3 1 0 - 4 .', bass: '0 . . 4 . . 0 . 1 . . 5 . . 1 . 0 . . 4 . . 0 . -3 . . 1 0 . 0 .' },
  mer: { bpm: 84, sc: 'major', root: 60, w: 'sine', tail: 2.2, mel: '0 - 2 4 - 5 4 - 2 - 4 7 - 6 5 - 4 - 5 2 - 1 2 - 0 - 1 -1 0 - - .', bass: '0 4 7 4 0 4 7 4 -2 2 5 2 -2 2 5 2 -4 0 3 0 -4 0 3 0 -3 1 4 1 0 4 0 .' },
  demon: { bpm: 104, sc: 'sand', root: 50, w: 'sawtooth', tail: .5, mel: '0 . 0 1 . 2 1 . 0 . 0 4 . 3 2 . 1 . 1 2 . 3 4 . 5 4 2 1 0 - . .', bass: '0 0 . 0 0 . 0 . 0 0 . 0 0 . 0 . 1 1 . 1 1 . 1 . 1 1 . 1 0 . 0 .' },
  dragon: { bpm: 76, sc: 'dor', root: 48, w: 'triangle', tail: 1.8, mel: '0 - - 4 3 - 2 - 0 - - 2 4 - - - 6 - 5 4 5 - 3 - 4 2 1 -1 0 - - .', bass: '0 - . . 0 - . . 3 - . . 0 - . . 2 - . . 3 - . . -3 - . . 0 - . .' },
  zombie: { bpm: 72, sc: 'minor', root: 53, w: 'square', tail: .6, mel: '0 . . 0 . 1 . . 2 . . 1 . 0 . . 0 . . 0 . 1 . 2 4 . 3 . 1 . 0 .', bass: '0 . . . 0 . . . 0 . . . -2 . . . 0 . . . 0 . . . -3 . . . 0 . . .' },
  gargoyle: { bpm: 60, sc: 'minor', root: 55, w: 'triangle', tail: 2.8, mel: '0 - 2 - 4 - - - 3 - 2 - 1 - - - 2 - 4 - 7 - - 6 5 - 4 - 4 - - .', bass: '0 - - - - - - - -3 - - - - - - - -2 - - - - - - - -3 - - - 0 - - -' },
  siren: { bpm: 80, sc: 'harm', root: 64, w: 'sine', tail: 2, mel: '4 - 5 4 3 - 4 - 6 - 7 6 4 - - - 7 - 8 7 6 5 4 - 3 4 1 - 0 - - .', bass: '0 . 4 . 2 . 4 . 3 . 5 . 0 . 4 . -2 . 2 . 3 . 5 . 4 . 1 . 0 . . .' },
  troll: { bpm: 70, sc: 'five', root: 45, w: 'sawtooth', tail: .7, mel: '0 - . 0 2 - . 1 0 - . 0 3 - 2 - 0 - . 0 4 - 3 2 1 - 0 - 0 - - .', bass: '0 . . . 0 . . . 0 . . . -1 . . . 0 . . . 0 . . . -2 . . . 0 . . .' },
  skeleton: { bpm: 138, sc: 'dor', root: 67, w: 'square', tail: .25, mel: '0 . 2 4 . 4 2 . 3 . 1 3 . 3 1 . 0 . 2 4 7 . 6 4 5 4 3 1 0 . 0 .', bass: '0 . 4 . 0 . 4 . 1 . 5 . 1 . 5 . 0 . 4 . 2 . 4 . 3 . -1 . 0 . 0 .' },
  djinn: { bpm: 98, sc: 'sand', root: 62, w: 'triangle', tail: 1.3, mel: '4 5 4 - 3 4 3 - 2 3 2 1 0 - . . 7 8 7 - 5 6 5 4 3 - 2 1 0 - - .', bass: '0 . 0 . 4 . . . 0 . 0 . 4 . . . 3 . 3 . 1 . . . 0 . 1 . 0 . 0 .' },
  yeti: { bpm: 64, sc: 'lyd', root: 57, w: 'sine', tail: 2.6, mel: '0 - - 4 - - 3 - 2 - - 1 - - 0 - 4 - - 7 - - 6 - 5 - 4 - 4 - - .', bass: '0 - - - 4 - - - 1 - - - 0 - - - -2 - - - 2 - - - -3 - - - 0 - - -' },
  human: { bpm: 108, sc: 'major', root: 60, w: 'triangle', tail: .9, mel: '0 . 2 4 - 2 0 . 1 . 3 5 - 3 1 . 2 . 4 7 - 6 5 4 3 2 1 -1 0 - . .', bass: '0 . 4 . 0 . 4 . -3 . 1 . -3 . 1 . -2 . 2 . -4 . 0 . -3 . -3 . 0 . 0 .' },
  mummy: { bpm: 90, sc: 'sand', root: 57, w: 'triangle', tail: 1.2, mel: '0 - 1 2 - 1 0 - 1 - 2 3 - 2 1 - 4 - 3 2 3 - 2 1 2 1 0 -1 0 - - .', bass: '0 . 0 4 . 4 0 . 0 . 0 4 . 4 0 . 3 . 3 0 . 0 3 . 1 . 1 -1 0 . 0 .' }
};
const Sound = (() => {
  let ac, out, wet, timer = 0, now = null, at = 0, next = 0, want = 'witch', on = true;
  try { on = localStorage.getItem('hexpectancy-sound') !== 'off'; } catch (e) {}
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), pitch = (t, d) => { const s = SCALE[t.sc], n = s.length; return t.root + s[((d % n) + n) % n] + 12 * Math.floor(d / n); };
  function graph(c, dest) { const o = c.createGain(); o.gain.value = .5; const press = c.createDynamicsCompressor(); o.connect(press); press.connect(dest); const d = c.createDelay(1), fb = c.createGain(), g = c.createGain(); d.delayTime.value = .29; fb.gain.value = .32; g.gain.value = .3; g.connect(d); d.connect(fb); fb.connect(d); d.connect(o); return [o, g]; }
  function note(c, o, w, t, f, len, vol, type) {
    const osc = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); osc.type = type; osc.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = Math.min(4200, f * 5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .018); g.gain.exponentialRampToValueAtTime(vol * .35, t + len * .5); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    osc.connect(lp); lp.connect(g); g.connect(o); g.connect(w); osc.start(t); osc.stop(t + len + .05);
  }
  const loud = { sine: .2, triangle: .2, square: .055, sawtooth: .06 };
  function step(c, o, w, T, i, t) { // one eighth note of melody and bass
    const len = 30 / T.bpm, run = (L, k) => { let n = 1; while (L[(k + n) % L.length] === '-' && n < 8) n++; return n; }, a = T.m, b = T.b, k = i % a.length, loop = Math.floor(i / a.length) % 4;
    if (!/[-.]$/.test(a[k]) && loop !== 3) note(c, o, w, t, hz(pitch(T, +a[k]) + (loop === 2 ? 12 : 0)), len * run(a, k) * .9 + T.tail * .4, loud[T.w] * (loop === 2 ? .5 : 1), T.w);
    if (!/[-.]$/.test(b[k])) note(c, o, w, t, hz(pitch(T, +b[k]) - 24 + (T.root < 52 ? 12 : 0)), len * run(b, k) * .9 + .15, .2, 'triangle');
  }
  for (const k in TUNE) { TUNE[k].m = TUNE[k].mel.split(' '); TUNE[k].b = TUNE[k].bass.split(' '); }
  function tick() { if (!now || !ac) return; if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + .35) { step(ac, out, wet, now, at++, next); next += 30 / now.bpm; } }
  function start() {
    if (!on || document.hidden) return; try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); [out, wet] = graph(ac, ac.destination); }
      if (ac.state !== 'running') ac.resume().catch(() => {}); if (now !== TUNE[want]) { now = TUNE[want]; at = 0; next = ac.currentTime + .1; } if (!timer) timer = setInterval(tick, 90);
    } catch (e) { on = false; }
  }
  function stop() { clearInterval(timer); timer = 0; if (ac) ac.suspend().catch(() => {}); }
  const seq = (L, type = 'triangle', v = .16, gap = .08) => { if (on && ac && ac.state === 'running') L.forEach((m, i) => note(ac, out, wet, ac.currentTime + .01 + i * gap, hz(m), .25, v, type)); };
  const FX = { tap: () => seq([79], 'sine', .07), age: () => seq([60, 67], 'triangle', .12, .06), good: () => seq([72, 76, 79], 'triangle', .13), bad: () => seq([62, 58, 53], 'triangle', .14, .1), win: () => seq([67, 71, 74, 79, 83], 'triangle', .15, .09), hit: () => seq([84, 91], 'square', .05, .04), miss: () => seq([45], 'sawtooth', .09), end: () => seq([64, 60, 57, 52], 'sine', .2, .22) };
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : ac && start());
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (on && (!ac || ac.state !== 'running' || !timer)) start(); }, { capture: true });
  return { get on() { return on; }, toggle() { on = !on; try { localStorage.setItem('hexpectancy-sound', on ? 'on' : 'off'); } catch (e) {} on ? start() : stop(); return on; }, theme(sp) { want = TUNE[sp] ? sp : 'witch'; if (ac && on && timer) start(); }, fx(n) { if (FX[n]) FX[n](); },
    test: (c, sp, secs) => { const [o, w] = graph(c, c.destination), T = TUNE[sp]; for (let i = 0, t = 0; t < secs; i++, t += 30 / T.bpm) step(c, o, w, T, i, t); } };
})();
