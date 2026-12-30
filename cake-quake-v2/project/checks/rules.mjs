import assert from 'node:assert/strict'
import { make, rankings, zone } from '../src/rules.ts'
let g = make(5, 4, 0)
const move = (t) => {
  for (let j = 0; j < t; j++) g.step()
}
assert.deepEqual([zone(-1, -1), zone(1, -1), zone(-1, 1), zone(1, 1)], [0, 1, 2, 3])
g.input(0, true)
g.input(1, true)
move(65)
assert.equal(g.s.tx, 0)
assert.ok(g.s.ty < -1)
assert.ok(g.s.items[0].vy > 0)
g.input(1, false)
move(32)
assert.ok(g.s.tx < -0.4)
move(100)
assert.ok(g.s.p[0].tired)
g.input(0, false)
move(44)
assert.ok(!g.s.p[0].tired)
g = make(92, 4, 0)
let cake = g.s.items[0]
Object.assign(cake, { x: -0.5, y: -0.5, vx: -1, vy: -1 })
g.input(0, true)
assert.equal(g.s.p[0].saves, 1)
assert.ok(cake.vx > 0 && cake.vy > 0)
g.input(0, false)
Object.assign(cake, { x: -0.72, y: -0.72, vx: -1, vy: -1 })
move(1)
assert.equal(g.s.p[0].score, -1)
assert.equal(cake.live, false)
Object.assign(g.s.items[1], { x: -0.72, y: -0.72, vx: -1, vy: -1, live: true })
move(1)
assert.equal(g.s.p[0].score, -1)
g = make(92, 4, 0)
move(720)
assert.ok(g.s.events.some((e) => e.tag === 'nudge'))
assert.ok(g.s.events.some((e) => e.tag === 'hit'))
g = make(92, 4, 0)
move(1200)
assert.ok(g.s.items[1].live)
move(1200)
assert.ok(g.s.items[2].live)
move(1200)
assert.ok(g.s.items[3].live)
move(510)
assert.ok(g.s.events.some((e) => e.tag === 'pop'))
move(690)
assert.ok(g.s.items[4].live)
move(1500)
assert.equal(g.s.tick, 6000)
assert.equal(g.s.events.filter((e) => e.tag === 'end').length, 1)
const players = [0, 1, 2, 3].map(() => ({ score: 0, saves: 0 }))
assert.deepEqual(rankings(players, 0), [0, 1, 2, 3])
players[1].saves = 1
assert.deepEqual(rankings(players, 0), [1])
assert.deepEqual(rankings(players, 2), [1, 2])
players[2].score--
assert.deepEqual(rankings(players, 2), [0, 3])
const totals = []
for (const people of [1, 2, 3, 4]) {
  const total = [0, 0, 0, 0],
    sv = [0, 0, 0, 0]
  for (let j = 0; j < 24; j++) {
    const mode = j % 3
    g = make(j, people, mode)
    const other = make(j, people, mode)
    assert.deepEqual(g.s, other.s)
    for (let k = 0; k < 6000; k++) {
      for (let i = 0; i < people; i++)
        if (k % 26 === 0) g.input(i, g.s.p[i].danger || (k / 26 + 7 * i) % 8 < 2)
      g.step()
    }
    assert.ok(g.s.ended && g.s.winners.length > 0)
    g.s.items.forEach((o) => assert.ok(Number.isFinite(o.x + o.y + o.vx + o.vy)))
    g.s.p.forEach((p, i) => {
      total[i] -= p.score
      sv[i] += p.saves
    })
  }
  totals.push({
    people,
    avgHits: total.map((v) => +(v / 24).toFixed(1)),
    avgSaves: sv.map((v) => +(v / 24).toFixed(1)),
  })
}
console.log('Passed · 96 scripted matches', totals)
