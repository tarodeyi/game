export function sound(profile, save, state) {
  const audioIcons = document.querySelectorAll(".audio");
  let au = null,
    master,
    track = 0;
  function tone(
    hz,
    endHz,
    len = 0.16,
    vol = 0.07,
    wave = "triangle",
    delay = 0,
  ) {
    if (!au || profile.muted || document.hidden) return;
    const o = au.createOscillator(),
      v = au.createGain(),
      start = au.currentTime + delay;
    o.type = wave;
    o.frequency.setValueAtTime(hz, start);
    o.frequency.exponentialRampToValueAtTime(endHz, start + len);
    v.gain.setValueAtTime(0.0001, start);
    v.gain.exponentialRampToValueAtTime(vol, start + 0.012);
    v.gain.exponentialRampToValueAtTime(0.0001, start + len);
    o.connect(v).connect(master);
    o.start(start);
    o.stop(start + len + 0.02);
  }
  function unlockSound() {
    if (!window.AudioContext) return;
    if (!au) {
      au = new AudioContext();
      master = au.createGain();
      master.connect(au.destination);
      setInterval(() => {
        if (document.hidden || profile.muted) return;
        const n = track++ % 32,
          live = state(),
          boss = live && live.boss;
        const hz =
          (boss ? 98 : 130.81) * 2 ** ([0, -4, 3, -2][Math.floor(n / 8)] / 12);
        if (n % 2 === 0) tone(hz * 0.5, hz * 0.5, 0.34, 0.075);
        const f = hz * 2 ** ([12, 19, 15, 22, 24, 19, 15, 10][n % 8] / 12);
        if (n % 2 === 0 || live) tone(f, f, 0.28, live ? 0.044 : 0.027);
        if (live && n % 4 === 0) tone(153, 38, 0.28, 0.14, "sine");
        if (live && n % 4 === 2) tone(800, 150, 0.11, 0.023, "square");
        if (boss) {
          tone(hz, hz * 1.01, 0.22, 0.057, "sawtooth");
          tone(3500, 550, 0.05, 0.014, "square", 0.11);
        }
      }, 194);
    }
    master.gain.value = profile.muted ? 0 : 0.78;
    if (au.state !== "running") au.resume();
  }
  function cue(type) {
    if (type === "alarm") tone(380, 135, 0.46, 0.14, "sawtooth");
    else if (type === "blast" || type === "ult") {
      tone(700, 39, 0.45, 0.16, "triangle");
      tone(200, 40, 0.36, 0.09, "square");
    } else if (type === "win")
      [0, 4, 7, 12].forEach((m, i) =>
        tone(
          440 * 2 ** (m / 12),
          440 * 2 ** (m / 12),
          0.36,
          0.125,
          "triangle",
          0.081 * i,
        ),
      );
    else tone(335, type === "swap" ? 1270 : 648, 0.19, 0.13);
  }
  addEventListener("pointerdown", unlockSound, { once: true });
  addEventListener("keydown", unlockSound, { once: true });
  function soundIcon() {
    for (const b of audioIcons) {
      b.innerHTML =
        '<svg viewBox="0 0 24 24"><path fill="white" d="M3 9H7L13 4V20L7 15H3Z"/><path d="' +
        (profile.muted
          ? "M16 9L22 15M16 15L22 9"
          : "M16 8Q20 12 16 16M19 5Q26 12 19 19") +
        '" fill="none" stroke="white" stroke-width="2"/></svg>';
      b.setAttribute("aria-label", profile.muted ? "打开声音" : "关闭声音");
      b.onclick = () => {
        profile.muted = !profile.muted;
        unlockSound();
        soundIcon();
        save();
      };
    }
  }
  soundIcon();
  let noise,
    hitAt = -1;
  function punch(hard) {
    if (
      !au ||
      profile.muted ||
      document.hidden ||
      au.currentTime - hitAt < (hard ? 0.042 : 0.072)
    )
      return;
    hitAt = au.currentTime;
    if (!noise) {
      noise = au.createBuffer(
        1,
        Math.ceil(au.sampleRate * 0.14),
        au.sampleRate,
      );
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = au.createBufferSource(),
      filter = au.createBiquadFilter(),
      vol = au.createGain();
    src.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = hard ? 820 : 1690;
    vol.gain.setValueAtTime(hard ? 0.31 : 0.15, hitAt);
    vol.gain.exponentialRampToValueAtTime(0.001, hitAt + (hard ? 0.13 : 0.063));
    src.connect(filter).connect(vol).connect(master);
    src.start();
    tone(
      hard ? 172 : 266,
      hard ? 38 : 87,
      hard ? 0.2 : 0.078,
      hard ? 0.21 : 0.09,
      "sine",
    );
    if (hard) tone(705, 94, 0.08, 0.055, "triangle");
  }
  return function (v) {
    if (v === "tap" || v === "impact") {
      punch(v === "impact");
      return;
    }
    if (v === "windup") {
      tone(186, 510, 0.22, 0.039, "sine");
      return;
    }
    if (v === "swish") {
      tone(240, 1020, 0.09, 0.052);
      tone(896, 64, 0.16, 0.067, "triangle", 0.03);
      return;
    }
    if (v === "break") {
      tone(1460, 370, 0.19, 0.09);
      tone(1876, 821, 0.28, 0.047, "sine", 0.035);
      return;
    }
    if (v === "kill") tone(270, 72, 0.11, 0.055);
    else if (v === "fire") tone(700, 183, 0.084, 0.033);
    else if (v === "ouch") tone(177, 62, 0.21, 0.1, "sawtooth");
    else if (v === "level") cue("win");
    else cue(v);
  };
}
