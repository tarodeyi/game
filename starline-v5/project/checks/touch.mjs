import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const require = createRequire(import.meta.url)
let chromium
try {
  chromium = require('playwright').chromium
} catch {
  chromium = createRequire(path.resolve(path.dirname(process.execPath), '../stub.js'))(
    'playwright',
  ).chromium
}
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
  headless: true,
  args: ['--mute-audio', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const problems = []
  p.on('pageerror', (e) => {
    problems.push(e.message)
    if (problems.length < 3) console.error(e)
  })
  p.setDefaultTimeout(5000)
  await mkdir('checks/output', { recursive: true })
  await p.addInitScript(() => {
    window.testTime = 0
    Object.defineProperty(AudioContext.prototype, 'currentTime', {
      get() {
        return window.testTime
      },
    })
  })
  await p.goto(pathToFileURL(path.resolve('Starline-Touch.html')).href)
  const session = await p.context().newCDPSession(p)
  const shot = async (n) => {
    await p.waitForTimeout(170)
    await p.screenshot({ path: 'checks/output/' + n + '.png' })
  }
  const buttons = p.locator('#pads button')
  const touch = async (type, indices) => {
    const points = []
    for (const index of indices) {
      let b = await buttons.nth(index).boundingBox()
      points.push({ id: points.length + 1, x: b.x + b.width / 2, y: b.y + b.height / 2 })
    }
    await session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  }
  const at = async (beat, bpm = 100) => {
    await p.evaluate(
      ([beat, bpm]) => {
        window.testTime = 0.09 + ((4 + beat) * 60) / Math.min(90, bpm * 0.80)
      },
      [beat, bpm],
    )
    await p.waitForTimeout(95)
  }
  const reset = async () => {
    await p.locator('#pause').tap()
    await p.getByText('选曲', { exact: true }).tap()
    await p.evaluate(() => {
      window.testTime = 0
    })
  }
  await shot('menu')
  await p.locator('#play').tap()
  await buttons.first().waitFor()
  await at(-1)
  assert.deepEqual(await buttons.evaluateAll(bs=>bs.map(b=>b.classList.contains('cue'))),[true,false,false])
  await shot('prepare')
  await at(0)
  await p.locator('#pads .ready').first().waitFor()
  await shot('ready')
  await touch('touchStart', [0])
  await shot('tap')
  await touch('touchEnd', [])
  await at(16)
  await touch('touchStart', [0])
  await touch('touchMove', [1])
  await touch('touchEnd', [])
  await at(24)
  await touch('touchStart', [0])
  await at(25.12)
  await shot('curve')
  await touch('touchMove', [1])
  await at(26.5)
  await touch('touchEnd', [])
  await at(28)
  await touch('touchStart', [1])
  await at(30.5)
  await touch('touchEnd', [])
  await at(45)
  await touch('touchStart', [2])
  await at(49)
  await shot('glide')
  await touch('touchEnd', [])
  await at(130)
  await shot('score')
  const score = await p.locator('.card').innerText()
  console.log(score)
  assert.match(score, /Perfect 4\D/)
  await p.getByText('选曲', { exact: true }).tap()
  await p.evaluate(() => {
    window.testTime = 0
  })
  await p.locator('#pages button').nth(1).tap()
  await p.locator('#play').tap()
  await buttons.first().waitFor()
  await at(8, 112)
  await p.locator('#pads .ready').nth(1).waitFor()
  assert.deepEqual(await buttons.evaluateAll(bs=>bs.map(b=>b.classList.contains('ready'))),[true,false,true])
  await touch('touchStart', [0, 2])
  await shot('double')
  await touch('touchEnd', [])
  await at(130, 112)
  assert.match(await p.locator('.card').innerText(), /Perfect 2\D/)
  await p.getByText('选曲', { exact: true }).tap()
  await p.evaluate(() => {
    window.testTime = 0
  })
  await p.locator('#pages button').first().tap()
  for (const [width, height] of [
    [360, 520],
    [400, 580],
    [400, 720],
    [375, 812],
    [844, 390],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(330)
    await p.locator('#play').tap()
    await buttons.first().waitFor()
    await at(15.22)
    await shot(width + '-' + height)
    const boxes = await buttons.evaluateAll((items) =>
      items.map((el) => el.getBoundingClientRect().toJSON()),
    )
    assert.equal(boxes.length, 3)
    for (const b of boxes) assert.ok(b.height >= 42 && b.bottom <= height + 1 && b.width > 65)
    await reset()
  }
  assert.deepEqual(problems, [])
  console.log('Touch controls OK')
} finally {
  await browser.close()
}
