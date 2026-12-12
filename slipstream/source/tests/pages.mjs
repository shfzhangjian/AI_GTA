// npm run build && node tests/pages.mjs
// Or run URL=https://example.github.io/AI_GTA/slipstream/ node tests/pages.mjs
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { chromium } from 'playwright'
import QRCode from 'qrcode'

const prefix = '/AI_GTA/slipstream/'
const dist = new URL('../dist/', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2', '.woff': 'font/woff'
}

// No application server, API routes or index fallback for missing assets.
async function serve() {
  assert.ok(existsSync(new URL('index.html', dist)), 'Run npm run build first')
  server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://127.0.0.1').pathname
    const file = path.slice(prefix.length) || 'index.html'
    if (!path.startsWith(prefix) || !/^[\w.-]+(?:\/[\w.-]+)*$/.test(file)) {
      return res.writeHead(404).end()
    }
    try {
      const body = await readFile(new URL(file, dist))
      res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
      res.end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return `http://127.0.0.1:${server.address().port}${prefix}`
}

const assets = ['drone.glb', 'kloppenheim_06_puresky.hdr', 'aerial_rocks_02.jpg',
  'brown_mud_rocks_01.jpg', 'rocky_terrain_02.jpg', 'ridge.jpg', 'coast.jpg', 'zone.jpg']
const issues = new Set()
let server, browser

async function run(url, mobile) {
  const root = new URL('./', url)
  const page = await browser.newPage({
    isMobile: mobile, hasTouch: mobile,
    viewport: mobile ? { width: 844, height: 390 } : { width: 1120, height: 680 }
  })
  page.setDefaultTimeout(30000)
  const loaded = new Set()
  page.on('pageerror', err => issues.add(err.stack))
  page.on('console', msg => { if (msg.type() === 'error') issues.add(msg.text()) })
  page.on('websocket', ws => issues.add('Unexpected WebSocket ' + ws.url()))
  page.on('request', req => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith(root.href)) issues.add('Outside game path ' + req.url())
  })
  page.on('requestfailed', req => issues.add(req.failure().errorText + ' ' + req.url()))
  page.on('response', res => { if (res.status() >= 400) issues.add(res.status() + ' ' + res.url()) })
  page.on('requestfinished', req => loaded.add(new URL(req.url()).pathname))
  const hit = selector => page.locator(selector)[mobile ? 'tap' : 'click']()
  const press = action => hit('[data-act="' + action + '"]')
  await page.goto(url)
  await page.locator('nav').waitFor()
  let address
  if (!mobile) {
    await press('mobile')
    address = await page.locator('#qr .addr').innerText()
    assert.equal(address, root.href)
    // Compare the QR pixels too, so a correct caption cannot mask a wrong link.
    const expected = await QRCode.toDataURL(address, { width: 320, margin: 2 })
    const matches = await page.locator('#qr .qrimg').evaluate(async (image, expected) => {
      const reference = new Image()
      reference.src = expected
      await Promise.all([image.decode(), reference.decode()])
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 320
      const pixels = img => {
        canvas.getContext('2d').drawImage(img, 0, 0, 320, 320)
        return canvas.toDataURL()
      }
      return pixels(image) === pixels(reference)
    }, expected)
    assert.ok(matches, 'QR code must encode the game URL')
    await press('close')
    await press('online')
    assert.match(await page.locator('#dialog').innerText(), /本地|Node/i)
    assert.equal(await page.locator('[data-act=create], [data-act=join]').count(), 0)
    await press('close')
  }
  for (const id of mobile ? ['coast', 'zone'] : ['ridge']) {
    await hit('[data-act=map][data-id=' + id + ']')
    await page.locator('[data-id=' + id + '].chosen').waitFor()
    const backdrop = await page.locator('#backdrop').evaluate(el => getComputedStyle(el).backgroundImage)
    assert.ok(backdrop.includes(new URL('assets/' + id + '.jpg', root).href), backdrop)
  }
  await press('start')
  await page.locator('#hud').waitFor()
  assert.match(await page.locator('.flight-info').innerText(), mobile ? /灰烬战区.*战区救援/ : /云脊峡谷.*计时竞速/)
  await page.waitForFunction(() => document.querySelector('#timer').textContent > '00:00.00')
  if (mobile) {
    await page.locator('#rightStick').waitFor()
  } else {
    await page.keyboard.down('w')
    await page.waitForFunction(() => document.querySelector('#gatecount').textContent === '01 / 12')
    await page.keyboard.up('w')
  }
  await press('pause')
  await press('quit')
  await page.locator('#menu .start').waitFor()
  for (const name of assets) assert.ok(loaded.has(root.pathname + 'assets/' + name), 'Missing ' + name)
  await page.close()
  assert.deepEqual([...issues], [])
  console.log('PASS', url, mobile ? 'touch, maps and rescue' : 'QR, offline multiplayer notice and gate one')
  return address
}

try {
  const url = process.env.URL || await serve()
  browser = await chromium.launch({ channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome' })
  const mobileURL = await run(url, false)
  await run(mobileURL, true)
} catch (error) {
  if (issues.size) console.error([...issues])
  throw error
} finally {
  await browser?.close()
  server?.close()
}
