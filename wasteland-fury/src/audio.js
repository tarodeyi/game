const recordings = "__RECORDINGS__";
let level = 0.78,
  ctx,
  bus,
  motor,
  rev,
  active,
  channel,
  idx = -1,
  intro = 0,
  token = 0,
  muted = false;
const decoded = [];
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 4;
    comp.ratio.value = 10;
    comp.attack.value = 0.002;
    comp.release.value = 0.095;
    bus.connect(comp);
    comp.connect(ctx.destination);
    bus.gain.value = muted ? 0 : 0.77;
    motor = ctx.createOscillator();
    rev = ctx.createGain();
    rev.gain.value = 0;
    motor.type = "triangle";
    motor.connect(rev);
    rev.connect(bus);
    motor.start();
  }
  ctx.resume().catch(() => {});
}
export function mute(v) {
  muted = v;
  if (bus) bus.gain.setTargetAtTime(v ? 0 : 0.77, ctx.currentTime, 0.035);
}
export function driveSound(v, race) {
  if (!ctx) return;
  motor.frequency.setTargetAtTime(32 + v * 1.84, ctx.currentTime, 0.04);
  rev.gain.setTargetAtTime(race ? 0.074 : 0, ctx.currentTime, 0.07);
}
export function volume(v) {
  level = v;
  if (channel) {
    channel.gain.cancelScheduledValues(ctx.currentTime);
    channel.gain.setTargetAtTime(v, ctx.currentTime, 0.073);
  }
}
export async function score(n) {
  if (!ctx) return;
  if (n === idx && active) {
    volume(0.78);
    return;
  }
  let serial = ++token;
  idx = n;
  level = 0.78;
  try {
    if (!decoded[n])
      decoded[n] = await ctx.decodeAudioData(
        Uint8Array.from(atob(recordings[n]), (c) => c.charCodeAt(0)).buffer,
      );
    if (token !== serial) return;
    let t = ctx.currentTime;
    if (active) {
      channel.gain.setTargetAtTime(0, t, 0.08);
      active.stop(t + 0.42);
    }
    channel = ctx.createGain();
    channel.gain.value = 0;
    channel.connect(bus);
    active = ctx.createBufferSource();
    active.buffer = decoded[n];
    active.loop = true;
    active.connect(channel);
    active.start(t);
    intro = t;
    channel.gain.linearRampToValueAtTime(level, t + 0.25);
  } catch (e) {
    console.warn("Music decode", e);
  }
}
export function beat(bpm) {
  return ctx
    ? Math.exp(-((((ctx.currentTime - intro) * bpm) / 60) % 1) * 7)
    : 0;
}
export function sfx(f, end, d = 0.18, v = 0.12, wave = "triangle", wait = 0) {
  if (!ctx || muted) return;
  let a = ctx.currentTime + wait,
    g = ctx.createGain(),
    o = ctx.createOscillator();
  o.type = wave;
  o.frequency.setValueAtTime(f, a);
  o.frequency.exponentialRampToValueAtTime(end, a + d);
  g.gain.setValueAtTime(0.001, a);
  g.gain.linearRampToValueAtTime(v, a + 0.008);
  g.gain.exponentialRampToValueAtTime(0.001, a + d);
  o.connect(g);
  g.connect(bus);
  o.start(a);
  o.stop(a + d);
}
export function jingle(win) {
  for (let [i, p] of (win
    ? [294, 440, 587, 880, 1175]
    : [393, 330, 220, 110]
  ).entries())
    sfx(p, p, 0.48, 0.19, "triangle", i * 0.095);
}
