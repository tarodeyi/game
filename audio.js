// Import the music into the script so HTML sanitizers cannot remove its audio tag.
import track from "./party.mp3"

export function createMusic(button, stopEffects) {
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  let allowed = true,
    active = false,
    rate = 1,
    ctx,
    source,
    decode,
    fallback
  let useMedia = !AudioEngine,
    failed = false,
    requested = false,
    timer,
    pending = false
  try {
    allowed = localStorage.getItem("bayMusic") !== "off"
  } catch {}
  const wanted = () => allowed && requested && !document.hidden
  function setStatus() {
    active =
      wanted() &&
      (useMedia
        ? !!fallback &&
          !fallback.paused &&
          fallback.readyState >= 2 &&
          !fallback.ended
        : !!source && ctx.state === "running")
    button.textContent = active
      ? "♫ 音乐开"
      : !allowed
        ? "♫ 已静音"
        : failed
          ? "♫ 重试"
          : "♫ 播放音乐"
    button.setAttribute("aria-pressed", String(active))
    button.title = active ? "关闭音乐和音效" : "播放派对音乐和音效"
  }
  function stop() {
    clearTimeout(timer)
    fallback?.pause()
    if (ctx?.state === "running") ctx.suspend().catch(() => {})
    stopEffects()
    setStatus()
  }
  function media() {
    if (!wanted()) return
    useMedia = true
    clearTimeout(timer)
    if (source) {
      source.stop()
      source.disconnect()
      source = null
    }
    if (ctx && ctx.state !== "closed") ctx.close().catch(() => {})
    if (!fallback) {
      fallback = new Audio(track)
      fallback.loop = true
      fallback.volume = 0.72
      fallback.playsInline = true
      for (const evt of ["playing", "canplay", "pause", "ended", "error"])
        fallback.addEventListener(evt, setStatus)
    }
    fallback.playbackRate = rate
    if (pending || (!fallback.paused && !fallback.ended)) {
      setStatus()
      return
    }
    pending = true
    Promise.resolve(fallback.play())
      .catch(() => {
        failed = true
      })
      .finally(() => {
        pending = false
        setStatus()
      })
  }
  function start() {
    if (!wanted()) return
    failed = false
    if (useMedia) {
      media()
      return
    }
    try {
      if (!ctx) {
        ctx = new AudioEngine()
        ctx.onstatechange = () => {
          if (!wanted() && ctx.state === "running") stop()
          else setStatus()
        }
      }
      // Resume synchronously during the user's tap before waiting for decoding.
      if (ctx.state !== "running")
        ctx
          .resume()
          .then(() => {
            if (!wanted()) stop()
            else setStatus()
          })
          .catch(media)
      if (!decode) {
        const bytes = atob(track.slice(track.indexOf(",") + 1))
        const data = new Uint8Array(bytes.length)
        for (let i = 0; i < bytes.length; i++) data[i] = bytes.charCodeAt(i)
        decode = new Promise((ok, fail) =>
          ctx.decodeAudioData(data.buffer, ok, fail),
        )
        decode
          .then((buffer) => {
            if (useMedia) return
            const gain = ctx.createGain()
            gain.gain.value = 0.72
            gain.connect(ctx.destination)
            source = ctx.createBufferSource()
            source.buffer = buffer
            source.loop = true
            source.playbackRate.value = rate
            source.connect(gain)
            source.start()
            if (!wanted()) stop()
            else setStatus()
          })
          .catch(media)
      }
      setStatus()
      clearTimeout(timer)
      if (!active)
        timer = setTimeout(() => {
          setStatus()
          if (wanted() && !active) media()
        }, 2400)
    } catch {
      media()
    }
  }
  function unlock(e) {
    if (button.contains(e.target) || !allowed || active) return
    requested = true
    start()
  }
  // Touch devices commonly unlock on touchend or click, not pointerdown.
  for (const evt of ["pointerup", "touchend", "click", "keydown"])
    document.addEventListener(evt, unlock, true)
  button.addEventListener("click", () => {
    allowed = !active
    requested = allowed
    try {
      localStorage.setItem("bayMusic", allowed ? "on" : "off")
    } catch {}
    if (allowed) start()
    else stop()
  })
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start(),
  )
  window.addEventListener("pagehide", stop)
  window.addEventListener("pageshow", start)
  setStatus()
  return {
    get enabled() {
      return allowed
    },
    set playbackRate(value) {
      rate = value
      if (source) source.playbackRate.value = value
      if (fallback) fallback.playbackRate = value
    },
  }
}
