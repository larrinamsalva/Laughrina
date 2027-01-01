// Mobile browser emulation on the production files, never on visitors' storage.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { chromium, firefox, webkit, devices } from 'playwright-core'

const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.txt': 'text/plain',
}
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = path.slice('/Laughrina/'.length) || 'index.html'
  if (path.startsWith('/Laughrina/') && /^[a-zA-Z0-9_/-]+\.[a-z0-9]+$/.test(file)) {
    const data = await readFile('dist/' + file).catch(() => null)
    if (data) return res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(data)
  }
  res.writeHead(404).end()
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
after(() => server.close())
const site = 'http://127.0.0.1:' + server.address().port + '/Laughrina/'

async function fits(page, label) {
  const layout = await page.evaluate(async () => {
    await document.fonts.ready
    const root = document.documentElement
    const clipped = [...document.querySelectorAll('.band span, .show-controls button, .avtab, #modal[open]')]
      .filter(el => el.scrollWidth > el.clientWidth + 2 || (el.matches('.band span') &&
        el.offsetHeight > el.parentElement.clientHeight + 2))
      .map(el => el.innerText.slice(0, 45))
    return { width: root.clientWidth, content: root.scrollWidth, clipped }
  })
  assert.ok(layout.content <= layout.width + 1, label + ' overflow ' + JSON.stringify(layout))
  assert.deepEqual(layout.clipped, [], label + ' clipped labels')
}

const profiles = [
  ['iPhone', webkit, 'iPhone 13', 390, 844],
  ['Android', chromium, 'Pixel 5', 360, 800],
  ['Galaxy', chromium, 'Galaxy S24', 412, 915],
  ['small phone', webkit, 'iPhone SE', 320, 568],
  ['Firefox touch', firefox, null, 375, 667],
  ['iPad', webkit, 'iPad (gen 7)', 768, 1024],
]

for (const [name, engine, device, width, height] of profiles) {
  test(name + ' · ' + engine.name() + ' · ' + width + '×' + height, { timeout: 100000 }, async (t) => {
    const browser = await engine.launch()
    t.after(() => browser.close())
    if (device) assert.ok(devices[device], 'Unknown profile ' + device)
    const page = await browser.newPage({
      ...devices[device], hasTouch: true, viewport: { width, height }, screen: { width, height },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(12000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
    const tap = selector => page.locator(selector).tap()
    const legacy = name === 'small phone'
    if (legacy) {
      // Exercise a WebView with missing APIs and no hardware graphics.
      await page.addInitScript(() => {
        HTMLDialogElement.prototype.showModal = HTMLDialogElement.prototype.close = undefined
        CanvasRenderingContext2D.prototype.roundRect = undefined
        window.structuredClone = undefined
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type === 'webgl2' ? null : get.call(this, type, ...args)
        }
      })
    }
    await page.goto(site)
    await page.locator('#hostSocket canvas[data-ready]').waitFor()
    assert.equal(await page.locator('.portal').count(), 7)
    await fits(page, 'home')
    const sizes = await page.locator('.controls button:visible, .show-controls button, nav button')
      .evaluateAll(list => list.map(b => [b.offsetWidth, b.offsetHeight]))
    assert.ok(sizes.every(([w,h]) => w >= 44 && h >= 44), 'tap targets ' + JSON.stringify(sizes))
    await tap('.laugh')
    await page.locator('#hostSocket canvas[data-action="laugh"]').waitFor()
    if (name === 'Android' || name === 'iPhone') {
      await page.waitForFunction(() => document.querySelector('#laugh-track')?.currentTime > 0)
      // Simulate the first playback being refused, then use a real tap to retry.
      await page.evaluate(() => {
        const play = HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play = function() {
          HTMLMediaElement.prototype.play = play
          return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
        }
      })
      await tap('#listen')
      await page.getByRole('button', { name: 'Play voice guide' }).tap()
      await page.waitForFunction(() => document.querySelector('#guide-track')?.currentTime > 0)
      await page.getByRole('button', { name: 'Turn off voice guide' }).tap()
    }
    await tap('.dance')
    await page.locator('#hostSocket canvas[data-action="dance"]').waitFor()

    await tap('#djBadge')
    await page.fill('#djName', 'DJ Sunflower')
    await page.setViewportSize({ width, height: 315 })
    await fits(page, 'nickname with short viewport')
    await page.getByRole('button', { name: 'Save DJ name' }).tap()
    await page.setViewportSize({ width: height, height: width })
    await page.reload()
    await page.locator('#djBadge bdi').waitFor()
    assert.equal(await page.locator('#djBadge bdi').innerText(), 'DJ Sunflower')
    if (name === 'iPhone') {
      await page.addStyleTag({ content: ':root { --cut-side: 44px; --cut-bottom: 21px; }' })
      const safe = await page.locator('.toprow').boundingBox()
      assert.ok(safe.x >= 44 && safe.x + safe.width <= height - 44, 'landscape cutouts')
    }
    await fits(page, 'landscape')
    await tap('.avatar-nav')
    await page.locator('#scene[data-ready]').waitFor()
    if (legacy) assert.equal(await page.locator('#scene').getAttribute('data-engine'), 'software')
    await fits(page, 'avatar landscape')
    const turn = await page.locator('#scene').evaluate(c => {
      const send = (type, pointerId, clientX) => c.dispatchEvent(new PointerEvent(type, {
        bubbles: true, pointerId, clientX, pointerType: 'touch',
      }))
      const angle = () => JSON.parse(c.dataset.snapshot)[1]
      const start = angle()
      send('pointerdown', 11, 20)
      send('pointermove', 11, 55)
      const moved = angle()
      send('pointermove', 12, 250)
      send('pointercancel', 11, 55)
      send('pointermove', 11, 80)
      return start !== moved && moved === angle()
    })
    assert.ok(turn, 'turning the avatar respects touch identity and cancellation')
    await page.setViewportSize({ width, height })
    if (name === 'iPhone') {
      await page.addStyleTag({ content: ':root { --cut-side: 0px; --cut-top: 47px; --cut-bottom: 34px; }' })
    }
    await fits(page, 'avatar portrait')
    assert.ok(await page.locator('.avselect select').first().evaluate(el =>
      parseFloat(getComputedStyle(el).fontSize) >= 16))
    await tap('[data-feature="hair"]')
    await page.locator('[data-style="hair"]').first().tap()
    await tap('.ahome')

    for (let i = 0; i < 7; i++) {
      await tap('.world' + i)
      await page.locator('.worldhead').waitFor()
      await fits(page, 'world ' + i)
      if (i === 0) {
        await page.getByRole('button', { name: 'Poster maker', exact: true }).tap()
        await page.locator('#scene[data-ready]').waitFor()
        await page.getByRole('button', { name: 'Preview poster' }).tap()
        await page.waitForFunction(() => document.querySelector('dialog .result')?.naturalWidth === 1080)
        await tap('#modal .icon')
      }
      if (i === 3) {
        await page.getByRole('button', { name: 'Drawing', exact: true }).tap()
        await page.locator('#draw').waitFor()
        await page.locator('#draw').scrollIntoViewIfNeeded()
        const clean = await page.locator('#draw').evaluate(c => {
          const { left, top, width, height } = c.getBoundingClientRect()
          const point = (type, pointerId, x) => c.dispatchEvent(new PointerEvent(type, {
            bubbles: true, pointerId, pointerType: 'touch', clientX: left + width * x, clientY: top + height / 2,
          }))
          point('pointerdown', 1, 0.1)
          point('pointermove', 1, 0.3)
          point('pointerdown', 2, 0.9)
          point('pointerup', 2, 0.9)
          point('pointermove', 1, 0.5)
          point('pointercancel', 1, 0.5)
          point('pointermove', 1, 0.8)
          const pixel = x => c.getContext('2d').getImageData(x, 240, 1, 1).data
          return pixel(250)[0] !== 255 && pixel(450)[0] === 255 && pixel(575)[0] === 255
        })
        assert.ok(clean, 'only the original finger paints, and cancellation ends its stroke')
      }
      if (i === 4) {
        await tap('[data-piece="1"]')
        await tap('[data-x="0"][data-y="0"]')
        await page.getByRole('button', { name: 'Save invention' }).tap()
        await page.getByRole('button', { name: 'Save changes' }).waitFor()
      }
      await page.getByRole('button', { name: 'Home', exact: true }).tap()
    }
    await tap('#original')
    await page.locator('#enterStudio').waitFor()
    await fits(page, 'separate entrance')
    await page.locator('#entry a').tap()
    await page.locator('.portal').first().waitFor()
    assert.deepEqual(errors, [])
  })
}
