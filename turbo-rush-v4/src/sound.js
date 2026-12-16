// An original 16-bar electro-pop loop rendered once, independent of game FPS.
const tau = 2 * Math.PI;
function soundtrack(ctx, theme) {
  const rate = 24000,
    beat =
      60 / [128, 120, 116, 136, 144, 124, 132, 126, 112, 138, 130, 134][theme],
    eighth = beat / 2,
    loop = ctx.createBuffer(2, rate * beat * 64, rate);
  const left = loop.getChannelData(0),
    right = loop.getChannelData(1);
  const chords = [
    [45, 52, 57, 60, 64],
    [41, 48, 53, 57, 60],
    [48, 55, 60, 64, 67],
    [43, 50, 55, 59, 62],
  ];
  const melody = [
    [76, 0, 72, 74, 76, 79, 0, 76],
    [72, 0, 69, 72, 76, 0, 74, 72],
    [67, 0, 72, 0, 76, 79, 81, 79],
    [74, 0, 71, 74, 79, 0, 76, 74],
    [81, 0, 79, 76, 0, 72, 74, 76],
    [77, 76, 72, 0, 69, 0, 72, 76],
    [79, 0, 76, 79, 84, 0, 83, 79],
    [74, 76, 79, 74, 71, 0, 74, 0],
  ];
  function add(step, dur, pan, sample) {
    let start = Math.round(step * eighth * rate);
    for (let j = 0; j < dur * rate; j++) {
      const i = (start + j) % left.length,
        amp = sample(j / rate) * Math.min(1, j / 60, (dur * rate - j) / 230);
      left[i] += amp * (1 - pan);
      right[i] += amp * (1 + pan);
    }
  }
  function key(step, n, dur, vol, pan = 0) {
    const transpose = [0, -3, 3, 2, -5, -2, -4, 5, -7, 4, 1, -1][theme];
    const w = tau * 440 * 2 ** ((n + transpose - 69) / 12);
    add(
      step,
      dur,
      pan,
      (t) =>
        vol *
        Math.exp((-3 * t) / dur) *
        (Math.sin(w * t) +
          0.27 * Math.sin(w * 2.003 * t) +
          0.12 * Math.sin(w * 3 * t)),
    );
  }
  let seed = 73;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }
  for (let k = 0; k < 128; k++) {
    const bar = Math.floor(k / 8),
      j = k % 8,
      c = chords[bar % 4];
    if (j % 2 === 0)
      add(
        k,
        0.27,
        0,
        (t) =>
          0.39 *
          Math.exp(-15 * t) *
          Math.sin(tau * (52 * t + 1.6 * (1 - Math.exp(-62 * t)))),
      );
    if (j % 4 === 2)
      add(
        k,
        0.18,
        0,
        (t) =>
          Math.exp(-22 * t) * (0.17 * noise() + 0.12 * Math.sin(tau * 184 * t)),
      );
    if (j % 2 || bar % 8 === 7) {
      let prev = 0;
      add(k, 0.09, j % 4 === 1 ? -0.32 : 0.32, (t) => {
        let v = noise(),
          a = v - prev;
        prev = v;
        return 0.068 * a * Math.exp(-40 * t);
      });
    }
    if (j !== 6) key(k, c[0] + (j === 3 ? 12 : 0), 0.235, 0.2);
    if (j === 1 || j === 3 || j === 6)
      for (let h = 1; h <= 4; h++) key(k, c[h], 0.41, 0.064, (h - 2.5) * 0.24);
    const note = melody[(bar + theme * 2) % 8][j];
    if (note && !(bar >= 8 && bar < 10)) {
      key(k, note, 0.39, 0.136, 0.08);
      key(k + 1.5, note, 0.33, 0.039, -0.48);
    }
    if (bar >= 8)
      key(k + 0.5, c[2 + (j % 3)] + 12, 0.15, 0.037, j % 2 ? -0.42 : 0.42);
  }
  return loop;
}
let ctx, master, music, engine, rpm, wind, hiss, track, noiseBuffer;
function level(g, value, delay = 0.032) {
  if (g) g.gain.setTargetAtTime(value, ctx.currentTime, delay);
}
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.connect(ctx.destination);
      master.gain.value = 0.82;
      const voice = () => {
        const g = ctx.createGain();
        g.gain.value = 0;
        g.connect(master);
        return g;
      };
      music = voice();
      engine = voice();
      wind = voice();
      rpm = ctx.createOscillator();
      rpm.type = "triangle";
      rpm.connect(engine);
      rpm.start();
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const n = noiseBuffer.getChannelData(0);
      for (let j = 0; j < n.length; j++) n[j] = Math.random() * 2 - 1;
      hiss = ctx.createBufferSource();
      hiss.buffer = noiseBuffer;
      hiss.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      hiss.connect(filter);
      filter.connect(wind);
      hiss.start();
    }
    ctx.resume().catch(() => {});
  } catch {}
}
let playingTheme = -1;
export function audioState(active, muted, theme = 0) {
  if (!master) return;
  level(master, muted ? 0 : 0.82, 0.01);
  if (active && playingTheme !== theme && track) {
    track.stop();
    track.disconnect();
    track = null;
  }
  if (active && !track) {
    playingTheme = theme;
    track = ctx.createBufferSource();
    track.buffer = soundtrack(ctx, theme);
    track.loop = true;
    track.connect(music);
    track.start();
  }
  level(music, active ? 0.59 : 0, 0.045);
  if (!active) {
    level(engine, 0);
    level(wind, 0);
  }
}
export function motor(speed, nitro) {
  if (!rpm) return;
  rpm.frequency.setTargetAtTime(
    50 + speed * 2.4 + 9 * Math.sin(speed * 0.68),
    ctx.currentTime,
    0.095,
  );
  level(engine, 0.008 + speed * 0.00067);
  level(wind, nitro ? 0.085 : speed * 0.00045, 0.06);
}
export function play(hz, len = 0.15, end = hz * 1.25, delay = 0, vol = 0.114) {
  if (!master) return;
  const s = ctx.createOscillator(),
    g = ctx.createGain(),
    at = ctx.currentTime + delay;
  s.type = "triangle";
  s.frequency.setValueAtTime(hz, at);
  s.frequency.exponentialRampToValueAtTime(end, at + len);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(g);
  g.connect(master);
  s.start(at);
  s.stop(at + len);
}
export function thud() {
  if (!master) return;
  play(164, 0.34, 39, 0, 0.35);
  const n = ctx.createBufferSource(),
    g = ctx.createGain();
  n.buffer = noiseBuffer;
  n.connect(g);
  g.connect(master);
  g.gain.value = 0.21;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
  n.start();
  n.stop(ctx.currentTime + 0.2);
}
export function fanfare(win) {
  const notes = win ? [523, 659, 784, 1047, 988, 1047] : [392, 330, 262, 196];
  notes.forEach((n, i) =>
    play(n, i === notes.length - 1 ? 0.85 : 0.31, n, i * 0.12, 0.21),
  );
}
