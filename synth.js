// 破产湾跳跳舞：144 BPM，36 小节。每个十六分音符正好占 2500 个采样点。
// 乐器和谱面均在本地合成，两个播放后端共用一份 PCM。
export const hz = 24000
const tick = 2500,
  tau = Math.PI * 2,
  sin = Math.sin
const chords = [
  [38, 54, 57, 61, 64],
  [35, 54, 57, 62, 66],
  [31, 55, 59, 62, 66],
  [33, 55, 59, 61, 64],
  [40, 55, 59, 62, 66],
  [42, 57, 61, 64, 69],
  [36, 55, 59, 62, 64],
  [33, 55, 57, 62, 64],
]
// [拍内位置、音高、时值]
const phrases = [
  [
    [0, 74, 2],
    [3, 78, 1],
    [5, 81, 2],
    [8, 76, 1],
    [10, 78, 2],
    [14, 73, 1],
  ],
  [
    [0, 74, 3],
    [4, 71, 1],
    [6, 78, 2],
    [11, 76, 1],
    [12, 74, 2],
  ],
  [
    [1, 71, 1],
    [2, 74, 2],
    [6, 79, 3],
    [10, 78, 1],
    [12, 74, 2],
    [15, 71, 1],
  ],
  [
    [0, 73, 2],
    [4, 76, 3],
    [9, 69, 1],
    [11, 73, 2],
    [14, 76, 1],
  ],
  [
    [0, 79, 3],
    [4, 78, 1],
    [7, 76, 2],
    [10, 71, 1],
    [12, 74, 2],
  ],
  [
    [0, 73, 1],
    [2, 76, 2],
    [6, 81, 3],
    [10, 78, 1],
    [12, 76, 2],
  ],
  [
    [0, 76, 2],
    [3, 79, 2],
    [6, 83, 2],
    [10, 79, 1],
    [11, 76, 2],
    [14, 74, 1],
  ],
  [
    [0, 76, 2],
    [3, 74, 2],
    [7, 69, 2],
    [10, 71, 2],
    [13, 73, 2],
  ],
]
const form = [
  0, 1, 2, 3, 0, 5, 4, 7, 2, 3, 5, 1, 4, 6, 7, 3, 1, 5, 2, 4, 6, 2, 7, 3, 0, 1,
  2, 3, 0, 5, 4, 3, 2, 6, 7, 3,
]
let pcm
export function compose() {
  if (pcm) return pcm
  const out = new Float32Array(36 * 16 * tick),
    voices = new Map()
  let seed = 5289
  const noise = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  function sound(kind, note, len) {
    const key = kind + "/" + note + "/" + len
    if (voices.has(key)) return voices.get(key)
    const samples = new Float32Array(Math.round(len * tick))
    const freq = 440 * 2 ** ((note - 69) / 12)
    let last = 0
    for (let i = 0; i < samples.length; i++) {
      const t = i / hz,
        phase = freq * t * tau
      const gate = Math.min(
        1,
        i / (kind === "pluck" ? 75 : 36),
        (samples.length - i) / 240,
      )
      let y
      if (kind === "kick") {
        y =
          sin(tau * (53 * t + 3.8 * (1 - Math.exp(-44 * t)))) *
            Math.exp(-12 * t) +
          noise() * 0.23 * Math.exp(-250 * t)
      } else if (kind === "hat" || kind === "snap") {
        const r = noise(),
          h = (r - last) * 0.68
        last = r
        y =
          kind === "hat"
            ? h * Math.exp((-64 * t) / len)
            : (0.58 * r + 0.33 * h + 0.25 * sin(201 * t * tau)) *
              Math.exp(-19 * t) *
              (0.75 + 0.25 * Math.cos(t * 436))
      } else if (kind === "bass") {
        y =
          (0.68 * sin(phase) + 0.32 * sin(phase * 2) + 0.15 * sin(phase * 3)) *
          Math.exp(-3 * t)
      } else if (kind === "keys") {
        y =
          (sin(phase + 0.39 * sin(phase * 2)) + 0.38 * sin(phase * 1.004)) *
          Math.exp(-10 * t)
      } else if (kind === "bell") {
        y =
          (sin(phase) + 0.34 * sin(phase * 3.01) * Math.exp(-15 * t)) *
          Math.exp(-6 * t)
      } else {
        y =
          (0.68 * sin(phase + 0.49 * sin(phase) * Math.exp(-9 * t)) +
            0.32 * sin(phase * 1.006) +
            0.19 * sin(phase * 3)) *
          Math.exp(-4.7 * t)
      }
      samples[i] = y * gate
    }
    voices.set(key, samples)
    return samples
  }
  for (let bar = 0; bar < form.length; bar++) {
    const c = form[bar],
      [root, ...chord] = chords[c]
    const light = bar >= 16 && bar < 20,
      hook = bar >= 24
    function add(pos, kind, note, len, gain) {
      const wave = sound(kind, note, len)
      const start = Math.round((bar * 16 + pos) * tick)
      for (let i = 0; i < wave.length; i++)
        out[(start + i) % out.length] += gain * wave[i]
    }
    for (const t of light ? [0, 10] : [0, 4, 8, 12])
      add(t, "kick", 0, 2.65, 0.69)
    for (const t of [4, 12]) {
      add(t, "snap", 0, 1.68, 0.39)
      add(t + 0.11, "snap", 0, 1.28, 0.2)
    }
    for (let t = 0; t < 16; t += 2)
      add(t, "hat", 0, t % 4 ? 1.21 : 0.59, t % 4 ? 0.17 : 0.073)
    if (bar % 4 === 3)
      for (const t of [13, 14, 15, 15.5])
        add(t, "snap", 0, 0.63, 0.1 + (t - 13) * 0.062)
    for (const t of [0, 3, 6, 8, 11, 14])
      add(
        t,
        "bass",
        root + (t === 3 ? 12 : t === 11 ? 7 : 0),
        t % 4 === 0 ? 2.55 : 1.33,
        0.35,
      )
    for (const t of light ? [2, 10] : [2, 6, 10, 13])
      chord.forEach((n, j) => add(t + j * 0.028, "keys", n, 1.82, 0.092))
    if (!light) {
      for (const [t, n, d] of phrases[c]) {
        const k = bar >= 8 && bar < 16 ? "bell" : "pluck"
        add(t, k, n, d + 0.32, 0.24)
        add(t + 3, k, n, d + 0.27, 0.046)
        if (hook) add(t, "keys", n - 12, d + 0.3, 0.125)
      }
    }
    if (light || bar % 4 === 3 || (hook && bar % 2 === 1)) {
      for (const t of light ? [0, 3, 5, 8, 11, 14] : [9, 12, 14])
        add(t, "bell", chord[(bar + t) % 4] + 12, 2.26, light ? 0.21 : 0.116)
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.12) * 0.91
  pcm = out
  return pcm
}

// 无 AudioContext 时，把同一段合成结果封成内存 WAV 供浏览器直接播放。
export function wav() {
  const samples = compose(),
    bytes = new ArrayBuffer(44 + samples.length * 2),
    v = new DataView(bytes)
  const text = (offset, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i))
  }
  const short = (at, x) => v.setUint16(at, x, true),
    long = (at, x) => v.setUint32(at, x, true)
  text(0, "RIFF")
  long(4, bytes.byteLength - 8)
  text(8, "WAVEfmt ")
  long(16, 16)
  short(20, 1)
  short(22, 1)
  long(24, hz)
  long(28, hz * 2)
  short(32, 2)
  short(34, 16)
  text(36, "data")
  long(40, bytes.byteLength - 44)
  for (let i = 0; i < samples.length; i++)
    v.setInt16(44 + 2 * i, Math.round(samples[i] * 32767), true)
  return bytes
}
