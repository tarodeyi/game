// Generate the score and motor from Web Audio so the game can be played offline.
let ctx,
  master,
  engine,
  thrust,
  next = 0,
  n = 0,
  muted = false,
  stage = 0,
  bpm = 138,
  soft = true,
  active = false,
  podium = false,
  finalLap = false;
function volume() {
  if (ctx)
    master.gain.setTargetAtTime(
      document.hidden || muted ? 0 : soft ? 0.23 : 0.73,
      ctx.currentTime,
      0.06,
    );
}
export function tone(
  a,
  b = a,
  d = 0.2,
  v = 0.08,
  type = "sine",
  at = ctx?.currentTime,
) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(a, at);
  o.frequency.exponentialRampToValueAtTime(b, at + d);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(v, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + d);
  o.connect(g).connect(master);
  o.start(at);
  o.stop(at + d + 0.02);
}
function play() {
  if (!ctx || muted || document.hidden) return;
  const t = ctx.currentTime;
  next = Math.max(next, t);
  while (next < t + 0.115) {
    const d = 30 / (bpm + (finalLap ? 16 : 0)),
      j = n % 16,
      k = Math.floor(n / 16) % 4;
    const root =
      [110, 98, 123.47, 130.81, 146.83, 92.5, 116.54, 103.83][stage] *
      2 ** ([0, -4, 3, -2][k] / 12);
    function key(h) {
      return root * 2 ** (h / 12);
    }
    if (podium && [3, 7, 10, 14].includes(j))
      tone(350, 100, 0.115, 0.082, "triangle", next);
    if (finalLap && j % 2 === 0)
      tone(
        key([24, 31, 36, 31][(j / 2) % 4]),
        key(36),
        0.16,
        0.045,
        "triangle",
        next,
      );
    if (j % 2 === 0) tone(147, 38, 0.22, 0.26, "sine", next);
    if (j % 4 === 2) {
      tone(255, 130, 0.18, 0.13, "triangle", next);
      tone(1473, 388, 0.083, 0.038, "square", next);
    }
    if (j % 2 === 1 || active) tone(7490, 3400, 0.065, 0.012, "square", next);
    tone(key(j % 4 === 3 ? 0 : -12), key(-12), d * 1.3, 0.18, "triangle", next);
    const m = [12, 19, 24, 27, 19, 24, 31, 24, 12, 19, 24, 27, 31, 26, 24, 19][
      (j + stage * 3) % 16
    ];
    tone(
      key(m),
      key(m),
      d * 1.72,
      0.076,
      stage === 2 ? "sine" : "triangle",
      next,
    );
    if ([0, 3, 6, 8, 11, 14].includes(j)) {
      const f = key([24, 22, 19, 15, 19, 22][[0, 3, 6, 8, 11, 14].indexOf(j)]);
      tone(f, f * 1.005, d * 3, 0.075, "sine", next);
      tone(f / 2, f * 0.5, d * 2, 0.024, "sawtooth", next);
    }
    n++;
    next += d;
  }
}
export function unlock(m = false) {
  muted = m;
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    engine = ctx.createOscillator();
    thrust = ctx.createGain();
    thrust.gain.value = 0;
    engine.type = "triangle";
    engine.connect(thrust).connect(master);
    engine.start();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      arr = buf.getChannelData(0);
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * 0.8 - 0.4;
    const air = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    air.buffer = buf;
    air.loop = true;
    filter.frequency.value = 1200;
    air.connect(filter).connect(thrust);
    air.start();
    setInterval(play, 70);
  }
  ctx.resume();
  volume();
}
export function tune(r, quiet) {
  if (r.id !== stage) {
    n = 0;
    stage = r.id;
  }
  bpm = r.bpm;
  soft = quiet;
  volume();
  if (soft) drive(0, false);
}
export function drive(v, boost, top = false, final = false) {
  podium = top;
  finalLap = final;
  active = boost;
  if (!ctx) return;
  engine.frequency.setTargetAtTime(
    48 + v * 1.1 + (boost ? 21 : 0),
    ctx.currentTime,
    0.12,
  );
  thrust.gain.setTargetAtTime(
    v > 0 ? 0.03 + v * 0.0004 + (boost ? 0.034 : 0) : 0,
    ctx.currentTime,
    0.13,
  );
}
export function cue(kind, n = 0) {
  if (!ctx) return;
  if (kind === "miss") {
    tone(217, 75, 0.55, 0.18, "triangle");
    tone(180, 63, 0.45, 0.15);
    return;
  }
  if (kind === "gate") {
    const f = 440 * 2 ** ([0, 3, 7, 12, 15, 19][n % 6] / 12);
    tone(f * 0.8, f, 0.21, 0.19);
    tone(f * 1.5, f * 1.5, 0.24, 0.12, "triangle", ctx.currentTime + 0.08);
  } else if (kind === "win")
    [523, 659, 784, 1047, 1568].forEach((f, j) =>
      tone(f, f, 0.67, 0.27, "triangle", ctx.currentTime + j * 0.14),
    );
  else if (kind === "rush") tone(290, 1530, 0.45, 0.11, "sine");
}
document.addEventListener("visibilitychange", volume);
