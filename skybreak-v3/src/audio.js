import clips from "./radio.js";
// Separate buses keep the instant ring attack clear of the sequenced rhythm.
let ctx,
  master,
  music,
  fx,
  buff,
  osc,
  engine,
  air,
  wind,
  pan,
  echo,
  route,
  menu = true,
  muted = false,
  next = 0,
  step = 0,
  duck = 0,
  lastCall = -10,
  voice,
  heat = 0,
  rush = false,
  heart = false,
  fever = false,
  serial = 0;
const samples = {};
function gain(to, amount = 1) {
  const a = ctx.createGain();
  a.gain.value = amount;
  a.connect(to);
  return a;
}
function filter(type, f, q = 0.8) {
  const a = ctx.createBiquadFilter();
  a.type = type;
  a.frequency.value = f;
  a.Q.value = q;
  return a;
}
function set(param, v, time = 0.05) {
  param.setTargetAtTime(v, ctx.currentTime, time);
}
export function unlock(off) {
  muted = off;
  if (!ctx) {
    if (off || !globalThis.AudioContext) return;
    ctx = new AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 8;
    limiter.ratio.value = 9;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    limiter.connect(ctx.destination);
    master = gain(limiter, 0.7);
    music = gain(master, 0.6);
    fx = gain(master, 0.95);
    buff = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buff.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    pan = ctx.createStereoPanner();
    pan.connect(master);
    engine = gain(pan, 0);
    const lp = filter("lowpass", 440);
    lp.connect(engine);
    osc = [1, 2.01, 3.97].map((v, i) => {
      let o = ctx.createOscillator();
      o.type = i === 2 ? "triangle" : "sawtooth";
      o.connect(gain(lp, [0.45, 0.3, 0.22][i]));
      o.start();
      return o;
    });
    echo = gain(master, 0);
    const delay = ctx.createDelay(0.4);
    delay.delayTime.value = 0.143;
    engine.connect(delay);
    delay.connect(echo);
    air = ctx.createBufferSource();
    air.buffer = buff;
    air.loop = true;
    wind = filter("bandpass", 630, 0.45);
    air.connect(wind);
    air.volume = gain(pan, 0);
    wind.connect(air.volume);
    air.start();
    for (const [key, b64] of Object.entries(clips))
      samples[key] = ctx
        .decodeAudioData(
          Uint8Array.from(atob(b64), (s) => s.charCodeAt(0)).buffer,
        )
        .catch(() => null);
    setInterval(schedule, 25);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  set(master.gain, muted ? 0 : 0.78, 0.018);
}
function note(f, t, d, v, type = "sine", end = f, to = music, x = 0) {
  const o = ctx.createOscillator(),
    g = gain(to, 0);
  if (x) {
    g.disconnect();
    const pan = ctx.createStereoPanner();
    pan.pan.value = x;
    pan.connect(to);
    g.connect(pan);
  }
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (end !== f) o.frequency.exponentialRampToValueAtTime(end, t + d * 0.85);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  o.start(t);
  o.stop(t + d + 0.01);
}
function noise(t, d, v, f, to = music, q = 0.65, x = 0) {
  const a = ctx.createBufferSource();
  a.buffer = buff;
  const fl = filter("bandpass", f, q),
    level = gain(to, 0);
  if (x) {
    level.disconnect();
    const s = ctx.createStereoPanner();
    s.pan.setValueAtTime(-x, t);
    s.pan.linearRampToValueAtTime(x, t + d);
    level.connect(s);
    s.connect(to);
  }
  level.gain.setValueAtTime(0.001, t);
  level.gain.linearRampToValueAtTime(v, t + Math.min(0.05, d * 0.12));
  level.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(fl);
  fl.connect(level);
  a.start(t, Math.random());
  a.stop(t + d);
}
function schedule() {
  if (!route || ctx.state !== "running") return;
  const now = ctx.currentTime,
    sixteenth = 15 / route.bpm;
  if (next < now - 0.12) next = now;
  while (next < now + 0.115) {
    const t = Math.max(next, now),
      i = step % 16,
      bar = Math.floor(step / 16),
      root = [
        [65.41, 49, 55, 43.65],
        [55, 43.65, 65.41, 49],
        [43.65, 49, 55, 65.41],
      ][route.id % 3][bar % 4];
    const loud = fever || rush;
    if (!muted && !document.hidden) {
      if (!menu) {
        if ([0, 10, bar % 2 ? 7 : 3].includes(i) || (loud && i === 14)) {
          note(158, t, 0.29, 0.65, "sine", 40);
          note(81, t, 0.32, 0.29, "sine", 43);
          noise(t, 0.04, 0.13, 3400);
        }
        if (i === 4 || i === 12) {
          note(228, t, 0.17, 0.31, "triangle", 117);
          noise(t, 0.24, 0.39, 2150);
          noise(t + 0.013, 0.16, 0.21, 4100);
        }
        if (i % 2 === 0 || loud || heat > 1)
          noise(t, i % 4 === 2 ? 0.12 : 0.053, i % 2 ? 0.055 : 0.115, 8450);
        if ((i === 15 || i === 7) && loud) noise(t, 0.16, 0.22, 860);
        if ([0, 3, 6, 8, 10, 11, 14].includes(i)) {
          const b = root * (i === 11 ? 2 : 1);
          note(b, t, 0.32, 0.31, "sine", b * 0.995);
          note(b * 2, t, 0.21, 0.098, "triangle", b * 1.96);
        }
        if (heart && [0, 2, 8, 10].includes(i))
          note(99, t, 0.21, i % 8 ? 0.27 : 0.45, "sine", 49);
      }
      const notes = [
        523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 783.99,
      ];
      if (i % 4 === 2 || (!menu && heat && i % 4 === 0) || (loud && i % 2)) {
        const j = (bar * 3 + Math.floor(i / 2) + route.id) % 8;
        note(
          notes[j] / (loud ? 1 : 2),
          t,
          0.26,
          menu ? 0.072 : 0.085,
          "triangle",
          notes[j] / (loud ? 1 : 2),
          music,
          i % 4 ? 0.45 : -0.45,
        );
      }
      if (i === 0)
        for (let ratio of [2, 3, 4])
          note(root * ratio, t, 1.55, 0.075, "triangle");
    }
    next += sixteenth;
    step++;
  }
  set(
    music.gain,
    document.hidden ? 0 : (menu ? 0.44 : 0.72) * (now < duck ? 0.39 : 1),
    0.05,
  );
}
export function tune(r, m) {
  route = r;
  menu = m;
  heat = 0;
  rush = heart = fever = false;
  next = ctx?.currentTime || 0;
  step = 0;
  if (!ctx) return;
  if (m) {
    set(engine.gain, 0);
    set(air.volume.gain, 0);
    serial++;
    voice?.stop();
    voice = null;
    lastCall = -10;
    duck = 0;
  }
}
export function drive(speed, boost, front, final, g, view) {
  if (!ctx) return;
  const p = g.p;
  heat = Math.min(2, Math.floor(p.combo / 5));
  rush = final;
  heart = g.r.length - p.s < 300;
  fever = p.fever > 0;
  const cabin = view === 2,
    tunnel = g.r.sectors.some((v) => p.s >= v.s && p.s < v.s + v.n);
  const pitch = (42 + speed * 0.83 + (boost ? 14 : 0)) * (fever ? 0.76 : 1);
  osc.forEach((o, i) => set(o.frequency, pitch * [1, 2.01, 3.97][i], 0.085));
  set(
    engine.gain,
    p.down
      ? 0
      : (boost ? 0.16 : 0.094) * (fever ? 1.6 : 1) * (cabin ? 1.23 : 1),
  );
  set(
    air.volume.gain,
    (speed / 115) * (0.14 + (p.weather ? 0.08 : 0)) * (cabin ? 0.64 : 1),
  );
  set(wind.frequency, speed * (cabin ? 5 : 10));
  set(pan.pan, Math.max(-0.65, Math.min(0.65, p.vx / 64)));
  set(echo.gain, tunnel ? 0.46 : 0);
}
export async function radio(key, force = false) {
  if (
    !ctx ||
    muted ||
    !samples[key] ||
    (!force && ctx.currentTime - lastCall < 1.8)
  )
    return;
  const id = ++serial;
  lastCall = ctx.currentTime;
  const buffer = await samples[key];
  if (!buffer || serial !== id || muted) return;
  voice?.stop();
  voice = ctx.createBufferSource();
  voice.buffer = buffer;
  voice.playbackRate.value = 1.06;
  const fl = filter("highpass", 190);
  voice.connect(fl);
  fl.connect(gain(fx, 1.37));
  duck = ctx.currentTime + buffer.duration;
  voice.start();
}
export function tone(f) {
  if (ctx && !muted) note(f, ctx.currentTime, 0.25, 0.2, "triangle", f, fx);
}
export function event(e) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  if (e.voice) radio(e.voice, e.voice === "fever" || e.voice === "final");
  if (e.kind === "music") {
    const n = e.beat,
      f = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 783.99][n],
      v = e.grade === "PERFECT" ? 0.31 : 0.21;
    note(f, t, 0.43, v, "triangle", f, fx, n % 2 ? 0.27 : -0.27);
    note(f * 2, t + 0.022, 0.24, v * 0.38, "sine", f * 2, fx);
    note(111, t, 0.24, 0.22, "sine", 52, fx);
    if (e.n === 2 || e.n >= 5 || n === 7)
      note(f * 1.5, Math.max(t + 0.07, next), 0.43, 0.126, "sine", f * 1.5, fx);
    if (n === 7 || e.n === 5)
      for (const h of [392, 493.88, 587.33, 784])
        note(h, t, 0.9, 0.154, "triangle", h, fx);
    if (n === 7 || e.n === 5) noise(t, 0.48, 0.24, 620, fx);
  } else if (e.kind === "miss") {
    note(310, t, 0.31, 0.16, "triangle", 107, fx);
    noise(t, 0.23, 0.12, 530, fx);
  } else if (e.kind === "preview") {
    [659, 988, 1318].forEach((f, i) =>
      note(f, t + i * 0.065, 0.24, 0.11, "sine", f, fx),
    );
  } else if (e.kind === "warn") {
    for (let k = 0; k < 2; k++)
      note(880, t + k * 0.13, 0.119, 0.15, "triangle", 660, fx);
  } else if (e.kind === "pass")
    noise(t, 0.57, 0.48, 1500, fx, 0.85, e.pan || 0.8);
  else if (e.kind === "boom") {
    noise(t, 0.69, 0.31, 810, fx);
    note(124, t, 0.71, 0.5, "sine", 32, fx);
  } else if (e.kind === "drop" || e.kind === "hit" || e.kind === "gold")
    note(392, t, 0.46, 0.19, "triangle", e.kind === "drop" ? 110 : 1568, fx);
}
export function finish(won) {
  if (!ctx || muted) return;
  radio(won ? "win" : "finish", true);
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    note(f, t + i * 0.095, 0.73, 0.21, "triangle", f, fx),
  );
  if (won)
    for (let i = 0; i < 84; i++)
      noise(
        t + 0.28 + Math.random() * 1.45,
        0.08 + Math.random() * 0.09,
        0.06 + Math.random() * 0.08,
        1000 + Math.random() * 2200,
        fx,
        1.3,
        Math.random() * 2 - 1,
      );
}
