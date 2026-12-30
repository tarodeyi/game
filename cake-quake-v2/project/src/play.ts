import theme from './party.mp3'
import {
  make,
  dt,
  colors,
  dirs,
  foods,
  modes,
  surfaces,
  cup,
  award,
  leaders,
  twists,
  hints,
  titles,
} from './rules'
import { scene } from './scene'
const icon = (path) =>
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>'
const soundOn = icon('M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14')
const soundOff = icon('M3 9h4l5-5v16l-5-5H3z M16 9l6 6M16 15l6-6')
const chevron = icon('M6 10l6-5 6 5M6 17l6-5 6 5')
const pause = icon('M8 5v14M16 5v14')

const shuffle = icon('M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3M14 9q1-3 4-3h3l-3-3m3 3-3 3')

function audio() {
  let ac: AudioContext,
    muted = false
  const music = new Audio(theme)
  music.preload = 'auto'
  music.volume = 0.38
  let started = false
  function sync(t: number, force = false) {
    if (muted) return
    if (force || !started || Math.abs(music.currentTime - t) > 0.46) {
      if (music.readyState > 0 || !t) music.currentTime = t
      if (music.paused)
        void music.play().catch(() => {
          started = false
        })
      started = true
    }
  }
  function stop() {
    music.pause()
    started = false
  }
  function unlock() {
    try {
      if (!ac) ac = new AudioContext()
      if (ac.state === 'suspended') void ac.resume()
    } catch {}
  }
  function play(k, i = 0) {
    if (muted || !ac || ac.state !== 'running') return
    const tone = (start, end, time, amp, wait = 0) => {
      const c = ac.currentTime + wait,
        o = ac.createOscillator(),
        g = ac.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(start, c)
      o.frequency.exponentialRampToValueAtTime(end, c + time)
      g.gain.setValueAtTime(0.0001, c)
      g.gain.exponentialRampToValueAtTime(amp, c + 0.009)
      g.gain.exponentialRampToValueAtTime(0.0001, c + time)
      o.connect(g).connect(ac.destination)
      o.start(c)
      o.stop(c + time + 0.015)
    }
    if (k === 'press' || k === 'nudge') tone(305, 620, 0.108, 0.065)
    if (['hit', 'pop', 'bad', 'gust', 'boom', 'slam'].includes(k)) {
      tone(490, 75, 0.23, 0.17)
      tone(210, 99, 0.19, 0.12, 0.032)
      tone(840, 160, 0.128, 0.07, 0.05)
    }
    if (k === 'save') {
      tone(475, 1220, 0.22, 0.13)
      tone(900, 1080, 0.16, 0.068, 0.049)
    }
    if (k === 'bad' || k === 'hit') {
      const f = [540, 210, 970, 720][i]
      tone(f, f * 1.55, 0.09, 0.095, 0.05)
      tone(f * 1.36, f * 0.59, 0.24, 0.1, 0.139)
    }
    if (k === 'boom' || k === 'slam') {
      tone(180, 42, 0.46, 0.31)
      tone(840, 72, 0.28, 0.18)
    }
    if (k === 'gold' || k === 'revenge' || k === 'super' || k.startsWith('combo')) {
      const f = k.startsWith('combo') ? 500 + 100 * Number(k.slice(-1)) : 1100
      tone(f, f * 1.6, 0.15, 0.11)
      tone(f * 1.2, f * 1.88, 0.25, 0.085, 0.073)
    }
    if (k === 'smash') {
      tone(660, 165, 0.25, 0.12)
      tone(135, 46, 0.47, 0.17, 0.034)
    }
    if (k === 'tick') tone(i <= 3 ? 1250 : 850, 310, 0.092, 0.127)
    if (k === 'warn') tone(380, 830, 0.26, 0.12)
    if (k === 'ui') tone(630, 425, 0.087, 0.056)
    if (k === 'end' || k === 'arrive') tone(370, 960, 0.36, 0.096)
  }
  return {
    play,
    sync,
    stop,
    music,
    unlock,
    toggle() {
      muted = !muted
      if (muted) stop()
      return muted
    },
    dispose() {
      stop()
      music.removeAttribute('src')
      if (ac) void ac.close()
    },
  }
}
export function attach(host: HTMLElement) {
  const fx = audio()
  const seed = () => Math.floor(Math.random() * 2 ** 31)
  let n = 1,
    mode = 0,
    run = make(seed(), n, mode),
    wins = [0, 0, 0, 0],
    phase = 'ready',
    previous = '',
    counter = 0
  let leg = 0,
    series = seed(),
    totals = [0, 0, 0, 0]
  const $ = (q: string) => host.querySelector<HTMLElement>(q)!
  host.innerHTML = `<div class="back"></div><div class="frame"><div class="lights"></div>
 <nav><button id="sound" aria-label="Sound">${soundOn}</button><button id="help" aria-label="How to play">?</button><button id="pause" aria-label="Pause">${pause}</button></nav>
 <div class="arena"><canvas></canvas><div id="puffs"></div><div id="marks"></div></div>
 <section class="head"><div class="word"><b>CAKE</b><b>QUAKE!</b></div><div id="timer"></div><div id="stage"></div></section>
 <div id="pads">${colors.map((c, i) => `<button class="pad ${i % 2 ? 'right' : 'left'} ${i > 1 ? 'upper' : 'lower'}" data-i="${i}" style="--col:${c}"><div class="line"><b></b><strong></strong></div><div class="meter"><i></i></div></button>`).join('')}</div>
 <footer><div id="cue"></div><div id="setup"><div id="choice">${[1, 2, 3, 4].map((i) => '<button>' + i + 'P</button>').join('')}</div><button id="mode"></button></div><div id="tip"></div></footer>
 <div id="overlay" hidden><article></article></div></div>`
  const frame = $('.frame'),
    arena = $('.arena'),
    overlay = $('#overlay'),
    panel = $('article'),
    canvas = $('canvas') as HTMLCanvasElement
  const pads = Array.from(host.querySelectorAll<HTMLElement>('.pad')),
    choices = Array.from(host.querySelectorAll<HTMLElement>('#choice button'))
  const scene3 = scene(canvas)
  const marks = dirs.map(([x, y]) => {
    const el = document.createElement('div')
    el.className = 'mark'
    el.style.left = 50 + x * 39 + '%'
    el.style.top = 50 - y * 37.5 + '%'
    $('#marks').append(el)
    return el
  })
  $('.lights').innerHTML = Array.from(
    { length: 17 },
    (_, j) =>
      '<i style="left:' +
      j * 6.25 +
      '%;top:' +
      (11 + 12 * Math.sin(j * 0.62)) +
      'px;--bulb:' +
      ['#ffe987', '#ff9eab', '#77f8ec', '#fff6c4'][j % 4] +
      '"></i>',
  ).join('')
  let scale = 1
  function resize() {
    let w = host.clientWidth,
      h = host.clientHeight
    scale = Math.min(w / 400, (h - 68) / 512, 1.58)
    if (scale <= 0) return
    const height = h / scale,
      cap = Math.max(70, 70 / scale),
      room = height - cap
    Object.assign(frame.style, {
      height: height + 'px',
      transform: 'translateX(-50%) scale(' + scale + ')',
    })
    frame.style.setProperty('--cap', cap + 'px')
    frame.style.setProperty('--mid', cap + room * 0.474 + 'px')
    frame.style.setProperty('--padtop', cap + Math.max(0, (room - 512) * 0.13) + 'px')
    frame.style.setProperty('--padbottom', Math.max(16, 16 + (room - 512) * 0.13) + 'px')
    frame.style.setProperty('--gap', Math.max(0, (room - 512) * 0.13) + 'px')
    frame.style.setProperty('--navscale', String(Math.min(1, Math.max(0, (w - 201) / (146 * scale)))))
    arena.style.width = arena.style.height = Math.min(418, 399 + Math.max(0, (room - 512) * 0.25)) + 'px'
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()
  // Paper confetti behind the play surface.
  const back = $('.back')
  for (let j = 0; j < 83; j++) {
    const d = document.createElement('i')
    d.className = j % 7 === 0 ? 'star' : j % 5 === 0 ? 'loop' : ''
    d.style.cssText =
      'left:' +
      ((j * 63.37 + 3) % 100) +
      '%;top:' +
      ((j * j * 13.8 + j * 47 + 4) % 100) +
      '%;--a:' +
      ((j * 153) % 360) +
      'deg;--c:' +
      ['#fff8cd', '#ffd24e', '#fc7880', '#fffced', '#20b3af'][j % 5]
    back.append(d)
  }
  const contacts = new Map<number, number>()
  const keys = ['KeyA', 'KeyL', 'KeyQ', 'KeyP']
  function release(id) {
    const i = contacts.get(id)
    if (i == null) return
    contacts.delete(id)
    if (!Array.from(contacts.values()).includes(i)) run.input(i, false)
  }
  function clear() {
    contacts.clear()
    run.s.p.forEach((_, i) => run.input(i, false))
  }
  let last = performance.now(),
    acc = 0,
    activeTime = 0,
    notice = '',
    until = 0
  function showReady(reuse = false) {
    clear()
    phase = 'ready'
    fx.stop()
    leg = 0
    totals.fill(0)
    if (!reuse) series = seed()
    run = make(series, n, mode === 5 ? cup[0] : mode)
    counter = 0
    wins.fill(0)
    until = 0
    overlay.hidden = true
    $('#puffs').replaceChildren()
    choices.forEach((b, i) => b.classList.toggle('chosen', i === n - 1))
    $('#mode').innerHTML = shuffle + modes[mode] + icon('M9 6l6 6-6 6')
    renderUI()
  }
  function begin(same = true) {
    clear()
    if (!same) series = seed()
    run = make(series + leg * 7769, n, mode === 5 ? cup[leg] : mode)
    fx.sync(0, true)
    phase = 'play'
    overlay.hidden = true
    acc = 0
    last = performance.now()
    until = 0
    counter++
    $('#puffs').replaceChildren()
    renderUI()
  }
  function down(id, i) {
    if (i >= n || !['ready', 'play'].includes(phase)) return
    fx.unlock()
    if (phase === 'ready') begin()
    contacts.set(id, i)
    run.input(i, true)
    renderUI()
  }
  const events = new AbortController()
  function listen(target, type, cb) {
    target.addEventListener(type, cb, { signal: events.signal })
  }
  pads.forEach((b, i) => {
    b.onpointerdown = (e) => {
      if (e.button !== 0 || i >= n) return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      down(e.pointerId, i)
    }
    b.onpointermove = (e) => {
      const r = b.getBoundingClientRect()
      if (
        e.clientX < r.left - 4 ||
        e.clientX > r.right + 4 ||
        e.clientY < r.top - 4 ||
        e.clientY > r.bottom + 4
      )
        release(e.pointerId)
    }
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = (e) => release(e.pointerId)
  })
  listen(window, 'keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const i = keys.indexOf(e.code)
    if (i >= 0) down(-1 - i, i)
    if (e.code === 'Escape') {
      if (phase === 'play') menu('pause')
      else if (phase === 'pause' || phase === 'help' || phase === 'modes') resume()
    }
  })
  listen(window, 'keyup', (e) => {
    const i = keys.indexOf(e.code)
    if (i >= 0) release(-1 - i)
  })
  function freeze() {
    clear()
    if (phase === 'play') menu('pause')
    else fx.stop()
  }
  listen(window, 'blur', freeze)
  listen(document, 'visibilitychange', () => {
    if (document.hidden) freeze()
  })
  host.oncontextmenu = (e) => e.preventDefault()
  function bind(b, fn) {
    b.onclick = () => {
      fx.unlock()
      fn()
      fx.play('ui')
    }
  }
  choices.forEach((b, i) =>
    bind(b, () => {
      n = i + 1
      showReady(true)
    }),
  )
  bind($('#mode'), () => {
    menu('modes')
  })
  bind($('#pause'), () => menu('pause'))
  bind($('#help'), () => menu('help'))
  bind($('#sound'), () => {
    const mute = fx.toggle()
    $('#sound').innerHTML = mute ? soundOff : soundOn
    if (!mute && phase === 'play') fx.sync(run.s.time, true)
  })
  function resume() {
    phase = previous
    if (phase === 'play') fx.sync(run.s.time, true)
    overlay.hidden = true
    last = performance.now()
    renderUI()
  }
  function menu(kind) {
    if (phase === 'finale' && kind !== 'end') return
    if (kind !== 'end') fx.stop()
    else if (!document.hidden) fx.sync(50.98)
    previous = phase
    phase = kind
    lastPausedWidth = 0
    clear()
    overlay.hidden = false
    const s = run.s
    if (kind === 'modes') {
      const info = [
        'Dodge five courses',
        '3 surprise events',
        'P1 + P4 vs P2 + P3',
        'Pass before zero',
        'Catch gold, avoid green',
        '5 rounds · double finale',
      ]
      panel.innerHTML =
        '<small>CHOOSE YOUR GAME</small><h1>Party menu</h1>' +
        modes
          .map(
            (v, i) =>
              '<button class="pick ' +
              (i === mode ? 'current' : '') +
              '" data-mode="' +
              i +
              '">' +
              v +
              '<em>' +
              info[i] +
              '</em></button>',
          )
          .join('') +
        '<div class="sub"><button id="back">Back</button></div>'
      modes.forEach((_, i) =>
        bind($('[data-mode="' + i + '"]'), () => {
          mode = i
          showReady()
        }),
      )
      bind($('#back'), resume)
      return
    }
    if (kind === 'end') {
      s.winners.forEach((i) => wins[i]++)
      const team = (i, j) => s.p[i].score + s.p[j].score
      const tournament = mode === 5,
        final = tournament && leg === 4
      if (tournament) {
        const pts = award(s.p, final)
        totals = totals.map((x, i) => x + pts[i])
      }
      const champs = final ? leaders(totals) : s.winners
      const star = s.p.reduce(
        (best, a, i) =>
          a.paybacks * 100 + a.best * 4 + a.takedowns >
          s.p[best].paybacks * 100 + s.p[best].best * 4 + s.p[best].takedowns
            ? i
            : best,
        0,
      )
      const m = s.p[star]
      const summary =
        mode === 2
          ? 'P1 + P4 (' + team(0, 3) + ') vs P2 + P3 (' + team(1, 2) + ')'
          : m.paybacks
            ? 'P' + (star + 1) + ' · Revenge x' + m.paybacks
            : m.best > 1
              ? 'P' + (star + 1) + ' · Rally x' + m.best
              : m.takedowns
                ? 'P' + (star + 1) + ' · ' + m.takedowns + (m.takedowns===1?' direct hit':' direct hits')
                : 'Saves break ties.'
      const winner =
        champs.length === 1
          ? 'P' + (champs[0] + 1) + (final ? ' takes cup!' : ' wins!')
          : mode === 2 && champs.length === 2
            ? 'P' + (champs[0] + 1) + ' + P' + (champs[1] + 1) + ' win!'
            : final
              ? 'Cup tie!'
              : 'Draw!'
      const next = tournament && !final
      panel.innerHTML = `${final ? '<svg class="trophy" viewBox="0 0 90 70"><g stroke="#4c2642" stroke-width="3.5" stroke-linejoin="round"><path d="M26 12H8Q6 37 34 38M64 12H82Q84 37 56 38" fill="none" stroke="#c97721" stroke-width="7"/><path fill="#ffbc2c" d="M22 7H68Q68 42 50 44V54H61V63H29V54H40V44Q22 42 22 7Z"/><path fill="#ffe879" d="M18 4H72V12H18Z"/></g><path fill="#fff9ce" d="M45 14L48 21L56 22L50 28L52 36L45 32L38 36L40 28L34 22L42 21Z"/></svg>' : ''}<small>${tournament ? 'CUP ' + (leg + 1) + '/5' : 'ROUND ' + counter} · ${titles[s.mode]}</small><h1>${winner}</h1>
       <div class="result"><div><span>Seat</span><span>Score</span><span>Saves</span><span>${tournament ? 'Cup' : 'Wins'}</span></div>${s.p.map((a, i) => `<div class="${champs.includes(i) ? 'won' : ''}"><span><i style="background:${colors[i]}"></i>P${i + 1}${i >= n ? ' CPU' : ''}</span><span>${a.score}</span><span>${a.saves}</span><span>${tournament ? totals[i] : wins[i]}</span></div>`).join('')}</div>
       <p>${summary}</p>
       <button id="again">${next ? 'Next · ' + titles[cup[leg + 1]] : final ? 'Replay Cup' : 'Rematch'}</button><div class="sub">${next ? '' : '<button id="mix">New mix</button>'}<button id="reset">Setup</button></div>`
      bind($('#again'), () => {
        if (next) leg++
        else {
          leg = 0
          totals.fill(0)
        }
        begin()
      })
      if (!next)
        bind($('#mix'), () => {
          leg = 0
          totals.fill(0)
          begin(false)
        })
    } else {
      panel.innerHTML =
        kind === 'pause'
          ? `<small>${modes[mode]} · ${Math.ceil(50 - s.time)}s</small><h1>Paused</h1><p>Release to recharge.<br>Press past the dashed line<br>to knock food back.</p><button id="back">Resume</button><div class="sub"><button id="reset">End match</button></div>`
          : `<h1>How to play</h1><p><b>Hold your corner</b> to lift it.<br>Let go to regain power.</p><p><b>Incoming food?</b> Press after it crosses the dashed ring to save.</p><p>Hits cost 1. Saves break ties.<br>Hit twice by one rival? Return a shot to them in 10s for full power.</p><p>Catch gold +2, dodge green −2.<br>Pass the bomb before zero.<br>Cup points 4 / 3 / 2 / 1. Final ×2.</p><button id="back">Got it</button>`
      bind($('#back'), resume)
    }
    if ($('#reset')) bind($('#reset'), () => showReady())
  }
  function burst(tag, i, x, y) {
    const hit = ['hit', 'bad', 'gold'].includes(tag),
      pop = tag === 'pop'
    const pos = hit ? dirs[i].map((v) => v * 0.83) : [x, y]
    const puff = document.createElement('div')
    puff.style.left = Math.max(15, Math.min(85, 50 + pos[0] * 34)) + '%'
    puff.style.top = 50 - pos[1] * 30 + '%'
    puff.className = 'puff ' + tag
    puff.innerHTML =
      '<b>' +
      (tag === 'bad'
        ? '−2'
        : tag === 'gold'
          ? '+2'
          : hit
            ? '−1'
            : tag === 'revenge'
              ? 'REVENGE!'
              : tag === 'boom'
                ? 'BOOM!'
                : tag === 'super'
                  ? 'SUPER!'
                  : tag.startsWith('combo')
                    ? '×' + tag.slice(-1)
                    : pop
                      ? 'POP!'
                      : 'SAVE!') +
      '</b>'
    for (let j = 0; j < 15; j++) {
      const d = document.createElement('i'),
        a = j * 2.4,
        r = 28 + ((j * 19) % 51)
      d.style.cssText =
        '--dx:' +
        Math.cos(a) * r +
        'px;--dy:' +
        Math.sin(a) * r +
        'px;background:' +
        (j % 2 && hit ? 'white' : colors[j % 4])
      puff.append(d)
    }
    $('#puffs').append(puff)
    puff.onanimationend = (e) => {
      if (e.target === puff) puff.remove()
    }
  }
  function renderUI() {
    const s = run.s,
      ready = phase === 'ready'
    frame.classList.toggle('ready', ready)
    $('#pause').hidden = ready
    const write = (el, v) => {
      if (el.textContent !== v) el.textContent = v
    }
    pads.forEach((b, i) => {
      let a = s.p[i],
        human = i < n
      b.classList.toggle('cpu', !human)
      b.classList.toggle('held', a.down && !a.tired)
      b.classList.toggle('warn', a.danger)
      b.classList.toggle('tired', a.tired)
      marks[i].textContent = ready
        ? ''
        : a.asleep
          ? 'Zzz'
          : a.rival !== -1
            ? 'P' + (a.rival + 1) + ' · ' + Math.ceil(a.rivalTime - s.time) + 's'
            : s.bomb && s.items[0].live && (s.items[0].x > 0 ? 1 : 0) + (s.items[0].y > 0 ? 2 : 0) === i
              ? '!'
              : ''
      const label = 'P' + (i + 1)
      write(b.querySelector('b'), label)
      if (ready) {
        if (b.dataset.kind !== (human ? 'human' : 'cpu')) {
          b.querySelector('strong').innerHTML = human ? chevron : 'CPU'
          b.dataset.kind = human ? 'human' : 'cpu'
        }
      } else {
        b.dataset.kind = 'play'
        write(b.querySelector('strong'), String(a.score))
        if (!human) write(b.querySelector('b'), label + ' CPU')
      }
      b.setAttribute('aria-label', label + (human ? ' lift' : ' CPU'))
      b.querySelector('i').style.transform = 'scaleX(' + a.power + ')'
    })
    if (!ready) {
      write($('#timer'), Math.ceil(50 - s.time) + 's')
      $('#timer').classList.toggle('last', s.time > 42)
      const e = Math.max(s.twist, s.warning),
        intro =
          mode === 5
            ? 'Cup ' + (leg + 1) + '/5'
            : s.mode === 0
              ? 'Stage ' + (s.stage + 1) + '/5'
              : titles[s.mode]
      write(
        $('#stage'),
        s.bomb
          ? s.fuse <= 0
            ? 'BOOM!'
            : 'Fuse ' + Math.ceil(s.fuse) + 's'
          : e >= 0
            ? (s.warning >= 0 ? 'Soon · ' : '') + twists[e]
            : s.time < until
              ? notice
              : intro,
      )
      $('#stage').classList.toggle('hot', s.warning >= 0 || (s.bomb && s.fuse < 3))
      write(
        $('#cue'),
        s.bomb
          ? 'Pass it!'
          : s.gold
            ? 'Gold +2'
            : s.mode === 2
              ? '1 + 4 vs 2 + 3'
              : s.wild
                ? surfaces[s.surface] + ' table'
                : mode === 5
                  ? titles[s.mode]
                  : 'Classic',
      )
      write(
        $('#tip'),
        e >= 0
          ? hints[e] + (e === 3 ? String(s.seat + 1) : '')
          : s.bomb
            ? 'Avoid at zero'
            : s.gold
              ? 'Dodge green −2'
              : s.time < 2.8
                ? 'Release to recharge'
                : s.time < 7
                  ? 'Save past the ring'
                  : s.time < 10
                    ? 'Avoid the food'
                    : s.time < until
                      ? ['', 'Rolls faster!', 'Watch it jump!', 'Pop pushes food!', 'Heavy side dips!'][
                          s.order[s.stage]
                        ]
                      : s.time >= 40
                        ? 'Counter the cat!'
                        : s.items[3].live
                          ? 'Watch the pop!'
                          : 'Guard your edge',
      )
    } else write($('#cue'), n === 1 ? 'Hold P1 to lift!' : 'Hold to lift!')
  }
  function step() {
    run.step()
    for (const { tag, i, x, y } of run.s.events) {
      if (!skipping) fx.play(tag, i)
      if (tag === 'smash' && !skipping) {
        const splash = document.createElement('div')
        splash.className = 'splat'
        splash.style.left = 50 + x * 34 + '%'
        splash.style.top = 50 - y * 30 + '%'
        for (let k = 0; k < 22; k++) {
          const d = document.createElement('i')
          d.style.cssText =
            '--dx:' +
            Math.cos(k * 2.4) * (48 + (k % 4) * 22) +
            'px;--dy:' +
            Math.sin(k * 2.4) * (48 + (k % 4) * 22) +
            'px'
          splash.append(d)
        }
        $('#puffs').append(splash)
        splash.onanimationend = (ev) => {
          if (ev.target === splash) splash.remove()
        }
      }
      if (
        !skipping &&
        (['save', 'hit', 'pop', 'bad', 'gold', 'boom', 'super', 'revenge'].includes(tag) ||
          tag.startsWith('combo'))
      )
        burst(tag, i, x, y)
      if (tag === 'arrive') {
        notice = (run.s.gold && i < 3 ? ['Cake', 'Gold +2', 'Sour −2'][i] : foods[i]) + '!'
        until = run.s.time + 2
      }
      if (tag === 'end') {
        renderUI()
        clear()
        phase = 'finale'
        finishTime = 0
      }
    }
    run.s.events.length = 0
  }
  let skipping = false
  let frameId = 0,
    lastPausedWidth = 0,
    finishTime = 0
  function tick(now) {
    let delta = Math.min(0.25, Math.max(0, (now - last) / 1000))
    last = now
    if (phase === 'play') {
      acc += delta * (run.s.slow > 0 ? 0.68 : 1)
      while (acc >= dt && phase === 'play') {
        acc -= dt
        step()
      }
      if (phase === 'play') {
        fx.sync(run.s.time)
        renderUI()
      }
    }
    if (phase === 'finale') {
      finishTime = Math.min(1, finishTime + delta / 1.05)
      scene3.draw(run.s, activeTime, finishTime)
      if (finishTime >= 1) menu('end')
    } else if (phase === 'play' || phase === 'ready') {
      activeTime += delta
      scene3.draw(run.s, activeTime)
    } else if (canvas.clientWidth !== lastPausedWidth) {
      scene3.draw(run.s, activeTime)
      lastPausedWidth = canvas.clientWidth
    }
    frameId = requestAnimationFrame(tick)
  }
  showReady(true)
  frameId = requestAnimationFrame(tick)
  if (import.meta.env.DEV && location.hash === '#lab') {
    Object.assign(window, {
      reviewGame: {
        get state() {
          return run.s
        },
        get phase() {
          return phase
        },
        cam: scene3.cam,
        music: fx.music,
        get totals() {
          return totals
        },
        get leg() {
          return leg
        },
        skip(seconds) {
          skipping = true
          for (let j = 0; j < seconds * 120 && phase === 'play'; j++) step()
          skipping = false
        },
      },
    })
  }
  return () => {
    cancelAnimationFrame(frameId)
    ro.disconnect()
    fx.dispose()
    scene3.dispose()
    events.abort()
    host.replaceChildren()
  }
}
