import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--mute-audio', '--single-process', '--no-zygote', '--enable-unsafe-swiftshader'],
})
try {
  const out = process.env.OUT || '.scratch/smoke'
  mkdirSync(out, { recursive: true })
  const p = await browser.newPage({ viewport: { width: 400, height: 580 }, hasTouch: true })
  const err = []
  p.on('pageerror', (e) => err.push(e.message))
  const t0 = Date.now()
  await p.goto(process.argv[2] || 'http://127.0.0.1:5173/')
  await p.waitForSelector('.pad')
  await p.evaluate(() => document.fonts.ready)
  const shot = async (f) => p.screenshot({ path: out + '/' + f + '.png' })
  await shot('01-ready')
  const t1 = Date.now()
  await p.mouse.move(56, 535)
  await p.mouse.down()
  await p.waitForSelector('.held')
  console.log('fresh entry ms', t1 - t0, 'input ms', Date.now() - t1)
  await shot('02-lift')
  await p.mouse.up()
  for (let j = 1; j <= 4; j++) {
    await p.waitForFunction(
      (j) =>
        document.querySelector('#timer').textContent === 50 - 10 * j + 's' ||
        parseInt(document.querySelector('#timer').textContent) < 50 - 10 * j,
      j,
      { timeout: 30000 },
    )
    if (j > 1) await shot('0' + (j + 1) + '-course')
    await p.mouse.down()
    await p.waitForTimeout(460)
    await p.mouse.up()
  }
  await p.waitForSelector('#again', { timeout: 30000 })
  console.log('round ms', Date.now() - t1)
  await shot('06-end')
  console.log(await p.locator('article').innerText())
  const t2 = Date.now()
  await p.locator('#again').click()
  await p.waitForSelector('#overlay', { state: 'hidden' })
  console.log('restart ms', Date.now() - t2)
  assert.deepEqual(err, [])
} finally {
  await browser.close()
}
