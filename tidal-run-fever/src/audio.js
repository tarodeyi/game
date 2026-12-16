let alarmUntil = 0,
  hitBeat = 0,
  fever = false,
  onslaught = false;
// One shared 16th-note clock. Rescore the same motif between minor and major.
let c,
  out,
  score,
  fx,
  sea,
  wash,
  hiss,
  pitch,
  whoosh,
  buf,
  muted = false,
  mode = "quiet",
  step = 0,
  next = 0,
  stress = 0,
  tickId,
  zone = 0;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
function gain(to, v) {
  const a = c.createGain();
  a.gain.value = v;
  a.connect(to);
  return a;
}
function set(a, x, k = 0.04) {
  a.setTargetAtTime(x, c.currentTime, k);
}
function filter(f, q) {
  const a = c.createBiquadFilter();
  a.type = "bandpass";
  a.frequency.value = f;
  a.Q.value = q;
  return a;
}
function note(n, t, d, v, type = "sine", to = score, end = n, pan = 0) {
  const a = c.createOscillator(),
    g = gain(to, 0);
  if (pan) {
    g.disconnect();
    const p = c.createStereoPanner();
    p.pan.value = pan;
    g.connect(p);
    p.connect(to);
  }
  a.type = type;
  a.frequency.setValueAtTime(n, t);
  if (n !== end) a.frequency.exponentialRampToValueAtTime(end, t + d * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.012, d * 0.11));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(g);
  a.start(t);
  a.stop(t + d + 0.01);
}
function air(t, d, v, f, to = score, q = 0.58) {
  let a = c.createBufferSource();
  a.buffer = buf;
  let l = filter(f, q),
    g = gain(to, 0);
  a.connect(l);
  l.connect(g);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.08, d * 0.16));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.start(t, Math.random());
  a.stop(t + d + 0.01);
}
function pluck(n, t, v = 0.14, d = 0.48, to = score, pan = 0) {
  const f = midi(n);
  note(f, t, d, v, "triangle", to, f, pan);
  note(f * 2.003, t, d * 0.47, v * 0.36, "sine", to, f * 1.995, pan);
  note(f * 0.999, t + 0.067, d * 0.8, v * 0.19, "sine", to, f, -pan);
}
function beat(t, k) {
  const i = k % 16,
    bar = Math.floor(k / 16) % 8,
    fly = mode === "happy",
    base = fly
      ? [60, 65, 67, 60][bar % 4]
      : [50, 46, 43, 45, 50, 46, 48, 45][bar];
  if (!fly && t < alarmUntil) return;
  if (fever && !fly) {
    const root = [50, 46, 53, 48][bar % 4],
      riff = [0, 12, 7, 15, 12, 10, 7, 3, 0, 12, 19, 15, 10, 7, 3, 7];
    if (i % 4 === 0) {
      note(166, t, 0.31, 0.51, "sine", score, 38);
      air(t, 0.055, 0.124, 2500);
    }
    if (i % 4 === 2) {
      air(t, 0.13, 0.134, 8300);
      note(midi(root - 12), t, 0.24, 0.31, "triangle");
    }
    if (i === 4 || i === 12) {
      air(t, 0.18, 0.34, 1940);
      air(t + 0.025, 0.12, 0.16, 3210);
    }
    const n = root + riff[i] + 12;
    if (i % 2 === 0 || i === 7 || i === 15) {
      pluck(n, t, 0.138, 0.25, score, i % 4 ? 0.38 : -0.38);
      note(midi(n - 12), t, 0.155, 0.06, "sawtooth");
    }
    if (i % 4 === 1)
      for (const k of [0, 3, 7])
        note(midi(root + k), t, 0.26, 0.055, "triangle");
    if (i === 0) air(t, 0.52, 0.155, 4600);
    return;
  }
  if (fly) {
    if (i === 0 || i === 10) note(154, t, 0.26, 0.35, "sine", score, 56);
    if (i % 4 === 2) air(t, 0.098, 0.105, 7100);
    if (i === 4 || i === 12) {
      air(t, 0.14, 0.19, 2450);
      air(t + 0.013, 0.11, 0.16, 3400);
    }
    if ([0, 3, 6, 10, 14].includes(i)) {
      [0, 4, 7, 12].forEach((v, j) =>
        pluck(
          base + v,
          t + j * 0.013,
          0.071,
          0.31,
          score,
          j % 2 ? 0.34 : -0.34,
        ),
      );
      note(midi(base - 24), t, 0.41, 0.195);
    }
    if (i % 2 === 0) {
      let n = [76, 79, 81, 84, 83, 79, 76, 72, 77, 81, 84, 86, 84, 81, 79, 76][
        (k / 2) % 16
      ];
      pluck(n, t, 0.148, 0.43, score, 0.2);
    }
  } else {
    if (onslaught) {
      if (i % 4 === 2 || i === 15) note(124, t, 0.193, 0.27, "sine", score, 43);
      if (i % 2 === 1) air(t, 0.086, 0.122, 3100);
      if (i === 0 || i === 8)
        note(
          midi(base - 12),
          t,
          0.58,
          0.082,
          "sawtooth",
          score,
          midi(base - 13),
        );
    }
    const tune = [0, 2, -3, 5, 7, 12, 4, -5, -7, -12, 9, 14][zone] || 0;
    if ([2, 6, 9, 14].includes(i))
      pluck(
        base + 12 + tune + (i === 6 ? 7 : 0),
        t,
        0.074,
        0.37,
        score,
        i % 3 ? 0.4 : -0.4,
      );
    if (zone >= 7 && i % 4 === 3) air(t, 0.089, 0.086, 3250);
    const b = midi(base - 12),
      kick =
        [0, 6, 10].includes(i) ||
        ((stress > 0.54 || bar % 4 === 3) && i === 14);
    if (kick) {
      note(138, t, 0.32, 0.48, "sine", score, 35);
      air(t, 0.043, 0.078, 1100);
    }
    if (i % 4 === 0 || i === 7 || i === 10) {
      note(b, t, 0.42, 0.24, "sine", score, b * 0.99);
      note(b * 2, t, 0.238, 0.108, "triangle", score, b * 1.98);
    }
    if ([4, 12].includes(i)) {
      air(t, 0.165, 0.27, 1630);
      note(183, t, 0.15, 0.18, "triangle", score, 97);
    }
    if (i % 2 === 0 || stress > 0.7)
      air(t, 0.075, i % 4 === 2 ? 0.097 : 0.049, 6700);
    const tone = [0, 7, 12, 7, 0, 7, 15, 14][(i / 2) | 0];
    if (i % 2 === 0) {
      pluck(base + tone, t, 0.13, 0.269, score, i % 4 ? -0.27 : 0.27);
    }
    if ([0, 6, 10, 14].includes(i)) {
      const n = [
        74, 77, 76, 69, 70, 74, 72, 69, 67, 70, 74, 77, 76, 73, 69, 73,
      ][(bar % 4) * 4 + [0, 6, 10, 14].indexOf(i)];
      const f = midi(n);
      note(f, t, 0.52, 0.074, "triangle");
      note(f * 1.009, t, 0.65, 0.048);
    }
    if (stress > 0.6 && [0, 2, 8, 10].includes(i))
      note(91, t, 0.23, 0.27, "sine", score, 42);
    if (i === 0 && [8, 9].includes(zone)) air(t, 1.34, 0.19, 110, score, 1.7);
  }
}
function sequence() {
  if (!c || mode === "quiet" || c.state !== "running") return;
  if (next < c.currentTime - 0.12) next = c.currentTime;
  while (next < c.currentTime + 0.096) {
    if (!muted) beat(Math.max(c.currentTime, next), step);
    step++;
    next +=
      15 /
      (mode === "happy"
        ? 146
        : fever
          ? 170
          : onslaught
            ? 162
            : 138 + stress * 19);
  }
}
export function unlock(off) {
  muted = off;
  if (!c) {
    if (off || !globalThis.AudioContext) return;
    c = new AudioContext();
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 8;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.15;
    limiter.connect(c.destination);
    out = gain(limiter, 0.78);
    score = gain(out, 0.72);
    fx = gain(out, 0.9);
    sea = gain(out, 0);
    buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const a = buf.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    wash = c.createBufferSource();
    wash.buffer = buf;
    wash.loop = true;
    hiss = filter(650, 0.55);
    wash.connect(hiss);
    hiss.connect(sea);
    wash.start();
    tickId = setInterval(sequence, 28);
  }
  if (c.state === "suspended") c.resume().catch(() => {});
  set(out.gain, off ? 0 : 0.8, 0.02);
}
export function state(newMode) {
  const prev = mode;
  mode = newMode;
  if (!c) return;
  if (mode === "quiet") {
    fever = onslaught = false;
    alarmUntil = 0;
    set(sea.gain, 0);
    set(score.gain, 0);
    return;
  }
  if (prev === "quiet" || prev !== mode) {
    step = 0;
    next = c.currentTime + 0.018;
  }
  set(score.gain, mode === "happy" ? 0.81 : 0.71);
  sequence();
}
export function update(g) {
  if (!c) return;
  stress = Math.min(1, 1 - g.space / 60 + g.t * 0.002);
  zone = g.zone;
  fever = g.fever > 0;
  onslaught = g.waveEvent >= 0 && !g.encounter?.bonus;
  if (onslaught) stress = 1;
  if (g.space < 16 && !g.air && c.currentTime >= hitBeat && !muted) {
    hitBeat = c.currentTime + 0.42 + 0.02 * g.space;
    for (const off of [0, 0.117])
      note(106, c.currentTime + off, 0.175, off ? 0.21 : 0.37, "sine", fx, 42);
  }
  set(
    sea.gain,
    g.air ? 0.056 : 0.088 + 0.095 * stress + 0.03 * Math.sin(g.t * 3.21),
    0.2,
  );
  set(
    hiss.frequency,
    g.air ? 2150 : 540 + stress * 340 + Math.abs(g.v) * 19,
    0.17,
  );
}
export function cue(name, num) {
  if (!c || muted) return;
  let t = c.currentTime;
  if (name === "shell" || name === "star")
    pluck(
      (name === "star" ? 12 : 0) +
        [72, 74, 76, 79, 81, 84, 86, 91][(num - 1) % 8],
      t,
      0.25,
      0.41,
      fx,
    );
  if (name === "flight") {
    [72, 76, 79, 84, 88, 91].forEach((x, i) =>
      pluck(x, t + i * 0.054, 0.21, 0.57, fx),
    );
    note(690, t + 0.19, 0.25, 0.106, "sine", fx, 1580);
    note(1480, t + 0.423, 0.225, 0.091, "sine", fx, 1070);
    air(t, 0.63, 0.28, 1650, fx);
  }
  if (name === "fever" || name === "comeback" || name === "escape") {
    const rush = name === "fever";
    [62, 69, 74, 78, 81, 86].forEach((n, i) =>
      pluck(
        n,
        t + i * (rush ? 0.042 : 0.058),
        0.144,
        0.48,
        fx,
        i % 2 ? 0.31 : -0.31,
      ),
    );
    note(191, t, 0.31, 0.35, "sine", fx, 48);
    if (rush || name === "escape") {
      for (let i = 0; i < 9; i++) {
        air(
          t + i * 0.064,
          0.105,
          0.095 + (i % 3) * 0.022,
          1500 + (i % 4) * 445,
          fx,
        );
        air(t + i * 0.064 + 0.015, 0.096, 0.06, 3450, fx);
      }
      for (let j = 0; j < 4; j++)
        note(
          379 + j * 29,
          t + j * 0.034,
          0.59,
          0.027,
          "triangle",
          fx,
          645 + j * 51,
          j % 2 ? 0.5 : -0.5,
        );
    }
  }
  if (
    name === "pearl" ||
    name === "fish" ||
    name === "good" ||
    name === "bounce" ||
    name === "pod"
  ) {
    const n = name === "pearl" ? 79 + num * 2 : 74;
    pluck(n, t, 0.18, 0.41, fx, -0.37);
    pluck(n + 7, t + 0.085, 0.15, 0.37, fx, 0.37);
    if (name === "bounce") note(182, t, 0.41, 0.17, "sine", fx, 911);
  }
  if (name === "smash") {
    air(t, 0.19, 0.48, 1860, fx);
    note(202, t, 0.17, 0.22, "triangle", fx, 46);
    air(t + 0.072, 0.12, 0.24, 4312, fx);
  }
  if (name === "drop") {
    air(t, 1.46, 0.57, 466, fx);
    note(116, t, 1.24, 0.25, "sine", fx, 34);
  }
  if (name === "close") note(320, t, 0.42, 0.2, "triangle", fx, 73);
  if (name === "warning") {
    alarmUntil = t + 0.42;
    if (num === 5) note(230, t, 0.93, 0.215, "sine", fx, 85);
    if (num === 7 || num === 0)
      for (let f of [108, 151])
        note(f, t, 0.84, 0.11, "sawtooth", fx, f * 0.91);
    if (num === 9 || num === 10 || num === 2)
      for (let j = 0; j < 4; j++)
        air(t + 0.18 * j, 0.61, 0.38, 125 + j * 45, fx);
    if (num === 3 || num === 12 || num === 11)
      note(78, t, 1.09, 0.21, "triangle", fx, 31);
    if (num === 4 || num === 6 || num === 1)
      air(t + 0.09, 0.94, 0.39, num === 1 ? 3800 : 834, fx);

    for (let j = 0; j < 3; j++)
      note(231, t + j * 0.22, 0.21, 0.17, "triangle", fx, 130);
    air(t, 0.9, 0.24, 244, fx);
  }
  if (name === "zone") {
    [62, 69, 74].forEach((q, i) => pluck(q, t + i * 0.094, 0.175, 0.61, fx));
  }
  if (name === "ramp") note(196, t, 0.47, 0.15, "triangle", fx, 988);
  if (name === "jump") {
    air(t, 0.31, 0.225, 1500, fx);
    note(172, t, 0.23, 0.071, "sine", fx, 520);
  }
  if (name === "land" || name === "splash") {
    air(t, 0.43, 0.22, 1100, fx);
    air(t + 0.026, 0.36, 0.141, 3900, fx);
  }
  if (["block", "trick", "turtle", "skim"].includes(name))
    [74, 81, 86].forEach((n, i) => pluck(n, t + i * 0.06, 0.173, 0.342, fx));
  if (name === "hit" || name === "end") {
    air(t, 0.58, 0.55, 316, fx);
    note(139, t, 0.52, 0.36, "triangle", fx, 34);
    if (name === "end") {
      air(t, 0.84, 0.42, 1930, fx);
      [69, 65, 62, 50].forEach((v, i) =>
        pluck(v, t + 0.18 + i * 0.16, 0.21, 1.1, fx),
      );
    }
  }
  if (name === "whale") {
    note(157, t, 0.84, 0.32, "triangle", fx, 69);
    air(t, 0.61, 0.32, 995, fx);
  }
  if (name === "danger")
    for (let i = 0; i < 2; i++)
      note(480, t + 0.21 * i, 0.192, 0.152, "triangle", fx, 353);
}
