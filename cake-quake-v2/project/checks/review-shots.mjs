import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--mute-audio', '--single-process', '--no-zygote', '--enable-unsafe-swiftshader'],
})
try {
  const out = process.env.OUT || '.scratch/review'
  mkdirSync(out, { recursive: true })
  const p = await browser.newPage({ viewport: { width: 400, height: 580 }, hasTouch: true })
  const err = []
  p.on('pageerror', (e) => err.push(e.message))
  await p.goto('http://127.0.0.1:' + (process.argv[2] || 5173) + '/#lab')
  await p.waitForSelector('.pad')
  await p.evaluate(() => document.fonts.ready)
  const shot = async (f) => p.screenshot({ path: out + '/' + f + '.png' })
  const inspect = (fn) => p.evaluate(fn)
  const tap = async (q) => p.locator(q).tap({ timeout: 8000 })
  const score = () => inspect(() => window.reviewGame.state)
  async function steady(name) {
    const result = await inspect(
      () =>
        new Promise((resolve) => {
          const start = performance.now(),
            cam = window.reviewGame.cam
          let prev,
            frames = 0,
            max = 0,
            sum = 0
          function sample() {
            const now = [...cam.matrixWorld.elements, ...cam.projectionMatrix.elements]
            if (prev) {
              let delta = Math.hypot(...now.map((v, i) => v - prev[i]))
              sum += delta
              max = Math.max(max, delta)
            }
            prev = now
            frames++
            const ms = performance.now() - start
            if (ms >= 5000) resolve({ ms, frames, sum, max })
            else requestAnimationFrame(sample)
          }
          sample()
        }),
    )
    console.log(name, result)
    assert.equal(result.sum, 0)
  }
  await shot('01-start')
  await steady('20 idle')
  for (const [width, height] of [
    [400, 720],
    [375, 812],
    [360, 520],
    [400, 580],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(230)
    await shot('13-' + width + 'x' + height)
    const clipped = await inspect(() =>
      [...document.querySelectorAll('button')]
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return (
            r.width &&
            (r.x < 0 ||
              r.y < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight ||
              (r.right > innerWidth - 200 && r.y < 68))
          )
        })
        .map((b) => b.outerHTML),
    )
    assert.deepEqual(clipped, [])
    if (width === 360) {
      await tap('#help')
      await shot('13-help')
      await tap('#back')
    }
  }
  await tap('#choice button:nth-child(4)')
  await tap('#mode')
  await shot('14-modes')
  await tap('[data-mode="1"]')
  const cdp = await p.context().newCDPSession(p)
  const pts = await inspect(() =>
    [...document.querySelectorAll('.pad')].map((b, id) => {
      const r = b.getBoundingClientRect()
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: id + 1 }
    }),
  )
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  await touch('touchStart', pts)
  assert.deepEqual(
    (await score()).p.map((a) => a.down),
    [true, true, true, true],
  )
  await shot('16-four')
  await touch('touchMove', [{ x: 200, y: 310, id: 1 }, ...pts.slice(1)])
  await p.waitForTimeout(100)
  assert.deepEqual(
    (await score()).p.map((a) => a.down),
    [false, true, true, true],
  )
  await touch('touchCancel', [])
  assert.ok((await score()).p.every((a) => !a.down))
  await p.keyboard.down('a')
  await steady('20 held')
  await p.keyboard.up('a')
  const checkSound = async (playing) => {
    const status = await inspect(() => {
      const m = window.reviewGame.music
      return { paused: m.paused, seconds: m.currentTime, error: m.error?.message }
    })
    console.log('music', status)
    assert.equal(status.paused, !playing)
    if (playing) assert.ok(status.seconds > 0.01)
  }
  await checkSound(true)
  await tap('#sound')
  await checkSound(false)
  await tap('#sound')
  await p.waitForTimeout(250)
  await checkSound(true)
  await tap('#pause')
  await checkSound(false)
  let before = (await score()).tick
  await shot('16-pause')
  await p.waitForTimeout(390)
  assert.equal((await score()).tick, before)
  await tap('#back')
  await inspect(() => window.reviewGame.skip(5.5))
  await shot('08-shuffle')
  await p.keyboard.down('l')
  await inspect(() => window.dispatchEvent(new Event('blur')))
  assert.ok((await score()).p.every((a) => !a.down))
  await p.keyboard.up('l')
  await tap('#back')
  await inspect(() => window.reviewGame.skip(48.5 - window.reviewGame.state.time))
  await p.waitForFunction(() => window.reviewGame.phase === 'finale')
  await p.waitForTimeout(335)
  await shot('08-flip')
  await p.waitForSelector('#again')
  await shot('15-result')
  let seed = (await score()).seed
  await tap('#again')
  assert.equal((await score()).seed, seed)
  await inspect(() => window.reviewGame.skip(52))
  await tap('#mix')
  assert.notEqual((await score()).seed, seed)
  await tap('#pause')
  await tap('#reset')
  await tap('#mode')
  await tap('[data-mode="2"]')
  await tap('#choice button:nth-child(2)')
  await tap('.pad.left.lower')
  assert.equal((await score()).mode, 2)
  await inspect(() => window.reviewGame.skip(40))
  await p.waitForTimeout(1100)
  await shot('18-duos')
  await inspect(() => window.reviewGame.skip(12))
  await p.waitForSelector('#again')
  await shot('19-teams')
  await tap('#reset')
  await tap('#mode')
  await tap('[data-mode="5"]')
  await tap('.pad.left.lower')
  for (const [j, id] of [0, 1, 3, 4, 6].entries()) {
    assert.equal((await score()).mode, id)
    if (j === 2 || j === 3 || j === 4) {
      if (j === 4) await inspect(() => window.reviewGame.skip(5.7))
      await p.waitForTimeout(220)
      await shot('08-cup-' + j)
    }
    await inspect(() => window.reviewGame.skip(51))
    await p.waitForSelector('#again', { state: 'visible' })
    console.log('cup', j, await inspect(() => window.reviewGame.totals))
    if (j === 4) await shot('19-cup')
    await tap('#again')
  }
  assert.deepEqual(await inspect(() => window.reviewGame.totals), [0, 0, 0, 0])
  await tap('#pause')
  await tap('#reset')
  for (const id of [3, 4]) {
    await tap('#mode')
    await tap('[data-mode="' + id + '"]')
    await tap('.pad.left.lower')
    assert.equal((await score()).mode, id)
    await tap('#pause')
    await tap('#reset')
  }
  assert.deepEqual(err, [])
  console.log(
    'Passed: sizes, concurrent touch, drag, cancel, keyboard, pause, blur, rematch, mix and teams.',
  )
} finally {
  await browser.close()
}
