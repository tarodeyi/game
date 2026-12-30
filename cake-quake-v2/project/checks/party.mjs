import assert from 'node:assert/strict'
import { make, award, leaders, cup } from '../src/rules.ts'
const tick = (g, n) => {
  for (let j = 0; j < n; j++) g.step()
}
const border = (o, sign = 1) =>
  Object.assign(o, { live: true, x: sign * 0.715, y: sign * 0.715, vx: sign * 0.72, vy: sign * 0.72 })
const g = make(5, 4, 0),
  cake = g.s.items[0]
for (let j = 0; j < 5; j++) {
  const i = j % 2 ? 3 : 0,
    sign = i === 3 ? 1 : -1
  Object.assign(cake, { x: 0.48 * sign, y: 0.48 * sign, vx: 0.5 * sign, vy: 0.5 * sign })
  g.input(i, true)
  g.input(i, false)
  tick(g, 28)
}
assert.equal(cake.chain, 5)
assert.ok(g.s.events.some((e) => e.tag === 'super'))
const duel = make(54, 4, 0),
  a = duel.s.p[0],
  b = duel.s.p[3]
for (let j = 0; j < 2; j++) {
  border(duel.s.items[0], -1)
  Object.assign(duel.s.items[0], { owner: 3, ownerTime: 10 })
  duel.step()
  if (!j) tick(duel, 168)
}
assert.equal(a.rival, 3)
a.power = 0.2
Object.assign(duel.s.items[0], { live: true, x: -0.5, y: -0.5, vx: -1, vy: -1 })
duel.input(0, true)
border(duel.s.items[0])
duel.step()
assert.equal(a.paybacks, 1)
assert.equal(a.power, 1)
assert.equal(b.score, -1)
const h = make(1, 4, 3)
assert.ok(h.s.fuse >= 6 && h.s.fuse <= 12)
border(h.s.items[0])
h.step()
assert.equal(h.s.p[3].score, 0)
h.s.fuse = 0.001
h.step()
assert.equal(h.s.p[3].score, -1)
const gold = make(353, 4, 4)
border(gold.s.items[1])
gold.step()
assert.equal(gold.s.p[3].score, 2)
border(gold.s.items[2])
gold.step()
assert.equal(gold.s.p[3].score, 0)
const v = [4, 3, 3, 1].map((score) => ({ score, saves: 1 }))
assert.deepEqual(award(v), [4, 3, 3, 1])
assert.deepEqual(award(v, true), [8, 6, 6, 2])
assert.deepEqual(leaders([2, 10, 10, 4]), [1, 2])
assert.deepEqual(cup, [0, 1, 3, 4, 6])
const seen = new Set()
for (const mode of [1, 3, 4, 6]) {
  for (let seed = 1; seed <= 32; seed++) {
    let game = make(seed, 1 + (seed % 4), mode)
    const { s } = game
    assert.equal(s.schedule.length, new Set(s.schedule.map((e) => e.id)).size)
    assert.deepEqual(s.schedule, make(seed, s.people, mode).s.schedule)
    for (let j = 0; j < 6000; j++) {
      if (j % 35 === 0) for (let i = 0; i < s.people; i++) game.input(i, (j + i * 70) % 175 < 70)
      game.step()
      if (s.twist >= 0) seen.add(s.twist)
      if (j % 60 === 0) for (const o of s.items) assert.ok(Number.isFinite(o.x + o.y + o.vx + o.vy + o.r))
    }
    assert.equal(s.events.filter((e) => e.tag === 'warn').length, s.schedule.length)
    assert.equal(s.events.filter((e) => e.tag === 'start').length, s.schedule.length)
    assert.ok(s.winners.length)
    if (mode === 3) assert.ok(s.events.filter((e) => e.tag === 'boom').length >= 3)
  }
}
assert.equal(seen.size, 12)
console.log('128 V2 rounds, 12 events, rallies, revenge, timer, gold and cup scores OK')
