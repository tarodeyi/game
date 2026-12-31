import { compose, hz, wav } from "./synth.js"

// 音乐只在真实输入后播放。保留用户的静音与播放模式偏好。
export function createMusic(button, stopEffects) {
  const Engine = window.AudioContext || window.webkitAudioContext
  let enabled = true,
    useMedia = !Engine,
    requested = false,
    rate = 1,
    failed = false
  let context,
    source,
    player,
    url,
    timer,
    pending = false,
    active = false,
    away = false
  try {
    enabled = localStorage.bayMusic !== "off"
    useMedia = useMedia || localStorage.baySynthPlayer === "media"
  } catch {}
  const wanted = () => enabled && requested && !away && !document.hidden
  const save = () => {
    try {
      localStorage.bayMusic = enabled ? "on" : "off"
      localStorage.baySynthPlayer = useMedia ? "media" : "web"
    } catch {}
  }
  function status() {
    active =
      wanted() &&
      (useMedia
        ? !!player && !player.paused && player.readyState >= 2 && !player.ended
        : !!source && context.state === "running")
    button.textContent = active
      ? "♫ 音乐开"
      : !enabled
        ? "♫ 已静音"
        : failed
          ? "♫ 重试"
          : "♫ 播放音乐"
    button.title = active ? "关闭配乐和音效" : "开启合成音乐和音效"
    button.setAttribute("aria-pressed", String(active))
  }
  function pause() {
    clearTimeout(timer)
    player?.pause()
    if (context?.state === "running") context.suspend().catch(() => {})
    stopEffects()
    status()
  }
  function playMedia() {
    if (!wanted() || !useMedia) return
    try {
      if (!player) {
        url = URL.createObjectURL(new Blob([wav()], { type: "audio/wav" }))
        player = new Audio(url)
        player.loop = true
        player.playsInline = true
        player.volume = 0.8
        for (const e of ["playing", "canplay", "pause", "ended"])
          player.addEventListener(e, status)
        player.onerror = () => {
          if (useMedia) {
            failed = true
            status()
          }
        }
      }
      player.playbackRate = rate
      if (!pending && (player.paused || player.ended)) {
        pending = true
        Promise.resolve(player.play())
          .catch(() => {
            if (useMedia && wanted()) failed = true
          })
          .finally(() => {
            pending = false
            status()
          })
      }
    } catch {
      pending = false
      failed = true
    }
    status()
  }
  function backup() {
    if (useMedia || !wanted()) return
    clearTimeout(timer)
    useMedia = true
    if (context) {
      context.onstatechange = null
      context.close().catch(() => {})
    }
    context = null
    source = null
    playMedia()
  }
  function play() {
    if (!wanted()) return
    failed = false
    if (useMedia) return playMedia()
    try {
      if (!context) {
        context = new Engine()
        context.onstatechange = () => {
          if (!wanted() && context?.state === "running") pause()
          else status()
        }
      }
      const ctx = context
      if (ctx.state !== "running") {
        ctx
          .resume()
          .then(() => {
            if (ctx === context) wanted() ? status() : pause()
          })
          .catch(() => {
            if (ctx === context) backup()
          })
      }
      if (!source) {
        const data = compose()
        const buffer = ctx.createBuffer(1, data.length, hz)
        buffer.getChannelData(0).set(data)
        const gain = ctx.createGain()
        gain.gain.value = 0.8
        gain.connect(ctx.destination)
        source = ctx.createBufferSource()
        source.buffer = buffer
        source.loop = true
        source.playbackRate.value = rate
        source.connect(gain)
        source.start()
      }
      status()
      clearTimeout(timer)
      if (!active)
        timer = setTimeout(() => {
          status()
          if (!active) backup()
        }, 1500)
    } catch {
      backup()
    }
  }
  function unlock(event) {
    if (button.contains(event.target) || !enabled || active) return
    requested = true
    play()
  }
  for (const evt of [
    "pointerdown",
    "pointerup",
    "touchend",
    "click",
    "keydown",
  ])
    document.addEventListener(evt, unlock, true)
  button.onclick = () => {
    enabled = !active
    requested = enabled
    save()
    enabled ? play() : pause()
  }
  document.addEventListener("visibilitychange", () =>
    document.hidden ? pause() : play(),
  )
  window.addEventListener("pagehide", () => {
    away = true
    pause()
  })
  window.addEventListener("pageshow", () => {
    away = false
    play()
  })
  status()
  return {
    get enabled() {
      return enabled
    },
    get mode() {
      return useMedia ? "媒体播放" : "直接合成"
    },
    get canSwitch() {
      return !!Engine
    },
    switchMode() {
      if (!Engine) return
      requested = false
      pause()
      useMedia = !useMedia
      enabled = requested = true
      save()
      play()
    },
    set playbackRate(value) {
      rate = value
      if (source) source.playbackRate.value = value
      if (player) player.playbackRate = value
    },
  }
}
