// Pointer capture keeps a continuous gesture alive when the finger leaves its original pad.
export function connectPads(bar, input) {
  const pads = Array.from(bar.querySelectorAll('button'))
  const active = new Set()
  const position = (event) => {
    const rect = bar.getBoundingClientRect()
    return (3 * (event.clientX - rect.left)) / rect.width - 0.5
  }
  function end(event, cancelled) {
    if (!active.delete(event.pointerId)) return
    if (!cancelled) input.move(event.pointerId, position(event))
    input.end(event.pointerId, cancelled)
  }
  bar.onpointerdown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    bar.setPointerCapture(event.pointerId)
    active.add(event.pointerId)
    const x = position(event)
    const pad = event.target.closest('button')
    const index = pad ? pads.indexOf(pad) : Math.max(0, Math.min(2, Math.round(x)))
    input.start(event.pointerId, index, x)
  }
  bar.onpointermove = (event) => {
    if (active.has(event.pointerId)) input.move(event.pointerId, position(event))
  }
  bar.onpointerup = (event) => end(event, false)
  bar.onpointercancel = bar.onlostpointercapture = (event) => end(event, true)
  bar.oncontextmenu = (event) => event.preventDefault()
  return {
    pads,
    show(visible) {
      if (bar.hidden === visible) bar.hidden = !visible
      if (!visible) active.clear()
    },
    paint(index, label, tint, lit, pressed, ratio, ready) {
      const pad = pads[index]
      const fingerprint = [label, tint, lit, pressed, ratio, ready].join('/')
      if (fingerprint === pad.dataset.last) return
      pad.dataset.last = fingerprint
      pad.classList.toggle('gesture', /滑|按住|蓄力|松手/.test(label))
      pad.classList.toggle('cue', lit)
      pad.classList.toggle('ready', ready)
      pad.classList.toggle('press', pressed)
      pad.style.setProperty('--accent', tint)
      pad.style.setProperty('--fill', ratio + '%')
      pad.querySelector('span').textContent = label
      pad.setAttribute('aria-pressed', String(pressed))
    },
  }
}
