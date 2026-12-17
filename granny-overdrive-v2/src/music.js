import samples from "./voice.js";
let ac,
  bus,
  drums,
  fx,
  tape,
  noise,
  beat = 0,
  when = 0,
  mode = "off",
  muted = false,
  until = 0,
  engine,
  level,
  g;
const bank = {},
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
function gain(parent, vol) {
  const a = ac.createGain();
  a.gain.value = vol;
  a.connect(parent);
  return a;
}
function tone(f, t, len, volume, kind = "sine", dest = drums, slide = f) {
  const o = ac.createOscillator(),
    a = gain(dest, 0);
  o.type = kind;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(slide, t + len * 0.84);
  a.gain.setValueAtTime(0.00001, t);
  a.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.012, len / 7));
  a.gain.exponentialRampToValueAtTime(0.00003, t + len);
  o.connect(a);
  o.start(t);
  o.stop(t + len + 0.006);
}
function hat(t, d, v, f = 6400, dest = drums) {
  const n = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    a = gain(dest, 0);
  n.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = f;
  filter.Q.value = 0.64;
  a.gain.setValueAtTime(0.0001, t);
  a.gain.linearRampToValueAtTime(v, t + 0.009);
  a.gain.exponentialRampToValueAtTime(0.00001, t + d);
  n.connect(filter);
  filter.connect(a);
  n.start(t, Math.random());
  n.stop(t + d + 0.012);
}
function voice(k, t, speed = 1, v = 0.74) {
  if (!bank[k] || muted) return;
  const n = ac.createBufferSource();
  n.buffer = bank[k].a;
  n.playbackRate.value = speed;
  n.connect(gain(tape, v));
  n.start(t, bank[k].offset);
}
function key(n, t, v = 0.16, d = 0.285, dest = drums) {
  tone(hz(n), t, d, v, "triangle", dest);
  tone(hz(n + 12) * 1.006, t, d * 0.53, v * 0.28, "sine", dest);
}
function music(t, k) {
  const i = k % 16,
    b = Math.floor(k / 16) % 8,
    root = [50, 50, 55, 57, 50, 59, 55, 57][b],
    crazy = g?.rush > 0,
    home = mode === "end" || mode === "launch",
    peak = g?.final;
  if (t < until) return;
  if (mode === "launch") {
    if (i % 4 === 0) {
      tone(104, t, 0.31, 0.43, "sine", drums, 42);
      key(50, t, 0.2, 0.36);
    }
    if (i % 2 === 1) {
      hat(t, 0.108, 0.26, 1800);
      tone(205, t, 0.14, 0.2, "triangle", drums, 88);
    }
    if (i === 0) voice("sale", t, 1.14, 0.91);
    return;
  }
  if (home) {
    if (i % 4 === 0) {
      key(50 + (i === 4 || i === 12 ? 7 : 0), t, 0.24, 0.43);
      key(74 + [0, 4, 7, 4][i / 4], t, 0.14, 0.43);
    }
    if (i % 4 === 2) {
      [62, 66, 69].forEach((n) => key(n, t, 0.077, 0.21));
      hat(t, 0.12, 0.14, 3200);
    }
    return;
  }
  const dancing = g?.zone === 1 || g?.zone === 3,
    combo = g?.combo > 0 && g?.chain > 1;
  if ([0, 3, 4, 7, 10, 12, 14].includes(i)) {
    const n = root + [12, 12, 19, 16, 12, 19, 24, 19][i >> 1],
      f = hz(n);
    const vol = dancing || crazy ? 0.111 : 0.065;
    tone(f * 0.93, t, 0.19, vol, "sawtooth", drums, f * 1.04);
    tone(f * 1.005, t, 0.215, vol * 1.6, "triangle", drums, f);
  }
  if (i === 15 || (i === 6 && dancing))
    tone(812, t, 0.143, 0.069, "sine", drums, 192);
  if (combo && i % 2) {
    hat(t, 0.088, 0.12, 4100);
    key(root + 24 + (i % 4 === 1 ? 7 : 0), t, 0.083, 0.193);
  }
  if (peak && i % 4 === 3) tone(99, t, 0.21, 0.26, "sine", drums, 51);
  if (g?.jump > 0 && !crazy && i % 2 === 0) {
    key(86 + (i % 5), t, 0.138, 0.43);
    return;
  }
  if (i % 4 === 0 || (crazy && i === 14)) {
    tone(177, t, 0.29, 0.52, "sine", drums, 39);
    hat(t, 0.042, 0.135, 1100);
  }
  if (i === 4 || i === 12) {
    hat(t, 0.16, 0.32, 1650);
    hat(t + 0.017, 0.112, 0.21, 2400);
    tone(194, t, 0.139, 0.24, "triangle", drums, 95);
  }
  if (i % 2 === 0 || crazy || peak)
    hat(t, i % 4 === 2 ? 0.13 : 0.053, i % 4 === 2 ? 0.124 : 0.066);
  if ([0, 3, 6, 8, 10, 14].includes(i)) {
    const bass = hz(root - 12 + ([6, 14].includes(i) ? 7 : 0));
    tone(bass, t, 0.33, 0.31);
    tone(bass * 2, t, 0.21, 0.13, "triangle");
  }
  if (i % 4 === 2 || i === 7) {
    for (let sem of [0, root === 59 ? 3 : 4, 7]) {
      const f = hz(root + sem + 12);
      tone(f, t, 0.157, 0.067, "triangle");
      tone(f * 1.008, t, 0.129, 0.032, "square");
    }
  }
  const melody = [
    74, 78, 81, 83, 81, 78, 76, 74, 74, 78, 81, 86, 84, 81, 78, 76, 79, 79, 83,
    86, 88, 86, 83, 79, 81, 85, 88, 90, 88, 85, 81, 76,
  ];
  if (i % 2 === 0 && (!(b % 2) || i >= 8 || crazy)) {
    const n = melody[(b % 4) * 8 + (i >> 1)];
    key(n, t, crazy ? 0.167 : 0.117, 0.26);
    tone(hz(n) * 0.51, t, 0.143, 0.066, "triangle", drums, hz(n - 12));
  }
  if ((b % 4 === 1 || (crazy && b % 2 === 0)) && [0, 2, 8, 10].includes(i))
    voice(
      i % 8 === 0 ? "go" : "granny",
      t,
      i % 8 === 0 ? 1.11 : 1.07,
      i % 8 === 0 ? 0.57 : 0.68,
    );
  if (b % 8 === 3 && [0, 4, 8].includes(i))
    voice(g?.offer ? "go" : "eggs", t, 0.98 + i * 0.028, 0.71);
  if (b % 8 === 7 && i === 0) voice("sale", t, 1.16, 0.71);
  if (b % 8 === 7 && [8, 10, 12].includes(i))
    voice("go", t, 0.91 + i * 0.041, 0.59);
  if (crazy && i % 2) {
    const n = root + [12, 19, 24, 22][(i >> 1) % 4];
    tone(hz(n), t, 0.109, 0.061, "sawtooth");
    if (i === 7 || i === 15) hat(t, 0.206, 0.18, 4200);
  }
  if (g?.drift > 0.44 && i % 2 === 1)
    key(root + 24 + (i % 4 === 1 ? 0 : 7), t, 0.076, 0.134);
}
function tick() {
  if (!ac || ac.state !== "running" || mode === "off" || muted) return;
  if (when < ac.currentTime - 0.13) when = ac.currentTime;
  while (when < ac.currentTime + 0.098) {
    music(Math.max(ac.currentTime, when), beat++);
    when +=
      15 /
      (mode === "end"
        ? 99
        : mode === "launch"
          ? 113
          : g?.rush
            ? 168
            : g?.final
              ? 159
              : 146);
  }
}
export function unlock(mute = false) {
  muted = mute;
  if (!ac) {
    if (!globalThis.AudioContext) return;
    ac = new AudioContext();
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.ratio.value = 8;
    limit.attack.value = 0.003;
    limit.release.value = 0.15;
    limit.connect(ac.destination);
    bus = gain(limit, 0.84);
    drums = gain(bus, 0.77);
    fx = gain(bus, 0.85);
    tape = gain(bus, 0.91);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    level = gain(bus, 0);
    engine = ac.createOscillator();
    engine.type = "triangle";
    engine.connect(level);
    engine.start();
    for (let [k, s] of Object.entries(samples)) {
      const bytes = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer)
        .then((a) => {
          const data = a.getChannelData(0);
          const offset = Math.max(
            0,
            data.findIndex((v) => Math.abs(v) > 0.009) / a.sampleRate - 0.018,
          );
          bank[k] = { a, offset };
        })
        .catch(() => {});
    }
    setInterval(tick, 28);
  }
  if (ac.state === "suspended") ac.resume().catch(() => {});
  bus.gain.setTargetAtTime(mute ? 0 : 0.86, ac.currentTime, 0.012);
}
export function state(m, r) {
  mode = m;
  g = r;
  beat = 0;
  if (!ac) return;
  when = ac.currentTime + 0.03;
  until = 0;
  for (let a of [drums, fx, tape, level])
    a.gain.cancelScheduledValues(ac.currentTime);
  drums.gain.setTargetAtTime(m === "off" ? 0 : 0.75, ac.currentTime, 0.019);
  tape.gain.setTargetAtTime(m === "off" ? 0 : 0.97, ac.currentTime, 0.018);
  fx.gain.setTargetAtTime(m === "off" ? 0 : 0.91, ac.currentTime, 0.018);
  level.gain.setTargetAtTime(0, ac.currentTime, 0.025);
  tick();
}
export function update(r) {
  if (!ac || mode !== "race") return;
  g = r;
  engine.frequency.setTargetAtTime(
    41 + g.v * 1.41 + g.drift * 11,
    ac.currentTime,
    0.06,
  );
  level.gain.setTargetAtTime(
    (g.rush ? 0.115 : 0.034) + g.v * 0.00067,
    ac.currentTime,
    0.041,
  );
}
export function cue(k, n, j) {
  if (!ac || muted) return;
  const t = ac.currentTime;
  if (k === "stock" && n === 1) voice("last", t, 1.19, 0.97);
  if (k === "dog") {
    voice("dog", t, 1.13, 1);
    for (let j = 0; j < 2; j++)
      tone(560, t + 0.21 * j, 0.17, 0.18, "square", fx, 184);
  }
  if (k === "warn") {
    if (n === "bar" || n === "door") voice("duck", t, 1.09, 0.97);
    else {
      tone(442, t, 0.14, 0.16, "triangle", fx, 722);
      tone(442, t + 0.156, 0.14, 0.16, "triangle", fx, 722);
    }
  }
  if (k === "ready" || k === "gate") {
    for (let j of [0, 1, 2]) key(76 + 5 * j, t + j * 0.081, 0.22, 0.32, fx);
  }
  if (k === "duck") tone(810, t, 0.28, 0.16, "sine", fx, 109);
  if (k === "tier" && n === 3) voice("laugh", t, 1.36, 0.68);
  if (k === "egg") {
    key([74, 78, 81, 83, 86, 88, 90, 93][(n - 1) % 8], t, 0.175, 0.31, fx);
  }
  if (k === "tap") tone(285 + n * 14, t, 0.145, 0.18, "triangle", fx, 171);
  if (k === "deal") {
    until = t + 0.67;
    drums.gain.setTargetAtTime(0.021, t, 0.04);
    voice("sonny", t + 0.016, 1.27, 1.1);
    key(86, t, 0.23, 0.25, fx);
  }
  if (k === "rush") {
    drums.gain.setTargetAtTime(0.94, t, 0.02);
    when = t + 0.018;
    beat = 0;
    hat(t, 0.74, 0.48, 1150, fx);
    tone(214, t, 0.67, 0.47, "triangle", fx, 39);
    voice("go", t + 0.06, 1.14);
  }
  if (k === "settle") drums.gain.setTargetAtTime(0.74, t, 0.04);
  if (k === "horn" || k === "final")
    voice(k === "final" ? "hurry" : "shop", t, 1.21, 0.81);
  if (k === "end") voice("laugh", t, 1.02, 0.86);
  if (k === "pass") {
    key([74, 78, 81, 86, 90][Math.min(4, j - 1)], t, 0.24, 0.44, fx);
    hat(t, 0.39, 0.26, 790, fx);
    if (n === 2) voice("move", t, 1.16);
  }
  if (["jump", "ramp", "drift", "cut"].includes(k)) {
    tone(161, t, 0.42, 0.149, "triangle", fx, 771);
    hat(t, 0.37, 0.179, 2550, fx);
  }
  if (k === "hit" || k === "bump" || k === "smash" || k === "toss") {
    hat(t, 0.37, 0.41, 645, fx);
    tone(225, t, 0.49, 0.28, "triangle", fx, 39);
    tone(321, t + 0.104, 0.282, 0.131, "square", fx, 62);
  }
  if (k === "item" || k === "clear" || k === "finish" || k === "zone")
    [74, 78, 81, 86].forEach((q, i) => key(q, t + i * 0.069, 0.173, 0.477, fx));
  if (k === "land" || k === "launch") tone(126, t, 0.36, 0.39, "sine", fx, 36);
  if (k === "launch") voice("go", t, 0.97);
}
