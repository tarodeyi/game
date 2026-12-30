export const dirs = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
]
export const names = ['Pup', 'Frog', 'Bun', 'Pip']
export const colors = ['#ff9d27', '#40d9a0', '#ff729e', '#63b8ff']
export const modes = ['Classic', 'Remix', 'Duos', 'Hot Bomb', 'Gold Rush', 'Party Cup']
export const cup = [0, 1, 3, 4, 6]
export const titles = ['Classic', 'Remix', 'Duos', 'Hot Bomb', 'Gold Rush', 'Party Cup', 'Final Frenzy']
export const twists = [
  'Spin',
  'Freeze',
  'Butter',
  'Sneeze',
  'Cat paw',
  'Split cake',
  'Sinkhole',
  'Power up',
  'Nap time',
  'Balloons',
  'Magnet',
  'Quake',
]
export const hints = [
  'Curve your shots',
  'Slippery table',
  'Avoid the patch',
  'Gust from P',
  'Brace for impact',
  'Three cakes!',
  'Center swallows',
  'Double lift',
  'Release to wake',
  'Pop pushes food',
  'Pull to center',
  'Ride the waves',
]
export function award(p, last = false) {
  return p.map(
    (a) =>
      (4 - p.filter((b) => b.score > a.score || (b.score === a.score && b.saves > a.saves)).length) *
      (last ? 2 : 1),
  )
}
export function leaders(totals) {
  return totals.flatMap((x, i) => (x === Math.max(...totals) ? [i] : []))
}

export const foods = ['Cake', 'Melon', 'Fish', 'Balloon', 'Sleepy cat']
export const surfaces = ['Wood', 'Ice', 'Power']
export const zone = (x: number, y: number) => (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0)
export const dt = 1 / 120
const len = Math.hypot,
  max = Math.max,
  min = Math.min
export function rankings(p, mode) {
  const sides =
    mode === 2
      ? [
          [0, 3],
          [1, 2],
        ]
      : [[0], [1], [2], [3]]
  const total = (a, key) => a.reduce((n, i) => n + p[i][key], 0)
  const compare = (a, b) => total(b, 'score') - total(a, 'score') || total(b, 'saves') - total(a, 'saves')
  sides.sort(compare)
  return sides.filter((a) => !compare(a, sides[0])).flat()
}
export function make(seed: number, people: number, mode: number) {
  // Independent streams keep serves reproducible when a successful save changes rally duration.
  function random(stream: number, k: number) {
    let x = seed ^ Math.imul(stream + 1, 0x85ebca6b) ^ Math.imul(k + 1, 0x9e3779b1)
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296
  }
  const bomb = mode === 3,
    gold = mode === 4,
    wild = mode === 1 || mode === 6
  const pool = twists.map((_, i) => i),
    schedule = (mode === 6 ? [6, 14, 22, 30, 39] : wild ? [12, 26, 39] : []).map((time, j) => ({
      time,
      id: pool.splice(Math.floor(random(120, j) * pool.length), 1)[0],
      seat: Math.floor(random(121, j) * 4),
    }))
  let order = [0, 1, 2, 3, 4],
    terrain = [0, 0, 0, 0, 0]
  if (wild) {
    for (let i = 3; i > 1; i--) {
      let j = 1 + Math.floor(random(90, i) * i)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    for (let i = 1; i < 5; i++) terrain[i] = (terrain[i - 1] + 1 + Math.floor(random(91, i) * 2)) % 3
  }
  const p = dirs.map(() => ({
    rival: -1,
    rivalTime: 0,
    from: -1,
    streak: 0,
    takedowns: 0,
    paybacks: 0,
    best: 0,
    asleep: false,
    score: 0,
    saves: 0,
    down: false,
    power: 1,
    lift: 0,
    tired: false,
    hit: 0,
    save: 0,
    cool: 0,
    think: 0,
    ai: 0,
    hold: 0,
    danger: false,
  }))
  const items = [...foods, 'mini', 'mini', 'extra', 'extra'].map((_, k) => ({
    k,
    owner: -1,
    ownerTime: 0,
    chain: 0,
    parry: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: [0.185, 0.135, 0.135, 0.105, 0.205, 0.109, 0.109, 0.09, 0.09][k],
    age: 0,
    wait: 0,
    live: false,
    turn: 0,
    serve: 0,
    jump: 0,
    spin: 0,
    rest: 0,
  }))
  const s = {
    bomb,
    gold,
    wild,
    schedule,
    twist: -1,
    warning: -1,
    seat: 0,
    elapsed: 0,
    fuse: 0,
    slow: 0,
    seed,
    people,
    mode,
    p,
    items,
    order,
    terrain,
    stage: 0,
    time: 0,
    tick: 0,
    surface: 0,
    tx: 0,
    ty: 0,
    ended: false,
    winners: [] as number[],
    events: [] as { tag: string; i: number; x: number; y: number }[],
  }
  function event(tag, i, x = 0, y = 0) {
    s.events.push({ tag, i, x, y })
  }
  function launch(o) {
    const a = random(o.k, o.serve++) * Math.PI * 2,
      v = [0.64, 0.72, 0.54, 0, 0.38, 0.84, 0.84, 0, 0][o.k]
    Object.assign(o, {
      owner: -1,
      ownerTime: 0,
      chain: 0,
      parry: false,
      live: true,
      age: 0,
      x: 0,
      y: 0,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      jump: 0,
      wait: 0,
      rest: 0,
    })
    if (bomb && o.k === 0) {
      o.r = 0.156
      s.fuse = 6 + Math.floor(random(27, o.serve) * 7)
    }
    if (o.k === 3 || o.k >= 7) {
      o.x = 0.28 * Math.cos(a)
      o.y = 0.28 * Math.sin(a)
      o.r = 0.105
    }
  }
  const edible = (o) => o.k <= 2 || o.k === 5 || o.k === 6
  const sweet = (o) => gold && o.k === 1
  const neutral = (o) => {
    o.owner = -1
    o.parry = false
  }
  function hit(o, i: number) {
    const a = p[i],
      who = o.ownerTime > s.time ? o.owner : -1
    o.live = false
    o.wait = o.k < 3 ? 1.02 : 0
    if (sweet(o)) {
      a.score += 2
      event('gold', i, o.x, o.y)
      return
    }
    if (o.chain >= 5) event('smash', i, o.x, o.y)
    a.hit = 1.32
    const bad = gold && o.k === 2
    a.score -= bad ? 2 : 1
    event(bad ? 'bad' : 'hit', i, o.x, o.y)
    if (who < 0 || who === i || (mode === 2 && who + i === 3)) return
    const attacker = p[who]
    attacker.takedowns++
    if (attacker.rival === i && attacker.rivalTime > s.time && o.parry) {
      attacker.paybacks++
      attacker.rival = -1
      attacker.rivalTime = 0
      attacker.power = 1
      attacker.tired = false
      s.slow = 0.32
      event('revenge', who, dirs[who][0] * 0.59, dirs[who][1] * 0.59)
    }
    a.streak = a.from === who ? a.streak + 1 : 1
    a.from = who
    if (a.streak >= 2) {
      a.rival = who
      a.rivalTime = s.time + 10
      a.streak = 0
      event('rival', i)
    }
  }
  function pulse(x, y, strength) {
    for (const b of items)
      if (b.live && edible(b)) {
        const d = max(0.01, len(b.x - x, b.y - y))
        b.vx += ((b.x - x) / d) * strength
        b.vy += ((b.y - y) / d) * strength
        neutral(b)
      }
  }
  function twistStep() {
    s.twist = s.warning = -1
    for (const ev of schedule) {
      const t = s.time - ev.time
      if (t < -1.5 || t >= 5) continue
      const e = ev.id
      s.elapsed = t
      s.seat = ev.seat
      if (t < 0) {
        s.warning = e
        if (s.tick === ev.time * 120 - 180) event('warn', e)
        continue
      }
      s.twist = e
      if (t === 0) {
        event('start', e)
        if (e === 5 || e === 9) {
          for (let j = 0; j < 2; j++) {
            const o = items[(e === 5 ? 5 : 7) + j]
            launch(o)
            o.x = j ? 0.39 : -0.39
            o.y = j ? 0.13 : -0.13
            if (e === 9) o.age = j * 0.87
          }
          if (e === 5 && !items[0].live) launch(items[0])
          if (e === 9 && !items[3].live) launch(items[3])
        }
      }
      if (e === 3 && s.tick === ev.time * 120 + 42) {
        for (const o of items)
          if (edible(o) && o.live) {
            o.vx -= dirs[ev.seat][0] * 1.1
            o.vy -= dirs[ev.seat][1] * 1.1
            neutral(o)
          }
        event('gust', ev.seat)
      }
      if (e === 4 && (s.tick === ev.time * 120 + 72 || s.tick === ev.time * 120 + 360)) {
        pulse(0.27 * dirs[ev.seat][0], 0.27 * dirs[ev.seat][1], 1.52)
        event('slam', ev.seat)
      }
    }
    for (const o of items.slice(5)) if (o.k < 7 ? s.twist !== 5 : s.twist !== 9) o.live = false
  }
  launch(items[0])
  if (gold) launch(items[1])
  if (mode === 6) {
    launch(items[1])
    launch(items[2])
  }

  function input(i: number, down: boolean) {
    const a = p[i]
    if (s.ended || a.down === down) return
    a.down = down
    if (!down) a.asleep = false
    if (!down || a.tired || a.cool > 0 || a.power < 0.15) return
    event('press', i)
    a.cool = 0.21
    for (const o of items) {
      let d = len(o.x, o.y)
      if (!o.live || !edible(o) || d < 0.6 || zone(o.x, o.y) !== i || o.vx * o.x + o.vy * o.y < 0.024)
        continue
      o.owner = i
      o.parry = true
      o.ownerTime = s.time + 3
      o.chain++
      a.best = max(a.best, o.chain)
      const speed = 1.68 * min(1.7, 1 + 0.15 * (o.chain - 1))

      o.vx = (-speed * o.x) / d
      o.vy = (-speed * o.y) / d
      a.saves++
      a.save = 0.7
      a.power = min(1, a.power + 0.24)
      event(o.chain >= 5 ? 'super' : o.chain > 1 ? 'combo' + o.chain : 'save', i, o.x, o.y)
    }
  }
  function step() {
    if (s.ended) return
    s.time = ++s.tick * dt
    if (s.tick >= 6000) {
      s.ended = true
      s.winners = rankings(p, mode)
      p.forEach((a) => (a.down = false))
      event('end', 0)
      return
    }
    twistStep()
    s.slow = max(0, s.slow - dt)
    if (s.tick % 1200 === 0) {
      s.stage++
      s.surface = terrain[s.stage]
      let k = order[s.stage]
      if (!bomb && !items[k].live) {
        launch(items[k])
        event('arrive', k)
      }
    }
    let ax = 0,
      ay = 0
    for (let i = 0; i < 4; i++) {
      const a = p[i]
      if (a.rivalTime <= s.time) a.rival = -1
      if (s.twist === 8 && s.elapsed === 0 && a.down) a.asleep = true
      if (s.twist !== 8) a.asleep = false
      a.cool = max(0, a.cool - dt)
      a.hit = max(0, a.hit - dt)
      a.save = max(0, a.save - dt)
      a.danger = items.some(
        (o) =>
          o.live &&
          edible(o) &&
          !sweet(o) &&
          zone(o.x, o.y) === i &&
          len(o.x, o.y) > 0.6 &&
          o.vx * o.x + o.vy * o.y > 0,
      )
      if (i >= people && s.time > 0.52) {
        a.think -= dt
        a.hold -= dt
        if (a.think <= 0) {
          a.think = 0.115 + 0.15 * random(i + 4, a.ai++)
          const defend = items.some(
            (o) => o.live && edible(o) && !sweet(o) && zone(o.x, o.y) === i && len(o.x, o.y) > 0.39,
          )
          const catchGold = gold && items[1].live && zone(items[1].x, items[1].y) === i && !defend
          if (a.asleep || catchGold || a.tired || (a.hold <= 0 && a.down)) {
            input(i, false)
            a.hold = -0.1
          } else if (!a.down && a.power > 0.32 && random(i + 4, a.ai++) < (defend ? 0.7 : 0.16)) {
            a.hold = 0.23 + random(i + 4, a.ai++) * 0.52
            input(i, true)
          }
        }
      }
      if (a.down && !a.tired && !a.asleep) {
        a.power = max(0, a.power - dt / 1.5)
        if (!a.power) a.tired = true
      } else if (!a.down) {
        a.power = min(1, a.power + dt * 0.95)
        if (a.power > 0.26) a.tired = false
      }
      a.lift += ((a.down && !a.tired && !a.asleep ? 1 : 0) - a.lift) * dt * 14
      ax += dirs[i][0] * a.lift * 0.707
      ay += dirs[i][1] * a.lift * 0.707
    }
    if (s.twist === 11) {
      ax += Math.sin(s.elapsed * 8) * 0.83
      ay += Math.cos(s.elapsed * 6) * 0.83
    }
    const cat = items[4]
    if (cat.live) {
      ax -= cat.x * 0.86
      ay -= cat.y * 0.86
    }
    // Opposing corners cancel. The heavy sleeper lowers the edge under its body.
    s.tx += (ax - s.tx) * dt * 10
    s.ty += (ay - s.ty) * dt * 10
    for (const o of items) {
      if (!o.live) {
        if (o.wait > 0 && (o.wait -= dt) <= 0) launch(o)
        continue
      }
      o.age += dt
      if (bomb && o.k === 0) {
        const old = Math.ceil(s.fuse)
        s.fuse -= dt
        if (Math.ceil(s.fuse) < old) event('tick', old)
        if (s.fuse <= 0) {
          event('boom', zone(o.x, o.y), o.x, o.y)
          hit(o, zone(o.x, o.y))
          continue
        }
      }
      if (o.k === 3 || o.k >= 7) {
        o.r = (0.105 + 0.17 * min(1, o.age / 4.2)) * (o.k >= 7 ? 0.74 : 1)
        if (o.age >= 4.2) {
          o.live = false
          o.wait = o.k === 3 ? 2.3 : 0
          event('pop', 3, o.x, o.y)
          pulse(o.x, o.y, 1.07)
        }
        continue
      }
      if (o.k === 2) {
        const u = o.age % 1.8
        if (u < dt) {
          neutral(o)
          const a = random(20, o.turn++) * Math.PI * 2
          o.vx = 0.85 * Math.cos(a)
          o.vy = 0.85 * Math.sin(a)
        }
        o.jump = u < 0.48 ? 0.23 * Math.sin((u / 0.48) * Math.PI) : 0
      }
      const e = s.twist,
        butter = e === 2 && len(o.x - 0.36 * dirs[s.seat][0], o.y - 0.36 * dirs[s.seat][1]) < 0.39
      const drag =
        [0.91, 0.52, 1.01, 0, 2, 0.77, 0.77][o.k] * (butter ? 0.06 : s.surface === 1 || e === 1 ? 0.36 : 1)
      if (e === 0) {
        o.vx -= o.y * dt * 2.3
        o.vy += o.x * dt * 2.3
      }
      if (e === 10) {
        const f = 3 + 3 * Math.cos(s.elapsed * 6)
        o.vx -= o.x * dt * f
        o.vy -= o.y * dt * f
      }
      if (e === 6 && edible(o) && o.age > 0.48 && len(o.x, o.y) < 0.165) {
        o.live = false
        o.wait = 1.3
        event('drain', 0, o.x, o.y)
        continue
      }
      if (edible(o) && e !== 11 && (!o.parry || o.ownerTime < s.time + 2.1)) {
        const push = p.map((a, i) => a.lift * (dirs[i][0] * s.tx + dirs[i][1] * s.ty))
        const first = push.indexOf(max(...push))
        if (
          push[first] > 0.57 &&
          push.every((v, i) => i === first || v < push[first] - 0.24) &&
          -(o.vx * dirs[first][0] + o.vy * dirs[first][1]) > 0.29
        ) {
          if (o.owner !== first || o.ownerTime < s.time) o.parry = false
          o.owner = first
          o.ownerTime = s.time + 1.5
        }
      }
      const force = (s.surface === 2 ? 3.5 : 2.25) * [1, 1.14, 1, 0, 0.26, 1, 1][o.k] * (e === 7 ? 2 : 1)
      o.vx += (-s.tx * force - o.vx * drag) * dt
      o.vy += (-s.ty * force - o.vy * drag) * dt
      if (o.k === 4 && o.age < 1.4) {
        o.vx += 0.25 * dt
        o.vy += 0.26 * dt
      }
      // Nudge a stalled cake along its existing path. The lit rim still allows a save.
      if (o.k === 0) {
        o.rest = len(o.vx, o.vy) < 0.125 ? o.rest + dt : 0
        if (o.rest > 0.9) {
          const a = len(o.x, o.y) > 0.15 ? Math.atan2(o.y, o.x) : random(33, o.turn++) * Math.PI * 2
          neutral(o)
          o.vx = 0.77 * Math.cos(a)
          o.vy = 0.77 * Math.sin(a)
          o.rest = 0
          event('nudge', 0, o.x, o.y)
        }
      }
      const limit = o.k === 4 ? 0.53 : 1.78 * min(1.7, 1 + 0.15 * max(0, o.chain - 1)),
        sc = max(1, len(o.vx, o.vy) / limit)
      o.vx /= sc
      o.vy /= sc
      o.x += o.vx * dt
      o.y += o.vy * dt
      o.spin += (len(o.vx, o.vy) * dt) / o.r
    }
    // Circle contacts, including a pinned balloon and a high-mass cat.
    for (const a of items)
      for (const b of items) {
        if (a.k >= b.k || !a.live || !b.live || a.jump > 0.14 || b.jump > 0.14) continue
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = len(dx, dy),
          overlap = a.r + b.r - d
        if (overlap <= 0) continue
        const x = d ? dx / d : 1,
          y = d ? dy / d : 0,
          w = a.k === 3 || a.k >= 7 ? 0 : a.k === 4 ? 0.14 : 1,
          z = b.k === 3 || b.k >= 7 ? 0 : b.k === 4 ? 0.14 : 1
        if (!w && !z) continue
        const j = max(0, ((a.vx - b.vx) * x + (a.vy - b.vy) * y) * 1.55) / (w + z)
        if (j > 0.48) {
          neutral(a)
          neutral(b)
        }
        a.x -= (x * overlap * w) / (w + z)
        a.y -= (y * overlap * w) / (w + z)
        b.x += (x * overlap * z) / (w + z)
        b.y += (y * overlap * z) / (w + z)
        a.vx -= j * x * w
        a.vy -= j * y * w
        b.vx += j * x * z
        b.vy += j * y * z
      }
    for (const o of items)
      if (o.live) {
        const i = zone(o.x, o.y),
          a = p[i],
          d = len(o.x, o.y),
          edge = o.k === 4 ? 0.76 : 0.96
        if (d < edge) continue
        if (edible(o) && !bomb && (a.hit <= 0 || sweet(o))) {
          hit(o, i)
        } else {
          o.x *= edge / d
          o.y *= edge / d
          const dot = max(0, (o.vx * o.x + o.vy * o.y) / edge)
          if (bomb) neutral(o)
          o.vx -= (1.7 * dot * o.x) / edge
          o.vy -= (1.7 * dot * o.y) / edge
        }
      }
  }
  return { s, step, input }
}
export type State = ReturnType<typeof make>['s']
