import * as THREE from 'three'
import layout from './layout.html?raw'
import theme from './theme.css?raw'
import buttons from './buttons.css?raw'
import { connectPads } from './pads.js'
import heroImage from './art/hero.png?url'
import cityImage from './art/city.png?url'
import oceanImage from './art/ocean.png?url'
import sakuraImage from './art/sakura.png?url'
import skyImage from './art/sky.png?url'
import orbitImage from './art/orbit.png?url'
import auroraImage from './art/aurora.png?url'

export function mountVoyage(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' })
  const backdrops = [cityImage, oceanImage, sakuraImage, skyImage, orbitImage, auroraImage]
  root.innerHTML = '<style>' + theme + buttons + '</style><div class="stage">' + layout + '</div>'
  root.getElementById('hero').style.backgroundImage = 'url("' + heroImage + '")'
  const bar = root.getElementById('pads'),
    abort = new AbortController()
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: abort.signal })
  let disposed = false,
    blocked = false,
    raf = 0
  function suspend() {
    if (state === 'run') pauseGame()
    if (previewing) {
      stopAudio()
      menu()
    }
  }

  // ── 音乐编排与音频时钟 ──
  const songs = [
    {
      name: 'Peach Horizon',
      bpm: 100,
      level: 'EASY',
      key: 62,
      root: [-7, -5, -8, -3, -7, -5, 0, -3],
      a: [
        '2...4.5.4...2...',
        '1...2...4.2.1...',
        '0...2.4.6...5.4.',
        '2.....1.0.......',
        '2.4.5...7...6.5.',
        '4...2...1...2.4.',
        '2...1.0...1.2...',
        '1.......0.......',
      ],
    },
    {
      name: 'Tidal Echo',
      bpm: 118,
      level: 'NORMAL',
      key: 65,
      root: [-3, -7, 0, -5, -3, -7, -8, -5],
      a: [
        '4..2..0.2...4.5.',
        '7...5.4..2..0...',
        '2..4..5.4...2.1.',
        '1...2.1..4......',
        '4..5..7.9...7.4.',
        '5...4.2..0..2...',
        '4..2..1.2...4.2.',
        '1...0.1..2..1...',
      ],
    },
    {
      name: 'Solar Circuit',
      bpm: 138,
      level: 'HARD',
      key: 60,
      root: [-3, -5, -7, -8, -3, -5, -7, -5],
      a: [
        '5.5.4..2..4.5.7.',
        '8.7.4..1..2.1...',
        '2.2.0..2..4.5.4.',
        '2...1.2.4..1....',
        '5.5.7..9..7.5.4.',
        '1.1.4..7..4.2.1.',
        '2...4.5.7..5..4.',
        '1..2..4.1.......',
      ],
    },
  ]
  const scale = [0, 2, 4, 5, 7, 9, 11],
    hz = (n) => 440 * 2 ** ((n - 69) / 12)
  const pace = 0.80, approach = 2.45 / pace
  const playBpm = song => Math.min(90, Number((song.bpm * pace).toFixed(2)))
  function arrange(id) {
    let s = songs[id],
      mix = s.mix
    id = s.rank
    let ev = [],
      notes = [],
      step = 60 / playBpm(s)
    const add = (beat, k, n, v, d, p = 0) => ev.push({ beat, k, n, v, d: d * step, p })
    const note = (beat, l, len = 0) => notes.push({ beat, l, len })
    for (let bar = 0; bar < 32; bar++) {
      let b = bar * 4,
        i = bar % 8,
        part = bar >> 3,
        r = s.root[i],
        root = s.key + r,
        minor = [-3, -8].includes(r),
        ch = [root, root + (minor ? 3 : 4), root + 7, root + (minor || r == -5 ? 10 : 11)]
      let calm = bar < 4 || (bar >= 16 && bar < 20),
        end = bar === 31
      if (end) ch = [s.key - 12, s.key - 5, s.key, s.key + 4]
      ch.forEach((n, j) => {
        add(b, 'pad', n, 0.049, 3.8, (j - 1.5) * 0.36)
        if (!end)
          for (let t of id === 1 ? [0, 1.5, 3] : [0, 2.5])
            add(b + t, 'keys', n + 12, 0.038, t === 0 ? 1.3 : 0.66, ((j % 2) - 0.5) * 1.1)
      })
      if (!end) {
        for (let t of calm
          ? [0, 2]
          : id === 2
            ? [0.5, 1.5, 2.5, 3.5]
            : id === 1
              ? [0, 0.75, 1.5, 2.5, 3.5]
              : [0, 1.5, 2, 3.5])
          add(b + t, 'bass', root - 12, 0.15, calm ? 1.65 : 0.43)
        for (let t of calm ? [0, 2] : id === 1 ? [0, 1.5, 2.75] : id === 0 ? [0, 1.5, 2] : [0, 1, 2, 3])
          add(b + t, 'kick', 0, 0.45, 0.5)
        if (bar > 1) for (let t of [1, 3]) add(b + t, 'snare', 0, calm ? 0.09 : 0.19, 0.25)
        if (bar > 0)
          for (let j = 0; j < 8; j++)
            if (!calm || j % 2)
              add(b + j / 2, 'hat', 0, j % 2 ? 0.077 : 0.035, j % 2 ? 0.21 : 0.07, j % 2 ? 0.3 : -0.25)
        if (i === 7) for (let j = 0; j < 4; j++) add(b + 3 + j / 4, 'snare', 0, 0.05 + j * 0.027, 0.14)
        if (part === 1 || part === 3)
          for (let j = 0; j < 8; j++)
            add(
              b + j / 2 + 0.25,
              'bell',
              ch[[0, 1, 2, 3, 2, 1, 3, 1][j]] + 12,
              0.026,
              0.42,
              Math.sin(j * 2) * 0.8,
            )
      } else add(b, 'kick', 0, 0.37, 0.5)
      if (!end && mix >= 3) {
        let pat = [
          [0, 2, 1, 2, 3, 2, 1, 2],
          [0, 1, 2, 1, 2, 3, 2, 1],
          [3, 2, 0, 2, 3, 1, 2, 1],
        ][mix - 3]
        for (let j = 0; j < 8; j++)
          if (mix !== 5 || j % 2 === 0)
            add(
              b + j / 2,
              mix === 4 ? 'keys' : 'bell',
              ch[pat[j]] + 12,
              mix === 5 ? 0.061 : 0.036,
              0.52,
              j % 2 ? -0.4 : 0.4,
            )
      }
      let phrase = end ? '0...............' : s.a[i]
      for (let j = 0; j < 16; j++)
        if (phrase[j] !== '.') {
          let a = +phrase[j],
            n = s.key + scale[a % 7] + 12 * Math.floor(a / 7),
            d = 1
          while (j + d < 16 && phrase[j + d] === '.') d++
          if (part === 2 && j % 4 && i < 4) continue
          add(
            b + j / 4,
            (part === 2 && i < 4) || mix === 3 ? 'keys' : mix === 5 ? 'bell' : 'lead',
            n,
            0.122,
            Math.min(d * 0.225, 2.5),
          )
          if (part === 3) add(b + j / 4, 'bell', n + 12, 0.03, 0.35)
        }
      let l = (bar + part) % 3,
        m = (l + 1) % 3,
        h = (l + 2) % 3
      if (end) {
        note(b, 1, 2.5)
        continue
      }
      if (id === 0) {
        if (bar < 2) {
          note(b, l)
          note(b + 2, m)
        } else if (i === 2 || i === 6 || i === 7) {
          note(b, l, 2)
          if (i !== 7) note(b + 3, h)
        } else {
          note(b, l)
          note(b + 1, m)
          note(b + 2, h)
          if (part === 1 || part === 3) note(b + 3, m)
        }
      } else if (id === 1) {
        if (i === 3 || i === 6) {
          note(b, l, 2.5)
          if (part) note(b + 1, h)
          note(b + 3.25, m)
        } else if (i === 7) {
          note(b, 0, 2)
          note(b, 2, 2)
        } else {
          note(b, l)
          if (i === 4) note(b, h)
          note(b + 1, m)
          note(b + 1.5, h)
          note(b + 2.5, m)
          if (!calm) note(b + 3.5, l)
        }
      } else {
        if (i === 2 || i === 5) {
          note(b, l, 3)
          for (let t of [1, 1.5, 2.5, 3.5]) note(b + t, t === 1 || t === 2.5 ? m : h)
        } else if (i === 7) {
          note(b, 0, 2)
          note(b, 2, 2)
          note(b + 3, 1)
          note(b + 3.5, 2)
        } else {
          let pattern = i % 2 ? [l, h, m, null, h, m, l, null] : [l, null, m, h, m, null, l, h]
          pattern.forEach((x, j) => {
            if (x != null) note(b + j / 2, x)
          })
          if (i === 0 || i === 4) note(b, h)
        }
      }
    }
    return { ev: ev.sort((a, b) => a.beat - b.beat), notes: notes.sort((a, b) => a.beat - b.beat), step }
  }
  let ac,
    bus,
    echo,
    vol,
    noise,
    waves,
    epoch,
    sequence,
    timer,
    cursor,
    previewing = false
  function initAudio() {
    if (!ac) {
      ac = new AudioContext({ latencyHint: 'interactive' })
      vol = ac.createGain()
      vol.gain.value = muted ? 0 : 0.78
      let comp = ac.createDynamicsCompressor()
      comp.threshold.value = -12
      comp.ratio.value = 4
      comp.attack.value = 0.004
      comp.connect(vol).connect(ac.destination)
      vol.inlet = comp
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
      let data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      waves = [
        [1, 0.27, 0.1, 0.04],
        [1, 0.06, 0.18, 0.01, 0.045],
        [1, 0.35, 0.2, 0.11, 0.06, 0.04],
      ].map((a) => ac.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0, ...a])))
    }
    ac.resume()
  }
  function voice(e, t) {
    let { k, n, v, d, p } = e,
      g = ac.createGain(),
      pan = ac.createStereoPanner(),
      o,
      at = 0.009,
      tail = 0.07,
      decay = 0.65
    if (e.hit) pan.pan.setValueAtTime(p, t)
    else pan.pan.value = p
    g.connect(pan).connect(bus)
    if (!e.hit && ['lead', 'bell', 'keys'].includes(k)) pan.connect(echo)
    if (k === 'hat' || k === 'snare') {
      o = ac.createBufferSource()
      o.buffer = noise
      let f = ac.createBiquadFilter()
      f.type = 'highpass'
      f.frequency.value = k === 'hat' ? 7600 : 1650
      o.connect(f).connect(g)
      at = 0.002
      decay = 0.013
      tail = 0.015
      if (k === 'snare') voice({ k: 'thud', n: 56, v: v * 0.56, d: 0.09, p: 0 }, t)
    } else {
      o = ac.createOscillator()
      o.frequency.value = hz(n)
      o.connect(g)
      if (k === 'kick') {
        o.frequency.setValueAtTime(157, t)
        o.frequency.exponentialRampToValueAtTime(46, t + 0.075)
        d = 0.26
        at = 0.002
        decay = 0.006
        tail = 0.02
      }
      if (k === 'pad') {
        at = 0.18
        tail = 0.38
        o.setPeriodicWave(waves[0])
        o.detune.value = p * 8
      }
      if (k === 'bass') {
        o.setPeriodicWave(waves[0])
        tail = 0.05
      }
      if (k === 'lead') {
        o.setPeriodicWave(waves[songs[chosen].mix % 3])
        tail = 0.18
        decay = 0.43
      }
      if (k === 'bell' || k === 'keys') {
        o.setPeriodicWave(waves[1])
        decay = 0.072
        tail = 0.23
        at = 0.006
      }
      if (k === 'thud') {
        at = 0.002
        decay = 0.01
      }
    }
    if (e.hit) {
      // Keep the existing hit layers dry and trim their tails on fast passages.
      d = e.d
      tail = Math.min(tail, 0.032)
      if (e.endPan != null) pan.pan.linearRampToValueAtTime(e.endPan, t + d)
    }
    let a = g.gain
    a.setValueAtTime(0, t)
    a.linearRampToValueAtTime(v, t + at)
    a.exponentialRampToValueAtTime(v * decay, t + d)
    a.exponentialRampToValueAtTime(0.00001, t + d + tail)
    o.start(t)
    o.stop(t + d + tail + 0.01)
  }
  function stopAudio() {
    clearInterval(timer)
    previewing = false
    if (bus) {
      let b = bus
      b.gain.setTargetAtTime(0, ac.currentTime, 0.014)
      setTimeout(() => b.disconnect(), 150)
      bus = null
    }
  }
  function soundtrack(pre) {
    initAudio()
    stopAudio()
    previewing = pre
    sequence = arrange(chosen)
    bus = ac.createGain()
    bus.connect(vol.inlet)
    echo = ac.createDelay()
    echo.delayTime.value = 0.75 * sequence.step
    let ret = ac.createGain()
    ret.gain.value = 0.22
    echo.connect(ret).connect(bus)
    ret.connect(echo)
    epoch = ac.currentTime + 0.09 + (pre ? -32 : 4) * sequence.step
    cursor = 0
    if (pre) {
      while (sequence.ev[cursor].beat < 32) cursor++
    } else
      for (let i = -4; i < 0; i++)
        voice({ k: 'bell', n: i === -1 ? 84 : 77, v: 0.105, d: 0.11, p: 0 }, epoch + i * sequence.step)
    function sched() {
      let now = ac.currentTime,
        ev = sequence.ev
      while (cursor < ev.length && epoch + ev[cursor].beat * sequence.step < now + 0.22) {
        let e = ev[cursor++],
          t = epoch + e.beat * sequence.step
        if (pre && e.beat >= 48) break
        if (!pre && e.k === 'lead' && e.beat < until && t > now - 0.07)
          voice({ ...e, k: 'bell', n: e.n + 12, v: 0.025 }, Math.max(t, now))
        if (t > now - 0.07 && (!pre || e.beat < 48)) voice(e, Math.max(t, now))
      }
      if (pre && now >= epoch + 48 * sequence.step) {
        stopAudio()
        menu()
      }
    }
    timer = setInterval(sched, 40)
    sched()
  }

  // ── 场景目标与随机曲目 ──
  const realms = [
    ['落日之城', '#66eeff', '点亮街区', '点按亮灯', 12, 'tap', 0xff9366],
    ['鲸落海湾', '#54eaff', '唤醒水母', '长按吐泡', 3, 'hold', 0x438cec],
    ['樱花小径', '#ff92c8', '花雨随风', '滑动吹花', 4, 'swipe', 0xff96c8],
    ['浮空群岛', '#ffcf59', '风力起飞', '蓄力送风', 3, 'charge', 0xffe192],
    ['星环轨迹', '#c59aff', '连接星座', '曲线连星', 4, 'curve', 0x8954f5],
    ['极光雪境', '#68ffd7', '共鸣冰晶', '同步双押', 3, 'pair', 0x39dea8],
  ]
  songs.push(
    {
      name: 'Petal Post',
      key: 67,
      bpm: 108,
      root: [0, -5, -3, -8, -7, 0, -7, -5],
      a: [
        '2.4.7...4.2.0...',
        '1..2..4.1.......',
        '0.2.5...7.5.4.2.',
        '4...2...1...2...',
        '2.3.5.7.5...3...',
        '4..2..0.2...4...',
        '5.7.8...7...5.4.',
        '1.2.4.2.1.......',
      ],
    },
    {
      name: 'Sky Parcel',
      key: 63,
      bpm: 126,
      root: [-7, 0, -5, -3, -7, 0, -3, -5],
      a: [
        '5..3..0.3..5..7.',
        '7.6.4...2.0.2...',
        '4..1..4.6...4...',
        '5.4.2...0.......',
        '3..5..7.8.7.5.3.',
        '4...7.9.7...4...',
        '5..4..2.0..2..5.',
        '4.2.1...4.......',
      ],
    },
    {
      name: 'Glass Aurora',
      key: 64,
      bpm: 112,
      root: [-3, -8, -7, 0, -3, -8, -7, -5],
      a: [
        '5...7.9.7...5...',
        '6.4...2.4.......',
        '3...5.7.5...3.2.',
        '2...0...2.......',
        '9...7...5.4.2...',
        '4..2..4.6...4...',
        '3.5.7...8.7.5...',
        '6...4.2.1.......',
      ],
    },
  )
  const maps = [0, 1, 4, 2, 3, 5],
    levels = [0, 1, 2, 0, 2, 1],
    labels = ['轻松', '进阶', '挑战'],
    order = [0, 3, 1, 5, 4, 2]
  songs.forEach((s, i) => {
    s.zone = maps[i]
    s.rank = levels[i]
    s.mix = i
  })
  function dice(v) {
    return () => {
      v = (Math.imul(v, 1664525) + 1013904223) >>> 0
      return v / 4294967296
    }
  }
  function randomSong(code) {
    let r = dice(code),
      pick = (a) => a[Math.floor(r() * a.length)]
    let zone = pick([0, 1, 2, 3, 4, 5]),
      rank = pick([0, 1, 2]),
      key = pick([60, 62, 63, 65, 67]),
      root = pick(songs.slice(0, 6)).root
    let tones = {
      0: [0, 2, 4, 7],
      '-3': [0, 2, 5, 7],
      '-8': [2, 4, 6, 9],
      '-7': [0, 3, 5, 7],
      '-5': [1, 4, 6, 8],
    }
    let pulses = [
      [0, 4, 6, 8, 12],
      [0, 3, 6, 8, 11, 14],
      [0, 2, 4, 7, 10, 12, 14],
      [0, 4, 8, 10],
      [0, 2, 6, 8, 12, 14],
    ]
    let motif = pick(pulses),
      reply = pick(pulses),
      shape = [0, pick([1, 2]), 3, pick([2, 1]), 1, 2, 0]
    let a = root.map((ch, i) => {
      let phrase = Array(16).fill('.'),
        pattern = i % 2 ? reply : motif
      pattern.forEach((t, j) => {
        if (i % 4 === 3 && t >= 11) return
        let k = shape[j]
        if (i >= 4 && j > 0) k = (k + 1) % 4
        phrase[t] = tones[ch][r() < 0.22 ? Math.floor(r() * 4) : k]
      })
      return phrase.join('')
    })
    return {
      name: '即兴 #' + code,
      code,
      zone,
      rank,
      mix: Math.floor(r() * 6),
      bpm: pick([94, 98, 102, 106]) + rank * 14,
      key,
      root,
      a,
    }
  }
  function newCode() {
    return 100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)
  }
  let zone = 0,
    rank = 0,
    route = 0,
    loot = 0,
    progress = 0,
    streakAt = -10,
    trick = -10,
    trackPage = 0,
    routeChosen = false
  let book = { best: {}, badges: [], seeds: [], stars: 0, skin: 0 }
  try {
    let stored = JSON.parse(localStorage.voyageV1)
    if (stored) Object.assign(book, stored)
  } catch {}
  function saveBook() {
    try {
      localStorage.voyageV1 = JSON.stringify(book)
    } catch {}
  }
  songs[6] = randomSong(newCode())
  const idOf = (s) => s.code || s.name
  function extraChart(raw) {
    let spec = songs[chosen],
      r = dice(spec.code || (chosen + 1) * 974),
      a = remix(raw).filter((n) => n.beat < 44 || n.beat >= 64)
    function replace(bar, fn) {
      let b = bar * 4
      a = a.filter((n) => n.beat < b || n.beat >= b + 4)
      function add(k, l, kind = 'tap', len = 0, to = l) {
        a.push({ beat: b + k, l, kind, len, to })
      }
      fn(add, bar % 2 ? 2 : 0)
    }
    for (let bar of [2, 9, 17, 23, 26]) {
      replace(bar, (add, l) => {
        if (zone === 0) {
          add(0, l)
          add(1, 1)
          add(2, 2 - l)
          add(3, 1)
        }
        if (zone === 1) {
          add(0, l, 'hold', 2.5)
          if (rank) add(1, 2 - l)
          add(3, 1)
        }
        if (zone === 2) {
          add(0, l, 'swipe', 0, 1)
          add(2, 2 - l, 'swipe', 0, 1)
        }
        if (zone === 3) {
          add(0, l, 'charge', 2)
          add(3, 2 - l)
        }
        if (zone === 4) {
          add(0, l, 'curve', 2.5, 1)
          add(3, 2 - l)
        }
        if (zone === 5) {
          add(0, 0)
          add(0, 2)
          add(1.5, 1)
          add(3, 0)
          add(3, 2)
        }
      })
    }
    replace(19, (add) => add(0, 1, 'charge', 3))
    if (chosen >= 3)
      for (let bar of [0, 3, 5, 8, 10, 16, 20, 22, 24, 27, 29]) {
        let phrase = spec.a[bar % 8],
          taps = []
        for (let i = 0; i < 16; i++)
          if (
            phrase[i] !== '.' &&
            (!taps.length || i - taps.at(-1) >= (rank === 2 ? 2 : rank === 1 ? 3 : 4))
          )
            taps.push(i)
        replace(bar, (add) => {
          let prev = -1
          taps.forEach((i) => {
            let l = (Number(phrase[i]) + Math.floor(r() * 3)) % 3
            if (l === prev) l = (l + 1) % 3
            add(i / 4, l)
            prev = l
          })
        })
      }
    if(chosen===0)replace(2,add=>{add(0,0,'hold',2);add(3,1)})
    // Keep the original beat grid. Reserve gestures and pairs before filling in taps.
    a.sort((a, b) => a.beat - b.beat)
    const groups = []
    for (const n of a) {
      if (groups.at(-1)?.beat !== n.beat) groups.push({beat:n.beat, end:n.beat, notes:[]})
      const g = groups.at(-1)
      g.notes.push(n)
      g.end = Math.max(g.end, n.beat + n.len)
    }
    const spaced = []
    let lastEnd = -10, run = 0
    const seconds = 60 / playBpm(spec)
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i], next = groups[i+1]
      const basic = g.notes.length === 1 && g.notes[0].kind === 'tap'
      const gap = (g.beat - lastEnd) * seconds
      if (gap < 0.65) continue
      if (basic && next && (next.beat - g.beat) * seconds < 0.65 &&
          (next.notes.length > 1 || next.notes[0].kind !== 'tap' || Number.isInteger(next.beat))) continue
      if (gap >= 0.98) run = 0
      if (basic && run >= 4) continue
      spaced.push(...g.notes)
      lastEnd = g.end
      run = basic ? run + 1 : 0
    }
    a = spaced
    a.forEach((n, i) => (n.pair = a[i - 1]?.beat === n.beat || a[i + 1]?.beat === n.beat))
    return a
  }

  const $ = (id) => root.getElementById(id),
    home = $('home'),
    overlay = $('overlay'),
    canvas = $('hud'),
    c = canvas.getContext('2d'),
    clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  let chosen = 0,
    muted = !!book.mute,
    state = 'menu',
    notes,
    points,
    combo,
    maxCombo,
    counts,
    keys,
    holders,
    flashes,
    bursts,
    judge,
    ride,
    target,
    clock = 0,
    active = [],
    total,
    lastHit
  function icon(d) {
    return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'
  }
  function speaker() {
    $('sound').innerHTML = icon(
      'M2 9H6L12 4V20L6 15H2Z ' +
        (muted
          ? 'M15 8L22 15L21 17L14 10ZM21 8L14 15L15 17L22 10Z'
          : 'M15 7Q21 12 15 17L14 15Q18 12 14 9ZM18 4Q27 12 18 20L17 18Q24 12 17 6Z'),
    )
  }
  speaker()
  $('sound').onclick = () => {
    muted = !muted
    book.mute=muted;saveBook()
    if (vol) vol.gain.value = muted ? 0 : 0.78
    speaker()
  }

  // ── 曲库和旅行图鉴 ──
  function badgeCount() {
    return book.badges.length
  }
  function artUrl(z) {
    return 'url("' + backdrops[z] + '")'
  }
  function selectTrack(i, preview = false) {
    let same = previewing && i === chosen
    stopAudio()
    chosen = i
    trackPage = i === 6 ? 2 : Math.floor(order.indexOf(i) / 3)
    if (preview && !same && !muted) {
      soundtrack(true)
      vol.gain.value = 0.78
      speaker()
    }
    menu()
  }
  function openRoll(v = newCode()) {
    songs[6] = randomSong(v)
    selectTrack(6)
  }
  function menu() {
    let s = songs[chosen],
      r = realms[s.zone],
      best = book.best[idOf(s)]
    $('best').textContent = '最高分 ' + (best || '—')
    $('pages').innerHTML = ['01  初航', '02  远行', '✦ 随机作曲']
      .map((label, i) => '<button class="' + (i === trackPage ? 'sel' : '') + '">' + label + '</button>')
      .join('')
    $('pages')
      .querySelectorAll('button')
      .forEach((el, i) => (el.onclick = () => (i === 2 ? openRoll() : selectTrack(order[i * 3]))))
    $('archive').textContent = '✧  图鉴 ' + badgeCount() + '/6'
    let box = $('list')
    box.replaceChildren()
    for (let i of trackPage === 2 ? [6] : order.slice(trackPage * 3, trackPage * 3 + 3)) {
      let t = songs[i],
        z = t.zone
      let row = document.createElement('div')
      row.className = 'row ' + (chosen === i ? 'on' : '')
      row.innerHTML =
        '<div class=cover></div><button class=info><b>' +
        t.name +
        '</b><small>' +
        realms[z][0] +
        ' · ' +
        labels[t.rank] +
        ' · ' +
        playBpm(t) +
        ' BPM</small></button><button class=listen aria-label="试听">' +
        icon(i === chosen && previewing ? 'M6 5H18V19H6Z' : 'M7 4L20 12L7 20Z') +
        '</button>'
      row.firstChild.style.backgroundImage = artUrl(z)
      row.onclick = (e) => selectTrack(i, !!e.target.closest('.listen'))
      box.append(row)
    }
    if (trackPage === 2) {
      let div = document.createElement('div')
      div.className = 'random'
      div.innerHTML =
        '<div>按编号生成旋律、速度、场景与谱面</div><div class=roll><input id=code type=text inputmode=numeric maxlength=6 aria-label="六位编号" value="' +
        s.code +
        '"><button id=load>载入</button><button id=roll>↻ 换一首</button></div><div id=recent></div>'
      box.append(div)
      $('roll').onclick = () => openRoll()
      $('load').onclick = () => {
        let v = $('code').value.trim()
        if (/^[1-9][0-9]{5}$/.test(v)) openRoll(+v)
        else $('recent').textContent = '请输入 100000 至 999999'
      }
      $('recent').textContent = book.seeds.length ? '最近 ' : '保留编号，即可重玩同一局'
      book.seeds.slice(0, 3).forEach((n) => {
        let btn = document.createElement('button')
        btn.textContent = '#' + n
        btn.onclick = () => openRoll(n)
        $('recent').append(btn)
      })
    }
    $('goal').textContent =
      (book.badges.includes(s.zone) ? '✓ ' : '◇ ') + r[2] + '　' + r[3] + ' × ' + r[4]
    $('play').innerHTML = (chosen === 6 ? (s.code===dailyCode()?'每日挑战 · 70 万分':'演奏这首') : '开始演奏') + ' <i>❯❯</i>'
  }
  let feverEnd=-99,guard=false,guardAt=-99,chain=0,bonus=0
  function today(){let d=new Date();return (d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate())}
  function dailyCode(){return 100000+(today()*7919)%900000}
  function cabin(){
    const actions=[['返回图鉴',archive]]
    for(let [id,name,price] of [['rails','日冕滑板',25],['buddy','伴飞星灵',45]]){
      actions.push([name+' · '+(book[id]===2?'已装备':book[id]?'装备':price+' ★'),()=>{
        if(!book[id]&&book.stars<price){overlay.querySelector('p').textContent='还差 '+(price-book.stars)+' ★，滑行收集星星吧';return}
        if(!book[id])book.stars-=price
        book[id]=book[id]===2?1:2;saveBook();cabin()
      }])
    }
    dialog('<h1>飞行工坊</h1><p>★ '+book.stars+' · 点击已装备可卸下</p>',actions)
  }
  function timing(){
    const adjust=d=>{book.delay=Math.max(-180,Math.min(180,(book.delay||0)+d));saveBook();timing()}
    dialog('<h1>节奏校准</h1><p>当前 '+(book.delay||0)+' ms<br>常出现偏慢就减小，偏快就增大<br>键盘 D F J 对应左中右，方向键横滑</p>',[['完成',archive],['−10 ms',()=>adjust(-10)],['+10 ms',()=>adjust(10)],['归零',()=>adjust(-(book.delay||0))]])
  }
  function archive() {
    let colors = ['冰蓝', '日落', '紫电', '极光']
    let str = realms
      .map(
        (a, i) =>
          '<p style="color:' +
          (book.badges.includes(i) ? a[1] : '#98a7c4') +
          '">' +
          (book.badges.includes(i) ? '✦' : '◇') +
          ' ' +
          a[0] +
          '　' +
          a[3] +
          ' × ' +
          a[4] +
          '</p>',
      )
      .join('')
    dialog(
      '<div class=sub>收集徽章 ' +
        badgeCount() +
        '/6　★ ' +
        book.stars +
        '</div><h1>旅行图鉴</h1>' +
        str +
        '<p>获得 2 / 4 / 6 枚徽章解锁光翼配色</p>',
      [
        ['返回', () => (overlay.hidden = true)],
        ['每日挑战 · '+(book.day===today()?'已领取':'70 万分 +20 ★'),()=>{overlay.hidden=true;openRoll(dailyCode())}],
        ['飞行工坊',cabin],['节奏校准',timing],
        [
          '光翼 · ' + colors[book.skin] + ' ↻',
          () => {
            book.skin = (book.skin + 1) % (1 + Math.floor(badgeCount() / 2))
            saveBook()
            archive()
          },
        ],
      ],
    )
  }
  $('archive').onclick = archive
  menu()
  function conclusion() {
    panel.show(false)
    state = 'result'
    $('pause').hidden = true
    stopAudio()
    let s = score(),
      song = songs[chosen],
      id = idOf(song),
      best = s > (book.best[id] || 0),
      r = realms[zone],
      win = progress >= r[4]
    book.best[id] = Math.max(s, book.best[id] || 0)
    const daily=song.code===dailyCode()&&s>=700000&&book.day!==today()
    if(daily)book.day=today()
    book.stars += stars + loot + bonus + (daily?20:0)
    if (win && !book.badges.includes(zone)) book.badges.push(zone)
    saveBook()
    let actions = [
      ['再来一次', play],
      ['选曲', goHome],
      chosen === 6
        ? [
            '新随机曲',
            () => {
              goHome()
              openRoll()
              play()
            },
          ]
        : [
            '下一曲',
            () => {
              selectTrack(order[(order.indexOf(chosen) + 1) % 6])
              play()
            },
          ],
    ]
    dialog(
      '<div class=sub>' +
        song.name +
        '　·　' +
        r[0] +
        '</div><h1>' +
        (counts[3] === 0 ? '全连达成' : best ? '刷新纪录' : '演奏结束') +
        '</h1><div class=grade>' +
        'SABCD'[[950000, 850000, 700000, 500000, 0].findIndex((x) => s >= x)] +
        '</div><h1>' +
        s.toLocaleString('en-US') +
        '</h1><p>Perfect ' +
        counts[0] +
        '　Great ' +
        counts[1] +
        '<br>Good ' +
        counts[2] +
        '　Miss ' +
        counts[3] +
        '</p><div class=sub>最高连击 ' +
        maxCombo + (daily?' · 每日 +20 ★':'') + (bonus?' · 领域 +'+bonus+' ★':'') +
        '　滑行 ★ ' +
        loot +
        '　超频 ★ ' +
        stars +
        '</div><p style="color:' +
        r[1] +
        '">' +
        (win ? '✦ ' + r[2] + ' · 徽章达成' : r[3] + ' ' + progress + '/' + r[4]) +
        '</p>',
      actions,
    )
  }
  function dialog(content, buttons) {
    overlay.hidden = false
    overlay.innerHTML =
      '<div class=card>' +
      content +
      buttons
        .map(([label], i) => '<button class="' + (i ? 'alt' : 'action') + '">' + label + '</button>')
        .join('') +
      '</div>'
    overlay.querySelectorAll('button').forEach((b, i) => (b.onclick = buttons[i][1]))
  }
  function goHome() {
    panel.show(false)
    $('space').hidden = true
    stopAudio()
    ac?.resume()
    state = 'menu'
    overlay.hidden = $('pause').hidden = $('city').hidden = true
    home.hidden = $('hero').hidden = false
    menu()
  }
  function play() {
    if (!renderer) {
      dialog('<h1>需要 WebGL</h1><p>请用系统浏览器打开，并启用图形加速。</p>', [['返回', goHome]])
      return
    }
    $('space').hidden = false
    paths.clear()
    jump = -10
    rings = []
    lastImpact = pairBeat = -1
    tapIndex = 0
    power = stars = flights = 0
    guard=false;guardAt=feverEnd=-99;chain=bonus=0
    until = -50
    resize()
    startTrip()
    soundtrack(false)
    notes = extraChart(sequence.notes)
    total = notes.length
    points = combo = maxCombo = ride = target = 0
    lastHit = -2
    counts = [0, 0, 0, 0]
    active = []
    keys = new Map()
    holders = [null, null, null]
    bursts = []
    judge = null
    flashes = [-5, -5, -5]
    state = 'run'
    home.hidden = $('hero').hidden = overlay.hidden = true
    $('pause').hidden = $('city').hidden = false
  }
  $('play').onclick = play
  function pauseGame() {
    if (state !== 'run') return
    panel.show(false)
    state = 'paused'
    ac.suspend()
    keys.clear()
    paths.clear()
    finger = null
    $('pause').hidden = true
    dialog(
      '<div class=sub>' + songs[chosen].name + '</div><h1>已暂停</h1><p>点按底部按钮，跟随箭头滑动</p>',
      [
        ['继续', resume],
        ['重新开始', play],
        ['选曲', goHome],
      ],
    )
  }
  function resume() {
    state = 'run'
    overlay.hidden = $('pause').hidden = true
    $('pause').hidden = false
    ac.resume()
    for (let n of holders) if (n) n.grace = now() + 0.48
  }
  $('pause').onclick = pauseGame
  listen(document, 'visibilitychange', () => {
    if (document.hidden) suspend()
  })
  listen(window, 'blur', suspend)
  function finish() {
    conclusion()
  }
  function now() {
    return ac.currentTime - epoch + (book.delay||0)/1000
  }
  function score() {
    return Math.round((points / total) * 1000000)
  }

  const ice = '#63f9ff',
    amber = '#ffb32e',
    violet = '#bf84ff',
    lime = '#88ff92',
    rose = '#ff598e',
    white = '#ffffff',
    paths = new Map()
  let rings = [],
    jump = -10

  // ── 音符生成与判定 ──
  function remix(raw) {
    let a = []
    for (let bar = 0; bar < 32; bar++) {
      let b = bar * 4,
        i = bar % 8,
        l = (bar + rank) % 3,
        dir = (bar >> 3) % 2 ? -1 : 1
      const add = (k, l, kind = 'tap', len = 0, to = l) => a.push({ beat: b + k, l, kind, len, to })
      if (i === 6 || (i === 3 && bar >= 8)) {
        let start = dir === 1 ? 0 : 2
        if (i === 3) start = 1
        add(0, start, 'curve', rank === 2 ? 2 : 2.5, start + dir)
        add(3, start === 1 ? 1 : 2 - start)
        if (rank === 2) add(3.5, start)
      } else if (i === 7 && (bar !== 15 || !rank)) {
        add(0, 1, 'charge', bar === 31 ? 3 : 2.5)
      } else if (i === 4 || (rank > 0 && i === 1)) {
        let first = dir === 1 ? 0 : 2
        add(0, first, 'swipe', 0, 1)
        if (rank) add(1, 1)
        add(2, 2 - first, 'swipe', 0, 1)
        if (rank) add(3, l)
        if (rank === 2) add(3.5, (l + 1) % 3)
      } else
        for (let n of raw.filter((n) => n.beat >= b && n.beat < b + 4))
          add(n.beat - b, n.l, n.len ? 'hold' : 'tap', n.len)
    }
    for (let i = 0; i < a.length; i++)
      a[i].pair = a[i - 1]?.beat === a[i].beat || a[i + 1]?.beat === a[i].beat
    return a
  }
  function tint(n) {
    return n.kind === 'curve'
      ? violet
      : n.kind === 'charge'
        ? rose
        : n.kind === 'swipe'
          ? lime
          : n.len
            ? amber
            : n.pair
              ? '#ff85f1'
              : ice
  }
  function loc(n, t) {
    let f = clamp((t / sequence.step - n.beat) / n.len)
    return n.kind === 'curve' ? n.l + (n.to - n.l) * f * f * (3 - 2 * f) : n.l
  }
  function grade(dt) {
    return dt <= 0.09 ? 0 : dt <= 0.14 ? 1 : dt <= 0.17 ? 2 : 3
  }
  function fx(l, t, color, power = 1) {
    flashes[Math.round(l)] = t
    target = l - 1
    lastHit = t
    rings.push({ l, t, color, power })
    for (let i = 0; i < 24 * power; i++) {
      let angle = Math.random() * 6.283,
        s = (0.35 + Math.random()) * power
      bursts.push({
        l,
        t,
        color,
        dx: Math.cos(angle) * s,
        dy: Math.sin(angle) * s - 0.5,
        size: Math.random() * 3 + 1,
      })
    }
    if (power > 1.4) jump = t
    if (bus && power < 1) {
      let v = ac.currentTime
      voice({ k: 'hat', n: 0, v: 0.06, d: 0.08, p: (l - 1) * 0.36 }, v)
    }
  }
  let lastImpact = -1, pairBeat = -1, tapIndex = 0
  // Mix the original hat, bell and kick cues only on a confirmed judgement.
  function hitMix(n, q) {
    if (!bus || muted || q >= 3) return
    const time = ac.currentTime
    const paired = n.pair && pairBeat === n.beat
    if (n.pair) pairBeat = n.beat
    const fast = time - lastImpact < 0.118
    lastImpact = time
    const lane = n.l
    const moving = n.kind === 'curve' || n.kind === 'swipe'
    const pan = (lane - 1) * 0.42
    const finish = moving ? (n.to - 1) * 0.56 : pan
    // Relative levels of the three original cues, followed by their trim length.
    let mix = [
      [0.068, 0.023, 0.146, 0.090],
      [0.115, 0.046, 0.061, 0.076],
      [0.064, 0.077, 0.015, 0.108],
    ][lane]
    if (n.kind === 'hold') mix = [0.042, 0.084, 0.062, 0.155]
    if (n.kind === 'swipe') mix = [0.136, 0.038, 0, 0.112]
    if (n.kind === 'curve') mix = [0.062, 0.073, 0.032, 0.166]
    if (n.kind === 'charge') mix = [0.082, 0.078, 0.225, 0.184]
    if (paired) mix = [0.048, 0.082, 0.131, 0.139]
    const [click, ring, impact, length] = mix
    const trim = fast && !paired ? 0.68 : 1
    const lift = (tapIndex++ % 2 && n.kind === 'tap' && !n.pair) ? 0.84 : 1
    const scale = (paired ? 0.79 : fast ? 0.84 : 1) * [1, 0.89, 0.76][q]
    function layer(k, pitch, level, duration) {
      if (!level) return
      voice({ k, n: pitch, v: level * scale, d: duration * trim, p: pan,
        endPan: finish, hit: true }, time)
    }
    layer('hat', 0, click * lift, Math.min(0.08, length * 0.67))
    layer('bell', songs[chosen].key + 12, ring * [1, 0.43, 0.12][q], length * lift * [1, 0.76, 0.49][q])
    layer('kick', 0, impact * [1, 0.78, 0.52][q], Math.min(length, 0.134))
  }
  function mark(n, q, t) {
    if (n.done) return
    n.done = true
    if (holders[n.l] === n) holders[n.l] = null
    counts[q]++
    points += [1, 0.8, 0.5, 0][q]
    if(q===3){chain=0;if(guard){guard=false;guardAt=t}else combo=0}
    else {
      combo++;chain++
      if(chain%20===0){guard=true;feverEnd=t+8;until=Math.max(until,feverEnd/sequence.step)}
    }
    maxCombo = Math.max(combo, maxCombo)
    judge = { t, q, kind: n.kind, late:(n.hitTime??t)>n.beat*sequence.step }
    hitMix(n, q)
    reward(q, t)
    interact(n, q, t)
    if (q < 3)
      fx(
        n.kind === 'curve' ? n.to : n.l,
        t,
        tint(n),
        n.kind === 'charge' ? 1.85 : n.kind === 'curve' || n.kind === 'swipe' ? 1.3 : 1,
      )
  }
  function press(l, id, x = l) {
    if (state !== 'run' || keys.has(id)) return
    let t = now()
    keys.set(id, l)
    flashes[l] = t
    for (let n of holders)
      if (n && (n.l === l || (n.kind === 'curve' && l === n.to))) {
        if (n.grace) {
          n.grace = 0
          n.id = id
          n.x = x
          n.gap = 0
        }
        return
      }
    let n = notes.find((n) => !n.done && n.l === l && Math.abs(t - n.beat * sequence.step) <= 0.17)
    if (!n) return
    let q = grade(Math.abs(t - n.beat * sequence.step))
    if (n.kind === 'swipe') {
      paths.set(id, { n, x, t })
      return
    }
    if (n.len) {
      Object.assign(n, { q, id, x, gap: 0,hitTime:t })
      holders[l] = n
      fx(l, t, tint(n), 0.8)
      judge = { q: 4, t, kind: n.kind }
    } else mark(n, q, t)
  }
  function swipe(dir, id) {
    let t = now(),
      n =
        id == null
          ? notes.find(
              (a) => a.kind === 'swipe' && !a.done && Math.abs(a.beat * sequence.step - t) <= 0.17,
            )
          : paths.get(id)?.n
    if (!n || n.done || dir !== Math.sign(n.to - n.l)) return
    mark(n, grade(Math.abs(t - n.beat * sequence.step)), t)
  }
  function release(id, cancel = false) {
    if (state !== 'run' || !keys.has(id)) return
    let l = keys.get(id)
    keys.delete(id)
    paths.delete(id)
    let n = holders.find((x) => x?.id === id),
      t = now()
    if (!n) return
    let diff = t - (n.beat + n.len) * sequence.step
    if (cancel) {
      mark(n, 3, t)
      return
    }
    if (n.kind === 'curve') {
      if (diff >= -0.14 && Math.abs(n.x - n.to) < 0.48 && !n.gap) mark(n, n.q, t)
      else n.gap = t
    } else if (n.kind === 'charge') mark(n, Math.max(n.q, grade(Math.abs(diff))), t)
    else mark(n, diff >= -0.14 ? n.q : 3, t)
  }
  function tick(t) {
    for (let n of notes) {
      let start = n.beat * sequence.step,
        end = start + n.len * sequence.step
      if (start > t + 0.18) break
      if (n.done) continue
      if (holders[n.l] === n) {
        if (n.grace) {
          if (t > n.grace) mark(n, 3, t)
          continue
        }
        if (n.kind === 'charge') {
          if (t > end + 0.17) mark(n, 3, t)
          continue
        }
        if (n.kind === 'curve') {
          let x = loc(n, t),
            off = typeof n.id==='string'&&n.id.startsWith('Key')?(n.x=x,0):Math.abs(n.x - x)
          if (!keys.has(n.id) || off > 0.65) {
            if (!n.gap) n.gap = t
          } else n.gap = 0
          if (n.gap && t - n.gap > 0.16) {
            mark(n, 3, t)
            continue
          }
          if (t >= end) mark(n, off < 0.48 && keys.has(n.id) ? n.q : 3, t)
        } else if (t >= end) mark(n, n.q, t)
      } else if (t > start + 0.17) mark(n, 3, t)
    }
    if (t >= 129 * sequence.step) finish()
  }
  // 仅从底部按钮接收触控，手指越过分隔线也保持原指针。
  const panel = connectPads(bar, {
    start(id, l, x) {
      if (state !== 'run' || blocked) return
      if (steer(x, id)) return
      press(l, id, clamp(x, l - 0.36, l + 0.36))
      if (!paths.has(id)) {
        const note = notes.find(
          (n) =>
            n.kind === 'swipe' &&
            !n.done &&
            n.l === l &&
            Math.abs(n.beat * sequence.step - now()) < 0.36,
        )
        if (note) paths.set(id, { n: note, x, t: now() })
      }
    },
    move(id, x) {
      if (state !== 'run' || blocked) return
      if (finger === id) slider = clamp(x, 0, 2)
      const n = holders.find((item) => item?.id === id)
      if (n?.kind === 'curve') n.x = clamp(x, 0, 2)
      const p = paths.get(id)
      if (
        p &&
        Math.abs(x - p.x) > 0.155 &&
        now() - p.t < 0.4 &&
        now() >= p.n.beat * sequence.step - 0.17
      )
        swipe(Math.sign(x - p.x), id)
    },
    end(id, cancelled) {
      liftFinger(id)
      release(id, cancelled)
    },
  })

  // ── Three.js 场景 ──
  const T = THREE,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(53, 1, 0.12, 145),
    world = new T.Group(),
    mats = {},
    V = T.Vector3
  let renderer, W, H, u, lane, Y, dpr, sx, dock, safeTop, safeBottom, fullH, portrait
  try {
    renderer = new T.WebGLRenderer({
      canvas: $('space'),
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch {}
  scene.add(world)
  scene.fog = new T.Fog(0xd28bbc, 26, 101)
  cam.position.set(0, 4.75, 10)
  const hemi = new T.HemisphereLight(0xfff4ff, 0x768aff, 1.65),
    sun = new T.DirectionalLight(0xffd1b0, 2.15),
    rim = new T.DirectionalLight(0x52faff, 2.7)
  sun.position.set(-4, 8, 4)
  rim.position.set(2, 2, -4)
  scene.add(hemi, sun, rim)
  function resize() {
    W = Math.max(1, host.clientWidth)
    fullH = Math.max(1, host.clientHeight)
    portrait = W <= fullH
    let safe = getComputedStyle($('safe'))
    safeTop = parseFloat(safe.top) || 0
    safeBottom = parseFloat(safe.bottom) || 0
    dock = Math.min(
      fullH * 0.28,
      Math.max(portrait ? 78 : 63, Math.min(112, fullH * 0.142)) + safeBottom,
    )
    bar.style.height = dock + 'px'
    H = fullH - dock
    u = Math.min(H / 650, W / 390, 1.7)
    lane = Math.min(0.302 * W, 0.3 * H)
    sx = lane / (0.26 * H)
    Y = 0.755 * H
    Y = 0.664 * H
    world.position.z = -2.5
    world.scale.z = 1.25
    dpr = Math.min(devicePixelRatio, 2, 2160 / W)
    canvas.width = W * dpr
    canvas.height = fullH * dpr
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    $('space').style.height = H + 'px'
    $('city').style.height = H + 'px'
    renderer?.setPixelRatio(Math.min(dpr, portrait ? 1.25 : 1.5))
    renderer?.setSize(W, H, false)
    world.scale.x = sx * 1.25
    cam.aspect = W / H
    cam.fov = (Math.atan(0.5) * 360) / Math.PI
    cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[9] = -0.41
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    let bh = Math.max(H, 0.56 * W)
    $('city').style.backgroundSize = bh * 1.78 + 'px ' + bh + 'px'
  }
  resize()
  const observer = new ResizeObserver(() => {
    if (disposed) return
    if (state === 'run' && host.clientWidth <= host.clientHeight !== portrait) pauseGame()
    resize()
  })
  observer.observe(host)
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const cube = new T.BoxGeometry(),
    orb = new T.SphereGeometry(0.5, 18, 12),
    gem = new T.OctahedronGeometry(0.5),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 16)
  function material(color, lit = false) {
    if (color.isMaterial) return color
    let k = color + ':' + lit
    return (mats[k] ??= lit
      ? new T.MeshStandardMaterial({ color, metalness: 0.22, roughness: 0.44 })
      : new T.MeshBasicMaterial({ color }))
  }
  function part(g, geo, col, x, y, z, a, b, d, lit = false) {
    let m = new T.Mesh(geo, material(col, lit))
    m.position.set(x, y, z)
    m.scale.set(a, b, d)
    g.add(m)
    return m
  }
  function slab(g, col, x, y, z, a, b, d, lit = false) {
    return part(g, cube, col, x, y, z, a, b, d, lit)
  }
  function beam(g, col, a, b, w, lit = false) {
    let s = new V(...a),
      e = new V(...b),
      p = s.clone().lerp(e, 0.5),
      m = slab(g, col, p.x, p.y, p.z, w, s.distanceTo(e), w, lit)
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), e.sub(s).normalize())
    return m
  }
  function batch(g) {
    g.updateWorldMatrix(true, true)
    let inv = g.matrixWorld.clone().invert(),
      blocks = {}
    g.traverse((o) => {
      if (!o.isMesh) return
      let k = o.material.uuid + o.geometry.uuid
      ;(blocks[k] ??= []).push(o)
    })
    g.clear()
    for (let list of Object.values(blocks)) {
      let m = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
      list.forEach((o, i) => m.setMatrixAt(i, inv.clone().multiply(o.matrixWorld)))
      g.add(m)
    }
  }
  let road = group(world),
    slats = group(world),
    gates = group(world),
    cityBlocks = group(world)
  const steel = 0x1b2451,
    deep = 0x080e27,
    silver = 0x8294bc
  slab(road, deep, 0, -0.18, -44, 8.4, 0.35, 101)
  for (let i = -1; i <= 1; i++) slab(road, i ? 0x10193a : 0x162345, i * 2.6, 0, -44, 2.54, 0.022, 100)
  for (let s of [-1, 1]) {
    slab(road, 0x5372b4, s * 1.3, 0.013, -44, 0.036, 0.02, 100)
    for (let [x, y, w, h, col] of [
      [3.94, 0, 0.14, 0.08, ice],
      [4.16, 0, 0.28, 0.14, steel],
      [4.31, 0.04, 0.04, 0.08, white],
      [4.57, -0.22, 0.08, 0.14, 0x00aaff],
      [4.85, 0.26, 0.09, 0.08, steel],
      [4.85, 0.32, 0.04, 0.04, ice],
    ])
      slab(road, col, s * x, y, -44, w, h, 100)
    for (let i = 0; i < 26; i++) {
      let z = 3 - i * 4
      beam(slats, steel, [s * 4.08, -0.12, z], [s * 4.87, 0.3, z - 0.52], 0.17)
      slab(slats, i % 4 ? 0x36b1ff : 0xff8a49, s * 4.18, 0.085, z, 0.18, 0.03, 1.9)
      slab(slats, 0x254674, s * 3.63, 0.021, z, 0.28, 0.012, 0.07)
    }
  }
  for (let i = 0; i < 26; i++) slab(slats, 0x233863, 0, 0.019, 3 - i * 4, 7.8, 0.008, 0.024)
  batch(road)
  batch(slats)
  for (let j = 0; j < 5; j++) {
    let z = 7 - j * 24
    for (let s of [-1, 1]) {
      let p = [
        [s * 5.1, -2, z],
        [s * 5.8, 3, z],
        [s * 5.8, 5.6, z],
        [s * 3.25, 8, z],
        [0, 8, z],
      ]
      for (let i = 0; i < 4; i++) {
        let a = p[i],
          b = p[i + 1]
        beam(gates, steel, a, b, 0.42)
        for (let offset of [-0.16, 0.16])
          beam(
            gates,
            offset < 0 ? ice : 0x688cff,
            [a[0], a[1] + offset, a[2] + 0.23],
            [b[0], b[1] + offset, b[2] + 0.23],
            0.047,
          )
      }
      slab(gates, 0x151d42, s * 5.56, 1.06, z + 0.12, 0.62, 2.6, 0.7).rotation.z = -s * 0.14
      for (let i = 0; i < 4; i++)
        slab(
          gates,
          i === 3 ? white : 0xff8453,
          s * (5.44 + 0.066 * i),
          0.46 + i * 0.42,
          z + 0.5,
          0.44,
          0.16,
          0.06,
        ).rotation.z = -s * 0.28
    }
    slab(gates, 0x253966, 0, 7.95, z + 0.23, 2.4, 0.56, 0.22)
    for (let i = -2; i <= 2; i++)
      slab(gates, ice, i * 0.36, 7.91, z + 0.36, 0.16, 0.25, 0.04).rotation.z = -0.34
  }
  batch(gates)
  let seed = 721
  function rnd() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function tower(col) {
    let cv = document.createElement('canvas')
    cv.width = 128
    cv.height = 512
    let a = cv.getContext('2d')
    a.fillStyle = '#111839'
    a.fillRect(0, 0, 128, 512)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 52; j++) {
        a.fillStyle = rnd() < 0.26 ? (rnd() < 0.7 ? col : '#ffb979') : '#213463'
        a.fillRect(5 + i * 10, j * 10, 7, rnd() * 4 + 1)
      }
    a.fillStyle = col
    a.fillRect(0, 0, 3, 512)
    a.fillRect(125, 0, 3, 512)
    for (let i of [12, 108, 320]) a.fillRect(0, i, 128, 2)
    let tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    return new T.MeshBasicMaterial({ map: tex })
  }
  let facades = [ice, '#a286fc', '#488aff'].map(tower)
  for (let s of [-1, 1])
    for (let i = 0; i < 20; i++) {
      let x = s * (9.3 + rnd() * 7),
        z = 8 - i * 5,
        h = 10 + rnd() * 15,
        w = 2 + rnd() * 3,
        col = i % 2 ? ice : 0xff618d
      slab(cityBlocks, facades[i % 3], x, h / 2 - 13, z, w, h, 4)
      slab(cityBlocks, steel, x, h - 13, z, w * 0.8, 0.48, 3.5)
      slab(cityBlocks, col, x, h - 12.72, z, w * 0.81, 0.07, 3.56)
      slab(cityBlocks, steel, x, h - 12.66, z, w * 0.78, 0.06, 3.42)
      slab(cityBlocks, deep, x, h - 12.33, z, w * 0.47, 0.74, 2.24)
      slab(cityBlocks, col, x, h - 11.96, z, w * 0.47, 0.06, 2.24)

      slab(cityBlocks, col, x - s * w * 0.5, h - 15, z + 2.02, 0.09, 4, 0.08)
      if (i % 2) slab(cityBlocks, silver, x, h - 11.5, z, 0.075, 3, 0.075)
    }
  batch(cityBlocks)
  const notesLayer = group(world),
    sockets = group(world)
  for (let i = -1; i < 2; i++) {
    let x = i * 2.6
    slab(sockets, 0x162655, x, 0.055, 0, 2.41, 0.06, 0.55)
    for (let j of [-1, 1]) slab(sockets, ice, x, 0.097, j * 0.26, 2.38, 0.01, 0.025)
    slab(sockets, white, x, 0.11, 0, 2.24, 0.02, 0.05)
  }
  batch(sockets)
  function meshNote(col) {
    let g = group(notesLayer)
    const sh = new T.Shape()
    ;[
      [-1.03, 0],
      [-0.82, 0.27],
      [0.82, 0.27],
      [1.03, 0],
      [0.82, -0.27],
      [-0.82, -0.27],
    ].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)))
    sh.closePath()
    let geo = new T.ExtrudeGeometry(sh, {
      depth: 0.092,
      bevelSize: 0.04,
      bevelThickness: 0.035,
      bevelSegments: 1,
    })
    let m = new T.Mesh(geo, material(col))
    g.add(m)
    m.rotation.x = -Math.PI / 2
    slab(g, white, 0, 0.14, 0, 1.78, 0.025, 0.12)
    slab(g, 0x21335b, 0, 0.052, 0.31, 1.62, 0.065, 0.032)
    let stone = part(g, gem, white, 0, 0.19, 0, 0.66, 0.59, 0.66)
    part(g, gem, col, 0, 0.22, 0.09, 0.44, 0.46, 0.57)
    return g
  }
  let pool = {}
  function item(type, make) {
    let row = (pool[type] ??= { p: 0, items: [] })
    let i = row.p++
    let o = (row.items[i] ??= make())
    o.visible = true
    return o
  }
  function ribbon(color, x0, y0, z0, x1, y1, z1, w) {
    let k = strips.count++
    stripDummy.position.set((x0 + x1) / 2, y0, (z0 + z1) / 2)
    stripDummy.scale.set(w, 0.026, Math.hypot(x1 - x0, z1 - z0) + 0.025)
    stripDummy.rotation.y = Math.atan2(x1 - x0, z1 - z0)
    stripDummy.updateMatrix()
    strips.setMatrixAt(k, stripDummy.matrix)
    strips.setColorAt(k, stripColor.set(color))
  }
  const speed = 10 * pace,
    strips = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), 256),
    stripDummy = new T.Object3D(),
    stripColor = new T.Color()
  strips.frustumCulled = false
  notesLayer.add(strips)
  function travel(t) {
    slats.position.z = (((t * speed) % 4) + 4) % 4
    gates.position.z = (((t * speed) % 24) + 24) % 24
    cityBlocks.position.z = (((t * speed) % 100) + 100) % 100
    strips.count = 0
    for (let row of Object.values(pool)) row.p = 0
    for (let n of notes) {
      let start = n.beat * sequence.step,
        end = start + n.len * sequence.step,
        held = holders[n.l] === n
      if (n.done || start > t + approach) continue
      let a = held ? Math.max(t, start) : start,
        x = (loc(n, a) - 1) * 2.6,
        z = held ? 0 : (t - start) * speed,
        col = tint(n)
      if (n.len && end > a) {
        let steps = n.kind === 'curve' ? 21 : 1
        for (let i = 0; i < steps; i++) {
          let f = a + ((end - a) * i) / steps,
            b = a + ((end - a) * (i + 1)) / steps,
            x0 = (loc(n, f) - 1) * 2.6,
            x1 = (loc(n, b) - 1) * 2.6,
            z0 = (t - f) * speed,
            z1 = (t - b) * speed
          ribbon(col, x0, 0.069, z0, x1, 0.069, z1, 1.04)
          ribbon(held ? white : 0x2a214c, x0, 0.104, z0, x1, 0.104, z1, 0.78)
          ribbon(col, x0, 0.14, z0, x1, 0.14, z1, 0.11)
        }
        let tail = item('tail' + col, () => slab(notesLayer, col, 0, 0, 0, 1.36, 0.15, 0.22))
        tail.position.set((n.to - 1) * 2.6, 0.13, (t - end) * speed)
      }
      let g = item('head' + col, () => meshNote(col))
      g.position.set(x, 0.12, z)
      g.scale.y = held ? 1.45 : 1.24
    }
    strips.instanceMatrix.needsUpdate = true
    if (strips.count) strips.instanceColor.needsUpdate = true
    for (let row of Object.values(pool))
      for (let j = row.p; j < row.items.length; j++) row.items[j].visible = false
  }

  // ── 滑板角色 ──
  const pilot = group(scene),
    board = group(pilot),
    body = group(pilot, 0, 0.2, 0),
    head = group(body, 0, 1.17, -0.09),
    tails = [],
    arms = [],
    jets = [],
    scarf = []
  const pearl = 0xe9f4ff,
    navy = 0x111630,
    ink = 0x262e58,
    coral = 0xff531b,
    hair = 0xe1ebff
  function oval(g, col, x, y, z, w, h, d) {
    return part(g, orb, col, x, y, z, w, h, d, true)
  }
  function armor(g, col, x, y, z, w, h, d) {
    return slab(g, col, x, y, z, w, h, d, true)
  }
  function lock(g, col, x, y, z, rx, rz, w, l) {
    let m = oval(g, col, x, y, z, w, l, w * 0.84)
    m.rotation.set(rx, 0, rz)
    return m
  }
  oval(board, navy, 0, 0.04, 0, 1.05, 0.18, 1.85)
  oval(board, pearl, 0, 0.086, 0, 1.03, 0.12, 1.79)
  oval(board, ink, 0, 0.13, 0, 0.72, 0.06, 1.4)
  for (let s of [-1, 1]) {
    let fin = group(board, s * 0.4, 0, 0.22)
    fin.rotation.y = s * 0.15
    armor(fin, navy, 0, 0.054, 0, 0.21, 0.15, 1.08)
    slab(fin, ice, s * 0.095, 0.102, 0, 0.042, 0.04, 1.12)
    armor(fin, coral, 0, 0.155, 0.24, 0.17, 0.04, 0.53)
    slab(fin, white, 0, 0.05, 0.55, 0.18, 0.092, 0.025)
    let jet = part(fin, orb, ice, 0, 0.036, 1.03, 0.085, 0.072, 1.22)
    jets.push(jet)
    let leg = group(body, s * 0.158, 0.016, s * 0.084)
    armor(leg, navy, 0, 0.022, 0, 0.25, 0.15, 0.42)
    slab(leg, ice, 0, -0.032, 0.02, 0.255, 0.032, 0.4)
    armor(leg, pearl, 0, 0.118, 0.045, 0.215, 0.185, 0.223)
    armor(leg, coral, 0, 0.18, 0.04, 0.22, 0.046, 0.219)
    lock(leg, ink, 0, 0.294, -0.039, 0.4, -s * 0.18, 0.22, 0.4)
    lock(leg, navy, -s * 0.038, 0.42, -0.014, -0.6, -s * 0.4, 0.239, 0.307)
    let arm = group(body, s * 0.27, 0.798, 0)
    arms.push(arm)
    oval(arm, pearl, s * 0.048, -0.1, -0.009, 0.222, 0.34, 0.253)
    armor(arm, coral, s * 0.068, -0.195, 0.004, 0.19, 0.071, 0.215)
    oval(arm, ink, s * 0.077, -0.3, -0.025, 0.183, 0.211, 0.195)
    oval(arm, navy, s * 0.083, -0.397, -0.03, 0.141, 0.163, 0.14)
    slab(arm, ice, s * 0.078, -0.279, 0.074, 0.148, 0.032, 0.012)
  }
  oval(body, navy, 0, 0.53, 0, 0.48, 0.33, 0.337)
  oval(body, pearl, 0, 0.72, -0.012, 0.614, 0.516, 0.431)
  armor(body, ink, 0, 0.682, 0.169, 0.335, 0.32, 0.09)
  armor(body, navy, 0, 0.701, 0.222, 0.279, 0.226, 0.03)
  for (let s of [-1, 1]) {
    beam(body, ice, [s * 0.118, 0.767, 0.242], [0, 0.682, 0.242], 0.037)
    beam(body, coral, [s * 0.102, 0.692, 0.243], [0, 0.611, 0.243], 0.031)
  }
  oval(body, coral, 0, 0.927, 0, 0.62, 0.17, 0.49)
  for (let j = 0; j < 7; j++) {
    let p = armor(body, j === 5 ? pearl : coral, -0.185, 0.88, 0.24, 0.124, 0.036, 0.155)
    scarf.push(p)
  }
  oval(head, 0xffd1bd, 0, -0.024, -0.065, 0.628, 0.59, 0.596)
  for (let s of [-1, 1]) {
    oval(head, navy, s * 0.119, -0.047, -0.337, 0.055, 0.107, 0.037)
    oval(head, 0x07889d, s * 0.119, -0.069, -0.349, 0.041, 0.05, 0.017)
    oval(head, white, s * 0.112, -0.024, -0.357, 0.018, 0.021, 0.01)
    oval(head, 0xff8f81, s * 0.172, -0.114, -0.306, 0.077, 0.028, 0.014)
  }
  lock(head, 0x752039, 0, -0.156, -0.333, 0, Math.PI / 2, 0.019, 0.066)
  for (let j = -3; j <= 3; j++)
    lock(
      head,
      hair,
      j * 0.077,
      0.164,
      -0.274 + 0.01 * j * j,
      -0.35,
      0.44 - j * 0.03,
      0.121,
      0.31 - Math.abs(j) * 0.023,
    )
  oval(head, hair, 0, 0.081, 0.04, 0.708, 0.593, 0.669)
  for (let j = -5; j <= 5; j++) {
    let a = j * 0.26
    lock(
      head,
      j % 3 ? hair : 0xb5cefc,
      0.282 * Math.sin(a),
      0.065,
      0.048 + 0.246 * Math.cos(a),
      -0.37,
      j * 0.082,
      0.153,
      0.551 - Math.abs(j) * 0.021,
    )
  }
  lock(head, pearl, -0.06, 0.34, -0.015, -0.25, 0.84, 0.072, 0.285)
  let band = part(
    head,
    new T.TorusGeometry(0.344, 0.032, 8, 32, Math.PI),
    navy,
    0,
    0.046,
    0.012,
    1,
    0.977,
    1,
    true,
  )
  for (let s of [-1, 1]) {
    let ear = group(head, s * 0.349, 0.03, 0.048)
    ear.rotation.y = s * 0.43
    oval(ear, navy, 0, 0, 0, 0.184, 0.332, 0.302)
    oval(ear, ink, s * 0.034, 0, 0.017, 0.172, 0.286, 0.28)
    let ring = part(ear, new T.TorusGeometry(0.095, 0.019, 8, 28), ice, s * 0.109, 0, 0, 1, 1, 1)
    ring.rotation.y = Math.PI / 2
    slab(ear, ice, 0, 0.012, 0.151, 0.07, 0.135, 0.024)
    armor(ear, coral, s * 0.026, 0.171, 0.01, 0.079, 0.21, 0.063).rotation.x = 0.32
    let tail = group(head, s * 0.256, 0.065, 0.208)
    tails.push(tail)
    oval(tail, ink, 0, 0, 0, 0.15, 0.137, 0.159)
    for (let j = 0; j < 3; j++) {
      let pivot = group(tail, s * (0.032 + j * 0.018), -0.022, 0.042)
      pivot.rotation.z = s * (0.68 + j * 0.13)
      lock(
        pivot,
        j === 2 ? 0x60ceff : pearl,
        0,
        -0.237,
        0.105,
        -0.48,
        0.014,
        0.126 - j * 0.018,
        0.581 - j * 0.08,
      )
      lock(pivot, j === 2 ? ice : 0xbddeff, 0.012, -0.421, 0.274, -1.11, 0.12, 0.085, 0.36 - j * 0.062)
    }
  }
  let shadow = part(
    scene,
    orb,
    new T.MeshBasicMaterial({ color: 0x04091b, transparent: true, opacity: 0.74 }),
    0,
    0.042,
    3.12,
    1.4,
    0.016,
    1.9,
  )
  const companion=group(pilot),rails=group(board)
  oval(companion,0xffcf39,0,0,0,.37,.34,.34)
  for(let side of [-1,1]){
    oval(companion,navy,side*.063,.02,.158,.047,.081,.04)
    oval(companion,ice,side*.19,.07,0,.17,.07,.13)
    slab(rails,0xffb332,side*.57,.08,.12,.095,.11,1.55)
    oval(rails,0xffdd79,side*.57,.08,.94,.11,.09,.6)
  }
  function animatePilot(t) {
    let n = holders.find((n) => n?.kind === 'curve') || holders.find(Boolean),
      goal = n ? loc(n, t) - 1 : t - lastHit < 0.42 ? target : 0
    let leap = clamp((t - jump) / 0.63),
      lift = Math.sin(Math.PI * leap),
      lean = goal - ride
    ride += lean * 0.16
    let k = Math.min(0.83, sx * 1.4)
    pilot.scale.setScalar(k)
    pilot.position.set(ride * 1.55 * sx, 0.12 + 0.024 * Math.sin(6 * t) + lift * 0.46, 2.92)
    shadow.position.x = pilot.position.x
    pilot.rotation.set(
      0.028 * Math.sin(t * 4) - 0.14 * lift,
      ride * 0.28 + leap * 6.283,
      -lean * 0.26 - ride * 0.105,
    )
    body.rotation.x = -0.11 - 0.04 * Math.sin(4 * t) - 0.15 * (n?.kind === 'charge' ? 1 : 0)
    head.rotation.y = 0.13 * Math.sin(t * 2) + ride * 0.33
    for (let j = 0; j < 2; j++) {
      let s = j ? 1 : -1
      arms[j].rotation.z = s * (0.48 + lift * 0.74 + 0.145 * Math.sin(t * 5 + s) + Math.abs(lean) * 0.37)
      tails[j].rotation.set(-0.3 + 0.18 * Math.sin(7 * t + j), -0.25 * ride, 0.17 * Math.sin(t * 6 + j))
      jets[j].scale.z = 1.18 + Math.sin(t * 22) * 0.14 + (n ? 0.5 : 0) + lift
    }
    scarf.forEach((m, i) => {
      m.position.set(
        -0.185 - i * 0.055 + 0.024 * Math.sin(t * 8 - i),
        0.88 - i * 0.022 + 0.038 * Math.cos(i * 0.82 - t * 9),
        0.24 + i * 0.097,
      )
      m.rotation.y = -0.48
      m.rotation.x = 0.3 * Math.sin(t * 9 - i * 0.82)
    })
  }

  function box(x, y, w, h, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function line(x, y, X, B, col, w = 1) {
    c.strokeStyle = col
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, B)
    c.stroke()
  }
  function txt(s, x, y, size, col = white, align = 'center', it = false) {
    c.fillStyle = col
    c.textAlign = align
    c.font = (it ? 'italic ' : '') + '900 ' + size + 'px Arial'
    c.fillText(s, x, y)
  }
  function glow(col, v = 12) {
    c.shadowColor = col
    c.shadowBlur = v * u
  }
  function clear() {
    c.shadowBlur = 0
  }
  function ellipse(x, y, r, h, col, w = 1, a = 0, b = 2 * Math.PI) {
    c.strokeStyle = col
    c.lineWidth = w
    c.beginPath()
    c.ellipse(x, y, r, h, 0, a, b)
    c.stroke()
  }
  function bloom(x, y, r, col, alpha = 0.55, aspect = 0.6) {
    c.save()
    c.translate(x, y)
    c.scale(1, aspect)
    c.globalAlpha *= alpha
    let g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, white)
    g.addColorStop(0.32, col)
    g.addColorStop(1, col + '00')
    c.fillStyle = g
    c.fillRect(-r, -r, 2 * r, 2 * r)
    c.restore()
  }
  function pointer(x, y, r, dir, col) {
    for (let j = -1; j <= 1; j++) {
      let X = x + j * r * 0.56
      line(X - dir * r * 0.21, y - r * 0.42, X + dir * r * 0.18, y, col, r * 0.2)
      line(X + dir * r * 0.18, y, X - dir * r * 0.21, y + r * 0.42, col, r * 0.2)
    }
  }

  // ── 音符与打击效果 ──
  function markers(t) {
    let s = sequence.step
    for (let n of notes) {
      if (n.done || n.beat * s - t > approach) continue
      let held = holders[n.l] === n,
        dt = held ? 0 : n.beat * s - t,
        k = 1 / (1 + dt * pace),
        l = held ? loc(n, t) : n.l,
        x = W / 2 + (l - 1) * lane * k,
        y = H * (0.295 + 0.359 * k),
        color = tint(n),
        r = k * Math.min(lane * 0.256, H * 0.062)
      c.globalAlpha = clamp((approach - dt) * 4)
      bloom(x, y, lane * k * 0.64, color, held ? 0.73 : 0.42, 0.31)
      if (n.pair && n.l === 0) line(x, y, W - x, y, color, 3 * u)
      if (n.kind === 'swipe') {
        glow(lime, 9)
        pointer(x, y - r * 0.38, r, Math.sign(n.to - n.l), '#102c2e')
        clear()
        pointer(x, y - r * 0.42, r * 0.94, Math.sign(n.to - n.l), white)
      }
      if (n.len) {
        let rem = (n.beat + n.len) * s - t,
          ke = 1 / (1 + Math.max(rem, 0) * pace),
          ex = W / 2 + (n.to - 1) * lane * ke,
          ey = H * (0.295 + 0.362 * ke)
        if (n.kind === 'curve') {
          let mid = (n.beat + n.len * 0.5) * s - t,
            km = 1 / (1 + Math.max(mid, 0) * pace)
          if (mid > 0)
            pointer(
              W / 2 + ((n.to + n.l) / 2 - 1) * lane * km,
              H * (0.295 + 0.358 * km),
              0.14 * lane * km,
              Math.sign(n.to - n.l),
              '#7931cc',
            )
          if (held) {
            let fx = W / 2 + lane * (n.x - 1)
            ellipse(fx, Y, 19 * u, 19 * u, n.gap ? rose : white, 3 * u)
            line(fx, Y, x, Y, white, 3 * u)
          }
        }
        if (n.kind === 'charge') {
          glow(rose)
          ellipse(ex, ey, ke * lane * 0.36, ke * lane * 0.119, white, 3 * u)
          clear()
          ellipse(x, y, r * 0.72, r * 0.72, white, 3 * u)
          if (held) {
            let p = clamp(1 - rem / n.len / s)
            ellipse(x, y, r * (0.72 + 1.3 * (1 - p)), r * (0.72 + 1.3 * (1 - p)), rose, 4 * u)
            ellipse(x, y, r * 0.86, r * 0.86, white, 4 * u, -1.57, -1.57 + p * 6.283)
          }
        }
        if (held) {
          for (let j = 0; j < 11; j++) {
            let a = j * 2.4 + 7 * t
            let h = (t * 2 + j * 0.091) % 1
            c.globalAlpha = 1 - h
            box(x + Math.sin(a) * lane * 0.26, Y - h * lane * 0.67, 3 * u, 8 * u, 2 * u, color)
          }
        }
      }
      c.globalAlpha = 1
    }
    for (let i = 0; i < 3; i++) {
      let x = W / 2 + (i - 1) * lane
      if (t - flashes[i] < 0.12) bloom(x, Y, lane * 0.8, ice, 0.4, 0.32)
    }
  }
  function sparks(t) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (let r of rings) {
      let p = clamp((t - r.t) / 0.5),
        x = W / 2 + (r.l - 1) * lane,
        y = Y,
        R = (1 - (1 - p) ** 3) * lane * 0.86 * r.power
      c.globalAlpha = (1 - p) ** 1.8
      bloom(x, y, R * 0.83 + 32 * u, r.color, 0.77)
      ellipse(x, y, R, R * 0.33, r.color, 4 * u)
      ellipse(x, y, R * 0.76, R * 0.28, white, 1.6 * u)
      if (p < 0.6) {
        c.globalAlpha = 1 - p / 0.6
        line(x - R * 1.38, y, x + R * 1.38, y, white, 2 * u)
        for (let j = 0; j < 8; j++) {
          let a = j * 0.785 + p * 0.64
          line(
            x + R * Math.cos(a) * 0.2,
            y + R * Math.sin(a) * 0.18,
            x + R * Math.cos(a) * 0.66,
            y + R * Math.sin(a) * 0.6,
            r.color,
            3 * u,
          )
        }
      }
      if (r.power > 1.4) {
        c.globalAlpha = (1 - p) * 0.7
        for (let j = 0; j < 28; j++) {
          let a = j * 0.2244,
            q = 0.29 + p * 0.55
          line(
            W / 2 + W * q * Math.cos(a),
            H * 0.55 + H * q * Math.sin(a),
            W / 2 + W * Math.cos(a),
            H * 0.55 + H * Math.sin(a),
            r.color,
            3 * u,
          )
        }
      }
    }
    rings = rings.filter((r) => t - r.t < 0.5)
    bursts = bursts.filter((p) => t - p.t < 0.6)
    for (let p of bursts) {
      let a = clamp((t - p.t) / 0.6),
        k = lane * 0.93,
        x = W / 2 + (p.l - 1) * lane + p.dx * k * a,
        y = Y + k * (p.dy * a + 0.7 * a * a),
        len = (1 - a) * 0.13 * k
      c.globalAlpha = 1 - a
      line(x, y, x + p.dx * len, y + (p.dy + 1.4 * a) * len, p.color, p.size * u)
      box(x, y, p.size * u, p.size * u, u, white)
    }
    c.restore()
  }
  function hud(t) {
    let x = W / 2,
      beat = t / sequence.step
    box(0, 0, W, 4, 0, '#112951')
    box(0, 0, W * clamp(beat / 129), 4, 0, ice)
    c.save()
    c.translate(0, safeTop)
    box(58, 10, Math.max(109, Math.min(142 * u, 138)), 45, 12, '#061332bb')
    let size = Math.min(19 * u, 19)
    txt(score().toString().padStart(7, '0'), 68, 35, size, white, 'left', true)
    txt(songs[chosen].name, 68, 50, Math.min(12 * u, 12), ice, 'left')
    c.restore()
    glow('#011835', 7)
    if (t < 0) {
      txt(Math.min(4, Math.ceil(-beat)), x, H * 0.214, 51 * u, white, 'center', true)
      txt('看亮键，亮满时按下', x, H * 0.276, 17 * u)
    } else {
      let n = notes.find(
          (n) =>
            !n.done && n.beat * sequence.step - t < 1.6 && ['curve', 'charge', 'swipe','hold'].includes(n.kind),
        ),
        msg = '',
        col = white
      if (n) {
        col = tint(n)
        let key = '左中右',
          held = holders[n.l] === n
        if(n.kind==='hold')msg=held?'保持按住，直到长条结束':'长条到线时按住'+key[n.l]+'键'
        if (n.kind === 'swipe') msg = n.to > n.l ? '向右滑动   →' : '←   向左滑动'
        if (n.kind === 'curve')
          msg = '按住滑到' + key[n.to] + (n.to === 1 ? '间' : '侧') + (n.to > n.l ? '  →' : '  ←')
        if (n.kind === 'charge')
          msg = held
            ? (n.beat + n.len) * sequence.step - t < 0.145
              ? '松手！'
              : '蓄力中…'
            : '按住，双环重合松手'
      } else if (beat < 2) msg = '到线时点按'
      
      if (combo && !inGlide(beat)) {
        txt(combo, x, H * 0.2, 42 * u, white, 'center', true)
        txt((guard?'◆ ':'')+(t<feverEnd?'FEVER ×2 · '+Math.ceil(feverEnd-t)+'s':'COMBO · '+(20-chain%20)+' 至狂热'), x, H * 0.2 + 16 * u, 11 * u, t<feverEnd?amber:ice)
      }
      if (msg && !inGlide(beat)) {
        box(x - 91 * u, H * 0.31 - 21 * u, 182 * u, 33 * u, 16 * u, '#081134ed')
        txt(msg, x, H * 0.31, 16 * u, col)
      }
      if (!inGlide(beat) && judge && t - judge.t < 0.48) {
        let q = judge.q,
          p = clamp((t - judge.t) / 0.48)
        c.globalAlpha = clamp((1 - p) * 3)
        let label = ['PERFECT', 'GREAT', 'GOOD', 'MISS', 'HOLD'][q]
        if(q===1||q===2)label+=judge.late?' · 慢':' · 快'
        if(q===3&&guardAt===judge.t)label='护盾 · 保连'
        txt(
          label,
          x,
          H * 0.366 - p * 14 * u,
          (23 + 5 * Math.exp(-p * 12)) * u,
          [ice, white, '#ffcf78', '#ff6589', '#ffdb61'][q],
          'center',
          true,
        )
        c.globalAlpha = 1
      }
    }
    clear()
  }
  function frame(ms) {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    panel.show(state === 'run' && !blocked)
    if (state === 'paused' || state === 'result' || blocked) return
    c.clearRect(0, 0, W, fullH)
    if (state === 'menu') {
      for (let i = 0; i < 45; i++) {
        let a = (i * 0.379 + ms * 0.000036) % 1
        c.globalAlpha = Math.sin(a * Math.PI) * 0.8
        let x = ((i * 0.618) % 1) * W + 60 * a,
          y = H * (1 - a)
        line(x, y, x - 2, y + 2, i % 3 ? white : ice, 2 * u)
      }
      c.globalAlpha = 1
      return
    }
    clock = now()
    tick(clock)
    if (state !== 'run') return
    trip(clock)
    travel(clock)
    animatePilot(clock)
    fragments(clock)
    boost(clock)
    perform(clock)
    renderer.render(scene, cam)
    lightPass(clock)
    markers(clock)
    sparks(clock)
    hud(clock)
    controls(clock)
    tripHud(clock)
  }
  raf = requestAnimationFrame(frame)

  const chips = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 160),
    pin = new T.Object3D(),
    chipColor = new T.Color()
  chips.frustumCulled = false
  world.add(chips)
  function fragments(t) {
    let i = 0
    for (let r of rings) {
      let p = clamp((t - r.t) / 0.62)
      if (p >= 1) continue
      for (let j = 0; j < 18 && i < 160; j++) {
        let a = j * 2.4,
          s = r.power * (1 + (j % 4) * 0.32),
          k = p * s * 1.8
        pin.position.set(
          2.6 * (r.l - 1) + Math.cos(a) * k,
          0.21 + Math.sin(p * Math.PI) * s * ((j % 5) + 1) * 0.3,
          Math.sin(a) * k,
        )
        pin.rotation.set(j + p * 8, a + 4 * p, p * 8)
        pin.scale.set(0.046, 0.111, 0.043).multiplyScalar((1 - p) * s)
        pin.updateMatrix()
        chips.setMatrixAt(i, pin.matrix)
        chips.setColorAt(i++, chipColor.set(j % 3 ? r.color : white))
      }
    }
    chips.count = i
    chips.instanceMatrix.needsUpdate = true
    if (i) chips.instanceColor.needsUpdate = true
  }
  function lightPass(t) {
    c.save()
    c.globalCompositeOperation = 'screen'
    let amp = (1 - ((((t / sequence.step) % 1) + 1) % 1)) ** 3
    for (let s of [-1, 1]) {
      let x = W / 2 + s * lane * 1.526,
        y = Y
      glow(ice, 16)
      line(W / 2 + s * lane * 0.187, H * 0.34, x, y, '#4acaff94', 3 * u)
      line(x, y, x + s * lane * 1.5, y + H * 0.36, '#3aabfcce', 5 * u)
      clear()
      bloom(x, y, lane * 0.23, ice, 0.27 + amp * 0.32)
    }
    c.restore()
  }
  for (let i = -3; i <= 3; i++) {
    let f = i / 3
    lock(
      head,
      Math.abs(i) % 2 ? 0xe3ebff : 0xfffaff,
      f * 0.215,
      0.206,
      0.183 - 0.053 * f * f,
      -0.58,
      f * 0.42,
      0.148,
      0.41,
    )
  }
  for (let s of [-1, 1]) {
    let patch = armor(head, navy, s * 0.212, 0.117, 0.274, 0.038, 0.136, 0.032)
    patch.rotation.z = s * -0.48
    for (let i = 0; i < 2; i++) {
      let dot = slab(head, ice, s * (0.203 + i * 0.018), 0.134 + i * 0.036, 0.297, 0.051, 0.013, 0.013)
      dot.rotation.z = -s * 0.46
    }
  }
  for (let tail of tails) head.remove(tail)
  batch(head)
  for (let tail of tails) {
    head.add(tail)
    batch(tail)
  }
  for (let arm of arms) batch(arm)

  // ── 超频与移动端界面 ──
  let power = 0,
    stars = 0,
    flights = 0,
    until = -50
  const wings = group(pilot, 0, 0.81, 0.05)
  for (let s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      let x = s * (1.67 - 0.29 * i),
        h = 0.75 - 0.32 * i
      beam(wings, i === 0 ? 0xffc145 : 0x28faff, [s * 0.19, 0.13 - i * 0.11, 0], [x, h, 0.23], 0.083)
      beam(wings, 0xffffff, [s * 0.26, 0.15 - i * 0.11, 0.06], [x * 0.9, h + 0.02, 0.29], 0.025)
    }
  function reward(q, t) {
    let b = t / sequence.step
    if (q === 3) {
      power = 0
      return
    }
    if (b < until) {
      if (q === 0) {
        stars+=t<feverEnd?2:1
        if (bus) voice({ k: 'bell', n: songs[chosen].key + 24, v: 0.044, d: 0.12, p: 0 }, ac.currentTime)
      }
    } else if (++power === 8) {
      power = 0
      flights++
      until = b + 8
      if (bus)
        for (let i = 0; i < 3; i++)
          voice(
            { k: 'keys', n: songs[chosen].key + [12, 16, 19][i], v: 0.074, d: 0.3, p: 0 },
            ac.currentTime + i * 0.042,
          )
    }
  }
  function boost(t) {
    let rem = until - t / sequence.step
    wings.visible = rem > 0
    if (wings.visible) {
      wings.scale.x = Math.min(1, (8 - rem) * 4, rem * 3)
      wings.rotation.x = 0.23 * Math.sin(t * 10)
    }
    rim.intensity = rem > 0 ? 4.1 : 2.7
  }
  function controls(t) {
    let b = t / sequence.step,
      rem = until - b,
      live = rem > 0
    let y = 68 + safeTop
    if (W < 360 || H < 470) y = 62 + safeTop
    let w = Math.min(122, W * 0.29),
      start = 12,
      fill = live ? rem / 8 : power / 8
    if (H > 455) {
      box(start, y, w + 16, 37, 11, '#071534dc')
      txt(
        (live ? '超频 ' + Math.ceil(rem) + ' 拍' : '蓄能 ' + power + '/8') + '   ★ ' + stars,
        start + 8,
        y + 16,
        Math.min(12, w / 8.8),
        live ? '#ffd87e' : white,
        'left',
      )
      box(start + 8, y + 24, w, 5, 3, '#30466e')
      if (fill > 0) box(start + 8, y + 24, w * fill, 5, 3, live ? '#ffc353' : ice)
    }
    if (live) {
      for (let s of [-1, 1])
        for (let j = 0; j < 8; j++) {
          let f = (t * 1.56 + j * 0.137) % 1,
            x = W / 2 + s * W * (0.32 + 0.26 * f)
          line(
            x,
            H * (0.41 + 0.53 * f),
            x + s * W * 0.027,
            H * (0.48 + 0.53 * f),
            j % 2 ? '#61fffdbb' : '#ffbc6daa',
            2 * u,
          )
        }
      if (rem > 6.8 && !inGlide(b)) {
        glow('#442050')
        txt('光翼超频', W / 2, H * 0.48, 22 * u, '#ffd681')
        clear()
      }
    }
    const sliding = inGlide(b)
    bar.classList.toggle('free', sliding)
    if (sliding) return
    // Light only the next beat, including both notes of a simultaneous pair.
    const lead = 1.05
    const next = holders.some(Boolean) ? null : notes.find(n => !n.done && !holders.includes(n) &&
      n.beat * sequence.step - t >= -0.17 && n.beat * sequence.step - t <= lead)
    for (let i = 0; i < 3; i++) {
      const held = holders.find((n) => n && Math.round(loc(n, t)) === i)
      const near =
        held ||
        (next && notes.find(n => !n.done && n.beat === next.beat && n.l === i && !holders[i]))
      const left = near ? (near.beat + (held ? near.len : 0)) * sequence.step - t : Infinity
      const ready = !!near && (!held || near.kind === 'charge') && left <= 0.09 && left >= -0.09
      const down =
        !!held ||
        [...keys.entries()].some(([id, l]) => l === i && !holders.some((n) => n?.id === id)) ||
        t - flashes[i] < 0.105
      let label = ['左', '中', '右'][i]
      if (near) {
        if (near.kind === 'swipe') label = near.to > near.l ? '右滑 →' : '← 左滑'
        else if (near.kind === 'curve') label = near.to > near.l ? '按住 →' : '← 按住'
        else if (near.kind === 'charge')
          label = held ? ((near.beat + near.len) * sequence.step - t <= 0.145 ? '松手' : '蓄力') : '按住'
        else if (near.len) label = held ? '按住' : '长按'
        else if (near.pair) label = '双押'
        else label = ready ? '点按!' : '准备'
      }
      panel.paint(
        i,
        label,
        near ? tint(near) : [ice, '#b9a4ff', '#71edff'][i],
        !!near,
        down,
        held ? Math.round(100 * clamp((b - held.beat) / held.len)) :
          near ? Math.round(100 * clamp(1 - left / lead)) : 0,
        ready,
      )
    }
    const curve = holders.find((n) => n?.kind === 'curve')
    if (curve) {
      let x = W / 2 + ((loc(curve, t) - 1) * bar.clientWidth) / 3
      glow(violet)
      ellipse(x, H, 9, 9, white, 3)
      clear()
    }
  }
  $('help').onclick = () =>
    dialog(
      '<div class=sub>星轨律动</div><h1>旅行手册</h1><p>亮键预告下一拍，底条充满时按下<br>青色点按，金色长按，粉色双押</p><p style="color:' +
        lime +
        '">绿色跟箭头快速横滑</p><p style="color:' +
        violet +
        '">紫色按住，跟随光点滑到相邻键</p><p style="color:' +
        rose +
        '">红色按住，双环重合时松手</p><p>岔路选左右，持续拖动收集星星<br>连中 8 个开启 8 拍超频<br>20 连击进入 8 秒狂热，超频星翻倍<br>护盾保连一次，漏击仍计入 Miss<br>图鉴内有每日挑战、装扮和校准</p>',
      [['知道了', () => (overlay.hidden = true)]],
    )

  // ── 分岔航线与场景互动 ──
  let finger = null,
    slider = 1,
    pathStars = [],
    sail = 0,
    wind = 1,
    flare = -10,
    duoAt = -10,
    firstPair = -1,
    turn = 0,
    swell = 0,
    air = 0,
    seen = 0
  const inGlide = (b) => b >= 44 && b < 63.25
  const scenery = []
  let dust = []
  const ringGeo = new T.TorusGeometry(0.5, 0.022, 6, 38)
  const colors = ['#77faff', '#7ce6ff', '#ffb1cc', '#ffce63', '#d7acff', '#8bffe5']
  const asphalt = ['#111934', '#062b48', '#351e43', '#18375a', '#191444', '#0c3550']
  let surface = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  })
  let shape = new T.BufferGeometry(),
    verts = [],
    tints = [],
    idx = []
  let sections = [
    [-3.9, 3.9, 0, 0],
    [-1.32, -1.28, 0.02, 1],
    [1.28, 1.32, 0.02, 1],
  ]
  for (let s of [-1, 1])
    for (let [x, z, y, k] of [
      [3.89, 4.01, 0.03, 2],
      [4.02, 4.34, -0.01, 1],
      [4.33, 4.39, 0.035, 3],
      [4.67, 4.73, -0.2, 2],
    ])
      sections.push([s * x, s * z, y, k])
  for (let j = 0; j < sections.length; j++)
    for (let i = 0; i <= 100; i++) {
      let o = verts.length / 3
      verts.push(0, 0, 0, 0, 0, 0)
      tints.push(1, 1, 1, 1, 1, 1)
      if (i < 100) idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3)
    }
  shape.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  shape.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  shape.setIndex(idx)
  let runway = new T.Mesh(shape, surface)
  runway.frustumCulled = false
  runway.renderOrder = -1
  world.add(runway)
  road.visible = false
  function bend(z) {
    let f = clamp((-z - 16) / 56)
    return turn * f * f * (3 - 2 * f)
  }
  function rise(z) {
    let f = clamp((-z - 17) / 50)
    return swell * f * f
  }
  function roadFrame(b) {
    turn = 13 * Math.sin(0.143 * b + zone) + route * 6
    swell = 4 * Math.cos(b * 0.22) - air * 9
    let pos = shape.attributes.position
    for (let i = 0; i <= 100; i++) {
      let z = 6 - i,
        off = bend(z),
        high = rise(z)
      for (let j = 0; j < sections.length; j++) {
        let [a, d, y] = sections[j],
          k = (101 * j + i) * 2
        pos.setXYZ(k, off + a, y + high, z)
        pos.setXYZ(k + 1, off + d, y + high, z)
      }
    }
    pos.needsUpdate = true
    surface.opacity = 1 - air * 0.62
    slats.visible = air < 0.45
  }
  function decorate(z) {
    let set = group(world),
      tint = colors[z]
    for (let j = 0; j < 8; j++) {
      let x = group(set)
      for (let s of [-1, 1]) {
        let base = group(x, s * (5.65 + Math.sin(j * 5) * 0.32), 0, 0)
        if (z === 0) {
          for (let k = 0; k < 6; k++) slab(base, k % 2 ? ice : 0xffad63, 0, k * 0.39, 0, 0.31, 0.28, 0.3)
        } else if (z === 1) {
          let cap = oval(base, j % 2 ? 0xb689ff : 0x71fffa, 0, 0.7, 0, 1.5, 1.14, 1.5)
          part(base, ringGeo, ice, 0, 0.48, 0, 1.48, 1.48, 1.48).rotation.x = 1.57
          for (let k = -2; k <= 2; k++)
            beam(
              base,
              k % 2 ? 0xe6c6ff : ice,
              [k * 0.21, 0.54, 0],
              [k * 0.27, -0.68 - Math.cos(k) * 0.48, 0.2],
              0.046,
            )
        } else if (z === 2) {
          beam(base, 0x562244, [0, -2, 0], [s * 0.6, 3.5, 0], 0.42)
          beam(base, 0x6c264b, [s * 0.3, 1, 0], [-s * 1.38, 3.8, 0], 0.21)
          for (let k = 0; k < 17; k++)
            part(
              base,
              orb,
              [0xff72ad, 0xffb4ca, 0xffdfeb][k % 3],
              Math.sin(k * 3.75) * 1.45,
              3.8 + Math.sin(k * 1.43) * 0.66,
              Math.cos(k * 3.75) * 1.18,
              1.53,
              1.18,
              1.6,
              true,
            )
          slab(base, 0xe13c45, -s * 0.68, 1.6, 0, 0.45, 0.76, 0.45)
          slab(base, 0xffddaa, -s * 0.68, 1.6, 0.23, 0.26, 0.51, 0.03)
        } else if (z === 3) {
          for (let i = 0; i < 4; i++)
            oval(base, pearl, Math.sin(i * 2), -0.93 + 0.4 * Math.cos(i * 2), 0, 2.35, 1.4, 1.54)
          part(base, tube, pearl, 0, 0.3, 0, 0.7, 2.35, 0.7, true)
          for (let i = 0; i < 4; i++) {
            let d = (i * Math.PI) / 2 + 0.54
            beam(
              base,
              i % 2 ? 0xff9958 : white,
              [0, 1.51, 0.5],
              [1.32 * Math.cos(d), 1.51 + 1.32 * Math.sin(d), 0.5],
              0.24,
            )
          }
          oval(base, coral, 0, 1.51, 0.55, 0.46, 0.46, 0.24)
        } else if (z === 4) {
          part(base, orb, j % 2 ? 0xff89b6 : 0x9990ff, 0, 0, 0, 1.75, 1.75, 1.75, true)
          let ring = part(base, ringGeo, 0xffe59e, 0, 0, 0, 3.34, 3.34, 3.34)
          ring.rotation.set(1.23, 0.21, s * 0.41)
          part(base, gem, white, 1.17, 1.17, 0.3, 0.34, 0.48, 0.34)
        } else {
          for (let k = 0; k < 4; k++) {
            let a = part(
              base,
              gem,
              [0x66c8ff, 0x62ffcf, 0xabafff, 0xe3feff][k],
              s * k * 0.46,
              0.44,
              Math.sin(k * 4),
              1.1,
              3.4 + 2 * Math.cos(k * 4),
              1.24,
              true,
            )
            a.rotation.z = -s * 0.18 * (k + 1)
          }
        }
      }
      batch(x)
    }
    if (z === 3) {
      // Each tower gets its own rotor pivot.
      for (let unit of set.children) {
        let rotor = unit.children.filter((o) => o.isInstancedMesh && o.geometry === cube)
        for (let m of rotor) m.visible = false
        for (let side of [-1, 1]) {
          let hub = group(
            unit,
            side * (5.65 + Math.sin(set.children.indexOf(unit) * 5) * 0.32),
            1.51,
            0.45,
          )
          for (let j = 0; j < 2; j++)
            slab(hub, j ? white : 0xffad63, 0, 0, 0, j ? 2.75 : 0.2, j ? 0.2 : 2.75, 0.13)
        }
      }
    }
    set.visible = false
    return set
  }
  function startTrip() {
    let song = songs[chosen]
    zone = song.zone
    rank = song.rank
    if (song.code) {
      book.seeds = [song.code, ...book.seeds.filter((n) => n !== song.code)].slice(0, 3)
      saveBook()
    }
    progress = loot = seen = route = air = 0
    slider = 1
    finger = null
    firstPair = -1
    routeChosen = false
    wind = 1
    duoAt = streakAt = flare = trick = -10
    dust.length = 0
    pathStars = []
    $('city').style.backgroundImage = artUrl(zone)
    $('city').style.filter = 'none'
    cityBlocks.visible = gates.visible = zone === 0
    scenery.forEach((o) => (o.visible = false))
    ;(scenery[zone] ??= decorate(zone)).visible = true
    scene.fog.color.set(realms[zone][6])
    let base = new T.Color(asphalt[zone]),
      pal = [
        base,
        base.clone().lerp(new T.Color(colors[zone]), 0.22),
        new T.Color(colors[zone]),
        new T.Color(white),
      ]
    for (let i = 0; i < sections.length; i++)
      for (let k = 0; k < 202; k++) {
        let col = pal[sections[i][3]]
        shape.attributes.color.setXYZ(i * 202 + k, col.r, col.g, col.b)
      }
    shape.attributes.color.needsUpdate = true
    wings.children.forEach(
      (o, i) =>
        (o.material = material(i % 3 === 0 ? white : [ice, 0xff7443, 0xd394ff, 0x54ff9a][book.skin])),
    )
  }
  function interact(n, q, t) {
    if (q === 3) {
      if (n.pair) firstPair = -1
      return
    }
    seen++
    if (n.kind === 'swipe') {
      wind = Math.sign(n.to - n.l)
      trick = t
    }
    if (n.pair) {
      duoAt = t
      if (firstPair === n.beat) {
        firstPair = -1
      } else {
        firstPair = n.beat
        return
      }
    }
    if (zone === 5 ? !n.pair : n.kind !== realms[zone][5]) return
    progress++
    streakAt = t
    if (progress === realms[zone][4]) {flare = t;bonus=5}
    for (let i = 0; i < 22; i++) dust.push({ t, x: rnd(), y: rnd(), i })
  }
  listen(host,'pointerdown',e=>{
    if(state!=='run'||blocked)return
    let b=now()/sequence.step
    if(b<44||b>=48)return
    const rect=host.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width-W/2,y=(e.clientY-rect.top)*fullH/rect.height
    if(Math.abs(Math.abs(x)-Math.min(lane,W*.243))<65*u&&Math.abs(y-H*.42-28*u)<33*u)chooseRoute(x<0?-1:1)
  })
  const lanes={KeyD:0,KeyF:1,KeyJ:2}
  listen(window,'keydown',e=>{
    if(state!=='run'||blocked||e.repeat)return
    let l=lanes[e.code],dir=e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:0
    if(l==null&&!dir)return
    e.preventDefault()
    if(steer(l??(1+dir),e.code))return
    if(dir)swipe(dir,null);else press(l,e.code)
  })
  listen(window,'keyup',e=>{if(state==='run'){liftFinger(e.code);release(e.code)}})
  function chooseRoute(r) {
    route = r
    routeChosen = true
    pathStars = []
    let dense = r === 1,
      count = dense ? 27 : 14
    for (let i = 0; i < count; i++) {
      let a = i / (dense ? 2 : 1),
        x = 1 + r * 0.93 * Math.cos(a * (dense ? 1.04 : 0.67))
      pathStars.push({ b: 49 + a, x, got: false })
    }
  }
  function steer(x, id) {
    let b = now() / sequence.step
    if (!inGlide(b)) return false
    if (b < 48 && Math.abs(x - 1) > 0.29) chooseRoute(x < 1 ? -1 : 1)
    slider = clamp(x, 0, 2)
    finger = id
    return true
  }
  function liftFinger(id) {
    if (id === finger) finger = null
  }
  function trip(t) {
    let b = t / sequence.step
    const lift=[78,81,74,76,79,77][zone],end=[96,99,91,98,101,95][zone]
    air = Math.max(0, Math.min(1, (b - lift) / 2, (end - b) / 2))
    if (b >= 48 && !routeChosen) chooseRoute(-1)
    if (inGlide(b) && b >= 47.5) {
      target = slider - 1
      lastHit = t
      for (let o of pathStars) {
        if (o.got || Math.abs(b - o.b) > 0.24 || finger === null || Math.abs(o.x - slider) > 0.56)
          continue
        o.got = true
        loot++
        fx(o.x, t, '#ffda6b', 0.43)
        voice(
          {
            k: 'bell',
            n: songs[chosen].key + 12 + [0, 2, 4, 7, 9][loot % 5],
            d: 0.1,
            v: 0.06,
            p: (o.x - 1) * 0.53,
          },
          ac.currentTime,
        )
      }
    }
    roadFrame(b)
    const pulse = clamp(1 - (t - streakAt) / 1.15)
    facades.forEach((m) => m.color.setScalar(0.45 + Math.min(0.55, progress * 0.05) + pulse * 0.4))
    scenery[zone].children.forEach((unit, i) => {
      let z = 7 - ((i * 11 + 86 - t * speed + 880) % 88)
      unit.position.set(bend(z), rise(z), z)
      if (zone === 0) {
        unit.scale.y = 0.23 + Math.min(1, progress * 0.07) + pulse
      }
      if (zone === 1) {
        unit.position.y += 1.04 + Math.sin(t * 2 + i) * 1.37 + 2.8 * pulse
        unit.scale.y = 1 + 0.09 * Math.sin(t * 5 + i)
      }
      if (zone === 2) unit.rotation.z = 0.047 * wind * pulse
      if (zone === 3)
        for (let part of unit.children)
          if (part.isGroup) part.rotation.z = t * 1.4 + (progress * Math.PI) / 2 - (pulse * Math.PI) / 2
      if (zone === 4) {
        unit.rotation.x = t * 0.44 + i
        unit.position.y += 0.95 + 1.3 * Math.cos(i + t)
        unit.scale.y = 1 + pulse * 0.5
      }
      if (zone === 5) {
        unit.scale.y = 1 + pulse * 0.8
        unit.rotation.z = 0.08 * Math.sin(i + t) * pulse
      }
    })
  }
  function perform(t) {
    let b = t / sequence.step,
      spin = clamp((t - trick) / 0.42)
    companion.visible=book.buddy===2
    companion.position.set(.88+.12*Math.sin(t*2),1.25+.13*Math.sin(t*4),.15)
    rails.visible=book.rails===2||t<feverEnd
    if(t<feverEnd)rim.intensity=5+.7*Math.sin(t*7)
    if (spin < 1) pilot.rotation.z += wind * Math.sin(Math.PI * spin) * 0.7
    if (t - duoAt < 0.43) pilot.position.y += Math.sin((Math.PI * (t - duoAt)) / 0.43) * 0.34
    if (air > 0) {
      wings.visible = true
      wings.scale.x = 1.28
      pilot.position.y += air * (0.23 + 0.07 * Math.sin(b * 1.57))
      pilot.rotation.x -= 0.15
      shadow.visible = false
    } else shadow.visible = true
    if (inGlide(b)) {
      pilot.position.x = ride * 1.82 * sx
    }
  }
  function tripHud(t) {
    let b = t / sequence.step,
      r = realms[zone],
      x = W / 2
    if (
      b < 0 ||
      inGlide(b) ||
      ((t - streakAt < 1.15 || air > 0) &&
        b >= 2 &&
        !(b > 6 && b < 10 && !chosen) &&
        !notes.some(
          (n) =>
            !n.done &&
            ['curve', 'swipe', 'charge'].includes(n.kind) &&
            (n.beat - b) * sequence.step < 1.6,
        ))
    ) {
      let msg =
        b < 0
          ? r[0] + ' · ' + r[3]
          : inGlide(b)
            ? b < 48
              ? '选择航线 · 点左或右'
              : '按住横移　★ ' + loot
            : t - flare < 1.15
              ? '✦ 已获得 · ' + r[2]
              : t - streakAt < 1.15
                ? r[3] + '  ' + progress + '/' + r[4]
                : ['✦  穿越天际线','✦  深海上浮','✦  花雨乘风','✦  云上飞行','✦  失重轨道','✦  极光滑翔'][zone]
      let yy = H * (inGlide(b) ? 0.24 : 0.32)
      if (b < 0) yy = H * 0.349
      if (!inGlide(b) && b >= 0) yy = H * 0.294
      box(x - 92 * u, yy - 19 * u, 184 * u, 28 * u, 14 * u, '#061437ed')
      txt(msg, x, yy, 14 * u, r[1])
    }
    ambient(t)
    if (!inGlide(b)) return
    if (b < 48) {
      for (let j of [-1, 1]) {
        let col = j === route ? '#ffe27a' : ice,
          X = x + j * Math.min(lane, W * 0.243)
        c.save()
        c.beginPath()
        c.moveTo(x, Y)
        c.bezierCurveTo(x, Y - 0.13 * H, X, H * 0.56, X, H * 0.455)
        c.strokeStyle = col + '45'
        c.lineWidth = lane * 0.47
        c.stroke()
        c.strokeStyle = col
        c.lineWidth = 3 * u
        c.stroke()
        c.restore()
        box(X - 62 * u, H * 0.42, 124 * u, 56 * u, 14 * u, '#07193df2')
        txt(j < 0 ? '← 舒缓航线' : '追星航线 →', X, H * 0.42 + 22 * u, 15 * u, col)
        txt(j < 0 ? '14 颗星' : '27 颗星', X, H * 0.42 + 43 * u, 12 * u, white)
      }
    }
    let last = null
    for (let star of pathStars) {
      let dt = (star.b - b) * sequence.step
      if (star.got || dt > approach || dt < -0.18) continue
      let k = 1 / (1 + dt * pace),
        X = x + (star.x - 1) * lane * k,
        y = H * (0.295 + 0.369 * k)
      if (last) line(...last, X, y, '#ffe49399', 2 * u)
      last = [X, y]
      glow('#ffab23')
      txt('★', X, y + 9 * u * k, 32 * u * k, '#ffec78')
      clear()
    }
    let X = x + (slider - 1) * lane
    ellipse(X, Y, lane * 0.29, lane * 0.105, white, 3 * u)
    let yy = H + (dock - safeBottom) * 0.5
    box(0, H, W, dock, 0, '#081331')
    box(W * 0.08, yy - 21 * u, W * 0.84, 42 * u, 18 * u, '#1b3859e8')
    if (b < 48) {
      txt('左　舒缓', W * 0.268, yy + 5 * u, 15 * u, route === -1 ? amber : white)
      txt('追星　右', W * 0.731, yy + 5 * u, 15 * u, route === 1 ? amber : white)
    } else {
      line(W * 0.16, yy, W * 0.84, yy, '#a0c7e2', 2)
      box(W * (0.16 + 0.34 * slider) - 16 * u, yy - 13 * u, 32 * u, 26 * u, 9 * u, ice)
    }
  }
  function ambient(t) {
    let s = t - streakAt,
      r = realms[zone],
      burst = clamp(1 - s / 1.4)
    c.save()
    for (let i = 0; i < 26; i++) {
      let u1 = (i * 0.618033 + t * 0.013) % 1,
        y = H * ((i * 0.274 + t * (zone === 1 ? -0.087 : 0.047) + 30) % 1),
        x = W * u1
      if (y > H * 0.32 && Math.abs(x - W / 2) < lane * 1.2) continue
      c.globalAlpha = 0.64
      if (zone === 1) ellipse(x, y, 3 + (i % 6), 3 + (i % 6), '#aafcff', 1)
      else if (zone === 2) {
        c.beginPath()
        c.ellipse(x, y, 6, 2, i + t, 0, 6.28)
        c.fillStyle = '#ffcae5'
        c.fill()
      } else txt(zone === 5 ? '❄' : '✦', x, y, 9 + (i % 7), r[1])
    }
    c.globalAlpha = 1
    if (zone === 4) {
      for (let i = 0; i < Math.min(7, progress); i++) {
        let a = i * 2.4,
          p = (x) => [W * (0.5 + 0.33 * Math.sin(x)), H * (0.184 + 0.084 * Math.cos(x))]
        glow(violet)
        if (i) line(...p(a - 2.4), ...p(a), '#eee5ff', 1.6)
        txt('✦', ...p(a), 16 * u, white)
        clear()
      }
    }
    if (zone === 5 && burst > 0) {
      c.globalAlpha = burst * 0.75
      let grad = c.createLinearGradient(0, 0, 0, H * 0.31)
      grad.addColorStop(0, '#80ffec00')
      grad.addColorStop(0.5, '#80ffecaa')
      grad.addColorStop(1, '#93ffcb00')
      for (let i = 0; i < 144; i++) {
        let x = (W * i) / 144,
          h = H * (0.055 + 0.04 * Math.sin(i * 0.082 + t * 4))
        line(x, h, x, H * (0.195 + 0.05 * Math.cos(i * 0.061 + t * 2)), grad, W / 139)
      }
    }
    dust = dust.filter((o) => t - o.t < 1.46)
    for (let o of dust) {
      let p = (t - o.t) / 1.46,
        x = o.x * W,
        y = (0.53 - p * 0.55 + o.y * 0.2) * H
      c.globalAlpha = 1 - p
      if (zone === 2) {
        x = (x + wind * W * p + W) % W
        y = H * (o.y * 0.55 + 0.24 * p)
        c.fillStyle = '#ffacd3'
        c.beginPath()
        c.ellipse(x, y, 9 * u, 4 * u, 7 * p + o.i, 0, 6.28)
        c.fill()
      } else if (zone === 1) ellipse(x, y, 4 + 10 * p, 4 + 10 * p, white, 1.4)
      else txt(['✧', '', '', '➤', '✦', '❄'][zone], x, y, 14 * u, r[1])
    }
    c.restore()
  }

  return {
    setPaused(value) {
      blocked = !!value
      if (blocked) suspend()
    },
    destroy() {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(raf)
      abort.abort()
      observer.disconnect()
      stopAudio()
      if (ac && ac.state !== 'closed') void ac.close().catch(() => {})
      const resources = new Set()
      scene.traverse((o) => {
        if (o.geometry) resources.add(o.geometry)
        if (o.material) {
          resources.add(o.material)
          if (o.material.map) resources.add(o.material.map)
        }
        if (o.isInstancedMesh) o.dispose()
      })
      for (const asset of resources) asset.dispose()
      renderer?.dispose()
      root.replaceChildren()
    },
  }
}
